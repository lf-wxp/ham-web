// Cargo 按特性分组串行持有编译锁，只有已链接的不同包的原生测试程序并行执行。
import { execFile } from "node:child_process";
import { availableParallelism } from "node:os";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { cargoArtifacts } from "./cargo-binary.mjs";
import { makeTask, runStage } from "./task-process.mjs";

function limit(key) {
  const value = process.env[key];
  if (!value) return undefined;
  if (!/^[1-9]\d*$/.test(value)) throw new Error(`${key} 必须是正整数`);
  return Math.min(cores, Number(value));
}

const cores = availableParallelism();
const serial = process.env.TEST_JOBS === "1";
const maxJobs = limit("TEST_JOBS") ?? Math.min(6, Math.max(1, Math.floor(cores / 2)));
const threads = limit("RUST_TEST_THREADS");

// 两种执行器都会切换到包目录，外部输入必须先相对仓库根解析，不能让 Cargo 默认值盖过共享录音目录。
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const recordings = resolve(process.env.REAL_RECORDINGS_DIR || "tmp/real-recordings");
Object.assign(process.env, {
  REAL_RECORDINGS_DIR: recordings,
  MFSK_REAL_DIR: resolve(process.env.MFSK_REAL_DIR || recordings),
  THOR_REAL_DIR: resolve(process.env.THOR_REAL_DIR || recordings),
  FLDIGI_SRC: resolve(process.env.FLDIGI_SRC || "tmp/fldigi-src"),
  RUST_TEST_THREADS: String(threads ?? (serial ? 1 : Math.min(4, cores))),
});

const args = process.argv.slice(2);
const clippy = args[0] === "--clippy";
if (clippy) args.shift();
const split = args.indexOf("--doc");
const docs = split < 0 ? [] : args.splice(split);
if (docs.length === 1) throw new Error("文档测试缺少包清单");

// Server、Tools 分别启用 serde_json 的 float_roundtrip、preserve_order；
// App 还会给 Core 带入 serde/rc。其余库可合并，避免逐包重复解析、编译。
const { values } = parseArgs({
  args, options: { package: { short: "p", type: "string", multiple: true } },
});
const requested = new Set(values.package);
if (!requested.size) throw new Error("原生测试缺少包清单");
const batches = new Map();
for (const name of requested) {
  const key = ["ham-web-server", "ham-web-tools", "ham-web-app"].includes(name) ? name : "libs";
  if (!batches.has(key)) batches.set(key, []);
  batches.get(key).push(name);
}
const packageArgs = (batch) => batch.flatMap((name) => ["-p", name]);
const longRecordings = new Set(["ham-web-thor", "ham-web-mfsk"]);

function compile(batch) {
  // --tests 覆盖库、二进制和集成测试，不构建不同包的同名 examples。
  const artifacts = cargoArtifacts(["test", "--no-run", "--tests", ...packageArgs(batch)]);
  const groups = new Map();
  for (const { executable, manifest_path, profile, target } of artifacts) {
    if (!profile.test) continue;
    const cwd = dirname(manifest_path);
    const name = `ham-web-${basename(cwd)}`;
    if (!batch.includes(name)) throw new Error(`清单外的测试包：${name}`);
    if (!groups.has(name)) groups.set(name, { cwd, name, programs: new Map() });
    const rank = longRecordings.has(name) ? ["real_recordings", "roundtrip"].indexOf(target?.name) : -1;
    groups.get(name).programs.set(executable, rank);
  }
  for (const name of batch) {
    if (!groups.has(name)) throw new Error(`未找到 ${name} 的测试程序`);
  }
  return [...groups.values()];
}

function priority({ name }) {
  if (longRecordings.has(name)) return 2;
  if (["ham-web-rtty", "ham-web-olivia"].includes(name)) return 1;
  return 0;
}

function budgets(queue) {
  // 显式指定 libtest 线程数时，相应缩减程序数。否则每路至少一核，余量先分给长录音。
  const jobs = Math.min(queue.length, maxJobs, Math.floor(cores / (threads ?? 1)));
  if (threads) return Array(jobs).fill(threads);
  const heavy = queue.slice(0, jobs).filter(({ name }) => longRecordings.has(name)).length;
  let spare = cores - jobs;
  return Array.from({ length: jobs }, (_, i) => {
    const remaining = (i < heavy ? heavy : jobs) - i;
    const extra = Math.min(3, Math.ceil(spare / remaining));
    spare -= extra;
    return 1 + extra;
  });
}

const execute = promisify(execFile);
async function worker(queue, budget) {
  while (queue.length) {
    const { cwd, name, programs } = queue.shift();
    const env = {
      ...process.env, RUST_TEST_THREADS: String(budget),
      CARGO_MANIFEST_DIR: cwd, CARGO_MANIFEST_PATH: resolve(cwd, "Cargo.toml"),
      CARGO_PKG_NAME: name,
    };
    for (const [program] of [...programs].sort((a, b) => b[1] - a[1])) {
      try {
        const { stdout, stderr } = await execute(program, ["--quiet"], { cwd, env, maxBuffer: 16 * 1024 * 1024 });
        console.log(`✓ ${name} / ${basename(program)}: ${stdout.trim().split("\n").at(-1)}`);
        if (stderr) process.stderr.write(stderr);
      } catch (err) {
        console.error(`✗ ${name} / ${basename(program)}\n${err.message}\n${err.stdout ?? ""}${err.stderr ?? ""}`);
        process.exitCode = 1;
      }
    }
  }
}

if (serial) {
  // 保留 Cargo runner 和动态库环境，不预编译后再执行一遍 cargo test。
  if (clippy) await makeTask("clippy");
  for (const batch of batches.values()) {
    await runStage("原生测试", "cargo", ["test", "--quiet", "--no-fail-fast", "--tests", ...packageArgs(batch)]);
  }
} else {
  const queue = [...batches.values()].flatMap(compile)
    .sort((a, b) => priority(b) - priority(a) || b.programs.size - a.programs.size
      || a.name.localeCompare(b.name));
  const checks = clippy ? makeTask("clippy") : undefined;
  await Promise.all([checks, ...budgets(queue).map((budget) => worker(queue, budget))]);
}
// 文档测试也使用 libtest，等原生测试和 Clippy 都结束，再复用核预算与编译锁。
if (docs.length) await runStage("文档测试", "cargo", ["test", "--quiet", ...docs]);
