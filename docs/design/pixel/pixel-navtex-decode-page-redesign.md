# PIXEL PRESS · NAVTEX 解码器页面设计（`/navtex-decode`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/navtex-decode` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/navtex-decode.js`](press/pages/navtex-decode.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/navtex-decode` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/navtex-decode` |
| 注册表标题 | NAVTEX 解码器 |
| 页头标题 | NAVTEX 解码器 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_navtex_decode`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/navtex_decoder/{navtex_decoder_page,navtex_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · public/decode-worker.js + public/navtex-worker/* · data/i18n/{zh,en,es}/{tools,radio}.json |
| 可得状态 | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置报文；读取 / 解码失败显示错误；0 条只显示摘要、不补卡 |
| 页面实现 | [`press/pages/navtex-decode.js`](press/pages/navtex-decode.js) · [`../modern/s9/src/pages/pg_navtex_decode.js`](../modern/s9/src/pages/pg_navtex_decode.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；上传、读取与解码都在本机，音频不出浏览器。报头拆分、错误率、门限条与 ■ 高亮是设计板呈现派生，Worker 返回的 transmitter / category / serial / text / corrected / errors / chars / accepted 不改写；示例报文是设计板示意样本，不是产品预置数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 1 个 WAV 拖放口（≤ 8 MiB） / 读取 / 解码 / 取消 / 用时 / 报文列表（B1 / B2 / B3B4 + 正文） / 字符 / 修正 / 错误 / accepted / 错误回执（过大 / 读取失败 / Worker / 超时 / 通用 / 无信号） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/app/src/pages/navtex_decoder/{navtex_decoder_page,navtex_worker}.rs · crates/app/src/decode_session.rs · crates/app/src/ui/file_drop_zone.rs · public/decode-worker.js + public/navtex-worker/* · data/i18n/{zh,en,es}/{tools,radio}.json | 本机文件 + Web Worker · 结果随上传文件可得；音频不上传 |
| 空态策略 | 未选文件时不预置报文；读取 / 解码失败显示错误；0 条只显示摘要、不补卡 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / DECODE · MARITIME TELEX |
| 主张（h1） | NAVTEX 解码器 |
| 副题 | 上传 NAVTEX 录音（WAV），在浏览器里离线解码出海事安全报文 |
| 导语 / 边界说明 | 本页只做上传 → 读取 → 解码 → 报文四步：没有频点、增益或阈值参数；文件读取与解码都在本机，音频不出浏览器。 518 / 490 kHz 与 SITOR-B 取自页面说明；100 波特 FSK 与 FEC 双副本取自 NAVTEX 发端说明。波形只表示形态，不是实测频谱。 1 个上传口 · 5 种状态 · 8 MiB 上限 |
| 标签行 | LOCAL · 本机 / SIG · LAB |
| 页头操作 | 数字模式知识 |
| 页头右栏仪器 | 正文：「海岸收信 / COASTAL RX SITOR-B 518kHz 490kHz RECEIVE 100 波特 FSK · FEC 双副本 上传口1 状态5 上限8 MiB 外传0」；注记：「518 / 490 kHz 与 SITOR-B 取自页面说明；100 波特 FSK 与 FEC 双副本取自 NAVTEX 发端说明。波形只表示形态，不是实测频谱。」 |

本页由 2 个结构块组成，主要面板：01 收件口 / INTAKE、02 结果 / MESSAGES、03 报文读法 / HOW TO READ。

**01 收件口 / INTAKE** · 空闲 · 读取 · 解码 · 错误
- 正文：「选择一段 NAVTEX 录音」
- 注记：「点击选择或拖拽音频文件到此处」
- 标签：WAV / ≤ 8 MiB / 本机解码
- 正文：「上传一段 NAVTEX 录音（518/490 kHz 海事安全电传，SITOR-B 前向纠错）。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。」
- 卡片（3 张）：读取 / READING / 解码 / DECODING / 错误 / ERROR
- 注记：「空闲态是唯一可操作控件；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。取消后回到空闲，错误态保留输入区。」

**并排面板（第 2 组）**

**02 结果 / MESSAGES** · 2 条报文 · 1 通过 / 1 未通过
- 正文：「输入文件 / INPUTnavtex.wav 解出 2 条报文1 通过 · 1 未通过」
- 操作：解码其他文件
- 卡片（2 张）：报文 01 / 报文 02
- 注记：「文件名、条数、通过 / 未通过与每条统计来自解码结果；正文里的 ■ 是 Worker 给出的未纠正字符占位。示例报文只用于画版式，不写入产品。」

**03 报文读法 / HOW TO READ** · 只解释结果字段
- 正文：「报头 / HEADER F A 79」
- 条目行（3 条）：NAVTEX 台站字母 / NAVTEX 电报类型 / NAVTEX 序号
- 正文：「验收 / GATE 错误率 < 4% 通过 错误率 = 错误 / 字符；每条的「通过 / 未通过」仍取 Worker 的 accepted。 未纠正字符：两个副本都无效时保留，计入「错误」。」
- 标签：Web Worker / 音频不上传 / 8 MiB 上限
- 注记：「字段名逐字来自 tools.navtex-{station,kind,serial}；门限条与 ■ 解释来自解码器规则，不新增数据、不改写 accepted。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_navtex_decode`（[pg_navtex_decode.js](../modern/s9/src/pages/pg_navtex_decode.js)）；对应重设计文档 [`s9-navtex-decode-page-redesign.md`](../modern/s9-navtex-decode-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「两块上下堆叠的通用卡片」改成一座海岸电传收信台（COASTAL TELEX DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选文件时不预置报文；读取 / 解码失败显示错误；0 条只显示摘要、不补卡

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/navtex-decode` 条目为 `custom: true`，页面文件 [`press/pages/navtex-decode.js`](press/pages/navtex-decode.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
