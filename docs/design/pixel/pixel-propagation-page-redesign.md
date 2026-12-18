# PIXEL PRESS · 传播与电离层页面设计（`/propagation`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/propagation` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/propagation.js`](press/pages/propagation.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/propagation` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/propagation` |
| 注册表标题 | 传播与电离层 |
| 页头标题 | 传播与电离层 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_propagation`（key `propagation`） |
| 数据来源 | ham_web_core::propagation::{LAYERS, PROPAGATION_MODES, CONCEPTS, LOW_BAND_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言四表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/propagation.js`](press/pages/propagation.js) · [`../modern/s9/src/pages/pg_propagation.js`](../modern/s9/src/pages/pg_propagation.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；层名、高度、说明与概念逐字照录 core，中文经知识库词典翻译。昼夜旗标、术语键、概念分类与路径示意图是呈现派生，不新增传播数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 层电离层（名称 / 高度 / 说明） / 4 种传播方式（名称 / 说明） / 10 条关键概念（术语 / 定义） / 4 条低频段 DX 要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::propagation::{LAYERS, PROPAGATION_MODES, CONCEPTS, LOW_BAND_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言四表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / IONOSPHERE |
| 主张（h1） | 传播与电离层 |
| 副题 | 电离层分层 · 传播方式 · 关键概念 |
| 导语 / 边界说明 | 只做静态速查：先看高度分层，再看信号走哪条路、哪些概念决定「能不能通」。传播预测 / 特殊传播 / 太阳活动分别属于 /muf、/special-prop、/solar；页尾「自测 3 题」与「相关主题」由路由外壳追加。 4 层 · 4 方式 · 10 概念 · 4 要点 · 22 条原文 约 200–400 km 约 150–200 km 约 90–150 km 约 60–90 km |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「剖面 / SOUNDING4 层」；条目行（4 条）：F2 层 / F1 层 / E 层 / D 层；注记：「自上而下 F2 → D；条带高度为示意，不是等比高度轴。昼夜旗标只取原文明确写出的层。」 |

本页由 4 个结构块组成，主要面板：01 电离层剖面 / LAYER PROFILE、02 传播方式 / PATHS、03 关键概念 / CONCEPT INDEX、04 低频段 / LOW BAND。

**01 电离层剖面 / LAYER PROFILE** · 4 层 · 自高到低 · 原文照录
- 条目行（4 条）：F2 层 / F1 层 / E 层 / D 层
- 注记：「高度轴按层界标注，条带高度非等比例；四层名称、高度与说明逐字取 crates/core。原文顺序为 D → E → F1 → F2（自下而上），本板按高度自上而下重排，内容未改写。」

**02 传播方式 / PATHS** · 4 种 · 频段与距离
- 正文：「P1 GROUND WAVE LF / MF」
- 小标题：地波（表面波）
- 正文：「沿地表传播，用于 LF/MF 及近距离通信。」
- 标签：近距 / 沿地表
- 正文：「P2 SKY WAVE HF」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 小标题：天波
- 正文：「经电离层反射，是 HF 远距离通信的主要方式。」
- 标签：远距 / 电离层反射
- 正文：「P3 SPACE WAVE VHF / UHF」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 小标题：空间波（直射 + 地面反射）
- 正文：「视距传播，用于 VHF/UHF 及以上频段。」
- 标签：视距 / 直射 + 地面反射
- 正文：「P4 SCATTER 特殊」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 小标题：散射传播
- 正文：「对流层/电离层散射、流星余迹等特殊方式。」
- 标签：散射 / 流星余迹
- 注记：「示意图只表达「沿地 / 反射 / 视距 / 散射」四种路径形态，不表示频率、距离、仰角或链路预算；频段与距离旗标只摘各条说明原文。」

**03 关键概念 / CONCEPT INDEX** · 10 条 · 原文照录
- 卡片（10 张）：太阳黑子数 SSN / MUF 最高可用频率 / LUF 最低可用频率 / 静区（跳越区） 等 10 项
- 注记：「分类与术语键只是呈现层：前三条回答「能不能反射」，中三条回答「落到哪里、稳不稳」，后四条回答「为什么变化、哪里有例外」。原文整句仍是判据。」

**04 低频段 / LOW BAND** · 160m / 80m · 4 条 DX 要点
- 注记：「DX / LOW BAND」
- 正文：「160m/80m」
- 注记：「冬季 · 灰线 · 吸收 · 弱信号」
- 标签：冬季 / 灰线 / 吸收 / 接收
- 条目行（4 条）：160m/80m 冬季大气噪声低，是远距离 DX 的黄金季节。 / 灰线（日出日落）时刻是低频 DX 的最佳通联窗口。 / 低波段受地波与电离层吸收影响大，需要好天线并耐心守听。 / 使用窄带接收、降低本底噪声，弱信号更容易分辨。
- 注记：「四条要点逐字取 crates/core；旗标只取原文里的词。本页不提供噪声模型、传播预测或天线建议。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_propagation`（[pg_propagation.js](../modern/s9/src/pages/pg_propagation.js)）；对应重设计文档 [`s9-propagation-page-redesign.md`](../modern/s9-propagation-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「四张平铺的列表卡」改成一座电离层剖面台（IONOSPHERE DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（单测断言四表非空）；本页无加载 / 错误态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/propagation` 条目为 `custom: true`，页面文件 [`press/pages/propagation.js`](press/pages/propagation.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
