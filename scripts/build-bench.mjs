// 只允许有限、不会清理缓存的任务。每轮都是独立的 cargo make，计入启动成本和等锁时间。
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";

const task = process.env.BENCH_TASK ?? "ci";
const runs = process.env.BENCH_RUNS ?? "3";
const cache = process.env.BENCH_CACHE ?? "warm";
const targets = [
  "ci", "check", "check-fast", "check-core", "check-app", "check-changed",
  "test", "clippy", "static-checks", "build-workers", "build-web", "i18n-pack",
];
if (!targets.includes(task) || !/^[1-9]\d*$/.test(runs) || Number(runs) > 30) {
  console.error(`BENCH_TASK 须为 ${targets.join(" / ")}，BENCH_RUNS 须为 1–30。`);
  process.exit(1);
}
if (!["warm", "cold"].includes(cache)) throw new Error("BENCH_CACHE 只支持 warm 或 cold");

const samples = new Map();
function record(name, seconds) {
  if (!samples.has(name)) samples.set(name, []);
  samples.get(name).push(seconds);
}

const folder = cache === "cold" ? "每轮独立空目录" : process.env.CARGO_TARGET_DIR ?? "Cargo 默认";
console.log(`任务 ${task}，模式 ${process.env.HAM_MODE ?? "自动"}，目录 ${folder}，增量 ${process.env.CARGO_INCREMENTAL ?? "Cargo 默认"}`);
for (let i = 1; i <= Number(runs); i++) {
  console.log(`第 ${i}/${runs} 轮开始（${cache}）`);
  // 冷测只替换 Cargo 目标目录，不清理常规缓存；临时目录的回收不计入耗时。
  const fresh = cache === "cold" ? mkdtempSync(join(tmpdir(), "ham-bench-")) : null;
  const env = { ...process.env, HAM_BENCH: "1" };
  if (fresh) env.CARGO_TARGET_DIR = fresh;
  const start = performance.now();
  const result = spawnSync("cargo", [
    "make", "--disable-check-for-updates", "--no-color", "--time-summary", task,
  ], { env, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  const elapsed = (performance.now() - start) / 1000;
  if (fresh) rmSync(fresh, { recursive: true, force: true });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    console.error(result.stdout, result.stderr);
    process.exit(result.status ?? 1);
  }
  const log = result.stdout + result.stderr;
  const phases = [];
  for (const [, name, value] of log.matchAll(/INFO - ([\w-]+):\s+[\d.]+%\s+([\d.]+) seconds?/g)) {
    record(name, Number(value));
    phases.push(`${name}=${value}s`);
  }
  record("总耗时", elapsed);
  const locks = log.match(/Blocking waiting for file lock/g)?.length ?? 0;
  console.log(`${elapsed.toFixed(2)}s，锁等待提示 ${locks} 次；${phases.join(" ")}`);
  const tests = [...log.matchAll(/test result: ok\. (\d+) passed/g)];
  if (tests.length) console.log(`Rust 测试通过 ${tests.reduce((sum, m) => sum + Number(m[1]), 0)} 项`);
  for (const line of log.split("\n")) {
    if (/^(Worker|wasm-opt|预压缩)：|项资源均在预算内/.test(line)) console.log(line);
  }
}

for (const [name, values] of samples) {
  values.sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  const median = (values[mid] + values[Math.floor((values.length - 1) / 2)]) / 2;
  console.log(`${name} 中位数 ${median.toFixed(2)}s（${values.length} 轮）`);
}
