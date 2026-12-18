# PIXEL PRESS · 听题模式页面设计（`/listen`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/listen` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/listen.js`](press/pages/listen.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/listen` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/listen` |
| 注册表标题 | 听题模式 |
| 页头标题 | 听题模式 |
| 分组 / 签名 | 备考闭环 / `practice` |
| 现代风页面板 | `pg_listen`（key `examPractice`） |
| 数据来源 | public/questions/{A,B,C}.json · data::load_bank · print_sheet::load_items（错题集 / 收藏集）· listen-settings（本机 / 账号同步） |
| 可得状态 | 本地题库 + 浏览器语音合成 · 离线可用 |
| 空态策略 | 题源为空 → 「这里还没有题目。」；浏览器不支持语音合成 → 告警并禁用播放 |
| 页面实现 | [`press/pages/listen.js`](press/pages/listen.js) · [`../modern/s9/src/pages/pg_listen.js`](../modern/s9/src/pages/pg_listen.js) 的像素风重排 |

> 口径：只读题库 / 本地集合与设置；不写作答 / 统计 / 错题本；语音合成由浏览器提供，不支持时禁用播放。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 题源（A/B/C/错题/收藏） / 播放进度与阶段 / 语速 / 思考时间 / 随机 / 解析 / 各题源播放位置 | public/questions/{A,B,C}.json · data::load_bank · print_sheet::load_items（错题集 / 收藏集）· listen-settings（本机 / 账号同步） | 本地题库 + 浏览器语音合成 · 离线可用 |
| 空态策略 | 题源为空 → 「这里还没有题目。」；浏览器不支持语音合成 → 告警并禁用播放 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EXAM / LISTEN RECEIVER |
| 主张（h1） | 听题模式 |
| 副题 | 自动朗读题干与选项，停顿思考后读出答案，适合通勤路上免手刷题。 |
| 导语 / 边界说明 | — |
| 标签行 | BROWSER SPEECH / SETTINGS SAVED |
| 页头右栏仪器 | 读数（2 项）：已答 8题 / 答对 6题；S 表 / 仪表：听辨正确率 S7（13 格，合格线 S9） · 「播放后判别选项；可重听不限次数」；范围 / 筛选：播放题目（当前） / 重听 / 下一题；注记：「听音选答案，题目与解析在纸面。」 |

本页由 4 个结构块组成，主要面板：接收机 / LISTEN RECEIVER、题面 / CURRENT ITEM、调谐 / TUNING、状态 / STATES。

**接收机 / LISTEN RECEIVER** · A 类 · 35 题 · 板内固定在「朗读解析」阶段
- 注记：「题源 / SOURCE」
- 范围 / 筛选：A 类（当前） / B 类 / C 类 / 错题集 / 收藏集
- 注记：「随机顺序 / SHUFFLE」
- 正文：「关」
- 读数（2 项）：NOW PLAYING / 正在播放 12 / 题目 —
- 操作：上一题 / 暂停 / 下一题
- 正文：「位置已保存 · 顺序模式」
- 注记：「顺序模式记住位置；随机顺序不记。」

**题面 / CURRENT ITEM** · 只读 · 不记作答 · 答案已公布
- 正文：「P 1.1.1 无线电管理法规体系 / Q 12 A 类 · 多选 我国专门针对无线电管理的行政法规及其制定机构是：」
- 条目行（4 条）：《中华人民共和国无线电管理条例》 / 《中华人民共和国无线电管理办法》 / 国务院和中央军委 / 工业和信息化部
- 正文：「正确答案：A, C」
- 注记：「解析 / EXPLAIN」
- 正文：「本题是「文件 + 制定机构」双问组合题：A 是条例名称，C 是制定机构；B 名称不规范，D 是执行机构。」

**调谐 / TUNING** · 改动即时保存 · 下一题生效
- 条目行（3 条）：语速 / SPEED / 思考时间 / THINK / 朗读解析 / EXPLAIN
- 注记：「设置与播放位置自动保存；登录账号后随备份同步。 暂停后再次开始，从本题开头重读。 锁屏后部分手机会暂停朗读，建议保持屏幕常亮。」

**状态 / STATES** · 默认进入已暂停 · 暂停后从本题开头重读
- 表格（5 列 × 8 行）：表头 状态 / 阶段轨 / 题面 / 主按钮 / 说明；样例行 已暂停（初始） / — / 答案隐藏 / 开始听题 / 位置已保存；再次开始从本题开头重读 / 朗读题目 / 01 进行中 / 答案隐藏 / 暂停 / 题干与选项逐段朗读
- 注记：「阶段轨是播放状态，不是可拖动进度；暂停后不保留阶段位置。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_listen`（[pg_listen.js](../modern/s9/src/pages/pg_listen.js)）；对应重设计文档 [`s9-listen-page-redesign.md`](../modern/s9-listen-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「四行零散设置 → 题卡 → 三个按钮 → 一行小字」改成一台听题收信机（LISTEN RECEIVER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：题源为空 → 「这里还没有题目。」；浏览器不支持语音合成 → 告警并禁用播放

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/listen` 条目为 `custom: true`，页面文件 [`press/pages/listen.js`](press/pages/listen.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
