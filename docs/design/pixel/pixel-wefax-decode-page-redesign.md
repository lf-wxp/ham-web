# PIXEL PRESS · WEFAX 解码器页面设计（`/wefax-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/wefax-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/wefax-decode.js`](press/pages/wefax-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/wefax-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/wefax-decode` |
| 注册表标题 | WEFAX 解码器 |
| 页头标题 | WEFAX 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_wefax_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/wefax_decoder/{wefax_decoder_page,wefax_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/wefax/src/{lib,fax,fm}.rs · crates/wefax-worker/src/lib.rs · public/decode-worker.js + public/wefax-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用 |
| 空态策略 | 未选文件不预置图；读取 / 解码失败显示错误并保留参数与拖放区；没有相位线时才出现行首位置滑块 |
| 页面实现 | [`press/pages/wefax-decode.js`](press/pages/wefax-decode.js) · [`../modern/s9/src/pages/pg_wefax_decode.js`](../modern/s9/src/pages/pg_wefax_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；音频只在本机 Worker 解码，结果 PNG 由主线程 canvas 生成。格式、LPM、IOC、解调与 24 MiB 上限逐字照录页面；Worker 返回的图与读数不改写。格式卡、6 + 2 参数架、电平来源、纸面图、对齐条与三态快照是设计板呈现派生；示例文件名、尺寸、120.22 LPM、1747 / 2051 Hz 与 35 条相位线都是示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 2 种格式（真实传真默认 / 简化模型仅合成录音） / 6 档 LPM（60 / 90 / 100 / 120 / 180 / 240，默认 120） / 2 档 IOC（576 默认 / 288） / 3 种解调（自动 / 调频 / 调幅，仅简化模型） / 1 个 WAV 拖放口（≤ 24 MiB） / 结果：width / height / gray → PNG；format / lpm / phasingLines / blackHz / whiteHz / levels / modulation / 错误回执（页面 3 / 解码 5 / 会话 4 + canvas 出图失败） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/wefax_decoder/{wefax_decoder_page,wefax_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/wefax/src/{lib,fax,fm}.rs · crates/wefax-worker/src/lib.rs · public/decode-worker.js + public/wefax-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传，离线可用 |
| 空态策略 | 未选文件不预置图；读取 / 解码失败显示错误并保留参数与拖放区；没有相位线时才出现行首位置滑块 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / WEFAX DECODE · HF WEATHER FAX |
| 主张（h1） | WEFAX 解码器 |
| 副题 | 上传短波气象传真录音（WAV），在浏览器里离线解码出灰度图（真实传真的调频副载波，自动找相位线、修斜率） |
| 导语 / 边界说明 | 本页只做「选格式 / 行速率 / IOC → 选 WAV → 读取 → 解码 → 读图」：没有播放、剪辑、下载、历史或服务端上传，结果只来自所选录音。设备与软件归 SDR，模式与频点归 数字模式，相邻解码器见 SSTV、APT、LRPT。页尾没有自测、相关主题或溯源行（路由未登记）。 纸带只画相位线、5% 同步脉冲与等压线的形态，不是解码结果；120 LPM 与 IOC 576 取自「最常见」提示。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 数字模式速查 |
| 页头读数 | 2 种格式· 6 档行速率· 2 档 IOC· 3 种解调 |
| 页头右栏仪器 | 正文：「收片条件 / RX HF FAX」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；条目行（4 条）：120 LPM / 576 / 1500 / 2300 Hz / 24 MiB；注记：「音频不上传 WORKER · 本机」；注记：「纸带只画相位线、5% 同步脉冲与等压线的形态，不是解码结果；120 LPM 与 IOC 576 取自「最常见」提示。」 |

本页由 3 个结构块组成，主要面板：01 参数台 / SETUP、02 收件口 / INTAKE、03 结果 / RESULT、04 回执 / RECEIPTS。

**01 参数台 / SETUP** · 2 种格式 · 传真 6 + 2 · 简化 3 种解调
- 正文：「格式 FORMAT · 2 选 1」
- 条目行（2 条）：真实传真（调频，IOC 576 / 288） / 简化模型（自拟口径，仅合成录音）
- 注记：「解真实电台的录音选第一项；第二项是本站最初自拟的简化口径，只用来解本站生成的合成录音。」
- 注记：「产品仍是一个选择框；这里把两项摊开，默认与口径都写在卡上。」
- 卡片（5 张）：录前核对 / BEFORE FEED / 格式 / 行速率 / IOC / 边带 等 5 项
- 正文：「A 真实传真 / FAX DEFAULT 调频 · IOC 576 / 288 行速率（LPM） 6 档」
- 条目行（6 条）：60 / 90 / 100 / 120 等 6 项
- 正文：「合作指数（IOC） 2 档」
- 条目行（2 条）：576 / 288
- 注记：「行速率与 IOC 写在电台的广播时刻表上，最常见的是 120 LPM、IOC 576。」
- 正文：「B 简化模型 / SIMPLIFIED 选中 B 时替换以上两项 解调方式 3 选 1」
- 条目行（3 条）：自动判断 / 调频副载波（1500 / 2300 Hz） / 调幅视频（幅度 = 亮度）
- 注记：「自动判断不准时（比如噪声很大的录音）再手选。」
- 注记：「分支快照：产品只显示当前格式的一组参数；这里并置是为了让评审同时看到两套口径。」
- 注记：「格式、行速率、IOC 与解调选项逐字照录页面与工具词典；默认值是 真实传真 / 120 LPM / IOC 576 / 自动判断。本页不猜录音的参数，也不自动尝试多组 LPM。」

**02 收件口 / INTAKE** · 1 个拖放区 · 读取 / 解码 / 错误
- 正文：「选择一段 WEFAX 录音 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 24 MiB」
- 标签：WAV / ≤ 24 MiB / 本机解码 / 音频不上传
- 条目行（4 条）：录音口径 / RECORDING / 信号 上传一段 WEFAX 录音：USB 接收的 1500 / 2300 Hz 调频副载波，选对行速率与 IOC 即可（电台的广播时刻表上有）。 / 核对 已用四段公开的真实录音核对过相位线、行周期与黑白电平，解出的气象图能读；但没有解码后的标准图可逐像素对照。 / 边界 起始音不参与触发，LSB 接收会让黑白倒过来，暂不支持彩色传真。
- 注记：「解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 注记：「三行按原句拆行，措辞未改；产品只接受 audio/wav / .wav，没有播放、剪辑、录音或批量上传。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消；取消后回到空闲。」

**并排面板（第 3 组）**

**03 结果 / RESULT** · 结果态 · 替换输入区
- 正文：「输入文件 / INPUTfax-120lpm.wav 1810 × 1200 结果 · 示例样本」
- 读数（2 项）：120.22 / 35
- 像素化 SVG 图形：「WEFAX 解码图像」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「GRAY · 灰度图 纸面尺寸与图像高度由解码结果决定；板内以 1810 × 1200 示例，短录音会得到很薄的纸条。」
- 操作：解码其他文件
- 正文：「结果 B · 无相位线 / ALIGN 只在 0 条相位线时出现 没有找到相位线：行首位置没有依据，图可能左右错开，可拖动下面的滑块转正。 行首位置SHIFT · 0–99」
- 图示 / 图形：「行首位置滑块示意：当前 50%，范围 0 到 99」
- 像素化 SVG 图形：「WEFAX 解码图像并排两份的显示示意，第二份对读屏隐藏」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「图并排两份，滑块只平移显示：50% → 内层 25%；不重新解码。第二份不带替代文字，读屏不会念两遍。」
- 正文：「电平来源 / LEVELS · 只显示实际采用的一种 取自相位线找到相位线时优先采用按标称值1500 / 2300 Hz 标称按整段频率分布拉伸没有相位线时的兜底 简化模型结果 / SIMPLIFIED · 只出现其中一行 已按调频副载波解调（黑 1500 Hz、白 +800 …」
- 注记：「没有 LPM / IOC / 相位线读数；这两句取自 tools.json。」
- 注记：「结果与无相位线分支在板上并置，产品每次只显示一种。文件名、尺寸与读数来自 Worker；板内的 fax-120lpm.wav、120.22 LPM、1747 / 2051 Hz 与 35 条相位线只是示意样本，不写入产品。没有下载 / 复制 / 分享 / 重新解码按钮；要改参数…」

**04 回执 / RECEIPTS** · 3 页面 · 5 解码 · 4 会话
- 卡片（4 张）：页面回执 / PAGE / 文件过大 / 解码超时 / 解码失败
- 卡片（6 张）：解码器回执 / DECODER / 未识别 WEFAX / 格式不支持 / 数据不完整 等 6 项
- 卡片（5 张）：会话级 / SESSION / 读取 / 发送失败 / Worker 未创建 / Worker 加载失败 等 5 项
- 标签：Web Worker / 音频不上传 / 24 MiB 上限 / 300 s 超时
- 注记：「回执是设计板并置的参考，产品每次只显示当前错误的一条。页面回执逐字来自 tools.json；解码回执由 ham_web_wefax::Error::code() 映射；会话回执来自 DecodeSession 与 radio.json。文件过大在读取前拦截，其余共用同一个错误…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_wefax_decode`（[pg_wefax_decode.js](../modern/s9/src/pages/pg_wefax_decode.js)）；对应重设计文档 [`s9-wefax-decoder-page-redesign.md`](../modern/s9-wefax-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 三个下拉框 + 一个拖放区 + 一张裸图」改成一座短波气象传真收片台（CHART DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件不预置图；读取 / 解码失败显示错误并保留参数与拖放区；没有相位线时才出现行首位置滑块

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/wefax-decode` 条目为 `custom: true`，页面文件 [`press/pages/wefax-decode.js`](press/pages/wefax-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
