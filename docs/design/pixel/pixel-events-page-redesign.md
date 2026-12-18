# PIXEL PRESS · 活动日历页面设计（`/events`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/events` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/events.js`](press/pages/events.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/events` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/events` |
| 注册表标题 | 活动日历 |
| 页头标题 | 活动日历 |
| 分组 / 签名 | 传播与设备 / `log` |
| 现代风页面板 | `pg_events`（key `operating`） |
| 数据来源 | ham_web_core::events::HAM_EVENTS（10 × 8）· events::next_start · ham_web_core::meteor_showers::timetable（IMO 表 5 · 2026-12-12 快照 7 行）· data/knowledge-i18n/{en,es}/{events,meteor_showers}.json · data/i18n/{zh,en,es}/{knowledge,contest,common}.json · events.rs::TRACKING_LINKS（6）· related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；「加入提醒」写本地 countdowns（可清空） |
| 空态策略 | 十场活动恒非空（events_sorted_and_populated 断言：≥ 8 条、类别合法、日期合法、官网为空串或 https）；流星窗口可能为空并显示固定空句；/events 不在 TOPIC_TOPS，自测块不出现 |
| 页面实现 | [`press/pages/events.js`](press/pages/events.js) · [`../modern/s9/src/pages/pg_events.js`](../modern/s9/src/pages/pg_events.js) 的像素风重排 |

> 口径：十场活动的八字段逐字照录 core，中文经知识库词典翻译（events.json en / es 各 26 键；meteor_showers.json 各 37 键，本页用其中 7 场）；日期为每年常见安排，页脚保留原文口径。年度轨道、下一场闸门、季度分组、流星窗口标尺、ZHR 条与页头计数是呈现派生：轨道按每场下一届开始时间的月份落位并保留 5 个空月，闸门按 UTC 日期差算 D-day，ZHR 条只按本窗最大 150 线性缩放；原文仍逐条在账本与流星表里。唯一写操作是「加入提醒」：把「活动：名称」与下一届开始日 UTC 零点写入 countdowns，并弹成功 Toast（可重复加入，产品无去重）；不写 URL、不发请求。页尾相关主题 3 条由路由外壳追加；/events 不在 topic_quiz::TOPIC_TOPS，自测块不出现；EventsPage 未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 10 场活动 × 8 字段（名称 / 类别 / 月 / 日 / 持续 / 地点 / 官网 / 简介） / 按下一届开始时间排序 / 未来 12 个月年度轨道与季度分组（呈现派生） / 下一场闸门 D-day（按 UTC 日期差） / 7 场流星窗口（4 场即将到峰值 + 3 场峰值已过仍在活动） / ZHR 读数与 30 天窗口标尺（呈现派生） / 6 个追踪入口 / 相关主题 3 条（外壳） / 自测 0 题（未登记） / 站内搜索 10 条 | ham_web_core::events::HAM_EVENTS（10 × 8）· events::next_start · ham_web_core::meteor_showers::timetable（IMO 表 5 · 2026-12-12 快照 7 行）· data/knowledge-i18n/{en,es}/{events,meteor_showers}.json · data/i18n/{zh,en,es}/{knowledge,contest,common}.json · events.rs::TRACKING_LINKS（6）· related::RELATED · core::search | 编译期静态数据 · 本地可得；「加入提醒」写本地 countdowns（可清空） |
| 空态策略 | 十场活动恒非空（events_sorted_and_populated 断言：≥ 8 条、类别合法、日期合法、官网为空串或 https）；流星窗口可能为空并显示固定空句；/events 不在 TOPIC_TOPS，自测块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / ANNUAL ALMANAC |
| 主张（h1） | 活动日历 |
| 副题 | 展会 · 火腿节 · 年度通联活动 |
| 导语 / 边界说明 | 按下一届开始时间排序：先看最近一场，再沿未来 12 个月读全年十场；流星只列正在活动或 30 天内到峰值的场次。页面主体只读，唯一的写操作是「加入提醒」把开始时间写入 /countdown（标题「活动：…」）；官网指向主办方，竞赛日历与我的倒计时在页头。 SCOPE赛事日程归 /contest-calendar；倒计时列表归 /countdown；DX 远征、海岛、山野与稀有度分别归 /dxpedition、/iota、/portab… |
| 标签行 | STATIC · 编译期 / SIG · LOG / LOCAL REMINDER · 本地倒计时 / NO FILTER · 无筛选 |
| 读法顺序 | 01 看年轨 → 02 读账本 → 03 守流星 → 04 追远征 |
| 页头读数 | 10 场活动·2 类·7 个月有活动·7 场流星雨·6 个延伸入口 / 通联活动 全球 1 天 |
| 页头右栏仪器 | 正文：「NEXT EVENT / 下一场 D-44 2027 年 1 月 01/25」；小标题：冬季野外设台日；正文：「通联活动 全球 1 天」；注记：「2026-12 → 2027-01 按 UTC 日期差」；注记：「十场活动按下一届开始时间排序；第 1 条落到 2027 年 1 月 25 日，距快照 44 天。设计板冻结 2026-12-12 12:00 UTC；产品读本机 UTC 日期。」 |

本页由 4 个结构块组成，主要面板：01 年度轨道 / YEAR RAIL、02 活动账本 / EVENT LEDGER、03 流星窗口 / METEOR WINDOW、04 追踪 DX 远征与竞赛 / FOLLOW-UP。

**01 年度轨道 / YEAR RAIL** · 未来 12 个月 · 7 个月有活动 · 5 个空月
- 正文：「展会 · 火腿节 3 通联活动 7 NOW 2026-12-12 · NEXT 2027-01-25」
- 条目行（12 条）：12 2026 现在 — / 01 2027 冬季NEXT / 02 2027 — / 03 2027 — 等 12 项
- 注记：「展会 · 火腿节 通联活动 现在 / 下一场 短名只服务轨道；全名、简介与地点见 02。」
- 注记：「月份取每场下一届开始时间；轨道是「从快照月起未来 12 个月」的滚动窗，不是日历年。5 个空月保留：12 月现在没有活动，2 / 3 / 9 / 11 月也没有。十场都在窗内各出现一次。」

**02 活动账本 / EVENT LEDGER** · 10 场 · 按下一届开始时间 · 官网 3 · 加入提醒 10
- 注记：「全年活动（按下一届开始时间排序）」
- 正文：「每一条保留旧页的六个字段：名称 / 类别 / 日期 / 持续 / 地点 / 简介；有官网的给官网，没有官网的不画假链接。「加入提醒」仍是唯一的写操作。」
- 正文：「Q1 2027 · 1–3 月 1 场」
- 条目行（1 条）：01
- 正文：「Q2 2027 · 4–6 月 5 场」
- 条目行（5 条）：04 / 05 / 06 / 06 等 5 项
- 正文：「Q3 2027 · 7–9 月 3 场」
- 条目行（3 条）：07 / 08 / 08
- 正文：「Q4 2027 · 10–12 月 1 场」
- 条目行（1 条）：10
- 卡片（2 张）：日期为每年常见安排（多在周末，逐年浮动），以主办方公告为准；「加入提醒」会把开始时间写入倒计时，到期通过浏览器通知提醒。 / 季度只按「下一届所在月」分组（Q1

**03 流星窗口 / METEOR WINDOW** · 7 场 · 30 天窗口 · 数据：IMO Meteor Shower Calendar 2026
- 注记：「流星雨时刻表」
- 正文：「旧页只列正在活动或 30 天内到峰值的场次。快照里是 4 场即将到峰值 + 3 场峰值已过但仍在活动期；这三场与旧页一样写「峰值已过」，单列后不再和四场「N 天后」混读。」
- 正文：「WINDOW · 30 天 2026-12-12 → 2027-01-11」
- 注记：「12/14双子座流星雨2 天后12/22小熊座流星雨10 天后12/23后发座贝伦尼斯流星雨11 天后1/3象限仪座流星雨22 天后」
- 正文：「已过峰值 · 仍在活动 12/7船尾座–船帆座流星雨12/9长蛇座 σ 流星雨12/9麒麟座流星雨」
- 条目行（7 条）：双子座流星雨 Geminids 正在活动 / 小熊座流星雨 Ursids / 后发座贝伦尼斯流星雨 Comae Berenicids 正在活动 / 象限仪座流星雨 Quadrantids 等 7 项
- 卡片（2 张）：峰值日只对 2026 年精确（峰值由太阳黄经决定，换年会差一天上下） / 窗口规则：正在活动的场次无论峰值远近都列出

**04 追踪 DX 远征与竞赛 / FOLLOW-UP** · 6 个入口 · 静态登记 · 跳转离开本页
- 正文：「旧页的六个追踪入口原样保留：竞赛日历、DX 远征、DX 实时热点、IOTA 海岛通联、SOTA / POTA 与 DXCC 稀有度榜单。每个入口是一张编号卡，名称与说明逐字照录。」
- 条目行（6 条）：竞赛日历 / DX 远征 / DX 实时热点 / IOTA 海岛通联 等 6 项
- 注记：「6 条来自页面常量 TRACKING_LINKS，顺序即原页顺序；本板只标入口与说明，不复制各页内容，也不新增第 7 个入口。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_events`（[pg_events.js](../modern/s9/src/pages/pg_events.js)）；对应重设计文档 [`s9-events-page-redesign.md`](../modern/s9-events-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张十行平铺的年度活动列表 + 两张同级卡片」改成一部年度活动年鉴（ANNUAL ALMANAC）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：十场活动恒非空（events_sorted_and_populated 断言：≥ 8 条、类别合法、日期合法、官网为空串或 https）；流星窗口可能为空并显示固定空句；/events 不在 TOPIC_TOPS，自测块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/events` 条目为 `custom: true`，页面文件 [`press/pages/events.js`](press/pages/events.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
