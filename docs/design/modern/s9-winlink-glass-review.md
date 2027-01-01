# Winlink 现代风落地与全站毛玻璃材质审核与修复追踪

审核基线：`266c9582` 之后工作区里尚未提交的变更（Winlink 现代风落地 + 全站毛玻璃材质，共 69 个暂存文件）。
Winlink 设计见 [Winlink 无线邮件页重设计方案](s9-winlink-page-redesign.md)，现代风规范见[现代风规范](../../ui/modern.md)，
设计取舍见[设计决策](../../ui/decisions.md)，体积预算见[性能规范](../../engineering/performance.md)。
本页只记录本轮审核发现、修复落点、优先级与复核状态；逐项状态可持续勾选追踪。

图例：`[x]` 已修复并有复核依据；`[ ]` 仍开放。级别沿用[代码质量规范](../../engineering/code-quality.md)的 P1 / P2 / P3 口径。

## 1. 审核发现与修复

- [x] **R01 · P1 · 毛玻璃外壳与浮层对比度回归**。原方案把 `.md-nav` / `.md-dock` / `.md-bar` 改为
  `--md-surface` 78% + `blur(14px) saturate(1.4)`、浮层改为 86% + `blur(18px) saturate(1.4)`。
  `.md-dock` 原用不透明 `--md-surface` 并注明「底层行动色不能透过来降低导航文字对比度」；按最坏背景合成，
  浅色主题 `--md-fg-muted` 压在 78% 外壳 + 行动色上约 4.07:1、压在大片深色内容上约 3.32:1，
  深色主题压在亮绿 / 金 / 白内容上约 3.92 / 3.71 / 3.22:1，均低于 AA 4.5:1；浮层 86% 最坏也会跌到约 4.06–4.3:1。
  `axe` 与按祖先背景合成的检查都覆盖不到滚动内容从玻璃下方经过的场景。
  已改：外壳档 78% → **92%**、浮层档 86% → **96%**，同步产品 `crates/app/style/modern/tokens.css`、
  S9 设计板 `docs/design/modern/s9/style/tokens.css` 与 `press.mjs` 生成的 `s9-embed-base.css`；
  规范与设计文档同步（`docs/ui/modern.md`、`s9-console-design-spec.md`、`s9-console-design-structure.md`）。
  最坏背景（纯黑 / 纯白）实测：外壳 92% 下实际使用的文字 token 最低 **4.61:1**（浅色 `--md-blue-ink`，
  `--md-fg-muted` 4.69:1；深色最低 5.21:1）；浮层 96% 下全部文字 token 最低 **4.62:1**（浅色 `--md-green-ink`；
  深色最低 5.77:1）。新增 `e2e/tests/modern_a11y.spec.ts`「毛玻璃外壳与浮层的对比度」：
  深浅主题分别按纯黑 / 纯白极端背景逐 token 断言 ≥4.5:1，并钉住两档不透明度为 92% / 96%。
- [x] **R02 · P2 · `.md-wlk-mode-group-note` 中文 10px 违反字号规则**。`kit/126-winlink.css` 的分组计数
  （`3 种 / 2 种 / 1 种`）写死 `10px`，与文件头「含汉字的小字 12px 起（`--md-text-xs`）」及
  [现代风规范](../../ui/modern.md)冲突；e2e 的汉字最小字号扫描列表漏了该选择器。
  已改：`font-size: var(--md-text-xs)`；`e2e/tests/winlink_modern.spec.ts` 的 `leaves` 列表补
  `.md-wlk-mode-group-note`。
- [x] **R03 · P2 · 两条工作流混在同一暂存且文档自相矛盾**。原 §12 注写毛玻璃改动「不进本页提交」，
  但两条工作流的 69 个文件全部已暂存；`performance.md` 把预算增量全部归因于 Winlink，实测基线实际包含
  毛玻璃的体积变化。已改：`s9-winlink-page-redesign.md` §12 注改为指向本追踪页并说明毛玻璃属独立工作流；
  `docs/engineering/performance.md` 的预算条目补记本次同工作区的毛玻璃 token / 文档改动；
  提交时仍建议按两条工作流拆成两笔提交（见 §2 TODO）。
- [x] **R04 · P2 · 毛玻璃改动缺少验证与性能记录**。此前全站样式改动没有对应 e2e、对比度实测或性能说明。
  已改：新增 R01 的对比度 e2e 用例；`docs/ui/modern.md` 记录两档最坏背景实测值与 token 约束；
  `crates/app/style/modern/tokens.css` 注释写明取值依据；设计板 token 注释与生成物同步（`press-check` 通过）；
  `performance.md` 记录毛玻璃不进入内容面、常驻外壳只保留单层 `backdrop-filter`（内容面板 / 卡片仍不透明）。
- [x] **R05 · P3 · `derived_from` 摘词测试过弱，元数据契约未对齐**。原 `derived_from` 只检查每个字
  在原文任意位置出现过，不检查顺序与归属；`WINLINK_CHAIN_META` 的跨条目拼接短语、
  `常与 ARQ 结合` 与 `灾害断网` 乱序 / 不在单条原文里也能通过。
  已改：`crates/core/src/winlink.rs` 的 `derived_from` 改为**单条原文内的有序子序列**（忽略空白与标点，
  可省略修饰、不可重排或替换），新增 `derived_from_requires_source_order` 单测；
  链路 `note` 与分发单 `value` 改为逐条检查「存在某一条原文满足」，不再拼接全部原文；
  链路 `name` 明确为编辑短名（由界面词条本地化，不参与摘词断言）。
  同步改元数据与三语词条：C6 摘词 `常与 ARQ 结合` → `ARQ 与 FEC 结合`、T1 摘词 `灾害断网` → `互联网中断`、
  链路摘词 `声卡 或 硬件 TNC` → `电脑声卡（或 TNC）`、分发单值 `声卡 / 硬件 TNC` → `声卡（或 TNC）`；
  `labels.rs` 映射、Rust 单测预期、e2e 夹具同步。
- [x] **R06 · P3 · `WinlinkModeGroupMeta.en` 未被产品使用且与词条双源**。产品分组标签只取 `letter` + i18n 词条，
  中文词条又内嵌了 `/ SOUNDCARD` 等英文，`en` 字段无人渲染且可能漂移。已改：从 `WinlinkModeGroupMeta`
  删除 `en` 字段与对应断言，注释写明完整显示文案只由界面词条提供。
- [x] **R07 · P3 · 文案守卫与占位符断言只覆盖中文默认语言**。`reader_copy_has_no_design_notes`
  等测试只调 `t()`（默认中文），en / es 的设计期措辞、残留中文与占位符不一致无法在单测暴露。
  已改：`pages/winlink/modern/tests.rs` 新增 `page_keys_resolve_in_every_locale`，直接读三语源词典
  （`data/i18n/{lang}/*.json`）逐 key 核对存在性、非空、en / es 不含中文、占位符个数（含复数各变体）与中文一致。
- [x] **R08 · P3 · e2e 规格手抄大量源数据（保留不修）**。`winlink_modern.spec.ts` 将 34 段原文、三语词条与
  元数据表复制进夹具，维护成本偏高；但这是 S9 页面验收用例刻意与设计 / core 逐字对照的假绿防线
  （测试不自动跟随产品改动）。处置：保留现状，改由本页与单测共同守住数据契约；若后续再改文案，同步更新夹具。
- [x] **R09 · 已确认无问题**。安全：页面纯静态，无输入 / 存储 / 请求 / `inner_html`，译文与摘词经 Leptos 转义，
  无新增安全面；错误处理：无新增异步 / I/O 路径，未知摘词 / 分组 / 语言均有回落，无缺口；
  性能：`Deferred` 占位 `64rem / 27rem / 22rem` 均低于实测下限，首帧拆分合理；样式 / 字号 / 断点 / 共享页面名单
  与 emcomm 等既有 S9 页一致，三语 102 条词条齐全且无语义重复，Rust 格式与静态守卫通过。

## 2. 提交前 TODO

- [x] R01 毛玻璃两档不透明度与最坏背景对比度修复，产品 / S9 / Pixel PRESS 生成物同步
- [x] R01 新增加粗对比度 e2e 回归（深浅主题 × 黑白极端背景）
- [x] R02 `.md-wlk-mode-group-note` 改 12px 并补 e2e 汉字字号扫描
- [x] R03 修正 Winlink 设计文档与性能文档的工作流 / 预算归因，文档互链
- [x] R04 毛玻璃验证与取值依据写入规范文档与 token 注释
- [x] R05 强化摘词派生测试并修正不符合契约的元数据、三语词条、单测与 e2e 夹具
- [x] R06 删除未使用的 `WinlinkModeGroupMeta.en` 并更新契约说明
- [x] R07 增加三语源词典单测守卫
- [x] R08 记录 e2e 夹具保留现状的理由
- [ ] 提交时将工作区分成两笔提交：① Winlink 现代风落地（`pages/winlink/`、`core/winlink.rs`、`126-winlink.css`、三语 `knowledge.wlk-*`、Winlink 单测 / e2e、Winlink 文档）；
      ② 全站毛玻璃材质（`tokens.css`、`01-base` / `02-question` / `04-overlay` / `06-polish` / `09-page-head` / `11-tables` / `20-trend` / `legacy-utilities`、
      S9 与 PIXEL PRESS 设计板、`modern.md` / `s9-console-design-spec.md` / `s9-console-design-structure.md`、对比度 e2e），避免把两条工作流混在同一个提交里
- [x] 提交前执行 `cargo make ci` 并在最终树确认体积基线与 `perf-budget.json` 一致
      （2027-01-01 复测：主包 wasm raw 19,595,960 B / br **3,715,895 B**、样式表 br **200,198 B**、JS 胶水 **16,870 B**、`sw.js` **5,349 B**、`decode-worker.js` **2,896 B**，
      68 项资源均在预算内；`perf-budget.json` 与 `performance.md` §5.1–§5.2 基线已同步）

## 3. 验证记录

- [x] 静态守卫：`cargo fmt --all --check`、`node scripts/guards.mjs check-ui`、`check-structure`、
      `e2e-check`、`i18n-check`、`press-check`、`readme-check` 全通过（`check-structure` 报 8,317 个 `md-*` 类 / 126 个 kit 分片 / 文档内链通过；
      `i18n-check` 报三语各 11,580 条、中文释义唯一、无死条目、运行时包与 `data/i18n` 一致）。
- [x] Rust 单测：`cargo test -p ham-web-core winlink`（10 项）、`cargo test -p ham-web-app winlink`（7 项）。
- [x] 设计板生成物：`docs/design/modern/s9/style/tokens.css` 更新后由 `press.mjs build` 重新生成
      `s9-embed-base.css`，`press-check` 通过。
- [x] 浏览器回归（3000 端口开发服）：
      `e2e/tests/winlink_modern.spec.ts` 13 项与 `e2e/tests/i18n_plural.spec.ts` 2 项共 **15 passed**；
      `e2e/tests/modern_a11y.spec.ts` **18 passed**（含新增“毛玻璃外壳与浮层的对比度”深浅 2 项）。
- [x] 全量 `cargo make ci`（check + release 前端构建 + size-check）通过，`CI_EXIT=0`，68 项资源均在预算内；
      基线同步见上条与 `docs/engineering/performance.md` §5.1–§5.2。
- [x] 文案收缩同步：`docs/design/modern/s9-product-copy-cleanup.md` 的 `/winlink` 行登记摘词收紧；
      `docs/design/modern/s9-winlink-page-redesign.md` §12 注改链本页并重写工作流 / 提交口径。
