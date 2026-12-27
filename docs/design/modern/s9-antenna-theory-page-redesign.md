# S9 · 天线理论页重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品落地**。描述 `/antenna-theory`（标题「天线理论」）在 S9 CONSOLE 视觉语言下的重新设计；
> 方案已落成页面级板 `pg_antenna_theory`（`docs/design/modern/s9/src/pages/pg_antenna_theory.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-ath-*` 段），
> 现代风产品页已按 §11 落地（`crates/app/src/pages/antenna_theory/modern/`）；像素风保留旧版页头 + 4 段公式卡（`pixel.rs`）。
> **功能基线**：`crates/app/src/pages/antenna_theory.rs` 的**现行全部功能**——页头标题「天线理论」/ 副标题
> 「近远场边界 · Q 与带宽 · 噪声温度与 G/T · 互耦」；4 个 `(节标题, 公式列表)` 小节，共 **11 条**公式，
> 每条含名称 / Unicode 表达式 / TeX 源 / 一句话说明（`crates/core/src/antenna_theory.rs::THEORY_SECTIONS`）；
> KaTeX 按需注入（页面首次出现 `[data-tex]` 时加载，失败回退 Unicode）；路由外壳追加的「相关主题」4 条
> （天线型式 / 馈线 / 天线建模 / 测量实验室），**本路由不在 `topic_quiz::TOPIC_TOPS`，没有自测块**。逐项对照见 §1.1 与 §4.0。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-ath-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/antenna-theory` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`（设计板签名 `read`、数据契约 `OVR-/antenna-theory`）。
> 该页产品 `PageSignature` 是 `Read`（`interaction.rs` 的 `/antenna-theory` 在 `Self::Read` 分支），与注册表族
> `antennas` 的默认签名一致，因此**不需要** `PG_SIG_OVERRIDES`。
> `S9.pages` 仍为 **198** 张：页面级 +1、骨架 −1（收尾后 186 / 0 / 12）；
> 落板方式见 §7.3，验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「四张等权卡片 + 十一张同形公式卡」改成一座**天线理论台（ANTENNA THEORY BENCH）**：

1. **页头先回答这页在量什么**。左侧是身份（标题 / 英文 / 「4 小节 · 11 公式 · 2 个实例」/ 副标题 / scope /
   三枚 tag / 四步读法），右侧是一台 340px 宽的**理论台**：四行分别给出本页四个量的符号关系——
   `01 在哪测 r = 2D²/λ`、`02 有多宽 BW ≈ f₀/Q`、`03 多弱能收 G/T`、`04 隔多远 d ≥ λ/2`，
   每行带一枚只表达关系的微字形。
2. **四节从「卡片堆」变成「仪器 + 公式行」**。01 距离轴（两条边界）、02 谐振双峰（同一个 f₀）、
   03 噪声温度条（T天线 + T接收机）、04 单元间距（两根天线 + d）；仪器只画原文里已有的关系。
3. **11 条公式统一成可扫读的工程条目**：`F1–F11` 编号、名称与 `FORMULA / EXAMPLE` 徽标、17px 等宽表达式、
   10.5px TeX 源、13px 原文说明、右对齐读法键。两条实例（F3 2m/20m 八木、F6 磁环小环）单独底色 + 两栏对照。
4. **KaTeX 能力变成可见事实**：11 / 11 条带 `data-tex`，页头挂 `KATEX · 按需` tag，TeX 源以 10.5px 等宽小字
   与 Unicode 表达式并置——渲染成功或回退都能读。
5. **页尾如实标出外壳行为**：01 相关主题 4 条（有）；02 自测 0 题（本路由不在 `TOPIC_TOPS`，块不出现）。
   不把「没有的东西」画成假按钮。
6. **能力一条不多**。仍是 4 节 × 11 条公式 + 2 个实例 + 11 条 TeX 源；不新增搜索、筛选、排序、收藏、已读、
   计算器、详情抽屉、复制、分享、导出、打印、外部链接、实时读数或第二个题库。页面不读存档、不写 URL、不发请求。
7. **数字有出处**。`4 节 / 11 条 / 2 实例 / 12 条站内搜索 / 4 条相关主题 / 33 组译文键` 全部由
   `THEORY_SECTIONS`、`core::search`、`core::related::RELATED`、`data/knowledge-i18n` 的真实长度与条目派生；
   四台仪器、读法键、四步读法是**示意 / 合成**，按 core 同款原句生成，不是业务读数。

一句话：**从「四张一样的卡」变成「先在理论台上看见四个量的关系，再逐节读公式与原文」——
原文仍是唯一事实，仪器、读法键与四步读法都只是呈现派生。**

> **实测口径**（详见 §1.2、§3.3 与 §8）：
> - 旧页面（3000 端口产品页）现代风 1440×1000：文档 **1,433px**；页头 **88px**；
>   四节 **270 / 234 / 231 / 149px**（1,136px 宽）；相关主题 **101px**；横向溢出 **0**。
> - 旧页面现代风 390×844：文档 **2,032px**；页头 **92px**；四节 **390 / 356 / 370 / 269px**（342px 宽）；
>   相关主题 **139px**；横向溢出 **0**。
> - 旧页面默认像素风 1440 / 390：文档 **1,536 / 2,196px**；页头 **94 / 70px**；
>   四节 **311 / 275 / 273 / 172** 与 **449 / 433 / 429 / 310px**；相关主题 **113 / 113px**；横向溢出 **0**。
> - 新设计板 `pg_antenna_theory` 1440：页面板 **1,114 × 4,043px**（内容块 1,064px）；页头 **291px**；
>   01 **573px**；02 **573px**；03 **463px**；04 **362px**；页尾位置 **280px**；
>   板专用三块 **303 / 791 / 246px**；横向溢出 **0**。
> - 1280：页面 **954 × 4,302px**；页头 **291px**；01–04 **632 / 573 / 506 / 372px**。
> - 1024：页面 **698 × 5,983px**；页头 **497px**；01–04 **874 / 855 / 766 / 654px**（仪器整宽、公式行在下）。
> - 900 / 721：页面 **586 × 6,325 / 643 × 6,056px**；页头 **497px**；01–04 **959 / 916 / 827 / 654** 与 **896 / 855 / 788 / 654px**。
> - 720 / 640：页面 **642 × 6,169 / 562 × 7,087px**；页头 **500px**；720 起理论台收成 2 × 2 读数。
> - 480 / 390 / 360：页面 **430 × 7,719 / 340 × 8,356 / 310 × 8,793px**；页头 **537 / 608 / 668px**；
>   01 **1,128 / 1,226 / 1,297px**；02 **1,090 / 1,164 / 1,208px**；03 **913 / 1,009 / 1,077px**；04 **751 / 824 / 834px**；三档均 **0 横向溢出**。
> - 手机预览 360 / 390 / 480：屏内页面 **312 / 342 / 432px** 宽；`scrollWidth = clientWidth`，均 **0 横向溢出**。
> - 旧页正文（页头 + 四节，不含段间距）1440 / 390 为 **972 / 1,477px**；新正文（页头 + 01–04）为
>   **2,318 / 4,887px**（含 4 × 14px 段间距），即桌面 **+138%**、移动 **+231%**。含页尾位置（2,612 / 5,464px）后，
>   相对旧页整页 **1,433 / 2,032px** 为 **+82% / +169%**。增长来自四台仪器、公式行的 TeX 源与两栏实例；
>   原文一条未减，也没有把旧页没有的能力画进来。
> - 本次验证：`node --check` 通过（`pg_antenna_theory.js` / `core.js` / `constants.js`）；`S9.pages.length = 198`、
>   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；`/antenna-theory` 精确落板到 `pg_antenna_theory`
>   （签名 `read`、级别 `page`、板头无「· 骨架」）；core 的 **4 节标题 + 11 条名称 / 表达式 / TeX / 说明**在板内**逐字命中**
>   （脚本比对 11 × 4 字段 + 4 标题，缺失 0）；浏览器控制台 **0 error / 0 pageerror**；
>   暗 / 亮 × 1440 的 axe（WCAG 2.1 AA）**0 违规**（各 1 处 color-mix `incomplete`，按规范不计）；
>   中文叶子 **0 个 < 12px**；1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览
>   均 `scrollWidth = clientWidth`。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「天线理论」、副标题「近远场边界 · Q 与带宽 · 噪声温度与 G/T · 互耦」 | `knowledge.antenna-theory`、`knowledge.antenna-theory-subtitle` |
| 页面签名 | `PageSignature::Read`（`crates/core/src/interaction.rs` 的 `/antenna-theory`） | 无页级动作；只读 |
| 四个小节 | 每节一张 `card`：`h2` 节标题（core 原文，走 `kt_tracked`）+ `md:grid-cols-2` 公式网格 | `THEORY_SECTIONS`（4 条 `(title, formulas)`） |
| 公式条目 | 每条：名称（12px 次要）/ 表达式（`formula`，mono 16px，挂 `data-tex`）/ 说明（12px 次要） | 11 条 `TheoryFormula`：`name / expr / tex / desc` |
| KaTeX | `index.html` 首次出现 `[data-tex]` 时按需注入脚本与样式；不可用时保留 Unicode 表达式 | 11 / 11 条带 TeX 源 |
| 页尾自测 | **没有**：`/antenna-theory` 不在 `topic_quiz::TOPIC_TOPS`，`TopicQuiz` 不渲染 | 0 题 |
| 页尾相关 | 路由外壳 `RelatedTopics`：天线型式、馈线、天线建模、测量实验室 | `core::related::RELATED['/antenna-theory']` |
| 站内搜索 | `core::search` 收录页面入口 + 11 条公式名 = **12 条**，落到 `/antenna-theory` | 搜索是外壳能力，本页不画搜索框 |
| 多语言 | 页面挂 `data::use_knowledge_i18n()`；标题 / 副标题走 `t()`；4 节标题与 11 条正文走 `kt_tracked()` | `data/knowledge-i18n/{en,es}/antenna_theory.json`（33 组键） |
| 加载 / 空 / 错误 | 常量恒非空（单测 `all_sections_are_populated_and_well_formed`）；本页无加载 / 错误 / 空态 | 不请求、不落盘 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无存档 |
| 页尾溯源 | **没有**：页面组件不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |

> **基线口径**：本页是「4 节 11 条公式」的静态速查页，**全部功能就是读**。
> 它**没有**搜索、筛选、排序、收藏、已读、掌握度、进度存档、详情页 / 抽屉、复制、分享、导出、打印、外链、
> 计算器、单位换算、方向图或第二个题库；也没有页内锚点。
> `/antenna-theory` 有相关主题（属于外壳），**没有**自测；设计板只标位置与行为。

### 1.2 现状实测

旧页（现代风，`ui:uiStyle = modern`；默认像素风同构）在 1440 / 390 的实测：

| 项 | 现代 1440×1000 | 像素 1440 | 现代 390×844 | 像素 390 |
| --- | --- | --- | --- | --- |
| 文档总高 | **1,433px** | **1,536px** | **2,032px** | **2,196px** |
| 页头（标题 + 副标题） | **88px** | **94px** | **92px** | **70px** |
| 近场 / 远场边界 | **270px** | **311px** | **390px** | **449px** |
| 天线 Q 与带宽 | **234px** | **275px** | **356px** | **433px** |
| 噪声温度与 G/T | **231px** | **273px** | **370px** | **429px** |
| 互耦 | **149px** | **172px** | **269px** | **310px** |
| 相关主题 | **101px** | **113px** | **139px** | **113px** |
| 横向溢出 | **0** | **0** | **0** | **0** |

- 旧页四节在 1440 上是 2 列网格：11 条公式摊成 7 行（三节各 2 行、互耦 1 行），视觉上是一张长表；在 390 上退化成单列 11 条。
- 四节的标题、字号、卡片形态完全相同；读者看不出「距离 / 带宽 / 噪声 / 间距」是四种不同的量。
- 两条实例（2m 八木、磁环小环）与定义公式长得一模一样；「4 m / 40 m」「Q ≈ 100 → 1%」都埋在说明句里。
- KaTeX 渲染后与普通文本无异；TeX 源不可见，读者无法判断渲染是否发生、回退是否生效。
- 页头只有标题与副标题；没有「这页在量什么」的一句话结构，也没有阅读顺序。
- 页尾在其他 read 页常见的「自测 3 题」在这页不存在，但页面本身没有说明——读者会以为被截断了。

### 1.3 问题诊断

| 问题 | 现象 | 设计回应 |
| --- | --- | --- |
| 四个量不可见 | 四节同形卡片，名称都是名词短语 | 页头理论台四行 + 四台仪器，一节一个图 |
| 公式同形、无层级 | 11 条都是「名 / 式 / 说明」三行 | `F1–F11` 编号；表达式 17px；实例独立底色 + 两栏对照 |
| 实例被埋 | 4 m / 40 m、几十 kHz 只在说明里 | 实例行（`EXAMPLE`）+ `2m / 20m`、`7 MHz / 小环` 两组对照 |
| TeX 能力隐形 | 渲染成功看不出来，回退也看不出来 | 表达式下加 10.5px TeX 源，页头 `KATEX · 按需` |
| 页头只有标题 | 没有 scope、计数与阅读顺序 | 计数、scope、三枚 tag、四步读法 |
| 自测缺席没有说明 | 其他 read 页有、这页没有 | 页尾 02 格写「0 题 · 不出现」并给出原因 |
| 窄屏过长 | 390 下 11 条单列，无索引 | 理论台收 2 × 2；每节「仪器在上、公式行在下」；读法键落到正文下方 |

---

## 2. 设计概念：天线理论台

### 2.1 一句话

**把四条公式变成四台仪器**：先在页头的理论台上看见「距离 / 带宽 / 噪声 / 间距」四个量的符号关系，
再逐节读仪器、公式、TeX 源与原文说明——每个量都能在本节里找到一句可背的原文。

### 2.2 三层信息

| 层 | 回答什么 | 版面 | 数据 |
| --- | --- | --- | --- |
| 身份层 | 这页在量哪四个量？ | 页头：标题 / 英文 / 计数 / scope / tag / 四步读法 + 理论台 | 标题、副标题、4 / 11 / 2、四个符号 |
| 关系层 | 四个量各自和什么成正比 / 反比？ | 01–04 每节左仪器 | 原文里的边界、曲线、叠条、间距 |
| 条目层 | 每条公式怎么算、什么时候用？ | 01–04 每节右公式行 | `THEORY_SECTIONS` 11 条逐字 |

### 2.3 为什么是「四台仪器」，而不是再加四张卡

- 本页的四个小节本身就是**四种量**（距离、Q / 带宽、噪声温度、间距），它们各自的「关系」都能用一张极简图说清：
  两条边界、两条曲线、一条叠条、一段间距。这比把 11 条公式再排版一遍更接近「理论」。
- 页面只有 11 条公式；若继续加卡片只会变成 11 张等权卡片。**仪器 + 公式行**把「看见关系」与「读到原文」
  分成两层，读者可以先扫图，再落到具体条目。
- 仪器只画原文里已经出现的关系：F1/F2 的两条边界、F4/F5 的尖锐与反比、F7/F8 的叠加与冷热、F10/F11 的间距；
  不画角度、增益曲线、损耗、阻抗圆或任何数值刻度。图注把这一点写在可见处。

---

## 3. 版式布局

### 3.1 桌面（≥ 1025px）

```
┌ 页头：ANTENNAS / ANTENNA THEORY ─────────────────────────────────────┐
│ 天线理论  ANTENNA THEORY   [STATIC][SIG·READ][KATEX·按需]           │
│ 4 小节 · 11 公式 · 2 个实例        ┌ 理论台 / THEORY BENCH  4 QUANTITIES ┐│
│ 近远场边界 · Q 与带宽 · 噪声…      │ ◫ 01 在哪测      r = 2D²/λ        ││
│ scope：只做静态速查…               │ ◫ 02 有多宽      BW ≈ f₀/Q        ││
│ [READ PATH] 01 在哪测 02 有多宽…   │ ◫ 03 多弱能收    G/T              ││
│                                    │ ◫ 04 隔多远      d ≥ λ/2          ││
└────────────────────────────────────└───────────────────────────────────┘
┌ 01 近场 / 远场边界 / NEAR–FAR ─────── 3 条 · 含实例 · 原文照录 ──────┐
│ 距离轴（两条边界）  │ F1 远场边界（夫琅禾费距离）      r = 2D²/λ        │
│ 近侧 储能场占主导   │ F2 电抗近场边界                  r = λ/2π         │
│ 远侧 方向图 / 增益  │ F3 实例 · 2m 波段八木            D ≈ λ → 4 m      │
└──────────────────────────────────────────────────────────────────────┘
┌ 02 天线 Q 与带宽 / Q & BANDWIDTH ──── 3 条 · 含实例 · 原文照录 ──────┐
│ 谐振峰（同一个 f₀） │ F4 Q 的定义 / F5 带宽与 Q / F6 实例 · 磁环小环  │
└──────────────────────────────────────────────────────────────────────┘
┌ 03 噪声温度与 G/T / NOISE & G/T ───── 3 条 · 公式 · 原文照录 ────────┐
│ 噪声温度条          │ F7 噪声温度 / F8 系统噪声温度 / F9 品质因数 G/T  │
└──────────────────────────────────────────────────────────────────────┘
┌ 04 互耦 / MUTUAL COUPLING ─────────── 2 条 · 公式 · 原文照录 ────────┐
│ 单元间距            │ F10 互耦是什么 / F11 工程惯例                    │
└──────────────────────────────────────────────────────────────────────┘
┌ 页尾 / AFTER · 路由外壳 · 行为不变 ──────────────────────────────────┐
│ 01 相关主题 4 条         │ 02 自测 0 题 · 不出现                      │
└──────────────────────────────────────────────────────────────────────┘
```

- 版心 1,064px（页面板 1,114px）；页头左文右理论台，理论台 340px；
- 每节正文 `300px + 1fr`：左侧仪器、右侧公式行；行内 `26px / 1fr / 168px`；
- 设计板专用块接在页尾之后：版式状态、数据契约、族级参考。

### 3.2 断点与重排

| 视口 | 页面 / 内容 | 页头 | 01–04 | 页尾 |
| --- | --- | --- | --- | --- |
| ≥ 1025 | 1,114 / 1,064（1440 实测） | 左文右 340px 理论台 | 300px 仪器 + 公式行 | 两格 |
| 901–1024 | 698 / 648（1024 实测） | 纵排，理论台整宽（不再限宽 460px） | 单列：仪器在上、公式行在下；读法键仍在右 | 两格 |
| 721–900 | 586–643 / 536–593（900 / 721 实测） | 纵排，理论台整宽 | 单列 | 两格 |
| 641–720 | 642 / 592（720 实测） | 纵排，理论台收 2 × 2 读数 | 单列 | 单列 |
| 481–640 | 562 / 512（640 实测） | 同上 | 单列；读法键落到正文下方；实例两栏改单列 | 单列 |
| ≤ 480 | 430 / 380（480 实测） | 同上 | 单列；标题 22px | 单列 |
| 360 | 310 / 260（360 实测） | 同上 | 单列 | 单列 |
| 手机预览 360 / 390 / 480 | 312 / 342 / 432 | 同窄屏 | 单列 | 单列 |

> 720 / 480 / 390 的页面宽度比 900 大，是因为设计板外壳在不同视口收起了左侧目录或换了画布宽度；
> 页内版式只按内容宽度走，不写 `max-w-*`。手机预览与真实窄屏同一套单列规则，标题字号由外壳统一。

### 3.3 纵向节奏（1440 / 390）

| 块 | 1440 | 390 | 说明 |
| --- | --- | --- | --- |
| 页头 | **291** | **608** | 标题 / 英文 / 计数 / scope / 四步读法 / tag + 理论台；窄屏理论台收 2 × 2 |
| 01 近场 / 远场边界 | **573** | **1,226** | 3 条（含实例）；窄屏仪器 + 三条 |
| 02 天线 Q 与带宽 | **573** | **1,164** | 3 条（含实例） |
| 03 噪声温度与 G/T | **463** | **1,009** | 3 条，无实例 |
| 04 互耦 | **362** | **824** | 2 条，无实例 |
| 页尾位置 | **280** | **563** | 相关主题 4 条 / 自测 0 题 |
| 正文小计（含 5 × 14 间距） | **2,612** | **5,464** | 页头 + 01–04 + 页尾 |
| 版式状态 | **303** | **968** | 板专用 |
| 数据契约 | **791** | **1,246** | 板专用 |
| 族级参考 | **246** | **587** | 板专用 |
| 页面板总高 | **4,043** | **8,356** | 含三块板专用与 30px 页面内边距 |

> 旧页正文（页头 + 四节）为 972 / 1,477px；新正文（页头 + 01–04）为 2,318 / 4,887px，
> 桌面 **+138%**、移动 **+231%**。旧页整页（含相关主题）为 1,433 / 2,032px；新「正文 + 页尾位置」为
> 2,612 / 5,464px，即 **+82% / +169%**。增长来自四台仪器、每条公式的 TeX 源与两栏实例；
> 原文一条未减，板专用三块不计入产品内容。

---

## 4. 各功能模块的呈现方式

### 4.0 逐项对照（旧 → 新）

| 旧模块 | 新呈现 | 数据来源 | 行为变化 |
| --- | --- | --- | --- |
| 页头标题 / 副标题 | 保留原文；增加 kicker、英文、计数、scope、三枚 tag、四步读法与理论台 | `shell.*`、`knowledge.*`、`THEORY_SECTIONS` | 只增加呈现，不改标题 |
| 4 个节标题 | 每节面板头：`01 近场 / 远场边界 / NEAR–FAR` + 条数 / 实例 / 原文照录 | `THEORY_SECTIONS` 的 4 个标题 | 节标题仍是 core 原文，英文小标是设计标注 |
| 11 条公式卡 | `F1–F11` 公式行：编号 / 名称 / 徽标 / 表达式 / TeX 源 / 说明 / 读法键 | `THEORY_SECTIONS` 11 条 | 2 列网格 → 单列行（每节一列） |
| 2 条实例 | 独立底色 + `EXAMPLE` 徽标 + 两栏对照（2m/20m、7 MHz/小环） | F3 / F6 的 `expr` 与 `desc` | 与定义公式分层 |
| KaTeX | 表达式保留 `data-tex`；下方显示 10.5px TeX 源；页头 `KATEX · 按需` | `[data-tex]` + `public/vendor/katex` | 不变（渲染时机仍由外壳决定） |
| （无） | 四台仪器：距离轴 / 谐振峰 / 噪声温度条 / 单元间距 | 由四节原文合成 | **新增读法层**，不是新数据 |
| （无） | 四步读法：在哪测 → 有多宽 → 多弱能收 → 隔多远 | 由四节标题与公式符号合成 | **新增读法层** |
| 页尾相关主题 | 页尾位置 01：4 条 | `related::RELATED` | 位置不变 |
| 页尾自测 | 页尾位置 02：0 题 · 不出现 | `topic_quiz::TOPIC_TOPS` | 如实标注，不画假块 |
| 站内搜索 12 条 | 不进页面视觉；在数据契约里登记 | `core::search` | 不变 |
| 33 条可译原文 | 4 节标题 + 11 条名称 + 7 条含中文的表达式 + 11 条说明，逐字 | `antenna_theory.json`（en / es，33 组键） | 不变 |

### 4.1 页头（身份 + 理论台 + 四步读法）

- **kicker**：`ANTENNAS / ANTENNA THEORY`（11px mono，字距 .08em）。
- **标题**：`天线理论`（30px / 1.15）；英文 `ANTENNA THEORY`（10.5px mono，accent）。
- **计数**：`4 小节 · 11 公式 · 2 个实例`（12px mono）；实例 = F3 / F6 两条 `EXAMPLE`。
- **副标题**：`近远场边界 · Q 与带宽 · 噪声温度与 G/T · 互耦`，逐字保留。
- **scope**：`只做静态速查：四个量各给一条公式与一句原文——在哪测（远场边界 r = 2D²/λ）、有多宽（BW ≈ f₀/Q）、多弱能收（G/T）、隔多远（d ≥ λ/2）。天线型式、匹配与馈线、天线建模、测量实验室分别属于 /antennas、/feedline、/antenna-modeling、/measurement-lab；页尾「相关主题」由路由外壳追加，本页没有自测块。`
- **tags**：`STATIC · 编译期`（默认灰）、`SIG · READ`（蓝）、`KATEX · 按需`（默认灰）。
- **四步读法**：`READ PATH` + `01 在哪测` / `02 有多宽` / `03 多弱能收` / `04 隔多远`，
  一条上分隔线 + 四个无边框 tone 索引项；只把四节的公式符号压成一条顺序带。≤720 改为 2 × 2，`READ PATH` 收起。
- **理论台**：
  - 头行 `理论台 / THEORY BENCH` + `4 QUANTITIES`；
  - 四行：微字形 + `01–04` + 读法名 + 符号关系（`r = 2D²/λ` / `BW ≈ f₀/Q` / `G/T` / `d ≥ λ/2`）；
  - 微字形（40 × 24）只画关系：轴 + 两条边界 / 一条峰线 / 一条温标 / 两根天线 + 间距；
  - 图注：`示意：四种量的关系图，不是计算器或读数；公式与原文在 01–04。`；
  - ≤1024 页头纵排时理论台整宽（不再限宽 460px），四行公式带随卡片铺满；
  - ≤720：四行收起，换成同四项的 `s9-ath-bench-lite` 2 × 2 读数；不把 340px 的行压进 260px。

### 4.2 01 近场 / 远场边界（距离轴 + 3 条）

- **左栏仪器**：
  - 头行 `距离轴 / RANGE` + `2 BOUNDARIES`；
  - SVG 300 × 132：一条水平距离轴、两条虚线边界（`r = λ/2π`、`r = 2D²/λ`）、左端一根天线、近侧橙 / 远侧蓝的 8px 色带；
  - 读数两行：`近侧 · 储能场占主导`、`远侧 · 方向图 / 增益`；
  - 图注：`示意：一条距离轴上的两条边界；轴的间距不代表真实比例，读数以原文为准。`；
  - **不是滑块**：没有可拖控件、没有刻度数字。
- **右栏三条**：

  | # | 名称 | 表达式 | 读法键 |
  | --- | --- | --- | --- |
  | F1 | 远场边界（夫琅禾费距离） | `r = 2D² / λ` | 天线越大、频率越高，远场越远 |
  | F2 | 电抗近场边界 | `r = λ / 2π` | 场地测量要在这条线之外 |
  | F3 | 实例 · 2m 波段八木（EXAMPLE） | `D ≈ λ → r ≈ 2λ ≈ 4 m` | 2m → 4 m · 20m → 40 m |

- **F3 两栏对照**：`2m 波段 · D ≈ λ · 天线约 2 米 → r ≈ 4 m`；`20m 波段 · λ = 20 m · 天线约 20 米 → r ≈ 40 m`（全部取自 F3 的原文）。

### 4.3 02 天线 Q 与带宽（谐振峰 + 3 条）

- **左栏仪器**：
  - 头行 `谐振峰 / RESONANCE` + `SAME f₀`；
  - SVG 300 × 132：同一 `f₀` 上两条响应曲线（橙 = 高 Q、蓝 = 低 Q），峰高相同、宽度不同；f₀ 虚线；基线下两条带宽括号；
  - 读数两行：`Q 越高 · 谐振越尖锐`、`带宽 · 与 Q 成反比`；
  - 图注：`示意：同一个 f₀ 上的两条响应曲线，只表达「Q 越高越尖锐」；不是实测曲线或读数。`
- **右栏三条**：

  | # | 名称 | 表达式 | 读法键 |
  | --- | --- | --- | --- |
  | F4 | Q 的定义 | `Q = 2π · 储能 / 每周损耗` | Q 越高，谐振越尖锐 |
  | F5 | 带宽与 Q | `BW ≈ f₀ / Q` | Q 翻倍则带宽减半 · 短于 λ/10 天然高 Q |
  | F6 | 实例 · 磁环小环（EXAMPLE） | `Q ≈ 100 → BW ≈ 1%` | 带宽只有几十 kHz |
- **F6 两栏对照**：`7 MHz 谐振 · Q ≈ 100 → BW ≈ 1%`；`小环 · 换频段要重调 → 几十 kHz`（取自 F6 原文）。

### 4.4 03 噪声温度与 G/T（温度条 + 3 条）

- **左栏仪器**：
  - 头行 `噪声温度 / NOISE` + `T sys`；
  - SVG 300 × 132：竖直温标（上端 `290 K`、下端 `K`）+ 一条叠条 `T ant`（绿）+ `T rx`（蓝），下方 `T sys` 括号；
  - 读数两行：`天线 · 冷空：几十 K`、`指向 · 地面 / 热源：接近室温`；
  - 图注：`示意：天线温度随指向在「几十 K」与「接近室温」之间移动，接收机噪声叠加在上面；不是读数。`；
  - 叠条的两段宽度只是示意，两段的温差与比例以原文为准。
- **右栏三条**：

  | # | 名称 | 表达式 | 读法键 |
  | --- | --- | --- | --- |
  | F7 | 噪声温度 | `T = 噪声功率 / (k·B)` | 290 K ≈ −174 dBm/Hz |
  | F8 | 系统噪声温度 | `T系统 = T天线 + T接收机` | 冷空几十 K · 地面接近室温 |
  | F9 | 品质因数 G/T | `G/T = G(dBi) − 10·lg(T/K)` | 弱信号看增益与噪声的比 |

### 4.5 04 互耦（单元间距 + 2 条）

- **左栏仪器**：
  - 头行 `单元间距 / SPACING` + `d ≥ λ/2`；
  - SVG 300 × 132：两根偶极（金）+ 两条互耦弧 + `Z12` 标签 + 下方 `d` 尺寸线；
  - 读数两行：`太近 · 输入阻抗漂移 · 方向图畸变`、`起步 · 间距 ≥ λ/2`；
  - 图注：`示意：两根天线与它们的间距；d ≥ λ/2 是起步间距，阵列的单元间距正是有意利用互耦来成形。`
- **右栏两条**：

  | # | 名称 | 表达式 | 读法键 |
  | --- | --- | --- | --- |
  | F10 | 互耦是什么 | `Z₁ = Z₁₁ + Z₁₂ · I₂ / I₁` | 靠太近会互相「看得到」 |
  | F11 | 工程惯例 | `间距 ≥ λ/2 起步` | d ≥ λ/2 |

### 4.6 页尾（相关主题 4 条 / 自测 0 题）

- **01 相关主题**：天线型式、馈线、天线建模、测量实验室；四枚 tag 只标登记顺序，不复制目标页内容。
- **02 自测**：大数字 `0` + `题` + `不出现` 旗标，说明「/antenna-theory 不在 `topic_quiz::TOPIC_TOPS`，
  本页不出现『自测 3 题』块」。这是本页与 `/polarization`、`/feedline` 等 read 页的真实差异，如实标出，不画假按钮。
- 页尾两块由 `main_content.rs` 追加，不属于本页数据契约。

### 4.7 设计板专用块（不是产品内容）

- **版式状态**：桌面 / 平板 / 窄屏 / 页尾四张卡，说明页头、01–04 与页尾的重排。
- **数据契约**：页面元数据、4 节、11 条公式、页头计数、读法键、四台仪器、KaTeX、站内搜索、多语言、空态、
  页尾相关主题、页尾自测、写入边界 13 行；来源 / 判定 / 状态三列。
- **族级参考**：read 族共享骨架、组件规范、差异清单、相邻页面、覆盖路由。
- 这三块是设计板的证据，不是产品页模块；产品落地时不渲染。

---

## 5. 视觉样式说明

### 5.1 颜色

全部取 S9 token，不写死色值：

| 用途 | token | 说明 |
| --- | --- | --- |
| 距离 / 高 Q / 主行动 | `--accent` / `--accent-ink` | 距离轴近侧色带与边界、高 Q 曲线、01 编号与读法键 |
| 带宽 / 低 Q / 核验 | `--blue` | 远侧色带、低 Q 曲线与带宽括号、`SIG · READ`、02 读法键 |
| 噪声 / G/T | `--green` | 温标、`T ant` 段、03 读法键 |
| 互耦 / 间距 | `--gold` / `--gold-ink` | 两根偶极、互耦弧、`d` 尺寸线、04 读法键 |
| 面板 / 卡 | `--surface` / `--surface-2` | 面板、仪器、公式行实例底色 |
| 线 | `--line` / `--line-strong` | 1px 分隔、轴线、卡顶线 |

- 亮色主题由 `html[data-theme='light']` 的 token 覆盖；本页不写任何 `#rgb` / `rgba()` 字面量。
- 状态色只给语义：accent = 距离 / 尖锐；blue = 带宽 / 反比；green = 噪声；gold = 间距。不把 green 当「正确」、
  红当「错误」，因为本页没有判分。

### 5.2 字体与字号

| 层级 | 规格 | 用途 |
| --- | --- | --- |
| 展示 | 30px / 1.15 | 页头标题（≤720 24px、≤480 22px） |
| 表达式 | 17px / 1.4 mono | 11 条公式（≤480 16px） |
| 节名 | 13px / 600 | 公式行名称 |
| 正文 | 13px / 1.65 | 公式说明；实例对照元信息 12px |
| 读数 | 12px mono | 读法键、仪器读数、理论台数值 |
| TeX 源 | 10.5px mono | 只含 ASCII 数学源，属「纯英文 / 数字仪器微标签」 |
| 中文下限 | ≥12px | 所有中文标签 / 说明；不再出现 10–11px 中文 |

- 数字统一 `font-variant-numeric: tabular-nums`（`s9-mono`）。
- 标题字体 `--font-display`；正文 `--font`；公式 / 读数 `--font-mono`。

### 5.3 几何

- 页面板 1,114px；内容 1,064px；面板圆角 `--r4`（10px）；仪器与公式行 `--r2` / `--r3`。
- 页头理论台 340px；01–04 左栏 300px、行内第三列 168px；实例两栏 gap 8px。
- 线宽统一 1px；SVG 线使用 `vector-effect: non-scaling-stroke`，缩放不变成粗线。
- 不叠阴影、不用渐变；tone 底只用 `color-mix` 5–7% 的浅洗。

### 5.4 四台仪器

- **距离轴**（`S9.athRange`）：300 × 132；轴 y=86、x 18–274，右端箭头；两条边界 x=102 / 196（y 38–86）；
  8px 色带近橙远蓝；左端一根天线；`0`、`r = λ/2π`、`r = 2D²/λ` 为 ASCII mono。
- **谐振峰**（`S9.athQ`）：300 × 132；基线 y=104；`f₀` 虚线 x=150；两条曲线**峰高相同**（y=30），
  高 Q 窄、低 Q 宽；基线下两条带宽括号（橙短 / 蓝长）。
- **噪声温度条**（`S9.athNoise`）：300 × 132；温标 x=48（y 22–110，三档刻度，上端 `290 K`）；叠条 x 140–236、y 46–66，
  `T ant` 64px + `T rx` 32px；`T sys` 括号（y 78–84）。两段宽度是示意，不是读数。
- **单元间距**（`S9.athCoupling`）：300 × 132；两根偶极 x=92 / 208（y 34–94）、水平臂 y=64；
  两条互耦弧 + `Z12`；`d` 尺寸线 y=106。
- 四张图全部 `aria-hidden="true"`，由可见图注承担说明；不表达场强、轴比、损耗曲线或覆盖范围。

### 5.5 主题、动效与无障碍

- **主题**：暗色默认；亮色由 token 覆盖；切换只改颜色，不重建 DOM。
- **动效**：本页没有页面级循环动画、没有滚动监听、没有自动播放；只继承路由入场的全局过渡。四台仪器是静态图。
- **无障碍**：
  - 四个 `<section>` 各有 `aria-labelledby` 指向 `sr-only` 的 h3（「近场 / 远场边界：3 条」等）；
  - 仪器读数行 `role="list"` + `role="listitem"`；页头四步读法同样是只读列表，不是控件；
  - 没有控件，因此没有 24px 目标问题；页尾只有位置与 tag，不画假按钮；
  - 中文叶子 0 个 < 12px；axe 暗 / 亮 × 1440 均 0 违规（各 1 处 color-mix `incomplete`，按规范不计）。

---

## 6. 与旧页面的差异点

| 维度 | 旧页 | 新设计板 |
| --- | --- | --- |
| 首屏身份 | 标题 + 副标题 | 标题 + 英文 + 计数 + scope + 三枚 tag + 四步读法 + 理论台 |
| 四个量的关系 | 藏在 11 句说明里 | 四台仪器：边界 / 曲线 / 叠条 / 间距 |
| 4 节 | 4 张同形 card + 2 列网格 | 4 个「仪器 + 公式行」面板，编号 01–04 |
| 11 条公式 | 名称 / 表达式 / 说明三行，同权 | `F1–F11` + 徽标 + 17px 表达式 + TeX 源 + 读法键 |
| 2 条实例 | 与定义公式同形 | 独立底色 + `EXAMPLE` + 两栏对照 |
| KaTeX | 渲染结果不可分辨，TeX 源不可见 | TeX 源小字并置 + `KATEX · 按需` tag |
| 阅读顺序 | 无 | 四步读法：在哪测 → 有多宽 → 多弱能收 → 隔多远 |
| 自测 | 不出现且无说明 | 页尾 02 格写「0 题 · 不出现」并给出原因 |
| 相关主题 | 3 枚 tag 的浅块 | 位置不变（页尾 01 格，4 枚 tag） |
| 页面长度 | 1,433 / 2,032px（现代） | 4,043 / 8,356px（含板专用块）；正文 + 页尾 2,612 / 5,464px |
| 能力 | 4 节 11 条 + 相关主题 | 同左，一条不多；仪器、读法键、四步读法是呈现派生 |

**不变的部分**：

- 标题、副标题、4 节标题、11 条公式的名称 / 表达式 / TeX / 说明逐字不变；
- 路由 `/antenna-theory`、`PageSignature::Read`、相关主题 4 条、站内搜索 12 条、33 组译文键不变；
- KaTeX 的按需注入时机与回退策略不变；
- 不写 URL、不落盘、不发请求；
- 现代风 / 像素风产品页、`crates/core/src/antenna_theory.rs`、i18n 词典在设计板落板阶段均未改（后续产品落地见 §11）。

**新增但不算能力的部分**：

- 理论台、四台仪器、四步读法、读法键、公式编号与 TeX 源小字；
- 这些都是呈现层；`01–04 各节` 本身仍是 core 的 4 个小节，没有新增板块标题或条目。

---

## 7. 数据契约与落板

### 7.1 数据来源（逐项）

| 数据 | 来源 | 形态 |
| --- | --- | --- |
| 页面标题 / 副标题 | `data/i18n/{zh,en,es}/knowledge.json` 的 `knowledge.antenna-theory` / `knowledge.antenna-theory-subtitle` | 界面文案 |
| 4 个小节 | `ham_web_core::antenna_theory::THEORY_SECTIONS`（`NEAR_FAR` / `Q_BANDWIDTH` / `G_T` / `MUTUAL_COUPLING`） | 编译期常量 |
| 11 条公式 | 同上：`TheoryFormula { name, expr, tex, desc }` | 编译期常量 |
| 正文译文 | `data/knowledge-i18n/{en,es}/antenna_theory.json`（33 组键） | 知识库词典 |
| 相关主题 | `core::related::RELATED['/antenna-theory']` | 静态登记 |
| 自测 | 不在 `topic_quiz::TOPIC_TOPS` | 空集 |
| 站内搜索 | `core::search` 的页面入口 + 11 条公式名 | 1 + 11 = 12 条 |
| KaTeX | `index.html` 首次出现 `[data-tex]` 时按需注入；`public/vendor/katex/` | 浏览器能力 |

### 7.2 派生呈现（不新增数据）

- **页头计数**：4 / 11 / 2 = `THEORY_SECTIONS.len()` / 公式总数 / `EXAMPLE` 条数。
- **读法键**：11 条都只摘各自原文里的词与数字（见 §4.2–4.5 表格）。
- **四台仪器**：只画原文关系；宽度、峰高、色带与括号不表示比例或读数。
- **四步读法**：把四个量改写成「在哪测 / 有多宽 / 多弱能收 / 隔多远」，只用于排序，不新增判据。
- **TeX 源**：与 `expr` 同出一条公式，是同一公式的两种写法，不是新数据。
- **英文小标**：`NEAR–FAR` / `Q & BANDWIDTH` / `NOISE & G/T` / `MUTUAL COUPLING` 是设计标注，不是产品译文。

### 7.3 落板方式

1. **页面板**：`docs/design/modern/s9/src/pages/pg_antenna_theory.js` 由 7 行骨架板**原位重建**为完整页面级板；
   板 ID 仍为 `pg_antenna_theory`，不新增 JS 文件，不改 `s9-console-design.html` 的 `<script src>` / `<link>`。
2. **注册表**：`constants.js` 的 `PROMOTED_PAGE_BOARDS` 增 `pg_antenna_theory`；
   `S9.pages` 中 `pg_antenna_theory` 变为 `level: 'page'`、标题「天线理论」、`sig: 'read'`、
   备注「天线系统 / 天线知识 / 页面级 · /antenna-theory」。产品签名与族默认签名都是 `read`，不加 `PG_SIG_OVERRIDES`。
3. **数据契约**：`core.js` 的 `ROUTE_DATA_OVERRIDES` 增 `/antenna-theory`，来源收窄到
   `ham_web_core::antenna_theory::THEORY_SECTIONS` + `data/knowledge-i18n/{en,es}/antenna_theory.json` +
   `related::RELATED`；契约面板显示「编译期静态数据 · 本地可得；页尾只有相关主题，没有自测块」。
4. **样式**：`s9/style/page-specific.css` 末尾追加 `.s9-ath-*` 段（页头 / 理论台 / 四节 / 四台仪器 / 公式行 /
   页尾 / 版式 / 契约 / 族级 / 1024 / 720 / 640 / 480 / 手机预览），不改通用组件与 token。
5. **计数**：`S9.pages` 仍 198；页面级 **95**（28 主路径 + 67 提升）、骨架 **91**、规格 / 组件板 12；
   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`。
6. **文档同步**：`s9-console-page-coverage.md` 的 `/antenna-theory` 行改为 `read` / `OVR-/antenna-theory` / 页面级（原位重画），
   计数 186 / 0；`s9-console-design-spec.md`、`s9-console-design-structure.md`、`s9-console-kit-mapping.md`、
   `s9-console-data-readiness.md`、`docs/README.md` / `README.en.md` 的计数同步；`s9-console-data-todo.md` 追加落板记录。

### 7.4 能力边界（明确不做）

- 不加搜索框、筛选、排序、收藏、已读、掌握度、进度存档；
- 不加详情页 / 抽屉 / 复制 / 分享 / 导出 / 打印 / 页内锚点；
- 不加外部链接、实时数据 / 刷新 / 在线状态；
- 不加计算器、单位换算、方向图、增益曲线、极化损耗或互耦系数计算；
- 不把 `/antennas`、`/feedline`、`/antenna-array`、`/polarization`、`/antenna-modeling` 的内容搬进本页；
- 不改产品页 `crates/app/src/pages/antenna_theory.rs`、`crates/core/src/antenna_theory.rs`、路由注册表、
  题库、i18n 词典或远程同步行为。

---

## 8. 验收清单

### 8.1 功能与数据

- [x] 4 节标题与 11 条公式（名称 / Unicode 表达式 / TeX 源 / 说明）在板内逐字命中 core（脚本比对 48 个字段，缺失 0）；
- [x] 页头计数 4 / 11 / 2 为真实集合长度与 `EXAMPLE` 条数，不是路径哈希；
- [x] 读法键、四台仪器、四步读法均为可见标注的呈现派生，不改写任何读数；
- [x] 页尾只标相关主题 4 条与「自测 0 题 · 不出现」，不复制题目、不画假按钮；
- [x] 没有新增搜索 / 筛选 / 详情 / 输入 / 判分 / 收藏 / 存储 / 请求 / 外链；
- [x] 设计板落板阶段产品页与 `crates/core/src/antenna_theory.rs` 未改（产品落地见 §11）。

### 8.2 版式与无障碍

- [x] 1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 均 0 页面横向溢出；
- [x] 手机预览 360 / 390 / 480 均 `scrollWidth = clientWidth`；
- [x] 中文叶子 0 个 < 12px（1440 / 390 实测）；
- [x] axe（WCAG 2.1 AA）暗 / 亮 × 1440 均 0 违规（各 1 处 color-mix `incomplete`；按规范不计）；
- [x] 四台仪器 / 理论台字形 `aria-hidden`；四个面板有 `aria-labelledby` + `sr-only` h3；
- [x] 无控件，因此无 24×24 目标问题；无循环动画。

### 8.3 源码与设计板

- [x] `node --check` 通过（`pg_antenna_theory.js` / `core.js` / `constants.js`）；
- [x] `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；
- [x] `/antenna-theory` 精确落板到 `pg_antenna_theory`（签名 `read`、级别 `page`、板头无「· 骨架」）；
- [x] 浏览器控制台 0 error / 0 pageerror；
- [x] `S9.routeDataContract('/antenna-theory', 'antennas')` 返回 `OVR-/antenna-theory` 登记的来源 / 可得状态 / 空态。

### 8.4 复核命令

```bash
# 设计板
python3 -m http.server 8765
# 打开 http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_antenna_theory

# 语法 / 注册表 / 契约
node --check docs/design/modern/s9/src/pages/pg_antenna_theory.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
node -e "const {chromium}=require('./e2e/node_modules/playwright');(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await (await b.newContext()).newPage();await p.goto('http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_antenna_theory',{waitUntil:'networkidle'});console.log(await p.evaluate(()=>({pages:S9.pages.length,page:S9.PAGE_LEVEL_COUNT,skel:S9.SKELETON_COUNT,hit:S9.pages.find(x=>x.id==='pg_antenna_theory'),contract:S9.routeDataContract('/antenna-theory','antennas').availability})));await b.close()})()"
```

---

## 9. 风险、取舍与后续

| 风险 / 取舍 | 说明 | 处理 |
| --- | --- | --- |
| 仪器被当成读数 | 距离轴、曲线、温标、间距都容易被读成仪表读数 | 页头图注 + 四张图注 + 数据契约「示意样本」三处声明；SVG 全部 `aria-hidden`，可见图注承担说明 |
| 页面变长 | 正文从 972 / 1,477px 增至 2,318 / 4,887px，窄屏 8,356px | 720 以下理论台收 2 × 2；仪器整宽；读法键落到正文下方；若产品评审要求更短，可只在 ≥720 显示仪器，不损失任何原文 |
| TeX 源太密 | 11 条公式各多一行 10.5px 小字 | 它是纯 ASCII 微标签（中文下限不受影响）；若产品嫌密，可只保留 `data-tex` 不显示源，视觉不变 |
| 自测缺失被当成缺陷 | 其他 read 页有「自测 3 题」 | 页尾 02 格写明「0 题 · 不出现」与原因；不补假题目 |
| 四步读法是合成 | 「在哪测 / 有多宽 / 多弱能收 / 隔多远」不是 core 原词 | 页头图注、面板头与数据契约三处标「派生 / 不是新数据」；每条原文仍在 01–04 |
| 区块英文小标不翻译 | `NEAR–FAR` 等是设计标注 | 本板明确标注；产品落地时若需要，另立 i18n 词条 |
| 设计板不是产品 | `s9-ath-*` 类名、`OVR-/antenna-theory`、四台仪器 SVG 不进入产品 | 产品落地时按 `docs/ui/*` 与 Kit 重写；本文只提供设计口径 |

**后续可选（不在本次范围）**：

- 若产品决定给 `/antenna-theory` 做现代风落地，可把四台仪器做成折叠的「示意」块（默认收起，展开看关系），
  正文仍是 11 条公式；
- 若未来把 `THEORY_SECTIONS` 扩到更多语言，只需补 `data/knowledge-i18n/{en,es}/antenna_theory.json`，
  设计与数据契约不变；
- 若未来增加「近远场计算器 / 带宽估算器」，应作为**新功能**单独评审，不能塞进本页的示意仪器。

---

## 10. 附：设计板类名与文件

| 文件 | 作用 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_antenna_theory.js` | 页面级板：4 节 / 11 条数据快照、四台仪器 SVG、公式行与页尾渲染、版式 / 契约 / 族级 |
| `docs/design/modern/s9/style/page-specific.css` | `.s9-ath-*` 样式段（页头 / 理论台 / 四节 / 仪器 / 公式行 / 页尾 / 版式 / 契约 / 族级 / 断点 / 手机预览） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` + 186 / 0 计数注释 |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES['/antenna-theory']` 静态契约 |
| `docs/design/modern/s9-console-page-coverage.md` | `/antenna-theory` 行改为 `read` / `OVR-/antenna-theory` / 页面级；186 / 0 计数 |
| `docs/design/modern/s9-console-data-todo.md` | 2026-12-13 天线理论页落板记录 |
| `docs/README.md` / `docs/README.en.md` | 设计文档索引 + 计数 |

**类名前缀**：`.s9-ath-page` / `.s9-ath-head` / `.s9-ath-bench` / `.s9-ath-sec` / `.s9-ath-inst` /
`.s9-ath-row` / `.s9-ath-expr` / `.s9-ath-tex` / `.s9-ath-cmp` / `.s9-ath-after` / `.s9-ath-layouts` /
`.s9-ath-contract` / `.s9-ath-family`。所有类名只存在于设计板，不进入产品。

---

<a id="landing"></a>

## 11. 产品落地记录（2026-12-27）

现代风 `/antenna-theory` 已按本方案落成 S9「天线理论台」（THEORY BENCH），像素风保留旧版「页头 + 4 段公式卡」（`pixel.rs`）。维度保持与设计板一致（无搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 计算 / 存储 / 请求），页尾「相关主题 4 条」由路由外壳追加；本路由不在 `topic_quiz::TOPIC_TOPS`，没有自测块、也不画假按钮。审核与验证见 §12，未提交变更审核与修复追踪见 [§12.1](#refactory-review)。

- **文件与划分**：`crates/app/src/pages/antenna_theory/mod.rs` 按皮肤派发（只设标题 `knowledge.antenna-theory`；知识库词典各挂一次：现代风在 `modern/page.rs` 调 `data::use_knowledge_i18n()`，像素风在 `pixel.rs` 调一次）；旧 `antenna_theory.rs` 拆为 `pixel.rs`（`PixelAntennaTheoryPage`，保留原有页头 + 四节公式卡与 `data-tex`）。现代风拆为 `crates/app/src/pages/antenna_theory/modern/` 的 12 个文件（6 个视图文件 + `bench_glyph.rs` / `instrument_svg.rs` / `example_cmp.rs` 三个小组件 + `labels.rs` + `tests.rs` + `mod.rs`）：`page.rs`（页头与 01 同步挂载；02、03、04 各包 `Deferred`，占位 `29rem` / `23rem` / `20rem`）、`head.rs`（`ModernInstrumentHead` + 导语 + 四步读法索引）、`bench.rs`（理论台：头行 / 四行结论 / 窄屏 2 × 2 读数 / 读图注）、`bench_glyph.rs`（40 × 24 四枚微字形）、`section_panel.rs`（四节面板：`ModernPanel` + H2 + 口径 + `.md-ath-body`）、`instrument.rs`（左仪器卡：头行 / 图 / 两条要点 / 读图注）、`instrument_svg.rs`（四台 300 × 132 仪器 SVG）、`formula_row.rs`（复用 `ModernKeyedTip`：F 编号 + 名称 + 类型徽标 + 表达式带 `data-tex` + TeX 源 + 说明 + 实例对照 + 读法键）、`example_cmp.rs`（按 core 稳定键取 F3 / F6 两栏对照）、`labels.rs`（计数、口径、词条键与读法键）、`tests.rs`（文案回归）、`mod.rs`（声明与重导出）。
- **组件 / 工具复用**：`ModernInstrumentHead`、`ModernReadPath`（`ReadPath::FourStepsText`）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id` + `flush=true`）、`ModernKeyedTip`（公式行复用，`boundary` 放类型徽标、`detail` 放表达式与 TeX 源、`after` 放实例对照；为其补可选的 `detail` / `after` 插槽与 `row_id` / `row_kind` 钩子，极化 / WSPR 既有调用 DOM 不变）、`Deferred`、`TextValue`、`i18n::{t, tf, tp}`、`data::{kt_tracked, core_text_tracked, use_knowledge_i18n}`、`util::set_title`、`kit::is_modern_at_mount()`；未新增跨页通用组件。
- **数据口径与 core 派生**（`crates/core/src/antenna_theory.rs`，均有单测）：`THEORY_SECTIONS`（4 节 11 条公式）仍为唯一事实；每条公式带稳定 `key`（`far-field` / `example-2m-yagi` / `example-loop` 等 11 个唯一 slug）与 `TheoryFormulaKind::{Formula, Example}` 枚举（`as_str()` 输出 `formula` / `example`，供 `data-kind` 与样式）；新增 `TheorySectionMeta` / `THEORY_SECTION_META`（`no` 01–04、`key`、`tone`、英文小标 `en`、理论台符号 `bench`、仪器旗标 `flag`）、`theory_formula_count()`（11）、`theory_example_count()`（2，按 `TheoryFormulaKind::Example` 计数）、`theory_formula_kind()`（委托 `kind.as_str()`）、`theory_section_offset()`、`theory_formula_index()`、`theory_formula_id()`（`F1`–`F11`）。单测锁 4 节 meta 顺序与 [`THEORY_SECTIONS`] 一致、11 条扁平编号、稳定键唯一、实例只在 F3 / F6（`example-2m-yagi` / `example-loop`）、越界返回 `None`。
- **i18n**：新增 60 条三语 `knowledge.ath-*` 词条（`ath-count-sections` / `ath-count-examples` 在 en / es 带复数变体）；读法键与实例对照按 core 稳定键命名（`ath-read-<slug>` / `ath-cmp-example-<slug>-{1,2}-{band,meta,val}`）；节标题不再单立词条（由 core 节标题 + `meta.no` / `meta.en` 组合，见 §12.1 ATH-2）；复用 `knowledge.antenna-theory`、`knowledge.antenna-theory-subtitle`、`knowledge.pol-readpath-label`、`knowledge.fl-readpath-aria`、`knowledge.dcm-formula-count`（`{} 公式`，替代重复的 `ath-count-formulas`）、`exam.formula-item-count`、`tools.bandwidth`（带宽）、`log.antenna`（天线，替代重复的 `ath-inst-noise-ant`）；知识库词典仍为原有 33 条正文（未新增原文）。已执行 `cargo make i18n-pack`（en / es 各 9,245 条）。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/90-antenna-theory.css`（73 个 `md-ath-*` 类，其中 `md-ath-title-en` / `md-ath-count` 走共享页头规则），在 `kit.css` 注册；`09-page-head.css`（19 处页面名单 + 后缀 / 计数）与 `12-instrument.css`（6 处页面名单）加入 `.md-ath-page` 与 `md-ath-*`；`instrument_head.rs` 仪器页清单计入本页（48 页）；同步[类名索引](../../ui/modern-classes.md)（5,324 → 5,397 个类，256 → 257 组）与[现代风规范](../../ui/modern.md)（网格页头名单、47 → 48 仪器页、`.md-ath-*` 页面专属类行、固定比例小图表）。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · READ` / `KATEX · 按需` 签名徽标；四节面板 meta 的「原文照录 / 公式 · 原文照录」尾巴与设计脚注；导语里的「静态速查」与「页尾『相关主题』由路由外壳追加，本页没有自测块」；设计板专用的页尾位置 / 版式状态 / 数据契约 / 族级参考面板不进产品；理论台注与仪器读图注里的「原文」措辞改为「说明 / 公式 / 数值以公式为准」。保留读图提示（示意、不是计算器或读数、间距不代表真实比例、不是实测曲线或读数）、实例两栏对照、11 条读法键与 TeX 源。页尾相关主题 4 条仍由路由外壳追加、无自测块不画进页面。
- **产品映射与取舍**：
  - **标题与读法索引**：面板标题自带 `01`–`04` 序号，`interaction.css` 的 `read` 签名章节编号排除名单加入 `.md-ath-page`（否则 `h2::before` 的 `md-chapter` 计数器会再叠一层 `01`–`04`，标题前面出现重复数字）；面板标题走 `ModernPanel` 的 `H2`；公式名称与读法键分别走 `ModernKeyedTip` 的 tag / key（`span`，与设计板一致，保留读屏可读文本）；四步读法沿用共享 `ModernReadPath` 的 `FourStepsText`（读法名由 core 小节 meta 键取三语词条）；设计板的整块底板样式（上分隔线 + 表面 2 档浅底、条目不带胶囊描边）由本页 CSS 收紧；`<720` 两列两行并隐藏读法索引标签（共享规则）。
  - **理论台**：桌面右栏 340px（设计值 340），`<1024` 落到导语 / 读法之后铺满整宽（共享网格页头规则，`grid-row: 5` + 24px 栏距）；四行微字形为 40 × 24 固定图标（不重绘），`<720` 收成 2 × 2 读数并隐藏四行。四枚微字形与四台仪器的 SVG 文本均为固定符号，不翻译。
  - **四台仪器不重绘**：300 × 132 固定比例小图（`max-width: 300px; height: auto`，盒宽锁 viewBox 比例、`flex` 居中；`<1024` 卡片铺满整宽、图仍锁 300px 等比缩小，无横向拉伸）；去掉设计板 `<1024` 的 `.s9-ath-inst { max-width: 460px }` 居中限宽（按现代风规范「右栏卡片窄屏铺满」）；SVG `aria-hidden`，两条要点 `role="list"` + 读图注承担说明。
  - **公式行与 KaTeX**：`F1`–`F11` 由 core 扁平序号派生；行复用共享 `ModernKeyedTip`（与极化 / WSPR 的要点台账同一套 DOM 与间距，`boundary` 放类型徽标、`detail` 放表达式与 TeX 源、`after` 放实例对照，`label_text=core_text_tracked` 同时解析知识库名称 / 说明与界面读法键），`FORMULA` / `EXAMPLE` 徽标固定 ASCII；表达式带 `data-tex`（`kt_tracked` 挂译文，KaTeX 可用时按需渲染、不可用保留 Unicode 回退）；TeX 源 10.5px 等宽小字 `aria-hidden`；层外补 `.md-ath-expr .katex` 换行规则（带 `html[data-ui-style="modern"]` 门禁，与公式页同口径）。实例行独立底色 + 左侧 2px 色轨 + 两栏对照（F3 2m / 20m 八木、F6 7 MHz / 小环天线，`<640` 单列）。
  - **背景块贴边（14px 规则）**：面板正文贴边（`flush=true`），`.md-ath-body` 只留上 / 左 14px；公式行的上下分隔线贴到面板右内沿（`<1024` 单列两侧贴边，行内距 14px）；实例行底色方块右 / 下贴到面板内沿、左轨带自身 2px border 保持 14px；末行去掉底线并用自身 14px 下内距贴到面板底内沿；仪器卡（带描边）保持 14px。
  - **断点归一化**：设计板 `max-width: 1024 / 720 / 640 / 480` 对应产品 `(width < 1024 / 720 / 640 / 480)`，`≥1024` 为桌面双栏页头 + 300px 仪器列（设计板 1024 单列并入产品 1024 桌面档）；标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 22）。
  - **中文最小字号**：含汉字小字走 `--md-text-*`（zh 抬到 12px 起）；`F1`–`F11` 编号、徽标、TeX 源、英文小标与 SVG 图内文字保持设计字号（10–11px）。
  - **占位实测**：02、03、04 各包 `Deferred`（`29rem` / `23rem` / `20rem`）；开发构建三语 × 14 档实测最低 481 / 387 / 327px（中文 1440），占位低于实测下限（464 ≤ 481、368 ≤ 387、320 ≤ 327）。
- **页尾边界**：`RelatedTopics`（4 条）由路由外壳追加；`/antenna-theory` 不在 `topic_quiz::TOPIC_TOPS`，不出现自测块，不画假按钮。

<a id="review"></a>

## 12. 产品审核与验证（2026-12-27）

- 静态守卫：`cargo make fmt-check check-ui check-structure i18n-pack i18n-check` 分项通过（`check-ui` 23 条规则 + 2 份封闭清单、现代风类名反向索引；`check-structure` 7 条逐行规则 + 结构检查 26 项全绿；类名索引 5,397 个；90 个 kit 分片与 `@import` 一一对应）。
- 行为验证：`e2e/tests/antenna_theory_modern.spec.ts` 在 3000 端口热更新（现代风）上 **11 项通过** —— 页头 / 理论台 / 四节仪器 / F1–F11 公式行与两栏对照 / KaTeX 11 条、三语 × 13 档宽度（1440 / 1024 / 1023 / 900 / 899 / 720 / 719 / 640 / 480 / 479 / 390 / 360 / 320）零横向溢出与版式断言、Deferred 分批挂载与占位（464 / 368 / 320 ≤ 实测 481 / 387 / 327）、axe 暗 / 亮 × 1440 / 390 与 es 1440 无违规、像素风旧版冒烟（与 `p3.spec.ts` 公式 KaTeX 用例兼容）。
- 审核整改（2026-12-27）：
  - **公式行改用共享 `ModernKeyedTip`**：`knowledge_parts::ModernKeyedTip` 补可选 `detail` / `after` 插槽与 `row_id` / `row_kind` 钩子（极化 / WSPR 既有调用 DOM 不变），`formula_row.rs` 不再自建 `li` 行结构；类型徽标走 `boundary`、表达式 + TeX 源走 `detail`、实例对照走 `after`，`label_text=core_text_tracked` 解析知识库名称与界面读法键。
  - **背景块贴边（14px 规则）**：四节面板正文贴边（`flush=true`），`.md-ath-body` 只留上 / 左 14px、右 / 下交给分隔线与末行 14px 内距；公式行右内距 14px 让上下分隔线贴到面板右内沿（`<1024` 单列两侧贴边）；实例行底色右 / 下贴到面板内沿、左轨带自身 border 在单列保持 14px；末行去掉底线并 14px 贴底；仪器卡（带描边）四向保持 14px。e2e 三语 × 13 档宽度逐档断言各边间距（几何实测：右 / 下贴边间隙 0、分隔线左 / 右贴边、实例底色右内距 14、末行 `border-bottom: 0` 且 `padding-bottom: 14px`、仪器卡左 / 右 14px）。
  - **去掉重复序号**：`read` 签名会自动给 `h2` 加 `::before` 章节号（`md-chapter` 计数器）；本页面板标题已含 `01`–`04`，在 `interaction.css` 的两条 `read` 规则排除名单加入 `.md-ath-page`，并在 e2e 三语 × 13 档版式断言 `::before` 的 `content` 为 `none`。
  - **复验**：`cargo make check-ui check-structure` 重跑通过；`antenna_theory_modern.spec.ts` 全套 11 项重跑通过（含新增贴边断言）；`cargo make ci` 终检通过（68 项资源均在预算内；体积增量与基线见 [performance.md](../../engineering/performance.md) §5.2：主包 wasm br 3,294,941 B / 样式表 br 151,596 B / JS 胶水 16,810 B / sw.js 5,247 B，预算上限不变）。
- 三语：zh / en / es 60 条 `knowledge.ath-*` 由 `tests.rs` 校验 source 词典一致、无设计期说明、无残留中文；知识库词典沿用原有 33 条正文；节标题取 core 原文，见 §12.1 ATH-2。

<a id="refactory-review"></a>

## 12.1 未提交变更审核与修复追踪（2026-12-27）

> 对象：相对 `feat/s9` HEAD `f46e42d9` 的工作区变更（审核时 33 个已暂存文件，+3419 / −56；本次修复在同一组文件内调整，`crates/core/src/antenna_theory.rs`、`crates/app/src/pages/antenna_theory/modern/{labels.rs,formula_row.rs,example_cmp.rs,tests.rs}`、`data/i18n/{zh,en,es}/knowledge.json`、`e2e/tests/antenna_theory_modern.spec.ts`、设计文档 / 性能文档 / 预算）。
> 依据：refactory-review（只读审核 + 修复轮）。主路径（页头理论台、四步读法、01–04 四节仪器与 F1–F11 公式行、实例两栏对照、KaTeX、像素风旧页）已走通。未发现 P1 / P2；发现 P3 × 2（ATH-1、ATH-2），全部关闭。
> 状态：`待修` → `已修` / `已登记`（不改，写明理由）。全部关闭后本节只保留作为落地记录。

| ID | 级别 | 位置 | 问题 | 处理 | 状态 |
| --- | --- | --- | --- | --- | --- |
| ATH-1 | 低（P3） | `crates/core/src/antenna_theory.rs`、`crates/app/src/pages/antenna_theory/modern/{labels.rs,formula_row.rs,example_cmp.rs,tests.rs}`、`data/i18n/{zh,en,es}/knowledge.json` | 读法键按 `F1`–`F11` 字符串、两栏对照按 `F3` / `F6` 字符串硬编码，实例类型靠名称中文前缀「实例」判定；任意重排 `THEORY_SECTIONS` 会让读法键 / 两栏对照静默挂到别的公式（只有 e2e 中文逐字断言能兜底）。`tests.rs` 的 `example_cmp_keys(id).is_some() == (id == "F3" \|\| id == "F6")` 是同义反复，未与 `kind` 绑定 | `TheoryFormula` 新增稳定 `key`（`far-field` / `example-2m-yagi` / `example-loop` 等 11 个唯一 slug）与 `TheoryFormulaKind::{Formula, Example}` 枚举（`as_str()` 输出 `formula` / `example` 供 `data-kind`），`theory_formula_kind` 改为委托 `kind.as_str()`；`labels.rs` 的 `formula_read_key` / `example_cmp_keys` 改按 `formula.key` 匹配，`formula_row.rs` / `example_cmp.rs` 传稳定键；23 条三语词条改为语义 slug（`ath-read-f*` → `ath-read-<slug>`、`ath-cmp-f3/f6-*` → `ath-cmp-example-*`）；`tests.rs` 逐条遍历 core 断言读法键存在且唯一、两栏对照与 `TheoryFormulaKind::Example` 一致、未知键返回 `None`、非实例键无对照 | 已修 |
| ATH-2 | 低（P3） | `crates/app/src/pages/antenna_theory/modern/labels.rs`、`data/i18n/{zh,en,es}/knowledge.json`、`crates/core/src/antenna_theory.rs`、`e2e/tests/antenna_theory_modern.spec.ts` | 四节面板标题在界面词典里整句硬编码（`01 近场 / 远场边界 / NEAR–FAR` 等），未从 `THEORY_SECTIONS` 的节标题派生；`TheorySectionMeta.en` 重复存了英文小标但产品代码从未读取（只被 core 单测检查非空）；core 节标题改名时产品标题与 `tests.rs` 字面量断言都不会失败 | 节标题改为 `meta.no` + `kt_tracked(THEORY_SECTIONS[i].0)` + `meta.en` 组合（zh `01 近场 / 远场边界 / NEAR–FAR`；en `01 Near / far field boundary / NEAR–FAR`；es `01 Límite de campo cercano / lejano / NEAR–FAR`），删除 `ath-sec-*-title` 4 条三语词条（`knowledge.ath-*` 64 → 60，三语各 9,249 → 9,245 条），`TheorySectionMeta.en` 参与渲染；单测断言标题以 `meta.no` 开头、包含 core 节标题、以 `/ {meta.en}` 结尾；e2e en / es `secTitles` 同步为组合文案（zh 不变） | 已修 |

### 12.1.1 修复后验证

> 2026-12-27，数字来自当前工作区实测。ATH-1、ATH-2 全部关闭。

- **静态守卫**：`cargo fmt --all --check`、`cargo make check-ui`（23 条规则 + 2 份封闭清单、现代风类名反向索引）、`cargo make check-structure`（7 条逐行规则 + 26 项结构检查、类名索引 5,397 个、90 个 kit 分片与 `@import` 一一对应、文档内链可解析）、`cargo make i18n-pack`（en / es 各 9,245 条）与 `i18n-check`（三语 7,035 key 覆盖率 100%，zh / en / es 各 9,245 条，中文释义唯一，无死条目、无编号 slug）、`cargo make e2e-check`（495 条 journey）均通过。
- **clippy 与单测**：`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo clippy -p ham-web-core -- -D warnings` 零告警；`cargo test -p ham-web-core` **2,434 + 3 / 4 / 6 项**通过（含 `formula_ids_and_kinds_follow_the_source_rows` 的稳定键唯一与 `example-2m-yagi` / `example-loop` 断言）；`cargo test -p ham-web-app antenna_theory` **3/3**（`section_and_formula_labels_resolve_for_every_row` 改为按 core 条目断言读法键唯一、两栏对照与 `TheoryFormulaKind::Example` 一致、节标题含 core 节标题与 `meta.en`）。
- **行为验证（开发服 3000）**：按 `docs/engineering/testing.md` ① 与天线调试 §11.1.1 的口径，先把 `dist/data/knowledge-i18n/{en,es}.json` 拷入 `target/dev-dist/data/knowledge-i18n/`（`trunk serve` 不跑 `postbuild`，默认请求会拿到 `index.html`，属已知 dev 假红）；随后 `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/antenna_theory_modern.spec.ts --workers=1` **11/11**（结构、三语 × 13 档版式与溢出、Deferred 分批与占位、5 组 axe、像素风旧页冒烟；en / es 节标题为组合文案，es 1440 axe 通过）。
- **全量门禁与体积**：`cargo make build-web` + `cargo make size-check` 通过（68 项资源均在预算内）。release 实测：主包 wasm raw 13,216,599 → **13,216,822 B（+223 B）**，br 3,294,941 → **3,295,914 B（+973 B ≈ +1.0 KiB）**；样式表 raw / br 不变（**1,808,662 B / 151,596 B**）；JS 胶水 br **16,810 B** 不变；`sw.js` br 5,247 → **5,248 B（+1 B）**；`decode-worker.js` br 2,896 B 不变。预算上限保持 wasm **3,300,000 B**（余量 4,086 B ≈ 0.12%）/ 样式表 **152,000 B**（余量 404 B ≈ 0.27%），`perf-budget.json` 基线与 [performance.md](../../engineering/performance.md) §5.1 / §5.3 已同步。未重跑全量 `cargo make ci` 与全量 e2e（本轮按受影响范围跑守卫与单 spec；收口以 `cargo make ci` 为准）。
