# S9 CONSOLE 数据可落地性收尾：执行清单

> 本文是什么：把 [`s9-console-data-readiness.md`](s9-console-data-readiness.md) 的核对结论拆成**可勾选、可验收、可排期**的任务。
> 依据编号（`A*` / `N*` / `U*` / `C*`）只在该文 §4 定义，本文只引用，不重复事实。
> 用法：状态列 `[ ]` 未开始 / `[~]` 进行中 / `[x]` 完成 / `[!]` 阻塞（在备注写原因）；
> 完成一项勾选并在 §10 记 PR / 提交与证据；全部完成后按 [`ROADMAP.md`](../../ROADMAP.md) 的约定移入「已完成」。
> 范围：只处理已核对的缺口，不重开设计评审，不在本清单里新增未登记的设计模块。

## 1. 决策闸门

默认口径已写进任务；如否决，先改本表，再改对应任务，避免同一件事有两种做法。

| ID | 决策 | 默认口径 | 否决时怎么做 | 状态 |
| --- | --- | --- | --- | --- |
| D1 | 158 个 `pg_*` 文件（140 张模板 + 18 张已提升）算不算页面级覆盖 | 140 张只算**路由骨架**，18 张提升为页面级；覆盖口径 46 + 140 | 其余 140 张逐页补设计，工期另排 | 默认 |
| D2 | 8 张错位板怎么修 | P0-6 先删跨页模块，让板与路由一致；P1 再把 14 个目标页补成页面级板 | 把板挂到内容所属路由，需改 `ROUTE_BOARD_OVERRIDES` 与覆盖表 | 默认 |
| D3 | Dashboard 无数据图怎么办 | P0-10 先删 / 降级；P3 有接口后再加回 | 先补接口再改板，P0 不等 | 默认 |
| D4 | 成就「DXCC 100」的「确认」语义 | P0-5 改文案为「通联 100 实体」 | 走 N15，新增已确认实体统计 | 默认 |
| D5 | 首页「14.200 MHz 今日值机」 | P2-L8 列为可选，默认不做 | 接 CAT 轮询，按 [`../domain/hardware-verification.md`](../domain/hardware-verification.md) 验收 | 默认 |

## 2. 交付顺序

| 批次 | 内容 | 前置 | 产出 |
| --- | --- | --- | --- |
| P0 | 设计稿与数据契约修正 | 无（只改 `docs/design/`） | 设计稿不再画无源读数、不再跨页、不再写错事实 |
| P1 | 14 个目标页补页面级设计 | P0-6 完成（知道哪些模块要搬到哪） | 拆出去的模块有落点，不再塞回原板 |
| P2 | 本地数据与派生能力 | P0 完成（设计定稿） | 成就时间、CW 成就、卡片 S 级、练习读数、工具档位 |
| P3 | 后端接口 | P2 完成或并行（后端排期） | 30 天通量、spot RST / 24h 计数、PSKR 汇总、dashboard 接真数据 |
| P4 | 不补数据、改设计 / 不做 | P0 完成 | 移入 ROADMAP「刻意不做」，不再重复讨论 |

P0 与 P1 可以同一个 PR，也可以拆两个；P2 / P3 各自独立 PR。**P0 不依赖任何代码改动。**

## 3. P0 设计稿与数据契约（不改产品代码）

| 状态 | ID | 任务 | 落点 | 验收 | 依据 |
| --- | --- | --- | --- | --- | --- |
| [x] | P0-1 | 首页知识频谱「8 分类」改 10 | `docs/design/s9/src/pages/home.js` | `grep -n "8 分类" docs/design/s9/src/pages` 无命中；板内画 10 根柱 | C1 |
| [x] | P0-2 | 浏览页不再写死「1284 条」 | `docs/design/s9/src/pages/browse.js` | 改为 `—` + 「按题库实际集合长度」，或可见「示意样本 · 非业务读数」；不出现 1284 | C2 |
| [x] | P0-3 | 模拟考及格线改 30 / 45 / 70 | `docs/design/s9-console-page-coverage.md` §5.2；`docs/design/s9/src/pages/exam.js` | coverage §5.2 不再出现「40/60/90 分」；exam.js 若写分值同步改 | C3 |
| [x] | P0-4 | 法规核对日期改 2026-10-09 | `docs/design/s9/src/pages/reference.js` | 不出现 2026-11-17；或改成 `checked_on()` 的占位说明 | C4 |
| [x] | P0-5 | 成就「DXCC 100（确认 100 实体）」改「通联 100 实体」 | `docs/design/s9/src/pages/achievements.js` | 文案与 `AchStats.dxcc_count` 语义一致；不出现「确认 100」 | D4 / N15 |
| [x] | P0-6 | 8 张错位板删跨页模块 | `quest.js` `reference.js` `toolworkbench.js` `indexref.js` `knowledge.js` `map.js` `aux.js` `license.js` | 每张板只保留本路由模块；删掉的模块记入 §4 的 P1 任务 | C5–C12 |
| [x] | P0-7 | 收窄 `operating` / `equipment` / `propagation` 契约 | `docs/design/s9/src/core.js`；`s9-console-page-coverage.md` §4.1 | 44 条静态页不再套「本地存档 / 待录入 / 本地或需后端」；逐页 override 或新增 `static-read` 契约变体 | readiness §5.3 |
| [x] | P0-8 | 改写「186 条独立视觉稿」的覆盖口径 | `s9-console-page-coverage.md` §1–§3；`s9-console-design-structure.md` §1.1；`docs/README.md` 的 design 行 | 明确「41 张页面级板 + 145 张路由骨架板 + 12 张规格板」；不再声称 186 条页面级独立稿 | D1 |
| [x] | P0-9 | 浏览板分页改「加载更多」 | `docs/design/s9/src/pages/browse.js` | 不出现「第 6 页 / 共 12 页」；改为「已显示 N / 共 M」 | C2 |
| [x] | P0-10 | Dashboard 删无数据图 | `docs/design/s9/src/pages/dashboard.js` | 删除 30 天通量趋势、PSKR 覆盖率、24h spot 计数、信号强度分布、spot 点位、波段 S 表；保留 SFI / Kp / 条件等级 / DX 列表 / 告警 / ISS / 最想要 / watch | D3 / U1 / U2 / N1–N5 |
| [x] | P0-11 | 考试板把分类正确率 / 薄弱项改到交卷后 | `docs/design/s9/src/pages/exam.js` | 答题中不显示正确率与薄弱项；交卷结果态显示 | U3 |
| [x] | P0-12 | SDR 瀑布板删 FT8 解码日志与绝对 dBm | `docs/design/s9/src/pages/lab.js` | 不出现 `PEAK -42 dBm`、`FT8 FRAME`；只留相对底噪 / 色阶 | U4 / U5 |
| [x] | P0-13 | 设计自检加「读数必须有来源」门禁 | `docs/design/s9-console-design-spec.md` §9 | 41 张页面级板每个 `F.stat` / `F.readout` / `F.meter` 必须带 `data-source` / `data-contract` 或「示意样本」；145 张骨架板禁止业务读数 | readiness §2.3；G1 |

### 3.1 P0-6 的删 / 留对照

| 板 | 保留 | 删掉（落点） |
| --- | --- | --- |
| `quest`（`/map`） | 关卡路径、星级、下一关 | 战斗舞台 / 本关结算 → P1-1；干扰图鉴 → P1-2；成就墙 → 已有 `/achievements` 板 |
| `reference`（`/reference`） | 无（板内目前只有法规内容） | 法规章节 / 条款 / 依据 → P1-3；本页速查模块 → P1-14 |
| `toolworkbench`（`/waveform-lab`） | 波形 / 星座眼图 / 滤波器 / 香农容量 | 天线增益 / 谐振 / 22 条工具索引 → 已由 `/nec` `/smith` `/antenna-analyzer` `/tools` 覆盖，不新增设计 |
| `indexref`（`/formulas`） | 公式分组、单位换算 | Q 简语 → P1-4；RST → P1-5；字母解释法 → P1-6；KOCH → 已有 `/morse` 板 |
| `knowledge`（`/modes`） | 数字模式 19 行、用法 | 频段划分 → P1-7；设备对照 → P1-8；天线示意 → P1-9；相关专题 → 各知识页内链 |
| `map`（`/grayline`） | 晨昏圈、时间偏移、网格读数 | 卫星过境 AOS–LOS → 已有 `/satellites` 板 |
| `aux`（`/contest-log`） | 竞赛会话、交换、配速、SCP、Cabrillo | ADIF 录入 → 已有 `/log` 板；QSL 设计器 → P1-10；倒计时 → P1-11；备份 → P1-12；404 → 未匹配路由页 |
| `license`（`/license.html`） | 许可文本、源码对照 | 6 组 23 项设台清单 → P1-13 |

## 4. P1 页面级设计补齐（拆板目标页）

做法：保留现有板 ID 与文件，把 7 行模板改成真正的页面板；其中 `reference` 是既有页面板，直接改内容，不换 ID。
不改 `ROUTE_BOARD_OVERRIDES`，`S9.pages` 总数不变。数据全部是已有来源（A* / 静态常量 / 本地存储），不需要新接口。

| 状态 | ID | 目标页（板） | 要补的模块 | 数据来源 | 依据 |
| --- | --- | --- | --- | --- | --- |
| [x] | P1-1 | `/battle`（`pg_battle`） | 战斗舞台、回合、结算 | 题库、`rpg-stars`、`rpg-bestiary`、`ExplanationIndex` | C11 |
| [x] | P1-2 | `/bestiary`（`pg_bestiary`） | 图鉴读数、专题筛选、档案行、空态 / 完成态 | `mistake-book` + `rpg-bestiary` | C11 |
| [x] | P1-3 | `/radio-law`（`pg_radio_law`） | 章节、条款、条款 ↔ 题目、依据与核对 | `core::radio_law` + `provenance` | C5 / A10 |
| [x] | P1-4 | `/q-code`（`pg_q_code`） | 查询条、三组词条（Q 简语 / 通联缩语 / 通联用语）、两组测验 | `data/glossary/slang.json`（187 条，常用 59） | C6 / A12 |
| [x] | P1-5 | `/rst`（`pg_rst`） | R/S/T 三段、试听入口 | `core::rst` | C6 / A9 |
| [x] | P1-6 | `/phonetic`（`pg_phonetic`） | 字母解释法、朗读 | `core::phonetic` | C6 / A12 |
| [x] | P1-7 | `/bandplan`（`pg_bandplan`） | 频段划分表 | `core::bandplan` / `bands` | C7 |
| [x] | P1-8 | `/gear`（`pg_gear`） | 三机对比、六轴雷达、加权得分 | `core::gear` / `gear_rx` / `gear_score`；`gear-measurements` | C7 |
| [x] | P1-9 | `/antennas`（`pg_antennas`） | 天线示意、型式对照 | `core::antennas` / `antenna_design` | C7 |
| [x] | P1-10 | `/qsl-designer`（`pg_qsl_designer`） | 版式、导出、标签纸 | `qsl-label-layout`；`core::qsl_card` / `qsl_sheet` / `qsl_labels` | C9 / A14 |
| [x] | P1-11 | `/countdown`（`pg_countdown`） | 本地条目、提醒权限、到期回执 | `countdowns` | C9 |
| [x] | P1-12 | `/backup`（`pg_backup`） | key 清单、导入导出、同步状态 | 全部存储 key；`/api/account/*` 可选 | C9 |
| [x] | P1-13 | `/license`（`pg_license`） | 6 组 23 项、完成度、勾选状态 | `core::license_checklist`；`ui:license-checklist` | C10 / A18 |
| [x] | P1-14 | `/reference`（`reference`） | 操作证权限、分区号、RST、发射类别、电平 / 功率、前缀、短语 | `core::reference` | C5 / A9 |

## 5. P2 本地数据与派生能力（无后端）

| 状态 | ID | 任务 | 落点 | 验收 | 依据 |
| --- | --- | --- | --- | --- | --- |
| [x] | L1 | 成就解锁时间戳 | `crates/app/src/achievements.rs`；新 key `achievements-unlocked`；`docs/reference/storage.md`；`core/remote_sync.rs` 归类测试 | 新 key 进备份；旧数据无时间戳显示 `—`；`every_documented_key_is_classified` 通过 | N6 |
| [x] | L2 | 「CW 抄收 / Koch 全字符」成就 | `crates/core/src/achievements.rs`（新增成就 + `AchStats` 字段）；`pages/achievements.rs`；三语文案 | 单测覆盖解锁边界；e2e 解锁提示 | N7 |
| [x] | L3 | 卡片 S 级派生与「只保留 S5 以下」筛选 | `crates/core/src/card_review.rs`（纯函数）；`pages/cards/`；三语文案 | 单测覆盖 S 级边界；e2e 筛选前后数量 | N8 |
| [x] | L4 | 练习页计时 | `pages/practice/store.rs` / `view.rs` | 暂停 / 恢复 / 重置可用；离开页面再回来行为明确；e2e | N9 |
| [x] | L5 | 练习本次正确率 | `pages/practice/store.rs` 暴露本次已答 / 答对；`rig_panel.rs` 或现代风对应模块 | 单测 + e2e；无作答显示 `—` | N10 |
| [x] | L6 | 工具四档复杂度元数据（C2 → C1 → B → A；A 34 / B 30 / C1 2；C2 四个独立工作台） | `crates/core/src/registry.rs`；`pages/tools/tools_page.rs` 的 `TOOL_NAV` | 每个工具恰好一档；`registry_check` 通过；页面按档分组 | N11 |
| [x] | L7 | DXCC 实体详情面板 | `pages/dxcc_map.rs`；`log_stats` 派生已通联 / 已确认波段 | 点击实体出详情；无日志时为空态；e2e | N13 |
| [ ] | L8 | 首页实时电台频率（默认不做，D5） | `kit_modern/home/*`；`web_serial` / `core::cat` | 无串口显示空态；假串口单测；真机按硬件验收文档记录 | N14 / D5 |

## 6. P3 后端接口

| 状态 | ID | 任务 | 落点 | 验收 | 依据 |
| --- | --- | --- | --- | --- | --- |
| [x] | B1 | 太阳通量近 30 天日粒度序列 | `crates/server` 新端点（如 `/api/solar/history?days=30`）；缓存；`docs/reference/api.md` | 单测 + 缓存头；离线时走快照 / 降级文案 | N1 |
| [x] | B2 | `/api/spots` 增结构化 RST | 服务端解析 `comment`；`pages/dx_spots.rs` 与 `pages/dashboard/spots_card.rs` 的 `Spot` 结构 | 典型 comment 的解析单测；解析不出显示 `—` | N2 |
| [x] | B3 | `/api/spots` 增 24 小时计数（决定不做：需服务端持久历史，内存 ring 重启归零会误导；已移入 ROADMAP 刻意不做） | 服务端按小时聚合；字段或 `/api/spots/summary` | 计数与样本一致；重启后的口径写明 | N3 |
| [x] | B4 | PSKR 覆盖率 / SNR 汇总（客户端聚合，口径=有报告的扇区 / 8） | 先在 `core::spot_coverage` 定义覆盖率口径；服务端或客户端聚合 `/api/psk-reporter` | 口径有单测；无报告时 `—`；不把扇区均值冒充覆盖率 | N4 |
| [x] | B5 | Dashboard 接真数据并加回图表（已接太阳通量趋势与 PSKR 覆盖率；24h 按 B3 决定不展示） | `pages/dashboard/*`；`style/modern/*` 如需 | 只显示有来源的读数；四档降级文案；e2e | N5 / D3 |
| [x] | B6 | 接口文档与降级策略（`/api/solar/history`、spot `rst`、PSKR 覆盖口径已登记） | `docs/reference/api.md`；`core::data_status`；`api-cache:*` | 纯静态托管 / 离线行为符合现有分级 | N1–N5 |

## 7. P4 不补数据：改设计或不做

> 5 项的设计修正已完成，并已移入 `ROADMAP.md`「评估后不做的候选」；这里只留执行记录。

| 状态 | ID | 项 | 处理 | 依据 |
| --- | --- | --- | --- | --- |
| [x] | X1 | 波段 S 表 / 逐波段更新时间 | 设计删掉（P0-10）；确认后移入 ROADMAP「刻意不做」 | U1 |
| [x] | X2 | DX spot 地理点位 | 设计删掉（P0-10）；改为按 DXCC / 国家聚合或不做 | U2 |
| [x] | X3 | 考试进行中的分类正确率 / 薄弱项 | 设计移到交卷后（P0-11）；不改产品规则 | U3 |
| [x] | X4 | SDR 瀑布绝对 dBm | 设计改相对底噪（P0-12）；不接校准 | U4 |
| [x] | X5 | SDR 瀑布页 FT8 解码日志 | 设计删掉（P0-12）；需要解码去 `/ft8-decode` | U5 |

## 8. 防复发门禁

| 状态 | ID | 门禁 | 落点 | 验收 |
| --- | --- | --- | --- | --- |
| [x] | G1 | 设计板读数必须有来源 | `s9-console-design-spec.md` §9 自检脚本 | 41 张页面级板每个读数带 `data-source` 或「示意样本」；145 张骨架板禁止业务读数 |
| [x] | G2 | 新增 / 改路由时同步数据契约 | `s9-console-page-coverage.md` §2 判定规则 | 新路由同时补 `S9.routeDataContract`、`ROUTES`、`pg_*` 文件与 readiness §4 清单 |
| [x] | G3 | 设计评审清单加一条 | `s9-console-design-spec.md` §9 验收清单 | 评审必须回答「每个读数来自哪张表 / 哪个接口 / 哪个本地 key」 |

## 9. 每批的完成定义

| 批次 | 完成定义（全部满足才算 `[x]`） |
| --- | --- |
| P0 | `docs/design/s9/src/pages` 与 coverage §5.2 不再出现 1284 / 8 分类 / 2026-11-17 / 40-60-90 分；8 张板无跨页模块；44 条静态页契约收窄；198 张板逐板渲染无控制台错误；`cargo make readme-check` 与 `cargo make check-structure` 通过 |
| P1 | 14 个目标页各有页面级板，板内有本页字段 / 列表 / 图表；`S9.pages` 仍为 198；`routeBoard()` 逐条命中；198 张板逐板截图 |
| P2 | `cargo make check` 通过；新 key 在 `storage.md` 与同步归类测试里；三语文案齐全并跑 `cargo make i18n-pack`；相关 e2e 通过 |
| P3 | 新接口有单测与缓存；`docs/reference/api.md` 更新；离线 / 无快照 / 有快照三档 e2e 通过；`cargo make ci` 通过 |
| P4 | 5 项在 ROADMAP「刻意不做」里有结论与理由；设计稿不再出现对应读数 |

## 10. 跟踪记录

每完成一项，在 §3–§8 勾选状态，并在这里补一行。PR 标题建议带批次（如 `design: S9 data P0`）。

| 日期 | 批次 | 任务 ID | PR / 提交 | 结果 / 证据 |
| --- | --- | --- | --- | --- |
| 2026-11-28 | 计划 | — | — | 本文建立；依据为 `s9-console-data-readiness.md` |
| 2026-11-28 | P0；P1 | P0-1–P0-13；P1-1–P1-14 | 工作区 | 8 张错位板已重写；13 张目标页提升为页面级；事实错误已修；44 条静态契约收窄并逐条验证；覆盖口径改为 41+145；198 板渲染 0 error；198 张截图非空；360px 全板零横向溢出；设计板 axe 6/6；13 张新页面级板 axe 0 违规；`readme-check` / `check-structure` 通过 |
| 2026-11-28 | P2 | L1–L5、L7 | 工作区 | L1–L5、L7 完成。成就时间戳与新 key 归类；CW 成就（总数 22）；卡片 S 级筛选；练习计时与本次正确率；DXCC 实体详情。`cargo make check` / `i18n-check` 通过；cards / practice e2e 10/10；新增 achievements / dxcc / cards 筛选 / practice 计时 e2e 5/5。L6 待定口径，L8 默认不做 |
| 2026-11-28 | P3 | B1、B2、B4；B5/B6 部分 | 工作区 | `/api/solar/history`（NOAA F10.7 日粒度，每天一个点，缓存 1h）与 `/api/spots` 的 `rst` 解析已上线并有单测；仪表盘接太阳通量趋势卡与 PSKR 扇区覆盖率（口径=有报告扇区 / 8）；`api.md` 已登记；spots RST e2e 13/13、dashboard/PSKR e2e 2/2。B3 24h 计数决定不做（内存 ring 重启归零会误导，已移入 ROADMAP）。 |
| 2026-11-28 | L6 | L6 | 工作区 | 66 个工具分档：A 34 / B 30 / C1 2；C2 四个独立工作台；目录按档分组并显示徽标；单测校验不重不漏、C2 路径在注册表；tools e2e 45/45 |
| 2026-12-04 | P1 | — | 工作区 | `/bookmarks` 由路由骨架提升为页面级板：按产品收藏页补出分组筛选 / 移出收藏 / 笔记 / 加载更多与数据契约面板；覆盖口径改为 42+144（页面级 42 = 28 主路径 + 14 提升）；§9 自检脚本通过 |
| 2026-12-07 | — | — | 工作区 | `quest`（`/map`）按原页面重写：站点改为 `TOP_CATEGORIES` 的 10 个真实分类，补「下一站组卷 / 信号格规则 / 关卡状态 / 路线提示 / 6 种状态」；读数同屏标「示意样本」，契约仍为题库 + `rpg-stars`；站点改为可聚焦按钮（未解锁 `disabled`）并进 `/battle` 板；360px 预览无横向溢出，`node --check` 全量通过 |
| 2026-12-09 | P1 | P1-4 | 工作区 | `/q-code` 页面板按真实功能重画：查询条（搜索 / 常用与全部 / 当前匹配 / 组跳转）、三组行式词典、两组练习、数据契约与状态矩阵；删除旧板的 20 条 Q 码表、A–F 字母索引与试听；新增 `/q-code` 数据契约覆盖；360px 预览无横向溢出 |
| 2026-12-10 | P1 | — | 工作区 | `/daily-challenge` 由路由骨架提升为页面级板：今日简报 / 答题控制台 / 结算 / 复盘四态，题库筛选、10 题题卡、会话条、10 格答题卡、结算对错条与折叠解析；新增 `/daily-challenge` 数据契约覆盖；覆盖口径改为 43+143（页面级 43 = 28 主路径 + 15 提升）；产品页未改 |
| 2026-12-10 | P1 | — | 工作区 | `/daily-challenge` 现代风产品落地：今日简报 / 答题控制台 / 结算 / 复盘四节拍，吸顶会话条与 10 格进度、5×2 答题卡、结算逐题条、复盘索引与折叠解析；新增 `kit_modern::ModernVerdictStrip` 与题卡 `head_state`，像素风与抽题 / 判分 / 成绩口径不变；新增 `e2e/tests/daily_challenge.spec.ts` 11 条（含 axe 四态 + 浅色、答对 / 答错、答题中切换题库确认、西语 320px） |
