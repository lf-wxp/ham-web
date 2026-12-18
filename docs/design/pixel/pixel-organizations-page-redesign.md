# PIXEL PRESS · 国际组织与分区页面设计（`/organizations`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/organizations` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/organizations.js`](press/pages/organizations.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/organizations` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/organizations` |
| 注册表标题 | 国际组织与分区 |
| 页头标题 | 国际组织与分区 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_organizations`（key `advanced`） |
| 数据来源 | ham_web_core::organizations::{ORGS（6 条 × 3 字段：缩写 / 全称 / 职责）, ZONES（3 条 × 2 字段：术语 / 说明）} · data/knowledge-i18n/{en,es}/organizations.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 两组常量恒非空（organizations_data_populated 断言：ORGS ≥ 5 / ZONES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/organizations.js`](press/pages/organizations.js) · [`../modern/s9/src/pages/pg_organizations.js`](../modern/s9/src/pages/pg_organizations.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；6 条组织与 3 条分区逐字照录 core，中文经知识库词典翻译（18 组键）。两组归级、编号、关键词、40 / 90 方格、经纬网与中国条读数是呈现派生，原文整句仍在各行里；方格只表达数量，不代表分区位置、面积或顺序；经纬网不画国界。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条组织（缩写 / 全称 / 职责） / 2 组归级（国际组织 / 国家协会 · 呈现派生） / 每行 2–3 个关键词（呈现派生） / 3 条分区概念（术语 / 说明） / 40 / 90 一区一格计数（呈现派生） / 中国条 CQ 23·24 / ITU 42–44 读数（原文摘录） / 自测 3 题（外壳 · 可为空） / 相关主题 4 条（外壳） | ham_web_core::organizations::{ORGS（6 条 × 3 字段：缩写 / 全称 / 职责）, ZONES（3 条 × 2 字段：术语 / 说明）} · data/knowledge-i18n/{en,es}/organizations.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 两组常量恒非空（organizations_data_populated 断言：ORGS ≥ 5 / ZONES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / WORLD REGISTER |
| 主张（h1） | 国际组织与分区 |
| 副题 | ITU · IARU · ARRL · CQ/ITU 分区 |
| 导语 / 边界说明 | 只做组织与分区速查：6 个主要组织分别做什么，CQ / ITU 两套分区各有多少、中国落在哪几区。 分区地图 / 频率协调 / 法规 / 奖状分别属于 /zone-map、/coordination、/regulations、/awards；页尾自测与相关主题由路由外壳追加。 |
| 标签行 | 6 组织 / SIG · INDEX |
| 页头右栏仪器 | 像素化 SVG 图形：「世界登记示意：球面经纬网，不是分区地图，也不含国界」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；读数（4 项）：组织 6组织 / 分区体系 2分区体系 / 分区条目 3分区条目 / 自测题 3自测题；正文：「CQ 40ITU 90中国 CQ 23、24中国 ITU 42–44」；注记：「读数取 core 集合长度与条目数；本页不显示分区地图，也不查询呼号。」 |

本页由 2 个结构块组成，主要面板：01 组织名录 / ORGANISATION REGISTER、02 分区簿 / ZONE LEDGER。

**01 组织名录 / ORGANISATION REGISTER** · 6 条 · 2 组 · 原文照录
- 卡片（3 张）：国际组织 / ITU / IARU
- 卡片（5 张）：国家协会 / ARRL / JARL / RSGB 等 5 项
- 注记：「6 条的缩写 / 全称 / 职责逐字取 crates/core；编号、两组归级与关键词只从原文摘词，不新增职能、隶属关系或优先级。」

**02 分区簿 / ZONE LEDGER** · 2 个体系 · 3 条 · 原文照录
- 正文：「01 / 02 CQ ZONES」
- 小标题：CQ 分区
- 正文：「40个分区 全球划分为 40 个 CQ 分区，是 WAZ（Worked All Zones，全部 CQ 分区）奖状与竞赛的基础。 WAZ 奖状竞赛」
- 图示 / 图形：「CQ 分区计数示意：40 格，一格代表一个分区，不代表地理位置」
- 注记：「一区一格计数示意 · 非地图」
- 正文：「02 / 02 ITU ZONES」
- 小标题：ITU 分区
- 正文：「90个分区 全球划分为 90 个 ITU 分区，用于呼号与频率协调。 呼号频率协调」
- 图示 / 图形：「ITU 分区计数示意：90 格，一格代表一个分区，不代表地理位置」
- 注记：「一区一格计数示意 · 非地图」
- 注记：「03 / 03 · ZONES COVERING CHINA」
- 小标题：中国所在分区
- 正文：「原文摘录 中国大陆主要位于 CQ 23、24 区，ITU 42–44 区。」
- 条目行（2 条）：23 · 24 / 42–44
- 注记：「3 条分区概念逐字取 crates/core；40 / 90 两个计数取自原文数字，一区一格只表达数量；中国条只照录原文范围，不展开省份、不画地图、不给分区边界。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_organizations`（[pg_organizations.js](../modern/s9/src/pages/pg_organizations.js)）；对应重设计文档 [`s9-organizations-page-redesign.md`](../modern/s9-organizations-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张组织表 + 三条分区定义」改成一座世界登记台（WORLD REGISTER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：两组常量恒非空（organizations_data_populated 断言：ORGS ≥ 5 / ZONES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/organizations` 条目为 `custom: true`，页面文件 [`press/pages/organizations.js`](press/pages/organizations.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
