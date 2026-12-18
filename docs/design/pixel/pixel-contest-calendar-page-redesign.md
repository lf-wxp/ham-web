# PIXEL PRESS · 竞赛日历页面设计（`/contest-calendar`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/contest-calendar` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/contest-calendar.js`](press/pages/contest-calendar.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/contest-calendar` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/contest-calendar` |
| 注册表标题 | 竞赛日历 |
| 页头标题 | 竞赛日历 |
| 分组 / 签名 | 工具与实时 / `log` |
| 现代风页面板 | `pg_contest_calendar`（key `toolLog`） |
| 数据来源 | ham_web_core::contest_calendar::{CONTEST_CALENDAR（18 站 × 7 字段 + contest_id）, next_start} · countdowns · data/i18n/{zh,en,es}/contest.json |
| 可得状态 | 静态赛历 + 本地提醒 · 本地可得；页尾无外壳块 |
| 空态策略 | 18 站恒非空；无本地提醒时只显示赛历；本页无加载 / 错误 / 空态；题库与相关主题均未登记 |
| 页面实现 | [`press/pages/contest-calendar.js`](press/pages/contest-calendar.js) · [`../modern/s9/src/pages/pg_contest_calendar.js`](../modern/s9/src/pages/pg_contest_calendar.js) 的像素风重排 |

> 口径：不写 URL / 不发请求；只有「加入提醒」写本地 countdowns（标题「竞赛：名称」，目标为下一届开始日 UTC 零点），并弹成功 Toast。设计板的月份矩阵、年份分组、跨年断点、下一站旗、模式色与「仅赛历」是呈现派生，18 条名称 / 模式 / 月日 / 持续 / 交换 / 简介不改写。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 18 站 × 7 字段 + contest_id / 14 站有录入模板 / 18 个加入提醒 / 2 条参赛小贴士 / 页尾 0 块（自测 / 相关 / 溯源） | ham_web_core::contest_calendar::{CONTEST_CALENDAR（18 站 × 7 字段 + contest_id）, next_start} · countdowns · data/i18n/{zh,en,es}/contest.json | 静态赛历 + 本地提醒 · 本地可得；页尾无外壳块 |
| 空态策略 | 18 站恒非空；无本地提醒时只显示赛历；本页无加载 / 错误 / 空态；题库与相关主题均未登记 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / CONTEST TIMETABLE |
| 主张（h1） | 竞赛日历 |
| 副题 | 全球主要竞赛 · 加入倒计时提醒 |
| 导语 / 边界说明 | 按下一届开始时间排序：18 站从 2026 年 10 月排到 2027 年 9 月，每站只出现一次。先看下一站，再沿 2026 年尾与 2027 赛季读台账；有录入模板的 14 站可开新场次，18 站都能加入提醒。 SCOPE赛历归本页；竞赛录入归 /contest-log，倒计时列表归 /countdown，通联竞赛总览归 /contest，年度活动归 /events。本页不录入、不计分、不筛选。 |
| 标签行 | 编译期 / SIG · LOG / UTC 起始 / 本地倒计时 / 无筛选 |
| 读法顺序 | 01 看下一站 → 02 读跨年台账 → 03 记两条要点 |
| 页头读数 | 18站竞赛14可开场次11有赛月份4种模式 / 18站竞赛 / 14可开场次 / 11有赛月份 / 4种模式 |
| 页头右栏仪器 | 读数（5 项）：SEASON READOUT / 赛历读数 — / 读数 18 / CQ WW SSB 2026-10-24 / 读数 10 / 读数 6 |

本页由 2 个结构块组成，主要面板：01 赛季台账 / SEASON LEDGER、02 参赛小贴士 / FIELD NOTES。

**01 赛季台账 / SEASON LEDGER** · 18 站 · 按下一届开始 · UTC · 3 × 24h / 15 × 48h
- 注记：「全年竞赛（按下一届开始时间排序）」
- 正文：「每一条保留旧页的六个字段：名称 / 模式 / 日期 / 持续 / 交换 / 简介；有录入模板的给「开新场次」，全部 18 站都能「加入提醒」。第一站展开为「下一站」，其余按日期读。」
- 正文：「2026 剩余 4 站 · 10–12 月 04 / 18」
- 条目行（4 条）：10 / 11 / 11 / 12
- 正文：「YEAR BREAK / 跨年 2026 → 2027 1 月无赛 · 下一届从 2027-02-14 开始」
- 正文：「2027 14 站 · 赛季 · 2–9 月 18 / 18」
- 条目行（14 条）：02 / 02 / 03 / 03 等 14 项
- 注记：「LEDGER END / 18 OF 18」
- 正文：「最后一条是 2027-09-26 的 CQ WW RTTY。每站只列下一届，所以 2027 年 10–12 月的场次不在本表重复出现；它们会在本届结束后成为新的「下一届」。」
- 条目行（2 条）：日期为 UTC 起始（常见规则推算），具体以主办方公告为准；「加入提醒」会把开赛时间写入倒计时，到期通过浏览器通知提醒。 / 年份分组与跨年断点只按下一届日期切分：4 站在 2026 年尾、14 站在 2027 年赛季；1 月是唯一空月。

**02 参赛小贴士 / FIELD NOTES** · 2 条 · 原文照录 · 1 个入口
- 卡片（2 张）：竞赛常用「CQ TEST」呼叫，回答前先听清对方守听频率（如 UP 5）。 / 赛后可到「竞赛录入」快速记录，并一键导出 Cabrillo 日志提交。
- 正文：「前往竞赛录入 →」
- 注记：「两条正文逐字取产品文案；CQ TEST / CABRILLO 是从正文摘出的词，不是新步骤或检查项。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_contest_calendar`（[pg_contest_calendar.js](../modern/s9/src/pages/pg_contest_calendar.js)）；对应重设计文档 [`s9-contest-calendar-page-redesign.md`](../modern/s9-contest-calendar-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张 18 行等权长表 + 一张小贴士卡」改成一张赛季时刻表（SEASON TIMETABLE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：18 站恒非空；无本地提醒时只显示赛历；本页无加载 / 错误 / 空态；题库与相关主题均未登记

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/contest-calendar` 条目为 `custom: true`，页面文件 [`press/pages/contest-calendar.js`](press/pages/contest-calendar.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
