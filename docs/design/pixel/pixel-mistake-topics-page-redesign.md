# PIXEL PRESS · 易错知识点页面设计（`/mistake-topics`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/mistake-topics` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/mistake-topics.js`](press/pages/mistake-topics.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/mistake-topics` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/mistake-topics` |
| 注册表标题 | 易错知识点 |
| 页头标题 | 易错知识点 |
| 分组 / 签名 | 备考闭环 / `browse` |
| 现代风页面板 | `pg_mistake_topics`（key `examReview`） |
| 数据来源 | mistake-book · study-stats（累计正确率）· crates/core 分类树（名称） |
| 可得状态 | 本地数据 · 无网络请求 |
| 空态策略 | 暂无归因错题 |
| 页面实现 | [`press/pages/mistake-topics.js`](press/pages/mistake-topics.js) · [`../modern/s9/src/pages/pg_mistake_topics.js`](../modern/s9/src/pages/pg_mistake_topics.js) 的像素风重排 |

> 口径：只读本地错题本与学习统计；不读 card-review / bookmarks，不写存储。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 域 / 知识点聚合 / 知识点累计正确率 / 热度档位 | mistake-book · study-stats（累计正确率）· crates/core 分类树（名称） | 本地数据 · 无网络请求 |
| 空态策略 | 暂无归因错题 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EXAM / ATLAS |
| 主张（h1） | 易错知识点 |
| 副题 | 错题按域与知识点聚合成热力图 |
| 导语 / 边界说明 | — |
| 标签行 | LOCAL SAVE |
| 页头操作 | 全部错题 → |
| 页头右栏仪器 | 读数（2 项）：知识点 12个 / 高危 3个；横向柱条（6 项 · 域图谱 · 题）：法规与执照 7 / 频率划分 6 / 操作规范 5 / 设备与测量 5 等 6 项；注记：「热度 = 累计错题数 / 作答数；点图筛下方知识点。」 |

本页由 1 个结构块组成，主要面板：域 × 知识点 / ERROR ATLAS。

**域 × 知识点 / ERROR ATLAS** · 按错题数从多到少
- 热力格（11 格，11 列）：「热力格示意」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_mistake_topics`（[pg_mistake_topics.js](../modern/s9/src/pages/pg_mistake_topics.js)）；对应重设计文档 [`s9-mistake-topics-page-redesign.md`](../modern/s9-mistake-topics-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`01` 的依据保持。

> 现代风参考要点：把「页头 → 一段提示 → N 张域卡片（每张里一排内容宽度的知识点 Chip）」改成一个归因图谱台（ERROR ATLAS）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：暂无归因错题

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/mistake-topics` 条目为 `custom: true`，页面文件 [`press/pages/mistake-topics.js`](press/pages/mistake-topics.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
