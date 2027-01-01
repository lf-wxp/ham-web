# S9 CONSOLE 设计板：组件模块与重构结构说明

> **2026-12-14 展示层调整**：移除页面外的「板卡 + 板头（`F.head`）」；页面本身保留站点 header（`F.frame`）
> 并新增站点 footer（`F.pageFoot`），直接铺在画布上。标题 / 路由 / 签名由外壳面包屑承担；
> `F.head` 保留为空函数兼容旧板。

> **本文回答什么**：[`s9-console-design.html`](s9-console-design.html) 的组件与设计元素已拆成哪些独立模块、
> 每个模块/组件长什么样、有哪些状态与交互、彼此怎么依赖，以及按这份设计重构时要遵守的整体规范。
> 物理拆分与「一文件一组件」细分均于 2026-11-28 完成（§1.3），本文同时是重构契约。
>
> **分工（一件事一个家）**：现行写法规则与验收清单在 [`s9-console-design-spec.md`](s9-console-design-spec.md)，
> 「设计板 → 产品 Kit」的逐组件落地映射在 [`s9-console-kit-mapping.md`](s9-console-kit-mapping.md)，
> 视觉意图在 [`s9-console-ui-prompts.md`](s9-console-ui-prompts.md)。本文不改写这些规则，只给**模块边界、
> 模块契约、依赖关系与重构落地结构**；数值的完整定义仍以设计板 `:root` 与规范 §3 为唯一来源。
>
> **范围**：设计板是独立原型（类名一律 `s9-*`），**不把类名 / DOM 结构复制进产品代码**；但设计板与真实产品页的
> **UI / 交互变更必须双向同步**（[`s9-console-design-spec.md`](s9-console-design-spec.md) §10.2）。落地边界见 §6.3。

## 1. 现状与拆分原则

### 1.1 现状盘点（数字均由源码扫描得到）

| 项 | 数量 | 唯一来源 |
| --- | --- | --- |
| 组件工厂 `F.*` | 130 | `S9.frag`，清单见附录 A；规范 `docs/design/modern/s9-console-design-spec.md §4.1` |
| 页面板 | 197 | `S9.pages` + `S9.B.<id>` = 186 张页面级板 + 11 张规格 / 组件板；15 个设计板签名（11 个与产品 `PageSignature` 同名 + 5 个板专用） |
| 全站路由快照 | 186 | `S9.ROUTES`，与 `crates/core/src/registry.rs` 对账 |
| 顶栏路由分组 | 18 | `MORE_GROUPS`（17 功能分组 + 1 直链） |
| CSS 变量 | 144 | `:root` + `html[data-theme='light']` + `@media print` |
| 语义图标路径 | 25 | `ICON_PATHS` |
| 字体文件 | 5 | `@font-face`（4 个字族，Mono 分 400 / 600 两个字重） |
| 交互动作 `data-act` | 93 | HTML / 工厂模板声明；`S9.onAction` 102 个 `case` 分支覆盖全部 93 个 |
| 动作分支 `case` | 102 | `S9.onAction` 单一分发 |
| 响应式规则 | 视口 7 档 + `#board[data-view='mobile']` 99 条 | `responsive.css`（61 条）+ `a11y-and-targets.css`（38 条） |
| 物理模块文件 | 354 | `docs/design/modern/s9/` 下 18 个 CSS + 336 个 JS（其中 130 个组件文件、197 个板文件、9 个注册表 / 运行时 / 数据文件）；跨板共享脚本不计入 |
| 静态全局宿主 | 9 | `#status` `#bar-tools` `#board` `#overlay` `#palette` `#drawer` `#modal` `#print-stack` `#s9-live`；`.s9-pk-layer` 与 Toast 由运行时挂到 `body` |

### 1.2 拆分原则

1. **一个模块一件事**：按「令牌 / 外壳 / 骨架 / 容器 / 控件 / 表单 / 图标 / 浮层 / 选择器 / 导航 / 数据显示 / 上传 / 主视觉 / 页面板 / 运行时」切 15 个模块，同族工厂放一个文件夹。
2. **单向依赖**：只允许上层依赖下层（见 §2.2），禁止下层反向引用页面板或全局动作；页面板只能组合模块，不能定义通用控件。
3. **唯一来源**：颜色 / 间距 / 圆角 / 层级 / 时长只走 `--token`；状态只走 `data-*`（小写 slug）；控件只由 `F.*` 生成；交互只由 `data-act` + `S9.onAction` 分发。
4. **状态三通道**：视觉 + 文字 + ARIA 同步，颜色不单独承载语义；错误态只认 `aria-invalid`（规范 `docs/design/modern/s9-console-design-spec.md §4.3`）。
5. **可复用判据**：模块不读具体板的 `id`，只接收参数与 `S9.state` 中的命名状态；页面专属内容（QSL 卡、塔台、图表）不进通用模块。

### 1.3 已落地结构（2026-11-28 完成拆分）

`docs/design/modern/s9-console-design.html` 保留为**唯一运行入口**：只保留 DOM 骨架与按序 link/script（模块数见 §1.1），
样式与逻辑全部搬到 `docs/design/modern/s9/`。CSS 按原层叠顺序**连续区块**切分（切分本身不重排、不改规则），
JS 按顶层声明**语义分组**（classic script 共享全局词法环境，顶层 `const` 可跨文件引用）。
同一批次按规范 §6.7 修正了中文 12px 下限、触摸目标与字符图标（改动清单见 `s9-console-design-spec.md` §6.7）。

```text
docs/design/modern/
  s9-console-design.html          # 装配入口：只保留 DOM 骨架与按序 link/script
  s9/
    style/                        # 样式表按 <link> 顺序装配
      tokens.css                  # @font-face / :root / 亮色 / 色阶 / 层级 / 动效 / 安全区 / a11y 注释 / reset
      schemes.css                 # 配色方案
      shell.css                   # 控制台外壳
      layout.css                  # 站点页面框架 + 顶栏「更多」
      controls.css                # 按钮 / Chip / 输入 / 开关
      foundation.css              # 基础通用组件与表格
      navigation.css              # 侧栏目录 / FAB
      pickers.css                 # Select / 日历 / 时钟 / 步进
      data-display.css            # 图表 / 搜索 / Dialog / 数据显示套件
      page-specific.css           # 页面专属
      home-visual.css             # 首页动效
      overlays.css                # 浮层
      state-motion.css            # 状态过渡 / 统一图标 / @keyframes
      responsive.css              # 五档断点 + mobile view + 焦点环
      a11y-and-targets.css        # 控件边界 / 字号阶梯 / 触摸目标 / 降级
      feedback.css                # 覆盖度审核 C2 补齐的 6 个常用反馈组件
      print.css                   # @media print
      print-page.css              # 打印页版式
    src/
      core.js                     # S9 / F / helpers / S9.pages / S9.state / motion / SCALE / refreshScale / S9.B
      constants.js                # ROUTES / MORE_GROUPS / ICON_PATHS / DOCK_ITEMS / 搜索数据 / 顶层常量
      fragments/                  # 一族一文件夹、一文件一组件（工厂清单见附录 A）
        icons/  containers/  shell/  layout/  controls/  form/
        overlays/  pickers/  navigation/  data-display/  upload/  home-visual/  feedback/
        <族>/<工厂名>.js            # 例：controls/btn.js、pickers/pkCalendar.js
      pages/                      # 198 个文件：197 个板文件（186 张页面级板 + 11 张规格 / 组件板）+ tools_data.js 数据模块，文件名 = 板 id
      runtime/                    # search.js  presence.js  render.js  interactions.js  actions.js
      main.js                     # 事件绑定 + 初始化 + S9.render()
```

**加载顺序**（`s9-console-design.html` 末尾，即依赖顺序）：
跨板共享脚本 → `core.js` → `constants.js` → `fragments/<族>/<工厂名>.js`（族顺序 + 族内原顺序）→ `pages/*`（含数据模块）→ 5 个 `runtime/*` → `main.js`。
常量先于工厂、工厂先于页面板、页面板先于运行时、初始化最后，保证 `MORE_GROUP_MAP` 这类顶层立即求值的表达式拿到已定义的值。

**字体路径**：旧 `@font-face` 写的是 `public/fonts/...`，从 `docs/design/` 解析到不存在的目录
（按文档的预览方式会 404）；CSS 移到 `s9/style/` 后统一改为 `../../../../public/fonts/...`
（仓库根下的 `public/fonts/`），4 个字体文件现均 200。预览 URL 不变
（仍 `http://127.0.0.1:8765/docs/design/modern/s9-console-design.html`）。

**粒度说明**：已按「一文件一组件、一族一文件夹」落地（见 [`engineering/code-quality.md`](../../engineering/code-quality.md) 的 C3 规则）：
每个 `F.*` 工厂各占一个文件，同族放一个文件夹（13 个族）；`S9.B.<id>` 197 张板一板一文件。
`core.js` / `constants.js` / `runtime/*.js` / `main.js` 是运行时契约与数据，不是视图组件，按职责分文件。
组件文件只声明一个 `F.*`，不内联事件、不直接改 `S9.state`；不要直接把 `s9-*` 类名搬进 `crates/app/`。

## 2. 模块总览与依赖关系

### 2.1 模块清单

| 模块 | 职责 | 工厂数 | 直接依赖 |
| --- | --- | --- | --- |
| M01 设计令牌与设计元素 | token、字体、图标路径、色阶、动效时长、层级、安全区 | 0（CSS/数据） | 无 |
| M02 控制台外壳 | 顶栏、侧栏、状态条、画布、页脚 | 4 | M01, M05, M06, M07, M15 |
| M03 页面骨架与版心 | 页面 header / footer、顶栏「更多」、底部 dock、手机壳 | 12 | M01, M04, M05, M07, M09, M14, M15 |
| M04 版式容器与排版标签 | 面板 / 卡片 / 会话条 / 区块 / 栅格 / 标签与等宽值 | 14 | M01 |
| M05 基础控件 | 按钮、Chip、复选 / 单选、开关、页签、分页、波段键 | 12 | M01, M04, M06, M07 |
| M06 表单 | 输入 / 文本域 / Select 触发器 / Field / 只读值 / 错误态 | 8 | M01, M05, M07, M09 |
| M07 图标与语义指示 | inline SVG、指示灯、色板、图标单元 | 6 | M01 |
| M08 浮层与反馈 | Dialog 家族、命令面板壳、Toast、骨架屏、遮罩与退场、测验判定与计分等反馈组件 | 15 | M01, M05, M06, M07, M15 |
| M09 选择器族 | Select / DatePicker / TimePicker / NumberField / Popover | 18 | M01, M05, M06, M07, M15 |
| M10 导航 / 目录 / FAB | 侧栏目录、分组折叠、窄屏悬浮入口与 Sheet | 11 | M01, M04, M05, M06, M07, M15 |
| M11 数据显示与仪器 | 表格、读数、读法索引、概念卡、操作要点、统计、图表、频谱、七段屏、旋钮滑块 | 25 | M01, M04, M07 |
| M12 上传与文件 | 拖入区、文件行、进度与结果 | 3 | M01, M05, M07 |
| M13 首页主视觉 | 传播模拟场景、读数条、三档路径与控制条、首帧编排、联动动画 | 2 | M01, M11, M14, M15 |
| M14 页面板与注册表 | 197 张板（186 张页面级板 + 11 张规格 / 组件板）、路由快照、分组、搜索索引、打印栈 | 0（页面函数） | M02–M13, M15 |
| M15 运行时与主题 | 状态、渲染、动作分发、焦点、presence、主题 / 断点 / 降级 | 0（运行时） | M01, M14 |

### 2.2 分层依赖图

```text
                    M01 令牌 / 字体 / 图标路径 / 动效 / 层级
                 ┌──────────┼──────────┬───────────┬──────────┐
                 ▼          ▼          ▼           ▼          ▼
              M04 容器   M07 图标   M05 控件   M11 数据   M12 上传
                 │          │      ┌──┴──┐        │          │
                 │          │      ▼     ▼        │          │
                 │          │   M06 表单  M09 选择器│          │
                 │          │      │      │       │          │
                 ├──────────┴──────┴──────┴───────┴──────────┤
                 ▼                                           ▼
        M02 外壳 / M03 骨架 / M08 浮层 / M10 导航        M13 首页主视觉
                 └──────────────┬────────────────────────────┘
                                ▼
                        M14 页面板（197 张）与注册表
                                ▼
              M15 运行时（state / render / actions / presence / 主题）
```

**依赖约束**：

- M01 不依赖任何模块；任何模块都不得在组件里写裸色值、裸 `z-index`、裸毫秒（规范 `docs/design/modern/s9-console-design-spec.md §3.3`）。
- M04 / M07 / M11 / M12 是叶子族，M05 / M06 / M09 可复用它们；反向引用一律禁止。
- M08 与 M09 都依赖 M15 的 `S9.presence` / `S9.closeAll` / `S9.pkLayer*`，但两者互不引用（互斥由 M15 的打开前 `S9.pkCloseAll(true)` 保证）。
- M14 只组合，不定义通用控件；板函数返回 `${F.frame(...)}<div class="s9-page">…</div>`，装配交给 `S9.render()`（规范 `docs/design/modern/s9-console-design-spec.md §4.6`）。
- M15 是唯一允许读 / 写 `S9.state` 与 `location.hash` 的层；其余模块通过参数与 `data-*` 接收状态。

### 2.3 关键工厂级依赖（源码实测，重构时先搬叶子）

| 被依赖方 | 依赖它的工厂 | 说明 |
| --- | --- | --- |
| `F.iconSvg`（M07） | `chipClose` `toast` `pkTrigger` `pkNavBtn` `pkStepBtn` `fabClose` `fabSubItem` `dropZone` `barTools` `frameMorePanel` `icon` `phoneDock` 等 | 所有功能图标的统一出口，须最先拆出 |
| `F.btn` / `F.input`（M05 / M06） | `dialog` `frameMorePanel` `dialogLayer` | 弹层内容复用表单控件 |
| `F.panelHead`（M03） | `panel` | 容器工厂只组装，不重画标题 |
| `F.pkPanel` / `F.pkTrigger` / `F.pkOpt`（M09） | `pkPop` `selectPop` | Select 与 Popover 是 Picker 的两种组装 |
| `F.chip` / `F.chips`（M05） | `head` `bandChips` `tabs` `fileRow` `frameMorePanel` | Chip 是最被复用的基础件 |
| `F.choiceBox` / `F.label` / `F.seven`（M04 / M05 / M11） | `choice` `table` `knob` `spectrum` `meter` `pkClock` | 数据展示与仪器依赖基础排版件 |
| `F.wave`（M11） | `scope` | 示波屏只组装波形 |

## 3. 模块契约（用途 / 外观 / 状态 / 交互 / 依赖）

> 表中「外观」只写几何与颜色角色；完整色值见规范 `docs/design/modern/s9-console-design-spec.md §3.1`，
> 完整状态矩阵见 §6.1。「交互」列写 `data-act` 或触发的运行时行为；「依赖」列写模块编号。
> 同族工厂合并成一行时，行内列出全部成员工厂；附录 A 给出工厂的逐项归属。

### 3.1 M01 设计令牌与设计元素

| 元素 | 用途 | 外观 / 取值 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `:root` 颜色 token | 双主题角色表 | `--bg` `--surface` `--surface-2/3` `--fg` `--muted` `--accent` `--accent-ink` `--on-accent` `--blue` `--green` `--red` `--gold` `--line` `--line-strong` 等（完整角色表见规范 `docs/design/modern/s9-console-design-spec.md §3.1`） | `html[data-theme='light']` 整组覆盖；`@media print` 再覆盖一组 | 由 `theme` 动作切换，不重建 DOM | 无 |
| 几何 / 字号 token | 间距、圆角、控件高、字阶 | `--sp-1..6` = 4/8/12/16/20/24px；`--r1..5` = 4/6/8/10/14px；`--ctl-h` 40 / `--ctl-h-sm` 30；`--text-2xs` 10 / `--text-xs` 12 / `--text-sm` 13 / `--text-base` 16；`--page-max` 1200px；`--ico` 20px | 无 | 组件只引用，不覆盖 | 无 |
| 11 档数据色阶 | 色板 / 热力 / 图表共用 | `--scale-0..10`；浅色第 2 档降饱和为 `#7d97c4` | `S9.refreshScale()` 换肤时从 CSS 变量重读并刷新色板 `title` | `palette-color` 切配色 | M15 |
| 层级 token | 浮层取号 | `--z-* ` 13 档：局部 2/3/4、FAB 6/8/9、局部 dock 20、全局 20/21/22、演示 40、Popover 90、Toast 100 | 无 | 无 | 无 |
| 动效 token | 交互与循环时长 | `--dur-fast` 120 / `--dur` 180 / `--dur-slow` 320ms；`--ease` `cubic-bezier(.2,.7,.3,1)`；循环 1800 / 2400 / 2800 / 3600 / 3800 / 4200 / 18000ms | `data-reduce='1'` 与系统 `prefers-reduced-motion` 把 `--dur*` 归 1ms；`data-anim='off'` 停循环 | `reduce` 动作 | M15 |
| 字体 | 三个声部 | Bricolage Grotesque（Display 400–900）、Noto Sans SC Display 900（CJK）、Geist（正文 100–900）、IBM Plex Mono（400/600）；`--font-display` / `--font` / `--font-mono` | 无 | 无 | 无 |
| 图标路径 | 语义图标唯一来源 | 25 条 `ICON_PATHS`，20px 光学尺寸 / 1.8px 描边 / 24 网格 | 无 | 无 | 无 |
| 安全区 token | 移动端四方向 | `--safe-top/right/bottom/left` = `env(safe-area-inset-*, 0px)` | 真机 inset 生效，桌面为 0 | 无 | 无 |

### 3.2 M02 控制台外壳

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `.s9-shell` / `.s9-bar` / `.s9-rail` / `.s9-main` / `.s9-canvas` / `.s9-foot` | 设计控制台框架 | grid `236px + 1fr` / 顶栏 60px；画布 24px 工程网格（`--grid`），`--surface` 底 | `data-grid='1'` 显示网格与尺寸标注 | `grid` 动作 | M01 |
| `F.brand` | 品牌标识 | 28px 天线塔 + 双侧电波线稿标记（蓝塔 / 橙信标）+ `--font-display` 名称 | 无 | 无 | M01 |
| `F.toolButton` / `F.barTools` | 顶栏工具区 | 30px 高 / `--r2` / `--surface-2` 底 / `--line` 描边；前导 14px inline SVG | `data-on='1'` 换 `--accent-ink` 字与 `--accent` 边框；`hover` 提亮描边 | `scan` `grid` `reduce` `mobile-view` `palette` `drawer` `print` `theme` | M05, M06, M07, M15 |
| `F.navItem` | 侧栏目录项 | grid `30px + 1fr` / 左 2px 透明边 / 右侧圆角 | `data-on='1'` 行动色左条 + 字；`aria-current='page'` | `go` + `data-board` | M01, M15 |
| `.s9-status` / `S9.statusText()` | 全局状态灯与频率读数 | 8px 灯 + 等宽读数 | `data-state` = `idle` / `scanning` / `locked` / `no-signal`；扫描时闪烁 | `scan` `tune` `meter` | M01, M15 |

### 3.3 M03 页面骨架与版心

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.head` | 空函数（兼容旧板） | 板头已移除；标题 / 路由 / 签名由外壳面包屑承担 | — | — | M14 |
| `F.pageFoot` | 页面内的站点 footer | 品牌 / 三列链接 / 版权底栏；每张板一份 | 链接走 `data-act="go"`；移动端两列 / 单列 | `go` | M03, M14 |
| `F.frame` | 页面内的电台前面板 header | sticky 60px，吸顶在外壳 header 之下（间隔 12px）；台标（呼号 + 电码副标）/ 六个一级入口（满高，当前项下划线压在页底调谐刻度上并带调谐指针）/ S 表 + VFO 读数屏（`aria-hidden` 展示元素，随一级入口切换示意波段，`<1280` 与手机壳内退场）/ ⌘K / 搜索 / 设置；页面直接铺在画布上 | `data-on='1'` 当前项下划线与指针；窄屏隐藏 nav / 读数条 | `go` `palette` `drawer` `frame-more-*` | M07, M09, M14 |
| `F.frameMoreTrigger` / `F.frameMorePanel` / `F.frameMoreGroup` / `F.frameMoreItem` / `F.frameMore` | 全站路由目录（Picker 宽版） | 头尾固定、body 滚动、18 分组、185 条路由（快照 186 条去掉由站标直达的首页）；四角 `--r3` | `data-open` / `data-active` / `data-on`；筛选三态 | `frame-more-close` `palette-pick` `go` | M05, M06, M07, M09 |
| `F.mobileDock` / `F.phoneDock` | 移动端底部 dock / 静态展示 | 5 项 grid，20px 图标 + 12px 文字；`bottom: calc(11px + var(--safe-bottom))` | `data-on='1'` + `aria-current` | `dock-nav` `palette` `go` | M01, M07, M14 |
| `F.panelHead` / `F.sectionHead` | 面板 / 区块标题行 | 标题 + 等宽 meta / 说明 | 无 | 无 | M04 |
| `.s9-mobile-shell` / `.s9-mobile-screen` | ≤480 视口预览手机壳（360 / 390 / 480 与任意 320–480） | `--mw` 宽、26px 圆角、720px 屏、四方向 `--safe-*` 内边距；顶部 `.s9-viewport-bar`，右侧 `.s9-vp-resize` 手柄 | `#board[data-view='mobile']` 真实重排（不是缩放） | `mobile-width`（`S9.setPreviewWidth` 统一切宽度与拖拽） | M01, M15 |
| `.s9-preview-shell` / `.s9-preview-frame` / `html[data-embed='1']` | >480 视口预览嵌入 iframe（等宽真实视口，页面 `@media` 断点响应） | `--mw` 视口宽 + 20px 外框；`?embed=1` 隐藏设计板外壳，`<768` 复刻站点顶栏窄屏态 | 父板换板 / 主题 / 配色经 `postMessage` 同步，宽度只改外壳 CSS | `mobile-width` / `mobile-view` / `viewport-desktop` / `data-vw-range` / `data-vw-input` | M01, M15 |

### 3.4 M04 版式容器与排版标签

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.panel` / `F.card` / `F.section` | 卡片 / 面板 / 区块 | 1px `--line` 描边、`--r4` 圆角、`--surface` 底、14px 内边距；`s9-panel--inset` 内凹变体。手写面板用了 `.s9-panel-head` 却漏掉 `.s9-panel-body` 时，`.s9-panel` 自带同一 14px 版心（`layout.css` 兜底，面板头用负外边距抵回），文字不会贴边 | `s9-has-pop` 时 body `overflow:visible` | 由内容决定 | M01 |
| `F.row` / `F.stack` / `F.cols` / `F.spread` / `F.rule` | 栅格与分隔 | flex/grid；`.s9-cols` 由 `--cols` 变量决定列；`--sp-*` 间距；1px `--rule` 线 | 窄屏 `minmax(0, 1fr)` 单列 | 无 | M01 |
| `F.label` / `F.note` / `F.mono` / `F.tag` / `F.badge` | 排版标签 | `--text-xs` 12px 大写等宽标签 / 12px 说明 / `tabular-nums` 等宽值 / 24px 高 `--r1` 标签 | `s9-tag--accent` / `s9-tag--blue` / `s9-tag--green` 换语义色 | 无 | M01 |

### 3.5 M05 基础控件

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.btn` | 主 / 次 / 危险 / 幽灵 / 文字按钮 | 40px 高、`--r3`、`--surface-2` 底、`--line-strong` 描边、13px 字；左 3px 刻度条、右 14px SVG-mask 箭头；`.s9-btn--accent` 实心 `--accent` + `--on-accent` 字 | 10 个变体类；`hover` 上移 2px / `active` 下沉 2px / `focus-visible` 2px 虚线 `--blue` / `disabled` 45% + 去饱和 / `loading` `aria-busy` / `data-demo` 8 态展示 / `data-on` 选中 | 任意 `data-act`（96 处调用） | M01, M04, M07 |
| `F.chip` / `F.chips` / `F.chipClose` | 筛选与标签 | 30px / `--r1` / 透明底 / `--muted` 字；`--sm` 32px；可带 dot / count / 关闭 SVG | `data-on='1'` 蓝底 `--blue` + `--on-blue` 字；`:disabled`；关闭键 `aria-label` | `chip` `kit-chip` `kit-chip-x` 等 | M07 |
| `F.choice` / `F.choiceBox` | 复选 / 单选 / 半选 | 16px 方框 `--r1`；勾选用 SVG-mask 勾 / 圆点，`--ease-pop` 微弹 | `data-state` = `on` / `off` / `mixed`；`aria-checked`；`aria-invalid` 错误态 | `kit-check` `kit-radio` `choice` | M01 |
| `F.switch` / `F.switchButton` | 开关 | 48×26px、`--r1`、`--surface-2` 轨道、拨片 + 3 条刻度 | `data-on='1'`：外框 `--accent`、轨道 `--wash`、拨片 `--accent`、刻度 `--on-accent`、扫描线一次；`role=switch` + `aria-checked` | `theme` `kit-switch` | M01 |
| `F.pager` / `F.pagerBtn` / `F.tabs` / `F.bandChips` | 分页、页签、波段键 | 30px 方钮 / Chip 组 / 行动色指示线 | `data-on` 当前页 / 当前波段；`aria-current` | `kit-page` `kit-tab` `band` | M01, M04 |

### 3.6 M06 表单

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.input` / `F.textarea` / `F.inputAddon` | 文本输入 | 40px、`--r3`、`--surface-2` 底、`--line-control` 描边；字号最终 `--text-base` 16px（防 iOS 缩放）；textarea 最小 72px | `:focus` 换 `--blue` 边框 + 2px `--blue-ring`；`aria-invalid='true'` 驱动错误；`:disabled` | 输入即过滤 / 提交 | M01 |
| `F.field` / `F.valueField` | 带标签字段 / 只读值 | `label for` ↔ 控件 `id` 配对；label / help / error 三段 12px | 错误文案 `role=alert` + `aria-describedby`；选中后清错误态 | 表单提交 | M05, M07 |
| `F.select` | 弹层式 Select 触发器 | 40px，右端 chevron SVG | `aria-haspopup` / `aria-expanded` / `aria-controls`；`role=combobox` | `pk-toggle` | M09 |
| `F.errorState` / `F.tableEmpty` | 错误块 / 空态 | `--red` 提示 / `NO SIGNAL` 引导 | 由调用方显隐 | 无 | M01 |

### 3.7 M07 图标与语义指示

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.iconSvg` / `F.icon` / `F.iconCell` | 语义图标唯一出口 | inline SVG，`currentColor`、1.8px 描边、`aria-hidden`；`.s9-ico` 20px / `.s9-ico-inline` 14px | chevron 随 `data-expanded` / `data-open` 旋转 | 无 | M01 |
| `F.led` / `F.ledRow` | 指示灯 | 8px 圆点 + 1px 外圈，旁必有文字 | `data-kind` rx / tx / warn / info / off；`data-state` blink | 无 | M01 |
| `F.scaleSwatches` | 11 档色板 | 30px 方块 `--r1`，`background: var(--scale-N)` | `data-on='1'` 行动色 outline；tooltip 随主题刷新 | `palette-color` | M01, M15 |

### 3.8 M08 浮层与反馈

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.dialog` / `F.dialogSurface` / `F.dialogLayer` | 模态 / 确认 / 搜索 / Sheet 四形态 | `--r3`~`--r4`、`--surface` 底、`--shadow-pop`；四角圆角；头 / 描述 / 内容 / 页脚可组合 | `data-variant` = modal / confirm / sheet / search；`data-tone` = normal / danger；`data-open` 驱动进场；`data-state='closed'` 退场 | 打开聚焦面板、Esc 关闭、焦点归还触发者 | M05, M06, M15 |
| `F.toast` | 轻反馈 | 左 3px 语义色条 + 20px SVG 标记 + 文案 + 计数 | `data-kind` = info / success / error；同文案合并 `×N`；悬停 / 聚焦暂停 | `sf-toast`；`S9.toast()` | M07, M15 |
| `F.skeleton` | 加载态 | `--skel-sheen` 扫光，1600ms 循环 | `data-reduce='1'` 停止 | 无 | M01 |
| 全局宿主 | 遮罩 / 调谐台与全站搜索（同一宿主双模式）/ 抽屉 / 模态 / live region | `#overlay` `--scrim`；`#palette` 用 `data-mode="route" \| "content"` 区分路由跳转与静态搜索 | `hidden` ↔ `data-state`；关闭态 `pointer-events:none` | `S9.openPalette(mode)` / `openGlobalSearch` / `openDrawer` / `openModal` / `closeAll` | M15 |
| `F.commandDialog` | 路由调谐台与全局静态搜索共用的命令面板壳 | `.s9-cmd` + `.s9-palette-input/results/foot`；统一结果行 `.s9-cmd-row` | `data-source` = routes / content；`data-state` = idle / scanning；空态 `NO SIGNAL` | `command-pick` 统一跳转 / 展开详情；输入 id 统一 `command-query` | M07, M14, M15 |
| `F.tooltip` | 悬停 / 聚焦说明 | 24px 触发器 + `--r2` 气泡、`--surface-2` 底、`--z-popover` | hover / focus 淡入；`data-demo` 8 态 | `aria-describedby` + `role=tooltip` | M07 |
| `F.wizard` | 多步向导 | `<ol>` 步骤 + 20px 序号圆 + `--r3` 容器 | `data-state` = done / now / todo | `aria-current="step"` | M01, M04 |
| `F.alert` | 持久提示条 | 左 3px 语义色条 + `--r2` | `data-tone` = info / success / warn / error；四态 | error 用 `role=alert`，其余 `role=status` | M07 |
| `F.copyButton` | 复制反馈 | 30px 按钮 + 14px SVG | `data-state` = idle / done（≤50ms 切勾 + `--green`） | `data-act="copy"` → Toast + 自动复位 | M05, M07, M15 |
| `F.judgeFeedback` / `F.drillScore` | 测验判定、解释与本轮计分 | 判定区沿用外层间距，下一题与计分独立 | `data-tone` = idle / right / wrong；同页多组分别计数 | `role=status` 只播报判定与解释，答后焦点移到下一题 | M05, M07, M15 |
| `F.receiptRow` | 错误回执 | 编号、标题与多行说明 | 错误内容由调用页传入 | 不额外进入焦点链 | M01 |
| `F.breadcrumb` | 层级导航 | `<nav>` + `<ol>` + `/` 分隔符 | 末项 `data-state='current'` | `aria-current="page"`；非末项 `go` | M04 |
| `F.contextMenu` | 更多操作菜单 | 160px `--r3` 面板 + `--shadow-pop-sm` | `data-state` = open / closed（关闭态 `pointer-events:none`） | `role=menu` / `menuitem` | M07, M15 |

### 3.9 M09 选择器族（Picker）

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.pkPop` / `F.selectPop` | Select / Popover 组装 | 40px 触发器 + 6px 间隙面板 | `data-open`；`aria-expanded` | `pk-toggle` `pk-opt` | M05, M06, M07 |
| `F.pkTrigger` / `F.pkPanel` / `F.pkGroup` / `F.pkOpt` / `F.pkOpts` | 触发器、面板、分组与选项 | 面板 `min-width:200px` / `max-height:264px` / `--r3` / `--surface-2` / `--shadow-pop-sm`；选项 36px | `data-checked='1'` 行动色文字 + SVG-mask 勾；`data-active='1'` 键盘游标蓝描边；`disabled` | ↑↓ / Home / End / Enter / Esc / Tab | M07, M15 |
| `F.pkCalendar` / `F.pkCalBar` / `F.pkCalGrid` / `F.pkCell` / `F.pkYearGrid` / `F.pkYearCell` | 42 格日历与年份视图 | 26px 格 `--r1`；`data-view` 切日期 / 年份 | `aria-pressed` + 完整日期 `aria-label`；`data-on` 选中 | `pk-day` `pk-year-pick` `pk-year-view` `pk-month` `pk-decade` | M07 |
| `F.pkClock` / `F.pkClockItem` / `F.pkNavBtn` / `F.pkStep` / `F.pkStepBtn` | 时间双列、步进输入 | 双列滚动；步进 24px 起（移动端不增高） | `data-on`；`aria-label` 减少 / 增加 | `pk-time` `pk-step` | M06, M07 |
| `S9.pkMount` / `S9.pkPlace` / `S9.pkLayerSweep` | 挂 `body`、按 rect 定位、清孤儿 | `position:fixed`、`--z-popover:90`、四角 `--r3`、上翻并 clamp 到视口 | 滚动 / resize 重定位；切板与打印前清栈 | 由 `pk-toggle` 触发 | M15 |

### 3.10 M10 导航 / 目录 / FAB

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.dirSearch` / `F.dirItem` / `F.dirSubItem` / `F.dirSub` | 侧栏目录与分组折叠 | 8px/10px padding、`--r2`、12px 字、右侧 caret | 8 态：hover / active / focus / selected / expanded / disabled；`data-on` 行动色左条；`data-expanded` chevron 旋转 | `dir-group` `dir-item` `nav-vp` | M05, M06, M07 |
| `F.fabIcon` / `F.fabToggle` / `F.fabClose` / `F.fabRow` / `F.fabSubItem` / `F.fabMask` / `F.fabSub` | 窄屏悬浮入口 → Sheet | 40px 圆钮 `--accent` 描边；遮罩 `--scrim-mini`；右侧抽屉 | `data-open`；三横线 ↔ ×；`--z-fab/mask/sheet` | `fab-toggle` `fab-close` `fab-mask` `fab-row` `fab-drag` | M07, M15 |

### 3.11 M11 数据显示与仪器

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.table` | 数据表格与窄屏卡片表 | 默认、紧凑、宽松三档；按组或成对重排的表格由 `reflow` 决定版式 | 排序 `data-sort` 三态 + `aria-sort`；`data-selected='1'` 蓝左条；`scrollClass` 启用按溢出聚焦的容器，见[组件规则](s9-console-design-spec.md) §4.1 | `kit-sort` `kit-density` `kit-row` | M04, M05 |
| `F.readout` / `F.tile` / `F.tileButton` / `F.stat` / `F.formula` | 只读读数、Stat 卡、公式 | `--r3` 卡 / `--surface-2` 底 / 等宽墨色（不染行动色） | 只读态不进焦点链 | 部分 `tileButton` 可点朗读 | M04 |
| `F.readPath` | 页头读法索引 | 巴伦和馈线逐项描边，极化四问共用底色 | `<720px` 馈线三列、极化两列；巴伦 `<480px` 一列、480–719px 三列，手机壳按 `data-mw` 判定 | 只读列表 | M01 |
| `F.readoutStrip` / `F.readoutCard` | 规模读数带与读数卡 | 馈线并排、巴伦堆叠，天线及阵列带单位，波段大号、频段计划标签优先 | 四格窄屏转 2×2 | 只读列表 | M01 |
| `F.conceptCard` / `F.tipRow` | 带读法键、可选字形或比例尺的概念卡与操作要点 | 流星散射用等宽读法键和通栏行，EME 末卡跨列 | 各页保留原网格断点 | 卡片与有序列表，不进焦点链 | M01 |
| `F.progress` / `F.bars` / `F.waterfall` / `F.spectrum` / `F.scope` / `F.wave` / `F.meter` | 进度、频谱、瀑布、示波、S 表 | 频谱柱 `--bar-top/bottom/edge`；示波屏 `--screen-bg` + `--screen-grid`；热力 11 档 `--scale-*` | `data-state='now'` 闪烁；`data-pick='1'` 橙描边；`data-lv` 色阶；离屏暂停 | `due-pick` `heat-pick` `row-pick` `tool-chart` | M01, M04 |
| `F.seven` / `F.knob` / `F.slider` / `F.qsl` / `F.answerGrid` | 七段屏、旋钮、滑块、QSL 卡、答题卡 | 七段屏只一层 `.s9-seven-value`；旋钮 88px 拉丝盘 24 格；滑块默认 6 档刻度 + 数值气泡，传 `value/min/max/step` 为通用参数滑杆（无刻度气泡，首页传播模拟三根同源）；答题卡 8 列 / 28px（移动 5 列 / 28px） | `data-state` = done / now / flag；`role=slider` + `aria-valuenow` / `aria-valuetext`；`data-min/max/step` | `tune` `lab-range` `exam-cell` `q-book` | M04, M07 |
| `F.toolChart` / `F.workbenchChart` | 工具页专属图表 | SVG 320×160，参数与主图联动 | `data-chart` 换型（Smith / 方向图 / 瀑布） | `tool-param` `wb-param` `wb-chart` | M01, M04 |

### 3.12 M12 上传与文件

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.dropZone` / `F.fileRow` / `F.fileList` | 拖入、进度、完成 / 失败重试 | 20px padding、1px dashed `--line-strong`、`--r4`；文件行进度条 `--blue` | `data-state` = idle / uploading / done / error；错误块给重试入口 | `kit-upload` `kit-retry` | M05, M07 |

### 3.13 M13 首页主视觉

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `F.propLab` + 氛围层 | 首页传播模拟（标题状态 / 四列读数 / 场景 / 方式昼夜 / 滑杆 / 说明） | 首页上半布局参考 PIXEL PRESS：右栏 `max-width: 460px` 顺序竖排（640–899 窄平板改为整行两栏：左场景 + 右方式昼夜 / 纵排滑杆），场景 `viewBox="0 20 420 210"`（2:1 宽画幅，正圆底盘 / 内圈 / 月晕 / 环波收小半径自包含、不拉伸不变形、不做上下裁切）、桌面 240px / `<1024` 按 2:1 自适应（手机档传播模拟满宽、不居中收窄），柔光 `blur(52px)`；路径取 `--accent` / `--violet` / `--blue`，白天 / 夜间只换晕色与星点；发射塔组用带序号的 `-mast` 渐变描边 | `data-active` 只让当前方式流动（2.8s，回波 3.6s）、环波 3.8s 负相位、LED 1.8s；三根参数滑杆走共享 `F.slider`，拖动 / 键盘只改文本与几何属性；`data-offscreen='1'` 时暂停；`data-anim='off'` / `data-reduce='1'` 静止 | `lab-mode` / `lab-period` + 三个 `data-lab-range`（共享滑杆）；首帧 `S9.attrI(n)` 错峰；滚动 `IntersectionObserver` 打 `data-reveal='in'` | M01, M11, M15 |
| `F.tower` | 窄屏预览板的简笔塔 | SVG 200px 高（预览里 110px） | 环波 4200ms 负相位；降级口径同 `F.propLab` | 静态装饰 | M01, M15 |

### 3.14 M14 页面板与注册表

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `S9.pages`（197 张） | 板注册表 `{ id, group, title, route, sig, note }` | 186 张页面级板（28 张既有路由板 + 158 张提升的 `pg_*`，`group` 取 `MORE_GROUPS.section`）+ 11 张规格 / 组件板 | 15 个页面签名：`system` `landing` `practice` `exam` `browse` `board` `read` `index` `tools` `lab` `map` `log` `portal` `kit` `motion` | 侧栏 / 顶栏 / ⌘K / dock 均可落板 | M02–M13, M15 |
| `S9.B.<id>` | 一板一函数，返回 frame + page | `--page-max` 版心、18px 区块间距 | `S9.attrI(n)` 生成首帧错峰序号 | 板内 `data-act` | M02–M13 |
| `S9.ROUTES` / `MORE_GROUPS` / `HAM_DESIGN_NAV.items` | 全站路由快照与分组 | 186 条 / 18 组 / 6 个一级入口；「更多」逐条列出（首页由站标直达不重复列，185 条），不折 `+N` | 筛选 / 清空 / 无命中三态 | `palette-pick` `go` `site-search` | M15 |
| `S9.staticData` / `S9.searchRows` / `S9.filtered` | 全站静态搜索 | 同名 → 前缀 → 包含 → 仅正文四档排序 | `SCANNING` / `LOCKED` / `NO SIGNAL` | `search-src` `palette-pick` | M15 |
| `S9.buildPrint` / 打印栈 | 197 页 A4 横向输出（打印页数等于板数） | 9pt 页头；浮层 / Toast / Picker 隐藏；动画全关 | `@media print` 换一组 token | `print` / `beforeprint` | M15 |

`core.js` 还持有按 layout / key / path 解析的 `S9.routeDataContract`，186 张页面级板共用它取得每页的数据来源、可得状态与空态策略；族级矩阵只作组件参考，数据一律由契约解析，不用路径哈希补数（逐项矩阵见 `s9-console-page-coverage.md §4.1 / §6`）。

### 3.15 M15 运行时与主题

| 组件 | 用途 | 外观 | 状态变化 | 交互 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| `S9.state` | 全局状态（42 个字段） | 无 | 主题 / 网格 / 降级 / 移动预览 / 频点 / 计时 / 面板开合等 | 由 `S9.onAction` 写 | 无 |
| `S9.render` / `S9.setBoard` | 装配板体 + 视口预览（≤480 手机壳 / >480 嵌入 iframe） | `#board` 全量替换；嵌入预览已装载时只更新工具栏 / 发同步消息；切板 / 换视图才回顶部 | `data-enter` `data-view` `data-mw`；按 `data-*` 身份找回焦点 | `go` `mobile-view` `mobile-width` `viewport-desktop` | M14 |
| `S9.onAction` | 唯一动作分发（102 个 case） | 无 | 改状态 → `S9.render()` / `S9.syncChrome()` / Toast | 所有 `data-act` | M14, M02–M13 |
| `S9.presence` / `S9.closeAll` / `S9.pkCloseAll` | 退场与互斥 | 120ms 出（REDUCE 归 0）；关闭态 `pointer-events:none` | `data-state='closed'` | Esc / 点遮罩 / `close` / 切板 | M08, M09 |
| `S9.syncChrome` / `S9.refreshScale` / `S9.statusText` | 主题、工具区、色板 tooltip、状态灯同步 | `--tr-theme` 180ms 只换颜色不重建 DOM | `data-theme` / `data-grid` / `data-reduce` / `data-anim` | `theme` `grid` `reduce` | M01, M02, M07 |
| `S9.enforceMinFont` | 中文文本 ≥12px 守卫 | 每次 render 后按叶子节点兜底，修正数写 `#board[data-small-cjk]` | 无 | 自动 | M14 |
| `S9.motion` / `S9.stateToken` / `S9.t` / `S9.attrI` | 计时常量、状态词表、三语文案、首帧序号 | 无 | `data-state` 一律小写 slug；显示文案大写 | `lang` | M01 |
| 响应式 / 打印 | 视口 7 档 + mobile view + 打印 | 详见 §4.5 | `data-view` `data-reduce` `data-anim` `@media print` | `mobile-view` `mobile-width` `print` | M01 |

## 4. 整体设计规范（重构速查）

> 本节是重构时的速查表；**完整定义与唯一来源**在 `docs/design/modern/s9-console-design-spec.md §3`、
> 设计板 `:root` 与规范 §6.7。两者冲突时以规范为准。

### 4.1 布局结构

| 层 | 结构 | 取值 |
| --- | --- | --- |
| 控制台外壳 | `.s9-shell` grid | `236px` 侧栏 + `minmax(0,1fr)` 主区；顶栏 `60px`；`height:100vh` |
| 画布 | `.s9-canvas` | `padding:24px`；24px 工程网格只在 `data-grid='1'` 出现 |
| 板 | `.s9-board` | `max-width: calc(var(--page-max) + 40px)`，居中；1px `--line`、`--r4` |
| 板头 | `F.head` | 板号 / 标题 / 说明 / meta Chip 与 Tag |
| 页面 | `.s9-page` | `width: min(100%, var(--page-max))`，`padding:22px 0 8px`，flex 列 `gap:18px` |
| 站点顶栏 | `.s9-frame` | 60px，与页面同版心；半透磨砂底色（`--surface` 92% + `backdrop-filter: blur(14px) saturate(1.4)`，与产品 `.md-nav` 同源，不支持时退回实心）；底边调谐刻度（滚动时按阅读进度以橙 → 紫 → 蓝渐变点亮，首屏 / 切板时扫亮一次作读条）；台标 + 六个一级入口 + 「更多」+ S 表 / VFO 读数条（`<1280` 收） |
| 栅格 | `.s9-cols` | 由 `--cols` 变量决定列；页面不写 `max-w-*` / 自造居中容器 |
| 卡片 | `.s9-panel` / `.s9-card` | 1px `--line`、`--r4`、`--surface`、14px 内边距 |
| 浮层 | 三类宿主 | Picker 挂 `body`（`--z-popover`）；桌面浮层 `#overlay` + `#palette/#drawer/#modal`；Toast 直挂 `body` |
| 打印 | `#print-stack` | A4 横向、197 页副本（打印页数等于板数）、`break-after:page` |

### 4.2 间距与几何

- 间距阶梯：页面间距只允许 **0 / 2（`--sp-0-5` 微间距）/ 4 / 8 / 12 / 14（卡片·面板内距 `--panel-pad`）/ 16 / 18（页面区块 `gap: var(--page-gap)`）/ 20 / 24px**，以及 28px 以上的 4px 倍数；`--sp-1..6` = 4 / 8 / 12 / 16 / 20 / 24px。禁止 1 / 3 / 5 / 6 / 7 / 9 / 10 / 11 / 13 / 15 / 17 等未登记间距；也不能出现双份间距：正文与内层包裹不叠加内距（面板正文四边统一 14px，其余外层内距归零），相邻元素之间只保留单一间距来源（优先容器 `gap`，否则只给上方 `margin-bottom` 或下方 `margin-top` / 单一 `padding` 一侧，不同时叠加上方底距与下方顶距，说明 `.s9-note` 顶部 8px 只给一次）。画布 24px。Panel 的普通内容 / 全宽背景文本条 / 带背景表头表格 / 带背景元素贴边四类留白与贴边规则见 [`s9-console-design-spec.md`](s9-console-design-spec.md) §4.1.1。带背景元素贴边判据：与面板边框之间没有其他元素且无自身 border 时必须贴边（左右贴内沿；正文首块上方不留 14px、直接贴头顶线，末块贴底内沿），贴边方向带自身 border 时保持 14px；内部竖 / 横分隔线用 `inset` 阴影实现，窄屏折叠与手机预览同口径——产品页同源规则见 [`docs/ui/modern.md`](../../ui/modern.md) §4.3。列表 / 网格型条目集合（条目用上下 border 分隔，或 KPI / 读数 / 页尾多格用行间横线、列间竖线分隔，如逐题判读 / 复习日历 / 干扰档案 / 考试日程 01–02 / 学习报告 01–02 读数格 / 页尾 AFTER 多格）只要分隔 border 与面板边框之间没有其他元素，集合就横向贴到面板左右内沿、集合内条目 / 格子保留左右 14px 内距，条目左侧竖向色轨在面板边缘且与文字相隔 14px（外缘带自身 border 时保持 14px 或改 `inset` 阴影）；集合上方摘要 / 末尾脚注的边线同步贴边；独立卡片网格保留自身 14px 内距，不按条目集合处理。
- 圆角阶梯：`--r1..5` = **4 / 6 / 8 / 10 / 14px**；弹层四角 `--r3`、卡片 `--r4`、手机壳 26px、七段屏 `--r2`。
- 控件高：`--ctl-h:40px`（输入 / 按钮 / 触发器）、`--ctl-h-sm:30px`（Chip / 工具钮 / 分页）；`.s9-btn--xs` 32px。
- 命中区：主要控件 ≥32px（下限 24px），桌面与移动端一致（控件高度全局统一、移动端不增高，见 `docs/design/modern/s9-console-design-spec.md §3.2`）；密集数据格按规范 `docs/design/modern/s9-console-design-spec.md §6.7` 登记例外 ≥30px。
- 图标：`--ico:20px`、1.8px 描边 / 24 网格；按钮内联图标 `.s9-ico-inline` 14px；指示灯 8px 属另一类。

### 4.3 配色

| 角色 | token | 暗色 | 亮色 |
| --- | --- | --- | --- |
| 页面底 / 卡面 / 内凹 / 深层 | `--bg` `--surface` `--surface-2` `--surface-3` | `#04050a` `#0b0d13` `#12151e` `#1a1f2b` | `#e8ecf3` `#f7f9fc` `#edf1f7` `#dfe6f0` |
| 正文 / 次要 | `--fg` `--muted` | `#f2f4fa` `#8a92a6` | `#141922` `#5b6573` |
| 行动色（底 / 字 / 上文字） | `--accent` `--accent-ink` `--on-accent` | `#ff6a3d` `#ff8a63` `#100604` | `#c2410c` `#9a3412` `#fff` |
| 选中 / 焦点 | `--blue` / `--on-blue` | `#6f8cff` / `#0b0d13` | `#2f5bd8` / `#fff` |
| 语义 | `--green` `--red` `--gold` | `#35e39f` `#ff5d5d` `#ffcf6b` | `#0f7a5a` `#c0362c` `#a8760a` |
| 描边 | `--line` / `--line-strong` / `--line-control` | `#222839` / `#3a4460` / `#5b6680` | `#d5dce7` / `#bcc7d6` / `#7a86a8` |
| 毛玻璃 | `--glass-chrome-*` / `--glass-panel-*` | 由 `--surface` 派生：外壳 92% + `blur(14px)` / 浮层 96% + `blur(18px)` | 同左（跟随 `--surface`） |

规则：一屏只有一个实心行动色；状态色只走 token；11 档 `--scale-*` 供色板 / 热力 / 图表；光晕在亮色归零；紫 `--violet` 只作氛围（规范 `docs/design/modern/s9-console-design-spec.md §6.7`）。每个功能性文字色组合在 `:root` / 亮色块都有 `/* a11y: … */` 标注，正文 ≥4.5:1、图形 ≥3:1（规范 `docs/design/modern/s9-console-design-spec.md §6.5`）。

### 4.4 字体与排版

| 层 | 字体 | 字号 / 字重 |
| --- | --- | --- |
| 页面标题 / 品牌 | `--font-display`（Bricolage + Noto Sans SC Display 900） | 标题 24–30px / 900，字距 `-.02em` |
| 正文 | `--font`（Geist + 中文系统黑体） | 15px / `line-height:1.55` / 400 |
| 数字 / 频率 / 倒计时 / 呼号 | `--font-mono`（IBM Plex Mono 400/600） | `--font-variant-numeric: tabular-nums` |
| 标签 / 说明 | `--font` / `--font-mono` | `--text-xs` 12px；纯英文数字微标签可用 `--text-2xs` 10px |
| 中文下限 | — | **≥12px**（`S9.enforceMinFont` 守卫） |
| 输入框 | — | `--text-base` 16px（防 iOS 自动缩放） |

资源路径：5 条 `@font-face`（4 个字族，Mono 分 400 / 600）均指向 `../../../../public/fonts/...`；从仓库根起 `python3 -m http.server` 预览时才能加载。

### 4.5 响应式规则

| 断点 | 触发条件 | 主要变化 |
| --- | --- | --- |
| `< 1024px` | 控制台外壳 | 顶栏工具区与画布收紧 |
| `< 900px` | 外壳 | 侧栏收起、状态条与工具区重排（15 条规则） |
| `< 768px` | 外壳档 | dock / 页内菜单按钮显示，顶栏导航接管；与五档互斥 |
| `< 720px` | 状态词 | 状态词精简 |
| `< 640px` | 品牌 / 工具区 | 品牌副标题折叠、板体内边距收紧 |
| `< 480px` | 顶栏 / 板头 | 分隔与状态条隐藏、板头重排 |
| `< 360px` | 品牌 | 品牌文字折叠 |
| `#board[data-view='mobile']` | 容器宽（**不是视口**） | 99 条规则真实重排：360 / 390 / 480 三档、单列 `minmax(0,1fr)`、答题卡 5 列、顶栏「更多」改由 dock 打开 |

其他口径：安全区四方向 `--safe-*`；同一底边只允许一层固定层；`:has()` 不决定版式；断点值只在白名单内（规范 `docs/design/modern/s9-console-design-spec.md §3.2`、`docs/ui/modern.md §2.1`）。

### 4.6 动效与状态

- 三档交互时长：`--dur-fast` 120ms（按压 / 图标微动）、`--dur` 180ms（换态）、`--dur-slow` 320ms（展开 / 弹层）；统一 `--ease`，勾选用 `--ease-pop`。
- 循环动画只服务品牌主视觉与实时数据：1800 / 2400 / 2800 / 3600 / 3800 / 4200 / 18000ms；**滚出视口必须 `paused`**（`data-offscreen`）。
- 弹层：180ms 进 / 120ms 出，`data-state='closed'` + `pointer-events:none`，卸载延迟只用 `S9.presence`（规范 `docs/design/modern/s9-console-design-spec.md §4.4`）。
- 降级：`data-reduce='1'` / 系统 `prefers-reduced-motion` → `--dur*` 归 1ms、`exitMs()=0`；`data-anim='off'` → 首帧与循环为静态终态；打印 `animation:none`。
- 状态矩阵 8 态（HOVER / ACTIVE / FOCUS / SELECTED / EXPANDED / DISABLED / ENTER-EXIT / ICON）见规范 `docs/design/modern/s9-console-design-spec.md §6.1`。

### 4.7 无障碍契约

- 焦点环 `outline:2px dashed var(--blue)` + `outline-offset:2px`，不用 `outline:none` 抹掉；模态聚焦面板、关闭归还触发者（规范 `docs/design/modern/s9-console-design-spec.md §6.3`）。
- 错误态只认 `aria-invalid='true'`；Select 容器镜像同一属性，选中后清除。
- 图标按钮 / 无可见标签控件必填 `aria-label`；`F.field` 的 `for` 与控件 `id` 配对；装饰性 SVG `aria-hidden='true'`。
- 角色契约：开关 `role=switch` + `aria-checked`；选项 `role=option` + `aria-selected`；表格排序 `aria-sort`；弹层触发器 `aria-haspopup/expanded/controls`；模态 `role=dialog` + `aria-modal`（规范 `docs/design/modern/s9-console-design-spec.md §6.4`）。
- 状态变化同步「视觉 + 文字 + ARIA」三通道；`#s9-live` 为 `role=status` `aria-live=polite`。

### 4.8 命名与状态词表

- 类名一律 `s9-*`，BEM 风格（`s9-panel__head` / `s9-btn--accent`），不用 ID 选择器；`data-*` 属性名 kebab-case。
- DOM 状态值小写 slug（`idle` / `scanning` / `locked` / `no-signal`），显示文案可大写，由 `S9.stateToken` 转换（规范 `docs/design/modern/s9-console-design-spec.md §5.2`）。
- 交互只声明 `data-act`，行为集中在 `S9.onAction`；三语文案走 `S9.t(key)` / `S9.dict`（规范 `docs/design/modern/s9-console-design-spec.md §5.4`）。

## 5. 组件状态与交互总表

### 5.1 动作分组（54 个 `data-act` / 101 个 `case`）

| 组 | 代表动作 | 行为 |
| --- | --- | --- |
| 导航与切板 | `go` `dock-nav` `palette-pick` `site-search` | `S9.setBoard()` → `S9.render()`；⌘K 结果可带 `?q=` / 锚点 |
| 控制台开关 | `theme` `grid` `reduce` `mobile-view` `mobile-width` `viewport-desktop` `print` `scan` | 写 `S9.state` → `S9.syncChrome()` / `S9.render()`；视口宽度统一走 `S9.setPreviewWidth()`；打印走 `S9.buildPrint()` |
| 浮层 | `palette` `drawer` `close` `frame-more-close` `dlg-pick` | `open*` / `S9.closeAll()`；打开前 `S9.pkCloseAll(true)` |
| 表单与选择器 | `pk-toggle` `pk-opt` `pk-day` `pk-time` `pk-step` `kit-*` | 选项状态写回 `S9.state`，同步 `aria-*` 与错误态 |
| 页面业务 | `exam-*` `q-*` `due-pick` `heat-pick` `cat-pick` `tool-param` `wb-param` | 板内状态刷新；图表 → 列表联动只改行 `hidden` 与计数文案 |
| 反馈 | `sf-toast` `sf-bubble` `sf-tip` `mt-play` | Toast / 气泡 / 分镜播放 |

### 5.2 浮层生命周期与互斥

```text
打开：清 closeTimer → 清 data-state → 显示 → aria-expanded=true
      → （Picker）pkMount 挂 body 层并 pkPlace 定位
关闭：data-state=closed + pointer-events:none → aria-expanded=false
      → presence.close(el, done) 播完 120ms 再卸载 / 归位
重开：clearTimeout 取消卸载 → 清 data-state 直接淡入，不闪
全局：Esc / 点遮罩 / data-act=close / 切板 统一收敛到 S9.closeAll()
```

### 5.3 渲染与焦点保持

`S9.render()` 全量替换 `#board` 之前：先 `pkLayerSweep()` 清孤儿浮层；同板改状态保留滚动位置；按 `data-*` 身份串（排除 `state` / `on` / `enter` 等易变键）找回同一控件，避免键盘操作被打断；切板 / 换视图才回顶部；渲染后 `S9.enforceMinFont()` 兜底中文字号。

## 6. 重构落地指引

### 6.1 迁移顺序（已完成）

拆分按 §1.2 的单向依赖自底向上执行，2026-11-28 一次完成并验证等价：

1. **M01** → `style/tokens.css` + `src/core.js` + `src/constants.js`（token、字体、图标路径、动效、路由快照与分组）。
2. **M07 + M04** → `fragments/icons/` / `containers/`（最小公共依赖）。
3. **M05 + M06 + M11 + M12** → `controls/` / `form/` / `data-display/` / `upload/`。
4. **M09 + M08** → `pickers/` / `overlays/`，接入 `runtime/presence.js`。
5. **M02 + M03 + M10** → `shell/` / `layout/` / `navigation/`。
6. **M13** → `home-visual/`（离屏暂停逻辑在 `runtime/interactions.js`）。
7. **M14** → `pages/<id>.js` 共 197 个文件（186 张页面级板 + 11 张规格 / 组件板）。
8. **M15** → `runtime/*.js` + `main.js`；`S9.onAction` 仍保留单一分发入口 `runtime/actions.js`。

**第二轮细分**：12 个族级文件按 `^F.<name> =` 边界再拆为 112 个组件文件，一族一文件夹；
覆盖度修复（C2）新增 `feedback/` 族 6 个组件，当时为 13 族 / 118 组件；
族首的区块注释归到该族第一个组件文件，切分前后非空行多重集一致（924 行）。

**等价性验证**：CSS 按连续区块切分，拼接可逐行还原原文；JS 两轮切分后非空行多重集与原文一致；
拆分时 JS 文件逐个 `node --check` 通过、组件文件各含恰好一个 `F.*` 定义；浏览器实测 17 CSS / 5 字体全部加载、
`Object.keys(S9.frag) = 120`、197 板渲染、双主题 axe 零违规、360/390/480 三档零溢出、离屏暂停与打印均等价。

### 6.2 每个模块的验收口径

- **零裸值**：模块 CSS 无裸 HEX / 裸 `z-index` / 裸毫秒；色值全走 `var(--…)`，时长全走 `--dur-*` / `S9.motion`。
- **状态完整**：每个可交互组件至少覆盖 hover / active / focus-visible / disabled / selected（或 on）/ loading（若适用）/ error（若适用）。
- **交互单一入口**：组件只声明 `data-act`，不内联 `onclick`、不直接改 `S9.state`。
- **无障碍**：`aria-*` 齐全，图标按钮有 `aria-label`，表单 `for`/`id` 配对，静置态 axe（WCAG 2.1 AA）`violations = 0`。
- **响应式**：360 / 390 / 480 三档 × 197 板零横向溢出；主要控件 ≥24px，控件高度全局统一（桌面 = 移动端，不增高）；中文文本无 <12px。
- **降级**：离屏循环动画 `paused`，`data-reduce` / `data-anim='off'` / `@media print` 生效。
- **回归命令**：`find docs/design/modern/s9/src -name '*.js' -print0 | xargs -0 -n 1 node --check`；规范 `docs/design/modern/s9-console-design-spec.md §9` 一键自检（按装配顺序聚合，数量见 §1.1）；`cargo make readme-check`、`cargo make check-structure`（完整门禁 `cargo make check`）。

### 6.3 落地到产品代码的边界（**硬规则**）

- 设计板是**独立提案**：`s9-*` 类名、`--s9-*` token、`S9.*` 运行时都**不进 `crates/app/`**，不要按本文目录直接复制类名与色值。
- 产品侧是四层：`crates/app/src/kit/`（语义槽派发）、`crates/app/src/kit_modern/`（现代风 `md-*` / `--md-*`）、
  `crates/app/src/ui/`（共享基础控件 / 像素实现，全站表单控件唯一来源）、`crates/app/src/components/`（业务组件层）。
  现代风与像素风不共享类名与 token，先确定改哪套皮肤（`docs/ui/decisions.md §3`）；原计划的 `kit_pixel/` 未实施，`ui/` 就是像素实现。
- 页面宽度只有 `PageHeader` / `PageContainer` 的 `max-w-5xl`，页面级动效只有 `interaction.css` 的 `#route-content[data-sig="…"]` 分支，新增路由必须在 `PageSignature::paths` 挑签名。
- 模态焦点与滚动锁走 `crate::focus::use_modal_focus` / `crate::overlay::use_scroll_lock`，弹层退场走 `crate::presence`；不要照搬原型的 `innerHTML` 全量替换。
- 不依赖浏览器的逻辑放 `ham-web-core` 并带单元测试；文案走 `t("域.词条")` 三语齐全。
- 本文的模块划分用于**语义对齐**；**全部 `F.*` 与 197 张板的逐项落点、状态 / ARIA 对齐、取值替换与不落地判定见
  [`s9-console-kit-mapping.md`](s9-console-kit-mapping.md)**，取值以 `docs/ui/modern.md §2` 为准。

### 6.4 已有守卫

| 守卫 | 保证 |
| --- | --- |
| 规范 `docs/design/modern/s9-console-design-spec.md §9` 一键脚本 | 无裸 `z-index` / 裸毫秒 / 大写 DOM 状态 / `!important` / 原生 `<select>`；路由快照与 `registry.rs` 一致 |
| `cargo make readme-check` | `docs/` 每份文档都在索引里、章节引用可解析 |
| `cargo make check-structure` | 文档内链、一文件一组件、风格门禁、现代风类名索引、断点白名单、弹层三件套 |
| 浏览器实测 | 197 板渲染、axe、双主题、三档移动预览、字体加载、打印、离屏暂停 |

## 7. 明确不拆 / 保持原样的部分

| 项 | 结论 | 原因 |
| --- | --- | --- |
| `S9.frag` 单一命名空间 | 保留 | 所有工厂挂同一对象，`kitall` 板的接入表由源码实时扫描生成，拆文件后仍须汇总到同名出口 |
| `data-act` + `S9.onAction` 单一分发 | 保留 | 拆成多个 action 文件可以，但入口只能有一个 |
| 状态载体 `data-*` + 小写 slug | 保留 | 样式、测试、读屏都按这套契约写 |
| 双主题「只换值不换角色」 | 保留 | 切主题不重建 DOM，色板 tooltip 由 `S9.refreshScale()` 就地刷新 |
| 197 张板的 `sig` 签名 | 保留 | 页面级动作按签名分支，新增路由必须挑一个；`pg_*` 板只取 `S9.ROUTE_ARCHETYPES` 已有签名 |
| 受控例外（氛围装饰、密集数据格、1.8px 图标、`--z-*` 13 档） | 保留并登记 | 见规范 `docs/design/modern/s9-console-design-spec.md §6.7`，改动前先读该节 |

## 附录 A · 工厂 → 模块索引（130 个，全量）

| 模块 | 工厂 |
| --- | --- |
| M02 控制台外壳 | `F.brand` `F.barTools` `F.toolButton` `F.navItem` |
| M03 页面骨架与版心 | `F.head` `F.frame` `F.frameMore` `F.frameMoreTrigger` `F.frameMorePanel` `F.frameMoreGroup` `F.frameMoreItem` `F.pageFoot` `F.mobileDock` `F.phoneDock` `F.panelHead` `F.sectionHead` |
| M04 版式容器与排版标签 | `F.panel` `F.card` `F.section` `F.sessionBar` `F.row` `F.stack` `F.cols` `F.spread` `F.rule` `F.label` `F.note` `F.mono` `F.tag` `F.badge` |
| M05 基础控件 | `F.btn` `F.chip` `F.chips` `F.chipClose` `F.choice` `F.choiceBox` `F.pagerBtn` `F.pager` `F.tabs` `F.switchButton` `F.switch` `F.bandChips` |
| M06 表单 | `F.input` `F.select` `F.textarea` `F.inputAddon` `F.field` `F.valueField` `F.errorState` `F.tableEmpty` |
| M07 图标与语义指示 | `F.iconSvg` `F.icon` `F.iconCell` `F.led` `F.ledRow` `F.scaleSwatches` |
| M08 浮层与反馈 | `F.dialog` `F.dialogLayer` `F.dialogSurface` `F.toast` `F.skeleton` `F.commandDialog` `F.tooltip` `F.wizard` `F.alert` `F.copyButton` `F.receiptRow` `F.judgeFeedback` `F.drillScore` `F.breadcrumb` `F.contextMenu` |
| M09 选择器族 | `F.pkPop` `F.pkTrigger` `F.pkPanel` `F.pkGroup` `F.pkOpt` `F.pkOpts` `F.selectPop` `F.pkCalendar` `F.pkCalBar` `F.pkCalGrid` `F.pkYearGrid` `F.pkYearCell` `F.pkCell` `F.pkClock` `F.pkClockItem` `F.pkNavBtn` `F.pkStepBtn` `F.pkStep` |
| M10 导航 / 目录 / FAB | `F.dirSearch` `F.dirItem` `F.dirSubItem` `F.dirSub` `F.fabIcon` `F.fabToggle` `F.fabClose` `F.fabRow` `F.fabSubItem` `F.fabMask` `F.fabSub` |
| M11 数据显示与仪器 | `F.table` `F.readout` `F.readoutCard` `F.readoutStrip` `F.readPath` `F.conceptCard` `F.tipRow` `F.tile` `F.tileButton` `F.stat` `F.progress` `F.bars` `F.waterfall` `F.spectrum` `F.scope` `F.wave` `F.meter` `F.seven` `F.knob` `F.slider` `F.qsl` `F.formula` `F.answerGrid` `F.toolChart` `F.workbenchChart` |
| M12 上传与文件 | `F.dropZone` `F.fileRow` `F.fileList` |
| M13 首页主视觉 | `F.propLab` `F.tower` |

> 校验方式：`Object.keys(S9.frag)` 的数量与「规范 `docs/design/modern/s9-console-design-spec.md §4.1`」一致；
> 本表由源码扫描 `^F\.\w+ =` 生成，新增工厂必须先归入某个模块再改本表。

## 附录 B · 页面板 → 分组 / 签名 / 主要依赖模块

| 分组 | 板（签名） | 主要依赖 |
| --- | --- | --- |
| 规格与思路 | `spec(system)` | M01 M04 M07 M11 |
| 学习闭环 | `home(landing)` `practice(practice)` `exam(exam)` `mistakes(browse)` `review(practice)` `progress(board)` `quest(practice)` | M03 M05 M08 M11 M13 |
| 内容与工具 | `reference(read)` `browse(index)` `tools(tools)` `toolworkbench(tools)` `lab(lab)` `indexref(index)` `knowledge(read)` | M04 M06 M09 M10 M11 |
| 实时与空间 | `dashboard(board)` `map(map)` `log(log)` `aux(log)` | M04 M11 M12 |
| 全局与组件 | `command(portal)` `kitall(kit)` `kitbase(kit)` `kitlayout(kit)` `navmenu(index)` `kitpick(kit)` `kitdisplay(kit)` `kitsurface(kit)` `components(kit)` `motion(motion)` | M02–M12 全量（组件展示板） |

186 张页面级板 + 11 张规格 / 组件板，共 197 张；逐项见 [`s9-console-page-coverage.md`](s9-console-page-coverage.md) §6。
