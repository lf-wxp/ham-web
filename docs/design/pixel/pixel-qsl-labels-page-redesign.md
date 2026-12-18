# PIXEL PRESS · QSL 标签打印页面设计（`/qsl-labels`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/qsl-labels` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/qsl-labels.js`](press/pages/qsl-labels.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/qsl-labels` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/qsl-labels` |
| 注册表标题 | QSL 标签打印 |
| 页头标题 | QSL 标签打印 |
| 分组 / 签名 | 工具与实时 / `log` |
| 现代风页面板 | `pg_qsl_labels`（key `toolLog`） |
| 数据来源 | crates/app/src/pages/qsl_labels/{qsl_labels_page,label_view}.rs · ham_web_core::qsl_labels::{LAYOUTS（5 种）, layout, build, paginate} · qsl_status::{QslVia, mark_sent} · logbook（localStorage + IndexedDB）· station-book · data/i18n/{zh,en,es}/{shell,log,exam}.json · registry::MODULES |
| 可得状态 | 本机日志 + 编译期版式表 · 本地可得；无后端请求 |
| 空态策略 | logbook 为空 → 「日志里还没有通联记录。」；范围=未寄出且全部已寄出 → 「没有待寄出的通联。可切换到「全部」重新打印。」；起始日期过滤为空 → 固定日期空态；本台呼号为空时标签不显示 From 并告警 |
| 页面实现 | [`press/pages/qsl-labels.js`](press/pages/qsl-labels.js) · [`../modern/s9/src/pages/pg_qsl_labels.js`](../modern/s9/src/pages/pg_qsl_labels.js) 的像素风重排 |

> 口径：不写 URL / 不发请求；写入两处：版式选择写 localStorage qsl-label-layout（刷新后保持），「标记为已寄出」写 logbook 的 QSL_SENT=true、QSL_SENT_VIA=所选方式并持久化。合并 / 拆张 / 分页 / 跳过全部由 core 的 build / paginate 计算，板内读数取同一套纯函数；标签内容的英文（To Radio / Confirming QSO / Date / UTC / MHz / Mode / RST / From / PSE QSL TNX 73）是印刷内容，固定不译。打印调用 window.print()，@page 纸张取当前版式、margin 0。页尾自测 / 相关主题未登记，块不出现。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 通联范围（未寄出 / 全部） / 起始日期 / 5 种标签版式（纸张 / 列×行 / 标签尺寸 / 每张容量） / 跳过前 N 张（0–每页−1） / 按呼号合并 + 拆张 / 分页与空位 / QSL 寄出方式（卡片局 / 直寄） / 标记为已寄出（QSL_SENT / QSL_SENT_VIA） / 浏览器打印（@page 取当前版式） / 页尾 0 块（自测 / 相关主题未登记） | crates/app/src/pages/qsl_labels/{qsl_labels_page,label_view}.rs · ham_web_core::qsl_labels::{LAYOUTS（5 种）, layout, build, paginate} · qsl_status::{QslVia, mark_sent} · logbook（localStorage + IndexedDB）· station-book · data/i18n/{zh,en,es}/{shell,log,exam}.json · registry::MODULES | 本机日志 + 编译期版式表 · 本地可得；无后端请求 |
| 空态策略 | logbook 为空 → 「日志里还没有通联记录。」；范围=未寄出且全部已寄出 → 「没有待寄出的通联。可切换到「全部」重新打印。」；起始日期过滤为空 → 固定日期空态；本台呼号为空时标签不显示 From 并告警 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOL / QSL LABELS |
| 主张（h1） | QSL 标签打印 |
| 副题 | 同一呼号的通联合并到一张标签，贴在 QSL 卡背面即可寄出 |
| 导语 / 边界说明 | — |
| 标签行 | LOCAL · logbook / PRINT · 100% / SIG · LOG |
| 页头操作 | 返回日志 / 打印 |
| 页头读数 | 05 张标签 · 09 条通联 · 01 页 · 09 空位 |
| 页头右栏仪器 | 注记：「当前出片 · 05 张 / 01 页」 |

本页由 5 个结构块组成，主要面板：01 · 出片单 / JOB、03 · 拼版台 / IMPOSITION、04 · 寄出登记 / HANDOFF、05 · 标签索引 / LABELS。

**无标题面板**
- 正文：「拼版目录 / INDEX」
- 条目行（6 条）：01 出片单 / 02 版式 / 03 拼版台 / 04 寄出登记 等 6 项

**01 · 出片单 / JOB** · logbook · 本地
- 卡片（4 张）：通联范围 / 起始日期 / 跳过前 / BG4ABC

**03 · 拼版台 / IMPOSITION** · Avery L7163 · A4 · 2×7 · 每页 14 张
- 注记：「拼版预览」
- 注记：「实排标签 空位 跳过 屏幕上为示意；打印按实际尺寸」
- 正文：「PAGE 01 / 01 A4 · 210 × 297 mm 2 × 7 · 已用 5 / 14 To Radio JA1AA Confirming QSO」
- 表格（5 列 × 1 行）：表头 Date / UTC / MHz / Mode / RST；样例行 2026-11-02 / 08:12 / 14.024 / CW / 599
- 注记：「From BG4ABCPSE QSL TNX 73」
- 正文：「To Radio W1AW Confirming QSO」
- 表格（5 列 × 4 行）：表头 Date / UTC / MHz / Mode / RST；样例行 2026-11-02 / 09:40 / 14.074 / FT8 / -08 / 2026-11-03 / 01:05 / 7.030 / CW / 599
- 注记：「From BG4ABCPSE QSL TNX 73」
- 正文：「To Radio W1AW Confirming QSO」
- 表格（5 列 × 1 行）：表头 Date / UTC / MHz / Mode / RST；样例行 2026-11-04 / 04:10 / 24.915 / CW / 579
- 注记：「From BG4ABCPSE QSL TNX 73」
- 正文：「To Radio DL1ABC Confirming QSO」
- 表格（5 列 × 2 行）：表头 Date / UTC / MHz / Mode / RST；样例行 2026-11-05 / 22:05 / 3.573 / FT8 / -05 / 2026-11-06 / 00:30 / 10.136 / WSPR / -20
- 注记：「From BG4ABCPSE QSL TNX 73」
- 正文：「To Radio VK2XYZ Confirming QSO」
- 表格（5 列 × 1 行）：表头 Date / UTC / MHz / Mode / RST；样例行 2026-11-06 / 05:00 / 28.500 / SSB / 58
- 注记：「From BG4ABCPSE QSL TNX 73」
- 正文：「06 07 08 09 10 11 12 13 14」
- 条目行（14 条）：JA1AA / W1AW / W1AW / DL1ABC 等 14 项
- 注记：「打印时请选择「实际大小 / 100%」并关闭页眉页脚，否则标签会错位。」

**04 · 寄出登记 / HANDOFF** · 写 QSL_SENT · 本地
- 注记：「待登记」
- 正文：「09」
- 注记：「条」
- 正文：「未寄出范围」
- 注记：「寄出方式」
- 范围 / 筛选：卡片局（当前） / 直寄
- 注记：「卡片局回收慢、直寄快；写入 QSL_SENT_VIA。」
- 操作：标记为已寄出（9）
- 注记：「其中已寄出 0 条不会变化；标记后不再出现在「未寄出」。」
- 正文：「QSL_SENT → 是 QSL_SENT_VIA → 卡片局 范围 → 9 条 · 写本机 logbook」

**05 · 标签索引 / LABELS** · 5 张 · 按最早通联排序
- 表格（6 列 × 5 行）：表头 # / 呼号 / 通联 / 日期 / 页·位 / 定位；样例行 01 / JA1AA / 1 条 / 11-02 / P01·01 / 02 / W1AW 1/2 / 4 条 / 11-02 → 11-04 / P01·02
- 注记：「同一呼号按时间排序后每 4 条一张；标签按最早通联排序。「定位」跳到对应标签并描边 2 秒。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_qsl_labels`（[pg_qsl_labels.js](../modern/s9/src/pages/pg_qsl_labels.js)）；对应重设计文档 [`s9-qsl-labels-page-redesign.md`](../modern/s9-qsl-labels-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一个挤在页头的工具栏 + 一张 A4 纸」改成一座拼版台（IMPOSITION DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：logbook 为空 → 「日志里还没有通联记录。」；范围=未寄出且全部已寄出 → 「没有待寄出的通联。可切换到「全部」重新打印。」；起始日期过滤为空 → 固定日期空态；本台呼号为空时标签不显示 From 并告警

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/qsl-labels` 条目为 `custom: true`，页面文件 [`press/pages/qsl-labels.js`](press/pages/qsl-labels.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
