# S9 · 学习报告页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品落地**。描述 `/report` 在 S9 CONSOLE 视觉语言下的重新设计；**已按 §7.1 落入设计板**（`docs/design/modern/s9/src/pages/pg_report.js` 页面级板 + `s9-report-*` 页面专属样式 + `/report` 数据契约覆盖）。**现代风产品页已按 §7.2 落地**（`crates/app/src/pages/report/`，复用 `kit_modern::ModernReadoutRow` / `ModernScaleMeter` 等通用件），像素风保留旧版式。
> **功能基线**：`crates/app/src/pages/report.rs` 的现行全部功能——页头、6 项学习读数、通联统计口径下拉、2 项通联读数、导出 PNG、本地数据说明；逐项对照见 §4.0。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；取值以源码为准（规范 §1.3）。
> **数据基线**：本地 `study-stats` / `daily-checkin` / `mistake-book` / 收藏（`bookmarks`）/ 成就（`achievements-unlocked`）/ 通联日志；不新增存储 key、后端接口或写操作。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范。本文的 `s9-*` 类名、S9 token 与 `S9.*` 运行时**不进入产品代码**（规范 §1.1）；产品侧若落地，按 §7.2 换成 `md-*` / `ui::*`。

---

## 0. 结论速览

把「6 张等权学习卡 + 口径下拉 + 2 张等权通联卡 + 一张导出按钮卡」改成一张**学习总账（LEARNING DOSSIER）**：

1. **一个报告封面**：眉标、标题、副标题、`累计至今` / `LOCAL DATA` 标签，加一句由现有 8 个读数组成的导语；打开页面先读到「总共学了多少、准不准、有没有坚持」。
2. **三章而不是九张卡**：`01 学习读数`、`02 通联统计`、`03 签发`。每章一块面板，章内用 1px 分隔线和同一把读数尺，不再用 8 个独立边框切碎同一份报告。
3. **学习读数分主次**：`累计作答 / 正确率 / 连续打卡` 三个主读数占第一带；`当前错题 / 收藏题目 / 解锁成就` 三个存量读数占第二带。正确率用一条 0–100 量条表示，它是本页唯一的数据图形。
4. **统计口径回到它该在的地方**：现有 `StatsScopeSelect` 移进 `02 通联统计` 的章头，只影响通联两项；学习读数在章头明写「累计口径、不受通联口径影响」。
5. **导出变成「签发」**：把整页唯一实心橙按钮放进 `03 签发`，先写明卡片包含什么、范围、文件名称与当前通联口径，再导出；不再是一个没有上下文的通栏按钮。
6. **零值有解释**：没有作答时正确率显示 `—` 而不是 `0%`；没有通联时通联两项显示 0 并说明「学习读数不受影响」；报告仍可导出。

一句话：**从「八张卡各报一个数」变成「先读结论、再看学习与通联两本账、最后签发一张 PNG」；数据一条不多，筛选仍只有一个，写操作仍然没有。**

---

## 1. 设计目标与现状诊断

### 1.1 现行功能清单（唯一基线）

| 功能 | 现行实现 | 数据 / 状态 | 新落点 |
| --- | --- | --- | --- |
| 页头 | `PageHeader`：标题「学习报告」、副标题「本地数据汇总 · 可导出 PNG」 | `set_title("learning.study-report")`（`report.rs:56`） | HEAD |
| 累计作答 | `stats.total.answered` | `study-stats`，累计 | 01 主读数 |
| 正确率 | `correct / answered × 100`，四舍五入为整数；无作答时为 0 | `study-stats`，累计 | 01 主读数 + 量条 |
| 连续打卡 | `daily-checkin.streak` | `daily-checkin`，当前每日一题打卡连续天数 | 01 主读数 |
| 当前错题 | `study::load_book().records.len()` | `mistake-book`，当前累计 | 01 次读数 |
| 收藏题目 | `store::load_bookmarks().len()` | 收藏集合，当前 | 01 次读数 |
| 解锁成就 | `achievements::unlocked_count()` | 成就派生，当前 | 01 次读数 |
| 统计口径 | `StatsScopeSelect`：全部 / 某台站 / 某操作员；只有多个台站或多个操作员时才渲染 | `SCOPE_KEY = "log-stats-scope"`，全站共用（`stats_scope_select.rs:46-111`） | 02 章头 |
| 通联记录 | `scoped_log_entries(scope).len()` | 通联日志，按口径过滤 | 02 主读数 |
| DXCC 实体 | `AwardProgress::from_entries(entries).dxcc.worked.len()` | 通联日志，按口径过滤 | 02 主读数 |
| 导出 PNG | `render_report_card(&ReportData)` → `download(..., "study-report.png")`；失败 Toast | 现有 canvas，600×800 | 03 签发 |
| 本地数据说明 | 「报告基于本地数据生成，仅保存在浏览器中，不上传任何信息。」 | 现有词条 `learning.the-report-is-generated` | 03 签发 |
| 页面入场 | 根节点 `animate-in fade-in slide-in-from-bottom-2` | 现有页面动效 | HEAD / 01 / 02 / 03 错峰 |
| 响应式 | 学习卡 2 列 → `sm` 3 列；通联卡 2 列；导出卡通栏 | Tailwind 网格 | 见 §2.4 / §6.1 |

> **实测环境**：3000 端口 trunk 热更新，`http://127.0.0.1:3000/report`。当前种子数据只有一个台站 / 一个操作员，所以页面上的口径下拉不渲染；这是 `stats_scope_select.rs:65` 的既有行为，不是本页缺控件。

### 1.2 旧页面的结构问题

| # | 问题 | 证据（现行实现 / 实测） | 造成的影响 |
| --- | --- | --- | --- |
| P1 | **八项读数等权，没有主次** | `report.rs:74-81` 的 `stat` 闭包只有一种卡片样式；`report.rs:90-97` 六个、`report.rs:100-103` 两个，全部 `p-4 text-center` | 「累计作答 6」与「收藏题目 0」一样重；打开页面不知道先看哪个数 |
| P2 | **口径下拉悬在两段卡片之间，像整页筛选器** | `report.rs:99-103` 把 `StatsScopeSelect` 直接插在 6 卡和 2 卡之间；它实际只过滤下面两项（`stats_scope_select.rs:29-40`、`report.rs:61-62`） | 用户会以为它同时过滤上面六项学习读数；切换后上面不变，像失效 |
| P3 | **两种口径没有视觉边界** | 六项学习读数是累计；通联两项按口径；导出卡片只写「累计至今」（`share_score.rs:495`），不写通联口径 | 导出的 QSO / DXCC 可能是一个台站的，但卡片看起来像全站累计 |
| P4 | **导出没有上下文** | `report.rs:105-117` 只有一个通栏按钮 + 一行小字；不说明卡片包含哪些数、范围、文件名、当前口径 | 用户点之前不知道会得到什么；桌面 1136px 宽的通栏卡也过重 |
| P5 | **没有零值 / 空态** | 无作答时 `correct_rate` 为 0，页面显示 `0%`；导出按钮照常可用 | 分不清「没练过」「0% 正确率」「读取失败」；0% 被误读成掌握程度 |
| P6 | **页面是卡片堆，不是报告** | 有数据时 6 + 2 + 1 = 9 个带边框对象；1440×900 实测六张卡 371×83、两张卡 562×83、导出卡 120 高，整页正好 900 高 | 宽屏两侧留白，读数之间没有共享的尺子；像仪表盘而不是一份可读的报告 |
| P7 | **语义与无障碍偏弱** | 八组「数字 + 标签」都是 `div`，没有分组 / 定义列表；口径下拉的条数变化没有播报；正确率只是文本 | 读屏用户听到一串数字和标签，不知道哪六项属于学习、哪两项属于通联；切换口径后不知道结果变了 |
| P8 | **窄屏首屏全是卡片** | 390×844 实测六张卡 165×83 排三行（y=153→425），通联卡 y=449，导出卡 y=555；整页 929 高 | 标题之后先读三行同构卡片，报告的主次完全靠用户自己归纳 |

补充事实：`daily-checkin` 的 `streak` 由首页「每日一题」更新（`daily_question.rs:39-52`，UTC 日期），不是「有作答的天数」；周报页的连续打卡来自 `study-daily` 的作答回溯，两者同名不同义。本页必须把这一点写清楚，不能继续用一个裸「连续打卡」让人猜。

### 1.3 五条设计原则

| # | 原则 | 在本页的落地 |
| --- | --- | --- |
| G1 | **先结论，后细节** | 封面导语 → 01 三个主读数 → 01 三个存量读数 → 02 通联 → 03 签发 |
| G2 | **口径写在分区头** | 01 章头写「累计口径 · 不受通联口径影响」；02 章头放统计口径控件；03 写明卡片范围与通联口径 |
| G3 | **一张报告，三章** | 三块面板 + 一个封面；章内用 1px 分隔线共用一把尺，不再用 8 个独立卡片 |
| G4 | **行动色只给一个 CTA** | 整页唯一实心橙是「导出报告 PNG」；正确率量条用蓝；其余读数用前景色 / 灰 |
| G5 | **数据一条不多** | 仍只有 8 项读数、1 个口径控件、1 个导出动作；不新增图表、列表、详情、写操作或网络请求 |

### 1.4 刻意不做的事

- **不新增读数**：不做「累计答对题数」「近期正确率」「分类正确率」「最近模拟考」「学习时长」；这些不在现行 `/report` 上。
- **不新增筛选**：不做题库 / 日期 / 分类筛选；统计口径仍是唯一的筛选控件，且只作用于通联两项。
- **不做列表 / 详情**：没有「最近记录」「报告历史」「卡片预览」；八项读数与一张导出卡就是全部内容。
- **不做跳转入口**：不把「当前错题」链到 `/mistakes`、不把「收藏题目」链到书签、不把「DXCC 实体」链到地图；现行页面没有这些链接，本方案不借重设计偷偷加导航。
- **不做分享 / 复制**：现行 `/report` 只有下载 PNG；复制图片与系统分享是 `/weekly` 的能力，不复制过来。
- **不做写操作**：不补打卡、不清零、不设置目标、不生成历史快照。
- **不改统计定义**：正确率、连续打卡、错题数、收藏数、成就数、QSO / DXCC 的口径全部沿用；只改呈现与说明。
- **不改导出卡片画面**：仍是现有 600×800 白底、青色顶条的 canvas 卡片；本方案只改触发入口、说明与页面文案。
- **不落产品页**：产品页仍是旧版；本轮只落设计板，不把 `s9-report-*` 搬进 `crates/app/`。

---

## 2. 信息架构与版式

### 2.1 分区表

| 区 | 名称 | 目的 | 包含模块 | 默认状态 |
| --- | --- | --- | --- | --- |
| HEAD | 报告封面 / MASTHEAD | 定位、范围、先给一句结论 | 眉标、标题、副标题、`累计至今` / `LOCAL DATA` 标签、导语 | 常驻，不吸顶 |
| A | 01 学习读数 / STUDY READINGS | 读学习总量、质量与连续性 | 3 个主读数（作答 / 正确率 / 打卡）+ 3 个存量读数（错题 / 收藏 / 成就）+ 口径注 | 展开；零值时有紧凑说明 |
| B | 02 通联统计 / LOGBOOK | 读通联规模与 DXCC 宽度 | 统计口径控件、QSO / DXCC 两项读数、口径注 | 展开；无通联时两项显示 0 + 说明 |
| C | 03 签发 / ISSUE | 把报告带走 | 卡片内容 / 范围 / 文件说明、导出按钮、本地数据说明 | 展开；零数据也可导出 |
| D | 零值 / 口径边界 | 解释 0、`—` 与失效口径 | 01 的正确率空态、02 的无通联说明、失效口径回退 | 按数据出现，不单独占一块面板 |

**页面没有独立筛选区**：只有 02 章头的统计口径控件，且只影响通联两项。**页面没有列表、分页、详情页、弹层、写操作**；03 的「卡片内容 / 范围 / 文件」是三行静态说明，不是可点列表。

### 2.2 桌面版式（≥1024px，版心 1200px）

```text
┌ HEAD ────────────────────────────────────────────────────────────────────────────┐
│ LEARNING / STATION DOSSIER                              [累计至今] [LOCAL DATA]  │
│ 学习报告                                                                          │
│ 本地数据汇总 · 可导出 PNG                                                          │
│ 累计作答 6 题，正确率 33%，连续打卡 2 天；通联记录 6 条，DXCC 实体 6 个。            │
├ 01 / 学习读数 / STUDY READINGS ──────────────────────────────────────────────────┤
│ 累计作答                 正确率                    连续打卡                        │
│ 6                        33%                       2 天                            │
│                          ▬▬▬▬▬▬▭▭▭▭▭▭▭▭ 0–100%                                 │
├──────────────────────────────────────────────────────────────────────────────────┤
│ 当前错题 8               收藏题目 0                解锁成就 1                       │
│                                                                                  │
│ 累计口径；正确率 = 答对 ÷ 作答；连续打卡来自每日一题打卡，不是有作答的天数。           │
├ 02 / 通联统计 / LOGBOOK (7) ───────────────────────┬ 03 / 签发 / ISSUE (5) ────────┤
│ 统计口径 [全部 ▾]                                  │ 卡片内容   6 项学习 + 2 项通联 │
│                                                    │ 范围       累计至今            │
│ 6                          6                       │                               │
│ 通联记录                   DXCC 实体                │ [导出报告 PNG]                │
│                                                    │ study-report.png              │
│ 学习读数不受口径影响；通联两项与日志页 / 统计页 /    │ 通联两项按当前口径（全部）导出；│
│ DXCC 地图共用同一口径。                             │ 本地生成，不上传任何信息。     │
└────────────────────────────────────────────────────┴───────────────────────────────┘
```

栅格与间距：

- 版心 `--page-max: 1200px`；S9 页面不写 `max-w-*` / 自造居中容器。产品落地时宽度只由 `PageHeader` / `PageContainer` 与 `--page-max` 决定，不搬 1200。
- 页面纵向：页头下缘 → 01 18px；01 → 02/03 18px；面板内头 44px、体 16px。
- 01 是整宽面板；内部「主读数带 / 1px 分隔线 / 存量读数带 / 1px 分隔线 / 口径注」。
- 02 / 03 两栏：`grid-template-columns: minmax(0, 7fr) minmax(0, 5fr)`；03 拉伸到与 02 同高，按钮沉到底部。
- 面板 `--surface` + 1px `--line` + `--r4`（10px）；面板之间不叠第二层边框；01 内部只用 1px 分隔线，不再给每个读数加边框。
- 首屏（1440×900）目标：封面 + 01 完整 + 02/03 主体可见；按本文尺寸估算，封面约 170–200px、01 约 300–330px、02/03 约 240–280px，整页约 800–900px；落板后以实测修正。

### 2.3 模块解剖

```text
主读数格（01 第一带，三格等宽）
┌──────────────────┬──────────────────┬──────────────────┐
│ 累计作答          │ 正确率            │ 连续打卡          │
│ 6                │ 33%              │ 2 天              │
│                  │ ▬▬▬▬▬▭▭▭▭▭ 0–100%│                  │
└──────────────────┴──────────────────┴──────────────────┘
  ↑ 标签 12px --muted / 数值 40px mono / 量条 6px；格间 1px --line，无独立卡边框
```

```text
存量读数格（01 第二带，三格等宽）
┌──────────────────┬──────────────────┬──────────────────┐
│ 当前错题          │ 收藏题目          │ 解锁成就          │
│ 8                │ 0                │ 1                │
└──────────────────┴──────────────────┴──────────────────┘
  ↑ 标签 12px / 数值 24px mono；这一带比第一带矮，视觉上明确是「存量」
```

```text
统计口径（02 章头右侧）
统计口径  [全部 ▾]  6 条
  ↑ 现有 StatsScopeSelect 原样搬入；只有多个台站 / 操作员时出现
  ↑ 只有一个台站 / 操作员时，显示只读「统计口径 全部」，不造禁用下拉
```

```text
签发（03）
卡片内容   6 项学习 + 2 项通联
范围       累计至今
[导出报告 PNG]            ← 整页唯一实心橙，40px 高
study-report.png          ← 12px mono，文件名
通联两项按当前口径（全部）导出；本地生成，不上传任何信息。
```

### 2.4 窄屏版式（390×844）

```text
┌ HEAD ─────────────────────────────┐
│ LEARNING / STATION DOSSIER        │
│ 学习报告                          │
│ 本地数据汇总 · 可导出 PNG          │
│ [累计至今] [LOCAL DATA]           │
│ 累计作答 6 题，正确率 33%，        │
│ 连续打卡 2 天；通联记录 6 条，     │
│ DXCC 实体 6 个。                  │
├ 01 学习读数 ──────────────────────┤
│ 累计作答                 6        │
│ 正确率                   33%      │
│ ▬▬▬▬▬▬▭▭▭▭▭▭▭ 0–100%           │
│ 连续打卡                 2 天     │
│ ────────────────────────────────  │
│ 当前错题                 8        │
│ 收藏题目                 0        │
│ 解锁成就                 1        │
│ 累计口径；正确率 = 答对 ÷ 作答…   │
├ 02 通联统计 ──────────────────────┤
│ 统计口径 [全部 ▾]                 │
│ 6                  6              │
│ 通联记录           DXCC 实体       │
│ 学习读数不受口径影响…              │
├ 03 签发 ──────────────────────────┤
│ 卡片内容   6 项学习 + 2 项通联     │
│ 范围       累计至今                │
│ [导出报告 PNG]                    │
│ study-report.png                  │
│ 通联两项按当前口径导出；本地生成…  │
└───────────────────────────────────┘
```

窄屏规则：

- 01 从「3 + 3 格」收成「6 行账本」：标签左、数值右；主读数行高 64px，存量读数行高 48px；量条独占一行，宽度 100%。
- 02 的两项读数保留 2 列（短标签），在 <480 收成 2 行；统计口径控件独占一行，选择器宽度 100%。
- 03 通栏；按钮宽度 100%，40px 高；文件名与说明在按钮下方。
- 标签与数值不拆行；长文案（es）允许标签换行，数值用 `min-width: 0` + `tabular-nums` 不缩。

### 2.5 断点行为

| 断点 | HEAD | 01 学习读数 | 02 / 03 | 统计口径 | 导出 |
| --- | --- | --- | --- | --- | --- |
| ≥1024 | 标签右对齐，导语一行 | 3 + 3 格 | 7 / 5 两栏，03 拉伸 | 章头右侧，160px 宽 | 面板内通栏，40px |
| 900–1024 | 同上；导语可两行 | 3 + 3 格，数值 36px | 7 / 5 两栏 | 章头右侧，可换行 | 面板内通栏 |
| 720–900 | 标签可换行 | 3 + 3 格 | 单列：02 → 03 | 章头右侧 | 面板内通栏 |
| 640–720 | 同上 | 3 + 3 格，数值 34px | 单列 | 章头右侧 | 面板内通栏 |
| <640 | 标签一行，导语 3 行内 | 6 行账本：主 64 / 次 48 | 单列 | 独占一行，100% 宽 | 100% 宽 |
| <480 | 标题 26px；副标题可两行 | 6 行账本，数值 30px | 02 两项收 2 行 | 100% 宽 | 100% 宽 |

- 只用 S9 登记的 480 / 640 / 720 / 900 / 1024 五档，不写 639px 这类相邻值。
- 单列时 DOM 顺序 = 视觉顺序：HEAD → 01 → 02 → 03。
- 页面不横向滚动；01 的格与 02 的读数都 `min-width: 0`；长标签 `overflow-wrap: anywhere`。
- 同一底边没有第二层固定物；产品页头吸顶，页面内容不吸顶，不加 `StickyPanel` / FAB。

### 2.6 滚动、吸顶与页面签名

- 产品页头由 `PageHeader` 提供吸顶；页面内容不吸顶，不加第二根吸顶栏。
- 页面没有弹层，因此不涉及 `crate::focus::use_modal_focus` / `crate::overlay::use_scroll_lock`。
- `/report` 已在 `PageSignature::Board`（`crates/core/src/interaction.rs:288-303`）；不新增签名，不在 `interaction.css` 加新分支。
- 首帧动作只走 Board 的既有动作族：数字滚动 / 面板错峰 / 量条增长；不写逐页 `keyframes`。

### 2.7 数据契约摘要

全部读数来自本地存档，一次读取、一次派生：

| 来源 key | 用途 |
| --- | --- |
| `study-stats` | 累计作答、累计答对 → 正确率 |
| `daily-checkin` | 连续打卡（每日一题打卡） |
| `mistake-book` | 当前错题数 |
| `bookmarks` | 收藏题目数 |
| `achievements-unlocked` | 解锁成就数 |
| 通联日志 / 台站档案 | 按统计口径过滤后的 QSO 数与 DXCC 实体数 |
| `log-stats-scope` | 统计口径持久化值（与日志页 / `/stats` / `/dxcc-map` / `/grid-map` 共用） |

没有网络请求、没有新的本地 key、没有写操作。逐项字段与口径见 §4.7。

---

## 3. 视觉语言

### 3.1 色彩角色

| 角色 | 用途 | 暗色 | 亮色 |
| --- | --- | --- | --- |
| `--bg` | 页面底 | `#04050a` | `#e8ecf3` |
| `--surface` | 面板 / 读数 | `#0b0d13` | `#f7f9fc` |
| `--surface-2` | 量条轨道 / 内凹层 | `#12151e` | `#edf1f7` |
| `--line` | 面板边 / 1px 分隔线 / 格线 | `#222839` | `#d5dce7` |
| `--line-strong` | 量条刻度 / 控件边界 | `#3a4460` | `#bcc7d6` |
| `--fg` | 正文 / 数值 | `#f2f4fa` | `#141922` |
| `--muted` | 标签 / 注 / 单位 | `#8a92a6` | `#5b6573` |
| `--accent` | 唯一实心 CTA（导出） | `#ff6a3d` | `#c2410c` |
| `--on-accent` | CTA 上的文字 | `#100604` | `#fff` |
| `--blue` | 正确率量条 / 焦点 | `#6f8cff` | `#2f5bd8` |

- **数据只用蓝 / 灰**：正确率量条 `--blue`，其余读数 `--fg` / `--muted`；橙只给导出按钮，链接色本页不用。
- **不用红 / 绿**：正确率不是合格线判定，错题 / 收藏 / 成就也不是错误态；本页没有「危险 / 合格」语义，避免把中性读数刷成告警色。
- 标签只用中性描边 + `--muted` 文字；`累计至今` 与 `LOCAL DATA` 都保持中性，不与 CTA 抢色。
- 亮色不发光、不用纯白；暗色近黑。主题切换只换 token，不重建 DOM（规范 §3.7）。

### 3.2 字体与数字

| 对象 | 字号 / 字重 | 说明 |
| --- | --- | --- |
| 页面标题 `h1` | 30px / 600，<720 26px | 展示字体；唯一 `h1` |
| 眉标 | 11px / mono，大写 | `LEARNING / STATION DOSSIER`；纯英文可低于 12px |
| 副标题 | 13px / 400，`--muted` | 沿用现有文案 |
| 导语 | 14px / 400，`--fg` | 数字 mono；窄屏 13px |
| 面板标题 | 13px / 600 | 中文；英文 meta 11px |
| 面板 meta | 11px mono（纯英文 / 数字）；中文 meta 12px | 口径 / 范围 |
| 主读数数值 | 40px / 600，mono `tabular-nums` | <1024 36px；<720 34px；<480 30px |
| 主读数标签 | 12px / 400，`--muted` | 中文不低于 12px |
| 次读数数值 | 24px / 600，mono | <720 22px |
| 次读数标签 | 12px / 400，`--muted` | 与主读数同一套标签样式 |
| 量条刻度 | 10–11px mono | `0` / `100%`；中文说明另用 12px |
| 口径控件 | 13px | 选择器 40px 高；标签 12px |
| 签发说明 | 12px，`--muted` | 卡片内容 / 范围 / 文件名 |
| 导出按钮 | 13px / 600 | 40px 高 |
| 注脚 | 12px，`--muted` | 口径说明 / 本地数据说明 |

- 中文文本一律 ≥12px；11px 只给纯英文 / 数字标签（眉标、范围、百分比）。
- 所有数字 `font-variant-numeric: tabular-nums`；数值与单位不拆行，单位跟随数值。
- 数值格式沿用现有：作答 / 错题 / 收藏 / 成就为纯数字，连续打卡带「天」，正确率带 `%`；不为单位新增词条。

### 3.3 几何、间距与控件

| 项 | 取值 | 规则 |
| --- | --- | --- |
| 版心 | 1200px（S9） | 产品落地不写 1200，只走 `PageContainer` |
| 圆角 | `--r4` 10px（面板）/ `--r3` 8px（标签 / 量条轨道） | 不写裸 `px` |
| 边框 | 1px `--line` | 每个面板只有一层线；01 内部只用分隔线，不再描边 |
| 面板头 | 44px 高，10px 14px 内距 | 标题 + 右侧 meta / 口径控件 |
| 面板体 | 14–16px 内距 | 01 主读数带 16px；02 读数 16px；03 16px |
| 01 主读数带 | 约 132px 高 | 标签 12 + 数值 40 + 量条 6 + 间距 |
| 01 次读数带 | 约 76px 高 | 标签 12 + 数值 24 |
| 02 / 03 面板 | 约 240–280px 高 | 03 拉伸到与 02 同高，按钮沉底 |
| 按钮 | 40px | 桌面 = 移动端，不增高 |
| 统计口径选择器 | 40px 高，160px 宽 | 窄屏 100% 宽；不新增第二种选择器 |
| 栅格间隙 | 页面 18px；两栏 14px；面板内 10–12px | 只用现有间距档，不新增 13 / 17 这类值 |
| 焦点环 | 2px 虚线 `--blue`，offset 2px | 面板内距留 ≥4px 余量 |

### 3.4 正确率量条

- 轨道 6px：`--surface-2` 底 + 1px `--line`；填充宽度 = `correct_rate`（0–100），填充色 `--blue`。
- 量条下方或右侧：`0` / `50%` / `100%` 三个刻度，10px mono `--muted`；不写「及格线」，因为本页没有合格线语义。
- 量条上方一行：左侧「正确率」12px，右侧 `33%` 24px mono；与主读数同一格。
- 无作答：不画画条填充，保留空轨道与 `0–100` 刻度，值显示 `—`，旁边注「首次作答后显示正确率」；不显示 `0%`。
- 有作答但正确率为 0：正常显示 `0%` 与空填充；这是有效读数，不特殊处理。
- 量条是图形通道，百分比文字是主要通道；`role="meter"` + `aria-valuemin=0` / `aria-valuemax=100` / `aria-valuenow` + `aria-label="正确率"`。

### 3.5 统计口径控件

- 直接复用现有 `StatsScopeSelect`（`ui::SimpleSelect`）：标签「统计口径」、占位「全部」、按「台站 / 操作员」分组的选项、当前口径下的条数。
- 位置从「两段卡片之间」移到 `02 通联统计` 的章头右侧；视觉上是这一章的控件，不是整页的筛选器。
- 只有多个台站或多个操作员时渲染（现有判据 `profiles.len() > 1 || ops.len() > 1`）；只有一个时显示只读「统计口径 全部」，不造一个禁用下拉。
- 只读态不修改 `StatsScopeSelect` 本身：页面用同一判据决定是否渲染控件，未渲染时显示一行只读文字。这样日志页 / `/stats` / `/dxcc-map` / `/grid-map` 不受影响。
- 选择后立即生效，没有「应用」按钮；与日志页 / `/stats` / `/dxcc-map` / `/grid-map` 共用同一个持久化值（`SCOPE_KEY = "log-stats-scope"`）。在 `/report` 改了口径，别的统计页也跟着变，这是现有设计，不隐藏。
- 失效口径（台站被删 / 操作员不在日志里）按「全部」计算（`StatsScope::live`）；下拉回到「全部」，条数不显示，不弹错误。

### 3.6 动效

| 动作 | 时长 / 方式 | 说明 |
| --- | --- | --- |
| 首帧错峰 | `--dur-enter-1..4`，26 / 40 / 70 / 110ms | HEAD → 01 → 02 → 03；只做一次 |
| 读数数字 | 沿用 Board 的 count-up（`S9.motion.countFrame × countSteps`，约 760ms） | 减少动态时直接给终值 |
| 正确率量条 | 320ms 宽度增长 | 只改 `transform: scaleX` 或宽度一次；减少动态时直接终态 |
| 悬停 / 按下 | 120ms | 按钮位移 2px、描边提亮；读数格不位移 |
| 主题切换 | 180ms 颜色过渡 | 只过渡颜色，不含 `transform` / `opacity` |
| 循环动画 | 无 | 本页没有波形 / 呼吸 / 闪烁 |

- 所有首帧与量条在 `data-reduce='1'` / `prefers-reduced-motion` 下归 1ms 或直接终态；打印时 `animation: none`。
- 不做骨架屏：数据是本地同步读取，没有网络等待；不用假占位。

### 3.7 图标与状态

- 本页**不加装饰图标**：三章标题用编号 + 文字，读数格只有标签与数值；说明行可用 `info` 语义图标（`aria-hidden`），也可以纯文字。
- 没有 `download` 图标（`ICON_PATHS` 里没有），导出按钮只用可见文字，不强行找字符图标。
- 标签：`累计至今`（中性）、`LOCAL DATA`（中性）、`全部`（中性）；本页没有红 / 绿状态标签。
- 状态 DOM 值小写 slug；本页没有表单，不使用 `aria-invalid`；导出失败沿用现有 Toast（`push_error(t("log.rendering-failed-please-retry"))`）。
- 装饰性 SVG / 量条轨道 / 刻度 `aria-hidden="true"`。

---

## 4. 功能模块逐项呈现

> 每个模块给 **呈现**、**操作**、**状态**、**数据**。所有读数都来自现有本地 key；派生读数只做算术，不新增业务能力。

### 4.0 功能覆盖矩阵（旧 → 新）

| 旧模块（文件 / 函数） | 现有功能 | 新落点 | 呈现变化 |
| --- | --- | --- | --- |
| `report.rs:85-88` 页头 | 标题、副标题 | HEAD | 加眉标、`累计至今` / `LOCAL DATA` 标签、导语 |
| `report.rs:90-97` 六张学习卡 | 累计作答 / 正确率 / 连续打卡 / 当前错题 / 收藏 / 成就 | 01 | 六张等权卡 → 3 主 + 3 次；正确率加量条 |
| `report.rs:99-103` 口径 + 两张通联卡 | 统计口径、QSO、DXCC | 02 | 口径进章头；两项读数并排；加口径注 |
| `report.rs:105-117` 导出卡 | 导出 PNG + 本地数据说明 | 03 | 通栏按钮卡 → 签发面板；加卡片内容 / 范围 / 文件名 / 当前口径 |
| `report.rs:74-81` `stat` 闭包 | 统一样式的统计卡 | 01 / 02 | 不再用同构卡片；主次读数用不同字号 |
| 无 | — | D | 正确率 `—`、无通联说明、失效口径回退 |

### 4.1 封面（HEAD）

- **呈现**：
  - 眉标 `LEARNING / STATION DOSSIER`（11px mono、`--muted`、大写；S9 板用，产品 `PageHeader` 不新增眉标）。
  - 标题「学习报告」（`h1`，30px；产品沿用 `learning.study-report`）。
  - 副标题「本地数据汇总 · 可导出 PNG」（13px `--muted`；沿用 `learning.local-data-summary-export`）。
  - 标签 `累计至今`（`learning.all-time`）与 `LOCAL DATA`（S9 板中性标签；产品不新增标签，保留下方本地数据说明）。
  - 导语：`累计作答 6 题，正确率 33%，连续打卡 2 天；通联记录 6 条，DXCC 实体 6 个。` 数字 mono；作答为 0 时正确率写 `—`。
  - 全零时在导语下补一句：「还没有记录；完成练习、模拟考试或记录通联后，这里会自动汇总。」
- **操作**：没有。标题、标签、导语都不可点。
- **状态**：
  - 正常：导语按现有 8 个值拼一句；不隐藏任何读数。
  - 全零：导语仍显示 0，但正确率用 `—`；补空态句。
  - 只有通联、没有学习：导语如实写「累计作答 0 题；通联记录 6 条，DXCC 实体 6 个」，不强行说「还没有任何记录」。
- **数据**：`ReportData` 的 8 个字段；`range` 只用于标签 / 签发，不在导语里重复。
- **无障碍**：唯一 `h1`；标签是文本，不进 Tab 链；导语是普通段落，不挂 `aria-live`。

### 4.2 01 学习读数（累计）

- **呈现**：一块面板，章头「01 / 学习读数 / STUDY READINGS」+ meta「累计口径 · 不受通联口径影响」。
  - 第一带三格：`累计作答 6`、`正确率 33%`、`连续打卡 2 天`；格间 1px `--line` 竖线，无独立卡边框。
  - 正确率格内：数值下方 6px 量条 + `0 / 50% / 100%` 刻度。
  - 第二带三格：`当前错题 8`、`收藏题目 0`、`解锁成就 1`；字号比第一带小一档。
  - 面板脚注：「累计口径；正确率 = 答对 ÷ 作答；连续打卡来自每日一题打卡，不是有作答的天数；当前错题 / 收藏 / 成就为当前累计。」
- **操作**：只读；数字可选中复制；没有点击、没有跳转。
- **状态**：
  - 正常：六项都有值；正确率 0–100。
  - 无作答（`answered = 0`）：前两项显示 `累计作答 0`、`正确率 —`；量条空轨道 + 「首次作答后显示正确率」；连续打卡仍显示实际值（可能来自每日一题）。
  - 有作答但正确率 0%：显示 `0%` + 空填充；这是有效读数。
  - 数值很大（5 位以上）：mono + tabular-nums 照常显示，不缩写、不截断；窄屏也不换行。
- **数据**：`stats.total.answered` / `correct`；`correct_rate = round(correct / answered * 100)`；`daily-checkin.streak`；`load_book().records.len()`；`load_bookmarks().len()`；`unlocked_count()`。全部是现有字段。
- **无障碍**：六项读数用 `<dl>`（`dt` 标签 / `dd` 数值）或一组有可见标签的文本；正确率量条 `role="meter"`（无作答时不挂 meter，只给文本 `—`）；读数格不设 Tab 停靠；脚注是普通文本。

### 4.3 02 通联统计（按口径）

- **呈现**：面板头「02 / 通联统计 / LOGBOOK」+ 右侧现有统计口径控件（或只读「统计口径 全部」）。
  - 两项读数并排：`通联记录 6`、`DXCC 实体 6`；数值 40px mono，标签 12px。
  - 面板脚注：「学习读数不受口径影响；通联两项与日志页 / 统计页 / DXCC 地图共用同一口径。」
  - 当前口径不是「全部」时，章头显示现有条数 `N 条`（`log.stats-scope-count`）；是「全部」时不重复条数，避免与 QSO 读数重复。
- **操作**：
  - 统计口径下拉：选项与顺序完全沿用现有 `StatsScopeSelect`（按台站 / 操作员分组，占位「全部」）；没有「应用」按钮，选中即生效。
  - 没有其它操作；QSO / DXCC 读数不可点。
- **状态**：
  - 多个台站 / 操作员：下拉可见；切换后 QSO / DXCC 立即更新，签发区的「通联口径」同步更新。
  - 只有一个台站 / 操作员：下拉不渲染（现有行为）；章头显示只读「统计口径 全部」，并保留脚注。
  - 无通联：两项显示 `0`；脚注补一句「还没有通联记录；学习读数不受影响。」不隐藏面板。
  - 失效口径：按「全部」计算；下拉回到「全部」，条数隐藏；不弹错误、不显示空白。
- **数据**：`scoped_log_entries(scope)` 的 `len()`；`AwardProgress::from_entries(entries).dxcc.worked.len()`；`scope` 来自 `use_stats_scope()` / `SCOPE_KEY`。
- **无障碍**：选择器有可见标签「统计口径」；`aria_label` 沿用现有；两项读数用 `<dl>`；口径变化时在读数组挂 `aria-live="polite"`（或一个 `role="status"` 的简短播报），让读屏知道 QSO / DXCC 变了。

### 4.4 03 签发（导出 PNG）

- **呈现**：面板头「03 / 签发 / ISSUE」+ meta「PNG · 本地生成」。
  - 三行说明（左标签 / 右值，值用 mono）：
    - `卡片内容`：`6 项学习 + 2 项通联`
    - `范围`：`累计至今`（`ReportData.range`）
    - `文件`：`study-report.png`
  - 主按钮：`导出报告 PNG`（40px，实心橙，整页唯一 CTA；面板内通栏）。
  - 脚注：「通联两项按当前口径（全部）导出；报告基于本地数据生成，仅保存在浏览器中，不上传任何信息。」
- **操作**：
  - 点击按钮 → 现有 `render_report_card(&report)` → `download(data_url, "study-report.png")`；没有二次确认、没有预览弹层。
  - 渲染失败 → 现有 Toast `log.rendering-failed-please-retry`；不新增内联错误块。
  - 没有「生成中」状态：现有渲染是同步的（`report.rs:65-72` 注释说明了原「生成中」状态是死状态），本方案不把它加回来。
- **状态**：
  - 正常：按钮可点；说明显示当前 8 项读数与范围。
  - 全零：按钮仍可点；脚注可补「空报告也可以导出，数值会显示为 0」；不伪造数据、不禁用。
  - 当前口径不是「全部」：脚注的「（全部）」替换为当前台站 / 操作员名；这不是新状态，是把下拉选中项写出来。
  - 导出失败：Toast；按钮保持可用，可重试。
- **数据**：`ReportData`（8 项 + `range`）；`render_report_card`；`download`；失败文案。全部现有。
- **无障碍**：按钮是原生 `button`；可见文字即访问名；脚注用 `aria-describedby` 关联；没有图标按钮；焦点环 2px 虚线蓝。

### 4.5 零值、空态与边界

| 条件 | 呈现 | 不做什么 |
| --- | --- | --- |
| 全部 8 项为 0 | 导语显示 0；正确率 `—`；补「还没有记录…」；03 仍可导出 | 不隐藏面板；不显示「数据错误」；不禁用导出 |
| 有作答、正确率 0% | 显示 `0%` + 空量条 | 不当成空态；不写「—」 |
| `answered = 0` 但每日一题打卡 > 0 | 累计作答 0、正确率 `—`、连续打卡照常 | 不把打卡也算成作答 |
| 无通联 | QSO 0、DXCC 0；02 脚注补说明 | 不隐藏 02；不把 0 写成 `—`（0 是有效读数） |
| 只有一个台站 / 操作员 | 口径控件不渲染；显示只读「统计口径 全部」 | 不造禁用下拉；不隐藏章头 |
| 失效口径 | 按「全部」计算；条数隐藏 | 不弹错误；不显示空白统计 |
| 收藏 / 成就为 0 | 显示 `0` | 不隐藏次读数；不补假进度 |
| 本地存档为空 / 损坏 | 按零值渲染（现有 `get_json` 默认） | 不弹错误页；不提示「数据损坏」 |
| 导出失败 | 现有 Toast | 不加内联错误 / 重试按钮 |
| 长标签（es） | 标签换行，数值不缩 | 不横向滚动；不截断数值 |

**与导出卡片的关系**：`render_report_card` 目前对 `answered = 0` 仍画 `0%`（`share_score.rs:498-523` 的 6 项读数）。本方案推荐页面显示 `—`；若评审要求页面与卡片完全一致，二选一：

1. 页面也保留 `0%`，在正确率旁注「无作答时按 0 计」；
2. 让 canvas 在 `d.answered == 0` 时画 `—`（不改数据、不改布局，只换一个字符；属于导出卡片小修，需单独确认）。

本方案默认第 1 种作为「不改卡片」的兜底，推荐第 2 种作为后续小修；无论选哪种，都不伪造答对题数。

### 4.6 边界与防御态

| 边界 | 呈现 | 说明 |
| --- | --- | --- |
| `answered > 0`、`correct = 0` | 正确率 0%，空量条 | 有效读数，不是缺失 |
| `correct > answered`（异常存储） | 正确率夹在 100% | 只夹显示值，不改存储 |
| `streak` 很大（如 365） | 照常显示 `365 天` | 不设上限、不做进度条 |
| QSO / DXCC 为 0 | 显示 0 | 0 是有效读数 |
| 口径指向已删除台站 | `StatsScope::live` 回退全部 | 现有兜底 |
| 另一标签页改了口径 | 本页不假装实时；重新进入刷新 | 与现有统计页一致 |
| 错题本 1000 条 | 只读 `.len()`，不逐条渲染 | `load_book()` 返回 `Rc`，不克隆 |
| 导出 data URL 很长 | 沿用现有 `download` | 本方案不改导出链路 |
| 打印 | 保留封面、六项读数、两项通联、签发说明；隐藏按钮与量条动画 | 不补描边 |

### 4.7 数据契约（逐项回答「来自哪里」）

| 读数 / 字段 | 来源 | 口径 |
| --- | --- | --- |
| `answered` | `study::load_stats().total.answered`（`report.rs:23-24`） | 全题库累计；含重复作答 |
| `correct` | `study::load_stats().total.correct` | 全题库累计 |
| `correct_rate` | `round(correct / answered * 100)`（`report.rs:26-30`） | 无作答时为 0；页面空态显示 `—` |
| `streak` | `storage::get_json("daily-checkin").streak`（`report.rs:31`） | 每日一题打卡的当前连续天数，由首页更新（`daily_question.rs:39-52`，UTC 日期）；不是有作答的天数 |
| `mistakes` | `study::load_book().records.len()`（`report.rs:32`） | 当前累计错题 |
| `bookmarks` | `store::load_bookmarks().len()`（`report.rs:33`） | 当前收藏 |
| `achievements` | `achievements::unlocked_count()`（`report.rs:34`） | 当前已解锁成就 |
| `log_count` | `scoped_log_entries(scope).len()`（`report.rs:61-62`） | 按统计口径过滤后的通联条数 |
| `dxcc_count` | `AwardProgress::from_entries(entries).dxcc.worked.len()`（`report.rs:36-39`） | 按同一口径过滤后的 DXCC 实体数 |
| `scope` | `use_stats_scope()` / `SCOPE_KEY = "log-stats-scope"`（`stats_scope_select.rs:22-27`、`derived.rs:22`） | 全站共用；失效按全部 |
| `range` | `"learning.all-time"`（`report.rs:50`） | 导出卡片的时间范围；页面用作 `累计至今` 标签 |
| 导出卡片 | `render_report_card(&ReportData)`（`share_score.rs:467-556`） | 600×800；6 项学习 + 2 项通联 + 范围 + 水印 |
| 文件名 | `"study-report.png"`（`report.rs:69`） | 现有 |
| 失败 Toast | `log.rendering-failed-please-retry`（`report.rs:70`） | 现有 |

- 没有一项读数需要网络、后端接口或新的本地存储 key；没有写操作。
- 派生读数只有 `correct_rate` 与导语句子，都是现有字段的算术 / 拼接；不是新数据源。
- **实现建议**：页面上的 8 项读数与导出卡片读同一个 `report` memo，不要像现在这样六项用 `get_untracked()` 的快照、两项用 `report.get()`；这是为了「页面与卡片同一组数字」，不是新功能。

### 4.8 本页没有列表、详情与写操作（筛选只有统计口径）

- **列表 / 表格**：没有。八项读数是读数格，不是可排序列表；03 的三行是静态说明。
- **筛选 / 排序 / 搜索**：只有 02 章头的统计口径控件；它筛选通联两项，不筛选学习读数，也没有排序 / 搜索。
- **分页**：没有。八项读数、两项通联、三行签发说明一屏或一页滚动即可。
- **详情页 / 抽屉 / 弹层**：没有。正确率量条、口径注、签发说明就是全部细节；不新增第二层。
- **写操作**：没有。不补打卡、不设目标、不清空、不生成历史快照；不写 `study-stats` / `daily-checkin` / `mistake-book` / 收藏 / 成就 / 日志。
- **网络**：没有。导出卡片在本地 canvas 生成；本页不请求后端。
- **表单**：没有，因此没有 `aria-invalid`、校验文案或提交按钮。
- **Toast / 确认框 / 撤销**：只有导出失败的现有 Toast；没有写操作，所以没有撤销。

---

## 5. 与旧页面的差异点

| # | 维度 | 旧页面 | 新设计 | 解决的问题 |
| --- | --- | --- | --- | --- |
| D1 | 信息架构 | 页头 → 6 卡 → 口径 → 2 卡 → 导出卡 | 封面 → 01 学习 → 02 通联 → 03 签发 | 从九张卡变成一份三章报告 |
| D2 | 主次 | 八项读数同字号、同卡片 | 3 主（40px）+ 3 次（24px）+ 2 通联（40px） | 先读总量 / 质量 / 连续性，再读存量 |
| D3 | 统计口径 | 悬在 6 卡与 2 卡之间，像整页筛选器 | 进 02 章头；01 明写「不受通联口径影响」 | 口径只作用于通联两项，不再误读 |
| D4 | 导出 | 通栏按钮 + 一行小字 | 03 签发：卡片内容 / 范围 / 文件 / 当前口径 + 按钮 + 说明 | 点之前知道会得到什么、按什么口径 |
| D5 | 零值 | 0% / 0 / 0，没有解释 | 正确率 `—` + 量条空态 + 无通联说明 + 空报告可导出 | 分清「没练过」「0%」与「没通联」 |
| D6 | 视觉 | 9 个带边框对象；导出按钮是唯一橙色 | 3 块面板；正确率蓝、读数中性、唯一实心橙给导出 | 数据与行动分层；不再一摞卡片 |
| D7 | 窄屏 | 6 卡三行 + 2 卡 + 导出卡 | 6 行账本；02 / 03 单列；口径与按钮 100% 宽 | 首屏先读主读数，不再先读三行同构卡片 |
| D8 | 语义 / 无障碍 | 八组 `div`；口径条数无播报；正确率纯文本 | 三章 `<section>` + 读数 `<dl>` + `role="meter"` + `aria-live` | 读屏能按章分组，口径变化能被播报 |
| D9 | 动效 | 整页一个 `fade-in slide` | HEAD / 01 / 02 / 03 错峰 + 数字 count-up + 量条增长 | 有节奏但不干扰读数；符合 Board 签名 |
| D10 | 文案 | 「连续打卡」裸标签；没有范围 | 01 注「每日一题打卡，不是有作答的天数」；封面 `累计至今`；03 写当前口径 | 同名不同义的两个「连续打卡」不再混淆 |
| D11 | 页面高度 | 1440×900 实测 900；390×844 实测 929 | 桌面目标 800–900；移动端约 950–1100（落板后实测） | 桌面更紧凑；移动端多出的是口径说明与签发信息 |
| D12 | 导出卡片 | 白底 / 青色顶条 / 6+2 项 / 累计至今 | **不变** | 本方案只改页面与入口，不改 canvas |

### 5.1 明确保留不动的行为

- `/report` 路由、标题「学习报告」、副标题「本地数据汇总 · 可导出 PNG」、`set_title("learning.study-report")`。
- 八项读数的数据来源与统计定义：`answered` / `correct` / `correct_rate` / `streak` / `mistakes` / `bookmarks` / `achievements` / `log_count` / `dxcc_count`。
- 统计口径的选项、分组、持久化 key `log-stats-scope`、与其它统计页共用；失效口径回退全部。
- 导出文件名 `study-report.png`、600×800 卡片内容、失败 Toast `log.rendering-failed-please-retry`。
- 本页没有筛选（口径除外）、分页、详情页、写操作、网络请求。
- `PageSignature::Board`；不新增页面签名 / `interaction.css` 分支。
- 产品页头 `PageHeader` 的吸顶与 `PageContainer` 的版心；页面内容不吸顶。

### 5.2 与现有 e2e 的契约

| 用例 | 依赖 | 设计侧约束 / 落地动作 |
| --- | --- | --- |
| `e2e/tests/navigation.spec.ts:26` | 「学习数据」组包含 `/report` | 路由与标题不变；`PageHeader` 的 `h1` 仍是「学习报告」 |
| 现有报告页用例 | 目前没有专门的 `report.spec.ts` | 落地时建议新增；至少覆盖 8 项读数、口径控件、导出下载、零值 |
| 导出按钮 | 可访问名「导出报告 PNG」 | 保留 `learning.export-report-png` 文案；按钮仍是 `button` |
| 读数定位 | 无稳定钩子 | 建议给八项读数挂 `data-report-kpi="answered"` 等；e2e 按钩子断言，不按父节点文本 |
| 横向排版 | `mobile_overflow.spec.ts` / `i18n_layout.spec.ts` | 产品落地时现代风与像素风各跑一档；本方案只改 S9，当前产品页不受影响 |
| 口径控件 | 只有多个台站 / 操作员时出现 | 新增用例需先造多台站 / 多操作员数据；不要假设默认种子有下拉 |

- 本页没有专门的 e2e，因此没有必须同步改的旧断言；但**不要**把 `getByText("累计作答").locator("xpath=..")` 这类父节点文本断言当成新契约。落地时用 `data-report-kpi`。
- 若产品落地时把「连续打卡」文案改成「每日打卡」，会同时影响导出卡片与 `/progress`（两者共用 `learning.day-streak`），必须在同一提交里评估；本方案默认**不改现有词条值**，只在 01 的脚注里解释口径。

---

## 6. 响应式与无障碍

### 6.1 断点行为

| 断点 | 封面 | 01 | 02 / 03 | 口径控件 | 导出 |
| --- | --- | --- | --- | --- | --- |
| ≥1024 | 标签右对齐，导语一行 | 3 + 3 格，主 40px | 7 / 5 两栏，03 拉伸 | 章头右侧 160px | 通栏 40px |
| 900–1024 | 标签右对齐，导语可两行 | 3 + 3 格，主 36px | 7 / 5 两栏 | 章头右侧，可换行 | 通栏 |
| 720–900 | 标签可换行 | 3 + 3 格 | 单列 02 → 03 | 章头右侧 | 通栏 |
| 640–720 | 标签一行 | 3 + 3 格，主 34px | 单列 | 章头右侧 | 通栏 |
| <640 | 标签一行，导语 3 行内 | 6 行账本：主 64 / 次 48 | 单列 | 独占一行 100% | 100% |
| <480 | 标题 26px；副标题两行 | 6 行账本，主 30px | 02 两项收 2 行 | 100% | 100% |

- 单列时 DOM 顺序 = 视觉顺序：HEAD → 01 → 02 → 03。
- 页面不横向滚动；01 的格、02 的读数都 `min-width: 0`；长标签 `overflow-wrap: anywhere`。
- 同一底边没有第二层固定物；产品页头吸顶，内容不吸顶。

### 6.2 键盘与 ARIA

| 对象 | 契约 |
| --- | --- |
| 页面 | 唯一 `h1`；副标题是文本；封面标签不是控件 |
| 01 | 三章之一，`<section aria-labelledby="report-study-title">`；六项读数用 `<dl>`；不设 Tab 停靠 |
| 正确率 | 有作答：`role="meter"` + `aria-valuemin="0"` / `aria-valuemax="100"` / `aria-valuenow` + `aria-label="正确率"`；无作答：只给文本 `—` + 说明，不挂 meter |
| 02 | `<section aria-labelledby="report-logbook-title">`；统计口径选择器有可见标签；两项读数用 `<dl>`；口径变化时 `aria-live="polite"` 播报新的 QSO / DXCC 值 |
| 03 | `<section aria-labelledby="report-issue-title">`；导出按钮是原生 `button`；脚注 `aria-describedby` 关联到按钮 |
| 焦点 | 2px 虚线 `--blue`，offset 2px；选择器、导出按钮都可见；不用 `outline: none` |
| Tab 顺序 | 统计口径选择器 → 导出按钮；八项读数与三行说明没有 Tab 停靠 |
| 装饰 | 量条轨道 / 刻度 / 标签 / 图标 `aria-hidden="true"` |

- 没有被读屏读到的「伪按钮」：读数格不是链接、不挂 `role="button"`、没有 `tabindex`。
- 统计口径的条数变化与 QSO / DXCC 更新在同一个 `aria-live` 区域播报；不要给每个数字单独挂 live，避免连播。
- 导出失败由现有 Toast 播报；若 Toast 本身没有 live 语义，那是全局组件问题，不在本页补第二套。

### 6.3 对比度、字号与触控

| 组合 | 暗色 | 亮色 | 要求 |
| --- | --- | --- | --- |
| `--fg` / `--surface`（正文 / 读数） | 17.66:1 | 16.71:1 | 正文 ≥4.5 ✅ |
| `--muted` / `--surface`（标签 / 注） | 6.24:1 | 5.60:1 | 次要文字 ≥4.5 ✅ |
| `--blue` 量条 / `--surface` | 6.36:1 | 5.52:1 | 图形 ≥3 ✅ |
| `--accent` 底 / `--on-accent` 字 | 7.03:1 | 5.18:1 | 按钮 ≥4.5 ✅ |
| `--line` / `--surface`（分隔线） | 低对比装饰线 | 低对比装饰线 | 不承载文字；控件边界另用 `--line-strong` |

- 本页不使用 `--red` / `--green` / `--gold` 作为读数颜色，因此没有「亮色金色 12px 文字对比不足」的问题。
- 中文 ≥12px；11px 只给纯英文 / 数字（眉标、范围、百分比、文件名）。
- 触控目标：口径选择器 40px、导出按钮 40px，均 ≥24px；标签不是控件。
- 360px 下 01 是六行账本，每行 ≥48px；没有横向滚动。

### 6.4 动效降级

- `data-reduce='1'` / `prefers-reduced-motion: reduce`：count-up 直接终值、量条直接终态、首帧错峰归零、过渡 1ms。
- 打印：`animation: none`；保留读数与签发说明，隐藏按钮与量条填充动画。
- 主题切换：只过渡颜色 180ms，不重建 DOM；量条宽度与读数不跳变。

---

## 7. 落地映射（设计板与产品页均已落地）

> **设计板已落板**：`pg_report.js` 已从 7 行路由骨架替换为页面级板；`s9-report-*` 已加入 `page-specific.css`；`pg_report` 已加入 `PROMOTED_PAGE_BOARDS`；`/report` 已加入 `S9.ROUTE_DATA_OVERRIDES`；覆盖矩阵已同步。**产品侧按 §7.2 落地（现代风）**，像素风保留旧版式（`pages/report/pixel.rs`）。

### 7.1 S9 侧（已落板）

| 设计元素 | S9 来源 | 说明 |
| --- | --- | --- |
| 封面 | `s9-report-head` + `s9-h` + `F.tag` | 板内标题用 `h2`（与其它页面级板一致），不新增 `F.head` |
| 01 读数 | 页面专属 `.s9-report-kpi` 网格 | 主 40px / 次 24px；**不用 `F.stat`**，它自带虚构 sparkline；也不用 `F.readout`，避免固定 17px 字号 |
| 正确率量条 | 页面专属 `.s9-report-meter` | 6px 轨道 + `--blue` 填充 + 0 / 50 / 100 刻度；不新增通用图表工厂 |
| 02 口径控件 | `F.label` + `F.select` | 设计板用静态选择器示意；产品侧复用真实 `StatsScopeSelect` |
| 02 读数 | 页面专属 `.s9-report-kpi` ×2 | 两项并排，格间 1px 线 |
| 03 签发 | 页面专属 `.s9-panel` + `dl.s9-report-spec` + `F.btn` | 三行说明用静态 `dl`；按钮用 `F.btn`（accent / block / 40px） |
| 零值 | `F.panel` + `.s9-report-empty-grid` + `F.note` | 三张状态示意卡；不新增空态插画 |
| 数据契约 | `F.panelHead` + `F.table` + `F.note` | 每板展示 DATA CONTRACT；样例值同屏标「示意样本 · 非业务读数」 |
| 数据覆盖 | `S9.ROUTE_DATA_OVERRIDES['/report']` | `source: 'study-stats · daily-checkin · mistake-book · bookmarks · achievements-unlocked · logbook'`；`empty: '无作答时正确率 —；无通联时 QSO / DXCC 为 0；空报告仍可导出'` |

落板时已同步（本轮完成）：

1. `pg_report.js` 已从 `S9.routePage` 骨架替换为页面级板；同文件替换，未新增 JS 文件。
2. `docs/design/modern/s9/style/page-specific.css` 末尾已加 `s9-report-*` 页面专属组；未改通用组件区。
3. `pg_report` 已加入 `PROMOTED_PAGE_BOARDS`；页面级 +1、骨架 −1（收尾后 186 / 0），总板数 198 不变。
4. 已加 `S9.ROUTE_DATA_OVERRIDES['/report']`；已更新 `s9-console-page-coverage.md` 的 `/report` 行、计数与对照表。
5. 已跑：`node --check`（`pg_report.js` / `constants.js` / `core.js` / `reference.js`）、S9 计数检查、桌面与 360 / 390 / 480 移动预览检查、控制台 0 error；未跑全 198 板打印回归。

### 7.2 产品侧（现代风 · 已落地）

| 设计元素 | 产品侧对应 | 约束 |
| --- | --- | --- |
| 页头 | `kit_modern::ModernPageHead`（眉标 `learning.report-kicker`） | 宽度只由 `.md-page` / `--md-page-max` 决定；不新增 actions；`累计至今` / `LOCAL DATA` 是 S9 板标签，产品不新增 |
| 封面导语 | `md-report-lead` 段落 + 等宽 `<b>` 数字 | 父句用 `tf_parts` 切开，五段子句各带一个数量词条；不新增页头插槽 |
| 01 读数 | `kit_modern::ModernReadoutRow`（`band`；`cols=3`；`narrow_cols=3`；`ReadoutEmphasis::Primary` / `Secondary`） | 两排读数带：主 40px / 次 24px；`ReadoutItem` 的 label / value / unit 分开；每格挂 `kpi("answered")` 等稳定钩子 |
| 正确率量条 | `kit_modern::ModernScaleMeter`（内部复用 `ui::BarMeter`：6px、蓝填充；整条 `aria-hidden`） | 数值与名称由读数格的文字承担，量条只是图形通道（不挂同名 `role="meter"`，免得读屏念两遍）；无作答时空轨道 + `—` + 说明；挂在读数格的 `extra` 插槽 |
| 02 口径 | 现有 `StatsScopeSelect` / `ui::SimpleSelect` + `has_scope_choices()` / `stats_scope_active_name()` | 不复制控件；单台站 / 单操作员时显示只读当前范围（台站名是自由文本，长名字要换行，不能撑破面板头） |
| 02 读数 | `ModernReadoutRow`（`cols=2`，`narrow_cols=2`） | `<640` 收一列；两行的内距与首行一致；不新增读数组件 |
| 03 签发 | `kit_modern::ModernPanel` + 三行 `dl` + `ui::Button` | 按钮是 `Button`（accent / 40px）；导出回调原样搬入 |
| 03 说明 | `P` / `dl` + 现有 `t("learning.the-report-is-generated")` | 不新增卡片预览 / 弹层；空态只在导语与 02 脚注各写一次，这里不重复 |
| 页面签名 | `PageSignature::Board` | 不新增签名 / 不新增 `interaction.css` 分支 |
| 数据读取 | `study::stats_shared()`（只读 `.total`）/ `daily-checkin` / `load_book()` / `load_bookmarks()` / `achievements::unlocked_count()` / `scoped_log_entries()` | 一次读取，八项读数与导出卡片共用同一个 `ReportData`；不包 `Deferred`（本页没有重块） |
| 导出卡片 | `share_score::render_report_card(&data, scope)` | 通联两项按范围统计，卡片的时间范围后用 `common.pair` 并上范围名（`累计至今 · POTA`），范围名走 `fill_max` 不溢出卡片 |
| 文案 | `t()` / `tf()` / `tp_around()` / `tf_parts()` | 新增词条 zh / en / es 三份；`cargo make i18n-pack` |
| 测试 | `report.spec.ts` / `log_scope.spec.ts` / `mobile_overflow.spec.ts` / `i18n_layout.spec.ts` | 读数用 `data-kpi` 定位；现代风与像素风各一档；长台站名与窄屏对齐各有回归用例 |

- 产品落地只改现代风；像素风保留现有卡片版式（`pages/report/pixel.rs`）。
- 导语没有写成一整句五占位词条（`check-i18n` 的「一句话多个可数名词」会红），而是拆成
  `learning.report-lead`（`{}，{}，{}；{}，{}。`）+ 五段子句；打卡段复用 `learning.weekly-lead-streak`。
- 03 的 meta 复用 `learning.weekly-share-meta`（`PNG · 本地生成`）；`范围` 行用 `learning.report-range-label`（`时间范围`，避免与 `morse.scope` 的中文释义重复）。
- `ModernReadoutRow` 目前不是 `<dl>` 结构；每格都有可见标签、数值与单位不拆行，定义列表语义另开一项。
- 新增 `md-report-*` / `md-scale-meter*` 类名已同步 `docs/ui/modern-classes.md`；读数带的轻重档与 `extra` 插槽是 `ModernReadoutRow` 的通用扩展，周报 / 统计页也能复用。

### 7.3 新增 / 调整词条

**不调整现有词条的值**（避免影响导出卡片与 `/progress`）。新增建议值如下，最终以语言包为准：

| key | zh | en | es |
| --- | --- | --- | --- |
| `learning.report-lead` | 累计作答 {} 题，正确率 {}%，连续打卡 {} 天；通联记录 {} 条，DXCC 实体 {} 个。 | {} questions answered, {}% accuracy, a {} day streak; {} QSOs, {} DXCC entities. | {} preguntas respondidas, {}% de precisión, racha de {} días; {} QSO, {} entidades DXCC. |
| `learning.report-lead-empty` | 还没有记录；完成练习、模拟考试或记录通联后，这里会自动汇总。 | No records yet; practice, take a mock exam, or log a QSO and this report will fill in. | Aún no hay registros; practica, haz un examen de prueba o registra un QSO y este informe se completará. |
| `learning.report-study-title` | 学习读数 | Study readings | Lecturas de estudio |
| `learning.report-logbook-title` | 通联统计 | Logbook | Registro |
| `learning.report-issue-title` | 签发 | Issue | Emisión |
| `learning.report-study-scope` | 累计口径 · 不受通联口径影响 | Lifetime totals; unaffected by log scope | Totales acumulados; no depende del alcance del registro |
| `learning.report-study-note` | 累计口径；正确率 = 答对 ÷ 作答；连续打卡来自每日一题打卡，不是有作答的天数；当前错题 / 收藏 / 成就为当前累计。 | Lifetime totals. Accuracy = correct ÷ answered. The streak comes from the daily-question check-in, not days with answers. Mistakes, bookmarks, and achievements are current totals. | Totales acumulados. Precisión = correctas ÷ respondidas. La racha viene del registro de la pregunta diaria, no de los días con respuestas. Errores, favoritas y logros son totales actuales. |
| `learning.report-log-note` | 学习读数不受口径影响；通联两项与日志页 / 统计页 / DXCC 地图共用同一口径。 | Study readings are unaffected by scope; both log readings share the same scope as the log, stats, and DXCC map. | Las lecturas de estudio no dependen del alcance; ambas lecturas del registro comparten el alcance con el registro, las estadísticas y el mapa DXCC. |
| `learning.report-log-empty` | 还没有通联记录；学习读数不受影响。 | No QSOs yet; study readings are unaffected. | Aún no hay QSO; las lecturas de estudio no se ven afectadas. |
| `learning.report-accuracy-empty` | 首次作答后显示正确率。 | Accuracy appears after the first answer. | La precisión aparece tras la primera respuesta. |
| `learning.report-card-contents` | 6 项学习读数 + 2 项通联读数 | 6 study readings + 2 log readings | 6 lecturas de estudio + 2 del registro |
| `learning.report-file` | 文件 | File | Archivo |
| `learning.report-scope-current` | 通联两项按当前口径（{}）导出。 | Both log readings are exported with the current scope ({}). | Ambas lecturas del registro se exportan con el alcance actual ({}). |

- 复用现有词条：`learning.study-report`、`learning.local-data-summary-export`、`learning.all-time`、`learning.answered-total`、`learning.accuracy`、`learning.day-streak`、`exam.current-mistakes`、`learning.bookmarks`、`exam.achievement-unlocked`、`learning.qsos`、`log.dxcc-entities`、`learning.export-report-png`、`learning.the-report-is-generated`、`log.stats-scope`、`exam.all`、`log.stats-scope-count`、`log.rendering-failed-please-retry`、`common.questions`、`common.days`、`common.pair`（导出卡片的时间范围 + 统计范围）。

> **落地实况**：上表是设计建议值；实际词条以 `data/i18n/{zh,en,es}/learning.json` 为准 —— 三章标题带章节号与英文 meta（如 `01 / 学习读数 / STUDY READINGS`），导语拆成 `learning.report-lead` + 五个子句（打卡复用 `learning.weekly-lead-streak`），签发 meta 复用 `learning.weekly-share-meta`，范围行用 `learning.report-range-label`（`时间范围`）。空报告可导出这一句**不进页面**：空态已由导语与 02 脚注各说一次，第三次重复已删掉。
- 数字与单位分开时优先用现有 `tp()`；不要为「题 / 天」新增重复词条。
- 落地后跑 `cargo make i18n-pack`；漏跑 en / es 会回退中文。

### 7.4 落地顺序

1. **静态版式**：封面 + 01（3 主 + 3 次 + 量条）+ 02 + 03；先用示意数据确认 1440 / 390 的层级、7/5 拉伸与窄屏六行账本。
2. **接真实数据**：`stats_shared()` / `daily-checkin` / `load_book()` / `bookmark_count()` / `unlocked_count()` / `scoped_log_entries()`；保留 §5.1 的全部口径。
3. **接口径控件**：把现有 `StatsScopeSelect` 移进 02 章头；验证多台站 / 多操作员、单台站 / 单操作员、失效口径三种状态。
4. **补状态**：全零、无作答、正确率 0%、无通联、空报告导出、长标签。
5. **文案与 i18n**：按 §7.3 新增词条；不改现有 `learning.day-streak` 的值；跑 `cargo make i18n-pack`。
6. **无障碍与动效**：`<dl>`、`role="meter"`、`aria-live`、焦点环、count-up / 量条 / REDUCE。
7. **回归**：`navigation.spec.ts`、新增 `report.spec.ts`、`mobile_overflow.spec.ts`、`i18n_layout.spec.ts`；现代风与像素风各一档。
8. **设计板（已完成）**：`pg_report` 已提升为页面级板，`/report` 数据契约与覆盖矩阵已同步；本轮产品侧未执行。

### 7.5 性能与数据边界

- 数据量：8 个标量读数 + 1 个口径字符串；没有列表、没有图表数据序列、没有逐条渲染。
- `load_book()` 返回 `Rc`，只读 `.len()`；收藏可改用现有 `store::bookmark_count()`（直接取长度，避免 `load_bookmarks()` 克隆集合）；`stats_shared()` 已缓存，落地时只读 `.total` 字段，避免整份 `StudyStats` 克隆。
- `scoped_log_entries(scope)` 在口径等于共享 store 口径时直接返回会话级缓存（`stats_scope_select.rs:34-40`）；本页不额外克隆全量日志。
- 不包 `Deferred`：首屏就是封面 + 01；02 / 03 只有两项读数与三行说明，引入占位反而多一层。
- 不新增存储 key、不新增网络请求、不改变统计定义；页面打开后数据变化不假装实时，重新进入刷新。
- 导出卡片生成沿用现有 canvas；本方案不改变其尺寸、配色或导出链路。

---

## 8. 验收清单

### 8.1 功能

- [ ] 八项读数与旧页一一对应：累计作答 / 正确率 / 连续打卡 / 当前错题 / 收藏题目 / 解锁成就 / 通联记录 / DXCC 实体。
- [ ] 统计口径控件仍是同一个控件、同一组选项、同一个 `log-stats-scope` 持久化值；只影响通联两项。
- [ ] 切换口径后 QSO / DXCC 立即更新；03 的「通联口径」同步更新；学习读数不变。
- [ ] 导出仍生成 600×800 PNG，文件名 `study-report.png`；失败仍弹现有 Toast。
- [ ] 空报告仍可导出；无作答时正确率显示 `—`；无通联时两项显示 0 并有说明。
- [ ] 没有新增筛选（口径除外）、列表、分页、详情页、写操作、网络请求。
- [ ] `/report` 路由、标题、副标题、`set_title` 不变。

### 8.2 视觉与状态

- [ ] 八项读数收进 01 / 02 两块面板；没有 9 个带边框对象。
- [ ] 01 是 3 主 + 3 次；主读数 40px、次读数 24px；格间 1px 线，不是独立卡片。
- [ ] 正确率量条是 `--blue`，0 / 50 / 100 刻度；没有红 / 绿判定色。
- [ ] 整页只有一个实心橙 CTA（导出）；其它按钮 / 标签 / 读数都不是橙色。
- [ ] 03 有三行签发说明（卡片内容 / 范围 / 文件）与当前口径脚注；不是一个裸按钮。
- [ ] 暗色近黑、亮色非纯白；主题切换不重建 DOM、不发橙光。
- [ ] 封面有 `累计至今` / `LOCAL DATA` 标签（S9 板）与导语；产品页不新增页头标签。

### 8.3 版式与无障碍

- [ ] 1440 / 1024 / 900 / 720 / 640 / 480 / 390 七档无横向溢出；7/5 两栏在 <720 收单列。
- [ ] 01 在 <640 是六行账本；02 两项在 <480 收两行；口径控件与导出按钮 100% 宽。
- [ ] 唯一 `h1`；三章是 `<section>` + `aria-labelledby`；读数用 `<dl>`。
- [ ] 正确率有 `role="meter"` 与 `aria-valuenow`；无作答时不挂 meter，只给 `—` + 说明。
- [ ] 口径控件有可见标签；口径变化由 `aria-live="polite"` 播报；Tab 顺序为口径 → 导出。
- [ ] 焦点环 2px 虚线蓝；选择器 / 导出按钮都可见。
- [ ] 中文 ≥12px；11px 只用于等宽英文 / 数字；触控目标 ≥24px。
- [ ] 空态不挂 `role="alert"`；打印保留读数、隐藏按钮与量条动画。
- [ ] axe（WCAG 2.1 AA）静置态 0 violations（量条 / 渐变产生的 incomplete 单独记录）。

### 8.4 数据与性能

- [ ] 不新增存储 key、不新增网络请求、不改变 `correct_rate` / `streak` / `bookmarks` / `achievements` / QSO / DXCC 口径。
- [ ] 八项读数都能在 §4.7 找到来源；导语只做拼接，不引入新数据。
- [ ] `load_book` 只读长度；`scoped_log_entries` 复用共享口径缓存；不克隆全量日志。
- [ ] 页面只读一次；没有图表库 / canvas（导出除外）；不逐格挂信号 / 动画。
- [ ] 页面与导出卡片使用同一组 `ReportData`；不出现「页面一个数、卡片另一个数」。

### 8.5 设计板

- [ ] `pg_report` 已加入 `PROMOTED_PAGE_BOARDS`；计数为 186 页面级 + 0 骨架 + 12 规格 = 198。
- [ ] `pg_report.js` 通过 `node --check`；`constants.js` / `core.js` / `reference.js` 同样通过。
- [ ] `S9.ROUTE_DATA_OVERRIDES['/report']` 已登记来源、可得状态与空态；板内 DATA CONTRACT 显示「本地存档 · 无需联网」。
- [ ] 板内每项读数带 `data-source` / `data-contract`，页头与契约面板都有「示意样本 · 非业务读数」。
- [ ] 桌面与 360 / 390 / 480 移动预览无页面横向溢出；数据契约表只在面板内横向滚动。
- [ ] 控制台 0 error；产品页 `report.rs` 未改。

---

## 9. 查看方式与边界

### 9.1 现状

- **产品页（现代风）**：`http://127.0.0.1:3000/report`（3000 端口 trunk 热更新）。已按 §7.2 落地：`crates/app/src/pages/report.rs`（数据 + 皮肤派发）+ `report/modern/`（封面导语 / 01 / 02 / 03），像素风在 `report/pixel.rs` 保持旧版。
- **设计板**：`docs/design/modern/s9/src/pages/pg_report.js` 已替换为页面级板；`s9-report-*` 已加入 `docs/design/modern/s9/style/page-specific.css`；`pg_report` 已加入 `PROMOTED_PAGE_BOARDS`；`/report` 已加入 `S9.ROUTE_DATA_OVERRIDES`。
- **交付物**：本文档、`pg_report.js`、`page-specific.css`、`core.js`、`constants.js`、`reference.js`、覆盖矩阵与 `docs/README.md` 索引；产品侧新增 `pages/report/`、`kit_modern::ModernScaleMeter`、`ModernReadoutRow` 的 `emphasis` / `extra` 扩展、`22-report.css` 与三语词条；`LogDerived` 补 `live` / `operators` 两份 store 级派生（统计范围名与下拉选项共用）。
- **自检**：`node --check` 通过；S9 计数为 186 页面级 + 0 骨架 + 12 规格 = 198；桌面与 360 / 390 / 480 移动预览无页面横向溢出（数据契约表在面板内横向滚动）；控制台 0 error。
- **实测**：现代风 1440×900 下 01 面板约 281 高、02/03 约 268 高；390×844 下 01 是六行账本、02 两项收两行。`cargo make check-structure` / `check-ui` / `i18n-check`、`e2e/tests/report.spec.ts`（9 条，两套皮肤 + 长台站名 + 窄屏对齐）与 `mobile_overflow` / `i18n_layout`（`/report`，两套皮肤 × 三语）均通过。

### 9.2 查看方式

- 当前产品页（若 3000 端口在运行）：

  ```bash
  open http://127.0.0.1:3000/report
  ```

- 设计板（已落板）：

  ```bash
  python3 -m http.server 8765 --bind 127.0.0.1
  ```

  打开 `http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_report`；板头「移动端预览」可切 360 / 390 / 480。
- 设计板脚本没有版本号；若浏览器仍显示旧内容，先强刷（⌘⇧R）。

### 9.3 与现有规范的关系

- 本文的 `s9-*` 类名、`--*` token 与 `S9.*` 只服务 S9 设计板与 §7.2 的映射，不进入 `crates/app/` 的现代风 / 像素风（规范 §1.1）。产品侧的类名是 `md-*` / `ui::*`；宽度只由 `PageContainer` 决定，不搬 1200。
- 产品落地按 `AGENTS.md` 与 `docs/ui/modern.md` / `docs/ui/pixel.md`：文案走 `t()`，三语齐全；新增 `md-*` 类名要登记 `docs/ui/modern-classes.md`；横向排版跑 `mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts`。
- 本页没有弹层、没有第二根吸顶栏、没有写操作，因此不涉及 `use_modal_focus` / `use_scroll_lock` / `StickyPanel`。
- 导出卡片的画面（白底、青色顶条、6 项学习 + 2 项通联 + 本地水印）不在本方案内；本方案只改触发入口、说明与页面文案。
- `/progress` 的题库筛选、分类下钻、备考计划等能力不在本页复制；`/report` 只回答「我总共学了多少、通联了多少、能带走什么」。
