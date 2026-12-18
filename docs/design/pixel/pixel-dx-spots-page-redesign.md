# PIXEL PRESS · DX 实时热点页面设计（`/dx-spots`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/dx-spots` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/dx-spots.js`](press/pages/dx-spots.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/dx-spots` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/dx-spots` |
| 注册表标题 | DX 实时热点 |
| 页头标题 | DX 实时热点 |
| 分组 / 签名 | 工具与实时 / `board` |
| 现代风页面板 | `pg_dx_spots`（key `toolLive`） |
| 数据来源 | GET /api/spots（DXWatch r=50 · JsonCache 60s · MAX_SPOTS 50）· ham_web_core::dx_watch::{BANDS, MODES, Worked, Need, AlertSettings, AlertReason, alert_key, freq_label, mode_of_comment} · spot_bearing::{heading, sector_counts} · localStorage dx-alerts · logbook · data/i18n/{zh,en,es}/{radio,shell,exam,log}.json |
| 可得状态 | 需后端 · 可降级；筛选 / 需要度 / 6 m 方位 / 提醒设置本地可得，通知仅页面打开期间 |
| 空态策略 | 首次加载显示「正在获取实时热点…」；失败且无数据显示不可用 + 重试；接口成功但空显示「暂时没有实时 DX 报告」；筛选无命中显示「当前筛选下暂无报告，试试其他波段或模式。」；刷新失败且有旧数据时保留旧列表 |
| 接口 | /api/spots |
| 页面实现 | [`press/pages/dx-spots.js`](press/pages/dx-spots.js) · [`../modern/s9/src/pages/pg_dx_spots.js`](../modern/s9/src/pages/pg_dx_spots.js) 的像素风重排 |

> 口径：一次请求，不写 URL / 不发第二个请求；generation 防旧响应覆盖新响应。远端 spot 与本地日志分轨，需要度 / 关注 / 已联都是本地叠加，不是上游字段。0 频率显示破折号且不画波段 chip；服务端只从备注解析一处 RST，前端按原文两行显示备注。提醒开启才轮询，关注优先于 Need，同一呼号同一波段只提醒一次；页尾未登记自测 / 相关 / 溯源，来源说明是唯一外壳内容。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | spot 7 字段（spotter / freq_khz / dx / country / comment / rst / time），age 仅服务端排序 / 11 波段 / 5 模式 chip 筛选（PSK / 其他仅命中全部） / 对照本地日志的 Need 与「只看需要的（N）」 / 6 m 八方位汇总与行内方位依据（三态） / 提醒设置：新 DXCC / 新波段 / 关注呼号（空格或逗号分隔，支持 *） / 每 60 秒条件轮询 + 手动刷新 + 通知去重 / 点呼号记入日志（频率未知留空，OTHER → SSB） / 页尾 0 块：自测 0 / 相关 0 / 溯源未挂载 | GET /api/spots（DXWatch r=50 · JsonCache 60s · MAX_SPOTS 50）· ham_web_core::dx_watch::{BANDS, MODES, Worked, Need, AlertSettings, AlertReason, alert_key, freq_label, mode_of_comment} · spot_bearing::{heading, sector_counts} · localStorage dx-alerts · logbook · data/i18n/{zh,en,es}/{radio,shell,exam,log}.json | 需后端 · 可降级；筛选 / 需要度 / 6 m 方位 / 提醒设置本地可得，通知仅页面打开期间 |
| 空态策略 | 首次加载显示「正在获取实时热点…」；失败且无数据显示不可用 + 重试；接口成功但空显示「暂时没有实时 DX 报告」；筛选无命中显示「当前筛选下暂无报告，试试其他波段或模式。」；刷新失败且有旧数据时保留旧列表 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | DX / LIVE SPOTS |
| 主张（h1） | DX 实时热点 |
| 副题 | DX Cluster · 全球实时通联 |
| 导语 / 边界说明 | SCOPE远端 spot 与本地日志分轨：需要度、关注与「已联」是本地叠加，不是上游字段；点呼号会写入日志。 |
| 标签行 | LIVE · 远端只读 / LOCAL · 日志 / 提醒 / SIG · BOARD |
| 读法顺序 | 01 设筛选 → 02 读热点 → 03 看状态 |
| 页头右栏仪器 | 图示 / 图形：「结构示意：11 个可筛波段按顺序排列，6m 高亮；这不是实时频谱，也不是传播预测。」 |

本页由 3 个结构块组成，主要面板：01 筛选与提醒台 / CONTROLS、02 实时热点流 / LIVE SPOT STREAM。

**自由区块（无面板外壳）**
- 读数（4 项）：报告上限 条 / 可筛波段 个 / 模式 chip 个 / 自动刷新 秒

**01 筛选与提醒台 / CONTROLS** · 波段 · 模式 · 日志 · 提醒 · 6 m 条件块
- 正文：「四行开关都来自旧页：波段与模式只过滤列表，不改变读数；「只看需要的」只在日志非空时出现；提醒展开后才显示两个开关与关注呼号。chip 的选中态同时由文字、底色与 data-on 表达。 波段」
- 范围 / 筛选：全部（当前） / 160m / 80m / 40m / 30m / 20m 等 12 项
- 正文：「模式」
- 范围 / 筛选：全部（当前） / CW / SSB / FT8 / FT4 / RTTY
- 注记：「模式来自备注推断」
- 正文：「日志」
- 范围 / 筛选：只看需要的（2）
- 注记：「日志为空时整行不出现」
- 正文：「提醒」
- 范围 / 筛选：已开启：新 DXCC · 新波段 · 关注 2 个（当前）
- 注记：「展开面板可修改」
- 标签：出现新 DXCC 时通知 / 出现已联实体的新波段时通知
- 正文：「关注呼号（空格或逗号分隔，* 为通配符，如 VP8* 3Y0J */P）」
- 注记：「失焦或回车才提交；开启后页面每分钟自动刷新并发送浏览器通知（需允许权限）；同一呼号同一波段只提醒一次，关注命中优先于新 DXCC / 新波段。关闭页面后不再提醒。」
- 正文：「6 m 方向分布（以本台为原点） SIX METER SUMMARY · 仅选中 6 m 时出现」
- 范围 / 筛选：NE 1（当前） / E 1（当前） / NW 1（当前）
- 注记：「方位按 DXCC 实体中心算，属粗定位，大国内部的误差可达上千公里；备注里恰好有一个网格时才改用它，有两个以上或没有就不猜。这里只列已经出现的 spot，不是突发 E 层预报。」

**02 实时热点流 / LIVE SPOT STREAM** · 最多 50 条 · 示意样本 · 非实时
- 正文：「READY · 示意样本 50 / 50 SOURCE · DXWATCH / /api/spots」
- 操作：刷新
- 条目行（50 条）：CW 599 / FT8 -10 / SSB 59 / FN41<F2>EM63 FT8 Sent: -20 Rcvd: -05 等 50 项
- 条目行（2 条）：点击呼号记入日志：频率未知时留空待补，不写 0 MHz；模式无法识别时按 SSB 写入；成功走全局 Toast。 / 国家为空时按呼号前缀从内置 DXCC 表补齐；0 频率显示破折号且不画波段徽标；备注里的实体由服务端单层解码后按原文显示。

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_dx_spots`（[pg_dx_spots.js](../modern/s9/src/pages/pg_dx_spots.js)）；对应重设计文档 [`s9-dx-spots-page-redesign.md`](../modern/s9-dx-spots-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张卡里堆四行筛选 + 一列平铺 spot 行」改成一台热点值机台（SPOT DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：首次加载显示「正在获取实时热点…」；失败且无数据显示不可用 + 重试；接口成功但空显示「暂时没有实时 DX 报告」；筛选无命中显示「当前筛选下暂无报告，试试其他波段或模式。」；刷新失败且有旧数据时保留旧列表

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/dx-spots` 条目为 `custom: true`，页面文件 [`press/pages/dx-spots.js`](press/pages/dx-spots.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
