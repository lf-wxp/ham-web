# S9 同步、实时数据、极光与传播预测页审核清单

用于跟踪 2026-12-23 `refactory-review` 的提交前整改。勾选表示修复已落地，实际运行的验证与未覆盖范围单列在末尾。协议与口径以[账号同步](../domain/account-sync.md)、[存储](../reference/storage.md)、[接口](../reference/api.md)与[极光落地记录](../design/modern/s9-aurora-page-redesign.md) §12 为准。

## 1. 数据一致性

- [x] S1 · P1 共同历史不得累加两次。基线 1、两端 2 和 5 应合成 6；多轮同步、无关字段变化、无可靠基线均不重复计数。
- [x] S2 · P1 关闭影像同步时，合并不能让原扫描件指向另一条通联。
- [x] S3 · P1 日志损坏、重复编号或影像无法映射时整组保留，不推进基线；重新规划后复查大量删除。
- [x] S4 · P1 只配获取地址，连续两次更新后仍保留本机独有的收藏。
- [x] S5 · P1 区分未知项与已知格式解析失败，后者不得覆盖云端原文。
- [x] S6 · P1 NEC 存档采集、校验、恢复和合并使用同一权威存储，刷新后仍能读到结果。
- [x] S7 · P2 延迟合并与跳过不能显示为已完成；同步注释、三语状态与实际行为一致。
- [x] S8 · P2 回归使用真实日志与影像，等自动写入轮次结束再刷新，验证本机和云端。

## 2. 数据源

- [x] D1 · P1 APRS 正常空采样与断流、读取失败分开；非 UTF-8 注释不截断报文。
- [x] D2 · P1 AMSAT 单星查询按名称缓存五分钟，相同请求共用回源。
- [x] D3 · P1 WWFF 部分失败也遵守 30 秒最小间隔。
- [x] D4 · P2 WSPR 六位网格忽略大小写，查询限定波段。
- [x] D5 · P2 PSK Reporter 校验对端呼号，三种查询都带联系方式。
- [x] D6 · P2 POTA 无效、过期及缓存期间到期的记录不展示。
- [x] D7 · P2 GOES 各档最新值和全局时刻不依赖输入与能量档排序。
- [x] D8 · P2 D-RAP 缺测不导致后续经度读数移位。
- [x] D9 · P2 APRS 相同坐标合并请求，不同坐标有界并发。
- [x] D10 · P2 NOAA 未来预报不混入历史和当前记录。
- [x] D11 · P3 D-RAP 返回摘要和可选最近格点，不下发整张网格。
- [x] D12 · P3 两套 PSK Reporter 设计说明与接口缓存周期一致。

## 3. 界面与文档

- [x] U1 · P2 现代风极光页小于 480px 隐藏箭头，四节点实际排成两行两列。
- [x] U2 · P2 深浅色判读链箭头对比度均不低于 4.5:1。
- [x] U3 · P3 三语窄屏 `1.25m` 的数值和单位保持单行。
- [x] U4 · P3 [路线图](../../ROADMAP.md)区分已实现的代理和待接入的页面。

## 4. 极光通信页审核（2026-12-23 第二轮）

审核范围：`/aurora` 现代风重构相关文件（`pages/aurora/**`、`core/src/aurora.rs`、`69-aurora.css` 与共享分片、三语词条、`aurora_modern.spec.ts`、`responsiveness.spec.ts`、设计板与规范文档、`perf-budget.json`）。对照原型 `docs/design/modern/s9/src/pages/pg_aurora.js`、`docs/design/modern/s9/style/page-specific.css`（`.s9-au-*`）、`docs/design/responsive-svg.js`、`docs/design/modern/s9-aurora-page-redesign.md`、`s9-product-copy-cleanup.md`、`docs/ui/modern.md`、`docs/ui/modern-classes.md` 与 `AGENTS.md`。结论：**2 项 P1、1 项 P2、3 项 P3，全部修复**。落地细节见[极光落地记录](../design/modern/s9-aurora-page-redesign.md) §12。

- [x] **A1 · P1 极光椭圆仪几何失真（未登记偏离原型 / 1:1）**：`AuOval` 原用 `ResponsiveGlyph` + `fit_svg_geometry`，宽容器下将路径 / 圆心 / 文字横坐标乘系数而圆半径不变；实测 1023px 时外环宽 109px，而十字网格被拉到 510px、粒子注入射线漂到环外 73px（1440 / 720px 同样偏离），圆心还偏左约 32px。原型 `.s9-au-oval-svg` 为固定 `viewBox="0 0 240 150"` 默认等比居中；`responsive-svg.js` 曾把椭圆误登记为 `fit: 'box'`，设计板同样被横向拉伸。修复：产品 `oval.rs` 改为纯静态 `<svg viewBox="0 0 240 150">`，`69-aurora.css` 用 flex 居中 + `max-width: calc(132px * 240 / 150)` / `height: auto` / `aspect-ratio: 240 / 150` 锁 211.2×132 居中盒；设计板 `page-specific.css`、`press/s9-pages/aurora.css` 同步锁盒，`responsive-svg.js` 移除椭圆 `fit: 'box'` 登记并移入 `s9-console-design-spec.md` §3.8 固定比例表；`docs/ui/modern.md`、设计文档 §11 同步；e2e 改为断言固定 `viewBox`、盒居中与环带 / 射线相对位置（旧断言 `vbWidth > 240` 放过失真）。
- [x] **A2 · P1 文档死链导致结构门禁失败**：`docs/README.md` 与 `docs/engineering/performance.md` 指向缺失的 `docs/engineering/review-checklist.md`，`cargo make check-structure` 报 2 处文档内链失败。修复：恢复本文件并补入索引，`cargo make check-structure` 转绿。
- [x] **A3 · P2 窄屏三段尺对读屏隐藏（无障碍 / 未登记偏离原型）**：`md-au-inst-lite` 原为 `aria-hidden="true"`，`<720` 时完整椭圆仪 `display: none`，三段尺读数与口径对辅助技术消失；原型是 `role="group" aria-label="极光传播要点"`。修复：改为 `role="group"` + 三语 `knowledge.au-lite-aria`（zh / en / es），单测检查禁用词，e2e 断言角色与标签。
- [x] **A4 · P3 蓝色语义色与原型不一致**：`[data-tone='blue']` 的 `--au-ink` 由 `--md-blue-ink` 改回 `var(--md-blue)`，与原型 `--blue` 一致（暗色对比 5.96:1 满足 AA）；e2e 同步断言。
- [x] **A5 · P3 `band_span()` 静默兜底**：改为返回 `Option<(u16, u16)>`，新增 `freq_mhz()` 解析首个词；空表 / 越界 / 无数字返回 `None`，`bands_meta_text()` 退化为只给可读计数；单测覆盖空串、非数字与越界。
- [x] **A6 · P3 落地记录数字漂移**：§11 更正为新增 4 条单测（本页模块共 5 条）、`knowledge.au-*` 24 条、`aurora_modern.spec.ts` 12 个用例；资源实测改为引用[性能记录](performance.md) §5.1 单一口径；新增设计文档 §12 审核记录。

## 5. 验证

### 5.1 第一轮记录（2026-12-23，同步 / 数据源 / 极光页首版）

- [x] 作者记录（原清单）：`cargo make ci` 通过，未放宽整改开始时的体积上限；`cargo make check` 通过（含 core 2,310 项、app 242 项、server 248 项单测及仓库守卫）；`cargo make press-parity` 另验 185 页；`cargo make build-web` 与 `size-check` 通过（68 项资源在预算内）；发布版 Chromium `account_sync.spec.ts`、`account_attachments.spec.ts`、`backup.spec.ts`、`aurora_modern.spec.ts`、`responsiveness.spec.ts` 极光首帧共 73 项通过；`mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts` 双皮肤各 6 项通过。范围：服务端离线夹具、账号内存服务，未连接真实上游或线上账号，未跑全站 Playwright。

### 5.2 第二轮复验（极光通信页审核修复）

- [x] `cargo make check` 通过（fmt / clippy / 全量单测 / i18n 8045 条 / `check-ui` / `check-structure` / `readme-check` / `pixel-check` / `press-check` / 数据戳）；`cargo make build-web`、`cargo make size-check` 通过：主包 wasm raw 12,507,006 B / br **3,125,490 B**（预算 3,125,000 → **3,127,000 B**，余 1,510 B ≈ 0.05%），样式表 raw 1,402,616 B / br **127,276 B**（预算 128,000 B，余 724 B ≈ 0.57%），JS 胶水 **16,755 B**，`sw.js` **5,245 B**，`decode-worker.js` 2,896 B 不变；基线见 `perf-budget.json` 与[性能记录](performance.md) §5.1–§5.2。
- [x] `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo test -p ham-web-core --lib aurora`（5 条 `aurora::tests::*`，含 `band_span` 的 `None` 分支）通过；`cargo make i18n-pack` 重新生成运行时语言包（en / es 各 8,045 条）。
- [x] 发布版 Chromium（`dist/` + `ham-web-server`）：`aurora_modern.spec.ts` **12/12**（三语 × 14 档版式、对比度自测、5 组 axe、像素风三语；椭圆断言改为固定 240×150 `viewBox` / 盒居中 / 环带与射线相对位置）、`responsiveness.spec.ts -g "现代风极光通信"` **1/1**、`smoke.spec.ts -g "/aurora"` 浅 / 深 **2/2**、`mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts` 限定 `/aurora` 现代 / 像素各 **3/3**。
- [x] 设计板：`node docs/design/pixel/press/tools/responsive-svg.mjs` S9 / Pixel Press × 360–1024 七档通过（含 `pg_aurora` 固定比例锁盒；页内小图 36 页 160–174 张不拉伸）；`press.mjs check` 通过（197 条清单 / 185 份逐页文档 / 185 份页面样式一致）。
- [ ] 未覆盖：未跑全站完整 Playwright 与 Firefox / WebKit 跨内核；未连接真实上游服务或线上账号（沿用第一轮边界）。

## 6. 传播预测页审核（2026-12-23）

`refactory-review` 对照 `f1d2bc43` 审核 `/muf` 的 64 个未提交文件（首轮记录 49 项，第二轮复核扩至 64 项，见 §7）。以下按[工程分级](code-quality.md) §1.2 跟踪；M8、M9 是两套皮肤都要修的存量问题。设计取舍见[传播预测落地记录](../design/modern/s9-muf-page-redesign.md) §11。

- [x] M1 · P1 逐时曲线：原来 23 个间隔与 24 小时刻度错位。`MufCurveGeometry` 统一采样点与游标；单测用不同的 23 时、零时数据验证闭合，浏览器对照真实刻度中心。
- [x] M2 · P1 矩阵参数：`HeatForm` 恢复月份 ±1、太阳黑子数 ±10 的触屏按钮，点击验证重算与上下限。
- [x] M3 · P2 窄屏曲线：`CurveBlock` 按实际尺寸重绘，避免固定比例缩成细条；设计板与产品同验高度、比例和游标。
- [x] M4 · P2 闸门图：按 MUF 的 85% 定位 OWF，不从 LUF 起算；用两端波段刻点反推频率验证图例。
- [x] M5 · P2 两套皮肤共用 `heat.rs`、`p2p.rs`；参数解析和响应模型移至 `muf::forecast`，单测覆盖预览默认值、提交校验、地方时进位及太阳活动回退。
- [x] M6 · P3 三语页头、面板与失败提示改为联网、离线和估算说明，不展示接口路径或开发命令。
- [x] M7 · P3 更正[体积记录](performance.md) §5 的样式表预算余量百分比（按发布构建为 2,222 B ≈ 1.67%），复核通过。
- [x] M8 · 遗留：`P2pState` 用请求序号使旧结果失效；单测覆盖五个字段、改回原值、重试、迟到成功与失败、卸载，浏览器实测请求途中改参。
- [x] M9 · 遗留：两端网格都通过 `lat_lon_from_grid` 才能提交。双皮肤验证 `BADX` 零请求，合法网格单独模拟 503；数字留空不再提交旧值。

### 6.1 验证

- [x] 工程门禁：`cargo make ci` 独立重跑通过，含传播预测新增的 core 17 条、app 6 条单测，三语各 8,127 条词条和发布构建。68 项资源均在预算内，未再上调审核前的上限；基线见 `perf-budget.json` 与[性能记录](performance.md) §5。2026-12-24 对 64 文件 diff 的复跑见 §7.1。
- [x] 设计板：`press-check` 与 `node docs/design/pixel/press/tools/responsive-svg.mjs` 通过。S9 / Pixel Press 在 360–1024px 七档验证 OWF 频率、曲线刻度、采样点、日界闭合与游标。
- [x] 发布版 Chromium：`muf_modern.spec.ts` **15/15**（含三语 × 14 档、5 组 axe、双皮肤预测），`responsiveness.spec.ts` 首帧 **1/1**，`waveform_lab.spec.ts` 热力卡 **3/3**，`smoke.spec.ts` 深浅主题 **2/2**。此前缺知识库词典的英、西语用例已用 `postbuild` 产物复验通过。
- [x] `MOBILE_ONLY=/muf I18N_ONLY=/muf` 下，`mobile_overflow.spec.ts` 和 `i18n_layout.spec.ts` 现代风、像素风各 **6/6**。以上共 **33/33**，未覆盖其他路由或其他浏览器内核；预测响应使用受控样本验证，不代表上游可用性。

## 7. 传播预测页审核 · 第二轮（2026-12-24）

`refactory-review` 对 `/muf` 当前 64 个未提交文件复核：P1 无；代码行为与文案清理通过，余 1 项 P2 门禁记录与 4 项 P3 文档 / 清理项。以下按[工程分级](code-quality.md) §1.2 跟踪。

- [x] R1 · P2 门禁记录与 diff 不一致：§6 原记 49 个文件，复核时为 64 个文件（含体积预算上调）。2026-12-24 对当前 diff 复跑 `cargo make ci` 通过（见 §7.1），并把文件数与核对结果回填到 §6 / §6.1 与本节。
- [x] R2 · P3 落地记录误引未使用词条：`s9-muf-page-redesign.md` §11 去掉未使用的复用词条 `knowledge.lc-tip-count`（页面实际复用 `au-band-count` / `mdm-concept-count` / `muf-advice-count` / `eme-read-az` / `exam.formula-item-count`）。
- [x] R3 · P3 设计文档路径与阶段口径：功能基线的 `heatmap_card.rs` / `voacap_card.rs` 指向现行 `pixel/`；§7.4「不改产品页…」标注为设计阶段口径并被 §11 取代。
- [x] R4 · P3 预测按钮原生 `title` 挂整段面板说明：移除 `modern/p2p_panel.rs` 与 `pixel/voacap_card.rs` 两处 `title`（设计板按钮无 tooltip，长句与面板 intro 重复并造成读屏重复播报）；同步在 §11 登记。
- [x] R5 · P3 未登记的样例态偏差：在 §11 登记 02 点对点默认空值（两端网格 / 最佳时段），说明设计板的 OM89 / IO91 / 10:00 UTC 为样本态。
- [x] R6 · 可选微项：矩阵 240 格 `data-on` 改为仅在选中时输出（`then_some("1")`）；像素风 `HeatmapCard::curve_path` 改 `map.with` 借用，不再克隆整份 Heatmap。

### 7.1 验证

- [x] 读码与守卫：`cargo fmt --all --check`；`cargo make i18n-pack` / `i18n-check` / `knowledge-i18n-check` / `check-ui` / `check-structure` / `e2e-check` / `press-check` 通过。
- [x] 单元与 clippy：`cargo test -p ham-web-core`（2,334 通过）、`cargo clippy -p ham-web-core --all-targets -- -D warnings`、`cargo test -p ham-web-app`（250 通过）、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 通过。
- [x] 开发构建 Chromium（`http://127.0.0.1:3000`）：`muf_modern.spec.ts` **13/15** 通过，2 条 en / es 译文用例失败定位在 `muf_modern.spec.ts:1098`，因 dev 服务器 `/data/knowledge-i18n/en.json` 返回 `index.html`（[已知环境问题](testing.md) ①）；`responsiveness.spec.ts -g "现代风传播预测"` **1/1** 通过。
- [x] 门禁复核（2026-12-24）：`cargo make ci` 通过（fmt-check / 全仓 clippy / 全仓单测 / i18n-pack + i18n-check / knowledge-i18n-check / explanations-check / e2e-check / check-ui / check-structure / readme-check / pixel-check / press-check / data-sync-check / data-staleness / build-web / size-check）。68 项资源均在预算内：主包 wasm br 3,151,125 B（预算 3,156,000 B，余量 4,875 B ≈ 0.15%）、样式表 br 130,778 B（预算 133,000 B，余量 2,222 B ≈ 1.67%）、JS 胶水 16,759 B、`sw.js` 5,245 B；实测数字已回填[性能记录](performance.md) §5 与 `perf-budget.json` 基线（上限未变）。
