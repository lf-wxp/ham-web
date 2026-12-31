// cargo-make 的并行 run_task 不把子任务计入 --time-summary。
// 每条分支沿用原任务的依赖和退出码，全部收尾后再决定是否允许下游发布。
import { makeTask } from "./task-process.mjs";

const tasks = process.argv.slice(2);
if (!tasks.length) throw new Error("未指定并行任务");
await Promise.all(tasks.map(makeTask));
