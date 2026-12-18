# PIXEL PRESS · A/B/C 类操作证权限页面设计（`/license-classes`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/license-classes` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/license-classes.js`](press/pages/license-classes.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/license-classes` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/license-classes` |
| 注册表标题 | 操作证权限 |
| 页头标题 | A/B/C 类操作证权限 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_license_classes`（key `reference`） |
| 数据来源 | ham_web_core::reference::LICENSE_CLASSES · license_classes::{CLASS_USAGE, BAND_PERMISSIONS, CLASS_TIPS} · license_classes::{VHF_THRESHOLD_MHZ, CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W} · core::provenance["license-classes"] |
| 可得状态 | 编译期静态数据 · 本地可得 |
| 空态策略 | 常量恒非空（license_classes_populated 断言）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/license-classes.js`](press/pages/license-classes.js) · [`../modern/s9/src/pages/pg_license_classes.js`](../modern/s9/src/pages/pg_license_classes.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；A/B/C 频率与功率逐字照录 core。频率覆盖尺、两段功率闸门、波段圆点与要点标签是呈现派生，原文仍在各自数据表。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 类操作证（频率 / 功率 / 说明） / 3 条典型设备与场景 / 6 条波段权限 / 5 条备考要点 / 30MHz / 3000MHz 门槛 / 溯源行 | ham_web_core::reference::LICENSE_CLASSES · license_classes::{CLASS_USAGE, BAND_PERMISSIONS, CLASS_TIPS} · license_classes::{VHF_THRESHOLD_MHZ, CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W} · core::provenance["license-classes"] | 编译期静态数据 · 本地可得 |
| 空态策略 | 常量恒非空（license_classes_populated 断言）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / LICENSE CLASSES |
| 主张（h1） | A/B/C 类操作证权限 |
| 副题 | 频率范围 · 功率上限 · 适用场景 |
| 导语 / 边界说明 | 只做操作证权限速查：功率为发射机射频输出（PEP）上限；操作证与电台执照是两回事，设台另需执照。法规原文见 法规原文库，设台清单见 执照申办。 3 类别 · 6 波段组 · 5 要点 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |

本页由 4 个结构块组成，主要面板：操作证阶梯 / CLASS LADDER、波段权限速查 / BAND PRIVILEGES、备考要点 / EXAM NOTES。

**操作证阶梯 / CLASS LADDER** · 3 类别 · 频率 / 功率 / 场景
- 正文：「30MHz 是功率口径的分界：以上 A/B/C 同为 ≤25W；以下 A 不可用、B ≤15W、C ≤1000W。功率指发射机射频输出（PEP）上限。 PEP · 射频输出」
- 正文：「01」
- 小标题：A 类
- 正文：「CLASS A 频率范围 30–3000MHz（30MHz 以上）」
- 卡片（3 张）：功率上限 / 30MHz 以下 / 30MHz 以上
- 注记：「说明入门类别，覆盖 VHF/UHF 及微波频段，适合手台、车台和中继通联。」
- 正文：「典型设备与场景 手台、车台、中继通联，覆盖 30MHz 以上 VHF/UHF 本地通信。 02」
- 小标题：B 类
- 正文：「CLASS B 频率范围 30MHz 以下或30MHz 以上」
- 条目行（3 条）：功率上限 / 30MHz 以下 / 30MHz 以上
- 注记：「说明可进行短波（HF）通联，但功率受限。」
- 正文：「典型设备与场景 在 A 类基础上增加短波（HF），可全球远距离通联；30MHz 以下 ≤15W（不大于 15W）。 03」
- 小标题：C 类
- 正文：「CLASS C 频率范围 30MHz 以下或30MHz 以上」
- 条目行（3 条）：功率上限 / 30MHz 以下 / 30MHz 以上
- 注记：「说明最高类别，短波段可使用大功率。」
- 正文：「典型设备与场景 频段与 B 类相同，短波可用大功率（≤1000W），适合竞赛与远距离 DX。」
- 注记：「A 类「30MHz 以下不可用」由频率范围派生；B / C 的功率值按 core 原文以「；」分段呈现，原文另在数据契约登记。」

**波段权限速查 / BAND PRIVILEGES** · 6 波段组 · A / B / C
- 正文：「圆点按权限原文派生：可用 / 不可用；原文逐条照录，两者冲突时以原文为准。 派生呈现 · 原文为准」
- 条目行（5 条）：波段 / BAND / A类 / B类 / C类 等 5 项
- 卡片（3 张）：HF · 30MHz 以下短波 · 2 条 / 160m / 80m / 40m / 20m 等短波 / 10m（28–29.7MHz）
- 卡片（5 张）：VHF / UHF / 微波 · 30MHz 以上超短波与微波 · 4 条 / 6m 及以上（50MHz 以上） / 2m / 70cm / 23cm / 13cm 等 3GHz 以下微波 等 5 项
- 注记：「分组「HF · 30MHz 以下 / VHF · UHF · 微波 · 30MHz 以上」为呈现派生；每条仍显示 core 原文。」

**备考要点 / EXAM NOTES** · 5 条 · 原文顺序
- 卡片（5 张）：递进 / 口径 / PEP / 划分 等 5 项
- 注记：「编号与左侧 2 字标签是呈现派生；右侧正文逐字照录 CLASS_TIPS。」

**自由区块（无面板外壳）**
- 条目行（3 条）：依据 / 《业余无线电台管理办法》第三十条及附件（A/B/C 类操作技术能力对应频段与功率） / 2026-10 核对

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_license_classes`（[pg_license_classes.js](../modern/s9/src/pages/pg_license_classes.js)）；对应重设计文档 [`s9-license-classes-page-redesign.md`](../modern/s9-license-classes-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张通用四列表 + 三张各自为政的清单卡」改成一座操作证阶梯（LICENSE CLASS LADDER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（license_classes_populated 断言）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/license-classes` 条目为 `custom: true`，页面文件 [`press/pages/license-classes.js`](press/pages/license-classes.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
