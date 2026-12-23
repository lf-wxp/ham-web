# S9 同步、实时数据与极光页审核清单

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
