# 像素 UI 规范（Pixel UI）

> 本站有**两套设计系统**：本文件是**像素风（Pixel）**的规范；
> 现代风见 [`docs/ui/modern.md`](./modern.md)；边界与设计取舍见 [`docs/ui/decisions.md`](./decisions.md)。
> 两套系统**不共享类名、不共享 token、不共享 DOM 结构** —— 唯一共享的是组件入口（`crates/app/src/ui/`）
> 里那层「按风格分叉」的判断。
>
> 写给**要改像素风界面的人与 AI agent**。组件清单、每个 prop 的含义、逐个使用示例 →
> [`crates/app/src/ui/README.md`](../../crates/app/src/ui/README.md)（管「有什么」）；本文件管「怎么写」。
>
> 从哪读起：新写 / 改页面看 §1 → §3 → §4；改外观看 §2；遇到「这里为什么有原生 `<button>`」查 §10；
> 收工前过 §11 的自检命令与 §12 验收清单。
> 本文件只写**规范**：怎么写、为什么这么定、怎么验；过程与量化数字是历史，看 `git log`（设计取舍看 [`docs/ui/decisions.md`](decisions.md)）。

## 目录

1. 三条底线
2. 像素规范（视觉基线）
3. 决策表：要什么 → 用哪个
4. 页面骨架与内容宽度
5. 组件 API 约定
6. 无障碍（e2e 也依赖它）
7. 多语言
8. 常见坑
9. 新增 / 扩展组件
10. 例外清单：刻意保留的原生元素
11. 自检命令
12. 验收清单
13. 与另一套设计系统的边界

## 1. 三条底线

1. **页面里不写原生表单元素**，也不写类名工厂（`input_class` 已删除；`button_class` 只允许
   `ui/` 内部与 §10.2 登记的两处动态变体使用），更不新增本地 `const INPUT` / `CHIP_ON`。
   外观规则见 §2。
2. **标签关联、无障碍名、多语言文案**是组件与调用点**共同**的责任，缺一样都算没写完
   （e2e 也靠它们定位，见 §6）。
3. 改完**必须**过 `cargo make check`；动到页面组件再跑相关 e2e（见 §12）。

## 2. 像素规范（视觉基线）

整站是「Pixel Rig · 16 位电台前面板」：一台用 16 位像素画出来的短波电台（为什么这么定见
[`docs/ui/decisions.md`](decisions.md) §11.6）。**外观只在 `crates/app/style/pixel/` 定义一次**，组件与页面只用
语义 token 与 `pxl-*` 控件类，不要在页面里再写圆角、模糊、渐变、软阴影。

> 仓库里还有**第二套设计系统（现代风）**（两套并存、都在维护），它有自己的目录 `crates/app/src/kit_modern/` 与
> `crates/app/style/modern/`（类名 `md-*`、变量 `--md-*`），与本文件描述的像素风互不引用。
> 双系统的隔离约定、切换机制与门禁改造见 [`docs/ui/decisions.md`](decisions.md)；
> **本文件的规则全部只约束像素风**。

| 文件 | 管什么 |
|---|---|
| `tokens.css` | 亮 / 暗两套调色板（映射到 `--background` / `--primary` / `--border` 等**既有语义名**）、屏幕层 `--display-*` 与指示灯 `--led-*`、零圆角、硬偏移阴影、字号阶梯、`steps()` 缓动 |
| `schemes.css` | 其余配色方案（森林 / 海洋 / 晚霞 / 石墨与 PICO-8 / Game Boy / 红白机 / C64 / CGA / ZX Spectrum）的亮 / 暗变量块；由 `cargo make pixel-schemes` 从 `crates/core/src/color_scheme.rs` 生成，**勿手改** |
| `palette.css` | Tailwind 默认色阶（`green-600` 等）整体换成像素调色板；由固定规则生成，**不要手调单个色值** |
| `fonts.css` / `fonts-pixel.css` | 字体声明；后者由 `cargo make fonts-pixel`（`crates/tools/src/pixel/fonts.rs`）生成，**勿手改** |
| `surfaces.css` | 全局基线、背景底纹、存量卡片兜底、滚动条、图标 / 精灵尺寸。背景是**纯 CSS**：亮色是带细抖动点阵的纸张，暗色是深蓝夜空 + 稀疏星点（`steps()` 慢闪）；没有 WebGL、没有渐变 / 模糊，打印时不渲染 |
| `controls.css` | `pxl-btn` / `pxl-field` / `pxl-field-group` / `pxl-field-addon` / `pxl-window` / `pxl-popover` / `pxl-overlay` / `pxl-check` / `pxl-radio` / `pxl-switch` / `pxl-chip` / `pxl-badge` / `pxl-item` / `pxl-bar` 等控件原语 |
| `radio.css` | 电台组件的外观：屏幕 `pxl-display`、七段 `pxl-readout`、指示灯 `pxl-led`、S 表 `pxl-meter-*`、知识频谱 `pxl-spectrum*`、值机记录 `pxl-logstrip`、旋钮 `pxl-knob`、干扰频谱 `pxl-qrm`、信号格 `pxl-sigbars`、电量格 `pxl-battery`、无信号 `pxl-testcard` / `pxl-flatline`、页头铭牌 `pxl-band-tag` 与刻度 `pxl-tick-edge` |
| `motion.css` | 全部逐帧动画与「静态降级」 |

**硬规则**

1. **零圆角、零模糊、零渐变**：不要写 `rounded-*`（2026-10-13 已从视图里清干净 —— 它们
   在像素规范下全部失效，且一度被 `surfaces.css` 当卡片皮肤的钩子用；层外规则仍兜住第三方 /
   动态 HTML，自检 ⑤ 会拦住回归）、`backdrop-blur`、`bg-gradient-*`、带模糊半径的 `shadow-[…]`。
   需要强调就换色、加粗描边、用抖动底纹。真要一个圆（极少）给元素加 `data-keep-round`。
   （**例外**：无模糊半径的像素硬阴影是合规的，如 `shadow-[0_2px_0_0_var(--pxl-shadow)]`。）
2. **尺寸落在 2px 像素格上**：布局间距、控件高度走 Tailwind 刻度（`h-6` / `h-8` / `h-10` / `h-12`，
   4 的倍数）；控件内部的紧凑间距（按钮 `gap`、灯组间隙、屏幕内边距）允许 2 的倍数 ——
   `gap-1.5` / `px-2.5` 这类 6px / 10px 已在用，像素格是 2px，它们同样不糊。描边 2px，
   位移 2px 的整数倍。**不要写 `h-[37px]` 这类奇数**，点阵边缘会错位。
   **触屏密度**：`<sm`（≤639px）下 `pxl-chip` / `pxl-tab` 由 `controls.css` 统一抬到
   `min-height: 2.25rem`（36px）—— 24–26px 的 chip 在手机上一排六个必然点错。写版式时不用自己加
   `min-h-*`，类名已覆盖；要更小只允许在 `size` 档位里选（`Size::Xs` 等）。
   **按钮不随触屏放大**：`Button` / `ButtonLink` / 图标按钮保持 `Size` 档的原高
   （24 / 32 / 40 / 48），手机与桌面一致（`decisions.md` D5）；可点区仍满足 WCAG 2.5.8 的 24×24。
   chip / tab 等非按钮目标仍按上面的触屏密度抬高。
3. **图标按 24px 的整数倍显示**（`size-6` / `size-12`）：像素图标是 24×24 网格，
   16 / 20px 会有半个像素的抗锯齿。`size-4` / `h-4 w-4` 在 `surfaces.css` 里被统一抬到 24px，
   新代码直接写 `size-6`（`check-ui` ㉓ 已拦 `h-3/3.5/4/5`）——**源码要等于渲染**，
   靠 CSS 隐式放大只会让后来者以为那里是 16px。
4. **字体**：正文走点阵中文体（缝合像素）；标题 / HUD / 数字读数用 `pxl-title`（Press Start 2P）
   或 `pxl-label`（Silkscreen）。**点阵字体没有粗体**：不要用 `font-bold` / `font-semibold` / `font-medium`
   做强调（会被合成成糊边；**易读字体模式下它们反而会生效，两种模式层级就不一致了**），
   改用颜色、`pxl-title` 或加框。`cargo make check-ui` 已拦（⑪）。
   **区段标题（卡片标题栏 / 页内分组标题）用 `pxl-section-title` / `pxl-section-head`**（见下）：
   它们自带 18px 字号与 Silkscreen，不必再写 `text-*`；标题的层级靠字号 / 字体 / 色带表达，
   因为 `font-semibold` 在这里不产生任何视觉差。
   **卡片内的标题用 `card_title_class(...)`**（`pxl-label` + 18px），不要写 `<h2 class="… text-sm">`
   ——12px 的标题比它管的 18px 正文还小，卡片就「一片平字」（`check-ui` ㉑ 已拦）。
   **页面标题只有一个来源**：`PageHeader`（`pxl-title` + 吸顶 + 主色左轨）。页面里不要手写
   `<h1 class="text-lg">`（字体族会退化成正文点阵，字号也不跟断点走）；纯无障碍标题写
   `sr-only`，确需页内 `<h1>` 时带 `pxl-title`（`check-ui` ⑳ 已拦，只放过 404 与打印页）。
5. **状态只信 ARIA**：选中 / 按下态由 `aria-checked` / `aria-pressed` / `data-state` 驱动样式，
   不要在 Rust 里再拼一份 `ON` / `OFF` 类名（`Chip` 就是这么做的）。
6. **颜色分「填充」与「文字」两套**：`--pxl-hp` / `xp` / `gold` / `win` 是画在深色槽里的**填充色**
   （血条、金币），直接拿来写字对比度不够（亮色下金色文字落在奶油底只有 1.4:1）。**写字一律用
   `text-hp-text` / `text-xp-text` / `text-gold-text` / `text-win-text`**；不要写
   `text-[color:var(--pxl-gold)]` 这类任意值，也不要写 `text-gold` / `text-win` 这类基础类
   （它们引用的就是填充色，浅色主题下 `text-gold` 只有 1.27:1）；**SVG 里的字同理**：`<text>` 的颜色是 `fill`，写 `fill-gold-text` 而不是 `fill-gold`（浅色主题 1.39:1）。`check-ui` ⑦ 三种写法都拦；画在 `<circle>` / `<path>` / `<rect>` 上的 `fill-gold/70`（圆点、热力格、choropleth）是正当的几何填充。**不要再写 Tailwind 原始色阶**（`text-green-600`、`bg-emerald-500`、`dark:text-red-400`）：
   它们是 Sweetie-16 的固定色相，不随 11 套配色方案变，切到 Game Boy / CGA 就跳出方案；
   `cargo make check-ui` 已拦（⑯，只放过打印 / 导出画布）。状态一律用语义 token：
   对 / 通关 `win`、错 / 危险 `destructive`（文字用 `text-hp-text`）、警示 `gold`、信息 `xp`
   （文字 `text-win-text` / `text-hp-text` / `text-gold-text` / `text-xp-text`，底色 `bg-win/10`，
   描边 `border-win`），它们自己随明暗换色，**不用再写 `dark:` 对**。
   **红色文字不要写 `text-destructive`**：那是按钮填充色，暗色下落在较亮的弹层面上不足 4.5:1
   （axe 在 `rpg_flow` 的「交卷空卷（dark）」里抓到过），写字一律 `text-hp-text`
   （`check-ui` ⑲ 已拦）。
   **「身份色」（分类标识、图表序列）也不许从数据层带 `#rrggbb`**：知识库分类色曾经是
   `crates/core` 里的 10 个 hex，切到 Game Boy / CGA 时圆点还是玫瑰红、徽章还是「任意底色 + 白字」。
   现在数据层只给档位（`CategoryTone`），颜色在 `crates/app/src/tone.rs` 映射到
   `--cat-1..8`（第 9 / 10 档用「空心」第二通道区分）；`check-structure` 已拦
   `crates/core` 里的色值字面量。用法约束：分类色**只做图形锚点**（圆点 / 2px 描边 / 浅底），
   不铺整块文字底。
   **例外：地图的「按分区号着色」**（`/zone-map` 的 CQ / ITU 分区、`/reference` 的呼号分区）
   不走 `--cat-*`，由 `crates/core/src/zone.rs` 的 `area_hsl` 统一返回 `hsl(H S% L%)`
   （`zone_color` 与 `reference::call_area_color` 是它仅有的两个调用方）。理由：这里要互相区分的
   是 10 / 40 / 90 个分区，而 `--cat-*` 只有 8 档（第 9 / 10 档靠「空心」第二通道，铺成整块多边形
   填充就没有第二通道可用）；填色是 SVG 几何上的**半透明填充**，不承载文字（省名与分区号写在
   旁边的 `<text>` 上，走 `fill-foreground` 等语义 token），所以规则 6 的「填充色当文字色」不适用。
   **代价要认**：这些颜色不随 11 套配色方案变，切到 Game Boy / CGA 时地图仍是原色相 ——
   同一分区号在任何页面、任何方案下颜色一致，这是它被当作「数据身份色」而非「主题色」的取舍。
   **`/grid-map` 的通联路径按波段着色**也走这个出口：`crates/core/src/log_stats.rs` 的 `band_color`
   按 `BAND_ORDER` 的位置取 `zone_color`（13 个波段，同样超过 `--cat-*` 的 8 档；路径是 SVG 描边，不承载文字），
   排序表外的波段给中性的 `--muted-foreground`。
   新增别的「按数据着色」的地图先复用 `area_hsl`，不要再各自拼一份 `hsl()` 字符串。
   **色相不够用时补方案种子，不要回退色阶**：11 套方案 + 16 色盘下，波段用途、雷达序列、
  分类标识这类「需要互相区分」的场景一定会撞色。现状是「语义 token 循环 + 第二通道（描边 /
  空心 / 图案）」；真要更多色相，就改 `crates/core/src/color_scheme.rs` 的种子（见下），
  而不是在页面里写 Tailwind 原始色阶。
  `pixel-palette` 仍保证共享色阶的文字档在真实表面上达标（给第三方 / 动态 HTML 兜底），
   改了调色板就跑它（`cargo make pixel-check` 只审计，不达标时退出码为 1，已并入 `check` / `ci`）。
7. **配色一律走语义 token，别在页面里写死色值**：`bg-card` / `text-muted-foreground` /
   `border-ink` 会随用户选的**配色方案**（11 套：经典 / 森林 / 海洋 / 晚霞 / 石墨 +
   PICO-8 / Game Boy / 红白机 / C64 / CGA / ZX Spectrum，与明暗正交）换色；
   方案落在 `<html data-scheme>`（`localStorage` 键 `ui:colorScheme`）；方案表在 `crates/core/src/color_scheme.rs`，
   **每个方案只写 5 个种子色**，其余变量按固定规则派生并保证字色对比度；经典方案手写在 `tokens.css`。
   字体、圆角、动效不随方案变。
   写死 `#fff8e1` 的地方切方案后就成了孤岛（DOM 里没有这类写死的色值；`share_score.rs` 这类导出成绩
   图的画布色是有意固定的，不在此列）。状态色（`hp` / `xp` / `gold` / `win` / `destructive`）
   是语义色，不随方案变 —— 这正是状态要用它们、而不是原始色阶的原因（规则 6）。
   **实色填充上不要放白字**（`bg-win text-white` 只有 2.6:1）：改成「`bg-card` 底 + 同色描边 +
   `text-win-text`」（答题卡的 ✓ / ✗ 小牌就是这么做的）。
   **表面不要用 alpha 调浓淡**：`bg-muted/50` 这类写法叠在卡片上会随背后内容变色（等于绕过限色）。
   「比卡片低一层」的内凹面用 `bg-inset`（不透明 token）；热力 / 进度这类「同色不同浓淡」用
   `color-mix(in srgb, var(--cat-N) X%, var(--card))` —— 混的是两个调色板颜色、结果不透明。
   **新增 / 调整一个方案**：只改 `crates/core/src/color_scheme.rs` 里的 5 个种子色（底 / 墨 / 主色 /
   强调面 / 焦点环，亮暗各一套），然后 `cargo make pixel-schemes`。其余变量按规则派生，字色按它
   实际会落到的每个表面校正；单测会拦下「表面太亮 / 太暗」这类会让共享色阶不够对比度的种子色，
   `pixel-check` 再按真实表面审计整套 Tailwind 色阶。**别手改 `schemes.css`**。
8. **表面只分三级，一页里只让「当前任务块」用最重的一级**：L0 = 页底（`--background`），
   L1 = 平卡（`pxl-card border bg-card`，只有 2px 墨框，无影无高光；手写卡片与
   `flat_card_class()` 都属这一级），L2 = 窗口（`pxl-window` / `card_class()`，带内高光与
   4px 硬投影）。**一屏里所有块同重量 = 没有落点**：首页只有 Hero 与「快速开始」是 L2，
   今日任务、模块入口、装饰频谱都是 L1。目录 / 关键指标这类「一眼要看」的块才升到 L2。
9. **字号按「读」还是「扫」分，不按「长不长」分**：
   先记住字阶实际只有一串整数倍：**12 / 18 / 24 / 30 / 36…px**。`text-xs` 与 `text-sm` 同为 12px，
   `text-lg` 与 `text-xl` 同为 24px（`tokens.css`）—— 层级靠颜色与字体族，不靠 2px 的字号差；
   不要写 `text-[10px]` / `text-[11px]` 这类非 6 倍数的任意字号（点阵字体非整数倍缩放会发糊，
   `check-ui` ⑮ 已拦；SVG `<text>` 的字号是 viewBox 用户单位，不在此列）。
   - **主阅读对象**（题干、页面副标题这类必须逐字读的）用 body 默认的 18px（`text-base`）；
   - **扫读型内容**（解析正文、知识库要点 / 术语 / 步骤、表格、以及所有元信息）用 12px
     （`text-xs` / `text-sm` 同值）。判据是「一屏要能看几条」：390px 宽下 18px 会把一屏
     从 6 条压到 3 条，翻页成本高于单条舒适度。**2026-10-23 把解析正文与知识库 section
     放大到 18px，移动端实测后全部回退** —— 不要再按「长文就该更大」去统一放大；
   - **数字读数**（倒计时、比分、统计值）走 `pxl-label`（Silkscreen）或 `.pxl-stat`
     + `tabular-nums`，不要混在 12px 灰字里。
10. **动画只用 `motion.css` 里的**：位移 / 显隐 / 抖动 / 闪烁，缓动一律 `steps()`；
   **不要做缩放动画**（`scale-*` / `zoom-*` / 悬停旋转；中间帧会让点阵文字变糊，`check-ui` ⑫ 已拦）。
   **「上抬 / 下沉」只有一种实现：独立的 `translate` 属性**（`.pxl-btn` 与 `.motion-lift` 都是），
   `transform` 留给入场动画（`pxl-enter` / `reveal`）——两者各占一个属性才不会互相覆盖，
   测试读 `getComputedStyle(el).translate` 而不是矩阵。
   **焦点环是 2px 虚线**（全局 `:focus-visible` + `pxl-*` 控件自带），不要写 `ring-*` /
   `ring-offset-*` 顶替它（⑭）。悬停反馈是上抬 + 投影拉长，不用 `brightness()` 滤镜
   （会算出调色板之外的颜色）。新增动画必须同时写静态降级。
   `animate-in` / `animate-out`（tw-animate）的默认缓动是平滑 `ease`，`motion.css` 已在层外
   把它们收回 `steps(4, end)`；但**时长仍取 `--motion-*` 四档**（`motion-instant/fast/normal/slow`），
   写成 `duration-(--motion-normal)`；不要写 `duration-300` 这类毫秒数，也不要 `transition-all`
   （会动画布局属性）——写 `transition`（⑬）。

11. **答题选项的选中态用「整行」，不要动形状**：单选是切角八边形、多选是方形，形状是用来区分
   题型的；不要为了「更明显」去换组件或加圆角。选中态给整行浅底 + 左 2px 主色条
   （`components/question_card.rs` 的 `option_row_class`），并用等量负外边距抵消内边距，
   保证文字一格都不位移。判分后的对错配色是另一套（`pxl-chip` / 自绘选项），两套不要混。
   **判分时机由 `AnswerGate` 决定**（`ham_web_core::question`）：`show_answer` 只表示「允许显示答案」，
   不是「提前给答案」——没作答（也没主动展开）就不画答案行；多选题要显式「检查答案」
   （`QuestionCard.confirm_multiple`），勾第一个框不能把整套答案亮出来（练习页已开启）。
   判分结论给三个通道：行边色 + 行尾 ✓/✗（`common::OptionMark`）+ 常驻 `role="status"` 的文字结论。
   **「先选 → 看到答案 → 改成正确项」算不算偷看是统计语义**（影响错题本 / 连对 / 本周作答），
   改它要同时改 `question_card.rs` 与 `study.spec.ts`（「自己答对的才计」是既有契约），
   不要在界面层单独改。

12. **浮层层级只有一个来源**：`style/pixel/tokens.css` 的 `--z-*`（档位从下到上：bar → nav →
   dock → sheet → modal → popover → top）。写 `z-[var(--z-modal)]`，不要写
   `z-50` / `z-[70]`。硬编码的后果是下拉面板与 Dialog 面板同为 `z-50`、谁盖谁由 DOM
   顺序决定；下拉又必须能浮在模态之上（Dialog 里的选择器），所以它是单独一档。

13. **静态降级是「换一种表达」，不是「停掉」**：`prefers-reduced-motion` 与
   `data-pixel-motion="off"` 会把所有动画压成一帧（`motion.css`），所以新增的
   无限循环动画必须同时给静态替代 —— 加载指示换成两帧明暗（`pxl-idle-pulse`），
   纯装饰的读条直接不渲染。延迟也要一起归零（`transition-delay` / `animation-delay`），
   否则「即时」会变成「迟钝」（`[data-reveal]` 的 60ms 错峰曾漏在降级之外）。

14. **四层材质，屏幕只放数字与短状态**：机身（L0 与外壳）→ 面板（L1 / L2）→ 屏幕 → 指示灯。
   屏幕（`pxl-display`，取 `--display-*`）亮色下是反射式液晶（本方案纸色压深 + 墨色段码、无扫描线），暗色下是背光暗屏
   （本方案卡片色再压深一层 + 荧光读数）；两套都从**自己的纸色 / 卡片色**派生，主色只给限幅色偏（色相差 <= 12°）。只放读数、单位与几个字的状态
   （`LOCK`、「扫描中」）；**长文（题干、知识库正文）永远在纸面上**。唯一的例外是答案解析：它在屏幕上
   （`ExplanationCard` 的像素分支「DECODE · 解析」，理由见 [`decisions.md`](decisions.md) §11.6）。屏幕只坐在面板上，
   不直接落在页底；**大块屏幕一屏最多两块**（和「一页只有当前任务块是 L2」同一个口径），统计格、旋钮、题号这类
   读数小屏不计。**练习页的题号读数条与连对 S 表是「只坐在面板上」的显式豁免**：它们是题卡（当前任务块）
   的附属读数，按读数小屏计、不占两块上限，直接落在题卡上方，不再给它们套面板；
   这一页的大块屏幕只有解析上屏那一块。屏幕里的字只用 `--display-fg` / `--display-dim` /
   `--display-hot` / `--display-alarm` / `--display-ok`（`pxl-display` 下的 `pxl-d-*` 类），不要写 `text-foreground`
   —— 那是纸面的字色，不跟屏幕的配色走（屏幕色随明暗与配色方案单独派生，纸面字色落在屏幕上不保证对比度）。
   扫描线画在字的**下面**（背景层），不盖在文字上。
   数字读数走 `Readout`（SVG 七段 + 读屏文本），不要用普通文字假装七段。
15. **指示灯只有四个意思**：`Led` 的 `tone` = `Rx`（绿：锁定 / 正确 / 开）、`Tx`（红：发射 / 错误 / 告急 / 在考）、
   `Warn`（琥珀：忙 / 提醒 / 已标记）、`Info`（蓝：当前 / 信息），取值直接指向既有状态色（`--led-rx` → `--pxl-win` 等），
   不新增色相。灯是 `aria-hidden` 的装饰，**旁边必须有文字**或常驻 `role="status"` 的结论 —— 颜色不是唯一通道。
   **只有灯会循环闪烁**（1s 周期 `steps(1)`），文字、读数与大面积色块永远不闪；降级时闪烁变常亮
   （判分「锁定」的两下内框是一次性的，见 [`motion.md`](motion.md) §8）。
16. **电台元素必须承载功能，只写真的**：S 表表达掌握度 / 备考状态（S9 = 合格线，映射在 `ham_web_core::rig_panel`），
   知识频谱表达各分类正确率，瀑布表达作答记录。纯装饰的频谱只允许出现在解码 / 监听的「接收中」。
   不编造频率与呼号：示意频率只用真实频点，呼号取用户设置的本台呼号，没有就写「未设置」。
17. **电台动作有固定词汇**：按压、调谐、扫描、锁定、干扰（QRM）、换台、衰减、闪烁，时长与降级见
   [`docs/ui/motion.md`](motion.md) §8。新动效先在这八个里找，不另起名字；无限循环的（扫描、装饰频谱、干扰特征）
   要在滚出视口时暂停（`motion::pause_offscreen_in` + `data-pause-offscreen`，见 motion.md 规则 3）。

**可用的像素元素**

- 窗口面板：`pxl-window`（卡片原语，自带 2px 墨色描边 + 硬投影 + 四角螺丝）、`pxl-popover`（弹层）。
- 区段标题：`pxl-section-title`（卡片内的标题栏：微底纹 + 2px 墨色下沿 + 左侧主色方块）、
  `pxl-section-head`（页内分组标题，同样式但不带底纹与下沿，用在卡片外的 `h2`）、
  `pxl-sub-head`（题目附属信息的小标题：12px 灰字 + 同色小方块，答案解析 / 我的笔记用，层级低于题卡；
  现代风对应 `md-x-title`）。
  **不要再手抄 `border-b px-4 py-3 text-sm font-semibold`** —— 2026-10-20 之前这样的手抄有
  216 处，`font-semibold` 在点阵字体下不生效，标题既没有字重、又比 18px 的正文更小。
- 手写卡片：`pxl-card` —— **只是标记，本身不带任何样式**。卡片的 2px 描边、以及「卡片内贴边
  表格去掉最外圈双线」由 `surfaces.css` 按这个标记给（2026-10-13 之前这些规则拿
  `:is(.rounded-xl, …)` 当钩子）。手写卡片写成 `pxl-card border bg-card`；新写卡片优先用
  `SectionCard` / `card_class()`（= `pxl-window`，自带描边与投影，但那组表格规则只认
  `pxl-card`）。
- 进度条：完成度用 `Progress`，颜色只传 `tone`（`ProgressTone::Danger` 血条，低于 25% 自动闪烁 / `Green` 通关绿 /
  `Gold` 金币），不再写 `class="pxl-bar-*"`；占比 / 热度这类**度量**细条用 `BarMeter`。
- 精灵：`PixelSprite name="hero" scale=4`（`scale` 是**每格的屏幕像素数**，从接口上杜绝非整数倍）；
  成就徽章用 `badge_sprite(id)` 取精灵名。
- 动效类：`pxl-shake`（受击）、`pxl-flash`（闪白）、`pxl-bob`（待机）、`pxl-blink`、`pxl-float-up`（飘字）；
  `pxl-enter` / `pxl-enter-fade` 是弹层与遮罩的入场
  （`Dialog` / `Popover` 内部用，页面不用手写）。

**新增像素资源**（图标 / 精灵 / 字体都是「源数据 → 生成物」，产物已入库，日常 / CI 不重跑，**勿手改**）：

- **图标 / 精灵**：源数据在 `crates/tools/src/pixel/sprite_art.rs`（`ICON_MAP` 把 `IconKind` 映射到
  pixelarticons 文件名，`None` 的手绘稿在 `HAND_ICONS`，值机员 / 稀有 DX 台 / 怪物 / 徽章在 `SPRITES`）。
  无线电主题的手绘图标（`HAND_ICONS`，12×12 字符画、2px 像素格）：台站小屋 `Home`、调谐旋钮 `Settings`、
  方波 `Binary`、示波器 `Activity`、带通 `Filter`、真空管 `Flame`、秒表 `Timer`、日志页 `FileText`、
  无线电报文气泡 `MessagesSquare`、频谱屏 `Monitor` / `Tv`、QSL 信封 `Mail`、叠卡 `CreditCard`、螺丝刀 `Wrench`、
  路标 `Waypoints`，以及新增的 `Antenna`（八木天线）、`Ionosphere`（天波）、`Logbook`（通联日志）、
  `Mic`（话筒）、`MorseKey`（电键）、`QslCard`（QSL 卡片）、`Waterfall`（频谱瀑布）；
  其余语义图标（`Radio` / `RadioTower` / `Satellite` / `Orbit` / `Waves` / `AudioLines` / `Headphones` / `Gauge` /
  `Compass` / `Scale` / `Siren` / `Trophy` 等）保留原有像素画。新增 `IconKind` 必须在 `ICON_MAP` 与 `HAND_ICONS`
  登记，漏了 `cargo test` 会红；
  改完跑 `cargo make pixel-sprites` 重新生成 `crates/app/src/icons/pixel/` 下的文件：设了 `PIXELARTICONS_DIR`
  （pixelarticons 的 svg 目录）才连 `icon_paths.rs` 一起生成，不设只重写 `sprite_data.rs` —— 只改精灵不需要图标集。
  怪物精灵（`mon_*`）在像素风里已换成干扰频谱（§3.4），保留是因为现代风的插画按同一个名字取图。新增 `IconKind` 漏了映射会
  直接编译失败（`name()` 与生成的 `icon_path()` 都是穷尽 `match`）。
- **字体**：跑 `cargo make fonts-pixel` 重新生成 `public/fonts/pixel-*.woff2` 与
  `crates/app/style/pixel/fonts-pixel.css`。原始 TTF 取 `FONT_SRC`（默认 `tmp/fonts`），
  本机没有就先跑 `cargo make fonts-fetch` 下下来（版本钉在 `Makefile.toml` 里）。
  **只在新增大量中文文案、或换字体版本时才需要重跑**；语料外的生僻字由字体栈末尾的系统中文字体兜底，
  不影响使用。原始字体的下载地址与许可证见 `public/fonts/LICENSES`。

**两个显示偏好**（设置里，持久化在 `ui:pixelMotion` / `ui:readableFont`，落在 `<html>` 的 `data-*`）：
`data-pixel-motion="off"` 或系统「减少动态效果」时所有动画降为静态帧；
`data-readable-font="on"` 时正文切回抗锯齿的 Geist（标题 / HUD 仍是像素字体）。
**新增样式要在这两种状态下都看一眼**。

## 3. 决策表：要什么 → 用哪个

| 场景 | 用 | 不要用 |
|---|---|---|
| 单行文本 / 搜索 / 密码 / 邮箱 / tel / url | `Input`（`kind=InputType::Search` 等） | `<input>` |
| 数字（有上下限、步进） | `NumberField`（`controls=false` 关掉加减按钮） | `<input type="number">` |
| 数字（**负数**，或要保留 `-` / `1.` 这类半截输入） | `NumberField` + `kind=NumberKind::Decimal` | 默认的 `type="number"`：半截输入时 `value` 会返回空串 |
| 多行文本 | `Textarea` | `<textarea>` |
| 少量固定选项 | `SimpleSelect` + `SelectOption` | `<select>` |
| 选项要富文本 / 长列表 | `Select` + `SelectItem` | — |
| 日期 / 时间 | `DatePicker` / `TimePicker` | `<input type="date">` |
| 是 / 否（**改完立即生效**的设置项） | `Switch` | `<input type="checkbox">` |
| 是 / 否（**随表单一起提交**的字段） | `Checkbox` | `<input type="checkbox">` |
| 数值范围（滑杆） | `Slider` | `<input type="range">` |
| 面板上的调谐量（音调 / 音量 / 增益，范围小、常凭手感调） | `Knob`（自带标签与读数；像素风是旋钮 + 读数屏，现代风是「标签 + `Slider` + 数值」） | `<input type="range">` / 手写 `role="slider"` |
| 互斥选择（表单里、选项带文字、和标签配套） | `RadioGroup` + `RadioGroupItem` | 手写 chip |
| 互斥选择（工具条上、选项很短、横排一行） | `ChipGroup` + `Chip` | 手写 chip |
| 互斥选择（**整行宽度的列表**：侧栏、抽屉、工具目录） | `Directory` + `DirectoryItem` / `DirectorySubItem` | 手写列表项 |
| 筛选开关（可以一个都不选） | `ChipToggle` | — |
| **视图切换**（选中项决定下面显示哪一块面板） | `Tabs` + `TabsList` / `TabsTrigger` / `TabsPanel` | 用 `ChipGroup` 冒充（语义是 radio，读屏不会按 tabpanel 播报）/ 手写 `role="tablist"` |
| 答题选项（点击即判分） | `QuizOption` | 手写 `<button class="…">` |
| 选择文件（按钮） | `FileInput` | `<input type="file" class="hidden">` + 标签按钮 |
| 选择文件（**整块拖放区**） | `FileDropZone` | 手写 `<label for>` + 隐藏 input |
| **执行动作**（提交、打开弹层、切换状态） | `Button` | `<button class=…>` |
| **跳转**（能中键新开、右键复制地址） | `ButtonLink` | `<a class=button_class(…)>` |
| 标签 + 控件 + 提示 / 错误 | `Field`（`hint` / `error` / `required`） | 手写 `<label>` + `<span>` |
| 进度、分隔线、统计块、标签文字 | `Progress` / `Separator` / `Stat` / `Label` | 手写 |
| 数据表格 | `Table` + `TableHead` / `TableBody` / `TableRow` / `TableHeader` / `TableCell` | 手写 `<table>`（2026-10-15 起收口） |
| 表格为空 | `TableEmpty`（跨列一行提示） | 各页手写 `<tr><td colspan=…>暂无数据</td></tr>` |
| 裸 `<table>` 的横向滚动容器（现代风知识页 / 速查页，不走 `Table` 的那类） | `ScrollRegion`（溢出时自动 `tabindex` + `role="region"`；第一个子元素必须是 `<table>`） | 手写 `<div class="md-table-scroll">`（溢出时键盘不可达，axe `scrollable-region-focusable`） |
| 可排序的表头 | `TableHeader` 的 `sort`（输出 `aria-sort`）+ 自己的排序按钮 | 只换箭头图标、不给 `aria-sort` |
| 数字列（分数 / 距离 / 次数） | `TableCell` 的 `numeric=true`（右对齐 + `tabular-nums`） | 靠调用点记得写 `text-right tabular-nums` |
| 列表分页 | `Pagination` | 手写页码 / `.slice()` 截断 |
| 轻量操作反馈（成功 / 已复制 / 导入完成） | `ui::push_success` / `push_error`（全局 `ToastRoot`） | 原生 `alert`（已清零）/ 内联「成功」文字 |
| 需要用户确认的失败 | `MessageDialog` | Toast（Toast 自动消失，确认类信息会被错过） |
| **破坏性 / 不可逆操作**（删除、清空、合并、批量标记） | `ui::confirm(title, description, confirm_text, tone, on_confirm)`（全局 `ConfirmRoot` 挂在 `App`） | 原生 `window.confirm`（2026-10-23 已清零：不能本地化按钮、与像素主题割裂）/ 单击即生效 |
| 失败态（请求失败 / 解析失败） | `EmptyState` + 就地重试按钮 | 与「没有数据」共用一个空态（用户分不清是网断了还是本来没有） |
| 解码 / 长任务的「已用时」读数 | `DecodeElapsed`（配 `DecodeSession.elapsed_ms`） | 手写 `setInterval` / 只给一个转圈 |
| 悬停 / 聚焦才显示的提示 | `Tooltip` | 原生 `title=`；子元素不可聚焦时补 `tabindex="0"`，数值信息另写 `aria-label` |
| 移动端侧栏替代（分类 / 导航：右下角悬浮按钮 + 右侧抽屉） | `MobileNavDrawer` | 手写横滑分类条 / 手搭悬浮按钮 + 抽屉 |

五个易混对子的区别：

- `RadioGroup` 与 `ChipGroup` —— **密度不是语义**（都输出 `role="radiogroup"` / `role="radio"` +
  `aria-checked`）：选项带文字、和 `Field` 标签配套用前者；选项本身很短（`20m`、`三单元八木`）、
  横排一行用后者。侧栏那种「整行宽 + 左色点 + 右计数」的列表用 `Directory`。
- `Button` 与 `ButtonLink` —— **元素语义**：动作与跳转不要混用（理由见 ui/README.md）。
- `Button` 与 `Chip` —— 单选语义是 `chip`（`aria-checked`）、独立开关是 `ChipToggle`
  （`aria-pressed`）；纯动作才是 `Button`。
- `FileInput` 与 `FileDropZone` —— **交互形态**：只要一个「选择文件」按钮用前者；上传解码类
  页面那种「整块区域可点击、可把文件拖进来」的用后者（`title` / `icon` / `hint` / `disabled`
  传不同参数即可，通用提示行「点击选择或拖拽」由组件内置；非音频上传位用 `choose_hint`
  覆盖该行的音频版文案）。
- `ChipGroup` 与 `Tabs` —— **筛选还是视图**：选中后**下面那块内容被过滤**（`20m`、`A 类`、
  `未寄出 / 全部`）用 `ChipGroup`（`role="radiogroup"`）；选中后**换了一整块内容**
  （Koch 训练 / 呼号抄收 / 发报练习这类互斥面板）用 `Tabs`（`role="tablist"`）。
  判错的代价是语义与键盘行为都错：把筛选器标成 tab，读屏会按 tabpanel 播报；
  把互斥视图留在 chip 里，则拿不到方向键换页与 `aria-controls` 的关联。
  一页里**并列且需要同时看**的分区两个都不要用：走 §4 的 `StickyPanel` 目录 + 纵向堆叠。

### 3.1 按钮的尺寸与变体速查

| 场景 | 用 |
|---|---|
| 表格行内 / 工具条的**纯文本**小按钮 | `Size::Xs`（`h-6`）+ `Variant::Outline` |
| 紧凑图标按钮（朗读、关闭、缩放、删除） | `Size::IconSm`（`size-6`）+ `Variant::Ghost` / `Outline`；**必填** `aria_label` |
| 句内的「编辑 / 删除 / 关闭」（透明底、悬停换色） | `Variant::Text` + `Size::Xs`；悬停变红补 `class="hover:text-hp-text"` |
| 工具栏筛选、卡片操作 | `Size::Sm`（`h-8`） |
| 表单主体、弹层主操作 | `Size::Default`（`h-10`，默认档） |
| 落地页主操作（首页 Hero） | `Size::Lg`（`h-12`）—— 表单与工具栏里不要用 |
| 折叠 / 下拉开关 | 上面任一形态 + `aria_expanded=Signal::derive(…)`（面板有 id 时配 `aria_controls`） |

尺寸档对应的高度（`h-6` / `h-8` / `h-10` / `h-12`）都是 4 的倍数（§2 硬规则 2）；
`Size::IconSm` 是 `size-6`，正好装下 24px 的像素图标（硬规则 3）。

### 3.2 页面内容块（`components/common/`）

上面是控件，这些是**内容块** —— 不在 `ui/` 里，但同样是「只有一个来源」：同一个版式在页面里
手抄第二份，就是下一次视觉走样的起点（知识库各页的要点 / 术语 / 表格 / 步骤已经收口到这四个）。

| 要什么 | 用 | 不要用 |
|---|---|---|
| 知识库正文的要点 / 术语 / 三列对照表 / 步骤 | `BulletSection` / `ConceptsSection` / `TableSection` / `StepsSection` | 手写 `<ul>` / 两列网格 / `<table>` |
| 页脚的依据溯源行（「依据 XX，YYYY-MM 核对」） | `ProvenanceNote` | 手写一行小字 |
| 空态（图标 + 标题 + 说明 + 操作） | 页面级：`EmptyState`；卡片内：`EmptyState plain=true` | 手写居中的提示块；卡片内再套带框版本（双线框） |
| 内容卡片（标题栏 + 正文） | `SectionCard`（`meta` 放标题栏右侧元信息，`href` 做整卡可点，见下） | 再抄一份 `pxl-card border bg-card`；整张手写 `<a class="block pxl-card …">`；`flat_card_class` + `CARD_HEADER` + `card_title_class` 那三件套（新代码） |
| 卡片里的区段标题 / 卡片外的分组标题 | `pxl-section-title` / `pxl-section-head` | 手抄 `border-b px-4 py-3 text-sm font-semibold` |
| 单按钮结果提示（成功 / 失败 / 已复制） | `MessageDialog` | 手搭 `Dialog` + 一个按钮 |
| 加载中（短等待）/ 首屏骨架 / 整页加载 | `Loading` / `Skeleton` / `PageLoading` | 手写 spinner / 一片留白 / 一行 `p-6` 文字（会脱出 `PageContainer`） |
| 解码 / 长任务的「已用时」读数 | `DecodeElapsed`（配 `DecodeSession.elapsed_ms`） | 手写 `setInterval` 或干脆不给反馈 |
| 图例条（色块 + 文字） | `Legend` | 手写色块 + 文字 |
| 题图（缩略图 + 点击放大） | `PreviewableImage` | 手搭 `Dialog` + `<img>` |
| 题目笔记编辑区 | `NoteEditor` | 手写 `Textarea` + 存取逻辑 |
| 答题进度头 / 底部固定操作栏 | `QuestionProgressHeader` / `BottomBar` | 手写进度行 / 固定底栏 |
| 限时考试的剩余时间读数 | `ExamClock`（七段屏，坐在 Boss 舞台的 ON AIR 读数屏上，页头不重复）+ `ExamBarClock`（底栏里的朴素文字，滚动后仍可见；档位都由 `ham_web_core::exam_clock` 判定） | 手抄 `format_ms` + 自己定「最后 60 秒变红」；在页头再放一份；把底栏那份删掉（长题 / 看图滚动后读数就没了） |
| 答题卡（抽屉 + 题号格子） | `AnswerCardSheet` / `AnswerCardCell` | 手写格子网格 |
| 答案解析（折叠 + 法规引用 + 朗读） | `ExplanationCard`（入参是解析文本；题目来自存档快照的，文本经 `data::snapshot_explanation` / `data::review_explanation` 取，见 [`docs/data/explanations.md`](../data/explanations.md)「存档快照里的解析」；首次展开前不渲染正文） | 手写折叠区 |

**加载形态按「等多久 × 在哪块」选，不按个人习惯**：

| 等待时长 | 区域 | 用 | 不要 |
|---|---|---|---|
| < 300ms | 任意 | 什么都不给（闪一下骨架比空白更晃） | 一闪而过的 spinner |
| 300ms–2s | 卡片 / 区块内 | `LoadingBlock`（骨架）或 `Loading`（一条动词） | 整页 `PageLoading` |
| > 2s | 卡片 / 解码类 | 骨架 + 一句动词说明 + `DecodeElapsed` 的已用时读数 | 只给一个转圈（转圈区分不了「慢」与「死了」） |
| 首次挂载 | 整页 | `PageLoading`（页头 + 内容轮廓） | 一片留白 + 右下角小 spinner |

`Loading` 只给按钮内部与「一句话就能说清」的局部等待；整块内容没到时用骨架。
所有加载态都必须带 `role="status"` + `aria-busy`（三个组件已内置，`Loading` 不再例外）。

**内容卡片的外壳只有一份（`SectionCard`）**。首页下半部分曾同时存在三种外壳（窗口级
`card_class`、平卡 `flat_card_class`、整张手写的 `<a>`）：标题体、内边距、卡片间距、悬停反馈
各不相同，用户凭外观判断不出哪张能点。统一后：

| 场景 | 写法 | 外观 |
|---|---|---|
| 普通内容卡 | `<SectionCard title=… meta=…>正文（自带 p-4）</SectionCard>` | L1 平卡：2px 墨框、零投影；标题栏是 `pxl-section-title`（Silkscreen + 主色方块 + 墨色下沿）；标题是真正的 `h2` |
| 标题栏右侧的元信息（待复习数、连续天数、「查看详情 →」） | `meta=ViewFn::from(move \|\| …)` | 12px 灰字，放在 `h2` **外面**，不进标题的无障碍名 |
| **整卡可点** | `href="/x"`（标题成为铺满整卡的链接） | 额外带 `motion-lift`：悬停上抬 2px + 硬投影 + 淡强调底；键盘焦点是画在**整张卡**上的虚线框 |
| 一页里的「当前任务块」 | 不用 `SectionCard`，用 `card_class` / `pxl-window`（L2） | 内高光 + 4px 硬投影（§2 硬规则 8） |

约定：**悬停有反馈 = 整卡可点**，不可点的卡片不要加 `motion-lift`（悬停位移会干扰阅读）。
整卡可点的卡片里如果还有按钮 / 链接，给它们 `relative z-10` 浮到铺满的标题链接之上（否则点不到），
也不要把整张卡写成一个 `<a>`（链接里嵌按钮是无效嵌套）。卡片之间的间距由外层容器的 `space-y-6`
给，卡片自己**不带** `mb-*`（`card_class` / `flat_card_class` 带 `mb-[24px]`，混用会让间距时 24 时 48）。
手写悬停位移 / 带色软阴影（`hover:-translate-y-1`、`hover:shadow-lg`、`shadow-primary/10`）
`check-ui` ⑰ 已拦。

`EmptyState` 的两个档按**上下文**选，不按文案长短：页面级用默认档（自带 `pxl-card` 与入场），
卡片内的空列表用 `plain=true`（无边框、上下留白更小，否则卡片里套卡片）。三类**不要**迁：
打印区（`/print`、QSL 标签：边框与入场会印到纸上）、`<tbody>` 内（`div` 会破坏表格语义）、
「条幅式提示」（`spot_coverage`：左对齐一条，不是居中空态）。

考试 / 练习 / 导航三族组件（`components/exam/`、`components/practice/`、`components/navigation/`）
只在对应流程里用，不在此表：改它们直接读文件头注释（弹层的开合、`Portal`、焦点与滚动锁都写在里面）。

**首页的分段靠各块自己的 `mt-6`**：首页把 `PageContainer` 的 `space-y-6` 关成了 `space-y-0`（首屏的
Hero 与快速开始要更松的节奏），所以每一块都必须自己写 `mt-6` 分段——漏一个，两块上下墨框就贴在一起
（模块卡片行与「今日学习队列」曾因此贴死，2026-11-14 修）。新增首页区块时照抄相邻块的 `mt-6`，
`ui_spec.spec.ts` 的「H4 首页：三列模块卡片与今日学习队列之间有间距」会拦。

**顶栏一排控件等高**：站标、三个波段键（`GroupMenu`）、搜索、设置、HUD 读数屏在同一行里
**高度一致**，且都是该行（桌面 40px / 窄屏 64px）的居中项、上下留同样的 2px / 12px。像素风的边框是
2px 墨框，差一档高度就一眼看得出来（此前站标与右侧按钮 40px 顶到行边、波段键 36px、HUD 32px，
三种高度并存）。取值：桌面 `xl:h-9` / `xl:size-9`（36px），`<xl` 40px 跟随图标按钮；高度一律写在
元素上、用 Tailwind 的 `xl:` 切换，不要在 CSS 里另写 px 媒体查询（`max-width: 1279px` 与 `xl:` 的
`80rem` 在小数宽度和非 16px 默认字号下会错开，这一行就又参差了）。
新增顶栏控件时照同一档取高，`ui_spec.spec.ts` 的「顶栏一排控件等高」在 390 / 1024 / 1440 三档会拦。

**顶栏总高在每一档都是 66px，而 66 是页头吸顶偏移的前提**：窄屏是 64px 行（`h-16`）+
2px 下沿，桌面是 40px 行（`xl:h-10`）+ 24px 换台刻度尺 + 2px 下沿。两档拼法不同、结果必须是同一个数，
因为 `PAGE_HEADER_BAR` 写死了 `top-[66px]`（`page_header.rs` 里有同样的注释）。

判据：**别只给中间某一档加第二条行**（刻度尺 / 横幅 / 状态条）。反例：把换台刻度尺提前到 `md`
显示，平板档的顶栏就成了 90px，而页头照旧吸在 66px —— 标题上沿被压住 24px，且只在 768–1279
这一档露出来。要加就先确认那一档还能把行高压回 66，否则不要加。
`ui_spec.spec.ts` 的 G0 在 `390 / 767 / 768 / 900 / 1024 / 1279 / 1280 / 1440` 八档上
量「页头吸顶上沿 ≥ 顶栏下沿」，漏一档就红（新增宽度档时补进去）。

**站名按宽度有四种形态**：`<360` 只有站标，360–767 是单行丝印站名；**768–1279 收成只留站标**
（这一档要给三个波段键腾位置，站名是唯一舍得的装饰）；`≥1280` 是两行标题，装饰副标题只在
`2xl` 给。

### 3.3 移动端侧栏替代（`MobileNavDrawer`）

应用外壳自己的移动端导航只有一份，按宽度换形态（断点见下）：

- **手机（`<md`，即 `<768`）**：顶栏右端的汉堡按钮开面板 —— `mobile_nav_panel.rs` 的「段标签栏 +
  段内容」（段由 `ui::Tabs` 切换，段内的分组与条目在 `mobile_nav_section.rs`，三段的清单在
  `nav_sections.rs`），配合底部 `MobileTabs`（激活态 = 顶部 4px 主色条 + 浅底，不只靠字色）。
- **平板起（`≥768`）**：顶栏里直接摆三个分组下拉（`GroupMenu`），汉堡、底部 `MobileTabs`
  与手机面板**一起退场**。页面不要另写导航 / 底部条。

**为什么平板就不要汉堡了**：平板最宽 1279px，装得下三个波段键；把能一眼看到的入口折进汉堡，
只是让用户在平板上多点一次。实测（含西语最长标签）768px 下三个键 + 站标 + 右侧动作组还剩
93px 余量，所以这一档**不带下拉箭头**（箭头是三个键里唯一的非文字件，`GroupMenu` 里写成
`hidden xl:block`）——「这是个下拉」由 `aria-expanded`（读屏念「已折叠 / 已展开」）、面板开合和按下去的
样子说清。**不带 `aria-haspopup`**：面板是一组导航链接，既不是菜单（`true` 会被读成「菜单」），也不是对话框
（`dialog` 要求面板 `role="dialog"`），按 W3C APG 的「Disclosure Navigation」只用 `aria-expanded` + `aria-controls`。
焦点在波段键或面板内按 Esc 收起，焦点还给波段键（`group_menu.rs`）。

**手机档的汉堡也只有这一个开关。** 底部 `MobileTabs` 里没有「更多」—— 两处都能开同一个面板时，
用户得先猜哪个「更多」才是想找的那个；而底栏在答题类页面上会被整条隐藏
（`body.no-site-footer`），那几页就只剩顶栏那颗。新增菜单入口前先看这条：全站菜单不许有第二个开关。

那个下拉面板**挂在 `<nav>` 上，不在顶栏那层内容 div 里**：那层是 `max-w-5xl` 版心，
面板以它为定位祖先，`inset-x-0` 就会被那条宽度收窄，左右各空出一条、露出下面的页面；挪到
`<nav>` 下（`sticky` 即定位祖先）后铺满整宽，内容由面板自己的 `px-4` 与顶栏同一内边距对齐。

排版**不在三段之间并列**，而是「一次只看一段」：

- 顶部是三个段的标签栏（`pxl-tablist` / `pxl-tab`，与页内 `Tabs` 同一套记号）；
  320px 下西语放不下时**横向滚动**（`flex-nowrap overflow-x-auto`），不折行 ——
  折成两行会把下面的内容区挤掉一整条；
- 段内是「分组小标题 + 网格」：手机一列、`sm` 两列、`lg` 三列（面板在 `xl` 消失，
  所以不需要更宽的档）。**不再折叠**：手机上「先展开段、再展开分组」要点两次才看得见一个入口，
  而知识库有 7 个分组、116 个入口，滚两屏之后折叠的段标题也就看不见了；
- 打开时停在**当前页所在的那一段**（`nav_sections::section_of`）：菜单的默认视图要回答
  「我在哪、附近还有什么」。不记上次浏览点过哪里（与桌面下拉 `GroupMenu` 同一条口径）。

**面板限高扣掉贴底层**：`max-h-[calc(100svh-var(--nav-h)-var(--fixed-bottom-h))]`。
两个变量都由 `ui::ScrollBar` 实测写在根元素上（导航高度、贴底栏高度），不要在这里写 64 / 4rem ——
答题类页面把底栏换成操作栏时，`--fixed-bottom-h` 会自动跟随，最后一行入口不会被压住。
`ui_spec.spec.ts` 的 E3b 量「面板下沿 ≤ 底部 Tab 上沿」。

面板里**只有导航**，没有任何配置类控件，也没有全局动作按钮：

- 语言与全部外观设置在顶栏齿轮打开的设置对话框里（齿轮各宽度都常驻，见 `settings_dialog.rs`）。
  以前这里有一套语言按钮组和「外观与动效」入口，同一个操作在 `sm`–`xl` 区间会同时出现两个入口。
- 数据备份在设置对话框底部与页脚各有入口，这里不再摆第三个。
- **不放「首页」**：底部 `MobileTabs` 与顶栏站标都直达首页，再列一次只会把导航挤到第二屏。
- **不放「全站搜索」**：顶栏那颗搜索图标在小屏也常驻（`nav_bar.rs`），菜单里再摆一份
  只是把同一个弹层包进另一个弹层（要先把菜单关掉才看得见结果）。

侧栏在移动端被 `hidden md:block` / `hidden lg:block` 藏掉之后，分类 / 导航入口要用
`ui::MobileNavDrawer`（右下角悬浮按钮 + 右侧抽屉，复用 `Sheet`）补上。浏览 / 术语表 /
工具目录三个页面已收口到这里 —— 以后「小屏藏侧栏」的场景照这个来，**不要再写横滑分类条**，
也不要手搭「悬浮按钮 + 抽屉」。

```rust
let cat_open = RwSignal::new(false);
// 分类列表：桌面侧栏与移动端抽屉共用同一份
let category_tree = move || {
  view! {
    <DirectorySubItem
      label=…
      active=…
      on_click=Callback::new(move |_| {
        select(ALL);
        cat_open.set(false);   // 选中后收起抽屉（桌面端点这一下无副作用）
      })
    />
    {…其余列表项，点击回调同样带 `cat_open.set(false)`…}
  }
};
view! {
  <aside class="hidden md:block"><div class="sticky …">{category_tree()}</div></aside>
  <MobileNavDrawer
    open=cat_open
    title=Signal::derive(move || t("域.抽屉标题"))
    button_label=Signal::derive(move || t("域.按钮名"))
    icon=IconKind::SlidersHorizontal
    class="md:hidden"        // 与侧栏断点配套：md:block → md:hidden；lg:block → lg:hidden
  >
    {category_tree()}
  </MobileNavDrawer>
}
```

使用要点：

- **`open` 由调用方持有**：抽屉内容的点击回调里要主动 `open.set(false)` 收起；
- **`class` 传断点类**（`md:hidden` / `lg:hidden`），永远与侧栏的显示断点配套；
- `title` / `button_label` 用 `Signal::derive(move || t("…"))`；`button_label` 是悬浮按钮的
  无障碍名（图标按钮必填，§6）；
- **轻点打开、拖动移动**：位移 ≤ 6px 视为轻点（打开抽屉），超过则拖动改位置；位置收拢在
  视口内、松手写入 `localStorage["fab-position"]`（**全站共享**同一个位置）；旋转 / 换设备后
  由 resize 收拢回屏内。拖动判定与收拢在 `ham_web_core::fab`（纯计算，带单测）；
- **键盘可达**：Enter / Space 走 `Button` 的 click 通道，照常打开抽屉；
- 抽屉内容较长时 `Sheet` 自己会滚（`children` 外层已带 `overflow-y-auto`）。

已知取舍：抽屉永远从**右侧**滑出（复用 `Sheet`），按钮拖到左边也不会换侧；悬浮按钮是
像素风方形（§2 零圆角），不是系统风格的圆形 FAB；位置存的是绝对像素，不记忆「贴左 / 贴右」。

### 3.4 电台组件（`ui/` 的基础件 + `components/radio/` 的组合件）

「电台前面板」语言（§2 硬规则 14–17）的组件与类名，版式以 canvas「Pixel Rig」为准。基础件在 `ui/`（控件也要用它们，
`ui/` 不反过来依赖 `components/`）；`components/radio/` 里是只读的组合显示件，只产出 `pxl-*` 类名 —— 在两套皮肤共用的
页面里要放进像素分支（`is_modern_at_mount()` 分叉），现代风保留它自己的实现。

| 要什么 | 用 | 说明 |
|---|---|---|
| 屏幕容器 | `pxl-display` 类（`radio.css`） | 亮色是液晶、暗色是背光屏（取值随明暗与配色方案派生）；里面的字只用 `pxl-d-dim` / `pxl-d-hot` / `pxl-d-ok` / `pxl-d-alarm` 这几档，不写纸面字色 |
| 数字读数（等级、S 值、倒计时、分数、条数） | `ui::Readout`（`text` + 读屏 `label` + `scale` 1–4 + `tone`） | SVG 七段，认得的字符见 `ham_web_core::rig_panel::segment_mask`；不给 `label` 时整块 `aria-hidden`，读屏文本由调用方另放（`sr-only`） |
| 状态指示灯 | `ui::Led`（`tone` + `state`，`small` = 8px） | `aria-hidden` 的装饰，旁边必须有文字或 `role="status"` 的结论 |
| 按键里的灯位 | `Button` / `ButtonLink` 的 `led` + `led_on` | 主操作「发射键」、「标记本题」这类；`loading` 时像素风是琥珀灯闪（不转圈）。现代风不读 |
| 统计格 | `ui::Stat` | 像素风是纸面卡里的一块七段小屏（数值另有 `sr-only` 文本） |
| 开关 | `ui::Switch` | 像素风一行：绿灯 + 拨杆（凹槽、竖纹）+ ON / OFF 丝印；`class` 给整行 |
| 波段键 | `ui::Chip` / `ChipToggle` | 每键一灯（`chip/chip_lamp.rs`），选中 = 按进去 + 顶部 4px 灯条 + 灯亮 |
| 调谐推子 | `ui::Slider` | 像素风外面包一层：21 道刻度 + 24 格分段轨道 + 红指针滑块；`class` 给外层 |
| 旋钮 | `ui::Knob`（`label` / `aria_label` / `readout` + `unit` / `aria_valuetext`） | 80px，旁边是标签与读数屏；现代风是「标签 + `Slider` + 数值」一行 |
| 掌握度 / 备考状态 | `SignalMeter`（`units`，`None` = 无数据；可选 `peak` 峰值保持） | `role="meter"`；峰值必须是真实记录过的值（首页 = 最近几次里最好的一次模拟考试，练习 = 本次最高连对） |
| 刻度尺 + 指针 | `TuningScale`（`marks` 丝印标签与位置、`needle`、`sweeping`） | 顶栏下沿的换台刻度（`navigation/band_scale.rs`）、搜索面板的扫描刻度；`aria-hidden` |
| 屏幕上的电平格（经验条一类） | `pxl-meter-bar` + `pxl-meter-seg[data-lit]`，列数写 `[--cells:N]` | 自己补 `role="progressbar"` 与 `aria-label` |
| 干扰（QRM）的形象 | `QrmSignature`（`kind` = `rig_panel::qrm_kind(一级分类 key)`，`strength` 0–1，`animate`）+ `qrm_name(kind)` | 每个一级分类一种真实干扰现象的频谱样子；`aria-hidden`，名字与强度另写文字。`animate` 的两帧轮换会在滚出视口时暂停 |
| 星级 / 匹配度 | `SignalBars`（`lit` + `total`；格高 4 / 8 / 12 / 16px） | `aria-hidden`：数量要另有文字或外层 `role="img"` 的 `aria-label`；搜索结果的匹配度取 `core::search::match_strength` |
| 电量（抗干扰里玩家的血量） | `Battery`（`level` / `max` / `label`） | `role="progressbar"`；纸面上用状态色，坐在屏幕里改用屏幕色 |
| 判分时的「锁定 / 干扰」手感 | 题卡根节点的 `data-signal`；判分结果另经 `QuestionCard` 的 `verdict_out` 交给页面 | 练习页上方的 `PracticeRig`（题号 + LOCK / QRM、连对 S 表）读它 |
| 页头的所属分组 | `PageHeader` 内置（`common::BandTag`，桌面端才显示） | 页面不用手写 |

**关键页面的像素版式**（都只在像素分支）：首页「主显示屏」面板（`pages/home/base_hero.rs`）→ 快速开始（波段键）→
知识频谱（柱下写分类简称，英 / 西语是三字母代码）→ 今日值机紧凑列表；练习页的 `PracticeRig` 与上屏的解析；
考试页的 ON AIR 头部（`pages/exam/boss_stage.rs`）与 `lg` 以下铺在页面里的答题卡（`AnswerCardPanel`，桌面档仍是弹窗）；
成绩 QSL 卡（`components/exam/boss_verdict.rs`，与导出图 `share_score` 同一张卡）；搜索扫描面板；404 无信号；
抗干扰的本台屏 / 干扰屏（`pages/battle/pixel_battle_stage.rs`；`battle_stage.rs` 是现代风舞台，同时是两套的派发点）。

**入口文案用白话**：移动端底部 Tab（`components/navigation/mobile_tabs.rs`，只在 `<md` 出现）是
「灯 + 白话文字」，不画图标；分类名按「用户找得到」命名（首页 / 练习 / 考试 / 错题），
不要用「基地 / 地图 / 图鉴」这类关卡隐喻 —— 隐喻是氛围，不是导航。**底栏里没有「更多」**：
全站菜单的唯一入口是顶栏右端的汉堡（`aria_controls` 指向 `#nav-mobile-panel`），底栏在答题类页面上
会被整条隐藏，只有顶栏那颗每种页面都在；平板起连底栏都没有（导航直接摆在顶栏里）。

## 4. 页面骨架与内容宽度

内容页**每套风格各只有一种宽度**，而且只在两处定义 —— `PageContainer`（正文）与
`PageHeader`（页头标题栏），都在 `crates/app/src/components/common/`：

| 风格 | 宽度 | 来源 |
|---|---|---|
| 像素风 | `max-w-5xl` = `--page-max` = 1200px | 两个组件里的工具类；**值不是 Tailwind 默认的 1024** —— `style/pixel/tokens.css` 的 `@theme` 把 `--container-5xl` 重定义成 `var(--page-max)` |
| 现代风 | `--md-page-max` = `--page-max` = 1200px | `style/modern/tokens.css`；`style/modern/kit/08-motion.css` 里把 `.max-w-5xl` 覆盖成它，所以页头、正文、页脚、底部工具条、顶栏一起换 |

两套皮肤的版心因此**同宽**（1200px）：`--page-max` 只在 `style/input.css` 定义一次，
改宽度只改那一行，任何一侧都不许再写死像素值（`check-ui` 的宽度清单守着）。

页面里**不写** `max-w-*`、**不写** `container`、**不写** `mx-auto` 的宽度容器；
现代风的首页／内容页／文章页也统一取 `--md-page-max`，不要另开窄版心（以前文章页
有自己的 860，与顶栏、页脚对不上，换页时版心会跳）。

一个内容页的骨架就这两行：

```rust
<PageHeader title=move || t("域.标题") subtitle=move || t("域.副标题") />
<PageContainer>
  …内容块（`SectionCard` 等）…
</PageContainer>
```

| 要什么 | 用 | 说明 |
|---|---|---|
| 页头（标题 + 副标题） | `PageHeader` | `actions=ViewFn::from(move || view! { … })` 放右侧操作区；吸顶偏移默认 `top-[66px]`（= 顶栏在**每一档**的实测总高：窄屏 64px 行 + 2px 下沿、桌面 40px 行 + 24px 换台刻度尺 + 2px 下沿，两者都正好 66）；**窄屏只留标题，其余折进「更多选项」**（见下「窄屏折叠页头」）；吸顶骨架类名集中在 `PAGE_HEADER_BAR`，刻意的例外（打印页）也复用同一常量 |
| 页内第二根吸顶栏（目录导航 / 侧栏） | `StickyPanel` | 吸顶偏移自动量「页头底边 + 面板与页头之间的原始间距」，页头折行 / 切语言 / 断点切换都跟随，零错位；面板内需要限高的滚动子元素用 `var(--sticky-top)` 计算剩余高度（如 `max-h-[calc(100vh-var(--sticky-top)-16px)]`） |
| 多行页头（标题行 + 工具条 / 确认条） | `PageHeader` 的 `children` | 子节点渲染在标题行下方；自己写一行 `mx-auto flex max-w-5xl …` 与标题行左边缘对齐（窄屏折进「更多选项」，见下「窄屏折叠页头」） |
| 页面正文 | `PageContainer` | 默认 `space-y-6 px-4 py-5`；间距 / 内边距不同就用 `class` 覆盖；页面内锚点用 `id="…"` |
| 内容块滚动浮现 | `PageContainer` 的 `reveal=true` | 直接子元素进入视口时逐个浮现（同批 60ms 错峰）；`KnowledgePage` 已默认开启，普通内容页不必开 |
| 知识库正文页 | `KnowledgePage` | = `PageHeader` + `PageContainer`，并负责按需拉取知识库译文 |
| 打印类内容（`/print` 的纸、QSL 标签、QSL 设计器画布） | 物理尺寸（`max-w-[210mm]`、`@page size`、`mm` 值） | 量的是**纸**，不是内容宽度 —— **唯一**不受 `max-w-5xl` 约束的地方，理由见下 |

### 窄屏折叠页头（只留标题）

页头照常吸顶，但**窄屏（`< md`）只留标题**：副标题、`actions`（搜索 / 筛选 / 导出…）、
`children`（多行工具条）全部折进标题行右侧的「更多选项」，默认收起。

理由是实测出来的：页头是吸顶的，而这三块都是横向铺开的内容，窄屏折成三四行后会在 66px
顶栏之外再钉死 60～270px。390×844 上折叠后**页头固定 50px**（只有标题行），加上顶栏共
116px；展开后回到折叠前的样子：

| 页面 | 展开后页头（折叠前） |
|---|---|
| `/browse`（副标题 + 题库 / 搜索 / 两枚筛选） | 212px |
| `/qsl-labels`（整条打印工具条 + 未设呼号提示） | 340px |
| `/log`（导出 / 导入 / 同步等 6 个按钮） | 156px |
| `/mistakes`（复习 / 导出 / 打印 / 清空） | 138px |
| `/bookmarks`（分组工具条 + 打印） | 212px |

折叠区在 `md` 起退化成 `display: contents`：操作区的根节点直接成为标题行的 flex 项、
工具条回到页头下方、副标题回到标题底下 —— 桌面端版式与折叠前**逐像素一致**
（`PageHeader` 里的 `FOLD` / `FOLD_BODY` 两个常量）。**但「桌面一套、窄屏一套」只建当前宽度那一套**
（[`docs/engineering/performance.md`](../engineering/performance.md) §2，与 `/bands` 同一条断点、同一个
`media::use_media_query(MD_UP)`）：副标题在桌面端挂在标题底下、窄屏挂在折叠区里，**任何时刻 DOM 里只有一份**；
「更多选项」按钮桌面端根本不建。别写成「两份都建、再用 `md:hidden` 藏一份」—— 同一段文字出现两次，
按文字定位的 e2e 会撞严格模式（`modern_digital_modes` 就是这么红的），`/bands` 的「只建当前宽度」用例也会数到多出来的 `md:hidden`。

收起时正文 `visibility: hidden`：读屏与 Tab 都到不了被折起来的控件。`aria-controls` 指向
两个面板（操作区 + 工具条），其中工具条那块没有 `children` 时不渲染、也不进 `aria-controls`；
没有 `actions` 也没有 `children` 的页头（如 `/tools`）按钮只用来展开副标题。

折叠区里的东西**必须在展开后照常可用**：`/mistakes` 的清空确认条渲染在 `children` 里，
展开后紧跟着触发它的「清空」按钮出现，不是「点了没反应」。

例外有两个，判据都是「折进去，用户在**运行中**就够不着它」，别的理由不算：

| 出口 | 留在外面的是 | 现有使用者 |
|---|---|---|
| `keep_rows=true` | `children` 里的**实时状态** | `/daily-challenge`：第二行是倒计时 + 交卷，折进去就看不见还剩多少时间（窄屏页头因此是「标题 + 倒计时条」两行） |
| `keep_actions=true` | `actions` 里页面**唯一的主操作** | `/sdr-waterfall`：「开始 / 停止」，监听中想停下来不该先去翻一个收起的菜单（常显的操作区排在标题行下面，折叠区里只剩副标题） |

其余页面不要开。`actions` 逐页核对过一遍，其余都落在可折的几类里：跳转链接
（各解码器 / 参考页的「参考」「返回」）、筛选与搜索、刷新（`/solar` `/dx-spots`）、导出 / 打印 / 分享、
计数徽标（`/dxcc-map` `/grid-map` `/portable-map`）。`/morse` 的 `SignalBars` 是 `aria-hidden` 的
播放动效，状态在正文里有读得到的版本，同样可折。**新增页头的 `actions` 里若出现「开始 / 停止」
这类会话开关，先想是不是该传 `keep_actions`。**

**焦点环余量**：像素风的焦点环是 2px 虚线 + 3px 偏移，共 5px 伸在控件外面，而折叠靠
`overflow: hidden`，控件贴着折叠区边缘时左 / 右 / 下的环会被裁掉。操作区那块的折叠正文因此
带一圈 6px 余量（`FOLD_BODY_ACTIONS`：负外边距撑出盒子、内层补等量内边距，版式不变）；余量必须
放在**内层** —— 放在 0fr 的盒子上，收起时内边距会让这一行撑不到 0。工具条那块（`children`）自带
`px-4 pb-3`，不需要。`ui_spec.spec.ts` 的 G1 量的就是这个间距。

### 断点只有五档（像素风）

> 这是**像素风 / Tailwind** 的口径；现代风 CSS 另有一套（五档 + dock 的 768），见
> [`docs/ui/modern.md`](modern.md) §3。

Tailwind 的 `sm` / `md` / `lg` / `xl` 之外，只多两档：`xs`（400px）与 `2xs`（360px，只给手机顶栏的站名用），
都定义在 `tokens.css` 的 `--breakpoint-*`。**不要在页面里写 `min-[560px]:` 这类任意值断点**（`check-ui` ㉒ 已拦）；
确实需要新的中间态，就加一条 `--breakpoint-*` 再全局用。

**应用外壳有一条自己的「手机 / 平板」分界：`md`（768px）**，别处不要复制这个值：

| 宽度 | 外壳形态 |
|---|---|
| `<md`（手机） | 汉堡按钮 + 手机面板（`mobile_nav_panel.rs`）+ 底部 `MobileTabs`；顶栏只有一个「打开菜单」 |
| `≥md`（平板起） | 顶栏里三个分组下拉（`GroupMenu`）；汉堡、底部 Tab、手机面板一起退场 |

换台刻度尺（`BandScale`）**只在 `≥xl`（1280）**出现，不是平板起：它占 24px 行高，
而平板档的行是 64px，加起来顶栏就成了 90px，与页头吸顶偏移的 66px 对不上（见 §3「顶栏总高」）。

注意区分两种「方括号里的像素值」：

- `min-[…px]:` = 断点（上面这条管着）；
- `min-w-[560px]` = **表格最小宽度**，靠它触发横向滚动（全仓大量出现，各表按列数取，
  不受断点规则约束）。改窄屏布局时不要顺手把它们删掉 —— 删了表格会挤成一坨。

### 滚动模型

纵向滚动**只有一层**：窗口（`html` / `body`）。页面里不要造「整页高度 + `overflow-auto`」的
滚动容器，也不要用 `h-screen` 包住内容 —— 会出现双滚动条、吸顶错位、移动端地址栏收回时跳动。

**窗口滚动条是自绘的**（`ui::ScrollBar`，挂在 `App` 根部；两套皮肤共用，现代风的外形与同一条
「只画在两条固定层之间」的规则写在 [`modern.md`](./modern.md) §3）：

- 原生窗口滚动条在 `surfaces.css` 里隐藏，**根元素要两条规则一起写**：
  `html { scrollbar-width: none }`（Chromium 121+ / Firefox 64+ 的标准属性，新版 Chromium 的
  根滚动条实际靠它关 —— 只留伪元素那条时 macOS 上仍会画出原生浮层条）+ 
  `html::-webkit-scrollbar { display: none }`（老 Chromium / Safari）。Firefox 另外在
  `@supports not selector(::-webkit-scrollbar)` 里补 `scrollbar-color` 与
  `* { scrollbar-width: auto }`。改画一条 12px 的像素滚动条，**只画在上下两条固定层之间**：
  从吸顶导航下沿到贴底固定层的上沿（导航与底栏是「机身」、滚动条属于「屏幕」，不并排到
  头部和底栏上去）。上沿由组件实测 `[data-nav]` 的高度写入 `top`；下沿用同一套实测
  **`[data-fixed-bottom]`** 的高度写入 `bottom` —— 底部 Tab（`MobileTabs`）与答题页操作栏
  （`BottomBar`）都带这个属性，新增贴底固定层时必须一并加上，否则滚动条会切进那条底栏。
  `scrollbar-width` 规范上是**非继承**属性（MDN 明确，只有 `scrollbar-color` 才继承）：`html`
  为 `none` 时嵌套滚动区算出来仍是 `auto`，12px 像素滚动条照旧，所以嵌套滚动区不用在
  Chromium / Firefox 侧再兜。`* { scrollbar-width: auto }` 只是防御性兜底（显式钉回 `auto`，
  不依赖「非继承」这一实现细节），`*` 的特异性 (0,0,0) 低于 `html` 的 (0,0,1)，碰不到根元素
  —— 根一旦拿到 `auto`，原生窗口滚动条会回来和自绘那条叠成两条。
- **浮在内容之上，不占布局**：没有轨道底色、只有 thumb，`main` / `footer` **不要**留 12px
  内边距 —— 留了会在没有滚动条时也空出一条，而且滚动条出现 / 消失时内容会横向抖。
  代价是拖动区覆盖最右 12px（与系统覆盖式滚动条一致），所以**不要**在右边缘 12px 内放
  必须点的控件。**改这几处要一起看**：
  1. `ui/scrollbar.rs`；
  2. `surfaces.css` 的 `html` 段与 `.pxl-scrollbar*` 段；
  3. `overlay.rs::use_scroll_lock`；
  4. 所有贴底固定层上的 `data-fixed-bottom`——新增 / 移动贴底固定层时必须带上它（滚动条按它让位），
     `check-structure` 的「贴底固定层标记」会拦漏标；底栏自己变高 / 变矮由 `ResizeObserver` 跟随，
     不需要手动通知。
- **贴底固定层的高度会写成 CSS 变量 `--fixed-bottom-h`**（同上那条实测，写在根元素上）：页面靠它
  给固定层让位，**不要写死 `pb-28` 这类数值**。固定层的高度随文案折行、安全区、语言变（手机档操作栏
  是两行按钮，实测 140px），写死就会漏——考试页曾因此把答题卡最后一行压在底栏下面，滚到底也看不全。
  需要让位的页面写成 `pb-[calc(var(--fixed-bottom-h,7rem)+1rem)]`（fallback 只是测量落位前的一帧）；
  现代风的 `.md-exam` / `.md-practice` 已在 CSS 里按同一个变量留过，页面容器**不要**再写一份，会叠成两倍。
- **吸顶导航的实测高度也写成 `--nav-h`**（同一处测量，同一个 `ResizeObserver`）：需要「顶栏下沿到
  贴底栏上沿」这个可用高度的地方读它，不要另写 64 / 66。目前唯一的调用方是移动端菜单面板
  （§3.3），它要在这段高度里滚动。
- **不要再写 `scrollbar-gutter`**：原生窗口滚动条已不存在，没有槽位可言；弹层锁滚动时也**不需要**
  补 `padding-right`（隐藏前后布局宽度不变，页面不会横向跳）。
- 触屏（`hover: none`）整条隐藏 —— 那里没有常驻滚动条，手指滚动时多一条浮层只是噪声。
- **嵌套滚动区仍用原生自绘样式**（`*::-webkit-scrollbar`）：宽表格、弹层内容、吸顶侧栏。

**唯一允许的嵌套纵向滚动**是这几类局部区域：

| 区域 | 限高写法 | 必须带 |
|---|---|---|
| 弹层 / 抽屉的内容区（`Dialog` / `Sheet` / 答题卡） | `max-h-[calc(100svh-2rem)]` 这类，由组件自己给 | `overscroll-contain` |
| 吸顶侧栏里的目录 / 列表（`StickyPanel` 内） | `max-h-[calc(100svh-var(--sticky-top)-16px)]` | `overscroll-contain` |
| 下拉面板 / 搜索弹层的结果区 | `max-h-[60svh]` 之类 | `overscroll-contain` |

- **限高一律 `svh`，不要 `vh`**：`vh` 按「地址栏收起后」的大视口算，移动端上浮层会伸出屏幕，
  底部按钮点不到。`svh` 取小视口、且不随地址栏伸缩重排。
- **页面根不要写 `min-h-screen`**：`<body>` 已经是 `min-h-dvh flex flex-col`、`<main>` 是 `flex-1`。
  再写一层 `min-h-screen`（= `100vh`）在手机上必然多出一截可滚动的空白（现在统一写 `min-h-svh`）。
- **不做平滑滚动**：`html` 是 `scroll-behavior: auto`（这套语言的位移是逐帧的，平滑滚动会把
  `steps()` 的手感冲掉）。跳到锚点用 `util::scroll_to_element`（按吸顶页头的**实际底边**算偏移），
  不要手写 `scroll-mt-24` —— 页头高度随译文折行变化。
- **路由**：进入新页面回到顶部；**浏览器后退 / 前进保留原位置**（`app/main_content.rs` 用
  `popstate` 标记跳过复位）。改这段时注意「只改 hash」的导航不会触发复位，标记要能自己失效。
- **横向滚动**只出现在宽表格：`Table` 自带 `overflow-x-auto` + 调用点给 `min-w-[…px]`；
  不要在页面里再包一层 `overflow-x-auto`，也不要为了「不横滚」把列删掉（`mobile_overflow`
  守的是**整页**不横滚，表格内部横滚是预期行为）。
  容器**横向或纵向溢出时自动**变成 `tabindex="0"` + `role="region"`（配 `aria_label` 命名）。
  限高长表也能用键盘滚动（WCAG 2.1.1）；筛选后内容放得下就退出 Tab 序。
  不要在页面固定停靠点。滚动容器内的焦点环改成内缩（`outline-offset: -3px`），
  否则行内按钮的 2px 虚线 + 3px 偏移会被容器裁掉上下两条边。
  **三列以上、或有整句说明列的表必须给 `min-w-[…]`**（按列数与最长一列取，常见 `40rem`–`48rem`）。
  不给的话窄屏不会横滚，而是把列均分剩余宽度：`/rig-reviews` 的「测法」列在 320px 下
  被压到 55px、一句话折成 8 行（表格宽 288 = 容器宽，说明它根本没触发横滚）。
  判据：表格宽度 ≈ 容器宽度（没横滚）**且**任一单元格 < 64px、文本超过 4 行 = 该表缺 `min-w`。
  给了 `min-w` 之后单元格窄到 50px 是正常的（列宽按内容分配，如 `/analog-modes` 的
  发射类型列 50px、单行 `nowrap`），不要再往上加宽度。

### 页内第二根吸顶栏（`StickyPanel`）

页头下方还要再吸一根「页内导航」（目录 / 分类侧栏）时用 `StickyPanel`
（`crates/app/src/components/common/`）。**不要手写 `sticky top-[…px]`**：页头高度随宽度
折行与译文长度变化，固定偏移要么在吸顶瞬间相对页头错位滑动，要么直接插进页头底下被盖住。
组件自动量「页头底边 + 面板与页头之间的原始间距」作为吸顶偏移，页头怎么变都跟随，吸顶前后
零错位。browse / glossary / tools 三个页面已收口，以后同类场景照抄：

```rust
// 桌面侧栏；移动端配套 MobileNavDrawer（见 §3.3）
<aside class="hidden md:block">
  <StickyPanel class="max-h-[calc(100vh-var(--sticky-top)-16px)] overflow-y-auto pxl-card border bg-card p-2">
    {category_tree()}
  </StickyPanel>
</aside>
```

使用要点：

- **`class` 只写面板自身的视觉与限高**（`pxl-card border bg-card p-*`、`max-h-*`、
  `overflow-y-auto`），吸顶位置不用写 —— 组件挂载后自动量好并写到内联 `top` 上；
- **面板内需要限高的滚动子元素**用 CSS 变量 `--sticky-top` 算剩余高度
  （`max-h-[calc(100vh-var(--sticky-top)-16px)]`，16px 是底部留白；面板自身限高时也一样）；
  组件已把该变量写在面板元素上；
- **断点配套**：`hidden md:block` / `hidden lg:block` 之类的显示断点与移动端
  `MobileNavDrawer` 配套。面板隐藏（`display:none`）期间组件不测量；窗口缩放跨断点后
  面板可见时会自动补量，不需要调用方处理；
- **切语言 / 页头折行**都会改变页头高度，组件用 `ResizeObserver` 盯住页头自动重算偏移；
- 间距是按面板的**实际自然位置**量的：面板上方 `PageContainer` 的内边距等会自动算进去，
  不用配置；
- 页面上**必须有 `PageHeader`**（组件按 `main header` 找它量高度）；找不到时面板不设置
  偏移、保持自然位置（不吸顶）。

原理与取舍：测量间距时把**页头和面板同时**临时置为 `position: static`，在同一自然坐标系
读取两者的边界并立即恢复样式；否则小屏隐藏侧栏、滚动后跨断点首次显示，会把滚动量缓存进间距。
之后按恢复吸顶后的页头底边加原始间距定位。`ResizeObserver`、窗口缩放和入场动画结束都会重算；
400ms 定时器只是无动画环境的兜底，不是保证首次测量发生在动画之后的屏障。

`Tooltip` 的描述通过唯一 `id` 与实际触发元素的 `aria-describedby` 关联；全站共用一个
`body` 气泡及根级委托监听，做上下翻转、视口边界钳制和内部滚动追踪，不受表格／热图裁剪。
格子不再各自分配 Portal、开合信号与事件监听，降低渲染成本和主 WASM 体积；数值仍保留可访问名称。
`ToastRoot` 的可见反馈同样传送到 `body`，层级高于模态遮罩；`Dialog` / `Sheet` 内有配套
live region。队尾入队不会重置当前消息计时，只有队首身份变化才开始下一条播放。

### 为什么打印类页面不用 `max-w-5xl`

它们量的是纸，和内容宽度不是一套坐标系：

- `max-w-5xl` = `--page-max` = 1200px，按 96dpi 折算 ≈ **317mm**，比 A4 的 210mm 宽 51%。套上去
  屏幕上的「纸」就不是 A4 比例了，预览会骗人。
- 打印时的版心由 `@page` 决定（`crates/app/style/pixel/surfaces.css`：`size: A4; margin: 14mm 12mm`），
  页面上用 `print:max-w-none print:p-0` 把屏幕约束整个放开。所以 `max-w-[210mm]` +
  `px-[14mm] py-[12mm]` **只在屏幕上复刻那份 `@page` 版心**（所见即所得），根本不进打印流程。
- 同族的还有 `pages/qsl_labels/`（`@page { size: … }` 按标签纸动态给尺寸、
  单元格用 `px-[2.5mm] py-[1.8mm]`）与 `pages/qsl_designer.rs`（`width: 210mm; height: 296mm`）。

给它们套 `PageContainer` 的结果是「打印出来一模一样，但屏幕预览变成 271mm 的假纸」，
属于「统一了但统一错了」—— 所以这一类**允许**写 `mm` 尺寸，别再来「统一」一遍。

注意范围：**只有「纸」本身**用物理尺寸。这类页面的**外壳照旧**走 `PageHeader` /
`PageContainer`（`qsl_labels`、`qsl_designer` 的工具栏就是），别把整套页面都豁免掉。
唯一的另一处是 `/print` 的工具栏：它刻意用 `max-w-[210mm]` 与预览的纸左右对齐。

**硬规则**

1. **页面里不写宽度类**。`mx-auto` + `max-w-*`（含 `container`）都交给 `PageHeader` /
   `PageContainer`；要改全站宽度只改组件，不搜页面。
2. **间距只在 `PageContainer` 的 `class` 上覆盖**：`cn` 会做 tailwind-merge，`class="space-y-4"`
   覆盖默认的 `space-y-6`。原页面没有纵向间距时写 `class="space-y-0"`，不要为此另起一个
   `<div>`。负边距 / `pb-*` 之类的例外同样写在 `class` 里。
3. **只有一种内容宽度**。嫌宽 / 嫌窄都先用满 `max-w-5xl`，把内容本身做窄（限宽交给内容块，
   不要缩容器）。真要另一种宽度，先在评审里说明，不要悄悄写 `max-w-3xl`。
   **例外只有打印类页面**：它们写 `mm`（纸张尺寸），不受这条约束，理由见上。
4. **页脚、底栏、顶栏都与正文同宽**（`max-w-5xl` + `px-4`），四条边逐字对齐。
   顶栏以前是唯一的外壳例外（`container`，宽度随断点长到 1280），现在不再是：语言 / 明暗
   收进设置对话框、首页项交给站标之后，桌面整行只剩品牌 + 三段下拉 + 两个图标，1200 的版心在
   三种语言下都放得下（最长的西语约 996px）。`e2e/tests/rpg_flow.spec.ts` 的
   「顶栏：各宽度 × 各语言都不撑出屏幕」守着这条。
5. 需要事件的正文容器（如答题页的 `on:touchstart`）：外层包一个只带事件属性的 `<div>`，
   `PageContainer` 放里面。

**`max-w-5xl` 的值不是 Tailwind 默认的 1024**：`pixel/tokens.css` 的 `@theme` 把它重定义成
`var(--page-max)`（= 75rem / 1200px，定义在 `style/input.css`）。现代风的 `--md-page-max`
也取同一个变量，所以两套皮肤的版心同宽 —— 改宽度只改 `--page-max` 一行。

自检见 §11 的 ⑧（输出是一份**很短的封闭清单**，当前 **9 行 / 8 个文件**，逐条对得上即可；
出现新行就说明又手抄了一份容器）。

这份清单现在是**机械守着**的（`cargo make check-ui`）：清单外出现 `max-w-*` / `container` 会红，
清单内的**数量漂移**（期望 9 处 / 8 文件）也会红 —— 合法新增要同时改上面这张表与
`crates/tools/src/ui_check.rs` 里的 `WIDTH_ALLOWED`：

| 位置 | 为什么允许 |
|---|---|
| `components/common/page_header.rs` | 页头宽度就在这里定义（`page_container.rs` 用 `cn(&[…])` 拼类名，不出现在这条 grep 里） |
| `app/pixel_footer.rs`、`components/common/bottom_bar.rs` | 外壳与正文左边缘对齐（页脚按风格拆成两份，现代版走 `md-*`，不受这条约束） |
| `pages/mistakes/mistakes_page.rs`、`pages/qsl_labels/qsl_labels_page.rs`（2 处：筛选工具条 + 未设置呼号提示行）、`pages/daily_challenge.rs`（吸顶计时条） | `PageHeader` 的 children 行，与标题行对齐 |
| `components/navigation/nav_bar.rs`（1 处 `max-w-5xl`） | 顶栏与正文同版心（`px-4` 也一致），理由见上 |
| `app/storage_warning.rs` | 全站横幅，复刻页头行的宽度 |

不在范围内的：弹窗宽度（`Dialog` 的 `sm:max-w-*`）是另一套尺度；表单控件自身的宽度上限
（`Field` / `SimpleSelect` 的 `class="sm:max-w-xs"` 一类，避免下拉在宽屏上铺满整行）量的是
**控件**，不是内容宽度，同样不受本节约束，§11 的 ⑧ 也特意放过 `sm:max-w`；
`pages/morse/morse_trainer.rs` 报文行的读宽上限写在 `class = if … { "…" }` 的字符串里，
同样与页面宽度无关。内容件自身的量宽（`max-w-sm` / `max-w-md`，如结果列表、预览图、图表容器）
也是内容宽度：⑧ 的正则只扫 `2xl` 及以上，别把它们的 `mx-auto` 当成页面容器去「统一」。

**写新页面的顺序**：`PageHeader` → `PageContainer` → 内容块用现成组件（`SectionCard` 等）
→ 跑 `cargo make check`。

## 5. 组件 API 约定

- **受控值**：`value` / `checked` / `active` 都是 `Signal<T>`（标了 `#[prop(into)]`），
  配套 `on_change: Callback<T>`（回调收的是**新值**，不是事件）。
  传值三种写法：`RwSignal` 直接传、`Signal::derive(move || …)`、需要复用时 `Memo`。
  属性里**不要**写裸闭包 —— 除非该 prop 声明的就是闭包（`label=` 等 `TextValue`
  收的是 `Signal<String>`，`trigger=` 收的是 `ViewFn`）。
- **文案**：`TextValue` 收 `&str` / `String` / `Signal<String>`；要跟随语言切换就必须
  `Signal::derive(move || t("key"))`（`TextValue` **不接受闭包**）。
- **尺寸与宽度**：高度交给 `size`（`ControlSize::{Sm,Default,Lg}`，按钮见 §3.1），宽度 / 字体等
  修饰写在 `class`。`class` 是 `String`，要**静态字面量**（Tailwind 只扫描完整类名）；
  宽度随状态变时，在闭包里先算好 `String` 再赋给 `class`（见 `pages/morse/morse_trainer.rs`）。
  需要「随状态重算 class」的控件用不了 `Button`，那是 §10.2 的例外。
- **外层容器**：`Input`（带 `prefix` / `suffix` / `clearable` 时）与 `SimpleSelect` 外面会多包一层
  `relative` 容器用于绝对定位；`flex-1` / `min-w-*` 这类要作用在**外层 flex 子项**上的类写
  `wrapper_class`，写进 `class` 只作用于控件本身。
- **表单行的 id**：`Field` 负责 `label` 与 `r#for`，控件要有同一个 `id`，值用
  `util::unique_id("…")` 生成（§8 有陷阱）。
- **提交**：`Button` 默认输出 `type="button"`，**要提交表单必须写 `kind=ButtonKind::Submit`**
  （这是刻意的：原先手写 `<button>` 不带 `type`，在 `<form>` 里会意外提交）。
  异步提交用 `loading=Signal`：自动禁用 + 置 `aria-busy`，文案保留。
- **错误态**：`Input` / `NumberField` / `Textarea` / `SimpleSelect` / `Select` / `DatePicker` /
  `TimePicker` / `Switch` 都有 `invalid=Signal<bool>`，会加 `aria-invalid` 并把描边转成
  `destructive`；不要再手写红色描边。

## 6. 无障碍（e2e 也依赖它）

- **有可见标签**：用 `Field`（`r#for` + 控件 `id` 配对），或把控件包在 `<label>` 里。
  `Field` 同时是**表单语义的唯一来源**：它把 `hint` / `error` 节点的 id 经 context 下发给
  `Input` / `Textarea` / `NumberField` / `Select` / `SimpleSelect` / `DatePicker` / `TimePicker`，
  控件自动输出 `aria-describedby`；`required` 输出 `aria-required`（星号只是视觉，读屏读得到必填）。
  调用点**不要**再手写这两个属性 —— 漏写一次，读屏就少一条信息。
  校验时机默认即时（`Field.validate_on = ValidateOn::Immediate`）：计算器的红框要和旁边的实时结果同步，
  竞赛录入的「重复呼号」也是边输入边预警。表单类字段不想让用户敲第一个字符就被判错时，
  显式传 `validate_on=ValidateOn::Blur`（失焦后才透传 `invalid`；已经有 `error` 文案时立即显示）。
  `Field` 的 context 靠 `Provider` 给每行独立作用域，**不要**改回组件体里的 `provide_context`
  （并排的 `Field` 会互相覆盖，排在 `Field` 之后的独立控件还会读到前一行的说明 id）。
- **筛选 / 搜索的结果数变化要播报**：在结果列表附近放 `ResultCount`（`role="status"`，
  缺省 `sr-only`；首屏加载中传 `pending`，别先播一句「0 条」）。视觉计数留在原处，
  不要给侧栏角标那种会一次念十几个数字的元素加 `aria-live`。现代风把统计条的「当前筛选」格删了
  （默认筛选下它恒等于总数），那边没有别的可见计数 —— 传 `class="md-muted md-sm mb-3"`，
  把同一个节点变成列表上方的一行小字（`/browse`、`/glossary` 已这样接入；`/glossary` 的词条是编译进来的静态数据，没有加载态，不传 `pending`）。
- **没有可见标签**：必须给 `aria_label=Signal::derive(move || t("…"))`（图标按钮 / 图标链接
  **必填**，例如 `Button variant=Variant::Ghost size=Size::IconSm aria_label=…`）。
- **互斥 / 多选**：用组件的 `RadioGroup` / `ChipGroup` / `Checkbox` / `Switch`，
  不要自己写 `role=`、`aria-checked`、`aria-pressed`。`ChipGroup` 的 `Chip`（`role="radio"`）
  支持**方向键移动选择**（选中随焦点，WAI-ARIA 的 radiogroup 交互）；刻意**没做** roving
  tabindex —— 每个 chip 仍在 Tab 序里，读屏按 Tab 逐项经过也能用。
- **视图切换**：用 `Tabs`，不要自己写 `role="tablist"` / `aria-selected`。`TabsTrigger` 按
  WAI-ARIA tabs 交互：`←` / `→`（`↑` / `↓`）环形移动**并顺带激活**，`Home` / `End` 跳首尾；
  组内是 roving tabindex（只有激活项在 Tab 序里）—— 与 `ChipGroup` 刻意不做 roving 的选择
  不同：tabs 下面挂着一整块面板，方向键是「换页」，逐项 Tab 过去反而会逐个经过看不见的内容。
  面板外壳常驻、非激活时 `hidden`；面板**内容**第一次被切到时才挂载，之后常驻（切走再切回不丢状态）：
  `aria-controls` / `aria-labelledby` 靠组件生成的 id 配对，**页面里不要手写这对 id**。
- **折叠 / 下拉**：`Button` 的 `aria_expanded` / `aria_controls`（面板有 id 时一并给）。
- **一组按钮里的「当前」**：`Button` 的 `aria_current`（答题卡当前题、分页当前页），
  不要用自定义 class 表达；`aria-current` 只在一处为真。
- **动态提示**：实时结果区用 `aria-live`，并用 `Input` 的 `aria_describedby` 关联 id。
  判分 / 倒计时这类「用户刚做完一件事」的结论放**常驻**的 `role="status"` 容器（节点先于内容存在，
  部分读屏器不播报「插入时就带内容」的区域）；每秒变化的读数（倒计时）**不要**加 `aria-live`，
  否则是持续噪声 —— 跨档提醒交给 Toast。
- **模态与快捷键**：任何 window 级键盘监听都要先 `shortcuts::modal_is_open()`
  （判 `[aria-modal="true"]`），否则弹层开着时数字键 / 方向键会改到背后的内容。
  `Dialog` / `Sheet` 关掉时有 200–240ms 退场，这段时间快捷键仍被挡住（可接受）。
- **限时提示**：Toast 悬停 / 聚焦暂停计时（WCAG 2.2.1），离开后按剩余时间续（不短于 2 秒）；
  同类同文合并为 `×N`。页面只调 `push_*`，需要用户确认的失败仍用 `MessageDialog`。
- Playwright 用例大量使用 `getByLabel(...)` / `getByRole(...)`：**标签关联与 role 是测试契约**。
  改了 `role` / `aria-*` 必须同步 spec（§12）。

## 7. 多语言

- 界面文案一律 `t("域.词条")`，**字面量写在调用点**（`check-i18n` 只采集直接实参；
  经变量/函数转手会被判成死条目或漏统计）。
- 新增词条：`data/i18n/{zh,en,es}/<域>.json` **三份都加**（key 前缀与文件名域一致，
  三种语言的 key 集合必须相同）→ `cargo make i18n-pack` 重新生成运行时语言包 →
  `cargo make i18n-check`。
- **中文值不能重复**（两个 key 用同一句中文会被判「重复」）；确实要复用时改成引用同一个 key。
- 三个语言文件的**行数**不同属于正常（en / es 的复数变体会多出 `one` / `other` 行），但按 key 归并后
  **key 集合必须一致**（`check-i18n` 强制）。
- 代码里**不要硬编码**界面中文（如 `title="通用设置"`）——`check-i18n` 抓不到它，
  但 en / es 界面上会直接露出中文。发现这类残留请顺手补词条。

## 8. 常见坑

1. **`Field` 的 id 与闭包**：把 `unique_id()` 生成的 id 声明在组件体里、再在
   `{move || …}` 里用（哪怕 `.clone()`），闭包会退化成 `FnOnce` → 编译失败。
   id 必须与使用点**同作用域**：顶层 `view!` 用 → 声明在组件体；在 `move ||` 里用 →
   声明在那个闭包里；也可以用 `view!` 的 `{{ let id = …; view!{ … } }}` 块。
   同理，`Callback` 里按值消耗的 `String`（如每行一份的 key）要在**每次重渲染的闭包开头**
   `.clone()`，否则外层 `move ||` 也会退化成 `FnOnce`。
2. **Tailwind 只认完整字面量类名**，不要 `format!("{} {}", "px", n)` 拼片段。
3. **依赖 context 的子组件**（`RadioGroupItem` / `SelectItem` / `Chip`）必须在父组件的
   `children` 里就地构建，不能提前 `collect_view()` 到外面再传进去。
4. **动态 `variant` / 动态 `class` 不支持**：`Button` / `ButtonLink` 的 `variant` 是静态 prop，
   `class` 是静态 `String`（不能随状态重算）。因此「选中态要换 `variant`」或「底色 / 强调色
   要随状态变」的地方**保留原生元素 + `button_class`** —— 见 §10.2 清单，每处都写了
   `刻意的例外` 注释（`grep -rn "刻意的例外" crates/app/src` 一次列全）。
   **不要**为了「统一」把这些清掉（会丢状态反馈）；真要收编，先给 `Button` 补通道（见 §9），
   再改调用点。（`aria-expanded` / `aria-controls` / `aria-label` 已经有通道，不再是保留理由。）
5. **`Input.on_change` 是「每次输入」**：需要「失焦 / 回车才提交」语义时用 `on_enter`，
   或把它放进 `<form on:submit>` 用提交按钮。
6. **`Slider` 收 `f64`**：`f32` 信号要显式转换（`Signal::derive(move || f64::from(x.get()))`
   + 回调里 `as f32`）。
7. **`NumberField` / `Input` 的 `value` 是 `String`**（保留用户输入的中间态如 `-`、`1.`），
   不要在组件外把它 parse 成数字再喂回去。
8. **筛选器的「一个都不选」**：不要用 `ChipGroup`（它是单选，必有选中项），用 `ChipToggle`。
9. **`Chip` / `ChipToggle` 的 children 要包一层 `view!`**：`ChipGroup` 的 children 里，
   每个 `Chip` 的 children 写成 `{view! { {move || …} }.into_any()}` —— 直接把
   `{move || …}` 放在外层会让响应式文本失去响应式上下文。
10. **别让动作「看起来能点、点了没反应」**：不可用的动作把 `disabled` 传下去（`Button`
    会如实置灰，读屏也读得到），不要在回调里 `if !allowed { return; }` 静默吞掉
    （机考仿真的「上一题」、答题卡的跳转都踩过）。
    **禁用还要给出原因**：置灰只是「不能点」，用户不知道缺什么。原因三选一 ——
    相邻一行说明、`Button.title`、`aria_describedby`（指向说明元素）。只置灰不解释
    是上一轮审核里最常见的缺陷；控件自身**不再**用 `pointer-events: none` 拦悬停
    （那会让 `title` 与 `cursor: not-allowed` 一起失效）。
11. **`ui_check` 只看 `.rs` 里的类名字面量**：写在 `.css` 或内联 `style="…"` 里的同类问题
    在射程外（曾经把一条 `border-right` 声明并成非法值、箭头直接消失，门禁全绿）。
    改 `.css` / `style=` 时人眼过一遍 `+` 侧。

12. **卡片里的表格只写 `border`，别手动处理外边线**：`<table class="border-collapse">` 紧贴 `.pxl-card` 的内边缘时，
    `style/pixel/surfaces.css` 会自动去掉首行上边 / 末行下边 / 首列左边 / 末列右边四条外边线，只留内部网格线，
    避免与卡片边框叠成双线（实现细节与 `<caption>` / `<tfoot>` 的边界见该处注释）。该规则依赖 `border-collapse` 这个
    **工具类**当选择器，所以 `ui::Table` 把它写成工具类而不是收进 `.pxl-table`（现代风的 `md-table` 不走这条规则）。
    带内边距包裹的表格不受影响。

13. **可收缩的文字块不要只写 `flex-1`**：`flex-1` 的 `flex-basis` 是 `0%`，再配 `min-w-0`
    就能被压到 0 宽 —— 而 `flex-wrap` 只在「放不下」时换行，文字块能压到 0 就意味着
    **永远放得下**，于是中文逐字竖排成一列（`/map` 的「下一个任务」在 600px 下实测 94px 宽、
    标题占二十多行；390px 反而正常，因为按钮组先被挤到第二行）。
    一行里还有 `flex-shrink: 0` 的精灵 / 按钮时，文字块写成 `min-w-0 grow basis-[…]`
    （给一个真实的首选宽度，如 `basis-56`），放不下才会换行。
    这种塌缩**不会横向溢出**，所以 `mobile_overflow` / `i18n_layout` 抓不到 ——
    回归用例按「文字块宽度 + 标题行数」断言，见 `ui_spec.spec.ts` H1。

## 9. 新增 / 扩展组件

- **先扩展现有组件**：缺通道（例如 `title`、`maxlength`、`aria_expanded`）时，优先给现有组件
  补 prop，而不是在页面里退回原生元素。补完在 `ui/README.md` 组件表里补一行。
  **「只是颜色淡一点 / 小一号 / 更紧凑」也一样**：先补 `Size` 档（`Xs` / `IconSm`）或
  `Variant`（`Text` / `Ghost`），不要在页面里复制一份 `class`——复制出去的那份不会跟着
  `pxl-btn` 的悬停 / 按下 / 禁用态一起变。
- **什么时候才新增组件**：同一个交互在 ≥3 处重复，且现有组件 + prop 表达不了。
- **放哪**：基础控件放 `crates/app/src/ui/<name>.rs`（在 `ui/mod.rs` 里 `mod` + `pub use`，
  并在 `ui/README.md` 组件表登记）；业务组件放 `crates/app/src/components/<name>.rs`
  （在 `components/mod.rs` 里 `pub mod`）。两者都遵守**一个组件一个文件**
  （对业务组件同样适用，见 `AGENTS.md`）。
- **一族多组件用文件夹模块**（`Dialog` + 它的 5 个部件、`RadioGroup` + `RadioGroupItem`、
  `Select` + `SelectItem`、`ChipGroup` + `Chip` + `ChipToggle` 都是这么放的）：
  `xxx/mod.rs` **只放**模块文档 + `mod` 声明 + `pub use` 重导出，每个组件一个文件，
  共享的样式 token / context 放 `xxx/shared.rs`。文件名不能与父目录同名
  （`chip/chip.rs` 会被 Rust 拒绝），照 `dialog_root.rs` / `select_root.rs` / `chip_item.rs` 起名。
- **约定**：`#[prop(optional, into)]` 标可选；`data-slot="<组件名>"`；
  复用 `control_class` / `button_class` / `badge_class` 等底座，**不要另起一套样式**；
  文案类 prop 用 `TextValue`；回调用 `Callback<T>`；颜色只用 Token
  （`bg-card` / `text-muted-foreground` / `ring-ring` …），不写死 hex。

## 10. 例外清单：刻意保留的原生元素

规范之外**有意留下**的地方都在这里。每一处都在代码里写了 `刻意的例外` 注释，
`grep -rn "刻意的例外" crates/app/src` 可列全（以实际调用点为准；
`pagination.rs` 那条只是解释「为什么不收录」，不是例外本身）。
其中两处走 `button_class` + 原生元素，另有几处用
`cn` / 原生类名（`dx_spots.rs` 的表格行按钮）、共用吸顶骨架常量
（`page_header.rs`、`print_page.rs`）或保留整表原生 `<table>`（`bands/pixel.rs`）—— 各有理由见下表；
**新写界面不要模仿它们**，它们各自的理由如下。

确认类弹窗不在例外之列：破坏性操作的二次确认已全部收口到 `ui::confirm`（全局 `ConfirmRoot`），
`window.confirm` 在 2026-10-23 清零；「删了就撤销」没做 —— Toast 目前是纯数据（`PartialEq`），
要撤销得给它加携带回调的动作通道，成本高于「确认一次」。

### 10.1 表单控件：拖放上传区（已全部收编）

整块拖放目标（解码类页面 + 图片处理页）一律走 `ui::FileDropZone`：组件内部就是 `<label for>` +
`sr-only` 的 `<input type="file">`（`display:none` 不可聚焦，键盘用户就没法选文件），焦点环由
label 的 `has-[:focus-visible]:ring-2` 显示。**页面里不要再手写拖放区**；只要按钮的上传用
`FileInput`。

非音频的上传位记得覆盖那一行「点击选择或拖拽…」（`choose_hint`）：组件默认是音频版
（`tools.click-to-choose-or-2`），图片上传位传 `tools.click-to-choose-or`。

### 10.2 `button_class` + 原生元素

| 位置 | 为什么保留原生元素 |
| --- | --- |
| `components/navigation/group_menu.rs` | 「考试中心」「知识库」「工具」三个下拉开关（三个菜单共用一个组件，同一条注释，渲染出 3 个 `<button>`）：它们是电台面板的波段键（`.pxl-band-key`，不用 `button_class`），当前分组要随路由动态打 `data-active`，`Button` 的类名是静态的；面板是分组侧栏 + 条目区，见文件头 |
| `components/exam/answer_card_sheet.rs` | 答题卡筛选按钮：当前筛选切 `variant` |
| `pages/home/cards_card.rs` | 「今日待复习」入口：有待复习时切 `variant` |
| `pages/dx_spots.rs` | 热点表格行内的紧凑内容按钮（呼号 + 国家两行）：像素按钮的高度与内边距会把行高撑开、破坏表格密度 |
| `components/common/page_header.rs` | 吸顶骨架 `PAGE_HEADER_BAR` 常量：全站页头只有这一份骨架类名，打印页等「纸宽坐标系」的页头也复用它，吸顶偏移只在这一处改；窄屏折叠区的类名常量（`FOLD` / `FOLD_BODY` / `FOLD_BODY_ACTIONS`）也在同一个文件里（见 §4「窄屏折叠页头」） |
| `pages/print_sheet/print_page.rs` | 打印页量的是纸宽（`max-w-[210mm]`），不套 `PageHeader`；吸顶骨架与全站共用 `PAGE_HEADER_BAR`，偏移保持单一来源 |
| `pages/bands/pixel.rs` | 波段表的 tbody 有大量动态 `rowspan` / `colspan`（按波段跨行合并单元格），`TableCell` 的静态 `colspan: u32` 表达不了；保留原生 `<table>`，外层仍用 `ScrollRegion` |
| `ui/pagination.rs` | 页码按钮的「当前页高亮」靠 `aria-current` 属性动态切换，`Button` 的 `class` 是静态串、也没有 `aria_current` 通道；分页条住在 `ui/` 里，样式与 `Button` 同源（`button_class`） |
| `components/question_card.rs` | 现代风的朗读按钮是原生 `<button class="md-icon-btn">`：`ui::Button` 只产出像素类名，现代控件在 `kit_modern/`（见 `docs/ui/decisions.md` §5）。对齐点：`type="button"`、必有 `aria-label`、不拦截键盘事件 |

`ui/` 外只有答题卡筛选、首页待复习入口直接调用 `button_class`，其余文件由 `check-ui`
拦截。互斥模式用 `ChipGroup` + `Chip`，切换整块视图用 `Tabs`，不靠切换按钮外观表示选中。

### 10.2b 现代风的原生输入框（仅两处）

§11 ③ 是**封闭清单**：原生 `<input>` / `<select>` / `<textarea>` 只允许出现在两套 Kit 的
封装文件（`crates/app/src/ui/` 下的各控件、`kit_modern/{input,select,textarea}.rs`）与下表。
清单外命中 = 违规；清单内**逐文件的命中行数必须等于登记数**，多了、少了、写光了（过期例外）都算失败
（`cargo make check-ui` 两头都拦）。登记数写在 `ui_check.rs` 的 `NATIVE_CONTROL_ALLOWED` 里，与下表的「处数」列对账。

| 位置 | 处数 | 为什么保留原生 `<input>` |
| --- | --- | --- |
| `kit_modern/command.rs` | 1 | 命令面板（⌘K 调谐台 / 全站搜索）的输入框嵌在「字形 + 输入 + `kbd`」的 flex 行里，`ModernInput` 的 `md-input-wrap` 与清除按钮会改掉这一行的布局 |
| `kit_modern/menu.rs` | 1 | 目录面板的筛选框是头行里的裸输入，字段描边 / 内距 / 焦点环由外层 `.md-menu-search` 提供 |

这两个例外**不是**「还没迁」：文件里都只有 `<input>` 这一个小节，其余控件（按钮、
列表项）都走 `md-*` 类名或组件。要收紧到零，先给 `ModernInput` 加一个「无包装 / 无清除按钮」
的形态，再回来删表。

### 10.3 保留自绘的其他控件

| 类别 | 例子 | 为什么不迁 |
|---|---|---|
| 多选 / 带对错态的答题选项 | `mistakes/*` 的选项、`components/topic_quiz/quiz_question.rs` | 多选 + 判分后的对错配色，单选款的 `QuizOption` 表达不了 |
| 卡片点击区、热图格、地图区域 | `pages/cards/` 卡片、`morse_card` / `phonetic_card`、`muf` 热图格、`zone_map` 地图 | 点的是「内容」不是按钮，`Button` 的尺寸与视觉都表达不了 |
| morse 大圆键 | `pages/morse/morse_key.rs` 的 `MorseKey`（`koch_trainer` / `morse_trainer` 的试听键、`send_trainer` 的长按发报键共用） | 要 `pointerdown` / `pointerup` / `pointerleave` 一组事件，`Button` 没有这条通道。外观是 `pxl-btn pxl-btn-primary`，「播放中 / 按住中」由 `data-state="active"` 驱动按下态，不做缩放（原先的 `animate-ping` 扩散圈也是缩放，已换成内框逐帧闪烁） |
| 二级子分类项 | `pages/browse/browse_page.rs` 的 `ml-4` 缩进项 | 刻意更轻的选中态（`bg-accent`，不是主色填充），与一级项的重量分级 |
| 导航胶囊 / 快捷入口 | `pages/tools/tools_page.rs` 的工具条、`mistakes` 的薄弱分类 | 是「跳到某处」，没有选中态 |
| 句内文字链接按钮 | `pages/practice/view.rs` 空态的「练习全部题目」 | 是句内下划线样式，不是按钮 |
| 药丸操作按钮 | `pages/morse/pill_button.rs`（「重播 / 跳过 / 结束本轮 / 显示答案」四处） | 扁平药丸（透明底 + 1px 边框，无 `pxl-btn` 的凸起描边与硬投影）：这几个是练习页里的次要动作，凸起按钮会抢走中央大圆键的注意力。四处逐字相同，已由该业务组件收敛 |

### 10.4 相关的历史说明

- **⑤ 类「自造的胶囊样式」**（§11 自检 ⑤ 的清单）是**徽章与链接**（答题趋势的判定标签、
  错题诊断的提示、首页的更新提示、`/gear` 对比表里的「依据不足」标签等）：它们渲染一次就定形，
  没有「点一下就换选中态」的交互，不属于 chip。判据是「**可点的互斥 / 开关按钮自己写样式**」——
  `/gear` 的类别、机型、预设三组曾这么写过，已迁到 `ui::ChipGroup` + `ui::Chip`（互斥）/
  `ui::ChipToggle`（可开关）。新写选择器时先看 ⑤ 的清单里有没有 `<button`，
  有就说明又长出一只手写 chip。
- **迁移历史**（哪一轮迁了什么、e2e 契约怎么变的）看 `git log --oneline -- crates/app/src/ui`；
  本章只留判断依据，不记流水账。

## 11. 自检命令

**机械可判定的条目已经接进 CI**：`cargo make check-ui`（含在 `cargo make check` 与 `cargo make ci`
里，源码见 `crates/tools/src/ui_check.rs`）会扫 ①②③④⑤⑦、⑥ 的模糊 / 渐变与**任意值阴影的模糊位**、
⑧ 的**页面级宽度容器封闭清单**（清单外命中、清单内计数漂移都会红），以及 2026-10-24 补上的 ⑪–㉔
（字重 / 缩放 / `transition-all`+`duration-N` / 实线焦点环 / 非 6 倍数字号 / 原始色阶 / 手写悬停位移 /
空属性 / `text-destructive` / 手写 `<h1>` / 12px 卡片标题 / 任意值断点 / 16px 图标），命中即让门禁红。
下面保留手工命令是为了看清判定细节，以及覆盖工具刻意不做的部分：内联 `style` 里的阴影、
打印页的 `mm` 尺寸、⑨ 的例外注释计数。

```bash
cd crates/app/src
# ① 本地控件样式常量：应为 0（check-ui 已拦）
grep -rn --include='*.rs' --exclude-dir=ui -E '^const (INPUT|TEXTAREA): ' .
# ② 原生表单元素：应为 0（拖放区在 ui::FileDropZone 里，见 §10.1；check-ui 已拦）
grep -rn --include='*.rs' --exclude-dir=ui -E '<input|<select|<textarea' .
# ③ 类名工厂：input_class 应为 0；button_class 仅 §10.2 两个文件（check-ui 已拦）
grep -rnE --include='*.rs' --exclude-dir=ui '(input|button)_class[[:space:]]*\(' .
# ④ 手写 chip 的样式常量：应为 0（check-ui 已拦）
grep -rln --include='*.rs' --exclude-dir=ui 'CHIP_ON' .
# ⑤ 已失效的圆角类：应为 0（卡片皮肤改用 `pxl-card` 标记，见 §2；check-ui 已拦）
#    手工命令的两处放过：`cn.rs`（类名合并器，字符串里出现工具类名是它的本职工作）、
#    行首注释里的历史说明（`quiz_option.rs` / `pill_button.rs` 各一条）；
#    工具版更严：不排除 ui/、且按行剥注释后只在字符串字面量里判定
grep -rnE --include='*.rs' --exclude-dir=ui --exclude=cn.rs \
  '\brounded-(full|none|sm|md|lg|xl|2xl|3xl|t|r|b|l)(\b|-)' . | grep -vE ':[0-9]+: *//'
# ⑥ 页面里残留的模糊 / 渐变 / 软阴影：模糊（含 Tailwind v4 的 `blur-xs` 与裸 `blur`）、
#    渐变与「任意值阴影的模糊位」已由 check-ui 拦；这条手工命令用于复核
#    （输出里 `shadow-[0_Npx_0_0_…]` 是像素硬阴影，合规；`cn.rs` 里的
#    `("backdrop-blur", …)` 是 cn 的冲突组配置，不是 class，故排除）
grep -rnE --include='*.rs' --exclude-dir=ui --exclude=cn.rs 'blur|drop-shadow-|bg-gradient|bg-linear|shadow-\[0' .
# ⑦ 把填充色 token 当文字色用（对比度不够）：应为 0（check-ui 已拦；含任意值、`text-gold` 这类基础类，
#    以及同一行里 `<text` 带 `fill-gold` 的 SVG 文字；class 折到下一行的 `<text>` 机械守卫抓不到，要人工看）
grep -rnE --include='*.rs' 'text-\[color:var\(--pxl-(hp|xp|gold|win)\)\]|text-(hp|xp|gold|win)([^-a-zA-Z]|$)|<text[^>]*fill-(hp|xp|gold|win)([^-a-zA-Z]|$)' .
# ⑧ 页面级宽度类：输出应等于 §4 那份封闭清单（10 行 / 9 文件：组件自身 / 页头对齐行 / 顶栏 container / 横幅）
#    check-ui 已按同一份清单机械守着（清单外命中、清单内计数漂移都会红），这条用来复核
grep -rn --include='*.rs' --exclude-dir=ui -E 'class="[^"]*\bmax-w-(2xl|3xl|4xl|5xl|6xl)\b|class="container' pages components app \
  | grep -vE '<Dialog|sm:max-w'
# ⑨ 刻意保留的原生元素：应等于 §10.2 的清单（11 条注释 / 10 个文件）
grep -rn "刻意的例外" .
# ⑩ 页面里手写的页内吸顶偏移：应为 0（第二根吸顶栏走 StickyPanel，见 §4；
#     吸顶骨架唯一来源是 common 里的 PAGE_HEADER_BAR；表格粘性表头的 `sticky top-0` 不在此列）
grep -rnE --include='*.rs' 'sticky top-\[[0-9]' pages components | grep -v 'components/common'
# ⑪ 字重类：应为 0（check-ui 已拦）
grep -rnE --include='*.rs' '\bfont-(semibold|bold|medium|extrabold)\b' . | grep -v 'cn.rs'
# ⑫ 缩放 / 悬停旋转：应为 0（check-ui 已拦）
grep -rnE --include='*.rs' '(^|[ "])([a-z-]+:)*(-?scale-|zoom-(in|out)-|hover:rotate-)' . | grep -v 'cn.rs'
# ⑬ transition-all 与写死毫秒的 duration：应为 0（check-ui 已拦；`duration-(--motion-*)` 合规）
grep -rnE --include='*.rs' 'transition-all|\bduration-[0-9]+' . | grep -v 'cn.rs'
# ⑭ 实线焦点环：应为 0（check-ui 已拦；`focus-visible:outline-ring` 是虚线的颜色，不算）
grep -rnE --include='*.rs' '(^|[ "])([a-z-]+:)*ring(-offset-[a-z0-9]+|-[0-9]+|-ring(/[0-9]+)?)?([ "]|$)' . | grep -v 'cn.rs'
# ⑮ 非 6 倍数的任意像素字号：应为 0（check-ui 已拦；放过 nec/nvis.rs 的 SVG <text> 与 print_sheet）
grep -rnE --include='*.rs' 'text-\[[0-9.]+px\]' . | grep -v 'cn.rs\|nvis.rs\|print_sheet'
# ⑯ Tailwind 原始色阶：应为 0（check-ui 已拦；放过 print_sheet / qsl_labels / qsl_designer 与 print: 变体）
grep -rnE --include='*.rs' '(bg|text|border|ring|fill|stroke|from|to|via|divide|outline)-(red|green|emerald|amber|blue|yellow|orange|sky|rose|purple|indigo|teal|violet|gray|zinc|slate)-[0-9]{2,3}' . | grep -v 'cn.rs\|print_sheet\|qsl_\|print:'
# ⑰ 手写的悬停位移 / 悬停阴影 / 带色阴影：应为 0（check-ui 已拦；居中的 `-translate-y-1/2` 与 2px 的 `-translate-y-0.5` 不算）
grep -rnE --include='*.rs' '(hover:|active:)-?translate-y-[1-9]|hover:shadow-|shadow-(primary|accent|win|hp|xp|gold|destructive)/' . | grep -v 'cn.rs'
# ⑱ 空属性：应为 0（check-ui 已拦）。批量删类名（字重 / 色阶）后把属性一起删掉
grep -rnE --include='*.rs' 'class=""|style=""' .
# ⑲ 把 destructive 填充色当文字色：应为 0（check-ui 已拦）。
#    这是填充色，暗色下落在弹层表面上不足 4.5:1；写字用 text-hp-text。
#    `text-destructive-foreground`（实色按钮上的字）是另一个 token，不在此列
grep -rnE --include='*.rs' 'text-destructive([^-]|$)' . | grep -v 'cn.rs'
# ⑳ 页面手写 <h1>：只允许 PageHeader / 带 pxl-title / sr-only（check-ui 已拦；print_page 为例外）
grep -rn --include='*.rs' '<h1' crates/app/src/pages | grep -v 'sr-only\|pxl-title'
# ㉑ 卡片标题用 12px：应为 0（check-ui 已拦）。区段标题走 card_title_class(...)
grep -rn --include='*.rs' '<h2' crates/app/src | grep 'text-sm'
# ㉒ 任意值断点：应为 0（check-ui 已拦；断点只有 xs / sm / md / lg；`max-[…]:` 与 rem / em 写法同样算）
grep -rnE --include='*.rs' '(min|max)-\[[0-9.]+(px|rem|em)\]:' crates/app/src
# ㉓ 图标写 16/20px：应为 0（check-ui 已拦；像素图标是 24px 网格，写 size-6）
grep -rn --include='*.rs' '<Icon' crates/app/src | grep -E 'class="[^"]*\b(h-[345]|size-[345])\b'
# ㉔ 像素风写死的浮层层级：应为 0（check-ui 已拦）。`z-10` / `z-20` 这类局部层叠不算；层级取 `--z-*` 档位
grep -rnE --include='*.rs' '\bz-(\[?[4-9][0-9]\]?)\b' crates/app/src | grep -v 'kit_modern\|md-\|ui/popover.rs'
```

判据口径：除 ⑧（封闭清单，上限 = §4 里登记的文件数）与 ⑨（刻意的例外清单）外，其余各条**应为 0**。
当前计数不写在这里（会过期）—— 以 `cargo make check-ui` 的输出为准，它持续守着 ①–㉔ 中的机械条目，
不必再靠人工记得跑。

## 12. 验收清单

```bash
# 1) 静态检查（格式 + clippy + 单元测试 + 文案词典 + 知识库译文 + 解析表 + 像素审计）
cargo make check
# 2) 提交前（上面 + release 前端构建）
cargo make ci
# 3) 改了文档注释里的 intra-doc link 时（当前基线：0 warning）
cargo doc -p ham-web-app --no-deps
```

动到**页面组件**后再跑相关 e2e（先起 `trunk serve`，或先 `cargo make build-web`）：

```bash
cd e2e && E2E_BASE_URL=http://127.0.0.1:3030 npx playwright test tests/<spec>.spec.ts
```

端口说明：`trunk serve` 默认是 3000（`crates/app/Trunk.toml`），这里与 AGENTS.md 一致用 3030，
起服务时要带 `--port 3030`，并让 `E2E_BASE_URL` 与之对应。

几条经验（都踩过）：

- **改了 `role` / `aria-*`，要按「断言里出现过这些属性」全仓搜 spec，不要按页面名找** ——
  smith 圆图的用例住在 `waveform_lab.spec.ts` 里，按页面名找就会漏。
- **`trunk serve` 的产物可能缺 `public/` 资产**（语言包、题库、worker），表现为页面空白 /
  整页挂载失败 / 英文界面回退中文 / `page.goto: Page crashed`。自检：
  `curl -s http://127.0.0.1:3030/data/i18n/en.json | head -c 1`（正常是 `{`）。
  另外 trunk 重建失败时页面会整页盖一层「Build failure」遮罩 —— 重启 `trunk serve` 即可，
  不是代码问题。
- **dev 构建没有 `wasm-opt`**，CPU 密集用例（如 Yagi 优化）并行时容易超时，
  `--workers=1` 复跑通过即非回归。整批回归请用 `cargo make e2e`（release 口径，与 CI 一致）。
- **只跑 `check-ui` 不够**：它只查类名字面量。wasm 目标的 clippy 也不覆盖 host 的测试构建
  （`impl IntoView` 默认把入参生命周期带进返回类型，只有 `cargo test` 会报，改法是
  `impl IntoView + use<>`）。**收工前跑一次 `cargo make check`。**

**按改动类型挑 e2e**（这些用例是规范的可执行部分，改对应面必跑）：

| 改了什么 | 必须跑 |
|---|---|
| 颜色 / 表面 token / 配色方案 | `color_scheme.spec.ts`（11 方案 × 明暗 × 设置弹层，**axe 对比度**）+ `smoke.spec.ts`（全站 × 明暗，含 axe） |
| 布局 / 字号 / 间距 / 断点 | `mobile_overflow.spec.ts` + `i18n_layout.spec.ts`（**180 路由 × 三语** × 320 / 390px） |
| 题目卡 / 答题卡 / 底栏 / 首页卡片 / 移动菜单 | `ui_spec.spec.ts`（用例标题带编号，能对上 §2 的规则） |
| 判分 / 练习 / 考试流程 | `study.spec.ts`、`study_modes.spec.ts`、`exam_flow.spec.ts`、`practice_flow.spec.ts` |
| 表格密度 / 触控目标 | `mobile_overflow.spec.ts` + 目视 320px 下的一屏条数 |
| 组件改名 / 新增 `role`、`aria-*` | 按属性全仓搜 spec（不要按页面名找） |

---

## 13. 与另一套设计系统的边界

本站同时存在**现代风**（[`docs/ui/modern.md`](./modern.md)）。两套系统的约定：

| 项 | 像素风（本文件） | 现代风 |
|---|---|---|
| 类名前缀 | `pxl-*` + Tailwind 工具类 | `md-*` |
| 变量前缀 | 无前缀（`--bg` / `--ink` …） | `--md-*` |
| 组件目录 | `crates/app/src/components/` | `crates/app/src/kit_modern/` |
| 样式目录 | `crates/app/style/pixel/` | `crates/app/style/modern/` |

三条机械边界（`check-structure` 拦着）：

1. `kit_modern/` 与 `style/modern/` 里**不许出现 `pxl-`**；
2. **只在像素风渲染**的文件里不许出现 `md-*`（反向隔离）—— 这类文件靠「有 `pxl-` 且没有
   `is_modern` / `kit::` 引用」判定，所以在像素专用文件里写现代类名会被拦下；
3. 现代风的层外样式必须带 `md-` 或 `data-ui-style` 门禁。

共享组件用**中性属性**做钩子（例如 tooltip 触发器的 `data-tip`），不要用某一套皮肤的类名 ——
`pxl-tip` 这类「没有 CSS、纯碎钩子」的类名同样会被运行时隔离用例判为串味。

**页面里不要跨风格借类名**：像素分支写 `md-*` 会让现代样式表命中像素 DOM（层外规则尤其危险），
现代分支写 `pxl-*` 则直接违反双系统隔离。组件内部的「按风格分叉」代码是唯一例外。
