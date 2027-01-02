# 动态背景无线电图层审核与修复追踪

审核基线：`c1d7973b` 之后工作区里的未提交变更（产品 `kit_modern/live_bg.rs` / `style/modern/kit/105-live-bg.css`、
S9 设计板 `s9-console-design.html` / `style/{shell,tokens}.css`、生成的 `docs/design/pixel/press/s9-embed-base.css`、
`docs/ui/{modern,motion,modern-classes}.md`、`e2e/tests/live_bg_modern.spec.ts`、`perf-budget.json`、`ROADMAP.md`、
`docs/engineering/performance.md`）。本轮在动态背景新增「无线电图层」：地球经线 `.md-live-meridian`、
导航下方无数字波段标尺 `.md-live-bg::before` 与调谐游标 `.md-live-bg::after`、台站 CQ 电报灯
`.md-live-station::before` 与高空信标灯 `.md-live-beacon`、弧顶反射节点 `.md-live-trace::after`、
灰线晨昏带 `.md-live-greyline`。

画面与档位规范见[现代风规范](../../ui/modern.md) §3「动态背景（静默频段）」，动效规则见[动效规范](../../ui/motion.md) §四，
性能测量口径与体积预算见[性能规范](../../engineering/performance.md) §1、§5.2；上一轮审核见
[s9-live-bg-enhancement-review.md](s9-live-bg-enhancement-review.md)。

勾选表示已修复并有复核依据；未勾选保持开放。

## 1. 审核发现与修复

- [x] **R01 · P2 · 浅色弧顶反射节点落在 `@supports` 之外**。三条 `.md-live-trace[data-trace=…]::after` 的浅色
  `background` / `box-shadow` 规则写在 `@supports (offset-path: ellipse(1px 1px at 50% 50%))` 之外（产品
  `105-live-bg.css`、设计板 `shell.css`）；暗色靠 `@supports` 内才给背景实现「不支持时不画」，浅色则在
  不支持 `offset-path` 的浏览器露出静态 4px 淡点，与注释 / `modern.md` 口径相反。已改：两处浅色节点规则移入
  `@supports` 块，`press.mjs build` 重生成 `s9-embed-base.css`。
- [x] **R02 · P2 · `modern.md` 浅色墨色百分比失真**。`docs/ui/modern.md` §3 写「标尺 34–50%、游标 68%、
  电报灯 / 反射节点 68%」，实际 CSS 浅色为标尺 38% / 42% / 54%、游标 72%、电报灯 78%、反射节点 60–68%
  （`105-live-bg.css` 浅色变量与节点规则）。已改：文档改为「经线 20–24%、标尺 38–54%、游标 72%」与
  「弧线 32–46%、轨道 40–44%、扫描 / 脉冲 / 换页脉冲 68%、电报灯 78%、反射节点 60–68%」。
- [x] **R03 · P2 · 两笔改动分别记录不可复现的中间终检体积**。`ROADMAP.md` 与 `performance.md` §5.2 的
  「无线电图层」条目各写了一套中间 `cargo make ci` 实测（wasm raw 19,913,288 / br 3,787,056、样式表 210,727、
  `sw.js` 5,341、类名索引 8,859）并称基线已同步，与下一条 P2 灰线晨昏带的合并终检并存，重复上一轮 R04
  指出的问题。已改：两处第一笔只保留改动说明，明确「两笔合并终检，体积 / 类名索引与基线见下笔」，数值只在
  末笔与 `perf-budget.json` 出现一次。
- [x] **R04 · P3 · 灰线嵌套在 `.md-live-earth` 内被父级 opacity 再乘**。`.md-live-greyline` 为免根子项增多
  触发 `view!` 展开而嵌在地球 span 内，`.md-live-earth` 自身 opacity 暗 .82 / 浅 .72 会把灰线的有效不透明度
  再乘一次：.55–.95 实际约 .45–.78（暗）/ .40–.68（浅），呼吸幅度被压缩、浅色比字面值更淡；两套皮肤嵌套一致。
  处理：不改结构（保住 wasm 体积），在 `105-live-bg.css`、`shell.css` 与 `modern.md` §3 写明有效不透明度口径，
  避免后来者按字面值调参。
- [x] **R05 · P3 · e2e 覆盖缺口与用例标题滞后**。S9 浅色段只断言星星 / 第一条弧线 / 第二轨道，未覆盖本轮
  新增图层；轻动档用例未断言电报灯动画仍在运行；「首页收起」「完整档」用例标题仍停在旧图层清单。已改：
  S9 浅色补经线 / 标尺 / 游标 / 反射节点 / 电报灯 / 信标灯 / 灰线的断言，轻动档补 `cwAnim` / `beaconAnim`
  运行断言，三条用例标题按现行图层口径更新。
- [x] **R06 · P3 · CSS 体积余量收窄（信息项）**。`md-live-cw` 约 76 行关键帧在产品 CSS、S9 `shell.css` 与生成的
  `s9-embed-base.css` 三处各一份，终检样式表 br 211,033 B，余量 967 B ≈ 0.46%（上限 212,000 B，仍在预算内）。
  处理：本轮不再拆写（S9 为独立皮肤，press 为生成物）；后续再往 `105-live-bg.css` 加规则需先核对预算。
- [x] **R07 · 已确认无问题**。逻辑：CQ 点划节奏与摩尔斯码元比例一致（点 1.667% / 划 5% / 码元间隔 1.667% /
  字符间隔 5%，20s 周期，前 45% 发报）；节点时长与延迟逐条对齐三条亮迹（动画 50% 对应 `offset-distance`
  75% 弧顶）；调谐游标 `translateX(100%)` 恰好走完 18%→82% 标尺；灰线圆环与地球同心（圆心 -88u、半径 100u）。
  档位：static / lite / home / paused / 打印 / 减少动效清单均覆盖新元素，S9 与产品同口径。安全：装饰层
  `aria-hidden="true"` + `pointer-events: none`，无输入 / 网络 / 注入面，电报灯约 1.7 Hz 低于 3 Hz 阈值。
  性能：新增动画只动 `transform` / `opacity`，无布局属性，灰线成本已按规范口径测量。体积：发布产物实测与
  `perf-budget.json`、`performance.md` 末笔、`ROADMAP.md` 一致。

## 2. 验证记录

- `cargo make ci`（2027-01-02，含 R01–R05 修复与 press 重生成）：通过（`check`、release `build-web`、`size-check`，
  68 项资源均在预算内；主包 wasm raw 19,913,327 B / br 3,787,513 B、JS 胶水 br 16,821 B、样式表 br 211,033 B、
  `sw.js` br 5,323 B、`decode-worker.js` br 2,896 B）。`perf-budget.json` 基线已同步为
  3,787,513 / 16,821 / 211,033 / 5,323，`performance.md` §5.1 / §5.2 与 `ROADMAP.md` 末笔同步。
- `DIST_DIR=target/agent/release-dist E2E_PORT=4193 E2E_DESIGN_PORT=4194 E2E_WORKERS=2 npx playwright test tests/live_bg_modern.spec.ts`：
  12 条全部通过（2.0m），含 S9 浅色新增图层断言（经线 / 标尺 / 游标 / 反射节点 / 电报灯 / 信标灯 / 灰线）与
  轻动档电报灯运行断言。
- `node scripts/guards.mjs check-structure`（类名索引 8,860 双向一致、文档内链）、`check-ui`、
  `press-check`（`press.mjs build` 重生成后与 `shell.css` 一致）、`readme-check`（本文件已登记
  `docs/README.md`）、`size-check` 通过；`rustfmt --check --edition 2024 crates/app/src/kit_modern/live_bg.rs`
  通过（本轮 Rust 代码无改动）。

## 3. 提交前状态

- 审核发现 R01–R06 全部已修复（R06 为信息项，不拆写），R07 复核通过，无安全 / 性能 / 逻辑阻断；
  §2 验证全部通过，**无遗留提交前 TODO，建议提交**。
