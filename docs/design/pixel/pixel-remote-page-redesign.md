# PIXEL PRESS · 远程电台页面设计（`/remote`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/remote` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/remote.js`](press/pages/remote.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/remote` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/remote` |
| 注册表标题 | 远程电台 |
| 页头标题 | 远程电台 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_remote`（key `advanced`） |
| 数据来源 | ham_web_core::remote::{REMOTE_CONCEPTS（3 条 × 2）, REMOTE_TIPS（4 条）} · data/knowledge-i18n/{en,es}/remote.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（remote_data_populated 断言两组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/remote.js`](press/pages/remote.js) · [`../modern/s9/src/pages/pg_remote.js`](../modern/s9/src/pages/pg_remote.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；3 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译（10 键）。C1–C3 角色、方案拆行、CAT / 音频流双车道、S1–S4 看点、摘词与链路铭牌是呈现派生，原文整句仍在各条里；core 没有站点 URL、设备价格、部署难度或实时链路状态，板上不画「连接」按钮与在线读数。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 条核心概念（名称 / 说明） / 4 条搭建要点 / 3 个方案名 + 「等」（原文摘录） / 链路铭牌与 CAT / 音频流两条车道（呈现派生） / C1–C3 角色与摘词（呈现派生） / S1–S4 看点与摘词（呈现派生） / 自测 3 题（外壳 · 设备 · 可为空） / 相关主题 4 条（外壳） / 站内搜索 7 条（3 概念 + 4 要点） | ham_web_core::remote::{REMOTE_CONCEPTS（3 条 × 2）, REMOTE_TIPS（4 条）} · data/knowledge-i18n/{en,es}/remote.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（remote_data_populated 断言两组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / REMOTE STATION |
| 主张（h1） | 远程电台 |
| 副题 | 远程操作 · 控制协议 · 搭建要点 |
| 导语 / 边界说明 | 本页只做远程电台速查：为什么远程、控制怎么过网、常见方案名称，以及四条搭建要点；不展开软件安装与网络调试，也不展开设备比较、法规条文或在线台站列表。相关页面见页尾「相关主题」。 3 概念 · 4 搭建要点 · 4 相关主题 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 页头右栏仪器 | 正文：「LINK PLATESIG · READ 远程台站REMOTE STATION 异地 控制 CAT AUDIO 远程端 电台」；注记：「CAT 串口命令 · 经网络转发 音频流（VoIP）· 远程收发」；注记：「3 概念 4 要点」；注记：「链路为原文重排示意；不表示真实网络、延迟或在线状态。」 |

本页由 2 个结构块组成，主要面板：01 远程链路 / LINK、02 开工四则 / PRE-FLIGHT。

**01 远程链路 / LINK** · 3 概念 · 动机 → 机制 → 方案
- 正文：「三条概念按 core 源顺序排列：C1 说明为什么远程，C2 说明控制怎么过网，C3 只列常见方案名称；三条不是操作步骤。」
- 正文：「C1 动机 WHY」
- 小标题：远程操作
- 正文：「通过互联网从异地控制电台，用于在位置受限时使用高性能台站。 异地位置受限高性能台站 C2 机制 HOW」
- 小标题：控制协议
- 正文：「CAT 串口命令经网络转发，配合音频流（VoIP）实现远程收发。 CAT 串口命令经网络转发音频流（VoIP） CAT 串口命令 VoIP 音频流 C3 方案 WITH」
- 小标题：常见方案
- 正文：「RemoteRig、FlexRadio SmartSDR、开源的 OpenWebRX/RemoteTx 等。 RemoteRig FlexRadio SmartSDR OpenWebRX/RemoteTx 开源 等」
- 注记：「C1–C3 编号与「动机 / 机制 / 方案」角色只服务扫读，不表示先后操作；每条原文整句保留，摘词只从原文取词。」

**02 开工四则 / PRE-FLIGHT** · 4 条 · S1 通栏 + S2–S4
- 正文：「四条按 core 源顺序。S1 涉及失联后的关停边界，单独通栏；S2–S4 分别是接入安全、执照责任与音频时延。它们都是原文，不是检查表状态。」
- 正文：「S1 失联 · 关停 LINK / POWER 远程端需稳定网络与备份电源，避免失联后电台无法关停。 稳定网络备份电源失联无法关停」
- 正文：「S2 鉴权 · 加密 · 限权 ACCESS 做好安全：鉴权、加密、限权，防止未授权使用。 鉴权加密限权防止未授权使用 S3 执照 · 责任 LICENSE 遵守执照规定，远程台站仍由持证操作员负责。 执照规定持证操作员远程台站 S4 延迟 · 抖动 LATENCY 音频延迟与…」
- 注记：「S1–S4 编号与「失联 / 接入 / 执照 / 时延」看点只从原文摘词，不表示优先级、执行顺序或勾选状态；本页没有清单、打卡、提醒或存储。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_remote`（[pg_remote.js](../modern/s9/src/pages/pg_remote.js)）；对应重设计文档 [`s9-remote-page-redesign.md`](../modern/s9-remote-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「两块同构的定义列表」改成一座远程链路台（REMOTE LINK CONSOLE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（remote_data_populated 断言两组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/remote` 条目为 `custom: true`，页面文件 [`press/pages/remote.js`](press/pages/remote.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
