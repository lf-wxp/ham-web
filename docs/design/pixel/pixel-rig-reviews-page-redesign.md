# PIXEL PRESS · 设备评测文章页面设计（`/rig-reviews`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/rig-reviews` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/rig-reviews.js`](press/pages/rig-reviews.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/rig-reviews` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/rig-reviews` |
| 注册表标题 | 设备评测文章 |
| 页头标题 | 设备评测文章 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_rig_reviews`（key `equipment`） |
| 数据来源 | ham_web_core::rig_reviews::{RIG_REVIEWS, REVIEW_METRICS, REVIEW_GLOSSARY} · gear_rx::{for_gear, metric_value, SOURCE, CHECKED_ON, SOURCE_URL} · data/knowledge-i18n/{en,es}/rig_reviews.json · core::search |
| 可得状态 | 编译期静态数据 + 机型库同源取数 · 本地可得；不接仪器、不发请求 |
| 空态策略 | 常量恒非空（每篇条件齐全 / 评测挂在真实机型上 / 术语无孤儿条目等单测）；本页无加载 / 错误态；UV-5R 的「未收录」是如实数据状态，不是错误态；页尾自测 / 相关主题未登记 |
| 页面实现 | [`press/pages/rig-reviews.js`](press/pages/rig-reviews.js) · [`../modern/s9/src/pages/pg_rig_reviews.js`](../modern/s9/src/pages/pg_rig_reviews.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求 / 不接仪器；5 篇的测试条件、11 条主观、5 条人群与 5 条结论逐字照录 core，中文经知识库词典翻译（41 个唯一正文串）。指标实测由 gear_rx 按器材 id 现场取数，来源、核对日期与取数规则随表；未收录的 UV-5R 如实留空，不找别的数字顶上。索引、覆盖盘、读数格、文件脊、编号与页内锚点都是呈现派生，原文整句仍在各篇里；不新增评分、排名、筛选、排序、比较、详情层、收藏或存储。页尾自测 / 相关主题未登记，块不出现；RigReviewsPage 也未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 篇评测（器材 id / 条件 4 项 / 主观 / 人群 / 结论） / 4 台有 Sherwood 实测：FT-710 / IC-7300 / G90 / KX2 / 1 台未收录：UV-5R（三格留空，不补数字） / 3 项指标（窄间隔 / 20 kHz / 噪声底）按器材 id 现场取数 / 11 条主观评价（单独标注「非本站实测」） / 5 条适用人群 + 5 条结论 / 3 条指标名词（id = glossary-0..2，指标名互链） / 00 索引 5 行 / 覆盖盘 4/5 / 9 个页内锚点（呈现派生） / 站内搜索 5 条；页尾自测 0 题 / 相关主题 0 条 / 无溯源 | ham_web_core::rig_reviews::{RIG_REVIEWS, REVIEW_METRICS, REVIEW_GLOSSARY} · gear_rx::{for_gear, metric_value, SOURCE, CHECKED_ON, SOURCE_URL} · data/knowledge-i18n/{en,es}/rig_reviews.json · core::search | 编译期静态数据 + 机型库同源取数 · 本地可得；不接仪器、不发请求 |
| 空态策略 | 常量恒非空（每篇条件齐全 / 评测挂在真实机型上 / 术语无孤儿条目等单测）；本页无加载 / 错误态；UV-5R 的「未收录」是如实数据状态，不是错误态；页尾自测 / 相关主题未登记 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / REVIEW DOSSIER |
| 主张（h1） | 设备评测文章 |
| 副题 | 测试条件 → 指标实测 → 主观评价 → 适用人群 → 结论 |
| 导语 / 边界说明 | SCOPE只读评测档案：五篇固定模板，四台有第三方实测、一台如实未收录；条件在前，主观部分不是本站实测。 5 篇 · 4 台有实测 · 1 台未收录 · 3 项指标 |
| 标签行 | 知识库 / STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 读法顺序 | 00 索引 → 01 档案 → 02 名词 |
| 页头右栏仪器 | 正文：「MEASURED COVERAGE 4 / 5 FT-710 实测 IC-7300 实测 G90 实测 KX2 实测 UV-5R 未收录 SOURCE Rob Sherwood (NC0B), Receiver Test Data CHECKED 2026-10-08」；注记：「只标覆盖，不显示读数；数值在各篇「指标实测」里。」 |

本页由 4 个结构块组成，主要面板：00 评测索引 / DOSSIER INDEX、02 指标名词表 / GLOSSARY。

**自由区块（无面板外壳）**
- 读数（4 项）：评测档案 篇 / 第三方实测 台 / 指标 项 / 指标名词 条

**00 评测索引 / DOSSIER INDEX** · 5 篇 · 4 实测 / 1 未收录
- 正文：「先按型号、档位与实测状态扫一遍；每行右侧「定位」只跳到本页对应档案，不筛选、不排序、不做比较。」
- 条目行（5 条）：Yaesu FT-710 中端 · HF + 50MHz / Icom IC-7300 中端 · HF + 50MHz / Xiegu G90 入门 · HF（80–10m） / Elecraft KX2 高端 · HF（80–10m） 等 5 项
- 注记：「索引摘要只取每篇已有的结论与实测状态；「定位」是页内锚点，不新增路由、不写 URL、不改变顺序。」

**自由区块（无面板外壳）**
- 小标题：评测档案 / DOSSIERS
- 正文：「5 篇 · 80 段上页 · 40 个唯一串」
- 注记：「每篇按同一模板展开：条件在最前，实测只从 Sherwood 表取数，主观单独标注，适用人群与结论收在底部。四台有实测的机器给读数格；UV-5R 的三格如实留空。」
- 正文：「Yaesu」
- 小标题：FT-710
- 正文：「中端 · HF + 50MHz 第三方实测 数据时间2022-10-01 01」
- 小标题：测试条件（前置）
- 正文：「CONDITIONS FIRST」
- 注记：「数字与感受都依赖条件 —— 先看这里。」
- 条目行（4 条）：天线 / 环境 / 仪表 / 数据时间
- 正文：「02」
- 小标题：指标实测
- 正文：「SAME SOURCE」
- 读数（3 项）：窄间隔三阶互调动态范围（RMDR） 107 / 20 kHz 间隔三阶互调动态范围 107 / 噪声底 −127
- 正文：「SOURCE接收机指标来自 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08)：原表只测 HF / 50 MHz 级别的接收机，未收录的机型留空；数值与测量条件以原表为准。http://sherweng.com/table.h…」
- 小标题：主观评价
- 正文：「NOT MEASURED HERE SUBJECTIVE · 非本站实测」
- 条目行（2 条）：107 dB 的窄间隔动态范围在中端价位里是第一梯队：竞赛环境里邻频大台不易压住弱台。 / 菜单层级较深，社区普遍反映上手需要一段时间。
- 正文：「04适用人群 预算有限、想打比赛或追弱信号的短波爱好者。 05结论 动态范围的性价比标杆；操作学习成本稍高。 Icom」
- 小标题：IC-7300
- 正文：「中端 · HF + 50MHz 第三方实测 数据时间2016-04-25 01」
- 小标题：测试条件（前置）
- 正文：「CONDITIONS FIRST」
- 注记：「数字与感受都依赖条件 —— 先看这里。」
- 条目行（4 条）：天线 / 环境 / 仪表 / 数据时间
- 正文：「02」
- 小标题：指标实测
- 正文：「SAME SOURCE」
- 读数（3 项）：窄间隔三阶互调动态范围（RMDR） 94 / 20 kHz 间隔三阶互调动态范围 103 / 噪声底 −133
- 正文：「SOURCE接收机指标来自 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08)：原表只测 HF / 50 MHz 级别的接收机，未收录的机型留空；数值与测量条件以原表为准。http://sherweng.com/table.h…」
- 小标题：主观评价
- 正文：「NOT MEASURED HERE SUBJECTIVE · 非本站实测」
- 条目行（3 条）：噪声底 −133 dBm 比同价位更好，弱信号收听有底子。 / 实时频谱与瀑布图对追 DX 帮助明显。 / 94 dB 的窄间隔动态范围够日常用，但大台密集时不如 FT-710。
- 正文：「04适用人群 第一台短波电台、喜欢频谱显示的用户。 05结论 均衡全面的入门经典，胜在好用而不是参数顶尖。 Xiegu」
- 小标题：G90
- 正文：「入门 · HF（80–10m） 第三方实测 数据时间2021-05-15 01」
- 小标题：测试条件（前置）
- 正文：「CONDITIONS FIRST」
- 注记：「数字与感受都依赖条件 —— 先看这里。」
- 条目行（4 条）：天线 / 环境 / 仪表 / 数据时间
- 正文：「02」
- 小标题：指标实测
- 正文：「SAME SOURCE」
- 读数（3 项）：窄间隔三阶互调动态范围（RMDR） 76 / 20 kHz 间隔三阶互调动态范围 78 / 噪声底 −120
- 正文：「SOURCE接收机指标来自 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08)：原表只测 HF / 50 MHz 级别的接收机，未收录的机型留空；数值与测量条件以原表为准。http://sherweng.com/table.h…」
- 小标题：主观评价
- 正文：「NOT MEASURED HERE SUBJECTIVE · 非本站实测」
- 条目行（2 条）：76 dB 的窄间隔动态范围意味着强信号环境下更容易互调，这是价格与体积换来的。 / 内置天调对野外架台省一套设备。
- 正文：「04适用人群 预算极低、以 QRP / 野外玩法为主的爱好者。 05结论 低价的代价在接收动态范围；野外轻量玩法够用。 Elecraft」
- 小标题：KX2
- 正文：「高端 · HF（80–10m） 第三方实测 数据时间2017-07-26 01」
- 小标题：测试条件（前置）
- 正文：「CONDITIONS FIRST」
- 注记：「数字与感受都依赖条件 —— 先看这里。」
- 条目行（4 条）：天线 / 环境 / 仪表 / 数据时间
- 正文：「02」
- 小标题：指标实测
- 正文：「SAME SOURCE」
- 读数（3 项）：窄间隔三阶互调动态范围（RMDR） 86 / 20 kHz 间隔三阶互调动态范围 93 / 噪声底 −123
- 正文：「SOURCE接收机指标来自 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08)：原表只测 HF / 50 MHz 级别的接收机，未收录的机型留空；数值与测量条件以原表为准。http://sherweng.com/table.h…」
- 小标题：主观评价
- 正文：「NOT MEASURED HERE SUBJECTIVE · 非本站实测」
- 条目行（2 条）：86 dB（3 kHz 间隔）的窄间隔动态范围在 QRP 便携机里靠前。 / 体积能装进口袋，但 10W 级功率决定它更适合 CW 与轻量 SSB。
- 正文：「04适用人群 背包客、SOTA 玩家。 05结论 便携优先的选择，接收性能在同类里靠前。 Baofeng」
- 小标题：UV-5R
- 正文：「入门 · 2m / 70cm 未收录 数据时间— 01」
- 小标题：测试条件（前置）
- 正文：「CONDITIONS FIRST」
- 注记：「数字与感受都依赖条件 —— 先看这里。」
- 条目行（4 条）：天线 / 环境 / 仪表 / 数据时间
- 正文：「02」
- 小标题：指标实测
- 正文：「NO DATA」
- 条目行（3 条）：M-01 窄间隔三阶互调动态范围（RMDR） / M-02 20 kHz 间隔三阶互调动态范围 / M-03 噪声底
- 正文：「NO DATA这台机器没有被收录的第三方实测值 —— 数值栏如实留空，不找别的数字顶上。 去机型库录入自己的实测值 03」
- 小标题：主观评价
- 正文：「NOT MEASURED HERE SUBJECTIVE · 非本站实测」
- 条目行（2 条）：价格极低、配件生态庞大，是很多人第一台对讲机。 / 接收性能没有公开的第三方实测数据，本文不给它打分或排名。
- 正文：「04适用人群 入门练手、对参数没有要求的用户。 05结论 便宜易得；想比接收性能的话，先在机型库里录入自己的实测值。」

**02 指标名词表 / GLOSSARY** · 3 条 · 指标名互链到这里
- 正文：「三条名词都被「指标实测」的行引用；这里只解释指标含义与家里怎么量，不新增量程、门槛或推荐阈值。」
- 卡片（3 张）：窄间隔三阶互调动态范围（RMDR） / 20 kHz 间隔三阶互调动态范围 / 噪声底
- 注记：「名词名与「指标实测」行名共用同一份 REVIEW_GLOSSARY；id 仍是 glossary-0 / 1 / 2，产品页的 #glossary-N 互链不变。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_rig_reviews`（[pg_rig_reviews.js](../modern/s9/src/pages/pg_rig_reviews.js)）；对应重设计文档 [`s9-rig-reviews-page-redesign.md`](../modern/s9-rig-reviews-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「五张同款长卡 + 一张名词表」改成一座评测档案台（REVIEW DOSSIER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（每篇条件齐全 / 评测挂在真实机型上 / 术语无孤儿条目等单测）；本页无加载 / 错误态；UV-5R 的「未收录」是如实数据状态，不是错误态；页尾自测 / 相关主题未登记

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/rig-reviews` 条目为 `custom: true`，页面文件 [`press/pages/rig-reviews.js`](press/pages/rig-reviews.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
