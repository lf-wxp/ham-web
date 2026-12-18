# PIXEL PRESS · Maidenhead 网格定位页面设计（`/grid`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/grid` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/grid.js`](press/pages/grid.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/grid` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/grid` |
| 注册表标题 | 网格定位 |
| 页头标题 | Maidenhead 网格定位 |
| 分组 / 签名 | 传播与设备 / `map` |
| 现代风页面板 | `pg_grid`（key `operating`） |
| 数据来源 | ham_web_core::grid_system::{GRID_LEVELS（4 条：位数 / 示例 / 精度）, GRID_NOTES（3 条）} · data/knowledge-i18n/{en,es}/grid_system.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（grid_system_populated 断言：GRID_LEVELS ≥ 3 / GRID_NOTES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/grid.js`](press/pages/grid.js) · [`../modern/s9/src/pages/pg_grid.js`](../modern/s9/src/pages/pg_grid.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；4 个层级与 3 条说明逐字照录 core，中文经知识库词典翻译（15 组键）。字位板、10×10 / 24×24 缩放格、层级编号、pips 与摘词是呈现派生，原文整句仍在各条里；8 位原文无示例、无细分规则、无数值精度，板上不补。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 个网格层级（位数 / 名称示例 / 精度与用途） / 3 条说明要点 / 字位板与层级托架（呈现派生） / 10×10 / 24×24 缩放格与 pips（呈现派生） / 8 位缺口（无示例 / 无细分 / 无数值精度 · 不补） / 自测 3 题（外壳 · 可为空） / 相关主题 4 条（外壳） | ham_web_core::grid_system::{GRID_LEVELS（4 条：位数 / 示例 / 精度）, GRID_NOTES（3 条）} · data/knowledge-i18n/{en,es}/grid_system.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（grid_system_populated 断言：GRID_LEVELS ≥ 3 / GRID_NOTES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / MAIDENHEAD GRID |
| 主张（h1） | Maidenhead 网格定位 |
| 副题 | 网格层级 · 精度 · 应用 |
| 导语 / 边界说明 | 只做层级与精度速查：2 / 4 / 6 / 8 位各覆盖多大、用在哪。已通联分布与网格查询见 网格地图，两点距离与初始方位见 距离 / 方位；页尾自测与相关主题由路由外壳追加。 索引只是同一组 4 条的紧凑视图；不筛选、不跳转。 4 级 · 3 条说明 |
| 标签行 | STATIC · 编译期 / SIG · MAP |
| 页头右栏仪器 | 正文：「层级索引 / LEVEL INDEX 2 → 8 位」；条目行（4 条）：2 / 4 / 6 / 8；注记：「索引只是同一组 4 条的紧凑视图；不筛选、不跳转。」 |

本页由 3 个结构块组成，主要面板：01 字位拆解 / CHARACTERS、02 精度阶梯 / PRECISION LADDER、03 三条读法 / NOTES。

**01 字位拆解 / CHARACTERS** · OM89EW · 6 位示例 + 2 位扩展
- 正文：「GRID STRING / 字位序 LON · LAT · LON · LAT · LON · LAT LON O LAT M 字段FIELD 20° × 10° LON 8 LAT 9 网格SQUARE 2° × 1° 交换标准 LON E LAT W 子网格SUBSQUAR…」
- 条目行（3 条）：1 · 3 · 5 / 2 · 4 · 6 / 4 位
- 注记：「6 位示例逐字来自 core 的「子网格（Subsquare），如 OM89EW」；8 位只写「扩展精度」，原文没有示例，也没有细分规则，板上不补。」

**02 精度阶梯 / PRECISION LADDER** · 4 级 · 3 级有数值 · 1 级原文未给数值
- 正文：「缩放 / ZOOM 相对上一级」
- 条目行（4 条）：FIELD / SQUARE / SUBSQUARE / EXTENDED
- 注记：「10×10 与 24×24 只表示上一级被细分的格数，不是地图，也不按面积等比。」
- 条目行（4 条）：2 / 4 / 6 / 8
- 注记：「精度整句逐字照录 core；10×10 / 24×24 由「经度 20° × 纬度 10°」「经度 2° × 纬度 1°」「经度 5′ × 纬度 2.5′」三条原文换算，只做缩放示意。8 位原文没有数值精度，不折算成公里。」

**03 三条读法 / NOTES** · 3 条 · 逐字照录
- 注记：「01 LON → LAT」
- 注记：「O经度 20° M纬度 10°」
- 注记：「网格由经纬度编码而成，第一个字母按经度 20° 分，第二个字母按纬度 10° 分。」
- 注记：「02 4 位 / STANDARD」
- 注记：「4位 OM89」
- 注记：「通联中通常交换 4 位网格（如 OM89），用于距离与方向计算。」
- 注记：「03 CROSS / TOOLS」
- 注记：「↔ /grid-map /tools」
- 注记：「本工具支持经纬度 ↔ 网格互转，见「小工具 · Maidenhead 网格定位」。」
- 标签：网格地图 / 距离 / 方位
- 注记：「第 3 条原文提到的「小工具 · Maidenhead 网格定位」；板内入口按现有路由指向 /grid-map 与 /tools。落地时是否改写原文，由产品文案决策。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_grid`（[pg_grid.js](../modern/s9/src/pages/pg_grid.js)）；对应重设计文档 [`s9-grid-page-redesign.md`](../modern/s9-grid-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「4 行宽表 + 3 条项目符号」改成一把网格定位尺（GRID LOCATOR RULER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（grid_system_populated 断言：GRID_LEVELS ≥ 3 / GRID_NOTES 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/grid` 条目为 `custom: true`，页面文件 [`press/pages/grid.js`](press/pages/grid.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
