// 在同一发布目录内重建，避免绝对路径改变或拷贝大目录影响对照。只在内存保留相对路径和摘要。
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const dist = process.env.DIST_DIR;
if (!dist) throw new Error("请通过 cargo make verify-release-cache 执行");

function build(cache) {
  execFileSync("cargo", ["make", "--disable-check-for-updates", "build-web"], {
    stdio: "inherit",
    env: {
      ...process.env,
      HAM_WORKER_CACHE: cache,
      HAM_WASM_OPT_CACHE: cache,
      HAM_PRECOMPRESS_CACHE: cache,
    },
  });
}

function snapshot() {
  const files = new Map();
  for (const file of readdirSync(dist, { recursive: true, withFileTypes: true })) {
    if (file.isDirectory()) continue;
    const path = join(file.parentPath, file.name);
    const name = relative(dist, path);
    if (name === ".trunk-lock") continue;
    if (!file.isFile()) throw new Error(`发布目录存在非普通文件：${name}`);
    files.set(name, createHash("sha256").update(readFileSync(path)).digest("hex"));
  }
  if (!files.has("index.html") || !files.has("sw.js")) throw new Error("发布目录不完整");
  return files;
}

// 首轮填充缓存，次轮才代表复用路径；最后强制重新生成，但不清理任何已有缓存目录。
build("1");
build("1");
const warm = snapshot();
build("0");
const fresh = snapshot();
const changed = [...new Set([...warm.keys(), ...fresh.keys()])]
  .filter((name) => warm.get(name) !== fresh.get(name)).sort();
if (changed.length) throw new Error(`发布文件集合或内容不一致：\n${changed.join("\n")}`);
console.log(`✓ 发布缓存对照通过：${warm.size} 个文件路径和内容一致`);
