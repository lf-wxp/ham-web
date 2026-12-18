# PIXEL PRESS · 中继台与数字网关页面设计（`/repeater`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/repeater` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/repeater.js`](press/pages/repeater.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/repeater` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/repeater` |
| 注册表标题 | 中继台与网关 |
| 页头标题 | 中继台与数字网关 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_repeater`（key `operating`） |
| 数据来源 | ham_web_core::repeater::{REPEATER_CONCEPTS, DIGITAL_GATEWAYS, INTERNET_GATEWAYS} · GET /api/repeaters（RepeaterBook 代理，7 天缓存 / ≤500 条）· chirp_csv::{export, ExportOptions, SkipCounts} · repeater_horizon::{horizon, has_coordinates} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 静态三块编译期可得；查询台需后端，失败 / 空有固定文案 |
| 空态策略 | 4 / 4 / 3 条常量恒非空（repeater_data_populated 断言）；查询台可失败、可空、可筛到 0 条，各有独立表现 |
| 接口 | /api/repeaters |
| 页面实现 | [`press/pages/repeater.js`](press/pages/repeater.js) · [`../modern/s9/src/pages/pg_repeater.js`](../modern/s9/src/pages/pg_repeater.js) 的像素风重排 |

> 口径：静态 11 条逐字照录 core；查询台 6 行结果取自 e2e 夹具，坐标是板上示意。查询、筛选、导出、地平线是页面原有能力，条数不写死：查询进页不发请求，点「查询」才请求 /api/repeaters；服务端缓存 7 天、单次最多 500 条。链路、接入 chips、原理形状、四步流程与导出摘要是呈现派生，原文整句仍在卡与行里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条中继原理（术语 + 说明） / 4 种数字中继（类型 / 协议 / 说明） / 3 套互联网网关（名称 / 说明） / 中继台查询：国家 → 6 列结果 → 呼号 / 城市筛选 / CHIRP 导出：2 个开关 + 4 类跳过计数 / 无线电地平线：高度 → 半径 → 地图圆圈 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::repeater::{REPEATER_CONCEPTS, DIGITAL_GATEWAYS, INTERNET_GATEWAYS} · GET /api/repeaters（RepeaterBook 代理，7 天缓存 / ≤500 条）· chirp_csv::{export, ExportOptions, SkipCounts} · repeater_horizon::{horizon, has_coordinates} · topic_quiz::TOPIC_TOPS · related::RELATED | 静态三块编译期可得；查询台需后端，失败 / 空有固定文案 |
| 空态策略 | 4 / 4 / 3 条常量恒非空（repeater_data_populated 断言）；查询台可失败、可空、可筛到 0 条，各有独立表现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / REPEATER |
| 主张（h1） | 中继台与数字网关 |
| 副题 | 中继台原理 · 数字中继 · 热点 · 互联网网关 |
| 导语 / 边界说明 | 只做两件事：静态速查（异频 / 频差 / 亚音 / 回波，D-STAR / DMR / C4FM / Hotspot，EchoLink / IRLP / AllStar）与一个远端查询台（按国家拉 RepeaterBook，筛选、导出 CHIRP、按选中台画无线电地平线）。不列设备型号、功率、覆盖保证或通联流程；页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页正文。 4 概念 · 4 数字中继 · 3 互联网网关 · 1 … |
| 标签行 | LIVE · RepeaterBook 只读 / LOCAL · CHIRP 导出 / SIG · READ |
| 页头右栏仪器 | 卡片（6 张）：数据管线 / DATA PATH1 远端 / 01 / 02 / 03 等 6 项 |

本页由 5 个结构块组成，主要面板：01 中继原理 / REPEATER BASICS、02 数字中继与网关 / DIGITAL & HOTSPOT、03 中继台数据库查询 / LOOKUP DESK、04 互联网语音网关 / VOIP GATEWAYS。

**自由区块（无面板外壳）**
- 读数（4 项）：中继原理 条 / 数字中继 种 / 互联网网关 套 / 查询台 台

**01 中继原理 / REPEATER BASICS** · 4 条概念 · 结果表 4 列的读法
- 正文：「先读这 4 条：结果表里的「频率 / 频差 / 亚音」三列说的就是同一件事，「回波」用来确认是否真的打开了中继。」
- 卡片（4 张）：异频中继 / 频差 / 亚音 CTCSS / 回波
- 注记：「4 条概念逐字照录 REPEATER_CONCEPTS。形状只表达语义：双向转发、两段频差、亚音闸门、回传；频差上的 0.6 MHz / 5 MHz 取自原文，其余不标具体台站参数。」

**02 数字中继与网关 / DIGITAL & HOTSPOT** · 4 种 · 3 协议 + 1 热点
- 条目行（4 条）：电台 / 数字中继 / 热点 / 互联网网关 / 远端台站
- 注记：「载荷 / PAYLOAD 数字语音 · 协议要匹配」
- 条目行（4 条）：D-STAR / DMR / C4FM / Hotspot
- 注记：「4 条说明逐字照录 DIGITAL_GATEWAYS；「接入」chips 取自各自说明（互联网网关 / 全球互联 / 双时隙 · 色码 · 通话组 / 兼容模拟 FM / 无需本地中继），不新增字段。链路只表示「射频进、IP 出」的相对位置：D-STAR / DMR / C4F…」

**03 中继台数据库查询 / LOOKUP DESK** · 示例状态 · 6 条 · 唯一可交互块
- 正文：「按国家 / 地区拉取 RepeaterBook 收录的中继台（英文名，如 China、Japan、United States），可按呼号或城市筛选。整页只有这一块会发请求与写文件，顺序是固定的四步：选国家 → 查询 → 筛选 → 导出或画地平线；筛选与两个开关都只作用于「当前这…」
- 正文：「01 选国家 / 地区 China 02 查询 6 条 03 筛选呼号 / 城市 6 / 6 04 导出 / 地平线 2 条 · 22.6 km」
- 正文：「国家 / 地区」
- 操作：查询
- 正文：「筛选 China · 共 6 条」
- 正文：「CHIRP 导出 / EXPORT」
- 标签：本地文件
- 注记：「把当前筛选出的中继台导出成 CHIRP 通用 CSV，在 CHIRP 里用「文件 → 导入」写进手台。亚音只认标准 CTCSS。格式按 CHIRP 通用 CSV 的约定生成，导入前请先在 CHIRP 里核对频率、频差与亚音；发射前请确认频率与功率符合你持有的操作证类别。」
- 条目行（2 条）：只导出落在业余波段内的频点（按我国口径） / 跳过已停用（Off-air）的中继
- 操作：导出 CHIRP CSV
- 注记：「已导出 2 条chirp-china.csv」
- 条目行（4 条）：1 条因频率缺失或无效被跳过 / 1 条因已停用被跳过 / 1 条因接收或发射频率在业余波段之外被跳过 / 1 条因亚音不是标准 CTCSS 被跳过
- 注记：「导出的条数由当前筛选与两个开关共同决定；0 条时不下载空文件。」
- 表格（8 列 × 6 行）：表头 呼号 / 频率 / 频差 / 亚音 / 城市 / 使用 等 8 项；样例行 BR1BJ / 145.6500 / -0.6000 / 88.5 / Beijing / OPEN / On-air / 已选中 / BR3SH / 439.4000 / -5.0000 / — / Shanghai, CN / OPEN / On-air / 画出
- 正文：「BR1BJ 145.6500MHz 已选中 频差-0.6000亚音88.5城市Beijing使用OPEN状态On-air BR3SH 439.4000MHz 画出 频差-5.0000亚音—城市Shanghai, CN使用OPEN状态On-air W6US 442.0000MHz…」
- 小标题：BR1BJ 145.6500 MHz 的无线电地平线
- 正文：「示例 · 30 m」
- 操作：关闭
- 正文：「天线离地高度（m） 无线电地平线半径约 22.6 km（标准大气，等效地球半径系数 K = 4/3）」
- 注记：「这是这副天线对地面（高度 0）接收点的地平线：对方天线越高，能通的距离越远（两端各算一段再相加）。地形遮挡、绕射和天线增益都没算，只是几何上限。」
- 像素化 SVG 图形：「中继台无线电地平线地图」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 卡片（3 张）：结果 6 行取自 e2e 夹具 repeater_chirp / 数据来自 RepeaterBook 公开接口；中国的业余中继数据较少，可切换到其他国家 / 地区查看。 / 查询：进页不发请求，点「查询」才请求 /api/repeaters

**04 互联网语音网关 / VOIP GATEWAYS** · 3 套 · 与 02 不是同类
- 正文：「02 讲「中继台侧用什么协议说话」，这块讲「怎么把语音带进互联网」：三套网关都落在语音链路的外侧，不改变本地中继的频率与礼仪。」
- 卡片（3 张）：EchoLink / IRLP / AllStar
- 注记：「3 条说明逐字照录 INTERNET_GATEWAYS；身份 chips 取自说明（电脑 / 手机接入、远地中继或会议、先听再发、开源 Asterisk、自建节点、链路互联），不新增字段。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_repeater`（[pg_repeater.js](../modern/s9/src/pages/pg_repeater.js)）；对应重设计文档 [`s9-repeater-page-redesign.md`](../modern/s9-repeater-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「两张知识表 + 一张查询卡 + 一张定义列表」改成一座中继台值班台（REPEATER DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：4 / 4 / 3 条常量恒非空（repeater_data_populated 断言）；查询台可失败、可空、可筛到 0 条，各有独立表现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/repeater` 条目为 `custom: true`，页面文件 [`press/pages/repeater.js`](press/pages/repeater.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
