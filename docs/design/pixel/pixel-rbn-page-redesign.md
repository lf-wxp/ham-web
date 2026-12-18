# PIXEL PRESS · RBN 信标网络页面设计（`/rbn`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/rbn` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/rbn.js`](press/pages/rbn.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/rbn` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/rbn` |
| 注册表标题 | RBN 信标网络 |
| 页头标题 | RBN 信标网络 |
| 分组 / 签名 | 工具与实时 / `board` |
| 现代风页面板 | `pg_rbn`（key `toolLive`） |
| 数据来源 | GET /api/rbn?callsign= · crates/server/src/rbn.rs（telnet.reversebeacon.net:7000 · 4 s 监听 · 30 s 缓存 · ≤ 100 条）· crates/app/src/pages/rbn.rs · components/spot_coverage.rs · ham_web_core::spot_coverage::{aggregate, SECTORS} · dxcc::lookup + grid::{grid_from_lat_lon, distance_bearing} · localStorage station-info |
| 可得状态 | 需后端 · 可降级；查询是本页唯一的远端动作，方位统计另需本机网格 |
| 空态策略 | 未查询 → 结果区空；返回 0 条 → 「监听期间没有收到该呼号的信标报告（RBN 为实时流，仅在你发报时才会被记录）。」；请求失败 → 「查询暂不可用，请确认已通过后端（dev-full / serve）访问，或稍后重试。」；无本台网格 → 02 只显示提示；接收台网格全无效 → 「这批报告里没有可用的接收台网格。」 |
| 接口 | /api/rbn |
| 页面实现 | [`press/pages/rbn.js`](press/pages/rbn.js) · [`../modern/s9/src/pages/pg_rbn.js`](../modern/s9/src/pages/pg_rbn.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发第二个请求；查询时重读 station-info.gridsquare 再算方位。RBN 报告无时间戳，页面传 show_hourly=false，本页不画时段分布。方位由 DXCC 实体中心换算成 4 位网格得到，属粗定位；平均 SNR 是 dB 的算术平均。页尾自测 / 相关主题均未登记 /rbn，站内搜索只收页面入口；ProvenanceNote 未挂载。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 查询呼号（预填 station-info.callsign） / 报告 6 字段：spotter / freq_khz / band / mode / snr / wpm / 8 扇区报告数 / 平均 SNR / 分布 / 波段胶囊（结果里 >1 个波段时出现） / 参与统计条数（网格无效的已跳过） / 空态 / 失败态 / 输入为空 / 本台网格缺失 | GET /api/rbn?callsign= · crates/server/src/rbn.rs（telnet.reversebeacon.net:7000 · 4 s 监听 · 30 s 缓存 · ≤ 100 条）· crates/app/src/pages/rbn.rs · components/spot_coverage.rs · ham_web_core::spot_coverage::{aggregate, SECTORS} · dxcc::lookup + grid::{grid_from_lat_lon, distance_bearing} · localStorage station-info | 需后端 · 可降级；查询是本页唯一的远端动作，方位统计另需本机网格 |
| 空态策略 | 未查询 → 结果区空；返回 0 条 → 「监听期间没有收到该呼号的信标报告（RBN 为实时流，仅在你发报时才会被记录）。」；请求失败 → 「查询暂不可用，请确认已通过后端（dev-full / serve）访问，或稍后重试。」；无本台网格 → 02 只显示提示；接收台网格全无效 → 「这批报告里没有可用的接收台网格。」 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | LIVE / REVERSE BEACON NETWORK |
| 主张（h1） | RBN 信标网络 |
| 副题 | CW / RTTY 信标台实时报告 · 谁收到了我 |
| 导语 / 边界说明 | 只回答「此刻谁收到了我的 CW / RTTY」：一次查询就是一次实时监听，结果分两种读法 —— 8 个扇区的方位覆盖，与逐条信标报告。传播预测、国际信标轮询与 PSK Reporter 各有其页，本页不重复。 |
| 标签行 | LIVE STREAM · 实时流 / COARSE BEARING · 粗方位 / STATIC SNAPSHOT · 示意样本 |
| 页头右栏仪器 | 正文：「服务端口径 / LISTEN PROFILE常量」；条目行（3 条）：4 s / 30 s / ≤ 100；注记：「一次查询只连 4 秒并缓存 30 秒；上限 100 条。三项都是服务端常量，不是本页读数。」 |

本页由 4 个结构块组成，主要面板：01 查询台 / LISTEN、02 方位覆盖 / SECTOR SCOPE、03 信标报告 / REPORTS、04 口径与来源 / NOTES。

**01 查询台 / LISTEN** · 一次查询 = 一次实时监听
- 小标题：查询接收报告
- 正文：「呼号」
- 操作：查询
- 注记：「预填自设台信息（BG1ABC）；也可改成任意呼号，只查这台被谁收到。」
- 正文：「LISTEN WINDOW 4 s 抓取 · 之后 30 s 内同呼号命中缓存」
- 注记：「连续点击不会「刷出」更多报告：RBN 只在发报时才有数据。」
- 注记：「本次查询 / LAST QUERY」
- 正文：「BG1ABC 已查询 3 个波段 12报告（条） 5覆盖扇区 / 8」
- 注记：「读数来自本页快照；监听中不遮旧结果，返回后整体替换。」
- 注记：「呼号输入与「查询」是唯一的用户动作；没有筛选、排序或分页。板上冻结在已查询态，按钮「监听中…」与失败 / 空态见「状态」块。」

**02 方位覆盖 / SECTOR SCOPE** · 8 × 45° · 全部波段 · 粗方位
- 小标题：接收方向分布
- 正文：「把接收台按相对本台的方向分成 8 个 45° 扇区，看哪个方向、哪个波段收到我的报告最多。 全部波段（合计） 20m15m10m」
- 像素化 SVG 图形：「八扇区方位覆盖：北（N） 3 条；东北（NE） 0 条；东（E） 2 条；东南（SE） 1 条；南（S） 1 条；西南（SW） 0 条；西（W） 0 条；西北（NW） 5 条。共 12 条报告，覆盖 5 个扇区。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「本台 OM89 为原点柱长 = 扇区报告数 · 点位只表落扇区」
- 注记：「SNR ≥ 0SNR < 0」
- 正文：「参与统计 12 条（网格无效的已跳过）」
- 表格（4 列 × 8 行）：表头 方向 / 报告数 / 平均 SNR / 分布；样例行 北（N） / 3 / 4.0 dB / 东北（NE） / 0 / —
- 注记：「这批数据只有接收台呼号：方位由 DXCC 实体中心换算成 4 位网格得到，属粗定位，不能当真实站点方位。」
- 注记：「波段胶囊只在结果里出现 2 个以上波段时显示（产品同款条件）；选中波段在新结果里消失时回落「全部」。平均 SNR 是 dB 的算术平均，只作相对强弱参考。RBN 报告无时间戳：本页不画时段分布，也不把报告堆到 0 点。」

**03 信标报告 / REPORTS** · 12 条 · 按到达顺序 · 最多 100 条
- 小标题：信标报告（12 条）
- 正文：「2 种模式 · 3 个波段」
- 表格（7 列 × 12 行）：表头 序 / 信标台 / 频率 / 波段 / 模式 / SNR 等 7 项；样例行 01 / K1TTT / 14025.0 kHz / 20m / CW / 18 dB / 28 / 02 / JA1XUY / 14004.0 kHz / 20m / CW / 24 dB / 25
- 条目行（12 条）：K1TTT / JA1XUY / OH6BG / DL1AA 等 12 项
- 注记：「01–12 是 telnet 到达顺序，不是时间戳、不是排名；同一信标台重复上报时照实保留（一条 = 一次报告），不做去重。表格 / 列表都不排序、不分页，也没有详情层。」

**04 口径与来源 / NOTES** · 4 条口径 · 1 个端点
- 小标题：怎么读这批报告
- 条目行（4 条）：数据是实时流：只在发报（CW / RTTY）时才会被各地信标台记录并推送，本页不做历史查询。 / 这批数据只有接收台呼号：方位由 DXCC 实体中心换算成 4 位网格得到，属粗定位，不能当真实站点方位。 / 还没有本台网格：先在通联日志的本台信息里填 Maidenhead 网格，才能算方位。 / RBN 报告不带时间：本页不画时段分布，也不把报告堆到 0 点。
- 正文：「数据来源 / SOURCEGET /api/rbn?callsign= 数据来自 Reverse Beacon Network（telnet.reversebeacon.net:7000），为实时流：仅在发报（CW / RTTY）时才会被各地信标台记录并推送。 需要后端（dev…」
- 正文：「页尾 / AFTER 本路由未登记 topic_quiz::TOPIC_TOPS 与 related::RELATED：页尾既没有「自测 3 题」也没有「相关主题」。PSK Reporter 把 RBN 列为相关，反向不成立。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_rbn`（[pg_rbn.js](../modern/s9/src/pages/pg_rbn.js)）；对应重设计文档 [`s9-rbn-page-redesign.md`](../modern/s9-rbn-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一个输入框 + 一大片空白，查完才出现两张卡」改成一座反向监听台（REVERSE LISTENING POST）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未查询 → 结果区空；返回 0 条 → 「监听期间没有收到该呼号的信标报告（RBN 为实时流，仅在你发报时才会被记录）。」；请求失败 → 「查询暂不可用，请确认已通过后端（dev-full / serve）访问，或稍后重试。」；无本台网格 → 02 只显示提示；接收台网格全无效 → 「这批报告里没有可用的接收台网格。」

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/rbn` 条目为 `custom: true`，页面文件 [`press/pages/rbn.js`](press/pages/rbn.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
