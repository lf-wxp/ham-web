# PIXEL PRESS · 波段规划页面设计（`/bandplan`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/bandplan` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/bandplan.js`](press/pages/bandplan.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/bandplan` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/bandplan` |
| 注册表标题 | 波段规划 |
| 页头标题 | 波段规划 |
| 分组 / 签名 | 传播与设备 / `index` |
| 现代风页面板 | `pg_bandplan`（key `propagation`） |
| 数据来源 | crates/core 静态常量 / 本地静态表 |
| 可得状态 | 编译期静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/bandplan.js`](press/pages/bandplan.js) · [`../modern/s9/src/pages/pg_bandplan.js`](../modern/s9/src/pages/pg_bandplan.js) 的像素风重排 |

> 口径：静态速查页：不需要用户录入，也不依赖后端；条目数只能取真实集合长度。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 知识条目 / 对照表 / 相关专题 / 依据与核对 | crates/core 静态常量 / 本地静态表 | 编译期静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | IARU REGION 3 / SEGMENT REGISTER |
| 主张（h1） | 波段规划 |
| 副题 | IARU 三区 · 各波段模式子段（中国大陆口径） |
| 导语 / 边界说明 | 15 波段 · 33 模式子段 · 7 题库窗口 · 5 避让段；以 10m FM 起点和 70cm 弱信号优先段说明两张表的用途。 |
| 标签行 | 静态 · 编译期 / IARU R3 / 原文照录 / kHz · MHz |
| 页头右栏仪器 | 正文：「波段架 / BAND RACK15 波段 CW 数据 话务 混排 = 同一子段 2200m 1 630m 1 160m 3 80m 3 40m 2 60m 1 30m 1 20m 2 17m 2 15m 2 12m 2 10m 2 6m 3 2m 5 70cm 3 条形按子段频…」 |

本页由 4 个结构块组成，主要面板：01 题库频率窗口 / MODE WINDOWS、02 要让开哪 / AVOID RANGES、03 逐波段正册 / SEGMENT REGISTER。

**自由区块（无面板外壳）**
- 读数（4 项）：波段 15 / 模式子段 33 / 题库窗口 7 / 避让段 5

**01 题库频率窗口 / MODE WINDOWS** · 7 条 · 15m 已扣保护带
- 题库窗口供答题参考，与模式子段的差异见 [S9 方案](../modern/s9-bandplan-page-redesign.md) §2.4。
- 条目行（7 条）：7.030–7.200 MHz 7.030 以下留给 CW 与数字模式 7 7.2 / 14.100–14.350 MHz 起点让开 14.100 的 IARU 信标频率 14 14.35 / 18.1105–18.168 MHz 让开 18.110 信标 ±500Hz，上限到波段顶端 18.068 18.168 / 21.125–21.450 MHz（除去 21.1495–21.1505） 中间扣掉 21.150 信标 ±500Hz 的保护带 21 21.45 等 7 项
- 注记：红色缺口标出 15m 窗口排除的信标保护带（21.1495–21.1505 MHz）。

**02 要让开哪 / AVOID RANGES** · 5 条 · 卫星 / 弱信号
- 正文：「与 01 相反：这些区段留给卫星业余业务或弱信号优先使用，话音与其他通信应主动避让。10m 的 29.3–29.51 正好解释了 01 里 SSB 上限 29.300 与 FM 下限 29.510 之间的空档。」
- 条目行（5 条）：10m 28 29.7 / 2m 144 148 / 2m 144 148 / 70cm 430 440 等 5 项
- 注记：「来源 AVOID_RANGES；卫星专用段（题库 LK1031–LK1033）与本地避让段（LK0171–LK0172）分开登记，同一波段有几段就列几行。」

**03 逐波段正册 / SEGMENT REGISTER** · 15 波段 · 33 子段 · 按频率分组
- 正文：「15 个波段按频率分成 4 组；组内保持 core 表顺序。每行是一条子段：左侧色条是机读模式类别，正文逐字照录；轨道按子段频率跨度等比，窄段不在轨内写字。」
- 卡片（3 张）：LF / MF 低频（长波与中波）/ 2200m / 630m
- 卡片（6 张）：160m 与 HF 低段 / 160m / 80m / 40m 等 6 项；160m 标为 `MF · MHz`，分组口径见 [S9 方案](../modern/s9-bandplan-page-redesign.md) §3.4。
- 条目行（6 条）：HF 高段 / 20m / 17m / 15m 等 6 项
- 卡片（4 张）：VHF / UHF / 6m / 2m / 70cm
- 注记：「子段文案是知识库正文（中文原文为 key），页面用 kt_tracked 订阅词典；色条与轨道宽度只做扫读，不替代原文。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_bandplan`（[pg_bandplan.js](../modern/s9/src/pages/pg_bandplan.js)）；对应重设计文档 [`s9-bandplan-page-redesign.md`](../modern/s9-bandplan-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/bandplan` 条目为 `custom: true`，页面文件 [`press/pages/bandplan.js`](press/pages/bandplan.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
