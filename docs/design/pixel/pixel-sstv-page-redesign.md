# PIXEL PRESS · SSTV 慢扫描电视页面设计（`/sstv`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/sstv` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/sstv.js`](press/pages/sstv.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/sstv` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/sstv` |
| 注册表标题 | SSTV 慢扫描电视 |
| 页头标题 | SSTV 慢扫描电视 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_sstv`（key `modes`） |
| 数据来源 | ham_web_core::sstv::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（sstv_data_populated 断言 ≥5 模式 / ≥4 频率 / 概念与要点非空）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/sstv.js`](press/pages/sstv.js) · [`../modern/s9/src/pages/pg_sstv.js`](../modern/s9/src/pages/pg_sstv.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、模式、频率与要点逐字照录 core。时间尺、族标签、概念图示、波段徽标、侧带 chip、操作域与关键词 chip 是呈现派生，原文整句仍在各条里。core 另有 SSTV_TONES，页面未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条核心概念（术语 + 说明） / 8 条模式（名称 / 分辨率与时长 / 说明） / 5 个常用频率（波段 / 频率与边带） / 4 条操作要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::sstv::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（sstv_data_populated 断言 ≥5 模式 / ≥4 频率 / 概念与要点非空）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / IMAGE |
| 主张（h1） | SSTV 慢扫描电视 |
| 副题 | 话音带宽内传输静止图像 · 模式 · 频率 |
| 导语 / 边界说明 | 只做 SSTV 的概念、模式与频率速查：4 个扫描概念、8 种模式的分辨率 / 时长 / 说明、5 个呼叫频率、4 条操作要点；不展开解码器、软件配置或卫星过境预报。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。 屏内为示意：一帧静止图像被逐行扫出，不代表真实接收画面、分辨率或帧结构。 4 概念 · 8 模式 · 5 频率 · 4 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「接收屏 / RX FRAME逐行显影 · 示意」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「屏内为示意：一帧静止图像被逐行扫出，不代表真实接收画面、分辨率或帧结构。」 |

本页由 3 个结构块组成，主要面板：扫描解剖 / SCAN ANATOMY、模式尺 / MODE RULER、波段梯 / BAND STACK、接收条 / RX NOTES。

**扫描解剖 / SCAN ANATOMY** · 4 概念 · 术语与说明逐字照录
- 卡片（4 张）：SSTV / 频率调制 / 同步脉冲 / VIS 码
- 注记：「四张卡按 core 顺序排列，编号只是索引；概念标签（整帧 / 像素 / 每行 / 模式）取自各自说明，图示只表达概念形态，不表示真实频率、比特值或帧结构。」

**模式尺 / MODE RULER** · 8 模式 · 3 字段 · 0–270 秒
- 正文：「一帧时长 / FRAME TIME 线性轴 · 0–270 秒」
- 卡片（8 张）：Robot 36 / Robot 72 / Martin 1 / Martin 2 等 8 项
- 注记：「时间尺按秒线性排布，条长是「约 N 秒」的比例呈现，不是扫描波形；分辨率与时长逐字取自读数列，说明整句照录。行序即 core 顺序（按族排列），不是按时长排序。」

**并排面板（第 3 组）**

**波段梯 / BAND STACK** · 5 个波段 · 3.845 → 28.680 MHz
- 条目行（5 条）：80m 3.845 MHz（LSB） LSB / 40m 7.171 MHz（LSB） LSB / 20m 14.230 MHz（USB） USB / 15m 21.340 MHz（USB） USB 等 5 项
- 注记：「频率与括号里的边带逐字照录 core；桌面右侧 chip 只是同一段文字的扫读重复（窄屏隐藏，括号已含边带），不新增频点。波段徽标取自第一列；行序即 core 顺序，不是频谱实测；不新增频道间隔。」

**接收条 / RX NOTES** · 4 条 · 4 个操作域
- 卡片（4 张）：接收只需普通 SSB 接收机 + 电脑/手机声卡，配合 MMSSTV、QSSTV 或手机 SSTV 应用。 / 把电台音频接到电脑麦克风或线路输入即可解码，无需特殊接口。 / 国际空间站不定期开展 SSTV 活动，用 145.800MHz FM 接收（437.800MHz 是其跨段 FM 中继下行，非 SSTV）。 / 发射前确认频率未被占用，图像内容遵守业余无线电礼仪。
- 注记：「操作域标签与关键词 chip 取自条文原文，仅用于扫读；四条条文逐字照录 core。接收条不是待办，不保存勾选状态。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_sstv`（[pg_sstv.js](../modern/s9/src/pages/pg_sstv.js)）；对应重设计文档 [`s9-sstv-page-redesign.md`](../modern/s9-sstv-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张 4 项概念卡 + 一张 5 项频率网格 + 一张 8 行模式表 + 一张 4 条 bullet」改成一座显影台（SCAN BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（sstv_data_populated 断言 ≥5 模式 / ≥4 频率 / 概念与要点非空）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/sstv` 条目为 `custom: true`，页面文件 [`press/pages/sstv.js`](press/pages/sstv.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
