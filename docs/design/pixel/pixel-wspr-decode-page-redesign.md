# PIXEL PRESS · WSPR 解码器页面设计（`/wspr-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/wspr-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/wspr-decode.js`](press/pages/wspr-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/wspr-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/wspr-decode` |
| 注册表标题 | WSPR 解码器 |
| 页头标题 | WSPR 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_wspr_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/wspr_decoder/{wspr_decoder_page,wspr_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/decode_worker.rs · crates/app/src/ui/file_drop_zone.rs · crates/wspr-worker/src/lib.rs · crates/wspr/src/{lib,encode,decode,audio}.rs · public/decode-worker.js + public/wspr-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置报文；成功恒为 1 条；未识别出信号按错误显示，不出现空抄收单 |
| 页面实现 | [`press/pages/wspr-decode.js`](press/pages/wspr-decode.js) · [`../modern/s9/src/pages/pg_wspr_decode.js`](../modern/s9/src/pages/pg_wspr_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发业务请求；上传、读取与解码都在本机，音频不出浏览器。单节刻度、四音调梳、窗口轴、功率梯、三字段卡、五态快照与回执卡是设计板呈现派生，Worker 返回的 callsign / locator / power / text 不改写；示例报文 AA0NT EM18 20 取自 crates/wspr 的音频回环单测，文件名与 1500.0 Hz 是示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 32 MiB） / 1 个基准频率输入（默认 1500 Hz；1400–1600 Hz 音频窗口） / 读取 / 解码 / 取消 / 已用时 / 1 条消息：callsign / locator / power / text / 110.592 s 单节 / 162 符号 / 4-FSK / 1.46484375 Hz 音调间隔 / 19 档标准功率 0–60 dBm / 9 类 13 条错误回执（过大 / 频率 / WAV 4 码 / 无信号 / 超时 / 失败 / Worker / IO / 未创建） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/wspr_decoder/{wspr_decoder_page,wspr_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/decode_worker.rs · crates/app/src/ui/file_drop_zone.rs · crates/wspr-worker/src/lib.rs · crates/wspr/src/{lib,encode,decode,audio}.rs · public/decode-worker.js + public/wspr-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置报文；成功恒为 1 条；未识别出信号按错误显示，不出现空抄收单 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · ONE-SLOT COPY |
| 主张（h1） | WSPR 解码器 |
| 副题 | 上传一段 WSPR 录音，在浏览器里解出一节 110.592 秒的单条报文 |
| 导语 / 边界说明 | 本页只做「填基准频率 → 选 WAV → 读取 → 解出 1 条消息 → 读呼号 / 网格 / 功率」：没有录音、播放、剪辑、下载音频、历史或服务端上传；结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | WSPR 速查 |
| 页头读数 | 1 条消息· 110.592 s 节· 4 音调· 3 字段· 32 MiB 上限 |
| 页头右栏仪器 | 图示 / 图形：「单节抄收示意：110.592 秒、162 个符号、4 个音调、1 条消息、3 个字段、32 MiB 上限，音频不上传」 |

本页由 4 个结构块组成，主要面板：01 调谐 / TUNE、02 投递 / INTAKE、03 抄收单 / COPY、04 回执 / RECEIPTS。

**01 调谐 / TUNE** · 基准频率 1 个输入 · 窗口 1400–1600 Hz · 条件 4 项
- 正文：「基准频率 BASE FREQUENCY · Hz 基准频率（Hz，默认 1500） Hz WSPR 信号位于 1400–1600 Hz 音频窗口，通常取电台拨号频率对应的音频 1500 Hz。」
- 图示 / 图形：「音频窗口 1400 到 1600 Hz，基准 1500 Hz，四个音调只占 4.4 Hz」
- 图示 / 图形：「四个音调间隔 1.4648 Hz：1500.00、1501.46、1502.93、1504.39 Hz；柱高只表达音调序号，不是幅度」
- 注记：「基准频率是四个音调里最低的一个（T0），不是拨号频率；它是解调后音频的起点。」
- 注记：「产品仍是一个 320×40px 的十进制输入框（默认 1500，无步进器）；这里把窗口与四音调摊开，不新增自动检测。」
- 正文：「解码条件 RECORDING · 4 项」
- 条目行（4 条）：格式 / 时长 / 上限 / 采样率
- 注记：「四项共同决定能不能解出报文；本页不猜基准频率，也不重采样。」
- 注记：「时长不足不会单独报「音频太短」，而是与「不是 WSPR」合并成同一条「未识别出 WSPR 信号」。」
- 正文：「本机 Web Worker音频不上传300 s 超时」
- 条目行（4 条）：FIXED / 默认 / 窗口 / 上限
- 注记：「基准频率输入为空、0 或负数会在发给 Worker 前拦下；大于等于采样率一半由 Worker 拒绝。1400–1600 Hz 与默认 1500 来自页面提示文案，不是解码器硬限制。」

**02 投递 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择 WSPR 录音（WAV） 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 32 MiB」
- 标签：WAV / 单文件 / ≤ 32 MiB / 本机解码
- 正文：「上传一段 WSPR 弱信号传播报告录音（WAV），在浏览器本地解调并解码出呼号 / 网格 / 功率。 解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 注记：「产品接受 .wav / audio/wav / audio/x-wav；解码器只认 WAV。没有播放、剪辑、录音或批量上传。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。」

**03 抄收单 / COPY** · 结果态 · 一节一条 · 替换上传区
- 正文：「输入文件 / INPUTwspr_20m_slot.wav 1500.0 Hz 1 条」
- 操作：解码其他文件
- 正文：「报文 / MESSAGE1 条 · 单节 AA0NT EM18 20 wspr_20m_slot.wav · 1500.0 Hz · 解出 1 条消息」
- 注记：「报文就是 Worker 返回的 text：呼号 + 网格 + 功率，空格分隔。」
- 卡片（3 张）：呼号 / 网格 / 功率
- 正文：「功率档位 / POWER19 档 · 0–60 dBm · 示例 20」
- 图示 / 图形：「19 档标准功率 0 到 60 dBm，示例选中 20 dBm」
- 正文：「0 dBm · 1 mW60 dBm」
- 注记：「功率是发端在报文里声明的档位，不是接收电平，也不是 SNR；本页不计算信噪比。」
- 正文：「NO SIGNAL / 无结果 错误分支 · 不是空清单 解码失败：未识别出有效的 WSPR 信号」
- 注记：「录音不足 110.6 s、不是 WSPR，或基准频率与信号不一致时都落到这一条；产品显示错误而不是空结果。」
- 注记：「文件名、基准频率、报文与三个字段都来自页面状态与 Worker；示例报文 AA0NT EM18 20 取自 crates/wspr 的音频回环单测，文件名是示意。单条结果没有清单、排序、筛选、复制或导出；「解码其他文件」是产品既有重置。」

**04 回执 / RECEIPTS** · 9 类 · 13 条 · 逐字照录
- 卡片（9 张）：文件过大 / 基准频率不合法 / WAV 不合格 / 未识别出 WSPR 等 9 项
- 标签：Web Worker / 音频不上传 / 32 MiB 上限 / 300 s 超时
- 注记：「错误文案逐字来自界面词典与会话实现；文件过大在读取前拦截，基准频率与 WAV 解析在 Worker 回信，超时与失败来自会话。页面不提供重试按钮，重新选择文件即可。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_wspr_decode`（[pg_wspr_decode.js](../modern/s9/src/pages/pg_wspr_decode.js)）；对应重设计文档 [`s9-wspr-decoder-page-redesign.md`](../modern/s9-wspr-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一个 320px 输入框 + 一个 148px 拖放区 + 一行三枚徽标」改成一座 单条抄收台（ONE-SLOT COPY DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置报文；成功恒为 1 条；未识别出信号按错误显示，不出现空抄收单

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/wspr-decode` 条目为 `custom: true`，页面文件 [`press/pages/wspr-decode.js`](press/pages/wspr-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
