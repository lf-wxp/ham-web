# PIXEL PRESS · 天线极化页面设计（`/polarization`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/polarization` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/polarization.js`](press/pages/polarization.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/polarization` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/polarization` |
| 注册表标题 | 天线极化 |
| 页头标题 | 天线极化 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_polarization`（key `antennas`） |
| 数据来源 | ham_web_core::polarization::{POLARIZATION_TYPES, POLARIZATION_TIPS} · data/knowledge-i18n/{en,es}/polarization.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（polarization_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/polarization.js`](press/pages/polarization.js) · [`../modern/s9/src/pages/pg_polarization.js`](../modern/s9/src/pages/pg_polarization.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；四类与四条逐字照录 core，中文经知识库词典翻译。波前仪、卡面字形、对表图、读法键与判断四问是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 类极化（名称 / 说明） / 4 条选择与匹配要点 / 4 步判断顺序（呈现派生） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::polarization::{POLARIZATION_TYPES, POLARIZATION_TIPS} · data/knowledge-i18n/{en,es}/polarization.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（polarization_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / POLARIZATION |
| 主张（h1） | 天线极化 |
| 副题 | 水平 · 垂直 · 圆极化 |
| 导语 / 边界说明 | 只做静态速查：电场方向怎样分出四种极化、收发极化对不上会怎样，以及四条选择与匹配要点。天线型式、匹配与馈线、天线阵列分别属于 /antennas、/feedline、/antenna-array；页尾「自测 3 题」与「相关主题」由路由外壳追加。 波前平面 / WAVEFRONT4 FORMS H V 水平 垂直 圆 椭圆 示意：只看电场在波前平面上的轨迹，不是场强或轴比读数。 波前平面 / WAVEFRONT4 FORMS H V … |
| 标签行 | STATIC · 编译期 / SIG · READ / RHCP / LHCP |
| 读法顺序 | Q1 极化一致 → Q2 频段 → Q3 旋向 → Q4 台型 |
| 页头右栏仪器 | 正文：「波前平面 / WAVEFRONT4 FORMS」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「水平 垂直 圆 椭圆」；正文：「示意：只看电场在波前平面上的轨迹，不是场强或轴比读数。 水平与地面平行 垂直垂直地面 圆RHCP / LHCP 椭圆介于两者之间」 |

本页由 3 个结构块组成，主要面板：01 四类极化 / TYPES、02 极化匹配 / ALIGNMENT、03 判断四问 / FIELD CHECK。

**01 四类极化 / TYPES** · 4 类 · 名称 + 说明 · 原文照录
- 卡片（4 张）：水平极化 / 垂直极化 / 圆极化 / 椭圆极化
- 注记：「四张卡按 core 源顺序：水平 → 垂直 → 圆 → 椭圆；卡面字形只画电场在波前平面上的轨迹，不代表场强、轴比或增益。右侧读法键只摘原文里的词（与地面平行 / 垂直地面 / RHCP / LHCP / 介于线极化与圆极化之间）。」

**02 极化匹配 / ALIGNMENT** · 4 条 · 失配 / 频段 / 卫星 / 移动台 · 原文照录
- 正文：「对表 / ALIGNMENTORTHOGONAL」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「正交 · 线极化 理论上完全失配 实际 · 去极化20dB 以上隔离」
- 注记：「示意：只画两条线极化电场方向的直角关系；20dB 以上隔离以右侧原文为准。」
- 条目行（4 条）：收发极化不一致会产生极化损耗：正交线极化理论上完全失配，实际因去极化通常仍有 20dB 以上隔离。 / HF 天波经电离层旋转，极化影响较小；VHF / UHF 视距影响显著。 / 卫星通信多用圆极化，需注意左右旋（RHCP / LHCP）匹配。 / 移动台多为垂直极化，与基地水平极化天线通联会有损耗。
- 注记：「四条按 core 源顺序；标签「失配 / 频段 / 卫星 / 移动台」与读法键只摘正文里的词与数字，不新增步骤。第 1 条同时给出「理论完全失配」与「实际 20dB 以上隔离」两个口径，对表仪只画前者，后者仍以原文为准。」

**03 判断四问 / FIELD CHECK** · 4 问 · 由四条要点合成 · 不是新数据
- 条目行（4 条）：收发是否同极化？ / 工作在 HF 还是 VHF / UHF？ / 卫星链路用哪种旋向？ / 一端是移动台吗？
- 注记：「四问按「极化一致 → 频段 → 旋向 → 台型」排列，只把 02 的四条要点改写成提问与判据；不新增角度、损耗数值、距离或频率。原文整句仍在 02 里。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_polarization`（[pg_polarization.js](../modern/s9/src/pages/pg_polarization.js)）；对应重设计文档 [`s9-polarization-page-redesign.md`](../modern/s9-polarization-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「两段等权文本 + 一道很长的自测」改成一座极化对表台（POLARIZATION ALIGNMENT BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（polarization_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/polarization` 条目为 `custom: true`，页面文件 [`press/pages/polarization.js`](press/pages/polarization.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
