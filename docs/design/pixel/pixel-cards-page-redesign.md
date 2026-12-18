# PIXEL PRESS · 降噪复习 / FILTER ON 页面设计（`/cards`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/cards` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/cards.js`](press/pages/cards.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/cards` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/cards` |
| 注册表标题 | 知识卡片 |
| 页头标题 | 降噪复习 / FILTER ON |
| 分组 / 签名 | 备考闭环 / `practice` |
| 现代风页面板 | `review` |
| 数据来源 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/cards.js`](press/pages/cards.js) · [`../modern/s9/src/pages/review.js`](../modern/s9/src/pages/review.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / PRACTICE |
| 主张（h1） | 降噪复习 / FILTER ON |
| 副题 | 自适应队列按掌握度排序；一次只锁定一张卡 |
| 导语 / 边界说明 | — |
| 标签行 | DECK · QCODE |
| 页头右栏仪器 | 读数（2 项）：当前卡 06 / 24 / 卡组 Q 码；S 表 / 仪表：掌握度 S5（13 格，合格线 S9） · 「当前卡组 Q 码 · 一次只锁定一张卡」；操作：翻卡查看释义；注记：「点选题库 / 再来一次 / 模糊 / 已掌握，只重排当前队列。」 |

本页由 3 个结构块组成，主要面板：闪卡 / FLIP、掌握度 / S-METER、滤波与队列。

**自由区块（无面板外壳）**
- 范围 / 筛选：DECK 01 · Q 码（当前） / DECK 02 · 缩写 / DECK 03 · 字母解释法 / DECK 04 · 摩尔斯 / DECK 05 · 术语表

**并排面板（第 2 组）**

**闪卡 / FLIP** · CARD 06 / 24
- 注记：「正面 / 信号」
- 正文：「QTH?」
- 注记：「点击翻卡查看释义」
- 操作：翻卡查看释义

**无标题面板**
- 操作：再来一次 · QRM / 模糊 · S5 / 已掌握 · LOCK

**并排面板（第 3 组）**

**掌握度 / S-METER** · PASS S9
- 条目行（3 条）：当前卡组 / S1 / 2
- 注记：「示意样本 · 非业务读数；掌握度由 card-review 的 learned / mature 派生。」
- 条目行（2 条）：已掌握 14 / 队列 24 张

**滤波与队列** · ADAPTIVE
- 注记：「FILTER OFF」
- 注记：「FILTER ON」
- 注记：「打开后只保留 S5 以下」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「噪声底 / 队列强度 RX 待复习INFO 间隔 3d」

## 3. 与 S9 参考页的关系

- 参考页面板：`review`（[review.js](../modern/s9/src/pages/review.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/cards` 条目为 `custom: true`，页面文件 [`press/pages/cards.js`](press/pages/cards.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
