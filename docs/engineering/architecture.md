# 架构与项目结构

> README 只留一张技术栈表和顶层目录；逐目录说明、分层边界与 crate 依赖方向看这里。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 语言 | Rust 2024 edition（MSRV 1.100.0） |
| 前端 | [Leptos 0.8](https://leptos.dev)（CSR）+ `leptos_router`，编译为 WebAssembly |
| 前端构建 | [Trunk](https://trunkrs.dev)（自动下载 Tailwind CSS v4 独立版、wasm-bindgen、wasm-opt） |
| 样式 | Tailwind CSS v4 + tw-animate-css，沿用原 shadcn/ui（new-york）设计令牌与类名 |
| 图标 | Lucide（内联 SVG，与原版路径一致） |
| 浏览器 API | Web Speech API（朗读）、Web Audio API（摩尔斯 / 信号音 / 实时频谱）、Canvas（照片处理、瀑布图）、WebGL2（天线求解器的三维方向图，不支持时回退 SVG）、Notification（倒计时提醒）、IndexedDB（大体积日志存储） |
| 服务器 | Axum 0.8 + tower-http（SPA 回退、缓存头、gzip/brotli），并提供 `/api/*` 外部数据代理（`ureq` + 内存缓存 + `sgp4` 过境计算） |
| 数字信号解码 | `ham-web-apt` / `ham-web-sstv` / `ham-web-wspr` / `ham-web-ft8` 等十三个解码 crate（纯 Rust DSP，编译为 Worker，音频不上传服务器；`ham-web-ft8` 的编码与合成链另被主包直接链接，供 `/tools` 导出 FT8 发端基带；另有一个 AX.25 软 TNC Worker，解码核心在 `ham-web-core`） |
| 工具链 | `ham-web-tools`（clap、ureq、resvg、sha2、brotli、walkdir） |
| 任务编排 | [cargo-make](https://github.com/sagiegurari/cargo-make) |
| PWA | 构建时由 Rust 生成 Service Worker（预缓存 + 运行时缓存策略） |
| 许可 | MIT（见仓库根目录 [`LICENSE`](../../LICENSE)）；DominoEX / MFSK / THOR / LRPT / NAVTEX 解码器及其 Worker 例外，为 GPL-3.0（见 [`docs/engineering/licensing.md`](licensing.md)） |

## 分层与依赖方向

下表只回答「谁可以依赖谁、什么逻辑放哪」；逐条的检查方法与判定标准是
[`code-quality.md`](code-quality.md) 的 A1，其中 A1.1 / A1.3 由 `cargo make check-structure` 机械守着。
依赖关系以各 crate 的 `Cargo.toml` 为准（`cargo tree -p ham-web-app --depth 1` 可复核）。

```text
叶子（不依赖任何本仓库的 crate）：dsp · nec · wav

领域层     core ───► nec · wav                      领域模型、纯计算、协议编解码、注册表（含 AX.25 / AFSK1200）
解码内核   apt ───► dsp · wav                       解码 crate 都建立在 dsp / wav 之上，其余解码器还复用 apt
          sstv · wefax · lrpt …                    （只用 dsp / wav / apt，**不依赖 core**）
胶水       *-worker ───► 对应的解码 crate · wav     只做导出、参数解析与错误映射；afsk1200-worker 例外：解码实现在 core，所以依赖 core
前端       app ───► core · apt · hell · navtex · wspr   Leptos 前端：DOM 与视图
服务器     server ───► core                          Axum：静态站点 + /api 代理 + /api/v1（契约在 core/api_v1.rs）
工具       tools ───► core · wav                     构建 / 维护 CLI
```

- **`ham-web-core` 是领域层：不依赖浏览器 API。** 判定、匹配、解析、排版、协议编解码、注册表这类不依赖浏览器的逻辑一律放这里并带单元测试；
  `core` 里出现 `web_sys` / `js_sys` / `wasm_bindgen`（`cfg` 隔离的胶水除外）会被 `check-structure` 拦下。
- **`crates/app` 只做 DOM 与视图。** 页面里出现解析 / 判定 / 格式化函数，说明它该下沉到 `core`。
- **依赖只向下：** 没有任何 crate 可以依赖 `app` / `server`（`check-structure`「crate 依赖方向」守着）；worker 胶水里不写算法。
- **页面从 `ham_web_core::{…}` 统一取用**（包括 `nec`、`cx` 的再导出），不要同时有两个入口。

## 项目结构

```text
.
├── AGENTS.md               # 动代码前的入口：文档索引 + 硬规则
├── ROADMAP.md              # 路线图：未完成项、刻意不做的边界与工程门禁
├── Cargo.toml              # workspace（edition 2024、MSRV 1.100.0、统一依赖与 lint）
├── Makefile.toml           # cargo make 任务入口（顶层 extend 合并 make/*.toml）
├── make/                   # cargo make 构建模式（environment）及按领域拆分的任务
├── Dockerfile              # 多阶段构建（distroless 运行镜像）
├── rustfmt.toml            # 2 空格缩进、行宽 100
├── cspell.json             # 专有名词拼写白名单
├── perf-budget.json        # 性能预算（size-check 读它）
├── LICENSE / LICENSES/     # MIT 全文与第三方 / GPL 许可全文（随发布物分发）
├── docs/                   # 专题规范（UI / i18n / 数据源 / 解码器协议 / 代码质量）与 images/ 截图
├── scripts/                # 构建与开发服务、Worker、守卫及测试调度、计时、缓存管理、镜像冒烟
├── .github/workflows/      # check.yml（检查 + e2e + 镜像冒烟）、build-docker.yml、data-sync.yml
├── crates/
│   ├── core/               # 领域模型与纯计算：题目结构、内容指纹、考试规则/抽题/计分、分类体系、
│   │                       #   术语表、波段/传播/天线等知识数据、ADIF/Cabrillo/竞赛记分、网格与呼号解析、
│   │                       #   摩尔斯电码、全站知识搜索索引、成就与题库摘要、专题自测/相关主题、CQ/ITU 分区、
│   │                       #   设备机型库、LoRa 链路与 NTS / ICS-213 报文格式、音频频谱/FFT、本地存储结构、
│   │                       #   AX.25 / AFSK1200 编解码、能力注册表（registry）
│   ├── nec/                # NEC 天线建模计算核心（矩量法 / Yagi 优化 / 方向图 / 网格，纯 std 零依赖）
│   ├── dsp/                # 各解码器共用的 DSP 原语（Goertzel 等）
│   ├── wav/                # WAV（RIFF）解析：PCM / IEEE float、8–32 位、单双声道
│   ├── app/                # Leptos 前端
│   │   ├── index.html      # Trunk 入口（meta / manifest / 静态资源拷贝）
│   │   ├── Trunk.toml
│   │   ├── style/          # Tailwind 入口 CSS + 像素风样式（token / 配色方案 / 字体 / 动效）
│   │   └── src/
│   │       ├── app/        # 路由表（main_content.rs）+ 全局布局（导航 / 页脚 / 搜索面板）
│   │       ├── pages/      # 全部页面：首页、练习、考试、日志、地图、实时数据与知识库专题
│   │       ├── components/ # 题目卡片、答题卡、题库选择器、导航、全局搜索面板、相关主题内链与专题自测…
│   │       ├── ui/         # 基础组件（Dialog/Sheet/Select/Checkbox/Radio…），清单见 src/ui/README.md
│   │       ├── data.rs     # 题库配置与加载（带缓存）、术语表、外部 JSON 拉取（5s 超时）
│   │       ├── store.rs    # 收藏 / 分组 / 笔记等本地持久化（带跨标签页缓存同步）
│   │       ├── kv.rs       # 统一存储门面：小数据 localStorage、大数据 IndexedDB 双写
│   │       ├── idb.rs      # IndexedDB KV 封装（承载通联日志等大体积数据）
│   │       ├── remote_sync.rs · account_sync.rs · sync_io.rs · auto_sync.rs  # 两条同步通道：自定义远端 / 在线账号的 fetch 封装、按通道分派的 I/O、打开页面自动获取 + 改动后自动写入（决策与重试策略在 core/remote_sync.rs · sync_channel.rs，设计见 docs/domain/account-sync.md）
│   │       ├── i18n/       # 界面文案运行时：mod.rs（t/tf/Locale）+ catalog.rs + pack.rs
│   │       └── …           # exam_history / achievements / bank_updates / shortcuts / speech / theme / photo / pwa / rpg
│   ├── apt/ · sstv/ · wspr/ · ft8/ · rtty/ · olivia/ · dominoex/ · mfsk/ · thor/ · navtex/ · lrpt/ · hell/ · wefax/
│   │                       # 十三个解码核心（纯 Rust DSP + 单测 + 对拍；dominoex / mfsk / thor / navtex / lrpt 含 GPL 转写；mfsk 还放 MFSK / THOR / DominoEX FEC 共用的卷积码 · Viterbi · 交织器 · Varicode）
│   ├── *-worker/           # 十四个 Worker 胶水（wasm-bindgen --target no-modules）；afsk1200 的解码实现在 core
│   ├── test-support/       # 解码器共享的测试辅助模块，不参与产品编译
│   ├── server/             # Axum 静态站点服务器 + /api 代理 + /api/v1 开放接口 + /api/account 在线账号（`account/`：SQLite 存取 / 会话 / Argon2 / 路由）
│   └── tools/              # 构建/维护 CLI（数据集、解析、术语表、i18n、图标、sw.js、sitemap、各项守卫）
│       └── templates/sw.js # Service Worker 模板
├── data/
│   ├── explanations.json   # 题目解析（key = 题目内容指纹，约 2000 条）
│   ├── glossary/           # 术语表（按一级分类拆分为 10 个 JSON，约 460 条）
│   ├── i18n/               # 界面文案译文（按语言 / 域拆分；zh 编进 wasm，其余运行时拉取）
│   └── knowledge-i18n/     # 知识库正文译文（缺失自动回退中文）
├── e2e/                    # Playwright 端到端测试（冒烟 + 无障碍 + 关键流程 + 覆盖率脚本）
└── public/
    ├── questions/          # 题库 JSON、config.json、题目图片（构建产物，已提交）
    ├── decode-worker.js    # 统一解码 Worker 入口（手写，入库；协议见 docs/domain/decode-worker-protocol.md）
    ├── data/               # 运行时语言包（生成物，不入库）；知识库译文只在发布目录生成
    ├── fonts/              # 像素字体分片、Geist、Bricolage、Plex Mono、思源黑 900 分片（本地托管，许可见 fonts/LICENSES）
    ├── vendor/             # 自托管第三方资源（KaTeX）
    ├── dxcc-entities.bin   # DXCC 实体边界（世界地图着色用）
    ├── cn-provinces.bin    # 中国省级边界（分区号地图用）
    ├── manifest.json       # PWA manifest
    └── pwa-*.svg / *.png   # 图标设计源与生成物（见「PWA 与离线」）
```

编译缓存、开发与发布目录随[构建模式](deployment.md#构建模式)选择。解码 Worker 的 JS 和 wasm 由 Trunk 发布钩子写入本轮暂存区，不属于 `public/` 源文件。

