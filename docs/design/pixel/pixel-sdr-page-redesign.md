# PIXEL PRESS · 软件定义无线电 SDR 页面设计（`/sdr`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/sdr` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/sdr.js`](press/pages/sdr.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/sdr` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/sdr` |
| 注册表标题 | SDR 软件定义无线电 |
| 页头标题 | 软件定义无线电 SDR |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_sdr`（key `modes`） |
| 数据来源 | ham_web_core::sdr::{SDR_CONCEPTS, SDR_SOFTWARE, WEB_SDR} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（sdr_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/sdr.js`](press/pages/sdr.js) · [`../modern/s9/src/pages/pg_sdr.js`](../modern/s9/src/pages/pg_sdr.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、软件与在线平台逐字照录 core。概念链分段、角色、软件分组、平台标签、在线三列与页头监看是呈现派生，原文整句仍在每条里；core 没有站点 URL 与实时状态，板上不画「打开」按钮。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条核心概念（名称 + 说明） / 5 条常用软件（名称 + 说明） / 4 条在线收听（名称 + 说明） / 自测 3 题（外壳） / 相关主题 4 条（外壳） | ham_web_core::sdr::{SDR_CONCEPTS, SDR_SOFTWARE, WEB_SDR} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（sdr_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / SOFTWARE DEFINED RADIO |
| 主张（h1） | 软件定义无线电 SDR |
| 副题 | 概念 · 架构 · 常用软件 |
| 导语 / 边界说明 | f f |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头读数 | 5 概念 ·5 软件 ·4 在线 |
| 页头右栏仪器 | 正文：「频谱 · 瀑布 / SPECTRUMf → · t ↓ I / Q正交」；注记：「示意 · 非业务读数」 |

本页由 3 个结构块组成，主要面板：概念链 / SIGNAL PATH、软件台 / SOFTWARE、在线收听 / WEB SDR。

**概念链 / SIGNAL PATH** · 5 概念 · 从定义到显示 · 原文顺序
- 卡片（5 张）：SDR DEF / 正交采样 IQ / 直接采样 ADC / RTL-SDR USB 等 5 项
- 注记：「原理 3 → 硬件 1 → 显示 1 链序与分段只重排 core 的 5 条概念；术语与说明逐字照录，各出现一次。节点小图只表达原文所述形态，不是频谱或实测曲线。」
- 注记：「5 条概念按「定义 → 采样方法 → 采样架构 → 设备 → 显示」排成一条从空中到屏幕的线；角色、分段与节点图形是呈现派生，不新增事实。」

**软件台 / SOFTWARE** · 5 软件 · 接收 4 + 数字模式 1
- 卡片（2 张）：接收软件 / 数字模式
- 注记：「软件名称与说明逐字照录 core。接收 4 条与数字模式 1 条按「用途」分组，平台标签只摘原文用词（SDR# / HDSDR = Windows，Gqrx = Linux/macOS，SDR++ = 跨平台 · 开源）；原文没写平台的两条不补平台。」

**在线收听 / WEB SDR** · 4 在线 · 无需本地硬件
- 小标题：WebSDR
- 正文：「荷兰 Twente 大学运营，全球多站点，浏览器直接收听。」
- 条目行（3 条）：站点 / 运营 / 覆盖 / 能力 / 方式
- 小标题：KiwiSDR
- 正文：「全球爱好者架设的在线接收机，覆盖 0–30MHz。」
- 条目行（3 条）：站点 / 运营 / 覆盖 / 能力 / 方式
- 小标题：KFS WebSDR
- 正文：「美国 Half Moon Bay 站点，覆盖范围广。」
- 条目行（3 条）：站点 / 运营 / 覆盖 / 能力 / 方式
- 小标题：GlobalTuners
- 正文：「远程电台控制，可操作全球各地接收机。」
- 条目行（3 条）：站点 / 运营 / 覆盖 / 能力 / 方式
- 正文：「SEE ALSO SDR 在线接收站地图/sdr-map SDR 瀑布图/sdr-waterfall 本页只列入口名称与原文说明：core 没有站点 URL 与实时状态，板上不画「打开」按钮。」
- 注记：「在线平台名称与说明逐字照录 core。右侧三列只重排原文：站点 / 运营、覆盖 / 能力、方式；原文没有的字段保持 —（KFS 未给方式、GlobalTuners 未给站点），不补数、不猜覆盖范围。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_sdr`（[pg_sdr.js](../modern/s9/src/pages/pg_sdr.js)）；对应重设计文档 [`s9-sdr-page-redesign.md`](../modern/s9-sdr-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三块同构的两列网格」改成一座SDR 接收台（SDR STATION）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（sdr_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/sdr` 条目为 `custom: true`，页面文件 [`press/pages/sdr.js`](press/pages/sdr.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
