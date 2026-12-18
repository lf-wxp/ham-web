# PIXEL PRESS · 每日挑战页面设计（`/daily-challenge`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/daily-challenge` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/daily-challenge.js`](press/pages/daily-challenge.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/daily-challenge` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/daily-challenge` |
| 注册表标题 | 每日挑战 |
| 页头标题 | 每日挑战 |
| 分组 / 签名 | 备考闭环 / `practice` |
| 现代风页面板 | `pg_daily_challenge`（key `examPractice`） |
| 数据来源 | public/questions/*.json · data::load_bank · localStorage daily-challenge |
| 可得状态 | 本地题库 · 本机成绩 |
| 空态策略 | 今日尚未挑战 / 无成绩时保持 — |
| 页面实现 | [`press/pages/daily-challenge.js`](press/pages/daily-challenge.js) · [`../modern/s9/src/pages/pg_daily_challenge.js`](../modern/s9/src/pages/pg_daily_challenge.js) 的像素风重排 |

> 口径：成绩保留 90 天，但页面只展示今日与连击；不把历史列表画进本页。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 今日 10 题 / 答题进度 / 今日成绩 / 连续与最长挑战 | public/questions/*.json · data::load_bank · localStorage daily-challenge | 本地题库 · 本机成绩 |
| 空态策略 | 今日尚未挑战 / 无成绩时保持 — | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / PRACTICE |
| 主张（h1） | 每日挑战 |
| 副题 | 每天 10 题限时 10 分钟 · 同一天同一组题 · 交卷计入打卡 |
| 导语 / 边界说明 | 题库 A 类B 类C 类 切换题库会重新抽题，本轮作答不保留 切换题库会重新抽题，本轮作答不保留 |
| 标签行 | LOCAL SAVE / SIG · PRACTICE / 12.10 |
| 页头右栏仪器 | 读数（2 项）：今日得分 3 / 3题 / 连对 5天；格阵（7 格）：「每日挑战 7 天进度示意」；注记：「每天一组题；完成后结算并记入连续打卡。」 |

本页由 2 个结构块组成，主要面板：今日挑战 / TODAY'S SET、今日战绩 / RECORD、本轮规则 / RULES。

**今日挑战 / TODAY'S SET** · A 类 · 10 题
- 标签：12.10 · A 类 / 今日未挑战
- 读数（2 项）：题量 10 / 限时 10:00
- 注记：「同一天同一组题 · 交卷后计入打卡」
- 操作：开始挑战
- 注记：「示意样本 · 题目来自 A 类题库节选」

**并排面板（第 2 组）**

**今日战绩 / RECORD** · LOCAL
- 条目行（4 条）：— / 3 天 / 7 天 / 成绩保存在本机 · 连击为板内示意样本

**本轮规则 / RULES** · 现有口径
- 条目行（5 条）：未答按答错计入 / 交卷前不显示对错 / 到点自动交卷 / 成绩保存在本机 等 5 项

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_daily_challenge`（[pg_daily_challenge.js](../modern/s9/src/pages/pg_daily_challenge.js)）；对应重设计文档 [`s9-daily-challenge-page-redesign.md`](../modern/s9-daily-challenge-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张开始卡 → 十张长题卡 → 一张结果卡」改成一场有四个节拍的短会话。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：今日尚未挑战 / 无成绩时保持 —

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/daily-challenge` 条目为 `custom: true`，页面文件 [`press/pages/daily-challenge.js`](press/pages/daily-challenge.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
