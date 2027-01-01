# 活动日历现代风落地与审核追踪

审核基线：`pages/events/` 现代风重构（原 `events.rs` 拆为 `mod.rs` / `pixel.rs` + `modern/`、`ham_web_core::events` / `meteor_showers` 派生、`kit/127-events.css`、三语 `knowledge.ev-*`、`events_modern.spec.ts` 与设计板 `pg_events` 同步）。设计见
[活动日历页面重设计方案](s9-events-page-redesign.md)，现代风规范见[现代风规范](../../ui/modern.md)，
设计说明清理口径见[产品页文案清理](s9-product-copy-cleanup.md)，体积预算见[性能规范](../../engineering/performance.md)。
本页记录第一轮与第二轮逐项审核发现、修复落点、提交前 TODO 与复核状态；逐项状态可持续勾选追踪。

图例：`[x]` 已修复并有复核依据；`[ ]` 仍开放。级别沿用 P1 / P2 / P3 口径。

## 1. 审核发现与修复

- [x] **R01 · P1 · 活动账本跨年时破坏「按下一届开始时间排序」**。原实现固定按 `(1..=4)` 过滤季度，
  跨年时下一届落到次年的 Q1 会被排到本年 Q2–Q4 前面。实测 2027-01-26 闸门为 POTA 2027-04-18，
  但账本第一行是冬季野外设台日 2028-01-25（Q1），`data-next="1"` 落到第 2 行；2027-08-01 时前 6 行都是
  2028 年场次，之后才是 2027 年 Q3。已改：`ham_web_core::events` 新增 `QuarterGroup` / `quarter_groups`
  （按 `schedule` 的日期顺序切连续同季度段，跨年时同名季度段可再次出现），`ledger_panel.rs` 直接使用；
  设计板 `pg_events.js` 的 `S9.EV_QUARTERS` 同步改为按日期切段；`s9-events-page-redesign.md` §2.4 / §3.4 / §11
  与 `pg_events` 脚注同步。回归：core 单测 `quarter_groups_follow_schedule_order_across_years`、
  app 单测 `ledger_quarter_groups_follow_chronological_order_across_years`，e2e 在 2027-01-26 断言
  「下一场=第一行、季度顺序 Q2 → Q3 → Q4 → Q1、首尾日期」，并在 2027-07-26 单测覆盖同名 Q3 两段。

- [x] **R02 · P2 · 活动期峰值在 30 天窗口外时被钉在标尺 100% 并混入「即将到峰值」图例**。根因是
  `meteor_showers::timetable` 对活动期内的场次不论峰值远近都收录，`upcoming_entries` 只看 `!peak_passed`，
  `sky_marker_style` 又把 `days / 30` 截到 0–100%。实测 2026-09-20 窗口头写 `2026-09-20 → 2026-10-20`，
  却画出 5 枚峰值针，南金牛座 11/5「46 天后」被钉在 `left:100.00%` 并列入图例。已改：core 新增
  `upcoming_in_window`（峰值未过且 `0..=WINDOW_DAYS`）与 `passed_peak`，`labels.rs` 的
  `upcoming_entries` / `passed_entries` 改调 core；`knowledge.ev-meteor-intro` 三语改写为「标尺与图例只标这段时间内到峰值的场次」；窗外峰值的活动行仍留在时刻表，不落标尺/图例。
  设计板 `pg_events.js` 的 `skyDots` 同步加 `m.days <= 30`；设计文档 §3.5 记入规则。回归：core 单测
  `upcoming_in_window_excludes_active_showers_peaking_past_the_window`、app 单测
  `upcoming_entries_only_marks_peaks_inside_the_window`，e2e 新增 2026-09-20 用例（4 枚针、图例不含南金牛座、
  表格仍保留 11/5 46 天后）。

- [x] **R03 · P2 · 读法四步重复实现共享 `kit_modern::ModernReadPath`**。原 `modern/read_path.rs` 与
  `127-events.css` 自写 `.md-ev-readpath*`（DOM / `role="list"` / `listitem` / 色调 / aria 与共享组件重复）；
  页面文档曾写「读法条只服务本页」与事实不符。已改：`events/modern/mod.rs` 定义
  `READPATH: [ReadPathItem; 4]`，`head.rs` 改用 `ModernReadPath(ReadPath::FourSteps(&READPATH))`；
  删除 `read_path.rs` 与 `.md-ev-readpath*` 全部 CSS，只保留 `.md-ev-page .md-readpath > [role='listitem']`
  的胶囊圆角覆盖；共享 `ModernReadPath` 增加可选 `label: Option<TextValue>`（默认仍为
  `knowledge.pol-readpath-label`，本页传 `knowledge.aa-label-read`「读法」，避免英文界面露出设计期的
  `READ PATH`）；e2e 选择器改用 `.md-readpath` 并保留 `knowledge.aa-label-read` 标签断言；类名索引
  同步为 8,421 个（删 3 个页面类）；`s9-events-page-redesign.md` §11 与 `docs/ui/modern.md` 条目更新。

- [x] **R04 · P2 · 峰值单元格只在普通 `div` 上挂 `aria-label`，缺少原型的 `sr-only` 回退**。原设计板
  `pg_events.js:479` 在 `aria-label` 外还有 `.s9-ev-meteor-peak-copy.s9-sr-only` 完整句；`<900` 列头
  `display: none` 且 `aria-hidden`，普通 `div` 的 `aria-label` 在部分 AT 下不作为名称暴露。已改：
  `meteor_row.rs` 峰值单元格补 `<span class="sr-only">` 完整句（与 `aria-label` 同源），e2e 增断言
  且可见状态选择器改为 `.md-ev-meteor-peak > span:not(.sr-only)`。

- [x] **R05 · P3 · 文案仍带改版措辞 / 与原型偏差**。已改三语：`knowledge.ev-ledger-intro` 的「保留」
  改为「每场列出…」（en `lists` / es `muestra`）；`knowledge.ev-ledger-foot` 改为描述按下一届日期
  连续排序的季度段；删除不再可达的 `knowledge.ev-quarter-empty`（`ledger_panel.rs` 移除空季分支，
  `tests.rs` 的 `PAGE_KEYS` 同步移除；`knowledge.ev-*` 由 63 条收为 62 条）。

- [x] **R06 · P3 · 新增按钮悬停规则缺 `:not(:disabled)`**。已改 `127-events.css` 的
  `.md-ev-btn:hover:not(:disabled)` 与 `.md-ev-act:hover:not(:disabled)`（对应 `docs/ui/motion.md` 新按钮
  变体要求）。

- [x] **R07 · P3 · `NEXT` 小标字号为裸 `9px` 且与文件头注释冲突**。已改 `.md-ev-chip i` 为
  `font-size: var(--md-text-3xs)`，与设计板「短名 + NEXT 小标」及文件头字号约定一致。

- [x] **R08 · P3 · 纯逻辑仍在 app 层、重复换算与文档表述不准**。已改：`ham_web_core::events` 新增
  `quarter_groups` / `QuarterGroup` / `utc_day_start_ms`，`ham_web_core::meteor_showers` 新增
  `upcoming_in_window` / `passed_peak`；`event_row.rs` 与 `pixel.rs` 共用 `utc_day_start_ms` 不再各自
  用 `js_sys::Date::utc` 加毫秒；`zhr_value_text` 与流星行共用 `zhr_number_text`；`s9-events-page-redesign.md`
  §11 的派生清单与「全部由 core 派生」表述已按实际更新。

- [x] **R09 · P3 · 动态日期测试缺口**。已补：core / app 单测覆盖跨年季度段、同名季度重复、窗外峰值、
  UTC 零点；e2e 覆盖 2027-01-26 跨年账本顺序与 2026-09-20 窗外峰值（`events_modern.spec.ts` 由 15 项增至 16 项），
  原有快照、三语、九档宽度、深浅色 axe、首帧 `Deferred` 与像素风冒烟保留。

- [x] **R10 · P3 · `sw.js` baseline 变更说明与文档同步**。`docs/engineering/performance.md` §5.2 已记录
  落地轮 `sw.js` 5,349 → 5,330 B 与第一轮审核修复后复测的 5,342 B；`s9-events-page-redesign.md` §11
  的「sw.js 5,330 B 不变」已改为「5,349 → 5,330 B」；`perf-budget.json` 的 baseline 已同步到本轮终检产物
  （3,731,803 / 16,884 / 201,900 / 5,342）。

- [x] **R11 · 已确认无问题**。安全：页面纯静态无输入 / 请求 / `inner_html`，外部官网链接来自编译期 core 常量
  且带 `rel="noopener noreferrer"`，译文经 Leptos 转义；错误处理：无 I/O 与异步分支，空流星窗口有固定空句，
  未知日期索引均有范围来源；性能：首帧拆分与 `Deferred` 占位按三语 9 档复测，无新增监听/动画泄漏
  （提醒定时器在 `on_cleanup` 清理）；样式、断点、共享页面名单与 `md-ev-*` 类索引由 `check-structure` 守卫。

## 2. 提交前 TODO

- [x] R01 跨年季度分组修复（core `quarter_groups` + 账本使用 + 设计板 / 文档同步 + 单测 / e2e）
- [x] R02 30 天标尺 / 图例过滤窗外峰值（core `upcoming_in_window` + 文案 + 设计板 + 单测 / e2e）
- [x] R03 读法条改用共享 `ModernReadPath`，删除重复 DOM / CSS / 文件并同步类名索引与 e2e
- [x] R04 峰值单元格恢复 `sr-only` 完整读屏句
- [x] R05 三语改版措辞 / 季度脚注修正并清理死词条与空季分支
- [x] R06 `:hover:not(:disabled)`；R07 `NEXT` 字号 token 化
- [x] R08 纯逻辑 / 时间换算 / ZHR 格式统一下沉并修正文档
- [x] R09 补 core / app / e2e 动态日期回归
- [x] R10 同步 `performance.md` 与设计文档的 `sw.js` baseline 表述
- [x] 提交前执行 `cargo make check` / `cargo make ci`（含 size-check）并确认 `perf-budget.json` 基线
      （2027-01-01 修复后 `cargo make ci` 通过，`CI_EXIT=0`；68 项资源均在预算内：主包 wasm raw 19,667,626 B / br 3,731,803 B、
      样式表 br 201,900 B、JS 胶水 16,884 B、`sw.js` 5,342 B、`decode-worker.js` 2,896 B）
- [x] 提交时按本轮修复与原始落地整理提交说明（变更文件见 `git status`）

## 3. 验证记录

- [x] `cargo fmt --all --check`：通过。
- [x] `HAM_BUILD_MODE=agent cargo make i18n-pack` + `i18n-check`：通过（三语各 11,642 条、覆盖率 8,674 / 8,674 100%、
      无死条目、中文释义唯一、运行时语言包一致）。
- [x] `HAM_BUILD_MODE=agent cargo make check-ui`、`check-structure`（类名索引 8,421 个 / 293 组、127 个 kit 分片、文档内链可解析）、
      `e2e-check`（554 条 journey）：通过。
- [x] Rust：`cargo clippy -p ham-web-core -- -D warnings`（通过）、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`（通过）、
      `cargo test -p ham-web-core events::`（12 项通过）、`cargo test -p ham-web-core meteor_showers::`（14 项通过）、
      `cargo test -p ham-web-app events`（11 项通过）。
- [x] 浏览器：`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/events_modern.spec.ts --reporter=line`：16 passed（56.9s），
      含新增跨年账本顺序与 2026-09-20 窗外峰值用例、三语 × 9 档宽度、深浅色 / 三语 6 组 axe、首帧 `Deferred` 与像素风旧版冒烟。
- [x] `cargo make ci`：`CI_EXIT=0`（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内；
      主包 wasm raw 19,667,626 B / br 3,731,803 B、样式表 br 201,900 B、JS 胶水 16,884 B、`sw.js` 5,342 B、`decode-worker.js` 2,896 B）。
- [x] 全量 e2e 未另跑（按范围只跑受影响的 `events_modern.spec.ts`；全量回归由收口门禁负责）。

## 4. 第二轮审核（2027-01-02，未提交变更）

审核范围：`feat/s9` 上相对 HEAD 的全部未提交改动（36 个文件，`+5095 / -96`）。第一轮 R01–R11 的跨年季度顺序、30 天窗外峰值、共享读法条与峰值 `sr-only` 本轮源码与回归仍成立。本轮无 P1。

- [x] **R12 · P2 · `<480` 给默认正文面板内的追踪导语加了左右内距**。已改：从 `127-events.css` 的 `<480` 选择器去掉 `.md-ev-follow-intro`，flush 行的 12px 内距保留；`modern-classes.md` 把 `md-ev-follow-intro` 规则数改为 1。回归：`events_modern.spec.ts` 在各档宽度断言追踪面板正文 `padding-left` 为 14px、导语自身左右 padding 为 0；3030 端口 390px 实测导语与编号卡左缘同为 39px。

- [x] **R13 · P3 · 设计文档仍写落地前基线**。已改：`s9-events-page-redesign.md` 功能基线改到 `pages/events/pixel.rs`；过期「未改产品」句改为设计板落板当时未改、2027-01-01 已按 §11 落地；§8.1「未改」标明是落板当时。

- [x] **R14 · P3 · `performance.md` 仍是落地初值**。已改：§5.2 落地段改为 104 个 `md-ev-*`、类名索引 8,421 / 293 组、`modern/` 14 个文件、62 条 `knowledge.ev-*`。

- [x] **R15 · P3 · 浅色夜窗与设计文档「亮色也保持深色屏」不一致**。已改：不另造始终深色的屏；§5.1 改为跟仪器屏 token，浅色是冷灰屏 `#e7edf7`；§11 登记同一取舍。3030 端口浅色实测夜窗底 `rgb(231, 237, 247)`。

- [x] **R16 · P3 · 闸门脚注和追踪导语写死「十场 / 六个」**。已改：三语词条改为 `{}` 占位；`gate_note_text` / `follow_intro_text` 用 `tf` 填入 `HAM_EVENTS` / `TRACKING_LINKS` 长度。单测与 e2e 按当前 10 / 6 断言。

- [x] **R17 · P3 · 两套皮肤写入倒计时的活动名语言不一致**。已改：像素风「加入提醒」改为 `core_text_tracked(e.name)`，Toast 同步用译名。e2e 覆盖现代风与像素风英文界面写入 `Event: Winter Field Day`。

- [x] **R18 · P3 · 现代风未覆盖流星空态 / 峰值当天**。已改：core 单测 `timetable_on_2026_03_01_is_empty`；e2e 冻结 2026-03-01 断言固定空句且无夜窗 / 无行，冻结 2026-12-14 断言「峰值今天（12/14）」。`events_modern.spec.ts` 由 16 项增至 20 项。

## 5. 第二轮提交前 TODO

- [x] R12 去掉 `<480` 对 `.md-ev-follow-intro` 的左右 padding，并同步类名索引与 390px 内距断言
- [x] R13 修正设计文档过期基线与「未改产品」句
- [x] R14 更新 `performance.md` 落地计数
- [x] R15 登记浅色夜窗跟仪器屏 token，并改正设计文档 §5.1
- [x] R16 闸门脚注与追踪导语数量改为源表长度派生
- [x] R17 两套皮肤加入提醒统一写译名
- [x] R18 补现代风流星空态 / 峰值当天 e2e 与 core 空表单测
- [x] 提交前执行 `cargo make check` / `cargo make ci`（含 size-check）并确认 `perf-budget.json` 基线
      （2027-01-02 第二轮修复后 `cargo make ci` 通过，`CI_EXIT=0`；68 项资源均在预算内：主包 wasm raw 19,688,007 B / br 3,738,231 B、
      样式表 br 201,802 B、JS 胶水 16,851 B、`sw.js` 5,322 B、`decode-worker.js` 2,896 B）

## 6. 第二轮验证记录

- [x] `cargo fmt --all`：通过。
- [x] `HAM_BUILD_MODE=agent cargo make i18n-pack` + `i18n-check`：通过（三语各 11,642 条、覆盖率 8,674 / 8,674 100%、
      无死条目、中文释义唯一、运行时语言包一致）。
- [x] `HAM_BUILD_MODE=agent cargo make check-ui`、`check-structure`（类名索引 8,421 个 / 293 组、127 个 kit 分片、文档内链可解析）、
      `e2e-check`（554 条 journey）：通过。
- [x] Rust：`cargo clippy -p ham-web-core -- -D warnings`（通过）、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`（通过）、
      `cargo test -p ham-web-core meteor_showers::`（15 项通过，含 2026-03-01 空表）、
      `cargo test -p ham-web-app events`（11 项通过）。
- [x] 浏览器：`E2E_BASE_URL=http://127.0.0.1:3030 npx playwright test tests/events_modern.spec.ts`：20 passed（58.5s），
      含空窗口、峰值当天、两套皮肤英文提醒译名、390px 追踪导语内距。3030 端口人工核对：闸门脚注 / 追踪导语数量已派生、
      390px 导语与编号卡左缘对齐、浅色夜窗为冷灰屏。
- [x] 横向排版：`mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts` 像素风 6 项全绿；现代风 `mobile_overflow` 3 项全绿。
      现代风 `i18n_layout` 在 3030 开发服红在 `/iota`、`/power-supply`、`/radiogram`，不含 `/events`；开发服没有
      `postbuild` 才生成的知识库词典，英文 / 西文档仍露出中文原文，属已知环境限制。`/events` 三语 × 9 档版式已由
      `events_modern.spec.ts` 覆盖。
- [x] `cargo make ci`：`CI_EXIT=0`（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内；
      主包 wasm raw 19,688,007 B / br 3,738,231 B、样式表 br 201,802 B、JS 胶水 16,851 B、`sw.js` 5,322 B、`decode-worker.js` 2,896 B）。
- [x] 全量 e2e 未另跑（按范围只跑受影响的 `events_modern.spec.ts` 与横向排版审计；全量回归由收口门禁负责）。
