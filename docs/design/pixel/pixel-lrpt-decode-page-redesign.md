# PIXEL PRESS · LRPT 解码器页面设计（`/lrpt-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/lrpt-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/lrpt-decode.js`](press/pages/lrpt-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/lrpt-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/lrpt-decode` |
| 注册表标题 | LRPT 解码器 |
| 页头标题 | LRPT 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_lrpt_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/lrpt_decoder/{lrpt_decoder_page,lrpt_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · public/decode-worker.js + public/lrpt-worker/* · crates/lrpt-worker/src/lib.rs · data/i18n/{zh,en,es}/tools.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用 |
| 空态策略 | 未选文件时不预置录音或图像；读取 / 解码失败显示错误并保留上传区；不补示例帧 |
| 页面实现 | [`press/pages/lrpt-decode.js`](press/pages/lrpt-decode.js) · [`../modern/s9/src/pages/pg_lrpt_decode.js`](../modern/s9/src/pages/pg_lrpt_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发起业务请求；音频字节只在主线程读入后转移给 Worker，渲染成 PNG 后释放原始 RGB 缓冲。128 MiB 上限、300 s 超时、144 kHz 采样率下限、双声道要求、四段链路与实验性说明逐字照录 tools.json、decode_session.rs 与 lrpt-worker。约束条、轨道监视器、解码链、状态快照与错误表是设计板呈现派生；示例帧、文件名、尺寸、体积与已用时都标「示意样本 · 非业务读数」。页尾自测 / 相关主题未登记，块不出现；LrptDecoderPage 未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 128 MiB · 2 声道 · ≥ 144 kHz） / 读取 / 解码 / 取消 / 已用时 / 解码链：解调 → Viterbi → RS → JPEG → RGB / 结果：width / height / rgb → PNG / 错误回执（过大 / 超时 / 采样率 / 声道 / 图像不完整 / Worker） / 实验性说明（QPSK / OQPSK / 硬判决） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/lrpt_decoder/{lrpt_decoder_page,lrpt_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · public/decode-worker.js + public/lrpt-worker/* · crates/lrpt-worker/src/lib.rs · data/i18n/{zh,en,es}/tools.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用 |
| 空态策略 | 未选文件时不预置录音或图像；读取 / 解码失败显示错误并保留上传区；不补示例帧 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / LRPT DOWNLINK |
| 主张（h1） | LRPT 解码器 |
| 副题 | 上传气象卫星过境录音（288 kHz 立体声 I/Q），离线解码出三通道图像 |
| 导语 / 边界说明 | READ PATH 选录音 → 本地读取 → Worker 解码 → 取走 PNG 音频不出浏览器 READ PATH 轨道、I/Q 波形与通道灯只表示「输入 → 解码 → 三通道图像」的流程，不表示真实过境、频率或信号强度。 |
| 标签行 | LOCAL · 本机 / SIG · LAB / WAV · 立体声 I/Q |
| 页头操作 | 数字模式知识 |
| 页头读数 | 1 个上传口· 3 通道· 4 段链路· 128 MB 上限 |
| 页头右栏仪器 | 注记：「0 外传 · 0 落盘」；注记：「轨道、I/Q 波形与通道灯只表示「输入 → 解码 → 三通道图像」的流程，不表示真实过境、频率或信号强度。」 |

本页由 4 个结构块组成，主要面板：01 任务简报 / BRIEF、02 输入 / INTAKE、03 成像 / IMAGE、04 解码链 / PIPELINE、05 实验告示 / LAB NOTE。

**01 任务简报 / BRIEF** · 原文 1 段 · 4 条硬约束
- 条目行（4 条）：符号率 / 输入 / 采样率 / 上限
- 正文：「上传一段 Meteor-M 系列的 LRPT 过境录音（72k 符号/s）。录音需是立体声 I/Q WAV（左声道 I、右声道 Q），采样率不低于 144 kHz —— SDR# 等软件直接录下的基带即可。 tools.upload-an-lrpt-recording」
- 注记：「读取前先检查体积，Worker 里再检查 WAV / 采样率 / 声道；不合格直接给出原因，不进入解码。」

**并排面板（第 2 组）**

**02 输入 / INTAKE** · 1 个 WAV · 只读本机
- 正文：「meteor-m2_pass_示意.wav WAV · 2 CH · 288 kHz · 示意 36.8 MB 已解码」
- 注记：「成品在右侧「成像」。要换一段，点成像台底部的「解码其他文件」重置，输入区会回到上传口。」
- 条目行（5 条）：WAV / 2 · I / Q / ≥ 144 kHz / 128 MB 等 5 项
- 正文：「会话 / SESSION DONE」
- 条目行（4 条）：01 / 02 / 03 / 04
- 注记：「读取与解码都已完成；导出是浏览器下载动作。」
- 正文：「LOCAL ONLY 音频字节只在本机读取与解码，不上传。」
- 注记：「上传口只取第一个文件；读取完成后的 ArrayBuffer 直接转移给 Worker，主线程不留副本。结果出来后输入区不显示上传口。」

**03 成像 / IMAGE** · RGB → PNG · 示意帧
- 正文：「FRAME · 示意 RGB → RGB」
- 像素化 SVG 图形：「LRPT 解码示意图：云带、海岸与气旋的彩色合成帧（示意样本）」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「METEOR LRPT · 3 CH 1180 × 780（示意）」
- 条目行（3 条）：meteor-m2_pass_示意.wav / 示意 1180 × 780 / PNG
- 操作：下载 PNG / 解码其他文件
- 注记：「三通道在 Worker 内合成为 RGB；页面只收到 width / height / rgb。图像按返回尺寸显示，不拉伸、不裁切；示例为一张完整帧。」
- 注记：「下载是浏览器对 PNG data URL 的下载动作；图像只在内存里生成，不写本地存储。示例帧、文件名、尺寸与体积都是设计板示意样本。」

**04 解码链 / PIPELINE** · 4 段 + 输出 · 一次 Worker 调用
- 条目行（5 条）：解调 / Viterbi / RS / JPEG 等 5 项
- 注记：「整条链路在 Web Worker 里一次算完；协议没有中间进度，页面只显示「已用时」，不画百分比。」

**05 实验告示 / LAB NOTE** · QPSK 已验证 · OQPSK 仅合成 · 硬判决
- 标签：QPSK · 真实基带 187.5 kHz / OQPSK · 合成 288 kHz / 硬判决 · 尽力而为
- 正文：「实验性功能：Meteor-M2 的 QPSK 过境录音已在一段公开的真实基带（187.5 kHz）上验证出图（定时与载波环路跟踪、逐帧解相位模糊、跳过 RS 无法纠正的帧）；M2-3 / M2-4 的 OQPSK 目前只在 lrpt-encoder 合成的 288 kHz 信号…」
- 注记：「整段原文照录 tools.lrpt-experimental-note；三个标签只摘原文里的验证条件，不改写结论。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_lrpt_decode`（[pg_lrpt_decode.js](../modern/s9/src/pages/pg_lrpt_decode.js)）；对应重设计文档 [`s9-lrpt-decoder-page-redesign.md`](../modern/s9-lrpt-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「两段说明 + 一个大上传框 + 一张结果卡」改成一座过境下行台（DOWNLINK DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置录音或图像；读取 / 解码失败显示错误并保留上传区；不补示例帧

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/lrpt-decode` 条目为 `custom: true`，页面文件 [`press/pages/lrpt-decode.js`](press/pages/lrpt-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
