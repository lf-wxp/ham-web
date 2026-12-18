# PIXEL PRESS · THOR 解码器页面设计（`/thor-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/thor-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/thor-decode.js`](press/pages/thor-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/thor-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/thor-decode` |
| 注册表标题 | THOR 解码器 |
| 页头标题 | THOR 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_thor_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/thor_decoder/{thor_decoder_page,thor_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs（THOR_MODES / THOR_PICTURE_MODES）· crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs · public/decode-worker.js + public/thor-worker/* · data/i18n/{zh,en,es}/tools.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；ID / 图片 / 跟踪缺失时整条不渲染 |
| 页面实现 | [`press/pages/thor-decode.js`](press/pages/thor-decode.js) · [`../modern/s9/src/pages/pg_thor_decode.js`](../modern/s9/src/pages/pg_thor_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。K 分组、PIC 旗标、18 音调梳、三路 strip、五态快照、读数带与图片框是设计板呈现派生，THOR_MODES 的 15 个值、THOR_PICTURE_MODES 的 7 个值与 Worker 返回的 text / id / centerHz / clockPpm / driftHzPerS / pictures 不改写；示例文件名、示例文本、示例 ID、中心频率、ppm、频漂与示例图都是设计板示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 8 MiB） / 15 个子模式（K=7 组 10 + K=15 组 5，默认 16） / 7 个图片模式（11 / 16 / 22 / 25 / 32 / 44 / 56） / 中心频率可留空（自动检测）+ 边带反转 2 态 / 读取 / 解码 / 取消 / 已用时 / text + id + centerHz + clockPpm + driftHzPerS + pictures + pictureSkipped / 错误回执三层共 9 种（会话 3 / 参数 2 / 信号 4） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/thor_decoder/{thor_decoder_page,thor_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs（THOR_MODES / THOR_PICTURE_MODES）· crates/app/src/components/common/{decoded_pictures,decode_tracking_note}.rs · public/decode-worker.js + public/thor-worker/* · data/i18n/{zh,en,es}/tools.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；ID / 图片 / 跟踪缺失时整条不渲染 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · THOR · 18-TONE IFK+ |
| 主张（h1） | THOR 解码器 |
| 副题 | 上传 THOR 录音（WAV），在浏览器里离线解码出文本 |
| 导语 / 边界说明 | 本页只做「选子模式 → 选 WAV →（可选）填中心频率 / 勾边带反转 → 读取 → 解码 → 读正文 / ID / 图片」：没有播放、剪辑、录音、历史、收藏、批量或服务端上传；唯一的导出是图片的「下载 PNG」。页尾没有自测、相关主题或溯源行（路由未登记）。 THOR 与 DominoEX 同族（IFK+）：THOR 始终带卷积码与交织，没有 FEC 开关；18 是音调格的编号，不是频率。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 数字模式知识 |
| 页头读数 | 15 子模式· 7 图片模式· 5 状态· 8 MiB 上限 |
| 页头右栏仪器 | 正文：「THOR 收信 / 18 TONES 15 CH · 7 PIC SUBMODE 16 DEFAULT IDLE 0 … 17 · 18 音调 · 形态示意 · 非实测频谱」；条目行（3 条）：正文 / 信标 / 图片；条目行（4 条）：15 / 7 / 8 MiB / 0；注记：「THOR 与 DominoEX 同族（IFK+）：THOR 始终带卷积码与交织，没有 FEC 开关；18 是音调格的编号，不是频率。」 |

本页由 3 个结构块组成，主要面板：01 调谐 / SETUP、02 收件口 / INTAKE、03 结果 / RESULT、回执 / RECEIPTS。

**01 调谐 / SETUP** · 15 子模式 · 中心频率可留空 · 边带 2 态
- 正文：「子模式 SUBMODE · 15 选 1 K = 7 10 个子模式 · 常速组」
- 条目行（10 条）：THOR 16 / THOR 8 / THOR 4 / THOR micro 等 10 项
- 正文：「K = 15 5 个子模式 · 长约束卷积码」
- 条目行（5 条）：THOR 25 / THOR 25x4 / THOR 50x1 / THOR 50x2 等 5 项
- 注记：「必须与录音所用的子模式一致（波特率与带宽都不同）；不确定时从 THOR 16 试起。25 / 25x4 / 50x1 / 50x2 / 100 是用长约束卷积码的模式。」
- 注记：「产品仍是一个选择框；这里把 15 个选项按 K 值摊开，组内顺序即 THOR_MODES 顺序，不按速度重排。PIC 只表示该子模式可出图片（11 / 16 / 22 / 25 / 32 / 44 / 56），取值列是 Worker 认得的参数名。」
- 正文：「中心频率（Hz，留空 = 自动检测） CENTER · OPTIONAL 留空 → AUTO 填数值 → 手填」
- 注记：「信号带的中点，即瀑布图上的载频。自动检测在信号很弱时可能偏出一个音调，解出乱码时请手填。」
- 正文：「边带反转（LSB 录音） CHECKBOX · 2 态」
- 条目行（2 条）：关闭 / 开启
- 注记：「用下边带收到的录音音调顺序是反的，但听起来没有区别 —— 解出乱码时勾上再试。」
- 条目行（4 条）：MATCH / 子模式 / 边带 / FEC
- 注记：「三条 MATCH 里只有前两条能选；卷积码与交织是 THOR 的固定部分（DominoEX 才有 FEC 开关）。」
- 注记：「两项设置都必须与发送端一致；中心频率留空是默认路径，手填时在参数构建阶段按采样率校验范围。本页不猜子模式与边带，也不自动逐个尝试。」

**02 收件口 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择一段 THOR 录音 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 8 MiB」
- 标签：WAV / ≤ 8 MiB / 本机解码
- 正文：「上传一段 THOR 录音（18 音调增量频移键控 + 全程前向纠错，是 DominoEX 的加强版）。中心频率默认自动检测。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 注记：「产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。」

**并排面板（第 3 组）**

**03 结果 / RESULT** · 结果态 · 替换输入区 · 正文 / ID / 图片 三路
- 正文：「输入文件 / INPUTrecording.wav 结果」
- 操作：解码其他文件
- 正文：「MAIN / 主信道 · 正文 保留换行 · 长行断行 （示例文本 · 非真实解码结果） CQ CQ DE BG1AAA 599 THE QUICK BROWN FOX JUMPS OVER 1234567890」
- 读数（3 项）：1337.5 Hz / +12 ppm / +0.42 Hz/s
- 卡片（2 张）：BG1AAA / 图片 1：59 × 74，彩色
- 注记：「文件名、正文、中心频率、时钟 / 频漂、ID 与图片都来自 Worker；recording.wav、示例文本、示例读数、示例 ID 与示例图只画版式，不是产品预置数据，同屏带「示例」标注。没有复制 / 下载音频 / 分享按钮；图片的「下载 PNG」是产品既有能力。」

**回执 / RECEIPTS** · 11 种错误 · 三层 · 逐字照录
- 正文：「SESSION 会话层 5」
- 注记：「读取前 / 会话超时 / 协议兜底」
- 条目行（5 条）：文件过大 / 解码超时 / 解码失败 / 读取 / 发送失败 等 5 项
- 正文：「PARAM 参数层 2」
- 注记：「参数构建 / Worker 参数校验」
- 条目行（2 条）：中心频率越界 / 不支持的子模式
- 正文：「SIGNAL 信号层 4」
- 注记：「文件类型 / 采样率 / 解调结果」
- 条目行（4 条）：未识别出信号 / 不是 WAV / 采样率过低 / 数据不完整
- 注记：「信号层的「未识别出信号」由 Worker 回码，{} 里是 codec 名（THOR）；中心频率越界里的 {} 是输入原文。页面不提供重试按钮，重新选择文件即可。」
- 注记：「三层按「谁能修」分开：会话层换文件 / 重试 / 刷新页面，参数层改子模式或中心频率，信号层换录音或采样率。文件过大在读取前拦截，中心频率在参数构建阶段校验。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_thor_decode`（[pg_thor_decode.js](../modern/s9/src/pages/pg_thor_decode.js)）；对应重设计文档 [`s9-thor-decoder-page-redesign.md`](../modern/s9-thor-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张参数卡 + 一个拖放框 + 一条竖排结果」改成一座THOR 三路收信台（THREE-TRACK THOR RX）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置文本；读取 / 解码失败显示错误；ID / 图片 / 跟踪缺失时整条不渲染

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/thor-decode` 条目为 `custom: true`，页面文件 [`press/pages/thor-decode.js`](press/pages/thor-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
