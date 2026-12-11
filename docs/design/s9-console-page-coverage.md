# S9 CONSOLE 页面覆盖矩阵（47 张页面级板 + 139 张路由骨架板 · 数据支持契约）

> 口径：**`S9.ROUTES` 里的 186 条注册表路由，每条都要有一个板文件**；其中 47 条是**页面级板**（28 条主路径 + 19 条提升的 `pg_*`，逐页功能与版式），
> 其余 139 条是**路由骨架板**（只表达路径归属、族级版式与数据契约，不表达页面专属功能）。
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
| `S9.pages` 总数 | 共 198 张 = 47 张页面级板 + 139 张路由骨架板 + 12 张规格 / 组件板 |
| 页面级设计 | 47 张：28 张主路径板 + 19 张由 `pg_*` 提升的页面级板（§6「页面级板」行） |
| 路由骨架 | 139 张 `pg_*` 板：只表达路径归属、族级版式与数据契约，不表达页面专属功能（§6「骨架板」行） |
| 落板口径 | `MORE_GROUPS` 第 4 列（历史代表板）只用于目录展示的兼容读取，**不再参与落板** |
| 物理结构 | 16 个 CSS + 325 个 JS + 341 个物理文件（以最终结构为准） |
| 数据支持 | 186/186 由运行时契约 `S9.routeDataContract(path, key)` 解析数据来源、可得状态与空态策略；无来源读数一律空态或明确「示意样本 · 非业务读数」，不得用路径哈希 / 默认值补数 |

## 2. 判定规则（可复核）

1. **一页一路一文件一 `S9.B.<id>`**：每条注册表路由对应一个板文件、一个板 ID、一个 `pages/<id>.js`；
   47 条是页面级板（28 条主路径 + 19 条提升的 `pg_*`），139 条是路由骨架板。板 ID 唯一、路径唯一、文件唯一，不允许用共享代表板或按分组回退充当覆盖。
2. **47 张页面级板 + 139 张 `pg_*` 骨架板**：28 条主路径沿用 `ROUTE_BOARD_OVERRIDES` 的既有 ID 与
   `core.js` 里 `S9.pages` 的 `sig`；19 条由 `PROMOTED_PAGE_BOARDS` 提升为页面级；其余 139 条由
   `routePageSlug(path)` 生成 `pg_*` ID，签名取 `S9.ROUTE_ARCHETYPES[key].sig`。
3. **12 张规格 / 组件板不算路由覆盖**：`spec` `command` `mobile` `kitall` `kitbase` `kitlayout` `navmenu`
   `kitpick` `kitdisplay` `kitsurface` `components` `motion` 是设计板专用（无真实路径），只作规格 / 组件契约，不进 §6 矩阵。
4. **签名只取 `S9.ROUTE_ARCHETYPES`**：18 个功能族的 `sig` 是生成板的签名唯一来源，不新增产品 `PageSignature`。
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
| 页面级板 | 47 | 28 条主路径（`ROUTE_BOARD_OVERRIDES`）+ 19 条提升的 `pg_*`（`PROMOTED_PAGE_BOARDS`） |
| `pg_*` 路由骨架板 | 139 | `S9.ROUTES` 去掉 47 条页面级后，由 `routePageSlug(path)` 生成 ID |
| 规格 / 组件板 | 12 | 无真实路径的既有板（`MASTER / SPEC`、`KIT / …`、`MOTION / …` 等） |
| 合计 | 198 | `S9.pages.length` |

198 张里 186 张承接注册表路由（47 张页面级 + 139 张骨架），12 张规格 / 组件板不算路由覆盖。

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

本节是**摘要**；唯一运行时事实源是 `docs/design/s9/src/core.js` 的 `S9.routeDataContract(path, key)`：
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
| `/muf` | `/api/solar` · `/api/voacap` |
| `/most-wanted` | `/api/most-wanted` |
| `/portable` | `/api/sota` · `/api/pota` |
| `/callsign` | `/api/callsign` · `/api/solar` |
| `/repeater` | `/api/repeaters` |
| `/log` | `/api/callsign` · `/api/geocode` |
| `/dashboard` | `/api/solar` · `/api/alerts` · `/api/spots` · `/api/most-wanted` · `/api/iss` |
| `/dx-spots` | `/api/spots` |
| `/psk-reporter` | `/api/psk-reporter` |
| `/rbn` | `/api/rbn` |
| `/solar` | `/api/solar` · `/api/xray` · `/api/alerts` · `/api/kp-forecast` |
| `/grid-map` | `/api/geocode` |
| `/portable-map` | `/api/sota` · `/api/pota` |
| `/satellites` | `/api/passes` · `/api/sat-track` · `/api/iss` |
| `/` | `/api/solar` |

**逐页例外路径 → 例外说明**（下表按 `core.js` 的 `S9.ROUTE_DATA_OVERRIDES` 逐条登记；这些路由没有预置业务读数，
或数据形态与同族默认版式不同）：

| 路径 | 例外说明 |
| --- | --- |
| `/exam-schedule` | `ham_web_core::exam_schedule` 静态渠道清单；本站不存考试日期，不展示日期 / 倒计时，只给查询渠道（静态说明 · 无日期数据） |
| `/developers` | `ham_web_core::api_v1` 接口清单与 `/api/v1/openapi.json` 链接；纯静态文档，不展示接口在线状态 / 调用量 |
| `/license.html` | postbuild 生成的静态许可页；不使用题库 / 日志 / API 数据，不展示统计 / 状态读数 |
| `/photo-processor` | 用户上传图片 + Canvas 2D 本地处理；结果由用户动作生成，不预置图片数据（待录入） |
| `/callsign-copy` | PHONETIC 静态表 + 交互生成随机呼号 + morse-runner 本地统计；不预置通联对象，统计可为空 |
| `/voice-qso` | voice_qso 剧本 + MediaRecorder 本机录音 + station-info；录音不上传 / 不识别，不预置评分，权限与录音待用户触发 |
| `/countdown` | countdowns + 浏览器 Notification；条目来自用户录入，不预置日期或剩余时间 |
| `/notifications` | dx-alerts / sat-watch / countdowns + `/api/push/*`；本地设置 + 推送需后端与浏览器权限，不预置在线状态 |
| `/print` | `public/questions/*.json` · mistake-book · bookmarks；打印条目由题库与本地集合生成，不预写条数 |
| `/daily-challenge` | `public/questions/*.json` · `data::load_bank` · localStorage `daily-challenge`；今日 10 题、答题进度、成绩与连击由本地题库 / 存档派生；90 天历史只存不画，不新增历史列表 |
| `/sdr-map` | SDR_SITES / SDR_DIRECTORIES / SDR_MAP_TIPS 静态表；编译期常量，不展示在线接收机状态 / 频谱读数 |
| `/contest-calendar` | CONTEST_CALENDAR 静态赛历 + countdowns；不预置报名或成绩数据，无本地提醒时只显示赛历 |
| `/grayline` | 当前时间 + 太阳直射点 / 晨昏圈几何纯计算；不是采集数据，不展示空间读数 / 历史趋势 |
| `/sdr-waterfall` | getUserMedia / AudioContext / WAV 导入 + noise-floor-samples；只做相对比较，产品明确不给 dBm 绝对读数 |
| `/battle` | 题库 + rpg-stars + rpg-bestiary + ExplanationIndex；闯关读数来自题库与本地存档，不预置分数或进度 |
| `/backup` | 全部 localStorage key + IndexedDB + 可选 `/api/account/*` 远端同步；导出与同步是用户动作产物，不预写字节数 / 云端状态 |
| `/mistake-topics` | mistake-book（DomainAgg / TopicAgg）+ study-stats（累计正确率）+ crates/core 分类树（名称）；只读本地错题本与学习统计，不读 card-review / bookmarks，不写存储 |
| `/weekly` | study-daily（14 天趋势 / 7 天作答、新题、时长）+ study-stats（weakest(5)）+ mistake-book（当前错题）+ exam-history（最近 5 次常规卷）；只读本地四个 key，分享卡片由本地 canvas 生成，不请求后端 |
| `/report` | study-stats（累计作答 / 正确率）+ daily-checkin（每日一题打卡 streak）+ mistake-book（当前错题）+ bookmarks + achievements-unlocked + logbook / log-stats-scope（QSO / DXCC 与统计口径）；只读本地存档，导出卡片由本地 canvas 生成，不请求后端 |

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
参数态只是在该板内多列几种读数与状态。以下 5 组参数态沿用旧清单，落点改为各自的板。

| 所属板 | 参数 | 需覆盖的状态 |
| --- | --- | --- |
| `practice` | `version` `bank=A/B/C` `multi=1` | 题库版本切换、只练多选开关、波段键与题量读数 |
| `exam` | `version` `bank` `mode=weak` | 薄弱项组卷、A/B/C 配额（40/60/90 题；及格线 30/45/70）、倒计时与答题卡 |
| `quest` / `map` | `version` `bank` | 站点开通态、剩余电量格、按题 Bank 切换 |
| `browse` | `bank` `q` | 分类筛选、题内搜索跳题 |
| `pg_flashcards`（`/flashcards` 已有板） | `version` `bank` `multi=1` `q` `自评三态` | 题库版本、波段键、只练多选、题内搜索、闪卡「忘了 / 模糊 / 记得」翻面与间隔重算 |

> `/flashcards` 已有板 `pg_flashcards`（见 §6），不再并入 `practice` 板参数态；
> 自评三态写在该板自己的状态矩阵里。参数态不减少板文件数量。

## 6. 186 条逐项对照

> 顺序与 `S9.ROUTES` 完全一致，路径去重 186 条。分组取 `MORE_GROUP_MAP[key].label`；
> 28 条主路径用 `ROUTE_BOARD_OVERRIDES` 的既有 ID 与 `core.js` 的 `S9.pages` 既有 `sig`；
> 19 条由 `PROMOTED_PAGE_BOARDS` 把 `pg_*` 提升为页面级；其余 139 条用 `routePageSlug(path)` 生成 `pg_*` ID、用 `S9.ROUTE_ARCHETYPES[key].sig` 取签名。
> 板文件名 = `<id>.js`，落在 `docs/design/s9/src/pages/`。每一行都是一个板文件：47 条是页面级板，139 条是路由骨架板；都不靠族级矩阵或分组回退得出结论。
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
| 练题 | `/flashcards` | 闪卡刷题 | `pg_flashcards` | `practice` | `pg_flashcards.js` | 骨架板 | `DC-examPractice` | 本地数据 |
| 练题 | `/listen` | 听题模式 | `pg_listen` | `practice` | `pg_listen.js` | 骨架板 | `DC-examPractice` | 本地数据 |
| 复习 | `/cards` | 知识卡片 | `review` | `practice` | `review.js` | 页面级板 | `DC-examReview` | 本地数据 |
| 复习 | `/mistakes` | 错题集 | `mistakes` | `browse` | `mistakes.js` | 页面级板 | `DC-examReview` | 本地数据 |
| 复习 | `/mistake-topics` | 易错知识点 | `pg_mistake_topics` | `practice` | `pg_mistake_topics.js` | 页面级板 | `OVR-/mistake-topics` | 本地数据 |
| 复习 | `/bookmarks` | 收藏集 | `pg_bookmarks` | `practice` | `pg_bookmarks.js` | 页面级板 | `DC-examReview` | 本地数据 |
| 学习数据 | `/weekly` | 学习周报 | `pg_weekly` | `board` | `pg_weekly.js` | 页面级板 | `OVR-/weekly` | 本地存档 |
| 学习数据 | `/progress` | 学习进度 | `progress` | `board` | `progress.js` | 页面级板 | `DC-examData` | 本地或需后端 |
| 学习数据 | `/study-calendar` | 备考日历 | `pg_study_calendar` | `board` | `pg_study_calendar.js` | 骨架板 | `DC-examData` | 本地或需后端 |
| 学习数据 | `/exam-schedule` | 考试日程 | `pg_exam_schedule` | `board` | `pg_exam_schedule.js` | 骨架板 | `OVR-/exam-schedule` | 静态说明 · 无日期数据 |
| 模拟考 | `/exam-review` | 考后复盘 | `pg_exam_review` | `exam` | `pg_exam_review.js` | 页面级板 | `OVR-/exam-review` | 本地数据 |
| 备考速查 | `/reference` | 考试速查 | `reference` | `read` | `reference.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/cheat-sheet` | 考点速查手册 | `pg_cheat_sheet` | `index` | `pg_cheat_sheet.js` | 骨架板 | `DC-reference` | 静态数据 |
| 备考速查 | `/confusables` | 易混淆辨析 | `pg_confusables` | `index` | `pg_confusables.js` | 骨架板 | `DC-reference` | 静态数据 |
| 备考速查 | `/formulas` | 公式速查 | `indexref` | `index` | `indexref.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/prefixes` | 呼号前缀 | `pg_prefixes` | `index` | `pg_prefixes.js` | 骨架板 | `DC-reference` | 静态数据 |
| 备考速查 | `/glossary` | 术语表 | `pg_glossary` | `index` | `pg_glossary.js` | 骨架板 | `DC-reference` | 静态数据 |
| 备考速查 | `/q-code` | 简语 | `pg_q_code` | `index` | `pg_q_code.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/phonetic` | 字母解释法 | `pg_phonetic` | `index` | `pg_phonetic.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/rst` | RST 信号报告 | `pg_rst` | `index` | `pg_rst.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/morse` | 莫尔斯电码 | `morse` | `practice` | `morse.js` | 页面级板 | `DC-reference` | 静态数据 |
| 备考速查 | `/cw-operating` | CW 操作（等幅波） | `pg_cw_operating` | `index` | `pg_cw_operating.js` | 骨架板 | `DC-reference` | 静态数据 |
| 备考速查 | `/exam-comparison` | 多国题库对照 | `pg_exam_comparison` | `index` | `pg_exam_comparison.js` | 骨架板 | `DC-reference` | 静态数据 |
| 备考速查 | `/license-classes` | 操作证权限 | `pg_license_classes` | `index` | `pg_license_classes.js` | 骨架板 | `DC-reference` | 静态数据 |
| 模式 · 数字 | `/analog-modes` | 模拟模式 | `pg_analog_modes` | `read` | `pg_analog_modes.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/atv` | 业余电视 | `pg_atv` | `read` | `pg_atv.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/modern-digital-modes` | 现代数字模式 | `pg_modern_digital_modes` | `read` | `pg_modern_digital_modes.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/modes` | 数字模式 | `knowledge` | `read` | `knowledge.js` | 页面级板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/modulation` | 调制理论 | `pg_modulation` | `read` | `pg_modulation.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/digital-comms` | 数字通信原理 | `pg_digital_comms` | `read` | `pg_digital_comms.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/lora` | LoRa / Meshtastic / AREDN | `pg_lora` | `read` | `pg_lora.js` | 骨架板 | `DC-modes` | 静态数据 |
| 通联 · 活动 | `/radiogram` | NTS Radiogram / ICS-213 | `pg_radiogram` | `log` | `pg_radiogram.js` | 骨架板 | `DC-operating` | 本地存档 |
| 模式 · 数字 | `/dsp` | 数字信号处理基础 | `pg_dsp` | `read` | `pg_dsp.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/dv-network` | 数字语音组网 | `pg_dv_network` | `read` | `pg_dv_network.js` | 骨架板 | `DC-modes` | 静态数据 |
| 计算 · 解码 | `/kiss-tnc` | KISS TNC | `pg_kiss_tnc` | `tools` | `pg_kiss_tnc.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/vna-reader` | VNA 读数 | `pg_vna_reader` | `tools` | `pg_vna_reader.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/navtex-decode` | NAVTEX 解码器 | `pg_navtex_decode` | `tools` | `pg_navtex_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/lrpt-decode` | LRPT 解码器 | `pg_lrpt_decode` | `tools` | `pg_lrpt_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/dominoex-decode` | DominoEX 解码器 | `pg_dominoex_decode` | `tools` | `pg_dominoex_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/mfsk-decode` | MFSK 解码器 | `pg_mfsk_decode` | `tools` | `pg_mfsk_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/thor-decode` | THOR 解码器 | `pg_thor_decode` | `tools` | `pg_thor_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/olivia-decode` | Olivia 解码器 | `pg_olivia_decode` | `tools` | `pg_olivia_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/rtty-decode` | RTTY 解码器 | `pg_rtty_decode` | `tools` | `pg_rtty_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/hell-decode` | Feld Hell 解码器 | `pg_hell_decode` | `tools` | `pg_hell_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/wefax-decode` | WEFAX 解码器 | `pg_wefax_decode` | `tools` | `pg_wefax_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/ft8-decode` | FT8 / FT4 解码器 | `pg_ft8_decode` | `tools` | `pg_ft8_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 模式 · 数字 | `/rtty` | RTTY 无线电传 / PSK31 | `pg_rtty` | `read` | `pg_rtty.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/ft8` | FT8 / FT4（数字模式） | `pg_ft8` | `read` | `pg_ft8.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/sdr` | SDR 软件定义无线电 | `pg_sdr` | `read` | `pg_sdr.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/gnuradio` | GNU Radio | `pg_gnuradio` | `read` | `pg_gnuradio.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/aprs` | APRS 自动位置报告 | `pg_aprs` | `read` | `pg_aprs.js` | 骨架板 | `DC-modes` | 静态数据 |
| 传播 · 频段 | `/frequencies` | 常用频率 | `pg_frequencies` | `board` | `pg_frequencies.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/coordination` | 频率协调 | `pg_coordination` | `board` | `pg_coordination.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/zone-map` | CQ / ITU 分区地图 | `pg_zone_map` | `board` | `pg_zone_map.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/propagation` | 传播与电离层 | `pg_propagation` | `board` | `pg_propagation.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/beacons` | 国际信标网络 | `pg_beacons` | `board` | `pg_beacons.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/special-prop` | 特殊传播 | `pg_special_prop` | `board` | `pg_special_prop.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/meteor-scatter` | 流星散射 | `pg_meteor_scatter` | `board` | `pg_meteor_scatter.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/aurora` | 极光通信 | `pg_aurora` | `board` | `pg_aurora.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/eme` | EME 月面反射（地月地） | `eme` | `board` | `eme.js` | 页面级板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/muf` | 传播预测 | `pg_muf` | `board` | `pg_muf.js` | 骨架板 | `API-/muf` | 需后端 · 可降级 |
| 传播 · 频段 | `/wspr` | WSPR 弱信号传播 | `pg_wspr` | `board` | `pg_wspr.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 模式 · 数字 | `/sstv` | SSTV 慢扫描电视 | `pg_sstv` | `read` | `pg_sstv.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/weather-sat` | 气象卫星接收 | `pg_weather_sat` | `read` | `pg_weather_sat.js` | 骨架板 | `DC-modes` | 静态数据 |
| 模式 · 数字 | `/packet` | Packet 分组无线电 | `pg_packet` | `read` | `pg_packet.js` | 骨架板 | `DC-modes` | 静态数据 |
| 天线系统 | `/antennas` | 天线型式 | `pg_antennas` | `read` | `pg_antennas.js` | 页面级板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/antenna-array` | 天线阵列 / 相控阵 | `pg_antenna_array` | `read` | `pg_antenna_array.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/polarization` | 天线极化 | `pg_polarization` | `read` | `pg_polarization.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/feedline` | 天线匹配与馈线 | `pg_feedline` | `read` | `pg_feedline.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 设备 · 测量 | `/connectors` | 线材与连接器 | `pg_connectors` | `tools` | `pg_connectors.js` | 骨架板 | `DC-equipment` | 待录入 |
| 天线系统 | `/balun` | 巴伦与不平衡变压器 | `pg_balun` | `read` | `pg_balun.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/antenna-diy` | 天线 DIY | `pg_antenna_diy` | `read` | `pg_antenna_diy.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/practical-antennas` | 实用天线专题 | `pg_practical_antennas` | `read` | `pg_practical_antennas.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/antenna-topics` | 天线补充专题 | `pg_antenna_topics` | `read` | `pg_antenna_topics.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/antenna-installation` | 天线架设 | `pg_antenna_installation` | `read` | `pg_antenna_installation.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/antenna-farm` | 天线农场 | `pg_antenna_farm` | `read` | `pg_antenna_farm.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/antenna-tuning` | 天线调试 | `pg_antenna_tuning` | `read` | `pg_antenna_tuning.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 设备 · 测量 | `/antenna-analyzer` | 天线分析仪 | `pg_antenna_analyzer` | `tools` | `pg_antenna_analyzer.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/vna` | VNA 矢量网络分析仪 | `pg_vna` | `tools` | `pg_vna.js` | 骨架板 | `DC-equipment` | 待录入 |
| 天线系统 | `/antenna-theory` | 天线理论 | `pg_antenna_theory` | `read` | `pg_antenna_theory.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/antenna-modeling` | 天线建模 | `pg_antenna_modeling` | `read` | `pg_antenna_modeling.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 天线系统 | `/nvis` | NVIS 近垂直入射天波 | `pg_nvis` | `read` | `pg_nvis.js` | 骨架板 | `DC-antennas` | 静态数据 |
| 设备 · 测量 | `/electronics` | 电子电路基础 | `pg_electronics` | `tools` | `pg_electronics.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/filters` | 滤波器与双工器 | `pg_filters` | `tools` | `pg_filters.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/measurement-lab` | 测量实验室 | `pg_measurement_lab` | `tools` | `pg_measurement_lab.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/meters` | 测量仪表 | `pg_meters` | `tools` | `pg_meters.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/power` | 电源与电池 | `pg_power` | `tools` | `pg_power.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/power-supply` | 电源供应 | `pg_power_supply` | `tools` | `pg_power_supply.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/transceiver` | 收发信机 | `pg_transceiver` | `tools` | `pg_transceiver.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/receiver` | 接收机指标 | `pg_receiver` | `tools` | `pg_receiver.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/rig-reviews` | 设备评测文章 | `pg_rig_reviews` | `tools` | `pg_rig_reviews.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/gear` | 设备评测与选购 | `pg_gear` | `tools` | `pg_gear.js` | 页面级板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/amplifier` | 功率放大器 | `pg_amplifier` | `tools` | `pg_amplifier.js` | 骨架板 | `DC-equipment` | 待录入 |
| 传播 · 频段 | `/bands` | 波段表 | `pg_bands` | `board` | `pg_bands.js` | 骨架板 | `DC-propagation` | 本地或需后端 |
| 传播 · 频段 | `/bandplan` | 波段规划 | `pg_bandplan` | `board` | `pg_bandplan.js` | 页面级板 | `DC-propagation` | 本地或需后端 |
| 设备 · 测量 | `/microwave` | 微波通信 | `pg_microwave` | `tools` | `pg_microwave.js` | 骨架板 | `DC-equipment` | 待录入 |
| 设备 · 测量 | `/mobile` | 车载 / 移动电台 | `pg_mobile` | `tools` | `pg_mobile.js` | 骨架板 | `DC-equipment` | 待录入 |
| 通联 · 活动 | `/operating` | 通联实务 | `pg_operating` | `log` | `pg_operating.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/sat-operation` | 卫星通联操作 | `pg_sat_operation` | `log` | `pg_sat_operation.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/china-ham` | 国内业余卫星与 409 MHz 对讲机 | `pg_china_ham` | `log` | `pg_china_ham.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/contest` | 通联竞赛 | `pg_contest` | `log` | `pg_contest.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/cabrillo` | 竞赛日志 Cabrillo | `pg_cabrillo` | `log` | `pg_cabrillo.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/awards` | DX 奖状 | `pg_awards` | `log` | `pg_awards.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/iota` | IOTA 海岛通联（空中岛屿） | `pg_iota` | `log` | `pg_iota.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/dx` | DX 远距离通信技巧 | `pg_dx` | `log` | `pg_dx.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/dxpedition` | DX 远征 | `pg_dxpedition` | `log` | `pg_dxpedition.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/most-wanted` | DXCC 世纪俱乐部 | `pg_most_wanted` | `log` | `pg_most_wanted.js` | 骨架板 | `API-/most-wanted` | 需后端 · 可降级 |
| 通联 · 活动 | `/qrp` | QRP 低功率 | `pg_qrp` | `log` | `pg_qrp.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/eqsl` | 电子 QSL | `pg_eqsl` | `log` | `pg_eqsl.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/qsl-card` | QSL 卡片设计速查 | `pg_qsl_card` | `log` | `pg_qsl_card.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/ardf` | 无线电测向 | `pg_ardf` | `log` | `pg_ardf.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/emcomm` | 应急通信 | `pg_emcomm` | `log` | `pg_emcomm.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/winlink` | Winlink 无线邮件 | `pg_winlink` | `log` | `pg_winlink.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/events` | 活动日历 | `pg_events` | `log` | `pg_events.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/portable` | SOTA 山顶 / POTA 公园 | `pg_portable` | `log` | `pg_portable.js` | 骨架板 | `API-/portable` | 需后端 · 可降级 |
| 通联 · 活动 | `/grid` | 网格定位 | `pg_grid` | `log` | `pg_grid.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/callsign` | 呼号知识 | `pg_callsign` | `log` | `pg_callsign.js` | 骨架板 | `API-/callsign` | 需后端 · 可降级 |
| 通联 · 活动 | `/repeater` | 中继台与网关 | `pg_repeater` | `log` | `pg_repeater.js` | 骨架板 | `API-/repeater` | 需后端 · 可降级 |
| 通联 · 活动 | `/repeater-build` | 中继台建设 | `pg_repeater_build` | `log` | `pg_repeater_build.js` | 骨架板 | `DC-operating` | 本地存档 |
| 通联 · 活动 | `/logging-software` | 日志与竞赛软件 | `pg_logging_software` | `log` | `pg_logging_software.js` | 骨架板 | `DC-operating` | 本地存档 |
| 进阶 · 关于 | `/ui-spec` | UI 设计规范 | `uispec` | `read` | `uispec.js` | 页面级板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/organizations` | 国际组织与分区 | `pg_organizations` | `read` | `pg_organizations.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/safety` | 射频安全 | `pg_safety` | `read` | `pg_safety.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/grounding` | 接地与防雷 | `pg_grounding` | `read` | `pg_grounding.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/rfi` | 射频干扰排查 | `pg_rfi` | `read` | `pg_rfi.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/noise` | 接收环境与噪声 | `pg_noise` | `read` | `pg_noise.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/beginner` | 新手入门 | `pg_beginner` | `read` | `pg_beginner.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/learning-path` | 学习路径 | `pg_learning_path` | `read` | `pg_learning_path.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/learning-resources` | 学习资源 | `pg_learning_resources` | `read` | `pg_learning_resources.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/swl` | SWL 短波监听 | `pg_swl` | `read` | `pg_swl.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 站点直链 | `/license.html` | 许可与对应源码 | `license` | `read` | `license.js` | 页面级板 | `OVR-/license.html` | 静态文档 · 无业务读数 |
| 进阶 · 关于 | `/license` | 执照申办 | `pg_license` | `read` | `pg_license.js` | 页面级板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/spectrum-admin` | 频谱管理 | `pg_spectrum_admin` | `read` | `pg_spectrum_admin.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 备考速查 | `/radio-law` | 法规原文库 | `pg_radio_law` | `index` | `pg_radio_law.js` | 页面级板 | `DC-reference` | 静态数据 |
| 进阶 · 关于 | `/regulations` | 法规与管理 | `pg_regulations` | `read` | `pg_regulations.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/history` | 业余无线电历史 | `pg_history` | `read` | `pg_history.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/remote` | 远程电台 | `pg_remote` | `read` | `pg_remote.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/open-source` | 开源项目与 DIY | `pg_open_source` | `read` | `pg_open_source.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/community` | 火腿社区 | `pg_community` | `read` | `pg_community.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/diy-projects` | DIY 实战项目 | `pg_diy_projects` | `read` | `pg_diy_projects.js` | 骨架板 | `DC-advanced` | 静态数据 |
| 进阶 · 关于 | `/developers` | 开放 API | `pg_developers` | `read` | `pg_developers.js` | 骨架板 | `OVR-/developers` | 静态文档 · 无实时状态 |
| 计算 · 解码 | `/tools` | 小工具 | `tools` | `tools` | `tools.js` | 页面级板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/nec` | 天线矩量法求解 | `nec` | `tools` | `nec.js` | 页面级板 | `DC-toolCalc` | 本地计算 · 本地存档 |
| 计算 · 解码 | `/waveform-lab` | 波形实验室 | `toolworkbench` | `tools` | `toolworkbench.js` | 页面级板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/smith` | 史密斯圆图与匹配 | `smith` | `tools` | `smith.js` | 页面级板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/compliance` | 频率功率合规 | `pg_compliance` | `tools` | `pg_compliance.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/apt-decoder` | APT 云图解码 | `pg_apt_decoder` | `tools` | `pg_apt_decoder.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/sstv-decode` | SSTV 解码器 | `pg_sstv_decode` | `tools` | `pg_sstv_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/wspr-decode` | WSPR 解码器 | `pg_wspr_decode` | `tools` | `pg_wspr_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/signal-id` | 信号听辨 | `pg_signal_id` | `tools` | `pg_signal_id.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 计算 · 解码 | `/sdr-waterfall` | SDR 瀑布图 | `lab` | `lab` | `lab.js` | 页面级板 | `OVR-/sdr-waterfall` | 待输入信号 · 只做相对比较 |
| 计算 · 解码 | `/psk-decode` | PSK31 解码 | `pg_psk_decode` | `tools` | `pg_psk_decode.js` | 骨架板 | `DC-toolCalc` | 待录入 |
| 训练 · 辅助 | `/photo-processor` | 照片处理 | `pg_photo_processor` | `practice` | `pg_photo_processor.js` | 骨架板 | `OVR-/photo-processor` | 待录入 · 无预置图片数据 |
| 日志 · 竞赛 | `/log` | 通联日志 | `log` | `log` | `log.js` | 页面级板 | `API-/log` | 需后端 · 可降级 |
| 日志 · 竞赛 | `/qsl-labels` | QSL 标签打印 | `pg_qsl_labels` | `log` | `pg_qsl_labels.js` | 骨架板 | `DC-toolLog` | 本地存档 |
| 日志 · 竞赛 | `/qsl-designer` | QSL 卡片设计 | `pg_qsl_designer` | `log` | `pg_qsl_designer.js` | 页面级板 | `DC-toolLog` | 本地存档 |
| 日志 · 竞赛 | `/contest-log` | 竞赛录入 | `aux` | `log` | `aux.js` | 页面级板 | `DC-toolLog` | 本地存档 |
| 日志 · 竞赛 | `/contest-calendar` | 竞赛日历 | `pg_contest_calendar` | `log` | `pg_contest_calendar.js` | 骨架板 | `OVR-/contest-calendar` | 静态赛历 + 本地提醒 |
| 日志 · 竞赛 | `/stats` | 通联统计 | `pg_stats` | `log` | `pg_stats.js` | 骨架板 | `DC-toolLog` | 本地存档 |
| 实时数据 | `/dashboard` | 实时仪表盘 | `dashboard` | `board` | `dashboard.js` | 页面级板 | `API-/dashboard` | 需后端 · 可降级 |
| 实时数据 | `/dx-spots` | DX 实时热点 | `pg_dx_spots` | `board` | `pg_dx_spots.js` | 骨架板 | `API-/dx-spots` | 需后端 · 可降级 |
| 实时数据 | `/psk-reporter` | PSK Reporter | `pg_psk_reporter` | `board` | `pg_psk_reporter.js` | 骨架板 | `API-/psk-reporter` | 需后端 · 可降级 |
| 实时数据 | `/rbn` | RBN 信标网络 | `pg_rbn` | `board` | `pg_rbn.js` | 骨架板 | `API-/rbn` | 需后端 · 可降级 |
| 实时数据 | `/solar` | 太阳活动 | `pg_solar` | `board` | `pg_solar.js` | 骨架板 | `API-/solar` | 需后端 · 可降级 |
| 地图 · 卫星 | `/grid-map` | 网格地图 | `pg_grid_map` | `map` | `pg_grid_map.js` | 骨架板 | `API-/grid-map` | 需后端 · 可降级 |
| 地图 · 卫星 | `/grayline` | 灰线地图 | `map` | `map` | `map.js` | 页面级板 | `OVR-/grayline` | 纯计算 · 无业务读数 |
| 地图 · 卫星 | `/dxcc-map` | DXCC 世界地图 | `choro` | `map` | `choro.js` | 页面级板 | `DC-toolMap` | 本地 + 静态几何 |
| 地图 · 卫星 | `/portable-map` | SOTA / POTA 地图 | `pg_portable_map` | `map` | `pg_portable_map.js` | 骨架板 | `API-/portable-map` | 需后端 · 可降级 |
| 地图 · 卫星 | `/satellites` | 业余卫星 | `satpass` | `map` | `satpass.js` | 页面级板 | `API-/satellites` | 需后端 · 可降级 |
| 地图 · 卫星 | `/sdr-map` | 在线 SDR 接收站 | `pg_sdr_map` | `map` | `pg_sdr_map.js` | 骨架板 | `OVR-/sdr-map` | 静态数据 · 无在线状态 |
| 训练 · 辅助 | `/callsign-copy` | 呼号抄收 | `pg_callsign_copy` | `practice` | `pg_callsign_copy.js` | 骨架板 | `OVR-/callsign-copy` | 本地交互 · 统计可为空 |
| 训练 · 辅助 | `/voice-qso` | 话音通联 | `voiceqso` | `tools` | `voiceqso.js` | 页面级板 | `OVR-/voice-qso` | 本地交互 · 权限与录音待触发 |
| 训练 · 辅助 | `/countdown` | 倒计时 | `pg_countdown` | `practice` | `pg_countdown.js` | 页面级板 | `OVR-/countdown` | 本地条目 · 默认可为空 |
| 训练 · 辅助 | `/notifications` | 通知中心 | `pg_notifications` | `practice` | `pg_notifications.js` | 骨架板 | `OVR-/notifications` | 本地设置 · 推送需后端 |
| 训练 · 辅助 | `/print` | 打印版 | `pg_print` | `practice` | `pg_print.js` | 骨架板 | `OVR-/print` | 本地数据 · 可为空 |
| 站点直链 | `/` | 首页 | `home` | `landing` | `home.js` | 页面级板 | `API-/` | 需后端 · 可降级 |
| 站点直链 | `/achievements` | 成就墙 | `achievements` | `board` | `achievements.js` | 页面级板 | `DC-direct` | 本地数据 |
| 站点直链 | `/backup` | 数据备份 | `pg_backup` | `landing` | `pg_backup.js` | 页面级板 | `OVR-/backup` | 本地数据 · 同步可选 |
| 学习数据 | `/report` | 学习报告 | `pg_report` | `board` | `pg_report.js` | 页面级板 | `OVR-/report` | 本地存档 · 无需联网 |

## 7. 验收

验收口径引用 `s9-console-design-spec.md §9`。本节只列与设计板覆盖相关的项，不声称以下命令已经跑过。

| 项 | 验收口径 |
| --- | --- |
| `node --check` | `s9/src/` 下每个 JS 文件（含 158 个 `pg_*.js`）逐个语法通过 |
| §9 一键自检 | 16 个 `<link>` / 325 个 `<script src>` 都存在、`pg_*.js` 恰好 158 个、`S9.ROUTES` 与 `registry.rs` 逐条一致 |
| 浏览器全板渲染 | 198 张板（47 页面级 + 139 路由骨架 + 12 规格 / 组件板）都渲染出非空 `.s9-page`，控制台 `0 errors` / `0 pageerror`，打印页数等于板数 |
| 三档移动零溢出 | 360 / 390 / 480px 三档 × 198 张板无横向溢出；顶栏「更多」在每板恰好一份 |
| 数据契约覆盖 | `S9.routeDataContract(path, key)` 对 `S9.ROUTES` 的 186 条逐条返回非空来源 / 可得状态 / 空态策略，每板渲染「数据契约 / DATA CONTRACT」面板；§6 每行都有非空 `数据契约` ID 与 `可得状态` |
| 数据契约对账 | `S9.ROUTE_API_SOURCES` 的 15 条 API 路径均在 `S9.ROUTES` 中；`S9.ROUTE_DATA_OVERRIDES`、`S9.KEY_DATA_SOURCES` 的路径 / key 与 §4.1 摘要表逐条一致 |
| 生成板零虚构读数 | 生成板内不得出现 `seed` / `pct` / `F.stat(String` / `F.bars` / `F.scope` / 具体 dBm / 具体呼号等业务读数；读数必须有来源、可得状态与空态策略，无来源时是空态 `—` / `待补数据` / `待录入` 或可见「示意样本 · 非业务读数」 |
| `readme-check` | `docs/` 每份文档都在索引里有一行、章节引用可解析 |
| `check-structure` | 文档内链与 `docs/…md §N` 引用可解析，一文件一组件等结构门禁通过 |
| `cargo make check` | 提交前门禁整体通过 |

> 新增的三项是 `node --check` 静态检查与浏览器实测时的**断言口径**（与 `s9-console-design-spec.md §9` 一键脚本一致），
> 用于对照源码逐条核验；本文不声称这些命令已经跑过。
