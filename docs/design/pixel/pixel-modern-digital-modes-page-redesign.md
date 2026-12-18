# PIXEL PRESS · 现代数字模式页面设计（`/modern-digital-modes`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/modern-digital-modes` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/modern-digital-modes.js`](press/pages/modern-digital-modes.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/modern-digital-modes` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/modern-digital-modes` |
| 注册表标题 | 现代数字模式 |
| 页头标题 | 现代数字模式 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_modern_digital_modes`（key `modes`） |
| 数据来源 | ham_web_core::modern_digital_modes::{MODERN_DIGITAL_CONCEPTS, MODERN_DIGITAL_TABLE, MODERN_DIGITAL_TIPS} |
| 可得状态 | 编译期静态数据 · 本地可得；本路由未登记外壳块 |
| 空态策略 | 常量恒非空（5 模式 / 7 概念 / 5 条要点）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/modern-digital-modes.js`](press/pages/modern-digital-modes.js) · [`../modern/s9/src/pages/pg_modern_digital_modes.js`](../modern/s9/src/pages/pg_modern_digital_modes.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；模式字段、概念原文与要点逐字照录 core。用途分路、开源 / 闭源徽标、带宽条与底座关系是呈现派生，原文整句仍在模式卡里。本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED 中，页尾不追加外壳块。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条现代数字模式（模式 / 类型与带宽 / 开源与用途） / 7 个核心概念（5 模式 + Codec2 + ARQ） / 5 条要点 / 页尾自测 / 相关主题：未登记，不出现 | ham_web_core::modern_digital_modes::{MODERN_DIGITAL_CONCEPTS, MODERN_DIGITAL_TABLE, MODERN_DIGITAL_TIPS} | 编译期静态数据 · 本地可得；本路由未登记外壳块 |
| 空态策略 | 常量恒非空（5 模式 / 7 概念 / 5 条要点）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / MODERN DIGITAL |
| 主张（h1） | 现代数字模式 |
| 副题 | JS8Call / FreeDV / VARA / ARDOP / M17 |
| 导语 / 边界说明 | 只做五种现代数字模式的概念、类型与带宽、开源与用途、要点速查；不展开具体软件安装、通联流程或 Winlink 配置。页尾没有「自测 3 题」与「相关主题」：本路由未登记这两个外壳块。 5 模式 · 7 概念 · 5 条要点 2 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 条目行（5 条）：用途分流 / ROUTES5 模式 / 数据 / 邮件 / 数字语音 / 共用底座 等 5 项 |

本页由 3 个结构块组成，主要面板：模式台 / MODE BAYS、共用底座 / FOUNDATIONS、要点 / KEY POINTS。

**模式台 / MODE BAYS** · 5 模式 · 2 路 · 同一把对数尺
- 正文：「带宽 / BANDWIDTH 对数轴 · 50Hz–20kHz」
- 卡片（4 张）：数据 / 邮件 / JS8Call / VARA / ARDOP
- 卡片（3 张）：数字语音 / FreeDV / M17
- 注记：「模式卡把旧页的「核心概念」与「模式对比」合成一处：概念原文在左栏，类型与带宽在读数行，开源与用途在右栏；5 条模式与 5 行对比的字符串一一对应，整句照录，不删不并句。带宽条按字符串派生：单值画刻度、双档画两个刻度；右侧读数与原文逐字一致，冲突时以读数为准。」

**共用底座 / FOUNDATIONS** · 2 概念 · 4 模式共用
- 小标题：Codec2 声码器
- 正文：「开源 声码器 开源的低比特率语音声码器，把话音压到几百到几千比特每秒；FreeDV 与 M17 共用，是两者「开源数字语音」的技术基座。」
- 注记：「供给 FreeDVM17」
- 小标题：ARQ
- 正文：「机制 协议 自动重传请求：接收方校验发现错误就要求重发，直到完整收到。邮件、文件这类「一个比特都不能错」的传输靠它保证完整。」
- 注记：「供给 VARAARDOP」
- 注记：「底座关系取自概念原文：FreeDV / M17 共用 Codec2，VARA / ARDOP 依赖 ARQ；JS8Call 基于 FT8 信号结构（见 01 概念原文），不属于这两条底座，因此底座面板只连 4 个模式。」

**要点 / KEY POINTS** · 5 条 · 原文顺序
- 卡片（5 张）：它们不互通：同为数字语音的 FreeDV 与 M17、同为邮件的 VARA 与 ARDOP，都只能和同模式的台站通信。 / 开源与闭源的差别：FreeDV / M17 / ARDOP / JS8Call 开源、可审计；VARA 闭源但免费、目前只有 Windows。 / 应急通信两条线：JS8Call 弱信号组网聊天，Winlink（VARA / ARDOP）收发邮件。 / 数字语音按频段选：HF 用 FreeDV，VHF/UHF 用 M17（或各厂家的 DMR / C4FM）。 等 5 项
- 注记：「标签（互通 / 许可 / 应急 / 频段 / 对端）是呈现派生；5 条正文逐字照录 core，顺序不变。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_modern_digital_modes`（[pg_modern_digital_modes.js](../modern/s9/src/pages/pg_modern_digital_modes.js)）；对应重设计文档 [`s9-modern-digital-modes-page-redesign.md`](../modern/s9-modern-digital-modes-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「7 条概念 + 5 行三列表 + 5 条 bullet」改成一座数字链路台（DIGITAL LINK BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（5 模式 / 7 概念 / 5 条要点）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/modern-digital-modes` 条目为 `custom: true`，页面文件 [`press/pages/modern-digital-modes.js`](press/pages/modern-digital-modes.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
