# PIXEL PRESS · Olivia 解码器页面设计（`/olivia-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/olivia-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/olivia-decode.js`](press/pages/olivia-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/olivia-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/olivia-decode` |
| 注册表标题 | Olivia 解码器 |
| 页头标题 | Olivia 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_olivia_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/olivia_decoder/{olivia_decoder_page,olivia_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/olivia/src/lib.rs（SUBMODES / BAUD / BLOCK_SYMBOLS / BLOCK_THRESHOLD）· public/decode-worker.js + public/olivia-worker/* · data/i18n/{zh,en,es}/tools.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；解不出有效块时回 no-signal，不显示空文本 |
| 页面实现 | [`press/pages/olivia-decode.js`](press/pages/olivia-decode.js) · [`../modern/s9/src/pages/pg_olivia_decode.js`](../modern/s9/src/pages/pg_olivia_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。子模式参数取自 crates/olivia 的 SUBMODES，31.25 波特、64 符号 / 块与门限 24 是编译期常量；Worker 只返回 text，音梳 / 块条、字符数 / 行数、文本速率、解码链与失败分类都是设计板呈现派生，不改写结果。示例文件名与示例文本是设计板示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 8 MiB） / 4 个子模式（32/1000@1500 默认 / 16/500@1000 / 8/250@750 / 4/125@750） / 读取 / 解码 / 取消 / 已用时 / text（7 位 ASCII 文本，唯一结果字段） / 错误回执（过大 / 超时 / 通用失败 / no-signal / olivia-params） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/olivia_decoder/{olivia_decoder_page,olivia_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/olivia/src/lib.rs（SUBMODES / BAUD / BLOCK_SYMBOLS / BLOCK_THRESHOLD）· public/decode-worker.js + public/olivia-worker/* · data/i18n/{zh,en,es}/tools.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；解不出有效块时回 no-signal，不显示空文本 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · MFSK · WALSH–HADAMARD |
| 主张（h1） | Olivia 解码器 |
| 副题 | 上传 Olivia 录音（WAV），在浏览器里离线解码出文本 |
| 导语 / 边界说明 | SCOPE 31.25 波特 带宽 = 音调数 × 31.25 Hz 64 符号 / 块 解码在本机 Web Worker SCOPE 音梳只表示音调数量与间隔，不是实测频谱；中心频率是各子模式的惯例值。参数取自 SUBMODES 与 31.25 波特常量。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 数字模式知识 |
| 页头读数 | 4·个子模式·1 个上传口·8 MiB 上限 |
| 页头右栏仪器 | 注记：「DEFAULT / 32/1000@1500」；正文：「音梳 / TONE COMB 32/1000 1000 1500 2000 Hz」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「一块 / BLOCK 64 符号 · 2.048 s」；注记：「5 字符 / 块 31.25 波特」；条目行（4 条）：4 / 32 / 1000 Hz / 0；注记：「音梳只表示音调数量与间隔，不是实测频谱；中心频率是各子模式的惯例值。参数取自 SUBMODES 与 31.25 波特常量。」 |

本页由 4 个结构块组成，主要面板：01 子模式台 / SUBMODE、02 解码口 / INTAKE、03 结果 / TEXT、04 解码链 / SIGNAL PATH。

**01 子模式台 / SUBMODE** · 4 档 · 必须与录音一致
- 正文：「子模式（音调数/带宽） 32/1000 必须与录音所用的子模式一致；不确定时从 32/1000 试起。」
- 注记：「带宽 / BANDWIDTH」
- 正文：「音调数 × 31.25 Hz 中心频率取各子模式的惯例值；本页不改中心频率，也不做自动搜索。」
- 标签：one-of-four / Worker 参数 mode / 不改写结果
- 正文：「32/1000 @1500」
- 标签：默认
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「音调32 带宽1000 Hz 中心1500 Hz 每块5 字符 文本速率2.4 字/s 16/500 @1000」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「音调16 带宽500 Hz 中心1000 Hz 每块4 字符 文本速率2.0 字/s 8/250 @750」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「音调8 带宽250 Hz 中心750 Hz 每块3 字符 文本速率1.5 字/s 4/125 @750 音调4 带宽125 Hz 中心750 Hz 每块2 字符 文本速率1.0 字/s」
- 注记：「四档逐字取自 ham_web_olivia::SUBMODES；默认 32/1000@1500。字符 / 块 = log2(音调数)，文本速率 = 字符 / 块 ÷ 2.048 s，是推算读法，不是解码读数。」

**02 解码口 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择一段 Olivia 录音」
- 注记：「点击选择或拖拽 WAV 文件到此处」
- 标签：WAV / ≤ 8 MiB / 本机解码
- 正文：「上传一段 Olivia 录音（MFSK + Walsh-Hadamard 弱信号模式，31.25 波特）。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 条目行（2 条）：读取 / READ / 整段音频读入内存后交给 Worker；超过 8 MiB 不进入解码，错误条留在同一块面板里。
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作控件；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。错误态保留拖放区，取消后回到空闲。」

**03 结果 / TEXT** · 成功态 · 文本是唯一结果字段
- 注记：「输入文件 / INPUT」
- 正文：「olivia-32.wav 解出 97 字符4 行 · 32/1000 · 7 位 ASCII」
- 操作：解码其他文件
- 条目行（5 条）：TEXT / 7-BIT ASCII 4 行 · 97 字符 / 01 CQ CQ DE BG1AAA BG1AAA K / 02 BG1AAA DE JA1XYZ UR 599 599 BK / 03 RST 599 599 QTH BEIJING 等 5 项
- 注记：「文件名与正文来自本次解码；字符数 / 行数由正文数出，是推算读数。示例文本与文件名是设计板示意样本，不是产品预置数据；本页不提供复制 / 导出 / 分享。」

**04 解码链 / SIGNAL PATH** · WAV → 音调判决 → WHT → 文本
- 卡片（5 张）：判音 / 逆格雷 / 解扰 / Walsh–Hadamard 等 5 项
- 注记：「WHT 门限 / THRESHOLD」
- 正文：「24 64 点变换的峰值低于 24 记为「存疑」；整块存疑就失锁重扫，不把噪声当字符。」
- 标签：BLOCK_THRESHOLD / 64 符号 / 块
- 正文：「失败排查 / WHY NOTHING 5 条」
- 条目行（5 条）：子模式不一致 / 没有前导且不足 3 块 / 音调带越过 Nyquist / 非标准组合 等 5 项
- 注记：「解码链、门限 24 与「无前导要连续 3 块」取自 crates/olivia 的模块文档与常量；页面不暴露这些参数，只解释为什么可能解不出文本。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_olivia_decode`（[pg_olivia_decode.js](../modern/s9/src/pages/pg_olivia_decode.js)）；对应重设计文档 [`s9-olivia-decode-page-redesign.md`](../modern/s9-olivia-decode-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「说明块 + 一张表单卡 + 一段 <pre>」改成一座弱信号音梳台（TONE-COMB DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置文本；读取 / 解码失败显示错误；解不出有效块时回 no-signal，不显示空文本

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/olivia-decode` 条目为 `custom: true`，页面文件 [`press/pages/olivia-decode.js`](press/pages/olivia-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
