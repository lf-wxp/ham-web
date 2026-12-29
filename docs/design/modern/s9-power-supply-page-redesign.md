# S9 · 电源供应页重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品页落地**。描述 `/power-supply`（标题「电源供应」）在 S9 CONSOLE 视觉语言下的重新设计；
> 方案已落成页面级板 `pg_power_supply`（`docs/design/modern/s9/src/pages/pg_power_supply.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-pws-*` 段）；
> 2026-12-28 已按 §10 落成现代风产品页（`crates/app/src/pages/power_supply/modern/`），像素风保留旧版「电源类型表 + 概念网格 + 要点清单」（`pages/power_supply/pixel.rs`）；
> 下面「产品页未改」是提案时的基线记录。
> **功能基线**：`crates/app/src/pages/power_supply.rs` 的**现行全部功能**——页头标题「电源供应」/ 副标题
> 「线性电源 · 开关电源 · 稳压供电」；三列表格「电源类型」3 行（类型 / 原理 / 特点）；概念网格「稳压与供电概念」4 条
> （术语 / 说明）；要点列表「选用要点」4 条；路由外壳追加的「自测 3 题」（`/power-supply → 基础`）与
> 「相关主题」3 条（电源与电池 / 电子电路基础 / 收发信机）。逐项对照见 §1.1 与 §4。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-pws-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/power-supply` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`（设计板签名 `tools`、数据契约 `OVR-/power-supply`）。
> 产品 `PageSignature` 就是 `Tools`（`crates/core/src/interaction.rs` 的 `/power-supply` 在 `Self::Tools` 分支）；
> 注册表族 `equipment` 的默认签名也是 `tools`，因此**不需要** `PG_SIG_OVERRIDES`。
> `S9.pages` 仍为 **198** 张：本次 `/power-supply` 落板时页面级 **186**、骨架 **0**（以运行时为准）；
> 撰写窗口内 `/power`、`/meters`、`/measurement-lab`、`/transceiver` 等也在并行落板，运行时随后到 **108 / 78**
> （板号仍 **123 / 198**），最终以 `constants.js` 与覆盖矩阵为准。验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。**本次没有修改任何真实页面、脚本或数据。**

---

## 0. 结论速览

把「一张三行表 + 一张概念网格 + 一段要点清单」改成一座**13.8V 直流供电台（DC POWER BENCH）**：

1. **页头先说明这台供电台在看什么**。左侧是身份（标题 / 英文 / 「3 类电源 · 4 个概念 · 4 条要点 · 21 段原文」/ scope /
   三枚 tag / 三档读法 01 看拓扑 → 02 认母线 → 03 核接线），右侧是一块 320px 宽的**母线示意**
   （线性电源 / 开关电源 / 电池直供三路 → 13.8V 母线 → 电台）。示意只画汇流关系，不读实测纹波、电流或压降。
2. **页头下方 4 项读数把页面规模固定下来**：3 类电源（线性 · 开关 · 电池直供）/ 13.8V 标称母线
   （对应 12V 铅酸浮充）/ 4 站稳压概念（电压 · 纹波 · 压降 · 保护）/ 4 查选用要点（场景 · 干扰 · 余量 · 接线）。
3. **01 电源三型把表格改成三张拓扑卡**。旧表 3 行同权，原理与特点埋在单元格；新页每张卡有
   **一枚形状符号 + 一条按原文「+」「/」拆开的级联链 + 特点整句**。特点句只在「但 / 注意」处分色：
   绿色是原文里的长处，暖色是原文里的代价或提醒，整句连续、不改字序。
4. **02 直流母线把概念网格挂到一条母线上**。四站按 core 顺序：S1 13.8V 标准电压、S2 纹波、S3 压降、S4 过流保护；
   每站右侧一枚示意图形：12V 铅酸浮充 → 13.8V 输出、线性与劣质开关的纹波对比、ΔU 压降、限流 / 短路断路器。
   图形只画相对关系，不标频率、实测值或元件值。
5. **03 选用四查把四条要点变成检查卡**。C1 场景、C2 干扰、C3 余量、C4 接线；每张卡保留原句，摘词只截原句里出现的词
   （基地台 / 便携 / 磷酸铁锂电池 / HF 接收 / 屏蔽 / 共模扼流圈 / 额定电流 / 最大发射电流 / 20% 余量 / 线径 / 压接 / 压降与发热）。
6. **页尾位置不变**。自测 3 题（题库驱动 · 可空）与相关主题 3 条仍由 `main_content.rs` 追加；
   本板只标位置与行为，不复制题目，也不画假按钮。
7. **能力一条不多**。仍是 3 类 × 3 字段 + 4 条概念 × 2 字段 + 4 条要点 = **21 段原文**；页内没有新增搜索、筛选、排序、
   收藏、已读、掌握度、详情抽屉、复制、分享、导出、打印、外链、计算器或第二个题库。页面不读存档、不写 URL、不发请求。

一句话：**从「一张表和两段清单」变成「先看三型电源如何接到 13.8V 母线，再沿母线认四个稳压概念，最后用四查核对选型与接线」——
原文仍是唯一事实，级联链、得到 / 代价分色、母线示意、四站图示与四查摘词都只是呈现派生。**

> **实测口径**（详见 §1.2、§5.5 与 §8；均为 3000 端口产品页与本地静态设计板，Chromium）：
> - 旧页面（默认像素风）1440×1000：文档总高 **1,865px**；标题 30px；三块正文 **189 / 197 / 185px**；
>   自测 3 题 **776px**；相关主题 **113px**；横向溢出 **0**。
> - 旧页面 1024×900 与 1440 同构（文档总高 **1,865px**）；720×900 文档 **1,947px**（概念块 233px）；
>   390×844 文档 **2,311px**（三块正文 201 / 371 / 249px，自测 902px）；360×800 文档 **2,329px**（自测 920px）；
>   全档横向溢出 **0**。
> - 新设计板 `pg_power_supply` 1440：页面板 **1,114 × 4,078px**；页头 **275px**；读数 **87px**；01 电源三型 **362px**；
>   02 直流母线 **637px**；03 选用四查 **459px**；页尾位置 **262px**；板专用四块 **327 / 832 / 399 / 261px**；
>   横向溢出 **0**。
> - 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360：页面板 **954 × 4,247 / 698 × 5,132 / 586 × 5,845 /
>   643 × 5,649 / 642 × 6,762 / 562 × 6,795 / 430 × 7,289 / 340 × 7,951 / 310 × 8,338px**；全档横向溢出 **0**。
> - 390 手机预览：屏内页面 **366px** 宽、内容 **340px**；`scrollWidth = clientWidth`，**0 横向溢出**。
> - 可读性：设计板把中文叶子统一抬到 ≥ 12px；1440 与 360 复核为 **0 个 < 12px**。暗色与亮色主题各看一轮，
>   母线、纹波波形、ΔU 与断路器在两种主题下都有足够对比。
> - 本次验证：`node --check` 通过（`pg_power_supply.js` / `core.js` / `constants.js`）；
>   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`（本页落板瞬间为 107 / 79，随后并行落板一项）、`S9.pages.length = 198`；
>   `/power-supply` 精确落板到 `pg_power_supply`（签名 `tools`、级别 `page`，板头无「· 骨架」）；
>   core 的 **3 类电源（9 段）+ 4 条概念（8 段）+ 4 条要点（4 段）= 21 段原文**在板内**逐字命中**
>   （脚本比对，0 差异，21 组唯一串）；控制台 **0 error / 0 warning**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `KnowledgePage`：标题「电源供应」、副标题「线性电源 · 开关电源 · 稳压供电」 | `shell` / `tools` 词典（`shell.power-supplies` · `tools.linear-supplies-switch-mode`） |
| 页面签名 | `PageSignature::Tools`（`crates/core/src/interaction.rs` 的 `/power-supply` 在 `Self::Tools` 分支） | 无页级动效签名；只读 |
| 电源类型 | `TableSection`：类型 / 原理 / 特点；3 行，表格 `min-w-[640px]` | `SUPPLY_TYPES`（3 条三元组） |
| 稳压与供电概念 | `ConceptsSection`：两列术语网格；4 条 | `SUPPLY_CONCEPTS`（4 条二元组） |
| 选用要点 | `BulletSection`：项目符号列表；4 条 | `SUPPLY_TIPS`（4 条字符串） |
| 页尾自测 | 路由外壳 `TopicQuiz`：`/power-supply → 基础`，从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答 / 答对，可「换一组」 | `topic_quiz::TOPIC_TOPS` + 本地题库；候选不足 3 道按实际条数；无候选整块不出现 |
| 页尾相关 | 路由外壳 `RelatedTopics`：电源与电池、电子电路基础、收发信机 | `core::related::RELATED['/power-supply']` |
| 站内搜索 | `core::search` 收录 3 类 × 3 字段 + 4 概念 × 2 字段 + 4 条要点 = **21 条**，落到 `/power-supply` | 搜索是外壳能力，本页不画搜索框 |
| 多语言 | 页面挂 `data::use_knowledge_i18n()`；标题 / 副标题 / 三个区块标题走 `t()`；core 中文原文走 `kt_tracked()` | `data/i18n/{zh,en,es}` + `data/knowledge-i18n/{en,es}/power_supply.json`（**21 组键**，两语一致） |
| 加载 / 空 / 错误 | 常量恒非空（单测 `supply_data_populated` 断言：类型 ≥ 3 / 概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测块不出现 | 不请求、不落盘 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认 |
| 页尾溯源 | **没有**：`PowerSupplyPage` 只挂 PageHeader / 电源表 / 概念网格 / 要点列表 | 不画「依据 / 核对日期」 |
| 工具关系 | `/power` 电源与电池、`/electronics` 电子电路基础、`/transceiver` 收发信机、`/connectors` 线材与连接器、`/rfi` 射频干扰排查 | **不属于本页**；本页不引用工具数据 |

> **基线口径**：本页是「3 类电源 + 4 个概念 + 4 条要点」的静态速查页。它**没有**搜索、筛选、排序控件、收藏、已读、
> 掌握度、进度存档、详情页 / 抽屉、复制、分享、导出、打印、外链、计算器或第二个题库；也没有页内锚点。
> `/power-supply` 有页尾自测与相关主题（属于外壳），设计板只标位置与行为，不复制题目。

### 1.2 现状实测

旧页（3000 端口产品页，默认像素风；现代风与像素风同构，本轮未单独复测）在 1440 / 1024 / 720 / 390 / 360 的实测：

| 项 | 1440×1000 | 1024×900 | 720×900 | 390×844 | 360×800 |
| --- | --- | --- | --- | --- | --- |
| 文档总高 | **1,865px** | **1,865px** | **1,947px** | **2,311px** | **2,329px** |
| 标题 | 30px | 30px | 30px | — | — |
| 电源类型 | **189px** | **189px** | **189px** | **201px** | **201px** |
| 稳压与供电概念 | **197px** | **197px** | **233px** | **371px** | **371px** |
| 选用要点 | **185px** | **185px** | **185px** | **249px** | **249px** |
| 自测 3 题 | **776px** | **776px** | **776px** | **902px** | **920px** |
| 相关主题 | **113px** | **113px** | **113px** | **113px** | **113px** |
| 横向溢出 | 0 | 0 | 0 | 0 | 0 |

> 视口 1440 时页内正文（标题顶 78px → 选用要点底 780px）约 **702px**；三块正文合计 571px。
> 自测 3 题在 1440 占 776px，是整页最长的一块——这也是新设计把「页尾位置」压成两格、只标位置的原因之一。

### 1.3 问题（现有页面）

1. **表格与清单同权，读不出「三型电源的来路」**。三行表的「原理」列是 `工频变压器 + 整流 + 线性稳压` 这类级联串，
   在单元格里被当普通文本；读者看不到它是一条链路，也看不到三型的差异在「级联几段」。
2. **特点列的长处与代价混在一句里**。「纹波小、无高频干扰，但笨重、效率低、发热大。」——转折词前后的取舍是选型的关键，
   旧页只用同一档灰色排完。
3. **概念网格没有「母线」这个共同对象**。13.8V、纹波、压降、过流保护四条被拆成四张同权卡片；读者要知道它们
   都发生在同一条直流供电链路上，只能自己补。
4. **要点清单缺少「查什么」的索引**。四条要点分别讲场景、干扰、电流余量与接线，旧页没有可扫读的查项；
   20% 余量这类数字埋在长句里。
5. **第一屏没有身份**。标题下直接是三块内容，没有一处说明「本页只看供电、不测纹波、不代算电流」的能力边界。

---

## 2. 设计概念：13.8V 直流供电台（DC POWER BENCH）

### 2.1 一个共同对象：13.8V 母线

三条电源（线性 / 开关 / 电池）在原文里都汇到同一个结果：给电台供电。原文把 13.8V 标准电压列为第一条概念，
并明确「多数电台按 13.8V 设计」。新页因此把 **13.8V 母线**当成全页的共同对象：

- 页头的母线示意把三型电源画成三路输入，汇入一条母线，再送到电台；
- 02 的四个概念挂在同一条母线上，按 S1–S4 顺序展开；
- 图形（电压箭头、纹波波形、ΔU、断路器）都画在「母线 / 线路」这个对象上。

母线是**示意**：只表达「三路汇入、一路供电」的关系，不读实测电压、纹波、电流与压降。

### 2.2 三个层次：来路 → 母线 → 接线

| 层次 | 页面块 | 回答的问题 | 数据 |
| --- | --- | --- | --- |
| 来路 | 01 电源三型 | 电从哪里来？经过几段？长处与代价是什么？ | `SUPPLY_TYPES` 3 × 3 |
| 母线 | 02 直流母线 | 输出是什么样？纹波、压降、保护各是什么？ | `SUPPLY_CONCEPTS` 4 × 2 |
| 接线 | 03 选用四查 | 选型与接线要核对哪四件事？ | `SUPPLY_TIPS` 4 |

页头三档读法 `01 看拓扑 / 02 认母线 / 03 核接线` 就是这三层的导航；它只是读法，不是新功能，也不是 tab。

### 2.3 形式语言：级联、母线脊、仪表微图

- **级联链**：把「原理」按原文自带的 `+` 或 `/` 拆成芯片，用分隔符连起来，链的长度就是原文的段数（3 级 / 2 级 / 2 体系）。
- **母线脊**：02 左侧一条竖线，顶端 `13.8V`、底端 `0V`，四张站卡像从母线上接出的四个测点。
- **仪表微图**：纹波用两条 26px 高的迷你波形（线性 / 劣质开关），压降用 ΔU 箭头，保护用断路器符号；
  全部标「示意 · 非实测」或由面板脚注统一声明。

这三种形式都只服务扫读，原文整句仍在每张卡里。

---

## 3. 版式与信息架构

### 3.1 页面骨架

```
页头（身份 / 计数 / 副标题 / 说明 / 三档读法 / tags / scope）  ┊  320px 母线示意 + 侧注
4 项读数（3 类 / 13.8V / 4 站 / 4 查）
01 电源三型 / TOPOLOGY（3 张拓扑卡：符号 + 级联链 + 特点整句分色）
02 直流母线 / 13.8V RAIL（母线脊 + S1–S4 四站 + 四张示意图形）
03 选用四查 / CHECKS（C1–C4 四张检查卡：查项 + 原句 + 摘词）
页尾 / AFTER（自测 3 题 · 相关主题 3 条，路由外壳追加）
版式状态 / LAYOUT
数据契约 / DATA CONTRACT
改版对照 / WHAT CHANGED
族级参考 / FAMILY REFERENCE
```

### 3.2 页头

- 左栏宽度自适应；右栏固定 **320px**（母线示意 + 侧注）。
- 身份行：kicker `EQUIPMENT / POWER SUPPLY` → 标题 30px → 英文小标 → 计数行
  `3 类电源 · 4 个概念 · 4 条要点 · 21 段原文`（计数由真实集合长度派生）。
- 副标题沿用产品原文「线性电源 · 开关电源 · 稳压供电」。
- 说明段：明确「只做静态速查」「不接仪器、不测纹波、不代算电流与线径」。
- 三档读法用 role=list；三枚 tag 是设计标注（`STATIC · 编译期` / `SIG · TOOLS` / `13.8V 母线`），不是产品字段。
- scope 行：电池化学与整机供电属于 `/power`，整流与滤波电路属于 `/electronics`，整机指标属于 `/transceiver`。

### 3.3 4 项读数

| 读数 | 值 | 说明 | 来源 |
| --- | --- | --- | --- |
| 电源类型 | 3 类 | 线性 · 开关 · 电池直供 | `SUPPLY_TYPES.length` |
| 标称母线 | 13.8 V | 对应 12V 铅酸浮充 | 原文「13.8V 标准电压」 |
| 稳压概念 | 4 站 | 电压 · 纹波 · 压降 · 保护 | `SUPPLY_CONCEPTS.length` |
| 选用要点 | 4 查 | 场景 · 干扰 · 余量 · 接线 | `SUPPLY_TIPS.length` |

读数是页面规模，不是测量值：13.8V 是原文标称值，其余是集合长度。

### 3.4 01 电源三型

每张拓扑卡的结构：

```
[形状符号 44×32] [01] [线性电源]              [3 级]
原理   [工频变压器] + [整流] + [线性稳压]
特点   纹波小、无高频干扰，|但笨重、效率低、发热大。
```

- **级联链**只按原文的 `+` / `/` 拆分：线性 3 段、开关 2 段、电池 2 体系；不补第四段、不标元件型号与参数。
- **特点整句**连续显示，只在 `|` 标记处分色：前半段绿色（长处），后半段暖色（代价 / 注意）。
  `|` 是设计标记，去掉后与 core 原句逐字相同。电池直供没有「但」，在「注意电压范围」前分色。
- 卡片的 tone：线性 = 金（工频 / 热）、开关 = 蓝（高频）、电池 = 绿（化学）。
- 形状符号只画正弦 / 方波 / 电芯，不标型号、电压或波形参数。

### 3.5 02 直流母线

- 母线脊：一条竖线，顶端 `13.8V`、底端 `0V`；四站卡片左缘各有一条短接线接回母线。
- 四站结构：`S1` 序号 + 术语 + 原文整句 + 右侧示意图形。
- 图形：
  - S1 电压：`12V 铅酸浮充 → 13.8V 输出` 两块读数板；
  - S2 纹波：线性（绿色小波纹）与劣质开关（橙色密集方波）两条迷你波形 + `示意 · 非实测`；
  - S3 压降：一段导线 + 两个节点 + `ΔU` 向下箭头 + `电源线 + 接头`；
  - S4 保护：断路器符号 + `限流` / `短路` 两枚摘词。
- 站序 S1–S4 = core 源顺序；站序只表示读法，不表示施工顺序。

### 3.6 03 选用四查

- 2 × 2 卡片；每张：`C1` 方框 + 查项（场景 / 干扰 / 余量 / 接线）+ 原句 + 摘词。
- 摘词全部是原句里出现的词，不新增推荐顺序或数值。
- 「20% 余量」只在 C3 原句里出现；本页不代算具体电流。

### 3.7 页尾位置

- 两格：自测 3 题（题库驱动 · 可空）与相关主题 3 条（静态登记）。
- 自测按 `/power-supply → 基础` 抽题；候选不足按实际条数，无候选整块不出现。
- 相关主题顺序：电源与电池 / 电子电路基础 / 收发信机。
- 本板只标位置与行为，不复制题目、不画假按钮。

---

## 4. 功能模块的呈现方式（逐项）

### 4.1 电源类型：表格 → 三张拓扑卡

| 旧页 | 新页 |
| --- | --- |
| 三列表格；3 行同权；`min-w-[640px]`，窄屏横向滚动 | 3 张卡；每张含符号 / 序号 / 名称 / 段数 / 级联链 / 特点整句 |
| 「原理」是一段文本 | 按原文分隔符拆成可数的芯片链；链长 = 原文段数 |
| 「特点」是一段同色文本 | 整句连续，按 `但 / 注意` 分色；不删字、不改序 |
| 无分组、无图形 | 线性 / 开关 / 电池三种 tone + 三枚形状符号 |

### 4.2 稳压与供电概念：网格 → 母线四站

| 旧页 | 新页 |
| --- | --- |
| 两列 `<dl>` 网格；4 条同权 | 母线脊 + 4 张站卡；站号 S1–S4 |
| 只有术语与说明 | 每站增加一枚示意图形（电压板 / 纹波 / ΔU / 断路器） |
| 无「共同对象」 | 四站挂在同一条 13.8V 母线上，顶端 13.8V、底端 0V |
| 无图形边界声明 | 图形统一标示意；脚注说明不标实测值、频率或元件值 |

### 4.3 选用要点：列表 → 四查卡

| 旧页 | 新页 |
| --- | --- |
| 4 条项目符号；同权重 | 4 张检查卡；查项 + 原句 + 摘词 |
| 20% 余量埋在长句 | C3 仍保留原句；摘词「20% 余量」帮助扫读 |
| 无场景 / 干扰 / 余量 / 接线的索引 | C1 场景 / C2 干扰 / C3 余量 / C4 接线 |

### 4.4 页面身份与文案

- 标题 / 副标题 / 区块标题走 `t()`：`shell.power-supplies` · `tools.linear-supplies-switch-mode` ·
  `common.power-supply-types` · `common.regulation-and-power-supply` · `tools.selection-notes`。
- **本板的三个区块名是设计命名**：01 电源三型 / 02 直流母线 / 03 选用四查；产品旧名分别是
  电源类型 / 稳压与供电概念 / 选用要点。若落地，区块名可保留旧名，或按本方案改名并补词典；本板两者都标在数据契约里。
- 英文小标（TOPOLOGY / 13.8V RAIL / CHECKS / DC BUS）是设计标注，不是产品译文。

### 4.5 页尾外壳

- 自测与相关主题由 `main_content.rs` 追加，不属于本页数据契约；本板不复制题目、不画按钮。
- 自测的交互仍是「作答即判分 / 换一组」；相关主题是跳转链接。

### 4.6 搜索 / 译文 / 空态 / 写入边界

- **搜索**：`core::search` 收录 21 条（3 × 3 + 4 × 2 + 4），落到 `/power-supply`；本页不画搜索框。
- **译文**：21 段正文经 `kt_tracked` 挂 `data/knowledge-i18n/{en,es}/power_supply.json`（21 组键，两语一致）；
  界面标题与区块标题走 `t()`。译文缺失回退中文。
- **空态**：常量恒非空；本页没有加载 / 错误 / 空态。只有页尾自测在题库无候选时整块不出现。
- **写入**：不写 URL / 不落盘 / 不发请求。

### 4.7 明确不存在的功能

本页没有：搜索框、筛选、排序、分组切换、详情抽屉、收藏、已读、掌握度、学习进度、复制、分享、导出、打印、
外链、计算器、单位换算、测量仪表、波形采集、第二个题库。页内没有任何输入控件或按钮（除路由外壳的搜索 / 设置等全局控件）。

---

## 5. 视觉样式说明

### 5.1 token 与色相

页面级变量：

```css
.s9-pws-page {
  --pws-tone: var(--line-strong);
  --pws-ink: var(--muted);
  gap: 14px;
}
.s9-pws-page [data-tone='accent'] { --pws-tone: var(--accent); --pws-ink: var(--accent-ink); }
.s9-pws-page [data-tone='blue']   { --pws-tone: var(--blue);   --pws-ink: var(--blue); }
.s9-pws-page [data-tone='green']  { --pws-tone: var(--green);  --pws-ink: var(--green); }
.s9-pws-page [data-tone='gold']   { --pws-tone: var(--gold);   --pws-ink: var(--gold-ink); }
.s9-pws-page [data-tone='red']    { --pws-tone: var(--red);    --pws-ink: var(--red); }
```

| 对象 | tone | 理由 |
| --- | --- | --- |
| 线性电源 | gold | 工频变压器 / 发热 / 铜线的暖色联想 |
| 开关电源 | blue | 高频开关的冷色 / 仪器感 |
| 电池直供 | green | 化学储能 / 便携 |
| S1 13.8V | accent | 母线标称值，页面的主读数 |
| S2 纹波 | blue | 交流残余 / 波形 |
| S3 压降 | gold | 线损 / 接头 |
| S4 过流保护 | red | 保护 / 故障 |
| C1 场景 / C2 干扰 / C3 余量 / C4 接线 | green / blue / gold / accent | 与对应概念 / 电源的色相呼应 |

表面：`--surface`（面板）/ `--surface-2`（卡片）/ `--surface-3`（摘词）/ `--screen-bg`（读数板、级联芯片、图形底）。
线：`--line`（常规）/ `--line-strong`（母线脊、级联芯片、导线）。文字：`--fg` / `--muted`。
绿色长处用 `color-mix(in srgb, var(--green) 12%, transparent)`；暖色代价用 `--wash` + `--accent-ink`。

### 5.2 字体与字号

- 标题：30px（≥1025）/ 24px（≤720）/ 20px（360）。
- 正文：12.5–13px；说明 / 脚注 12px；中文**不允许低于 12px**（设计板渲染后自动兜底，本页复核 0 个 <12px）。
- 仪器微标签（ASCII）：kicker 11px、单位 9–10px、`SCOPE` 10px、`SCHEMATIC` / `CHECK` 9.5px。
- 数字读数：读数 24px（≤480 为 22px）；页尾数字 34px（360 为 26px）。
- 字体族沿用设计板：标题 S9 Display / S9 Sans，数字与标签 S9 Mono。

### 5.3 图形语言

| 图形 | 画法 | 边界 |
| --- | --- | --- |
| 母线示意 | CSS 横线 + 竖母线 + 节点 + 负载框 | 只画三路汇入与输出；不标型号、纹波、实测电流 |
| 三型符号 | SVG 正弦 / 方波 / 电芯 | 只表达连续 / 开关 / 化学的印象；不标参数 |
| 纹波 | 两条 116 × 26 的迷你波形 | 只画「小 / 大」的相对关系；标「示意 · 非实测」 |
| 压降 | 导线 + 两个节点 + ΔU 箭头 | 只标 ΔU；不写电压数值 |
| 过流保护 | 断路器符号 + 摘词 | 只画开关与两个触点；不标额定电流 |
| 母线脊 | 竖线 + 13.8V / 0V 端帽 + 站卡短接线 | 站序不是施工顺序 |

### 5.4 动效

- 只用设计板既有的入场节奏：`.s9-board-body > *` 的 `--i` 错峰，页面块按 `S9.attrI(1..6)` 排序。
- 本页没有自定义动画、没有无限循环、没有滚动监听；母线、波形与 ΔU 都是静态 SVG/CSS。
- `prefers-reduced-motion` 由设计板的全局开关处理；本页不新增例外。

### 5.5 响应式

| 档位 | 版式 |
| --- | --- |
| ≥ 1025px | 页头左文右 320px 母线示意；读数 4 格；01 三列；02 母线脊 + 四站（图示右 232px）；03 2 × 2；页尾 2 格；板尾四块 |
| 721–1024px | 页头纵排，母线示意整宽（≤ 460px）；读数 2 × 2；01 单列横卡（符号左、文案右：190px + 1fr）；02 站行仍三段（≤900 图示下移）；03 2 列；页尾 2 格 |
| ≤ 720px | 页头纵排；读数 2 × 2；01 / 02 / 03 / 页尾 / 板尾全部单列；级联链与摘词换行不截断；纹波与压降图形随容器缩放 |
| ≤ 480px | 读数 22px；母线示意列宽 1fr / 48px / 66px；站号 16px；压降与纹波标签 12px |
| 360 手机预览 | 标题 20px；读数 22px；页尾数字 26px；母线示意列宽 1fr / 44px / 62px；无横向滚动 |

实测页面板宽度 / 高度见 §0 与 §8.3。

### 5.6 无障碍

- 语义：页面标题 `h2`，三个区块各有一个 `h3`（`s9-sr-only` 提供可读标题），页尾两格 `h4`。
- 列表：母线四站是 `<ol>` / `<li>`；读法、图例是 `role=list` + `role=listitem`；级联链是带标签的文本序列。
- 母线示意：`role="img"` + 完整中文 `aria-label`；内部的源名与负载框由标签统一描述，装饰线不单独朗读。
- 装饰图形：SVG 一律 `aria-hidden` + `focusable="false"`；`ΔU` 文本不是唯一信息源，脚注同时说明「只标 ΔU」。
- 字号：中文叶子 ≥ 12px；1440 / 360 复核 0 个低于 12px。
- 对比：色相全部走 token，亮 / 暗主题分别取 `--gold-ink` / `--accent-ink` 等；长处 / 代价不只靠颜色，文本本身有「但 / 注意」。
- 键盘：本页没有新增可聚焦控件；页尾自测与相关主题沿用外壳的键盘行为。

---

## 6. 与旧页面的差异点

| 维度 | 旧页 | 新页（设计板） |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题，直接进三块内容 | 页头身份 + **13.8V 母线示意** + 4 项读数 + 三档读法 + scope |
| 结构 | 电源类型表 → 概念网格 → 要点清单 | **01 电源三型** → **02 直流母线** → **03 选用四查** → 页尾位置 |
| 电源类型 | 3 行三列表格；原理 / 特点埋在单元格 | **3 张拓扑卡**：符号 / 级联链 / 特点整句分色 |
| 概念 | 4 条两列术语网格 | **母线脊 + 四站**：S1–S4 / 原句 / 电压板 / 纹波 / ΔU / 断路器 |
| 要点 | 4 条同权 bullet | **4 张检查卡**：查项 / 原句 / 摘词 |
| 页尾 | 自测 + 相关主题 | 位置与行为不变，只标三题与三条 |
| 手机 | 表格 `min-w-[640px]`，390 下横向滚动 | 单列卡片；级联链与图形换行，**无横向滚动** |
| 视觉 | 通用知识页卡片流 | 仪器语言：母线脊 / 级联链 / 示意波形 / ΔU / 断路器 |
| 能力 | 3 × 3 + 4 × 2 + 4 = 21 段 | **一条不多**：无搜索 / 筛选 / 详情 / 收藏 / 计算 / 存储 |
| 边界 | 不测纹波、不代算电流 | 仍不引入；只重排产品页现有 21 段 |

旧页高度与新页高度不是同一种口径：旧页含完整的自测 3 题（1440 为 776px），新板只画「页尾位置」两格；
新板另含四块**设计板专用**的版式 / 契约 / 改版 / 族级面板。因此不能拿两边总高直接当「设计变长 / 变短」的结论。
可比较的是**读者可见的页面块**：旧页三块正文 571px；新板六块内容（页头 275 + 读数 87 + 01 362 + 02 637 + 03 459 + 页尾 262 + 5 处 14px 间隔 = **2,152px**）。
增长来自母线示意、四项读数、三张拓扑卡、母线脊与四站图示、四张检查卡与页尾位置。

---

## 7. 设计板落板

### 7.1 文件与注册

| 项 | 落点 |
| --- | --- |
| 页面板 | `docs/design/modern/s9/src/pages/pg_power_supply.js`（原 7 行骨架原位替换） |
| 样式 | `docs/design/modern/s9/style/page-specific.css` 的 `.s9-pws-*` 段（页头 / 示意 / 读数 / 三型 / 母线 / 四查 / 页尾 / 板尾 + 响应式） |
| 数据契约 | `docs/design/modern/s9/src/core.js` 的 `ROUTE_DATA_OVERRIDES['/power-supply']` |
| 提升 | `docs/design/modern/s9/src/constants.js` 的 `PROMOTED_PAGE_BOARDS` 加入 `pg_power_supply` |
| 覆盖矩阵 | `docs/design/modern/s9-console-page-coverage.md` 的 `/power-supply` 行改为页面级，并在 §4.1 增补来源行 |
| 文档索引 | `docs/README.md` 的「设计文档」表增补本文 |
| 产品页 | **未改**：`crates/app/src/pages/power_supply.rs` / `crates/core/src/power_supply.rs` / 现代风 / 像素风均未动 |

### 7.2 数据与派生

- **原文**：`SUPPLY_TYPES` 3 × 3 + `SUPPLY_CONCEPTS` 4 × 2 + `SUPPLY_TIPS` 4 = 21 段，逐字照录；
  脚本比对 0 差异，21 个唯一字符串。
- **派生**：
  - 级联链（按 `+` / `/` 拆段）与段数（3 级 / 2 级 / 2 体系）；
  - 得到 / 代价分色（按 `|` 标记，去掉标记等于原句）；
  - 母线示意（三路 → 13.8V → 电台）；
  - 四站站号 S1–S4 与四张图示；
  - 四查查项 C1–C4 与摘词（只截原句出现的词）。
- **不派生**：不新增器件、参数、频率、实测值、推荐顺序或第二套题库。

### 7.3 覆盖与计数

- `S9.pages.length = 198`；页面级 **108**（28 主路径 + 80 提升）/ 骨架 **78**；板号 **123 / 198**。
- 设计板签名 `tools`，级别 `page`，板头无「· 骨架」。
- 覆盖矩阵的 `/power-supply` 行与 §4.1 已同步；`S9.PAGE_LEVEL_COUNT` / `SKELETON_COUNT` 由集合自动派生。

### 7.4 不改产品页

本方案只落在设计板；产品页仍是旧实现。若后续落地：

- 现代风可按 `.md-*` 重新实现页头、表格 / 网格 / 列表，像素风保留或另做；
- 21 段原文与 21 组译文键不变；
- 页尾自测 / 相关主题行为不变；
- 新增的 section 名（01 电源三型 / 02 直流母线 / 03 选用四查）若采用，需要补中英西词条并跑 `cargo make i18n-pack`。

---

## 8. 验收记录

### 8.1 语法与渲染

- `node --check docs/design/modern/s9/src/pages/pg_power_supply.js` 通过；
- `node --check docs/design/modern/s9/src/core.js`、`node --check docs/design/modern/s9/src/constants.js` 通过；
- 设计板 `#/pg_power_supply` 渲染非空 `.s9-pws-page`；控制台 **0 error / 0 warning**；
- `/power-supply` 精确落板到 `pg_power_supply`，板头签名 `tools`、级别 `page`。

### 8.2 原文一致性

脚本把 `crates/core/src/power_supply.rs` 的三组常量解析为 JSON，再与板内 `S9.PWS_TYPES / PWS_CONCEPTS / PWS_CHECKS` 比对：

- `SUPPLY_TYPES` 3 条：名称 / 原理 / 特点全部相等；
- `SUPPLY_CONCEPTS` 4 条：术语 / 说明全部相等；
- `SUPPLY_TIPS` 4 条：原句全部相等；
- 级联链拼接后等于「原理」原句；`feature.replace('|','')` 等于「特点」原句；
- 摘词全部能在原句中找到；
- 共 21 段、21 个唯一串，与页面头计数一致。

### 8.3 响应式与溢出

| 视口 | 页面板宽 | 页面板高 | 横向溢出 |
| --- | --- | --- | --- |
| 1440 | 1,114 | 4,078 | 0 |
| 1280 | 954 | 4,247 | 0 |
| 1024 | 698 | 5,132 | 0 |
| 900 | 586 | 5,845 | 0 |
| 721 | 643 | 5,649 | 0 |
| 720 | 642 | 6,762 | 0 |
| 640 | 562 | 6,795 | 0 |
| 480 | 430 | 7,289 | 0 |
| 390 | 340 | 7,951 | 0 |
| 360 | 310 | 8,338 | 0 |

- 720 与 721 之间因 `width < 721` 断点产生重排（高度从 5,649 跳到 6,762、再落到 6,795），符合预期；
- 390 手机预览：屏内页面 366px 宽、内容 340px，`scrollWidth = clientWidth`；
- 所有档位 `page.scrollWidth - page.clientWidth = 0`，`document.scrollWidth - document.clientWidth = 0`。

### 8.4 可读性 / 主题

- 中文叶子：1440 与 360 复核 **0 个 <12px**（设计板渲染时会把不足 12px 的中文抬到 12px）；
- 暗色主题：页头示意、01 特点分色、02 纹波 / ΔU / 断路器、03 摘词、板尾表格均清晰；
- 亮色主题：面 / 线 / 文字 / tone 全部走 token；绿色长处与暖色代价在亮色下仍可区分，未使用字面色值；
- 母线与导线：暗色 / 亮色下都使用 `--line-strong` / `--accent`，不依赖阴影。

### 8.5 未执行项

- 本轮**未运行 axe**（内置浏览器未提供 axe 注入），只做了标题层级、`role="img"`、列表语义、字号与对比的人工检查；
- 未跑产品 e2e / `cargo make check`：本次只改设计板与设计文档，产品代码与样式未改；
- 未单独复测现代风产品页（默认像素风已测）；现代风与像素风共享同一组内容常量，版式不同不改变功能基线。

---

## 9. 边界与非目标

1. **不增加工具**：不测纹波、不测电流、不计算线径或余量、不做电池续航 / 占空比；
   这些属于 `/tools`、`/power`、`/measurement-lab`。
2. **不增加数据**：不引入 `power` 的电池表、`electronics` 的元件 / 公式、`connectors` 的线材表；
   本页只有 21 段供电原文。
3. **不增加交互**：没有搜索、筛选、排序、收藏、已读、掌握度、详情、复制、分享、导出、打印或第二题库。
4. **不写存储 / URL / 请求**：本页是编译期常量的静态速查。
5. **不把示意画成实测**：母线、纹波、ΔU、断路器都只画相对关系；页面明确写「示意 · 非实测」「不标型号、纹波与实测电流」。
6. **不改真实页面**：本方案是设计提案 + 设计板；产品页、现代风 / 像素风与数据均未修改。

---

## 附录 A：21 段原文（逐字）

### A.1 `SUPPLY_TYPES`（3 × 3）

| # | 名称 | 原理 | 特点 |
| --- | --- | --- | --- |
| 01 | 线性电源 | 工频变压器 + 整流 + 线性稳压 | 纹波小、无高频干扰，但笨重、效率低、发热大。 |
| 02 | 开关电源 | 高频开关 + 变压器 | 轻便高效，但可能产生高频噪声干扰接收。 |
| 03 | 电池直供 | 铅酸 / 磷酸铁锂 | 无纹波与干扰，便携与应急首选，注意电压范围。 |

### A.2 `SUPPLY_CONCEPTS`（4 × 2）

| # | 术语 | 说明 |
| --- | --- | --- |
| S1 | 13.8V 标准电压 | 多数电台按 13.8V（对应 12V 铅酸浮充）设计，稳压电源应输出 13.8V。 |
| S2 | 纹波 Ripple | 输出电压中的交流残余，线性电源纹波小，劣质开关电源纹波大会引入「嗡嗡」声。 |
| S3 | 压降 | 电流在电源线与接头上产生的电压降，大功率发射时需粗线短距离供电。 |
| S4 | 过流保护 | 电源应有限流与短路保护，防止故障时烧毁设备。 |

### A.3 `SUPPLY_TIPS`（4）

| # | 原句 | 查项 | 摘词 |
| --- | --- | --- | --- |
| C1 | 基地台首选线性电源（纹波小、无干扰），便携用磷酸铁锂电池。 | 场景 | 基地台 / 便携 / 磷酸铁锂电池 |
| C2 | 开关电源若用于 HF 接收，需选择电磁兼容好、带屏蔽的产品，必要时加共模扼流圈。 | 干扰 | HF 接收 / 屏蔽 / 共模扼流圈 |
| C3 | 电源额定电流应大于电台最大发射电流，并留约 20% 余量。 | 余量 | 额定电流 / 最大发射电流 / 20% 余量 |
| C4 | 电源线用足线径并可靠压接，避免接头松动导致压降与发热。 | 接线 | 线径 / 压接 / 压降与发热 |

> 以上 21 段与 `crates/core/src/power_supply.rs` 逐字一致；`data/knowledge-i18n/{en,es}/power_supply.json` 各 21 组键。

## 附录 B：类名与组件

| 层 | 内容 |
| --- | --- |
| 页面 | `.s9-pws-page`、`.s9-pws-head`、`.s9-pws-readout`、`.s9-pws-types-panel`、`.s9-pws-rail-panel`、`.s9-pws-checks-panel`、`.s9-pws-after`、`.s9-pws-layouts-panel`、`.s9-pws-contract`、`.s9-pws-changed`、`.s9-pws-family` |
| 页头示意 | `.s9-pws-net`、`.s9-pws-net-body`（role=img）、`.s9-pws-net-srcs`、`.s9-pws-net-bus`、`.s9-pws-net-load`、`.s9-pws-net-note` |
| 三型 | `.s9-pws-type`、`.s9-pws-type-head`、`.s9-pws-glyph`、`.s9-pws-chain`、`.s9-pws-stage`、`.s9-pws-chain-sep`、`.s9-pws-feature` |
| 母线 | `.s9-pws-rail-wrap`、`.s9-pws-rail-spine`、`.s9-pws-station`、`.s9-pws-fig`、`.s9-pws-trace`、`.s9-pws-plate-cell` |
| 四查 | `.s9-pws-check`、`.s9-pws-check-box`、`.s9-pws-check-key`、`.s9-pws-check-tags` |
| 页尾 / 板尾 | `.s9-pws-after-*`、`.s9-pws-layouts`、`.s9-pws-wire`、`.s9-pws-table-wrap` |
| 共享组件 | `F.frame`、`F.panelHead`、`F.tag`、`F.badge`、`F.table`、`F.note`、`S9.attrI` |

## 附录 C：关联文件

- 产品页：`crates/app/src/pages/power_supply.rs`
- 数据：`crates/core/src/power_supply.rs`（`SUPPLY_TYPES` / `SUPPLY_CONCEPTS` / `SUPPLY_TIPS`）
- 检索：`crates/core/src/search.rs`（21 条）
- 页尾：`crates/app/src/app/main_content.rs`、`crates/core/src/topic_quiz.rs`、`crates/core/src/related.rs`
- 译文：`data/knowledge-i18n/{en,es}/power_supply.json`；界面：`data/i18n/{zh,en,es}/{shell,tools,common}.json`
- 设计板：`docs/design/modern/s9/src/pages/pg_power_supply.js`、`docs/design/modern/s9/style/page-specific.css`、`docs/design/modern/s9/src/core.js`、`docs/design/modern/s9/src/constants.js`
- 覆盖：`docs/design/modern/s9-console-page-coverage.md` §6 / §4.1


---

<a id="landing"></a>

## 10. 产品落地记录（2026-12-28）

现代风 `/power-supply` 已按本方案落成 S9「直流供电台」（DC POWER BENCH）：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `3 类电源 · 4 个概念 · 4 条要点 · 21 段文字` / 副标题 / 导语 / 三档读法索引 / 范围说明 + 320px 13.8V 母线示意）→ 4 项读数 → 01 电源三型（3 张拓扑卡：符号 / 级联链 / 特点分色）→ 02 直流母线（母线脊 + S1–S4 四站 + 四张示意图形）→ 03 选用四查（C1–C4 检查卡）。像素风保留旧版「电源类型表 + 概念网格 + 要点清单」（`pixel.rs`）。维度与设计板一致：无搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 复制 / 导出 / 计算 / 存储 / 请求；页内没有按钮；页尾「自测 3 题」与「相关主题 3 条」仍由路由外壳追加、不画进页面；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名徽标与页尾说明不进页面。

- **文件与划分**：`crates/app/src/pages/power_supply.rs` 拆为文件夹模块 `crates/app/src/pages/power_supply/`：`mod.rs` 按皮肤派发（`set_title("shell.power-supplies")`；两套皮肤都渲染 core 中文原文，`data::use_knowledge_i18n()` 在派发前挂一次）；`pixel.rs`（`PixelPowerSupplyPage`，旧版 `KnowledgePage` + 三列表格 + 概念网格 + 要点清单不变）。现代风拆为 `crates/app/src/pages/power_supply/modern/` 的 16 个文件（13 个一文件一组件 + `mod.rs` / `labels.rs` / `tests.rs`）：`page.rs`（`ModernPowerSupplyPage`：页头、读数与 01 同步挂载；02 / 03 各包 `Deferred`，占位 34rem / 21rem）、`head.rs`（`ModernInstrumentHead` + 导语 + `ModernReadPath::Steps` 三步 + 范围说明）、`head_side.rs` / `net.rs`（320px 母线示意与读图注）、`glyph.rs`（正弦 / 方波 / 电芯三枚 56×40 符号）、`readouts.rs`（`ModernReadoutBand` `Inline` + 色序金 / 行动橙 / 蓝 / 绿）、`types_panel.rs` / `type_card.rs`（01 电源三型）、`rail_panel.rs` / `station.rs` / `fig.rs`（02 直流母线 + 四张图形）、`checks_panel.rs` / `check_card.rs`（03 选用四查）、`labels.rs`（core 元数据 → 词条键映射与派生文案）。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentCounts::Groups` 4 组）、`ModernReadPath`（`Steps`）、`ModernReadoutBand`（`Inline` + `tones`；`BandReading::live` 沿用 `/power` 落地的共享能力，`13.8V` / `13.8 V` / `13,8 V` 随语言切换）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`，三块面板用默认正文内距（四向 14px，不写 `flush`））、`ResponsiveGlyph`（纹波迹线按盒宽重绘，`ham_web_core::page_head_svg::fit_svg_geometry`）、`Deferred`、`TextValue`、`i18n::{t, tf, tp}`、`data::kt_tracked`、`util::set_title`、`kit::is_modern_at_mount()`。未新增页面级通用组件。
- **数据口径与 core 派生**（`crates/core/src/power_supply.rs`，均有单测）：`SUPPLY_TYPES`（3 条 × 3 字段）、`SUPPLY_CONCEPTS`（4 条 × 2 字段）与 `SUPPLY_TIPS`（4 条）仍是唯一事实（21 段原文不变）；新增 `SUPPLY_TYPE_META`（编号 / 色相 / 符号键）、`SUPPLY_CONCEPT_META`（站号 S1–S4 / 色相 / 图形键）、`SUPPLY_CHECK_META`（编号 C1–C4 / 色相 / 查项 / 3 条摘词）、`supply_stage_parts` / `supply_stage_join`（按原文 ` + ` / ` / ` 拆段，对本地化整句同样成立）、`supply_feature_parts`（按「但 / 注意」与英 / 西语 `but` / `pero` / `mind` / `vigile` 分长处与代价，拼起来等于原句）与 `supply_segment_count`（3 × 3 + 4 × 2 + 4 = 21）。单测覆盖：元数据长度与编号、摘词逐条出现在对应原句且互不重复、三型原理拆段与连接符、中 / 英 / 西语特点分色拼回原句、段数 21。
- **i18n**：新增 53 条三语 `knowledge.pws-*` 词条（`i18n-pack` 重跑，zh / en / es 各 3,695 条；运行时语言包 en / es 各 10,081 条）；复用既有词条（`shell.power-supplies`、`tools.linear-supplies-switch-mode`、`common.principle`、`exam.reference-phrases-col-scene`（场景）、`knowledge.anz-tag-noise`（干扰）、`tools.stub-match-short`（短路）、`knowledge.mdt-role-output`（输出）、`knowledge.dvn-hop-radio`（电台）、`knowledge.aa-aperture-flag`（示意 · 非实测）、`knowledge.pw-bus-reading`、`knowledge.pw-readout-bus-sub`、`knowledge.pt-chip-choke`、`knowledge.cn-word-shield`、`knowledge.wspr-segment-count`、`exam.confusables-concepts-count`（`{} 个概念`）、`knowledge.cw-tip-count`（`{} 条要点`）、`knowledge.rst-level-count`（`{} 级`）、`knowledge.exam-comparison-count-systems`（`{} 体系`）、`knowledge.anz-scope-label`、`knowledge.pol-readpath-label`、`knowledge.fl-readpath-aria`、`knowledge.fl-readout-aria`）。3 类电源名称 / 原理 / 特点、4 条概念与 4 条要点仍走 `kt_tracked`（`data/knowledge-i18n/{en,es}/power_supply.json` 21 组键不变）；`pws-count-types` / `pws-types-meta` / `pws-rail-meta` 在 en / es 配了 `one` / `other` 复数变体。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/101-power-supply.css`（81 个 `md-pws-*` 类，`md-pws-page` 14 处声明），在 `kit.css` 注册；`09-page-head.css` 19 + 1 + 2 处、`12-instrument.css` 6 处名单加入 `.md-pws-page` / `.md-pws-title-en` / `.md-pws-count`；同步 `docs/ui/modern-classes.md`（6,319 → 6,400 个类，267 → 268 组）。断点归一化为 `(width >= 1024px)` / `(width < 1024px)` / `(width < 900px)` / `(width < 720px)` / `(width < 640px)` / `(width < 480px)`；标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 20px）。色相只走 token（`--pws-tone` 染线 / 图形、`--pws-ink` 染文字，文字取 `-ink` 档；绿 / 暖分色底走 `color-mix(in srgb, var(--md-green) 12%, transparent)` 与 `--md-accent-wash`）；圆角走 `--md-r-*`（图例与分色底的小圆角用 `calc(var(--md-r-xs) / 2)`）。读数带在页面内覆盖为设计板取值（`--md-surface-2` 底、8 / 14 内距、24px / 600 数字、12px 标签、`<480` 8px 与 22px 数字）。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · TOOLS` / `13.8V 母线` 签名徽标；01–03 面板的来源 / 派生 / 逐字照录脚注与「原文照录」meta 尾巴；设计板专用面板（版式状态 / 数据契约 / 族级参考 / 页尾位置）与页尾板注；导语去掉「静态」与页尾外壳说明并改写为「只做速查…」；面板 meta 只留可读计数（`3 类 · 3 × 3 字段`、`4 站 · 图形为示意`、`4 条`）；保留读图与扫读提示（示意不读实测纹波、电流或压降；站序只表示读法，不表示施工顺序；每站图形只画相对关系；`示意 · 非实测`）。
- **产品映射与取舍**：
  - **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 等宽后缀 / 4 组派生计数 `3 类电源 · 4 个概念 · 4 条要点 · 21 段文字`（设计板写 `21 段原文`，按既有「段文字」先例） / 副标题；导语、三步读法索引与范围说明放 `children` 的 `.md-pws-head-main`；右栏 320px 为母线示意 + 读图注（`<1024` 落到读法与范围说明之后铺满整宽，栏距 24px / `<720` 14px）。母线示意 `role="img"` + 三语 `aria-label` 只包图形（读头 / 三路输入 / 母线 / 负载），注记留在外层卡片作普通文本；三枚符号按 56:40 锁盒（母线示意 30px 宽 / 卡片内 42 × 30）。
  - **4 项读数**：`ModernReadoutBand` 的 `Inline` 版式，`tones` 指定 `金 → 行动橙 → 蓝 → 绿`；量词并进标签词条（`类电源` / `标称母线` / `个稳压概念` / `条选用要点`）；第 2 格值 `13.8V` 走 `BandReading::live`（es 显示 `13,8 V`）。
  - **01 电源三型**：级联链与特点分色都在本地化整句上按 core 规则拆；卡片特点拆成 `[data-kind='gain']` / `[data-kind='cost']` 两个 `span`，整句连续（拼接后等于译文原句）。
  - **02 直流母线**：四站挂在母线脊上（顶端 `13.8V`、底端 `0V`）；电压板 `flex-wrap: wrap` 让英 / 西语长标签折行不溢出；纹波两条迹线走 `ResponsiveGlyph`（`width: 100%`、高 26px、`viewBox` 宽按盒子宽高比重算），压降 / 断路器两张 `148 × 44` 固定比例小图按 `max-width: 220px` 锁盒、不拉伸。
  - **面板底距**：设计板三块面板的脚注（`.s9-pws-foot`）按清理口径不进产品，但保留其留白（8 + 14 / 8 + 12），面板底距 22px（`<640` 20px），与设计板一致；e2e 版式用例的三语 × 13 档 `panelPadB` 断言钉住（见 §12 PWS-R7）。
  - **占位实测**：`Deferred` 占位 34rem（544px）/ 21rem（336px），低于三语 × 13 档实测下限（02 直流母线最小 555.0px · zh 1440；03 选用四查最小 352.0px · zh 1440；en / es 更高）。记录见 [performance.md](../../engineering/performance.md) §2；`power_supply_modern.spec.ts` 用 `MutationObserver` 守卫首帧挂页头 / 读数 / 01 与 02–03 分批挂载。
  - **设计板同步**：`.s9-pws-trace svg` 高度改为固定 26px（与产品一致，纹波迹线不再随整卡拉高）并在 `docs/design/responsive-svg.js` 登记 `{ sel: '.s9-pws-trace svg', vw: 116, vh: 26, fit: 'box', draw: scaleX(116) }`，`press-build` 重生成 `docs/design/pixel/press/s9-pages/power-supply.css`（§8.3 的 390 / 360 高度为落板时按 `height: auto` 记录，现略低）。
  - **页尾边界**：`/power-supply` 在 `topic_quiz::TOPIC_TOPS`（`基础`）与 `core::related::RELATED` 有登记，路由外壳照常追加自测 3 题与相关主题 3 条；页面在 03 选用四查之后自然结束。无页面级循环动画。
  - **验证结果（2026-12-28）**：见 §10.1。

### 10.1 落地验证（2026-12-28）

- **静态守卫**：`cargo fmt --all --check` 零差异；`cargo make check-ui`（现代风圆角只走 `--md-r-*`、反向类名索引）；`cargo make check-structure`（6,400 个 `md-*` 类与索引一致、101 个 kit 分片与 `@import` 一一对应、断点白名单、文档内链通过）；`cargo make i18n-pack`（en / es 各 10,081 条）；`cargo make i18n-check`（三语各 10,081 条、覆盖率 100%、中文释义唯一、无死条目、无多计数文案）；`cargo make e2e-check`（503 条 journey 唯一命中）；`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）。
- **clippy 与单测**：`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-core --lib power_supply::` 6/6（`power_supply` 模块，含原有的 `supply_data_populated`）；`cargo test -p ham-web-app power_supply` 6/6（审核修复补 `every_core_check_key_and_tag_is_registered`）。
- **行为验证（开发服 3000）**：把 `data/knowledge-i18n/{en,es}/*.json` 合并进 `target/dev-dist/data/knowledge-i18n/{en,es}.json` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/power_supply_modern.spec.ts --workers=1` **13/13**（结构 / 符号与迹线几何 / 原地切换语言 / Deferred 分批挂载与占位 / 三语 × 13 档版式 / 5 组 axe 0 违规 / 像素风旧版冒烟）；首轮 en / es 与语言切换用例因 dev 重建清掉合并词典而红（按 `docs/engineering/testing.md` ① 属环境问题），重新合并后 `--last-failed` 3/3 通过；另修了规格自身的 2 处（符号应 6 枚；`.md-pws-net-src` 的导线端点故意外探 5px 不算裁切）。
- **终检与体积**：审核修复后 `cargo make ci` 通过（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。实测：主包 wasm raw 13,666,928 → **13,702,848 B（+35,920 B）**、br 3,401,839 → **3,408,845 B（+7,006 B ≈ +6.8 KiB）**；样式表 raw 2,007,278 → **2,033,161 B（+25,883 B）**、br 163,824 → **165,482 B（+1,658 B ≈ +1.6 KiB）**；JS 胶水 br 16,806 → **16,810 B（+4 B）**；`sw.js` br 5,332 → **5,323 B（−9 B）**；`decode-worker.js` br **2,896 B** 不变。预算上限上调为 wasm 3,430,000 B（余 21,155 B ≈ 0.62%）与样式表 167,000 B（余 1,518 B ≈ 0.91%），`perf-budget.json` 基线与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步。
- **编写期发现并修复**：
  - **PWS-R1 · P3** `md-pws-fig--ripple` / `md-pws-station-head` 两个类名在 Rust 标记里出现但 CSS 没有规则，`check-ui` 反向索引拦下。→ 去掉无样式的类名钩子（ripple 容器只留 `.md-pws-fig`，站名直接挂在 `.md-pws-station-body` 下），DOM 与视觉不变。
  - **PWS-R2 · P3** 4 条计数词条（`{} 个概念` / `{} 条要点` / `{} 级` / `{} 体系`）与既有中文释义重复，`i18n-check` 的「中文释义唯一」规则会拦下。→ 复用 `exam.confusables-concepts-count` / `knowledge.cw-tip-count` / `knowledge.rst-level-count` / `knowledge.exam-comparison-count-systems`，不新增词条。
  - **PWS-R3 · P3** e2e 首轮断言符号数 5，实际母线 3 + 三型卡 3 = 6；并误把 `.md-pws-net-src` 的导线圆点外探 5px 算作裁切。→ 调整期望（不改样式）。

---

<a id="review"></a>

## 11. 落地自查与取舍（2026-12-28）

> 对象：本次 `/power-supply` 现代风落地变更（`crates/app/src/pages/power_supply/`、`101-power-supply.css`、`crates/core/src/power_supply.rs`、三语词条、设计板与文档）。按 `s9-product-copy-cleanup.md` §5 自查清单与 `docs/ui/modern.md` 逐项过一遍。

| 项 | 取舍 / 结论 | 依据 |
| --- | --- | --- |
| 页头计数 | 写作 `3 类电源 · 4 个概念 · 4 条要点 · 21 段文字`（设计板 `21 段原文`），复用既有计数词条 `wspr-segment-count` / `confusables-concepts-count` / `cw-tip-count` | `s9-product-copy-cleanup.md` §2 同类先例 |
| 页头徽标 | `STATIC · 编译期` / `SIG · TOOLS` / `13.8V 母线` 整块不进产品（母线示意自带 `母线示意 / DC BUS` 与 `SCHEMATIC` 头） | 同上 §5 第 3 条 |
| 导语与范围说明 | 导语改写为「只做速查…」并去掉「静态」「页尾外壳」措辞；`SCOPE` 段保留并指向 `/power`、`/electronics`、`/transceiver` | 保留范围说明 |
| 面板 meta | 留 `3 类 · 3 × 3 字段`、`4 站 · 图形为示意`、`4 条`；去掉「原文照录」 | 同上 §5 第 5 条 |
| 读数带量词与标签 | 复用 `ModernReadoutBand` 的 `Inline`，标签把量词并进文案（`类电源` / `个稳压概念` / `条选用要点`），与 `/power` 的 `种电池` / `件应急套` 同口径 | `docs/ui/modern.md` `.md-pw-*` 先例 |
| 13.8V 读数本地化 | 沿用 `BandReading::live`，zh `13.8V` / en `13.8 V` / es `13,8 V` | 共享能力，不重复实现 |
| 级联链 / 特点分色 | 拆段与分色规则放在 core 并对中 / 英 / 西语样本单测；页面只在 `kt_tracked` 的整句上调 core 函数 | AGENTS「不依赖浏览器的逻辑放 core」 |
| 纹波迹线 | 改用 `ResponsiveGlyph`（高 26px、按盒子宽高比重绘），设计板同步并登记 `responsive-svg.js`；压降 / 断路器按 `148:44` 固定比例锁盒不重绘 | `docs/ui/modern.md` §3 第 2–4 条 |
| 符号锁盒 | 56×40 的符号按 viewBox 比例锁盒（卡片内 42×30、母线示意 30×21.4），不铺满拉伸 | 固定比例小图规则 |
| 电压板折行 | `.md-pws-fig--voltage` 允许 `flex-wrap: wrap`：英 / 西语长标签（如 `Flotación plomo-ácido`）在 232px 列宽下换行不溢出 | 三语零溢出 |
| 标题与断点 | 标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 20）；读数带 `<1024` 2 × 2、`<480` 8px 内距与 22px 数字；其余断点与设计板一致 | 共享仪器页 / 读数带规则 |
| 面板底距 | 三块面板底距 22px（`<640` 20px），沿用设计板 `.s9-pws-foot` 的留白（脚注文字不进产品） | 设计板 `.s9-pws-foot`（8 + 14 / 8 + 12） |
| 跨页通用组件 | 未新增页面级组件（复用 `ModernInstrumentHead` / `ModernReadPath` / `ModernReadoutBand` / `ModernPanel` / `ResponsiveGlyph` / `Deferred`） | `AGENTS.md` 复用优先 |
| 页尾与存储 | 无存储 / URL / 请求；页尾自测与相关主题由外壳追加 | 方案 §9 |

### 11.1 已知差异（相对设计板）

- 设计板页头签名徽标与页尾板注是设计期说明，按清理口径不进产品。
- 产品标题 30 / 26 / 24px、设计板 30 / 24 / 20px；产品读数带 `<1024` 折 2 × 2，设计板 `≤1024` 同样 2 × 2。
- 产品读数格把量词并进标签（`3类电源` / `4个稳压概念` / `4条选用要点`），设计板是「数字 + 量词」分列 + 标签 `电源类型` 等；`13.8V` 整串走本地化文本（设计板拆 `13.8` + `V`）。
- 产品读数带边框圆角沿用共享 `ModernReadoutBand`（10px），设计板读数为 `--r3`（8px）。
- 设计板 `.s9-pws-net-bus-v` 把 `13.8` 与 `V` 分两个字号；产品整串用本地化 `13.8 V`（西语 `13,8 V`），保持空格一致。
- 设计板 `.s9-pws-station-head` 与 `.s9-pws-fig--ripple` 是无样式 DOM 钩子；产品去掉（站名直接挂在 body 下，ripple 容器只留 `.md-pws-fig`），视觉不变，满足 `check-ui` 反向索引。
- 设计板 `.s9-pws-trace svg` 原为 `height: auto`；产品为固定 26px 高 + `ResponsiveGlyph` 横向重绘，设计板同步改为 26px 并登记 `responsive-svg.js`（§10）。
- 设计板 `01` 说明与 `02` 说明提到「按 core 顺序」「按原文的 + / 拆」；产品改写成读者语言（按「原理」里的「+」「/」拆成、站序只表示读法）。
- 页头纵排栏距：产品 `<1024` 24px、`<720` 14px（沿用共享仪器页惯例），设计板 `≤1024` 14px。
- 母线示意列宽：产品 `≤480` 用 `48px / 66px`（含 360），设计板 360 手机预览是 `44px / 62px`。

---

<a id="refactory-review"></a>

## 12. 产品审核与修复跟踪（2026-12-28）

> 对象：相对 HEAD 的 `/power-supply` 现代风落地变更（暂存区）。对照设计板 `pg_power_supply` + `.s9-pws-*` 源码、[modern.md](../../ui/modern.md) §5.3 与 [s9-product-copy-cleanup.md](s9-product-copy-cleanup.md) 逐项核对 1:1 结构 / 数据 / 设计期文案清理 / 复用 / 无障碍 / 性能与门禁。结论：1:1 还原、文案清理、逻辑与无障碍通过；发现 P1 × 1、P2 × 1、P3 × 6，全部已修复。勾选表示已修复并通过对应验收。

- [x] **PWS-R4 · P1** 终检与体积未闭环：§10.1 写「终检与体积：见下方「补记」」但全文没有「补记」小节；`perf-budget.json` 与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 仍停在 `/power`（样式表 br 163,824 B、预算 165,000 B，余量仅 1,176 B；新分片 `101-power-supply.css` 独立 br 3,739 B，预计越线）。→ 补跑 `cargo make ci`：实测主包 wasm br 3,411,375 B（+9,536 B）、样式表 br 165,689 B（+1,865 B）、JS 胶水 16,815 B、`sw.js` 5,324 B；预算上限上调为 wasm 3,430,000 B（余 18,625 B ≈ 0.54%）/ 样式表 167,000 B（余 1,311 B ≈ 0.78%），同步 `perf-budget.json` 基线与 §5.1 / §5.2；「终检与体积」填实测数字并删掉「补记」引用。PWS-R7–R10 修复后再跑一次 `cargo make ci` 复核实测（见下方验证）。
- [x] **PWS-R5 · P2** [performance.md](../../engineering/performance.md) §2 的 `Deferred` 占位表缺 `/power-supply` 行，而 `ROADMAP.md`、本文档 §10.1、`modern/mod.rs` 与 `modern/page.rs` 四处都写「见 performance.md §2」。→ §2 补行（02 直流母线 `34rem`、03 选用四查 `21rem`，三语 × 13 档实测 555.0 / 352.0px 下限，`power_supply_modern.spec.ts` 的 `MutationObserver` 守卫说明）。
- [x] **PWS-R6 · P3** `crates/app/src/kit_modern/instrument_head.rs` 顶部注释仍写「全站 58 张现代风仪器页（… 电源与电池）」，未计电源供应（[modern.md](../../ui/modern.md) 已改 59）。→ 改 59 并补「电源供应」。
- [x] **PWS-R7 · P3** 未登记偏离原型：三块面板底距 14px（`<640` 12px），设计板为 `.s9-pws-foot` 的 8 + 14 = 22px（`<640` 8 + 12 = 20px）；[modern.md](../../ui/modern.md) `.md-pws-*` 行又写「末块底距同值（`>=640` 16、`<640` 12）」。→ `101-power-supply.css` 三块面板底距改 22px（`<640` 20px，注释写明沿用设计板脚注位留白），`modern.md` 文案改正；`power_supply_modern.spec.ts` 三语 × 13 档新增 `panelPadB` 断言（三块面板一致）。
- [x] **PWS-R8 · P3** es `knowledge.pws-rail-title` = `02 Bus de continua / 13.8V RAIL`，同页其余西语（`pw-bus-reading` / `pws-intro`）用 `13,8 V`。→ 改 `02 Bus de continua / 13,8 V RAIL`，`i18n-pack` / `i18n-check` 重跑。
- [x] **PWS-R9 · P3** 查项 / 摘词映射用 `_ =>` 静默兜底（`labels.rs` 的 `check_key_key` / `tag_key`），`fig.rs` 的 `SUPPLY_TYPES[0].0` 依赖源表顺序：core 新增查项 / 摘词或调顺序时页面会静默显示错词。→ `labels.rs` 改 `CHECK_KEY_ENTRIES` / `TAG_ENTRIES` 映射表；`modern/tests.rs` 新增 `every_core_check_key_and_tag_is_registered` 逐条核对 core 元数据已登记且映射一一对应；core 测试锁定 `SUPPLY_TYPE_META` / `SUPPLY_CONCEPT_META` 的 tone / glyph / fig 顺序与 `SUPPLY_TYPES` 行名。
- [x] **PWS-R10 · P3** 导语写死「三型 / three / tres」，而页头计数、三张卡由 `SUPPLY_TYPES.len()` 派生。→ `knowledge.pws-intro` 三语改 `{}` 占位（`{} 类电源` / `{} supply types` / `{} tipos de fuente`），`labels::intro_text` 传 `SUPPLY_TYPES.len()`，`tests.rs` 与 e2e `introText` 同步。
- [x] **PWS-R11 · P3** `e2e/tests/table_names.spec.ts` 的 `pixelOnly` 上一轮补了 `/power` 的「常见电池类型」，电源供应像素风仍有 `min-w-[640px]` 的「电源类型」表却不在清单。→ 补 `"/power-supply": ["电源类型"]`，`table_names.spec.ts -g "/power-supply"` 1/1。

本轮改动文件：`crates/app/src/kit_modern/instrument_head.rs`、`crates/app/src/pages/power_supply/modern/{labels,tests}.rs`、`crates/app/style/modern/kit/101-power-supply.css`、`crates/core/src/power_supply.rs`、`data/i18n/{zh,en,es}/knowledge.json`、`e2e/tests/{power_supply_modern,table_names}.spec.ts`、`docs/engineering/performance.md`、`perf-budget.json`、`docs/ui/modern.md`、`docs/design/modern/s9-power-supply-page-redesign.md`、`docs/README.md`、`ROADMAP.md`。

**复核验证（2026-12-28 第二轮，均为实跑）**

- [x] `cargo fmt --all --check` 通过。
- [x] `cargo make check-ui`（23 条规则 + 2 份清单、现代风圆角阶梯与反向类名索引）与 `cargo make check-structure`（6,400 个 `md-*` 类与索引一致、101 个分片、断点白名单、文档内链）通过。
- [x] `cargo make i18n-pack`（en / es 各 10,081 条）→ `cargo make i18n-check`（三语各 10,081 条、覆盖率 100%、中文释义唯一、无死条目、无多计数文案、运行时语言包与 `data/i18n/` 一致）通过；`cargo make knowledge-i18n-check`、`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）、`cargo make e2e-check`（503 条 journey 唯一命中）通过。
- [x] `cargo clippy -p ham-web-core -- -D warnings` 零告警、`cargo test -p ham-web-core --lib power_supply::` 6/6；`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警、`cargo test -p ham-web-app power_supply` 6/6。
- [x] 开发服 3000（trunk 重建后按 `docs/engineering/testing.md` ① 重新合并 `data/knowledge-i18n/{en,es}/*.json` 进 `target/dev-dist`）：`power_supply_modern.spec.ts` **13/13**（含三语 × 13 档新增的面板底距断言与三占位导语）；`table_names.spec.ts -g "/power-supply"` **1/1**。
- [x] 全量 `cargo make ci` 通过（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。最终实测：主包 wasm raw **13,702,848 B** / br **3,408,845 B**（预算 3,430,000 B，余 21,155 B ≈ 0.62%）；样式表 raw **2,033,161 B** / br **165,482 B**（预算 167,000 B，余 1,518 B ≈ 0.91%）；JS 胶水 br **16,810 B**；`sw.js` br **5,323 B**；`decode-worker.js` br **2,896 B** 不变；`perf-budget.json` 基线、[performance.md](../../engineering/performance.md) §5.1 / §5.2 与 §10.1 已同步到终检产物。

> **2026-12-29 面板正文内距统一**：三块面板改用 `ModernPanel` 默认正文内距（四向 14px，不写 `flush`），说明 / 图例 / 三型 / 母线 / 四查容器去掉自带 padding 与 `<640` 的 12px 侧距，改留 8–12px 上间距；`<640` 电压板说明（`Flotación plomo-ácido`）允许折行，避免 320px 西语裁切。`Deferred` 占位 34rem / 21rem 不变（三语 × 13 档复测最低：02 557.0px / en 609.5px / es 673.1px；03 354.0px / 418.8px / 440.9px）；`power_supply_modern.spec.ts` 13/13。
