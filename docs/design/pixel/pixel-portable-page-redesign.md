# PIXEL PRESS · 户外便携操作页面设计（`/portable`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/portable` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/portable.js`](press/pages/portable.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/portable` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/portable` |
| 注册表标题 | SOTA 山顶 / POTA 公园 |
| 页头标题 | 户外便携操作 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_portable`（key `operating`） |
| 数据来源 | GET /api/sota?ref= · GET /api/pota?ref= · ham_web_core::portable::{PORTABLE_PROGRAMS（3 条 × 3 字段）, PORTABLE_TIPS（4 条）} · logbook（my_sota_ref / my_pota_ref）· data/knowledge-i18n/{en,es}/portable.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 项目与要点为编译期静态数据 · 本地可得；编号查询需后端（api2.sota.org.uk / api.pota.app），失败可降级 |
| 空态策略 | 常量恒非空（portable_data_populated 断言）；查询初始无结果、输入过短只提示、失败显示固定文案；本地日志 0 次照实显示；题库无候选时自测整块不出现 |
| 接口 | /api/sota · /api/pota |
| 页面实现 | [`press/pages/portable.js`](press/pages/portable.js) · [`../modern/s9/src/pages/pg_portable.js`](../modern/s9/src/pages/pg_portable.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不缓存查询；3 条项目与 4 条要点逐字照录 core，中文经知识库词典翻译（10 段，portable.json）。编号查询是唯一远端块：trim + 大写、≥ 3 字符、GET /api/sota?ref= 或 /api/pota?ref=，SOTA 7 字段 / POTA 6 字段，另按 logbook 的 my_sota_ref / my_pota_ref 数本地激活次数；失败只报固定句，不隐藏上方内容。野外设台图、A/B 编号、场地 / 玩法摘词、结果示意与装包带都是呈现派生。地图属于 /portable-map，日志录入属于 /log，传播预测属于 /muf。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 个主要项目（项目 / 全称 / 说明） / 4 条便携要点 / SOTA / POTA 编号查询（模式 / 输入 / 查询） / SOTA 结果 7 字段 + POTA 结果 6 字段 / 本地日志激活次数（只读） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 7 条 | GET /api/sota?ref= · GET /api/pota?ref= · ham_web_core::portable::{PORTABLE_PROGRAMS（3 条 × 3 字段）, PORTABLE_TIPS（4 条）} · logbook（my_sota_ref / my_pota_ref）· data/knowledge-i18n/{en,es}/portable.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 项目与要点为编译期静态数据 · 本地可得；编号查询需后端（api2.sota.org.uk / api.pota.app），失败可降级 |
| 空态策略 | 常量恒非空（portable_data_populated 断言）；查询初始无结果、输入过短只提示、失败显示固定文案；本地日志 0 次照实显示；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / PORTABLE |
| 主张（h1） | 户外便携操作 |
| 副题 | SOTA 山顶 · POTA 公园 · WWFF 世界动植物 |
| 导语 / 边界说明 | 把电台背到山脚：三个项目决定你在哪里设台（山顶、公园、保护区），编号查询把山峰或公园对成名、坐标与积分，四条便携要点管装包、频段、公告与安全。本页只做设台与查询速查；地图属于 /portable-map，日志录入属于 /log，传播预测属于 /muf。 SCOPE本页不写日志、不画地图、不测传播、不存查询结果；编号查询需后端，失败只报一句。 3 个项目 · 4 条要点 · 2 种编号 · 13 段原文 |
| 标签行 | STATIC · 编译期 / API · SOTA / POTA / SIG · READ |
| 读法顺序 | A 认三个项目 → B 查一个编号 → C 记四条要点 |
| 页头右栏仪器 | 正文：「野外设台图 / FIELD MAPA1–A3 · L」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「A1 A2 A3 L」；注记：「A1SOTAA2POTAA3WWFF L编号查询」；注记：「只画设台场地与查询台位置：A1 山峰、A2 公园、A3 保护区，L 是 02 的查询台。不标海拔、积分、频点、机型或真实坐标。」 |

本页由 4 个结构块组成，主要面板：01 主要项目 / PROGRAMMES、02 SOTA / POTA 编号查询、03 便携要点 / PORTABLE NOTES。

**自由区块（无面板外壳）**
- 读数（4 项）：主要项目 项 / 便携要点 条 / 编号查询 种 / 原文 段

**01 主要项目 / PROGRAMMES** · 3 项 · A1–A3 · 原文照录
- 正文：「三个项目就是三种设台场地：SOTA 在山峰，POTA 在公园，WWFF 在保护区。A1–A3 与页头设台图上的标记一一对应；场地、玩法与关键行只从全称和说明里摘词，项目的能力边界仍以三条原文为准。」
- 卡片（3 张）：SOTA 山峰 / POTA 公园 / WWFF 保护区
- 注记：「3 条项目的项目名、全称与说明逐字照录 ham_web_core::portable::PORTABLE_PROGRAMS；场地（山峰 / 公园 / 保护区）、玩法（激活 + 追逐 / 更易参与 / 国际版 POTA）与关键行是呈现派生，不新增规则、积分表或编号段位。」

**02 SOTA / POTA 编号查询** · REFERENCE LOOKUP · 1 个查询台 · 2 种编号 · 需后端
- 正文：「编号查询是这一页唯一的交互：先选 SOTA 山峰或 POTA 公园，再输入编号（trim 后至少 3 个字符，自动转大写），点「查询」后向下请求公开接口。SOTA 返回峰名、地区、海拔、积分与坐标；POTA 返回公园名、实体、网格与坐标；两种结果都会对照本地日志，数出同一编号的…」
- 正文：「输入 SOTA 山峰编号（如 G/SP-001）或 POTA 公园编号（如 K-0001），查询名称、积分 / 位置与网格，并对照本地日志统计激活次数。」
- 正文：「FIELD LOOKUP / 编号查询台 READY · API SOTA山峰 POTA公园 编号REFERENCE」
- 注记：「如 G/SP-001」
- 操作：查询
- 注记：「≥ 3 字符 · 自动转大写 · 输入只读 GET /api/sota?ref=G/SP-001」
- 正文：「板内为静态样本：输入框只读，四种结果形态并列展示；产品一次只显示一张结果卡，并按真实接口返回。」
- 正文：「结果形态 / RESULT FORMS 一次只显示一张 · 板内并列」
- 正文：「SOTA · HIT SUMMIT G/SP-001」
- 小标题：示例山峰
- 正文：「G · 示例区」
- 读数（3 项）：1 000 m / 5 / 00.0000, 00.0000
- 正文：「本地日志已激活 3 次 my_sota_ref 示意样本 · 非业务读数；字段顺序照 SummitInfo，真实值来自 /api/sota。 POTA · HIT PARK K-0001」
- 小标题：示例公园
- 正文：「示例实体」
- 读数（2 项）：AA00aa / 00.0000, 00.0000
- 正文：「本地日志已激活 0 次 my_pota_ref 示意样本 · 非业务读数；字段顺序照 ParkInfo，真实值来自 /api/pota。 FAILED /api/sota · /api/pota」
- 小标题：查询失败
- 正文：「查询失败：编号不存在，或请确认已通过后端（dev-full / serve）访问。 只在结果区报一句；01 / 03 / 页尾照常可用。不重试、不缓存、不补假条目。 IDLE NO RESULT」
- 小标题：还没有查询
- 正文：「输入编号后点「查询」；查询前结果区为空，不预置读数，也不补 0。 编号示例：SOTA G/SP-001 · POTA K-0001。输入先 trim，再转大写。」
- 正文：「数据来自 SOTA（api2.sota.org.uk）与 POTA（api.pota.app）公开接口；在通联日志「更多字段」里可填写「我的 SOTA 山峰 / 我的 POTA 公园」。」
- 表格（4 列 × 7 行）：表头 字段 / SOTA 山峰 / POTA 公园 / 页面上怎么显示；样例行 编号 / reference / reference / 结果标题行（等宽） / 名称 / name / name / 标题行
- 注记：「SOTA 返回 7 个字段（reference / name / region / altitude_m / points / latitude / longitude），POTA 返回 6 个字段（reference / name / entity / grid / lati…」

**03 便携要点 / PORTABLE NOTES** · 4 条 · B1–B4 · 原文照录
- 正文：「四条便携要点覆盖装包、频段、计划与安全：装备按「电台 + 天线 + 电池」轻量化，常用频段 20m/40m 配 SSB / CW 与 FT8/FT4，出发前把激活计划发到 SOTAwatch 等渠道，户外先防雷防雨、带足电源与饮水。短名、场合、关键行与 chips 只做摘词，做…」
- 正文：「B1 轻装 LIGHT PACK 装备重量 电台 + 天线 + 电池 便携电台便携天线电池（磷酸铁锂） 装备轻量化：便携电台 + 便携天线 + 电池（磷酸铁锂）。 B2 频段 BANDS 频率模式 20m/40m · SSB / CW 20m40mSSBCWFT8/FT4 常用…」
- 正文：「装包带 / PACK STRIPB1 + B4 摘物 · 呈现派生 便携电台便携天线电池充足电源防雨饮水」
- 注记：「只把 B1「便携电台 + 便携天线 + 电池」与 B4「充足电源与饮水」「防雨」摘成物件；没有新增器材、容量、型号或重量。」
- 注记：「4 条便携要点逐字照录 ham_web_core::portable::PORTABLE_TIPS；短名（轻装 / 频段 / 公告 / 安全）、场合标签、关键行与 chips 是摘词，不改写原句。本页不给频点、功率、装备型号或路线建议。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_portable`（[pg_portable.js](../modern/s9/src/pages/pg_portable.js)）；对应重设计文档 [`s9-portable-page-redesign.md`](../modern/s9-portable-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三块平铺的文本 + 一行查询控件」改成一座野外设台台面（FIELD STATION）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（portable_data_populated 断言）；查询初始无结果、输入过短只提示、失败显示固定文案；本地日志 0 次照实显示；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/portable` 条目为 `custom: true`，页面文件 [`press/pages/portable.js`](press/pages/portable.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
