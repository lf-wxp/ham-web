import { spawnSync } from "node:child_process";

// 不猜测 target 或 profile 布局。即使产物命中缓存，Cargo 也会返回本次选中的可执行路径。
export function cargoArtifacts(args) {
  const result = spawnSync("cargo", [...args, "--message-format=json-render-diagnostics"], {
    stdio: ["ignore", "pipe", "inherit"], encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
  const artifacts = [];
  for (const line of result.stdout.trim().split("\n")) {
    if (!line) continue;
    const event = JSON.parse(line);
    if (event.reason === "compiler-artifact" && event.executable) artifacts.push(event);
  }
  return artifacts;
}

export function cargoBinary(name, profile) {
  const artifacts = cargoArtifacts(["build", "--profile", profile, "-p", name, "--bin", name]);
  const binary = artifacts.find(({ target }) => target.name === name && target.kind.includes("bin"));
  if (!binary) throw new Error(`构建结果中没有 ${name} 可执行文件`);
  return binary.executable;
}
