# PIXEL PRESS · 电子 QSL 页面设计（`/eqsl`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/eqsl` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/eqsl.js`](press/pages/eqsl.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/eqsl` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/eqsl` |
| 注册表标题 | 电子 QSL |
| 页头标题 | 电子 QSL |
| 分组 / 签名 | 传播与设备 / `log` |
| 现代风页面板 | `pg_eqsl`（key `operating`） |
| 数据来源 | ham_web_core::eqsl::{EQSL_SERVICES, LOTW_UPLOAD_STEPS, EQSL_NOTES, LOTW_UPLOAD_NOTES, lotw_station_fields} · ham_web_core::dxcc · logbook::StationInfo / export_adif · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 + 本机台站派生 · 本地可得；台站未填全时只给空态与入口 |
| 空态策略 | 台站呼号 / 网格缺失或前缀查不出实体时，DXCC / CQ / ITU 留空，不猜值；本页无加载 / 错误态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/eqsl.js`](press/pages/eqsl.js) · [`../modern/s9/src/pages/pg_eqsl.js`](../modern/s9/src/pages/pg_eqsl.js) 的像素风重排 |

> 口径：服务、流程与说明逐字照录 core；Station Location 由本机台站档案 + DXCC 表算出并与导出 ADIF 的 MY_* 对齐。本站不代签、不碰私钥、不上传；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 家确认服务 / 6 步 LoTW 上传流程 / 5 项 TQSL Station Location 字段 / 5 条 LoTW 边界 + 3 条说明要点 / 页尾自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::eqsl::{EQSL_SERVICES, LOTW_UPLOAD_STEPS, EQSL_NOTES, LOTW_UPLOAD_NOTES, lotw_station_fields} · ham_web_core::dxcc · logbook::StationInfo / export_adif · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 + 本机台站派生 · 本地可得；台站未填全时只给空态与入口 |
| 空态策略 | 台站呼号 / 网格缺失或前缀查不出实体时，DXCC / CQ / ITU 留空，不猜值；本页无加载 / 错误态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 传播与设备 / LOG |
| 主张（h1） | 电子 QSL |
| 副题 | CONFIRMATION DESK · 把确认渠道、LoTW 上传闭环与 Station Location 读数放到同一张台面上。 |
| 导语 / 边界说明 | SCOPE：本页只讲确认渠道与 LoTW 闭环；不代签、不上传、不在此处导出。导出 / 回写发生在通联日志页，签名与上传发生在你本机的 TQSL。 |
| 标签行 | 4 服务 / 6 步链路 / 5 字段 / 8 条说明 |

本页由 5 个结构块组成，主要面板：01 服务分诊 / SERVICE ROUTER、02 LoTW 六拍链路 / UPLOAD CHAIN、03 Station Location / FILL-IN SLIP、04 边界与说明 / LEDGER、版式与改版 / LAYOUT & DELTA。

**自由区块（无面板外壳）**
- 读数（4 项）：确认服务 04家 · LoTW / eQSL / QRZ / Club Log / LoTW 上传 06步 · 证书 → 回写 / Station Location 05项 · 与 MY_* 一致 / 边界与说明 08条 · 5 + 3

**01 服务分诊 / SERVICE ROUTER** · 4 家平台 · 类型 / 说明 / 本页角色
- 卡片（4 张）：LoTW / eQSL / QRZ Logbook / Club Log
- 注记：「四行只说明渠道身份，不排名、不比较确认速度；纸质卡片与 OQRS 归 /qsl-card 与 /awards。」

**02 LoTW 六拍链路 / UPLOAD CHAIN** · 01–06 · ARRL / TQSL / 本站 / LoTW 接力
- 条目行（6 条）：申请呼号证书 / 在 TQSL 里建立 Station Location / 从本站导出 ADIF / 用 TQSL 签名 等 6 项
- 注记：「链路顺序来自 core 原文；「归属」标签只是把原文里出现的操作方显性化，不是新流程。」
- 标签：本机签名 · 私钥不出本机 / 已上传 ≠ 已确认

**并排面板（第 4 组）**

**03 Station Location / FILL-IN SLIP** · TQSL 要填什么 · 算得准，但不代填
- 注记：「示意样本 · 来自 core 单测夹具，非本机读数」
- 正文：「复制这几项」
- 条目行（5 条）：本台呼号 / DXCC 实体 / CQ 分区 / ITU 分区 等 5 项
- 正文：「要与导出 ADIF 里的 MY_* 一致；TQSL 对话框不会交叉校验，填错只会到达 LoTW 端才被判「不匹配」。」
- 注记：「未填全态」
- 正文：「台站信息还没填全：呼号与网格缺任一项，或前缀查不出实体，分区就留空，不猜值。」
- 操作：本台信息 →

**04 边界与说明 / LEDGER** · 5 条 LoTW 边界 + 3 条说明要点
- 卡片（6 张）：05 / 本站不做代签：证书与私钥只存在你自己的电脑上，签名与上传都由 TQSL 完成。本站只负责导出待签名的 ADIF，以及把你手动回写的状态（已上传 / 已确认）合并进日志。 / 「已上传」与「已确认」是两件事：上传只表示 LoTW 收到了你的日志，确认要等对方也上传、且两边关键字段一致。 / 对不上的 QSO 会出现在「同步 QSL」的「本地缺失」里：多半是时间差了几分钟、波段或模式的写法不同，或者本地那条呼号抄错了。 等 6 项
- 卡片（4 张）：03 / 电子确认通常比纸质 QSL 更快捷，是现代奖状申请的主流方式。 / LoTW 需要 TQSL 证书并签名上传，可复用通联日志导出的 ADIF 文件。 / 纸质 QSL 仍有纪念意义，可通过 OQRS 或直邮 + 回邮券交换。

**版式与改版 / LAYOUT & DELTA** · 旧 5 卡 → 新 5 轨 · 同一批文字重排
- 卡片（3 张）：读数 4 格；服务 4 行；六拍 3×2；Station / Ledger 7:5。 / 六拍 2×3；Station / Ledger 上下堆叠；读数 2×2。 / 全部单列；服务卡内标签换行，六拍纵向接力；360px 零横向溢出。
- 条目行（4 条）：5 块普通卡 → 5 段有顺序的台账 / 6 步长列表 → 3×2 链路卡 + 归属标签 / 单张窄表 → 对照条 + 未填全态 + 复制 / 两张同权 Bullet → A/B 两栏账本

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_eqsl`（[pg_eqsl.js](../modern/s9/src/pages/pg_eqsl.js)）；对应重设计文档 [`s9-eqsl-page-redesign.md`](../modern/s9-eqsl-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「五块普通卡上下平铺」改成一座确认链路台（CONFIRMATION DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：台站呼号 / 网格缺失或前缀查不出实体时，DXCC / CQ / ITU 留空，不猜值；本页无加载 / 错误态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/eqsl` 条目为 `custom: true`，页面文件 [`press/pages/eqsl.js`](press/pages/eqsl.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
