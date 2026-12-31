// 单项与批量守卫共享参数，避免快速入口和正式门禁对同一检查使用不同口径。
import { spawn, spawnSync } from "node:child_process";
import { cargoBinary } from "./cargo-binary.mjs";

const checks = {
  "i18n-check": ["check-i18n"],
  "knowledge-i18n-check": ["knowledge-i18n-check"],
  "explanations-check": ["check-explanations"],
  "e2e-check": ["check-e2e"],
  "check-ui": ["check-ui"],
  "check-structure": ["check-structure"],
  "readme-check": ["check-readme"],
  "pixel-check": ["pixel-check"],
  "press-check": ["docs/design/pixel/press/tools/press.mjs", "check"],
  "data-sync-check": ["check-data-sync"],
  "data-staleness": ["check-data-staleness", "--warn-only"],
};
const fast = [
  "check-ui", "check-structure", "i18n-check", "knowledge-i18n-check", "readme-check", "press-check",
  "pixel-check", "data-sync-check",
];
const task = process.argv[2];
const tools = "ham-web-tools";

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function check(name, binary) {
  return new Promise((resolve) => {
    const start = performance.now();
    const child = spawn(name === "press-check" ? process.execPath : binary, checks[name], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let log = "";
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding("utf8").on("data", (text) => { log += text; });
    }
    child.on("error", (err) => { log += err.message; });
    child.on("close", (code, signal) => {
      resolve({ name, log, code, signal, seconds: ((performance.now() - start) / 1000).toFixed(2) });
    });
  });
}

if (task === "all" || task === "fast") {
  // 完整门禁已由 release-tools 编译并导出路径；单独调用仍经 Cargo 检查新鲜度。
  const prepared = task === "all" && process.env.HAM_RELEASE_TOOL;
  const binary = prepared || cargoBinary(tools, "release");
  const names = task === "all" ? Object.keys(checks) : fast;
  // 全量门禁由 i18n-pack 依赖保证新鲜度；快速入口直接复用刚编好的工具。
  if (task === "fast") run(binary, ["i18n-pack"]);
  const results = await Promise.all(names.map((name) => check(name, binary)));
  for (const { name, log, code, signal, seconds } of results) {
    if (code === 0) {
      console.log(`✓ ${name} (${seconds}s)`);
    } else {
      console.error(`✗ ${name}（${signal ?? code}）`);
      process.exitCode = 1;
    }
    if (log.trim()) console.log(log.trimEnd());
  }
} else if (task === "press-check") {
  run(process.execPath, checks[task]);
} else if (Object.hasOwn(checks, task)) {
  // 单独检查时保留原有的快速编译路径，只有解析表检查需要 release。
  const profile = task === "explanations-check" ? ["--release"] : [];
  run("cargo", ["run", "-q", "-p", tools, ...profile, "--", ...checks[task]]);
} else {
  throw new Error(`未知静态检查：${task}`);
}
