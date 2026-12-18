# PIXEL PRESS · 天线农场规划页面设计（`/antenna-farm`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/antenna-farm` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/antenna-farm.js`](press/pages/antenna-farm.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/antenna-farm` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/antenna-farm` |
| 注册表标题 | 天线农场 |
| 页头标题 | 天线农场规划 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_antenna_farm`（key `antennas`） |
| 数据来源 | crates/core 天线常量 · antenna_design / antenna_pattern 本地计算 |
| 可得状态 | 编译期静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/antenna-farm.js`](press/pages/antenna-farm.js) · [`../modern/s9/src/pages/pg_antenna_farm.js`](../modern/s9/src/pages/pg_antenna_farm.js) 的像素风重排 |

> 口径：条目数只能取真实集合长度；词典只是译文层，不产生新数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 知识条目 / 对照表 / 相关专题 / 底部题库自测 | crates/core 天线常量 · antenna_design / antenna_pattern 本地计算 | 编译期静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / SITE PLAN |
| 主张（h1） | 天线农场规划 |
| 副题 | 多天线台站的布局 · 隔离 · 馈线管理 |
| 导语 / 边界说明 | 一张台站总平面先把 6 条规划要素放回同一块场地：边界与邻居、四类天线、间距、高度分层、馈线汇线与旋转 / 切换；再用 4 条实践要点补上正交布置、滤波隔离、读数台账与防雷接地。6 条与 4 条原文逐字照录，页尾自测与相关主题由路由外壳追加。 SCOPE只读规划速查 · 不含场地测量、风载 / 载荷校核、天线选型计算与施工许可；总图示意不按比例，也不给间距与高度的数值。 6 条规划要素 · 3 段 · 4 条实践要点 · 页尾 3 题… |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / NO CALC · 只读 |
| 读法顺序 | 01 看总图 → 02 对要素 → 03 记要点 |
| 页头右栏仪器 | 正文：「台站总图 / SITE PLAN示意 · 非比例」；像素化 SVG 图形：「台站总平面示意：虚线方框是场地边界，左上角外是邻居房屋与电力线；场内右侧一座塔，从上到下依次是八木、垂直天线与东西向 HF 偶极，左侧另有一副南北向偶极，两副偶极之间标出间距；各天线馈线沿塔集中走线到左下角地网；塔顶是旋转器、塔基是切换器。A1 到 A6 与下方规划要素一一对应…」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「A1场地评估A2天线清单A3间距与隔离A4高度分层A5馈线走向A6旋转器与切换」；注记：「A1–A6 对应下方六条规划要素；天线高度、间距与场地尺寸都不按真实比例。」 |

本页由 3 个结构块组成，主要面板：01 规划要素 / SITE LEDGER、02 实践要点 / FIELD NOTES。

**自由区块（无面板外壳）**
- 读数（4 项）：规划要素 条 / 规划顺序 段 / 实践要点 条 / 页尾两块 项

**01 规划要素 / SITE LEDGER** · 6 条 · 3 段 · 原文照录
- 正文：「六条要素按 core 原顺序切成三段，每段两条：先量场地、再列天线清单，然后排间距与高度，最后决定馈线怎么走、天线怎么切。F1–F6 与总图的 A1–A6 一一对应；分组只影响排列，不改写原文。」
- 正文：「01 场地与清单 SURVEY & LIST 先量场地，再列清单」
- 条目行（2 条）：F1 / F2
- 正文：「02 落位与隔离 PLACE & ISOLATE 间距与高度决定互耦」
- 条目行（2 条）：F3 / F4
- 正文：「03 布线与切换 ROUTE & SWITCH 馈线怎么走、天线怎么切」
- 条目行（2 条）：F5 / F6
- 注记：「6 条来自 ham_web_core::antenna_farm::FARM_FACTORS（术语 + 说明，共 12 段）；antenna_farm_data_populated 断言至少 5 条且要点非空。F1–F6、A1–A6、三段名与英文小标都是呈现派生，原文整句仍在每…」

**02 实践要点 / FIELD NOTES** · 4 条 · 原文照录 · 与要素互为索引
- 正文：「四条要点各补一类规划要素没覆盖的动作：正交布置减少互耦、带通滤波器隔离多机、记录谐振点与驻波比、塔与天线统一接地。每条右下只标「对应要素」编号，方便回到 01 与总图。」
- 条目行（4 条）：偶极相互垂直 / 多部电台同时工作 / 记录每根天线的读数 / 防雷与统一地网
- 注记：「4 条来自 ham_web_core::antenna_farm::FARM_TIPS。T1–T4、标题与四个小图只服务扫读：小图不写频率、间距、驻波比或接地电阻，也不表示施工顺序。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_antenna_farm`（[pg_antenna_farm.js](../modern/s9/src/pages/pg_antenna_farm.js)）；对应重设计文档 [`s9-antenna-farm-page-redesign.md`](../modern/s9-antenna-farm-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「标题 + 两列定义网格 + 四条项目符号」改成一座台站总平面（THE SITE PLAN）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/antenna-farm` 条目为 `custom: true`，页面文件 [`press/pages/antenna-farm.js`](press/pages/antenna-farm.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
