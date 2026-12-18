# PIXEL PRESS · 通联竞赛页面设计（`/contest`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/contest` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/contest.js`](press/pages/contest.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/contest` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/contest` |
| 注册表标题 | 通联竞赛 |
| 页头标题 | 通联竞赛 |
| 分组 / 签名 | 传播与设备 / `log` |
| 现代风页面板 | `pg_contest`（key `operating`） |
| 数据来源 | crates/app/src/pages/contest/{contest_page,countdown_section}.rs · data/i18n/{zh,en,es}/contest.json · data/knowledge-i18n/{en,es}/contest.json（兜底）· topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 + 本机月份 / UTC 时钟 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 7 站 / 10 个开赛日 / 5 条要点恒非空（页面内常量）；倒计时到点显示「已开赛」；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/contest.js`](press/pages/contest.js) · [`../modern/s9/src/pages/pg_contest.js`](../modern/s9/src/pages/pg_contest.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；7 站、10 个开赛日与 5 条要点逐字照录页面常量（不在 crates/core），中文经 data/i18n 词典反向索引（知识库词典兜底）。赛季轨道、季度分组、倒计时条、12 格 start 条与摘词 tag 是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不引用 crates/core/src/contest.rs 的记分模板、乘数或场次存档。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 7 站竞赛（名称 / 月份 / 说明 + start 月份） / 10 个开赛日（名称 / 月 / 日 / 说明） / 下一站按月判定（第一个 ≥ 本月的 start 月） / 最近开赛日与 60 秒倒计时（UTC） / 5 条参赛要点 / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 1 条（路由入口） | crates/app/src/pages/contest/{contest_page,countdown_section}.rs · data/i18n/{zh,en,es}/contest.json · data/knowledge-i18n/{en,es}/contest.json（兜底）· topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 + 本机月份 / UTC 时钟 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 7 站 / 10 个开赛日 / 5 条要点恒非空（页面内常量）；倒计时到点显示「已开赛」；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | OPERATING / CONTEST ALMANAC |
| 主张（h1） | 通联竞赛 |
| 副题 | CQ WW · WPX · IARU · ARRL |
| 导语 / 边界说明 | 只做赛历与参赛要点：下一站是哪一站、全年七站怎么排、开赛前记住什么。竞赛录入 / 通联日志 / Cabrillo 分别属于 /contest-log、/log、/cabrillo；本页不录入、不计分、不提醒。 |
| 标签行 | LOCAL MONTH · 本机月份 / SIG · LOG |
| 页头右栏仪器 | 正文：「赛历结构 / STRUCTURE静态 7站竞赛 10个开赛日 8个有赛月份 5条要点」；注记：「7 站取 CONTESTS；10 个开赛日取 UPCOMING；8 个有赛月份取 start 并集；5 条要点取 CONTEST_TIPS。」 |

本页由 5 个结构块组成，主要面板：下一个竞赛、02 赛季轨道 / SEASON RAIL、03 发令表 / START LIST (UTC)、04 全年竞赛 / SEASON ROSTER、05 参赛要点 / FIELD NOTES。

**下一个竞赛**
- 正文：「01」
- 小标题：下一个竞赛
- 正文：「NEXT CONTEST / FIRST START 静态快照 · 2026-01-05 08:00 UTC 08:00UTC」
- 注记：「下一站 · 按月判定 / BY MONTH」
- 小标题：ARRL DX
- 正文：「02 / 12 下一场：ARRL DX（2 月） 约 1 个月后举行。 仅与 DXCC 实体通联计分。」
- 标签：下一届 2 月 / 约 1 个月后 / 第 01 / 07 站
- 注记：「旧页「下一个竞赛」只按月比较 start：取第一个 ≥ 本月的开赛月，跨年则回到第一站。这里保留同一口径，不把日期塞进这个判断。」
- 正文：「最近开赛日 / FIRST STARTD-39 CQ WPX RTTY 2 月 14 日 · RTTY 模式，交换序号 39天16时」
- 注记：「按 UPCOMING 首条与此刻 UTC 计算；产品页每分钟刷新。设计板冻结在 2026-01-05 08:00 UTC，所以读数是 39 天 16 时。」
- 注记：「旧页把「下一个竞赛」（按月）与「未来赛事倒计时」（按日）分成两张卡；新页并排保留两个口径：左卡回答「这个月算哪一站」，右卡回答「最近哪天开赛」。两套读数不互相改写。」

**02 赛季轨道 / SEASON RAIL** · 12 个月 · 8 个月有赛事 · 10 个开赛月
- 条目行（12 条）：1 月 / 2 月 / 3 月 / 4 月 等 12 项
- 注记：「开赛月 本月 下一站 短名是呈现标签，全名见 04；4 个月没有开赛，保留空档。」
- 注记：「月份刻度取 CONTESTS 的 start：CQ WW 与 CQ WPX 各两个场次，其余每站一个，共 10 个开赛月、8 个有赛月份。轨道只表达「哪个月有赛」，不表达日期、时长、报名或成绩。」

**03 发令表 / START LIST (UTC)** · 10 个开赛日 · 本机 UTC 时钟 · 每分钟刷新
- 条目行（10 条）：02 / 02 / 03 / 05 等 10 项
- 注记：「日期按 2026 赛季常见规则推算（UTC 为准），具体以主办方公告为准。」

**04 全年竞赛 / SEASON ROSTER** · 7 站 · 按下一届所在季度 · 稳定排序
- 卡片（4 张）：ARRL DX / ARRL Field Day / IARU HF 锦标赛 / CQ WW
- 注记：「季度只按「下一届所在月」分组：Q1 1–3 月、Q2 4–6 月、Q3 7–9 月、Q4 10–12 月。站序仍按 (wait, month) 稳定排序，与旧页「全年竞赛日历」一致；卡片底部的 12 格只标 start 月份，橙色格 = 全站下一站的开赛月，蓝色格 = 该站其余…」

**05 参赛要点 / FIELD NOTES** · 5 条 · 原文照录 · 摘词只作索引
- 条目行（5 条）：竞赛中「TEST」表示比赛，呼叫用「CQ CONTEST」或「CQ TEST」。 / 「UP 5」表示在发射频率上方 5kHz 守听，回答前先听清对方守听频率。 / 参加竞赛应及时提交日志（常用 Cabrillo 格式），以便对方确认通联有效性。 / 交换内容常见：信号报告 + 序号 / 分区 / 年龄等，须遵守竞赛规则。 等 5 项
- 注记：「五条正文逐字取产品文案；TEST / UP 5 / CABRILLO / EXCHANGE / B4 / WKD 都是从正文里摘出的词，不是新步骤、术语表或检查项。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_contest`（[pg_contest.js](../modern/s9/src/pages/pg_contest.js)）；对应重设计文档 [`s9-contest-page-redesign.md`](../modern/s9-contest-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「四张等权说明卡」改成一座竞赛发令台（CONTEST START DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：7 站 / 10 个开赛日 / 5 条要点恒非空（页面内常量）；倒计时到点显示「已开赛」；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/contest` 条目为 `custom: true`，页面文件 [`press/pages/contest.js`](press/pages/contest.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
