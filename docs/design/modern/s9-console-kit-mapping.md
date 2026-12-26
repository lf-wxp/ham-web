# S9 CONSOLE 设计板 → 产品 Kit 落地映射

> **本文回答什么**：设计板里 130 个 `F.*` 组件、15 个模块与 197 张板，落地到 `crates/app/` 时分别对应哪个 Kit 部件、
> 状态与 ARIA 怎么对齐、取值怎么换、哪些**不落地**。
>
> **性质**：**语义对齐契约**，不是改动清单。本轮未修改任何产品代码；设计板的 `s9-*` 类名、`--s9-*` token、
> 字面色值、`S9.*` 运行时**一律不复制进 `crates/app/`**。
>
> **权威**：产品侧现行规则以 `docs/ui/decisions.md §3`、`docs/ui/decisions.md §4`、`docs/ui/modern.md §2`、
> `docs/ui/modern.md §7`、`docs/ui/pixel.md §4`、`docs/ui/pixel.md §10` 与 `AGENTS.md` 硬规则为准；
> 组件清单以 `crates/app/src/ui/README.md` 与 `crates/app/src/kit_modern/mod.rs` 的 `pub use` 为准。
> 本文不重复这些规则，只写「设计板 → 产品」的对应关系。
>
> **配套**：模块边界与依赖见 [`s9-console-design-structure.md`](s9-console-design-structure.md) §3 与附录 A；
> 现行写法见 [`s9-console-design-spec.md`](s9-console-design-spec.md)。

## 1. 产品侧的真实落点（先校正路径）

既有文档曾把「产品 Kit」笼统写作 `crates/app/src/ui/`（`s9-console-design-structure.md §6.3` 已按四层校正），实际映射时必须分清：

| 层 | 路径 | 职责 |
| --- | --- | --- |
| 语义槽派发 | `crates/app/src/kit/` | `is_modern()` / `is_modern_at_mount()` 与 `card_class()` 等 18 个 `*_class()` 工厂；页面只认这一层 |
| 现代风实现 | `crates/app/src/kit_modern/` | 全新 DOM、`md-*` 类名、`--md-*` token；外壳、首页、练习与考试主流程 |
| 共享基础控件 / 像素实现 | `crates/app/src/ui/` | 全站表单控件唯一来源，内部按 `kit::is_modern_at_mount()` 派发现代类名；原计划的 `kit_pixel/` 未实施 |
| 业务组件层 | `crates/app/src/components/` | `PageHeader` / `PageContainer` / `SectionCard` / `StickyPanel` 等页面骨架与内容块 |

所以「`F.*` → 产品组件」有三种形态，**不是两个目录一一对应**：

1. **同一部件换类名**：`ui::Button` 等共享控件内部按 `kit::is_modern_at_mount()` 派发 `md-btn` / `pxl-btn`；
2. **同一语义槽换外观**：只换类名的区块走 `kit::card_class()` / `tile_class()` / `tag_class()` 等工厂；
3. **要两套 DOM 的页面各写一份**：现代风在 `kit_modern/` 单独实现（如 `ModernNav` / `ModernHome`），像素风在 `pages/` 与 `components/`。

## 2. 三条铁律与不落地的三类内容

**【必须】** 落地前先满足 `docs/ui/decisions.md §2` 与 `docs/ui/decisions.md §6` 的判定：

1. **类名零交叉**：`kit_modern/**` 与 `style/modern/**` 不出现 `pxl-*`；像素风文件不出现 `md-*`。`check-structure` 的「双设计系统隔离 / 反向隔离」守着。
2. **token 零共享**：现代组件只用 `--md-*`，像素组件只用 `--pxl-*` / 既有语义 token；漏写变量表现为「变量不存在」，而不是静默继承对方颜色。
3. **参数只表达语义**：Kit 槽不接受 `class` 这类通道（`docs/ui/decisions.md §4`）；无障碍契约共享，e2e 用 `getByRole` / `getByLabel` 定位，不因皮肤不同而改选择器。

**不落地的三类内容**（附录 A 标 ✕）：

- **设计板控制台本身**：板头、侧栏目录、顶栏工具区、状态灯、移动端预览手机壳、打印栈、工程网格——这些是「看设计」的脚手架，不是产品界面。
- **规格与演示板**：色板、状态矩阵、动效分镜、图标单元、组件 8 态展示表——它们是规范的可视化，产品里没有对应路由。
- **页面专属示意**：塔台 SVG、QSL 卡、工具图表、模拟频谱波形、公式块——产品有同语义的页面/部件（如 `kit_modern::home::hero`、工具页图表），但**不复制几何与实现**。

另外，设计板的 16 个 `sig` 中有 5 个是设计板专用（`system` / `portal` / `responsive` / `kit` / `motion`），产品只有 12 个 `PageSignature` 变体，见 §5.4。

## 3. 映射判定与状态对齐

附录 A 的「判定」列：

| 标记 | 含义 |
| --- | --- |
| ✅ | 产品已有同名 / 同义部件，直接复用，只需换 token 与类名 |
| ◐ | 语义对齐但形态不同：产品有相近部件，需适配参数或由 `kit::*_class()` 派发 |
| ✕ | 不落地：设计板专用，产品无对应部件 |

**状态与 ARIA 对齐**（所有 ✅ / ◐ 项通用，不在附录逐行重复）：

| 设计板 | 产品 |
| --- | --- |
| `data-on` / `data-state` / `data-checked` / `data-expanded` / `data-selected`（小写 slug） | 组件 props（RwSignal）+ `aria-checked` / `aria-selected` / `aria-expanded` / `aria-current`；状态不靠类名切换 |
| 错误态只认 `aria-invalid="true"` | `ui::Field` 的 `ValidateOn` + `aria-invalid`；`docs/ui/pixel.md §10` 例外清单外不写原生控件 |
| `disabled` + `:disabled` 灰化 | `disabled` prop + `aria-disabled`；新按钮变体带 `:not(:disabled)` |
| `F.field` 的 `for` ↔ 控件 `id` | `ui::Field` 统一配对；无可见标签必填 `aria_label` |
| 图标按钮 `aria-label`、装饰 SVG `aria-hidden` | `ui::*` 同名契约；现代图标 `kit_modern::MIcon`，像素图标 `icons/pixel`，两套资产不共用 |
| `role=switch` / `role=option` / `aria-sort` / `role=dialog` + `aria-modal` | `ui::Switch` / `ui::Select` / `ui::Table` / `ui::Dialog` 已实现；模态三件套见 §6 |

## 4. 取值与类名替换规则

**【必须】只换语义角色，不搬数值**：下表左列是设计板 token，右列是产品对应角色；落地时取产品 token 的值，不把 `#ff6a3d` 之类的字面色值写进组件。

| 角色 | 设计板 | 现代风 | 像素风 |
| --- | --- | --- | --- |
| 页面底 / 卡面 / 内凹 / 深层 | `--bg` `--surface` `--surface-2/3` | `--md-bg` `--md-surface` `-2` `-3` | `--background` `--card` 等语义 token |
| 正文 / 次要 | `--fg` `--muted` | `--md-fg` `--md-fg-muted` | `--foreground` `--muted-foreground` |
| 行动色（底 / 字 / 上文字） | `--accent` `--accent-ink` `--on-accent` | `--md-accent`(=`--md-orange`) `--md-accent-ink` `--md-accent-line` | `--primary` 及对应前景 |
| 选中 / 焦点 | `--blue` / `--on-blue` | `--md-blue` / `--md-ring` | `--ring` |
| 语义色 | `--green` `--red` `--gold` | `--md-green` `--md-danger` `--md-gold`，按承载面取 `-ink` / `-fill` / `-face` / `-fg`（`docs/ui/modern.md §2`） | `--destructive` / `--pxl-*` |
| 描边 / 分隔 | `--line` `--line-strong` `--rule` | `--md-border` `-strong` `--md-rule` | `--border` |
| 11 档数据色阶 | `--scale-0..10` | **不引入**：产品用语义色，色阶是设计板规格展示 | 不引入 |
| 圆角 | `--r1..5` = 4/6/8/10/14 | `--md-radius-*`：xs 4 / sm 6 / ctl 8 / md 10 / xl 14 / pill 999 | 像素硬边 |
| 间距 | `--sp-1..6` = 4/8/12/16/20/24 | `--md-space-*`（2…64） | 4pt 工具类 |
| 控件高 | `--ctl-h` 40 / `--ctl-h-sm` 30 | `--md-control-h` / `-sm` | 同 40 / 30 |
| 字号 | `--text-2xs..base` = 10/12/13/16 | `--md-text-*`，中文最小两档抬一档（10→12、11→13，`docs/ui/modern.md §2`） | 像素字号阶梯 |
| 动效 | `--dur-fast/dur/dur-slow` = 120/180/320ms、`--ease` | `--md-dur-fast` / `--md-dur` / `--md-dur-slow`、`--md-ease` / `--md-ease-out` | 按 `docs/ui/motion.md` |
| 版心 | `--page-max: 1200px` | `--md-page-max: var(--page-max)` | `--page-max` |
| 层级 | `--z-*` 13 档 | 产品固定层标记 + `z-` 工具类；不照搬数字 | 同左 |

**类名门禁**：新增 / 删除任何 `md-*` 类名，必须同步 `docs/ui/modern-classes.md`（`check-structure` 精确双向校验，见 `docs/ui/modern.md §7`）；像素侧 `pxl-*` 只在 `style/pixel/*.css` 定义一次。设计板的 `s9-*` 类名一个都不搬。

## 5. 布局、版心与响应式

### 5.1 版心

产品页面宽度只有 `PageHeader` 与 `PageContainer` 里的 `max-w-5xl`，值由 `style/input.css` 的 `--page-max`（1200px）决定；现代风 `--md-page-max` 取同一个变量，两套皮肤版心同宽（`docs/ui/pixel.md §4`）。设计板的 `--page-max` 与之对齐，**落地时页面里不写 `max-w-*` / `container` / 自造 `mx-auto` 宽度容器**。

### 5.2 断点

设计板五档 `480 / 640 / 720 / 900 / 1024` 加外壳 `768`（dock / 页内菜单）与 `360`（品牌文字折叠），与产品现代风口径一致（`docs/ui/modern.md §2.1`）。差别只在产品侧：所有现代风规则要带 `html[data-ui-style="modern"]` 或 `#route-content[data-sig]` 门禁，`:has()` 不决定版式，同一底边只允许一层固定层。

### 5.3 安全区与热区

设计板 `--safe-*` 四方向 `env(safe-area-inset-*)` 是**示范容器写法**；产品落地按 `docs/ui/pixel.md §4` 的 `PageHeader` / `StickyPanel` 口径，不硬编码状态栏高度。热区口径（主要控件 ≥24px、控件高度全局统一不增高、密集数据格登记例外）是设计板的验收约束，产品以 `docs/engineering/testing.md` 的 e2e 断言为准。

### 5.4 页面签名

设计板 16 个 `sig` → 产品 12 个 `PageSignature`（`crates/core/src/interaction.rs`）：

| 设计板 `sig` | 产品 `PageSignature` | 设计板 `sig` | 产品 `PageSignature` |
| --- | --- | --- | --- |
| `landing` | `Landing` | `index` | `Index` |
| `practice` | `Practice` | `tools` | `Tools` |
| `exam` | `Exam` | `lab` | `Lab` |
| `browse` | `Browse` | `map` | `Map` |
| `board` | `Board` | `log` | `Log` |
| `read` | `Read` | — | `Quiet`（兜底） |

`system` / `portal` / `responsive` / `kit` / `motion` 是设计板专用签名，**不落地**；新增产品路由必须在 `PageSignature::paths` 挑一个已有签名（漏了 `cargo test` 会红），逐页动作只写在 `style/modern/interaction.css` 的 `#route-content[data-sig="…"]` 分支。

## 6. 运行时契约映射

| 设计板 | 产品 |
| --- | --- |
| `S9.presence.close()`（120ms 退场、降级归 0、关闭态不拦截点击） | `crate::presence::use_presence` / `exit_ms` / `state_attr` / `inert_attr`；弹层退场是动画，时长读 token |
| `S9.trackPortal` / `restorePortalFocus`（焦点移入、Tab 循环、关闭归还） | `crate::focus::use_modal_focus` + `use_escape_close` + `focus::restore` |
| 全局滚动锁 | `crate::overlay::use_scroll_lock`；不自己写 `body.style.overflow` |
| 两个搜索入口：`/`/顶栏搜索按钮 → `S9.globalSearchHtml()`（`S9.searchRows()` 静态内容）；`⌘K`/键帽 → `S9.paletteHtml()`（`S9.filtered()` 只按页面跳转） | `/` 与顶栏搜索按钮 → `components/search_dialog.rs`（术语 / 题库 / 日志 / 法规 / 页面，命中高亮、按页面分组、`dxcc:` 等前缀）；`⌘K`/Ctrl+K → `kit_modern/palette.rs`（只按页面标题跳转）。两者共用 `kit_modern::command::ModernCommand` 壳，互不抢键、互不复用数据源 |
| `S9.onAction` 单一 `data-act` 分发 | 产品页面各自事件处理；**不引入第二个全局分发器** |
| `html[data-theme]` 双主题 | 产品风格开关是 `data-ui-style`，组件体用 `kit::is_modern_at_mount()`；`kit::is_modern()` 只留在 `view!` 属性闭包 / `move ||`，且闭包交给 `view!` 渲染（写 `{f}` 不写 `{f()}`） |
| `S9.t(key)` / `S9.dict`（zh / en / es） | `t("域.词条")`，字面量写在调用点，三语齐全后 `cargo make i18n-pack` |
| `S9.render()` 全量替换 `#board` | 产品用 Leptos 响应式更新；长列表 `<For key=…>` + `grow_cap`，大集合用 `.with`，不 `collect_view` |
| 首页循环动画离屏暂停 | `data-offscreen` / `IntersectionObserver` 口径见 `docs/ui/motion.md §3`、`docs/engineering/performance.md §2` |

## 7. 落地顺序与验收

1. **先对齐共享基础控件**：按附录 A 的 ✅ 项核对 `ui/` 里每个部件的状态、尺寸、ARIA 与错误态，缺口补在 `ui/`，不在页面里造第二套。
2. **再做现代风外壳与主流程**：`kit_modern/` 按 `md-*` 类实现；新增 / 删除类名同步 `docs/ui/modern-classes.md`。
3. **登记页面签名**：新路由在 `PageSignature::paths` 挑签名，逐页动作写 `interaction.css` 分支。
4. **文案与主题**：`t()` 三语 + `cargo make i18n-pack`；双主题切换不重建 DOM。
5. **回归**：`cargo make check`、`cargo make ci`；改了横向排版跑 `mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts`，**像素风与现代风（`E2E_UI_STYLE=modern`）各一档**；改了 `role` / `aria-*` 要全仓搜 spec。

**明确不做**：不把设计板 197 张板逐一变成产品路由；不复制 `s9-*` 类名、token、色值与 SVG 几何；不在页面里写原生 `<input>` / `<select>` / `<textarea>`；不新增本地 `const INPUT` / `CHIP_ON` 之类的类名工厂；不在组件体里订阅风格信号。

## 8. 已落地待补设计（时间漂移清单）

**成因**：设计板 2026-11-22 定稿，产品在 2026-11-24 落地「值机向导」S8–S15 / K2–K4 一批新组件
（见 `ROADMAP.md` 已完成区），设计板里零组件契约。关键词扫描 `slotClock/rigGuard/voiceQso/rotor/licenseChecklist/watchCard` 全为 0；
`eme` / `adif` / `cabrillo` 的命中来自塔台光效与页面文案，不构成组件设计。

**处理原则**：这批组件**产品已实现、设计板不回补样板**，只在附录 C 登记「状态 / ARIA / 取值 / 判定」，
供后续重构时按 §3 的对齐口径取 `ui/*` 或页面专属实现；新增产品组件按同一格式追加一行，避免二次漂移。
判定统一为 ◐（已落地待补设计），与附录 A 的 ✕（设计板专用、产品无对应）区分开。

**优先补契约的 5 项**（高频 / 影响面大）：数字模式时隙钟、CAT 频率护栏、设台申请核对清单、
「现在守哪一段」卡片、话音通联脚本。其余 13 项随页面重构时补齐即可。

## 附录 A · 130 个 `F.*` 全量映射

> 「产品落点」列：`ui::*` = 共享基础控件（内部按皮肤派发）；`kit_modern::*` = 现代风独立实现；
> `kit::*_class()` = 只换类名的语义槽；`components/common::*` = 页面骨架；`md-*` / `pxl-*` = 样式类。
> 判定 ✅ 直接复用 / ◐ 语义对齐需适配 / ✕ 不落地。

| 模块 | 工厂 | 产品落点 | 判定 | 说明 |
| --- | --- | --- | --- | --- |
| M02 控制台外壳 | `F.barTools` | — | ✕ | 设计板控制台脚手架，产品外壳走 `kit_modern::ModernNav` / `components/common::PageHeader` |
| M02 控制台外壳 | `F.brand` | — | ✕ | 设计板控制台脚手架，产品外壳走 `kit_modern::ModernNav` / `components/common::PageHeader` |
| M02 控制台外壳 | `F.navItem` | — | ✕ | 设计板控制台脚手架，产品外壳走 `kit_modern::ModernNav` / `components/common::PageHeader` |
| M02 控制台外壳 | `F.toolButton` | — | ✕ | 设计板控制台脚手架，产品外壳走 `kit_modern::ModernNav` / `components/common::PageHeader` |
| M03 页面骨架与版心 | `F.pageFoot` | 页面 footer（产品由 App 外壳 / 页面实现） | ○ | 品牌 + 三列链接 + 底栏；每页一份 |
| M03 页面骨架与版心 | `F.frame` | `kit_modern::ModernNav` / `components/common::PageHeader` | ◐ | 模拟站点顶栏；产品页头走 Kit 槽 |
| M03 页面骨架与版心 | `F.frameMore` | `kit_modern::ModernMenu` / `ModernMenuDrawer` / `ModernPalette` | ◐ | 全站路由目录；产品分散在菜单、抽屉与 ⌘K |
| M03 页面骨架与版心 | `F.frameMoreGroup` | `kit_modern::ModernMenu` / `ModernMenuDrawer` / `ModernPalette` | ◐ | 全站路由目录；产品分散在菜单、抽屉与 ⌘K |
| M03 页面骨架与版心 | `F.frameMoreItem` | `kit_modern::ModernMenu` / `ModernMenuDrawer` / `ModernPalette` | ◐ | 全站路由目录；产品分散在菜单、抽屉与 ⌘K |
| M03 页面骨架与版心 | `F.frameMorePanel` | `kit_modern::ModernMenu` / `ModernMenuDrawer` / `ModernPalette` | ◐ | 全站路由目录；产品分散在菜单、抽屉与 ⌘K |
| M03 页面骨架与版心 | `F.frameMoreTrigger` | `kit_modern::ModernMenu` / `ModernMenuDrawer` / `ModernPalette` | ◐ | 全站路由目录；产品分散在菜单、抽屉与 ⌘K |
| M03 页面骨架与版心 | `F.head` | — | ✕ | 板头 / 静态手机框，产品无对应部件 |
| M03 页面骨架与版心 | `F.mobileDock` | `kit_modern::ModernDock` | ◐ | 移动端 dock；像素侧 `ui::MobileNavDrawer` |
| M03 页面骨架与版心 | `F.panelHead` | `components/common::SectionCard` / `kit::section_head_class()` | ◐ | 面板 / 区块标题行走语义槽 |
| M03 页面骨架与版心 | `F.phoneDock` | — | ✕ | 板头 / 静态手机框，产品无对应部件 |
| M03 页面骨架与版心 | `F.sectionHead` | `components/common::SectionCard` / `kit::section_head_class()` | ◐ | 面板 / 区块标题行走语义槽 |
| M04 版式容器与排版标签 | `F.badge` | `ui::Badge` | ✅ | 语气只在 `badge_classes` |
| M04 版式容器与排版标签 | `F.card` | `kit::card_class()` / `flat_card_class()` / `components/common::SectionCard` | ◐ | 容器只换类名，不搬 `s9-panel` |
| M04 版式容器与排版标签 | `F.cols` | Tailwind 工具类（`kit::*_class()` 语义槽） | ✕ | 纯布局容器，产品无独立组件 |
| M04 版式容器与排版标签 | `F.label` | `ui::Label` | ✅ | 标签语义 |
| M04 版式容器与排版标签 | `F.mono` | `kit::footnote_class()` / `md-mono` / `pxl-display` | ◐ | 说明与等宽值是排版类，不是组件 |
| M04 版式容器与排版标签 | `F.note` | `kit::footnote_class()` / `md-mono` / `pxl-display` | ◐ | 说明与等宽值是排版类，不是组件 |
| M04 版式容器与排版标签 | `F.panel` | `kit::card_class()` / `flat_card_class()` / `components/common::SectionCard` | ◐ | 容器只换类名，不搬 `s9-panel` |
| M04 版式容器与排版标签 | `F.sessionBar` | `components::SectionCard` + `ui::Readout` / `ui::Tag` | ◐ | 会话条是页面级组合：外壳换类名，读数与状态走共享控件 |
| M04 版式容器与排版标签 | `F.row` | Tailwind 工具类（`kit::*_class()` 语义槽） | ✕ | 纯布局容器，产品无独立组件 |
| M04 版式容器与排版标签 | `F.rule` | `ui::Separator` | ✅ | 1px 分隔线 |
| M04 版式容器与排版标签 | `F.section` | `kit::card_class()` / `flat_card_class()` / `components/common::SectionCard` | ◐ | 容器只换类名，不搬 `s9-panel` |
| M04 版式容器与排版标签 | `F.spread` | Tailwind 工具类（`kit::*_class()` 语义槽） | ✕ | 纯布局容器，产品无独立组件 |
| M04 版式容器与排版标签 | `F.stack` | Tailwind 工具类（`kit::*_class()` 语义槽） | ✕ | 纯布局容器，产品无独立组件 |
| M04 版式容器与排版标签 | `F.tag` | `ui::Badge` / `kit_modern::ModernDomainTag` | ✅ | 仪器页头只保留领域标签，不带设计签名 |
| M05 基础控件 | `F.bandChips` | `components/navigation/group_menu.rs`（`pxl-band-key`，刻意的例外） | ◐ | 业务波段键，非通用控件 |
| M05 基础控件 | `F.btn` | `ui::Button` / `ButtonKind`（现代 `.md-btn` / 像素 `.pxl-btn`） | ✅ | 变体、禁用、loading 由组件承担 |
| M05 基础控件 | `F.chip` | `ui::Chip` / `ChipGroup` / `ChipToggle` | ✅ | 呼号抄收等互斥模式用 `radio` + `aria-checked`，独立开关用 `aria-pressed`；关闭键与选择键同级 |
| M05 基础控件 | `F.chipClose` | `ui::Chip` / `ChipGroup` / `ChipToggle` | ✅ | 关闭键是 Chip 的附属按钮 |
| M05 基础控件 | `F.chips` | `ui::Chip` / `ChipGroup` / `ChipToggle` | ✅ | 关闭键是 Chip 的附属按钮 |
| M05 基础控件 | `F.choice` | `ui::Checkbox` / `ui::RadioGroup*` | ✅ | 半选 / 单选语义已实现 |
| M05 基础控件 | `F.choiceBox` | `ui::Checkbox` / `ui::RadioGroup*` | ✅ | 半选 / 单选语义已实现 |
| M05 基础控件 | `F.pager` | `ui::Pagination` | ✅ | 当前页 `aria-current` |
| M05 基础控件 | `F.pagerBtn` | `ui::Pagination` | ✅ | 当前页 `aria-current` |
| M05 基础控件 | `F.switch` | `ui::Switch` | ✅ | `role=switch` + `aria-checked` |
| M05 基础控件 | `F.switchButton` | `ui::Switch` | ✅ | `role=switch` + `aria-checked` |
| M05 基础控件 | `F.tabs` | `ui::Tabs*` | ✅ | 筛选用 `ChipGroup`，视图切换才用 Tabs |
| M06 表单 | `F.errorState` | `ui::Field` 错误态 / `ui::TableEmpty` | ✅ | 错误文案与空态 |
| M06 表单 | `F.field` | `ui::Field` / `ValidateOn` | ✅ | 标签、提示、错误与 `aria-invalid` 唯一来源 |
| M06 表单 | `F.input` | `ui::Input` / `kit_modern::ModernInput` | ✅ | 前缀 / 后缀 / 清除 / 回车已实现 |
| M06 表单 | `F.inputAddon` | `ui::Input` 的 `unit`（右侧只读单位块）/ prefix / suffix | ✅ | 输入装饰；单位块与输入框共用描边与焦点环 |
| M06 表单 | `F.select` | `ui::Select`（现代风与像素风共用，没有 `kit_modern` 专属下拉） | ✅ | 全站唯一下拉引擎 |
| M06 表单 | `F.tableEmpty` | `ui::Field` 错误态 / `ui::TableEmpty` | ✅ | 错误文案与空态 |
| M06 表单 | `F.textarea` | `ui::Textarea` / `kit_modern::ModernTextarea` | ✅ | 自动增高 |
| M06 表单 | `F.valueField` | `ui::Readout` / `ReadoutTone` | ✅ | 只读值不进焦点链 |
| M07 图标与语义指示 | `F.icon` | `kit_modern::MIcon` / `ModernIcon`；像素 `icons/pixel` | ◐ | 两套图标资产不共用 |
| M07 图标与语义指示 | `F.iconCell` | — | ✕ | 图标规格展示单元 |
| M07 图标与语义指示 | `F.iconSvg` | `kit_modern::MIcon` / `ModernIcon`；像素 `icons/pixel` | ◐ | 两套图标资产不共用 |
| M07 图标与语义指示 | `F.led` | `ui::Led` / `LedState` / `LedTone` | ✅ | 灯旁必有文字 |
| M07 图标与语义指示 | `F.ledRow` | `ui::Led` / `LedState` / `LedTone` | ✅ | 灯旁必有文字 |
| M07 图标与语义指示 | `F.scaleSwatches` | — | ✕ | 11 档色阶是规格展示，产品用语义色 |
| M08 浮层与反馈 | `F.commandDialog` | `kit_modern::command::ModernCommand`（共用壳）+ `components/search_dialog.rs`（`source=content`）/ `kit_modern/palette.rs`（`source=routes`） | ✅ | 同一壳、两套数据源；结果行与状态词共用，不合并数据源 |
| M08 浮层与反馈 | `F.dialog` | `ui::Dialog*` / `Sheet`；现代 `kit_modern::ModernDialog` / `ModernConfirm` / `ModernMessage` | ✅ | 四形态 / 语气已实现 |
| M08 浮层与反馈 | `F.dialogLayer` | `crate::overlay::use_scroll_lock` + `focus::use_modal_focus` + `crate::presence` | ◐ | 宿主与生命周期由运行时三件套承担 |
| M08 浮层与反馈 | `F.dialogSurface` | — | ✕ | 设计板内 Dialog 演示层 |
| M08 浮层与反馈 | `F.skeleton` | `kit_modern::ModernLoading` / `components/common::Skeleton` | ✅ | 加载态 |
| M08 浮层与反馈 | `F.tooltip` | `ui::Tooltip` | ✅ | 悬停 / 聚焦气泡，`role=tooltip` + `aria-describedby` |
| M08 浮层与反馈 | `F.wizard` | `ui::Progress` + `kit::section_head_class()` 组合 | ◐ | 多步向导，产品无通用件；`<ol>` + `aria-current="step"` |
| M08 浮层与反馈 | `F.alert` | `ui::ToastRoot` 持久变体 / 页面级 notice | ◐ | 四语气 info / success / warn / error，错误态 `role=alert` |
| M08 浮层与反馈 | `F.copyButton` | `ui::Button` + `push_success` | ◐ | 复制成功 ≤50ms 切勾 + 变绿，不新造类名工厂 |
| M08 浮层与反馈 | `F.judgeFeedback` | `ModernJudgeFeedback` + `ModernJudgeNext` | ✅ | 判定与解释进入状态播报，下一题独立接收焦点 |
| M08 浮层与反馈 | `F.drillScore` | `ModernJudgeScores` | ✅ | 计数与口径注不重复播报 |
| M08 浮层与反馈 | `F.receiptRow` | `ui::Alert` / `ui::TableEmpty` + `role=alert` | ◐ | 错误回执行统一标题 / 触发 / 正文 / 来源；产品用 Alert 与 Field 错误态 |
| M08 浮层与反馈 | `F.breadcrumb` | `ui::ButtonLink` + `ui::Separator` 组合 | ◐ | `<nav aria-label>` + `aria-current="page"` |
| M08 浮层与反馈 | `F.contextMenu` | `ui::popover` + `ui::Select` 菜单变体 | ◐ | `role=menu` / `menuitem`，关闭态 `pointer-events:none` |
| M08 浮层与反馈 | `F.toast` | `ui::ToastRoot` + `push_success` / `push_error` / `push_info` | ✅ | 轻反馈 |
| M09 选择器族 | `F.pkCalBar` | `ui::DatePicker` | ✅ | 42 格日历 / 年份视图 |
| M09 选择器族 | `F.pkCalGrid` | `ui::DatePicker` | ✅ | 42 格日历 / 年份视图 |
| M09 选择器族 | `F.pkCalendar` | `ui::DatePicker` | ✅ | 42 格日历 / 年份视图 |
| M09 选择器族 | `F.pkCell` | `ui::DatePicker` | ✅ | 42 格日历 / 年份视图 |
| M09 选择器族 | `F.pkClock` | `ui::TimePicker` | ✅ | 时 / 分双列独立滚动 |
| M09 选择器族 | `F.pkClockItem` | `ui::TimePicker` | ✅ | 时 / 分双列独立滚动 |
| M09 选择器族 | `F.pkGroup` | `ui::Select`（全站唯一下拉引擎）+ `ui::popover` | ✅ | 触发器 `role=combobox`、面板 `role=listbox` |
| M09 选择器族 | `F.pkNavBtn` | `ui::DatePicker` | ✅ | 42 格日历 / 年份视图 |
| M09 选择器族 | `F.pkOpt` | `ui::Select`（全站唯一下拉引擎）+ `ui::popover` | ✅ | 触发器 `role=combobox`、面板 `role=listbox` |
| M09 选择器族 | `F.pkOpts` | `ui::Select`（全站唯一下拉引擎）+ `ui::popover` | ✅ | 触发器 `role=combobox`、面板 `role=listbox` |
| M09 选择器族 | `F.pkPanel` | `ui::Select`（全站唯一下拉引擎）+ `ui::popover` | ✅ | 触发器 `role=combobox`、面板 `role=listbox` |
| M09 选择器族 | `F.pkPop` | `ui::Select`（全站唯一下拉引擎）+ `ui::popover` | ✅ | 触发器 `role=combobox`、面板 `role=listbox` |
| M09 选择器族 | `F.pkStep` | `ui::NumberField` | ✅ | 步进与上下限 |
| M09 选择器族 | `F.pkStepBtn` | `ui::NumberField` | ✅ | 步进与上下限 |
| M09 选择器族 | `F.pkTrigger` | `ui::Select`（全站唯一下拉引擎）+ `ui::popover` | ✅ | 触发器 `role=combobox`、面板 `role=listbox` |
| M09 选择器族 | `F.pkYearCell` | `ui::DatePicker` | ✅ | 42 格日历 / 年份视图 |
| M09 选择器族 | `F.pkYearGrid` | `ui::DatePicker` | ✅ | 42 格日历 / 年份视图 |
| M09 选择器族 | `F.selectPop` | `ui::Select`（全站唯一下拉引擎）+ `ui::popover` | ✅ | 触发器 `role=combobox`、面板 `role=listbox` |
| M10 导航 / 目录 / FAB | `F.dirItem` | `ui::Directory` / `DirectoryItem` / `DirectorySubItem` | ✅ | 侧栏、抽屉、工具目录同一行 |
| M10 导航 / 目录 / FAB | `F.dirSearch` | `kit_modern::ModernMenu` / `ModernMenuDrawer` 的目录项 | ◐ | 侧栏目录与分组折叠，产品由菜单组件承担 |
| M10 导航 / 目录 / FAB | `F.dirSub` | `kit_modern::ModernMenu` / `ModernMenuDrawer` 的目录项 | ◐ | 侧栏目录与分组折叠，产品由菜单组件承担 |
| M10 导航 / 目录 / FAB | `F.dirSubItem` | `kit_modern::ModernMenu` / `ModernMenuDrawer` 的目录项 | ◐ | 侧栏目录与分组折叠，产品由菜单组件承担 |
| M10 导航 / 目录 / FAB | `F.fabClose` | `ui::MobileNavDrawer` / `kit_modern::ModernMenuDrawer` | ◐ | 窄屏悬浮入口 → Sheet |
| M10 导航 / 目录 / FAB | `F.fabIcon` | `ui::MobileNavDrawer` / `kit_modern::ModernMenuDrawer` | ◐ | 窄屏悬浮入口 → Sheet |
| M10 导航 / 目录 / FAB | `F.fabMask` | `ui::MobileNavDrawer` / `kit_modern::ModernMenuDrawer` | ◐ | 窄屏悬浮入口 → Sheet |
| M10 导航 / 目录 / FAB | `F.fabRow` | `ui::MobileNavDrawer` / `kit_modern::ModernMenuDrawer` | ◐ | 窄屏悬浮入口 → Sheet |
| M10 导航 / 目录 / FAB | `F.fabSub` | `ui::MobileNavDrawer` / `kit_modern::ModernMenuDrawer` | ◐ | 窄屏悬浮入口 → Sheet |
| M10 导航 / 目录 / FAB | `F.fabSubItem` | `ui::MobileNavDrawer` / `kit_modern::ModernMenuDrawer` | ◐ | 窄屏悬浮入口 → Sheet |
| M10 导航 / 目录 / FAB | `F.fabToggle` | `ui::MobileNavDrawer` / `kit_modern::ModernMenuDrawer` | ◐ | 窄屏悬浮入口 → Sheet |
| M11 数据显示与仪器 | `F.answerGrid` | `kit_modern::ModernAnswerCells`（抽屉 `ModernAnswerCard` 与考试右栏 `ModernExamInspector` 共用）/ `components/exam/answer_card_sheet.rs` | ◐ | 答题卡 |
| M11 数据显示与仪器 | `F.bars` | `ui::Progress` / `ui::BarMeter` / `kit_modern::ModernDistBars` | ◐ | 图表柱 |
| M11 数据显示与仪器 | `F.conceptCard` | `kit_modern::ModernConceptsPanel` / `ModernConceptCard` / `ConceptReadout` | ◐ | 极光、流星散射、EME、WSPR、MUF 与极化共用概念卡；字形与 OWF 尺按需插入 |
| M11 数据显示与仪器 | `F.formula` | — | ✕ | 页面专属 QSL 卡 / 公式块 |
| M11 数据显示与仪器 | `F.knob` | `ui::Knob`（现代风渲染同参数 `ui::Slider`） | ✅ | 调谐旋钮 |
| M11 数据显示与仪器 | `F.meter` | `kit_modern::SMeter` / `ui::Readout` | ◐ | 现代风模拟表盘 / 像素七段读数 |
| M11 数据显示与仪器 | `F.progress` | `ui::Progress` | ✅ | 分格进度 |
| M11 数据显示与仪器 | `F.qsl` | — | ✕ | 页面专属 QSL 卡 / 公式块 |
| M11 数据显示与仪器 | `F.readPath` | `kit_modern::ModernReadPath` / `ReadPath` | ✅ | 馈线三步、巴伦长三步、极化四问，都是只读索引 |
| M11 数据显示与仪器 | `F.readout` | `ui::Readout` / `ReadoutTone` | ✅ | 七段读数只一层 |
| M11 数据显示与仪器 | `F.readoutCard` | `ui::Stat` + `ui::Readout` / `kit::stat_class()` | ◐ | 页头 4 字段读数卡：值 / 单位 / 标签 / 副说明；产品用 Stat 与文本组合 |
| M11 数据显示与仪器 | `F.readoutStrip` | `kit_modern::ModernReadoutBand` / `ReadoutLayout` | ✅ | 四项规模读数：馈线同行、巴伦堆叠、波段大号、频段计划标签在前、天线与阵列带单位 |
| M11 数据显示与仪器 | `F.scope` | — | ✕ | 设计板演示频谱画布，产品不搬 |
| M11 数据显示与仪器 | `F.seven` | `ui::Readout`（像素）/ `kit_modern::ModernReadout`（尺寸 / 语气档） | ✅ | 七段读数只一层 |
| M11 数据显示与仪器 | `F.slider` | `ui::Slider` | ✅ | 自绘滑块（默认频点刻度；传 `value/min/max/step` 即通用滑杆，传播模拟三根同源） |
| M11 数据显示与仪器 | `F.spectrum` | `kit_modern::home::knowledge_spectrum` | ◐ | 10 分类柱；产品版带真实 S 值与专项练习链接 |
| M11 数据显示与仪器 | `F.stat` | `ui::Stat` / `kit::stat_class()` / `kit_modern::ModernStatCard` | ✅ | 统计卡（设计板读数卡带 kicker 与装饰折线，见 `docs/ui/modern.md` §4） |
| M11 数据显示与仪器 | `F.table` | `ui::Table*` / `TableDensity` / `SortOrder` | ✅ | 两档密度、三态排序、空态 |
| M11 数据显示与仪器 | `F.tile` | `kit::tile_class()` / `components/common::SectionCard` | ◐ | 统计卡与可点卡 |
| M11 数据显示与仪器 | `F.tileButton` | `kit::tile_class()` / `components/common::SectionCard` | ◐ | 统计卡与可点卡 |
| M11 数据显示与仪器 | `F.tipRow` | `ModernOpsPanel` / `ModernTipsPanel` / `ModernDomainTipsPanel` / `ModernTipFields` / `ModernNumberedTips` / `ModernKeyedTip` | ◐ | 除清单与操作域外，`numbered` 为简短编号行，`keyed` 带读法键与可选边界提示，`domain` 用于 Packet 双语标签 |
| M11 数据显示与仪器 | `F.toolChart` | — | ✕ | 设计板演示图表，产品对应工具页图表但不复制实现 |
| M11 数据显示与仪器 | `F.waterfall` | `kit_modern::ModernHeatStrip` | ✅ | 列 = 时间、行 = 强度档的矩阵 |
| M11 数据显示与仪器 | `F.wave` | — | ✕ | 设计板演示波形 |
| M11 数据显示与仪器 | `F.workbenchChart` | — | ✕ | 设计板演示图表，产品对应工具页图表但不复制实现 |
| M12 上传与文件 | `F.dropZone` | `ui::FileDropZone` | ✅ | 拖入区（`<label for>` + `sr-only` input） |
| M12 上传与文件 | `F.fileList` | `ui::FileInput` + 业务层文件列表 | ✅ | 进度与重试 |
| M12 上传与文件 | `F.fileRow` | `ui::FileInput` + 业务层文件列表 | ✅ | 进度与重试 |
| M13 首页主视觉 | `F.propLab` | `kit_modern::home::{propagation_lab, lab_readout}`（同语义，不复制 SVG 几何） | ✕ | 传播模拟是品牌视觉与教学示意；控制条复用 `F.chip` / `F.slider` |
| M13 首页主视觉 | `F.tower` | — | ✕ | 旧窄屏预览的简笔塔，不是产品首屏传播模拟 |

## 附录 B · 197 张板 → 产品路由 / 页面签名

> 板 → 分组 / 主要依赖模块见 [`s9-console-design-structure.md`](s9-console-design-structure.md) 附录 B；
> 本附录只写落地判定，不重复逐板清单。

- **186 条路由的板覆盖**：186 张页面级板 + 0 张路由骨架板；每条注册表路由的板 ID / 签名 / 文件逐项见
  [`s9-console-page-coverage.md`](s9-console-page-coverage.md) §6；落地判定统一为
  「◐ 产品已有同类路由，按签名对齐」，不再逐板重列。
- **11 张规格 / 组件板**：`spec` `command` `kitall` `kitbase` `kitlayout` `navmenu`
  `kitpick` `kitdisplay` `kitsurface` `components` `motion` 仍沿用原「✕ 设计板专用板，产品无路由」判定，
  不参与 186 条路由覆盖。
- **签名来源**：默认取 `S9.ROUTE_ARCHETYPES`（`s9/src/core.js`）的 18 个功能族；`PG_SIG_OVERRIDES` 对与族默认值不同、需要按产品签名显示的页面做显式覆盖（如 `/print` → `read`、`/callsign-copy` → `index`）；
  28 张既有主路径板沿用 `core.js` 里 `S9.pages` 的既有 `sig`。设计板 16 个 `sig` → 产品 12 个 `PageSignature`
  的对应表见 §5.4，新增产品路由仍须在 `PageSignature::paths` 挑签名。

## 附录 C · 已落地待补设计（18 项，覆盖度审核 C1）

> 产品已实现、设计板零契约的一批组件。只登记契约，不回补设计板样板；判定统一 ◐。
> 状态列写「状态 / ARIA」，取值列写「产品 token 或复用部件」，不复制设计板色值。

| 项 | 产品落点 | 状态 / ARIA 契约 | 取值 / 复用 | 判定 |
| --- | --- | --- | --- | --- |
| S8 现在守哪一段 | `pages/dashboard/{watch_card,watch_window_row}.rs` | 13 个波段窗口逐行；当前窗口 `data-on=1` + `aria-current` | `--md-accent` 高亮、窗口表用 `ui::Table*` | ◐ |
| S9 这条 DX 值不值得叫 | `pages/callsign/dx_facts_block.rs` | 事实块折叠 `data-expanded` + `aria-expanded` | 折叠用 `kit::inset_panel_class()`，数值走 `--md-text-*` | ◐ |
| S10 CAT 频率护栏 | `components/rig_guard.rs / cat_control.rs` | 红 / 黄 / 绿 / 灰四态灯，每态带文字标签与 `role=status` | 复用 `ui::Led`/`LedTone`，不新造状态色 | ◐ |
| S11 数字模式时隙钟 | `components/slot_clock.rs / core/slot_clock.rs` | `role="timer"`，UTC 整点对齐，奇偶时隙；不加 `aria-live`（每秒播报会淹没读屏） | `--md-text-*` 等宽 + `tabular-nums`，进度用 `ui::Progress` | ◐ |
| S12 APRS 位置上地图 | `pages/kiss_tnc/position_map.rs` | 点标记 `aria-label` 完整（呼号 + 网格 + 时间），SVG 装饰层 `aria-hidden` | 复用 `pages/map/` 投影与 `md-*` 地图类 | ◐ |
| S13 6m 开口方向分布 | `components/spot_heading.rs / six_meter_summary.rs` | 8 方位扇区；每扇区有文字计数，不只靠颜色 | 扇区按 `--md-*` 数据色，不引入设计板 11 档色阶 | ◐ |
| S14 通联录音挂到日志 | `pages/log/qso_audio.rs` | 播放 / 暂停 / 进度 `aria-label` + `role=slider`；录音权限被拒给错误态文案 | `ui::Slider` + `ui::Button`，错误态 `aria-invalid` | ◐ |
| S15 中继台无线电地平线 | `pages/repeater_horizon.rs` | 距离 / 仰角读数与图例同屏，`role=img` 带完整描述 | `ui::Readout` + 地图骨架 | ◐ |
| K2 FT8 通话练习 | `components/ft8_practice/practice_card.rs` | 七种报文点选 `role=radiogroup`；九类判错说明用 `role=alert` | `ui::RadioGroup` + `ui::Field` 错误态 | ◐ |
| K3 话音通联脚本 | `pages/voice_qso/ + app/mic_recorder.rs` | 60 秒倒计时 `role=timer`（不 `aria-live`）；七项自评 `role=checkbox` + `aria-checked` | `ui::Checkbox` / `ui::Progress`；录音走 `push_error` 提示权限 | ◐ |
| K4 设台申请核对清单 | `components/license_checklist/{checklist_card,checklist_row}.rs` | 6 组 23 项，每项 `role=checkbox` + `aria-checked`，完成度文字同步 | `ui::Checkbox` + `kit::check_row_class()`；进度 `ui::Progress` | ◐ |
| D2 竞赛赛前目标与配速 | `pages/log/contest_log/pace.rs` | 目标 / 实际 / 差额三列，差额带语义色与文字 | `ui::Table*` 两档密度；语义色按承载面取 `-ink` | ◐ |
| S1a/S1b 方向覆盖 | `components/spot_coverage.rs / pages/psk_reporter/coverage_map.rs` | 8×45° 扇区 + 24 格时段条；每格 `aria-label` 带数值 | `ui::Table*` / 热力格复用 `s9-heat-cell` 语义 | ◐ |
| S2 方向增益 / S7 设计存档对比 | `pages/nec/{direction_table,design_archive}.rs` | 并排对比表 `aria-sort`；存档选中 `aria-current` | `ui::Table*` + `kit::tile_class()` | ◐ |
| S3 信号听辨向导 | `pages/signal_id/` | 分步 `aria-current="step"`，答案对错给文字反馈 | `F.wizard` 契约（本轮新增）+ `ui::Field` | ◐ |
| S4 测向交汇定位 | `pages/ardf/{df_panel,df_row}.rs` | 方位列表与地图联动，选中行 `aria-selected` | `ui::Table*` + 地图骨架 | ◐ |
| EME 计划器 | `pages/eme/{eme_planner,window_list}.rs` | 参数与此刻读数分离；24 小时表窄屏变 2×3 读数卡；本台 / 共同窗口与四条边界文案 | `ui::Field` + `ui::Input` + `ui::NumberField` + `ui::Button` + `ui::Table*`（无日期控件） | ◐ |
| 传播预测矩阵 | `pages/muf/` | 10 波段 × 24 时刻矩阵 + 路径 / 选中格 / 推荐侧栏；点对点结果与失败态分块；窄屏矩阵横滑但每格保持 24×24 | `ui::Field` + `ui::Input` + `ui::NumberField` + `ui::SimpleSelect` + `ui::Button` + `ui::Slider` + `ui::BarMeter` | ◐ |
| 16 位电台前面板 | `components/radio/* + ui/{led,readout,knob}.rs` | S 表 / 七段 / LED / 波段键 / 旋钮都有文字读数，灯不单独承载状态 | `ui::Led/Readout/Knob/Stat` + `pxl-*` 只读组合件；纯计算在 `core/rig_panel.rs` | ◐ |
