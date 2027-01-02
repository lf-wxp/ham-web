# 中继台建设与维护现代风落地与审核追踪

审核基线：未提交变更（现代风 `/repeater-build` 落地）——`pages/repeater_build/{mod.rs,pixel.rs}` +
`modern/` 13 文件、`ham_web_core::repeater_build` 派生元数据、`kit/132-repeater-build.css`、三语
`knowledge.rpb-*` 52 条、设计板 `pg_repeater_build` 同步、`repeater_build_modern.spec.ts`。
设计见[中继台建设与维护页重设计方案](s9-repeater-build-page-redesign.md)，现代风规范见
[现代风规范](../../ui/modern.md)（§3 / §5.3 / §5.4），文案清理口径见
[产品页文案清理](s9-product-copy-cleanup.md)，体积预算见[性能规范](../../engineering/performance.md)，
测试口径见[测试规范](../../engineering/testing.md)。
本页记录第二轮（提交前）审核发现、修复落点、提交前 TODO 与复核状态；逐项状态可持续勾选追踪。

图例：`[x]` 已修复 / 已核对并有依据；`[ ]` 仍开放。级别沿用 P1 / P2 / P3 口径。

## 1. 审核发现与修复（2027-01-02）

审核范围：相对 HEAD 的全部暂存改动（38 个文件，+3,096 / −56）。对照设计板 `pg_repeater_build`、
`.s9-rpb-*`、`docs/ui/modern.md` §3 / §5.3 / §5.4、`s9-product-copy-cleanup.md` 与
`s9-console-design-spec.md` 逐项读源码核对；e2e 在 3000 端口开发服核对。

- [x] **R01 · P1 · 体积预算与 `cargo make ci` 未收口**。`perf-budget.json` 仍是上一页终检值（样式表
  `209,086 / 210,000`，余 914 B；主包 wasm `3,786,725 / 3,797,000`，余 10,275 B），而新分片
  `132-repeater-build.css` 17,613 B（单独 brotli `-q 11` 约 3.3 KB），样式表必然超限；新增 13 个视图文件 +
  52 条中文词条也会推高 wasm。`docs/engineering/performance.md` §5.1 / §5.2 与 ROADMAP 行没有本次预算记录，
  §11「验证记录」也没有 `cargo make ci` / `size-check` 输出。
  处理（2027-01-02 完成）：`cargo make ci` 通过（check + release 前端构建 + `size-check` 68 项均在预算内）；
  release 实测主包 wasm raw 19,913,077 B / br **3,791,518 B**（wasm 上限 3,797,000 B 不变，余 5,482 B ≈ 0.14%）、
  JS 胶水 br **16,821 B**、样式表 br **210,159 B**（超旧上限 159 B，预算 210,000 → **212,000 B**，余 1,841 B ≈ 0.87%）、
  `sw.js` br **5,340 B**、`decode-worker.js` br **2,896 B**。`perf-budget.json` 的 `baseline` 同步为
  3,791,518 / 16,821 / 210,159 / 5,340；`docs/engineering/performance.md` §5.1 表与 §5.2 落地条目、`ROADMAP.md`
  行同步（纯 CSS + 薄视图层 + 中文词条拆不进 Worker，增量来自剖面标记与 52 条中文词条）。

- [x] **R02 · P2 · 设计板与产品页文案未双向同步**。`docs/ui/modern.md` §5.4 / AGENTS 硬规则要求同一次改动
  同步两侧。产品页把 B1 分组改为「选址」、M2 短标签改为「日志」、三步读法改为 `看剖面 / 读五条 / 记维护`，
  设计板 `pg_repeater_build.js` 仍写 `台站` / `记录` / `剖面定位 / 原文核对 / 维护四条`，且读法措辞连
  §11「有意取舍」都没登记。已改：`pg_repeater_build.js` 同步 B1 分组 `选址`、M2 标签 `日志`、02 与 01
  脚注分组 / meta（`检测 / 日志 / 防雷 / 合规`、`选址 / 射频 / 供电 / 频差`）、读法条（含 `aria-label` 与
  `s9-sr-only` 维护标题）、数据契约表对应行；`s9-repeater-build-page-redesign.md` §1 / §2.1 / §2.2 / §2.3 /
  §4.1–§4.3 措辞同步，§11 R-04 与取舍条更新。

- [x] **R03 · P3 · 设计期说明改写残留与口径不一致**。zh `rpb-maint-foot` 开头的「四条按检测、日志、防雷、
  合规排列」是设计板「四条按 core 源顺序」的顺序说明；`rpb-maint-intro` 的「M2 / M4 没有周期词」偏元语言；
  `rpb-site-foot` 的「摘词只从说明里取词」、`rpb-site-intro` 的「五项按…排列」仍是派生 / 顺序说明；
  `rpb-scope` 写「检测、记录、防雷与合规」而卡片标签 / meta / 脚注都写「日志」。已改：三语五条词条
  `rpb-scope`（zh 改「日志」）/ `rpb-site-intro` / `rpb-site-foot` / `rpb-maint-intro` / `rpb-maint-foot`
  改为纯读者提示（只留「位置不按真实比例、不是接线图或施工图」「摘词只用于扫读」「只用于扫读，不表示
  优先级、执行顺序、周期或负责人」「本页没有勾选、打卡、提醒或记录功能」）；`repeater_build_modern.spec.ts`
  逐字断言同步；`s9-product-copy-cleanup.md` 的 `/repeater-build` 行与设计文档 §10 / §11 同步。
  回归：`repeater_build_modern.spec.ts` 结构用例与三语结构断言（en / es 页面无汉字）通过。

- [x] **R04 · P3 · 过时注释与实现相反**。`132-repeater-build.css` 顶部仍写「剖面是 360 × 300 固定比例插图
  （按 viewBox 比例锁盒居中），不做几何重绘」，与实现（100% 铺满 + `fit_svg_geometry`）及 `modern.md` §3
  矛盾；`repeater_build_modern.spec.ts` 头注释同样写「固定比例插图」。已改：两处注释改为「铺满剖面区并按
  盒子宽高比重绘，圆环半径 / 字号 / 描边保持原单位」。

- [x] **R05 · P3 · 设计文档失真与 ROADMAP 列数**。`s9-repeater-build-page-redesign.md`：line 7 仍指已拆分的
  `pages/repeater_build.rs`；§8.4 仍写「本页未改产品代码，未新增 e2e」、§9 第 1 / 3 / 4 条仍写「产品实现未做」
  「14 个译键……不需要进入产品词典」；§10 写复用 `kit_modern::use_svg_width` 而代码用 `use_svg_size`；
  §8.4 的「390 手机预览下约 12px、360 下约 11px」与几何不符（见 R08）。已改：路径改「重构前
  `pages/repeater_build.rs`（现 `pixel.rs`）」，§8.4 / §9 改为落地后的现状并指向本页，§10 改 `use_svg_size`；
  `ROADMAP.md` 行删去多出的第 4 列（表为 3 列），补审核文档链接与预算记录（R01 完成后）。

- [x] **R06 · P3 · 360 档铭牌字号未收一档**。设计文档 `:406-407` 与设计板 `page-specific.css:86759-86760`
  写窄屏铭牌标题 28px / 读数 20px，产品 CSS 无窄屏覆盖（320–360 仍是 32 / 22）。已改：`132-repeater-build.css`
  新增 `@media (width < 480px)` 档，`.md-rpb-plate-title b { font-size: 28px }` / `.md-rpb-plate-spec b
  { font-size: 20px }`；`repeater_build_modern.spec.ts` 三语 × 14 档布局用例新增两档字号断言
  （`<480` 28 / 20，其余 32 / 22）；`modern.md` `.md-rpb-*` 条目与设计文档 §10 记录该档。

- [x] **R07 · P3 · es M2 卡 tag 与首枚摘词同词、zh 范围说明「记录 / 日志」**。`radio.log`（es `Registro`）与
  `shell.logbook`（es `Registro`）共用同一西语词，M2 卡里 tag 与摘词都是 `Registro`；zh 已由 R03 统一为
  「日志」。处理：zh 由 R03 修复；es 同词**接受不修**——`i18n-check` 要求中文释义全站唯一，M2 标签只能复用
  `radio.log`、摘词只能复用 `shell.logbook`，改任一键的西语都会牵动全站导航 / 日志页 / FT8 / 最想通联等页
  与多条 spec，超出本页范围；在 `s9-product-copy-cleanup.md` 与本页登记为已知取舍。

- [x] **R08 · P3 · 剖面图内中文字号小于 12px、e2e 不覆盖**。剖面 SVG 图内字号保持设计板 14 / 11 viewBox
  单位，随显示高度缩放：桌面 292 × 262 约 12.2px、720–1023 约 11.3px、≤720 约 10.2px；e2e 的
  `minHanLabel ≥ 12` 只扫 HTML 节点。处理：**接受不修**——与设计板同口径（板内同为 14 / 11 单元）且符合
  其它页图表文字先例（`modern.md` §3 已登记：测量实验室曲线 9.5px 等）；修正设计文档 §8.4 的不实读数
  （改为按 14 / 11 × 显示高 / 300 的实测比例），`modern.md` §3 中继台段落补一句同样口径，明确不进
  HTML 的 ≥12px 断言。

- [x] **R09 · 已确认无问题**。安全：页面无输入 / URL / 存储 / 请求，`inner_html` 只来自静态词典与 core
  且经 `esc` 转义，索引均在界内（长度由 core 单测锁定）。性能：02 包 `Deferred`（22rem ≤ 实测下限
  366px，`performance.md` §2）、列表固定 5 / 4 项、无循环动画 / 监听泄漏、复用共享 `fit_svg_geometry`
  与 `use_svg_size`。无障碍：axe 5 组（深浅色 × 1440 / 390 + es）零违规，`role=list / listitem / img /
  group` 与名称齐全。三语词条 52 × 3 齐全、无死条目（`i18n-check` 通过）。

## 2. 提交前 TODO

- [x] R01 提交前执行 `cargo make ci`（check + release 前端构建 + size-check），把 `perf-budget.json` 的
      `max` / `baseline` 与 `docs/engineering/performance.md` §5.1 / §5.2 实测值同步到本轮终检产物，并回填
      ROADMAP 行与本页验证记录（wasm br 3,791,518 B / 样式表 br 210,159 B，样式表预算 212,000 B）
- [x] R02 设计板 `pg_repeater_build.js` 与设计文档 §1 / §2 / §4 同步 B1 分组、M2 短标签、meta / 脚注、三步读法
- [x] R03 三语五条词条去掉顺序 / 派生 / 元语言残留，`rpb-scope` 统一「日志」；e2e 逐字断言与清理文档同步
- [x] R04 两处过时注释改为「铺满 + 按盒子宽高比重绘」
- [x] R05 设计文档 §7 / §8.4 / §9 / §10 修正；ROADMAP 行去掉第 4 列（预算记录随 R01 补）
- [x] R06 `@media (width < 480px)` 铭牌标题 28px / 读数 20px，e2e 加字号断言，`modern.md` / 设计文档记录
- [x] R07 es `Registro` 同词登记接受；zh 范围说明统一「日志」
- [x] R08 剖面图内字号口径以设计板为准，修正设计文档 §8.4 与 `modern.md` §3 的读数
- [x] 新增本审核追踪文档、登记 `docs/README.md` 索引并在设计文档 §12 互链

## 3. 验证记录

- [x] `cargo fmt --all --check`：通过。
- [x] `node scripts/guards.mjs check-ui`、`check-structure`（8,857 个 `md-*` / 298 组、132 分片、断点白名单
      `<480` 在列、知识库词典挂载、文档内链）、`i18n-check`（三语各 11,934 条、运行时语言包与源一致、
      中文释义唯一、无死条目）、`e2e-check`（558 项）、`readme-check`、`press-check`：全部通过。
- [x] `cargo run -p ham-web-tools -- i18n-pack`：重新生成 `public/data/i18n/{en,es}.json`（各 11,934 条）。
- [x] 受影响行为（3000 端口开发服，`E2E_BASE_URL=http://127.0.0.1:3000`，dev 产物需合并
      `data/knowledge-i18n/{en,es}.json`，见 `testing.md` 已知环境口径）：`repeater_build_modern.spec.ts`
      **12/12** 通过（结构文案 / 剖面铺满剖面区并按盒子宽高比重绘、图例铺满且不拉伸 / 三语 × 14 档版式与零横向
      溢出 / Deferred 分批与 352px 占位 / 5 组 axe / 像素风旧版）；`i18n_layout.spec.ts`
      （`I18N_ONLY=repeater-build E2E_UI_STYLE=modern`）与 `mobile_overflow.spec.ts`
      （`MOBILE_ONLY=repeater-build E2E_UI_STYLE=modern`）各 **3/3** 通过（三语，像素风旧版知识页未改动，
      由首轮落地记录覆盖）。
- [x] `cargo make ci`：通过（check + release 前端构建 + `size-check` 68 项均在预算内；实测见 R01）。
