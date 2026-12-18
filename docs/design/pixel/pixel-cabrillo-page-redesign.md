# PIXEL PRESS · 竞赛 Cabrillo 日志页面设计（`/cabrillo`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/cabrillo` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/cabrillo.js`](press/pages/cabrillo.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/cabrillo` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/cabrillo` |
| 注册表标题 | 竞赛日志 Cabrillo |
| 页头标题 | 竞赛 Cabrillo 日志 |
| 分组 / 签名 | 传播与设备 / `log` |
| 现代风页面板 | `pg_cabrillo`（key `operating`） |
| 数据来源 | ham_web_core::cabrillo::{CABRILLO_CONCEPTS, CABRILLO_TIPS} · contest::{CONTESTS, ContestDef, cabrillo, score, default_rst, cabrillo_mode} · 本地日志 logbook（localStorage）· pages/log 的活动台站档案 · data/i18n/{zh,en,es}/log.json + shell.json · util::download_text · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 本地存档 + 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 概念 / 要点 / 15 个竞赛恒非空（cabrillo_data_populated 断言）；logbook 默认可为空，0 条 QSO 时仍输出 16 行头信息 + END-OF-LOG；未生成时输出区显示来源说明与三步 |
| 页面实现 | [`press/pages/cabrillo.js`](press/pages/cabrillo.js) · [`../modern/s9/src/pages/pg_cabrillo.js`](../modern/s9/src/pages/pg_cabrillo.js) 的像素风重排 |

> 口径：不写 URL / 不发业务请求 / 不上传；只读本机 logbook，下载是用户动作（text/plain）。4 概念与 4 要点逐字照录 core；15 个竞赛取 CONTESTS 的 id / 名称 / mode / sent / rcvd / scoring。头信息顺序、CATEGORY-* 固定值、QSO 行 11 列与空值只留键都照 cabrillo()；记分取 score() 的 qsos / dupes / points / mults / total（按 DX 一方视角简化，最终以主办方核对为准）。输入默认取活动台站档案；换竞赛清空输出并禁用下载，呼号 / 操作员 / 网格改动不自动重生成。概念卡、文件剖面、样例行、样例分数与行号是呈现派生，原文整句仍在各条里；产品首帧是未生成态。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条格式概念（Cabrillo / 头信息 / QSO 行 / 记分） / 4 条提交要点（导出 / 核对 / 提交 / 留档） / 15 个竞赛（CONTEST id / 名称 / 模式 / 发送交换 / 接收交换 / 记分规则） / 生成器 4 个输入（本台呼号 / 竞赛 / 操作员 / 本台网格） / 16 行头信息 + N 条 QSO 行 + END-OF-LOG / 自报分数 CLAIMED-SCORE（score 的 total） / 下载 {CONTEST}.cbr（text/plain） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::cabrillo::{CABRILLO_CONCEPTS, CABRILLO_TIPS} · contest::{CONTESTS, ContestDef, cabrillo, score, default_rst, cabrillo_mode} · 本地日志 logbook（localStorage）· pages/log 的活动台站档案 · data/i18n/{zh,en,es}/log.json + shell.json · util::download_text · topic_quiz::TOPIC_TOPS · related::RELATED | 本地存档 + 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 概念 / 要点 / 15 个竞赛恒非空（cabrillo_data_populated 断言）；logbook 默认可为空，0 条 QSO 时仍输出 16 行头信息 + END-OF-LOG；未生成时输出区显示来源说明与三步 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / CABRILLO |
| 主张（h1） | 竞赛 Cabrillo 日志 |
| 副题 | 标准格式 · 记分 · 提交 |
| 导语 / 边界说明 | 把通联日志里带对应 CONTEST_ID 的记录导出为可提交的 .cbr；比赛录入、实时查重与自动序号在 竞赛录入，本页负责格式、生成与提交边界。 样例 QSO 行 · 11 列 · 最后一位是发射机 4 条格式概念 · 4 条提交要点 · 15 个竞赛 · 1 台生成器 |
| 标签行 | STATIC · 编译期 / LOCAL · 本地日志 |
| 页头右栏仪器 | 注记：「样例 QSO 行 · 11 列 · 最后一位是发射机」 |

本页由 4 个结构块组成，主要面板：生成器 / SUBMIT DESK、文件剖面 / FILE ANATOMY、提交动线 / SUBMISSION FLOW。

**无标题面板**
- 正文：「提交台 / INDEX」
- 条目行（6 条）：01 生成器 / 02 文件剖面 / 03 QSO 行 / 04 记分 等 6 项

**生成器 / SUBMIT DESK** · 读取本地日志 · 生成 .cbr · 不上传
- 正文：「INPUT / 01 台站默认值取活动台站档案，可改 本台呼号 竞赛 CQ WW DX CW 操作员 本台网格 CW交换 CQ 分区 / CQ 分区系数 分区 / 实体系数」
- 注记：「SOURCE」
- 正文：「日志中标记为该竞赛的通联：4 条 进竞赛录入核对 →」
- 操作：生成 Cabrillo / 下载 .cbr
- 注记：「下载 CQ-WW-CW.cbr · text/plain」
- 正文：「CQ-WW-CW.cbr 已生成 · 21 行 OUTPUT / 02」
- 读数（3 项）：4 / 12 / 21
- 条目行（21 条）：01 START-OF-LOG: 3.0 / 02 CREATED-BY: HamExamWeb / 03 CONTEST: CQ-WW-CW / 04 CALLSIGN: BG4ABC 等 21 项
- 注记：「按时间排序 · 重复不计分 样例台站 · 板内演示」
- 注记：「生成读取本机通联日志；不请求后端、不上传。文件名取 CONTEST 值，内容是 text/plain。」

**文件剖面 / FILE ANATOMY** · 4 条概念 · 16 行头信息 · 11 列 QSO 行
- 卡片（4 张）：Cabrillo / 头信息 / QSO 行 / 记分
- 正文：「CQ-WW-CW.cbr 21 行 · 4 条 QSO」
- 标签：SAMPLE · 非实测
- 正文：「01」
- 小标题：头信息
- 正文：「HEADER · 16 LINES」
- 注记：「START-OF-LOG → SOAPBOX」
- 条目行（10 条）：01 START-OF-LOG: 3.0 / 02 CREATED-BY: HamExamWeb / 03 CONTEST: CQ-WW-CW / 04 等 10 项
- 条目行（6 条）：11 CLAIMED-SCORE: 12 / 12 GRID-LOCATOR: PM01 / 13 空值 / 14 空值 等 6 项
- 注记：「LOCATION / NAME / SOAPBOX 本页不填，空值只留键名；OPERATORS 为空时回落本台呼号。」
- 正文：「02」
- 小标题：QSO 行
- 正文：「QSO LINE · 11 COLUMNS」
- 注记：「每条通联一行 · 日期与时间是 UTC」
- 正文：「QSO: 14020 CW 2026-10-31 0010 BG4ABC 599 24 JA1ABC 599 25 0」
- 条目行（11 条）：频率 / 模式 / 日期 / 时间 等 11 项
- 注记：「频率有 MHz 值时 ×1000，缺频率取波段下沿；RST 为空时按模式补 599 / 59；行尾的 0 是发射机。」
- 正文：「21 END-OF-LOG: 文件结束 · 后面不再有 QSO 行」
- 注记：「记分 / SCORE」
- 正文：「4点数×3系数=12自报分数 按规则统计通联数、系数（分区 / 前缀 / 州）与总分。 通联4 点数4 系数3 自报分数12」
- 注记：「样例记分 · 重复通联不计入；最终成绩以主办方核对为准。CLAIMED-SCORE 写在第 11 行。」
- 注记：「概念、头信息字段顺序与 QSO 列序照录 core；样例行、样例分数与行号用于读法演示，不是 logbook 实测。」

**提交动线 / SUBMISSION FLOW** · 4 步 · 只有第 1 步在页内
- 条目行（4 条）：导出 / 核对 / 提交 / 留档
- 注记：「第 2–4 步在站外完成；本页只提供 .cbr 与核对清单。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_cabrillo`（[pg_cabrillo.js](../modern/s9/src/pages/pg_cabrillo.js)）；对应重设计文档 [`s9-cabrillo-page-redesign.md`](../modern/s9-cabrillo-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「两张同权说明卡 + 一台表单 + 一块裸文本」改造成一座提交台（SUBMISSION DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：概念 / 要点 / 15 个竞赛恒非空（cabrillo_data_populated 断言）；logbook 默认可为空，0 条 QSO 时仍输出 16 行头信息 + END-OF-LOG；未生成时输出区显示来源说明与三步

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/cabrillo` 条目为 `custom: true`，页面文件 [`press/pages/cabrillo.js`](press/pages/cabrillo.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
