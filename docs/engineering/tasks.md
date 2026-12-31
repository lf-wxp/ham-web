# cargo make 任务一览

> README 只列最常用的几条；这里是全集。任何一条都能用 `cargo make --list-all-steps` 复核。

| 任务 | 说明 |
| --- | --- |
| **环境** | — |
| `cargo make setup` | 安装 wasm32 目标、Trunk 与 wasm-bindgen CLI（版本按 `Cargo.lock` 固定） |
| **开发** | — |
| `cargo make dev` | 前端开发服务器（默认任务，人工 3000 / Agent 3030）；[构建模式与目录](deployment.md#构建模式) |
| `cargo make dev-full` | 同时启动本机 API 和前端，`/api` 代理到对应后端（人工 3001 / Agent 3031） |
| **构建** | — |
| `cargo make build-worker` / `build-sstv-worker` / `build-wspr-worker` / `build-rtty-worker` / `build-olivia-worker` / `build-dominoex-worker` / `build-mfsk-worker` / `build-thor-worker` / `build-navtex-worker` / `build-lrpt-worker` / `build-ft8-worker` / `build-hell-worker` / `build-wefax-worker` / `build-afsk1200-worker` | 构建单个解码 Web Worker（wasm-bindgen `--target no-modules`；APT 的任务名是 `build-worker`，其余带 codec 前缀）。全部一起构建用 `cargo make build-workers`，清单取自 `crates/*-worker`（十四个） |
| `cargo make build-web` | 构建前端（release），由 Trunk 钩子生成并发布 Worker，再执行 `postbuild`（sw.js / sitemap / 预压缩）；[Worker、主包与预压缩缓存控制](deployment.md#构建模式) |
| `cargo make build-server` | 构建静态站点服务器（release） |
| `cargo make build` | 图标 + 前端 + 服务器 |
| `cargo make build-full` | 重新拉取题库数据后完整构建 |
| `cargo make serve` | release 服务器托管当前模式的发布目录（http://127.0.0.1:8080） |
| **数据与资源** | — |
| `cargo make dataset` | 从 CSV 构建题库 JSON 与图片（`DATASET_DIR` / `DATASET_REMOTE` 可覆盖数据源），建库时统一题面排版 |
| `cargo make questions-normalize` | 一次性迁移：把已提交题库按排版规则归一化（含解析表 key 迁移与搜索索引刷新），不重新下载 CSV |
| `cargo make dxcc` | 从 country-files.com 拉取 cty.csv，重新生成 `crates/core/data/dxcc.txt` |
| `cargo make dxcc-map` | 从 Natural Earth 国界 GeoJSON 生成 DXCC 实体边界 `public/dxcc-entities.bin`（i16 定点 + delta 二进制编码） |
| `cargo make cn-map` | 从 Natural Earth 1:50m 州省 GeoJSON 生成中国省级边界 `public/cn-provinces.bin`（分区号地图用，同一套 i16 定点 + delta 编码） |
| `cargo make data-sync` | 四个外部数据源一起重新生成（dxcc + dxcc-map + cn-map + dataset，需联网） |
| `cargo make data-freshness` | 比对上游有无新版；连不上只报告（需联网，见 `docs/data/data-sync.md`） |
| `cargo make data-sync-check` | 产物来源戳与依赖摘要的离线一致性（已在 `cargo make check` 里，不联网） |
| `cargo make data-staleness` | 人工转录的外部事实（法规 / 器材实测 / 磁环 / 成本档位）多久没复核（离线；超过 6 个月只告警，日期读不出来 / 在未来才失败；已在 `check` 里） |
| `cargo make data-staleness-strict` | 同上，但超过 6 个月也判失败（CI 周检 `staleness` job 用） |
| `cargo make data-stamp` | 给引入来源戳之前生成的旧产物补戳（内容不动，不联网） |
| `cargo make icons` | 由 `public/` 下的设计源生成全部平台图标：PWA（any / maskable / monochrome）、Apple Touch、Windows 图块、通知 badge 与 favicon.ico |
| **解析与术语** | — |
| `cargo make explanations-missing` | 统计缺失解析并导出待填模板（`BANK` / `LIMIT` 可选） |
| `BATCH=… cargo make explanations-add` | 按题目 ID 合并解析 |
| `cargo make explanations-enhance` | 用术语表为解析注入术语解释（幂等） |
| `cargo make explanations-sync` | 对齐同一道题多指纹变体的解析文本 |
| `cargo make glossary-check` | 校验术语表（分类 / 参见 / 重复 / 括号）并输出统计 |
| `cargo make explanations-check` | 校验解析表（答案一致性、重复/错位注入、裸释义、同题多版本分叉），已并入 `cargo make check` 与 `cargo make ci` |
| `cargo make explanations-apply` | 把解析写入题库 JSON（离线，无需重建数据集） |
| `BATCH=… cargo make explanations` | 合并 → 增强 → 写入，一步完成 |
| **国际化** | — |
| `cargo make i18n-check` | 校验界面文案词典（重复 key、占位符数量、复数变体、死条目、语言包新鲜度）并统计按域覆盖率 |
| `cargo make i18n-pack` | 生成运行时语言包 `public/data/i18n/{lang}.json`（改了译文后跑一次） |
| `cargo make i18n-plural-candidates` | 导出复数候选骨架（源码用 `tf`/`tp`、中文带数量占位符的文案）到 `tmp/plural-candidates-en.json`；导出西语用 `cargo run -q -p ham-web-tools -- check-i18n --plural-candidates tmp/plural-candidates-es.json --lang es` |
| `cargo make knowledge-i18n-check` | 校验知识库正文译文：中文原文作 key，源码改过句子后译文即失效（静默回退中文），已并入 `cargo make check` |
| `cargo make e2e-check` | e2e 覆盖对账：`e2e/coverage-targets.json` 的每条核心旅程（grep）必须能在 `e2e/tests` 的 spec 里命中，已并入 `cargo make check` |
| **解码器样本** | — |
| `cargo make samples` | 一键生成合成测试样本 WAV 到 `tmp/`（apt / sstv / wspr / lrpt / dominoex / mfsk（文本 + 图片）/ thor（文本 + 图片）/ olivia / navtex / rtty / psk31 / spectrum；FT8 用 `ft8-sample` 单独生成） |
| `cargo make apt-sample` / `apt-decode` / `apt-test` | 生成 / 命令行解码 / 端到端自检 APT 样本 WAV |
| `cargo make sstv-sample` / `sstv-decode` / `sstv-test` | 同上，SSTV |
| `cargo make wspr-sample` / `wspr-decode` / `wspr-test` | 同上，WSPR |
| `cargo make ft8-sample` / `ft8-decode` / `ft8-test` | 同上，FT8 / FT4（`MSG` 换发送文本、`NOISE` 换噪声电平） |
| `cargo make rtty-sample` / `rtty-decode` / `rtty-test` | 同上，RTTY |
| `cargo make olivia-sample` / `olivia-decode` / `olivia-test` / `olivia-xcheck` | 同上，Olivia（`xcheck` 与独立参考实现双向对拍） |
| `cargo make dominoex-sample` / `dominoex-decode` / `dominoex-test` / `dominoex-xcheck` | 同上，DominoEX |
| `cargo make mfsk-sample` / `mfsk-decode` / `mfsk-test` / `mfsk-xcheck` | 同上，MFSK（`CENTER` 指定中心频率，缺省自动检测；`mfsk-xcheck` 与 fldigi 上游代码逐位对拍，需 C++ 编译器） |
| `cargo make mfsk-picture-sample` / `mfsk-picture-decode` / `mfsk-picture-test` | 同上，MFSK **图片模式**：`W` / `H` / `KIND`（`color` / `gray`）/ `PATTERN`（`bands` / `ramp`）/ `SPP` 可选；样本旁边写同名 `.rgb` 原图，解码时自动比对并报平均 / 最大误差 |
| `cargo make thor-sample` / `thor-decode` / `thor-test` / `thor-xcheck` | 同上，THOR（含二次信道 ID 信标；`thor-xcheck` 同 `mfsk-xcheck`） |
| `cargo make thor-picture-sample` / `thor-picture-decode` / `thor-picture-test` | 同上，THOR **图片模式**（尺寸只能取 fldigi 的六档：59×74 / 120×150 / 240×300 / 160×120 / 320×240 / 640×480） |
| `cargo make fldigi-src` | 按 `FLDIGI_REV` 固定的提交拉取 w1hkj/fldigi 到 `FLDIGI_SRC`（默认 `tmp/fldigi-src`），供 `mfsk-xcheck` / `thor-xcheck` 编译上游代码；已是该版本则跳过，版本不符报错（`FLDIGI_ALLOW_ANY_REV=1` 放行自带源码）；两个 xcheck 任务带 `REQUIRE_REAL_INPUTS=1`，缺源码即失败 |
| `cargo make fldigi-recordings` / `thor-real-test` | 生成 MFSK / THOR 真实录音用例所需的 fldigi 录音：按 `FLDIGI_WEB_REV` 固定的提交拉取 fldigi-web（`FLDIGI_WEB`，默认 `tmp/fldigi-web`）并用它的原版发端生成到 `REAL_RECORDINGS_DIR`（默认 `tmp/real-recordings`；已有产物跳过，`FORCE=1` 重生成，需 node 与网络）；`thor-real-test` 备好录音后跑 `real_recordings`（带 `REQUIRE_REAL_INPUTS=1`，缺录音即失败） |
| `cargo make mfsk-real-recordings` / `mfsk-real-test` | 下载并转换 G4WNC 的 3 个 MFSK 样本到 `REAL_RECORDINGS_DIR`（MP3 转 8 kHz WAV，需要 ffmpeg）；`mfsk-real-test` 先备好 fldigi 与 G4WNC 两批录音再跑 `real_recordings`（带 `REQUIRE_REAL_INPUTS=1`），缺 gMFSK 官方样本（该站点已取不到）时跳过 gmfsk 两条 |
| `cargo make navtex-sample` / `navtex-decode` / `navtex-test` | 同上，NAVTEX |
| `cargo make lrpt-sample` / `lrpt-decode` / `lrpt-test` | 同上，LRPT |
| `cargo make psk31-sample` | 生成 PSK31 测试样本 WAV（供手动测试 `/psk-decode`） |
| `cargo make spectrum-sample` / `spectrum-analyze` / `spectrum-test` | 生成 / 命令行分析 / 端到端自检合成频谱样本（供 `/sdr-waterfall`） |
| **像素风资源** | — |
| `cargo make pixel-check` | 只读校验：调色板文字色阶与每个配色方案的对比度达标，易错知识点热力格子的文字对比度与档位区分度达标，指示灯灭灯（`--led-off`）对亮灯的对比度 >= 3:1，`schemes.css` 与方案表一致；已并入 `check` / `ci` |
| `cargo make pixel-palette` | 校正 Tailwind 色阶里的文字档，使其在所有表面（含每个配色方案的亮 / 暗表面）上满足 WCAG AA |
| `cargo make pixel-schemes` | 由方案表（`crates/core/src/color_scheme.rs`）生成 `style/pixel/schemes.css` |
| `cargo make press-check` | 只读校验设计板 PIXEL PRESS：`press/s9-embed-base.css` / `s9-embed-tail.css` / `s9-pages/*.css` 与 `docs/design/modern/s9/style/` 一致，清单 / 页面文件 / 逐页文档 / 配色清单互相对得上；需要 node；已并入 `check` / `ci` |
| `cargo make press-parity` | 设计板逐页样式回归：同一页面在整份 S9 样式与拆分样式下逐元素比较计算样式（需要 `e2e` 的 playwright，约 1 分钟）；不并入 `check`，改了 `modern/s9/style/` 或 `press.mjs` 的拆分逻辑后手动跑 |
| `cargo make press-build` | 重新生成上述逐页样式；改了 `docs/design/modern/s9/style/` 或页面文件后跑一次 |
| `cargo make pixel-sprites` | 由字符画（`crates/tools/src/pixel/sprite_art.rs`）生成像素精灵的数据文件；设了 `PIXELARTICONS_DIR` 时连图标一起生成 |
| `cargo make fonts-fetch` | 下载像素字体子集化所需的 5 个原始 TTF 到 `FONT_SRC`（默认 `tmp/fonts`，版本已钉住） |
| `cargo make fonts-pixel` | 按仓库语料重新子集化像素字体（原始 TTF 取 `FONT_SRC`，缺文件会提示先跑 `fonts-fetch`；纯 Rust，不需要 Python） |
| **质量** | — |
| `cargo make check-fast` | 日常反馈：格式、界面、结构、三语与语言包、知识库译文、README、像素风与设计板生成物、数据来源戳。首次需构建 release 版工具，不编译前端 |
| `cargo make check-app` | 前端 wasm Clippy 和宿主机 App 测试 |
| `cargo make check-core` | Core 全目标 Clippy、单元、集成和文档测试 |
| `cargo make check-dependents` | 编译检查直接依赖 Core 的包（App、server、tools 和相关 Worker，清单取自各包的依赖声明），不跑测试 |
| `cargo make check-changed` | 合并暂存、未暂存和未跟踪路径，重命名看两端。都先跑 `check-fast`；App 源码、现代风样式、`data/i18n/` 加 `check-app`；Core 加 `check-core`，改源码或数据时再加 `check-dependents`；`docs/reference/storage.md` 被 Core 测试读取，也加 `check-core`。App 与 Core 一起改、未知范围或 Git 失败回退完整 `check`。只供本地开发，不替代提交门禁 |
| `cargo make build-bench` | 顺序重复 `BENCH_TASK`（默认 `ci`）共 `BENCH_RUNS` 次（默认 3，范围 1–30），报告各轮总耗时、阶段耗时、中位数和锁等待提示次数；[测量约定](deployment.md#构建计时) |
| `cargo make verify-release-cache` | 在本模式发布目录连续构建三次，对照预热后与禁用缓存的文件路径和摘要；[验证口径](deployment.md#构建计时) |
| `cargo make fmt` / `fmt-check` | 代码格式化 / 格式检查 |
| `cargo make clippy` | Clippy（原生 crate + wasm 前端，`-D warnings`） |
| `cargo make test` | 并行跑两套构建流程隔离测试（`node --test scripts/build-flow.test.mjs`、`sh scripts/test-build-cache.sh`）及 Rust 测试（原生单元、集成、互操作、库文档）；[并发策略与 `TEST_JOBS` 回退](deployment.md#构建计时) |
| `cargo make static-checks` | 跑全量只读守卫，共用一个 release 版工具并行执行，逐项报告耗时和错误。独立跑之前应先 `i18n-pack`，否则会拦截过期语言包 |
| `cargo make check` | 格式检查 + clippy + 单元测试 + 语言包重生成与界面文案校验 + 知识库译文校验 + 解析表校验 + e2e 覆盖对账 + 界面规范守卫 + 结构守卫 + README 对账 + 像素风生成物校验 + 数据来源戳与时效性核对日期（不构建前端） |
| `cargo make readme-check` | README 对账：Worker 数量、`build-*-worker` 任务清单、路由数、计算器数量、`docs/` 链接、`README「章节」` 引用与 `docs/images/` 截图必须与代码一致 |
| `cargo make e2e` | 构建 release 站点并运行 Playwright 端到端测试（见 [`docs/engineering/testing.md`](testing.md)） |
| `cargo make e2e-coverage` | 统计 e2e 覆盖率（路由冒烟 / 交互 / 关键流程），报告写入 `e2e/test-results/coverage.{md,json}` |
| `cargo make size-check` | 性能预算：按 `perf-budget.json` 校验当前模式发布目录的 br 压缩后体积（需先 `build-web`） |
| `cargo make ci` | 等价于 `check` + 前端构建（`build-web`）+ `size-check` |
| **部署与清理** | — |
| `cargo make docker-build` / `docker-run` | 构建 / 运行 Docker 镜像 |
| `cargo make cache-status` | 查看当前模式、Cargo 与开发目录、增量开关和各目录磁盘占用；父目录包含子目录，不要相加 |
| `cargo make cache-preview` | 只读预览 `prune-cache` 的旧变体、目标文件和可确认归属的遗留批次，估算空间，不移动或删除；硬链接、克隆和文件系统压缩会影响实际释放量 |
| `cargo make clean-agent` / `clean-dev` | 分别清理仓库内 Agent 或开发的固定专用目录，不跟随外部目录设定；`DRY_RUN=1` 预览，先停对应服务 |
| `cargo make clean` | Agent 模式等价 `clean-agent`；人工和 CI 执行原来的完整清理（`cargo clean` + `dist` / `tmp`，可能包含其他模式的缓存及本地联调数据），可先 `DRY_RUN=1` |
| `cargo make prune-cache` | 按包、产物和构建类型保留最近 `KEEP_BUILDS=2` 份工作区缓存，清理能确认不再被引用的旧目标文件。开发启动时也会后台触发；目录、时序与日志见[开发运行与部署](deployment.md#构建缓存回收) |
| `cargo make clean-stale` | 手动回收整个变体超过 `CLEAN_STALE_DAYS=14` 天未更新的工作区缓存，下次用到时重编。两项清理都支持 `DRY_RUN=1` 只预览，份数和天数须为正整数；`check` / `ci` 只跑隔离测试 |

> 完整任务列表可用 `cargo make --list-all-steps` 查看；也可直接调用底层 CLI，如 `cargo run -p ham-web-tools -- <子命令> --help`。

