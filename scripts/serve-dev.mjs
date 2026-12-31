import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { closeSync, fstatSync, lstatSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { cargoBinary } from "./cargo-binary.mjs";

const agent = process.env.HAM_MODE === "agent";
const full = process.argv[2] === "--full";
const apiPort = agent ? "3031" : "3001";
// 后端与 Trunk 共用本次开发缓存。切换工作目录前先固定绝对路径。
process.env.CARGO_TARGET_DIR = resolve(process.env.DEV_TARGET_DIR);
const args = ["serve", "--dist", process.env.DEV_DIST_DIR];
// 后端先编译再启动，避免让两个 Cargo 在冷启动时争抢宿主机锁。
// 编译是同步等待，期间收到信号会直接退出，所以临时配置要等它结束后再写。
const server = full ? cargoBinary("ham-web-server", "dev") : null;

// 任意一侧退出都要收掉另一侧。
const children = new Set();
function stop(code) {
  process.exitCode ??= code;
  for (const child of children) child.kill("SIGTERM");
}
function start(command, args, options) {
  const child = spawn(command, args, { stdio: "inherit", ...options });
  children.add(child);
  child.on("error", (err) => {
    console.error(err.message);
    stop(1);
  });
  child.on("close", (code) => {
    children.delete(child);
    stop(code ?? 1);
  });
}
// 关闭终端发的是 SIGHUP，漏接会留下后端进程和临时配置。
for (const [signal, code] of [["SIGHUP", 129], ["SIGINT", 130], ["SIGTERM", 143]]) {
  process.on(signal, () => stop(code));
}

if (agent) {
  const cleared = spawnSync("sh", ["scripts/cache-scope.sh", "fresh-dist", process.env.DEV_DIST_DIR], { stdio: "inherit" });
  if (cleared.error) throw cleared.error;
  if (cleared.status !== 0) process.exit(cleared.status ?? 1);
  // Trunk 会把 --proxy-backend 追加到 [[proxy]]，同一 /api/ 会注册两次。
  // 同目录派生临时配置，保留现有入口、监听路径、工具版本和直接运行 trunk 的默认代理。
  const app = process.env.APP_DIR;
  const original = readFileSync(resolve(app, "Trunk.toml"), "utf8");
  const config = original.replace(/^backend = "http:\/\/localhost:3001\/api\/"$/m,
    `backend = "http://127.0.0.1:${apiPort}/api/"`);
  if (config === original) throw new Error("Trunk.toml 中未找到预期的开发代理，请检查 /api/ 配置");
  const path = resolve(app, `.trunk-agent-${randomUUID()}.toml`);
  // 独占创建成功后才负责清理，写入失败也一样。服务运行期间被替换的文件不再属于本进程。
  const fd = openSync(path, "wx", 0o600);
  try {
    const owned = fstatSync(fd);
    process.once("exit", () => {
      const file = lstatSync(path, { throwIfNoEntry: false });
      if (file?.dev === owned.dev && file.ino === owned.ino) rmSync(path, { force: true });
    });
    writeFileSync(fd, config);
  } finally {
    closeSync(fd);
  }
  args.push("--port", "3030", "--no-autoreload", "--config", path);
}

if (server) {
  start(server, [], {
    env: {
      ...process.env, HOST: "127.0.0.1", PORT: apiPort, SKIP_DIST_CHECK: "1",
      ACCOUNT_DB: agent ? "tmp/agent-accounts.db" : "tmp/accounts.db",
    },
  });
}
start("trunk", args, { cwd: process.env.APP_DIR });
