# PIXEL PRESS · 接地与防雷页面设计（`/grounding`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/grounding` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/grounding.js`](press/pages/grounding.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/grounding` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/grounding` |
| 注册表标题 | 接地与防雷 |
| 页头标题 | 接地与防雷 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_grounding`（key `advanced`） |
| 数据来源 | ham_web_core::grounding::{GROUND_TYPES（5 条 × 2）, GROUNDING_PRACTICE（4 条 × 2）, SURGE_DEVICES（3 条 × 2）, GROUNDING_TIPS（5 条）} · data/knowledge-i18n/{en,es}/grounding.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（grounding_data_populated 断言：类型 ≥ 4 / 做法 ≥ 4 / 器件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/grounding.js`](press/pages/grounding.js) · [`../modern/s9/src/pages/pg_grounding.js`](../modern/s9/src/pages/pg_grounding.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；5 类接地、4 种做法、3 种器件与 5 条要点逐字照录 core，中文经知识库词典翻译（29 个译键）。三层分组、T1–T5 / P1–P4 / D1–D3 / S1–S5、接地棒规格读数、拓扑对照、进户链、总图与摘词是呈现派生，原文整句仍在各卡里；规格读数只复述 P1 原句给出的数字，不换算、不新增。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；ground_wave 的 9 种地网类型与 nec 的土壤参数属于 /tools 与 /nec，本页不引入。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 类接地（术语 + 说明） / 4 种接地做法（名称 + 说明） / 3 种防雷器件（名称 + 说明） / 5 条防雷操作要点 / 接地网总图与 1–7 图例（呈现派生） / 接地棒 7 项规格读数（原文摘出） / 两条拓扑原则对照（摘词） / 进户保护链 3 条路径（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::grounding::{GROUND_TYPES（5 条 × 2）, GROUNDING_PRACTICE（4 条 × 2）, SURGE_DEVICES（3 条 × 2）, GROUNDING_TIPS（5 条）} · data/knowledge-i18n/{en,es}/grounding.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（grounding_data_populated 断言：类型 ≥ 4 / 做法 ≥ 4 / 器件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / STATION GROUNDING |
| 主张（h1） | 接地与防雷 |
| 副题 | 射频接地 · 防雷接地 · 浪涌保护 |
| 导语 / 边界说明 | 先按「参考 / 安全 / 拓扑」分清五类接地，再沿进户路径看四种做法与三种器件，最后过五条雷雨操作要点。本页只做速查：不算接地电阻、不选线径、不替代施工与法规要求。 SCOPE本页只做接地与防雷速查；辐射防护属于 /safety，干扰排查属于 /rfi，架设施工属于 /antenna-installation。 5 类接地 · 4 种做法 · 3 种防雷器件 · 5 条操作要点 · 29 段原文 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 读法顺序 | A 分类型 → B 看做法 → C 装器件 → D 守要点 |
| 页头右栏仪器 | 正文：「接地网总图 / GROUNDING非按比例」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「1 2 3 4 5 6 7」；注记：「1避雷针 / 引下线 2天线 / 馈线 3同轴避雷器 4电台 5SPD / 电源 6接地汇流排 · 等电位 7接地棒 / 地网」；注记：「只画相对位置与连接关系；不标接地电阻、线径、埋深或安全距离。」 |

本页由 5 个结构块组成，主要面板：01 接地类型 / GROUND TYPES、02 接地做法 / PRACTICE、03 防雷器件 / SURGE DEVICES、04 操作要点 / OPERATING。

**自由区块（无面板外壳）**
- 读数（5 项）：接地类型 类 / 接地做法 种 / 防雷器件 种 / 操作要点 条 / 原文 段

**01 接地类型 / GROUND TYPES** · 5 类 · 参考 / 安全 / 拓扑 · 原文照录
- 正文：「五类先按作用分三层：参考层只有射频接地；安全层是电源安全接地与防雷接地；拓扑层是单点接地与等电位连接。分层只服务扫读，原文顺序与整句不变。 参考层REFERENCE1 类 T1 RF GROUND」
- 小标题：射频接地 RF Ground
- 正文：「射频参考面 · 降共模电流 为天线系统提供射频参考面，降低共模电流与射频干扰。 安全层SAFETY2 类」
- 卡片（2 张）：电源安全接地 Safety Ground / 防雷接地 Lightning Ground
- 正文：「拓扑层TOPOLOGY2 类」
- 卡片（2 张）：单点接地 Single-Point / 等电位连接 Bonding
- 条目行（3 条）：单点接地 / 等电位连接 / 低频看拓扑，防雷看互联。
- 注记：「5 条术语与说明逐字照录 ham_web_core::grounding::GROUND_TYPES；层名、T1–T5、key 与拓扑对照条是呈现派生。T4 / T5 的整句仍在各自卡内，对照条只摘词。」

**02 接地做法 / PRACTICE** · 4 种 · 棒 / 网 / 等电位 / 线 · 原文照录
- 正文：「四种做法都在回答「怎么把电流送进大地」：棒要打深、网要多点并联、等电位要把设备连到一起、接地线要短而粗。四者是并列做法，不是施工顺序；接地棒的规格读数只从 P1 原句摘出。 P1 GROUND ROD」
- 小标题：接地棒
- 正文：「铜包钢 · 打深 2–3 m · 目标 < 10 Ω」
- 对照 / 词条（7 条）：打入深度 / NEC 最小 / 目标电阻 / 单根 > 25 Ω 等 7 项
- 正文：「打入地下 2–3 米（NEC 要求至少 8 ft ≈ 2.44 m），铜包钢，电阻越低越好（最好 <10Ω）。按 NEC 250.53(A)(2)：单根棒对地电阻 >25Ω 时必须加装第二根，两棒间距 ≥6 ft（≈1.8 m）；若要进一步降低，棒间距应 ≥ 棒长的 2 倍。按…」
- 小标题：地网
- 正文：「多根并联 / 辐射埋设 → 降阻 多根接地棒并联或辐射状埋设导线，进一步降低接地电阻。 P3 BONDING」
- 小标题：等电位连接
- 正文：「电台 / 天调 / 屏蔽层 / 电源负极 → 同一接地点 把电台、天调、馈线屏蔽层、电源负极连到同一接地点。 P4 GROUND CONDUCTOR」
- 小标题：接地线
- 正文：「短 · 粗 · 宽铜编织带 尽量短而粗（宽铜编织带），避免长线在高频下变成电感。」
- 注记：「4 条做法逐字照录 ham_web_core::grounding::GROUNDING_PRACTICE；规格读数、P1–P4 与字形是呈现派生。读数只复述 P1 原文给出的 2–3 m / 8 ft / 25 Ω / 6 ft / 棒长 2 倍 / #6 AWG，不新增土壤…」

**03 防雷器件 / SURGE DEVICES** · 3 种 · 馈线 / 电源 / 手动 · 原文照录
- 正文：「三种器件分别守在三条路径上：馈线进户处串同轴避雷器，电源线接 SPD，电台一侧用接地开关手动切换。进户链只重排原文给出的位置与动作，不表示先后施工顺序。 ENTRY PATH进户保护链3 条路径 · 汇于同一接地 RF 天线→ 馈线→ 同轴避雷器→ 电台 ↓ 泄放至接地 AC …」
- 注记：「三条路径都只是把浪涌或雷击电流引向接地；链上的器件位置与动作来自 03 原文，不表示先后施工顺序。」
- 正文：「D1 COAX ARRESTER」
- 小标题：同轴避雷器
- 对照 / 词条（3 条）：位置 / 动作 / 保护
- 正文：「串接在馈线进户处，把浪涌泄放至接地，保护收信机前端。 D2 SURGE PROTECTIVE DEVICE」
- 小标题：浪涌保护器 SPD
- 对照 / 词条（3 条）：位置 / 动作 / 保护
- 正文：「用于电源线，抑制雷击或电网浪涌对设备的影响。 D3 GROUNDING SWITCH」
- 小标题：接地开关
- 对照 / 词条（3 条）：位置 / 平时 / 雷雨
- 正文：「手动切换式避雷装置：平时接通天线正常通联，雷雨时把馈线从电台一侧断开并短接到地。」
- 注记：「3 种器件逐字照录 ham_web_core::grounding::SURGE_DEVICES；位置 / 动作 / 保护、D1–D3、进户链与字形是呈现派生。本页不写器件型号、通流容量、插入损耗或安装间距。」

**04 操作要点 / OPERATING** · 5 条 · S1–S5 · 原文照录
- 正文：「五条按现场顺序排成一条检查线：雷雨前先断开，进户处就近接地，汇流到同一接地系统，桅杆引下线必须等电位连接，最后是户外架设与倒塔半径。S4 / S5 通栏，其余三条并排。」
- 卡片（5 张）：断开天线与电源 · 不在雷雨中操作 / 同轴避雷器就近接地 · 接地线越短越好 / 避雷接地 + 电源安全接地 → 同一接地系统 / 避雷针可加 · 引下线必须等电位连接 等 5 项
- 注记：「5 条逐字照录 ham_web_core::grounding::GROUNDING_TIPS；阶段名、S1–S5、key 与「不可独立接地」标记是摘词。S1–S5 是版式编号，不是执行步骤；本页不给检查表、施工顺序或合规判定。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_grounding`（[pg_grounding.js](../modern/s9/src/pages/pg_grounding.js)）；对应重设计文档 [`s9-grounding-page-redesign.md`](../modern/s9-grounding-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「四个同权清单」改成一座接地网工作台（STATION GROUNDING）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（grounding_data_populated 断言：类型 ≥ 4 / 做法 ≥ 4 / 器件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/grounding` 条目为 `custom: true`，页面文件 [`press/pages/grounding.js`](press/pages/grounding.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
