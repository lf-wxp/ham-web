# PIXEL PRESS · DX 远征（DXpedition）页面设计（`/dxpedition`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/dxpedition` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/dxpedition.js`](press/pages/dxpedition.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/dxpedition` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/dxpedition` |
| 注册表标题 | DX 远征 |
| 页头标题 | DX 远征（DXpedition） |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_dxpedition`（key `operating`） |
| 数据来源 | ham_web_core::dxpedition::{DXPED_CONCEPTS, DXPED_TIPS} · data/knowledge-i18n/{en,es}/dxpedition.json · data/i18n/{zh,en,es}/{radio,common}.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（dxpedition_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/dxpedition.js`](press/pages/dxpedition.js) · [`../modern/s9/src/pages/pg_dxpedition.js`](../modern/s9/src/pages/pg_dxpedition.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；5 条概念 × 2 字段与 5 条要点逐字照录 core，中文经知识库词典翻译（14 条；DXpedition 为专名，正文共 15 段）。标题 / 副标题 / 两个区块标题走 data/i18n 界面词典（t 中文反查：radio.dxpeditions / radio.dxpeditions-and-chasing-rare / radio.key-concepts-heading / common.chasing-dxpeditions）。远征条、D1–D5 分区、稀有度尺、团队矩阵、经费来源、日志路径、摘词 chips 与 split 示意是呈现派生，原文整句仍保留在每张卡与每一行里；示意图不写呼号、日期、频率、远征队名或实时状态，稀有度尺不列实体、不标数量，split 图不标频率与偏移。页尾自测 3 题（/dxpedition → 操作）与相关主题 3 条由路由外壳追加，不属于本页数据契约；DxpeditionPage 未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条核心概念 × 2 字段（术语 / 说明） / 5 条追台要点 / D1–D5 档案分区（呈现派生） / 远征条 / 稀有度尺 / 团队矩阵 / 经费来源 / 日志路径（呈现派生） / split 示意（示意 · 不标频率） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 10 条 | ham_web_core::dxpedition::{DXPED_CONCEPTS, DXPED_TIPS} · data/knowledge-i18n/{en,es}/dxpedition.json · data/i18n/{zh,en,es}/{radio,common}.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（dxpedition_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / DXPEDITION |
| 主张（h1） | DX 远征（DXpedition） |
| 副题 | 稀有 DXCC 实体的远征队与追台 |
| 导语 / 边界说明 | 只读任务书：先读远征是什么、为什么稀有、谁在值班、经费从哪来、日志去哪（D1–D5），再按五步规程决定什么时候听、在哪里呼叫、怎么排队与确认。本页不列出具体远征队、呼号、日期、频率或实时状态；追台技巧在 /dx，稀有实体清单在 /most-wanted，海岛通联在 /iota，个人日志与进度在 /log。 SCOPE本页只解释远征组织与追台规则；具体远征公告、呼号与频率以 DX Cluster / 官方公告为准。 5 个核心概念 · … |
| 标签行 | STATIC · 编译期 / SIG · LOG / NO INPUT · 只读 |
| 读法顺序 | 01 读任务书 → 02 守呼叫规程 → 03 页尾 |
| 页头右栏仪器 | 正文：「MISSION STRIP · 远征条SCHEMATIC 出发点ORIGIN 稀有 / 无人实体TARGET」；条目行（4 条）：Most Wanted · 越稀有越热 / 多操作员 · 多设备 · 多波段 · 轮班 / 赞助 · 募捐 · OQRS / Club Log · LoTW；注记：「TEMP STATION不写呼号 / 日期 / 频率」 |

本页由 3 个结构块组成，主要面板：01 远征任务书 / MISSION DOSSIER、02 追台规程 / CHASE PROTOCOL。

**自由区块（无面板外壳）**
- 读数（4 项）：核心概念 个 / 追台规程 条 / 原文 段 / 站内搜索 条

**01 远征任务书 / MISSION DOSSIER** · 5 张 · D1 宽卡 + D2–D5 2×2 · 原文照录
- 正文：「五张档案卡按「是什么 → 为什么追 → 谁在做 → 谁出钱 → 怎么确认」排列。每张卡保留一条原文整句；编号、英文代号、摘词与图形只服务扫读。颜色只标档案分区，不表示稀有度或先后。」
- 卡片（5 张）：MISSION DXpeditionDXPEDITION / RARITY 稀有度MOST WANTED / CREW 团队配置TEAM SETUP / FUNDING 经费来源FUNDING 等 5 项
- 注记：「5 条术语与说明逐字照录 ham_web_core::dxpedition::DXPED_CONCEPTS；D1–D5 分区、英文代号、摘词与五张关系图是呈现派生，原文整句仍在每张卡里。页面不写呼号、日期、频率、远征队名或实时状态。」

**02 追台规程 / CHASE PROTOCOL** · 5 步 · 原文照录 · 阶段为摘词
- 正文：「追台不是先按发射键，而是先读情报、守 split、等点名、走确认、全程不制造干扰。左侧五步保留原句；右侧 split 示意只区分「远征台发射」与「指定收听」两条车道，不标具体频率。」
- 条目行（5 条）：INTEL 先读情报 / SPLIT 守住 split / QUEUE 等点名 / CONFIRM 走确认 等 5 项
- 正文：「SPLIT WINDOWSCHEMATIC」
- 小标题：两条车道 / TWO LANES
- 正文：「远征台 TX ✕ 不在这里呼叫 指定 RX ✓ 只在这里呼叫」
- 注记：「只画「远征台发射」与「指定收听」两条车道；具体频率、偏移与模式以远征台公告为准。」
- 注记：「5 条要点逐字照录 ham_web_core::dxpedition::DXPED_TIPS；阶段（出发前 / 呼叫时 / 轮候 / 收尾 / 全程）、短名、摘词与 chips 都从原句截词，不改写原句。split 图是示意，不标频率、偏移或模式。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_dxpedition`（[pg_dxpedition.js](../modern/s9/src/pages/pg_dxpedition.js)）；对应重设计文档 [`s9-dxpedition-page-redesign.md`](../modern/s9-dxpedition-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「两列定义 + 五条 bullet」改成一份远征任务书（EXPEDITION DOSSIER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（dxpedition_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/dxpedition` 条目为 `custom: true`，页面文件 [`press/pages/dxpedition.js`](press/pages/dxpedition.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
