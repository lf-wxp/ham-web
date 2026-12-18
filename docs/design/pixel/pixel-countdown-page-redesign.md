# PIXEL PRESS · 倒计时与提醒页面设计（`/countdown`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/countdown` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/countdown.js`](press/pages/countdown.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/countdown` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/countdown` |
| 注册表标题 | 倒计时 |
| 页头标题 | 倒计时与提醒 |
| 分组 / 签名 | 工具与实时 / `log` |
| 现代风页面板 | `pg_countdown`（key `toolTrain`） |
| 数据来源 | countdowns（localStorage · CountdownList / CountdownEvent）· 浏览器 Notification |
| 可得状态 | 本地条目 · 默认可为空 |
| 空态策略 | 暂无倒计时条目 |
| 页面实现 | [`press/pages/countdown.js`](press/pages/countdown.js) · [`../modern/s9/src/pages/pg_countdown.js`](../modern/s9/src/pages/pg_countdown.js) 的像素风重排 |

> 口径：倒计时来自用户录入与站内「加入提醒」，不预置日期或剩余时间；设计板不写本地存储。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 本地条目（标题 / 目标时间） / 剩余时间（N 天 HH:MM:SS / HH:MM:SS / 已到期） / 新增与删除 / 到期通知（每条一次） | countdowns（localStorage · CountdownList / CountdownEvent）· 浏览器 Notification | 本地条目 · 默认可为空 |
| 空态策略 | 暂无倒计时条目 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 工具与实时 / LOG |
| 主张（h1） | 倒计时与提醒 |
| 副题 | 考试日期 · 执照到期 · 活动提醒；到期时用浏览器通知提醒一次 |
| 导语 / 边界说明 | — |
| 标签行 | LOCAL DATA / 每秒刷新 / 示意样本 |
| 页头右栏仪器 | 注记：「条目只存本机 countdowns，不登录也能用。」 |

本页由 4 个结构块组成，主要面板：A 类操作证考试、条目 / ENTRIES、新增 / NEW、提醒 / NOTIFY、状态样例 / STATES。

**A 类操作证考试**
- 注记：「最近一场 / NEXT」
- 小标题：A 类操作证考试
- 标签：5 天后
- 正文：「2026-12-20周日 · 09:00」
- 注记：「剩余 / REMAIN」
- 正文：「5天21:00:00」
- 正文：「4条总数 3未到期 1已到期」
- 注记：「按目标时间升序 · 每秒刷新 · 到期通知每条一次」

**并排面板（第 2 组）**

**条目 / ENTRIES** · 4 条 · 按目标时间升序
- 正文：「标题目标时间剩余操作 进行中3」
- 条目行（3 条）：A 类操作证考试最近 / 本地中继台网例会 / 执照到期换证
- 正文：「已到期1」
- 条目行（1 条）：CQ WW DX SSB
- 注记：「到期后条目仍留在列表，直到手动删除；「最近一场」取目标时间晚于当前时间的第一条。」

**新增 / NEW** · 写入本机
- 正文：「标题」
- 条目行（2 条）：目标日期 / 目标时间
- 操作：添加
- 注记：「标题与日期都填了才写入；留空点击不新增。日期 + 时间就是通知的时刻。」
- 注记：「竞赛日历 / 活动 / 执照申办的「加入提醒」也写这张表，标题形如「竞赛：…」「活动：…」「执照到期」。」

**提醒 / NOTIFY** · 浏览器通知 · 全局 watcher
- 对照 / 词条（4 条）：触发 / 送达 / 内容 / 频次
- 注记：「提醒由全局 watcher 发送，本页没有独立开关；标签页关掉时不会补发。」

**状态样例 / STATES** · 空列表 · 不足一天 · 全部到期 · 表单未填
- 条目行（4 条）：暂无倒计时，添加一个目标时间吧。 / 09:30:00 / 已到期 / 标题与日期都为空
- 注记：「以上为状态示意，不是业务读数。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_countdown`（[pg_countdown.js](../modern/s9/src/pages/pg_countdown.js)）；对应重设计文档 [`s9-countdown-page-redesign.md`](../modern/s9-countdown-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「一张录入卡 + 一串同款行」改成一台时间台账（TIME LEDGER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：暂无倒计时条目

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/countdown` 条目为 `custom: true`，页面文件 [`press/pages/countdown.js`](press/pages/countdown.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
