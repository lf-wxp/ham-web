# 中继台与数字网关现代风落地与审核追踪

审核基线：`pages/repeater/` 现代风重构（`repeater.rs` 拆为 `mod.rs` / `pixel.rs` + `modern/`、共享 `lookup.rs` / `horizon.rs`、
`ham_web_core::repeater` 派生元数据与纯逻辑、`kit/131-repeater.css`、三语 `knowledge.rpt-*`、`repeater_modern.spec.ts`）。
设计见[中继台与数字网关页重设计方案](s9-repeater-page-redesign.md)，现代风规范见[现代风规范](../../ui/modern.md)，
设计说明清理口径见[产品页文案清理](s9-product-copy-cleanup.md)，体积预算见[性能规范](../../engineering/performance.md)。
本页记录第一轮未提交变更审核发现、修复落点、提交前 TODO 与复核状态；逐项状态可持续勾选追踪。

图例：`[x]` 已修复并有复核依据；`[ ]` 仍开放。级别沿用 P1 / P2 / P3 口径。

## 1. 审核发现与修复（2027-01-02）

审核范围：`feat/s9` 上相对 HEAD 的全部未提交改动（56 个文件，+4,722 / −235）。对照设计板
`docs/design/modern/s9/src/pages/pg_repeater.js` 与 `docs/design/modern/s9/style/page-specific.css` 的 `.s9-rpt-*` 段
（L93307 起）逐项读源码核对。本轮无 P1。

- [x] **R01 · P2 · 零结果国家显示成「筛选无命中」文案**。`lookup_results.rs` 原先只按
  `total == 0` 输出 `.md-rpt-no-match`「没有匹配的呼号或城市」：某国家查询成功但 `payload.results` 为空
  （筛选词也为空）时也落在这一支。设计板 `pg_repeater.js:565` 规定「失败 / 无数据 → 固定空态文案（EmptyState）」，
  `:567` 才是「筛选无命中 → 建议补一行『没有匹配的呼号或城市』」。已改：`modern/lookup_results.rs`
  在 `failed` 之外增加 `payload.results.is_empty()` 分支，两者都渲染 `EmptyState`（`radio.lookup-failed-or-no`），
  只有原结果非空且被筛选筛空时才写 `.md-rpt-no-match`；查询条计数与步骤仍显示真实 0 条口径。
  回归：`repeater_modern.spec.ts` 新增「失败与无数据给固定空态，失败重查不残留旧计数」断言无数据国家走空态、
  不出现 `.md-rpt-no-match`。

- [x] **R02 · P2 · 筛选路径重复克隆与未挂防抖**。原 `lookup.rs::filtered()` 每次调用都克隆整批
  `Vec<Repeater>`（≤500 行 × 8 字符串），被 4 个独立响应式闭包各自调用（面板 meta、查询条计数、步骤 3、
  结果区 `Memo`），随后 `shown` 再克隆已筛行、`<For>` 再克隆整批 `ResultRow`。已改：
  - `lookup.rs` 新增不克隆行的 `filtered_count_with` / `filtered_with` / `export_with`，`filtered()` / `export()`
    保持像素风与导出的实时 `filter` 语义；计数文案（`labels.rs` 的 `desk_meta_text` / `records_text` / `step_value`）
    全部改走 `filtered_count_with`，只做 `matches_filter` 计数，不复制行。
  - `modern/lookup_panel.rs` 用 `crate::debounced::use_debounced(state.filter, SEARCH_DEBOUNCE)` 生成筛选词防抖副本，
    计数、流程条、结果区与导出共用这一份（`RptLookupResults` / `RptLookupChirp` / `RptLookupQuery` / `RptLookupSteps`
    传 `query: RwSignal<String>`），输入框仍绑实时 `state.filter`，保证「屏幕上的结果 = 导出的结果」；
    像素风保持即时筛选不变。
  - `ResultRow.repeater` 改为 `Arc<Repeater>`：`RptLookupResults` 的 `filtered` 为
    `Memo<Option<(String, Vec<Arc<Repeater>>)>>`，逐帧补齐（`grow_cap_per_filter`）与 `<For>` 刷新只克隆引用，
    不整批复刻行数据。
  回归：e2e 筛选 / 计数 / 导出用例保持通过（筛选防抖 150ms 由 `expect` 自动等待）；新增「导出 0 条不下载文件」用例
  同时验证防抖副本下导出与屏幕结果一致。

- [x] **R03 · P2 · 设计期实现契约文案泄漏**。`knowledge.rpt-desk-intro` 三语保留了设计板
  `pg_repeater.js:475` 的「整页只有这一块会发请求与写文件」（en `This is the only block on the page that makes a request or writes a file` /
  es `Es el único bloque de la página que hace peticiones o escribe archivos`），属于 `modern.md` §5.3 的
  「实现 / 数据契约说明」，且 `s9-product-copy-cleanup.md` 的保留清单只登记了 `rpt-path-foot` 的「进页不请求，点查询才发」
  与脚注口径。已改：三条词条删去该句，改为读者语言（「顺序固定的四步：选国家 → 查询 → 筛选 → 导出或画地平线；…」）；
  `repeater_modern.spec.ts` 的 `DESIGN_LEAKS` 增加「会发请求与写文件」；`s9-product-copy-cleanup.md` 的 `/repeater` 行同步。

- [x] **R04 · P3 · 失败重查后残留旧计数与旧步骤值**。`run()` 失败时保留旧 `payload`，`lookup_results.rs`
  已显示失败空态、面板 meta 显示「查询失败」，但查询条计数（只看 `payload.is_some()`）与步骤 1–3
  仍显示上一批的「China · 共 6 条」「6 条 / 6 / 6」。已改：`labels.rs::step_value` 在 `failed` 时把步骤 2–4
  回落 `—`（步骤 1 仍显示当前国家）；`lookup_query.rs` 的查询条计数在 `failed` 时隐藏；筛选输入与 CHIRP 子面板
  按旧页行为保留（payload 未清，可重试）。回归：新 e2e 用例断言失败重查后 `.md-rpt-step em` 为 `["Fail", "—", "—", "—"]`、
  查询条计数为 0 个。

- [x] **R05 · P3 · 读数带字面偏离设计板**。设计板 `pg_repeater.js:210-215` 与产品三处字面不一致：
  1. 读数 1 小注：设计板 `异频 / 频差 / 亚音 / 回波`，产品原用 core 全称拼串（`异频中继 / 频差 / 亚音 CTCSS / 回波`）。
     已改：新增 `knowledge.rpt-readout-principles-note`（zh `异频 / 频差 / 亚音 / 回波`、en `Duplex / Offset / CTCSS / Echo`、
     es `Dúplex / Desplazamiento / CTCSS / Eco`），`labels.rs::readout_principles_note` 直接取词条；app 单测同步。
  2. 读数 4 单位与读数 3 标签保留产品现值（zh `座` / `互联网语音网关`）并在此登记为有意取舍：`i18n-check`
     要求中文释义唯一（反向索引），`台` 已被 `knowledge.rvw-unit-rig`（en `rigs`）占用、`互联网网关` 已被
     `common.internet-gateway`（en 单数 `Internet gateway`）占用；复用会把英 / 西语读数改成 `rigs` / `Internet gateway`，
     故不改中文、不新增重复词条，并在 `s9-repeater-page-redesign.md` §10.1 记入。

- [x] **R06 · P3 · 原地切语言时地平线按钮 `aria-label` 不更新**。`modern/horizon_cell.rs` 原在组件体一次性
  `tf("radio.horizon-draw-aria", …)` 得静态字符串，切 en / es 后可见「画出 / 已选中」更新而读屏名停在旧语言。
  已改：`aria_label=Signal::derive(move || tf("radio.horizon-draw-aria", &[&aria_callsign, &aria_frequency]))`。
  回归：`repeater_modern.spec.ts`「原地切换语言」用例在 390px 查询后用三语 `radio.horizon-draw-aria` 精确匹配行内按钮。

- [x] **R07 · P3 · 03 查询台内标题层级跳级**。`modern/lookup_horizon.rs` 的地平线标题原为 `<h4>`，直接挂在面板
  `<h2>` 下（设计板先有 sr-only h3）。已改：`<h4>` → `<h3>`，`131-repeater.css` 的 `.md-rpt-horizon-head h4` 同步为 `h3`
  （字号 / 字重不变）。

- [x] **R08 · P3 · 协议徽标色按下标写死**。`modern/net_card.rs` 原 `index 1 → blue`、`3 → gold`，core 表顺序一变即错色。
  已改：`ham_web_core::repeater` 新增 `digital_kind_tone(kind)`（热点金 / TDMA 蓝 / 其余中性，与 `digital_hotspot_count`
  一样从协议字段派生）并加单测 `kind_tones_follow_the_protocol_fields`；`net_card.rs` 改调该函数；app 单测
  `metadata_lines_up_with_the_core_tables` 断言四张卡的色调顺序为 `["", "blue", "", "gold"]`。

- [x] **R09 · P3 · 失败 / 无数据 / 空国家 / 导出 0 条无 e2e**。已补 3 个用例（`repeater_modern.spec.ts` 由 18 项增至 20 项）：
  ① 失败查询与无数据国家的固定空态 + 失败重查清旧计数 / 步骤；② 空国家只弹提示（`common.enter-a-country-region`）
  且不发请求；③ 筛选无命中导出 0 条不触发下载、摘要写「已导出 0 条」且不列文件名。另在「原地切换语言」用例加
  地平线按钮无障碍名断言、在结构用例加读数单位 / 小注词条断言，并把「会发请求与写文件」加入 `DESIGN_LEAKS`。

- [x] **R10 · P3 · 文档小错与无关格式噪声**。`ROADMAP.md` 的 `/repeater` 行把「§10–§12」改为「§10–§11」并补充审核文档链接、
  词条 / 单测 / e2e 数量更新（61 条 `knowledge.rpt-*`、`repeater` 单测 7 项、现代风 spec 20 项）；还原
  `data/i18n/{en,es}/knowledge.json` 中顺手重排的 `knowledge.gr-zoom-*` 两行（单行还原，无语义变化）；
  `s9-repeater-page-redesign.md` §10 / §10.1 / §11、`s9-product-copy-cleanup.md`、`docs/README.md` 与本页同步。

- [x] **R11 · 已确认无问题**。安全：文本经 Leptos 转义、无 `inner_html`，查询参数 `encode_uri_component`，
  下载文件名走 `file_slug` 只留 ASCII 字母数字，无 URL / 存储写入；逻辑其余路径（防并发、失败置 `failed`、查询中保留旧结果、
  导出跳过摘要、地平线高度记忆 / 校验 / 圆环契约、像素风旧版）与设计板一致；性能：`Deferred` 占位 + 观察器守卫、
  `grow_cap_per_filter`、`use_media_query` 单套视图、仅 hover 边框过渡；无障碍：`Field` 关联、`aria-current`、`role=status`、
  `role=list`、形状 `aria-hidden`，axe 6 组 0 违规。

## 2. 提交前 TODO

- [x] R01 零结果国家与失败一样走固定空态；筛选无命中文案只在原结果非空时出现
- [x] R02 计数走不克隆的 `filtered_count_with`；现代风筛选挂 `use_debounced`（计数 / 步骤 / 结果 / 导出共用防抖副本）；`ResultRow` 用 `Arc` 共享
- [x] R03 三语 `knowledge.rpt-desk-intro` 删去「整页只有这一块会发请求与写文件」，加入 `DESIGN_LEAKS` 与清理文档
- [x] R04 失败重查时查询条计数隐藏、步骤 2–4 回落 `—`
- [x] R05 读数 1 小注改短词词条；读数 4 单位 / 读数 3 标签保留并登记 §10.1（词典中文释义唯一约束）
- [x] R06 地平线按钮 `aria_label` 改响应式并加原地切语言断言
- [x] R07 地平线标题 `h4 → h3`（组件 + CSS）
- [x] R08 `digital_kind_tone` 下沉 core 派生 + 单测，`net_card` 不再按行下标取色
- [x] R09 补失败 / 无数据 / 空国家 / 导出 0 条 e2e（20 项）
- [x] R10 文档节号 / 计数同步，还原 `gr-zoom-*` 格式噪声，新增本审核追踪文档并登记索引
- [x] 提交前执行 `cargo make ci`（check + release 前端构建 + size-check）并把 `perf-budget.json` 基线与
      `docs/engineering/performance.md` §5.1 的实测值同步到本轮终检产物
      （2027-01-02 修复后 `cargo make ci` 通过，`CI_EXIT=0`；68 项资源均在预算内：主包 wasm raw 19,969,142 B / br 3,786,725 B、
      样式表 br 209,086 B、JS 胶水 16,869 B、`sw.js` 5,321 B；baseline 已同步为 3,786,725 / 16,869 / 209,086 / 5,321）

## 3. 验证记录

- [x] `cargo fmt --all --check`：通过。
- [x] `node scripts/guards.mjs i18n-check`：通过（三语各 11,882 条、中文释义唯一、无死条目、运行时语言包与源一致）；
      `knowledge-i18n-check`：通过；`HAM_BUILD_MODE=agent cargo make i18n-pack`：已重新生成运行时语言包。
- [x] `cargo make check-ui`、`cargo make check-structure`（类名索引 8,800 / 297 组、131 个 kit 分片、断点与文档内链）：通过。
- [x] Rust：`cargo clippy -p ham-web-core -- -D warnings`（通过）、
      `cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`（通过）、
      `cargo check -p ham-web-server`（通过）；`cargo test -p ham-web-core --lib repeater`（15 项通过，含新增
      `kind_tones_follow_the_protocol_fields`）、`cargo test -p ham-web-app repeater`（4 项通过）。
- [x] 浏览器：`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/repeater_modern.spec.ts tests/repeater_chirp.spec.ts tests/repeater_horizon.spec.ts`：
      36 passed（现代风 20 项 + `repeater_chirp` / `repeater_horizon` 16 项，含三语 × 11 档、6 组 axe、首帧 `Deferred`、
      原地切语言无障碍名、失败 / 无数据 / 空国家 / 导出 0 条、像素风旧版）。
- [x] `cargo make ci`：`CI_EXIT=0`（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内；
      主包 wasm raw 19,969,142 B / br 3,786,725 B、样式表 br 209,086 B、JS 胶水 16,869 B、`sw.js` 5,321 B）。
- [x] 全量 e2e 未另跑（按范围只跑受影响的 3 个 repeater spec；全量回归由收口门禁负责）。
