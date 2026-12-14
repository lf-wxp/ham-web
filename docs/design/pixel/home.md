# 首页设计版 · Pixel（对齐 S9 布局语言）

> **性质**：**Pixel UI 新版首页设计**，也是 [`design-spec.md`](design-spec.md) 六段式语法的**参考实现**。
> 这是新设计，**不沿用旧首页版式**；被取代的旧条款与落地改写见 §10.4。
> 本文只出设计，**产品代码未改**：`crates/app/src/pages/home/` 仍是「主显示屏 → 快速开始 → 知识频谱 →
> 今日值机 → 三列模块卡 → 六张全宽卡」的旧版式（实测见 §1.2）。
>
> **布局基线**：[`s9/src/pages/home.js`](../modern/s9/src/pages/home.js)（S9 首页板 `#/home`）与
> [`s9-console-design-spec.md`](../modern/s9-console-design-spec.md) §3–§8。取**布局逻辑与信息层级**，
> 不取深色玻璃、圆角、渐变、橙色行动色、细描边与光晕。
>
> **视觉基线**：[`docs/ui/pixel.md`](../../ui/pixel.md) §2 与
> [`docs/ui/decisions.md`](../../ui/decisions.md) §11.6。本文不新增 token、不新增 `pxl-*` 控件类；
> 页面块组件与命名见 [`design-spec.md`](design-spec.md) §5。
>
> **功能基线**：`crates/app/src/pages/home/*` 与 `crates/core` 的现行全部能力（12 个区块，见 §1.1）。
> 本文只换**位置与呈现**，不新增业务能力、不改判分与统计口径。
>
> **不适用范围**：其它页面怎么改。通用版式、信息层级与交互规则见 [`design-spec.md`](design-spec.md)；
> 本文只定首页。
>
> **视觉更新**：配色 / 字体 / 图标 / 间距 / 材质已由 [`pixel-press.md`](pixel-press.md) 取代（PIXEL PRESS，新版视觉）；
> 本文的版面结构、组件树、数据契约与 e2e 契约仍然有效。
> PIXEL PRESS 设计版把 Hero 右栏改成了**传播模拟**（`pixel-press.md` §3），
> 主显示屏的操作员 / 经验状态移到左栏的 OPERATOR 行。

---

## 0. 结论速览

把现在的「**七张全宽卡纵向堆叠**」改成 S9 的「**六段式值机台**」：

1. **Hero（L2 窗口）**：左栏一句主张、BAND（题库类别 + 版本）、一个主行动、三枚状态灯；
   右栏主显示屏（操作员 / 等级 / 经验格 / 两个读数）。题库版本与类别收进首行，不再单独占一张「快速开始」卡。
2. **备考信号 5fr + 知识频谱 7fr**：左栏 S 表（读数 + 13 格 + 峰值 + 差距），右栏 10 分类频谱（最弱一类高亮）。
3. **今日开台 1fr + 学习记录 1fr**：左栏三条任务 + 页脚入口；右栏两个累计读数 + 28 天值机记录带。
4. **实时传播**：一张 L1 卡里的三张等宽读数卡（太阳通量 / 地磁 / 最佳波段）+ 一行追台建议。
5. **快速入口**：5 块不等大 Bento（第一块主色描边、第二块跨两列），替代三列 19 条链接的模块卡。
6. **收尾**：2px 墨线 + 「今天，先把信号调到 S9」+ 每日挑战按钮。

**关键数字（现状 → 目标，均为实测口径，见 §1.2）**：

| 指标 | 现在（像素风） | 设计目标 | 依据 |
| --- | --- | --- | --- |
| 1440 文档高度 | **2,865px** | **≤ 2,200px**（预算 1,968） | §3.4 |
| 390 文档高度 | **3,926px** | **≤ 2,900px**（预算 2,776） | §3.4 |
| 1440 首屏 Hero | **536px** | **360–420px** | |
| 390 首屏 Hero | **546px** | **480–540px**（含主显示屏） | |
| 全宽内容卡 | **7 张** | **0 张** | |
| 页内链接 | **44 个（37 个唯一目标）** | **约 26–28 个** | 含外壳时 97 个 `a` |
| 页面主操作 | **4 个**（出发通联 / 开始练习 / 模拟考试 / 自定义组卷） | **1 个**（开始练习） | |
| 大屏 | **2 块**（主显示屏 / 频谱） | **2 块**（S 表 / 频谱） | Hero 改读数小屏 |
| `/api/solar` 请求 | **2 次**（实时 + 追台） | **1 次** | |

**一句话**：用 S9 的「主张 → 读数 → 今日 → 环境 → 入口 → 收尾」重排信息，用 Pixel 的「纸面 / 面板 / 屏幕 / 指示灯」
重画材质；不搬 S9 的深色玻璃，也不把 Pixel 做成第二套 S9。

---

## 1. 现状与诊断

### 1.1 功能盘点（唯一基线）

| 区块 | 现在负责什么 | 数据 | 状态 / 出口 |
| --- | --- | --- | --- |
| 主显示屏（`base_hero.rs`） | 操作员 / 等级 / 经验格 / S 表 / 28 天记录 / 出发通联 + 干扰图鉴 | `rpg::load_profile`、`exam_history::assess`、`study::load_daily` | 同步读本地；无数据 S 表为 `--` |
| 快速开始（`pixel_home.rs`） | 题库版本 + 类别 + 练习 / 模拟考 / 自定义组卷 | `QuestionBankSelector`、`bank_available` | 查询中拦跳转；不可用弹 Bubble |
| 知识频谱（`knowledge_spectrum.rs`） | 10 个一级分类正确率 → S 表格数；点柱进专项练习 | `study::load_stats`、`rig_panel::s_units` | 作答 < 5 的分类全灭 |
| 今日值机（`quest_board.rs`） | 每日挑战 / 排查到期干扰 / 推进通联路线 | `daily-challenge`、`mistake-book`、`rpg::load_stars` | 灯 + 进度；整行链接 |
| 三列模块卡（`modules.rs`） | 考试中心 / 知识库 / 工具，共 19 条链接 | 静态数据 | 标题链接 + 每条独立链接 |
| 学习计划（`StudyPlanCard`） | 设定考试日期后给今日任务 | `learning-plan`、`study-daily` | 无计划时不渲染 |
| 今日学习队列（`review_card.rs`） | 到期错题 / 到期卡片 / 最弱分类 | `mistake-book`、`card-schedule`、`study::load_stats` | 无复习项时不渲染 |
| 知识卡片（`cards_card.rs`） | 到期卡片数与入口 | `card-schedule` | 无卡片时给「开始学习」 |
| 每日一题（`daily_question.rs`） | 当天题目预览 + 连续打卡 | 题库 A、`daily-checkin` | 题目加载前空白 |
| 实时追台建议（`wanted_card.rs`） | 缺失 DXCC 前缀前 3 + 传播等级 + 波段建议 | `/api/solar`、`dxcc_wanted_done`、日志 | 无内容时不渲染 |
| 实时传播条件（`propagation_widget.rs`） | 太阳通量 / K 指数 / 黑子数 + 传播等级 + 重试 | `/api/solar` | LoadingBlock / 失败重试 / 空态 |
| 28 天值机记录（`log_strip.rs`） | 近 28 天每天一格，深浅 = 当天作答量 | `study-daily` | 全零时一句空态 |

**总数**：**12 个产品区块**；**7 张 `section.pxl-card` + 1 个 `pxl-window`**；**44 个页内链接**（37 个唯一目标）；
**0 个搜索 / 筛选 / 轮询**（`/api/solar` 进入时一次，重试手动）。

### 1.2 现状实测

**口径**：`target/dev-dist` 本地 dev 产物（2026-12-14）、像素风、亮色、无存档、无后端；
1440×900 与 390×844；`document.documentElement.scrollHeight`；数字取整到像素。

| 视口 | 文档高 | Hero | 快速开始 | 知识频谱 | 今日值机 | 模块卡行 | 下方卡片区 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440 | **2,865px** | 536px | 304px | 273px | 193px | 263px | 876px |
| 390 | **3,926px** | 546px | 321px | 291px | 193px | **1,055px** | 1,022px |

S9 首页板在同一口径下的实测（1400×1000，板内容宽 **1,074px**，不是 1400）：

| 段 | S9 高度 |
| --- | --- |
| Hero | 387 |
| 规则线 | 1 |
| 备考信号 + 频谱 | 283 |
| 今日开台 + 记录 | 220 |
| 实时传播 | 229 |
| 快速入口 | 312 |
| 收尾 | 46 |
| 段间距（上表未计入） | 159 |
| **合计** | **1,637** |

> **可比性提醒**：S9 板内容宽 1,074，像素首页内容宽 1,168（版心 1,200 减左右内距）。
> 高度差主要来自「一块内容一张全宽卡」而不是信息量：像素首页的信息量与 S9 基本一致，
> 但纸张密度更低（18px 正文、2px 框、16px 内距），所以目标上限取 2,200 而不是 1,637。

### 1.3 七个结构问题

1. **没有 S9 的双栏节奏**。七张卡全是 1,168px 宽的单列，读者从上到下一路滚，眼睛没有「左读数 / 右读数」的对照点。
2. **首屏同时抢注意力**。Hero（536px）里已有一块大屏、两条 CTA、三组读数；紧接着又是 304px 的「快速开始」，
   真正的备考信号（S 表）与频谱被推到 1,000px 以下。
3. **窄屏模块卡失控**。390 下三列模块卡合计 1,055px，占整页 27%；它们只是入口目录，却比「今日任务」更重。
4. **外壳不统一**。Hero 是 `pxl-window`（L2），中间是 `SectionCard`（L1），模块卡是手写 `<div>` + `pxl-card`，
   而卡片内又有手写标题行 —— 读者分不清层级，维护时也找不到唯一来源。
5. **重要读数没有落点**。S 表、频谱、记录带都是「看一眼就知道下一步」的内容，却分散在 Hero、第二屏和底部卡片里。
6. **实时数据分成两处、两次请求**。`propagation_widget` 与 `wanted_card` 各自请求 `/api/solar`；
   追台建议在页面最底部，与实时传播隔了三张卡。
7. **没有收尾**。页面在「实时传播条件」后直接结束；没有 S9 那种「今天先做一件事」的收束。

### 1.4 与 S9 首页板的对应

逐项对照（含「不搬」清单）见 [`design-spec.md`](design-spec.md) 附录 A。首页只记三处**有意的不同**：

1. **Hero 右侧不是传播模拟，而是主显示屏**。传播模拟是「教一个概念」，主显示屏是「报我的状态」；
   首屏该回答的是后者。传播模拟留在 `/propagation` 与知识库，不在首页重复。
2. **S 表独立成 5fr 面板，不留在 Hero**。Hero 只保留经验格与两个读数，避免 S 表在首屏出现两次。
3. **数值用七段读数、状态用灯、材质用纸面与硬描边**。这三样是像素风的辨识度，不是对 S9 的偏离。

---

## 2. 主张与信息层级

### 2.1 主线

> 先确认「我在什么状态」（操作员 / 等级 / 经验）→ 看「我离合格线还差多少」（S 表 / 频谱）→
> 看「今天开哪三件事」（今日开台）→ 看「外面传播怎么样」（实时传播）→ 从「常用入口」出发 → 收尾。

这条链与 S9 的 `Hero → 备考信号 → 今日开台 → 学习记录 → 实时传播 → 快速入口与收尾` 同构，
只是把 S9 的「传播模拟」换成了 Pixel 的「主显示屏」。

### 2.2 一屏一个落点

按 [`design-spec.md`](design-spec.md) §4.1：

| 顺序 | 落点 | 载体 | 只出现一次 |
| --- | --- | --- | --- |
| 1 | 我在哪 | Hero 主显示屏 | 导航里不再放等级 / 经验 |
| 2 | 差多少 | S 表（5fr） | 不放进 Hero，不再出现在 Bento |
| 3 | 练什么 | 知识频谱（7fr） | 不重复分类计数 |
| 4 | 今天做什么 | 今日开台三行 | 复习 / 卡片 / 计划只做页脚入口 |
| 5 | 外面如何 | 实时传播 | 追台建议并入同一张卡 |
| 6 | 从哪出发 | Bento 5 格 | 不再铺 19 条链接 |
| 7 | 收尾 | 墨线 + 一句 + 按钮 | 不再套卡片 |

### 2.3 三档信息深度

- **屏**：S 值、经验、今日已答、连续天数、K 指数、最佳波段 —— 只用 `Readout` / `pxl-display` / `pxl-stat`。
- **纸**：题库说明、差距句、平均分、追台建议、空态 —— 12px 灰字，不上屏。
- **行**：任务、页脚入口、Bento 格 —— 整行 / 整格是链接。

### 2.4 材质分配

| 层 | 首页用在哪 | 数量 |
| --- | --- | --- |
| L2 窗口 | Hero | 1 |
| L1 平卡 | 备考信号 / 频谱 / 今日开台 / 学习记录 / 实时传播 / Bento | 6 |
| 屏幕 | S 表、频谱（大屏 2）；Hero 读数小屏、记录带细屏（不计） | 2 + 2 |
| 灯 | Hero 三灯；今日开台三行各一盏 | 6 处，均有文字 |

---

## 3. 骨架

### 3.1 桌面骨架（≥ 1024px）

版心 1,200px，1440 视口内容宽 1,168px；区段间距 24px（`mt-6`），双栏间距 16px（`gap-4`）。

```text
┌──────────────────────────── HERO · pxl-window（目标 360–420px）────────────────────────────┐
│ ┌───────────────────────────────┐  ┌───────────────────────────────────────────────────┐ │
│ │ ON AIR / 今日值机   [BAND A B C]│ │ 操作员 · LV 7                                     │ │
│ │ 题库版本 + 说明                 │ │ [radio sprite]  无线电报务员 · 距合格线还差 2 格   │ │
│ │ 从第一道题，                    │ │ ┌───────────────────────────────────────────────┐ │ │
│ │ 到你的操作证                    │ │ │ MAIN · 经验 ▓▓▓▓▓▓▓░░░░░░  42 / 80           │ │ │
│ │ [开始练习] [↵] [自定义组卷]      │ │ │ 今日已答 24        连续 6 d                    │ │ │
│ │ 无需注册 · 进度只存在本机        │ │ └───────────────────────────────────────────────┘ │ │
│ │ ● RX 接收中 ● TX 待发射 ● S9     │ │                                                   │ │
│ │ 通联路线 = … [干扰图鉴]          │ │                                                   │ │
│ └───────────────────────────────┘  └───────────────────────────────────────────────────┘ │
│ ─────────────────────────── 2px 主色规则线 ────────────────────────────────────────────── │
└───────────────────────────────────────────────────────────────────────────────────────────┘

┌──────────── 5fr ─────────────┐  ┌──────────────── 7fr ───────────────────────────────┐
│ 备考信号 / S-METER    PASS S9│  │ 知识频谱 / 10 分类            10 分类 · S9 合格线  │
│ ┌──────────────────────────┐ │  │ ┌────────────────────────────────────────────────┐ │
│ │ 备考信号 · A 类    [S7]  │ │  │ │ 法规 · S6                          [S6]         │ │
│ │ 1 3 5 7 9 +20 +40        │ │  │ │ ▁▂▃▅▆▇█▆▅▃ 10 根柱（最弱琥珀）                │ │
│ │ 距合格线还差 2 格        │ │  │ └────────────────────────────────────────────────┘ │
│ │ 最近 3 次平均 62% · S9 线│ │  │ 每根柱 = 一个分类 · 点柱进专项练习                  │ │
│ └──────────────────────────┘ │  │                                                    │
└──────────────────────────────┘  └────────────────────────────────────────────────────┘

┌──────────── 1fr ─────────────┐  ┌──────────────── 1fr ───────────────────────────────┐
│ 今日开台 / 三件事    DAILY   │  │ 学习记录 / 近 28 天        WATERFALL · 单位：题     │
│ ● 已完成   每日挑战    9 / 10│  │ 已答题数 1,284      连续天数 18 d                  │
│ ● 待发射   排查干扰    32 条 │  │ ┌────────────────────────────────────────────────┐ │
│ ● 随时可做 推进路线   12 / 30│  │ │ ░░▓▓░▓░░▓▓▓░… 28 天值机记录带                  │ │
│ ──────────────────────────── │  │ └────────────────────────────────────────────────┘ │
│ 每日一题 →   知识卡片 4 张 → │  │ 备考计划 · 今日 20 题 →（有计划时）                 │
└──────────────────────────────┘  └────────────────────────────────────────────────────┘

┌───────────────────────── 实时传播条件（L1 卡）───────────────────────────────────────────┐
│ 太阳通量 [优秀] 142  │  地磁 [安静] Kp 2  │  最佳波段 [开放] 20m                            │
│ ▁▂▃▅▆▇█              │  ▂▃▅▆▇█▆           │  ▃▅▆▇█▆▅                                        │
│ ─────────────────────────────────────────────────────────────────────────────────────── │
│ 传播条件：良好 · 追台建议：高波段（10/12/15m）活跃 · 最想要：P5 · 9M2 · VK9               │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────── 快速入口（区段头 + Bento）──────────────────────────────────────┐
│ 快速入口                                              常用动作，一步直达                  │
│ ┌─────────────────────┐ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 01 / QUICK           │ │ 02 / QUICK                                                  │ │
│ │ 模拟考试             │ │ 错题集                                                      │ │
│ │ TX WINDOW · 40 题 / 60 min │ 32 条待排查                                            │ │
│ └─────────────────────┘ └─────────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────┐ ┌─────────────────────┐ ┌───────────────────────────────────────┐ │
│ │ 03 / QUICK 波形实验室│ │ 04 / QUICK 学习进度 │ │ 05 / QUICK 考试速查                   │ │
│ └─────────────────────┘ └─────────────────────┘ └───────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────────────┘

──────────────────────────── 2px 墨线 ───────────────────────────────────────────────────────
今天，先把信号调到 S9                                              [每日挑战]
一次 10 分钟的定时练习，就够了
```

### 3.2 平板（640–1023px）

- Hero 保持单列（`lg` 才两列）：先主张与 CTA，主显示屏在下；主显示屏只保留「操作员 + 经验 + 两个读数」。
- 读数双栏从 `md`（768）起 `5fr/7fr`；768 下约 300 / 420px，S 表与 10 根频谱柱仍可读。
- 今日双栏从 `md`（768）起 `1fr/1fr`；768 下每栏约 350px，三行任务与两条计数不挤。
- 实时三卡从 `sm`（640）起三列；640 下每张约 190px，数值与徽标仍放得下。
- Bento 从 `sm` 起三列，第一块主色、第二块 `sm:col-span-2`。

### 3.3 手机（≤ 639px）

```text
[ON AIR / 今日值机]
[BAND A B C] [版本下拉] [刷新]
无需注册 · 进度只存在本机
从第一道题，
到你的操作证
[开始练习] [自定义组卷]
● RX  ● TX  ● S9
通联路线 = … [干扰图鉴]
┌ 主显示屏 ─────────────────┐
│ 操作员 · LV 7              │
│ 经验 ▓▓▓▓▓░  42 / 80      │
│ 今日已答 24   连续 6 d    │
└───────────────────────────┘
─────────────────────────────
[备考信号 / S-METER]
[S 表 + 读数 + 差距]
─────────────────────────────
[知识频谱 / 10 分类]
[5 列 × 2 行柱]
─────────────────────────────
[今日开台 / 三件事]
[三行 + 页脚入口]
─────────────────────────────
[学习记录 / 近 28 天]
[两个计数 + 记录带]
─────────────────────────────
[实时传播条件]
[三卡纵排]
─────────────────────────────
[快速入口]
[2 列 Bento]
─────────────────────────────
今天，先把信号调到 S9
[每日挑战]
```

- 首屏顺序不能变：**标签 → BAND → 主张 → 主行动 → 次行动 → 三灯 → 主显示屏**。
  390 下「开始练习」必须落在 844 视口内（含 66px 顶栏）。
- 知识频谱在 `< 400px` 沿用已有的 5 列两行规则（`radio.css`），每根柱 ≥ 24px。
- 实时三卡纵排；Bento 两列，第二块不再跨列。

### 3.4 高度预算

| 段 | 1440 预算 | 390 预算 |
| --- | --- | --- |
| 页首留白 | 48 | 32 |
| Hero | ≤ 420 | ≤ 520 |
| 备考信号 | ≤ 340 | ≤ 300 |
| 知识频谱 | （同一行取高者） | ≤ 300 |
| 今日开台 | ≤ 300 | ≤ 320 |
| 学习记录 | （同一行取高者） | ≤ 240 |
| 实时传播 | ≤ 260 | ≤ 400 |
| 快速入口 | ≤ 400 | ≤ 380 |
| 收尾 | ≤ 80 | ≤ 100 |
| 区段间距 | 5 × 24 = 120 | 7 × 24 = 168 |
| **合计** | **约 1,968** | **约 2,776** |
| **验收上限** | **2,200** | **2,900** |

上限与预算的差额留给英 / 西语长文案、18px 正文与字体加载后的行高差。

---

## 4. 逐块设计

### 4.1 Hero（`hero.rs` + `main_display.rs`）

**左栏**

| 元素 | 内容 | 实现 |
| --- | --- | --- |
| 值机标签 | `home.hero-kicker`「ON AIR / 今日值机」 | `pxl-label text-xs text-muted-foreground` |
| BAND | 类别键 A / B / C + 版本下拉 + 刷新 | `QuestionBankSelector` 的像素紧凑分支（§6.1） |
| 说明 | `home.hero-picker-note` | 12px 灰字 |
| 主张 | `home.hero-title-a` / `b` / `em` | `h1#home-title.pxl-title text-2xl sm:text-3xl`（不超过 36px） |
| 主行动 | `home.start-practice`「开始练习」 | `ButtonLink Variant::Default Size::Lg led=Rx led_on` |
| 键提示 | `↵` | `pxl-kbd`，`aria-hidden` |
| 次行动 | `exam.custom-paper`「自定义组卷」 | `ButtonLink Variant::Ghost` |
| 信任条 | `home.hero-trust` | 12px 灰字 |
| 三灯 | `home.hero-led-rx/tx/info` | `Led` + 文字；`Rx` 亮、`Tx` 灭、`Info` 亮 |
| 隐喻说明 | `home.rpg-entry-legend` +「干扰图鉴」 | 12px 灰字 + `ButtonLink Variant::Outline Size::Xs` |

**右栏主显示屏**

- 纸面：`PixelSprite name="radio"` + `home.operator-tag`（`OPERATOR · LV n`）+ `rank_label` + 差距句。
- 屏幕（**读数小屏**，`role="progressbar"` 的经验格 + 两个 `Readout`）：
  一行 `MAIN` 标签；16 格经验电平；今日已答 / 连续天数，每个读数带完整读屏文本。
- **不放 S 表**（移到 4.2），**不放 28 天记录**（移到 4.3），**不放题库选择器**（在左栏 BAND）。

**为什么 Hero 只有一块屏**：首屏要回答「我在哪、下一步做什么」，不是展示所有读数。
S 表与记录带各有更合适的落点；Hero 塞三块屏会让首屏高度回到 536px。

### 4.2 01 备考信号 / S-METER（5fr）+ 02 知识频谱 / 10 分类（7fr）

**备考信号**

- `SectionCard`，标题 `home.readiness-panel`「备考信号 / S-METER」，meta `home.readiness-kicker`「PASS LINE S9」。
- 卡内一块 `pxl-display`：
  - 顶部：`home.readiness-signal` + 当前类别；右侧 `Readout`（`S7` / `--`）。
  - `SignalMeter`：13 格 + S9 标记 + 峰值保持（`peak` 必须是真实考过的最好一次）。
  - 底部：`home.s-gap`「距合格线还差 N 格」/ `home.s-pass` / `home.s-none`；
    `home.readiness-average` 与 verdict（`kt_tracked`）；`home.s9-pass-line`。
- 切换 BAND 后即时重算；不重新进页面、不发请求。

**知识频谱**

- 保留现有 `KnowledgeSpectrum` 与 `SpectrumBar`：10 根柱、每根一个专项练习链接、`data-weak` 琥珀、`data-plus` 绿色。
- 标题 `home.knowledge-spectrum-panel`「知识频谱 / 10 分类」，meta `home.knowledge-spectrum-legend`。
- 屏幕顶部读出当前悬停 / 聚焦的分类与 S 值；默认选中**最弱一类**。
- 切 BAND 后，柱子、链接与读数一起重算（现在固定用 `main_bank_pass`，落地时改为跟随首屏 BAND）。

**为什么左窄右宽**：S 表是一块「仪表」，内容固定；频谱有 10 根柱与标签，需要更多宽度。
反过来会让频谱的 10 个中文标签挤成两行、S 表留出大片空白。

### 4.3 03 今日开台 / 三件事（1fr）+ 04 学习记录 / 近 28 天（1fr）

**今日开台**

- `SectionCard`，标题 `home.onair-panel`「今日开台 / 三件事」，meta `home.onair-checklist`「DAILY CHECKLIST」。
- 三行统一为「灯 + 状态词 → 任务名 → 右注 → 箭头」，整行是链接：

| 行 | 状态词 | 任务 | 右注 | 去向 |
| --- | --- | --- | --- | --- |
| 1 | `rpg.done-tag` / `home.onair-state-todo` | `learning.daily-challenge` | 答对 / 总数，或 10 题 | `/daily-challenge` |
| 2 | 同上 | `rpg.revenge-all` | 待排查条数 | `/battle?mode=revenge` |
| 3 | `home.onair-state-open` | `rpg.quest-stage` | `home.stars-count` | `/map` |

- 页脚（12px，卡片内一条虚线分隔）：
  - `home.daily-question`「每日一题」→ `/practice`
  - `shell.study-cards`「知识卡片」· N 张到期 → `/cards`
  - `common.study-plan`「备考计划」· 今日 N 题 → `/progress#plan`（仅设定计划时出现）

**学习记录**

- `SectionCard`，标题 `home.record-panel`「学习记录 / 近 28 天」，meta `home.record-kicker`。
- 上方两列：`home.answered`「已答题数」+ `home.streak-days-label`「连续天数」；数字用 `pxl-stat`（Silkscreen，非七段大屏）。
- 下方 `LogStrip`：28 格、五档亮度，今天一道琥珀下沿；全零时显示 `home.waterfall-empty`。
- 记录带是**细屏**（12px 高），不计入「大屏两块」；整条 `role="img"`，每格 `title` 给日期与题数。

**为什么两张卡等重**：今日三件事是「行动」，记录是「反馈」；3 行 vs 28 格，内容量相近，
等宽才能并排比较。左栏宽右栏窄会让 28 格变成细线；右栏宽左栏窄会让三行任务留白过多。

### 4.4 05 实时传播

- `SectionCard`，整卡链接 `/solar`，标题 `home.live-propagation`「实时传播条件」，meta 更新时间（`home.live-note`）。
- 卡内三张等宽 `LiveCard`：
  1. `home.solar-flux` 太阳通量：数值 + 传播等级徽标（`home.excellent` / `good` / `fair` / `poor`）。
  2. `home.geomagnetic` 地磁：K 指数 + `home.live-quiet` / `home.live-active`。
  3. `home.best-band` 最佳波段：当前时段最好的一条波段 + 条件词。
- 每卡底部一条 7 根细波形（纯装饰，`aria-hidden`）；颜色只用 `bg-primary`，不新增色相。
- 卡底一行：`home.conditions` + 传播等级；`radio.based-on-your-log` / `radio.track-them` 给出追台建议与最想要前 3
  （原 `WantedCard` 的内容），不再单独成卡。
- 失败态：一行 `home.live-unavailable` + `exam.retry` + `home.details`；重试按钮 `relative z-10` 浮在整卡链接之上。
- 一次 `/api/solar` 同时喂三张卡与追台建议，**不再第二次请求**。

**为什么不是三张独立卡**：三项是同一次请求、同一时刻的读数，放在一张卡里读者才知道它们是一组；
三张独立卡会让人以为是三次刷新，也会让 390 下多出两张卡的外框。

### 4.5 06 快速入口

- 区段头：`HomeSectionHead`，标题 `home.quick-actions`「快速入口」，注记 `home.quick-note`。
- Bento：`grid grid-cols-2 gap-3 sm:grid-cols-3`；第一块 `border-primary`（唯一主色描边），第二块 `sm:col-span-2`。

| # | 标题 | 注释 | 去向 | 特殊 |
| --- | --- | --- | --- | --- |
| 01 | `shell.mock-exam`「模拟考试」 | `home.quick-exam-note`（`TX WINDOW · {} 题 / {} min`） | `/exam?bank=…&v=…` | 主色描边；过题库守卫 |
| 02 | `shell.mistakes`「错题集」 | `home.quick-mistakes-note`（待排查条数） | `/mistakes` | `sm:col-span-2` |
| 03 | `/waveform-lab` 路由标题「波形实验室」 | `home.quick-lab-note` | `/waveform-lab` | — |
| 04 | `shell.progress`「学习进度」 | `home.quick-progress-note` | `/progress` | — |
| 05 | `/reference` 路由标题「考试速查」 | `home.quick-reference-note` | `/reference` | — |

- 每格：左上 `NN / QUICK`（`pxl-label`）、右上像素图标、标题、注释、右下 `ChevronRight`。
- 整格是链接；`aria-label` 只给标题，注释用可见文字，不拼进链接名。
- 旧模块卡的 19 条链接不再铺在首页：完整目录在顶栏下拉、移动端菜单与全站搜索里。

**为什么是这 5 个**：它们是「首页最常点的下一步」——考一套、看错题、算一个值、看进度、查一条法规。
其余入口都有一条更短的路径（顶栏 / 搜索），不需要在首屏争位置。

### 4.6 07 收尾

- 2px 墨线（`border-t-2 border-ink/20`）上方留 32px，正文左、按钮右。
- 标题 `home.closing-title`「今天，先把信号调到 S9」；副文 `home.closing-note`；
  按钮 `learning.daily-challenge`「每日挑战」。
- 不使用卡片外壳：收尾是页面句号，不再是一张可点的卡。

### 4.7 页尾与外壳

- 首页没有自测题与相关主题（与现在一致），页尾仍由站点外壳提供；本方案不新增页尾块。
- 底部移动 Tab / 顶栏导航不变；首页不重复导航入口。

---

## 5. 组件结构

### 5.1 组件树（落地时）

命名与 `crates/app/src/kit_modern/home/` **平行**，让两套皮肤的结构一眼能对上；
材质与实现各自独立（[`design-spec.md`](design-spec.md) §5.2）。

```text
PixelHomePage（pixel_home.rs：只做编排、题库守卫、BAND 状态）
├─ Hero（hero.rs，L2 窗口）
│  ├─ QuestionBankSelector compact（现有件，补像素紧凑分支）
│  ├─ ButtonLink ×3
│  ├─ Led ×3
│  └─ MainDisplay（main_display.rs，沿用 base_hero.rs 的职责）
│     ├─ PixelSprite
│     ├─ Readout ×2
│     └─ 经验电平格（role="progressbar"）
├─ 读数双栏（grid 5fr/7fr）
│  ├─ Readiness（readiness.rs）
│  │  ├─ Readout + SignalMeter
│  │  └─ SectionCard
│  └─ KnowledgeSpectrum（现有）
├─ 今日双栏（grid 1fr/1fr）
│  ├─ OnAir（onair.rs）
│  │  └─ OnAirRow ×3（onair_row.rs）
│  └─ Record（record.rs）
│     ├─ 两个 pxl-stat 计数
│     └─ LogStrip（现有）
├─ Live（live.rs）
│  └─ LiveCard ×3（live_card.rs）
├─ QuickActions（quick_actions.rs）
│  ├─ HomeSectionHead（section_head.rs）
│  └─ QuickTile ×5（quick_tile.rs）
└─ Closing（closing.rs）
```

### 5.2 复用件与新增件

| 文件 | 角色 | 关键 props | 说明 |
| --- | --- | --- | --- |
| `SectionCard`（现有） | L1 卡外壳 | `title` / `meta` / `href` / `id` | 首页所有内容卡统一用它 |
| `Readout`（现有） | 七段读数 | `text` / `label` / `scale` / `tone` | 只在 `pxl-display` 里 |
| `SignalMeter`（现有） | S 表 | `units` / `peak` / `label` | 只在 `pxl-display` 里 |
| `Led`（现有） | 状态灯 | `tone` / `state` / `small` | 旁边必须有文字 |
| `Stat`（现有） | 统计格 | `label` / `value` | **不用**：它自带 `pxl-card`，放进记录卡会变成卡中卡 |
| `LogStrip`（现有） | 28 天记录带 | 无 | 移到 `Record` |
| `QuestionBankSelector`（现有） | BAND 选择 | `compact` | 新增像素紧凑分支，见 §6.1 |
| `spectrum_bar` / `KnowledgeSpectrum`（现有） | 频谱 | `bank` | 改为跟随首屏 BAND |
| `HomeSectionHead`（新） | 卡片外区段头 | `title` / `note` / `id` | `pxl-section-head` + 右注 |
| `Hero`（新） | 首屏容器 | `version` / `bank` / `disabled` / `on_navigate` | 只做视图，不持有题库逻辑 |
| `MainDisplay`（新，沿用 `base_hero.rs`） | 首屏右栏 | `bank` | 操作员 / 等级 / 经验 / 两个读数 |
| `Readiness`（新） | S 表卡 | `bank` | 与频谱共用 `assess` 口径 |
| `OnAir` / `OnAirRow`（新） | 今日三件事 | `row` | 整行链接 |
| `Record`（新） | 记录卡 | 无 | 计数 + `LogStrip` |
| `Live` / `LiveCard`（新） | 实时读数 | `label` / `value` / `tag` / `tone` / `bars` / `loading` | 非链接，整区段链接 `/solar` |
| `QuickActions` / `QuickTile`（新） | Bento | `index` / `title` / `note` / `href` / `accent` / `wide` | 整格链接 |
| `Closing`（新） | 收尾 | 无 | 不套卡片 |

### 5.3 旧组件归并表

| 旧组件 | 新位置 | 处理 |
| --- | --- | --- |
| 快速开始（页面内联） | Hero 的 BAND 行 | 拆成 `Hero`；题库逻辑仍由 `PixelHomePage` 持有 |
| `modules.rs` | 快速入口 Bento | 19 条链接收成 5 个主入口；完整目录留给导航 / 搜索 |
| `review_card.rs` | 今日开台三行 | 到期错题 / 卡片 / 最弱分类变成行状态与右注 |
| `cards_card.rs` | 今日开台页脚 | 只留「知识卡片 · N 张到期 →」一行 |
| `daily_question.rs` | 今日开台页脚 | 首页不再预览题干；**保留** `touch_today()` 的打卡副作用 |
| `wanted_card.rs` | 实时传播卡底 | 波段建议 + 最想要前 3 并进实时传播，不再单独请求 |
| `study_plan_card`（现有） | 今日开台页脚 | 有计划时给「备考计划 · 今日 N 题 →」 |
| `propagation_widget.rs` | 实时传播 | 改成三张 `LiveCard` + 追台建议一行 |
| `base_hero.rs` | Hero 右栏 | 去掉 S 表与 28 天记录，只留操作员 / 等级 / 经验 / 两个读数 |

---

## 6. 交互与状态

### 6.1 首屏 BAND（题库选择器）

- 新增 `QuestionBankSelector` 的**像素紧凑分支**：`pxl-label` + `ChipGroup`（A / B / C）+ `Select`（版本）+ 刷新图标按钮。
  与完整版共用同一份 `versions` / `available_banks` / `refresh` 逻辑，只换包装 DOM。
- 类别键 `role="radio"` + `aria-checked`；版本下拉 `combobox`，无障碍名仍是「选择题库版本」。
- 切换类别 / 版本后：Hero 的「开始练习」「自定义组卷」链接更新；S 表、频谱、今日开台的最弱分类一起重算；
  不重新请求题库内容，不下载 B / C 类题库来「判断可用性」。
- 查询中：选择器禁用，CTA 只拦跳转、不弹「不可用」；查询失败：保持当前选择，提示可刷新。

### 6.2 主行动与守卫

- 「开始练习」是首屏唯一实心按钮（`Size::Lg`，`led=Rx led_on`）。
- 题库不可用 / 仍在查询时，点击只 `prevent_default()`：
  - 查询中：不提示（结果马上到）；
  - 不可用：`home.question-bank-is-unavailable` 提示，留在首页。
- 「自定义组卷」是次操作（`Ghost`）；「干扰图鉴」留在隐喻说明里（`Outline Xs`），不抢主行动。

### 6.3 读数与入口

- S 表：`role="meter"`（`SignalMeter` 内置），读屏文本「S7 / 无读数」；峰值是真实考过的最好一次。
- 频谱：每根柱是链接，最小 24×24；焦点环 2px 虚线；屏幕顶部读数随悬停 / 聚焦更新。
- 今日开台：整行链接，灯 + 状态词 + 任务 + 右注 + 箭头；键盘逐行走；焦点环画在整行。
- 学习记录：记录带 `role="img"`，整条 `aria-label`；格子 `title` 给日期与题数。
- 实时传播：整卡链接 `/solar`；重试按钮 `relative z-10`；失败不隐藏三卡骨架。
- Bento：整格链接；`aria-label` 只给标题；悬停换主色描边 + 浅强调底；按下 `motion-press`。
- 收尾：按钮是唯一动作，回车可达。

### 6.4 键盘与焦点

- Tab 顺序：BAND 控件 → 主行动 → 次行动 → 干扰图鉴 → 主显示屏（若可聚焦）→ S 表（不可聚焦）→
  频谱柱 → 今日三行 → 页脚入口 → 实时卡 → Bento → 收尾。
- 焦点环是 2px 虚线 + 3px 偏移；整卡可点的卡片焦点画在整张卡上（`pxl-card-link`）。
- 不新增键盘快捷键；`↵` 只是视觉提示，不绑定全局键。

### 6.5 加载 / 空 / 失败

| 区块 | 加载 | 空 | 失败 |
| --- | --- | --- | --- |
| 题库选择器 | 一行「正在加载题库版本…」 | 无可用题库：说明 + 刷新 | 错误块 + 手动重试 |
| S 表 | 无数据即 `--` | `home.s-none` | 无网络请求，不会失败 |
| 频谱 | 无数据即全灭 | `home.spectrum-few` | — |
| 今日开台 | 同步读本地 | 0 项未完成显示「已完成」 | — |
| 学习记录 | 同步读本地 | `home.waterfall-empty` | — |
| 实时传播 | 三卡 `—` + `aria-busy` | 无数据 `—` | 一行失败 + 重试 + 详情 |
| Bento 计数 | 同步读本地 | 0 条显示 0 | — |

### 6.6 降级

- `prefers-reduced-motion` / `data-pixel-motion="off"`：入场、闪烁、波形动画静止；内容不隐藏。
- 打印：屏幕、灯、Bento 悬停效果不输出；正文按纸面排版。
- 强制颜色：灯、S 表格子、频谱格子、记录带用系统色描边，状态不只靠颜色。

---

## 7. 响应式

| 视口 | Hero | 读数双栏 | 今日双栏 | 实时 | 快速入口 | 收尾 |
| --- | --- | --- | --- | --- | --- | --- |
| ≥ 1280 | 两列 1.05fr / 1fr | 5fr / 7fr | 1fr / 1fr | 三列 | 三列，第二块跨两列 | 左右 |
| 1024–1279 | 两列 | 5fr / 7fr | 1fr / 1fr | 三列 | 三列 | 左右 |
| 768–1023 | 单列 | 5fr / 7fr | 1fr / 1fr | 三列 | 三列 | 左右 |
| 640–767 | 单列 | 单列 | 单列 | 三列（每卡 ≥ 190px） | 三列 | 上下 |
| 400–639 | 单列 | 单列 | 单列 | 单列 | 两列 | 上下 |
| ≤ 399 | 单列 | 单列 | 单列 | 单列 | 两列 | 上下 |

- 断点只用 Pixel 的五档（`2xs 360 / xs 400 / sm 640 / md 768 / lg 1024 / xl 1280`），不写任意值。
- 320px 下：BAND 行允许折行；频谱 5 列两行；按钮标签允许换行（像素风 `btn_wrap_class` 为空，靠内距与字号收）。
- 任何一档都不允许整页横向滚动；`docW` 必须等于视口宽。

---

## 8. 数据与状态契约

### 8.1 本地数据

| key / 函数 | 用途 | 区块 |
| --- | --- | --- |
| `rpg::load_profile()` | 等级、经验、连续天数 | Hero / 学习记录 |
| `exam_history::load()` + `assess(history, bank)` | S 表、峰值、平均分、verdict | 备考信号 |
| `study::load_stats()` | 总答题数、分类正确率 | 知识频谱 / 学习记录 |
| `study::load_book()` | 到期错题数 | 今日开台 |
| `study::load_daily()` | 28 天作答量 | 学习记录 |
| `daily-challenge` | 今日挑战完成情况 | 今日开台 |
| `card-schedule` | 到期 / 已学卡片数 | 今日开台页脚 |
| `learning-plan` | 计划日期与今日任务 | 今日开台页脚 |
| `dxcc_wanted_done` + 日志摘要 | 缺失 DXCC 前缀 | 实时传播卡底 |
| `daily-checkin` | 连续打卡 | 首页挂载时仍调用一次 `touch_today()`，`profile.streak` 读同一份 |

### 8.2 网络

| 接口 | 字段 | 用途 | 轮询 / 缓存 |
| --- | --- | --- | --- |
| `/api/solar` | `updated` / `solar_flux` / `k_index` / `sunspots` / `conditions[]` | 三张实时卡 + 传播等级 + 追台建议 | 进入一次；`fetch_external_json` 5 分钟离线缓存；手动重试 |
| `bank_available(version, bank)` | 布尔 | CTA 守卫 | 切换 BAND 时重新查，丢弃过期结果 |
| 题库版本列表 | 版本 id / 名称 / 可用题库 | BAND 下拉 | 现有 `QuestionBankSelector` 逻辑 |

**约束**：首页**只发一次** `/api/solar`；不再让 `wanted_card` 单独请求。题库可用性检查不下拉 B / C 类题库。

### 8.3 派生口径

- S 值：`s_units(average / 100, pass_ratio(ExamRule::of(bank)))`；S9 = 合格线。
- 峰值：`s_units(best / 100, pass)`，必须是真实考过的最好一次。
- 频谱：每个分类至少作答 `MIN_ANSWERED = 5` 次才给读数，否则全灭。
- 28 天记录：按窗口内最大值归一（`intensity_levels`），不为上色去异步加载题库。
- 最想要：`WANTED_ENTITIES` 去掉已记录 / 已完成，取前 3；没有内容时不画这一行。

---

## 9. 与旧首页的差异

### 9.1 结构对照

| 旧首页 | 新首页 |
| --- | --- |
| 主显示屏（L2，含 S 表 + 记录带 + CTA） | Hero（L2，主张 + 主显示屏；S 表与记录带移出） |
| 快速开始（L1，题库 + 三 CTA） | Hero 首行 BAND + 主行动 / 次行动 |
| 知识频谱（L1，全宽） | 读数双栏右栏（7fr） |
| 今日值机（L1，全宽） | 今日双栏左栏（1fr） |
| 三列模块卡（手写卡，19 链接） | 快速入口 Bento（5 格） |
| 学习计划 / 今日学习队列 / 知识卡片 / 每日一题 / 追台建议 / 实时传播（全宽纵列） | 归并进今日页脚 / 实时卡底 / 学习记录 |
| 无收尾 | 收尾 CTA |

### 9.2 实测对照

| 指标 | 旧 | 新（目标） |
| --- | --- | --- |
| 1440 文档高 | 2,865px | ≤ 2,200px（预算 1,968） |
| 390 文档高 | 3,926px | ≤ 2,900px（预算 2,776） |
| 首屏 Hero | 536px | 360–420px |
| 全宽卡 | 7 张 | 0 张 |
| 页内链接 | 44 个（37 唯一） | 约 26–28 个 |
| 页面主操作 | 4 个 | 1 个 |
| `/api/solar` 请求 | 2 次 | 1 次 |

### 9.3 不变的部分

- 所有业务能力与去向不变：练习 / 考试 / 自定义组卷 / 每日挑战 / 错题 / 知识卡片 / 备考计划 / 频谱专项 /
  波形实验室 / 学习进度 / 考试速查 / 太阳活动 / 追台建议。
- 所有数据口径不变：S 表、频谱、记录带、最想要、太阳活动。
- 所有无障碍契约不变：`role="meter"`、`role="progressbar"`、`role="img"`、灯旁文字、整行链接、焦点环。
- 像素风的零圆角、2px 墨框、硬投影、屏幕与灯规则不变。

---

## 10. 落地清单

### 10.1 文件

| 动作 | 文件 |
| --- | --- |
| 重写编排 | `crates/app/src/pages/home/pixel_home.rs` |
| 新增 | `hero.rs`、`main_display.rs`、`section_head.rs`、`readiness.rs`、`onair.rs`、`onair_row.rs`、`record.rs`、`live.rs`、`live_card.rs`、`quick_actions.rs`、`quick_tile.rs`、`closing.rs` |
| 改内容 | `base_hero.rs` → `main_display.rs`、`propagation_widget.rs` → `live.rs`、`quest_board.rs` → `onair.rs`、`quest_row.rs` → `onair_row.rs`、`knowledge_spectrum.rs`（跟随 BAND） |
| 归并 / 删除 | `modules.rs`、`cards_card.rs`、`daily_question.rs`、`wanted_card.rs`、`review_card.rs`（逻辑并入新组件后删除） |
| 补紧凑版 | `crates/app/src/components/bank_selector/mod.rs` 的像素 `compact` 分支 |
| 文案 | `data/i18n/{zh,en,es}/home.json` 改 `home.rpg-entry-legend`；其余复用现有词条 |
| 文档 | 落地后同步 `docs/ui/pixel.md` §2 规则 8 示例、`docs/ui/decisions.md` §11.6 第 3 条、本页状态 |

### 10.2 e2e 契约

保留并新增稳定的定位钩子，避免按文案定位：

- `[data-home-section="hero"]`：首屏；`section[aria-labelledby="home-title"]` 仍成立。
- `[data-home-row="readiness"]` / `[data-home-row="today"]`：两行双栏，供间距用例量 `mt-6 = 24px`。
- `[data-home-section="live"]` / `[data-home-section="quick"]` / `[data-home-section="closing"]`。
- `a.pxl-spectrum-bar` 仍为 10 根，窄屏仍 ≥ 24px。
- `section.pxl-card > .pxl-section-title h2` 仍是卡片标题契约。
- `a[data-card-link]` 仍用于整卡可点的卡片（实时传播）。
- BAND 的 `combobox` 无障碍名仍是「选择题库版本」。

需要同步更新的现有用例：

| 用例 | 原因 |
| --- | --- |
| `ui_spec` E1 | Hero 主行动从「出发通联」改成「开始练习」；模拟考试移到 Bento |
| `ui_spec` E2 | 「错题集」从模块卡移到 Bento |
| `ui_spec` F1 / F2 / F4 / F5 | 四张卡不再纵向相邻；改成「卡壳一致 + 行内对齐 + 区段 24px」 |
| `ui_spec` H4 | 「今日学习队列」并入「今日开台」；改量两行双栏的 24px 间距 |
| `select.spec` 组合式 | 像素紧凑 BAND 仍要有「选择题库版本」combobox 与完整面板 |
| `responsiveness.spec` 像素首页 | h1 仍可见；题库选择器仍不下载 B/C 类题库 |

### 10.3 实施顺序

1. 先做 `Hero` + `Readiness` + `KnowledgeSpectrum`，把首屏与读数双栏跑通。
2. 再做 `OnAir` + `Record`，把旧任务卡与记录带合并。
3. 再做 `Live`（三卡 + 追台建议），把两次 `/api/solar` 收成一次。
4. 再做 `QuickActions` + `Closing`，删除旧模块卡与散落卡片。
5. 最后补 e2e、`docs/ui/pixel.md`、`docs/ui/decisions.md` 与 `cargo make check`。

### 10.4 旧条款处置（落地时同步）

新版设计不沿用旧首页的版面条款；以下五项在落地时同步改写旧文档与文案，不是待评审项：

- S1：首屏允许一句主张 —— 改写 `decisions.md` §11.6 第 3 条为「不写站名与介绍段；首屏允许一句主张」。
- S2：只有 Hero 是 L2 —— `pixel.md` §2 规则 8 的示例改为「首页只有 Hero」。
- S3：不设「快速开始」卡 —— 题库选择器并入 Hero 的 BAND 行。
- S4：`home.rpg-entry-legend` 改指「下方快速入口」（zh / en / es 三语）。
- S5：`touch_today()` 不是旧约束，是功能不变量：卡片收掉后仍要在首页挂载时调用一次，否则 `profile.streak` 停更。

---

## 11. 验收清单（设计阶段）

- [ ] 首屏只有一个实心主操作（开始练习），模拟考试不在 Hero 重复。
- [ ] 1440 下 Hero 落在 360–420px；390 下主行动在 844 视口内。
- [ ] 读数双栏 5fr/7fr、今日双栏 1fr/1fr、实时三卡、Bento 三列（手机两列），没有一整页全宽卡。
- [ ] 大屏最多两块（S 表 / 频谱）；Hero 用读数小屏，记录带是细屏。
- [ ] S 表跟随 BAND；频谱跟随 BAND；峰值是真实最好成绩。
- [ ] 今日开台三行 + 页脚入口，覆盖每日挑战 / 复习 / 路线 / 每日一题 / 知识卡片 / 备考计划。
- [ ] 实时传播三卡 + 追台建议；只发一次 `/api/solar`；失败可重试。
- [ ] Bento 第一块主色描边、第二块跨两列；5 个入口都能到真实路由。
- [ ] 收尾有标题、副文与每日挑战按钮。
- [ ] 零圆角、2px 墨框、硬投影、屏幕与灯规则不变；没有引入 S9 的深色玻璃 / 圆角 / 渐变 / 橙色。
- [ ] 320 / 390 / 768 / 1024 / 1440 均无横向滚动。
- [ ] `prefers-reduced-motion` 下内容不隐藏、动画静止。
- [ ] 文案复用现有 zh / en / es 词条；只有 `home.rpg-entry-legend` 改值，新增词条才走 `cargo make i18n-pack`。

---

## 附录 A · 文案词条（复用现有）

| 区块 | 词条 |
| --- | --- |
| Hero | `home.hero-kicker` / `home.hero-picker-note` / `home.hero-title-a\|b\|em` / `home.hero-trust` / `home.hero-led-rx\|tx\|info` / `home.rpg-entry-legend` / `home.start-practice` / `exam.custom-paper` / `rpg.bestiary` |
| 备考信号 | `home.readiness-panel` / `home.readiness-kicker` / `home.readiness-signal` / `home.s-gap` / `home.s-pass` / `home.s-none` / `home.readiness-average` / `home.readiness-none` / `home.s9-pass-line` |
| 知识频谱 | `home.knowledge-spectrum-panel` / `home.knowledge-spectrum-legend` / `home.knowledge-spectrum-hint` / `home.spectrum-few` |
| 今日开台 | `home.onair-panel` / `home.onair-checklist` / `home.onair-state-todo` / `home.onair-state-open` / `rpg.done-tag` / `learning.daily-challenge` / `rpg.revenge-all` / `rpg.quest-stage` / `home.stars-count` / `home.daily-question` / `shell.study-cards` / `common.study-plan` |
| 学习记录 | `home.record-panel` / `home.record-kicker` / `home.answered` / `home.streak-days-label` / `home.streak-value` / `home.log-strip-title` / `home.log-strip-total` / `home.waterfall-empty` |
| 实时传播 | `home.live-propagation` / `home.live-note` / `home.live-note-pending` / `home.live-unavailable` / `home.solar-flux` / `home.geomagnetic` / `home.best-band` / `home.conditions` / `home.live-quiet` / `home.live-active` / `exam.retry` / `home.details` / `radio.based-on-your-log` / `radio.track-them` |
| 快速入口 | `home.quick-actions` / `home.quick-note` / `shell.mock-exam` / `home.quick-exam-note` / `shell.mistakes` / `home.quick-mistakes-note` / `home.quick-lab-note` / `shell.progress` / `home.quick-progress-note` / `home.quick-reference-note` |
| 收尾 | `home.closing-title` / `home.closing-note` / `learning.daily-challenge` |

> 快速入口的 03 / 05 标题取注册表中文原文（`/waveform-lab`「波形实验室」、`/reference`「考试速查」），
> 走 `core_text_tracked`，不新增词条。

## 附录 B · 设计板参照与实测方法

- S9 首页板源码：[`s9/src/pages/home.js`](../modern/s9/src/pages/home.js)（`S9.B.home`）。
- S9 首页板预览：`docs/design/modern/s9-console-design.html#/home`（本地静态服务后打开）。
- S9 首页板实测：1400×1000，板内容宽 1,074px，总高 1,637px（§1.2）。
- 像素首页实测：`target/dev-dist`、像素风、亮色、无存档、无后端；1440×900 为 2,865px、390×844 为 3,926px。
- 链接计数口径：`main` 内 `a[href]` 为 44 个（37 个唯一目标）；含外壳为 97 个。

> **下一步**：按 §10.3 拆成 5 个独立改动落地，落地时按 §10.4 同步旧文档与文案；
> 每一步都先跑 `cargo make check` 与首页相关 e2e，不把整页重构压成一次提交。
