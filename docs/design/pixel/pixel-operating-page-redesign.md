# PIXEL PRESS · 通联实务页面设计（`/operating`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/operating` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/operating.js`](press/pages/operating.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/operating` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/operating` |
| 注册表标题 | 通联实务 |
| 页头标题 | 通联实务 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_operating`（key `operating`） |
| 数据来源 | ham_web_core::operating::{CONTACT_STEPS, LOG_FIELDS, QSL_FIELDS, REPEATER_TIPS, GROUNDING_TIPS} · data/knowledge-i18n/{en,es}/operating.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（operating_data_populated 断言：5 组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/operating.js`](press/pages/operating.js) · [`../modern/s9/src/pages/pg_operating.js`](../modern/s9/src/pages/pg_operating.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；23 个条目共 38 段原文逐字照录 core，中文经知识库词典翻译（37 键；CQ 英文句原样保留）。工序单、四拍标签、日志序号、QSL 卡面、上下行示意与安全短名是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 拍通联流程（步骤名 / 说明） / 7 个日志字段（字段 / 记录内容） / 4 个 QSL 区块（区块名 / 确认内容） / 4 条中继台要点 / 4 条接地与防雷要点 / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 23 条 | ham_web_core::operating::{CONTACT_STEPS, LOG_FIELDS, QSL_FIELDS, REPEATER_TIPS, GROUNDING_TIPS} · data/knowledge-i18n/{en,es}/operating.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（operating_data_populated 断言：5 组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / QSO RUN SHEET |
| 主张（h1） | 通联实务 |
| 副题 | 通联流程 · 日志 · QSL · 中继台 · 接地防雷 |
| 导语 / 边界说明 | 把一次通联的五道工序放在同一张工序单上：先按四拍完成通联，再把这次通联写进日志、填进 QSL；中继台与接地防雷是上台前后都要守住的两条底线。38 段原文逐字照录，只重排版面。 SCOPE只读速查 · 不含呼号查询、日志录入、QSL 寄送或中继参数计算；页尾自测与相关主题由路由外壳追加。 23 条 · 38 段原文 · 5 道工序 4 拍 7 字段 4 区块 4 条 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 页头右栏仪器 | 正文：「RUN SHEET / 5 工序38 段原文」；条目行（5 条）：通联流程 / 通联日志 / QSL 卡片 / 中继台 等 5 项；注记：「3 题自测3 条相关37 个译键」 |

本页由 3 个结构块组成，主要面板：01 通联流程 / QSO SEQUENCE、02 通联日志 / LOGBOOK、03 QSL 卡片 / QSL CARD、04 中继台 / REPEATER、05 接地与防雷 / GROUNDING。

**01 通联流程 / QSO SEQUENCE** · 4 拍 · 一条完整通联 · 原文照录
- 正文：「按一次通联的顺序读：先报呼号发起，再应答确认并给出信号报告，简短交换信息，最后致 73 转入守听。四拍按顺序读，步与步之间不标时长。」
- 条目行（4 条）：发起呼叫 / 应答确认 / 交换信息 / 通联结束
- 注记：「4 个步骤名与 4 段说明逐字来自 ham_web_core::operating::CONTACT_STEPS；CALL / REPLY / EXCHANGE / CLOSE 与 TX 标签是呈现派生，不表示时间或时长。」

**并排面板（第 2 组）**

**02 通联日志 / LOGBOOK** · 7 个字段 · 字段表
- 正文：「日志要能复盘这次通联：日期与时间按 UTC 记，模式写清 CW / SSB / FM / FT8，备注留给对方 QTH、设备与姓名。七个字段都在下面。」
- 正文：「QSO LOG7 FIELDS」
- 条目行（7 条）：日期 / 时间 / 频率 / 模式 等 7 项
- 注记：「7 个字段名与 7 段说明逐字来自 ham_web_core::operating::LOG_FIELDS；01–07 序号与分格线是呈现派生，UTC 提示来自原文括注。」

**03 QSL 卡片 / QSL CARD** · 4 个区块 · 一张卡面
- 正文：「QSL 卡是通联后的书面确认：卡面要能对上双方呼号，写清这次通联的日期、时间、频率、模式与信号报告，再留下双方信息与签名。」
- 正文：「QSL / CONTACT CONFIRMATION QSL」
- 条目行（4 条）：双方呼号 / 确认内容 / 双方信息 / 签名
- 注记：「4 BLOCKS」
- 注记：「4 个区块名与 4 段说明逐字来自 ham_web_core::operating::QSL_FIELDS；卡面、邮票形与分格线是呈现派生，不填示例呼号、日期或信号报告。」

**并排面板（第 3 组）**

**04 中继台 / REPEATER** · 4 条 · 异频 · 亚音 · 秩序 · 频差
- 正文：「中继台把上行与下行分开：你发射在上行，收听在下行，二者的差就是频差。多数中继还要亚音才开得开。」
- 像素化 SVG 图形：「中继台上下行示意：你的电台从上行把信号发射到中继台，中继台从下行把信号送回你的收听；上行是发射频率、下行是收听频率，二者之差为频差；多数中继台发射时需加亚音（CTCSS）。示意图不标具体频率。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「示意 · 不标具体频率与亚音值」
- 条目行（4 条）：中继台上下行异频：上行是你的发射频率，下行是收听频率，二者之差为频差。 / 多数中继台发射时需加亚音（CTCSS），否则无法打开中继。 / 上台先报呼号，通联简短，留出间隔让其他台插入。 / VHF 频差通常 0.6 MHz，UHF 通常 5 MHz。
- 注记：「4 条要点逐字来自 ham_web_core::operating::REPEATER_TIPS；上下行示意图只复述第 1 条与第 2 条的关系，短标签异频 / 亚音 / 先报呼号 / 频差从原文摘词。」

**05 接地与防雷 / GROUNDING** · 4 条 · 电台安全基线
- 正文：「四条合起来是接地、进线、雷电与电力线四道检查；雷电这条用红色标出，提醒它是停机条件，不是可选项。」
- 条目行（4 条）：接地 / 避雷器 / 雷电 / 电力线
- 注记：「4 条逐字来自 ham_web_core::operating::GROUNDING_TIPS；01–04 序号、短名与语气色是呈现派生，未改写原文，也未新增施工规范。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_operating`（[pg_operating.js](../modern/s9/src/pages/pg_operating.js)）；对应重设计文档 [`s9-operating-page-redesign.md`](../modern/s9-operating-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「五张等权卡片」改成一座通联工序台（QSO RUN SHEET）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（operating_data_populated 断言：5 组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/operating` 条目为 `custom: true`，页面文件 [`press/pages/operating.js`](press/pages/operating.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
