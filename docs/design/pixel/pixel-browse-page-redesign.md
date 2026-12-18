# PIXEL PRESS · 分类浏览页面设计（`/browse`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/browse` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/browse.js`](press/pages/browse.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/browse` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/browse` |
| 注册表标题 | 分类浏览 |
| 页头标题 | 分类浏览 |
| 分组 / 签名 | 备考闭环 / `browse` |
| 现代风页面板 | `browse` |
| 数据来源 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/browse.js`](press/pages/browse.js) · [`../modern/s9/src/pages/browse.js`](../modern/s9/src/pages/browse.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / BROWSE |
| 主张（h1） | 分类浏览 |
| 副题 | — |
| 导语 / 边界说明 | — |
| 标签行 | — |
| 页头右栏仪器 | 读数（3 项）：总题数 5题 / 覆盖题库 3库 / 多选 1题；横向柱条（3 项 · 分类分布 · 题）：法规与执照 2 / 模式与调制 1 / 设备与测量 2；注记：「题库条数按当前题库集合长度派生，不靠路径哈希。」 |

本页由 3 个结构块组成，主要面板：筛选 / FILTER、题库概览 / OVERVIEW、题库浏览 / LIST。

**筛选 / FILTER** · 搜索 + 题库 + 分类 · 分类带题数平铺
- 条目行（3 条）：BANK ABANK BBANK C / 全部5法规与执照2模式与调制1设备与测量2 / 题库条数按当前题库集合长度 · 支持题号 / 关键词 / 分类筛选

**题库概览 / OVERVIEW** · 由题库集合、分类与题型派生 · 示意样本 · 非业务读数
- 读数（4 项）：总题数 / 题 5QUESTIONS / 覆盖题库 / 库 3A·B·C / 多选 / 题 1MULTI / 分类 / 类 3CATEGORY

**题库浏览 / LIST** · SORT · 题号 ↑ · 5 / 5 条示例 · 示意样本 · 非业务读数
- 操作：加载更多
- 条目行（2 条）：已显示 5 / 共 — · 每批 40 条，不显示页码

## 3. 与 S9 参考页的关系

- 参考页面板：`browse`（[browse.js](../modern/s9/src/pages/browse.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/browse` 条目为 `custom: true`，页面文件 [`press/pages/browse.js`](press/pages/browse.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
