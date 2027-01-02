# 现代 UI 规范（Modern）

> 本站有**两套设计系统**：本文件是**现代风（Modern）**的规范；像素风见 [`docs/ui/pixel.md`](./pixel.md)，
> 设计取舍与视觉语言的来历见 [`docs/ui/decisions.md`](./decisions.md)
> （**不是规范**；冲突时以本文件为准）。
>
> 现代风的类名一律 `md-*`、变量一律 `--md-*`，全部落在
> `crates/app/src/kit_modern/`（组件）与 `crates/app/style/modern/`（样式）。
> 两套系统**不共享类名、不共享 token、不共享 DOM 结构**，唯一共享的是 `crates/app/src/ui/`
> 里那层「按风格分叉」的判断。
>
> 从哪读起：改取值看 §2；改布局看 §3；写组件看 §4；写页面看 §5；
> 收工前过 §7 的门禁。

## 目录

1. 边界：什么算现代风
2. 取值（tokens）
3. 布局与页面骨架
4. 组件目录
5. 写页面的规则
6. 无障碍（含 6.5 浏览器基线与 `:has()` 的写法）
7. 门禁与自检
8. 反例清单

---

## 1. 边界：什么算现代风

| 归属 | 目录 | 类名 | 变量 |
|---|---|---|---|
| 现代风 | `crates/app/src/kit_modern/`、`crates/app/style/modern/` | `md-*` | `--md-*` |
| 像素风 | `crates/app/src/components/`、`crates/app/style/pixel/` | `pxl-*` / 工具类 | `--*`（无前缀） |
| 共用入口 | `crates/app/src/ui/` | 按风格分叉 | — |

三条硬边界（`check-structure` 机械守着）：

1. `kit_modern/` 与 `style/modern/` 里**不许出现 `pxl-`**（双系统隔离）；
2. 页面上「只在像素风渲染」的文件里**不许出现 `md-*`**（反向隔离）；
3. `style/modern/` 的**层外规则**必须带 `md-` 或 `html[data-ui-style="modern"]` 门禁
   （层外优先级高于工具类，漏门禁会污染像素风）。

页面里判断风格的唯一入口是 `crate::kit::is_modern()` / `is_modern_at_mount()`；
**不要自己读 `ui:uiStyle` 或 `data-ui-style`**（唯一例外是 `theme.rs` 内部的
`DisplayPrefs::style_is_modern_dom()`，供根 Owner 之外的闭包使用，例如 tooltip 气泡）。
原因有两个：`use_display_prefs()` 是 `expect_context`，在根 Owner 之外没有上下文，会直接 panic；
路由兜底里渲染的 404 页拿到的 `DisplayPrefs` 是**默认实例**（不是页面树里的那个），`is_modern()` 一律返回像素，
所以 `pages/not_found.rs` 也读它。

---

## 2. 取值（tokens）

全部定义在 `crates/app/style/modern/tokens.css`。**页面里不要写死数值**，取变量。

### 2.1 颜色（只有五个角色）

| 角色 | 变量 | 浅色 | 深色 | 用法 |
|---|---|---|---|---|
| 页面底 | `--md-bg` | `#e8ecf3` | `#04050a` | 整页背景 |
| 表面 | `--md-surface` / `-2` / `-3` | `#f7f9fc` / `#edf1f7` / `#dfe6f0` | `#0b0d13` / `#12151f` / `#1a1f2b` | 卡片 / 输入 / 凹陷 |
| 文字 | `--md-fg` / `--md-fg-muted` | `#141922` / `#5b6573` | `#f2f4fa` / `#8a92a6` | 正文 / 次要 |
| 线 | `--md-border` / `--md-border-strong` / `--md-border-control` / `--md-rule` | `#d5dce7` / `#bcc7d6` / `#7a86a8` / 14% 前景 | `#222839` / `#3a4460` / `#5b6680` / 18% 前景 | 描边 / 悬停描边 / 控件描边（≥3:1） / 分隔线 |
| 行动 | `--md-accent`（`= --md-orange`，浅 `#c2410c` / 深 `#ff6a3d`）/ `--md-accent-ink` / `--md-accent-line` | `--md-accent-ink` `#9a3412`、橙底白字 | `--md-accent-ink` `#ff8a63`、橙底暖墨字 | **实心只给全页唯一的主行动**；文字（`-ink`）、描边 / 骨架（`-line`）、浅底（`-wash`）各一档，品牌橙本身在浅色底上做文字对比度不够，文字一律走 `-ink` |

语义色：`--md-blue`（**选中 / 2px 虚线焦点环**）、`--md-green`（成功）、`--md-violet`（点缀）、`--md-blue-ring`（输入类聚焦的 2px 半透明蓝环）。

**毛玻璃材质（外壳 + 浮层）**：两档 token 都从 `--md-surface` 派生，明暗主题自动跟随；只用于浮在内容之上的表面，内容面板 / 卡片 / 表格 / 题卡保持不透明（长文对比度与滚动性能）：

| 档 | token | 值 | 用在 |
|---|---|---|---|
| 外壳 chrome | `--md-glass-chrome-bg` / `--md-glass-chrome-filter` | `--md-surface` 92% + `blur(14px) saturate(1.4)` | 顶栏 `.md-nav`、移动 dock `.md-dock`、考试底栏 `.md-bar` |
| 浮层 panel | `--md-glass-panel-bg` / `--md-glass-panel-filter` | `--md-surface` 96% + `blur(18px) saturate(1.4)` | 抽屉 / 屏内 Sheet `.md-sheet-panel`、对话框 `.md-dialog-panel`、⌘K 调谐台 `.md-palette`、更多菜单 `.md-menu-panel`、下拉 `.md-popover`、气泡 `.md-bubble` / `.md-tip-popup` / 滑杆数值 `.md-slider-bubble` / 趋势游标 `.md-trend-tip`、Toast `.md-toast`、返回顶部浮钮 `.md-scroll-top button` |

不支持 `backdrop-filter` 或 `prefers-reduced-transparency: reduce` 时，`tokens.css` 末尾统一把两档底色退回不透明 `--md-surface`、滤镜退回 `none`，组件不各写一份兜底。遮罩（`.md-sheet` / `.md-dialog-veil` / `.md-palette-backdrop`）仍然只压暗、不加模糊；页内吸顶条仍保持不透明（见 §3）。

不透明度按**最坏背景**（下方整片纯黑 / 纯白）约束，而不是只在纯色 `--md-surface` 上算：外壳 92% 下实际使用的文字 token 最低 **4.61:1**（浅色 `--md-blue-ink`，`--md-fg-muted` 4.69:1；深色最低 5.21:1），浮层 96% 下全部文字 token 最低 **4.62:1**（浅色 `--md-green-ink`；深色最低 5.77:1）。`e2e/tests/modern_a11y.spec.ts` 的「毛玻璃外壳与浮层的对比度」逐 token 在纯黑 / 纯白两个极端背景上守卫 ≥4.5:1；给外壳新增 `--md-green-ink` 等更低的文字色前要先复核 92% 档（96% 档已覆盖全部文字 token）。

> 规矩：**蓝 = 选中，橙 = 行动**。任何「当前项 / 已勾选 / 已订阅」都用蓝，
> 任何「去做什么」的按钮用橙。这条在复选框、胶囊、导航、页签、下拉选中项上一致。

#### 状态色（危险 / 警示 / 金）：按承载面取，组件里不写字面色值

红 / 琥珀 / 金不是一个颜色，而是**每个承载面一个颜色**。浅色底上能当文字用的红是深砖红，能当描边用的红更亮，
实心按钮底又是另一个 —— 写死一个 `#ff7a7a` 到处用，深色下好看，浅色下红字只有 2.1:1、金字 1.2:1。
所以组件只引用 token，字面色值只许出现在 `tokens.css`（`check-structure` 的「状态色字面值」守着）：

| 承载面 | token | 浅色 | 深色 | 最低对比度 |
|---|---|---|---|---|
| 图形：描边、`color-mix` 浅底、渐变端点 | `--md-danger` | `#c0362c` | `#ff5d5d` | 3:1（非文本） |
| 文字：错误提示、判错标记、告急倒计时 | `--md-danger-ink` | `#9b1c14` | `#ff7a7a` | 4.5:1，**含压在 22% 红底上的最差情形** |
| 实心按钮 | `--md-danger-fill` / `-hover` / `-fill-fg` | `#c0362c` / `#a32c23` / 白 | 同左 | 4.5:1 |
| 小块实心标记（题号块、错误角标） | `--md-danger-face` / `-face-fg` | = `fill` / 白 | `#ff5d5d` / `#1a0808` | 4.5:1 |
| 琥珀：文字 / 实心旗标 | `--md-warn-ink` / `--md-warn-fill` + `-fill-fg` | `#8a5200` / `#ffb02e` + `#241a00` | `#ffb02e` / 同左 | 4.5:1 |
| 金：图形（辉光、星标填充）/ 文字（星标描线、连击） | `--md-gold` / `--md-gold-ink` | `#a8760a` / `#7a5300` | 均 `#ffcf6b` | 图形 3:1 / 文字 4.5:1 |
| 纹章（emblem）图标前景 | `--md-blue-ink` / `-violet-ink` / `-green-ink` | `#2f5bd8` / `#6d43d6` / `#0a6a4e`（green 再压一档，作成功文字 ≥ 4.5:1） | `#8fb4ff` / `#b79dff` / `#7fe3a8` | 3:1（图形） |
| 绿色实心面上的字 | `--md-green-fg` | 白 | `#08130c` | 4.5:1 |

- 深色那一列就是改造前写死在组件里的数值，**深色外观基本不变**，只是收回到 token
  （同一语义的几个相近色值合并成了一个：`#ff6b6b` / `#ff8a8a` / `#ff9a9a` 等并入 `--md-danger-ink` 或 `--md-danger`）。
- 选 token 看「这块颜色画在什么上」：文字用 `-ink`，描边 / 浅底 / 渐变用基色，实心面用 `-fill` / `-face` 并配它的 `-fg`。
  不要拿 `-ink` 当描边、也不要拿基色当文字 —— 两者在浅色下差着一档对比度。
- 新增一个状态色时，在 `tokens.css` 的浅 / 深两个块里同时声明，并把它加进
  `e2e/tests/modern_a11y.spec.ts` 的「状态色 token 的对比度」（它直接量 token 对页面四个真实底面的对比度，浅深各一遍）。
- 必须是明暗共用的有意字面值（如品牌橙的实心面）时，在行尾写 `/* color-ok: 理由 */`。

#### 数据图形的取色（柱 / 瀑布格 / 面板高光）

首页的知识频谱柱、实时波形柱、学习瀑布共用三组 token（取自设计板的 `--bar-*` / `--*-lv*` / `--inset-hi`），不要在组件里再写一遍渐变：

| token | 用法 | 浅色 | 深色 |
|---|---|---|---|
| `--md-bar-top` / `-bottom` / `-edge` | 柱体渐变（自下而上 `bottom → top`）与顶沿 1px | 去饱和灰蓝 `#93a9d0` 系 | `--md-blue` / 蓝 12% / `--md-blue` |
| `--md-lit-1` / `-2` / `-3` | 瀑布格的蓝 / 绿 / 金三档半透明（4、5 档直接用 `--md-orange` / `--md-danger`） | 22% / 38% / 55% | 35% / 55% / 75% |
| `--md-inset-hi` | 面板顶沿的 1px 内高光 | 透明（浅底上会压成白线） | 白 4% |

#### 跨皮肤工具类的三档映射（`@theme inline` 的三种修法）

像素风的色彩 token 写在 Tailwind 的 `@theme inline` 里，**生成工具类时值已经内联**，运行时再改 `--color-*` 不会生效。
共享组件用到的工具类要在现代风换色时，按代价从低到高只有三种修法：

| 修法 | 什么时候能用 | 代价 |
|---|---|---|
| ① 覆盖**底层变量** | 内联的是中立变量（`--color-chart-5: var(--chart-5)`、`--color-hp: var(--hp-fill)`） | 一处覆盖全部档位，含 `/20` 这类透明度档 |
| ② 按**类名**覆盖 | 内联的是像素专属 token（`var(--pxl-gold-text)`） | 每个类名、每个透明度档各写一条，最贵 |
| ③ 先加**别名层**，再覆盖别名 | 想用 ① 但像素侧写死了 `--pxl-*` | 把像素侧 `--color-*` 的**定义处**改成引用别名即可，之后同 ① |

判据：`rg 'var\(--' crates/app/style/pixel/tokens.css` 看 `@theme inline` 那一行究竟内联了什么，再决定用哪一种。

现行落点：四族语义色的 8 个中立别名（`--hp-fill` / `--hp-ink` / `--xp-` / `--gold-` / `--win-`，填充与文字各一）
与图表色阶 `--chart-1..5`，现代风统一在 `legacy-utilities.css` 里覆盖别名 → 一次覆盖「填充 + 文字 × 4 族」的全部档位。
**不要再用类名覆盖**：状态文字色曾为四个类名各写一条 `html[data-ui-style="modern"] .text-hp-text { … }` 止血，
别名层落地后已删除 —— 两套机制并存时，下一个改颜色的人会改错那一处。

### 2.2 字体（三个声部）

| 变量 | 字族 | 用途 |
|---|---|---|
| `--md-font` | Geist + 中文系统黑体（HarmonyOS Sans / PingFang / 雅黑回退） | 正文、控件 |
| `--md-font-display` | Bricolage Grotesque + Noto Sans SC Display（中文展示字） | 标题、大号读数 |
| `--md-font-mono` | IBM Plex Mono | 频率、呼号、坐标、代码 |

正文**不压负字距**（中文会糊）。展示层的字距按类写在各规则里，不是一个统一区间：页头标题 `.md-article-title` 为 0，
`.md-display` 为 `-0.01em`，大号读数收得更紧（`.md-strip-value` `-0.045em`）。
新增展示类先对照同类现有规则取值，别凭印象。

**中文展示字是分片的**：`Noto Sans SC Display`（900）按 `unicode-range` 切成 `fonts-cjk.css` 里的若干片，第 0 片只含展示层实际用到的汉字
（约 700 字）。新增大量中文标题后，语料外的字会逐字回落到系统黑体 —— PingFang 最高 Semibold、雅黑最高 Bold，给不出 900，
标题里个别字的字重会掉下来。重新生成的步骤写在 `fonts-cjk.css` 文件头（仓库里没有生成工具）。

**换展示 / 等宽字族时，同步改回落字体的度量覆盖**：`fonts.css` 里的 `Bricolage Fallback` / `Plex Mono Fallback` 用
`size-adjust` / `ascent-override` / `descent-override` 让「字体还没到」时的行盒与最终一致，否则 `font-display: swap` 换字时标题会上下跳；
数值的算法写在该处注释里。

**中文展示字同样要有度量覆盖**：`Noto Sans SC Display Fallback` 用 ascent 116% / descent 34%（= 1.50em）对齐 Noto 的行盒。
没有它，`swap` 之后中文标题每行差 3.6px（Noto 1.50em vs 系统黑体 1.40em，36px 标题肉眼可见地跳一下）。
**坑**：macOS 上 `local("PingFang SC")` 匹配不到且**静默失效**，必须写 PostScript 名 `local("PingFangSC-Regular")`。
核对方式：断掉字体加载后量标题高度，应当逐像素不变（实测 74px = 74px，位移 0）。

### 2.3 字号阶梯

```
3xs 10 · 2xs 11 · xs 12 · sm 13 · compact 15(≤640) / 16 · base 16 · md 17 · lg 22 · xl 24 · 2xl 28
display-4 clamp(22,2.2vw,26) · -3 clamp(24,3vw,34) · -2 clamp(30,4.2vw,52) · -1 clamp(36,5.6vw,72)
prose clamp(15,0.36vw+13.4,17.5) · measure 36em（阅读正文，见下）
```

控件内文字固定 `--md-text-sm`（13），字段标签 / 提示 / 错误固定 `--md-text-xs`（12）。

**正文分两档，按「这一屏在做什么」选，不按长度选：**

| 档 | 变量 | 值 | 用在哪 |
|---|---|---|---|
| 界面正文 | `--md-text-base` | 16px 固定 | 卡片、表单、列表、控件周边 —— 屏幕上还夹着可点的东西 |
| 阅读正文 | `--md-text-prose` | `clamp(15px, 0.36vw + 13.4px, 17.5px)` | `.md-article-page` 的子树：知识库文章、参考页、术语表、收藏页 —— 一屏以成段阅读为主 |

- **阅读正文随视口连续变化，不用断点**：断点处字号一跳，整段换行位置跟着跳（30 字 / 行 → 22 字 / 行），
  读者会觉得「换了个页面」。`clamp` 把 360 → 15px、768 → 16.2px、1024 → 17.1px、≥1200 → 17.5px 拉成一条曲线。
- **行宽按 `em` 限，不按 `px` / `ch`**：`--md-measure: 36em`（36 个汉字 / 行，西文约 62 字符），
  成段文本（`p` / `li` / `dd` / `blockquote`）都带这个 `max-width`。用 `em` 是因为字号在变 ——
  行宽跟着字号缩放，**每行字数**才恒定；`ch` 是「0」的宽度（Geist 约 0.66em），中文方块字是 1em，68ch 会变成 45 字 / 行。
- **阅读正文的行高是 1.75**（界面的 1.6 只适合短文案，长段落回行会串行）；
  表格、卡片标题、徽标、按钮**不跟**这一档 —— 它们是块，不是段落。
- 相对档只允许出现在正文族内部（如 `.md-concept dd` 的 `0.9em`）：术语要大一号、释义要小一号，
  但两者都得跟着正文一起放大，写死 13px 会在桌面版留下一行比正文小 4px 的释义。

守卫：`cargo make check-structure` 的「阅读正文规范」逐项核对 —— 两个 token 的形态（`clamp(…vw…)` / `em`）、
`.md-article-page` 是否真的落了它们、以及本文档表格里的 clamp 值与 CSS 是否逐字一致。
回归用例：`e2e/tests/modern_interact.spec.ts` 的「现代风阅读页（流体正文）」（360 / 1440 两档量字号单调递增与每行字数）。

### 2.4 间距 / 圆角 / 阴影 / 动效

```
space   2 4 6 8 10 12 14 16 20 24 32 48 64（对应 --md-space-0-5 … -16）
radius  xs 4 · sm 6 · ctl 8 · md 10 · lg 10 · xl 14 · pill 999
shadow  1 静止卡片 · 2 悬浮态 · 3 弹层（对话框 / 抽屉 / 气泡）
dur     fast 120ms · base 180ms · slow 320ms
ease    --md-ease（标准）· --md-ease-out（入场）
```

### 2.5 控件尺寸（一行里只允许这几种高度）

| 变量 | 值 | 用在哪 |
|---|---|---|
| `--md-control-h` | **40px** | 输入 / 下拉 / 文本域 / 默认按钮 |
| `--md-control-h-sm` | **30px** | 小号按钮、`.md-chip-sm` |
| `--md-control-r` | 8px | 控件圆角 |
| `--md-control-pad` | 12px | 控件左内距 |

紧凑场景用 `.md-input-sm`（32px，内联在工具条里的小字段），不要用 `h-7` 压抠。

---

另有两组 token 把常用的内距与掺色比例收成了名字，新增组件优先用名字、不写裸数字：
`--md-pad-card`（卡片内距，= `--md-space-6`）、`--md-pad-block`（= `--md-space-4`）、`--md-pad-inline`（= `--md-space-2-5`）；
`--md-tint-weak` / `-soft` / `-strong`（`color-mix` 的掺色比例 8% / 14% / 22%）。
**间距一律走 token**：`padding` / `margin` / `gap` 只写 `--md-space-0-5` … `--md-space-16`（0 写 `0`）或语义名字
（面板正文 / 脚注 `--md-panel-pad`），不写裸 px、不用未登记值（1 / 3 / 5 / 7 / 9 / 11 / 13 / 15 / 18 / 22 / 28 …）；
唯一保留的裸 px 是底部固定条占位高度的算式（`calc(84px + env(safe-area-inset-bottom))` 这类，是高度不是间距）。
双份间距规则与面板 14px 规则见 §4.3「仪器面板的边距」。
固定顶栏下沿到页面内容起点的间距只有一个值：`--md-page-top`（桌面 `--md-space-5` 20px，窄屏 `--md-space-4` 16px），
页头、首页首屏、练习 / 考试页与桥接页都取它，页面里不要自己写 `padding-top` / `py-*` 覆盖。

### 2.6 手机与触屏的底线

这些是 `kit.css` 文件末尾的「窄屏 / 触屏追加约束」，桌面版式不受影响：

- **输入类字号统一 16px**（`.md-input` / `.md-select` / `.md-textarea` 全档用 `--md-text-control`）：iOS Safari 在字号小于 16px 的表单控件
  获得焦点时会把整页放大一次，用户得手动缩回去。窄屏的抬档规则因此只是冗余兜底，桌面不再用 13px。
- **`pointer: coarse` 只抬非按钮目标，且胶囊不抬**：按钮（`.md-btn` / `.md-icon-btn` / `.md-dialog-close` / 顶栏搜索与设置 /
  字段清除 `.md-input-clear` / 标签删除 `.md-chip-x` / Toast 关闭 `.md-toast-close`）保持设计高度，
  基础尺寸已统一到 ≥24，不再统一抬到 44（`decisions.md` D5）。
  输入框 `.md-input` 抬到 44；`.md-select-sm` 抬到 32px。
  **胶囊（`.md-chip` 30 / `.md-chip-sm` 28）全档同高、不随触屏抬档**：一屏常有 6–10 颗筛选胶囊，
  抬到 44 会把整条筛选行撑高一倍、挤掉列表；两者都高于 WCAG 2.5.8 的 24×24。
  首页 BAND 行的胶囊仍是最小的 30，命中区由 `::after` 在边框外补到 44（`modern_interact.spec.ts` 的命中区用例守着）。
  WCAG 2.5.8 的下限是 24×24，所有按钮与胶囊的可点区都不低于它。
- **中文界面的最小两档字号整体抬一档**：`--md-text-3xs` 10→**12**、`--md-text-2xs` 11→**13**
  （`tokens.css` 的 `[lang^="zh"]` 分支）。`--md-text-2xs` 与 `sm` 同值是有意的：中文只需要一个「最小正文级」。
  这两档是按西文 kicker 定的，汉字方块在 10 / 11px 会糊。
  回归：181 路由 × 三语 × 320 / 390 的溢出审计。
- **≤640px 的做题卡按手机密度排**：卡根不叠内距，卡头 6/14、卡内容 8/12、选项行 8、
  选项间距 4，题干与选项统一到 `--md-text-compact`（窄屏 15）与 1.45 / 1.4 行高，
  标题 13。现代风卡头只有左右两件标签（分类 / Q 题号 + 题库类别 · 题型），**不渲染朗读按钮**，
  卡头高度由标题行决定。判据是「一屏能扫完全部选项」，回归用例见
  `modern_interact.spec.ts` 的「现代风练习页（移动端密度）」。
  触控目标（选项整行 ≥44）与焦点环不受影响。
- **≤640px 的阅读页（`.md-article-page`）内距收一档**：卡片内距 24→16、块间距 22→16、
  章节标题 `.md-panel-title` 24→22（`--md-text-lg`）。24 的页面内距 + 24 的卡片内距在 390px 上吃掉 96px，
  正文只剩 294px 宽 —— 相当于每行少两个字。正文档位本身不额外改：它已经是 `--md-text-prose` 的 15px 下限。
  流体正文档位**只属于现代风**：像素风的正文字号是点阵字体的整数倍档（12 / 18），
  非整数倍放大会把点阵笔画糊成灰边，所以它在两档断点上保持固定，不跟这条规范。

## 3. 布局与页面骨架

- 页宽：`--md-page-max` = `var(--page-max)` = **1200px**（`--page-max` 定义在 `style/input.css`，
  像素风的 `max-w-5xl` 也取它 —— 两套皮肤版心同宽）；`08-motion.css` 把 `.max-w-5xl`
  覆盖成它，页头 / 正文 / 页脚 / 底部工具条一起换。顶栏 `.md-nav-inner` 同样只取这一个值。
- 页头：`kit_modern::ModernPageHead`（可选眉标 + 标题 + 副标题 + 可选范围注 + 右侧操作区 + 下方工具条），**不要页面里手写 `<h1>`**。范围注（`note`）属于标题列、跟着副标题走，用于「只保留最近一次」这类口径；工具条 / 筛选行仍走 `children`。
  **固定顶栏下沿到页面首块的间距全站统一**：取 `--md-page-top`（桌面 20px / 窄屏 16px），由 `.md-page-head`、首页首屏、练习 / 考试页的 `PageContainer` 与桥接页共用；页面自己的版式规则只改页头下内距（`padding-bottom`）等其它方向，不要把上内距清零或另写 `py-*`，否则换页时内容起点会上下跳。
  全站一种页头（设计板 `s9-spread` 的页头行）：26px 展示体标题（`--md-display-4`）+ 一行 12px 说明 + 右侧操作区；
  设计稿明确画出眉标（`.s9-label`，如「PRACTICE / BESTIARY」）的页面才传 `kicker`，不传时页头高度与其它页面一致；
  没有 40px 大标题、没有标题上方的方块、没有标题下方的装饰横线（2026-12 起统一）。
  「左文右标签」网格页头（标题组占左列、操作区占右列、范围说明经 `children` 落在下一行）由
  `09-page-head.css` 末尾的共用规则（`:is(.md-cw-page, .md-morse-page, .md-ec-page, .md-lc-page, .md-rl-page, .md-am-page, .md-atv-page, .md-mdm-page, .md-dm-page, .md-mdt-page, .md-dcm-page, .md-lor-page, .md-dsp-page, .md-sdr-page, .md-dvn-page, .md-rt-page, .md-ft8-page, .md-gnu-page, .md-apr-page, .md-sv-page, .md-ws-page, .md-pkt-page, .md-fr-page, .md-pr-page, .md-co-page, .md-zn-page, .md-bc-page, .md-sp-page, .md-ms-page, .md-au-page, .md-eme-page, .md-muf-page, .md-wp-page, .md-bd-page, .md-bp-page, .md-an-page, .md-aa-page, .md-pol-page, .md-fl-page, .md-bn-page, .md-ad-page, .md-pt-page, .md-atp-page, .md-ai-page, .md-af-page, .md-at-page, .md-ath-page, .md-amt-page, .md-nvis-page, .md-cn-page, .md-anz-page, .md-vna-page, .md-el-page, .md-flt-page, .md-mlab-page, .md-mtr-page, .md-pw-page, .md-pws-page, .md-trx-page, .md-rcv-page, .md-rvw-page, .md-gear-page, .md-mob-page, .md-op-page, .md-so-page, .md-chm-page, .md-qrp-page, .md-ew-page, .md-eqsl-page, .md-qslc-page, .md-ardf-page, .md-wlk-page, .md-ev-page, .md-por-page, .md-gr-page, .md-cls-page, .md-rpt-page, .md-rpb-page)`）提供，CW 操作、莫尔斯电码、多国题库对照、操作证权限、法规原文库、模拟模式、业余电视、现代数字模式、数字模式、调制理论、数字通信原理、LoRa 专题、数字信号处理基础、软件定义无线电 SDR、SDR 硬件与 GNU Radio、APRS 自动位置报告系统、Packet Radio 分组无线电、常用频率、频谱波段划分表、波段规划、天线型式、天线阵列与相控阵、天线极化、传播与电离层、频率协调、CQ / ITU 分区地图、数字语音组网、RTTY / PSK31、FT8 / FT4、SSTV 慢扫描电视、气象卫星接收、国际信标网络、特殊传播方式、流星散射、极光通信、EME 月面反射、传播预测、WSPR 弱信号传播报告与天线匹配与馈线、巴伦与不平衡变压器、天线 DIY、实用天线专题、天线补充专题、天线架设、天线农场规划、天线调试、天线理论、天线建模软件、NVIS 近垂直入射天波、电子电路基础、滤波器与双工器、线材与连接器、天线分析仪与史密斯圆图、VNA 矢量网络分析仪、测量实验室、测量仪表、电源与电池、电源供应、收发信机、接收机关键指标、设备评测文章、设备评测与选购、车载 / 移动电台、通联实务、卫星通联操作、国内业余卫星与 409 MHz 对讲机、QRP 低功率操作、应急通信 EmComm、QSL 卡片设计速查、无线电测向 ARDF、Winlink 无线邮件、活动日历、户外便携操作、Maidenhead 网格定位、呼号知识、中继台建设与维护共用；
  页面只保留自己的读数与窄屏差异。**左列与右栏的列距只认共享 token `--md-page-head-gap`（20px）**：设计板有 20px（莫尔斯 / CW / 多国对照 / 操作证）与 24px（法规原文库 / 模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理）两种写法，产品统一取 20px，页面里不要再写 `column-gap`（4px 差异不影响左列 68–70ch 内文与右栏定宽，换来二十四页页头同一个起点）。
  **仪器页页头走 `kit_modern::ModernInstrumentHead`**（75 张仪器页共用，`crates/app/src/kit_modern/instrument_head.rs`）：它是 `ModernPageHead` 的仪器页固定排版 —— 标题行放「等宽后缀（可选 `InstrumentSuffix { class, text }`）+ 计数区（`InstrumentCounts::Groups` 走 `ModernCountSpans`，`InstrumentCounts::Summary` 是单段读数，`InstrumentCounts::None` 不放计数行 —— 计数已由右栏面板承接时用）」、右栏内容包进页面的 `md-*-head-side`、范围说明等放子节点；页面专属类名由 `InstrumentHeadClasses { count, side }` 传入。DOM 与直接写 `ModernPageHead` 逐节点一致，页面不要再手拼「badge 后缀 + 计数 + actions 包装 + scope」；普通页面继续用 `ModernPageHead`。
- 断点：见下面「断点与固定层」。
- 滚动：整页一条滚动条（**自绘**，见下）；页内第二根吸顶栏用 `common::StickyPanel`，**页面里不要手写 `sticky top-[…]`**。
- **页内跳转是平滑滚动**：`html[data-ui-style="modern"]` 是 `scroll-behavior: smooth`（像素风是 `auto`，见 `docs/ui/pixel.md`）。
  原生锚点 hash 导航与 `util::scroll_to_element*` / `scroll_to_id` 都随之平滑；`prefers-reduced-motion` 与「关闭动效」下由 CSS 自动压回 `auto`。
  三类路径必须即时到位，**显式**用 `util::set_scroll_y_instant` / `util::scroll_to_element_instant`（不跟 CSS 走）：自绘滚动条拖拽要跟手、换页回顶不能看见新页面从旧位置滚上去、列表切页回列表头不应慢慢滚过去。
  跳转里的焦点移交用 `util::focus_without_scroll`（`preventScroll`）：`focus()` 默认会先把目标瞬时滚进视口，冲掉平滑动画。
- **窗口滚动条不走系统那条**：系统滚动条属于视口，会一头扎进吸顶导航、另一头扎进贴底固定层。
  `ui::ScrollBar` 自绘一条 `.md-scrollbar`（6px 细圆头），`top` 按 `[data-nav]`、
  `bottom` 按 `[data-fixed-bottom]` 实测 —— **新增贴底固定层（fixed + 贴底）时必须加
  `data-fixed-bottom`**，否则滚动条会切进那条底栏。原生根滚动条在 `kit.css` 里藏掉，
  嵌套滚动区仍是原生细圆头。
- **页内菜单（侧栏 / 分类行 / 目录）窄屏只有一种交互**：`kit_modern::ModernMenuDrawer` —— `<768` 右下角悬浮按钮
  （`.md-drawer-fab`）→ 右侧抽屉（`.md-sheet`）。动作与像素风 `MobileNavDrawer` 同一套，
  形状按现代风的语言（圆形行动色按钮、行式列表、选中态用行动色）。`≥768` 按钮由 CSS 整颗隐藏，桌面侧栏 / 胶囊行接管。
  按钮可以按住拖动改位置（轻点才是打开抽屉）：位移阈值与收拢在 `ham_web_core::fab`，位置存在 `fab-position`，
  与像素风共用同一个 key —— 换皮肤不会让按钮跳回原处；没拖过时位置交给 CSS（右下角 + `safe-area-inset`）。
  页面只提供 `ui::Directory` 的行，不自己写 `position: fixed`、断点或抽屉三件套；**题库分类与工具目录**两处必须长得一样。
  术语表是设计例外：窄屏用横滑分类 Chip（`ChipGroup`），不用抽屉——分类只有 9 项且设计板要求常驻可见（见 `s9-glossary-page-redesign.md`）。
  多级分类不另起一段：子类缩进挂在**被选中那一类**下面（`.md-dir-sub`），展开时淡入 + 下滑 6px
  （`md-float-in` 从 `translate: 0 -6px` 落到 0，时长走 `--md-dur`；收起是卸载，不播退场，否则整列要抖两下），主类与子类不能脱节，
  也不要叠第二个菜单。
- 吸顶 / 固定元素要避开顶栏时用 `var(--md-nav-h)`（= `--md-nav-inner-h` 60px + 1px 底边），不要写 `60px`：少算那 1px 边框，
  页头第一行会往上钻进顶栏、被裁掉一条。
- **打印时外壳统一 `print-hide`**：现代风顶栏（`.md-nav`，含叠在底边刻度上的阅读进度）、底部 dock、站点页脚、自绘滚动条，
  路由外壳追加的 `TopicQuiz` / `RelatedTopics`，以及页内浮动层（`.md-drawer-fab` / `.md-scroll-top`），都挂 `print-hide`。
  这是**全站**约定（考点速查手册落地时一并补齐），不是某页局部选择器；改相关外壳或加新的打印页时，对 `/print`、通联标签、QSL 设计器等既有打印页做一次冒烟，
  确认要印的内容仍在、外壳仍隐藏。不要用 `:has()` 按「本页有没有手册」决定外壳显隐。
- **页内吸顶条（如呼号前缀 / 公式速查的吸顶索引、简语速查的查询条）的底色必须不透明、横向不越界**：
  半透明 + `backdrop-filter` 会让底下的卡片透上来，整条比页面亮一档，看起来是贴在页面上的一块异物；
  底色既然与页面同色，就不要再靠负外边距铺到版心 / 屏幕边缘 —— 那只会让下边框比下面的卡片宽出一截，
  多出一条两侧探头的横线。底色取页面底色（`--md-bg`，面板类取 `--md-surface`），横向宽度与内容同宽。
  吸顶面板不在页头正下方（如术语表左栏在检索条之后）时，用 `StickyPanel` 的可选 `offset` 传固定间距，
  不要把上方检索条的高度量进吸顶偏移。
- 区块：`section` + `.md-panel`（自带 24px 内距）或 `.md-panel-flush`（内距交给页面，用于旧页面换装）。

### 动态背景（静默频段）

现代风全站共用的固定底纹层，挂在 App 外壳、`#route-content` 之外（不随换页重建，也不跟路由入场动画）。
画面表达「无线电从地面通到全球与太空」：**静态层**是上方稀疏星点（纯 CSS 径向渐变）、底部一条超大半径
1px 地球地平线（两道内圈纬线 + 两条 `.md-live-meridian` 经线椭圆）与导航下方留白带里一条无数字的均分
波段标尺（`.md-live-bg::before` 长短刻线 + 基线，只画刻度不写频率，避免被当成可读数据或控件；
放在页首留白是因为地平线在内容密集页面会被卡片遮住）；
**全屏极光（`body::before`）与噪点同样保持静态**——大面积逐帧合成最费电；
动态只做「细线与小环」：地平线上方三条电离层弧线（椭圆上沿，缓慢水平往复；三条弧上各有一段 64px 短亮迹
（2px 亮头 + 8px 辉光）沿弧滑行，12 / 15 / 18s 错峰；三条弧的顶心各挂一颗 4px 弧顶反射节点
`.md-live-trace::after`，常态留 `.22` 淡点、与亮迹同周期在亮迹经过弧顶（动画 50%）时亮到 `.95`）、
两条绕地轨道卫星（210s 圆轨带 30px 渐隐拖尾；90s 椭圆反向轨，倾斜 -18°）、
一条 SDR 瀑布扫描微光、两圈错相的信标脉冲（每约 28s 一轮，从地平线上某点向上扩散）、
地平线上一圈与地球同心的蓝紫大气辉光（`.md-live-greyline` 灰线 / 晨昏带，圆环半径 100u、只露出地平线上方一小段；
其上再叠一段更亮的软斑沿地平线 420s 极慢左右平移、整圈 420s 极慢明暗呼吸，只走 `transform` / `opacity`，
表达昼夜交界的 greyline 传播；仅完整档；嵌套在 `.md-live-earth` 内，有效不透明度被父级 opacity 再乘一次
（暗 .82 / 浅 .72）：.55–.95 实际约 .45–.78（暗）/ .40–.68（浅），设计板同构）、
三颗呼吸星点（9 / 13 / 17s 错峰明暗，与星空锚点重合）、信标圆心处的地面台站光点与其上的 CQ 电报灯
（`.md-live-station::before` 按 `CQ` = `-.-. --.-` 点划节奏每 20s 闪一轮，前 45% 发报、后 55% 静默）、
右上留白处同频闪烁的高空 CQ 信标灯（`.md-live-beacon`，让内容密集页面首屏也能读到「在发报」）、
沿地平线缓移的 180px 台站微光、沿波段标尺左右缓移的 1px 调谐游标（`.md-live-bg::after`，240s 一个来回）、
一条约 55s 才划过一次（单次约 2s）的 1px 偶发流星。
**换页联动**：非首屏且不在首页的换页时路由过渡（`RouteTransition`）挂 `html[data-live-bg-burst]`，`.md-live-burst` 从台站锚点向上放两圈错相的
**一次性**半圆波（约 1.1s，取 `--md-dur-scan` 的两倍；第二圈延迟 `--md-dur-live-burst-gap`），与常驻循环区分；首屏不触发（交给整页入场），
首页路由也不写（首页收起换页脉冲），静默 / 做题页 / 减少动效不播（浅色照常播）。
只动 `transform` / `opacity` / `translate`（椭圆第二轨道的卫星点与弧线亮迹用 `offset-path` + `offset-distance`，
由 `@supports (offset-path: ellipse(1px 1px at 50% 50%))` 门控，不支持时这两项与弧顶反射节点不画），
不写 `filter: blur` / `backdrop-filter`、不用图片资源；颜色只取 `--md-blue` / `--md-violet`，
**不用橙**（橙是行动色）；卡片保持不透明，动效只在页面留白、页头上下与章节缝隙里透出。
首页首屏 `.md-hero-band.md-home-hero` 不铺实心底（`01-base.css`）；但首屏自带可交互传播模拟（电离层弧线 / 轨道环 / 信标脉冲），
站点动态背景在首页由 `html[data-live-bg-quiet="home"]` 收起与示意同构的 `.md-live-trace` / `.md-live-orbit` / `.md-live-sweep` /
`.md-live-ping` / `.md-live-station` / `.md-live-beacon` / `.md-live-greyline` / `.md-live-meteor` / `.md-live-burst` 与调谐游标（`.md-live-bg::after`），
只留星空、呼吸星点、地球地平线（含经线）与静态波段标尺；其它页面背景照常全开。

- **落点**：`kit_modern/live_bg.rs`（`LiveBackground`：渲染装饰层（含地球内两条经线）+ 采集环境写属性 + 首页收起属性 + `arm_burst` / `fire_burst` 写换页脉冲）、
  `style/modern/kit/105-live-bg.css`（层与档位样式）、`ham_web_core::live_bg`（档位解析纯逻辑 + 单测）、
  `motion.rs`（`RouteTransition` 在非首屏换页时与整页入场共用一次强制回流写换页脉冲）、
  `kit_modern/page_mode.rs`（做题页路由清单 `is_quiz_route`：换页脉冲在这些路由上不写）、
  `kit_modern/settings.rs`（设置抽屉「外观」模块的「动态背景」一行：自动 / 完整 / 静默）。
- **属性**：实际档位写 `<html data-live-bg="full|lite|static">`，CSS 只认它；页面不可见时挂 `data-live-bg-paused` 暂停全部循环
  （含第二轨道点、弧线亮迹与弧顶反射节点、灰线晨昏带、台站 CQ 电报灯、调谐游标的伪元素动画）。
  换页时写 `data-live-bg-burst`（`arm_burst` 先摘属性，与整页入场共用同一次强制回流后再由 `fire_burst` 挂回；CSS 动画播完自然停在透明态，不用定时器清理）；
  静默档、首页与做题页路由不写换页脉冲（进这些页面时顺手清掉上一页残留的属性）；首页另写 `data-live-bg-quiet="home"`
  （离开首页摘掉，不改写档位属性）；四个属性都由 `LiveBackground` 在卸载（切回像素风）时摘掉。
  没有 rAF、没有定时器。做题页（`body[data-page-mode]` 为 practice / exam / quiz）与打印由 CSS 直接隐藏层（不改写档位属性），
  系统减少动态效果同样不画。`navigator.connection` 的 `change` 会重算省流 / 慢网档位。
- **档位**（`auto` 偏好，缺省）：

| 档位 | 条件 | 画面 |
|---|---|---|
| 完整 `full` | 桌面且非手持、插电 / 无电池信息、未省流、非慢网 | 静层（星空 + 呼吸星点 + 地球地平线含经线 + 波段标尺 + 台站光点）+ 3 条电离层弧线 + 三条弧亮迹与弧顶反射节点 + 圆轨与椭圆第二轨道卫星 + 瀑布扫描 + 两圈脉冲 + 灰线晨昏带 + 台站微光、CQ 电报灯与高空信标灯 + 调谐游标 + 偶发流星 + 换页一次性脉冲 |
| 轻动 `lite` | 移动 / 平板（`(hover: none) and (pointer: coarse)` 或 `<768`），或电池供电但电量 >20% | 静层（星空 + 呼吸星点 + 地球地平线含经线 + 波段标尺 + 台站光点）+ 台站 CQ 电报灯与高空信标灯 + 2 条弧线（更慢、更淡，带亮迹）+ 换页一次性脉冲，无轨道 / 扫描 / 脉冲 / 台站微光 / 调谐游标 / 反射节点 / 灰线晨昏带 / 流星 |
| 静默 `static` | 偏好关闭、系统减少动效、站内动效降级、省流（`saveData`）、慢网（3g 及以下）、电池 ≤20% 且未充电 | 整层不画（`display: none`，与没有动态背景时一致） |

- **优先级**：关闭 / 系统减弱动效 / 站内动效降级 / 省流 / 慢网始终静默，用户选「完整」也不能覆盖；
  「完整」可覆盖自动档对移动端与电池供电（含低电量）的降档。电池状态用 `navigator.getBattery()` 渐进增强（Chromium 有；
  Safari / Firefox 读不到就按设备默认档）。**浅色模式**隐藏静态星空底点，其余动态层（呼吸星点、弧线含亮迹、
  弧顶反射节点、两条轨道、扫描、脉冲、灰线晨昏带、台站光点与微光、CQ 电报灯、高空信标灯、调谐游标、流星、换页脉冲）全部保留：
  经线与波段标尺改用更实的蓝 / 紫墨色（经线 20–24%、标尺 38–54%、游标 72%），其余细线和小点改用更实的
  蓝 / 紫墨色（弧线 32–46%、轨道 40–44%、扫描 / 脉冲 / 换页脉冲 68%、电报灯 78%、反射节点 60–68%）补足亮底对比，
  去掉大面积辉光与地球柔光，只画 1px 线与 2–8px 小点；浅色 `lite` 档同样保留前两条弧线与亮迹。
- **偏好**：`ui:liveBg`（`auto` / `full` / `off`，默认 `auto`；设置里显示「自动 / 完整 / 静默」），设备专属、不同步（见 `docs/reference/storage.md`）。
- **设计板同步**：S9 画布用同一套层与三档（`.s9-live-bg`）：`html[data-live-bg="full|lite|static"]` 是生效档位，
  `html[data-live-bg-pref="auto|full|off"]` 是设置抽屉偏好；`S9.liveBgTier()` 按视口预览宽度 `<768`（桌面/嵌入预览）、
  做题板（`practice` / `exam` / `pg_battle` / `pg_daily_challenge` 静默）、`prefers-reduced-motion` 与动效降级解析。
  新增的地球经线、页首波段标尺与调谐游标、灰线晨昏带、台站 CQ 电报灯与高空 CQ 信标灯、弧顶反射节点（连同呼吸星点、卫星拖尾、椭圆第二轨道、
  弧线亮迹、台站光点与微光、偶发流星与换页一次性脉冲：`S9.burstLiveBg()` 在 `S9.setBoard` 真正切板时挂
  `html[data-live-bg-burst]`，首屏与首页不播）逐项同口径；home 板由 `S9.syncLiveBg()` 写 `html[data-live-bg-quiet="home"]`
  收起与传播模拟同构的层与调谐游标，只留星空、呼吸星点、地球地平线（含经线）与静态波段标尺；
  椭圆点、弧线亮迹与反射节点同样走 `offset-path` 门控；`lite` 留静层（星空 + 呼吸星点 + 地球地平线含经线 +
  波段标尺 + 台站光点）+ CQ 电报灯与前两条弧线（180s、更淡，带亮迹）、无轨道 / 扫描 / 脉冲 / 台站微光 / 调谐游标 / 反射节点 / 灰线晨昏带 / 流星，
  `static` 整层不画；浅色隐藏静态星空底点，其余动态层提亮墨线保留；打印与减少动效静默。
  设置抽屉「动态背景」仍是自动 / 完整 / 静默三档；动效时长两份同名 token（`tokens.css` 与生成的 `s9-embed-base.css`）取值一致
  （新增 `--dur-live-cw` / `--dur-live-ruler` / `--dur-live-greyline` / `--dur-live-twinkle-a/b/c` / `--dur-live-ground` / `--dur-live-meteor` / `--dur-live-orbit-b` / `--dur-live-signal-a` / `--dur-live-signal-b` / `--dur-live-signal-c` / `--dur-live-burst-gap`（产品同名 `--md-dur-live-burst-gap`），
  换页脉冲取 `--dur-scan` 的两倍；产品侧常驻氛围循环的 20s / 240s / 420s 与既有 12–210s 一样写在本层 CSS 里）。

### 页头右栏与窄屏示意

页头右栏（`md-*-head-side` / `md-page-head-actions` 里的监看、图例、索引、读数卡）窄屏怎么排只有这一套规则，新增仪器页 / 重构设计板都按它做：

1. **【必须】`<1024` 铺满整宽**：页头转纵排后，右栏卡片落到页头下方并与其余内容同宽 —— 外层 `width: 100%`（flex 栏 `flex: 1 1 100%`、`align-items: stretch`，grid 项 `justify-self: stretch`），卡片自身 `width: 100%` / `width: auto` 随栏拉伸；**不要保留桌面定宽**（`flex: 0 1 320px`、`width: 330px` 等）或 `max-width` / 居中限宽。`<720` / `<480` 按设计需要可以整块收起（`display: none`），但不缩成一张窄卡。普通卡片类（占比条、计数格、列表、读数排）直接随宽度重排，**宽度增加时高度不跟着等比变高**。全宽卡片 / 面板里的图例行（`md-*-legend`）也随容器铺满：2–3 项改用等宽网格（`grid-template-columns: repeat(N, minmax(0, 1fr))`，窄屏按需改单列）或同行两端分布（`justify-content: space-between`），不按内容宽度聚在左侧；含 SVG 示意的卡片按第 2 条比例规则处理，不为了铺满拉伸图形（极光椭圆仪在 720–1023 改左图右文两栏，FT8 时隙盘 `<1024` 图例横排、`<720` 盘居中在上图例整行占满）。
2. **【必须】固定 `viewBox` 的示意图 / 监看 SVG 按容器宽度重绘，不放大、不拉伸**：页头右栏与卡片内的 SVG 分三类，共同的红线是**不许 `preserveAspectRatio="none"` 横向拉伸**（圆压成椭圆、字压扁、月球 / 卫星 / 条形变形），窄屏也只有同一条合法结果 —— 宽度铺满且高度不超过原紧凑上限：
   - **整幅示意图**（CSS `width: 100%; height: auto`，如过境窗、接收屏）：不许 `width: 100%; height: auto` 等比放大（卡片被同步拉高，设计板「窄屏不能变高」的红线），也不许固定 `viewBox` 配 `preserveAspectRatio="none"`（或只改 CSS 宽高比）横向拉伸。
   - **固定高度监看小图**（CSS `width: 100%` + 写死紧凑高度，如采样迹线、载波波形、星座、双通道监看、I/Q 曲线）：不许让 `viewBox` 停在原宽、图形按高度缩放后缩在拉长的盒子中间（SVG 元素被拉宽而图形不随宽度展开）。高度锁在该紧凑高度，`viewBox` 宽度按 `显示宽度 × viewHeight / 紧凑高度` 重算，再按新坐标系横向重排全部路径 / 节点（波形、坐标轴、竖线与点位按 x 缩放，字号、描边宽度、圆半径保持原单位不缩放）。
   - **页内示意小图**（CSS `width: 100%` + 写死高度或随断点改高 / 铺满容器，如特殊传播路径剖面、滤波器响应、接收链迹线、FM 效应、AFSK / G3RUH 波形、统计卡火花线、瀑布频谱）：同样删掉 `preserveAspectRatio="none"`；`viewBox` 高度保持设计高度，宽度按元素**实际盒子**的宽高比换算（`viewHeight × 显示宽度 / 显示高度`，CSS 高度随断点变化或容器铺满时不能用固定 `maxH` 近似），让默认 `xMidYMid meet` 两轴缩放一致。路径 / 曲线 / 波形按 x 重排，月牙、卫星、圆点、相关峰三角、条形等正形图元保持原尺寸与比例，只随锚点平移或按可读间距分布。
   - **固定比例小图**（内容是图标 / 符号 / 插图 / 地图，`width: 100%` + 固定高度或容器 `aspect-ratio` 与 viewBox 比例不同，直接铺满会拉变形）：不做几何重绘，把 SVG 元素盒锁到 `viewBox` 自身比例 —— `width: 100%; max-width: 设计高度 × 宽高比; height: auto; margin-inline: auto`（或 `width: auto` + 固定高度），在容器内按设计尺寸居中、窄屏等比缩小；地图保留容器 `aspect-ratio` 并靠 `xMidYMid meet` 等比居中。盒宽不再与 viewBox 比例脱节，图形本身不拉伸。
   **做法**：按当前显示尺寸重算 `viewBox` 宽度（页头整幅图 / 监看小图走 `redraw_view_width(display_width, base_width, view_height, max_height)`：显示高度不超过 `max_height`，宽度未超过原始比例时保持原 `viewBox` 宽度；页内重绘小图走 `fit_svg_geometry(base_width, base_height, display_width, display_height, markup)`：`box_view_width` 换算宽度后把标记横坐标统一乘系数，圆半径 / 文字字号 / 描边宽度与 y 不变；专用形状（月牙 / 卫星 / 条形 / 圆点）走各自 `*_geometry`），再按新坐标系重排网格、曲线、节点、标签与窗口条；文字字号、描边宽度、圆半径保持原 `viewBox` 单位不缩放，相对路径按 x 缩放 / 仿射系数改写（`affine_path_x` / `scale_path_x` / `scale_points_x`；页内小图与固定高度小图共用这套规则）。
3. **【必须】实现只有两处落点**：
   - 纯几何放 `crates/core/src/page_head_svg.rs`（无浏览器依赖、带单测：锁定自然宽度几何、重绘后的高度上限与比例；整幅示意图参考 `weather_pass_geometry` / `sstv_screen_geometry`，固定高度监看小图参考 `dsp_monitor_geometry` / `dcm_monitor_geometry` / `rtty_monitor_geometry` / `sdr_iq_geometry`，页内重绘小图参考 `fit_svg_geometry` 与 `sp_trace_geometry` / `dsp_filter_geometry` / `dsp_stage_geometry` / `fm_glyph_geometry` / `packet_bell_geometry` / `packet_direct_geometry` / `stat_spark_geometry`；路径与点串统一走 `affine_path_x` / `scale_path_x` / `scale_points_x`）；
   - DOM 侧用 `kit_modern::use_box_width`（`crates/app/src/kit_modern/live_width.rs`）观察外层容器 `clientWidth`（整幅示意图），固定高度监看小图用同文件的 `kit_modern::use_svg_width` 直接观察 SVG 本身、页内重绘小图用 `kit_modern::use_svg_size` 观察 SVG 自身的 `getBoundingClientRect()` 宽高（包装元素的内距 / 网格列宽不等于 SVG 宽度，量自身最准；亚像素保留小数；高度随断点变化时宽高任一变化都重算）：`ResizeObserver` 为主、不支持时退回 `window` resize，`on_cleanup` 断开；**只在尺寸变化超过 0.25px 时写信号，宽高用 `batch` 同帧写入**，避免 SVG 高度变化触发观察器回环与两轮重绘。组件把 `viewBox`、`d`、坐标 / 尺寸绑定到几何闭包，几何用 `Memo` 缓存只在宽度 / 高度变化时重算一次；页内重绘小图可直接复用 `kit_modern::ResponsiveGlyph`（`class` + 基础 `viewBox` 宽高 + 原始内部标记，内部 `Memo` 缓存一次 `fit_svg_geometry` 结果再分别绑定 `viewBox` 与 `inner_html`）；CSS 保持 `width: 100%`（整幅图 `height: auto`，固定高度小图与页内小图保留原 CSS 高度）；页面组件里不自己写 `ResizeObserver` 或按视口断点写死图形尺寸，也不再用 `preserveAspectRatio="none"`。
4. **【必须】设计板与产品同一口径**：设计板由 `docs/design/responsive-svg.js` 的 `HAM_RESPONSIVE_SVG.mount(root)` 在 S9 / Pixel Press 渲染后挂载；新增页头示意 / 监看 SVG 要在 `specs` 表登记 `{ sel, vw, vh, maxH, draw }` 并提供按 `vw` 重画的 `draw(vw)`（固定高度监看小图的 `maxH` 就是 CSS 写死的紧凑高度）；页内重绘小图登记 `{ sel, vw, vh, fit: 'box', draw }`（`vh` 可给函数按元素取，如 `.s9-scope` 读父级 `data-scope-h`；`draw(vw, original, el)` 只从缓存的原始标记重绘，通用波形 / 图表用 `scaleX(vw, { keepArcs: true })`，`redraw` 会移除元素的 `preserveAspectRatio` 属性，所以 S9 与内嵌 S9 快照的 Pixel Press 页面共用同一份 `specs`，不必改页面 SVG 标记）；固定比例小图在 S9 `page-specific.css` 与产品 `kit/*.css` 同步锁盒（改 S9 样式后跑 `press.mjs build`）。落地到产品时同一套几何移植到 core（见 §3 第 3 条）并写单测；当前已登记的选择器、固定比例类与高度上限见 [`docs/design/modern/s9-console-design-spec.md` §3.8](../design/modern/s9-console-design-spec.md)。
5. **【必须】验收要覆盖宽度 × 高度两个维度**：单测锁定几何；页面 e2e 在多档宽度断言 ① 卡片宽度 == 页头操作区 / 右栏宽度；② `viewBox` 宽度随容器宽度增大（桌面保持自然几何或原 `viewBox`）；③ SVG 渲染高度 ≤ 原紧凑上限（如过境窗 165px、SSTV 167px、采样迹线 22px）；④ 无横向溢出与横向拉伸（`getScreenCTM()` 的横纵缩放一致），页内小图再断言 `preserveAspectRatio` 属性为 `null`、`viewBox` 宽高比跟随盒子、月牙等正形图元 `getBBox()` 跨宽度不变；固定比例小图断言 `viewBox` 宽高比 == 元素盒宽高比且 `getScreenCTM()` 横纵缩放一致。参考 `e2e/tests/weather_sat_modern.spec.ts`、`sstv_modern.spec.ts` 与 `responsiveness.spec.ts` 的「现代风页头监看小图」「现代风页内示意小图」用例，以及 `dsp_modern.spec.ts` / `modulation_modern.spec.ts` / `packet_modern.spec.ts` / `special_prop_modern.spec.ts` / `propagation_modern.spec.ts`。改过横向排版再按 `docs/engineering/testing.md` 跑 `mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts`（两套皮肤各一档）。**不要只看桌面截图或只断言不溢出**——等比拉高与拉伸变形都不会引起横向溢出。

#### 已落地的页头示意 / 监看 SVG（后续重构参考）

| 页面 | 产品 SVG 选择器 | 原 `viewBox` | 紧凑高度上限 | core 几何 | 设计板登记 |
| --- | --- | --- | --- | --- | --- |
| 气象卫星接收 | `.md-ws-pass-svg` | 280 × 156 | 165（`height: auto` 封顶） | `weather_pass_geometry` | `.s9-ws-pass-svg` |
| SSTV | `.md-sv-screen-svg` | 240 × 135 | 167（`height: auto` 封顶） | `sstv_screen_geometry` | `.s9-sv-screen-svg` |
| 数字信号处理基础 | `.md-dsp-trace` | 132 × 36 | 22（固定高度） | `dsp_monitor_geometry` | `.s9-dsp-trace` |
| 调制理论 | `.md-mdt-monitor .md-mdt-wave` | 132 × 40 | 18（固定高度） | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-mdt-param-wave .s9-mdt-wave` |
| 数字通信原理 | `.md-dcm-const`（`.md-dcm-consts`） | 72 × 48 | 38（固定高度） | `fit_svg_geometry` + `ResponsiveGlyph`（基底点阵 `dcm_monitor_geometry`） | `.s9-dcm-consts .s9-dcm-const` |
| RTTY / PSK31 | `.md-rt-monitor-trace svg` | 120 × 28 | 26（固定高度） | `rtty_monitor_geometry` | `.s9-rt-monitor-trace svg` |
| SDR 软件定义无线电 | `.md-sdr-iq-svg` | 132 × 32 | 26（固定高度） | `sdr_iq_geometry` | `.s9-sdr-iq-svg` |
| 传播预测 | `.md-muf-gate-svg` | 340 × 150 | 144（`height: auto` 封顶） | `muf_gate_geometry` | `.s9-muf-gate-svg` |
| WSPR 弱信号传播报告 | `.md-wp-globe-svg` | 340 × 150 | 150（`height: auto` 封顶） | `wp_globe_geometry` | `.s9-wp-globe-svg` |
| 天线阵列与相控阵 | `.md-aa-aperture-svg` | 380 × 250 | 262（`height: auto` 封顶） | `aa_aperture_geometry` | `.s9-aa-aperture-art > svg` |
| 天线极化 | `.md-pol-wave-svg` | 320 × 180 | 180（`height: auto` 封顶） | `pol_wavefront_geometry` | `.s9-pol-scope-svg` |
| 天线匹配与馈线 | `.md-fl-gauge-svg` | 320 × 150 | 150（`height: auto` 封顶） | `fl_gauge_geometry` | `.s9-fl-gauge-svg` |
| 巴伦与不平衡变压器 | `.md-bn-figure-svg` | 320 × 150 | 150（`height: auto` 封顶） | `bn_figure_geometry` | `.s9-bn-figure-svg` |
| 天线架设 | `.md-ai-figure-svg` | 320 × 172（`viewBox` 起点 y = 24） | 174（`height: auto` 封顶） | `ai_figure_geometry` | `.s9-ai-svg` |
| 天线农场规划 | `.md-af-figure-svg` | 320 × 250 | 268（`height: auto` 封顶） | `af_figure_geometry` | `.s9-af-svg` |
| 天线调试 | `.md-at-sweep-svg` | 360 × 240 | 228（`height: auto` 封顶） | `at_scope_geometry` | `.s9-at-scope-svg` |
| NVIS 近垂直入射天波 | `.md-nvis-disc-svg` | 300 × 176 | 160（`height: auto` 封顶） | `nvis_disc_geometry` | `.s9-nvis-disc-svg` |
| 线材与连接器 | `.md-cn-xs-svg` | 340 × 150 | 150（`height: auto` 封顶） | `cn_cross_geometry` | `.s9-cn-xs-svg` |
| 天线分析仪与史密斯圆图 | `.md-anz-plate-svg` | 220 × 200 | 200（`height: auto` 封顶） | `anz_mini_geometry` | `.s9-anz-plate-body .s9-anz-chart-svg` |
| VNA 矢量网络分析仪 | `.md-vna-bench-svg` | 320 × 156 | 165（`height: auto` 封顶） | `vna_bench_geometry` | `.s9-vna-bench-svg` |
| VNA 矢量网络分析仪 | `.md-vna-screen-svg` | 440 × 250 | 300（`height: auto` 封顶） | `vna_screen_geometry` | `.s9-vna-screen-svg` |
| 测量实验室 | `.md-mlab-bench-svg` | 360 × 188 | 187（`height: auto` 封顶） | `mlab_bench_geometry` | `.s9-mlab-bench-svg` |
| 微波通信 | `.md-mw-link-svg` | 320 × 150 | 159（`height: auto` 封顶） | `mw_link_geometry` | `.s9-mw-link-svg` |
| 微波通信 | `.md-mw-dish-svg` | 420 × 300 | 300（`height: auto` 封顶） | `mw_dish_geometry` | `.s9-mw-dish-svg` |
| 车载 / 移动电台 | `.md-mob-car` | 380 × 210 | 201（`height: auto` 封顶） | `mob_map_geometry` | `.s9-mob-car` |
| 户外便携操作 | `.md-por-scene` | 380 × 240 | 229（`height: auto` 封顶） | `por_map_geometry` | `.s9-por-scene` |
| 卫星通联操作 | `.md-so-pass-svg` | 320 × 164 | 176（`height: auto` 封顶） | `so_pass_geometry` | `.s9-so-pass-svg` |

天线补充专题的面板内示意图也按同一口径重绘：`.md-atp-trap-svg`（原 320 × 150，显示高度封顶 150px，`atp_trap_geometry`）与 `.md-atp-wedge-svg`（原 460 × 270，封顶 270px，`atp_wedge_geometry`），都走 `use_svg_width` 与 `width: 100%; height: auto`，宽屏横向展开、窄屏等比缩小。

通联实务的中继上下行示意 `.md-op-svg` 同口径：`op_duplex_geometry` + `use_svg_width`，原稿 320 × 190、显示高度封顶 203px，两端方框保持 84 × 76 原尺寸贴住两端，箭头、频差括号与居中标签随容器宽度展开；设计板登记 `.s9-op-svg`。
中继台建设与维护的台站剖面 `.md-rpb-figure-svg` 同口径（`fit_svg_geometry` + `use_svg_size`）：原稿 360 × 300，SVG 铺满剖面区（`width: 100%; height: 100%`；桌面固定 264px 高（约与中文五行等高）、`<1024` 高 245px、`<720` 高 220px），`viewBox` 高度保持 300、宽度按盒子宽高比换算（桌面 320px 列内 292 × 262 → `0 0 334.35 300`；1023px 整宽（剖面卡铺满父元素）917 × 243 → `0 0 1132.1 300`；390px → `0 0 401.83 300`；320px → `0 0 305.5 300`），标记按 x 系数展开、圆环半径（26 / 42 / 58）与字号 / 描边不变；覆盖标签右端锚定（原稿 `x="354"` + `text-anchor="end"`）避免 es `Cobertura` 越界；图内文字在 `Memo` 中调 `t()`，原地切语言同步重绘；图内字号保持 14 / 11 viewBox 单位随图缩放（桌面约 12.2px、720–1023 约 11.3px、≤720 约 10.2px，与其它页图表文字同口径，不进 HTML 的 ≥12px 断言）；设计板登记 `.s9-rpb-figure-svg`（`fit: 'box'`，`scaleX(360, { keepArcs: true })`）。

其余设计板已在 `responsive-svg.js` 登记的页头 SVG（见 `s9-console-design-spec.md` §3.8）对应的产品页尚未重构；后续重构这些页面时按上表同一路径落地（core 几何 + 单测、`use_box_width` / `use_svg_width`、页面 e2e 的多档 `viewBox` 与高度断言），设计新页头 SVG 时也要按本节两类口径设计，并在设计板 `specs` 与产品 core 同时登记。

#### 已落地的页内重绘示意小图（产品 + 设计板）

| 页面 | 产品 SVG 选择器 | 原 `viewBox` | CSS 高度 | core 几何 | 设计板登记 |
| --- | --- | --- | --- | --- | --- |
| 特殊传播方式 | `.md-sp-trace-svg` | 420 × 120 | 112 / 96 / 84（随断点） | `sp_trace_geometry` | `.s9-sp-trace-svg` |
| 流星散射 | `.md-ms-trace-svg` | 340 × 138 | 112 / 104（随断点，`<720` 收起为三段尺） | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-ms-trace-svg` |
| 数字信号处理基础 | `.md-dsp-filter-glyph` | 120 × 44 | 54 | `dsp_filter_geometry` | `.s9-dsp-filter-glyph` |
| 数字信号处理基础 | `.md-dsp-stage-trace` | 132 × 44 | 40 | `dsp_stage_geometry` | `.s9-dsp-stage-trace` |
| 数字信号处理基础 | `.md-dsp-window-shape` | 100 × 30 | 26 | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-dsp-window-shape` |
| 调制理论 | `.md-mdt-fm-glyph` | 132 × 46 | 112 / 76（随断点） | `fm_glyph_geometry` | `.s9-mdt-fm-glyph` |
| 调制理论 | `.md-mdt-wave`（页头监看 + 方式行） | 132 × 40 | 18 / 40 / 32 | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-mdt-param-wave .s9-mdt-wave`、`.s9-mdt-wave` |
| 数字通信原理 | `.md-dcm-const`（页头监看 + 方式行） | 72 × 48 | 38 / 48 / 40 | `fit_svg_geometry` + `ResponsiveGlyph`（基底 `dcm_monitor_geometry`） | `.s9-dcm-consts .s9-dcm-const`、`.s9-dcm-const` |
| 数字通信原理 | `.md-dcm-wave` | 72 × 48 | 48 / 40 | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-dcm-wave` |
| 数字通信原理 | `.md-dcm-fig` | 120 × 56 | 容器高度（`height: 100%`） | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-dcm-fig` |
| Packet Radio 分组无线电 | `.md-pkt-afsk-wave` | 300 × 18 | 18 | `packet_bell_geometry` | `.s9-pkt-scope-wave` |
| Packet Radio 分组无线电 | `.md-pkt-direct-wave` | 300 × 34 | 32 | `packet_direct_geometry` | `.s9-pkt-direct-wave` |
| Packet Radio 分组无线电 | `.md-pkt-glyph` | 260 × 60 | 52 | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-pkt-glyph` |
| 传播与电离层 | `.md-pr-glyph` | 220 × 96 | 78 / 56 / auto（随断点） | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-prop-glyph` |
| 模拟模式 | `.md-am-compare-glyph` | 96 × 44 | 44 / 36 | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-am-compare-glyph` |
| EME 月面反射 | `.md-eme-link-svg` | 340 × 152 | 146 / 132（`<1024`，`<720` 收起为三段尺） | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-eme-link-svg` |
| EME 月面反射 | `.md-eme-profile-svg` | 1000 × 132 | 132 | `fit_svg_geometry` + `ResponsiveGlyph`（基底 `eme_plan::profile_shape`） | `.s9-eme-profile-svg` |
| 传播预测 | `.md-muf-curve-svg` | 1000 × 132 | 132 | `muf_curve_geometry` + `MufCurveGeometry::marker`（查看时刻只更新虚线） | `.s9-muf-curve-svg` |
| 统计卡（进度 / 浏览 / 收藏 / 日志共用） | `.md-stat-card-spark` | 120 × 18 | 18 | `stat_spark_geometry` | `.s9-stat-spark` |
| 天线分析仪与史密斯圆图 | `.md-anz-fig`（仪器卡 + 要点行） | 120 × 72 | 72（固定高度） | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-anz-fig` |
| 天线分析仪与史密斯圆图 | `.md-anz-chart-svg` | 360 × 320 | `max-width: 517px` + `height: auto` | `fit_svg_geometry` + `ResponsiveGlyph`（`role="img"`） | `.s9-anz-chart-svg` |
| 天线分析仪与史密斯圆图 | `.md-anz-sweep-svg` | 360 × 220 | `height: auto` | `fit_svg_geometry` + `ResponsiveGlyph`（`role="img"`） | `.s9-anz-sweep-svg` |
| 滤波器与双工器 | `.md-flt-curve`（页头矩阵迷你版 + 器件卡） | 220 × 96 | 矩阵迷你固定 44px；器件卡 `height: auto` | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-flt-curve--mini` |
| 测量实验室 | `.md-mlab-chart-svg`（掩盖曲线屏） | 560 × 312 | `height: auto` | `fit_svg_geometry` + `use_svg_size`（`role="img"`） | `.s9-mlab-chart-svg` |
| 接收机关键指标 | `.md-rcv-fig`（指标牌六张关系小图） | 220 × 88 | `height: auto`（`max-height: 100px`；`<720` 外框限宽 420px） | `fit_svg_geometry` + `ResponsiveGlyph` | `.s9-rcv-fig` |
| 卫星通联操作 | `.md-so-mirror-svg`（倒置镜像条） | 760 × 210 | 210 / 190 / 170 / 140（随断点） | `so_mirror_geometry` + `use_svg_size`（`role="img"`） | `.s9-so-mirror-svg` |
| 卫星通联操作 | `.md-so-dop-svg`（多普勒方向屏） | 420 × 228 | 220 / 200 / 190（随断点） | `so_doppler_geometry` + `use_svg_size`（`role="img"`） | `.s9-so-dop-svg` |
| 中继台建设与维护 | `.md-rpb-figure-svg`（面板内台站剖面，铺满剖面区） | 360 × 300 | 264 / 245 / 220（随断点） | `fit_svg_geometry` + `use_svg_size`（`role="img"` 在外层） | `.s9-rpb-figure-svg` |
| 无线电测向 ARDF | `.md-ardf-plot-svg`（交汇几何示意） | 320 × 220 | 300 / 200（`<720`，固定高度；宽度铺满父容器） | `df_plot_for_width` + `use_svg_size`（`role="img"`；`viewBox` 高恒 220、宽按盒子宽高比重算，测向点 / 交点 / 椭圆等比展开） | 设计板静态样本 `.s9-ardf-plot-svg` 未重绘（见[落地记录](../design/modern/s9-ardf-page-redesign.md#landing) §10.3） |

设计板另有页内重绘小图登记但产品页尚未重构（设计板 `s9-console-design-spec.md` §3.8 共登记 29 项，已落地项见上表）：短波收听 `.s9-swl-scope-wave`、SDR 瀑布 `.s9-swf-spec-svg` / `.s9-swf-mini-svg`、各解码页监听波形、路径 / 图表类 `.s9-sl-sun-svg` / `.s9-nvis-disc-svg` / `.s9-wf-chart-svg` 等；`.s9-scope[data-scope] > svg`（示波波形卡）在 S9 由 `S9.fitScopes` 重采样，Pixel Press 由 `responsive-svg.js` 同一份 `fit: 'box'` 规格按容器尺寸重采样。页内重绘小图都走 `use_svg_size` + `box_view_width` / `fit_svg_geometry`，宽高任一变化都重算。

#### 固定比例小图（盒宽锁定 + 居中，不做几何重绘）

| 页面 | 产品 SVG 选择器 | 原 `viewBox` | 锁盒方式 | 设计板对应 |
| --- | --- | --- | --- | --- |
| 极光通信 | `.md-au-oval-svg` | 240 × 150 | 外层 flex 居中 + `max-width: calc(132px * 240 / 150)`；`height: auto; aspect-ratio: 240 / 150` | `.s9-au-oval-svg` |
| SDR 软件定义无线电 | `.md-sdr-glyph` | 88 × 44 | `max-width: 84px; height: auto; margin-inline: auto` | `.s9-sdr-glyph` |
| APRS | `.md-apr-use-glyph` | 96 × 56 | `max-width: 99.4px`（窄屏 89.1px）；`height: auto` | `.s9-apr-use-glyph` |
| Packet Radio 分组无线电 | `.md-pkt-app-glyph` | 96 × 56 | `max-width: 85.7px; height: auto; margin-inline: auto` | `.s9-pkt-app-glyph` |
| LoRa / Meshtastic | `.md-lor-glyph-svg` | 80 × 48 | 外层 `flex` 居中 + `height: auto` | `.s9-lor-glyph-svg` |
| 天线型式 | 现代风卡片 `.md-an-svg > svg`（96×64 屏框，`<480` 84×58；像素风旧版卡片 `svg` 仍为 `max-w-28`） | 100 × 60 | 锁盒居中 + `width: 100%; height: auto` | `.s9-an-svg > svg` |
| 天线阵列与相控阵 | `.md-aa-art > svg`（概念 / 排布 / 波束 / 馈电 / 移相） | 120×76 / 140×86 / 120×76 / 220×90 / 220×96 | `width: 100%; height: auto; margin-inline: auto`，按[设计规格 §3.8](../design/modern/s9-console-design-spec.md) 限宽 | `.s9-aa-art > svg` |
| 天线极化 | `.md-pol-align-svg`（正交对表示意） | 260 × 140 | 外层 flex 居中 + `width: 100%; max-width: 260px; height: auto` | `.s9-pol-align-svg` |
| 天线理论 | `.md-ath-inst-svg`（四台仪器：距离轴 / 谐振峰 / 噪声温度条 / 单元间距） | 300 × 132 | 外层 flex 居中 + `width: 100%; max-width: 300px; height: auto` | `.s9-ath-inst-svg` |
| 天线建模软件 | `.md-amt-sketch-svg`（三张几何草图）/ `.md-amt-hstate-svg`（架高三态小图） | 160 × 84 / 80 × 80 | 外层居中 + `width: 100%; max-width: 200px`（三态 `max-width: 64px`）+ `height: auto`，按 `viewBox` 锁盒等比缩放 | `.s9-amt-sketch-svg` / `.s9-amt-hstate-svg` |
| 电子电路基础 | `.md-el-sym`（符号墙与元件册） | 64 × 40 | `width: 100%; max-width: 44.8px`（元件册 57.6px）；`height: auto; margin-inline: auto`（按 `viewBox` 比例锁盒居中） | `.s9-el-sym` |
| 测量实验室 | `.md-mlab-standard-glyph svg`（SOLT 标准件字形，四枚） | 52 × 52 | 外层 flex 居中 52×52 盒 + svg `width: 100%; height: auto`（按 `viewBox` 比例锁盒） | `.s9-mlab-standard-glyph svg` |
| 测量仪表 | `.md-mtr-face-svg`（九张表面示意） | 160 × 96 | `width: 100%; max-width: 300px`（`<720` 限宽 320px）；`height: auto; margin-inline: auto`（按 `viewBox` 比例锁盒居中） | `.s9-mtr-face-svg` |
| 无线电测向 ARDF | `.md-ardf-dial-svg` / `.md-ardf-glyph-svg` / `.md-ardf-loop svg` | 260 × 212 / 92 × 56 / 64 × 56 | `width: 100%; max-width: 240px; height: auto` / `height: 56px`（`<900` 48px）`; width: auto` / `height: 28px`（`lg` 48px）`; width: auto`；按 `viewBox` 比例锁盒，`<1024` 方位盘横置 210px 栏 | `.s9-ardf-dial-svg` `.s9-ardf-glyph-svg` |
| 入门 / 解码会话标记（设计板登记，产品未重构） | — | 120×72 / 64×20–200×34 | 同上：`max-width` 或 `width: auto` + 固定高度；会话标记 `height: auto` + flex 居中 | `.s9-bgn-rig-svg` `.s9-*-session-mark svg` |

`ResponsiveGlyph` 的可选 `aria_label`（`TextValue`）给带读图说明的语义图用：传了渲染 `role="img"` + `aria-label`，不传保持 `aria-hidden="true"`（装饰图）。同一组件按盒子宽高比重绘，页内语义图（史密斯圆图、扫频示意）共用。

**未列入的例外**：地图（`.s9-kiss-map` / `.s9-kiss-map-svg` 等）保留容器 `aspect-ratio` 与 `xMidYMid meet` 等比居中，允许留白以保持投影不变形；KaTeX 公式 SVG 的 `xMinYMin slice` 由公式库决定；纯 UI 图标（`.s9-ico`、`md-*` 24×24 图标、像素图标）不属于图例，不登记 `specs`。

### 断点与固定层

**视口断点**：`480 / 640 / 720 / 900 / 1024` 五档，外加**外壳的两个**：768（底部 dock 与页内菜单按钮）与 360（顶栏品牌文字折叠）。`check-structure`
的「现代风断点」按这七个值做白名单（识别小数、`em` / `rem`、范围语法）。

| 档位 | 用途 |
|---|---|
| 360 | 窄屏顶栏：品牌**只留站标**（文字收进 `aria-label`），给右侧操作区腾出余量 |
| 480 | 手机横屏 / 极窄屏的最后一次降列 |
| 640 | 手机与平板的分界（`max-width` 的窄屏档一律写 **640**，不写 639） |
| 720 | 窄平板的排版档 |
| 768 | **只给外壳**：`<768` 显示底部 dock 与页内菜单按钮（悬浮按钮 + 抽屉）；`≥768` 顶栏有导航、按钮与抽屉一起退场、交给桌面侧栏；不用于别的排版 |
| 900 | 平板与桌面的分界（顶栏完整、bento / 模块三列） |
| 1024 | 桌面档；顶栏接收机读数条（S 表 / VFO 读数屏）从这一档起出现（1023 及以下收起）。设计板因侧栏占 260px 在 `≥1280px` 出现，产品没有 1280 档，映射见 [`board-shell.md`](../design/board-shell.md#2-导航口径) |

- **窄屏档写 640，不写 639**（899 / 767 同理）：两个相邻数字并存时，改一处漏一处，且 640px 宽会同时命中「窄屏」与 `min-width: 640` 两套规则。
- **窄屏档的上界一律写成范围语法 `(width < N)`**：`kit.css` 里所有「窄屏」档都是这个写法（`check-structure` 的
  「同值上下界重叠」守卫兜底）。它是**硬性要求**的浏览器特性（Chrome 104 / Firefox 102 / Safari 16.4），
  站点的支持下限（Chrome 111 / Firefox 113 / Safari 16.4）已经覆盖，见 §6.5。
- **互斥的两档要让边界只属于一边**：dock 与顶栏导航（`<768` / `≥768`）、页内菜单按钮与桌面侧栏（`<768` / `≥768`）、
  紧凑与完整导航（`[768, 900)` / `≥900`）
  用范围语法 `width < N`，不要写 `max-width: N`（含边界，N 本身会同时命中两边：768 是 iPad 竖屏宽度，
  会让顶栏与 dock 一起出现；900 写成 `max-width` 则恰好 900px 时紧凑与完整导航同时命中）。
  其余不互斥的版式档位沿用 `max-width`，1px 重叠无害。
- **同一组件只允许一套阈值**：网格分列只认视口断点，不要把同一组件的分列同时写进
  `@media` 与 `@container`（`.md-bento` 曾因此让 808px 变成「卡片三列、导航还是手机 dock」）。
  容器查询只用于面板内部重排。
- `.md-page` 声明了 `container-type: inline-size`。早期规范里它带 layout containment、会成为 `fixed` 后代的
  包含块，**但这一条后来从规范里去掉了**：2026-11-10 实测 Chromium 与 WebKit 下，`.md-page` 内的 `SimpleSelect`
  遮罩（`fixed inset-0`）在页面滚过 28 000 px 后仍盖满视口（`getBoundingClientRect` = 0, 0, 视口宽, 视口高）；
  Firefox 没跑到（本机起不来），未验证。**规则**：新增的 fixed 弹层 / 底栏一律走 `<Portal>` —— 不依赖各引擎对 containment 的实现细节。
  **既有的例外**：`ui::SimpleSelect` / `DatePicker` / `TimePicker` 的 `popover::overlay_class()` 遮罩沿用现状、
  暂不改成 `Portal`（Chromium / WebKit 实测盖满视口，不算缺陷，见 `ROADMAP.md`「刻意不做」）；
  Firefox 验证前这只是“已测内核无问题”，出现 Firefox 上遮罩只盖住页面容器的报告就改掉它们。
- **Portal 出来的表面不在 `.md-root` 里**（弹层 / 调谐台 / 抽屉 / dock / 气泡 / toast / 固定条都挂在 `body` 上）。新增这类表面要同步三处：
  ① 覆盖它们的规则**不能带 `.md-root` 限定**，否则整条落空（`legacy-utilities.css` 头部有同样的规矩）；
  ② 把它的根类加进 `kit.css` 的焦点环选择器列表，漏一个，键盘用户在那个表面里看到的仍是像素虚线环
  （规则里不要写 `border-radius`：`outline` 本来就跟随元素自身的圆角，写死 4px 会让 10px 的图标按钮一聚焦就变方）；
  ③ 加进 `docs/ui/motion.md` 里的减少动态名单。字体不用逐个声明：`legacy-utilities.css` 已对 `body` 钉死 `--md-font`。

**固定层（z-index 阶梯，取值在 `tokens.css` 的 `--md-z-*`）**：

| 层 | z-index | 出现条件 | 让位方式 |
|---|---|---|---|
| `.md-bar`（考试底栏） | 40（`--md-z-bar`） | 考试：所有宽度 | 页面 `padding-bottom` 叠 `env(safe-area-inset-bottom)`；带 `data-fixed-bottom` 让出窗口滚动条；走外壳毛玻璃材质（`--md-glass-chrome-*`） |
| `.md-dock`（`shell.mobile-tabs`，与顶栏 `shell.main-navigation` 区分） | 55（`--md-z-dock`） | `<768`，且**不在做题页**（练习 / 考试 / 对战 / 每日挑战，`data-page-mode` 为 `practice` / `exam` / `quiz`；闪卡 / 听题保留 dock） | `.md-root` 底部留白；带 `data-fixed-bottom` 让出窗口滚动条；走外壳毛玻璃材质（`--md-glass-chrome-*`，不支持毛玻璃或 `prefers-reduced-transparency: reduce` 时退回不透明 `--md-surface`） |
| `.md-drawer-fab` | 56（dock + 1） | `<768`，带分类 / 目录的页面 | 抬到 dock 之上 16px；开抽屉时被 `.md-sheet` 遮罩盖住 |
| `.md-scroll-top` | 55（`--md-z-dock`） | 滚动超过 640px | 无；窄屏贴左下（与右下、可被拖动的 `.md-drawer-fab` 分居两侧，竖向让位同它），桌面贴右下 24px；开抽屉 / 弹层时被更高层盖住（与 dock 同档，窄屏上 dock 之上、抽屉之下） |
| 抽屉 `.md-sheet` | 60（`--md-z-sheet`） | 打开时 | — |
| 模态 `.md-dialog-veil` / `.md-palette-backdrop` | 70（`--md-z-modal`） | 打开时 | — |
| 气泡 `.md-tip-popup` / toast | 80（`--md-z-top`） | 悬停 / 反馈时 | 必须盖过模态 |

规则：

1. **同一底边只允许一层**：dock 与考试底栏必须互斥（练习页与考试页收起 dock）。
   新增 fixed 表面时同时写清「谁给它让位、窄屏与 dock 是否互斥」，否则手机上会出现「点交卷跳到导航页」这类遮挡。
2. 所有让位留白都叠 `env(safe-area-inset-bottom)`；底栏自己的 `padding-bottom` 含这一项，
   专注模式（dock 收起）下要把它还回来。
3. 新增 fixed 表面时同时写三件事：z-index 档位（用上表的变量）、谁给它让位、窄屏是否与 dock 互斥。
4. 模态必须压过 dock，气泡与 toast 必须压过模态；不要写 `z-50` / `z-[60]` 这类游离数值。

---

## 4. 组件目录

类名与组件的对应关系由门禁保证同步（见 §7），完整清单见 [`docs/ui/modern-classes.md`](./modern-classes.md)。

### 4.1 按钮与链接

| 类 | 用途 |
|---|---|
| `.md-btn` + `.md-btn-accent / -line / -quiet / -ghost / -text / -danger` | 六种变体；实心（accent）**一屏只给一个主行动**；动作按钮默认**不带**右箭头（窄屏会撑宽；设计板要箭头的主操作传 `arrow=true`，自带图标的自动隐藏），主按钮可加 7px `md-tx-lamp` TX 灯（`tx`） |
| `.md-btn-sm`（30）/ `.md-btn-xs`（32）/ `.md-btn-lg`（48）/ `.md-btn-icon`（40 正方） | 尺寸档 |
| `.md-link` | 正文行内链接（行动色 + 悬停加深，**不下划线**；全站 `a` 免下划线，见 `style/input.css`），由 `kit::link_class()` 换装 |
| `.md-chip`（链接形态） | 页内 / 相关专题跳转用 `kit_modern::ModernChipLink`（`<a class="md-chip">`）：形态与筛选胶囊一致，但语义是链接（可中键新开、可复制地址），不会留下假的选中态；计数走 `.md-chip-count`。页内跳转的 `on_click` 只接管普通左键，带修饰键 / 中键放行给浏览器 |

> **一排平级动作必须同一形态、同一高度**：`/log` 的工具条曾有 4 个 `md-btn-ghost` + 1 个 `FileInput(Outline)` 药丸 + 1 个 `md-btn-quiet`，
> 六个动作同样重要，看起来却是三档轻重。现代分支里 `FileInput` 一律 `Variant::Ghost` 且不降尺寸；
> 工具条里混进任何带描边 / 带底色的控件，先问「它与旁边的按钮是不是同一权重」。

### 4.2 表单

| 类 | 用途 |
|---|---|
| 表单控件统一状态 | 静止描边 `--md-border-strong`；悬停提亮到 `--md-fg-muted`（排除聚焦 / 错误 / 已选中）；聚焦统一 2px 虚线 `--md-blue` 环；输入 / 多行 / 步进组 / 下拉触发器再加蓝描边 + 2px `--md-blue-ring`；复选 / 单选 / 开关只加虚线环，选中态描边不被悬停盖掉 |
| `.md-input` / `.md-input-sm` / `.md-textarea` | 文本、数字、多行；40 / 32 / 2 行起（min 72）；正文 16px 无衬线 + `tabular-nums`（设计板 a11y 层把输入抬到 16，避免 iOS 聚焦缩放），强描边、聚焦蓝描边 + 2px 蓝环（`--md-blue-ring` 14% / 16%）+ 2px 断开虚线（`outline-offset: 2px`）；悬停 / 聚焦 / 禁用由 `:is(.md-input, .md-textarea, .md-select)` 在 `02-question.css` 统一写一份；`.md-input-group` + `.md-input-addon` 是右侧只读单位块（`Input` 的 `unit`），焦点环与虚线画在整组上（包住单位块），单位与输入之间保留一条分隔线；小号字段（`md-input-sm`）的单位组自动加 `.md-input-group-sm`，两段同为 32px；输入框在触屏上也保持桌面高度（40 / 32），不随 `pointer: coarse` 抬到 44；Chrome 自动填充的底色用 inset 阴影抹平（浅色浅黄 / 深色橄榄）。点清除按钮后焦点回到输入框（清除按钮随空值卸载，不回焦会落回 `body`；全站 `ModernInput` 一致）。左侧装饰（搜索放大镜）传 `ModernInput` 的 `prefix`：图标走 `.md-adorn` / `.md-adorn-left`，容器自动加 `data-adorn-left` 给输入框让出内边距；`ui::Input` 的 `prefix` / `suffix` 可装步进按钮或单位文本，是内容，不能整体 `aria-hidden`（与 `ModernInput` 的装饰插槽分工不同） |
| `.md-field` + `.md-field-label` / `-hint` / `-error` / `-required` | 表单行：标签 12px、间距 6px、错误行带圆形感叹号 |
| `.md-step-group` / `.md-step-group-input` / `.md-step-btn` | 数字步进组：输入框 + 右端两条 24px 步进条共用一层 40px 描边，焦点环画在整组上；悬停 / 焦点 / 错误 / 禁用与 `.md-input-group` 同一套（`data-invalid` / `data-disabled` 由 `NumberField` 镜像） |
| `.md-day` / `.md-cal-nav` / `[data-slot="date-picker"] .md-cal-week` | 日期选择器：26px 日格（今天橙描边、选中橙底橙字，状态只认 `aria-current` / `aria-pressed`）、26px 翻月键、24px 高的等宽星期标题。统计热图的 `.md-cal-grid > .md-cal-week` 是一整周的纵列，按七个日格自然撑高；不要给裸 `.md-cal-week` 写尺寸或排列方向。 |
| `.md-input[aria-invalid="true"]` | 错误态：红描边（与设计板一致，不掺底色、标签保持次要色） |
| `.md-check` / `.md-check.md-radio` / `.md-radio-dot` / `.md-check-mark-icon` | 自绘复选 / 单选（16px，选中蓝底白勾）；`aria-checked="mixed"` 是半选（蓝底 + 横杠） |
| `.md-slider` / `.md-slider-rail` / `.md-slider-fill` / `.md-slider-ticks` / `.md-slider-bubble` | 滑杆：1px 导轨 + 2px 橙填充、14×15 六边形滑块；`marks` 画刻度标签、`bubble` 悬停/拖动时显示数值气泡（走浮层毛玻璃 `--md-glass-panel-*`） |
| `.md-range-row`（+ `md-range-label` / `md-range-out` / `md-range-slider`） | **参数滑杆行**（`ui::Knob` 现代风分支）：左侧标签 + `ui::Slider` + 右侧读数屏与单位；把现代风默认的 42px 仪表滑轨收成设计板的 20px 细轨 + 14px 圆形滑块（触屏命中区仍 44px），莫尔斯台面 / 四路训练参数与麦克风解码共用，任何「标签 + 连续量 + 读数」的参数行可直接复用 |
| `.md-switch-row`（+ `md-switch-row-label`） | **开关行**（`kit_modern::ModernSwitchRow`）：`ui::Switch` + 可见文字标签，开关收成设计板的 28×16 小开关（圆形 10px 拨片；外层 `label` 整行可点，触屏命中区至少 44×44px）；呼号抄收三开关与解码自适应开关共用，设置项的紧凑行可直接复用 |
| `.md-check-row` | 「控件 + 文字」的一行（8px 间距，`kit::check_row_class()`） |
| `.md-drop` | 拖放上传区：1px 虚线 + 10px 圆角 + 表面 2 档灰；悬停蓝描边、拖入橙描边 + 8% 橙底 |
| `.md-switch` / `.md-switch-thumb` | 开关 48×26（4px 方轨；拨片 20px / 2px 圆角、内 3 条刻度、位移 22px；开态橙描边 + 浅底 + 单次 120ms 扫描线；`role="switch"` + `aria-checked`） |

> **错误态的唯一事实来源是 `aria-invalid`**：常态绝不能写 `aria-invalid="false"`。
> 有具体文案传 `Field(error=…)`；只判断「能否解析」时传 `Field(invalid=…)`，
> 组件会渲染默认提示（`common.check-this-field`）。

### 4.3 数据展示

| 类 | 用途 |
|---|---|
| `.md-table` + `.md-table-compact` / `-loose` / `-fit` | 面板内的主表贴到面板左右内沿、首 / 末列单元格保留 14px 内距（规则见下「面板内距与贴边（14px 规则）」；滚动容器加 `.md-table-edge`）；字号 12；表头等宽大写 + 表面 2 档灰底，`sort` 自动画排序三角；`TableRow selected` 画浅蓝底 + 首列 3px 蓝轨；标准（表头 8/12、正文 9/12）、紧凑 4/10、宽松 13/14 三档内距；**行数 ≥ 15 用紧凑档**。量过 46 张表后的现状：知识页规格表（3–8 行）用标准档；`/tools` 下的参考表（3–15 行）历史上就是紧凑档，保持不动；`/modes`（19 行）是唯一因这条判据改过的。判据不再逐张讨论，**例外**：巴伦页 `/balun` 的三行材质表按设计板 `pg_balun` 使用紧凑档，表宽下限 480px，仅溢出时滚动容器可聚焦；速查页（`/reference`）九张表一律紧凑档 —— 设计板 `docs/design/modern/s9/src/pages/reference.js` 全页 `density: 'compact'`，对照表的行本来就只有 3–11 行、且同页并排，混档会让表头字形不一致。`.md-table-fit` 是速查页的贴合档：不挂 `.md-table-scroll` 的 520px 列宽下限，长词在单元格内断开，宽屏双栏的右栏（466px）与手机都不出横向滚动条；其余表格仍用 `.md-table-scroll` 保住列宽 |
| `.md-page-head-title-row` / `.md-page-head-badge` / `.md-page-head-note` | 页头标题与徽标同一行（`ModernPageHead` 的 `badge` 插槽，设计板 h2 + tag）；错题集的「共 N 道错题」用它。`note` 是副标题下的一行 12px 范围 / 口径注（复盘的「只保留最近一次」）。「左文右标签」网格页头底座在 `09-page-head.css`（CW 操作、莫尔斯电码、多国题库对照、操作证权限、法规原文库、模拟模式、业余电视、现代数字模式、数字模式与调制理论共用） |
| `.md-panel` / `.md-panel-flush` / `.md-panel-inset` / `.md-panel-title` / `.md-section-title` | 卡片与区块标题（`kit::card_class*()` / `card_title_class()`）；SectionCard 的标题是 10/14 内距 + 13px 600 的紧凑头栏，meta 走 `.md-card-meta` 等宽小字；`.md-panel-inset` 是内凹面板（底色低一档、不叠第二条描边，收藏集的列表用） |
| `.md-badge` / `.md-chip` / `.md-chip-sm` | 徽标（24 高、4px 圆角、等宽大写 tag；`BadgeTone` 的中性 / 橙 / 蓝 / 绿 / 红 / 金六档只换描边与文字色，不铺实心）/ 可点 chip（30 高、4px 圆角、等宽 12px；选中实心蓝；`md-chip-dot` / `md-chip-count` 是状态点与计数）；`.md-chip-tag` + `.md-chip-x` 是可关闭标签（`ui::ChipTag`）；传 `on_select` 时文字区是 `.md-chip-select`（`aria-pressed` 按钮，选中态由根节点 `data-on` 上色）——收藏集的分组过滤胶囊 |
| `.md-stat` / `.md-stat-value` / `.md-stat-label` / `.md-stat-text` | 统计卡与大号读数（8px 圆角、无角标；数值等宽 26px / 600 / `-0.04em`） |
| `.md-tablist` / `.md-tab` / `.md-seg-tabs` | 页签：默认是一排 30 高 / 4px 圆角的等宽小 Chip，当前项实心蓝（与设计板 `F.chips` 同一形态）。`ui::TabsList` 传 `segmented=true` 时加 `.md-seg-tabs`：外框 1px 描边 + 表面 2 档底、内段 6px 圆角、选中段为表面底 + 内描边（表达「换一块视图」而不是筛选），仍是同一套 `role=tablist` / 方向键 / Home / End 行为 |
| `.md-pagination` / `.md-page-btn` | 分页（26px 方块、4px 圆角；`data-current="true"` 橙描边 + 浅橙底）；传 `compact_label` 时窄屏把数字页码收成「第 X / Y 页」（`.md-pagination-compact` / `.md-pagination-now`） |
| `.md-mon`（+ `md-mon-svg` / `md-mon-idle` / `md-mon-hit`） | 怪物插画（`kit_modern::ModernMonster`）：圆角外框 + 同色辉光 + 矢量角色，形态按像素精灵名（`mon_*` / `boss` / `hero`）选定，配色由 `data-tone` 给出；`md-mon-idle` / `md-mon-hit` 是战斗里的待机 / 受击动效（减弱动态偏好下静止）。图鉴、战斗舞台、地图下一关共用 |
| `.md-file-row` / `.md-file-name` / `.md-file-size` / `.md-file-state` | 上传文件行（`ui::FileRow`）：文件名 + 大小 + `ui::Progress` + 状态文字；完成绿、失败红并可重试，状态文字始终可见 |
| `.md-tile` | 内嵌小块：一组等价的读数（点划符号卡、时值格、公式卡）。`--md-surface-2` 底 + 1px 描边 + `--md-r-md`；可点的 `<button>` / `<a>` 自带悬停（描边转 `--md-accent-line`）。**不要**用它替代 `.md-panel` —— 它是「面板里的一堆小块」，不是容器 |
| `.md-tile-readout`（+ `md-tile-value` / `md-tile-note`） | 三段读数小块（`kit_modern::ModernTile`，设计板 `F.tile` / `.s9-ds-tile`）：`md-label` 小标签 + 16px 等宽读数（`large` 档 22px）+ 12px 释义，外框沿用 `.md-tile`，这里只补 4px 纵向节奏。速查页 RST 的 R / S / T 三块与复盘的成绩读数用它 |
| `.md-split` / `md-split-part` | **构成条**（`kit_modern::ModernSplitBar`，设计板 `.s9-review-cat-track`）：一条 6px 轨道按 `SplitPart` 的比例分段上色（`SplitTone::{Green, Danger, Muted}`：答对绿 / 错误红 / 中性段（`--md-border-strong`，跳过或未参与）），用于「对 / 未得分」与闪卡「会 / 不会 / 跳过」这类构成读数；条本身 `aria-hidden`，数值由旁边的文字承担 |
| `.md-tape` / `md-tape-cell` | **全卷判读带**（`kit_modern::ModernAnswerTape`，设计板 `.s9-review-tape`）：按题序铺开的只读状态矩阵，三态不只靠颜色：答对实心绿、答错实心红 + 中心镂空点、未作答金色空心框（图例点同一套），整块 `role="img"` + 一句汇总 `aria-label`；列数上限按断点 45 / 30 / 18、每格最多 26px。与 `.md-verdict-strip`（带 ✓ / ✗ / — 的结论条）分工不同 |
| `.md-empty-icon` / `md-empty-kicker` | 空态的仪器眉标与大号线性图标（`EmptyState` 的 `kicker` / `modern_icon`）：`NO SESSION` 这类空态用它；不传时仍是虚线圆记号 |
| `.md-table-block`（+ `md-table-block-head`） | 面板内的表格块（`kit_modern::ModernTableBlock`，设计板 `tableBlock()`）：`.md-label` 小标题 + 右侧 meta + 紧凑 `ui::Table`（滚动容器带 `.md-table-fit`，表格贴合面板、不出横向滚动条）；默认在 `ModernPanelBody` 里贴左右内沿（块头保留 14px 内距），并排双表 / 卡片内小表传 `inset=true`（输出 `data-inset="true"`）留在正文内距里。同一张面板里的第二张表（换算 / 功率 / 标识构成）用它；相邻两块之间自动一条分隔线；读数 / 进度类的单行表传 `middle=true`，挂 `.md-table-middle`（单元格垂直居中，通联日志的通联表 / 奖状表 / 分布表用它），带长备注会换行的表保持默认顶对齐 |
| `.md-panel-head` / `-title` / `-meta` / `-actions` + `md-panel-body` | **仪器面板**（`kit_modern::ModernPanel`，设计板 `F.panel`）：13px 标题 + 右侧 meta（数量 / 口径）+ 可选动作 + 14px 正文。标题吃剩余宽度、动作不换行；标题太长时整行换行（西语长标题）；`<480` meta 视觉收起但读屏仍可读（不用 `display:none`）。`/nec` 的预设、画布、导线、读数、图表、分析、存档面板全走这一份，不再各写「标题 + 说明 + 按钮」；可选 `title_id` 给标题落 `id`（供 `<nav aria-labelledby>`）；标题标签由 `title_tag`（`PanelTitleTag::{H2,H3,P}`，默认 `H3`）决定：本页顶级分区用 `H2`，会排在章 / 组 `h2` **之前**时用 `P`（考点速查手册目录、易混题索引 / 辨析册），避免大纲跳级；完成态等需要脚本聚焦标题时再传 `title_tabindex="-1"`；面板本身可被页内跳转聚焦时传 `tabindex="-1"`，并用 `aria_labelledby` 关联标题 id 作为区域名（呼号前缀的分区测验面板）；区域名要与可见标题不同时传 `aria_label`（听题页题面沿用「当前题目」）；`ModernPanel` 正文四向等距，`flush=true` 四向归零，规则见下 |
| `.md-workbench-sec` / `-title` / `-note` + `.md-accent-label` | **工作台分区头**（`kit_modern::ModernSectionHead`，设计板 `.s9-nec-sec`）：`A / GEOMETRY` 行动色眉标 + 17px 标题 + 右侧口径；窄屏口径折到第二行 |
| `.md-readout-row` / `-cell` / `-value` / `-unit` | **读数行**（`kit_modern::ModernReadoutRow`）：标签 / 数值 / 单位分格，`cols` 与 `narrow_cols` 内联成 CSS 变量；`plate` 是面板读数（每格 2px 行动色左轨 + `--md-surface-2` 底，设计板 `.s9-ds-readout`），`plain` 是图下角度读数（无竖线、上沿分隔线），`dense` 是求解条的 15px 档（<480 退两列），`large` 是 26px 大号读数（单位收到数值下方，图鉴的三格仪表），`band` 是等权读数带（无间隙、格间 1px 竖线、34px 数值，设计板 `.s9-weekly-kpi`；窄屏只支持 `narrow_cols` 为 1 或 2，分隔线靠 `data-narrow-cols` 区分；配 `span_last` 让 2 列窄屏的最后一格跨满整行），`ReadoutItem.peak_if` 把峰值格转行动色、`ReadoutItem.tone` 给「已完成 / 该去做」的数值上绿 / 橙、`ReadoutItem.kpi` 输出 `data-kpi` 测试钩子 |
| `.md-trend-*` | **按天双段趋势柱**（`kit_modern::ModernTrendBars` / `ModernTrendLegend`，设计板 `.s9-weekly-chart`）：一天一根柱，下半复习 `--md-fg-muted`、上半新题 `--md-blue`；最后 N 列窗口底色 + 日均虚线 + 日期标签；整图一个 Tab 停靠，←/→/Home/End 移动游标（柱子本身不可聚焦），播报走常驻 `aria-live`；游标气泡 `.md-trend-tip` 走浮层毛玻璃 `--md-glass-panel-*`；`empty` 槽画全零空态。与 `.md-dist-bars`（分布 / 柱顶读数）分工不同 |
| `.md-chart-stage` + `md-chart-*` / `md-wire-*` | **仪器舞台**（`kit_modern::ModernChartStage`）：`--md-screen-bg` 内凹 + 24px 网格；`scroll` 时外层 `role="region"` + `tabindex="0"`，宽图在窄屏横向滚动。图元类只取 token：网格 / 轴线 / 蓝色曲线 / 蓝色洗底 / 橙色峰值与峰值虚线 / 金色限制线 / 绿色带宽 / NVIS 窗口；几何画布另用 `md-wire-*`（导线 / 端点 / 馈电点；比例尺画在 SVG 里随图缩放）；三维方向图走 WebGL，不用这些 SVG 类 |
| `.md-callout` / `-title` / `-body` | **分色提示**（`kit_modern::ModernCallout`）：左侧 3px 色轨，`info` 蓝 / `warn` 金 / `danger` 红（`role="alert"`）/ `success` 绿。用于精度说明、模型假设、低仰角诊断、导入结果与对比模型不一致 |
| `.md-state` / `-dot` | **状态徽标**（`kit_modern::ModernStateBadge`）：8px 灯 + 状态词，四态（ok / warn / info / danger），`info` 的灯珠脉动（减弱动态下降级）。求解条与页头共用同一份状态 |
| `.md-table-cards` / `.md-table-plain` / `.md-table-wires` | 表格的三个工作台扩展：`md-table-cards` + `TableCell.label`（`data-label`）在 <640 把一行变成「字段名 + 控件」卡片；`md-table-plain` 保留表头原大小写（单位 m / mm 不被转成 M / MM）；`md-table-wires` 是导线表的 9 列固定布局与紧凑内距。三者都在层外覆盖 `11-tables.css` 的表格规则。**已知限制**：`md-table-cards` 把 `table / tbody / tr / td` 改成块级显示、隐藏 `thead`，部分浏览器与读屏组合会因此丢掉表格语义；所以用它的表里**每个控件都必须自带完整的无障碍名**（含行号，如「起点 X 2」），不能靠表头 / 列位置来理解 |
| `.md-note-row`（+ `md-note-row-aside`） | 面板脚注行（`kit_modern::ModernNoteRow`，设计板 `.s9-row` 的 note 行）：左侧说明吃剩余宽度、右侧徽标靠右（`aside` 插槽），`bordered` 时与上方表格之间画分隔线。速查页每张面板底部的「数据来自哪个常量」都用它 |
| `.md-area-grid` / `md-area-cell`（+ `md-area-digit` / `md-area-name` / `md-area-dot`） | 分区矩阵（速查页 `pages/reference/area_cells.rs`）：一块 = 地图上的一个分区，底色与描边取该区色相（内联 `--area-color`，与 `CallAreaMap` 同源），`aria-pressed` 标选中；五列（<720 三列、<480 两列）。`md-area-dot` 是分区胶囊里 8px 的色点 |
| `.md-quiz-*` | 专题自测（`components::topic_quiz`，全站八十多条知识页的页脚块）：外壳是标准 flush 面板 + `md-section-title` + `md-note-row`；每题 `md-quiz-item`（细线分隔）、题号 `md-quiz-num`（4px 方块，答过转行动色）、选项 `md-quiz-opt`（8px 描边，`data-state` 走 sel / right / wrong 三态）、判分 `md-quiz-verdict`。它不给自己单开强调条或大一号标题 —— 与所挂页面上的其他面板同头同脚。**像素风共用同一份「已答 / 答对」计数行与「换一组」**（`exam.answered-summary` / `correct-summary` + `Size::Sm` 的 Outline 按钮），版式不套 `md-*`，走 `card_class()` + 工具类：两套皮肤只共享计数逻辑，DOM 各自一份 |
| `.md-smeter`（+ `md-smeter-arc` / `-needle` / `-readout` …） | S 表读数（`kit_modern::SMeter`）：半圆刻度 + 指针 + 可选合格线说明；首页「备考信号」与 `/solar` 这类需要信号强度的面板 |
| `.md-metric-card`（+ `md-metric-card-head` / `-value` / `-bars`，容器 `md-metric-grid`） | 读数卡（`kit_modern::ModernMetricCard`）：`.md-label` 标签 + 状态标签（就是 `ui::Badge`：good 绿 / warn 橙 / muted 中性）+ 当前值 + 一条细波形（`scaleY` 行波，相位由内联 `--i` 与卡片序号错开），整卡可点；描边每 3 秒轮到下一张变橙（纯 CSS 负相位），悬停 / 聚焦让位给蓝描边；首页「实时传播」三张卡，容器带 `data-pause-offscreen` |
| `.md-heat-strip`（+ `md-heat-strip-row` / `md-heat-strip-cell`） | 活动矩阵（`kit_modern::ModernHeatStrip`）：列 = 一个时间单位，行 = 强度档，列高与颜色同时表达强弱；首页「学习记录」的 28 天瀑布。与 `/stats` 的 `md-heat`（UTC × 波段，带行标签）不是同一个组件 |
| `.md-heat-tile`（+ `md-heat-tile-rail` / `-main` / `-head` / `-name` / `-count` / `-meta` / `-code` / `-rate`）/ `.md-heat-scale`（+ `-row` / `-rule` / `-swatch`） | **热力格与热度图例**（`kit_modern::ModernHeatCell` / `ModernHeatLegend`，设计板 `.s9-atlas-cell` / `.s9-atlas-legend`）：整格是一个链接，左轨 3px 按档位填充、底色按 `heat_percent` 掺 `--md-danger`、右侧 21px 等宽读数；图例是四格 swatch + 「少 / 多」+ 一条分母说明。`--heat` / `--rail` 由组件按核心的 `heat_percent` 与 `level × 25%` 内联，页面不另写颜色表。大读数的读屏读法由调用方传 `count_label`（用 `tp` 选好单复数，传了就把视觉数字 `aria-hidden`）。用于「按 0–4 档排热、点进去练」的目录（易错知识点的知识点格）；**不是** `/stats` 的二维矩阵 `.md-heat-cell`，也不是首页的瀑布 `.md-heat-strip` |
| `.md-dayheat`（+ `-row` / `-wd` / `-cells` / `-cell` / `-axis`） | 日历热力图（`kit_modern::ModernDayHeatmap`）：行 = 星期、列 = 周，五档颜色沿用瀑布；学习统计的近 13 周值机记录用它，`aria-label` 给整段区间的汇总读数；传 `today` 后晚于今天的格子画成留白（不带「作答 0」提示），逐格 `title` 整片放在一个响应式闭包里 |
| `.md-quick-cell`（+ `md-quick-title` / `-note` / `-go` / `-accent` / `-wide`） | 行动磁贴（`kit_modern::ModernActionTile`）：`.md-label` 编号 + 标题 + 一行说明 + 右下 20px 方盒的外链图标，整块是链接；文字**居中**（设计板的磁贴是 `<button>`，浏览器默认居中，`<a>` 要显式写）；悬停右移 3px 并转蓝描边（含橙描边那块）；首页「快速入口」的五格 bento（`md-bento` 三列，第二格 `-wide` 占两列） |
| `.md-label` | **小标签**（设计板 `.s9-label`）：等宽 12px / 0.12em / 大写 / 次要色。面板 meta（`md-card-meta` 同挂）、读数卡标签、磁贴编号、图例文字、S 表合格线说明、频谱两端的频段范围共用这一份；不要再为「一行等宽小字」另起类名 |
| `.md-led-row`（+ `md-led-dot` / `md-led-label`） | 面板指示灯（`kit_modern::ModernLed`，设计板 `F.led`）：8px 灯珠带 1px 强描边与同色 4px 辉光 + 等宽 12px 标签；`LedKind::Rx` 蓝 / `Tx` 橙 / `Info` 紫。首页首屏的三盏灯与「今日开台」每一行的状态都是它。与规范页的 `.md-led`（7px 状态点）不是一回事 |
| `.md-home-kicker` / `md-home-lede` / `md-home-operator` / `md-home-operator-row` / `md-home-xp` / `md-home-legend` / `md-home-band` | 首页首屏左栏内容（`kit_modern::home::ModernHero`，对齐设计板 `s9` 首页）：带行动色方点的主题标签、导语、OPERATOR 等级 + 16 格经验条 + 今日已答 / 连续天数（读多份本地存档，包 `Deferred` 不进首帧；桌面单行，`<1024` 拆成「等级 + 经验条」「本级进度 + 今日 / 连续」两行，占位与真身共用 `--md-home-operator-slot`，各断点等高不跳动）、地波 / 天波 / 空间波图例，以及底部的 BAND 题库行（复用 `QuestionBankSelector compact`，标签 / 类别键 / 版本下拉 / 刷新键同排，窄屏可折行）。首屏两栏（`1.02fr / 1fr`）在桌面档（≥1024）与 900–1023 保持并排（900–1023 列距 20px、`<1024` 滑杆标签 / 数值纵排）；640–899 的窄平板改成单列 + 专用布局：文案拆成「主张 + 右侧信息栏（操作员 / 图例）」、BAND 行通栏，传播模拟拆成左场景 + 右「方式/昼夜 + 三根滑杆纵排」、读数四列通栏，避免两栏各约 300px 时过挤；`<640` 手机档单列，传播模拟取消 `max-width: 460px` 居中、与文案同宽铺满整行，读数两列、滑杆三列。传播模拟场景是 2:1 宽画幅（`viewBox="0 20 420 210"`），正圆底盘 / 虚线内圈 / 月晕 / 天线环波按画幅收小半径完整落在画布内（不拉成椭圆、不靠容器上下硬裁切），`<1024` 按 2:1 跟随宽度自适应高度（桌面固定 240px），避免固定高度把 2:1 场景压出左右留白。首屏本身不裁切（版本下拉要伸出首屏），极光的模糊晕由 `.md-home-art` 自己 `overflow: clip` 收口 |
| `.md-formula` | 公式读数：等宽 + 墨色。**不用行动色**（一页几十条公式，全染橙会废掉「一屏一个焦点」）；与正文的区分靠字体不靠颜色 |
| `.md-bar-cells` / `.md-bar-cell` | 完成度（`ui::Progress`）：40 个格子（10px、2px 间隙）；`data-tone` 换绿 / 红 / 金。`.md-bar-track` / `.md-bar-fill` 只给对比柱图，不再叠分格缝 |
| `.md-readout-chip` / `-value` / `-lg` / `-warn` / `-danger` | 仪器读数屏（`kit_modern::ModernReadout`，设计板 `F.seven` 的文字版）：内凹屏底 + 绿色等宽读数；默认 16px，`ReadoutSize::Lg`（24px）给考试倒计时，`ReadoutTone`（`signal` 入参，跨档只换类名）`Warn` 转琥珀、`Danger` 转告警红，口径同底栏 `.md-clock-warn` / `.md-clock-danger`。练习 / 考试题号、工具频率读数共用 |
| `.md-cell-grid` / `.md-cell`（+ `-no` / `-answered` / `-current` / `-flagged` / `-flag` / `-right` / `-wrong` / `-locked`） | 答题卡方格（`kit_modern::ModernAnswerCells`，设计板 `F.answerGrid`）：8 列（<480 六列），已答实心蓝、当前橙框 + 辉光、对错绿 / 红描边、机考仿真整格禁用；答题卡抽屉与考试页右栏共用同一份取数与无障碍名 |
| `.md-meter-rows`（+ `-row` / `-name` / `-value`） | 百分比量条行（`kit_modern::ModernMeterRows`）：名称 + `ui::BarMeter`（条宽即数值）+ `NN%`；低于调用方给的阈值走行动橙、其余选中蓝。考试结算的「分类正确率」用它，任何「按百分比列读数」的表格可直接复用 |
| `.md-meter-action`（+ `-group` / `-name` / `-rate` / `-bar` / `-go` / `-subs`） | 带动作的量条行：名称 + 量条 + 读数 + 「练」链接；窄屏排成「名称 / 读数 / 动作」一行 + 量条一行，≥640 恢复一行四列。`-group` 包一行及其细分考点并定名称列宽（`--md-meter-action-name`），`-subs` 的缩进跟着它走，不要手写对齐宽度。学习统计的「薄弱知识点分析」用它 |
| `.md-readout` / `.md-readout-inline` | **只读结果条**：左 2px 行动色规则线 + 等宽数字 + 正文色。不要用 `.md-input` 画只读值 —— 同底、同圆角、同字号，用户分不清哪个能改（工具页 37 处结果条曾与输入框同形）。按皮肤派发走 `pages/tools/mod.rs` 的 `result_class()` / `result_inline_class()` |
| `.md-skel` / `.md-metric-card-skel` | 骨架屏：平滑扫光，`prefers-reduced-motion` 下降级。共享 `Skeleton` 组件在现代风也走它 —— `.skeleton` 只有像素版（`--pxl-dither` + `steps(1)`），直接沿用会渲染成硬切灰块。首页 live 读数按**三位数字**预留宽度，否则读数从占位跳到真值时整块抖一下 |
| `.md-rl`（+ `md-rl-ground` / `md-rl-mast` / `md-rl-core` / `md-rl-wave` / `md-rl-key`，紧凑档 `md-rl-sm`） | **无线电加载动画**（`kit_modern::ModernRadioLoading`）：尺寸只作用于 `.md-rl > svg`，`md-rl-art` 专属法规条文。天线塔 + 三组错峰扩散的电波 + 底部逐拍点亮的 CQ 摩斯点划；纯装饰 `aria-hidden`，加载语义由外层 `role="status"` 承担。现代风的 `Loading` 用它替代转圈，`ModernLoading` 骨架顶部用紧凑档，首屏 `#boot` 内联同一套形态，并在下方加一条波段刻度盘（80m / 40m / 20m / 15m / 10m 五档刻度 + 来回扫频的橙色指针 + 预设信标蓝点）与一排逐点扫过的 S 表信号点（`boot-dial` / `boot-signal`，同为内联 SVG + CSS）；`prefers-reduced-motion` / 关闭动效时回落到基础透明度与居中指针的静止形态 |
| `.md-error` | 错误块：`--md-danger` 掺 7%（与表单错误态同一档），由 `ErrorState` 统一渲染。桥接页曾手写 `bg-destructive/5`，与 `.md-input[aria-invalid]` 的 7% 并成两档红底 |
| `.md-q` + `.md-opt*` + `.md-expl*` | **全站做题卡唯一实现**（`components::question_card::QuestionCard`）：练习、考试、对战、每日挑战、闪卡、听题、错题重练共用同一张交互题卡。现代风卡头固定为设计板两件（左「分类码 分类名 / Q NN」、右「A 类 · 题型」，每日挑战可在其后追加 `head_state` 状态词，见 `.md-q-state`），卡根不叠内距、卡头 14/14/10、卡内容 14、题干 17/500/1.7、选项 14/1.55；判分可见后由卡片自己挂统一结果卡（`kit_modern::ModernQuestionExplain`：判对 / 判错 / 中性解析，描边取判分色；`QuestionCard` 传 `collapsible_explanation` 时标题行变成带 `aria-expanded` / `aria-controls` 的开关、正文默认折叠，闪卡用它「先想后揭晓」）；每日挑战复盘是例外，解析卡挂在题卡下方（`ExplanationCard`），其余页面不再各自挂解析卡。练习 / 对战把卡内判分行收进结果卡；考试 / 每日挑战的回顾保留答案行（它是正确答案的文字通道），结果卡只补判分标题与解析；听题只在「解析」阶段展开正文，「答案」阶段只显示选项判分。像素风听题页面不画解析（由朗读念出）。像素风仍是「第 N / M 题 + 徽标」卡头与卡外 `ExplanationCard`。同一道题在任意路由的卡头两件、内距、字号必须一致（§2 的窄屏密度也作用于它） |
| `.md-x` / `.md-x-inline` | **解析卡**（`ExplanationCard` 的现代风分支，`kit_modern::ModernExplanation`）：默认是带描边的折叠卡；`inline` 档（复盘逐题行）不带卡片外壳，切换键是 30px 幽灵按钮、展开区是内凹块，根节点 `display: contents` 让按钮与展开区直接成为答案行的子项（按钮靠右、展开区占满下一行）。两档都保留「首次展开才构建正文」；一页多张卡时可传可选 `aria_label`（复盘传「第 N 题答案解析」），空串不渲染 |
| `.md-q-state` | 现代风卡头的第三件：**按题状态**（每日挑战的「已答 / 未答 / 答对 / 答错」），由 `QuestionCard` 的 `head_state` 传入，排在「A 类 · 题型」后面（同一行，窄屏由左标签让位，西语 320px 实测不溢出）；色调由题卡外层 `data-state` 决定（蓝 = 已答 / 绿 = 答对 / 红 = 答错，见 `.md-daily-q`）。其它页面不传时不渲染，卡头仍是两件 |
| `.md-verdict-strip` / `.md-verdict-cell` | **逐题结果条**（`kit_modern::ModernVerdictStrip`，设计板 `.s9-daily-verdict-strip`）：外层 `<ol>` + 每格 `<li>`，一排 26px 方格，`✓` 绿 / `✗` 红 / `—` 中性，格子的 `aria-label` 是「第 N 题 · 答对 / 答错 / 未作答」。传 `on_jump` 时格子是按钮（复盘索引，点击只跳题、不改判分），不传时是只读 `role="img"`（结算）。与 `.md-cell`（带题号的答题卡）分工不同：它画的是结论，适合结果面板与复盘头条；窄屏（<1024）收到 24px，这是可点格子的下限（WCAG 2.5.8），样式在 `kit/16-verdict.css` |
| `.md-daily-*` | **每日挑战**（`pages/daily_challenge/modern`，设计板 `pg_daily_challenge`）：页头题库范围行（`md-daily-scope`）、今日简报的两个大数字（`md-daily-metrics` / `md-daily-metric`，44px 等宽）、战绩读数行（`md-daily-record-row`）、吸顶会话条与 10 格进度（`md-daily-session` / `md-daily-meter`）、5×2 答题卡（`md-daily-sheet-grid` 复用 `.md-cell`）、题卡状态轨（`md-daily-q` 左缘 3px）、结算分数（`md-daily-score` 56px）与复盘头条。8/4 双栏在 <1024 折单列、答题卡排到题目流之前；<640 简报数字降一档、答题卡一行 10 格；10 格放不下时（答题卡容器 <300px）按**容器查询**回到 5×2，不新增视口档。页面专属类，别的页面不借用 |
| `.md-qcard*`（+ `md-qcard-head` / `-title` / `-kind` / `-body` / `-q` / `-opts` / `-opt` / `-key` / `-explain` / `-facts` / `-foot` / `-foot-meta`） | **全站题目展示卡唯一实现**（`components::question_row::QuestionRow`）：分类浏览、收藏集、错题集共用。按设计板 `.s9-qcard-*`：面板头是「题号 · 一级分类」+ 题型标签，题干 → 盒式选项（正确项绿边 + 8% 绿底 + 键上的 ✓，颜色之外有文字通道）→ 解析（虚线 + 「解析」标签）→ 折叠考点 → footer（「知识考点」/「收藏」按钮 + 右侧二级分类与 P 码）。页面用 `footer_actions` 往 footer 里加自己的动作（收藏集的「笔记」，排在收藏按钮之前）、用 `bookmark_text` 改收藏按钮文案（收藏集显示「移出收藏」）、用 `foot_meta` 换掉 footer 右侧的展示信息（收藏集放「分组 [选择]」，`.md-qcard-group`，每题只属于一个分组）；错题集追加 `.md-mistake-foot`（我的选择标在选项行上：选错的项红边 + 8% 红底 + 「我的选择」文字）。**知识点与参考依据默认收起**：由 `QuestionFacts` 收在 `.md-x-panel` 里（虚线在可折叠内容内，收起时整块 0 高、不留悬空线），footer 的「知识考点」按钮用 `aria-expanded` / `aria-controls` 控制，展开过一次后正文才构建。判据见 `modern_ui.spec.ts` 的「题目卡」 |
| `.md-filter-rows` / `md-filter-row`（+ `-name` / `-track` / `-count`） | **单选筛选行**（`kit_modern::ModernFilterRows`）：一行一个筛选项（名称 + `ui::BarMeter` 占比条 + 计数），整行是按钮、`aria-pressed` 标当前项；选中态按「蓝 = 选中」走 `--md-blue`（左轨 + 蓝底），与 `.md-dist-rows` 的分布读数分工不同。`FilterRow.meter=false` 的行（「全部专题」这类总量）不画占比条但仍占住中列，计数列保持对齐。图鉴的专题筛选用它；窄屏换成 `ui::ChipGroup` |
| `.md-sigil`（+ `md-sigil-col` / `md-sigil-cell`） | **频谱纹章**（`kit_modern::ModernSpectrumSigil`，设计板 `.s9-bestiary-sig`）：10 列 × 6 行的点阵屏，形状来自 `rig_panel::qrm_levels`（同一专题永远同一种指纹），`strength` 是**构造时的静态值**（每格的点亮状态建 DOM 时算一次，不挂 60 个响应式闭包；列表里一页 24 张），只削高层格、底噪一行常亮；尺寸由 `--sig-size` 给（默认 64，页面按断点覆盖，空态可传 96）。纯装饰 `aria-hidden`，语义由旁边的文字承担。图鉴档案行用它，战斗舞台可复用 |
| `.md-step-meter`（+ `md-step-meter--pip` / `-bar` / `-dot`） | **离散档位读数**（`kit_modern::ModernStepMeter`，设计板 `.s9-rst-meter`）：`total` 格里点亮前 `filled` 格，三种形状（Pip 横条 / Bar 竖柱 / Dot 圆点）只表「N 档里第 M 档」，整块 `aria-hidden` 不带进度语义；与 `ModernSegMeter`（集满 N 次的进度条）和 `ui::BarMeter`（0–100 连续占比）分工不同。RST 的 R 横条 / S 竖梯 / T 竖梯共用，音调等级、档位刻度可直接复用 |
| `.md-seg-meter` / `md-seg-cell` | **分段强度条**（`kit_modern::ModernSegMeter`，设计板 `.s9-bestiary-hp`）：`total` 段里点亮 `filled` 段，`role="progressbar"` + `aria-valuenow/max`（三个数值都按夹取后的段数算；永远不变的占位传 `decorative`：整条 `aria-hidden`、不带进度语义）；段数就是目标次数（3–5），**满格 = 干扰最强、越接近掌握越空**，与 `ui::Progress` 的 0–100 完成度不是一件事 |
| `.md-dist-rows`（+ `md-dist-row` / `md-dist-name` / `md-dist-count`） | 分布行列表（`kit_modern::ModernDistRows`）：一行 = 名称 + `ui::BarMeter` 度量条 + 等宽计数，条宽按组内最大计数归一、默认行动色；题库浏览「分类分布」、收藏集「分组分布」与错题集「薄弱分类」共用。行是纯值（`DistRow { key, name, count, color, active }`，调用方用 `Memo` 派生整组）；传了 `on_select` 整行就是按钮（`aria-pressed` 反映 `active`），点击回传该行 `key` |
| `.md-due`（+ `md-due-col` / `-bar` / `-label`） | 复习前瞻的「未来 7 天到期柱」（设计板 `.s9-due`）：7 列等分、柱底对齐、今天橙描边、选中的日子实心橙（`aria-pressed`）；柱是按钮，点一下按该日筛列表。错题集用它 |
| `.md-task-list` / `md-task-row`（+ `md-task-check` / `-check-ico` / `md-task-main` / `md-task-title` / `-detail`） | **任务检查行**（`kit_modern::ModernTaskRow`，设计板 `.s9-cal-task`）：完成方框（20px，2px 描边，完成打勾 + 成功绿边框）+ 任务名 / 一句话详情 + 右侧小号描边跳转按钮；行高 56px、行间 1px 分隔线；完成态标题删除线、隐藏按钮，并保留 `sr-only`「已完成」文字。通用组件：任何「可完成 + 一句详情 + 一个入口」的待办清单都可复用（备考日历今日任务，后续首页 / 进度页的现代风计划任务） |
| `.md-topic-heat-rows`（+ `md-topic-heat-row` / `-domain` / `-cells` / `-cell` / `-head` / `-head-row` / `-legend` / `-swatch`） | 归因热力的**二维矩阵**（设计板「域 × 知识点」）：列 = 错题最多的前 6 个知识点（表头一行），行 = 域，格 = 该域下该知识点的错题数并按 0–4 档上色（表面灰 → 蓝 → 绿 → 金 → 行动色）；属于本域的点是按钮，点一下按该知识点筛列表（`aria-pressed` 描橙框），不相关的交叉格留空底；下方图例「少 → 多」 |
| `.md-stat-card`（+ `md-stat-card-head` / `-kicker` / `-value` / `-spark`，容器 `md-stat-grid`） | 读数卡（`kit_modern::ModernStatCard`，设计板 `F.stat` / `.s9-stat`）：主标签 + 右上 kicker + 26px 等宽读数 + 一条装饰折线（固定纹理，不表示历史数据，`aria-hidden`）。读数可以是数字（滚动起跳）或复合文本（`value_text`，如题库分布的 `5·3·1`，不滚动）。与 `ui::Stat` 的 `.md-stat`（最小「大数字 + 标签」统计格）分工不同；题库浏览与收藏集的「概览」用它 |
| `.md-scal-*` | **备考日历**（`pages/study_calendar/modern`，设计板 `pg_study_calendar`）：页头下的 8/4「备考排班台」—— A 计划条（倒计时 + 三件设置）、C 未来 14 天排班（固定三列 / 数字 + 6px 压力条 / 今天·考试日·模拟考·考后层级）、B 今日任务、D 最近 14 天作答柱；面板统一走 `ModernPanel`、任务行走 `ModernTaskRow`、脚注走 `ModernPanelFoot`、设置走 `ui::DatePicker` / `TimePicker` / `ChipGroup`。页面专属类，别的页面不借用 |
| `.md-exs-*` | **考试日程**（`pages/exam_schedule/modern`，设计板 `pg_exam_schedule`）：排期查证台—— 口径带（免责声明 + 3 步阅读路线）、01 四列渠道行、02 五项核对单、03 三张站内入口卡；面板统一走 `ModernPanel`、脚注走 `ModernPanelFoot`、标签走 `ui::Badge`、入口与主行动走 `ui::ButtonLink`。无读数、无筛选、无写操作，页面专属类不跨页借用 |
| `.md-cheat-*` | **考点速查手册**（`pages/cheat_sheet/modern`，设计板 `pg_cheat_sheet`）：封面（眉标 / 30px 标题 / 规模徽标 / 打印 CTA）、264px 吸顶目录（`StickyPanel` + `ModernPanel`，窄屏折成横滑章节条）、01–10 章定义行（章号 / 章名 / 计数 + 两栏 `<dl>` 条目）、手册完与 A4 两栏打印；打印时隐藏页头 / 目录 / 自测 / 相关主题并覆盖黑灰打印 token。页面专属类，别的页面不借用 |
| `.md-rail` / `md-rail-seg` | **分段进度轨**（`kit_modern::ModernProgressRail`，设计板 `.s9-conf-progress` / `.s9-conf-seg`）：一排等宽细条（8px 高、3px 间隙；<480 间隙 2px），每段 `data-state` 走 right（绿）/ wrong（告警红）/ now（行动橙）/ todo（表面三档），背景色 180ms 过渡；整条 `role="img"` + 完整汇总 `aria-label`，段本身 `aria-hidden`，旁边必须有文字计数（颜色不是唯一通道）。与 `.md-verdict-strip`（带 ✓ / ✗ / — 的结论格）及 `.md-tape`（矩阵格）分工不同 |
| `.md-takeaway`（+ `md-takeaway-label` / `md-takeaway-text`） | **结论带**（`kit_modern::ModernTakeaway`，设计板 `.s9-conf-tip`）：2px 行动色左轨 + 8% 洗底 + `accent-ink` 小标签 + 14px 结论句，`role="note"` 且以可见标签作无障碍名；组件不自带外距，由宿主页面控制（窄屏可把标签与正文叠成两行）。用于「一句话记住 / 口诀 / 收束结论」 |
| 术语后缀 `.md-mono` | **双语术语**（`kit_modern::ModernTermName`）：调制理论与数字通信共用。宿主页挂载知识库词典并决定标题层级；组件只在译文为中文词头 + 非中文后缀时拆分，保留完整术语。 |
| `.md-conf-*` | **易混淆概念辨析**（`pages/confusables/modern`，设计板 `pg_confusables`）：页头（眉标 / 30px 标题 / 派生计数 / 模式 `TabsList segmented`）、248px 吸顶索引（`StickyPanel` + `ModernPanel`，窄屏折成横滑编号条，锚点只定位不筛选）、一块连续辨析册（01–10 组，组号 / 组名 / 计数 / 常见混淆 / A–D 定义行 / 结论带）、判断台（19 段进度轨 + 等权描边判断键 + 判定带 + 答后唯一实心「下一题」）、280px 本轮读数（完成态保留 19 段进度轨）与完成面板。回看切到速查并定位关联组，组头 2px 行动色左轨 + 「当前回看」2s；切模式不丢本轮。页面专属类，别的页面不借用 |
| `.md-form-*` | **公式速查**（`pages/formulas/modern`，设计板 `indexref`）：页头读数（眉标 / 30px 标题 / 派生 `49 条 · 7 章` / 副标题 / `43 个计算入口` 读数与静态标签）、7 章吸顶横向章节条（`StickyPanel` + 原生锚点，只定位不筛选，跳转后章节项 / 章头 2s 亮起并清除；待挂载章由 `built` 订阅的 `Effect` 完成跳转）、一块连续公式台（`ModernPanel` + 01–06 公式章 + 第 07 章单位换算，两列成对读数行、公式 18px 等宽、常驻「计算 →」/「仅展示」、单位换算「例」行与章尾同式说明）与「公式台完」。首帧 2 章、每帧 +1；<480 面板头 meta 保持可见（覆盖通用视觉收起）；不写 URL、不落盘。页面专属类，别的页面不借用 |
| `.md-pfx-*` | **呼号前缀**（`pages/prefixes/modern`，设计板 `pg_prefixes`）：页头（眉标 / 30px 标题 / 派生 `6 大洲 · 83 条前缀 · 10 个分区号` / 副标题 / 范围说明 +「呼号知识」链接、右侧双标签）、6 项吸顶大洲索引（`StickyPanel` + 原生锚点，只定位不筛选，跳转后索引项与组头 2s 亮起并清除）、一块连续前缀登记册（`ModernPanel` + 01–06 六组 83 条前缀-实体 `dl` 行，前缀 14px 等宽行动色、实体 13px 正文色，三 / 二 / 一列）、分区测验（`ModernPanel`，196px 分区号读数瓦片 + 2×2 四枚等权选项，答后按 `--right` / `--wrong` / `--muted` 标出「你的选择 / 正确答案」与判定带，答后焦点自动移到「下一题」，答前幽灵 / 答后唯一实心「下一题」；判定 + 映射的 `.md-judge-live` 是 `role="status"`，下一题在 live region 外）与「登记册完」。计数全由 `PREFIX_GROUPS` / `CALL_AREAS` 派生；`ModernPanel` 新增可选 `tabindex` / `aria_labelledby` 供跳转目标面板聚焦与关联区域名。页面专属类，别的页面不借用 |
| `.md-gloss-*` | **术语表**（`pages/glossary/modern`，设计板 `pg_glossary`）：页头（眉标 / 30px 标题 / 派生 `359 条术语 · 170 条英文缩写 · 9 个分类` / 副标题 / 范围说明 + 双静态标签）、44px 检索条（`ModernInput` 搜索 + `ChipToggle`「只看英文缩写 170」+ 口径注；窄屏同一份分类变成检索条下的横滑 Chip 行）、236px 吸顶分类索引（`StickyPanel` + `ModernPanel` + `offset=14`，00 全部 + 01–09 九类计数、底部三行总量与口径注；窄屏收起）、连续词条册（`ModernPanel`，结果条 39px 唯一 `role=status` 匹配数 + 范围 Chip + 排序口径；三列行 `40 / 1fr / 172`：编号、术语 18px 展示体 / ASCII 17px 等宽、缩写与分类圆点、英文全称 10.5px 等宽大写、解释 13.5px 正文色、别名与参见、右栏题库读数三列 `A 类 / B 类 / C 类` 只列正数并链到 `/browse`；空态 + 加载更多 + 脚注；题库加载失败显示「题库暂不可用」）。分类只筛选不清搜索；`?q=` 只读；参见跳转关闭缩写并滚到词条册；不写 URL、不落盘。现代风与像素风共用 `pages/glossary/state.rs` 的 `GlossaryState`（状态、防抖、题库加载、筛选派生、分批统计与跳转/清空动作各一份）；编号用 `ForEnumerate` 的响应式位置；`grow_cap_paged` 在筛选结果变化时按 `filtered` 复位分批、加载更多续跑。`ChipToggle` 新增可选 `count`，`ModernInput` 新增可选 `clear_label`。计数与筛选由 `ham-web-core::glossary::{page_categories, page_base_indices, page_filtered_indices}` 派生；页面专属类，别的页面不借用 |
| `.md-rst-*` | **RST 信号报告**（`pages/rst/modern`，设计板 `pg_rst`）：页头（眉标 / 30px 标题 / 派生 `R 5 级 · S 9 级 · T 9 级 · 3 条常用报告 · 2 项判读` / 副标题 / 范围说明 + 双静态标签）、5 项吸顶通道索引（`StickyPanel` + 原生锚点，只定位不筛选，跳转后索引项与目标段 2s 高亮并清除；右端「判读练习 ↓」是页面唯一入口，全宽度可见、`<640` 收紧字号；数字位同走这一套）、报告结构（599 三个数字位 + `试听 S9` + 三条常用报告行）、R 5 格横条（`ModernStepMeter` Pip）、S 9 柱（试听键 28px）/ T 9 点双列（`ModernStepMeter` Bar / Dot）、判读练习（`ModernPanel` 装听辨 9 键 S 表 + `RST 测验` 4 选 1：44px 代码 + 通道点 + 范围、答后「你的选择 / 正确答案」与判定带、计分行；判定走共享 `ChoiceDrill` 与 `ModernJudgeFeedback` / `ModernJudgeNext` / `ModernJudgeScores`，判定语气 / 判定词由 `outcome_tone` / `outcome_verdict` 派生，听辨与测验抽题走 `ham-web-core::rst::{next_signal, next_question}`，试听音量 `level_of`）。计数全由 `READABILITY` / `SIGNAL_STRENGTH` / `TONE` / `RST_EXAMPLES` 派生；不写 URL、不落盘。页面专属类，别的页面不借用 |
| `.md-morse-*` | **莫尔斯电码**（`pages/morse/modern`，设计板 `morse`）：页头（眉标 / 30px 标题 / 派生 `54 字符 · 6 专用符号 · 4 路训练 · 3 项听抄` / 副标题 / 范围说明 + 静态标签 + 页内跳转）、台面（`ui::Knob` 现代风 range 音调 / 音量 + 试听 CQ + 播放回执 + 一行字符统计）、训练台（左侧四路信道列 + 右侧单舞台，面板外壳常驻、训练器首次选中才挂载，之后 `hidden` 切换并保留输入与统计；Koch / 呼号 / 解码 / 发报，共用 `ui::Knob`、`ModernSwitchRow`、`ModernPanel`）、码表（索引 + A–M / N–Z 两列连续行 + 数字 / 标点格 + 专用符号 + 信号时值；冲孔带 `MorseTape` 按时间线逐符号 / 逐字符高亮）、三项听抄（缩语速答 + 单词抄收并排，麦克风解码通栏，复用 `ui::Table` / `BarMeter` / `Field` / `Input`）。统计读写原 6 个 `morse-*` key；`Deferred` 把码表与听抄推到首帧之后；页面专属类，别的页面不借用 |
| `.md-cw-*` | **CW 操作**（`pages/cw_op/modern`，设计板 `pg_cw_operating`）：页头（与莫尔斯共用 `09-page-head.css` 的网格页头底座；眉标 / 30px 标题 + 等宽后缀 + 派生 `10 条缩语 · 4 条要点 · 4 个阶段` / 副标题 / 范围说明与 `/morse`、`/rst` 内链 + 双静态标签、8 根键控包络装饰与注）、通联四拍面板（`ModernPanel`：提示行 + 4 个阶段 × 阶段栏 156px / 操作要点卡 216px / 缩语两列，01 发前检查 `QRL?`、02 呼叫 `CQ / DE`、03 交替与报告 `K / BK / R / RST`、04 收尾 `73 / 88 / SK`；<1024 阶段栏 136px 且要点与缩语叠在右侧，<720 单列无横向滚动，<480 标题 24px 且面板头口径保持可见；面板脚注点名 `QRL?` / `88` / `SK` 三处边界）、缩语行悬停左线转行动色 + `--md-accent-wash` 洗底（亮 8% / 暗 12%，不写死「8%」）。计数由 `CW_ABBREVIATIONS` / `CW_TIPS` / 阶段分组长度派生，阶段只是页面层呈现分组；`PHASES` 与 `CW_TIPS` 的顺序由单测锁定；设计板专用版式 / 契约 / 族级参考不进产品页；页面专属类，别的页面不借用 |
| `.md-provenance`（+ `md-provenance-ico` / `-source` / `-date`） | **溯源行**（`kit_modern::ModernProvenance`，设计板 `.s9-ec-provenance`）：书图标 + 「依据」+ 来源原文（`kt_tracked`）+ 右侧等宽核对日期，窄屏日期换行到左侧。与 `common::ProvenanceNote` 共用 `data::use_provenance` 查域和挂载词典，两套皮肤各自渲染 |
| `.md-ec-*` | **多国题库对照**（`pages/exam_comparison/modern`，设计板 `pg_exam_comparison`）：页头与 CW / 莫尔斯共用 `09-page-head.css` 网格底座，计数由 `SYSTEMS` / `TIERS` 派生。`ModernPanel` 内为 3 序位 × 3 体系语义矩阵（132px 序位栏 + 三等宽列，悬停铺 `--md-accent-wash`；`<1024` 序位栏 104px；`<720` 纵排、前置码位，表头仅视觉隐藏）。体系档案给标题和机构说明留出 9rem，放不下的徽标换行；来源复用 `.md-link`，站内普通跳转、外链新窗。矩阵提示与 CN / UK 数字口径用 `tf_around` 加粗关键词，页尾挂 `ModernProvenance`。页面专属类，别的页面不借用 |
| `.md-lc-*` | **A/B/C 类操作证权限**（`pages/license_classes/modern`，设计板 `pg_license_classes`）：共用 `09-page-head.css` 网格，右栏跨四行，30MHz 覆盖尺按内容扩宽，读屏说明独立。`ModernPanel` 内的操作证阶梯与波段矩阵共用 `RuleRow`。3 张类别卡由 `LICENSE_CLASSES`、`Class::hf_max_w` 和频率常量派生，长功率值另起一行，卡尾保留 `sr-only` 原文。6 × 3 权限矩阵由 `band_permits` 派生，保留原文；类别列头按 `learning.class` 拆前后词缀（14px 粗等宽字母 + 3xs muted 词缀），悬停走 `interaction.css` 的 `index` 签名。5 条备考要点按原文顺序编号。`<1024` 类别卡改 140px 横档、矩阵保留五列；`<720` 单列，表头仅视觉隐藏、每行显示类别码和原文标签，`ModernProvenance` 仅在本页改三行网格；`<480` 标题 24px、面板头口径保持可见（与 CW / 多国对照共用 `09-page-head.css` / `12-instrument.css` 的共享规则）。页面专属类，别的页面不借用 |
| `.md-rl-*` | **法规原文库**（`pages/radio_law/modern`，设计板 `pg_radio_law`）：共用 `09-page-head.css` 网格页头（30px 标题 + 等宽后缀 + 派生 `2 部 · 16 章 · 143 条 · 12 条关联 22 处引用（19 道题）` + 范围说明与 `#办法-30` 锚点示例）；右侧两枚静态标签（`SIG · INDEX` 按设计板源码保留，路由签名仍为 `read`）与 248px 双卷书脊（章长比例条、关联引用数，`aria-hidden` + 页头 sr-only）。280px `StickyPanel` + `ModernPanel` 目录（16 章、条号范围与本章题数，行高 30px；`<1024` 静态置顶并两列、`<720` 单列）；正文按卷、章顺序键控追加（`grow_cap`）：卷头（独立卷号，不叠加阅读签名编号 / 卷名 / 令号 / 施行日期 / 条数 / 原文照录徽标 / 官方来源 `.md-link`）、卷头题目关联 chip（12 条按条文顺序，点击跳到条文）、章头（`CH.NN` + 官文章名 + 条号范围 + 本章引用计数）、条文（84 / 72px 条号沟槽 + 三位序位 + 「题 N」；窄屏行内条号；正文 14px / 1.8 主色、`pre-line` 保留款间换行）、引用题目块（题号 + 完整题干 + 知识点 + `.md-link` 专项练习，不再 42 字截断 / Tooltip）。目录行、chip 与条文悬停在 `interaction.css` 的 `read` 签名分支（120ms 只换底色 / 描边）；路由锚点、目录与 chip 共用待跳转目标，补齐后用 `util::scroll_to_element` 定位、焦点交给条文并 2s 清除 `data-hit` 高亮。2 部 16 章 143 条与 12 条映射由 core `radio_law` 派生，条文保持中文原文、题干走 `kt_tracked`；`<1024` 隐藏书脊并单栏、`<720` 条号行内与引用块整宽、`<480` 标题 24px 且面板口径保持可见（与 CW / 多国对照 / 操作证共用共享规则）。浅色下装饰卷号用 `--md-border-control` 满足 3:1 大字对比度；设计板专用的版式状态 / 数据契约 / 族级参考不进产品页。页面专属类，别的页面不借用 |
| `.md-am-*` | **模拟模式**（`pages/analog_modes/modern`，设计板 `pg_analog_modes`）：共用 `09-page-head.css` 网格页头（30px 标题 + 等宽后缀 + 派生 `5 模式 · 4 条惯例 · 2 组对比` + 范围说明 + 双静态标签；右侧 268px 5 行带宽谱，`<1024` 收起并纵排）。`ModernPanel` 内为模式机架：6 刻度 100Hz–30kHz 共用对数轴（22px 轨道）+ 5 条模式三带（序号沟槽 44/38/26px + 身份带 + 190/150px 带宽读数 + 10px 带宽轨道 + 说明 / 特点 / 典型用途，说明 14px 主色、特点与用途两列 13px；`<1024` 文字纵排，`<720` 读数折到名称下、轨道与轴整宽、内距 13px）。边带惯例为 10MHz 分界双泳道（`<720` 纵排、分界转横向）+ 特殊波段整行 + 适用范围注；模拟 vs 数字两张 96×44 波形卡（`<720` 纵排、波形 36px）。带宽条与刻度由 core `bandwidth_marks` / `bandwidth_pos` 从带宽原文派生（范围画横条、典型值画 7px 刻度、双档双刻度），泳道波段 chips 从条文括注提取；计数全部由数组长度派生。模式行悬停走 `interaction.css` 的 `index` 签名（120ms 3% 行动色洗底、无手型）；装饰序号改用 `--md-fg-muted`（设计板 `--line-strong` 在浅色下仅 1.6:1，axe 报对比度不足）；`<480` 标题 24px 且面板头口径保持可见（与 CW / 多国对照 / 操作证 / 法规共用共享规则）。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。页面专属类，别的页面不借用 |
| `.md-atv-*` | **业余电视**（`pages/atv/modern`，设计板 `pg_atv`）：与模拟模式共用 `09-page-head.css` 的页头和 `12-instrument.css` 的面板规则。页头放三形态索引和 280px 测试卡监视器；三张 16:9 形态卡在 `<1024` 改为 200px 横排，`<720` 屏在上纵排。两把尺 `1.4fr : 1fr`（`<1024` 纵排）：ATV / SSTV 占宽条 86% / 18%，DATV 三步高 `12 / 8 / 5px`，轨道至少 31px，长说明换行；频段四站梯 `<720` 转纵向。开台清单按序号 40px、标签最少 64px、正文占余宽排列，子网格按最长标签对齐，缺少子网格时标签在列内折行；`<720` 改为 `30px + 1fr`，标签与正文分两行。`read` 签名只给形态卡加悬停底色，不给仪器标题加章节编号。数据派生、文案和回归条件见[落地与审核记录](../design/modern/s9-atv-page-redesign.md) §10–11。页面专属类，别的页面不借用 |
| `.md-mdm-*` | **现代数字模式**（`pages/modern_digital_modes/modern`，设计板 `pg_modern_digital_modes`）：与模拟模式 / 业余电视共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则。页头右侧 286px「用途分流」（分路条 + 数据 / 邮件、数字语音、共用底座三行 + 开源 / 闭源总览；`<1024` 移到页头下方铺满整宽（纵排））。模式台共用 50Hz–20kHz 对数带宽轴（9 刻度，3 个次刻度窄屏只留刻线）与两路 5 条模式卡（序号沟槽 44/38/26px + 身份带 + 248/210px 类型与带宽读数 + 10px 轨道 + 概念 / 开源与用途两列；`<1024` 读数允许换行、文字纵排（桌面 ≥1024 中文按设计板单行，英 / 西语译文超宽时在列内右对齐折行、不压身份列），`<720` 读数折到名称下、轨道与轴整宽、内距 13px）。共用底座两张概念卡（Codec2 橙线 / ARQ 蓝线 + 供给 chips），要点 5 行（`40px + 72px + 1fr`，`<720` 改 `30px + 1fr` 两行）。带宽标记、用途分路、类型 / 许可徽标与底座供给全部由 core 原文派生；数据路悬停 3% 蓝、语音路 3% 行动橙（`interaction.css` 的 `index` 签名，120ms、无手型、减弱动态时关闭）；装饰序号改用 `--md-fg-muted` 保证对比度；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾说明不进产品页。页面专属类，别的页面不借用 |
| `.md-dm-*` | **数字模式**（`pages/modes/modern`，设计板 `knowledge`）：与模拟模式 / 业余电视 / 现代数字模式共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则。页头右侧 286px「类型分族」（语音 / 数据拆分条 26.32% / 73.68%、图例、2 列 7 种计数第 7 项通栏、数值带宽范围 `6 Hz — 12.5 kHz` 与最窄 / 最宽；`<1024` 移到页头下方铺满整宽（纵排），图例改 2 列等宽网格铺满卡片）。模式图谱共用 5Hz–20kHz 对数带宽轴（4 个刻度 8.36% / 36.12% / 63.88% / 91.64%）与语音 5 / 数据 14 两族 19 条模式行（序号沟槽 44/38/26px + 身份带（名称 15px、缩写 mono、类型徽标）+ 224/188px 带宽读数 + 13px 说明 + 10px 轨道；数值读数画 7px 刻度、双档两个刻度、4 条文字读数只画基线并标「文字读数」；`<720` 读数折到身份下、轨道与轴整宽、内距 13px）。按用途选模式 7 张索引卡（2 列第 7 张通栏，`<720` 单列；标题右侧派生模式缩写 chips、整句原文照录）。分族、类型计数、数值范围、每行刻度与用途 chips 全部由 core 原文派生；语音悬停 3% 行动橙、数据 3% 蓝、用途卡 3% 行动橙（`interaction.css` 的 `index` 签名，120ms、无手型、减弱动态时关闭）；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾说明不进产品页。页面专属类，别的页面不借用 |
| `.md-mdt-*` | **调制理论**（`pages/modulation_theory/modern`，设计板 `pg_modulation`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 300px 载波监看（A / f / φ 三条 132×40 波形 + 调制指数深浅刻度；`<1024` 移到页头下方铺满整宽，波形按容器宽度重绘、高度上限 18px，`<720` 收起）。调制链 6 概念按 2 输入 → 1 调制 → 2 输出 + 1 尺度就位（5 列输入 / 箭头 / 调制 / 箭头 / 输出 + 整行尺度卡；`<1024` 列距收窄，`<720` 2 列矩阵并隐藏箭头）。调制方式按幅度 / 频率 / 相位分 3 组（组头参数名 / 英文 / 速记 / 条数；每行 34 / 158 / 118 / 164 / 1fr：序号 / 名称与参数徽标 / 关键参数 / 波形或 DSB·SSB 双小频谱 / 说明；`<1024` 说明落第二行，`<720` 单列）。带宽与频谱 4 行（图例 + 34 / 200 / 190 / 1fr 公式与频谱布局 + 说明；`<1024` 频谱列收窄、`<720` 单列）。FM 四效应 2×2 方向图卡（`<720` 单列，图高 112 / 76px）；检波 4 行（30 / 42 / 170 / 1fr，图标 38px，`<720` 改两行）；要点 4 行（40 / 64 / 1fr，`<720` 改 `30px + 1fr`）。计数、参数分组、调制链角色、波形 / 频谱 / FM 图与检波图标均为由 core 原文派生的呈现；页面无新增控件、无悬停动作；`read` 签名不给仪器标题加章节编号；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。页面专属类，别的页面不借用 |
| `.md-dcm-*` | **数字通信原理**（`pages/digital_comms/modern`，设计板 `pg_digital_comms`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 320px 星座监看（BPSK / QPSK / 16QAM 三个 72×48 小星座 + 每符号 1 / 2 / 4 bit + `Rs × log₂M = Rb`、`Eb/N0 · 与带宽无关`；`<1024` 移到页头下方铺满整宽，星座按容器宽度重绘、高度上限 38px，`<720` 收起）。概念对读 4 组 2×2 关系卡（序号 + 连接语 + 左右节点角色 / 双语术语 / 原文；`<1024` 单列，`<720` 节点上下排、箭头旋转 90°）。调制阶梯四档（1 bit 4 方式、2 / 3 / 4 bit 各 1 条；每行 30 / 170 / 120 / 1fr：序号 / 名称与比特徽标 / 54px 星座或波形 / 说明；`<1024` 图形与说明占第二行，`<720` 单列、图形 46px）。公式尺香农通栏 + 2×2（17 / 20px 等宽读数 + 64 / 112px 方向图；`<720` 单列、香农纵排、图高 72px）。编码谱系三族（9 格编码块 + 族名 / 英文 / 族注 / 条数；行 30 / 190 / 240 / 1fr；`<1024` 改三列两行，`<720` 单列）。弱信号两组（短帧 3 卡 / 长积分 2 卡；6 列网格 2 / 3 跨列；`<1024` 2 列且短帧末条通栏，`<720` 单列）。数字链路发端 4 卡 → 虚线无线信道 → 收端 2 卡（`<1024` 两侧各 2 列，`<720` 单列、TX / RX 横排）。要点 5 行（40 / 64 / 1fr，子网格按最长标签对齐；`<720` 改 `30px + 1fr` 两行）。概念配对、每符号比特分组、编码三族、弱信号两组、链路两侧、星座 / 波形 / 曲线与标签均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号；页面无新增控件与悬停动作；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。页面专属类，别的页面不借用 |
| `.md-lor-*` | **LoRa / Meshtastic / AREDN**（`pages/lora/modern`，设计板 `pg_lora`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 320px 三种数据网身份梯（AREDN → Meshtastic → LoRa 三行：序号 / 角色 · 小标 / 法律身份；`<1024` 移到页头下方铺满整宽，`<720` 收起）。身份三读 3 卡（LoRa / Meshtastic / AREDN：序号 / 角色 / 身份标签、84×58 形态示意（chirp 曲线 33 点 / 网状 6 边 5 点 / 骨干 2 框 1 节点）/ 名称与英文全称 / 原文 / 三条事实标签；`<1024` 单列，`<720` 图形 72×52）。调制台 1.35fr : 1fr : 1fr 三旋钮（SF 内嵌 SF7→SF12 六阶阶梯：每符号 2^SF 个码片 / 相对符号速率 1×→1/32、125 kHz 下 SF11 / SF12 金色提示低速率优化；BW 窄→宽梯度条与两端读法；CR 4/5→4/8 格子与冗余位）+ 通栏低速率优化提示（`<1024` SF 通栏 + BW / CR 两列，`<720` 单列）。频段与法律身份：频段尺 10 / 18 / 8 跨距（430–440 内按 30.5% / 17.4% 嵌 ISM 绿条、470–510 绿、868 / 915 虚线；`<720` 三段纵排）+ 4 张执照卡 2×2（序号 / 频段大字 + MHz / 执照徽标 / 法律身份 / 功率·适用 / 原文；`<720` 单列）。要点 5 行（与调制理论、数字通信原理共用 `ModernTipsPanel` 和 `12-instrument.css`，子网格按最长标签对齐；`<720` 改 `30px + 1fr` 两行）。身份拆分、SF 阶梯、带宽两端、编码率、执照分组、频段尺内嵌位置、形态图形与标签均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号；页面无新增控件、链接、悬停动作或页尾外壳块；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾面板不进产品页。页面专属类，别的页面不借用 |
| `.md-dsp-*` | **数字信号处理基础**（`pages/dsp_basics/modern`，设计板 `pg_dsp`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头计数按组换行，右侧 308px 采样监看（连续正弦 / 虚线与等间隔竖线 / 四电平阶梯三条迹线 + `fs > 2 · fmax` 闸与 `0 / 2·fmax / fs` 刻度；`<1024` 移到页头下方铺满整宽，迹线按容器宽度重绘、高度上限 22px，`<480` 收起）。四个站：左轨 196px（编号 / 站名与英文 / 速记 / 概念条数）+ 右侧 2 列概念卡（编号 / 双语术语 / 角色标签 / 原文；`<1024` 左轨变站头条、概念卡仍 2 列，`<720` 单列）。采样与量化：5 行 30 / 250 / 152 / 1fr（序号 / 名称与等宽公式 / 高度随内容扩展的方向小图 / 说明），SNR 与 DR 标「同式」，行下接位数阶梯（8 / 12 / 16 位约 50 / 74 / 98 dB 的等比柱；`<1024` 小图落说明上方，`<720` 单列）。窗函数：图例 + 5 行 28 / 132 / 150 / 210 / 1fr（序号 / 窗名与包络 / 主瓣格与原文 / −60→0 dB 旁瓣尺 / 旁瓣与适用；Flat-top 旁瓣留 —）+ 取舍轴（`<1024` 说明落第二行，`<720` 纵排、窗形 120px）。滤波器：2 通用 + 2 专用组（组头 + 2 列卡：序号 / 名称与角标 / 54px 相位或响应小图 / 2×2 读数与特点、说明；`<720` 卡片单列，`<480` 读数单列）。典型 SDR 接收链：6 站 + 5 箭头横排（序号 / 域标签 / 40px 形态迹线 / 步骤名 / 说明 / 交叉引用；`<1024` 3 列 × 2 行并收起箭头，`<720` 单列）。要点 5 行（与调制理论、数字通信原理、LoRa 共用 `ModernTipsPanel`）。四站与角色、公式小图、位数阶梯、窗形与刻度、滤波器读数与响应、链路域标签与交叉引用均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号；页面无新增控件、输入或悬停动作；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。页面专属类，别的页面不借用 |
| `.md-dvn-*` | **数字语音组网**（`pages/dv_network/modern`，设计板 `pg_dv_network`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题 / 数字信号处理基础共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 300px 两族分列卡（`两族分列 / FAMILIES` + 总数 7、4:3 分色条 57.14% / 42.86%（由条数派生）、数字语音 4 声码器 + 通话组 / 模拟语音 3 VoIP · 无通话组、底部「数字 4 / 模拟 3 · 两族不混排」；`<1024` 移到页头下方铺满整宽）。五块面板按族分色 2px 左轨：数字语音网络（4 跳链路 电台 → 中继 → 网关 / 节点 → 反射器 / 网络 + 载荷「声码器 + 通话组」、2×2 网络卡：序号 / 16px 网络名 / 厂商徽标、入口 chip、说明原文；`<720` 链路 2×2、连接隐藏保留跳内标签、卡单列）、DMR 机理（60 ms 两时隙帧条、3 条机理行 26 / 208 / 1fr 各带两时隙块 / 16 格色码 / TG·单呼 chips 形状、Tier 竖向轨 20 / 104 / 1fr 三级且仅 Tier II 填蓝）、数字族接入要点 4 行、模拟中继联网（4 跳链路 电台 → 中继或单台 → 网关节点 → 互联网 + 载荷「模拟语音 · 无通话组」、3 列网关卡：序号 / 名称 / 类型徽标、说明、底部身份 chips）、模拟族联网接入要点 5 行；要点行与调制理论 / 数字通信原理 / LoRa / DSP 共用 `ModernTipsPanel`（标题、口径可覆盖，可带脚注；数字族标签蓝 / 模拟族橙，`<720` 正文保持 13px）。两族链路、载荷、入口、徽标色调、帧条与色码形状、Tier 标签、身份 chips 与要点标签均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号，只给网络卡 / 网关卡 120ms 边框悬停；页面无新增控件、输入或悬停动作；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。页面专属类，别的页面不借用 |
| `.md-sp-*` | **特殊传播方式**（`pages/special_prop/modern`，设计板 `pg_special_prop`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 340px 三层分层仪（`路径分层 / SECTION` + 层数 + A 地外 / B 电离层 / C 对流层三行：组码 22px 方框 / 层名 14px / `2 · A1 A2`；`<1024` 落到页头下方整宽，`<720` 压成三段小尺并隐藏表头与底注）。01 六条路径（`ModernPanel`，`01 六条路径 / SIX PATHS` + `6 种方式 · 3 层路径` 口径）：A 地外 / B 电离层 / C 对流层三组（22×22 组码 + 组名 17px `h3` + 英文 10px + 条数 + 描述），每组两卡并排（`<720` 单列）：编码 12px + 类别标签 + 峰值标签 / 420×120 共享层线剖面（三条层界虚线 + 地面实线，按 SVG 自身宽高比重绘 `sp_trace_geometry` + `use_svg_size`、非缩放描边，不再用 `preserveAspectRatio="none"`；`<720` 96px、`<480` 84px）/ 卡名 19px `h4`（`<720` 18px、`<480` 17px）+ 英文 / `原理` 整句 13.5px / 带 2px 组色左轨的 `特点` 判读块（卫星转发为虚线边指针）+ 读法键 12px；`<480` 峰值独占一行右对齐）+ 脚注。组色金 / 蓝 / 绿只用于组码 / 卡码 / 类别标签 / 峰值 / 轨道与剖面；分层、编码、峰值与读法键来自 core 派生元数据（`SP_GROUPS` / `SP_MODE_META`），计数由数组长度派生；`read` 签名不计章节号（面板标题自带 01），页面无控件、链接、悬停动作与页级动效；页头与 01 同在首帧（唯一内容块，无 `Deferred`）；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-ms-*` | **流星散射**（`pages/meteor_scatter/modern`，设计板 `pg_meteor_scatter`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（面板不带脚注）。页头右侧 340px 余迹剖面仪（`余迹剖面 / TRAIL` + `90–105 km`；`<1024` 落到页头下方整宽，`<720` 收起完整剖面与 burst、换成高度随译文变化的三段尺 `90–105 km 余迹 / 15 秒周期 / burst 一次交换`，保留读图注）。剖面 340×138 示意小图按 SVG 自身盒子的宽高比重绘（`fit_svg_geometry` + `ResponsiveGlyph`，非缩放描边；高度 112px、`<900` 104px），15 格 burst 条前 2 格点亮表示一次 15 秒周期里的交换。01 四概念卡（2×2，`<900` 单列；编码 12px + 英文 10px / 术语 17px `h3`（`<480` 16px）/ 说明 13px / 底部蓝色读法键）。02 12 月年历（12 等宽月份格、S1–S6 交替两档高度、英仙座金线）+ 6 行台账（左轨 S 码 + 月份 + 英文缩写 / 名称 `h3` + 读法键 chip / 峰值时段 / 说明；`<720` 左轨 40px，`<480` 取消 chip 自动左外距，空间不足时换行）+ 年历读图注。03 四行要点（编号 / 标签 / 正文；标签列中文 40px、英西语 6rem；`<720` 编号与标签一行、正文下一行整宽）。04 活动日历出口（行动色 3px 左轨、44px 日历图标、时刻表说明与边界句、44px 高 `/events` 站内链接、右栏 `/events` + 活动日历读数；`<720` 纵排）。04 出口是页面唯一链接；`read` 签名不计章节号；`<480` 标题 24px 且面板口径保持可见；首屏挂页头 + 01 + 02，03 / 04 各包 `Deferred`；操作编号 11px / burst 刻度 10px / 概念读法键读数 12.5px / 读法键 chip 英西语 10.5px（中文含汉字保持 12px），中文界面下含中文小字 ≥ 12px；页头范围说明与年历读图注的场次数由 `METEOR_SHOWERS` 长度派生。页面专属类，别的页面不借用 |
| `.md-au-*` | **极光通信**（`pages/aurora/modern`，设计板 `pg_aurora`）：与其他仪器页共用 `09-page-head.css` 的网格页头、`12-instrument.css` 的面板与脚注规则，`interaction.css` 的 `read` 签名不计面板章节号。页头右侧 340px 极光椭圆仪（`极光椭圆 / OVAL` + `65°–70°`；`<1024` 落到页头下方整宽，720–1023 为左图右文两栏：椭圆示意固定 211×132 居左，图例改 2 列等宽网格与 Kp / 注占满右栏；`<720` 收起完整椭圆仪、换成高度随译文变化的三段尺 `65°–70° 地磁纬度 / Kp ≥ 5 地磁暴 / 50 / 144 主用 MHz`，三段尺带 `role="group"` 与三语 `aria-label`）：240×150 固定 `viewBox` 地磁极俯视示意小图（`preserveAspectRatio` 默认等比居中，CSS 锁 240:150、宽上限 211.2px、高 132px，不随容器横向重绘；非缩放描边），含三层纬圈、65°–70° 绿环带、Kp ≥ 5 南扩蓝虚线与粒子注入短线；图例保留绿块 / 蓝虚线两档，Kp 0–9 十格刻度 5–9 为金色。`[data-tone='blue']` 的语义色走 `--md-blue`。01 六概念卡（2×3，`<720` 单列；编码 12px + 英文 10px / 术语 17px `h3`（`<480` 16px）/ 说明 13px / 底部虚线分隔的蓝色读法键）。02 四行波段台（VHF → UHF 轴注「不是频率线性轴」；行内 96px 波段与频率读数轨 + 说明 + 角色 chip，`<720` 76px / 20px，`<480` 波段轨跨两行、说明与角色上下排并隐藏轴注中段；面板口径 `4 个波段 · 50 → 432 MHz` 由 `AURORA_BANDS` 派生；角色 chip 只用于扫读不构成排序）。03 四判据卡（2×2，`<720` 单列；编码 + 提示词 / 25px 首行读数 + 单位 / 指标名 `h3` / 说明）+ 判读链（太阳风速度 → Bz → Kp 指数 → 极光预报，`<480` 两列且箭头隐藏；脚注声明不是预报模型）+ 面板脚注 `md-panel-foot`。04 五行操作要点（编号 / 标签 / 正文；标签列中文 44px、英西语 6rem；`<720` 编号与标签一行、正文下一行整宽）。首屏挂页头 + 01 概念卡，02–04 各包 `Deferred`；操作编号 / 英文名 / 波段编号与频率 / 椭圆 SVG 刻度保持设计字号（10–12px），中文界面下含中文小字 ≥ 12px；名称与读数取自 `AURORA_CONCEPTS` / `AURORA_BANDS` / `AURORA_FORECAST` / `AURORA_TIPS`，派生元数据在 `ham_web_core::aurora`。页面专属类，别的页面不借用 |
| `.md-eme-*` | **EME 月面反射**（`pages/eme/modern`，设计板 `eme`）：与其他仪器页共用 `09-page-head.css` 的网格页头、`12-instrument.css` 的面板与脚注规则，`interaction.css` 的 `read` 签名不计面板章节号。页头右侧 340px 地月地链路仪（`地月地链路 / PATH` + `A → MOON → B` + 340×152 去程蓝虚线 / 回程橙虚线 / 月球盘示意 + 三个固定量 `384 400 平均月距 km` / `250 dB+ 往返损耗` / `Q65 弱信号模式` + 读图注；`<1024` 落到页头下方整宽、SVG 高 132px，`<720` 收起完整链路仪、换成高度随译文变化的三段尺 `384 400 km 平均月距 / 250 dB+ 往返损耗 / Q65 弱信号模式`，三段尺带 `role="group"` 与三语 `aria-label`）。01 计划器（`8 档频段 · 4 项输入 · 此刻读数`）：频段键 8 枚（`ChipGroup` + `Chip`，144 默认选中，`<1024` 4 列、`<480` 2 列，层外网格覆盖 `ChipGroup` 自带 flex）+ 参数表单（本台网格 / 对方网格 / 最低仰角，`ui::Field` / `Input` / `Button`，最低仰角带 `°` 单位块）+ 此刻读数（`role=status`，6 格读数 + 三句读数说明；缺网格显示原因）。02 仰角剖面（`0–24 h × 0–90°`，`profile_shape` 派生各段窗口阴影 / 门槛虚线 / 只连地平线之上连续采样点的曲线 / 峰值点，`ResponsiveGlyph` 重绘）+ 桌面六列 / `<900` 2 × 3 行卡时刻表（`data-label` 生成上方标签，数值独占一行）。02 / 03 共用相对查询时刻的小时轴。03 本台橙轨 / 共同蓝轨两块 24 h 窗口条（`window_bar` 百分比定位 + 截断金轨注记）+ 非法 / 无窗口分支 + `radio.eme-note` 口径。04 五概念卡（2 列第 5 张整行，`<900` 单列；编码 12px + 英文 10px / 术语 17px `h3`（`<480` 16px）/ 说明 13px / 蓝色读法键）。05 三行设备要求台账（96px 编号与项目 + 要求大字 + 说明 + 摘录 chip；`<720` 上下排、左轨移到行上）。06 三行操作要点（编号 / 标签 / 正文；标签列中文 44px、英西语 6rem；`<720` 编号与标签一行、正文下一行整宽）。首屏挂页头 + 01 计划器，02–06 各包 `Deferred`；中文界面下含中文小字 ≥ 12px；概念 / 要求 / 要点与计划器计算取自 `ham_web_core::eme` / `eme_plan`，派生元数据在 `ham_web_core::eme`。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-wp-*` | **WSPR 弱信号传播报告**（`pages/wspr/modern`，设计板 `pg_wspr`）：共用 `09-page-head.css` 网格页头、`12-instrument.css` 面板与脚注规则，`interaction.css` 的 `read` 签名不计面板章节号。页头右侧 340px 链路仪在 `<1024` 整宽重绘（高度封顶 150px），`<720` 只留同一组 `.md-wp-link-read` 读数，`1 mW` 单位不转大写。01 三概念卡在 `<1024` 纵向成链；02 报告链由桌面四列变为平板 2 × 2，极窄屏按可用宽度自动换列；03 功率下限与四行要点在 `<900` 纵排，第 4 行单独标明使用边界。首屏挂页头与 01，02–03 各包 `Deferred`。原文与派生元数据在 `ham_web_core::wspr`，细节见[落地记录](../design/modern/s9-wspr-page-redesign.md) §11。页面专属类，别的页面不借用 |
| `.md-rt-*` | **RTTY / PSK31**（`pages/rtty/modern`，设计板 `pg_rtty`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题 / 数字信号处理基础 / 数字语音组网共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 300px 双通道监看（`双通道监看 / DUAL TRACE` + `波形示意`；RTTY 45.45 波特 / 170Hz 频移的双音方波、PSK31 31.25 波特 / 窄带的相移正弦；`<1024` 移到页头下方整宽，迹线按容器宽度重绘、高度上限 26px）。模式带：0–70 波特线性速度尺（0 / 31.25 / 45.45 / 62.5 / 70，西语刻度用逗号小数 `31,25 / 45,45 / 62,5`；`<720` 隐藏 70 文字保留刻度）+ 5 条模式行 44 / 1fr / 188px（序号 + 名称 / 别名 / 族标签 + 读数 + 轨道 + 说明原文；键盘模式主读数的数字与刻度共用 core `baud` + `rt_baud_label`，单位走 `knowledge.rt-rate-value` 模板；PSK63 后插入 `WEAK SIGNAL` 分隔行，JT65 周期虚线与 JS8Call 12 格帧条不走波特轴；`<1024` 读数 150px，`<720` 单列、读数在名称下）+ 脚注。下半版 1.25 : 1（`<1024` 单列）：波段梯 5 行（刻度点 / 波段徽标 / 频率 + 40m `中国` 标签 / 用途原文）+ 操作纸条 4 条（冲孔边 + 序号 / 操作域标签 / 条文 + 关键词 chip）。监看迹线、族标签、读数摘要、速度尺定位、弱信号轨道、波段徽标、中国标签、操作域与关键词 chip 均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号，只给模式行 120ms 3% 行动色洗底悬停；页面无新增控件、输入或悬停动作；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。页面专属类，别的页面不借用 |
| `.md-ft8-*` | **FT8 / FT4**（`pages/ft8/modern`，设计板 `pg_ft8`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题 / 数字信号处理基础 / 数字语音组网 / RTTY / PSK31 共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 356px 的 60 秒时隙盘（外圈 4 段 FT8 / 内圈 8 段 FT4 / 每 5 秒刻度共 12 根、每 15 秒 4 根主刻度 / 金色指针在 8 s；`<1024` 移到页头下方、时隙盘整宽，三行图例改横向 `flex-wrap` + `justify-content: space-between` 铺满时隙盘右侧余宽；`<720` 盘居中置顶并收到 96px，图例独占整行铺满并自然换行；盘 SVG 固定 120×120 等比 116 / 96px 方盒，不按宽度重绘或拉伸）。主时基（`data-slot="slot-clock"`）：左 UTC 本机时钟 34px（`<1024` 28px、`<720` 26px）+ LIVE 刷新状态 + 读图提示，右两条 60 秒带（FT8 4 格 / FT4 8 格共用 `:00 :15 :30 :45 :60` 轴；当前格按 0.1 s 剩余与进度填充，进度宽度走 `kit_modern::width_style`，格号走 core `minute_cell`），`<720` lane 纵排为 id / track / read。QSO 序列台：说明 / 角色 chip（`ChipToggle` + `md-ft8-role`，选中橙框洗底）/ 场景三格 / 记录 + 回合两栏（0.9 : 1.4，`<1024` 纵排）+ 7 个候选（`ui::Button` 换皮 `md-ft8-choice`，末项 `:last-child` 跨两列）+ `Field` + `Input` 自输入（32px 等宽小字）+ 正确 / 判错 / 结算三态实测只显示当前一条。双模式盘 2×2（`<720` 单列）：FT8 / FT4 带音梳（8 根高亮第 4 根 / 4 根高亮第 2 根），时间同步 / 软件前置卡用 26px 大字（`≤1 s` / `CAT`）与关键词 chip。下半版 1.25 : 1（`<1024` 单列）：频段尺 11 个频点两列（左 6 右 5，`<720` 单列 11 行；6m / 2m 点与徽标紫标）+ 开台四检 4 行（操作域 / 关键词 chip，序号方框）。时隙盘、音梳、波段徽标、VHF 判定、操作域与关键词 chip 均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号；页面控件只有练习的角色 chip / 新一轮 / 7 个候选 / 输入框 / 发送，无站内链接与页面级悬停动作；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-sdr-*` | **软件定义无线电 SDR**（`pages/sdr/modern`，设计板 `pg_sdr`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题 / 数字信号处理基础 / 数字语音组网 / RTTY / PSK31 / FT8 / FT4 共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（三块面板不带脚注）。页头右侧 318px 频谱 · 瀑布监看（20 根频谱柱含 2 根峰值柱 + 5px 周期瀑布条纹 + 12px 载波竖带 + 132×32 I/Q 双曲线，角标「示意 · 非实测读数」；`<1024` 移到页头下方铺满整宽，I/Q 曲线按容器宽度重绘、高度上限 26px，`<480` 收起）。概念链 5 站横排（站号 01–05 / 角色 / 术语 + 英文小标 / 40×40 形态小图 / 说明 / 分段，站间 1px 连线与箭头；`<1024` 2 列 + 末站跨列并隐藏连线、形态图限宽 320px 居中，`<720` 单列宽卡左文右图 168px，`<480` 回纵排；图例「原理 3 → 硬件 1 → 显示 1」与读图提示）。软件台左接收 4 张 2×2 + 右数字模式 1 张（`<1024` 纵排并改上边框；`<720` 单列）。在线收听 4 行（序号 + 名称 / 说明 + 站点 / 覆盖 / 方式三列读数，缺项写 — 并带提示；`<1024` 两行网格、字段落说明下方，`<720` 字段两列）+ 虚线 SEE ALSO（两条站内链接到 `/sdr-map` 与 `/sdr-waterfall` 与一行范围注）。链序 / 角色 / 分段 / 形态图 / 身份色、平台标签、在线三列与监看柱均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号；页面无新增控件与悬停动作（只有两条 SEE ALSO 站内链接）；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-gnu-*` | **SDR 硬件与 GNU Radio**（`pages/gnuradio/modern`，设计板 `pg_gnuradio`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题 / 数字信号处理基础 / 数字语音组网 / RTTY / PSK31 / 软件定义无线电 SDR / FT8 / FT4 共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 318px 接线板（01 RIG 6 / 02 BLOCK 5 / 03 RUN 4 三档计数 + 四个无名方块与 1px 连线，角标「流图示意 · 非实测读数」；`<1024` 落到页头下方整宽）。选型架 3 条类型栏（接收 3 / 收发 2 / 收发一体 1：左轨 116px 序号 / 类型名 / 英文缩写与条数，右侧 4 列端口行：端口小图 / 名称 + 定位标签 / 覆盖 / 说明；`<1024` 类型轨变栏头横条，`<720` 机型行变卡片、端口跨三行、覆盖改行内，`<480` 再收左内距）。流图台左 340px 示例画布（10px 点阵底、4 个节点「信号源 → 低通 → 解调 → 音频输出」与端口 / 11px 输出连线，汇节点加宽 1.3 倍）+ 右 5 个概念积木（2 列、第 5 个跨列且桌面左名右文，`<1024` 单列）。上手链 4 站竖向轨道（26px 圆环序号 / 132px 阶段名 + 英文小标 / 说明；`<720` 阶段名落到说明上方、英文小标改行内）+ 脚注。类型分栏 / 覆盖 / 定位标签 / 概念角色 / 流图节点 / 阶段名均为呈现派生；`read` 签名不给仪器标题加章节编号；页面无控件与悬停动作；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-apr-*` | **APRS 自动位置报告系统**（`pages/aprs/modern`，设计板 `pg_aprs`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题 / 数字信号处理基础 / 数字语音组网 / RTTY / PSK31 / 软件定义无线电 SDR / SDR 硬件与 GNU Radio / FT8 / FT4 共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 318px 台站链（GPS → TX → DIGI → IGATE → NET 五节点与竖轨，读图提示「只示意流向」；`<1024` 落到页头下方五列横排，`<720` 随操作区收起）。报告链：APRS 导语（01 / 系统 / 英文全称 / 原文）+ 4 张链路卡（定位 02 · 信标 03 · 数字中继 04 · IGate 05，序号 / 角色词 / 英文小标 / 名称 / 原文 / 交接读数）+ 3 枚 22px 细线箭头（`<1024` 2×2 并隐藏箭头，`<720` 单列）+ 脚注。频率台：144.3–145.2 MHz 频率尺（10 根刻度含 4 根带标签主刻度、4 个频点、144.640 双环点标共用，绘制区 `.md-apr-rail-plot` 为 `role="img"` 带完整读屏名，标题 / 范围注 / 脚注留在图外可读；`<480` 频点与区域标签按奇偶分两行）+ 4 张频点卡 2×2（22px 等宽频点 / MHz / 区域数 · 共用，144.640 中国 + 日本两行原文；`<720` 单列）。用法台 4 张卡（轨迹 / 气象 / 文本 / 应急形态小图 58px、`<720` 52px；`<1024` 2×2，`<720` 单列）+ 脚注。链序 / 角色 / 交接读数 / 同频分组 / 区域名 / 频率尺位置 / 形态图标 / 台站链均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号；页面无控件、链接与悬停动作；各层字号按原型（西文微标签 9.5–10.5px，含中文小字中文界面 ≥ 12px）；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-sv-*` | **SSTV 慢扫描电视**（`pages/sstv/modern`，设计板 `pg_sstv`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 296px 接收屏（`接收屏 / RX FRAME` + `逐行显影 · 示意`；16:9 屏内扫描线以上已显影、以下只留扫描行，下方 `VIS / SYNC / PIXELS` 信号条与读图提示；`<1024` 落到页头下方铺满整宽（接收屏 SVG 按容器宽度重绘，viewBox 随宽度变化、高度上限不变））。四概念索引 4 列（编号 + 术语，`aria-hidden`；各档均允许列内折行，`<720` 2 列）。扫描解剖 4 列概念卡（图示 120×64 整帧 / 变频音 / 同步脉冲 / VIS 位格 + 编号 / 术语 / 派生标签 + 12.5px 说明原文；`<1024` 2×2，`<720` 单列横排 96px 图左文右）。模式尺：0–270 秒线性时间轴（0 / 60 / 120 / 180 / 240 / 270，`<720` 隐藏 270 文字保留刻度）+ 8 条模式行 44 / 1fr / 196px（序号 + 名称 / 族标签 + `分辨率 · 时长` 读数 + 全宽时间条 + 13.5px 说明原文；族色 Robot 橙 / Martin 蓝 / Scottie 紫 / PD 绿，位置共用 core `sstv_time_pct`；`<1024` 38 / 170px，`<720` 26px 单列、读数在名称下、时间条整宽）。下半版 1 : 1.08（`<1024` 单列）：波段梯 5 行（侧带色点 / 波段徽标 / `MHz（LSB / USB）` 整句 + 侧带 chip；`<720` 隐藏 chip）+ 接收条 4 条（序号 / 操作域标签 / 12.5px 条文 + 关键词 chip，左边缘 2px 域色；`<720` 纵排）。概念图示、概念标签、族标签、时间尺、波段徽标、侧带 chip、操作域与关键词 chip 均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号，只给模式行 120ms 3% 行动色洗底悬停；页面无控件、链接或其他悬停动作；`<480` 标题 24px 且面板口径保持可见。数据派生、文案和回归条件见[落地与审核记录](../design/modern/s9-sstv-page-redesign.md) §10–§10.2。页面专属类，别的页面不借用 |
| `.md-ws-*` | **气象卫星接收**（`pages/weather_sat/modern`，设计板 `pg_weather_sat`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 292px 过境窗（`过境窗 / PASS WINDOW` + `示意 · 非预报`；280×156 屏内 AOS → TCA → LOS 虚线弧与 `PASS · 10–15 MIN` 窗口条 + 示意注；`<1024` 落到页头下方铺满整宽（过境窗 SVG 按容器宽度重绘，viewBox 随宽度变化、高度上限不变））。两频段索引 2 项（频段徽标 + 标题，`aria-hidden`）。APT 解码台（唯一实心按钮，4 段 46px 图标 / 文案 / `LOCAL WAV → IMAGE` / 按钮，2px 行动色左边；`<720` 两行、按钮整宽 40px、隐藏标记）。过境序列 5 步卡（节点 ①–⑤ + 相位标签 + 名称 + 12.5px 描述 + ③④⑤ 可选链接；相位 prep / listen 金 / capture 橙，`<1024` 单列节点在左）。卫星架两段（137 MHz 4 行 / 1.7 GHz 2 行）：段头 + 频点尺（与轨道同宽 300px，`<1024` 200px + 1fr，`<720` 整宽）+ 6 行 `210 / 300 / 1fr`（标识 + 信号 tag / 可选「历史参考」、频点 + 10px 轨道、12.5px 说明；`<1024` 两段、`<720` 单列）。信号色 APT 橙 / LRPT 蓝 / HRPT 紫 / HRIT 绿；NOAA-18 标记退到线色；位置共用 core `weather_sat_marks`。下半版 1.14 : 0.86（`<1024` 单列）：术语 2×2 四张图示卡（64×48 图示 / 术语 / 派生标签 / 12.5px 说明；`<720` 单列横排 84px 图左文右）+ 接收条件 4 行（序号 / 域标签 + 关键词 + 12.5px 条文，左边缘 2px 域色；`<720` 纵排）。频段分组、频点尺、相位、术语标签 / 图示、域与关键词、过境窗均为呈现派生；`lab` 签名无页级动作，只有解码台按钮 / 链接悬停与焦点；`<480` 标题 24px 且面板口径保持可见。数据派生、文案和回归条件见[落地与审核记录](../design/modern/s9-weather-sat-page-redesign.md) §11。页面专属类，别的页面不借用 |
| `.md-pkt-*` | **Packet Radio 分组无线电**（`pages/packet/modern`，设计板 `pg_packet`）：与模拟模式 / 业余电视 / 现代数字模式 / 数字模式 / 调制理论 / 数字通信原理 / LoRa 专题 / 数字信号处理基础 / 数字语音组网 / RTTY / PSK31 / 软件定义无线电 SDR / SDR 硬件与 GNU Radio / APRS / FT8 / FT4 / SSTV / 气象卫星接收共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 330px 帧预览（`帧预览 / FRAME PREVIEW` + `AX.25 · 7 FIELD` + 7 格帧带，首尾 0x7E 橙、地址蓝 + `0x7E 定界 · NRZI · 比特填充 · CRC-16`；`<1024` 落到页头下方整宽，`<720` 随操作区收起）。协议栈（2 张协议卡：序号 / 角色 chip / 英文小标 / 名称 18px / 12.5px 原文 / 58px 形态图 260×60 / 读数；`<720` 单列；AX.25 帧卡 19px 名称 + `7 FIELD` + 7 格帧带 F01–F07，`<900` 4+3 折行，`role="img"` 带完整读屏名 + 13px 原文 + 底部等宽注）+ 脚注。台站链 3 卡 + 2 枚 36px 细线箭头（`role="list"` / `listitem`，`<1024` 隐藏英文小标，`<900` 纵排并隐藏箭头，`<720` 内距 13px）+ 脚注。速率台：07 导语（3px 橙左轨 + 橙洗底 + 两枚 chip；`<1024` 两行网格）+ 300 / 1200 / 9600 三档（`<900` 三行、色条移左轨，`<480` 四列收紧）+ 非线性注 + Bell 202 / G3RUH 两卡（`<900` 单列）：Bell 202 双音屏（mark / space 两行波形，`<480` 标签列 88px）+ 10 位帧（起始位 / 停止位各占 2 份，至少容纳完整译文，8 个数据位等分余量；Bell 202 的 mark / space 标签走界面词条）；G3RUH `DATA → 直接 FSK → 电台 9600 接口` 流程（`<480` 纵向）+ 32px 方波 + 脚注。应用载荷 3 卡（`PAYLOAD 01–03` + 载荷标签 + 58px 位置 / 公告板 / 邮件形态图 + 名称 + 原文；`<720` 单列）+ 脚注。操作纪律 4 行（30 / 92 / 1fr / auto，`<900` 关键词落到正文下，`<720` 序号跨三行、右列纵排；第 4 条频率金色强调）+ 脚注。协议分组、帧字段、台站链、档位、AFSK / 直接 FSK 示意、应用形态与操作域均为由 core 原文派生的呈现；`read` 签名不给仪器标题加章节编号；页面无控件、链接与悬停动作；中文界面下 9.5–11.5px 小字抬到 12px；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-fr-*` | **常用频率**（`pages/frequencies/modern`，设计板 `pg_frequencies`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 340px 频点分布（`频点分布 / INVENTORY` + 总数 + 6 行组号 / 可换行短名 / 6px 计数条 / 条数 + 读图提示「条形只表条数，不是频率轴」；`<1024` 落到页头下方整宽两列 3 行，`<480` 单列）。六组标题字重 700。01 应急频带（页面唯一红色区：通栏 2px 红上沿 + 红洗底组头，4 个读数单元「波段徽标 + 用途旗标 / 等宽数值 + 单位 / 用途整句」，数值随读数区宽度缩放、上限 25px；`<1024` 2×2、`<480` 单列 23px）+ 脚注。02–06 频道台（`ModernPanel`，口径 `02–06 · 5 组 24 频点`）：5 层连续频道（组号 / 组名 17px / 频点数 / 族标签 + 英文小标 / 组跨度；`<1024` 单列且跨度换行、`<720` 隐藏族标签与应急英文小标、`<480` 标题 16px），每行「44px 波段徽标 + 112px 17px 等宽频率 + 用途整句 + 用途旗标」，`<720` 改两行式（波段 + 完整频率和单位 + 可换行旗标 / 用途整宽）；02 层挂金边保护带（`±500 Hz` + `保护带 / GUARD` + 原文整句），06 层挂绿边读法（`.074` 与 20m 记忆辅助）；`<720` 两条纵排。组色红 / 金 / 蓝 / 紫 / 绿只用于组号 / 徽标 / 旗标 / 分布条，旗标文字用 `color-mix` 向正文色收 28%；计数与跨度由 `FREQ_GROUPS` 派生，旗标与波段徽标来自 `FREQ_GROUP_META` / `FREQ_ROW_META`；`index` 签名无页级动作，页面无控件、链接与悬停动作；中文界面下含中文的 10–11px 小字抬到 12px；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-bd-*` | **频谱波段划分表**（`pages/bands/modern`，设计板 `pg_bands`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板与脚注规则（脚注走 `ModernPanelFoot`）。右栏 340px 十进制谱（14 格两行，微波括号对齐最后四格；`<1024` 整宽，图例改 2 列等宽网格、刻度提示独占一行；`<720` 隐藏提示，`<480` 隐藏 `1 kHz` 刻度）。4 项读数带（`<720` 2×2）。01 正册：带号和带名共同命名各带标题，40 条划分的状态列随译文扩展；`<1024` 紧凑三列，`<900` 备注 / 脚注换行，`<720` 内距 13px。02 空带（桌面 6 列，`<720` 用 `data-label`）。03 双列脚注索引（`<720` 次数可换行、首见位置独占整行）；行内引用与索引都聚焦首次注释，`HighlightTimer` 从最后一次激活起高亮 1.6s。04 换算台（2×2 / `<480` 单列，`pick_four_choices_except` 排除上题答案，`ChoiceDrill` 判分与交接焦点，成绩只在内存）。`index` 签名；首帧挂页头 / 读数 / 01，其他块用 `Deferred`，溯源行与版心对齐。详见[产品落地及审核](../design/modern/s9-bands-page-redesign.md) §11–§13。页面专属类，别的页面不借用 |
| `.md-bp-*` | **波段规划**（`pages/bandplan/modern`，设计板 `pg_bandplan`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则。360px 波段架（15 行：波段名 / 6px 构成条 / 子段数，整块 `aria-hidden`）；`<1024` 页头下方整宽两列，模式图例三等分、说明独占一行；`<720` 波段行单列。4 项读数（`<900` 2×2）。01 题库频率窗口（92px 左标 + 15px 等宽窗口与说明 + 28px 波段内轨道；`<720` 左标移到顶部横排），读数、摘要与脚注均明确 15m 已扣除信标保护带。02 避让行（64 / 170 / 1fr + 红色轨道，`<720` 两行 + 整宽轨）。03 正册：4 组 `h3` → 15 个波段块（等宽 `h4` 19px / `<480` 17px + 范围、子段数与摘要）→ 9px 构成轨（按跨度等比、混合模式 135° 斜纹、最小 2px）→ 33 条子段行（4px 色条按父行 `data-modes` 着色 / 128px 范围 / 正文，`<720` 两行）。模式三色走 `--md-blue` / `--md-green` / `--md-accent`，避让红走 `--md-danger`，WARC 金走 `--md-gold-ink`。`index` 签名；首帧挂页头 / 读数 / 01，02 与 03 + 溯源各包 `Deferred`；轨道 `role="img"` + 三语 `aria-label`，清单 `role="list"` / `listitem`；中文含汉字小字不低于 12px。详见[产品落地与审核](../design/modern/s9-bandplan-page-redesign.md) §11–§12。页面专属类，别的页面不借用 |
| `.md-an-*` | **天线型式**（`pages/antennas/modern`，设计板 `pg_antennas`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则。页头右侧 360px 增益量级尺（`-25 … +30 dBi`、6 行族轨与刻度共用网格，单值点按中心对齐；整块 `role="img"` + 三语 `aria-label`，轨道与零线 `aria-hidden`；`<1024` 落到页头下方整宽并视觉排在范围说明之前，DOM 顺序仍是范围说明在前）；4 项读数（21 型 / 6 族 / 6 条 / 55 dB，`<720` 2×2）。01 型式册：图例条（6 族色块 + 族名 + 条数 + 共用刻度读法）→ 6 个族组（族号 F1–F6 / 族名 16px / 英文小标 / 条数与族级增益跨度 / 族说明）→ 21 张卡片（≥1024 三列、≥720 两列、`<720` 单列；简图见 §3 固定比例小图；名称 15px + 缩写 + 适用 + 增益原文 + 同刻度轨；天线阵列标「+3 dB · 相对增量，不落尺」；族色走 `--an-c` 染条 / 线、`--an-ink` 染文字）。02 四问用途索引（168px 问 + 按钮组，`<900` 单列；`Variant::Outline` / `Size::Compact` 长译名换行，按实际按钮数计数；跳转聚焦卡片，在导航与底栏之间居中，放不下时优先显示标题，`HighlightTimer` 计时高亮 1.6s）。03 六条理论要点（2 列，`<720` 单列；T1–T6 金号 + 术语 + 可换行公式片段 + 说明）。`read` 签名；首帧挂页头 / 读数 / 01，02 与 03 各包 `Deferred`（19rem / 23rem）；无边栏链接、无溯源行；中文含汉字小字 ≥ 12px。详见[产品落地与审核](../design/modern/s9-antennas-page-redesign.md) §11–§12。页面专属类，别的页面不借用 |
| `.md-aa-*` | **天线阵列与相控阵**（`pages/antenna_array/modern`，设计板 `pg_antenna_array`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则。页头右侧 420px 相控阵孔径面板（`APERTURE / 孔径示意` + `示意 · 非实测`；6 × 4 单元 + 每列一个移相器 + 橙色主瓣 + 三条蓝色虚线波前；`<1024` 落到页头下方整宽并按自身宽度重绘：`aa_aperture_geometry` + `use_svg_width`，显示高度封顶 262px、列距随画幅拉开、单元不拉伸，主瓣标注用独立文本保持可读字号；整块 `role="img"` + 三语 `aria-label`，内层 SVG `aria-hidden`）；页头左栏范围说明 + 结构索引 + 读法三行（`<720` 隐藏）；4 项读数（4 概念 / 5 型式 / 4 要点 / 每倍 `+3 dB`，`<720` 2×2）。01 原理链（4 张因果链卡：C1–C4 + 英文扫读标签 + 术语 + 微图 + 原文 + 读法；≥1024 四列、≥720 两列、`<720` 单列「小图 + 正文」）。02 五型图谱（5 行「排布图 / 名称 + 标签 + 原文 / 波束图」，每行色相走 `--aa-ink` 染编号与英文小字；≥720 三列（720–1023 两侧列收窄 120px，不把两图改为上下堆叠）、`<720` 正文整宽 + 双图并排；波束列上内距预留 A 编号行等高 15px，两图图例框等高（桌面 / 平板定高 96 / 78px、`<720` 同宽 3:2 等比）并上边对齐；中文界面把「共线阵 Collinear」类名称的英文小字单独排成等宽小字，英西语整名原样；排布 / 波束标签与设计板 `.s9-tag` / 先例 `.md-pr-tag` 同口径：4px 圆角、12px 等宽、`.08em` 字距、大写，长译文折行）。03 设计要点（2 列四张校准卡，`<900` 单列：0–1.5λ 间距门与 0.5–1λ 高亮带 / 四路馈电微图 / 移相器微图 + 频段条（HF 灰显）/ 倍增梯 1·2·4·8 单元与 0/+3/+6/+9 dB）。`tools` 签名无页级动作，无面板章节编号；首帧挂页头 / 读数 / 01，02 与 03 各包 `Deferred`（[占位实测](../engineering/performance.md#deferred-占位高度)）；页面无链接、无控件、无悬停动作、无溯源行；中文含汉字小字 ≥ 12px。详见[产品落地与审核](../design/modern/s9-antenna-array-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-pol-*` | **天线极化**（`pages/polarization/modern`，设计板 `pg_polarization`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（脚注走 `ModernPanelFoot`）。页头右侧 340px 波前平面仪（`波前平面 / WAVEFRONT` + `4 形态`；水平 / 垂直双矢量、圆极化环与旋转箭头、椭圆斜椭圆；`<1024` 落到页头下方整宽并按自身宽度重绘：`pol_wavefront_geometry` + `use_svg_width`，显示高度封顶 180px，圆 / 椭圆保持原尺寸居中，`aria-hidden`；四形态图例为等宽 4 列）；页头左栏范围说明 + 四问读法索引（`READ PATH`，`<720` 改 2 × 2 并隐藏标签）；`<720` 收起波前仪，换成 2 × 2 四形态速览；`RHCP / LHCP` 领域标签与设计板 `.s9-tag` 同口径。01 四类极化（四张极化板：`01–04` / 英文 / 58px 波前字形（`<640` 52px）/ 名称 18px（`<480` 17px）+ 说明 + 读法键，色相走 `--pol-ink` 染编号与文字；≥1024 四列、≥480 两列、`<480` 单列）。02 极化匹配（300px 正交对表仪——`260 × 140` 固定比例小图 + `正交 · 线极化 / 理论上完全失配 / 实际 · 去极化 / 20dB 以上隔离` 三层读数 + 读图注；右侧四行要点 `26px / 1fr / auto`，`<640` 读法键落到正文下方；`<1024` 单列且对表仪 ≤460px）。03 判断四问（四张检查卡：`Q1–Q4` / 英文 / 问题 15px（`<480` 14px）/ 判据 + 读到浅色洗底 / 短说明；`<1024` 两列、`<480` 单列）。四问卡不画「要点 01」等来源标记。`read` 签名不计章节号（面板标题自带 01–03），页面无链接、无控件、无悬停动作、无溯源行；首帧挂页头与 01，02 与 03 各包 `Deferred`（[占位实测](../engineering/performance.md#deferred-占位高度)）；中文含汉字小字 ≥ 12px。详见[产品落地与审核](../design/modern/s9-polarization-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-fl-*` | **天线匹配与馈线**（`pages/feedline/modern`，设计板 `pg_feedline`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（脚注走 `ModernPanelFoot`）。页头右侧 340px 驻波表（`驻波表 / VSWR` + `5 档`；横轴按反射系数展开，1.0 / 1.5 / 2.0 / 3.0 / >3 五个点位与 0% / 4% / 11% / 25% / >25% 反射功率，绿 / 金 / 红三段带，`>3` 开口箭头保持 7×8；`<1024` 落到页头下方铺满整宽并按自身宽度重绘：`fl_gauge_geometry` + `use_svg_width`，显示高度封顶 150px，刻度点 r=4 与字号不变，箭头只随红段右端平移；`<720` 收起完整驻波表、换成五行五档速览；`aria-hidden`，可见图注承担读图提示）。页头左栏范围说明 + 三档读法索引（`ModernReadPath` 长三步，`<720` 改 3 列并隐藏标签，`<480` 单列）；`50 Ω / 75 Ω` 领域标签与设计板 `.s9-tag` 同口径。4 项读数（7 馈线 / 7 概念 / 5 档失配 / 4 条相关，小注由组计数、分类计数与相关主题登记派生；`<1024` 2 × 2）。01 馈线册（`ModernPanel`，`7 条 · 3 组`）：50Ω 同轴 5 / 75Ω 同轴 1 / 平衡馈线 1 三组，每组组头 + 列头 + 行（编号 / 型号 / 阻抗 chip / 线型 + 原文；右列 236px、`<1024` 200px、`<720` 单列展示）：5 条 50Ω 同轴按原文 14 MHz 数值画 0–12 dB/100m 损耗条（50 / 33 / 25 / 92 / 17%），75Ω 与梯形线改列速度因子；`<720` 隐藏列头。02 匹配与读数（`7 条 · 2 器件 · 1 条件 · 4 读数`）：链路位 5 节点（发射机 / 天调 / 馈线 / 巴伦 / 天线，`<720` 纵排）+ 两条注脚 + 读图注；3 张器件 / 条件卡（`<900` 单列）+ 2 × 2 读数卡（`<640` 单列，公式与三组换算逐字拆自原文，`**正值**` 以 `emphasis_parts` 渲染为粗体）；`DEVICE & CONDITION` / `READINGS` 小节说明。03 失配阶梯（`5 档 · 1.0:1 → >3:1`）：三格读数图例 + 警告句 + 五档行（`24px / 1fr / 220px / 180px`，`<1024` 三列且读数落主文下方、`<720` 两列且反射条整宽）；反射功率条 0–30% 线性（0 / 13 / 37 / 83 / 100%），两项损耗右对齐，第五档只标变化方向，脚注说明与 3:1 时比较；色相走 `--fl-tone` 染线、`--fl-ink` 染文字。`tools` 签名无页级动作，页面无控件、链接、悬停动作与溯源行；首帧挂页头、读数与 01，02 与 03 各包 `Deferred`（[占位实测](../engineering/performance.md#deferred-占位高度)）；中文含汉字小字 ≥ 12px；读数小数按 `i18n::decimal_comma()` 显示（西语用逗号小数：VSWR / dB / 速度因子 / 换算 / 图例 / 速览 / 驻波表标签，core `feedline_number`），源数据缺读数时以「—」兜底。详见[产品落地与审核](../design/modern/s9-feedline-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-bn-*` | **巴伦与不平衡变压器**（`pages/balun/modern`，设计板 `pg_balun`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（三块面板用 `ModernPanel` 默认正文内距，四向 14px 一致；内容块只留纵向间距）。页头右侧 320px 转换示意（`转换示意 / BALANCE` + `N1 : N2`；左不平衡同轴、中磁芯与两组绕组、右平衡两线；`<1024` 落到页头下方铺满整宽并按自身宽度重绘：`bn_figure_geometry` + `use_svg_width`，磁芯与绕组保持原尺寸居中、只拉长两侧连线，显示高度封顶 150px，标签字号不缩放；`aria-hidden`，图注与 `role="img"` 说明承担读图提示）。页头左侧范围说明 + 三档读法索引（`ModernReadPath` 长三步，`<720` 改 3 列并隐藏标签，`<480` 单列）+ 5 条概念索引；`1.8–30 MHz` 领域标签与设计板 `.s9-tag` 同口径。4 项读数（5 条概念 / 5 条阻抗比 / 4 条要点 / 29 段文字，小注由分组计数与字段数派生；`<1024` 2 × 2）。01 类型判读（`5 条 · 2 转换方向 + 3 实现方式`）：A 段 2 张方向卡（端口条平衡 / 不平衡，`<640` 单列）+ B 段 3 张实现卡（标签 + 3 枚要点 chips，`<1024` 2 列、`<900` 单列）+ 选型结论条（`<900` 2 列、`<640` 单列）。02 阻抗比与用途（`5 条 · 4 个比值 · 1 条易混对照`）：4 组（1:1 / 4:1 / 9:1 / 49:1 / 64:1，每组组头 + 列头 + 行），行网格 `24px / 1fr / 188px`（`<1024` 2 列且隐藏序号、`<720` 单列并隐藏列头），右列变换读数（馈电点 / 算子 / 匹配到 + 小注；西语小数按 `i18n::decimal_comma()` 用逗号）；四组之后接 4:1 易混对照（两格、`<640` 单列）。03 绕制与选型（`4 条 · 材质 3 档 · 匝数 2 档`）：三行紧凑材质表（`ui::Table`，表格始终具名，溢出时容器才加 `tabindex="0"` 和 `role="region"`）+ 原文整句 + 双卡（匝数尺 0–12 匝两段 33.33% / 33.33% 与 66.66% / 33.34%，`role="img"`；功率 / 优先卡；`<900` 单列）。色相走 `--bn-tone` 染线、`--bn-ink` 染文字。`read` 签名，页面无表单和链接，表格沿用共享行悬停，不进 `interaction.css` 的阅读签名章号自动编号；首帧挂页头、读数与 01，02 与 03 各包 `Deferred`（[占位实测](../engineering/performance.md#deferred-占位高度)）；中文含汉字小字 ≥ 12px。详见[产品落地与审核](../design/modern/s9-balun-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-ad-*` | **天线 DIY**（`pages/antenna_diy/modern`，设计板 `pg_antenna_diy`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（01 / 02 / 03 三块面板用 `ModernPanel` 默认正文内距，四向 14px 一致）。页头右侧 340px 长度关系图（`长度关系 / LENGTH` + `143 ÷ 2 = 71.5`；半波偶极 `143/f` 100% 与 λ/4 GP `71.5/f` 50% 两条 2:1 轨、J 型 75% 条 + 25% 短臂刻度、2m 八木 `0.52 / 0.47 / 0.44λ` 三点；`<1024` 落到读法索引与范围说明之后铺满整宽并随栏宽，图例改 2 列等宽网格；只有图题与四条关系（`md-ad-figure-plot`）是 `role="img"` 带完整读屏说明，行区 `aria-hidden`，图例与读图注在其外作为可见文字可被读屏读出；不代入频率、不画米数）；领域标签 `143/f ↔ 71.5/f` 走无大写公式标签（`text-transform: none`），设计板 `STATIC · 编译期` / `SIG · READ` 签名徽标不进产品页。三档读法索引 + 带左侧 2px 竖线与等宽 `SCOPE` 标签的范围说明（顺序与设计板一致：读法在前、范围说明在后）；4 项读数（4 种经典自制天线 / 4 个可载入模型 / 2 个同源公式 / 3 条相关主题，走 `ModernReadoutBand` 的 `Measured` 版式 —— 中性色 / 非等宽 / 26px 是与设计板四色等宽 24px 的已登记取舍；设计板在 `<1024` 排 2 × 2，本页补该档 2 列与上边线规则，`<720` 沿用共享两列）。01 工单册（`4 种 · 5 字段 · 4/4 挂模型`）：2 × 2 四张工单（B1–B4 工单号 + 名称 / λ 标签 / 一词标签 + 材料 / 尺寸估算 / 说明 + 求解器模型与模板 id + 工单卡底部求解器侧名称（`md-ad-card-model-name`，`--fg` / 12px / 500）与「在求解器中打开」链接；台账行名走 `md-ad-model-name`（muted / `--md-text-3xs`），两类名互不共用选择器；左轨 `--ad-tone` 只区分工单身份，`<900` 单列、`<480` 内距收紧、字段列 54px）；工单链接沿用 `stash_nec_template` 写一次模板 id 再跳 `/nec`，`aria-label` 为「在求解器中打开：{模型名}」，`read` 签名下用 `interaction.css` 的排除名单避开链接下划线擦出、悬停铺 `--md-accent-wash`。02 尺寸同源（`2 个公式 · 4 种尺寸`）：公式台（`143 ÷ 2 = 71.5` 28px mono，两条 2:1 轨 100% / 50%）+ J 型（75% 条 + 25% 刻度）与 2m 八木（三点 52 / 47 / 44%）两张 λ 卡；`<900` 纵排。03 模型交接（`4 模板 · 一次性交接`）：四步流程（`<1024` 2 × 2 并隐藏第二步箭头、`<720` 单列）+ 4 行模型台账（`44px / 1.05fr / 1fr / 52px`；`<720` 两行式并隐藏列头）。色相只走 token：`--ad-tone` 染线轨、`--ad-ink` 染文字（浅色下取各色 `-ink` 档）；中文含汉字小字走 `--md-text-*`（zh 抬到 12px 起），纯公式 / 编号 / 模板 id 保持 9.5–11px。页尾自测与相关主题仍由外壳追加，设计板专属的页尾位置 / 版式状态 / 数据契约 / 族级参考面板不进产品页。首帧挂页头、读数与 01，02 与 03 各包 `Deferred`（`18rem` / `22rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-antenna-diy-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-pt-*` | **实用天线专题**（`pages/practical_antennas/modern`，设计板 `pg_practical_antennas`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（01 / 02 / 03 三块面板用 `ModernPanel` 默认正文内距，四向 14px 一致）。页头右侧 340px 场景选型盘（`选型盘 / SCENE → PICK` + `4 场景 · 5 候选`；4 条车道 场景 → 候选，实心点为可加载 `.nec` 模板、空心点为候选；`<1024` 落到读法索引与范围说明之后铺满整宽；图例 2 列等宽）；领域标签 `2.5–3.2 kΩ → 50 Ω` 走无大写标签（`text-transform: none`），设计板 `STATIC · 编译期` / `SIG · READ` 签名徽标、04 页尾与板专用面板不进产品页。三档读法索引 + 带左侧 2px 竖线与 `SCOPE` 标签的范围说明；4 项读数（4 概念 / 5 方案 / 2 模型 / 4 条要点，走 `ModernReadoutBand` 的 `Measured` 版式，`<1024` 2 × 2）。01 候选盘（`5 种 · 3 字段 + 模型 · 2/5 可加载`）：5 行矩阵（`42px / 190px / 1.02fr / .98fr / 188px`，`role="table"`；`<1024` 表头隐藏、行改台账并显示行内标签，模型格变三列网格）、拓扑图标 62×44 屏框（64×44 viewBox，`aria-hidden`）、模型状态「可加载 / 暂无可用模型」+ 模板 id + 「在求解器中打开」链接（`stash_nec_template` 一次性交接、`aria-label` 含模型名；`read` 签名下用 `interaction.css` 的排除名单避开链接下划线擦出、悬停铺 `--md-accent-wash`）；色相 `--pt-tone` 染线、`--pt-ink` 染文字（各色 `-ink` 档）。02 原理注记（`4 条 · 4 图`）：2 × 2 四张卡（N1–N4，`<900` 单列）—— EFHW 链路三节点（`2.5–3.2 kΩ` → `49:1 / 64:1` → `50 Ω`，中间 unun 节点 tone 边框）、磁环 92×60 线图（固定比例小图）、接收天线两枚拓扑图标 + `Beverage` / `K9AY loop`、倒 V 三条阻抗条（42 / 50 / 73 Ω 线性比例 57.5% / 68.5% / 100%，水平偶极 muted）；图形容器 `role="img"` + 三语 aria-label，SVG `aria-hidden`。03 要点（`4 条 · 发射侧 2 + 接收侧 2`）：发射与调谐 / 接收与低波段两列（`<900` 单列），F1–F4 卡带关联候选胶囊；F2 两档电压块（QRP 几瓦 → 数百伏；100 W → 数千伏（kV 量级），第二行 gold ink）；不画连续曲线、不推算中间功率。页尾自测 / 相关主题不出现（本路由未登记外壳映射），也不补溯源行。`read` 签名不计章节号（面板标题自带 01–03），`.md-pt-page` 写入 `interaction.css` 的排除名单。首帧挂页头、读数与 01，02 与 03 各包 `Deferred`（`37rem` / `30rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-practical-antennas-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-atp-*` | **天线补充专题**（`pages/antenna_topics/modern`，设计板 `pg_antenna_topics`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（四块面板用 `ModernPanel` 默认正文内距，四向 14px 一致）。页头右侧 360px 四题索引（题号 / 题名与范围 / 键读数，四行静态不可点；`<1024` 落到范围说明之后铺满整宽，`<480` 键读数换到第二行）；四档读法索引走 `ModernReadPath` 的 `FourSteps`（`<720` 两列两行）；`SCOPE` 范围说明带左侧 2px 竖线；设计板 `STATIC · 编译期` / `SIG · READ` / `necpp · 14.2 MHz 核对` 签名徽标与板专用面板不进产品页。4 项读数（30 概念 / 14 要点 / 74 段文字 / 1 个可载入模型，走 `ModernReadoutBand` 的 `Measured` 版式，`<1024` 2 × 2）。01 垂直天线与地网（`8 概念 · 4 要点 · 2 组`）：三栏仪器 —— 效率双读数（36 + 36 → 50% / 36 + 14 → 72%，条宽按 `ground_efficiency`）、下垂地网（23 / 43 / 53 / 60 Ω 按 0–60 Ω 归一，标签列 96px 容纳三语「0° · horizontal」）、根数尺（90 / 120 根，75% 刻线）；`md-atp-rig--three` ≥1024 三列、`<1024` 两列（第一格跨两列）、`<720` 单列；概念 2 列（`<720` 单列）+ 要点走共享 `ModernNumberedTips`。02 天线陷阱（`6 概念 · 4 要点 · 2 组`）：谐振曲线 SVG（`atp_trap_geometry` + `use_svg_width`，高度封顶 150px、按容器宽度横向重绘）与四种做法 2×2 两栏（`<720` 单列）。03 对数周期天线（`7 概念 · 3 要点 · 1 个模型`）：楔形 SVG（`atp_wedge_geometry` + `use_svg_width`，高度封顶 270px，12 根振子 / 3 根活动区，`<720` 隐藏图内微标签，图例与图注在 `role="img"` 外层）+ 8 格算例（数值由 `lpda_design` 派生，`<640` 单列）+ σ = 0.05 对照 + LPDA / 八木对照（`<640` 单列）+ 模型条（`lpda-14-28mhz`、12 根 · 11 条交叉线由模板文本数出、求解器侧名称与 `nec_templates` 同源、「在求解器中打开」沿用 `stash_nec_template` 一次性交接，`.md-atp-open` 写入 `interaction.css` 的排除名单避开链接下划线擦出）。04 增益口径（`9 概念 · 3 要点 · 3 组`）：dBi / dBd 双刻度（0 ↔ 2.15、6 ↔ 8.15，18% / 78% 刻度位，6.5× / 4.0× 功率口径）+ 地面反射条（自由空间基准、理想 +4.8–6.9 dB、平均 +3.2–5.6 dB，按 0–7 dB 归一）+ 三张测量卡（≥1024 三列、`<1024` 两列末张跨列、`<720` 单列）。9 组概念卡（A / B / C 组头 + 概念卡底 KEY 摘录）与 14 条要点走同一套 register；色相 `--atp-tone` / `--atp-ink` 与每块专题的 `--atp-sec-tone` / `--atp-sec-ink` 只走 token；中文含汉字小字 ≥ 12px。`read` 签名不计章节号（面板标题为 `h1` 下的四个 `h2`，`.md-atp-page` 写入 `interaction.css` 的排除名单）。页尾自测 3 题与相关主题 4 条由外壳追加，不画进页面。首帧挂页头、读数与 01，02–04 各包 `Deferred`（`68rem` / `100rem` / `97rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-antenna-topics-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-ath-*` | **天线理论**（`pages/antenna_theory/modern`，设计板 `pg_antenna_theory`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则。页头右侧 340px 理论台（`理论台 / THEORY BENCH` + `4 QUANTITIES`，四行 = 40×24 微字形 + `01`–`04` + 读法名 + 符号关系 `r = 2D²/λ` / `BW ≈ f₀/Q` / `G/T` / `d ≥ λ/2`，`<720` 收成 2 × 2 读数并隐藏四行；读图注说明示意、不是计算器或读数）；四步读法索引走 `ModernReadPath` 的 `FourStepsText`（在哪测 / 有多宽 / 多弱能收 / 隔多远，设计板的整块底板样式由本页覆盖，`<720` 两列两行并隐藏标签）；导语 + 读法索引；设计板 `STATIC · 编译期` / `SIG · READ` / `KATEX · 按需` 签名徽标与板专用面板不进产品页。01–04 四节面板（`flush=true`，`.md-ath-body` 上 / 左 14px 内距与 `300px + 1fr` 分栏，`<1024` 单列且仪器卡上下左右保持 14px）：左仪器卡（头行 + 300 × 132 固定比例示意小图：距离轴 / 谐振峰 / 噪声温度条 / 单元间距，`aria-hidden`、盒宽锁 300px 等比缩放；两条要点 `role="list"` + 读图注）+ 右公式行 `F1`–`F11`（复用 `ModernKeyedTip`：`boundary` 放 `FORMULA` / `EXAMPLE` 徽标、`detail` 放 17px 表达式带 `data-tex`（KaTeX 按需渲染，Unicode 译文回退）与 10.5px TeX 源、`after` 放两条实例两栏对照（`<640` 单列：F3 2m / 20m 八木、F6 7 MHz / 小环天线），`row_id` / `row_kind` 落 `data-id` / `data-kind`；行 `26px / 1fr / 168px`，`<640` 读法键落到正文下方，名称与读法键分别为 tag / key；按背景块贴边判据：上下分隔线贴到面板右内沿（单列两侧贴边）、实例行底色右 / 下贴到面板内沿（左轨带自身 border，单列与桌面左侧保持内距）、末行去底线并 14px 贴底）。色相 `--ath-tone` 染线、描边与图形，`--ath-ink` 染文字（各色 `-ink` 档）；中文含汉字小字走 `--md-text-*`（zh 抬到 12px 起），纯编号 / 缩写 / 英文小标与 SVG 图内文字保持 10–11px。`read` 签名无页级动作；`interaction.css` 的 `read` 章节编号排除名单已含 `.md-ath-page`，面板标题自带 `01`–`04`、不再叠 `::before` 自动序号。页尾相关主题 4 条由外壳追加、本路由不在 `TOPIC_TOPS` 无自测块，不画进页面。首帧挂页头与 01，02 天线 Q 与带宽 / 03 噪声温度与 G/T / 04 互耦各包 `Deferred`（`29rem` / `23rem` / `20rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-antenna-theory-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-amt-*` | **天线建模软件**（`pages/antenna_modeling/modern`，设计板 `pg_antenna_modeling`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（四块面板用 `ModernPanel` 默认正文内距，四向 14px 一致）。页头右侧 360px 建模链路（`建模链路 / MODEL PIPELINE` + `4 步`；四行 = 40×24 微字形 + `01`–`04` + 步骤名 + 动作词；读图注说明示意、不是本页运行状态；`<1024` 落到导语 / 四步读法索引 / 带 `SCOPE` 标签的范围说明之后铺满整宽）；四步读法索引走 `ModernReadPath` 的 `FourSteps`（方向图 / 算尺寸 / 选软件 / 记要点）；设计板 `STATIC · 编译期` / `SIG · TOOLS` / `LOCAL · 本地公式` 签名徽标与板专用面板不进产品页。4 项读数（4 款软件 / 11 型方向图 / 3 个估算器 / 4 条要点，走 `ModernReadoutBand` 的 `Measured` 版式，`<1024` 2 × 2）。01 方向图台（`11 型 · 7 方位 + 4 仰角 · 归一化`）：左轨道 240px 两组 11 项——每项是 `RadioGroupItem`（`.md-amt-tab-radio` 隐藏单选外观，`aria-checked` 由 `RadioGroup` 驱动，方向键在组内移动选择）+ 整行 `<label>`（22×22 mini 字形 + 名称，选中 accent 实底 + `--md-accent-fg` 字，`:focus-visible` 2px 蓝框）；中间 360×360 极坐标图（4 环 + 十字轴或 1/4 弧 + 角度标注，`pattern_path` 72 点采样，方位 accent / 仰角 blue，`role="img"`）+ 三项图例（`justify-content: space-between` 铺满图卡内宽，不换行时首尾贴齐两端）；右侧当前型式读数卡（名称 `h3` + 英文小标 + 平面徽标 + 形状 / 最大方向 / 用于三格 + 说明 + 切换说明 + 读图说明）+ 架高卡（只在偶极子（架高可调）出现：复用共享 `ui::Slider` 0.10–1.00 λ、两端刻度、三幅 80×80 三态小图）；图下读图说明 + 脚注。02 三联尺寸估算（`3 个估算器 · 本地公式 · 随输入即时`）：D1 偶极 / D2 Yagi / D3 垂直三卡（`<1024` 两列且第三张整行、`<900` 单列）——D1–D3 + 标题 + 类型徽标、160×84 固定比例草图（`aria-hidden`）、两张 `Field` + `NumberField`（`md-input-sm` 等宽 32px）、2 列读数格（4 / 6 / 2 格，两位小数，无效输入时换成提示句）、原文说明、虚线公式行；输入范围条 `role="list"` + 读数口径脚注。03 软件与流程（`4 款软件 · 4 步流程`）：左软件台账（`role="table"` `#` / 软件 / 类型 / 说明，`Badge` 类型徽标；`<720` 隐藏表头并改块）7fr + 右四步链路（01–04 圆点 + 名称 + 动作词 + 说明，竖线串联）5fr，链路下方虚线迭代提示；`<900` 单列。方向图台在 `<900` 单列时 `.md-amt-bench` 与 `.md-amt-stage` 均铺满容器宽（不限 460px 居中），内部 360×360 极坐标图保持上限 360px 等比居中、图例仍铺满图卡内宽。04 要点与工具（`4 条 · 5 个关联计算器`）：左 2×2 四张 T1–T4 条件卡（`<720` 单列，顶部 2px 色条）+ 右 5 个 `/tools#…` 锚点链接台账（编号 / 标签 / 路径 / 箭头，链接名取自可见内容、箭头 `aria-hidden`）+ 链接说明；`<900` 单列。色相 `--amt-tone` 染线、描边与图形、`--amt-ink` 染文字（各色 `-ink` 档）；中文含汉字小字走 `--md-text-*`（zh 抬到 12px 起），纯编号 / 缩写 / 英文小标与 SVG 图内文字保持 8.5–10.5px。`tools` 签名无页级动作、无面板章节编号。页尾自测 3 题与相关主题 3 条由外壳追加，不画进页面。首帧挂页头、读数与 01，02 / 03 / 04 各包 `Deferred`（占位见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-antenna-modeling-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-nvis-*` | **NVIS 近垂直入射天波**（`pages/nvis/modern`，设计板 `pg_nvis`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（四块面板走 `ModernPanel` 默认正文内距，四向 14px 一致）。页头：眉标 `NVIS / ZENITH` + 30px 标题 + 等宽后缀 `NEAR VERTICAL INCIDENCE SKYWAVE` + 3 组派生计数 `5 概念 · 4 要点 · 9 条` + 副标题 + 范围说明（`.md-nvis-scope`，不带 `SCOPE` 标签）+ 三格速查读数（`.md-nvis-facts`：可用频率 `1.8–7.5 MHz` / 架高 `1/10–1/4 λ` / 波段 `昼 40m/60m · 夜 80m/160m`，数字与波段名由 core 从概念原文截出，`<480` 两列 + 第三格整行）；右栏 340px 天顶覆盖盘（`天顶盘 / ZENITH` + `PLAN / 平面`；SVG 300×176 按自身宽度重绘、高度封顶 160px，圆环 / 刻度 / 站点 / 射线保持原尺寸整体平移居中，`<1024` 落到读数之后铺满整宽）；设计板 `STATIC · 编译期` / `SIG · READ` 签名徽标与板专用面板不进产品页。01 垂直路径（`2 概念 · 01–02`）：左 440×250 固定比例剖面（`role="img"` 包 SVG，三项图例 `role="list"` + 读图注）+ 右 NVIS / 原理两张概念卡 + 三步读法卡（`role="group"`）；02 频率窗口（`2 概念 · 03–04`）：左读数卡（`USABLE / WINDOW` + 38px `1.8–7.5 MHz` + 昼 / 夜两行波段窗）+ 右两张概念卡；03 低架天线（`1 概念 · 3 种形态`）：左架高卡（`HEIGHT / WAVELENGTH` + 30px `1/10–1/4 λ` + 360×104 固定比例剖面）+ 右天线形态卡 + 偶极 / 倒 V / 环形三枚 88×56 固定比例线形（`max-width: 88px` 居中）+ 边界注；04 应用与要点（`4 条要点`）：左 220px（`<1024` 200px）取舍卡（`TRADE-OFF / 取舍` + 32px `0–500 km` + 近距 ↑ / DX ↓ + 应急 / 山区 / 城市三枚本地 `.md-nvis-tag`）+ 右四条编号要点（旗标 + 扫读键 + 整句）+ `ModernPanelFoot` 分隔线边界注。色相 `--nvis-tone` 染线、描边与图形，`--nvis-ink` 染文字（各色 `-ink` 档）；纯编号 / 英文小标与 SVG 图内文字保持 10–11px，含汉字的 11px 小字（概念卡读法键、天顶盘读数标签、形态名）按设计板原值写、中文界面经 `html[lang^="zh"]` 抬到 12px（`--md-text-xs`，同 `58-aprs.css` / `61-packet.css`），取舍卡三枚 tag 走 `.md-nvis-tag`（12px 等宽、`uppercase`、24px 高），`<480` 面板口径独占标题下一行。路径剖面 / 架高剖面 / 形态线形都是固定比例示意图（`width: 100%; height: auto`，长宽比始终等于 `viewBox`，无 `preserveAspectRatio="none"`），不重绘、不拉伸。`read` 签名有自动章节编号，`interaction.css` 排除名单已加入 `.md-nvis-page`。页尾自测 3 题与相关主题 3 条由外壳追加，不画进页面；首帧挂页头与 01，02 / 03 / 04 各包 `Deferred`（占位见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-nvis-page-redesign.md#landing)与[修复追踪](../design/modern/s9-nvis-page-redesign.md#refactory-review)。页面专属类，别的页面不借用 |
| `.md-cn-*` | **线材与连接器**（`pages/connectors/modern`，设计板 `pg_connectors`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（四块面板内容内距统一 14px：01 / 02 / 03 走 `flush` + `--cn-pad`，04 走 `ModernPanel` 默认正文内距；`<640` 内容内距 12px）。页头：眉标 `EQUIPMENT / CONNECTORS` + 30px 标题 + 等宽后缀 `CABLES & CONNECTORS` + 4 组派生计数 `9 接头 · 7 电缆 · 16 条工艺 · 64 段文字` + 副标题 + 范围说明（`.md-cn-scope`）+ 四档读法索引（`01 选接头 → 02 配电缆 → 03 做工艺 → 04 查故障`，蓝 / 金 / 绿 / 红；`<720` 两列并收起标签）；右栏 340px 接头剖面（`接头剖面 / CROSS-SECTION` + `COAX`；SVG 340×150 按自身宽度重绘、高度封顶 150px，线缆沿轴向拉长、外壳 / 螺母 / 防水端面整体右移、压接点 `r=4` 与外壳宽度不变，`<1024` 落到读法索引之后铺满整宽；5 项图例 + 读图注）+ 安装五步速览（`INSTALL 5` + 五枚只读标签）；设计板 `STATIC · 编译期` / `SIG · READ` 签名徽标与板专用面板（页尾位置 / 版式状态 / 数据契约 / 族级参考）不进产品页。4 项读数走 `ModernReadoutBand` 的 `Inline`（用可选 `tones` 指定蓝 / 金 / 绿 / 行动橙色序；`<1024` 2 × 2，`<480` 数字 22px）。01 接头册（`9 种 · 3 组`）：50 Ω 7 / 75 Ω 1 / 非射频 1，组内按频率上限升序；每行编号 / 型号 / 耦合词 / 规格 / 特点 + 右 236px（`<1024` 200px）`0.3–18 GHz` 对数上限条，RCA 用虚线空轨道并标「不画上限条」；`<720` 单列、上限条整宽。01 / 02 的组间隔线、列头线与行底分隔线、03 安装工序行上分隔线都按 14px 贴边规则贯通面板左右内沿（内容左右内距走 `--cn-pad`：14px、`<640` 12px）。02 电缆册（`7 种 · 3 组`）：50 Ω 同轴 5 / 75 Ω 视频 1 / 平衡馈线 1；5 条 50 Ω 同轴给 `0–10 mm` 外径条，75 Ω 与平衡线改列阻抗 / 屏蔽与阻抗 / 介质；`<720` 单列。03 工艺台（`6 条选型 + 5 步安装`）：2 × 3 选型卡（`<900` 单列）+ 纵向五步安装 + `ModernPanelFoot`；04 故障台（`4 故障 + 1 排查顺序`）：走 `ModernPanel` 默认四向 14px 正文内距（不 `flush`）；2 × 2 故障卡（`<640` 单列）+ 四站排查顺序（`<720` 纵排）+ 第 5 条原文整句；01 / 02 面板脚注只留读图提示，04 不设脚注。色相 `--cn-tone` 染线 / 图形、`--cn-ink` 染文字（浅色取各色 `-ink` 档）；含汉字微标签用 `--md-text-3xs`（中文 12px 起）；02–04 在首屏以下各包 `Deferred`（占位 60rem / 50rem / 23rem，见 `docs/engineering/performance.md` §2）；页尾自测与相关主题仍由路由外壳追加。 |
| `.md-anz-*` | **天线分析仪与史密斯圆图**（`pages/antenna_analyzer/modern`，设计板 `pg_antenna_analyzer`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都走 `ModernPanel` 默认正文内距（14px，卡片 / 图表 / 列表各自带边框与内距，不另叠面板内距）。页头：眉标 `ANTENNAS / ANALYZER` + 30px 标题 + 等宽后缀 `ANTENNA ANALYZER & SMITH CHART` + 5 组派生计数 `3 工具 · 4 概念 · 4 个应用 · 4 要点 · 29 段文字` + 副标题 + 导语 + 四档读法索引（`01 选工具 → 02 读圆图 → 03 量天线 → 04 守条件`）+ 带竖线与 `SCOPE` 标签的范围说明（`.md-anz-scope`）；右侧 360px 史密斯盘（`史密斯盘 / SMITH CHART` + `示意 · 非测量` + `220×200` 小盘按宽度重绘、高度封顶 200px + 四概念图例 + 读图注，`<1024` 铺满整宽、`<640` 图例单列）。4 项读数带走共享 `Inline` 版式与自定义色序 `蓝 → 行动橙 → 绿 → 金`（标签把量词并进文案 `类工具` / `条概念` / `条应用` / `条要点`，`<1024` 2 × 2、`<480` 22px 数字与 8px 内距）。01 测量工具：三张仪表卡（编号 / 类型 / 英文微标签 / 名称 / 说明 / 120×72 仪器小图 / 读数摘词 / 选型提示，`<900` 单列）+ `SELECT` 选型条；02 史密斯圆图：左圆图卡（`Γ 平面 / SMITH CHART` + `示意 · 非测量` + 360×320 大圆图 + 四枚读法 chip + 读图注）+ 右四条概念（`<1024` 单列、概念 2 × 2，`<640` 读法 chip 2 × 2）；03 测量应用：左扫频卡（`扫频 / SWEEP` + `示意 · 非测量` + 360×220 扫频示意 + 三枚图例 + 读图注）+ 右四条应用（`<1024` 单列、应用 2 × 2）；04 使用要点：四行测量条件（34px 编号圆 / 主文 / 140px 小图，`<900` 小图落到主文下方、`<720` 限宽 220px）。设计板专用的页尾位置 / 版式状态 / 数据契约 / 族级参考面板与页头签名徽标不进产品页；页面壳 `md-anz-page` 之外不新增通用组件，`ResponsiveGlyph` 新增可选 `aria_label`（语义图 `role="img"`，不传保持 `aria-hidden`）。页面专属类，别的页面不借用 |
| `.md-vna-*` | **VNA 矢量网络分析仪**（`pages/vna/modern`，设计板 `pg_vna`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都走 `ModernPanel` 默认正文内距（14px，卡片 / 图表 / 列表各自带边框与内距，不另叠面板内距）。页头：眉标 `VNA / SWEEP BENCH` + 30px 标题 + 等宽后缀 `VECTOR NETWORK ANALYZER` + 4 组派生计数 `5 概念 · 5 流程 · 5 对象 · 35 段文字` + 副标题 + 导语 + 四步读法索引（`01 认参数 → 02 先校准 → 03 按对象测 → 04 读结果`）+ 带竖线与 `SCOPE` 标签的范围说明（`.md-vna-scope`）；右侧 360px 双端口测试台（`双端口 / TWO-PORT` + `示意 · 非测量` + `320×156` 小图按宽度重绘、高度封顶 165px 的 `P1 → DUT → P2` 与 S11 / S21 两条路径 + S11 反射 / S21 传输两格读数 + 读图注，`<1024` 铺满整宽）。4 项读数带走共享 `Inline` 版式与自定义色序 `蓝 → 金 → 绿 → 紫`（标签把量词并进文案 `项 S 参数` / `件校准件` / `步测量流程` / `类测量对象`，`<1024` 2 × 2、`<480` 22px 数字与 8px 内距）。01 参数屏：左扫频屏卡（`扫频屏 / SWEEP` + `示意 · 非测量` + `440×250` 扫频屏按自身宽度重绘、高度封顶 300px（`vna_screen_geometry`） + 三列等宽铺满卡片的三枚图例（`<480` 色条在上、文字居中换行）+ 读图注）+ 右 VNA 卡、S11 / S21 并排卡与回波损耗公式条（`<1024` 单列、扫频屏卡片铺满整栏不再限宽 560px；`<720` S11 / S21 单列）；02 校准门：左校准定义 + `STEP 01` 流程卡 + 右 SOLT 四件套（`<640` 2 × 2）、三枚金标与三条复校触发（`<1024` 单列）；03 测量四法：2×2 四张步骤卡 + `180×120` 关系小图（`<900` 单列、`<720` 小图落到正文下方并限宽 260px）；04 对象册：五枚通道图例 + 列头 + 5 行对象（200px / 1fr / 1.5fr，`<900` 隐藏列头、行改两列，`<720` 单列）。`md-vna-gate-flag .md-badge` 允许长译文折行。设计板专用的状态 / 版式 / 数据契约 / 族级参考面板、页头签名徽标与 05 页尾缺席说明不进产品页；页面没有新增跨页通用组件。页面专属类，别的页面不借用 |
| `.md-el-*` | **电子电路基础**（`pages/electronics/modern`，设计板 `pg_electronics`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都走 `ModernPanel` 默认正文内距（14px）。页头：眉标 `EQUIPMENT / ELECTRONICS` + 30px 标题 + 等宽后缀 `ELECTRONICS FUNDAMENTALS` + 4 组派生计数 `10 元件 · 8 电路 · 8 公式 · 62 段文字` + 副标题 + 导语 + 四档读法索引（`01 认元件 → 02 辨符号 → 03 组电路 → 04 套公式`，蓝 / 行动橙 / 绿 / 金）；右栏 340px 符号墙（`符号墙 / SYMBOL WALL` + 派生的符号数；4 × 3 格放十枚通用符号 + 图例「通用画法 / 不标型号与数值」，内层网格 `aria-hidden`、整块 `role="img"` + 三语 `aria-label`，`<1024` 落到读法索引之后铺满整宽；读图注说明只表达接线与极性、不标型号 / 数值 / 封装）。十枚符号是固定比例小图（`viewBox` 64×40，`width: 100%; max-width: 44.8px`、元件册 57.6px，`height: auto` 居中，无 `preserveAspectRatio="none"`），`--el-tone` 染线、`--el-ink` 染文字；符号墙名称 12px（`--md-text-xs`，长译文格内折行）。4 项读数走 `ModernReadoutBand` 的 `Inline`（自定义色序 蓝 / 绿 / 金 / 行动橙；标签把量词并进文案 `种元件` / `个电路单元` / `条公式` / `个识别台`，`<1024` 2 × 2、`<480` 22px 数字与 8px 内距）。01 元件册（`10 件 · 3 组`）：无源 3 / 半导体 4 / 磁、时钟与保护 3 三组（组内保持源顺序），组头 + 提示 + `3/4/3` 列元件卡（`>=1024` 3 或 4 列、`<1024` 2 列、`<720` 单列）；卡内编号 / 名称 / 48px 符号屏（`<480` 44px）/ 单位 / 作用。02 识别台（`四选一 · 作答即判分 · 只在本页内存`）：左主卡（`IDENTIFY · 4 CHOICES` 小标 + 题面屏（18px 等宽主题色，`<480` 16px）+ 2 × 2 选项（`<640` 单列，复用 `ModernDrillOption` 的 `data-state` 三态、无 A–D 字母键；文本 `flex: 0 1 auto` 允许长译文折行，答对判定行不撑破按钮）+ 常驻 `role="status"` 反馈行（复用 `.md-drill-feedback`）+ 正确 / 错误计数 + 「下一题」+ 题源 10 枚按组着色 chip + 题源提示）+ 右 320px 口径与三态（四条规则 01–04 + 待作答 / 答对 / 答错三态；`<1024` 纵排为 2 列、`<900` 单列）。03 电路册（`8 单元 · 4 条泳道`）：连接 2 / 选频 1 / 整流与滤波 3 / 放大与振荡 2 四条泳道（组内保持源顺序，卡片 3 / 1 / 3 / 2 列，`<1024` 泳道 2 列且卡单列、`<720` 单列）；卡内编号 / 名称 / 说明。04 公式台（`8 条 · 不含计算器`）：2 列公式卡（`<720` 单列），编号 / 名称 / 单位标签（`直流` 走词条，其余为符号）/ 表达式屏（15px 等宽 `--el-ink` + 说明）/「原文」整句。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名徽标与页尾说明不进产品页；`read` 签名不计章节号（`.md-el-page` 写入 `interaction.css` 的排除名单）。页尾自测 3 题与相关主题 3 条仍由路由外壳追加、不画进页面；首帧挂页头、读数与 01 元件册，02 / 03 / 04 各包 `Deferred`（占位 36rem / 33rem / 37rem，见 `docs/engineering/performance.md` §2）。页面没有新增跨页通用组件。页面专属类，别的页面不借用 |
| `.md-flt-*` | **滤波器与双工器**（`pages/filters/modern`，设计板 `pg_filters`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；两块面板都走 `ModernPanel` 默认正文内距（14px）。页头：眉标 `EQUIPMENT / FILTERS & DUPLEXERS` + 30px 标题 + 等宽后缀 `FILTERS & DUPLEXERS` + 3 组派生计数 `6 器件 · 4 条选型 · 22 段文字` + 副标题 + 导语 + 三步读法索引（`A 看曲线 → B 对原文 → C 按场景选`，蓝 / 金 / 绿）；右栏 360px 六格响应矩阵（`六种曲线 / SIX RESPONSES` + `示意`；3 × 2 格、`<480` 2 × 3，每格序号 / 44px 迷你曲线 / 短名 / 英文缩写，`role="list"` + 三语 `aria-label`，`<1024` 落到读法索引之后铺满整宽；读图注说明曲线只画通与阻的相对位置、不标频率 / 带宽 / 衰减 / 元件值）。六条响应曲线是 `viewBox` 220×96 的页内示意小图（低通 / 高通 / 带通 / 陷波 / 双工 / 晶体；通带色块 14%、2.2px 曲线、陷波 `f0` 与中线、晶体 `XTAL` 与两条虚线、双工 `TX` / `RX`、全尺寸带 `|H|` / `f` 轴标），走 `ResponsiveGlyph` + `fit_svg_geometry` 按盒子宽高比横向重绘（矩阵迷你版固定 44px 高、宽度变化重算 `viewBox`），无 `preserveAspectRatio="none"`；`--flt-tone` 染线 / 图形、`--flt-ink` 染文字。4 项读数走 `ModernReadoutBand` 的 `Measured`（传 `list_label` 输出 `role="list"` + 三语 `aria-label` 与子项 `role="listitem"`，自定义色序 蓝 / 绿 / 金 / 紫，数字按 `[data-tone]` 取 `--flt-ink`；`<720` 2 × 2、`<480` 22px）。01 器件类型（`6 种 · 3 频率门 + 3 专用`）：说明 + 三项图例（等宽 3 列铺满内容宽、`<640` 单列；色块 = 通带 / 曲线 = 原文描述的形状（示意）/ 摘词 = 原句里出现的用途词）+ A 频率门 3 / B 专用器件 3 两组曲线卡（组头提示在 `.md-flt-group-head` 内、底边框在提示下方；`>=1024` 3 列、720–1023 单列横排卡（曲线左 220px）、`<720` 单列纵排、曲线屏铺满卡片内容宽（随容器宽度重绘））；卡内序号 / 名称 / 缩写（按设计 10px）/ 曲线屏（右上曲线读法键）/ 说明 / 原文摘词两枚；纯编号与英文小标按设计 9–10px，覆盖条标题 `max(11px, var(--md-text-3xs))`（中文 12px）。02 选用要点（`4 条`）：说明 + 4 / 6 覆盖条（覆盖读数由 `filter_covered_indices()` 按器件名在四条原句里出现计算；点亮 chip 实线 + 色点，未点亮虚线 + 灰点 + `aria-label` 后缀「四条要点未点名」，不靠降低不透明度；6 / 3 / 2 列随断点）+ 2 × 2 场景卡（`<900` 单列；序号 / 场景 18px / 器件 chip / `要防` / 原文整句 / 摘词）。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名徽标与页尾说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加、不画进页面；首帧挂页头、读数与 01，02 包 `Deferred`（占位 31rem，见 `docs/engineering/performance.md` §2）。复用 `ResponsiveGlyph` 时补了 `focusable="false"`；`ModernReadoutBand` 改为所有版式都输出 `data-tone`、新增可选 `list_label`（读数版式规则改按 `data-layout` 匹配行内 / 堆叠，共享色序只染行内 / 堆叠版式）；设计板已同步覆盖条去 opacity / chip 可折行 / 曲线屏 screen-shadow / `<720` 页头 gap 14px；页面没有新增跨页通用组件，页面专属类别的页面不借用 |
| `.md-mlab-*` | **测量实验室**（`pages/measurement_lab/modern`，设计板 `pg_measurement_lab`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都走 `ModernPanel` 默认正文内距（14px）。页头：眉标 `MEASUREMENT LAB / ERROR BENCH` + 30px 标题 + 等宽后缀 `MEASUREMENT LAB` + 4 组派生计数 `2 台演示 · 4 件校准 · 5 条陷阱 · 18 段文字` + 副标题 + 导语 + 三步读法索引（`01 调损耗 → 02 走校准 → 03 查陷阱`，蓝 / 金 / 行动橙）+ 带竖线与 `SCOPE` 标签的范围说明；右侧 380px 实验台（`实验台 / BENCH` + `示意 · 非测量` + 360×188 实验台按自身宽度重绘、高度封顶 187px（`mlab_bench_geometry`：TX → 驻波表 → 馈线 → 天线，正向实线 / 反射虚线，线圈随宽度展开）+ 两项图例（等宽 2 列、`<480` 单列）+ 表头 / 天线端两格读数 + 底注，`<1024` 铺满整宽）。4 项读数走 `ModernReadoutBand` 的 `Measured`（传 `list_label` 输出 `role="list"` + 三语 `aria-label` 与子项 `role="listitem"`，自定义色序 蓝 / 金 / 行动橙 / 紫，数字按 `[data-tone]` 取 `--mlab-ink`；`<720` 2 × 2、`<480` 22px）。01 馈线台（`交互演示 A · 表头 3.0 : 1 · 损耗 0.2–3.0 dB`）：说明 + 左 350px 控制台（馈线单程损耗大字 `0.5` + 默认标仅在默认值时出现 + 共享 `ui::Slider`（0.2–3.0 dB、步进 0.1、刻度 0.2 / 1.0 / 2.0 / 3.0，刻度随界面语言切小数分隔符，`id` 与 `<label for>` 关联）+ 拖动提示 + 表头 3.0 → 天线端真值读句 + 三档刻度注记 `0.5 → 3.6 / 1.0 → 4.4 / 2.0 → 8.6` + 注记说明）+ 右掩盖曲线屏（`掩盖曲线 / MASK` + `示意 · 非测量` + 560×312 曲线按盒子宽高比重绘（`fit_svg_geometry` + `use_svg_size`，`height: auto`）——无损对角线 / 当前损耗曲线 / 阴影 / 3.0 竖导引线与两点 / 12:1 截断（图内 `METER` / `TRUE` / `CLAMP` 为固定仪表微标，不随语言翻译；读图语义由本地化 `aria-label` 承担）+ 三项图例等宽 3 列铺满卡片（`<640` 单列）+ 读图注）+ 下方方向性下限尺（`另一个方向的误差 / DIRECTIVITY FLOOR` + `20 dB` + 1.0 / 1.2 / 1.5 / 3.0 比例尺 + 红色不可信区与 `不可信 < 1.2` 旗标，位置由常量派生 + 右侧整句原文；`<900` 纵排）；`<1024` 控制台与曲线纵排、单列时曲线屏铺满面板内容宽，`<720` 整宽。02 校准台（`交互演示 B · 4 件套 · 当前 01 / 04`）：说明 + S-O-L-T 四枚 Chip 轨道（共享 `ChipGroup` / `Chip`，`role="radiogroup"` + `aria-checked`；选中态沿用共享蓝色语义，`<720` 2 × 2 网格）+ 下方左 250px 标准件卡（`STEP 01 / 04` / 52×52 连接件字形固定比例锁盒 / 40px 字母 / 中文名 / 英文）/ 右说明卡（整段原文 / 读法键 / 4 格进度 / 循环提示 / `ui::Button` `下一步`；`<1024` 标准件卡改横排、说明卡在下，`<640` 按钮左对齐、提示落到下一行）。03 陷阱手册（`5 条`）：说明 + 列头（`No. / 读数症状 / 为什么会这样`）+ 5 行台账（编号 / 分类词 / 症状 / 机理，`**匹配**` 经 `emphasis_parts` 渲染为粗体；`<900` 隐藏列头、行改 44px / 1fr 两列、说明跨到第二列）。设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与 04 页尾缺席说明不进产品页；路由外壳不追加自测与相关主题；首帧挂页头、读数与 01 馈线台，02 / 03 各包 `Deferred`（占位见 `docs/engineering/performance.md` §2）。页面没有新增跨页通用组件，页面专属类别的页面不借用 |
| `.md-mtr-*` | **测量仪表**（`pages/meters/modern`，设计板 `pg_meters`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；两块面板都走 `ModernPanel` 默认正文内距（14px）。页头：眉标 `EQUIPMENT / TEST INSTRUMENTS` + 30px 标题 + 等宽后缀 `TEST INSTRUMENTS` + 4 组派生计数 `9 台仪表 · 17 项测量对象 · 3 族 · 27 段文字` + 副标题 + 导语 + 三步读法索引（`A 认族 → B 找表 → C 反查`，蓝 / 金 / 绿）+ 带竖线与 `SCOPE` 标签的范围说明；右侧 380px 仪表台（`仪表台 / BENCH` + `9 台 · 3 族` + 三族三行各 66px 族签（字母 / 族名 / 台数）与 2 / 4 / 3 个槽位（22×18 小字形 + 短名；`<720` 族签横排、槽位在族签下方，`<1024` 族段单列但仪表台仍为 66px 族签 + 槽位两列）+ 底注，`<1024` 铺满整宽）。4 项读数走 `ModernReadoutBand` 的 `Measured`（传 `list_label` 输出 `role="list"` + 三语 `aria-label` 与子项 `role="listitem"`，自定义色序 蓝 / 金 / 绿 / 紫，数字按 `[data-tone]` 取 `--mtr-ink`；`<720` 2 × 2、`<480` 22px）。01 台面（`9 台 · 3 族 · 2 / 4 / 3`）：说明 + 四项图例（等宽 4 列铺满内容宽、`<1024` 2 列、`<640` 单列；三族色点 + 表面 = 控件布局（示意））+ A 电与场 2 / B 功率与匹配 4 / C 波形与频谱 3 三族段（族头字母 / 族名 / 台数 / 英文微标 / 测量对象提示；`<1024` 族头改两列网格、族段单列）+ 九张表面卡（`>=1024` 按族 2 / 4 / 3 列、`<1024` 2 列、`<720` 单列；卡 = 编号 / 英文微标 / 名称 / 表面示意 / 测量对象 chip / 用途；名称与用途经 `kt_tracked`，测量对象按译文 ` / ` 拆成 chip 并允许长译文折行）。九张表面示意是 `viewBox` 160×96 的固定比例小图（`width: 100%; max-width: 300px`、`<720` 320px，`height: auto` 居中，不做几何重绘），`role="img"` + 本地化 `aria-label`（只画控件布局，不标量程与读数），图内左上角 `DMM` / `SWR` / `PWR` 等是固定仪器微标。02 选表盘（`17 项 · 量 → 表`）：说明 + 三列（`>=1024` 3 列、`<1024` 2 列、`<720` 单列；列头字母 / 族名 / 项数，每行 量 → 仪表短名，行色相取同行仪表）共 17 项（A 5 / B 7 / C 5，驻波比与驻波分列）。设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与 03 页尾说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加、不画进页面；首帧挂页头、读数与 01 台面，02 包 `Deferred`（占位 21rem，见 `docs/engineering/performance.md` §2）。页面没有新增跨页通用组件，页面专属类别的页面不借用 |
| `.md-pw-*` | **电源与电池**（`pages/power/modern`，设计板 `pg_power`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`）；页面内部只给组 / 单线图 / 红线 / 应急块排布，不再自带左右与底部内距（单线图与口径之间的 14px 由口径自身 `margin-top` 给出）。页头：眉标 `EQUIPMENT / POWER & BATTERY` + 30px 标题 + 等宽后缀 `POWER & BATTERIES`（10.5px / .18em、`<480` 10px）+ 3 组派生计数 `5 电池 · 6 要点 · 21 段文字` + 副标题 + 导语 + 四档读法索引（`01 认电池 → 02 看母线 → 03 守红线 → 04 备应急`，蓝 / 行动橙 / 危险红 / 绿；`<720` 2 × 2 无标签）；右栏 340px 13.8V 母线屏（`DC BUS` 头 + 46px 主读数 + 三节点轨道 + 注记；`role="img"` + 三语 `aria-label` 只包图形（读头 / 读数 / 轨道 / 标签），注记 `.md-pw-bb-note` 留在卡片内作普通文本读出，`<1024` 落到读法索引之后铺满整宽）+ 读图注。4 项读数走 `ModernReadoutBand` 的 `Inline`（自定义色序 蓝 / 行动橙 / 金 / 绿；标签把量词并进文案 `种电池` / `条要点` / `标准母线` / `件应急套`；`13.8V` 读数走 `BandReading::live` 随语言切换；上沿 2px 组色条与 12px 标签走页面规则；内距 `>=640` 8 / 14 / 12、`<640` 8 / 12 / 8、`<480` 8px 全边，`<1024` 2 × 2、`<480` 22px 数字）。01 电池柜（`5 种 · 2 组`）：12V 级成组 2 / 单节电芯 3 两组（组内保持源顺序），组头 + 提示 + 电压尺说明 + 卡片 `>=1024` 2 / 3 列、`<1024` 2 列、`<720` 单列；卡内编号 / 名称 / 组标签 / 单格或单节大字（西语逗号小数）/ 0–4V 电压尺（4px 轨 + 9px 点，填充与点只由 core 百分比定位；`role="img"` + 本地化语义名，刻度 `aria-hidden`）/ 原文电压行 / 备注。02 母线台（`三节点单线图 · 2 条口径`）：三节点 178px 横排 + 两段 `DC` 母线（`<720` 纵排），口径两列（`<900` 单列）。03 安全红线（`2 条`）：两条红线（`<900` 单列），危险色左边线 + 7% 淡底 + `DO NOT` / `CHECK` 与语气药丸。04 应急与存放（`4 件套 · 3 条存放要求`）：绿盒应急四槽 + 金盒存放三 chip（`<1024` 上下排、`<640` 四槽 2 × 2）。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名徽标与页尾说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加、不画进页面；首帧挂页头、读数与 01 电池柜，02 / 03 / 04 各包 `Deferred`（占位 14.5rem / 10.5rem / 14.5rem，见 `docs/engineering/performance.md` §2）。新增共享能力：`BandReading::live`（读数本身为本地化文本时随语言更新）。页面专属类，别的页面不借用 |
| `.md-pws-*` | **电源供应**（`pages/power_supply/modern`，设计板 `pg_power_supply`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`）；页面内部只给说明 / 图例 / 三型 / 母线 / 四查上间距（8–12px），不再自带左右与底部内距。页头：眉标 `EQUIPMENT / POWER SUPPLY` + 30px 标题 + 等宽后缀 `POWER SUPPLY`（10.5px / .06em）+ 4 组派生计数 `3 类电源 · 4 个概念 · 4 条要点 · 21 段文字` + 副标题 + 导语 + 三步读法索引（`01 看拓扑 → 02 认母线 → 03 核接线`，金 / 蓝 / 绿）+ 带竖线与 `SCOPE` 标签的范围说明；右栏 320px 母线示意（`母线示意 / DC BUS` + `SCHEMATIC`；三路输入（符号 + 名称 + 导线）→ 13.8V 母线 → 电台 `LOAD`；`role="img"` + 三语 `aria-label` 只包图形，注记 `.md-pws-net-note` 留在卡片内；`<1024` 落到读法索引与范围说明之后铺满整宽）+ 读图注。4 项读数走 `ModernReadoutBand` 的 `Inline`（色序 金 / 行动橙 / 蓝 / 绿；标签把量词并进文案 `类电源` / `标称母线` / `个稳压概念` / `条选用要点`；`13.8V` 走 `BandReading::live`；`--md-surface-2` 底、内距 8 / 14、`<480` 8px 与 22px 数字；`<1024` 2 × 2）。01 电源三型（`3 类 · 3 × 3 字段`）：说明 + 三色图例 + 3 张拓扑卡（符号 44 × 32，按 56:40 锁盒；编号 / 名称 / 段数提示；级联链按 `+` / `/` 拆段；特点整句按 `但 / 注意` 分绿 / 暖两色；`>=1024` 3 列、`720–1023` 横卡 `190px + 1fr`、`<720` 单列）。02 直流母线（`4 站 · 图形为示意`）：母线脊（13.8V → 0V）+ S1–S4 四站（`>=900` 三列 `36px / 1fr / 232px`、`<900` 图示下移、`<480` 站号 16px），图示为电压板（12V → 13.8V，可折行）/ 纹波两条 26px 高 `ResponsiveGlyph` 迹线 + `示意 · 非实测` / ΔU 压降 / 断路器 + 限流 · 短路。03 选用四查（`4 条`）：2 × 2 检查卡（方框编号 / 查项 / `CHECK` / 原句 / 底部摘词，`<720` 单列）。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名徽标与页尾说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头、读数与 01，02 / 03 各包 `Deferred`（占位 34rem / 21rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用 |
| `.md-trx-*` | **收发信机**（`pages/transceiver/modern`，设计板 `pg_transceiver`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`）；页面内部只给说明 / 指标列表 / 概念卡 / 决策卡上间距（12px），不再自带左右与底部内距。页头：眉标 `EQUIPMENT / TRANSCEIVER` + 30px 标题 + 等宽后缀 `TRANSCEIVER`（11px / .06em）+ 4 组派生计数 `6 项接收指标 · 4 个核心概念 · 4 条选购要点 · 30 段文字` + 副标题 + 导语 + 三步读法索引（`01 读指标 → 02 认链路 → 03 按用途选`，蓝 / 行动橙 / 绿）+ 带竖线与 `SCOPE` 标签的范围说明；右栏 380px 双链仪（`收发双链 / DUAL CHAIN` + `RX 5 · TX 4`；接收链 5 站（解调 / 中频 / 混频 / 镜像 / 前端，镜像虚线）+ 发射链 4 站（话筒 / 驱动 / 功放 / 保护）+ 右侧 56px 共用天线竖栏；C1–C4 角标挂在混频 / 镜像 / 功放 / 保护；`role="group"` + 三语 `aria-label`；`<1024` 落到读法与范围说明之后铺满整宽）+ 读图注。4 项读数走 `ModernReadoutBand` 的 `Inline`（色序 蓝 / 行动橙 / 绿 / 紫；量词并进标签 `项接收指标` / `个核心概念` / `条选购要点` / 段文字（复用 `bn-readout-segments`）；`--md-surface-2` 底、内距 8 / 14、`<480` 8px 与 22px 数字；`<1024` 2 × 2）。01 接收指标（`6 项 · 含义 / 影响`）：说明 + 6 张行卡（编号 / 英文微标 / 指标名 / 含义 / 影响；`>=1024` 四列、`720–1023` 两列、`<720` 单列；动态范围 `range` 与 IP3 `slope` 两张关系图跨后两列，`<480` 两端上下排、横条铺满）+ 纯 CSS 关系图（不标数值、量程或测试条件）。02 概念落点（`4 个 · RX C1–C2 / TX C3–C4`）：2 × 2 落点卡（C 编号 / 术语 / 英文微标 / `RX`·`TX` 站名 / 说明 / 关键行，`<720` 单列）。03 选购（`4 条`）：2 × 2 决策卡（编号 / 短名 / 关键行 / 摘词 / 原句，`<720` 单列）。符号按 24:20 的 `viewBox` 比例锁盒（站 20px、天线 22px 宽）；`read` 签名不计章节号（面板标题自带 01–03，`.md-trx-page` 写入 `interaction.css` 的排除名单）；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾面板、页头签名徽标与页尾说明不进产品页；页尾自测 3 题与相关主题 4 条仍由路由外壳追加；首帧挂页头、读数与 01，02 / 03 各包 `Deferred`（占位 24.5rem / 23rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用 |
| `.md-rcv-*` | **接收机关键指标**（`pages/receiver/modern`，设计板 `pg_receiver`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 图例 / 组 / 链 / 流程条 / 调整卡上间距（8–12px），不再自带左右内距。页头：眉标 `EQUIPMENT / RECEIVER METRICS` + 30px 标题 + 等宽后缀 `RECEIVER METRICS`（11px / .06em）+ 4 组派生计数 `6 项指标 · 7 条噪声基础 · 4 条改善要点 · 36 段文字` + 副标题 + 导语 + 三步读法索引（`01 看窗口 → 02 读指标 → 03 调接收`，蓝 / 行动橙 / 绿）+ 带竖线与 `SCOPE` 标签的范围说明；右栏 380px 信号窗口（`信号窗口 / SIGNAL WINDOW` + `SCHEMATIC`；左侧强端 / 弱端电平轴与 7 刻度；上端区 2px 红顶边 + `1dB 压缩点 P1dB` / `三阶截点 IP3`，中间橙框 `动态范围 · 两端之差`，下端区 2px 蓝底边 + `噪底 / MDS` / `−174 dBm/Hz`；绘图区 `role="img"` + 三语 `aria-label`，侧注 `SENS` / `SEL · IMG` 与读图注在绘图区外可读；`<1024` 落到读法与范围说明之后铺满整宽）+ 读图注。4 项读数走 `ModernReadoutBand` 的 `Inline`（色序 蓝 / 行动橙 / 绿 / 紫；量词并进标签 `项指标` / `条噪声基础` / `条改善要点` / 段文字（复用 `bn-readout-segments`）；`--md-surface-2` 底、内距 8 / 14、`<480` 8px 与 22px 数字；`<1024` 2 × 2）。01 指标牌（`6 项 · 3 核心 + 3 失真与假响应`）：说明 + 三项图例（小图 = 关系示意 / 文字 = 指标说明 / A / B = 读法分组）+ A 核心三项 3 / B 失真与假响应 3 两组（组头字母 / 组名 / 英文微标 / 条数 / 提示；`>=1024` 3 列、`<1024` 2 列、`<720` 单列）+ 6 张牌（编号 / 名称 / 英文微标 / 关系小图 / 含义 / 决定因素；牌顶 2px 色边）。六张关系小图是 `viewBox` 220×88 的示意（`sens` 门限 / `sel` 通带与邻道 / `dr` 两端之差 / `ip3` 1 : 3 / `block` 强邻道与 AGC / `image` 镜像打叉），走 `ResponsiveGlyph` + `fit_svg_geometry` 按元素盒子宽高比横向重绘、高度封顶 100px（`<720` 小图限宽 420px），`aria-hidden`，图内文字随界面语言切换。02 噪声链（`7 条 · 物理极限 → 可辨门限 → 级联`）：说明 + `ol.md-rcv-chain` 七行 N1–N7（编号节点压贯穿竖线、虚线行间；术语 / 英文微标 / 读法标签 / `ƒ` 公式标记（N3 / N6 / N7，3 处）/ 说明；`<720` 行距与节点收紧）。03 接收调整（`4 条`）：说明 + 四段场景流程条 + 2 × 2 场景卡（编号 / 场景名 / 英文微标 / 要点整句 / 底部动作与代价摘词；`<900` 单列）。`read` 签名不计章节号（面板标题自带 01–03，`.md-rcv-page` 写入 `interaction.css` 的排除名单）；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾面板、页头签名徽标与页尾说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头、读数与 01，02 / 03 各包 `Deferred`（占位 34rem / 24rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用 |
| `.md-rvw-*` | **设备评测文章**（`pages/rig_reviews/modern`，设计板 `pg_rig_reviews`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；两块面板（00 评测索引 / 02 指标名词表）都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），索引列表用负外边距贴到面板左右内沿。页头：眉标 `EQUIPMENT / REVIEW DOSSIER` + 30px 标题 + 等宽后缀 `REVIEW DOSSIER` + 4 组派生计数 `5 篇 · 4 台有实测 · 1 台未收录 · 3 项指标` + 副标题 + 立场句 + 三条口径（`条件在前` / `指标同源` / `主观分开`）+ 三步读法索引（`00 索引 → 01 档案 → 02 名词`，金 / 蓝 / 紫）+ 带竖线与 `SCOPE` 标签的范围说明 + 机型库入口；右栏 360px 实测覆盖盘（`实测覆盖 / MEASURED COVERAGE` + `4 / 5` + 五枚文件槽（蓝色 LED `实测` / 金色 LED `未收录`）+ Rob Sherwood 来源与 `CHECKED 2026-10-08` + 只标覆盖不显示读数的注；`<1024` 铺满整宽）。4 项读数走 `ModernReadoutBand` 的 `Measured`（色序 金 / 蓝 / 绿 / 紫；`5 篇评测档案` / `4 台第三方实测` / `3 项指标` / `3 条指标名词`；`--md-surface` 底、`<1024` 2 × 2、`<480` 21px、`<480` 英文后缀独占一行（同原型）；标题字号沿用共享页头 `<720` 26px / `<480` 24px（原型 24 / 21px，登记为取舍））。00 评测索引（`5 篇 · 4 实测 / 1 未收录`）：5 行 `编号 / 品牌型号 / 档位·频段 / 实测状态 / 数据时间 / 结论 / 定位`（`<1024` 两行网格、`<720` 纵排），`定位` 只做页内锚点：滚动、聚焦并高亮目标 2s，不改 URL、不筛选、不排序。01 评测档案带（`5 篇 · 4 台有实测 · 1 台未收录`）：五份档案按 core 行序，76px 文件脊（编号 / 竖排 `DOSSIER` / 状态 LED；`<720` 横置）+ 题头（品牌 / 型号 / 档位·频段 / 状态药丸 / 数据时间）+ 01 测试条件（前置金色块：4 格条件，未收录金色，`<1024` 2 × 2）+ 02 指标实测（三格读数：指标名按钮跳 `glossary-N` + 编号 + 屏幕读数格 `107 dB（2 kHz）` / `107 dB` / `−127 dBm` + 怎么量；未收录为虚线空读数格 + `NO DATA` 条 + `/gear` 入口；有实测时 `SOURCE` 行带来源、核对日期与 URL；`<720` 单列）+ 03 主观评价（`SUBJECTIVE · 非本站实测` 印章 + 编号行）+ 04 适用人群 / 05 结论判定条（结论格浅橙底 + 3px 左轨；`<1024` 上下排）。02 指标名词表（`3 条 · 指标名互链到这里`）：三张卡 `G-01`–`G-03` + `M-01`–`M-03` + 名词 / 含义 / 怎么量，保留 `glossary-0..2` 锚点与 `tabindex=-1` 高亮目标（`>=1024` 3 列、`<1024` 2 列、`<720` 单列）。`read` 签名不计章节号（面板标题自带 00 / 02、档案带标题自带 01，`.md-rvw-page` 的面板标题与 `.md-rvw-band-title` 写入 `interaction.css` 的排除名单）；设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与页尾说明不进产品页；页尾没有自测 / 相关主题 / 溯源。首帧挂页头、读数与 00 索引，01 档案与 02 名词表各包 `Deferred`（占位 208rem / 15rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用 |
| `.md-gear-*` | **设备评测与选购**（`pages/gear/modern`，设计板 `pg_gear`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；五块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`）。页头：眉标 `EQUIPMENT / GEAR REVIEWS` + 30px 标题 + 等宽后缀 `GEAR REVIEWS & BUYING GUIDE` + 5 组派生计数 `23 台机型 · 6 个类别 · 8 条按用途推荐 · 8 台有接收机实测 · 4 台并排` + 副标题 + 三类数据口径导语 + 四步读法索引（`01 按用途找起点 → 02 选类别与机型 → 03 看雷达与得分 → 04 录自己的实测`）+ `SCOPE` 范围说明；右栏 380px 机型矩阵（6 类 23 个型号槽，8 台有实测的右上角绿点，底注「圆点 = 原表有接收机实测（8 台），不标价格与具体读数」；`<1024` 铺满整宽）。4 项读数走 `ModernReadoutBand` 的 `Measured`（色序 行动橙 / 蓝 / 绿 / 金；`23 台机型` / `8 条按用途推荐` / `8 台有接收机实测` / `4 台并排上限`；`<720` 2 × 2、`<480` 22px；标题字号沿用共享页头 `<720` 26px / `<480` 24px，登记为取舍）。01 按用途推荐（2 列 → `<720` 单列）：八张 `P1–P8` 用途卡（用途 / 计数 / 机型 chip / 原句理由；机型串只按「 / 」拆）。02 选机台：A 类别 6 卡（互斥，类别色点）→ B 机型瓦片（对比顺序 `1–4` / 品牌型号 / 价格档 / `RX` 标，选中换系列色，未选左边框中性）+ 对比顺序托盘（`S1–S4` 与 `n / 4`）→ C 四个预设卡 + 六轴权重条（条长按最大权重归一化，未计入轴 `—` 降透明）；切换类别重置为当前类别前 3 台，上限 4 台（超出顶层错误提示）。03 对比台：左六轴雷达（`radar_viewbox` 按轴名实宽撑开，实线 = 原表 / 库、同色虚线 = 我的实测，图例含虚线样本）+ 右得分台账（0–100 条 / `缺：…` / `N 轴计入` / 依据不足 `—` 与提示 / `含你的实测值`）+ 三组 12 行参数对比表（走 `ui::Table`，分组行、`BEST` 淡底 + 左线、`<720` 首列 sticky + `SWIPE` 提示，表下三段注释）+ 空态「请至少选择一台机型进行对比。」。04 实测台账（`role="table"`，一行一台 × 四项 + 清空；`<1024` 表头隐藏、行变 2 × 2 卡；一台机型都没选时收起台账、显示空态「先选至少一台机型，这里才会列出实测台账。」，面板口径收到 `4 项 · 只存本机`）：每格走 `ui::Field` + 数字输入（十进制文本框，草稿信号驱动，越界 `aria-invalid` + 提示不保存），有基准两项（噪声底 / RMDR）标绿「叠加」、另两项标「仅记录」；下方四格测量条件与三条行为说明。05 选购要点（6 条编号原句）；相关主题由路由外壳追加、无自测 / 溯源。`read` 签名不计章节号（`.md-gear-page` 写入 `interaction.css` 排除名单）。首帧挂页头、读数与 01 用途卡，02–05 各包 `Deferred`（占位 32rem / 78rem / 32rem / 17rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-gear-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-gear-page-redesign.md#refactory-review) |
| `.md-amp-*` | **功率放大器**（`pages/amplifier/modern`，设计板 `pg_amplifier`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；两块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 分组 / 边界条 / 边界卡上间距（8–12px），不再自带左右与底部内距。页头：眉标 `EQUIPMENT / POWER AMPLIFIER` + 30px 标题 + 等宽后缀 `POWER AMPLIFIER`（11px / .06em）+ 3 组派生计数 `5 个核心概念 · 4 条使用要点 · 14 段文字` + 副标题「功率放大 · 线性度 · IMD」+ 导语 + 三步读法索引（`A 认末级与增益 → B 读线性度 → C 选类别 · 守边界`，行动橙 / 金 / 绿）+ 带竖线与 `SCOPE` 标签的范围说明；右栏 380px 末级功放台（`末级功放台 / FINAL STAGE` + 右侧「示意」12px；三站链路 低功率 RF 输入 → 末级 PA（C1 角标）→ 天线（负载），符号 24:20 锁盒（台 20px / 概念卡 16px 宽）；Q1 输入 / 输出比例条（34% / 92%）；Q2 压缩点与交调两张关系图（`pa_comp_geometry` / `pa_imd_geometry`，高度封顶 92px、宽度超 200 时 viewBox 横向重绘）；Q3 A / AB / C 类别尺（线性与效率反向条，C 类「仅限 FM / CW」）；`role="group"` + 三语 `aria-label`，`<1024` 落到读法与范围说明之后铺满整宽）+ 读图注。4 项读数走 `ModernReadoutBand` 的 `Inline`（色序 行动橙 / 绿 / 金 / 紫；量词并进标签 `个核心概念`（复用 trx 词条）/ `条使用要点` / 段文字（复用 `bn-readout-segments`）/ `自测与相关`（复用 `af-readout-after`）；`--md-surface-2` 底、内距 8 / 14、`<480` 8px 与 22px 数字；`<1024` 2 × 2）。01 核心概念（`5 条 · 2 + 3 分组`）：说明 + A · 放大链（2 张）/ B · 线性度与类别（3 张）两组（组头字母 · 组名 / 英文微标 / 条数 / 提示；`<720` 单列）+ 5 张卡（编号 / 术语 / 英文微标 / 关系图与读图注 / 整句说明 / `原文摘词` 标签与摘词；C5 宽卡 `>=900` 两列、`<900` 单列）。02 使用要点（`4 条`）：说明 + 四道边界条（`01 信号 · 线性` 等；`>=720` 4 列、`480–719` 2 列、`<480` 单列）+ 2 × 2 边界卡（编号 / 短名 / 边界名 / 关键行 / 摘词 / 整句，`<720` 单列）。`.md-amp-page` 写入 `interaction.css` 的排除名单（面板标题自带 01–02，不重复编号）；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾面板、页头签名徽标与页尾说明不进产品页；`PA_CLASSES` 的效率数值不引入；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头、读数与 01，02 包 `Deferred`（占位 24rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-amplifier-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-amplifier-page-redesign.md#refactory-review) |
| `.md-mw-*` | **微波通信**（`pages/microwave/modern`，设计板 `pg_microwave`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 频率尺 / 波段列表 / 剖面链 / 要点卡上间距（8–14px），不再自带左右与底部内距。页头：眉标 `MICROWAVE / LINK BENCH` + 30px 标题 + 等宽后缀 `MICROWAVE`（11px / .06em）+ 4 组派生计数 `3 个波段 · 3 个核心概念 · 3 条操作要点 · 18 段文字`（复用 `rt-band-count` / `trx-count-concepts` / `atv-op-tip-count` / `wspr-segment-count`）+ 副标题「10GHz+ · 抛物面天线 · 波导」+ 导语 + 三步读法索引（`01 选波段 → 02 认链路 → 03 先对准再发射`，行动橙 / 金 / 绿）+ 带竖线与 `SCOPE` 标签的范围说明；右栏 360px 点对点链路台（`点对点链路 / LINK` + 右侧「示意」12px；A / B 两台抛物面 + 窄波束 + AIM 对准点，`mw_link_geometry` + `use_svg_width`，原稿 320 × 150、显示高度封顶 159px，宽容器下 B 台随右端平移、波束与网格横向展开；`role="img"` + 三语 `aria-label`；台下三格读数 `3cm / 波段 / 10.0–10.5 GHz`、`A ⇄ B / 窄波束 / 两台抛物面`、`AIM / 先对准 / 再发射`，`role="list"`，`<480` 纵排；`<1024` 落到读法与范围说明之后铺满整宽）。4 项读数走 `ModernReadoutBand` 的 `Inline`（色序 行动橙 / 金 / 绿 / 紫；量词并进标签 `个波段`（复用 `bc-stat-bands`）/ `个核心概念` / `条操作要点` / `段文字`；`--md-surface-2` 底、内距 8 / 14、`<480` 8px 与 22px 数字；`721–1024` 仍 4 格、`<720` 2 × 2）。01 波段梯（`微波频段 · 3 段 · 波长 → 频率 → 用法`）：说明 + 共用 8–52 GHz 线性频率尺（`mw_axis_pos` / `mw_band_pin_pos` 按中心频率落位 3 枚针，5 枚刻度 10–50，`role="img"` + 三语 `aria-label`）+ 3 行波段（编号 / 大号波长 / 英文微标签｜名称 / 频率 / 说明 / 原文摘词；左 2px 色条；`<720` 纵排）。02 抛物面链（`核心概念 · 3 条 · 抛物面 → 波导 → 对准`）：说明 + 剖面屏（`链路剖面 / LINK SECTION` + 「示意」、剖面按自身宽度重绘：`mw_dish_geometry` + `use_svg_width`，原稿 420 × 300、显示高度封顶 300px，宽容器下波导 / 网格 / 窄波束横向展开、对准十字锚右；三项等宽图例行铺满卡片（`<480` 单列）、读图注）+ 3 条概念卡（编号 / 英文微标 / 术语 / 整句 / 摘词；`>=1024` 左图右卡、`<1024` 纵排且剖面屏铺满面板内容宽）。03 开台三则（`操作要点 · 3 条 · 顺序 / 口径 / 边界`）：说明 + 3 张要点卡（编号 / 英文微标 / 字形（40 × 36 盒内按 44 × 40 viewBox 等比缩放）/ 摘词标题 / 整句 / 摘词；`>=900` 3 列、`<900` 单列）。`.md-mw-page` 写入 `interaction.css` 的排除名单（面板标题自带 01–03，不重复编号）；设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与脚注说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头、读数与 01，02 / 03 各包 `Deferred`（占位 34rem / 14rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-microwave-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-microwave-page-redesign.md#refactory-review) |
| `.md-mob-*` | **车载 / 移动电台**（`pages/mobile/modern`，设计板 `pg_mobile`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 概念卡 / 工位卡 / 规则卡上距（12px）。页头：眉标 `EQUIPMENT / MOBILE` + 30px 标题 + 等宽后缀 `MOBILE STATION`（11px / .06em）+ 4 组派生计数 `4 个核心概念 · 4 条安装要点 · 4 条操作要点 · 20 段文字`（复用 `trx-count-concepts` / 新增 `mob-count-install` / `atv-op-tip-count` / `wspr-segment-count`）+ 副标题「车台安装 · 电源布线 · 噪声抑制」+ 导语 + 三步读法索引（`A 认四个词 → B 装四工位 → C 记四条操作`，蓝 / 金 / 绿）+ 带竖线与 `SCOPE` 标签的范围说明；右栏 380px 整车安装图（`整车安装图 / INSTALL MAP` + 右端 `P1–P4 · C1–C4`；车侧视 + 电源金 / 射频蓝 / 接地绿三条线 + 点火噪声波形，`mob_map_geometry` + `use_svg_width`，原稿 380 × 210、显示高度封顶 201px，宽容器下车辆保持原尺寸居中、公路向两侧延长；5 枚 P/C 标记走 `mob_pin_percent` 与车辆同一平移换算；`role="group"` + 三语 `aria-label`（8 参数派生），SVG `aria-hidden` + `focusable="false"`、标记 `aria-hidden`；四格图例 `role="list"` + 三语 `aria-label`（`<720` 2 × 2）；读图注；`<1024` 落到读法与范围说明之后铺满整宽，栏距 16px）。4 项读数走 `ModernReadoutBand` 的 `Inline`（色序 蓝 / 金 / 绿 / 紫；量词并进标签 `个核心概念`（复用 `trx-readout-concepts`）/ `条安装要点`（新增）/ `条操作要点`（复用 `mw-readout-tips`）/ `段文字`（复用 `bn-readout-segments`）；小注由概念术语 / 工位名 / 规则短名 / `4 × 2 + 4 × 2 + 4 = 20` 派生；`721–1024` 仍 4 格、`<720` 2 × 2、`<480` 8px 与 22px 数字）。01 核心概念（`4 个 · C1–C4 车上的位置`，复用 `ms-concepts-title`）：4 张落点卡（编号 / 英文微标 / 术语 / 车上落点 / 说明 / 关键行；左 2px 色条；`<720` 单列）。02 安装要点（`02 安装要点 / INSTALL`、`4 条 · P1–P4 四工位`）：4 张工位卡（编号 / 22 × 18 盒内按 24 × 20 viewBox meet 等比缩放的字形 / 英文微标 / 工位名 / 位置 / 关键行 / 摘词 / 完整说明；上 2px 色条；`<720` 单列）。03 操作要点（复用 `ms-ops-title`、`4 条 · 行车 / 传播 / 安全 / 呼号`）：4 张规则卡（编号 / 短名 / 英文微标 / 场合 / 关键行 / 完整说明；左 2px 色条；`<720` 单列）。`.md-mob-page` 写入 `interaction.css` 的排除名单（面板标题自带 01–03，不重复编号）；设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与脚注说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头、读数与 01，02 / 03 各包 `Deferred`（占位 25rem / 24rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-mobile-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-mobile-page-redesign.md#refactory-review) |
| `.md-op-*` | **通联实务**（`pages/operating/modern`，设计板 `pg_operating`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；五块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 四拍 / 日志张 / 卡面 / 中继要点 / 接地列表上距（8–12px）。页头：眉标 `OPERATING / QSO RUN SHEET` + 30px 标题 + 等宽后缀 `QSO PRACTICE`（11px / .06em）+ 3 组派生计数 `23 条 · 38 段文字 · 5 道工序`（复用 `exam.formula-item-count` / `wspr-segment-count` / 新增 `op-count-processes`）+ 副标题「通联流程 · 日志 · QSL · 中继台 · 接地防雷」+ 导语 + 带 `SCOPE` 标签的范围说明；右栏 348px 工序单（`RUN SHEET / 5 工序` + `38 段文字`；5 行 01–05 通联流程 / 通联日志 / QSL 卡片 / 中继台 / 接地防雷，编号、英文小标与规模由 `OP_RUN_META` 与源表长度派生；表尾 `3 题自测`（`TOPIC_QUIZ_SIZE`）与 `3 条相关主题`（`RELATED` 条数）；`role="group"` + 三语 `aria-label`；`<1024` 落到导语与范围说明之后铺满整宽，栏距 16px）。01 通联流程（`01 通联流程 / QSO SEQUENCE`，`4 拍 · 一条完整通联`）：说明 + 4 张阶段卡（`01–04` 编号 + `CALL / REPLY / EXCHANGE / CLOSE` + 步骤名 + 说明，前三条上沿蓝条、最后一条行动橙条；第 1 条把英文 CQ 句放进发信屏 `TX`（`--md-screen-bg` 内凹 + 等宽）；`>=1024` 4 列、`720–1023` 2 × 2、`<720` 单列）。02 通联日志（`02 通联日志 / LOGBOOK`，`7 个字段` 复用 `rg-index-fields`）：说明 + 日志张（`QSO LOG` + `7 FIELDS` 复用 `rg-ics-sheet-count`；7 个字段带 01–07 序号与分格线，第 7 项跨两列；`<720` 单列）。03 QSL 卡片（`03 QSL 卡片 / QSL CARD`，`4 个区块 · 一张卡面`）：说明 + 虚线卡边卡面（`QSL / CONTACT CONFIRMATION` + 右上角金色邮票形 + A–D 四格 2 × 2 + `4 BLOCKS` 复用 `gnu-canvas-blocks`；卡面铺满面板正文宽度，不填示例内容；`<480` 四格收一列）。02 / 03 在 `>=1024` 成 7fr + 5fr 双栏（`.md-op-pair`），`<1024` 单列。04 中继台（`04 中继台 / REPEATER`，`4 条 · 异频 · 亚音 · 秩序 · 频差`）：说明 + 上下行示意（`role="img"` + 三语 `aria-label`；`op_duplex_geometry` + `use_svg_width` 按自身宽度横向重绘，原稿 320 × 190、显示高度封顶 203px，两端方框保持 84 × 76 原尺寸，箭头 / 频差括号 / 居中标签与亚音胶囊展开；`op-duplex-cap` 读图注「示意 · 不标具体频率与亚音值」；亚音胶囊宽 176，按最长西语译文留白）+ 4 条要点 2 × 2（短标签异频 / 亚音 / 先报呼号 / 频差从原文摘词，`<720` 单列）。05 接地与防雷（`05 接地与防雷 / GROUNDING`，`4 条 · 电台安全基线`）：说明 + 四条竖排检查线（编号 + 短名 + `GROUND / ARRESTER / STORM / POWER LINE` 英文短标 + 原文；左侧 2px 语气条绿 / 蓝 / 红 / 金，雷电条红条 + 红短标 + 正文色）。`.md-op-page` 写入 `interaction.css` 的排除名单（面板标题自带 01–05，不重复编号）；设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标（`STATIC · 编译期` / `SIG · READ` / `NO INPUT · 只读`）与脚注说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头与 01，02 / 03 与 04 / 05 两组双栏各包 `Deferred`（占位 25rem / 30.5rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-operating-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-operating-page-redesign.md#refactory-review) |
| `.md-ct-*` | **通联竞赛**（`pages/contest/modern`，设计板 `pg_contest`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 下一个竞赛与 04 全年竞赛用 `ModernPanel` 默认正文，02 赛季轨道、03 发令表与 05 参赛要点用 `flush=true`（全宽列表 / 分隔线），脚注走 `ModernPanelFoot`。页头：眉标 `OPERATING / CONTEST ALMANAC` + 30px 标题 + 等宽后缀 `CONTEST START DESK` + 副标题 `CQ WW · WPX · IARU · ARRL` + 范围说明；右栏 348px 赛历结构牌（`赛历结构 / STRUCTURE` + 四格派生计数 `7 站竞赛 / 10 个开赛日 / 8 个有赛月份 / 5 条要点`，`role="group"` 三语 `aria-label`；`<1024` 落到范围说明之后铺满整宽）。01 下一个竞赛（`01 下一个竞赛 / NEXT CONTEST` + 面板头 UTC 时钟 `HH:MM UTC`，每分钟刷新）：左卡「下一站 · 按月判定」站名 30px + `MM / 12` + 本月 / 下一场文案 + 等待文案 + 说明 + 三枚 `ui::Badge`（下一届月份 / 等待或本月（金描边 `.md-ct-tag-gold`）/ 名次）+ 口径说明；右卡「最近开赛日」`UPCOMING` 首条（`D-N` / `PAST`、名称、`M 月 D 日 · 说明`、34px 等宽读数 `DD 天 HH 时` 或「已开赛」、12 格月份刻度 `aria-hidden`、读图注；读数另带 `sr-only` 完整读屏句）；`>=1024` 7fr + 5fr，`<1024` 单列。02 赛季轨道：12 个月份格（`>=1024` 12 列 / `720–1023` 6 列 × 2 行 / `<720` 3 列 × 4 行），每格月份号 + 月份名 + 本月 / 下一场旗标 + 开赛站短名 chip（`CONTEST_RAIL`），本月金环与淡金底、下一场行动橙点与橙洗底，图例三项 + 空档说明，月份格 `aria-label` 为完整读屏名。03 发令表：表头 `# / 日期 / 赛事 / 倒计时 / 标记` + 10 行（`>=720` 五列 `36 96 1fr 128 84`，`<900` 收窄，`<720` 单行两行式：序号 / 日期 + 赛事 / 右侧读数，隐藏表头与标记、日期后显示「最近开赛」小标签），首条且未开赛带橙洗底 + 3px 橙左轨并标「最近开赛」，已开赛行降为 62% 透明度并保留「已开赛」；读数带 `sr-only` 读屏句；脚注保留日期口径。04 全年竞赛：`>=1024` 4 列 / `720–1023` 2 列 / `<720` 1 列季度列（Q1–Q4 + 月份范围 + `N 场`），7 张竞赛卡（序号 / 下一届月份 / 等待 / 名称 / 月份原文 / 说明 / 12 格 `start` 条（橙 = 下一场开赛月、蓝 = 其余开赛月，`aria-hidden`）/ 开赛月列表 / 下一场旗标），全局下一场卡片橙边 + 顶部 2px 橙条；脚注保留季度分组与 12 格读法。05 参赛要点：5 条便条（序号 + 摘词 tag（`CONTEST_TIP_TAGS`）+ 原文），桌面 2 列（3 + 2，第 5 条跨列），`<720` 单列，`<480` 编号 + 摘词一行、原文下一行。`.md-ct-page` 写入共享页面名单（`09-page-head.css` / `12-instrument.css` / `interaction.css`）；设计板专用的页尾 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与来源 / 派生脚注不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头 + 01 + 02，03 / 04 / 05 各包 `Deferred`（占位 40rem / 25rem / 15rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-contest-page-redesign.md#landing) |
| `.md-cb-*` | **竞赛 Cabrillo 日志**（`pages/cabrillo/modern`，设计板 `pg_cabrillo`）：共用 `09-page-head.css` 网格页头、`12-instrument.css` 面板与 `ModernPanelFoot`（`Divided`）。页头含 12px 后缀、派生计数、日志范围及竞赛录入出口；右栏为装饰性样例行，`<1024` 铺满整宽。`StickyPanel` 五项索引支持横滑，跳转时移交焦点、高亮 2s、不写 URL；延迟目标挂载后补跳。生成器与提交动线用 `flush=true`（全宽分栏与轨道分隔线），文件剖面用默认正文。生成器左栏 4 个带关联标签的输入、可换行的模式 / 交换 / 记分参数、来源计数和操作按钮；下载禁用原因用 `aria-describedby` 关联。右栏仅状态摘要动态播报，三格读数下的原文屏可聚焦、自滚，按批和行键控补齐。文件剖面有 4 张概念卡、16 个可折行的完整头字段、可横滚样例与 11 列令牌、示意记分带；提交动线 4 步。首帧挂页头、索引与生成器，文件剖面、提交动线各包 `Deferred`。页面专属类，别的页面不借用；断点与交互细节见[落地记录](../design/modern/s9-cabrillo-page-redesign.md#landing)。 |
| `.md-aw-*` | **DX 奖状体系**（`pages/awards/modern`，设计板 `pg_awards`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 奖状墙与 02 计数对象索引都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 卡片上距，脚注走 `ModernPanelFoot`。页头：眉标 `DX AWARDS / REGISTRY` + 30px 标题 + 等宽后缀 `DX AWARDS` + 4 组派生计数 `7 张奖状 · 4 家机构 · 7 类对象 · 28 段文字`（计数由 `ham_web_core::awards` 派生，段数复用 `knowledge.wspr-segment-count`）+ 副标题 + 导语 + 三步读法（读奖状 / 认机构 / 数对象，第三枚用紫色）+ 带 `SCOPE` 标签的范围说明（指向 `/log` `/progress` `/most-wanted` `/iota`）；右栏 380px 证书样本（`role="img"` + 三语 `aria-label`，金色顶边 + 双线内框 + 44px `DXCC` + 72px 钢印 + 全称 / 规则 + 两枚摘词 `100 个以上实体`（数值与单位由 `AWARD_META[0]` 派生）/ `按波段 / 模式细分` + `ISSUER · ARRL` / `SCHEMATIC · 示意`；`<1024` 落到导语与范围说明之后铺满整宽）。4 项读数（`.md-aw-readout`：`07 张奖状 / 04 家 / 07 类 / 28 段文字`，Gap Decorations 分隔、`<720` 2×2、带 `@supports not (row-rule: …)` 降级）。01 奖状墙（`7 张奖状 · 4 家机构`）：7 张证书按 `AWARDS` 原序（`>=900` 两列、`<900` 单列），每张证书顶行 `NO. 01 / 07` + `ISSUER · 机构`，左侧 34px 等宽简称 + 54px 钢印（`aria-hidden` / `focusable="false"`）+ 全称 14px 600 + 规则 13px，右侧 126px 门槛栏（`COUNT · 门槛` + 30px 数值 / 21px「规定」+ 单位 + 对象 + 口径，`role="group"` + 三语 `aria-label`；`<720` 移到规则下横排）；第 8 格登记卡（`REGISTRY · 登记卡` + `4 家机构` + `谁颁发 / WHO ISSUES` + 4 行机构色块 / 条数 / 奖项列表，`>=1024` 2×2、`<1024` 单列 + 颜色不表示难度的边界注）；机构分组、对象与门槛摘词由 `AWARD_META` / `issuer_groups()` 派生，`md-aw-page [data-tone]` 染 `--aw-tone` / `--aw-ink`（accent / blue / gold / green / violet，文字取各色 `-ink` 档）。02 计数对象索引（`7 类对象 · 5 张写明数字 · 2 张按机构规定`）：7 格对象 × 门槛（24px 对象字形 + `01–07` + 对象名 + `简称 · 机构` + 门槛读数 + 口径，`>=1024` 7 列 / `>=900` 4 列 / `>=720` 3 列 / 其余 2 列），一奖一对象、不画可点击控件。钢印（`viewBox 0 0 72 72`）与 7 枚对象字形（`viewBox 0 0 32 32`）保持固定方形、不拉伸；微字号按设计板原值、含汉字元素经 `html[lang^="zh"]` 抬到 12px，`<480` 面板 meta 折到标题下一行。设计板签名徽标（`STATIC · 编译期` / `SIG · LOG` / `NO INPUT · 只读`）、设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考 / 03 页尾）与「规定数量不补数字」「颜色只标机构」以外的派生说明不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；首帧挂页头与 4 项读数，01 奖状墙与 02 计数索引各包 `Deferred`（占位 49rem / 16.5rem，见[占位实测](../engineering/performance.md#deferred-占位高度)）。页面专属类，别的页面不借用；详见[产品落地与审核](../design/modern/s9-awards-page-redesign.md#landing) |
| `.md-iota-*` | **IOTA 海岛通联**（`pages/iota/modern`，设计板 `pg_iota`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 / 02 两个 `ModernPanel` 用默认正文（14px，不写 `flush`）。页头：眉标 `OPERATING / ISLAND AWARD` + 30px 标题 + 等宽后缀 `ISLANDS ON THE AIR` + 副标题 + 两段范围说明（要点数 4 由 core 派生）+ `RSGB · 主办` 标签（`SIG · READ` 不进产品页）+ 380px 岛组档案卡（`<1024` 整宽）：112px 示意印记（`role="img"` + 三语 aria、「示意印记 · 非凭证」）+ 2×2 四格读数 `1 奖状计划 / 5 核心概念 / 2 通联角色 / 4 参与要点`（Gap Decorations + 降级）+ 「本页不显示个人奖状进度，也不读取日志」。01 核心概念（`5 条`）：IOTA 56px 字标 + `RSGB` 方印 / `岛组编号` 44px `AS – xxx` 解剖（`role="img"`）+ 2 示例（`AS-xxx / 亚洲`、`OC-xxx / 大洋洲`，来自 core `group_code_examples`）/ 两张角色卡（`>=480` 并排，54px 线稿、摘词标签：激活者行动橙 + 蓝追逐者）/ 金边奖状条（68px 圆印 + 门槛 / 结果读数，左侧金轨保持 14px 内缩）/ `FLOW` 关系链（四步 + 非官方流程）；首块概念区（贴顶 / 左右贴边）、角色区、关系链与脚注按 14px 规则贴到面板内沿，内部轨道用 Gap Decorations。02 参与要点（`4 条`，`Deferred` 占位 22rem）：4 行编号批注（28 / 40px 号列 + 标签 + 右侧摘词标记 + 正文），列表行与脚注横向贴边。`md-iota-page [data-tone]` 染 `--iota-ink`（accent / blue）；`md-iota-page` 已并入 `read` 签名的面板标题排除名单；`<480` 面板 meta 折行、角色 / 示例 / 奖状转单列，`<360` 印记 84px、字标 48px。设计板签名徽标与设计板专用面板不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；详见[产品落地与审核](../design/modern/s9-iota-page-redesign.md#landing) |
| `.md-dx-*` | **DX 远距离通信技巧**（`pages/dx/modern`，设计板 `pg_dx`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 / 02 两个 `ModernPanel` 用默认正文（14px，不写 `flush`）。页头：眉标 `OPERATING / DX CHASING` + 30px 标题 + 等宽后缀 `DX TECHNIQUES` + 三组派生计数 `4 概念 · 4 要点 · 12 段文字` + 副标题 + 范围说明 + 三读数（听 / 发、UP 1–10 kHz、20m 14.190–14.200）+ 360px 分裂台（A/B 双轨 + UP 连线 + DX 窗口条 + 三格读数，`<1024` 铺满整宽）；01 四张通道卡（2×2，`<720` 单列，读法键 + 96×48 迷你字形锁盒，`<360` 64px）；02 呼叫堆（6 条示意条、第 4 条被点到，`role="img"` 名称含免责口径）+ 四条「原文 + 要做 + 禁止 / 条件」（`≥1024` 左右分栏，平板起上下排）。`<360` 标题 22px / 后缀 10px / 三读数值 12px / 呼叫条编号列 50px；`<=720` 面板内距按共享 `--md-panel-pad` 14px（设计板 12px，已登记）。签名徽标 `STATIC · 编译期` / `SIG · READ` 按 §5.3 不进产品页。详见[产品落地与审核](../design/modern/s9-dx-page-redesign.md#review)。 |
| `.md-dxp-*` | **DX 远征**（`pages/dxpedition/modern`，设计板 `pg_dxpedition`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 / 02 两个 `ModernPanel` 用默认正文（14px，不写 `flush`）。页头：眉标 `OPERATING / DXPEDITION` + 30px 标题 + 等宽后缀 `DXPEDITION` + 三组派生计数 `5 概念 · 5 要点 · 15 段文字` + 副标题 + 导语 + 三步读法（`01 读任务书 / 02 守呼叫规程 / 03 自测与相关`）+ `SCOPE` 范围说明 + 380px 远征条（虚线航迹 + WHY / CREW / FUND / LOG 四行 + `TEMP STATION` 边界注，`<1024` 铺满整宽）→ 4 项读数（Gap Decorations + 降级，`<720` 2×2）→ 01 五张档案卡（D1 宽卡 + D2–D5 2×2，`<900` 单列；五张关系图：路线 / 稀有度尺 / 团队矩阵 / 经费来源 / 日志路径；航线 SVG 走 `ham_web_core::page_head_svg::dxped_strip_track_geometry` / `dxped_route_track_geometry` 按盒子宽高比重绘，小飞机与圆点保持原尺寸与比例；小字形 24×24 锁 18 / 16 / 15px）→（首帧后，`Deferred` `34rem`）02 五步规程（`≥1024` 左五步 / 右 split 两车道，`<1024` 上下排；`<720` 经费单列、`<480` 团队矩阵单列、`<360` 卡片标题 15px / 规程号列 38px）。含汉字小字中文抬到 12px（`html[lang^="zh"]` 段）。签名徽标 `STATIC · 编译期` / `SIG · LOG` / `NO INPUT · 只读` 按 §5.3 不进产品页。详见[产品落地与审核](../design/modern/s9-dxpedition-page-redesign.md#landing)。 |
| `.md-rare-*` | **DXCC 稀有度榜单**（`pages/most_wanted/modern`，设计板 `pg_most_wanted`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 / 02 / 03 三个 `ModernPanel` 用默认正文（14px，不写 `flush`）。页头：眉标 `DXCC / MOST WANTED` + 30px 标题 + 等宽后缀 `RARITY BOARD` + 三组派生计数 `20 个内置实体 · 3 档稀有度 · 实时榜最多 30 条` + 副标题 + 导语 + 三步读法（看实时榜 / 对猎取清单 / 读概念与策略，蓝 / 金 / 紫）+ 领域标签（实时榜 · 只读 / 猎取清单 · 本地保存）+ `SCOPE` 范围说明 + 360px 阶梯样本（`role="img"` + 三语 `aria-label`；三档横条 `05 / 11 / 04` + 20 格刻度 + `结构示意 · 非实时` + 底注「三档合计 5 + 11 + 4」与 `内置稀有实体 / 20 · 3 档`；`<1024` 落到导语与范围说明之后铺满整宽）→ 4 项读数（`20 内置实体 / 03 稀有度 / 30 实时上限 / 08 概念与策略`，Gap Decorations + 降级，`<720` 2×2）→ 01 实时稀有榜（`Club Log · 最多 30 条 · 服务端缓存 6 小时`；状态条（状态行 `role="status"` + `aria-live="polite"`）/ 三条图例 / 两列名次台 `1–15 / 16–30`（按返回条数 `ceil(n/2)` 分栏；前三名 gold、4–10 名 blue；名次条宽度 `wanted_bar_width` 只按名次递减，末列 10%；ADIF 等宽）/ 来源 `SOURCE · CLUB LOG / api=1` / 加载三行骨架 +「正在获取实时榜单…」/ 失败与空态固定文案 + `#md-rare-watch` 锚点链接；脚注两条口径）→（首帧后，`Deferred` `45rem`）02 猎取清单（搜索 `Field` + `Input(Search, clearable)` 挂 `use_debounced`；命中提示 `N / 20 条 · 不区分大小写`；20 格进度复用 `.md-bar-cell`（按已通联条数点亮前 N 格）、手动 / 日志分计（标签 `rare-progress-manual` / `radio.log`，数值 `<b>` 加粗）；三档分组组头热度 + 档名 + 组计数 + `已通联 x / y`（标签 `log.worked` + `<b>` 数值），组内 2 列行（`Checkbox` 全名 `aria-label`、前缀、实体名、`日志` 标记、三格热度 + 档名，`<480` 隐藏档名；日志独占行 `disabled` 且保持已勾选观感）；日志命中快照从 `logbook.with_untracked` 借用；搜索无命中空态）→（首帧后，`Deferred` `21rem`）03 读法与策略（左 4 条概念 / 右 4 条策略双栏，轨道分隔走 Gap Decorations + 降级，`<900` 单列；编号只表示阅读顺序）。`md-rare-page [data-tone]` 染 `--rare-tone` / `--rare-ink`（accent / blue / gold / violet）；`<480` 面板 meta 折到标题下一行（页面规则只补 `flex-basis: 100%` / `margin: 0`）；含汉字小字中文经 `html[lang^="zh"]` 抬到 12px。签名徽标 `SIG · BROWSE`、设计板专用面板与设计期脚注按 §5.3 不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加；像素风保留旧版四块（`pages/most_wanted/pixel/`）。页面专属类，别的页面不借用；详见[产品落地与审核](../design/modern/s9-most-wanted-page-redesign.md#landing)与[第二轮审核](../design/modern/s9-most-wanted-page-redesign.md#review-2) |
| `.md-qrp-*` | **QRP 低功率操作**（`pages/qrp/modern`，设计板 `pg_qrp`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都用 `ModernPanel` 的 `flush` 正文（四档限值条与分隔行贴边，块内左右 14 / 16px 与脚注走 `ModernPanelFoot` 默认档），页面内部只给块间上 / 下间距与行内距。页头：眉标 `REFERENCE / QRP OPERATING` + 30px 标题 + 等宽后缀 `低功率 / QRP`（12px）+ 三组派生计数 `5 个概念 · 4 件设备 · 4 条要点` + 副标题 + 范围说明（三个站内链接：通联实务 / SOTA·POTA / 收发信机）+ 300px 功率读数卡（`POWER / 功率口径` + 5W 主读数 + 10 / 1 / 20 W 三条；`<1024` 纵排铺满整宽、`<720` 隐藏）。01 功率与姿态（4 档限值条 `< 1 W` / `≤ 5 W` / `≤ 10 W` / `20 W`，上沿 2px 色条 `--qrp-tone`；3 行概念 180 / 1fr / 190，QRP 精神通栏 `data-creed` wash 底 + 2px 行动色左线，`1024–720` 两列、`<720` 单列 + 四档 2 × 2）。02 传播与频率（2 卡 2 列 → 单列；模式 tag `md-qrp-mode` 24px、频点牌 `md-qrp-plate` 频点 20px / `<480` 18px；`<720` 导语隐藏）。03 装台四件（28 / 40 / 170 / 1fr / 200 五行清单，天线行 `data-elevated` wash 底 + 2px 行动色左线与 `data-lead` 摘词；30×24 线稿字形 `md-qrp-glyph-svg` 装饰 `aria-hidden`；平板 4 列、窄屏 3 列）。04 上台四条（总则卡 + 3 张平行卡；`<1024` 单列、`<720` 收成连续清单并隐藏英文小标）。`read` 签名不计章节号（面板标题自带 01–04），`.md-qrp-page` 写入 `interaction.css` 的排除名单；页尾自测 3 题与相关主题 3 条由路由外壳追加、不画进页面；首帧挂页头与 01，02 / 03 / 04 各包 `Deferred`（`21rem` / `20rem` / `20rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-qrp-page-redesign.md#landing)。页面专属类，别的页面不借用 |
| `.md-ew-*` | **应急通信 EmComm**（`pages/emcomm/modern`，设计板 `pg_emcomm`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都走 `ModernPanel` 默认正文内距（14px，不写 `flush`）；导语下沿与四块脚注上沿是正文内缩进 14px 的分隔线（设计板 `.s9-panel-body` 14px + 末尾归一化规则的实测值），页面只给块间上 / 下间距与卡片内距。页头：眉标 `REFERENCE / EMERGENCY COMMS` + 30px 标题 + 等宽后缀 `应急 / EMCOMM` + 三组派生计数 `6 个概念 · 4 条频率 · 5 条纪律` + 副标题（`knowledge.ares-amateur-emergency-service`）+ 范围说明（两个站内链接：`/radiogram`、`/portable`）+ 300px 值班台卡（斜纹条 + `WATCH DESK / 值班台` + 大字「先听后发」+ `3 / 3 / 5` 三行读数 + 脚注；`<1024` 纵排铺满整宽，`<720` 隐藏并收起空页头动作区）。01 组织与概念（3 张证章卡：`01–03` + 地域 / 类型标签 + 42×34 字形 + 英文全称 + 缩写 + 原文；`1024–720` 两列 + 末张通栏、`<720` 单列、`<480` 标签允许折行）。02 现场节点与报文（两张节点卡 + 通栏 NTS 报文卡：左说明 + `/radiogram` 链接 + 读法条，右 380px 报头八段表 4×2 + 尾部三段；`<1024` 上下排、`<720` 报头 2×4）。03 应急频率（金色警示条 `role="note"` + 三个波段 VHF / UHF 两列 + HF 通栏两张频点牌，等宽频值 24px / 长读数 19px / `<480` 20px 与 17px；`<720` 三个波段纵排、HF 频点上下）。04 值班五律（总则卡 + 158px 印章 + 4 张纪律卡 2×2；`<720` 印章横条、纪律单列）。`read` 签名不计章节号（面板标题自带 01–04），`.md-ew-page` 写入 `interaction.css` 排除名单；页尾自测 3 题与相关主题 3 条由路由外壳追加、不画进页面；首帧挂页头与 01，02 / 03 / 04 各包 `Deferred`（`31.5rem` / `28rem` / `27.5rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-emcomm-page-redesign.md#landing)。页面专属类，别的页面不借用 |
| `.md-wlk-*` | **Winlink 无线邮件**（`pages/winlink/modern`，设计板 `pg_winlink`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都走 `ModernPanel` 默认正文内距（14px，不写 `flush`）；链路条按 14px 规则用负外边距贴到面板内沿，其余网格 / 导语 / 脚注只给上 / 下间距，脚注上沿为正文内缩进 14px 的分隔线。页头：眉标 `OPERATING / WINLINK` + 30px 标题 + 等宽后缀 `RADIO EMAIL VIA RMS GATEWAY` + 3 组派生计数 `6 概念 · 6 种调制 · 4 条要点` + 副标题 + 范围说明（`不展开` 加粗）+ 320px 邮件分发单（抬头 + 信封邮票 + 5 字段 + 脚注；`<1024` 纵排铺满整宽、三列字段，`<720` 两列，`<360` 隐藏邮票且单列）。01 系统与网关（通栏链路条四节点 + C1 / C2 概念卡；`<900` 链路 2×2、网格单列）。02 调制方式（C3 / C4 路线卡 + 介质条三格 + A / B / C 三组六行调制架；调制行四列 `150 / 178 / 1fr / 170` → `<1024` 三列两行 → `<900` 两列三行 → `<720` 单列）。03 可靠性与速率（导语 + ARQ / FEC 两张卡 + 四格示意图与双向速率尺 / 两个词标签；`<900` 单列、`<360` 四格 2×2、`<480` 速率尺换行）。04 应急用法与要点（金色主条 T1 + 三张操作卡，`<900` 单列）。`read` 签名不计章节号（面板标题自带 01–04），`.md-wlk-page` 写入 `interaction.css` 排除名单；页尾自测与相关主题未登记、整块不出现；首帧挂页头与 01，02 / 03 / 04 各包 `Deferred`（`64rem` / `27rem` / `22rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与记录](../design/modern/s9-winlink-page-redesign.md#landing)。页面专属类，别的页面不借用 |
| `.md-ev-*` | **活动日历**（`pages/events/modern`，设计板 `pg_events`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 年度轨道与 04 追踪入口走 `ModernPanel` 默认正文内距（14px，不写 `flush`），02 活动账本与 03 流星窗口用 `flush=true`（整宽账本行 / 季度头 / 列头与分隔线，行与脚注各自带 14px 内距）。页头：眉标 `OPERATING / ANNUAL ALMANAC` + 标题 + 等宽后缀 `EVENT CALENDAR` + 5 组派生计数 `10 场活动 · 2 类活动 · 7 个月有活动 · 7 场流星雨 · 6 个延伸入口` + 副标题 + 范围说明 + 四步读法（共享 `ModernReadPath`，页面只覆盖胶囊圆角）+ 两枚站内动作（竞赛日历 / 我的倒计时）+ 360px 下一场闸门（`NEXT EVENT / 下一场` + `D-N` 金环 + 年月 + `MM / DD` 大字 + 名称 + 类别 / 地点 / 持续 + 12 格月轨 + 脚注；`<1024` 纵排铺满整宽）；01 年度轨道（类别计数 + NOW / NEXT 读数 + 12 个月份格 12 / 6 / 4 / 2 列 + 图例 + 脚注）；02 活动账本（按下一届日期连续的 Q1–Q4 季度段，跨年可重复同名季度、首行始终是下一场；日期章 + 名称 / 类别 / 下一场旗 + 持续 / 地点 + 简介 + 操作列：官网仅 3 场、加入提醒 10 场带事件名 aria-label 与 1.8s 描边反馈；`<900` 操作移到正文下、`<720` 单列）；03 流星窗口（30 天夜窗标尺 + 峰值针 + 已过峰值虚线框 + 七行 ZHR 条按本窗最大值缩放；标尺与图例只取峰值未过且 30 天内的场次，窗外峰值只留表格；峰值单元格带 `sr-only` 完整读屏句；`<900` 两行、`<720` 三行）；04 追踪入口（六张编号卡 3 / 2 / 1 列）。只保留读者向读图与口径提示；设计板的 05 页尾（自测 0 / 相关 3 / 溯源缺席）、版式 / 契约 / 族级面板、签名徽标与脚注说明不进产品；页尾相关主题由外壳追加，`/events` 无自测块。首帧挂页头与 01，02 / 03 / 04 各包 `Deferred`（占位见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与记录](../design/modern/s9-events-page-redesign.md#landing)、[第一轮审核与修复](../design/modern/s9-events-modern-review.md)与[第二轮审核](../design/modern/s9-events-modern-review.md)。页面专属类，别的页面不借用 |
| `.md-por-*` | **户外便携操作**（`pages/portable/modern`，设计板 `pg_portable`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都走 `ModernPanel` 默认正文内距（14px，不写 `flush`），页面只给块间上 / 下间距与卡片内距。页头：眉标 `OPERATING / PORTABLE` + 30px 标题 + 等宽后缀 `PORTABLE OPERATION` + 4 组派生计数 `3 个项目 · 4 条要点 · 2 种编号 · 13 段原文` + 副标题（`radio.sota-summits-pota-parks`）+ 导语 + 三步读法（共享 `ModernReadPath`）+ 范围说明（`SCOPE`）+ 380px 野外设台图（`por_map_geometry` + `use_svg_width`：原稿 380 × 240，显示高度封顶 229px，山脊 / 地面横向展开、营地居中、树组贴右缘，A1–A3 / L 四枚标记按 `por_pin_percent` 跟随锚点；四格图例 4 → 2 列；`<1024` 纵排铺满整宽）。4 项读数带（3 个项目 / 4 条要点 / 2 种编号 / 13 段原文，色序蓝 → 金 → 绿 → 紫；`721–1024` 仍 4 格、`<720` 2 × 2）。01 主要项目（A1–A3 三张项目卡：编号 / 24×20 场地字形 22×18 锁盒 / 英文小标 / 项目名 + 场地 / 全称 / 说明 / 关键行 + 玩法；3 → 1 列（`<900`））。02 编号查询（导语 + 提示条 + 查询台：`ChipGroup` 双模式（选中 SOTA 蓝 / POTA 绿，40px）、`Field` + `Input`（40px、等宽大写、回车提交）+ 查询按钮（请求中锁定并显示「查询中…」）、结果区一次只挂一张卡（SOTA 7 字段 / POTA 6 字段 + 本地日志激活次数，失败只报一句）、数据来源句、字段表 7 行（`ui::Table` 紧凑档，滚动容器 `wrapper_class="md-table-edge"` 按 14px 规则贴到面板左右内沿、首 / 末列保留 14px 内距，首列不换行、窄屏横滚）、脚注；`<720` 查询台纵向堆叠）。03 便携要点（B1–B4 四张要点卡：编号 / 短名 / 英文小标 / 场合 / 关键行 / 摘词 / 原句；2 → 1 列（`<720`）+ 装包带 6 件（6 → 3 列）+ 脚注）。`read` 签名不计章节号（面板标题自带 01–03），`.md-por-page` 写入 `interaction.css` 排除名单；页尾自测 3 题与相关主题 3 条由路由外壳追加、不画进页面；首帧挂页头 / 读数 / 01，02 / 03 各包 `Deferred`（`37rem` / `38rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-portable-page-redesign.md#landing)。页面专属类，别的页面不借用 |
| `.md-gr-*` | **Maidenhead 网格定位**（`pages/grid_system/modern`，设计板 `pg_grid`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板都走 `ModernPanel` 默认正文内距（14px，不写 `flush`），01 的屏幕字位板与 02 的缩放台 / 账簿卡片自带边框与内距，03 的三列读法按 14px 规则用负外边距贴到面板内沿、轨道间用 Gap Decorations 分隔线（`column-rule` / `row-rule`，降级块在本分片末尾）。页头：眉标 `OPERATING / MAIDENHEAD GRID` + 30px 标题 + 等宽后缀 `GRID LOCATOR` + 2 组派生计数 `4 级 · 3 条说明`（描边胶囊，与标题 / 后缀同行折行；`<480` 后缀 9px）+ 副标题 + 范围说明 62ch（含 `/grid-map` 与 `/tools` 入口）+ 360px 4 级索引卡（编号 / 位数 + 单位 / 英文 + 层级名 / 短精度 / 4 格 pips，位数轨道 `minmax(…, max-content)`；`<1024` 落在范围说明下方铺满整宽、`<480` 隐藏 pips）。01 字位拆解（屏幕字位板 `OM89EW` 六槽 + 扩展 `+2` 虚线槽 + 三组托架 + 三条读法带；`<720` 字位组四行、读法带单列，`<480` 槽 48×66 / 托架 102px）。02 精度阶梯（340px 缩放台 2×2 10×10 / 24×24 缩放格 + 读图提示，1fr 4 行账簿：编号 / 位数 / 层级名 + 英文 + 用途标签 + 示例 chip + 精度整句 + pips，4 位金色交换标准、8 位虚线缺口；`<1024` 纵排、缩放 4 列，`<720` 缩放 2×2、账簿隐藏 pips）。03 三条读法（三条 core 说明并排：键图 + 整句 12.5px + 第 3 条两个现有入口链接；`<720` 单列）。设计板 8–10px 标签走 `--md-text-3xs`（英 / 西 10px、中文 12px），纯代码 / 数字微标按设计 10px。设计板专用面板（页尾位置 / 版式状态 / 数据契约 / 改版对照 / 族级参考）、页头签名徽标 `STATIC · 编译期` / `SIG · MAP` 与 `F.note` 派生说明按 §5.3 不进产品页；页尾自测 3 题与相关主题 4 条仍由路由外壳追加。首帧挂页头与 01，02 / 03 各包 `Deferred`（`36rem` / `13rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-grid-page-redesign.md#landing)与[第二轮审核](../design/modern/s9-grid-page-redesign.md#review-2)。页面专属类，别的页面不借用 |
| `.md-cls-*` | **呼号知识**（`pages/callsign/modern`，设计板 `pg_callsign`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；六块面板都走 `ModernPanel` 默认正文内距（14px，不写 `flush`），04 的分区 10 格用 Gap Decorations（`column-rule` / `row-rule`，降级块在本分片末尾）。页头：眉标 `OPERATING / CALLSIGN ANATOMY` + 30px 标题 + 等宽后缀 `CALLSIGN LAB` + 副标题 + 范围说明 86ch + 右栏 4 枚派生计数标签（`12 解析字段 / 26 表行 / 6 条规则 / 5 项 DX 判读`，`InstrumentCounts::None`；`<1024` 落在范围说明下方铺满整宽、标签左对齐）；四格读数带走共享 `ModernReadoutBand`（`Inline`，蓝 / 行动橙 / 金 / 绿）。01 解剖条（五段 `B / G / 4 / XYZ / —`，末段斜杠可选虚线；解析框 `Field` + `Input` + 5 项读数，`<1024` 5→3 列、`<720` 2 列且第 5 段通栏、`<480` 第 5 项读数通栏）。02 解码台（查询条 + 5 个示例按钮 + 身份 05 / 结构 04 双栏 + 关系 03 三格 + 在线补全；`<900` 解码台单栏、`<720` 关系单列与在线字段单列）。03 DX 判读（5 项事实各自成行：标签 132px + 读数 / 来源；可靠度 10 波段 chip；NEC 选择 + 计算 + 结果；`<720` 标签列 84px、`<480` 单列；状态机在 `pages/callsign/dx_facts_state.rs` 由两套皮肤共用）。04 参考台账（INDEX 静态 chips + 结构 5 / 类别 4 / 分区 10 格 / 斜杠 7 / 规则 6，块头 `A · …` 至 `E · …`：桌面 7:5 双栏、`<1024` 单列、`<720` 结构行示例落第二行与分区 2 列）。05 分区地图（`ChipGroup` CQ / ITU + 当前实体读数 + 共享 `ZoneMap` + 三枚图例 + 跳完整地图）。06 五条用法（编号行 + 短标签；`<720` 标签落到正文下方）。在线补全状态在 `pages/callsign/online_lookup.rs` 由两套皮肤共用（按查询呼号与请求序号隔离，换呼号即隐藏旧结果 / 失败句）。`index` 签名；中文含汉字说明文字 ≥ 12px；设计板专用面板、页头签名徽标与 `F.note` 派生说明按 §5.3 不进产品页，页尾自测 0 / 关联 4 条仍由外壳追加；首帧挂页头 / 读数 / 01 / 02，03–06 各包 `Deferred`（21 / 60 / 26 / 15rem，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-callsign-page-redesign.md#landing) §10–§12。页面专属类，别的页面不借用 |
| `.md-rpt-*` | **中继台与数字网关**（`pages/repeater/modern`，设计板 `pg_repeater`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都走 `ModernPanel` 默认正文内距（14px，不写 `flush`），02 / 03 / 04 用 2px 左边框分色（blue / accent / green）。页头：眉标 `OPERATING / REPEATER` + 30px 标题 + 等宽后缀 `REPEATER · GATEWAY` + 派生计数（`4 概念 · 4 数字中继 · 3 互联网网关 · 1 查询台`）+ 副标题 + 范围说明 + 右栏 300px 数据管线卡（`<1024` 落在范围说明下方铺满整宽）；四格读数带走共享 `ModernReadoutBand`（`Measured`，蓝 / 蓝 / 绿 / 行动橙）。01 原理四卡（2×2，`<720` 单列）+ 语义形状（`aria-hidden`）；02 四跳链路（`<720` 2×2、连接隐藏、跳上标 RF / IP）+ 四张数字中继卡；03 查询台（流程条 / 查询条 / CHIRP 子面板 / 结果表 8 列与 `<900` 条目卡片二选一挂载 / 地平线两栏 `<900` 纵排 / 两条脚注）；04 三张网关卡（`<900` 单列）。`<1024` 页头纵排、`<900` 地平线纵排与网关单列、`<720` 读数 2×2 与各类单列、`<480` 管线行右侧说明折到下一行 | 中继台页重构 |
| `.md-rpb-*` | **中继台建设与维护**（`pages/repeater_build/modern`，设计板 `pg_repeater_build`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；两块面板（01 台站剖面与五要素、02 维护四则）都走 `ModernPanel` 默认正文内距（14px，不写 `flush`），脚注走 `ModernPanelFoot`，`read` 签名不计面板章节号。页头：眉标 `REFERENCE / REPEATER SITE` + 30px 标题 + 等宽后缀 `建设 / BUILD` + 3 组派生计数 `5 个建设要素 · 4 条维护要点 · 3 条相关主题` + 副标题（`radio.site-selection-duplexers-coverage`）+ 范围说明（80ch）+ 三步读法（共享 `ModernReadPath`）+ 右栏 300px 台站铭牌（四角铆钉装饰、两枚原文数值 `≥ 80 dB` / `±5 MHz`、5 / 4 计数与脚注；`<1024` 铭牌整宽：`721–1023` 为头 / 标题 + 规格 / 脚 + 注 三行网格，`<720` 改回纵排，`<480` 铭牌标题 28px / 读数 20px）。01：两栏（320px 剖面卡 + B1–B5 五行 + 摘词，`<1024` 单列、剖面卡铺满整宽（不设居中限宽）、五行改 40px 编号列 + 右侧三行）；台站剖面是 360 × 300 示意图，铺满剖面区并按盒子宽高比重绘（`fit_svg_geometry` + `use_svg_size`：`viewBox` 高保持 300、宽按盒子比例换算，桌面 292 × 262 → `0 0 334.35 300`、1023px 917 × 243 → `0 0 1132.1 300`、390px → `0 0 401.83 300`；桌面 264px / `<1024` 245px / `<720` 220px；圆环半径与字号描边不变；覆盖标签右端锚定），图例五枚 `justify-content: space-between` 铺满卡片宽（折行后各行撑满）。02：M1–M4 2 × 2 维护卡（`<720` 单列，`box-shadow: inset 0 2px 0` 色轨 + 短标签 + 54px 小图 + 摘词）。色相只走 token（`--rpb-tone` 染线与描边 / `--rpb-ink` 染文字，accent / blue / green / gold / violet）。`Deferred` 占位 02 维护四则 `22rem`（352px ≤ 三语实测下限 366px，见 [`docs/engineering/performance.md`](../engineering/performance.md) §2）；像素风保留旧版知识页（`pages/repeater_build/pixel.rs`）。 |
| `.md-eqsl-*` | **电子 QSL**（`pages/eqsl/modern`，设计板 `pg_eqsl`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；01 服务分诊走 `ModernPanel` 的 `flush` 正文（四行全宽列表贴边、首行 wash 底、行内距 12 / 14px），02 / 03 / 04 走默认正文 14px。页头：眉标 `OPERATING / QSL CONFIRMATION` + 30px 标题 + 副标题（`CONFIRMATION DESK · …`）+ 范围说明（86ch / 1.6）+ 四枚 `ui::Badge` 计数标签（`4 服务` 橙 / `6 步链路` 蓝 / `5 字段` 绿 / `8 条说明` 金；`>=1024` 右栏右对齐、`max-width: 260px`，`<1024` 落到范围说明之后第 5 行铺满整宽）。四格读数（设计板 `F.readout` 形态：标签 / 17px 数值 / 小注同一行 `space-between`，2px 行动色左轨 + 表面 2 档底；4 → 2（`<1024`）→ 1（`<480`）格）。01 服务分诊（34px / 1fr 四行，`<480` 26px / 8px 内距；角色标签 `ui::Badge`，LoTW 首行 `data-tone="accent"` 洗底）。02 六拍链路（3×2 步骤卡 `md-eqsl-step`：18px 步骤号 + 归属标签 + 14px `h3` 标题（接面板 `h2`，标题层级不跳）+ 12px 原文 + 底部 `01 / 06` 与 24×3 行动色短条；`<900` 2 列、`<720` 单列；两条边界标签走 `ui::Badge` 绿 / 橙，三语长句可折行）。03 Station Location 填单（与 04 组成 7:5 双栏，`<1024` 上下堆叠；5 行填单 `96px / 1fr / 120px` → `<480` `78px / 1fr`，来源列落到第二行；`ui::Button` Outline Compact「复制这几项」带剪贴板 / 对勾图标与 `data-state` 完成态（1.8s = 设计板 `S9.motion.toastDwell` 后回 idle，连续点击重置计时），成功走全局 Toast，剪贴板写入失败给 `learning.copy-failed` 错误 Toast 且不切完成态；复制文案由 `eqsl::station_copy_text` 统一构造（现代风「网格」/ 像素风「本台网格」）；未填全只给虚线空态 + `ui::ButtonLink` `/log`「本台信息」）。04 边界账本（A 5 + B 3 双栏，`<720` 单列；读数序号 01–08，栏计数 05 / 03）。`/eqsl` 为 `log` 签名，共享 h2 章节号计数只在 `read` 签名生效（面板标题自带 01–04 不重号，不写 `interaction.css` 排除名单）；页尾自测 3 题与相关主题 3 条由路由外壳追加、不画进页面；首帧挂页头 / 读数 / 01，02 / 03 / 04 各包 `Deferred`（`31rem` / `7rem` / `26.5rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-eqsl-page-redesign.md#landing)。页面专属类，别的页面不借用 |
| `.md-qslc-*` | **QSL 卡片设计速查**（`pages/qsl_card/modern`，设计板 `pg_qsl_card`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；三块面板全走 `ModernPanel` 的 `flush` 正文（01 卡面、02 四行清单、03 四关竖轨，左右内距由页面给唯一一份 14 / 18px）。页头：眉标 `REFERENCE / QSL CARD` + 30px 标题 + 3 组派生计数 `4 必备 · 4 建议 · 8 项校样`（直接参与标题行弹性布局、窄屏折行）+ 副标题 + 读法（含「看设计四关」跳转链接）+ 118×128 校样章（装饰性 `aria-hidden`，`-2°` 轻转、底行 `04 + 04` 由 core 计数派生；`<1024` 落到读法下方左对齐、`<720` 退场并收起页头动作区）。校样目录（`<nav>` + 3 项锚点：01 卡面剖面 `4 个区` / 02 必备信息 `4 项` / 03 设计四关 `4 条`，点击只做锚点 + 2 秒描边 + `aria-current` + 焦点，不写 URL hash；`<1024` 名称允许折行，`<720` 隐藏编号与计数；设计板 04 页尾位置不入产品）。01 卡面剖面（`<figure>`：`TRIM` / `FRONT` 等宽刻度 21 根短线每 5 根加高、四角 12px 裁切线、140:89 横版纸面四区 `call / qso / operator / sign`，纸色走 `tokens.css` 的 6 个 `--md-qslc-*` token 不跟主题反转，点阵 + 右下 `QSL` 水印；四区编号 01–04 + 区名 + 英文微标签 + 填写位摘词，签名区只画签名线与「签名确认」；卡面随面板铺满整宽、按 140:89 等比变高，`<720` 隐藏填写位（含签名区）只留区名，`<480` 左右区等宽、`min-height: 168px` 兜住 320px 三语长区名；图注带背面留位对应 07）。02 必备信息（4 行编号框 + 名称 / 英文微标签 + 说明 + 位置标签 `TOP / MID-L / MID-R / BOTTOM`，行高平分与卡面底边对齐；指针悬停行时 `:has()` 给卡面对应区虚线描边（纯装饰，`hover: hover`）；脚注只留悬停提示，`<720` 隐藏）。03 设计四关（`Deferred` `16.5rem`：05–08 编号 + 单字工序标签 读 / 画 / 写 / 印 + 英文微标签 + 原句，竖轨 + 240px 读法栏；`<720` 隐藏读法栏与脚注）。设计板专用的版式矩阵 / 数据契约 / 族级参考 / 04 页尾位置面板、页头签名徽标（`STATIC · 编译期` / `SIG · TOOLS`）与设计期脚注按 §5.3 不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加。像素风保留旧版两区块（`pages/qsl_card/pixel.rs`）。详见[产品落地与审核](../design/modern/s9-qsl-card-page-redesign.md#landing)。页面专属类，别的页面不借用 |
| `.md-ardf-*` | **无线电测向 ARDF**（`pages/ardf/modern`，设计板 `pg_ardf`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则。页头：眉标 `REFERENCE / DIRECTION FINDING` + 30px 标题 + 猎狐后缀 `猎狐 / FOX HUNTING` + 3 组派生计数 `4 个概念 · 2 个频段 · 4 条方位线` + 副标题 + 范围说明（3 个分工链接取 `RELATED['/ardf']`）+ 300px 方位盘（固定比例 260×212，`max-width: 240px`；`<1024` 横置 210px 栏铺满整宽，`<720` 收起）。01 测向链路（`flush` 正文：ARDF 定义条 + 猎狐章 + 三节点 `92×56` 固定比例字形 + 输出轴 + 脚注；`<900` 单列，轨道分隔走 Gap Decorations + 降级；字形图例是字形下方的 HTML 行 `md-ardf-glyph-legend`（`--md-text-3xs`，中文 12px，三语不裁切）、箭头在图形间隙居中）。02 竞赛频段（`flush` 正文：两张频段牌，2m / 144MHz 与 80m / 3.5MHz 大读数 + 环形字形 28 / 48px 固定高度锁盒 + 摘词 + 原文串；`<720` 单列）。03 交汇定位（`Deferred` 占位 `30rem`，默认正文 14px：说明 + 7fr/5fr 双栏 → 单栏；左栏方位账本 4 行 × 4 格 `ui::NumberField`（窄屏 40px、桌面 `.md-input-sm` 32px 等宽；`<720` 每行 2 × 2 卡片、列头隐藏、短标签显示、行状态点隐藏；空行虚线 + 空心点）+ 5 枚输入范围 `ui::Badge` + 桌面读法四行（`<1024` 收起）；右栏结果台 `aria-live="polite"` 六态（待输入 / 输入不合法 / 平行 / 有解 / 椭圆过大 / 身后，等宽英文码 + 译文词，`wide` 先于 `behind`，两条金色提示并存）+ 几何示意（`df_plot_for_width` + `use_svg_size` 按盒子比例重绘：CSS 高 300 / `<720` 200、宽铺满父容器，`viewBox` 高恒 220 宽随盒子展开，测向点 / 交点 / 椭圆等比展开、圆点与字号不缩放）+ 2 格坐标 + 3 行读数 + 本地计算注）。输入只在内存，不写 URL / 存储 / 请求；`modern/` 挂知识库词典，中文原文经 `kt_tracked`；页尾自测 3 题与相关主题 3 条由外壳追加。详见[产品落地与审核](../design/modern/s9-ardf-page-redesign.md#landing) §10–§11。页面专属类，别的页面不借用 |
| `.md-so-*` | **卫星通联操作**（`pages/sat_operation/modern`，设计板 `pg_sat_operation`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；四块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 相位条 / 步骤 / 镜像条 / 模式与规则 / 方向屏 / 要点 / 礼仪上间距（8–12px）。页头：眉标 `SATELLITE QSO / PASS WINDOW` + 30px 标题 + 等宽后缀 `SAT OPERATION`（11px / .06em）+ 5 组派生计数 `6 步 · 5 条 · 4 条 · 4 条 · 30 段文字`（复用 `dcm-step-count` / `exam.formula-item-count` / `wspr-segment-count`）+ 副标题「FM 中继与线性转发器的完整 QSO 流程」+ 导语 + 四拍读法索引（`01 进场 → 02 捕获 → 03 通联 → 04 让台`，金 / 蓝 / 行动橙 / 绿）+ 带左侧竖线与 `SCOPE` 标签的范围说明（`.md-so-bound*`）；右栏 360px 过境窗（`过境窗 / PASS` + 示意；AOS → TCA → LOS 弧线 + 地面站虚线 + 4 段相位条 1 : 2 : 2 : 1；`so_pass_geometry` + `use_svg_width`，原稿 320 × 164、高度封顶 176px；`role="img"` + 三语 `aria-label`；`<640` 相位条 2 × 2；`<1024` 落到导语 / 读法 / 范围说明之后铺满整宽，栏距 16px）。航前条（唯一外链 `a.md-so-preflight-link[href="/satellites"]` + `PRE-FLIGHT` 标签 + `/satellites →` 只读标记）。5 项读数（5 格等宽读数带，`>=1024` 5 列、`720–1023` 3 列（末格跨 2）、`<720` 2 列（末格通栏）；数值 24 / 22px + 量词 + 标签 + 小注；末格小注 `12 + 10 + 4 + 4 = 30` 由源表长度派生）。01 FM 卫星通联步骤（`01 FM 卫星通联步骤 / QSO SIX BEATS`，`6 步 × 2 字段 · 进场 → AOS → 通联 → LOS`）：说明 + 相位条（`>=1024` 4 段 chips 与 6 列步骤卡 1 : 2 : 2 : 1 对齐，窄屏隐藏）+ 6 张步骤卡（编号 / 相位短标签（`<1024` 显示 `进场 · PRE` 等）/ 名称（去掉 core `1.` 序号）/ 说明 / 摘词 chips；`>=1024` 6 列、`720–1023` 3 列、`<720` 单列）。02 线性转发器 · 边带倒置（`02 线性转发器 · 边带倒置 / INVERTING TRANSPONDER`，`5 条 × 2 字段 · V/u · U/v · 边带 / 频率倒置`）：说明 + 镜像条（`倒置关系 / MIRROR` + `UPLINK USB → DOWNLINK LSB`；`so_mirror_geometry` + `use_svg_size`，CSS 高度 210 / 190 / 170 / 140px，viewBox 高 210、宽按盒子比例重绘，卫星保持 16 × 14 居中；三段图例 + 读图注；`<480` 隐藏图内文字保留图例）+ 2 张模式卡（V/u、U/v：模式标签 / 编号 / 术语 / 说明 / 一对频段块 `VHF/UHF` 与 `USB/LSB`（`radio.uplink` / `radio.downlink`）/ 摘词；`>=720` 2 列、`<720` 单列）+ 3 张规则卡（边带倒置 / 频率倒置 / 透明管道：编号 / 44 × 40 字形锁盒（`md-so-rule-glyph` 32 × 30、`md-so-glyph`）/ 术语 / 说明 / 摘词；`>=720` 3 列、`<720` 单列）。03 多普勒补偿（`03 多普勒补偿 / DOPPLER TRACK`，`4 条 · AOS / TCA / LOS + 方向`）：说明 + 左方向屏（`方向屏 / SHIFT` + `DIRECTION ONLY`；`so_doppler_geometry` + `use_svg_size`，CSS 高度 220 / 200 / 190px，viewBox 高 228、宽按盒子比例重绘；三站读法 `偏高 · 向上微调 / 归零 · 标称 / 偏低 · 向下微调` 为图下 HTML 注记行 `.md-so-dop-notes`；读图注）+ 右 4 张要点卡（站点标签 / 方向符号 / 编号 / 派生标题 / 说明 / 摘词；`>=1024` 左 420px 右列表、`720–1023` 方向屏在上 + 2 × 2（第 4 条通栏）、`<720` 单列）。04 通联格式与礼仪（`04 通联格式与礼仪 / OPERATING DISCIPLINE`，`4 条 · 只报三样 / 让弱台 / 全双工 / 指向极化`）：说明 + 2 × 2 纪律卡（编号 / 英文微标 / 44 × 40 字形（`md-so-eti-glyph` 34 × 31）/ 标题 / 说明 / 摘词；`<720` 单列）。`.md-so-page` 写入 `interaction.css` 的排除名单（面板标题自带 01–04，不重复编号）与读页面板 hover 外链排除名单（`.md-so-preflight-link`）；`.md-so-bound*` 是页头范围说明（避免与方向屏 `.md-so-scope` 重名）；设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考 / 页尾面板、页头签名徽标（`STATIC · 编译期` / `SIG · READ` / `LINK · /satellites`）与脚注说明不进产品页；页尾无自测 / 相关主题 / 溯源（外壳未登记）；首帧挂页头 / 航前条 / 读数与 01，02 / 03 / 04 各包 `Deferred`（占位 44.5rem / 36.5rem / 22rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-sat-operation-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-sat-operation-page-redesign.md#refactory-review) |
| `.md-chm-*` | **国内业余卫星与 409 MHz 对讲机**（`pages/china_ham/modern`，设计板 `pg_china_ham`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则；概念 / 六星转发器 / 双身份证三块面板走 `ModernPanel` 默认正文内距（14px），04 要点复用共享 `ModernTipsPanel`（`flush` 正文，行内距 10/14/12，`>=720` 子网格）。页头：眉标 `OPERATING / CHINA · SATELLITE & 409 MHz` + 30px 标题 + 等宽后缀 `XW-2 / PMR 409`（11px，`--md-blue-ink`）+ 4 组派生计数 `4 概念 · 6 转发器 · 6 维对比 · 4 要点`（复用 `mdm-concept-count` / `lc-tip-count`，新增 `chm-count-transponders` / `chm-count-aspects`）+ 副标题 + 范围说明（颗数由 `XW2_TRANSPONDERS.len()` 派生）；右栏 320px 频段归属梯（`role="img"` + 八段频点三语 aria-label；145 下行蓝 / 409 公众绿 / 430–440 业余金含 435 ↑，`6 星` / `20 信道` / `需执照` 标签、`非等比`、读者注；`<1024` 落到范围说明之后铺满整宽，栏距 16px）。01 核心概念（`01 核心概念 / FOUR TERMS`，`4 条 · A 太空段 2 + B 地面段 2`）：A / B 两段（`CHM_CONCEPT_META.segment`）+ 4 张概念卡（序号 01–04 / 术语 / 说明 / 58 × 34 固定比例图示：`orbit` / `transponder` / `ham` SVG `viewBox` 68 × 40 等比 `meet`，`pmr` 为 `pmr_channel_count()` 格 10 × 2 矩阵；`>=720` 段轨 96px（`<900` 84px）+ 2 列卡，`<720` 段轨横条，`<640` 单列）。02 希望二号（XW-2）转发器频率（`02 希望二号（XW-2）转发器频率 / TRANSPONDER DECK`，`6 星 × 4 字段 · 发射设计值`）：5 枚制式短标签 + 3 个范围（`xw2_downlink_range` / `xw2_uplink_range` / `xw2_beacon_range`）+ 6 行（卫星名主副拆分 `split_satellite_name` / 下行 ↓ / 上行 ↑ / CW 信标 • / 信标偏移 `−15 kHz`（`beacon_offset_khz` + `format_khz`）；`>=1024` 6 列，`<1024` 3 列读数卡（短标签显形、方向符与范围隐藏），`<720` 信标通栏）+ 读者边界脚注。03 公众对讲机 vs 业余手台（`03 公众对讲机 vs 业余手台 / TWO LICENCES`，`6 维对比 · 2 种身份`）：两张身份证卡（免执照 / 需证书 + 执照）+ 20 格信道尺（`pmr_band_range` / `pmr_channel_count`，`role="img"`，`CH 01` / `CH 20`）+ 430–440 段条（`ham_band_range`，`ham_uplink_inset` → `left:50.4%;width:3.0%`）+ `<dl>` 6 维对读（桌面 3 列 160px + 两列，`<720` 卡片式、小标题 `md-chm-cmp-key` 显现；`guard_row_index()` 定位「设备限制」行带 `不得越界` 徽标与 `data-guard="1"` 洗底）。04 要点（`04 要点 / KEY POINTS`，`4 条`；`ModernTipsPanel` + 共享要点行；标签色相按 `data-tip` 金 / 红 / 绿 / 中性）。`.md-chm-page` 写入读页面板编号排除名单（面板标题自带 01–04）；设计板专用的页尾位置 / 版式 / 数据契约 / 族级参考面板、页头签名徽标（`STATIC · 编译期` / `SIG · READ`）与四块 `F.note` 脚注不进产品页；无按钮 / 链接 / 存储 / 请求，页尾无自测 / 相关主题 / 溯源（外壳未登记）；首帧挂页头与 01，02 / 03 / 04 各包 `Deferred`（占位 24.5rem / 31rem / 13.5rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-china-ham-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-china-ham-page-redesign.md#refactory-review) |
| `.md-rg-*` | **NTS Radiogram / ICS-213 报文**（`pages/radiogram/modern`，设计板 `pg_radiogram`）：共用 `09-page-head.css` 网格页头（721–1024 保持左文右样例、`<720` 纵排并隐藏样例）与 `12-instrument.css` 面板规则；六块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），页面内部只给说明 / 图例 / 表格 / 网格间距。页头：眉标 `OPERATING / RADIOGRAM` + 30px 标题 + 等宽后缀 `应急通信 / EMCOMM`（拉丁 11px、`<480` 10px / 中文 12px）+ 6 组派生计数 `2 种格式 · 8 个报头字段 · 4 档优先级 · 7 条 HX · 8 个 ICS-213 字段 · 4 条操作口径` + 副标题「两种应急报文的格式与读法」+ 带生成器链接（`/tools#radiogram`）的范围说明；右栏样例报头（`12 R W1AW 7 NEWINGTON CT JAN 15`，`aria-hidden`）+「样例报头 · 正文 7 组」注。6 项吸顶报文索引（`StickyPanel`，只跳锚点；跳转亮 2s 后清除，不写 URL；焦点交给面板并让出索引条）。`.md-rg-formats` 两种格式（NTS / ICS-213 两卡 + 不互通虚线轴 + 第 4 条要点脚注）；`.md-rg-nts` NTS 报文结构（`READ` 条 + `SAMPLE · 非实测` 徽标 + 4 区段纸面：8 槽位三态 / 地址 / 两个 BT / 7 组正文 `ol` / 签名 + 检查读数带 `7` 与算式、三条规则、两条要点 + 槽位顺序注）；`.md-rg-preamble` 报头字段（引言 + 三态图例 5 / 1 / 2 + 8 张字段卡 + 检查注）；`.md-rg-precedence` 优先级（4 档阶梯 + 4 格尺 + E 全称注 + 第 3 条要点）；`.md-rg-hx` 处理指令 HX（7 张投递条）；`.md-rg-ics` ICS-213 字段（纸面表单 8 格，收发两列半行、其余整行，事件名称可选 + 生成器出口）。样例报头 / 检查算式 / 组数由 core 的 `sample_radiogram()`（`NtsRadiogram::format` / `check`）与 `sample_group_counts()` 派生；中文原文经 `kt_tracked` 走知识库词典；`.md-rg-page` 不参与阅读签名的章节自动编号（页面签名为 `tools`），设计板专用的版式与字段状态 / 数据契约 / 族级参考面板、页头签名徽标与设计脚注不进产品页；页尾无自测 / 相关主题（外壳未登记）；首帧挂页头 / 索引 / 两种格式 / NTS 结构，03–06 各包 `Deferred`（占位 18rem / 23rem / 11.5rem / 43rem，见 `docs/engineering/performance.md` §2）。页面专属类，别的页面不借用；详见[落地记录](../design/modern/s9-radiogram-page-redesign.md#landing)与[审核与修复跟踪](../design/modern/s9-radiogram-page-redesign.md#refactory-review) |
| `.md-ai-*` | **天线架设**（`pages/antenna_installation/modern`，设计板 `pg_antenna_installation`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（两块面板用 `ModernPanel` 默认正文内距，四向 14px 一致；最后一行不留底内距，底距等于面板正文 14px）。页头右侧 340px 架设剖面（`架设剖面 / SECTION` + `示意 · 非比例`；安全电力杆 + S1 便携撑杆 + S2 带拉线的桅杆 + S3 格构铁塔 + 馈线小屋与 H/G/F/S 四个位置圆标；`<1024` 落到读法索引与范围说明之后铺满整宽并按自身宽度重绘：`page_head_svg::ai_figure_geometry` + `use_svg_width`，原稿 320 × 172（viewBox 起点 y = 24）、显示高度封顶 174px，三种支撑 / 安全杆 / 小屋 / 圆标保持原尺寸只按比例拉开间距，地面排线与 S1–S3 标注重排；只有 `.md-ai-figure-body` 是 `role="img"` 带三语 `aria-label`，卡片头、S1–S3 标注、H/G/F/S 图例与读图注在其外，内层 SVG `aria-hidden`）；两档读法索引走 `ModernReadPath` 的 `TwoSteps`（`<720` 两列等宽）；`SCOPE` 范围说明带左侧 2px 竖线；设计板 `STATIC · 编译期` / `SIG · READ` / `NO CALC · 只读` 签名徽标与板专用面板不进产品页。4 项读数（3 种支撑 / 4 条要点 / 7 条原文条目 / 3 条相关主题，走 `ModernReadoutBand` 的 `Measured` 版式，`<1024` 2 × 2）。01 支撑方式（`3 级 · 方式 / 规模 / 用途`）：S1–S3 三级阶梯（`50px / 1fr`，`<480` `42px`），左列三格层叠竖条按 `level` 点亮 1–3 格（`aria-hidden`，只表示层级不是米数比例）+ 编号 + 名称 / 标签 + 规模（mono、`--ai-ink`）/ 用途；标签 `临时` / `基地` / `大型定向` 走词条。02 架设要点（`4 条 · H/G/F/S`）：C1–C4 四关行 `150px / 1fr / 64px`（`<1024` `132 / 1fr / 56`，`<900` 两行式 `1fr / 56px`，`<480` 小图 48px）—— H/G/F/S 方框 + 编号 + 关名 + 摘录 / 原文整句 / 56×56 位置小图（`inner_html` 静态线框，`aria-hidden`）；原文整句逐字取自 `INSTALL_TIPS` 经 `kt_tracked` 挂词典，关名 `高度` 复用 `radio.altitude-label`。色相 `--ai-tone` 染线、编号与图形、`--ai-ink` 染文字（浅色下取各色 `-ink` 档）；中文含汉字小字走 `--md-text-*`（zh 抬到 12px 起），纯编号 / 缩写 / 刻度保持 9–11px。`read` 签名不计章节号（面板标题自带 01–02，`.md-ai-page` 写入 `interaction.css` 的排除名单）。页尾自测 3 题与相关主题 3 条由外壳追加，不画进页面。首帧挂页头、读数与 01，02 各包 `Deferred`（`26rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-antenna-installation-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-af-*` | **天线农场规划**（`pages/antenna_farm/modern`，设计板 `pg_antenna_farm`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（两块面板用 `ModernPanel` 默认正文内距，四向 14px 一致）。页头右侧 360px 台站总图（`台站总图 / SITE PLAN` + `示意 · 非比例`；场地边界 + 邻居房屋与电力线 + 塔上八木 / 垂直 / 东西向 HF 偶极 + 左侧南北向偶极与间距箭头 + 馈线沿塔入地网 + 旋转器 / 切换器 + A1–A6 六个锚点；`<1024` 落到导语、读法索引与范围说明之后铺满整宽并按自身宽度重绘：`page_head_svg::af_figure_geometry` + `use_svg_width`，原稿 320 × 250、显示高度封顶 268px，塔 / 四类天线 / 电力线与锚点保持原尺寸并随塔或右边界平移，场地边界、间距箭头与馈线横向展开；只有 `.md-af-figure-body` 是 `role="img"` 带三语 `aria-label`，卡片头、A1–A6 锚点图例与读图注在其外，内层 SVG `aria-hidden`）；三档读法索引走 `ModernReadPath` 的 `Steps`（`<720` 三列）；导语 + 带左侧 2px 竖线与 `SCOPE` 标签的范围说明；设计板 `STATIC · 编译期` / `SIG · TOOLS` / `NO CALC · 只读` 签名徽标与板专用面板不进产品页。4 项读数（6 条规划要素 / 3 组规划顺序 / 4 条实践要点 / 3+3 项自测与相关，走 `ModernReadoutBand` 的 `Measured` 版式，`<1024` 2 × 2）。01 规划要素（`6 条 · 3 组`）：三段台账（场地与清单 / 落位与隔离 / 布线与切换，按原顺序 2 / 2 / 2，`farm_group_indices` 派生），每组是独立圆角块（组头 3px 段色左条 + 编号 / 组名 / 英文小标 / 短注），组内两条用 1px 竖线分隔（`<720` 单列改横线）；每条 42px 编号槽（F1–F6 + `role="img"` 描边锚点 A1–A6）+ 术语 / 英文小标 + 原文整句 + 原文摘录胶囊（`kt_tracked` 挂词典）。02 实践要点（`4 条`）：2 × 2 四卡（`<720` 单列）—— T1–T4 编号 + 58×40 小图（正交双线 / 带通滤波链路 / 两行台账 / 接地符号，`role="img"` + 三语 `aria-label`，SVG `aria-hidden`）+ 标题 + 原文整句 + 底部「对应要素」胶囊（F 编号 + 术语，`farm_factor_index` 查回）；小图不写读数。色相 `--af-tone` 染线、描边与图形、`--af-ink` 染文字（各色 `-ink` 档），段号与组编号文字走前景色；中文含汉字小字走 `--md-text-*`（zh 抬到 12px 起），纯编号 / 缩写 / 英文小标保持 9–11px。`tools` 签名无页级动作，无面板章节编号。页尾自测 3 题与相关主题 3 条由外壳追加，不画进页面。首帧挂页头、读数与 01，02 包 `Deferred`（`24rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-antenna-farm-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-at-*` | **天线调试**（`pages/antenna_tuning/modern`，设计板 `pg_antenna_tuning`）：共用 `09-page-head.css` 网格页头与 `12-instrument.css` 面板规则（两块面板用 `ModernPanel` 默认正文内距，四向 14px 一致）。页头右侧 360px 扫频示意（`扫频 / SWEEP` + `示意 · 非测量`；横轴频率、纵轴驻波比，目标频率处绿色谐振点最低，橙色虚线目标频率，金色虚线 1.5 / 2.0 阈值线，底部「偏低 · 偏长」「偏高 · 偏短」左右箭头；`<1024` 落到导语、四步读法索引与范围说明之后铺满整宽并按自身宽度重绘：`page_head_svg::at_scope_geometry` + `use_svg_width`，原稿 360 × 240、显示高度封顶 228px，坐标轴 / 阈值线 / 曲线 / 箭头按 `x' = a + b·x` 横向展开、圆点半径与字号保持原单位，图内文字随界面语言；只有 `.md-at-sweep-body` 是 `role="img"` 带三语 `aria-label`，卡片头、三项图例（`<1024` 改 3 列等宽网格）与读图注在其外，内层 SVG `aria-hidden`）；四步读法索引走 `ModernReadPath` 的 `FourStepsText`（01 初测 / 02 判断 / 03 修剪 / 04 验证，标签直接用去掉序号的步骤词名，`<720` 两列两行并隐藏标签）；导语 + 带左侧 2px 竖线与 `SCOPE` 标签的范围说明；设计板 `STATIC · 编译期` / `SIG · TOOLS` / `NO INPUT · 只读` 签名徽标与板专用面板不进产品页。4 项读数（4 步调试流程 / 4 条调试要点 / 12 段文字原文条目 / 3 题自测，走 `ModernReadoutBand` 的 `Measured` 版式，`<1024` 2 × 2）。01 调试流程（`4 步 · 一圈闭环`）：四步闭环条（`01–04` + 词名，背后一条顺序横线，`<720` 2 × 2 并隐藏横线）+ 虚线回路说明「修剪 / 加长之后回到 01 复扫」+ 四条步骤行（`38px / 1fr / 168px`，`<1024` 小图 144px、`<900` 小图落到主文下方 ≤300px、`<480` 序号 28px）：序号圆环 32px（01–04，`aria-hidden`）+ 词名 `h3`（`aria-label` 保留带序号的完整词名，`strip_step_ordinal` 去掉 `1 `–`4 `）+ 动作标签（SWEEP / JUDGE / TRIM / VERIFY）+ 短句 + 原文整句（`kt_tracked`）+ 读法 + 168×88 步骤小图（扫频找最低点 / 偏低偏长·偏高偏短双向尺 / 留余量·少量·每次后复扫 / SWR 2.0 · 1.5 阈值与带宽括线；`aria-hidden`，图内文字随界面语言）。02 调试要点（`4 条 · 测量条件`）：2 × 2 四张测量条件卡（`<720` 单列）—— T1–T4 编号 + 右侧短标签（宁长勿短 / 最终高度与位置 / 馈线会影响读数 / 记录 · 少往返）+ 条件名 `h3` + 原文整句，顶部 2px 色条区分四条，卡内无勾选框、进度或按钮。色相 `--at-tone` 染线、描边与图形、`--at-ink` 染文字（各色 `-ink` 档）；中文含汉字小字走 `--md-text-*`（zh 抬到 12px 起），纯编号 / 缩写 / 英文小标与 SVG 图内文字保持 8.5–11px。`tools` 签名无页级动作，无面板章节编号。页尾自测 3 题与相关主题 3 条由外壳追加，不画进页面。首帧挂页头、读数与 01，02 包 `Deferred`（`18rem`，见[占位实测](../engineering/performance.md#deferred-占位高度)）。详见[产品落地与审核](../design/modern/s9-antenna-tuning-page-redesign.md#review)。页面专属类，别的页面不借用 |
| `.md-flash-*` | **闪卡刷题**（`pages/flashcards/modern`，设计板 `pg_flashcards`）：共用 `09-page-head.css` 页头与 `12-instrument.css` 面板规则。页头眉标 + 30px 标题（`<640` 26px）+ 副标题 + 题库范围行（`题库` + A/B/C `ChipGroup` + 「切换题库会重新洗牌，本轮计数清零」旁注，`<640` 收起旁注；切题库弹 Toast 提示）；设计板签名徽标 / 预览 / 契约面板不进产品页。会话带（`FlashSession`，不吸顶、加载与空题库不渲染）：`本轮进度 / CARD` + 「第 N / M 题」等宽主读数 + `{bank} 类 · 洗牌后整库过题`，6px 进度轨（`role="progressbar"`，`aria-valuemin=1` / `aria-valuenow=当前题号`，填充 `transform: scaleX()` 走 `--md-flash-fill`，末端 2px 行动色游标），会 / 不会 / 跳过三计数，阶段 `Badge`（待揭晓 / 已揭晓蓝 / 本轮完成绿）。8 / 4 双栏（`<900` 单栏）：左列题卡沿用共享 `QuestionCard`（`.md-q`，卡面 3px 左状态条正面行动色 / 背面揭晓蓝；正面不渲染选项，`foot` 槽位放 `THINK FIRST` 虚线提示；揭晓后挂 `.md-expl` 折叠解析 `aria-expanded` 开关，默认收起、下一题恢复折叠）+ 操作条（显示答案实心橙带箭头 / 跳过线框；背面会 ✓ 实心橙 / 不会 ✗ 危险描边；`<640` 两粒等宽、说明收起）+ 卡组面板（2×2 `ModernTile`：题库 / 题量 / 出题顺序 / 本轮不落盘 + 仅内存提示）；右栏本轮读数面板（复用 `exam.confusables-session-panel` 标题「本轮读数 / SESSION」）：三计数格（会绿 / 不会红 / 跳过灰，文字取 `-ink` 档）+ 8px 三段构成条（`ModernSplitBar`，分母为三计数之和）+ 已过 / 剩余（`<480` 等小字收紧）+ 仅内存提示；自评口径面板三条（会 / 不会 / 跳过）。结算卡（绿左条）：`本轮完成 / ROUND COMPLETE` + `共 N 题` 56px（`<640` 44px）+ 本地存档徽标 + 三计数 + 构成条 + 一行 `共 N 题 · 会 x · 不会 y · 跳过 z` + 再来一轮（实心橙带箭头）+ 重洗说明；不显示正确率或复盘入口。加载态卡头 `CARD — / —` + 三行 `.md-skel` 骨架 + 「正在加载题目…」，空题库卡头 `CARD 000 / 0` + `Info` 空心圆 + 「这个题库暂时没有可用题目」+ 换题库提示（右栏只留自评口径）。焦点：揭晓后 rAF 把焦点交给 `.md-expl`（无解析时退回主操作），自评 / 跳过 / 再来一轮后回到主操作（`.md-btn-accent`）。派生读数（题号 / 已过 / 剩余 / 进度 / 阶段）来自 `ham-web-core::flashcards`（带单测）；`.md-flash-split` 覆盖 8px 高与 1px 描边。页面专属类，别的页面不借用 |
| `.md-co-*` | **频率协调**（`pages/coordination/modern`，设计板 `pg_coordination`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 340px 协调链（`协调链 / CHAIN` + 层数 + 5 行 L 编号 / 短名 / 职责 + 读图注；`<1024` 落到页头下方整宽 5 列，`<720` 压成 5 个短名行并隐藏职责）。01 概念台（`ModernPanel` 3×3 / `<1024` 2 列 / `<480` 单列，1px 发丝线：C 编号 + 14px 术语同行 + 12.5px 定义）+ 口径注。02 层级梯（`ol` 5 行：32×24 节点 + 1px 连续导轨、名称 / scope chip / 职责标签 + 说明；节点按 scope 蓝 / 橙 / 金着色；`<720` 节点 28px、内距 13px）。03 区际矩阵（3 列表格：148px 波段列含 01–06 行号 + 17px 等宽波段、一区 40%、二 / 三区其余，偶数行轻底；读法两条；`<480` 表头视觉隐藏、每行转 64px 波段列 + 两列读数卡，`td::before` 用 `data-label` 显示列名，显式 `role` 保语义）。04 三条流程（A 绿 / B 金 / C 红三条泳道：`≥1024` 3 列、以下单列；lane 头字母圆标 / 原节名 14px / 英文小标 / 步数 + 身份 chip 与阶段 + 01 起编号步骤，B 最后一步金边洗底；底部金边交接条 `B 05 → C 01` + 说明）+ 脚注。05 要点与边界（前 4 条 01–04 操作提醒 + 金边 104px「边界 / SCOPE」块放第 5 条免责声明）+ 脚注。scope / 职责 / 短名 / 交接条与计数来自 core `COORDINATION_TIER_META` / `COORDINATION_LANES` / `coordination_handoff`，所有计数由数组长度派生；`tools` 签名无页级动作，页面无控件、链接与悬停动作；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾板注与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-zn-*` | **CQ / ITU 分区地图**（`pages/zone_map/modern`，设计板 `pg_zone_map`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则。页头右栏金色「近似着色」标签 + 边界 / 中心点形状计数（就绪后显示）。分区台一块面板：台头（分区台 / ZONE PLOTTER / 一张图两条读数 / `CQ 40 / ITU 90` 与 `340 实体` 徽标）→ 工具条（CQ / ITU 32px 分段、`ui::Input` 32px 搜索 + 放大镜、定位 / 清除、金色已定位徽标、内联 `role=alert` 错误与计数 foot）→ 地图（共享 `MapView` + `ZoneOverlay`，2:1、选中提亮 / 其余压暗、定位金边 + 1.8s 脉冲、HUD 制式灯 / 光标经纬度 / 当前分区读数 / 悬停实体气泡，加载失败可重试）与右侧 316px 读数栏（未选 / 已选 / 空区三态、大号分区号 64px、相对条、实体行 `aria-pressed`、sr-only 状态播报；`<1024` 落到地图下方）→ 40 / 90 格分区标尺（顶部 3px 色条 + 两位分区号 + 实体数，空区斜纹 + 0，选中 accent；roving tabindex + 方向键 / Home / End；`<720` ITU 转 10 列）。常识 / 要点两栏（`<900` 单列）：5 条概念（第 05 条金底 +「本图口径」徽标）+ 4 条要点与虚线空区口径，包 `Deferred`。数据来自 `ham_web_core::zone`（空区 / 最大分区 / 颜色提亮 / 坐标文字），两套皮肤共用；`map` 签名，页尾相关主题由外壳追加。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-pr-*` | **传播与电离层**（`pages/propagation/modern`，设计板 `pg_propagation`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`）。页头右侧 340px 剖面仪（`剖面 / SOUNDING` + 层数 + F2 → D 四层条带：层码 / 名称 / 高度 / 昼夜旗标，E 层原文未写昼夜显示 `—`，条带高度只做示意；`<1024` 落到页头下方整宽，`<480` 隐藏状态列）。01 电离层剖面（`ModernPanel`：F2 → D 四层，层码 32px + 高度 / 层名 17px + 昼夜 / 作用旗标 + 说明 + 派生键；`<1024` 层码列 132px、`<720` 上下排、`<480` 层名 16px 并隐藏英文层名）+ 脚注。02 传播方式（2×2 路径卡：`P1–P4` / 英文 / 频段旗标 / 220×96 形态图 / 名称 / 说明 / 距离与形态旗标；`<720` 单列左图右文、`<480` 左图 96px；单列网格内容宽度 `<300px` 时按容器查询改为上图下文）+ 脚注。03 关键概念（两列 5 行：30px 序号 + 分类 + 术语键 + 术语 + 定义；`<720` 单列、`<480` 术语键可换行）+ 脚注。04 低频段（左 280px `160 / 80 m` 大号读数 + 窗口词 + 四枚旗标，右四条编号要点 + 逐条标签；`<720` 上下排）+ 脚注。层色 / 概念分类色只用于层码 / 层带 / 旗标与路径图，旗标与术语键均取自 core 派生元数据（`LAYER_META` / `MODE_META` / `CONCEPT_META`），计数由数组长度派生；`read` 签名不计章节号（面板标题自带 01–04），页面无控件、链接、悬停动作与页级动效；路径 / 低频段旗标允许换行以容纳西语长译；`<480` 标题 24px 且面板口径保持可见。设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-bc-*` | **国际信标网络**（`pages/beacons/modern`，设计板 `pg_beacons`）：与其他仪器页共用 `09-page-head.css` 的网格页头和 `12-instrument.css` 的面板规则（脚注走 `ModernPanelFoot`），页头用 `InstrumentCounts::None`（计数在右栏）。页头右侧 340px 轮询结构（`轮询结构 / STRUCTURE` + 本机 UTC + 2×2 四读数：18 台信标 / 5 个波段 / 10 秒每台 / 4 级功率 + `18 × 10 秒 = 180 秒一轮`；`<1024` 落到页头下方整宽四格一行，`<720` 回到 2×2）。01 当前时隙（行动色 2px 上沿 + 洗底头部 `01 / 当前时隙 / LIVE SLOT / UTC 时钟 20px`；主体左 220px 18 刻度轮转盘 —— 当前刻度加长带指针、盘中央 `02 / 18` 与剩余秒数、下方 `180 秒 · 18 时隙`，`<480` 盘 190px；右当前台呼号 44px 等宽、位置 / 洲徽标 / 时隙序号、10 格时隙进度 `role="img"` 与进度 / 剩余读数；`<720` 盘在上、当前台在下，呼号 36px / `<480` 32px）。02 轮询表（`ModernPanel`，18 台按列优先：桌面 3×6、`<1024` 2×9 两行式、`<480` 1×18；当前行 2px 行动色左沿 + 洗底 + `aria-current="true"` + 可见「现在」，行不可聚焦；列间 inset 竖线）+ 脚注。03 波段与频率（金色 2px 上沿，5 列 `01 / 20m / 14.100 MHz`，`<720` 2 列；保留 3 位小数，不判定当前波段）+ 脚注。04 信号格式（左 1.15fr 说明 + 4 行 −10 dB 功率阶梯：宽度 100 / 76 / 52 / 28%、透明度 1 / .78 / .58 / .38 + 等距注；右 .85fr 金边「末划判读」块；`<720` 单列）。05 怎么看（3 步 `01 调谐 / 02 判读 / 03 时机`，`<480` 单列）。06 精度说明（150px 键 + 正文的独立横条，左 3px 竖线，`<720` 上下排）。轮转盘几何、时隙进度、剩余秒数、可见时隙序号与 UTC 时钟由 `ham_web_core::beacons` 的派生函数计算（有单测），18 / 5 / 10 / 4 与面板口径由常量与数组长度派生；`read` 签名无页级动作，页面无控件、链接、悬停动作与页级动效；中文界面下含中文小字 ≥ 12px；`<480` 标题 24px 且面板口径保持可见。首屏挂页头与 01，02–06 各包 `Deferred`。设计板专用的版式状态 / 数据契约 / 族级参考面板、静态快照徽标与页头签名徽标不进产品页。页面专属类，别的页面不借用 |
| `.md-phon-*` | **字母解释法**（`pages/phonetic/modern`，设计板 `pg_phonetic`）：页头（眉标 / 30px 标题 / 派生 `26 个字母 · 26 个拼读词 · 听辨 4 选 1` / 副标题 + 窄屏「听辨台」同页锚点（独占第 2 列、仅 `<1024` 显示，桌面听辨台常驻右栏）/ 范围说明 + 双静态标签与数据注）、用法条（规则 + `BG4XXX` 呼号示例 + 读音脚注，<640 隐藏脚注）、连续拼读册（`ModernPanel` + A–M / N–Z 两列各 13 行，编号 / 字母 / 单词 / 音节读音 `AL · FAH` / 喇叭，整行按钮朗读代表单词；<720 改两行紧凑行并隐藏编号）、360px 吸顶听辨台（`StickyPanel` + `ModernPanel`，`aria-labelledby` 指向标题；状态行四态、播放键（桌面内容高 64px / <480 74px）、正确 / 错误计数、2×2 56px 字母键、判定带与脚注；正文内距各档均为 14px；未答键与答前幽灵「下一题」走控件描边 `--md-border-control`；答后选中键红 / 正确键绿 / 其余退为次要色，答后唯一实心「下一题」，判定 + 映射的 `.md-judge-live` 是 `role="status"`，下一题在 live region 外；<1024 单列并把听辨台置于拼读册之后、内部改双栏；<720 听辨台单列与整行「下一题」）。计数与列范围由 `PHONETIC` 派生，判读状态机走共享 `kit_modern::ChoiceDrill`，题目由 `ham-web-core::exam::pick_four_choices` 随机抽题并洗牌，朗读代表单词；不写 URL、不落盘。页面专属类，别的页面不借用 |
| `.md-dist-bars`（+ `md-dist-labels` / `md-dist-values` / `md-dist-value` / `md-dist-mean`） | 分布柱图（`kit_modern::ModernDistBars`）：纵向迷你柱（高度百分比、`--md-bar-*` 渐变 + 绿顶沿，与首页 `.md-metric-card-bars` 同源但静态读数）+ 柱下 `.md-label` 标签行；`DistBar.value_text` 可选柱顶读数行（等宽数字，与柱同列宽；有读数时标签行带 `data-aligned`，按列宽居中、与读数 / 柱体三行同列同间隙 `--md-dist-gap`，否则两端对齐），知识卡片的「队列 S 级分布」用它；题库浏览「题型分布」用；`mean` 可画一条均值虚线（学习统计的近 7 日柱）；两图的外层容器 `.md-chart-pair` 是 ≥720 并排、窄屏单列的双栏栅格 |
| `.md-qsl-grid` / `md-qsl-card` / `md-qsl-mark` / `md-qsl-call` / `md-qsl-meta` | QSL 读数卡（`kit_modern::ModernQslCard`，设计板 `F.qsl`）：拱形标记 + 呼号 / 成就代号 + 日期 · 说明；已达成只换金色描边、未达成保持中性；学习统计的成就墙与通联日志的奖状墙共用 |
| `.md-drill-*`（+ `md-drill-body` / `-head` / `-score` / `-prompt` / `-options` / `-option` / `-verdict` / `-feedback` / `-foot`） | **紧凑练习面板**（`kit_modern::ModernDrillPanel` / `ModernDrillPrompt` / `ModernDrillOption`，设计板 `.s9-qcode-drill`）：面板头一行「DRILL · 题型」标签 + 右侧分数，题面屏用 `--md-screen-bg` 内凹；选项复用 `.md-quiz-opt` 的判分三态（`data-state` idle / right / wrong），答对项行尾补「✓ 正确」文字。右栏里的短练习用它，不要另写一套「题面 + 选项 + 反馈」 |
| `.md-judge-*`（+ `md-judge-band` / `-live` / `-verdict` / `-verdict-icon` / `-answer` / `-next` / `-scores` / `-score` / `-score-note`） | **判读判定带与计分行**（`kit_modern::ModernJudgeFeedback` / `ModernJudgeNext` / `ModernJudgeScores`，设计板 `.s9-rst-feedback` / `.s9-rst-scores`）：左侧 `role="status"` live region 给判定词 + 说明（三态只换颜色 / 图标 / 文字，不位移），右侧放 `ModernJudgeNext`（答前 ghost / 答后唯一实心主行动）；计分行是正确 / 错误两条计数 + 右侧口径注，0 时圆点退回次要色（`data-zero="1"`），不做 `aria-live`。RST、呼号前缀、字母解释法共用判定带；波段测验复用下一题和计分，莫尔斯练习保留专属题型 |
| `.md-qcode-*` | **简语速查**（`pages/qcode/modern`，设计板 `pg_q_code`）：吸顶查询条（搜索 / 常用·全部 / 当前命中 / 三组跳转）、8/4 双栏、组头 + 双栏行式词条（132px 术语列）、练习台。`md-qcode-list[data-all="false"]` 收起「常用」橙点；窄屏按查询 → 词条 → 练习堆叠。页面专属类，别的页面不借用 |
| `.md-sigbars` / `md-sigbar` | 三格信号条（`kit_modern::ModernSignalBars`，设计板关卡带里的 `▮▮▯`）：三根 4px 圆角竖条，点亮格取成功绿、未点亮取强描边灰；条是装饰，格数由组件生成的 `sr-only` 文本承担。通联路线的关卡带与信号格规则表共用；不要拿像素风的 `SignalBars`（点阵竖条）代替 |
| `.md-data-readout` / `md-data-readout-value` | 紧凑数据读数（`kit_modern::ModernDataReadout`，设计板 `.s9-ds-readout`）：左 2px 行动色规则线 + 内凹底 + `md-label` 名称 / 17px 等宽数值 / `md-label` 单位；容器用 `flex flex-wrap gap-2.5`，组件按 `flex: 1 1 5.5rem` 参与换行。通联路线的「已通联 / 总关卡 / 信号格」用它，`ModernReadout`（单串内凹屏读数）与 `ModernStatCard`（大号统计卡）不替代 |
| `.md-stage-flow`（+ `-step` / `-label` / `-state` / `-meta`） | 关卡带（`kit_modern::ModernStageFlow`，设计板 `F.flow` / `.s9-flow`）：五列网格、`<900` 两列；站牌是 `<a>`（可挑战 / 已通关）或原生 disabled `<button>`（未解锁），当前站 `data-state="open"` 行动色描边，站牌右缘画指向下一站的小箭头、行尾不画；第三行的信号格用 `md-sigbars`。通联路线用它取代旧的竖向 `.md-stage-*` 列表 |
| `.md-next-panel`（+ `-main` / `-body` / `-tags` / `-title` / `-actions`，全部通关态 `md-next-cleared`） | 「下一站」面板内容（通联路线 `pages/quest_map/next_panel.rs`，放在 `SectionCard` 里）：矢量怪物插画 + 站名 / 状态标签 / 描述 + `md-rule` + 动作行；全部通关时换成奖杯 + 「呼叫稀有台」入口。`h2#next-quest-title` 是 e2e 的定位契约，不是 `aria-labelledby` 的目标。站名走 `station_name`，与关卡带同一个短名 |
| `.md-route-verdict` | 路线提示面板里「通关判定」一行的文案（`md-label` 字形，但允许换行、靠右收口，最宽 62%）。仅通联路线用 |
| `.md-cols-7-5` / `.md-cols-2` / `.md-cols-3` | 分栏（设计板 `.s9-cols`）：`7-5` 是主辅双栏（左栏主操作面、右栏补充读数），`2` / `3` 是同权重的补充面板（通联日志的本台 / QSL / 体检三栏与实体 / 待回卡两栏）；都是 ≥900 并排、窄屏按阅读顺序单列。知识卡片的「翻卡 + 评级 / 掌握度 + 滤波队列」用 `7-5` |
| `.md-masonry` | 面板瀑布流（速查页）：`columns: 2` + `column-gap`，每块 `break-inside: avoid`；`<900` 与筛选到单一主题（`data-single="true"`）时一列。七块面板按列高流动，两列底部差 < 80px（900px 与 1200px 实测）；「依据与核对」放在容器外做页面底部的通栏，不再占一列 —— 三组 7fr/5fr 双栏里短的那一栏底部会空出 200–400px |

> **卡片只有一枚「这里是一块」的记号**：内容卡靠 1px 描边 + 10px 圆角 + 表面明度分层
> （设计板的面板没有角标，左上三角已删除）。计算台台面（`.md-tools-bench`）走普通面板描边，
> 不再用已删除的页面级索引顶边记号（旧 `.md-tools-index`）；不要在同一张卡上叠两套「这里是一块」的记号。

**仪器面板的边距**（`12-instrument.css`，回归见 `e2e/tests/instrument_panel.spec.ts`）

- `ModernPanel` 的标题两侧、默认正文四边、贴边内容的说明两侧和底部都用 `--md-panel-pad`（`--md-space-3-5`，14px），窄屏同档。普通卡组、结论条、练习面板直接用默认正文；页面只管块间距离，不覆盖 `.md-panel-body` 的内距。
- **【必须】普通内容不要照抄设计板的 `flush: true` + 页面内距**：设计板普通内容常在 `F.panel` 传 `flush: true`，再把左右 12–16px 与「8 + 14px」脚注留白写在页面容器上（`.s9-rcv-groups` / `.s9-trx-spec-list` 这类）。产品落地成 `ModernPanel flush=true` + 同样的容器 padding / margin 是**早期反例**：默认面板与贴边面板两套并存，四边内距散落在各页 CSS，`<640` 收 12px、底距 22px 都成了第二份约定，`--md-panel-pad`（14px）落不到这些页上。正确写法：卡片、说明、图例、分组、流程条、结论条等普通内容一律用 `ModernPanel` 默认正文（**不写 `flush=true`**），由 `.md-panel-body` 的四向 14px 承担外沿内距；页面内部容器只给相邻块之间的上 / 下间距（如 `margin-top: 8–12px`），**不写左右 padding，不再补底部留白，也不写 `<640` 的 12px 侧距覆盖**。只有下一条说的全宽列表 / 表格 / 分隔线 / 画布才传 `flush=true`，此时由页面自己给唯一一份行内距；带背景的全宽文本条按上面的 14px 规则用负外边距贴边，不靠 `flush` 把整块正文变成贴边。e2e 版式用例应量三块 `.md-panel-body` 的 `padding` 为 `14px`、内部容器 `padding` 为 `0px`。2026-12-29 已按此统一 `/receiver`、`/transceiver`、`/power`、`/power-supply`；存量仍有 57 页（140 个面板）用 `flush=true` 包裹普通内容，重构或修改这些页时按本条逐页复核，新页面不得再出现。
- `flush=true` 表示正文**四边全部贴边**。只有自带行内距的全宽列表、表格、分隔线或画布才需要它。分页等有独立布局的末行也用面板的同一档外沿留白，行内的密度不是面板底距。
- 校验无脚注面板时，要量到最后一张卡或最后一行文字的内容边缘。内收列表保留行间距，首尾不叠加正文内距；分隔线通栏的编号要点用 `ModernTipsPanel`（现代数字模式、调制理论、数字通信原理、LoRa、DSP、数字语音组网），末行外沿仍取面板间距。不能只检查 `flush` 正文的 `padding: 0`。
- 读图提示直接用 `ModernPanelFoot`（`.md-panel-foot`），不再按页面复制组件、类名或底距。脚注**自带 `--md-space-2`（8px）顶距**，不依赖上方内容是否留底距：默认档 8px；`Divided` 的分隔线上方 8px（`margin-top`）、下方 8px（`padding-top`）。放在默认正文里不重复给左右和底部留白；不能假定脚注一定存在或一定是最后一个子元素。
- `ModernPanelBody` 是 `ModernPanel` 的正文，也是现代风 `SectionCard` 需要仪器内距时的正文。`/log` 十二块用 `SectionCard` 的 `h2`、`meta` 插槽和锚点；正文通过 `ModernPanelBody stack=true` 纵排，网格直接传布局类，不在页面另写四边内距。

**面板内距与贴边（14px 规则，设计板同源见[设计规范](../design/modern/s9-console-design-spec.md) §4.1.1）**

| 情况 | 规则 | 落点 / 例子 |
| --- | --- | --- |
| 普通内容（无背景文本条、无带背景表头的表格） | 内容区域相对面板边框上下左右统一 14px（`--md-panel-pad`）；外层包裹、说明条、控件行、分栏列、脚注不再叠第二份 padding / margin，不出现双份间距 | `12-instrument.css` `.md-panel-body`；`/ft8` 主时基、QSO 序列台（`md-ft8-bench` 正文恢复默认 14px，内部块只留内部分隔侧的内距）、双模式盘 / 开台四检 / 频段尺；`/eme` 仰角与可用窗口面板（`flush` 正文里的块边距改 14px） |
| 有全宽背景文本条（提示行、分组头、场景条、会话条等） | 该背景文本条贴到面板内沿：左右 0；位于正文首 / 末块时上下也为 0；条内文字保留左右 14px，其余内容仍距边框 14px | 正文默认 14px padding + 背景条负外边距 `calc(-1 * var(--md-panel-pad))`，分栏组头各自贴面板外沿。例：`/ft8` 场景三格（`md-ft8-scenario`）、`/sdr` 软件台分组头（`md-sdr-soft-group-head`）与卡片网格（`padding: 12px 14px 14px`） |
| 面板内带背景的元素（背景色 / 背景图；文本条、网格、工具栏、提示屏、读数行、侧栏等；不含 1px 分隔线、数据条、控件内部轨道） | 与面板边框之间没有其他元素时：**无自身 border 必须贴边**——左右贴到面板内沿，位于正文首 / 末块时上下也贴边（**首块上方同样不留 14px，直接贴到面板头顶线；末块底边贴到面板底内沿**）；**贴边方向带自身 border 的不贴边**（左右贴边看左右 border，上下贴边看上下 border，四周边框整体不贴边），保持 14px 内距，避免与面板边框叠成双 border。被卡片 / 内层容器 / 控件隔开的子元素不适用 | 例：`/q-code` `.md-drill-prompt` 题面屏左右贴边；`/nec` `.md-readout-row[data-plate="true"]`（`data-cols="2"`）首行两格贴顶、末行两格 / 独占行贴底（左轨保留 14px，见 `12-instrument.css` 末尾层外规则）；`/packet` `.md-pkt-rate-lead` 顶边贴齐；`/morse` `.md-morse-channels`、`/propagation` `.md-pr-low-figure`、`/wspr` `.md-wp-power` 侧栏把内部竖分隔线改为 `inset` 阴影（不再作为元素 border）后左 / 上 / 下贴边。设计板同步见 `page-specific.css` 末尾「背景元素贴边判据」作用域规则 |
| 带背景表头的表格（`md-table thead th` 默认有 `--md-surface-2` 底） | 表格主体贴到面板左右内沿；位于正文首 / 末块时上下也贴边；表格首列左内距 / 末列右内距 14px（保证贴边时单元格内容不贴边），其余单元格保持表格自身密度内距，其他内容仍 14px | 滚动容器加 `.md-table-edge`（`12-instrument.css` 层外规则）：正文有 14px 内距时负外边距外扩、`flush` 正文里左右归零，并清掉容器自带的 padding / border / border-radius；首 / 末列 14px 统一由 `.md-panel .md-table` 层外规则给出。例：`/coordination` 区际矩阵、`/balun` 材质表、`/nec` 导线表 / 方向表 / 设计表 / 存档对比表、`/log` QSO 表 / 奖状表 / DXCC 申请记录表、`/reference` 各表。并排双表与卡片内小表（如 `/log` 分布双表）例外：`ModernTableBlock` 传 `inset=true`（`data-inset="true"`）留在正文内距里；`md-table-cards` 卡片表（NEC 导线表 `<640`）退出贴边与首末列外沿内距 |

> **背景块贴边判据（与设计板同源）**：面板正文里带背景的块，只要它与面板边框之间没有别的元素，就必须按上面的 14px 规则处理——首块顶边贴到面板头顶线、末块底边贴到面板底内沿、左右贴到面板左右内沿；块自身带 border 的方向保持 14px。块与块之间的内部竖 / 横分隔线用 `inset box-shadow` 画，不写成元素 border，这样外缘可以贴边而不叠双 border（见设计板 IOTA 概念区 / 页尾，以及产品 `/nec` 读数行、`/morse` `/propagation` `/wspr` 侧栏）。**列表 / 网格型条目集合**（条目之间用上 / 下 border 或分隔线，或 KPI / 读数 / 读数带等格子之间用行间横线、列间竖线分隔，而不是独立卡片）按同一口径：只要分隔 border 与面板边框之间没有其他元素，集合整体横向贴到面板左右内沿——列表条目用上下分隔线贯通面板宽度（条目外扩 `-14px` + 自身左右内距 14px，或面板正文 `padding: 0`）；网格集合（如学习报告 01 学习读数 / 02 通联统计的 KPI 读数格、页尾多格卡片）连同外层分隔线一起贴到面板左右内沿，格子保留 14px 格内边距；组内分隔线保留（内部线不与面板边框重合），集合外缘若有自身 border（如左侧色轨）该侧保持 14px 不贴边或改用 `inset` 阴影；集合上方的摘要 / 范围条（`border-bottom`）与末尾脚注 / 分页条（`border-top`）同样贴边、内容 14px；展开子块随条目外扩但内容保持 14px。带四周 border + 圆角 + 自身 padding 的独立卡片网格不属于此类，保留自身 14px 内距，通用「首项 `padding-top` 归零」不得削掉卡片顶部内距；窄屏折叠为单列后仍按同口径处理，切换为独立描边卡片时退回卡片内距。窄屏 / 单列折叠后同样检查：全宽背景条、隐藏脚注或表头后变成首 / 末块的元素，以及 `data-view` 手机预览，都要按同一判据贴边；只被内层有底色 / 描边 / 圆角的卡片或控件隔开的子元素不在此列。

相邻元素之间不出现双边距：任意两个相邻块 / 组件的间距只保留一个来源——优先用容器 `gap`；没有 `gap` 时只保留上方元素的 `margin-bottom` 或下方元素的 `margin-top`（或面板正文的单一 14px `padding`），禁止上方 `padding-bottom` / `margin-bottom` 与下方 `padding-top` / `margin-top` 同时叠加，也禁止在已有间距的块上再补一层内距。`ModernNoteRow` 与面板脚注 `.md-panel-foot` 同理：在 `flush` 正文 / `SectionCard` 根面板里自己给左右 14px 与底部内距，在默认正文里不再重复给左右和底部留白；与上方表格的顶部间距只给一次。脚注前的 8px 由脚注自己提供：紧邻脚注的内容块若原先带尾距（`margin-bottom` / `padding-bottom`，见 `12-instrument.css` 末尾的面板脚注衔接归一化），一律收回为 0，不再与脚注顶距叠成双间距；`.md-fr-tier` 只收最后一层，层间距不动；`.md-empty-plain` 等组件内部留白与 `.md-weekly-col` / `.md-report-log-body` 的 `margin-top: auto` 沉底例外保留。

间距取值只走 §2.4 的 token 阶梯（`--md-space-0-5` … `--md-space-16`、`--md-panel-pad`），组件里不写裸 px、不用未登记值，也不把已由容器 `gap` / 正文 `padding` 提供的间距再叠一层。

**仪器内容与卡片表**（设计板映射见[设计规范](../design/modern/s9-console-design-spec.md) §4.1）

- `kit_modern::instrument_parts` / `80-instrument-parts.css`：领域标签用 `ModernDomainTag`（中性 `Badge`）；`ModernReadPath` 接两步、三步、长三步或四问。小于 720px 时两步两列、三步三列、四问两列，长三步在小于 480px 时单列。`ModernReadoutBand` 的四项等权读数默认四列；可选 `tones`（`[&'static str; 4]`，如 `["blue", "gold", "green", "accent"]`）可改四格色序，不传沿用默认 `蓝 / 行动橙 / 金 / 绿`（线材与连接器用它按设计板排蓝 / 金 / 绿 / 行动橙）。`Inline`（馈线）与 `Stacked`（巴伦）在 <1024px、`LabelFirst`（频段计划）在 <900px、`Large`（波段）和 `Measured`（天线、天线阵列）在 <720px 排成两列。带单位的两页统一 10/14/10 内距（`--md-space-2-5` / `--md-space-3-5`），量词按三语复数处理。实时参数仍用 `ModernReadoutRow`。
- `kit_modern::knowledge_parts` / `81-knowledge-parts.css`：流星散射、极光、EME、WSPR、MUF 用 `ModernConceptsPanel`，极化单独复用其中的 `ModernConceptCard`（编号、英文、术语、说明与可选字形或比例尺）。前三页用 `ModernOpsPanel` 保留领域编号和有序列表；RTTY / SSTV 的关键词行用 `ModernDomainTipsPanel`，Packet 的双语标签行用 `ModernTipFields`，频率协调 / 分区图的简行用 `ModernNumberedTips`，极化 / WSPR / 天线理论用 `ModernKeyedTip`（天线理论用 `detail` / `after` 插槽放公式表达式与实例对照，`row_id` / `row_kind` 落 `data-id` / `data-kind`）。页面给领域数据、译文来源和特有变体。不要用带自动序号的 `ModernTipsPanel` 改写领域编号。
- 原生数据表用 `ui::Table`，卡片表用 `TableReflow`，网格矩阵用 `ScrollRegion`；具体调用见 [UI 组件清单](../../crates/app/src/ui/README.md)。`02-question.css` 的层内规则和 `07-bridge.css` 的层外桥接只适用于旧裸表，都要排除 `data-slot="table"`。表格名称和列头不能随重排消失；键盘停靠与区域名由横向或纵向实际溢出决定。限高给滚动容器，不要在表身再造一层滚动。
- 普通内容卡由 `SectionCard` 提供标题（默认 h2，内嵌图表可传 `title_tag`）、`meta` 和不包文字标签的 `actions`（如 `ResultCount`），正文由 `ModernPanelBody` 管理。解码输入 / 状态 / 错误统一用 `DecodeIntake`，读取失败不收走重选入口。
- S9 和产品实现各自维护，UI 契约共用。`check-structure` 对[已迁移外壳](../engineering/code-quality.md#机械守卫check-structure--check-ui-的逐项清单)做静态检查，`design_board_a11y.spec.ts` 与对应产品规格实测表格密度、数值对齐、Tab 序与断点边界。

### 4.4 弹层与导航

| 类 | 用途 |
|---|---|
| `.md-dialog-veil` / `.md-dialog-panel` | **现代风模态框只有这一套**（`ui::Dialog`；`kit_modern::ModernDialog` 是它的薄封装）：480px 宽上限、10px 圆角、16px 内距；面板走浮层毛玻璃（`--md-glass-panel-*`），遮罩只压暗、不加模糊；`.md-dialog-head` 带下沿描边、`.md-dialog-foot` 带上沿描边；关闭键是 `ui::CloseButton`（`.md-dialog-close`，32px，悬停只换色、不旋转） |
| `.md-palette-backdrop` | 命令面板的全屏遮罩（`kit_modern::ModernCommand`）：`--md-scrim`，遮罩本身不加毛玻璃；面板 `.md-palette` 走浮层毛玻璃（`--md-glass-panel-*`）；面板的进出场与对话框同一对 `md-dialog-in` / `md-dialog-out` |
| `.md-sheet` / `.md-sheet-panel` | 右侧抽屉（移动端菜单、答题卡、设置、分类）**只有 `ui::Sheet` 一份壳**（标题栏 + `CloseButton` + 进出场 + 模态三件套），各抽屉只给 `title` / `panel_class` / 内容（设置抽屉按 `Sheet` 出口自写仪器铭牌，见 `.md-settings-*`）：420px、无圆角、左侧 1px 强描边；面板走浮层毛玻璃（`--md-glass-panel-*`，设置抽屉固定端盖不另铺实心底）；遮罩只压暗（`--md-scrim`），不铺网格 —— 工程网格只属于站点背景（「背景网格」偏好）；`.md-sheet-head` 20/20/12、`-body` 0/20/20 |
| `.md-popover` / `.md-option` / `.md-option-group` | 下拉弹层（8px 圆角 / 浮层毛玻璃底 `--md-glass-panel-*` / 6px 内距 / 最大高 264px）与选项（单行 36 高；富文本选项——徽章 / 两行文字——按内容增高，定高会裁掉第二行；选中橙字 + 右端 ✓，`ui::popover`）；`.md-time-opt` 是时间列 24px 紧凑档 |
| `.md-toast` | Toast：右下 18px、最大宽 320px；三态卡片（`s9-sf-toast`）——左边 3px 类别色轨（成功绿 / 提示蓝 / 失败红）、20px 圆环图标 + 等宽 12 正文、右侧等宽 10 的停留时长（悬停 / 触屏让位给关闭键）、合并次数 `×N` 跟在正文后常显；走浮层毛玻璃（`--md-glass-panel-*`）；Portal 在 `body` 上 |
| `.md-tip-popup` | 悬停气泡（`ui::tooltip`，挂在 `body` 上；走浮层毛玻璃 `--md-glass-panel-*`） |
| `.md-nav` / `.md-nav-progress` / `.md-nav::after` / `.md-nav-link` / `.md-frame-search` / `.md-frame-gear` / `.md-key` | 60px 顶栏（与设计板 `F.frame` 同源）：线稿站标（站名 + 电码微标 `-.-. --.- · CQ`）+ 12px 下划线导航（按钮拉满 60px，当前项下划线压在页底调谐刻度上并多一根 10px 调谐指针；`更多` 仅展开时只换下划线）、20px 高的 `⌘K` 键帽、32px 搜索与 32px 齿轮（同尺寸、同 20px 图标；`.md-nav-actions` 基础间距 4px + `.md-key` 补 8px 外距，按可见墨迹算键帽 → 搜索与搜索 → 设置两段间距都是 21px 上下）；顶栏底色取外壳毛玻璃材质 `--md-glass-chrome-*`（`--md-surface` 92% + `blur(14px) saturate(1.4)`，不支持毛玻璃或 `prefers-reduced-transparency: reduce` 时退回不透明 `--md-surface`），底边叠 16/64px 调谐刻度（背景不铺 24px 示波格栅与 192px 周期载波轨迹）；阅读进度与换页读条都叠在这排刻度上：`.md-nav-progress` 固定一层橙 → 紫 → 蓝渐变刻度（遮罩复刻同一套几何），与未点亮刻度同色的盖片随根滚动只做 `transform: translateX(0→100%)` 向右滑走、露出已滚过的刻度（合成器动画，滚动时不触发逐帧重绘；`@supports (animation-timeline: scroll())` 渐进增强，减少动效下不点亮）；`.md-nav::after` 在首屏挂载与每次路由切换时沿同一排刻度从左往右点亮一次后淡出（`data-sweep` 属性重播，时长 `--md-dur-slow`），像素风顶端 `.route-sweep` 在现代风隐藏；≥1024 在「更多」与操作区之间显示接收机读数条（S 表 9 格 + `S9`；VFO 读数屏为行动色频率 + 波段 + 模式 + 绿灯，波段随路由经 `ham_web_core::interaction::nav_band` 调谐，与[两套设计板的路由映射](../design/board-shell.md#2-导航口径)一致，整组 `aria-hidden` 只作展示、不参与翻译）；<1024 读数条整条收起，`<768` 整条导航退场，只留品牌 + 搜索 + 设置。链接行**不列「首页」**：站标就是首页入口（与像素风顶栏同一口径），窄屏的 dock 才保留「首页」 —— 那一档站标旁边没有导航 |
| `.md-footer` / `md-footer-top` / `md-footer-cols` / `md-footer-col` / `md-footer-link` / `md-footer-base` | 站点页脚（`kit_modern::ModernFooter`，设计板 `F.pageFoot`）：品牌站标 + 名称与定位、右侧三列站内入口（练题 / 资料 / 关于）、底部等宽版权行（含题库来源 CRAC 与源码仓库两个外链：署名 / 合规信息，两套皮肤页脚都常驻）；版心与左右内边距仍取 `.md-shell`，`<640` 品牌单列、入口两列；粗指针下链接不抬到 44px（否则列内 44 + 6 间距变成 50px 行距、手机页脚长近一倍），列内链接 28px 紧凑行高且列间距收掉、底栏链接保 24px 下限，命中区仍满足 WCAG 2.5.8 的 24×24 |
| `.md-menu*` | 桌面「更多」：锚在顶栏下、与 `--md-page-max` 同宽的路由目录，≥900 四列（768–899 两列），高度上限 620px，头尾固定、目录体纵向滚动；`<768` 由 dock「更多」打开屏内 Sheet（上沿 safe-area + 8px、其余三边 10px） |
| `.md-settings-*` | 设置抽屉（`kit_modern::ModernSettings`，设计板 `S9.drawerHtml`）：**电台侧置控制面板**，面板 `.md-settings-panel` 不整面板滚动（`overflow: hidden`），上端盖为仪器铭牌 `.md-settings-head`（`md-settings-kicker` 眉标 + `md-h2` + 32px `CloseButton`，底边叠 16/64px 切换调谐刻度）与内凹读数屏 `.md-settings-readout`（`--md-screen-bg` + 绿色 `.md-settings-lamp` + 等宽代号 `MODERN · DARK · ZH`，实时镜像当前风格 / 明暗 / 语言，`aria-hidden`）；中段 `.md-settings-scroll` 是唯一滚动区，左侧 `.md-settings-rail` 画通高竖向调谐标尺（8px 短刻度 / 40px 长刻度），右侧三块模块 `.md-settings-group`（`md-settings-module-head`：序号 `.md-settings-idx` 01–03 + `.md-group-title` + 右端读数标签 `.md-settings-tag`，每块模块头在标尺上压一枚 12×2 行动色游标；`md-settings-module-body` 内沿用 `ChipGroup` / `Switch` 与 `.md-settings-row`，提示文案 `.md-settings-hint`）；下端盖 `.md-settings-foot` 固定：`数据备份` `ButtonLink` + 状态灯与机箱铭牌 `.md-settings-serial`（`RX·9 / CONTROL`，`aria-hidden`）。进 / 退场沿用 `--md-ease` + `--md-sheet-enter: 16px`，无新增动效（减弱动效与 `data-pixel-motion="off"` 天然静止） |
| `.md-dock` / `.md-palette` | 底部 dock、⌘K 调谐台与全站搜索共用 720px 命令面板（居中、浮层毛玻璃底 `--md-glass-panel-*`、字形 + 输入 + 键帽、最多 8 条路由结果） |
| `.md-dir` / `.md-dir-body` / `.md-dir-group-label` / `.md-dir-item` / `.md-dir-sub-item` | 目录树（`ui::Directory` 一族）：分组标题等宽大写；行悬停右移 2px + 浅蓝洗底；当前项行动色 + 3px 内嵌左轨；子项缩进挂细竖线 |
| `.md-fab` | 右下 40px 圆形悬浮入口（`ui::Button` + `class="md-fab"`）：行动色实心、20px 图标、悬停上浮 2px |
| `.md-drawer-fab` | 窄屏页内菜单按钮（`kit_modern::ModernMenuDrawer`）。抽屉里的行是 `ui::Directory`（`.md-dir-item` / `.md-dir-sub`），见 §3 |
| `.md-scroll-top` | 返回顶部浮动按钮（`kit_modern::ModernScrollTop`）：滚过 640px 才出现，40px 中性圆形按钮（走浮层毛玻璃 `--md-glass-panel-*`）；窄屏贴左下（避开右下可拖动的目录按钮）、≥768 贴右下 24px；点击后焦点交给页面主标题；无障碍名走 `common.back-to-top` |
| `.md-menu-chips` | 桌面版分类胶囊行的容器：`<768` 整块隐藏（那份分类在抽屉里），避免同一屏两份菜单 |
| `.md-scrollbar` / `.md-scrollbar-thumb` | 自绘窗口滚动条（`ui::ScrollBar`）：只画在吸顶导航下沿与贴底固定层上沿之间，见 §3 |

> **展开态要看得出来**：「更多」的触发器在面板打开时沿用导航当前项下划线，chevron 翻 180°。
> 面板开着写 `.md-frame-more-trigger[aria-expanded="true"]`；
> 展开态下划线用的是**行动橙**而不是当前项的普通描边色 —— 两种「我在这 / 我在展开」的语义靠颜色区分，
> 不要给「更多」用与当前项一模一样的画法。

**调谐台与目录面板**（两个「按概念找页面」的入口，规则一并写在这里）：

- **触屏路径只有一条**：目录面板自带按页名 / 路由 / 译文过滤整份目录的搜索框，触屏用户走它；⌘K / Ctrl K
  只服务键盘用户（不开面板、↑↓ 选、按标题 / 路由命中的前 8 条）。**不要**再给调谐台加「跳转页面」入口 ——
  同一件事做两遍，还多一层弹层切换（复盘见 §8 的 37）。
- **目录面板头尾固定、只有中间纵向滚动**：`.md-menu-body` 是滚动容器，`columns` 只能写在它里面的
  `.md-menu-cols`（写在滚动容器上会因限高而横向长出新列）；移动端换成屏内 Sheet（上沿 safe-area + 8px、其余三边 10px），
  头行两排（标题 / 关闭，筛选框独占一行），页脚只留说明。
- **调谐台不分组**：命令面板一行一条路由（信号格 + 标题 / 路由 + 分组标签），上限 8 条；
  需要逐条浏览全站目录时用「更多」面板。命令面板的 `.md-palette-sec` / `.md-palette-group`
  只给全站搜索的「按来源分段」用。
- **全站搜索与调谐台共用一个壳**（`kit_modern::command::ModernCommand`，设计板 `F.commandDialog` 的两种数据源）：
  720px、字形 + 输入 + 键帽、页脚状态；搜索按来源分段（页面 / 术语 / 题库 / 法规…），调谐台只按页面跳转。两者不互相抢键。
- **站内搜索的「页面」上限 8 条，且要分档排序**：同名 → 标题前缀 → 标题包含 → 仅路由包含。
  只放宽上限不够 —— 旧实现按注册表顺序截断，前缀命中的长尾页会被「正文提到」的条目挤掉。
- **`group: None` 的页面归入「站点直链」段**：目录面板按 registry 分组铺开，这类页面（`/achievements`、
  `/backup` 等）放在最后一段，不塞进别人的分组 ——「段 = registry 分组」这条对应关系不能因为「入口好找」而失真。
  目录**不列「首页」`/`**：顶栏站标（窄屏 dock 的「首页」）已经承担返回首页的入口，与链接行不列首页同一口径；
  `/battle` 只能带 `?stage=` / `?mode=revenge` 进入，也不列（`kit_modern/menu.rs::DIRECT_LINKS` 白名单）。
- **语气分层**：游戏化页面（`/map`、`/bestiary`、战斗界面）保留世界观语言；调谐台是工具，
  给这类路由补**白话别名**（「按专题刷题」「错题复习」），别名同时参与输入过滤。

### 4.5 图标（`kit_modern::MIcon`）

- **一套 84 个「S9 无线电」线性图标**（24×24 网格、1.8px 描边、圆头圆角；默认光学尺寸 20px）。
  形状从业余无线电台站取意，不再用通用家居 / 办公图标：
  台站小屋与屋顶天线（`Home`）、铁塔信标（`Tower`）、天线与电波（`Antenna`）、收发信机（`Radio`）、
  VFO 调谐旋钮（`Settings` / `CircleDot`）、S 表（`Gauge`）、示波器轨迹（`Activity`）、频谱柱（`Chart`）、
  瀑布屏（`Waterfall`）、电离层天波（`Ionosphere`）、电键（`MorseKey`）、话筒（`Mic`）、监听耳机
  （`Headphones`）、QSL 卡片（`Qsl`）、通联日志（`Logbook`）、带通曲线（`Filter`）、真空管（`Flame`）、
  值班/操作员（`User`）、台站站房（`Building`）、执照徽章（`Badge`）等。
  纯操作控件（箭头、chevron、勾、叉、加减、关闭、搜索、刷新、排序）保持通用形状，保证 20px 下可读。
- 判据是**细节在 20px 下要连成一体**；新增 / 调整形状后先到 `/ui-spec`（02 图标，84 个 + 10 徽记）核对，
  并在设计板 `ICON_PATHS` 同步同名形状（双向同步见 §5.4）。
- 图标按钮必填 `aria-label`（见 §6）；纯装饰图标 `aria-hidden="true"`，且不能是链接的唯一内容 ——
  `<360` 收掉品牌文字时，站标靠 `aria-label` 保住可访问名。
- 界面图标集中在 `kit_modern/icons.rs`，页面里不各自内联 `<svg>`；图表 / 示意图这类画布除外。
- 像素图标 `IconKind`（100 个）→ `MIcon` 的映射在 `icons/modern_map.rs`，按语义对到同一套无线电形状
  （`Waves → Waves`、`RadioTower → Tower`、`Radio → Radio`、`Antenna → Antenna`、`Gauge → Gauge`、
  `Activity → Activity`、`Waterfall → Waterfall`、`Satellite → Satellite`、`Orbit → Orbit`、
  `MorseKey → MorseKey`、`QslCard → Qsl`、`Logbook → Logbook`、`Mic → Mic`、`Headphones → Headphones`、
  `Filter → Filter`）。新增 `IconKind` 需同步 `ALL`、`name()`、`icon_of`、`modern_map` 与像素路径
  （`crates/app/src/icons` 的单测会拦）。

### 4.6 Grid / Flex 分隔线（Gap Decorations）

多列 / 多行 Grid、Flex 布局里的**轨道间分隔线**（季度列、读数格、矩阵单元、2 × 2 卡面等）用 CSS Gap Decorations 的 `column-rule` / `row-rule` 画在间隙里，**不用子项 `border-left/right/top/bottom` 加 `:first-child` / `:nth-child` 归零来凑线**。

```css
.md-xxx-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 1px;                       /* 几何紧贴时 gap 取 1px，与旧 1px 边线同宽 */
  row-gap: 1px;
  column-rule: 1px solid var(--md-border);
  row-rule: 1px solid var(--md-border);
}
```

- **几何**：旧做法是「子项 1px 边线 + `:first-child` / `nth-child(2n+1)` 归零」，换 Gap Decorations 时把 gap 设成与被替换边线同宽（通常 `1px`；需要留呼吸的列用 `--md-space-*`，如 `.md-ct-quarters` 的 `--md-space-4`），列 / 行断点只改 `grid-template-columns`，分隔线随轨道自动重画，不再写每个断点的 `nth-child` 边线补丁。跨列 / 跨行子项（`grid-column: 1 / -1`、`span 2`）不会被列 / 行线穿过（Gap Decorations 会绕开跨轨子项）。
- **降级**：用 `@supports not (row-rule: 1px solid transparent)` 做特性探测，块内把 gap 归零并恢复旧的子项边线（含各断点的 `:first-child` / `:nth-child` 补丁）。**不能拿 `column-rule` 探测**：老浏览器早就支持多栏 `column-rule`，会误判成支持；`row-rule` 是 Gap Decorations 专有属性，老浏览器不认。支持时旧边线规则留在 `@supports not` 里不生效，不支持时由它接手。
- **不适用（仍用 border / inset shadow）**：单列列表行之间的 `border-top`（条目流，不是并排轨道）；数据表 / 矩阵表单元（`.md-table`、`.md-ec-grid-row > [role=cell]`、`.md-gear-ledger-*`）；带四周描边 / 圆角 / 虚线的独立卡片、屏框；色轨（2–3px 行动色 / 语义色左轨）、侧栏竖线与文章编号沟槽；用伪元素做的示意连接线。行内微读数（`.md-*-inst-lite span` / `link-read` / `bench-read` 等）待统一成共享行内读数组件时再迁。
- **审核清单（2026-12-31）**：已迁移：`/contest`（`.md-ct-quarters`、`.md-ct-struct-grid`、`.md-ct-rail`、`.md-ct-note-list`）、`/cabrillo`（`.md-cb-gen-body`、`.md-cb-readout`、`.md-cb-score-cells`、`.md-cb-flow`）、`/operating`（`.md-op-log-list`、`.md-op-qslcard-grid`）、`/sat-operation`（`.md-so-readout`、`.md-so-pass-phases`）、共享 `ModernReadoutBand`（`.md-readout-band` 及 84 / 85 / 86 / 87 / 88 / 89 / 91 / 104 / 108 / 109 页的 `measured` / `inline` 断点覆盖）、`/phonetic`（`.md-phon-manual-body`）、`/morse`（`.md-morse-letter-cols`）、`/sstv`（`.md-sv-ribbon`）、`/nvis`（`.md-nvis-facts`、`.md-nvis-disc-read`）、`/filters`（`.md-flt-matrix-grid`）、`/ft8`（`.md-ft8-scenario`）、`/rig-reviews`（`.md-rvw-verdict`）、`/atlas`（`.md-atlas-summary`）、`/rst`（`.md-rst-r-grid`、`.md-rst-drills-body`）、`/exam-schedule`（`.md-exs-route`、`.md-exs-scope`）、`/antenna-topics`（`.md-atp-rig`）、`/mobile`（`.md-mob-legend`）、`/grid`（`.md-gr-readbar`、`.md-gr-notes-grid`）、`/callsign`（`.md-cls-area-grid`）。各处的降级块分别留在所属分片末尾。
---

## 5. 写页面的规则

### 5.1 换装，而不是分叉

页面里**尽量不写 `if is_modern()`**。优先用 `kit::` 里的换装函数：

```rust
kit::card_class()            // 现代 md-panel md-panel-flush / 像素 pxl-card …
kit::card_class_with("p-4")  // 附加类两套共用
kit::card_title_class()      // md-section-title / pxl-section-title
kit::link_class()            // md-link / pxl-link
kit::check_row_class()       // md-check-row / 工具类
ui::badge_skin()             // md-badge / pxl-badge
ui::control_class(size, …)   // md-input / pxl-field
ui::table_base()             // md-table / pxl-table
kit::table_cell_class("align-top") // 现代：只有 extra / 像素：border px-3 py-2 + extra
```

只有在「结构本身不同」（例如弹层、表格密度、题卡）时才在组件里分叉。

### 5.2 不要做的事

| 反例 | 为什么 |
|---|---|
| 页面里写 `sticky top-[…]` | 第二根吸顶栏唯一来源是 `StickyPanel` |
| 组件体顶层读 `kit::is_modern()` | 那里只求值一次，订阅无效；用 `is_modern_at_mount()` |
| 在组件体里 `{f()}` 立即调用读了 `kit::is_modern()` 的闭包 | 跑在构造期、没有跟踪上下文（dev 告警）；写 `{f}` 交给 `view!`，或让闭包读 `_at_mount` |
| 自己读 `data-ui-style` / `ui:uiStyle` | 风格开关只在 `theme.rs` 读写 |
| 在像素分支里写 `md-*` 类 | 反向隔离门禁会红（现代类名漏进像素模式） |
| 新增无对应组件的 `md-*` 类不登记 | 类名索引门禁会红 |
| 层外（不在 `@layer` 里）写不带 `md-` 的规则 | 会污染像素风（层外优先级高于工具类） |
| 用 `!important` 而不写理由 | 必须同行补 `/* important-ok: 理由 */` |
| 在 `view!` 里写 `({expr})` | Leptos 只认独立的 `{…}`：`(` 开头的 token 树会被当成文本，页面上会真的印出「(ents.len())」。要括号写 `"(" {expr} ")"` |


### 5.3 设计板说明文字不进产品页

设计板（`docs/design/modern/s9/`）的面板脚注、页头 `F.tag` 与契约面板是**设计期说明**（给评审 / 实现者看），照搬进产品页会变成读者看不懂的噪声：

- **不要搬**：数据来源与派生说明（`逐字照录原文 / 呈现派生 / 按原文分组 / 原文顺序 / 去重 / 取自 core / crates/... / 模块注释与单元测试`）、实现与数据契约说明（`静态数据 / 静态页 / 不写 URL / 存储 / 不请求后端 / 不保存本地状态 / 独立路由不嵌在本页`）、页头签名徽标（`STATIC · 编译期 / SIG · READ / SIG · INDEX / LOCAL · STATIC / LOCAL DATA` 等）以及「口径与边界 / 数字口径」这类整块契约面板。
- **要保留**：图表自身的读图提示（`示意 / 不是实测 / 不标数值 / 只表示方向 / 非等比 · 仅示意位置`）、范围说明（`只做…不展开…`）、统计与字段口径、本地数据 / 离线说明、法规原文库的原文政策、表格来源列标签。
- **拿不准就改写**：只保留读者需要知道的「怎么读 / 会怎样」；设计板专属文字一律不出现。面板 meta 只留可读计数（如 `5 条`、`7 用途`），不写 `原文顺序 / 按原文分组 / 概念去重`。
- **同步**：删改词条同时改 zh / en / es，并更新对应现代风 e2e 的逐字断言；新增 / 重构页面照 [`design/modern/s9-product-copy-cleanup.md`](../design/modern/s9-product-copy-cleanup.md) 的自查清单逐项检查。全分支 34 页的清理先例见同文档 §2。

### 5.4 设计板与产品页双向同步

改产品页或设计板的 **UI / 交互** —— 版式、组件、状态、动效、交互行为 —— 同一次改动里同步另一侧，保持两边的 UI 与交互设计统一；规则与同步矩阵见 [`design/modern/s9-console-design-spec.md`](../design/modern/s9-console-design-spec.md) §10.2。设计板说明文字仍按 §5.3 不搬进产品页，类名 / token / DOM 结构各归各侧。

---

## 6. 无障碍

现代风的 a11y 是**回归用例守着**的（`e2e/tests/modern_a11y.spec.ts`）：

- 6 个主页面（深色）+ 3 个主页面（浅色）+ 8 种「打开态」表面（设置 / 搜索 / 调谐台 / 快捷键帮助 /
  练习设置 / 移动端菜单 / 答题卡 / 确认弹层）零违规（WCAG 2.1 A/AA）。
- 对比度：正文 ≥ 4.5:1；大字（≥ 24px 或 ≥ 19px 粗体）≥ 3:1。用 `color-mix` 把纯品牌色
  掺前景色压暗是常用手法（`--md-orange` 在浅色底上只有 2.98）。
- 装饰性元素（大号序号、分组计数）也要过对比度 —— 它们是文字节点。
- 图标按钮必须有 `aria-label`；`aria-label` 的文案要**包含**可见文字（`label-content-name-mismatch`），分隔用空格（`搜索 /`）：
  全角括号的 `搜索（/）` 在 axe 里仍判不匹配。
- **无 role 的 `div` 不能挂 `aria-label`**（axe `aria-prohibited-attr`）：`ui::Table` 与 `ui::ScrollRegion` 的滚动容器只在**有区域语义**时才带名字
  （溢出时自动得到 `role="region"`，或 `ScrollRegion` 明确保留 `role="list"`），否则名字留给内层 `<table>`。
- `<main>` 之外的固定条（考试 / 练习底栏、`BottomBar`）要写 `role="region"` 与名称（axe 的 `region` 规则：页面内容都应在地标内）。
- **axe 的「零违规」不覆盖渐变底、背景图与伪元素上的文字**：这类节点只进 `incomplete`（需人工复核），不算 violation，
  迁移时曾有 1272 处。`.md-quiz-score .md-mono` 就是人工按「向上找第一个实色祖先、再做 alpha 合成」估算后才发现只有 3.29:1
  （`.md-menu-count` 是同类）。仓库里没有留存这个自检脚本，改这类文字的颜色时要自己算一遍。
- 焦点环：全站统一 **2px 虚线 `--md-blue` + 2px offset**（设计板 `a11y-and-targets.css` 的全局规则）；输入类控件另叠 `--md-blue-ring`（浅 14% / 深 16%）的 2px 半透明蓝环，并在聚焦时把描边转蓝。
- **空态不是告警**：题库不可用、已全部做完这类状态用 `EmptyState`，**不要 `role="alert"`** ——
  那会把「题库不可用」当作紧急告警念给读屏用户，而这些只是「这里暂时没有内容」。
- 弹层：`role="dialog"` + `aria-modal` + `data-modal-root`，焦点用 `focus::use_modal_focus` 锁在面板内。

---

## 6.5 浏览器基线与 `:has()` 的写法

版本取自 MDN browser-compat-data（`mdn/browser-compat-data`，2026-11-01 取数）。

| 特性 | Chrome | Firefox | Safari | 站点怎么用 |
|---|---|---|---|---|
| `color-mix()` | 111 | 113 | 16.2 | **硬性要求**，无回退 |
| `@layer` | 99 | 97 | 15.4 | **硬性要求** |
| `grid-template-columns: subgrid` | 117 | 71 | 16 | 渐进：业余电视清单用它共享标签列宽；不支持时固定列宽并允许折行 |
| 范围媒体查询（`width < 768px`） | 104 | 102 | 16.4 | **硬性要求**：dock 与紧凑导航的边界（让边界只属于一边，见 §3） |
| `:has()` | 105 | 121 | 15.4 | **不是硬性要求**：版式不用它，焦点环有回退，其余是装饰（见下） |
| `@supports selector()` | 83 | 69 | 14.1 | 回退机制本身，比 `:has()` 早得多 |
| `@property` | 85 | 128 | 16.4 | 渐进：缺失时焦点卡 hover 的颜色变化是「切」而不是「过渡」 |
| `offset-path` + `offset-distance` | 56 | 72 | 16 | 渐进：动态背景的椭圆第二轨道卫星点与弧线亮迹用它；整段包在 `@supports (offset-path: ellipse(1px 1px at 50% 50%))` 内，缺失时只少这两项，弧线 / 圆轨 / 其余层照常 |
| `animation-timeline` | 115 | 159 | 26 | 渐进：已在 `@supports` 内，缺失时顶栏底边刻度不点亮（无阅读进度） |
| View Transitions | 109 | 144 | 18 | 渐进：仅现代风明暗主题切换使用（`theme.rs`，从触发点圆形揭示）；不支持时同步直接切换。调谐台跳转曾用，因拍快照冻结数秒已改回普通换页（实测 4038 ms → 25–39 ms，见 `interaction.md` 硬约束 1） |

**合起来的下限：Chrome 111 / Firefox 113 / Safari 16.4。** 低于它的浏览器没有支持承诺。
`:has()` 会把 Firefox 的下限从 113 抬到 121，这是**刻意避开的** —— 所以有下面的规矩。

**`:has()` 的三种合法用法**（`check-structure` 的「`:has()` 降级声明」要求每一行都写 `/* has-ok: 理由 */`）：

1. **版式 / 状态判定一律不用**。做题页（练习 / 考试 / 对战 / 每日挑战）收起 dock、换底部留白这类「丢了就坏」的，由 Rust 在 `<body>` 上写
   `data-page-mode`（`kit_modern/page_mode.rs`，取值 `practice` / `exam` / `quiz`），CSS 用普通属性选择器；输入框的图标内边距同理（`data-adorn-left/right`）。
   页面自己知道自己的形态，没必要让浏览器去反查子树 —— 这也省掉 `body:has()` 在每次 DOM 变化时的样式失效开销。
2. **焦点环**：必须加 `@supports not selector(:has(*))` 回退到 `:focus-within`，否则键盘用户在老浏览器上看不到焦点
   （`.md-opt`、`.md-card-link` 是范例）。
3. **纯装饰**：缺失只是少一点视觉提示（禁用行不变淡、非法字段的标签不转红、地图标记不悬停提亮），
   在行尾写明缺失后果即可。控件本身的状态（禁用、`aria-invalid`、红色描边）不能依赖它。

## 7. 门禁与自检

```bash
cargo make check-ui        # 界面规范（「应为 0」的机械条目，条数以工具输出为准）
cargo make check-structure # 结构守卫（含下面的现代风相关项，项数以工具输出为准）
cargo make check-i18n      # 文案词典
cd e2e && npx playwright test tests/modern_ui.spec.ts tests/modern_a11y.spec.ts
```

`check-structure` 里与现代风直接相关的几条：

| 检查 | 判据 |
|---|---|
| 双设计系统隔离 | `kit_modern/` 与 `style/modern/` 里不出现 `pxl-` |
| 反向隔离 | 只在像素风渲染的文件里不出现 `md-*` |
| 现代风样式门禁 | 指向像素风 DOM 的选择器必须带 `html[data-ui-style="modern"]` |
| 层外样式门禁 | 层外规则必须带 `md-` 或 `data-ui-style` |
| `!important` 标注 | 每一条都要同行写 `/* important-ok: 理由 */` |
| `:has()` 降级声明 | 每处 `:has()` 同行写 `/* has-ok: 理由 */`（`@supports selector(:has(*))` 特性检测不算在用） |
| 状态色字面值 | 红 / 琥珀色相（含橙）的十六进制只能写在 `tokens.css`；品牌渐变等例外同行写 `/* color-ok: 理由 */` |
| 退场时长走 token | 退场动画（关键帧名 `*-out` / `*-out-only`、非无限循环）的时长必须是 `var(--…)`，不能写 `180ms`；路由过渡之类不走延迟卸载的同行写 `/* dur-ok: 理由 */`。两套皮肤的 CSS 都扫 |
| 延迟卸载只有一份 | `crates/app/src` 里只有 `presence.rs` 能定义 `*EXIT_MS` 常量 |
| 视口断点 | 只能取 360 / 480 / 640 / 720 / 768 / 900 / 1024（识别小数、`em` / `rem`、范围语法） |
| 类名索引 | `style/modern/` 下全部 CSS 声明的 `md-*` 与 `docs/ui/modern-classes.md` **精确双向**一致 |
| 弹层三件套 | 带 `data-modal-root` 的面板必须装齐焦点 / 滚动锁 / Esc |
| 文档内链 | 相对链接与 `docs/xxx.md §N` 小节引用都要真实存在 |

改完界面后的人工判据：

```
同页可见输入框高度 == 下拉高度 == 40
按钮高度档 ≤ 4 种（h-auto 的文本型按钮不计）
整页（含 Portal 出来的表面）里 .pxl-* 计数 == 0（没有例外：404 页与气泡都已按风格分叉）
<1024 页头右栏监看 / 图例卡与页头同宽；固定 viewBox 示意 SVG 的 viewBox 宽度随容器变化且渲染高度 ≤ 原紧凑上限
```

`tests/dual_isolation.spec.ts` 会替你守住这条：**现代风里 `pxl-*` 必须为空、像素风里 `md-*` 必须为空**
（8 条代表路由 × 打开态表面，各自要等到面板真的出现再扫）。全量版：

```bash
node e2e/audit/dual_sweep.mjs modern && node e2e/audit/dual_sweep.mjs pixel
```

两条扫描覆盖 181 条路由（registry 180 + 404）与交互表面（现代风 9 个、像素风 8 个：调谐台是现代风专有），两侧都应为 0。脚本路径与 cwd 无关，
站点地址取 `E2E_BASE_URL`（默认 `http://127.0.0.1:3030`）；有任何串风格 / 报错 / 表面没打开都以非 0 退出。

---

## 8. 反例清单

1. **同一类定义两遍**（`.md-field` 曾出现 4px 与 5px 两份，后者静默生效）。
2. **同名组件两套实现各写一套类**（`.md-toggle` 与 `.md-switch` 并存过 → 已合并）。
3. **层外规则会盖掉层内新规则**：现代风样式若被覆盖，先看 `style/modern/legacy-utilities.css` 有没有同名规则（它是层外的）。
4. **`size-6` 之类的工具类会压过层内规则**：需要精确尺寸时写层外规则或专用类。
5. **在 `@keyframes` 附近用 `[^}]*` 正则删 CSS** 会切坏块结构，Tailwind 直接报 `Missing opening {`。
6. **静态审计只能证明「默认路径不渲染」**：`search_dialog` 只在按 `/` 时出现，
   删桥接前要么补交互态扫描，要么先给组件加分叉。
7. **按深色底调的浅色粉彩直接写进组件**（`#ff7a7a` / `#ffcf6b` / `#8fb4ff`）：深色好看，浅色下对比度 1.2–2.5:1，
   而 axe 扫不到 —— 只有答错 / 告急 / 解锁才会出现。走 §2.1 的状态色 token。
8. **深色墨水字压在会变深的实心面上**：`.md-quiz-key` 曾写死 `#0b1220`，浅色下蓝底（`#2540ff`）上只有 2.9:1、
   绿底（`#00734f`）上 3.2:1。实心面上的字用它自己的 `-fg` token（`--md-blue-fg` / `--md-green-fg`），随明暗一起换。
9. **新类名与既有类共名**：按压反馈的 `md-ring` 与首页旧的 `.md-ring`（132px 圆环）撞名，按下选项行的 560ms 内整行缩成一个圆，
   `click` 被丢掉。临时挂在元素上的行为类名要全局唯一，加之前 `grep` 一遍。
10. **给可点元素铺覆盖层，会让里面的子元素变得「点不到」**：单选题行里 label 的 `::before` 铺满整行后，
   Playwright 的 `locator.click()` 点行内 `strong` 会因命中的是 label 而一直重试到超时（用户的真实点击不受影响，
   落在 label 上同样选中）。现代风下点选项一律点整行 `.md-opt`；`fixtures.option()` 点的是视觉隐藏的控件本身，在现代风下用不了。
   另外：量点击坐标要放在**所有会引起重排的前置操作之后**，否则坐标过期，点击落到别处，看起来像「功能偶发丢点击」。
11. **同一个控件写两份实现**：`Select` 与 `NativeSelect`（现 `SimpleSelect`）曾各写一套开合 / 触发器 / 箭头 / 面板，
   只共享了类名。结果一份键盘完全不可用、另一份 Tab 离开后全屏遮罩残留，箭头一个渐变一个瞬切，选中行一个多一枚对勾。
   同一个控件有两种**接口形态**（组合式 / 数据式）时，让一个做引擎、另一个做封装，行为只写一遍。
12. **组件体里 `provide_context` 会被并排的兄弟覆盖**：Leptos 的组件不开上下文作用域。凡是"根 + 子项"形态、
   子项在**打开 / 展开之后才构建**的组件（下拉、手风琴、菜单），根必须用 `leptos::context::Provider` 包住子节点。
   症状很隐蔽：只有同一页并排有两个以上才出，且是"选项读到了别人的值"。
13. **退场写成 `transition`**：入场动画与 `data-state` 在同一次样式变更里被移除，浏览器不会从动画值起过渡，
   退场根本没播 —— 像素风的面板在关闭后第一帧就是透明的，现代风的 `ui::Dialog` 则干脆没有 `[data-state="closed"]` 规则。
   退场一律写 `animation`，并用逐帧采样验证（`e2e/tests/ui_motion.spec.ts`），不要只看「最终消失了」。
14. **同一件事的时长写在 Rust 常量里**：卸载延迟曾在六个文件里各写一份（200 / 200 / 240 / 180 / 180 / 180），
   注释都写着「要和 CSS 同步」，没有任何东西保证。让 Rust 读 CSS 的 token（`presence::exit_ms`），两边不可能再各说各话。
15. **退场中的遮罩还在吞点击**：元素在 DOM 里留到动画结束，期间全屏遮罩照样接收指针事件。关闭态一律 `pointer-events: none`。
16. **给变体写悬停规则时漏掉 `:not(:disabled)`**：`.md-btn-accent:hover` 曾没排除禁用，禁用的主按钮悬停会扫光、上抬、投影加深，
   看起来可点、点了没反应。每个变体各写各的悬停，就要各自排除；测试要**遍历全部变体**，只取第一个会恰好取到写对了的那个。
17. **两个不同的组件共用一个类名**：首页入口列表的一行与 `kit::link_class()` 的行内文字链接曾都叫 `.md-link`，
   于是全站 36 个行内链接被一并撑成 `flex` + 36px 高 + `margin-inline: -8px` 的「列表行」（`/radio-law` 一页 22 个）。
   症状不在出问题的组件上，而在**别人**身上：`i18n_layout` 的现代风档把它报成「文本裁剪」才发现。
   当时把列表行改名为 `.md-link-row`（首页改版后该组件已删除）；行内链接的 `.md-link` 只管颜色 / 悬停 / 焦点环，**不碰盒模型**。
   新增类名前先 `grep` 一遍，改名后用 `docs/ui/modern-classes.md` 对账。
18. **覆盖规则要对着原规则的完整选择器算优先级**：原规则是 `html[data-ui-style="modern"] .motion-page`（0,2,1），
   只写 `.motion-page:has(…)`（0,2,0）压不住它，动画照旧生效。凡是「关掉某个动画 / 位移」的覆盖，改完要**量**：
   连续采样目标元素的 `getBoundingClientRect().top`，首屏 `max - min` 应为 0（练习 / 考试页曾叠着多层入场位移：
   路由入场、整页入场、题卡换题上浮、像素的 `animate-in`，表现为首屏「跳一下」）。
19. **窄屏上同一屏不要有两个吸顶横条**：搜索条与分类条各自吸顶，加起来吃掉 100px 以上，下面那条还会被上面的遮住，
   视觉上就是「只剩一个搜索框，菜单不见了」。现行做法是 ≥900 搜索条吸顶；窄屏**一律不留吸顶横条**，
   搜索条随页滚走（`interaction.css` 的 `@media (min-width: 900px)` 分支只给桌面吸顶）。
   窄屏上侧栏消失后必须有等价的页内导航入口 —— **题库 / 工具**共用同一个 `ModernMenuDrawer`，不要一页一个花样；
   也不要退回「一行横滚胶囊」去塞几十项（工具目录 46 项划不到头）。**术语表例外**：9 类横滑 Chip 是设计板约定
   （常驻可见、与桌面索引同一份计数），见 §3 与 `s9-glossary-page-redesign.md`，不要为此再加抽屉。
20. **带 `transform` 的元素会成为绝对定位后代的包含块**：闯关地图的记号圆点曾放在会 `hover:translateX(3px)` 的卡片**内部**，
   鼠标一上去圆点就以卡片为基准重新定位，跳到文字上。记号现在是卡片的**兄弟**节点（`pages/quest_map/stage_node.rs`）；卡片的 hover 后来也改成只换描边与底色、不再位移，但兄弟结构保留，以后给卡片加任何 transform 都不会再把记号带走。
   判据：hover 前后量几个相关元素的 `getBoundingClientRect().left`；若只有绝对定位的那个变了，就是这类问题。
   （§3 曾把 `.md-page` 的 `container-type` 也算作同一机制；2026-11-10 实测 Chromium / WebKit 下它**不**改变 `fixed` 后代的包含块，见 §3。`transform` 这一条仍成立。）
21. **弹层面板上无条件 `stop_propagation` 会让面板里的链接整页刷新**：路由的全局 click 拦截挂在 `window` 的冒泡阶段，
   面板为了「点面板内不关闭」把冒泡截断，里面的 `<a href>` 就到不了拦截层，浏览器走默认导航（用户会看到一次启动遮罩）。
   「点外面关闭」一律走 `kit_modern::backdrop::Backdrop`（只认按下与抬起都落在遮罩本身的点击），不在面板上拦冒泡。
   有条件的拦截不在此列：`popover::swallow` 用于弹层里没有链接的选项行与遮罩（防止 `<label>` 把点击转发回触发器）。
   判据（`modern_ui.spec.ts`）：跳转前在 `window` 上写标记，跳转后标记仍在、面板已移除、URL 已变，三者同时成立才算 SPA 导航。
22. **整块比视口还高的容器不要登记进入场观察器**：`reveal_modern_page`（`motion.rs`）的阈值是「自身 8% 可见」，
   一个比视口还高的页面容器永远达不到 —— 登记了就等于把它永久藏起来（工具页曾整页空白）。现在按 `高度 ≤ 视口 × 0.92` 过滤，
   它的子块（`.md-panel`）各自登记。新增入场目标时先想它会不会比一屏还高。
23. **在共享类上挂装饰**：`.md-h2` 同时用于页面区块标题和弹层 / 面板里的小标题。曾给它加过橙色方块，结果「答案解析」「我的设置」
   这类小标题全被顶上一个巨块；页头上的方块与「一把尺」也已移除（页头现在是紧凑版式）。同理 `.md-badge` 也被 `ui::badge_skin` 复用，
   橙色只限定在 `.md-hero-copy > .md-badge`，不整体改色。
24. **像素风的全局默认会渗进现代页面，而 `legacy-utilities.css` 不是过渡桥**：像素风把所有 Tailwind `transition-*` 的默认缓动设成
   `steps(4, end)`（`--default-transition-timing-function`），不改回来，未迁移页里每个 `transition-colors` 都是四帧跳变。
   `legacy-utilities.css` 在 `html[data-ui-style="modern"]` 上把默认缓动与时长改回 `--md-ease` / `--md-dur`。**这个文件是现代风的 token 层，
   不要当遗留清理**：`body` 的字体兜底（没有它，`main` 之外的挂件与 Portal 表面会回落成点阵字）、默认缓动、像素语义色
   （`--primary` / `--card` …）的现代对应，只要像素 CSS 还挂在 `<html>` 上就得在。页面里约 900 处、散在 300 多个文件里的共享语义工具类
   （`font-mono` / `bg-inset` / `text-primary` / `text-hp-text` / `bg-card` …）也不要改写成 `md-*`：量化后是代码变多、样式不变；要减少规则，走变量层。
25. **改变量层之前，先确认工具类读的是哪个变量**：语义色（`--card` / `--primary` / `--color-hp-text` …）可以在 `legacy-utilities.css`
   的变量层一次重映射，不必逐类覆盖；选择器挂在 `html[data-ui-style="modern"][data-scheme] body`（0,2,2），才能稳定压过非经典配色方案的
   `html[data-scheme="x"].dark`（0,2,1），不依赖文件引入顺序。**字体不行**：像素风的 `.font-sans` / `.font-mono` 读的是
   `--font-pixel-body` / `--font-pixel-mono`，不是 `--font-sans` / `--font-mono`，全仓没有任何规则读后者（像素风在 `@theme inline` 里声明了它们，Tailwind 生成工具类时就把值换了进去）。
   `legacy-utilities.css` 里曾有两行重映射这两个变量的声明，实测它们不起作用：只停用逐类覆盖、保留那两行，
   `/tools` 上的 `.font-mono` 立刻回到 Fusion Pixel Mono；删掉它们后 25 个页面变体、7126 个有字元素的计算字体栈与删之前逐一相同。
   字体必须逐类覆盖 `.font-sans` / `.font-mono`；另外裸 `code` / `pre` / `samp` 读的是 `--default-mono-font-family`
   （像素风指向 `--font-pixel-mono`），那是元素级规则、不是工具类，`legacy-utilities.css` 还要按元素钉成
   `var(--md-font-mono)`，`<html>` 自身也一并覆盖成 `var(--md-font)` —— 否则逐元素读计算字体仍会看到 Fusion Pixel。
26. **`mx-auto` 的 flex 子项不再拉伸**：auto 外边距会吃掉 flex 子项的剩余空间，子项于是按 max-content 排，内容宽时顶出版心
   （`/qsl-labels` 在 390px 宽曾溢出 12px）。现代页头已经提供版心与内距，像素页头自带的 `mx-auto max-w-5xl px-4` 放在里面是重复的，
   `kit.css` 的 `.md-page-head > [class~="mx-auto"]` 把它归零 —— 写在 `@layer` 之外，因为 `px-4` / `max-w-5xl` 是工具类，层内压不住。
27. **同一个闭包服务两套皮肤时，在闭包里面分叉，别在外面补一层**：两套皮肤若共用一段 body 闭包，类名必须在闭包内按皮肤选；
   外层再包一个现代容器，去不掉内层写死的像素类（`border-t border-dashed`、`border px-2`），两套描边会叠成双层边或虚线盒；
   反过来在共用 body 里写死 `md-mono` 之类的现代类名，像素风里会命中它的规则。
   （旧术语表 `term_card` 曾是反面教材；现代风已拆到 `pages/glossary/modern/entry.rs`，像素卡不再含现代分支。）
28. **挂载后才算出来的状态，组件 prop 要用 `Signal<bool>`**：`bool` 只在构造时取一次值。成就的解锁状态是页面加载后才算出的，
   `ModernEmblem` 的 `locked` 是 `Signal<bool>`、调用方传 `Signal::derive(…)`；第一版写成 `bool`，21 枚徽章永远停在锁形。
29. **直接子 `<section>` 会被自动编号**：`#route-content .md-page > section:not(.md-closing)` 用 CSS 计数器给每个直接子 `<section>` 画「01 / 02」
   章节头与上沿刻度，按标签匹配、不管语义。非章节块（进度条、提示条）不要写成 `.md-page` 的直接子 `<section>`，用 `<div class="md-panel">`
   （成就页的进度条曾因此被渲染成「01」）。
30. **改了组件的类名或皮肤分支后，查一遍还挂在旧类名上的状态选择器**：`Pagination` 的页码按钮早已换成 `md-page-btn`，「当前页高亮」却还挂在
   `.pxl-btn[aria-current="page"]` 上 —— 现代风下当前页没有任何标识，没有报错，也没有门禁变红。现在当前页由 `data-current` 驱动
   （`ui/pagination.rs` + `kit.css`）。改名后 `rg` 一遍这个组件上的 `[aria-*]` / `[data-*]` 状态选择器。
31. **`view!` 属性值里含 `<` / `>` 要加花括号**：写 `disabled={current >= total}`，不要写 `disabled=current >= total`。没加花括号时 `>` 会被当成
   标签结束，后半截被渲染成文本（翻页按钮里曾出现一行 Rust 源码），编译不报错。
32. **跨 Kit 共用的 context 别直接 provide 裸 `RwSignal<bool>`**：`expect_context` 是按**类型**查找的。现代风顶栏曾 provide 过自己的
   `RwSignal<bool>`（设置面板的开关），与站内搜索的开关同类型 —— 切换风格后，像素风顶栏拿到的是前者留下的、已随组件销毁的信号，
   点搜索按钮时 `set(true)` 写在死信号上，弹层永远不出现。现在站内搜索的状态是独立的 newtype（`components/search_dialog.rs` 的 `SearchOpen`），
   设置面板的开关不再走 context（`ModernMenu` 显式接收 `settings_open` prop）。约定：`provide_context` 只留给真正跨层的状态，且要有自己的类型；
   父子之间直接用 prop。判据（`global_search.spec.ts`「切换界面风格后顶栏入口仍可用」）：像素 → 现代 → 像素，每一步都点顶栏按钮，而不是按 `/`。
33. **同名规则不限定祖先会泄漏到全站**：hero kicker 的 `.md-badge` 把 `text-transform: uppercase` + 0.16em 字距
   漏给了每一个徽标（统计页的「20m」被渲染成「20M」）。加类名前先问「它要不要限定祖先」（修法是收进 `.md-hero-copy .md-badge`）。
34. **为了「暗示可以滚」而加的装饰，如果落在某个控件正下方，就会被读成那个控件的样式**：目录面板顶部那条 14px 渐隐
   正好贴在搜索框下面，看起来就是「搜索框自带一个阴影」，一个说不清来路的装饰。撤掉后靠**内容在边缘被切断**
   （列表在底栏上方露出半行）+ 滚动条提示。
35. **换外壳时先 `rg` 一遍这个 id 所在的标签**：`section#backup` 是三份 e2e 的定位契约（`backup.spec.ts` /
   `account_sync.spec.ts` 用 `section#backup input[type=file]`），把它改成 `<div>` 会让四条同步用例超时。
   组件层换了皮、外层标签却不该动 —— 先查谁在按标签定位。
36. **按路径读样式 / 数据的测试，移动文件时要连带检查**：`kit_modern/monster_art.rs` 的单测用
   `include_str!("…/kit.css")` 读盘找配色块，`kit.css` 拆成「入口 + 分片」后入口文件里没有规则，该测试**静默变红**
   （86 条里挂 1 条，没人会去找）。已改成运行时读「入口 + 整个 `kit/` 目录」。
37. **「换个入口也能进来」不算补全**：调谐台曾加过一颗「跳转页面」的 chip，后来整段撤掉 —— 目录面板自带的搜索框
   已经能按页名 / 路由 / 译文过滤整份目录，再放一颗是把同一件事做两遍，还多一层弹层切换。
   新增入口前先问「现有入口能不能到」：能到就去补现有入口的可发现性，不要在旁边并排放第二个。
38. **窄屏页头 / 页内示意图靠等比放大或横向拉伸**：`width: 100%; height: auto` 会让整张卡片跟着变高；`preserveAspectRatio="none"`
   或写死 `viewBox` 再改 CSS 宽高比会把圆拉成椭圆、字压扁。两者都曾被试过（过境窗 / 接收屏 / LRPT / WEFAX / APT / 天空盘），
   最终口径是按容器宽度重绘 `viewBox` 并保持高度上限；右栏卡片同时保留 320px 限宽 / `max-width` 居中会让同排页面参差不齐。
   固定高度的页头监看小图（采样迹线 / 载波波形 / 星座 / 双通道 / I/Q）同样不许只让盒子被拉宽、图形靠 `meet` 缩在中间：
   按原紧凑高度锁高、横向重绘（`*_monitor_geometry` + `use_svg_width`）。
   卡片内 / 容器内的页内示意小图（特殊传播路径剖面、滤波器响应、接收链迹线、FM 效应、AFSK / G3RUH 波形、统计卡火花线、
   瀑布频谱、传播路径、窗口形状、公式图、协议框等）同理：删掉 `preserveAspectRatio="none"`，按元素实际宽高比换算 `viewBox`
   宽度（`*_geometry` / `fit_svg_geometry` + `use_svg_size` + `box_view_width`），月牙 / 卫星 / 圆点 / 条形等正形图元保持
   原尺寸与比例；图标 / 符号 / 插图（SDR 节点图、APRS 用途图、Packet 应用图、LoRa 身份图、电子 / 测向 / 实验室图标、天线简图）
   与地图不横向重绘，按 `viewBox` 比例锁盒居中（`max-width` 或 `width: auto` + `height: auto`；地图 `meet` 等比留白）。
   规则、落点与已落地清单见 §3「页头右栏与窄屏示意」，不要再另发明一套缩放。

39. **不要用脚注抵消面板底距**：给 `flush` 加底距再按类名负抵消，会让术语表和摩尔斯多留一层，还会把月面反射的下一段向上拉。改用 §4.3 的默认正文或真正贴边的内容，验证无脚注和连续脚注两种情况。
40. **普通内容面板照抄设计板 `flush: true` + 页面自给内距**：设计板普通面板常写 `flush: true`，页面再把左右 12–16px 与底距写在容器上；产品照抄成 `ModernPanel flush=true` + 容器 padding，看似 1:1，实际让 `--md-panel-pad`（14px）的统一规则失效，普通面板的内距变成每页一套（`<640` 收 12、底距 22px）。普通内容一律不写 `flush=true`，直接用默认正文 14px，页面内部只留块间上 / 下间距；`flush=true` 只留给全宽列表 / 表格 / 分隔线 / 画布（§4.3 仪器面板的边距）。2026-12-29 统一 `/receiver`、`/transceiver`、`/power`、`/power-supply` 时即按此修复。
41. **Grid / Flex 轨道间分隔线用子项 `border` 凑线**：并排读数格、季度列、矩阵单元、2 × 2 卡面用 `border-left/right/top` 加 `:first-child` / `:nth-child` 补丁凑分隔线，每个断点都要补一套清零规则，跨列时还会穿线。改用容器 `column-gap` / `row-gap` + `column-rule` / `row-rule`（§4.6），并用 `@supports not (row-rule: …)` 恢复旧边线做降级。
---

## 附录：相关文件

| 文件 | 内容 |
|---|---|
| [`docs/ui/pixel.md`](./pixel.md) | 像素风规范 |
| [`docs/ui/modern-classes.md`](./modern-classes.md) | `md-*` 类名索引（手工维护，门禁精确双向校验） |
| [`docs/ui/decisions.md`](./decisions.md) | 设计取舍（为什么两套独立 Kit）；规范冲突时以本文件为准 |
| `crates/app/src/ui/README.md` | 组件 API 清单（「有什么」） |
| `crates/app/style/modern/kit.css` | 现代风样式**入口**：只放约定（视觉语言 / 断点刻度）与 `@import`，不写规则 |
| `crates/app/style/modern/kit/` | 现代风规则本体，11 个分域文件（见下「样式文件怎么排」） |

### 样式文件怎么排（`kit/` 的 11 个分片）

原来是一个 9900 行的 `kit.css`（约 294 KB / 553 个类），2026-11 按**连续切片**拆成 11 个分片文件：

| 文件 | 内容 |
|---|---|
| `01-base.css` | 外壳 / 滚动条 / 按钮 / 输入 / 卡片 / 标题 / 图标底座 |
| `02-question.css` | 题卡与练习·考试：题面、选项、操作栏、解析与设置弹层 |
| `03-atmosphere.css` | 签名视觉与站点氛围：极光、频谱、VFO 刻度盘、弹层退场 |
| `04-overlay.css` | 调谐台面板、Portal 字体兜底、原生新能力（容器查询 / 锚点定位） |
| `05-menu.css` | 全站目录面板（「更多」） |
| `06-polish.css` | 首屏节奏、卡片层级、移动端信息条与判分反馈 |
| `07-bridge.css` | 像素工具类 → 现代 token 的桥接（只写 `html[data-ui-style="modern"]` 门禁的层外规则） |
| `08-motion.css` | 动效层、路由切换、版心与版面骨架 |
| `09-page-head.css` | 现代页头（`ModernPageHead`）与首屏模块 |
| `10-narrow.css` | 窄屏控件收敛（≤640 字号 / 粗指针命中区）、转圈图标 |
| `11-tables.css` | 表格、窄屏题卡密度、小屏首屏 |

**顺序即级联，这是硬约束**：`@layer components` 的同名块按 `@import` 顺序拼接，同层同优先级的规则靠「谁写在后面」决胜负。所以：

- 拆分只做**连续切片 + 末尾追加**：先按行序切出各分片，新规则追加到对应分片末尾、不插进切片中间。
  拼接结果**不是**原文件的逐字节复刻（每个分片有自己的文件头，尾部还带新增规则），
  但同层同名规则的**源顺序**必须与原文件一致（复核：单文件版与分片版各构建一次，导出整份 CSSOM 逐行比对；这类页面本身有入场与懒挂载抖动，截图对比不可靠）；
- **不要按主题重排文件**，也不要随意调换 `@import` 顺序 —— 这类回归截图看不出来，只表现为「某处间距 / 颜色莫名变了」；
- 新增样式追加到对应主题文件的**末尾**；跨主题的新组件另起文件并追加到 `@import` 列表**末尾**。
- 分片文件与 `@import` 列表由 `check-structure` 的「现代风 kit 分片导入」守卫**双向**校验：
  目录里多一个文件（忘了 `@import`，样式不会进产物）或 `@import` 指向不存在的文件都会红。
