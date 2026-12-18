# PIXEL PRESS · 天线架设页面设计（`/antenna-installation`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/antenna-installation` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/antenna-installation.js`](press/pages/antenna-installation.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/antenna-installation` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/antenna-installation` |
| 注册表标题 | 天线架设 |
| 页头标题 | 天线架设 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_antenna_installation`（key `antennas`） |
| 数据来源 | ham_web_core::antenna_installation::{SUPPORT_TYPES, INSTALL_TIPS} · data/knowledge-i18n/{en,es}/antenna_installation.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（installation_data_populated 断言：≥ 3 种支撑、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/antenna-installation.js`](press/pages/antenna-installation.js) · [`../modern/s9/src/pages/pg_antenna_installation.js`](../modern/s9/src/pages/pg_antenna_installation.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；3 行与 4 条逐字照录 core，中文经知识库词典翻译。S1–S3 阶梯、H/G/F/S 四关、剖面图与摘录标签是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 种支撑方式（方式 / 规模 / 用途） / 4 条架设要点 / 1 张架设剖面（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::antenna_installation::{SUPPORT_TYPES, INSTALL_TIPS} · data/knowledge-i18n/{en,es}/antenna_installation.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（installation_data_populated 断言：≥ 3 种支撑、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / RIGGING |
| 主张（h1） | 天线架设 |
| 副题 | 高度 · 拉线 · 桅杆/塔 · 安全 |
| 导语 / 边界说明 | 三种支撑按高度排成阶梯，四条要点沿剖面过 H/G/F/S 四关；3 行与 4 条原文逐字照录，页尾自测与相关主题由路由外壳追加。 SCOPE只读速查 · 不含风载 / 载荷校核、施工许可与法规判定；剖面示意不按米数比例。 3 种支撑 · 4 条要点 · 3 条相关主题 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO CALC · 只读 |
| 读法顺序 | 01 选支撑 → 02 过四关 |
| 页头右栏仪器 | 正文：「架设剖面 / SECTION示意 · 非比例」；像素化 SVG 图形：「架设剖面示意：从左到右是便携撑杆（数米）、桅杆（10–20m，带拉线）、铁塔（20m+）；H 标高度方向，G 标拉线，F 标馈线进线与接地，S 标电力线与雷雨风险。示意不按米数比例，原文见下方四关。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「S1便携撑杆 · 数米S2桅杆 · 10–20mS3铁塔 · 20m+ H高度G拉线F进线S作业安全」；注记：「示意 · 非比例；H/G/F/S 对应下方四关。」 |

本页由 3 个结构块组成，主要面板：01 支撑方式 / SUPPORT LADDER、02 架设要点 / FOUR GATES。

**自由区块（无面板外壳）**
- 读数（4 项）：支撑方式 种 / 架设要点 条 / 原文条目 条 / 相关主题 条

**01 支撑方式 / SUPPORT LADDER** · 3 级 · 方式 / 规模 / 用途
- 正文：「三种支撑按由低到高的顺序排成阶梯。左侧三条竖条只表示「临时 → 基地 → 大型」的层级，不是米数比例；规模与用途逐字照录，标签摘自用途原文。」
- 正文：「S1」
- 小标题：便携撑杆
- 正文：「临时」
- 对照 / 词条（2 条）：规模 / 用途
- 正文：「S2」
- 小标题：桅杆
- 正文：「基地」
- 对照 / 词条（2 条）：规模 / 用途
- 正文：「S3」
- 小标题：铁塔
- 正文：「大型定向」
- 对照 / 词条（2 条）：规模 / 用途
- 注记：「3 行来自 ham_web_core::antenna_installation::SUPPORT_TYPES；S1–S3 与「临时 / 基地 / 大型定向」是呈现派生，原文仍在规模与用途里。」

**02 架设要点 / FOUR GATES** · 4 条 · 原文照录 · H/G/F/S
- 正文：「四条要点按「高度 → 拉线 → 进线 → 作业安全」排成四关，与页头剖面的 H/G/F/S 同一套键。关名、缩写与摘录只服务扫读；原文整句在每条里，未补做法与数值。」
- 条目行（4 条）：高度 / 拉线 / 进线 / 作业安全
- 注记：「4 条来自 ham_web_core::antenna_installation::INSTALL_TIPS。H/G/F/S 与四个小图只标出要点涉及的位置（高度 / 拉线 / 进线 / 作业），不替代原文，也不给安全距离、接地电阻或绝缘子数量。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_antenna_installation`（[pg_antenna_installation.js](../modern/s9/src/pages/pg_antenna_installation.js)）；对应重设计文档 [`s9-antenna-installation-page-redesign.md`](../modern/s9-antenna-installation-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张 3 行表格 + 4 条圆点列表」改成一页架设单（RIGGING PLAN）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（installation_data_populated 断言：≥ 3 种支撑、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/antenna-installation` 条目为 `custom: true`，页面文件 [`press/pages/antenna-installation.js`](press/pages/antenna-installation.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
