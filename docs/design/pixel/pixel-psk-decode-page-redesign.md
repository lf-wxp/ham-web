# PIXEL PRESS · PSK31 解码器页面设计（`/psk-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/psk-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/psk-decode.js`](press/pages/psk-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/psk-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/psk-decode` |
| 注册表标题 | PSK31 解码 |
| 页头标题 | PSK31 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_psk_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/psk_decode.rs · crates/core/src/psk31.rs（BAUD / WORK_RATE / SYMBOL_LEN / VARICODE）· crates/wav/src/lib.rs（PCM 8/16/24/32 与 float 32/64；4–384 kHz）· crates/app/src/ui/{file_drop_zone,number_field}.rs · crates/core/src/related.rs · data/i18n/{zh,en,es}/{radio,tools}.json |
| 可得状态 | 本机文件 · 主线程解码 · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件不预置文本；读取失败 / WAV 解析失败 / 空文本都显示错误；不显示空结果 |
| 页面实现 | [`press/pages/psk-decode.js`](press/pages/psk-decode.js) · [`../modern/s9/src/pages/pg_psk_decode.js`](../modern/s9/src/pages/pg_psk_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传与解码都在本机，音频不出浏览器。相位星座、Varicode 条、载波范围尺、状态快照、纸带、解码链与回执分组是设计板呈现派生，载波输入与 decode_psk31 返回的 text 不改写。本页不走 Web Worker：没有读取 / 解码子阶段、取消、已用时、超时或模块故障回执；core 里的 decode_psk31_auto 未接线，页面不做自动频偏搜索。示例文件名、示例文本是设计板示意样本；1000 Hz 是页面默认值。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个数字输入：载波频率（默认 1000 Hz；min 200 / max 3000 / step 10） / 4 项固定协议：差分 BPSK / 31.25 Bd / Varicode / 8 kHz 内部采样 / 1 个 WAV 拖放口（单文件；无显式大小上限） / 主线程解码：无 Worker / 取消 / 超时 / 已用时 / text（解码器原文，保留换行） / 3 类错误回执（读取失败 / 不是 WAV / 未解出文本） / 页尾：自测 0 / 相关主题 3 / 溯源 0 | crates/app/src/pages/psk_decode.rs · crates/core/src/psk31.rs（BAUD / WORK_RATE / SYMBOL_LEN / VARICODE）· crates/wav/src/lib.rs（PCM 8/16/24/32 与 float 32/64；4–384 kHz）· crates/app/src/ui/{file_drop_zone,number_field}.rs · crates/core/src/related.rs · data/i18n/{zh,en,es}/{radio,tools}.json | 本机文件 · 主线程解码 · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件不预置文本；读取失败 / WAV 解析失败 / 空文本都显示错误；不显示空结果 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · BPSK PHASE DESK |
| 主张（h1） | PSK31 解码器 |
| 副题 | BPSK 31.25 波特 · Varicode · 纯本地解码 |
| 导语 / 边界说明 | 本页只做「填载波频率 → 选 WAV → 读取 → 解码 → 读文本」：差分 BPSK、31.25 波特、Varicode 与 8 kHz 工作采样都是解码器的固定协议，页面只有载波频率一个输入；没有播放、剪辑、下载、复制、历史或服务端上传。解码跑在页面主线程（不走 Web Worker），所以没有取消、超时或已用时；读取与解码共用一句「正在解码，请稍候…」。页尾只有外壳追加的 3 条相关主题。 相位星座只表示差分 BPSK 的两个相… |
| 标签行 | LOCAL · 本机 / MAIN · 主线程 / SIG · LAB |
| 页头操作 | 数字模式速查 |
| 页头读数 | 1 参数· 4 固定项· 4 状态· 3 回执 |
| 页头右栏仪器 | 正文：「BPSK 相位星座 / PHASE PLANE 31.25 Bd」；图示 / 图形：「差分 BPSK 相位星座示意：两个相位点相隔 180 度；位 1 保持相位，位 0 反转 180 度」；正文：「1保持相位 0反转 180° 差分判决：相邻符号点积 ≥ 0 记为 1。」；图示 / 图形：「Varicode 变长编码示例：C 等于 10101101，字符间至少两个 0，Q 等于 111011101」；条目行（4 条）：1000 Hz / 8 kHz / 256 采样 / 0；注记：「相位星座只表示差分 BPSK 的两个相位：位 1 保持、位 0 反转 180°；Varicode 例只画变长与「00」分隔，不是本页可编辑的编码表。」 |

本页由 4 个结构块组成，主要面板：01 调谐 / SETUP、02 收件口 / INTAKE、03 结果 / RESULT、04 回执 / RECEIPTS。

**01 调谐 / SETUP** · 1 个参数 · 4 项固定协议 · 默认 1000 Hz
- 正文：「载波频率（Hz） CARRIER · Hz · 可改」
- 注记：「产品原文：载波频率通常为 1000 Hz，若解不出文字可微调。」
- 图示 / 图形：「载波频率范围示意：可调 200 到 3000 Hz，步进 10 Hz，默认 1000 Hz」
- 注记：「输入框带 min 200 / max 3000 / step 10；超过 3000 会被夹到 3000，最小值不在输入时强制。页面只接受可解析为数字的值。」
- 注记：「本页按这个固定载波解调，不做自动频偏搜索（core 里有 decode_psk31_auto，但页面没有接线）。」
- 正文：「固定协议 FIXED · 4 项」
- 条目行（4 条）：调制DIFFERENTIAL / 波特BAUD / 编码00 SEPARATED / 内部采样WORK RATE · 256 采样/符号
- 注记：「这些不是本页参数：解码器按固定协议解调，本页只让用户改载波频率。」
- 条目行（3 条）：FIXED / 调制 / 波特 / 编码 / 采样
- 注记：「页面没有波特率、频偏、编码或采样率输入；唯一可改的是载波频率。」
- 注记：「唯一可改的是载波频率；其余四项来自 crates/core/src/psk31.rs 的固定常量。范围尺只表示可调区间，不是实测频谱。」

**02 收件口 / INTAKE** · 空闲 · 解码 · 错误
- 正文：「选择 PSK31 录音（WAV） 点击选择或拖拽音频文件到此处 WAV · 单文件 · 本机读取」
- 标签：WAV / PCM / FLOAT / 主线程解码 / 音频不上传
- 正文：「上传一段 PSK31 音频（短波下边带解调后的 WAV），即可在浏览器本地解调出文本。 载波频率通常为 1000 Hz，若解不出文字可微调。音频不会上传到服务器。」
- 注记：「产品接受 .wav / audio/wav / audio/x-wav / audio/*；没有播放、剪辑、录音或批量上传。页面没有显式大小上限，读取失败时把浏览器原文显示在错误态。」
- 注记：「WAV 解析支持 PCM 8 / 16 / 24 / 32 位与 IEEE float 32 / 64 位，采样率 4–384 kHz。」
- 正文：「WAV录音 → MAIN主线程 DSP → TEXT正文」
- 卡片（3 张）：空闲 / IDLE / 解码 / DECODING / 错误 / ERROR
- 注记：解码 / 错误是同一区域的静态快照。错误时保留载波值，可调整频率并在同一拖放区重新选录音；只有成功结果需要先点「重新选择」。见[组件整改](../modern/s9-component-audit.md) A01 / B13。

**03 结果 / RESULT** · 结果态 · 替换输入区
- 正文：「输入文件 / INPUTpsk31.wav 解码 / DECODE主线程 · 本机 结果」
- 操作：重新选择
- 正文：「TRANSCRIPT / 正文 保留换行 · 长行断行 （示例文本 · 非真实解码结果） CQ CQ DE BG1AAA BG1AAA PSE K」
- 条目行（3 条）：文件名 / 正文 / 空文本
- 条目行（6 条）：重采样 / I/Q 下变频 / FIR 低通 / 符号积分 等 6 项
- 注记：「旧页结果行只有「已解码 · 文件名」；本设计不新增载波快照（页面没有保存解码时的载波值）。示例文件名与示例文本只画版式，不是产品预置数据；没有复制 / 下载 / 分享按钮。」

**04 回执 / RECEIPTS** · 3 类 · 同一错误位
- 卡片（4 张）：读取失败 / 不是 WAV / 未解出文本 / 共同错误位 / ONE SLOT
- 注记：「三类回执共用同一个错误位：页面每次只显示当前的一条；本板并置全部文案。本页不走 Web Worker，所以没有模块加载失败、运行失败、超时或会话取消回执。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_psk_decode`（[pg_psk_decode.js](../modern/s9/src/pages/pg_psk_decode.js)）；对应重设计文档 [`s9-psk31-decoder-page-redesign.md`](../modern/s9-psk31-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一张参数 / 上传卡 + 一块 pre」改成一座相位解调台（BPSK PHASE DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件不预置文本；读取失败 / WAV 解析失败 / 空文本都显示错误；不显示空结果

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/psk-decode` 条目为 `custom: true`，页面文件 [`press/pages/psk-decode.js`](press/pages/psk-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
