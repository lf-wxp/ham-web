# PIXEL PRESS · 设备评测与选购页面设计（`/gear`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/gear` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/gear.js`](press/pages/gear.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/gear` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/gear` |
| 注册表标题 | 设备评测与选购 |
| 页头标题 | 设备评测与选购 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_gear`（key `equipment`） |
| 数据来源 | ham_web_core::gear::{GEAR, GEAR_CATEGORIES, GEAR_PICKS, GEAR_TIPS} · gear_rx（data/gear-rx.txt，8 台）· gear_score（6 轴 × 4 预设）· gear_user（localStorage gear-measurements）· related::RELATED · core::search |
| 可得状态 | 编译期静态库 + 本地实测值 · 本地可得；不接仪器、不发请求 |
| 空态策略 | 库 / 推荐 / 要点恒非空（gear_ids_are_unique / every_category_has_models / picks_and_tips_are_populated 断言）；未选机型时对比区显示提示；本地实测默认为空；无 RX 数据的机型在表里显示「未收录」 |
| 页面实现 | [`press/pages/gear.js`](press/pages/gear.js) · [`../modern/s9/src/pages/pg_gear.js`](../modern/s9/src/pages/pg_gear.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求（唯一写入是 localStorage 的 gear-measurements）。器材库、推荐与要点逐字照录 core；RX 数值与测量时间来自 gear-rx.txt；得分与雷达由 gear_score 公式现场计算，缺数据的轴跳过、有数据轴少于两条判「依据不足」。类别分组、机型矩阵、用途卡、权重条、实测台账与三组表行是呈现派生，原文整句仍在各条里。用户实测只存本机，不进任何导出。页尾自测未登记，不出现；相关主题 4 条由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 23 台机型 × 6 类（品牌 / 型号 / 类别 / 价格档 / 频段 / 功率 / 模式 / 特点 / 点评） / 8 条按用途推荐（用途 / 推荐机型 / 理由） / 6 条选购要点 / 8 台接收机实测 × 4 指标 + 实测时间（宽 / 窄 / 间隔 / 噪声底） / 6 轴 × 4 个用途预设（权重和 = 1；缺轴跳过） / 4 项本地实测（2 项有基准 / 2 项仅记录） / 最多 4 台并排对比 / 相关主题 4 条（外壳） / 站内搜索 37 条（23 + 8 + 6） / 页尾无自测：topic_quiz::TOPIC_TOPS 没有 /gear | ham_web_core::gear::{GEAR, GEAR_CATEGORIES, GEAR_PICKS, GEAR_TIPS} · gear_rx（data/gear-rx.txt，8 台）· gear_score（6 轴 × 4 预设）· gear_user（localStorage gear-measurements）· related::RELATED · core::search | 编译期静态库 + 本地实测值 · 本地可得；不接仪器、不发请求 |
| 空态策略 | 库 / 推荐 / 要点恒非空（gear_ids_are_unique / every_category_has_models / picks_and_tips_are_populated 断言）；未选机型时对比区显示提示；本地实测默认为空；无 RX 数据的机型在表里显示「未收录」 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / GEAR REVIEWS |
| 主张（h1） | 设备评测与选购 |
| 副题 | 精选机型 · 参数对比 · 选购指南 |
| 导语 / 边界说明 | 三类数据分开：器材库是公开且稳定的高层次信息，价格只给相对档位；接收机实测来自 Rob Sherwood 的表，只在他测过的机型上有值；加权得分把两者按用途折算成 0–100，缺数据的轴跳过，依据不足时只说明、不给分。用户自己录的实测值只存本机。 SCOPE本页只做选购对比与本地实测记录；评测文章的测试条件与主观结论属于 /rig-reviews，仪器仪表属于 /meters，收发信机原理属于 /transceiver。 23 台 ·… |
| 标签行 | STATIC LIBRARY · 编译期 / SIG · READ / LOCAL ONLY · 只存本机 |
| 读法顺序 | 01 按用途找起点 → 02 选类别与机型 → 03 看雷达与得分 → 04 录自己的实测 |
| 页头右栏仪器 | 正文：「机型矩阵 / MODEL MATRIX 23 UNITS · 6 BAYS HF 全段 5 IC-7300FT-891FT-710IC-7610FTdx10 便携 QRP 4 G90IC-705KX2FT-818 手持 5 UV-5RFT-60RFT-5DRAT-D878UV …」；注记：「型号来自 gear::GEAR；圆点 = 原表有接收机实测（仅 HF / 便携 8 台），不标价格与具体读数。」 |

本页由 5 个结构块组成，主要面板：01 按用途推荐 / USE-CASE BRIEFS、02 选机台 / RIG SELECTOR、03 对比台 / COMPARE、04 实测台 / LOCAL BENCH。

**自由区块（无面板外壳）**
- 读数（4 项）：精选机型 台 / 按用途推荐 条 / 有接收机实测 台 / 并排上限 台

**01 按用途推荐 / USE-CASE BRIEFS** · 8 条 · 用途 → 机型 → 理由
- 正文：「从用途出发的 8 个起点：每条只重复 core 的三字段（用途 / 推荐机型 / 理由），不参与下面的加权得分，也不替代并排对比。机型串按 " / " 拆成 chip 只服务扫读，原文整句仍在「理由」里。」
- 卡片（8 张）：新手入门（基地台） / 低预算入门 HF / 便携 / SOTA / POTA / 首次购买手台 等 8 项
- 注记：「8 × 3 = 24 段原文来自 gear::GEAR_PICKS；编号 P1–P8 照 core 行序，只作定位，不是评分或排序。」

**02 选机台 / RIG SELECTOR** · 6 类 · 最多 4 台 · 4 个用途预设
- 正文：「选择类别与机型（最多 4 台）并排对比规格与点评。规格取公开且稳定的高层次信息，价格档为相对定位。类别互斥；机型可多选，选中顺序就是雷达与表格的列序；用途预设决定雷达看哪几条轴、加权得分怎么算。权重条按预设的六轴权重画，未计入的轴标 —。」
- 正文：「A类别6 类 · 互斥」
- 条目行（6 条）：HF / 全段收发信机 / 便携 / QRP 电台 / 手持对讲机 / 车载电台 等 6 项
- 正文：「B机型HF / 全段收发信机 · 已选 3 / 4」
- 条目行（5 条）：IC-7300 / FT-891 / FT-710 / IC-7610 等 5 项
- 正文：「COMPARE ORDER Icom IC-7300S1Yaesu FT-891S2Yaesu FT-710S3 3 / 4」
- 正文：「C按用途加权追稀有台 · 权重和 = 1 · 6 轴」
- 条目行（4 条）：追稀有台 / 竞赛强台 / 野外便携 / 卫星通联
- 条目行（6 条）：窄间隔动态范围 / 宽间隔动态范围 / 噪声底 / 功率 等 6 项
- 注记：「类别与机型来自 gear::{GEAR, GEAR_CATEGORIES}；权重来自 gear_score::PRESETS（DX .35/.35/.10/.10/.05/.05 等）。「最短/优先」短句是设计标注，不是产品字段。」

**03 对比台 / COMPARE** · 3 台 · 追稀有台 · 实线 = 库 / 原表
- 正文：「六轴是固定标尺：动态范围 60–115 dB、噪声底 −140…−100 dBm、功率 5–150 W（对数）、频段上限 28–2500 MHz（对数）、模式数 1–8。越靠外越好；该轴无数据时画在圆心。得分只按有数据的轴加权，缺的轴跳过并把权重归一化。」
- 注记：「六轴雷达图本库内可比的固定标尺 · 越靠外越好」
- 像素化 SVG 图形：「六轴雷达图：Icom IC-7300、Yaesu FT-891、Yaesu FT-710；轴为窄间隔动态范围、宽间隔动态范围、噪声底、功率、频段上限、模式数。由 gear_score 的归一化值计算。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 条目行（4 条）：Icom IC-7300实线 / Yaesu FT-891实线 / Yaesu FT-710实线 / 我的实测录入后叠加
- 注记：「加权得分（按用途）追稀有台 · 0–100」
- 条目行（3 条）：Icom IC-7300 / Yaesu FT-891 / Yaesu FT-710
- 注记：「得分 = 有数据的轴按权重归一化后 ×100；有数据的轴少于两条时判「依据不足」，不拿一条轴硬算。」
- 条目行（3 条）：依据不足 · 状态示意 / Baofeng UV-5R / 缺：窄间隔 · 宽间隔 · 噪声底
- 表格（4 列 × 15 行）：表头 参数 / IcomIC-7300 / YaesuFT-891 / YaesuFT-710；样例行 器材库 / LIBRARY / 品牌 / Icom / Yaesu / Yaesu
- 注记：「SWIPE窄屏时表格在自身框内横向滚动；首列固定，三台逐列对照。」
- 卡片（3 张）：本表为客观规格与共识点评整理，不构成购买建议，也未收录具体售价；购买前请以厂商与经销商的最新资料为准。 / REVIEWS / SOURCE
- 注记：「品牌 / 价格档 / 频段 / 功率 / 模式 / 特点 / 点评是库字段；窄间隔 / 宽间隔 / 噪声底 / 实测时间是 gear_rx 原表；得分与「最好」由 gear_score 现场计算。分组行只排列顺序，不改写任何原文。」

**04 实测台 / LOCAL BENCH** · 4 项 × 3 台 · 只存本机
- 正文：「录入你自己测的值：有基准的项（噪声底、RMDR）会以同色虚线叠加到对比图上，打分也改用它；没测的项沿用原表。工作电流与相位噪声本库没有可比基准，只作个人记录。数据只写 localStorage 的 gear-measurements，不进任何导出。」
- 正文：「机型 工作电流接收机噪声底2 kHz 间隔动态范围（RMDR）10 kHz 间隔相位噪声 操作」
- 条目行（6 条）：IcomIC-7300 / 工作电流A 记录 / 噪声底dBm 叠加 / RMDRdB 叠加 等 6 项
- 条目行（6 条）：YaesuFT-891 / 工作电流A 记录 / 噪声底dBm 叠加 / RMDRdB 叠加 等 6 项
- 条目行（6 条）：YaesuFT-710 / 工作电流A 记录 / 噪声底dBm 叠加 / RMDRdB 叠加 等 6 项
- 正文：「MEASURE CONDITIONS」
- 条目行（4 条）：工作电流 / 接收机噪声底 / 2 kHz 间隔动态范围（RMDR） / 10 kHz 间隔相位噪声
- 正文：「错误态示意越界值不保存 接收机噪声底 dBm 叠加 请填 -150–-80 之间的数值，未保存」
- 条目行（3 条）：无本地实测 → 不画虚线；得分不带「含你的实测值」。 / 半截输入（- / 1.）只留在草稿，不落库；继续输入不会被格式化覆盖。 / 清空 → 四项清空、日期行消失、存储中的这条记录删除。
- 注记：「字段顺序照 gear_user::UserField::ALL；只有噪声底与 RMDR 有可比基准（has_baseline = true），另两项只作个人记录。输入区间：电流 0.1–40 A、噪声底 −150…−80 dBm、RMDR 40–130 dB、相位噪声 −160…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_gear`（[pg_gear.js](../modern/s9/src/pages/pg_gear.js)）；对应重设计文档 [`s9-gear-page-redesign.md`](../modern/s9-gear-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张推荐表 + 一张 2,216px 的参数对比卡」改成一座选机决策台（RIG DECISION DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：库 / 推荐 / 要点恒非空（gear_ids_are_unique / every_category_has_models / picks_and_tips_are_populated 断言）；未选机型时对比区显示提示；本地实测默认为空；无 RX 数据的机型在表里显示「未收录」

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/gear` 条目为 `custom: true`，页面文件 [`press/pages/gear.js`](press/pages/gear.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
