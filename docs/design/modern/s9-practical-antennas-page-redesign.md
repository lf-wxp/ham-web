# S9 · 实用天线专题页重设计方案

> **性质**：**设计提案 + 设计板落地**。描述 `/practical-antennas`（标题「实用天线专题」）在 S9 CONSOLE 视觉语言下的重新设计；
> 方案已落成页面级板 `pg_practical_antennas`（`docs/design/modern/s9/src/pages/pg_practical_antennas.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-pt-*` 段）；
> **产品已落地（2026-12-26）**：现代风 `/practical-antennas` 已按本方案落成 S9「天线选型盘」
> （`crates/app/src/pages/practical_antennas/modern/`），像素风保留旧版「页头 + 核心概念 + 天线对比表 + 要点」（`pixel.rs`）；
> 落地记录见 §11；未提交变更的审核与修复追踪见 §12。
> **功能基线**：`crates/app/src/pages/practical_antennas/` 与 `crates/core/src/practical_antennas.rs` 的**现行全部功能**——页头标题「实用天线专题」/ 副标题
> 「EFHW、磁环小环、接收天线与倒 V 的选型要点」；`PRACTICAL_ANTENNAS_CONCEPTS` 4 条（名称 / 说明）；
> `PRACTICAL_ANTENNAS_TABLE` 5 行（名称 / 特点 / 适用场景 / `.nec` 模板 id）；`PRACTICAL_ANTENNAS_TIPS` 4 条。
> 路由外壳**没有**追加块：`/practical-antennas` 不在 `topic_quiz::TOPIC_TOPS`（`page_top` 返回 `None`），
> 也不在 `related::RELATED`，因此页尾既无「自测 3 题」也无「相关主题」。逐项对照见 §1.1 与 §4.0。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-pt-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/practical-antennas` 原先由 7 行路由骨架板承接；本次把骨架**原位重建**为页面级板，
> 并登进 `PROMOTED_PAGE_BOARDS`（设计板签名 `read`、数据契约 `OVR-/practical-antennas`）。
> 该页产品 `PageSignature` 是 `Read`（`crates/core/src/interaction.rs` 的 `/practical-antennas` 在 `Self::Read` 分支），
> 与注册表族 `antennas` 的默认签名一致，因此**不需要** `PG_SIG_OVERRIDES`。
> `S9.pages` 仍为 **198** 张：页面级 **186**、骨架 **0**、规格 / 组件板 **12**（本板使页面级 +1、骨架 −1）；
> 板号 **108 / 198**。落板方式见 §7.3，验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。**本次没有修改任何真实产品页面、产品脚本或数据。**

---

## 0. 结论速览

把「标题 + 两列定义 + 一张要横向拖的 4 列表格 + 四条项目符号」改成一座**天线选型盘（THE SHORTLIST）**：

1. **页头先回答「选哪个」，而不是先给表格**。左侧是身份（标题 / 英文 / 「4 概念 · 5 方案 · 2 模型 · 27 段原文」/ 副标题 / scope / 三档读法），
   右侧是一张 340px 宽的**场景 → 候选**选型盘：4 条车道（便携 / 阳台 / 低波段 DX / 野外）各自指向候选，
   两条可加载模型的候选带实心点。车道文字全部摘自「适用场景」与「特点」原文，**不新增推荐顺序**。
2. **把 5 行表格改成一张短名单矩阵**。旧页 4 列 × 5 行、`min-w-[820px]`；新页 **01 候选盘**每行按
   「P1–P5 / 拓扑图标 + 名称 / 特点 / 适用场景原文 / 模型状态」分层。桌面是 5 列矩阵，窄屏是一条条台账；
   场景列保留原文整句，不再塞进一个单元格里横向拖。
3. **把 4 条概念变成 4 张原理注记**。每条概念右侧只画原文里的数字：EFHW 的 `2.5–3.2 kΩ → 49:1 / 64:1 unun → 50 Ω`
   链路、磁环的小环 + 高压可调电容、两条接收天线、倒 V 的 `42 / 50 / 73 Ω` 线性阻抗条。
   原文整段仍在左侧，逐字保留；读图只服务扫读。
4. **把 4 条要点按原文主语分成发射 / 接收两组**。F1 / F2 说 EFHW 的 unun 与磁环电容的耐压（100 W → kV 量级，
   QRP 几瓦 → 数百伏），F3 / F4 说接收天线的 SNR 与 160/80m 优先接收。分组只影响排列，不改变原文顺序。
5. **页尾如实为空**。`/practical-antennas` 既不在 `TOPIC_TOPS` 也不在 `RELATED`，本板画一个「页尾 / AFTER · 0 块」面板，
   三格分别写清「自测不出现」「相关主题不出现」「本页没有溯源行」，**不补假按钮、不为对齐邻页加块**。
6. **修掉手机端的横向滚动**。旧表 820px，390 下只能看到 308px；新页候选盘单列、注记与要点单列，
   390 / 360 / 480 页面横向溢出均为 0。只有板专用契约 / 状态表格保留内部横向滚动，产品内容本身不滚。
7. **能力一条不多**。仍是 4 条概念 × 2 字段 + 5 行对比 × 3 字段 + 4 条要点 = **27 段原文**、**2 个 `.nec` 模板链接**；
   不新增搜索、筛选、排序、详情抽屉、收藏、导出、打印、选型计算器、采购清单或第二个题库。
   场景车道、P1–P5、N1–N4、拓扑图标、阻抗条与模型状态都只是呈现派生。

一句话：**从「一张需要横向拖的对比表」变成「一张选型盘：先在页头按场景找到候选，再在短名单里对字段，
最后用原理注记与要点确认为什么、要注意什么」——原文仍是唯一事实，图形与读数只负责让人更快找到那一条。**

> **实测口径**（详见 §1.2、§3.3、§6.2 与 §8）：
> - 旧页现代风 1440×1000：文档 **1,377px**；正文（页头→要点）**1,177px**；页头 **88px**；三块 **406 / 274 / 300px**；
>   表格 **1134×231**；横向溢出 **0**。
> - 旧页现代风 390×844：文档 **1,696px**；正文 **1,424px**；页头 **76px**；三块 **602 / 306 / 356px**；
>   表格 **820×231**，可见 **308px**（卡内横向滚）；页面横向溢出 **0**。
> - 旧页像素风 1440：文档 **1,051px**；正文 **885px**；三块 **269 / 270 / 185px**；表格 **1164×221**；横向溢出 **0**。
> - 旧页像素风 390：文档 **1,431px**；正文 **1,171px**；三块 **497 / 270 / 267px**；表格 **820×221**，可见 **354px**；横向溢出 **0**。
> - 新设计板 `pg_practical_antennas` 1440：页面板 **1,114 × 4,772px**；页头 **321px**；读数 **85px**；01 候选盘 **570px**；
>   02 原理注记 **649px**；03 要点 **535px**；04 页尾 **259px**；产品内容（页头→页尾）**2,488px**；
>   板专用面板（状态 / 版式 / 契约 / 改版 / 族级）**2,247px**；横向溢出 **0**。
> - 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360：页面板高 **5,038 / 6,913 / 7,841 / 7,804 / 7,933 / 8,107 /
>   8,767 / 9,507 / 10,118px**；页面宽 **954 / 698 / 586 / 643 / 642 / 562 / 430 / 340 / 310px**；
>   1440–360 全档横向溢出 **0**。
> - 手机预览 390：屏内页面 **342px** 宽、**9,331px** 高；产品内容 **5,579px**；`scrollWidth = clientWidth`，**0 横向溢出**；
>   360 / 480 分别为 **9,590 / 8,711px**，均无横向溢出。
> - **新页产品内容与旧页正文对照**：1440 新 **2,488** vs 旧 **1,177**（+111%）；390 新 **5,748** vs 旧 **1,424**（+304%）。
>   这是本方案最大的成本：旧表用横向滚动换高度，新页用高度换可读性。评审若要求压缩，可把窄屏 01 改成
>   「两行式台账」（见 §9），本次不做第二套信息结构。
> - 本次验证：`node --check` 通过（`pg_practical_antennas.js` / `constants.js` / `core.js`）；`S9.pages.length = 198`、
>   页面级 **186** / 骨架 **0**；`/practical-antennas` 精确落板到 `pg_practical_antennas`（签名 `read`、级别 `page`）；
>   core 的 **27 段正文 + 5 组场景 / 特点**在板内**逐字命中**（脚本比对，0 缺失）；重复 `id` **0**；
>   中文叶子 **0 个 < 12px**；控制台 **0 error / 0 pageerror**；axe（WCAG 2.1 AA）暗 / 亮 × 1440 与手机预览 390 **0 违规**；
>   1440–360 十一档与手机预览 360 / 390 / 480 均无页面横向溢出。**未跑产品构建、产品 e2e 与真机。**

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 区块 | 现行内容 | 字段数 | 数据来源 |
| --- | --- | --- | --- |
| 页头 | 标题「实用天线专题」；副标题「EFHW、磁环小环、接收天线与倒 V 的选型要点」 | 2 | `data/i18n/{zh,en,es}/knowledge.json` 的 `knowledge.practical-antenna-topics` 与 `knowledge.how-to-choose-between` |
| 核心概念 | EFHW 端馈半波 / 磁环天线 Mag Loop / 接收天线 / 倒 V / 正 V，各一条说明 | 4 × 2 = 8 | `ham_web_core::practical_antennas::PRACTICAL_ANTENNAS_CONCEPTS` |
| 天线对比 | EFHW / 磁环小环 / Beverage / K9AY loop / 倒 V；名称 / 特点 / 适用场景 / 求解器模型 | 5 × 4 = 20（15 段文字 + 5 个模板 id） | `PRACTICAL_ANTENNAS_TABLE` |
| 模型链接 | `NecTemplateLink`：有模板时给「在求解器中打开」（tooltip 为模板名）；无模板时给 `—`（tooltip「暂无可用模型」） | 2 个链接 / 3 个空串 | `crates/nec/src/nec_templates.rs` + `util::stash_nec_template` |
| 制作与使用要点 | unun 与远端 / 磁环电容耐压 / 接收天线 SNR / 低波段优先接收 | 4 | `PRACTICAL_ANTENNAS_TIPS` |
| 页尾（外壳） | **无**：`page_top("/practical-antennas")` 为 `None`；`RELATED` 无此路由 | 0 | `topic_quiz::TOPIC_TOPS` / `related::RELATED` |
| 溯源 | **无**：页面只挂 PageHeader / 概念 / 卡片表格 / 要点，未使用 `ProvenanceNote` | 0 | `PracticalAntennasPage` |

页面性质：**只读静态选型速查**。无输入、无判分、无筛选、无排序、无收藏、无详情、无分页、无滚动加载、
无 URL 参数、无本地存储、无网络请求。正文中文走知识库词典 `kt_tracked`（`data/knowledge-i18n/{en,es}/practical_antennas.json`，
现有 **24 条正文译文键**；`Beverage` 与 `K9AY loop` 是专名，en / es 与中文相同），
页头标题 / 副标题与三块区块标题走界面词典 `t()`。

**计数口径**：4 条概念 × 2 字段 = 8；5 行 × 3 段文字 = 15；4 条要点 = 4；合计 **27 段原文**。
5 个模板 id 中 2 个非空（`efhw-40m` / `inverted-v-14mhz`），3 个空串表示「暂无可用模型」。

**站内搜索的现状**：`crates/core/src/search.rs` 的 `knowledge_index` 的 `use` 列表**没有** `practical_antennas`，
27 段正文不入索引；只有 `crates/core/src/registry.rs` 里的页面入口可按标题检索。本设计**没有**改动搜索索引
（那是产品能力变更），数据契约里如实登记。

### 1.2 现状实测

旧页在 3000 端口产品页实测（`ui:uiStyle` = `modern` / `pixel`）：

| 视口 | 风格 | 文档高 | 正文高 | 三块高度 | 表格 | 横向溢出 |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 现代风 | 1,377 | 1,177 | 406 / 274 / 300 | 1134 × 231 | 0 |
| 390 | 现代风 | 1,696 | 1,424 | 602 / 306 / 356 | 820 × 231（可见 308） | 0（卡内滚） |
| 1440 | 像素风 | 1,051 | 885 | 269 / 270 / 185 | 1164 × 221 | 0 |
| 390 | 像素风 | 1,431 | 1,171 | 497 / 270 / 267 | 820 × 221（可见 354） | 0（卡内滚） |

> 旧页在 390 下文档不溢出，但表格本体 820px 只能看到 308px：**特点、适用场景、模型三列都要横向拖**。
> 现代风的核心概念是两列 `<dl>`（4 条平铺）；像素风是两列网格。两套皮肤的旧页都是「概念 → 表 → 要点」三块。

### 1.3 六个问题

1. **表格天生不适合这个内容**。5 行 × 4 列，其中「特点」「适用场景」是长文本；820px 在 1134px 下已经紧，
   在 308px 下必须横向拖。旧页的 `min-w-[820px]` 是明确的移动端缺陷。
2. **「选哪个」没有在页头回答**。副标题写着「选型要点」，但第一屏只有标题、副标题和一张表；
   读者要先读完 5 行、再回头对照 4 条概念，才能建立「什么场景 → 哪个方案」的映射。
3. **4 条概念同权排在一张两列网格里**。EFHW 讲端馈阻抗与 unun、磁环讲高压调谐、接收天线讲低噪声、倒 V 讲角度与阻抗；
   这是四种不同的「为什么」，旧页用同一种卡片形态平铺，数字都埋在长句里。
4. **模型列只有「链接 / —」**。2 个可加载、3 个不可加载是这张表最重要的横向差异之一，旧页没有把它做成状态；
   「暂无可用模型」只在 tooltip 里，扫读时看不到。
5. **4 条要点是四段长项目符号**。100 W → kV 量级、QRP 几瓦 → 数百伏这种两档电压埋在句子里；
   「接收天线不承担发射」「低波段优先接收」也没有分组。
6. **页尾是空的，但旧页没有说明**。读者看不到自测与相关主题为什么不存在；设计板也不该替产品补块。
   同时页面没有溯源行，设计不补一条没有来源戳的「依据」。

---

## 2. 设计概念：天线选型盘

### 2.1 一句话

**把「一张要横向拖的对比表」改成一座静态选型盘：页头用 4 条场景车道把人送到候选，01 用短名单对字段，
02 用原理注记解释「为什么」，03 用要点说明「注意什么」，04 如实说明页尾 0 块。**

### 2.2 四层信息

| 层 | 回答的问题 | 旧页对应 | 新页落点 |
| --- | --- | --- | --- |
| 场景 → 候选 | 「我这个场景先看哪个？」 | 无（要读完整张表） | 页头选型盘：4 条车道、5 个候选、2 个实心点 |
| 候选短名单 | 「它有什么特点、适合什么、能不能建模？」 | 4 列 × 5 行表格 | **01 候选盘**：5 行矩阵 / 台账 |
| 原理注记 | 「为什么它能这样馈电？」 | 核心概念 4 条 | **02 原理注记**：4 条 + 数字读图 |
| 使用要点 | 「做的时候注意什么？」 | 制作与使用要点 4 条 | **03 要点**：发射侧 2 + 接收侧 2 |
| 页尾 | 「有没有自测 / 相关主题 / 依据？」 | 0 块、无溯源 | **04 页尾**：三格如实为空 |

### 2.3 为什么是「选型盘 + 短名单 + 注记 + 要点」，而不是五张同权卡片或再加一张大表

- **五张同权卡片**会把「特点 / 适用场景 / 模型」三个可比较字段拆散，读者无法横向对照；
  而本页的核心动作就是对照。
- **再加一张大表**会重复旧页的移动端缺陷；5 行 × 5 列在 340px 下仍然要横向拖。
- **短名单矩阵**在桌面保留列对齐，在窄屏改成带行内标签的台账；同一份 DOM、同一套字段，只换列数。
- **原理注记**必须独立成段：概念解释的是「为什么」，与候选的「是什么 / 适合什么」不是同一层信息；
  把它们塞进候选行会让每行变成 8 个字段。
- **要点分组**是原文主语的归拢，不是新增判据：F1 / F2 的主语是发射与调谐，F3 / F4 的主语是接收。

### 2.4 明确不做交互

本页是**静态速查**，不是选型器：

- 不做场景筛选、候选排序、对比勾选、搜索框、详情抽屉、收藏、导出、打印、分享。
- 不做阻抗 / 长度 / unun 变比计算器；这些属于 `/tools` 与 `/nec`。
- 不做材料采购、施工步骤、器件参数联网查询。
- 不新增题库映射、不新增相关主题、不补溯源行。
- 唯一的交互仍是旧页已有的 **2 个「在求解器中打开」**：点链接写模板 id → 跳到 `/nec` → 挂载时取走并清除。

---

## 3. 版式布局

### 3.1 桌面（≥ 1025px）

```
┌ 页头 ────────────────────────────────────────────────┬ 选型盘 340px ──────┐
│ kicker / 标题 / 英文 / 计数 / 副标题 / 导语           │ 4 场景 → 5 候选    │
│ READ PATH 01 按场景选 · 02 读原理 · 03 查要点         │ ● 可加载 .nec      │
│ tags / SCOPE                                          │ 图例 / 注           │
├ 4 项读数：4 概念 · 5 方案 · 2 模型 · 4 要点 ──────────────────────────────┤
├ 01 候选盘：候选 | 方案/拓扑 | 特点 | 适用场景 | 求解器模型 ────────────────┤
│ P1 EFHW … / P2 磁环小环 … / P3 Beverage … / P4 K9AY … / P5 倒 V …          │
├ 02 原理注记：N1 EFHW        │ N2 磁环天线                                 │
│              N3 接收天线    │ N4 倒 V / 正 V                              │
├ 03 要点：发射与调谐 F1/F2   │ 接收与低波段 F3/F4                          │
├ 04 页尾：自测不出现 | 相关主题不出现 | 无溯源 ────────────────────────────┤
└ 板专用：状态 / 版式 / 契约 / 改版 / 族级 ─────────────────────────────────┘
```

- 版心与其它 S9 板一致：页面板 1,114px，内容宽 1,032px（左右 16px 内边距）。
- 页头左文右图：左侧 `flex: 1 1 auto`，右侧固定 **340px**；两侧 `gap: 24px`。
- 01 矩阵五列：`42px / 190px / 1.02fr / .98fr / 188px`，间距 12px；行内上下 12–13px。
- 02 注记两列等宽，间距 12px；每张卡 `display:flex; flex-direction:column`，读图区 `margin-top:auto`，
  同一行的卡片底边对齐。
- 03 要点两列，每列一个组头 + 两张卡；组头下边框用组的 tone。
- 04 页尾三格等宽；第一格无左边框，第一行无上边框。

### 3.2 断点与重排

| 断点 | 变化 |
| --- | --- |
| ≤ 1024px | 页头纵排，选型盘整宽（不再限宽 460px），图例 2 列等宽网格铺满；读数 2×2；01 从矩阵改台账（隐藏表头，字段带行内标签）；02 仍两列；03 仍两列；04 仍三格。 |
| ≤ 900px | 02 / 03 / 04 改单列；04 的格子改为上边框、无左边框。 |
| ≤ 720px | 标题 24px；选型盘整宽；01 台账保持单列；02 / 03 单列；版式卡单列。 |
| ≤ 640px | 标题 22px。 |
| ≤ 480px | 标题 20px；读数值 21px；EFHW 链路允许换行、隐藏箭头；阻抗条列宽压到 `60px / 1fr / 56px`；面板内边距 12px。 |
| 手机预览 360 / 390 / 480 | 用 `#board[data-view='mobile']` 复写同一组规则；360 下标题 20px、读数值 21px、阻抗条列宽 `60px / 1fr / 56px`。 |

> 窄屏的 01 不是第二套信息结构：DOM 仍是同一行 5 个字段，只是表头隐藏、字段标签显示、五列变一列。

### 3.3 纵向节奏（新板，1440 / 390）

| 区块 | 1440 | 390（视口） | 390（手机预览） |
| --- | --- | --- | --- |
| 页头 | 321 | 765 | 696 |
| 4 项读数 | 85 | 176 | 159 |
| 01 候选盘 | 570 | 1,445 | 1,446 |
| 02 原理注记 | 649 | 1,532 | 1,512 |
| 03 要点 | 535 | 1,140 | 1,121 |
| 04 页尾 | 259 | 620 | 585 |
| **产品内容（页头→页尾）** | **2,488** | **5,748** | **5,579** |
| 板专用面板 | 2,247 | 3,723 | 3,723 |
| **页面板合计** | **4,772** | **9,507** | **9,331** |

> 手机预览 390 的屏内页面是 342px 宽（视口 390 的 `s9-pt-page` 是 340px，差在预览外壳的 2px 边框）；
> 两档内容结构相同。360 / 480 的产品内容分别为 5,802 / 5,170px。

---

## 4. 各功能模块的呈现方式

### 4.0 逐项对照（旧 → 新）

| 旧页 | 新页 | 是否新增能力 |
| --- | --- | --- |
| 页头标题 + 副标题 | 页头 + 场景→候选选型盘 + 三档读法 + scope | 否，选型盘只摘「适用场景 / 特点」原文 |
| 核心概念 4 条（两列定义） | **02 原理注记** 4 条（2×2）+ 数字读图 | 否，读图只摘原文数字 |
| 天线对比 4 列 × 5 行 | **01 候选盘** 5 行矩阵 / 台账 | 否，字段与文字逐字保留 |
| 模型列（链接 / —） | 模型状态「可加载 / 暂无可用模型」+ 模板 id + 链接 | 否，状态是 `template` 空 / 非空的呈现派生 |
| 制作与使用要点 4 条 | **03 要点** 发射侧 2 + 接收侧 2 | 否，分组只按原文主语 |
| 页尾 0 块 | **04 页尾** 三格：自测 / 相关主题 / 溯源 | 否，如实说明不出现 |
| 无选型盘、无读数、无编号 | 场景车道、P1–P5、N1–N4、F1–F4、拓扑图标 | 否，全部是呈现派生 |

### 4.1 页头（身份 + 选型盘 + 三档读法）

- **kicker**：`ANTENNAS / PRACTICAL`（mono，11px，大写，muted）。
- **标题**：`实用天线专题`，30px；右侧英文 `PRACTICAL ANTENNAS`（10.5px，accent ink）。
- **计数**：`4 概念 · 5 方案 · 2 模型 · 27 段原文`（12px，muted，独占一行）。
- **副标题**：`EFHW、磁环小环、接收天线与倒 V 的选型要点`（13px，muted，最大 70ch）。
- **导语**：说明「先按场景归拢 → 再读原理 → 最后查要点」；页尾没有自测与相关主题；不提供选型计算器或采购清单。
- **读法**：`READ PATH` + 三枚胶囊：`01 按场景选` / `02 读原理` / `03 查要点`，分别用 accent / blue / green 的编号。
- **tags**：`STATIC · 编译期`、`SIG · READ`、`2.5–3.2 kΩ → 50 Ω`（第三枚关闭 uppercase，避免把 `kΩ` 写成 `KΩ`）。
- **SCOPE**：左边 2px 竖线 + `只读速查 · 不含选型计算 / 材料采购 / 施工步骤，也不联网取器件参数。`
- **选型盘**（右侧 340px）：
  - 头部 `选型盘 / SCENE → PICK` + `4 场景 · 5 候选`。
  - 4 条车道：`便携 / SOTA·POTA`（空间受限）→ EFHW；`阳台 / 室内`（强干扰市区）→ 磁环小环；
    `低波段 DX 接收`（160/80m · 空间有限）→ Beverage + K9AY；`野外架设 / 应急`（单支撑杆 · 半波偶极变体）→ 倒 V。
  - 候选胶囊：空心点 = 候选，实心点 = 可加载 `.nec` 模板；EFHW 与倒 V 是实心点。
  - 图例 + 注：`场景文字摘自对比表「适用场景」与「特点」；右列只归拢，候选仍按表序，不表示推荐排序。`

**读法**：先沿 4 条车道找到自己的场景；车道右列只归拢，不是推荐排序。读者若已经知道方案名，可直接跳到 01。

### 4.2 4 项读数

| 读数 | 值 | 单位 | 副行 |
| --- | --- | --- | --- |
| 核心概念 | 4 | 条 | 端馈 · 小环 · 接收 · 倒 V |
| 候选方案 | 5 | 个 | 4 条场景车道归拢 |
| 可加载模型 | 2 | 个 | 2/5 挂 `.nec` 模板 |
| 制作与使用要点 | 4 | 条 | 发射侧 2 · 接收侧 2 |

> 四项都由数组长度派生；不是示例读数。读数区与页头之间不插分隔线，靠 14px 的页面 gap。

### 4.3 01 候选盘

- **面板头**：`01 候选盘 / SHORTLIST` + `5 种 · 3 字段 + 模型 · 2/5 可加载`。
- **导语**：说明按 core 原顺序、特点与适用场景逐字照录、拓扑图标与 P1–P5 只服务扫读；
  模型列只区分「可加载」与「暂无可用模型」，不补原因、不补假链接。
- **矩阵表头**（桌面）：`候选 | 方案 / 拓扑 | 特点 | 适用场景 | 求解器模型`。
- **5 行**：

| 编号 | 方案 | 拓扑 | 特点 | 适用场景 | 模型 |
| --- | --- | --- | --- | --- | --- |
| P1 | EFHW 端馈半波 | 端馈线 + 变压器 + 地 | 单端馈电、架设简单、多波段 | 便携、SOTA/POTA、空间受限 | `efhw-40m` · 可加载 |
| P2 | 磁环小环 | 圆环 + 电容 | 体积极小、低噪、带宽极窄需频繁调谐 | 阳台/室内、强干扰市区接收 | — · 暂无可用模型 |
| P3 | Beverage | 长线 + 方向 + 地 | 超长行波天线、方向性强、低噪 | 160/80m 低波段 DX 接收 | — · 暂无可用模型 |
| P4 | K9AY loop | 菱形环 + 地 | 小型环形、可切换方向 | 低波段接收、空间有限 | — · 暂无可用模型 |
| P5 | 倒 V | 单杆 + 两臂 | 单支撑杆、半波偶极变体 | 野外架设、应急通信 | `inverted-v-14mhz` · 可加载 |

- **行结构**：编号（mono）→ 拓扑图标（62×44 的线框）+ 名称 / 英文 → 特点（12.5px muted）→
  适用场景（左侧 2px tone 竖线 + 原文整句）→ 模型状态。
- **模型列**：
  - 可加载：实心点 + `可加载`；下行模板 id（mono 10px）；再下一行「在求解器中打开 →」按钮（26px 高，accent ink）。
  - 暂无：空心点 + `暂无可用模型`；`—`（18px mono）；不放假链接、不补原因。
- **页脚注**：5 条来自 `PRACTICAL_ANTENNAS_TABLE`；2 个模板 id 指向真实 `nec_templates`
  （单测 `table_models_point_at_real_templates` 钉住）；空串是「暂无可用模型」，产品用 `—` 与 tooltip 表达；
  拓扑图标只是示意，不按比例、不改写方案。
- **窄屏**：表头隐藏，行变 `40px + 1fr` 两列；编号在左，方案名在右；特点 / 适用场景 / 模型各占整行，
  每格带一个 9.5px 的 mono 行内标签（`特点` / `适用场景` / `求解器模型`）。模型列变
  `状态 / 模板 id / 按钮` 三列网格，按钮跨两行。

### 4.4 02 原理注记

- **面板头**：`02 原理注记 / WHY IT WORKS` + `4 条 · 27 段原文中的 8 段 · 数字只摘录`。
- **导语**：四条概念不是同权卡片；右侧只把原文里的数字画出来，整段原文仍在左侧。
- **2×2 卡片**：

| 卡 | 概念 | 读图 | 胶囊 |
| --- | --- | --- | --- |
| N1 | EFHW 端馈半波 | `2.5–3.2 kΩ` → `49:1 / 64:1` unun → `50 Ω` | 不是 balun，是 unun / 共模扼流圈 / 短线地网 / counterpoise |
| N2 | 磁环天线 Mag Loop | 圆环 + 电容极板的线图；`小直径环形 + 高压可调电容` | 体积小 / Q 值高 / 阳台 / 楼顶 / 低噪声接收 |
| N3 | 接收天线 | Beverage 与 K9AY 两枚小图标 + 两个名称 | 低波段 DX / 低噪声接收 |
| N4 | 倒 V / 正 V | `90° ≈42 Ω` / `120° ≈50 Ω` / `水平偶极 73 Ω` 三条线性阻抗条 | 50Ω 同轴可直接馈电 / 方向图：8 字 → 近全向 |

- **N1**：链路由三个节点组成；中间 `unun` 节点用 tone 边框强调；节点内标签 9.5px，值 10.5px mono。
  原文的「严格说它不是巴伦（balun）而是 unun」被摘成第一枚胶囊，整句仍在正文。
- **N2**：92×60 的 SVG，圆环 + 顶部电容极板 + 底部馈线；不写字，避免 7px 英文标签成为噪声；
  相邻的「小直径环形 / + 高压可调电容」承担命名。
- **N3**：两枚 62×44 的拓扑小图标（Beverage / K9AY）在上，名称与「低波段 DX · 低噪声接收」在下；
  这填补了同排卡片的高度差，也让「两条接收天线」一眼可见。
- **N4**：三条阻抗条按 42 / 50 / 73 Ω 的**线性比例**画（57.5% / 68.5% / 100%），
  水平偶极用灰色，避免被误读为推荐值；条下保留「50Ω 同轴可直接馈电」与「8 字 → 近全向」。
- **页脚注**：N1 / N3 / N4 的读数逐字来自概念原文；N2 的「高压」来自概念，kV 数字在 03 的 F2；
  倒 V 只做 42 / 50 / 73 Ω 的线性对照，不画角度曲线；EFHW 的 2.5–3.2 kΩ 与 50 Ω 不同量级，
  用链路表达而不画同尺长条。

### 4.5 03 要点

- **面板头**：`03 要点 / FIELD NOTES` + `4 条 · 发射侧 2 + 接收侧 2 · 原文照录`。
- **导语**：按原文主语分组，分组只影响排列，不改变原文顺序。
- **左列 · 发射与调谐 / TX SIDE（2 条）**：
  - **F1 匹配**：EFHW 的 unun 与远端。原文 + 胶囊 `49:1 / 64:1`、`长线对端远离人体与导电物`；
    关联候选 `EFHW 端馈半波`。
  - **F2 高压**：磁环电容的耐压。原文 + 两档电压块：
    头部 `电容两端电压 / 原文两档` + `高压` 旗标；
    `QRP 几瓦 → 数百伏`；`100 W → 数千伏（kV 量级）`（第二行用 gold ink 强调）；
    胶囊 `按功率留足耐压与间距`、`调谐时勿触碰`；关联候选 `磁环小环`。
- **右列 · 接收与低波段 / RX SIDE（2 条）**：
  - **F3 接收**：接收天线不按 SWR 优化。原文 + 胶囊 `不承担发射`、`可与发射天线分离`、`优化信噪比而非驻波比`；
    关联候选 `Beverage`、`K9AY loop`。
  - **F4 低波段**：160/80m 优先接收天线。原文 + 胶囊 `160/80m DX 收听`、`常优于发射天线 + 前置放大`；
    关联候选 `Beverage`、`K9AY loop`。
- **页脚注**：分组是呈现派生；F2 两档电压逐字来自原文，不画连续曲线、不推算中间功率。

### 4.6 04 页尾（0 块）

- **面板头**：`04 页尾 / AFTER` + `路由外壳 · 0 块 · 无溯源`。
- **三格**：
  1. `01 未登记 · 不出现` / **自测 3 题**：`/practical-antennas` 不在 `topic_quiz::TOPIC_TOPS`，
     `page_top` 返回 `None`，题库不抽题，底部不出现自测块。
  2. `02 未登记 · 不出现` / **相关主题**：`/practical-antennas` 不在 `related::RELATED`，
     按当前路由找不到条目，底部不出现相关主题块。
  3. `03 页面内` / **溯源**：`本页没有溯源行。` `PracticalAntennasPage` 只挂 PageHeader / 概念 / 卡片表格 / 要点，
     未使用 `ProvenanceNote`；三条数据都是编译期常量，设计不补一条没有来源戳的「依据」。
- **页脚注**：页尾由 `main_content.rs` 追加；本页三块都不出现，不补假按钮、不为对齐邻页加块。

### 4.7 设计板专用块（不是产品内容）

| 面板 | 内容 | 为什么放在板上 |
| --- | --- | --- |
| 状态与空态 / STATES | 10 条：4 条概念、5 个候选、模板映射、模型状态、页尾 0 块、加载 / 错误、译文缺失、搜索、窄屏 | 说明静态页只有这些分支；空态只可能来自外壳 |
| 版式状态 / LAYOUT | 桌面 / 平板 / 窄屏 / 手机预览四张卡 | 记录 3 档重排与 1 个页尾位置 |
| 数据契约 / DATA CONTRACT | 19 行：元数据、3 组常量、模板、要点、派生、外壳、搜索、i18n、交接、溯源、边界 | 每个读数与图形都能指回来源 |
| 改版对照 / WHAT CHANGED | 9 条：第一屏、概念、对比表、场景、模型、要点、页尾、手机、能力 | 旧页 → 新页的差异清单 |
| 族级参考 / FAMILY REFERENCE | read 族共享骨架、组件规范、差异清单、相邻页面、覆盖路由 | 只作组件契约参考，不作覆盖口径 |

---

## 5. 视觉样式说明

### 5.1 颜色

| 用途 | token | 说明 |
| --- | --- | --- |
| 页面底色 / 面板 | `--surface` / `--surface-2` / `--surface-3` | 面板、卡片、胶囊三层；不新增色值 |
| 边框 / 强调线 | `--line` / `--line-strong` | 1px 边框；车道的引线与行底用 strong |
| 正文 / 次要 | `--fg` / `--muted` | 名称与读数用 fg；特点、场景、注记用 muted |
| accent | `--accent` / `--accent-ink` / `--wash` | EFHW / 倒 V 的候选色、读法 01、链接按钮 |
| blue | `--blue` | 磁环小环、读法 02、N2 |
| green | `--green` | Beverage、接收组、N3 |
| gold | `--gold` / `--gold-ink` | K9AY、F2 高压、N4 倒 V |

- 颜色从不单独承载状态：「可加载 / 暂无可用模型」始终有文字；实心 / 空心点只是辅助。
- 不使用红色：本页没有错误态、没有危险操作；高压用 gold + 文字表达，不制造警报色。
- 两套主题都只读 token；没有字面色值。

### 5.2 字体与字号

| 层 | 字号 / 行高 | 族 |
| --- | --- | --- |
| 页面标题 | 30 / 1.15（≤720 24，≤640 22，≤480 20） | display |
| 英文标题 / 面板计数 | 10.5 / 12 | mono |
| 区块标题 | 13 / 1.35 | 正文 |
| 名称（候选 / 注记 / 要点） | 13–13.5 / 1.3 | 正文 600 |
| 正文（概念 / 要点） | 12.5 / 1.65 | 正文 |
| 标签 / 胶囊 | 9.5–11 / 1.3 | mono / 正文 |
| 读数 | 24 / 1.1（≤480 21） | mono 650 |

- 中文叶子在设计板渲染后一律 ≥ 12px（`S9.enforceMinFont`）；本次 `smallCjk = 0`。
- 数字、模板 id、比值、阻抗值统一 mono + `tabular-nums`，保证列内对齐。
- 长原文不截断：候选特点、场景、概念、要点都允许换行；只有胶囊与模板 id 用 `nowrap`。

### 5.3 几何

| 元素 | 尺寸 |
| --- | --- |
| 页面板 | 1,114px（内容 1,032px） |
| 页头右侧选型盘 | 340px；≤1024 整宽（不再限宽 460px），图例 2 列等宽网格 |
| 读数格 | 4 列；≤1024 2×2 |
| 01 五列 | 42 / 190 / 1.02fr / .98fr / 188，gap 12 |
| 拓扑图标 | 62 × 44 线框，SVG 56 × 38 |
| 02 卡片 | 2 列，gap 12；每张卡 `r2` 圆角 |
| 03 卡片 | 2 列组，gap 12；卡片 `border-left: 2px` tone |
| 04 格子 | 3 列；≤900 单列 |
| 链接按钮 | 最小高 26px；只在两个可加载行出现 |

- 面板用 `--r4`，内部卡片 / 胶囊用 `--r2` / `--r1`；不新增圆角档位。
- 图形只用 1–1.6px 线宽；不画阴影、不画渐变（除既有 token 的 inset highlight）。

### 5.4 图形：选型盘 / 拓扑图标 / 阻抗读图

1. **选型盘**：4 条车道，每条 `场景（1.15fr）→ 14px 引线 → 候选（.85fr）`；引线是 1px 线 + CSS 三角箭头，
   读屏忽略。候选胶囊的实心点 = 可加载模型；图例在图下。
2. **拓扑图标**：5 个 64×44 viewBox 的 SVG（渲染 56×38），全部 `aria-hidden`：
   EFHW（端馈点 + 变压器盒 + 地）、磁环（圆 + 电容 + 馈线）、Beverage（长线 + 方向箭头 + 地）、
   K9AY（菱形环 + 地 + 两支方向短线）、倒 V（单杆 + 两臂 + 馈电点）。
   它们只表示「拓扑类型」，不表示尺寸、角度或实际比例。
3. **N1 链路**：三个节点框，中间 `unun` 用 tone 边框；节点间箭头只做视觉连接。
4. **N2 小环**：圆环 + 顶部两组电容极板 + 底部馈线；无文字标签，避免 7px 英文噪声。
5. **N4 阻抗条**：三条 9px 高的 bar，长度按 42 / 50 / 73 Ω 线性比例；水平偶极用 `--line-strong`，
   避免把 73 Ω 读成推荐值；读图容器有 `role="img"` 与完整 `aria-label`。
6. **F2 电压块**：两行「QRP 几瓦 → 数百伏」「100 W → 数千伏（kV 量级）」，没有连续刻度；
   因为原文只给了两档，不推算中间功率。

### 5.5 主题、动效与无障碍

- **主题**：暗 / 亮两套 token 都通过；页面没有硬编码颜色、没有 `!important`、没有新渐变。
- **动效**：本页不新增关键帧、不新增循环动画；只有既有板级入场（`--i` 序号）与链接 hover。
  `prefers-reduced-motion` 的既有全局规则覆盖本页。
- **语义**：
  - 01 用 `role="table"` / `row` / `columnheader` / `cell`；窄屏隐藏表头时，每个 cell 有可见的行内标签。
  - 02 每张卡是 `<article aria-labelledby>`；图形容器 `role="img"` + `aria-label`；SVG `aria-hidden`。
  - 04 三格用 `<h4>`；面板标题由 `F.panelHead` 提供，页面另有一个 `s9-sr-only` 的 `<h3>` 作区块名。
  - 两个模型链接有完整 `aria-label`（含模板中文名）；「暂无可用模型」不是链接，不可聚焦。
  - 实心 / 空心点都有文字状态；没有仅靠颜色传达的信息。
- **axe**：暗 / 亮 × 1440 与手机预览 390，`wcag2a` + `wcag2aa` 均为 **0 violations**。

---

## 6. 与旧页面的差异点

### 6.1 结构对照

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 一张表 | 页头 + **场景→候选选型盘** + 4 项读数 |
| 概念 | 两列等宽定义，4 条同权 | **02 原理注记**：2×2，每条配数字读图 |
| 对比 | 4 列 × 5 行表格；`min-w-[820px]` | **01 候选盘**：5 行矩阵 / 台账；场景保留原文整句 |
| 模型 | 链接 / `—`（tooltip） | 可加载 / 暂无可用模型两种状态 + 模板 id + 链接 |
| 要点 | 4 条同权项目符号 | **03 要点**：发射侧 2 + 接收侧 2；F2 两档电压 |
| 页尾 | 无自测、无相关主题、无溯源，但没有说明 | **04 页尾**：三格如实说明 0 块 |
| 手机 | 820px 表格横向滚，至少 3 列看不到 | 候选盘单列、字段带行内标签；页面横向溢出 0 |
| 能力 | 4 概念 + 5 方案 + 2 链接 + 4 要点 | **一条不多**；无筛选 / 排序 / 搜索 / 详情 / 收藏 / 导出 / 计算 / 存储 |

### 6.2 尺寸对照

| 项 | 旧页 1440 | 新板 1440 | 旧页 390 | 新板 390 |
| --- | --- | --- | --- | --- |
| 页头 | 88 | 321 | 76 | 765 |
| 表格 / 候选盘 | 274（表 1134×231） | 570 | 306（表 820×231，可见 308） | 1,445 |
| 概念 / 注记 | 406 | 649 | 602 | 1,532 |
| 要点 | 300 | 535 | 356 | 1,140 |
| 页尾 | 0 | 259 | 0 | 620 |
| 产品内容 | 1,177 | 2,488 | 1,424 | 5,748 |
| 页面横向溢出 | 0 | 0 | 0（卡内滚） | 0 |

> 旧页数字是现代风实测；像素风 1440 正文 885px、390 正文 1,171px（三块 269 / 270 / 185 与 497 / 270 / 267）。
> 新板高度包含页头选型盘、读数、编号 / 图标 / 状态、原理读图与分组；旧页的 27 段原文仍逐字保留，没有换成概括。

### 6.3 不变的部分

- 4 条概念、5 行对比、4 条要点、2 个 `.nec` 模板链接，内容逐字不变。
- 页尾没有自测、没有相关主题、没有溯源；设计不新增。
- 页面不写 URL、不落盘、不发请求；只有模型交接点击写一次模板 id。
- 页面不读题库、不读存档、不读设置；没有加载 / 错误 / 空态的分支。
- 站内搜索仍不收录 27 段正文（本设计不改搜索索引）。

### 6.4 新增但不算能力的部分

| 新增 | 为什么不是能力 |
| --- | --- |
| 4 条场景车道 | 只摘「适用场景 / 特点」原文并归拢；不新增筛选、排序或推荐算法 |
| P1–P5 / N1–N4 / F1–F4 | 只是编号，方便引读；不改变数据顺序 |
| 拓扑图标 | 按方案名称与说明画的示意；不按比例、不生成新参数 |
| EFHW 链路 / 倒 V 阻抗条 | 只读原文数字（2.5–3.2 kΩ、49:1 / 64:1、42 / 50 / 73 Ω）；不做换算 |
| 模型状态 | `template` 非空 = 可加载，空 = 暂无可用模型；不新增判定逻辑 |
| 发射 / 接收分组 | 按原文主语归拢；不新增分类表 |
| 页尾 0 块面板 | 如实说明现有外壳行为；不新增按钮或映射 |

---

## 7. 数据契约与落板

### 7.1 数据来源（逐项）

| 契约项 | 内容 | 来源 / 判定 |
| --- | --- | --- |
| 页面元数据 | 路径 `/practical-antennas`、标题、副标题、签名 `read` | `registry.rs` · `knowledge.json` · `interaction.rs` |
| 4 条概念 | 名称 / 说明 | `PRACTICAL_ANTENNAS_CONCEPTS` |
| 5 个候选 | 名称 / 特点 / 适用场景 / 模板 id | `PRACTICAL_ANTENNAS_TABLE` |
| 模板映射 | `efhw-40m` / `inverted-v-14mhz`；3 行空串 | `PRACTICAL_ANTENNAS_TABLE` 第 4 列 + `nec_templates` |
| 求解器侧名称 | 两个模板的 `name`（悬停提示） | `crates/nec/src/nec_templates.rs` |
| 4 条要点 | 匹配 / 高压 / 接收 / 低波段 | `PRACTICAL_ANTENNAS_TIPS` |
| 多语言 | 24 条正文译文键；专名不译 | `data/knowledge-i18n/{en,es}/practical_antennas.json` |
| 页尾自测 | 不出现 | `topic_quiz::page_top` 返回 `None` |
| 相关主题 | 不出现 | `core::related::RELATED` 无此路由 |
| 站内搜索 | 页面入口可按标题检索；27 段正文不入索引 | `core::search` 的 `use` 列表无 `practical_antennas` |
| 模型交接 | 点链接写模板 id → `/nec` 挂载取走并清除；一次性 | `nec_template_link.rs` · `util::stash_nec_template` |
| 溯源 | 无 | `PracticalAntennasPage` 未挂 `ProvenanceNote` |
| 写入边界 | 页面不写 URL / 不落盘 / 不发请求；只有交接点击写一次模板 id | 页面只读 + 链接动作 |
| 工具边界 | 不含选型计算 / 采购 / 施工；`/nec` 是求解器 | 本页不引用工具数据 |

### 7.2 派生呈现（不新增数据）

| 派生 | 生成规则 | 原文仍在哪 |
| --- | --- | --- |
| 4 条场景车道 | 按「适用场景」与「特点」原文归拢；候选顺序仍按表序 | 01 的适用场景列逐字保留 |
| P1–P5 | 按 `PRACTICAL_ANTENNAS_TABLE` 源顺序编号 | 01 的名称行 |
| N1–N4 | 按 `PRACTICAL_ANTENNAS_CONCEPTS` 源顺序编号 | 02 的正文 |
| F1–F4 | 按 `PRACTICAL_ANTENNAS_TIPS` 源顺序编号 | 03 的原文 |
| 拓扑图标 | 按方案名称与说明画线图；不按比例 | 01 的名称 / 特点 |
| EFHW 链路 | 取原文 `2.5–3.2 kΩ`、`49:1 / 64:1`、`50Ω` | N1 正文 |
| 倒 V 阻抗条 | 取原文 `42 / 50 / 73 Ω` 的线性比例 | N4 正文 |
| 模型状态 | `template` 非空 = 可加载；空串 = 暂无可用模型 | 01 的模型列 / 产品 `—` + tooltip |
| 发射 / 接收分组 | 按原文主语归拢；不改变源顺序 | 03 的四段原文 |

### 7.3 落板方式

1. **页面文件**：`docs/design/modern/s9/src/pages/pg_practical_antennas.js` 从 7 行骨架替换为页面级板；
   数据用 `S9.PT_ROWS` / `S9.PT_LANES` / `S9.PT_NOTES` / `S9.PT_TIPS` / `S9.PT_COUNT`，渲染函数以 `S9.pt*` 前缀命名。
2. **样式**：`docs/design/modern/s9/style/page-specific.css` 末尾追加 `.s9-pt-*` 段；
   不改既有 token、不改既有页面样式、不新增 CSS 文件。
3. **注册**：`constants.js` 的 `PROMOTED_PAGE_BOARDS` 加入 `pg_practical_antennas`；
   注释与 `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 由运行时派生（91 / 95）。
4. **契约**：`core.js` 的 `S9.ROUTE_DATA_OVERRIDES` 增加 `/practical-antennas`，说明页尾无外壳块、正文未入搜索。
5. **装配**：`s9-console-design.html` 未增删 `<script src>` / `<link>`；仍为 17 CSS + 327 JS；
   `pg_practical_antennas.js` 已在原脚本清单里。
6. **覆盖矩阵**：`s9-console-page-coverage.md` 的本页行从「骨架板 / `DC-antennas`」改为
   「页面级板（原位重画） / `OVR-/practical-antennas`」，并同步 186 / 0 计数。

### 7.4 能力边界（明确不做）

- 不做选型向导、场景筛选、候选排序、对比勾选、搜索框。
- 不做阻抗 / 长度 / unun 变比 / 电容耐压计算器；这些属于 `/tools` 或 `/nec`。
- 不做材料采购、施工步骤、器件参数联网查询。
- 不做详情页 / 抽屉、收藏、已读、掌握度、导出、打印、分享。
- 不新增题库映射、不新增相关主题、不补溯源行。
- 不把 `/antennas`、`/antenna-diy`、`/balun`、`/feedline`、`/nec` 的内容搬进本页。

---

## 8. 验收清单

> 验收口径引用 `s9-console-design-spec.md §9`。本节只列本页相关项；**未跑产品构建、产品 e2e 与真机**。

### 8.1 功能与数据

- [x] 4 条概念、5 行对比（名称 / 特点 / 适用场景）、4 条要点全部在板内逐字命中（27 段，脚本比对 0 缺失）。
- [x] 2 个模板 id 指向真实 `nec_templates`；3 行空串保持「暂无可用模型」，无假链接。
- [x] 页尾自测 / 相关主题都不出现；没有补 0 题、假入口或假链接。
- [x] 页面没有溯源行，设计没有补「依据」。
- [x] 模型交接仍是一次性：点链接写模板 id，`/nec` 取走并清除；本页不读存档。
- [x] 没有新增筛选 / 排序 / 搜索 / 详情 / 收藏 / 导出 / 计算 / 存储。

### 8.2 版式与无障碍

- [x] 1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 十档页面横向溢出 **0**。
- [x] 手机预览 360 / 390 / 480 页面横向溢出 **0**；板专用 `.s9-pt-tw` 表格保留内部横向滚动。
- [x] 中文叶子 0 个 < 12px；控制台 0 error / 0 pageerror。
- [x] 重复 `id` 0 个。
- [x] axe（WCAG 2.1 AA）暗 / 亮 × 1440 与手机预览 390 **0 violations**。
- [x] 颜色不单独承载状态；两个链接有完整 `aria-label`；SVG 全部 `aria-hidden`。

### 8.3 源码与设计板

- [x] `node --check` 通过：`pg_practical_antennas.js` / `constants.js` / `core.js`。
- [x] `S9.pages.length = 198`；页面级 **186**、骨架 **0**、规格 / 组件板 **12**。
- [x] `/practical-antennas` 精确落板到 `pg_practical_antennas`（`level: page`、签名 `read`）。
- [x] `s9-console-design.html` 的 17 CSS + 327 JS 未增删；`.s9-pt-page` 非空渲染。
- [x] 覆盖矩阵本页行与 91 / 95 计数已同步。

### 8.4 复核命令

```bash
# 语法
node --check docs/design/modern/s9/src/pages/pg_practical_antennas.js
node --check docs/design/modern/s9/src/constants.js
node --check docs/design/modern/s9/src/core.js

# 从仓库根起一个静态服务，打开设计板
python3 -m http.server 8089
# http://127.0.0.1:8089/docs/design/modern/s9-console-design.html#/pg_practical_antennas
```

在浏览器控制台：

```js
S9.pages.length          // 198
S9.PAGE_LEVEL_COUNT      // 91
S9.SKELETON_COUNT        // 95
S9.pages.find(p => p.route === '/practical-antennas').level  // 'page'
document.querySelector('.s9-pt-page').scrollWidth
  === document.querySelector('.s9-pt-page').clientWidth        // true
```

---

## 9. 风险、取舍与后续

1. **高度成本**。产品内容 1440 从 1,177 → 2,488px（+111%），390 从 1,424 → 5,748px（+304%）。
   增长来自页头选型盘、4 项读数、5 行台账、4 张注记卡、4 张要点卡与页尾三格。
   若产品要求压缩，**建议的下一步不是删原文**，而是：
   - 窄屏 01 改「两行式台账」：第一行名称 + 模型状态，第二行特点 + 场景；每行约 120px，可省约 500px。
   - 02 在窄屏把读图折叠到正文下方（仍可见，只是更紧），可再省约 200px。
   本次不做第二套信息结构，避免设计与实现各维护一份。
2. **场景车道是呈现派生**。4 条车道只归拢原文，不表示推荐排序；如果产品评审认为「场景 → 候选」仍有推荐暗示，
   可以直接删掉选型盘，保留 01–04 四段；页面不会失去任何字段。
3. **模型状态是呈现派生**。产品只显示「在求解器中打开 / — + tooltip」；板上多了「可加载 / 暂无可用模型」两行文字。
   若要求严格照产品，可把状态文字换回 `—`，只保留实心 / 空心点；但实心点仍需文字说明（图例已给）。
4. **页尾如实为空**。如果后续把 `/practical-antennas` 登记进 `TOPIC_TOPS` 或 `RELATED`，04 面板应替换为真实外壳块，
   而不是保留「0 块」文案；本设计不预设这一变更。
5. **搜索未收录正文**。27 段正文目前只靠页面入口检索；若要让搜索命中「磁环小环」「K9AY」等词，
   需要单独改 `core::search` 的索引并补测试，那是产品能力变更，不在本次范围。
6. **没有真机验证**。本次只跑了设计板与浏览器检查；产品页如何按 token 重写、像素风是否同步，
   以及真机上的触控 / 滚动表现，留给后续产品任务。

---

## 10. 附：设计板类名与文件

| 文件 | 内容 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_practical_antennas.js` | 数据（`S9.PT_ROWS` / `PT_LANES` / `PT_NOTES` / `PT_TIPS` / `PT_COUNT`）、渲染（`S9.ptGlyph` / `ptLane` / `ptFigure` / `ptRow` / `ptNote` / `ptTip` / `ptTipGroup`）、页面板 `S9.B.pg_practical_antennas` |
| `docs/design/modern/s9/style/page-specific.css` | 末尾 `.s9-pt-*` 段：页头 / 选型盘 / 读数 / 01 / 02 / 03 / 04 / 板专用 / 响应式 / 手机预览 |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加入 `pg_practical_antennas`；计数注释 91 / 95 |
| `docs/design/modern/s9/src/core.js` | `S9.ROUTE_DATA_OVERRIDES['/practical-antennas']` |
| `docs/design/modern/s9-console-page-coverage.md` | 本页行改为页面级板；标题 / §1 / §2 / §3 / §6 / §8 计数 186 / 0 |
| `docs/README.md` / `docs/README.en.md` | 设计板条目计数 186 / 0 |

**类名前缀**：`.s9-pt-`（practical topics）。主要类：
`s9-pt-page` / `s9-pt-head` / `s9-pt-figure` / `s9-pt-lane` / `s9-pt-readout` / `s9-pt-shortlist` /
`s9-pt-matrix` / `s9-pt-row` / `s9-pt-model` / `s9-pt-notes` / `s9-pt-note` / `s9-pt-chain` /
`s9-pt-bars` / `s9-pt-field` / `s9-pt-tip` / `s9-pt-hv` / `s9-pt-after` / `s9-pt-tw`。

**不进入产品代码**：以上 `s9-pt-*` 类名、`S9.PT_*` 数据与所有 SVG 几何都只属于设计板；
产品页应继续使用 `crates/app/src/ui/` 的 Kit 与 `crates/app` 的现代风 / 像素风 token。


---

<a id="review"></a>

## 11. 产品落地与审核记录（2026-12-26）

现代风 `/practical-antennas` 已按本方案落成 S9「天线选型盘」（THE SHORTLIST），像素风保留旧版「页头 + 核心概念 + 天线对比表 + 要点」。功能维度与设计板一致：只读静态速查，无筛选 / 排序 / 搜索 / 详情 / 收藏 / 导出 / 计算 / 存储；唯一交互是 2 个「在求解器中打开」的一次性交接。页尾自测与相关主题不出现（`page_top` 为 `None`、`RELATED` 无此路由），也不补溯源行。

- **文件与划分**：`crates/app/src/pages/practical_antennas/mod.rs` 按皮肤派发（设标题 `knowledge.practical-antenna-topics`，两套皮肤共用 `data::use_knowledge_i18n()`）；旧 `practical_antennas.rs` 拆为 `pixel.rs`（`PixelPracticalAntennasPage`，保留原 `KnowledgePage` / `ConceptsSection` / `Table` + `NecTemplateLink` / `BulletSection`）。现代风拆为 `crates/app/src/pages/practical_antennas/modern/` 的 26 个文件（`mod.rs`、`labels.rs`、`tests.rs` 与 23 个视图文件）；每个视图文件一个组件：`page.rs`（页头、读数与 01 候选盘同步挂载，02 与 03 各包 `Deferred`，占位 `37rem` / `30rem`）、`head.rs`（`ModernInstrumentHead` + 三档读法索引 + `SCOPE` 范围说明）、`head_side.rs`（领域标签 + 选型盘）、`figure.rs` / `lane.rs` / `pick.rs`、`readouts.rs`（`ModernReadoutBand` 的 `Measured` 版式）、`shortlist_panel.rs` / `shortlist_row.rs` / `model_cell.rs`、`glyph.rs`（5 个 64×44 拓扑图标）、`notes_panel.rs` / `note_card.rs` / `note_key.rs` / `chain.rs` / `loop_figure.rs` / `receive_figure.rs` / `bars.rs`、`chips.rs`（注记与要点共用胶囊行）、`tips_panel.rs` / `tip_group.rs` / `tip_card.rs` / `hv_tiers.rs`、`labels.rs`（计数、面板口径、词条键与模型名）、`tests.rs`（文案回归）。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentSuffix` + `InstrumentCounts::Groups` 四组计数）、`ModernReadPath`（`Steps`）、`ModernDomainTag`、`ModernReadoutBand`（`ReadoutLayout::Measured { compact: false }`，读数来源格由 core 派生）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`）、`ModernPanelFoot`、`Deferred`、`TextValue`、`i18n::{t, tf, tp, pair}`、`data::{kt_tracked, core_text_tracked, use_knowledge_i18n}`、`util::{set_title, stash_nec_template}`、`kit::is_modern_at_mount()`；未新增跨页通用组件（`chips.rs` 只在页内复用）。
- **数据口径与 core 派生**（`crates/core/src/practical_antennas.rs`，均有单测）：原 4 条概念 / 5 行对比 / 4 条要点仍为唯一事实；新增呈现派生 `PracticalRow` / `PRACTICAL_ROWS`（P1–P5 编号、锚点键、色相、拓扑图类型、英文小标，顺序与对比表对齐）、`PracticalLane` / `PRACTICAL_LANES`（4 条车道与候选下标，单测钉住每条候选恰好归入一条车道）、`PracticalNote` / `PRACTICAL_NOTES`（N1–N4，读图类型 `chain` / `loop` / `receive` / `bars`）、`PracticalTip` / `PRACTICAL_TIPS_META`（F1–F4，前两条 `tx`、后两条 `rx`，`figure` 字段显式声明额外读图——仅 F2 为 `hv`（两档电压）、其余空串，不按下标猜；关联候选下标）、`PRACTICAL_RATIO_TAG`、`PRACTICAL_EFHW_CHAIN`、`PRACTICAL_RX_NAMES`、`PRACTICAL_INVV_OHMS` / `PRACTICAL_INVV_BASE_OHM`、`practical_invv_width()`（42 → `57.5%`、50 → `68.5%`、73 → `100%`）、`practical_invv_text()`、`practical_model_count()`（2）、`practical_segment_count()`（27）、`practical_model_name()`（与 `nec_templates` 同源）。单测同时钉住比值 / 阻抗 / 名称都能在概念原文中命中。
- **i18n**：新增 99 条三语 `knowledge.pt-*` 词条（含 `pt-plan-count` / `pt-model-count` / `pt-lane-count` / `pt-candidate-count` / `pt-figure-count` 的 en / es 复数变体）；复用既有词条：`knowledge.practical-antenna-topics`、`knowledge.how-to-choose-between`、`radio.key-concepts-heading`（核心概念）、`knowledge.key-points-for-building`（制作与使用要点）、`knowledge.antenna-comparison`（矩阵 aria-label）、`knowledge.features`、`knowledge.best-for`、`tools.nec-model-column`、`tools.nec-open-in-solver`、`tools.nec-no-model`、`knowledge.ad-open-aria`、`tools.nec-horizontal-dipole`、`knowledge.pol-readpath-label`、`knowledge.fl-readpath-aria`、`knowledge.mdm-concept-count`、`knowledge.dm-kind-count`（`{} 种`）、`exam.formula-item-count`、`log.entry`、`knowledge.wspr-segment-count`、`common.pair`；模板 id 与 `Beverage` / `K9AY loop` 专名不翻译。已执行 `cargo make i18n-pack`（en / es 各 8,847 条）。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/85-practical-antennas.css`（85 个 `md-pt-*` 类，其中 `md-pt-title-en` / `md-pt-count` / `md-pt-scope` 接入共享页头规则），在 `kit.css` 注册；`09-page-head.css` 与 `12-instrument.css` 的网格页头 / 后缀 / 计数 / 范围说明 / 面板标题名单加入 `.md-pt-page`；`instrument_head.rs` 仪器页清单计入本页（43 页）。同步[类名索引](../../ui/modern-classes.md)（4,959 → 5,044 个类，252 组）与[现代风规范](../../ui/modern.md)（网格页头名单、仪器页计数、`.md-pt-*` 页面专属类行）。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · READ` 签名徽标（保留比值领域标签 `2.5–3.2 kΩ → 50 Ω`，`text-transform: none` 防 `KΩ`）、页头 intro 里的「静态选型速查 / 页尾未登记外壳映射 / 27 段原文」措辞、三块面板的来源 / 派生 / 「原文照录」脚注与「原文顺序」尾巴、设计板专用 04 页尾 / 状态 / 版式 / 数据契约 / 族级参考面板；页头计数写作 `4 概念 · 5 方案 · 2 模型 · 27 段文字`；范围说明改写为「只做速查…」；面板 meta 只留可读计数（`5 种 · 3 字段 + 模型 · 2/5 可加载`、`4 条 · 4 图`、`4 条 · 发射侧 2 + 接收侧 2`、`2 条 · F1–F2`）；保留读图提示（拓扑图标只是示意、不按比例；读图只摘概念里的数字、不同量级用链路、倒 V 不画角度曲线；电压只列两档、不推算中间功率）。
- **产品映射与取舍**：
  - **断点归一化**：设计板 `max-width: 1024 / 900 / 720 / 480` 对应产品 `(width < 1024 / 900 / 720 / 480)`；标题沿用共享 30 / 26 / 24px（设计板 24 / 22 / 20 归一）；设计板 360 设备档并入 `<480`。
  - **页头顺序与右栏**：读法索引在前、范围说明在后；`<1024` 右栏（领域标签 + 选型盘）`grid-row: 5` 铺满整宽、选型盘随栏宽，页头主体（读法 + 范围说明）`grid-row: 4`，栏距取共享 `--md-page-head-gap` 20px（设计板 24px，产品网格页头统一 20px，见 [`modern.md`](../../ui/modern.md) §3）。
  - **读数带**：共享 `Measured` 版式（中性色 / 非等宽 / 26px），设计板四色等宽 24px 为已登记取舍；`<1024` 2 × 2 在本页补规则。
  - **面板内距**：三块面板走 `ModernPanel` 默认正文内距（四向 14px，不用 `flush`）；设计板面板内距 14px 一致。
  - **标题层级**：面板标题为 `h2`（`title_id` + `aria_labelledby`）；注记卡与要点卡标题为 `h3`（设计板 `h4` 提一级避免跳级）。
  - **无障碍**：选型盘车道 `role="list"` / `listitem`，实心点候选带 `sr-only` 说明（带前导空格，读屏与可见名称分开）；01 矩阵 `role="table"` / `row` / `columnheader` / `cell`，窄屏隐藏表头后每格有可见行内标签；注记卡 `<article aria-labelledby>`；链路 / 小环 / 阻抗条容器 `role="img"` + 三语 aria-label，SVG `aria-hidden`；模型链接 `aria-label` 为「在求解器中打开：{模型名}」，共线 `href="/nec"` + `stash_nec_template`。
  - **图形**：拓扑图标与磁环示意都是固定比例小图（62×44 屏框 / 56×38 SVG；92×60 线图），按 `viewBox` 锁盒，不做横向重绘；阻抗条为 CSS 条，宽按 core 的线性比例输出（`57.5%` / `68.5%` / `100%`）；柱形标签允许换行（en / es 的 `Horizontal dipole` / `Dipolo horizontal` 不再裁剪）。
  - **读数来源与章节编号**：本页产品签名 `read`；面板标题自带 `01` / `02` / `03`，须写入 `interaction.css` 的 `read` 签名排除名单（与天线型式 / 天线 DIY 同口径），否则桌面会出现「01 01 候选盘」。求解器入口 `.md-pt-open` 同样排除链接下划线擦出。审核当时漏登，见 §12。
- **占位实测**：开发构建三语 × 14 档（1440 / 1280 / 1024 / 1023 / 900 / 899 / 720 / 719 / 640 / 480 / 479 / 390 / 360 / 320px；en / es 用合并进开发产物的知识库词典）实测：02 原理注记最低 604px（中文 1440 / 1280 / 1023），英 / 西语 637–679px；03 要点最低 495px（英 / 西语 1440，中文 514px）；占位取 `37rem`（592 ≤ 604）与 `30rem`（480 ≤ 495），首帧不向上收缩。`performance.md` §2 已登记。
- **版式与溢出**：三语 × 13 档（1440 / 1024 / 1023 / 900 / 899 / 720 / 719 / 640 / 480 / 479 / 390 / 360 / 320px）横向溢出 0；中文含汉字标签最小字号 12px；`≥1024` 右栏 340px、选型盘 340px；`<1024` 右栏与页头同宽、选型盘随栏宽并排在范围说明之后；候选行网格 5 列 → `<1024` 2 列台账（模型格三列网格），注记 / 要点 `<900` 单列；面板四向内距 14px。
- **静态守卫**：`cargo make fmt-check`、`check-ui`、`check-structure`（5,044 个 `md-*` 类与索引一一对应）、`i18n-pack`、`i18n-check`（三语各 8,847 条、中文释义唯一、无死条目）通过；`cargo clippy -p ham-web-core --all-targets -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-core practical_antennas` 9/9、`cargo test -p ham-web-app practical_antennas` 5/5。
- **行为验证（release 产物，含知识库词典）**：`practical_antennas_modern.spec.ts` **12/12**（结构、逐项字段与派生读数、一次性 `.nec` 交接与清空 localStorage、三语 × 13 档版式、Deferred 分批与占位、5 组 axe、像素风旧版冒烟）；`table_names.spec.ts -g practical-antennas` 1/1（像素风旧表）；`nec.spec.ts -g "倒 V"` 1/1；`MOBILE_ONLY=/practical-antennas` 与 `I18N_ONLY=/practical-antennas` 在现代风 / 像素风 × 三语均 3/3。开发服（`trunk serve`）没有 `/data/knowledge-i18n/{en,es}.json`（见 [`testing.md`](../../engineering/testing.md)），在该环境 en / es 用例按已知失败处理，只以中文子集与 release 产物为准。

---

<a id="uncommitted-review"></a>

## 12. 未提交变更审核与修复追踪（2026-12-26）

> 对象：相对 `feat/s9` HEAD `3f7c658d` 的工作区变更（47 个文件，+4734 / −59；实用天线专题现代风落地）。
> 依据：refactory-review（第一轮 P2-1…P3-6；第二轮收口 R-1…R-4 与 V-1）。主路径（选型盘、候选盘、注记、要点、`.nec` 交接、像素风旧页）已走通，两轮问题全部关闭。
> 状态：`待办` → `已修` / `已登记`（不改，写明理由）。全部关闭后，本节只保留作为落地记录。

| ID | 级别 | 位置 | 问题 | 处理 | 状态 |
| --- | --- | --- | --- | --- | --- |
| P2-1 | 中 | `interaction.css` `read` 签名；三块面板 `h2` | 桌面 ≥1024px 面板标题被自动编号叠成「01 01 候选盘」；排除名单无 `.md-pt-page`；e2e 的 `toHaveText` 抓不到 `::before`；§11 误写「名单不含本页且无自动编号」 | `.md-pt-page` 写入两处排除名单；e2e 断言三块标题 `::before` 为 `none`；改正 §11。负向验证：临时拿掉排除后 1440px `::before` 回到 counter，用例在该断言失败；还原后通过 | 已修 |
| P2-2 | 中 | `model_cell.rs` `.md-pt-open`；`interaction.css` 下划线擦出 | 桌面悬停求解器链接叠上阅读页底部擦出；设计板只改描边与洗底；天线 DIY 已排除 `.md-ad-open` | `.md-pt-open` 写入同一排除名单；e2e 悬停后断言 `background-image` 为 `none`。负向验证：临时拿掉排除后悬停 `background-size` 回到 `100% 1px`；还原后为 `none` / `auto` | 已修 |
| P3-3 | 低 | 本文文首 | 仍写「产品页未改」，并指向已不存在的 `practical_antennas.rs` | 文首改为产品已落地，路径改 `pages/practical_antennas/` | 已修 |
| P3-4 | 低 | 本文 §11 | 写页头栏距 24px；产品共享 `--md-page-head-gap` 实测 20px | §11 改为 20px，并注明设计板 24px 的共享取舍；e2e 在 ≥1024 断言 `column-gap` 为 `20px` | 已修 |
| P3-5 | 低 | `data/i18n/zh/knowledge.json` 等 | 相对设计板有未登记文案差：眉标 `ANTENNA / PRACTICAL`（板为 `ANTENNAS / PRACTICAL`）；「只收」「同轴线」「unun 匹配」「接收侧」（板为「接收」「同轴」「匹配」「接收」） | 眉标改回 `ANTENNAS / PRACTICAL`（en 同步，es 作 `ANTENAS / PRÁCTICA`）。其余四条因 `i18n-check` 中文释义唯一不能改回：「接收」已被 `knowledge.atv-tip-tag-4` 占用，「同轴」已被 `knowledge.bn-zout-coax` 占用，「匹配」已被 `morse.match-label` 占用；「接收侧」与分组标题「接收与低波段」对齐。登记为取舍 | 已修 / 已登记 |
| P3-6 | 低 | `modern/labels.rs` | 未知车道 / 分组 key 静默回退到便携车道或接收组文案 | 改为返回 `Option`；未知 key 不渲染该车道 / 分组；单测钉住已知 key 与未知 key | 已修 |
| R-1 | 低 | `data/i18n/{en,es}/knowledge.json` | 无关格式化：29 行既有单行复数对象（`bp-*` / `aa-*` / `an-*` / `pol-*` / `fl-*` / `bn-*` / `ad-*`）被拆成多行，共 12 个 hunk，与新增词条混在一起 | 还原 29 个单行对象为原写法；相对 HEAD 只剩 99 条 `pt-*` 新增与末行 `ad-model-yagi` 补逗号 | 已修 |
| R-2 | 低 | 本文 §11 / §12 | §12 文首文件数 / 行数过期（写 46 个 / +4788 / −110）；§11 的「开发服 3000 12/12（en / es 经合并词典）」与 §12.1 的「dev 3000 无词典、en / es 待复核」口径冲突 | 文首更新为收口后的真实文件数与行数；§11 行为验证改按 release 产物口径，dev 3000 无词典明确按 `testing.md` 已知失败处理 | 已修 |
| R-3 | 低 | `crates/core/src/practical_antennas.rs`、`modern/{labels,tip_card,note_key,receive_figure}.rs` | `model_name_key` 返回 `""` 哨兵（同文件其它 key helper 已改 `Option`）；`BAR_LABEL_KEYS` 缺长度断言；F2 电压块按 `index == 1`、N3 胶囊硬编码 `NOTE_CHIPS[2]`，数组重排会静默错挂 | core `PracticalTip` 增 `figure` 字段（仅 F2 为 `hv`，其余空串；core 单测钉住唯一 `hv`）；`tip_card` 按 `meta.figure == "hv"` 渲染；N3 胶囊挪回 `PtNoteKey` 统一渲染（`receive_figure` 只管图与专名）；`model_name_key` 改返回 `Option`；补 `assert!(BAR_LABEL_KEYS.len() == PRACTICAL_INVV_OHMS.len())`；同步单测 | 已修 |
| R-4 | 低 | `modern/tests.rs`、`e2e/tests/practical_antennas_modern.spec.ts` | 设计期文案禁用词只断言中文（单测走默认语言且未覆盖 en / es；e2e 非中文只查无汉字） | 单测改直读 `data/i18n/{en,es}/knowledge.json` 全部 `knowledge.pt-*` 词条（含复数形式），逐条核对中文 / 拉丁禁用词与不含汉字，并核对模型名 en / es 译文；e2e 三语版式用例对 `.md-pt-page` 文本增加 11 个拉丁禁用词。负向验证：en 文案临时植入「derived from core」→ 单测失败，还原后通过 | 已修 |
| V-1 | 中 | 提交门禁 | 第二轮审核时未跑 `cargo make ci`；dev 3000 缺知识库词典，en / es 用例未在该环境复现 12/12 | 本轮收口已跑 `cargo make ci` 与 release 产物上的三语 e2e 复核，结果见 §12.1 | 已修（见 §12.1） |

### 12.1 修复后验证

> 2026-12-26，数字来自当前工作区实测。第二轮收口（R-1…R-4、V-1 关闭）后的结果如下。

- **静态守卫**：`cargo fmt --all --check`；`cargo make ci` 通过（fmt-check / clippy / test / i18n-pack / i18n-check（三语各 8,847 条、中文释义唯一）/ knowledge-i18n-check / explanations-check / e2e-check（495 条 journey）/ check-ui / check-structure（5,044 个 `md-*` 类）/ readme-check / pixel-check / press-check / data-sync-check / data-staleness + release 前端构建 + size-check）。
- **体积（`cargo make ci` 的 size-check）**：68 项资源均在预算内。主包 wasm raw 13,034,116 B / br 3,261,429 B（较首版 −311 B，预算 3,270,000 B，余 8,571 B ≈ 0.26%）；JS 胶水 16,807 B；样式表 br 146,683 B（+71 B，预算 148,500 B，余 1,817 B ≈ 1.22%）；`sw.js` br 5,251 B（−3 B）。`perf-budget.json` baseline 与 `docs/engineering/performance.md` §5.1 / §5.2 已同步。
- **单测**：`cargo test -p ham-web-core practical_antennas` 9/9（含 `PracticalTip.figure` 仅 F2 为 `hv`）；`cargo test -p ham-web-app practical_antennas` 5/5；`reader_copy_has_no_design_notes` 直读 en / es 源词典全部 `knowledge.pt-*` 词条（含复数形式）核对中文 / 拉丁禁用词与不含汉字；负向验证：en 文案临时植入「derived from core」→ 单测失败，还原后通过。
- **release 产物 e2e**（`DIST_DIR=dist` 起动 release 服务器）：`practical_antennas_modern.spec.ts` **12/12**（页头 / 读数 / 候选盘 / 注记 / 要点、`.nec` 一次性交接、三语 × 13 档版式与三语设计期文案禁用词、Deferred 分批与占位、5 组 axe、像素风旧版冒烟）；`table_names.spec.ts -g practical` 1/1；`nec.spec.ts -g "倒 V"` 1/1；`MOBILE_ONLY=/practical-antennas` 与 `I18N_ONLY=/practical-antennas` 在现代风 / 像素风各 3/3。
- **开发服 3000**：`trunk serve` 没有 `/data/knowledge-i18n/{en,es}.json`（见 [`testing.md`](../../engineering/testing.md)），中文子集 9/12 通过、en / es 三例停在「候选名译文」前置断言，按已知失败处理；三语结论以 release 产物为准。
- **浏览器实测（1440 现代风）**：眉标 `ANTENNAS / PRACTICAL`；三块面板标题 `::before` 为 `none`，可见「01 候选盘 / SHORTLIST」；页头 `column-gap` 20px；求解器入口悬停 `background-image: none`，描边与洗底仍在；倒 V 链接进入 `/nec` 后 localStorage 无 nec 残留。像素风仍是旧表，无 `.md-pt-page`。
