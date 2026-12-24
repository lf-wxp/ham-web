# S9 · 波段规划页面重设计方案

> 页面：`/bandplan` · 波段规划（IARU 三区 · 各波段模式子段，中国大陆口径）
> 设计板：`docs/design/modern/s9/src/pages/pg_bandplan.js`（由 41 行骨架板重做为页面级板）
> 样式：`docs/design/modern/s9/style/page-specific.css` 的 `.s9-bp-*` 段
> 签名：`index`（`crates/core/src/interaction.rs::PageSignature::Index`，覆盖 `/bandplan`；设计板 `PG_SIG_OVERRIDES` 同步为 `index`）
> **产品落地（2026-12-24）**：现代风 `/bandplan` 已按本方案落成（`crates/app/src/pages/bandplan/modern/`），像素风保留旧版（`pixel.rs`）；落地记录、取舍与验证见 §11，历次审核见 §12–§13，最新待办与复验见 §14。

---

## 0. 结论速览

| 项 | 结论 |
| --- | --- |
| 重做层级 | 41 行占位板 → 页面级板（页头 + 4 个产品段 + 5 张设计板附录） |
| 产品内容 | 15 个波段 / 33 条模式子段 / 7 条题库窗口 / 5 条应避免占用区段 / 1 行溯源；外壳 3 题自测 + 3 条相关主题 |
| 核心概念 | **波段规划台 / SEGMENT REGISTER**：波段架（总览）→ 窗口轨（题库范围）→ 避让轨（别占哪）→ 逐波段正册（33 条原文） |
| 新增产品能力 | **0 条**。构成轨、窗口轨、分组、模式摘要、读数都是呈现派生，不改写任何读数 |
| 版式 | 桌面 2 栏页头 + 行式窗口/避让 + 4 组正册；平板纵排；≤720 单列；360/390/480 保持同一信息结构 |
| 两种皮肤 | 本板是现代风提案；所有结构都可以映射到 `kit_modern` / `md-*`，像素风不共享类名 |
| 与旧页差异 | 6 条：页头总览、答案先行、正册分组、模式三色、单位/受限标记、页尾三格 |
| 实测 | 桌面 1440 / 平板 900 / 窄屏 720 / 手机 390 全部无横向溢出；深色与浅色主题均可读 |

**一句话**：先看题库窗口和避让段，再逐波段核对正册原文。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 模块 | 真实位置 | 数据 / 交互 |
| --- | --- | --- |
| 页头 | `band_plan_page.rs` `<PageHeader>` | 标题 `shell.band-plan`；副标题 `knowledge.iaru-region-3-band`（IARU 三区 · 各波段模式子段（中国大陆口径）） |
| 模式窗口表 | `mode_windows_table.rs` | `MODE_WINDOWS` 7 条：频段 / 工作模式 / 可实际占用 / 边界说明 |
| 避让表 | `avoid_ranges_table.rs` | `AVOID_RANGES` 5 条：频段 / 应避免占用 / 原因 |
| 波段卡片 ×15 | `band_plan_card.rs` | `BAND_PLANS` 15 个波段、33 条子段；每条子段 = 范围 + 正文 + `SegmentModes`（cw / narrow / phone） |
| 溯源 | `ProvenanceNote domain="bandplan"` | 「IARU 第三区波段计划（含各区域差异说明）」，2026-10 核对 |
| 页尾自测 | `main_content.rs` `<TopicQuiz>` | `/bandplan → 频率`，A 类题库抽 3 题；作答即判分、可换一组、无候选整块不出现 |
| 相关主题 | `main_content.rs` `<RelatedTopics>` | `core::related::RELATED` 3 条：波段表 / 常用频率 / 法规与管理 |
| 站内搜索 | `core::search` | 15 个波段 + 33 条子段 = 48 条索引，全部指向 `/bandplan` |
| 多语言 | `data::use_knowledge_i18n()` + `kt_tracked` | 子段正文是知识库中文原文 key；界面标签走 `t()`；en / es 词典 |

**基线结论**：这是一张静态速查页。没有输入、筛选、排序、详情、编辑、收藏、复制、导出、分页或写入；没有网络请求、没有本地存档依赖。设计不能凭空补这些能力。

### 1.2 旧页面的结构问题（实测）

在 1440×1000 视口下打开真实页面（`trunk serve` :3000）测得：

1. **页头只有标题 + 副标题**。没有「15 个波段 / 33 条子段 / 7 条窗口 / 5 条避让」的总量，也没有 kHz / MHz 混排的提示；用户不知道这一页有多长、先看哪。
2. **两张表横跨 1134px，但关键值没有层级**。窗口表列宽 82 / 125 / **511** / 415，避让表 123 / 341 / **670**；「可实际占用」和「原因」字号、字重、颜色一致，扫读时先看到的是大段说明，不是边界。
3. **15 张卡片是 3 列 368px 的纯文字块**。首卡 155px 高、整组 839px；每条子段只有「范围 + 正文」两行，**看不出哪一段允许话音、哪一段只有 CW / 数据**。2m 的 5 条子段与 2200m 的 1 条子段长得一模一样。
4. **没有分组**。15 个波段按 core 表顺序从 2200m 排到 70cm，LF / MF、WARC、HF 主波段、VHF / UHF 混在同一个 3 列网格里；读者无法按「低频 / 短波 / 超短波」定位。
5. **单位与受限条件藏在正文**。2200m / 630m 是 kHz，其余是 MHz；`e.i.r.p. ≤1W / ≤15W`、`WARC`、`仅 CW / 窄带数据` 都在句子里，没有可扫读的标记。
6. **移动端要横向滚两张表**。390px 下两张表的滚动容器只有 340px，表本身 720 / 560px（1.65–2.12 倍宽）；「边界说明」「原因」必须左右拖才能看全。卡片则变成 1 列 342px、整组 2307px，页面总高 4622px。
7. **页尾只有一行溯源小字**。外壳追加的「自测 3 题」与「相关主题」在本页数据之后直接出现，和正文没有视觉分隔；用户容易把它们当成页面内容的一部分。
8. **旧页没有「读法」**。范围 ≠ 可用频率；29.510、431.9–432.240 这类边界为什么这么划，只在表格说明里各写一句，没有统一的解释框架。

### 1.3 与相邻页面的分工（不能混）

| 页面 | 回答的问题 | 数据 |
| --- | --- | --- |
| `/bands` 波段表 | ITU 频谱划分：哪些带、哪些业余 / 卫星划分、脚注原文 | `core::bands` |
| **`/bandplan` 波段规划** | **IARU 三区：每个业余波段内部怎么分模式子段；题库按调制方式给出哪些窗口；哪些段要让开** | `core::bandplan` |
| `/frequencies` 常用频率 | 常用频点速查：应急、信标、呼叫、APRS、数字模式 | `core::frequencies` |
| `/regulations` 法规与管理 | 法规原文、执照与发射权限 | 法规常量 |

因此本页不画 ITU 带号表、不复制常用频点、不写执照等级；只做模式子段与两条边界口径。

---

## 2. 设计概念与信息架构

### 2.1 概念：波段规划台 / SEGMENT REGISTER

把页面想成一台**频段规划台**，有三层读数：

1. **架 / BAND RACK**：15 个波段各一条构成条，3 秒看懂「哪些波段有话务、哪些只有 CW / 数据、哪些是混合段」。
2. **轨 / RAILS**：7 条题库窗口与 5 条避让段分别画在所属波段的整段里；位置、宽度、保护带缺口一眼可见。
3. **册 / REGISTER**：15 个波段 × 33 条子段的原文正册；模式色只是索引，正文仍是唯一权威。

### 2.2 三条判断

1. **先答案，后正册。** 保留旧页「窗口 → 避让 → 逐波段」的顺序：题库里 `29.510`、`431.9–432.24` 这类边界只有前两张表能直接查到，不能让用户先滚过 15 个波段才看到答案。
2. **位置先于文字，但文字不被替代。** 轨道用比例表达位置，正文逐字照录；窄段不在轨内写字，避免 160m 1.830–1.840（5%）这种标签互相压住。颜色不是唯一通道：图例、模式摘要、正文三处都能读出模式。
3. **一台数据，三处呈现。** 波段架、窗口/避让轨、正册都从同一份 `BAND_PLANS / MODE_WINDOWS / AVOID_RANGES` 派生；产品页里没有第二份常量（本设计板是这些表的只读快照）。模式色直接读 `SegmentModes` 的 `cw / narrow / phone` 三位——这三位的另一处消费者是日志体检 `phone_out_of_segment`，视觉与体检同源。

### 2.3 结构图

```
页头  IARU REGION 3 / SEGMENT REGISTER
├─ 标题 波段规划 + EN + 15/33/7/5 计数
├─ 副标题（现有 knowledge.iaru-region-3-band）
├─ 范围说明（本页 = ?；页尾由外壳追加）
├─ 标签（静态 · 编译期 / IARU R3 / 原文照录 / kHz · MHz）
└─ 右：波段架 15 行（构成条 + 子段数）
读数  15 波段 · 33 模式子段 · 7 题库窗口 · 5 避让段
01 题库频率窗口 / MODE WINDOWS    7 条：左标 → 原文 + 边界说明 → 波段内轨道
02 要让开哪 / AVOID RANGES        5 条：波段 / 范围 / 原因 + 红色轨道
03 逐波段正册 / SEGMENT REGISTER  4 组：LF/MF · 160m 与 HF 低段 · HF 高段 · VHF/UHF
   └─ 每波段：头（名称 / 范围 / 子段数 / 摘要）+ 构成轨 + 33 条子段清单
04 页尾 / AFTER                   自测 3 题（外壳）· 相关主题（外壳）· 溯源
── 以下为设计板附录，不进产品页 ──
状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考
```

### 2.4 读法（统一口径）

| 名词 | 含义 | 来源 |
| --- | --- | --- |
| 子段 | core 表的一行：范围 + 正文 + 机读模式位 | `BAND_PLANS[].segments` |
| 窗口 | 题库 LK0164–LK0170 按调制方式给出的答题范围，不是逐频发射许可 | `MODE_WINDOWS` |
| 避让段 | 卫星业余业务专用 / 弱信号优先，话音与其他通信应让开 | `AVOID_RANGES` |
| 模式三色 | CW 蓝 / 数据 绿 / 话务 行动色；斜纹 = 同一子段允许多类 | `SegmentModes` |
| 单位 | 2200m / 630m 用 kHz；其余 MHz；原文不改 | `BandPlan.freq_range` |
| 窄段 | 占波段 < 3% 的子段不在轨内写字，标签只在清单 | 呈现规则 |

**题库与正册的差异**：40m LSB、20m USB、15m USB 的题库窗口分别从 7.030、14.100、21.125 MHz 开始，正册话务段则从 7.100、14.150、21.150 MHz 开始。例如 7.050 MHz LSB、14.120 MHz USB 在题库窗口内，电台护栏与日志体检仍按正册提示话务越段。两套皮肤均在窗口前说明这一差异，不从任一表反推另一表。

---

## 3. 版式与视觉

### 3.1 页头：身份 + 波段架 + 4 项读数

**桌面 ≥ 1100px**（设计板实测内容宽 1114px）：

- 左侧 `head-main` 680px：kicker（10px 等宽）/ 标题 30px / EN 11px / 计数 12px / 副标题 13px / 范围说明 12.5px / 4 个标签。
- 右侧 `head-side` 360px：波段架。15 行 × 15px，行内 `name 42px + 构成条 + 子段数 16px`；条高 6px，按子段跨度等比，颜色按模式位。
- 架头 11px：「波段架 / BAND RACK」+「15 波段」；图例 3 个 6px 圆点 + 「混排 = 同一子段」；架脚 12px 说明「条形只表示构成，不是频率轴」。
- 4 项读数：`15 波段 / 33 模式子段 / 7 题库窗口 / 5 避让段`；每项 24px 等宽数字 + 小注（`135.7 kHz – 440 MHz` / `2200m – 70cm` / `15m 已扣除信标保护带` / `卫星 · 弱信号`）。

为什么用「架」而不是再画一张频谱轴：`/bands` 已经有十进位频谱总账；本页要回答的是「每个波段内部怎么分」，纵向构成条比横向频率轴更贴合。架只表示构成，不表示绝对频率位置，避免与 `/bands` 的频谱混淆。

### 3.2 01 题库频率窗口 / MODE WINDOWS

每条窗口是一行 `article`：

```
[40m] [LSB]   7.030–7.200 MHz     7.030 以下留给 CW 与数字模式
              ├──────── 波段 7.000 ─────────────── 7.200 ┤
              ███████████████████████████████████████████  ← 题库窗口
```

- 左列 92px：波段徽标（20px 高）+ 工作模式徽标（18px；USB / LSB 行动色，FM 蓝）。
- 右侧：窗口原文 15px 等宽行动色；边界说明 12px 次要色。
- 下方 28px 轨道：整段浅底 = 波段范围；行动色条 = 窗口位置；红色虚线缺口 = 保护带；左右刻度 = 波段上下限（10px 等宽）。
- 15m 的 `21.125–21.450 MHz（除去 21.1495–21.1505）` 排除区间约占全波段 0.22%，红色缺口按 0.4% 的最小宽度显示；正文仍写全，不靠视觉读数。
- 7 条通道：40m LSB、20m USB、17m USB、15m USB、12m USB、10m USB、10m FM。

### 3.3 02 要让开哪 / AVOID RANGES

每条避让是一行三列 + 一条红色轨道：

```
[10m]  29.3–29.51 MHz   卫星业余业务专用，话音及其他通信方式不应占用
       ├──────── 28.000 ─────────────── 29.700 ┤
                              ███████             ← 红色避让段
```

- 列宽 64 / 170 / 1fr；范围和原因都逐字照录。
- 轨道与 01 同构，只换红色；2m 144–144.035（0.875%）保留最小可见宽度，不因为窄就省略。
- 02 的引言把两条来源分开：卫星专用段（LK1031–LK1033）与本地避让段（LK0171–LK0172）；并解释 10m 29.3–29.51 正好是 01 里 SSB 上限 29.300 与 FM 下限 29.510 之间的空档。

### 3.4 03 逐波段正册 / SEGMENT REGISTER

**分组**（只做阅读分组，组内保持 core 顺序）：160m（1.8–2.0 MHz）与低端短波相邻展示，频谱徽标与 `/bands` 一致，标为 `MF · MHz`。第一组小标为「长波与中波」，其余为波长提示。

| 组 | 波段 | 子段 |
| --- | --- | --- |
| 01 LF / MF 低频 | 2200m、630m | 2 |
| 02 160m 与 HF 低段 | 160m、80m、40m、60m、30m | 10 |
| 03 HF 高段 | 20m、17m、15m、12m、10m | 10 |
| 04 VHF / UHF | 6m、2m、70cm | 11 |

**每个波段的版式**：

```
2200m  135.7–137.8 kHz                 1 子段   [LF · kHz] [仅 CW / 数据]
████████████████████████████████████████████████████████████████████████
▎135.7–137.8 kHz   仅 CW / 窄带数据（LF，e.i.r.p. ≤1W）
```

- 波段头：名称 19px 等宽；范围 11.5px；子段数 10px；右侧摘要 chips：`LF · kHz` / `WARC`（金）/ `含话务`（行动色）或 `仅 CW / 数据`（蓝）。
- 构成轨：9px 高，宽度按子段频率跨度等比；颜色按模式位；混合段用 135° 斜纹（蓝/绿、蓝/行动、行动/绿、三色），避免把「同一子段允许多种模式」误画成上下两段。
- 子段清单：每条一行三列 `4px 色条 / 128px 范围 / 正文`；范围 11.5px 等宽次要色；正文 12.5px 主色；行间虚线。色条只是模式索引，正文逐字照录。
- 2m 的 5 条子段、70cm 的 3 条子段都在同一个波段块里；不在轨内写字，避免 5% 以下标签重叠。
- 单子段波段（2200m / 630m / 60m / 30m）轨道一整段，清单仍保留 1 行，不缩成一句。

### 3.5 04 页尾 / AFTER

三格，等高：

| 格 | 内容 | 归属 |
| --- | --- | --- |
| 01 | 大数字 `3 题` + 自测说明：`/bandplan → 频率`、单选/多选、作答即判分、可换一组、候选不足按实际条数、无候选整块不出现 | 路由外壳 `TopicQuiz` |
| 02 | 「相关主题」+ 3 个标签：波段表 / 常用频率 / 法规与管理 | 路由外壳 `RelatedTopics` |
| 03 | 「溯源」+ 依据 / 核对年月 + 说明 | 本页 `ProvenanceNote` |

页脚脚注再说明：上方两块由 `main_content.rs` 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。

### 3.6 三档版式

| 档 | 页头 | 读数 | 01 窗口 | 02 避让 | 03 正册 | 04 页尾 |
| --- | --- | --- | --- | --- | --- | --- |
| 桌面 ≥ 1100 | 左文右架 360px | 4 列 | 92px 左标 + 右轨 | 64 / 170 / 1fr + 轨 | 波段头三段；子段行三列 | 3 列 |
| 平板 721–1099 | 纵排，架整宽两列 8 行 | 2×2 | 左标 92 + 右轨 | 三列 + 轨 | 波段头三段；范围列 128 | 2 列，第三格跨行 |
| 窄屏 ≤ 720 | 纵排，架整宽单列 | 2×2 | 左标移到顶部（横排） | 波段 + 范围一行，原因下一行 | 波段头两行；子段行两行 | 单列 |
| 手机 360/390/480 | 同窄屏 | 2×2 | 同窄屏 | 同窄屏 | 同窄屏；名称 17px | 单列 |

### 3.7 实测口径

在 1440×1000 的设计板环境测得（页面宽 1114px、内容宽 1064px）：

- 页头高 355px；01 高 733px；02 高 554px；03 高 2353px；04 高 239px。
- 产品部分（页头 → 04 页尾）结束于 4476px；设计板附录（状态 / 版式 / 契约 / 改版 / 族级）另占 2102px，页面 6578px（含板头的整板 6755px）。
- 900px：页头纵排、架两列、读数 2×2、页尾 2 列，无横向溢出。
- 720px：窗口单列、避让 `58px + 1fr`、波段头两行、页尾单列，无横向溢出。
- 390px 手机预览：页面宽 342px，`scrollWidth = clientWidth = 366`（无横向滚）；产品部分 7172px，附录 3152px。

作为对照，旧页在 1440 下内容区 1136px、表 1134px、卡片 3×368px、整组 839px、页面总高 2843px；390px 下卡片 1 列 342px、整组 2307px、页面总高 4622px、两张表 720 / 560px 放在 340px 容器里横向滚。

**代价**：新页产品部分在 390px 下从 4622px 增到约 7172px（+55%），换来每条窗口 / 避让 / 子段的边界可视化与分组。设计板附录不计入产品高度。

---

## 4. 各功能模块的呈现方式

### 4.0 旧模块 → 新位置（逐项对照）

| 旧模块 | 新位置 | 呈现方式 | 数据来源 |
| --- | --- | --- | --- |
| 页头标题 + 副标题 | 页头 | 标题 + EN + 计数 + 副标题 + 范围说明 + 4 标签 | `PageHeader` 现有文案 + 派生计数 |
| `ModeWindowsTable` 7 行 | 01 | 窗口行 + 波段内轨道 + 保护带缺口 | `MODE_WINDOWS` 逐字 |
| `AvoidRangesTable` 5 行 | 02 | 避让行 + 红色轨道 | `AVOID_RANGES` 逐字 |
| `BandPlanCard` ×15 | 03 | 4 组正册；每波段 = 头 + 构成轨 + 子段清单 | `BAND_PLANS` 逐字 |
| `ProvenanceNote` | 04 · 03 | 溯源格 | `provenance::for_domain("bandplan")` |
| `TopicQuiz` | 04 · 01 | 只标位置与行为，不复制题目 | `topic_quiz::TOPIC_TOPS` |
| `RelatedTopics` | 04 · 02 | 3 个标签 | `core::related::RELATED` |
| 无 | 页头右 | 波段架（15 行构成条） | 由 `BAND_PLANS` 派生 |
| 无 | 设计板附录 | 状态 / 版式 / 契约 / 改版 / 族级 | 设计板专用，不进产品 |

### 4.1 列表 / 表格

- **列表**只有一种：03 的 15 个波段 → 33 条子段。按频率分组，组内保持 core 顺序；不分页、不排序、不折叠——33 条是固定小集合，折叠反而增加一次操作。
- **表格**只有两张：01 的 7 条窗口、02 的 5 条避让。它们不是数据表控件，而是「读法表」：每行一条边界，左标 + 原文 + 轨道。没有表头排序、没有列筛选、没有行选择。
- 窄屏不把表改成「卡片」：01 继续一行一条窗口，02 改成两行；这样桌面与手机共用同一信息顺序，不会出现「桌面一张表、手机另一套卡片各说一套」。

### 4.2 筛选 / 搜索 / 排序

本页没有筛选、搜索、排序。原因：

1. 数据量固定且小（15 / 33 / 7 / 5），全量展示比筛更快；
2. 频段名是短字符串，浏览器 `Ctrl+F` 已足够；
3. 站内搜索已把 48 条（15 波段 + 33 子段）编入索引，需要跳转时走 ⌘K。

因此设计板上**不画**搜索框、筛选 chips、排序按钮或「全部 / 仅 HF」开关。

### 4.3 详情 / 展开

没有「查看详情」二级页或抽屉。每条子段的全部信息已经在清单里：范围 + 正文 + 模式位；窗口的全部信息在行内：窗口 + 说明 + 轨道。没有藏起来的内容，所以不画「展开」。

### 4.4 操作

没有复制、分享、收藏、打印、导出、编辑。这些是静态参考数据，页面只读；需要复制时用浏览器选择文本。设计板不画假按钮。

### 4.5 空态 / 加载 / 错误

- 15 个波段、33 条子段、7 条窗口、5 条避让都是编译期常量；单测钉住 ≥10 个波段且每个都有子段、子段范围可解析并落在波段内。因此**没有加载态、错误态、空数据态**。
- 唯一可为空的是外壳的「自测 3 题」：题库无候选时整块不出现，不留空壳。
- 相关主题恒 3 条；溯源恒 1 行；缺条目时不补、不占位。

### 4.6 页尾外壳

只标位置，不实现：`TopicQuiz` 与 `RelatedTopics` 由 `main_content.rs` 统一追加，行为不变。设计板上用三格说明归属，避免读者以为这是页面自己新加的功能。

---

## 5. 视觉样式说明

### 5.1 颜色角色

| 角色 | 深色 | 浅色 | 用途 |
| --- | --- | --- | --- |
| CW | `--blue` `#6f8cff` | `#2f5bd8` | CW 子段、构成条、色条 |
| 数据 | `--green` `#35e39f` | `#0f7a5a` | 窄带数据 / 数据子段 |
| 话务 | `--accent` `#ff6a3d` | `#c2410c` | 话音、FM、中继、窗口轨 |
| 避让 | `--red` `#ff5d5d` | `#c0362c` | 避让段、保护带 |
| WARC / 受限 | `--gold` `#ffcf6b` | `#a8760a` | WARC 徽标 |
| 正文 / 次要 | `--fg` / `--muted` | 同 token | 原文 / 说明 |
| 线 / 底 | `--line` / `--surface-2` | 同 token | 面板、表线、架底 |

规则：

- 所有颜色走 token，不写字面色值；切换主题只换 token。
- 模式色只做扫读，**颜色不是唯一通道**：图例、摘要 chips、正文三处都能读出模式。
- 斜纹只表示「同一子段允许多类」，不表示上下分段；不画渐变，避免被误读为连续过渡。
- 红色只用于避让 / 保护带；金色只用于 WARC；不使用第三种强调色抢话务的行动色。

### 5.2 字体与数字

- 标题 30px（窄屏 26 / 360 下 22）；波段名 19px（360 下 17）；窗口 15px（360 下 13）。
- 所有频率、范围、刻度、计数用等宽 + `tabular-nums`；正文用系统无衬线。
- 中文叶子 ≥ 12px（由设计板的 `S9.enforceMinFont` 兜底）；纯英文 / 数字微标签保留 10px 档。
- 计数不用大号艺术字：24px 等宽数字 + 10–11px 标签；避免抢过正册。

### 5.3 间距、圆角与线

- 面板圆角 `--r4`（10px），内嵌块 `--r2`（6px），徽标 `--r1`（4px）。
- 面板头 10×14px，面板体 14px；波段行 12–14px 纵向；子段行 4px。
- 轨道高 7px（窗口 / 避让）、9px（构成）、6px（架）；色条 4×14px；线一律 1px。
- 段间用 `--rule` 虚线；组间用 `--line-strong` 实线；不叠加双线。

### 5.4 动效与可访问性

- 只保留设计板的页面进入 stagger（`--i`）；页面内无循环动画、无滚动动画、无 hover 位移。静态参考页不需要「活着」的动效。
- 轨道 `role="img"` + 完整 `aria-label`（波段、模式、窗口/避让范围、原因）；波段架整体 `aria-hidden`（它是装饰总览，正册才是语义）。
- 子段清单 `role="list"` / `listitem`；色条 `aria-hidden`；正文可被读屏完整读出。
- 表格外包 `tabindex="0"` + `role="region"` + `aria-label="…（可横向滚动）"`；附录表窄屏横向滚动时键盘可达。
- 对比度：深色正文 17.66:1、次要 6.54:1、行动色 6.83:1、蓝 6.36:1；浅色正文 16.71:1、次要 4.99:1、行动色 4.91:1、蓝 5.52:1，均过 WCAG AA。
- 降级：`prefers-reduced-motion` 下进入动画归 1ms；颜色与布局不变。

### 5.5 双主题

深色与浅色都实测：窗口轨在浅色下用降饱和深朱红，避让红降为 `#c0362c`；构成条的蓝 / 绿 / 行动三色在浅色下都压过 4.5:1；架底用 `--surface-2`，不与面板抢层级。

---

## 6. 状态与空态

| 触发 | 页面表现 | 口径 |
| --- | --- | --- |
| 单子段波段（2200m / 630m / 60m / 30m） | 轨道一整段；清单仍列 1 行；不画空条 | 4 个波段 |
| kHz 段（2200m / 630m） | 头徽标写 `LF · kHz` / `MF · kHz`；频率串保留原文，不与 MHz 混算 | 原文单位 |
| 多子段波段（2m 5 段） | 轨道按跨度切 5 段；清单 5 行；不在轨内写字 | 2m = 5 段 |
| 极窄子段（160m 1.830–1.840） | 占 200 kHz 的 5%；轨内最小 2px；标签只在清单出现 | 不小于 2px |
| 混合模式段（40m 7.000–7.100） | 轨道双色斜纹；正文「CW / 数据」逐字照录；图例写「混排」 | 机读标志位 |
| 信标保护带（15m 21.1495–21.1505） | 窗口轨画红色缺口，显示下限见 §3.2 | 正文为准 |
| 仅 CW / 数据波段（2200m / 630m / 30m） | 摘要写「仅 CW / 数据」；轨道里没有话务色 | 由 phone 位判定 |
| 页尾自测未答 | 3 题可点；作答即判分；显示已答 / 答对 | 题库驱动 |
| 页尾自测无候选 | 整个「自测 3 题」块不出现；不留空壳 | 可为空 |
| 相关主题 / 溯源 | 恒 3 条主题 + 1 行溯源；缺条目不补、不占位 | 静态登记 |

没有：加载中、加载失败、空波段、空子段、权限不足、登录过期。不要为不存在的分支画占位。

---

## 7. 数据契约

### 7.1 来源逐项

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 15 个波段 | 波段名 / 频段范围（kHz、MHz 原文单位） | `ham_web_core::bandplan::BAND_PLANS` | 静态数据 |
| 33 条子段 | 范围 / 正文 / 机读模式位 | `BAND_PLANS[].segments` | 静态数据 |
| 7 条窗口 | 波段 / 工作模式 / 题库频率范围 / 边界说明 | `MODE_WINDOWS` | 静态数据 |
| 5 条避让 | 波段 / 应避免占用 / 原因 | `AVOID_RANGES` | 静态数据 |
| 模式位 | 3 位 `cw / narrow / phone`；日志体检 `phone_out_of_segment` 同源 | `SegmentModes` | 只读 |
| 构成轨 / 波段架 | 按子段频率跨度等比；只表构成，不是频率轴 | 本页由范围字符串派生 | 呈现派生 |
| 窗口轨 / 保护带 | 窗口与保护带在所属波段内的百分比位置 | `MODE_WINDOWS` + `BAND_PLANS` 范围 | 呈现派生 |
| 分组 | LF / MF、160m 与 HF 低段、HF 高段、VHF / UHF；组内保持 core 顺序 | 本页只做阅读分组 | 呈现派生 |
| 模式摘要 | 含话务 / 仅 CW · 数据 / WARC / 单位徽标 | `phone` 位与正文 `WARC` 字样 | 派生 |
| 溯源 | IARU 第三区波段计划（含各区域差异说明）· 2026-10 | `provenance::for_domain("bandplan")` | 静态数据 |
| 页尾自测 | `/bandplan → 频率`，A 类题库抽 3 题 | `topic_quiz::TOPIC_TOPS` + `TopicQuiz` | 本地题库 · 可为空 |
| 相关主题 | 波段表 / 常用频率 / 法规与管理 | `core::related::RELATED` | 静态数据 |
| 站内搜索 | 15 个波段 + 33 条子段 = 48 条入索引 | `core::search` | 外壳能力 |
| 多语言 | 子段正文经 `kt_tracked` 挂知识库词典（en / es） | `data::use_knowledge_i18n()` | 译文层 |
| 空态策略 | 常量恒非空：单测断言 ≥10 个波段且每个都有子段；不画空态 | `crates/core` 常量 + 单元测试 | 不适用 |
| 写入边界 | 不写 URL / 不落盘 / 不发请求 | 页面只读 | 只读 |

### 7.2 派生呈现（不新增数据）

- **构成条宽度**：`(子段上限 − 子段下限) / (波段上限 − 波段下限)`；同一波段内单位一致，kHz / MHz 不互相换算。
- **窗口 / 避让位置**：同理；15m 保护带用「除去」后面的第二段范围定位。
- **模式色**：读 `SegmentModes` 三位；`cw+narrow` → 蓝绿斜纹，`cw+phone` → 蓝橙斜纹，`phone+narrow` → 橙绿斜纹，`all` → 三色斜纹。
- **摘要**：`phone` 为真写「含话务」，否则「仅 CW / 数据」；正文含 `WARC` 写 WARC 徽标；`unit` 写 kHz / MHz。
- **计数**：15 / 33 / 7 / 5 由三张表的长度直接相加，不写死。
- **分组**：只给 `BAND_PLANS` 的波段名分组，不改组内顺序。

### 7.3 搜索与 i18n

- 搜索索引：每个波段 1 条（「2200m 波段」） + 每条子段 1 条（范围），共 48 条；与旧页一致，设计不新增关键词。
- i18n：子段正文是知识库中文原文 key，en / es 词典到达后重算；界面标签 `knowledge.mode-windows`、`knowledge.avoid-ranges`、`knowledge.usable-range`、`knowledge.avoid-range`、`knowledge.reason`、`knowledge.note` 等沿用现有词条。
- 设计板的静态中文是快照；落地时仍是 `kt_tracked` / `data::use_knowledge_i18n()`，不在设计里新增文案键。

### 7.4 写入边界

不写 URL、不写 localStorage、不发请求、不注册快捷键、不改变路由。页面唯一的状态是外壳的题库作答，且只存在内存。

---

## 8. 与旧页面的差异

### 8.1 逐项差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 页头 | 标题 + 副标题 | 身份 + 15 波段架 + 4 项读数 + 单位 / 口径说明 + 4 标签 |
| 答案顺序 | 两张表在前，但表格观感弱，窗口与原因同权重 | 01 题库窗口轨 → 02 避让行：先给考试边界与避让范围，窗口与保护带在波段内定位 |
| 正册 | 15 张卡片 3 列纯文字，无分组、无比例 | 4 组正册；每波段 = 头 + 构成轨 + 子段清单；模式三色 + 混排斜纹 |
| 单位 / 受限 | kHz 与 MHz 混排无提示；WARC / e.i.r.p. 藏在正文 | 头徽标「LF · kHz」；WARC / 含话务 / 仅 CW·数据摘要 |
| 窄屏 | 表 `min-w-[720px]` / `[560px]` 横向滚；卡片单列 | 行式 ledger；窗口/避让/正册无横向滚；只有设计板附录表可横向滚 |
| 页尾 | 只有溯源一行小字 | 自测 / 相关主题 / 溯源三格（外壳块只标位置） |
| 模式色 | 无 | CW 蓝 / 数据 绿 / 话务 行动色；正文与图例保证颜色不是唯一通道 |
| 读法 | 没有统一解释 | 页头范围说明 + 01/02 引言 + 03 组头 + 面板脚注 |

### 8.2 与旧页相同点（保证不是换皮丢功能）

- 15 个波段的顺序（2200m → 70cm）不变；33 条子段的范围与正文逐字不变。
- 7 条窗口、5 条避让的范围、模式/原因逐字不变；表格顺序不变。
- 页头标题、副标题、溯源、3 条相关主题、3 题自测、48 条搜索索引不变。
- 页面仍然只读；不新增任何网络 / 存储 / 路由行为。
- 现代风与像素风的组件来源不变：落地仍走 `crates/app/src/ui/` 的 `Table`、`kit::card_*`、`PageHeader`、`PageContainer`，不在页面里写原生控件。

### 8.3 代价与取舍

1. **更高**：390px 下产品部分从 4622px 到约 7172px（+55%）。换来每条窗口/避让/子段的轨道与分组；如果更在意短页面，可以去掉波段架和轨道，但那样就退回「另一套卡片」。
2. **颜色需要图例**：模式三色 + 斜纹需要一行图例和摘要 chips；正文仍是主通道，颜色只做索引。
3. **窄段不标注**：5% 以下子段不在轨内写字，读者需要看清单；这是为了避免标签重叠，设计板在状态面板里明确写了这条规则。
4. **设计板附录长**：状态 / 版式 / 契约 / 改版 / 族级五块不属于产品页；落地时不进产品。设计板页面 6578px（含板头整板 6755px），其中 2102px 是附录。
5. **e2e 需要适配**：现有 `e2e/tests/band_plans.spec.ts` 用 `article` + `h2` 波段名定位 2200m / 630m。新提案的波段名是 `h4`；落地时必须同步改 spec（或保留 `h2` 的可访问名）。本次不改真实页面，因此 spec 不动。

### 8.4 发现的数据口径（本次不改）

- 10m `28.200–29.700` 正文「话音 / 信标」，机读位只有 `phone`；「信标」不是独立标志位。设计板的模式色只表达 `phone`，正文保留「信标」。
- 6m `50.3–54.0` 正文「FM / 数据」，机读位是 `phone + narrow`；构成条为橙绿斜纹，正文不改。
- 2m `145.800–146.000` 正文「业余卫星（FM / SSB）」，机读位只有 `phone`；没有 CW 位。设计板按 `phone` 着色，正文保留原文。
- 10m SSB 上限 29.300、FM 下限 29.510 与避让段 29.3–29.51 首尾相接；这是 core 的既有口径，设计板用 01/02 的引言解释，不改数据。

这些是**数据层现状**，不是设计要修的问题；如果未来要补充信标标志位，应先在 `crates/core` 加位并补单测，再改页面。

---

## 9. 落板与验收

### 9.1 落板

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_bandplan.js` | 41 行占位 → 页面级板：15 波段 / 33 子段 / 7 窗口 / 5 避让 + 状态 / 版式 / 契约 / 改版 / 族级 |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-bp-*` 段（约 800 行）：页头、架、读数、窗口、避让、正册、页尾、三档版式、手机预览 |
| `docs/design/modern/s9/src/constants.js` | `PG_SIG_OVERRIDES` 增加 `'/bandplan': 'index'`，与 `PageSignature::Index` 对齐 |
| `docs/design/modern/s9-console-page-coverage.md` | `/bandplan` 行签名 `board` → `index`，数据状态「本地或需后端」→「静态数据」 |
| `docs/design/modern/s9-bandplan-page-redesign.md` | 本文 |

**未改**：`crates/app/src/pages/bandplan/*`、`crates/core/src/bandplan.rs`、`data/*`、`e2e/*`、任何产品样式或组件。

### 9.2 功能对账

| 旧功能 | 新板 | 有 / 无变化 |
| --- | --- | --- |
| 页头标题 / 副标题 | 页头 | 文案不变，增加派生信息 |
| 7 条窗口表 | 01 窗口行 + 轨道 | 7 条原文不变 |
| 5 条避让表 | 02 避让行 + 轨道 | 5 条原文不变 |
| 15 张波段卡 | 03 正册 | 15 / 33 条原文不变；增加分组、轨道、模式色 |
| 溯源 | 04 格 03 | 文案不变 |
| 自测 3 题 | 04 格 01 | 只标位置，行为不变 |
| 相关主题 3 条 | 04 格 02 | 只标位置，顺序不变 |
| 48 条搜索索引 | 数据契约登记 | 不变 |
| i18n | 数据契约登记 | 仍走 `kt_tracked` |

### 9.3 本次验证（实际跑过）

- `node --check docs/design/modern/s9/src/pages/pg_bandplan.js`、`node --check docs/design/modern/s9/src/constants.js`：通过。
- 设计板加载 `http://127.0.0.1:3011/docs/design/modern/s9-console-design.html#/pg_bandplan`：无 JS 错误（仅首次因临时静态服务器根目录错误导致字体 404，换到仓库根后无错误）。
- 1440px 深色：页头 / 架 / 读数 / 01 / 02 / 03 / 04 全部渲染；窗口轨、避让轨、2m 5 段、70cm 3 段、6m 斜纹均可见。
- 1440px 浅色：窗口轨 / 保护带 / 避让红 / 模式色均可读。
- 900px：页头纵排、架 2 列、读数 2×2、页尾 2 列，无横向溢出。
- 720px：窗口单列、避让两行、波段头两行，无横向溢出。
- 390px 手机预览：页面 342px，`scrollWidth = clientWidth = 366`；15 波段 / 33 子段 / 7 窗口 / 5 避让全在；无横向滚。
- 附录表（状态 / 契约 / 改版 / 族级）在窄屏保持 720px 最小列宽，靠容器横向滚动；主内容不受影响。

未跑：真实产品的 `cargo make check` / e2e（本次不改产品代码）；设计板全量 198 板的回归（只改 `pg_bandplan` 与一条签名覆盖）。

### 9.4 残余风险

1. **视觉密度**：390px 下产品部分约 7172px，比旧页长 55%；波段架 + 轨道 + 分组是主要增量。若后续认为过长，优先压缩 01/02 的行距，不要删正册原文。
2. **颜色歧义**：模式三色在灰度打印或色弱读者下会丢失；已在正文、摘要、图例三处保留文字通道；打印样式未单独设计。
3. **e2e 契约**：现有 `band_plans.spec.ts` 依赖 `article` + `h2`；落地时必须同步改 spec，不能在实现时悄悄改可访问名。
4. **数据口径**：信标 / 卫星 / 数据在机读位里不是一一对应（见 §8.4）；设计只按现有位着色，不新增位。
5. **签名覆盖**：设计板把 `/bandplan` 从 `board` 改为 `index`，与 `PageSignature::Index` 对齐；若其他文档仍按旧 `board` 统计，需要同步。

---

## 10. 附录

### 10.1 关键类名

| 类 | 作用 |
| --- | --- |
| `.s9-bp-page` | 页面根 |
| `.s9-bp-head` / `-head-main` / `-head-side` | 页头两栏 |
| `.s9-bp-rack` / `-rack-row` / `-rack-track` | 波段架 |
| `.s9-bp-readouts` / `-readout` | 4 项读数 |
| `.s9-bp-window` / `-window-id` / `-window-body` / `-window-range` | 01 窗口行 |
| `.s9-bp-avoid` / `-avoid-range` / `-avoid-note` / `-avoid-rail` | 02 避让行 |
| `.s9-bp-rail` / `-rail-track` / `-rail-on` / `-rail-guard` / `-rail-tick` | 波段内轨道 |
| `.s9-bp-group` / `-group-head` / `-group-title` | 03 分组 |
| `.s9-bp-band` / `-band-head` / `-band-name` / `-band-tags` | 波段块 |
| `.s9-bp-bar` / `.s9-bp-seg` | 构成轨 |
| `.s9-bp-segrow` / `.s9-bp-segdot` / `.s9-bp-segrange` / `.s9-bp-segtext` | 子段清单 |
| `.s9-bp-after-*` / `.s9-bp-topics` / `.s9-bp-source` | 04 页尾 |
| `.s9-bp-chip` / `.s9-bp-mode` / `.s9-bp-bandtag` | 摘要 / 模式 / 波段徽标 |
| `.s9-bp-tw` | 附录表滚动容器（`min-width: 720px`） |

### 10.2 关键数据常量

| 常量 | 内容 |
| --- | --- |
| `S9.BP_PLANS` | 15 波段 × 33 子段：`band / range / unit / cat / segs` |
| `S9.BP_WINDOWS` | 7 条窗口：`band / mode / window / note` |
| `S9.BP_AVOIDS` | 5 条避让：`band / range / note` |
| `S9.BP_GROUPS` | 4 组：`no / title / note / bands` |
| `S9.BP_COUNT` | 15 / 33 / 7 / 5 |
| `S9.bpNums` / `bpPct` / `bpSegPct` | 范围解析与百分比 |
| `S9.bpBar` / `bpRack` / `bpRail` | 构成轨 / 架 / 窗口避让轨 |
| `S9.bpWindowRow` / `bpAvoidRow` / `bpBandRow` | 三种行渲染 |

### 10.3 相关文档

- 设计规范：[`s9-console-design-spec.md`](s9-console-design-spec.md)
- 结构与组件：[`s9-console-design-structure.md`](s9-console-design-structure.md)
- 页面覆盖：[`s9-console-page-coverage.md`](s9-console-page-coverage.md)
- 数据就绪：[`s9-console-data-readiness.md`](s9-console-data-readiness.md)
- 相邻页方案：[`s9-bands-page-redesign.md`](s9-bands-page-redesign.md)、[`s9-frequencies-page-redesign.md`](s9-frequencies-page-redesign.md)
- 真实页面：`crates/app/src/pages/bandplan/`、`crates/core/src/bandplan.rs`
- 设计板：`docs/design/modern/s9/src/pages/pg_bandplan.js`、`docs/design/modern/s9/style/page-specific.css`

---

## 11. 产品落地记录（2026-12-24）

现代风 `/bandplan` 已按本方案落成 S9「波段规划台」（SEGMENT REGISTER），像素风保留旧版「页头 + 模式窗口表 + 避让表 + 15 张波段卡」。

- **文件与划分**：`crates/app/src/pages/bandplan/mod.rs` 按皮肤派发（设标题 `shell.band-plan`，仅现代风分支挂 `data::use_knowledge_i18n()`）；旧 `band_plan_page.rs` 改名 `pixel.rs`（`PixelBandPlanPage`），保留 `mode_windows_table.rs` / `avoid_ranges_table.rs` / `band_plan_card.rs`。现代风拆为 `crates/app/src/pages/bandplan/modern/`：`page.rs`（页头 / 读数 / 01 窗口同步挂载，02 避让与 03 正册 + 溯源各包 `Deferred`，占位 `30rem` / `140rem`）、`head.rs`、`band_rack.rs`、`readouts.rs`、`readout.rs`、`windows_panel.rs`、`window_row.rs`、`band_rail.rs`、`avoids_panel.rs`、`avoid_row.rs`、`register_panel.rs`、`band_group.rs`、`band_row.rs`、`mod.rs`（共享计数 / 文案与单测）。
- **复用现有组件 / 工具**：`ModernInstrumentHead`（眉标 / 30px 标题 / 等宽后缀 + `InstrumentCounts::Groups` 四组派生计数 / 副标题 / 范围说明 / 360px 波段架）、`ModernPanel`（`H2`、`flush=true`、`title_id` + `aria_labelledby` + `id`）、`ModernPanelFoot`、`ModernProvenance`、`kit_modern::left_style`、`Deferred`、`TextValue`、`i18n::{t, tf, tp, pair}`、`data::kt_tracked` + `data::use_knowledge_i18n()`、`util::set_title`、`kit::is_modern_at_mount()`。**未新增跨页通用组件**；页内小组件即上述 `modern/` 各文件（`BandRail` 由窗口与避让共用）。
- **数据口径与 core 派生**：两套皮肤共用 `ham_web_core::bandplan::{BAND_PLANS, MODE_WINDOWS, AVOID_RANGES}`，15 / 33 / 7 / 5 原文不变。`parse_range` 只认完整区间，统一换算为 MHz；`parse_span` 保留原单位，单独识别题库窗口的「（除去 …）」附注。`segment_width_pct` / `rail_span` / `guard_span` 计算轨道位置；`BandCategory` / `ModeClass` / `PlanFlags` / `BAND_GROUPS` 只用于展示。题库与正册的差异见 §2.4。
- **i18n**：首次落地 36 条三语 `knowledge.bp-*` 词条，§14 新增 `knowledge.bp-group-low-note`，共 37 条（复用 `radio.band`、`knowledge.iaru-region-3-band`、`knowledge.au-band-count`、`diy.band-vhf-uhf`、`radio.watch-mode-data`、`common.pair`、`common.provenance-*`）；`data/knowledge-i18n/{en,es}/bandplan.json` 既有 47 条译文覆盖 33 条子段正文、7 条窗口 / 说明与 5 条避让原因，未新增知识库译文键。已执行 `cargo make i18n-pack`。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/74-bandplan.css`（64 个 `md-bp-*` 类），同步[类名索引](../../ui/modern-classes.md)（4479 个类 / 239 组）与[现代风规范](../../ui/modern.md)（仪器页计数 36、`.md-bp-*` 行）。`09-page-head.css` 的网格页头 / 后缀 / 计数 / 范围说明与 `12-instrument.css` 的面板标题 / 口径 / 脚注名单加入 `.md-bp-page` 等；圆角只用 `--md-r-*` 派生（小圆角用 `calc(var(--md-r-xs) - 2px/3px)`）。模式三色走 `--md-blue` / `--md-green` / `--md-accent`，避让红走 `--md-danger`（文字 `--md-danger-ink`）。
- **设计期说明清理**：页头去掉 `静态 · 编译期` / `IARU R3` / `原文照录` / `kHz · MHz` 标签；范围说明去掉「逐字来自 core」与页尾外壳说明；01 / 02 / 03 面板脚注去掉来源、逐字照录、机读模式与 `kt_tracked` 说明；03 面板去掉「组内保持 core 表顺序」；保留读图提示（「条形按子段频率跨度等比；只表示构成，不是频率轴」「窄段不在轨内加标签」「15m 保护带红色缺口」）与 01 / 02 的领域说明。设计板专用的状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考 / 页尾位置面板不进产品页；页尾「自测 3 题」与「相关主题」仍由路由外壳追加。
- **产品映射与取舍**：
  - **断点归一化**：设计板 1100px 档并入 1024px，使用 1024 / 900 / 720 / 480；等于阈值保留较宽档。`<1024` 页头纵排、波段架落页头下方整宽并两列；`<900` 读数 2×2；`<720` 波段架单列、窗口左标移到顶部、避让两行、波段头与子段行改两行；`<480` 波段名 17px、窗口范围 13px、读数数字 20px。标题按共享规则 30 / 26 / 24px（设计板 30 / 26 / 22）。
  - **轨道刻度与窄段**：窗口 / 避让轨两端刻度是波段上下限（`format_bound` 去末尾 0）；2m 144–144.035 按真实宽度 0.87% 画（不缩到最小档）；15m 保护带按 0.40% 最小宽显示；极窄子段最小 2px 由 CSS 兜底。波段架整块 `aria-hidden`，轨道 `role="img"` + 完整三语 `aria-label`，子段清单 `role="list"` / `listitem`，色条与构成轨 `aria-hidden`。
  - **大纲与标题**：`h1` → 3 个面板 `h2` → 4 个分组 `h3` → 15 个波段 `h4` 不跳级；各面板以标题 `id` 作 `aria-labelledby`，分组 `section` 以组标题 `aria-labelledby`；波段块为 `<article>`，保留可访问名便于定位。现有 `e2e/tests/band_plans.spec.ts` 默认像素风，继续覆盖旧版卡片；新增 `e2e/tests/band_plan_modern.spec.ts` 覆盖现代风。
  - **溯源行对齐**：`.md-bp-page .md-provenance` 覆写 `padding-inline: 0; align-items: center`，与版心左右边缘及面板左缘对齐。
  - **块间距与脚注窄屏内距**：读数带不单独设上下外边距（设计板 `.s9-bp-readouts` 为 16 / 18px），沿用共享 `.md-bp-page` 的 `gap: var(--md-space-3-5)`（14px）；面板脚注 `<480` 内距 13px 与全站共享规则一致（设计板全档 14px）。属全站统一取舍（见[现代风规范](../../ui/modern.md) §3）。
- **验证**：初次落地通过 `cargo make ci`，开发构建 Chromium 验证了结构、三语布局、深浅色 axe、像素风冒烟及首帧分批挂载。审核修复后的回归范围见 §12.3；占位高度、发布体积与预算调整见[性能记录](../../engineering/performance.md) §2、§5。

## 12. 审核与修复追踪（2026-12-24）

`refactory-review` 覆盖现代风波段规划与同批 S9 / Pixel Press 响应式改动。未发现 P1；以下按验收条件勾选，产品测试与设计板验收分开记录。

### 12.1 提交前修复（P2）

- [x] **BP-01 信标保护带**：原读数与正文含义相反。中、英、西三语读数、面板摘要、脚注与轨道读屏名现均明确 15m 排除信标保护带，逐语种断言通过。
- [x] **BP-02 窗口用途**：题库窗口并非从正册扣除所有非话务段所得。两套皮肤共用说明，题库答案、正册与护栏判定不变；差异及例子见 §2.4。
- [x] **BP-03 子段色条**：选择器改读父行 `data-modes`。实测 33 条色条（24 条纯色、9 条斜纹），产品按模式核对颜色，设计板对照波段架和构成轨。
- [x] **SVG-01 验收断点**：1024px 时巴伦、接头纵排，原验收却要求桌面宽度。两板改按实际断点检查分栏与图宽，并验证极化、馈线的完整图与窄屏速览互斥。

### 12.2 重构与版式（P3）

- [x] **BP-04 频率解析**：共享解析器误收错误单位、符号和杂文。`range_parsing_rejects_malformed_bounds_and_units` 验证严格解析与展示附注的区别。
- [x] **BP-05 空模式**：三位全假单列 `Unspecified`（`none`），不再归为全模式；`mode_classes_cover_every_segment_modes_combination` 覆盖八种组合，并检查现有子段均已指定模式。
- [x] **BP-06 图例**：窄屏三项由左侧聚集改为三等分，说明另起一行。实测波段架与页头同宽、图例列宽相等、说明占整行。
- [x] **BP-07 字体**：正册波段名复用 `md-mono`，与范围读数字体一致；已校验 19px / 17px 断点字号。
- [x] **SVG-02 重绘连续性**：巴伦磁芯从原稿位置平移，接头保持防水端面右边距。实测同一节点跨 320↔321px、340↔341px，接点连续、部件不变形。
- [x] **SVG-03 NVIS 覆盖盘**：改为按页头高度上限重绘，圆环、刻度与箭头同步平移。已验证窄宽切换时四根刻度贴合圆周、箭头不变形。

### 12.3 复验

- **源码与词典**：`cargo test -p ham-web-core -p ham-web-app bandplan` 通过（core 16 项、app 3 项）。`exam_window_starts_do_not_override_phone_segments` 对照全部题库窗口与正册；`i18n-pack`、`check-i18n` 通过，三语各 8,222 条。
- **发布门禁**：`cargo make ci` 通过。只更新 `perf-budget.json` 实测基线，预算上限不变；再跑 `cargo make size-check`，68 项均通过，余量见[性能记录](../../engineering/performance.md) §5.1。
- **发布版 Chromium**：`band_plan_modern.spec.ts` 10/10（含三语 × 12 档宽度、5 组 axe 和像素风冒烟）；`band_plans`、`responsiveness` 波段规划、`knowledge_i18n` 已翻译模块、`log_health` 话务越段各 1/1。`mobile_overflow`、`i18n_layout` 限 `/bandplan`，现代风和像素风各 6/6。同批 `aurora`、`bands`、`ft8`、`modes`、`muf` 现代风三语「各档版式」15/15。未跑全站 Playwright 或跨内核回归。
- **设计板**：`cargo make press-build` / `press-check` 通过；`parity.mjs` 覆盖波段规划、巴伦、接头、NVIS、极化、馈线，6 页 × 2 组主题通过。`design_board_a11y.spec.ts -g "S9 与 PIXEL 设计板"` 2/2 通过；实测另发现 Pixel Press 通用去渐变规则会清除 9 条混合轨斜纹，已排除 `.s9-bp-seg`，加入三处着色一致性断言。
- **SVG**：`node docs/design/pixel/press/tools/responsive-svg.mjs` 通过，两板覆盖 360 / 390 / 480 / 640 / 768 / 1023 / 1024px，四张天线与设备图加测 720 / 721 / 1025px，几何验收见[设计规范](s9-console-design-spec.md) §3.8。

## 13. 全面复审结果与修复追踪（2026-12-24 第二轮）

基于复审时工作区 94 个未提交文件（`git diff HEAD`：+4,183 / −283，聚焦 `/bandplan` 及同批共享 CSS / 文档）做第二轮独立复审：逐项对照原型源码 `pg_bandplan.js` 与 `page-specific.css` 的 `.s9-bp-*` 段（33013–33969）、`docs/ui/modern.md`、`docs/ui/modern-classes.md`、`s9-product-copy-cleanup.md`、`docs/engineering/testing.md`。**未发现 P1 / P2**（无未登记原型偏离、无设计期说明文字泄漏、无逻辑 / 安全缺陷），P3 共 6 项，全部处理。

**进度：复审发现 6/6 已修复（BP-08–BP-13）。** 本轮只改 core 轨道单位防御、分组索引兜底、e2e 断言、文档与性能基线，未动版式与交互。

### 13.1 复审待办（P3）

- [x] **BP-08 · P3（原型·未登记偏离）** 设计板 `.s9-bp-readouts` 上下外边距 16 / 18px，产品沿用共享 `.md-bp-page` 的 `gap: var(--md-space-3-5)`（14px）；面板脚注 `<480` 内距 13px（设计板全档 14px）。已按全站共享规则保留，并在 §11「产品映射与取舍」登记（块间距与脚注窄屏内距）。
- [x] **BP-09 · P3（逻辑·panic 路径）** `band_group.rs` 原对 `BAND_GROUPS[index]` / `GROUP_META[index]` 直接索引。两处改 `.get()` 兜底（越界不渲染）；`modern/mod.rs` 增加 `const _: () = assert!(GROUP_META.len() == BAND_GROUPS.len());`，core 扩组而标题没跟上时在编译期拦下，与 core `group_segment_count` 的 `.get()` 口径一致。
- [x] **BP-10 · P3（测试·覆盖）** 02 / 03 面板说明（`knowledge.bp-avoids-intro` / `knowledge.bp-register-intro`）此前无逐字断言。`band_plan_modern.spec.ts` 的 `COPY` 增补三语 `avoidsIntro` / `registerIntro`，中文主测试与三语循环均在 `revealAll` 后补 `toHaveText`。
- [x] **BP-11 · P3（文档·数字）** 截至第二轮，core 相对 `HEAD` 新增 7 条单测（上轮 6 条，BP-12 追加 1 条跨单位回归）。本轮之后的数量见 §14。
- [x] **BP-12 · P3（逻辑·防御）** core `guard_span` 丢弃附注的单位因子，`rail_span` / `segment_width_pct` 也不校验两侧单位（只靠「同一波段同单位」约定）。三处统一经 `span_parts` / `range_parts` 取单位因子并拒绝跨单位（`rail_span` / `guard_span` 返回 `None`、`segment_width_pct` 返回 `0.0`；无单位按 MHz，kHz 必须两侧都带）；注释写明口径，新增单测 `cross_unit_ranges_never_draw_tracks`（MHz / kHz 波段、带单位保护带附注）。`parse_span` 原单位语义与既有测试不变。
- [x] **BP-13 · P3（测试·健壮性）** `band_plan_modern.spec.ts` 宽度循环里的 `if (test.info().errors.length) break;` 移除，单档失败后仍继续校验其余宽度。

### 13.2 复审核对通过项

- **原型 1:1 与已登记取舍**：`74-bandplan.css` 与设计板 `.s9-bp-*` 逐段核对（360px 波段架、4 项读数、01 7 条窗口轨与 15m 保护带缺口、02 5 条避让红轨、03 4 组 15 波段 33 子段正册与构成轨、溯源）；断点归一化 1024 / 900 / 720 / 480、标题 30 / 26 / 24px、页头 4 个签名徽标删除、02 / 03 设计期脚注删除均在 §11 / §12 与 `s9-product-copy-cleanup.md` 登记。文字色按 `docs/ui/modern.md` 用 `-ink`（`--md-danger-ink` / `--md-blue-ink` / `--md-gold-ink`），圆角、断点、状态色均有 token。
- **设计期说明文字**：三语 36 条 `knowledge.bp-*` 词条脚本扫描无「照录 / 派生 / core / 契约 / 路由外壳 / 页尾 / verbatim / derived」等设计期措辞；生产代码无硬编码中文；36 条新词条全部有引用，无废弃残留；保留读图提示（波段架读图注、15m 保护带脚注）与两套皮肤共用的题库 / 正册口径说明（`windows_intro_text`，函数项经 Leptos `ReactiveFunction` 响应式求值，切语言可更新）。
- **逻辑与安全**：计数 / 轨道几何 / 分组全部由 core `BAND_PLANS / MODE_WINDOWS / AVOID_RANGES` 派生；`parse_span` 拒绝 9 类畸形输入；`segment_width_pct`、`rail_span`、`guard_span` 有单测与 e2e 断言（40m 15% / 85%、15m guard 33.22% / 0.40%、2m 0.87%）；`exam_window_starts_do_not_override_phone_segments` 钉住 40m / 20m / 15m 三处与页面说明一致；`ModeClass` 八种组合与 `BAND_GROUPS` 顺序均有单测。无用户输入 / URL / 存储 / `inner_html`，样式字符串由 f64 格式化，无注入面。
- **无障碍、性能与预算**：`h1`→`h2`×3→`h3`×4→`h4`×15 不跳级；面板 / 分组 `aria-labelledby`；轨道 `role="img"` + 三语 `aria-label`；子段 `role="list"` / `listitem`；波段架与色条 `aria-hidden`；首帧挂页头 / 读数 / 01，02 与 03 + 溯源分别 `Deferred`（30rem / 140rem，占位低于实测下限）；`perf-budget.json` 与性能记录同步。
- **复用与规范**：`ModernInstrumentHead`、`ModernPanel(Foot)`、`ModernProvenance`、`Deferred`、`TextValue`、`left_style`；一文件一组件；纯逻辑在 core 带单测；三语经 `t` / `tf` / `tp` / `kt_tracked`；现代风与像素风类名隔离。像素风旧版保留，`mode_windows_table` 两套皮肤共用同一段用途说明。

### 13.3 复审验证（实际跑过的）

- 静态：`cargo fmt --all --check`；`cargo make check-ui`（22 规则 + 2 封闭清单）；`cargo make check-structure`（74 分片 / 4,479 个 `md-*` 类 / 断点 / 一文件一组件 / 知识库词典）；`cargo make i18n-check`（三语各 8,222 条一致、无重复、无硬编码中文）；`cargo make e2e-check`（495 条 journey 唯一命中）。
- Rust：`cargo clippy -p ham-web-core -- -D warnings`；`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`；`cargo test -p ham-web-core bandplan`（17 passed）；`cargo test -p ham-web-app bandplan`（3 passed）。
- 浏览器（3000 端口 dev 构建）：`band_plan_modern.spec.ts` + `band_plans.spec.ts` **11/11**（三语 × 12 档宽度、5 组深浅色 axe、像素风冒烟、旧版）；`responsiveness.spec.ts -g "现代风波段规划"` 1/1。环境说明：dev 3000 不产出 `postbuild` 知识库词典（`testing.md` 已知失败 ①）；把 `dist/data/knowledge-i18n/{en,es}.json` 拷入 `target/dev-dist/data/knowledge-i18n/` 后 en / es 全绿（未改代码）。
- 发布构建与预算：`cargo make build-web` + `cargo make size-check` 通过（68 项在预算内）；实测主包 wasm raw 12,723,555 B / br 3,179,392 B（预算 3,185,000 B，余 5,608 B ≈ 0.18%），样式表 br 135,436 B（预算 137,000 B，余 1,564 B），JS 胶水 16,713 B，`sw.js` br 5,270 B；已同步 `perf-budget.json` 的 wasm / `sw.js` 两项基线与[性能记录](../../engineering/performance.md) §5.1 / §5.2，预算上限不变。
- 全量门禁：`cargo make ci` **通过**（fmt-check、clippy、全量测试、i18n-pack / i18n-check / knowledge-i18n-check、explanations-check、e2e-check、check-ui、check-structure、readme-check、pixel-check、press-check、data-sync-check、data-staleness、build-web、size-check；68 项资源在预算内，较基线 +0.0 KiB）。未运行全量 e2e 与跨内核回归。

## 14. 提交前审核与修复清单（2026-12-24）

**进度：审核问题 12/12、重构建议 3/3 已完成，无遗留阻塞项。** 本轮基线为 `3f3454ada4` 上的 125 个暂存文件。审核发现 10 项 P2、2 项 P3；未发现 P0 / P1。下列编号与审核报告顺序一致。勾选表示已修复并核验；证据等级见[代码质量规范](../../engineering/code-quality.md) §1。

### 14.1 问题与验收条件

- [x] **01 · P2 · 分类**（E3）：`bandplan.rs` 原把 1.8 MHz 归为 HF。产品与两板的 160m 徽标已与 `/bands` 对齐为 `MF · MHz`；保留阅读顺序，分组标题不再暗示 160m 属于 HF。
- [x] **02 · P2 · 保护带**（E3）：原 `guard_span` 跳过主窗口。主窗口非法、跨单位或越出波段、保护带越出窗口时均不画缺口；合法 15m 缺口仍在 33.22%。
- [x] **03 · P2 · 文章名称**（E3）：`band_row.rs` 及两板用 `aria-labelledby` 关联标题。按 `article` 角色与精确波段名能逐一定位 15 个波段。
- [x] **04 · P2 · 馈线箭头**（E3）：`responsive-svg.js` 展宽后原把 7×8 箭头拉到 23.01×8。改为随红段右端平移；两板均保持 7×8，箭尖距右端 4。
- [x] **05 · P2 · 远征航线**（E3）：D1 飞机原在 1023px 被压到 6.22×14；现在只延伸航线，页头 / 正文飞机分别保持 13.6×9.6 / 16.2×12.6。
- [x] **06 · P2 · 页头整宽**（E3）：1023px 时 China Ham 侧栏原为 320px，Cabrillo 样例行仅约 407px。前者在 `<1024`、后者在 `≤1024` 铺满页头；两板实测，转发器表仍用原 1000px 断点。
- [x] **07 · P2 · 计数对比度**（E3）：`74-bandplan.css` 分隔点改用 `--md-fg-muted`；实测浅 / 深色从 1.44 / 2.11 提升至 4.99 / 6.54，均高于 4.5:1。
- [x] **08 · P2 · 国际化**（E3）：`GROUP_META` 的低频小标不再硬编码英文。发布版三语分别核对「长波与中波」「Long and medium waves」「Onda larga y media」。
- [x] **09 · P2 · MUF 测试**（E3）：`muf_modern.spec.ts` 不再对隐藏图例的 `repeat()` 以空格计列，改量可见的完整图例或简版三段尺的三个子项宽度与起点。390 / 719 / 720 / 1023px 变异验证：原样均通过，改两列或四列均检出。
- [x] **10 · P2 · SVG 测试**（E2）：`responsive-svg.mjs` 先确认两枚车轮、四枚架设圆标，再检查半径、变换后的直径和位置，避免空集合误通过。
- [x] **11 · P3 · 样式规范**（E2）：`74-bandplan.css` 去掉 `--bp-*` 别名，直接使用现代风色值、间距和掺色 token，保留图形几何尺寸；中文小标实测 12px。
- [x] **12 · P3 · 文档**（E1 / E2）：更正 BP-11 和本轮新增测试数；[设计规范](s9-console-design-spec.md) §3.8 / §9 已同步 1024px 例外与 NVIS 移出后的 25 项页内扩展图。

### 14.2 重构建议

- [x] **R1**：`FrequencyRange` 携带单位，轨道与保护带共用 `contains` 校验。
- [x] **R2**：接地网绘图与图钉共用 `gndAnchors` 几何锚点。
- [x] **R3**：删除 `windows_foot_text` 转发，脚注在视图内响应式取词。

### 14.3 本轮复验

- **核心**：补测试后先复现 160m 徽标与频谱表不一致、跨单位主窗口仍显示缺口；修复后 `cargo test -p ham-web-core --lib bandplan` 19/19。相对基线提交，`crates/core/src/bandplan.rs` 新增 9 个 `#[test]`（本轮追加频谱表对照、保护带逐层包含两项）。
- **设计板生成物**：`press.mjs build` / `check` 通过。`parity.mjs` 核对波段规划、China Ham、Cabrillo、馈线、远征、接地、架设和车载 8 页 × `night:classic` / `day:forest`，拆分前后计算样式一致。
- **两板浏览器回归**：`design_board_a11y.spec.ts -g "S9 与 PIXEL 设计板"` 3/3，含 15 个波段可访问名、160m 徽标、China Ham 和 Cabrillo 的临界宽度、手机预览及卡片实宽。
- **SVG**：`node docs/design/pixel/press/tools/responsive-svg.mjs` 通过。两板 360 / 390 / 480 / 640 / 768 / 1023 / 1024px 覆盖 26 个页头页面和 37 个页内样例页面，四张天线与设备图加测 720 / 721 / 1025px。
- **开发版**：`ham-web-app` 波段规划单测 3/3；Chromium 中文布局、两套皮肤、主题色、axe、首帧和 MUF 共 12/12。初测时 Trunk 还在提供旧样式，小标仅 10px；新构建就绪后按原断言复验通过。
- **发布门禁**：`cargo make ci` 通过，含 core 2,356 项、app 259 项单测、三语各 8,223 条、结构与 UI 守卫、发布构建及体积检查。更新实测基线后 `cargo make size-check` 再次通过，68 项均在预算内，未提高上限；余量见[性能记录](../../engineering/performance.md) §5.1。
- **发布版 Chromium**：专项回归 31/31（波段规划、频谱划分、极光、FT8、数字模式、MUF 三语版式，另含两套皮肤、axe、分隔点颜色、首帧、知识库译文和日志体检）。`mobile_overflow` 与 `i18n_layout` 限 `/bandplan`、`/muf`，现代风和像素风各 6/6。未跑全站 Playwright 或跨内核测试。
