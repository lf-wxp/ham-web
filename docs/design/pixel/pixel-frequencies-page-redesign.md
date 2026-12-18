# PIXEL PRESS · 常用频率页面设计（`/frequencies`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/frequencies` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/frequencies.js`](press/pages/frequencies.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/frequencies` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/frequencies` |
| 注册表标题 | 常用频率 |
| 页头标题 | 常用频率 |
| 分组 / 签名 | 传播与设备 / `index` |
| 现代风页面板 | `pg_frequencies`（key `propagation`） |
| 数据来源 | ham_web_core::frequencies::FREQ_GROUPS · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言 ≥20 条）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/frequencies.js`](press/pages/frequencies.js) · [`../modern/s9/src/pages/pg_frequencies.js`](../modern/s9/src/pages/pg_frequencies.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；分组名、频点与脚注逐字照录 core。频段徽标、用途旗标、组跨度、分布条与「读法」都是呈现派生，原文整句仍在各行的用途里；本页没有未上页的 frequencies 常量。页尾自测 / 相关主题由路由外壳追加。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 组 28 条频点（频率 + 用途） / 1 条 IARU 信标保护带脚注 / 自测 3 题（外壳） / 相关主题 4 条（外壳） | ham_web_core::frequencies::FREQ_GROUPS · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言 ≥20 条）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / COMMON FREQUENCIES |
| 主张（h1） | 常用频率 |
| 副题 | 遇险应急 · 信标 · 呼叫 · APRS · 数字模式 |
| 导语 / 边界说明 | 只做频点速查：每组给频率、波段与用途，用途整句照录 core。波段范围、权限与频率协调属于 /bands、/bandplan、/coordination；页尾「自测 3 题」与「相关主题」由路由外壳追加。 6 组 · 28 个频点 · 1 条提醒 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |
| 页头右栏仪器 | 正文：「频点分布 / INVENTORY28 点」；条目行（6 条）：遇险与应急 / 国际信标 / DX / SSB 呼叫 / FM 呼叫 等 6 项；注记：「条形只表条数，不是频率轴；计数取自 FREQ_GROUPS。」 |

本页由 2 个结构块组成，主要面板：遇险与应急、频道台 / CHANNEL DECK。

**遇险与应急**
- 正文：「01」
- 小标题：遇险与应急
- 正文：「DISTRESS & EMERGENCY 4 频点 MF · VHF · UHF」
- 卡片（4 张）：2182 / 121.5 / 243.0 / 406.0–406.1
- 注记：「本组 4 条都写明遇险 / 应急用途，是页面里唯一的遇险频点集合；其余 5 组分别是信标、呼叫与数据。速查不代替频段规划与当地规定。」

**频道台 / CHANNEL DECK** · 02–06 · 5 组 24 频点 · 保持原顺序
- 正文：「02」
- 小标题：国际信标网络（NCDXF/IARU）
- 正文：「5 频点 信标 / NCDXF / IARU BEACONS 14.100 – 28.200 MHz」
- 条目行（5 条）：14.100 / 18.110 / 21.150 / 24.930 等 5 项
- 正文：「±500 Hz 保护带 / GUARD 短波业余电台应避免在 IARU 信标工作频率 ±500Hz 范围内发射。」
- 正文：「03」
- 小标题：DX / SSB 呼叫
- 正文：「4 频点 呼叫 / DX / SSB CALLING 29.600 – 432.100 MHz」
- 条目行（4 条）：50.110 / 144.200 / 432.100 / 29.600
- 正文：「04」
- 小标题：FM 呼叫（中国常用）
- 正文：「4 频点 呼叫 / FM CALLING 145.000 – 438.500 MHz」
- 条目行（4 条）：145.000 / 435.000 / 145.500 / 438.500
- 正文：「05」
- 小标题：APRS
- 正文：「2 频点 数据 / APRS 144.390 / 144.640 MHz」
- 条目行（2 条）：144.390 / 144.640
- 正文：「06」
- 小标题：数字模式常用（FT8 / RTTY / SSTV / PSK）
- 正文：「9 频点 数据 / DIGITAL MODES 7.074 – 144.174 MHz」
- 条目行（9 条）：7.074 / 14.074 / 21.074 / 28.074 等 9 项
- 正文：「读法 / READ 4 条 HF FT8 频点（40m / 20m / 15m / 10m）尾号都是 .074；6m 与 2m 分别用 50.313 与 144.174。RTTY / PSK31 / SSTV 各一条，都在 20m。」
- 注记：「波段徽标与用途旗标只是扫读层：波段取用途前缀，APRS 两行与应急组按频率量级补齐；组跨度只描述本组列出的频点，不是波段边界；用途整句逐字照录 core，未被改写。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_frequencies`（[pg_frequencies.js](../modern/s9/src/pages/pg_frequencies.js)）；对应重设计文档 [`s9-frequencies-page-redesign.md`](../modern/s9-frequencies-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「六张同构列表卡」改成一座频率台（FREQUENCY DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（单测断言 ≥20 条）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/frequencies` 条目为 `custom: true`，页面文件 [`press/pages/frequencies.js`](press/pages/frequencies.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
