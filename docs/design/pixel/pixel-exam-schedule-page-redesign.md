# PIXEL PRESS · 考试日程页面设计（`/exam-schedule`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/exam-schedule` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/exam-schedule.js`](press/pages/exam-schedule.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/exam-schedule` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/exam-schedule` |
| 注册表标题 | 考试日程 |
| 页头标题 | 考试日程 |
| 分组 / 签名 | 备考闭环 / `index` |
| 现代风页面板 | `pg_exam_schedule`（key `examData`） |
| 数据来源 | ham_web_core::exam_schedule 静态渠道清单 |
| 可得状态 | 静态说明 · 本站不存考试日期 |
| 空态策略 | 不展示日期 / 倒计时；只给查询渠道 |
| 页面实现 | [`press/pages/exam-schedule.js`](press/pages/exam-schedule.js) · [`../modern/s9/src/pages/pg_exam_schedule.js`](../modern/s9/src/pages/pg_exam_schedule.js) 的像素风重排 |

> 口径：产品明确不发布日期；设计板不得画成已有排期数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 查询渠道 / 确认清单 / 下一步说明 | ham_web_core::exam_schedule 静态渠道清单 | 静态说明 · 本站不存考试日期 |
| 空态策略 | 不展示日期 / 倒计时；只给查询渠道 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / INDEX |
| 主张（h1） | 考试日程 |
| 副题 | 排期由各省无线电管理机构发布，这里给出查询渠道与核对要点 |
| 导语 / 边界说明 | — |
| 标签行 | 静态说明 / 本站不存日期 |

本页由 5 个结构块组成，主要面板：01 去哪里查 / WHERE TO LOOK、02 看到公告后核对 / CHECK THESE、03 查到日期之后 / AFTER THE DATE、口径与边界 / RULES。

**自由区块（无面板外壳）**
- 注记：「READ FIRST」
- 正文：「本站不发布考试排期，也不跟踪各地的报名时间。考试时间以省级无线电管理机构的公告为准；查到日期后，把它记进备考计划与倒计时，按考试日倒排复习任务。」
- 条目行（3 条）：查渠道 / 核对公告 / 接上站内

**01 去哪里查 / WHERE TO LOOK** · 渠道 · 3 个 · 先全国后本省再考点
- 条目行（3 条）：CRAC 官网 / 省级无线电管理机构 / 考点与本地协会
- 注记：「只有 CRAC 有统一官网；省级机构与考点各写各的入口，没有统一网址，入口一栏写成可以照做的句子。」

**02 看到公告后核对 / CHECK THESE** · 核对项 · 5 项 · 按公告逐条对照
- 条目行（5 条）：公告对应的类别 / 报名截止与材料 / 考试方式与时长 / 考点与场次 等 5 项
- 注记：「这五项决定「报了名能不能进考场」；公告里没写的，按报名渠道问清楚。」

**03 查到日期之后 / AFTER THE DATE** · 站内入口 · 3 个 · 先排任务再设提醒最后摸底
- 条目行（3 条）：填进备考计划 / 加一条倒计时 / 先做一套模拟考试

**口径与边界 / RULES** · 静态页 · 没有读数 · 没有筛选与详情
- 条目行（3 条）：1 个外链 + 3 个站内跳转 / 本页没有业务读数 / 没有筛选、详情与写操作

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_exam_schedule`（[pg_exam_schedule.js](../modern/s9/src/pages/pg_exam_schedule.js)）；对应重设计文档 [`s9-exam-schedule-page-redesign.md`](../modern/s9-exam-schedule-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「三张同权重卡片依次往下堆」改成一张排期查证台（SCHEDULE LOOKUP）：一条流程、三个编号段、一个主行动。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：不展示日期 / 倒计时；只给查询渠道

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/exam-schedule` 条目为 `custom: true`，页面文件 [`press/pages/exam-schedule.js`](press/pages/exam-schedule.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
