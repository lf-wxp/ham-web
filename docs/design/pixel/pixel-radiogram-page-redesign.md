# PIXEL PRESS · NTS Radiogram / ICS-213 报文页面设计（`/radiogram`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/radiogram` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/radiogram.js`](press/pages/radiogram.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/radiogram` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/radiogram` |
| 注册表标题 | NTS Radiogram / ICS-213 |
| 页头标题 | NTS Radiogram / ICS-213 报文 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_radiogram`（key `operating`） |
| 数据来源 | ham_web_core::radiogram_knowledge::{RADIOGRAM_CONCEPTS, NTS_PREAMBLE_FIELDS, PRECEDENCE_TABLE, HX_TABLE, ICS213_FIELDS, RADIOGRAM_TIPS} · data/knowledge-i18n/{en,es}/radiogram_knowledge.json |
| 可得状态 | 编译期静态数据 · 本地可得 |
| 空态策略 | 6 组常量恒非空；不画骨架 / 空 / 错误态 |
| 页面实现 | [`press/pages/radiogram.js`](press/pages/radiogram.js) · [`../modern/s9/src/pages/pg_radiogram.js`](../modern/s9/src/pages/pg_radiogram.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；中文原文经 kt_tracked 挂知识库词典。页面签名是 Tools（/radiogram 在 interaction.rs 的 Tools::paths），但本页没有输入 / 生成 / Worker；生成与校验在 /tools#radiogram。topic_quiz::page_top 与 related::RELATED 均未登记本页，页尾不追加自测 / 相关主题。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条概念 / 8 个报头字段（6 必填含 1 自动 + 2 可选） / 4 档优先级 / 7 条处理指令 HX / 8 个 ICS-213 字段 / 4 条操作口径 | ham_web_core::radiogram_knowledge::{RADIOGRAM_CONCEPTS, NTS_PREAMBLE_FIELDS, PRECEDENCE_TABLE, HX_TABLE, ICS213_FIELDS, RADIOGRAM_TIPS} · data/knowledge-i18n/{en,es}/radiogram_knowledge.json | 编译期静态数据 · 本地可得 |
| 空态策略 | 6 组常量恒非空；不画骨架 / 空 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / RADIOGRAM |
| 主张（h1） | NTS Radiogram / ICS-213 报文 |
| 副题 | 两种应急报文的格式与读法 |
| 导语 / 边界说明 | NTS 走业余网络的长距离转发；ICS-213 走现场指挥单元的书面往来。两套格式不互通。需要填写并生成报文？报文生成器 在 /tools#radiogram，本页只做格式与读法。 样例报头 · 正文 7 组 2 种格式 · 8 个报头字段 · 4 档优先级 · 7 条 HX · 8 个 ICS-213 字段 · 4 条操作口径 |
| 标签行 | STATIC · 编译期 / SIG · TOOLS |
| 页头右栏仪器 | 注记：「样例报头 · 正文 7 组」 |

本页由 7 个结构块组成，主要面板：两种格式 / TWO FORMATS、NTS 报文结构 / MESSAGE ANATOMY、报头字段 / PREAMBLE FIELDS、优先级 / PRECEDENCE、处理指令 HX / HANDLING、ICS-213 字段 / ICS FORM。

**无标题面板**
- 正文：「报文 / INDEX」
- 条目行（6 条）：01 两种格式 / 02 NTS 结构 / 03 报头字段 / 04 优先级 等 6 项

**两种格式 / TWO FORMATS** · 2 种 · 一套网络转发，一套现场书面
- 正文：「ARRL · NTS 01」
- 小标题：NTS Radiogram
- 正文：「ARRL 国家流量系统（NTS）的标准无线电报格式：固定报头（preamble）+ 收件人地址 + 正文 + 签名，正文前后各有一个 BT（语音里说 BREAK）分隔，靠「检查」（check）字段让收报站核对抄收是否漏字。」
- 对照 / 词条（2 条）：结构 / 用于
- 正文：「读报文结构 不互通 FEMA · ICS 02」
- 小标题：ICS-213
- 正文：「FEMA 事件指挥系统（ICS）的通用消息表：九宫格式的字段表，供现场各指挥单元之间传递书面消息，与 NTS Radiogram 是两套并行的格式。」
- 对照 / 词条（2 条）：结构 / 用于
- 正文：「读字段表」
- 注记：「ICS-213 面向现场指挥单元之间的书面往来，NTS Radiogram 面向业余网络的长距离传递，两者不互通。」

**NTS 报文结构 / MESSAGE ANATOMY** · 4 段 · 样例 7 组
- 正文：「READ / 报头 → 地址 → BT → 正文 → BT → 签名」
- 标签：SAMPLE · 非实测
- 正文：「01 报头 PREAMBLE」
- 条目行（8 条）：编号NUMBER / 优先级PRECEDENCE / 处理指令HX / 台站STATION 等 8 项
- 注记：「可选字段留空时直接跳过；除「检查」外，其余字段在转发过程中不得更改。」
- 正文：「02 地址 ADDRESS JOHN SMITH123 MAIN ST」
- 注记：「地址块在报头之后、正文之前；它不属于报头字段表。」
- 正文：「BT BT 语音读 BREAK · 不算 1 组 03 正文 TEXT」
- 条目行（7 条）：1 词 / 2 词 / 3 词 / 4 词 等 7 项
- 注记：「X 是句号；它算 1 组，且不能做正文的最后一组。」
- 正文：「BT BT 语音读 BREAK · 不算 1 组 04 签名 SIGNATURE ARRL HEADQUARTERS 检查 / CHECK 7 5 词 + 1 X + 1 数字组」
- 条目行（3 条）：怎么数 / 数哪里 / X 的规则
- 注记：「「检查」是 NTS 报文的核心：正文写好后点数填进报头，收报站抄完再点一遍，不同即知道抄漏了。」
- 正文：「原文 正文每个「组」（词 / 数字 / 混合 / 拼出的标点词）算 1；句号写成字母 X，X 本身也算 1 组，且不能做正文的最后一组；正文前后的 BT（语音里的 BREAK）不算。」
- 注记：「报头槽位 01–08 按字段顺序排列；03 处理指令与 07 时间是可以整段省略的可选字段。」

**报头字段 / PREAMBLE FIELDS** · 8 个字段 · 6 必填（含 1 自动） · 2 可选
- 正文：「第一行：编号、优先级、处理指令（可选）、台站、检查、地点、时间（可选）、日期。除「检查」外，其余字段在转发过程中不得更改。」
- 注记：「必填 5 自动 1 可选 2」
- 条目行（8 条）：编号 / 优先级 / 处理指令 / 台站 等 8 项
- 注记：「「检查」不是手工填的：正文写好后点数，把结果填进报头；它仍属于必填字段。」

**优先级 / PRECEDENCE** · 4 档 · 紧急必须写全称
- 正文：「紧急 EMERGENCY / 优先 P / 福利 W / 常规 R 四档，决定报文在网络里的传递优先权；紧急在报头里必须拼写全称，不写缩写。 E 紧急 EMERGENCY 报头写全称 · 不写 E 涉及生命财产即时危险，其他流量一律让路。报头里写全称 EMERGENCY，不写 …」
- 注记：「优先级按实际紧急程度填，不要滥用「紧急」——应急网络靠这四档分配资源。」

**处理指令 HX / HANDLING** · 7 条 · 可选 · 写在优先级与台站之间
- 正文：「可选的投递方式指令（HXA–HXG），如电话投递、限时取消、回报收到时间等。」
- 条目行（7 条）：HXA 授权在指定英里数内用电话投递。 / HXB 指定小时数内未送达则取消。 / HXC 回报收到日期与时间。 / HXD 回报经手转发站的身份。 等 7 项
- 注记：「HX 是报头里的可选字段；7 条按 HXA–HXG 顺序排列，数据顺序照录。」

**ICS-213 字段 / ICS FORM** · 8 个字段 · 事件名称可选
- 正文：「FEMA 事件指挥系统（ICS）的通用消息表：九宫格式的字段表，供现场各指挥单元之间传递书面消息，与 NTS Radiogram 是两套并行的格式。 FEMA · ICS-213 通用消息表 / GENERAL MESSAGE 8 FIELDS」
- 条目行（8 条）：INCIDENT NAME 事件名称 可选 / TO 收件人 To / FROM 发件人 From / SUBJECT 主题 Subject 等 8 项
- 注记：「ICS-213 面向现场指挥单元之间的书面往来，NTS Radiogram 面向业余网络的长距离传递，两者不互通。」
- 正文：「打开报文生成器」
- 注记：「/tools#radiogram · 生成 / 校验 / 复制都在那一页」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_radiogram`（[pg_radiogram.js](../modern/s9/src/pages/pg_radiogram.js)）；对应重设计文档 [`s9-radiogram-page-redesign.md`](../modern/s9-radiogram-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`06` 的依据保持。

> 现代风参考要点：把「六张同权卡片」改造成一座报文台（MESSAGE DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：6 组常量恒非空；不画骨架 / 空 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/radiogram` 条目为 `custom: true`，页面文件 [`press/pages/radiogram.js`](press/pages/radiogram.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
