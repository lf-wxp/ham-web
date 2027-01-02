# 动态背景增强审核与修复追踪

审核基线：`c3b8595e` 之后工作区里的未提交变更（产品 `kit_modern/{live_bg,page_mode}.rs` / `motion.rs`（原先加在
`interaction.rs` 的换页触发已回退，最终无净差异）/ `style/modern/{tokens.css,kit/105-live-bg.css}`、S9 设计板
`s9-console-design.html` / `src/{main.js,runtime/render.js}` / `style/{shell,tokens}.css`、生成的
`docs/design/pixel/press/s9-embed-base.css`、`docs/ui/{modern,motion,interaction,modern-classes}.md`、
`e2e/tests/live_bg_modern.spec.ts`、`perf-budget.json`、`ROADMAP.md` 与 `docs/engineering/performance.md`）。

画面与档位规范见[现代风规范](../../ui/modern.md) §3「动态背景（静默频段）」，动效规则见[动效规范](../../ui/motion.md) §四，
性能测量口径与体积预算见[性能规范](../../engineering/performance.md) §1、§5.2；上一轮（静态地球地平线）审核见
[s9-live-bg-review.md](s9-live-bg-review.md)。

勾选表示已修复并有复核依据；未勾选保持开放。

## 1. 审核发现与修复

- [x] **R01 · P1 · `motion.md` 仍写浅色不播**。`docs/ui/motion.md` 的换页脉冲段落仍写「首屏 / 浅色 / 静默 / 做题页 /
  减少动效不播」，与代码、`docs/ui/modern.md`（浅色照常播）、e2e（浅色用例断言触发）三处口径相反。已改：删掉「浅色」，
  改为「首屏 / 静默 / 做题页 / 减少动效不播（浅色照常播）」，并同步新的触发落点。
- [x] **R02 · P1 · `160ms` 裸毫秒违反设计规范**。产品 `105-live-bg.css`、设计板 `shell.css` 与生成的 `s9-embed-base.css`
  给 `.md-live-burst::after` 写了 `animation-delay: 160ms`，与 `s9-console-design-spec.md`「CSS 不写裸毫秒」及
  `docs/ui/motion.md` §六「时长只走 token」冲突；`docs/ui/modern.md` 的 token 清单也没有这一项。已改：产品
  `style/modern/tokens.css` 新增 `--md-dur-live-burst-gap: 160ms`，S9 `style/tokens.css` 新增 `--dur-live-burst-gap: 160ms`，
  两处 CSS 改用 `var(--…)`，`docs/ui/modern.md` 补登 token，`press.mjs build` 重生成并通过 `press.mjs check`。
- [x] **R03 · P1 · `performance.md` §5.1 现状表未随基线更新**。`perf-budget.json` 的基线已改到
  `3,765,816 / 16,850 / 207,341 / 5,325`，但 `docs/engineering/performance.md` §5.1「实测」表三行仍是上一笔 `/callsign`
  的旧值（19,836,400 / 3,756,926 / 预算 3,762,000 / 206,344 / 16,860），余量百分比也对不上。已改：按本轮合并终检产物
  整体刷新 §5.1 三行（R10 合并终检：raw `19,817,838 B` / br `3,767,687 B`、预算 3,779,000 B 余量 11,313 B ≈ 0.30%；JS `16,827 B` /
  样式表 `207,427 B` 余量 2,573 B ≈ 1.23%）。
- [x] **R04 · P1 · 三笔体积数字自相矛盾，baseline 取了最小值**。`performance.md` 与 `ROADMAP.md` 三条记录写下的「终检」
  wasm br 依次是 3,767,640 → 3,773,443 → 3,765,816 B：新增代码后最后一步反降 7,627 B，且 baseline 取了最小的
  3,765,816，若真实合并产物接近 3,773,443 则预算 3,779,000 B 的余量只有约 5.5 KB 而非文中 13,184 B。已改：
  重跑 `cargo make ci`（release + `postbuild` + `size-check`），用同一次合并终检产物统一 §5.1、§5.2 三笔与
  `ROADMAP.md` 三行（前两笔只保留预算调整与改动说明，不再写不可复现的中间体积；终检实测写在末笔），
  `perf-budget.json` 的 baseline 同步到终检产物（wasm `3,767,687` / JS `16,827` / 样式表 `207,427` / `sw.js` `5,325`）。
  实测合并产物 wasm br 3,767,687 B 比旧 baseline 高 1,871 B，预算余量 11,313 B ≈ 0.30%（不是旧文写的 13,184 B），仍在预算内。
- [x] **R05 · P2 · 注释仍是浅色旧口径**。`105-live-bg.css` 的弧线信号注释「只在暗色下画」、`shell.css` 同款注释
  （以及生成的 `s9-embed-base.css`）、`live_bg.rs` 模块注释「浅色…只留一条弧线」与「浅色保留全部动态层」的实现相反。
  已改：三处改写为「暗色与浅色都画（浅色改用提亮墨线）」「浅色照常画」，并重生成 press 产物。
- [x] **R06 · P2 · 做题页仍写换页脉冲属性并多一次强制回流**。`trigger_burst()` 只判 `data-live-bg=static`，但产品做题页
  （practice / exam / quiz）的档位仍是 `full`，只靠 CSS `body[data-page-mode]` 隐藏整层：进入做题页仍写
  `data-live-bg-burst` 并单独 `getBoundingClientRect()` 强制回流，与 CSS 注释「均不经过控制器」和文档「做题页不播」
  不完全一致；同时每次换页共有两次强制回流（脉冲一次、整页入场一次）。已改：拆成 `live_bg::arm_burst(path)` /
  `live_bg::fire_burst()`，由 `motion::RouteTransition` 在整页入场的同一次强制回流前后调用；
  `page_mode::is_quiz_route` 按目的地路由（经 `normalize_path` 归一）提前判掉 `/practice` `/exam` `/battle` `/daily-challenge`
  并顺手清掉上一页残留属性；`interaction::apply_route_signature` 不再触发脉冲；`modern.md` / `motion.md` /
  `interaction.md` 同步落点。e2e 补做题页用例。
- [x] **R07 · P2 · e2e 脉冲用例的时间窗竞态与覆盖缺口**。原用例在点击后经历 URL / 属性断言才轮询
  `getAnimations()` 的 running 状态，而脉冲只有约 1.1s，慢机可能错过窗口；产品侧也缺静默 / 做题页不触发、lite 档
  触发的用例。已改：`seedModern` 注入 `animationstart` 计数（只数 `.md-live-burst` 本体，不重复数 `::after`），
  断言改为轮询累计次数；重播用例等动画 idle 后再切页并断言计数 2；新增「减少动态效果换页不触发」「做题页不写、
  离开恢复」「轻动档换页触发」用例。
- [x] **R08 · P2 · `offset-path` 常驻动画的绘制成本风险**。新增 4 条 `offset-distance` 常驻动画（三条弧亮迹 + 第二轨道点），
  带沿路径移动的 `box-shadow`；`offset-path` 动画通常不走上层合成，存在逐帧主线程绘制开销，lite 档也保留两条亮迹。
  处理：按性能规范 §1 的测量手法对发布构建做补充对照采样（1440×900 桌面视口——`full` 档只在桌面自动出现；Chromium
  （`--use-angle=metal --ignore-gpu-blocklist --enable-gpu-rasterization`）、CDP `Emulation.setCPUThrottlingRate` 4 倍、
  每档 5 个新会话、站内导航 `/` → `/reference`、点击后 1.5 s 窗口的 `Performance.getMetrics` 中位数）：全开 `TaskDuration`
  +827.4 ms / `RecalcStyleDuration` +212.1 ms；仅停掉这 4 条 `offset-path` 动画时 +730.8 ms / +157.3 ms；动态背景关闭时
  +645.9 ms / +106.4 ms。三档的长任务都只有 1 次（约 212–228 ms，来自 `/reference` 首次渲染，与背景无关）；新动画的额外成本
  约为 `TaskDuration` +96 ms、`RecalcStyleDuration` +42–55 ms / 1.5 s（4 倍降速下，折合真实 CPU 约 24 ms / 1.5 s ≈ 1.6% 单核），
  `will-change: transform, opacity` 实测无改善（+212.8 ms / 1.5 s）。结论：不产生新长任务，但存在可测的常驻样式重算开销；
  保留与设计板双向一致的 `offset-path` 实现并记录测量，后续继续加层时优先改预计算 `transform` 关键帧或去掉亮迹 `box-shadow`。
  数字已记入 `docs/engineering/performance.md` §5.2 第二条。
- [x] **R09 · 已确认无问题**。安全：只操作装饰层属性，无图片 / 滤镜 / 输入 / 网络 / 运行时注入；层级 `aria-hidden="true"` +
  `pointer-events: none` 未变。暂停清单、减少动效、打印与做题页隐藏覆盖新增伪元素。门禁：`cargo check` / `clippy`
  （`wasm32-unknown-unknown`）、`rustfmt --check`、`node scripts/guards.mjs check-structure`（类名索引 8,705 双向一致）、
  `press.mjs check` 通过。

## 2. 验证记录

- `cargo make ci`（2027-01-02，含 R10 首页去重合改动）：通过（`check`、release `build-web`、`size-check`，68 项资源均在预算内；
  主包 wasm raw 19,817,838 B / br 3,767,687 B、样式表 br 207,427 B、JS 胶水 br 16,827 B、`sw.js` br 5,325 B）。
- `E2E_BASE_URL=http://127.0.0.1:4330 E2E_DESIGN_URL=http://127.0.0.1:4331 npx playwright test tests/live_bg_modern.spec.ts`：
  12 条全部通过（29.8s），含首页收起/恢复/回首页不写脉冲、减少动态效果、做题页、轻动档换页脉冲与重写后的重播用例；
  S9 设计板 home 板收起与 reference 板全开也由最后一个用例覆盖。
- `node scripts/guards.mjs check-structure`、`node docs/design/pixel/press/tools/press.mjs check` 与文档守卫（readme-check）通过。

## 3. 追加：首页传播模拟与动态背景重合（2027-01-02）

- [x] **R10 · P1 · 首页首屏的传播模拟与站点动态背景重叠**。首页右栏传播模拟自带电离层弧线、圆环底盘与台站
  同心波；站点动态背景同时铺着两条轨道环（含 8px 紫点）、三条电离层弧线及亮迹、瀑布扫描、两圈脉冲、台站光点、
  偶发流星与换页脉冲，两套圆环 / 弧线 / 光点叠在同一个首屏里（`md-live-orbit` 圆环与 `data-orbit="b"` 椭圆轨正好压在
  传播模拟的底盘与辉光上，弧线横穿读数与滑杆区），主次难辨。已改：新增 `html[data-live-bg-quiet="home"]`
  （`LiveBackground` 用 `use_location` 按路由写，首帧前同步落位避免闪一帧完整背景，卸载时摘掉；不改写档位属性），
  产品 `105-live-bg.css` 与设计板 `shell.css` 在首页收起与示意同构的 `.md-live-trace` / `.md-live-orbit` /
  `.md-live-sweep` / `.md-live-ping` / `.md-live-station` / `.md-live-meteor` / `.md-live-burst`（`.s9-live-*` 同款），
  只留星空、呼吸星点与地球地平线；设计板 `S9.syncLiveBg()` 在 `home` 板写同一属性；首页同时跳过换页脉冲
  （`live_bg::arm_burst` 用 `is_home` 提前返回并清掉残留属性，`S9.burstLiveBg()` 跳过 `home` 并清掉属性）。
  `docs/ui/modern.md` §3、`docs/ui/motion.md` §四、`docs/ui/interaction.md` 与两份 CSS / Rust 注释同步；
  e2e 新增「首页收起同构层、离开恢复、回首页不写脉冲」用例，原全开用例改在 `/reference` 等非首页路由验证，
  S9 用例改从 `reference` 板起测并覆盖 `home` 板收起；`press.mjs build` 重生成 `s9-embed-base.css`。
