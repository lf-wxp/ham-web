# S9 · 天线分析仪与史密斯圆图页重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品落地**。描述 `/antenna-analyzer`（页面标题「天线分析仪与史密斯圆图」，注册表标题「天线分析仪」，副标题
> 「NanoVNA · 阻抗测量 · 驻波比判断」）在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板 `pg_antenna_analyzer`
> （`docs/design/modern/s9/src/pages/pg_antenna_analyzer.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-anz-*` 段），
> 现代风产品页已按 §10 落成 S9「分析仪测量台」（`crates/app/src/pages/antenna_analyzer/`），像素风保留旧版 `KnowledgePage`
> （`pixel.rs`：3 行工具表 + 4 条圆图概念 + 4 条测量应用 + 4 条要点）。产品审核与验证见 §11。
> **功能基线**：`crates/app/src/pages/antenna_analyzer.rs`、`crates/core/src/antenna_analyzer.rs::{ANALYZER_TOOLS, SMITH_CONCEPTS,
> ANALYZER_USES, ANALYZER_TIPS}` 与路由外壳的**现行全部功能**——
> 3 行测量工具（名称 / 类型 / 说明）、4 条史密斯圆图概念（术语 / 说明）、4 条测量应用（名称 / 说明）、4 条使用要点；
> 页尾「自测 3 题」（`/antenna-analyzer → 天线`）与「相关主题」**3 条**（天线调试 / 测量仪表 / 天线建模）。
> 逐项对照见 §1.1、§4 与 §7。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-anz-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/antenna-analyzer` 原先由 7 行的**路由骨架板**承接；本次把骨架**原位重画**为页面级板 `pg_antenna_analyzer`
> （`key: 'equipment'`、签名 `tools`、数据契约 `OVR-/antenna-analyzer`）。产品 `PageSignature` 是 `Tools`
> （`crates/core/src/interaction.rs` 的 `/antenna-analyzer` 在 `Self::Tools` 分支），与注册表族 `equipment` 的默认签名一致，
> 因此**不需要** `PG_SIG_OVERRIDES`。
> 本次把 `pg_antenna_analyzer` 加入 `PROMOTED_PAGE_BOARDS`；本页落板后页面级 **186** / 骨架 **0**。撰写后同一工作区有 `/vna` 并行提升，当前运行时为页面级 **186** / 骨架 **0**（`S9.pages` 仍 **198**，规格 / 组件板 12）；计数以 `constants.js` 与运行时为准。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）；产品规范以 [`docs/ui/modern.md`](../../ui/modern.md) 为准。
> 产品落地记录与验证见 §10 / §11。

---

## 0. 结论速览

把「一张工具表 + 三组等权文本」改成一座**分析仪测量台（ANALYZER BENCH）**：

1. **页头先把「这台仪器看什么」画出来，而不是先读四条概念**。左侧是身份（标题 / 英文 / 「3 工具 · 4 概念 · 4 应用 · 4 要点 · 29 段原文」/
   副标题 / scope / 四步读法 / 3 枚 tag），右侧是一张 360px 宽的**史密斯盘**：220×200 的 Γ 平面小图 + 四条概念图例，
   图下直接写「只画 Γ 平面与四个概念的位置；不标测量阻抗、驻波读数或仪器型号」。
2. **页头下方 4 项读数把页面规模固定下来**：3 类工具（VNA / 天分仪 / 驻波表）/ 4 条圆图概念
   （圆图 / 圆心 / 等驻波圆 / 感性与容性）/ 4 条测量应用（谐振 / 带宽 / 性质 / 馈线）/ 4 条使用要点
   （先校准 / 远离金属 / 边调边扫 / 选带宽）。
3. **01 把 3 行工具表改成三张仪表卡**。NanoVNA、天分仪、驻波表各占一张卡：类型、原文说明、一条「原文读数」
   （`S11 / 驻波比 / 阻抗 / 史密斯圆图`、`驻波比 / 谐振频率`、`正反向功率 / 匹配状态`）、一条「选型」提示与一张仪器小图；
   三张卡的「原文读数 / 选型」行底部对齐，卡下一条选型结论只摘原文用途。
4. **02 把 4 条圆图概念改成一张大圆图 + 四行概念**。左图右文：圆图上用 01–04 标记圆图、圆心、等驻波圆、上半感 / 下半容；
   右侧四条原文逐字保留；图下的读法顺序把「先看圆心 → 再看离圆心的距离 → 最后看上半 / 下半」压成四枚 chip。
   等电阻圆、等电抗弧与 3 圈等驻波圆都是 Γ 平面几何，**不标任何测量阻抗或 SWR 数值**。
5. **03 把 4 条测量应用放进一张扫频图**。曲线最低处 = 谐振点，低于 `2:1` 的一段 = 可用带宽；右侧四条应用
   （找谐振点 / 看带宽 / 判阻抗性质 / 验证馈线）原文照录，每条只加一条从原文摘出的读法。扫频图不标频率与驻波读数。
6. **04 把 4 条要点改成四行测量条件**。01 先校准（SOL）/ 02 远离金属（位置）/ 03 边调边扫（修剪）/ 04 选带宽（干扰）：
   每行是「编号 + 短标签 + 原文整句 + 一张只画本行关系的小图」，不加勾选框、进度或测量步骤。
7. **能力一条不多**。仍是 3 行工具 × 3 字段 + 4 概念 × 2 + 4 应用 × 2 + 4 条要点 = **29 段原文**；页尾仍是外壳追加的
   3 题自测 + 3 条相关主题。不新增搜索、筛选、排序、收藏、已读、详情抽屉、复制、分享、导出、打印、仪器型号库、校准向导、
   扫频数据输入、阻抗计算、匹配网络求解或第二个题库。页面不读存档、不写 URL、不发请求。

一句话：**从「先读三行表、再读四组定义」变成「先看一张史密斯盘，再按仪表卡认工具、按圆图读匹配、
按扫频量天线、按四条条件确认读数可信」——原文仍是唯一事实，圆图、仪表小图、扫频图与短标签只负责让人更快找到那一条。**

> **实测口径**（详见 §1.2、§6.4 与 §8）：
> - 旧页现代风 1440×1000：文档 **2,447px**；四块正文面板 **256 / 255 / 255 / 243px**；自测 **823px**（随抽题变化）；
>   相关主题 **101px**；横向溢出 **0**。
> - 旧页现代风 390×844：文档 **3,154px**；四块正文 **283 / 450 / 386 / 307px**；自测 **1,077px**；相关主题 **101px**；横向溢出 **0**。
> - 旧页像素风（默认）1440：文档 **2,104px**；四块正文 **189 / 197 / 197 / 185px**；自测 **794px**；相关主题 **113px**；
>   横向溢出 **0**。390：文档 **2,732px**；四块正文 **225 / 389 / 317 / 233px**；自测 **956px**；相关主题 **113px**；横向溢出 **0**。
> - 新设计板 `pg_antenna_analyzer` 1440：页面板 **1,114 × 5,700px**；页头 **297px**；读数 **88px**；01 工具 **467px**；
>   02 圆图 **690px**；03 应用 **564px**；04 要点 **556px**；05 页尾 **251px**；内容合计（页头至页尾）**2,913px**；
>   版式 **282px**；状态 **620px**；契约 **1,057px**；改版对照 **382px**；族级 **244px**；横向溢出 **0**。
> - 手机预览 390：屏内页面 **342 × 10,673px**；页头 **779px**；读数 **209px**；01 **1,231px**；02 **1,065px**；
>   03 **992px**；04 **995px**；05 **548px**；内容合计 **5,819px**；`scrollWidth = clientWidth`，**0 横向溢出**。
> - 1280 / 1024 / 900 / 721 / 720 / 640：页面宽 **954 / 698 / 586 / 643 / 642 / 562px**；页面高
>   **5,967 / 7,767 / 8,846 / 8,666 / 9,037 / 9,423px**；全部横向溢出 **0**。
> - 手机预览 480 / 390 / 360：页面宽 **432 / 342 / 312px**；页面高 **10,026 / 10,673 / 10,949px**；屏内
>   `scrollWidth = clientWidth`，全部 **0 横向溢出**。
> - **内容高度对照**：1440 新内容 **2,913px** vs 旧页文档 **2,447px**（**+19%**）；390 新内容 **5,819px** vs 旧页文档 **3,154px**
>   （**+85%**）。增长来自史密斯盘、三张仪表卡、大圆图、扫频图与四张小图；旧页原有的 **29 段原文仍逐字保留**，
>   没有换成概括。板专用面板（状态 / 版式 / 契约 / 改版 / 族级）不计入内容对照。
> - 本次验证：`node --check` 通过（`pg_antenna_analyzer.js` / `core.js` / `constants.js`）；29/29 段 core 原文在板内**逐字命中**；
>   3/3 相关主题落到存在的板；`S9.pages.length = 198`、页面级 **186** / 骨架 **0**（本页 +1，`/vna` 并行 +1）；`/antenna-analyzer` 精确落板到
>   `pg_antenna_analyzer`（签名 `tools`、级别 `page`）；1440–360 十档 **0 横向溢出**；
>   暗 / 亮 × 桌面 / 手机预览四档 axe（WCAG 2.1 AA，作用域 `.s9-anz-page`）**0 违规**；中文叶子 **0 个 < 12px**
>   （设计板 `enforceMinFont` 兜底后）；控制台 **0 error / 0 pageerror**。**未跑产品构建、产品 e2e 与真机。**

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 区块 | 现行内容 | 字段数 | 数据来源 |
| --- | --- | --- | --- |
| 页头 | 标题「天线分析仪与史密斯圆图」；副标题「NanoVNA · 阻抗测量 · 驻波比判断」 | 2 | `data/i18n/{zh,en,es}/shell.json` 的 `shell.antenna-analyzers-title` 与 `knowledge.json` 的 `knowledge.nanovna-impedance-measurement-swr` |
| 测量工具 | 3 行 × 3 列：名称 / 类型 / 说明 | 9 | `ham_web_core::antenna_analyzer::ANALYZER_TOOLS` |
| 史密斯圆图概念 | 4 条：术语 / 说明 | 8 | `ham_web_core::antenna_analyzer::SMITH_CONCEPTS` |
| 测量应用 | 4 条：名称 / 说明 | 8 | `ham_web_core::antenna_analyzer::ANALYZER_USES` |
| 使用要点 | 4 条 | 4 | `ham_web_core::antenna_analyzer::ANALYZER_TIPS` |
| 页尾自测 | 路由外壳 `TopicQuiz`：`/antenna-analyzer → 天线`，A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答 / 答对，可「换一组」 | 3 | `topic_quiz::TOPIC_TOPS` + 本地题库；可空 |
| 页尾相关 | 路由外壳 `RelatedTopics`：**3 条**（天线调试 / 测量仪表 / 天线建模） | 3 | `core::related::RELATED` |
| 站内搜索 | `core::search` 以 3 个工具三元组 + 4 条概念 + 4 条应用 + 4 条要点入索引（共 **15 条**），落到 `/antenna-analyzer` | 15 | 搜索是外壳能力，本页不画搜索框 |
| 多语言 | **29 段**正文（其中 28 条中文挂 `kt_tracked`，`NanoVNA` 为型号不译）；标题 / 副标题与四个区块标题走 `t()` | 29 | `data/knowledge-i18n/{en,es}/antenna_analyzer.json`（28 条）+ `data/i18n` |
| 加载 / 空 / 错误 | 四组均为编译期常量；无请求 | — | 无骨架屏 |
| URL / 存储 | 页面不写 URL、不落盘、不发请求 | — | 刷新回到默认 |
| 页尾溯源 | **没有**：`AntennaAnalyzerPage` 只挂 `KnowledgePage` / `TableSection` / `ConceptsSection` / `BulletSection` | — | 无 `ProvenanceNote` |

> **基线口径**：本页是「3 行工具表 + 4 条圆图概念 + 4 条测量应用 + 4 条要点」的**只读静态速查**。
> 它**没有**列表 / 筛选 / 排序 / 收藏 / 已读 / 掌握度 / 进度存档 / 详情页 / 抽屉 / 复制 / 分享 / 导出 / 打印 / 仪器型号参数 /
> 校准步骤 / 扫频数据输入 / 阻抗计算 / 匹配网络求解或第二个题库；也没有页内锚点。
> `/antenna-analyzer` 有自测与相关主题（属于外壳），设计板只标位置与行为，不复制题目。
> 页面正文来自 `crates/core` 的编译期常量；`analyzer_data_populated` 断言 3 工具 / 4 概念 / 4 应用 / 非空要点。

### 1.2 现状实测

旧页在 3000 端口产品页实测（`ui:uiStyle` = `modern` / `pixel`；自测题目每次随机，自测与文档总高会随抽题变化）：

| 视口 | 风格 | 文档高 | 四块正文高 | 自测 | 相关主题 | 横向溢出 |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 现代风 | 2,447 | 256 / 255 / 255 / 243 | 823 | 101 | 0 |
| 390 | 现代风 | 3,154 | 283 / 450 / 386 / 307 | 1,077 | 101 | 0 |
| 1440 | 像素风 | 2,104 | 189 / 197 / 197 / 185 | 794 | 113 | 0 |
| 390 | 像素风 | 2,732 | 225 / 389 / 317 / 233 | 956 | 113 | 0 |

### 1.3 八个问题

1. **标题承诺了史密斯圆图，页面却没有图**。四条概念只有文字，读者看不到圆心、等驻波圆、上半感 / 下半容在圆上的位置；
   这是本页最明显的「内容与标题不匹配」。
2. **三行工具表看不出三种测量位置**。VNA 看 S11 与全参数、天分仪扫驻波与谐振、驻波表串在馈线里看正反向功率，
   旧页把三种不同用途压成同一张 3×3 表，扫读时没有「什么时候用哪台」的提示。
3. **四条圆图概念同权排成两列网格**。「圆图 / 圆心 / 等驻波圆 / 感性与容性」是四个几何位置，旧页没有图，
   也没有读图顺序；读者要自己把四条拼回一张圆图。
4. **四条测量应用同权**。「最低处是谐振」「≤ 2:1 是带宽」「偏感 / 偏容决定补偿」「已知负载验证馈线」
   是四个不同的测量动作，旧页没有曲线、阈值或方向。
5. **四条要点是无编号圆点**。校准、环境、修剪、干扰四类条件混在同一层；SOL 校准、远离金属、边调边扫、选带宽
   没有视觉锚点，手机上一次只能看到一句话。
6. **页头右侧 320px 版心完全空着**。第一屏只有标题与副标题，没有仪器身份，也没有任何图形；
   读者看不出这页与 `/vna`、`/meters`、`/smith` 的区别。
7. **四块内容没有共同读法**。工具表回答「用什么」，圆图概念回答「看什么」，测量应用回答「量什么」，
   要点回答「怎么测得准」；旧页只是四张同权面板，读者看不出先读哪块。
8. **页尾是外壳，但页面没有把边界说清**。自测与相关主题都在页尾；本页没有溯源行，也没有说明
   「不含仪器型号参数、校准步骤、扫频数据或匹配计算」。旧页既不画边界，也不解释为什么没有这些能力。

---

## 2. 设计概念：分析仪测量台 / ANALYZER BENCH

### 2.1 一句话

**把「选仪器 → 读圆图 → 量天线 → 守条件」放回同一张测量台**：先在页头看见史密斯盘与四个概念，
再按 01–04 选工具、读匹配、用扫频量天线，最后用四条条件确认读数可信——图只画关系，原文仍是唯一事实。

### 2.2 三层信息

| 层 | 回答什么 | 版面 | 数据 |
| --- | --- | --- | --- |
| 身份层 | 这一页在讲什么？从哪读起？ | 页头：标题 / 英文 / 计数 / 副标题 / scope / 四步读法 / tag + 史密斯盘 | 标题、副标题、3 / 4 / 4 / 4 / 29 计数、四个概念 |
| 仪器层 | 用什么测？测出来的圆图怎么看？ | 01 三张仪表卡 + 02 大圆图与四概念 | `ANALYZER_TOOLS` 3×3 + `SMITH_CONCEPTS` 4×2 |
| 测量层 | 扫频回答什么？怎样才算测得准？ | 03 扫频 + 四应用 + 04 四行测量条件 | `ANALYZER_USES` 4×2 + `ANALYZER_TIPS` 4 |

### 2.3 为什么是「史密斯盘 + 仪表卡 + 扫频 + 条件行」，而不是再加四张卡

- 这个页面的核心不是「工具 / 概念 / 应用 / 要点」四个名词，而是**仪器与读数的关系**：VNA 把阻抗映射成圆图，
  扫频把谐振与带宽变成曲线，测量条件决定读数可不可信。把圆图和扫频画出来，读者第一眼就能看到
  「圆心 = 50Ω」「最低处 = 谐振」「≤ 2:1 = 带宽」；这比四张等权卡片更接近「天线分析仪」这件事。
- 页面只有 3 + 4 + 4 + 4 条内容；再拆成 15 张卡片会变成「十五张同权卡」的堆叠。**仪表卡 / 圆图 / 扫频 / 条件行**
  不是增加内容，而是给已有内容一个共同的读法：01 回答「用什么」，02 回答「怎么看」，03 回答「量什么」，
  04 回答「怎么测得准」。
- 圆图、扫频图、仪表小图与四张要点小图只画位置 / 顺序 / 关系，**不画测量阻抗、SWR 数值、频率、校准数据或仪器型号参数**；
  图注把「示意 · 非测量」写在可见处。

### 2.4 结构图

```
┌ 页头：ANTENNAS / ANALYZER ───────────────────────────────────────────────┐
│ 天线分析仪与史密斯圆图  ANTENNA ANALYZER & SMITH CHART                    │
│ 3 工具 · 4 概念 · 4 应用 · 4 要点 · 29 段原文        ┌ 史密斯盘 / SMITH ┐ │
│ NanoVNA · 阻抗测量 · 驻波比判断                       │  220×200 Γ 小图    │ │
│ scope：只读速查…                                      │  01 圆图 02 圆心   │ │
│ [READ PATH] 01 选工具 02 读圆图 03 量天线 04 守条件    │  03 等驻波 04 感容 │ │
│ [STATIC][SIG·TOOLS][NO INPUT]                         └────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
┌ 4 项读数：3 类工具 / 4 条概念 / 4 条应用 / 4 条要点 ───────────────────────┐
└──────────────────────────────────────────────────────────────────────────────┘
┌ 01 测量工具 / INSTRUMENTS · 3 张仪表卡 ────────────────────────────────────┐
│ 01 NanoVNA        │ 02 天分仪          │ 03 驻波表                         │
│ 类型 + 原文 + 图   │ 类型 + 原文 + 图    │ 类型 + 原文 + 图                  │
│ 原文读数 / 选型    │ 原文读数 / 选型     │ 原文读数 / 选型                   │
│ SELECT：看阻抗与圆图 → VNA；只扫驻波与谐振 → 天分仪；在线监视 → 驻波表      │
└──────────────────────────────────────────────────────────────────────────────┘
┌ 02 史密斯圆图 / SMITH CHART · 大圆图 + 4 条概念 ────────────────────────────┐
│ ┌ Γ 平面圆图 · 01–04 标记 ┐  01 史密斯圆图 / 02 圆心                        │
│ │ 等电阻圆 / 等电抗弧 /    │  03 等驻波圆 / 04 感性与容性                   │
│ │ 3 圈等驻波圆 / 圆心 50Ω  │  每条：术语 + 原文整句 + 短标签                │
│ └─────────────────────────┘  读法：先圆心 → 再看距离 → 最后上下半           │
└──────────────────────────────────────────────────────────────────────────────┘
┌ 03 测量应用 / MEASUREMENT · 扫频 + 4 条应用 ───────────────────────────────┐
│ ┌ SWR–f 扫频示意 ┐  01 找谐振点 / 02 看带宽 / 03 判阻抗性质 / 04 验证馈线   │
│ │ 最低点 + ≤2:1 带│  每条：名称 + 原文整句 + 读法                          │
│ └────────────────┘                                                          │
└──────────────────────────────────────────────────────────────────────────────┘
┌ 04 使用要点 / FIELD NOTES · 4 行条件 ───────────────────────────────────────┐
│ 01 先校准 SOL ｜ 02 远离金属 ｜ 03 边调边扫 ｜ 04 选带宽                     │
│ 每行：编号 + 短标签 + 原文整句 + 一张只画本行关系的小图                      │
└──────────────────────────────────────────────────────────────────────────────┘
┌ 05 页尾 / AFTER · 自测 3 题 + 相关主题 3 条 ────────────────────────────────┐
└──────────────────────────────────────────────────────────────────────────────┘
```

- 设计板 1440 的版心 1,064px（页面板 1,114px）；页头左文右 **360px** 史密斯盘；
- 01 为 3 列仪表卡，底部「原文读数 / 选型」行对齐；
- 02 为 `0.95fr / 1.05fr` 两列，左图 484×511、右概念 534×511，四行等高；
- 03 为 `1fr / 1.05fr` 两列，左扫频 497×385、右应用 521×385，四行等高；
- 04 四行为 `34px / 1fr / 140px`；05 两格；
- 设计板专用块接在页尾之后：状态 / 版式 / 契约 / 改版 / 族级。

### 2.5 旧列 → 新位置

| 旧页 | 新页 | 说明 |
| --- | --- | --- |
| 页头标题 / 副标题 | 页头标题 / 副标题 + 英文 + 计数 + 四步读法 + scope + tag | 原文保留；新增的是呈现 |
| （无） | 页头史密斯盘 + 四概念图例 | 只画 Γ 平面几何与四个概念的位置 |
| 4 项读数（无） | 3 工具 / 4 概念 / 4 应用 / 4 要点 | 数字取真实集合长度 |
| 测量工具表（3 行 × 3 列） | 01 三张仪表卡 | 名称 / 类型 / 说明逐字保留；加原文读数、选型与仪器小图 |
| 史密斯圆图概念（4 条两列网格） | 02 大圆图 + 四行概念 | 四条原文逐字保留；加 01–04 标记、读法顺序与短标签 |
| 测量应用（4 条两列网格） | 03 扫频图 + 四行应用 | 四条原文逐字保留；加谐振点、≤ 2:1 带宽与读法 |
| 使用要点（4 条圆点） | 04 四行测量条件 | 四条原文逐字保留；加 01–04、短标签与四张小图 |
| 页尾自测 | 05 页尾 01（位置） | 3 题，题库驱动；不复制题目 |
| 页尾相关主题 | 05 页尾 02（3 条） | 位置不变；3 条可点 |
| （无） | 05 页尾说明 | 如实写「本页没有溯源行」与工具边界 |

---

## 3. 版式与视觉

### 3.1 页头

- 左侧：kicker `ANTENNAS / ANALYZER`（11px mono，字距 .08em）、标题 30px、英文 10.5px accent、计数 12px mono；
  副标题沿用产品原文；intro 两行；四枚 READ PATH chip；三枚 tag；scope 一行。
- 右侧：**史密斯盘** 360px 宽（含标题栏 / 220×200 小图 / 110px 四概念图例 / 图注），桌面固定在页头右侧；
  页头左 255px、右 297px，落差 42px，不再出现旧页右侧完全空着的第一屏。
- ≤1024 页头纵排，史密斯盘整宽（不再限宽 460px）；≤900 齿轮小图单列、概念图例两列等宽网格；手机预览 390 下小图 260px、图例两列。
- 读法只有四步：`01 选工具` → `02 读圆图` → `03 量天线` → `04 守条件`。不做页内锚点跳转 —— 四块都在首屏后不远处，
  点击跳转不是现有功能。

### 3.2 史密斯盘

- 220×200 的 compact SVG：外圈 Γ 平面、水平实轴、r=1 等电阻圆、x=±1 等电抗弧、2 圈等驻波圆；
  标记 01–04 分别落在左上（整张图）、圆心（50Ω / 1:1）、等驻波圆 45°、上半右侧（+jX / -jX）。
- 图内只放 `+jX` / `-jX` / `Γ` / `50 Ω · 1:1` 这些数学与单位标签，**不放中文**；中文由右侧 HTML 图例承载，
  避免 SVG 文字被最小字号兜底挤位。
- 图例四项：01 史密斯圆图 / 02 圆心 / 03 等驻波圆 / 04 感性与容性；与 02 的四行编号一一对应。
- 图注：只画 Γ 平面与四个概念的位置；不标测量阻抗、驻波读数或仪器型号。

### 3.3 4 项读数

- 一行四格：3 类工具 / 4 条概念 / 4 条应用 / 4 条要点；每格是「大号 mono 数字 + 单位 + 标签 + 一行具体名」。
- 数字只取真实集合长度；`29 段原文` 放在页头计数里，不放进读数格，避免把「字段数」误读成「条目数」。

### 3.4 01 测量工具

- 三列仪表卡，等宽；每张卡：编号、类型、仪器微标签、名称、原文说明、仪器小图、原文读数、选型提示。
- 三张卡的「原文读数 / 选型」行用 `margin-top: auto` 底部对齐；卡高由最长说明决定，短卡不出现悬空读数。
- 仪器小图各画自己的读数形态：VNA 是圆图屏幕 + 旋钮；天分仪是扫频曲线 + 旋钮；驻波表是表盘 + 正反向条。
  小图只表示「这台仪器怎么显示」，不带数值。
- 卡下一条选型结论：`看阻抗与圆图 → NanoVNA；只扫驻波与谐振 → 天分仪；在线监视匹配 → 驻波表。`
  末尾标「呈现派生 · 只摘原文用途」，不补型号、价格或精度。

### 3.5 02 史密斯圆图

- 两列：左 484px 圆图卡，右 534px 四条概念；左右同高 511px。
- 左卡：标题栏「Γ 平面 / SMITH CHART」+「示意 · 非测量」；大圆图（360×320）；四枚读法 chip；图注。
- 大圆图的几何：外圈 r=132、水平实轴、r=.5/1/2/5 等电阻圆、x=±.5/±1/±2 等电抗弧、3 圈等驻波圆（只分内外，不标 SWR 数值）。
  全部按 Γ 平面归一化阻抗计算；不标阻抗点、不标 SWR 数值。
- 右列：01–04 四行，每行「编号 + 术语 + 短标签 + 原文整句」，左缘 2px 色条区分四类；四行等高，与左卡同高。
- 读法顺序：`01 史密斯圆图 → 02 圆心 → 03 等驻波圆 → 04 感性与容性`；它只是四条的排列顺序，不新增判据。

### 3.6 03 测量应用

- 两列：左 497px 扫频卡，右 521px 四条应用；左右同高 385px。
- 左卡：标题栏「扫频 / SWEEP」+「示意 · 非测量」；曲线最低点为谐振，`2:1` 虚线以下的一段为带宽；
  绿色带表示 ≤ 2:1 的区间；图例三枚；图注明确不标频率与读数。
- 右列：01–04 四行，每行「编号 + 名称 + 读法 chip + 原文整句」；读法只摘原文动作：
  `扫描 → 最低点`、`SWR ≤ 2:1 的范围`、`偏感 / 偏容 → 补偿`、`已知负载 → 损耗 / 电气长度`。
- 不画 1.5、不画方向 / 修剪（那是 `/antenna-tuning` 的内容），也不补补偿元件值或馈线型号。

### 3.7 04 使用要点

- 四行条件：`34px / 1fr / 140px`；左编号圆、中间「短标签 + 原文整句」、右小图。
- 短标签：SOL / 位置 / 修剪 / 干扰；名称：先校准 / 远离金属 / 边调边扫 / 选带宽。
- 四张小图：校准三件套（OPEN / SHORT / 50Ω）、金属与人体（天线 + 人形 + 斜杠）、加长与剪短（+ / −）、
  弱信号与强干扰（WEAK / STRONG）。小图对读屏隐藏，原文在行内。
- 不加勾选框、进度、完成态或校准步骤；本页不是向导。

### 3.8 05 页尾

- 两格：01 自测 3 题（题库驱动、可空）；02 相关主题 3 条（天线调试 / 测量仪表 / 天线建模）。
- 页脚说明：页尾两块由路由外壳追加；`AntennaAnalyzerPage` 未挂 `ProvenanceNote`，**本页没有溯源行**。
- 相关主题 3 条可点，跳转后离开本页；不复制目标页内容。

### 3.9 颜色、字体、间距

- 颜色只走既有 token：`--blue` / `--accent` / `--green` / `--gold` 四档语义色；`--red` 只用于三张要点小图的
  危险标记（斜杠 / 强干扰）；面板底 `--surface-2`，文字 `--fg` / `--muted`，边框 `--line` / `--line-strong`。
- 数字、频率、坐标、编号一律 `--font-mono` + `tabular-nums`；中文正文 `--font`。
- 字号：页头标题 30px（≤640 24px、≤480 22px）；面板标题走 `F.panelHead`；正文 12.5px；卡片名 15px；
  概念 / 应用 / 要点标题 14px；微标签 10–12px；中文叶子渲染后一律 ≥12px。
- 间距：页面块间距 14px；面板内边距 16px；卡片间距 10px；概念 / 应用行间距 8px；页头左右间距 24px。
- 圆角：卡片 / 面板 `--r2`–`--r4`；tag / chip `--r1`–`--r2`；不写裸 `px` 圆角。
- 不新增 token、不写裸色值、不写裸毫秒、不写裸 `z-index`、不用 `!important`。

### 3.10 响应式

| 档位 | 变化 |
| --- | --- |
| ≥ 1200px | 页头左文右 360px 史密斯盘；读数 4 格；01 三卡；02 左图右 4 行；03 左图右 4 行；04 四行（右侧 140px 小图）；05 两格 |
| 1025–1199px | 同桌面，版心收窄；02 / 03 两列仍保留 |
| 721–1024px | 页头纵排，史密斯盘整宽；读数 2 × 2；01 三卡（≤900 单列）；02 / 03 图整宽 + 行 2 × 2；04 小图落在主文下方；05 两格（≤900 单列） |
| ≤ 720px | 页头纵排；读数 2 × 2；01 单列；02 / 03 单列；04 单列、小图整宽；05 单列 |
| ≤ 640px | 标题 24px；版式卡单列；盘图例单列；圆图读法 chip 2 × 2 |
| ≤ 480px | 标题 22px；英文小标 9.5px |
| 手机预览 360 / 390 / 480 | 不按窗口宽度，按容器；同一信息结构与 29 段原文；圆图与扫频图按容器缩放，0 横向滚 |

### 3.11 可访问性

- 两张图都是 `role="img"` + 完整 `aria-label`，描述圆心、等驻波圆、上下半与「不标测量读数」；图内标记组 `aria-hidden`。
- 四概念 / 四应用 / 四要点都是 `<ol>` / `<ul>` + `<li>`；每条有可见标题与原文。
- 页头读法、盘图例、扫频图例、圆图读法都是 `role="list"` + `role="listitem"`；装饰 SVG `aria-hidden`。
- 四个 `<section>` 用 `aria-labelledby` 指向 `s9-sr-only` 的 h3；`F.panelHead` 的面板标题保持原有层级。
- 相关主题是可聚焦的 `<a>`，`data-act="go"` + `data-board`；不是假按钮。
- 中文叶子最小 12px；暗 / 亮 × 桌面 / 手机预览四档 axe 0 违规（作用域 `.s9-anz-page`）。

---

## 4. 各功能模块的呈现方式

### 4.1 3 种测量工具

- **表 → 卡**：旧页 3 行 × 3 列；新页三张仪表卡，仍然逐字保留名称 / 类型 / 说明。
- **原文读数**：从说明里摘出每台仪器能显示什么，不补参数：
  - NanoVNA：`S11 / 驻波比 / 阻抗 / 史密斯圆图`；
  - 天分仪：`驻波比 / 谐振频率`；
  - 驻波表：`正反向功率 / 匹配状态`。
- **选型提示**：`看阻抗与圆图` / `只扫驻波与谐振` / `在线监视匹配`，从原文用途压成一句。
- **不做的**：不列型号、价格、频率上限、校准件、接口或精度；不与 `/vna`、`/meters` 的仪器参数表合并。

### 4.2 4 条史密斯圆图概念

- 四条术语与说明逐字保留；图上的 01–04 与行号对应。
- 01 圆图：整张 Γ 平面；02 圆心：50Ω / 1:1；03 等驻波圆：同一圆同一 SWR、越外越大；
  04 感性与容性：上半 +jX、下半 -jX。
- 读法顺序「先圆心 → 再看距离 → 最后上下半」只是把四条排序；不新增阻抗点、SWR 数值或读数示例。
- 等电阻圆 / 等电抗弧是数学几何，不是测量结果；图注与契约都写明。

### 4.3 4 条测量应用

- 四条名称与说明逐字保留；每条只加一行读法，读法词都来自原文：
  - 找谐振点：`扫描 → 最低点`；
  - 看带宽：`SWR ≤ 2:1 的范围`；
  - 判阻抗性质：`偏感 / 偏容 → 补偿`；
  - 验证馈线：`已知负载 → 损耗 / 电气长度`。
- 左侧扫频图只画「谐振点最低」与「≤ 2:1 带宽」两件事；它同时服务 01 与 02，不画 03 / 04 的阻抗与馈线。
- 不补频率、驻波读数、补偿元件值或馈线型号；这些属于 `/antenna-tuning`、`/smith`、`/feedline` 与 `/tools`。

### 4.4 4 条使用要点

- 四条原文逐字保留；编号 01–04、短标签与四张小图是呈现派生。
- 01 先校准：SOL 三件套（OPEN / SHORT / 50Ω）只画位置，不写步骤；
- 02 远离金属：天线 + 人形 + 金属块 + 斜杠，只画「离开」；
- 03 边调边扫：偶极 + 加长 / 剪短箭头 + `LONG / SHORT`，只画方向；
- 04 选带宽：VNA + 弱信号 / 强干扰，只画「干扰在附近」。
- 不加勾选框、完成态、进度或校准数据；本页不是校准向导。

### 4.5 页尾外壳

- 自测 3 题：`/antenna-analyzer → 天线`，A 类题库；候选不足按实际条数，无候选整块不出现。
- 相关主题 3 条：天线调试 / 测量仪表 / 天线建模；由 `core::related::RELATED` 登记。
- 没有溯源行；设计不补一条没有来源戳的「依据」。

### 4.6 非功能项

| 项 | 本页结论 |
| --- | --- |
| 输入 / 表单 | 无；所有参数都不是用户输入 |
| 筛选 / 排序 / 搜索框 | 无；15 条搜索索引是外壳能力，页面不画搜索框 |
| 收藏 / 已读 / 掌握度 / 进度 | 无；页面不读存档 |
| 详情 / 抽屉 / 复制 / 分享 / 导出 / 打印 | 无 |
| 计算 / 扫频 / 匹配求解 | 无；圆图与扫频图是示意，不是计算器 |
| 本地存储 / URL / 网络 | 不写 / 不写 / 不发请求 |
| 加载 / 错误 / 空态 | 四组常量恒非空；只有页尾题库与相关主题可为空 |

---

## 5. 状态与边界

### 5.1 状态矩阵

| 状态 | 页面表现 | 口径 |
| --- | --- | --- |
| 3 类工具 | 每卡保留名称 / 类型 / 说明 | 单测钉住 |
| 4 条概念 | 逐字显示；图标记 01–04 与行号一致 | 单测钉住 |
| 4 条应用 | 逐字显示；扫频图只画关系 | 单测钉住 |
| 4 条要点 | 逐字显示；短标签从原文摘出 | 单测钉住 |
| 29 段原文 | 3×3 + 4×2 + 4×2 + 4 全部上页 | 原文照录 |
| 史密斯盘 / 大圆图 | 只画 Γ 平面几何；「示意 · 非测量」可见 | 呈现派生 |
| 扫频示意 | 只标谐振点与 ≤ 2:1 带宽 | 呈现派生 |
| 仪器 / 要点小图 | 五张小图各画本行关系；对读屏隐藏 | 呈现派生 |
| 页尾自测 | 题库分类「天线」抽 3 题；可空 | 外壳 · 可空 |
| 相关主题 | 固定 3 条 | 外壳 · 静态 |
| 译文缺失 | 知识库词典缺 en / es 时回退中文；NanoVNA 不译 | 译文层 |
| 站内搜索 | 15 条入索引，落到本页 | 外壳能力 |
| 窄屏 | 单列重排；圆图与扫频图按容器缩放 | 版式状态 |
| 加载 / 错误 | 常量恒非空，页面不发请求 | 必须保持 |

### 5.2 数据契约

- **页面元数据**：`/antenna-analyzer`、注册表标题「天线分析仪」、页面标题「天线分析仪与史密斯圆图」、
  副标题「NanoVNA · 阻抗测量 · 驻波比判断」、分组 `equipment`、签名 `tools`。
- **3 行工具 × 3 字段** = 9 段：`ANALYZER_TOOLS`。
- **4 条概念 × 2** = 8 段：`SMITH_CONCEPTS`。
- **4 条应用 × 2** = 8 段：`ANALYZER_USES`。
- **4 条要点** = 4 段：`ANALYZER_TIPS`。
- 合计 **29 段原文**；其中 28 条中文挂 `data/knowledge-i18n/{en,es}/antenna_analyzer.json`，`NanoVNA` 为型号不译。
- 四个区块标题走界面词典：`common.measuring-tools` / `common.smith-chart-concepts` / `common.measurement-uses` /
  `radio.usage-notes`，zh / en / es 齐全；表头「工具 / 类型 / 说明」也走 `t()`。
- **搜索 15 条** = 3 个工具三元组 + 4 概念 + 4 应用 + 4 要点；搜索索引由外壳维护。
- **页尾自测 3 题**：`topic_quiz::TOPIC_TOPS['/antenna-analyzer'] = 天线`；**相关主题 3 条**：`related::RELATED`。
- **图形**：史密斯盘 / 大圆图 / 扫频图 / 五张小图都是呈现派生；不产生新读数。
- **写入边界**：不写 URL、不落盘、不发请求；没有溯源行。
- **工具边界**：不含仪器型号参数、SOL 校准细节、扫频数据与匹配计算；`/vna`、`/meters`、`/smith`、`/tools` 各有专页。

### 5.3 明确不做

- 不做仪器型号数据库、价格 / 精度 / 频率上限对比、校准件清单；
- 不做 SOL 校准向导、开路 / 短路 / 负载步骤；
- 不做扫频参数输入、驻波曲线绘制、谐振点自动读数；
- 不做阻抗计算、匹配网络求解、补偿元件推荐；
- 不做收藏、已读、掌握度、进度、历史记录、分享、导出、打印；
- 不把 `/vna`、`/meters`、`/smith`、`/antenna-tuning` 的内容搬进本页；
- 不为对齐邻页补「相关计算器」「更多仪器」等假入口。

---

## 6. 设计板落地

### 6.1 文件

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_antenna_analyzer.js` | 7 行骨架 → 722 行页面级板；数据、SVG、渲染与板专用面板 |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-anz-*` 段（约 1,300 行；页头 / 盘 / 圆图 / 仪表卡 / 扫频 / 要点 / 页尾 / 响应式 / 手机预览） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加入 `pg_antenna_analyzer`；页面级 186 / 骨架 0 注释（含并行 `/vna`） |
| `docs/design/modern/s9/src/core.js` | `S9.ROUTE_DATA_OVERRIDES['/antenna-analyzer']` |
| `docs/design/modern/s9-console-page-coverage.md` | 覆盖矩阵改为 101 + 85（含并行 `/vna` 行）；`/antenna-analyzer` 行改为页面级板与 `OVR-/antenna-analyzer` |
| `docs/design/modern/s9-console-design-structure.md` | 板数口径 101 + 85 |
| `docs/design/modern/s9-console-design-spec.md` | §4.7 / §4.8 / §9 的板数口径 101 + 85 |
| `docs/design/modern/s9-console-kit-mapping.md` | 附录 B 的板数口径 101 + 85 |
| `docs/README.md` | 设计稿索引新增本文 |
| `docs/design/modern/s9-antenna-analyzer-page-redesign.md` | 本文 |

### 6.2 数据与计数

- 板内数据：`S9.ANZ_TOOLS` 3 / `S9.ANZ_CONCEPTS` 4 / `S9.ANZ_USES` 4 / `S9.ANZ_TIPS` 4 / `S9.ANZ_RELATED` 3。
- `S9.ANZ_COUNT`：`strings = 3*3 + 4*2 + 4*2 + 4 = 29`；`search = 3 + 4 + 4 + 4 = 15`；`quiz = 3`；`related = 3`。
- 图内标记 01–04 与四概念一致；扫频图只服务应用 01 / 02；四张要点小图对应四条要点。
- 相关主题三条都落到存在的板：`pg_antenna_tuning` / `pg_meters` / `pg_antenna_modeling`。

### 6.3 页面板结构

```
S9.B.pg_antenna_analyzer = () => `
  ${F.frame('工具')}
  <div class="s9-page s9-anz-page">
    ${head}        // 页头 + 史密斯盘 + 读法 + tag + scope
    ${readout}     // 3 / 4 / 4 / 4
    ${tools}       // 01 三张仪表卡 + 选型条
    ${chart}       // 02 大圆图 + 四概念 + 读法
    ${uses}        // 03 扫频 + 四应用
    ${tips}        // 04 四行条件 + 四张小图
    ${after}       // 05 自测 + 相关主题 + 无溯源说明
    ${statePanel}  // 状态与空态
    ${layouts}     // 三档版式 + 手机预览
    ${contractPanel} // 数据契约
    ${changedPanel}  // 改版对照
    ${family}      // 族级参考
  </div>`;
```

- 页面只组合 `F.panelHead` / `F.tag` / `F.badge` / `F.alert` / `F.table` / `F.note` / `F.frame`，不新增通用控件；
- 所有 `data-tone` 只取既有四档语义色；所有编号 / 读数 / 微标签走 mono；
- 首帧错峰用 `S9.attrI(1..7)`，不手填序号。

### 6.4 验证结果

| 项 | 结果 |
| --- | --- |
| 语法 | `node --check` 通过（`pg_antenna_analyzer.js` / `core.js` / `constants.js`） |
| 原文 | 29/29 段 core 字符串在 `.s9-anz-page` 内逐字命中（脚本比对，0 缺失） |
| 相关主题 | 3/3 落到存在的板；`data-board` 与 `routeBoardId` 一致 |
| 页面注册 | `S9.pages.length = 198`；页面级 **186** / 骨架 **0**（本页 +1，`/vna` 并行 +1）；`/antenna-analyzer` 精确落板 `pg_antenna_analyzer`（`tools` / `page`） |
| 控制台 | 1440–360 各档 **0 error / 0 pageerror** |
| 横向溢出 | 1440 / 1280 / 1024 / 900 / 721 / 720 / 640 与手机 480 / 390 / 360 全部 `scrollWidth = clientWidth` |
| 中文最小字号 | `enforceMinFont` 兜底后，`.s9-anz-page` 内 **0 个 < 12px** 的中文叶子 |
| 无障碍 | 暗 / 亮 × 桌面 / 手机预览四档 axe（WCAG 2.1 AA，作用域 `.s9-anz-page`）**0 违规** |
| 装配与路由 | 17 CSS / 327 JS / 159 个 `pg_*.js` / 73 张提升 / 186 条路由快照与 `registry.rs` 一致 |
| 全板守卫 | 规范 §9 一键脚本仍在全板既有 `z-index` / 裸毫秒 / `!important` / `repeating-linear-gradient` 处中止；这些命中均不在本页 `.s9-anz-*` 段。新段逐项 **0 命中**（无裸 `z-index` / 裸毫秒 / `!important` / `repeating-linear-gradient`） |
| 未跑 | 产品构建、产品 e2e、真机；本次只改设计板与文档 |

> 页面板高度与各档宽度见 §0 的实测口径；自测题目每次随机，旧页自测与文档总高会随抽题变化。

### 6.5 计数变化

| 口径 | 改前 | 改后 |
| --- | --- | --- |
| `S9.pages.length` | 198 | 198 |
| 页面级板 | 99（28 主路径 + 71 提升） | **101**（28 主路径 + 73 提升；本页 +1，`/vna` 并行 +1） |
| 路由骨架板 | 87 | **85** |
| 规格 / 组件板 | 12 | 12 |
| `PROMOTED_PAGE_BOARDS` | 71 | **73**（本页 +1，`/vna` 并行 +1） |

> 本页自身贡献页面级 **+1**；`/vna` 是同一工作区的并行提升，不是本页改动，但当前运行时计数必须包含它。

---

## 7. 与旧页的差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 四块等权面板；右侧版心空着 | 页头 + **史密斯盘** + 4 项读数 + 四步读法；先看到圆图、圆心与等驻波圆 |
| 结构 | 测量工具表 / 圆图概念 / 测量应用 / 使用要点，四块互不相干 | **01 工具 → 02 圆图 → 03 应用 → 04 要点**；先选仪器，再读匹配，再用扫频量天线，最后守测量条件 |
| 工具 | 一张三列表格，三行等权 | **三张仪表卡**：类型 + 原文 + 仪器小图 + 原文读数 + 选型提示；表格的「类型 / 说明」仍在卡内 |
| 圆图 | 四条术语 + 说明，没有图 | **大圆图 + 01–04 标记 + 读法顺序**：圆心 50Ω、等驻波圆、上半 +jX / 下半 -jX 一眼可见 |
| 应用 | 四条名称 + 说明，没有读数关系 | **扫频图 + 四行应用**：谐振点最低、≤ 2:1 为带宽；判性质与验证馈线逐行读 |
| 要点 | 四条圆点列表 | **四行条件**：01–04 + 短标签 + 原文 + 小图；不加勾选框或进度 |
| 手机 | 单列文本 | 单列重排；圆图与扫频图按容器缩放；29 段原文不截断，横向溢出 0 |
| 页尾 | 自测 3 题 + 相关主题 3 条；无溯源 | 同一位置；相关主题 3 条可点，明确「本页没有溯源行」 |
| 能力 | 3 工具 + 4 概念 + 4 应用 + 4 要点 + 自测 + 相关 | **一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储 |
| 数据 | 四组 core 常量 | 同一四组常量；29 段原文逐字照录，图示只复述原文关系 |
| 高度 | 现代风 1440 文档 2,447px；390 3,154px | 1440 内容 2,913px（+19%）；390 内容 5,819px（+85%）；增长来自图与卡 |

---

## 8. 验收清单

- [x] `node --check` 通过（页面板 / core / constants）。
- [x] 29 段 core 原文逐字命中；3 条相关主题落板。
- [x] `S9.pages` 198；页面级 186 / 骨架 0（本页 +1，`/vna` 并行 +1）；`/antenna-analyzer` 落板 `pg_antenna_analyzer`（`tools` / `page`）。
- [x] 186 条路由快照与 `registry.rs` 一致；159 个 `pg_*.js`。
- [x] 1440 / 1280 / 1024 / 900 / 721 / 720 / 640 与手机 480 / 390 / 360 零横向溢出。
- [x] 暗 / 亮 × 桌面 / 手机预览 axe 0 违规（作用域 `.s9-anz-page`）。
- [x] 中文叶子 0 个 < 12px；控制台 0 error / 0 pageerror。
- [x] 无裸 `z-index` / 裸毫秒 / `!important` / `repeating-linear-gradient`（`.s9-anz-*` 段）。
- [ ] 产品页未改（本次不落地；见 §9）。
- [ ] 产品构建 / e2e / 真机未跑（本次只改设计板与文档）。

## 9. 后续建议（不属本次改动）

1. **产品实现顺序**：先加静态 SVG（史密斯盘 + 扫频图）与三张仪表卡，再改四概念 / 四应用 / 四要点；每一步都保持 29 段原文不变。
2. **组件边界**：圆图与扫频图只画几何关系，不接真实测量；不要在页面里塞扫频输入、阻抗计算或匹配求解。
3. **多语言**：四个区块标题已有 zh / en / es 词条；新增卡片短标签若上产品，需要补 `t()` 词条与 `cargo make i18n-pack`。
4. **两套皮肤**：现代风可用 `md-panel` + `md-concepts`；像素风可用现有 `pxl-card` + 两列网格。两套皮肤都不共享 `s9-*` 类名与 token。
5. **验收**：按 `AGENTS.md` 跑 `cargo make check`；改横向排版时补 `mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts`（现代风 / 像素风各一档）。

---

<a id="landing"></a>

## 10. 产品落地记录（2026-12-27）

现代风 `/antenna-analyzer` 已按本方案落成 S9「分析仪测量台」（ANALYZER BENCH）：页头（史密斯盘 + 四档读法索引）→ 4 项读数 → 01 测量工具 → 02 史密斯圆图 → 03 测量应用 → 04 使用要点。像素风保留旧版「工具表 + 圆图概念 + 测量应用 + 使用要点」（`pixel.rs`）。维度与设计板一致：无搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 计算 / 存储 / 请求；页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，本页不画。审核与验证见 §11。

- **文件与划分**：`crates/app/src/pages/antenna_analyzer/mod.rs` 按皮肤派发（`set_title("shell.antenna-analyzers-title")`；现代风派发前调一次 `data::use_knowledge_i18n()`，两套皮肤共用同一组 core 常量）；旧 `crates/app/src/pages/antenna_analyzer.rs` 拆为 `pixel.rs`（`PixelAntennaAnalyzerPage`，旧 `KnowledgePage` + 工具表 + 三段速查不变）。现代风拆为 `crates/app/src/pages/antenna_analyzer/modern/` 的 21 个文件（18 个一文件一组件 + `mod.rs` / `labels.rs` / `tests.rs`）：`page.rs`（页头、读数与 01 同步挂载；02 / 03 / 04 各包 `Deferred`，占位 `38rem` / `28rem` / `30rem`）、`head.rs`（`ModernInstrumentHead` + 导语 + `ModernReadPath::FourSteps` + 带 `SCOPE` 竖线的范围说明）、`plate.rs` / `plate_svg.rs`（史密斯盘卡片与小盘）、`readouts.rs`（`ModernReadoutBand` `Inline` + 自定义色序 `tones`）、`tools_panel.rs` / `tool_card.rs`（01 三张仪表卡 + 选型条）、`fig.rs`（7 张 120×72 小图，`ResponsiveGlyph`）、`chart_panel.rs` / `chart_card.rs` / `chart_svg.rs` / `concept_row.rs`（02 大圆图 + 四条概念）、`uses_panel.rs` / `sweep_card.rs` / `sweep_svg.rs` / `use_row.rs`（03 扫频示意 + 四条应用）、`tips_panel.rs` / `tip_row.rs`（04 四行测量条件 + 四张小图）、`labels.rs`（摘词 → 词条键映射与派生文案）。
- **组件 / 工具复用**：`ModernInstrumentHead`、`ModernReadPath`（`FourSteps`）、`ModernReadoutBand`（`Inline` + `tones`）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`，四块面板均走默认 14px 正文内距）、`Deferred`、`TextValue`、`i18n::{t, tf, tp}`、`data::{kt_tracked, use_knowledge_i18n}`、`util::set_title`、`kit::is_modern_at_mount()`、`kit_modern::use_svg_width`、`kit_modern::ResponsiveGlyph`（新增可选 `aria_label`：语义图渲染 `role="img"` + `aria-label`，不传保持 `aria-hidden="true"`，供大圆图 / 扫频示意复用）、`ham_web_core::text::format_ordinal`。未新增跨页通用组件。
- **数据口径与 core 派生**（`crates/core/src/antenna_analyzer.rs`，均有单测）：`ANALYZER_TOOLS` / `SMITH_CONCEPTS` / `ANALYZER_USES` / `ANALYZER_TIPS` 仍是唯一事实；新增 `ANALYZER_TOOL_META`（`key` / `tone` / `en` / `abbr` / `short` / `read` / `use_hint`）、`ANALYZER_CONCEPT_META`（`key` / `tone` / `word` / `short`）、`ANALYZER_USE_META`（`key` / `tone` / `word` / `read`）、`ANALYZER_TIP_META`（`key` / `tone` / `name` / `tag`）、`analyzer_segment_count()`（29）；站内搜索 15 条由 `crates/core/src/search.rs` 直接读四张表，不在本模块重复计数；短名 / 读数 / 选型提示 / 读法均只摘原文，不补型号、价格、精度、校准步骤或匹配计算。`crates/core/src/page_head_svg.rs` 新增 `ANZ_MINI_VIEW_WIDTH`（220）/ `ANZ_MINI_VIEW_HEIGHT`（200）/ `ANZ_MINI_MAX_HEIGHT`（200）、`AnzMiniGeometry` 与 `anz_mini_geometry()`（宽度超过 220 时按 200px 高度上限横向展开，圆心居中，圆 / 标记 / 文字保持原尺寸，只把水平实轴向两侧延长到 14 / vw−14；单测锁自然宽度与 600px 重绘）。
- **i18n**：新增 70 条三语 `knowledge.anz-*` 词条（`i18n-pack` 重跑，en / es 各 9,650 条），复用 21 条既有词条（`knowledge.mdm-concept-count`、`knowledge.lc-tip-count`、`knowledge.wspr-segment-count`、`knowledge.at-sweep-title` / `-flag` / `-legend-curve` / `-legend-aria`、`knowledge.amt-tips-aria`、`knowledge.cn-advice-tag`、`diy.instrument-swr`、`tools.position` / `-bandwidth`、`knowledge.at-fig-resonance`、`knowledge.fl-chain-feedline`、`knowledge.fl-readout-concepts`、`knowledge.bn-readout-tips`、`knowledge.fl-readpath-aria`、`knowledge.pol-readpath-label`、`knowledge.fl-readout-aria`、`shell.antenna-analyzers-title`、`knowledge.nanovna-impedance-measurement-swr`）；`knowledge.anz-count-tools` / `-count-uses` / `-tools-meta` / `-chart-meta` / `-uses-meta` / `-tips-meta` 在 en / es 配 `one / other`；核心 28 段原文仍走 `kt_tracked` 挂知识库词典（`NanoVNA` 不译）；计数与读数带小注全由四张 core 表长度与短词派生。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/94-antenna-analyzer.css`（88 个 `md-anz-*` 类，`md-anz-page` 38 处声明），在 `kit.css` 注册；`09-page-head.css` 的 19 处网格页头页面名单 + 后缀名单 + 2 处计数名单加入 `.md-anz-page` / `.md-anz-title-en` / `.md-anz-count`；`12-instrument.css` 6 处页面名单与 `interaction.css` 2 处签名排除名单加入 `.md-anz-page`；`instrument_head.rs` 仪器页清单 51 → 52（列表加「天线分析仪与史密斯圆图」）；同步 `docs/ui/modern-classes.md`（5,711 → 5,799 个类，260 → 261 组）、`docs/ui/modern.md`（网格页头名单、52 张仪器页、页头 / 页内 SVG 三行、`.md-anz-*` 页面专属类行、`ResponsiveGlyph` 的 `aria_label` 说明）。断点归一化为 `(width >= 1024px)` / `(width < 1024px)` / `(width < 900px)` / `(width < 720px)` / `(width < 640px)` / `(width < 480px)`（设计板 `max-width: 1024` 的 1025 边界并入 1024）；标题沿用共享仪器页 30 / 26 / 24px；`<720` 读法索引沿用共享 `four-steps` 两列并收起标签。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · TOOLS` / `NO INPUT · 只读` 签名徽标、01–04 面板的来源 / 派生 / 逐字照录脚注与设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考）；面板 meta 只留可读计数（`3 类工具 · 三种测量位置`、`4 条概念 · Γ 平面几何示意`、`4 条 · 扫频与单点测量`、`4 条 · 测量条件`）；导语与范围说明合并去页尾外壳句；仪器卡标签 `原文读数` → `读数`、去掉选型条 `呈现派生 · 只摘原文用途`；读图注只留示意 / 不标读数提示（`对应右侧四条原文` → `四条说明`）；保留四步读法索引、概念短键、应用读法 chip、要点短标签与选型条。面板不设脚注（设计板脚注全为来源说明）。
- **产品映射与取舍**：
  - **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 等宽后缀 / 5 组派生计数 `3 工具 · 4 概念 · 4 个应用 · 4 要点 · 29 段文字` / 副标题；导语、四档读法索引与带 `SCOPE` 标签的范围说明放 `children` 的 `.md-anz-head-main`；右栏 360px 为史密斯盘卡片（`<1024` 依次为读法 / 范围（第 4 行）→ 史密斯盘（第 5 行，栏距 24px / `<720` 14px）铺满整宽、盘正文单列、`<640` 图例单列）。小盘 SVG 走 `use_svg_width` + `anz_mini_geometry`、`width: 100%; height: auto` 封顶 200px，与设计板 `responsive-svg.js` 的 `drawAnzMini` 同口径；`role="img"` + `aria-label`。
  - **4 项读数**：`ModernReadoutBand` 的 `Inline` 版式（26px 数字、`<1024` 2 × 2、`<480` 22px 与 8px 内距），`tones` 指定 `蓝 → 行动橙 → 绿 → 金`；`Inline` 版式没有独立单位槽，量词并进标签词条（`类工具` / `条概念` / `条应用` / `条要点`，与同族 `connectors` 的 `种接头` 写法一致），中文读作 `3 类工具 / 4 条概念 / 4 条应用 / 4 条要点`；小注按四张 core 表的短词以 ` / ` 连接。
  - **01 / 02 / 03 / 04 面板**：四块都走 `ModernPanel` 默认四向 14px 正文内距（设计板 16px 内距 → 产品共用面板规则；卡片 / 图表 / 列表各自带边框与内距，不另叠面板内距，也不靠脚注撑开留白）。01 仪表卡三列（`<900` 单列）底部「读数 / 选型」行用 `margin-top: auto` 对齐；02 左圆图卡 + 右四概念（`<1024` 单列、概念 2 × 2、`<720` 单列），大圆图按 `viewBox` 比例锁盒居中（`max-width: 517px`，高度 ≤ 460px；设计板 ≤1024 的 `max-height: 460px` 只是裁切，已同步给设计板 `.s9-anz-chart-svg[data-kind='full']` 锁盒）；03 左扫频卡 + 右四应用（`<1024` 单列、应用 2 × 2、`<720` 单列）；04 四行条件（34px 编号圆 / 主文 / 140px 小图，`<900` 小图落到主文下方、`<720` 限宽 220px）。
  - **小图**：7 张 120×72 小图统一走 `ResponsiveGlyph`，CSS 固定设计高度 72px（设计板 `max-height: 72px` 在宽 → 窄断点切换时会让 `fit: 'box'` 把旧比例锁住、高度缩到 25.9px；固定高度后高度恒为 72px、`viewBox` 随宽度重绘且圆 / 文字保持原尺寸），全部 `aria-hidden`；设计板 `.s9-anz-fig` 已同步为 `height: 72px`（见 §12）。
  - **设计板同步**：`docs/design/responsive-svg.js` 的 `specs` 补登记 `.s9-anz-sweep-svg`（`fit: 'box'`，360×220）；`page-specific.css` 给大圆图加 `max-width: 517px` 锁盒、给 `.s9-anz-fig` 改 `height: 72px`（与产品同步，宽 → 窄切换不再缩高）；`s9-console-design-spec.md` §3.8 的 `fit: 'box'` 计数 25 → 26 / 合计 37 → 38，并把 `.s9-anz-fig` / `.s9-anz-chart-svg` / `.s9-anz-sweep-svg` 标为已落地；`node docs/design/pixel/press/tools/press.mjs build` 重生成 `docs/design/pixel/press/s9-pages/antenna-analyzer.css`（`press.mjs check` 通过）。
  - **中文小字号**：设计板 9.5–11px 的含汉字标签（`读数`、`选型`、概念读法键、应用读法 chip、要点标签、面板头等）走 `--md-text-3xs`（zh 抬到 12px 起）；纯编号 / 英文小标 / SVG 图内文字保持设计字号 7.5–11px。
  - **占位实测**：02 史密斯圆图 `38rem`（608 ≤ 612.1px）、03 测量应用 `28rem`（448 ≤ 458.6px）、04 使用要点 `30rem`（480 ≤ 487.8px）；2026-12-27 开发构建三语 × 13 档实测记录于 [performance.md](../../engineering/performance.md) §2；`antenna_analyzer_modern.spec.ts` 用 `MutationObserver` 守首帧挂页头 / 读数 / 01、02–04 晚于首帧与首帧占位 `[608, 448, 480]`。
  - **页尾边界**：`TopicQuiz`（3 题）与 `RelatedTopics`（3 条）仍由路由外壳追加，不画进页面；本页无页面级动作 / 循环动画。
  - **对齐与共享取舍**：标题后缀沿用共享仪器页 11px（设计板 10.5px）；面板标题走 `ModernPanel` 13px；面板正文内距 14px 对设计板 16px 是共用面板规则取舍；图表网格底纹用 `--md-grid` 与 16px 点阵；色相 `--anz-tone` 染线、`--anz-ink` 染文字（浅色取 `-ink` 档）。

---

<a id="review"></a>

## 11. 产品审核与修复追踪（2026-12-27）

> 对象：相对 `feat/s9` HEAD 的工作区变更（天线分析仪与史密斯圆图现代风落地）。自审一轮：产品文案、core 派生、i18n、无障碍、组件复用通过；两处 P2 与一处 P3 已修并登记。状态：`已修` / `已登记`。

| ID | 级别 | 位置 | 问题 | 处理 | 状态 |
| --- | --- | --- | --- | --- | --- |
| P2-1 | 中 | `94-antenna-analyzer.css` `.md-anz-fig`、`e2e/tests/antenna_analyzer_modern.spec.ts` | `.md-anz-fig` 用 `max-height: 72px` + `ResponsiveGlyph`（`fit: 'box'`）时，从宽屏切到窄屏后盒比例沿用上一次的 `viewBox` 比例，高度从 72px 缩到 60.5px / 25.9px（圆图小图与文字随之缩小） | CSS 改为固定设计高度 `height: 72px`（`ResponsiveGlyph` 按盒子宽高比换算 `viewBox`，宽高比恒等于 72 / 宽）；`modern.md` 页内小图表同步改「72（固定高度）」；e2e 在 1440 / 1023 / 390 与三语 13 档断言 `height ≈ 72px` 且 `viewBox` 比例随宽度一致 | 已修 |
| P2-2 | 中 | `docs/design/modern/s9/style/page-specific.css`、`docs/design/responsive-svg.js`、`s9-console-design-spec.md` §3.8 | 设计板 `.s9-anz-sweep-svg` 未登记 `fit: 'box'`；≤1024 大圆图只靠 `.s9-anz-chart-body { max-height: 460px }` 裁切（宽度 > 517px 时图表底部超出） | 设计板同步：`responsive-svg.js` 增加 `.s9-anz-sweep-svg` 登记；`page-specific.css` 给 `.s9-anz-chart-svg[data-kind='full']` 加 `max-width: 517px; margin-inline: auto` 锁盒；设计规范 §3.8 更新 25 → 26 项与 37 → 38 合计并把三张 anz 图列入已落地 | 已修 |
| P3-3 | 低 | `data/i18n/{zh,en,es}/knowledge.json`、`modern/labels.rs` | 新增词条与原词典重复中文释义（`{} 概念`、`{} 应用`、`{} 要点`、`{} 类`、`扫频示意图例`、`扫频曲线`、`四条使用要点`）会被 `i18n-check` 判重 | 复用既有词条（`knowledge.mdm-concept-count` / `lc-tip-count` / `at-sweep-legend-curve` / `at-sweep-legend-aria` / `amt-tips-aria` 等）；`{} 个应用` 与 `{} 类工具 · 三种测量位置` 用新键避开 `pkt-app-count` / `learning.class` 的释义与英文语序；i18n 68 条三语齐全并通过 `i18n-check` | 已修 |
| P3-4 | 低 | `docs/ui/modern.md` §4.3 `.md-anz-*` 行 | 行内误写「检查壳 `md-anz-page`」 | 改为「页面壳 `md-anz-page`」 | 已修 |

### 11.1 验证与终检

（终检结果见下，数字来自当前工作区实测。）

- **静态守卫**：`cargo fmt --all --check`、`cargo make check-ui`（23 条规则 + 2 份封闭清单、现代风圆角阶梯、类名反向索引）、`cargo make check-structure`（一文件一组件、共享视图、94 个 kit 分片、5,799 个 `md-*` 类与索引一一对应、断点白名单、文档内链）、`cargo make i18n-check`（三语各 9,650 条、中文释义唯一、无死条目、占位符与复数合法）、`cargo make e2e-check`（495 条 journey）通过。
- **clippy 与单测**：`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo clippy -p ham-web-core -- -D warnings` 零告警；`cargo test -p ham-web-core --lib antenna_analyzer::` 6/6、`page_head_svg::tests::anz_mini_geometry_*` 2/2、`cargo test -p ham-web-core --lib` 全量通过；`cargo test -p ham-web-app antenna_analyzer` 6/6。
- **行为验证（开发服 3000）**：按 [`testing.md`](../../engineering/testing.md) ① 的口径把 `data/knowledge-i18n/{en,es}/*.json` 合并进 `target/dev-dist/data/knowledge-i18n/` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/antenna_analyzer_modern.spec.ts --workers=1` **13/13**（页头 / 读数 / 01–04 结构与三语文案、史密斯盘按宽度重绘、大圆图 / 扫频 / 小图比例锁定、三语 × 13 档版式与零溢出、Deferred 占位 `[608, 448, 480]`、5 组 axe、原地切语言与像素风冒烟）；`mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts` 用 `MOBILE_ONLY=/antenna-analyzer I18N_ONLY=/antenna-analyzer` 在现代风（`E2E_UI_STYLE=modern`）与像素风各 **6/6**，三语 320 / 390px 无整页横向滚动、无文本裁剪。
- **终检与体积**：`cargo make ci` **通过**（`check` 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。主包 wasm raw 13,380,096 → **13,421,753 B**、br 3,335,184 → **3,338,704 B（+3,520 B ≈ +3.4 KiB）**；样式表 raw 1,875,710 → **1,892,763 B**、br 155,821 → **157,067 B（+1,246 B ≈ +1.2 KiB）**；JS 胶水 br 16,816 → **16,813 B**；`sw.js` br 5,256 → **5,248 B**；`decode-worker.js` br 2,896 B 不变；解码 Worker 重建后单项最大为 mfsk-worker wasm br 53,906 B、thor-worker 胶水 br 4,390 B（均低于上限）。预算上限不变（wasm 3,340,000 B 余 1,296 B ≈ 0.04%；样式表 158,000 B 余 933 B ≈ 0.59%），`perf-budget.json` 基线与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步。

---

<a id="review-2"></a>

## 12. 第二轮审核（独立 review）与全面修复（2026-12-27）

> 对象：相对 `feat/s9` HEAD 的 47 个已暂存文件（现代风天线分析仪与史密斯圆图落地）。结论：无 P1；三项 P2 与四项 P3 均已修复（见下表）。状态：`已修` / `已登记`。

| ID | 级别 | 类别 | 位置 | 问题 | 判定依据 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R2-1 | 中 | 未登记偏离原型 / 规范（双向同步） | `docs/design/modern/s9/style/page-specific.css` `.s9-anz-fig`（`max-height: 72px`）、press 快照 | 产品已把 `.md-anz-fig` 改为固定 `height: 72px`（§11 P2-1），设计板未同步：`.s9-anz-fig` 仍 `width: 100%; max-height: 72px`，宽 → 窄断点切换后 `fit: 'box'` 同样会把高度缩到 <72px | AGENTS.md「设计板与真实产品页的 UI / 交互变更必须双向同步」、`docs/ui/modern.md` §5.4 | `.s9-anz-fig` 改 `height: 72px`；`cargo make press-build` 重生成 `docs/design/pixel/press/s9-pages/antenna-analyzer.css`（`press.mjs check` 通过） | 已修 |
| R2-2 | 中 | 未登记偏离原型 | `pages/antenna_analyzer/modern/readouts.rs`、`data/i18n/{zh,en,es}/knowledge.json` | 4 项读数带用 `BandReading::new`（`Inline` 版式无独立单位槽），设计板每格是「数字 + 单位 + 标签」，产品缺量词（中文读作「3 测量工具」）且 e2e 锁定了缺量词文案 | 设计板 `pg_antenna_analyzer.js:499-502` `F.readoutCard(..., '类'/'条', ...)`；本方案 §0 与 §3.3（「大号 mono 数字 + 单位 + 标签 + 一行具体名」） | 量词并入标签词条（`类工具` / `条概念` / `条应用` / `条要点`；`条概念` 复用 `knowledge.fl-readout-concepts`、`条要点` 复用 `knowledge.bn-readout-tips`，新增 `knowledge.anz-readout-tools` / `knowledge.anz-readout-uses` 并删 `knowledge.anz-readout-concepts`，与同族 `connectors` 的 `种接头` 写法一致）；新增单测 `readout_labels_fold_the_measure_word`；e2e 改断言四格标签 | 已修 |
| R2-3 | 中 | 规范 / 无障碍 | `modern/{tool_card,concept_row,use_row,tip_row}.rs`、`e2e/tests/antenna_analyzer_modern.spec.ts` | 面板标题为 `h2`，面板内条目标题为 `h4`，`h1 → h2 → h4` 跳级（设计板 `h4` 对应产品已被删的 sr-only `h3`） | `docs/engineering/code-quality.md` F4.2「每页一个 `h1`，层级不跳」；同族 `antenna-diy` / `antenna-farm` / `antenna-topics` 等均把设计板 `h4` 提为 `h3` | 4 处改 `<h3>`；e2e 选择器改 `h3` 并新增 `.md-anz-page h4=0`、`h3=15` 断言 | 已修 |
| R2-4 | 低 | 无障碍 | `modern/chart_panel.rs`、`data/i18n/*/knowledge.json` | 02 圆图概念 `ol` 与页头图例共用 `knowledge.anz-concepts-aria`（均为「史密斯圆图四概念」），两个列表同名 | 设计板 `pg_antenna_analyzer.js:283`（「史密斯圆图四概念」）与 `:527`（「四条史密斯圆图概念」）分列 | 新增 `knowledge.anz-chart-concepts-aria`（en / es 同步），`chart_panel.rs` 的 `ol` 改用该键；e2e 断言 `ol.md-anz-concepts` 的 `aria-label` | 已修 |
| R2-5 | 低 | 测试 / 同步 | `docs/design/pixel/press/tools/responsive-svg.mjs:424` | 设计板 `responsive-svg.js` 新登记 `.s9-anz-sweep-svg`，验收脚本的 `antenna-analyzer` selectors 仍只有 `.s9-anz-fig`、`.s9-anz-chart-svg` | 设计板 §3.8 的 `fit: 'box'` 登记与 `responsive-svg.mjs` 验收清单应一致 | `inlineCases` 加入 `.s9-anz-sweep-svg` | 已修 |
| R2-6 | 低 | 文档一致性 | `docs/ui/modern.md:364` | 仍写「设计板 §3.8 共登记 27 项」，与 `s9-console-design-spec.md` 的「页内重绘小图扩容（26 项）」不一致（该句本次改过） | `s9-console-design-spec.md:309/336`（26 项 / 合计 38 个） | 改为「共登记 26 项」 | 已修 |
| R2-7 | 低 | 规范（死代码 / 计数来源） | `crates/core/src/antenna_analyzer.rs`（`analyzer_search_count`）、`modern/labels.rs` | `analyzer_search_count()` 除自身单测外无调用方（`search.rs` 直接读四表）；`use_count_text` / `tip_count_text` / `uses_meta_text` / `tips_meta_text` 取 `*_META.len()` 而非源表长度（与工具 / 概念计数来源不一致） | 单测 `meta_tables_match_the_source_rows` 已钉等长，死 API 无消费者 | 删除 `analyzer_search_count()` 与对应断言，§10 改为「站内搜索 15 条由 `search.rs` 直接读四张表」；四处计数改 `ANALYZER_USES.len()` / `ANALYZER_TIPS.len()`；同步 `performance.md` §5.2（去掉 `analyzer_search_count`，68 → 70 条新词条、复用 22 → 21 条） | 已修 |

### 12.1 修复后验证（2026-12-27）

- **静态守卫**：`cargo fmt --all --check`、`cargo make check-ui`、`cargo make check-structure`（5,799 个 `md-*` 类与索引一致、断点白名单、文档内链）、`cargo make i18n-pack`（en / es 语言包各 9,650 条）、`cargo make i18n-check`（三语各 9,650 条、中文释义唯一、无死条目）、`cargo make e2e-check`（495 条 journey）、`cargo make press-check`（197 条清单 / 185 份逐页文档 / 185 份页面样式一致）通过。
- **clippy 与单测**：`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo clippy -p ham-web-core -- -D warnings` 零告警；`ham-web-core` `antenna_analyzer::` 6/6、`anz_mini_geometry` 2/2；`ham-web-app` `antenna_analyzer` 7/7（新增 `readout_labels_fold_the_measure_word`）。
- **行为验证（开发服 3000）**：按 [`testing.md`](../../engineering/testing.md) ① 合并 `knowledge-i18n` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/antenna_analyzer_modern.spec.ts --workers=1` **13/13**；live DOM 复核：读数带标签 `类工具 / 条概念 / 条应用 / 条要点`，标题 `H1×1 / H2×4 / H3×15`、无 `h4`，`ol.md-anz-concepts` 的 `aria-label` 为「四条史密斯圆图概念」。
- **设计板验收**：`node docs/design/pixel/press/tools/responsive-svg.mjs` 全量脚本当前在无关页面 `pixel polarization @720`（「速览宽度：0 ≠ 632」）失败，早于 `antenna-analyzer` 用例；对该页做定向复核（S9 与 Pixel Press × 720 / 390）：7 张 `.s9-anz-fig` 高度均为 72px、`viewBox` 宽高比与盒子一致，`.s9-anz-chart-svg` 与新增登记的 `.s9-anz-sweep-svg` 宽高比与 `viewBox` 一致。
- **未复跑**：`cargo make ci` / `build-web` / `size-check` 未在本轮修复后重跑；体积数字与 `perf-budget.json` 基线仍来自 §11.1 的 `cargo make ci` 实测（本次只增删静态词条与少量标记，无新依赖 / 新类 / 新样式文件）。提交前由作者统一跑 `cargo make ci` 收口。
