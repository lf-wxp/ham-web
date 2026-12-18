# PIXEL PRESS · Feld Hell 解码器页面设计（`/hell-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/hell-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/hell-decode.js`](press/pages/hell-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/hell-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/hell-decode` |
| 注册表标题 | Feld Hell 解码器 |
| 页头标题 | Feld Hell 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_hell_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/hell_decoder/{hell_decoder_page,hell_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/hell/src/lib.rs · public/decode-worker.js + public/hell-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；取消不留下文件名 / 结果 / 错误 |
| 页面实现 | [`press/pages/hell-decode.js`](press/pages/hell-decode.js) · [`../modern/s9/src/pages/pg_hell_decode.js`](../modern/s9/src/pages/pg_hell_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。信号口径、7×7 字形窗、三态快照、纸带与前提行是设计板呈现派生，Worker 返回的 text 不改写；示例文件名与示例文本是设计板示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 8 MiB） / 读取 / 解码 / 取消 / 已用时 / text（唯一结果字段；无参数） / 错误回执（过大 / 超时 / 通用失败 / 无信号 / 读取发送 / Worker 未创建 / WAV 解析） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/hell_decoder/{hell_decoder_page,hell_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · crates/hell/src/lib.rs · public/decode-worker.js + public/hell-worker/* · data/i18n/{zh,en,es}/{tools,common,radio}.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置文本；读取 / 解码失败显示错误；取消不留下文件名 / 结果 / 错误 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · HELLSCHREIBER |
| 主张（h1） | Feld Hell 解码器 |
| 副题 | 上传 Feld Hell 录音（WAV），在浏览器里离线解码出文本（AM 点阵、7×7 网格） |
| 导语 / 边界说明 | 本页只做「选 WAV → 读取 → 解码 → 读文本」四步：没有频率、增益或阈值参数；文件读取与解码都在本机，音频不出浏览器。页尾没有自测、相关主题或溯源行（路由未登记）。 980 Hz / 122.5 像素/秒 / 7×7 网格取自页面说明；5×7 是本站自绘字库，不是标准 Hell 字库。口径是只读说明，不是可调参数。 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 数字模式速查 |
| 页头读数 | 1 个上传口· 5 种状态· 8 MiB 上限 |
| 页头右栏仪器 | 正文：「信号口径 / SIGNAL AM · OOK CARRIER 980Hz RECEIVE 开关键控 · 形态示意 · 非实测频谱」；条目行（4 条）：122.5 /s / 7×7 / 5×7 / 0；注记：「980 Hz / 122.5 像素/秒 / 7×7 网格取自页面说明；5×7 是本站自绘字库，不是标准 Hell 字库。口径是只读说明，不是可调参数。」 |

本页由 2 个结构块组成，主要面板：01 收件口 / INTAKE、02 结果 / RESULT、03 读法 / HOW IT READS。

**01 收件口 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择一段 Feld Hell 录音 点击选择或拖拽音频文件到此处 WAV · 单文件 · ≤ 8 MiB」
- 标签：WAV / ≤ 8 MiB / 本机解码
- 正文：「上传一段 Feld Hell 录音（AM、980 Hz 载波、122.5 像素/秒）。字库是本站自绘的 5×7 点阵、并假设字符边界对齐，标准 Hell 字库的真实录音可能解不出来。」
- 注记：「产品只接受 audio/wav / .wav；没有播放、剪辑、录音或批量上传。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作区；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。读取与解码都显示已用时与取消，取消后回到空闲；错误态保留输入区。」

**并排面板（第 2 组）**

**02 结果 / RESULT** · 结果态 · 替换输入区
- 正文：「输入文件 / INPUThell-sample.wav 已解码」
- 操作：解码其他文件
- 正文：「TRANSCRIPT / 解码纸带 原样输出 · 保留换行 · 长行断行 CQ CQ DE BG1AAA」
- 注记：「文件名、正文与「已解码」状态都来自 Worker 与页面；hell-sample.wav 与示例文本只用于画版式。没有复制 / 下载 / 分享按钮。」

**03 读法 / HOW IT READS** · 5×7 字库 · 7×7 网格
- 注记：「GLYPH / 5×7」
- 正文：「5×7 字形嵌入 7×7 网格 左右各空一列；解码按 7×7 网格逐像素判读。字形窗只是示意，不是解码中间结果。」
- 条目行（3 条）：字库 / 边界 / 未命中
- 正文：「标准 Hell 字库的真实录音可能解不出来；换字库与列相位搜索不在本页范围。」
- 注记：「字形窗是呈现示意，不是解码中间结果；? 与无信号门限来自解码器规则，不改写正文。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_hell_decode`（[pg_hell_decode.js](../modern/s9/src/pages/pg_hell_decode.js)）；对应重设计文档 [`s9-hell-decoder-page-redesign.md`](../modern/s9-hell-decoder-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「两块上下堆叠的通用卡片」改成一座点阵传真台（HELL TAPE DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置文本；读取 / 解码失败显示错误；取消不留下文件名 / 结果 / 错误

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/hell-decode` 条目为 `custom: true`，页面文件 [`press/pages/hell-decode.js`](press/pages/hell-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
