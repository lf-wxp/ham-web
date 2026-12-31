# 构建流程审核整改清单

对应 `feat/s9` 上以 `2425de06` 为基线的构建流程审核。编号与审核报告一致，勾选表示修复及对应回归已验证；发布环境验收单列。改动构建链时也可用这些条件复查。
日常操作见[任务清单](tasks.md)，缓存与模式约定见[构建模式](deployment.md#构建模式)。

## P1 · 产物与删除边界

- [x] **P1-01 Worker 发布竞态** · `scripts/build-decode-worker.sh`：目标目录独立加锁，整对替换，Trunk 发布钩子只取本轮完整产物。`scripts/build-flow.test.mjs` 验证同目录并发、不同目录隔离、生成失败、替换回滚与拷贝失败。
- [x] **P1-02 缓存回收越界** · `scripts/prune-build-cache.sh`：锁忙跳过整个 profile，按工作区、路径及清单校验遗留批次。`scripts/test-build-cache.sh` 验证预览、正式回收和无关目录保护。

## P2 · 测试等价性、资源与错误处理

- [x] **P2-01 测试特性混用** · `scripts/quality-rust.sh`、`scripts/run-tests.mjs`：App、Server、Tools 各自独立，其余库合并；用 `cargo tree` 核对依赖特性，脚本测试核对串并行选包与失败传播。
- [x] **P2-02 预压缩峰值内存** · `crates/tools/src/postbuild.rs`、`postbuild/cache.rs`：流式索引、按需读取、限制并发。测试覆盖损坏回退、原文中途变化、未完成快照及发布对照。
- [x] **P2-03 解码测试嵌套并发** · `scripts/run-tests.mjs`、MFSK / THOR 往返测试：程序与 libtest 共享核数预算，子模式分组不再另开线程；回归验证限额和同包串行。
- [x] **P2-04 临时文件归属** · `scripts/serve-dev.mjs`、`crates/tools/src/fsutil.rs`：独占创建配置及测试目录。回归覆盖重名、配置被替换、退出清理与测试目录隔离。
- [x] **P2-05 执行器环境差异** · `scripts/run-tests.mjs`：空 `TEST_JOBS` 沿用默认值，非法值报错；`scripts/build-flow.test.mjs` 覆盖串并行路径、空值和独立覆盖优先级。

## P3 · 规范与维护

- [x] **P3-01 规范夹杂阶段记录** · [部署文档](deployment.md#构建计时)：只保留现行方法和适用条件，不保留逐轮试验记录。
- [x] **P3-02 目录说明过时** · README、架构、部署及任务描述：开发、发布、数据库和缓存路径与模式对应，双语入口一致。
- [x] **P3-03 跨包测试耦合** · MFSK / THOR 的 `roundtrip.rs`：共用 `crates/test-support/modes.rs`，不依赖另一包的测试目录。

## 交付验收

- [x] `cargo make check`：格式、Clippy、测试、静态守卫及隔离回归。
- [x] `TEST_JOBS=1 cargo make test`：通过原生 Cargo 执行器验证分组、串行回退和文档测试。
- [x] `e2e/tests/decode_worker_protocol.spec.ts`：在发布站点用 Chromium 验证全部解码 Worker 的实际加载与协议。
- [x] `cargo make ci`：含发布构建与体积预算。
- [x] `cargo make verify-release-cache`：预热后与关闭三项缓存的发布文件路径和内容一致。
- [x] Linux 隔离测试：Debian 复核缓存锁及回收范围，Node 22 验证 Worker 并发、故障回滚及核数预算。
- [x] Docker：用仓库的 `Dockerfile` 构建并执行 `sh scripts/smoke-image.sh <镜像名>`，验证健康端点、SPA 回退、语言包与 Worker 资源。
