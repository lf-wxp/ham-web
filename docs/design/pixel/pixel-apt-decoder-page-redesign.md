# PIXEL PRESS · NOAA APT 解码器页面设计（`/apt-decoder`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/apt-decoder` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/apt-decoder.js`](press/pages/apt-decoder.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/apt-decoder` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/apt-decoder` |
| 注册表标题 | APT 云图解码 |
| 页头标题 | NOAA APT 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_apt_decoder`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/apt_decoder/{apt_decoder_page,apt_result_view,channel_view,apt_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/apt/src/{lib,demod,sync,image}.rs · crates/apt-worker/src/lib.rs · public/decode-worker.js + public/apt-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用；页尾自测读本地题库 |
| 空态策略 | 未选文件不预置图；读取 / 解码失败显示错误并保留拖放区；出图失败走错误态并保留拖放区；显示分支不产生空图 |
| 页面实现 | [`press/pages/apt-decoder.js`](press/pages/apt-decoder.js) · [`../modern/s9/src/pages/pg_apt_decoder.js`](../modern/s9/src/pages/pg_apt_decoder.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。2400 Hz / 4160 字每秒 / 2 行每秒 / 909 px / sync A 1040 Hz 与 96 MiB 上限逐字照录 crates/apt 与页面常量；Worker 返回的像素与元信息不改写。接收口径卡、双通道扫描带、录前核对、通道语义、合成口径、九格读数与状态快照是设计板呈现派生；示例文件名、909 × 640、640 行、20800 Hz 与 320.0 s 都是示意样本，不是产品预置数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；AptDecoderPage 未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 96 MiB · 单文件） / 读取 / 解码 / 取消 / 已用时 / 0 个用户参数：2400 Hz 副载波 / 4160 字每秒 / 2 行每秒 / 909 px 每通道 / 结果：width / height / lines / source_sample_rate / duration_seconds / channel_a / channel_b / false_color / 显示：灰度 A/B 两张 PNG + 假彩色一张 PNG；逐通道下载 / 错误回执（页面 3 / 解码 5 / 会话 4 + canvas 出图失败） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 溯源 0 行（未挂载） | crates/app/src/pages/apt_decoder/{apt_decoder_page,apt_result_view,channel_view,apt_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/apt/src/{lib,demod,sync,image}.rs · crates/apt-worker/src/lib.rs · public/decode-worker.js + public/apt-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json · topic_quiz::TOPIC_TOPS · related::RELATED | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用；页尾自测读本地题库 |
| 空态策略 | 未选文件不预置图；读取 / 解码失败显示错误并保留拖放区；出图失败走错误态并保留拖放区；显示分支不产生空图 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / APT DECODE · NOAA WEATHER SAT |
| 主张（h1） | NOAA APT 解码器 |
| 副题 | 音频 AM 解调 + 图像重建 · 后台线程离线处理 |
| 导语 / 边界说明 | 本页只做「选 WAV → 读取 → 解码 → 看双通道 / 假彩色」：没有播放、剪辑、过境预报、历史或服务端上传；结果只来自所选录音。接收条件与卫星速查归 气象卫星接收，过境时间归 过境预报；相邻页面见 SSTV 慢扫描电视、SDR，页尾自测 / 相关主题与溯源行照实登记。 扫描带只画 137 MHz 下行、2400 Hz 副载波与两条 909 px 扫描行的形态，不是解码结果，也不预测过境；10–15 分钟取自页面原句。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 接收速查 |
| 页头读数 | 1 个 WAV· 2 通道· 909 px / 行· 2 行 / s |
| 页头右栏仪器 | 正文：「接收口径 / RX APT · 137 MHz」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；条目行（4 条）：2400 Hz / 2 行 / s / 2 × 909 px / 96 MiB；注记：「音频不上传 WORKER · 本机」；注记：「扫描带只画 137 MHz 下行、2400 Hz 副载波与两条 909 px 扫描行的形态，不是解码结果，也不预测过境；10–15 分钟取自页面原句。」 |

本页由 4 个结构块组成，主要面板：01 接收台 / RECEIVE、02 收件口 / INTAKE、03 结果 / RESULT、04 回执 / RECEIPTS。

**01 接收台 / RECEIVE** · 4 项口径 · 3 步核对 · 0 个用户参数
- 卡片（4 张）：信号 / 解码 / 时机 / 本机
- 卡片（5 张）：录前核对 / BEFORE PASS / 频率 / 时机 / 录音 等 5 项
- 注记：「信号、解码、时机与本机四段全部来自页面说明的原文，只按分句拆开；2400 Hz / 2 行 / s / 909 px 取自 ham_web_apt 常量，96 MiB 是页面 MAX_BYTES。本页没有参数选择，也不自动识别录音。」

**02 收件口 / INTAKE** · 1 个拖放区 · 读取 / 解码 / 错误
- 正文：「选择 APT 录音（WAV） 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 96 MiB」
- 标签：WAV / ≤ 96 MiB / 本机解码 / 音频不上传
- 条目行（4 条）：录音口径 / RECORDING / 推荐 RTL-SDR + SDR# / rtl_fm 录制，11025 / 20800 Hz 单声道 WAV / 上限 单文件 ≤ 96 MiB；超过在读取前拦截，不上传、不解码。 / 本机 解码在 Web Worker 后台线程完成，不阻塞页面；音频不会上传到服务器。
- 注记：「产品只接受 .wav / audio/wav / audio/x-wav / audio/* 单文件；没有播放、剪辑、录音、批量上传或第二个入口。」
- 正文：「02 读取 / READING 正在读取文件… 0.0 s noaa19-apt-137100.wav」
- 操作：取消
- 注记：「正在读取文件…；显示已用时与取消，拖放区隐藏。」
- 正文：「03 解码 / DECODING 正在后台解码，请稍候… 1.4 s noaa19-apt-137100.wav」
- 操作：取消
- 注记：「正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。」
- 正文：「04 错误 / ERROR 文件过大（约 {} MB），上限 {} MB。解码需要把整段音频载入内存，建议先降采样到 8–16 kHz 单声道，或只截取过境那一段。」
- 注记：「其余回执见 04；拖放区随后回来，重新选择文件即可。」
- 注记：「保留拖放区并给出原因；可重新选择文件。」
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消；取消后回到空闲。」

**03 结果 / RESULT** · 结果态 · 替换输入区 · 2 通道 + 假彩色
- 正文：「输入文件 / INPUTnoaa19-apt-137100.wav 909 × 640640 行20800 Hz320.0 s 结果 · 示例样本」
- 条目行（3 条）：灰度（A / B） GRAY / 假彩色（IR 增强） FALSE COLOUR / 两个分支只换显示，不重新解码
- 正文：「A 灰度（A / B）/ GRAY 默认显示 两通道同一高度 · 各自下载」
- 卡片（2 张）：通道 A VIS · 可见光 909 × 640 · 640 行 / 通道 B IR · 红外 909 × 640 · 640 行
- 正文：「B 假彩色（IR 增强）/ FALSE COLOUR 结果分支 · 只显示一种 一张合成图 · 不重新解码」
- 像素化 SVG 图形：「假彩色解码图像示例：红 = 通道 A，绿 / 蓝 = 通道 B」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「909 × 640 · 640 行」
- 操作：下载 PNG
- 正文：「合成口径 / SYNTHESIS 红 = 通道 A、绿 = 通道 B、蓝 = 通道 B（apt/src/image.rs::false_color）。云在双通道都亮，偏白；海面在双通道都暗，偏黑。」
- 条目行（3 条）：云 / 海面 / 陆表 / 植被
- 注记：「页面标签只有「假彩色（IR 增强）」；三色公式与明暗读法取自解码器实现，不新增产品参数。下载文件名 apt-false-color.png。」
- 正文：「读数 / READOUTWORKER → PNG · 只读」
- 读数（9 项）：909 × 640 / 640 行 / 20800 Hz / 320.0 s / 2400 Hz 等 9 项
- 注记：「前四项由 Worker 返回；后五项取自 crates/apt 的编译期常量。每行用遥测楔形校准黑白端点；640 行 = 320.0 s × 2 行/s，是示意样本，不是业务读数。」
- 操作：解码其他文件
- 注记：「灰度与假彩色在板上并置，产品每次只显示一种；切换只改显示，不重新解码。文件名、尺寸、行数、采样率与时长来自 Worker；板内的 noaa19-apt-137100.wav、909 × 640、20800 Hz 与 320.0 s 只是示意样本。没有全选下载、播放、复制或分享按…」

**04 回执 / RECEIPTS** · 3 页面 · 5 解码 · 4 会话
- 卡片（4 张）：页面回执 / PAGE / 文件过大 / 解码超时 / 解码失败（通用）
- 卡片（6 张）：解码器回执 / DECODER / 不是 WAV / 格式不支持 / 数据不完整 等 6 项
- 卡片（5 张）：会话级 / SESSION / 读取 / 发送失败 / Worker 未创建 / Worker 加载失败 等 5 项
- 标签：Web Worker / 音频不上传 / 96 MiB 上限 / 300 s 超时 / canvas 出图失败另计
- 卡片（2 张）：回执是设计板并置的参考，产品每次只显示当前错误的一条 / 「文件过大」词条里的「8–16

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_apt_decoder`（[pg_apt_decoder.js](../modern/s9/src/pages/pg_apt_decoder.js)）；对应重设计文档 [`s9-apt-decoder-page-redesign.md`](../modern/s9-apt-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一个拖放区 + 两张裸图」改成一座双通道云图收片台（DUAL-CHANNEL WEATHER DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件不预置图；读取 / 解码失败显示错误并保留拖放区；出图失败走错误态并保留拖放区；显示分支不产生空图

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/apt-decoder` 条目为 `custom: true`，页面文件 [`press/pages/apt-decoder.js`](press/pages/apt-decoder.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
