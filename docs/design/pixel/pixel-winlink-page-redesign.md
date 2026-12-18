# PIXEL PRESS · Winlink 无线邮件页面设计（`/winlink`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/winlink` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/winlink.js`](press/pages/winlink.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/winlink` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/winlink` |
| 注册表标题 | Winlink 无线邮件 |
| 页头标题 | Winlink 无线邮件 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_winlink`（key `operating`） |
| 数据来源 | ham_web_core::winlink::{WINLINK_CONCEPTS（6 条 × 2）, WINLINK_MODES（6 条 × 3）, WINLINK_TIPS（4 条）} · data/knowledge-i18n/{en,es}/winlink.json · registry::MODULES |
| 可得状态 | 编译期静态数据 · 本地可得；页尾无自测与相关主题 |
| 空态策略 | 三组常量恒非空（winlink_data_populated 断言：概念 ≥ 3 / 调制 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/winlink.js`](press/pages/winlink.js) · [`../modern/s9/src/pages/pg_winlink.js`](../modern/s9/src/pages/pg_winlink.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；6 条概念、6 条调制（每行 3 字段）与 4 条要点逐字照录 core，中文经知识库词典翻译（页面 25 个译键，8 个专名不译）。分发单、链路条、介质条、调制摘词、ARQ / FEC 示意图与字段标签是呈现派生，原文整句仍在各卡与各行里；介质未写明的条目留空不补。页尾自测 / 相关主题未登记，实际不出现；/winlink 的知识条目未进 core::search（只有 registry 页面入口可搜）。WINLINK_FREQ_NOTES 4 条存在于 core，本页不渲染，本次不扩页。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条核心概念（名称 + 说明） / 6 条调制方式 × 3 字段（方式 / 类型 / 说明） / 4 条应急要点 / 分发单与链路条（呈现派生） / 介质条与调制摘词（呈现派生） / 自测 0 题（本路由不在 TOPIC_TOPS） / 相关主题 0 条（本路由不在 RELATED） | ham_web_core::winlink::{WINLINK_CONCEPTS（6 条 × 2）, WINLINK_MODES（6 条 × 3）, WINLINK_TIPS（4 条）} · data/knowledge-i18n/{en,es}/winlink.json · registry::MODULES | 编译期静态数据 · 本地可得；页尾无自测与相关主题 |
| 空态策略 | 三组常量恒非空（winlink_data_populated 断言：概念 ≥ 3 / 调制 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / WINLINK |
| 主张（h1） | Winlink 无线邮件 |
| 副题 | 经业余无线电收发电子邮件 |
| 导语 / 边界说明 | 把邮件从本台送到互联网：先看系统与网关，再看 6 种调制方式与 ARQ / FEC 两条可靠性机制，最后是 4 条应急要点。不展开 Winlink Express 操作、RMS 网关清单、账户注册或频率规划；本页只做系统 / 调制 / 要点速查，页尾不含自测与相关主题。 6 概念 · 6 种调制 · 4 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 / 页尾 0 块 |
| 页头右栏仪器 | 正文：「ROUTING SLIP / 分发单WL·01 RMS」；对照 / 词条（5 条）：SYSTEM / 系统 / GATEWAY / 网关 / VIA / 介质 / MODEM / 调制 等 5 项；注记：「字段只从原文摘词 · 不是配置单」 |

本页由 4 个结构块组成，主要面板：01 系统与网关 / SYSTEM & GATEWAY、02 调制方式 / MODEM RACK、03 可靠性与速率 / RELIABILITY、04 应急用法与要点 / FIELD NOTES。

**01 系统与网关 / SYSTEM & GATEWAY** · 2 条概念 · 4 个链路节点 · 原文照录
- 正文：「链路 / MAIL PATHCLIENT → RADIO → RMS → NET 01 CLIENT 客户端 Winlink Express 02 RADIO + MODEM 电台 + 调制 声卡 或 硬件 TNC 03 RMS GATEWAY RMS 网关 Radio Mes…」
- 正文：「C1 系统 SYSTEM」
- 小标题：Winlink
- 正文：「全球业余无线电邮件系统，通过 HF / VHF 把邮件经 RMS 网关接入互联网。 介质HF / VHF出口RMS 网关去向互联网 C2 网关 RADIO MESSAGE SERVER」
- 小标题：RMS 网关
- 正文：「Radio Message Server，接收无线电信号并转发邮件的网关台站。 接收无线电信号转发邮件网关台站」
- 注记：「链路条把要点 2 的「客户端 / 声卡（或 TNC）」与概念 1、2 的「RMS 网关 / 互联网」按投递方向排成四段；箭头只表示方向，不表示每种接入都必经同一组节点（Packet / Telnet 走本地 RMS）。原文整句仍是唯一事实。」

**02 调制方式 / MODEM RACK** · 2 条概念 · 6 种调制 · 3 组
- 正文（导语）：「C3 软件调制 SOUNDCARD MODEM」
- 小标题：声卡调制
- 正文（导语）：「VARA / ARDOP 等软件调制解调，把数据编码成音频经电台收发。 VARA / ARDOP编码成音频经电台收发 C4 硬件调制 HARDWARE TNC」
- 小标题：PACTOR
- 正文（导语）：「硬件 TNC 调制解调协议，HF 邮件传输能力强，但需专用设备。 硬件 TNCHF 传输能力强需专用设备」
- 正文：「介质 / TRANSPORT按原文可辨」
- 条目行（3 条）：HF / VHF / UHF / 网络
- 注记：「ARDOP / PACTOR 1–3 原文未注明介质 · 留空不补；Packet 与 Telnet 同属一行，按原文接入方式拆开。」
- 卡片（3 张）：A 声卡调制 / SOUNDCARD / B 硬件 TNC / HARDWARE / C 本地接入 / LOCAL ACCESS
- 注记：「六行的方式 / 类型 / 说明逐字照录 core，顺序不变；A / B / C 三组只按「类型」列归组，组内保持原序。介质条只收原文明确写到的 HF、VHF / UHF 与 Telnet；ARDOP 与 PACTOR 1–3 未注明介质，留空不补。右侧摘词只从说明取词，不是参数…」

**03 可靠性与速率 / RELIABILITY** · 2 条概念 · ARQ / FEC · 原文照录
- 正文：「两条机制管的是同一件事：数据在坏信道上怎么到达。ARQ 靠收方发现错误、请求重发；FEC 靠发送端预加冗余、收端自行纠错。原文把两条放在相邻两条概念里，实际系统常把它们结合使用。」
- 正文：「C5 重传 ARQ & ADAPTIVE RATE」
- 小标题：ARQ 与自适应速率
- 正文：「ARQ（自动重传请求）把数据分块发送，收方校验出错即请求重发；自适应速率会随信道质量升降速率，故弱传播时仍能连通、好传播时提速。」
- 图示 / 图形：「ARQ 示意：数据分块发送，接收方校验出错即请求重发；自适应速率随信道质量升降，弱传播时仍能连通，好传播时提速。图只表示方向，不是实测误码或速率档位。」
- 正文：「自动重传请求分块发送校验出错重发随信道质量升降 C6 纠错 FORWARD ERROR CORRECTION」
- 小标题：FEC 前向纠错
- 正文：「发送端加入冗余，收端可自行纠错而无需重传，适合单向广播；实际系统常把 ARQ 与 FEC 结合使用。」
- 图示 / 图形：「FEC 示意：发送端加入冗余，收端自行纠错而无需重传，适合单向广播；实际系统常与 ARQ 结合。图只表示纠错方向，不是协议帧或实测。」
- 正文：「加入冗余自行纠错无需重传适合单向广播常与 ARQ 结合」
- 注记：「两张图只表示「校验出错 → 重发」与「加冗余 → 纠错」的方向：红块是校验失败的示意，不是实测误码；双向尺只表示弱传播降速、好传播提速，不写 kbps、档位或阈值；FEC 的「常与 ARQ 结合」来自原文。」

**04 应急用法与要点 / FIELD NOTES** · 4 条 · 原文顺序
- 注记：「01 动机 WHEN THE NET IS DOWN」
- 正文（导语）：「灾害时手机与互联网中断，可用 Winlink 通过 HF 远程收发邮件报平安。 灾害断网HF 远程报平安」
- 注记：「02 装备 WHAT IT TAKES」
- 正文：「Winlink 需要「电台 + 电脑声卡（或 TNC）+ Winlink Express 客户端」。 电台声卡 / TNCWinlink Express」
- 注记：「03 选频 FIND A GATEWAY」
- 正文：「先找到能通联的 RMS 网关频率与时间表，再尝试连接。 RMS 网关频率时间表」
- 注记：「04 演练 BE READY」
- 正文：「配合 EmComm 演练，提前注册 Winlink 账户并熟悉客户端。 EmComm 演练注册账户熟悉客户端」
- 注记：「四条按 core 源顺序；第 1 条是灾害场景（金色主条），02–04 是装备 / 选频 / 演练三个操作域，不表示先后步骤。页面不含网关清单、频点、时间表或账户数据。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_winlink`（[pg_winlink.js](../modern/s9/src/pages/pg_winlink.js)）；对应重设计文档 [`s9-winlink-page-redesign.md`](../modern/s9-winlink-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「三张同构列表卡」改成一座Winlink 邮件中继台（MAIL RELAY CONSOLE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：三组常量恒非空（winlink_data_populated 断言：概念 ≥ 3 / 调制 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/winlink` 条目为 `custom: true`，页面文件 [`press/pages/winlink.js`](press/pages/winlink.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
