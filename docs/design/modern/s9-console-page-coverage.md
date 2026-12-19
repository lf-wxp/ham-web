# S9 CONSOLE 页面覆盖矩阵（186 张页面级板 · 数据支持契约）

> 口径：**`S9.ROUTES` 里的 186 条注册表路由，每条都要有一个板文件**；186 条全部是**页面级板**（28 条主路径 + 158 条提升的 `pg_*`，逐页功能与版式），没有只表达路径归属的骨架板。
> 页面级板张数为本文编辑时的快照；新路由落板会改变计数，**以运行时 `S9.PAGE_LEVEL_COUNT` 为准**（`S9.SKELETON_COUNT` 当前为 0）。
> 族级矩阵只能作为组件契约参考，**不能作为覆盖依据**，不参与覆盖判定。
> **路径一一对应不等于数据一一对应**：每个板必须由 `S9.routeDataContract(path, key)` 给出数据来源、可得状态、空态策略，
> 只展示契约登记的数据；无来源读数一律空态 `—` / `待补数据` / `待录入` 或带可见「示意样本 · 非业务读数」标注，
> 不得用路径哈希 / 默认值补数。
> 事实源仍是 `crates/core/src/registry.rs`（注册表 186 条）、`S9.ROUTES`（只读快照）、`S9.pages`（板注册表）、
> `routeBoard()`（精确落板）；数据侧唯一运行时事实源是 `core.js` 的 `S9.routeDataContract` 与它的五处登记（§4.1）。
> 相关源码在 `s9/src/core.js` 与 `s9/src/constants.js`。
> 判定规则见 `s9-console-design-spec.md §4.8`；组件契约见 `s9-console-design-structure.md`，产品落点见 `s9-console-kit-mapping.md`；
> 工程侧「设计项 ↔ 真实数据」的逐项核对与缺口清单见 [`s9-console-data-readiness.md`](s9-console-data-readiness.md)。
> `core.js` 的 `S9.routePage` 直接引用本文 `§6`，因此 `§6` 必须是这一份逐项矩阵。

## 1. 覆盖结论

| 项 | 结论 |
| --- | --- |
| 注册表对账 | `S9.ROUTES` 186/186 与 `crates/core/src/registry.rs` 逐条一致，顺序与路径集合相同 |
| 精确落板 | 186/186 精确落板：`routeBoard()` 只认精确路径，漏板立即抛错，不按功能分组回退 |
| `S9.pages` 总数 | 共 197 张 = 186 张页面级板 + 11 张规格 / 组件板 |
| 页面级设计 | 186 张：28 张主路径板 + 158 张由 `pg_*` 提升的页面级板（§6「页面级板」行） |
| 落板口径 | `MORE_GROUPS` 第 4 列（历史代表板）只用于目录展示的兼容读取，**不再参与落板** |
| 物理结构 | 17 个 CSS + 327 个 JS + 344 个物理文件（以最终结构为准） |
| 数据支持 | 186/186 由运行时契约 `S9.routeDataContract(path, key)` 解析数据来源、可得状态与空态策略；无来源读数一律空态或明确「示意样本 · 非业务读数」，不得用路径哈希 / 默认值补数 |

## 2. 判定规则（可复核）

1. **一页一路一文件一 `S9.B.<id>`**：每条注册表路由对应一个板文件、一个板 ID、一个 `pages/<id>.js`；
   186 条都是页面级板（28 条主路径 + 158 条提升的 `pg_*`）。板 ID 唯一、路径唯一、文件唯一，不允许用共享代表板或按分组回退充当覆盖。
2. **186 张页面级板**：28 条主路径沿用 `ROUTE_BOARD_OVERRIDES` 的既有 ID 与
   `core.js` 里 `S9.pages` 的 `sig`；其余 158 条由 `routePageSlug(path)` 生成 `pg_*` ID、在 `PROMOTED_PAGE_BOARDS` 登记为页面级，
   签名取 `S9.ROUTE_ARCHETYPES[key].sig`。
3. **11 张规格 / 组件板不算路由覆盖**：`spec` `command` `kitall` `kitbase` `kitlayout` `navmenu`
   `kitpick` `kitdisplay` `kitsurface` `components` `motion` 是设计板专用（无真实路径），只作规格 / 组件契约，不进 §6 矩阵。
4. **签名默认取 `S9.ROUTE_ARCHETYPES[key].sig`**：18 个功能族的 `sig` 是默认值；`PG_SIG_OVERRIDES` 列出与族默认值不同、需要按产品 `PageSignature` 显示的页面（含 `/print` → `read`、`/callsign-copy` → `index`），不新增产品 `PageSignature`。
5. **族级矩阵仅参考**：按功能族归纳的版式 / 组件契约只作组件复用参考，不能作为「某条路由已覆盖」的依据；
   覆盖一律以 §6 的板文件为准。
6. **落板**：`routeBoard()` 只认精确路径，找不到 `S9.pages[].route` 命中就抛错；新增路由必须同步补
   `S9.ROUTES`、`pg_*` 文件与脚本装配。
7. **【必须】数据契约同步**：新增 / 修改路由时同时检查 `registry.rs` 的 `backend`、`S9.ROUTE_API_SOURCES`、
   `S9.ROUTE_DATA_OVERRIDES`、`S9.KEY_DATA_SOURCES`、`S9.STATIC_READ_ROUTES`（必要时含 `S9.LAYOUT_DATA_CONTRACTS`）；设计板只展示契约登记的数据，
   无来源读数保持空态 `—` / `待补数据` / `待录入` 或明确「示意样本 · 非业务读数」；
   族级仅组件参考、数据由契约解析，不按分组回退补数。摘要表见 §4.1，唯一运行时事实源是
   `core.js` 的 `S9.routeDataContract`。

## 3. 板分布

| 类别 | 张数 | 来源 |
| --- | --- | --- |
| 页面级板 | 186 | 28 条主路径（`ROUTE_BOARD_OVERRIDES`）+ 158 条提升的 `pg_*`（`PROMOTED_PAGE_BOARDS`） |
| 路由合计 | 186 | 每条路由恰好一个页面级板文件 |
| 规格 / 组件板 | 12 | 无真实路径的既有板（`MASTER / SPEC`、`KIT / …`、`MOTION / …` 等） |
| 合计 | 197 | `S9.pages.length` |

197 张里 186 张承接注册表路由（全部页面级板），11 张规格 / 组件板不算路由覆盖。

## 4. 功能族 → 版式 / 签名

`S9.ROUTE_ARCHETYPES`（`core.js`）的 18 个 key 是生成板的唯一签名来源。分组标签取 `MORE_GROUP_MAP[key].label`，
与 §6 的「分组」列一致。

| key | 名称 | layout | sig | 分组标签 |
| --- | --- | --- | --- | --- |
| `examPractice` | 备考流程 | `exam` | `practice` | 练题 |
| `examMock` | 模拟考 | `exam` | `exam` | 模拟考 |
| `examReview` | 复习 | `exam` | `practice` | 复习 |
| `examData` | 学习数据 | `board` | `board` | 学习数据 |
| `examRpg` | 闯关 | `exam` | `practice` | 闯关 |
| `reference` | 备考速查 | `index` | `index` | 备考速查 |
| `modes` | 模式知识 | `read` | `read` | 模式 · 数字 |
| `advanced` | 进阶专题 | `read` | `read` | 进阶 · 关于 |
| `propagation` | 传播数据 | `board` | `board` | 传播 · 频段 |
| `antennas` | 天线知识 | `read` | `read` | 天线系统 |
| `equipment` | 设备工作台 | `tools` | `tools` | 设备 · 测量 |
| `operating` | 通联记录 | `log` | `log` | 通联 · 活动 |
| `toolCalc` | 计算与解码 | `tools` | `tools` | 计算 · 解码 |
| `toolLog` | 日志与竞赛 | `log` | `log` | 日志 · 竞赛 |
| `toolLive` | 实时数据 | `board` | `board` | 实时数据 |
| `toolMap` | 地图与空间 | `map` | `map` | 地图 · 卫星 |
| `toolTrain` | 训练与辅助 | `exam` | `practice` | 训练 · 辅助 |
| `direct` | 站点直链 | `landing` | `landing` | 站点直链 |

### 4.1 数据支持契约

本节是**摘要**；唯一运行时事实源是 `docs/design/modern/s9/src/core.js` 的 `S9.routeDataContract(path, key)`：
先按 `S9.ROUTE_ARCHETYPES[key].layout` 取 `S9.LAYOUT_DATA_CONTRACTS` 默认契约，再按
`override > api > key > layout` 的优先级用 `S9.ROUTE_DATA_OVERRIDES[path]`、`S9.ROUTE_API_SOURCES[path]`、
`S9.KEY_DATA_SOURCES[key]` 收窄来源；`availability` 取 override / API（「需后端 · 可降级」）/ layout 三档。
完整 `source` / `availability` / `empty` / `items` / `note` 以运行时为准，改契约先改 `core.js` 再回写本节。
每张生成板都展示「数据契约 / DATA CONTRACT」面板，§6 每行只写短 ID 与短状态，不重复完整来源长串。

**8 个 layout 默认契约（`S9.LAYOUT_DATA_CONTRACTS`）**：

| layout | 来源 | 可得状态 | 空态策略 |
| --- | --- | --- | --- |
| `exam` | `public/questions/*.json` · 本地练习 / 考试存档 | 本地数据 · 首次访问可为空 | 暂无本地练习 / 考试记录 |
| `read` | crates/core 静态常量 · `data/knowledge-i18n` 词典 · 题库自测 | 编译期静态数据 · 本地可得 | 本页没有预置业务读数 |
| `index` | crates/core 静态表 · `data/glossary/*.json` · 法规原文常量 | 静态数据 · 本地可得 | 本页没有预置业务读数 |
| `tools` | 用户输入 / 上传文件 / Web Worker / 纯前端公式 · crates/core 静态表 | 待录入 · 结果随输入可得 | 输入参数或上传文件后显示结果 |
| `board` | 本地统计存档 / crates/core 静态表 / 按需 `/api/*` 与离线快照 | 按路由判定 · 本地或需后端 | 无实时读数 / 无来源时保持空态 |
| `map` | logbook / `dxcc-entities.bin` / `cn-provinces.bin` / station-info / 按需 `/api/*` | 本地日志 + 静态几何 · 部分需后端 | 无本台网格 / 无日志 / 无坐标时不猜位置 |
| `log` | logbook / contest-session / countdowns / 静态赛历 · 用户录入与导出产物 | 本地存档 · 默认可为空 | logbook 默认为空；不预置 QSO 记录 |
| `landing` | 题库 / 本地学习存档 / 本地备份 / 静态许可页 · 按需 `/api/solar` | 本地数据 · 可选后端 | 无本地记录或接口数据时保持空态 |

**18 个 key → `S9.KEY_DATA_SOURCES` 简短来源**：

| key | 来源 |
| --- | --- |
| `examPractice` | `public/questions/*.json` · `data::load_bank` · 本地练习存档 |
| `examMock` | `public/questions/*.json` · exam-history · 本地考试存档 |
| `examReview` | card-review · mistake-book · bookmarks |
| `examData` | study-stats · exam-history · daily-checkin · mistake-book |
| `examRpg` | 题库 · rpg-stars · rpg-bestiary · ExplanationIndex |
| `reference` | crates/core 速查表 · `data/glossary/*.json` · radio-law 常量 |
| `modes` | crates/core 模式常量 · `data/knowledge-i18n` 词典 · TopicQuiz |
| `advanced` | crates/core 专题常量 · `data/knowledge-i18n` 词典 · 页面内静态数据 |
| `propagation` | crates/core 传播常量 · voacap / eme_plan / moon 本地计算 |
| `antennas` | crates/core 天线常量 · antenna_design / antenna_pattern 本地计算 |
| `equipment` | crates/core 设备表 · `gear-rx.txt` · 用户实测值 · 本地公式 |
| `operating` | crates/core 通联专题常量 · TopicQuiz · 本地日志入口 |
| `toolCalc` | 用户输入 / WAV 上传 / `decode-worker.js` · crates/core 公式表 |
| `toolLog` | logbook · contest-session · CONTEST_CALENDAR · 用户导入导出 |
| `toolLive` | `/api/solar` · `/api/xray` · `/api/alerts` · `/api/spots` · `/api/psk-reporter` · `/api/rbn` |
| `toolMap` | logbook · `dxcc-entities.bin` · SDR_SITES · `/api/geocode` · `/api/sota` · `/api/pota` |
| `toolTrain` | PHONETIC / voice_qso 剧本 · 用户录音 / 图片 / countdowns · 题库打印 |
| `direct` | 题库 · 本地学习存档 · 全部本地存储 key · 静态许可页 |

**44 条静态速查页不套上表的族级契约**：`operating` 20 条、`equipment` 13 条、`propagation` 11 条由
`core.js` 的 `S9.STATIC_READ_ROUTES` 收窄为「编译期静态数据 · 本地可得」，来源 `crates/core 静态常量 / 本地静态表`，
空态 `本页没有预置业务读数`。这些页既不需要用户录入，也不依赖后端；不再显示「本地存档 / 待录入 / 本地或需后端」。
清单只在 `S9.STATIC_READ_ROUTES` 维护一处。

**15 条 `S9.ROUTE_API_SOURCES` 路径 → API**（`registry.rs` 中 `backend: true` 的路径快照，15 条均在 `S9.ROUTES` 中）：

| 路径 | API |
| --- | --- |
| `/muf` | `/api/solar` · `/api/voacap`（已被 `OVR-/muf` 收窄：矩阵本地逐时计算，太阳活动可选，点对点按需） |
| `/most-wanted` | `/api/most-wanted` |
| `/portable` | `/api/sota` · `/api/pota` |
| `/callsign` | `/api/callsign` · `/api/solar` |
| `/repeater` | `/api/repeaters` |
| `/log` | `/api/callsign` · `/api/geocode` |
| `/dashboard` | `/api/solar` · `/api/alerts` · `/api/spots` · `/api/most-wanted` · `/api/iss`（已被 `OVR-/dashboard` 收窄：另含 `/api/solar/history` 与 `/api/psk-reporter`；PSKR 进入时一次，守听窗口读本机类别 / 网格） |
| `/dx-spots` | `/api/spots` |
| `/psk-reporter` | `/api/psk-reporter` |
| `/rbn` | `/api/rbn` |
| `/solar` | `/api/solar` · `/api/xray` · `/api/alerts` · `/api/kp-forecast` |
| `/grid-map` | `/api/geocode` |
| `/portable-map` | `/api/sota` · `/api/pota` |
| `/satellites` | `/api/passes` · `/api/sat-track` · `/api/iss` |
| `/` | `/api/solar` |

**逐页例外路径 → 例外说明**（下表按 `core.js` 的 `S9.ROUTE_DATA_OVERRIDES` 逐条登记；这些路由不预置动态业务读数，
或数据形态与同族默认版式不同）：

| 路径 | 例外说明 |
| --- | --- |
| `/exam-schedule` | `ham_web_core::exam_schedule` 静态渠道清单；本站不存考试日期，不展示日期 / 倒计时，只给查询渠道（静态说明 · 无日期数据） |
| `/stats` | `logbook` · `log-stats-scope` · `AwardProgress` · `dxcc_missing` · `hour_band_heatmap` · `daily_qso_counts`；全部读数按共享统计范围派生，不请求后端；100 格刻度尺、≤367px 缺口册、三列分布与蓝 / 绿双热力是呈现派生；示意读数不进产品；页尾 0 块 |
| `/developers` | `ham_web_core::api_v1` 的 12 个只读端点、28 个参数、4 个错误码与 6 条接入约定；纯静态契约文档，不展示接口在线状态 / 调用量 |
| `/license.html` | postbuild 生成的静态许可页；不使用题库 / 日志 / API 数据，不展示统计 / 状态读数 |
| `/photo-processor` | 用户上传图片 + Canvas 2D 本地处理；结果由用户动作生成，不预置图片数据（待录入） |
| `/callsign-copy` | PHONETIC 静态表 + 交互生成随机呼号 + morse-runner 本地统计；不预置通联对象，统计可为空 |
| `/voice-qso` | voice_qso 剧本 + MediaRecorder 本机录音 + station-info；录音不上传 / 不识别，不预置评分，权限与录音待用户触发 |
| `/countdown` | countdowns + 浏览器 Notification；条目来自用户录入，不预置日期或剩余时间 |
| `/notifications` | dx-alerts / sat-watch / countdowns + `/api/push/*`；本地设置 + 推送需后端与浏览器权限，不预置在线状态 |
| `/print` | `public/questions/*.json` · mistake-book · bookmarks；打印条目由题库与本地集合生成，不预写条数 |
| `/daily-challenge` | `public/questions/*.json` · `data::load_bank` · localStorage `daily-challenge`；今日 10 题、答题进度、成绩与连击由本地题库 / 存档派生；90 天历史只存不画，不新增历史列表 |
| `/listen` | `public/questions/{A,B,C}.json` · `data::load_bank` · `print_sheet::load_items`（错题集 / 收藏集）· `listen-settings`（本机 / 账号同步）；只读题库 / 本地集合与设置，不写作答 / 统计 / 错题本；语音合成不可用时告警并禁用播放 |
| `/flashcards` | `public/questions/{A,B,C}.json` · `data::load_bank` · 本机会话态（已过 / 会 / 不会 / 跳过）；整库洗牌、逐题揭晓答案与解析、两态自评与跳过；`会 / 不会` 写 `study-stats` / `question-stats` / `study-daily` 与错题本，跳过只计本轮；不写 URL、不保存本轮进度；加载 / 空题库是同一块板的两个状态 |
| `/cheat-sheet` | `ham_web_core::cheat_sheet::sections()` ← `categories::SUB_NOTES` / `SUB_CATEGORIES` / `TOP_CATEGORIES`；10 章 112 条静态内容，只读；只调 `window.print()`；自测 3 题与相关主题由路由外壳追加，不属于本页契约 |
| `/glossary` | `data/glossary/*.json`（10 个分类文件；页面排除 `slang.json` 的「用语」）· `crates/core/src/glossary.rs` · `public/questions/{A,B,C}.json` 题库题数；静态词条 + 首帧后分批统计，只读 `?q=`，不写 URL / 存储；空态只属于搜索 / 分类无匹配 |
| `/rst` | `ham_web_core::rst::{READABILITY, SIGNAL_STRENGTH, TONE, RST_EXAMPLES}` + `morse_audio::play_tone`；R 5 / S 9 / T 9 / 示例 3 是编译期常量，试听为 700 Hz / 0.7 s 浏览器合成；听辨与测验成绩只在内存，不写 URL / 存储；页尾自测 3 题与相关主题由路由外壳追加，不属于本页契约 |
| `/morse` | `ham_web_core::morse::{LETTERS, DIGITS, PUNCTUATION, TIMING, COMMON_WORDS}` · `koch::{KOCH_ORDER, PASS_RATE, MIN_CHARS}` · `cw_runner::{PREFIXES, check, adapt_wpm}` · `cw_op::CW_ABBREVIATIONS` · `phonetic::PHONETIC` · `morse_audio`（Web Audio）· 本地存档 `morse-koch` / `morse-runner` / `morse-stats` / `morse-trainer` / `morse-send` / `morse-settings`；码表 54 字符 / 6 专用符号 / 5 条时值为编译期常量，四项训练统计默认 0、首次进入无记录；麦克风只在点击开始时请求，未授权显示错误回执；不写 URL / 不发业务请求，只挂知识库词典拉取；页尾自测 3 题与相关主题由路由外壳追加，不属于本页契约 |
| `/cw-operating` | `ham_web_core::cw_op::{CW_ABBREVIATIONS, CW_TIPS}`；10 条缩语 / 4 条要点为编译期常量，4 个通联阶段是呈现分组（不新增 core 字段）；页尾自测 3 题与相关主题由路由外壳追加，不属于本页契约；不写 URL / 存储 / 请求 |
| `/radiogram` | `ham_web_core::radiogram_knowledge::{RADIOGRAM_CONCEPTS, NTS_PREAMBLE_FIELDS, PRECEDENCE_TABLE, HX_TABLE, ICS213_FIELDS, RADIOGRAM_TIPS}`；6 概念 / 8 报头 / 4 优先级 / 7 HX / 8 ICS 字段 / 4 要点 = 82 段原文是编译期常量；未登记 `topic_quiz::page_top` / `related::RELATED`，页尾无自测与相关主题；不写 URL / 存储 / 请求；样例报头 / 正文 / 地址 / 签名是设计板读法示例，生成与校验在 `/tools#radiogram` |
| `/operating` | `ham_web_core::operating::{CONTACT_STEPS, LOG_FIELDS, QSL_FIELDS, REPEATER_TIPS, GROUNDING_TIPS}` · `data/knowledge-i18n/{en,es}/operating.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；4 + 7 + 4 对 + 8 条 = 23 个条目 / 38 段原文是编译期常量，页尾自测 3 题（`/operating → 操作`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；工序单、四拍标签、日志序号、QSL 卡面、上下行示意与安全短名是呈现派生 |
| `/qrp` | `ham_web_core::qrp::{QRP_CONCEPTS, QRP_RIGS, QRP_TIPS}` · `data/knowledge-i18n/{en,es}/qrp.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；5 概念 + 4 设备 + 4 要点 = 22 段原文是编译期常量，页尾自测 3 题（`/qrp → 操作`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；四档功率、频点牌、装台摘词与编号是呈现派生 |
| `/ardf` | `ham_web_core::ardf::{ARDF_CONCEPTS, ARDF_BANDS}` · `df_fix::{parse_row, solve, DEFAULT_SIGMA_DEG}` · `grid::grid_from_lat_lon` · `data/i18n/{zh,en,es}/ardf.json` · `data/knowledge-i18n/{en,es}/ardf.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；4 概念 + 2 频段 = 12 段原文是编译期常量，4 行 × 4 字段方位线由用户录入，交汇点 / 网格 / 95% 椭圆 / 残差 / 身后告警全部由本地公式现算；页尾自测 3 题（`/ardf → 操作`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；方位盘、信号链、环形字形、几何示意与编号是呈现派生 |
| `/emcomm` | `ham_web_core::emcomm::{EMCOMM_CONCEPTS, EMCOMM_FREQS, EMCOMM_TIPS}` · `data/knowledge-i18n/{en,es}/emcomm.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；6 概念 + 4 条频率 + 5 条要点 = 25 段原文是编译期常量，页尾自测 3 题（`/emcomm → 操作`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；组织牌、节点牌、NTS 报头八段、波段分组、五律标签与编号是呈现派生 |
| `/winlink` | `ham_web_core::winlink::{WINLINK_CONCEPTS, WINLINK_MODES, WINLINK_TIPS}` · `data/knowledge-i18n/{en,es}/winlink.json` · `registry::MODULES`；6 概念 × 2 + 6 调制 × 3 + 4 要点 = 34 段原文（33 唯一）是编译期常量；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，页尾无自测与相关主题；分发单、链路条、介质条、调制摘词、ARQ / FEC 图与字段标签是呈现派生；`WINLINK_FREQ_NOTES` 4 条存在于 core、页面未渲染，本板不引入；`core::search` 只收 registry 页面入口，知识条目未收录；不写 URL / 存储 / 请求 |
| `/qsl-card` | `ham_web_core::qsl_card::{QSL_REQUIRED, QSL_DESIGN_TIPS}` · `data/knowledge-i18n/{en,es}/qsl_card.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED`；4 必备 × 2 + 4 建议 = 12 段原文是编译期常量，页尾自测 3 题（`/qsl-card → 操作`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；卡面四区、01–08 编号、读 / 画 / 写 / 印与留白注是呈现派生 |
| `/contest` | `crates/app/src/pages/contest/{contest_page,countdown_section}.rs` · `data/i18n/{zh,en,es}/contest.json` · `data/knowledge-i18n/{en,es}/contest.json`（兜底）· `topic_quiz::TOPIC_TOPS` / `related::RELATED`；7 站 × 3 字段 + start[] / 10 个开赛日 / 5 条要点是页面内常量，下一站按月判定、最近开赛日按 UTC 时钟每 60 秒刷新；页尾自测 3 题（`/contest → 操作`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；赛季轨道、季度分组、倒计时条、12 格 start 条与摘词 tag 是呈现派生；不引用 `crates/core/src/contest.rs` 的记分模板 / 乘数 / 场次存档 |
| `/cabrillo` | `ham_web_core::cabrillo::{CABRILLO_CONCEPTS, CABRILLO_TIPS}` · `contest::{CONTESTS, ContestDef, cabrillo, score}` · 本地 `logbook` + 活动台站档案 · `data/i18n/{zh,en,es}/log.json` / `shell.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED`；4 概念 / 4 要点 / 15 竞赛是编译期常量，生成器 4 输入读活动台站档案与 `CONTEST_ID` 命中的日志记录（可为空），0 条 QSO 仍输出 16 行头信息 + `END-OF-LOG`；下载 `{CONTEST}.cbr`（`text/plain`）是用户动作；页尾自测 3 题（`/cabrillo → 操作`）与相关主题 3 条由路由外壳追加；不写 URL / 不发请求 / 不上传；概念卡、文件剖面、样例 QSO / 分数 / 行号与状态面板是呈现派生；记分按 DX 一方视角简化，最终以主办方核对为准 |
| `/contest-log` | `ham_web_core::contest::{CONTESTS, ContestSession, is_dupe, next_serial, continuation_end, default_rst, score, cabrillo}` · `contest_pace::pace` · `contest_analysis::analyze` · `scp::{parse_scp, Index}` · `cabrillo_import::{parse_cabrillo, drop_logged, MAX_BYTES}` · 本地 `logbook` / `contest-session`（localStorage）· 活动台站档案 · IndexedDB `scp-file` · `pages/log/contest_log/*` · `data/i18n/{zh,en,es}/{contest,log,shell}.json`；15 竞赛 / 4 模式 / 5 类交换 / 场次 / 查重 / 自动序号 / SCP 候选 / 导入回执 / 配速 / 赛后分析由本机派生，默认空日志；未设台站呼号、配速未设、分析空态、SCP 未载入各有固定空态；不写 URL / 不发请求 / 不上传；页尾未登记自测与相关主题 |
| `/sat-operation` | `ham_web_core::sat_operation::{FM_STEPS, INVERT_RULES, DOPPLER_TIPS, SAT_ETIQUETTE}` · `data/i18n/{en,es}/knowledge.json`（航前句）· `data/knowledge-i18n/{en,es}/sat_operation.json`；6 步 × 2 + 5 倒置 × 2 + 4 多普勒 + 4 礼仪 = 30 段原文是编译期常量；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED` / `core::search`，页尾无自测与相关主题；唯一外链是航前句的 `/satellites`；不写 URL / 存储 / 请求；相位、过境窗、镜像条、方向屏与 chips 是呈现派生；4 个区块标题是页面内硬编码中文（i18n 缺口） |
| `/analog-modes` | `ham_web_core::analog_modes::{ANALOG_MODES, SIDEBAND_RULES, ANALOG_VS_DIGITAL}`；5 模式 × 7 字段 / 4 条边带 / 2 组对比是编译期常量，页尾自测 3 题与相关主题由路由外壳追加；不写 URL / 存储 / 请求，带宽条、三泳道与波形是呈现派生 |
| `/rtty` | `ham_web_core::rtty::{RTTY_MODES, RTTY_FREQS, RTTY_TIPS}`；5 模式 × 3 字段 / 5 个频率 / 4 条要点是编译期常量，页尾自测 3 题与相关主题由路由外壳追加；不写 URL / 存储 / 请求，速度尺、族标签、信号条、波段徽标与关键词 chip 是呈现派生 |
| `/packet` | `ham_web_core::packet::{PACKET_CONCEPTS, PACKET_APPS, PACKET_TIPS}`；9 概念 / 3 应用 / 4 要点是编译期常量，页尾自测 3 题与相关主题由路由外壳追加；不写 URL / 存储 / 请求，帧带、台站链、速率档、AFSK / 直接 FSK 示意与应用图标是呈现派生 |
| `/frequencies` | `ham_web_core::frequencies::FREQ_GROUPS`；6 组 28 条（频率 + 用途）与 1 条 IARU 信标保护带脚注是编译期常量，页尾自测 3 题与相关主题由路由外壳追加；不写 URL / 存储 / 请求，频段徽标、用途旗标、组跨度、分布条与「读法」是呈现派生 |
| `/beacons` | `ham_web_core::beacons::{BEACONS, BEACON_BANDS, DASH_POWERS, SLOT_SECS, CYCLE_SECS, beacon_slot}`；18 台 / 5 波段 / 4 级功率是编译期常量，当前时隙读本机 UTC 时钟；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，页尾无外壳块；不写 URL / 存储 / 请求，轮转盘、时隙进度、序号、结构读数与功率条是呈现派生；core 的 `beacon_band` 未上页，本板不引入 |
| `/rbn` | `GET /api/rbn?callsign=`（`server/src/rbn.rs`：telnet 4 s 监听 · 30 s 缓存 · ≤100 条）· `pages/rbn.rs` · `components/spot_coverage.rs` · `ham_web_core::spot_coverage::{aggregate, SECTORS}` · `dxcc::lookup` + `grid::{grid_from_lat_lon, distance_bearing}` · 本地 `station-info`；报告 6 字段 / 8 扇区计数与均值是接口与 core 派生，4 s / 30 s / 100 条是服务端常量；未登记 `topic_quiz::TOPIC_TOPS`，也不是 `related::RELATED` 的键（仅 `/psk-reporter` 指向它），页尾无自测 / 相关主题；不写 URL / 存储 / 第二个请求，方位盘、到达序号、分布条与本次查询读数是呈现派生；RBN 无时间戳，`show_hourly=false`，本板不画时段分布 |
| `/special-prop` | `ham_web_core::special_prop::SPECIAL_MODES`；6 条 × 3 字段 = 18 段原文是编译期常量，页尾自测 3 题（`/special-prop → 传播`）与相关主题 4 条由路由外壳追加；不写 URL / 存储 / 请求；A/B/C 分层、A1–C2 编码、峰值层、路径剖面与读法键是呈现派生 |
| `/meteor-scatter` | `ham_web_core::meteor_scatter::{MS_CONCEPTS, METEOR_SHOWERS, MS_TIPS}`；4 概念 × 2 字段 + 6 场 × 3 字段 + 4 条要点 = 30 段原文是编译期常量，活动日历出口（标题 / 时刻表说明 / `/events` 链接）逐字照录产品页；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，页尾无外壳块；不写 URL / 存储 / 请求；12 月年历落点、S1–S6、95 km 剖面、burst 条与读法键是呈现派生 |
| `/coordination` | `ham_web_core::coordination::{COORDINATION_CONCEPTS, COORDINATION_TIERS, IARU_BAND_DIFFS, COORDINATION_STEPS, INTERFERENCE_STEPS, ENFORCEMENT_STEPS, COORDINATION_TIPS}`；9 概念 / 5 层级 / 6 行区际差异 / 4 + 5 + 4 步 / 5 条要点是编译期常量，页尾只有相关主题 5 条（未登记 `topic_quiz::TOPIC_TOPS`，无自测）；不写 URL / 存储 / 请求，L0–L4、C01–C09、A / B / C、scope、职责标签与 6m / 2m 读法是呈现派生 |
| `/ft8` | `ham_web_core::ft8::{FT8_CONCEPTS, FT8_FREQS, FT8_TIPS}` + `slot_clock::{FT8, FT4}` + `ft8_practice`；4 概念 / 11 频点 / 4 要点是编译期常量，时隙钟读本机时钟，练习剧本由场景生成且成绩只在内存，页尾自测 3 题与相关主题由路由外壳追加；不写 URL / 存储 / 请求，60 秒盘、磁带、音梳、波段徽标与关键词 chip 是呈现派生 |
| `/atv` | `ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS}`；3 形态（ATV / SSTV / DATV）+ 2 维度（带宽 / 频段）+ 4 条要点是编译期常量，页尾自测 3 题与相关主题由路由外壳追加；不写 URL / 存储 / 请求，形态标签、占宽条、压缩三步与频率梯是呈现派生 |
| `/sstv` | `ham_web_core::sstv::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS}`；4 概念 × 2 字段 / 8 模式 × 3 字段 / 5 个频率 / 4 条要点是编译期常量，页尾自测 3 题与相关主题由路由外壳追加；不写 URL / 存储 / 请求，时间尺、族标签、概念图示、波段徽标、侧带 chip 与关键词 chip 是呈现派生；core 另有 SSTV_TONES，页面未渲染，本板不引入 |
| `/sdr-map` | SDR_SITES / SDR_DIRECTORIES / SDR_MAP_TIPS 静态表；编译期常量，不展示在线接收机状态 / 频谱读数 |
| `/contest-calendar` | CONTEST_CALENDAR 静态赛历 + countdowns；18 站 × 7 字段 + `contest_id`（14 站有模板），2 条小贴士；未登记 `TOPIC_TOPS` / `RELATED`，页尾 0 块；不预置报名或成绩数据，无本地提醒时只显示赛历 |
| `/grayline` | 当前时间 + 太阳直射点 / 晨昏圈几何纯计算；不是采集数据，不展示空间读数 / 历史趋势 |
| `/sdr-waterfall` | getUserMedia / AudioContext · `ham_web_core::spectrum` / `noise_floor` / `mode_audio` · `noise-floor-samples`；只做相对比较，不给 dBm 绝对读数；屏幕 / 底噪 / 结果图标示意样本 |
| `/battle` | 题库 + rpg-stars + rpg-bestiary + ExplanationIndex；闯关读数来自题库与本地存档，不预置分数或进度 |
| `/backup` | 全部 localStorage key（容量 / 分组）+ 4 个导出模块 + 本地 JSON 导入 / 合并导入 + 可选 `/api/account/*` 与自定义远端 GET / PUT；导出与同步是用户动作产物，读数是本机现场生成，不预写字节数 / 云端状态；两条通道共享同一个自动同步状态机，一次只跑一条 |
| `/mistake-topics` | mistake-book（DomainAgg / TopicAgg）+ study-stats（累计正确率）+ crates/core 分类树（名称）；只读本地错题本与学习统计，不读 card-review / bookmarks，不写存储 |
| `/weekly` | study-daily（14 天趋势 / 7 天作答、新题、时长）+ study-stats（weakest(5)）+ mistake-book（当前错题）+ exam-history（最近 5 次常规卷）；只读本地四个 key，分享卡片由本地 canvas 生成，不请求后端 |
| `/report` | study-stats（累计作答 / 正确率）+ daily-checkin（每日一题打卡 streak）+ mistake-book（当前错题）+ bookmarks + achievements-unlocked + logbook / log-stats-scope（QSO / DXCC 与统计口径）；只读本地存档，导出卡片由本地 canvas 生成，不请求后端 |
| `/muf` | `ham_web_core::voacap::{heatmap, hop_geometry, predict_at}` · `muf::{MUF_CONCEPTS, BAND_CHOICE, ssn_from_sfi}` · `GET /api/solar`（可选）· `GET /api/voacap`（按需）· `topic_quiz::TOPIC_TOPS` / `related::RELATED`；矩阵在浏览器本地逐时计算，太阳活动取不到按手动 SSN，点对点失败只影响结果区；页尾自测 3 题（`/muf → 传播`）与相关主题 3 条由路由外壳追加，不属于本页契约 |
| `/dashboard` | `pages/dashboard/*` 七路聚合：`GET /api/solar` · `/api/solar/history` · `/api/alerts` · `/api/spots` · `/api/iss` · `/api/most-wanted` · `/api/psk-reporter?callsign=` + `localStorage station-info / cat-settings` + `ham_web_core::{watch_windows, solar::live_level, spot_coverage}`；`/api/solar`、`/api/alerts`、`/api/spots`、`/api/iss`、`/api/most-wanted` 各 60 s，`/api/solar/history` 600 s，PSKR 进入时一次，UTC 钟 30 s；各卡独立 LoadingBlock / 空态 / 「暂不可用」，PSKR 另需呼号与网格，守听另需类别 / 对方网格 / SSN；不发第二个请求、不手动刷新；页尾无自测 / 相关主题 |
| `/antenna-array` | `ham_web_core::antenna_array::{ARRAY_CONCEPTS, ARRAY_TYPES, ARRAY_TIPS}` · `topic_quiz::TOPIC_TOPS` / `related::RELATED`；4 概念 / 5 型式 / 4 条要点是编译期常量，页尾自测 3 题（`/antenna-array → 天线`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求，孔径示意、概念微图、五型图谱与校准卡是呈现派生；产品签名是 `PageSignature::Tools`，只影响页面级过渡 |
| `/feedline` | `ham_web_core::feedline::{FEEDLINES, MATCHING, MISMATCH}` · `topic_quiz::TOPIC_TOPS` / `related::RELATED`；7 馈线 × 3 字段 + 7 概念 × 2 字段 + 5 失配 × 2 字段 = 45 段原文是编译期常量，页尾自测 3 题（`/feedline → 天线`）与相关主题 4 条由路由外壳追加；不写 URL / 存储 / 请求，驻波表、分组、损耗条、链路位、读数分类与失配阶梯端点是呈现派生；`FEEDLINE_SPECS` / `feedline_loss_db` / `wavelength_in_line_m` 属于 `/tools#feedline-loss`，本页不引用 |
| `/connectors` | `ham_web_core::connectors::{CONNECTORS, CABLES, SELECTION_TIPS, INSTALL_TIPS, FAULTS}` · `topic_quiz::TOPIC_TOPS` / `related::RELATED`；9 接头 × 3 字段 + 7 电缆 × 3 字段 + 6 + 5 + 5 = 64 段原文是编译期常量，页尾自测 3 题（`/connectors → 天线`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；阻抗分组、按上限排序、上限条、外径条、工艺键与排查顺序是呈现派生；损耗与速度因子属于 `/feedline`，本页不引用；RCA 是反例条目，不画上限条 |
| `/antenna-diy` | `ham_web_core::antenna_diy::DIY_ANTENNAS` · `nec_templates`（模板名）· `topic_quiz::TOPIC_TOPS` / `related::RELATED`；4 条 × 4 字段 = 16 段原文 + 4 个模板 id 是编译期常量，页尾自测 3 题（`/antenna-diy → 天线`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；工单号、λ 标签、2:1 同源、长度关系图与模型台账是呈现派生；点「在求解器中打开」写一次模板 id 交给 `/nec`，页面本身不读存档 |
| `/vna` | `ham_web_core::vna::{VNA_CONCEPTS, VNA_STEPS, VNA_USES}` · `data/knowledge-i18n/{en,es}/vna.json`；5 概念 / 5 步 / 5 行对象 = 35 段原文是编译期常量；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED` / `core::search`，页尾 0 块；不写 URL / 存储 / 请求，双端口、S 参数屏、SOLT 四件套、复校触发、四张流程小图与对象通道分类是呈现派生 |
| `/vna-reader` | `crates/app/src/pages/vna_reader/*` · `ham_web_core::touchstone` · `ham_web_core::tdr` · `data/i18n/{zh,en,es}/tools.json`（45 条 `tools.vna-*`）· File API / Web Serial；两条入口落成同一份 Sweep，读数（最低驻波 / 阻抗 / 回波损耗 / ≤2 频段）、Smith / SWR / TDR 与导出全部本地计算；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED` / `core::search`，`VnaReaderPage` 未挂 `ProvenanceNote`，页尾 0 块；不写 URL / 存储 / 业务请求，唯一写动作是下载 `s11.s1p`；读数台、进样道、空态屏、三面屏与 TDR 台是呈现派生，合成夹具标「示意样本」 |
| `/compliance` | `crates/app/src/pages/license_compliance.rs` · `ham_web_core::license_compliance::{check, Class, Compliance, ITU_EIRP_CAPS, REFS_CLASS, REFS_COORD, REFS_SECONDARY}` · `license_classes::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W, VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ}` · `bands::{BANDS, Usage, parse_range_mhz}` · `frequencies::band_of_opt` · `radio_law::law` · `data/i18n/{zh,en,es}/radio.json`（12 条 `radio.compliance-*`）；A/B/C × 频率 → 可用性 / 功率 / 协调 / 法条全部本地判定；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，`LicenseCompliancePage` 未挂 `ProvenanceNote`，`core::search` 只收录页面入口；不写 URL / 存储 / 请求，判定台、类别卡、五格判定链、主回执与四张分支回执是呈现派生，固定样本标「示意样本 · 非业务读数」 |
| `/lrpt-decode` | `crates/app/src/pages/lrpt_decoder/*` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `public/decode-worker.js` + `public/lrpt-worker/*` · `crates/lrpt-worker` · `data/i18n/{zh,en,es}/tools.json`；1 个 WAV 拖放口（≤ 128 MiB / 2 声道 / ≥ 144 kHz），读取 / 解码 / 取消 / 已用时 5 状态，结果 `{width,height,rgb}` → PNG，错误 6 类，实验性说明；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，`LrptDecoderPage` 未挂 `ProvenanceNote`，页尾 0 块；不写 URL / 存储 / 业务请求，约束条 / 监视器 / 解码链 / 状态快照是呈现派生，示例帧标「示意样本」 |
| `/sstv-decode` | `crates/app/src/pages/sstv_decoder/{sstv_decoder_page,sstv_worker}.rs` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `public/decode-worker.js` + `public/sstv-worker/*` · `crates/sstv/src/{lib,modes,vis,decode}.rs` · `crates/sstv-worker/src/lib.rs` · `data/i18n/{zh,en,es}/{tools,common,radio}.json`；1 个 WAV 拖放口（≤ 32 MiB），VIS 自动识别 7 模式（Robot 36/72、Martin M1/M2、Scottie S1/S2/DX；2 已验证 + 5 按规格），读取 / 解码 / 取消 / 已用时 / 结果 / 出错 / 出图失败 7 条状态，结果 `{width,height,mode,rgba,source_sample_rate,duration_seconds}` → PNG，3 页面 + 6 解码 + 4 会话回执 + canvas 出图失败；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，`SstvDecoderPage` 未挂 `ProvenanceNote`，页尾 0 块；不写 URL / 存储 / 业务请求，监视器 / VIS 带 / 7 模式架 / 1× 帧 / 读数台 / 三态快照 / 回执分组是呈现派生，示例帧标「示意样本」 |
| `/apt-decoder` | `crates/app/src/pages/apt_decoder/{apt_decoder_page,apt_result_view,channel_view,apt_worker}.rs` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `crates/apt/src/{lib,demod,sync,image}.rs` · `crates/apt-worker/src/lib.rs` · `public/decode-worker.js` + `public/apt-worker/*` · `data/i18n/{zh,en,es}/{tools,common,radio}.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED`；1 个 WAV 拖放口（≤ 96 MiB · 单文件）+ 0 个用户参数（2400 Hz / 4160 字每秒 / 2 行每秒 / 909 px 每通道 / sync A 1040 Hz 是编译期常量），读取 / 解码 / 取消 / 已用时 5 状态；结果 `width / height / lines / source_sample_rate / duration_seconds / channel_a / channel_b / false_color` → 灰度 A/B 与假彩色 PNG，逐通道下载；3 页面 + 5 解码器 + 4 会话回执 + canvas 出图失败；页尾自测 3 题（`/apt-decoder → 传播`）与相关主题 3 条由路由外壳追加，`AptDecoderPage` 未挂 `ProvenanceNote`；不写 URL / 存储 / 业务请求，音频不出浏览器，接收口径卡 / 双通道扫描带 / 录前核对 / 通道语义 / 合成口径 / 九格读数 / 状态快照是呈现派生，示例文件名 / 909 × 640 / 640 行 / 20800 Hz / 320.0 s 标「示意样本」 |
| `/thor-decode` | `crates/app/src/pages/thor_decoder/*` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `crates/app/src/codec_modes.rs`（THOR_MODES / THOR_PICTURE_MODES）· `crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs` · `public/decode-worker.js` + `public/thor-worker/*` · `data/i18n/{zh,en,es}/tools.json`；1 个 WAV 拖放口（≤ 8 MiB），15 子模式（K=7 ×10 / K=15 ×5，默认 16）+ 7 图片模式，中心频率可留空（自动检测）+ 边带反转 2 态，读取 / 解码 / 取消 / 已用时 5 状态，结果 `text` / `id` / `centerHz` / `clockPpm` / `driftHzPerS` / `pictures` / `pictureSkipped`，9 种错误回执分会话 / 参数 / 信号三层；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，`ThorDecoderPage` 未挂 `ProvenanceNote`，页尾 0 块；不写 URL / 存储 / 请求，K 分组 / PIC 旗标 / 18 音调梳 / 三路 strip / 读数带 / 图片框是呈现派生，示例数据标「示意样本」 |
| `/mfsk-decode` | `crates/app/src/pages/mfsk_decoder/{mfsk_decoder_page,mfsk_worker}.rs` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `crates/app/src/codec_modes.rs`（`MFSK_MODES` / `MFSK_PICTURE_MODES`）· `crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs` · `public/decode-worker.js` + `public/mfsk-worker/*` · `data/i18n/{zh,en,es}/tools.json`；1 个 WAV 拖放口（≤ 8 MiB），11 子模式（16 / 8 / 4 / 11 / 22 / 31 / 32 / 64 / 128 / 64L / 128L，默认 16）+ 4 图片模式（16 / 32 / 64 / 128）+ 中心频率可留空（自动检测）+ 边带反转 2 态，5 状态，结果 `text / centerHz / depth / clockPpm / driftHzPerS / pictures / pictureSkipped`，6 类错误；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，`MfskDecoderPage` 未挂 `ProvenanceNote`，页尾 0 块；不写 URL / 存储 / 业务请求，收信条件卡 / 五态快照 / 遥测与图片块是呈现派生，示例文本 / 读数 / 图片标「示意样本」 |
| `/ft8-decode` | `crates/app/src/pages/ft8_decoder/{ft8_decoder_page,ft8_worker}.rs` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `crates/app/src/decode_worker.rs` · `crates/ft8-worker/src/lib.rs` · `crates/ft8/src/{monitor,recording}.rs` · `public/decode-worker.js` + `public/ft8-worker/*` · `data/i18n/{zh,en,es}/{tools,common,radio}.json`；1 个 WAV 拖放口（≤ 8 MiB），2 协议（ft8 默认 / ft4，时隙 15 s / 7.5 s），读取 / 解码 / 取消 / 已用时 5 状态，结果 `text / freq_hz / time_sec / sync_db` + `slots` + `unsupported`，8 类 12 条错误；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，`Ft8DecoderPage` 未挂 `ProvenanceNote`，页尾 0 块；不写 URL / 存储 / 业务请求，时隙分组 / 协议卡 / 录音条件表 / 五态快照 / 节内刻度 / 回执卡是呈现派生，示例清单与计数标「示意样本」 |
| `/wspr-decode` | `crates/app/src/pages/wspr_decoder/{wspr_decoder_page,wspr_worker}.rs` · `crates/app/src/decode_session.rs` · `crates/app/src/decode_worker.rs` · `crates/app/src/ui/file_drop_zone.rs` · `crates/wspr-worker/src/lib.rs` · `crates/wspr/src/{lib,encode,decode,audio}.rs` · `public/decode-worker.js` + `public/wspr-worker/*` · `data/i18n/{zh,en,es}/{tools,common,radio}.json`；1 个 WAV 拖放口（≤ 32 MiB）+ 1 个基准频率输入（默认 1500 Hz，1400–1600 Hz 音频窗口），读取 / 解码 / 取消 / 已用时 5 状态，结果 `callsign / locator / power / text`（单条，不是清单），110.592 s / 162 符号 / 4-FSK / 1.4648 Hz 音调间隔，19 档标准功率 0–60 dBm，9 类 13 条错误；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`，`WsprDecoderPage` 未挂 `ProvenanceNote`，页尾 0 块；不写 URL / 存储 / 业务请求，音频不出浏览器，单节刻度 / 四音调梳 / 窗口轴 / 功率梯 / 三字段卡 / 五态快照 / 回执卡是呈现派生，示例报文 AA0NT EM18 20（音频回环单测）与文件名标「示意样本」 |
| `/microwave` | `ham_web_core::microwave::{MICROWAVE_BANDS, MICROWAVE_CONCEPTS, MICROWAVE_TIPS}` · `data/knowledge-i18n/{en,es}/microwave.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；3 × 3 + 3 × 2 + 3 = 18 段原文是编译期常量，页尾自测 3 题（`/microwave → 频率`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求，频率尺、链路剖面、三枚要点字形与摘词 chips 是呈现派生；`MicrowavePage` 未挂 `ProvenanceNote` |
| `/meters` | `ham_web_core::meters::METERS` · `data/knowledge-i18n/{en,es}/meters.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；9 台 × 3 字段 = 27 段原文是编译期常量，页尾自测 3 题（`/meters → 基础`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；三族分组、17 项拆分、九张表面、仪表台与选表盘是呈现派生；读数误差模型与 SOLT 属于 `/measurement-lab`，本页不引用 |
| `/gear` | `ham_web_core::gear::{GEAR, GEAR_CATEGORIES, GEAR_PICKS, GEAR_TIPS}` · `gear_rx`（`crates/core/data/gear-rx.txt`，8 台）· `gear_score`（6 轴 × 4 预设）· `gear_user`（localStorage `gear-measurements`）· `related::RELATED` · `core::search`；23 台 × 6 类 + 8 条推荐 × 3 字段 + 6 条要点是编译期常量，8 台 RX 实测与测量时间来自原表，得分 / 雷达按 `gear_score` 公式现场计算；最多 4 台并排；只写 `gear-measurements`，不写 URL / 不发请求；类别矩阵、用途卡、权重条、得分台账、实测台账与三组表行是呈现派生；页尾无自测（`TOPIC_TOPS` 无 `/gear`），相关主题 4 条由路由外壳追加 |
| `/electronics` | `ham_web_core::electronics::{COMPONENTS, CIRCUITS, FORMULAS}` · `data/knowledge-i18n/{en,es}/electronics.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；10 元件 × 3 字段 + 8 电路 × 2 字段 + 8 公式 × 2 字段 = 62 段原文是编译期常量，页内识别台从同一张 `COMPONENTS` 表出题（四选一、作答即判分、正确 / 错误只在内存），页尾自测 3 题（`/electronics → 基础`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求，符号墙、3 + 4 分组、公式主行与识别台三态是呈现派生；本页不含计算器，`/tools` / `/filters` / `/meters` 的工具不引入 |
| `/filters` | `ham_web_core::filters::{FILTER_TYPES, FILTER_TIPS}` · `data/knowledge-i18n/{en,es}/filters.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED`；6 器件 × 3 字段 + 4 条要点 = 22 段原文是编译期常量，页尾自测 3 题（`/filters → 基础`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；响应曲线、3 + 3 分组、场景键、摘词与 4 / 6 覆盖读数是呈现派生；未渲染的 `FILTER_METRICS` / `FILTER_RESPONSES` 不引入 |
| `/power-supply` | `ham_web_core::power_supply::{SUPPLY_TYPES, SUPPLY_CONCEPTS, SUPPLY_TIPS}` · `data/knowledge-i18n/{en,es}/power_supply.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；3 类 × 3 + 4 概念 × 2 + 4 条要点 = 21 段原文是编译期常量，页尾自测 3 题（`/power-supply → 基础`）与相关主题 3 条由路由外壳追加；不写 URL / 存储 / 请求；级联链、得到 / 代价分色、13.8V 母线示意、四站图示与四查摘词是呈现派生；不测纹波、不代算电流与线径 |
| `/remote` | `ham_web_core::remote::{REMOTE_CONCEPTS, REMOTE_TIPS}` · `data/knowledge-i18n/{en,es}/remote.json` · `topic_quiz::TOPIC_TOPS` / `related::RELATED` · `core::search`；3 概念 × 2 + 4 条要点 = 10 段原文是编译期常量，页尾自测 3 题（`/remote → 设备`）与相关主题 4 条由路由外壳追加；不写 URL / 存储 / 请求；链路铭牌、CAT / 音频流双车道、C1–C3 动机 / 机制 / 方案、S1–S4 看点与摘词是呈现派生；core 没有方案价格、部署难度、站点 URL 或实时链路状态 |
| `/olivia-decode` | `crates/app/src/pages/olivia_decoder/{olivia_decoder_page,olivia_worker}.rs` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `crates/olivia/src/lib.rs`（SUBMODES / BAUD / BLOCK_SYMBOLS / BLOCK_THRESHOLD）· `public/decode-worker.js` + `public/olivia-worker/*` · `data/i18n/{zh,en,es}/tools.json`；1 个 WAV 上传口（≤ 8 MiB）+ 4 档子模式（默认 32/1000@1500）+ 5 种状态；Worker 只返回 `{ text }`，31.25 波特 / 64 符号 / 块 / 门限 24 是编译期常量；不预置文本，解不出有效块回 `no-signal`；音梳、块条、字符数、解码链与状态快照是呈现派生；页尾 0 块（自测 / 相关主题 / 溯源均未登记） |
| `/rtty-decode` | `crates/app/src/pages/rtty_decoder/{rtty_decoder_page,rtty_worker}.rs` · `crates/app/src/decode_session.rs` · `crates/app/src/ui/file_drop_zone.rs` · `crates/rtty/src/lib.rs`（BAUD / SHIFT_HZ / STOP_BITS / LTRS / FIGS）· `crates/rtty-worker/src/lib.rs` · `public/decode-worker.js` + `public/rtty-worker/*` · `data/i18n/{zh,en,es}/{tools,common,radio,exam}.json`；1 个数字输入（传号频率，默认 2125 Hz；须 > 0 且传号 + 170 Hz 低于 Nyquist）+ 1 个 WAV 拖放口（≤ 8 MiB）+ 5 种状态；Worker 只返回 `{ text }`，45.45 波特 / 170 Hz / ITA2 / 1.5 停止位是编译期常量；不预置文本，解不出像样文本回 `no-signal`；字符帧、双音标尺、纸带与回执分组是呈现派生；页尾 0 块（自测 / 相关主题 / 溯源均未登记） |
| `/psk-decode` | `crates/app/src/pages/psk_decode.rs` · `crates/core/src/psk31.rs`（BAUD / WORK_RATE / SYMBOL_LEN / VARICODE）· `crates/wav/src/lib.rs`（PCM 8/16/24/32 与 float 32/64；4–384 kHz）· `crates/app/src/ui/{file_drop_zone,number_field}.rs` · `crates/core/src/related.rs` · `data/i18n/{zh,en,es}/{radio,tools}.json`；1 个数字输入（载波频率，默认 1000 Hz；min 200 / max 3000 / step 10）+ 1 个 WAV 拖放口（单文件；无显式大小上限）+ 4 种状态；主线程 `decode_psk31` 返回 `text`（不是 Worker），没有读取 / 解码子阶段、取消、已用时或超时；31.25 波特 / 8000 Hz 工作采样 / 256 采样每符号 / Varicode 是编译期常量；读取失败 / 不是 WAV / 空文本共 3 类回执；页尾自测 0 + 相关主题 3 + 溯源 0；相位星座、Varicode 条、载波范围尺、三态快照、纸带、解码链与回执分组是呈现派生 |

## 5. 数据契约与参数态清单

### 5.1 数据契约

§6 每行的 `数据契约` / `可得状态` 只写短 ID 与短状态，完整来源在 §4.1 的五处登记与 `core.js`。ID 词表：

| ID | 含义 | 完整来源 |
| --- | --- | --- |
| `DC-<key>` | 按 key 走默认契约：`LAYOUT_DATA_CONTRACTS[layout]` + `KEY_DATA_SOURCES[key]` | §4.1 layout 表 / key 表 |
| `API-<path>` | 路径命中 `S9.ROUTE_API_SOURCES`，来源取该表登记的 API，`availability` 为「需后端 · 可降级」 | §4.1 API 表 |
| `OVR-<path>` | 路径命中 `S9.ROUTE_DATA_OVERRIDES`，来源 / 可得状态 / 空态全部取逐页例外 | §4.1 逐页例外表 |

优先级 `OVR > API > DC`，与 `S9.routeDataContract` 的 `override.source || api || KEY_DATA_SOURCES[key] || base.source` 一致。

`可得状态` 短状态词表（完整 `availability` 见 §4.1）：

| 短状态 | 对应运行时 `availability` |
| --- | --- |
| 本地数据 | `exam` / `landing` 的「本地数据 · 首次访问可为空 / 可选后端」 |
| 静态数据 | `read` / `index` 的「编译期静态数据 · 本地可得 / 静态数据 · 本地可得」 |
| 本地存档 | `log` 的「本地存档 · 默认可为空」 |
| 待录入 | `tools` 的「待录入 · 结果随输入可得」 |
| 本地 + 静态几何 | `map` 的「本地日志 + 静态几何 · 部分需后端」 |
| 本地或需后端 | `board` 的「按路由判定 · 本地或需后端」 |
| 需后端 · 可降级 | 命中 API 表，按 `DataStatusNotice` 四档文案与来源 / 时间戳降级 |
| 其余逐页例外 | 取 `S9.ROUTE_DATA_OVERRIDES[path].availability`，见 §4.1 逐页例外表 |

无来源读数一律空态 `—` / `待补数据` / `待录入`，示意图形带可见「示意样本 · 非业务读数」；不得用路径哈希 / 默认值补数。

### 5.2 参数态清单

参数态一律写在所属板的状态矩阵中，**不作为免画页面级设计的理由**：每条路由先有板文件，
参数态只是在该板内多列几种读数与状态。以下 4 组 URL 参数态沿用旧清单，闪卡页单列它的页内状态。

| 所属板 | 参数 | 需覆盖的状态 |
| --- | --- | --- |
| `practice` | `version` `bank=A/B/C` `multi=1` | 题库版本切换、只练多选开关、波段键与题量读数 |
| `exam` | `version` `bank` `mode=weak` | 薄弱项组卷、A/B/C 配额（40/60/90 题；及格线 30/45/70）、倒计时与答题卡 |
| `quest` / `map` | `version` `bank` | 站点开通态、剩余电量格、按题 Bank 切换 |
| `browse` | `bank` `q` | 分类筛选、题内搜索跳题 |
| `pg_flashcards`（`/flashcards` 页面级板） | 无 URL 参数；题库 A/B/C 在页内切换 | 切换题库重新加载并洗牌、本轮计数清零；正面 / 背面两态；会 / 不会 / 跳过三计数；加载 / 空题库 / 本轮完成 |

> `/flashcards` 已有页面级板 `pg_flashcards`（见 §6），不再并入 `practice` 板参数态。
> 本页不读 `version` / `q` / `multi`，也没有三态自评或间隔重算（那是 `/cards` 的行为）；
> 正 / 背两态与会 / 不会 / 跳过三计数写在该板自己的状态矩阵里。参数态不减少板文件数量。

## 6. 186 条逐项对照

> 顺序与 `S9.ROUTES` 完全一致，路径去重 186 条。分组取 `MORE_GROUP_MAP[key].label`；
> 28 条主路径用 `ROUTE_BOARD_OVERRIDES` 的既有 ID 与 `core.js` 的 `S9.pages` 既有 `sig`；
> 158 条由 `PROMOTED_PAGE_BOARDS` 登记为页面级 `pg_*` 板、用 `routePageSlug(path)` 生成 ID、用 `S9.ROUTE_ARCHETYPES[key].sig` 取签名。
> 板文件名 = `<id>.js`，落在 `docs/design/modern/s9/src/pages/`。每一行都是一个板文件：186 条全部是页面级板；都不靠族级矩阵或分组回退得出结论。
> 末两列 `数据契约` / `可得状态` 是 §4.1 / §5.1 摘要表的短 ID 与短状态；完整来源、空态策略以
> `core.js` 的 `S9.routeDataContract` 为准，任一行都不得用路径哈希 / 默认值补出业务读数。

| 分组 | 路由 | 标题 | 板 ID | 签名 | 板文件 | 覆盖 | 数据契约 | 可得状态 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 闯关 | `/map` | 通联路线 | `quest` | `practice` | `quest.js` | 页面级板 | `DC-examRpg` | 本地数据 |
| 站点直链 | `/battle` | 抗干扰 | `pg_battle` | `landing` | `pg_battle.js` | 页面级板 | `OVR-/battle` | 本地数据 · 首次进入可为空 |
| 闯关 | `/bestiary` | 干扰图鉴 | `pg_bestiary` | `practice` | `pg_bestiary.js` | 页面级板 | `DC-examRpg` | 本地数据 |
| 练题 | `/practice` | 练习 | `practice` | `practice` | `practice.js` | 页面级板 | `DC-examPractice` | 本地数据 |
| 模拟考 | `/exam` | 模拟考试 | `exam` | `exam` | `exam.js` | 页面级板 | `DC-examMock` | 本地数据 |
| 练题 | `/daily-challenge` | 每日挑战 | `pg_daily_challenge` | `practice` | `pg_daily_challenge.js` | 页面级板 | `OVR-/daily-challenge` | 本地数据 |
| 练题 | `/browse` | 分类浏览 | `browse` | `index` | `browse.js` | 页面级板 | `DC-examPractice` | 本地数据 |
| 练题 | `/flashcards` | 闪卡刷题 | `pg_flashcards` | `practice` | `pg_flashcards.js` | 页面级板 | `OVR-/flashcards` | 本地题库 · 会话不落盘 |
| 练题 | `/listen` | 听题模式 | `pg_listen` | `practice` | `pg_listen.js` | 页面级板 | `OVR-/listen` | 本地题库 · 语音合成 |
| 复习 | `/cards` | 知识卡片 | `review` | `practice` | `review.js` | 页面级板 | `DC-examReview` | 本地数据 |
| 复习 | `/mistakes` | 错题集 | `mistakes` | `browse` | `mistakes.js` | 页面级板 | `DC-examReview` | 本地数据 |
| 复习 | `/mistake-topics` | 易错知识点 | `pg_mistake_topics` | `practice` | `pg_mistake_topics.js` | 页面级板 | `OVR-/mistake-topics` | 本地数据 |
| 复习 | `/bookmarks` | 收藏集 | `pg_bookmarks` | `practice` | `pg_bookmarks.js` | 页面级板 | `DC-examReview` | 本地数据 |
| 学习数据 | `/weekly` | 学习周报 | `pg_weekly` | `board` | `pg_weekly.js` | 页面级板 | `OVR-/weekly` | 本地存档 |
| 学习数据 | `/progress` | 学习进度 | `progress` | `board` | `progress.js` | 页面级板 | `DC-examData` | 本地或需后端 |
| 学习数据 | `/study-calendar` | 备考日历 | `pg_study_calendar` | `board` | `pg_study_calendar.js` | 页面级板 | `OVR-/study-calendar` | 本地存档 |
| 学习数据 | `/exam-schedule` | 考试日程 | `pg_exam_schedule` | `board` | `pg_exam_schedule.js` | 页面级板 | `OVR-/exam-schedule` | 静态说明 · 无日期数据 |
| 模拟考 | `/exam-review` | 考后复盘 | `pg_exam_review` | `exam` | `pg_exam_review.js` | 页面级板 | `OVR-/exam-review` | 本地数据 |
| 备考速查 | `/reference` | 考试速查 | `reference` | `read` | `reference.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/cheat-sheet` | 考点速查手册 | `pg_cheat_sheet` | `index` | `pg_cheat_sheet.js` | 页面级板 | `OVR-/cheat-sheet` | 静态数据 |
| 备考速查 | `/confusables` | 易混淆辨析 | `pg_confusables` | `index` | `pg_confusables.js` | 页面级板 | `OVR-/confusables` | 静态数据 |
| 备考速查 | `/formulas` | 公式速查 · 公式台 | `indexref` | `index` | `indexref.js` | 页面级板（原位重画） | `DC-reference` | 静态数据 |
| 备考速查 | `/prefixes` | 呼号前缀 | `pg_prefixes` | `index` | `pg_prefixes.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/glossary` | 术语表 | `pg_glossary` | `index` | `pg_glossary.js` | 页面级板 | `OVR-/glossary` | 静态词条 · 题库题数 |
| 备考速查 | `/q-code` | 简语 | `pg_q_code` | `index` | `pg_q_code.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/phonetic` | 字母解释法 | `pg_phonetic` | `index` | `pg_phonetic.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/rst` | RST 信号报告 | `pg_rst` | `index` | `pg_rst.js` | 页面级板 | `OVR-/rst` | 静态数据 · 两个判读 |
| 备考速查 | `/morse` | 莫尔斯电码 | `morse` | `practice` | `morse.js` | 页面级板（原位重画） | `OVR-/morse` | 静态数据 · 本地存档 · 浏览器音频 / 麦克风 |
| 备考速查 | `/cw-operating` | CW 操作（等幅波） | `pg_cw_operating` | `index` | `pg_cw_operating.js` | 页面级板 | `OVR-/cw-operating` | 静态数据 · 页尾自测 |
| 备考速查 | `/exam-comparison` | 多国题库对照 | `pg_exam_comparison` | `index` | `pg_exam_comparison.js` | 页面级板 | `OVR-/exam-comparison` | 静态数据 · 3 体系 × 3 级 |
| 备考速查 | `/license-classes` | 操作证权限 | `pg_license_classes` | `index` | `pg_license_classes.js` | 页面级板 | `OVR-/license-classes` | 静态数据 · 3 类 + 6 波段 + 5 要点 |
| 模式 · 数字 | `/analog-modes` | 模拟模式 | `pg_analog_modes` | `read` | `pg_analog_modes.js` | 页面级板（原位重画） | `OVR-/analog-modes` | 静态数据 · 5 模式 + 4 条边带 + 2 组对比 |
| 模式 · 数字 | `/atv` | 业余电视 | `pg_atv` | `read` | `pg_atv.js` | 页面级板 | `OVR-/atv` | 静态数据 |
| 模式 · 数字 | `/modern-digital-modes` | 现代数字模式 | `pg_modern_digital_modes` | `read` | `pg_modern_digital_modes.js` | 页面级板（原位重画） | `OVR-/modern-digital-modes` | 静态数据 · 5 模式 + 7 概念 + 5 条要点 |
| 模式 · 数字 | `/modes` | 数字模式 | `knowledge` | `read` | `knowledge.js` | 页面级板（原位重画） | `OVR-/modes` | 静态数据 · 19 模式 + 7 用途 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/modulation` | 调制理论 | `pg_modulation` | `read` | `pg_modulation.js` | 页面级板（原位重画） | `OVR-/modulation` | 静态数据 · 6 概念 + 4 方式 + 4 带宽 + 4 效应 + 4 检波 + 4 要点 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/digital-comms` | 数字通信原理 | `pg_digital_comms` | `read` | `pg_digital_comms.js` | 页面级板（原位重画） | `DC-modes` | 静态数据 · 8 概念 + 7 方式 + 5 公式 + 7 编码 + 5 协议 + 6 链路 + 5 要点 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/lora` | LoRa / Meshtastic / AREDN | `pg_lora` | `read` | `pg_lora.js` | 页面级板（原位重画） | `DC-modes` | 静态数据 · 6 概念 + 4 参数 + 4 频段 + 5 要点 · 页尾 0 外壳块 |
| 通联 · 活动 | `/radiogram` | NTS Radiogram / ICS-213 | `pg_radiogram` | `tools` | `pg_radiogram.js` | 页面级板（原位重画） | `OVR-/radiogram` | 静态数据 · 6 概念 × 2 + 8 报头 × 3 + 4 优先级 × 3 + 7 HX × 2 + 8 ICS × 2 + 4 要点 = 82 段原文 · 报文样板 / 检查 7 组 · 无页尾外壳 |
| 模式 · 数字 | `/dsp` | 数字信号处理基础 | `pg_dsp` | `read` | `pg_dsp.js` | 页面级板（原位重画） | `OVR-/dsp` | 静态数据 · 10 概念 + 5 公式 + 5 窗 + 4 滤波器 + 6 步链路 + 5 要点 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/dv-network` | 数字语音组网 | `pg_dv_network` | `read` | `pg_dv_network.js` | 页面级板（原位重画） | `OVR-/dv-network` | 静态数据 · 4 网络 + 6 机理 + 3 网关 + 9 条要点 · 页尾自测 / 相关主题 |
| 计算 · 解码 | `/kiss-tnc` | KISS TNC | `pg_kiss_tnc` | `read` | `pg_kiss_tnc.js` | 页面级板（原位重画） | `OVR-/kiss-tnc` | 真实串口 + 本地内存 · 6 档波特率 / 50 帧控制台 / 4 类位置计数 / 4 站地图 / AX.25 + KISS 预览 · 页尾自测 0 + 相关 0 / 无溯源 |
| 计算 · 解码 | `/vna-reader` | VNA 读数 | `pg_vna_reader` | `tools` | `pg_vna_reader.js` | 页面级板（原位重画） | `OVR-/vna-reader` | 用户文件 / 串口 · 本地 IO · 45 条文案 · 页尾 4 格 0 块 |
| 计算 · 解码 | `/navtex-decode` | NAVTEX 解码器 | `pg_navtex_decode` | `lab` | `pg_navtex_decode.js` | 页面级板 | `OVR-/navtex-decode` | 本机文件 · Web Worker · 5 种状态 · 读取 / 解码 / 取消 · 字符 / 修正 / 错误 · 页尾 0 块 |
| 计算 · 解码 | `/lrpt-decode` | LRPT 解码器 | `pg_lrpt_decode` | `lab` | `pg_lrpt_decode.js` | 页面级板（原位重画） | `OVR-/lrpt-decode` | 本机文件 + Worker · 5 状态 · 128 MiB · 4 段链路 · 页尾 0 块 |
| 计算 · 解码 | `/dominoex-decode` | DominoEX 解码器 | `pg_dominoex_decode` | `lab` | `pg_dominoex_decode.js` | 页面级板（原位重画） | `OVR-/dominoex-decode` | 本机文件 · Web Worker · 6 子模式（默认 8）+ FEC 两态 · 5 种状态 · 读取 / 解码 / 取消 · text + 可选 id · 3 种页面回执 + 2 种会话回执 · 页尾 0 块 |
| 计算 · 解码 | `/mfsk-decode` | MFSK 解码器 | `pg_mfsk_decode` | `lab` | `pg_mfsk_decode.js` | 页面级板（原位重画） | `OVR-/mfsk-decode` | 本机文件 · Web Worker · 11 子模式（默认 16）+ 4 图片模式 + 中心频率可留空 + 边带反转 · 5 状态 · text + 遥测 + 图片 · 6 种回执 · 页尾 0 块 |
| 计算 · 解码 | `/thor-decode` | THOR 解码器 | `pg_thor_decode` | `lab` | `pg_thor_decode.js` | 页面级板（原位重画） | `OVR-/thor-decode` | 本机文件 + Web Worker · 15 子模式（K=7 ×10 / K=15 ×5，默认 16）+ 7 图片模式 · 中心频率（可留空）+ 边带反转 · 5 状态 · 正文 / 中心 / 时钟 / 频漂 / ID / 图片 · 9 种回执分三层 · 页尾 0 块 |
| 计算 · 解码 | `/olivia-decode` | Olivia 解码器 | `pg_olivia_decode` | `tools` | `pg_olivia_decode.js` | 页面级板（原位重画） | `OVR-/olivia-decode` | 本机文件 · Web Worker · 4 档子模式 · 5 种状态 · 读取 / 解码 / 取消 · 单字段 text · 页尾 0 块 |
| 计算 · 解码 | `/rtty-decode` | RTTY 解码器 | `pg_rtty_decode` | `lab` | `pg_rtty_decode.js` | 页面级板（原位重画） | `OVR-/rtty-decode` | 本机文件 · Web Worker · 1 个传号频率（默认 2125 Hz）+ 4 项固定协议（45.45 Bd / 170 Hz / ITA2 / 1.5 停止）· 5 状态 · 读取 / 解码 / 取消 · text · 4 页面 + 6 解码器 + 2 会话回执 · 页尾 0 块 |
| 计算 · 解码 | `/hell-decode` | Feld Hell 解码器 | `pg_hell_decode` | `lab` | `pg_hell_decode.js` | 页面级板 | `OVR-/hell-decode` | 本机文件 · Web Worker · 5 种状态 · 读取 / 解码 / 取消 · text 单一结果 · 7 类回执 · 页尾 0 块 |
| 计算 · 解码 | `/wefax-decode` | WEFAX 解码器 | `pg_wefax_decode` | `lab` | `pg_wefax_decode.js` | 页面级板（原位重画） | `OVR-/wefax-decode` | 本机文件 · Web Worker · 2 种格式（真实传真 / 简化模型）+ 6 档 LPM + 2 档 IOC + 3 种解调 · 1 个 WAV（≤ 24 MiB）· 5 状态 · 读取 / 解码 / 取消 · 灰度图 + LPM / 黑白电平 / 相位线 / 解调方式 · 3 页面 + 5 解码器 + 4 会话回执 · 页尾 0 块 |
| 计算 · 解码 | `/ft8-decode` | FT8 / FT4 解码器 | `pg_ft8_decode` | `lab` | `pg_ft8_decode.js` | 页面级板（原位重画） | `OVR-/ft8-decode` | 本机文件 · Web Worker · 2 协议（默认 FT8）+ 4 项录音条件 · 5 状态 · 4 消息字段 + 时隙分组 + 不支持类型计数 · 8 类 12 条回执 · 页尾 0 块 |
| 模式 · 数字 | `/rtty` | RTTY 无线电传 / PSK31 | `pg_rtty` | `read` | `pg_rtty.js` | 页面级板（原位重画） | `OVR-/rtty` | 静态数据 · 5 模式 + 5 频率 + 4 条要点 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/ft8` | FT8 / FT4（数字模式） | `pg_ft8` | `read` | `pg_ft8.js` | 页面级板（原位重画） | `OVR-/ft8` | 静态数据 + 时隙钟 + 练习 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/sdr` | SDR 软件定义无线电 | `pg_sdr` | `read` | `pg_sdr.js` | 页面级板（原位重画） | `OVR-/sdr` | 静态数据 · 5 概念 + 5 软件 + 4 在线 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/gnuradio` | GNU Radio | `pg_gnuradio` | `read` | `pg_gnuradio.js` | 页面级板（原位重画） | `OVR-/gnuradio` | 静态数据 · 6 机型 + 5 概念 + 4 步 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/aprs` | APRS 自动位置报告 | `pg_aprs` | `read` | `pg_aprs.js` | 页面级板（原位重画） | `OVR-/aprs` | 静态数据 · 5 概念 + 5 区域频率 + 4 用途 · 页尾自测 / 相关主题 |
| 传播 · 频段 | `/frequencies` | 常用频率 | `pg_frequencies` | `index` | `pg_frequencies.js` | 页面级板（原位重画） | `OVR-/frequencies` | 静态数据 · 6 组 28 条 + 1 条保护带 · 页尾自测 / 相关主题 |
| 传播 · 频段 | `/coordination` | 频率协调 | `pg_coordination` | `tools` | `pg_coordination.js` | 页面级板（原位重画） | `OVR-/coordination` | 静态数据 · 9 概念 + 5 层级 + 6 区际 + 13 步 + 5 要点 · 页尾相关主题（无自测） |
| 传播 · 频段 | `/zone-map` | CQ / ITU 分区地图 | `pg_zone_map` | `map` | `pg_zone_map.js` | 页面级板（原位重画） | `OVR-/zone-map` | 本地数据 · 340 实体（编译期）+ 174 边界（按需）/ 40 CQ + 90 ITU + 5 / 36 空区 · 页尾相关主题（无自测） |
| 传播 · 频段 | `/propagation` | 传播与电离层 | `pg_propagation` | `read` | `pg_propagation.js` | 页面级板（原位重画） | `OVR-/propagation` | 静态数据 · 4 层 + 4 方式 + 10 概念 + 4 条要点 · 页尾自测 / 相关主题 |
| 传播 · 频段 | `/beacons` | 国际信标网络 | `pg_beacons` | `read` | `pg_beacons.js` | 页面级板（原位重画） | `OVR-/beacons` | 静态数据 · 18 台 + 5 波段 + 10 秒时隙 + 4 级功率 · 页尾无外壳块 |
| 传播 · 频段 | `/special-prop` | 特殊传播 | `pg_special_prop` | `read` | `pg_special_prop.js` | 页面级板（原位重画） | `OVR-/special-prop` | 静态数据 · 6 方式 + 3 层 + 18 段原文 · 页尾自测 / 相关主题 |
| 传播 · 频段 | `/meteor-scatter` | 流星散射 | `pg_meteor_scatter` | `read` | `pg_meteor_scatter.js` | 页面级板（原位重画） | `OVR-/meteor-scatter` | 静态数据 · 4 概念 + 6 场流星雨 + 4 条要点 · 页尾无外壳块 |
| 传播 · 频段 | `/aurora` | 极光通信 | `pg_aurora` | `read` | `pg_aurora.js` | 页面级板（原位重画） | `OVR-/aurora` | 静态数据 · 6 概念 + 4 波段 + 4 指标 + 5 要点 · 页尾自测 / 相关主题 |
| 传播 · 频段 | `/eme` | EME 月面反射（地月地） | `eme` | `read` | `eme.js` | 页面级板（原位重建） | `OVR-/eme` | 本地计算 · 无需后端；页尾自测 / 相关主题 |
| 传播 · 频段 | `/muf` | 传播预测 | `pg_muf` | `read` | `pg_muf.js` | 页面级板（原位重建） | `OVR-/muf` | 本地逐时计算 · 实时太阳活动可选 · 点对点需后端 |
| 传播 · 频段 | `/wspr` | WSPR 弱信号传播 | `pg_wspr` | `read` | `pg_wspr.js` | 页面级板（原位重画） | `OVR-/wspr` | 静态数据 · 3 概念 + 4 条要点 + 4 站读法 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/sstv` | SSTV 慢扫描电视 | `pg_sstv` | `read` | `pg_sstv.js` | 页面级板（原位重画） | `OVR-/sstv` | 静态数据 · 4 概念 + 8 模式 + 5 频率 + 4 条要点 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/weather-sat` | 气象卫星接收 | `pg_weather_sat` | `read` | `pg_weather_sat.js` | 页面级板（原位重画） | `OVR-/weather-sat` | 静态数据 · 6 卫星 + 5 步 + 4 概念 + 4 条要点 · 页尾自测 / 相关主题 |
| 模式 · 数字 | `/packet` | Packet 分组无线电 | `pg_packet` | `read` | `pg_packet.js` | 页面级板（原位重画） | `OVR-/packet` | 静态数据 · 9 概念 + 3 应用 + 4 条要点 · 页尾自测 / 相关主题 |
| 天线系统 | `/antennas` | 天线型式 | `pg_antennas` | `read` | `pg_antennas.js` | 页面级板（原位重画） | `OVR-/antennas` | 静态数据 · 21 型式 / 6 族 + 6 条理论要点 + 4 用途行 · 页尾自测 / 相关主题 |
| 天线系统 | `/antenna-array` | 天线阵列 / 相控阵 | `pg_antenna_array` | `tools` | `pg_antenna_array.js` | 页面级板（原位重画） | `OVR-/antenna-array` | 静态数据 · 4 概念 + 5 型式 + 4 条要点 · 页尾自测 / 相关主题 |
| 天线系统 | `/polarization` | 天线极化 | `pg_polarization` | `read` | `pg_polarization.js` | 页面级板（原位重画） | `OVR-/polarization` | 静态数据 · 4 类型 + 4 要点 + 4 步读法 · 页尾自测 / 相关主题 |
| 天线系统 | `/feedline` | 天线匹配与馈线 | `pg_feedline` | `read` | `pg_feedline.js` | 页面级板（原位重画） | `OVR-/feedline` | 静态数据 · 7 馈线 + 7 概念 + 5 失配档 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/connectors` | 线材与连接器 | `pg_connectors` | `read` | `pg_connectors.js` | 页面级板（原位重画） | `OVR-/connectors` | 静态数据 · 9 接头 + 7 电缆 + 16 条要点 · 页尾自测 / 相关主题 |
| 天线系统 | `/balun` | 巴伦与不平衡变压器 | `pg_balun` | `read` | `pg_balun.js` | 页面级板（原位重画） | `OVR-/balun` | 静态数据 · 5 概念 + 5 阻抗比 + 4 条要点 · 页尾无外壳块 |
| 天线系统 | `/antenna-diy` | 天线 DIY | `pg_antenna_diy` | `read` | `pg_antenna_diy.js` | 页面级板（原位重画） | `OVR-/antenna-diy` | 静态数据 · 4 工单 + 4 模板 + 2 同源公式 · 页尾自测 / 相关主题 |
| 天线系统 | `/practical-antennas` | 实用天线专题 | `pg_practical_antennas` | `read` | `pg_practical_antennas.js` | 页面级板（原位重画） | `OVR-/practical-antennas` | 静态数据 · 4 概念 + 5 方案 + 2 模型 + 4 要点 · 页尾无外壳块 |
| 天线系统 | `/antenna-topics` | 天线补充专题 | `pg_antenna_topics` | `read` | `pg_antenna_topics.js` | 页面级板（原位重画） | `OVR-/antenna-topics` | 静态数据 · 30 概念 + 14 要点 + 1 个 LPDA 模型 · 页尾自测 / 相关主题 |
| 天线系统 | `/antenna-installation` | 天线架设 | `pg_antenna_installation` | `read` | `pg_antenna_installation.js` | 页面级板（原位重画） | `OVR-/antenna-installation` | 静态数据 · 3 支撑 + 4 条要点 + 1 张剖面 · 页尾自测 / 相关主题 |
| 天线系统 | `/antenna-farm` | 天线农场 | `pg_antenna_farm` | `tools` | `pg_antenna_farm.js` | 页面级板（原位重画） | `OVR-/antenna-farm` | 静态数据 · 6 条规划要素 + 4 条实践要点 · 页尾自测 / 相关主题 |
| 天线系统 | `/antenna-tuning` | 天线调试 | `pg_antenna_tuning` | `tools` | `pg_antenna_tuning.js` | 页面级板（原位重画） | `OVR-/antenna-tuning` | 静态数据 · 4 步 + 4 条要点 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/antenna-analyzer` | 天线分析仪 | `pg_antenna_analyzer` | `tools` | `pg_antenna_analyzer.js` | 页面级板（原位重画） | `OVR-/antenna-analyzer` | 静态数据 · 3 工具 + 4 概念 + 4 应用 + 4 要点 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/vna` | VNA 矢量网络分析仪 | `pg_vna` | `tools` | `pg_vna.js` | 页面级板（原位重画） | `OVR-/vna` | 静态数据 · 5 概念 + 5 步 + 5 行对象 · 页尾 0 块 |
| 天线系统 | `/antenna-theory` | 天线理论 | `pg_antenna_theory` | `read` | `pg_antenna_theory.js` | 页面级板（原位重画） | `OVR-/antenna-theory` | 静态数据 · 4 小节 11 条公式 + 2 个实例 · 11 条 KaTeX 源 · 页尾相关主题 4 条、无自测 |
| 天线系统 | `/antenna-modeling` | 天线建模 | `pg_antenna_modeling` | `tools` | `pg_antenna_modeling.js` | 页面级板（原位重画） | `OVR-/antenna-modeling` | 静态数据 + 本地公式 · 页尾自测 |
| 天线系统 | `/nvis` | NVIS 近垂直入射天波 | `pg_nvis` | `read` | `pg_nvis.js` | 页面级板（原位重画） | `OVR-/nvis` | 静态数据 · 5 概念 + 4 条要点 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/electronics` | 电子电路基础 | `pg_electronics` | `tools` | `pg_electronics.js` | 页面级板（原位重画） | `OVR-/electronics` | 静态数据 · 10 元件 × 3 + 8 电路 × 2 + 8 公式 × 2 段原文 · 页内识别台 + 页尾自测 / 相关主题 |
| 设备 · 测量 | `/filters` | 滤波器与双工器 | `pg_filters` | `tools` | `pg_filters.js` | 页面级板（原位重画） | `OVR-/filters` | 静态数据 · 6 器件 × 3 字段 + 4 条要点 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/measurement-lab` | 测量实验室 | `pg_measurement_lab` | `tools` | `pg_measurement_lab.js` | 页面级板（原位重画） | `OVR-/measurement-lab` | 静态数据 + 本地公式 · 2 段交互（损耗滑块 / SOLT 步进）+ 4 步校准 + 5 条陷阱 · 页尾 0 块、搜索 6 条 |
| 设备 · 测量 | `/meters` | 测量仪表 | `pg_meters` | `index` | `pg_meters.js` | 页面级板（原位重画） | `OVR-/meters` | 静态数据 · 9 台 × 3 字段 + 17 项测量对象 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/power` | 电源与电池 | `pg_power` | `tools` | `pg_power.js` | 页面级板（原位重画） | `OVR-/power` | 静态数据 · 5 种电池 × 3 + 6 条要点 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/power-supply` | 电源供应 | `pg_power_supply` | `tools` | `pg_power_supply.js` | 页面级板（原位重画） | `OVR-/power-supply` | 静态数据 · 3 类电源 × 3 + 4 概念 × 2 + 4 条要点 = 21 段原文 · 母线示意 / 四站图示 / 四查摘词 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/transceiver` | 收发信机 | `pg_transceiver` | `read` | `pg_transceiver.js` | 页面级板（原位重画） | `OVR-/transceiver` | 静态数据 · 6 指标 × 3 + 4 概念 × 2 + 4 条要点 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/receiver` | 接收机指标 | `pg_receiver` | `read` | `pg_receiver.js` | 页面级板（原位重画） | `OVR-/receiver` | 静态数据 · 6 指标 × 3 + 7 条噪声基础 × 2 + 4 条要点 = 36 段原文 · 页尾自测 / 相关主题 |
| 设备 · 测量 | `/rig-reviews` | 设备评测文章 | `pg_rig_reviews` | `read` | `pg_rig_reviews.js` | 页面级板（原位重画） | `OVR-/rig-reviews` | 静态数据 · 5 篇 ×（4 条件 + 3 指标 + 主观 + 人群 + 结论）+ 3 条名词 · 覆盖盘 / 索引 / 名词互链 |
| 设备 · 测量 | `/gear` | 设备评测与选购 | `pg_gear` | `read` | `pg_gear.js` | 页面级板（原位重画） | `OVR-/gear` | 静态库 + 本地实测 · 23 台 × 6 类 · 8 条推荐 · 8 台 RX · 6 轴 × 4 预设 · 最多 4 台并排 |
| 设备 · 测量 | `/amplifier` | 功率放大器 | `pg_amplifier` | `tools` | `pg_amplifier.js` | 页面级板（原位重画） | `OVR-/amplifier` | 静态数据 · 5 概念 × 2 + 4 条要点 = 14 段原文 · 末级台 + 5 张概念图 · 页尾自测 / 相关主题 |
| 传播 · 频段 | `/bands` | 波段表 | `pg_bands` | `index` | `pg_bands.js` | 页面级板 | `DC-propagation` | 静态数据 |
| 传播 · 频段 | `/bandplan` | 波段规划 | `pg_bandplan` | `index` | `pg_bandplan.js` | 页面级板 | `DC-propagation` | 静态数据 |
| 设备 · 测量 | `/microwave` | 微波通信 | `pg_microwave` | `read` | `pg_microwave.js` | 页面级板（原位重画） | `OVR-/microwave` | 静态数据 · 3 波段 × 3 + 3 概念 × 2 + 3 条要点 = 18 段原文 · 频率尺 / 链路剖面 / 三枚字形 · 页尾自测 3 + 相关 3 |
| 设备 · 测量 | `/mobile` | 车载 / 移动电台 | `pg_mobile` | `read` | `pg_mobile.js` | 页面级板（原位重画） | `OVR-/mobile` | 静态数据 · 4 概念 × 2 + 4 安装 × 2 + 4 条操作 = 20 段原文 · 整车安装图 P1–P4 / C1–C4 · 页尾自测 / 相关主题 |
| 通联 · 活动 | `/operating` | 通联实务 | `pg_operating` | `read` | `pg_operating.js` | 页面级板（原位重建） | `OVR-/operating` | 静态数据 · 4 拍 + 7 字段 + 4 QSL 区块 + 4 + 4 条要点 · 页尾自测 / 相关主题 |
| 通联 · 活动 | `/sat-operation` | 卫星通联操作 | `pg_sat_operation` | `read` | `pg_sat_operation.js` | 页面级板（原位重画） | `OVR-/sat-operation` | 静态数据 · 6 步 × 2 + 5 倒置 × 2 + 4 多普勒 + 4 礼仪 = 30 段原文 · 过境窗 / 镜像条 / 多普勒方向屏 · 页尾自测 0 / 相关 0 |
| 通联 · 活动 | `/china-ham` | 国内业余卫星与 409 MHz 对讲机 | `pg_china_ham` | `read` | `pg_china_ham.js` | 页面级板（原位重画） | `OVR-/china-ham` | 静态数据 · 4 概念 + 6 转发器 × 4 + 6 维 × 2 列 + 4 要点 · 频段归属 / 20 格信道 / 信标 −15 kHz · 页尾自测 0 / 相关 0 / 溯源 0 |
| 通联 · 活动 | `/contest` | 通联竞赛 | `pg_contest` | `log` | `pg_contest.js` | 页面级板（原位重画） | `OVR-/contest` | 静态数据 + 本机月份 / UTC 时钟 · 7 站 + 10 个开赛日 + 5 条要点 · 下一站 / 倒计时 / 赛季轨道 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/cabrillo` | 竞赛日志 Cabrillo | `pg_cabrillo` | `log` | `pg_cabrillo.js` | 页面级板（原位重画） | `OVR-/cabrillo` | 本地存档 + 静态数据 · 4 概念 + 4 要点 + 15 竞赛 · 生成器 4 输入 / 16 行头信息 / 11 列 QSO 行 / CLAIMED-SCORE · 页尾自测 / 相关主题 |
| 通联 · 活动 | `/awards` | DX 奖状 | `pg_awards` | `log` | `pg_awards.js` | 页面级板（原位重画） | `OVR-/awards` | 静态数据 · 7 张 × 4 = 28 段原文（25 唯一）· 4 家机构 / 7 类对象 / 门槛摘词 · 证书墙 + 计数索引 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/iota` | IOTA 海岛通联（空中岛屿） | `pg_iota` | `read` | `pg_iota.js` | 页面级板（原位重画） | `OVR-/iota` | 静态数据 · 5 概念 + 4 要点 · 岛组档案 / 印记 + 1 / 5 / 2 / 4 读数 · 编号 AS–xxx 拆读 + 2 示例 · 两张角色卡 + 奖状条 + 关系链 · 页尾自测 3 + 相关 3（不复制题干） |
| 通联 · 活动 | `/dx` | DX 远距离通信技巧 | `pg_dx` | `read` | `pg_dx.js` | 页面级板（原位重画） | `OVR-/dx` | 静态数据 · 4 概念 × 2 + 4 条要点 = 12 段原文 · 分裂台 A/B 双轨 / DX 窗口条 / 呼叫堆 + 四拍动作 / 边界 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/dxpedition` | DX 远征 | `pg_dxpedition` | `log` | `pg_dxpedition.js` | 页面级板（原位重画） | `OVR-/dxpedition` | 静态数据 · 5 概念 × 2 + 5 要点 = 15 段原文（15 唯一）· D1–D5 档案分区 / 远征条 / 稀有度尺 / 团队矩阵 / 经费来源 / 日志路径 / split 示意 · 页尾自测 3 + 相关 3 / 无溯源 |
| 通联 · 活动 | `/most-wanted` | DXCC 世纪俱乐部 | `pg_most_wanted` | `browse` | `pg_most_wanted.js` | 页面级板（原位重画） | `OVR-/most-wanted` | 实时榜需后端 · 可降级；清单本地 · 30 条 rank / adif + 20 实体 × 3 + 4 概念 + 4 策略 · 两列名次台 / 三档清单 / 搜索 + 手动 ∪ 日志进度 · 页尾自测 3 + 相关 3 / 无溯源 |
| 通联 · 活动 | `/qrp` | QRP 低功率 | `pg_qrp` | `read` | `pg_qrp.js` | 页面级板（原位重建） | `OVR-/qrp` | 静态数据 · 5 概念 × 2 + 4 件设备 × 2 + 4 条要点 = 22 段原文 · 四档功率 / 频点牌 / 装台清单 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/eqsl` | 电子 QSL | `pg_eqsl` | `log` | `pg_eqsl.js` | 页面级板（原位重画） | `OVR-/eqsl` | 静态数据 + 本机台站派生 · 4 服务 / 6 步 / 5 字段 / 5 + 3 条说明 · 填单条 + 链路卡 + 未填全态 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/qsl-card` | QSL 卡片设计速查 | `pg_qsl_card` | `tools` | `pg_qsl_card.js` | 页面级板（原位重画） | `OVR-/qsl-card` | 静态数据 · 4 必备 × 2 + 4 建议 = 12 段原文 · 卡面四区 / 01–08 校样行 / 留白注 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/ardf` | 无线电测向 | `pg_ardf` | `tools` | `pg_ardf.js` | 页面级板（原位重建） | `OVR-/ardf` | 静态数据 + 本地公式 · 4 概念 × 2 + 2 频段 × 2 = 12 段原文 · 4 行 × 4 字段交汇台 + 网格 / 95% 椭圆 / 残差 / 身后告警 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/emcomm` | 应急通信 | `pg_emcomm` | `read` | `pg_emcomm.js` | 页面级板（原位重画） | `OVR-/emcomm` | 静态数据 · 6 概念 + 4 条频率 + 5 条要点 = 25 段原文 · 组织牌 / NTS 报头八段 / 波段板 / 五律 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/winlink` | Winlink 无线邮件 | `pg_winlink` | `read` | `pg_winlink.js` | 页面级板（原位重画） | `OVR-/winlink` | 静态数据 · 6 概念 × 2 + 6 调制 × 3 + 4 要点 = 34 段原文（33 唯一）· 分发单 / 链路四节点 / 介质条 / 调制三组 / ARQ·FEC 图 · 页尾 0 块（未登记自测与相关主题） |
| 通联 · 活动 | `/events` | 活动日历 | `pg_events` | `log` | `pg_events.js` | 页面级板（原位重画） | `OVR-/events` | 静态数据 + 本地倒计时 · 10 场 × 8 字段 + 7 场流星窗口（4 场即将到峰值 / 3 场峰值已过仍在活动）+ 6 个追踪入口 · 未来 12 个月轨道 / 下一场闸门 / 季度账本 / 30 天窗口 / ZHR 条 · 页尾自测 0 + 相关 3 / 无溯源 |
| 通联 · 活动 | `/portable` | SOTA 山顶 / POTA 公园 | `pg_portable` | `read` | `pg_portable.js` | 页面级板（原位重画） | `OVR-/portable` | 静态数据 + 需后端查询 · 3 项目 × 3 + 4 要点 = 13 段原文 · 野外设台图 A1–A3 / L · 查询台 + 4 张结果形态（SOTA 7 / POTA 6 字段 + 本地激活次数）+ 字段表 · 页尾自测 3 + 相关 3 / 无溯源 |
| 通联 · 活动 | `/grid` | 网格定位 | `pg_grid` | `map` | `pg_grid.js` | 页面级板（原位重画） | `OVR-/grid` | 静态数据 · 4 级 × 3 字段 + 3 条说明 = 15 段原文 · 字位板 OM89EW + 扩展 +2 / 10×10 + 24×24 缩放 / 4 行账簿 / 三条读法 · 页尾自测 3 + 相关 4 / 无溯源 |
| 通联 · 活动 | `/callsign` | 呼号知识 | `pg_callsign` | `index` | `pg_callsign.js` | 页面级板（原位重画） | `OVR-/callsign` | 静态数据 + 本机日志 / 台站派生 · 12 项解析 + 5 项 DX 判读 + 4 表 26 行 + 6 规则 + 5 用法 · 解剖条 / 解码台 / 判读台 / 台账 / 分区图 · 页尾自测 0 + 相关 4 / 无溯源 |
| 通联 · 活动 | `/repeater` | 中继台与网关 | `pg_repeater` | `read` | `pg_repeater.js` | 页面级板（原位重画） | `OVR-/repeater` | 静态数据 + 需后端查询 · 4 概念 × 2 + 4 数字中继 × 3 + 3 互联网网关 × 2 = 26 段原文 · 页头数据管线 + 4 项读数 · 原理四形状 / 数字族 4 跳链路 + 4 卡 / 查询台（四步流程 + 6 行 8 列结果 + CHIRP 两开关四类跳过 + 地平线 22.6 km 示意）/ VoIP 3 卡 · 页尾自测 3 + 相关 3 / 无溯源 |
| 通联 · 活动 | `/repeater-build` | 中继台建设 | `pg_repeater_build` | `read` | `pg_repeater_build.js` | 页面级板（原位重画） | `OVR-/repeater-build` | 静态数据 · 5 建设要素 + 4 条维护要点 = 14 段原文 · 台站剖面 / B1–B5 / 铭牌两枚原文数值 / 维护四图 · 页尾自测 3 + 相关 3 |
| 通联 · 活动 | `/logging-software` | 日志与竞赛软件 | `pg_logging_software` | `log` | `pg_logging_software.js` | 页面级板（原位重画） | `OVR-/logging-software` | 静态数据 · 4 款软件 × 3 字段 + 3 条要点 = 15 段原文（10 译键 / 5 专名）· 软件架 4 槽 + 备注摘词 / 3 张要点便条 + 5 个接口词索引 · 页尾自测 3 + 相关 4 / 无溯源 |
| 进阶 · 关于 | `/ui-spec` | Modern UI 设计规范 | `uispec` | `read` | `uispec.js` | 页面级板（原位重画） | `DC-advanced` | 静态数据 · 8 原则 / 10 规格行 / 6 字阶 / 5 动效 / 8 状态 / 45 tokens / 60 图标 / 10 徽记 · 6 族 96 导出 / 10 样张组 · 7 章脊柱与样张台 |
| 进阶 · 关于 | `/organizations` | 国际组织与分区 | `pg_organizations` | `index` | `pg_organizations.js` | 页面级板（原位重画） | `OVR-/organizations` | 静态数据 · 6 组织 × 3 + 3 分区 × 2 = 24 段原文 · 2 组归级 / 01–06 印记 / 关键词 · 40 / 90 一区一格 + 中国条 CQ 23·24 / ITU 42–44 · 页尾自测 3 + 相关 4 / 无溯源 |
| 进阶 · 关于 | `/safety` | 射频安全 | `pg_safety` | `read` | `pg_safety.js` | 页面级板（原位重画） | `OVR-/safety` | 静态数据 · 5 概念 × 2 + 4 限值 × 2 + 3 距离 × 2 + 8 操作 + 4 架设 = 36 段原文（36 唯一）· 曝露分区图 / 12 V/m ⇌ 0.4 W/m² / SAR 0–2 W/kg 标尺 / 5×·约 7×·25× 口径警示 / 平均时间条 · 页尾自测 3 + 相关 3 / 无溯源 |
| 进阶 · 关于 | `/grounding` | 接地与防雷 | `pg_grounding` | `read` | `pg_grounding.js` | 页面级板（原位重画） | `OVR-/grounding` | 静态数据 · 5 类型 × 2 + 4 做法 × 2 + 3 器件 × 2 + 5 要点 = 29 段原文（29 唯一）· 接地网总图 / 接地棒 7 项规格 / 拓扑对照 / 进户链 3 条 · 页尾自测 3 + 相关 3 / 无溯源 |
| 进阶 · 关于 | `/rfi` | 射频干扰排查 | `pg_rfi` | `read` | `pg_rfi.js` | 页面级板（原位重画） | `OVR-/rfi` | 静态数据 · 6 干扰源 × 2 + 8 手段 × 2 + 6 要点 = 34 段原文（34 唯一）· 3 / 2 / 1 方向读数 / 4 受扰端 + 2 噪声源 / M1 判断门 + 4 站 7 件 / S5 三格磁材条 · 页尾自测 3 + 相关 3 / 无溯源 |
| 进阶 · 关于 | `/noise` | 接收环境与噪声 | `pg_noise` | `read` | `pg_noise.js` | 页面级板（原位重画） | `OVR-/noise` | 静态数据 · 6 概念 × 2 + 5 类 × 3 + 6 要点 = 33 段原文 · 噪声表头 / 来源剖面 / 降噪路径 · 页尾无外壳块 |
| 进阶 · 关于 | `/beginner` | 新手入门 | `pg_beginner` | `read` | `pg_beginner.js` | 页面级板（原位重画） | `OVR-/beginner` | 静态数据 · 6 步 × 2 + 4 类 × 3 + 4 条要点 = 28 段原文（27 唯一）· 六阶段启动卡 / 轨道 / 四机型架 + 频段覆盖 / 三拍通话 + 守听锁 · 页尾自测 3 + 相关 3 / 无溯源 |
| 进阶 · 关于 | `/learning-path` | 学习路径 | `pg_learning_path` | `read` | `pg_learning_path.js` | 页面级板（原位重画） | `OVR-/learning-path` | 静态数据 + 本地错题本 · 5 阶段 × 2 + 3 级别 × 3 + 15 专题 + 3 建议 = 37 段正文 · 16 条前置 / L0–L3 2·5·5·3 / 18 个前置标签 · 错题回推空态 / 示例 3.4.3 两态 · 页尾自测 0 + 相关 0 / 无溯源 |
| 进阶 · 关于 | `/learning-resources` | 学习资源 | `pg_learning_resources` | `read` | `pg_learning_resources.js` | 页面级板（原位重画） | `OVR-/learning-resources` | 静态数据 · 3 视频来源 × 3 + 4 文档 × 3 + 3 建议 = 24 段原文（24 译键）· 取用顺序三站 / 连续编号 01–10 / 类型色轨 / 索引边界不代管·不评分·不重复 · 页尾自测 0 + 相关 0 / 无溯源 |
| 进阶 · 关于 | `/swl` | SWL 短波监听 | `pg_swl` | `read` | `pg_swl.js` | 页面级板（原位重画） | `OVR-/swl` | 静态数据 · 6 类目标 × 3 + 9 段米波段 × 2 + 5 条要点 = 41 段原文（41 唯一）· A/B/C 接收方式分组 / 低中高段 / 米波段鼓 / 开机四步 + 发射红线 · 页尾自测 3 + 相关 3 / 无溯源 |
| 站点直链 | `/license.html` | 许可与对应源码 | `pg_license_html` | `read` | `pg_license_html.js` | 页面级板（原位重画） | `OVR-/license.html` | 编译期静态文案 · 本地可得；无 API / 题库 / 日志 / 存储，不展示在线状态与调用量 |
| 进阶 · 关于 | `/license` | 执照申办 | `pg_license` | `read` | `pg_license.js` | 页面级板（原位重画） | `OVR-/license` | 静态数据 + 本地写入 · 4 步 + 6 组 23 项核对清单（19 条号 / 6 工具 / 2 类人群）+ 3 类权限 + 5 条须知 + 到期提醒（发照日期 + 5 年）+ 23 格米尺 / 组索引 · 页尾自测 3 + 相关 3 / 无溯源 |
| 进阶 · 关于 | `/spectrum-admin` | 频谱管理 | `pg_spectrum_admin` | `tools` | `pg_spectrum_admin.js` | 页面级板（原位重画） | `OVR-/spectrum-admin` | 静态数据 · 8 步查处 + 5 条 RR 结构 + 5 条共用 + 5 步许可与指配 = 46 段原文 · 条款索引 12 条 / 14 处（原文摘出）· A/B/C 三阶段与双通道（呈现派生）· 页尾自测 0 + 相关 4 + 溯源 2 |
| 备考速查 | `/radio-law` | 法规原文库 | `pg_radio_law` | `index` | `pg_radio_law.js` | 页面级板 | `DC-reference` | 静态数据 |
| 进阶 · 关于 | `/regulations` | 法规与管理 | `pg_regulations` | `read` | `pg_regulations.js` | 页面级板（原位重画） | `OVR-/regulations` | 静态数据 · 3 类操作证 × 2 + 6 条管理要点 × 2 + 4 条合规要点 = 22 段原文 · 许可闸门 / 关键差异 / 3 阶段分组 / 2 字标签（呈现派生）· 页尾自测 3 + 相关 3 + 溯源 1 |
| 进阶 · 关于 | `/history` | 业余无线电历史 | `pg_history` | `read` | `pg_history.js` | 页面级板（原位重画） | `OVR-/history` | 静态数据 · 8 条 × 2 = 16 段原文（16 唯一）· 4 段时代（3/2/2/1）/ 6 项专名名录（人物 2 / 组织 2 / 系统与技术 2）/ 1888→1990s– 跨度卡（等距分段）· 页尾自测 3 + 相关 3 / 无溯源 |
| 进阶 · 关于 | `/remote` | 远程电台 | `pg_remote` | `read` | `pg_remote.js` | 页面级板（原位重画） | `OVR-/remote` | 静态数据 · 3 概念 × 2 + 4 条要点 = 10 段原文（10 译键）· 链路铭牌 / CAT·音频流双车道 / C1–C3 动机·机制·方案 / S1 通栏 + S2–S4 · 页尾自测 3 + 相关 4 / 无溯源 |
| 进阶 · 关于 | `/open-source` | 开源项目与 DIY | `pg_open_source` | `read` | `pg_open_source.js` | 页面级板（原位重画） | `OVR-/open-source` | 静态数据 · 24 个项目（名称 + 说明）+ 6 类用途 + 12 条教程（名称 + 说明）= 78 段原文（54 译键 / 24 专名）· 六层外链货架 P01–P24 + 来源域名 / 十二张站内工位单 D01–D12 + SITE 路由 · 页尾自测 0（未登记）+ 相关 4 / 无溯源 |
| 进阶 · 关于 | `/community` | 火腿社区 | `pg_community` | `read` | `pg_community.js` | 页面级板（原位重画） | `OVR-/community` | 静态数据 · 7 条外链 × 4 字段 + 3 类 + 相关 4 / 自测 0 · 社区配线盘 7 OUT · 3 CH / 3 个频道牌 / 7 条连续编号出口行（名称 / 简介 / 域名 / 外链）/ 页尾自测 0 + 相关 4 / 无溯源 |
| 进阶 · 关于 | `/diy-projects` | DIY 实战项目 | `pg_diy_projects` | `read` | `pg_diy_projects.js` | 页面级板（原位重画） | `OVR-/diy-projects` | 静态数据 + 本机进度 · 6 项目 × 11 字段 + 24 行 BOM + 6 条资料 + 12 道验收 + 17 个坑 + 5 步流程 + 4 条安全 = 115 段原文（108 唯一）· 380px 工位目录 / 4 项读数 / 4 轴筛选与计数 / 6 张 W01–W06 工单（BOM 勾选 + SITE·EXT 资料 + TESTS + PITFALLS + COMPLETE）/ 五站流程 / 四道安全红线 · 页尾自测 0 + 相关 0 + 无溯源 |
| 进阶 · 关于 | `/developers` | 开放 API | `pg_developers` | `read` | `pg_developers.js` | 页面级板（原位重画） | `OVR-/developers` | 静态契约 · 12 端点 × 5 字段 + 28 参数 × 4 字段 + 4 错误码 + 6 约定 + 4 说明 = 49 段原文（48 译键 / 1 枚举串不译）· 端口索引 5 行 / 配额 30 / 600 / 3600 / 端口卡 E01–E12 · 页尾自测 0 + 相关 4 / 无溯源 |
| 计算 · 解码 | `/tools` | 小工具 | `tools` | `tools` | `tools.js` | 页面级板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/nec` | 天线矩量法求解 | `nec` | `tools` | `nec.js` | 页面级板 | `DC-toolCalc` | 本地计算 · 本地存档 |
| 计算 · 解码 | `/waveform-lab` | 波形实验室 | `toolworkbench` | `lab` | `toolworkbench.js` | 页面级板（原位重画） | `DC-本地公式` | 4 台位 · 8 图 · 5 调制 / 3 星座 / 4 类型 / 5 阶 / 4 原型 · 72 + 4 文案 · 页尾自测 0 + 相关 0 + 无溯源 |
| 计算 · 解码 | `/smith` | 史密斯圆图与匹配 | `smith` | `tools` | `smith.js` | 页面级板（原位重画） | `OVR-/smith` | 本地计算 · 负载 Z / Γ / SWR / RL + 拓扑 / 元件 / 频率 + 自动解 / 清零 + 匹配结果 + SWR≤2 带宽 · 圆图 / 轨迹 / 带宽窗为呈现派生 · 4 个相关工具 + 页尾 0 块 |
| 计算 · 解码 | `/compliance` | 频率功率合规 | `pg_compliance` | `tools` | `pg_compliance.js` | 页面级板（原位重画） | `OVR-/compliance` | 本地判定 · 3 类 × 频率 → 4 种结论 · 12 条 `radio.compliance-*` · 页尾自测 0 + 相关 0 / 无溯源 / 搜索 1 |
| 计算 · 解码 | `/apt-decoder` | APT 云图解码 | `pg_apt_decoder` | `lab` | `pg_apt_decoder.js` | 页面级板（原位重画） | `OVR-/apt-decoder` | 本机文件 + Web Worker · 1 个 WAV（≤ 96 MiB，单文件）· 0 用户参数（2400 Hz / 4160 字/s / 2 行/s / 909 px）· 5 状态 · 灰度 A/B + 假彩色（IR 增强）· 逐通道 PNG · 3 页面 + 5 解码器 + 4 会话回执 + canvas 出图失败 · 页尾自测 3 + 相关 3 / 无溯源 |
| 计算 · 解码 | `/sstv-decode` | SSTV 解码器 | `pg_sstv_decode` | `lab` | `pg_sstv_decode.js` | 页面级板（原位重画） | `OVR-/sstv-decode` | 本机文件 + Worker · VIS 自动识别 7 模式（2 已验证 + 5 按规格）· 1 个 WAV（≤ 32 MiB）· 7 状态 · 1× 帧 + 模式 / VIS / 帧 / 录音读数 · 3 页面 + 6 解码 + 4 会话回执 · 页尾 0 块 |
| 计算 · 解码 | `/wspr-decode` | WSPR 解码器 | `pg_wspr_decode` | `lab` | `pg_wspr_decode.js` | 页面级板（原位重画） | `OVR-/wspr-decode` | 本机文件 + Web Worker · 1 个 WAV（≤ 32 MiB）· 1 个基准频率（默认 1500 Hz / 窗口 1400–1600 Hz）· 5 状态 + 取消 · 单条消息（callsign / locator / power / text）· 110.592 s / 162 符号 / 4-FSK / 1.4648 Hz · 19 档功率 0–60 dBm · 9 类 13 条回执 · 页尾 0 块 |
| 计算 · 解码 | `/signal-id` | 信号听辨 | `pg_signal_id` | `lab` | `pg_signal_id.js` | 页面级板（原位重画） | `OVR-/signal-id` | 静态数据 · 19 条模式 × 5 字段 + 6 听感 + 5 节奏 + 4 带宽档 + 3 组单选 + 19 个页面入口（17 唯一）· 三段收窄台 / 读出台 / 19 条刻度 / 候选卡 / 空态 · 页尾自测 0 + 相关 0 / 无溯源 |
| 计算 · 解码 | `/sdr-waterfall` | SDR 瀑布图 | `lab` | `lab` | `lab.js` | 页面级板（原位重画） | `OVR-/sdr-waterfall` | 麦克风实时频谱 / 瀑布 · 增益 / 录音 · 噪声本底 · WAV 离线分析 · 6 态 · 页尾 0 块 |
| 计算 · 解码 | `/psk-decode` | PSK31 解码 | `pg_psk_decode` | `lab` | `pg_psk_decode.js` | 页面级板（原位重画） | `OVR-/psk-decode` | 本机文件 · 主线程（无 Worker / 取消 / 超时）· 1 个载波频率（默认 1000 Hz）+ 4 项固定协议（差分 BPSK / 31.25 Bd / Varicode / 8 kHz）· 4 状态 · 单字段 text · 3 类回执 · 页尾自测 0 + 相关 3 + 溯源 0 |
| 训练 · 辅助 | `/photo-processor` | 照片处理 | `pg_photo_processor` | `practice` | `pg_photo_processor.js` | 页面级板（原位重画） | `OVR-/photo-processor` | 本地交互 · 图片只在设备内解码与编码；无后端请求、无存储写入 |
| 日志 · 竞赛 | `/log` | 通联日志 | `log` | `log` | `log.js` | 页面级板 | `API-/log` | 需后端 · 可降级 |
| 日志 · 竞赛 | `/qsl-labels` | QSL 标签打印 | `pg_qsl_labels` | `log` | `pg_qsl_labels.js` | 页面级板（原位重画） | `OVR-/qsl-labels` | 本地存档 · 5 种版式 / 按呼号合并 + 拆张 / 跳过前 N 张 / 分页 + 空位 / 寄出方式 + 标记已寄出 / 打印 100% · 页尾 0 块 |
| 日志 · 竞赛 | `/qsl-designer` | QSL 卡片设计 | `pg_qsl_designer` | `log` | `pg_qsl_designer.js` | 页面级板 | `DC-toolLog` | 本地存档 |
| 日志 · 竞赛 | `/contest-log` | 竞赛录入 | `aux` | `log` | `aux.js` | 页面级板（原位重画） | `OVR-/contest-log` | 本地存档 · 场次 / 快速录入 / 查重 / SCP / 本场记录 / 导入回执 / 配速 / 赛后分析；产品页未改 |
| 日志 · 竞赛 | `/contest-calendar` | 竞赛日历 | `pg_contest_calendar` | `log` | `pg_contest_calendar.js` | 页面级板（原位重画） | `OVR-/contest-calendar` | 静态赛历 + 本地提醒；18 站 / 14 模板 / 2 要点 / 页尾 0 |
| 日志 · 竞赛 | `/stats` | 通联统计 | `pg_stats` | `log` | `pg_stats.js` | 页面级板（原位重画） | `OVR-/stats` | 本地存档 · 读数带 4 项 / 01 DXCC 100 格 + 分波段 + QSL + 其他奖状 7 项 / 02 缺口册 367px 滚动视窗 6 洲 / 03 分布三列 / 04 月度 12 柱 / 05 时段 × 波段蓝热力 / 06 日历 26 周绿热力 / 空态 3 格 · 页尾 0 块 |
| 实时数据 | `/dashboard` | 实时仪表盘 | `dashboard` | `board` | `dashboard.js` | 页面级板 | `OVR-/dashboard` | 需后端 · 可降级 |
| 实时数据 | `/dx-spots` | DX 实时热点 | `pg_dx_spots` | `board` | `pg_dx_spots.js` | 页面级板（原位重画） | `OVR-/dx-spots` | 一次 `/api/spots`（≤50 条 · 60s 缓存）· 11 波段 / 5 模式筛选 · 日志需要度 · 6 m 八方位 · 提醒 3 类 / 60s 条件轮询 · 点呼号记日志 · 加载 / 失败 / 空 / 筛选空 · 页尾 0 块 |
| 实时数据 | `/psk-reporter` | PSK Reporter | `pg_psk_reporter` | `board` | `pg_psk_reporter.js` | 页面级板（原位重画） | `API-/psk-reporter` | 查询 1 呼号 · 5 态（4 张非结果卡 + 报告） · 8 扇区覆盖 / 24 小时 / 去重地图 / ≤100 行台账 · 页尾自测 0 + 相关 3 · 需后端 · 可降级 |
| 实时数据 | `/rbn` | RBN 信标网络 | `pg_rbn` | `board` | `pg_rbn.js` | 页面级板（原位重画） | `OVR-/rbn` | 需后端 · 可降级 · 呼号查询 + 4 s 监听窗 + 8 扇区粗方位 + 6 字段报告 + 8 态 · 页尾无外壳块 |
| 实时数据 | `/solar` | 太阳活动 | `pg_solar` | `board` | `pg_solar.js` | 页面级板（原位重画） | `OVR-/solar` | 四路接口（`/api/solar` · `/api/xray` · `/api/alerts` · `/api/kp-forecast`）· 4 读数 + 传播结论 · 8 时段 × ≤4 日 Kp · ≤ 10 条警报（140 字截断）· 4 组 × 昼 / 夜波段条件 · 近 6 小时 X 射线 · 近 12 个月 SFI · 5 指数 / 4 档分级 / 3 条周期要点 · 页尾自测 0 + 相关 0 · 需后端 · 四路各自降级 |
| 地图 · 卫星 | `/grid-map` | 网格地图 | `pg_grid_map` | `map` | `pg_grid_map.js` | 页面级板 | `API-/grid-map` | 需后端 · 可降级 |
| 地图 · 卫星 | `/grayline` | 灰线地图 | `map` | `map` | `map.js` | 页面级板 | `OVR-/grayline` | 纯计算 · 无业务读数 |
| 地图 · 卫星 | `/dxcc-map` | DXCC 世界地图 | `choro` | `map` | `choro.js` | 页面级板 | `DC-toolMap` | 本地 + 静态几何 |
| 地图 · 卫星 | `/portable-map` | SOTA / POTA 地图 | `pg_portable_map` | `map` | `pg_portable_map.js` | 页面级板（原位重画） | `API-/portable-map` | 需后端 · 可降级；本地日志随时可得，坐标逐编号查询，单个失败不阻塞后续 |
| 地图 · 卫星 | `/satellites` | 业余卫星 | `satpass` | `map` | `satpass.js` | 页面级板 | `API-/satellites` | 需后端 · 可降级 |
| 地图 · 卫星 | `/sdr-map` | 在线 SDR 接收站 | `pg_sdr_map` | `map` | `pg_sdr_map.js` | 页面级板 | `OVR-/sdr-map` | 静态数据 · 无在线状态 |
| 训练 · 辅助 | `/callsign-copy` | 呼号抄收 | `pg_callsign_copy` | `index` | `pg_callsign_copy.js` | 页面级板（原位重画） | `OVR-/callsign-copy` | 本地交互 · 编译期静态表 + 浏览器语音 / Web Audio；计数只在内存，刷新清零 |
| 训练 · 辅助 | `/voice-qso` | 话音通联 | `voiceqso` | `practice` | `voiceqso.js` | 页面级板 | `OVR-/voice-qso` | 本地交互 · 权限与录音待触发 |
| 训练 · 辅助 | `/countdown` | 倒计时 | `pg_countdown` | `practice` | `pg_countdown.js` | 页面级板 | `OVR-/countdown` | 本地条目 · 默认可为空 |
| 训练 · 辅助 | `/notifications` | 通知中心 | `pg_notifications` | `board` | `pg_notifications.js` | 页面级板（原位重画） | `OVR-/notifications` | 本地设置 · 权限 / 推送需浏览器与后端 |
| 训练 · 辅助 | `/print` | 打印版 | `pg_print` | `read` | `pg_print.js` | 页面级板（原位重画） | `OVR-/print` | 本地题库 + 本机集合 · 可为空；题库 JSON 按需加载 |
| 站点直链 | `/` | 首页 | `home` | `landing` | `home.js` | 页面级板 | `API-/` | 需后端 · 可降级 |
| 站点直链 | `/achievements` | 成就墙 | `achievements` | `board` | `achievements.js` | 页面级板 | `DC-direct` | 本地数据 |
| 站点直链 | `/backup` | 数据备份 | `pg_backup` | `board` | `pg_backup.js` | 页面级板（原位重画） | `OVR-/backup` | 本地数据 · 同步可选 |
| 学习数据 | `/report` | 学习报告 | `pg_report` | `board` | `pg_report.js` | 页面级板 | `OVR-/report` | 本地存档 · 无需联网 |

## 7. 验收

验收口径引用 `s9-console-design-spec.md §9`。本节只列与设计板覆盖相关的项，不声称以下命令已经跑过。

| 项 | 验收口径 |
| --- | --- |
| `node --check` | `s9/src/` 下每个 JS 文件（含 159 个 `pg_*.js`）逐个语法通过 |
| §9 一键自检 | 17 个 `<link>` / 327 个 `<script src>` 都存在、`pg_*.js` 恰好 159 个、`S9.ROUTES` 与 `registry.rs` 逐条一致 |
| 浏览器全板渲染 | 197 张板（186 页面级 + 12 规格 / 组件板，张数以运行时为准）都渲染出非空 `.s9-page`，控制台 `0 errors` / `0 pageerror`，打印页数等于板数 |
| 三档移动零溢出 | 360 / 390 / 479px 三档 × 197 张板无横向溢出；顶栏「更多」在每板恰好一份 |
| 数据契约覆盖 | `S9.routeDataContract(path, key)` 对 `S9.ROUTES` 的 186 条逐条返回非空来源 / 可得状态 / 空态策略，每板渲染「数据契约 / DATA CONTRACT」面板；§6 每行都有非空 `数据契约` ID 与 `可得状态` |
| 数据契约对账 | `S9.ROUTE_API_SOURCES` 的 15 条 API 路径均在 `S9.ROUTES` 中；`S9.ROUTE_DATA_OVERRIDES`、`S9.KEY_DATA_SOURCES` 的路径 / key 与 §4.1 摘要表逐条一致 |
| 生成板零虚构读数 | 生成板内不得出现 `seed` / `pct` / `F.stat(String` / `F.bars` / `F.scope` / 具体 dBm / 具体呼号等业务读数；读数必须有来源、可得状态与空态策略，无来源时是空态 `—` / `待补数据` / `待录入` 或可见「示意样本 · 非业务读数」 |
| `readme-check` | `docs/` 每份文档都在索引里有一行、章节引用可解析 |
| `check-structure` | 文档内链与 `docs/…md §N` 引用可解析，一文件一组件等结构门禁通过 |
| `cargo make check` | 提交前门禁整体通过 |

> 新增的三项是 `node --check` 静态检查与浏览器实测时的**断言口径**（与 `s9-console-design-spec.md §9` 一键脚本一致），
> 用于对照源码逐条核验；本文不声称这些命令已经跑过。
