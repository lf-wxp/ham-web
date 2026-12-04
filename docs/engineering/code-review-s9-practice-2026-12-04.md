# 代码审查追踪：现代风练习页 s9 还原（feat/s9）

> 审查日期：2026-12-04 · 分支 `feat/s9` · 范围：45 个已暂存文件（+1973 / −735）+ 7 个未暂存的设计板文件
> 性质：一次变更的审查与修复追踪（历史记录），不是规范。
> 两轮审查：第一轮 F1–F10（作者自查），第二轮 M / S / D 系列（独立审查，本文件主体）。
> 第二轮已修复并验证：M1–M5、S1–S12、D1–D4 全部关闭（D 系列经与「设计板收藏集」并行工作流交接后复核）。

## 变更概览

现代风练习页按设计板 S9 1:1 还原：判分改为显式「提交答案」；新增右栏 PRACTICE RIG 仪器面板
（真实会话读数：分类 / 题序调谐 / 三 LED / S 表 / 10 分类频谱）；练习页计时器移除；筛选胶囊迁入
设置弹窗；新增 `IconXs` / `Compact` 按钮档；新增 i18n 词条（三语齐全）；4 个 e2e spec 契约同步。
未暂存部分是与练习页无关的设计板「收藏集」页（`pg_bookmarks`）。

## 产品决策（已确认，不再当缺陷处理）

| 决策 | 内容 |
| --- | --- |
| 提交语义 | 现代风下**只有提交过的题才计入**错题本 / 统计 / 连对 / 进度条；选了没提交就切题，不记录，也不进断点续做。像素风语义不变（单选选完即判、多选点卡内检查） |
| 计时器 | 练习页**两套皮肤**都不再计时（计时只属于考试）。`learning.practice-timer` 词条随之删除 |
| 现代风练习页的能力收敛 | 不再有朗读解析、法规链接、「显示正确答案」入口与卡头朗读按钮（设计板没有）；`mark_peeked` 在现代风下不会触发。键位提示条删除，快捷键只在设置弹窗里列出 |
| 快捷键 | 没有全局 Enter 提交；`Enter` 仍是「打开跳题搜索」。键盘用户 Tab 到「提交答案」，提交后焦点移到解析卡 |

## 第二轮：问题清单与修复追踪

### 🛑 必须修复

| ID | 位置 | 问题 | 状态 |
| --- | --- | --- | --- |
| M1 | `pages/practice/store.rs`、`view.rs` | 现代风下选了答案不提交就切题，`commit_current` 照样记入错题本 / 统计 / S 表 / 频谱 / 连对，与「选择不算作答」矛盾 | ✅ `PracticeStore` 新增 `require_submit` / `submitted`（按题 key 的集合）；`commit_current` 在显式提交模式下跳过未提交的题；进度条 `answered_count`、断点保存、断点恢复都按同一口径 |
| M2 | `kit_modern/practice_explain.rs`、`view.rs` | 关闭「显示解析」后，卡内判分行被隐藏、解析卡也不渲染，现代风练习页没有任何判分文字（读屏听不到对错） | ✅ `ModernPracticeExplain` 加 `show_body`：判分标题行始终渲染，「显示答案解析」只管正文 |
| M3 | `docs/ui/modern-classes.md` | 第 80、122 行两处空行把类名索引表截断，后面的行渲染成纯文本 | ✅ 两处空行已删 |
| M4 | `docs/ui/modern.md` | 第 289、313–315 行仍在描述已删除的 `.md-bar-practice` / `.md-next-float` / `.md-rail` | ✅ 删 `.md-bar-practice` / `.md-next-float` / `.md-rail` 的层表行与相关断点描述；顺手清了 `kit.css`、`scrollbar.rs` 里同源的过时注释 |
| M5 | `e2e/tests/modern_ui.spec.ts` | 「筛选胶囊行没有分组竖线」仍断言 `.md-chip-row` 可见，但练习页内唯一的 `.md-chip-row` 在（关着的）设置弹窗里，用例会红 | ✅ 原用例已是空洞断言（竖线类已删），改成守真正的版式契约：题库胶囊在顶部仪器条、筛选胶囊只在设置弹窗 |

### ⚠️ 建议修复

| ID | 位置 | 问题 | 状态 |
| --- | --- | --- | --- |
| S1 | `view.rs`（`Effect` 里 `submitted.set(false)`） | Effect 在渲染之后才跑：切题时新题卡先带着旧的「已提交」渲染一帧（闪判分态） | ✅ 提交态改为 `store.submitted`（按题 key），`Effect` 整体删除；翻回已提交的题仍是判分态 |
| S2 | `store.rs::jump`、`rig_tuner.rs` | 滚轮在首尾题 / 拖拽中重复跳到同一题，`note_question_start()` 反复重置本题计时，答题耗时偏小 | ✅ `store.jump` 目标等于当前题时直接返回，不再重置计时 |
| S3 | `practice_settings_dialog.rs`、`view.rs` | 对像素风有未声明的变化：设置弹窗多出筛选区（页头已有一份）；页头进度文案多了「· 顺序练习」 | ✅ 像素设置弹窗删掉重复的筛选区（三个信号只在现代风分支使用，已注明）；页头进度文案还原。计时器两套皮肤都移除属产品决策，已写入上方「产品决策」 |
| S4 | `practice_bar.rs`、`practice_explain.rs` | 提交后按钮立刻 disabled，键盘焦点丢到 `body`；解析卡是动态插入的 live region，读屏播报不可靠 | ✅ 提交后 `requestAnimationFrame` 把焦点交给 `.md-expl`（`tabindex=-1`）；live region 容器常驻（`empty:hidden`），只换内容 |
| S5 | `rig_tuner.rs` | 旋钮缺 Home / End / PageUp / PageDown 与 `aria-valuetext`；滚轮无条件 `prevent_default` 锁死页面滚动；指针捕获不释放 | ✅ 补 Home / End / PageUp / PageDown 与 `aria-valuetext`；滚轮只在旋钮拿着焦点时接管，`pointerdown` 里手动聚焦。「指针捕获不释放」核实后**不成立**：规范规定 pointerup / cancel 时自动释放，无需处理 |
| S6 | `practice_rig.rs`、`rig_tuner.rs`、`view.rs` | `"PASS LINE S9"`、`"Q {}"`、`"RX"`、`"{} {} / Q {}"` 是字面量，违反「文案走 `t()`」 | ✅ `PASS LINE S9` 复用 `home.readiness-kicker`；`Q` 复用 `learning.rig-q`；新增 `learning.rig-rx`（三语）；题序读数统一走 `q_tag` |
| S7 | `question_card.rs`、4 个调用点 | 新增三个 `Option` 属性没加 `optional_no_strip`，`battle` / `daily_challenge` / `exam` 要手写 `=None`；卡头两段几乎相同的视图复制了两份 | ✅ 三个属性改 `#[prop(optional_no_strip)]`，`battle` / `daily_challenge` / `exam` 的 `=None` 全部删除；卡头两段重复视图合并为一段 |
| S8 | `view.rs` | `PracticeBottomBar` 两个分支各写一遍；「显式提交」注释逐字重复两次；`is_modern_at_mount()` 重复调用 | ✅ 抽出 `bottom_bar` 闭包；`modern` 在组件体取一次；重复注释只留一份 |
| S9 | `rig_tuner.rs`、`practice_rig.rs` | `max_total` / `pass_ratio` 在挂载时 `get_untracked`，注释声称「会重挂」但没有守卫 | ✅ `pass_ratio` 改为随 `bank` 响应；滑块（`max` / 刻度）包进闭包，题量变化时重建 |
| S10 | 本文「产品决策」 | 现代风练习页能力收敛（朗读 / 显示答案 / 键位提示）没有留档 | ✅ 见上方「产品决策」 |
| S11 | `02-question.css` | 新动画（解析卡升起、旋钮指针过渡、选项键缩放）缺 `prefers-reduced-motion` 降级；`.md-knob` 阴影用字面色 | ✅ `.md-knob` 阴影改 `var(--md-shadow-1)`。「缺 reduced-motion 降级」核实后**不成立**：`tokens.css` 的 `.md-root *` 已覆盖整个练习页；hover 在判分后仍可改选，不需要只读限定 |
| S12 | `e2e/tests/` | 缺用例：未提交不计入、提交后改选回到未提交、关闭解析仍有判分行 | ✅ `modern_interact.spec.ts` 新增 4 条：未提交不计入 / 提交后计入、焦点与改选与翻回、关闭解析仍有判分行、旋钮键位与滚轮 |

### 设计板（未暂存，与练习页无关，建议单独提交）

| ID | 位置 | 问题 | 状态 |
| --- | --- | --- | --- |
| D1 | `docs/design/s9/src/runtime/actions.js`（`bm-filter`） | 选择器写成 `tr[data-bm-row]`，板里的行是 `div`，分组筛选无反应、计数恒为 0 | ✅ 并行工作流已把选择器改为 `[data-bm-row]`；复核时用浏览器逐步操作验证 |
| D2 | 同上（`bm-filter` / `bm-unbook` / `bm-load`） | 计数口径不一致（把未加载的行算进去）；选分组会绕过「加载更多」；取消收藏后计数不更新 | ✅ 新增唯一渲染口径 `bmRender`：「加载更多」只放开 `data-extra` 行，分组筛选与之叠加，计数恒为「可见 / 现存」；取消收藏退场后重算。浏览器实测：初始 3/5 → 选「全部」仍 3/5 → 加载 5/5 → 移出一条 4/4，无 pageerror |
| D3 | `docs/design/*.md` | 页面级板数改成 42 / 144 / 14 后，多处仍写 41 / 145 / 13 | ✅ 现行口径处（`page-coverage.md` 开头 / §6 说明 / 验证表、`design-spec.md` §9 自检清单）已改为 42 / 144 / 14；`data-todo.md`、`data-readiness.md` 里带日期的历史记录行与 §5 的分析快照按原样保留 |
| D4 | `pg_bookmarks.js`、`fragments/controls/chipClose.js` | 靠 `.replace('s9-chip-x', …)` 改字符串加类名，脆弱 | ✅ 并行工作流改为 `F.chip` 的 `close` 选项（`tag=div`，不再套按钮、不再 `.replace` 字符串） |

## 第一轮（作者自查）F1–F10

| ID | 级别 | 位置 | 问题 | 状态 |
| --- | --- | --- | --- | --- |
| F1 | 🛑 | `view.rs`（`on_digit`） | 数字键选答案不回「未提交」 | ✅ |
| F2 | 🛑 | `view.rs`（加载 Effect） | 筛选 / 变体重载不重置 `submitted` | ✅（第二轮 S1 改为按题绑定，Effect 整体删除） |
| F3 | ⚠️ | `02-question.css` | `.md-opt-key` 三态色声明两份 | ✅ |
| F4 | ⚠️ | `02-question.css` · `11-tables.css` | 3 处注释与实现不符 | ✅ |
| F5 | ⚠️ | `data/i18n/**` | 9 个 JSON 丢末尾换行 | ✅ |
| F6 | ⚠️ | `bottom_bar.rs` | 像素分支死参数无说明 | ✅ |
| F7 | 💡 | `question_card.rs` | `use_knowledge_i18n()` 放宽为「有分类即挂」 | ✅ |
| F8 | 💡 | `modern-classes.md` | `md-q` 行多余双空格 | ✅ |
| F9 | 💡 | `rig_tuner.rs` | 滚轮 `delta_y == 0` 按 `-1` 处理 | ✅ |
| F10 | 取舍 | 现代风练习页 | 无全局 Enter 提交；计时器移除 | 已写入上方「产品决策」 |

## Todo

- [x] 文档：本文件落库、`docs/README.md` 索引保留
- [x] M1 只有提交过的题才 commit
- [x] M2 关闭解析后仍保留判分标题行
- [x] M3 `modern-classes.md` 空行
- [x] M4 `modern.md` 过时描述
- [x] M5 `modern_ui.spec.ts` 断言
- [x] S1 提交态按题绑定
- [x] S2 同题跳转不重置计时
- [x] S3 像素风弹窗 / 进度文案回退
- [x] S4 焦点 + live region
- [x] S5 旋钮键位 / 滚轮 / 指针释放
- [x] S6 文案走 `t()`
- [x] S7 `optional_no_strip` + 卡头合并
- [x] S8 `view.rs` 去重
- [x] S9 rig 响应式取值
- [x] S10 产品决策留档
- [x] S11 CSS 降级与 token
- [x] S12 补 e2e 用例
- [x] D1–D4 设计板收藏集（复核完成）
- [x] 等价于 `cargo make check` 的各项门禁已逐项跑过（见「修复记录」）；完整 `cargo make check` 提交前再跑一次
- [x] 相关 e2e 已跑（见「修复记录」）；整批回归仍走 `cargo make e2e`（release 口径）
- [ ] 正式提交走 `cargo make ci`（release 构建 + 体积预算）

## 修复记录

- 2026-12-04（第一轮）：F1–F9 修复完成，`cargo make check` 全绿；F10 为产品取舍。
- 2026-12-04（第二轮）：独立审查发现 M1–M5 / S1–S12 / D1–D4；M / S 全部修复，D 移交。
  验证（本地，`CARGO_TARGET_DIR` 隔离的独立构建目录）：
  - `cargo fmt --all --check`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 通过；
  - `cargo test -p ham-web-app -p ham-web-tools`：106 + 229 全绿；
  - `i18n-pack` / `check-i18n` / `knowledge-i18n-check` / `check-ui` / `check-structure` / `check-e2e` / `check-readme` 通过；
  - e2e（对 `trunk serve` 的 3000 端口、本机 Chrome）：`modern_interact`（含 4 条新用例）、`practice_flow`、`modern_breakpoints` 共 56 条；`modern_ui` + `mobile_overflow` + `i18n_layout` 像素档 57 条；
    `E2E_UI_STYLE=modern` 下 `practice_flow` + `mobile_overflow` + `i18n_layout` 16 条 —— 全绿。
  - 复核（D 系列）：`node --check` 两个设计板脚本通过；浏览器里按「选全部 → 加载更多 → 移出」逐步验证计数。
  - 未跑：`cargo make ci`（release 构建 + 体积预算）、Firefox / WebKit。
