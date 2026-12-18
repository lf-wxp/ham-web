# PIXEL PRESS · 天线匹配与馈线页面设计（`/feedline`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/feedline` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/feedline.js`](press/pages/feedline.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/feedline` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/feedline` |
| 注册表标题 | 天线匹配与馈线 |
| 页头标题 | 天线匹配与馈线 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_feedline`（key `antennas`） |
| 数据来源 | ham_web_core::feedline::{FEEDLINES, MATCHING, MISMATCH} · data/knowledge-i18n/{en,es}/feedline.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（feedline_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/feedline.js`](press/pages/feedline.js) · [`../modern/s9/src/pages/pg_feedline.js`](../modern/s9/src/pages/pg_feedline.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；馈线、概念与失配档逐字照录 core，中文经知识库词典翻译。分组、损耗条、链路位、读数分类与失配阶梯读数是呈现派生，原文整句仍在各条里。FEEDLINE_SPECS 的损耗插值与线内波长属于 /tools#feedline-loss，不在本页。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 7 条馈线（型号 / 特性阻抗 / 说明） / 7 条匹配器件与概念 / 5 档失配程度与后果 / 5 条 14MHz 参考损耗（原文摘录） / 自测 3 题（外壳） / 相关主题 4 条（外壳） | ham_web_core::feedline::{FEEDLINES, MATCHING, MISMATCH} · data/knowledge-i18n/{en,es}/feedline.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（feedline_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / FEEDLINE |
| 主张（h1） | 天线匹配与馈线 |
| 副题 | 同轴电缆 · 巴伦 · 天调 · 驻波比 |
| 导语 / 边界说明 | 只做静态速查：先按 50 Ω / 75 Ω / 平衡线选馈线，再把巴伦与天调放回链路，最后用驻波比、反射系数与回波损耗读失配。页尾「自测 3 题」与「相关主题 4 条」由路由外壳追加；/tools#feedline-loss 的损耗计算器不在本页。 7 馈线 · 7 概念 · 5 失配档 · 45 段原文 |
| 标签行 | STATIC · 编译期 / SIG · READ / 50 Ω / 75 Ω |
| 读法顺序 | 01 选馈线 → 02 放器件 → 03 读失配 |
| 页头右栏仪器 | 正文：「驻波表 / VSWR5 档」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「1.0完全匹配 2.0多数电台 >3需检查」；注记：「示意：横轴按反射系数展开；5 个点位取 03 失配阶梯，0% / >25% 为端点推得。」；正文：「1.0完全匹配 · 0% 1.5可接受 · 约 4% 2.0多数电台 · 约 11% 3.0可能降功率 · 约 25% >3需检查 · >25%」 |

本页由 4 个结构块组成，主要面板：01 馈线册 / FEEDLINE ATLAS、02 匹配与读数 / MATCHING、03 失配阶梯 / SWR LADDER。

**自由区块（无面板外壳）**
- 读数（4 项）：7 / 7 / 5 / 4

**01 馈线册 / FEEDLINE ATLAS** · 7 条 · 3 组 · 原文照录
- 正文：「50 Ω 同轴 COAX · 50 Ω 5 条 型号 / 阻抗14 MHz 参考损耗 · dB/100m」
- 条目行（5 条）：RG-58 / RG-8X / RG-213 / RG-174 等 5 项
- 正文：「75 Ω 同轴 COAX · 75 Ω 1 条 型号 / 阻抗速度因子 · VELOCITY FACTOR」
- 条目行（1 条）：75 Ω 同轴（RG-59 / RG-6）
- 正文：「平衡馈线 BALANCED 1 条 型号 / 阻抗损耗 / 速度因子」
- 条目行（1 条）：平行双线 / 梯形线
- 注记：「7 条按 core 源顺序，分 3 组：50Ω 同轴 5、75Ω 同轴 1、平衡馈线 1。损耗条只复述原文给出的 14MHz 数值（6 / 4 / 3 / 11 / 2 dB/100m），条长按 0–12 线性；75Ω 与梯形线原文未给 14MHz 损耗：75Ω 行显速度因子，…」

**02 匹配与读数 / MATCHING** · 7 条 · 2 器件 · 1 条件 · 4 读数 · 原文照录
- 正文：「01 发射机 50 Ω 02 天调 ATU 03 馈线 FEEDLINE 04 巴伦 BALUN 05 天线 ANTENNA」
- 注记：「天调把天线系统阻抗变换到发射机所需的 50Ω巴伦连接平衡天线与不平衡馈线，兼作阻抗变换」
- 注记：「示意：典型链路是 发射机 → 天调 → 馈线 → 巴伦 → 天线；实际安装顺序随设备而定，只用来标出 ATU 与巴伦的位置。」
- 注记：「DEVICE & CONDITION3 条 · 先看链路里的位置」
- 卡片（3 张）：巴伦 Balun / 天线调谐器 / 阻抗匹配
- 注记：「READINGS4 条 · 再读失配」
- 卡片（4 张）：驻波比 VSWR / 反射系数 / VSWR ↔ 回波损耗 / 回波损耗
- 注记：「前 3 条是链路里的器件与条件，后 4 条是读失配的四个量；分组只按原文语义，顺序仍按 core。链路位只标 ATU 与巴伦在典型链路中的位置，实际安装顺序随设备而定。四张读数卡里的公式与换算都逐字来自第 4–7 条。」

**03 失配阶梯 / SWR LADDER** · 5 档 · 1.0:1 → >3:1 · 原文照录
- 注记：「反射功率条长 · 0–30% 回波损耗原文 dB 值 失配损耗原文 dB 值」
- 注记：「三个口径并列，不是同一个量；回波损耗与失配损耗不要混读。」
- 条目行（5 条）：1.0:1 / 1.5:1 / 2.0:1 / 3.0:1 等 5 项
- 注记：「5 档按 core 源顺序；反射 / 回波损耗 / 失配损耗的数字逐字照录；1.0 档的 0% / 0 dB 与 >3 档的 >25% / <6.0 / >1.25 由「完全匹配」与相邻档位推得，原文未直接给值。状态词「完全匹配 / 可接受 / 多数电台 / 可能降功率 / 需…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_feedline`（[pg_feedline.js](../modern/s9/src/pages/pg_feedline.js)）；对应重设计文档 [`s9-feedline-page-redesign.md`](../modern/s9-feedline-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张表 + 两段两列清单」改成一座匹配链路台（MATCHING LINE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（feedline_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/feedline` 条目为 `custom: true`，页面文件 [`press/pages/feedline.js`](press/pages/feedline.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
