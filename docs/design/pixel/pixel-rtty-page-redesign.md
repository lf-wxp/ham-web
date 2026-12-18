# PIXEL PRESS · RTTY / PSK31 页面设计（`/rtty`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/rtty` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/rtty.js`](press/pages/rtty.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/rtty` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/rtty` |
| 注册表标题 | RTTY 无线电传 / PSK31 |
| 页头标题 | RTTY / PSK31 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_rtty`（key `modes`） |
| 数据来源 | ham_web_core::rtty::{RTTY_MODES, RTTY_FREQS, RTTY_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（rtty_data_populated 断言 ≥4 模式 / ≥4 频率 / 要点非空）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/rtty.js`](press/pages/rtty.js) · [`../modern/s9/src/pages/pg_rtty.js`](../modern/s9/src/pages/pg_rtty.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；模式、频率与要点逐字照录 core。速度尺、族标签、信号条、波段徽标、操作域与关键词 chip 是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条模式（名称 / 别名 / 说明） / 5 个常用频率（频率 / 用途） / 4 条操作要点 / 自测 3 题（外壳） / 相关主题 4 条（外壳） | ham_web_core::rtty::{RTTY_MODES, RTTY_FREQS, RTTY_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（rtty_data_populated 断言 ≥4 模式 / ≥4 频率 / 要点非空）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / LEGACY DATA |
| 主张（h1） | RTTY / PSK31 |
| 副题 | 无线电传 · 相移键控 · 传统数据模式 |
| 导语 / 边界说明 | 只做传统数据模式的速查：模式 / 别名 / 说明、常用频率、操作要点。PSK31 解码与数字模式总览属于相邻页面；页尾「自测 3 题」与「相关主题」由路由外壳追加。 波特 / 频移取自模式要点；波形只表示 FSK 双音与 PSK 相移，不表示实测频谱。 5 模式 · 5 频率 · 4 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 条目行（3 条）：双通道监看 / DUAL TRACE波形示意 / RTTY / PSK31；注记：「波特 / 频移取自模式要点；波形只表示 FSK 双音与 PSK 相移，不表示实测频谱。」 |

本页由 2 个结构块组成，主要面板：模式带 / MODE STRIP、波段梯 / BAND STACK、操作纸条 / OPERATING TAPE。

**模式带 / MODE STRIP** · 5 模式 · 3 字段 · 键盘流 3 + 弱信号 2
- 正文：「键盘模式速度 / KEYBOARD SPEED 线性轴 · 0–70 波特」
- 条目行（6 条）：RTTY / PSK31 / PSK63 / WEAK SIGNAL 等 6 项
- 注记：「速度尺按 31.25 / 45.45 / 62.5 波特定位；JT65 / JS8Call 的「1 分钟周期」「FT8 结构」只做定性轨道，不是波特读数。族标签、信号条与读数列都是说明里的关键词摘要，原文整句仍在每条下方。」

**并排面板（第 2 组）**

**波段梯 / BAND STACK** · 5 个波段 · 3.580 → 28.080 MHz
- 条目行（5 条）：80m RTTY。 / 40m RTTY（中国）。 / 20m RTTY。 / 15m RTTY。 等 5 项
- 注记：「频率与用途逐字照录 core；波段徽标取自用途前缀，40m 的「中国」标注来自原文括注。行序即 core 顺序，不是频谱实测。」

**操作纸条 / OPERATING TAPE** · 4 条 · 4 个操作域
- 卡片（4 张）：竞赛中 RTTY 常用「CQ TEST」加呼号，交换序号。 / 控制音频驱动电平，避免过载导致信号失真。 / RTTY 用 FSK 或 AFSK，注意与收发信机选通配合。 / PSK31 功率无需太大，5–30W 足以稳定通联。
- 注记：「操作域标签与关键词 chip 取自条文原文，仅用于扫读；四条条文逐字照录 core。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_rtty`（[pg_rtty.js](../modern/s9/src/pages/pg_rtty.js)）；对应重设计文档 [`s9-rtty-page-redesign.md`](../modern/s9-rtty-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三块同构的卡片（一张三列表 + 一张两列频率网格 + 一张四条 bullet）」改成一座电传台（TELETYPE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（rtty_data_populated 断言 ≥4 模式 / ≥4 频率 / 要点非空）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/rtty` 条目为 `custom: true`，页面文件 [`press/pages/rtty.js`](press/pages/rtty.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
