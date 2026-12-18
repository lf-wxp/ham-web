# PIXEL PRESS · MFSK 解码器页面设计（`/mfsk-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/mfsk-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/mfsk-decode.js`](press/pages/mfsk-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/mfsk-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/mfsk-decode` |
| 注册表标题 | MFSK 解码器 |
| 页头标题 | MFSK 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_mfsk_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/mfsk_decoder/{mfsk_decoder_page,mfsk_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs（MFSK_MODES / MFSK_PICTURE_MODES）· crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs · public/decode-worker.js + public/mfsk-worker/* · data/i18n/{zh,en,es}/tools.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；跟踪 / 图片缺失时整块不渲染 |
| 页面实现 | [`press/pages/mfsk-decode.js`](press/pages/mfsk-decode.js) · [`../modern/s9/src/pages/pg_mfsk_decode.js`](../modern/s9/src/pages/pg_mfsk_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。子模式短写、收信条件卡、五态快照、遥测与图片块是设计板呈现派生，MFSK_MODES / MFSK_PICTURE_MODES 的 11 + 4 个值与 Worker 返回的字段不改写；示例文件名、示例文本、1500.0 Hz / 2 / ±跟踪读数与示例图片是设计板示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 8 MiB） / 11 个子模式（16 / 8 / 4 / 11 / 22 / 31 / 32 / 64 / 128 / 64L / 128L，默认 16） / 4 个图片模式（16 / 32 / 64 / 128） / 中心频率可留空（自动检测）+ 边带反转 2 态 / 读取 / 解码 / 取消 / 用时 / text + centerHz + depth + clockPpm + driftHzPerS + pictures + pictureSkipped / 错误回执（过大 / 中心越界 / 超时 / 失败 / 读取发送 / Worker 未创建） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/mfsk_decoder/{mfsk_decoder_page,mfsk_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs（MFSK_MODES / MFSK_PICTURE_MODES）· crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs · public/decode-worker.js + public/mfsk-worker/* · data/i18n/{zh,en,es}/tools.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；跟踪 / 图片缺失时整块不渲染 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · MULTI-TONE FSK |
| 主张（h1） | MFSK 解码器 |
| 副题 | 上传 MFSK 录音（WAV），在浏览器里离线解码出文本 |
| 导语 / 边界说明 | 本页只做「选子模式 → 选中心频率 / 边带 → 选 WAV → 读取 → 解码 → 读文本 / 图片」：没有录音、播放、剪辑、下载音频、历史或服务端上传；解码结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。 AUTO 指中心频率留空时的自动检测；16 只是 MFSK16 的短写，不是频率。音调梳只表示「一排等间隔音调里择一」，不表示任何子模式的音调数。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 数字模式知识 |
| 页头读数 | 11 子模式· 4 图片模式· 5 状态· 8 MiB 上限 |
| 页头右栏仪器 | 正文：「多音收信 / TONE COMB 11 MODES SUBMODE 16 DEFAULT AUTO 16 8 4 11 22 31 32 64 128 64L 128L 多音择一 · 形态示意 · 非实测频谱 子模式11 图片模式4 状态5 音频上传0」；注记：「AUTO 指中心频率留空时的自动检测；16 只是 MFSK16 的短写，不是频率。音调梳只表示「一排等间隔音调里择一」，不表示任何子模式的音调数。」 |

本页由 3 个结构块组成，主要面板：01 调谐 / SETUP、02 收件口 / INTAKE、03 结果 / RESULT、回执 / RECEIPTS。

**01 调谐 / SETUP** · 11 子模式 · 中心频率可留空 · 边带 2 态
- 正文：「子模式 SUBMODE · 11 选 1」
- 条目行（11 条）：MFSK16 / MFSK8 / MFSK4 / MFSK11 等 11 项
- 注记：「必须与录音所用的子模式一致（波特率与带宽都不同）；不确定时从 MFSK16 试起。」
- 注记：「产品仍是一个选择框；这里把 11 个选项摊开，方便对照录音。顺序即 MFSK_MODES 顺序，不按速度重排；IMG 只表示该子模式可出图片（16 / 32 / 64 / 128）。」
- 正文：「中心频率（Hz，留空 = 自动检测） CENTER · OPTIONAL 留空 = 自动检测 Hz 留空 → AUTO 填数值 → 手填」
- 注记：「信号带的中点，即瀑布图上的载频。自动检测在信号很弱时可能偏出一个音调，解出乱码时请手填。」
- 正文：「边带反转（LSB 录音） CHECKBOX · 2 态」
- 条目行（2 条）：关闭 / 开启
- 注记：「用下边带收到的录音音调顺序是反的，但听起来没有区别 —— 解出乱码时勾上再试。」
- 条目行（4 条）：MATCH / 子模式 / 中心频率 / 边带
- 注记：「三项都必须与录音一致；本页不猜子模式，也不自动尝试边带。」
- 注记：「子模式、中心频率与边带三项共同决定能否解出可读文本；中心频率留空是默认路径，手填时在参数构建阶段校验范围。」

**02 收件口 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择一段 MFSK 录音 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 8 MiB」
- 标签：WAV / ≤ 8 MiB / 本机解码
- 正文：「上传一段 MFSK 录音（多频移键控：每个符号从一排等间隔的音调里选一个，全程带前向纠错，弱信号下很稳；MFSK16 最常见）。中心频率默认自动检测。 解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 注记：「产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。」

**并排面板（第 3 组）**

**03 结果 / RESULT** · 结果态 · 替换上传区
- 正文：「输入文件 / INPUTrecording.wav 结果」
- 操作：解码其他文件
- 正文：「TRANSCRIPT / 解码文本 保留换行 · 长行断行 （示例文本 · 非真实解码结果） CQ CQ DE BG1AAA MFSK16 测试文本 · 第二行 第二行较长时在窄屏断行，不横向滚动」
- 读数（2 项）：1500.0 Hz / 2
- 正文：「跟踪修正 / TRACKING 示例读数 CLOCK +12 ppm 已修正录音时钟误差（正 = 录音时钟偏慢） DRIFT +0.35 Hz/s 已修正频漂（正 = 频率越来越高）」
- 注记：「没有跟踪到时整行不出现；两项都可能是 0。」
- 正文：「图片 / PICTURE 示例图片」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「图片 1：160 × 120，彩色 图注与尺寸来自 Worker；图片按像素放大显示。」
- 操作：下载 PNG
- 注记：「没有图片时整块不出现；正文里有图片报头却没解出图片时，显示下面的跳过说明。」
- 正文：「正文里有图片报头，但没有解出图片：图片模式要求录音采样率等于该模式的标称采样率，且报头之后录到了图像。」
- 注记：「文件名、正文、中心频率、交织深度、跟踪修正与图片都来自 Worker；recording.wav、示例文本、示例读数与示例图片只画版式，不是产品预置数据。没有复制 / 下载音频 / 分享按钮；图片的「下载 PNG」是产品既有能力。」

**回执 / RECEIPTS** · 6 种错误 · 逐字照录
- 卡片（6 张）：文件过大 / 中心频率越界 / 解码超时 / 解码失败 等 6 项
- 标签：Web Worker / 音频不上传 / 8 MiB 上限
- 注记：「错误文案逐字来自界面词典与会话实现；文件过大在读取前拦截，中心频率在参数构建时校验，超时与失败来自会话。页面不提供重试按钮，重新选择文件即可。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_mfsk_decode`（[pg_mfsk_decode.js](../modern/s9/src/pages/pg_mfsk_decode.js)）；对应重设计文档 [`s9-mfsk-decoder-page-redesign.md`](../modern/s9-mfsk-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一张参数 / 上传卡 + 一块 pre」改成一座 多音收信台（MULTI-TONE RECEIVE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置文本；读取 / 解码失败显示错误；跟踪 / 图片缺失时整块不渲染

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/mfsk-decode` 条目为 `custom: true`，页面文件 [`press/pages/mfsk-decode.js`](press/pages/mfsk-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
