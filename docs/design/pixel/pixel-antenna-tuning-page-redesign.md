# PIXEL PRESS · 天线调试页面设计（`/antenna-tuning`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/antenna-tuning` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/antenna-tuning.js`](press/pages/antenna-tuning.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/antenna-tuning` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/antenna-tuning` |
| 注册表标题 | 天线调试 |
| 页头标题 | 天线调试 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_antenna_tuning`（key `antennas`） |
| 数据来源 | ham_web_core::antenna_tuning::{TUNING_STEPS, TUNING_TIPS} · data/knowledge-i18n/{en,es}/antenna_tuning.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（antenna_tuning_data_populated 断言：步骤 ≥ 3、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/antenna-tuning.js`](press/pages/antenna-tuning.js) · [`../modern/s9/src/pages/pg_antenna_tuning.js`](../modern/s9/src/pages/pg_antenna_tuning.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；4 个步骤词名（序号提为 01–04）、4 段说明与 4 条要点逐字照录 core，中文经知识库词典翻译（12 条）。扫频曲线、判断双向尺、修剪小图、阈值条与短标签是呈现派生，原文整句仍在各条里；示意图不标频率与驻波读数，不是测量结果。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 步调试流程（词名 / 说明；序号提为 01–04） / 4 条调试要点 / 1 张扫频示意（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::antenna_tuning::{TUNING_STEPS, TUNING_TIPS} · data/knowledge-i18n/{en,es}/antenna_tuning.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（antenna_tuning_data_populated 断言：步骤 ≥ 3、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / TUNING |
| 主张（h1） | 天线调试 |
| 副题 | 天线分析仪 · 修剪流程 |
| 导语 / 边界说明 | 四步是一圈闭环：先扫频找谐振点，再按谐振偏哪边判断振子长短，逐次少量修剪并复扫，最后用驻波比与带宽验收。四条要点是测量条件；12 段原文逐字照录，页尾自测与相关主题由路由外壳追加。 SCOPE只读速查 · 不含分析仪型号、扫频参数与修剪尺寸计算；扫频图是示意，不是测量结果。 扫频 / SWEEP示意 · 非测量 SWR 频率 2.0 1.5 目标频率 谐振点 偏低 · 偏长 偏高 · 偏短 扫频曲线 谐振点 / 目标频率 SWR 1.… |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / NO INPUT · 只读 |
| 读法顺序 | 01 初测 → 02 判断 → 03 修剪 → 04 验证 |
| 页头右栏仪器 | 正文：「扫频 / SWEEP示意 · 非测量」；像素化 SVG 图形：「扫频示意图：横轴频率、纵轴驻波比；目标频率处谐振点最低。谐振偏低表示天线偏长，偏高表示天线偏短；1.5 与 2.0 是原文给出的驻波参考线。示意图不标频率与驻波读数，不是测量结果。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「扫频曲线 谐振点 / 目标频率 SWR 1.5 · 2.0 只画「谐振点最低、偏低偏长、偏高偏短」的关系；不标频率与驻波读数。」 |

本页由 3 个结构块组成，主要面板：01 调试流程 / TUNING LOOP、02 调试要点 / FIELD NOTES。

**自由区块（无面板外壳）**
- 读数（4 项）：调试流程 步 / 调试要点 条 / 原文条目 段 / 页尾自测 题

**01 调试流程 / TUNING LOOP** · 4 步 · 一圈闭环 · 原文照录
- 正文：「四步按顺序读，但不是一个一次性清单：每次动过振子，都回到 01 复扫。右侧小图只画本步的关系，原文整句在每一步里。」
- 条目行（4 条）：01 / 02 / 03 / 04
- 正文：「↺修剪 / 加长之后回到 01 复扫，直到 04 的驻波与带宽满足需要。」
- 条目行（4 条）：初测 / 判断 / 修剪 / 验证
- 注记：「4 个步骤词名（序号提为 01–04）与 4 段说明来自 ham_web_core::antenna_tuning::TUNING_STEPS；SWEEP / JUDGE / TRIM / VERIFY 是呈现派生，未改写原文。02 的「偏高 / 偏低」方向与 04 的 1.5…」

**02 调试要点 / FIELD NOTES** · 4 条 · 测量条件 · 原文照录
- 正文：「四条都是让读数可信的条件：修剪留余量、天线在原位、尽量测天线端、边测边记。短标签从原文摘出，整句在卡内。」
- 条目行（4 条）：留余量 / 原位测 / 测天线端 / 边测边记
- 注记：「4 条来自 ham_web_core::antenna_tuning::TUNING_TIPS；T1–T4 与四条短标签是呈现派生，不补做法、数值或新的测量步骤。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_antenna_tuning`（[pg_antenna_tuning.js](../modern/s9/src/pages/pg_antenna_tuning.js)）；对应重设计文档 [`s9-antenna-tuning-page-redesign.md`](../modern/s9-antenna-tuning-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「页头 + 两张等权面板」改成一页调谐台（TUNING BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（antenna_tuning_data_populated 断言：步骤 ≥ 3、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/antenna-tuning` 条目为 `custom: true`，页面文件 [`press/pages/antenna-tuning.js`](press/pages/antenna-tuning.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
