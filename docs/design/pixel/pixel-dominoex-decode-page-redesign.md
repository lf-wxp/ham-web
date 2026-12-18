# PIXEL PRESS · DominoEX 解码器页面设计（`/dominoex-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/dominoex-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/dominoex-decode.js`](press/pages/dominoex-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/dominoex-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/dominoex-decode` |
| 注册表标题 | DominoEX 解码器 |
| 页头标题 | DominoEX 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_dominoex_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/dominoex_decoder/{dominoex_decoder_page,dominoex_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs · public/decode-worker.js + public/dominoex-worker/* · data/i18n/{zh,en,es}/tools.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；ID 为空时整行不渲染 |
| 页面实现 | [`press/pages/dominoex-decode.js`](press/pages/dominoex-decode.js) · [`../modern/s9/src/pages/pg_dominoex_decode.js`](../modern/s9/src/pages/pg_dominoex_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。子模式短写、收信条件卡、五态快照、纸条与 ID 行是设计板呈现派生，DOMINOEX_MODES 的 6 个值与 Worker 返回的 text / id 不改写；示例文件名与示例文本是设计板示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 8 MiB） / 6 个子模式（8 / 16 / 11 / 4 / 22 / 5，默认 8） / 1 个 FEC 复选框（默认关闭） / 读取 / 解码 / 取消 / 用时 / text（主信道）+ id（二次信道，可选） / 错误回执（过大 / 超时 / 通用失败 / 读取或发送失败 / Worker 创建失败） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/dominoex_decoder/{dominoex_decoder_page,dominoex_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/app/src/codec_modes.rs · public/decode-worker.js + public/dominoex-worker/* · data/i18n/{zh,en,es}/tools.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；ID 为空时整行不渲染 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · IFK+ WEAK SIGNAL |
| 主张（h1） | DominoEX 解码器 |
| 副题 | 上传 DominoEX 录音（WAV），在浏览器里离线解码出文本 |
| 导语 / 边界说明 | 本页只做「选子模式 → 选 FEC → 选 WAV → 读取 → 解码 → 读文本」：没有播放、剪辑、下载、历史或服务端上传；解码结果只来自所选录音。页尾没有自测、相关主题或溯源行（路由未登记）。 08 只是 DominoEX 8 的短写，不是频率；阶梯只表示增量频移的形态，不表示各子模式的相对速度。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 数字模式知识 |
| 页头读数 | 6 子模式· 2 档 FEC· 5 状态· 8 MiB 上限 |
| 页头右栏仪器 | 正文：「IFK+ 收信 / WEAK SIGNAL 6 CH SUBMODE 08 DEFAULT READY 08 16 11 04 22 05 IFK+ 阶梯 · 形态示意 · 非实测频谱 子模式6 FEC 档2 上限8 MiB 音频上传0」；注记：「08 只是 DominoEX 8 的短写，不是频率；阶梯只表示增量频移的形态，不表示各子模式的相对速度。」 |

本页由 3 个结构块组成，主要面板：01 调谐 / SETUP、02 收件口 / INTAKE、03 结果 / RESULT、回执 / RECEIPTS。

**01 调谐 / SETUP** · 6 子模式 · 2 档 FEC · 2 条必须一致
- 正文：「子模式 SUBMODE · 6 选 1」
- 条目行（6 条）：DominoEX 8 / DominoEX 16 / DominoEX 11 / DominoEX 4 等 6 项
- 注记：「必须与录音所用的子模式一致；不确定时从 DominoEX 8 试起。」
- 注记：「产品仍是一个选择框；这里把 6 个选项摊开，方便对照录音。顺序即 DOMINOEX_MODES 顺序，不按速度重排。」
- 正文：「FEC 模式（MultiPSK 兼容） CHECKBOX · 2 态」
- 条目行（2 条）：关闭 / 开启
- 注记：「卷积码纠错 + 交织，速度减半；调制听起来完全一样，必须与发送端一致 —— 解出乱码时切换一下再试。」
- 条目行（3 条）：MATCH / 子模式 / FEC
- 注记：「FEC 不改变调制，听不出来；发送端开没开只能由用户选，解出乱码时切换再试。」
- 注记：「两条设置都必须与发送端一致；本页不猜发送端的子模式，也不自动尝试 FEC。」

**02 收件口 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择一段 DominoEX 录音 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 8 MiB」
- 标签：WAV / ≤ 8 MiB / 本机解码
- 正文：「上传一段 DominoEX 录音（IFK+ 增量频移键控弱信号模式）。默认按无 FEC 解码；对方开了 FEC 时请勾选下面的「FEC 模式」。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 注记：「产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取和解码都显示已用时与取消，取消后回到空闲。」

**并排面板（第 3 组）**

**03 结果 / RESULT** · 结果态 · 替换输入区
- 正文：「输入文件 / INPUTrecording.wav 结果」
- 操作：解码其他文件
- 正文：「TRANSCRIPT / 主信道 保留换行 · 长行断行 （示例文本 · 非真实解码结果） 第一行按原样保留换行 第二行较长时在窄屏断行，不横向滚动 二次信道（ID 信标） 〔示例 ID〕 ID 为空时整行不出现」
- 条目行（2 条）：主信道文本 / 二次信道（ID 信标）
- 注记：「文件名、正文与可选 ID 都来自 Worker；这里用 recording.wav 与示例文本只画版式，不写入产品。没有复制 / 下载 / 分享按钮。」

**回执 / RECEIPTS** · 3 种页面回执 · 2 种会话回执
- 卡片（3 张）：文件过大 / 解码超时 / 解码失败
- 条目行（3 条）：会话级 / SESSION / 读取 / 发送失败 / Worker 未创建
- 标签：Web Worker / 音频不上传 / 8 MiB 上限
- 注记：「页面回执逐字来自 tools.json；会话回执来自 DecodeSession。文件过大在读取前拦截，其余回执共用同一个错误位；Worker 的具体错误串也走这里。页面不提供重试按钮，重新选择文件即可。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_dominoex_decode`（[pg_dominoex_decode.js](../modern/s9/src/pages/pg_dominoex_decode.js)）；对应重设计文档 [`s9-dominoex-page-redesign.md`](../modern/s9-dominoex-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张说明卡 + 一张参数 / 上传卡」改成一座 IFK+ 弱信号收信台（WEAK-SIGNAL RECEIVE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置文本；读取 / 解码失败显示错误；ID 为空时整行不渲染

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/dominoex-decode` 条目为 `custom: true`，页面文件 [`press/pages/dominoex-decode.js`](press/pages/dominoex-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
