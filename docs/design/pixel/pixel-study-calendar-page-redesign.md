# PIXEL PRESS · 备考日历页面设计（`/study-calendar`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/study-calendar` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/study-calendar.js`](press/pages/study-calendar.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/study-calendar` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/study-calendar` |
| 注册表标题 | 备考日历 |
| 页头标题 | 备考日历 |
| 分组 / 签名 | 备考闭环 / `board` |
| 现代风页面板 | `pg_study_calendar`（key `examData`） |
| 数据来源 | learning-plan · study-daily · mistake-book · exam-history · 题库 JSON（unseen） |
| 可得状态 | 本地存档 · 无需联网 |
| 空态策略 | 未设考试日期 / 14 天无到期错题 / 最近 14 天无作答 |
| 页面实现 | [`press/pages/study-calendar.js`](press/pages/study-calendar.js) · [`../modern/s9/src/pages/pg_study_calendar.js`](../modern/s9/src/pages/pg_study_calendar.js) 的像素风重排 |

> 口径：只读本地四个 key；题库 JSON 仅用于未做题数，不请求后端。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 备考计划 / 今日任务 / 未来 14 天复习日历 / 最近 14 天作答 | learning-plan · study-daily · mistake-book · exam-history · 题库 JSON（unseen） | 本地存档 · 无需联网 |
| 空态策略 | 未设考试日期 / 14 天无到期错题 / 最近 14 天无作答 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | LEARNING / STUDY CALENDAR |
| 主张（h1） | 备考日历 |
| 副题 | 未来 14 天的复习节奏与压力，一眼看清 |
| 导语 / 边界说明 | 2026/12/12 → 2026/12/25 · 滚动 14 天 · 含今天 |
| 标签行 | LOCAL DATA / 示意样本 |
| 页头右栏仪器 | 读数（3 项）：近 14 天 60题 / 活跃 10天 / 峰值 11题；热力格（32 格，7 列）：「最近 32 天作答热力」；注记：「点击日期查看当日记录；本地数据。」 |

本页由 4 个结构块组成，主要面板：备考计划 / STUDY PLAN、未来 14 天复习日历 / 14-DAY ROSTER、今日任务 / TODAY、最近 14 天作答 / LAST 14 DAYS、状态样例 / STATES。

**备考计划 / STUDY PLAN** · LOCAL · 改完即生效
- 正文：「距 A 类考试 8天 2026-12-20 周日」
- 标签：学习期
- 卡片（3 张）：考试日期 / 报考类别 / 每日提醒时间

**未来 14 天复习日历 / 14-DAY ROSTER** · 2026/12/12 → 2026/12/25 · 含今天 · 全部题库
- 注记：「共 37 道待复习 峰值 12 道 7 天建议模拟考」
- 条目行（14 条）：12 / 8 / 5 / 3 等 14 项
- 注记：「「待复习」为当天到期（含已逾期）的全部题库错题；「建议模拟考」出现在考试前 7 天内，题库刷完时今日任务另建议。」

**并排面板（第 3 组）**

**今日任务 / TODAY** · A 类
- 正文：「距 A 类考试还有 8 天 今天已作答 0 题（全部题库），其中新题 0 题」
- 条目行（4 条）：做新题 0 / 98 / 复习错题 12 题 / A 类模拟考试 1 套 / 必背考点速查

**最近 14 天作答 / LAST 14 DAYS** · 含今天
- 正文：「2026/11/29 → 2026/12/12 · 全部题库」
- 柱状读数（14 柱）：「最近 14 天共 60 题，峰值 11 题」
- 注记：「共 60 题 · 峰值 11 题」

**状态样例 / STATES** · 完成 · 未设日期 · 14 天全零 · 最近 14 天全零
- 条目行（4 条）：做新题 98 / 98 / 未设定考试日期 / 14 天内没有到期错题 / 最近 14 天还没有作答记录
- 注记：「以上为状态示意，不是业务读数。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_study_calendar`（[pg_study_calendar.js](../modern/s9/src/pages/pg_study_calendar.js)）；对应重设计文档 [`s9-study-calendar-page-redesign.md`](../modern/s9-study-calendar-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「一张 489px 的计划卡 + 一张没有重点的 14 行日期表」改成一张备考排班台（STUDY ROSTER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未设考试日期 / 14 天无到期错题 / 最近 14 天无作答

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/study-calendar` 条目为 `custom: true`，页面文件 [`press/pages/study-calendar.js`](press/pages/study-calendar.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
