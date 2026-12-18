# PIXEL PRESS · 模拟模式页面设计（`/analog-modes`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/analog-modes` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/analog-modes.js`](press/pages/analog-modes.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/analog-modes` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/analog-modes` |
| 注册表标题 | 模拟模式 |
| 页头标题 | 模拟模式 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_analog_modes`（key `modes`） |
| 数据来源 | ham_web_core::analog_modes::{ANALOG_MODES, SIDEBAND_RULES, ANALOG_VS_DIGITAL} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（analog_modes_populated 断言）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/analog-modes.js`](press/pages/analog-modes.js) · [`../modern/s9/src/pages/pg_analog_modes.js`](../modern/s9/src/pages/pg_analog_modes.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；模式字段、边带条文与对比句逐字照录 core。带宽条、三泳道与波形示意是呈现派生，原文读数仍在各自字段与条文里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条模拟模式（名称 / 缩写 / 发射类别 / 带宽 / 说明 / 特点 / 用途） / 4 条边带惯例 / 2 组模拟 vs 数字 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::analog_modes::{ANALOG_MODES, SIDEBAND_RULES, ANALOG_VS_DIGITAL} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（analog_modes_populated 断言）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / ANALOG |
| 主张（h1） | 模拟模式 |
| 副题 | CW 等幅波 · SSB 单边带 · AM 调幅 · FM 调频 · SSTV 慢扫描电视 |
| 导语 / 边界说明 | 只做传统模拟话音与电报模式的速查：名称 / 发射类别 / 典型带宽 / 说明 / 特点 / 典型用途。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。 5 模式 · 4 条惯例 · 2 组对比 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 条目行（6 条）：带宽谱 / BANDWIDTH100Hz–30k · 对数轴 / CW 100–300 Hz / SSB 约 2.7 kHz / AM 约 6 kHz 等 6 项 |

本页由 3 个结构块组成，主要面板：模式机架 / MODE RACK、边带惯例 / SIDEBAND、模拟 vs 数字 / ANALOG vs DIGITAL。

**模式机架 / MODE RACK** · 5 模式 · 7 字段 · 同一把对数尺
- 正文：「带宽 / BANDWIDTH 对数轴 · 100Hz–30kHz」
- 小标题：等幅电报
- 正文：「CW 发射类别 A1A」
- 读数（2 项）：典型带宽 — / 100–300 Hz
- 条目行（3 条）：说明 / 特点 / 典型用途
- 小标题：单边带
- 正文：「SSB 发射类别 J3E」
- 读数（2 项）：典型带宽 — / 约 2.7 kHz
- 卡片（3 张）：说明 / 特点 / 典型用途
- 小标题：双边带调幅
- 正文：「AM 发射类别 A3E」
- 读数（2 项）：典型带宽 — / 约 6 kHz
- 条目行（3 条）：说明 / 特点 / 典型用途
- 小标题：调频
- 正文：「FM 发射类别 F3E」
- 读数（2 项）：典型带宽 — / 12.5 / 25 kHz
- 条目行（3 条）：说明 / 特点 / 典型用途
- 小标题：慢扫描电视
- 正文：「SSTV 发射类别 F3F」
- 读数（2 项）：典型带宽 — / 约 2.5 kHz
- 条目行（3 条）：说明 / 特点 / 典型用途
- 注记：「带宽条按 core 带宽字符串派生：范围画成横条、典型值画成刻度；右侧读数与原文逐字照录，两者冲突时以读数为准。」

**边带惯例 / SIDEBAND** · 4 条 · 按 10MHz 分界
- 卡片（3 张）：10 MHz 以下（80m、40m 等）惯例使用 LSB（下边带）。 / 10 MHz 以上（20m、15m、10m 等）惯例使用 USB（上边带）。 / VHF/UHF 及 60m、30m 等特殊波段统一使用 USB。
- 注记：「注」
- 注记：「边带约定的适用范围」
- 注记：「边带约定只针对话音类模式。CW 无上下边带之分，工作在载波频率附近（靠音频差拍听音调）；数据模式不能一概说「不使用边带约定」—— FT8 / FT4 / JS8 / WSPR 等 WSJT-X 系模式各波段统一用 USB，10MHz 以下也不例外；PSK31 多数软件默认 US…」

**模拟 vs 数字 / ANALOG vs DIGITAL** · 2 组 · 一句话对比
- 条目行（2 条）：模拟模式 / 数字模式
- 注记：「波形示意是呈现派生：连续波形 / 离散编码，仅用于区分两类模式，不表示具体调制参数。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_analog_modes`（[pg_analog_modes.js](../modern/s9/src/pages/pg_analog_modes.js)）；对应重设计文档 [`s9-analog-modes-page-redesign.md`](../modern/s9-analog-modes-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张 6 列表格 + 两张清单卡」改成一座模式台（MODE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（analog_modes_populated 断言）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/analog-modes` 条目为 `custom: true`，页面文件 [`press/pages/analog-modes.js`](press/pages/analog-modes.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
