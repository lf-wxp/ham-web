# S9 · DX 远征页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 产品落地**。描述 `/dxpedition` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_dxpedition`（`docs/design/modern/s9/src/pages/pg_dxpedition.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-dxp-*` 段 +
> `docs/design/modern/s9/src/core.js` 的 `OVR-/dxpedition` + `docs/design/modern/s9/src/constants.js` 的提升登记）。
> **2027-01-01 已按本方案落成现代风产品页**（`crates/app/src/pages/dxpedition/modern/`，像素风保留旧版
> 「页头 + 核心概念 + 追远征台要点」两张卡 `pixel.rs`），落地记录、取舍与复核见 §10，审核修复见 §11 与 §12；
> 落板阶段的产品页基线保留在下文作对照（旧版 `crates/app/src/pages/dxpedition.rs` 已改为 `pages/dxpedition/pixel.rs`，
> 页尾仍由外壳追加「自测 3 题」与「相关主题」）。
> **功能基线**：`crates/app/src/pages/dxpedition.rs` 与 `crates/core/src/dxpedition.rs` 的**现行全部功能**——页头标题
> 「DX 远征（DXpedition）」/ 副标题「稀有 DXCC 实体的远征队与追台」；`DXPED_CONCEPTS` 的 **5 条 × 2 字段**
> （术语 / 说明）；`DXPED_TIPS` 的 **5 条**要点；区块标题「核心概念」「追远征台要点」；路由外壳追加的「自测 3 题」
> （`/dxpedition → 操作`，A 类题库）与「相关主题」3 条（DX 技巧 / DXCC 稀有度 / IOTA 海岛通联）。
> 共 **15 段正文原文 / 15 个唯一字符串**；知识库词典 14 键（`DXpedition` 为专名）；站内搜索 10 条；`DxpeditionPage`
> 未挂 `ProvenanceNote`，页尾没有溯源。逐项对照见 §1.1、§4 与 §9。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-dxp-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/dxpedition` 原先是 7 行路由骨架板；本次**原位替换**为页面级板 `pg_dxpedition`
> （`key: 'operating'`、签名 `log`、数据契约 `OVR-/dxpedition`）。`constants.js` 把它登记进 `PROMOTED_PAGE_BOARDS`；
> `core.js` 的 `S9.ROUTE_DATA_OVERRIDES` 增加 `/dxpedition` 契约。落板时运行时 `S9.pages` 为 **198** 张、
> **186 页面级 / 0 骨架**，板号 **141 / 198**（同批还有 `/dx`、`/iota` 并行落板，计数以
> `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 为准）。落板方式见 §7，验收见 §7.4 与 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。**本次没有修改任何真实页面、脚本、数据或产品样式。**

---

## 0. 结论速览

把「两列定义 + 五条 bullet」改成一份**远征任务书（EXPEDITION DOSSIER）**：

1. **页头先给一张「远征条」**。旧页第一屏只有标题、副标题和概念卡的第一行；新页右侧是一张 **380px 远征条**：
   虚线航线 `出发点 → 稀有 / 无人实体`、四行摘要 `WHY / CREW / FUND / LOG`、底部 `TEMP STATION` 与
   `不写呼号 / 日期 / 频率`。读者在第一屏就知道这页在讲一次「去稀有实体临时设台」的行动，而不是五个名词。
2. **01 把「定义列表」改成「5 张档案卡」**。D1 宽卡（任务定义 + 路线图），D2–D5 2×2（稀有度尺 / 团队矩阵 /
   经费来源 / 日志路径）。每张卡仍逐字保留原文整句，右侧或上方只放一张**关系图**：不写呼号、日期、频率、
   远征队名或实时状态；D2 不列实体、不标数量。
3. **02 把「五条 bullet」改成「五步追台规程」**。01 情报 → 02 纪律 → 03 轮候 → 04 确认 → 05 禁则；
   左侧五步保留原句与摘词 chips，右侧一张 **split 示意**只画「远征台 TX」与「指定 RX」两条车道：
   `✕ 不在这里呼叫 / ✓ 只在这里呼叫`，不标频率与偏移。
4. **03 页尾保留原来的三种状态**：自测 3 题（可为空）、相关主题 3 条（静态登记）、溯源未挂载。
   位置与行为不变，不复制题库题目，也不画假按钮。
5. **能力一条不多**。仍是 **5 × 2 + 5 = 15 段原文**；不新增搜索、筛选、排序、收藏、已读、掌握度、个人进度、
   远征队列表、实时热点、呼号查询、频率计划、详情抽屉、复制、分享、导出、打印或第二个题库；不读日志、
   不算 DXCC 进度、不接仪器、不写 URL 或存储。站内搜索仍 10 条，相关主题仍 3 条，自测仍 3 题。
6. **示意全部带可见口径**。远征条、路线、稀有度尺、团队矩阵、经费来源、日志路径与 split 图都是呈现派生；
   每张卡/每一行仍保留原文整句，图只画关系与摘词。稀有度尺只画「活跃台多 → 少」，不补实体名或数量；
   split 图不补频率、偏移或模式。

一句话：**从「两张卡里读十五段定义」变成「一张远征条 + 五张档案卡 + 五步规程 + 一张 split 车道图」——
原文仍是唯一事实，编号、图与摘词只是把原文讲得更快。**

> **实测口径**（详见 §1.2、§7.3）：
> - 旧页面默认像素风 1440×1000：文档 **1,741px**；页头 **74px**；概念 **257px**、要点 **213px**、自测 **776px**、
>   相关主题 **113px**；产品正文段（页头顶到相关主题底）**1,531px**；内容宽 **1,168px**；横向溢出 **0**。
> - 旧页面默认像素风 390×844：文档 **2,130px**；页头 **71px**；四块 **449 / 229 / 866 / 113px**；正文段 **1,831px**；
>   内容宽 **358px**；横向溢出 **0**。
> - 旧页面现代风 1440 / 390：文档 **1,984 / 2,489px**；页头 **88 / 76px**；四块 **335 / 282 / 797 / 101px** 与
>   **544 / 366 / 971 / 101px**；正文段 **1,737 / 2,168px**；横向溢出 **0**。
> - 新设计板 `pg_dxpedition` 1440：页面板 **1,114 × 4,829px**；产品正文段 **2,218px**；页头 **284px**；4 项读数 **87px**；
>   01 任务书 **824px**；02 规程 **655px**；03 页尾 **312px**；板专用五块 **701 / 263 / 847 / 437 / 244px**；
>   横向溢出 **0**。
> - 1200：页面 **874 × 5,121px**；正文段 **2,304px**；五块 **324 / 104 / 824 / 655 / 341px**；横向溢出 **0**。
> - 1024：页面 **698 × 6,053px**；正文段 **2,900px**；五块 **554 / 104 / 888 / 919 / 379px**；横向溢出 **0**。
> - 900：页面 **586 × 7,025px**；正文段 **3,734px**；五块 **575 / 104 / 1,378 / 979 / 643px**；横向溢出 **0**。
> - 720：页面 **642 × 6,966px**；正文段 **3,718px**；五块 **547 / 172 / 1,385 / 915 / 643px**；横向溢出 **0**。
> - 640：页面 **562 × 7,193px**；正文段 **3,859px**；五块 **587 / 172 / 1,427 / 975 / 643px**；横向溢出 **0**。
> - 480：页面 **430 × 7,795px**；正文段 **4,251px**；五块 **601 / 180 / 1,602 / 1,103 / 709px**；横向溢出 **0**。
> - 390：页面 **340 × 8,565px**；正文段 **4,644px**；五块 **725 / 180 / 1,724 / 1,183 / 776px**；横向溢出 **0**。
> - 360：页面 **310 × 8,878px**；正文段 **4,792px**；五块 **725 / 180 / 1,743 / 1,274 / 814px**；横向溢出 **0**。
> - 手机预览 480 / 390 / 360（屏内内容宽 432 / 342 / 312）：页面 **7,975 / 8,694 / 8,931px**；
>   五块 **608 / 190 / 1,491 / 1,081 / 702px**、**680 / 190 / 1,614 / 1,161 / 807px**、
>   **732 / 190 / 1,652 / 1,228 / 807px**；三档均 **0 横向溢出**。
> - 桌面正文段相对旧像素风 **+44.9%**（2,218 vs 1,531）；相对旧现代风 **+27.7%**（2,218 vs 1,737）。
>   移动端正文段 **+153.6%**（4,644 vs 1,831）；相对旧现代风移动 **+114.2%**（4,644 vs 2,168）。
>   增长来自任务书（1,724 vs 544 现代 / 449 像素）与规程（1,183 vs 366 / 229）；页尾块由旧页的
>   自测 971 / 866 + 相关 101 / 113 收缩为 **776 / 807 的三格摘要**（不渲染题目）。
> - 本次验证：`node --check` 通过（`pg_dxpedition.js` / `core.js` / `constants.js`）；运行时
>   `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；`/dxpedition` 精确落板到
>   `pg_dxpedition`（签名 `log`，板头无「· 骨架」）；15 段原文逐字命中；13 个 id 无重复、`aria-labelledby`
>   全部可解析；暗 / 亮两套主题的简化对比度扫描 0 真实低对比（亮色 1 条渐变底误报已人工核对）；
>   九档宽度 + 三档手机预览均 **0 横向溢出**；浏览器 console **0 error / 0 pageerror**。未运行 axe
>   （工作区无 axe 运行时），复跑方法见 §7.5。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：眉标「知识库」、标题「DX 远征（DXpedition）」、副标题「稀有 DXCC 实体的远征队与追台」 | `radio.dxpeditions` / `radio.dxpeditions-and-chasing-rare` |
| 页面签名 | `PageSignature::Read`（`interaction.rs` 的 `/dxpedition` 在 `Self::Read` 分支） | 只影响页面级过渡 |
| 核心概念 | 1 张卡，5 条 × 2 字段：术语 / 说明 | `ham_web_core::dxpedition::DXPED_CONCEPTS` |
| 追台要点 | 1 张卡，5 条 bullet | `ham_web_core::dxpedition::DXPED_TIPS` |
| 区块标题 | 「核心概念」→ `radio.key-concepts-heading`；「追远征台要点」→ `common.chasing-dxpeditions` | `data/i18n/{zh,en,es}/{radio,common}.json` · `t()` 中文反查 |
| 页尾自测 | 路由外壳追加「自测 3 题」；`/dxpedition → 操作`，A 类题库抽 3 题 | `topic_quiz::TOPIC_TOPS` + `TopicQuiz` |
| 页尾相关 | 路由外壳追加 3 条：DX 技巧 / DXCC 稀有度 / IOTA 海岛通联 | `core::related::RELATED` |
| 页尾溯源 | **没有**：`DxpeditionPage` 未挂 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站内搜索 | 10 条：5 条概念（术语 + 说明）+ 5 条要点 | `core::search::pairs / tips` |
| 多语言 | 标题 / 副标题 / 两个区块标题走 `t()`；15 段正文均经 `kt_tracked()`，其中 14 条有词典键（`DXpedition` 为专名） | `data/knowledge-i18n/{en,es}/dxpedition.json`（14 键） |
| 加载 / 空 / 错误 | **都没有**：5 + 5 条是编译期常量，恒非空 | 不请求、不读存档 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无状态 |

> **基线口径**：本页是「5 条概念 × 2 字段 + 5 条要点」的**静态速查页**。它**没有**远征队列表、呼号查询、实时热点、
> 频率计划、日志接入、DXCC 进度、搜索框、筛选、排序、收藏、已读、掌握度、详情页 / 抽屉、比较、复制、分享、
> 导出、打印或第二个题库；也不接仪器、不显示实时读数。所有数字都来自 core 常量或外壳计数。

### 1.2 旧页面的结构问题（实测）

测量环境：3000 端口产品页 `/dxpedition`，Chrome；桌面 1440×1000、移动 390×844（Playwright viewport）。
读数为 `getBoundingClientRect` / `getComputedStyle` / DOM 计数实测；数据为当前快照（5 概念 + 5 要点）。

| # | 问题 | 证据 | 影响 |
| --- | --- | --- | --- |
| 1 | 第一屏没有「远征」的识别点 | 页头 74px（像素风）/ 88px（现代风），随后直接是两列定义；首屏内看不到航线、任务或现场 | 读者要靠标题和副标题自己拼出页面主题 |
| 2 | 5 条概念同权 | 两列定义列表，DXpedition / 稀有度 / 团队 / 经费 / 日志均为同字重、同底色 | 看不出「任务定义 → 为什么追 → 谁在做 → 谁出钱 → 怎么确认」的读序 |
| 3 | 5 条要点只是 bullet | 无编号、无阶段、无动作标签；5 条同为一行文字 | 读者不知道该先做什么，也记不住顺序 |
| 4 | split 规则只有一句话 | 「严格遵守 split 规则，只在其指定收听频率呼叫」全文 25 字 | 最容易做错的一步没有可视参照 |
| 5 | 稀有度只有一句 | 「按每年活跃台数量划分 Most Wanted」没有方向或尺度 | 读者不知道「稀有」是相对什么、往哪边更热 |
| 6 | 团队 / 经费 / 日志都埋在句子里 | 三名操作员、多台设备、QSL 费用、Club Log / LoTW 全在段落中 | 五张卡读完仍难横向对照 |
| 7 | 页尾块体量失衡 | 桌面自测 **776px**，是概念卡 **257px** 的 3.0 倍；移动端自测 **866px**，概念卡 **449px** | 速查页一半以上的滚动给了题库，正文被压成「引子」 |
| 8 | 页尾缺席不可见 | 页面直接以相关主题结束；没有溯源，也没有任何说明 | 读者分不清「本来就没有」还是「外壳坏了」 |
| 9 | 视觉与全站知识页同构 | 两张 `pxl-card` / `md-panel` 卡片，强调色只出现在项目符号 | 页面没有「远征收发 / 任务书」的记忆点 |
| 10 | 手机端长句连排 | 390 宽：概念卡 449px / 现代 544px，要点 229 / 366px；没有图或分段 | 5 + 5 条长句在窄屏上形成一整块文字墙 |

### 1.3 旧页面的能力边界（不能越界）

- **没有输入**：没有搜索框、筛选、排序、滑杆、呼号输入或频率输入。
- **没有远征队数据**：不列 DXpedition 队名、呼号、日期、波段计划或实时热点；这些不在本页 core 常量里。
- **没有判分**：页尾自测由外壳负责；本页不生成题目、不写成绩。
- **没有个人进度**：不读日志、不算 DXCC / Most Wanted / IOTA 进度；这些在 `/log`、`/most-wanted`、`/iota`。
- **没有详情 / 抽屉 / 弹层**：5 + 5 条全部在页面上展开。
- **没有存储 / 请求**：不读存档、不写 URL、不发请求。
- **没有溯源**：`DxpeditionPage` 未挂 `ProvenanceNote`；不能补「依据 / 核对日期」。
- **没有第二个题库**：页尾自测仍是外壳的 A 类题库 3 题。

---

## 2. 设计方向：远征任务书

### 2.1 一句话

**把「两张卡」重排成「1 张远征条 + 5 张档案卡 + 5 步规程 + 1 张 split 车道图」：
先看一次远征的路线与四行摘要，再按 D1–D5 读任务，最后按五步决定怎么呼叫。**

### 2.2 三段读法

| 段 | 读什么 | 旧页对应 | 新页落点 |
| --- | --- | --- | --- |
| 01 | 远征是什么、为什么稀有、谁值班、钱从哪来、日志去哪 | 核心概念 5 条 | 01 任务书 D1–D5，每卡一图一词 |
| 02 | 先读情报、守 split、等点名、走确认、全程不干扰 | 追台要点 5 条 | 02 规程五步 + split 车道图 |
| 03 | 自测 3 题 / 相关 3 条 / 无溯源 | 外壳追加 | 03 页尾三格，只标位置与行为 |

### 2.3 视觉母题

- **任务书 / 档案卡**：D1–D5 编号、英文代号（MISSION / RARITY / CREW / FUNDING / LOG）、`BRIEF` / `FILE`
  角标、虚线与细线叠层，像一份可以抽出来读的行动档案。
- **航线**：页头远征条与 D1 卡片共用「出发点 → 稀有 / 无人实体」的虚线航迹与一个小飞机字形；
  只画方向，不写呼号、日期、频率或具体地点。
- **稀有度尺**：一条从「活跃台多」到「活跃台少」的横尺，右端标记 `MOST WANTED · 越稀有越热`；
  不列实体、不标数量，避免把「稀有」画成排行榜。
- **split 车道**：两条平行车道，TX 车道打叉、RX 车道打勾；只表达「远征台发射」与「指定收听」的关系，
  不标频率、偏移或模式。
- **数字与代号**：频率、编号、阶段、D1–D5 一律等宽字体 + `tabular-nums`；中文正文保持 13–15px 的可读字号。

### 2.4 为什么不是别的方向

| 方向 | 为什么不做 |
| --- | --- |
| 远征队列表 / 实时热点 | 页面没有后端、没有远征队数据；画列表或倒计时会变成假数据 |
| 呼号 / 频率查询 | 没有输入与查询能力；这是另一个工具页的职责 |
| 个人 DXCC 进度 | 不读日志；进度在 `/log` / `/progress` / `/most-wanted` |
| 纯装饰的「电台面板」 | 本页是知识速查，不是设备工作台；面板会增加噪声、挤掉原文 |
| 五张完全同构的卡 | 任务定义、稀有度、团队、经费、日志是五种不同形态，统一成同一种卡会丢失读序 |

---

## 3. 版式与模块

### 3.1 页面骨架

```
页头（身份 + 远征条 + 读法）           ← 左文右 380px 远征条
4 项读数（5 概念 / 5 规程 / 15 段原文 / 10 条搜索）
01 远征任务书 / MISSION DOSSIER        ← D1 宽卡 + D2–D5 2×2
02 追台规程 / CHASE PROTOCOL           ← 左五步 / 右 split
03 页尾 / AFTER                        ← 自测 / 相关 / 溯源
状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考
```

页面宽度只由 `PageContainer` 的 `--page-max` 决定（设计板内为 1,114px @1440）；页面内不写第二套宽度容器。

### 3.2 页头与远征条

**左侧身份**：

- 眉标 `OPERATING / DXPEDITION`；标题「DX 远征（DXpedition）」；英文小标 `DXPEDITION`；
- 计数行 `5 个核心概念 · 5 条追台要点 · 15 段原文`；
- 副标题原文；一段「只读任务书」的读法说明；
- 三步读法：`01 读任务书` / `02 守呼叫规程` / `03 页尾`；
- 三枚标签：`STATIC · 编译期` / `SIG · LOG` / `NO INPUT · 只读`；
- 边界句：具体远征公告、呼号与频率以 DX Cluster / 官方公告为准。

**右侧远征条**（380px，`SCHEMATIC`）：

| 区 | 内容 | 口径 |
| --- | --- | --- |
| 头部 | `MISSION STRIP · 远征条` / `SCHEMATIC` | 摘要，不写队名 |
| 航线 | `出发点 ORIGIN` → 虚线 + 飞机 → `稀有 / 无人实体 TARGET` | 只画方向 |
| 四行 | `WHY` Most Wanted · 越稀有越热；`CREW` 多操作员 · 多设备 · 多波段 · 轮班；`FUND` 赞助 · 募捐 · OQRS；`LOG` Club Log · LoTW | 全部从 D1–D5 原句摘词 |
| 底部 | `TEMP STATION` / `不写呼号 / 日期 / 频率` | 明确示意边界 |

远征条不是数据面板：它不显示「当前有几个远征队」「今天哪个波段开通」；四行是概念摘要，不是实时读数。

### 3.3 4 项读数

| 读数 | 值 | 说明 |
| --- | --- | --- |
| 核心概念 | `05 个` | D1–D5 · 原文照录 |
| 追台规程 | `05 条` | 情报 → 纪律 → 轮候 → 确认 → 禁则 |
| 原文 | `15 段` | 5 × 2 + 5 · 15 唯一 |
| 站内搜索 | `10 条` | 5 概念 + 5 要点 |

四格等宽，左侧 `data-tone` 只区分读数类别；数字用等宽字体。

### 3.4 01 远征任务书（D1–D5）

**D1 宽卡（MISSION）**

- 顶栏：`D1` / `MISSION` / `BRIEF`；
- 左侧：`DXpedition` + 英文 `DXPEDITION`、原文整句、底部「原文摘词：临时设台 · 满足全球需求」；
- 右侧：路线图，`出发点` 与 `稀有 / 无人实体` 两个节点 + 虚线航迹 + 小飞机；
- 图注：`TEMP STATION` / `GLOBAL DEMAND`，不写地点与呼号。

**D2–D5 2×2**

| 卡 | 代号 | 图 | 摘词 | 原文 |
| --- | --- | --- | --- | --- |
| D2 | RARITY | 稀有度尺：活跃台多 → 少，右端 `MOST WANTED · 越稀有越热` | 按活跃台数量 · 越稀有越热 | 按每年活跃台数量划分 Most Wanted，越稀有追台越热烈。 |
| D3 | CREW | 团队矩阵：操作员 / 设备 / 波段·模式 / 轮班 四格 | 多人 · 多机 · 多波段 · 轮班 | 多名操作员、多台设备、多个波段/模式同时工作，昼夜轮班。 |
| D4 | FUNDING | 三条来源：基金会赞助 / 个人募捐 / OQRS 确认费用 | 赞助 · 募捐 · OQRS | 基金会赞助、个人募捐，以及 OQRS 通联确认费用。 |
| D5 | LOG | 日志路径：远征期间或结束 → Club Log · LoTW → 全球核对 | Club Log · LoTW · 全球核对 | 远征期间或结束上传 Club Log 与 LoTW，供全球核对确认。 |

每张卡的颜色只标档案分区（accent / gold / blue / green / violet），不表示稀有度或先后；卡内保留原文整句，
图只在卡片上方（D2–D5）或右侧（D1），不与正文抢主次。

### 3.5 02 追台规程（五步 + split）

**左侧五步**（顺序照 core，不重排）：

| 步 | 代号 | 阶段 | 短名 | 原句 |
| --- | --- | --- | --- | --- |
| 01 | INTEL | 出发前 | 先读情报 | 提前在 DX Cluster 与公告板了解远征时间与频率计划。 |
| 02 | SPLIT | 呼叫时 | 守住 split | 严格遵守 split 规则，只在其指定收听频率呼叫。 |
| 03 | QUEUE | 轮候 | 等点名 | 远征台常按分区、前缀或大洲点名，耐心等待轮到你。 |
| 04 | CONFIRM | 收尾 | 走确认 | 通过 OQRS 直接请求 QSL 卡，或等待 LoTW 上传确认。 |
| 05 | SILENCE | 全程 | 不制造干扰 | 不制造干扰：重复呼叫、在错误频率发射只会拖慢全场。 |

每步：左侧编号 + 右侧 `代号 / 阶段 pill / 短名`、原文整句、摘词 chips（DX Cluster / 公告板 / split / 分区 /
OQRS / LoTW / 重复呼叫 等）。阶段与短名都从原句截词，不引入新的事实。

**右侧 split 示意**：

- 标题 `SPLIT WINDOW` / `两条车道 / TWO LANES`；
- 上车道：`远征台 TX`，红端标注 `✕ 不在这里呼叫`；
- 下车道：`指定 RX`，绿端标注 `✓ 只在这里呼叫`；
- 图注：只画两条车道；具体频率、偏移与模式以远征台公告为准。

车道条用红 / 绿 token 与文字双通道表达「不能 / 只能」，不依赖颜色单独承载语义。

### 3.6 03 页尾

| 格 | 内容 | 行为 |
| --- | --- | --- |
| 01 自测 | 3 题 · 即时判分 | `/dxpedition → 操作`，A 类题库抽 3 题；候选不足按实际条数，题库无候选整块不出现 |
| 02 相关主题 | 3 条静态登记 | DX 技巧 / DXCC 稀有度 / IOTA 海岛通联；只标位置与顺序，不复制目标页内容 |
| 03 溯源 | 未挂载 | `DxpeditionPage` 未挂 `ProvenanceNote`；不画「依据 / 核对日期」 |

页尾块由 `main_content.rs` 追加，不属于本页数据契约；本板不复制题库题干、不画假按钮。

### 3.7 设计板专用面板

- **状态与空态**：17 条，覆盖 5 概念 / 5 要点 / 15 段原文 / D1–D5 分区 / 远征条 / 稀有度尺 / 团队矩阵 /
  经费来源 / 日志路径 / split / 自测 / 相关 / 溯源 / 搜索 / 译文 / 窄屏 / 加载错误。
- **版式状态**：4 档（≥1025 / 721–1024 / ≤720 / 手机预览 360·390·480）。
- **数据契约**：页面元数据、概念、要点、区块标题、计数、分区、远征条、五图、split、自测、相关、溯源、
  搜索、多语言、空态、写入边界、工具边界，共 17 行。
- **改版对照**：12 条维度（第一屏 / 结构 / 概念 / 稀有度 / 团队 / 经费 / 日志 / 要点 / 页尾 / 手机 / 视觉 / 能力）。
- **族级参考**：operating 族共享骨架、组件、差异、相邻页面、覆盖路由。

### 3.8 响应式与手机预览

| 档 | 变化 |
| --- | --- |
| ≥1025 | 页头左文右 380px 远征条（1025–1200 为 340px）；读数 4 格；D1 宽卡 + D2–D5 2×2；02 左右两栏；03 三格 |
| 721–1024 | 页头纵排，远征条 ≤460px；读数 4 格；D1 宽卡 + 2×2；02 ≥901 两栏、≤900 单列；03 ≥901 三格、≤900 单列 |
| ≤720 | 页头纵排；读数 2×2；01 单列；02 单列（split 在五步之后）；03 单列；卡片 body 纵排 |
| 360–480 | 保持 5 张卡与 5 步；字号与间距降档；D3 团队矩阵在 360 预览降为单列；图按容器缩放，长句换行不截断 |

所有档位均以 `minmax(0, 1fr)` 约束网格子项；页面本身不横向滚动，只有 `.s9-dxp-tw` 的规格表在板内横向滚动。

---

## 4. 功能模块对照（现有 → 新设计）

| 现有功能 | 旧页呈现 | 新设计呈现 | 数据 / 行为 |
| --- | --- | --- | --- |
| 页面身份 | 标题 + 副标题 | 页头 + 远征条 + 三步读法 + 标签 + 边界句 | 标题 / 副标题原文不变 |
| 5 条概念 × 2 | 两列定义列表 | D1 宽卡 + D2–D5 2×2，每卡一图 | 15 段原文逐字照录 |
| 5 条要点 | bullet 列表 | 五步规程（编号 / 代号 / 阶段 / 短名 / 原句 / chips）+ split 图 | 5 条逐字照录，顺序不变 |
| 页尾自测 | 外壳 3 题 | 03 页尾 01 格，只标位置与行为 | 仍由 `TopicQuiz` 负责，可空 |
| 页尾相关 | 外壳 3 条 | 03 页尾 02 格，标签列出 3 条 | 仍由 `related::RELATED` 登记 |
| 溯源 | 无 | 03 页尾 03 格明确「未挂载」 | 不新增 `ProvenanceNote` |
| 站内搜索 | 10 条 | 读数与数据契约标 10 条 | 不新增搜索索引 |
| 多语言 | 标题 / 副标题 / 区块标题 `t`；正文 `kt` | 不变；数据契约写明 14 键 + 专名 | 不新增词条 |
| 加载 / 空 / 错误 | 无 | 状态面板说明只有常量与题库空态 | 不新增请求 |
| URL / 存储 | 不写 | 不变 | 不写 URL / 不落盘 |
| 能力边界 | 静态速查 | 仍静态速查 | 不新增输入、筛选、详情、进度、实时数据 |

---

## 5. 视觉样式说明

### 5.1 颜色与 token

- 沿用 S9 token：`--bg` / `--surface` / `--surface-2` / `--fg` / `--muted` / `--line` / `--line-strong` /
  `--accent` / `--accent-ink` / `--blue` / `--gold` / `--gold-ink` / `--green` / `--violet` / `--red`。
- 五个档案分区各有一个 tone：D1 accent、D2 gold、D3 blue、D4 green、D5 violet；只用于编号、代号、左边条、
  图与摘词，不用于正文段落。D2 的 `--dxp-ink` 取 `--gold-ink`，亮色下小字保持可读对比。
- split 的「不能 / 只能」用 `--red` / `--green` + `✕` / `✓` 文字双通道；颜色不单独承载语义。
- 卡片只有一层实线边框 + 5px 内缩的细线（与奖状墙同一口径），不叠第二圈 inset 描边；远征条用虚线内框。

### 5.2 字体与数字

- 标题、代号、编号、阶段、读数、D1–D5、频率字样一律 `--font-mono` + `tabular-nums`；
- 中文正文 13px / 1.65，卡片标题 17px，页头标题 32px（≤720 26px，≤480 24px）；
- 摘词 chips 9px，元数据 8.5–9.5px；不靠超小字承载关键信息（关键信息仍在 13px 原句里）。

### 5.3 图标与图形

- 图标全部内联 SVG，`aria-hidden="true"`、`focusable="false"`；1.4px 描边；
- 航线、稀有度尺、团队矩阵、经费来源、日志路径、split 车道都是 CSS/SVG 关系图，不引用第三方图表；
- 图形不标呼号、日期、频率、偏移、实体名、数量或金额；D2 只画方向，D1 只画两个节点。

### 5.4 动效

- 页面入场使用 `S9.attrI(1..5)` 的首帧阶梯；没有新增 keyframe、没有无限循环；
- 所有过渡走 `--dur` / `--ease` token；`data-reduce` 与 `prefers-reduced-motion` 下由 S9 统一归 1ms；
- split 车道、稀有度尺与航线是静态图，不闪、不漂、不自动播放。

### 5.5 无障碍

- 标题层级：shell `h1` → 页头 `h2` → 三个区块 `h3`（sr-only）→ 卡片 / 步骤 `h4`；
- 3 个 `role="list"`：读法 3 项、读数 4 项、规程 5 项；每项有 `role="listitem"`；
- 所有关系图有 `role="img"` + 完整 `aria-label`，说明「不写什么」；
- 13 个 id 全部唯一，所有 `aria-labelledby` 均可解析；
- 页内没有可点击假按钮；页尾相关主题在板上是标签，产品里仍由外壳渲染真实链接；
- 暗 / 亮两套主题的简化对比度扫描 0 低对比（详见 §7.3）。

---

## 6. 与旧页面的差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 定义卡第一行 | 页头 + **远征条** + 4 项读数 + 三步读法 |
| 结构 | 核心概念 / 要点两张卡平铺 | **01 任务书 → 02 规程 → 03 页尾** |
| 概念 | 两列定义列表，5 条同权 | **5 张档案卡**：D1 宽卡 + D2–D5 2×2，每卡一图 |
| 稀有度 | 一句「按活跃台数量划分」 | **稀有度尺**：活跃台多 → 少，Most Wanted 越稀有越热；不列实体 |
| 团队 | 一句「多名操作员、多台设备」 | **团队矩阵**：操作员 / 设备 / 波段·模式 / 轮班 |
| 经费 | 一句赞助与募捐 | **三条来源**：基金会赞助 / 个人募捐 / OQRS 确认费用 |
| 日志 | 一句 Club Log 与 LoTW | **日志路径**：远征期间或结束 → Club Log · LoTW → 全球核对 |
| 要点 | 5 条 bullet 同权重 | **5 步规程 + split 示意**：情报 / 纪律 / 轮候 / 确认 / 禁则 |
| 页尾 | 自测 + 相关主题直接接在要点后 | **03 页尾三格**：自测 3 / 相关 3 / 溯源缺席，位置与行为不变 |
| 手机 | 定义网格与 bullet 直接堆叠 | 单列档案卡与单列规程；图按容器缩放，**无横向滚动** |
| 视觉 | 通用知识页卡片流 | 远征任务书语言：远征条、档案编号、稀有度尺、split 车道；全部带「示意 / 摘词」口径 |
| 能力 | 15 段原文 | **一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储 |
| 搜索 | 10 条 | 仍 10 条；只在读数与数据契约说明，不新增索引 |
| 翻译 | 标题 / 副标题 / 区块标题 `t`；正文 `kt` | 不变；数据契约写明 15 段均走 `kt`、14 键 + `DXpedition` 专名 |

---

## 7. 设计板落点与验证

### 7.1 文件清单

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_dxpedition.js` | 7 行骨架 → 页面级板（529 行）：数据、五图、远征条、卡片、规程、页尾、状态 / 版式 / 契约 / 改版 / 族级 |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-dxp-*` 段（页头 / 远征条 / 读数 / 档案卡 / 五图 / 规程 / split / 页尾 / 规格面板 / 响应式 / 手机预览） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_dxpedition`（页面级，不再按骨架渲染） |
| `docs/design/modern/s9/src/core.js` | `S9.ROUTE_DATA_OVERRIDES` 加 `/dxpedition`：来源 / 可得状态 / 空态 / 条目 / 备注 |
| `docs/design/modern/s9-console-page-coverage.md` | `/dxpedition` 行改为页面级板 + `OVR-/dxpedition` + 本页摘要 |
| `docs/design/modern/s9-dxpedition-page-redesign.md` | 本文 |
| `docs/design/modern/s9-console-design.html` | 不改：`pg_dxpedition.js` 的 `<script>` 早已在装配序列里 |

**未改**：`crates/app/`、`crates/core/`、`public/data/`、`data/i18n/`、`data/knowledge-i18n/`、e2e、产品样式。

### 7.2 运行时与内容核对

- `node --check` 三个 JS 文件通过；
- 落板时运行时 `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`（同批并行落板继续推进，当前运行时可能已变化；以 `constants.js` 为准）；
- `/dxpedition` 精确落板 `pg_dxpedition`，板头标题无「· 骨架」；板号 141/198；
- 15 段原文逐字命中（5 术语 + 5 说明 + 5 要点），15 个唯一字符串；
- 13 个 id 无重复；所有 `aria-labelledby` 可解析；三个 `role="list"` 分别有 3 / 4 / 5 个 listitem；
- 页面内无 `<button>` / `<input>` / `<a>` 假交互（外壳除外）；
- 多语言核对：en 界面下标题 / 副标题 / 两个区块标题已由界面词典翻译（`DXpeditions` / `Key concepts` /
  `Chasing DXpeditions`）；正文 14 键由知识库 pack 提供。本次 3000 端口 dev 服务器未生成
  `/data/knowledge-i18n/en.json`（请求回退到 `index.html`），所以 dev 里正文仍显示中文；这是环境资产缺失，
  不是页面回退逻辑。设计板只登记词典键，不复制译文；
- console 0 error / 0 pageerror。

### 7.3 响应式与对比度实测

| 视口 | 页面宽 × 高 | 页头 | 读数 | 任务书 | 规程 | 页尾 | 横向溢出 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440 | 1,114 × 4,829 | 284 | 87 | 824 | 655 | 312 | 0 |
| 1200 | 874 × 5,121 | 324 | 104 | 824 | 655 | 341 | 0 |
| 1024 | 698 × 6,053 | 554 | 104 | 888 | 919 | 379 | 0 |
| 900 | 586 × 7,025 | 575 | 104 | 1,378 | 979 | 643 | 0 |
| 720 | 642 × 6,966 | 547 | 172 | 1,385 | 915 | 643 | 0 |
| 640 | 562 × 7,193 | 587 | 172 | 1,427 | 975 | 643 | 0 |
| 480 | 430 × 7,795 | 601 | 180 | 1,602 | 1,103 | 709 | 0 |
| 390 | 340 × 8,565 | 725 | 180 | 1,724 | 1,183 | 776 | 0 |
| 360 | 310 × 8,878 | 725 | 180 | 1,743 | 1,274 | 814 | 0 |
| 预览 480 | 432 × 7,975 | 608 | 190 | 1,491 | 1,081 | 702 | 0 |
| 预览 390 | 342 × 8,694 | 680 | 190 | 1,614 | 1,161 | 807 | 0 |
| 预览 360 | 312 × 8,931 | 732 | 190 | 1,652 | 1,228 | 807 | 0 |

- 1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 九档与 360 / 390 / 480 三档手机预览全部 0 横向溢出；
- 390 档曾出现 `.s9-dxp-foot` 因长标识符（`ham_web_core::dxpedition::DXPED_CONCEPTS`）溢出 4px，
  已用 `overflow-wrap: anywhere` + `display: block` 修正；360 档 D1 路线节点在 203px 宽时曾溢出 9px，
  已用 480 以下的节点最小宽度修正；两处复测均 0；
- 对比度：暗色主题 0 低对比；亮色主题 0 低对比（简化算法；远征条的绿色 `FUND` 因渐变背景被误报，
  实际 card surface 上为 4.8:1）。未运行 axe；复跑命令见 §7.5。

### 7.4 可复核的验收步骤

1. 打开 `docs/design/modern/s9-console-design.html#/pg_dxpedition`，确认板头标题为「DX 远征」而不是「DX 远征 · 骨架」；
2. 检查 01 任务书：D1 宽卡 + D2–D5 2×2，五张卡各有一条原文整句与一张图；
3. 检查 02 规程：五步顺序为 INTEL / SPLIT / QUEUE / CONFIRM / SILENCE，右侧 split 有 `✕` / `✓` 两条车道；
4. 检查 03 页尾：自测 3 / 相关 3 / 溯源「未挂载」；
5. 切暗 / 亮主题、桌面 / 390 / 360 与手机预览，确认无横向滚动、无文字截断；
6. 检查页尾数据契约：`OVR-/dxpedition` 来源、可得状态、空态、10 条搜索、14 键译文；
7. 确认产品页 `/dxpedition` 仍是旧实现（未修改）。

### 7.5 复跑命令

```bash
cd docs/design/modern/s9/src/pages && node --check pg_dxpedition.js
cd ../../.. && node --check src/core.js && node --check src/constants.js

# 任意静态服务器打开设计板
python3 -m http.server 3031 --bind 127.0.0.1
# → http://127.0.0.1:3031/docs/design/modern/s9-console-design.html#/pg_dxpedition
```

axe 复跑：按仓库既有 e2e 方式，在设计板注入 axe-core 后对 `#board` 跑 `runOnly` WCAG 2.1 AA；
本次环境没有 axe 运行时，故只做了 DOM 与对比度自检（§7.3）。

---

## 8. 验收清单

- [x] 只依据现有页面功能：5 概念 × 2 + 5 要点 + 自测 / 相关 / 无溯源 + 搜索 10 条；
- [x] 未新增输入、筛选、排序、收藏、详情、进度、实时数据、远征队列表、呼号查询或频率计划；
- [x] 旧页 15 段原文逐字保留，顺序不变；
- [x] 新增内容全部是呈现派生或示意，并在卡片 / 图注 / 数据契约中标注口径；
- [x] 页尾自测 / 相关主题位置与行为不变；不复制题干，不画假按钮；
- [x] 桌面 / 平板 / 窄屏 / 手机预览的版式状态已写并实测；
- [x] 暗 / 亮主题、焦点 / 选中 / 错误态沿用 S9 token，无新增裸色值；
- [x] 13 个 id 唯一、aria 引用可解析、role=list 子项正确；
- [x] 未修改真实页面、脚本、数据或产品样式；
- [x] 覆盖矩阵与数据契约同步（`OVR-/dxpedition`）。

---

## 9. 附录：原文与派生口径

### 9.1 15 段原文（逐字）

| # | 类型 | 原文 |
| --- | --- | --- |
| 1 | 术语 | DXpedition |
| 2 | 说明 | 组织团队前往稀有或无人 DXCC 实体临时设台，满足全球通联需求。 |
| 3 | 术语 | 稀有度 |
| 4 | 说明 | 按每年活跃台数量划分 Most Wanted，越稀有追台越热烈。 |
| 5 | 术语 | 团队配置 |
| 6 | 说明 | 多名操作员、多台设备、多个波段/模式同时工作，昼夜轮班。 |
| 7 | 术语 | 经费来源 |
| 8 | 说明 | 基金会赞助、个人募捐，以及 OQRS 通联确认费用。 |
| 9 | 术语 | 日志上传 |
| 10 | 说明 | 远征期间或结束上传 Club Log 与 LoTW，供全球核对确认。 |
| 11 | 要点 | 提前在 DX Cluster 与公告板了解远征时间与频率计划。 |
| 12 | 要点 | 严格遵守 split 规则，只在其指定收听频率呼叫。 |
| 13 | 要点 | 远征台常按分区、前缀或大洲点名，耐心等待轮到你。 |
| 14 | 要点 | 通过 OQRS 直接请求 QSL 卡，或等待 LoTW 上传确认。 |
| 15 | 要点 | 不制造干扰：重复呼叫、在错误频率发射只会拖慢全场。 |

### 9.2 呈现派生 / 示意清单

| 内容 | 口径 | 不能写成 |
| --- | --- | --- |
| 远征条 | 从 D1–D5 摘词的四行摘要 + 路线 | 当前远征队 / 呼号 / 日期 / 频率 |
| D1 路线 | 出发点 → 稀有或无人实体；只画方向 | 具体地点 / 距离 / 航线编号 |
| D2 稀有度尺 | 活跃台多 → 少；右端 Most Wanted | 实体榜单 / 数量 / 排名 |
| D3 团队矩阵 | 四个维度；多名 / 多台 / 多个 / 昼夜 | 具体人数 / 型号 / 频段 |
| D4 经费来源 | 三条来源 | 金额 / 比例 / 赞助方 |
| D5 日志路径 | 上传 → Club Log / LoTW → 核对 | 日志条数 / 上传时间 |
| split 图 | TX / RX 两条车道；不标频率 | 具体频率 / 偏移 / 模式 |
| D1–D5 颜色 | 只标档案分区 | 稀有度 / 难度 / 先后 |

### 9.3 页面身份

| 项 | 值 |
| --- | --- |
| 路径 | `/dxpedition` |
| 标题 | DX 远征（DXpedition） |
| 副标题 | 稀有 DXCC 实体的远征队与追台 |
| 图标 | `plane` |
| 签名 | `log` |
| 分组 | 通联 · 活动 |
| 数据契约 | `OVR-/dxpedition` |
| 板 ID | `pg_dxpedition` |
| 页面级板号 | 141 / 198（落板时） |

<a id="landing"></a>

## 10. 产品落地与审核（2027-01-01）

### 10.1 落地文件

| 文件 | 改动 |
| --- | --- |
| `crates/core/src/dxpedition.rs` | 保留 `DXPED_CONCEPTS`（5 条 × 2 字段）与 `DXPED_TIPS`（5 条）原文；补呈现元数据 `DXPED_CONCEPT_META`（D1–D5 编号 / 英文代号 / 英文副名 / 摘词 / 色相 / 图型 / 宽卡标记）、`DXPED_TIP_META`（编号 / 代号 / 阶段 / 短名 / 色相 / 摘词标签）、`DXPED_STRIP_ROWS`（远征条 WHY / CREW / FUND / LOG 四行）；补规模派生函数（概念 5 / 要点 5 / 正文段 15 / 站内搜索 10）；补 4 条单测（模块合计 5 条） |
| `crates/core/src/page_head_svg.rs` | 补两条航线示意的重绘几何 `dxped_strip_track_geometry` / `dxped_route_track_geometry`（航迹两端贴住节点、控制点按宽度等比重排；小飞机与终点圆点保持原尺寸与比例），配 1 条单测（3 档宽度 + 兜底） |
| `crates/app/src/pages/dxpedition/mod.rs` | 页面入口：两套皮肤派发（`is_modern_at_mount`）+ 现代风分支挂知识库词典（像素风由 `KnowledgePage` 代挂）；路由外壳不变 |
| `crates/app/src/pages/dxpedition/pixel.rs` | 像素风旧版「页头 + 核心概念 + 追远征台要点」两张卡原样搬入（功能与 DOM 不变） |
| `crates/app/src/pages/dxpedition/modern/`（20 个文件） | `page.rs`（页头 + 读数 + 01 同步，02 包 `Deferred`）、`head.rs`、`head_main.rs`、`mission_strip.rs`、`route_line.rs`（远征条与 D1 共用的虚线航迹 SVG）、`readout.rs`、`dossier_panel.rs`、`concept_card.rs`、`route_figure.rs`、`rarity_figure.rs`、`crew_figure.rs`、`fund_figure.rs`、`log_figure.rs`、`glyph.rs`、`protocol_panel.rs`、`step_row.rs`、`split_figure.rs`、`labels.rs`、`tests.rs`（+ `mod.rs`） |
| `crates/app/style/modern/kit/119-dxpedition.css` | 新分片 `md-dxp-*`（80 个类 + 共享分片里的 `md-dxp-title-en` / `md-dxp-count`，共 82 个类）：页头导语 / 三步读法 / `SCOPE` 范围说明、380px 远征条（虚线内框 + 航迹 + 四行 + 边界注）、4 项读数（Gap Decorations + 降级）、五张档案卡与五张关系图（D1 路线 / 稀有度尺 / 团队矩阵 / 经费来源 / 日志路径）、五步规程与 split 两车道、`<360` 收缩与中文含汉字小字 12px 覆盖 |
| `crates/app/style/modern/kit.css`、`kit/09-page-head.css`、`kit/12-instrument.css`、`interaction.css` | 导入 `119-dxpedition.css`；`.md-dxp-page` 并入共享网格页头、仪器面板名单与 `read` 签名的面板标题排除名单；`.md-dxp-title-en` 并入共享后缀名单、`.md-dxp-count` 并入共享计数名单 |
| `data/i18n/{zh,en,es}/knowledge.json` | 新增 76 条 `knowledge.dxp-*` 三语词条；复用 24 条既有词条（`radio.dxpeditions` / `radio.dxpeditions-and-chasing-rare` / `radio.key-concepts-heading` / `knowledge.aw-readpath-label` / `knowledge.af-readout-after` / `knowledge.fl-readpath-aria` / `knowledge.anz-scope-label` / `knowledge.fl-readout-aria` / `knowledge.bn-readout-segments` / `knowledge.mdm-concept-count` / `knowledge.lc-tip-count` / `knowledge.wspr-segment-count` / `knowledge.dcm-step-count` / `exam.formula-item-count` / `rpg.dex-unit` / `log.operator` / `log.rig` / `log.time` / `contest.freq` / `radio.zone-label` / `radio.prefix` / `radio.continent` / `knowledge.cw-phase-close-title` / `knowledge.anz-tag-noise`） |
| `e2e/tests/dxpedition_modern.spec.ts` | 新增现代风 spec（12 条）：结构 / 远征条与四读数 / 五卡与五图 / 五步与 split / Deferred 占位（34rem）/ 三语 × 15 档版式（320–1440，含 1200 / 1100）/ 6 组 axe / 像素风冒烟 |

### 10.2 设计期说明文字清理（`docs/ui/modern.md` §5.3）

- **删除**：页头签名徽标 `STATIC · 编译期` / `SIG · LOG` / `NO INPUT · 只读`；导语里的「只读任务书」措辞；01 / 02 面板 meta 的「D1 宽卡 + D2–D5 2×2 · 原文照录 / 原文照录 · 阶段为摘词」尾巴与脚注里的来源 / 派生 / 逐字照录说明（`DXPED_CONCEPTS` / `DXPED_TIPS`、五图与 split 绘制）；设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考）与 03 页尾位置块。
- **改写**：导语 →「只做速查：…个人日志与进度在 /log。」；读法第三步 `03 页尾` → `03 自测与相关`（复用 `knowledge.af-readout-after`）；读数说明 → `D1–D5 · 五张档案卡 / 情报 → 纪律 → 轮候 → 确认 → 禁则 / 5 × 2 + 5 段 / 5 概念 + 5 要点`（去掉「原文」「唯一」）；面板 meta → `5 条` / `5 步`；「原文摘词」标签 →「摘词」；远征条底注 →「示意：不标呼号、日期与频率。」；split 注 →「只画「远征台发射」与「指定收听」两条车道；具体频率、偏移与模式以远征台公告为准。」；远征条抬头 `MISSION STRIP · 远征条` →「远征条 / MISSION STRIP」、`SCHEMATIC` 小标 →「示意图」（en / es 为 `SCHEMATIC` / `ESQUEMA`）。
- **保留**：远征条、D1 路线、稀有度尺、团队矩阵、经费来源、日志路径与 split 的示意口径（不标呼号 / 日期 / 频率 / 金额 / 实体 / 数量，不标具体频率或偏移）；三步读法与 `SCOPE` 范围说明；五张关系图与 split 的三语 `aria-label`；页尾自测 3 题与相关主题 3 条仍由路由外壳追加、不画进页面。

### 10.3 相对设计板的有意取舍

1. **断点归一化**：设计板 `max-width: 1200px` 整档收进共享页头断点 `(width >= 1024px)`：页头右栏在 1025–1200 仍为 380px（设计板 340px）、D1 路线图宽 300px（设计板 260px）、规程分栏 1.35fr/.65fr（设计板 1.2fr/.8fr）；`max-width: 1024 / 900 / 720 / 480` 归一为严格小于（`<1024` 页头纵排、规程单列；`<900` 档案卡单列、D1 路线落到说明下方；`<720` 读数 2×2、经费单列；`<480` 团队矩阵单列；`<360` 卡片标题 15px、规程号列 38px）。标题字号走共享仪器页代际（30 / 26 / 24px，设计板 32 / 26 / 24px）。
2. **01 / 02 面板走默认正文**：两个 `ModernPanel` 都用默认 14px 正文（不写 `flush`）；档案卡网格与五步 + split 分栏直接放在默认正文里，与设计板 `flush` + 14px 内距一致；设计板 `<=720` 把网格 / 正文内距收到 12px，产品按「面板正文内距只有一份」归一到共享 `--md-panel-pad` 14px。
3. **轨道分隔用 Gap Decorations**：4 项读数的格间分隔走 `column-gap` / `row-gap` + `column-rule` / `row-rule`，并配 `@supports not (row-rule: …)` 恢复子项边线。
4. **页头计数与右栏**：用 `ModernInstrumentHead` 的 `InstrumentCounts::Groups`（`5 概念 · 5 要点 · 15 段文字`），`md-dxp-count` 并入共享计数名单；远征条右栏 380px，`<1024` 落到范围说明之后铺满整宽（页头 `grid-row: 5`）；`SCOPE` 与 `READ PATH` 复用共享词条（`knowledge.anz-scope-label` / `knowledge.aw-readpath-label`）。
5. **航线按盒子重绘**：远征条与 D1 路线图的虚线航迹是页内示意小图，几何放 `ham_web_core::page_head_svg::{dxped_strip_track_geometry, dxped_route_track_geometry}`，DOM 用 `use_svg_size` + `Memo` 按 SVG 自身宽高比重算 `viewBox` 宽度；航迹两端贴住节点、控制点按宽度展开，小飞机与终点圆点保持原尺寸与比例（不拉伸、不缩在盒子里）。四卡字形与路径标签是固定比例小图（24×24 锁 18 / 16 / 15px）。
6. **标题层级**：页头 `h1` → 面板 `h2` → 五张档案卡 `h3` + 五步规程 `h3` + split `h3`（共 11 个）；`md-dxp-page` 已加入 `read` 签名排除名单，面板标题前不再叠自动章节编号。
7. **微字号与汉字下限**：按设计板原值写基础字号（纯拉丁微标 8–10px；含汉字小字 9–11.5px），中文界面统一经 `html[lang^="zh"]` 段抬到 12px（`--md-text-xs`）；e2e 在 zh 逐档实测汉字最小 12px。
8. **色相只走 token**：`--dxp-tone` 染线 / 描边，`--dxp-ink` 染文字（各色 `-ink` 档）；split 的「不能 / 只能」用 `--md-danger` / `--md-green` 与文字 `✕` / `✓` 双通道，文字取 `-ink` 档保证对比度；卡片内框与远征条虚线内框对应设计板的细线 / 虚线叠层。
9. **Deferred 占位**：首帧挂页头、4 项读数与 01 远征任务书，02 追台规程包 `Deferred`（占位 **34rem = 544px**）；三语 × 9 档宽度实测最低 554.67px（en / es @1440，zh 最低 563.7px @1440 / 1024），挂载后各档均高于占位。
10. **「页面没有的」**：没有输入、按钮、链接、表格、搜索框、筛选、收藏、进度或存储——页面只读；页尾自测与相关主题由外壳追加。

### 10.4 验证记录

- `cargo test -p ham-web-core --lib dxped`：6 passed（DX 模块 5 条：数据非空、元数据对齐、摘词、规模计数；航线几何 1 条）。
- `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`：通过；`cargo test -p ham-web-app dxpedition`：4 passed。
- `node scripts/guards.mjs check-ui` / `check-structure`：通过（23 条规则 + 2 份封闭清单；现代风圆角走 token；类名索引 7830 类 / 285 组 / 119 分片；断点白名单无越界、无上下界重叠；知识库词典挂载与文档内链通过）。
- `cargo make i18n-pack` / `node scripts/guards.mjs i18n-check` / `e2e-check`：通过（三语各 11,175 条、无死条目、中文释义唯一；530 条 journey 唯一命中）。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/dxpedition_modern.spec.ts`：**12 passed**（结构、远征条与四读数、五卡与五图、五步与 split、三语 × 15 档 320–1440px（含 1200 / 1100）零溢出与版式断言、航线 viewBox 跟随盒子比例与等比缩放、Deferred 占位 34rem、6 组 axe 0 违规、像素风旧版冒烟；非中文档按先例在 dev 下用 `page.route` 注入合并知识库词典）。
- `cargo make ci`：通过（68 项资源均在预算内；wasm raw 19,223,230 B / br **3,663,247 B**，上限 3,675,000 B；样式表 br **190,351 B**，上限 193,000 B；JS 胶水 br 16,875 B；`sw.js` br 5,319 B）。`perf-budget.json` 基线与 `docs/engineering/performance.md` §2 / §5.1 / §5.2、`ROADMAP.md` 已同步。

<a id="review"></a>

## 11. 审核与修复（2027-01-01）

首轮提交前审核（对照 `pg_dxpedition` 与 `.s9-dxp-*` 源码、`docs/ui/modern.md` §5.3、`s9-product-copy-cleanup.md`、`AGENTS.md`）P1 / P2 均为 0；P3 共 3 项，均已在同一批改动中处理：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| R-01 | P3 | `crates/app/style/modern/kit/119-dxpedition.css` | 卡片角标 / 路径标签 / 稀有度尺 / 步骤摘词 / split 车道条 / 高亮段写了 1–3px 裸圆角，违反现代风圆角阶梯（`check-ui` 拦截） | 统一改为 `var(--md-r-xs)`，split 高亮段去掉 1px 圆角；`check-ui` 通过 |
| R-02 | P3 | `crates/app/src/pages/dxpedition/modern/labels.rs`、`crates/core/src/dxpedition.rs` | `DXPED_TIP_META.key` 与 5 条 `knowledge.dxp-tip-key-*` 词条在页面上无落点（设计板不显示步骤摘词），属死元数据 | 删 `DxpeditionTipMeta.key`、`TIP_KEY_KEYS` 与 5 条词条（新词条 81 → 76） |
| R-03 | P3 | `data/i18n/{en,es}/knowledge.json` | `knowledge.dxp-readout-search-note` 的 `{} concepts + {} notes` 触发「一句话多个可数名词」检查（`tp()` 只吃一个 count） | 改为 `Concepts {} · notes {}` / `Conceptos {} · notas {}`，zh 侧不变；`i18n-check` 通过 |

### 11.1 修复后复核（2027-01-01）

- `cargo fmt --all --check`：通过。
- `node scripts/guards.mjs check-ui` / `check-structure`：通过（类名索引 **7830** 类 / 285 组 / 119 分片）。
- `cargo make i18n-pack` / `i18n-check` / `e2e-check`：通过（三语各 11,175 条、无死条目、中文释义唯一；530 条 journey 唯一命中）。
- `cargo test -p ham-web-core --lib dxped`：6 passed；`cargo test -p ham-web-app dxpedition`：4 passed。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/dxpedition_modern.spec.ts`：**12 passed**（三语 × 13 档、Deferred 占位 34rem、6 组 axe、像素风冒烟）。
- 未重跑：全量 e2e、`pixel-check` / `press-check` / `explanations-check` / `data-sync-check`（与本次改动无关）；最终门禁由 `cargo make ci` 统一复核。

<a id="review-2"></a>

## 12. 第二轮审核与修复（2027-01-01）

第二轮提交前审核（同样对照 `pg_dxpedition` 与 `.s9-dxp-*` 源码、`docs/ui/modern.md` §5.3、`s9-product-copy-cleanup.md`、`AGENTS.md`，并在 3000 端口 dev 构建上核对无障碍树、三语 × 12 档文字裁剪与整页渲染）P1 / P2 仍为 0；P3 共 6 项，均已在同一批改动中处理：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| R-04 | P3 | `crates/app/src/pages/dxpedition/modern/mission_strip.rs`、`split_figure.rs`、`e2e/tests/dxpedition_modern.spec.ts` | 远征条与 split 用无 `role` 的 `<aside aria-label>`，在无障碍树里成为两个带长名称的 `complementary` 地标；设计板两块都是 `role="group"`（`pg_dxpedition.js` 的 `dxpStrip` / `dxpSplit`） | 远征条改 `<div role="group">`、split 保留 `<aside>` 并补 `role="group"`；e2e 改为断言两块 `role="group"` 且页面只剩 1 个 `aside` |
| R-05 | P3 | `docs/design/modern/s9-dxpedition-page-redesign.md` §10.3、`e2e/tests/dxpedition_modern.spec.ts` | 设计板 `max-width: 1200px` 整档关闭时只登记了页头右栏 380 vs 340，D1 路线图宽（300 vs 260）与规程分栏（1.35/.65 vs 1.2/.8）未登记；e2e 宽度档缺 1025–1200 | §10.3 第 1 条补齐三项；三语宽度档与首帧用例补 1200 / 1100（15 档）；e2e 在 1200 / 1100 上按 380 / 300 / 2 列守住 |
| R-06 | P3 | `crates/app/style/modern/kit/119-dxpedition.css` | 稀有度尺底色写 `color-mix(gold 14%)`，与设计板 `var(--gold-wash, var(--wash))` 的回落（`--gold-wash` 未定义 → 行动橙 wash，`s9/style/tokens.css`）不同 | 改为 `linear-gradient(90deg, var(--md-surface-3), var(--md-accent-wash))`，并注明设计板回落口径 |
| R-07 | P3 | `crates/core/src/dxpedition.rs`、`docs/design/modern/s9-dxpedition-page-redesign.md` §10.1 | `dxped_strip_row_count()` 只有自身单测调用，页面无落点（其余 4 个计数派生都有页面使用） | 删除函数与对应断言；§10.1 派生函数清单去掉「远征条行 4」 |
| R-08 | P3 | `crates/app/src/i18n/mod.rs`、`pages/{awards,dx,iota,mobile,operating,dxpedition}/modern/labels.rs`、`pages/dxpedition/modern/step_row.rs` | 摘词映射 `lookup` 在 6 页各写一份（本次新增第 6 份）；`step_row` 生成的 `md-dxp-step-0N` id 无引用 | 抽出 `i18n::excerpt_key`（未登记返回 `None`，由调用方回落原文），6 页改调共享 helper 并删本地副本；`step_row` 去掉无落点 id |
| R-09 | P3 | `docs/design/modern/s9-product-copy-cleanup.md`、`docs/design/modern/s9-dxpedition-page-redesign.md` §10.2 | 远征条抬头 `MISSION STRIP · 远征条` →「远征条 / MISSION STRIP」、`SCHEMATIC` →「示意图」（en / es 为 `SCHEMATIC` / `ESQUEMA`）未登记在改写清单 | 两条改写补登进 §10.2 与清理文档的 `/dxpedition` 行（不改词条） |

### 12.1 修复后复核（2027-01-01）

- `cargo fmt --all --check`：通过。
- `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`：通过。
- `cargo test -p ham-web-core --lib dxped`：6 passed；`cargo test -p ham-web-app`：**481 passed**（含 6 页摘词单测）。
- `node scripts/guards.mjs check-ui` / `check-structure` / `i18n-check` / `e2e-check`：通过（类名索引 7830 类 / 285 组 / 119 分片；三语各 11,175 条、无死条目；530 条 journey 唯一命中；文档内链与 §N 引用可解析）。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/dxpedition_modern.spec.ts`：**12 passed**（三语 × 15 档 320–1440，含 1200 / 1100；远征条与 split 的 `role="group"` 断言；Deferred 占位 34rem；6 组 axe；像素风冒烟）。
- 未重跑：`cargo make ci` / `build-web` / `size-check`（本轮只删一个未被引用的 core 公开函数、改一处 CSS 底色写法、补 `role` 与删一个 id；`perf-budget.json` 基线与 §10.4 的 release 产物一致，收口时由 `cargo make ci` 统一复核）；全量 e2e、`pixel-check` / `press-check` / `explanations-check` / `data-sync-check` 同 §11.1。
