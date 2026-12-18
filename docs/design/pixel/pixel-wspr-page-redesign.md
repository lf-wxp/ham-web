# PIXEL PRESS · WSPR 弱信号传播报告页面设计（`/wspr`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/wspr` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/wspr.js`](press/pages/wspr.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/wspr` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/wspr` |
| 注册表标题 | WSPR 弱信号传播 |
| 页头标题 | WSPR 弱信号传播报告 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_wspr`（key `propagation`） |
| 数据来源 | ham_web_core::wspr::{WSPR_CONCEPTS, WSPR_NOTES} · data/knowledge-i18n/{en,es}/wspr.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search 注册表入口 |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（wspr_data_populated 断言两表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/wspr.js`](press/pages/wspr.js) · [`../modern/s9/src/pages/pg_wspr.js`](../modern/s9/src/pages/pg_wspr.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念与要点逐字照录 core，中文经知识库词典翻译。页头链路仪、概念读法键、报告链四站与功率下限刻度是呈现派生，不新增频率、台站数量或链路预算。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 条核心概念（术语 + 说明） / 4 条使用要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::wspr::{WSPR_CONCEPTS, WSPR_NOTES} · data/knowledge-i18n/{en,es}/wspr.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search 注册表入口 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（wspr_data_populated 断言两表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / WSPR REPORT |
| 主张（h1） | WSPR 弱信号传播报告 |
| 副题 | 弱信号传播报告 · 传播研究 |
| 导语 / 边界说明 | 只做静态速查：WSPR 是什么、信标上报什么、一张全球传播图从哪里来，以及使用上的四条要点。FT8 / FT4、传播与电离层、特殊传播分别属于 /ft8、/propagation、/special-prop；页尾「自测 3 题」与「相关主题」由路由外壳追加。 3 概念 · 4 要点 · 10 段原文 |
| 标签行 | STATIC · 编译期 / SIG · READ / 1 mW |
| 页头右栏仪器 | 正文：「链路 / LINK1 mW → WORLD」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；正文：「0 dBm编码下限 1 mW最低功率 全球接收站汇总」；注记：「示意：mW 级信标经传播到达接收站，再汇总到 WSPRnet；不是覆盖预测或链路预算。」；正文：「0 dBm编码下限 1 mW最低功率 全球接收站汇总」 |

本页由 3 个结构块组成，主要面板：01 核心概念 / CONCEPTS、02 报告链 / REPORT PATH、03 使用要点 / NOTES。

**01 核心概念 / CONCEPTS** · 3 条 · 术语 + 说明 · 原文照录
- 卡片（3 张）：WSPR / 信标 / 传播研究
- 注记：「三张卡按 core 源顺序：模式 → 信标 → 研究；连线只表读法，不是流程或依赖。右上角字形只表达「功率 / 信标 / 传播图」三种形态，不代表读数。右侧读法键只摘原文里的词与数字（mW 级 / 呼号 · 网格 · 功率 / 全球 · 分波段）。」

**02 报告链 / REPORT PATH** · 4 站 · 原文合成 · 不是新数据
- 条目行（4 条）：发射 / 解码 / 查看 / 读图
- 注记：「四站只把 01 的三条概念与 03 的第 3 条要点按「发射 → 解码 → 查看 → 读图」连起来；不新增时间、频率、台站数量或链路预算，原文整句仍在 01 / 03 里。」

**03 使用要点 / NOTES** · 4 条 · 功率 / 时间 / 核验 / 边界 · 原文照录
- 正文：「POWER FLOOR / 功率下限dBm 0 dBm = 1 mW」
- 注记：「编码下限可低至 mW 级」
- 注记：「传播良好时即可被全球接收站解码。」
- 条目行（4 条）：发射功率可低至 mW 级（WSPR 编码下限 0 dBm = 1mW），传播良好时即可被全球接收站解码。 / 与 FT8 同样需要严格时间同步。 / 发射后到 wsprnet.org 查看自己的信号被哪些台站接收。 / 遵守功率限制，WSPR 是信标模式，不应占用话音通联频率。
- 注记：「四条按 core 源顺序；标签「功率 / 时间 / 核验 / 边界」与读法键只摘正文里的词，不新增步骤。第四条是使用边界，不是操作步骤 —— 它把「信标模式」与「不占话音频率」单独标出。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_wspr`（[pg_wspr.js](../modern/s9/src/pages/pg_wspr.js)）；对应重设计文档 [`s9-wspr-page-redesign.md`](../modern/s9-wspr-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「两段等权文本 + 一道很长的自测」改成一座mW 链路台（MILLIWATT LINK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（wspr_data_populated 断言两表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/wspr` 条目为 `custom: true`，页面文件 [`press/pages/wspr.js`](press/pages/wspr.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
