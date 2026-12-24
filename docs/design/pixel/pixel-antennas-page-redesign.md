# PIXEL PRESS · 天线型式页面设计（`/antennas`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/antennas` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/antennas.js`](press/pages/antennas.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/antennas` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/antennas` |
| 注册表标题 | 天线型式 |
| 页头标题 | 天线型式 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_antennas`（key `antennas`） |
| 数据来源 | ham_web_core::antennas::{ANTENNAS, ANTENNA_THEORY} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（antennas_have_svg_and_meta / antennas_cover_every_common_type / antenna_theory_populated 断言）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/antennas.js`](press/pages/antennas.js) · [`../modern/s9/src/pages/pg_antennas.js`](../modern/s9/src/pages/pg_antennas.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；21 条字段与 6 条要点逐字照录 core，中文经知识库词典翻译；族、增益区间与用途索引只影响排列与扫读，不新增数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 21 种型式（名称 / 缩写 / 增益 / 适用 / 简述 / 示意简图） / 6 族分组（呈现派生） / 增益区间（呈现派生） / 6 条理论要点 / 自测 3 题（外壳） / 相关主题 6 条（外壳） | ham_web_core::antennas::{ANTENNAS, ANTENNA_THEORY} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（antennas_have_svg_and_meta / antennas_cover_every_common_type / antenna_theory_populated 断言）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNA / TYPE ATLAS |
| 主张（h1） | 天线型式 |
| 副题 | 常见业余天线 · 示意简图 · 简要说明 |
| 导语 / 边界说明 | 本页 = 21 种常见业余天线型式的示意简图、增益参考、典型用途与简述，加 6 条天线理论要点。型式按 core 的顺序分 6 族（5 / 3 / 5 / 3 / 4 / 1）；增益以每条原文为准，尺上的区间只是把文本里的量级画在同一条 -25…+30 dBi 轴上。页尾「自测 3 题」与「相关主题」由路由外壳追加。 21 型式 · 6 族 · 6 条理论要点 |
| 标签行 | 静态 · 离线 / 21 型式 · 6 族 / 原文照录 |
| 页头右栏仪器 | 图示 / 图形：「增益量级尺：横轴 -25 到 +30 dBi。基础偶极 5 型集中在约 2 dBi；全向垂直 3 型约 -5 到 4 dBi；定向与高增益 5 型约 5 到 30 dBi；环与接收 3 型约 -25 到 3 dBi；行波与长线 4 型约 -10 到 20 dBi；参考基准 1 …」 |

本页由 4 个结构块组成，主要面板：01 型式册 / TYPE REGISTER、02 用途索引 / BY USE、03 理论要点 / READING RULES。

**自由区块（无面板外壳）**
- 读数（4 项）：天线型式 型 / 族 族 / 理论要点 条 / 增益跨度 dB

**01 型式册 / TYPE REGISTER** · 6 族 · 21 型 · 全部示意简图
- 正文：「型式按 core 的「从基础到专用」顺序分族排列；名称、缩写、增益、适用与简述逐字照录。示意图统一放进同一尺寸的屏框，不随卡片宽度拉伸。族名与族级增益跨度是呈现分组，不是 core 字段。」
- 注记：「基础偶极类5全向垂直类3定向与高增益类5环与接收类3行波与长线类4参考基准1 色 = 族 · 共用 -25…+30 dBi：条 = 区间 · 点 = 单值」
- 正文：「F1」
- 小标题：基础偶极类
- 正文：「DIPOLE 5 型 · 增益 2–2.15 dBi」
- 注记：「半波的五种变体：中心馈电、折合、垂直、倒 V、端馈；增益几乎落在同一条线上。」
- 卡片（5 张）：半波偶极天线 / 折合偶极天线 / 半波垂直偶极天线 / 倒 V 天线 等 5 项
- 正文：「F2」
- 小标题：全向垂直类
- 正文：「VERTICAL 3 型 · 增益 -5–4 dBi」
- 注记：「单根垂直振子加地网或短路支节；全向、低仰角。手台与车台的数值不能同日而语。」
- 卡片（3 张）：地网天线 / 鞭状天线 / J 型天线
- 正文：「F3」
- 小标题：定向与高增益类
- 正文：「DIRECTIONAL 5 型 · 增益 5–30 dBi」
- 注记：「按单元数、反射面与螺旋绕法换方向性；从 5 dBi 一直到 30 dBi 以上。」
- 卡片（5 张）：八木天线 / 对数周期天线 / 抛物面天线 / 螺旋天线 等 5 项
- 正文：「F4」
- 小标题：环与接收类
- 正文：「LOOP & RX 3 型 · 增益 -25–3 dBi」
- 注记：「环的三种尺寸：全波环约 3 dBi、磁环 -10–0 dBi、K9AY -25–-15 dBi。」
- 卡片（3 张）：环形天线 / 磁环天线 / K9AY 接收环
- 正文：「F5」
- 小标题：行波与长线类
- 正文：「TRAVELING WAVE 4 型 · 增益 -10–20 dBi」
- 注记：「不做谐振的长导线；终端吸收电阻换来带宽，代价是效率与占地。」
- 卡片（4 张）：长线天线 / 行波天线（T2FD） / 菱形天线 / 贝伐列奇天线
- 正文：「F6」
- 小标题：参考基准
- 正文：「REFERENCE 1 型 · 增益 0 dBi」
- 注记：「只作 dBi 的定义值，现实中并不存在。」
- 像素化 SVG 图形：「各向同性天线示意简图」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 小标题：各向同性天线
- 正文：「Isotropic」
- 注记：「适用」
- 正文：「理论基准、计算参考」
- 注记：「增益」
- 正文：「0 dBi（定义值） 向所有方向均匀辐射的理想点源，现实中并不存在，只作为 dBi 增益的参考基准。」
- 注记：「21 型全部来自 ham_web_core::antennas::ANTENNAS；单测 antennas_have_svg_and_meta 保证每条简图、增益、适用、简述非空，antennas_cover_every_common_type 钉住 21 个缩写不缺不重。」

**02 用途索引 / BY USE** · 4 问 · 16 个跳转入口
- 正文：「四个常问的取舍各给一组已有型式，点名称跳到上面的卡片。归类只依据每条的「适用」原文，不表示推荐顺序，也不是新的筛选能力。」
- 小标题：要定向增益？
- 正文：「增益随单元数或反射面上升」
- 操作：八木天线 YAGI / 对数周期天线 LPDA / 菱形天线 Rhombic / 抛物面天线 Dish / 螺旋天线 Helix
- 小标题：空间受限？
- 正文：「小型环、垂直架设或不占地网」
- 操作：磁环天线 MagLoop / 半波垂直偶极天线 VDP / J 型天线 J-Pole / 鞭状天线 Whip
- 小标题：要便携架设？
- 正文：「单杆、单线或野外简易」
- 操作：端馈半波天线 EFHW / 倒 V 天线 Inv-V / 长线天线 LongWire / 行波天线（T2FD） T2FD
- 小标题：只想接收？
- 正文：「低波段接收与测向」
- 操作：K9AY 接收环 K9AY / 贝伐列奇天线 Beverage / 环形天线 Loop
- 注记：「例如「空间受限」取磁环的「空间受限 / 阳台」、半波垂直偶极的「场地受限」、J 型的「不用地网」与鞭状的「手台 / 车台」；「只想接收」取 K9AY、贝伐列奇与环形的「接收 / 测向」。原文仍在各自卡片上。」

**03 理论要点 / READING RULES** · 6 条 · 原文照录
- 正文：「这 6 条不是按型式分组的选型建议，而是读上面那张表的口径：为什么增益不能直接当作效果比较、为什么小天线必然窄带、接收灵敏度还取决于噪声。公式片段从原文中抽出，正文逐字保留。」
- 卡片（6 张）：近场与远场r = 2D²/λ / 天线 Q 与带宽1/Q / 效率与增益增益 = 方向性 × 效率 / 有效面积Ae = G·λ² / (4π) 等 6 项
- 注记：「6 条要点来自 ham_web_core::antennas::ANTENNA_THEORY，顺序照录；与型式没有一一对应关系，本页不新增关联表。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_antennas`（[pg_antennas.js](../modern/s9/src/pages/pg_antennas.js)）；对应重设计文档 [`s9-antennas-page-redesign.md`](../modern/s9-antennas-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「21 张同权卡片 + 页尾一段理论列表」改成一座天线型谱（ANTENNA TYPE ATLAS）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（antennas_have_svg_and_meta / antennas_cover_every_common_type / antenna_theory_populated 断言）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/antennas` 条目为 `custom: true`，页面文件 [`press/pages/antennas.js`](press/pages/antennas.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
