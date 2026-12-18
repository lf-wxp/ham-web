# PIXEL PRESS · IOTA 海岛通联页面设计（`/iota`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/iota` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/iota.js`](press/pages/iota.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/iota` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/iota` |
| 注册表标题 | IOTA 海岛通联（空中岛屿） |
| 页头标题 | IOTA 海岛通联 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_iota`（key `operating`） |
| 数据来源 | ham_web_core::iota::{IOTA_CONCEPTS, IOTA_TIPS} · data/knowledge-i18n/{en,es}/iota.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（iota_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/iota.js`](press/pages/iota.js) · [`../modern/s9/src/pages/pg_iota.js`](../modern/s9/src/pages/pg_iota.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念与要点逐字照录 core，中文经知识库词典翻译。编号拆读、角色关键词、奖状门槛 / 结果、关系链、读数与印记是呈现派生，不新增奖状进度、门槛数字或官方流程。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条核心概念（术语 / 说明） / 4 条参与要点 / 2 个岛组编号示例（AS / OC） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::iota::{IOTA_CONCEPTS, IOTA_TIPS} · data/knowledge-i18n/{en,es}/iota.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（iota_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / ISLAND AWARD |
| 主张（h1） | IOTA 海岛通联 |
| 副题 | Islands On The Air · 岛组奖状 |
| 导语 / 边界说明 | 只做奖状速查：IOTA 是什么、岛组编号怎么读、两种角色与奖状条件、参与时的 4 条要点。 DX 技巧 / DX 远征 / 奖状总览分别属于 /dx、/dxpedition、/awards；页尾自测与相关主题由路由外壳追加。 |
| 标签行 | RSGB · 主办 / SIG · READ |
| 页头右栏仪器 | 像素化 SVG 图形：「岛组档案印记示意：ISLANDS ON THE AIR，RSGB 主办，岛组编号 AS-xxx；这是版式印记，不是奖状或凭证。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「示意印记 · 非凭证」；读数（4 项）：奖状计划 1奖状计划 / 核心概念 5核心概念 / 通联角色 2通联角色 / 参与要点 4参与要点；注记：「读数取 core 集合长度与条目数；本页不显示个人奖状进度，也不读取日志。」 |

本页由 2 个结构块组成，主要面板：01 核心概念 / CORE CONCEPTS、02 参与要点 / FIELD NOTES。

**01 核心概念 / CORE CONCEPTS** · 5 条 · 01–05 · 原文照录
- 正文：「01 / 05 · THE PROGRAM」
- 小标题：IOTA
- 正文：「ISLANDS ON THE AIR Islands On The Air，英国 RSGB 主办的海岛通联奖状计划。 RSGB 主办 / ISSUER 02 / 05 · GROUP CODE 2 EXAMPLES」
- 小标题：岛组编号
- 图示 / 图形：「岛组编号结构：洲代码 AS，连字符，组号占位 xxx」
- 正文：「全球海岛按地理分组编号，如 AS-xxx（亚洲）、OC-xxx（大洋洲）。」
- 条目行（2 条）：AS-xxx / OC-xxx
- 注记：「示例只照录 core 给出的 AS / OC 两个前缀；其它大洲前缀与具体岛组不在本页展开，避免把推测画成数据。」
- 正文：「03 / 05 · ACTIVATOR」
- 小标题：激活者
- 正文：「登岛设台的电台，可激活岛组并积累积分。」
- 标签：登岛设台 / 积累积分
- 正文：「04 / 05 · CHASER」
- 小标题：追逐者
- 正文：「与海岛台通联以收集岛组，满足奖状要求。」
- 标签：通联收集 / 满足奖状要求
- 正文：「05 / 05 · AWARD」
- 小标题：奖状
- 正文：「通联规定数量的岛组可获得 IOTA 奖状与奖牌。」
- 对照 / 词条（2 条）：门槛 / 结果
- 正文：「FLOW / 关系示意 登岛设台→ 激活岛组→ 通联收集→ 获得奖状与奖牌 非官方流程」
- 注记：「5 条概念逐字取 crates/core；编号拆读、角色关键词、奖状门槛 / 结果与关系链只服务扫读，不新增门槛数字、积分规则或官方流程。」

**02 参与要点 / FIELD NOTES** · 4 条 · 原文顺序 · 原文照录
- 条目行（4 条）：海岛台呼号常带 /P（便携/登岛）；/MM 表示海上移动，不属海岛设台。通联前确认其所在岛组编号。 / 岛组编号与 DXCC 实体不同，同一实体可能有多个岛组。 / 稀有岛组远征同样会形成 pileup，遵守分裂操作礼仪。 / 记录岛组编号，配合日志软件与奖状追踪工具。
- 注记：「四条正文逐字取 crates/core；左侧标签与右侧标记只从原文摘词（/P · /MM、≠ DXCC、PILE-UP、日志），不新增操作步骤或改变原文顺序。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_iota`（[pg_iota.js](../modern/s9/src/pages/pg_iota.js)）；对应重设计文档 [`s9-iota-page-redesign.md`](../modern/s9-iota-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「两段同权文字 + 一个通用题库」改成一座岛组档案台（ISLAND DOSSIER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（iota_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/iota` 条目为 `custom: true`，页面文件 [`press/pages/iota.js`](press/pages/iota.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
