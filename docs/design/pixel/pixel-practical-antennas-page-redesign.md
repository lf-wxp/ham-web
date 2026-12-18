# PIXEL PRESS · 实用天线专题页面设计（`/practical-antennas`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/practical-antennas` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/practical-antennas.js`](press/pages/practical-antennas.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/practical-antennas` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/practical-antennas` |
| 注册表标题 | 实用天线专题 |
| 页头标题 | 实用天线专题 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_practical_antennas`（key `antennas`） |
| 数据来源 | ham_web_core::practical_antennas::{PRACTICAL_ANTENNAS_CONCEPTS, PRACTICAL_ANTENNAS_TABLE, PRACTICAL_ANTENNAS_TIPS} · crates/nec/src/nec_templates.rs（模板名）· data/knowledge-i18n/{en,es}/practical_antennas.json |
| 可得状态 | 编译期静态数据 · 本地可得；页尾无外壳追加块 |
| 空态策略 | 常量恒非空（practical_antennas_populated 断言）；5 行中 3 行模型列是空串 = 暂无可用模型；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/practical-antennas.js`](press/pages/practical-antennas.js) · [`../modern/s9/src/pages/pg_practical_antennas.js`](../modern/s9/src/pages/pg_practical_antennas.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、5 行对比与 4 条要点逐字照录 core，中文经知识库词典翻译。场景车道、P1–P5、N1–N4、拓扑图标与阻抗读图是呈现派生，原文整句仍在各条里。/practical-antennas 不在 topic_quiz::TOPIC_TOPS 与 related::RELATED，页尾两块都不出现；正文也未收入 core::search 的 knowledge_index。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条核心概念（名称 + 说明） / 5 个候选（名称 / 特点 / 适用场景 / 模板 id） / 2 个 .nec 模板（2/5 可加载） / 4 条制作与使用要点 / 页尾 0 块（无自测 / 无相关主题） | ham_web_core::practical_antennas::{PRACTICAL_ANTENNAS_CONCEPTS, PRACTICAL_ANTENNAS_TABLE, PRACTICAL_ANTENNAS_TIPS} · crates/nec/src/nec_templates.rs（模板名）· data/knowledge-i18n/{en,es}/practical_antennas.json | 编译期静态数据 · 本地可得；页尾无外壳追加块 |
| 空态策略 | 常量恒非空（practical_antennas_populated 断言）；5 行中 3 行模型列是空串 = 暂无可用模型；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / PRACTICAL |
| 主张（h1） | 实用天线专题 |
| 副题 | EFHW、磁环小环、接收天线与倒 V 的选型要点 |
| 导语 / 边界说明 | 静态选型速查：先把 5 个候选按场景归拢，再读 4 条原理注记，最后用 4 条要点确认匹配、耐压与接收策略。页尾没有自测与相关主题 —— /practical-antennas 未登记外壳映射；本页不提供选型计算器或采购清单。 SCOPE只读速查 · 不含选型计算 / 材料采购 / 施工步骤，也不联网取器件参数。 4 概念 · 5 方案 · 2 模型 · 27 段原文 |
| 标签行 | STATIC · 编译期 / SIG · READ / 2.5–3.2 kΩ → 50 Ω |
| 读法顺序 | 01 按场景选 → 02 读原理 → 03 查要点 |
| 页头右栏仪器 | 正文：「选型盘 / SCENE → PICK4 场景 · 5 候选」；条目行（4 条）：便携 / SOTA·POTA / 阳台 / 室内 / 低波段 DX 接收 / 野外架设 / 应急；注记：「场景文字摘自对比表「适用场景」与「特点」；右列只归拢，候选仍按表序，不表示推荐排序。」 |

本页由 4 个结构块组成，主要面板：01 候选盘 / SHORTLIST、02 原理注记 / WHY IT WORKS、03 要点 / FIELD NOTES。

**自由区块（无面板外壳）**
- 读数（4 项）：核心概念 条 / 候选方案 个 / 可加载模型 个 / 制作与使用要点 条

**01 候选盘 / SHORTLIST** · 5 种 · 3 字段 + 模型 · 2/5 可加载
- 正文：「五种方案按 core 原顺序排成一张短名单：特点与适用场景逐字照录；拓扑图标与 P1–P5 只服务扫读。模型列只区分「可加载」与「暂无可用模型」，不补原因、不补假链接。」
- 正文：「候选方案 / 拓扑特点适用场景求解器模型」
- 条目行（5 条）：EFHW 端馈半波 / 磁环小环 / Beverage / K9AY loop 等 5 项
- 注记：「5 条来自 ham_web_core::practical_antennas::PRACTICAL_ANTENNAS_TABLE；2 个模板 id 指向真实 nec_templates（单测 table_models_point_at_real_templates 钉住）；空串…」

**02 原理注记 / WHY IT WORKS** · 4 条 · 27 段原文中的 8 段 · 数字只摘录
- 正文：「四条概念不是同权卡片：EFHW 讲端馈阻抗与 unun，磁环讲高压调谐，接收天线讲低噪声，倒 V 讲角度与阻抗。右侧只把原文里的数字画出来；整段原文仍在左侧，逐字保留。」
- 卡片（4 张）：EFHW 端馈半波 / 磁环天线 Mag Loop / 接收天线 / 倒 V / 正 V
- 注记：「N1 / N3 / N4 的读数逐字来自概念原文；N2 的「高压」来自概念，kV 数字在 03 的 F2。倒 V 三条只做 42 / 50 / 73 Ω 的线性对照，不画角度曲线；EFHW 的 2.5–3.2 kΩ 与 50 Ω 不同量级，用链路表达而不画同尺长条。」

**03 要点 / FIELD NOTES** · 4 条 · 发射侧 2 + 接收侧 2 · 原文照录
- 正文：「四条要点按原文主语分两组：F1 / F2 说发射侧的匹配与耐压，F3 / F4 说接收侧的信噪比与低波段。分组只影响排列，不改变原文顺序。」
- 卡片（3 张）：发射与调谐 / TX SIDE2 条 · 原文 F1–F2 / EFHW 的 unun 与远端 / 磁环电容的耐压
- 卡片（3 张）：接收与低波段 / RX SIDE2 条 · 原文 F3–F4 / 接收天线不按 SWR 优化 / 160/80m 优先接收天线
- 注记：「分组是呈现派生：F1 讲 unun 与远端，F2 讲 100W 时 kV 量级的电容电压；F3 / F4 的主语都是接收。F2 两档电压逐字来自原文，本页不画连续曲线、不推算中间功率。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_practical_antennas`（[pg_practical_antennas.js](../modern/s9/src/pages/pg_practical_antennas.js)）；对应重设计文档 [`s9-practical-antennas-page-redesign.md`](../modern/s9-practical-antennas-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「标题 + 两列定义 + 一张要横向拖的 4 列表格 + 四条项目符号」改成一座天线选型盘（THE SHORTLIST）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（practical_antennas_populated 断言）；5 行中 3 行模型列是空串 = 暂无可用模型；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/practical-antennas` 条目为 `custom: true`，页面文件 [`press/pages/practical-antennas.js`](press/pages/practical-antennas.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
