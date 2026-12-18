# PIXEL PRESS · DXCC 世界地图页面设计（`/dxcc-map`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/dxcc-map` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/dxcc-map.js`](press/pages/dxcc-map.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/dxcc-map` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/dxcc-map` |
| 注册表标题 | DXCC 世界地图 |
| 页头标题 | DXCC 世界地图 |
| 分组 / 签名 | 工具与实时 / `map` |
| 现代风页面板 | `choro` |
| 数据来源 | crates/app/src/pages/dxcc_map.rs · pages/map/{map_view, dxcc_overlay, choropleth_overlay, world_data}.rs · ham_web_core::{dxcc, award_progress, log_stats} · data/dxcc.txt（340 实体）· public/dxcc-entities.bin（174 边界）· localStorage logbook / stats-scope |
| 可得状态 | 本地日志 + 编译期几何 · 离线可得；不发请求 / 不写 URL |
| 空态策略 | logbook 为空 → 0 / 0 / 340，地图全为未通联色，波段台只有「全部」；边界加载失败 → 地图区显示失败句，统计与实体表仍可用；未选实体 → 右侧提示「点地图上的实体」；未通联实体 → 详情写「未通联」，不补波段 |
| 页面实现 | [`press/pages/dxcc-map.js`](press/pages/dxcc-map.js) · [`../modern/s9/src/pages/choro.js`](../modern/s9/src/pages/choro.js) 的像素风重排 |

> 口径：着色与计数全部由本地 logbook 的 AwardProgress 派生；统计口径与日志页 / 统计页 / 报告页共用同一个 localStorage 值。已确认 = QSO 的 QSL 已收到（纸卡 / LoTW / eQSL）；已确认是已通联的子集。地图几何来自 public/dxcc-entities.bin，174 个实体有边界，其余 166 个以中心点标记；边界加载失败不画假边界。不写 URL / 不落盘 / 不发请求。页尾无相关主题 / 自测（/dxcc-map 未登记 related 与 topic_quiz）。设计板用一组示例日志快照，全部读数由快照派生，不补路径哈希；示例快照在板内标「示例快照」。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | DXCC 三态：已确认 / 已通联 / 未通联 / 340 实体：174 边界 + 166 中心点 / 波段切换（只列日志里出现过的波段） / 统计口径（全部 / 台站 / 操作员） / 已通联 / 已确认 / 未通联计数 / 实体详情 5 字段 + 波段清单 / 点实体跳 /log?q=实体名 | crates/app/src/pages/dxcc_map.rs · pages/map/{map_view, dxcc_overlay, choropleth_overlay, world_data}.rs · ham_web_core::{dxcc, award_progress, log_stats} · data/dxcc.txt（340 实体）· public/dxcc-entities.bin（174 边界）· localStorage logbook / stats-scope | 本地日志 + 编译期几何 · 离线可得；不发请求 / 不写 URL |
| 空态策略 | logbook 为空 → 0 / 0 / 340，地图全为未通联色，波段台只有「全部」；边界加载失败 → 地图区显示失败句，统计与实体表仍可用；未选实体 → 右侧提示「点地图上的实体」；未通联实体 → 详情写「未通联」，不补波段 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MAP / DXCC ATLAS |
| 主张（h1） | DXCC 世界地图 |
| 副题 | 按通联日志着色 · 已通联 / 已确认 / 未通联；点一个实体，读数留在右侧。 |
| 导语 / 边界说明 | 日志只保存在本机；已确认 = QSL 已收到（纸卡 / LoTW / eQSL）。岛屿等无国界实体以中心点标记。 136 / 340 实体 · 40.0% |
| 标签行 | SIG · MAP / LOCAL LOG / 示例快照 |
| 页头右栏仪器 | 注记：「340 实体 · 174 边界 / 166 中心点」 |

本页由 1 个结构块组成，主要面板：一张地图，三种状态。

**一张地图，三种状态**
- 注记：「奖状台 / DXCC ATLAS」
- 小标题：一张地图，三种状态
- 标签：340 ENTITIES / 3 态着色 / 本地存档
- 注记：「统计口径」
- 正文：「全部台站」
- 注记：「与日志页 / 统计页 / 报告页共用同一份口径」
- 正文：「该口径 340 实体 · 136 已通联」
- 读数（2 项）：已通联 136占 340 · 40.0% / 全部波段 · 340 实体 72
- 正文：「波段 / BAND 数字 = 已通联 / 已确认 · 只列日志里出现过的波段」
- 条目行（12 条）：全部 / 160m / 80m / 40m 等 12 项
- 正文：「DXCC · 340 ENTITIES」
- 操作：+ / − / ⤢
- 正文：「光标— 日本已确认 着色与计数只按本地通联日志自动统计；已确认 = QSL 已收到（纸卡 / LoTW / eQSL）。岛屿等无国界实体以中心点标记。」
- 注记：「按钮缩放 · 放大后拖拽 · 双击复位 · 悬停查看实体」
- 正文：「实体读数 / ENTITY READOUT CONFIRMED 已确认」
- 小标题：日本
- 正文：「Japan」
- 对照 / 词条（5 条）：DXCC 编号 / 前缀 / 大洲 / 已通联波段 等 5 项
- 正文：「40m已通联 20m已确认 15m已通联 10m已确认」
- 注记：「详情按全部波段统计；上方波段只改变地图与读数。」
- 操作：在日志中查看 / 关闭
- 注记：「本地日志 · 离线可得 不写 URL / 不落盘」

## 3. 与 S9 参考页的关系

- 参考页面板：`choro`（[choro.js](../modern/s9/src/pages/choro.js)）；对应重设计文档 [`s9-dxcc-map-page-redesign.md`](../modern/s9-dxcc-map-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`01` 的依据保持。

> 现代风参考要点：把「三张统计卡 + 一排波段 chip + 一张 1132×566 的大地图 + 地图下方才出现的实体详情」改成一座DXCC 奖状台（DXCC ATLAS）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：logbook 为空 → 0 / 0 / 340，地图全为未通联色，波段台只有「全部」；边界加载失败 → 地图区显示失败句，统计与实体表仍可用；未选实体 → 右侧提示「点地图上的实体」；未通联实体 → 详情写「未通联」，不补波段

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/dxcc-map` 条目为 `custom: true`，页面文件 [`press/pages/dxcc-map.js`](press/pages/dxcc-map.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
