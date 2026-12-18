# PIXEL PRESS · 实时仪表盘页面设计（`/dashboard`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/dashboard` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/dashboard.js`](press/pages/dashboard.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/dashboard` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/dashboard` |
| 注册表标题 | 实时仪表盘 |
| 页头标题 | 实时仪表盘 |
| 分组 / 签名 | 工具与实时 / `board` |
| 现代风页面板 | `dashboard` |
| 数据来源 | GET /api/solar · /api/solar/history · /api/alerts · /api/spots · /api/iss · /api/most-wanted · GET /api/psk-reporter?callsign= · localStorage station-info / cat-settings · ham_web_core::{watch_windows, solar::live_level, spot_coverage} |
| 可得状态 | 需后端 · 可降级；七路各自加载 / 失败，PSKR 与守听窗口另需本机呼号 / 网格 / 类别 |
| 空态策略 | 各卡独立：太阳字段 null → —；通量历史空 → 「暂无日粒度通量数据」；警报无 → 「当前无有效警报」；spots / ISS / 最想要失败 → 「暂不可用」；PSKR 无呼号 / 无网格给固定提示，无报告 → —；未选类别时守听窗口只给提示 |
| 接口 | /api/solar · /api/alerts · /api/spots · /api/most-wanted · /api/iss |
| 页面实现 | [`press/pages/dashboard.js`](press/pages/dashboard.js) · [`../modern/s9/src/pages/dashboard.js`](../modern/s9/src/pages/dashboard.js) 的像素风重排 |

> 口径：页面不发第二个请求、不手动刷新；/api/solar、/api/alerts、/api/spots、/api/iss、/api/most-wanted 与守听时钟各自 60 s（UTC 钟 30 s），/api/solar/history 600 s，/api/psk-reporter 只在进入时一次。空态 / 降级不替换页内其它内容；卡片整块可点进对应详情页，页尾不追加自测与相关主题。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 太阳通量 30 天（/api/solar/history · 600 s） / K 指数 / 太阳通量 / 黑子数（/api/solar · 60 s） / 最新一条空间天气警报（/api/alerts） / DX 热点前 5 条（/api/spots） / ISS 经纬度（/api/iss） / 13 个守听窗口与可靠度（watch_windows + voacap） / PSKR 8 扇区覆盖 / 平均 SNR / 报告数（进入时一次） / DXCC 最稀有前 5（/api/most-wanted） | GET /api/solar · /api/solar/history · /api/alerts · /api/spots · /api/iss · /api/most-wanted · GET /api/psk-reporter?callsign= · localStorage station-info / cat-settings · ham_web_core::{watch_windows, solar::live_level, spot_coverage} | 需后端 · 可降级；七路各自加载 / 失败，PSKR 与守听窗口另需本机呼号 / 网格 / 类别 |
| 空态策略 | 各卡独立：太阳字段 null → —；通量历史空 → 「暂无日粒度通量数据」；警报无 → 「当前无有效警报」；spots / ISS / 最想要失败 → 「暂不可用」；PSKR 无呼号 / 无网格给固定提示，无报告 → —；未选类别时守听窗口只给提示 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / LIVE DASHBOARD |
| 主张（h1） | 实时仪表盘 |
| 副题 | 太阳活动 · 警报 · DX 热点 · ISS · 稀有度 |
| 导语 / 边界说明 | 把七路实时读数并到一张值班台：先看太阳与空间天气，再看 DX 与 ISS，然后把「此刻守哪一段」算出来，最后用 PSKR 覆盖与最想要榜收尾。每张卡各自请求、各自降级；页尾不追加自测与相关主题。 |
| 标签行 | API · 需后端 · 可降级 / SIG · BOARD / LOCAL · 2 KEYS |
| 页头读数 | 7 API·6 EXITS·13 WINDOWS·2 KEYS |
| 页头右栏仪器 | 正文：「数据总线 / SOURCE BUS7 API + 2 LOCAL」；条目行（9 条）：/api/solar 60 s 01 · 03 / /api/solar/history 600 s 01 / /api/alerts 60 s 01 / /api/spots 60 s 02 等 9 项；注记：「7 API · 60 s / 600 s / ONCE 2 LOCAL · station-info / cat-settings 逐条来源与空态见 06b 数据契约」；注记：「失败各自降级 · 不替换整页」 |

本页由 4 个结构块组成，主要面板：01 太阳与空间天气 / SOLAR & SPACE WEATHER、02a DX 热点 / DX SPOTS、02b ISS 位置 / SPACE STATION、03 现在守哪一段 / WATCH WINDOWS、04a PSKR 覆盖率 / COVERAGE、04b 最想要 / MOST WANTED。

**01 太阳与空间天气 / SOLAR & SPACE WEATHER** · 通量 600 s · 此刻 / 警报 60 s
- 正文：「太阳通量趋势（近 30 天） NOAA SWPC · /api/solar/history 示意样本 · 非业务读数600 s」
- 柱状读数（30 柱）：「近 30 天太阳通量柱状示意：按窗口内最大值归一，柱高不是绝对 sfu」
- 正文：「2026-11-01悬停显示日期与 sfu2026-11-30」
- 注记：「按窗口内最大值归一，不补 0 空态：暂无日粒度通量数据」
- 正文：「此刻太阳 / NOW/api/solar 示意样本 · 非业务读数60 s」
- 条目行（3 条）：5 / 152 / 98
- 注记：「三项各自可缺：接口给 null 时显示 —，不回退 0。卡片整体可点。」
- 正文：「/solar 空间天气警报 / ALERTS/api/alerts 示意样本 · 非业务读数60 s 有警报 WATCH A20F 只取第一条 · level 为空时显示 product_id 空态 当前无有效警报 /solar」

**并排面板（第 2 组）**

**02a DX 热点 / DX SPOTS** · 前 5 条 · 60 s
- 正文：「最近 5 条/api/spots 示意样本 · 非业务读数60 s DX频率RSTUTC」
- 条目行（5 条）：JA1ABC 14.025 MHz 599 12:34 / VK3XYZ 21.074 MHz 579 12:30 / W6ABC 7.074 MHz — 12:28 / DL1AA 10.136 MHz 559 12:26 等 5 项
- 注记：「RST 由服务端从备注解析，缺省为 — 空列表 / 失败：暂不可用」
- 正文：「/dx-spots」

**02b ISS 位置 / SPACE STATION** · 纬度 / 经度 · 60 s
- 正文：「国际空间站/api/iss 示意样本 · 非业务读数60 s 纬度39.91° 经度116.40°」
- 图示 / 图形：「ISS 位置刻度示意：纬度 39.91 度，经度 116.40 度」
- 注记：「空态 / 失败：暂不可用」
- 正文：「/satellites」

**03 现在守哪一段 / WATCH WINDOWS** · UTC 16:19 · 时钟 30 s · 太阳 60 s
- 正文（导语）：「按你的操作证类别，列出此刻值得守的波段窗口：证不允许的波段不出现。填上本台与对方的网格、且有太阳黑子数时，再附上该小时的可靠度并按它排序。」
- 标签：13 个窗口 · 10 HF + 3 VHF / 类别存 cat-settings.class
- 正文（导语）：「示意样本 · 非业务读数」
- 正文：「输入 / SETUPC 类 · OM89 → IO91 操作证类别」
- 范围 / 筛选：A 类 / B 类 / C 类（当前）
- 注记：「再点一次取消；与 CAT 频率护栏共用同一份设置，只改 class。」
- 正文：「本台网格」
- 注记：「默认」
- 正文：「默认取当前台站网格；非法网格不算灰线。 对方网格（可选）」
- 注记：「可选」
- 正文：「填了才算路径与可靠度。」
- 条目行（3 条）：差 / 1,240 km / 方位 312°
- 注记：「未选类别 → 「先选上你的操作证类别，才知道哪些波段能守。」；缺对方网格或太阳黑子数 → 只列窗口、不排序、不给「好 / 差」；缺本台网格 → 没有灰线与路径。」
- 正文：「窗口 / WINDOWS10 HF 按可靠度降序 · 3 VHF 殿后 示意样本 · 非业务读数RANKED」
- 条目行（13 条）：84% / 72% / 61% / 58% 等 13 项
- 注记：「可靠度 = voacap 在该 UTC 小时的相对值（0–100%） K ≥ 4 只改传播等级提示，不折减可靠度 灰线只是几何距离，不是传播结论」
- 注记：「功率上限按操作证类别与 ITU 脚注取较小者：C 类 HF 1000 W、60 m 15 W、VHF 25 W；类别 A 只有 6 m / 2 m / 70 cm。窗口、灰线与可靠度都由 ham_web_core::watch_windows 串联现有规划与预测，不另造模型。」

**并排面板（第 4 组）**

**04a PSKR 覆盖率 / COVERAGE** · 8 扇区 · 进入时一次
- 正文：「谁收到了我PSK Reporter · /api/psk-reporter 示意样本 · 非业务读数ONCE」
- 像素化 SVG 图形：「8 个方位扇区中 3 个有报告，占 37%」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「呼号BG1AAA」
- 读数（2 项）：−13.2 / 4
- 注记：「口径 = 有报告的扇区 / 8；平均 SNR 是 dB 的算术平均，只作相对强弱参考。扇区填充只表示覆盖数量，不代表具体方位。」
- 条目行（2 条）：先在本台信息里填写呼号，再查询接收报告。 / 还没有本台网格：先在通联日志的本台信息里填 Maidenhead 网格，才能算方位。
- 正文：「/psk-reporter」

**04b 最想要 / MOST WANTED** · 前 5 · 60 s
- 正文：「DXCC 最稀有 Top 5Club Log · /api/most-wanted 示意样本 · 非业务读数60 s」
- 条目行（5 条）：#1 DXCC 246 ADIF 246 / #2 DXCC 24 ADIF 24 / #3 DXCC 1 ADIF 1 / #4 DXCC 3 ADIF 3 等 5 项
- 注记：「ADIF 编号不映射实体名；空列表 / 失败显示「暂不可用」。」
- 正文：「/most-wanted」

## 3. 与 S9 参考页的关系

- 参考页面板：`dashboard`（[dashboard.js](../modern/s9/src/pages/dashboard.js)）；对应重设计文档 [`s9-dashboard-page-redesign.md`](../modern/s9-dashboard-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`06` 的依据保持。

> 现代风参考要点：把「页头 + 八张同构卡片 + 一行脚注」改成一台实时值班台（LIVE DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：各卡独立：太阳字段 null → —；通量历史空 → 「暂无日粒度通量数据」；警报无 → 「当前无有效警报」；spots / ISS / 最想要失败 → 「暂不可用」；PSKR 无呼号 / 无网格给固定提示，无报告 → —；未选类别时守听窗口只给提示

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/dashboard` 条目为 `custom: true`，页面文件 [`press/pages/dashboard.js`](press/pages/dashboard.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
