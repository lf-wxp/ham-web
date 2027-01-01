# 动态背景（地球地平线）审核与修复追踪

审核基线：`bb7ddf5e` 之后工作区里的未提交变更（产品动态背景 `live_bg.rs` 与 `105-live-bg.css`、S9 设计板
HTML / CSS / tokens、生成的 `s9-embed-base.css`、`docs/ui/modern.md` 与 `motion.md`、`e2e/tests/live_bg_modern.spec.ts`）。
画面与档位规范见[现代风规范](../../ui/modern.md) §3「动态背景（静默频段）」，动效规则见[动效规范](../../ui/motion.md) §四；
本页只记录审核发现、修复落点与复核状态。

勾选表示已修复并有复核依据；未勾选保持开放。

## 1. 审核发现与修复

- [x] **R01 · P1 · 档位文档与实现矛盾**。`docs/ui/modern.md` 的 `static` 档原写「仅静层」，本次改动已把静层定义为星空 + 地球地平线，
  而实现是整层 `display: none`；`crates/core/src/live_bg.rs` 的 `LiveBgTier` 文档注释仍写旧画面（「频带迹线」、缺轨道卫星与两圈脉冲、
  `Lite` 未提无轨道、`Static` 同为「仅静层」）。已改：`static` 档写明「整层不画（`display: none`，与没有动态背景时一致）」，
  `LiveBgTier` 三个变体按新画面、新称呼与 `lite` 无轨道口径重写。
- [x] **R02 · P1 · 超宽 / 矮窗口弧线跑出视口**。三条弧线改用 `vw` 定位后，第三条 `bottom: 44vw` 在视口宽高比大于 2.27 时整条落在视口上方
  （2560×1080、3440×1440、1920×800 均不可见），第二条 `29vw` 在 3440×900 等窗口同样出界；旧实现按 `vh` 定位不会有此回归。
  已改：产品 `105-live-bg.css` 的 `.md-live-bg` 与设计板 `shell.css` 的 `.s9-live-bg` 统一引入构图单位 `min(1vw, 1.6vh)`
  （`--md-live-u` / `--live-u`），地球圆、两道内圈、三条弧线与脉冲锚点全部按该单位换算；
  `press.mjs` 重新生成 `docs/design/pixel/press/s9-embed-base.css`。
- [x] **R03 · P2 · 脉冲下半圈画进地球圆**。信标脉冲圆心落在地平线上，`scale(.55 → 2.6)` 的下半圈会画在透明的地球圆内，
  与「从地平线上某点向上扩散」不符。已改：产品与设计板的 `.md-live-ping` 都加 `clip-path: inset(0 0 50% 0)`，
  只留向上的半圆波（缩放绕中心，底边始终贴地平线）。
- [x] **R04 · P2 · 弧线基类无效声明与两侧口径不一致**。`.md-live-trace` 基类的 `height` 与 `border-top-color` 被三条 `[data-trace]`
  全部覆盖；产品基类 `120s` 且无延迟，设计板基类 `110s` 且延迟 `-30s`。已改：基类只保留共有声明并统一取第一条（a）的 `110s` / `-30s`，
  三条变体各自声明高度、色值与垂直位置，两份 CSS 结构一致。
- [x] **R05 · P2 · 大圆地平线栅格开销**。`.md-live-earth` 原为 `200vw × 200vw` 加 `border-radius: 50%` 与 `box-shadow: 0 0 32px`。
  已改：尺寸走 `calc(200 * 构图单位)`，3440px 宽屏下直径由约 6880px 降到约 4608px；层是静态固定层且被
  `.md-live-bg { overflow: hidden }` 裁到视口，只在首帧与 resize 栅格化，不参与逐帧合成。保留 1px 边框加柔光
  （不改渐变重绘，避免两份 1px 抗锯齿口径分叉），按[性能规范](../../engineering/performance.md)的测量口径观察即可。
- [x] **R06 · P2 · 动效文档时长范围过窄**。`docs/ui/motion.md` 写 `.md-live-trace` 110–150s，实际第三条为 92s。已改为 92–150s。
- [x] **R07 · P2 · e2e 覆盖缺口**。浅色用例手写初始化脚本、未断言地球内圈伪元素与浅色样式；产品侧没有 `lite` 档用例。
  已改：`seedModern` 增加主题参数复用；浅色用例补 `::before` / `::after` 的 `display: none`、`box-shadow: none`、`opacity: 0.6` 断言；
  新增 390px 宽产品 `lite` 档用例，核对静层保留、前两条弧线保留与轨道 / 扫描 / 脉冲 / 第三条弧线隐藏；
  新增 2560×1080 视口用例，断言第三条弧线的包围盒仍在视口内，为 R02 提供回归护栏。
- [x] **R08 · 已确认无问题**。安全：装饰层 `aria-hidden` 加 `pointer-events: none`，未新增图片、滤镜、输入、网络或运行时逻辑
  （`live_bg.rs` 只增补 4 个静态 `span`），无错误处理缺口。动效：循环只走 `transform` / `opacity`，
  `data-live-bg-paused`、`prefers-reduced-motion`、做题页与打印均覆盖新元素。门禁：`docs/ui/modern-classes.md`
  类数（8237）与组内规则数一致；产品与 S9 的 HTML / CSS / tokens 双向同步；生成物由 `press check` 保证最新。

## 2. 验证

- [x] 静态守卫：`git diff --check`、`rustfmt --check --edition 2024 crates/core/src/live_bg.rs`、
  `node docs/design/pixel/press/tools/press.mjs check`、`ham-web-tools check-ui`、
  `ham-web-tools check-structure`、`ham-web-tools check-readme`。
- [x] 浏览器回归：在 Agent 模式 dev 服务（`HAM_BUILD_MODE=agent cargo make dev`）与设计板静态服务上运行
  `e2e/tests/live_bg_modern.spec.ts`，8 条通过（含新增的 `lite` 档、浅色伪元素与 2560×1080 弧线可见性用例）。
