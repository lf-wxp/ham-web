# PIXEL PRESS · 练习页面设计（`/practice`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/practice` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/practice.js`](press/pages/practice.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/practice` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/practice` |
| 注册表标题 | 练习 |
| 页头标题 | 练习 |
| 分组 / 签名 | 备考闭环 / `practice` |
| 现代风页面板 | `practice` |
| 数据来源 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/practice.js`](press/pages/practice.js) · [`../modern/s9/src/pages/practice.js`](../modern/s9/src/pages/practice.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / PRACTICE |
| 主张（h1） | 练习 |
| 副题 | — |
| 导语 / 边界说明 | — |
| 标签行 | — |
| 页头右栏仪器 | 读数（2 项）：题号 Q 24/40 / 剩余 28:36；S 表 / 仪表：本次正确率 S7（13 格，合格线 S9） · 「距合格线还差 2 格 · 平均 62%」；范围 / 筛选：BAND A（当前） / BAND B / BAND C / BAND 全部；注记：「切题库 / 随机顺序 / 只练多选都会重算题量与读数；示意样本，非业务读数。」 |

本页由 3 个结构块组成，主要面板：PRACTICE RIG / 仪器面板。

**无标题面板**
- 范围 / 筛选：BAND A（当前） / BAND B / BAND C / BAND 全部
- 屏幕读数：Q 24/040
- 正文：「28:36」

**并排面板（第 2 组）**

**无标题面板**
- 条目行（2 条）：CH.03 频率划分 / Q 24 / A 类 · 单选
- 正文：「关于在 14.200 MHz 附近进行业余无线电通信，下列说法正确的是？」
- 选择（4 项）：在指定的业余业务频段内工作，且不干扰其他业务 / 任意频率上均可发射，只要功率不超过 10 W / 仅需取得操作证书，无需遵守频率划分 / 只在应急通信时可以使用该频段

**无标题面板**
- 条目行（3 条）：上一题下一题 / 1234 / 提交答案

**PRACTICE RIG / 仪器面板** · 读数 · 单位
- 注记：「当前分类读数」
- 屏幕读数：FRQ 03
- 正文：「RX」
- 注记：「TUNE / 主调谐」
- 屏幕读数：14.200
- 注记：「MHz · 拖动 / 滚轮 / ←→ 步进」
- 正文：「1.83.57142128 14.200 MHz RX 接收中WARN 告警INFO 解析」
- 条目行（3 条）：S 表 / 正确率 / S1 / 2
- 条目行（10 条）：REG / FRQ / OPS / TRM 等 10 项
- 条目行（3 条）：1.8 MHz / 10 分类 / dB · S9 合格线 / 28 MHz
- 注记：「示意样本 · 非业务读数；计时与本次正确率见 /practice 数据契约」
- 操作：SCAN · 重新搜索

## 3. 与 S9 参考页的关系

- 参考页面板：`practice`（[practice.js](../modern/s9/src/pages/practice.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`01` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/practice` 条目为 `custom: true`，页面文件 [`press/pages/practice.js`](press/pages/practice.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
