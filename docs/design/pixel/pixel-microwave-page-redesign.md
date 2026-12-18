# PIXEL PRESS · 微波通信页面设计（`/microwave`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/microwave` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/microwave.js`](press/pages/microwave.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/microwave` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/microwave` |
| 注册表标题 | 微波通信 |
| 页头标题 | 微波通信 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_microwave`（key `equipment`） |
| 数据来源 | ham_web_core::microwave::{MICROWAVE_BANDS, MICROWAVE_CONCEPTS, MICROWAVE_TIPS} · data/knowledge-i18n/{en,es}/microwave.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（microwave_data_populated 断言：波段 ≥ 3 / 概念与要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/microwave.js`](press/pages/microwave.js) · [`../modern/s9/src/pages/pg_microwave.js`](../modern/s9/src/pages/pg_microwave.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；3 波段、3 概念与 3 条要点逐字照录 core，中文经知识库词典翻译（15 条，频率与波长按原文）。频率尺、链路剖面、三枚要点字形与摘词 chips 是呈现派生，原文整句仍在各条里；示意图不标口径、增益、功率、距离或频点读数。页尾自测 3 题（/microwave → 频率）与相关主题 3 条由路由外壳追加，不属于本页数据契约；MicrowavePage 未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 条微波频段（波段 / 频率 / 说明） / 3 条核心概念（术语 + 说明） / 3 条操作要点 / 频率尺 / 链路剖面 / 三枚要点字形（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 9 条 | ham_web_core::microwave::{MICROWAVE_BANDS, MICROWAVE_CONCEPTS, MICROWAVE_TIPS} · data/knowledge-i18n/{en,es}/microwave.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（microwave_data_populated 断言：波段 ≥ 3 / 概念与要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MICROWAVE / LINK BENCH |
| 主张（h1） | 微波通信 |
| 副题 | 10GHz+ · 抛物面天线 · 波导 |
| 导语 / 边界说明 | 只读速查：先按波长选一段（3cm / 1.2cm / 6mm），再认抛物面、波导与对准三件事，最后按「先对准、再发射」开台。本页不接仪器、不算链路预算，也不给口径与增益读数；页尾自测 3 题与相关主题 3 条由路由外壳追加。 SCOPE本页只解释三段微波频段、抛物面链路与三条操作要点；完整波段规划属于 /bandplan，业余卫星属于 /satellites，天线阵列属于 /antenna-array。 3 波段 · 3 概念 · 3… |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 读法顺序 | 01 选波段 → 02 认链路 → 03 先对准再发射 |
| 页头右栏仪器 | 正文：「点对点链路 / LINKSCHEMATIC · 示意」；像素化 SVG 图形：「点对点链路示意：左侧 A 台与右侧 B 台各一台抛物面，中间是窄波束，波束上方有一个对准点；只画关系，不标距离、增益、功率或频点读数。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；条目行（3 条）：波段 / 窄波束 / 先对准；注记：「只画两台抛物面之间的窄波束与对准点；不标距离、增益、功率或频点之外的读数。」 |

本页由 4 个结构块组成，主要面板：01 波段梯 / BAND LADDER、02 抛物面链 / DISH CHAIN、03 开台三则 / OPERATING。

**自由区块（无面板外壳）**
- 读数（4 项）：波段 段 / 核心概念 条 / 操作要点 条 / 原文 段

**01 波段梯 / BAND LADDER** · 微波频段 · 3 段 · 波长 → 频率 → 用法 · 原文照录
- 正文：「从 3cm 到 6mm：波长越短，频率越高。三段依次落在 10 / 24 / 47 GHz 附近；频率尺只标先后位置，右侧每行给原文的频率范围与用法。」
- 正文：「频率尺 / FREQUENCY 8–52 GHz · 线性刻度 · 示意」
- 图示 / 图形：「频率尺示意：3cm 波段约在 10GHz、1.2cm 波段约在 24GHz、6mm 波段约在 47GHz；刻度只标位置，不按带宽画宽度。」
- 注记：「三段按中心频率落位；刻度为示意，不按带宽比例画宽度。」
- 条目行（3 条）：3cm / 1.2cm / 6mm
- 注记：「3 行 × 3 字段逐字照录 ham_web_core::microwave::MICROWAVE_BANDS；频率尺按原文范围的中心频率落位，刻度是示意，不按带宽比例画宽度；chips 只截原句里出现的词，整句仍在行内。」

**02 抛物面链 / DISH CHAIN** · 核心概念 · 3 条 · 抛物面 → 波导 → 对准 · 原文照录
- 正文：「一条微波链路的三件事：抛物面把电波聚焦成窄波束，波导把设备接到馈源，窄波束再精确对准对方。左侧剖面只画这三步的位置关系，右侧三条原文逐字保留。」
- 正文：「链路剖面 / LINK SECTIONSCHEMATIC · 示意」
- 像素化 SVG 图形：「链路剖面示意：抛物面把馈源电波聚焦成窄波束，波导从设备接到馈源，波束指向右侧对准点；只画关系，不标口径、增益、功率、距离或频点读数。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「抛物面 · 聚焦 波导 · 馈线 对准 · 方向」
- 注记：「只画「抛物面聚焦 → 波导馈线 → 窄波束指向对方」的关系；不标口径、增益、功率、距离或频点读数。」
- 条目行（3 条）：抛物面天线 / 波导 / 对准
- 注记：「3 条概念逐字照录 ham_web_core::microwave::MICROWAVE_CONCEPTS；「高增益 · 窄波束」「损耗大 · 代替同轴电缆」「信标 · 功率计」只摘原文里的词。链路剖面是呈现派生，不补口径、增益、功率、距离或频点读数。」

**03 开台三则 / OPERATING** · 操作要点 · 3 条 · 顺序 / 口径 / 边界 · 原文照录
- 正文：「三条要点各自独立：第一条是开台顺序，第二条按距离选口径，第三条划出使用场景与安全边界。标题只摘原句里的词，正文整句照录。」
- 正文：「01 AIM FIRST」
- 小标题：先对准再发射
- 正文：「先对准再发射，用对方信标或场强仪辅助对准。 信标场强仪先对准再发射 02 APERTURE」
- 小标题：短距小口径 · 长距大口径
- 正文：「短距离（数十 km）用小型抛物面即可，长距离需更大口径。 数十 km小型抛物面更大口径 03 LOCAL & SAFETY」
- 小标题：本地实验 · 注意功率与安全
- 正文：「微波多用于本地竞赛与实验，注意功率与安全。 本地竞赛与实验功率与安全」
- 注记：「3 条逐字照录 ham_web_core::microwave::MICROWAVE_TIPS；标题与 chips 只从原句摘词，不补推荐口径、功率上限或作用距离。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_microwave`（[pg_microwave.js](../modern/s9/src/pages/pg_microwave.js)）；对应重设计文档 [`s9-microwave-page-redesign.md`](../modern/s9-microwave-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三张等权文本卡」改成一座微波链路台（MICROWAVE LINK BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（microwave_data_populated 断言：波段 ≥ 3 / 概念与要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/microwave` 条目为 `custom: true`，页面文件 [`press/pages/microwave.js`](press/pages/microwave.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
