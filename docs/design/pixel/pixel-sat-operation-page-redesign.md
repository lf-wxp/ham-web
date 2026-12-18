# PIXEL PRESS · 卫星通联操作页面设计（`/sat-operation`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/sat-operation` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/sat-operation.js`](press/pages/sat-operation.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/sat-operation` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/sat-operation` |
| 注册表标题 | 卫星通联操作 |
| 页头标题 | 卫星通联操作 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_sat_operation`（key `operating`） |
| 数据来源 | ham_web_core::sat_operation::{FM_STEPS, INVERT_RULES, DOPPLER_TIPS, SAT_ETIQUETTE} · data/i18n/{en,es}/knowledge.json（航前句）· data/knowledge-i18n/{en,es}/sat_operation.json · core::search（未登记）· topic_quiz::TOPIC_TOPS（未登记）· related::RELATED（未登记） |
| 可得状态 | 编译期静态数据 · 本地可得；页尾 0 块是未登记，不是空态错误 |
| 空态策略 | 常量恒非空（sat_operation_data_populated 断言：FM 步骤 ≥ 5 / 倒置 ≥ 4 / 多普勒与礼仪非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/sat-operation.js`](press/pages/sat-operation.js) · [`../modern/s9/src/pages/pg_sat_operation.js`](../modern/s9/src/pages/pg_sat_operation.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；6 步、5 条倒置、4 条多普勒与 4 条礼仪共 30 段原文逐字照录 core，中文经知识库词典翻译（en / es 各 30 条）。序号取自 core 标题的 1.–6.，标题正文只保留名称；相位、镜像条、方向屏与摘词 chips 是呈现派生，原文整句仍在各条里。航前句 3 个界面词条拼成一条原生链接到 /satellites，是本页唯一外链。4 个区块标题仍是页面内硬编码中文（i18n 缺口）。页尾 0 块：/sat-operation 不在 topic_quiz::TOPIC_TOPS、不在 related::RELATED，SatOperationPage 未挂 ProvenanceNote；本页常量也未登记 core::search。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条 FM 通联步骤（标题 / 说明） / 5 条倒置规则（术语 / 说明） / 4 条多普勒补偿 / 4 条通联格式与礼仪 / 过境窗 / 镜像条 / 多普勒方向屏（呈现派生） / 航前条外链 /satellites（界面词条） / 自测 0 题（未在 TOPIC_TOPS） / 相关主题 0 条（未在 RELATED） / 站内搜索 0 条（未登记 core::search） | ham_web_core::sat_operation::{FM_STEPS, INVERT_RULES, DOPPLER_TIPS, SAT_ETIQUETTE} · data/i18n/{en,es}/knowledge.json（航前句）· data/knowledge-i18n/{en,es}/sat_operation.json · core::search（未登记）· topic_quiz::TOPIC_TOPS（未登记）· related::RELATED（未登记） | 编译期静态数据 · 本地可得；页尾 0 块是未登记，不是空态错误 |
| 空态策略 | 常量恒非空（sat_operation_data_populated 断言：FM 步骤 ≥ 5 / 倒置 ≥ 4 / 多普勒与礼仪非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | SATELLITE QSO / PASS WINDOW |
| 主张（h1） | 卫星通联操作 |
| 副题 | FM 中继与线性转发器的完整 QSO 流程 |
| 导语 / 边界说明 | 一次过境，六拍完成：进场前查过境，AOS 守听下行并设上行亚音，TCA 报呼号、交换报告，LOS 前报 73 让台。线性转发器另有一条铁律：上行 USB、下行 LSB，边带与调谐方向都相反。 SCOPE本页只讲一次通联怎么做：过境查询与各星上行 / 下行频率交给 /satellites；本页不预测过境、不读 TLE、不接电台，也不写日志。 6 步 · 5 条 · 4 条 · 4 条 · 30 段原文 |
| 标签行 | STATIC · 编译期 / SIG · READ / LINK · /satellites |
| 读法顺序 | 01 进场 → 02 捕获 → 03 通联 → 04 让台 |
| 页头右栏仪器 | 正文：「过境窗 / PASSSCHEMATIC · 示意」；像素化 SVG 图形：「过境窗示意：卫星从左侧 AOS 升起，经过最高点 TCA，在右侧 LOS 落下；地面站用虚线指向卫星。只画相位，不标时间、仰角或轨道。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「01进场PRE 02–03捕获AOS 04–05通联TCA 06收尾LOS」；注记：「6 拍落位：1 进场 · 2–3 AOS · 4–5 TCA · 6 LOS。只画相位，不标时间、仰角或轨道。」 |

本页由 6 个结构块组成，主要面板：FM 卫星通联步骤 / QSO SIX BEATS、线性转发器 · 边带倒置 / INVERTING TRANSPONDER、多普勒补偿 / DOPPLER TRACK、通联格式与礼仪 / OPERATING DISCIPLINE。

**自由区块（无面板外壳）**
- 正文：「先到「业余卫星」页查过境时间与各星上行 / 下行频率，再按本页流程完成通联。」

**自由区块（无面板外壳）**
- 读数（5 项）：通联步骤 步 / 倒置规则 条 / 多普勒 条 / 通联礼仪 条 / 原文 段

**FM 卫星通联步骤 / QSO SIX BEATS** · 6 步 × 2 字段 · 进场 → AOS → 通联 → LOS · 原文照录
- 正文：「六拍是一条时间线：01 在进场前完成，02–03 在 AOS 捕获，04–05 在最高点附近交换，06 在 LOS 前让台。相位只表示阅读顺序，不是真实时刻。」
- 正文：「01进场PRE-FLIGHT 02–03捕获AOS 04–05通联TCA 06收尾LOS」
- 正文：「01 进场 · PRE」
- 小标题：查过境
- 正文：「先在「业余卫星」页查下次过境时间与最大仰角，提前 5 分钟到场准备。 过境时间最大仰角提前 5 分钟 02 捕获 · AOS」
- 小标题：守听下行
- 正文：「把电台调在下行频率守听，确认卫星已过境、转发器有人使用。 下行频率守听确认有人使用 03 捕获 · AOS」
- 小标题：设上行亚音
- 正文：「FM 卫星上行需亚音：多数 67.0 Hz；SO-50 需先发 74.4 Hz 激活、再转 67.0 Hz。 67.0 HzSO-5074.4 Hz 04 通联 · PASS」
- 小标题：报呼号
- 正文：「趁空隙只报自己的呼号（如「BG1ABC」），等待别人点你。 只报呼号BG1ABC等别人点你 05 通联 · PASS」
- 小标题：交换报告
- 正文：「报信号报告（59）与 Maidenhead 网格坐标，确认对方收到。 59Maidenhead确认收到 06 收尾 · LOS」
- 小标题：结束让台
- 正文：「通联务必简短，结束报 73 并让出信道给其他人。 简短73让出信道」
- 注记：「6 组标题与说明逐字照录 ham_web_core::sat_operation::FM_STEPS；序号取自 core 标题的 1.–6.，标题正文只保留名称；相位（进场 / 捕获 / 通联 / 收尾）与英文微标签是呈现派生，不表示真实时刻。」

**线性转发器 · 边带倒置 / INVERTING TRANSPONDER** · 5 条 × 2 字段 · V/u · U/v · 边带 / 频率倒置 · 原文照录
- 正文：「五条里前两条是模式，后三条是同一条铁律的三个面：边带相反（USB → LSB）、频率镜像（高 ↔ 低）、透明回放（能听到自己）。」
- 正文：「倒置关系 / MIRRORUPLINK USB → DOWNLINK LSB」
- 像素化 SVG 图形：「倒置关系示意：上轴为上行 USB，下轴为下行 LSB，两条轴都从左到右由低到高；交叉虚线经过中间的卫星，表示上行高的一端对应下行低的一端，边带与调谐方向相反。只画关系，不标具体频率。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「上行 · USB 镜像 · 高 ↔ 低 下行 · LSB」
- 注记：「只画边带与频率方向的镜像关系；不标具体频率、卫星编号或调谐读数。」
- 正文：「V/u 01」
- 小标题：模式 V/u
- 正文：「上行 VHF、下行 UHF（如 FO-29）：上行 USB、下行 LSB。 VHF上行USB ⇄ UHF下行LSB VHF · 上行UHF · 下行FO-29 U/v 02」
- 小标题：模式 U/v
- 正文：「上行 UHF、下行 VHF（如 AO-73）：上行 USB、下行 LSB。 UHF上行USB ⇄ VHF下行LSB UHF · 上行VHF · 下行AO-73」
- 正文：「03」
- 小标题：边带倒置
- 正文：「线性转发器固定「上行 USB → 下行 LSB」，收发边带相反；记不住就用 CW 最省心。 USB → LSB收发边带相反CW 最省心 04」
- 小标题：频率倒置
- 正文：「倒置转发器：上行频率高的一端对应下行频率低的一端，调谐方向相反。 高 ↔ 低调谐方向相反 05」
- 小标题：透明管道
- 正文：「线性转发器是透明转发，你的上行会立刻从下行转发出来，能听到自己。 透明转发听到自己」
- 注记：「5 组术语与说明逐字照录 ham_web_core::sat_operation::INVERT_RULES；VHF / UHF 与 USB / LSB 只按原文落位；镜像条与三枚字形只画关系，不补频率、卫星编号或调谐读数。」

**多普勒补偿 / DOPPLER TRACK** · 4 条 · AOS / TCA / LOS + 方向 · 原文照录
- 正文：「多普勒是一条从偏高到偏低的时间曲线：AOS 向上、TCA 归零、LOS 向下；FM 只需 ±3～5 kHz，线性转发器要全程跟踪上下行，而且上行与下行的补偿方向相反。」
- 正文：「方向屏 / SHIFTDIRECTION ONLY」
- 像素化 SVG 图形：「多普勒方向示意：AOS 偏高，TCA 归零，LOS 偏低。曲线只画方向，不表示真实 Hz 数值；FM 的 ±3～5 kHz 是原文给出的补偿范围。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「曲线只画偏高 → 归零 → 偏低的方向；刻度不表示真实 Hz 值，±3～5 kHz 是原文给出的 FM 补偿范围。」
- 正文：「AOS ↑ 01」
- 小标题：接近 · 偏高
- 正文：「过境接近（AOS）时卫星靠近，接收到的下行频率偏高，需把接收频率向上微调（约 +3～5 kHz）。 下行偏高向上微调+3～5 kHz TCA 0 02」
- 小标题：最高点 · 归零
- 正文：「过境最高点（TCA）多普勒归零，使用标称频率。 归零标称频率 LOS ↓ 03」
- 小标题：远离 · 偏低
- 正文：「过境远离（LOS）时卫星远离，接收到的下行频率偏低，需把接收频率向下微调。 下行偏低向下微调 BOTH ⇄ 04」
- 小标题：上行 ⇄ 下行 · 方向相反
- 正文：「补偿方向对上行与下行相反：跟踪下行时按上述方向调整，若固定下行于标称（调上行）则方向相反；FM 卫星只需 ±3～5 kHz，线性转发器需全程跟踪上下行。 FM ±3～5 kHz线性全程跟踪方向相反」
- 注记：「4 条逐字照录 ham_web_core::sat_operation::DOPPLER_TIPS；AOS / TCA / LOS、+3～5 kHz 与 ±3～5 kHz 均取自原文；曲线与三站标签只服务扫读。」

**通联格式与礼仪 / OPERATING DISCIPLINE** · 4 条 · 只报三样 / 让弱台 / 全双工 / 指向极化 · 原文照录
- 正文：「四条纪律分别管内容、优先级、双工与天线：只报三样、让弱台先行、尽量全双工、八木指向卫星并匹配极化。」
- 正文：「01 THREE ITEMS」
- 小标题：只报三样
- 正文：「只报呼号、信号报告（59 / 599）与网格坐标，不做长篇闲聊。 呼号59 / 599网格坐标 02 PRIORITY」
- 小标题：让弱台先行
- 正文：「多人抢用同一转发器时，让信号弱、仰角低（即将出窗）的台优先。 信号弱仰角低即将出窗 03 FULL DUPLEX」
- 小标题：全双工
- 正文：「尽量用能同时收发的电台（全双工），否则边发边收会漏听。 同时收发避免漏听 04 AIM & POLARITY」
- 小标题：指向卫星 · 匹配极化
- 正文：「手持八木天线指向卫星，线性卫星需旋转天线匹配极化方向。 八木指向旋转天线匹配极化」
- 注记：「4 条逐字照录 ham_web_core::sat_operation::SAT_ETIQUETTE；标题、英文微标签与 chips 只从原句摘词，不补新的规则、时长或设备型号。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_sat_operation`（[pg_sat_operation.js](../modern/s9/src/pages/pg_sat_operation.js)）；对应重设计文档 [`s9-sat-operation-page-redesign.md`](../modern/s9-sat-operation-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张浅色说明卡 + 四条等权文字块」改成一座过境通联台（PASS QSO DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（sat_operation_data_populated 断言：FM 步骤 ≥ 5 / 倒置 ≥ 4 / 多普勒与礼仪非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/sat-operation` 条目为 `custom: true`，页面文件 [`press/pages/sat-operation.js`](press/pages/sat-operation.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
