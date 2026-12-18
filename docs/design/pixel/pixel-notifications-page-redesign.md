# PIXEL PRESS · 通知中心页面设计（`/notifications`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/notifications` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/notifications.js`](press/pages/notifications.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/notifications` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/notifications` |
| 注册表标题 | 通知中心 |
| 页头标题 | 通知中心 |
| 分组 / 签名 | 工具与实时 / `board` |
| 现代风页面板 | `pg_notifications`（key `toolTrain`） |
| 数据来源 | 浏览器 Notification · dx-alerts · sat-watch · countdowns · push-subscription · /api/push/* |
| 可得状态 | 本地设置 · 权限 / 推送需浏览器与后端 |
| 空态策略 | 权限未授予 / 未订阅时保持各自状态，不预置在线状态 |
| 页面实现 | [`press/pages/notifications.js`](press/pages/notifications.js) · [`../modern/s9/src/pages/pg_notifications.js`](../modern/s9/src/pages/pg_notifications.js) 的像素风重排 |

> 口径：权限来自浏览器 Notification.permission；DX / 卫星开关与倒计时条数来自本机存储；推送状态是本机订阅记录，不校验服务端在线；订阅 / 退订走 /api/push/*，公钥优先 /api/push/vapid-public-key、回退 /push-config.json。页面没有通知历史、已读状态或标记已读；设计板不写存储、不发请求。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 浏览器通知权限 / 倒计时条数 / DX 热点开关与关注呼号 / 卫星过境开关 / 后台推送订阅与退订 | 浏览器 Notification · dx-alerts · sat-watch · countdowns · push-subscription · /api/push/* | 本地设置 · 权限 / 推送需浏览器与后端 |
| 空态策略 | 权限未授予 / 未订阅时保持各自状态，不预置在线状态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / NOTIFICATIONS |
| 主张（h1） | 通知中心 |
| 副题 | 集中管理浏览器通知权限与提醒开关 |
| 导语 / 边界说明 | SCOPE本页是提醒路由，不是通知收件箱：只管理权限与开关，不保存通知历史。 3 源 · 2 通道 · 4 开关 |
| 标签行 | LOCAL SETTINGS / 2 条通道 / 示意样本 |
| 页头右栏仪器 | 注记：「设置只存本机；推送订阅需浏览器与后端同时可用。」 |

本页由 2 个结构块组成，主要面板：01 投递通道 / DELIVERY、02 提醒路由 / ROUTES。

**01 投递通道 / DELIVERY** · 页面打开 · 页面关闭
- 正文：「01」
- 小标题：页面打开期间 浏览器通知权限
- 注记：「IN-PAGE / 浏览器通知」
- 正文：「未请求 由站内 watcher 判定并投递；未授权时静默跳过。 1 s 倒计时 30 s 卫星 / 每日 DX 仅该页」
- 操作：请求权限
- 注记：「提醒仅在页面打开期间生效；被系统拒绝后需在浏览器设置里手动开启。」
- 正文：「02」
- 小标题：页面关闭期间 后台推送
- 注记：「BACKGROUND / 后台推送」
- 正文：「未订阅 订阅后即使页面关闭也能收到每日学习提醒（由后端推送服务定时发送）。 仅每日学习提醒 需服务端 VAPID 状态存本机」
- 操作：订阅后台推送 / 退订
- 注记：「页面打开期间的每日提醒仍然生效，时间设在备考计划里。」
- 注记：「两条通道互不替代：浏览器通知只在页面打开时生效；后台推送只覆盖每日学习提醒。」

**02 提醒路由 / ROUTES** · 3 源 · 4 开关 / 2 开
- 正文：「来源触发条件开关 / 读数去设置」
- 条目行（3 条）：DX 热点提醒DX SPOTS / 卫星过境提醒SATELLITE / 倒计时提醒COUNTDOWN
- 注记：「四个开关即时写入本机；未授权时不会弹出系统通知。开关只决定「要不要提醒」，不改变来源页的数据与设置。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_notifications`（[pg_notifications.js](../modern/s9/src/pages/pg_notifications.js)）；对应重设计文档 [`s9-notifications-page-redesign.md`](../modern/s9-notifications-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「五张同款设置卡」改成一台提醒路由台（ALERT ROUTER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：权限未授予 / 未订阅时保持各自状态，不预置在线状态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/notifications` 条目为 `custom: true`，页面文件 [`press/pages/notifications.js`](press/pages/notifications.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
