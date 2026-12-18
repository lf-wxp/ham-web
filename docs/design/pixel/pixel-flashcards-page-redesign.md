# PIXEL PRESS · 闪卡刷题页面设计（`/flashcards`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/flashcards` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/flashcards.js`](press/pages/flashcards.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/flashcards` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/flashcards` |
| 注册表标题 | 闪卡刷题 |
| 页头标题 | 闪卡刷题 |
| 分组 / 签名 | 备考闭环 / `practice` |
| 现代风页面板 | `pg_flashcards`（key `examPractice`） |
| 数据来源 | public/questions/{A,B,C}.json · data::load_bank · 本机会话态（已过 / 会 / 不会 / 跳过） |
| 可得状态 | 本地题库 · 会话不落盘 |
| 空态策略 | 题库为空 → 没有可用题目；加载中 → 骨架；刷新后重新洗牌 |
| 页面实现 | [`press/pages/flashcards.js`](press/pages/flashcards.js) · [`../modern/s9/src/pages/pg_flashcards.js`](../modern/s9/src/pages/pg_flashcards.js) 的像素风重排 |

> 口径：本页不写 URL、不保存本轮进度；「会 / 不会」写入 study-stats / question-stats / study-daily 与错题本，跳过只计本轮、不写存储。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 题面 / 答案与解析 / 自评两态与跳过 / 本轮计数与结算 | public/questions/{A,B,C}.json · data::load_bank · 本机会话态（已过 / 会 / 不会 / 跳过） | 本地题库 · 会话不落盘 |
| 空态策略 | 题库为空 → 没有可用题目；加载中 → 骨架；刷新后重新洗牌 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / PRACTICE |
| 主张（h1） | 闪卡刷题 |
| 副题 | 快速过题 · 自评掌握 · 「不会」自动加入错题本 |
| 导语 / 边界说明 | 题库 A 类B 类C 类 切换题库会重新洗牌，本轮计数清零 切换题库会重新洗牌，本轮计数清零 |
| 标签行 | LOCAL SAVE / 不写 URL / SIG · PRACTICE |
| 页头右栏仪器 | 读数（2 项）：当前卡 06 / 24 / 已掌握 12张；S 表 / 仪表：掌握度 S5（13 格，合格线 S9） · 「掌握度由最近自评重算；一次只锁定一张卡」；操作：翻卡查看释义 |

本页由 3 个结构块组成，主要面板：卡组 / DECK、本轮读数 / SESSION、自评口径 / RULES。

**自由区块（无面板外壳）**
- 注记：「本轮进度 / CARD」
- 正文：「第 12 / 683 题 A 类 · 洗牌后整库过题 会 7 · 不会 3 · 跳过 1」
- 标签：待揭晓 · FRONT

**并排面板（第 2 组）**

**无标题面板**
- 正文：「CARD 012 / 683 · 2.1.2 波段规划与频段使用 / Q 12」
- 标签：样本题 · A 类 · 单选 / 答案未揭晓
- 正文：「144MHz 业余频段中留给卫星业余业务，话音及其他通信方式不应占用的频段为： THINK FIRST 先在心里过一遍答案，再揭晓核对；揭晓后自评「会 / 不会」。 右划揭晓 · 左划跳过」
- 操作：显示答案 / 跳过
- 注记：「右划揭晓 · 左划跳过；跳过不计分」

**卡组 / DECK** · A 类 · 洗牌整库
- 条目行（4 条）：题库A 类 / 题量683 / 顺序洗牌 / 本轮不落盘
- 注记：「切换题库会重新洗牌；本轮计数与进度都不写存储。」

**并排面板（第 3 组）**

**本轮读数 / SESSION** · A 类 · 洗牌
- 注记：「会」
- 正文：「7 计入统计」
- 标签：不会 / 3 / 加入错题本 / 跳过 / 1 / 不计分
- 图示 / 图形：「会 7、不会 3、跳过 1」
- 正文：「已过11 题 剩余671 题」
- 注记：「示意样本 · 非业务读数；本轮计数只在内存，刷新后重新洗牌」

**自评口径 / RULES** · 两态自评 · 跳过不计
- 条目行（4 条）：会 / 不会 / 跳过 / 会 / 不会都会写入本机学习统计（含本题耗时）。

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_flashcards`（[pg_flashcards.js](../modern/s9/src/pages/pg_flashcards.js)）；对应重设计文档 [`s9-flashcards-page-redesign.md`](../modern/s9-flashcards-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「页头一行小字 + 一张题卡 + 两个按钮」改成一台单卡过题台。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：题库为空 → 没有可用题目；加载中 → 骨架；刷新后重新洗牌

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/flashcards` 条目为 `custom: true`，页面文件 [`press/pages/flashcards.js`](press/pages/flashcards.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
