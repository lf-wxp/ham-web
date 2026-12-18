# PIXEL PRESS · NVIS 近垂直入射天波页面设计（`/nvis`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/nvis` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/nvis.js`](press/pages/nvis.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/nvis` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/nvis` |
| 注册表标题 | NVIS 近垂直入射天波 |
| 页头标题 | NVIS 近垂直入射天波 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_nvis`（key `antennas`） |
| 数据来源 | ham_web_core::nvis::{NVIS_CONCEPTS, NVIS_TIPS} · data/knowledge-i18n/{en,es}/nvis.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（nvis_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/nvis.js`](press/pages/nvis.js) · [`../modern/s9/src/pages/pg_nvis.js`](../modern/s9/src/pages/pg_nvis.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；5 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译。覆盖盘、路径剖面、昼夜波段窗、三种低架形态与取舍条是呈现派生，原文整句仍在各条里；示意图不标场强、仰角或链路预算。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条核心概念（术语 + 说明） / 4 条应用与要点 / 天顶覆盖盘与垂直路径剖面（呈现派生） / 昼夜波段窗与三种低架形态（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::nvis::{NVIS_CONCEPTS, NVIS_TIPS} · data/knowledge-i18n/{en,es}/nvis.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（nvis_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | NVIS / ZENITH |
| 主张（h1） | NVIS 近垂直入射天波 |
| 副题 | 近距离盲区通信的天线技术 |
| 导语 / 边界说明 | 只做静态速查：一条指向天顶的路径、一扇昼夜波段窗、一种低架天线。传播与电离层 / 天线型式 / SOTA·POTA 分别属于 /propagation、/antennas、/portable；页尾「自测 3 题」与「相关主题」由路由外壳追加。 5 概念 · 4 要点 · 9 条原文 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「天顶盘 / ZENITHPLAN / 平面」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；条目行（2 条）：0–500 / 近垂直；注记：「盘为平面示意：0 / 250 / 500 km 是刻度，覆盖范围按原文 0–500 km 标注；不代表方向图、场强或链路预算。」 |

本页由 4 个结构块组成，主要面板：01 垂直路径 / VERTICAL PATH、02 频率窗口 / FREQUENCY WINDOW、03 低架天线 / LOW WIRE、04 应用与要点 / FIELD NOTES。

**01 垂直路径 / VERTICAL PATH** · 核心概念 01–02 · 原文照录
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「电离层反射 近垂直入射 0–500 km 覆盖」
- 注记：「剖面示意：不按距离比例，不表示仰角、场强、频率或链路预算。」
- 卡片（3 张）：NVISNEAR VERTICAL INCIDENCE SKYWAVE / 原理PRINCIPLE / 天线向正上方辐射
- 注记：「NVIS 的定义与原理逐字取 crates/core；“0–500 km 盲区补位”“正上方 · 近乎垂直反射”只是把原文里的词提到可扫读的位置。」

**02 频率窗口 / FREQUENCY WINDOW** · 核心概念 03–04 · 1 个 MHz 读数
- 注记：「USABLE / WINDOW」
- 正文：「1.8–7.5MHz」
- 注记：「适用频率区间；实际取哪一段取决于当时电离层临界频率。」
- 正文：「DAY / 昼 40m60m NIGHT / 夜 80m160m」
- 注记：「波段窗只重排“白天 40m / 60m，夜间 80m / 160m”，不表示具体时刻。」
- 条目行（2 条）：适用频率USABLE FREQUENCIES / 典型波段TYPICAL BANDS
- 注记：「1.8–7.5 MHz 与昼夜波段逐字取 crates/core；窗口行只把原文里的四个波段名提到可扫读的位置，不新增波段边界或时刻表。」

**03 低架天线 / LOW WIRE** · 核心概念 05 · 3 种形态
- 注记：「HEIGHT / WAVELENGTH」
- 正文：「1/10–1/4λ」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「架高区间按波长计；示意剖面不标具体米数。」
- 正文：「05 1/10–1/4 λ · 低架」
- 小标题：天线形态ANTENNA FORMS
- 正文：「低架设的偶极、倒 V 或环形天线，架高约 1/10–1/4 波长。 偶极 倒 V 环形」
- 注记：「三种形态只是原文列举；本页不提供振子长度、馈电或匹配计算。」

**04 应用与要点 / FIELD NOTES** · 4 条 · 原文照录
- 注记：「TRADE-OFF / 取舍」
- 正文：「0–500km」
- 注记：「地波盲区 → NVIS 覆盖」
- 正文：「近距离覆盖↑ 远距离 DX↓」
- 标签：应急 / 山区 / 城市
- 注记：「只表达取舍方向，无刻度；原文见右侧 02。」
- 条目行（4 条）：应急通信与山区、城市近距离通信的理想方案，无地波盲区。 / 天线架设低（数米），主瓣朝上，牺牲远距离 DX 能力换取近距离覆盖。 / 地面或金属网作反射面可增强向上辐射。 / 根据实时临界频率选择波段，频率过高会穿透电离层失去反射。
- 注记：「四条要点逐字取 crates/core；应急 / 取舍 / 增强 / 选段四枚旗标只取原文里的词。本页不提供场强预测、天线计算或频率协调。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_nvis`（[pg_nvis.js](../modern/s9/src/pages/pg_nvis.js)）；对应重设计文档 [`s9-nvis-page-redesign.md`](../modern/s9-nvis-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「两张平铺的文本卡」改成一座天顶台（ZENITH DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（nvis_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/nvis` 条目为 `custom: true`，页面文件 [`press/pages/nvis.js`](press/pages/nvis.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
