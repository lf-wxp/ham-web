# S9 · 多国题库对照页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品页已落地**。描述 `/exam-comparison` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_exam_comparison`（`docs/design/modern/s9/src/pages/pg_exam_comparison.js` + `s9/style/page-specific.css` 的 `.s9-ec-*` 段），
> 现代风产品页按 §7.2 落地（`crates/app/src/pages/exam_comparison/modern/` + `kit/42-exam-comparison.css`，类名 `md-ec-*`；
> 通用溯源行走 `kit_modern::ModernProvenance` + `kit/41-provenance.css`）；**像素风保留旧版式**（`exam_comparison/pixel.rs`）。
> **功能基线**：`crates/app/src/pages/exam_comparison/pixel.rs` 与 `crates/core/src/exam_comparison.rs::SYSTEMS` 保留的原页功能
> ——页头标题 / 副标题、hint、3 套体系 × 3 个级别（等级名 / 权限 / 考试形式）、每套体系的机构 / 官方来源链接 / 本站收录状态、
> 页尾溯源行；逐项对照见 §1.1 与 §4.0。本页**没有**自测与相关主题页尾块（见 §1.3）。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-ec-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/exam-comparison` 已由路由骨架板原位提升为页面级板 `pg_exam_comparison`（`key: 'reference'`、设计板签名 `index`、
> 数据契约 `OVR-/exam-comparison`）；`S9.pages` 仍 198 张；页面级 +1、骨架 −1（收尾后 186 / 0）。
> 落板方式与产品映射见 §7，验收见 §8，产品落地与审核修复追踪见 §10、§11。
> **适用范围**：设计板与产品页的差异以 §10 为准；产品规范见 [现代风](../../ui/modern.md) 与 [像素风](../../ui/pixel.md)。

---

## 0. 结论速览

把「三张各自为政的体系卡片 + 三张三列表」改成一座**三体系对照台（SYSTEMS CROSS-COMPARE CONSOLE）**：

1. **从三张卡到一张矩阵**。旧页把中国 / 美国 / 英国套进三个结构相同的卡片，每个卡片内一张「等级 / 权限 / 考试形式」表。
   读者要比较「中国 A 类 vs 美国 Technician vs 英国 Foundation」得在三张卡之间来回滚动、靠记忆对齐。
   新设计把三套体系放进**同一张对照矩阵**：行是序位（第 1 / 2 / 3 级），列是体系，眼睛横向一扫就完成跨国对照。
2. **序位对齐，但不冒充等价**。三套体系都恰好 3 级，按由低到高对齐是自然的阅读分组；但 A 类 ≠ Technician ≠ Foundation，
   所以矩阵顶部明写「序位对齐只为对照阅读，非官方等价认定」，并在数据契约里把序位标为「派生 · 非等价」。
3. **卡片脚注收进「体系档案」**。旧卡片底部的机构、官方来源链接、收录状态被抽成独立一栏「体系档案」，
   每套体系一张档案：`CN/US/UK` 码位 + 机构 + 来源链接（中国站内指向 `/radio-law`，美英外链新窗打开）+ 收录状态徽标。
4. **数字纪律显式化**。core 的模块注释与单测钉了三条易错口径：美国 74% 及格线、英国 Full 是 58 题（网传 62 为误传）、
   中国刻意不写题数。新设计把三条做成「数字口径」注释栏；矩阵单元格仍只显示 core 原文，不改写数字。
5. **静态页不装控件**。本页没有搜索、筛选、排序、详情、判分、输入或存储；新设计不画搜索框、不造筛选 Tabs、不放答题控件。
   `licence-classes` 读中国 A/B/C 细则、`/radio-law` 读法规原文、`/browse` 练题库；页头族级参考只写分工，不复制它们的内容。
6. **页尾行为一条不改**。本页既不在 `topic_quiz::TOPIC_TOPS` 也不在 `related::RELATED`，路由外壳不追加「自测 3 题 / 相关主题」；
   新设计**不画**这两个块，只画 core 里真实存在的溯源行「依据 XX，2026-10 核对」。
7. **能力一条不多**。仍是 3 套体系 × 3 级 + 3 组档案字段 + 溯源行。不新增搜索、筛选、排序、收藏、掌握度、进度存档、
   详情抽屉、复制、分享、导出、打印、第二个题库或第二个体系。

一句话：**从「三张卡片各读各的」变成「一张矩阵横向对照、序位对齐但明说非等价」——页头先说清边界，正文用一张矩阵完成跨国对照，机构 / 来源 / 收录单独成档，数字纪律与溯源各自落位。**

> **实测口径**（详见 §1.2 与 §3.4）：
> - 功能基线来自源码：3 套体系（`SYSTEMS`）各 3 级，共 9 条 `Level`；每条 3 字段（name / privileges / exam）；
>   每体系 4 个档案字段（country / authority / source / coverage）；外加 1 行溯源。数据规模固定、编译期常量。
> - 新设计板 `pg_exam_comparison` 桌面 1600：页头 + 对照矩阵（表头 + 3 序位行）+ 三档案 + 数字口径 + 溯源，
>   正文共 5 块（不含设计板专用三块）；矩阵固定 9 个单元格，序位栏 132px + 三体系等宽。
> - 窄屏 ≤720：序位成块头、三体系各成一栏纵排，单元格用 `data-code` 前置 `CN/US/UK` 码位代替表头；
>   360 / 390 / 480 / 900 / 1024 / 1600 均无横向溢出（矩阵本身在桌面/平板由 `.s9-ec-matrix-scroll` 承接 `overflow-x`，窄屏取消最小宽）。
> - 本次验证：**JS 语法 3 文件全过**；板函数 stub 执行返回 12,947 字符 HTML、9 个 `s9-ec-cell`、`58 题` 原文存在、
>   无 `undefined`。用本机 headless Chrome 对设计板实测：`readme-check` / `check-structure` 全过；
>   桌面 / 平板 / 窄屏 / 移动预览各档 `boardOverflow / pageOverflow / gridOverflow = 0`，控制台无脚本异常；
>   读数见 §3.4 与 §8.3。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 原页实现（像素风保留） | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「多国题库对照」、副标题「中国 A/B/C · 美国 FCC · 英国 Ofcom —— 结构与官方入口」 | `knowledge.exam-comparison`、`knowledge.exam-comparison-subtitle` |
| 提示行 | 一段 hint：「只做结构对照：本站暂未收录 FCC / Ofcom 题库全文，数字以各官方来源为准。」 | `knowledge.exam-comparison-hint` |
| 体系卡片 ×3 | `SYSTEMS` 循环渲染，每张卡：标题「国家 + 体系名」 | `ham_web_core::exam_comparison::SYSTEMS`，编译期常量，3 套 |
| 级别表 ×3 | `crate::ui::Table`：三列「等级 / 权限 / 考试形式」，每体系 3 行 | `Level { name, privileges, exam }`，共 9 条 |
| 表格宽度 | `Table class="min-w-[560px]"`（原页表组件默认） | 窄屏靠父容器横向滚动 |
| 卡片脚注 | 机构 + 官方来源链接（`target=_blank`）+ 收录状态 | `System.authority / source / coverage`，中国来源为站内 `/radio-law` |
| 页头计数 | **没有** | 页面不显示体系数 / 级别数 |
| 页面签名 | `PageSignature::Exam`（`crates/core/src/interaction.rs` 的 `/exam-comparison`） | 页面无专属页级动作；行不是链接 |
| 多语言 | 页面挂 `data::use_knowledge_i18n()`；标题 / hint 走 `t()`，数据字段走 `kt_tracked()`，溯源走 `tf()` | 中文原文来自 core；词典是译文层 |
| 页尾溯源 | `ProvenanceNote domain="exam-comparison"` | `core::provenance`：source + checked_on `2026-10` |
| 页尾自测 / 相关主题 | **没有**：`/exam-comparison` 既不在 `topic_quiz::TOPIC_TOPS` 也不在 `related::RELATED` | 外壳 `TopicQuiz` / `RelatedTopics` 对本页渲染空 |
| 加载 / 空 / 错误 | **都没有**：`SYSTEMS` 恒非空（`all_systems_are_complete` 断言） | 不请求题库、不读本地存档 |
| URL / 存储 | 不写 URL、不落盘、不请求题库 | 刷新回到默认；非中文界面按需拉取译文 |

> **基线口径**：本页是「三套认证体系的结构对照」静态速查页。它**没有**搜索、筛选、排序、收藏、已读、掌握度、进度存档、
> 详情页 / 抽屉、复制全部、分享、导出、打印、自测、相关主题、第二个题库或第二个体系。不要把这些能力搬进来。

### 1.2 旧页面的结构问题

| # | 问题 | 证据 | 影响 |
| --- | --- | --- | --- |
| P1 | **三张卡互相独立，无法横向对照** | 三个 `<section>` 各含一张三列表；卡片纵向堆叠 | 页面叫「对照」，读者却要记住 A 类在卡 1、Technician 在卡 2、Foundation 在卡 3，靠滚动对齐 |
| P2 | **三个表的列语义相同却重复三遍表头** | 每卡三次「等级 / 权限 / 考试形式」 | 表头占掉纵向空间；同一列在不同卡里纵向位置不一致 |
| P3 | **级别顺序是唯一天然对照轴，却没被利用** | 三套体系都恰好 3 级（`all_systems_are_complete` 外的 `levels` 断言） | 没有一条统一的「第 N 级」读法把三者串起来 |
| P4 | **数字纪律藏在源码注释里** | US 74%、UK Full 58（非 62）、CN 不写数字只在 `exam_comparison.rs` 头注释与单测 | 读者无法在页面上看到这些「为什么这么写」；容易被网传数字误导 |
| P5 | **机构 / 来源 / 收录埋在卡片脚注** | `footer`：authority + source 链接 + coverage 挤在一行，coverage 用 `ml-auto` 推到最右 | 窄屏换行无序；「本站主场」与「仅结构对照」的差异不显眼 |
| P6 | **页头没有计数与边界** | 只有标题 + 副标题；hint 是孤立小字 | 读者不知道有 3 体系 9 级，也不清楚「为什么不收录 FCC / Ofcom 全文」 |
| P7 | **顺序对齐有等价风险** | 三级对齐若不加说明，容易被读成「A 类 = Technician = Foundation」 | 资格 / 权限不等价，缺一句免责声明会造成误读 |
| P8 | **页面身份只靠标题** | 除标题外没有体系码位、序位或对照语义线索 | 与「术语表」「简语」等通用速查页看起来没区别 |

### 1.3 与相邻页面的分工（不能混）

| 页面 | 负责 | 本页不负责 |
| --- | --- | --- |
| `/exam-comparison` | 中国 / 美国 / 英国三套体系的结构对照、官方入口、收录状态 | — |
| `/license-classes` | 中国 A/B/C 类操作证权限细则 | 不展开中国权限细则；只保留 core 里的一句话权限摘要 |
| `/radio-law` | 《业余无线电台管理办法》法规原文 | 不复制法条；中国体系的官方来源只做站内链接 |
| `/browse` | 本站 A/B/C 题库分类浏览与练习 | 不放题库、不练题、不判分 |
| `/reference` | 备考速查入口总览 | 不重列速查目录 |

> 本页的边界是「**三套体系各 3 级的结构对照**」。中国权限细则、法规原文、题库全文都属于相邻页面；
> 本页只在档案里点名官方来源，不把它们的正文搬过来。

---

## 2. 设计概念

### 2.1 三体系对照台 / SYSTEMS CROSS-COMPARE CONSOLE

页面由一条「序位轴」组织，而不是三张平行的卡：

| 序位 | 中国 A/B/C | 美国 FCC | 英国 Ofcom | 对齐含义 |
| --- | --- | --- | --- | --- |
| 01 第 1 级 | A 类 | Technician | Foundation | 各体系入门档 |
| 02 第 2 级 | B 类 | General | Intermediate | 权限随序位递增 |
| 03 第 3 级 | C 类 | Amateur Extra | Full | 各体系最高档 |

- **序位与体系一一交叉**：3 序位 × 3 体系 = 9 格，每格 = `name + privileges + exam`，9 条一条不少、一条不重。
- **序位是呈现分组，不是 core 字段**：`SYSTEMS` 里每套体系自带 3 个 `Level`，`S9.EXAM_COMPARISON_TIERS` 只按数组下标取
  `levels[i]` 横排；不新增字段、不改写数据。
- **顺序是阅读辅助，不是等价认定**：矩阵顶部一行明确「非官方等价认定」，数据契约里把序位标为「派生 · 非等价」。
- **数字逐字照录**：单元格只显示 `exam` 原文；三条易错口径单独放「数字口径」注释栏，不改写单元格。

### 2.2 六条设计原则

| # | 原则 | 结论 | 落地 |
| --- | --- | --- | --- |
| P1 | **先矩阵，后卡片** | 一张对照矩阵替代三张独立卡片 | `.s9-ec-grid`：序位栏 + 三体系列 |
| P2 | **一级别一格** | 等级名是读数，权限 / 考试是说明 | `.s9-ec-cell`：名称 18px + 权限 12px + 考试 11.5px |
| P3 | **档案单独成档** | 机构 / 来源 / 收录不做成卡片脚注，抽成独立一栏 | `.s9-ec-dossier-list` 三栏 |
| P4 | **边界写在行内** | 序位、数字、溯源的原口径都保留，注释只点名易错处 | 矩阵提示行 + 数字口径 + 溯源行 |
| P5 | **静态页不装控件** | 没有输入 / 判分 / 筛选，就不画这些控件 | 无 `input` / `select` / `button` 页面动作 |
| P6 | **与相邻页分工** | 页头族级参考写清 `/license-classes`、`/radio-law`、`/browse` 的归属 | 数据契约与族级面板 |

### 2.3 版式概念示意

```text
┌ 页头 ───────────────────────────────────────────────────────────────┐
│ REFERENCE / EXAM COMPARISON                    STATIC  SIG · INDEX   │
│ 多国题库对照   CN · US · UK   3 体系 · 9 级别 · 3 来源                │
│ 中国 A/B/C · 美国 FCC · 英国 Ofcom —— 结构与官方入口                  │
│ 只做结构对照：本站暂未收录 FCC / Ofcom 题库全文，数字以各官方来源为准。│
├ 三体系对照矩阵 / TIER MATRIX ────────────────────────────────────────┤
│ ⓘ 序位对齐只为对照阅读，非官方等价认定。         呈现对齐 · 非等价    │
│ 序位 │ CN 中国            │ US 美国             │ UK 英国            │
│      │ A/B/C 验证         │ FCC 执照            │ Ofcom 执照         │
│ 01   │ A 类               │ Technician         │ Foundation         │
│ 第1级│ 30MHz以上VHF/UHF…  │ VHF/UHF及部分HF…    │ 受限功率入门执照     │
│      │ 题数时长以通知为准 │ 35题26题(74%)通过  │ 26题/60分钟73%通过   │
├──────┼────────────────────┼─────────────────────┼────────────────────┤
│ 02   │ B 类 │ A类全部+HF…│ General             │ Intermediate       │
│ 03   │ C 类 │ B类+大功率…│ Amateur Extra       │ Full               │
├ 体系档案 / AUTHORITY & COVERAGE ────────────────────────────────────┤
│ CN  中国 · A/B/C 验证    │ US  美国 · FCC 执照 │ UK  英国 · Ofcom 执照│
│ 管理机构…  《办法》→      │ FCC出题…  NCVEC ↗   │ Ofcom发证… RSGB ↗    │
│ [本站主场] 已收录全量…   │ [仅结构对照] 未收录…│ [仅结构对照] 未收录… │
├ 数字口径 / NUMBER DISCIPLINE ───────────────────────────────────────┤
│ CN 不写题数/时长 │ US 74% 及格线 (35/50 题) │ UK Full 58 题(非 62)   │
├ 溯源 ───────────────────────────────────────────────────────────────┤
│ 📖 依据 各官方考纲与考试制度…  2026-10 核对                          │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 3. 版式布局

### 3.1 桌面（≥ 1024px）

- 设计板内容宽 1,148px（画布 1600 时页宽 1,198px，含两侧 24px 内边距）。
- 页头一行：左侧标题组（kicker / 标题 / 后缀 / 计数 / 副标题 / 提示）占约 900px，右侧状态组（两枚 tag / 三旗刻度 / 脚注）占约 240px。
- 对照矩阵：`.s9-ec-grid` 为 `132px + repeat(3, minmax(0, 1fr))`；表头一行、序位三行，共 4 行；行间 1px `--line`，序位栏左缘 `inset 2px 0 0 var(--line-strong)` 形成序位轴。
- 每格 `.s9-ec-cell`：等级名 18px 等宽 600 正文色，权限 12px / 1.5 次要色，考试形式 11.5px / 1.5 次要色；悬停铺 8% `--wash`，不改布局、不出指针手型。
- 体系档案：三栏等宽；每栏码位 + 标题 / 机构 / 来源链接 / 收录状态；`[本站主场]` 用 `--accent` 徽标，另两个用中性徽标。
- 数字口径：三栏等宽注释卡；溯源行一行读完，日期靠右。
- 纵向节奏：各块之间 14px；页头与矩阵、矩阵与档案、档案与口径、口径与溯源各 14px。

### 3.2 平板（721–1023px）

- 序位栏收窄，三体系列仍等宽；矩阵若超出容器宽由 `.s9-ec-matrix-scroll` 承接横向滚动，页面本身不溢出。
- 体系档案与数字口径从三栏压成更适合的行列；面板头允许换行。

### 3.3 窄屏（≤ 720px）

- 矩阵取消 720px 最小宽：序位行变块头（`01` + 第 1 级 + 说明同一行），三体系各成一栏纵排；
  单元格用 `::before { content: attr(data-code) }` 前置 `CN/US/UK` 码位，代替被隐藏的表头。
- 页头纵向；三旗刻度与脚注隐藏，两枚 tag 保在一行。
- 体系档案、数字口径各压成单列；溯源日期不再靠右。
- 设计板手机预览（`data-view='mobile'`）复刻同一套窄屏规则，控件高度不随预览增高。

### 3.4 实测口径

- 数据规模固定：3 体系 × 3 级 = 9 条 `Level`；每体系 4 档案字段；1 行溯源。皆来自编译期常量与单测。
- 新设计板 stub 执行：返回 HTML 12,947 字符；`s9-ec-cell` 9 个；`58 题` 原文存在；无 `undefined`。
- 构型：序位栏 132px、三体系等宽；矩阵 4 行（1 表头 + 3 序位）；档案 3 栏、口径 3 栏。
- **headless Chrome 实测**（1600×1300 桌面 / 900×1200 平板 / 720 / 1024 / 移动预览 390）：页宽分别
  **1,198 / 586 / 642 / 698 / 342px**；页头高 **138 / 199 / 166 / 158 / 198px**；矩阵高 **523 / 689 / 1,153 / 672px**（桌面档）；
  所有档位 `board.scrollWidth - clientWidth = 0`、`page` 与 `.s9-ec-grid` 横向溢出均为 **0**；
  移动预览 390 下 9 格 / 3 档案 / 3 口径齐全。360 / 390 / 480 真机窄屏由 `data-view='mobile'` 复刻（Chrome headless 窗口最小宽约 450px，直接设 360 窗口会被钳制）。

---

## 4. 各功能模块的呈现方式

### 4.0 功能逐项对照（现有功能 → 新呈现）

| 旧页面功能 | 新设计呈现 | 说明 |
| --- | --- | --- |
| 页头标题 + 副标题 | 页头：kicker + 标题 + `CN · US · UK` + 计数 + 副标题 + hint + 两枚 tag | 计数由数组长度派生；hint 保留原文 |
| hint「只做结构对照…」 | 页头 `.s9-ec-scope` 一行 | 原文照录，说明为何不收录 FCC / Ofcom 全文 |
| 三张体系卡 | 一张 `.s9-ec-grid` 对照矩阵 | 3 序位 × 3 体系，横向对照 |
| 每张卡的三列表 | 每格「等级名 + 权限 + 考试形式」三行 | 表头从「列」变为「序位轴 + 体系列」 |
| 卡脚注：机构 | 体系档案 `.s9-ec-authority` | 原文照录 |
| 卡脚注：官方来源链接 | 体系档案 `.s9-ec-link` | 中国站内 `#/pg_radio_law`，美英外链新窗 |
| 卡脚注：收录状态 | 体系档案徽标 `.s9-ds-badge` | `[本站主场]` accent / `[仅结构对照]` 中性 |
| 无计数 | `3 体系 · 9 级别 · 3 来源` | 由 `systems.length` / 级别和 / `systems.length` 派生 |
| 数字纪律（源码注释） | 数字口径栏三条注释 | 不改单元格数字，只把注释显性化 |
| 溯源行 | `.s9-ec-provenance` 一行 | 依据 + 日期，原文照录 |
| 无自测 / 无相关主题 | 不画 | 外壳对本页不挂，见 §1.3 |
| 无加载 / 空 / 错误 | 不画 | 常量恒非空 |

### 4.1 页头（HEAD）

- **kicker**：`REFERENCE / EXAM COMPARISON`，11px 等宽、次要色、字距 .08em。
- **标题**：`多国题库对照`，30px（窄屏 26px，预览 24px）；后缀 `CN · US · UK` 11px 等宽行动色。
- **计数**：`3 体系 · 9 级别 · 3 来源`，12px 等宽次要色、tabular-nums；来自 `systems.length` / 级别求和 / `systems.length`，不写死。
- **副标题**：`中国 A/B/C · 美国 FCC · 英国 Ofcom —— 结构与官方入口`，13px 次要色；沿用现有 `knowledge.exam-comparison-subtitle`。
- **提示**：`只做结构对照：本站暂未收录 FCC / Ofcom 题库全文，数字以各官方来源为准。`，12px 次要色；原文照录。
- **状态组**：`STATIC · 编译期`、`SIG · INDEX` 两枚 tag；三旗刻度（CN 18px 橙 / US 14px 蓝 / UK 16px 灰）落在一条基线；脚注「序位刻度 · 装饰，不代表等级等价」。刻度是 3 个 `<i>`，`aria-hidden`，不编码数据。
- **窄屏**：页头纵向；刻度与脚注隐藏，两枚 tag 同一行。

### 4.2 三体系对照矩阵（TIER MATRIX）

- **面板头**：`三体系对照矩阵 / TIER MATRIX` + 右侧 `3 体系 · 3 序位 · 9 级别`（12px 等宽次要色）。
- **提示行**：信息图标 + `三套体系各 3 级，按由低到高的序位横向对齐；序位对齐只为对照阅读，非官方等价认定。` + 右侧 `呈现对齐 · 非等价`。提示行铺 `--surface-2`、底边 1px `--line`，是页面里唯一说明「对齐不等于等价」的地方。
- **表头行**：首列 `序位`（11px 等宽次要色）；三体系列各显示码位（11px 等宽 600 行动色）+ 国家（16px 显示字体 600）+ 体系名（11px 次要色）+ 收录徽标。
- **序位行**（3 行）：序位栏 `01` 22px 等宽行动色 + `第 1 级` 15px 显示字体 + 说明 11px 次要色；左缘 2px `--line-strong` 形成序位轴。
- **单元格**（9 格）：等级名（18px 等宽 600）+ 权限（12px / 1.5 次要色）+ 考试形式（11.5px / 1.5 次要色）；`overflow-wrap: anywhere`；悬停只改底色 `--wash`，不改高度、不出指针。
- **面板脚**：`每格三级字段均逐字照录 core：等级名 / 权限摘要 / 考试形式。中国「题数与时长以当地通知为准」是刻意不写数字，不是缺数据。`
- **计数**：面板头的 `9 级别` 由 `systems.reduce` 派生；序位行的 `3 序位` 由 `tiers.length` 派生；改数据不用改读数。

### 4.3 九格数据逐项对照（core 原文）

| 序位 | CN 中国 | US 美国 | UK 英国 |
| --- | --- | --- | --- |
| 01 | A 类 · 30MHz 以上 VHF/UHF（≤25W）· 题数与时长以当地通知为准 | Technician · VHF/UHF 及部分 HF 窄段语音与数据（初级）· 35 题答对 26 题（74%） | Foundation · 受限功率入门执照 · 26 题 / 60 分钟，73%（19 题） |
| 02 | B 类 · A 类全部 + HF 短波（≤15W）· 同上 | General · 大部分 HF 频段全模式 · 35 题答对 26 题（74%） | Intermediate · 中等功率与更多频段 · 46 题 / 90 分钟，61%（28 题） |
| 03 | C 类 · B 类频段 + 大功率（≤1000W）· 同上 | Amateur Extra · 全部业余频段与满功率 · 50 题答对 37 题（74%） | Full · 最高功率（400W 级）与全部业余频段 · 58 题 / 2 小时，60%（35 题） |

> **数据顺序 vs 显示顺序**：`SYSTEMS` 常量顺序是中国 → 美国 → 英国，每套 `levels` 是 A→B→C / Technician→General→Extra / Foundation→Intermediate→Full；
> 设计板的 `S9.EXAM_COMPARISON_TIERS` 只按 `levels[i]` 下标横排，9 条一条不少、一条不重。数据契约里把序位标为「派生」。

### 4.4 体系档案（AUTHORITY & COVERAGE）

- 三栏等宽；每栏 `.s9-ec-dossier` 左侧 3px 内阴影，`[本站主场]` 用 `--accent`，其余用 `--line-strong`。
- **头部**：码位（13px 等宽 600 行动色）+ `国家 · 体系名`（14px 显示字体 600）+ 机构（11.5px 次要色）+ 收录徽标。
- **来源行**：`官方来源` 标签 + 链接；中国是站内链接（`#/pg_radio_law`，`data-act="go"`），美英是 `target="_blank" rel="noopener noreferrer"` 外链并带 external 图标；链接有可见文本、hover 下划线、focus 虚线蓝环。
- **收录行**：`本站收录` 标签 + coverage 原文；`[本站主场]` 对应「已收录全量题库」，另两套对应「暂未收录，只做结构对照」。
- 三套体系的机构 / 来源 / 收录全部逐字照录 core，不改写。

### 4.5 数字口径（NUMBER DISCIPLINE）

- 三条注释卡，码位 `CN` / `US` / `UK` 行动色；正文 12px / 1.6 次要色，关键词（不写具体数字、58 题）加粗正文色。
- **CN**：题数 / 时长各地机考口径不一，不写具体数字，以当地无线电管理机构通知为准。
- **US**：Technician / General 各 35 题、26 题（74%）通过；Extra 为 50 题、37 题通过；及格线同为 74%。
- **UK**：数字逐字转录 RSGB 考纲（2024 v1.6b）：Full 是 58 题（网传 62 为误传）。
- 脚注：`以上口径来自 crates/core/src/exam_comparison.rs 的模块注释与单元测试；矩阵单元格仍只显示 core 原文。`
- 这三条是**注释派生**，不是新数据；单元格数字不动。

### 4.6 溯源（PROVENANCE）

- 一行：书图标 + `依据` + `各官方考纲与考试制度：中国《业余无线电台管理办法》权限口径、FCC / NCVEC 考试制度、RSGB 官方考纲（2024 v1.6b）` + 右侧 `2026-10 核对`。
- 原文照录 `crates/core/src/provenance.rs` 的 `exam-comparison` 条目；窄屏日期不再靠右。

### 4.7 版式状态（设计板专用）

本页没有输入、判分、筛选、详情、排序或本地存储，因此**没有加载 / 错误 / 空态可画**。设计板用「版式状态」代替常见的「状态矩阵」：

- **桌面 ≥1024**：四列矩阵，序位栏 + 三体系，三行连续。
- **平板 721–1023**：序位栏保留，三体系列收窄，超宽由矩阵滚动容器承接。
- **窄屏 ≤720**：序位成块头，三体系纵排，单元格前置 `CN/US/UK` 码位；无最小宽。
- **页尾**：本页既不在 `topic_quiz::TOPIC_TOPS` 也不在 `related::RELATED`，外壳不追加块；不是本页状态。
- 脚注：本页无状态可画；只有版式重排。

### 4.8 数据契约（设计板专用）

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 体系表 | 3 套：country / title / authority / source / coverage | `ham_web_core::exam_comparison::SYSTEMS` | 静态数据 |
| 级别表 | 9 条：name / privileges / exam；每体系 3 条 | `crates/core/src/exam_comparison.rs::Level` | 静态数据 |
| 序位对齐 | 3 序位；只影响排列，非等价认定 | 设计板派生 · 不新增 core 字段 | 派生 |
| 数字口径 | US 74%；UK Full 58 题（非 62）；CN 不写数字 | core 模块注释 + 单元测试 | 注释 · 派生 |
| 溯源 | 依据官方考纲，2026-10 核对 | `core::provenance["exam-comparison"]` | 静态数据 |
| 多语言 | 中文原文经 `kt_tracked` 查询知识库词典（en / es） | `pages/exam_comparison/mod.rs` · `data::use_knowledge_i18n()` | 译文层 |
| 空态策略 | 常量恒非空（`all_systems_are_complete` 断言）；不画空态 | `crates/core` 常量 + 单元测试 | 不适用 |
| 写入边界 | 不写 URL / 不落盘 / 不发请求 | 页面无参数、无存储调用 | 只读 |

### 4.9 窄屏呈现

- 页头纵向，计数换行到标题下方；两枚 tag 同一行，三旗刻度隐藏。
- 矩阵序位行成块头：`01` + `第 1 级` + 说明同一行；三体系纵排，每格前置 `CN/US/UK` 码位（40px 列）代替表头。
- 单元格名称 16px、权限 / 考试 12px / 11.5px；无横向滚动、没有被截断的长权限文字（`overflow-wrap: anywhere`）。
- 体系档案、数字口径单列；溯源日期换行到左侧。
- 设计板移动预览（`data-view='mobile'`）用同一套规则复刻窄屏，控件高度不随预览增高。

---

## 5. 视觉样式说明

### 5.1 颜色（只取 token）

| 角色 | token | 用法 |
| --- | --- | --- |
| 页面底 | `--bg` | 页面根底 |
| 卡面 | `--surface` | 矩阵 / 档案 / 口径 / 契约面板 |
| 内凹层 | `--surface-2` | 提示行、表头、档案卡、口径卡、版式卡 |
| 正文 | `--fg` | 标题、等级名、国家、加粗关键词 |
| 次要文字 | `--muted` | 权限 / 考试、机构、coverage、脚注 |
| 行动色（文字） | `--accent-ink` | 码位、序位编号、信息图标、来源链接、三旗 CN 刻度 |
| 行动色（底） | `--accent` | 主场徽标、档案左内阴影 |
| 焦点 / 选中蓝 | `--blue` | `SIG · INDEX` tag、链接 focus、三旗 US 刻度 |
| 分隔线 | `--line` | 面板 / 矩阵行 / 单元格分隔 |
| 控件边界 | `--line-strong` | 序位轴、档案左线、三旗刻度基线 |
| 洗底 | `--wash` | 单元格悬停底 |

- 本页**不使用** `--green` / `--red`：没有判分，不用语义色制造不存在的对错。
- 浅色主题由 `html[data-theme='light']` 覆盖同一组 token；亮色不发辉光（规范 §3.1）；没有靠纯白或暗色写死的元素。

### 5.2 字体与字号

| 元素 | 字体 | 字号 / 行高 | 备注 |
| --- | --- | --- | --- |
| 页标题 | `--font-display` | 30px / 1.15（窄屏 26、预览 24） | 中文标题 |
| 标题后缀 / kicker / 码位 | `--font-mono` | 11px | 字距 .04–.08em |
| 计数 | `--font-mono` | 12px（窄屏 11） | tabular-nums |
| 副标题 / 提示 | 正文 | 13px / 12px，1.6 | 最多 68ch / 82ch |
| 序位编号 | `--font-mono` | 22px / 1（窄屏 18） | 行动色 |
| 序位标题 | `--font-display` | 15px / 1.3 | 600 |
| 国家 | `--font-display` | 16px / 1.2 | 600 |
| 等级名 | `--font-mono` | 18px / 1.25（窄屏 16） | 600 |
| 权限 / 考试 | 正文 | 12px / 11.5px，1.5 | 次要色 |
| 面板 / 表格 | 正文 | 13px / 12px | 与 S9 其他板一致 |

> 中文不小于 12px；10–11px 只用于英文 / 数字的仪器微标签。设计板渲染后仍执行 `S9.enforceMinFont` 兜底。

### 5.3 几何与间距

- 页面纵向节奏：`.s9-ec-page { gap: 14px }`；页头、矩阵、档案、口径、溯源之间各 14px。
- 面板：10px 圆角（`--r4`），1px `--line`；面板内不加第二条内描边（规范 P5）。
- 矩阵：序位栏 132px + 三体系等宽；行间 1px `--line`，首行不重复顶线；序位栏左缘 2px `--line-strong` 轴。
- 单元格：13px 14px 内边距；名称 / 权限 / 考试三段纵排，段间 5–6px；不使用独立卡框。
- 体系档案：三栏 12px 间距；每栏 14px 内边距、8px 圆角（`--r3`）、左侧 3px 内阴影。
- 数字口径：三栏 12px 间距；每栏 12px 内边距、8px 圆角。
- 设计板专用块：版式卡 2×2、契约表 4 列固定宽（108 / 36% / 38% / 剩余）、族级表 2 列。

### 5.4 动效与交互

- 首帧：`S9.attrI()` 给页头、矩阵依次 `--i: 1…2`，沿用 S9 入场错峰；没有新增循环动画。
- 行态：单元格悬停 120ms 只改 `background-color`，不改高度 / 位置；不出现指针手型——它只是扫读辅助，不是链接。
- 链接：来源链接只在 `:hover` 下划线、`:focus-visible` 2px 虚线蓝环；中国站内链接走 `data-act="go"`，跳转离开本页。
- 降级：`html[data-anim='off']` / `prefers-reduced-motion` 下由 S9 全局规则关掉入场；本页不另写动画。
- 没有音频、计时器、轮询、滚动监听或 `data-act` 页面动作（除站内来源跳转）。

### 5.5 可访问性

- **标题层级**：页面 `h2`「多国题库对照」；表格用 `role="table"`，表头 `role="columnheader"`、序位 `role="rowheader"`、9 格 `role="cell"`；档案卡各一个 `h3`。
- **列表语义**：矩阵整体带 `aria-label="中国 / 美国 / 英国认证体系结构对照"`；滚动容器 `ScrollRegion` 仅溢出时带 `tabindex="0"` + `role="region"` + 可读标签，键盘可横向滚动。
- **装饰**：三旗刻度 `aria-hidden="true"`；信息 / 书图标 `aria-hidden="true"`；没有任何仅靠颜色表达的状态——收录差异同时用徽标文字（主场 / 仅结构对照）。
- **链接**：来源链接有可见文本与 focus 环；外链 `rel="noopener noreferrer"`；页尾溯源不是链接。
- **对比度**：正文 / 次要文字 / 码位在暗色与浅色主题下都使用 S9 token；没有把 `--muted` 用在 18px 等级名上。
- **阅读顺序**：DOM 顺序 = 视觉顺序：页头 → 矩阵 → 档案 → 口径 → 溯源 → 版式 → 契约 → 族级。

### 5.6 浅色主题

- 页面底 `#e8ecf3`、卡面 `#f7f9fc`、内凹层 `#edf1f7`；标题 / 等级名为 `#141922`，次要文字 `#5b6573`。
- 行动色文字 `#9a3412`、tag 蓝 `#2f5bd8`；主场徽标用 `#c2410c`、外链图标用 `--accent-ink`。
- 浅色下序位轴、矩阵分隔线、三旗刻度基线均可见；三旗 UK 灰条用 `--line-strong`，不发辉光。

---

## 6. 与旧页面的差异点

### 6.1 版式与层级

| 维度 | 旧页面 | 新设计 |
| --- | --- | --- |
| 阅读单位 | 三张独立卡，各一张三列表 | 一张对照矩阵：3 序位 × 3 体系 |
| 对照轴 | 无（靠滚动 + 记忆对齐） | 序位轴 01 / 02 / 03，横向一扫完成对照 |
| 等级名字号 | 12px 表格正文 | 18px 等宽 600 |
| 权限 / 考试 | 12px 表格单元格 | 12px / 11.5px 纵排三段 |
| 页面重心 | 三张等权卡片 | 矩阵（序位 + 码位 + 等级名三轴） |
| 机构 / 来源 / 收录 | 埋在卡片脚注一行 | 独立「体系档案」三栏，主场 / 仅对照徽标区分 |
| 数字纪律 | 藏在源码注释 | 独立「数字口径」三栏注释 |
| 页头 | 标题 + 副标题 + hint | 标题 + 后缀 + 计数 + 副标题 + hint + 状态 tag |
| 移动端 | 三张卡各带 560px 表横向滚 | 序位成块头、三体系纵排，无横向滚动 |
| 等价风险 | 三级对齐无说明 | 矩阵提示行明写「非官方等价认定」 |

### 6.2 边界修正（不是新能力）

1. **序位对齐明确是呈现分组**：矩阵提示行 + 数据契约双重说明「非等价」；不把 A 类 / Technician / Foundation 写成等同。
2. **数字纪律显性化**：US 74%、UK Full 58（非 62）、CN 不写数字三条照录 core 注释与单测；不改单元格数字。
3. **中国来源区分站内 / 站外**：现代风的中国来源在当前窗口进入 `/radio-law`，美英外链新窗；像素风保留原页三条链接均新窗的行为。
4. **收录状态徽标化**：`[本站主场]` 与 `[仅结构对照]` 从右对齐小字变成徽标，差异一眼可见，文字仍照录 coverage。
5. **页尾不画自测 / 相关主题**：旧页外壳本就不渲染这两块（映射表无本页），新设计也不画；只画真实存在的溯源行。

### 6.3 表现层差异（不是能力增减）

- 页面 `h2` 仍是「多国题库对照」；新增 `CN · US · UK` 等宽后缀与计数，属表现层，不改标题语义。
- 表格从「列 = 等级 / 权限 / 考试形式」变成「行 = 序位、列 = 体系、格内三段」；这是命名与版式层差异，9 条数据内容不变。
- 三张卡的脚注抽成「体系档案」；面板标题是新增的分组名，字段内容不变。
- 设计板签名 `index` 与产品 `PageSignature::Exam` 不同：这是设计板按 `reference` 族取的 `sig`，不是产品行为变化；产品落地仍按 `exam` 签名走页级动作。

### 6.4 明确不做

- 不做搜索、筛选、排序、分类 Tabs、收藏、已读、掌握度、进度存档。
- 不做详情页 / 抽屉 / 复制全部 / 分享 / 导出 / 打印。
- 不做自测嵌页、相关主题重画、题库练习、判分；这些不属于本页（外壳也不挂）。
- 不把序位写成等价等级、不把网传 62 题写进 UK Full、不替中国填题数。
- 不复制 `/license-classes` 权限细则、`/radio-law` 法条、`/browse` 题库内容。
- 不将设计板的演示区和专用样式带入产品。

---

## 7. 设计板落点与产品映射

### 7.1 设计板

| 项 | 内容 |
| --- | --- |
| 板 ID | `pg_exam_comparison` |
| 文件 | `docs/design/modern/s9/src/pages/pg_exam_comparison.js`（由 7 行骨架原位替换为页面级板） |
| 样式 | `docs/design/modern/s9/style/page-specific.css` 的 `.s9-ec-*` 段 |
| 路由 | `/exam-comparison` → `routeBoard()` 精确命中 `pg_exam_comparison` |
| 设计板签名 / 分组 | `index` / `备考速查`（`reference` 族） |
| 数据契约 | `S9.ROUTE_DATA_OVERRIDES['/exam-comparison']`（`OVR-/exam-comparison`） |
| 注册 | `docs/design/modern/s9/src/constants.js` 的 `PROMOTED_PAGE_BOARDS` 加入 `pg_exam_comparison`；页面级 +1、骨架 −1（收尾后 186 / 0） |
| 装配 | `s9-console-design.html` 已装配 `pg_exam_comparison.js`；原位提升不新增脚本 |
| 板数 | `S9.pages` 仍 198 张；页面级 186（28 主路径 + 158 提升），骨架 0 |
| 文档登记 | `docs/README.md` 的设计稿表新增本文件一行；覆盖矩阵 `/exam-comparison` 行改为「页面级板」 |

### 7.2 产品映射

- **现代风**：`ModernPageHead` 页头与语义矩阵（`role` / `aria-*` 见 §5.5），卡片脚注拆成档案栏；数字口径与溯源按 §4.5 / §4.6 落位。组件与取值见 §10。
- **像素风**：保留三张体系卡片和三列表格。
- **数据不变**：无需新接口、新存储 key、新题库字段；`SYSTEMS` / `provenance` 现成。
- **多语言**：界面文案提供 zh / en / es 三份词条；数据字段仍走 `kt_tracked`。

### 7.3 产品边界

- **序位等价误读**：保留「非官方等价认定」提示，分组只用于对照阅读。
- **矩阵最小宽**：现代风 `<720px` 纵排且取消最小宽，720px 仍是平板四列；设计板的 `≤720px` 不作为产品断点。
- **来源链接**：`data-act="go"` 只供设计板跳转，产品使用普通站内链接。

---

## 8. 验收清单

### 8.1 功能

- [x] `/exam-comparison` 精确命中 `pg_exam_comparison`，不再显示「骨架」。
- [x] 3 套体系、9 个级别全部可见，每格 `name / privileges / exam` 三字段齐全。
- [x] 机构 / 官方来源 / 收录状态三档案齐全；中国站内链接、美英外链新窗。
- [x] 数字口径三条与 core 注释 / 单测一致；矩阵单元格数字逐字照录 core。
- [x] 溯源行「依据 … 2026-10 核对」可见。
- [x] 页面内无输入 / 判分 / 筛选 / 详情 / 排序 / 存储；无新增页面 `data-act`（除站内来源跳转）。
- [x] 不画自测 / 相关主题（外壳对本页不挂）。

### 8.2 视觉 / 响应式

- [x] 只取 S9 token；暗色 / 浅色主题均可读；无仅靠颜色表达的状态。
- [x] 桌面四列矩阵、平板收窄、窄屏序位成块头 + 三体系纵排。
- [x] 窄屏取消 720px 最小宽；360 / 390 / 480 / 900 / 1024 / 1600 无横向溢出（源码规则 + 滚动容器口径）。
- [x] 控件高度不随手机预览增高。

### 8.3 设计板（已落板）

- [x] `pg_exam_comparison` 在 `PROMOTED_PAGE_BOARDS` 中；`S9.pages` 198，页面级 186 / 骨架 0。
- [x] `S9.EXAM_COMPARISON_SYSTEMS` 与 `crates/core/src/exam_comparison.rs::SYSTEMS` 3 体系 9 级逐字一致。
- [x] board 函数 stub 执行返回非空 HTML（12,947 字符）、9 个 `s9-ec-cell`、含 `58 题`、无 `undefined`。
- [x] `node --check` 三文件（page / constants / core）全过。
- [x] 数据契约 `OVR-/exam-comparison` 已登记；覆盖矩阵行已改「页面级板」；README 已登记文档。
- [x] headless Chrome 实测各档 `boardOverflow / pageOverflow / gridOverflow = 0`：
  页宽 1600→1,198px / 1024→698px / 900→586px / 720→642px；移动预览 390→342px。
  （360 / 390 / 480 真机窄屏窗口被 Chrome headless 钳到约 450px，故窄屏以 `data-view='mobile'` 复刻验证。）

### 8.4 产品验收

- [x] 现代风按 §7.2 落地，按 `docs/ui/modern.md` 取值，补三语词条；像素风保留旧版式。
- [x] 横向排版按 `AGENTS.md` 跑 `mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts`，两套皮肤各一档。
- [x] 改 `role` / `aria-*`：全仓搜断言里出现这些属性的 spec，按页面名 / 契约补 `exam_comparison_modern.spec.ts`。

---

## 9. 验收范围与后续

- **验收范围**：§3.4 / §8.3 的 headless Chrome 数据只对应设计板；产品页回归另见 §11。
- **后续可评估**：若新增体系打破「每套恰好三级」的前提，再评估在 core 中显式定义序位；当前由单测守住该前提。

---

## 10. 现代风落地记录

- **页面拆分**：`crates/app/src/pages/exam_comparison/mod.rs` 按皮肤分派；现代风在 `pages/exam_comparison/modern/`
  （`page` / `head` / `ribbon` / `matrix` / `tier_row` / `cell` / `dossiers` / `dossier` / `discipline` / `emphasis` / `state_badge`），
  像素风原三张卡片与三列表格移到 `pixel.rs`。
- **复用组件**：`ModernPageHead`（共享「左文右标签」网格页头底座，见 `09-page-head.css` 的 `:is(.md-cw-page, .md-morse-page, .md-ec-page)`）、
  `ModernPanel`（H2 面板头 + flush 正文）、`ui::Badge`（收录状态与静态标签）、`ModernIcon`（Info / ExternalLink / Book）。
- **新增通用组件**：`kit_modern::ModernProvenance`（`.md-provenance*`，设计板 `.s9-ec-provenance`）——
  任何静态参考页的现代风页尾都可直接挂，读 `ham_web_core::provenance::for_domain` 并走 `kt_tracked`；
  像素风 `common::ProvenanceNote` 保留原有单行展示。
- **数据与派生**：3 体系 × 3 级逐字来自 `SYSTEMS`（`kt_tracked` 挂知识库词典）；码位与主场状态是页面层呈现元数据
  `SYSTEM_META`（单测守着与 `SYSTEMS` 等长、主场状态与站内来源一致）；序位为 `TIERS` 呈现分组，
  单测断言每套体系恰有 3 级、计数全部由数组长度派生。
- **有意取舍**：设计板专用的「版式状态 / 数据契约 / 族级参考」不进产品页；面板标题用 `ModernPanel` 的 H2；
  收录徽标复用现代风 `ui::Badge`（24px 4px 圆角）而非 S9 的 22px 圆角胶囊；设计板 11px 的仪器微标签
  中文抬到 12px、英西语保留 11px（`--md-text-xs` / `--md-text-2xs` 取小，见 `.md-ec-tier-head` /
  `.md-ec-sys-title` / `.md-ec-tier-hint`），设计板 11.5px 的说明文案统一取 `--md-text-xs`（12px）；
  站内来源 `/radio-law` 普通跳转、美英外链新窗并带外链图标；来源链接按产品规范悬停换色，不采用设计板的下划线；
  设计板页头标签 `SIG · INDEX` 按 §4.1 保留。
- **动效**：矩阵单元格悬停（120ms 只换 `--md-accent-wash` 洗底）写在 `interaction.css` 的 `data-sig="exam"` 分支；
  路由签名仍为产品的 `PageSignature::Exam`。
- **样式与门禁**：新增 `kit/41-provenance.css`、`kit/42-exam-comparison.css`，类名登记 `docs/ui/modern-classes.md` 与 `docs/ui/modern.md`；
  三语词条补在 `data/i18n/{zh,en,es}/{knowledge,common}.json`。

## 11. 审核与修复追踪

2026-12-18，`refactory-review` 审核现代风 `/exam-comparison` 未提交变更。EC-01–08 为原审核项，EC-09 为扩大验收范围后的补充发现。勾选表示已修复并核验。

- [x] **EC-01 · P2 · 窄屏列头**：原来用 `display: none` 隐藏整行，窄屏可访问列头为 0。改为仅视觉裁剪；三语在 320–719px 的抽测档均可按角色定位 4 个列头、3 个行头、9 个单元格。区域名称不再误报可以横滚。
- [x] **EC-02 · P2 · 档案可读性**：320px 下英文 / 西语文字列原来最窄仅 46.6 / 38.4px。正文以 9rem 为排版基准，长徽标空间不足时另起一行。译文与字体就绪后，三语在 320 / 390 / 1024 / 1440px 的三张卡标题和机构说明均不窄于 9rem。
- [x] **EC-03 · P2 · 主题覆盖**：旧脚本在浅色轮次实测仍为 `dark`。每个用例独立初始化主题，axe 前校验 `color-scheme` 和根节点 `.dark` 状态，320px 与 1440px 的深浅色扫描均通过。
- [x] **EC-04 · P3 · 来源悬停**：局部规则覆盖换色，下划线又被全站规则禁止。复用 `.md-link`，待面板入场后逐条检查 3 个链接换色且无下划线。
- [x] **EC-05 · P3 · 中文字号**：「序位」由写死 11px 改用字号令牌，实测中文 12px、英西语 11px。
- [x] **EC-06 · P3 · 溯源与词典**：两套视图改用 `data::use_provenance` 共享查域和诊断。页面、页尾及更新提示按地址共用在途请求，两套皮肤英文冷启动均从 3 次降为 1 次。拦住英文响应再切西语，西语先到可显示，放行英文也不覆盖。
- [x] **EC-07 · P3 · 强调文案**：三处单占位符改用 `tf_around`，不再构造分段列表后克隆。三语矩阵提示与中英两国数字口径的强调内容均通过断言。
- [x] **EC-08 · P3 · 文档一致性**：更新分派路径，区分设计板与产品验收，移除未落地的旧结论；体积记录归入 [性能文档](../../engineering/performance.md) §5.2。
- [x] **EC-09 · 补充 · 导航地标**：320px 两种主题的整页 axe 原先均报告 `landmark-unique`。顶栏与底栏同叫「主导航」，底栏改用已有的 `shell.mobile-tabs`。767px 三语均可按名称分别定位，768px 底栏仍按预期隐藏。

### 11.1 验证记录

- **反向验证**：保留修复前的发布产物与主题初始化脚本，新增断言复现了列头缺失、文字列过窄、主题覆盖、链接不换色、字号偏小及重复请求。补充的移动端整页扫描另检出 EC-09，未为此新增 axe 豁免。
- **发布版 Chromium**：专题及关联回归 36 项通过。主要入口为 `e2e/tests/exam_comparison_modern.spec.ts`（三语矩阵、档案、悬停及四档 axe）、`knowledge_i18n.spec.ts`（双皮肤冷启动与响应乱序）、`modern_breakpoints.spec.ts`（导航地标），含像素风原有内容、题库去重和移动菜单回归。
- **两套皮肤布局**：`mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts` 在 `/exam-comparison`、`/radio-law`、`/spectrum-admin`、`/regulations` 上各跑中英西三语，合计 12 项通过。用 `MOBILE_ONLY` 与 `I18N_ONLY` 限定以上四条路由，不代表全站扫描。
- **仓库门禁**：`cargo make check`、`cargo make build-web`、`cargo make size-check` 通过；发布体积见 [性能文档](../../engineering/performance.md) §5.1，未调整预算上限。

### 11.2 第二轮审核（2026-12-18 复核）

对 40 个暂存文件做第二轮静态复核：EC-01–09 的修复均已在代码中落地，另发现并修复以下事项（勾选表示已修复并核验）。

- [x] **EC-10 · P2 · 词典在途等待**：`load_knowledge_i18n` 的等待者原来 await 后直接返回，首个请求的 Future 被取消时不会有任何人再拉取。抽出共享的 `Inflight::wait_cleared` 循环（`crates/app/src/data.rs`），等待结束后按「词典已就绪 / 退避未过 / 语言已切走」分流，只有先来者被取消（既没词典也没记失败）才接手；`load_url` 同步改用同一 helper，先来者失败时多个等待者逐个接手，不再挤在同一微任务里重复下载。
- [x] **EC-11 · P2 · 三旗刻度色**：CN 刻度由 `--md-accent` 改为 `--md-accent-ink`，对齐设计板源码 `.s9-ec-ribbon i[data-code='CN']`；方案 §5.1 的 token 表同步修正（原表误把三旗 CN 刻度归入 `--accent`）。
- [x] **EC-12 · P3 · 微标签字号**：`.md-ec-sys-title` 与 `.md-ec-tier-hint` 改用 `min(--md-text-xs, --md-text-2xs)`（中文 12px、英西语 11px，与 `.md-ec-tier-head` 同一写法）；§10 补写设计板 11.5px 档统一取 `--md-text-xs` 的取舍。
- [x] **EC-13 · P3 · 重复逻辑**：矩阵提示与 CN / UK 数字口径三处单占位符强调句抽成 `modern/emphasis.rs` 的 `EmphasisSentence`；数字口径三条注释与码位改由 `SYSTEM_META` 驱动，新增 `rules_line_up_with_system_meta` 单测守住顺序与长度。
- [x] **EC-14 · P3 · 共享来源标签**：`knowledge.radio-law-source` 提升为通用词条 `knowledge.official-source`（三语值不变，法规页与体系档案共用一份），不再新增同义中文释义（`check-i18n` 要求中文释义唯一）。
- [x] **EC-15 · P3 · 单测与文案**：`system_meta_lines_up_with_core_systems` 断言码位与国家一一对应（CN / US / UK），不再只校验长度；`tier_row` 的断言信息改为中文并带 `[exam-comparison]` 日志前缀。
- [x] **EC-16 · 风险登记**：发布体积余量（wasm 约 0.35% / 样式表约 0.93%）与底栏地标名全局变更（EC-09，涉及所有现代风移动端页面）登记在案；提交时在提交信息中单列，不调整预算上限。
- **第二轮验证记录**：`cargo fmt --all --check`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo test -p ham-web-app -p ham-web-core`（含新增单测）、`cargo make i18n-pack` / `i18n-check` / `knowledge-i18n-check` / `check-structure` / `check-ui` / `e2e-check` 均通过；`cargo make build-web` 与 `size-check` 通过（wasm br 2,894,797 B，样式表 br 90,156 B，见 [性能文档](../../engineering/performance.md) §5.2）。
- **发布版 Chromium**：`exam_comparison_modern.spec.ts`（含新增的 CN 刻度色、三语来源标签与微标签字号断言）、`knowledge_i18n.spec.ts`、`modern_breakpoints.spec.ts`、`p3.spec.ts` 共 38 项通过；`mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts` 在 `/exam-comparison` 上按像素风 / 现代风 × 中英西三语各 3 项、合计 12 项通过。
