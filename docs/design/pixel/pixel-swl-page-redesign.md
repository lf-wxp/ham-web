# PIXEL PRESS · SWL 短波监听页面设计（`/swl`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/swl` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/swl.js`](press/pages/swl.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/swl` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/swl` |
| 注册表标题 | SWL 短波监听 |
| 页头标题 | SWL 短波监听 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_swl`（key `advanced`） |
| 数据来源 | ham_web_core::swl::{SWL_TARGETS（6 行 × 3）, SWL_BANDS（9 行 × 2）, SWL_TIPS（5 条）} · data/knowledge-i18n/{en,es}/swl.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（swl_data_populated 断言：SWL_TARGETS ≥ 5 / SWL_BANDS ≥ 8 / SWL_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/swl.js`](press/pages/swl.js) · [`../modern/s9/src/pages/pg_swl.js`](../modern/s9/src/pages/pg_swl.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；6 行 × 3、9 行 × 2 与 5 条要点逐字照录 core，中文经知识库词典翻译（20 键；NAVTEX / WEFAX / VOLMET 与米波段名、范围不进词典）。A/B/C 分组、T1–T6、B1–B9、低 / 中 / 高段、开机四步、摘词与米波段鼓是呈现派生，原文整句仍在各条里；不新增台站、频率、时间表、功率或可收性判断。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 类监听目标（名称 / 类别 / 说明） / 9 个广播米波段（米波段 / 频率范围） / 5 条入门要点 / A/B/C 接收方式分组（呈现派生） / 低 / 中 / 高段与 B1–B9（呈现派生） / 米波段鼓与昼夜读法（呈现派生） / 自测 3 题（外壳 · 操作 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::swl::{SWL_TARGETS（6 行 × 3）, SWL_BANDS（9 行 × 2）, SWL_TIPS（5 条）} · data/knowledge-i18n/{en,es}/swl.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（swl_data_populated 断言：SWL_TARGETS ≥ 5 / SWL_BANDS ≥ 8 / SWL_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / SHORTWAVE LISTENING |
| 主张（h1） | SWL 短波监听 |
| 副题 | 短波广播 · 数传解码 · 接收入门 |
| 导语 / 边界说明 | 从一台带 SSB 的收音机或 RTL-SDR 开始：先认监听目标与米波段，再按开机顺序接天线、挑时段、记日志。页尾自测与相关主题由路由外壳追加；本页只讲收听，不发射。 SCOPE本页只讲短波收听内容、米波段与入门要点；频率数据在 /frequencies，传播规律在 /propagation，SDR 在 /sdr，执照与发射权限在 /license。 6 类目标 · 9 个米波段 · 5 条要点 |
| 标签行 | STATIC · 编译期 / RX ONLY · 只收不发 / SIG · READ |
| 读法顺序 | 01 目标 → 02 波段 → 03 开机 → 04 自测 |
| 页头右栏仪器 | 正文：「BAND DRUM / 米波段9 段」；条目行（9 条）：120m / 90m / 60m / 49m 等 9 项；正文：「2.300 — 21.850MHz」；注记：「首末米波段跨度 · 9 段不连续覆盖；不是频率刻度，也不表示当前可收。」；注记：「RX ONLY只收不发非调谐控件」 |

本页由 4 个结构块组成，主要面板：01 监听目标 / LISTENING TARGETS、02 广播米波段 / BROADCAST BANDS、03 开机顺序 / START-UP。

**自由区块（无面板外壳）**
- 读数（4 项）：监听目标 类 / 广播米波段 段 / 开机顺序 步 / 页尾自测 题

**01 监听目标 / LISTENING TARGETS** · 6 类 · A 直接收听 3 / B 看图文 2 / C 交给软件 1
- 正文：「6 类目标按「怎么接收」分三组：A 组用耳朵，B 组用眼睛看图文，C 组把信号交给软件。组内保持 core 原序，分组不改变原文。」
- 正文：「A」
- 小标题：直接收听
- 正文：「LIVE 3 类 人声与电码：短波广播、业余通联、航空气象，开机就能听。」
- 卡片（3 张）：短波广播 INTERNATIONAL BROADCAST / 业余通联 AMATEUR RADIO / 航空气象 AVIATION WEATHER
- 正文：「B」
- 小标题：看图文
- 正文：「COPY 2 类 气象传真是一张图，NAVTEX 是一段报文。」
- 卡片（2 张）：气象传真 WEATHER FAX / NAVTEX MARITIME
- 正文：「C」
- 小标题：交给软件
- 正文：「DECODE 1 类 RTTY、SSTV、PSK 等信号，配合软件解码。 T6 解码」
- 小标题：数传解码
- 正文：「DATA DECODE 配合软件解码 RTTY、SSTV、PSK 等信号。 RTTYSSTVPSK配合软件」
- 注记：「MODE · DECODE原文照录」
- 注记：「6 条名称 / 类别 / 说明逐字照录 ham_web_core::swl::SWL_TARGETS；T1–T6、A/B/C 分组、英文小标与摘词是呈现派生，原文整句仍在每张卡里。本页不新增台站、频率、时间表或设备型号。」

**02 广播米波段 / BROADCAST BANDS** · 9 段 · 2300–21850 kHz · 低 4 / 中 3 / 高 2
- 正文：「9 个米波段按频率从低到高排成低段、中段、高段三组。傍晚 / 夜间优先低段、白天优先高段（来自 03 要点）；频率随季节与时段变化（来自短波广播说明）。」
- 图示 / 图形：「读法示意：傍晚与夜间优先低段 120–49 米，白天优先高段 16–13 米；只复述 03 要点，不表示当前传播。」
- 正文：「01」
- 小标题：低段
- 正文：「LOW 4 段 120–49m2300–6200 kHz」
- 条目行（4 条）：B1 120m / B2 90m / B3 60m / B4 49m
- 正文：「02」
- 小标题：中段
- 正文：「MID 3 段 31–19m9400–15800 kHz」
- 条目行（3 条）：B5 31m / B6 25m / B7 19m
- 正文：「03」
- 小标题：高段
- 正文：「HIGH 2 段 16–13m17480–21850 kHz」
- 条目行（2 条）：B8 16m / B9 13m
- 注记：「9 条米波段与 9 条频率范围逐字照录 ham_web_core::swl::SWL_BANDS；低 / 中 / 高分组、B1–B9 与昼夜读法只复述原文，不新增波段边界、发射时间表或可收性判断。」

**03 开机顺序 / START-UP** · 4 步 + 1 条红线 · 原序 · 不记录进度
- 正文：「01–04 是开机顺序：设备、天线、传播、日志。05 不是第五步，是收听前就要知道的发射红线。四条步骤按 core 原序排列，不表示完成进度。」
- 条目行（4 条）：设备 / 天线 / 传播 / 日志
- 正文：「05RX ONLY」
- 注记：「红线 / BOUNDARY」
- 小标题：只收，不发
- 正文：「接收不违法，但切勿擅自发射（无证发射违法）。 接收不违法 无证发射违法」
- 注记：「5 条要点逐字照录 ham_web_core::swl::SWL_TIPS；01–04 的步骤名、摘词与 05 红线分栏是呈现派生，原文整句仍在每条里。本页不提供发射按钮、设备控制或计时器。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_swl`（[pg_swl.js](../modern/s9/src/pages/pg_swl.js)）；对应重设计文档 [`s9-swl-page-redesign.md`](../modern/s9-swl-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张表 + 一列频段 + 一列要点」改成一座短波收听台（SWL LISTENING POST）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（swl_data_populated 断言：SWL_TARGETS ≥ 5 / SWL_BANDS ≥ 8 / SWL_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/swl` 条目为 `custom: true`，页面文件 [`press/pages/swl.js`](press/pages/swl.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
