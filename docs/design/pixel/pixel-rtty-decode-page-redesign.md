# PIXEL PRESS · RTTY 解码器页面设计（`/rtty-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/rtty-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/rtty-decode.js`](press/pages/rtty-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/rtty-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/rtty-decode` |
| 注册表标题 | RTTY 解码器 |
| 页头标题 | RTTY 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_rtty_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/rtty_decoder/{rtty_decoder_page,rtty_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/rtty/src/lib.rs（BAUD / SHIFT_HZ / STOP_BITS / LTRS / FIGS）· public/decode-worker.js + public/rtty-worker/* · data/i18n/{zh,en,es}/{tools,common,radio,exam}.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；解不出像样文本时回 no-signal，不显示空结果 |
| 页面实现 | [`press/pages/rtty-decode.js`](press/pages/rtty-decode.js) · [`../modern/s9/src/pages/pg_rtty_decode.js`](../modern/s9/src/pages/pg_rtty_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。字符帧、双音标尺、五态快照、纸带与回执分组是设计板呈现派生，传号输入与 Worker 返回的 text 不改写；示例文件名、示例文本与 2125 Hz 是设计板示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个数字输入：传号频率（默认 2125 Hz） / 4 项固定协议：45.45 波特 / 170 Hz 频移 / ITA2 5 位 / 1.5 停止位 / 1 个 WAV 拖放口（≤ 8 MiB） / 读取 / 解码 / 取消 / 用时 / text（Worker 原文，保留换行） / 错误回执（传号越界 / 过大 / 超时 / 通用失败 / 未识别信号 / WAV 解析 / 模块故障 / 读取发送 / Worker 未创建） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/rtty_decoder/{rtty_decoder_page,rtty_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/rtty/src/lib.rs（BAUD / SHIFT_HZ / STOP_BITS / LTRS / FIGS）· public/decode-worker.js + public/rtty-worker/* · data/i18n/{zh,en,es}/{tools,common,radio,exam}.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；解不出像样文本时回 no-signal，不显示空结果 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · FSK TELETYPE |
| 主张（h1） | RTTY 解码器 |
| 副题 | 上传 RTTY 录音（WAV），在浏览器里离线解码出文本 |
| 导语 / 边界说明 | 本页只做「填传号频率 → 选 WAV → 读取 → 解码 → 读文本」：波特、频移、ITA2 与停止位都是解码器的固定协议，页面只有传号频率一个输入；没有播放、剪辑、下载、历史或服务端上传。页尾没有自测、相关主题或溯源行（路由未登记）。 字符帧只表示 1 起始 + 5 数据 + 1.5 停止的形态；数据位内容随字符而变，波形不是实测频谱。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | RTTY 知识 |
| 页头读数 | 1 参数· 4 固定协议· 5 状态· 8 MiB 上限 |
| 页头右栏仪器 | 正文：「ITA2 字符帧 / CHARACTER FRAME 7.5 符号 BAUD 45.45 FIXED READY」；注记：「起始 5 数据 1.5 停止」；条目行（4 条）：170 Hz / ITA2 · 5 位 / 1.5 符号 / 0；注记：「字符帧只表示 1 起始 + 5 数据 + 1.5 停止的形态；数据位内容随字符而变，波形不是实测频谱。」 |

本页由 4 个结构块组成，主要面板：01 调谐 / SETUP、02 收件口 / INTAKE、03 结果 / RESULT、04 回执 / RECEIPTS。

**01 调谐 / SETUP** · 1 个参数 · 4 项固定协议 · 默认 2125 Hz
- 正文：「传号（Mark）频率，Hz（默认 2125） MARK · Hz · 可改」
- 注记：「空号（Space）= 传号 + 170 Hz。」
- 图示 / 图形：「双音标尺示意：传号 2125 Hz，空号 2295 Hz，相差 170 Hz」
- 注记：「只读：空号由解码器按 +170 Hz 推出，本页只填传号；标尺只表示双音间距，不是实测频谱。」
- 注记：「校验：传号须大于 0，且「传号 + 170 Hz」低于采样率的一半；不合法就不发往 Worker。」
- 正文：「固定协议 FIXED · 4 项」
- 条目行（4 条）：波特BAUD / 频移SHIFT / 编码CCITT-2 / 停止位STOP
- 注记：「这些不是本页参数：解码器按固定协议解调，本页只让用户改传号频率。」
- 条目行（3 条）：FIXED / 波特 / 频移 / 编码 / 停止位
- 注记：「页面没有「波特率」「频移」或「编码」输入；设置只需要对上录音的传号频率。」
- 注记：「唯一可改的是传号频率；其余四项来自 crates/rtty 的固定常量。」

**02 收件口 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择一段 RTTY 录音 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 8 MiB」
- 标签：WAV / ≤ 8 MiB / 本机解码
- 正文：「上传一段 RTTY 录音（45.45 波特、170 Hz 频移、ITA2 编码）。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 注记：「产品接受 .wav / audio/wav / audio/x-wav / audio/*；没有播放、剪辑、录音或批量上传。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。」

**03 结果 / RESULT** · 结果态 · 替换输入区
- 正文：「输入文件 / INPUTrecording.wav 本次传号 / MARK2125 Hz 结果」
- 操作：解码其他文件
- 正文：「TRANSCRIPT / 正文 保留换行 · 长行断行 （示例文本 · 非真实解码结果） CQ CQ DE BG1AAA BG1AAA 599 599 K 73 ES GL」
- 条目行（3 条）：文件名 / 本次传号 / 正文
- 注记：「结果行按产品格式「文件名 · 传号 N Hz」；示例文件名与示例文本只画版式，不是产品预置数据。没有复制 / 下载 / 分享按钮。」

**04 回执 / RECEIPTS** · 4 页面 · 6 解码器 · 2 会话
- 卡片（5 张）：4 / 传号越界 / 文件过大 / 解码超时 等 5 项
- 卡片（7 张）：6 / 未识别信号 / 不是 WAV / 不支持的格式 等 7 项
- 正文：「会话 / SESSION 2 S1 读取 / 发送失败 文件读取或发送失败（{}） S2 Worker 未创建 无法创建解码 Worker，请刷新页面重试」
- 标签：Web Worker / 音频不上传 / 8 MiB 上限
- 注记：「三种回执共用同一个错误位：页面每次只显示当前的一条；本板并置全部文案。没有重试按钮，重新选择文件即可。」
- 注记：「页面回执逐字来自 tools.json；解码器回执由 Worker 错误码经 decode_worker 取词条；会话回执来自 DecodeSession。文件过大在读取前拦截，传号越界在提交前解析、Worker 再复核；占位符 {} 不写死示例值。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_rtty_decode`（[pg_rtty_decode.js](../modern/s9/src/pages/pg_rtty_decode.js)）；对应重设计文档 [`s9-rtty-decode-page-redesign.md`](../modern/s9-rtty-decode-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一张参数 / 上传卡 + 一块 pre」改成一座移频电传台（FSK TELETYPE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置文本；读取 / 解码失败显示错误；解不出像样文本时回 no-signal，不显示空结果

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/rtty-decode` 条目为 `custom: true`，页面文件 [`press/pages/rtty-decode.js`](press/pages/rtty-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
