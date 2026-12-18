# PIXEL PRESS · 极光通信页面设计（`/aurora`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/aurora` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/aurora.js`](press/pages/aurora.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/aurora` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/aurora` |
| 注册表标题 | 极光通信 |
| 页头标题 | 极光通信 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_aurora`（key `propagation`） |
| 数据来源 | ham_web_core::aurora::{AURORA_CONCEPTS, AURORA_BANDS, AURORA_FORECAST, AURORA_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（aurora_data_populated 断言 ≥4 概念 / ≥3 波段 / ≥3 指标 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/aurora.js`](press/pages/aurora.js) · [`../modern/s9/src/pages/pg_aurora.js`](../modern/s9/src/pages/pg_aurora.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、波段、指标与要点逐字照录 core。极光椭圆仪、Kp 刻度、波段角色与读法键是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条核心概念（术语 + 说明） / 4 个波段（波段 / 频率 / 说明） / 4 条预测与监测（指标 + 说明） / 5 条操作要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::aurora::{AURORA_CONCEPTS, AURORA_BANDS, AURORA_FORECAST, AURORA_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（aurora_data_populated 断言 ≥4 概念 / ≥3 波段 / ≥3 指标 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / AURORA |
| 主张（h1） | 极光通信 |
| 副题 | 高纬 VHF/UHF 的极区反射传播 |
| 导语 / 边界说明 | 只做静态速查：极光区为什么能反射 VHF/UHF、地磁暴看哪几个指标、用哪些波段与天线。传播预测 / 太阳活动 / 特殊传播分别属于 /muf、/solar、/special-prop；页尾「自测 3 题」与「相关主题」由路由外壳追加。 6 概念 · 4 波段 · 4 指标 · 5 要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「极光椭圆 / OVAL65°–70°」；注记：「极光椭圆 65°–70° Kp ≥ 5 · 向低纬扩展」；图示 / 图形：「Kp 指数 0 到 9，5 及以上为地磁暴」；注记：「0Kp ≥ 5 · 地磁暴9」；注记：「示意：椭圆位于地磁纬度约 65°–70°，Kp ≥ 5 时向低纬扩展；不是实时预报。」；正文：「65°–70°地磁纬度 Kp ≥ 5地磁暴 50 / 144主用 MHz」 |

本页由 4 个结构块组成，主要面板：01 核心概念 / CONCEPTS、02 常用波段 / BANDS、03 预测与监测 / MONITOR、04 操作要点 / OPERATING。

**01 核心概念 / CONCEPTS** · 6 条 · 术语 + 说明 · 原文照录
- 卡片（6 张）：极光传播 / 极光椭圆 / Kp 指数 / 音色特征 等 6 项
- 注记：「六条按 core 源顺序：机制 → 环带 → 阈值 → 音色 → 波段 → 天线；右侧读法键只摘原文里的词与数字（VHF/UHF / 65°–70° / Kp ≥ 5 / 沙哑 · 低语 / 50 与 144 MHz / 极区 · 水平八木）。」

**02 常用波段 / BANDS** · 4 个波段 · 50 → 432 MHz · 原文照录
- 条目行（4 条）：6m / 2m / 70cm / 1.25m
- 注记：「波段、频率与说明逐字照录 core；「最常用 / 次常用 / 强暴偶开 / 北美可用」只摘各行说明里的词，不构成推荐排序。70cm 排在 1.25m 之前，是 core 源顺序。」

**03 预测与监测 / MONITOR** · 4 条判据 · 阈值 + 说明 · 原文照录
- 卡片（4 张）：≥ 5 / > 500 / 南向 − / 范围 · 概率
- 条目行（7 条）：太阳风速度 / → / Bz / → 等 7 项
- 注记：「四张判据卡按 core 源顺序（Kp → 太阳风 → Bz → 预报）；判读链按原文的上下游关系重排（上游驱动 → 关键先兆 → 地磁暴判据 → 范围与概率），只服务扫读，不是预报模型。」

**04 操作要点 / OPERATING** · 5 条 · 原文照录
- 条目行（5 条）：盯住 Kp 与太阳风参数：地磁暴刚起、Kp 由 4 升到 5～7 时，往往是开通最猛的时段。 / 优先用 6m 配合 CW 或数字模式（MSK144 / FT8）尝试，极光信号起伏快，短促交换更可靠。 / 天线指向极光区，尽量使用圆极化或将水平天线转到最佳方位；极光会让极化面不断旋转。 / 沙哑、颤动的音色属正常现象，不要误判为设备或馈线故障。 等 5 项
- 注记：「五条按 core 源顺序；标签「时机 / 模式 / 指向 / 音色 / 抄收」只摘每条正文里的词，不新增步骤。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_aurora`（[pg_aurora.js](../modern/s9/src/pages/pg_aurora.js)）；对应重设计文档 [`s9-aurora-page-redesign.md`](../modern/s9-aurora-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「六条概念 + 一张表 + 四段监测 + 五条要点」改成一条从极光椭圆到 Kp 判据的读法。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（aurora_data_populated 断言 ≥4 概念 / ≥3 波段 / ≥3 指标 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/aurora` 条目为 `custom: true`，页面文件 [`press/pages/aurora.js`](press/pages/aurora.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
