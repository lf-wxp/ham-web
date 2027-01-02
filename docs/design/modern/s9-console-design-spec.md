# S9 CONSOLE 设计规范

> **2026-12-14 展示层调整**：移除页面外的「板卡 + 板头（`F.head`）」；页面本身保留站点 header（`F.frame`，
> 桌面视图挂在 `#board` 顶层、横向铺满主区并与版心对齐）并新增站点 footer（`F.pageFoot`），直接铺在画布上。
> 标题 / 路由 / 签名由外壳面包屑承担；`F.head` 保留为空函数兼容旧板。

> **性质**：`s9-console-design.html`（197 张设计板 + 外壳）的**现行开发规范**，供改板、扩展、落地实现与评审时直接对照。
> **事实源**：`docs/design/modern/s9/` 下运行中的模块源码（18 个 CSS + 336 个 JS），由 `s9-console-design.html` 按序装配。
> 本文档是规则的可读表述，不替代源码；冲突时以源码为准并立即回写（§1.3）。模块划分见 `s9-console-design-structure.md`。
> **读者**：改设计板的开发人员、把设计板落成界面代码的开发人员、评审者。
> **初始版本**：2026-11-17。修订方式见 §10.4。
>
> **落地到产品页**：设计板的脚注 / 契约面板 / `STATIC · SIG` 徽标是设计期说明，不照搬进现代风产品页；规则见 [`docs/ui/modern.md`](../../ui/modern.md) §5.3，清理清单见 [`s9-product-copy-cleanup.md`](s9-product-copy-cleanup.md)。

---

## 0. 快速索引

| 我要做什么 | 看哪一节 |
| --- | --- |
| 判断某条规则能不能破例 | §1.2 规范等级、§1.3 冲突裁决 |
| 取颜色 / 圆角 / 字号 / 层级 / 时长 | §3 样式约定 |
| 找一个控件该用哪个工厂 | §4.2 组件分类索引、附录 A |
| 改顶栏「更多」路由目录 | §4.7 |
| 写表单 / 选择器 / 日期时间 | §8.1、§8.2、§7 场景 1–3 |
| 写弹层、退场动画、Toast | §4.4、§6.2、§8.3、§7 场景 5–7 |
| 写动画 | §3.4、§6.1、§8.5、§7 场景 8–9 |
| 加一个页面板 / 一个控件 / 一个状态 | §8.4、§8.6、§10.3 |
| 判断命名是否合规 | §5 命名与结构规则 |
| 无障碍、键盘、对比度、降级 | §6 交互与可访问性 |
| 提交前自检 | §9 验收清单 |
| 落地到产品页时哪些设计板文字不能搬 | [`s9-product-copy-cleanup.md`](s9-product-copy-cleanup.md)（规则见 [`docs/ui/modern.md`](../../ui/modern.md) §5.3） |
| 改了 token / 工厂后要同步什么 | §10.2 改动同步矩阵 |
| 在源码里定位某个约定 | 附录 A 符号索引 |

---

## 1. 适用范围、优先级与效力

### 1.1 适用范围

**【必须】本规范约束**：

- `docs/design/modern/s9/` 下的全部 CSS / JS 模块、页面板（`S9.B.<id>`）、外壳与浮层，以及 `s9-console-design.html` 装配入口。
- 由该文件派生的实现：把设计板落成界面代码时，视觉取值、组件选择、状态语义、动画档位、无障碍契约以本规范为准。

**【必须】本规范不约束**：

- 产品代码 `crates/app/`、`style/modern/`、`kit_modern/`、`components/` 的现行写法 —— 那些以 [`docs/README.md`](../../README.md) 索引下的 `docs/ui/*.md`、`docs/engineering/*.md` 为准（例如 `AGENTS.md` 的硬规则、`docs/ui/motion.md §五` 的弹层口径）。两套适用范围不同，不要互相套用取值；但**设计板与真实产品页的 UI / 交互变更必须双向同步**（§10.2）。
- `s9-console-ui-prompts.md` 的生图提示词内容 —— 它是面向图像模型的**设计提案**，每条提示词自包含，见 §1.4。
- 打印输出的分页与纸张参数（`@media print` 的自有规则）。

### 1.2 规范等级

| 等级 | 含义 | 破例条件 |
| --- | --- | --- |
| **【必须】** | 违反即视为回归：源码扫描、语法检查或 Playwright 回归会失败，或产生已修复过的视觉 / 交互缺陷 | 无。确需改变规则时先改 §10 的单一来源并同步文档，**不是**在页面里开特例 |
| **【推荐】** | 默认遵守；允许局部例外，但必须在代码注释写明「为什么」，且不得引入第二套实现 | 有明确理由 + 同行注释 |
| **【可选】** | 建议做法，不影响验收 | — |

### 1.3 冲突裁决顺序

当两份材料说法不一致，**从上到下取第一个**：

1. `docs/design/modern/s9/` **运行中的模块源码**（CSS token 实际值、`F.*` 实现、`S9.*` 运行时契约），装配顺序由 `s9-console-design.html` 的 `<link>` / `<script src>` 决定。
2. 本文档 `s9-console-design-spec.md`（现行规则的完整表述）。
3. 设计板内可视化摘要：`kitall` 板「09 统一化契约」表、`components` 板「交互状态 × 过渡口径」表、`kitbase` 等板的说明文字。它们是**速查指针**，不复制规则全文。
4. `s9-console-ui-prompts.md`（仅表达视觉意图）。
5. 产品代码规范 `docs/ui/*.md`（另一适用范围，正常情况不冲突）。

**【必须】** 特别提示：`s9-console-ui-prompts.md §2` 的浅色色值（暖白 `#FFFEFB`、高饱和橙 `#FF4D1F`）、字体清单（Bricolage / Geist）、「七段屏非激活段 12% 亮度」等是**提案阶段的取值，已被现行源码取代**，不得作为开发取值依据。现行值见 §3.1、§3.2、§4.3。

### 1.4 与既有文档的关系

| 文件 | 职责 | 关系 |
| --- | --- | --- |
| `s9-console-design.html` + `s9/` | 可运行的装配入口与模块源码（事实源，数量见文首） | 本规范描述它 |
| `s9-console-design-spec.md` | 现行开发规范（本文件） | 唯一完整规则表述 |
| `s9-console-ui-prompts.md` | 生图提示词交付稿 | 只表达视觉意图；取值已过期，见 §1.3 |
| `docs/README.md` + `docs/ui/*.md` | 产品代码现行规范 | 另一适用范围，见 §1.1 |
| `AGENTS.md` | 仓库级硬规则入口 | 覆盖产品代码与设计板；含设计板 ↔ 产品页 UI / 交互双向同步约束 |

三份设计稿都在 `docs/design/`，与产品代码的现行规范分开归类，理由见 §10.5。

---

## 2. 设计原则

八条原则，每条都对应一处可 grep 的落地锚点。新增代码若与原则冲突，先改原则的实现，不要在页面里绕开。

| # | 原则 | 结论 | 落地锚点 |
| --- | --- | --- | --- |
| P1 | **双主题同构** | 两套主题共用同一组 token 名与语义角色，**只换值不换角色**；亮色不用纯白，按 `页面底 → 卡面 → 内凹层 → 仪器屏` 明度递进，统一冷灰色温 | `:root` / `html[data-theme='light']` |
| P2 | **单一来源** | 一个事实只在一处写全：时长、层级、遮罩、阴影、色阶、状态词表、控件工厂、卸载延迟各只有一份定义 | §10.1 |
| P3 | **控件只有一套来源** | 所有交互控件由 `F.*` 工厂生成；页面不写原生 `<input>/<select>/<textarea>`，不新增本地类名工厂 | `const F = S9.frag` |
| P4 | **动画只跑合成层** | 循环动画只改 `transform` / `opacity`，不写 `height` / `left` / `width`；多元素循环用负相位，一开就是完整流动 | §3.4、§6.1 |
| P5 | **视觉层级只留一层线** | 容器只有一层 `border`，层次靠底色与柔和内凹表达；不叠 inset 1px 线、不给屏幕再描一圈 | §7 场景 11 |
| P6 | **语义化图标** | 图标取 `ICON_PATHS` + `F.icon*`，统一 `--ico 20px` / 1.8px 描边 / 24 网格，`aria-hidden="true"`；不用字符型箭头冒充控件图标 | `ICON_PATHS` |
| P7 | **状态用小写 slug** | DOM `data-*` 状态值一律小写；显示文案可沿用大写仪器字，转换只在 `S9.stateToken` | §5.2 |
| P8 | **无障碍三通道** | 状态差异同时体现在视觉 + 文字 + ARIA；颜色不单独承载语义；错误态只认 `aria-invalid` | §6 |

---

## 3. 样式约定

### 3.1 双主题角色表

**【必须】** 组件只引用 token，不写死色值；新增颜色先在 `:root` 定义并在亮色块给覆盖值。

| 角色 | token | 暗色 | 亮色 | 用途 |
| --- | --- | --- | --- | --- |
| 页面底 | `--bg` | `#04050a` | `#e8ecf3` | 页面根底，亮色非纯白 |
| 卡面 | `--surface` | `#0b0d13` | `#f7f9fc` | 面板 / 卡片 / 浮层 |
| 内凹层 | `--surface-2` | `#12151e` | `#edf1f7` | 输入框底、内凹面板 |
| 深层 | `--surface-3` | `#1a1f2b` | `#dfe6f0` | 悬浮层、滑块游标 |
| 毛玻璃底座 | `--glass-chrome-bg` / `--glass-panel-bg`（+ `--glass-*-filter`） | 由 `--surface` 派生：外壳 92% / 浮层 96% | 同左（跟随 `--surface`） | 只用于浮在内容之上的表面：外壳（`.s9-frame` / `.s9-mobile-dock`）与浮层（`.s9-palette` / `.s9-drawer` / `.s9-modal` / `.s9-pk-panel` / `.s9-toast` / `.s9-tip-bubble` / `.s9-dlg` / `.s9-ctx` / `.s9-slider-bubble`）；内容面板 / 卡片 / 表格保持不透明。滤镜为 `blur(14px) saturate(1.4)` / `blur(18px) saturate(1.4)`；不支持 `backdrop-filter` 或 `prefers-reduced-transparency: reduce` 时由 `tokens.css` 末尾统一退回不透明 `--surface` + `none` |
| 正文 | `--fg` | `#f2f4fa` | `#141922` | 主文字 |
| 次要文字 | `--muted` | `#8a92a6` | `#5b6573` | 标签、注释、刻度 |
| 行动色（底） | `--accent` | `#ff6a3d` | `#c2410c` | 唯一实心 CTA、选中边框、峰值 |
| 行动色（文字） | `--accent-ink` | `#ff8a63` | `#9a3412` | 链接、只读值、目录选中 |
| 行动色上文字 | `--on-accent` | `#100604` | `#fff` | 实心按钮 / FAB 图标，按底明度反转 |
| 焦点 / 选中蓝 | `--blue` | `#6f8cff` | `#2f5bd8` | 焦点环、选中态 |
| 分隔线 | `--line` | `#222839` | `#d5dce7` | 低对比层级线 |
| 控件边界 | `--line-strong` | `#3a4460` | `#bcc7d6` | 输入 / 按钮边框 |
| 洗底 | `--wash` / `--blue-wash` | 橙 / 蓝 8% | 橙 6% / 蓝 7% | 选中底、内凹提示 |
| 成功 / 告警 / 金 | `--green` `--red` `--gold` | `#35e39f` `#ff5d5d` `#ffcf6b` | `#0f7a5a` `#c0362c` `#a8760a` | 同色相、亮色压明度 |
| 仪器屏 | `--screen-bg` `--screen-shadow` | `#020306` + 内凹微光 | `#e7edf7` + 柔和内阴影 | 示波屏 / 七段屏，不写死暗色 |
| 数据柱 | `--bar-top` `--bar-bottom` `--bar-edge` `--bar-hit-glow` | 亮蓝渐层 | 降饱和蓝灰 `#93a9d0` 系 | 频谱柱 / 图表柱 |
| 光晕 | `--glow` `--glow-blue` | 8px 橙 / 蓝 | **归零** | 暗色描边微光；亮色不发辉光 |

**【必须】** 一屏只有一个实心行动色；次操作用透明底 + `--line-strong` 边框，不叠底色。

### 3.2 几何、字体与图标

| 项 | 取值 | 规则 |
| --- | --- | --- |
| 圆角 | `--r1:4px` `--r2:6px` `--r3:8px` `--r4:10px` `--r5:14px` | 弹层面板四角 `--r3`；卡片 / 面板 `--r4`~`--r5`；不写裸 `px` 圆角 |
| 版心 | `--page-max: 1200px` | 页面宽度只有一个来源，页面内不写 `max-w-*` / 自造居中容器 |
| 控件高 | `--ctl-h:40px`（输入 / 按钮 / 触发器）、`--ctl-h-sm:30px`（Chip / 工具钮 / 分页）、`.s9-btn--xs` 32px | **高度全局统一**：移动端预览（`data-view='mobile'`）不把按钮 / 输入等控件增高，桌面与移动端同高；触控目标由控件自身尺寸满足 WCAG 2.5.8 的 ≥24px 下限，不靠移动端增高补足 |
| 图标 | `--ico: 20px` | 1.8px 描边 / 24 网格；指示灯 6–8px 属另一类 |
| 正文 | 15px / `line-height: 1.55` | `body` 基线 |
| 字体 | `--font-display` / `--font` / `--font-mono` | 数字、频率、倒计时、呼号一律 `--font-mono` + `tabular-nums` |
| 工程网格 | 24px / `--grid` | 只在 `data-grid='1'` 时出现 |

### 3.3 层级 `--z-*`

**【必须】** 组件不写裸 `z-index` 数字；新增浮层先在 `:root` 取号。

| 分组 | token | 值 | 成员 |
| --- | --- | --- | --- |
| 版式内局部层 | `--z-flow-caption` / `--z-grid` / `--z-board` | 2 / 3 / 4 | 流程标签、网格叠层、板内容 |
| 页面内局部层 | `--z-local-under` / `--z-local-base` / `--z-local-mark` / `--z-local-hud` / `--z-local-tip` | 0 / 1 / 2 / 3 / 6 | 装饰底 < 内容 < 标记 < HUD / 吸顶 < 提示（同一 stacking context 内） |
| 手机预览内 | `--z-fab` / `--z-fab-mask` / `--z-fab-sheet` | 6 / 8 / 9 | FAB、遮罩、抽屉 |
| 局部吸顶 | `--z-local-dock` | 20 | 手机 dock、吸顶 frame（局部 stacking context，不与全局浮层比大小） |
| 全局浮层 | `--z-overlay` / `--z-panel` / `--z-modal` | 20 / 21 / 22 | 遮罩、调谐台 / 抽屉、模态 |
| 展示层 | `--z-demo-dialog` | 40 | 设计板内 Dialog 演示层 |
| 最上层 | `--z-popover` / `--z-toast` | 90 / 100 | Picker 面板（挂 `body`）、Toast |

### 3.4 动画时长与缓动

**【必须】** CSS 不写裸毫秒，JS 不写裸毫秒（见 `S9.motion`）。

| 用途 | token | 值 |
| --- | --- | --- |
| 按压 / 快反馈 / **退场** | `--dur-fast` → `--dur-press` | 120ms |
| 状态换态 / **进场** | `--dur` → `--dur-state` | 180ms |
| 展开 / 折叠 | `--dur-slow` → `--dur-expand` | 320ms |
| 扫描 / 涟漪 | `--dur-scan` | 560ms |
| 实时波形循环 | `--dur-live` | 2400ms |
| 塔台电波（复用 modern UI） | `--dur-ring` | 4200ms，对齐 `md-ring-out` |
| 传播模拟：路径 / 回波 / 环波 / 接收 LED（复用 modern UI） | `--dur-lab-flow` / `--dur-lab-echo` / `--dur-lab-ring` / `--dur-lab-blink` | 2800 / 3600 / 3800 / 1800ms，对齐 `md-lab-flow` / `md-ring-out` / `md-lab-blink` |
| 极光漂移 | `--dur-aurora` | 18000ms，对齐 `md-aurora-drift` |
| 闪烁 | `--dur-blink` | 900ms |
| 骨架扫光 | `--dur-skel` | 1600ms |
| 页面循环：旋转 / 脉冲 / 呼吸 / 扫光 / 漂移 / 演示 | `--dur-spin` / `--dur-pulse-fast` / `--dur-pulse` / `--dur-ping` / `--dur-breathe` / `--dur-pulse-slow` / `--dur-sweep` / `--dur-glide` / `--dur-sheen` | 900 / 1200 / 1400 / 1600 / 1800 / 2200 / 2400 / 2800 / 1250ms |
| 首帧阶梯 | `--dur-enter-1..5` | 420 / 520 / 560 / 640 / 720ms |
| 首帧错峰 | `--dur-stagger-1..7` | 26 / 40 / 70 / 110 / 140 / 180 / 250ms |
| 缓动 | `--ease` | `cubic-bezier(.2,.7,.3,1)` |
| 勾选微弹 | `--ease-pop` | `cubic-bezier(.34,1.56,.64,1)` |
| 塔台扩散（唯一例外） | `--ease-out` | `cubic-bezier(.16,1,.3,1)`，对齐 `--md-ease-out`，仅用于环波 |
| 主题切换 | `--tr-theme` / `--dur-scan` | View Transition 从点击处圆形揭示（560ms，`--ease-out`）；不支持 / 降级时回退 `--tr-theme` 只含 `background-color / border-color / color / box-shadow / fill / stroke`，各 180ms；**不含** `transform / opacity` |

派生关系用 `calc`，不复制数值：塔台电波相位 `calc(var(--dur-ring) / -3)`、`calc(var(--dur-ring) * -2 / 3)`（等效 modern UI 的 1.4s / 2.8s 错峰，负相位让首帧铺满）；传播模拟的塔顶环波同样用 `calc(var(--dur-lab-ring) / -3)`、`calc(var(--dur-lab-ring) * -2 / 3)`。

**`S9.motion`（JS 计时唯一来源）**：

```js
S9.motion = {
  exit: 120,          // 对齐 --dur-fast，S9.presence 唯一卸载延迟
  toastDwell: 1800,   // Toast 停留
  ripple: 560,        // 对齐 --dur-scan
  scanStep: 65, scanTotal: 900,
  countFrame: 47.5, countSteps: 16,
  feedback: 520, flash: 340, bubble: 2000,
  tick: 1000,         // 功能周期（UTC 时钟 / 考试倒计时）
};
```

### 3.5 遮罩与阴影

**【必须】** 同类效果只取一套 token，亮色块覆盖为柔和冷灰。

| token | 暗色 | 亮色 |
| --- | --- | --- |
| `--scrim` | `rgba(2,3,6,.72)` | `rgba(20,25,34,.48)` |
| `--scrim-soft` | `rgba(2,3,6,.62)` | `rgba(20,25,34,.42)` |
| `--scrim-mini` | `rgba(2,3,6,.55)` | `rgba(20,25,34,.36)` |
| `--shadow-pop-sm` | `0 14px 32px rgba(0,0,0,.45)` | `0 10px 24px rgba(20,25,34,.14)` |
| `--shadow-pop-md` | `0 18px 48px rgba(0,0,0,.45)` | `0 12px 32px rgba(20,25,34,.15)` |
| `--shadow-pop` | `0 24px 80px rgba(0,0,0,.55)` | `0 18px 48px rgba(20,25,34,.16)` |
| `--fab-shadow` | `0 6px 18px rgba(255,106,61,.32)` | `0 4px 12px rgba(20,25,34,.12)` |
| `--glow` | `0 0 8px rgba(255,106,61,.32)` | `0 0 0 rgba(0,0,0,0)` |
| `--tower-glow`（塔身辉光，对齐 modern UI `--md-glow-2`） | `rgba(111,140,255,.14)` | `rgba(47,91,216,.12)` |

> 亮色不发橙色光晕（历史教训：FAB 曾把暗色 `--on-accent` 与橙光晕写死，见 §7 场景 10）。

### 3.6 CSS 书写规则

**【必须】**

- 2 空格缩进；`{` 前空格、`:` 后空格；`}` 独占一行；多选择器每个独占一行。
- 组件样式用 class 选择器；`#board` / `#overlay` 等仅用于**页面级作用域限定**。
- 不用 `!important`；无边框用 `0` 代替 `none`；小数不写前导零（`.12` 而非 `0.12`）。
- 类名小写 + 连字符，修饰符用 `--`，元素用 `-` 后缀（§5.1）。
- 不在组件里写浏览器前缀、不写死主题色值（§3.1）、不写裸时长（§3.4）、不写裸层级（§3.3）。

**【推荐】** 字符串用单引号；颜色值小写；注释写「为什么」不写「做了什么」。

### 3.7 主题切换

**【必须】** `case 'theme'` 只调 `S9.syncChrome()`，不调 `S9.render()`。整板重建会丢 DOM、打断颜色过渡与滚动位置。支持 View Transition 且未降级时，点主题按钮从触发点（指针坐标，键盘触发取按钮中心）圆形揭示新主题：`--s9-theme-x/y/r` 写到 `<html>`，`::view-transition-new(root)` 用 `clip-path: circle()` 按 `--dur-scan` / `--ease-out` 铺满；快照期间 `html[data-theme-vt='1']` 停掉 `--tr-theme`（否则新快照截到旧色），结束后清变量与标记。不支持 View Transition、`html[data-reduce='1']` 或系统减少动态时走回退：所有大色块（`body` / `.s9-bar` / `.s9-rail` / `.s9-panel` / `.s9-card` / `.s9-scope` / `.s9-seven`）走 `--tr-theme` 180ms；`color-scheme: dark|light` 同步原生控件；`html[data-reduce='1']` 把时长归 1ms。与产品现代风 `theme.rs` 的「电波扩散」同源（`docs/ui/motion.md` §4）。

### 3.8 页头右栏与响应式示意 SVG

完整规则（产品与设计板共用同一口径：`<1024` 页头右栏铺满整宽、固定 `viewBox` 示意图与卡片内示意小图按容器尺寸重绘且页头高度不超过原紧凑上限、不许等比拉高或 `preserveAspectRatio="none"` 拉伸）写在 [`docs/ui/modern.md`](../../ui/modern.md) §3「页头右栏与窄屏示意」。本节只记设计板的实现落点：

**【必须】** 窄屏（`@media` 窄屏档与 `#board[data-view='mobile']`）页头右栏的监看 / 图例卡铺满侧栏：外层纵排 + stretch，卡片 `flex: 1 1 100%` / `width: 100%`；不保留桌面 `flex: 0 1 320px`、`max-width` 或固定 `width`。普通卡片类直接重排，高度不随宽度增加。

**【必须】** 卡片 / 面板变宽后，里面的图例行也要铺满内容宽：2–3 项图例改用等宽网格（`grid-template-columns: repeat(N, minmax(0, 1fr))`，窄屏按需改单列）或同行 `justify-content: space-between`，不再按内容宽度聚在左侧；刻度提示等补充行用 `grid-column: 1 / -1` 独占一行或按断点收起。页面右栏卡片在窄屏不再保留桌面 / 平板的 `max-width: 460px` / `420px` / `520px` 等居中限宽，卡片本身铺满；卡内 HTML 关系图（`.s9-ad-figure` / `.s9-pt-figure` / `.s9-ath-bench` / `.s9-amt-pipe` / `.s9-atp-index` 等）随卡片拉伸，卡内 SVG 示意按上一条的三类规则处理（重绘或固定比例锁盒），不为了铺满拉伸图形；若把整块图例拉满会让图或文案失衡（如极光椭圆仪在平板的宽卡、FT8 时隙盘），改排卡片布局（极光椭圆仪左图右栏，FT8 时隙盘 `<720` 居中在上、图例整行）而不是拉长图元。落点：`.s9-dma-cover-legend` / `.md-dm-cover-legend`、`.s9-bd-ruler-legend` / `.md-bd-ruler-legend`、`.s9-muf-gate-legend` / `.md-muf-gate-legend`、`.s9-au-oval-legend` / `.md-au-oval-legend`（含 `.s9-au-oval` / `.md-au-inst-full` 平板两栏）、`.s9-ft8-wheel-legend` / `.md-ft8-wheel-legend`（含 `.s9-ft8-wheel-box` / `.md-ft8-wheel-box` 窄屏纵排），以及天线 / 设备页的 `.s9-pol-*`、`.s9-fl-*`、`.s9-bn-*`、`.s9-cn-*`、`.s9-ad-*`、`.s9-pt-*`、`.s9-ath-*`、`.s9-amt-*`、`.s9-nvis-*`、`.s9-atp-*`、`.s9-ai-*`、`.s9-af-*`、`.s9-at-*`，装备 / 操作 / 社区页的 `.s9-el-wall`、`.s9-flt-matrix`、`.s9-flt-legend`、`.s9-mtr-rack`、`.s9-pws-net`、`.s9-rcv-window`、`.s9-gear-matrix`、`.s9-chm-band`、`.s9-aw-specimen`、`.s9-dx-console`、`.s9-dxp-strip`、`.s9-rare-specimen`、`.s9-rpt-path`、`.s9-nse-meter`、`.s9-bgn-start`、`.s9-spa-index`、`.s9-comm-bay`、`.s9-dxs-ruler`、`.s9-reg-gate` 以及 `.s9-trx-*` / `.s9-rvw-*` / `.s9-amp-*` / `.s9-op-*` / `.s9-ct-*` / `.s9-cb-*` / `.s9-ev-*` / `.s9-lsw-*` / `.s9-rfi-*` / `.s9-swl-*` / `.s9-osw-*` / `.s9-dev-*` 的页头侧栏卡片与图例。页头 SVG 登记见下表（`.s9-pol-scope-svg` / `.s9-fl-gauge-svg` / `.s9-bn-figure-svg` / `.s9-cn-xs-svg` 及 `.s9-amp-comp svg` / `.s9-amp-imd svg`）；接地网 / 车载 / 野外设台 / 曝露分区 / L 型拓扑与远征航线按原尺寸元素 + 拉开间距重绘（图钉与标签随锚点同步）。

**【必须】** 带固定 `viewBox` 的页头示意 SVG 统一登记到 `docs/design/responsive-svg.js` 的 `specs` 表：一般用 `{ sel, vw, vh, maxH, draw }`，`draw(vw)` 按新的 `viewBox` 宽度重画全部路径 / 节点 / 文本（字号、描边、圆半径保持原单位不缩放），`maxH` 是该卡原紧凑高度上限。远征条的航线固定高 22px，宽度可小于原稿，和 D1 航线一起登记在下方 `fit: 'box'` 扩容表。`HAM_RESPONSIVE_SVG.mount(root)` 在 S9（`s9/src/runtime/render.js`）与 Pixel Press（`press/app.js`）渲染后调用，`ResizeObserver` 按显示宽度重算；脚本由两个入口页在 `rail-sync.js` 后引入。

| 选择器 | 原 `vw × vh` | 高度上限 `maxH` | 所属页面 |
| --- | --- | --- | --- |
| `.s9-ws-pass-svg` | 280 × 156 | 165 | 气象卫星接收 |
| `.s9-sv-screen-svg` | 240 × 135 | 167 | SSTV |
| `.s9-lrpt-orbit > svg` | 300 × 112 | 112 | LRPT 解码 |
| `.s9-wf-strip-svg` | 300 × 116 | 192 | WEFAX 解码 |
| `.s9-apt-scan-svg` | 300 × 142 | 235 | APT 解码器 |
| `.s9-sat-sky` | 280 × 154 | 174 | 卫星过境 |
| `.s9-anz-plate-body .s9-anz-chart-svg` | 220 × 200 | 200 | 天线分析仪 |
| `.s9-aa-aperture-art > svg` | 380 × 250 | 262 | 天线阵列 / 相控阵 |
| `.s9-af-svg` | 320 × 250 | 268 | 天线农场 |
| `.s9-ai-svg`（`viewBox` 起点 y = 24） | 320 × 172 | 174 | 天线架设 |
| `.s9-pol-scope-svg` | 320 × 180 | 180 | 天线极化 |
| `.s9-fl-gauge-svg` | 320 × 150 | 150 | 天线匹配与馈线（开口箭头保持 7 × 8，箭尖距红段右端 4） |
| `.s9-bn-figure-svg` | 320 × 150 | 150 | 巴伦与不平衡变压器 |
| `.s9-cn-xs-svg` | 340 × 150 | 150 | 线材与连接器 |
| `.s9-nvis-disc-svg` | 300 × 176 | 160 | NVIS 天顶覆盖盘（圆环、刻度和箭头一起平移） |
| `.s9-at-scope-svg` | 360 × 240 | 228 | 天线调试 |
| `.s9-cmpl-deck-svg` | 360 × 214 | 187 | 频率功率合规 |
| `.s9-gnd-map-svg` | 380 × 268 | 256 | 接地与防雷（电台、SPD、地网与图钉共用 `gndAnchors`） |
| `.s9-mlab-bench-svg` | 360 × 188 | 187 | 测量实验室 |
| `.s9-mw-link-svg` | 320 × 150 | 159 | 微波通信 |
| `.s9-mw-dish-svg` | 420 × 300 | 300 | 微波通信（链路剖面，横向展开；产品 `.md-mw-dish-svg` / `mw_dish_geometry`） |
| `.s9-mob-car` | 380 × 210 | 201 | 车载 / 移动电台 |
| `.s9-muf-gate-svg` | 340 × 150 | 144 | 传播预测 |
| `.s9-oli-comb:not(.s9-oli-comb--mini)` | 280 × 74 | 83 | Olivia 解码器 |
| `.s9-por-scene` | 380 × 240 | 229 | SOTA 山顶 / POTA 公园 |
| `.s9-pskr-path-svg` | 320 × 150 | 144 | PSK Reporter |
| `.s9-safe-map-svg` | 380 × 236 | 225 | 射频安全 |
| `.s9-so-pass-svg` | 320 × 164 | 176 | 卫星通联操作 |
| `.s9-vna-bench-svg` | 320 × 156 | 165 | VNA 矢量网络分析仪 |
| `.s9-vna-screen-svg` | 440 × 250 | 300 | VNA 矢量网络分析仪（扫频屏，单列时铺满整栏） |
| `.s9-vnar-deck-svg` | 360 × 210 | 198 | VNA 读数 |
| `.s9-amp-comp svg` | 200 × 92 | 92 | 功率放大器（压缩曲线） |
| `.s9-amp-imd svg` | 200 × 92 | 92 | 功率放大器（互调谱） |
| `.s9-sm-topo-lane svg` | 320 × 64 | 60 | 史密斯圆图与匹配 |
| `.s9-wlab-station:nth-child(1) .s9-wlab-mini:nth-of-type(1)` | 164 × 38 | 41 | 波形实验室（波形） |
| `.s9-wlab-station:nth-child(1) .s9-wlab-mini:nth-of-type(2)` | 164 × 34 | 36 | 波形实验室（频谱） |
| `.s9-wlab-station:nth-child(2) .s9-wlab-mini` | 164 × 58 | 61 | 波形实验室（星座） |
| `.s9-wlab-station:nth-child(3) .s9-wlab-mini` | 164 × 58 | 62 | 波形实验室（滤波） |
| `.s9-wlab-station:nth-child(4) .s9-wlab-mini` | 164 × 58 | 61 | 波形实验室（容量） |
| `.s9-wp-globe-svg` | 340 × 150 | 150 | WSPR 弱信号传播报告（设计板在 1024px 仍整宽重绘，产品边界见[落地记录](s9-wspr-page-redesign.md) §11） |
| `.s9-dsp-trace`（固定高度 22px） | 132 × 36 | 22 | 数字信号处理基础 |
| `.s9-mdt-param-wave .s9-mdt-wave`（固定高度 18px） | 132 × 40 | 18 | 调制理论 |
| `.s9-dcm-consts .s9-dcm-const`（固定高度 38px） | 72 × 48 | 38 | 数字通信原理 |
| `.s9-rt-monitor-trace svg`（固定高度 26px） | 120 × 28 | 26 | RTTY / PSK31 |
| `.s9-sdr-iq-svg`（固定高度 26px） | 132 × 32 | 26 | SDR 软件定义无线电 |
| `.s9-atp-trap-svg` | 320 × 150 | 150 | 天线补充专题（面板内谐振曲线，横向展开） |
| `.s9-atp-wedge-svg` | 460 × 270 | 270 | 天线补充专题（面板内 LPDA 楔形，横向展开） |
| `.s9-op-svg` | 320 × 190 | 203 | 通联实务（面板内中继上下行示意：两端方框保持 84 × 76 原尺寸，箭头 / 频差括号 / 居中标签与亚音胶囊按宽展开；产品 `.md-op-svg` / `op_duplex_geometry`） |

> 标有「固定高度」的是**固定高度监看小图**：CSS 已是 `width: 100%` + 写死高度，`maxH` 就是该 CSS 高度，重绘只把横向几何按容器宽度展开。其余示意图按 `height: auto` 显示，高度由 `maxH` 封顶。产品侧对应几何在 `crates/core/src/page_head_svg.rs`（天线补充专题的面板内示意为 `atp_trap_geometry` / `atp_wedge_geometry`，走 `use_svg_width`），已落地的页面与几何函数清单见 `docs/ui/modern.md` §3「已落地的页头示意 / 监看 SVG」。

**页内示意小图（`fit: 'box'`）**：卡片内 / 容器内的示意 SVG 不再用 `preserveAspectRatio="none"` 横向拉伸（圆压成椭圆、月球 / 卫星 / 条形变形）。它们的高度由 CSS 写死或随容器铺满，统一登记为 `{ sel, vw, vh, fit: 'box', draw }`：`redraw` 移除元素的 `preserveAspectRatio` 属性，`viewBox` 高度保持设计高度、宽度按元素盒子的宽高比换算（`vh × 宽 / 高`），`draw(vw, original, el)` 从缓存的原始标记重排路径与正形图元（`vh` 可按元素取，如 `.s9-scope` 读父级 `data-scope-h`）。S9 与内嵌 S9 快照的 Pixel Press 页面共用同一份 `specs`，不必改页面 SVG 标记。

| 选择器 | 原 `viewBox` | 高度来源 | 所属页面 |
| --- | --- | --- | --- |
| `.s9-sp-trace-svg` | `0 0 420 120` | CSS 112 / 104 / 96 / 84px（断点） | 特殊传播方式 |
| `.s9-muf-curve-svg` | `0 0 1000 132` | CSS 132px，左右各留 20px 对齐 HTML 刻度中心 | 传播预测（24 个 UTC 小时间隔，次日 00:00 闭合；`afterDraw` 按当前查看时刻恢复游标） |
| `.s9-stat-spark` | `0 0 120 18` | CSS 18px | 统计卡（进度 / 收藏 / 浏览 / 日志 / 组件板） |
| `.s9-swf-spec-svg` | `0 0 640 170` | 铺满 `.s9-swf-plot` | SDR 瀑布图 |
| `.s9-swf-mini-svg` | `0 0 120 40` | 铺满状态卡屏 | SDR 瀑布图 |
| `.s9-dsp-filter-glyph` | `0 0 120 44` | CSS 54px | 数字信号处理基础 |
| `.s9-dsp-stage-trace` | `0 0 132 44` | CSS 40px | 数字信号处理基础 |
| `.s9-mdt-fm-glyph` | `0 0 132 46` | CSS 112 / 76px（断点） | 调制理论 |
| `.s9-pkt-scope-wave` | `0 0 300 18` | CSS 18px | Packet Radio |
| `.s9-pkt-direct-wave` | `0 0 300 34` | CSS 32px | Packet Radio |
| `.s9-swl-scope-wave` | `0 0 240 48` | CSS 46px | 短波收听 |
| `.s9-scope[data-scope] > svg` | `0 0 480 h` | 父级 `data-scope-h` | 示波波形卡（复习 / 组件板）；Pixel Press 同源重采样 |

**页内重绘小图扩容（28 项）**：页内波形 / 曲线 / 图表 / 路径示意图原先 CSS 是 `width: 100%` / `max-width` + 固定高度，而 `viewBox` 保持设计比例、默认 `meet`，宽容器下会缩在盒子中间。除远征的两条航线外，均用 `{ sel, vw, vh, fit: 'box', draw: scaleX(vw, { keepArcs: true }) }`，`redraw` 按元素盒子宽高比换算 `viewBox` 宽度并沿 x 重排（圆弧半径、圆点、字号与描边不变）：

| 选择器 | 原 `viewBox` | 所属页面板 |
| --- | --- | --- |
| `.s9-mdt-wave` | `0 0 132 40` | `pg_modulation`（`.s9-mdt-glyph` 方式行；`.s9-mdt-param-wave` 页头监看仍走 18px 的 `maxH` 规格） |
| `.s9-dcm-wave`、`.s9-dcm-const` | `0 0 72 48` | `pg_digital_comms`（`.s9-dcm-consts` 页头监看仍走 38px 的 `maxH` 规格） |
| `.s9-dcm-fig` | `0 0 120 56` | `pg_digital_comms` |
| `.s9-dsp-window-shape` | `0 0 100 30` | `pg_dsp` |
| `.s9-nv-rx-wave > svg` | `0 0 180 30` | `pg_navtex_decode` |
| `.s9-lrpt-iq > svg` | `0 0 150 30` | `pg_lrpt_decode` |
| `.s9-dom-rx-wave > svg` | `0 0 200 34` | `pg_dominoex_decode` |
| `.s9-hl-signal-wave > svg` | `0 0 200 30` | `pg_hell_decode` |
| `.s9-wf-chart-svg` | `0 0 360 240` | `pg_wefax_decode` |
| `.s9-prop-glyph` | `0 0 220 96` | `pg_propagation` |
| `.s9-ms-trace-svg` | `0 0 340 138` | `pg_meteor_scatter` |
| `.s9-pkt-glyph` | `0 0 260 60` | `pg_packet` |
| `.s9-anz-fig`、`.s9-anz-chart-svg` | `0 0 120 72` / `0 0 360 320` | `pg_antenna_analyzer`（`.s9-anz-plate-body` 小盘仍走既有规格） |
| `.s9-anz-sweep-svg` | `0 0 360 220` | `pg_antenna_analyzer` |
| `.s9-rcv-fig` | `0 0 220 88` | `pg_receiver` |
| `.s9-dxp-route-line > svg`、`.s9-dxp-strip-line > svg` | `0 0 220 28` / `0 0 140 22` | `pg_dxpedition`（D1 / 页头共用 `drawDxpLine`，只伸缩航线；飞机原点在中线左侧 12，保留 `scale(.9)` / `scale(.8)`；终点圆心距右缘 4 / 2，半径 2.6 / 2.4） |
| `.s9-bgn-start-wave` | `0 0 340 30` | `pg_beginner` |
| `.s9-hist-span-wave` | `0 0 340 30` | `pg_history` |
| `.s9-sl-sun-svg` | `0 0 240 150` | `pg_solar` |
| `.s9-eme-link-svg`、`.s9-eme-profile-svg` | `0 0 340 152` / `0 0 1000 132` | `eme` |
| `.s9-rpb-figure-svg` | `0 0 360 300` | `pg_repeater_build`（面板内台站剖面，铺满剖面区：桌面 264px、`<1024` 245px、`<720` 220px；产品 `.md-rpb-figure-svg` / `fit_svg_geometry`） |
| `.s9-am-compare-glyph` | `0 0 96 44` | `pg_analog_modes` |
| `.s9-flt-curve.s9-flt-curve--mini` | `0 0 220 96` | `pg_filters` |
| `.s9-mlab-chart-svg` | `0 0 560 312` | `pg_measurement_lab`（掩盖曲线，等比锁盒） |
| `.s9-so-mirror-svg` | `0 0 760 210` | `pg_sat_operation`（倒置镜像条：CSS 210 / 190 / 170 / 140px 四档；卫星保持 16 × 14 居中，标签 14 / 13 / 11px；`<480` 隐藏图内文字由三段图例承接） |
| `.s9-so-dop-svg` | `0 0 420 228` | `pg_sat_operation`（多普勒方向屏：CSS 220 / 200 / 190px 三档；三站读法改为图下 HTML 注记行 `.s9-so-dop-notes`） |

> 两表合计 42 个 `fit: 'box'` 选择器（上表 12 项、本表 30 项），S9 与 Pixel Press 共用；其中已随产品页落地的选择器（`.s9-mdt-wave`、`.s9-dcm-wave`、`.s9-dcm-const`、`.s9-dcm-fig`、`.s9-dsp-window-shape`、`.s9-prop-glyph`、`.s9-ms-trace-svg`、`.s9-pkt-glyph`、`.s9-eme-link-svg`、`.s9-eme-profile-svg`、`.s9-am-compare-glyph`、`.s9-anz-fig`、`.s9-anz-chart-svg`、`.s9-anz-sweep-svg`、`.s9-flt-curve--mini`、`.s9-mlab-chart-svg`、`.s9-so-mirror-svg`、`.s9-so-dop-svg`、`.s9-rpb-figure-svg`；`.s9-pkt-scope-wave` / `.s9-pkt-direct-wave` 见上表）以 `docs/ui/modern.md` §3「已落地的页内重绘示意小图」为准，不再计入待重构。

**固定比例小图（16 项，`page-specific.css` 锁盒 + 居中）**：图标 / 符号 / 插图类直接铺满会拉变形，统一把 SVG 元素盒锁到 `viewBox` 自身比例（`width: 100%; max-width: 设计高度 × 宽高比; height: auto; margin-inline: auto`，或 `width: auto` + 固定高度 / 外层 flex 居中），几何不重绘、窄屏等比缩小；产品侧同步锁盒（见 `docs/ui/modern.md` §3「固定比例小图」）：

| 选择器 | 原 `viewBox` | 锁盒方式 | 所属页面板 |
| --- | --- | --- | --- |
| `.s9-au-oval-svg` | `0 0 240 150` | 外层 flex 居中 + `max-width: calc(132px * 240 / 150)`；`height: auto; aspect-ratio: 240 / 150` | `pg_aurora` |
| `.s9-sdr-glyph` | `0 0 88 44` | `max-width: 84px; height: auto; margin-inline: auto` | `pg_sdr` |
| `.s9-apr-use-glyph` | `0 0 96 56` | `max-width: 99.4px`（手机预览 89.1px） | `pg_aprs` |
| `.s9-pkt-app-glyph` | `0 0 96 56` | `max-width: 85.7px; height: auto; margin-inline: auto` | `pg_packet` |
| `.s9-lor-glyph-svg` | `0 0 80 48` | `.s9-lor-glyph` 加 flex 居中 + `height: auto` | `pg_lora` |
| `.s9-an-svg > svg` | `0 0 100 60` | 外层 flex 居中 + `width: 100%; height: auto` | `pg_antennas` |
| `.s9-aa-art > svg` | 概念与波束 120×76、排布 140×86、馈电 220×90、移相 220×96 | 概念 / 排布 / 波束分别限宽 150 / 142 / 138px，馈电和移相限宽 275px；等比缩小、水平居中 | `pg_antenna_array` |
| `.s9-pol-align-svg` | `0 0 260 140` | 外层 flex 居中 + `width: 100%; max-width: 260px; height: auto` | `pg_polarization` |
| `.s9-el-sym` | `0 0 64 40` | `max-width: 44.8px`（部件 57.6px）；`height: auto; margin-inline: auto` | `pg_electronics` |
| `.s9-ardf-glyph-svg` | `0 0 92 56` | `width: auto; height: 56px`（窄屏 48px） | `pg_ardf` |
| `.s9-mlab-standard-glyph svg` | `0 0 52 52` | 外层 flex 居中 + `width: 100%; height: auto` | `pg_measurement_lab` |
| `.s9-bgn-rig-svg` | `0 0 120 72` | `width: auto; height: 64px`；手机预览 `width: 64px` / 360 档 `56px` + `height: auto` | `pg_beginner` |
| `.s9-nv-session-mark svg`、`.s9-dom-session-mark svg` | `0 0 180 30` / `0 0 200 34` | 外层 flex 居中 + `height: auto` | `pg_navtex_decode` / `pg_dominoex_decode` |
| `.s9-rtd-session-mark svg`、`.s9-psk-session-mark svg` | `0 0 84 22` / `0 0 64 20` | 外层 flex 居中 + `height: auto` | `pg_rtty_decode` / `pg_psk_decode` |

> 例外：`.s9-kiss-map-svg`（`720×360` 地图在手机预览 16/9 容器内）保持 `xMidYMid meet` 等比居中与留白，不改投影；UI 图标（`.s9-ico`、24×24 图标）与 KaTeX 公式不在此列。本次扩容后 S9 197 页在 1440 / 768 / 390 三档的 SVG 宽高比不符与拉伸扫描只剩上述地图一处（已记录为例外）。

**【必须】** 新增页头示意 / 页内小图 SVG 时：先查 §4.2 是否已有同类图形；有固定 `viewBox` 且带比例关系的，页头登记 `specs` + `draw(vw)`（同步本表与 §9 验收），页内小图登记 `fit: 'box'` + `draw(vw, original, el)` 并删掉页面里的 `preserveAspectRatio="none"`；图标 / 符号 / 插图类不要强行横向重绘，改为按 `viewBox` 比例锁盒居中并登记到固定比例表；完成后把同一套几何移植到产品侧 `crates/core/src/page_head_svg.rs`（纯函数 + core 单测，页头 DOM 走 `kit_modern::use_box_width` / `use_svg_width`，页内重绘小图走 `use_svg_size` + `box_view_width` / `fit_svg_geometry` / `ResponsiveGlyph`，固定比例类在 `kit/*.css` 同步锁盒），并在页面 e2e 断言卡片宽度、`viewBox` 宽度随宽度变化、渲染高度 ≤ `maxH` 或 viewBox 比例跟随盒子、`getScreenCTM()` 横纵缩放一致。只做 `width: 100%; height: auto` 或 `preserveAspectRatio="none"` 的图形不合规。

**【必须】** 验收设计板时在 `?w=360 / 390 / 480 / 640 / 768 / 1023 / 1024`（S9 与 Pixel Press 两版）实测：窄屏侧栏与页头等宽，卡片铺满侧栏；自适应高度的示意图在自然高度超过 `maxH` 时增大 `viewBox` 宽度，渲染高度不超过 `maxH`，页面无横向溢出。改过样式后跑 `node docs/design/pixel/press/tools/press.mjs build` 与 `check`（Pixel Press 生成物不得手改），必要时用 `parity.mjs` 复核逐页样式。

在仓库根运行 `node docs/design/pixel/press/tools/responsive-svg.mjs` 批量验收页头与页内小图（使用 `e2e` 的 Playwright 与 Chromium；地图与图标例外不在其中）。脚本的页头分栏检查默认在 1024px 恢复桌面布局，天线极化、匹配与馈线、巴伦、连接器、WSPR 和功率放大器在 1024px 仍纵排，前四页加测 720 / 721 / 1025px。另测的 NVIS 天顶盘在 ≤1100px 纵排，检查圆周刻度与箭头尺寸。

两板均跨原稿宽度检查巴伦与接头的接点、馈线箭头和远征两条航线的飞机与终点；车载图和架设图先核对 2 个车轮、4 个圆标，再检查变换后的尺寸和位置。接地网检查图钉与设备、地网的相对位置。传播预测还检查闸门的 OWF 频率、刻度与采样点的屏幕坐标、日界闭合及 S9 切换时刻时的游标位置。`design_board_a11y.spec.ts` 另在同一页面连续调整宽度，检查卡片、图形和测量实验室箭尖是否随容器重排。

---

## 4. 组件约定

### 4.1 唯一来源

**【必须】** 所有界面控件由 `F.*`（`S9.frag`，共 130 个工厂）生成。页面里不写原生 `<input>` / `<select>` / `<textarea>`，不新增本地 `const INPUT` / `CHIP_ON` 之类的类名工厂，不直接拼控件类名。

- 完整清单以运行时 `Object.keys(S9.frag)` 为准；设计板 `kitall`「08 页面 → 全局组件接入」表由源码实时扫描 `F.*` 调用生成，改任何板会跟着变。
- **【推荐】** 新增控件先查 §4.2 是否已有同形态工厂；确需新增时加在工厂区，不要落在页面板里。
- **【必须】** 面板壳统一走 `F.panel`：页面不写 `<div class="s9-panel …">` + `${F.panelHead(…)}` 两份，也不手写 `.s9-panel-head` / `.s9-panel-body`；面板头走 `head: F.panelHead(…)`，页面专属外观用 `className` / `bodyClassName` / `bodyAttrs` / `attrs` 传入，全宽内容用 `flush`（同产品 `ModernPanel flush=true`），打印等特殊场景用 `tag`。数据契约、状态与空态、版式面板同一套壳。
- 正文与仪器脚注的留白遵循[产品面板规范](../../ui/modern.md) §4.3 与本文 §4.1.1：`F.panel` 永远输出共享正文壳 `.s9-panel-body`，页面外层包裹与脚注不再叠加左右 / 底部内距，也不再用 `rawBody`（旧名等价于 `flush`）。默认 `flush` 与普通正文同样按 §4.1.1 的 14px 规则处理。
- `F.table` 传 `ariaLabel` 给表本身命名，传 `scrollClass` 自动包一层 `<ham-scroll-region>`；列头和窄屏标签同源，首列为行标题的卡片表用 `reflow: 'pairs'`（EME）或 `'grouped'`（频率协调）。语义矩阵和热图直接用 `<ham-scroll-region data-scroll-label="…">`，第一个子元素就是被观察的网格。两板共用 `docs/design/scroll-region.js`，表名常驻，限高和滚动都设在外层，横向或纵向实际溢出时才有区域名和键盘停靠点；手机壳读取 `data-mw`、独立预览读取视口宽度。对应产品见[表格规范](../../ui/modern.md) §4.3。
- **【必须】** 语义块也走工厂：结果态会话条用 `F.sessionBar`、错误回执行用 `F.receiptRow`、页头读数卡用 `F.readoutCard`。巴伦 / 馈线 / 极化的读法索引用 `F.readPath`，四项规模带用 `F.readoutStrip` 组合 `F.readoutCard`（紧凑、标签优先及带单位）；概念卡与操作要点行用 `F.conceptCard` / `F.tipRow`，测验判定与计分用 `F.judgeFeedback` / `F.drillScore`。页面传 `prefix`、数据与变体，不复制结构与转义；保留 `s9-<prefix>-*` 类名，共用基础样式。
- 这些共用部件在断点处保留宽档，窄档用 `width < …`。S9 手机壳按 `data-mw` 分档，独立预览与 PIXEL PRESS 按实际视口分档。`design_board_a11y.spec.ts` 对照产品和两板的[登记网格](../../../e2e/tests/board_layout.ts)，同时验证临界值及其前后 1px 的宽度，并分别检查 390px 实宽与手机壳，避免只在桌面和 390px 对照而漏掉边界差异。

#### 4.1.1 Panel 内距与贴边（14px 规则）

面板正文只有 `.s9-panel-body` 一层版心：`.s9-panel-body` 四边 `padding: var(--panel-pad)`（14px），面板自身 `padding` 归零；页面不覆盖 `.s9-panel-body` 的四边内距，也不让外层包裹叠加第二份间距。按内容形态分三类：

| 情况 | 规则 | 落点 / 例子 |
| --- | --- | --- |
| 普通内容（无背景文本条、无带背景表头的表格） | 内容区域相对面板边框上下左右统一 14px；外层包裹、说明条、控件行、分栏列、脚注的重复外层 padding / margin 收回，不出现双份间距 | `layout.css` `.s9-panel-body`；`page-specific.css` 末尾归一化段。例：`pg_ft8` 的 `s9-ft8-bench-intro` / `controls` / `log` / `turn` |
| 有全宽背景文本条（提示行、分组头、场景条、session 条等） | 该背景文本条贴到面板内沿：左右 0；位于正文首 / 末块时上下也为 0；条内文字保留左右 14px，其余内容仍距边框 14px。分栏里的背景组头各自贴到面板外沿（如 SDR 软件台「接收软件 / 数字模式」两条分组头通栏贴边，卡片网格 `padding: 12px 14px 14px`，脚注 `padding: 0 14px 14px`） | 归一化段用负外边距（`calc(-1 * var(--panel-pad))` 同档）贴边。例：`s9-cw-note-row`、`s9-ardf-chain-lead`、`s9-ft8-scenario`、`s9-sdr-soft-group-head`（`pg_sdr` 软件台） |
| 带背景表头的表格（`thead th` 有底色，`foundation.css` `.s9-tbl th { background: var(--surface-2) }`） | 表格主体贴到面板左右内沿：直接表格用 `width: calc(100% + 28px)` + 左右 `-14px`；带边框 / 滚动包裹层去掉外层 `padding`、边框与圆角后同步外扩，避免被裁切；位于正文首 / 末块时上下也贴边；表格首列左内距 / 末列右内距 14px（保证表格贴边时单元格内容不贴边），其余单元格保持表格自身密度内距，其他内容仍保持 14px | `page-specific.css` 末尾按 `#board[data-board="<页面 id>"]` 精确作用域生成；`render.js` 在每次渲染写入 `#board.dataset.board = p.id`。例：`pg_balun` 族级参考、`pg_rbn` 数据契约；并排双表 / 卡片内嵌小表（如 `log` 分布双表、`pg_compliance` 卡内对照表）不按面板主表外扩；表格在横向滚动容器（`ham-scroll-region` 等）内时，滚动容器与正文一起通栏（正文 `padding: 0`），表格用 `width: 100%` 并取消负外边距 / 负上距，避免滚动容器裁掉表头（如 `reference` 的「操作证权限 / LICENSE CLASSES」），首末列 14px 不变 |

**产品落地（2026-12-29 统一）**：产品现代风页的普通内容面板**不要**照搬设计板 `F.panel(..., { flush: true })` + 页面容器内距的写法 —— `ModernPanel` 默认正文即 14px（与本节同源），页面内部只留块间上 / 下间距，不写左右 / 底部 padding；只有全宽列表 / 表格 / 分隔线 / 画布才传 `flush=true`。已统一 `/receiver`、`/transceiver`、`/power`、`/power-supply`；其余仍用 `flush=true` 包裹普通内容的存量页面（57 页 / 140 个面板）按此复核。详见[产品面板规范](../../ui/modern.md) §4.3 与 §8 第 40 条。

**有背景元素的贴边判据**：面板内容里带背景（背景色 / 背景图）的块——文本条、网格、工具栏、提示屏、卡片容器等，**不含 1px 分隔线、数据条、控件内部轨道与表内单元格**——按其与面板边框的关系处理：

- **无自身 border 且与面板边框之间没有其他元素**：必须贴边。左右贴到面板内沿；位于正文首 / 末块时上下也贴边（**首块上方同样不留 14px，直接贴到面板头顶线；末块底边贴到面板底内沿**）。例：`/coordination` 概念网格、`/morse` 字符网格与操作台网格、`/q-code` 题面屏、`/bandplan` 等页的工具栏 / 格网；设计板 `s9-co-concepts-grid`、`s9-morse-cell-grid`、`s9-qcode-prompt`、`s9-zone-tools` 等同步贴边。分栏背景块之间、侧栏与主区之间的内部竖 / 横分隔线改用 `inset` 阴影（如 `s9-iota-program`、`s9-iota-role + .s9-iota-role`、`s9-iota-after-cell + .s9-iota-after-cell`，以及侧栏 `s9-morse-channels` / `s9-prop-low-figure` / `s9-wp-power`），让外缘可贴边而不带自身 border；`pg_iota` 的「01 核心概念」`s9-iota-concepts-body`（含 `s9-iota-roles`）与「页尾」`s9-iota-after-body` 即按此贴到面板上 / 左 / 右内沿，带边线的 `s9-iota-award` 保持 14px。面板读数行 / 卡片网格的首行与末行同样贴边：`s9-ds-readout`（`s9-nec-readouts`）、`s9-bestiary-states` / `s9-weekly-empty-grid` / `s9-stats-empty-grid` / `s9-report-empty-grid`、`s9-live-state-grid`、`s9-rare-live-col` 等；首块背景条 / 显示屏（如 `s9-pkt-rate-lead`、`s9-qcode-prompt`、`s9-iota-concepts-body`）贴顶时不保留 14px 上距。
- **贴边方向带自身 border**（左右贴边看左右 border，上下贴边看上下 border，四周边框视为不能贴边）：不得贴边，保持面板 14px 内距，避免与面板边框叠成双 border。例：带四周边框的卡片 / 文件行、带左侧行动色轨的提示块 / 读数格、带边框的 `s9-lrpt-file` / `s9-dom-id` / `s9-fr-guard` 等；产品与设计板都已收回到 14px。首 / 末块贴边方向带 border 时也要回到 14px（如 `s9-lrpt-file`、`s9-lrpt-frame`、`s9-lrpt-after-body` 的顶部、`s9-chm-cmp-row` 窄屏卡片左右）。
- 被卡片、内层容器或控件隔开的子元素不适用本条；`s9-wlab-filter-rack` 这类只有上下分隔线的通栏条带可按无左右 border 处理横向贴边。
- **窄屏与手机预览同口径**：断点折叠成单列、隐藏脚注 / 表头或切换 `data-view='mobile'` 后，成为面板正文首 / 末块或左右外缘的背景块仍按上述判据贴边（设计板由 `page-specific.css` 末尾的媒体 / 容器查询规则兜底：`s9-cl-stamp`、`s9-live-watch-setup`、`s9-live-solar` 卡片、`s9-dxcc-map-panel` / `s9-dxcc-rail`、`s9-zone-rail`、`s9-gl-rail`、`s9-wf-align`、`s9-lp-layer-head`、`s9-tb-mobilebar` / `s9-tb-params`、`s9-phon-usage-example`、`s9-ct-start` 与摩尔斯字格末块）；产品侧同名规则必须同步。

- **列表 / 网格型条目集合（条目或格子之间用 border / 分隔线，不是独立卡片）**：只要分隔 border 与面板边框之间没有其他元素，集合整体就贴到面板左右内沿——列表项的上 / 下分隔线贯通面板宽度（条目外扩 `-14px` + 自身左右内距 14px，或面板正文 `padding: 0`），KPI / 读数 / 读数带 / 网格单元用行间横线或列间竖线分隔时，整组格子（含外层分隔线）同样贴到面板左右内沿并保留 14px 格内边距；组内分隔线可以保留（内部线不与面板边框重合），但集合外缘若有自身 border（如彩色左轨）则该侧保持 14px 不贴边（或改用 `inset` 阴影再贴边）。条目上方的摘要 / 范围条（`border-bottom`）与末尾脚注 / 分页条（`border-top`）同样贴边、内容 14px；展开的子块随条目外扩贴边但内容保持 14px。例：考后复盘「逐题判读 / QUESTIONS」（`s9-review-list` / `s9-review-q` / `s9-review-listbar` / `s9-review-list-foot`，错误 / 未作答行的红 / 黄竖向色轨在面板左缘、文字距 14px）、备考日历「未来 14 天复习日历 / 14-DAY ROSTER」（`s9-cal-roster` / `s9-cal-row`，蓝色 `建议模拟考` 轨与日期文字间距 14px）、干扰图鉴「干扰档案 / ENTRIES」（`s9-bestiary-list` / `s9-bestiary-row` / `s9-bestiary-more`，图例与橙色到期轨不重叠）、考试日程「01 去哪里查 / 02 看到公告后核对」（`s9-exs-channels` / `s9-exs-checks` 列表行 + `s9-exs-panel-foot`）、学习报告「01 学习读数 / 02 通联统计」（`s9-report-kpi-grid` / `s9-report-log-grid` 以横线分行、竖线分列的读数格，`s9-report-study-note` / `s9-report-note` 脚注线贴边）以及各页「页尾 / AFTER」的多格网格（`s9-*-after-body`）。卡片网格（带四周 border + 圆角 + 自身 padding，如考试日程 `s9-exs-steps` 的三张入口卡）不按列表项处理：卡片保留自身 14px 内距，通用「首项 `padding-top` 归零」不得削掉卡片顶部内距。集合的左右内距由条目 / 格子自身 `padding-inline: var(--panel-pad)` 提供，不再依赖正文 padding，也不能把条目左右内距归零；窄屏折叠为单列后仍按同口径处理，切换为独立描边卡片时（如中国火腿 XW-2 行）退回卡片自身内距。

相邻元素之间不出现双边距：任意两个相邻块 / 组件的间距只保留一个来源——优先用容器 `gap`；没有 `gap` 时只保留上方元素的 `margin-bottom` 或下方元素的 `margin-top`（或面板正文的单一 14px `padding`），禁止上方 `padding-bottom` / `margin-bottom` 与下方 `padding-top` / `margin-top` 同时叠加，也禁止在已有间距的块上再补一层内距。面板脚注 / 说明 `.s9-note` 与上方内容的顶部间距只给 8px 一次，上方内容不再另加底距；表格、背景文本条贴边后与相邻块之间同样只由单侧提供一个定义间距。

间距取值统一遵循 [`s9-console-design-structure.md`](s9-console-design-structure.md) §4.2：只允许 `0 / 2 / 4 / 8 / 12 / 14 / 16 / 18 / 20 / 24px` 与 `28px` 以上的 4px 倍数（`--sp-0-5`、`--sp-1..6`、`--panel-pad`、`--page-gap`）；禁止 1 / 3 / 5 / 6 / 7 / 9 / 10 / 11 / 13 / 15 / 17 等未登记值与双份内距。新增页面若出现全宽背景条或带背景表头的表格，由同一套归一化规则处理，不在页面里另写内距或再给表格 / 背景条加一层 14px。

### 4.2 组件分类索引

| 类别 | 代表工厂 | 什么时候用 |
| --- | --- | --- |
| 外壳 / 版式 | `F.frame` `F.pageFoot` `F.frameMore` `F.frameMoreTrigger` `F.frameMorePanel` `F.frameMoreGroup` `F.frameMoreItem` `F.head` `F.panelHead` `F.panel` `F.sessionBar` `F.card` `F.section` `F.sectionHead` `F.row` `F.stack` `F.cols` `F.spread` `F.mobileDock` `F.phoneDock` `F.barTools` `F.navItem` | 页面骨架、栅格、顶栏与顶栏二级菜单、导航 |
| 排版标签 | `F.label` `F.note` `F.mono` `F.tag` `F.badge` `F.rule` `F.formula` | 标签、说明、等宽值、标记、分隔 |
| 基础控件 | `F.chip` `F.chips` `F.chipClose` `F.choice` `F.choiceBox` `F.btn` `F.toolButton` `F.switch` `F.switchButton` `F.tabs` `F.pager` `F.pagerBtn` | 按钮、Chip、复选 / 单选、开关、页签、分页 |
| 表单 | `F.input` `F.select` `F.textarea` `F.inputAddon` `F.field` `F.valueField` | 所有输入，含错误态 / 提示 / addon |
| 选择器 / 日历 / 时钟 | `F.pkPop` `F.pkTrigger` `F.pkPanel` `F.pkGroup` `F.pkOpt` `F.pkOpts` `F.selectPop` `F.pkCalendar` `F.pkCalBar` `F.pkCalGrid` `F.pkYearGrid` `F.pkCell` `F.pkClock` `F.pkClockItem` `F.pkStep` | 弹层式下拉、DatePicker、TimePicker、步进输入 |
| 导航 / 目录 | `F.dirSearch` `F.dirItem` `F.dirSubItem` `F.dirSub` | 侧栏目录、分组折叠 |
| FAB / 抽屉 | `F.fabIcon` `F.fabToggle` `F.fabClose` `F.fabRow` `F.fabSubItem` `F.fabMask` `F.fabSub` | 窄屏悬浮入口 |
| 弹层 / 反馈 | `F.dialog` `F.dialogLayer` `F.dialogSurface` `F.toast` `F.errorState` `F.tableEmpty` `F.skeleton` `F.commandDialog` `F.tooltip` `F.wizard` `F.alert` `F.copyButton` `F.receiptRow` `F.judgeFeedback` `F.drillScore` `F.breadcrumb` `F.contextMenu` | 模态、Toast、空态、错误块、骨架，以及 Tooltip / 向导 / 提示条 / 复制 / 面包屑 / 右键菜单 |
| 上传 | `F.dropZone` `F.fileRow` `F.fileList` | 拖入区与文件进度 |
| 表格 / 数据 | `F.table` `F.readout` `F.readoutCard` `F.tile` `F.tileButton` `F.stat` `F.progress` `F.bars` `F.waterfall` `F.spectrum` `F.scope` | 表格、读数、统计、图表容器 |
| 只读仪器页 | `F.readPath` `F.readoutStrip` `F.conceptCard` `F.tipRow` | 读法索引、规模读数带、带读法键的概念卡、编号与标签并列的操作要点 |
| 仪器 | `F.knob` `F.slider` `F.meter` `F.wave` `F.scope` `F.spectrum` `F.seven` `F.led` `F.ledRow` `F.bandChips` | 频谱实验室 / 仪表盘专属读数 |
| 图标 | `F.iconSvg` `F.icon` `F.iconCell` | 语义图标统一出口 |
| 页面专属 | `F.qsl` `F.answerGrid` `F.propLab`（modern UI 首屏传播模拟：读数条 + 三档路径 + 控制条）`F.tower`（窄屏预览简笔塔）`F.workbenchChart` `F.toolChart` | 单页内容，不属通用控件 |

### 4.3 控件契约

| 契约 | 规则 |
| --- | --- |
| 状态载体 | 一律 `data-*`（`data-on` / `data-state` / `data-checked` / `data-expanded` / `data-selected` / `data-open`），值小写 slug（§5.2）；不用 class 切换状态 |
| 错误态 | **只认 `aria-invalid="true"`**，不另造 `data-invalid` / `.is-error`；Select 容器镜像同一属性，选中后清除 |
| 禁用态 | `disabled` 属性 + `aria-disabled`（弹层式控件）；样式由 `:disabled` / `[aria-disabled]` 驱动 |
| 标签关联 | `F.field` 的 `<label for>` 与控件 `id` 一一配对 |
| 无可见标签 | 图标按钮、无文字控件必填 `aria-label` |
| 开关 | `role="switch"` + `aria-checked`；ON 态同时换外框 `--accent`、轨道底 `--wash`、拨片实心 `--accent`、刻度 `--on-accent`，刻度用 3 条 `<i>` + `space-evenly` 四等分 |
| 选择项 | `role="option"` + `aria-selected`；单选组 `role="radiogroup"`，复选 `role="checkbox"` + `aria-checked`；日历格用 `button` + `aria-pressed` + `aria-label="YYYY年M月D日"`（不用 `gridcell`） |
| 图标 | 语义图标取 `ICON_PATHS`（`calendar` / `clock` / `chevronLeft` / `chevronRight` / `chevron` / …），`aria-hidden="true"`，尺寸 `--ico` |
| 七段读数 | `F.seven(value, opt)` **只输出一层** `.s9-seven-value`；不叠 ghost 暗段 |

### 4.4 三类弹层

| 类型 | 宿主 | 层级 | 进场 / 退场 | 关闭态 |
| --- | --- | --- | --- | --- |
| **Picker**（Select / Date / Time / Popover） | 挂 `body` 的 `.s9-pk-layer`，`position: fixed`，按触发器 `getBoundingClientRect()` 定位 | `--z-popover: 90` | 180ms 进 / 120ms 出，`data-state` 驱动 | `pointer-events: none` |
| **桌面浮层**（调谐台 / 抽屉 / 模态 + 遮罩） | `#overlay` / `#palette` / `#drawer` / `#modal` | `--z-overlay` / `--z-panel` / `--z-modal` | 180ms 进 / 120ms 出，`data-state="closed"` | `pointer-events: none` |
| **Toast** | `body` 直接子节点 | `--z-toast: 100` | 180ms 进 / 120ms 出 | `pointer-events: none` |

**【必须】Picker 面板几何**：与触发器留 **6px** 间隙、四角 `--r3` 圆角、空间不足上翻并 clamp 到视口内；面板脱离祖先 `overflow` 与 stacking context，不依赖 `overflow: visible` 补丁。滚动 / resize 时重定位；切板与打印前 `S9.pkLayerSweep()` 清理孤儿面板。

顶栏「更多」路由目录是 Picker 的**宽版变体**（`data-pk-kind="nav"`）：桌面宿主、层级、进出场与卸载完全同上，只由 `S9.pkPlace()` 按整条顶栏的 rect 取宽度与下沿（6px 间隙从顶栏下沿算，不按触发器）；移动端宿主换成 `.s9-mobile-shell` 的屏内 Sheet，几何全交给 CSS。完整契约见 §4.7。

**【必须】命令面板壳唯一来源**：路由调谐台与全站静态搜索不是两个 Dialog，而是同一个 `F.commandDialog({ source })`
（`s9/src/fragments/overlays/commandDialog.js`）配两种数据源适配器。壳统一容器 / 输入 / 页脚 / `role=listbox` 结果区 / 空态 / 组头 /
详情卡 / 键盘游标 / 焦点 / 退场；`S9.commandQuery(source, q)` 负责命中排序，`S9.commandRows(source, q)` 负责统一结果行 `.s9-cmd-row`，
`data-act="command-pick"` 是唯一 `onPick`。差异只允许落在 `data-source="routes | content"` 的装饰（信号格 / 组头）、
数据源、结果上限与快捷键上。**禁止再写第二套结果行 CSS 或第二份命令面板 innerHTML**；移动端屏内 Sheet 是同一 `content` 数据源的另一种宿主
（`F.dialog` + `.s9-dlg-layer`），不算第二个壳。

**【必须】卸载延迟**：只用 `S9.presence.close(el, done)`，其 `exitMs()` 取 `S9.motion.exit`（120ms，REDUCE 归 0）。不得在组件里另写 `setTimeout(…, 120)` 或直接 `el.remove()` / `el.hidden = true`。

**【必须】互斥**：打开调谐台 / 抽屉 / 全局搜索 Dialog 前先 `S9.pkCloseAll(true)`，避免 Picker 压在模态之上。

### 4.5 允许的例外

**【必须】** 页面板内允许保留的原生 `<button>` 仅限下列**页面专属内容**（不是通用控件，不进 `F.*`）：

`s9-option`、`s9-bento-cell`、`s9-due-bar`、`s9-cat-row`、`s9-heat-cell`、`s9-wb-anchor`、`s9-card`（QSL 卡式按钮）、`s9-flow-step`（关卡带里可点的站，未解锁 `disabled`）。

新增原生按钮前先确认不属于通用控件；每个例外仍须满足 §6 的无障碍要求。工厂实现内部生成的原生标签不算例外（它们就是唯一来源）。

### 4.6 页面骨架与注册表

**【必须】**

- 一张板一个函数 `S9.B.<id> = () => \`...\``，返回 `${F.frame()}<div class="s9-page">…</div>`；不写板头，页面 header 由 `F.frame` 提供。
- `S9.render()` 统一装配 `.s9-board-body`（含移动端手机壳），板函数不自己写这层。
- 每板在 `S9.pages` 注册 `{ id, group, title, route, sig, note }`；`sig` 取已有页面签名，新增路由必须挑一个。
- 首帧错峰用 `S9.attrI(n)` 生成 `--i`，不手填序号。

### 4.7 顶栏二级菜单「更多」

**【必须】** 桌面顶栏（`F.frame`）只留六个一级入口；第七项「更多」是**全站路由目录**，把注册表的每条路由逐条列出，不折成 `+N`、不按设计板合并成一条，否则用户看不到站点有哪些能力。**移动端入口只留一个**：顶栏不放「更多」，全站路由目录（首页由顶栏站标直达，目录不重复列出，共 185 条）只由底部 dock 最右那枚「更多」打开；顶栏改为补一枚搜索 icon 做**全站搜索**（内容 + 页面，不只是路由）。两个入口各管一件事，不互相退化、不在窄屏叠两份「更多」。

**【必须】两个搜索入口分工**（对齐产品 modern UI，见 `docs/design/modern/s9-console-kit-mapping.md §6`）：
`/` 键与顶栏搜索按钮 → **全局静态搜索**（`F.commandDialog({ source: 'content' })`，经 `S9.commandQuery('content', q)` / `S9.staticData` + 页面：术语 / 简语 / 电码 / 公式频段 / 题库解析 / 页面法规）；
`⌘K` / `Ctrl+K` 与「⌘K」键帽 → **路由跳转调谐台**（`F.commandDialog({ source: 'routes' })`，经 `S9.commandQuery('routes', q)` / `S9.searchIndex`，只按页面标题与路径跳转）。
两者是**同一个壳、两套数据源**：共用 `#palette` 宿主，用 `data-mode` 与 `.s9-cmd[data-source]` 区分，`aria-label` 随模式切换；
**不得把路由结果塞进静态搜索，也不得让顶栏搜索按钮打开路由调谐台**。

| 契约 | 规则 |
| --- | --- |
| 搜索分工 | **【必须】** `F.frame` 的 `.s9-frame-search` 只绑 `data-act="global-search"`（静态内容 / `/`），`⌘K` 键帽只绑 `data-act="palette"`（路由跳转）；`S9.openPalette(mode)` 按 `mode` 调 `S9.globalSearchHtml()` / `S9.paletteHtml()`，两者都只返回 `F.commandDialog({ source })`，`#palette` 的 `data-mode` 与 `aria-label` 同步。结果行统一 `.s9-cmd-row` + `data-act="command-pick"`；路由目录面板里的 ⌘K 入口仍只打开路由调谐台 |
| 位置 | `F.frameMore(!active)` 挂在 `.s9-frame-nav` 末尾，**只在桌面出现**；`#board[data-view='mobile']` 整条 `.s9-frame-nav` 退场（六个一级入口与「更多」一起隐藏），移动端顶栏只剩品牌 + 搜索 icon + 设置 icon。dock「更多」是移动端唯一的目录入口。桌面顶栏是品牌（台标 + 电码副标）+ 六入口 + 更多 + 接收机读数条（S 表 + VFO 读数屏）+ ⌘K 键帽（路由跳转）+ 搜索 icon（静态搜索）+ 设置 |
| 页头仪器条 | **【展示元素】** 桌面顶栏（≥1280px）在「更多」与工具区之间保留一条接收机读数：**S 表**（9 格递增信号条全亮 + `S9` 标签，站点代号的来处，`--accent` / `--accent-ink`）与 **VFO 读数屏**（行动色荧光频率 `14.200.000` + 波段 + 模式 + 绿灯；屏幕沿用 `.s9-seven` 的仪器屏口径 `--screen-bg` / `--screen-shadow`，频率 `--accent-ink` + `text-shadow: 0 0 6px var(--wash)`，灯 `--green` + `--green-glow`，波段 / 模式 / `.000` 用 `--muted`）。整组 `aria-hidden="true"`、不响应点击、不承载业务读数；频率 / 波段 / 模式只是按一级入口切换的**示意波段**（[共享路由映射](../board-shell.md#2-导航口径)：首页 7.040 / 40m / CW、练题 14.200 / 20m / USB、模拟考 21.150 / 15m / USB、复习 10.120 / 30m / CW、数据 28.074 / 10m / FT8、工具 144.800 / 2m / FM，未命中回落 20m USB）。台标两行里补电码微标 `-.-. --.- · CQ`（纯英数 10px，`aria-hidden`）；页头底边叠一排调谐刻度（16px 短刻度 / 64px 长刻度，`background-image` 叠在底色上；背景不铺 24px 示波格栅与周期载波轨迹，只留半透磨砂底色：`--surface` 92% + `backdrop-filter: blur(14px) saturate(1.4)`，不支持毛玻璃或 `prefers-reduced-transparency: reduce` 时退回不透明 `--surface`）；阅读进度与这排刻度融合：`.s9-frame-progress` 固定一层橙 → 紫 → 蓝渐变刻度（同一套 16/64px 刻度遮罩），同色盖片随最近滚动容器只做 `transform: translateX(0→100%)` 向右滑走（`animation-timeline: scroll(nearest block)`；合成器动画，不随滚动逐帧重绘 `clip-path`），已滚过的刻度点亮、未滚到的留灰色，减少动效或不支持 scroll-driven animation 时不点亮；首屏与切板读条同样并入这排刻度（`[data-enter='1'] .s9-frame::after` 从左往右点亮一次后淡出，时长 `--dur-slow`，同板内重渲染不重播；对应产品的 `.md-nav::after`）；一级入口按钮拉满 60px 高度，当前项 2px 行动色下划线正好压在刻度线上，并多一根 10px 高的行动色调谐指针（`::after`）。`<1280px` 整条读数屏退场（品牌 / 导航 / 工具不变）；`#board[data-view='mobile']` 再收电码副标。 |
| 移动端分工 | **【必须】** `.s9-frame-search`（`data-act="global-search"` + `aria-label="打开全站搜索：术语 / 题库 / 法规 / 页面"` + `aria-keyshortcuts="/"` + `F.icon('search')`）**桌面与移动端都可见**：桌面点击走 `S9.openGlobalSearch()` 打开 `#palette[data-mode="content"]`（静态内容）；移动预览走同一函数的屏内分支打开 `#mobile-search`（术语 / 简语 / 电码 / 公式 / 题库 / 页面法规五组静态内容 + 页面）。dock「更多」打开 185 条路由目录 Sheet（首页由站标直达，不重复列出）。顶栏搜索 icon 与 dock「更多」不共用触发者、不共用弹层 |
| 数据 | `S9.ROUTES` 是 `crates/core/src/registry.rs::MODULES` 的只读快照（`[path, title, groupKey]`），当前 186 条 / 17 个功能分组 + 5 条直链；`F.frameMorePanel()` 按快照渲染时过滤掉首页 `/`（顶栏站标直达），面板实际列出 185 条 / 17 个功能分组 + 4 条直链（含仅设计板收录的 `/battle`）；分组名与顺序写在 `MORE_GROUPS`，其第 4 列（历史代表板）只作目录展示兼容读取，不参与落板。改注册表必须重生成快照，§9 一键脚本逐条比对路径集合 |
| 落板 | `routeBoard()` 只认精确路径：按真实路径在 `S9.pages[].route` 里找板，漏板立即抛错，不按功能分组回退；186 条路由各有页面级板（28 张主路径 + 158 张 `pg_*`），每条都能点，且 `data-board` 必须是已注册板 id |
| 面板（桌面） | `F.frameMorePanel()` 走 `F.pkPanel()`，是 Picker 的宽版变体：挂 `.s9-pk-layer`、`--r3`、`--z-popover`、`S9.presence` 卸载；`S9.pkPlace()` 的 `data-pk-kind="nav"` 分支取**整条顶栏**的 rect —— 左沿与顶栏版心对齐、宽度随顶栏、6px 间隙从顶栏下沿算，高度上限 `min(620px, 视口−顶栏下沿−16px)` |
| 面板（移动端） | **【必须】** `#board[data-view='mobile']` 下 `S9.pkMount()` 把同一个面板挂到 `.s9-mobile-shell`（不是 body 层），`S9.pkPlace()` 的 `nav` 分支清空内联几何、由 CSS 用 `position: absolute; inset: 26px 10px 10px` 铺满手机屏，`z-index: var(--z-demo-dialog)` 盖过 dock，`transform-origin: center bottom`、退场 `translateY(16px)`。没有 `F.frame` 的 11 张规格 / 组件板由 `S9.render()` 在手机壳里补一份 `.s9-more-portal` 面板；`S9.moreToggle()` 直接以 dock 按钮为触发者（顶栏已无触发器），归位容器取 `.s9-frame-more` 或 `.s9-more-portal`，保证 197 张板行为一致 |
| 分区滚动 | **【必须】** 面板是 `display: flex; flex-direction: column; overflow: hidden`：`.s9-frame-more-head`（标题 / 计数 / 筛选框 / ⌘K）与 `.s9-frame-more-foot`（说明 / 按钮）`flex: none` 常驻不滚；只有 `.s9-frame-more-body`（`flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain`）滚动。滚动容器必须**包住** `columns: 4` 的 grid，而不是给 grid 自身限高 —— 分栏一旦被约束高度就会横向长出新列 |
| 内容 | 18 个分组块（`role="group"`）`columns: 4` 排布，块头是「段名 / 组名 + 条数」；每条路由一行 `path` + `title`（`role="option"`），**除首页外的 185 条一条不少**（首页 `/` 由顶栏站标与 dock「首页」直达，目录不重复列）；头尾各留一个 ⌘K 入口 |
| 筛选 | `F.input` 的 `data-more-search` 按名称 / 路径 / 分组就地过滤，隐藏行不卸载；整组无命中才隐藏组块，全无命中显示 `NO SIGNAL`；换关键词后把中间区 `scrollTop` 归零，高度变化后重调 `S9.pkPlace()` |
| 当前项 | 当前设计板 `route` 里的路径对应行 `data-on="1"` + `aria-current="page"` + `aria-selected="true"` + 「当前」文字标签（视觉 / 文字 / ARIA 三通道）；当前板不在六个一级入口时触发器 `data-on="1"` + `aria-current="true"`，沿用主导航的 2px 行动色下边线与调谐指针（仅展开面板时只换下划线，不多叠指针） |
| 触发器 | 桌面顶栏 `aria-haspopup` + `aria-expanded` + `aria-controls` 三件套；展开时 chevron 翻 180°、下边线换行动色。dock「更多」是移动端唯一触发器：`aria-haspopup="dialog"` + `aria-expanded`，`S9.moreToggle()` 置位、`S9.pkCloseAll()` 统一落回 `false`；收起时焦点还给 dock 按钮 |
| 键盘 | 复用 Picker 游标：↑↓ / Home / End 移 `data-active` 并同步 `aria-activedescendant`，Enter / Space 激活，Tab 收起，Esc 由 `S9.closeAll()` 收起；**焦点在筛选框里时方向键 / Enter 归还输入控件**，隐藏行不进游标。`S9.pkMounted()` / `S9.pkPanelFor()` / `S9.pkLayerSweep()` 的挂载点口径必须同时包含 `.s9-pk-layer` 与 `.s9-mobile-shell > .s9-pk-panel`，否则 Esc / 换板会漏掉屏内面板 |
| 关闭 | 点条目换板、点面板外、Esc、× 关闭键（`data-act="frame-more-close"`）、dock「更多」再次点击都收敛到 `S9.pkCloseAll()`；点面板内不能被当成「点外部」提前收起。屏内 Sheet 展开期带 `role="dialog"` + `aria-modal`，收起后移除模态属性并把焦点还给触发者；关闭态 `pointer-events: none` |
| 窄屏 | `width < 900px` 四列收成两列，`width < 480px` 收成单列且真实窄屏隐藏六个一级按钮（保留桌面「更多」）；断点只取 §3 登记的五档。**手机预览不按窗口宽度**：`#board[data-view='mobile']` 用容器选择器隐藏整条导航、显示 `.s9-frame-search`、强制 `columns: 1`、头部换行（筛选框独占一行、计数与 ⌘K 收起、× 显示）、页脚只留说明 |

---

### 4.8 页面覆盖口径：186 张页面级板

**【必须】** `S9.ROUTES`（`crates/core/src/registry.rs::MODULES` 的只读快照）里的**每条注册表路由都要有一个板文件**：
186 条全部是页面级板（28 条主路径 + 158 条提升的 `pg_*`），没有只表达路径归属的骨架板，一页一文件。**路径一一对应不等于数据一一对应**：每个板还必须由运行时契约给出数据来源、可得状态、空态策略，
族级仅组件参考、数据由契约解析，不按分组回退补数。逐项对照（分组 / 路由 / 标题 / 板 ID / 签名 / 板文件 / 数据契约 / 可得状态）登记在
[`s9-console-page-coverage.md §6`](s9-console-page-coverage.md)，本文只写口径，不重复清单。

- **【必须】一条路由一个板文件、一页一文件**：每条路由对应一个 `S9.B.<id>` 与一个 `pages/<id>.js`，
  `S9.pages` 共 197 张 = 186 张页面级板 + 11 张规格 / 组件板。
  同一条路由只认它的板，不允许用族级代表板或按分组回退充当覆盖。
- **【必须】`routeBoard()` 精确命中**：只认精确路径，在 `S9.pages[].route` 里找板，漏板立即抛错；
  `MORE_GROUPS` 第 4 列（历史代表板）只用于目录展示的兼容读取，不参与落板。
- **【必须】族级仅组件参考、数据由契约解析**：`S9.ROUTE_ARCHETYPES` 的 18 个功能族只作组件契约与版式复用参考，
  不能作为覆盖依据；每个板的数据来源、可得状态、空态策略一律经 `S9.routeDataContract(path, key)` 解析。
- **【必须】每条板必须经 `S9.routeDataContract` 解析数据来源**：来源只取 `S9.LAYOUT_DATA_CONTRACTS` /
  `S9.KEY_DATA_SOURCES` / `S9.ROUTE_API_SOURCES` / `S9.ROUTE_DATA_OVERRIDES` / `S9.STATIC_READ_ROUTES` 登记的值，并在每板展示
  「数据契约 / DATA CONTRACT」面板；无来源读数一律空态 `—` / `待补数据` / `待录入`，示意图形带可见
  「示意样本 · 非业务读数」，不得用路径哈希（`seed` / `pct` / `focus`）或默认值补数。短 ID 与短状态词表见
  [`s9-console-page-coverage.md §4.1 / §5.1`](s9-console-page-coverage.md)。
- **【必须】产品路由板的页面根节点带三个契约属性**：`data-route-board`（板 id）、`data-data-source`、`data-availability`。
  由 `S9.render()`（`runtime/render.js`）在渲染后统一补齐，取值来自 `S9.routeDataContract(route, key)`；页面根节点自己已经写了
  的保持原值（手写的来源描述可以比通用契约更具体）。页面**不必**再手写这三项；e2e 的设计板用例按这个契约逐板断言。
- **【必须】空态与后端降级分清**：`NO SIGNAL` 只用于空态 / 无命中 / 解码 no-signal，不等同于整页后端不可用；
  后端降级按 `DataStatusNotice` 四档文案与来源 / 时间戳呈现，不替换页内内容，也不把整页画成不可用。
- **【必须】11 张规格 / 组件板不参与路由覆盖**：`spec` `command` `kitall` `kitbase` `kitlayout` `navmenu`
  `kitpick` `kitdisplay` `kitsurface` `components` `motion` 是设计板专用（无真实路径），不计入路由板覆盖。
- **【必须】新增路由必须补三处**：`S9.ROUTES`（与注册表同步重生成）、`routePageSlug(path)` 对应的 `pg_*` 页面级板文件、
  `s9-console-design.html` 的 `<script src>` 脚本装配；§9 一键脚本静态断言 `pg_*.js` 恰好 159 个、逐条比对路径集合。
- **【必须】`sig` 只取 `S9.ROUTE_ARCHETYPES` 已有签名**：18 个功能族的 `sig` 是生成板的唯一签名来源，不新增产品 `PageSignature`；
  28 张既有主路径板沿用 `core.js` 里 `S9.pages` 的既有 `sig`。
- **【必须】参数态**（`version` / `bank` / `multi=1` / `mode=weak` 等）写在所属板的状态矩阵里，不另开板，
  也不作为免画页面级设计的理由；清单见 `s9-console-page-coverage.md §5.2`。

## 5. 命名与结构规则

### 5.1 CSS 类名

**【必须】**

- 前缀 `s9-`，小写 + 连字符；块 `s9-panel`，元素 `s9-panel-body`（`-` 后缀，不用 `__`），修饰符 `s9-panel--inset` / `s9-chip--sm`。
- 页面专属类放在 CSS 的「页面专属」分组内，不污染通用组件区。
- 同名排版类与对应工厂等价（`F.label` ↔ `.s9-label`）—— 样式只在 CSS 定义一次，引用多少次都不算重复实现。

### 5.2 `data-*` 状态词表

**【必须】**

| 用途 | 允许值 | 说明 |
| --- | --- | --- |
| 开关量 | `data-on="1" / "0"`、`data-open`、`data-checked`、`data-selected`、`data-expanded`、`data-hit` | 布尔用 `1/0` |
| 关闭态 | `data-state="closed"` | **唯一写法**；桌面浮层、Picker、Toast 统一小写 |
| 控件态 | `data-state="on" / "off" / "mixed" / "error" / "disabled" / "hover" / "active" / "focus" / "selected" / "uploading" / "done" / "idle" / "blink"` | 全小写 slug |
| 状态机（显示文案） | `IDLE` / `SCANNING` / `LOCKED` / `NO SIGNAL` | 仅用于**面板显示文字**；写入 DOM 前经 `S9.stateToken()` 转小写 |

- `data-act` 用「域-动作」：`pk-toggle`、`kit-check`、`dir-item`、`fab-close`、`theme`、`go`；新动作在 `S9.onAction` 的 `switch` 里加分支。
- `data-*` 键在 JS 里写 camelCase，由 `dataAttrs()` 转 kebab-case（`pkDecimal` → `data-pk-decimal`）；**不要**手写 `data-pkdecimal`。
- 禁止 `CLOSED` / `Closed` / `closed` 混用，禁止新增大写 DOM 状态值。

### 5.3 JS 命名空间

| 前缀 | 职责 |
| --- | --- |
| `S9.state` | 全局状态（主题、风格、日期时间、开关量…） |
| `S9.motion` | 纯 JS 计时常量（§3.4） |
| `S9.presence` | 弹层卸载延迟唯一实现 |
| `S9.stateToken` | 状态机显示值 → DOM slug |
| `S9.SCALE` | 11 档数据色阶（运行时快照，值只读 `--scale-*`） |
| `S9.pages` / `S9.B.<id>` | 板注册表 / 板函数 |
| `S9.frag` / `F.<name>` | 组件工厂 |
| `S9.onAction(act, el, ev)` | 所有 `data-act` 的唯一分发入口 |
| `ICON_PATHS` | 语义图标路径表 |

### 5.4 图标与文案

**【必须】** 语义图标走 `ICON_PATHS` + `F.iconSvg(name)` / `F.icon(name, opt)`；装饰性 SVG 带 `aria-hidden="true"`。
`ICON_PATHS` 与产品 `kit_modern/icons.rs` 的 84 个 `MIcon` 同源（2026-12 起为「S9 无线电」主题：台站 / 铁塔 / 天线 / 调谐旋钮 / S 表 / 电键 / QSL / 日志 / 电离层 / 瀑布屏等），
改产品形状必须同步本表，反之亦然（§10.2）。

**【推荐】** 设计板内文案用 `S9.t(key)` + `S9.dict`（zh / en / es 三语齐全）；面向用户的短标签、注释可直接写中文，但**同一概念只用一个词**。

> 产品代码的文案走 `t("域.词条")` 与 `docs/data/i18n.md`，与本设计板的 `S9.dict` 是两套范围，不要互相引用。

---

## 6. 交互与可访问性要求

### 6.1 状态矩阵（现行口径）

| 状态 | 组件 | 时长 | 缓动 | 视觉响应 |
| --- | --- | --- | --- | --- |
| HOVER | Button / Chip / Option / 目录项 / 图标按钮 | 120ms 位移 · 180ms 换色 | `--ease` | 箭头右移 2–3px、描边提亮 |
| ACTIVE | Button / Chip / 开关 / 折叠头 | 120ms | `--ease` | 整体下沉 2px |
| FOCUS | 全部可交互控件 | 180ms | `--ease` | `outline: 2px dashed var(--blue)` + `outline-offset: 2px` |
| SELECTED | Checkbox / Radio / Chip / 选项 / 表格行 / 页签 | 180ms | `--ease` | 勾 / 圆点 `--ease-pop` 微弹，橙左条滑出 |
| EXPANDED | 目录分组 / 下拉 / 抽屉子类 / 折叠块 | 320ms | `--ease` | chevron 旋转、FAB 三横线 → × |
| DISABLED | 全部控件 | 180ms | `--ease` | 图标 40% 不透明，去饱和 |
| ENTER / EXIT 弹层 | 面板 / 遮罩 / Toast / 气泡 / Sheet / Drawer / Modal | **180ms 进 · 120ms 出** | `--ease` | `data-state="closed"` 驱动，`presence` 卸载，关闭态不拦截点击 |
| PICKER 浮层 | Select / DatePicker / TimePicker / Popover | 180ms 进 · 120ms 出 | `--ease` | 挂 `body` 避裁切 |
| LIVE 波形 | 实时传播数据柱 | 2400ms 循环 | `ease-in-out` | 负相位行波，只跑 `transform`，滚出视口暂停 |
| LAB 传播模拟 | 首页三档传播路径 + 塔顶环波 + 接收 LED（modern UI 首屏） | 路径 2800ms（回波 3600ms）· 环波 3800ms · LED 1800ms 循环 | `linear` / `--ease-out` | 对齐 `md-lab-flow` / `md-ring-out` / `md-lab-blink`；只流当前方式 · 环波负相位错峰 · 滚出视口暂停、REDUCE 静止 |
| TOWER 简笔塔 | 窄屏预览板的简笔发射塔 | 4200ms 环波循环 | `--ease-out` | 只用于移动端预览板；首帧与降级口径同 LAB |
| PRESS 兜底 | 所有无业务动作的可点控件（`button` / `[role]`） | 涟漪 `--dur-scan` · 选中态 180ms | `--ease` | 指针涟漪 + `:active` 下沉 2px；有选中态的在组内切换，纯动作按钮给一条 Toast「已触发 · 名称」 |
| ICON | 全部语义图标 | `--ico 20px` | 1.8px 描边 / 24 网格 | 指示灯、分镜微缩不在此列 |

**【必须】** 循环动画滚出视口要停（`data-offscreen` / `data-live-off` → `animation-play-state: paused`），打印时 `animation: none`。

**【必须】每个可点控件都要有鼠标反馈。** 设计板里大量控件只演示外观（`F.btn` / `F.chip` 未传 `act`），它们仍必须响应：指针按下有涟漪与 `:active` 下沉，点击后要么切换选中态（`data-on` / `aria-pressed` / `aria-checked` / `aria-selected` / `aria-current` / `role=radio|tab|option|switch`，同组单选），要么给一条 Toast；不许出现「看起来能点、点了没反应」。兜底在 `S9.inertPress`（`runtime/interactions.js`），页面已写的 `data-act` 优先，不被兜底覆盖。

**【必须】底图类交互不许只在 aria 与提示里声明。** 地图的拖拽 / 滚轮 / 双击 / 缩放按钮 / 时间滑杆，写了 `aria-label` 或操作提示就必须有对应监听；灰线台（`/grayline`）的 `gl-*` 动作与 `[data-gl-svg]` / `[data-gl-scrub]` 监听是参考实现。

### 6.2 弹层进出场标准流程

```text
打开：clearTimeout(closeTimer) → 清 data-state → 显示 → 写入 aria-expanded="true"
      → （Picker）S9.pkMount 挂到 .s9-pk-layer 并 S9.pkPlace 定位
关闭：设 data-state="closed" + pointer-events:none → 同步 aria-expanded="false"
      → S9.presence.close(el, done) 播完 120ms 再卸载 / 归位
重开：clearTimeout(closeTimer) 取消卸载 + 清 data-state，直接淡入，不闪
```

**【必须】** 关闭路径统一收敛到 `S9.closeAll()`（`Esc`、点遮罩、`data-act="close"`、切板都走它）；打开前先关 Picker（§4.4）。

### 6.3 键盘与焦点

| 要求 | 规则 |
| --- | --- |
| 焦点环 | 元素外 2px 虚线 `--blue`，容器留 ≥4px 余量；不用 `outline: none` 抹掉 |
| 模态 | `$('#modal').setAttribute('tabindex','-1')` 后 `.focus()`；关闭归还触发者 |
| 全局键 | `Esc` 关闭全部浮层；`⌘K` 打开调谐台；`M` 切视口预览 / 桌面；`↑↓` 在结果列表移动；`1–4` 选项 |
| 焦点保持 | `S9.render()` 全量替换 `#board` 前，按 `data-*` 身份串找回同一控件（排除 `state` / `on` 等易变键），避免键盘操作被打断 |
| 关闭态 | 一律 `pointer-events: none`，不拦截点击 |

### 6.4 ARIA 契约

| 场景 | 必填 |
| --- | --- |
| 图标按钮 / 无可见标签控件 | `aria-label` |
| 表单错误 | `aria-invalid="true"`（唯一入口） |
| 弹层触发器 | `aria-haspopup` + `aria-expanded` + `aria-controls`；Select 另加 `role="combobox"` |
| 选项 | `role="option"` + `aria-selected`；`role="listbox"` 容器 |
| 日期 / 时间面板 | `role="dialog"` + `aria-label`；日历格 `aria-pressed` + 完整日期 `aria-label` |
| 开关 / 复选 / 单选 | `role="switch"` + `aria-checked`；`aria-checked="mixed"` 表半选 |
| 滑块 | `role="slider"` + `aria-valuenow/min/max` |
| 表格排序 | `aria-sort`；`data-act="…-sort"` 时同步 |
| 导航 / 当前项 | `role="navigation"` / `aria-current` |
| 模态 | `role="dialog"` + `aria-modal` |
| 装饰性 SVG / 图标 | `aria-hidden="true"` |

**【必须】** 状态变化要同步「视觉 + 文字 + ARIA」三通道；颜色不单独承载语义，灰度模式下仍可辨认。

### 6.5 对比度（WCAG AA）

**【必须】** 正文 ≥ 4.5:1，图形 / 控件边界 ≥ 3:1。现行实测：

| 组合 | 暗色 | 亮色 |
| --- | --- | --- |
| 正文 / 卡面 | 17.66:1 | 16.71:1 |
| 正文 / 页面底 | 18.52:1 | 14.87:1 |
| 次要文字 / 页面底 | 6.54:1 | 4.99:1 |
| 行动色文字 / 卡面 | 6.83:1 | 4.91:1 |
| 按钮文字 / 行动色底 | 7.03:1 | 5.18:1 |
| 焦点环 / 卡面 | 6.36:1 | 5.52:1 |

边框属装饰层级（亮色约 1.6:1），控件辨识由 ≥5.5:1 的焦点环与底色 / 文字共同保障，**不靠加重描边**。

### 6.6 降级

| 条件 | 行为 |
| --- | --- |
| `S9.isReduced()`（`data-reduce=1` 或系统 `prefers-reduced-motion: reduce`） | `--dur*` 归 1ms；`presence.exitMs() = 0`，弹层立即隐藏卸载；循环动画 `animation: none` |
| `data-anim='off'` | 首页首帧与循环动画为静态终态 |
| `@media print` | 浮层 / Toast / Picker 层 `display:none`；屏幕用淡灰底区分，不补描边；动画全关 |

### 6.7 受控例外登记

**【必须】** 以下项目是有意偏离通用工具 UI 模板的例外，改动前先读本节；未登记的同类元素一律按「零装饰 / 零字符图标」处理。

| 例外 | 归属 | 为什么保留 | 约束 |
| --- | --- | --- | --- |
| 首页氛围层（极光 / 月盘 / 卫星 / EME 去回程 / 环波 / 山峦 / 扫描线） | 品牌视觉语言，对齐 `docs/ui/modern.md` 的 atmosphere 与 `.md-ring-wave` | S9 值机台的「在台」感是站点辨识度，不是随手装饰 | 全部 `pointer-events:none`，不压文字 / 数值；循环层由 `data-offscreen` 在滚出视口时置 `animation-play-state:paused`；`data-reduce=1` / `data-anim='off'` / `prefers-reduced-motion` 归静态终态；打印 `animation:none` |
| `--violet` 的柔光 | 氛围层专用色 | 只服务上一条品牌光晕 | 覆盖面积 <5%，不承载状态语义，不用于文字 / 控件；状态色仍只有橙 / 蓝 / 绿 / 红 / 金 |
| 页头仪器条（底边调谐刻度 / S 表 / VFO 读数屏 / 电码副标） | 品牌视觉语言，同上「S9 值机台」 | 页头是全站辨识度的一部分：刻度尺、S 表与 VFO 读数让每一页的站点顶栏都像电台前面板 | 只作展示：整组 `aria-hidden="true"`、不响应点击（导航 / 工具按钮照常）；底边刻度只用 token、不承载信息；不承载业务读数，VFO 只按一级入口切示意波段；`<1280px` 与手机壳内整条读数屏退场，不改变 60px / 46px 高度与版心对齐；只用 token，不新增循环动画 |
| 图标描边 1.8px / 20px 光学尺寸 | `ICON_PATHS` + `F.iconSvg` | 与 `kit_modern::MIcon` 同源，见 §6.1 | 全站统一；按钮内联图标用 `.s9-ico-inline` 14px，不混用两套尺寸 |
| `--z-*` 12 档 | `:root` | 设计板要覆盖 FAB 遮罩 / Sheet / Picker / Toast 等叠层 | 取号只在 `:root`，组件不写裸数字 |
| 密集数据格（热力格 / 日历格 / 色板 / 分页 / 图表柱 / 答题卡） | 触摸目标下限 | 密集格靠紧凑保「一屏可见」，不套 44pt 触控目标 | 桌面与移动端一致：密集格 ≥28–30px（答题卡 28px、热力格 / 日历格 / 色板 30px）；控件高度全局统一、移动端不增高（§3.2） |

**【必须】移动端安全区**：设计板的 `.s9-mobile-shell` / `.s9-mobile-screen` / `.s9-mobile-dock` 用 `--safe-*`
（四方向 `env(safe-area-inset-*, 0px)`）示范容器写法；桌面浏览器 inset 为 0，不改变预览几何。
落地到 `crates/app` 时顶栏取 `--safe-top`、底部 dock 取 `--safe-bottom`、左右取 `--safe-left/right`，
并保留「无 env 支持时 0px」兜底，不硬编码状态栏高度。

**【必须】中文文本 ≥12px**：`--text-xs` 是中文标签 / 提示 / 表格的下限，10px 阶梯只留给纯英文 / 数字的仪器微标签。
`S9.enforceMinFont()` 在每次 `S9.render()` 后按叶子节点兜底，修正数量写到 `#board[data-small-cjk]` 供自检读取。

**【必须】图标**：功能性 UI 图标一律走 `F.iconSvg`（inline SVG、`currentColor`、`aria-hidden`）；键帽文案
（`⌘K` / `↵` / `↑↓`）、数学符号、流程说明箭头与数据等级读数不在此列；分镜微缩示意同样用 `F.iconSvg`。表格排序箭头与流程连接箭头用 CSS 绘制，不用字符。

---

## 7. 常见场景：正例 / 反例

以下反例均来自本设计板已经修掉的真实问题，**不要重新引入**。

### 场景 1 · 表单输入

❌ 页面里手写原生控件（含浏览器原生下拉）：

```html
<div class="s9-field"><label>执照等级</label><select class="s9-input s9-select">…</select></div>
```

✅ 全部由工厂生成，`Select` 与 `Select`/`SimpleSelect` 共用弹层引擎：

```js
${F.field({
  id: 'kb-level', label: '执照等级', headExtra: 'SELECT',
  control: F.select({ id: 'kb-level', invalid: true, value: '请选择等级',
    options: ['请选择等级', 'A 类', 'B 类', 'C 类'] }),
  error: '请选择执照等级 · 红描边由 aria-invalid 驱动',
})}
```

> 为什么：`F.field` 保证 `for`/`id` 配对；`F.select` 是 `role="combobox"` 的弹层组件，不是系统下拉；错误态只认 `aria-invalid`。

### 场景 2 · 日期与时间选择

❌ 固定写死 42 格、无年份入口、时分共用一个滚动容器、字符箭头当图标。
✅ `F.pkCalendar()`（年月导航 + 12 年一页年份视图，按 `new Date(y,m,1)` 重算溢出日，回填 `YYYY-MM-DD`）、`F.pkClock()`（时 24 / 分 12 各自 `overflow-y:auto` + `overscroll-behavior: contain`）、触发器用 `F.iconSvg('calendar')` / `F.iconSvg('clock')`。

> 打开时把两个选中项分别滚到各自列中央；点选只在该列内切 `data-on` 并回填 `HH:MM`。

### 场景 3 · 图标

❌ CSS 伪元素画 `content: '▾'`，或页面里手拼 `<svg><path d="…">`。
✅ `F.icon('chevron', { chevron: true })` / `F.iconSvg('chevronLeft')`，路径登记在 `ICON_PATHS`，装饰性图标带 `aria-hidden="true"`。

### 场景 4 · 面板层级

❌ `.s9-panel` border + `.s9-panel--inset` 的 `box-shadow: inset 0 0 0 1px` + `.s9-scope` 自己的 border（三层线）。
✅ 只保留容器一层 `border`；屏幕靠 `--screen-bg` + `--screen-shadow` 柔和内凹；`PEAK` 标签改实心行动色块而不是橙框。

### 场景 5 · 弹出面板定位

❌ 绝对定位贴在触发器下，`top: calc(100% - 1px)`、下方两角圆角、被祖先 `overflow:hidden` 裁掉。
✅ 挂 `body` 的 `.s9-pk-layer`（`--z-popover`），按 `getBoundingClientRect()` 定位、留 6px 间隙、四角 `--r3`、空间不足上翻、滚动 / resize 重定位。

### 场景 6 · 关闭动画

❌ `el.hidden = true` / `el.remove()`（直接消失，或「愣 120ms 再突然消失」）。
✅ `S9.presence.close(el, done)` + `data-state="closed"` + `pointer-events:none`；桌面四个浮层各自有 `closed` 规则（overlay 淡出、palette/modal `s9-pop-out`、drawer `s9-drawer-out` 右移淡出）；`hidePortals()` 清掉状态，重开不套用退场动画。

### 场景 7 · Toast

❌ `setTimeout(() => el.remove(), 1800)`，无退场；`s9-rise` 的 `transform` 还覆盖水平居中的 `translateX(-50%)`。
✅ `S9.toast()` 停留取 `S9.motion.toastDwell`，退场走 `presence`；`s9-toast-in` / `s9-toast-out` 用独立 `translate` / `scale`，不碰 `transform`。

### 场景 8 · 循环动画属性

❌ `animation` 改 `height` / `left`（每帧布局重排）；JS 每 3s 随机写 `style.height` 造成跳变；21 根柱子用正值 `animation-delay` 逐根排队启动。
✅ 纯 CSS `s9-live-wave` 行波只改 `transform: scaleY()`，按卡片 / 列算**负相位**；主视觉循环层只改 `transform` / `opacity` / `stroke-dashoffset`；JS 只轮换峰值卡与 UTC 时钟，不碰 `height`。

> 判据：循环动画不得触发逐帧布局；用 CDP `LayoutCount` 前后对比应接近基线。

### 场景 9 · 主题换肤

❌ 组件里写死 `#020306`（示波屏）、`rgba(111,140,255,.12)`（柱底）、`#100604`（FAB 图标）、`#fff`（卡面）；切主题调 `S9.render()` 重建 DOM。
✅ 全部取 `--screen-*` / `--bar-*` / `--on-accent` / `--surface`，亮色块覆盖；`case 'theme'` 只调 `S9.syncChrome()`，颜色走 `--tr-theme` 180ms，默认档从点击处圆形揭示（降级时回退 180ms 颜色过渡）。

### 场景 10 · 开关

❌ 刻度用 `repeating-linear-gradient(…5px)` 除不尽滑块宽度；ON 态只改外框 `border-color`。
✅ `F.switchButton` 生成 3 条 `<i>` 刻度 + `justify-content: space-evenly` 四等分；ON 态同时换外框、轨道底 `--wash`、拨片 `--accent`、刻度 `--on-accent`。

### 场景 11 · 七段读数

❌ `<span class="s9-seven-ghost">88.888</span>` + `<span class="s9-seven-value">14.200</span>` 坐标完全重叠，放大后重影毛边。
✅ `F.seven(value, opt)` 只输出一层；暗段质感由屏底与微光承担，`data-freq` / `data-exam-timer` 仍挂在这层上供 JS 就地更新。

### 场景 12 · 状态词表与裸值

❌ 桌面浮层 `data-state="CLOSED"` 与 Toast / Picker 的 `closed` 两套写法；`z-index: 21`；`animation: … 900ms`；11 档色阶数组复制两份。
✅ DOM 状态统一小写 slug（显示文案经 `S9.stateToken` 转大写）；层级取 `--z-*`；时长取 `--dur-*` / `S9.motion`；色阶值只由 `--scale-*` 定义，JS 侧只有 `S9.SCALE` 一份快照。

### 场景 13 · 首页传播模拟（跨体系复用）

❌ 设计板自造一套简笔塔或只把旧发射塔场景留在首屏：三角塔 + 两条橙色弧 + 频率刻度，与 modern UI 现在的传播模拟（读数条 / 三档路径 / 可调控制条）完全不是一回事；**只把环波时长抄过来不算复用**。
✅ 整套复刻 `crates/app/src/kit_modern/home/propagation_lab.rs` 与 `lab_readout.rs` 的场景几何：几何仍是首屏自己的大圆底盘 / 竖轴 / 虚线内圈 / 月晕 / 电离层 / 远山 / 地平线 / 发射塔 / 双接收机，三条路径只用 `opacity` 与 `stroke-width` 分清主角。**首页上半布局参考 PIXEL PRESS 首页**：左栏文案 `1.02fr / 1fr` 顶对齐纵排（kicker → 主张 → 导语 → 主次操作 → 三灯 → OPERATOR 经验条 → 传播方式图例 → 锚底的 BAND 题库行：A/B/C 类 + 版本下拉 + 刷新键），右栏传播模拟 `max-width: 460px` 顺序竖排 —— 标题与实时状态（左标题、右状态）→ 四列读数（示意覆盖 / 路径损耗，其下一行带 `@ 参考距离` / 波长 / 质量）→ 场景 → 方式与昼夜两组 chip（左右分布）→ 三列滑杆 → 参考距离说明，不再把控制条压在插画上；场景 `viewBox="0 20 420 210"`（2:1 宽画幅；正圆底盘 / 虚线内圈 / 月晕 / 环波按画幅收小半径完整落在画布内，不拉成椭圆、不靠容器上下硬裁切），桌面 240px，`<1024` 按 2:1 跟随列宽 / 手机档整行宽度自适应；首屏两栏在桌面档（≥1024）与 900–1023 保持并排（900–1023 列距 20px、`<1024` 滑杆标签 / 数值纵排），640–899 窄平板改单列 + 专用布局（文案拆「主张 + 右侧信息栏（操作员 / 图例）」、BAND 行通栏；传播模拟左场景 + 右「方式/昼夜 + 三根滑杆纵排」，读数四列通栏），`<640` 手机档单列、传播模拟取消 `max-width: 460px` 居中且与文案同宽铺满整行，手机读数两列、滑杆三列保留。`F.propLab()` 出标记：三根参数滑杆走通用 `F.slider`（同 `.s9-slider` 几何、`role=slider` 与 `aria-valuenow/valuetext`，不写原生 `<input type="range">`），发射塔组引用带序号的 `-mast` 渐变描边；数值由 `pages/home.js` 的 `S9.lab*` 按 `ham_web_core::propagation` 同一套公式现算；渐变 id 带序号避免打印栈副本重复；`F.tower()` 只留给窄屏预览板。
> 循环层：当前方式的路径流动 2.8s（回波虚线 3.6s）、塔顶环波 3.8s（`--ease-out`、负相位错峰）、接收 LED 1.8s 呼吸。拖动 / 键盘操作共享滑杆只经 `S9.dragSlider` / `S9.stepSliderByKey` → `S9.labSetRange` → `S9.syncSliderDom` 改文本与几何属性，不重建整板；统一滚出视口暂停、REDUCE / `data-anim='off'` 静止、打印栈不参与。浅色按 modern UI 同档规则降辉光 / 提线稿对比。改 modern UI 首屏时，本设计的 SVG、`S9.lab*`、token、状态矩阵与 §3.4 / §4.2 / §6.1 要一起跟。

---

## 8. 可复制模板

### 8.1 一组表单

```js
${F.field({ id: 'call', label: '呼号 / CALLSIGN', headExtra: '必填',
  value: 'BA4ST', hint: '大写字母与数字，不含空格' })}
${F.field({ id: 'freq', label: '频率', headExtra: 'MHz',
  control: F.inputAddon({ id: 'freq', value: '14.200', addon: 'MHz' }),
  hint: '1.8 – 28 MHz · 等宽 tabular-nums' })}
${F.field({ id: 'note', label: '值机备注', headExtra: 'TEXTAREA',
  control: F.textarea({ id: 'note', placeholder: '记录通联情况…' }) })}
```

### 8.2 弹层式 Select（带分组）

```js
${F.select({
  target: 'band-select', value: '14.200 MHz · 20 m',
  groups: [
    { label: '常用波段', items: [
      ['7.050 MHz · 40 m', '', false],
      ['14.200 MHz · 20 m', 'checked', false],
      ['21.200 MHz · 15 m', '', false],
    ] },
    { label: '其他', items: [['430.000 MHz · UHF', '', true]] },
  ],
})}
```

### 8.3 日期 / 时间浮层

```js
${F.pkPop({
  target: 'pk-date', key: 'date', icon: 'calendar',
  text: `${S9.state.pkYear}-${pad(S9.state.pkMonth + 1)}-${pad(S9.state.pkDay)}`,
  triggerAttrs: 'aria-haspopup="dialog" aria-expanded="false"',
  panelAttrs: 'role="dialog" aria-label="选择日期"',
  content: F.pkCalendar(),
})}
${F.pkPop({
  target: 'pk-time', key: 'time', icon: 'clock',
  text: `${pad(S9.state.pkHour)}:${pad(S9.state.pkMinute)}`,
  triggerAttrs: 'aria-haspopup="dialog" aria-expanded="false"',
  panelAttrs: 'role="dialog" aria-label="选择时间"',
  content: F.pkClock(),
})}
```

> 只要由 `F.pkPop` 生成 `data-act="pk-toggle"` 触发器与面板，`S9.onAction` 会自动完成挂载、定位、开合、回填与退场，无需另写 JS。

### 8.4 新页面板

```js
// 1) 注册表加一行（sig 取已有页面签名）
S9.pages.push({ id: 'demo', group: '全局与组件', title: '示例板',
  route: '/demo', sig: 'board', note: '…' });

// 2) 板函数：S9.render 负责 F.head(p) 与 .s9-board-body 外壳
S9.B.demo = () => `
  ${F.frame()}
  <div class="s9-page">
    ${F.panel('读数', '副标题', `
      ${F.readout('中心频率', '14.200', 'MHz')}
    `, { attrs: S9.attrI(1) })}
  </div>`;
```

### 8.5 新增动画

```css
/* :root 先取号，组件不写裸毫秒 */
--dur-new: 480ms;

.my-block { animation: s9-new var(--dur-new) var(--ease) both; }
@keyframes s9-new { from { opacity: 0; transform: scaleY(.96); } }
```

```js
// 纯 JS 计时登记到 S9.motion，不在逻辑里写数字
S9.motion.newDwell = 900;
```

> 循环动画：只改 `transform` / `opacity`；多元素用负相位；滚出视口加 `animation-play-state: paused`；打印与 REDUCE 归零。

### 8.6 新增状态

```js
// DOM 值小写 slug；显示文案大写仪器字经 stateToken 转换
el.dataset.state = 'selected';
label.textContent = 'SELECTED';
el.setAttribute('aria-pressed', 'true');   // 三通道里的 ARIA
// CSS 只认小写选择器
// .s9-chip[data-state='selected'] { … }
```

---

## 9. 验收清单

**提交前逐项打勾：**

- [ ] `【必须】` 语法：`s9/src/` 下每个 JS 文件 `node --check` 通过；装配入口引用的模块与跨板共享脚本都存在。

  ```bash
  find docs/design/modern/s9/src -name '*.js' -print0 | xargs -0 -n 1 node --check
  ```

- [ ] `【必须】` 源码扫描零裸值：无 `z-index: <数字>`、无 CSS 裸毫秒、无 `[data-state='<大写>']`、无硬编码 `--scrim` / `--shadow-pop` 值、无 `!important` 声明、无原生 `<select>` 标签、不用 `repeating-linear-gradient` 画控件刻度（开关刻度用 3 条 `<i>` + `space-evenly`；装饰虚线 / 斜纹允许，见 §7 场景 10）。

- [ ] `【必须】` 单一来源：11 档色阶数组只有 `S9.SCALE` 一份；时长只在 `:root` / `S9.motion`；`CLOSED` 不出现在 DOM 状态赋值里。
- [ ] `【必须】` 数据支持契约：186 张页面级板逐条经 `S9.routeDataContract` 解析，每板展示「数据契约 / DATA CONTRACT」面板；
  板内不得出现路径哈希造数（`seed` / `pct` / `focus` 等业务读数）；读数必须有来源、可得状态与空态策略，
  无来源时是空态 `—` / `待补数据` / `待录入` 或带可见「示意样本 · 非业务读数」标注（逐项矩阵见 `s9-console-page-coverage.md §6`）。
- [ ] `【必须】` 主板读数必须有来源：186 张页面级板里的 `F.stat` / `F.readout` / `F.meter` 必须带 `data-source` / `data-contract`，或同屏可见「示意样本 · 非业务读数」；逐板核对同屏是否有契约面板或示意标注。新增路由若暂时只有骨架兜底，该板禁止业务读数（`S9.PAGE_LEVEL_BOARD_IDS` 之外的 `pg_*` 板里 `grep -n "F\.stat\|F\.readout\|F\.meter"` 应为空）。
- [ ] `【必须】` 每个读数必须回答「来自哪张表 / 哪个接口 / 哪个本地 key」；答不出来就改成空态或删掉，不接受「默认值补数」。
- [ ] `【必须】` 全部页面板（`S9.pages.length`，当前 197）都渲染出非空 `.s9-page`，控制台 `0 errors` / `0 pageerror`。
- [ ] `【必须】` 全 `data-act` 逐一点一遍，0 报错；移动端 360px × 全部板无横向溢出；打印页数等于板数。
- [ ] `【必须】` 鼠标反馈：每张板逐板 hover / 按下 / 点击可点控件，hover 必须有可见变化、按下必须下沉 2px、
  点击后必须出现选中态或 Toast（无 `data-act` 的控件由 `S9.inertPress` 兜底，不许「看起来能点、点了没反应」）；
  地图的拖拽 / 滚轮 / 双击 / 缩放三键、时间滑杆必须与 `aria-label` 和操作提示一致（参考 `/grayline` 的 `gl-*` 与 `pg_muf` 的 `muf-*`）。
- [ ] `【必须】` 浮层：Picker 四角 `--r3`、与触发器 6px 间隙、不重叠、10 层祖先 `overflow:hidden` 仍可命中；四个桌面浮层关闭都播 120ms 退场且 `pointer-events:none`；REDUCE 立即卸载。
- [ ] `【必须】` 顶栏「更多」（§4.7）：`S9.ROUTES` 与注册表路径集合逐条一致、每条都能落板、筛选 / 清空 / 无命中三态、**滚动时头尾 rect 不动且只有 `.s9-frame-more-body` 的 `scrollTop` 变化、无横向溢出**、焦点在筛选框时方向键不被抢、↑↓ / Enter / Esc / 点面板外。
- [ ] `【必须】` 移动端「更多」（§4.7）：360 / 390 / 480px 三档下**顶栏没有「更多」**、只有 dock 最右那一个能打开**同一份 185 行**目录（首页不重复列）；面板挂 `.s9-mobile-shell` 且不进 body 层、单列、头尾固定在滚动时不动、无横向溢出、× / Esc 可收起且焦点归还 dock 按钮；197 张板（含 11 张无 `F.frame` 的规格板）逐一打开无报错、`#frame-more-panel` 在每板恰好一份。
- [ ] `【必须】` 移动端顶栏搜索 icon（§4.7）：三档下 `.s9-frame-nav` 为 `display:none`、`.s9-frame-search` 可见且有 `aria-label`，点击打开的是屏内 `#mobile-search`（全站搜索：静态内容 + 页面）而不是路由目录；桌面该 icon 隐藏、`⌘K` 键帽保留。
- [ ] `【必须】` 页头仪器条（§4.7）：≥1280px 桌面显示 S 表（9 格 + `S9`）与 VFO 读数屏（频率 / 波段 / 模式随一级入口切换，整组 `aria-hidden="true"` 不响应点击）；<1280px、`#board[data-view='mobile']` 手机壳与 `<768` 嵌入页只留品牌 + 导航 / 工具，无横向溢出；页头高度仍为 60px（手机壳 46px）；当前项下划线压在底边刻度上并带调谐指针，「更多」仅展开时只换下划线、不叠第二根指针；页头背景为半透磨砂底色（不支持毛玻璃或 `prefers-reduced-transparency: reduce` 时退回实心）与底边刻度（不铺示波格栅与载波轨迹，导航焦点 / 悬停 / 文字不被遮挡，亮暗主题均可辨）。
- [ ] `【必须】` 状态与表单：`Field` 的 `for`/`id` 全配对；错误态只由 `aria-invalid` 驱动；Select 选中后清除错误态与 `aria-invalid`；`aria-expanded` 随开合同步。
- [ ] `【必须】` 双主题：亮色非纯白、暗色近黑；遮罩 / 阴影 / FAB / 数据柱随主题换肤；主题切换不重建 DOM（打标记验证）、从点击处圆形揭示（560ms，减少动效 / 不支持 View Transition 时回退 180ms 颜色过渡）。
- [ ] `【必须】` 资源与标注：从仓库根起服务时 4 个字体文件（5 条 `@font-face`，Mono 分 400 / 600）全部 200、`document.fonts` 无 `error`；
  `:root` / 浅色主题块的每个文字色组合都有 `/* a11y: … */` 注释；交互控件里不再出现 `◎ ▦ ≋ ▣ ⚙ ✕ ▶ ● ★` 这类字符图标。
- [ ] `【必须】` 可读性：中文文本无 <12px（看 `#board[data-small-cjk]` 与实测）；主要控件 ≥24px，控件高度全局统一（桌面 = 移动端，不增高）；
  静置态 axe（WCAG 2.1 AA）`violations` 为 0（渐变背景产生的 `incomplete` 不算）。
- [ ] `【必须】` 页头右栏与示意 SVG（§3.8）：`<1024px` 右栏卡片铺满页头整宽，`1024px` 默认恢复桌面布局，仍纵排的例外按 §3.8 验收；按 `maxH` 登记的页头示意 SVG 的 `viewBox` 宽度随宽度变化、渲染高度 ≤ `maxH`、无横向拉伸 / 无溢出；`fit: 'box'` 小图（含远征条）的 `preserveAspectRatio` 属性为 `null`、`viewBox` 宽高比跟随盒子、`getScreenCTM()` 横纵缩放一致、月牙 / 卫星 / 条形等正形图元尺寸不随宽度变化；固定比例小图的 `viewBox` 宽高比与元素盒宽高比一致（地图按 `meet` 例外）；全量扫描无 >8% 比例不符与拉伸；新增 SVG 已登记 `specs` / 固定比例表并同步本表与 §9。
- [ ] `【推荐】` 亮 / 暗关键区域截图目检；改动动效时按发布构建口径测量帧率与首帧。

**一键自检脚本**（在仓库根目录执行，可整段复制）：

```bash
python3 - <<'PY'
import re
from pathlib import Path

base = Path('docs/design/modern')
entry = (base / 's9-console-design.html').read_text(encoding='utf-8')
links = re.findall(r'<link rel="stylesheet" href="([^"]+)">', entry)
scripts = re.findall(r'<script src="([^"]+)"></script>', entry)
# 跨板共享脚本也要检查路径，但不计入 s9/ 内的模块数。
modules = [s for s in scripts if s.startswith('s9/src/')]
assert len(links) == 18 and len(modules) == 336, (len(links), len(modules))
assert sum(s.startswith('s9/src/fragments/') for s in modules) == 130, '组件工厂数不符'
for rel in links + scripts:
    assert (base / rel).is_file(), '缺模块文件: ' + rel

# 186 条路由各有页面级板：28 张主路径板（含沿用 pg_ 命名的 pg_license_html）+ 158 张由 routePageSlug(path) 生成
assert len(list(Path('docs/design/modern/s9/src/pages').glob('pg_*.js'))) == 159, '缺路由板文件'

# 未提升的 pg_* 板（新增路由先留骨架时才会出现）禁止业务读数；已提升的页面级板按主板规则放行。
constants_src = Path('docs/design/modern/s9/src/constants.js').read_text(encoding='utf-8')
start = constants_src.index('const PROMOTED_PAGE_BOARDS')
promoted_pg = set(re.findall(r"'(pg_[^']+)'", constants_src[start:constants_src.index(']);', start)]))
for file in Path('docs/design/modern/s9/src/pages').glob('pg_*.js'):
    if file.stem not in promoted_pg:
        assert not re.search(r'F\.(stat|readout|meter)\(', file.read_text(encoding='utf-8')), f'骨架板禁止业务读数：{file.name}'

# 按装配顺序聚合，等价于拆前的单个 <style> / <script>
css = re.sub(r'/\*.*?\*/', '', '\n'.join((base / r).read_text(encoding='utf-8') for r in links), flags=re.S)
js = '\n'.join((base / r).read_text(encoding='utf-8') for r in scripts)
assert not re.search(r'z-index:\s*\d', css), '裸 z-index'
assert not re.search(r'(animation|transition)[^;]*\b\d+(\.\d+)?m?s\b', css), '裸毫秒'
assert not re.search(r"\[data-state='[A-Z]", css + js), '大写 DOM 状态'
assert '!important' not in css and '<select ' not in js
# 页面板不得绕过控件 / 面板 / 语义块工厂：按钮、Chip、输入、面板壳、读数卡都只从 F.* 出来
page_src = '\n'.join(p.read_text(encoding='utf-8') for p in Path('docs/design/modern/s9/src/pages').glob('*.js'))
assert not re.search(r'<button[^>]*class="s9-(?:btn|chip)', page_src), '页面手写按钮 / Chip'
assert not re.search(r'<input\b', page_src), '页面手写 input'
assert not re.search(r'class="s9-panel[" ]', page_src), '页面手写面板壳'
assert not re.search(r'S9\.\w+Readout = \(value, unit, label, sub, tone\)', page_src), '页面复制读数构造器'
assert 'navigator.clipboard' not in page_src, '页面直调剪贴板'
assert 'navigator.clipboard' not in Path('docs/design/modern/s9/src/runtime/actions.js').read_text(encoding='utf-8'), '动作分支直调剪贴板'
assert not re.search(r'<svg\b(?![^>]*aria-hidden)(?![^>]*role="img")[^>]*>', page_src, re.S), '内联 SVG 缺无障碍属性'
# 控件刻度不用 repeating-linear-gradient 画（§7 场景 10）；装饰虚线 / 斜纹允许
tick_gradient = re.findall(r'([^{}]*)\{[^{}]*repeating-linear-gradient[^{}]*\}', css)
assert not [sel for sel in tick_gradient if re.search(r'(switch|toggle|tick)', sel, re.I)], '控件刻度使用了 repeating-linear-gradient'

# 逐页板只按数据契约取数，不残留路径哈希造数
core_src = Path('docs/design/modern/s9/src/core.js').read_text(encoding='utf-8')
route_page = core_src[core_src.index('S9.routePage ='):]
assert 'S9.routeDataContract' in core_src, '缺数据契约解析器'
assert 'seed' not in route_page, '逐页板不得用路径哈希生成业务读数'
assert 'F.stat(String(pct)' not in route_page and 'F.bars(' not in route_page, '逐页板不得残留虚构读数'

# 顶栏「更多」的路由快照必须与能力注册表逐条一致（§4.7）
reg = Path('crates/core/src/registry.rs').read_text(encoding='utf-8')
mod = reg[reg.index('pub const MODULES'):reg.index('pub fn', reg.index('pub const MODULES'))]
reg_paths = set(re.findall(r'path:\s*"([^"]+)"', mod))
start = js.index('S9.ROUTES = [')
snap = js[start:js.index('];', start)]
html_paths = re.findall(r"\['([^']+)',\s*'[^']*',\s*'[A-Za-z]+'\]", snap)
assert len(html_paths) == len(set(html_paths)) == len(reg_paths), '路由快照条数 / 去重不一致'
assert set(html_paths) == reg_paths, '路由快照与注册表不一致：' + ','.join(sorted(reg_paths ^ set(html_paths))[:5])
print(f'模块自检通过 · CSS {len(links)} / JS {len(modules)} 个文件 · 路由 {len(html_paths)} 条与 registry.rs 一致')
PY
```

> 本地预览（在仓库根目录）：`python3 -m http.server 8765 --bind 127.0.0.1`，打开 `http://127.0.0.1:8765/docs/design/modern/s9-console-design.html`。Playwright 可从 `e2e/node_modules` 加载（`@playwright/test`），断言覆盖上面的渲染 / 交互 / 层级 / 主题 / 移动端 / 打印项。

---

## 10. 更新与维护

### 10.1 单一来源清单

| 事实 | 唯一权威 | 其它地方 |
| --- | --- | --- |
| 主题色、层级、时长、遮罩、阴影、圆角、字体 | `:root` + `html[data-theme='light']` | 组件只 `var(--…)` |
| JS 计时 | `S9.motion` | `S9.presence.exitMs()` 引用 `exit` |
| 卸载延迟 | `S9.presence` | 四个浮层 / Picker / Toast 共用 |
| DOM 状态词表 | `S9.stateToken` + §5.2 | 显示文案可大写 |
| 控件实现 | `F.*` / `S9.frag` | 页面只调用 |
| 图标路径 | `ICON_PATHS` | `F.icon*` 引用 |
| 数据色阶 | `--scale-*` 定义值、`S9.SCALE` 运行时快照 | `F.scaleSwatches` 引用；换肤由 `S9.refreshScale` 刷新 tooltip |
| 页面清单 | `S9.pages` | `F.head` / 打印栈 / 导航都读它 |
| 动作分发 | `S9.onAction` | `data-act` 只声明名字 |
| 规则全文 | **本文件** | 设计板 `kitall` 09 表是摘要 + 指针 |

### 10.2 改动同步矩阵

**【必须】设计板 ↔ 真实产品页的 UI / 交互双向同步**：不论改动发生在设计板（S9 / PIXEL PRESS）还是真实产品页（`crates/app/` 的现代风 / 像素风），只要涉及 UI 或交互 —— 版式、组件、状态、动效、交互行为 —— 都在同一次改动里同步到另一侧，保持两边的 UI 与交互设计统一，不得只改一边留待以后。设计板专用说明块（版式状态 / 数据契约 / 族级参考、`STATIC · SIG` 徽标等）与 `s9-*` / `md-*` 类名仍各归各侧（§1.1、[`docs/ui/modern.md`](../../ui/modern.md) §5.3）。

| 改了什么 | 必须同步 |
| --- | --- |
| 改设计板或产品页的 UI / 交互（版式、组件、状态、动效、交互行为） | 另一侧同步：设计板 ↔ 真实产品页，保持两边的 UI 与交互设计统一（见本节开头） |
| 新增 / 改 token 值 | `:root`、亮色覆盖、`kitall` 09 契约表、本文档 §3、截图基准 |
| 新增 / 改动画档 | `:root` 或 `S9.motion`、`components` 状态矩阵表、本文档 §3.4 / §6.1 |
| 新增 / 改浮层 | `--z-*` 取号、`S9.closeAll` / `open*` 的 `CLOSED` 处理、`hidePortals` 清状态、本文档 §4.4 / §6.2 |
| 新增 / 删 `F.*` 工厂 | 工厂区、页面调用点、`kitall` 08 实时扫描表（自动）、本文档 §4.2 |
| 新增状态值 | `S9.stateToken` 映射（若来自状态机）、CSS 小写选择器、本文档 §5.2 |
| 新增页面板 | `S9.pages`、`S9.B.<id>`、页面签名、打印栈（自动）、本文档 §4.6 若规则变化 |
| 改顶栏「更多」路由目录 | `crates/core/src/registry.rs::MODULES` → `S9.ROUTES` 快照、`MORE_GROUPS`、`F.frameMore*`、`.s9-frame-more*` / `.s9-frame-search` 样式、`S9.pkPlace()` / `S9.pkMount()` / `S9.pkMounted()` 的 `nav` 分支、`S9.moreToggle()`、`.s9-more-portal`、§9 路径集合比对、本文档 §4.7 |
| 改页头仪器条（刻度 / 背景格栅与载波 / S 表 / VFO） | [共享路由映射](../board-shell.md#2-导航口径)、`.s9-frame`（含 `.s9-frame-progress` 刻度进度与 `::after` 切板读条）/ `.s9-frame-rx` / `.s9-frame-vfo*` / `.s9-frame-sig*` / `.s9-frame-brand-*` / `.s9-frame-nav` 样式、`responsive.css` 的 `<1280` 收读数条与手机壳 / 嵌页收起规则、本文档 §4.7 / §6.7 / §9、`s9-console-design-structure.md` §3.3 / §4.1；S9 样式有改动时重跑 `node docs/design/pixel/press/tools/press.mjs` 同步 Pixel 生成物 |
| 改主题 / 视觉语言 | `:root` + 亮色块、本文档 §3.1、`s9-console-ui-prompts.md` 的**意图描述**（不要求同步取值，见 §1.3） |
| 新增 / 改页头右栏图例或示意 SVG | `docs/design/responsive-svg.js` 的 `specs` + `draw(vw)`、本文档 §3.8、§9 验收；落地产品同步 `crates/core/src/page_head_svg.rs` + `kit_modern::use_box_width` + `docs/ui/modern.md` §3 + 页面 e2e |
| 改 modern UI 首屏传播模拟 | `F.propLab()` 的 SVG 与读数 / 控制标记、首页首屏两栏与传播模拟顺序排布（对齐 PIXEL PRESS）、`F.slider` 通用滑杆（`.s9-slider`）与 `S9.syncSliderDom` / `S9.dragSlider` / `S9.stepSliderByKey`、`S9.lab*` 公式与预设、`--dur-lab-*`、`s9-lab-flow` / `s9-lab-blink` 关键帧、`.s9-lab-*` 样式、`components` 状态矩阵、本文档 §3.4 / §4.2 / §6.1 / §7 场景 13 |

### 10.3 新增流程

1. 先查 §4.2 / §0，确认没有同形态工厂与同语义 token。
2. 在**唯一来源**处登记（不是先写页面再补 token）。
3. 页面只调用工厂、只引用 token、只写小写 `data-*`。
4. 补齐三通道：视觉 + 文字 + ARIA（§6.4）。
5. 跑 §9 验收清单；涉及动效的补测帧率与降级。
6. 同一次改动里更新本文档与 `kitall` 09 摘要表 —— **改代码的同一次提交里改文档**。

### 10.4 修订方式

- 本文档只写「现在该怎么做」；不记录改前 / 改后快照、批次流水账、试错过程（那些写进提交说明）。被推翻的做法若仍有教训价值，抽成 §7 的一条反例，不保留时间线。
- 修订时在 §1.3 的裁决顺序内确认新事实源；改变边界 / 取舍时同时更新 §1.1、§1.4、§2 相关原则。
- 数字与清单尽量交给源码对账：工厂数、板数、色阶数、层级值都能从 `Object.keys(S9.frag)` / `S9.pages.length` / `S9.SCALE.length` / `getComputedStyle` 取到，不在文档里手数后长期不更新。

### 10.5 落点说明

本文件与 `s9-console-design.html` / `s9-console-ui-prompts.md` 同在 `docs/design/`，同 `s9-console-` 前缀，便于检索；索引在 `docs/README.md` 的「design / 设计稿」一节（`cargo make readme-check` 会校验每份 `.md` 都在索引里有一行）。

不放进 `docs/ui/`：`ui/` 只写**产品代码**（`crates/app/`）的现行规范，本规范约束的是独立的设计板，两者适用范围不同（§1.1），混放会与 `ui/modern.md` 互相套用取值。

---

## 附录 A · 符号索引（grep 用）

| 想找 | 搜索锚点 |
| --- | --- |
| 主题 token | `:root {`、`html[data-theme='light'] {`、`--tr-theme` |
| 层级 / 时长 | `--z-`、`--dur-`、`S9.motion = {` |
| 遮罩 / 阴影 | `--scrim`、`--shadow-pop`、`--fab-shadow` |
| 运行时契约 | `S9.presence = {`、`S9.stateToken =`、`S9.SCALE =` |
| 组件工厂 | `const F = S9.frag`、`^F\.`、`dataAttrs` |
| 图标 | `ICON_PATHS`、`F.iconSvg` |
| 页面结构 | `S9.pages = [`、`S9.B = {}`、`S9.render = (`、`F.head = ` |
| 顶栏「更多」路由目录 | `S9.ROUTES = [`、`MORE_GROUPS = [`、`F.frameMore = `、`data-pk-kind="nav"`、`S9.pkPlace = (`、`data-more-search`、`S9.moreToggle = (`、`.s9-more-portal`、`#board[data-view='mobile'] .s9-mobile-shell > .s9-pk-panel` |
| 移动端顶栏搜索 icon | `.s9-frame-search`、`F.icon('search')`、`#board[data-view='mobile'] .s9-frame-nav`、`#mobile-search` |
| 动作分发 | `S9.onAction = `、`case 'pk-toggle'` |
| 浮层 | `S9.closeAll = (`、`S9.hidePortals = (`、`S9.pkLayer = `、`S9.pkMount = ` |
| 动效表 / 契约表 | `09 统一化契约`、`交互状态 × 过渡口径` |
| 传播模拟（对齐 modern UI） | `F.propLab` / `S9.labState` / `S9.labReading` / `S9.labPaint`、`F.slider` 通用滑杆与 `S9.syncSliderDom` / `S9.dragSlider` / `S9.stepSliderByKey`、`s9-lab-*`、`--dur-lab-flow` / `--dur-lab-echo` / `--dur-lab-ring` / `--dur-lab-blink`、`s9-lab-flow` / `s9-lab-blink`；来源 `kit_modern/home/{propagation_lab,lab_readout}.rs`、`ham_web_core::propagation` 与 `style/modern/kit/01-base.css` |
| 无障碍 | `aria-invalid`、`focus-visible`、`setAttribute('tabindex'` |
| 降级 / 打印 | `html[data-reduce='1']`、`data-anim='off'`、`@media print` |
