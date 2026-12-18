# PIXEL PRESS · 呼号前缀页面设计（`/prefixes`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/prefixes` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/prefixes.js`](press/pages/prefixes.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/prefixes` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/prefixes` |
| 注册表标题 | 呼号前缀 |
| 页头标题 | 呼号前缀 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_prefixes`（key `reference`） |
| 数据来源 | crates/core 速查表 · data/glossary/*.json · radio-law 常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/prefixes.js`](press/pages/prefixes.js) · [`../modern/s9/src/pages/pg_prefixes.js`](../modern/s9/src/pages/pg_prefixes.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 速查表 · data/glossary/*.json · radio-law 常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / PREFIXES |
| 主张（h1） | 呼号前缀 |
| 副题 | ITU 前缀分配 · 中国分区小测 |
| 导语 / 边界说明 | 呼号结构图解、台站类别与斜杠后缀已归到 呼号知识 6 大洲 · 83 条前缀 · 10 个分区号 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |

本页由 3 个结构块组成，主要面板：前缀登记册 / PREFIX REGISTER、分区测验 / ZONE DRILL。

**无标题面板**
- 正文：「大洲 / REGIONS」
- 条目行（6 条）：01 亚洲 / 02 欧洲 / 03 美洲 / 04 非洲 等 6 项
- 正文：「分区测验」

**前缀登记册 / PREFIX REGISTER** · 6 大洲 · 83 条 · ITU 分配
- 小标题：亚洲
- 正文：「12 条」
- 对照 / 词条（12 条）：B / BV / VR2 / XX9 等 12 项
- 小标题：欧洲
- 正文：「34 条」
- 对照 / 词条（34 条）：G / M / F / DA–DR / DL / I 等 34 项
- 小标题：美洲
- 正文：「19 条」
- 对照 / 词条（19 条）：K / N / W / VE / XE / TG 等 19 项
- 小标题：非洲
- 正文：「9 条」
- 对照 / 词条（9 条）：ZS / 3V / 7X / CN 等 9 项
- 小标题：大洋洲
- 正文：「4 条」
- 对照 / 词条（4 条）：VK / ZL / 3D2 / KH6
- 小标题：中东
- 正文：「5 条」
- 对照 / 词条（5 条）：4X / 4Z / EK / 4L / HZ 等 5 项

**分区测验 / ZONE DRILL** · 10 个分区号 · 随机抽题
- 正文：「分区号 / ZONE 05区 这个分区号对应的地区是？ 正确 0 错误 0」
- 操作：A湖南 · 广东 · 广西 · 海南 / B浙江 · 江西 · 福建 / C天津 · 河北 · 内蒙古 · 山西 / D黑龙江 · 吉林 · 辽宁
- 正文：「— 下一题」
- 注记：「4 选 1 · 未答可跳过 · 本轮只在内存，刷新清零。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_prefixes`（[pg_prefixes.js](../modern/s9/src/pages/pg_prefixes.js)）；对应重设计文档 [`s9-prefixes-page-redesign.md`](../modern/s9-prefixes-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张 416px 的测验卡 + 六张各自成卡的前缀表」改成一座前缀登记册（PREFIX REGISTER）+ 分区测验（ZONE DRILL）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/prefixes` 条目为 `custom: true`，页面文件 [`press/pages/prefixes.js`](press/pages/prefixes.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
