# PIXEL PRESS · CQ / ITU 分区地图页面设计（`/zone-map`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/zone-map` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/zone-map.js`](press/pages/zone-map.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/zone-map` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/zone-map` |
| 注册表标题 | CQ / ITU 分区地图 |
| 页头标题 | CQ / ITU 分区地图 |
| 分组 / 签名 | 传播与设备 / `map` |
| 现代风页面板 | `pg_zone_map`（key `propagation`） |
| 数据来源 | ham_web_core::zone::{CQ_ZONE_MAX, ITU_ZONE_MAX, cq_zone_counts, itu_zone_counts, entities_in_cq, entities_in_itu, ZONE_CONCEPTS, ZONE_TIPS} · ham_web_core::dxcc::entities（340 条）· public/dxcc-entities.bin（174 个边界） |
| 可得状态 | 编译期实体表 · 边界二进制按需加载 · 离线可用 |
| 空态策略 | 未选分区 → 提示选择；空分区 → 明示 0 个实体；边界加载失败 → 明说失败，不画假边界 |
| 页面实现 | [`press/pages/zone-map.js`](press/pages/zone-map.js) · [`../modern/s9/src/pages/pg_zone_map.js`](../modern/s9/src/pages/pg_zone_map.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；实体表与分区计数来自 core，边界来自 dxcc-entities.bin。分区几何不公开且常横跨国界，地图按每个 DXCC 实体的主分区整块着色，不是精确分区边界。空分区是真实数据（CQ 5 个 / ITU 36 个），不补实体、不补 0 以外的读数。页尾只有相关主题：/zone-map 未登记进 topic_quiz::TOPIC_TOPS。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | CQ / ITU 分区号（40 / 90） / 分区实体计数（含 0） / 实体中文名与主分区 / 简化边界（174 个）与中心点（166 个） / 5 条概念 + 4 条要点 / 相关主题 4 条（外壳） | ham_web_core::zone::{CQ_ZONE_MAX, ITU_ZONE_MAX, cq_zone_counts, itu_zone_counts, entities_in_cq, entities_in_itu, ZONE_CONCEPTS, ZONE_TIPS} · ham_web_core::dxcc::entities（340 条）· public/dxcc-entities.bin（174 个边界） | 编译期实体表 · 边界二进制按需加载 · 离线可用 |
| 空态策略 | 未选分区 → 提示选择；空分区 → 明示 0 个实体；边界加载失败 → 明说失败，不画假边界 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / ZONE PLOTTER |
| 主张（h1） | CQ / ITU 分区地图 |
| 副题 | 按每个 DXCC 实体的主分区着色；定位呼号或实体，读出它落在哪个分区、同区还有谁。 |
| 导语 / 边界说明 | 呼号结构与斜杠后缀见 呼号知识；WAZ / DXCC 奖状进度见 DX 奖状。 340 实体 · 40 CQ / 90 ITU · 5 + 36 空区 |
| 标签行 | SIG · MAP / STATIC · 编译期 / 近似着色 |
| 页头右栏仪器 | 注记：「174 个实体有边界 · 166 个只标中心点」 |

本页由 2 个结构块组成，主要面板：一张图，两条读数、分区常识 / CONCEPTS、使用要点 / FIELD NOTES。

**一张图，两条读数**
- 注记：「分区台 / ZONE PLOTTER」
- 小标题：一张图，两条读数
- 标签：CQ 40 / ITU 90 / 340 实体 / 示例 · CQ 25
- 操作：CQ 分区40 / ITU 分区90 / 定位 / 清除
- 注记：「支持呼号或中文实体名 · Enter 定位」
- 正文：「340 实体 · 174 边界 / 166 中心点」
- 像素化 SVG 图形：「CQ / ITU 分区世界地图：按 DXCC 实体主分区着色，可点选分区」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「CQ · 40 ZONES」
- 操作：+ / − / ⤢
- 正文：「光标— CQ 253 实体 按每个 DXCC 实体的主分区整块着色；跨分区大国只取主分区，本图用于「分区大致在哪、包含谁」，不是精确的分区边界。 当前分区 / SELECTED ZONE LOCKED 25 CQ 分区 3 个 DXCC 实体 主分区着色 · 同区 3 个实体」
- 条目行（3 条）：朝鲜 / 韩国 / 日本
- 注记：「分区几何不公开 按主分区近似」
- 注记：「分区标尺 / ZONE RULER」
- 正文：「每一格都是一个分区 色相 = 分区序号 斜纹 = 空分区 CQ · 40 格 · 35 含实体 / 5 空」
- 条目行（40 条）：01 1 / 02 0 / 03 0 / 04 0 等 40 项
- 注记：「点格子选分区；空区（CQ 02 / 03 / 04 / 18 / 19）照样列出，读数为 0 也不隐藏。」

**并排面板（第 2 组）**

**分区常识 / CONCEPTS** · 5 条 · 来自 core
- 卡片（5 张）：CQ 分区 / ITU 分区 / 中国所在分区 / 与 DXCC 的区别 等 5 项

**使用要点 / FIELD NOTES** · 4 条 · 操作口径
- 条目行（5 条）：竞赛中常需交换 CQ 分区号，可在「呼号知识」页输入呼号直接读出。 / WAZ 奖状要求通联全部 40 个 CQ 分区；用本图对照日志查看缺口。 / 跨分区的大国以主分区编号为准，边境操作时以执照与本地约定为准。 / ITU 分区常用于频率协调与官方文书，日常通联交换的通常是 CQ 分区。 等 5 项

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_zone_map`（[pg_zone_map.js](../modern/s9/src/pages/pg_zone_map.js)）；对应重设计文档 [`s9-zone-map-page-redesign.md`](../modern/s9-zone-map-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张 1132×566 的地图 + 一张 40/90 枚 chip 的图例 + 一张在页尾的分区构成卡」改成一座分区台（ZONE PLOTTER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选分区 → 提示选择；空分区 → 明示 0 个实体；边界加载失败 → 明说失败，不画假边界

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/zone-map` 条目为 `custom: true`，页面文件 [`press/pages/zone-map.js`](press/pages/zone-map.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
