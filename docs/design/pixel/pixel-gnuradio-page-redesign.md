# PIXEL PRESS · SDR 硬件与 GNU Radio 页面设计（`/gnuradio`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/gnuradio` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/gnuradio.js`](press/pages/gnuradio.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/gnuradio` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/gnuradio` |
| 注册表标题 | GNU Radio |
| 页头标题 | SDR 硬件与 GNU Radio |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_gnuradio`（key `modes`） |
| 数据来源 | ham_web_core::gnuradio::{SDR_HARDWARE, GNU_RADIO_CONCEPTS, GNU_RADIO_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（gnuradio_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/gnuradio.js`](press/pages/gnuradio.js) · [`../modern/s9/src/pages/pg_gnuradio.js`](../modern/s9/src/pages/pg_gnuradio.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；机型、概念与要点逐字照录 core。类型分栏、覆盖 / 定位标签、概念角色、上手阶段与页头接线板是呈现派生，原文整句仍在各行里；USRP 原文未给覆盖范围，保持 —。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条硬件选型（名称 / 类型 / 说明） / 5 条 GNU Radio 概念（名称 + 说明） / 4 条上手要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::gnuradio::{SDR_HARDWARE, GNU_RADIO_CONCEPTS, GNU_RADIO_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（gnuradio_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / SDR HARDWARE + GNU RADIO |
| 主张（h1） | SDR 硬件与 GNU Radio |
| 副题 | 接收机选型 · 软件无线电流图 |
| 导语 / 边界说明 | — |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头读数 | 6 机型·5 概念·4 步 |

本页由 3 个结构块组成，主要面板：选型架 / RIG RACK、流图台 / FLOWGRAPH、上手链 / FIRST RUN。

**选型架 / RIG RACK** · 6 机型 · 接收 3 · 收发 2 · 收发一体 1
- 正文：「01」
- 小标题：接收
- 正文：「RX · 3」
- 条目行（3 条）：RTL-SDR / Airspy / SDRplay RSP
- 正文：「02」
- 小标题：收发
- 正文：「TX / RX · 2」
- 条目行（2 条）：HackRF One / USRP
- 正文：「03」
- 小标题：收发一体
- 正文：「ALL-IN-ONE · 1」
- 小标题：ICOM IC-705
- 正文：「便携内置频谱瀑布 覆盖 全频段 内置频谱瀑布，便携全频段收发。」
- 注记：「6 款机型、名称、类型与说明逐字照录 core。类型分栏沿用原文「类型」列（接收 3 / 收发 2 / 收发一体 1）；「覆盖」与右侧标签只摘原文用词，USRP 原文未给覆盖范围，保持 —。」

**流图台 / FLOWGRAPH** · 5 概念 · 从画布到产物
- 正文：「示例流图 / SAMPLE4 BLOCKS」
- 条目行（4 条）：信号源 / 低通 / 解调 / 音频输出
- 注记：「节点文字照录「上手要点」第 1 条；这是形态示意，不是 GRC 截图，也没有接线参数。」
- 卡片（5 张）：流图 Flowgraph / 信号源 / 汇 / GNU Radio Companion / 采样率与带宽 等 5 项
- 注记：「5 个概念与说明逐字照录 core。左侧示例流图的 4 个节点取自「上手要点」第 1 条原文；角色（结构 / 端点 / 工具 / 约束 / 产物）与英文缩写是呈现派生，不改写概念本身。」

**上手链 / FIRST RUN** · 4 步 · 从 GRC 到接口
- 条目行（4 条）：装第一张图 / 换模式 / 稳采样 / 接硬件
- 注记：「4 条要点逐字照录 core；阶段名（装第一张图 / 换模式 / 稳采样 / 接硬件）只从原文动作里摘出，原文整句仍是右侧文字。四步没有完成状态、没有进度存档，也不检查本地是否已装驱动。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_gnuradio`（[pg_gnuradio.js](../modern/s9/src/pages/pg_gnuradio.js)）；对应重设计文档 [`s9-gnuradio-page-redesign.md`](../modern/s9-gnuradio-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三块同构的卡片（三列表 + 两列概念网格 + 四条 bullet）」改成一座接收链工作台（RECEIVE-CHAIN BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（gnuradio_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/gnuradio` 条目为 `custom: true`，页面文件 [`press/pages/gnuradio.js`](press/pages/gnuradio.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
