# PIXEL PRESS · 中继台建设与维护页面设计（`/repeater-build`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/repeater-build` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/repeater-build.js`](press/pages/repeater-build.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/repeater-build` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/repeater-build` |
| 注册表标题 | 中继台建设 |
| 页头标题 | 中继台建设与维护 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_repeater_build`（key `operating`） |
| 数据来源 | ham_web_core::repeater_build::{REPEATER_BUILD（5 条 × 2）, REPEATER_MAINT（4 条）} · data/knowledge-i18n/{en,es}/repeater_build.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（repeater_build_data_populated 断言：建设 ≥ 5 / 维护非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/repeater-build.js`](press/pages/repeater-build.js) · [`../modern/s9/src/pages/pg_repeater_build.js`](../modern/s9/src/pages/pg_repeater_build.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；5 条建设要素与 4 条维护要点逐字照录 core，中文经知识库词典翻译（14 个译键）。剖面、B1–B5、台站 / 射频 / 供电 / 频差分组、摘词、维护小图与铭牌读数是呈现派生，原文整句仍在各条里；80 dB 与 ±5 MHz 只是原文的门槛与示例，不是本台实测。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 个建设要素（术语 + 说明） / 4 条维护要点 / 台站剖面与 B1–B5（呈现派生） / 分组与摘词（呈现派生） / 铭牌两枚原文数值（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::repeater_build::{REPEATER_BUILD（5 条 × 2）, REPEATER_MAINT（4 条）} · data/knowledge-i18n/{en,es}/repeater_build.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（repeater_build_data_populated 断言：建设 ≥ 5 / 维护非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / REPEATER SITE |
| 主张（h1） | 中继台建设与维护 |
| 副题 | 选址 · 双工器 · 覆盖 · 维护 |
| 导语 / 边界说明 | 本页只收选址、双工器、天线、电源与频率的原文要点，以及四条维护纪律；中继查询归中继台与网关，天线施工归天线架设，防雷归接地与防雷。 5 个建设要素 · 4 条维护要点 · 3 条相关主题 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 页头右栏仪器 | 正文：「STATION PLATESIG · READ 中继台REPEATER SITE」；条目行（2 条）：≥ 80 dB / ±5 MHz；注记：「5 建设要素 4 维护要点」；注记：「两个数值摘自原文：「通常 ≥ 80dB」「如 ±5MHz」；不是本台实测。」 |

本页由 2 个结构块组成，主要面板：01 台站剖面与五要素 / SITE SECTION、02 维护四则 / MAINTENANCE。

**01 台站剖面与五要素 / SITE SECTION** · 5 项 · B1–B5 · 原文照录
- 正文：「五项按 core 源顺序排列：选址、双工器、天线、电源、频率。左侧剖面只画示意位置，右侧每行保留原文整句；编号 B1–B5 只用于对照，不表示施工顺序。」
- 正文：「台站剖面 / SECTION示意 · 非比例」
- 像素化 SVG 图形：「台站剖面示意：左侧高处为选址，右侧桅杆顶部是天线，外围弧线表示覆盖；下方机柜上层是双工器，分出发与收两路，中间标注隔离度通常 ≥ 80 dB；下层是电源，标注 UPS + 电池；左上角是频差尺，输入与输出之间是频差，示例 ±5 MHz。示意不按真实比例，不是接线图或施工图。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「B1选址B2双工器B3天线B4电源B5频率」
- 注记：「剖面只画五要素的示意位置，不表示施工顺序、真实比例或接线。」
- 正文：「B1 选址 SITE · 台站 选高处以扩大覆盖，兼顾电源、天线与馈线条件。 高处扩大覆盖电源 / 天线 / 馈线 B2 双工器 DUPLEXER · 射频 收发共用天线，需足够收发隔离度（通常 ≥ 80dB）。 收发共用天线收发隔离度通常 ≥ 80dB B3 天线 ANTEN…」
- 注记：「剖面、B1–B5、英文标签与「台站 / 射频 / 供电 / 频差」分组只服务扫读：位置不按真实比例，不是接线图或施工图；摘词只从原文取词，原文整句仍是唯一事实。」

**02 维护四则 / MAINTENANCE** · 4 条 · 检测 / 记录 / 防雷 / 合规
- 正文：「四条并列。原文只在 M1 写「定期」、在 M3 写「雷雨季节前」，M2 / M4 没有周期词 —— 不补排期、不补检查表状态。」
- 卡片（4 张）：定期检测输出功率、驻波比与接收灵敏度。 / 记录通联日志与故障，便于追溯与排障。 / 做好防雷接地，雷雨季节前重点检查。 / 遵守频率协调与执照要求，避免干扰其他台站。
- 注记：「四条按 core 源顺序；卡片标签（检测 / 记录 / 防雷 / 合规）、对象摘词与小图只从原文取词，不表示优先级、执行顺序、周期或负责人。本页没有勾选、打卡、提醒或记录功能。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_repeater_build`（[pg_repeater_build.js](../modern/s9/src/pages/pg_repeater_build.js)）；对应重设计文档 [`s9-repeater-build-page-redesign.md`](../modern/s9-repeater-build-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「两张同构的定义 / 圆点卡」改成一张台站剖面台（STATION SECTION）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（repeater_build_data_populated 断言：建设 ≥ 5 / 维护非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/repeater-build` 条目为 `custom: true`，页面文件 [`press/pages/repeater-build.js`](press/pages/repeater-build.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
