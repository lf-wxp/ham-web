# 代码质量规范

> **这份规范解决什么**：定义全仓代码质量的**长期标准**——分层边界、界面单一来源、可自动化
> 门禁、问题分级与证据口径。它是日常开发与代码审核的共同基准，**不是一次性审核计划**。
>
> **与既有文档的分工**（不要重复）：
>
> | 文档 | 管什么 | 状态 |
> | --- | --- | --- |
> | **本文** | 面向全仓、可反复执行的质量标准 + 检查清单 | 长期有效 |

本文只做三件事：**定范围**、**给检查项与判定标准**、**规定问题分级与记录口径**。具体缺陷按
§1.3 的模板记录，不另起编号体系。

---

## 0. 一页速览

| 范围 | 对象 | 规模（当前仓库） | 主要方法 | 主要产出 |
| --- | --- | --- | --- | --- |
| **A 架构** | workspace 30 个 crate、`core` 分层、单一事实来源、许可 | 30 crate / 约 1100 个 `.rs` | 读码 + 依赖图 + grep 断言 | 分层违规点、SSOT 缺口 |
| **B 构建与交付** | `Makefile.toml`、Trunk、postbuild、Docker、CI、体积预算 | 约 90 个 cargo make 任务、2 个 workflow | 跑一遍 + 读脚本 + 故障注入 | 门禁有效性结论、可复现性结论 |
| **C UI 框架** | `crates/app/src/ui/`、布局契约、a11y、i18n、像素风 | 55 个 UI 文件 / `check-ui` 的全部规则 | 机械门禁 + 抽样读码 | 规范漂移清单、组件缺口 |
| **D 页面** | 175 个路由、184 个 `pages/` 条目 | 分三层抽样（T1/T2/T3） | 全量机械项 + 分层人工审 | 页面审计卡、逐页结论 |
| **E 功能点** | 10 个能力域（题库、日志、解码、串口、天线…） | 见 §7 | 场景走查 + 边界值 + 口径核对 | 功能缺陷清单、口径不一致项 |
| **F 横向非功能** | 安全、隐私、性能、a11y、移动端、PWA | 全仓 | 工具扫描 + 定向验证 | 风险登记表 |

范围 A/B 先行，因为它们决定 C/D/E 的判定口径。

---

## 1. 证据口径与问题分级

### 1.1 证据口径（三级，缺一不可）

结论必须能落到下面某一级，**不接受「我觉得」**：

| 级别 | 定义 | 典型证据 |
| --- | --- | --- |
| **E1 机械** | 由门禁 / grep / 脚本产出，可复现 | `cargo make check` 输出、`grep -rn` 命中、`twiggy` 报告 |
| **E2 读码** | 逐行读过并二次复核 | `文件:行号` + 因果链（输入 → 错误结果） |
| **E3 复现** | 独立脚本 / 页面操作跑出现象 | 最小复现步骤、截图、测试用例（修复前必红） |

AX.25 的 FCS 这类协议级缺陷，逐行读码（E2）没看出来，只有拿公开校验值独立复现（E3）才抓到
（单测与待验清单见 [`docs/domain/hardware-verification.md`](../domain/hardware-verification.md) 的 C4）。
凡是涉及**协议常数、外部格式、跨端互通**的条目，一律要求 E3。

### 1.2 优先级（影响 × 触发概率）

| 级别 | 判定 | 时限 |
| --- | --- | --- |
| **P0** | 数据错误 / 安全 / 隐私泄露 / 门禁完全失效 | 24 小时内修，修前禁止发版 |
| **P1** | 用户可见的功能错误、明显的口径误导、关键路径无测试 | 本迭代内修 |
| **P2** | 规范漂移、重复实现、维护成本、a11y 缺口 | 下一迭代，需有归属 |
| **P3** | 风格、微优化、文档措辞 | 进 backlog，可不修 |

### 1.3 问题记录模板（唯一格式）

每条问题按以下字段记录（编号用「检查项 ID + 序号」，如 `C3.1-1`、`E3.1-2`）：

```
范围/ID：   C3.1 / E3.1 …（对应本文检查项，同一条目多个问题加序号）
位置：      crates/app/src/pages/xxx.rs:123（必填，指向具体行）
优先级：    P0–P3
现象：      一句话说清「什么输入 → 什么错误结果」
证据：      E1 / E2 / E3 + 复现命令或步骤
根因：      机制层面，不写「没注意」
修法：      具体到函数/组件；涉及取舍时写「为什么不选另一种」
回归锚点：  修完后哪条断言会在修复前失败
状态：      ⬜ / 🔄 / ✅ / ❎（不修需写理由）
```

### 1.4 边界（明确不做的事）

- **不重复收录工具链已覆盖的问题**：格式、clippy、未使用变量、i18n 重复 key 等由门禁负责，
  审核只看门禁覆盖不到的地方。
- **不对「刻意的边界」提改进**：ROADMAP 的「刻意不做」与「已知边界」是设计决定，见附录 C；
  只核对「代码 / 页面文案是否如实反映了这些边界」。
- **不做性能压测的全量回归**：日常审核只对「每帧更新」的页面（频谱、NEC 三维、摩尔斯）做定向测量；
  全站扫描的口径与基线水位记在 [`performance.md`](performance.md) §1。

---

## 2. 门禁基线：已自动化的部分（先跑一遍，别人工重做）

改动提交前先跑一遍下表；任何一项红，先当 P0 处理，再开始内容审核。`check-fast`、`check-app`、`check-core`、`check-dependents`、`check-changed` 只用于开发反馈，范围见[任务清单](tasks.md)，不得替代 `check` 或 `ci`。

| 门禁 | 覆盖什么 | 命令 | 失败意味着 |
| --- | --- | --- | --- |
| 格式 | rustfmt（2 空格 / 行宽 100） | `cargo make fmt-check` | 代码未格式化 |
| 静态检查 | clippy `-D warnings`（原生 + wasm 前端，含 `scripts/decode-workers.sh` 的全部 Worker） | `cargo make clippy` | 有 lint 级缺陷 |
| 单元测试 | 构建与缓存隔离回归、core / app / server / tools / 各解码 crate、互操作及文档测试 | `cargo make test` | 逻辑回归 |
| 界面规范 | 机械守卫（圆角 / 原生控件 / 类名工厂 / CHIP_ON / 填充色当文字 / 模糊渐变 / 软阴影 / 宽度容器封闭清单 / 现代风圆角阶梯 …，条数以工具输出为准） | `cargo make check-ui` | UI 规范回潮 |
| 结构守卫 | 一文件一组件 / 页面手写吸顶偏移 / 组件体里订阅风格信号 / 风格读取闭包被立即调用 / 散落 alert() / core 碰浏览器 API / crate 反向依赖 / panic 宏 / 知识库译文词典挂载 / 现代风隔离与样式门禁 / 视口断点白名单 / 类名索引 / 阅读正文流体字号 / 弹层三件套 / 贴底固定层标记 / 文档内链（逐项见下方「机械守卫」小节） | `cargo make check-structure` | 结构/架构规范回潮 |
| 文案 | 重复 key、占位符数量、复数变体、死条目、语言包新鲜度、覆盖率 | `cargo make i18n-check` | 三语不齐或死词条 |
| 知识库译文 | 中文原文作 key 的漂移检测 | `cargo make knowledge-i18n-check` | 译文静默失效 |
| 解析表 | 答案一致性、重复注入、同题多版本分叉 | `cargo make explanations-check` | 解析与题库不一致 |
| 像素风 | 调色板对比度、`schemes.css` 与方案表一致、易错知识点热力格子（各方案 × 明暗 × 分类色 × 4 档）的文字对比度与相邻档可分辨度（仅像素风的 `--card` / `--foreground`）、指示灯灭灯对亮灯（绿 / 金两档，暗色另查信号格的 `--primary`）>= 3:1 | `cargo make pixel-check` | 对比度或生成物漂移 |
| 设计板 | PIXEL PRESS 的逐页样式与 S9 源一致（生成物不手改）、清单 / 页面文件 / 逐页文档 / 配色清单对得上；需要 node | `cargo make press-check` | 设计板生成物漂移（修法 `cargo make press-build`） |
| e2e 对账 | `e2e/coverage-targets.json` 里每条 journey 的 grep 必须在 spec 里唯一命中 | `cargo make e2e-check` | 关键旅程失去用例 / grep 歧义 |
| 注册表一致性 | 注册表 ↔ 导航 ↔ 路由 ↔ sitemap | `cargo test -p ham-web-app registry_check` | 新增页面漏注册 |
| 体积预算 | `perf-budget.json`（主包 wasm br 上限 1 950 000 B 等 7 项） | `cargo make size-check`（需先 `build-web`） | 产物超预算 |
| 端到端 | 全站冒烟 + 无障碍 + 三语布局 + 手机宽度 | `cargo make e2e` | 用户可见回归 |
| 覆盖率 | 路由冒烟 / 交互 / 关键流程三口径 | `cargo make e2e-coverage` | 覆盖趋势下降 |
| 镜像 | `/healthz`、SPA 回退、缺失资源 404、语言包与 Worker 可读 | `sh scripts/smoke-image.sh <image>` | 交付物不可用 |

---

## 3. 范围 A：整体架构

**目标**：确认「分层没有被穿透、常量只有一个出处、错误与边界有统一口径」。
**方法**：读码 + 依赖方向断言 + 同一概念多处实现的 grep 对照。
**产出**：分层违规清单（P1/P2）、单一事实来源缺口表、可疑模块清单（供 E 范围深挖）。

### A1 分层与依赖方向

| ID | 检查项 | 方法 / 证据 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| A1.1 | `ham-web-core` 不依赖浏览器 API | `cargo make check-structure` + 读 `crates/core/Cargo.toml` | 除 `cfg` 隔离的胶水外零命中 | 违规文件清单 |
| A1.2 | `crates/app` 不承载可单测的纯逻辑 | 抽 20 个 `pages/**` 中含 `fn ` 的文件，看是否有解析/判定/格式化函数 | 纯逻辑在 `core` 且有测试；`app` 只做 DOM 与视图 | 应下沉函数清单 |
| A1.3 | 解码器 crate 不反向依赖 `app` / `server` | `cargo make check-structure` | 零命中 | 循环依赖图 |
| A1.4 | worker crate 只做胶水 | 读 12 个 `*-worker/src/lib.rs` | 只有导出 / 参数解析 / 错误映射，无算法 | 越界实现清单 |
| A1.5 | `nec` 与 `core` 的 re-export 口径统一 | `grep -rn "pub use" crates/core/src/nec*.rs` + 页面 import | 页面只走 `ham_web_core::{cx, nec, …}` | 双入口清单 |
| A1.6 | 依赖方向无环、无重复 major 版本 | `cargo tree -d`、`cargo tree -p ham-web-app --depth 1` | 无环；重复版本有理由 | 依赖异常表 |
| A1.7 | workspace lint / edition / MSRV 统一 | 读根 `Cargo.toml` | `unsafe_code = "forbid"`、clippy 五组为错误级、MSRV 与 `.tool-versions` 一致 | 偏差项 |

### A2 单一事实来源（SSOT）

沿 ROADMAP 的「建设原则 3」逐条核对：**同一常量是否只存在一处**。

| ID | 概念 | 唯一出处（应然） | 检查方法 | 判定标准 |
| --- | --- | --- | --- | --- |
| A2.1 | 波段边界 | `core/src/bands.rs::AMATEUR_BAND_EDGES` | `grep -rn "1\.8\|3\.5\|144\.0\|430\.0" crates/app/src crates/core/src` 抽查 | 页面不复制频段数字 |
| A2.2 | 操作证权限与功率 | `core/src/license_classes.rs` | `grep -rn "100\s*W\|30\s*MHz" crates/app/src` | 结论由 core 计算，页面只渲染 |
| A2.3 | 路由 / 标题 / 图标 / 分组 | `core/src/registry.rs` | `cargo test -p ham-web-app registry_check` | 注册表 ↔ 导航 ↔ 路由一致 |
| A2.4 | 开放 API 契约 | `core/src/api_v1.rs` | 对照 `crates/server/src/api_v1/` 与 `/developers` 页 | 三者同源，无手抄字段 |
| A2.5 | 配色方案 | `core/src/color_scheme.rs` → `schemes.css` | `cargo make pixel-check` | 生成物与方案表一致 |
| A2.6 | 解码 Worker 协议 | `public/decode-worker.js` + `docs/domain/decode-worker-protocol.md` | 对照 `scripts/decode-workers.sh` 清单、包名与 Trunk 钩子发布的 JS / wasm 路径 | 每个 codec 的两份产物都可访问 |
| A2.7 | 内容指纹 | `core/src/fingerprint.rs` | 读注释与 git 历史 | 未改动（动了会导致解析全量失配） |
| A2.8 | 国际 / 地区口径 | 注释与数据一致 | 抽查 `bands.rs` 的「中国三区」注释与 `log_health` / `chirp_csv` | 注释不与数据自相矛盾 |

### A3 领域内核质量

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| A3.1 | 公开 API 的错误模型 | 抽查 10 个 `pub fn` 的返回类型 | 用 `Result` / `Option` 表达可预期失败，不用 `panic!` / `unwrap` | 可 panic 点清单 |
| A3.2 | 数值边界 | 抽查浮点入口（天线、传播、滤波器） | 显式拒绝 `NaN` / `inf` / 除零 / 负值；有单测 | 边界缺口表 |
| A3.3 | 单位与量纲 | 抽查计算器 core 模块 | 字段名带单位（`_mhz` / `_dbm` / `_uh`），换算集中 | 歧义字段清单 |
| A3.4 | 精度口径 | 抽查 NEC / 传播 / TDR / 磁环 | 文档注释写清假设与误差来源；页面文案不夸大 | 口径夸大点清单 |
| A3.5 | 测试有效性 | 抽查 10 个模块的测试 | 至少一条「已知答案」或「往返验证」，不是自编自解 | 自洽测试清单 |
| A3.6 | 数量级防护 | 抽查字符串 / 长度 / 采样率入参 | 有上限常量（`MAX_*`）且调用点复用，不各写一份 | 无上限入口清单 |

### A4 状态、存储与并发

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| A4.1 | 存储门面 | 读 `crates/app/src/kv.rs` / `idb.rs` | 小数据 localStorage、大数据 IndexedDB 权威层，页面不直连 `window.localStorage` | 绕过清单 |
| A4.2 | 写入版本仲裁 | 读 `kv.rs` 的版本号逻辑 + `storage_facade.spec.ts` | 「写入后立即刷新不丢最后一笔」有不变量注释与用例 | 竞态缺口 |
| A4.3 | 跨标签页同步 | `grep -rn "storage" crates/app/src/kv.rs` | `storage` 事件驱动，页面不各自监听 | 不一致点 |
| A4.4 | 异步代际 | 抽查 `spawn_local` 密集页面 | 有 `generation` / `mount_guard` 守卫，旧结果不覆盖新结果 | 竞态清单 |
| A4.5 | 生命周期清理 | 抽查定时器 / 音频 / Worker / 串口 | `on_cleanup` 里摘监听、断连、终止 Worker | 泄漏清单 |
| A4.6 | 配额与降级 | 读 `store.rs` / `kv.rs` 的失败分支 | 写满有全站提示，不静默丢数据 | 静默失败清单 |

### A5 许可与数据来源

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| A5.1 | GPL 边界 | 对照 [`docs/engineering/licensing.md`](licensing.md) 的 GPL 例外清单读 6 个 `Cargo.toml` | 许可声明齐全，wasm 独立编译，无链接关系 | 声明缺口 |
| A5.2 | 第三方转写声明 | `LICENSES/` + 各 crate 文件头 | 版权与许可全文随发布物提供 | 缺失文件清单 |
| A5.3 | 题库数据版权 | 读 [`docs/engineering/licensing.md`](licensing.md) 与页面文案 | 明确「MIT 不覆盖题库数据」 | 文案缺口 |
| A5.4 | 数据出处与核对日期 | 抽查时效性页面（法规、波段、卫星、机型） | 页面底部有「依据 + 核对日期」，无来源的标「未收录」 | 无出处清单 |

---

## 4. 范围 B：构建与交付

**目标**：确认「同一提交能构建出同一产物、门禁真的会红、交付物真的能跑」。
**方法**：干净 clone 走一遍、故障注入验证门禁、读脚本与 workflow。
**产出**：可复现性结论、门禁有效性结论（逐条给「会红 / 不会红」）、构建耗时与内存记录。

### B1 可复现性

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| B1.1 | 工具链钉版本 | 对照 `Dockerfile`、`.github/workflows/*.yml`、`.tool-versions`、`Cargo.toml` 的 MSRV | 三处一致（如 1.100.0），无浮动 `@stable` | 漂移点 |
| B1.2 | wasm-bindgen 版本一致 | `sh scripts/decode-workers.sh` + 三处 awk 解析 `Cargo.lock` | 版本取自锁文件；解析失败有专属报错（不是「版本漂移」） | 误诊风险 |
| B1.3 | 前端构建参数 | 读 `Trunk.toml` / `index.html` / `.cargo/config.toml` | `wasm-opt` 参数、`erase_components`、release profile 与文档一致 | 参数漂移 |
| B1.4 | 干净环境构建 | 新目录 `git clone` → `cargo make setup` → `cargo make ci` | 一次通过，无手工步骤 | 缺失步骤 |
| B1.5 | 构建耗时与内存 | 记录 `cargo make ci` 与 `docker build` 各阶段耗时、峰值内存 | 与 [`docs/engineering/deployment.md`](deployment.md) 的实测表同量级；OOM 有明确提示 | 实测表更新 |
| B1.6 | 生成物入库边界 | 读 `.gitignore` 与 [`docs/engineering/architecture.md`](architecture.md) | Cargo 目录内的 Worker 缓存、`public/data/i18n/` 和各模式的发布目录不入库；生成方式有文档 | 边界模糊项 |
| B1.7 | 依赖升级对生成物的影响 | 升级 `ttf2woff2` / `resvg` / `brotli` 这类**产出入库文件或预压缩产物**的依赖时，用同一份输入在新旧版本下各跑一遍（两个版本可在 `/tmp` 的临时工程里并存，同 major 的 brotli 要分成两个工程）逐字节比；不要只看 `cargo make check` 绿 | 字节一致，或差异已量化并裁定（图标最大差 3/255 属抗锯齿舍入）；**默认值变了要显式写回去**（`ttf2woff2` 0.14 把 `encode` 默认改成不做 glyf/loca 变换，同输入大 16–19%，`pixel/fonts.rs` 的 `encode_woff2` 显式开启并带会变红的单测）；依赖升级与功能改动分开提交 | 产物变化清单、被上游悄悄改掉的默认值 |

### B2 产物完整性与预算

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| B2.1 | 产物清单 | `cargo make build-web` 后核 `dist/`：`index.html`、wasm、`data/i18n/*.json`、`data/knowledge-i18n/*.json`、`questions/`、12 个 `*-worker/`、`sw.js`、`sitemap.xml`、`changelog.json`、`license.html` | 与 [`docs/engineering/architecture.md`](architecture.md) 描述逐项对应 | 缺项清单 |
| B2.2 | 体积预算 | `cargo make size-check` | 7 项全部在 `perf-budget.json` 上限内；baseline 与实际差异合理 | 超限项 |
| B2.3 | 预压缩 | 检查 `dist/**/*.br` / `.gz` 与 `size-check` 的口径 | 以 br 压缩后体积判定，与实际传输一致 | 口径偏差 |
| B2.4 | 资源引用 | `grep -rn "src=\"/\|href=\"/" crates/app/index.html` + 打开 `/license.html` | 无 404、无 `apple-touch-icon-precomposed` 一类死引用 | 死引用清单 |
| B2.5 | 产物断言 | 读 `postbuild` 的断言步骤 | 关键文件缺失时构建失败，而不是静默产出半成品 | 断言缺口 |

### B3 部署与运行时

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| B3.1 | SPA 回退 | `curl` 未命中且无扩展名的路径 | 返回 `index.html`；带扩展名的缺失资源返回 404（不是 HTML） | 回退错误 |
| B3.2 | 缓存头 | `curl -I` 查 `sw.js` / `manifest.json` / `changelog.json` / `index.html` / 带 hash 的静态资源 | 前四者 `no-cache`，带 hash 者长缓存 | 头配置缺口 |
| B3.3 | 健康检查与容器 | `docker build` → `sh scripts/smoke-image.sh` | `/healthz` 200；distroless 非 root；`/app/data` 可写 | 镜像问题 |
| B3.4 | 运行时配置 | 逐项核对 [`docs/engineering/deployment.md`](deployment.md) 的环境变量表与 `crates/server` 读取点 | 表里有的代码都认；默认值一致 | 文档漂移 |
| B3.5 | 上游容错 | 读 `crates/server` 的超时 / 限流 / 缓存实现 | 建连、端到端、兜底三层超时齐全；429/504 有语义 | 容错缺口 |
| B3.6 | 静态托管降级 | 无后端启动前端，访问依赖 `/api/*` 的页面 | 页头显示离线快照时间或分级提示，页内静态资料与本地计算仍可用；不报错、不白屏 | 降级缺口 |
| B3.7 | 隐私面 | 读 `/api/push/*` 与日志 | 不落个人数据；订阅 endpoint 不可枚举；有总数上限 | 隐私风险 |

### B4 CI 门禁有效性（故障注入）

**只读 workflow 不算审过**。每条门禁都要亲手让它红一次，确认它真的会失败。

| ID | 门禁 | 注入方式（改完记得还原） | 期望 | 实际 |
| --- | --- | --- | --- | --- |
| B4.1 | `check` | 在任一 `.rs` 加一个 clippy 会报的写法 | job 失败 |  |
| B4.2 | `check-ui` | 在页面加 `rounded-lg` | job 失败并指出文件 |  |
| B4.3 | `check-structure` | 在一个页面里写 `sticky top-[100px]` | job 失败并指出文件 |  |
| B4.4 | `e2e-check` | 把 `coverage-targets.json` 某条 grep 改成不存在的串 | job 失败 |  |
| B4.5 | `i18n-check` | 删掉 en 的一条 key | job 失败（语言包新鲜度） |  |
| B4.6 | `size-check` | 把某上限调到低于 baseline | job 失败 |  |
| B4.7 | Docker 冒烟 | 删 `dist` 里一个 worker 目录 | 冒烟失败，且**推送发生在通过之后** |  |
| B4.8 | e2e job | 改坏一个 `aria-label` | 对应 spec 失败并上传报告 |  |
| B4.9 | 并发安全 | 连续两次 push 到 main | 不出现「旧提交覆盖 latest」 |  |

> 已知历史教训（必查是否复发）：镜像先 `push` 后冒烟、`docker manifest inspect` 任何失败都当
> 「tag 不存在」、清单脚本失败被 `set` 吞掉、CI 工具链浮动。

### B5 本地开发与文档一致性

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| B5.1 | `Makefile.toml` 任务 ↔ README 任务表 | 对比 `cargo make --list-all-steps` 与 [`docs/engineering/tasks.md`](tasks.md) | 表里每条都能跑；新增任务已入表 |
| B5.2 | `check` / `ci` 组成 | 读 `[tasks.check]` / `[tasks.ci]` 依赖数组 | `ci = check + build-web + size-check`，无遗漏（历史上漏过 `e2e-check`） |
| B5.3 | 开发服务器口径 | `cargo make dev` / `dev-full` | dev 不注册 SW；产物落 `target/dev-dist`；`/api` 代理可用 |
| B5.4 | 文档命令可执行 | 抽 10 条 README / `docs/engineering/tasks.md` 命令逐条跑（`apt-test`、`i18n-pack`、`dxcc-map`…） | 命令存在且成功 |

---

## 5. 范围 C：UI 框架与组件

**目标**：确认「界面只有一个来源、契约属性没被破坏、规范漂移能被门禁抓住」。
**方法**：门禁 + 结构扫描 + 抽样读码；**横向排版改动必须跑 `mobile_overflow.spec.ts`**。
**产出**：规范漂移清单、组件缺口（该有但没有的组件）、a11y 问题清单。

### C1 组件单一来源

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C1.1 | 原生表单控件零残留 | `cargo make check-ui` + `grep -rn "<input\|<select\|<textarea" crates/app/src/{pages,components}` | 仅在 `ui/` 与 §10 的「刻意的例外」清单内 | 漏网点 |
| C1.2 | 类名工厂零残留 | `grep -rn "input_class(\|button_class(" crates/app/src` | 只在 `ui/` 内部与例外清单 | 残留点 |
| C1.3 | 本地样式常量 | `grep -rn "const INPUT:\|const TEXTAREA:\|CHIP_ON" crates/app/src` | 零命中 | 回潮点 |
| C1.4 | 组件 API 一致性 | 抽查 10 个 `ui/` 组件 | 都有 `class` 覆盖通道；受控式 API 命名统一（`value` / `on_change`） | API 分歧 |
| C1.5 | 例外清单准确性 | `grep -rn "刻意的例外" crates/app/src` 对照 `docs/ui/pixel.md` §10 | 两处一致，且每条有理由 | 过期例外 |
| C1.6 | 组件缺口 | 对照 `docs/ui/pixel.md` §3 决策表 | 每类原生写法的替代组件已存在；缺的组件有明确待办 | 缺口表 |

### C2 布局契约

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C2.1 | 内容宽度唯一 | `grep -rn "max-w-5xl\|max-w-[0-9]\|container\|mx-auto" crates/app/src/pages` | 只允许 `PageHeader` / `PageContainer` 内出现；页面自己写宽度 = 违规 | 违规文件 |
| C2.2 | 页头与容器使用 | 抽查 20 个页面 | 用 `PageHeader` / `PageContainer`，间距通过 `class` 覆盖 | 手写骨架 |
| C2.3 | 第二根吸顶栏 | `cargo make check-structure` | `sticky top-[…]` 只在 `PageHeader` / `StickyPanel` 内；页面无固定像素偏移 | 偏移写死点 |
| C2.4 | 移动端横向溢出 | `MOBILE_ONLY=… npx playwright test mobile_overflow.spec.ts` | 320 / 390px 下 `scrollWidth - innerWidth <= 1` | 溢出页面 |
| C2.5 | 打印页尺寸 | 抽查 `/print`、`/qsl-labels` | `mm` 坐标是例外，有注释说明 | 未注明例外 |

### C3 文件与模块结构

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C3.1 | 一文件一组件 | `cargo make check-structure` | 每个文件最多一个返回视图的函数 | 超标文件 |
| C3.2 | 一族组件用文件夹模块 | 抽查 `ui/` 与 `pages/` 的多组件家族 | `mod.rs` 只放声明与重导出，子组件各占一文件 | 结构偏离 |
| C3.3 | 命名冲突规避 | 抽查 `dialog_root.rs` / `select_root.rs` / `chip_item.rs` 类命名 | 不存在 `mod` 与父模块同名的文件 | 命名风险 |
| C3.4 | 共享 token / context | 抽查文件夹模块 | 共享样式在 `shared.rs`，不在各子组件复制 | 重复常量 |
| C3.5 | 知识库译文词典挂载 | `cargo make check-structure` | 用了 `kt_tracked` / `core_text_tracked` 的页面（`pages/` 一级条目）里调了 `data::use_knowledge_i18n()` 或走 `KnowledgePage` | 漏挂的页面 |

### C4 表单与无障碍契约

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C4.1 | 标签关联 | 抽查 20 个表单页 | `Field` 的 `r#for` 与控件 `id` 配对；`getByLabel` 能定位 | 断链清单 |
| C4.2 | 无可见标签的控件 | `grep -rn "aria_label" crates/app/src/pages` 抽查 | 图标按钮 / 纯数字输入必有 `aria_label` | 缺失点 |
| C4.3 | 语义角色 | 抽查表格、图表、热图、对话框 | 表格有 `aria_label`；图表有 `role="img"` + 名称；对话框有焦点循环与还原 | 语义缺口 |
| C4.4 | live region 粒度 | `grep -rn "aria-live" crates/app/src` | 只包住会变的计数行，不包整块结果 | 过度播报 |
| C4.5 | 键盘可达 | 手动走查 5 个高交互页（考试、日志、NEC、Smith、地图） | 全程可 Tab 到达；无鼠标陷阱；`/`、方向键不抢占输入框 | 键盘问题 |
| C4.6 | 数字输入类型 | 抽查 `NumberField` 用法 | 允许小数 / 负号的字段用 `Decimal`，否则半截态会清空 | 类型误用 |

### C5 国际化

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C5.1 | 文案字面量在调用点 | 抽查 20 个页面 | 用 `t("域.词条")`，key 字面量直接写在调用处，不拼装 | 偏离点 |
| C5.2 | 三语齐全 | `cargo make i18n-check` | 三语 key 集合一致，覆盖率 100%，无死条目（条数以工具输出为准） | 缺口 |
| C5.3 | 复数 | `cargo make i18n-plural-candidates` + 抽查 `tf` 调用点 | 带计数的文案用 `tp` 且 en/es 有 `one` / `other` | 复数错误 |
| C5.4 | 响应式文案 | 抽查 `Signal::derive` / `move \|\|` 用法 | 切语言后不残留旧文案（`label=` 直接传 `t(…)` 是常见错） | 静态化点 |
| C5.5 | 运行时语言包 | 改一条译文 → `cargo make i18n-pack` → 刷新 | en / es 立即生效；漏跑时文档有自检命令 | 流程风险 |
| C5.6 | 知识库正文 | `cargo make knowledge-i18n-check` | 中文原文改过后译文不静默失效 | 漂移 |
| C5.7 | 例外（法规 / manifest） | 读 `docs/data/i18n.md` | 例外有文档记录，不是漏译 | 未记录例外 |

### C6 反馈、加载与空态

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C6.1 | 成功 / 失败反馈 | `cargo make check-structure` | 无 `alert(`；轻量反馈走 Toast，需确认的走 `MessageDialog` | 散落反馈 |
| C6.2 | 空态 | 抽查 15 个列表 / 数据页 | 用 `EmptyState`；「加载中 / 降级 / 筛选无结果」三态分开 | 空白页 |
| C6.3 | 加载态 | 抽查首屏资源页 | 页头先行 + 骨架占位 + `sr-only` 状态播报 | 裸文字加载 |
| C6.4 | Tooltip | `grep -rn 'title="' crates/app/src` | 原生 `title=` 已清零（SVG `<title>` 与组件 prop 除外） | 残留 |
| C6.5 | 错误文案可定位 | 抽查解码 / 导入 / 网络失败 | 有专属错误码文案，不把所有失败说成一句 | 笼统错误 |
| C6.6 | 错误态组件 | `grep -rn 'role="alert"' crates/app/src` | 错误块统一走 `ErrorState`（标题 + 原文 + 可选重试），现代风的 `.md-error` 与表单错误态同为 `--md-danger` 7% 掺色；手写 `bg-destructive/5` 会形成第二档红底 | 逐字复制的错误块 |
| C6.7 | 空态不冒充告警 | 抽查题库不可用、已全部做完 | 走 `EmptyState`，**不用 `role="alert"`**（「这里没有内容」不是紧急告警，读屏会打断用户） | 空态被播报成错误 |

### C7 像素风、主题与对比度

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C7.1 | 零圆角 / 零模糊 / 零渐变 | `cargo make check-ui` | 全部规则通过 | 违规 |
| C7.2 | 填充色不当文字 | `check-ui` + 抽查血条 / 金币 / 徽章 | 文字用 `text-*-text` 一类专用 token | 对比度风险 |
| C7.3 | 5 套配色 × 明暗 | `cargo make pixel-check` + 手动切 10 种组合 | 文字对比度达 WCAG AA | 不达标组合 |
| C7.4 | 动效降级 | 系统「减少动态效果」+ 设置开关 | 逐帧动画降为静态帧；关掉像素动效不影响可用性 | 降级缺口 |
| C7.5 | 易读字体开关 | 设置里切换 | 正文切回抗锯齿体，标题仍像素体，布局不溢出 | 布局破裂 |
| C7.6 | 风格派发不越界订阅 | `cargo make check-structure` | 组件体里用 `kit::is_modern_at_mount()`；`kit::is_modern()` 只在 `view!` 属性闭包 / `move \|\|` 里出现，且那个闭包要交给 `view!` 渲染（`{f}`），不许在组件体里立即调用（`{f()}`） | 组件体里的订阅 |
| C7.7 | 现代风样式按风格门禁 | `cargo make check-structure` | 选择器提到 `data-sig` / `pxl-*` / `bg-card` 这类像素风标识时必须带 `html[data-ui-style="modern"]`（`data-sig` 两套风格都会写，少了门禁像素风会播现代动效） | 像素风串味 |
| C7.8 | 模态焦点 | `cargo make check-structure`（装配）+ `e2e/tests/modern_ui.spec.ts`（行为） | 带 `data-modal-root` 的面板必须调齐 `focus::use_modal_focus`、`overlay::use_scroll_lock`、`focus::use_escape_close`；行为上：打开聚焦面板、Tab 循环、关闭归还焦点、叠层时一次 Esc 只关最上层、卸载时释放滚动锁 | 键盘用户进不去 / 页面滚不动 / Esc 关多层 |
| C7.9 | 现代风 CSS 守卫 | `cargo make check-structure` | 见「机械守卫」小节：隔离、层外门禁、`!important` 标注、视口断点白名单、类名索引双向一致 | 样式串味 / 断点漂移 / 类名只增不减 |

### C8 表格与长列表

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| C8.1 | 表格组件覆盖 | `grep -rn "<table" crates/app/src` | 只在 `ui/table/` 与 `docs/ui/pixel.md` §10 例外清单内 | 手写表格 |
| C8.2 | 限高滚动 | 抽查长表格（方向表、申请表、覆盖图） | 用 `Table` 的 `wrapper_class`，不嵌套外层滚动容器 | 双层滚动 |
| C8.3 | 键盘滚动 | 手动走查 | 滚动容器有 `tabindex="0"` + `role="region"` + 名称 | 不可达 |
| C8.4 | 分页 | 抽查 22 个曾用 `.slice()` 的页面 | 用 `Pagination` + `core/pagination.rs` 的分页计算 | 假分页 |

---

## 6. 范围 D：页面（全量机械项 + 分层抽样）

175 个路由不可能逐页深审，用「**全量机械 + 分层抽样**」保证既能覆盖又不失控。

### D1 分层与抽样规则

| 层 | 定义 | 规模 | 审法 |
| --- | --- | --- | --- |
| **T1 核心闭环** | 首页、练习、模拟考、错题、闪卡、听题、进度、周报、日志、竞赛、NEC、Smith、工具总入口、仪表盘、设置相关 | 约 25 页 | **全部深审**（每页走完 §D2 的 16 项） |
| **T2 交互工具** | 计算器、解码器、地图、卫星、实时数据、训练器、打印/导出 | 约 65 页 | 全量机械项 + **50% 抽样深审**（按模块分层抽，不随机抽同一模块） |
| **T3 内容页** | 知识库专题、法规、术语、学习路径等以阅读为主的页面 | 约 85 页 | 全量机械项 + **每分组抽 3 页** |

全量机械项（每页都跑，脚本化）：路由可渲染无 console error、无 404、axe 无 violation、
三语无横向溢出、320/390px 无横向滚动、标题为 `h1`、页面宽度不越界 —— 这些已由
`smoke.spec.ts` / `a11y.spec.ts` / `i18n_layout.spec.ts` / `mobile_overflow.spec.ts` 覆盖，
只需**确认新页面被自动纳入**，并记录失败项。

### D2 每页审计卡（深审时逐项填）

| # | 维度 | 检查项 | 判定标准 |
| --- | --- | --- | --- |
| 1 | 路由 | 注册表 / 路由 / 导航 / sitemap 一致 | `registry_check` 覆盖；参数页有回退 |
| 2 | 骨架 | `PageHeader` + `PageContainer` | 无自造宽度、无手写吸顶 |
| 3 | 数据来源 | 静态数据 / `/api/*` / 纯计算 | 与 [`docs/reference/api.md`](../reference/api.md) 的「依赖 `/api/*` 的页面」清单一致 |
| 4 | 三态 | 加载 / 空 / 错误 | 三态都有文案，不是空白 |
| 5 | 降级 | 无后端 / 无 WebGL / 无 Web Serial / 无通知权限 | 如实降级，不报错、不假装可用 |
| 6 | 输入校验 | 空值 / 非法 / 极值 / 超长 | 有提示且不写坏状态 |
| 7 | 结果正确性 | 抽 2 个典型输入手算对照 | 数值与公式一致（计算类页面必做） |
| 8 | 持久化 | 该存的东西存了、该清的是否清 | 刷新后状态符合预期 |
| 9 | i18n | 三语抽查同一屏 | 无中文硬编码、无截断、复数正确 |
| 10 | a11y | 标签 / 角色 / 焦点 / 键盘 | 可用键盘完成主任务 |
| 11 | 移动端 | 320 / 390px | 无横向滚动，主操作可达 |
| 12 | 性能 | 首屏是否同步重活（大数组 / 逐帧） | 无「每次读取都重算」的 `Signal::derive` |
| 13 | 文案口径 | 与 ROADMAP「已知边界」一致 | 不夸大（如「已验证」实为「待验」） |
| 14 | 测试 | 有专属 e2e；核心逻辑有单测 | `coverage-targets.json` 有对应 journey |
| 15 | 可观测 | 失败有可读错误，能复制错误信息 | 不是一句「出错了」 |
| 16 | 清理 | 定时器 / 音频 / Worker / 串口 | 离开页面后全部释放 |

### D3 分模块重点（深审时优先看这些）

| 模块 | 代表路由 | 该模块特有风险 |
| --- | --- | --- |
| 考试中心 | `/practice` `/exam` `/mistakes` `/cards` `/progress` | 抽题配额、计分、断点恢复、变体题隔离、统计口径（变体不进统计） |
| 知识库 | `/radio-law` `/glossary` `/formulas` `/bands` `/learning-path` | 法条锚点、KaTeX 回退、译文漂移、溯源日期、内链死链 |
| 工具 · 计算 | `/tools` `/smith` `/muf` `/compliance` | 公式与单位、边界值、结果量级、口径（相对 vs 绝对） |
| 工具 · 解码 | 12 个 `*-decode` | 上传体积上限、超时、截断提示、无信号不返回垃圾、Worker 协议 |
| 日志 · 竞赛 | `/log` `/contest-log` `/qsl-*` `/awards` | ADIF 字段方向（`MY_*` vs 对方）、去重、导入导出往返、公式注入 |
| 实时数据 | `/dashboard` `/dx-spots` `/solar` `/psk-reporter` `/rbn` | 上游失败降级、缓存口径、时间戳时区、轮询清理 |
| 地图 · 卫星 | `/grid-map` `/dxcc-map` `/satellites` `/sdr-map` | 大圆跨日期变更线、点数量上限、无网格时不算假数据 |
| 训练 · 辅助 | `/morse` `/callsign-copy` `/voice-qso` `/print` `/notifications` | 音频上下文释放、打印尺寸、权限被拒的降级（`/voice-qso` 的麦克风被拒只计时、不录音） |
| 天线 · 射频 | `/nec` `/waveform-lab` `/measurement-lab` | 数值精度、三维图回退、每帧重绘开销 |

### D4 路由与边界页面

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| D4.1 | 参数页回退 | 手工访问非法 `bank` / `version` / `stage` / `deck` | 给出提示或回默认，不白屏、不 panic |
| D4.2 | 404 | 访问不存在路径 | 落到 404 页，有回首页入口 |
| D4.3 | 未导航但可直链 | `/battle` `/achievements` `/report` `/license.html` | 有数据依赖时能自洽；无入口页不报错 |
| D4.4 | 深链刷新 | 对 10 个带参数路由直接刷新 | SPA 回退正确，参数保留 |
| D4.5 | 新旧版本题库 | `version` 参数指向旧版本 | 路径映射正确，缓存清理符合预期 |

---

## 7. 范围 E：功能点

按能力域审「端到端是否真的成立」，重点在**边界、失败路径与口径**，不重复 D 的页面外观。

### E1 题库、判分与学习闭环

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E1.1 | 抽题与配额 | 读 `core` 抽题逻辑 + 跑 A/B/C 各一次模拟考 | 题量 / 时长 / 单选多选配额与官方一致 | 偏差 |
| E1.2 | 计分与合格线 | 手算一份答卷对照结果 | 分数、评级、合格判定一致 | 差异 |
| E1.3 | 断点恢复 | 考试中途刷新 / 关标签页 | 能恢复，且不泄露答案 | 缺陷 |
| E1.4 | 错题与间隔复习 | 连续答对 / 答错各 5 轮 | 难度系数与间隔按设计变化，移出条件正确 | 逻辑错 |
| E1.5 | 变体题隔离 | 用 `?variant=1` 作答 | 不进统计 / 错题本 / 收藏 / 模拟考 | 串味 |
| E1.6 | 统计口径 | 对照 README 与 [`docs/reference/features.md`](../reference/features.md) 的统计说明 | 「已做过」「覆盖率」「分类正确率」定义一致 | 口径分歧 |
| E1.7 | 题库更新提示 | 改题库摘要后重新加载 | 提示修改 / 新增数量，不误报 | 误报 |

### E2 本地存储、备份与迁移

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E2.1 | 备份往返 | 导出 → 清空 → 导入 | 全部模块恢复；合并导入按类型去重 / 累加 | 丢数据 |
| E2.2 | 非法备份 | 导入非 JSON / 缺字段 / 超大文件 | 明确报错，不半途写入 | 脏写 |
| E2.3 | 配额写满 | 灌满 localStorage 后操作 | 全站提示，不静默失败 | 静默丢 |
| E2.4 | 大日志 | 灌 1 万条 QSO | IndexedDB 权威 + 快照降级；页面不卡死 | 性能问题 |
| E2.5 | 旧数据兼容 | 用旧版 key / 旧字段导入 | 自动迁移或明确提示，不崩 | 兼容缺口 |
| E2.6 | 跨标签页 | 两个标签页同时改同一项 | `storage` 事件同步，无覆盖丢失 | 竞态 |

### E3 日志、ADIF 与 QSL

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E3.1 | ADIF 往返 | 导出 → 导入 | 关键字段（`MY_*`、`OPERATOR`、SOTA/POTA、QSL）不丢、不串位 | 字段错位 |
| E3.2 | 去重 | 重复导入同一文件 | 按 QSO 去重，不产生副本 | 重复 |
| E3.3 | 外部文件兼容 | 用真实 N1MM / DXLog / LoTW 导出文件 | 能读的读对，读不了的逐行给原因 | 静默丢行 |
| E3.4 | 日志体检 | 造 9 类问题各一条 | 全部命中；一键修正只改「不会错」的三类 | 误判 |
| E3.5 | QSL 状态机 | 走完「未寄出 → 已寄出 → 电子确认 → 纸质已收」 | 状态与徽章一致，导入报告能推进状态 | 状态卡死 |
| E3.6 | 导出格式 | CHIRP CSV / Cabrillo / SOTA CSV / POTA ADIF | 表头与字段符合约定；**页面标注「未在真实平台实测」** | 夸大口径 |
| E3.7 | 公式注入 | 呼号 / 备注填 `=1+1`、`@SUM`、`\t` | 导出 CSV 被前置 `'` 或剔除控制字符 | 注入 |

### E4 解码 Worker

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E4.1 | 协议一致 | `cargo make e2e-check` + `decode_worker_protocol.spec.ts` | 12 个 codec 的路径 / 包名 / 导出名 / 错误码一致 | 不一致 |
| E4.2 | 无信号处理 | 上传纯噪声 / 静音 | 返回 `no-signal:*`，不出垃圾结果 | 假结果 |
| E4.3 | 体积与时长上限 | 上传超大 / 超长音频 | 明确提示截断或拒绝，不冻结主线程 | 卡死 |
| E4.4 | 取消与代际 | 解码中换文件 / 离开页面 | Worker 终止，旧结果不覆盖新结果 | 泄漏 |
| E4.5 | 错误可读 | 触发各类错误码 | 三语文案齐全，能区分「格式错 / 太短 / 无信号」 | 笼统 |
| E4.6 | 真实样本 | 每个解码器至少一段真实录音（有则跑） | 结果与参考一致；无样本的如实标「合成样本验证」 | 口径 |

### E5 串口与硬件

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E5.1 | 能力检测 | 非 Chromium / 无 Web Serial | 如实提示不支持，不显示假连接 | 假可用 |
| E5.2 | 协议层 | 假串口单测 | 命令帧、回读解析、边界（频率越界、无回应）正确 | 协议错 |
| E5.3 | 写操作护栏 | 抽查卫星上调 / 旋转器 | 默认只读；越界一个字节都不写；有节流与「手动改频即停」 | 护栏缺口 |
| E5.4 | 断开与清理 | 拔线 / 关页面 | 监听摘除、端口释放、UI 回未连接态 | 残留 |
| E5.5 | 真机状态标注 | 对照 `docs/domain/hardware-verification.md` | 未实测的一律标「待验」，不写「已验证」 | 口径 |

### E6 天线与射频计算

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E6.1 | 已知答案对拍 | 抽 6 个计算器用教科书算例 | 误差在文档声明的量级内 | 数值错 |
| E6.2 | 往返验证 | LC / 传输线 / 匹配网络类 | 反代回原式能回到输入 | 不自洽 |
| E6.3 | 三维图回退 | 禁用 WebGL2 | 回退 SVG，功能不丢 | 白屏 |
| E6.4 | 每帧开销 | 拖动 NEC 画布 / 瀑布图 | 无可感卡顿；`erase_components` 前后无显著退化 | 性能缺口 |
| E6.5 | 口径标注 | 方向增益 / 覆盖 / 噪声本底 | 「方向增益」不写成「覆盖」；相对值不标成 dBm | 误导 |

### E7 实时数据与 API

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E7.1 | 上游失败 | 断网 / 改 hosts / 桩 500 | 页头显示离线快照时间或分级提示，页内静态内容仍在，不白屏 | 崩溃 |
| E7.2 | 缓存与刷新 | 连续请求同一接口 | 命中缓存；有 `Retry-After` 时尊重 | 请求风暴 |
| E7.3 | 时区与时间 | 改系统时区 | UTC 计算不经本地时区；显示一致 | 偏移 |
| E7.4 | 开放 API 契约 | `curl /api/v1/*` | 成功 `{data,meta}`、失败 `{error}`、ETag / 304、429 三档配额 | 契约漂移 |
| E7.5 | 输入校验 | 对 `/api/v1/*` 传非法参数 | 400 且指明字段，不 500 | 未校验 |

### E8 全局能力（搜索 / 通知 / PWA / 分享）

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E8.1 | 搜索 | 搜术语 / 法条 / 日志 / `dxcc:` 前缀 | 命中、高亮、直达；空结果有提示 | 漏搜 |
| E8.2 | 通知 | 拒绝权限 / 不支持 | 降级提示，不反复弹窗 | 骚扰 |
| E8.3 | PWA | 安装、离线、版本更新提示 | 离线可用（除实时数据）；更新提示不遮挡考试 | 失效 |
| E8.4 | 分享导出 | PNG 卡片 / Blob 下载 | 失败有提示；移动端不静默 | 静默失败 |
| E8.5 | 快捷键 | 输入框内按 `/`、`1-9`、`←/→` | 不抢占输入；按钮上回车走默认操作 | 冲突 |

### E9 内容与口径

| ID | 检查项 | 方法 | 判定标准 | 产出 |
| --- | --- | --- | --- | --- |
| E9.1 | 法规原文 | 抽查 5 条与官方对照 | 原文照录、不译不缩写、锚点可达 | 偏差 |
| E9.2 | 解析质量 | 抽 20 条解析对照 `docs/data/explanations-style.md` | 结论先行、逐项排除、依据可查 | 不合规 |
| E9.3 | 术语表 | `cargo make glossary-check` | 分类 / 参见 / 重复 / 括号全过 | 校验失败 |
| E9.4 | 知识溯源 | 抽查时效性页面 | 有「依据 + 核对日期」；无来源不标 | 无出处 |
| E9.5 | 已知边界如实 | 逐条对照附录 C | 页面文案与 ROADMAP 一致 | 夸大 |

---

## 8. 范围 F：横向非功能

### F1 安全

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| F1.1 | XSS | 搜 `inner_html` / `set_inner_html` / 动态 HTML | 用户输入不进入 HTML；必要时转义 |
| F1.2 | 注入类导出 | CSV / ADIF / Cabrillo 导出 | 公式注入、换行、引号全部处理 |
| F1.3 | 资源滥用 | 上传 / 解码 / 生成音频 | 体积 / 时长 / 字符数全部有上限 |
| F1.4 | 依赖漏洞 | `cargo audit`（如可用） | 无已知高危；有则记录并评估 |
| F1.5 | 服务端输入 | `/api/*` 与 `/api/v1/*` 的参数 | 白名单校验、限流、超时齐全 |

### F2 隐私

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| F2.1 | 无上传 | 抓包看练习 / 日志 / 解码 / 音频 | 个人数据不出本机；只有实时数据请求外发 |
| F2.2 | 推送最小化 | 读订阅上报字段 | 只存 endpoint 与提醒时间，不存学习内容 |
| F2.3 | 日志与错误上报 | 搜 `console.log` / 报错收集 | 不打印呼号、笔记、日志内容 |
| F2.4 | 静态托管 | 纯静态部署 | 所有本地功能可用，隐私声明一致 |

### F3 性能

测量档位（构建、降速、真 GPU、数据量）、阈值与基线水位见 [`performance.md`](performance.md) §1；
规则与守卫它们的用例见 §2；本节只列检查项。写法细则见 [`docs/ui/motion.md`](../ui/motion.md) §7。

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| F3.1 | 主包体积 | `cargo make size-check` | 在预算内；新增依赖说明理由 |
| F3.2 | 响应式粒度 | 搜 `Signal::derive` 高频读取点；搜对日志 / 错题本 / 题库这类大集合的 `.get()` | 重计算用 `Memo`，取长度用 `with(Vec::len)`；读大集合借用（`.with`），不克隆整份 |
| F3.3 | 主线程长任务 | 抽查上传 / 导出 / 计算；站内进入重页面（按 `performance.md` §1 的档位） | 重活进 Worker 或分片；有 loading；再次进入长任务合计 0、首次 ≤ 1 个 |
| F3.4 | 首屏 | 弱网（DevTools 限速）打开首页 | 有启动画面；无长白屏 |
| F3.5 | 逐帧页面 | 频谱 / NEC 三维 / 摩尔斯；首页首屏的循环动画 | 拖动无明显掉帧；有降级路径；滚出视口即停（只点名无限循环的动画，不写 `[data-offscreen] *`） |
| F3.6 | 首帧预算 | 搜 `view!` 里首屏以下的重块（统计、地图、长表、求解结果） | 包进 `Deferred`；几块都重就每块各包一层；重活不放在 rAF 回调里（它在绘制之前） |
| F3.7 | 长列表 | 搜 `collect_view` / `.map(…)` 渲染的大集合 | 分页或分批；按主键键控（`<For key=…>`）+ `grow_cap`，补齐只追加不重建；读 `visible` 的闭包不包住 `<For>` |
| F3.8 | 重复解析与派生计算 | 搜组件体 / `Memo` 里对大本地数据的 `get_json`、整份扫描 | 大数据走 `get_json_shared`；页面间共用的昂贵派生结果挂 store 级 `Memo`；新缓存登记 `performance.md` §4 并配「数据变了数字跟着变」的用例 |
| F3.9 | 输入响应 | 搜 `on:input` / `on_change` 里触发大列表筛选的搜索框 | 筛选挂防抖副本；「回第一页」写 `set_if_changed`；搜索框有组字门控，表单字段没有 |

### F4 可访问性

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| F4.1 | axe | `a11y.spec.ts` 全量 | WCAG 2.1 AA 零 violation |
| F4.2 | 标题层级 | 抽查 20 页 | 每页一个 `h1`，层级不跳 |
| F4.3 | 焦点管理 | 对话框 / 抽屉 / 搜索面板 | 打开移入、循环、关闭还原 |
| F4.4 | 跳转链接 | 每页 Tab 第一下 | 出现「跳到主要内容」 |
| F4.5 | 对比度 | 10 种配色组合 | 正文与控件达 AA |

### F5 移动端与响应式

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| F5.1 | 横向溢出 | `mobile_overflow.spec.ts`（全路由 × 三语 × 320/390） | 无整页横向滚动 |
| F5.2 | 触控目标 | 手测 5 页 | 按钮保持设计高度（不随移动端抬高）且可点区 ≥ 24×24；行 / 胶囊等非按钮目标 ≥ 44 |
| F5.3 | 手势 | 练习 / 闪卡左右滑 | 与滚动不冲突，有替代操作 |
| F5.4 | 表格与图表 | 窄屏 | 横向滚动限制在容器内，不顶破页面 |

### F6 PWA、离线与错误兜底

| ID | 检查项 | 方法 | 判定标准 |
| --- | --- | --- | --- |
| F6.1 | Service Worker | 断网后刷新 | 应用壳可用；题库回退缓存 |
| F6.2 | 更新链路 | 部署新版 | 提示更新、刷新生效、不重复提示 |
| F6.3 | wasm 失败兜底 | 阻断 wasm 请求 | 兜底页可重载 / 导出备份 / 复制错误 |
| F6.4 | 运行时 panic | 触发 panic（临时注入） | 兜底页而非白屏 |

---

## 9. 合规标准（DoD）

| 范围 | 通过条件 |
| --- | --- |
| A 架构 | A1–A5 全部通过或标注不适用；无 P0/P1 未记录项；SSOT 缺口全部有归属 |
| B 构建 | 干净环境一次构建成功；B4 注入全部「会红」；镜像冒烟通过；体积在预算内 |
| C UI | `check-ui` 全过；`check-structure` 全过；C1–C8 抽样无 P1；a11y 无 violation；组件缺口有状态 |
| D 页面 | T1 100% 审计卡完成；T2 ≥ 50%、T3 ≥ 每组 3 页；无未记录的 P1 |
| E 功能 | 10 个能力域全覆盖；每条功能的关键流程有 e2e；口径不一致项清零或已标「如实说明」 |
| F 横向 | 安全 / 隐私无 P0；性能在预算内；a11y / 移动端 / PWA 冒烟全过 |
| 整体 | P0 = 0，P1 = 0（或已排期且不影响发版），P2 有负责人与目标迭代 |

---

## 10. 附录

### A. 命令速查

```bash
# 门禁
cargo make check                 # fmt + clippy + test + i18n + knowledge-i18n + explanations + e2e-check + check-ui + check-structure + pixel-check + press-check + data-sync-check + data-staleness
cargo make ci                    # 上面 + release 前端构建 + size-check
cargo make check-structure       # 结构/架构守卫（一文件一组件、吸顶偏移、组件体里订阅风格信号、alert、core 碰浏览器 API、反向依赖、panic 宏、知识库译文词典挂载）
cargo make e2e                   # release 产物 + Playwright 全量
cargo make e2e-coverage          # 覆盖率报告 e2e/test-results/coverage.md
cargo make size-check            # 体积预算（需先 build-web）

# 本地开发与验证
cargo make dev                   # 前端 3000
cargo make dev-full              # 后端 3001 + 前端 3000（代理 /api）
cargo make i18n-pack             # 改了文案必须跑，否则 en/es 回退中文
cd e2e && E2E_BASE_URL=http://127.0.0.1:3030 npx playwright test tests/<spec>.spec.ts

# 定向
cargo test -p ham-web-core
cargo test -p ham-web-app        # registry_check
cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings
MOBILE_ONLY=/log,/nec npx playwright test mobile_overflow.spec.ts
```

### B. 结构自检（部分已由 `check-structure` / `check-ui` 自动覆盖）

以下命令在提交前可贴回手动复核，标注了已被门禁覆盖的项：

```bash
# 一文件一组件（已由 check-structure 覆盖）
grep -rEo '\->[[:space:]]*(impl[[:space:]]+[A-Za-z_:]*[[:space:]]*)?(IntoView|AnyView)' \
  crates/app/src --include='*.rs' | cut -d: -f1 | sort | uniq -c | awk '$1>1'

# 页面级宽度容器 / 手写吸顶 / 刻意的例外（宽度由 check-ui、吸顶由 check-structure 覆盖）
grep -rn "max-w-5xl\|max-w-\[\|sticky top-\[" crates/app/src/pages
grep -rn "刻意的例外" crates/app/src

# 原生控件 / 类名工厂 / 本地样式常量（由 check-ui 覆盖）
grep -rn "<input\|<select\|<textarea" crates/app/src/pages crates/app/src/components
grep -rn "input_class(\|button_class(\|const INPUT:\|CHIP_ON" crates/app/src

# 文案与告警
grep -rn 'title="' crates/app/src
grep -rn "TODO\|FIXME\|HACK\|todo!()\|unimplemented!()" crates
```

### C. 已知边界核对表（页面文案是否如实）

审 D/E 范围时逐条对照，**代码行为不用改，文案不能反着说**：

| 领域 | 已知边界（ROADMAP 口径） |
| --- | --- |
| 考试 | 计算题变体不进模拟考 / 统计 / 错题本 / 收藏 |
| 法规 | 条文原文照录、不译不缩写；未收录的法律不加链接 |
| LoTW | 不调用不打包 TQSL，证书与签名只在本机 |
| 器材 | 不写售价；无可引用来源的规格留空；实测只收原表机型 |
| 日志 | 一键修正只做「频率→波段 / 本地时→UTC / 合并重复」；缺网格不拿实体中心补 |
| SOTA / POTA | 「我的」与「对方」字段严格区分；旧 ADIF 的方向歧义不猜 |
| NEC | `TL` 不支持两端并联导纳（交叉线 = 负 Z0 已支持）；端点端口导出会移到段心；交叉验证参照是 necpp 而非实测 |
| VNA | 页面不做校准，显示仪器读数 |
| 解码 | WEFAX 的真实格式只用四段公开录音核对过结构（无标准图逐像素对照）；LRPT 的 OQPSK 仅合成验证；FT4 未在真实信号验证；DominoEX FEC 需用户选；MFSK / THOR 的时钟误差与频漂只拟合 1–3 阶平滑曲线（突变跟不了、短于约 190 个符号不跟踪），THOR 用硬位判决 |
| 外部格式 | CHIRP CSV 未在真实 CHIRP 实测；SOTA / POTA 官方格式说明未取到 |
| 硬件 | 卫星上调、旋转器、NanoVNA 串口**一次真机验证都没有**，只能标「待验」 |
| 传播 | 简化 VOACAP，无 SNR；噪声按 290 K 热噪声，未接 ITU-R P.372 |
| 磁环 | 只收 4 个已核对的 Fair-Rite 零件；Amidon 无可靠来源不收录 |
| 许可 | MIT 不覆盖题库数据；6 个 crate 为 GPL-3.0-only |

### D. 参考文档

| 文档 | 用途 |
| --- | --- |
| [`AGENTS.md`](../../AGENTS.md) | 硬规则与门禁入口 |
| [`docs/ui/modern.md`](../ui/modern.md) / [`docs/ui/pixel.md`](../ui/pixel.md) | 两套设计系统的规范（token / 组件 / 硬规则 / 门禁） |
| [`crates/app/src/ui/README.md`](../../crates/app/src/ui/README.md) | 组件清单与示例 |
| [`docs/data/i18n.md`](../data/i18n.md) | 词条规范、复数、门禁 |
| [`docs/domain/decode-worker-protocol.md`](../domain/decode-worker-protocol.md) | Worker 协议、错误码、新增清单 |
| [`docs/domain/hardware-verification.md`](../domain/hardware-verification.md) | 真机验收口径（「待验」≠「已验证」） |
| [`docs/data/typography.md`](../data/typography.md) / [`docs/data/explanations-style.md`](../data/explanations-style.md) | 题面排版与解析写作 |
| [`docs/domain/antenna-coverage.md`](../domain/antenna-coverage.md) | 方向增益口径 |
| [`ROADMAP.md`](../../ROADMAP.md) | 未完成 / 刻意不做 / 已知边界 |

## 机械守卫（`check-structure` / `check-ui` 的逐项清单）

这里按**名字**登记守卫项，不另起 ID（早先在代码注释里自编的 C5 / C5.1 / C7.7 与本文档同名编号含义冲突，已清掉）。
项数与条数以工具输出为准，文档里不写死数字。

| 守卫 | 判据 | 备注 |
| --- | --- | --- |
| crate 依赖方向 | 任何 crate 的依赖里不出现 `ham-web-app` / `ham-web-server`（A1.3） | `crates` 目录不存在即失败，不静默放行 |
| 许可边界 | 非 GPL 的 crate 不得在 `[dependencies]` / `[build-dependencies]` 里依赖 GPL crate（`license = "GPL-…"`） | 判定是纯函数，有六种依赖写法的正例与放行形态的单测；认不出任何 GPL crate 即失败（规则空转）；变异验证过（把 `ham-web-navtex` 加回 `app` 即红）。依据见 `engineering/licensing.md` |
| 一文件一组件 | 每个 `.rs` 最多一个 `-> impl IntoView / AnyView`（C3.1） | 扫描根不存在、或一个文件都没扫到都算失败 |
| 现代风共享组件 | `structure_check/shared_views.rs` 遍历产品 `pages/`、`components/`（含混写页）和 S9 的 `pages/`、`fragments/`。按原生标签及同一子树的字段组合拦截已收口的卡片标题栏、面板正文与脚注、仪器读法与读数、概念卡、要点、判定带、计分行、错误块和重排表。两套皮肤不手写 `tablist` / `radiogroup`；`Table`、`ScrollRegion` 必须在自身传非空 `aria_label`，宽表与限高长表均不得固定键盘停靠点 | 静态检查区分组件参数、工厂调用与实际模板；放行独立开关、独立标题样式、像素风动态跨行表、可聚焦单元格和设计说明表。多行标签、注释、相邻节点与新前缀有正反例变异单测。动态名称、实际溢出、重排和焦点由[现代风规范](../ui/modern.md) §4.3 的浏览器回归补足 |
| 双设计系统隔离 | `kit_modern/` 与 `style/modern/` 里不出现 `pxl-` | |
| 反向隔离 | 只在像素风渲染的文件（有 `pxl-`、无 `is_modern` / `kit::`）里不出现 `md-*` | 判定逻辑是纯函数，有正反例单测 |
| 像素式内嵌块 | 共享页面（引用 `is_modern` / `kit::` / `crate::ui::` / `components::common::` 的文件）里不出现无条件的 `class="… border bg-inset …"`：现代风的内嵌块是 `.md-tile`，`bg-inset` 只能按皮肤派发（用 `kit::tile_class` / `inset_panel_class`，不要各写一份 `if`） | 规范见 `ui/modern.md` §4.3 的 `.md-tile`；变异验证过（写回一处即红）。豁免口径**宁可多扫**：漏判会让规则空转，误判只多扫几行 |
| 现代风样式门禁 | 选择器**逐项**判定：提到 `pxl-*` / `bg-card` 等像素风标识、或按 `data-sig` 分支却无 `md-` 的，必须带 `html[data-ui-style="modern"]`（C7.7） | 逗号列表里一项带门禁不能放过其余项 |
| 层外样式门禁 | 不在 `@layer` 里的规则**逐项**必须带 `md-` 或 `data-ui-style`；`@keyframes` 步与 `::view-transition*` 除外 | `@layer a, b;` 这种无块语句不会吞掉下一条规则 |
| `!important` 标注 | 每一条必须同行写 `/* important-ok: 理由 */` | |
| `:has()` 降级声明 | 每处 `:has()` 同行写 `/* has-ok: 理由 */`；`@supports selector(:has(*))` 特性检测不算在用 | 版式 / 焦点环别靠它（规矩见 `docs/ui/modern.md` §6.5） |
| 退场时长走 token | 退场动画（`*-out`，非无限循环）的时长必须是 `var(--…)`；两套皮肤的 CSS 都扫；例外同行写 `/* dur-ok: 理由 */` | Rust 侧的卸载延迟读同一个 token（`presence::exit_ms`），写死的字面量不会跟着变 |
| 延迟卸载只有一份 | `crates/app/src` 里只有 `presence.rs` 能定义 `*EXIT_MS` 常量 | 曾在六个文件各写一份 |
| 状态色字面值 | 红 / 琥珀色相（含橙）的十六进制只能写在 `tokens.css`；例外同行写 `/* color-ok: 理由 */` | 判色相：≤50° 或 ≥340°、饱和 ≥0.35、明度 ≥0.3（深棕墨水字不算）；纯函数，有正反例单测 |
| 现代风断点 | 只能取 360 / 480 / 640 / 720 / 768 / 900 / 1024；同一值的上下界不能同时含进来（`min-width: 900px` 与 `max-width: 900px` 都含 900，恰好 900px 两档同时命中；上界写 `(width < 900px)` 或范围语法） | 识别小数、`em` / `rem`（按 16px）、范围语法；生产与单测共用一份实现 |
| 类名索引 | `style/modern/` 下全部 CSS 的 `md-*` 与 `docs/ui/modern-classes.md` **精确双向**一致，摘要总数与去重后的类名数一致 | 前缀类名不会被更长的已登记类放过；死条目、总数缺失或过期也报 |
| 现代风 kit 分片导入 | `style/modern/kit.css` 的 `@import` 列表与 `style/modern/kit/` 目录里的分片**完全一致** | 只有 `@import` 过的分片才进产物：忘了写 `@import` 时源码里「有」这个样式、读目录的门禁也读得到，产物里却没有 —— 表现为「改了半天没生效」 |
| 阅读正文 | `--md-text-prose` 必须是 `clamp(…vw…)`、`--md-measure` 必须是 `em`、`.md-article-page` 必须落这两个 token，且文档 §2.3 的 clamp 值与 CSS 逐字一致 | 字号改回固定档、measure 换成 `px` / `ch` 时页面照常能看，只有这里对不上（规矩见 `docs/ui/modern.md` §2.3） |
| 弹层三件套 | 带 `data-modal-root` 的面板调齐 focus / 滚动锁 / Esc（C7.8） | |
| 贴底固定层标记 | 每个文件里「声明了几处贴底固定层」（`fixed` + `bottom-0`，或 `md-bar` / `md-dock`）不得多于 `data-fixed-bottom` 的出现次数；自绘窗口滚动条靠它让位 | 按文件计数而非逐元素配对：同一文件里漏标一处、又多标一处会互相抵消；非 `bottom-0` 的贴底写法（`inset-block-end` 写在 CSS 里的新类）认不出 |
| 风格读取闭包被立即调用 | `let f = … \|\| { … kit::is_modern() … };` 之后又出现 `f()` 即违规（C7.6 的第二半） | 读信号那行确实在闭包里，缩进规则看不见；按**调用点**判，语句范围靠 `{}` `()` `[]` 配对，字符串里有 `;` 时漏报 |
| e2e 的 dev 告警断言 | `smoke.spec.ts` 把所有路由上 Leptos 的「在跟踪上下文之外读信号」告警当失败 | 只在 dev 构建发声，`cargo make e2e`（release）里空转，见 [`docs/engineering/testing.md`](testing.md) |
| 知识库译文词典挂载 | 用了 `kt_tracked` / `core_text_tracked` 的页面挂了 `use_knowledge_i18n`（C3.5） | |
| 文档内链 | 相对链接指向的文件存在；`docs/xxx.md §N` 引用的小节在目标文件里真有 | 只证明「这一节存在」，不证明「这一节讲的是你要的」 |
| 逐行规则 | 吸顶偏移 / 风格开关被绕过 / 组件体订阅风格信号 / `alert()` / core 碰浏览器 API / core 里的色值 / `todo!(…)` `unimplemented!(…)` | 每条规则的扫描根必须存在 |
