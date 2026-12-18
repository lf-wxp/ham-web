# PIXEL PRESS · SSTV 解码器页面设计（`/sstv-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/sstv-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/sstv-decode.js`](press/pages/sstv-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/sstv-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/sstv-decode` |
| 注册表标题 | SSTV 解码器 |
| 页头标题 | SSTV 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_sstv_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/sstv_decoder/{sstv_decoder_page,sstv_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/sstv/src/{lib,modes,vis,decode}.rs · crates/sstv-worker/src/lib.rs · public/decode-worker.js + public/sstv-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用 |
| 空态策略 | 未选文件不预置图；读取 / 解码失败显示错误并保留说明与拖放区；取消回到空闲 |
| 页面实现 | [`press/pages/sstv-decode.js`](press/pages/sstv-decode.js) · [`../modern/s9/src/pages/pg_sstv_decode.js`](../modern/s9/src/pages/pg_sstv_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；音频只在本机 Worker 解码，结果 PNG 由主线程 canvas 生成。模式由 VIS 自动识别，页面没有模式选择；7 个 VIS / 分辨率 / 行时间取自 crates/sstv/src/modes.rs，2 / 5 的验证状态逐字来自拖放区提示，32 MiB 与 300 s 取自页面与会话。VIS 带、7 模式架、1× 帧、读数块、三态快照与回执分组是设计板呈现派生；示例文件名、尺寸、8000 Hz、38.3 s 与测试帧都是示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 7 个 VIS 模式（Robot 36/72、Martin M1/M2、Scottie S1/S2/DX） / 2 已验证（Martin M1 / Robot 36）+ 5 按规格实现 / 1 个 WAV 拖放口（≤ 32 MiB） / 读取 / 解码 / 取消 / 300 s 超时 / 结果：width / height / mode / rgba / source_sample_rate / duration_seconds → PNG / 错误回执（页面 3 / 解码 6 / 会话 4 + canvas 出图失败） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/sstv_decoder/{sstv_decoder_page,sstv_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/sstv/src/{lib,modes,vis,decode}.rs · crates/sstv-worker/src/lib.rs · public/decode-worker.js + public/sstv-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用 |
| 空态策略 | 未选文件不预置图；读取 / 解码失败显示错误并保留说明与拖放区；取消回到空闲 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / SSTV DECODE · SLOW-SCAN TELEVISION |
| 主张（h1） | SSTV 解码器 |
| 副题 | 音频 FM 解调 + VIS 识别 · 后台线程离线处理 |
| 导语 / 边界说明 | 本页只做「选 WAV → 读取 → 本机解码 → 读帧 / 下载 PNG」：没有播放、剪辑、录音、批量上传、历史或服务端解码，结果只来自所选录音。模式由 VIS 自动识别，页面不提供模式选择；模式 / 频点速查归 SSTV 速查，相邻解码器见 WEFAX、APT。页尾没有自测、相关主题或溯源行（路由未登记）。 监视器只画测试帧、扫描头与行号，不是解码结果；示例帧不入产品。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | SSTV 速查 |
| 页头读数 | 7 种模式· 7 个 VIS· 1 个上传口· 32 MiB |
| 页头右栏仪器 | 正文：「显影监视器 / FRAME SCAN / LINE」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「LINE 072 / 240 TEST / SAMPLE」；条目行（4 条）：VIS 08–76 / 7 / 1200 → 2300 Hz / 32 MiB；注记：「本机解码 WORKER · 音频不上传」；注记：「监视器只画测试帧、扫描头与行号，不是解码结果；示例帧不入产品。」 |

本页由 4 个结构块组成，主要面板：01 收件口 / INTAKE、02 结果 / FRAME、03 模式表 / VIS RACK、04 回执 / RECEIPTS。

**01 收件口 / INTAKE** · 1 个拖放区 · 32 MiB · 读取 / 解码 / 错误
- 正文：「选择 SSTV 录音（WAV） 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 32 MiB」
- 标签：WAV / ≤ 32 MiB / 本机解码 / 音频不上传
- 卡片（4 张）：录音口径 / RECORDING / 信号 上传一段 SSTV 慢扫描电视音频（WAV），即可在浏览器本地解调并重建图像，支持 Martin / Scottie / Robot 系列模式。 / 验证 已用真实录音验证 Martin M1、Robot 36 / 边界 解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。
- 注记：「读取与解码都显示已用时和取消；取消回到空闲。不提供播放、剪辑、录音或批量上传。」
- 注记：「三行把说明卡与拖放区提示按「信号 / 验证 / 边界」拆开，措辞未改；产品只接受 WAV。」
- 正文：「02 读取 / READING 正在读取文件… 0.0 s」
- 操作：取消
- 注记：「正在读取文件…；显示已用时与取消，拖放区隐藏。」
- 正文：「03 解码 / DECODING 正在后台解码，请稍候… 1.4 s」
- 操作：取消
- 注记：「正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。」
- 正文：「04 错误 / ERROR 文件过大（约 {} MB），上限 {} MB。请先降采样到 8–16 kHz 单声道，或只截取图像那一段。」
- 注记：「其余回执见 04；说明与拖放区随后回来。」
- 注记：「保留说明与拖放区并给出原因；可重新选择文件。」
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消；取消后回到空闲。」

**02 结果 / FRAME** · 结果态 · 替换输入区
- 正文：「输入文件 / INPUTrobot36_wikipedia_fr.wav 320 × 240 结果 · 示例样本」
- 读数（4 项）：Robot 36 / 08 / 320 × 240 / 8000 Hz · 38.3 s
- 像素化 SVG 图形：「SSTV 解码结果示意：320 × 240 的测试帧，按原始尺寸显示」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「1× · 320 × 240」
- 注记：「RGBA · 逐行重建 按 320 × 240 原始尺寸显示，不放大；窄屏按容器等比缩小。下载仍是 PNG。」
- 操作：下载 PNG / 解码其他文件
- 卡片（3 张）：08 / sstv.png / VIS 决定模式；页面只做「一段录音 → 一帧图」。PD120、彩色传真扩展与 LSB 反转都不在解码器里。
- 注记：「结果与三态在板上并置，产品每次只显示一种。文件名、尺寸、采样率、时长与模式来自 Worker；板内的 robot36_wikipedia_fr.wav、38.3 s、8000 Hz 与测试帧只是示意样本，不写入产品。」

**03 模式表 / VIS RACK** · 7 模式 · 7 个 VIS · 自动识别，不可选
- 正文：「VIS 识别带 VISION IDENTIFICATION」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「图像开始前的数字标识，接收端据此自动识别模式；页面没有模式选择器，也没有「手动指定模式」。」
- 读数（3 项）：2 / 5 / 7
- 卡片（6 张）：频率约定 / TONES / 同步头（每行起始的同步脉冲） / 黑电平 / 白电平 等 6 项
- 注记：「频率约定取自 crates/core 的 SSTV_TONES，只解释 VIS 与同步读法，不新增解码能力。」
- 卡片（4 张）：Robot / Martin / Scottie / 速查页的 8 种模式含 PD120（640 × 496）；解码器的 VIS 表没有 PD120，遇到会按「未检测到 VIS 头」处理。
- 注记：「模式名、VIS 码、分辨率与行时间取自 crates/sstv/src/modes.rs；帧时长取 core 的「约 N 秒」。2 / 5 的验证状态逐字来自拖放区提示：Martin M1、Robot 36 已用真实录音验证，其余按规格实现。」

**04 回执 / RECEIPTS** · 3 页面 · 6 解码 · 4 会话
- 卡片（4 张）：页面回执 / PAGE / 文件过大 / 解码超时 / 解码失败
- 卡片（7 张）：解码器回执 / DECODER / 不是 WAV / 格式不支持 / 数据不完整 等 7 项
- 卡片（5 张）：会话级 / SESSION / 读取 / 发送失败 / Worker 未创建 / Worker 加载失败 等 5 项
- 标签：Web Worker / 音频不上传 / 32 MiB 上限 / 300 s 超时
- 注记：「回执是设计板并置的参考，产品每次只显示当前错误的一条。页面回执逐字来自 tools.json；解码回执由 ham_web_sstv::Error::code() 映射；会话回执来自 DecodeSession 与 radio.json。文件过大在读取前拦截，其余共用同一个错误位…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_sstv_decode`（[pg_sstv_decode.js](../modern/s9/src/pages/pg_sstv_decode.js)）；对应重设计文档 [`s9-sstv-decoder-page-redesign.md`](../modern/s9-sstv-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一个拖放区 + 一张被放大的图」改成一座慢扫描显影台（SCAN DEVELOP）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件不预置图；读取 / 解码失败显示错误并保留说明与拖放区；取消回到空闲

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/sstv-decode` 条目为 `custom: true`，页面文件 [`press/pages/sstv-decode.js`](press/pages/sstv-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
