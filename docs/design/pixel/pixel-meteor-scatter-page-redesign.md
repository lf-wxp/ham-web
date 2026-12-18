# PIXEL PRESS · 流星散射页面设计（`/meteor-scatter`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/meteor-scatter` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/meteor-scatter.js`](press/pages/meteor-scatter.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/meteor-scatter` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/meteor-scatter` |
| 注册表标题 | 流星散射 |
| 页头标题 | 流星散射 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_meteor_scatter`（key `propagation`） |
| 数据来源 | ham_web_core::meteor_scatter::{MS_CONCEPTS, METEOR_SHOWERS, MS_TIPS} · core::search 注册表入口 |
| 可得状态 | 编译期静态数据 · 本地可得 |
| 空态策略 | 常量恒非空（单测断言 ≥3 概念 / ≥5 流星雨 / 要点非空）；不画空态 |
| 页面实现 | [`press/pages/meteor-scatter.js`](press/pages/meteor-scatter.js) · [`../modern/s9/src/pages/pg_meteor_scatter.js`](../modern/s9/src/pages/pg_meteor_scatter.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、流星雨与要点逐字照录 core。年历落点、S1–S6 编码、95 km 剖面与读法键是呈现派生，原文整句仍在各条里。本路由未登记 topic_quiz::TOPIC_TOPS / related::RELATED，页尾无自测与相关主题。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条核心概念（术语 / 说明） / 6 场流星雨（名称 / 峰值时段 / 说明） / 4 条操作要点 / 12 月年历标尺（派生） / 1 个活动日历出口（/events） | ham_web_core::meteor_scatter::{MS_CONCEPTS, METEOR_SHOWERS, MS_TIPS} · core::search 注册表入口 | 编译期静态数据 · 本地可得 |
| 空态策略 | 常量恒非空（单测断言 ≥3 概念 / ≥5 流星雨 / 要点非空）；不画空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / METEOR SCATTER |
| 主张（h1） | 流星散射 |
| 副题 | 6m / 2m 弱信号 DX 的主力手段 |
| 导语 / 边界说明 | 只做静态速查：为什么流星余迹能反射 VHF、用哪个模式与波段、六场主要流星雨何时峰值、操作上注意什么。完整的流星雨时刻表在活动日历；传播预测 / 特殊传播 / EME 分别属于 /muf、/special-prop、/eme。 4 概念 · 6 场流星雨 · 4 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「余迹剖面 / TRAIL90–105 km」；注记：「剖面只表两端波束在 90–105 km 余迹区相交；burst 只表一次交换落在 15 秒周期里 —— 都不是链路预算。」 |

本页由 4 个结构块组成，主要面板：01 核心概念 / CONCEPTS、02 流星雨年历 / SHOWER YEAR、03 操作要点 / OPERATING、04 下一批流星雨峰值 / NEXT PEAKS。

**01 核心概念 / CONCEPTS** · 4 条 · 术语 + 说明 · 原文照录
- 卡片（4 张）：流星散射 / MSK144 / 适用波段 / 突发余迹
- 注记：「四条按 core 源顺序：机制 → 模式 → 波段 → 余迹；右侧读法键只摘原文里的数字与词（数秒到数十秒 / 15 秒 / 50 与 144 MHz / 十几秒）。」

**02 流星雨年历 / SHOWER YEAR** · 主要流星雨 · 6 场 · 按峰值月份
- 注记：「六场按峰值月份落点，S1–S6 与下方条目对应；标尺只表示月份，不表示具体日期与 ZHR 高低。」
- 条目行（6 条）：象限仪座流星雨 / 天琴座流星雨 / 宝瓶座 η 流星雨 / 英仙座流星雨 等 6 项
- 注记：「源顺序即月份顺序（1 → 12 月）；「峰值时段」与「说明」逐字照录 core，S1–S6 与读法键只摘原文里的编码、ZHR 与短语。」

**03 操作要点 / OPERATING** · 4 条 · 原文照录
- 条目行（4 条）：最佳时段在流星雨峰值前后的清晨（当地 2–6 点），此时地球迎向流星群。 / 用 6m（50.260 MHz 等约定频点）配合 MSK144 序列化交换呼号与信号报告。 / 余迹短暂，交换要极简：呼号 + 网格 + 报告，一次 burst 完成。 / 配合路径中点上方约 95km（90–105km）的电离余迹区判断双方共同可见窗口 —— 灰线是 HF 天波的概念，不适用于流星散射。
- 注记：「四条按 core 源顺序；标签「时机 / 频点 / 交换 / 几何」只摘每条正文里的词，不新增步骤。末条已写明 95km 余迹区不适用灰线概念。」

**04 下一批流星雨峰值 / NEXT PEAKS** · 活动日历 · 站内跳转
- 正文：「全部流星雨的峰值日期、辐射点与 ZHR 见活动日历里的「流星雨时刻表」，按距离下次峰值的天数排列；正在活动的场次会标出来。」
- 注记：「本页只列 6 场主要流星雨；完整时刻表在活动日历，按距下次峰值的天数排序。」
- 正文：「打开活动日历 → /events活动日历」
- 注记：「出口是产品页现有的唯一操作（一个指向 /events 的站内链接）；本板把它呈现为 44px 高的跳转，不新增第二个入口。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_meteor_scatter`（[pg_meteor_scatter.js](../modern/s9/src/pages/pg_meteor_scatter.js)）；对应重设计文档 [`s9-meteor-scatter-page-redesign.md`](../modern/s9-meteor-scatter-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张表 + 三个等权文本块」改成一条从余迹剖面到全年年历的读法。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（单测断言 ≥3 概念 / ≥5 流星雨 / 要点非空）；不画空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/meteor-scatter` 条目为 `custom: true`，页面文件 [`press/pages/meteor-scatter.js`](press/pages/meteor-scatter.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
