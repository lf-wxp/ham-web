// 并发的分支都要等子进程收尾；保留每个错误，但不让先失败的分支提前终止其余检查。
import { spawn } from "node:child_process";

export function runStage(label, command, args) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: "inherit" });
    child.on("error", (err) => console.error(`${label} 启动失败：${err.message}`));
    child.on("close", (code, signal) => {
      if (code !== 0) {
        console.error(`${label} 未通过：${signal ?? code}`);
        process.exitCode = 1;
      }
      resolve();
    });
  });
}

export function makeTask(task) {
  const flags = ["make", "--disable-check-for-updates", "--allow-private", "--skip-init-end-tasks"];
  if (process.env.CARGO_MAKE_PROFILE) flags.push("--profile", process.env.CARGO_MAKE_PROFILE);
  if (process.env.CARGO_MAKE_MAKEFILE_PATH) flags.push("--makefile", process.env.CARGO_MAKE_MAKEFILE_PATH);
  if (process.env.HAM_BENCH === "1") flags.push("--no-color", "--time-summary");
  return runStage(task, "cargo-make", [...flags, task]);
}
