# PIXEL PRESS · KISS TNC 页面设计（`/kiss-tnc`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/kiss-tnc` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/kiss-tnc.js`](press/pages/kiss-tnc.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/kiss-tnc` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/kiss-tnc` |
| 注册表标题 | KISS TNC |
| 页头标题 | KISS TNC |
| 分组 / 签名 | 工具与实时 / `read` |
| 现代风页面板 | `pg_kiss_tnc`（key `toolCalc`） |
| 数据来源 | navigator.serial（Web Serial）· ham_web_core::kiss::{KissDecoder, ax25_ui_frame, encode_frame, parse_ui_frame} · ham_web_core::aprs_position::{classify, StationBook} · crates/app/src/web_serial.rs · data/i18n/{zh,en,es}/tools.json |
| 可得状态 | 需要 Chromium 系桌面浏览器与真实 KISS TNC / Direwolf；无设备时只有离线帧预览与空态 |
| 空态策略 | 未连接且无帧：RX 空态；无位置报文：地图空态；呼号非法 / 信息过长：预览空态；浏览器无 Web Serial：连接不可用 |
| 页面实现 | [`press/pages/kiss-tnc.js`](press/pages/kiss-tnc.js) · [`../modern/s9/src/pages/pg_kiss_tnc.js`](../modern/s9/src/pages/pg_kiss_tnc.js) 的像素风重排 |

> 口径：页面不写 URL、不落盘、不发请求；串口是唯一 I/O，离开页面关闭端口。帧列表、台站簿与预览只在本页内存，断开后帧与台簿保留。收帧与位置分类由 core 的 KissDecoder / parse_ui_frame / StationBook 现算；本板帧、台站、计数与预览为示意样本，非本机读数。页尾自测 / 相关主题因路由未登记而不出现；站点页脚由外壳承担。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 串口连接状态（不支持 / 未连接 / 选择端口 / 已连接 / 丢失） / 6 档波特率（1200–115200） / 收到帧（最多 50，KISS 字节数 + 文本 + 完整 hex） / APRS 位置计数与台站簿（地图 + 列表） / AX.25 / KISS 发送预览与发送 | navigator.serial（Web Serial）· ham_web_core::kiss::{KissDecoder, ax25_ui_frame, encode_frame, parse_ui_frame} · ham_web_core::aprs_position::{classify, StationBook} · crates/app/src/web_serial.rs · data/i18n/{zh,en,es}/tools.json | 需要 Chromium 系桌面浏览器与真实 KISS TNC / Direwolf；无设备时只有离线帧预览与空态 |
| 空态策略 | 未连接且无帧：RX 空态；无位置报文：地图空态；呼号非法 / 信息过长：预览空态；浏览器无 Web Serial：连接不可用 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / KISS TNC |
| 主张（h1） | KISS TNC |
| 副题 | Web Serial 连接 TNC / Direwolf，收发 AX.25 帧 |
| 导语 / 边界说明 | 需要 Chromium 系桌面浏览器与支持 KISS 串口的 TNC（如 Direwolf 的 KISS 模式）。帧编解码在浏览器本地完成，收发数据只经串口。 WEB SERIAL · AX.25 UI · APRS |
| 标签行 | WEB SERIAL · 本地 / SIG · READ / 示意样本 · 非业务读数 |
| 页头读数 | 50 帧缓存 4 台站 7 位置帧 |
| 页头右栏仪器 | 正文：「LINK / 链路 WEB SERIAL 已连接 9600 baud 50 帧缓存 4 台站 7 位置帧 Packet 知识 →」；注记：「连接状态、帧与台站只在本页内存；离开页面会关闭串口。」 |

本页由 3 个结构块组成，主要面板：链路 / LINK、收信 / RX CONSOLE、发信 / TX COMPOSER、台站 / STATION PLOT。

**链路 / LINK** · 01 · Web Serial · 连接 TNC / Direwolf
- 注记：「INTERFACE / 接口」
- 正文：「Web Serial」
- 注记：「Chromium 桌面」
- 注记：「BAUD / 波特率」
- 正文：「9600」
- 注记：「1200–115200 · 连接锁定」
- 注记：「STATUS / 状态」
- 正文：「已连接」
- 注记：「端口已打开」
- 注记：「ACTION / 动作」
- 操作：断开
- 注记：「主动断开不报丢失」
- 注记：「接口、波特率、状态与动作四格同屏；连接按钮打开浏览器端口选择框，取消选择不报错。浏览器不支持 Web Serial 时只保留说明，不渲染连接按钮。」

**并排面板（第 2 组）**

**收信 / RX CONSOLE** · 02 · 最多 50 帧 · 最新在上
- 正文：「LISTENING 8 / 50 FRAME UI 已解析 RAW 原始载荷」
- 条目行（8 条）：010203 / BG1EEE>APRS:!9959.99N/07201.75W- / BG1DDD>APRS:`(_fn"Oj/ / BG1CCC>APRS:=/5L!!<*e7>7P[ 等 8 项
- 注记：「每行给出 KISS 字节数、UI / RAW 归类与完整字节；hex 不再只藏在悬停提示里。列表最多保留 50 帧，断开后保留；本轮为示意样本。」

**发信 / TX COMPOSER** · 03 · AX.25 UI · KISS 0xC0
- 条目行（3 条）：源呼号 / 目的呼号 / 信息
- 正文：「帧预览 / FRAME PREVIEW AX.25 22 B · KISS 25 B C0 00 82 A0 A4 A6 40 40 60 84 8E 62 82 82 82 6F 03 F0 3E 68 65 6C 6C 6F C0 FEND C0 · CMD 00 · AX…」
- 注记：「离线可预览；发送需要串口」
- 操作：发送
- 注记：「预览与发送共用同一份 KISS 字节；呼号非法或信息域超过 2032 字节时预览为空、发送不可用，原因就地显示，不再只把按钮置灰。」

**台站 / STATION PLOT** · 04 · APRS 未压缩位置 · 只解 ! = / @
- 条目行（4 条）：已解出位置 / 压缩位置 / Mic-E / 格式不合
- 像素化 SVG 图形：「APRS 台站位置地图：4 个台站，等距圆柱投影，示意样本」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「WORLD · 等距圆柱」
- 操作：+ / − / ⤢
- 注记：「拖动平移 · 滚轮 / 双指缩放 · 双击复位」
- 标签：STATION / 台站 / COORD / 坐标 / REPORTS
- 条目行（4 条）：BG1TTT / BG1BBB / BG1AAA-9 / BG1AAA-7
- 注记：「STATION BOOK · 4 站 最新在上」
- 注记：「只解未压缩位置。压缩位置与 Mic-E 没有解码器，只计数、不猜坐标；位置带模糊空格或数值越界的算「格式不合」。同一呼号的不同 SSID 按不同台站处理，每个台站只画最近一次位置。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_kiss_tnc`（[pg_kiss_tnc.js](../modern/s9/src/pages/pg_kiss_tnc.js)）；对应重设计文档 [`s9-kiss-tnc-page-redesign.md`](../modern/s9-kiss-tnc-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「五张同构卡」改成一座KISS 收发台（LINK DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未连接且无帧：RX 空态；无位置报文：地图空态；呼号非法 / 信息过长：预览空态；浏览器无 Web Serial：连接不可用

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/kiss-tnc` 条目为 `custom: true`，页面文件 [`press/pages/kiss-tnc.js`](press/pages/kiss-tnc.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
