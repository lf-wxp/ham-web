# PIXEL PRESS · 抗干扰 / BATTLE 页面设计（`/battle`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/battle` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/battle.js`](press/pages/battle.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/battle` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/battle` |
| 注册表标题 | 抗干扰 |
| 页头标题 | 抗干扰 / BATTLE |
| 分组 / 签名 | 站点直链 / `practice` |
| 现代风页面板 | `pg_battle`（key `direct`） |
| 数据来源 | 题库 · rpg-stars · rpg-bestiary · ExplanationIndex |
| 可得状态 | 本地数据 · 首次进入可为空 |
| 空态策略 | 暂无闯关记录 |
| 页面实现 | [`press/pages/battle.js`](press/pages/battle.js) · [`../modern/s9/src/pages/pg_battle.js`](../modern/s9/src/pages/pg_battle.js) 的像素风重排 |

> 口径：战斗读数来自题库与本地存档，不预置分数或进度。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 题卡 / 关卡状态 / 图鉴条目 / 解析 | 题库 · rpg-stars · rpg-bestiary · ExplanationIndex | 本地数据 · 首次进入可为空 |
| 空态策略 | 暂无闯关记录 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 站点直链 / PRACTICE |
| 主张（h1） | 抗干扰 / BATTLE |
| 副题 | 回合制答题 · 干扰图鉴 · 信号格结算；题目来自当前题库版本与类别。 |
| 导语 / 边界说明 | — |
| 标签行 | STAGE 03 / A 类 |

本页由 3 个结构块组成，主要面板：战斗舞台 / QRM-042、本关目标 / OBJECTIVE、结算 / RESULT。

**战斗舞台 / QRM-042** · 回合 3 / 5 · 信号格 3 / 5
- 注记：「干扰怪物 · 人为干扰」
- 标签：HP —
- 正文：「在 14.200 MHz 听到邻台持续干扰，正确的处置是？」
- 选择（4 项）：先确认自身频率与带宽，再调整或避让 / 立即提高功率压过对方 / 在同一频点长时间呼叫 / 直接关闭设备停止值机
- 条目行（2 条）：连对 2 次 · 加成 +20% / 回合内可改选

**并排面板（第 2 组）**

**本关目标 / OBJECTIVE** · 答对 3 题
- 条目行（4 条）：回合3/ 5 / 连对2次 / 信号格—/ 5 / 答错的题进入错题本；答对计入学习统计。

**结算 / RESULT** · 1–3 格
- 注记：「通关写入 rpg-stars；星级只升不降。」
- 操作：查看图鉴

**自由区块（无面板外壳）**
- 注记：「示意样本 · 非业务读数；回合、连对与星级由题库作答与本地存档派生。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_battle`（[pg_battle.js](../modern/s9/src/pages/pg_battle.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：暂无闯关记录

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/battle` 条目为 `custom: true`，页面文件 [`press/pages/battle.js`](press/pages/battle.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
