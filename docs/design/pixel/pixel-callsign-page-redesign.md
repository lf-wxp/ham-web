# PIXEL PRESS · 呼号知识页面设计（`/callsign`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/callsign` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/callsign.js`](press/pages/callsign.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/callsign` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/callsign` |
| 注册表标题 | 呼号知识 |
| 页头标题 | 呼号知识 |
| 分组 / 签名 | 传播与设备 / `index` |
| 现代风页面板 | `pg_callsign`（key `operating`） |
| 数据来源 | ham_web_core::callsign::{parse_callsign, CALLSIGN_STRUCTURE, STATION_TYPES, CALL_AREA_TABLE, SLASH_SUFFIXES, CALLSIGN_RULES, CALLSIGN_TIPS} · dxcc · award_progress::CONTINENTS · most_wanted::wanted_prefix · callsign_insight::insight · dx_facts::facts · antenna_coverage · nec::solve_with_lines · nec_designs::DesignBook · logbook · logbook::StationInfo · GET /api/callsign · GET /api/solar · related::RELATED · 内嵌 ZoneMap |
| 可得状态 | 编译期静态数据 + 本机日志 / 台站派生 · 本地可得；在线资料与 NEC 求解按需 |
| 空态策略 | 未输入不显示解析；未识别显示「未识别」；缺本机网格时方位 / 距离留空；日志为空 / 无 NEC 设计各给固定句；在线失败只提示结果区；题库未登记，自测整块不出现 |
| 接口 | /api/callsign · /api/solar |
| 页面实现 | [`press/pages/callsign.js`](press/pages/callsign.js) · [`../modern/s9/src/pages/pg_callsign.js`](../modern/s9/src/pages/pg_callsign.js) 的像素风重排 |

> 口径：不新增 URL 参数 / 存储写入 / 请求；12 项解析、26 行表、6 条规则、5 条用法逐字照录 core，中文经知识库词典翻译。结构示例、10 格分区、斜杠 chips、解剖条与页头计数是呈现派生，原文整句仍在各表里。在线资料来自 /api/callsign（Callook / HamQTH），失败只影响该块；可靠度读 /api/solar，NEC 增益用已保存设计现场求解。页尾自测未登记（0 题）、相关主题 4 条由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 12 项本地解析（国家 / DXCC / 大洲 / CQ·ITU / 类别 / 分区 / 后缀 / 斜杠 / 稀有度 / 日志 / 方位距离） / 5 项 DX 判读（方位距离 / 可靠度 / 晨昏圈 / 日志 / NEC 增益） / 4 张参考表 26 行（结构 5 / 类别 4 / 分区 10 / 斜杠 7） / 6 条呼号规则 / 5 条用法 / 在线资料 5 字段（按非空过滤） / CQ / ITU 分区地图与当前实体高亮 / 相关主题 4 条（外壳） / 自测 0 题（/callsign 不在 TOPIC_TOPS） | ham_web_core::callsign::{parse_callsign, CALLSIGN_STRUCTURE, STATION_TYPES, CALL_AREA_TABLE, SLASH_SUFFIXES, CALLSIGN_RULES, CALLSIGN_TIPS} · dxcc · award_progress::CONTINENTS · most_wanted::wanted_prefix · callsign_insight::insight · dx_facts::facts · antenna_coverage · nec::solve_with_lines · nec_designs::DesignBook · logbook · logbook::StationInfo · GET /api/callsign · GET /api/solar · related::RELATED · 内嵌 ZoneMap | 编译期静态数据 + 本机日志 / 台站派生 · 本地可得；在线资料与 NEC 求解按需 |
| 空态策略 | 未输入不显示解析；未识别显示「未识别」；缺本机网格时方位 / 距离留空；日志为空 / 无 NEC 设计各给固定句；在线失败只提示结果区；题库未登记，自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 传播与设备 / INDEX |
| 主张（h1） | 呼号知识 |
| 副题 | CALLSIGN LAB · 把一个呼号拆成前缀、类别、分区、后缀与斜杠，再把这次 DX 的判读摆在同一张台面上。结构、台站类别、分区、斜杠后缀与查询，一页看全。 |
| 导语 / 边界说明 | SCOPE：结构、查询与四张参考表离线可得；姓名 / QTH / 网格的在线补全要后端；分区地图是速查近似。本页不写日志、不改台站信息，也不替你做通联决定。 |
| 标签行 | 12 解析字段 / 26 表行 / 6 条规则 / 5 项 DX 判读 |

本页由 8 个结构块组成，主要面板：01 解剖条 / ANATOMY STRIP、02 解码台 / DECODE CONSOLE、03 DX 判读 / VERDICT DESK、04 参考台账 / REFERENCE ATLAS、05 分区地图 / ZONE OVERLAY、06 用法与页尾 / PLAYBOOK & SHELL、版式与改版 / LAYOUT & DELTA。

**自由区块（无面板外壳）**
- 读数（4 项）：本地解析 12项 · 离线可用 / DXCC 前缀库 340实体 · 内置 / 参考台账 26行 · 4 张表 / 分区制式 02套 · CQ 40 / ITU 90

**01 解剖条 / ANATOMY STRIP** · 示例呼号 BG4XYZ · 前缀 → 类别 → 分区 → 后缀 → 斜杠
- 注记：「前缀 / PREFIX」
- 正文：「B」
- 注记：「国家 / 地区代号」
- 注记：「台站类别 / CLASS」
- 正文：「G」
- 注记：「一般业余台核发序」
- 注记：「分区 / AREA」
- 正文：「4」
- 注记：「上海 · 山东 · 江苏」
- 注记：「后缀 / SUFFIX」
- 正文：「XYZ」
- 注记：「1–4 位字母」
- 注记：「斜杠 / SLASH」
- 正文：「—」
- 注记：「可选 · 操作方式 / 异地」
- 注记：「以「BG4XYZ」为例，中国业余电台呼号由四部分组成：」
- 正文：「示例呼号 · 产品默认值 输入呼号，解析各部分含义」
- 注记：「LIVE PARSE · 本地」
- 注记：「输入即重算这 5 项，不联网；本板只画静态样本，不实现解析器。」
- 条目行（5 条）：国家 / 地区 / 台站类别 / 分区 / 后缀 等 5 项

**02 解码台 / DECODE CONSOLE** · 本地 12 项 · 在线资料 5 项 · 查询不写日志
- 正文：「呼号解析与查询」
- 操作：在线查询
- 注记：「输入呼号即时解析国家 / 地区、DXCC 实体、CQ / ITU 分区与稀有度；「在线查询」再补全姓名、QTH 与网格。」
- 注记：「示例呼号」
- 范围 / 筛选：BG4XYZ / JA1ABC / K1ZZ/QRP / P5ABC / BV9PAA
- 标签：示意样本
- 正文：「BG4XYZ · 本机网格 OM89 · 日志栏为示例状态；非本机真实读数。」
- 条目行（6 条）：05 / 国家 / 地区 / DXCC 实体 / 大洲 等 6 项
- 条目行（5 条）：04 / 台站类别 / 分区 / 后缀 等 5 项
- 注记：「关系 / RELATION」
- 正文：「03」
- 卡片（3 张）：我的通联记录 / 方位（从本台） / 距离（从本台）
- 条目行（2 条）：在线补全 / ONLINE / 姓名 · QTH · 网格 · 国家 · 数据来源
- 条目行（2 条）：国家 / 数据来源
- 正文：「该呼号暂无公开的操作员资料（上游只覆盖美加，其他国家 / 地区需在服务端配置 HamQTH 账号），此处仅按内置 DXCC 前缀库给出国家 / 地区。」
- 注记：「本地解析依据内置的 340 个 DXCC 实体与前缀库，离线可用；在线资料来自 Callook / HamQTH 公开接口，仅显示电台的公开资料，不涉及隐私。」
- 注记：「未输入时只显示「输入呼号开始查询。」；在线失败只在结果区提示，本地解析不受影响。」

**03 DX 判读 / VERDICT DESK** · 5 项独立事实 · 缺输入就留空 · 不合成总分
- 标签：示意读数
- 正文：「UTC 13:00 · 2026-12-13 · SSN 41 · 方位按实体中心粗定位；NEC 结果栏为示意值，本板不求解。」
- 条目行（5 条）：方位与距离 / 这一小时的可靠度 / 没有贴着晨昏圈 路径与晨昏圈 / 我的日志 等 5 项
- 注记：「方位按 DXCC 实体中心算，属粗定位。可靠度是站内简化的 foF2 模型在这一个 UTC 小时的结果，只给 HF 波段，仅供参考。「贴着晨昏圈」指至少一半的路径点离晨昏圈不到 1500 km；横穿一次不算。新实体 / 新波段与 /dx-spots 用同一份判定。天线增益只算天…」

**04 参考台账 / REFERENCE ATLAS** · 4 张表 26 行 + 6 条规则 · 原文逐字
- 标签：INDEX / 结构 05 / 类别 04 / 分区 10 / 斜杠 07 / 规则 06
- 卡片（6 张）：05 / 国际电联分配的国家 / 地区代号：中国大陆为 B，台湾地区为 BM–BQ、BU–BX，香港为 VR，澳门为 XX9 / 中国呼号第二位字母：一般业余台按 G、H、I、D、A、B、C、E、F、K、L 的顺序核发，J 为空间台，R 为中继台和信标台 / 中国呼号第三位数字 0–9，对应省区；其他国家的数字多表示国内划分区 等 6 项
- 卡片（5 张）：04 / 个人业余电台 / 空间电台 / 中继台 / 信标台 等 5 项
- 注记：「C · 中国呼号分区」
- 正文：「10」
- 条目行（10 条）：1 北京 BG1XXX / 2 黑龙江 · 吉林 · 辽宁 BG2XXX / 3 天津 · 河北 · 内蒙古 · 山西 BG3XXX / 4 上海 · 山东 · 江苏 BG4XXX 等 10 项
- 卡片（8 张）：07 / 便携操作（Portable，在临时地点设台） / 移动操作（Mobile，车载等移动中） / 海上移动（Maritime Mobile） 等 8 项
- 注记：「E · 呼号规则」
- 正文：「06 01 国际电联《无线电规则》第 19.68 款：业余呼号由前缀、一位数字和不超过 4 个字符的后缀组成，后缀末位必须是字母；前缀为 2 个字符，或 1 个字符（仅限字母 B、F、G、I、K、M、N、R、W）。业余台可以使用数字 0 和 1；特殊场合经主管部门批准，后缀可以…」
- 条目行（3 条）：全球前缀速查见 / 呼号前缀 → / 4 张表与 6 条规则均来自 core 原文；编号只表示阅读顺序，不新增规则。

**05 分区地图 / ZONE OVERLAY** · CQ 40 / ITU 90 · 高亮当前呼号所属实体
- 范围 / 筛选：CQ（40）（当前） / ITU（90）
- 注记：「当前实体」
- 正文：「中国 · 318 CQ 24 / ITU 44」
- 像素化 SVG 图形：「分区地图示意：高亮中国，CQ 24 / ITU 44；边界为速查近似」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「当前呼号所属实体 按每个 DXCC 实体的主分区着色 边界与国界不重合 · 速查近似」
- 注记：「按每个 DXCC 实体的主分区着色并高亮当前呼号所属实体；分区边界与国界不重合，此图为速查近似。」
- 操作：打开完整分区地图 →

**06 用法与页尾 / PLAYBOOK & SHELL** · 5 条用法 · 相关 4 条 · 自测 0 题
- 条目行（5 条）：离线 本地解析完全离线：不联网也能查国家 / 地区、DXCC 实体、CQ / ITU 分区与稀有度。 / 在线 「在线查询」再补全姓名、QTH 与网格，数据来自 Callook（美加）与 HamQTH（国际），纯静态托管时不可用。 / 分享 在地址后加上 ?call=BA1XX 可分享查询结果，打开页面即自动发起一次在线查询。 / 追台 解析后可对照「DXCC 稀有度榜单」判断追台价值，或到「通联日志」录入该呼号。 等 5 项
- 卡片（3 张）：0 题 · 未登记 / 4 条 · 由外壳追加 / — · 不画依据行

**版式与改版 / LAYOUT & DELTA** · 旧 10 块卡 → 新 6 轨 · 同一批文字重排
- 卡片（3 张）：读数 4 格；解剖条 5 段；解码台 2 栏；台账 7:5；地图横置。 / 解剖条 2 行；解码台单栏；台账上下堆叠；分区格 2 列；页尾 2 格。 / 全部单列；解剖条 1 段一行；分区格 2 列；360px 零横向溢出。
- 条目行（6 条）：10 块同权卡 → 6 段有顺序的解剖台 / 示例 4 格 + 输入框 → 5 段解剖条 + 5 项读数 / 12 行 + DX 判读挤在一卡 → 解码台 + 独立判读台 / 4 张宽表 → 结构行 / 类别行 / 10 格分区 / 斜杠 chips 等 6 项

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_callsign`（[pg_callsign.js](../modern/s9/src/pages/pg_callsign.js)）；对应重设计文档 [`s9-callsign-page-redesign.md`](../modern/s9-callsign-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`07` 的依据保持。

> 现代风参考要点：把「十块说明书卡片上下平铺」改成一座呼号解剖台（CALLSIGN LAB）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未输入不显示解析；未识别显示「未识别」；缺本机网格时方位 / 距离留空；日志为空 / 无 NEC 设计各给固定句；在线失败只提示结果区；题库未登记，自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/callsign` 条目为 `custom: true`，页面文件 [`press/pages/callsign.js`](press/pages/callsign.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
