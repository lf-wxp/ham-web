# 端到端测试

> 单元测试跟着 crate 走（`cargo make test`）；这份管 Playwright：断言口径、覆盖范围、
> 覆盖率统计、CI 集成与本地排障。

**框架**：[Playwright Test](https://playwright.dev)（`@playwright/test` + `@axe-core/playwright`），单 project（Chromium），`fullyParallel: true`，每个用例一个全新浏览器上下文（`localStorage` 为空）。

**断言方式**：以可访问性语义为主（`getByRole` / `getByLabel` / `getByPlaceholder` + `toBeVisible` / `toHaveText` / `toHaveAttribute`），配合 `expect.poll` 等待异步落盘；数据落点直接读 `localStorage`（`page.evaluate`）校验；文件导入 / 导出用 `setInputFiles` + `waitForEvent("download")`；原生 `alert` / `confirm` 用 `waitForEvent("dialog")` 或预先挂 `page.on("dialog")` 自动确认（否则渲染进程被阻塞）。

**覆盖范围**（`e2e/tests/`）：

| 模块 | 用例文件 |
| --- | --- |
| 练习流程 | `practice_flow.spec.ts`（题库切换、只看本类新增 / 只练没做过、题内搜索跳题、题序切换确认、收藏、专项链接）、`study.spec.ts`、`swipe.spec.ts`（练习切题、闪卡自评、现代风知识卡片的滑动评级） |
| 模拟考试 | `exam_flow.spec.ts`（A/B 类规则与倒计时、标记、答题卡筛选 / 跳转、交卷确认、交卷后对错、中断恢复、薄弱项与自定义组卷、多选题勾选）、`exam_review.spec.ts`（考后复盘） |
| 复习与题库 | `study_modes.spec.ts`（闪卡、每日挑战、打印版）、`browse.spec.ts`（分类浏览搜索 / 筛选 / 分页 / 就地收藏）、`glossary.spec.ts`（术语表）、`mistake_topics.spec.ts`（易错知识点）、`notes.spec.ts`、`cards.spec.ts`、`listen.spec.ts`、`listen_modern.spec.ts`（现代风听题收信机） |
| 知识库专题 | `china_ham.spec.ts`（国内卫星频率表、409 MHz 合规对照）、`lora.spec.ts`（LoRa / Meshtastic / AREDN 专题与 `/tools` 的 LoRa 链路计算）、`radiogram.spec.ts`（NTS Radiogram / ICS-213 生成）、`modern_digital_modes.spec.ts`、`antenna_diy_modern.spec.ts`（现代风天线 DIY 施工单与 `.nec` 模板交接） |
| 日志与竞赛 | `log_form.spec.ts`（表单提交、必填校验、搜索筛选、编辑、清空二次确认、QSL 同步、本台信息）、`log.spec.ts`（ADIF 导入去重 / 导出）、`qsl_labels.spec.ts`、`qsl_image.spec.ts`（卡片影像）、`qsl_lotw.spec.ts`（LoTW 导入）、`qsl_sync.spec.ts`（多源三向 diff）、`qsl_designer.spec.ts`（卡片版式 / 导出）、`log_qsl.spec.ts`（日志侧 QSL 徽章与标记）、`contest_log.spec.ts` |
| 工具与实时 | `tools.spec.ts`（计算器）、`backup.spec.ts`（数据备份导出 / 导入 / 合并 / 非法文件；自定义远端同步与自动同步：读写令牌分离、首次连接 / 启动期用户改动（默认合并）/ 首次确认、永久 / 暂时性错误、QSL 影像开关）、`account_sync.spec.ts`（在线账号：注册 / 登录 / 退出、手动上传 · 恢复 · 合并、与自定义远端的两个自动同步开关互斥、条件写入与 412、新设备取回 / 冲突、改口令与注销；两套皮肤各一遍。默认用内存假服务接管 `/api/account/*`，`E2E_ACCOUNT_LIVE=1` 改打真实后端（需设 `ACCOUNT_DB`）以核对假服务没有漂移）、`waveform_lab.spec.ts`（调制波形与频谱、滤波响应、星座与眼图、香农容量、Smith 圆图、传播热力图）、`photo_processor.spec.ts`、`apt_decoder.spec.ts`、`psk_decode.spec.ts`、`ft8_decoder.spec.ts`（真实 20m 录音黄金标准、FT4 协议跑通）、`cw_decoder.spec.ts`、`cat.spec.ts`、`morse.spec.ts` |
| 同步落盘 | `account_attachments.spec.ts`（真实日志、扫描件编号迁移、NEC 存档的 IndexedDB 权威值、无效内容跳过）；与 `account_sync.spec.ts` 的延迟合并、`backup.spec.ts` 的仅获取多轮更新一起回归 |
| 天线建模 | `nec.spec.ts`（预设与几何编辑、地面与材质、`.nec` 导入导出、扫频与可用带宽、Yagi 向导、模板加载、拖拽与阵列复制、NVIS 覆盖） |
| 计划与全局 | `planning.spec.ts`（倒计时边界、备考计划）、`progress` 相关、`navigation.spec.ts`（导航跳转、主题、语言）、`search.spec.ts`（全站搜索）、`notifications.spec.ts`（权限与推送降级）、`storage_facade.spec.ts`（快照与权威层版本仲裁）、`i18n_plural.spec.ts`（en / es 复数形态回归） |
| 异常与降级 | `resilience.spec.ts`（题库加载失败、本地数据损坏、接口失败、存储写满）、`fatal.spec.ts`（wasm 兜底页）、`updates.spec.ts`、`new_features.spec.ts`、`a11y.spec.ts`、`knowledge_i18n.spec.ts` |

`smoke.spec.ts` 从路由表读取全部页面，在浅色 / 深色主题下逐一检查运行时错误、资源 404 与 axe（WCAG 2.1 AA）—— **新增页面会自动纳入**，无需改测试。`i18n_layout.spec.ts` 对全部路由做中 / 英 / 西三语布局回归（横向溢出、文本裁剪、越界、浮点未取整）。`mobile_overflow.spec.ts` 再把全部路由按 320 / 390px 两支手机宽度扫一遍，断言整页不出现横向滚动（`scrollWidth - innerWidth <= 1`，落在 `overflow-x: auto` 容器里的元素不算）。

```bash
cd e2e && npm ci && npx playwright install chromium   # 首次
cargo make e2e                                         # 构建本模式的发布目录并由 Playwright 启动服务器
cd e2e && E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test   # 直接测正在运行的 trunk dev
cargo make e2e-coverage                                # 只统计覆盖率，不跑用例
```

- 每个测试使用全新浏览器上下文（`localStorage` 为空），fixture 默认把练习 / 考试的快捷键说明标记为已看过；
- 需要「已有数据」的场景用 `page.addInitScript` 直接写 `localStorage`，不依赖真实操作累积。

**环境变量**（开关在 `e2e/playwright.config.ts` 与各 spec 里，这里是全集）：

| 变量 | 作用 |
| --- | --- |
| `E2E_BASE_URL` | 直接测已运行的站点（如 `trunk serve` 的 `http://127.0.0.1:3030`），不再自己起 release 服务器 |
| `E2E_PORT` / `E2E_DESIGN_PORT` / `DIST_DIR` | release 服务器端口、设计板端口和站点目录。直接运行默认 4173 / 4174 / `dist`，`cargo make e2e` 跟随[构建模式](deployment.md#构建模式) |
| `E2E_CHANNEL` | 改用本机已安装的 Chrome（`chrome`） |
| `E2E_WORKERS` | 并发数，默认 2。dev 构建没有 `wasm-opt`，CPU 密集用例并行时容易超时；机器好时可调大 |
| `E2E_UI_STYLE=modern` | **`mobile_overflow` 与 `i18n_layout` 默认只扫像素风；设成 `modern` 再扫一遍现代风。** 两档是互补的，不是重复：现代风有自己的 dock / 768 与 900 断点与大量专属类，像素风档全绿不代表现代风没有溢出（这一档曾长期没人跑，一跑就是 4 条红） |
| `E2E_CROSS=1` | 额外启用 firefox / webkit 两个 project，只跑 `cross_browser.spec.ts`（核心页面能开、无未捕获异常、三维图有 SVG 回退）；需先 `npx playwright install firefox webkit`，默认关 |
| `MOBILE_ONLY` / `I18N_ONLY` / `MOBILE_MAX_FINDINGS` / `I18N_MAX_FINDINGS` | 缩小 / 放宽这两个全站审计的扫描范围与报告条数；`*_ONLY` 填逗号分隔的路由子串（如 `I18N_ONLY=/mfsk-decode,/thor-decode`），只扫命中的路由，逐页修复时用 |
| `E2E_MIN_JOURNEY` / `E2E_MIN_ROUTE` | 覆盖率硬门禁阈值（CI 仓库变量，见下「集成到 CI」） |
| `LRPT_REAL_IQ` | 本地真实 IQ 样本路径；未设置时相关用例自动跳过 |
| `REAL_RECORDINGS_DIR` | `cargo make test` / `check` 中 MFSK 与 THOR 共用的录音目录，各自的 `MFSK_REAL_DIR` / `THOR_REAL_DIR` 非空时优先。并发执行和 `TEST_JOBS=1` 均先将录音及 `FLDIGI_SRC` 路径相对仓库根解析，再进入各包目录。 |
| `FLDIGI_SRC` / `MFSK_REAL_DIR` / `THOR_REAL_DIR` | Rust 侧（非 Playwright）对拍与真实录音用例的外部输入：fldigi 源码根目录、录音目录。默认由 `.cargo/config.toml` 指向 `tmp/fldigi-src` 与 `tmp/real-recordings`，所以 `cargo test` 会直接用准备好的输入真跑；输入没准备好时对应用例打印原因后跳过（`-- --nocapture` 可见），不会显示 `ignored` 也不阻断测试 —— **所以普通 `cargo test` 全绿不代表这些用例跑过**（CI 机器没有 `tmp/` 输入时就是跳过）。要强制跑，设 `REQUIRE_REAL_INPUTS=1`：输入缺失直接 panic，不再「跳过也算通过」，下面四个 `cargo make` 任务都已设置。`cargo make mfsk-xcheck` / `thor-xcheck` 与 `thor-real-test` / `mfsk-real-test` 会先准备输入再跑（录音任务用 `REAL_RECORDINGS_DIR`，MFSK 另下载 G4WNC 样本；缺 gMFSK 官方样本时跳过那两条）；外部源码与生成器都按 `Makefile.toml` 的 `FLDIGI_REV` / `FLDIGI_WEB_REV` 固定到具体提交（不跟随上游 HEAD；已有目录版本不符会报错，自带副本时设 `FLDIGI_ALLOW_ANY_REV=1`）；来源与命令见 `crates/mfsk/reference/README.md` |

**提交前两档都要看**：`cargo make e2e` 是 release 口径（与 CI 一致，含 `postbuild` 生成物）；`trunk serve` 方便逐页调试，
但它缺 `postbuild` 的产物，见下一节 ①。全站审计的现代风档：

```bash
cd e2e && E2E_BASE_URL=http://127.0.0.1:3030 E2E_UI_STYLE=modern \
  npx playwright test tests/mobile_overflow.spec.ts tests/i18n_layout.spec.ts
```

### 已知的失败与本地排障

**先分清三种红**，再决定要不要改代码：

**① `trunk serve` 的产物缺 `public/` 资产**（本地最常见、也最容易被误判成「抖动」）

`cargo make dev` / `trunk serve` 会把 `public/` 拷进产物目录；一旦这次拷贝没发生或产物被覆盖，dev 服务器对 `/data/i18n/*.json`、`/questions/*`、`/*-worker/*` 会返回 `index.html`（SPA 回退），于是：语言包解析失败 → 英文 / 西语界面回退中文、题库数据缺失 → 页面空白或整页挂载失败。**自检一条命令**：

```bash
curl -s http://127.0.0.1:3030/data/i18n/en.json | head -c 1   # 正常是 `{`，返回 `<` 就是缺资产
ls target/agent-dist/                                        # 人工开发对应 target/dev-dist/
```

缺了先停服务，按[构建模式](deployment.md#构建模式)核对目录，从仓库根重新执行 `cargo make dev`，不要跨模式清理他人的开发目录。

**知识库译文词典同理，而且 dev 永远没有**：`/data/knowledge-i18n/{lang}.json` 由 `postbuild` 把 `data/knowledge-i18n/{lang}/*.json` 合并而成，
`trunk serve` 不跑 `postbuild`，请求它拿到的也是 `index.html`。缺失时 `knowledge_i18n.spec.ts`、`callsign_insight.spec.ts`（en / es 档）与
`i18n_layout.spec.ts` 里依赖译文的页面会红 —— **别急着怀疑代码**：用 `cargo make e2e`（release 口径）复核，或拿现成的 `dist/` 起 release 服务器
（`DIST_DIR=dist PORT=3991 target/release/ham-web-server`，再 `E2E_BASE_URL=http://127.0.0.1:3991`）。这类症状包括 `waveform_lab.spec.ts:67`（英文阶数限定语）、`a11y.spec.ts`（练习页内容为空）、`i18n_layout.spec.ts` 的 `page.goto: Page crashed`。

**② CPU 密集用例在 dev 构建下需要余量**

未 `wasm-opt` 的 dev 构建比 release 慢一个量级，`nec.spec.ts:305`（Yagi 优化循环，60s 超时）在并行跑时容易踩线。**用 `--workers=1` 复跑**通过即可，不是回归。

**③ 真正与本仓库当前改动无关的既有失败**

| 现象 | 结论 |
| --- | --- |
| （暂无） | 原先记在这里的 `knowledge_i18n.spec.ts` 缺 `/milliwatt levels/` 译文，随 `data/knowledge-i18n/en/wspr.json` 补齐已不存在；以后出现再登记 |

**④ 快照型断言踩到防抖求解**（曾经被误记成上面的「既有失败」，已修）

`nec.spec.ts:104` 里「删掉负载后结果条应回到无负载时的值」一度稳定失败：求解是 250ms 防抖的，
用例删完导线**立刻**快照 `noLoad`，拿到的是**上一次（两根导线）**的结果，后面拿它当基准自然
永远对不上 —— 应用本身是对的（删负载后确实回到了无负载值）。修法是快照前先
`await expect(summary(page)).toHaveText(shifted)` 等结果落定。
**教训：对防抖 / 异步刷新的输出做快照，要先等它落定再读，别把「上一次的值」当基准。**

**⑤ 按键、快照赶在分批挂载之前**

页面的重块推到首帧之后再建（`Deferred`、地图分块、公式分批，见 [`docs/ui/motion.md`](../ui/motion.md) §7），用例若在 `goto` / 点击后**立刻**读 DOM 或按键，读到的是分批挂载的中间态：

- 地图类用例对 `svg.innerHTML` 做快照：三份世界是逐帧补齐的，快照前要先等三份都在（`maps.spec.ts` 灰线地图一度因此稳定红；修法是先等 `translate(-720 0)` / `(0 0)` / `(720 0)` 三个 `<g>` 都出现）。
- `modern_ui.spec.ts`（⌘K 调谐台、`/` 前缀图标输入框）与 `modern_a11y.spec.ts`（打开态表面）在 **dev 构建**下稳定红、**release 口径通过**：这三条在 `goto` 后立刻按键，dev 的未优化 wasm（百 MB 级）还在实例化时按键就丢了；等标题出现再按，⌘K 正常打开。看到这三条单独红先换 release 复核，别改调谐台。

> 本地逐页调试用 `trunk serve` 方便，但要**先确认资产完整**；跑整批回归或提交前请用 `cargo make e2e`（release 构建 + Playwright 自带服务器，口径与 CI 一致）。

**⑥ `updates.spec.ts` 的 waiting worker 用例只在 release 产物上成立**：「发现新版本」提示的 Service Worker 接线是 release-only（`!cfg!(debug_assertions)`），
`trunk serve` 的 dev 产物里那两条用例的提示永远不会出现，会在等 `发现新版本` 处超时 —— 不是回归，换 release 复核。用例用 `EventTarget` 做的假 Service Worker 容器喂数据（`seedWaitingWorker`），
所以它验的是页面这一侧的接线与忙态，**不验真实浏览器里 worker 的激活时序**（8 秒兜底的时长因此没有自动化覆盖）。

`smoke.spec.ts` 还会把 Leptos 的「在跟踪上下文之外读信号」告警当失败（规则见 [`docs/ui/decisions.md`](../ui/decisions.md) §7）。
这条告警只在 dev 构建（`debug_assertions`）里发声，`cargo make e2e` 的 release 产物下**恒不出现** ——
release 全绿不代表这条验过；改了界面派发，请在 `trunk serve` 上跑一遍冒烟。也别把它当成唯一防线：
它只覆盖「页面默认数据下真的会渲染到那段代码」，结构性误用由 `cargo make check-structure`
的「组件体里订阅风格信号」「风格读取闭包被立即调用」两条静态规则抓。

### 写用例的约定（每一条都踩过）

- **别用空洞的断言。** 「页面上没有 X」「这个列表里每一项都满足 Y」在选择器写错或页面没渲染时会**恒为真**。
  循环断言前先 `expect(count).toBeGreaterThan(0)`（带说明），否定断言前先 `settleFrames` / 等到目标态出现。
- **`toBeHidden()` 不等于「卸载了」。** 弹层关闭后元素留在 DOM 里播退场动画，期间它带 `aria-hidden`：`getByRole` 已认为它不存在、
  `toBeHidden()` 因此通过，但 `getByText` / `locator('…')` 不看无障碍树，仍会命中里面的文字。接下来要用文字计数时，先等对话框**卸载**
  （`expect(page.locator('[data-slot="dialog-content"]')).toHaveCount(0)`）。
- **自定义下拉按角色定位，不按标签。** 触发器与弹出的列表框**同名**（W3C APG 的 select-only combobox 也是这样），
  `getByLabel("转发器")` 会命中两个；用 `getByRole("combobox", { name })` 或 `fixtures.pickOption`。
- **断言 axe 之前先等页面「静下来」。** 入场动画会把文字短暂压到低不透明度，并行跑时 axe 撞上动画中段，就会偶发 `color-contrast` 误报。
  等法见 `modern_a11y.spec.ts` 的 `settle()`：应用已挂载（`#route-content[data-sig]`），`document.fonts.ready`，
  再轮询 `document.getAnimations()` 直到没有在跑的（最多 1.5 秒）。不要用 `networkidle`：首页等页面有定时轮询的接口，网络永远不空闲。
- **axe 的豁免只有一处：`e2e/tests/fixtures.ts` 的 `AXE_DISABLED_RULES`。** 目前只豁免 `link-in-text-block`
  （WCAG 1.4.1）：它要求正文行内链接有下划线 / 字重这类非颜色区分，而产品要求全站 `a` 免下划线，
  提高对比度也无解（亮色下「对卡片 4.5:1」与「与周围正文差 3:1」没有交集）。新增豁免写成常量的一项并写清原因，
  不要在单个 spec 里 `disableRules` 掉别的规则。
- **成对出现的过渡要都轮询。** 底色与文字色是各自起步的 120ms 过渡，只等其中一个变了就去读另一个，会偶发读到起点的旧值。
- **`page.goto` 之后按键 / 量滚动，先等页面真的渲染出来。** `goto` 只等到 `load`，WASM 应用这时还没挂载：
  全局快捷键（`?`、`/`）在监听器注册前按下就被丢掉，之后只能等超时；骨架阶段的页面又不够高，
  `window.scrollTo(0, 900)` 会静默停在 0，后面 `waitForFunction(scrollY >= 800)` 永远等不到。
  两条都用同一个办法等：先 `expect(<页面上的锚点元素>).toBeVisible()`（列表页等列表项，与 `.md-q-row` 同理），再按键 / 滚动。
- **现代风是平滑滚动，排版测量用的滚动要走 `behavior: "instant"`。** `html[data-ui-style="modern"]` 的 `scroll-behavior: smooth`
  会把 `window.scrollTo(0, y)` / `el.scrollIntoView(...)` 变成异步动画，紧接着的 `getBoundingClientRect` / `elementFromPoint`
  量到的是滚动前的位置（并行时偶发红）。测试里「把元素摆到视口」的调用一律写成
  `window.scrollTo({ top: y, behavior: "instant" })` / `scrollIntoView({ block: "center", behavior: "instant" })`；
  点击跳转是否真的平滑由 `modern_ui.spec.ts` 的专门用例守着（见 [`docs/ui/modern.md`](../ui/modern.md) §3）。
- **改了检测器 / 判定函数，就要给它配自测。** 放宽「会报问题」的逻辑（豁免、阈值、过滤）时，必须有用例钉住**该放过的放过、该抓的仍然抓**，
  否则它从一道门变成摆设。范例：`e2e/tests/layout_audit.spec.ts`（不依赖站点，用合成页面）。写完再做一次变异验证：
  故意把豁免改成「永远成立 / 永远不成立」，对应的自测必须变红。
- **验证用例有牙：** 用例通过只说明现状没问题。关键回归用例要做一次负向验证 —— 临时放回旧缺陷，看它是否红、红在哪条断言上，然后还原。
  放回缺陷后**先用一个独立的探针确认运行中的确实是变异版**，再下结论（dev 重建期间读到的可能还是上一版）。
  性能类的结构性用例（「首帧只建一部分」「各排各的任务」）用**改动前的发布产物**做负向验证：同一条用例在旧产物上红、新产物上绿。
  缓存类的用例守的是「缓存不能让数字过期」，不是「有缓存」，它在新旧产物上都绿是对的。
- **抓「首帧」「第一批」这类中间态，用 `MutationObserver` 记第一次出现，不要逐帧轮询。** 机器繁忙（并发跑全量）时两帧间隔被拖长，
  轮询会错过中间态、间歇红。观察器回调里取行数的第一个非零值，或记每个标记第一次出现在第几次回调里
  （同一个任务里挂上的节点会在同一次回调里一起送到，分在不同任务里则是不同的回调）。
- **逐帧采样量出来的时长，上限按实测帧间隔放宽，不要写死毫秒。** 采样得到的时刻天然带一帧的量化误差，
  机器繁忙时单帧能到 140–180ms：`ui_motion.spec.ts` 的「卸载不比动画结束晚太多」曾写死 `+120ms`，
  180ms 的退场被量成 361ms 就误报成「留了长长的空壳」。写法是下限留固定的 120ms（健康机器上一帧 16–30ms，
  严格程度不变），上限取 `max(120, 2 × 实测最长帧间隔)`，并在报错信息里带上单帧毫秒数 —— 慢机器与真回归要看得出区别。
- **后台标签页的行为用 `Object.defineProperty(document, "hidden", { get: () => true })` 模拟**（`addInitScript` 里写）。
  页面隐藏时 `requestAnimationFrame` 暂停，应用的 `after_paint::after_next_paint` 改为同步执行 ——
  帧循环里任何「原地等外部状态」的写法在这里会变成无终止的同步递归（栈溢出、页面直接不渲染）。
  这类用例的判据是「页头出得来、`pageerror` 为空」，见 `responsiveness.spec.ts`「补齐循环必须能结束」。
- **时序类用例要在高并发下重复跑才算稳。** 单跑通过不说明什么：`--workers=6 --repeat-each=3` 连跑几轮，一条都不红才算。
  间歇红先当真问题查（常是「计时器走完了但数据还没到」这类竞态），不要重试掩盖。
- **种日志用 `fixtures.seedLog`，别手拼 JSON。** `LogEntry.remark` 没有 serde 默认值，缺了它整本日志反序列化失败，页面拿到的是**空日志**，
  用例红得毫无头绪。种错题本用 `fixtures.mistakeRecord`。

两条改 UI 时的经验（动交互语义尤其重要）：

- **改了 `role` / `aria-*`，要按「断言里出现过这些属性」全仓搜 spec，不要按页面名找** —— Smith 圆图的用例住在 `waveform_lab.spec.ts` 里，按页面名找就会漏；
- `getByLabel` / `getByRole` 依赖的标签关联与 role 是**测试契约**：换组件时若动了它们，必须同步 spec（细则见 [`docs/ui/pixel.md`](../ui/pixel.md)）。

### 覆盖率统计口径

`cargo make e2e-coverage`（`e2e/scripts/coverage.mjs`）输出三条互不替代的指标，报告写入 `e2e/test-results/coverage.{md,json}`：

| 指标 | 定义 | 用途 |
| --- | --- | --- |
| 路由冒烟覆盖率 | `smoke` / `i18n_layout` / `mobile_overflow` 从路由表遍历全部路由做渲染 + 无障碍 + 桌面 / 手机宽度体检，恒为 100% | 保证「新增页面不漏测」 |
| 交互覆盖率 | 至少有一条功能用例通过 `page.goto` 显式访问过的路由数 / 路由总数（不含点击链接间接到达，口径保守可复现） | 衡量有多少页面有专属功能用例 |
| 关键流程覆盖率 | `e2e/coverage-targets.json` 中列出的核心用户旅程，已有用例标题命中的比例 | 真正反映业务场景覆盖，CI 门禁看这个 |

关键旅程清单（`coverage-targets.json`）覆盖：核心用户路径（练习 → 错题 → 复习 → 考试 → 复盘）、异常场景（题库加载失败、本地数据损坏、接口失败、存储写满、wasm 兜底）、边界条件（空呼号提交、空标题倒计时、多选题取消勾选、超大文件、非法备份文件）、权限校验（通知被拒、Web Push 不支持）、页面跳转（导航下拉、空态引导链接、404）、表单提交与数据交互（日志录入 / 编辑 / 清空、QSL 同步、备份导入导出、ADIF / Cabrillo 导入导出）。

新增功能时：先补用例，再把旅程追加到 `coverage-targets.json`（`grep` 为用例标题子串，需唯一命中；脚本会校验没有歧义）。

### 集成到 CI

`.github/workflows/check.yml` 的 `e2e` job 在构建 release 站点后执行 `npx playwright test`，随后运行覆盖率脚本：

1. 报告同时写入 job summary（PR 里直接可见趋势）与 `e2e-coverage` artifact（保留 30 天）；
2. 用仓库变量 `E2E_MIN_JOURNEY` / `E2E_MIN_ROUTE` 设阈值即可变成硬门禁（低于阈值时 job 失败）；当前默认不设阈值，只做趋势观测；
3. 失败时上传 `playwright-report`（含 trace，保留 7 天）。

本地提效：`cargo make check` 只做静态检查；改了 UI 再跑 `cargo make e2e`，只关心覆盖率变化则跑 `cargo make e2e-coverage`。

