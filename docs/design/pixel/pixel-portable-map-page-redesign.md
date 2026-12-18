# PIXEL PRESS · SOTA / POTA 地图页面设计（`/portable-map`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/portable-map` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/portable-map.js`](press/pages/portable-map.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/portable-map` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/portable-map` |
| 注册表标题 | SOTA / POTA 地图 |
| 页头标题 | SOTA / POTA 地图 |
| 分组 / 签名 | 工具与实时 / `map` |
| 现代风页面板 | `pg_portable_map`（key `toolMap`） |
| 数据来源 | pages/log/mod.rs（logbook：localStorage 快照 + IndexedDB 权威）· core/logbook.rs 的 my_sota_ref / my_pota_ref · GET /api/sota?ref= · GET /api/pota?ref=（crates/server/src/portable.rs）· pages/map/{map_view,projection,world_data}.rs |
| 可得状态 | 需后端 · 可降级；本地日志随时可得，坐标逐编号查询，单个失败不阻塞后续 |
| 空态策略 | 无本台编号 → 「暂无 SOTA / POTA 激活记录…」；有编号但全部未取到坐标 → 明说 N 个编号未定位，不显示「暂无激活记录」；名称为空 → 「名称未返回」 |
| 接口 | /api/sota · /api/pota |
| 页面实现 | [`press/pages/portable-map.js`](press/pages/portable-map.js) · [`../modern/s9/src/pages/pg_portable_map.js`](../modern/s9/src/pages/pg_portable_map.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求以外的副作用；日志只读，地图只画已经取到坐标的编号。编号按 BTreeSet 去重（SOTA 在前、POTA 在后）；同一编号多条通联只出一个点。查询失败的编号不补 0、不猜坐标，留在台账的未定位分组。页尾自测 0 / 相关主题 0 / 溯源未挂载，全部如实缺席。设计板不新增搜索、筛选、排序、详情、重试、导出或第二个接口。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 本机日志的 my_sota_ref / my_pota_ref（trim + 大写去重） / SOTA 山峰：编号 / 名称 / 纬度 / 经度 / POTA 公园：编号 / 名称 / 纬度 / 经度 / 世界地图拖拽 / 缩放 / 重置 / 悬停经纬度 / 已定位标记与未定位编号台账 | pages/log/mod.rs（logbook：localStorage 快照 + IndexedDB 权威）· core/logbook.rs 的 my_sota_ref / my_pota_ref · GET /api/sota?ref= · GET /api/pota?ref=（crates/server/src/portable.rs）· pages/map/{map_view,projection,world_data}.rs | 需后端 · 可降级；本地日志随时可得，坐标逐编号查询，单个失败不阻塞后续 |
| 空态策略 | 无本台编号 → 「暂无 SOTA / POTA 激活记录…」；有编号但全部未取到坐标 → 明说 N 个编号未定位，不显示「暂无激活记录」；名称为空 → 「名称未返回」 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / ACTIVATION PLOTTER |
| 主张（h1） | SOTA / POTA 地图 |
| 副题 | 已激活的山峰与公园分布 |
| 导语 / 边界说明 | SCOPE只读本机日志里「我的 SOTA 山峰 / 我的 POTA 公园」；对方编号（S2S / P2P）不上图。按编号去重，坐标来自 SOTA / POTA 公开接口。 |
| 标签行 | LOCAL · 日志只读 / REMOTE · SOTA / POTA API / SIG · MAP |
| 读法顺序 | 01 读台账 → 02 看地图 → 03 辨空态 |
| 页头右栏仪器 | 条目行（6 条）：坐标闸门 / COORDINATE GATE SAMPLE / 日志条目 / 去重编号 / 坐标查询 等 6 项 |

本页由 2 个结构块组成，主要面板：01 激活图台 / ACTIVATION PLOTTER。

**自由区块（无面板外壳）**
- 读数（4 项）：日志条目 条 / 去重编号 个 / 已定位 个 / 未定位 个

**01 激活图台 / ACTIVATION PLOTTER** · 06 标记 · 02 未定位 · 08 编号
- 正文：「读数、地图与台账共用同一份日志快照：先把日志里的本台编号去重，再逐个换成坐标。地图只画已经取到坐标的点；失败留在台账，不把「取不到」写成「没有」。」
- 像素化 SVG 图形：「本机已激活的 SOTA 山峰 / POTA 公园世界地图：6 个已定位点，2 个编号未取到坐标」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「MAPPED 06 / 08」
- 操作：+ / − / ⤢
- 正文：「光标—」
- 注记：「SOTA 山峰 4 POTA 公园 2 未定位 2 示意样本 · 非实时」
- 卡片（3 张）：标记读法： / 口径： / 来源：
- 正文：「本机台账 / LOGBOOK READY」
- 读数（2 项）：/ 08 / 4
- 图示 / 图形：「已定位点中 SOTA 4 个、POTA 2 个」
- 卡片（5 张）：4 / G/LD-001 / G/SP-001 / JA/NN-001 等 5 项
- 卡片（3 张）：2 / K-1234 / K-5678
- 条目行（3 条）：2 / BY/BJ-001 / K-0001
- 注记：「同编号多条通联只算一个点；未取到坐标的编号不补点、不伪装成 0 个激活。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_portable_map`（[pg_portable_map.js](../modern/s9/src/pages/pg_portable_map.js)）；对应重设计文档 [`s9-portable-map-page-redesign.md`](../modern/s9-portable-map-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`01` 的依据保持。

> 现代风参考要点：把「一张整宽世界地图 + 页头一个数量」改成一座激活图台（ACTIVATION PLOTTER）：地图、台账、读数同屏。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：无本台编号 → 「暂无 SOTA / POTA 激活记录…」；有编号但全部未取到坐标 → 明说 N 个编号未定位，不显示「暂无激活记录」；名称为空 → 「名称未返回」

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/portable-map` 条目为 `custom: true`，页面文件 [`press/pages/portable-map.js`](press/pages/portable-map.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
