# S9 · 测量仪表页面重设计方案

> **性质**：**设计提案 + 设计板落地**。描述 `/meters` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_meters`（`docs/design/modern/s9/src/pages/pg_meters.js` + `s9/style/page-specific.css` 的 `.s9-mtr-*` 段 +
> `s9/src/core.js` 的 `OVR-/meters` + `s9/src/constants.js` 的提升登记）；**现代风产品页已按 §11 落地**
> （`crates/app/src/pages/meters/` 的 `modern/` 与 `pixel.rs`），像素风保留旧版「页头 + 一张『常用仪表』9 行三列表」；
> 下文 §1–§10 保留设计期基线与落板口径。
> **功能基线**：`crates/app/src/pages/meters.rs` 的**现行全部功能**——页头标题「测量仪表」/ 副标题
> 「万用表 · 驻波表 · 功率计 · 天线分析仪」；`crates/core/src/meters.rs::METERS` 的 9 行 × 3 字段
> （仪表 / 测量对象 / 用途），经 `TableSection` 渲染成一张「常用仪表」表；路由外壳在页尾追加「自测 3 题」
> （`/meters → 基础`，A 类题库）与「相关主题」3 条（电子电路基础 / 天线分析仪 / 射频安全）。
> `/meters` 的 `PageSignature` 是 **`Index`**（`crates/core/src/interaction.rs`），注册表图标 `activity`，
> 分组 `GROUP_EQUIPMENT`；`core::search` 已收录 9 条（每行 1 条，text = 对象 · 用途）；
> **没有** `ProvenanceNote`、页内搜索、筛选、排序、收藏、详情、计算、存储或第二个题库。
> 逐项对照见 §1.1 与 §8。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-mtr-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/meters` 已由 7 行路由骨架板**原位替换**为页面级板 `pg_meters`（`key: 'equipment'`、
> 签名 `index`、数据契约 `OVR-/meters`）；`constants.js` 把它登记进 `PROMOTED_PAGE_BOARDS`，并在
> `PG_SIG_OVERRIDES` 里把板头签名从族的 `tools` 纠正为产品真实的 `index`。`S9.pages` 仍为 **198** 张；
> 验证时页面级 **186**、骨架 **0**（以运行时为准）；
> 板号 **121 / 198**。落板方式见 §8，验收见 §8.3。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「九行等权表格」改成一座**仪表台（INSTRUMENT BENCH）**：

1. **页头先给一台仪表台**。旧页第一屏只有标题、副标题和表格的第一行；新页页头右侧是一只 **380px 的仪表台**：
   三族九槽（A 电与场 2、B 功率与匹配 4、C 波形与频谱 3），每槽一只小字形与短名。读者在读到正文前
   就知道这页有 **9 台表、分 3 族**。
2. **01 把表格拆成九张表面卡**。旧页 9 行 × 3 字段塞在一张表里；新页每台仪表一张卡：
   编号 / 名称 / 类型 / **表面示意** / 「测量对象」chip / 原句「用途」。
   九张表面各画各的控件布局（表盘、屏幕、频谱、散热片），让「万用表」与「频谱分析仪」不再长得一样；
   表面只画形态，**不标量程与读数**。
3. **02 把「测量对象」翻成反查盘**。旧页「测量对象」是一行斜杠文本；新页按 ` / ` 拆成 **17 项**
   「量 → 表」，按三族分三列排：电压 → 万用表、驻波比 → 驻波表、驻波 → 天线分析仪……
   每一项都来自同一行的拆分，不合并同义词、不补量程；驻波比与驻波按原文分列。
4. **三族只按「测量对象」归**。A 电与场（万用表、场强仪）、B 功率与匹配（驻波表、功率计、天线分析仪、假负载）、
   C 波形与频谱（频率计、示波器、频谱分析仪）；组内顺序照 core 行序，不重排原文。
5. **页尾三格说清「有什么 / 没有什么」**。自测 3 题（题库驱动、可空）、相关主题 3 条（静态登记）、
   溯源（`MetersPage` 未挂 `ProvenanceNote`）。不复制题库题目，也不画假按钮。
6. **能力一条不多**。仍是 9 行 × 3 字段 = **27 段原文**（27 个唯一字符串）；不新增搜索、筛选、排序、收藏、已读、
   掌握度、详情抽屉、复制、分享、导出、打印或第二个题库；不接仪器、不读扫频文件、不显示测量读数。
   页面不读存档、不发请求、不写 URL；三族、17 项拆分、九张表面与短名都是呈现派生。
7. **读数误差不在本页**。`meters.rs` 另有 `SWR_PITFALLS` / `SOLT_STEPS` 与 6 个换算函数，供
   `/measurement-lab` 的交互演示；本页只在页头与数据契约里指明边界，不画曲线、不给读数、不做计算。

一句话：**从「一张 9 行表」变成「一台三族仪表台 + 九张表面 + 一张 17 项选表盘 + 三格页尾」——
原文仍是唯一事实，族、表面、短名与反查都只是呈现派生。**

> **实测口径**（详见 §1.2、§6 与 §8.3）：
> - 旧页现代风 1440×1000：文档 **1,841px**；常用仪表 **495px**、自测 3 题 **797px**、相关主题 **101px**；横向溢出 **0**。
> - 旧页现代风 390×844：文档 **2,005px**；常用仪表 **567px**、自测 3 题 **852px**、相关主题 **101px**；横向溢出 **0**。
> - 旧页默认像素风 1440×1000：文档 **1,647px**；常用仪表 **399px**、自测 3 题 **776px**、相关主题 **113px**；横向溢出 **0**。
> - 旧页默认像素风 390×844：文档 **1,807px**；常用仪表 **417px**、自测 3 题 **848px**、相关主题 **113px**；横向溢出 **0**。
> - 新设计板 `pg_meters` 1440：页面板 **1,114 × 4,732px**；产品正文段（页头至页尾）**2,384px**；
>   页头 **312px**；01 台面 **1,262px**；02 选表 **415px**；03 页尾 **251px**；
>   板专用五块 **577 / 263 / 763 / 382 / 244px**；横向溢出 **0**。
> - 1200：页面 **874 × 4,960px**；正文段 **2,461px**；七块 **333 / 105 / 1,252 / 415 / 300 / …**。
> - 1024：页面 **698 × 6,706px**；正文段 **3,962px**；七块 **619 / 105 / 2,214 / 649 / 319 / …**。
> - 900：页面 **586 × 6,998px**；正文段 **4,097px**；七块 **619 / 122 / 2,086 / 670 / 544 / …**。
> - 720：页面 **642 × 8,995px**；正文段 **6,156px**；七块 **668 / 174 / 3,854 / 860 / 544 / …**。
> - 640：页面 **562 × 9,298px**；正文段 **6,170px**；七块 **661 / 174 / 3,854 / 881 / 544 / …**。
> - 480：页面 **430 × 9,654px**；正文段 **6,291px**；七块 **727 / 180 / 3,825 / 901 / 602 / …**。
> - 390：页面 **340 × 9,778px**；正文段 **6,207px**；七块 **748 / 180 / 3,565 / 966 / 692 / …**。
> - 360：页面 **310 × 9,920px**；正文段 **6,247px**；七块 **820 / 180 / 3,510 / 989 / 692 / …**。
> - 手机预览 390 / 360 / 480：页面 **342 × 9,985 / 312 × 10,019 / 432 × 9,920px**；三档均 **0 横向溢出**。
> - 正文段相对旧现代风：桌面 **+29.5%**（2,384 vs 1,841）；移动端 **+209.6%**（6,207 vs 2,005）。
>   增长来自九张表面卡与 17 项反查盘；旧页只有一张表，这是本轮最明确的取舍（§9）。
> - 本次验证：`node --check` 通过（`pg_meters.js` / `core.js` / `constants.js`）；运行时
>   `S9.pages.length = 198`、页面级 **186**、骨架 **0**、板号 **121 / 198**、`/meters` 精确落板到
>   `pg_meters`（签名 `index`，板头无「· 骨架」）；core 的 **27 段原文 / 27 个唯一串**在数据层逐字命中；
>   浏览器 console **0 error / 0 pageerror**；暗色 1440 的 axe（WCAG 2.1 AA，`#board` 范围）**0 违规**
>   （2 类 incomplete：`aria-valid-attr-value` 1 节点、`color-contrast` 24 节点）；中文叶子 **0 个 < 12px**
>   （554 个中文叶子）；1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览
>   均 **0 页面横向溢出**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `KnowledgePage`：标题「测量仪表」、副标题「万用表 · 驻波表 · 功率计 · 天线分析仪」 | `shell.test-instruments`、`tools.multimeters-swr-meters-power` |
| 页面签名 | `PageSignature::Index`（`interaction.rs` 的 `/meters`） | 只影响页面级过渡，内容仍是静态速查 |
| 常用仪表 | 一张 `TableSection`：标题「常用仪表」，表头 仪表 / 测量对象 / 用途，9 行 | `METERS`（9 行 × 3 字段） |
| 表头文案 | 仪表 / 测量对象 / 用途 | `common.meters` / `common.what-to-measure` / `common.uses` |
| 页尾自测 | `TopicQuiz`：`/meters → 基础`，A 类题库抽 3 题；可「换一组」，作答即判分 | `topic_quiz::TOPIC_TOPS` + 本地题库；可为空 |
| 页尾相关 | `RelatedTopics`：电子电路基础 / 天线分析仪 / 射频安全 | `core::related::RELATED`（3 条） |
| 站内搜索 | 9 条：每行 1 条，text = 对象 · 用途 | `core::search::triples` |
| 多语言 | 27 段正文经 `kt_tracked()` 挂知识库词典；标题 / 副标题 / 区块标题走 `t()` | `data/knowledge-i18n/{en,es}/meters.json`（各 50 键，含 core 单测文案） |
| 加载 / 空 / 错误 | **没有**：9 行是编译期常量，恒非空（`meters_data_populated` 断言 ≥ 7 行） | 不请求、不读存档 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无状态 |
| 页尾溯源 | **没有**：`MetersPage` 不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站内搜索框 | **没有**：页面不画搜索框；搜索是外壳能力 | 页内不出筛选 / 搜索控件 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

**基线口径**：本页是「9 台仪表 × 测量对象 × 用途」的**静态速查**。它**没有**搜索、筛选、排序、收藏、已读、
掌握度、进度存档、详情页 / 抽屉、复制、分享、导出、打印或第二个题库；也没有页内锚点、量程表、精度表、
读数换算或仪器型号。`/measurement-lab`（读数误差与 SOLT 校准的交互演示）、`/antenna-analyzer`（天线分析仪这台表）、
`/antenna-tuning`（天线调试）、`/gear`（设备评测与选购）是相邻页；本页不引用它们的任何读数。

**9 行原文（逐字基线）**：

| # | 仪表 | 测量对象 | 用途 |
| --- | --- | --- | --- |
| 01 | 万用表 | 电压 / 电流 / 电阻 / 通断 | 最基础仪表，检修与调试必备，可测交直流电压、电阻、电流。 |
| 02 | 驻波表（SWR 表） | 驻波比 / 正向与反向功率 | 串接在电台与天线之间，检测天线系统匹配情况。 |
| 03 | 功率计 | 发射功率 | 测量发射机实际输出功率，常与驻波表合一。 |
| 04 | 天线分析仪 | 阻抗 / 驻波 / 谐振频率 | 扫频测量天线谐振点与阻抗，调天线利器。 |
| 05 | 场强仪 | 电场强度 | 测量某处信号场强，用于评估辐射与天线方向图。 |
| 06 | 频率计 | 频率 | 精确测量信号频率，校准发射机。 |
| 07 | 示波器 | 波形 / 幅度 / 周期 | 观察信号波形，分析放大、调制与失真。 |
| 08 | 假负载 | 吸收功率 | 替代天线的纯阻性负载，调机不发信号时使用，避免干扰。 |
| 09 | 频谱分析仪 | 频谱 | 观察信号的频谱分布，分析杂散与谐波。 |

### 1.2 现状实测

旧页（现代风 `ui:uiStyle = modern`；默认像素风同构）在 1440×1000 / 390×844 的实测：

| 项 | 现代风 1440 | 现代风 390 | 像素风 1440 | 像素风 390 |
| --- | --- | --- | --- | --- |
| 文档总高 | **1,841px** | **2,005px** | **1,647px** | **1,807px** |
| 常用仪表 | **495px** | **567px** | **399px** | **417px** |
| 自测 3 题 | **797px** | **852px** | **776px** | **848px** |
| 相关主题 | **101px** | **101px** | **113px** | **113px** |
| 横向溢出 | **0** | **0** | **0** | **0** |

> 自测块的高度随抽中的 3 道题变化，上表是单次实测；表体在 390 下用 `min-w-[640px]` 在 `ScrollRegion`
> 内横向滚动，页面本身不溢出。

### 1.3 诊断

1. **九行同权，仪表没有形象**。万用表、假负载与频谱分析仪都只是一行文字；读者无法从版式上区分
   「手持表」「台面表」「屏幕仪器」与「负载」。
2. **「测量对象」不可反查**。这张表只支持「从仪表找量」，不支持读者真正的起点「我要量 X，用哪台表？」；
   17 项测量对象被压成 9 行斜杠文本。
3. **页尾比正文更重**。旧页常用仪表 495px，自测块 797px；读者第一屏之后立刻遇到一大块题目，
   而 9 台仪表本身没有获得任何视觉结构。
4. **首屏没有回答「这页有什么」**。标题与副标题只列了 4 台仪表，实际有 9 台；没有总数、没有分组、没有读法。

---

## 2. 设计概念：仪表台 / INSTRUMENT BENCH

**概念**：把 9 台仪表摆到一张台面上，按「测什么」分三族；每台表给一张**表面**，再配一张反查盘。

1. **台面（BENCH）**：页头右上的 380px 仪表台与 01 台面共用同一套三族九槽排布；
   读者可以在页头先认族，再在正文里逐台读。
2. **族（BAY）**：三族不是 core 字段，而是按「测量对象」列归的呈现派生：
   - **A 电与场**（2）：万用表、场强仪 —— 电压 / 电流 / 电阻 / 通断 / 电场强度；
   - **B 功率与匹配**（4）：驻波表、功率计、天线分析仪、假负载 —— 驻波比 / 正反向功率 / 发射功率 / 阻抗 / 驻波 / 谐振频率 / 吸收功率；
   - **C 波形与频谱**（3）：频率计、示波器、频谱分析仪 —— 频率 / 波形 / 幅度 / 周期 / 频谱。
3. **表面（FACE）**：九张 SVG 只画控件布局与形态（屏幕短划、表盘刻度、条形轮廓、频谱条、散热片），
   **不标量程、读数、频率、型号或端口功率**；每张带 `role="img"` 与「只画控件布局」的 aria-label。
4. **反查（SELECTOR）**：17 项 = 9 行「测量对象」按 ` / ` 拆分；每一项指向同一行的仪表，
   不合并同义词、不新增可测范围。驻波比（驻波表）与驻波（天线分析仪）按原文分列。
5. **短名（SHORT）**：仪表台槽位只去掉原文括注（驻波表（SWR 表）→ 驻波表）；卡名保留完整括注。

**边界**：族、短名、表面、反查盘都是**版式层**；原文的 9 行 × 3 字段一字不改。
本页不引入 `SWR_PITFALLS` / `SOLT_STEPS` / 6 个换算函数，也不画掩盖曲线或方向性下限尺——
那些属于 `/measurement-lab`。

---

## 3. 信息架构与版式

### 3.1 桌面骨架（≥ 1025px）

```
页头（左文 + 右 380px 仪表台）
  ├─ 身份：EQUIPMENT / TEST INSTRUMENTS · 测量仪表 · TEST INSTRUMENTS
  ├─ 计数：9 台 · 17 项测量对象 · 3 族 · 27 段原文
  ├─ 副标题 / 导读 / 三步读法（A 认族 · B 找表 · C 反查）
  ├─ 标签：STATIC · 编译期 / SIG · INDEX / NO INPUT · 只读
  ├─ SCOPE：本页只做仪表速查；读数误差 → /measurement-lab，天线调试 → /antenna-tuning，仪器选购 → /gear
  └─ 仪表台：A 2 槽 · B 4 槽 · C 3 槽（短名 + 字形）
4 项读数（9 台 / 17 项 / 3 族 / 27 段）
01 台面（三族各一段：左标签 + 2 / 4 / 3 张卡）
02 选表盘（三列 5 / 7 / 5 行）
03 页尾（自测 3 题 / 相关 3 条 / 溯源未挂载）
状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考
```

### 3.2 模块顺序与旧页对应

| 新页 | 内容 | 旧页对应 |
| --- | --- | --- |
| 页头 | 身份 + 仪表台 + 读法 + 边界 | 页头标题 / 副标题 |
| 4 项读数 | 9 台 / 17 项 / 3 族 / 27 段 | 无（设计板派生） |
| 01 台面 | 3 族 × 9 张表面卡 | 「常用仪表」9 行表 |
| 02 选表盘 | 17 项「量 → 表」 | 「测量对象」列 |
| 03 页尾 | 自测 / 相关 / 溯源 | 路由外壳追加的两块 |
| 元面板 | 状态 / 版式 / 契约 / 改版 / 族级 | 无（设计板口径） |

### 3.3 状态与空态

页面主体（9 行）是编译期常量，恒非空；没有加载 / 错误态。唯一的可见性分支来自外壳：

- **自测**：题库无候选时整块不出现；候选不足 3 道时按实际条数显示。
- **相关主题**：3 条静态登记，恒显示；不在本页做空态。
- **溯源**：`MetersPage` 未挂 `ProvenanceNote`，设计板明确标「未挂载」。
- **窄屏**：单列重排，表面按容器缩放，不横向溢出。

---

## 4. 各功能模块的呈现

### 4.1 页头

- **左文**：kicker `EQUIPMENT / TEST INSTRUMENTS`；标题「测量仪表」+ 英文小标 `TEST INSTRUMENTS`；
  计数 `9 台 · 17 项测量对象 · 3 族 · 27 段原文`；副标题逐字保留
  「万用表 · 驻波表 · 功率计 · 天线分析仪」。
- **导读**：说明「三族台面 → 后半反查」的读法，并明确「不接仪器、不显示读数」。
- **读法**：`READ PATH` + `A 认族` / `B 找表` / `C 反查`，与正文顺序一致。
- **标签**：`STATIC · 编译期` / `SIG · INDEX` / `NO INPUT · 只读`。
- **SCOPE**：本页只做仪表速查；读数误差与 SOLT 校准 → `/measurement-lab`；天线调试 → `/antenna-tuning`；
  仪器选购 → `/gear`。
- **仪表台**：380px 面板，三族三行（A/B/C），每行一只族签（字母 + 族名 + 台数）与 2 / 4 / 3 个槽位；
  槽位只有字形 + 短名，底部注「只画三族九台的排布；不标型号、量程或读数」。

### 4.2 4 项读数

| 格 | 值 | 标签 | 说明 |
| --- | --- | --- | --- |
| 1 | 9 台 | 仪表 | 三族 · 电与场 / 功率与匹配 / 波形与频谱 |
| 2 | 17 项 | 测量对象 | 9 行「测量对象」按 / 拆分 |
| 3 | 3 族 | 台面分区 | 2 + 4 + 3 台 |
| 4 | 27 段 | 原文 | 9 行 × 3 字段 |

四项都是派生读数：9 / 3 来自集合长度，17 来自拆分，27 来自 9 × 3。

### 4.3 01 台面（三族九卡）

**族段**：每族一段，桌面为「172px 左标签 + 卡片网格」；左标签含字母、族名、英文、台数与 `测量对象` 摘要；
卡片网格按 2 / 4 / 3 列排，组内顺序照 core 行序（01、05 / 02、03、04、08 / 06、07、09）。

**卡片结构**：

```
编号 01                                DMM
万用表
┌──────────────────────────┐
│  表面示意（只画控件布局）      │
└──────────────────────────┘
测量对象   [电压] [电流] [电阻] [通断]
用途       最基础仪表，检修与调试必备，…
```

- 卡名保留原文括注（驻波表（SWR 表））；编号照 core 行序。
- 「测量对象」按 ` / ` 拆成 chip，chip 只取原文词，不补单位或量程。
- 「用途」逐字照录原句，行内不截断。
- 表面只画控件布局；每张 SVG 带 `role="img"` 与「只画控件布局，不标量程与读数」的 aria-label。

**九张表面**：

| 仪表 | 表面画什么 | 不画什么 |
| --- | --- | --- |
| 万用表 | 显示屏短划、旋钮与刻度、三个插孔 | 量程、读数、型号 |
| 驻波表 | 圆表盘 + 双针 + 两个旋钮 + 插孔 | 驻波读数、功率值 |
| 功率计 | 数字屏短划 + 条形刻度 + 旋钮 | 功率读数、量程 |
| 天线分析仪 | 扫频屏 + 最低点标记 + 旋钮 | 频率、阻抗、驻波值 |
| 场强仪 | 拉杆天线 + 五格电平条 + 旋钮 | 场强值、单位 |
| 频率计 | 数字屏短划 + Hz + 旋钮 / 按钮 | 频率读数、闸门时间 |
| 示波器 | 网格 + 正弦 + 三个旋钮 | 幅度、周期、频率 |
| 假负载 | 散热片 + 同轴接头 + 热纹 | 功率、阻抗、型号 |
| 频谱分析仪 | 网格 + 频谱条 + 标记线 + 三个旋钮 | 频率、幅度、杂散值 |

**图例**：A / B / C 三色圆点 + 「表面 = 控件布局（示意）」灰色方块；
段末注说明 9 行 × 3 字段逐字照录、编号照 core 行序、短名只去括注、表面不标读数。

### 4.4 02 选表盘（17 项「量 → 表」）

- 取 9 行「测量对象」按 ` / ` 拆分，按三族分三列：A 5 项、B 7 项、C 5 项，共 17 项。
- 每行：**量** → **仪表短名**；箭头与仪表名用当族/当表色。
- 驻波比（驻波表）与驻波（天线分析仪）按原文分列，不合并。
- 段末注：17 项 = 9 行拆分；仪表名取自同一行的「仪表」列；不新增可测范围、量程、精度或推荐。

**17 项对照**：

| 族 | 量 | 仪表 |
| --- | --- | --- |
| A | 电压 / 电流 / 电阻 / 通断 | 万用表 |
| A | 电场强度 | 场强仪 |
| B | 驻波比 / 正向与反向功率 | 驻波表 |
| B | 发射功率 | 功率计 |
| B | 阻抗 / 驻波 / 谐振频率 | 天线分析仪 |
| B | 吸收功率 | 假负载 |
| C | 频率 | 频率计 |
| C | 波形 / 幅度 / 周期 | 示波器 |
| C | 频谱 | 频谱分析仪 |

> 表中「/」分隔的项在页面上各自成行；表内合并展示只为文档紧凑。

### 4.5 03 页尾

| 格 | 读数 | 口径 | 行为 |
| --- | --- | --- | --- |
| 01 自测 | 3 题 | `/meters → 基础`，A 类题库；单选 / 多选，作答即判分，显示已答 / 答对，可「换一组」 | 候选不足 3 道按实际条数；题库无候选时整块不出现 |
| 02 相关主题 | 3 条 | `core::related::RELATED`：电子电路基础 / 天线分析仪 / 射频安全 | 跳转后离开本页；不复制目标页内容 |
| 03 溯源 | — 无 | `MetersPage` 未挂 `ProvenanceNote` | 不画「依据 / 核对日期」 |

> 页尾块由 `main_content.rs` 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。

### 4.6 状态、版式、契约、改版与族级

- **状态与空态**：13 条（9 台 / 17 项 / 27 段 / 九张表面 / 三族 / 选表顺序 / 自测 / 相关 / 溯源 / 搜索 /
  译文 / 窄屏 / 加载错误），逐条标「单测钉住 / 原文照录 / 呈现派生 / 本地题库 / 缺席 / 外壳能力 / 必须保持」。
- **版式状态**：桌面 / 平板 / 窄屏 / 手机预览四张卡，写清各档的列数与页尾位置。
- **数据契约**：17 行（元数据、9 行 × 3 字段、区块标题、计数、三族、17 项、短名、九张表面、自测、相关、
  搜索、多语言、空态、写入、工具边界、未渲染常量），并给出 `OVR-/meters`、`METERS`、`meters.json`、
  `TOPIC_TOPS`、`RELATED`、`core::search` 的来源。
- **改版对照**：10 条（第一屏 / 结构 / 仪表 / 分组 / 对象 / 页尾 / 手机 / 视觉 / 能力 / 边界）。
- **族级参考**：共享骨架、组件规范、差异清单、相邻页面、覆盖路由。

---

## 5. 视觉样式

### 5.1 取值

| 项 | 取值 |
| --- | --- |
| 页面底 / 面板 | `--surface` / `--surface-2`（S9 暗色）；面板 1px `--line`、圆角 `--r2` |
| 文字 | 标题 `--fg`；说明 `--muted`；微标签 `--font-mono` |
| 三族 / 表色 | A 电与场 `--blue`；B 功率与匹配 `--gold`；C 波形与频谱 `--green`；强调橙 `--accent`；紫 `--violet` |
| 表面 | 设备体 `--surface` + `--line-control`；屏幕 `--screen-bg` + `--screen-grid`；指针 / 短划 / 曲线用表色 |
| 字号 | 页题 30px；卡名 16px；正文 12.5px；中文最小 12px；英文微标签 8–10.5px（仅英文） |
| 间距 | 页面纵向 gap 14px；面板内 12–16px；卡片 gap 7–10px |
| 动效 | 只继承 S9 的进场 `--i` 阶梯；页面内没有无限循环动画、没有自动播放 |

### 5.2 表面语言

- **表盘**：驻波表用圆表盘 + 两条不同色的针 + 刻度；万用表用旋钮 + 刻度 + 插孔。
- **屏幕**：功率计 / 频率计用短划代替数字；示波器 / 天线分析仪 / 频谱分析仪用网格 + 曲线 / 条。
- **形态**：假负载用散热片 + 同轴接头；场强仪用拉杆天线 + 电平条。
- **统一口径**：所有表面都带 `aria-label`「只画控件布局，不标量程与读数」；段末与页脚重复这条边界。

### 5.3 可访问性

- 每个表面 `role="img"` + 中文 `aria-label`；装饰性 SVG 段落 `aria-hidden`。
- 仪表台的槽位是文本（短名），不是纯图；族签有字母 + 族名 + 台数。
- 「测量对象 / 用途」是可见标签；chip 不是交互控件，不挂 tabindex。
- 中文叶子最小 12px；正文行高 ≥ 1.5；对比度按 S9 token（axe 0 违规，见 §8.3）。
- 页面无输入、无按钮、无焦点陷阱；读法 / 图例 / 槽位都只做语义分组。

---

## 6. 响应式与实测

### 6.1 断点

| 断点 | 页头 | 读数 | 01 台面 | 02 选表 | 03 页尾 |
| --- | --- | --- | --- | --- | --- |
| ≥ 1025 | 左文 + 380px 仪表台 | 4 格 | 左标签 + 2 / 4 / 3 列 | 3 列 | 3 格 |
| 721–1024 | 纵排，仪表台 ≤ 460px | 4 格 | 族头在上，卡片 2 列 | 2 列 | 3 格（≤ 900 单列） |
| 641–720 | 纵排 | 2×2 | 卡片 1 列，表面 ≤ 320px | 1 列 | 单列 |
| ≤ 640 | 纵排 | 2×2 | 卡片 1 列 | 1 列 | 单列 |
| ≤ 480 | 标题 22px；面板头折行 | 2×2 | 卡片 1 列 | 1 列 | 单列 |
| 手机预览 360 / 390 / 480 | `#board[data-view='mobile']` 规则按容器重排 | 2×2 | 1 列 | 1 列 | 1 列 |

### 6.2 实测

| 视口 | 页面板 | 页头 | 读数 | 01 台面 | 02 选表 | 03 页尾 | 横向溢出 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440 | **1,114 × 4,732** | 312 | 88 | 1,262 | 415 | 251 | **0** |
| 1200 | **874 × 4,960** | 333 | 105 | 1,252 | 415 | 300 | **0** |
| 1024 | **698 × 6,706** | 619 | 105 | 2,214 | 649 | 319 | **0** |
| 900 | **586 × 6,998** | 619 | 122 | 2,086 | 670 | 544 | **0** |
| 720 | **642 × 8,995** | 668 | 174 | 3,854 | 860 | 544 | **0** |
| 640 | **562 × 9,298** | 661 | 174 | 3,854 | 881 | 544 | **0** |
| 480 | **430 × 9,654** | 727 | 180 | 3,825 | 901 | 602 | **0** |
| 390 | **340 × 9,778** | 748 | 180 | 3,565 | 966 | 692 | **0** |
| 360 | **310 × 9,920** | 820 | 180 | 3,510 | 989 | 692 | **0** |
| 手机预览 390 | **342 × 9,985** | — | — | — | — | — | **0** |
| 手机预览 360 | **312 × 10,019** | — | — | — | — | — | **0** |
| 手机预览 480 | **432 × 9,920** | — | — | — | — | — | **0** |

> 1024 的跳高来自页头纵排与 01 台面转两列；720 再跳到卡片单列。390 / 360 的正文段约 6.2k，
> 主要是九张表面卡；这是「每台仪表一张表面」的必然代价，见 §9。

---

## 7. 与旧页面的差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 表格第一行 | 页头 + **仪表台九槽** + 4 项读数 + 三步读法 |
| 结构 | 单张 9 行长表 | **01 台面 → 02 选表盘 → 03 页尾**；按「认族 → 找表 → 反查」重排 |
| 仪表 | 9 行等权，没有形象 | **9 张表面卡**：编号 / 名称 / 类型 / 表面 / 对象 chip / 原句 |
| 分组 | 无分组，9 行同权 | **A 电与场 2 · B 功率与匹配 4 · C 波形与频谱 3**；组内照 core 行序 |
| 对象 | 「测量对象」是一行斜杠文本 | **17 项 chip + 选表盘**：量 → 表，逐项回指同一行 |
| 页尾 | 自测 + 相关主题 | 位置与行为不变，补「溯源未挂载」说明 |
| 手机 | 表格 `min-w-[640px]` 在块内横向滚 | 单列卡片；表面按容器缩放，**无横向滚动** |
| 视觉 | 通用知识页表格 | 仪表语言：表盘、屏幕、频谱、散热片；全部带「示意」口径 |
| 能力 | 9 × 3 = 27 段 | **一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储 |
| 边界 | core 另有读数误差模型与 SOLT | 仍不引入；只在页头指向 `/measurement-lab` |

**不变**：页面标题、副标题、9 行 × 3 字段的原文、27 段译文、页尾自测 3 题与相关 3 条、签名 `Index`、
不写 URL / 不读存档 / 不发请求、产品页与两套皮肤都不动。

---

## 8. 数据契约与落板

### 8.1 数据契约

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 页面元数据 | 路径 `/meters` / 标题 测量仪表 / 副标题 / 图标 `activity` / 签名 `index` | `registry.rs` · `shell.json` · `knowledge.json` · `interaction.rs` | 已登记 |
| 常用仪表 | 9 行 × 3 字段逐字 | `ham_web_core::meters::METERS` | 静态数据 |
| 区块标题 | 常用仪表；表头 仪表 / 测量对象 / 用途 | `common.common-meters` / `common.meters` / `common.what-to-measure` / `common.uses` | 界面词典 |
| 页面头计数 | 9 台 · 17 项 · 3 族 · 27 段 | 设计板派生（集合长度 / 拆分 / 字段数） | 派生 |
| 三族分组 | A 2 / B 4 / C 3 | 按「测量对象」列归族；组内照 core 行序 | 呈现派生 |
| 测量对象拆分 | 17 项，按 ` / ` 拆分 | `METERS` 第 2 列 | 原文拆分 |
| 仪表台短名 | 只去掉「驻波表（SWR 表）」的括注 | `METERS` 第 1 列 | 呈现派生 |
| 九张表面 | 万用表 / 驻波表 / 功率计 / 天线分析仪 / 场强仪 / 频率计 / 示波器 / 假负载 / 频谱分析仪 | 本页按仪表形态画控件布局，不标读数 | 示意样本 |
| 页尾自测 | `/meters → 基础`，A 类题库 3 题 | `topic_quiz::TOPIC_TOPS` + `TopicQuiz` | 本地题库 · 可空 |
| 相关主题 | 3 条：电子电路基础 / 天线分析仪 / 射频安全 | `core::related::RELATED` | 静态数据 |
| 站内搜索 | 9 条：每行 1 条（对象 · 用途） | `core::search::triples` | 外壳能力 |
| 多语言 | 27 段经 `kt_tracked` 挂 `meters.json`（en / es 各 50 键，含单测文案） | `data/knowledge-i18n/{en,es}/meters.json` | 译文层 |
| 空态策略 | 常量恒非空（`meters_data_populated` 断言 ≥ 7 行）；题库无候选时自测整块不出现 | `crates/core` 常量 + 单测 | 必须保持 |
| 写入边界 | 不写 URL / 不落盘 / 不发请求 | 页面只读 | 只读 |
| 工具边界 | 读数误差与 SOLT → `/measurement-lab`；天线调试 → `/antenna-tuning`；仪器选购 → `/gear` | 本页不引用工具读数 | 边界 |
| 未渲染常量 | `SWR_PITFALLS`（5 条）· `SOLT_STEPS`（4 条）· 6 个换算函数 | 供 `/measurement-lab`；本板不引入 | 边界 |

> 27 段 = 9 × 3；27 个唯一字符串。仪表台、三族分组、17 项拆分、九张表面与选表顺序都是版式层，
> 不改写任何原文。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标
> （INSTRUMENT BENCH / SELECTOR）是设计标注，不是产品译文。

### 8.2 落板文件

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_meters.js` | 7 行路由骨架板 → 页面级板（数据、字形、九张表面、仪表台、九卡、17 行选表、页尾、元面板） |
| `docs/design/modern/s9/style/page-specific.css` | 新增 `.s9-mtr-*` 段（tone、页头、仪表台、读数、台面、九张表面、选表、页尾、响应式、手机预览） |
| `docs/design/modern/s9/src/core.js` | 新增 `ROUTE_DATA_OVERRIDES['/meters']`（`OVR-/meters`） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_meters`；`PG_SIG_OVERRIDES` 加 `'/meters': 'index'`；更新页面级 / 骨架计数注释 |
| `docs/design/modern/s9-console-page-coverage.md` | §6 的 `/meters` 行改为页面级（签名 `index`、`OVR-/meters`）；§4.1 加 `/meters` 例外行；同步总计数 |
| `docs/README.md` / `docs/README.en.md` | 设计文档索引加本方案；同步 186 页面级 + 0 骨架的摘要计数 |
| `docs/design/modern/s9-meters-page-redesign.md` | 本文 |

产品代码 `crates/app/src/pages/meters.rs`、`crates/app/src/components/common/*`、`style/`、`kit_modern/` 均**未改**。

### 8.3 验收

| 项 | 结果 |
| --- | --- |
| 语法 | `node --check src/pages/pg_meters.js` / `src/core.js` / `src/constants.js` 通过 |
| 板注册 | `S9.pages.length = 198`；页面级 **186**、骨架 **0**；`pg_meters` 板号 **121 / 198**；`level = 'page'`、`sig = 'index'` |
| 精确落板 | `/meters` → `pg_meters`，板头无「· 骨架」；`routeBoard('/meters')` 命中 |
| 原文 | 27 / 27 段在 `#board` 文本中逐字命中；27 个唯一字符串；0 缺失 |
| 契约 | `routeDataContract('/meters','equipment')` 返回 `OVR-/meters` 的 9 台 / 17 项 / 3 族 / 页尾登记 |
| 控制台 | HTTP（repo root 静态服务）下 **0 error / 0 pageerror / 0 404** |
| axe | 暗色 1440、`#board` 范围、WCAG 2.1 AA：**0 违规**；2 类 incomplete（`aria-valid-attr-value` 1 节点、`color-contrast` 24 节点） |
| 中文叶子 | **0 个 < 12px**（554 个中文叶子） |
| 横向溢出 | 1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览均 **0** |
| 产品页 | 未改；像素风与现代风的实际页面均未受影响 |

> 验证环境：`python3 -m http.server` 指向仓库根（`/docs/design/modern/s9-console-design.html#/pg_meters`），
> 避免 `file://` 下字体与样式被 CORS 拦截；axe 只扫 `#board`，不把设计板外壳的浮层算进页面。

---

## 9. 已知取舍与不做

1. **正文变长**：桌面 2,384px、移动端 6,207px，比旧页的 1,841 / 2,005px 长。这是把 9 行表拆成
   9 张表面卡 + 17 行反查的代价；换来的是「每台表有形象、每个量可反查」。
2. **表面不是仪器照片**：九张 SVG 只画控件布局，不标量程与读数；它们不能替代真实仪器面板、
   型号照片或说明书。
3. **三族不是 core 字段**：A / B / C 是按「测量对象」归的呈现分组；如果 core 未来新增仪表，
   族归属需要重新判断，不能当成产品数据。
4. **17 项不是「可测范围」**：它只是原文「测量对象」的拆分；不表示两台表不能测同一个量，
   也不表示量程 / 精度 / 推荐。
5. **不做交互**：没有仪表详情、筛选、搜索、收藏、对比、复制、分享、导出或第二题库；
   页尾自测与相关主题仍是外壳行为。
6. **不做读数误差**：`meters.rs` 的 `SWR_PITFALLS` / `SOLT_STEPS` / 6 个换算函数只服务
   `/measurement-lab`；本页不画曲线、不给读数、不做计算。
7. **不接仪器**：不读扫频文件、不连 VNA / 天线分析仪、不显示实时读数。
8. **不改产品页**：本方案只落设计板；产品如何按 token 重写、像素风是否同步，由后续产品决策。

---

## 10. 后续

- 若产品决定落地：按 `s9-console-kit-mapping.md` 把 `F.panel` / `F.tag` / `F.table` 映射到
  `crate::ui` 与现代风 / 像素风组件；九张表面需要产品侧的 SVG 资产与 alt 文案。
- 若 core 新增仪表：同步 `METERS`、`related`、`topic_quiz` 与本文的三族 / 17 项口径。
- 若 `/measurement-lab` 的交互扩展：保持边界提示，不在 `/meters` 复制读数或曲线。

---

<a id="landing"></a>

## 11. 产品落地记录（2026-12-28）

现代风 `/meters` 已按本方案落成 S9「仪表台」（INSTRUMENT BENCH）：页头（380px 三族九槽仪表台 + 三步读法索引 + 范围说明）→ 4 项读数 → 01 台面（说明 + 四项图例 + A 电与场 2 / B 功率与匹配 4 / C 波形与频谱 3 三族段，九张表面示意卡）→ 02 选表盘（三列 5 / 7 / 5 共 17 项「量 → 表」）。像素风保留旧版「页头 + 常用仪表 9 行三列表」（`pixel.rs`）。维度与设计板一致：无搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 复制 / 导出 / 计算 / 存储 / 请求；页内没有按钮；页尾「自测 3 题」与「相关主题 3 条」仍由路由外壳追加、不画进页面；设计板专用的状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考面板、页头签名徽标与 03 页尾说明不进页面。

- **文件与划分**：`crates/app/src/pages/meters.rs` 拆为文件夹模块 `crates/app/src/pages/meters/`：`mod.rs` 按皮肤派发（`set_title("shell.test-instruments")`；现代风派发前调一次 `data::use_knowledge_i18n()`）；`pixel.rs`（`PixelMetersPage`，旧版 `KnowledgePage` + `TableSection` 9 行三列表不变）。现代风拆为 `crates/app/src/pages/meters/modern/` 的 15 个文件（12 个一文件一组件 + `mod.rs` / `labels.rs` / `tests.rs`）：`page.rs`（`ModernMetersPage`：页头、读数与 01 同步挂载；02 包 `Deferred` 占位 21rem）、`head.rs`（`ModernInstrumentHead` + 导语 + `ModernReadPath::Steps` + `SCOPE` 范围说明）、`rack.rs` / `rack_bay.rs` / `rack_slot.rs`（380px 仪表台：三族三行、槽位小字形 + 短名）、`readouts.rs`（`ModernReadoutBand` `Measured` + 色序蓝 / 金 / 绿 / 紫）、`bench_panel.rs` / `bay.rs` / `unit_card.rs` / `face.rs`（01 台面：说明、四项图例、三族段与九张表面卡；九张表面示意 SVG）、`selector_panel.rs` / `selector_column.rs`（02 选表盘：说明与三列 17 行）、`labels.rs`（core 元数据 → 词条键映射与派生文案）。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentCounts::Groups` 4 组）、`ModernReadPath`（`Steps`）、`ModernReadoutBand`（`Measured` + `tones` + `list_label`）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`，两块面板都走默认 14px 正文内距）、`Deferred`、`TextValue`、`i18n::{t, tf, tp}`、`data::kt_tracked`、`util::set_title`、`kit::is_modern_at_mount()`、`ham_web_core::text::format_ordinal`。未新增跨页通用组件。
- **数据口径与 core 派生**（`crates/core/src/meters.rs`，均有单测）：`METERS`（9 行 × 3 字段）仍是唯一事实（27 段原文不变）；新增 `METER_FAMILIES`（三族 key / 字母 / 色相 / 族名 / 英文小标）、`METER_META`（9 台的形态键 / 族 / 色相 / 卡片英文微标 / 表面小标）、`meter_family_index` / `meter_family_indices` / `meter_family_count`、`meter_short_name`（去掉括注：`驻波表（SWR 表）` → `驻波表`）、`meter_targets`（按 ` / ` 拆分）、`MeterQuantity` / `meter_quantities`（17 项：按三族排、族内照 core 行序）、`meter_family_quantities`、`meter_segment_count`（27）。单测覆盖：元数据与源表同序、2 / 4 / 3 分组与下标 `[0, 4] / [1, 2, 3, 7] / [5, 6, 8]`、9 种形态键互不重复、17 项互不重复且顺序 `[0,0,0,0,4] / [1,1,2,3,3,3,7] / [5,6,6,6,8]`、驻波比与驻波分列、短名只截断唯一带括注的一行。页头读数、族头提示、仪表台槽位与选表盘全部由这些派生 + `METERS` 原文得到，不改写原文。
- **i18n**：新增 29 条三语 `knowledge.mtr-*` 词条（`i18n-pack` 重跑，zh / en / es 各 9,960 条）；复用既有词条（`shell.test-instruments`、`tools.multimeters-swr-meters-power`、`common.{common-meters,what-to-measure,uses}`、`knowledge.{anz-scope-label,pol-readpath-label,fl-readpath-aria,fl-readout-aria,an-family-count,wspr-segment-count,el-origin-label,vna-duts-meta}`、`learning.exam-schedule-count-checks`）。仪表名与「测量对象 / 用途」原文仍走 `kt_tracked`（`data/knowledge-i18n/{en,es}/meters.json` 不变）；拆分后的量词按译文 ` / ` 定位（译文分隔异常时回退中文原词），短名对译文截断括注；英文微标（`DMM` / `SWR METER` / `SWR` 等）是固定仪器微标签，不随语言翻译。`knowledge.mtr-bench-meta` 在 en / es 配了 `one` / `other` 复数变体；`{} 行 × 3 字段` 复用 `knowledge.vna-duts-meta`；台数计数写作 `{} 台仪表`（避免与测量实验室 `{} 台` 的 `demos` 中文释义重复）；读数带第 1 格标签用 `common.common-meters`（`常用仪表`），不与量词「台仪表」重复（复核 R10）。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/99-meters.css`（80 个 `md-mtr-*` 类，`md-mtr-page` 35 处声明），在 `kit.css` 注册；`09-page-head.css` 19 处 / `12-instrument.css` 6 处名单加入 `.md-mtr-page`，`09-page-head.css` 标题后缀与计数名单加入 `.md-mtr-title-en` / `.md-mtr-count`；`instrument_head.rs` 仪器页清单 56 → 57；同步 `docs/ui/modern-classes.md`（6,147 → 6,227 个类，265 → 266 组）。断点归一化为 `(width >= 1024px)` / `(width < 1024px)` / `(width < 720px)` / `(width < 640px)` / `(width < 480px)`；标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 22）。色相只走 token（`--mtr-tone` / `--mtr-ink`，文字取 `-ink` 档）。九张表面示意按 `viewBox`（160×96）比例锁盒（`max-width: 300px`、`<720` 320px，`height: auto` 居中），不拉伸、不做几何重绘；`md-mtr-glyph` 是 22×18 装饰字形。图例在设计与产品同步改为等宽网格铺满内容宽（`>=1024` 4 列、`<1024` 2 列、`<640` 单列；手机预览单列），`press.mjs build` 重生成 `s9-pages/meters.css`。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · INDEX` / `NO INPUT · 只读` 签名徽标；01 / 02 面板的来源 / 派生 / 逐字照录脚注与「原文照录 / 按 / 拆分」meta 尾巴；设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考）与 03 页尾 3 格缺席说明整块不进产品页；导语改写为「只做速查…」；范围说明合并为「本页只做仪表速查…」并指向 `/measurement-lab`、`/antenna-tuning`、`/gear`；面板 meta 只留可读计数与参数（`9 台 · 3 族 · 2 / 4 / 3`、`17 项 · 量 → 表`）；01 / 02 intro 改写为读者语言；保留读图提示（只画三族九台的排布；不标型号、量程或读数 / 表面 = 控件布局（示意） / 表面示意：只画控件布局，不标量程与读数 / 驻波比（驻波表）与驻波（天线分析仪）分列）。
- **产品映射与取舍**：
  - **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 等宽后缀 / 4 组派生计数 / 副标题；导语、三步读法与范围说明放 `children` 的 `.md-mtr-head-main`；右栏 380px 为仪表台（`<1024` 落到读法与范围说明之后铺满整宽，栏距 24px；`<720` 14px）。仪表台族签在 `<720` 改横排（与设计板一致），`<1024` 起槽位仍按行排（不提前折成单列）。
  - **01 台面**：三族段在 `>=1024` 为「172px 左标签 + 卡片网格（2 / 4 / 3 列）」，`<1024` 族头改两列网格、族段单列且卡片 2 列，`<720` 卡片单列；卡名用 `<h3>`（页头 `h1` → 面板 `h2` → 卡 `h3` 的标题层级，视觉同设计 16px）；测量对象 chip 允许长译文折行（es 的「potencia directa y reflejada」在 1024 的 4 列网格里不撑出卡片）；九张表面 `role="img"` + 本地化 `aria-label`，图内 `Hz` 与左上角仪器微标是固定标记。
  - **02 选表盘**：`<1024` 2 列、`<720` 单列；行色相取同一行仪表的色相（与设计板一致），列头色相取族色相；驻波比（驻波表）与驻波（天线分析仪）分列。
  - **占位实测**：02 选表盘 `21rem`（336 ≤ 三语 13 档最低 349.6px）；记录见 [performance.md](../../engineering/performance.md) §2。`meters_modern.spec.ts` 用 `MutationObserver` 守卫首帧挂载页头 / 读数 / 01、02 晚于首帧与首帧占位 `[336]`。
  - **页尾边界**：`/meters` 在 `topic_quiz::TOPIC_TOPS`（基础）与 `core::related::RELATED`（电子电路基础 / 天线分析仪 / 射频安全）有登记，路由外壳照常追加自测 3 题与相关主题 3 条；页面本身不画。无页面级循环动画。
  - **验证结果（2026-12-28）**：见 §11.1。

### 11.1 落地验证（2026-12-28）

- **静态守卫**：`cargo make fmt-check` 零差异；`cargo make check-ui`（规则与封闭清单；现代风圆角只走 `--md-r-*`）；`cargo make check-structure`（kit 分片与 `@import` 一一对应、6,227 个 `md-*` 类与类名索引一致、断点白名单、文档内链通过）；`cargo make i18n-pack`（en / es 各 9,960 条）；`cargo make i18n-check`（三语各 9,960 条、覆盖率 100%、中文释义唯一、无死条目）；`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）；`cargo make e2e-check`（499 条 journey 全部唯一命中）。
- **clippy 与单测**：`cargo clippy -p ham-web-core --all-targets -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-core --lib meters::` **12/12**、`cargo test -p ham-web-app meters` **5/5**。
- **行为验证（开发服 3000）**：把 `data/knowledge-i18n/{en,es}/*.json` 合并进 `target/dev-dist/data/knowledge-i18n/{en,es}.json` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/meters_modern.spec.ts --workers=1`。首轮 13 项中 6 项失败（4 项为 dev 产物重建后词典被清空，按 `docs/engineering/testing.md` ① 属环境问题；另为 DOM 族序断言、表面限宽阈值、es 长 chip 溢出与占位高度），逐项修复后最终全量 **13/13**（结构 / 九张表面按 `viewBox` 比例锁盒 / 原地切换语言 / Deferred 分批挂载与占位 `[336]` / 三语 × 13 档版式 / 5 组 axe 0 违规 / 像素风旧版冒烟）。
- **终检与体积**：`cargo make ci` **通过**（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。实测：主包 wasm raw 13,588,572 → **13,634,521 B（+45,949 B）**、br 3,379,961 → **3,392,711 B（+12,750 B ≈ +12.5 KiB）**；样式表 raw 1,972,278 → **1,989,353 B（+17,075 B）**、br 161,660 → **162,690 B（+1,030 B ≈ +1.0 KiB）**；JS 胶水 br 16,801 → **16,817 B（+16 B）**；`sw.js` br 5,247 → **5,312 B（+65 B）**；`decode-worker.js` br **2,896 B** 不变；解码 Worker 基线不变。预算上限不变（wasm 余 7,289 B ≈ 0.21%、样式表余 1,310 B ≈ 0.80%）；`perf-budget.json` 基线、[performance.md](../../engineering/performance.md) §5.1 / §5.2 与 `ROADMAP.md` 已同步。
> 注：本轮 `cargo make ci` 的终检产物同时包含工作区里并行的主题切换揭示动效与 token 改动（`theme.rs` / `tokens.css` 等），体积增量按同一次构建实测记录。

---

<a id="self-check"></a>

## 12. 落地自查与取舍（2026-12-28）

> 对象：相对 HEAD 的 `/meters` 现代风落地变更（`crates/app/src/pages/meters/`、`99-meters.css`、`crates/core/src/meters.rs`、三语词条、设计板与文档）。按 `s9-product-copy-cleanup.md` §5 自查清单与 `docs/ui/modern.md` 逐项过一遍。

| 项 | 取舍 / 结论 | 依据 |
| --- | --- | --- |
| 页头计数 | 写作 `9 台仪表 · 17 项测量对象 · 3 族 · 27 段文字`（设计板 `27 段原文`）：沿用既有「段文字」计数词条与带仪表单位的计数写法 | `s9-product-copy-cleanup.md` §2 同类先例 |
| 03 页尾 3 格 | 整块不画进产品页（内容全是 `TOPIC_TOPS` / `RELATED` / `ProvenanceNote` / `core::search` 的壳层口径）；路由外壳照常追加自测与相关主题 | VNA 05 页尾、测量实验室 04 页尾先例 |
| 导语 / 面板 intro | 改为读者语言：「只做速查…」「按『测量对象』分三族…」「按『量什么 → 用哪台』反查…」；不写来源 / 派生 / 照录 | `s9-product-copy-cleanup.md` §1 / §5 |
| 面板 meta | 留 `9 台 · 3 族 · 2 / 4 / 3` 与 `17 项 · 量 → 表`；去掉「原文照录 / 按 / 拆分」 | 同上 §5 第 5 条 |
| 卡名标题层级 | 卡片名用 `<h3>`（设计板 `<h4>`），视觉同 16px / 600 | 页头 `h1` → 面板 `h2` → 卡 `h3` 不在大纲跳级 |
| chip 折行 | 去掉 `white-space: nowrap`，改 `overflow-wrap: anywhere`（es 长译文在 1024 的 4 列网格不溢出）；设计板 `.s9-mtr-chips span` 同步并重生成 press 快照（复核 R14） | 三语多宽度零溢出；`s9-console-design-spec.md` §10.2 双向同步 |
| 图例铺满 | 四项图例改等宽网格（`>=1024` 4 列、`<1024` 2 列、`<640` / 手机预览单列），产品与设计板同步并重生成 press 快照 | `s9-console-design-spec.md` §3.8 |
| 读数带与断点 | `ModernReadoutBand` `Measured` 沿共享 `<720` 2 × 2、`<480` 22px；标题 30 / 26 / 24 沿共享仪器页 | `80-instrument-parts.css` / `09-page-head.css` |
| 表面示意 | 九张表面是 `viewBox` 160×96 的固定比例小图（`max-width` 300px、`<720` 320px + `height: auto` 居中），不重绘几何；图内 `DMM` / `SWR` / `Hz` 等是固定仪器微标，语义由本地化 `aria-label` 承担 | `docs/ui/modern.md` §3 固定比例小图口径 |
| 读数带第 2 / 4 格小注 | 保留 `9 行「测量对象」按 / 拆分`、`9 行 × 3 字段`：是 17 项与 27 段的计数构成式（统计口径），读者可据此对上原文 | 设计板读数格原样；`s9-product-copy-cleanup.md` §1「保留统计 / 字段口径」 |
| 短名与量词本地化 | 短名对译文截断括注（zh `驻波表（SWR 表）` → `驻波表`；en / es 译文无括注原样）；量词按译文 ` / ` 拆开，分隔异常回退中文原词 | 复用知识库词典，不新增 17 个量词词条 |
| 跨页通用组件 | 未新增（页头 / 面板 / 读数带 / 读法索引 / Deferred 全部复用共享组件） | `AGENTS.md` 复用优先 |
| 页尾与存储 | 无存储 / URL / 请求；`inner_html` 仅静态表面 / 字形标记（由 core 元数据与静态常量生成） | 方案 §9 |

---

<a id="refactory-review"></a>

## 13. 审核与修复追踪（2026-12-28）

> 对象：`/meters` 现代风落地变更（`crates/app/src/pages/meters/`、`99-meters.css`、`crates/core/src/meters.rs`、三语词条、设计板与文档、e2e）。逐项核对 1:1 结构 / 数据 / 清理 / 复用 / 无障碍与门禁，记录本轮发现并修复的问题。状态：`已修`（除注明外）。

| ID | 级别 | 类别 | 位置 | 问题 | 判定依据 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MTR-R1 | 中 | i18n / 中文释义唯一 | `data/i18n/{zh,en,es}/knowledge.json`、`pages/meters/modern/labels.rs` | `knowledge.mtr-readout-strings-sub` 的中文 `{} 行 × 3 字段` 与既有 `knowledge.vna-duts-meta` 重复 | `cargo make i18n-check` 中文释义重复 | 删掉新词条，读数小注复用 `knowledge.vna-duts-meta` | 已修 |
| MTR-R2 | 中 | i18n / 扫描 | `pages/meters/modern/labels.rs` | `debug_assert!` 的中文消息被 i18n-check 当作界面中文却查不到词条 | `cargo make i18n-check`「界面中文都有译文」 | 断言消息改英文（`unknown meter family: {key}`） | 已修 |
| MTR-R3 | 中 | i18n / 复数与多计数 | `data/i18n/{en,es}/knowledge.json`、`labels.rs` | `knowledge.mtr-bench-meta` 在 es 触发「一句话多个可数名词」（`equipos` + `familias`）；改用 `tp()` 后 en 词典未配复数变体 | `cargo make i18n-check` 输出 | en / es 配 `one` / `other` 变体（`{} unit · {} family · {}` / `{} equipo · {} familia · {}`），`bench_meta_text` 改走 `tp` | 已修 |
| MTR-R4 | 低 | 构建 / clippy | `pages/meters/modern/face.rs` | `FACE_VIEW_WIDTH` / `FACE_VIEW_HEIGHT` 只在测试里用，wasm 构建报 dead_code | `cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` | `MtrFace` 用常量拼 `viewBox`，常量只留一处来源 | 已修 |
| MTR-R5 | 低 | 布局 / 三语长文案 | `99-meters.css`、`e2e/tests/meters_modern.spec.ts` | es `potencia directa y reflejada` 在 1024px 四列卡片网格里因 `white-space: nowrap` 撑出卡片 11px | 三语 × 13 档版式用例（1024 es 裁切） | chip 去 `nowrap`、加 `overflow-wrap: anywhere`；设计板中文短词不改 | 已修 |
| MTR-R6 | 低 | 无障碍 / 视觉 | `99-meters.css` | 图例示意方块 `border-radius: 1px` 是裸值，不符合圆角阶梯 | `cargo make check-ui`「现代风圆角有 1 处裸值」 | 改 `var(--md-r-xs)` | 已修 |
| MTR-R7 | 低 | 测试 / 顺序 | `e2e/tests/meters_modern.spec.ts` | 初版用例按 core 行序断言仪表台槽位与卡片（DOM 实际按三族排）、把选表盘列头项数写成台数（实际 5 / 7 / 5）、`DESIGN_LEAKS` 的 `METERS` 误命中 en 的 `SWR METER` + `SWR meter` 拼接、表面宽度阈值写死 240px 在 360px 误报 | 开发服 e2e 失败输出 | 引入 `FAMILY_UNITS` 按族序断言；列头与列行数按各族量词数（5 / 7 / 5）；去掉 `METERS` 泄漏项；表面宽度改为与 `min(限宽, 盒内容宽)` 对齐 | 已修 |
| MTR-R8 | 中 | 性能 / 占位 | `pages/meters/modern/page.rs`、`e2e/tests/meters_modern.spec.ts`、`docs/engineering/performance.md` §2 | 初版占位 26rem（416px）高于三语实测最低 349.6px，挂载时下方内容上缩 | §2 占位口径 | 按三语 × 13 档实测下限改为 21rem（336 ≤ 349.6），同步 e2e 占位断言与 performance.md §2 | 已修 |

---

<a id="refactory-review-2"></a>

## 14. 复核与修复追踪（2026-12-28 第二轮）

> 对象：暂存区里的 `/meters` 现代风落地全量（含同批并行的现代风主题切换圆形揭示：`theme.rs` / `tokens.css` / 设计板 `actions.js` / `navigation.spec.ts`）。以读码、设计板源码（`pg_meters.js` + `.s9-mtr-*`）与 `docs/ui/modern.md` §5.3/§5.4 为准，跑定向门禁与受影响 e2e。状态：`已修`。

| ID | 级别 | 类别 | 位置 | 问题 | 判定依据 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MTR-R9 | 中 | i18n / 译文 | `data/i18n/{en,es}/knowledge.json` `knowledge.mtr-bench-intro` | 把「驻波」译成 `standing-wave ratio`（en）/ `ROE`（es），与同句「驻波比」（SWR / ROE）同词重复，且与同页 `mtr-select-intro` 的 `standing wave` / `onda estacionaria` 矛盾 | 设计板 `pg_meters.js:457` 与方案 §4.3/§4.4「驻波比与驻波分列」 | en 改 `standing wave`、es 改 `onda estacionaria` | 已修 |
| MTR-R10 | 中 | 未登记偏离原型 / 文案 | `pages/meters/modern/readouts.rs`、`data/i18n/zh/knowledge.json` | 读数带第 1 格量词与标签重复：zh `9 台仪表 / 仪表`、es `9 instrumentos / Instrumentos`（设计板 `9 台 / 仪表`） | 设计板 `pg_meters.js:441` | 标签改 `common.common-meters`（`常用仪表` / `Common meters` / `Instrumentos habituales`）；同步 `tests.rs`、`meters_modern.spec.ts` 与 cleanup 表 | 已修 |
| MTR-R11 | 中 | i18n / 语法 | `data/i18n/{en,es}/knowledge.json` `knowledge.mtr-readout-quantities-sub` | 句尾悬空不成句（`… on /` / `… por /`） | 同词条 zh「{} 行「测量对象」按 / 拆分」；§5.3 三语读者可读 | en 改 `{} rows of “what to measure”, split on /`、es 改 `{} filas de «qué medir», separadas por /` | 已修 |
| MTR-R12 | 低 | i18n / 知识库词典 | `data/knowledge-i18n/{en,es}/meters.json` | 既有译文把「驻波」译成 `SWR` / `ROE`（`阻抗 / 驻波 / 谐振频率`），本页族头提示与 17 项选表盘因此在 en / es 出现两个同词量项 | 方案 §4.4；`s9-product-copy-cleanup.md` | en 改 `Impedance / standing wave / resonant frequency`、es 改 `Impedancia / onda estacionaria / frecuencia de resonancia` | 已修 |
| MTR-R13 | 低 | 设计期说明残留 | `data/i18n/{zh,en,es}/knowledge.json` `knowledge.mtr-select-intro` | 保留设计板数据契约措辞「不合并同义词，也不补量程」（en `synonyms are not merged and no ranges are added` / es `no se fusionan sinónimos ni se añaden rangos`） | `docs/ui/modern.md` §5.3；`s9-product-copy-cleanup.md` `/meters` 行 | 三语删去该分句，保留「驻波比（驻波表）与驻波（天线分析仪）分列」读图提示 | 已修 |
| MTR-R14 | 低 | 规范 / 设计板同步 | `docs/design/modern/s9/style/page-specific.css`、`docs/design/pixel/press/s9-pages/meters.css` | 设计板 `.s9-mtr-chips span` 仍 `white-space: nowrap`，与产品 `99-meters.css` 的可折行不同步 | `s9-console-design-spec.md` §10.2（双向同步） | 设计板改 `overflow-wrap: anywhere` 并 `cargo make press-build` 重生成 press 快照；§12 取舍行同步 | 已修 |
| MTR-R15 | 低 | 性能 / 规范（并行主题揭示） | `crates/app/src/theme.rs` `theme_reveal_allowed` | 点击回调里调用 `motion::motion_allowed()`（函数注释明说别在事件回调里用，会同步读 `localStorage`） | `motion.rs:151-156` 注释 | `ThemeCtx` 持有 `DisplayPrefs`，改用已加载的 `pixel_motion_now()` + `system_allows_motion()` | 已修 |
| MTR-R16 | 低 | 逻辑 / 边角（并行主题揭示） | `crates/app/src/theme.rs` `switch` | pending 揭示被「同明暗」切换顶掉时，旧回调与旧 `finished` 都按代次放弃清理，`<html>` 残留过期 `--md-theme-*` 内联变量 | 代码走查 | 同步落地分支先 `clear_reveal_vars()` 再 `update()` | 已修 |
| MTR-R17 | 低 | 测试 / 重复 | `e2e/tests/meters_modern.spec.ts` | `quantityLabels` 与 `targetLabels` 同实现；语言切换用例重复 `expectCopy` 的断言与泄漏词循环 | 读码 | 删除 `quantityLabels`；语言切换用例直接复用 `expectCopy` | 已修 |
| MTR-R18 | 低 | 性能 / 代码质量 | `pages/meters/modern/{labels,unit_card,selector_column}.rs` | 同一台仪表的量词在每枚 chip / 选表行都重新 `kt_tracked` + 拆整组并逐项分配 `String` | 读码 | 卡片与选表盘按台用 `Memo<Vec<String>>` 共享拆分结果（仅切语言重算）；`quantity_label` 不再为整组量词分配 `String` | 已修 |

**本轮改动文件**：`crates/app/src/pages/meters/modern/{labels,readouts,selector_column,unit_card,tests}.rs`、`crates/app/src/theme.rs`、`data/i18n/{zh,en,es}/knowledge.json`、`data/knowledge-i18n/{en,es}/meters.json`、`docs/design/modern/s9/style/page-specific.css`、`docs/design/pixel/press/s9-pages/meters.css`、`e2e/tests/meters_modern.spec.ts`、`docs/design/modern/{s9-meters-page-redesign,s9-product-copy-cleanup}.md`、`docs/README.md`、`ROADMAP.md`。

**复核验证（2026-12-28 第二轮，均为实跑）**

- `cargo fmt --all --check` 通过。
- `cargo make i18n-pack`（en / es 各 9,960 条）→ `cargo make i18n-check`：三语 key 集合一致、中文释义唯一（9,960 条无重复）、无死条目、运行时语言包与 `data/i18n/` 一致；`cargo make knowledge-i18n-check`：无 key 漂移 / 跨模块取值冲突。
- `cargo make press-build` 重生成 `docs/design/pixel/press/s9-pages/meters.css`；`cargo make press-check` 通过（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）。
- `cargo make check-ui`、`cargo make check-structure`（含文档内链与 `§N` 引用）、`cargo make e2e-check`（499 条 journey 唯一命中）通过。
- `cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-app meters` 5/5。
- 开发服 3000（trunk 重建后按 `docs/engineering/testing.md` 重新合并 `data/knowledge-i18n/{en,es}/*.json` 进 `target/dev-dist`）：`meters_modern.spec.ts` **13/13**（结构 / 锁盒 / 三语切换 / 首帧与占位 / 三语 × 13 档 / 5 组 axe / 像素风冒烟）；`navigation.spec.ts -g "现代风明暗主题"` **1/1**。并实测三语渲染：读数第 1 格 `9 台仪表 / 常用仪表`（en `9 instruments / Common meters`、es `9 instrumentos / Instrumentos habituales`），en/es 的族头提示、卡片 chip 与选表盘不再出现 SWR / ROE 重复。
- **未运行（收口待办）**：本轮改了 Rust（`theme.rs` / `labels.rs` / `readouts.rs` / `unit_card.rs` / `selector_column.rs`）与知识库词典，release 主包与 `sw.js` 会相对上一轮 `cargo make ci` 产出小幅变化；按约定未重复跑 `cargo make ci`（`build-web` + `size-check`）。请作者收口时补跑 `cargo make ci`，并按实测同步 `perf-budget.json` 基线、`docs/engineering/performance.md` §5.1/§5.2（当前上限余量：wasm 7,289 B、样式表 1,310 B、`sw.js` 2,688 B；本轮未改产品 CSS / JS）。
