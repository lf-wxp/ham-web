# PIXEL PRESS · QSL 卡片设计速查页面设计（`/qsl-card`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/qsl-card` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/qsl-card.js`](press/pages/qsl-card.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/qsl-card` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/qsl-card` |
| 注册表标题 | QSL 卡片设计速查 |
| 页头标题 | QSL 卡片设计速查 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_qsl_card`（key `operating`） |
| 数据来源 | ham_web_core::qsl_card::{QSL_REQUIRED（4 条 × 2 字段）, QSL_DESIGN_TIPS（4 条）} · data/knowledge-i18n/{en,es}/qsl_card.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（qsl_card_data_populated 断言：必备 ≥ 3 / 建议非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/qsl-card.js`](press/pages/qsl-card.js) · [`../modern/s9/src/pages/pg_qsl_card.js`](../modern/s9/src/pages/pg_qsl_card.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；4 条必备与 4 条建议逐字照录 core，中文经知识库词典翻译（12 组键）。卡面四区、01–08 编号、读 / 画 / 写 / 印标签与留白注是呈现派生，原文整句仍在各条里；卡面示意不标实际尺寸。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条必备信息（名称 + 说明） / 4 条设计建议 / 卡面四区示意（呈现派生） / 01–08 校样编号与读 / 画 / 写 / 印（呈现派生） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::qsl_card::{QSL_REQUIRED（4 条 × 2 字段）, QSL_DESIGN_TIPS（4 条）} · data/knowledge-i18n/{en,es}/qsl_card.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（qsl_card_data_populated 断言：必备 ≥ 3 / 建议非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / QSL CARD |
| 主张（h1） | QSL 卡片设计速查 |
| 副题 | 必备信息与设计建议 |
| 导语 / 边界说明 | 读法：01–04 看卡面四区，05–08 过四道设计关。 4 必备 · 4 建议 · 8 项校样 |
| 标签行 | STATIC · 编译期 / SIG · TOOLS |

本页由 3 个结构块组成，主要面板：01 · 卡面剖面 / CARD FACE、02 · 必备信息 / REQUIRED、03 · 设计四关 / FOUR PASSES。

**无标题面板**
- 注记：「校样目录 / BRIEF INDEX」
- 条目行（4 条）：01 卡面剖面 / 02 必备信息 / 03 设计四关 / 04 页尾位置

**并排面板（第 2 组）**

**01 · 卡面剖面 / CARD FACE** · 横版示意 · 非实际尺寸
- 条目行（5 条）：QSL / 双方呼号 / 通联确认 / 操作员信息 等 5 项
- 注记：「卡面示意 · 四区对应 01–04；背面另留填写 / 邮票 / 回邮位（见 07）。」
- 注记：「本页只标位置，不定配色与实际尺寸；卡面是实物，纸色不跟界面主题反转。」

**02 · 必备信息 / REQUIRED** · 4 项 · 逐条照录
- 条目行（4 条）：双方呼号 / 通联确认 / 操作员信息 / 签名
- 注记：「四项都是印刷内容，不是页内操作；指针悬停时卡面对应区会描边呼应。」

**03 · 设计四关 / FOUR PASSES** · 05–08 · 4 条建议
- 条目行（4 条）：读 READ / 画 ART / 写 FILL / 印 PRINT
- 条目行（3 条）：PASS 01 / 先能一眼读到，再谈画面；最后才落到纸张与印制。 / READ → ART → FILL → PRINT
- 注记：「四条建议按读 → 画 → 写 → 印排列；标签只服务扫读，原句逐字照录。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_qsl_card`（[pg_qsl_card.js](../modern/s9/src/pages/pg_qsl_card.js)）；对应重设计文档 [`s9-qsl-card-page-redesign.md`](../modern/s9-qsl-card-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「两列定义 + 四条 bullet」改成一份卡片校样单（QSL CARD BRIEF）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（qsl_card_data_populated 断言：必备 ≥ 3 / 建议非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/qsl-card` 条目为 `custom: true`，页面文件 [`press/pages/qsl-card.js`](press/pages/qsl-card.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
