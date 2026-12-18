# PIXEL PRESS · 调制理论页面设计（`/modulation`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/modulation` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/modulation.js`](press/pages/modulation.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/modulation` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/modulation` |
| 注册表标题 | 调制理论 |
| 页头标题 | 调制理论 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_modulation`（key `modes`） |
| 数据来源 | ham_web_core::modulation_theory::{MOD_CONCEPTS, MOD_SCHEMES, MOD_BANDWIDTH, FM_EFFECTS, DEMOD_METHODS, MOD_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言 ≥5 概念 / ≥4 方式 / 要点非空）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/modulation.js`](press/pages/modulation.js) · [`../modern/s9/src/pages/pg_modulation.js`](../modern/s9/src/pages/pg_modulation.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、方式、带宽、FM 效应、检波与要点逐字照录 core。调制链、参数分组、波形与频谱示意是呈现派生，原文整句仍在各卡与各行里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条核心概念（调制 / 载波 / 基带 / 包络 / 边带 / 调制指数） / 4 条调制方式（方式 / 关键参数 / 说明） / 4 条带宽（模式 / 带宽 / 说明） / 4 条 FM 效应 / 4 条检波方式（方式 / 适用 / 原理） / 4 条要点 / 自测 3 题（外壳） / 相关主题 4 条（外壳） | ham_web_core::modulation_theory::{MOD_CONCEPTS, MOD_SCHEMES, MOD_BANDWIDTH, FM_EFFECTS, DEMOD_METHODS, MOD_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言 ≥5 概念 / ≥4 方式 / 要点非空）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / MODULATION |
| 主张（h1） | 调制理论 |
| 副题 | 信息如何加载到载波上 |
| 导语 / 边界说明 | 只做调制原理速查：核心概念、模拟调制方式、带宽与调制指数、FM 四效应、检波方式与要点；不展开电路计算、频谱实测或具体设备操作。页尾「自测 3 题」与「相关主题」由路由外壳追加。 6 概念 · 4 方式 · 4 带宽 · 4 效应 · 4 检波 · 4 要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 条目行（5 条）：载波监看 / CARRIERA · f · φ / 幅度 A / 频率 f / 相位 φ 等 5 项 |

本页由 6 个结构块组成，主要面板：调制链 / SIGNAL CHAIN、调制方式 / MODULATION MODES、带宽与频谱 / BANDWIDTH、FM 的四个关键效应 / FM EFFECTS、解调（检波）方式 / DEMODULATION、要点 / KEY POINTS。

**调制链 / SIGNAL CHAIN** · 6 概念 · 2 输入 → 1 调制 → 2 输出 + 1 尺度
- 卡片（6 张）：基带Baseband / 载波Carrier / 调制Modulation / 调制指数 m / β 等 6 项
- 注记：「调制链是按概念原文归纳的呈现结构：基带与载波两路输入，经调制得到包络与边带，调制指数是贯穿全程的深度尺度。六张卡片的术语与说明逐字照录 core；调制指数不写具体数值。」

**调制方式 / MODULATION MODES** · 4 方式 · 按被改变的载波参数分 3 组
- 卡片（3 张）：幅度 A / 频率 f / 相位 φ
- 注记：「参数分组是呈现派生：幅度组 2 条、频率组 1 条、相位组 1 条；三条速记都取自方式说明的原词。波形与 DSB / SSB 频谱只表示载波参数怎么变，不是实测波形；「关键参数」与「说明」逐字照录。」

**带宽与频谱 / BANDWIDTH** · 4 条公式 · 频谱布局示意 · 非同一频率轴
- 注记：「载波 抑制载波 边带 频谱块只表达边带数量与相对位置，不按同一频率轴换算」
- 条目行（4 条）：AM / SSB / FM（Carson 公式） / 窄带 FM
- 注记：「四条带宽公式与说明逐字照录 core。频谱示意由公式与说明派生：AM 画两个边带、SSB 画一个边带、FM 画多对边带、窄带 FM 画一对窄边带；除原文的「约 6 kHz」「约 2.4–2.7 kHz」外不标具体 Hz。」

**FM 的四个关键效应 / FM EFFECTS** · 4 条 · 捕获 / 门限 / 信噪比 / 预加重
- 卡片（4 张）：捕获效应Capture / 门限效应Threshold / 信噪比改善 / 预加重 / 去加重
- 注记：「四张图只表达原文所述的方向与关系：强信号压制弱信号、门限约 10 dB、改善约 3β²、75 µs / 50 µs 预加重与去加重；不是实测曲线，纵轴与横轴都不标数值。」

**解调（检波）方式 / DEMODULATION** · 4 方式 · AM / DSB·SSB / FM / PSK·QAM
- 条目行（4 条）：包络检波 / 乘积（同步）检波 / 鉴频器 / 相干解调
- 注记：「四条方式的名称、适用与原理逐字照录 core；图标只表达检波动作，不是电路图。方式与调制不是一一对应：FM 也可用 PLL 锁相解调（见 03 原理原文），SSB 依靠稳定的 BFO。」

**要点 / KEY POINTS** · 4 条 · 原文顺序
- 卡片（4 张）：同一种信息（话音）用不同调制方式，占用带宽与所需功率差别很大：SSB 最省带宽与功率，FM 最费带宽但抗噪最好。 / AM 的“功率利用率”指信息功率占总功率的比例，100% 调制时也只有 1/3，故同等信息功率下 SSB 明显更省电（常记作效率约高 4 倍 / 6 dB）。 / 调制指数决定占用带宽：AM 过调制会产生谐波与邻道干扰，FM 频偏过大同样会超出允许带宽。 / 用「带宽」与「信噪比」两个维度比较调制方式，就能理解为何 HF 远距离用 SSB、VHF 本地用 FM。
- 注记：「标签（取舍 / 功率 / 指数 / 判读）是呈现派生；4 条正文逐字照录 core，顺序不变。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_modulation`（[pg_modulation.js](../modern/s9/src/pages/pg_modulation.js)）；对应重设计文档 [`s9-modulation-theory-page-redesign.md`](../modern/s9-modulation-theory-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`06` 的依据保持。

> 现代风参考要点：把「6 条概念 + 3 张横向表 + 4 条效应 + 4 条要点」改成一座调制台（MODULATION BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（单测断言 ≥5 概念 / ≥4 方式 / 要点非空）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/modulation` 条目为 `custom: true`，页面文件 [`press/pages/modulation.js`](press/pages/modulation.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
