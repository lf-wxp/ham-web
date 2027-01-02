# 全站交互体验升级（现代风）

> 这篇文档回答四件事：**动效有哪几类、各在什么场景触发**；**页面之间怎么过渡**；
> **每个页面靠什么与别的页面不同**；**版式上改了什么**。最后给出「统一设计语言」与
> 「逐页个性」之间的取舍原则，以及落点、门禁与验收。
>
> 范围：只作用于现代风（`html[data-ui-style="modern"]`）。像素风的动效另有一套（`docs/ui/pixel.md` §2、
> `docs/ui/motion.md` 一至三节），本文任何一条都不改变它的外观与手感。数据、路由、URL、i18n 词条、无障碍语义一律不动。

## 0. 一句话结论

升级不是「换一套颜色」，而是把全站 181 条路由收进**一套动作语法**（7 类动作 + 12 个页面签名），
让每条路由既能被认出「这是哪一类页面」，又共享同一套曲线、时长与降级口径。
落点是三层：**路由层**（`#route-content` 上的 `data-sig` / `data-nav-dir`）、
**原语层**（`kit_modern/interaction.rs` 的按压反馈）、
**样式层**（`style/modern/interaction.css` 只按属性分支）。

## 1. 交互类型与触发场景

六类动作，全部只用 `--md-ease*` / `--md-dur*` 这一套曲线与时长；
「每页不一样」靠**动作不同**，不靠各页自创缓动。

| # | 动作 | 触发 | 表现 | 时长 | 落点 | 降级 |
|---|---|---|---|---|---|---|
| 1 | **悬停**（hover） | 指针进入可点表面（`@media (hover:hover)` 才启用） | 按钮上抬 2px、卡片只加深描边 / 投影（不位移）、聚光跟手（`--mx/--my`）、索引条目右移 3px | 120–180ms | `kit.css` §动效层 + `interaction.css` §4 | 触屏无 hover；`prefers-reduced-motion` 去掉位移 |
| 2 | **按压**（press） | `pointerdown`（全局一次事件委托） | 控件与整块可点表面：落点处一圈 1px **蓝环从 12px 扩到 120px**（挂在 `<body>`、固定定位，不被控件裁切） | 560ms（`--md-dur-scan`） | `kit_modern/interaction.rs` + `.md-ping`（类名必须全局唯一，曾因与首页旧 `.md-ring` 撞名让选项行按压时缩成圆） | 动效关闭时不注入任何节点 |
| 3 | **点击 / 状态**（click / state） | 选中选项、判分、切题、跳目录、答题卡点亮 | 选项「掐一下」（1→0.988→1）、格子弹一下（0.9→1.04→1）、日志编辑面板闪一圈蓝环、数字滚动（expo-out 760ms / 16 步） | 240–900ms | `kit.css` 签名段 + `motion::use_count_up` | 直接落到终态 |
| 4 | **滚动**（scroll） | IntersectionObserver 进入视口 / `animation-timeline: scroll()` | 折叠线以下的内容块滚到时浮现（30ms×≤4 档错峰）、顶栏底边刻度按阅读进度以橙 → 紫 → 蓝渐变点亮 | `--md-dur` / `--md-dur-slow` + 滚动进度 | `motion::reveal_modern_page` + `interaction.css` §4 + `01-base.css` `.md-nav-progress` | 不支持 `animation-timeline` 时底边刻度不点亮，内容照常浮现 |
| 5 | **键盘**（keyboard） | Tab / `⌘K` / `←` `→` / `Esc` / `Home` `End` | 焦点环（`focus-visible`）、调谐台、侧边翻题、弹层关闭 | — | `shortcuts.rs`、`palette.rs`、`presence.rs` | 无 JS 时仍是普通链接与表单 |
| 6 | **换页**（route） | 路径变化 | 见 §2；首屏与每次路由切换时顶栏底边刻度从左往右点亮一次后淡出（换页读条，`.md-nav::after` + `data-sweep`） | `--md-dur` / `--md-dur-fast`（整页淡入）；读条 `--md-dur-slow` | `motion::RouteTransition` + `kit_modern/nav.rs` | 首屏与同页筛选不播整页入场；减少动效下读条不点亮 |

**为什么按压要区分「涟漪」与「边缘环」**：形状规整的控件（按钮、胶囊、导航链接）可以在内部
插一个节点；整块卡片内部常有绝对定位的装饰，插节点会把布局挤歪，所以改成描边外扩。

## 2. 页面之间的过渡

一条路径、三层时序，任何新页面都不许再叠第四层：

| 层 | 承载 | 表现 | 时长 |
|---|---|---|---|
| ① 换页帧 | `#route-content.motion-page`（所有页面共用，含桥接页） | 整页**只淡入**，从半透明（0.55）起步，时长与页内浮现的方向按下表分流 | `--md-dur-fast` / `--md-dur` |
| ② 内容浮现 | `[data-reveal]`（由 `motion::reveal_modern_page` 登记：换页后三趟扫一遍，晚于换页才挂载的子树由 `watch_late_content` 按同一份清单补登记） | **只对登记时在折叠线以下的块**：12px 上浮 + 淡入，同批错峰 30ms（≤4 档）；首屏内容不重播 | 不透明度 `--md-dur`、位移 `--md-dur-slow` |
| ③ ~~共享元素~~ | **已移除**（原：调谐台跳转用原生 View Transitions） | —— | —— |

换页方向由 `ham_web_core::interaction::nav_direction` 判定，写在 `#route-content[data-nav-dir]` 上：

| 方向 | 什么时候 | 表现 | 语义 |
|---|---|---|---|
| `initial` | 首屏 | 沿用整页淡入（`md-route-enter`） | 不播换页动画，交给页面自己的入场编排 |
| `forward` | 层级变深（`/` → `/stats`） | 整页淡入 `--md-dur`；之后滚到的内容块自下浮入 | 「往里走了一层」 |
| `back` | 浏览器后退 / 前进键，或层级变浅 | 整页淡入 `--md-dur-fast`；之后滚到的内容块自上方 10px 落回 | 「退回去了」，比 forward 更快 |
| `lateral` | 同层级横跳、同页只改查询串 | 整页淡入 `--md-dur-fast`；内容块不位移 | 同级之间没有「深入」语义 |

整页（`#route-content`）永远只淡入，不加位移 / 缩放 —— 见下面第 4 条约束。首屏内容也不再逐块浮现：
登记发生在新页面画出来之后，已经在屏幕上的块再藏起来重播，用户看到的是「出现 → 消失 → 再浮上来」
（`motion::reveal_below_fold`）。方向感因此主要体现在整页淡入的快慢，以及之后滚到的内容块的位移方向上。
全站动态背景另有一次**换页一次性脉冲**（`.md-live-burst`，见 [`modern.md`](modern.md) §3「动态背景（静默频段）」与
[`motion.md`](motion.md) §四）：它不是页面过渡层，只由路由过渡 `RouteTransition` 在非首屏且不在首页的换页时（与整页入场共用一次
强制回流）给 `<html>` 挂一次 `data-live-bg-burst`，换页仍然只有上面三层。

五条硬约束（都是踩过的坑）：

1. **高频操作禁用 View Transitions**：VT 会先冻结一帧拍快照，练习翻题第二次起会卡到数百毫秒。
   题目切换用的是 `.md-practice .md-q` / `.md-exam .md-q` 的 CSS 动画，方向相反、动作相同。
   **调谐台跳转也踩了同一个坑**（2026-11-07）：点选一条之后整页冻住数秒 —— 拍「旧状态」快照时
   面板还开着，等于把整屏弹层（`blur(26px)` 遮罩 + 181 行结果）一起光栅化。
   去掉 VT 后同一操作 **4038 ms → 25–39 ms**，换页只保留 `#route-content` 的淡入。
   唯一的例外是**现代风明暗主题切换**（低频、一次只切色板，从点击处圆形揭示，见 `motion.md` §4）；
   不要把 VT 用到翻题、筛选、换页等高频交互上。
2. **位移只用 `translate` / `scale` 属性，不用 `transform`**：入场动画（`[data-reveal]`、`md-q`）
   已经占着 `transform`，两套写在同一个属性上会互相覆盖（表现是「悬停上抬把入场打断」）。
3. **换页动画只有一层**：历史上的「像素网点溶解 + `.md-root` 淡入 + 119 个页面的
   `animate-in`」叠成了「先淡一次再淡一次」，现在只剩 `#route-content` 这一条。
4. **不许给 `#route-content`（整页容器）做位移 / 缩放动画，只许 `opacity`**：它装着整张页面，
   对它做 `transform` / `translate` / `scale` 会让浏览器把整页提升成合成层并整张光栅化。
   iOS Safari（WebKit）上点一下底部栏要多等 150–250ms（工具页 300ms → 仅淡入 130ms，
   与完全关闭动画的 120ms 几乎一样），手机上放大到接近 1 秒，像素风没有这个问题。
   想要「方向感」就落在页内浮现项上（`[data-reveal]`，只有滚进视口的块才播，代价是固定的）。
5. **点击反馈先画出来，再做重活**：路由器在 `click` 之后同步渲染整张新页面，手机上要几百毫秒，
   这期间一帧都画不出来。dock 与目录面板的点击因此先改界面状态（目标项高亮、「更多」点亮、
   面板收起），等这一帧画完再导航或挂面板（`crates/app/src/after_paint.rs`）。配套两条：
   这些状态**不能挂颜色过渡**（过渡靠主线程推进，会冻在起步那一点上）；会和导航同时播的退场
   动画用缓出曲线（第一帧就降到很淡，冻住时只剩一层残影，不会新旧两页叠在一起）。

## 3. 逐页签名：12 个动作族

签名按**动作语义**分，不按模块归属分（`/antenna-theory` 与 `/antenna-analyzer` 只差一个词，
一个读、一个算，必须分开）。完整的「路由 → 签名」表是
`crates/core/src/interaction.rs::PageSignature::paths`，单测保证 181 条路由**每条都有且只有
一个签名**、且表里没有不存在的路由。

| 签名 | 覆盖（举例） | 独有动作 | 与邻居的差异 |
|---|---|---|---|
| `landing` | `/` | 首屏固定（无滚动视差）、数字起跳、模块卡甲板；开台清单逐行入位、7 日瀑布反向点亮（`interaction.css` 4.8） | 唯一有「编排式首屏 + 清单入位」的页面 |
| `practice` | `/practice` `/flashcards` `/listen` `/cards` `/daily-challenge` `/battle` `/morse` | 题卡**竖向**浮入、选项掐一下、左右滑切题 | 与 `exam` 同一动作、相反方向 |
| `exam` | `/exam` `/exam-review` `/exam-comparison` | 题卡**横向**推入、答题卡格子弹跳、倒计时危险呼吸 | 时间压力是这个族的特征 |
| `browse` | `/browse` `/mistakes` `/mistake-topics` `/bookmarks` `/most-wanted` | 无专属页级动作（题库浏览的版式由三面板与题卡承担，悬停反馈只在按钮上） | 面向「扫一屏再挑一条」 |
| `index` | `/glossary` `/q-code` `/prefixes` `/bands` `/cheat-sheet`… | 条目悬停右移 3px、筛选条吸附 | 面向「按字母/序号找」 |
| `tools` | `/tools` `/vna` `/nec` `/qsl-designer`… | 计算台目录行悬停右移（桌面 `.md-tools-item` / 窄屏抽屉 `.md-dir-sub-item`）、选中态边框、结果数字滚动；`/tools` 一次只挂当前工位，不再做滚动落点高亮 | 面向「算一个值」 |
| `lab` | `*-decode` `/waveform-lab` `/signal-id` `/sdr-waterfall` | 无专属页级动作（曾有的面板扫描带已移除） | 面向「看波形」 |
| `map` | `/map` `/grid-map` `/dxcc-map` `/grayline` `/satellites` | 可点标记（带 `<title>` 的多边形 / 圆 / 矩形）悬停描边提亮并变手形；抓手光标只由 `MapView` 内联样式管 | 面向「在空间里定位」 |
| `log` | `/log` `/contest-log` `/cabrillo` `/awards` `/countdown` | 无专属动作（页级只保留基础手感） | 面向「按时间排」；曾有的版心左侧「时间轴脊柱」已移除 |
| `read` | `/reference` `/radio-law` `/history` 及全部知识库页 | 章节编号、链接下划线擦出、页头短线 | 面向「读长文」 |
| `board` | `/stats` `/dashboard` `/progress` `/achievements` | 卡片投影加深、进度增长、数字滚动 | 面向「横向比较」 |
| `quiet` | 兜底（当前无路由命中，单测守着） | 只保留基础手感 | 新增页面忘了选签名时不会崩，但测试会红 |

**桥接页同样有个性**：签名写在 `#route-content` 上，尚未迁移到现代组件的那 160 多个页面
也拿到同一套 `[data-sig]` 分支（阅读页的章节编号就作用在它们身上），
不需要逐页改 DOM。

## 4. 布局创新点

不是「同一版式换颜色」，而是三处在**结构层面**动过的点：

| # | 页面 | 改动 | 为什么是结构改动 | 退化路径 |
|---|---|---|---|---|
| L1 | 首页 | 三张模块卡在 **640–899px** 从纵向堆叠变成**可拖拽的卡片甲板**（横向吸附、键盘可走；`<640` 回退纵向列表，保证入口可发现） | 窄屏不再是「一条长列表」，一屏能看到 1.3 张卡，暗示还有内容 | 无指针事件 → 常规横向滚动；桌面仍是三列网格 |
| L2 | 检索页（`index`） | 搜索 + 筛选条**吸附**在顶栏下沿，结果列表从它下面穿过 | 长列表里改条件不必先滚回顶部 | 不支持 `backdrop-filter` 时退回实心底色 |
| L3 | 长文页（`read`） | 章节标题前出现**悬挂式两位编号**（`01` `02`…，`≥1024px`；仪器页的面板标题自带 `01–04` 编号，不进章节计数，排除名单含各仪器页类名如 `.md-rpt-page`） | 用 CSS counter 在正文之外长出一层「手册目录」，不改任何正文与翻译 | 窄屏不显示；`h2` 结构不变 |

这三条共同点：**零新增文案、零新增数据、零新增依赖**，全部由既有 DOM + 属性驱动，
所以 i18n、SEO、打印排版、e2e 定位契约都不受影响。

## 5. 统一与个性的平衡原则

1. **曲线与时长只有一套**：`--md-ease` / `--md-ease-out` / `--md-dur(-fast/-slow)`。
   个性体现在「动作」（竖翻 / 横推 / 编号），不体现在缓动。
2. **一页只有一个主动作**：练习是竖翻，就不再叠横向推入；阅读页有编号，就不再给卡片加入场位移。
   同时播两个主动作，页面会显得「到处在动」，反而认不出签名。
3. **幅度有上限**：位移 ≤14px（换页）/ ≤12px（浮现）/ ≤3px（悬停），缩放 ≥0.97。
   超过这个量级，动效就从「方向提示」变成「转场特效」。
   换页的具体值随方向变：**前进 `12px`、后退 `-10px`、平级不位移**（`interaction.css` §1）。
   这三个值同时是 `e2e/tests/responsiveness.spec.ts` 的期望矩阵，改一处必须两边一起改。
4. **反馈不改信息结构**：不加轮播、不藏入口、不改文案、不改 DOM 语义。
   所有交互原语都是**附加层**：删掉 `interaction.css`，页面仍然完整可用。
5. **降级优先于炫技**：三层开关（系统「减少动态效果」、设置里的动效开关、`@supports`）任一
   不满足时，都要退到「静态但可读」，而不是「卡在半路」或「内容隐身」。
6. **像素风零影响**：新样式全部以 `html[data-ui-style="modern"]` 或 `#route-content[data-sig]` 开头；
   `kit_modern/` 与 `style/modern/` 里不出现任何像素风标识（`check-structure` 守着）。

## 6. 工程落点

| 文件 | 职责 |
|---|---|
| `crates/core/src/interaction.rs` | 路由 → 签名、路由 → 层级 → 换页方向；10 条单测（覆盖率/唯一性/无死条目/方向/归一化） |
| `crates/app/src/kit_modern/interaction.rs` | 把签名与方向写到 `#route-content`；全局按压反馈（事件委托，一个监听覆盖全站控件） |
| `crates/app/src/motion.rs` | `RouteTransition` 在换页时落位签名与方向，并重启换页动画 |
| `crates/app/style/modern/interaction.css` | 换页方向三条 keyframes、按压扩散环（`md-ping`）、逐页签名、降级 |

数据流只有一条：

```
location.pathname
  → core::interaction::{signature_for, nav_direction}
  → #route-content[data-sig][data-nav-dir]
  → style/modern/interaction.css 的 [data-sig=…] 分支
```

### 6.1 新增一个页面怎么接入

1. 在 `PageSignature::paths` 里把新路由登记到**一个**签名下（漏登记 `cargo test` 会红并列出路径）；
2. 页面若需要自己的主动作，只在 `interaction.css` 里加一条 `[data-sig=…]` 规则，不要写进
   `kit.css`，更不要写进 `.rs`；

### 6.2 门禁

- `cargo make check-structure`：现代风目录里出现 `pxl-` / `--pxl-` 直接红；
  组件体里订阅风格信号直接红；一文件一组件。
- `cargo make check-ui`：页面里 `transition-all` / `duration-<数字>` / `scale-*` /
  `hover:-translate-*` 一律红 —— 这些活都由本层用 token 完成。
- `cargo make check`：含 `cargo test`（core 的签名表）与 `e2e-check`。

## 7. 验收

`e2e/tests/interaction.spec.ts`：

| 用例 | 判据 |
|---|---|
| 每条路由都落位一个交互签名 | 10 条代表路由的 `#route-content[data-sig]` 等于预期 |
| 首屏 initial / 站内 forward / 后退 back | 调谐台站内跳转与 `goBack()` 下的 `data-nav-dir` |
| 按压有扩散环且自清理 | `pointerdown` 后 `<body>` 出现 `.md-ping`（`position: fixed`、1px 蓝描边），600ms 内消失 |
| 窄屏模块卡可拖拽 | 拖动后 `scrollLeft > 0`、拖完不跳转、`Home`/`→` 可滚 |
| 窄屏无整页横滚 | 320 / 390px `body.scrollWidth - innerWidth ≤ 0` |
| 减少动态效果 | 不注入涟漪，且没有元素停在 `opacity: 0` |
| 像素风不装这套交互 | 按压后无 `.md-ping` |

回归口径：`modern_ui.spec.ts`（双设计系统）、`navigation.spec.ts`（`[data-nav]` 选择器与
本层的 `data-nav-dir` 不冲突）、`mobile_overflow.spec.ts`（180 路由 × 三语 × 两宽度）。

## 8. 已知未做（不要当成 bug）

- **触屏拖拽**沿用浏览器原生横向滚动（已有跟手与惯性），本层只接管鼠标；
- **地图 / 解码器的页面级专属动作**（定位脉冲、波形同步高亮）要等这两族页面迁到现代组件后
  才能落在自家 DOM 上；目前 `lab` 没有专属页级动作（扫描带已移除），`map` 只有可点标记的悬停提亮。
  这两族页面没有 `data-running` / `data-busy` 之类的状态属性可挂钩，要做「运行中」动效得先补属性；
- **签名规则要对着真实 DOM 写**：`.md-panel` 目前只由 `*Section` 系列、`/tools`、浏览 / 收藏 /
  参考页产出；`lab` 与 `map` 族大多仍是 `pxl-card` / `bg-card`。新增规则前先在页面里数一下
  选择器能命中几个节点（`interaction.spec.ts` 的 map 用例就是这么守的）；
- **共享元素过渡**只用于调谐台跳转；列表 → 详情的共享元素要等详情路由出现再做；
- 像素风**一行未改**：它在 `data-sig` 属性写入后不会有任何视觉变化（样式全部限定了现代风），
  这是设计约束，不是遗漏。
