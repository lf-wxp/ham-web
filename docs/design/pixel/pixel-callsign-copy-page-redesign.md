# PIXEL PRESS · 呼号抄收训练页面设计（`/callsign-copy`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/callsign-copy` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/callsign-copy.js`](press/pages/callsign-copy.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/callsign-copy` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/callsign-copy` |
| 注册表标题 | 呼号抄收 |
| 页头标题 | 呼号抄收训练 |
| 分组 / 签名 | 工具与实时 / `index` |
| 现代风页面板 | `pg_callsign_copy`（key `toolTrain`） |
| 数据来源 | crates/app/src/pages/callsign_copy.rs · crates/core/src/phonetic.rs::PHONETIC · read_char · morse::code_of · speech.rs::speak_en · morse_audio.rs::play_morse · localStorage 不写入 |
| 可得状态 | 本地交互 · 编译期静态表 + 浏览器语音 / Web Audio；计数只在内存，刷新清零 |
| 空态策略 | 计数从 0 起、没有加载态；呼号由交互生成，未核对时槽位显示问号；语音合成 / Web Audio 失败只留文字回执 |
| 页面实现 | [`press/pages/callsign-copy.js`](press/pages/callsign-copy.js) · [`../modern/s9/src/pages/pg_callsign_copy.js`](../modern/s9/src/pages/pg_callsign_copy.js) 的像素风重排 |

> 口径：不写 URL、不读 storage、不发请求；呼号每次下一题随机，设计板固定样本 BG1ABC。核对后展开拼读串 / 点划带是教学反馈提案，产品当前只显示「正确 / 答案是」。页尾未登记自测（topic_quiz::TOPIC_TOPS）与相关主题（related::RELATED），均为 0 块；无 ProvenanceNote。产品签名 PageSignature::Index，板签名按此覆盖。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 随机呼号（B + 字母 + 分区数字 + 2–3 位后缀） / 字母解释法 / 摩尔斯两种音源 / WPM 5–40（默认 15，仅 CW 生效） / 输入抄写与判定式核对 / 已练 / 正确 / 连对三个内存计数 / 26 字母 + 10 数字速查 | crates/app/src/pages/callsign_copy.rs · crates/core/src/phonetic.rs::PHONETIC · read_char · morse::code_of · speech.rs::speak_en · morse_audio.rs::play_morse · localStorage 不写入 | 本地交互 · 编译期静态表 + 浏览器语音 / Web Audio；计数只在内存，刷新清零 |
| 空态策略 | 计数从 0 起、没有加载态；呼号由交互生成，未核对时槽位显示问号；语音合成 / Web Audio 失败只留文字回执 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TRAIN / CALLSIGN COPY |
| 主张（h1） | 呼号抄收训练 |
| 副题 | 听字母解释法或摩尔斯电码拼读，抄收呼号 · 判定式核对 |
| 导语 / 边界说明 | SCOPE 只练逐字符听抄：不查呼号归属、不做竞赛交换、不写本地存档；与 /morse 的 Koch / 竞赛模拟分工不同。 随机呼号 · 浏览器语音 / Web Audio 2 音源 · 5–40 WPM · 6 字符样本 |
| 标签行 | LOCAL · 内存态 / SIG · INDEX |
| 页头右栏仪器 | 注记：「随机呼号 · 浏览器语音 / Web Audio」 |

本页由 4 个结构块组成，主要面板：01 音源与参数 / SOURCE、02 抄收台 / COPY DESK、本机计数 / SESSION、03 拼读速查 / REFERENCE。

**01 音源与参数 / SOURCE** · 字母解释法 · 摩尔斯电码 · 5–40 WPM
- 操作：字母解释法 / 摩尔斯电码
- 注记：「速度 / WPM」
- 操作：− / +
- 注记：「15 WPM · 仅摩尔斯模式生效」
- 注记：「呼号由本地随机生成：B + 字母 + 分区数字 + 2–3 位后缀；本板固定为样本，不写 URL / 存储。」

**02 抄收台 / COPY DESK** · 听音 → 抄写 → 核对 → 下一题
- 注记：「状态」
- 正文：「待播放」
- 注记：「先点播放，再抄写；核对后展开对照。」
- 正文：「01 ? Bravo 02 ? Golf 03 ? One 04 ? Alfa 05 ? Bravo 06 ? Charlie」
- 操作：播放拼读 / 重播 / 核对 / 下一题
- 正文：「呼号输入 忽略空格、连字符与斜杠；字母自动按大写核对。 — 你抄的 — 核对后显示正确答案」

**并排面板（第 3 组）**

**本机计数 / SESSION** · 内存态 · 刷新清零
- 读数（3 项）：0 / 0 / 0
- 注记：「正确率与连对只在本轮内存累加；本板固定样本，产品每次下一题随机换呼号。」

**无标题面板**
- 注记：「核对后展开 / REVEAL」
- 正文：「BG1ABC」
- 条目行（2 条）：核对后展开拼读串 / 核对后展开点划带
- 注记：「本区是教学反馈提案：产品当前核对后只显示「正确 / 答案是」，不展示拼读串与点划带。」

**03 拼读速查 / REFERENCE** · 26 字母 + 10 数字 · 与 /phonetic 同源
- 条目行（26 条）：A Alfa AL FAH / B Bravo BRAH VOH / C Charlie CHAR LEE / D Delta DELL TAH 等 26 项
- 注记：「数字读法 / DIGITS」
- 正文：「0Zero1One2Two3Three4Four5Five6Six7Seven8Eight9Niner」
- 注记：「数据快照来自 crates/core/src/phonetic.rs 与 callsign_copy.rs::read_char；产品不翻译代表单词，9 读 Niner。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_callsign_copy`（[pg_callsign_copy.js](../modern/s9/src/pages/pg_callsign_copy.js)）；对应重设计文档 [`s9-callsign-copy-page-redesign.md`](../modern/s9-callsign-copy-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张训练卡 + 一个折叠速查」改成一座抄收台（COPY DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：计数从 0 起、没有加载态；呼号由交互生成，未核对时槽位显示问号；语音合成 / Web Audio 失败只留文字回执

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/callsign-copy` 条目为 `custom: true`，页面文件 [`press/pages/callsign-copy.js`](press/pages/callsign-copy.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
