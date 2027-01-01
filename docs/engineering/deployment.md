# 开发运行与部署

> 上手的三条命令在 README；这里放本地开发细节、生产构建、Docker 参数、环境变量与 Web Push。

## 本地开发

```bash
cargo make dev            # 仅前端，端口见下表
cargo make dev-full       # 后端 API + 前端（代理 /api 到后端）
```

只调样式与题库功能时 `cargo make dev` 即可；需要调试实时数据页（仪表盘、太阳活动、DX 热点、卫星、网格地图）时用 `cargo make dev-full`。

开发模式下不注册 Service Worker，并会自动注销同源下残留的旧 SW，避免缓存和“发现新版本”弹窗干扰调试。

### 构建模式

`cargo make` 从 `make/environment.toml` 选择模式。`HAM_BUILD_MODE=human|agent|ci` 显式指定，默认 `auto`：先认 `CI=true/1`，再认 Grok Build / Cursor 的 `CURSOR_AGENT=1` 或 CodeBuddy 的 `CODEBUDDY_SAFE_DELETE_SANDBOX`（老沙箱）/ `CODEBUDDY_SAFE_DELETE_ENABLED=1`（新沙箱）/ `CODEBUDDY_SESSION_ID`（Agent 会话），其余按人工模式。可用 `cargo make cache-status` 确认实际选择。

| 模式 | 常规 Cargo / 开发缓存 | 发布 / 开发产物 | 前端 / API |
| --- | --- | --- | --- |
| 人工、CI | `target/` / `target/dev/` | `dist/` / `target/dev-dist/` | 3000 / 3001 |
| Agent | `target/agent/` / 同一目录 | `target/agent/release-dist/` / `target/agent-dist/` | 3030 / 3031 |

显式的 `CARGO_TARGET_DIR`、`DEV_TARGET_DIR` 和 `CARGO_INCREMENTAL` 优先；开发目录可用相对仓库根的路径或外部绝对路径。Agent 的开发缓存默认跟随它的常规缓存，避免再引入一整套依赖；只有 CodeBuddy 沙箱自动禁用增量。CI 仍由工作流设置增量和缓存策略。多个任务用同一目录仍会争用构建锁，Cargo 包下载缓存也有独立的全局锁。

`dev` / `dev-full` 的语言包、解码 Worker、后端和 Trunk 均使用开发缓存。先打语言包；联调时先编译后端，再启动前后端。Agent 的代理配置从 `crates/app/Trunk.toml` 派生，仅改后端地址，退出只删除本次独占创建的文件。联调账号库在人工和 CI 模式下为 `tmp/accounts.db`，Agent 为 `tmp/agent-accounts.db`。Agent 的 `cargo make e2e` 默认端口 4273 / 4274，避免复用人工服务。直接执行 `cargo`、`trunk` 或 `npx` 不经过模式选择。

`public/data/i18n/` 仍在工作区共享。解码 Worker 则由 Trunk 的 `post_build` 钩子生成：当前 Cargo 目录下的 `ham-workers/` 持锁覆盖编译、校验、整对替换和拷贝到本轮暂存区。输入 wasm、生成脚本、CLI 版本、两个输出指纹全部匹配才复用；`HAM_WORKER_CACHE=0` 可强制重新生成。单跑 `build-workers` 只预热当前目录，不改正在服务的站点。详见[胶水契约](../domain/decode-worker-protocol.md#wasm-胶水契约)。

`cargo make build-web` 和 `ci` 仍逐次运行 Trunk。主包仅在 Trunk 指定的 `wasm-opt` 已安装、参数属于已知的单输入单输出形式时尝试复用优化结果。`scripts/trunk-release.sh` 只为本次 Trunk 命令提供临时入口，真实工具的版本检查不变。输入、优化参数、工具二进制、脚本和已有输出均校验通过才命中，指纹保存在 Cargo 目录的 `wasm-opt/release/`，不进站点。首次下载、显式指定 Trunk 配置或工具版本、未知参数走原流程。用 `HAM_WASM_OPT_CACHE=0 cargo make build-web` 强制对照；直接执行 Trunk、开发服务及 Docker 构建不经过这个入口。

`postbuild` 在当前 Cargo 目标目录的 `.ham-precompress` 保留上一轮的压缩副本，不把缓存写进发布目录。按最终文件内容的 SHA-256 去重，流式校验快照，按需取出文件对；参数、`Cargo.lock` 或校验不符时重新生成。大文件优先，默认按可用核心数最多四路，每路只处理一组内容，使用 Brotli 11（窗口 24）和 gzip 9。内存紧张时设 `HAM_PRECOMPRESS_JOBS=1`（可选 1–4）。`HAM_PRECOMPRESS_CACHE=0` 可绕过缓存读写。改动主包 wasm 仍需重新压缩该文件，热测数据不能代表这种情况。

### 构建缓存回收

`dev` / `dev-full` 在语言包准备后派发后台回收，不等扫描或删除完成。后台依次看开发目录、常规目录和 `target/agent`；同一实际目录只扫一次，成功后 24 小时内跳过。若 Cargo 先拿锁则跳过该 profile（包括遗留批次），下次启动可重试；若回收先拿锁，编译可能等到扫描和移出旧变体结束。后台日志追加到常规目录的 `.ham-web-prune.log`，常规目录不存在时放在开发目录。

[`prune-cache` 与 `clean-stale`](tasks.md) 手动执行均走前台，不受 24 小时间隔限制；`DRY_RUN=1` 也一律在前台预览。两者共用工作区和目标目录互斥锁，只处理宿主与 `wasm32-unknown-unknown` 的 `debug`、`release`、`wasm-release`。缺少 Cargo 锁或锁忙就跳过；扫描报错不按残缺名单清理该 profile。只认工作区成员、指纹与 `.d` 源码路径相符的构建变体，不按名字猜测 `incremental/` 归属，也不清理第三方依赖、历史目录或旧日志。旧版 `.prune-trash/objects.list` 不会重放。

`cache-preview` 与 `prune-cache` 共用候选集，汇总估算占用，不删除。遗留批次只认绑定工作区与实际路径的归属标记和条目清单，未标记、结构异常或混入未知条目的目录保留。`clean-agent` / `clean-dev` 针对**固定的专用目录整体清理**，拒绝符号链接和占用中的锁，不会跟随自定义目录删除仓库外文件。Agent 模式的 `clean` 等价 `clean-agent`，不清共享 `dist/` 和 `tmp/`。人工、CI 的 `clean` 仍是完整清理，默认会连带删除嵌套的专用缓存和临时数据；操作前先停服务并用 `DRY_RUN=1` 确认。

### 构建计时

```bash
cargo make build-bench                              # 默认三轮完整 ci
BENCH_TASK=check-fast BENCH_RUNS=3 cargo make build-bench
BENCH_TASK=check-core BENCH_CACHE=cold cargo make build-bench
```

每轮独立启动 `cargo make --time-summary`，总耗时按墙钟计，阶段耗时按 cargo-make 输出计；某轮失败即停止并输出日志。`build-bench` 还会打开子任务计时；**并发分支和父子阶段不能相加**。锁提示次数不是等待秒数。`BENCH_CACHE=warm`（默认）沿用现有缓存，不替你预热。`cold` 每轮给 Cargo 一个空临时目标目录，退出时仅清该临时目录，回收不计入耗时；包下载缓存、Trunk 工具和 `public/` 仍复用，发布任务仍写对应模式的发布目录。

`check` 生成语言包后并发跑格式、只读守卫、Rust 检查和两套构建流程隔离回归。任一分支失败都会阻断 `ci` 后续发布构建。静态守卫只在单次执行内共享源码快照，不跨构建缓存检查或测试结果。`check-fast` 让格式检查与宿主工具准备并行；`ci` 由 `release-tools` 让 Cargo 核实一次 release 宿主工具，语言包、全量守卫、`postbuild`、预算检查使用同一可执行路径。单独打语言包及开发服务仍用 debug。只有宿主工具的 release 代码生成单元从 1 增至 16，不改变服务器或前端的编译参数。

`check-rust` 按依赖特性分组编译原生测试：App、Server、Tools 各自独立，其余库合并，避免 `serde/rc`、`serde_json/float_roundtrip` 和 `preserve_order` 相互影响。`test` 同样运行原生程序和文档测试，不含 Clippy。`TEST_JOBS` 未设置或为空时按可用核心数的一半向下取整，限 1–6 路。同包程序串行，不同包共享核数预算；每路默认 1–4 个 libtest 线程，优先分给长录音。显式 `RUST_TEST_THREADS` 优先（不超过可用核心数），并发程序数相应缩减。长录音直接交给 libtest 分组，不再嵌套开线程。需要自定义 runner 或依赖 Cargo 的动态库环境时，显式设 `TEST_JOBS=1` 回退原生 Cargo 执行器。两种执行器的录音及上游源码路径见[测试说明](testing.md)。

`check-fast` 的格式检查仍由 `cargo fmt --all --check` 选择入口。`scripts/fast-fmt.sh` 仅把已知的只读参数按 App、Core 与其余入口分组，子模块仍由 rustfmt 递归发现；显式设置 `RUSTFMT` 或参数形式不匹配时直接走原流程。`fmt-check`、`check`、`ci` 不启用此分组。源码守卫分批并行读取小文件，按输入顺序汇总结果，读取失败会中止检查。

对照测量须固定工具链、构建模式、输入和增量策略，区分冷构建、无改动热构建与修改源码后的重编译。`cargo make verify-release-cache` 先预热，再记录第二次 `build-web` 的相对路径和逐文件摘要，最后用 `HAM_WORKER_CACHE=0 HAM_WASM_OPT_CACHE=0 HAM_PRECOMPRESS_CACHE=0` 重建。除 Trunk 的锁文件外，文件集合和内容都应一致。三轮均会替换当前模式的发布目录，期间不要修改输入或并发运行同目录的构建。

### agent 里 cargo / trunk 卡住

在 CodeBuddy 的 agent 里跑命令时，会停在 `Building … ham-web-app(bin)`，或 trunk 编完了页面却迟迟不更新。这不是死锁：沙箱会拦截程序内部的删除，
每个旧文件要等 2.5～3 秒（`rm -rf` 整个目录不受影响，用 `rm` 逐个列出文件仍一样慢）；而 rustc 编译前要清旧的增量缓存，trunk 换上新产物前要清空旧产物，都是几百个文件。

| 场景（agent 沙箱内） | 实测 |
| --- | --- |
| 三条 `cargo test … cabrillo`，增量开着 | 430s，其中第一条到 330s 仍没编完、被中止 |
| 同样三条，`CARGO_INCREMENTAL=0` | 130s |
| 合成一条（`-p ham-web-app -p ham-web-core`），`CARGO_INCREMENTAL=0` | 102s |
| `trunk serve`，产物目录是空的 | 编译 81s，再过 6s 可访问 |
| `trunk serve`，产物目录里有旧文件，或热更新 | 编完后等 200s 仍没换上新页面 |

`cargo make` 的开发与发布任务在这个沙箱里启动 Trunk 前，会先持锁把 Agent 专用的旧产物目录改名移走，再用 `rm` 删除（`scripts/cache-scope.sh fresh-dist`，472 个文件约 3 秒）；另一个 Trunk 正在用时直接报错，不排队。
`trunk serve` 的**热更新仍由 Trunk 逐个删除旧产物**，会卡很久：改完代码停掉再重新执行 `cargo make dev`，不要等它换页面。直接执行 `trunk` 不经过这一步。
后台缓存回收同理：持有 Cargo 锁时只把旧变体和目标文件移进批次目录，放锁后再整目录删除，下次回收会清掉中断遗留的批次。写新脚本时也不要在沙箱里逐个删文件。

**`cargo make ci` 看起来卡住（长时间零输出）**：不是死锁，也不是沙箱删除变慢。Agent 模式下 `HAM_MODE=agent`，CodeBuddy 沙箱强制 `CARGO_INCREMENTAL=0`（`cargo make cache-status` 可确认）；`ci` = `check`（全量 clippy、各包原生单测、文档测试、静态守卫）+ release 前端构建（Trunk + wasm-opt）+ `size-check`，首次完整实测约 4 分 46 秒，缓存命中后第二次约 1 分 42 秒。如果把输出接给 `| tail -120`、`| head` 这类会缓冲整段输出的管道（或后台任务只留最后几行），命令结束前不会吐任何字，看起来就像卡死。做法：把输出直接写日志文件再看进度（`cargo make ci > /tmp/ci.log 2>&1`，另开 `tail -f /tmp/ci.log`），不要把 `ci` 的输出接给 `tail` / `head`；同一时间只跑一个共享 `target/agent` 的 cargo 任务，避免与 `cargo test`、`i18n-pack` 争锁。`size-check` 单项超预算时按 `perf-budget.json` 的说明评估能否拆进 Worker，确需上调再改 baseline / max，并同步 `docs/engineering/performance.md` §5.2 与 `ROADMAP.md`；之后重跑一次 `ci` 确认全绿。

这些耗时只对应 CodeBuddy 沙箱，不能据此判断其他环境也应关闭增量。各模式默认值见[构建模式](#构建模式)。

## 生产构建与运行

```bash
cargo make build          # 图标 + 前端（release）+ sw.js/sitemap + 服务器
cargo make serve          # 用 release 服务器托管当前模式的发布目录：http://127.0.0.1:8080
```

[发布目录](#构建模式)中为纯静态文件，服务器仅额外提供 `/api/*` 代理与 `healthz`。若部署到纯静态托管（Nginx、CDN、GitHub Pages 等），只需把未命中的路径回退到 `index.html`，并为 `sw.js`、`manifest.json`、`changelog.json`、`index.html` 设置 `Cache-Control: no-cache`；此时依赖 `/api/*` 的实时数据页会显示最近一次成功的离线快照或分级提示（口径见 [`docs/reference/api.md`](../reference/api.md)），其余功能不受影响。

## Docker 部署

```bash
docker build -t ham-web .
docker run -d --name ham-web -p 3000:3000 \
  -v ham-web-data:/app/data \
  ham-web
# 或
cargo make docker-build && cargo make docker-run
```

构建参数：

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `SITE_URL` | `https://ham.onlyxp.me` | 写入 Open Graph 与 `sitemap.xml` 的站点地址 |
| `REBUILD_DATASET` | `0` | 设为 `1` 时构建阶段从远程 CSV 重新生成题库 |
| `RUST_VERSION` | `1.100.0` | 构建阶段基础镜像的 tag。钉死具体版本，避免浮动的大版本 tag 让同一提交隔周重建出不同的二进制 |
| `TRUNK_VERSION` | `0.21.14` | Trunk 版本 |
| `WASM_BINDGEN_VERSION` | 空 | wasm-bindgen CLI 版本（构建全部解码 Worker，清单取自 `crates/*-worker`）；留空时自动取 `Cargo.lock` 中的版本 |

```bash
docker build --build-arg SITE_URL=https://exam.example.com -t ham-web .
```

运行时环境变量：`HOST`（默认 `0.0.0.0`）、`PORT`（默认 `3000`）、`DIST_DIR`（默认 `/app/dist`）、`PUSH_STORE`（Web Push 持久化文件，默认 `/app/data/push-subscriptions.json`）、`ACCOUNT_DB`（在线账号的 SQLite 文件，镜像里是 `/app/data/accounts.db`；未设置 = 不启用账号，见下「在线账号与数据持久化」）、`VAPID_PRIVATE_KEY` / `VAPID_SUBJECT`（可选，见下文）、`HAMQTH_USER` / `HAMQTH_PASS`（可选，呼号查询的国际数据源，不设则仅覆盖美加 + 内置 DXCC 回退）、`RUST_LOG`。

上游与请求相关的调优变量（均有合理默认值，一般无需设置）：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `UPSTREAM_CONNECT_TIMEOUT_SECS` | `5` | 上游建连（含 DNS 与 TLS 握手）超时；防止上游挂起占满阻塞线程池 |
| `UPSTREAM_TIMEOUT_SECS` | `15` | 上游请求端到端超时（从 DNS 到读完响应体） |
| `REQUEST_TIMEOUT_SECS` | `60` | 单个请求的兜底超时，超时返回 `504` |
| `RATE_LIMIT_PER_MIN` | `120` | `/api/*` 每 IP 每分钟限流阈值 |
| `API_V1_RATE_LIMIT_PER_MIN` | `30` | 开放 API `/api/v1/*` 匿名访问每 IP 每分钟配额 |
| `API_KEYS` | 空 | 开放 API 的 key（逗号分隔）；请求头 `Authorization: Bearer <key>` 命中后配额提升到 600 次/分，仅区分配额档位 |
镜像基于 `gcr.io/distroless/cc-debian12:nonroot`，以非 root 用户运行，内置健康检查（`/healthz`）。`/app/data` 目录已内置为可写并声明为 `VOLUME`，**必须挂卷**持久化推送订阅、VAPID 密钥与在线账号数据库（见下）。

### 在线账号与数据持久化

站点内置在线账号（注册 / 登录 / 云端备份，与前端「自定义远端同步」并列，见 [`domain/account-sync.md`](../domain/account-sync.md)），数据存在 SQLite 文件里。Docker 镜像默认启用（`ACCOUNT_DB=/app/data/accounts.db`）；本地 `cargo run -p ham-web-server` 默认**不启用**（不设 `ACCOUNT_DB` 就不会多出数据库文件），联调时用 `cargo make dev-full`（数据库路径见[构建模式](#构建模式)）。

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `ACCOUNT_DB` | 未设置（镜像里 `/app/data/accounts.db`） | SQLite 文件路径；目录不存在会自动创建，打不开 / 库版本比程序新则**启动失败** |
| `ACCOUNT_REGISTRATION` | `open` | `open` / `closed`（不分大小写）；`closed` 关闭注册（已有账号照常登录）；要先建账号再关，就先开着注册建好再改 |
| `ACCOUNT_COOKIE_SECURE` | `auto` | 会话 Cookie 的 `Secure`：`auto` 认 `X-Forwarded-Proto: https`，`1` 强制加，`0` 强制不加（纯 HTTP 内网） |
| `ACCOUNT_SESSION_DAYS` | `30` | 会话有效期（滑动续期，续期时会给浏览器重发 Cookie），1–3650 |
| `ACCOUNT_MAX_USERS` | `1000` | 账号总数上限，满了新注册回 `403 registration_closed`；`0` = 不限。最坏占盘 ≈ 人数 × 64 MiB，对公网开放的站点按磁盘预算调 |

**这几个变量写错值（如 `ACCOUNT_REGISTRATION=close`、`ACCOUNT_SESSION_DAYS=30d`）会让服务启动失败**，错误信息点名变量与可用的值——不会悄悄回退到默认。

**从旧版本升级的 Docker 用户注意**：镜像里 `ACCOUNT_DB` 已设好，升级后账号功能**自动启用且默认开放注册**。不想对公网开放注册，设 `ACCOUNT_REGISTRATION=closed`；想完全关掉，运行时传空值 `-e ACCOUNT_DB=`（空值等于没设）。

**数据卷怎么挂（保证容器重建后数据不丢）：**

```bash
# 命名卷（推荐）：删容器、重建镜像后数据仍在
docker run -d --name ham-web -p 3000:3000 -v ham-web-data:/app/data ham-web
# 或 Compose（仓库根的 docker-compose.yml，已声明命名卷 ham-web-data）
docker compose up -d --build
```

- **挂整个 `/app/data` 目录，不要只挂 `accounts.db` 单个文件**：SQLite 用 WAL 模式，会在库文件旁边生成 `accounts.db-wal` / `accounts.db-shm`；只挂单个文件，WAL 里最近的写入落进容器可写层，重建容器就丢；
- 命名卷只有 `docker volume rm` / `docker compose down -v` 才会被删；Dockerfile 里的 `VOLUME ["/app/data"]` 只是兜底（忘了 `-v` 时落匿名卷而不是可写层），**要在删除容器后保留数据，必须显式挂命名卷或宿主目录**；
- 挂宿主目录（`-v $PWD/data:/app/data`）时，目录要对 UID 65532（镜像里的 `nonroot`）可写：`sudo chown 65532:65532 data`；
- 备份 / 迁移：`docker stop ham-web && docker run --rm -v ham-web-data:/data -v "$PWD":/out busybox tar czf /out/ham-data.tgz -C /data .`（先停容器，保证 WAL 已合并落盘）；
- 多副本：SQLite 是单文件库，**不要让多个容器同时挂同一个卷写**；需要多副本时让账号功能只在一个实例上启用；
- **没有「找回口令」**（不发邮件）：用户忘了口令只能由部署方处理（改库或删账号让用户重注册）；
- 公网部署务必走 HTTPS（反代转发 `X-Forwarded-Proto`），否则会话 Cookie 不带 `Secure`。

### 构建耗时与内存（实测）

arm64 / 4 vCPU / 16GiB 的 Docker 虚拟机下，一次 `docker build` 的耗时构成：

| 阶段 | 耗时 | 缓存形态 |
| --- | --- | --- |
| 拉基础镜像 + 编译安装 `wasm-bindgen-cli` | ~1 min | 镜像层，命中即整层跳过 |
| 下载 Trunk 预编译二进制 | ~5 s | 镜像层 |
| 编译第三方依赖（原生 tools/server + wasm 前端与十四个 Worker） | ~1 min | `--mount=type=cache` |
| 编译前端 `ham-web-app` | **~5 min**（旧口径 `codegen-units=1` + `wasm-opt -Oz`；2026-12-30 起改为 `codegen-units=16` + `-O1`，本机 14 核冷构建 1m43s + wasm-opt ~10s，Docker 未复测） | 不可缓存（每次提交都在变） |
| Trunk 下载 Tailwind / wasm-opt | ~1 min | `--mount=type=cache` |
| 图标 / 语言包 / 十四个 Worker / postbuild + 产物断言 | < 1 min | — |

**内存要求**：`wasm-release`（`opt-level = "z"` + `codegen-units = 16`）编译前端时代码生成多核并行，峰值内存未按新参数复测（旧 `codegen-units = 1` 口径单个 `rustc` 进程约 6–8GB）。Docker 虚拟机只给 4GiB / 8GiB 时仍可能在这一步被 OOM 杀掉，而报错只有 BuildKit 的 `cannot allocate memory`（要加 `--progress=plain` 才看得到 `rustc … SIGKILL: kill`，容易误判成 Dockerfile 有问题）。建议：

```bash
colima start --memory 16 --cpu 4     # 或用 Docker Desktop 调大内存
```

**缓存边界**：Dockerfile 里的 `--mount=type=cache` 只存在于当前 builder 的本地磁盘，**不会随 `cache-to` 导出**。所以本机重复构建能靠它跳过依赖编译，而 GitHub Actions（一次性 runner）每次都要重编依赖、重下 Trunk 工具；`type=gha` 实际只缓存镜像层（基础镜像、wasm-bindgen CLI、Trunk 那几个层）。这部分不可缓存的量只占 1–2 分钟，占大头的始终是前端编译（旧口径约 5 分钟；改为 `codegen-units=16` + `-O1` 后的 Docker 耗时未复测），因此没有为 CI 改用 cargo-chef 式的依赖分层 —— 收益仅 1.5–2 分钟，代价是 gha 缓存（配额 10GB）多占 3–4GB。

## Web Push 后台推送

订阅后即使页面关闭，也能在「备考计划 → 每日提醒时间」到点时收到浏览器系统通知（前提是浏览器允许通知、站点为 HTTPS）。完整链路：

1. 前端在通知中心（`/notifications`）点击「订阅后台推送」，用后端分发的 VAPID 公钥向浏览器 `PushManager` 订阅；
2. 订阅信息（含每日提醒时间换算出的 UTC 分钟数）`POST /api/push/subscribe` 上报后端；
3. 后端每分钟检查一次，到点用 VAPID 私钥签发 JWT、按 RFC 8291（`aes128gcm`）加密消息，推送到订阅 endpoint；`410/404` 时自动清理失效订阅；
4. 前端页面打开 / 复习完成时通过 `POST /api/push/review-count` 静默同步「今日待复习数」（错题 + 卡片），推送时一并带上具体数量。

**订阅接口鉴权**：`POST /api/push/subscribe` 与 `/unsubscribe` **默认匿名可写**，无需任何配置 —— 订阅者本就是浏览器里的匿名访客，而前端是共享的静态资源，无从持有服务端令牌，要求鉴权会让功能对所有人失效。

匿名写入的防护依赖：`/api/*` 每 IP 限流、`valid_endpoint` 的推送服务域名白名单、`MAX_SUBSCRIPTIONS` 总数上限，以及不提供订阅列表读取接口（覆盖 / 删除他人订阅需事先拿到对方那条不可枚举的 endpoint）。

设置 `PUSH_API_TOKEN` 后这两个接口会校验 `Authorization: Bearer <token>`，但**官方前端会因此无法订阅**，仅适用于自建前端注入令牌或脚本管理的场景；设置后启动日志会给出相应提示。若只是想收紧来源，更推荐在反向代理层限制这两个路径。

**VAPID 密钥**按以下优先级确定，无需手工生成：

1. 环境变量 `VAPID_PRIVATE_KEY`（base64url，32 字节 P-256 标量）—— 适合多副本 / 自托管固定密钥；
2. `PUSH_STORE` 文件中已持久化的私钥；
3. 都没有时，**首次启动自动生成**，并随订阅一起写入 `PUSH_STORE` 文件（重启复用，公钥稳定）。

```bash
# 可选：固定私钥与 subject（不设则自动生成）
docker run -d --name ham-web -p 3000:3000 \
  -v ham-web-data:/app/data \
  -e VAPID_PRIVATE_KEY='<base64url 32字节>' \
  -e VAPID_SUBJECT='mailto:you@example.com' \
  ham-web
```

> ⚠️ 浏览器只在安全上下文（HTTPS 或 `localhost`）开放 `PushManager`。本地用 `http://127.0.0.1` 可调试，线上必须走 HTTPS。纯静态托管（无后端）时不可用的是**后台**推送：前端会说明「未配置推送服务」，并同时告知页面打开期间的每日提醒仍可用（由 `crates/app/src/study.rs` 的 watcher 驱动，时间在备考计划里设置）；浏览器不支持 Web Push 时同样由这条页内提醒兜底。

