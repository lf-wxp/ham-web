# PIXEL PRESS · 日志与竞赛软件页面设计（`/logging-software`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/logging-software` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/logging-software.js`](press/pages/logging-software.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/logging-software` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/logging-software` |
| 注册表标题 | 日志与竞赛软件 |
| 页头标题 | 日志与竞赛软件 |
| 分组 / 签名 | 传播与设备 / `index` |
| 现代风页面板 | `pg_logging_software`（key `operating`） |
| 数据来源 | ham_web_core::logging_software::{LOGGING_SOFTWARE（4 条 × 3 字段）, SOFTWARE_NOTES（3 条）} · data/knowledge-i18n/{en,es}/logging_software.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（logging_software_populated 断言：软件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/logging-software.js`](press/pages/logging-software.js) · [`../modern/s9/src/pages/pg_logging_software.js`](../modern/s9/src/pages/pg_logging_software.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；4 款软件（12 段原文）与 3 条要点逐字照录 core，中文经知识库词典翻译（10 个译键，5 个专名不译）。槽号、类型英文标签、备注摘词、接口词索引与 4 项读数都是呈现派生；接口词索引只标原文出现位置，不是兼容性矩阵。页面不排名、不评分、不下载、不连接软件。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 款软件（名称 / 类型 / 说明） / 3 条使用要点 / 4 个槽位与备注摘词（呈现派生） / 5 个接口词索引（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 4 条（外壳） | ham_web_core::logging_software::{LOGGING_SOFTWARE（4 条 × 3 字段）, SOFTWARE_NOTES（3 条）} · data/knowledge-i18n/{en,es}/logging_software.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（logging_software_populated 断言：软件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / LOG & CONTEST SOFTWARE |
| 主张（h1） | 日志与竞赛软件 |
| 副题 | N1MM+ · Logger32 · HRD · WSJT-X |
| 导语 / 边界说明 | 这是一张静态软件台：四款软件按 core 原序挂在机架上，类型与说明逐字照录；三条使用要点各自独立，不是先后步骤。槽位、摘词与接口索引只服务扫读，不排名、不评分，也不代表兼容性。 SCOPE只列 4 款常见软件与 3 条使用要点；不提供下载、安装或连接入口。写日志去 /log，生成 Cabrillo 去 /cabrillo，赛历去 /contest。 4 款软件 · 4 种类型 · 3 条要点 · 15 段原文 |
| 标签行 | STATIC · 编译期 / SIG · LOG / NO INPUT · 只读 / 4 SLOTS |
| 读法顺序 | 01 认软件 → 02 读要点 → 03 对接口 |
| 页头右栏仪器 | 正文：「RACK INDEX · 机架04 UNITS」；条目行（4 条）：N1MM Logger+ / Logger32 / HRD Logbook / WSJT-X；注记：「INTERFACES · 原文接口词」；正文：「ADIFLoTWeQSLUDPDX Cluster」；注记：「示意索引 · 只列原文出现的词，不代表兼容性」 |

本页由 3 个结构块组成，主要面板：01 软件架 / SOFTWARE RACK、02 使用要点 / FIELD NOTES。

**自由区块（无面板外壳）**
- 读数（4 项）：软件 款 / 类型 种 / 使用要点 条 / 原文 段

**01 软件架 / SOFTWARE RACK** · 4 款 · core 原序 · 类型与备注逐字
- 正文：「四款软件按 core 原序排列，不按流行度、评分或推荐排序。每槽是一台独立软件：槽号、名称、类型、说明与右侧摘词；摘词只从同一行说明句里取，不表示功能矩阵或兼容性。」
- 卡片（4 张）：01 / 02 / 03 / 04
- 注记：「4 款 × 3 字段逐字照录 ham_web_core::logging_software::LOGGING_SOFTWARE；「最流行」是 core 原文，不是本页排名；槽号、类型英文标签与摘词是呈现派生，原文整句仍在每槽里。颜色只区分槽位。」

**02 使用要点 / FIELD NOTES** · 3 条 · 原文照录 · 各自独立
- 正文：「三条要点各自独立，不是先后步骤；左侧便条保留原句，右侧接口索引只标这些词在原文里出现的位置。」
- 注记：「NOTE 01 竞赛」
- 注记：「竞赛使用 N1MM+ 可自动评分、控制电台、连接 DX Cluster。」
- 注记：「N1MM+自动评分控制电台DX Cluster」
- 注记：「NOTE 02 日常」
- 注记：「日常日志可导出 ADIF，导入 LoTW/eQSL 等确认。」
- 注记：「日志ADIFLoTW / eQSL」
- 注记：「NOTE 03 数字」
- 注记：「WSJT-X 的 UDP 广播可与多数日志软件自动联动记录。」
- 注记：「WSJT-XUDP自动联动」
- 正文：「INTERFACE INDEX5 WORDS」
- 条目行（5 条）：ADIF / LoTW / eQSL / UDP 等 5 项
- 注记：「只标原文出现位置，不代表软件支持或不支持这些接口。」
- 注记：「3 条要点逐字照录 SOFTWARE_NOTES；便条编号、索引词、标签与接口词索引是呈现派生。N1MM+ / ADIF / LoTW / eQSL / UDP / DX Cluster 只按原文出现处登记，不扩写成步骤、评分或兼容性表。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_logging_software`（[pg_logging_software.js](../modern/s9/src/pages/pg_logging_software.js)）；对应重设计文档 [`s9-logging-software-page-redesign.md`](../modern/s9-logging-software-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张表 + 一张要点卡」改成一座 软件机架（SOFTWARE RACK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（logging_software_populated 断言：软件 ≥ 3 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/logging-software` 条目为 `custom: true`，页面文件 [`press/pages/logging-software.js`](press/pages/logging-software.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
