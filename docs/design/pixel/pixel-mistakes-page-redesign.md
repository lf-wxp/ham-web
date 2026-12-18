# PIXEL PRESS · 错题本 · 待排查页面设计（`/mistakes`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/mistakes` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/mistakes.js`](press/pages/mistakes.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/mistakes` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/mistakes` |
| 注册表标题 | 错题集 |
| 页头标题 | 错题本 · 待排查 |
| 分组 / 签名 | 备考闭环 / `browse` |
| 现代风页面板 | `mistakes` |
| 数据来源 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/mistakes.js`](press/pages/mistakes.js) · [`../modern/s9/src/pages/mistakes.js`](../modern/s9/src/pages/mistakes.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 备考闭环 / BROWSE |
| 主张（h1） | 错题本 · 待排查 |
| 副题 | 答错自动入本 · SM-2 自适应间隔 · 连对 3–5 次移出；图表只画真实派生数据，点一下即可筛下方列表 |
| 导语 / 边界说明 | — |
| 标签行 | 32 条记录 |
| 页头操作 | 开始自适应复习 |
| 页头右栏仪器 | 读数（2 项）：待排查 32条 / 今日待复习 3题；横向柱条（6 项 · 薄弱分类 / 题）：法规与执照 8 / 频率划分 6 / 操作规范 5 / 设备与测量 5 等 6 项；注记：「点分类或柱条筛下方列表；SM-2 自适应间隔。」 |

本页由 5 个结构块组成，主要面板：筛选 / 分类 · 题库 · 待复习、复习前瞻 / 未来 7 天待复习、薄弱分类 / category_counts、归因热力 / 域 × 知识点、待排查题目卡 / MistakeRecord。

**筛选 / 分类 · 题库 · 待复习** · 对应 category_counts / bank / due_ms
- 条目行（2 条）：全部法规频率操作设备天线传播BANK ABANK BBANK C 全部记录 只看待复习 / 3 条示例 / 共 32 条 · 按最近答错排序

**复习前瞻 / 未来 7 天待复习** · 横轴日期（天）· 纵轴待复习题数（题）· due_timeline(now, 7)
- 卡片（2 张）：11-17 今天 / 点柱 → 按该日 due_ms 筛下方记录

**并排面板（第 3 组）**

**薄弱分类 / category_counts** · 单位：题 · 点分类筛列表
- 条目行（6 条）：法规与执照8 / 频率划分6 / 操作规范5 / 设备与测量5 等 6 项
- 注记：「真实站点唯一「图表→列表」联动：set_filter(key) 后重置分页。红/告警色不表示数量多，只表示到期与难度档。」

**归因热力 / 域 × 知识点** · 格色 = TopicAgg.mistakes 的 heat_level 0–4 档
- 条目行（7 条）：域 / 频段划分 / 执照等级 / 操作规范 等 7 项
- 注记：「法规」
- 热力格（6 格，6 列）：「法规 频段划分 9 题」
- 注记：「频率」
- 热力格（6 格，6 列）：「频率 频段划分 12 题」
- 注记：「设备」
- 热力格（6 格，6 列）：「设备 频段划分 3 题」
- 注记：「传播」
- 热力格（6 格，6 列）：「传播 频段划分 0 题」
- 注记：「少」
- 注记：「多」

**待排查题目卡 / MistakeRecord** · 3 条示例 · 与收藏 / 浏览同题目卡，追加我的选择与复习进度 · 示意样本
- 操作：加载更多

**自由区块（无面板外壳）**
- 注记：「字段口径：我的答案 = record.my_answer、错次 = wrong_count、连对 = streak / target_streak、难度由 ease 分档、间隔 = interval_days、到期日来自 due_ms、考点正确率由 study-stats 派生…」

## 3. 与 S9 参考页的关系

- 参考页面板：`mistakes`（[mistakes.js](../modern/s9/src/pages/mistakes.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/mistakes` 条目为 `custom: true`，页面文件 [`press/pages/mistakes.js`](press/pages/mistakes.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
