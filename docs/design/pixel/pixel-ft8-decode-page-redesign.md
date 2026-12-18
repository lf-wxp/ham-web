# PIXEL PRESS · FT8 / FT4 解码器页面设计（`/ft8-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/ft8-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/ft8-decode.js`](press/pages/ft8-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/ft8-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/ft8-decode` |
| 注册表标题 | FT8 / FT4 解码器 |
| 页头标题 | FT8 / FT4 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_ft8_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/ft8_decoder/{ft8_decoder_page,ft8_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/decode_worker.rs · crates/ft8-worker/src/lib.rs · crates/ft8/src/{monitor,recording}.rs · public/decode-worker.js + public/ft8-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置消息；0 条只显示空态句；读取 / 解码失败显示错误并保留输入区；不支持类型只给计数行，不补空行 |
| 页面实现 | [`press/pages/ft8-decode.js`](press/pages/ft8-decode.js) · [`../modern/s9/src/pages/pg_ft8_decode.js`](../modern/s9/src/pages/pg_ft8_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发业务请求；上传、读取与解码都在本机，音频不出浏览器。时隙分组按 floor(time_sec / 节长) 与 Worker 的切片口径一致，协议卡、录音条件表、节内刻度、五态快照与回执卡是设计板呈现派生，ft8 / ft4 两个值、15 s / 7.5 s 节长与 Worker 返回的 text / freq_hz / time_sec / sync_db / unsupported / slots 不改写；示例文件名、消息清单与计数是设计板示意样本（第一时隙取自真实 20m 样本），不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 8 MiB） / 2 个协议（ft8 默认 / ft4；时隙 15 s / 7.5 s） / 读取 / 解码 / 取消 / 已用时 / 4 个消息字段（text / freq_hz / time_sec / sync_db） / 2 个计数（slots / unsupported） / 8 类 12 条错误回执（过大 / 采样率 / WAV 4 码 / 超时 / 失败 / Worker / IO / 未创建） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/ft8_decoder/{ft8_decoder_page,ft8_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/decode_worker.rs · crates/ft8-worker/src/lib.rs · crates/ft8/src/{monitor,recording}.rs · public/decode-worker.js + public/ft8-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置消息；0 条只显示空态句；读取 / 解码失败显示错误并保留输入区；不支持类型只给计数行，不补空行 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · SLOT COPY |
| 主张（h1） | FT8 / FT4 解码器 |
| 副题 | 上传录音，在浏览器里按 15 秒时隙逐个解码弱信号数字模式消息 |
| 导语 / 边界说明 | 本页只做「选协议 → 选 WAV → 读取 → 逐时隙解码 → 读消息清单」：没有录音、播放、剪辑、下载音频、历史或服务端上传；解码结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。 刻度只表示「15 秒一节」的形态，不是实时时钟；FT4 的时隙是 7.5 s。三条竖线是节内位置示意，不表示频率。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | FT8 / FT4 参考 |
| 页头读数 | 2 协议· 15 s / 7.5 s 时隙· 4 消息字段· 8 MiB 上限 |
| 页头右栏仪器 | 正文：「时隙收录 / SLOT 15 s · 7.5 s」；条目行（2 条）：FT8 / FT4；正文：「0 5 10 15 1.4 6.2 11.0 0 s 一节录音 · 逐条落在节内 15 s 协议2 消息字段4 状态5 音频上传0」；注记：「刻度只表示「15 秒一节」的形态，不是实时时钟；FT4 的时隙是 7.5 s。三条竖线是节内位置示意，不表示频率。」 |

本页由 3 个结构块组成，主要面板：01 协议 / PROTOCOL、02 投递 / INTAKE、03 抄收清单 / COPY、回执 / RECEIPTS。

**01 协议 / PROTOCOL** · 2 选 1 · 默认 FT8 · 录音条件 4 项
- 正文：「协议 PROTOCOL · 2 选 1」
- 条目行（2 条）：FT8 DEFAULT 15 s 时隙 / FT4 7.5 s 时隙
- 注记：「协议必须与录音一致；同一段录音在另一个协议下通常解不出消息，但不会报错。」
- 注记：「产品仍是一个 320px / 40px 的选择框（2 选 1，默认 FT8）；这里把两个选项摊开，不新增自动识别。」
- 条目行（4 条）：FIXED / 采样率 / 上限 / 节长
- 正文：「录音条件 RECORDING · 4 项」
- 条目行（4 条）：协议 / 采样率 / 起点 / 体积
- 注记：「超过一个时隙会逐个解码；同一条消息在下一个时隙重复出现会各列一条。」
- 注记：「四项共同决定能否解出可读文本；本页不猜协议，也不自动重采样。」
- 注记：「协议与录音条件四项必须对齐；12 kHz 与 8 MiB 来自解码器与上传上限，默认值与选择框一致。」

**02 投递 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择 FT8 / FT4 录音 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 8 MiB」
- 标签：WAV / 12000 Hz / ≤ 8 MiB / 本机解码
- 正文：「上传一段 FT8 / FT4 录音（WAV，12000 Hz，从时隙起点开始；超过一个时隙会逐个解码）。 解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 注记：「产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。」
- 正文：「02 读取 / READING 正在读取文件… 0.0 s」
- 操作：取消
- 注记：「正在读取文件…；显示已用时与取消，拖放区隐藏。」
- 正文：「03 解码 / DECODING 正在后台解码，请稍候… 1.4 s」
- 操作：取消
- 注记：「正在后台解码，请稍候…；显示已用时与取消，拖放区隐藏。」
- 正文：「04 错误 / ERROR 文件过大（约 {} MB），上限 {} MB。请改用更短的 15 秒录音或压缩文件（须保持 12000 Hz 采样率）。」
- 注记：「其余七类回执见 03。」
- 注记：「保留协议与输入区并给出原因；可重新选择文件。」
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。」

**并排面板（第 3 组）**

**03 抄收清单 / COPY** · 结果态 · 替换上传区
- 正文：「输入文件 / INPUTft8_20m_busy.wav FT8 2 时隙 10 条」
- 操作：解码其他文件
- 正文：「ft8_20m_busy.wav · FT8 · 解码到 10 条消息 · 共 2 个时隙 SKIP 另有 3 条消息的类型暂不支持解析（DXpedition / 欧洲 VHF / 竞赛 / Field Day 等） 示例计数 时隙 01 0.0–15.0 s 15 s / 节」
- 条目行（6 条）：01 时间1.4 s 频率1369 Hz CQ OK6LZ JN99 同步强度+18.0 dB / 02 时间1.5 s 频率709 Hz CQ IK4LZH JN54 同步强度+15.5 dB / 03 时间1.4 s 频率2328 Hz CQ R8AU MO05 同步强度+15.5 dB / 04 时间1.4 s 频率891 Hz SA5QED IQ5PJ 73 同步强度+15.0 dB 等 6 项
- 正文：「时隙 02 15.0–30.0 s 15 s / 节」
- 条目行（4 条）：07 时间16.4 s 频率1369 Hz CQ OK6LZ JN99 同步强度+17.0 dB / 08 时间16.5 s 频率709 Hz CQ IK4LZH JN54 同步强度+14.0 dB / 09 时间16.4 s 频率2328 Hz CQ R8AU MO05 同步强度+14.5 dB / 10 时间16.3 s 频率956 Hz CQ IU8DMZ JN70 同步强度+12.5 dB
- 正文：「EMPTY / 空态 0 条时替换清单 未解码到消息——信号可能太弱，或这不是一段 FT8 / FT4 录音。」
- 注记：「文件名、协议、条数、时隙数、消息与同步强度都来自 Worker；单时隙时不显示「N 时隙」。清单示例的 10 条是节选：第一时隙取自真实 20m 样本，第二时隙为拼接形态示意。同步强度不是 SNR，产品原文写「同步强度」。没有复制 / 下载音频 / 导出 / 分享；「解码其他文…」

**回执 / RECEIPTS** · 8 类 · 12 条 · 逐字照录
- 卡片（8 张）：文件过大 / 采样率不是 12 kHz / WAV 不合格 / 解码超时 等 8 项
- 标签：Web Worker / 音频不上传 / 8 MiB 上限 / 12 kHz
- 注记：「错误文案逐字来自界面词典与会话实现；文件过大在读取前拦截，采样率与 WAV 解析在 Worker 回信，超时与失败来自会话。页面不提供重试按钮，重新选择文件即可。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_ft8_decode`（[pg_ft8_decode.js](../modern/s9/src/pages/pg_ft8_decode.js)）；对应重设计文档 [`s9-ft8-decoder-page-redesign.md`](../modern/s9-ft8-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一张协议 / 上传卡 + 一块 35px 平铺行」改成一座 时隙收录台（SLOT COPY DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置消息；0 条只显示空态句；读取 / 解码失败显示错误并保留输入区；不支持类型只给计数行，不补空行

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/ft8-decode` 条目为 `custom: true`，页面文件 [`press/pages/ft8-decode.js`](press/pages/ft8-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
