# PIXEL PRESS · Packet Radio 分组无线电页面设计（`/packet`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/packet` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/packet.js`](press/pages/packet.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/packet` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/packet` |
| 注册表标题 | Packet 分组无线电 |
| 页头标题 | Packet Radio 分组无线电 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_packet`（key `modes`） |
| 数据来源 | ham_web_core::packet::{PACKET_CONCEPTS, PACKET_APPS, PACKET_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（packet_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/packet.js`](press/pages/packet.js) · [`../modern/s9/src/pages/pg_packet.js`](../modern/s9/src/pages/pg_packet.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、应用与要点逐字照录 core。协议栈分组、帧字段带、台站链、速率档、AFSK / 直接 FSK 示意与应用图标都是呈现派生，原文整句仍在各卡与各行里；三组常量全部上页，没有未渲染的 packet 常量。页尾自测 / 相关主题由路由外壳追加。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 9 条核心概念（名称 + 说明） / 3 条典型应用（名称 + 说明） / 4 条操作要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::packet::{PACKET_CONCEPTS, PACKET_APPS, PACKET_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（packet_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / PACKET RADIO |
| 主张（h1） | Packet Radio 分组无线电 |
| 副题 | AX.25 · TNC · Winlink 邮件网关 |
| 导语 / 边界说明 | 只做分组无线电的三层速查：协议、台站与速率，共 9 条概念、3 种典型应用与 4 条操作要点；不展开报文编码、SSID 规划、TNC 参数或 Winlink 网关架设。页尾「自测 3 题」与「相关主题」由路由外壳追加。 9 概念 · 3 应用 · 4 要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「帧预览 / FRAME PREVIEWAX.25 · 7 FIELD」；图示 / 图形：「AX.25 帧字段顺序：0x7E 标志、地址（呼号 + SSID，含扩展位）、控制、PID、信息、CRC-16 校验、0x7E 标志。」；注记：「0x7E 定界 · NRZI · 比特填充 · CRC-16」 |

本页由 5 个结构块组成，主要面板：协议栈 / PROTOCOL STACK、台站链 / STATION CHAIN、速率台 / RATE DECK、应用载荷 / PAYLOADS、操作纪律 / OPERATING NOTES。

**协议栈 / PROTOCOL STACK** · 核心概念 01–03 · Packet → AX.25 → 帧
- 条目行（2 条）：Packet / AX.25
- 小标题：AX.25 帧
- 正文：「帧结构 AX.25 FRAME 7 FIELD」
- 条目行（7 条）：标志 / 地址 / 控制 / PID 等 7 项
- 正文：「以 0x7E 标志定界，含地址字段（呼号 + SSID，含扩展位）、控制与 PID 字段、信息字段及 CRC-16 校验；链路用 NRZI 编码与比特填充。」
- 注记：「NRZI 编码 · 比特填充 · 0x7E 首尾定界」
- 注记：「协议栈把 01–03 按「数据包 → 链路协议 → 帧结构」顺序展开；帧字段只把 AX.25 帧原文里的字段名按序摊开，等宽排版不代表实际字节长度。三条原文整句仍是唯一事实。」

**台站链 / STATION CHAIN** · 核心概念 04–06 · 主机 → TNC → 空中
- 正文：「04 串行封装 HOST ↔ TNC」
- 小标题：KISS
- 正文：「Keep It Simple Stupid，TNC 与主机间的串行封装：0xC0 定界、0xDB 转义，使软件可替代硬件 TNC。 0xC0 定界0xDB 转义 主机 ⇄ TNC 05 终端节点控制器 DATA ↔ AUDIO」
- 小标题：TNC
- 正文：「终端节点控制器，在数据流与电台音频之间相互转换。 数据流电台音频 数据流 ⇄ 电台音频 06 数字中继 CALLSIGN PATH」
- 小标题：Digipeater
- 正文：「数字中继，按呼号路径逐跳转发分组。 呼号路径逐跳转发 按呼号路径 · 逐跳转发」
- 注记：「KISS 是主机与 TNC 之间的串行封装，TNC 在数据流与电台音频之间转换，数字中继按呼号路径逐跳转发分组。箭头只表示接口关系，不代表实际拓扑，也不表示每个分组都必须经过数字中继。」

**速率台 / RATE DECK** · 核心概念 07–09 · 300 / 1200 / 9600 baud
- 小标题：速率
- 正文（导语）：「VHF/UHF 常用 1200 / 9600 baud，HF 常用 300 baud。 1200 / 9600 baudHF 300 baud」
- 条目行（3 条）：HF 300 baud 常用档 / VHF / UHF 1200 baud Bell 202 / VHF / UHF 9600 baud G3RUH
- 注记：「档位示意 · 非线性轴 · 不是同一把等距刻度」
- 小标题：Bell 202
- 正文：「1200 baud AFSK」
- 图示 / 图形：「Bell 202 位帧：1 个起始位 + 8 个数据位 + 1 个停止位。」
- 正文：「VHF 主流：AFSK，mark 1200 Hz、space 2200 Hz，1200 baud、1 个起始位 + 8 数据位 + 1 个停止位。 mark 1200 Hzspace 2200 Hz1 起始 + 8 数据 + 1 停止」
- 小标题：G3RUH
- 正文：「9600 baud 直接 FSK 直接 FSK 调制（不经音频 AFSK），需电台有平坦的 9600 接口与足够带宽，不能用普通话音麦克风口。 直接 FSK平坦 9600 接口足够带宽非话音麦克风口」
- 注记：「300 / 1200 / 9600 baud 三档取自「速率」原文；AFSK 双音、1+8+1 位帧与直接 FSK 方波只是调制形态示意，不表示实测频谱、电平或带宽。」

**应用载荷 / PAYLOADS** · 典型应用 · 3 条 · 原文顺序
- 卡片（3 张）：APRS / Packet BBS / Winlink
- 注记：「三张载荷卡按 core 原文顺序排列；位置 / 公告板 / 邮件三种图标只表示应用形态，不是报文格式、设备界面或服务入口。」

**操作纪律 / OPERATING NOTES** · 操作要点 · 4 条 · 原文顺序
- 条目行（4 条）：现代 TNC 可用声卡 + 软件（如 Direwolf）替代专用硬件。 / Winlink 用 Winlink Express 接入，支持 Pactor / ARDOP / VARA 等协议。 / HF Packet 速度慢但覆盖远，适合长距离与应急场景。 / 收发前确认频率占用情况，分组信号勿占用话音通联频率。
- 注记：「四条要点逐字照录 core，顺序不变；操作域与右侧关键词只从条文摘取，用于扫读，不新增设备或协议事实。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_packet`（[pg_packet.js](../modern/s9/src/pages/pg_packet.js)）；对应重设计文档 [`s9-packet-page-redesign.md`](../modern/s9-packet-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「三张同构列表」改成一座分组装配台（PACKET BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（packet_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/packet` 条目为 `custom: true`，页面文件 [`press/pages/packet.js`](press/pages/packet.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
