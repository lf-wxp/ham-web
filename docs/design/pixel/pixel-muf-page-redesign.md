# PIXEL PRESS · 传播预测页面设计（`/muf`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/muf` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/muf.js`](press/pages/muf.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/muf` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/muf` |
| 注册表标题 | 传播预测 |
| 页头标题 | 传播预测 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_muf`（key `propagation`） |
| 数据来源 | ham_web_core::voacap::{heatmap, hop_geometry, predict_at} · muf::{MUF_CONCEPTS, BAND_CHOICE, ssn_from_sfi} · GET /api/solar（可选）· GET /api/voacap（按需）· topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 本地逐时计算 · 实时太阳活动可选 · 点对点需后端 |
| 空态策略 | 网格不足 / 非法时不画矩阵；该时刻无可用波段给原文；太阳数据取不到按手动 SSN；接口失败只在结果区提示 |
| 接口 | /api/solar · /api/voacap |
| 页面实现 | [`press/pages/muf.js`](press/pages/muf.js) · [`../modern/s9/src/pages/pg_muf.js`](../modern/s9/src/pages/pg_muf.js) 的像素风重排 |

> 口径：矩阵在浏览器本地逐时计算，不请求后端；只有 /api/solar 与按需 /api/voacap 是网络路径。空网格不硬算，不补 0 或示例读数；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 10 波段 × 24 时刻可靠度 / 4 项矩阵参数 / 实时太阳活动（可选） / 点对点预测（按需） / 4 概念 + 4 条建议 / 页尾自测 / 相关主题 | ham_web_core::voacap::{heatmap, hop_geometry, predict_at} · muf::{MUF_CONCEPTS, BAND_CHOICE, ssn_from_sfi} · GET /api/solar（可选）· GET /api/voacap（按需）· topic_quiz::TOPIC_TOPS · related::RELATED | 本地逐时计算 · 实时太阳活动可选 · 点对点需后端 |
| 空态策略 | 网格不足 / 非法时不画矩阵；该时刻无可用波段给原文；太阳数据取不到按手动 SSN；接口失败只在结果区提示 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / FORECAST DESK |
| 主张（h1） | 传播预测 |
| 副题 | MUF 最高可用频率 · LUF 最低可用频率 · 最佳工作频率 · 波段选择 |
| 导语 / 边界说明 | 本页 = 本机 24 小时开窗矩阵 + 按需点对点预测 + 静态速查。矩阵在浏览器里逐时计算，离线也能用；点对点走 /api/voacap，失败只影响结果区。太阳活动 / 传播与电离层 / 特殊传播分别属于 /solar、/propagation、/special-prop；页尾「自测 3 题」与「相关主题」由路由外壳追加。 10 波段 × 24 时刻 · 4 概念 · 4 条建议 |
| 标签行 | LOCAL · 逐时计算 / API · 按需 |
| 页头右栏仪器 | 正文：「频率闸门 / BAND GATE10 波段」；像素化 SVG 图形：「LUF 以下吸收、OWF 为 MUF 的 85%、MUF 以上穿透；闸门为示意」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「LUF 以下吸收 OWF 85% × MUF MUF 以上穿透」；注记：「闸门只表三者的关系与 10 个 HF 波段的位置；位置随路径与时刻变化，不是本页读数。」；正文：「LUF最低可用 OWF85% × MUF MUF最高可用」 |

本页由 4 个结构块组成，主要面板：01 24 小时开通窗口 / OPENING MATRIX、02 点对点传播预测 / POINT-TO-POINT、03 核心概念 / CONCEPTS、04 波段选择建议 / BAND ADVICE。

**01 24 小时开通窗口 / OPENING MATRIX** · 10 波段 × 24 时刻 · 本地计算
- 正文：「对同一路径逐小时跑一遍传播预测，得到「波段 × 时刻」的可靠度矩阵：横轴为 UTC 整点，纵轴为波段。绿色越深越可靠，空白表示该波段此刻低于 LUF 或高于 MUF。全部在浏览器本地计算，离线也能用（简化模型，仅供参考）。」
- 正文：「实时太阳活动（数据源 HamQSL）：SFI 141 · SSN 100 · A 8 · K 2」
- 操作：用实时数据更新 SSN
- 条目行（4 条）：本台网格 / 对方网格 / 月份 / 太阳黑子数
- 正文：「UTC 0003060912151821 10m 12m 15m 17m 20m 30m 40m 60m 80m 160m」
- 操作：跳到最佳时刻（05:00 UTC）
- 正文：「查看时刻10:00 UTC 0006121823 路径 / PATH10:00 UTC 距离8,147km 方位320° 中点地方时13.9h MUF36.5MHz LUF6.4MHz 选中格 / CELL10m · 10:00 28.400MHz 89% MUF 36.5LU…」
- 注记：「地方时 13.9 ｜ 跳数 3 ｜ 单跳 2,717 km ｜ 仰角 6.0°」
- 正文：「该时刻推荐波段按可靠度 · TOP 4」
- 条目行（4 条）：10m 可用 · 89% / 12m 可用 · 75% / 15m 可用 · 60% / 17m 可用 · 48%
- 正文：「MUF / LUF 逐小时变化（蓝线为 MUF，黄线为 LUF） MHz 00:0006:0012:0018:0024:00」
- 注记：「矩阵取 OM89 → IO91 / 10 月 / SSN 100 的示意样本（按 core 同款简化公式生成）；格内五档为可靠度 0 / <25 / <50 / <75 / ≥75%。产品在浏览器本地逐时计算，不请求后端。最佳时刻 05:00 UTC 由 24 个时刻的可用波段…」

**02 点对点传播预测 / POINT-TO-POINT** · 按需 · /api/voacap
- 正文：「输入双方网格与月份、太阳黑子数（可到「太阳活动」页查看当前值），估算两点间各波段的可用性与可靠度。指定 UTC 时刻后会按路径中点的日照情况修正，昼夜差异很大；不选则按最佳时段估算（简化模型，仅供参考）。」
- 条目行（6 条）：发射端网格 / 接收端网格 / 月份 / 太阳黑子数 等 5 项
- 正文：「距离8,147km 方位320° foF211.4MHz MUF36.5MHz 路径中点地方时约 13:52，电离程度约为正午的 94%」
- 条目行（10 条）：10m 可用 · 89% / 12m 可用 · 75% / 15m 可用 · 60% / 17m 可用 · 48% 等 10 项
- 注记：「结果为示意样本；真实值来自 /api/voacap。指定时刻后按路径中点日照修正，未指定时按最佳时段估算；接口不可用时只在结果区显示原文提示，参数与矩阵不受影响。」

**03 核心概念 / CONCEPTS** · 4 条 · 原文照录
- 卡片（4 张）：MUF 最高可用频率 / LUF 最低可用频率 / OWF 最佳工作频率 / VOACAP
- 注记：「四条按 core 源顺序：MUF → LUF → OWF → VOACAP；摘录键只取原文里的词与数字，85% 刻度只表 OWF 与 MUF 的比例。」

**04 波段选择建议 / BAND ADVICE** · 4 条 · 条件 → 波段
- 条目行（4 条）：15m / 40m / 各波段 / 160m
- 注记：「四条按 core 源顺序；条件、波段与建议句只摘原文。时段色标只做扫读，不表示本页预测结果。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_muf`（[pg_muf.js](../modern/s9/src/pages/pg_muf.js)）；对应重设计文档 [`s9-muf-page-redesign.md`](../modern/s9-muf-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「两张同构的预测卡 + 两张速查卡」改成一座传播预测台（FORECAST DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：网格不足 / 非法时不画矩阵；该时刻无可用波段给原文；太阳数据取不到按手动 SSN；接口失败只在结果区提示

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/muf` 条目为 `custom: true`，页面文件 [`press/pages/muf.js`](press/pages/muf.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
