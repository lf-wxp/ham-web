// 只供本地反馈。无法证明是局部改动时执行完整 check，绝不用于缩小 CI 的检查范围。
import { execFileSync, spawnSync } from "node:child_process";

function changedPaths() {
  const git = (...args) => execFileSync("git", args, {
    encoding: "utf8", maxBuffer: 16 * 1024 * 1024,
  }).split("\0").filter(Boolean);
  // 分开比较，避免工作区改回原文时漏掉暂存区的改动；重命名要同时检查新旧路径。
  const diff = ["diff", "--no-renames", "--name-only", "-z"];
  return new Set([
    ...git(...diff, "--cached", "--"),
    ...git(...diff, "--"),
    ...git("ls-files", "--others", "--exclude-standard", "-z"),
  ]);
}

function plan() {
  let files;
  try {
    files = changedPaths();
  } catch (err) {
    console.warn(`无法确定变更范围，执行完整检查：${err.message}`);
    return ["check"];
  }
  const tasks = new Set(["check-fast"]);
  for (const file of files) {
    // App 的构建脚本和测试读词典，测试还读现代风样式；Core 的测试读存储文档。先于通用的文档规则判断。
    if (/^(data\/i18n\/|crates\/app\/(style\/modern\/|src\/|tests\/|build\.rs$|index\.html$))/.test(file)) {
      tasks.add("check-app");
    } else if (file === "docs/reference/storage.md" || /^crates\/core\/tests\//.test(file)) {
      tasks.add("check-core");
    } else if (/^crates\/core\/(src|data)\//.test(file)) {
      tasks.add("check-core").add("check-dependents");
    } else if (!/^(docs\/|data\/knowledge-i18n\/|crates\/app\/style\/)|\.md$/.test(file)) {
      return ["check"];
    }
  }
  // 两个包一起改时回到联合测试，避免分两次编译共享依赖。
  return tasks.has("check-app") && tasks.has("check-core") ? ["check"] : [...tasks];
}

const tasks = plan();
console.log(`变更检查：${tasks.join(" → ")}`);
for (const task of tasks) {
  const child = spawnSync("cargo", ["make", "--disable-check-for-updates", task], { stdio: "inherit" });
  if (child.error) throw child.error;
  if (child.status !== 0) process.exit(child.status ?? 1);
}
