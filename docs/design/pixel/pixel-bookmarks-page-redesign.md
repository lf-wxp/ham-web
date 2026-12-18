# PIXEL PRESS · 收藏集 / BOOKMARKS 页面设计（`/bookmarks`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/bookmarks` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/bookmarks.js`](press/pages/bookmarks.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/bookmarks` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/bookmarks` |
| 注册表标题 | 收藏集 |
| 页头标题 | 收藏集 / BOOKMARKS |
| 分组 / 签名 | 备考闭环 / `browse` |
| 现代风页面板 | `pg_bookmarks`（key `examReview`） |
| 数据来源 | card-review · mistake-book · bookmarks |
| 可得状态 | 本地数据 · 首次访问可为空 |
| 空态策略 | 暂无本地练习 / 考试记录 |
| 页面实现 | [`press/pages/bookmarks.js`](press/pages/bookmarks.js) · [`../modern/s9/src/pages/pg_bookmarks.js`](../modern/s9/src/pages/pg_bookmarks.js) 的像素风重排 |

> 口径：进度与正确率必须由本地存档派生；空数据保持 —，不补 0 或示例值。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 题卡与选项 / 判分结果 / 已答 / 总题数 / 错题与收藏 | card-review · mistake-book · bookmarks | 本地数据 · 首次访问可为空 |
| 空态策略 | 暂无本地练习 / 考试记录 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / BROWSE |
| 主张（h1） | 收藏集 / BOOKMARKS |
| 副题 | 按分组筛选 · 就地移出 · 选项标注正确答案 · 解析常开 · 知识考点默认收起 |
| 导语 / 边界说明 | — |
| 标签行 | — |

本页由 3 个结构块组成，主要面板：收藏概览 / OVERVIEW、分组管理 / GROUPS、收藏列表 / LIST。

**收藏概览 / OVERVIEW** · 由 bookmarks / bookmark-groups 派生 · 示意样本 · 非业务读数
- 读数（4 项）：总收藏 / 题 5BOOKMARKS / 分组 / 个 3GROUPS / 未分组 / 题 1LOOSE / 题库分布 / A·B·C 2·2·1BANK

**分组管理 / GROUPS** · bookmark-groups · 本地存储
- 操作：新建分组 / 打印
- 范围 / 筛选：全部（当前） / 未分组 / 必考2（当前） / 天线1 / 法规1

**收藏列表 / LIST** · 本地数据 · 3 / 5 条示例
- 操作：加载更多（演示）

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_bookmarks`（[pg_bookmarks.js](../modern/s9/src/pages/pg_bookmarks.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：暂无本地练习 / 考试记录

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/bookmarks` 条目为 `custom: true`，页面文件 [`press/pages/bookmarks.js`](press/pages/bookmarks.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
