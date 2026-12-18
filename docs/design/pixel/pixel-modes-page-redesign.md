# PIXEL PRESS · 数字模式 / MODES 页面设计（`/modes`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/modes` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/modes.js`](press/pages/modes.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/modes` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/modes` |
| 注册表标题 | 数字模式 |
| 页头标题 | 数字模式 / MODES |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `knowledge` |
| 数据来源 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/modes.js`](press/pages/modes.js) · [`../modern/s9/src/pages/knowledge.js`](../modern/s9/src/pages/knowledge.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 知识与速查 / INDEX |
| 主张（h1） | 数字模式 / MODES |
| 副题 | 业余无线电数字语音与数据模式速查 · 共 19 行 · 按用途分组 |
| 导语 / 边界说明 | — |
| 标签行 | SIG · READ |

本页由 3 个结构块组成，主要面板：模式对比 / MODE TABLE、怎么选 / CHOOSE、数据来源。

**自由区块（无面板外壳）**
- 范围 / 筛选：全部（当前） / 数字语音 / 数据 / 图像 / 邮件 / ARQ

**模式对比 / MODE TABLE** · 19 行 · 带宽单位见列头
- 表格（4 列 × 19 行）：表头 模式 / 标识 / 类型 / 占用带宽；样例行 D-STAR / D-STAR / 数字语音 / 数据 / 6.25 kHz / 数字对讲 / DMR / 数字语音 / 数据 / 12.5 kHz（TDMA 两路）

**并排面板（第 3 组）**

**怎么选 / CHOOSE** · 先看带宽与信噪比
- 条目行（3 条）：话音优先看兼容性：D-STAR / DMR / YSF 需要中继或热点，FreeDV / M17 可本地直通。 / 弱信号数据优先看带宽：FT8 / FT4 / WSPR 占用几十 Hz，适合低信噪比；RTTY / PSK31 适合键盘通联。 / 邮件与文件走 ARQ：PACTOR / ARDOP / VARA，需要对应的 modem 或声卡软件。

**数据来源** · STATIC
- 注记：「条目来自 core::modes::DIGITAL_MODES；用途分组来自 DIGITAL_USAGE。」
- 正文：「静态数据离线可用」

## 3. 与 S9 参考页的关系

- 参考页面板：`knowledge`（[knowledge.js](../modern/s9/src/pages/knowledge.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/modes` 条目为 `custom: true`，页面文件 [`press/pages/modes.js`](press/pages/modes.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
