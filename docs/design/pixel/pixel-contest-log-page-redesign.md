# PIXEL PRESS · 竞赛录入页面设计（`/contest-log`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/contest-log` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/contest-log.js`](press/pages/contest-log.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/contest-log` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/contest-log` |
| 注册表标题 | 竞赛录入 |
| 页头标题 | 竞赛录入 |
| 分组 / 签名 | 工具与实时 / `log` |
| 现代风页面板 | `aux` |
| 数据来源 | ham_web_core::contest::{CONTESTS, Exch, ContestSession, is_dupe, next_serial, continuation_end, default_rst, score, cabrillo} · contest_pace::{pace, Goal, parse_target_qsos, parse_hours} · contest_analysis::analyze · scp::{parse_scp, Index} · cabrillo_import::{parse_cabrillo, drop_logged, MAX_BYTES} · 本地 logbook / contest-session（localStorage）· 活动台站档案 · IndexedDB scp-file · pages/log/contest_log/* · data/i18n/{zh,en,es}/{contest,log,shell}.json |
| 可得状态 | 本地存档 · 默认可为空；SCP 文件与 Cabrillo 导入回执由用户动作产生 |
| 空态策略 | logbook 为空时本场记录为空表；未设本台呼号时页头下给出链接提示；配速未填目标 / 计划时长时不显示读数；赛后分析无有效通联时显示空态；未载入 SCP 文件时只用本机日志候选 |
| 页面实现 | [`press/pages/contest-log.js`](press/pages/contest-log.js) · [`../modern/s9/src/pages/aux.js`](../modern/s9/src/pages/aux.js) 的像素风重排 |

> 口径：录入只写本机 logbook 与 contest-session（localStorage）；SCP 文件只写 IndexedDB 权威层（scp-file，不进备份）；Cabrillo 导出是 util::download_text 的用户动作；不写 URL、不发请求、不上传。重复按呼号 + 波段（混合模式竞赛再加模式大类）；序号按已有 stx 最大值递增；分数按中国台站视角简化，最终以主办方核对为准。场次只显示 contest_id 一致、台站一致且不早于本场开始时间的记录；换竞赛 / 开新场次不改写日志，只移动时间窗。页尾没有自测与相关主题：/contest-log 未登记 topic_quiz::TOPIC_TOPS / related::RELATED。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 15 个竞赛（CQ WW / WPX / ARRL DX / All Asian / JIDX / WAE / IARU / 俄罗斯 DX / 其他） / 4 种模式（CW / SSB / FT8 / RTTY；竞赛限定模式优先） / 5 类交换（CQ 分区 / 序号 / 功率 / 州省 / 自由文本） / 场次字段（contest_id / start / end / station_id / my_exch / freq / mode / power / target_qsos / planned_minutes） / 本场记录（时间 / 频率 / 呼号 / 发出 / 收到 / 实体 / 删除；按波段计数） / 本次记分（有效通联 / 重复 / 点数 / 乘数 / 自报总分） / 配速（目标 / 计划时长 / 本场完成 / 应完成 / 当前速率 / 预计总量 / 领先或落后 / 需要速率 / ETA） / 赛后分析（每小时速率 / 空闲时段 / 乘数缺口） / SCP 候选（来自日志的呼号 + 用户载入的 .scp 文件；已收录 / 包含 / 只差一位） / Cabrillo 导入回执（已导入 / 重复 / X-QSO / 跳过样本与原因） / CAT 连接（连接后回填频率与模式） | ham_web_core::contest::{CONTESTS, Exch, ContestSession, is_dupe, next_serial, continuation_end, default_rst, score, cabrillo} · contest_pace::{pace, Goal, parse_target_qsos, parse_hours} · contest_analysis::analyze · scp::{parse_scp, Index} · cabrillo_import::{parse_cabrillo, drop_logged, MAX_BYTES} · 本地 logbook / contest-session（localStorage）· 活动台站档案 · IndexedDB scp-file · pages/log/contest_log/* · data/i18n/{zh,en,es}/{contest,log,shell}.json | 本地存档 · 默认可为空；SCP 文件与 Cabrillo 导入回执由用户动作产生 |
| 空态策略 | logbook 为空时本场记录为空表；未设本台呼号时页头下给出链接提示；配速未填目标 / 计划时长时不显示读数；赛后分析无有效通联时显示空态；未载入 SCP 文件时只用本机日志候选 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | LOG / CONTEST |
| 主张（h1） | 竞赛录入 |
| 副题 | 键盘快速录入 · 实时查重 · 自报分数 · 导出 Cabrillo |
| 导语 / 边界说明 | 一条通联只按一次回车：呼号 → 交换 → 记下。场次与自报分数都在本机； 导出的 .cbr 在 Cabrillo， ADIF 与 QSL 在 通联日志。 样例速录 · 呼号 → 交换 → ↵ 15 个竞赛 · 4 种模式 · 5 类交换 · 1 个场次 |
| 标签行 | LOCAL · 本机日志 / LIVE · 场次进行中 |
| 页头操作 | 通联日志 / 导入 Cabrillo / 导出 Cabrillo |
| 页头右栏仪器 | 注记：「样例速录 · 呼号 → 交换 → ↵」 |

本页由 7 个结构块组成，主要面板：场次 / SESSION、录入台 / RUN、本场记录 / RUN LOG、导入回执 / IMPORT REPORT、配速 / PACE、赛后分析 / AFTER ACTION。

**无标题面板**
- 正文：「操作台 / INDEX」
- 条目行（6 条）：01 场次 / 02 录入台 / 03 本场记录 / 04 导入回执 等 6 项

**场次 / SESSION** · contest-session · 本机存档
- 注记：「CQ WW DX CW 14.025 MHz CW CQ 分区 24 LOW」
- 操作：编辑场次
- 正文：「竞赛 CQ WW DX CW 频率（MHZ） 模式 CW 我发出的CQ 分区 功率类别 LOW 本场开始（UTC） 2026-10-31 00:00」
- 操作：开新场次
- 正文：「CW交换 CQ 分区 / CQ 分区系数 分区 / 实体系数」
- 注记：「电台 CAT」
- 正文：「Kenwood / Elecraft / 新款 Yaesu 9600 bps 连接电台」
- 注记：「连接后自动回填频率与模式」
- 注记：「场次字段写入 contest-session；结束前不导出。 换竞赛会重置本场开始时间与交换，之前的通联仍保留在日志里。」

**录入台 / RUN** · 键盘流 · ↵ 提交 · Esc 清空
- 正文：「INPUT / 01 样例输入 · 板内演示 对方呼号」
- 注记：「呼号大写 · 至少 3 位」
- 条目行（3 条）：发出 / SENT / 收到的CQ 分区 / 记下
- 注记：「日本 · AS · CQ 25」
- 正文：「JA1ABC 在候选库里（你的日志或载入的 SCP 文件）SCP · 样例」
- 注记：「包含「JA1」的呼号（共 12 个）：」
- 标签：JA1ABC / JA1XYZ / JA1QQQ / JA1ZZZ / …还有 8 个
- 正文：「只差一位的呼号（共 2 个）」
- 操作：JA1ABD / JA2ABC
- 正文：「LOG · 128 SCP · 未载入 载入 .scp 文件」
- 操作：清除已载入的文件
- 正文：「官方站 supercheckpartial.com ↗ 说明 本站不带 SCP 数据：官方 Super Check Partial 数据库的站点页脚写着保留所有权利，没有再分发许可。请自己从官方站下载（国际赛用 master.scp，ARRL DX 用 masterdx.scp…」
- 条目行（4 条）：14 / 1 / 36 / 10
- 注记：「重复不计分；自报分数按中国台站视角简化，最终以主办方核对为准。」
- 注记：「波段 / BANDS」
- 注记：「本场有效通联」
- 正文：「160m 180m 340m 320m 615m 2」
- 注记：「键盘 / KEYS」
- 正文：「↵ 呼号 → 交换 ↵ 记下 Esc 清空 时间按 UTC 自动填写，信号报告默认 599 / 59。」
- 注记：「重复与 SCP 提示来自本机日志；不预置呼号或成绩。」

**本场记录 / RUN LOG** · 按时间倒序 · 显示最近 8 / 15 条
- 注记：「BAND」
- 正文：「160m 180m 340m 320m 615m 2」
- 表格（7 列 × 8 行）：表头 时间 / 频率 / 呼号 / 发出 / 收到 / 实体 等 7 项；样例行 03:58 / 21020 / JA1ABC / 599 24 / 599 25 / 日本 / 删除 / 03:45 / 14025 / K1ZZ / 599 24 / 599 05 / 美国 / 删除
- 正文：「03:58 21020 JA1ABC」
- 操作：删除
- 正文：「发出 599 24 收到 599 25 日本 03:45 14025 K1ZZ」
- 操作：删除
- 正文：「发出 599 24 收到 599 05 美国 03:21 14035 DL1AA」
- 操作：删除
- 正文：「发出 599 24 收到 599 14 德国 03:08 7035 UA9XX」
- 操作：删除
- 正文：「发出 599 24 收到 599 17 俄罗斯 02:52 14020 F5XX」
- 操作：删除
- 正文：「发出 599 24 收到 599 14 法国 02:38 21040 VK2ZZ」
- 操作：删除
- 正文：「发出 599 24 收到 599 30 澳大利亚 02:21 14015 ZL1AA」
- 操作：删除
- 正文：「发出 599 24 收到 599 32 新西兰 02:05 3515 G4ABC」
- 操作：删除
- 正文：「发出 599 24 收到 599 14 英国」
- 注记：「最多显示最近 50 条；删除只影响本机日志。板内只列最近 8 条。」

**导入回执 / IMPORT REPORT** · 最近一次 Cabrillo 导入 · 常驻显示
- 正文：「IMPORTED 37 条 · CQ WW DX CW 样例回执 · 板内演示 已导入 37 条通联（CQ WW DX CW） 已导入37 重复跳过2 X-QSO1 无法识别4 场次切换到 2026-10-31 00:00 UTC，开始时间之前的同名竞赛记录不计入。 4 行无法…」
- 条目行（3 条）：第 12 行：频率QSO: 14.025 CW 2026-10-31 0012 BG4ABC 599 24 JA1ABC 599 25 0 / 第 48 行：模式QSO: 14020 RTTY 2026-10-31 0048 BG4ABC 599 24 K1ZZ 599 05 0 / 第 87 行：日期QSO: 14020 CW 2026-13-31 0087 BG4ABC 599 24 DL1AA 599 14 0
- 注记：「还有 1 行没有列出。」
- 正文：「只认「每边一个交换字段」的格式。模式只有 CW / 话音 / FM / RTTY / 数字几类，原日志里的 FT8、USB 等细分读不回来；多发射机编号不保留。单文件上限 8 MB。」

**配速 / PACE** · 线性进度 · 赛前目标
- 条目行（2 条）：目标通联数 / 计划时长（小时）
- 图示 / 图形：「配速：已完成 15 条，应完成 22 条，目标 60 条」
- 正文：「落后 7 条」
- 读数（4 项）：15 / 22 / 3 / 42
- 正文：「剩余时间需要 5.9 条/小时 按当前速率还需 780 分钟」
- 注记：「按线性进度显示此刻「应该」在哪儿：只做算术，不预测传播，也不参与记分。」

**赛后分析 / AFTER ACTION** · 按本场记录派生 · 与自报分数同源
- 正文：「01」
- 小标题：每小时速率（UTC）
- 注记：「样例分析 · 不随板内录入重算」
- 正文：「任意连续 60 分钟内最多 4 条（起于 00:42 UTC）」
- 表格（5 列 × 5 行）：表头 小时 / 通联 / 点数 / 新乘数 / 速率条；样例行 00 / 4 / 11 / 3 / 01 / 3 / 7 / 2
- 正文：「02」
- 小标题：空闲时段
- 注记：「相邻两条通联的间隔」
- 注记：「不一定是休息，也可能是波段没开或在做别的事。」
- 范围 / 筛选：15 min / 30 min（当前） / 60 min
- 注记：「1 段，合计 31 min」
- 条目行（1 条）：01:50 → 02:2131 min
- 正文：「03」
- 小标题：乘数缺口
- 注记：「只按已用波段列出」
- 注记：「缺口只按你已经用过的波段列出，不代表对方此刻在那个波段上能听到。」
- 小标题：在一些波段拿到、另一些还没有的乘数（缺得最少的排在前）
- 条目行（4 条）：CQ 分区 05：已有 20m；缺 15m, 10m / CQ 分区 17：已有 40m；缺 20m, 15m / 日本 (JA)：已有 15m, 20m；缺 10m / 德国 (DL)：已有 20m；缺 15m, 10m
- 注记：「还有 5 条没有列出。」
- 小标题：各波段还缺的 CQ 分区
- 条目行（3 条）：20m：已有 4 个，缺 36 个：01, 02, 03, 04, 06 / 15m：已有 3 个，缺 37 个：02, 04, 05, 06, 07 / 10m：已有 1 个，缺 39 个：01, 02, 03, 04, 05
- 注记：「分析为赛后样例，不随板内演示录入重算；产品按 contest_analysis::analyze 现算。」

## 3. 与 S9 参考页的关系

- 参考页面板：`aux`（[aux.js](../modern/s9/src/pages/aux.js)）；对应重设计文档 [`s9-contest-log-page-redesign.md`](../modern/s9-contest-log-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`06` 的依据保持。

> 现代风参考要点：把「说明卡 → 设置卡 → 一个输入区 → 五格数字 → 裸表 → 回执 → 配速 → 分析」的纵向堆叠，改造成一座竞赛操作台

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：logbook 为空时本场记录为空表；未设本台呼号时页头下给出链接提示；配速未填目标 / 计划时长时不显示读数；赛后分析无有效通联时显示空态；未载入 SCP 文件时只用本机日志候选

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/contest-log` 条目为 `custom: true`，页面文件 [`press/pages/contest-log.js`](press/pages/contest-log.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
