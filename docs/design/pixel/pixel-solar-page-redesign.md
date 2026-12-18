# PIXEL PRESS · 太阳活动页面设计（`/solar`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/solar` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/solar.js`](press/pages/solar.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/solar` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/solar` |
| 注册表标题 | 太阳活动 |
| 页头标题 | 太阳活动 |
| 分组 / 签名 | 工具与实时 / `board` |
| 现代风页面板 | `pg_solar`（key `toolLive`） |
| 数据来源 | GET /api/solar（HamQSL）· /api/xray（GOES）· /api/alerts · /api/kp-forecast（NOAA SWPC）· 降级直连 NOAA SWPC 的 planetary_k_index_1m 与 observed-solar-cycle-indices · ham_web_core::solar::{SOLAR_INDICES, CONDITIONS, CYCLE_NOTES, propagation_level} · kp_forecast::{live_outlook, level, g_scale} · data/knowledge-i18n/{en,es}/solar.json |
| 可得状态 | 需后端 · 四路各自加载 / 失败；/api/solar 失败时直连 NOAA 降级；页尾自测与相关主题未登记 |
| 空态策略 | 四路各自空态：实时读数 — 与「实时数据暂不可用」；Kp「预报暂时取不到」/「数据里没有预报时段」；警报「当前无有效警报或数据暂不可用」；波段 / X 射线 / 趋势整块隐藏；不补 0 |
| 接口 | /api/solar · /api/xray · /api/alerts · /api/kp-forecast |
| 页面实现 | [`press/pages/solar.js`](press/pages/solar.js) · [`../modern/s9/src/pages/pg_solar.js`](../modern/s9/src/pages/pg_solar.js) 的像素风重排 |

> 口径：不写 URL / 不落盘；页头「刷新」重取 solar / xray / 趋势并触发 Kp 卡，Kp 每 600 秒、时钟每 60 秒，警报只在挂载时取一次。四路各自失败只影响自己，空态不替换其它面板。页尾自测 / 相关主题未登记，站内搜索只有页面入口。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | K / SFI / SSN / A 与更新时间 / 传播结论（K / SSN / SFI 派生） / 8 时段 × 4 日 Kp 与 observed / estimated / predicted / ≤ 10 条空间天气警报（140 字截断） / 4 组 × 昼 / 夜的波段条件 / 近 6 小时 X 射线 series 与耀斑等级 / 近 12 个月 f10.7 趋势 / 5 条指数 / 4 档分级 / 3 条周期要点（静态） | GET /api/solar（HamQSL）· /api/xray（GOES）· /api/alerts · /api/kp-forecast（NOAA SWPC）· 降级直连 NOAA SWPC 的 planetary_k_index_1m 与 observed-solar-cycle-indices · ham_web_core::solar::{SOLAR_INDICES, CONDITIONS, CYCLE_NOTES, propagation_level} · kp_forecast::{live_outlook, level, g_scale} · data/knowledge-i18n/{en,es}/solar.json | 需后端 · 四路各自加载 / 失败；/api/solar 失败时直连 NOAA 降级；页尾自测与相关主题未登记 |
| 空态策略 | 四路各自空态：实时读数 — 与「实时数据暂不可用」；Kp「预报暂时取不到」/「数据里没有预报时段」；警报「当前无有效警报或数据暂不可用」；波段 / X 射线 / 趋势整块隐藏；不补 0 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / SOLAR OBSERVATORY |
| 主张（h1） | 太阳活动 |
| 副题 | 太阳活动指数 · 传播条件 · 实时数据 |
| 导语 / 边界说明 | 本页 = 四路实时接口（/api/solar、/api/xray、/api/alerts、/api/kp-forecast）+ 三组静态速查。实时值带来源与时间戳；取不到时保持空态 / 降级，不补示例读数。传播预测 / 传播与电离层 / 极光通信分别属于 /muf、/propagation、/aurora。页尾没有外壳追加块 —— /solar 未登记自测与相关主题。 4 读数 · 5 指数 · 8×4 Kp · 3 要点 |
| 标签行 | LIVE · 4 路接口 / SIG · BOARD / SOURCE · HamQSL / NOAA |
| 页头操作 | 刷新 |
| 页头右栏仪器 | 正文：「太阳盘 / SUN DISK4 指数 · Kp 0–9」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「SFI 50–300 SSN 相对数 A 0–400 K 0–9」；图示 / 图形：「Kp 指数 0 到 9，5 及以上为地磁暴」；注记：「0Kp ≥ 5 · 地磁暴9」；注记：「盘面只表观测对象；黑子位置为示意，不是实时影像。指数范围取自 core 原文，Kp ≥ 5 为地磁暴。」；正文：「50–300SFI 相对数SSN 0–400A 0–9K」 |

本页由 7 个结构块组成，主要面板：01 实时读数 / LIVE TELEMETRY、02 Kp 三日预报 / KP OUTLOOK、03 空间天气警报 / ALERTS、04 各波段传播条件 / BANDS、05 X 射线通量 / X-RAY、06 太阳通量趋势 / SFI TREND、07 太阳活动指数 / INDEX MANUAL、08 传播条件分级 / SCALE 等。

**01 实时读数 / LIVE TELEMETRY** · 4 路接口 · 示意样本
- 正文：「K 指数K INDEX 2.0 0–9（越低越安静） 09 ↓ 传播更差 SFI 太阳通量SOLAR FLUX 118.0 10.7cm 流量 50300 ↑ 传播更好 SSN 太阳黑子数SUNSPOT NUMBER 56.0 相对数 相对数原文无上下限 ↑ MUF 更高 A …」
- 注记：「优秀还要求 SFI ≥ 130 且 SSN ≥ 80；K ≥ 5 直接判「差」，K ≥ 4 判「一般」。」
- 对照 / 词条（3 条）：更新 / X 射线耀斑 / 来源
- 注记：「「传播条件（按 K / SSN / SFI 综合判断）」为产品原标签，数值随接口刷新。」
- 注记：「实时读数来自 /api/solar 与 /api/xray；/api/solar 失败时直连 NOAA SWPC 取 Kp 与 SFI / SSN，仍失败则显示 — 与「实时数据暂不可用」原文提示。K / SFI / SSN / A 的读数与结论绑定同一份样本，只用于版式。」

**02 Kp 三日预报 / KP OUTLOOK** · NOAA SWPC · 8 时段 × 4 日 · 示意样本
- 正文：「Kp 4.67 预报期内最高 Kp 4.67（12-14 03–06 UTC），达到 G1 级（轻微）。」
- 正文：「UTC 12-1212-1312-1412-15」
- 条目行（5 条）：00–03 / 1.67 / 2.00 / 3.67 等 5 项
- 条目行（5 条）：03–06 / 1.33 / 3.00 / 4.67 G1 等 5 项
- 条目行（5 条）：06–09 / 2.00 / 4.33 / 4.00 等 5 项
- 条目行（5 条）：09–12 / 2.33 / 3.67 / 3.00 等 5 项
- 条目行（5 条）：12–15 / 1.67 / 2.67 / 2.67 等 5 项
- 条目行（5 条）：15–18 / 2.00 / 2.33 / 2.33 等 5 项
- 条目行（5 条）：18–21 / 1.33 / 3.00 / 2.00 等 5 项
- 条目行（5 条）：21–00 / 1.67 / 3.33 / 1.67 等 5 项
- 注记：「实线格 = 实测 斜体 = 估计 虚线格 = 预报 琥珀 = Kp 4（地磁活跃） 红 = G1 及以上（磁暴）」
- 注记：「数据来自 NOAA SWPC。Kp 是行星地磁活动指数，数值越高，地磁扰动越强；这是 NOAA 的预报，不是保证，预报与实际常有出入。时间均为 UTC。」
- 注记：「Kp 更新于 2026-12-13 12:00 UTC。进入页面每 600 秒自动重取；页头「刷新」也会触发一次。」

**03 空间天气警报 / ALERTS** · NOAA SWPC · 最多 10 条 · 示意样本
- 条目行（3 条）：Space Weather Message Code: WARK05 Serial Number: 2187 Issue Time: 2026 Dec 14 0312 UTC WARNING: Geomagnetic K-index of 5 expected Valid Fro… / Space Weather Message Code: ALTR01 Serial Number: 1042 Issue Time: 2026 Dec 14 0140 UTC ALERT: Type II Radio Emission Begin Time: 2026 Dec 1… / Space Weather Message Code: ALTK04 Serial Number: 2700 Issue Time: 2026 Dec 13 2205 UTC ALERT: Geomagnetic K-index of 4 Threshold Reached: 2…
- 注记：「最多显示 10 条；正文超过 140 字截断并补 …；级别为空时不画级别块，只留产品号与时间。加载失败与无警报共用同一句空态。」

**并排面板（第 4 组）**

**04 各波段传播条件 / BANDS** · HamQSL · 4 组 × 昼 / 夜 · 示意样本
- 条目行（4 条）：80m-40m / 30m-20m / 17m-15m / 12m-10m
- 注记：「Good / Fair / Poor 逐字来自 HamQSL；中文「良好 / 一般 / 差」复用 core::solar::condition_label_key 的既有映射，原值以小号 mono 保留。不认识的取值显示 —，不猜等级。」

**05 X 射线通量 / X-RAY** · GOES · 近 6 小时 · 对数纵轴 · 示意样本
- 正文：「C 级3.0e-6 W/m²」
- 像素化 SVG 图形：「X 射线通量近 6 小时曲线：峰值 C9，末值 C3.0（示意样本）」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「10:20 UTC16:20 UTC X 10⁻⁴ M 10⁻⁵ C 10⁻⁶ B 10⁻⁷ A 10⁻⁸」
- 注记：「纵轴为 log10 通量；虚线为 A/B/C/M/X 级边界。」
- 注记：「曲线取 /api/xray 的 series（近 6 小时）；series 少于 2 点整块不出现。纵轴 log10 通量 −8…−4，虚线为 A/B/C/M/X 级边界；产品在标题右侧显示当前等级与通量。」

**06 太阳通量趋势 / SFI TREND** · NOAA SWPC · 近 12 个月 · 示意样本
- 正文：「96 01 103 02 111 03 124 04 136 05 142 06 135 07 128 08 121 09 113 10 108 11 118 12」
- 注记：「柱高按当月 SFI 线性归一；每根柱可聚焦（tabindex=0）并显示「月份：数值」提示。少于 2 个月整块不出现。」

**07 太阳活动指数 / INDEX MANUAL** · 5 条 · 名称 / 范围 / 含义 · 原文照录
- 卡片（5 张）：SFI 太阳通量 / SSN 太阳黑子数 / A 指数 / K 指数 等 5 项
- 注记：「名称 / 范围 / 含义逐字照录 core；范围尺只把原文里的数字画成刻度，方向键只摘「数值越高 / 越低」的判读方向，不表示实时读数。」

**并排面板（第 7 组）**

**08 传播条件分级 / SCALE** · 4 档 · 优秀 → 差 · 原文照录
- 条目行（4 条）：优秀 / 良好 / 一般 / 差
- 注记：「四档按 core 源顺序；当前等级见 01，本块不重复标「当前」。」

**09 太阳活动周期 / SOLAR CYCLE** · 约 11 年 · 3 条要点 · 原文照录
- 注记：「只表「约 11 年一个周期」的形状，不标当前周期位置。」
- 条目行（3 条）：太阳活动约 11 年一个周期，峰值年份 HF 高波段（10m/12m/15m）传播最佳。 / 低谷年份则依赖较低波段（40m/80m/160m）进行远距离通信。 / 地磁暴会使极区吸收增强、MUF 下降，同时可能带来极光散射通信机会。
- 注记：「三条按 core 源顺序；峰值 / 低谷 / 地磁暴标签只摘每条正文里的词。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_solar`（[pg_solar.js](../modern/s9/src/pages/pg_solar.js)）；对应重设计文档 [`s9-solar-page-redesign.md`](../modern/s9-solar-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`09` 的依据保持。

> 现代风参考要点：把「四个读数 + 一张 Kp 表 + 一条长警报 + 两张图 + 三块科普」改成一条从太阳盘到波段结论的读数链。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：四路各自空态：实时读数 — 与「实时数据暂不可用」；Kp「预报暂时取不到」/「数据里没有预报时段」；警报「当前无有效警报或数据暂不可用」；波段 / X 射线 / 趋势整块隐藏；不补 0

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/solar` 条目为 `custom: true`，页面文件 [`press/pages/solar.js`](press/pages/solar.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
