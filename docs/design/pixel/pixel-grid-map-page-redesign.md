# PIXEL PRESS · 网格地图页面设计（`/grid-map`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/grid-map` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/grid-map.js`](press/pages/grid-map.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/grid-map` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/grid-map` |
| 注册表标题 | 网格地图 |
| 页头标题 | 网格地图 |
| 分组 / 签名 | 工具与实时 / `map` |
| 现代风页面板 | `pg_grid_map`（key `toolMap`） |
| 数据来源 | crates/app/src/pages/grid_map.rs · pages/log/grid_map/*（state / toolbar / stats_bar / overlay / panels / details）· pages/map/map_view.rs · ham_web_core::{grid, grid_filter, log_stats} · localStorage logbook / station-info / stats-scope · GET /api/geocode |
| 可得状态 | 本地日志 + 编译期几何 · 本地可得；反查地名需后端（/api/geocode 失败时只给中心经纬度） |
| 空态策略 | logbook 为空 → 只画查询标记与本台，读数为 0；station-info 无网格 → 不画本台与路径、路径开关禁用；筛选无命中 → 热力清空、读数 0；查询非法 → 输入框内联错误句 |
| 接口 | /api/geocode |
| 页面实现 | [`press/pages/grid-map.js`](press/pages/grid-map.js) · [`../modern/s9/src/pages/pg_grid_map.js`](../modern/s9/src/pages/pg_grid_map.js) 的像素风重排 |

> 口径：页头「已通联 N 个网格」按统计口径算，不随地图筛选变化；读数条的 field / square / 网格 / DXCC / QSL 随筛选重算；猎取条与邻近推荐按全量日志算，不随筛选变化。设计板用一组示例日志快照，全部读数由快照派生，不补路径哈希；地名在图内标「示例地名」。页尾未登记相关主题与自测，块不出现。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 已通联网格 / field / square 聚合 / 波段 / 模式 / DXCC / 年份 / QSL / 呼号筛选 / 统计口径（全部 / 台站 / 操作员） / 查询中心与反查地名 / field / square 热力与点击明细 / 灰线 / 通联路径图层 / 本台 field / 全球 square 猎取 / 导出 SVG / 复制摘要 | crates/app/src/pages/grid_map.rs · pages/log/grid_map/*（state / toolbar / stats_bar / overlay / panels / details）· pages/map/map_view.rs · ham_web_core::{grid, grid_filter, log_stats} · localStorage logbook / station-info / stats-scope · GET /api/geocode | 本地日志 + 编译期几何 · 本地可得；反查地名需后端（/api/geocode 失败时只给中心经纬度） |
| 空态策略 | logbook 为空 → 只画查询标记与本台，读数为 0；station-info 无网格 → 不画本台与路径、路径开关禁用；筛选无命中 → 热力清空、读数 0；查询非法 → 输入框内联错误句 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | LOGBOOK / GRID CHART |
| 主张（h1） | 网格地图 |
| 副题 | Maidenhead 网格定位 · 查询与已通联分布：一个输入读出中心与地图位置，点 field / square 看网格与 QSO。 |
| 导语 / 边界说明 | 本页只读日志里的网格与统计口径；录入、QSL 状态在通联日志里维护。板上为 14 条示例快照，读数全部由快照派生。 已通联 12 个网格 · 7 field · 11 square |
| 标签行 | SIG · MAP / LOCAL · 日志 / 示例快照 |
| 页头右栏仪器 | 注记：「14 条 QSO · 12 网格 · 5 QSL 已确认」 |

本页由 1 个结构块组成，主要面板：一张图，三处读数。

**一张图，三处读数**
- 注记：「网格台 / GRID PLOTTER」
- 小标题：一张图，三处读数
- 标签：14 条示例 QSO / 12 网格 / 示例 · PM95
- 注记：「网格查询 / LOCATOR」
- 操作：定位
- 注记：「筛选 / FILTER」
- 正文：「全部波段 全部模式 全部实体 全部年份 全部 QSL」
- 注记：「图层 / LAYERS」
- 正文：「灰线 通联路径」
- 正文：「FIELD—20°×10° SQUARE—2°×1° 网格—完整网格码 DXCC—实体 QSL—已确认条数」
- 操作：导出 SVG / 复制摘要
- 像素化 SVG 图形：「已通联网格地图：等距圆柱投影，field / square 两级热力，可缩放、平移与点选」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「L1 · FIELD」
- 操作：+ / − / ⤢
- 正文：「光标—」
- 注记：「本台 OM89logbook → 网格」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_grid_map`（[pg_grid_map.js](../modern/s9/src/pages/pg_grid_map.js)）；对应重设计文档 [`s9-grid-map-page-redesign.md`](../modern/s9-grid-map-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`01` 的依据保持。

> 现代风参考要点：把「一张查询卡 + 一张 1132×566 的地图卡 + 地图下方的一串面板」改成一座网格台（GRID PLOTTER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：logbook 为空 → 只画查询标记与本台，读数为 0；station-info 无网格 → 不画本台与路径、路径开关禁用；筛选无命中 → 热力清空、读数 0；查询非法 → 输入框内联错误句

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/grid-map` 条目为 `custom: true`，页面文件 [`press/pages/grid-map.js`](press/pages/grid-map.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
