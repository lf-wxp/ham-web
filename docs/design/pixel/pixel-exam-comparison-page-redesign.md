# PIXEL PRESS · 多国题库对照页面设计（`/exam-comparison`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/exam-comparison` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/exam-comparison.js`](press/pages/exam-comparison.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/exam-comparison` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/exam-comparison` |
| 注册表标题 | 多国题库对照 |
| 页头标题 | 多国题库对照 |
| 分组 / 签名 | 知识与速查 / `exam` |
| 现代风页面板 | `pg_exam_comparison`（key `reference`） |
| 数据来源 | ham_web_core::exam_comparison::SYSTEMS（中国 A/B/C · 美国 FCC · 英国 Ofcom）· core::provenance["exam-comparison"] |
| 可得状态 | 编译期静态数据 · 本地可得 |
| 空态策略 | SYSTEMS 恒非空（all_systems_are_complete 断言）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/exam-comparison.js`](press/pages/exam-comparison.js) · [`../modern/s9/src/pages/pg_exam_comparison.js`](../modern/s9/src/pages/pg_exam_comparison.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；数字逐字照录 core 注释与单测（US 74%、UK Full 58 题、CN 不写数字）。序位对齐只影响排列，非官方等价认定。外壳对本页不挂 TopicQuiz / RelatedTopics。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 套体系 / 9 个级别（name / privileges / exam） / 体系档案（authority / source / coverage） / 3 序位（呈现对齐） / 数字口径（注释派生） / 溯源行 | ham_web_core::exam_comparison::SYSTEMS（中国 A/B/C · 美国 FCC · 英国 Ofcom）· core::provenance["exam-comparison"] | 编译期静态数据 · 本地可得 |
| 空态策略 | SYSTEMS 恒非空（all_systems_are_complete 断言）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / EXAM COMPARISON |
| 主张（h1） | 多国题库对照 |
| 副题 | 中国 A/B/C · 美国 FCC · 英国 Ofcom —— 结构与官方入口 |
| 导语 / 边界说明 | 只做结构对照：本站暂未收录 FCC / Ofcom 题库全文，数字以各官方来源为准。 序位刻度 · 装饰，不代表等级等价 3 体系 · 9 级别 · 3 来源 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |
| 页头右栏仪器 | 注记：「序位刻度 · 装饰，不代表等级等价」 |

本页由 4 个结构块组成，主要面板：三体系对照矩阵 / TIER MATRIX、体系档案 / AUTHORITY & COVERAGE、数字口径 / NUMBER DISCIPLINE。

**三体系对照矩阵 / TIER MATRIX** · 3 体系 · 3 序位 · 9 级别
- 正文：「三套体系各 3 级，按由低到高的序位横向对齐；序位对齐只为对照阅读，非官方等价认定。」
- 注记：「呈现对齐 · 非等价」
- 条目行（4 条）：序位 / CN A / B / C 类操作技术能力验证 / US FCC 业余无线电执照 / UK Ofcom 业余无线电执照
- 条目行（4 条）：第 1 级 / A 类 / Technician / Foundation
- 条目行（4 条）：第 2 级 / B 类 / General / Intermediate
- 条目行（4 条）：第 3 级 / C 类 / Amateur Extra / Full
- 注记：「每格三级字段均逐字照录 core：等级名 / 权限摘要 / 考试形式。中国「题数与时长以当地通知为准」是刻意不写数字，不是缺数据。」

**体系档案 / AUTHORITY & COVERAGE** · 3 套官方来源 · 收录状态
- 正文：「CN」
- 小标题：中国 · A / B / C 类操作技术能力验证
- 正文：「无线电管理机构（考试形式以当地通知为准） 本站主场」
- 注记：「官方来源」
- 正文：「《业余无线电台管理办法》（条文见本站法规原文库）」
- 注记：「本站收录」
- 正文：「本站已收录 A/B/C 全量题库与练习、模考（这是本站的主场）。 US」
- 小标题：美国 · FCC 业余无线电执照
- 正文：「FCC 出题，NCVEC 维护题库，VE（志愿考官）执考 仅结构对照」
- 注记：「官方来源」
- 正文：「NCVEC 题库（ncvec.org）」
- 注记：「本站收录」
- 正文：「本站暂未收录 FCC 题库全文 —— 数据量与翻译质量考量；此处只做结构对照。 UK」
- 小标题：英国 · Ofcom 业余无线电执照
- 正文：「Ofcom 发证，RSGB 组织考试 仅结构对照」
- 注记：「官方来源」
- 正文：「RSGB 官方考纲（2024 v1.6b）」
- 注记：「本站收录」
- 正文：「本站暂未收录 Ofcom 题库全文 —— 同上，只做结构对照。」

**数字口径 / NUMBER DISCIPLINE** · 注释 · 派生说明，不新增数据
- 卡片（3 张）：CN 不写具体数字 / US Technician / General 各 35 题、26 题（74%）通过；Extra 为 50 题、37 题通过 —— 及格线同为 74%。 / UK 58 题
- 注记：「以上口径来自 crates/core/src/exam_comparison.rs 的模块注释与单元测试；矩阵单元格仍只显示 core 原文。」

**自由区块（无面板外壳）**
- 条目行（3 条）：依据 / 各官方考纲与考试制度：中国《业余无线电台管理办法》权限口径、FCC / NCVEC 考试制度、RSGB 官方考纲（2024 v1.6b） / 2026-10 核对

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_exam_comparison`（[pg_exam_comparison.js](../modern/s9/src/pages/pg_exam_comparison.js)）；对应重设计文档 [`s9-exam-comparison-page-redesign.md`](../modern/s9-exam-comparison-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三张各自为政的体系卡片 + 三张三列表」改成一座三体系对照台（SYSTEMS CROSS-COMPARE CONSOLE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：SYSTEMS 恒非空（all_systems_are_complete 断言）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/exam-comparison` 条目为 `custom: true`，页面文件 [`press/pages/exam-comparison.js`](press/pages/exam-comparison.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
