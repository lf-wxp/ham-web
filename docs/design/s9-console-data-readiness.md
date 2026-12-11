# S9 CONSOLE 数据可落地性核对（设计 ↔ 现有工程）

> 本文回答什么：新设计（S9 CONSOLE，modern 视觉）里逐页的**功能模块、数据展示项、交互**，在现有工程里有没有真实数据来源；
> 缺的，明确标为「需新增数据支持」或「暂无法支持」，并给出要补的数据 / 接口。
> 不回答什么：不重新判定页面覆盖与落板，不重复 186 行覆盖矩阵 —— 那些仍以
> [`s9-console-page-coverage.md`](s9-console-page-coverage.md) §6 与 `S9.routeDataContract` 为准。
> 事实源（核对日 2026-11-28）：`docs/design/s9/src/pages/*.js`、`docs/design/s9/src/core.js`、
> `crates/core/src/registry.rs`、`docs/reference/storage.md`、`docs/reference/api.md`，以及 `crates/core` / `crates/app`
> 里各页实际实现。
> 一句话结论：**路径一一对应（186/186），页面功能与数据不是一一对应。**
> 后续执行（分批、依赖、验收与跟踪）见 [`s9-console-data-todo.md`](s9-console-data-todo.md)。
> 2026-11-28：P0/P1 已执行（8 张错位板已重写、事实错误已修、44 条静态契约已收窄、13 张目标页已提升为页面级；当时的覆盖口径为 41 + 145，此后为 43 + 143，本轮起 45 + 141；2026-12 周报板落板后 46 + 140，报告板落板后 47 + 139）；P2 的 L1–L5、L7 已完成；P3 的 B1/B2/B4 已实现、B5 已接太阳通量与 PSKR 覆盖；B3（24h 计数）决定不做（缺持久历史，已移入 ROADMAP 刻意不做）。L6 已完成（A/B/C1 分档 + C2 工作台）、L8 默认不做；状态见该清单 §3–§5。

## 1. 结论

| 项 | 结论 |
| --- | --- |
| 路径对应 | `S9.ROUTES` 186/186 与 `crates/core/src/registry.rs` 逐条一致；每条路由都有独立板文件 |
| 28 张主路径板 | 6 张与所挂页面一一对应；14 张为页面专属但存在模块缺口；8 张的板内容实际属于别的页面（§3） |
| 158 个 `pg_*` 文件 | 19 张已提升为页面级板，139 张仍是 7 行骨架（调用 `S9.routePage`，按 8 种 layout 渲染族级模板）；提升前 0 张有页面专属功能模块（§5） |
| 数据支撑 | 19 组读数已有真实数据源（§4.1）；15 项需新增数据 / 接口（§4.2）；5 项暂无法支持（§4.3）；13 项是设计稿的事实错误或页面错位，不需要补数据（§4.4） |
| 最大风险 | 139 张骨架板在覆盖文档里算「已覆盖」，但没有页面级设计输入；若直接按模板开工，等于用族级骨架代替逐页功能设计 |

**「一一对应」的准确表述**：路由与板 ID 一一对应；28 张主板中只有 6 张在“模块 → 页面功能 → 数据源”三层都对得上，
其余 22 张要么缺模块 / 多模块，要么板的内容属于另一条路由。139 条骨架路由只有路径对应，没有功能对应；19 条已提升为页面级。

## 2. 判定口径

### 2.1 对应关系四级

| 级别 | 含义 |
| --- | --- |
| 一一对应 | 板内模块就是该路由页面的模块，数据源在现有工程里可直接取到 |
| 部分对应 | 板内大部分模块属于该页面，但存在 1–2 个模块缺数据、缺功能，或板内多了该页没有的模块 |
| 内容错位 | 板内主体内容属于另一条路由或由多条路由拼成，不能当作该路由的页面设计 |
| 无页面专属模块 | 板只渲染族级模板（路由元数据 + 数据契约 + 通用空态），不表达该页的具体功能 |

### 2.2 数据支持三态

| 类别 | 判定 |
| --- | --- |
| 已有数据支持 | 现有题库 / 本地存储 / 静态常量 / 已有 `/api/*` 可以直接取到，或可由已有字段确定地派生 |
| 需新增数据支持 | 数据源已在别处存在但当前页面取不到，或需要新增字段、存储、聚合口径、接口 |
| 暂无法支持 | 上游没有该数据、产品规则明确不提供，或以现有口径无法定义 |

### 2.3 示例读数不算数据来源

28 张主路径板在核对时普遍带硬编码示例读数（如 `142` SFI、`1 284` 条、`08:42 UTC`、具体呼号与 RST）；P0 后已删除或加「示意样本」标注。
本文按**模块**核对数据来源，示例数值本身不证明有数据；示例与代码事实冲突的，列入 §4.4 而不是当成缺口补数据。
139 张骨架板反过来：只画空态与契约，不写业务读数。

## 3. 28 张主路径板逐页对照

> `数据支持` 列引用 §4 的编号：`A` 已有、`N` 需新增、`U` 暂无法、`C` 设计需修正。
> 「工程对应」写的是路由实际渲染的页面组件与数据模块，不区分皮肤；数据层两套皮肤共用。

| # | 路由（板） | 设计内容（模块 / 读数） | 工程对应 | 对应关系 | 数据支持 |
| --- | --- | --- | --- | --- | --- |
| 1 | `/`（`home`） | 首屏主张、备考信号 S 表、知识频谱、今日开台三件事、近 7 天学习记录 | `kit_modern/home/`：`hero` / `onair` / `record` / `waterfall` / `live` / `bento` | 部分对应 | A7 A8；C1；N14 |
| 2 | `/practice`（`practice`） | 波段键、题号 / 进度、收藏、题卡与判分、解析、上下题、只练多选、题内搜索、右侧仪器面板（计时 / 分类读数 / S 表正确率） | `pages/practice/`：`header_bar` / `view` / `bottom_bar` / `rig_panel`（仅像素风） | 部分对应 | A1；N9 N10；现代风无仪器面板实现（数据 A8 可派生） |
| 3 | `/exam`（`exam`） | 倒计时、答题卡、题卡、交卷、中断恢复、分类正确率、薄弱项、A/B/C 配额 | `pages/exam/`：`view` / `paper` / `answer_card`；`kit_modern/exam_result` | 部分对应 | A2；U3；C3 |
| 4 | `/mistakes`（`mistakes`） | 分类 / 题库 / 待复习筛选、7 天复习前瞻、薄弱分类、域 × 知识点热力、记录表、分页加载 | `pages/mistakes/`：`mistakes_page` / `mistake_card` / `mistake_diagnosis`；`mistake_topics.rs` | 一一对应 | A3 |
| 5 | `/cards`（`review`） | 5 个卡组、翻卡自评三态、掌握度、今日新卡 / 进度、滤波与队列 | `pages/cards/`；`core/card_review.rs` | 部分对应 | A4；N8 |
| 6 | `/progress`（`progress`） | 9 项学习读数、近 28 天值机记录（13 周范围）、7 日作答、学习计划、备考信号、备考状态 / 模拟考趋势、题库覆盖率、薄弱分类 / 知识点下钻、成就墙、DXCC 稀有度 | `pages/progress.rs`；`components/common/study_heatmap.rs`；`components/study_plan_card`；`exam_history`；`achievements` | 部分对应 | A5 A8；周环比 / BEST 由已有数据派生；成就墙采样 6 枚，完整 22 项走 `/achievements` |
| 7 | `/map`（`quest`） | 关卡路径、战斗舞台、干扰图鉴、成就墙、本关结算 | `pages/quest_map/`：`quest_map_page` / `stage_node` / `next_quest` | 内容错位 | 板内容是 `/map` + `/battle` + `/bestiary` + `/achievements` 的拼合；C11 |
| 8 | `/reference`（`reference`） | 法规章节、本章条款、相关条款、依据与核对 | `pages/reference.rs`：操作证权限 / 分区 / RST / 发射类别 / 电平 / 前缀 / 短语 | 内容错位 | 板内容属于 `/radio-law`；C5 |
| 9 | `/browse`（`browse`） | 题库索引、检索结果、分类筛选、分页（第 6 / 共 12 页） | `pages/browse/`：筛选 + 列表 + `LoadMore`；`practice_search` | 部分对应 | A1；N12；C2 |
| 10 | `/tools`（`tools`） | 工具索引、四档复杂度、参数 / 结果读数 | `pages/tools/`：`TOOL_NAV` 分组 + 各计算器 | 部分对应 | A13；N11 |
| 11 | `/waveform-lab`（`toolworkbench`） | 通用工作台（参数 · 主图 · 数据表）、天线增益 / 谐振读数、22 条复杂工具 | `pages/waveform_lab/`：波形 / 星座眼图 / 滤波器 / 香农容量 | 内容错位 | 板内容不是波形实验室；C12 |
| 12 | `/sdr-waterfall`（`lab`） | 控制台、16:9 示波屏、瀑布图、解码日志、PEAK dBm | `pages/sdr_waterfall/`：麦克风 / WAV、频谱、瀑布、相对噪声底 | 部分对应 | A19；U4 U5 |
| 13 | `/formulas`（`indexref`） | Q 简语、公式表、RST、字母解释法、KOCH 抄收 | `pages/formulas.rs`：公式分组 + 单位换算 | 内容错位 | 其余四块分属 `/q-code` `/rst` `/phonetic` `/morse`；C6 |
| 14 | `/modes`（`knowledge`） | 模式对比、频段划分、设备参数对照、天线示意、相关专题 | `pages/modes.rs`：数字模式 19 行 + 用法 | 内容错位 | 其余分属 `/bandplan` `/gear` `/antennas`；C7 |
| 15 | `/dashboard`（`dashboard`） | SFI / Kp、DX spots 计数、PSKR 覆盖率、30 天通量趋势、波段状态、DX 点位、信号强度分布 | `pages/dashboard/`：`solar_card` / `spots_card` / `alert_card` / `iss_card` / `wanted_card` / `watch_card` | 部分对应 | A17；N1 N2 N3 N4 N5；U1 U2；C13 |
| 16 | `/grayline`（`map`） | 灰线、卫星过境 AOS–LOS、网格读数 | `pages/grayline.rs` + `pages/map/` | 内容错位 | 卫星过境属于 `/satellites`；C8 |
| 17 | `/log`（`log`） | 最近通联、QSO 字段、QSL 卡片设计 | `pages/log/`：`entry_form` / `entry_list` / `log_stats_panel` / `qsl_status` | 部分对应 | A14；QSL 设计器在 `/qsl-designer`（入口缺口，非数据缺口） |
| 18 | `/contest-log`（`aux`） | ADIF 录入、竞赛快速录入、QSL 设计器、倒计时、备份、404 | `pages/log/contest_log/`：会话 / 交换 / 配速 / SCP / Cabrillo | 内容错位 | 板是多页拼合；C9 |
| 19 | `/nec`（`nec`） | 导线编辑、参数列、三维方向图、增益表 | `pages/nec/`：几何 / 负载 / 地面 / 方向图 / 导入导出 | 一一对应 | A13 |
| 20 | `/smith`（`smith`） | 可拖阻抗、SWR 读数、L 型网络求解 | `pages/smith/` + `core/smith.rs` | 一一对应 | A13 |
| 21 | `/voice-qso`（`voiceqso`） | 60 秒倒计时、录音、七项自评、权限错误态 | `pages/voice_qso/` + `core/voice_qso.rs` | 一一对应 | A16 |
| 22 | `/morse`（`morse`） | Koch 字符错误率、电键 / 七段读数 | `pages/morse/`：`koch_trainer` / `morse_key` / `send_trainer` / `stats_panel` | 部分对应 | A16；板是页面的子集 |
| 23 | `/satellites`（`satpass`） | 过境列表、转发器、旋转器 | `pages/satellites/`：`pass_predictor` / `doppler_tracker` / `doppler_rig` / `iss_tracker`；`sat_transponder` | 部分对应 | A15；板是页面的子集 |
| 24 | `/dxcc-map`（`choro`） | 实体着色、波段切换、实体详情 | `pages/dxcc_map.rs`：choropleth + 波段过滤 + 点击名称 | 部分对应 | A15；详情只有名称，N13 |
| 25 | `/eme`（`eme`） | 月相 / 月距、窗口列表、状态矩阵 | `pages/eme/`：`eme_planner` / `window_list`；`core/moon` / `eme_plan` | 一一对应 | A15 |
| 26 | `/achievements`（`achievements`） | 3 × 2 徽章、总进度 3 / 21、解锁日期、解锁条件 | `pages/achievements.rs`；`core/achievements.rs` | 部分对应 | A6；N6 N7 N15 |
| 27 | `/license.html`（`license`） | 6 组 23 项设台清单、许可与源码对照 | `pages/license_notice.rs`（许可文本）；`components/license_checklist.rs`（属 `/license`） | 内容错位 | 清单属 `/license`；C10 |
| 28 | `/ui-spec`（`uispec`） | 七板块、色板、组件与状态对照 | `pages/ui_spec/`：七板块 + 两套皮肤 | 一一对应 | A18 |

## 4. 逐项数据清单

### 4.1 已有数据支持（19 组）

| 编号 | 模块 / 读数 | 现有数据源 | 落点 |
| --- | --- | --- | --- |
| A1 | 题卡、选项、判分、解析、题目笔记、收藏 | `public/questions/{A,B,C}.json`；`question-notes` / `bookmarks` / `bookmark-groups` | `data::load_bank`；`store::load_bookmarks` |
| A2 | 模拟考计时、答题卡、交卷、断点恢复、薄弱组卷、分类结果 | `exam:savedState:*`、`exam:last-review`、`exam-history`；`core::exam` / `weak_exam` | `pages/exam/*`；`kit_modern/exam_result` |
| A3 | 错题记录、错误次数、复习间隔 / 下次复习、分类计数、域 × 知识点热力、7 天前瞻 | `mistake-book`；`MistakeBook::due_timeline` / `mistake_domains` / `heat_level` / `category_counts` | `pages/mistakes/*`；`pages/mistake_topics.rs` |
| A4 | 5 个卡组、三态自评、掌握度、今日新卡、待复习数 | `card-review`；`CardState` / `Schedule` / `Grade` | `pages/cards/` |
| A5 | 已答题数、正确率、分类正确率、连续打卡、13 周热力图、7 日作答、模拟考记录 | `study-stats`、`study-daily`、`daily-checkin`、`exam-history` | `pages/progress.rs`；`study_heatmap` |
| A6 | 21 项成就与解锁判定、已解锁数量 | `core::achievements::ACHIEVEMENTS` / `AchStats` / `unlocked` | `pages/achievements.rs` |
| A7 | 今日开台三件事、近 7 天学习瀑布、题库选择、实时传播摘要 | `daily-challenge`、`mistake-book` 到期数、`rpg-stars`、`study-daily`、`/api/solar` | `kit_modern/home/onair` / `waterfall` / `live` |
| A8 | 知识频谱、S 表与合格线换算 | `study-stats` + `core::rig_panel`（`s_units` / `s_reading` / `main_bank_pass`） | `pages/home/knowledge_spectrum.rs`；`practice/rig_panel.rs` |
| A9 | 操作证权限、分区号、RST、发射类别、电平 / 功率 / 前缀 / 短语 | `core::reference` 静态表 | `pages/reference.rs` |
| A10 | 法规原文、章节、条款 ↔ 题目、核对日期 | `core::radio_law`（`checked_on()` = 2026-10-09）+ `core::provenance` 的「依据 + 核对日期」结构 | `pages/radio_law.rs` |
| A11 | 数字模式 19 行、用法 | `core::modes::{DIGITAL_MODES, DIGITAL_USAGE}` | `pages/modes.rs` |
| A12 | 术语、公式、Q 简语、字母解释法、RST | `data/glossary/*.json`；`core::formulas` / `phonetic` / `rst` | `/glossary` `/formulas` `/q-code` `/phonetic` `/rst` |
| A13 | 计算器输入 / 结果（振子长度、功率、链路余量、SWR、NEC、Smith、滤波器…） | `core` 纯函数 + 用户输入 | `pages/tools/*`、`pages/nec/*`、`pages/smith/*` |
| A14 | 日志 QSO、统计、QSL 状态、ADIF / Cabrillo、竞赛会话 | `logbook`、`contest-session`、`qsl-label-layout`；`core::logbook` / `adif` / `cabrillo` | `pages/log/*`；`pages/log/contest_log/*` |
| A15 | 卫星过境、转发器、多普勒、旋转器、DXCC 着色、EME 月相 / 月距 / 窗口 | `/api/passes`、`/api/sat-track`、`sat_transponder`、`dxcc-entities.bin`、`core::moon` / `eme_plan` | `pages/satellites/*`、`pages/dxcc_map.rs`、`pages/eme/*` |
| A16 | 话音剧本 / 录音 / 七项自评；Koch 逐字符统计、发报设置 | `core::voice_qso`；`morse-koch`、`morse-send`、`morse-runner` | `pages/voice_qso/*`；`pages/morse/*` |
| A17 | SFI / Kp / 告警 / DX spots / ISS / 最想要；PSKR / RBN 报告与 SNR | `/api/solar` `/api/xray` `/api/alerts` `/api/spots` `/api/iss` `/api/most-wanted` `/api/psk-reporter` `/api/rbn` | `pages/dashboard/*`、`pages/solar/*`、`pages/psk_reporter/*`、`pages/rbn.rs` |
| A18 | 6 组 23 项设台清单、许可文本、UI 规范七板块 | `core::license_checklist`；`pages/license_notice.rs`；`pages/ui_spec/spec_data.rs` | `/license`、`/license.html`、`/ui-spec` |
| A19 | 音频 / 图片 / 文件上传与本地 DSP（SDR 瀑布、解码器、照片处理） | `getUserMedia` / `AudioContext` / WAV、`decode-worker.js`、`noise-floor-samples`、Canvas 2D | `pages/sdr_waterfall/*`、`pages/*_decoder/*`、`pages/photo/*` |

### 4.2 需新增数据支持（15 项）

| 编号 | 设计项 | 现状 / 为什么不够 | 需要的补充 | 影响页面 |
| --- | --- | --- | --- | --- |
| N1 | 太阳通量趋势「近 30 天」 | `/api/solar` 只有当前 SFI；`/solar` 的趋势是 NOAA 月度数据、近 12 个月 | 服务端新增日粒度序列（如 `/api/solar/history?days=30`，取 NOAA 日通量），或把月度趋势写进契约并改设计 | `/dashboard`、`/solar` |
| N2 | DX Spot 的 RST | `/api/spots` 只有 `comment` 自由文本，无结构化 RST | 服务端解析 `comment` 出 RST（同 `mode_of_comment` 的做法）并新增字段；或客户端解析并在契约登记 | `/dashboard`、`/dx-spots` |
| N3 | DX Spots「24H / 条」 | `/api/spots` 最多 50 条当前 spot，无历史累计 | 服务端按小时聚合计数（内存或 SQLite），新增字段 / 端点 | `/dashboard` |
| N4 | PSKR 覆盖率 % | `/api/psk-reporter` 有逐条 SNR 与接收台网格；`spot_coverage` 只有 8 扇区计数与均值，没有“覆盖率”定义 | 先定义口径（有报告的扇区 / 8，或去重网格 / 参考总量），再在客户端或服务端聚合 | `/dashboard` |
| N5 | 仪表盘「信号强度分布」 | DX spots 无 SNR；SNR 只在 PSKR / RBN | 仪表盘改用 PSKR / RBN 数据源（需呼号），按波段聚合 SNR 直方图；或在契约里标明数据源不是 DX spots | `/dashboard` |
| N6 | 成就解锁日期 | `achievements-seen` 只存已提示 id，没有时间戳；`AchStats` 只判布尔 | 新增本地 key（如 `achievements-unlocked`：id → ms），首次判定时写入；登记 `storage.md` 与同步归类 | `/achievements` |
| N7 | 「CW 抄收 / Koch 全字符」成就 | 21 项成就里没有这一项；`morse-koch` 已有逐字符统计 | 新增成就定义 + `AchStats` 增加 Koch 掌握字段，判定读 `morse-koch` | `/achievements` |
| N8 | 卡片「只保留 S5 以下」筛选 | `CardState` 有 ease / lapses / interval / reps，但没有 S 级 | 由 ease / lapses 派生 S 级（纯函数 + 单测），再加筛选控件；或改设计 | `/cards` |
| N9 | 练习页计时 | 练习模式不计时（计时只在模拟考） | 若保留：本地计时状态与暂停 / 恢复；不涉及外部数据 | `/practice` |
| N10 | 练习「本次正确率」S 表 | `rig_panel` 只显示题号与连对 S 表；本次正确率未单独统计 | 由本次会话的已答 / 答对数派生；需要练习 store 暴露本次计数 | `/practice` |
| N11 | 工具「四档复杂度」 | 已实现：A 34 / B 30 / C1 2，C2 四个独立工作台；`TOOL_TIERS` 与 `TOOL_WORKBENCHES` 有单测校验不重不漏 | `pages/tools/tools_page.rs` | `/tools` |
| N12 | 题库浏览页码分页 | 实际是 `LoadMore`（每页 40 条），没有页码 / 总页数 | 若保留页码：按筛选结果算总页并实现跳页；否则把设计改成加载更多 | `/browse` |
| N13 | DXCC 实体详情 | 点击实体只弹名称；日志统计与 DXCC 名称都在本地 | 补详情面板（已通联 / 已确认波段、次数），数据全部可从 `logbook` + `dxcc` 派生 | `/dxcc-map` |
| N14 | 首页「今日值机 14.200 MHz」 | 首页不轮询电台；`core::cat` 与 `web_serial` 已有读频率 / 模式能力，但未接首页 | 若保留：接 CAT 轮询并存“最近一次读数”，无串口时保持空态；否则改为所选波段 / 频率表入口 | `/` |
| N15 | 成就「DXCC 100（确认 100 实体）」 | `AchStats.dxcc_count` 统计的是日志里出现过的实体，不是 QSL 已确认 | 若要“确认”语义：从日志 QSL 状态派生已确认实体数，新增字段；否则改文案为“通联 100 实体” | `/achievements` |

### 4.3 暂无法支持（5 项）

| 编号 | 设计项 | 为什么无法支持 | 建议 |
| --- | --- | --- | --- |
| U1 | 波段状态表里的「S 表」与逐波段更新时间 | `/api/solar` 的 `BandCondition` 只有 `band` / `time`（日 / 夜）/ `condition`（Good / Fair / Poor），没有 S 表，也没有逐波段时间戳；全局只有 `updated` | 改画条件等级与全局更新时间；不要画 S 表 |
| U2 | DX 点位（地图上的 spot 位置） | `/api/spots` 的响应只有 `spotter` / `dx` 呼号与 `country`，没有坐标字段；本仓也未接入按 spot 解析网格的数据 | 改为按国家 / DXCC 聚合，或删掉地图点位 |
| U3 | 考试进行中的分类正确率与薄弱项 | 产品规则是交卷前不显示对错；分类结果只在交卷后由 `weak_exam::compare` 生成 | 把这两块移到交卷结果页；答题中不显示 |
| U4 | SDR 瀑布的绝对 dBm（PEAK -42 dBm 等） | 产品明确只做相对比较，不给 dBm 绝对读数（`S9.ROUTE_DATA_OVERRIDES['/sdr-waterfall']` 已写明） | 改为相对底噪 / 色阶，并标注“示意样本” |
| U5 | SDR 瀑布页的「FT8 FRAME · DECODE OK」解码日志 | 该页只做麦克风 / WAV 的频谱与瀑布，不解码 FT8；解码在 `/ft8-decode` | 删掉解码日志，或把该块指向 `/ft8-decode` |

> U1–U5 的设计修正已完成，并已移入 `ROADMAP.md`「评估后不做的候选」；不再作为待补数据项。

### 4.4 设计稿需修正（不是数据缺口，13 项）

> 这些项工程里有数据，但设计稿的取值 / 归属与代码冲突。按数据补会补出第二份事实，必须先改设计。

| 编号 | 设计稿写法 | 代码事实 | 落点 |
| --- | --- | --- | --- |
| C1 | 首页「知识频谱 / 8 分类」 | 一级分类是 10 个：法规 / 频率 / 操作 / 用语 / 调制 / 设备 / 天线 / 传播 / 基础 / 安全 | `core::categories::TOP_CATEGORIES` |
| C2 | 浏览页「题库索引 / 1284 条」「共 12 页」 | A 库 683、B 库 1143、C 库 1282 题；分页是 `LoadMore` | `public/questions/*.json`；`pages/browse` |
| C3 | 覆盖文档 §5.2 的「A/B/C 配额 40/60/90 题 40/60/90 分」（exam 板写“题量与及格线切换”） | 题量 40/60/90；及格线 30/45/70（75%） | `core::exam::ExamRule`；`s9-console-page-coverage.md` §5.2 |
| C4 | 法规「核对日期 2026-11-17」 | `radio_law::checked_on()` 返回 2026-10-09 | `core::radio_law` |
| C5 | `/reference` 板画法规章节 | `/reference` 是操作证 / 分区 / RST / 发射类别 / 电平 / 前缀 / 短语速查；法规在 `/radio-law` | `pages/reference.rs` / `pages/radio_law.rs` |
| C6 | `/formulas` 板画 Q 简语 / RST / 字母解释法 / KOCH | `/formulas` 只有公式分组与单位换算；其余各是独立路由 | `pages/formulas.rs` |
| C7 | `/modes` 板画频段划分 / 设备对照 / 天线示意 | `/modes` 只有数字模式 19 行 + 用法；其余分属 `/bandplan` `/gear` `/antennas` | `pages/modes.rs` |
| C8 | `/grayline` 板画卫星过境 AOS–LOS | `/grayline` 只有晨昏圈 + 时间偏移；过境在 `/satellites` | `pages/grayline.rs` |
| C9 | `/contest-log` 板画 ADIF 录入 / QSL 设计器 / 倒计时 / 备份 / 404 | 这些分别是 `/log` `/qsl-designer` `/countdown` `/backup` 与未匹配路由 | `pages/log/contest_log/*` |
| C10 | `/license.html` 板画 6 组 23 项设台清单 | `/license.html` 是许可文本与源码对照；设台清单在 `/license` | `pages/license_notice.rs`；`license_checklist` |
| C11 | `/map` 板画战斗舞台 / 干扰图鉴 / 成就墙 | `/map` 是关卡地图与星级；战斗 / 图鉴 / 成就是三条独立路由 | `pages/quest_map/*` |
| C12 | `/waveform-lab` 板画天线工作台（增益 / 谐振 / 22 条工具） | `/waveform-lab` 是波形 / 星座眼图 / 滤波器 / 香农容量四块 | `pages/waveform_lab/*` |
| C13 | `/dashboard` 板只有通量与 spots | 现页还有告警、ISS、最想要、过境 / watch 窗口；设计把这些模块丢了（反向缺口） | `pages/dashboard/*` |

## 5. 158 个 `pg_*` 文件（139 张模板 + 19 张已提升）

### 5.1 它们到底是什么

139 个文件仍是 7 行左右；19 个已改为页面级板（见 `PROMOTED_PAGE_BOARDS`）：

```js
S9.B.pg_antenna_analyzer = () => S9.routePage({
  id: 'pg_antenna_analyzer', path: '/antenna-analyzer',
  title: '天线分析仪', key: 'equipment',
});
```

`S9.routePage` 按 `layout` 渲染 8 种族级模板（`exam` / `read` / `index` / `tools` / `board` / `map` / `log` / `landing`），
内容只有：路由元数据、族级数据契约表、通用空态、状态矩阵。**没有该页的字段、列表、图表或交互。**
因此对 139 条骨架路由，设计稿与工程页面之间不存在模块级对应 —— 只能判定「路径已登记、数据契约给了族级来源」。
逐路由的板 ID、板文件与数据契约短 ID 见 [`s9-console-page-coverage.md`](s9-console-page-coverage.md) §6，本文不再抄一遍；
139 条骨架的核对结论按族收敛：15 个族的契约与页面形态一致，3 个族需要收窄（§5.3，共 53 条路由，其中 44 条静态页被标错）。

### 5.2 契约来源核对：文件 / 接口都在

`S9.LAYOUT_DATA_CONTRACTS` 与 `S9.KEY_DATA_SOURCES` 引用的静态数据与接口逐项存在：

| 契约引用 | 核对结果 |
| --- | --- |
| `public/questions/*.json` | A / B / C 三份题库存在 |
| `public/dxcc-entities.bin` / `cn-provinces.bin` | 存在 |
| `public/decode-worker.js` | 存在 |
| `crates/core/data/gear-rx.txt` | 26 行，`gear_rx` 读取 |
| `data/glossary/*.json` | 9 个分类文件存在 |
| `data/knowledge-i18n` | `en` / `es` 词典目录存在 |
| `SDR_SITES` / `CONTEST_CALENDAR` / `PHONETIC` / `voice_qso` / `TopicQuiz` | 均在 `crates/core` |
| 15 条 `S9.ROUTE_API_SOURCES` | 与 `registry.rs` 的 `backend: true` 15 条一致，接口均在 `docs/reference/api.md` |

**所以不是“接不上”，而是“接上了但没有页面设计”。**

### 5.3 契约可得状态与页面实际形态不一致的 3 个族

| 族 | 路由数 | 契约写法 | 实际形态 | 错标 |
| --- | --- | --- | --- | --- |
| `operating` | 24 | `本地存档 · 默认可为空`（`layout: log`） | 20 条是静态速查 / 常驻说明（`/dx` `/qrp` `/eqsl` `/awards` `/iota` `/dxpedition` `/contest` `/cabrillo` `/winlink` `/emcomm` `/ardf` `/qsl-card` `/operating` `/sat-operation` `/china-ham` `/events` `/grid` `/repeater-build` `/logging-software` `/radiogram`；其中 `/events` `/contest` 另可挂本地倒计时）；4 条需后端（`/most-wanted` `/portable` `/callsign` `/repeater`） | 20 条静态页被标成“本地存档”，会让人以为必须有用户录入 |
| `equipment` | 16 | `待录入 · 结果随输入可得`（`layout: tools`） | 13 条以静态速查 / 测评为主（`/gear` `/rig-reviews` `/receiver` `/transceiver` `/amplifier` `/microwave` `/mobile` `/power-supply` `/connectors` `/electronics` `/filters` `/meters` `/power`；`/gear` 另有可选的本机实测值录入）；3 条是工具（`/antenna-analyzer` `/vna` `/measurement-lab`） | 13 条静态页被标成“待录入” |
| `propagation` | 13 | `按路由判定 · 本地或需后端`（`layout: board`） | 11 条静态 / 计算（`/frequencies` `/coordination` `/zone-map` `/propagation` `/beacons` `/special-prop` `/meteor-scatter` `/aurora` `/wspr` `/bands` `/bandplan`）、`/eme` 纯计算、`/muf` 需后端 | 口径过宽；11 条无需后端的页被笼统标成“本地或需后端” |

其余 15 个族的契约与页面形态基本一致（`exam*` 本地、`reference` / `modes` / `advanced` / `antennas` 静态、
`toolCalc` 待录入、`toolLog` 本地、`toolLive` 后端、`toolMap` 本地 + 几何、`toolTrain` 本地交互、`direct` 本地）。
这 3 个族的修正不需要新数据，只需把 `S9.KEY_DATA_SOURCES` / `LAYOUT_DATA_CONTRACTS` 收窄到逐页 override。

### 5.4 反向缺口（工程有、设计没有）

139 张骨架板只表达“这一页归哪族”，不表达页面已有功能。典型被丢掉的模块：

| 路由 | 工程已有但设计模板没有 |
| --- | --- |
| `/log` | QSL 状态、ADIF 导入、日志健康检查、网格地图、奖状进度、激活导出 |
| `/solar` | 告警、Kp 预报、X 射线曲线、12 个月通量趋势 |
| `/satellites` | ISS 跟踪、多普勒、线性转发器调谐、旋转器控制 |
| `/gear` | 六轴雷达图、按用途加权得分、用户实测值录入 |
| `/psk-reporter` / `/rbn` | 扇区覆盖表、接收台地图、SNR |

`/progress` 的学习计划、备考状态趋势、DXCC / 日志摘要已在 2026-12-06 的 `progress` 页面板补齐，不再属于本表缺口。

## 6. 怎么复核

本文的每条结论都能用源码对账，不依赖人工记忆：

```bash
# 47 张页面级 / 139 张骨架板
grep -l "S9.routePage({" docs/design/s9/src/pages/pg_*.js | wc -l
grep -n "ROUTE_BOARD_OVERRIDES" -A 8 docs/design/s9/src/constants.js

# 分类数 / 题库数 / 及格线 / 法规核对日期
grep -n "pub const TOP_CATEGORIES" -A 120 crates/core/src/categories.rs
python3 -c "import json;[print(f,len(json.load(open(f'public/questions/{f}.json')))) for f in 'ABC']"
grep -n "total:\|pass:" crates/core/src/exam.rs
grep -n "checked_on" -A 4 crates/core/src/radio_law.rs

# 契约来源
grep -n "LAYOUT_DATA_CONTRACTS\|KEY_DATA_SOURCES\|ROUTE_API_SOURCES\|ROUTE_DATA_OVERRIDES" docs/design/s9/src/core.js
```

文档门禁：

```bash
cargo make readme-check
cargo make check-structure
```
