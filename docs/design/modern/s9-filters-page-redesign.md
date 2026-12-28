# S9 · 滤波器与双工器页重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品页落地**。描述 `/filters`（标题「滤波器与双工器」）在 S9 CONSOLE 视觉语言下的重新设计；
> 方案已落成页面级板 `pg_filters`（`docs/design/modern/s9/src/pages/pg_filters.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-flt-*` 段），
> 2026-12-28 已按 §11 落成现代风产品页（`crates/app/src/pages/filters/modern/`），像素风保留旧版「器件类型表 + 选用要点清单」（`pages/filters/pixel.rs`）；审核与修复追踪见 [§13](#refactory-review)；
> 下面「产品页未改 / 器件类型表 + 选用要点清单」是提案时的基线记录。
> **功能基线**：`crates/app/src/pages/filters.rs` 的**现行全部功能**——页头标题「滤波器与双工器」/ 副标题
> 「低通 · 带通 · 陷波器 · 双工器」；`FILTER_TYPES` 6 条（名称 / 缩写 / 说明）；`FILTER_TIPS` 4 条；
> 路由外壳追加的「自测 3 题」（`/filters → 基础`）与「相关主题」3 条（电子电路基础 / 测量仪表 / 收发信机）。
> 逐项对照见 §1.1 与 §6。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-flt-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/filters` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`（设计板签名 `tools`、数据契约 `OVR-/filters`），板号 **119 / 198**。
> 产品 `PageSignature` 是 `Tools`（`crates/core/src/interaction.rs` 的 `/filters` 在 `Self::Tools` 分支），
> 与设备族默认签名一致，因此不新增 `PG_SIG_OVERRIDES`。
> `S9.pages` 仍为 **198** 张：本次 `/filters` 落板使页面级 +1（101→102）、骨架 −1（85→84）。
> 撰写后同一工作区有 `/electronics` 并行提升，当前运行时为页面级 **186** / 骨架 **0**；计数以
> `constants.js` 与运行时为准。落板方式见 §7，验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。**本次没有修改任何真实页面、脚本或数据。**

---

## 0. 结论速览

把「一张 6 行等权表 + 四条同权要点」改成一座**滤波台（FILTER BENCH）**：

1. **页头先让人看见六条曲线**。左侧是身份（标题 / 英文 / 「6 器件 · 4 条选型 · 22 段原文」/ 副标题 / scope /
   三枚 tag / 三步读法：看曲线 → 对原文 → 按场景选），右侧是一张 360px 宽的**六格响应矩阵**：
   低通 / 高通 / 带通 / 陷波 / 双工 / 晶体各一条示意曲线，先建立「通什么、阻什么」的直觉。
   矩阵只画通与阻的相对位置，不标频率、带宽、衰减或元件值。
2. **页头下方 4 项读数把页面规模固定下来**：6 种器件（3 频率门 + 3 专用）/ 4 条选用要点（发射 · 竞赛 · 中继 · 接收）/
   22 段原文（6 × 3 + 4）/ 6 条外壳条目（自测 3 + 相关 3）。
3. **01 器件类型按 3 + 3 两组展开**。A 组「频率门」是低通 / 高通 / 带通，只放行一段频率；B 组「专用器件」是
   陷波器 / 双工器 / 晶体滤波器，分别是点阻、收发共用与窄带中频。旧表 6 行同权；新页每组 3 张**曲线卡**：
   序号 / 名称 / 缩写 / 通阻曲线 / 原文整句 / 「原文摘词」。
4. **02 选用要点按 4 个场景落位**。发射 → 低通、多机竞赛台 → 带通、中继台 → 双工器、接收端 → 陷波；
   每张卡给「场景 / 器件 / 要防 / 原文整句 / 摘词」。卡片上方是一条 **4 / 6 覆盖条**：6 种器件里只有 4 种
   在四条要点中被点名，高通与晶体保持未点亮。
5. **页尾位置不变**。自测 3 题（题库驱动 · 可空）与相关主题 3 条仍由 `main_content.rs` 追加；
   本板只标位置与行为，不复制题目，也不画假按钮。
6. **能力一条不多**。仍是 6 条器件 × 3 字段 + 4 条要点 = **22 段原文**；不新增搜索、筛选、排序控件、收藏、已读、
   掌握度、详情抽屉、复制、分享、导出、打印、外链、计算器或第二个题库。页面不读存档、不写 URL、不发请求。
7. **曲线、分组、场景、摘词与覆盖读数都是呈现派生**。原文整句仍在卡片里；分组只按原文用途归，
   覆盖只按器件名在四条原句里是否出现计算，不手写结论。
8. **不引入未渲染常量**。`crates/core/src/filters.rs` 另有 `FILTER_METRICS`（4 条指标）与 `FILTER_RESPONSES`
   （Butterworth / Chebyshev / Bessel / Elliptic 4 类响应），产品页没有渲染它们，本板也不引入。

一句话：**从「一张表 + 一段清单」变成「先看六条曲线，再按 3 + 3 读六种器件，最后沿四个场景选型」——
原文仍是唯一事实，曲线、分组、场景与覆盖读数只服务扫读。**

> **实测口径**（详见 §1.2、§3 与 §8）：
> - 旧页面（3000 端口产品页）现代风 1440×1000：页内正文（页头 + 两张卡）**631px**；器件表 **1,134 × 256px**
>   （6 行 × 37px）；选用要点 **179px**；自测 **797px**；相关主题 **101px**；文档总高 **1,825px**；横向溢出 **0**。
> - 旧页面现代风 1024 / 720 / 390 / 360：正文 **627 / 610 / 634 / 650px**；自测 **797 / 823 / 973 / 852px**；
>   相关主题 **101 / 101 / 101 / 101px**；文档总高 **1,821 / 1,914 / 2,077 / 1,972px**；横向溢出 **0**。
> - 旧页面 390 的器件表是 **560px 宽放在 340px 的滚动盒里**：首行三列 **88 / 194 / 277px**，
>   要向右滚 **220px** 才能读完整「说明」列；行高 37px。若把表压回 340px 重排，表卡会变成 875px、正文 1,210px。
> - 新设计板 `pg_filters` 1440：页面板 **1,114 × 4,513px**；页头 **287px**；读数 **88px**；01 器件类型 **899px**；
>   02 选用要点 **571px**；页尾 **263px**；状态 / 版式 / 契约 / 改版 / 族级 **577 / 263 / 764 / 382 / 244px**；横向溢出 **0**。
> - 1280 / 1024 / 721 / 720 / 640 / 480 / 390 / 360：页面板高 **4,647 / 5,451 / 6,127 / 7,459 / 7,773 / 8,104 /
>   8,668 / 8,999px**；1440–360 全档横向溢出 **0**。721 的内容宽 643px 反而大于 900 的 586px，因为设计板左栏在 768 以下收起；
>   因此 721 的页面比 900 略矮。这属于设计板外壳，不是页面断点。
> - 手机预览 390：屏内页面 **366px** 宽，高 **9,015px**；页头 **789px**、01 **2,231px**、02 **1,259px**、页尾 **530px**；
>   `scrollWidth = clientWidth`，**0 横向溢出**。
> - 旧正文（页头 + 两张卡）1440 / 390 为 **631 / 634px**；新正文（页头 + 读数 + 01 + 02 + 页尾位置 + 4 个间隔）
>   为 **2,164 / 5,130px**，即桌面 **+243%**、移动 **+709%**。增长全部来自「6 张曲线卡 + 4 张场景卡」；
>   旧页 390 的 634px 是**靠横向滚动换来的短**，若按 340px 重排，旧正文为 1,210px，新页为它的 **4.2 倍**。
>   本页不把「变长」当成缺点：22 段原文在新页里**没有一段被藏进横向滚动**。
> - 本次验证：`node --check` 通过（`pg_filters.js` / `core.js` / `constants.js`）；`S9.pages.length = 198`、
>   `/filters` 精确落板到 `pg_filters`（签名 `tools`、级别 `page`，板头无「· 骨架」）；
>   core 的 **6 条器件（18 段）+ 4 条要点 = 22 段原文**在板内**逐字命中**（脚本比对，0 差异，22 组唯一串）；
>   未渲染的 `FILTER_METRICS` / `FILTER_RESPONSES` 的 8 个特征串在板内 **0 命中**；
>   中文叶子 **0 个 < 12px**（运行时 `enforceMinFont` 本轮修正 65 个叶子）；页面内 **0 个 `<button>`**；
>   从仓库根起服务时控制台 **0 error / 0 pageerror**；axe（WCAG 2.1 AA）暗 / 亮 × 1440 / 390 **0 违规**
>   （1440 暗有 13 处伪元素背景导致的 color-contrast `incomplete`、全局外壳 1 处 `aria-valid-attr-value`
>   `incomplete`，按规范不计）；1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360
>   与 360 / 390 / 480 手机预览均 `scrollWidth = clientWidth`。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「滤波器与双工器」、副标题「低通 · 带通 · 陷波器 · 双工器」 | `shell` / `tools` 词典 |
| 页面签名 | `PageSignature::Tools`（`crates/core/src/interaction.rs` 的 `/filters` 在 `Self::Tools` 分支） | 无页级动作；只影响页面过渡 |
| 器件类型 | 一张三列表：器件 / 缩写 / 说明；6 行 | `FILTER_TYPES`（6 条三元组） |
| 选用要点 | 一段项目符号列表：4 条 | `FILTER_TIPS`（4 条） |
| 页尾自测 | 路由外壳 `TopicQuiz`：`/filters → 基础`，从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答 / 答对，可「换一组」 | `topic_quiz::TOPIC_TOPS` + 本地题库；候选不足 3 道按实际条数；无候选整块不出现 |
| 页尾相关 | 路由外壳 `RelatedTopics`：电子电路基础、测量仪表、收发信机 | `core::related::RELATED['/filters']`（3 条） |
| 站内搜索 | `core::search` 收录 6 条器件（名称 + 缩写 · 说明）+ 4 条要点 = **10 条**，落到 `/filters` | 搜索是外壳能力，本页不画搜索框 |
| 多语言 | 页面挂 `data::use_knowledge_i18n()`；标题 / 副标题与两段区块标题走 `t()`；core 中文原文走 `kt_tracked()` | `data/i18n/{zh,en,es}` + `data/knowledge-i18n/{en,es}/filters.json`（35 个键；22 段正文里 19 组有译文，`Notch Filter` / `Duplexer` / `Crystal Filter` 原文即英文，不译） |
| 加载 / 空 / 错误 | 常量恒非空（单测 `filters_data_populated` 断言器件 ≥ 5、要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测块不出现 | 不请求、不落盘 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无存档 |
| 页尾溯源 | **没有**：`FiltersPage` 只挂 PageHeader / 两张卡，没有 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 工具关系 | `/electronics` 电子电路基础；`/meters` 测量仪表；`/transceiver` 收发信机 | **不属于本页**；本页不引用工具数据 |
| 未渲染常量 | `FILTER_METRICS`（品质因数 Q / 矩形系数 / 插入损耗 / 带内纹波）与 `FILTER_RESPONSES`（Butterworth / Chebyshev / Bessel / Elliptic）在 core 里存在，但产品页**没有渲染** | 本板**不引入**；否则就是新增内容 |

> **基线口径**：本页是「6 条器件 + 4 条要点」的静态速查页。它**没有**搜索、筛选、排序控件、收藏、已读、掌握度、
> 进度存档、详情页 / 抽屉、复制、分享、导出、打印、外链、计算器或第二个题库；也没有页内锚点。
> `/filters` 有自测与相关主题（属于外壳），设计板只标位置与行为，不复制题目。

### 1.2 现状实测

旧页（现代风，`ui:uiStyle = modern`；默认像素风同构）在 1440 / 1024 / 720 / 390 / 360 的实测：

| 项 | 1440×1000 | 1024×900 | 720×900 | 390×844 | 360×800 |
| --- | --- | --- | --- | --- | --- |
| 页内正文（页头 + 两张卡） | **631px** | **627px** | **610px** | **634px** | **650px** |
| 器件类型卡 | 299px | 299px | 299px | 299px | 299px |
| 器件表 | 1,134 × 256px | 958 × 256px | 670 × 256px | 560 × 256px（滚动盒 340px） | 560 × 256px（滚动盒 310px） |
| 选用要点卡 | 179px | 179px | 179px | 195px | 211px |
| 自测（外壳） | 797px | 797px | 823px | 973px | 852px |
| 相关主题（外壳） | 101px | 101px | 101px | 101px | 101px |
| 文档总高 | **1,825px** | **1,821px** | **1,914px** | **2,077px** | **1,972px** |
| 横向溢出 | 0 | 0 | 0 | 0 | 0 |

> 自测块的高度随当次抽到的题目 / 选项长度变化（同一页在 390 两次采样为 973 / 973px，在 360 为 852px），
> 因此旧页文档总高不是稳定读数；正文（页头 + 两张卡）与相关主题才是稳定口径。

**旧页 390 的真实问题**（实测）：

- 器件表 `min-w-[560px]`，外层滚动盒只有 340px；首行三列 88 / 194 / 277px，行高 37px。
  用户必须向右滚 220px 才能读完整「说明」列，而「说明」恰好是这张表最有信息量的一列。
- 表头、6 行、缩写、说明都在同一视觉层级；6 种器件没有分组，低通 / 高通 / 带通 / 陷波 / 双工 / 晶体看起来同等重要。
- 四条要点是平铺的项目符号；「发射 / 多机竞赛台 / 中继台 / 接收端」四个场景与对应器件没有在同一行出现。
- 页头只有标题与副标题，没有规模、没有读法、没有边界说明。

### 1.3 设计问题清单

| # | 问题 | 证据 | 后果 |
| --- | --- | --- | --- |
| P1 | **6 行同权，缩写挤在第二列** | 表 1,134 × 256px，6 行 × 37px；缩写列 194px（390） | 「LPF / HPF / BPF / Notch / Duplexer / Crystal」与中文名各自为政，扫读要先对齐两列 |
| P2 | **没有曲线，只有名词** | 页面没有任何图形 | 低通 / 高通 / 带通 / 陷波的差别只能靠读者自己回忆 |
| P3 | **移动端横向滚 220px** | 560px 表放进 340px 盒 | 最关键的「说明」列默认看不见 |
| P4 | **四条要点没有场景** | 4 条 bullet 同字号、同颜色、同缩进 | 读完后记不住「哪条对应哪种器件」 |
| P5 | **要点与器件册没有互指** | 两张卡彼此独立 | 读到「发射低通」时，要回到上表找低通；读到「双工器」时，要回下清单找中继 |
| P6 | **页头没有规模与边界** | 只有 h1 + 副标题 | 不知道本页有 6 种器件、4 条要点、22 段原文；也不知道页尾自测属于外壳 |
| P7 | **通用知识页卡片流** | 两张圆角卡 + 列表 | 与全站其它速查页没有视觉区分，仪器感为零 |
| P8 | **页尾直接出现，没有位置说明** | 自测在正文后立刻开始 | 读者会以为自测是「本页内容」，不知道它由外壳追加且可为空 |

### 1.4 设计约束

- **能力不变**：只有 6 条器件 × 3 字段 + 4 条要点；不引入 `FILTER_METRICS` / `FILTER_RESPONSES`。
- **原文不变**：22 段中文逐字保留；派生层只加「曲线 / 分组 / 场景 / 摘词 / 覆盖」。
- **交互不变**：页面没有任何输入、判分、筛选、详情、收藏、导出或存储；不新增按钮。
- **产品不变**：不改 `crates/app/src/pages/filters.rs`、`crates/core/src/filters.rs`、路由、题库、i18n 或远程同步。
- **可访问性**：中文叶子 ≥ 12px；曲线 `aria-hidden`；三个内容面板（01 / 02 / 页尾）有 `aria-labelledby` + `sr-only` h3；
  状态差异不能只靠颜色；无 24×24 目标问题（本页无控件）。

---

## 2. 设计概念

### 2.1 一句话

**滤波台不是滤波器目录，而是一张「先看曲线、再对原文、最后按场景选」的工作台。**

### 2.2 三层读法

| 层 | 看到的 | 回答的问题 | 落点 |
| --- | --- | --- | --- |
| A · 看曲线 | 6 条响应示意 + 通带色块 | 它让哪段频率过去？ | 页头六格矩阵 / 01 曲线卡 |
| B · 对原文 | 名称 / 缩写 / 整句 / 摘词 | 它在系统里做什么？ | 01 的 3 + 3 两组 |
| C · 按场景选 | 场景 / 器件 / 要防 / 整句 | 我该在什么场合想到它？ | 02 的 4 张场景卡 + 4 / 6 覆盖条 |

### 2.3 为什么用「曲线」而不是「表格」

- 滤波器的第一性差异是**频率响应**，不是名字。低通 / 高通 / 带通的区别，一条曲线就说完；
  陷波 / 双工 / 晶体的特殊性，也只有曲线能一眼分开。
- 曲线是**呈现派生**，不是新事实：形状由原文描述决定（「只通过低频」「只通过某频段」「滤除特定频率」
  「收发共用一根天线」「窄带高选择性」），不标任何频率或衰减读数。
- 曲线必须**可见地标示意图**：每个曲线卡都有「曲线 = 原文描述的形状（示意）」图例，
  面板脚注写明「不标频率、带宽、衰减或元件值」；数据契约把「响应曲线」标为「示意样本」。

### 2.4 为什么是 3 + 3

- A 组「频率门」= 低通 / 高通 / 带通：原文都在描述「只通过某段频率」。
- B 组「专用器件」= 陷波器 / 双工器 / 晶体滤波器：原文分别是「滤除特定频率」「收发共用一根天线」
  「窄带高选择性，用于收信机中频」——不是同一维度的频率门。
- 分组只影响排列与组头，不新增数据；组内顺序照 core（低通 → 高通 → 带通；陷波 → 双工 → 晶体）。

### 2.5 为什么是 4 / 6

四条选用要点分别点名了低通、带通、双工器、陷波；高通与晶体没有被点名。把这件事显式画成
「4 / 6 覆盖条」，读者就不会误以为「四条要点覆盖全部六种器件」。这个读数由
`FILTER_TYPES.filter(t => FILTER_SELECT.some(s => s.text.includes(t.name)))` 计算，不手写。

---

## 3. 版式布局

### 3.1 整体结构

```
┌ 页头 ──────────────────────────────────────────────── 287px @1440 ┐
│ 身份（kicker / 标题 / 英文 / 计数 / 副标题 / 读法 / tags / scope） │ 六格响应矩阵 360px │
└───────────────────────────────────────────────────────────────────┘
┌ 4 项读数 ───────────────────────────────────────────── 88px ──────┐
│ 6 器件 │ 4 条选型 │ 22 段原文 │ 6 条外壳条目                        │
└───────────────────────────────────────────────────────────────────┘
┌ 01 器件类型 / FILTER ATLAS ─────────────────────────── 899px ──────┐
│ 说明 + 图例                                                        │
│ A · 频率门（3 张曲线卡）                                            │
│ B · 专用器件（3 张曲线卡）                                          │
│ 脚注（原文照录 / 派生边界 / 未渲染常量）                            │
└───────────────────────────────────────────────────────────────────┘
┌ 02 选用要点 / SELECTION ────────────────────────────── 571px ──────┐
│ 说明 + 4 / 6 覆盖条                                                │
│ 2 × 2 场景卡（发射 / 多机竞赛台 / 中继台 / 接收端）                 │
│ 脚注（原文照录 / 场景与覆盖为派生）                                 │
└───────────────────────────────────────────────────────────────────┘
┌ 页尾 / AFTER ──────────────────────────────────────── 263px ──────┐
│ 自测 3 题（可空） │ 相关主题 3 条                                   │
└───────────────────────────────────────────────────────────────────┘
（设计板专用）状态 577 / 版式 263 / 契约 764 / 改版 382 / 族级 244
```

- 版心沿用 `--page-max: 1200px`；1440 视口下设计板内容宽 **1,114px**（外壳左栏占位）。
- 页面只用一个纵向栈，间距 14px；每个区块是一层 `border` 面板，层次靠 `--surface-2` / `--screen-bg` 与内凹底色，
  不叠第二层描边。
- 页头与读数使用 `S9.attrI(1/2)` 的入场序；01–页尾用 3–5；后续诊断面板不参与页面节奏。

### 3.2 页头

| 区 | 内容 | 规格 |
| --- | --- | --- |
| 身份 | `EQUIPMENT / FILTERS & DUPLEXERS` / 标题 / `FILTERS & DUPLEXERS` / 计数 / 副标题 | kicker 11px mono；标题 30px；英文 10.5px mono；计数 12px mono；副标题 13px |
| 说明 | 三句话：先认曲线 → 再读原文 → 按四场景选型；页尾由外壳追加；本页不接仪器 / 不算频率 / 不给元件参数 | 12.5px，最大 92ch |
| 读法 | `READ PATH` + A 看曲线 / B 对原文 / C 按场景选 | 三个 12px chip，A/B/C 10.5px mono |
| 标记 | `STATIC · 编译期` / `SIG · TOOLS` / `NO INPUT · 只读` | `F.tag`，24px 高 |
| 边界 | `SCOPE` + 「元件与电路分析属于 /electronics，仪器读数属于 /meters，整机指标属于 /transceiver」 | 12px，左侧 2px 竖线 |
| 矩阵 | 六格响应矩阵：3 × 2，每格序号 / 小曲线 / 短名 / 英文缩写 | 360px 宽；格内 6–8px 内边距；小曲线最高 44px；底部注「不标频率、带宽、衰减或元件值」 |

- 矩阵不是控件：`role="list"` / `role="listitem"`，没有 hover、没有键盘焦点、没有「选中」态。
- 每个小曲线 `aria-hidden="true"`；短名与缩写是可见文本，读屏不依赖图形。
- 窄屏 ≤1024 页头纵排，矩阵整宽且最大 460px；≤480 矩阵转 2 列 3 行。

### 3.3 4 项读数

| 格 | 数值 | 单位 | 标题 | 说明 | 色调 |
| --- | --- | --- | --- | --- | --- |
| 1 | 6 | 种 | 器件类型 | 3 频率门 · 3 专用 | 蓝 |
| 2 | 4 | 条 | 选用要点 | 发射 · 竞赛 · 中继 · 接收 | 绿 |
| 3 | 22 | 段 | 原文 | 6 × 3 + 4 | 金 |
| 4 | 6 | 条 | 外壳条目 | 自测 3 · 相关 3 | 紫 |

- 4 格等宽、单层边框、格间 1px 分隔线；数值 24px mono，说明 11.5px。
- ≤720 转 2 × 2；手机预览同样 2 × 2；360 下数值 22px。

### 3.4 01 器件类型

**面板头**：`01 器件类型 / FILTER ATLAS` + `6 种 · 3 频率门 + 3 专用 · 原文照录`。

**说明**：先看曲线的「通 / 阻」：三条频率门只放行一段频率；陷波器在通带里挖掉一点；双工器把收发分成两段；
晶体滤波器只留一条窄带。曲线只示意相对位置，不标频率、带宽与衰减量。

**图例**（3 项，12px）：

| 图例 | 形状 | 含义 |
| --- | --- | --- |
| 色块 = 通带 | 14 × 8px 半透明矩形 | 该器件让这段频率通过 |
| 曲线 = 原文描述的形状（示意） | 14px 横线 | 形状来自原文，不是测量结果 |
| 摘词 = 原句里出现的用途词 | 14 × 12px 描边小方块 | 卡片底部的 chip 只截原句 |

**A / B 两组**：组头是一行 `A · 频率门` + `FREQUENCY GATE` + `3 种` + 组内提示；
B 组同构。组头下方 3 列网格。

**曲线卡**（3 列 ≥1025；721–1024 单列横排卡，曲线左 220px；1 列 ≤720）：

```
┌ 序号 01  低通滤波器                                      ┐
│ LPF（Low Pass Filter）                                    │
│ ┌ 曲线屏 ─────────────────────────────── [通低 · 阻高] ┐ │
│ │ |H|                                                  │ │
│ │  ████████╲                                           │ │
│ │  ████████ ╲__________                                │ │
│ │                          f                           │ │
│ └──────────────────────────────────────────────────────┘ │
│ 只通过低频，抑制谐波，接在发射机输出端。                    │
│ ───────────────────────────────────────────────────────── │
│ 原文摘词  接在发射机输出端  抑制谐波                        │
└──────────────────────────────────────────────────────────┘
```

- 卡片内边距 11/12/12；卡片间距 10px；图屏背景 `--screen-bg`，曲线用该卡色调。
- 721–1024 改为**单列横排卡**：曲线屏固定在左 220px，身份 / 说明 / 摘词在右；≤720 回到上图纵排。
- 名称 15px；缩写 10px mono；说明 13px；摘词 12px；序号 10px mono。
- 曲线屏 `viewBox 0 0 220 96`：网格 5 × 3、轴线、通带矩形（`fill-opacity: .14`）、2.2px 曲线；
  全尺寸带 `|H|` / `f` 轴标，迷你版不带；陷波加 `f0` 与虚线中线，晶体加两条虚线边界，双工加 `TX` / `RX`。
- 曲线卡不是按钮：没有 hover 位移、没有「查看详情」、没有收藏星标。

**脚注**：6 种器件 × 3 字段逐字照录；A / B 两组按「频率门 / 专用器件」分组，组内顺序照 core；
曲线按原文描述画通阻关系，不标频率、带宽、衰减或元件值；「原文摘词」只截取原句里出现的词，整句仍在上方；
`FILTER_METRICS` / `FILTER_RESPONSES` 产品页未渲染，本板不引入。

### 3.5 02 选用要点

**面板头**：`02 选用要点 / SELECTION` + `4 条 · 场景 → 器件 → 防什么 · 原文照录`。

**说明**：四条要点各落在一个场景：先看场景，再看它点名的器件，最后回到原文整句。
器件 chip 只摘原文名词，不新增推荐，也不排优先级。

**4 / 6 覆盖条**：

```
覆盖 / COVERAGE   4 / 6   种器件在四条要点里出现
[● 低通滤波器] [○ 高通滤波器] [● 带通滤波器] [● 陷波器] [● 双工器] [○ 晶体滤波器]
高通滤波器与晶体滤波器只在上方器件册出现，四条要点没有点名；这里保持未点亮，不补推荐。
```

- 点亮的 chip：实线边框 + 该器件色调 + 6px 实心圆点；未点亮：虚线边框 + 55% 不透明度 + 灰点。
- 每个 chip 带 `aria-label`；未点亮的加「（四条要点未点名）」，读屏不依赖颜色。
- 覆盖条不是筛选器：没有点击、没有 hover、没有 tabindex。

**场景卡**（2 × 2 ≥901；1 列 ≤900）：

| # | 场景 | 器件 | 要防 | 原文（逐字） |
| --- | --- | --- | --- | --- |
| 01 | 发射 | 低通滤波器 | 谐波（电视 / 电话） | 发射低通滤波器按最高工作频段选择，抑制谐波干扰电视 / 电话。 |
| 02 | 多机竞赛台 | 带通滤波器 | 互相压制 | 多机竞赛台用带通滤波器隔离，避免互相压制。 |
| 03 | 中继台 | 双工器 | 大功率 + 隔离度 | 中继台双工器需承受大功率且收发隔离度足够。 |
| 04 | 接收端 | 陷波器 | 本地强广播干扰 | 接收端陷波器可压制本地强广播干扰，改善信噪比。 |

- 卡面结构：序号 + 场景（18px）+ 器件 chip；`GUARD` + 要防（13px，色调）；原文 13px；摘词 12px。
- 左边框 2px 用该卡色调；场景越大，越先被看到。
- 场景 / 器件 / 要防 / 摘词都从原句截取，不补原文没有的推荐或顺序。

**脚注**：4 条逐字照录；场景（发射 / 多机竞赛台 / 中继台 / 接收端）、器件与「要防」都从原句摘出；
4 / 6 覆盖读数按器件名在四条原句里是否出现计算，不手写结论。

### 3.6 页尾位置

| 格 | 数值 | 标题 | 内容 | 标记 |
| --- | --- | --- | --- | --- |
| 01 | 3 题 | 自测 | 按 `/filters → 基础` 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」；候选不足按实际条数；无候选整块不出现 | 题库驱动 · 可空 |
| 02 | 3 条 | 相关主题 | 电子电路基础 / 测量仪表 / 收发信机 | 静态登记 |

- 两格等高，1px 分隔；≤900 单列。
- 页尾块不属于本页数据契约；本板只标位置，不复制题目，也不画假按钮。

### 3.7 设计板专用面板

| 面板 | 内容 | 作用 |
| --- | --- | --- |
| 状态与空态 | 13 行：6 器件 / 4 要点 / 22 段 / 6 曲线 / 3 + 3 分组 / 摘词 / 覆盖 / 自测 / 相关 / 搜索 / 译文 / 窄屏 / 加载错误 | 把「哪些是原文、哪些是派生、哪些可为空」一次说清 |
| 版式状态 | 桌面 / 平板 / 窄屏 / 手机预览 4 张卡 | 记录断点与重排 |
| 数据契约 | 18 行：元数据 / 器件 / 要点 / 计数 / 分组 / 曲线 / 摘词 / 场景 / 覆盖 / 自测 / 相关 / 搜索 / 多语言 / 空态 / 写入 / 工具 / 未渲染常量 | 每项都有来源与状态 |
| 改版对照 | 10 行：第一屏 / 结构 / 器件 / 分组 / 选型 / 页尾 / 手机 / 视觉 / 能力 / 边界 | 旧页 → 新页 |
| 族级参考 | 共享骨架 / 组件 / 差异 / 相邻页面 / 覆盖路由 | tools 族组件契约 |

### 3.8 断点

| 档 | 页头 | 读数 | 01 | 02 | 页尾 |
| --- | --- | --- | --- | --- | --- |
| ≥1025 | 左文右 360px 矩阵 | 4 格 | 3 列 | 2 × 2 | 2 格 |
| 721–1024 | 纵排，矩阵 ≤460px | 4 格 | 单列横排卡（曲线左 220px） | 2 列（≤900 单列） | 2 格（≤900 单列） |
| ≤720 | 纵排，矩阵整宽 | 2 × 2 | 1 列 | 1 列 | 单列 |
| ≤640 | 标题 24px | 2 × 2 | 1 列 | 1 列 | 单列；版式卡单列 |
| ≤480 | 标题 22px；矩阵 2 列 | 2 × 2 | 1 列 | 1 列 | 单列 |
| 手机预览 | 标题 22px（360 为 20px）；矩阵 2 列 | 2 × 2 | 1 列 | 1 列 | 单列 |

- 断点只有 1024 / 900 / 720 / 640 / 480 五档；窄屏档写 640 不写 639。
- 手机预览的容器规则与媒体查询各写一份，因为预览不改变视口宽度；两边的矩阵都是 2 列、01 都是 1 列。

---

## 4. 各功能模块的呈现方式

### 4.1 列表：器件册

- **形态**：3 + 3 曲线卡网格，不是表格。
- **排序**：A 组低通 → 高通 → 带通；B 组陷波 → 双工 → 晶体；组内顺序照 core，不按字母、不按页内热度。
- **字段**：序号（板内顺序）/ 名称 / 缩写 / 曲线 / 说明 / 摘词。
- **可比较性**：同一组的卡片等宽等高；曲线屏同高；名称与缩写同一基线；
  摘词固定在卡片底部，读者可以沿底边横向比较六种器件的用途词。
- **没有**：搜索框、筛选 chip、排序下拉、分页、批量选择、行悬停、展开 / 收起。

### 4.2 筛选：没有筛选，只有静态分组

- A / B 两组是**静态分组**，不是筛选器；没有「只看频率门」按钮。
- 4 / 6 覆盖条是**读数**，不是筛选控件；点亮的 chip 不可点击。
- 版式上不出现任何看起来像下拉、分段控件或 tab 的元素。

### 4.3 详情：原文在卡片里

- 没有详情页、抽屉、弹层、锚点或「查看全文」。
- 每条器件的完整说明就是卡片正文；摘词只是同一句里的词，不能替代整句。
- 曲线的说明在卡片内（`通低 · 阻高` 等读法键）与面板图例；不打开第二个面板。

### 4.4 操作：没有页级操作

- 页面内 **0 个 `<button>`**；没有收藏、复制、分享、导出、打印、刷新、外链或计算器。
- 唯一可点的东西是设计板外壳（顶栏 / 侧栏 / 页尾相关主题跳转），不属于本页能力。
- 页尾自测的「换一组」是外壳组件行为，本板不画按钮，只标位置。

### 4.5 空 / 加载 / 错误

- 常量恒非空：`filters_data_populated` 断言 ≥5 种器件、要点非空；页面不发请求，无加载 / 错误态。
- 唯一可能的空态是页尾自测：题库无候选时整块不出现；相关主题已登记，稳定出现。
- 本页不补 0、不补示例读数、不补「暂无数据」占位。

### 4.6 数据形态对照

| 旧页 | 新页 | 是否新增数据 |
| --- | --- | --- |
| 6 行三列表 | 6 张曲线卡（3 + 3） | 否，同一 18 段 |
| 4 条 bullet | 4 张场景卡 + 4 / 6 覆盖条 | 否，同一 4 段；场景 / 覆盖是派生 |
| 无曲线 | 6 条响应示意 | 否，形状由原文描述决定，明确标注示意 |
| 无分组 | A 频率门 / B 专用器件 | 否，只影响排列 |
| 页尾自测 + 相关 | 页尾位置两格 | 否，行为不变 |

---

## 5. 视觉样式说明

### 5.1 颜色与 token

只引用 S9 现有 token，不写死色值：

| 角色 | token | 用在哪 |
| --- | --- | --- |
| 页面底 / 卡面 / 内凹层 / 仪器屏 | `--bg` / `--surface` / `--surface-2` / `--screen-bg` | 页面、面板、卡片、曲线屏 |
| 正文 / 次要 | `--fg` / `--muted` | 名称、整句 / 标签、轴标、脚注 |
| 分隔 / 控件边界 | `--line` / `--line-strong` | 面板、卡片、轴线 |
| 行动色 | `--accent` / `--accent-ink` | 双工器、页尾数字、当前强调 |
| 蓝 / 绿 / 金 / 紫 | `--blue` / `--green` / `--gold` / `--violet` | 低通 + 高通 / 带通 / 陷波 / 晶体 |
| 网格 | `--grid` | 曲线屏网格 |

**色调分配**（只用于区分，不承载语义）：

| 器件 | 色调 | 理由 |
| --- | --- | --- |
| 低通 / 高通 | 蓝 | 同一组频率门，共用一个色调 |
| 带通 | 绿 | 频率门里的第三类，和蓝区分 |
| 陷波 | 金 | 点阻，和频率门分开 |
| 双工器 | 行动色 | 中继台核心器件，页内最高强调 |
| 晶体 | 紫 | 窄带中频，和其余五类分开 |

- 亮色主题下 `--gold` 取 `--gold-ink`（更深的赭色），保证文字对比；曲线仍用 `--gold`。
- 曲线通带用 `fill-opacity: .14`；不叠渐变、不加发光；亮色主题 `--glow` 归零，沿用全站规则。

### 5.2 字体与字号

| 层级 | 字号 / 行高 | 字体 | 例子 |
| --- | --- | --- | --- |
| 页面标题 | 30px / 1.15（≤640 24、≤480 22、预览 22 / 360 20） | display | 滤波器与双工器 |
| 场景 | 18px / 1.2 | display | 发射 / 多机竞赛台 |
| 卡片名称 | 15px | display | 低通滤波器 |
| 面板标题 | 14–15px | display | 01 器件类型 / FILTER ATLAS |
| 面板内小标题 | 14px | display | 相关主题 |
| 正文 / 整句 | 13px / 1.6 | body | 只通过低频…… |
| 说明 / 脚注 | 12.5px / 1.65 | body | 先看曲线的「通 / 阻」…… |
| 标签 / 摘词 | 12px | body | 原文摘词 / 接在发射机输出端 |
| 仪器微标 | 9–11px | mono | LPF / NOTCH / |H| / f / TX / RX |

- 数字、缩写、频率、序号一律 `--font-mono` + `tabular-nums`。
- 中文叶子由运行时 `S9.enforceMinFont` 兜底 ≥12px；本轮修正 65 个叶子。纯英文微标保留 9–11px。
- 长句 `text-wrap: pretty`；移动端不截断、不用横向滚动。

### 5.3 曲线语言

| 元素 | 规格 | 说明 |
| --- | --- | --- |
| 画布 | `viewBox 0 0 220 96` | 全尺寸与迷你版共用 |
| 网格 | 5 竖 × 3 横，`--grid`，1px | 只作参考，不标数值 |
| 轴 | 左竖 + 下横，`--line-strong`，1px | 全尺寸带 `|H|` / `f` |
| 通带 | 矩形，`--flt-tone`，14% 填充 | 表示这段频率通过 |
| 曲线 | 2.2px，圆角端点，`--flt-tone` | 形状来自原文描述 |
| 标记 | 虚线 1px（陷波 `f0` / 晶体边界） | 只标位置，不标数值 |
| 双工 | 两个平台 + 中间下凹，`TX` / `RX` | 表示收发两段 |
| 晶体 | 窄平台 + 两条虚线 | 表示窄带 |
| 无障碍 | `aria-hidden="true"` + `focusable="false"` | 语义由卡片文本承担 |

- 每条曲线都有可见的「示意」口径：图例、卡片 key、面板脚注、数据契约四处一致。
- 不在曲线上写 `-3 dB`、`f₀ = …`、`BW = …` 或任何具体读数；`f0` 只作为位置标记。

### 5.4 动效

- 页面签名 `tools` 只影响路由过渡；本页没有自己的循环动画、没有滚动触发、没有 hover 位移。
- 入场只复用 `S9.attrI` 的 `--i` 序；`prefers-reduced-motion` 下按全站规则降级。
- 曲线是静态 SVG，不逐帧重绘；没有 `height` / `left` / `width` 动画。

### 5.5 无障碍

- 三个内容区块用 `<section aria-labelledby>` + `sr-only` h3；设计板诊断面板用 `F.panelHead`；矩阵 / 图例 / 覆盖条用 `role="list"`。
- 曲线 SVG `aria-hidden`；双工 `TX` / `RX` 是视觉辅助，语义在卡片整句里。
- 覆盖条每个 chip 有 `aria-label`；未点亮项明确写「四条要点未点名」。
- 状态不靠颜色单独承载：点亮 / 未点亮同时有实线 / 虚线、实心 / 灰点、文字说明。
- 本页无控件，因此没有 24×24 目标、焦点环或键盘顺序问题；页尾外壳的按钮沿用全站规则。

---

## 6. 与旧页的差异

### 6.1 逐项对照

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题，直接进两张卡 | 页头身份 + **六格曲线矩阵** + 4 项读数 + 三步读法 |
| 结构 | 器件类型表 → 选用要点清单 | **01 器件类型**（A 频率门 / B 专用）→ **02 选用要点**（4 场景 + 覆盖条） |
| 器件列表 | 6 行三列表，缩写与说明埋在行里 | **6 张曲线卡**：序号 / 名称 / 缩写 / 通阻曲线 / 原句 / 摘词 |
| 分组 | 无分组，6 行同权 | **3 频率门 + 3 专用器件**，两段组头 |
| 选型 | 4 条 bullet 同权重 | **4 张场景卡**：场景 / 器件 / 要防 / 原句 / 摘词 |
| 互指 | 两张卡彼此独立 | **4 / 6 覆盖条**把「哪些器件被要点点名」画出来 |
| 页尾 | 自测 + 相关主题 | 位置与行为不变，只标三题与三条 |
| 手机 | 560px 表放进 340px 盒，横向滚 220px | 单列卡片；曲线按容器缩放，**无横向滚动** |
| 视觉 | 通用知识页卡片流 | 仪器曲线语言：色块通带 / 曲线形状 / 原文摘词 |
| 能力 | 6 × 3 + 4 = 22 段 | **一条不多**：无搜索 / 筛选 / 详情 / 收藏 / 计算 / 存储 |
| 边界 | 未渲染 `FILTER_METRICS` / `FILTER_RESPONSES` | 仍不引入；只重排产品页现有 22 段 |

### 6.2 关键差异说明

1. **从「行」到「卡」**：旧表 6 行 × 37px，信息密度高但形状不可见；新卡每张约 288px（390 宽），
   用曲线换高度。桌面 1440 的器件区从 299px 变为 899px（含说明 / 图例 / 两组），读起来更像「器件册」。
2. **从「横向滚」到「纵向读」**：旧页 390 的 560px 表要向右滚 220px；新页 6 张单列卡片，
   每张完整显示曲线、整句与摘词，`scrollWidth = clientWidth`。
3. **从「四条子弹」到「四个场景」**：场景 18px，器件 chip 与「要防」同一张卡；读完四条就知道
   发射 / 竞赛 / 中继 / 接收各想到谁。
4. **从「名词」到「形状」**：低通 / 高通 / 带通 / 陷波 / 双工 / 晶体各有一条曲线；
   曲线不标数值，读者不会把它当成测量结果。
5. **页尾边界显式化**：自测块标「题库驱动 · 可空」，相关主题标「静态登记」；读者知道这两块由外壳追加。

### 6.3 高度与滚动

| 项 | 旧页 1440 | 新页 1440 | 旧页 390 | 新页 390 |
| --- | --- | --- | --- | --- |
| 页头 + 正文 | 631px | 2,164px | 634px | 5,130px |
| 器件区 | 299px | 899px | 299px（560px 宽） | 2,293px |
| 选型区 | 179px | 571px | 195px | 1,259px |
| 页尾位置 | 898px（自测 + 相关） | 263px（只标位置） | 1,074px | 530px |
| 横向溢出 | 0 | 0 | 0（表内滚 220px） | 0（无内滚） |

> 新页变长是**主动取舍**：旧页 390 的 634px 正文是靠 220px 横向滚动换来的；把表按 340px 重排会得到
> 1,210px 正文。新页 5,130px 是「6 张曲线卡 + 4 张场景卡」的代价，换来 22 段原文全部可见、无横向滚动。
> 如果评审更看重短页，可只把曲线屏高度从约 120px 压到 90px，或把 01 的两组改为并列 6 列桌面布局；
> 两种调整都不损失原文，属于后续可选。

---

## 7. 设计板落地

### 7.1 文件

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_filters.js` | 由 7 行骨架板**原位重建**为 534 行页面级板；板 ID 仍 `pg_filters`，不新增 JS 文件 |
| `docs/design/modern/s9/style/page-specific.css` | 新增 `.s9-flt-*` 段（约 1,160 行），不改通用组件与 token |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 增 `pg_filters`；注释同步 186 / 0 |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES` 增 `/filters`（`OVR-/filters`） |
| `docs/design/modern/s9-console-page-coverage.md` | §4.1 增 `/filters` 来源行；§6 行改为 `tools` / `OVR-/filters` / 页面级（原位重画）；计数 186 / 0 |
| `docs/design/modern/s9-console-design-spec.md` | §4.7 / §4.8 / §9 的 186 / 0 |
| `docs/design/modern/s9-console-design-structure.md` | 页面板 / 文件结构 / 注册表 / M14 的 186 / 0 |
| `docs/design/modern/s9-console-kit-mapping.md` | 186 条路由的板覆盖 186 / 0 |
| `docs/design/modern/s9-console-data-readiness.md` | 当前覆盖 186 / 0；历史日志追加本轮 |
| `docs/design/modern/s9-console-data-todo.md` | 2026-12-13 滤波器页落板记录 |
| `docs/design/modern/s9-filters-page-redesign.md` | 本文 |
| `docs/README.md` / `docs/README.en.md` | 页面覆盖矩阵的 186 / 0 |

### 7.2 注册与签名

- `S9.pages` 中 `pg_filters` 变为 `level: 'page'`、标题「滤波器与双工器」、`sig: 'tools'`、
  备注「设备 · 测量 / 设备工作台 / 页面级 · /filters」。
- 不新增 `PG_SIG_OVERRIDES`：设备族默认签名就是 `tools`，与 `interaction.rs` 的真实签名一致。
- 数据契约 `S9.routeDataContract('/filters', 'equipment')` 返回 `OVR-/filters` 登记的来源 / 可得状态 / 空态；
  契约面板显示「编译期静态数据 · 本地可得；页尾自测读本地题库」。

### 7.3 计数

- `S9.pages` 仍 **198**；本页使页面级 **102**（28 主路径 + 74 提升）、骨架 **84**。
- 撰写后同一工作区 `/electronics` 并行提升，当前运行时 **186 / 0**；本页相关文档口径以
  `constants.js` 与运行时为准。
- 板号 **119 / 198**。

### 7.4 类名

`.s9-flt-page` / `.s9-flt-head` / `.s9-flt-matrix` / `.s9-flt-mx` / `.s9-flt-curve` / `.s9-flt-readout` /
`.s9-flt-atlas` / `.s9-flt-group` / `.s9-flt-grid` / `.s9-flt-type` / `.s9-flt-select` / `.s9-flt-cover` /
`.s9-flt-sel` / `.s9-flt-after` / `.s9-flt-layouts` / `.s9-flt-contract` / `.s9-flt-changed` / `.s9-flt-family`。

所有 `.s9-flt-*` 只存在于设计板，不进入产品代码；产品落地时按 `docs/ui/*` 与 Kit 重写。

### 7.5 能力边界（明确不做）

- 不加搜索框、筛选、排序控件、收藏、已读、掌握度、进度存档；
- 不加详情页 / 抽屉 / 复制 / 分享 / 导出 / 打印 / 页内锚点；
- 不加外部链接、实时数据 / 刷新 / 在线状态；
- 不加滤波器计算器、元件值计算、频率插值、Q / 带宽计算或响应类型推荐；
- 不把 `FILTER_METRICS` / `FILTER_RESPONSES` 搬进本页（产品页没有渲染它们）；
- 不把 `/electronics`、`/meters`、`/transceiver` 的内容搬进本页；
- 不改产品页、core 数据、路由注册表、题库、i18n 词典或远程同步行为。

---

## 8. 验收清单

### 8.1 功能与数据

- [x] 6 条器件（名称 + 缩写 + 说明）与 4 条要点在板内逐字命中 core（22 段，0 差异，22 组唯一串）；
- [x] 页头计数 6 / 4 / 22 / 6 为真实集合长度与字段数，不是路径哈希；
- [x] 3 + 3 分组、响应曲线、场景键、摘词、4 / 6 覆盖读数均为可见标注的呈现派生，不改写任何读数；
- [x] 覆盖读数由器件名在四条原句里的子串匹配计算，高通 / 晶体保持未点亮；
- [x] `FILTER_METRICS` / `FILTER_RESPONSES` 的 8 个特征串在板内 0 命中；
- [x] 页尾只标自测 3 题与相关主题 3 条，不复制题目、不画假按钮；
- [x] 页面内 0 个 `<button>`；没有新增搜索 / 筛选 / 详情 / 输入 / 判分 / 收藏 / 存储 / 请求 / 外链 / 计算器；
- [x] 产品页与 `crates/core/src/filters.rs` 未改。

### 8.2 版式与无障碍

- [x] 1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 均 0 页面横向溢出（`scrollWidth = clientWidth`）；
- [x] 手机预览 360 / 390 / 480 均 `scrollWidth = clientWidth`（390 页面 366px 宽）；
- [x] 中文叶子 0 个 < 12px（运行时修正 65 个）；
- [x] axe（WCAG 2.1 AA）暗 / 亮 × 1440 / 390 均 0 违规；
      1440 暗有 13 处伪元素背景导致的 color-contrast `incomplete`、全局外壳 1 处
      `aria-valid-attr-value` `incomplete`，按规范不计；
- [x] 曲线 SVG `aria-hidden`；三个内容面板（01 / 02 / 页尾）有 `aria-labelledby` + `sr-only` h3；
- [x] 覆盖条未点亮项有文字标签与 `aria-label`，不只靠颜色；
- [x] 无控件，因此无 24×24 目标问题；无循环动画。

### 8.3 源码与设计板

- [x] `node --check` 通过（`pg_filters.js` / `core.js` / `constants.js`）；
- [x] `S9.pages.length = 198`；本页落板后页面级 / 骨架为 186 / 0（以运行时为准）；
- [x] `/filters` 精确落板到 `pg_filters`（签名 `tools`、级别 `page`、板头无「· 骨架」）；
- [x] 浏览器控制台 0 error / 0 pageerror；
- [x] `S9.routeDataContract('/filters', 'equipment')` 返回 `OVR-/filters` 登记的来源 / 可得状态 / 空态。

### 8.4 复核命令

```bash
# 设计板（从仓库根起服务，字体与公共资产才能 200）
python3 -m http.server 8089
# 打开 http://127.0.0.1:8089/docs/design/modern/s9-console-design.html#/pg_filters

# 语法 / 注册表 / 契约
node --check docs/design/modern/s9/src/pages/pg_filters.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
node -e "const {chromium}=require('./e2e/node_modules/playwright');(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await (await b.newContext()).newPage();await p.goto('http://127.0.0.1:8089/docs/design/modern/s9-console-design.html#/pg_filters',{waitUntil:'networkidle'});console.log(await p.evaluate(()=>({pages:S9.pages.length,page:S9.PAGE_LEVEL_COUNT,skel:S9.SKELETON_COUNT,hit:S9.pages.find(x=>x.id==='pg_filters'),contract:S9.routeDataContract('/filters','equipment').availability})));await b.close()})()"
```

---

## 9. 风险、取舍与后续

| 风险 / 取舍 | 说明 | 处理 |
| --- | --- | --- |
| 移动端变长 | 390 正文从 634px（横向滚）增至 5,130px | 代价换来 22 段全部可见、0 横向滚；若要更短，可压曲线屏或桌面 6 列，不损失原文 |
| 曲线被当成测量结果 | 页头矩阵与 6 张卡都有曲线 | 图例、卡片 key、面板脚注、数据契约四处写「示意」；不标频率 / 衰减 / 元件值 |
| 3 + 3 分组被当成 core 字段 | `FILTER_TYPES` 没有 group 字段 | 组头与脚注写明「按频率门 / 专用器件分组」；组内顺序照 core |
| 4 / 6 覆盖被当成推荐 | 覆盖条只说明哪些器件被要点点名 | 文案写「不补推荐、不排优先级」；覆盖由名称匹配计算 |
| 双工器曲线不等于天线共用 | 曲线画的是两段通带 | 卡片 key「两路共用」+ 原文「收发共用一根天线」保留；不画假天线图 |
| 页尾被当成页面内容 | 自测 / 相关由外壳追加 | 页尾标记「题库驱动 · 可空」「静态登记」；脚注写明不属于本页契约 |
| 设计板不是产品 | `s9-flt-*`、`OVR-/filters`、曲线 SVG 不进入产品 | 产品落地时按 `docs/ui/*` 与 Kit 重写；本文只提供设计口径 |
| 并行落板计数漂移 | `/electronics` 同批提升 | 本文按收尾后 186 / 0 记录；以 `constants.js` 为准 |

**后续可选（不在本次范围）**：

- 若产品决定给 `/filters` 做现代风落地，可把 01 的曲线卡屏高从约 120px 压到 90px，减少移动端长度；
- 若未来把 `FILTER_TYPES` / `FILTER_TIPS` 纳入更多语言，只需补 `data/knowledge-i18n/{en,es}/filters.json`，
  设计与数据契约不变；
- 若未来要讲品质因数、矩形系数、插入损耗、带内纹波或四类响应，应作为**新内容**单独评审
  （`FILTER_METRICS` / `FILTER_RESPONSES` 已在 core，但产品页未渲染），不能塞进本页的曲线卡。

---

## 10. 附：设计板文件与类名

| 文件 | 作用 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_filters.js` | 页面级板：数据快照、曲线 SVG、六格矩阵、3 + 3 曲线卡、4 场景卡、覆盖条、页尾位置、状态 / 版式 / 契约 / 改版 / 族级 |
| `docs/design/modern/s9/style/page-specific.css` | `.s9-flt-*` 样式段（页头 / 矩阵 / 曲线 / 读数 / 器件册 / 选型台 / 页尾 / 状态 / 版式 / 契约 / 断点 / 手机预览） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` + 186 / 0 计数注释 |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES['/filters']` 静态契约 |
| `docs/design/modern/s9-console-page-coverage.md` | `/filters` 行与 §4.1 来源；计数 |
| `docs/design/modern/s9-console-design-spec.md` | §4.7 / §4.8 / §9 的计数 |
| `docs/design/modern/s9-console-design-structure.md` | 页面板 / 文件结构 / 注册表 / M14 计数 |
| `docs/design/modern/s9-console-kit-mapping.md` | 186 条路由的板覆盖计数 |
| `docs/design/modern/s9-console-data-readiness.md` | 当前覆盖与历史日志 |
| `docs/design/modern/s9-console-data-todo.md` | 2026-12-13 滤波器页落板记录 |
| `docs/README.md` / `docs/README.en.md` | 设计文档索引 + 页面覆盖计数 |

**类名前缀**：`.s9-flt-page` / `.s9-flt-head` / `.s9-flt-matrix` / `.s9-flt-mx` / `.s9-flt-curve` /
`.s9-flt-readout` / `.s9-flt-atlas` / `.s9-flt-group` / `.s9-flt-grid` / `.s9-flt-type` / `.s9-flt-select` /
`.s9-flt-cover` / `.s9-flt-sel` / `.s9-flt-after` / `.s9-flt-layouts` / `.s9-flt-contract` / `.s9-flt-changed` /
`.s9-flt-family`。所有类名只存在于设计板，不进入产品。

---

<a id="landing"></a>

## 11. 产品落地记录（2026-12-28）

现代风 `/filters` 已按本方案落成 S9「滤波台」（FILTER BENCH）：页头（六格响应矩阵 + 三步读法索引）→ 4 项读数 → 01 器件类型 → 02 选用要点。像素风保留旧版「器件类型表 + 选用要点清单」（`pixel.rs`）。维度与设计板一致：无搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 计算 / 存储 / 请求，页内 0 个按钮；页尾「自测 3 题」与「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名徽标与页尾说明不进页面。

- **文件与划分**：`crates/app/src/pages/filters.rs` 拆为文件夹模块 `crates/app/src/pages/filters/`：`mod.rs` 按皮肤派发（`set_title("shell.filters-duplexers")`；现代风派发前调一次 `data::use_knowledge_i18n()`）；`pixel.rs`（`PixelFiltersPage`，旧版 `PageHeader` + 器件类型表 + 选用要点清单不变，自带 `data::use_knowledge_i18n()`）。现代风拆为 `crates/app/src/pages/filters/modern/` 的 14 个文件（10 个一文件一组件 + `mod.rs` / `labels.rs` / `tests.rs` 与 `page.rs` 视图壳）：`page.rs`（页头、读数与 01 同步挂载；02 包 `Deferred`，占位 `31rem`）、`head.rs`（`ModernInstrumentHead` + 导语 + `ModernReadPath::Steps` 三步读法）、`matrix.rs` / `matrix_cell.rs`（360px 六格响应矩阵，`role="list"`，迷你曲线不带轴标）、`curve.rs`（六种曲线标记 `curve_markup(kind, mini)` + `ResponsiveGlyph`）、`readouts.rs`（`ModernReadoutBand` `Measured` + 色序蓝 / 绿 / 金 / 紫）、`atlas_panel.rs` / `type_group.rs` / `type_card.rs`（01 说明 + 图例 + A 频率门 3 / B 专用 3 六张曲线卡）、`selection_panel.rs` / `coverage_bar.rs` / `select_card.rs`（02 说明 + 4 / 6 覆盖条 + 四张场景卡）、`labels.rs`（core 摘词 → 词条键映射与派生文案）。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentCounts::Groups` 3 组）、`ModernReadPath`（`Steps`）、`ModernReadoutBand`（`Measured` + `tones`）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`，两块面板都走默认 14px 正文内距）、`ResponsiveGlyph`（`fit_svg_geometry`，按盒子宽高比重绘）、`Deferred`、`TextValue`、`i18n::{t, tp}`、`data::{kt_tracked, use_knowledge_i18n}`、`util::set_title`、`kit::is_modern_at_mount()`、`ham_web_core::text::format_ordinal`。共享改动三处：`ResponsiveGlyph` 补 `focusable="false"`；`ModernReadoutBand` 改为所有版式都输出 `data-tone`，并新增可选 `list_label` 让任意版式带 `role="list"` / `aria-label` 与子项 `role="listitem"`（`80-instrument-parts.css` 的色序与版式规则改按 `data-layout` 匹配行内 / 堆叠并补紫 `violet` 一档，`Measured` 传列表名时不被换列规则影响；数字颜色由页面用 `--flt-ink` 按 `[data-tone]` 取）。未新增跨页通用组件。
- **数据口径与 core 派生**（`crates/core/src/filters.rs`，均有单测）：`FILTER_TYPES`（6 条 × 3 字段）与 `FILTER_TIPS`（4 条）仍是唯一事实（22 段原文不变，`FILTER_METRICS` / `FILTER_RESPONSES` 仍未渲染）；新增 `FILTER_GROUPS`（2 组：`gate` / `special`，含 `tone` / `name` / `en` / `hint`）、`FILTER_TYPE_META`（6 条：`group` / `tone` / 曲线形状键 `kind` / 短名 `short` + `short_en` / 曲线读法 `key` / 两枚摘词 `chips`）、`FILTER_SELECT_META`（4 条：`tone` / 场景 `scene` / 器件 `device` / 要防 `guard` / 摘词 `keys`）与 `filter_group_index` / `filter_group_indices` / `filter_group_count` / `filter_covered_indices` / `filter_covered_count` / `filter_segment_count`（6 × 3 + 4 = 22）。单测覆盖：分组与源顺序（3 / 3）、六个曲线键互不相同、12 枚摘词都是原句子串、要点的场景 / 器件 / 摘词 / 要防词都来自原句、覆盖读数由器件名子串匹配算出（`[0, 2, 3, 4]`，高通与晶体未点亮）。
- **i18n**：新增 66 条三语 `knowledge.flt-*` 词条（`i18n-pack` 重跑，zh / en / es 各 9,870 条）；复用 20 条既有词条（`shell.filters-duplexers`、`tools.low-pass-band-pass`、`tools.component-type`、`tools.selection-notes`、`knowledge.fl-count-devices`、`knowledge.low-pass`、`knowledge.high-pass`、`knowledge.band-pass`、`knowledge.dm-kind-count`、`exam.formula-item-count`、`knowledge.wspr-segment-count`、`knowledge.ai-readout-records`、`knowledge.af-readout-after`、`knowledge.pol-readpath-label`、`knowledge.fl-readpath-aria`、`knowledge.pt-readpath-select`、`knowledge.qcode-alias-sep`、`knowledge.dcm-fig-tag`、`tools.intermod-kind-harmonic`、`tools.signal-to-noise-ratio`）；核心 22 段原文仍走 `kt_tracked`（`data/knowledge-i18n/{en,es}/filters.json` 35 条不变）。计数（`6 器件` / `4 条选型` / `22 段文字`）、面板口径（`6 种 · 3 频率门 + 3 专用`、`4 条`）、读数小注与覆盖条底注都由 core 长度 / 集合派生，`tp` 处理 en / es 复数；中文场景词用「发射端」避免与 `rpg.attack` 的「发射」重复释义（全站中文释义唯一）。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/97-filters.css`（62 个 `md-flt-*` 类，`md-flt-page` 34 处声明），在 `kit.css` 注册；`09-page-head.css` 19 处网格页头页面名单 + 后缀名单 + 2 处计数名单、`12-instrument.css` 6 处页面名单加入 `.md-flt-page` / `.md-flt-title-en` / `.md-flt-count`（`/filters` 签名是 `Tools`，`interaction.css` 的 `read` 排除名单无需加入）；`80-instrument-parts.css` 读数色序限定行内 / 堆叠并补 `violet`；`instrument_head.rs` 仪器页清单 54 → 55；同步 `docs/ui/modern-classes.md`（5,998 → 6,060 个类，263 → 264 组）。断点归一化为 `(width >= 1024px)` / `(width < 1024px)` / `(width >= 720px) and (width < 1024px)` / `(width < 900px)` / `(width < 720px)` / `(width < 640px)` / `(width < 480px)`；标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 22）；组头提示在 `.md-flt-group-head` 内（分隔线在提示下方）；纯编号 / 缩写 / 英文小标按设计字号（9 / 9.5 / 10px），覆盖条标题取 `max(11px, var(--md-text-3xs))`（中文 12px），含汉字小字走 `--md-text-*`。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · TOOLS` / `NO INPUT · 只读` 签名徽标；导语去掉「页尾自测 3 题与相关主题 3 条由路由外壳追加；本页不接仪器…」的外壳与静态措辞，改写为「只做速查…」并指向 `/electronics`、`/meters`、`/transceiver`；删除 01 / 02 的来源 / 派生 / 逐字照录脚注（`FILTER_TYPES` / `FILTER_TIPS` / 不引入 `FILTER_METRICS` / `FILTER_RESPONSES`）与设计板专用面板；面板 meta 只留可读计数（`6 种 · 3 频率门 + 3 专用`、`4 条`）；图例与卡片保留读图提示（色块 = 通带、曲线 = 原文描述的形状（示意）、摘词 = 原句里出现的用途词；曲线只示意相对位置，不标频率、带宽与衰减量）；覆盖条底注改写为读者语言并由未点名器件名派生。
- **产品映射与取舍**：
  - **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 等宽后缀 / 3 组派生计数 / 副标题；导语与三步读法索引放 `children` 的 `.md-flt-head-main`；右栏 360px 为六格响应矩阵（`<1024` 落到读法索引之后铺满整宽，栏距 24px / `<720` 14px；`<480` 转 2 列 3 行）。矩阵 `role="list"` + 三语 `aria-label`，每格序号 `aria-hidden`、短名与缩写为可见文本；读图注在矩阵底部。
  - **响应曲线**：`.md-flt-curve` 原 `viewBox` 220×96；矩阵迷你版固定 44px 高（`ResponsiveGlyph` 按当前宽度重算 `viewBox` 宽度并横向重排网格、通带、曲线与标记，避免 `max-height` + `height: auto` 在缩窄后继续沿用宽屏 `viewBox`）；器件卡全尺寸 `height: auto`（比例恒定，保持 220×96，`<720` 铺满卡片内容宽由 `ResponsiveGlyph` 按容器重算 `viewBox` 宽度），都不加 `preserveAspectRatio="none"`；`vector-effect: non-scaling-stroke` 保住 2.2px 曲线与 1px 网格 / 轴线。颜色 `--flt-tone` 染线 / 图形（通带 14% 填充）、`--flt-ink` 染文字。
  - **4 项读数**：`ModernReadoutBand` 的 `Measured`（传 `list_label` 取 `knowledge.fl-readout-aria` 输出 `role="list"` + 三语 `aria-label` 与子项 `role="listitem"`；`<720` 2 × 2、`<480` 22px，与设计板一致），`tones` 指定 `蓝 → 绿 → 金 → 紫`；单位复用 `knowledge.dm-kind-count`（种）/ `exam.formula-item-count`（条）/ `knowledge.wspr-segment-count`（段文字）；标签复用 `tools.component-type` / `tools.selection-notes` / `knowledge.ai-readout-records`（原文条目）/ `knowledge.af-readout-after`（自测与相关）；第 2 格小注取四个场景词（`发射端 · 多机竞赛台 · 中继台 · 接收端`），第 4 格数值与小注由 `TOPIC_QUIZ_SIZE` 与 `related::RELATED['/filters']` 登记派生。
  - **01 / 02 面板**：两块都走 `ModernPanel` 默认四向 14px 正文内距；01 说明 + 三项图例（等宽 3 列铺满内容宽，`<640` 改单列）+ A / B 两组（`ol` 列表）3 列曲线卡（720–1023 单列横排卡、曲线屏左 220px；`<720` 单列纵排、曲线屏铺满卡片内容宽并随容器宽度重绘）——卡片序号 `aria-hidden`、名称 / 缩写 / 说明走三语，读法键在曲线屏右上角；02 说明 + 4 / 6 覆盖条（按器件名在要点原句里出现计算，`data-lit` 1 / 0、未点亮项虚线 + 灰点 + `aria-label` 后缀，不降低不透明度以免浅色对比度不足；6 / 3 / 2 列）+ 2 × 2 场景卡（`<900` 单列，左边框 2px 场景色，场景 18px、器件 chip、`要防` 标签、原文整句与摘词）。页面内 0 个按钮。
  - **设计板同步**：`.s9-flt-curve--mini` 从 `max-height: 44px` 改为 `height: 44px`（避免缩窄后沿用宽屏 `viewBox`）；`.s9-flt-type-fig` 去掉 `<720` 的 `max-width: 420px`（含手机预览的 `max-width: none` 规则），窄屏曲线屏随卡片铺满；`.s9-flt-cover-chips span` 去掉 `white-space: nowrap`、补 `line-height: 1.35` 与 `overflow-wrap: anywhere`；`[data-lit='0']` 去掉 `opacity: .55`（浅色对比度）；`.s9-flt-type-fig` 补 `box-shadow: var(--screen-shadow)`；`<720` 页头 `gap: 14px`（含手机预览）；`cargo make press-build` 重生成 `docs/design/pixel/press/s9-pages/filters.css`，`cargo make press-check` 通过（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）。其余产品与设计板差异为断点归一化（设计板 `max-width: 1024 / 900 / 720 / 640 / 480` → 产品 `(width < 1024px)` 等；读数带 `<720` 2 × 2 对设计板 `≤720`）与共享页头 / 读数带规则（标题 30 / 26 / 24px、读数 `<720` 2 × 2）。
  - **占位实测**：02 选用要点 `31rem`（496 ≤ 508.3px）；2026-12-28 开发构建三语 × 14 档（1440 / 1280 / 1024 / 1023 / 900 / 899 / 720 / 719 / 640 / 480 / 479 / 390 / 360 / 320px）实测记录于 [performance.md](../../engineering/performance.md) §2；`filters_modern.spec.ts` 用 `MutationObserver` 守首帧挂页头 / 读数 / 01、02 晚于首帧与首帧占位 `[496]`。
  - **页尾边界**：页尾自测 3 题（`/filters → 基础`）与相关主题 3 条仍由路由外壳追加，页面在 02 选用要点之后自然结束；无页面级动作 / 循环动画。
  - **验证结果（2026-12-28）**：见 §12.1（静态守卫 / clippy / 单测 / 开发服 e2e / `cargo make ci` 与体积）。

---

<a id="self-check"></a>

## 12. 落地自查与取舍（2026-12-28）

> 对象：相对 HEAD 的 `/filters` 现代风落地变更（`crates/app/src/pages/filters/`、`97-filters.css`、`crates/core/src/filters.rs`、三语词条、设计板与文档）。按 `s9-product-copy-cleanup.md` §5 自查清单与 `docs/ui/modern.md` 逐项过一遍；下列为刻意取舍与核对结论。

| 项 | 取舍 / 结论 | 依据 |
| --- | --- | --- |
| 页码计数 | 页头计数写作 `6 器件 · 4 条选型 · 22 段文字`（设计板 `22 段原文`）：沿用既有「段文字」计数词条，与其它仪器页一致 | `s9-product-copy-cleanup.md` §2 同类先例（`electronics` / `nvis` 等） |
| 读数标签 | 第 3 格用复用词条「原文条目」、第 4 格用「自测与相关」（设计板「原文」「外壳条目」）；数值与说明均由 core 集合 / `TOPIC_QUIZ_SIZE` / `RELATED` 派生 | 「外壳条目」属实现措辞；`s9-product-copy-cleanup.md` §1 改写口径 |
| 中文场景词 | 第 1 个场景写作「发射端」（设计板「发射」）：全站中文释义唯一，`发射` 已是 `rpg.attack` 的释义 | `i18n-check` 中文释义唯一守卫 |
| 覆盖条未点亮 | 产品与设计板都去掉 `opacity: .55`，只保留虚线边框 + 灰点 + `aria-label` 后缀 + 底注说明：浅色主题下 55% 透明会把文字对比度压到 4.5:1 以下（设计板与 press 快照已同步） | `docs/ui/modern.md` §6 对比度；axe 暗 / 亮 × 1440 / 390 与 en 实测 0 违规 |
| 迷你曲线高度 | 设计板 `.s9-flt-curve--mini` 的 `max-height: 44px` 改为 `height: 44px`，产品与设计板同步；矩阵每格内容宽 ≥ 100.8px，44px 高在全部档位都不超过自然比例高度 | `ResponsiveGlyph` + `fit_svg_geometry` 以盒子宽高比换算 `viewBox`；`max-height` + `height: auto` 会在缩窄后沿用宽屏 `viewBox` 越缩越小 |
| 断点归一化 | 设计板 `max-width: 1024 / 900 / 720 / 640 / 480` → 产品 `(width < 1024px)`、`(width >= 720px) and (width < 1024px)`、`(width < 900px)`、`(width < 720px)`、`(width < 640px)`、`(width < 480px)`；标题沿用共享仪器页 30 / 26 / 24px | `docs/ui/modern.md` §3 断点白名单；`check-structure` 断点守卫 |
| 读法索引 / 读数带 | 三步读法走共享 `ModernReadPath::Steps`（`<720` 3 列并收起可见标签）；4 项读数走共享 `Measured`（`<720` 2 × 2、`<480` 22px） | 共享组件约定；e2e 已逐档断言 |
| 共享组件改动 | `ResponsiveGlyph` 补 `focusable="false"`；`ModernReadoutBand` 所有版式都输出 `data-tone`、新增可选 `list_label`（任意版式可带 `role="list"` / `aria-label` / `role="listitem"`，行内 / 堆叠不传时行为不变）；`80-instrument-parts.css` 色序与版式规则改按 `data-layout` 匹配行内 / 堆叠并补 `violet`（其它版式的计算样式不变） | 设计板曲线 SVG 要求 `aria-hidden` + `focusable="false"`；设计板读数带为 `role="list"`；紫档可供后续页面复用；全站 `i18n` 与 `modern_ui` 不受影响 |
| 01 图例铺满 | 三项图例改等宽 3 列网格（随容器铺满面板内容宽，`<640` 单列）；设计板同步并重生成 press 快照 | `s9-console-design-spec.md` §3.8「卡片变宽的图例行铺满内容宽」；e2e 三语 × 13 档断言列数与第三项位置 |
| 01 分组头提示 | 提示在 `.md-flt-group-head` 内、底边框在提示下方（与设计板一致）；纯编号 / 缩写 / 英文小标按设计 9–10px，覆盖条标题 `max(11px, var(--md-text-3xs))`（中文 12px） | 设计板 `pg_filters.js:272-279`、`page-specific.css:55594-55628`；e2e 断言组头结构 |
| 读数带列表语义 | `ModernReadoutBand` 传 `list_label=knowledge.fl-readout-aria`，Measured 也有 `role="list"` / `aria-label` / 子项 `role="listitem"`；版式规则按 `data-layout` 匹配 | 设计板 `pg_filters.js:344`；其它 Measured 页不传 `list_label`，行为与样式不变 |
| 页尾与按钮 | 页尾自测 3 题与相关主题 3 条仍由路由外壳追加；`.md-flt-page` 内 0 个 `<button>`，无存储 / URL / 请求；`inner_html` 仅静态曲线标记 | 方案 §7.5 能力边界；设计板无页级操作 |

### 12.1 落地验证（2026-12-28）

- **静态守卫**：`cargo fmt --all --check`、`cargo make check-ui`（圆角 token 一度报 `border-radius: 2px`，已改 `var(--md-r-xs)`）、`cargo make check-structure`（6,060 个 `md-*` 类与索引一致、断点白名单、文档内链、字典挂载）、`cargo make i18n-pack` 与 `cargo make i18n-check`（三语各 9,870 条、中文释义唯一、无死条目、占位符与复数合法；`flt-cover-foot` / `flt-readout-source-sub` 的 en / es 复数变体已补齐）、`cargo make e2e-check`（495 条 journey）、`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致，含重生成的 `s9-pages/filters.css`）通过。
- **clippy 与单测**：`cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-core --lib filters::` 4/4；`cargo test -p ham-web-app filters` 5/5。
- **行为验证（开发服 3000）**：按 [`testing.md`](../../engineering/testing.md) ① 把 `data/knowledge-i18n/{en,es}/*.json` 合并进 `target/dev-dist/data/knowledge-i18n/` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/filters_modern.spec.ts --workers=1` **13/13**（结构 / 曲线重绘 / 原地切换语言 / Deferred 分批挂载与占位 / 三语 × 13 档版式 / 5 组 axe / 像素风冒烟）；`table_names.spec.ts` 中 `/filters` 的断言（已移入 `pixelOnly`）全部通过。同时观察到 `table_names.spec.ts`「现代风 通联统计：窄屏日历可横滚」在 HEAD 即失败（`.md-cal-week` 高 89px ≠ 95px，热图列间距 2px 与测试期望 3px 不一致，与本次改动无关，未在本次范围内改动）。
- **终检与体积**：`cargo make ci` **通过**（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。实测：主包 wasm raw 13,510,974 → **13,541,610 B（+30,636 B）**、br 3,361,651 → **3,369,998 B（+8,347 B ≈ +8.2 KiB）**；样式表 raw 1,933,534 → **1,949,869 B（+16,335 B）**、br 159,351 → **160,256 B（+905 B ≈ +0.88 KiB）**；JS 胶水 br 16,809 → **16,801 B（−8 B）**；`sw.js` br 5,257 → **5,280 B（+23 B）**；`decode-worker.js` br 2,896 B 不变；解码 Worker 单项最大 mfsk-worker wasm br 53,906 B、thor-worker 胶水 br 4,390 B 不变。预算上限不变（wasm 3,380,000 B 余 10,002 B ≈ 0.30% / 样式表 161,000 B 余 744 B ≈ 0.46%）；`perf-budget.json` 基线、[performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步。

---

<a id="refactory-review"></a>

## 13. 审核与修复追踪（2026-12-28）

> 对象：相对 HEAD 的 `/filters` 现代风落地变更（`pages/filters/modern/`、`97-filters.css`、`crates/core/src/filters.rs`、三语词条、设计板与文档）。独立审核一轮 + 用户补充反馈（700px 图例 / 曲线屏未铺满）：结构 / 数据 / 清理 / 复用 / 安全通过；发现 0 项 P1、5 项 P2、4 项 P3，全部修复。状态：`已修` / `已登记`。

| ID | 级别 | 类别 | 位置 | 问题 | 判定依据 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FLT-R1 | 中 | 未登记偏离原型 / 设计板同步 | `pages/filters/modern/type_group.rs`、`97-filters.css` `.md-flt-group-head` / `.md-flt-group-hint` | 01 分组把 `.md-flt-group-hint` 放在 `.md-flt-group-head` 外，底边框插在标题行与提示之间；设计板提示在 `group-head` 内（`flex-basis: 100%`），底边框在提示下方。dev 服实测 `head.bottom=165.2 < hint.top=169.2` | 设计板 `pg_filters.js:272-279`、`page-specific.css:55594-55628`；`AGENTS.md` 双向同步硬规则 | hint 移入 `.md-flt-group-head`；`.md-flt-group-hint` 改 `flex-basis: 100%` 并去掉 `margin-top`；`filters_modern.spec.ts` 断言 `.md-flt-group-head > .md-flt-group-hint` 2 个、组下直接子项 0 个 | 已修 |
| FLT-R2 | 中 | 未登记偏离原型 / 设计板同步 | `docs/design/modern/s9/style/page-specific.css`、`docs/design/pixel/press/s9-pages/filters.css`、本方案 §11 / §12 | 设计板与产品四处不一致：未点亮覆盖 chip 设计板仍 `opacity: .55`（产品已删，落地记录却写已去掉）；`<720` 页头栏距产品 14px / 设计板 24px；覆盖 chip 产品可折行 / 设计板 `white-space: nowrap`；器件卡曲线屏产品有 `--md-screen-shadow` / 设计板无 | `AGENTS.md` 双向同步硬规则、`s9-console-design-spec.md` §10.2、`docs/ui/modern.md` §5.4 | 设计板 `.s9-flt-cover-chips span` 去 `nowrap`、补 `line-height: 1.35` 与 `overflow-wrap: anywhere`；`[data-lit='0']` 去 `opacity`；`.s9-flt-type-fig` 补 `box-shadow: var(--screen-shadow)`；`<720` 与手机预览补 `.s9-flt-head { gap: 14px }`；`cargo make press-build` 重生成 press 快照并 `press-check` 通过；§11 / §12 记录同步 | 已修 |
| FLT-R3 | 中 | 规范 / 门禁 | `perf-budget.json`、`docs/engineering/performance.md` §5、本方案 §12.1 | `cargo make ci` 未跑（「终检与体积待补」）；`perf-budget.json` 与 `performance.md` §5.1 / §5.2 缺本页体积基线与记录（样式表余量仅 1,649 B） | `AGENTS.md` 提交前门禁；`docs/engineering/performance.md` §5.2 流程 | 运行 `cargo make ci`，同步 `perf-budget.json` 基线与 `performance.md` §5.1 / §5.2 记录；结果见 §13.1 | 已修 |
| FLT-R4 | 低 | 规范 / 注释 | `pages/filters/modern/coverage_bar.rs:5` | 模块注释仍写未点亮 chip「半透明」，与去掉 `opacity: .55` 的实现和设计板不符 | 本方案 §12；`97-filters.css` `.md-flt-cover-chips span[data-lit='0']` | 注释改为「虚线边框 + 灰点 + `aria-label` 后缀」 | 已修 |
| FLT-R5 | 低 | 无障碍 / 未登记偏离 | `kit_modern/instrument_parts/readout_band.rs`、`pages/filters/modern/readouts.rs`、`80-instrument-parts.css`、`filters_modern.spec.ts` | 设计板读数带为 `role="list"` + `aria-label="本页规模读数"`；共享 `ModernReadoutBand` 仅行内 / 堆叠输出列表语义，Measured 无 `role` / 无障碍名 | 设计板 `pg_filters.js:344`；`docs/ui/modern.md` §6 | `ModernReadoutBand` 新增可选 `list_label`（任意版式输出 `role="list"` + `aria-label` + 子项 `role="listitem"`）；本页传 `TextValue::i18n("knowledge.fl-readout-aria")`；`80-instrument-parts.css` 的 `[role='list']` 版式 / 样式规则改按 `:is([data-layout='inline'], [data-layout='stacked'])` 匹配，其它页不传 `list_label` 时 DOM 与计算样式不变；e2e 断言 `role="list"`、`aria-label` 与 4 个 `listitem` | 已修 |
| FLT-R6 | 低 | 规范 / 样式细差 | `97-filters.css` `.md-flt-matrix-head .md-mono` / `.md-flt-mx-no` / `.md-flt-mx-en` / `.md-flt-group-en` / `.md-flt-type-abbr` / `.md-flt-cover-title` / `.md-flt-cover-value i` | CSS 头注释称「纯编号 / 缩写 / 微型等宽标签按设计字号」，实际多处走 token 或被抬大：缩写 `--md-text-2xs`（zh 13 / en 11 vs 设计 10）、矩阵头小标 3xs（en 10 vs 设计 12）、`mx-no` 10 vs 9.5、`mx-en` 10 vs 9、`group-en` 10 vs 9.5、覆盖条标题 en / es 10 vs 设计 11、`/ 6` 3xs（zh 12 vs 设计 10） | 设计板 `page-specific.css:55388-55410、55609-55618、55655-55674、55754-55778`；`docs/ui/modern.md` §2.6 | 矩阵头删 `.md-mono` 覆盖（继承 12px / .04em）；`mx-no` 9.5px、`mx-en` 9px、`group-en` 9.5px、`type-abbr` 10px、`cover-value i` 10px；覆盖条标题 `max(11px, var(--md-text-3xs))`（中文 12px）；含汉字小字仍走 `--md-text-*` | 已修 |
| FLT-R8 | 中 | 未登记偏离 / 图例布局 | `97-filters.css` `.md-flt-legend`、设计板 `page-specific.css` `.s9-flt-legend`、`filters_modern.spec.ts` | 700px 时 01 器件类型的三项图例按内容宽度聚在左侧（实测 700px 图例容器 622px、内容止于 498px），没有铺满容器；设计板同样用 `flex-wrap` 聚左 | `s9-console-design-spec.md` §3.8「卡片变宽后图例行铺满内容宽：2–3 项图例改用等宽网格或同行 `space-between`」 | 产品与设计板 `.md-flt-legend` / `.s9-flt-legend` 改 `grid-template-columns: repeat(3, minmax(0, 1fr))`，`<640` 与手机预览改单列；`press-build` 重生成快照、`press-check` 通过；e2e 断言 3 项列数与第三项位置 | 已修 |
| FLT-R9 | 中 | 未登记偏离 / 图形未铺满 | `97-filters.css` `.md-flt-type-fig`、设计板 `page-specific.css` `.s9-flt-type-fig`、`filters_modern.spec.ts` | `<720` 曲线屏保留 `max-width: 420px`：700px 时卡片内容宽 622px、曲线屏仅 420px，右侧空白 176px，SVG 未按容器宽重绘占满 | `docs/ui/modern.md` §3「页头右栏与窄屏示意」；设计板同源规则；用户反馈 | 产品与设计板去掉 `<720` 的 `max-width: 420px`（删手机预览冗余 `max-width: none`），`.md-flt-type-fig` `align-self: stretch` 铺满卡片内容宽，`ResponsiveGlyph` 按新盒子重绘；`press-build` 重生成快照；e2e 窄屏断言曲线屏宽 = 卡片宽 − 26px | 已修 |
| FLT-R7 | 低 | 测试 | `e2e/tests/filters_modern.spec.ts` | 分组头结构（hint 与分隔线）与读数带列表语义没有断言，FLT-R1 / R5 曾未被测试抓到 | 写用例约定「断言要能抓旧 bug」 | `expectAtlasPanel` 补组头 hint 父级结构断言；`expectReadouts` 补 `role="list"` / `aria-label` / `listitem` 断言 | 已修 |

### 13.1 修复后验证（2026-12-28）

- **静态守卫**：`cargo fmt --all --check`、`cargo make check-ui`、`cargo make check-structure`（6,060 个 `md-*` 类与索引一致、断点白名单、文档内链）、`cargo make i18n-pack` / `cargo make i18n-check`（三语各 9,870 条，本轮未增删词条）、`cargo make e2e-check`（495 条 journey）、`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）通过。
- **clippy 与单测**：`cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-core --lib filters::` 4/4；`cargo test -p ham-web-app filters` 5/5。
- **行为验证（开发服 3000）**：重新合并 `data/knowledge-i18n/{en,es}/*.json` 到 `target/dev-dist/data/knowledge-i18n/` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/filters_modern.spec.ts --workers=1` **13/13**（含新增的分组头结构断言与读数带 `role="list"` / `aria-label` / 4 个 `listitem` 断言）；`table_names.spec.ts -g "filters"` **1/1**（像素风 `/filters` 已移入 `pixelOnly`）。`table_names.spec.ts`「现代风 通联统计：窄屏日历可横滚」在 HEAD 即失败（`.md-cal-week` 高 89px ≠ 95px，热图列间距 2px 与测试期望 3px 不一致），与本次改动无关，不在本次范围。
- **终检与体积**：`cargo make ci` **通过**（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。实测：主包 wasm raw 13,510,974 → **13,541,610 B（+30,636 B）**、br 3,361,651 → **3,369,998 B（+8,347 B ≈ +8.2 KiB）**；样式表 raw 1,933,534 → **1,949,869 B（+16,335 B）**、br 159,351 → **160,256 B（+905 B ≈ +0.88 KiB）**；JS 胶水 br 16,809 → **16,801 B（−8 B）**；`sw.js` br 5,257 → **5,280 B（+23 B）**；`decode-worker.js` br 2,896 B 不变；解码 Worker 单项最大 mfsk-worker wasm br 53,906 B、thor-worker 胶水 br 4,390 B 不变。预算上限不变（wasm 3,380,000 B 余 10,002 B ≈ 0.30% / 样式表 161,000 B 余 744 B ≈ 0.46%）；`perf-budget.json` 基线、[performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步。

### 13.2 已核对通过项（无需修改）

- **1:1 结构与数据**：页头眉标 / 后缀 / 3 组派生计数 / 导语 / 三步读法、360px 六格矩阵（3 × 2，`<480` 2 × 3）、六条曲线几何与轴标（路径 / 通带 / 标记 / 文字与 `pg_filters.js` 逐条一致）、4 项读数色序 蓝 / 绿 / 金 / 紫、01 图例与 A / B 分组 3 + 3 曲线卡、02 4 / 6 覆盖条与四张场景卡、22 段原文逐字与 core 常量同源。
- **设计期说明清理**：三语可见正文无签名徽标 / 数据契约 / 版式状态 / 族级参考 / 页尾位置 / 逐字照录 / 呈现派生 / 路由外壳 / `FILTER_TYPES` / `FILTER_TIPS` 等；保留读图提示、统计口径、`原文摘词` / `要防` 读法标签，符合 `s9-product-copy-cleanup.md`。
- **复用与代码质量**：复用 `ModernInstrumentHead` / `ModernReadPath` / `ModernReadoutBand` / `ModernPanel` / `ResponsiveGlyph` / `Deferred` / `TextValue` / `kt_tracked`；一文件一组件；页面无硬编码中文；无存储 / URL / 请求，`inner_html` 仅静态曲线标记；core 分组 / 元数据 / 覆盖派生均有单测；像素风只拆文件与改名。
- **共享规则**：`09-page-head.css` / `12-instrument.css` / `80-instrument-parts.css` 名单与口径同步；`ModernReadoutBand` 的 `data-tone` 与 `list_label` 对其它页面计算样式无回归；`modern-classes.md` 6,060 类；设计板与 press 快照一致。
