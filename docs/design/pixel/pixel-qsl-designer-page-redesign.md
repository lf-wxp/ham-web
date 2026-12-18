# PIXEL PRESS · QSL 卡片设计页面设计（`/qsl-designer`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/qsl-designer` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/qsl-designer.js`](press/pages/qsl-designer.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/qsl-designer` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/qsl-designer` |
| 注册表标题 | QSL 卡片设计 |
| 页头标题 | QSL 卡片设计 |
| 分组 / 签名 | 工具与实时 / `tools` |
| 现代风页面板 | `pg_qsl_designer`（key `toolLog`） |
| 数据来源 | crates/app/src/pages/qsl_designer.rs · ham_web_core::qsl_card::{CardTemplate::ALL, CARD_MM, layout, decor} · qsl_sheet::{Imposition::ALL, sheet, CUT_MARK_MM, CUT_MARK_GAP_MM} · pages/log 的 logbook 与活动台站档案 · localStorage qsl-card-template / qsl-card-imposition · util::{download, debounce} · data/i18n/{zh,en,es}/{log,shell}.json · registry::MODULES |
| 可得状态 | 本机日志 + 活动台站档案 + 本地偏好 · 本地可得；无后端请求 |
| 空态策略 | logbook 为空 → 「暂无记录，添加第一条通联日志吧。」；活动台站为空 → 本台呼号 / 网格 / 操作员留空；11 字段都可为空，空字段不印；渲染失败时导出 Toast「生成失败，请重试。」 |
| 页面实现 | [`press/pages/qsl-designer.js`](press/pages/qsl-designer.js) · [`../modern/s9/src/pages/pg_qsl_designer.js`](../modern/s9/src/pages/pg_qsl_designer.js) 的像素风重排 |

> 口径：不写 URL / 不发请求 / 不上传；只有两处本地写入（版式与拼版偏好）与用户动作触发的 PNG 下载 / 浏览器打印。卡片版式几何由 qsl_card::layout / decor 计算，拼版坐标由 qsl_sheet::sheet 计算；预览按同一比例绘制，设计板另修正信息行首末列锚点与经典版 73 基线（提案，未改产品 core）。日志带入取最近 50 条，RST 优先 sent、空则借用 rcvd；文件名过滤呼号中的非字母数字字符。页尾自测 / 相关主题未登记，块不出现。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 种版式（经典 / 极简 / 醒目） / 从日志带入（最近 50 条 → 7 个字段） / 11 个卡片字段（台站 4 / 对方 2 / 通联 5） / 1400 × 890 预览（150 ms 防抖） / 导出 PNG（qsl-card-{CALL}.png） / 打印拼版（A4 竖向 1 张 / 横向 4 张 + 12 条裁切线） / 两处本地偏好（qsl-card-template / qsl-card-imposition） / 页尾 0 块（自测 / 相关主题未登记） | crates/app/src/pages/qsl_designer.rs · ham_web_core::qsl_card::{CardTemplate::ALL, CARD_MM, layout, decor} · qsl_sheet::{Imposition::ALL, sheet, CUT_MARK_MM, CUT_MARK_GAP_MM} · pages/log 的 logbook 与活动台站档案 · localStorage qsl-card-template / qsl-card-imposition · util::{download, debounce} · data/i18n/{zh,en,es}/{log,shell}.json · registry::MODULES | 本机日志 + 活动台站档案 + 本地偏好 · 本地可得；无后端请求 |
| 空态策略 | logbook 为空 → 「暂无记录，添加第一条通联日志吧。」；活动台站为空 → 本台呼号 / 网格 / 操作员留空；11 字段都可为空，空字段不印；渲染失败时导出 Toast「生成失败，请重试。」 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | LOG / QSL PRESS |
| 主张（h1） | QSL 卡片设计 |
| 副题 | 选版式，再从日志带入通联信息 |
| 导语 / 边界说明 | 把一条通联与台站信息排进 140 × 89 mm 标准卡：预览、导出 PNG 与 A4 打印都在本机完成，不上传。 3 版式 · 11 字段 · 2 拼版 |
| 标签行 | LOCAL · 本机 / SIG · TOOLS |
| 页头右栏仪器 | 正文：「STOCK / TRIM 140 × 89 MM 3.5 × 5.5 IN · ≈ 254 DPI」 |

本页由 5 个结构块组成，主要面板：01 · 卡面预览 / PROOF、03 · 带入 / PULL FROM LOG、04 · 卡片信息 / CARD COPY、05 · 输出 / OUTPUT、06 · 输出规格 / SPECS。

**无标题面板**
- 注记：「印制目录 / PRESS INDEX」
- 条目行（6 条）：01 预览 / 02 版式 / 03 带入 / 04 字段 等 6 项

**01 · 卡面预览 / PROOF** · 140 × 89 mm · 实时
- 像素化 SVG 图形：「QSL 卡片预览：经典版式，BG4ABC 发给 JA1ABC」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 像素化 SVG 图形：「QSL 卡片预览：极简版式，BG4ABC 发给 JA1ABC」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 像素化 SVG 图形：「QSL 卡片预览：醒目版式，BG4ABC 发给 JA1ABC」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「LIVE · 150 MS 防抖 已填 11 / 11 1400 × 890 PX」
- 注记：「经典 CLASSIC 示意样本 · 非业务读数」
- 注记：「空字段不印：固定栏位标题与 73 落款保留，其余位置留白。」

**并排面板（第 3 组）**

**03 · 带入 / PULL FROM LOG** · 最近 50 条 · 本地日志
- 正文：「从日志填入一条通联 选择通联 选择后一次填入 7 个字段；本台与 QTH 不受影响。」
- 注记：「带入对方呼号 / 网格 / 日期 / 时间 / 频率 / 模式 / RST；RST 取发出的报告，空则借用收到的；手改字段不回写日志。」

**04 · 卡片信息 / CARD COPY** · 11 字段 · 台站预填
- 正文：「A 台站 STATION 卡面抬头：呼号 / 网格 / OP / QTH」
- 条目行（4 条）：本台呼号 / 本台网格 / 操作员 / 本台 QTH
- 正文：「B 对方 COUNTERPART 卡面中央：Confirming QSO with」
- 条目行（2 条）：对方呼号 / 对方网格
- 正文：「C 通联 QSO 卡面五栏：DATE / TIME / FREQ / MODE / RST」
- 条目行（5 条）：日期 / 时间 / 频率 / 模式 等 5 项
- 注记：「首帧只在本台呼号 / 网格 / 操作员为空时从活动台站档案带入；字段本身不持久化。」

**05 · 输出 / OUTPUT** · PNG · A4
- 正文：「FILE qsl-card-JA1ABC.png 1400 × 890 · PNG · 本地」
- 操作：导出 PNG / 打印
- 注记：「打印方式 / IMPOSITION」
- 正文：「A4 竖向 · 1 张」
- 条目行（2 条）：每页 1 张 / 每页 4 张
- 注记：「A4 竖向 · 140 × 89 mm 居中」
- 注记：「打印为 140 × 89 mm 标准卡；在打印对话框里选「另存为 PDF」即可导出 PDF。」

**06 · 输出规格 / SPECS** · 3 项规格 · 本地输出
- 条目行（3 条）：卡面 / 图像 / 纸张
- 注记：「全部在浏览器本机完成：不写 URL、不上传、不发业务请求；导出是浏览器下载，打印走浏览器对话框。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_qsl_designer`（[pg_qsl_designer.js](../modern/s9/src/pages/pg_qsl_designer.js)）；对应重设计文档 [`s9-qsl-designer-page-redesign.md`](../modern/s9-qsl-designer-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「两张等权面板 + 一组文字单选」改造成一座QSL 印制台（QSL PRESS）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：logbook 为空 → 「暂无记录，添加第一条通联日志吧。」；活动台站为空 → 本台呼号 / 网格 / 操作员留空；11 字段都可为空，空字段不印；渲染失败时导出 Toast「生成失败，请重试。」

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/qsl-designer` 条目为 `custom: true`，页面文件 [`press/pages/qsl-designer.js`](press/pages/qsl-designer.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
