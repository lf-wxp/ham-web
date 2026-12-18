# PIXEL PRESS · APRS 自动位置报告系统页面设计（`/aprs`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/aprs` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/aprs.js`](press/pages/aprs.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/aprs` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/aprs` |
| 注册表标题 | APRS 自动位置报告 |
| 页头标题 | APRS 自动位置报告系统 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_aprs`（key `modes`） |
| 数据来源 | ham_web_core::aprs::{APRS_CONCEPTS, APRS_FREQS, APRS_USES} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（aprs_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/aprs.js`](press/pages/aprs.js) · [`../modern/s9/src/pages/pg_aprs.js`](../modern/s9/src/pages/pg_aprs.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、频率与用途逐字照录 core。报告链重排、144.640 MHz 同频分组、频率尺与用法国标是呈现派生，原文整句仍在各卡与各行里；core 另有 APRS_SSIDS / APRS_PROTOCOL，本页不渲染，不属于本页数据契约。页尾自测 / 相关主题由路由外壳追加。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条核心概念（名称 + 说明） / 5 个区域频率（频率 + 用途，144.640 MHz 中 / 日共用） / 4 条主要用途（名称 + 说明） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::aprs::{APRS_CONCEPTS, APRS_FREQS, APRS_USES} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（aprs_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / APRS |
| 主张（h1） | APRS 自动位置报告系统 |
| 副题 | 定位追踪 · 气象站 · 短消息 |
| 导语 / 边界说明 | 只做 APRS 的系统概念、常用频率与主要用途：5 条概念（APRS / 定位 / IGate / 数字中继 / 信标）、5 个区域 / 4 个频点、4 种用法；不展开报文编码、SSID 规划、路径设置或设备配置。页尾「自测 3 题」与「相关主题」由路由外壳追加。 5 概念 · 5 区域 / 4 频率 · 4 用途 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「台站链 / STATION CHAIN05」；条目行（5 条）：定位 / 信标 / 数字中继 / IGate 等 5 项；注记：「链路按原文拼接，只示意流向；不是每个分组都必经全部节点。」 |

本页由 3 个结构块组成，主要面板：报告链 / CORE CONCEPTS、频率台 / COMMON FREQUENCIES、用法台 / MAIN USES。

**报告链 / CORE CONCEPTS** · 核心概念 · 5 条 · APRS 作导语
- 小标题：APRS
- 正文（导语）：「系统 AUTOMATIC PACKET REPORTING SYSTEM Automatic Packet Reporting System，用分组无线电自动广播位置、气象、短消息等信息。」
- 卡片（4 张）：定位 / 信标 / 数字中继 / IGate
- 注记：「报告链把五条概念按「系统 → 采集 → 发射 → 转发 → 汇入」重排；APRS 作面板导语，其余四条各出现一次。箭头只表示信息流向，不代表每个分组都必须经过数字中继与 IGate；原文整句仍是唯一事实。」

**频率台 / COMMON FREQUENCIES** · 常用频率 · 5 区域 / 4 个频率值
- 图示 / 图形：「频率尺：144.390 MHz 北美与 ITU 二区；144.640 MHz 中国与日本，日本标注 9600 bps；144.800 MHz 欧洲与 ITU 一区；145.175 MHz 澳大利亚。按 144.300 至 145.200 MHz 等比放置，只示意位置。」
- 卡片（4 张）：北美 / ITU 二区 APRS 标准频率（VHF）。 / 中国 APRS 常用频率。 / 欧洲 / ITU 一区 APRS 标准频率（VHF）。 / 澳大利亚 APRS 频率。
- 注记：「频率、区域与用途逐字照录 core；同频分组、区域名与频率尺位置是呈现派生。144.640 MHz 在 core 出现两次（中国 / 日本），本设计合成一个频点、两个区域，文案不改写；频率尺按 144.300–145.200 MHz 等比，只示意位置。」

**用法台 / MAIN USES** · 主要应用 · 4 条 · 原文顺序
- 条目行（4 条）：位置追踪 / 气象站 / 短消息 / 应急定位
- 注记：「四个图标只表示用法形态（轨迹 / 气象 / 文本 / 应急），不是 APRS 报文格式、符号码或设备界面；4 条说明逐字照录 core，顺序不变。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_aprs`（[pg_aprs.js](../modern/s9/src/pages/pg_aprs.js)）；对应重设计文档 [`s9-aprs-page-redesign.md`](../modern/s9-aprs-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三张同构的双列列表卡」改成一条台站报告链（STATION CHAIN）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（aprs_data_populated 断言三组均非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/aprs` 条目为 `custom: true`，页面文件 [`press/pages/aprs.js`](press/pages/aprs.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
