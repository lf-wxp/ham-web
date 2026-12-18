# PIXEL PRESS · 成就墙页面设计（`/achievements`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/achievements` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/achievements.js`](press/pages/achievements.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/achievements` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/achievements` |
| 注册表标题 | 成就墙 |
| 页头标题 | 成就墙 |
| 分组 / 签名 | 站点直链 / `board` |
| 现代风页面板 | `achievements` |
| 数据来源 | ham_web_core::achievements::{ACHIEVEMENTS（22 枚 × 名称 / 条件 / 图标）, AchStats, unlocked} · crates/app/src/achievements.rs · localStorage study-stats / 题库 JSON（覆盖率）/ daily-checkin / exam-history / daily-challenge / logbook / dxcc_wanted_done / bookmarks / morse-koch / achievements-unlocked / achievements-seen |
| 可得状态 | 本地存档 · 无需联网 |
| 空态策略 | 无任何本地记录 → 0 / 22，22 枚全部未解锁；achievements-unlocked 缺项 → 已解锁日期显示 —；achievements-seen 缺项只影响全局提示是否重放，不影响本页读数；题库未加载时覆盖率项按未解锁 |
| 页面实现 | [`press/pages/achievements.js`](press/pages/achievements.js) · [`../modern/s9/src/pages/achievements.js`](../modern/s9/src/pages/achievements.js) 的像素风重排 |

> 口径：只读本地存档与编译期常量，不写 URL / 不发请求；四族分组、A1–D3 陈列号、灯带、族计数、徽章环与提示样张是呈现派生。产品页未改。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 22 枚徽章（名称 / 条件 / 族） / 已解锁集合与解锁日期 / 已解锁数 / 总数 / 四族计数（呈现） / 22 格灯带（呈现） / 右下角新解锁提示 / 学习进度出口 | ham_web_core::achievements::{ACHIEVEMENTS（22 枚 × 名称 / 条件 / 图标）, AchStats, unlocked} · crates/app/src/achievements.rs · localStorage study-stats / 题库 JSON（覆盖率）/ daily-checkin / exam-history / daily-challenge / logbook / dxcc_wanted_done / bookmarks / morse-koch / achievements-unlocked / achievements-seen | 本地存档 · 无需联网 |
| 空态策略 | 无任何本地记录 → 0 / 22，22 枚全部未解锁；achievements-unlocked 缺项 → 已解锁日期显示 —；achievements-seen 缺项只影响全局提示是否重放，不影响本页读数；题库未加载时覆盖率项按未解锁 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | LEARNING / HONOR REGISTER |
| 主张（h1） | 成就墙 |
| 副题 | 随着学习与通联积累，逐步解锁里程碑 |
| 导语 / 边界说明 | — |
| 标签行 | 22 枚 · 4 族 / 本地判定 / 示意样本 |
| 页头操作 | 学习进度 → |
| 页头读数 | 22 枚 · 4 族 本地判定 示意样本 学习进度 → |

本页由 5 个结构块组成，主要面板：01 / A · 备考与答题 EXAMS & PRACTICE、02 / B · 坚持打卡 STREAKS & CHALLENGES、03 / C · 通联与 DX QSO · DXCC · GRIDS、04 / D · 收藏与 CW BOOKMARKS & CW、05 / 状态与提示 / STATES & TOAST。

**01 / A · 备考与答题 EXAMS & PRACTICE** · 7 枚 · 3 已解锁
- 条目行（7 条）：first-pass 首考合格 / exam-perfect 满分通关 / cover-50 题库过半 / cover-100 题库通关 等 7 项

**02 / B · 坚持打卡 STREAKS & CHALLENGES** · 4 枚 · 1 已解锁
- 条目行（4 条）：streak-7 连续打卡 7 天 / streak-30 连续打卡 30 天 / challenge-10 挑战达人 / challenge-30 挑战一整月

**03 / C · 通联与 DX QSO · DXCC · GRIDS** · 8 枚 · 3 已解锁
- 条目行（8 条）：log-1 第一条通联 / log-100 百次通联 / log-500 五百通联 / dxcc-1 首个 DXCC 等 8 项

**04 / D · 收藏与 CW BOOKMARKS & CW** · 3 枚 · 1 已解锁
- 条目行（3 条）：bookmark-10 收藏达人 / bookmark-50 收藏大师 / cw-copy CW 抄收

**05 / 状态与提示 / STATES & TOAST** · 右下角浮层 · 逐条队列
- 正文：「VIEWPORT · 右下角 / 队列逐条 B1 成就解锁 / UNLOCKED 连续打卡 7 天 连续 7 天有作答」
- 表格（3 列 × 5 行）：表头 状态 / 视觉 / 文本 / ARIA；样例行 已解锁 · 有记录 / 金环实底 · 金色「已解锁」 / 解锁于 2026-12-08 / 已解锁 · 无记录 / 同上，日期位为 — / 解锁于 —

## 3. 与 S9 参考页的关系

- 参考页面板：`achievements`（[achievements.js](../modern/s9/src/pages/achievements.js)）；对应重设计文档 [`s9-achievements-page-redesign.md`](../modern/s9-achievements-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「一面 22 格的平铺徽章墙」改成一面荣誉登记墙（HONOR REGISTER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：无任何本地记录 → 0 / 22，22 枚全部未解锁；achievements-unlocked 缺项 → 已解锁日期显示 —；achievements-seen 缺项只影响全局提示是否重放，不影响本页读数；题库未加载时覆盖率项按未解锁

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/achievements` 条目为 `custom: true`，页面文件 [`press/pages/achievements.js`](press/pages/achievements.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
