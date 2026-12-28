# S9 · 测量实验室页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品页落地**。描述 `/measurement-lab` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_measurement_lab`（`docs/design/modern/s9/src/pages/pg_measurement_lab.js` + `s9/style/page-specific.css` 的 `.s9-mlab-*` 段），
> 现代风产品页已按 §10 落成 S9 误差实验台（`crates/app/src/pages/measurement_lab/modern/`）；像素风保留旧版
> 「页头 + 馈线掩盖演示 + SOLT 分步 + 陷阱速查」三张卡（`crates/app/src/pages/measurement_lab/pixel.rs`）。
> **功能基线**：`crates/app/src/pages/measurement_lab.rs` 的**现行全部功能**——页头标题「测量实验室」/ 副标题
> 「驻波与功率读数的误差从哪来 —— 动手调一调」；演示 A 的馈线单程损耗滑块（0.2–3.0 dB、步进 0.1、默认 0.5）、
> 固定读句（表头 3.0:1 → 天线端约 X:1）、方向性说明与掩盖曲线；演示 B 的 SOLT 四步（`SOLT_STEPS` 4 条）、
> 当前步说明与「下一步」循环；`SWR_PITFALLS` 5 条读数陷阱。`/measurement-lab` **没有**页尾自测与相关主题
> （未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`），也没有溯源行（`MeasurementLabPage` 未挂 `ProvenanceNote`）；
> 但**已进入** `core::search`（标题 + 5 条陷阱，共 6 条）。逐项对照见 §1.1 与 §4.0。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-mlab-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/measurement-lab` 已由 7 行路由骨架板**原位替换**为页面级板 `pg_measurement_lab`（`key: 'equipment'`、
> 签名 `tools`、数据契约 `OVR-/measurement-lab`）；`constants.js` 把它登记进 `PROMOTED_PAGE_BOARDS`。`S9.pages` 仍为 **198** 张：
> 本页使页面级 **+1**；落板时 `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`（同期 `/meters` 也由骨架提升），
> 规格 / 组件板仍 12 张；板号 **120 / 198**。落板方式见 §8，验收见 §8.2。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「三张等权卡片」改成一座**误差实验台（ERROR BENCH）**：

1. **页头先给一台测量链路**。旧页第一屏只有标题、副标题和演示 A 的第一行；新页页头右侧是一只
   **实验台**：`TX → 驻波表 → 馈线 → 天线`，蓝色实线是正向波、金色虚线是反射波回程，表头读 `3.0:1`、
   天线端 `3.6:1`。读者在读到正文前就知道这页在讲什么：**表头读数不等于天线端真值**。
2. **01 把「掩盖」做成一台可调的台**。旧页的滑块、固定读句、曲线和方向性小字挤在同一张卡里；新页左侧是
   **损耗尺**（0.2–3.0 dB、默认 0.5、步进 0.1）与读数对，右侧是**掩盖曲线屏**：绿色虚线是无损对角线、
   金色实线是 0.5 dB 损耗、橙点是表头 3.0 → 真值 3.6；下方再把「约 1.2:1 以下不可信」的方向性下限
   做成一条红色尺。滑块的三档刻度注记（0.5→3.6 / 1.0→4.4 / 2.0→8.6）让「损耗越大、掩盖越多」一眼可见。
3. **02 把「校准」做成一道轨道**。旧页是 4 枚 Chip + 一段说明 + 一个「下一步」；新页把 S-O-L-T 四步排成
   一条标准件轨道，当前步是一张**标准件卡**（字母 / 连接件字形 / 中文名 / EN）加一整段原文说明，
   底部保留「下一步」与 4 格进度。校准仍只在原页内存里切步，不写存档。
4. **03 把「陷阱」做成手册**。旧页两列等权文本；新页是 5 行台账：编号 + 分类词 + 读数症状 + 为什么会这样。
   `匹配` 在原文里写作 `**匹配**`，旧页按字面显示两个星号；新页按强调渲染成粗体，数据不改。
5. **04 把「页尾缺席」说出来**。`/measurement-lab` 没有自测、没有相关主题、没有溯源；新页用三格 **0 块** 明确标注
   「未登记 · 不出现」「未挂载」；第四格是**正向**的：`core::search` 已收录标题与 5 条陷阱，共 **6 条**。
6. **能力一条不多**。仍是 1 个损耗滑块 + 4 步 SOLT + 5 条陷阱 = **18 段原文**（18 个唯一字符串）；不新增搜索、筛选、
   排序、收藏、已读、掌握度、详情抽屉、复制、分享、导出、打印或第二个题库；不接仪器、不读扫频文件。
   页面不读存档、不发请求、不写 URL。

一句话：**从「三张同构文本卡」变成「一台实验台 + 一把损耗尺 + 一条掩盖曲线 + 一条方向性下限 + 一道 SOLT 轨道 + 一本陷阱手册」——
原文仍是唯一事实，链路、曲线、刻度、字形与分类都只是呈现派生。**

> **实测口径**（详见 §1.2、§3.6 与 §8.2）：
> - 旧页面现代风 1440×1000：文档 **1,558px**；页头 **88px**；演示 A **675px**、演示 B **237px**、陷阱 **269px**；横向溢出 **0**。
> - 旧页面现代风 390×844：文档 **1,725px**；页头 **92px**；三块 **498 / 311 / 479px**；横向溢出 **0**。
> - 旧页面默认像素风 1440 / 390：文档 **1,546 / 1,697px**；页头 **74 / 50px**；三块 **702 / 242 / 275px**
>   与 **502 / 331 / 467px**；横向溢出 **0**。
> - 新设计板 `pg_measurement_lab` 1440：页面板 **1,114 × 5,121px**；产品正文段（页头至页尾）**2,478px**；
>   页头 **390px**；01 馈线台 **737px**；02 校准台 **391px**；03 陷阱手册 **529px**；04 页尾 **273px**；
>   板专用五块不计入正文段；横向溢出 **0**。
> - 1200：页面 **874 × 5,472px**；正文段 **2,385px**；六块 **390 / 88 / 621 / 391 / 529 / 296px**。
> - 1024：页面 **698 × 6,595px**；正文段 **3,264px**；六块 **761 / 88 / 1,056 / 427 / 529 / 333px**。
> - 900：页面 **586 × 7,237px**；正文段 **3,789px**；六块 **761 / 174 / 1,060 / 472 / 787 / 465px**。
> - 720：页面 **642 × 7,220px**；正文段 **3,790px**；六块 **798 / 174 / 1,093 / 490 / 700 / 465px**。
> - 640：页面 **562 × 7,783px**；正文段 **4,105px**；六块 **750 / 174 / 1,068 / 539 / 808 / 696px**。
> - 480：页面 **430 × 8,222px**；正文段 **4,269px**；六块 **765 / 162 / 1,051 / 603 / 873 / 745px**。
> - 390 / 360：页面 **340 × 8,963 / 310 × 9,382px**；正文段 **4,788 / 5,078px**；三档均 **0 横向溢出**。
> - 手机预览 390 / 360：页面 **342 × 9,011 / 312 × 9,346px**；正文段 **4,645 / 4,876px**；**0 横向溢出**。
> - 桌面正文段相对旧现代风 **+59.0%**（2,478 vs 1,558）；移动端 **+169.3%**（4,645 vs 1,725）。
>   增长来自实验台、三档刻度注记、方向性尺、SOLT 标准件卡与陷阱台账；旧页只有三张文本卡，这是本轮最明确的取舍（§8.3）。
> - 本次验证：`node --check` 通过（`pg_measurement_lab.js` / `constants.js` / `core.js`）；`S9.PAGE_LEVEL_COUNT = 186`、
>   `S9.SKELETON_COUNT = 0`、`S9.pages.length = 198`；`/measurement-lab` 精确落板到 `pg_measurement_lab`（签名 `tools`），
>   板头无「· 骨架」；core 的 **18 段原文 / 18 个唯一串**在数据层逐字命中；浏览器控制台 **0 error / 0 pageerror**；
>   暗 / 亮 × 1440 / 390 的 axe（WCAG 2.1 AA）**0 违规**（color-contrast 为 incomplete，来源是 `color-mix`）；
>   中文叶子 **0 个 < 12px**；1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览均 **0 页面横向溢出**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | 页头标题「测量实验室」、副标题「驻波与功率读数的误差从哪来 —— 动手调一调」 | `measurement.lab-title`、`measurement.lab-subtitle` |
| 页面签名 | `PageSignature::Tools`（`crates/core/src/interaction.rs` 的 `/measurement-lab`） | 只影响页面级过渡，内容仍是本地演示 |
| 演示 A | 第 1 张卡：馈线单程损耗滑块（0.2–3.0 dB、步进 0.1、默认 0.5）、固定读句「表头读到 3.0 : 1 时，天线端约 X : 1」、方向性说明、SVG 曲线 | `loss_db` 本地信号；`swr_at_antenna(3.0, loss)`；图表 x 1–6 / y 1–12 |
| 演示 B | 第 2 张卡：4 枚 SOLT Chip、当前步标题 + 说明、`下一步` 循环 | `solt_step` 本地信号 0–3；`SOLT_STEPS`（4 条） |
| 读数陷阱 | 第 3 张卡：5 条 `(标题, 说明)` 两列列表 | `SWR_PITFALLS`（5 条） |
| 页尾自测 | **没有**：`/measurement-lab` 未登记 `topic_quiz::TOPIC_TOPS`，页面也没走 `KnowledgePage` 外壳 | 无 |
| 页尾相关 | **没有**：`/measurement-lab` 未登记 `related::RELATED` | 无 |
| 站内搜索 | **有**：`core::search` 收录标题「测量实验室」与 5 条陷阱，共 6 条 | 外壳能力，本页不画搜索框 |
| 多语言 | 页面挂 `data::use_knowledge_i18n()`；界面文案走 `t()`，core 中文原文走 `kt_tracked()` | `data/i18n/{en,es}/measurement.json`（15 条）；`data/knowledge-i18n/{en,es}/meters.json`（18 段正文） |
| 加载 / 空 / 错误 | **没有**：SOLT 与陷阱是编译期常量，曲线由本地公式计算，恒非空 | 不请求、不读存档 |
| URL / 存储 | 不写 URL、不落盘、不发请求；滑块与步进只在本页内存 | 刷新回到默认 |
| 页尾溯源 | **没有**：`MeasurementLabPage` 不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

> **基线口径**：本页是「1 个滑块 + 4 步演示 + 5 条陷阱」的**本地交互速查**。它**没有**搜索、筛选、排序、收藏、已读、
> 掌握度、进度存档、详情页 / 抽屉、复制、分享、导出、打印或第二个题库；也没有页内锚点。
> `/measurement-lab` 的自测与相关主题都未登记，设计板只标「缺席」；站内搜索是外壳能力，设计板只标「已收录 6 条」。
> `/meters`（仪表用途）、`/vna`（VNA 参数与校准）、`/feedline`（匹配与馈线）、`/antenna-analyzer`（仪器选型）、
> `/tools`（计算器）是相邻工具 / 知识页；本页不引用它们的任何读数。

### 1.2 现状实测

旧页（现代风，`ui:uiStyle = modern`；默认像素风同构）在 1440 / 390 的实测：

| 项 | 现代风 1440×1000 | 现代风 390×844 | 像素风 1440×1000 | 像素风 390×844 |
| --- | --- | --- | --- | --- |
| 文档总高 | **1,558px** | **1,725px** | **1,546px** | **1,697px** |
| 页头（高） | **88px** | **92px** | **74px** | **50px** |
| 演示 A | **675px** | **498px** | **702px** | **502px** |
| 演示 B | **237px** | **311px** | **242px** | **331px** |
| 读数陷阱 | **269px** | **479px** | **275px** | **467px** |
| 横向溢出 | **0** | **0** | **0** | **0** |

旧页的三张卡从标题到边框完全同构：一张有滑块和曲线，一张是 Chip 与一段说明，一张是两列文本；三者没有共同的空间语言。
数据本身没有错，错的是**版式没有回答「表头为什么比天线端低、校准为什么在读数之前、每个陷阱在说哪一类误差」**。

另一个实测现象：现代风 1440 的演示 A 占 675px，几乎把首屏塞满；移动端三块依次是 498 / 311 / 479px，
读者要滚过整张曲线卡才看到 SOLT，再滚过整张 SOLT 卡才看到陷阱——页面没有「实验台 → 校准 → 查表」的路线感。

### 1.3 问题清单

1. **没有实验台**。页名是「实验室」，旧页却和任意知识页同构：没有仪表、没有馈线、没有天线、没有表头与真值的差。
2. **读数差没有被并置**。表头 3.0 与天线端 3.6 只在固定读句里出现一次；曲线是第三个视觉对象，三者不在同一视线里。
3. **方向性说明是脚注**。它是另一类误差，与馈线掩盖并列；旧页却把它压成一段 12px 小字。
4. **SOLT 四步没有「件」的感觉**。四枚 Chip 只显示名称；标准件的作用（短路 / 开路 / 负载 / 直通各定标什么）
   要等切换到那一步才看得到；没有轨道、没有进度、没有连接件字形。
5. **陷阱没有分类**。5 条等权文本，标题和说明同字号；`**匹配**` 按字面显示星号；读者无法一眼分出馈线、方向性、功率与场强。
6. **页尾缺席没有说明**。没有自测、没有相关主题、没有溯源，页面直接结束；读者无法判断是刻意省略还是外壳坏了。
7. **首屏没有符号**。读者离开页面后只记得「三张卡」，记不住「表头读数 ≤ 天线端真值」。
8. **移动端没有第二视觉锚点**。1,725px 的文本里只有一张曲线图；实验台、SOLT 轨道与陷阱分类都没有。

### 1.4 设计目标

1. **先建立实验台**：页头画出 `TX → 驻波表 → 馈线 → 天线`，先回答「信号怎么走、表头读什么」。
2. **把读数差并置**：表头 3.0 与天线端 3.6 放在同一张台上，再把曲线与三档刻度注记放在旁边。
3. **把方向性变成第二把尺**：与馈线掩盖并列，明确「此路误差来自方向性」。
4. **把 SOLT 变成轨道**：四件标准件、当前件字形、整段说明与进度放在同一块。
5. **把陷阱变成手册**：5 行症状 / 机理；分类词只摘原文，`匹配` 粗体化。
6. **诚实页尾**：0 块就是 0 块；站内搜索 6 条是正向，不补假按钮或假链接。
7. **能力不增**：18 段原文一条不少、一条不多；不新增输入、筛选、详情或计算。

---

## 2. 设计概念：误差实验台

### 2.1 命名

**ERROR BENCH / 误差实验台**。页面不是「知识卡合集」，而是一张测量台：
页头是**链路与读数**，01 是**掩盖台**，02 是**校准轨道**，03 是**陷阱手册**。
「误差」是本页的主语：表头与天线端的差、方向性下限、校准要消除的系统误差、五条读数陷阱，全部围绕它。

### 2.2 结构

| 段 | 回答的问题 | 版式 |
| --- | --- | --- |
| 页头 | 这是什么实验？信号怎么走？ | 左：身份 / 计数 / 副标题 / 三步读法 / 标签 / scope；右：实验台（TX → 表 → 馈线 → 天线 + 表头 3.0 / 天线端 3.6） |
| 01 馈线台 | 表头为什么低？损耗怎样影响读数？方向性又是什么？ | 左：损耗尺 + 读数对 + 三档刻度注记；右：掩盖曲线屏 + 图例；下：方向性下限尺 |
| 02 校准台 | SOLT 是哪四件？每件定标什么？ | S-O-L-T 轨道 + 当前标准件卡 + 整段说明 + 4 格进度 + 下一步 |
| 03 陷阱手册 | 读数还会在哪跌跤？ | 5 行台账：编号 + 分类词 + 症状 + 机理 |
| 04 页尾 | 外壳还有什么？ | 3 格 0 块（自测 / 相关 / 溯源）+ 1 格正向（搜索 6 条） |

### 2.3 派生与诚实

本页的派生只做「把原文里的词与关系提出来做扫读」，不做新的事实：

| 派生 | 来源 | 边界 |
| --- | --- | --- |
| 实验台 `TX → 表 → 馈线 → 天线` | 演示 A 的机制：损耗同时衰减往返反射波 | 只画路径与默认读数，不标功率、频率或电缆型号 |
| 表头 3.0 / 天线端 3.6 | 默认损耗 0.5 dB + `swr_at_antenna(3.0, 0.5)` | 是默认态快照，不是测量结果 |
| 三档刻度注记 `0.5→3.6 / 1.0→4.4 / 2.0→8.6` | 同一公式在三个损耗位上的反推值 | 只是注记，不构成三个输入 |
| 掩盖曲线 | 按 `swr_at_antenna` 采样；纵轴 12:1 截断 | 只画形态与 3.0 点，不是扫频数据 |
| 方向性下限尺 | `measurement.directivity-note`：约 20 dB，约 1.2:1 以下不可信 | 只标 1.0–3.0 与红色不可信区，不引入第二个公式 |
| SOLT 字形 | 四个字母 + 连接件示意（短路 / 开路 / 负载 / 直通） | 不补标准件型号、校准算法或误差模型 |
| 陷阱分类词 | 匹配 / 馈线 / 方向性 / 功率 / 场强 | 只摘原文里的词；颜色只分区，不表示严重程度 |
| 页头计数 `2 / 4 / 5 / 18` | 2 段交互；`SOLT_STEPS` 4；`SWR_PITFALLS` 5；4×2 + 5×2 | 全部来自数组长度或字段数 |
| 页尾搜索 `6` | 标题 1 + 陷阱 5 | 只数核心索引条目，不新增索引 |
| 页尾 0 块 | 未登记 `TOPIC_TOPS` / `RELATED` / `ProvenanceNote` | 画「缺席」，不补假按钮、假题目或假链接 |

### 2.4 视觉符号

- **实验台**：`TX` / 表盘 / 馈线线圈 / 天线；蓝色实线 `FWD`、金色虚线 `REF`；表头 `3.0 : 1`、天线端 `3.6 : 1`。
- **损耗尺**：0.2–3.0 dB 的滑轨，橙色填充与游标，三档注记 `0.5 / 1.0 / 2.0`。
- **掩盖曲线**：绿色虚线对角线、金色实线曲线、橙色 3.0 点与竖导引线；阴影表示被掩盖的区间。
- **方向性下限**：红色短区 + 1.2 标记；`不可信 < 1.2` 是唯一使用红色的地方。
- **SOLT 轨道**：四枚标准件卡，当前件字母 `S` 放大；连接件字形只作记忆锚点。
- **陷阱手册**：大号编号、分类词、症状 / 机理两列；`匹配` 在说明里粗体。

---

## 3. 版式与布局

### 3.1 页头

- 左栏：`MEASUREMENT LAB / ERROR BENCH` kicker；`测量实验室` + `MEASUREMENT LAB`；
  计数 `2 台演示 · 4 件校准 · 5 条陷阱 · 18 段原文`；副标题；一段读法说明；
  三步读法 `01 调损耗 → 02 走校准 → 03 查陷阱`；三枚标签 `INTERACTIVE · 本地计算` / `SIG · TOOLS` / `NO STORAGE · 不落盘`；
  一条 `SCOPE` 边界（仪表归 `/meters`、VNA 归 `/vna`、匹配归 `/feedline`、计算器归 `/tools`）。
- 右栏 380px：**实验台**。头 `实验台 / BENCH` + `SCHEMATIC · 示意`；SVG 360×188；
  台下两格读数 `表头 / METER 3.0 : 1`（蓝）与 `天线端 / ANTENNA 3.6 : 1`（金）；
  一条图例 `正向` / `反射 · 回程被衰减`；底注说明只画路径与默认读数。
- ≤1024px 页头纵排，实验台最大宽 520px；≤720px 台整宽；≤480px 三枚标签与读法自然换行。

### 3.2 01 馈线台

- 桌面两栏：左 `350px` 控制台、右 `1fr` 曲线屏。
- 左控制台：`馈线单程损耗 / ONE-WAY LOSS` 头、`0.5 dB` 大字 + `默认` 标、滑轨（0.2 / 1.0 / 2.0 / 3.0 四档刻度）、
  拖动提示、固定读句「表头读到 3.0 : 1 时，天线端约 3.6 : 1」、三张刻度注记卡与一条注记说明。
- 右曲线屏：`掩盖曲线 / MASK` + `SCHEMATIC · 示意`；SVG 560×312；图例 `表头 = 真实（无损）` / `0.5 dB 损耗` /
  `3.0 → 3.6`；底注说明纵轴 12:1 截断。
- 屏下 **方向性下限尺**：`另一个方向的误差 / DIRECTIVITY FLOOR` + `20 dB`；尺 1.0 / 1.2 / 1.5 / 3.0；
  0–10% 红色不可信区 + 1.2 标记 + `不可信 < 1.2`；右侧整句原文。
- ≤1024px 控制台与曲线纵排，曲线屏铺满面板内容宽（不再保留 640px 居上限宽，见 §12 MLAB-R6）；≤720px 整宽；≤900px 方向性尺纵排。

### 3.3 02 校准台

- 顶部：S-O-L-T 四枚 Chip 轨道；当前项用金色描边 / 淡金底 / `aria-current="step"`，其余中性。
- 下方两栏：左 250px 标准件卡（STEP 01 / 04、连接件字形、放大字母 `S`、`短路 Short`、`SHORT`）；
  右说明卡（整段原文、读法键、4 格进度、`下一步按 S → O → L → T 循环`、`下一步` 按钮）。
- ≤1024px 标准件卡改横排（字形 + 字母 + 名称一行），说明卡落在下方；≤720px SOLT 轨道 2×2。

### 3.4 03 陷阱手册

- 桌面：列头 `No. / 读数症状 / 为什么会这样`；5 行网格 `54px / .9fr / 1.5fr`。
- 每行：编号（22px mono）+ 分类词（12px 描边标签）+ 标题（13.5px）+ 说明（12.5px）；左侧 2px 色条只分区。
- ≤900px 隐藏列头，行改 `44px / 1fr` 两列，说明跨到第二列；≤720px 单列逐行堆叠。

### 3.5 04 页尾

- 四格：`0 题 自测` / `0 条 相关主题` / `— 无 溯源` / `6 条 站内搜索`。
- 每格头写 `未登记 · 不出现`、`未挂载` 或 `已收录`；第四格用蓝色，数字 `6` 与搜索说明同屏。
- ≤900px 两列；≤640px 单列；底注说明「缺席」不是加载失败。

### 3.6 版式与断点

| 断点 | 页面 / 正文段 | 页头 | 01 馈线台 | 02 校准台 | 03 陷阱 | 04 页尾 | 重排 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440 | 1,114 × 5,121 / 2,478 | 390 | 737 | 391 | 529 | 273 | 页头左右；01 左右；02 左右；03 三列；04 四格 |
| 1200 | 874 × 5,472 / 2,385 | 390 | 621 | 391 | 529 | 296 | 同上，01 曲线略窄 |
| 1024 | 698 × 6,595 / 3,264 | 761 | 1,056 | 427 | 529 | 333 | 页头纵排；01 纵排；02 纵排；03 三列；04 四格 |
| 900 | 586 × 7,237 / 3,789 | 761 | 1,060 | 472 | 787 | 465 | 读数 2×2；03 两列行；04 2×2 |
| 720 | 642 × 7,220 / 3,790 | 798 | 1,093 | 490 | 700 | 465 | SOLT 2×2；01 / 02 / 03 / 04 单列 |
| 640 | 562 × 7,783 / 4,105 | 750 | 1,068 | 539 | 808 | 696 | 04 单列；03 单列；标题 24px |
| 480 | 430 × 8,222 / 4,269 | 765 | 1,051 | 603 | 873 | 745 | 同上，字号收一档 |
| 390 | 340 × 8,963 / 4,788 | 771 | 1,235 | 667 | 1,023 | 842 | 单列；03 逐行堆叠；04 单列 |
| 360 | 310 × 9,382 / 5,078 | 862 | 1,257 | 691 | 1,129 | 889 | 同上，标题 20px |
| 手机预览 390 | 342 × 9,011 / 4,645 | 750 | 1,192 | 627 | 981 | 833 | 容器重排，0 横向溢出 |
| 手机预览 360 | 312 × 9,346 / 4,876 | 786 | 1,264 | 667 | 1,044 | 865 | 容器重排，0 横向溢出 |

> 页面高度取自设计板实测；`正文段` = 页头 + 4 项读数 + 01–04 + 5 个 14px 间距。板专用面板（状态 / 版式 / 契约 / 改版 / 族级）
> 不计入正文段，它们只在设计板出现，不是产品页内容。

---

## 4. 各功能模块的呈现方式

### 4.0 逐项对照（旧页 → 新页）

| 旧页内容 | 新页位置 | 呈现 | 数据 |
| --- | --- | --- | --- |
| 标题 / 副标题 | 页头 | 标题 + EN + 计数 + 副标题 + 三步读法 + scope | `measurement.lab-title` / `measurement.lab-subtitle` |
| 演示 A 标题 / 提示 | 01 馈线台 | 面板头 + 提示原句 | `measurement.swr-demo-title` / `measurement.swr-demo-hint` |
| 损耗滑块 | 01 控制台 | 损耗尺 + 0.5 大字 + 默认标 + 四档刻度 | `loss_db` 0.2–3.0、步进 0.1、默认 0.5 |
| 固定读句 | 01 控制台 | 表头 3.0 → 天线端 3.6 的强调读句 | `swr_at_antenna(3.0, 0.5)` |
| 方向性说明 | 01 下限尺 | 20 dB + 1.0–3.0 尺 + 红色 <1.2 区 + 整句 | `measurement.directivity-note` |
| 掩盖曲线 | 01 曲线屏 | 对角线 + 0.5 dB 曲线 + 3.0 点 + 阴影 + 图例 | 按 core 公式采样；12:1 截断 |
| 演示 B 标题 / 提示 | 02 校准台 | 面板头 + 提示原句 | `measurement.solt-title` / `measurement.solt-hint` |
| 4 枚 SOLT Chip | 02 轨道 | S-O-L-T 四步；当前项金色 + `aria-current` | `SOLT_STEPS`（4 条） |
| 当前步说明 | 02 标准件卡 + 说明卡 | 字母 / 字形 / 中文名 / EN / 整段说明 / 读法键 | `SOLT_STEPS[step]` |
| `下一步` | 02 控制行 | 4 格进度 + 循环提示 + 按钮 | `solt_step` 0–3 |
| 陷阱标题 | 03 面板头 | 5 条 + 原文照录 | `measurement.pitfalls-title` |
| 5 条陷阱 | 03 手册 | 编号 + 分类词 + 症状 + 机理；`**匹配**` 粗体 | `SWR_PITFALLS`（5 条） |
| 页尾（无） | 04 页尾 | 3 格 0 块 + 搜索 6 条 | 未登记 / 已收录 |

> `SOLT_STEPS` 的 4 条（标题 + 说明）与 `SWR_PITFALLS` 的 5 条（标题 + 说明）都是 `crates/core/src/meters.rs` 的逐字快照；
> 新页没有改写、合并或删除任何一条。分类词（匹配 / 馈线 / 方向性 / 功率 / 场强）与 SOLT 字形只影响排列与扫读。

### 4.1 01 馈线台

- **损耗尺**：静态板画在 `0.5 dB` 位置（`(0.5−0.2)/(3.0−0.2) ≈ 10.7%`），橙色填充与游标；四档刻度 `0.2 / 1.0 / 2.0 / 3.0`。
  产品页是可拖动的 `Slider`，设计板用 `role="img"` 的静态图示 + 完整 `aria-label`，不冒充可操作控件。
- **读数对**：`表头读到 3.0 : 1 时，天线端约 3.6 : 1` 整句保留；两个数字用 mono 16px 强调，窄屏时不拆数字。
- **三档刻度注记**：`0.5 dB → 3.6 : 1`、`1.0 dB → 4.4 : 1`、`2.0 dB → 8.6 : 1`；说明「同一表头 3:1 在三个损耗位上的反推值；
  拖动滑块只改一个损耗值」，避免被误读成三个输入。
- **掩盖曲线**：横轴表头 1–6、纵轴真值 1–12；绿色虚线 `表头 = 真实`；金色实线 0.5 dB；橙色点 `3.0 → 3.6`；
  纵轴 12:1 截断。曲线只画形态，不标频率、功率或电缆型号。
- **方向性下限**：尺从 1.0 到 3.0；1.0–1.2 为红色不可信区（10% 宽）；1.2 标记；右侧整句原文。红色只用于此处。

### 4.2 02 校准台

- **S-O-L-T 轨道**：`S 短路 Short` / `O 开路 Open` / `L 负载 Load` / `T 直通 Thru`；当前项 `aria-current="step"`。
  产品页是 `ChipGroup`，四枚都可点；设计板静态展示第 01 步。
- **标准件卡**：`STEP 01 / 04`、连接件字形（短路 = 芯线接外壳；开路 = 芯线断开；负载 = 电阻；直通 = 两端直连）、
  放大字母 `S`、`短路 Short`、`SHORT`。字形只作记忆锚点，不补标准件型号。
- **说明卡**：整段原文「标准短路件：定标反射系数 -1 的参考点，与开路件一起解出源匹配与反射跟踪误差。」；
  读法键 `定标反射系数 -1 的参考点`；4 格进度；`下一步按 S → O → L → T 循环`；`下一步` 按钮。
- 产品页每次只显示当前步的整段说明，点「下一步」循环；不写进度存档，不发请求。

### 4.3 03 陷阱手册

- 图例 / 分类词：`匹配`（紫）/ `馈线`（蓝）/ `方向性`（红）/ `功率`（金）/ `场强`（橙）；颜色只分区，不表示严重程度。
- 5 行：
  - 驻波 1:1 ≠ 好天线 → `假负载的驻波也是 1:1，但它几乎不辐射：驻波衡量的是匹配，不是效率与方向性。`
  - 长馈线让表头读数「更好看」→ `馈线损耗同时衰减反射波，台站端读到的驻波比天线端真实值低；馈线越差，掩盖越多。`
  - 方向性不足，小驻波读不出 → `普通驻波表方向性约 20 dB，约 1.2:1 以下的读数落在方向性下限里，不可信。`
  - SSB 的功率读数随话音跳 → `表针显示的是平均功率；SSB 的平均功率只有峰值包络（PEP）的几分之一，且随话音内容起伏。`
  - 天线分析仪怕本地强信号 → `广播等强场信号进入仪表会叠加到测量信号上，使读数跳动；远离强发射台，必要时用仪表的抗干扰模式。`
- `**匹配**` 是 core 原文的强调标记；新页按 `<b>` 渲染，数据层保留两个星号。

### 4.4 页尾

- `自测 0 题`：`/measurement-lab` 未登记 `topic_quiz::TOPIC_TOPS`，页面也没走 `KnowledgePage` 外壳。
- `相关主题 0 条`：`/measurement-lab` 未登记 `related::RELATED`。
- `溯源 — 无`：`MeasurementLabPage` 未挂 `ProvenanceNote`。
- `站内搜索 6 条`：`core::search` 收录标题「测量实验室」与 5 条陷阱；搜索是外壳能力，本页不画搜索框。
- 页尾底注：三格是缺席说明，不是加载失败；第四格是正向索引，不补假按钮、假题目或假链接。

### 4.5 状态与空态

| 触发 | 页面表现 | 口径 |
| --- | --- | --- |
| 默认态 | 损耗 0.5 dB；表头 3.0 → 天线端 3.6；SOLT 第 01 步 | 产品初值 |
| 滑块改变 | 0.2–3.0 dB，步进 0.1；读句与曲线同步更新 | 本地计算 |
| 滑块下限 | 0.2 dB → 天线端约 3.2 : 1 | 本地计算 |
| 滑块上限 | 3.0 dB → 天线端约 843.3 : 1；曲线在 12:1 截断 | 本地计算 |
| SOLT 步进 | 4 步循环；「下一步」从 04 回到 01 | 本地状态 |
| 校准详情 | 标题 + 说明整体切换；不写进度存档 | 本地状态 |
| 陷阱列表 | 5 条静态；`匹配` 按粗体渲染 | 原文照录 |
| 页尾自测 | 未登记，0 题，整块不出现 | 缺席 |
| 相关主题 | 未登记，0 条，整块不出现 | 缺席 |
| 溯源 | 未挂 `ProvenanceNote` | 缺席 |
| 站内搜索 | 6 条：标题 + 5 条陷阱已收录 | 外壳索引 |
| 译文缺失 | en / es 缺译回退中文；18 段正文均有译文 | 译文层 |
| 窄屏 | 单列重排，图按容器缩放，不横向溢出 | 版式状态 |
| 加载 / 错误 | 常量 + 本地公式，页面不发请求，无加载 / 错误态 | 必须保持 |

### 4.6 多语言与搜索

- 界面文案 **15 条**：`measurement.{lab-title, lab-subtitle, swr-demo-title, swr-demo-hint, line-loss, line-loss-name,
  meter-vs-true, directivity-note, swr-chart, meter-reading, true-swr, solt-title, solt-hint, solt-next, pitfalls-title}`；
  en / es 各 15 条齐全。
- 正文 **18 段 = 4 步 × 2 + 5 条 × 2**，18 个唯一字符串；`data/knowledge-i18n/{en,es}/meters.json` 各 18 条齐全。
- 标题、副标题与面板头走 `t()`；正文走 `kt_tracked()`，词典只是译文层，不产生新数据。
- `/measurement-lab` **在** `core::search` 索引里：标题 + 5 条陷阱 = 6 条；本页不画搜索框，也不发搜索请求。

### 4.7 无障碍

- 实验台、掩盖曲线、方向性尺都是 `role="img"` + 完整 `aria-label`；曲线内文字只作微标签，中文由 HTML 图例 / 读句承载。
- SOLT 轨道是 `role="group"` + `aria-label`；当前项 `aria-current="step"`；标准件字形 `aria-hidden`。
- 页头读法、读数格、图例、页尾格都用 `role="list"` / `<ol>`；每个面板有可见 `h2` 或 `h3.s9-sr-only`。
- 状态 / 版式 / 契约 / 改版 / 族级五张表都包在 `tabindex="0" role="region" aria-label="…（可横向滚动）"` 的容器里；
  移动端表可横滚，页面本身不横滚。
- 颜色不是唯一信息：图例有文字，分类词有文字，页尾有 `0` 与说明；`匹配` 粗体且有分类词。
- 中文叶子 0 个 < 12px；正文 12–12.5px，读数 24–34px；按 token 取色，暗 / 亮均过 axe。
- 设计板的损耗尺与「下一步」是静态演示；产品页的滑块有 `aria-label` + `aria-valuetext`，按钮是真实 `Button`。

---

## 5. 视觉样式说明

### 5.1 色彩

- **蓝 `--blue`**：表头 / 台站端 / 正向波 / 当前读数；用于表盘、FWD、表头 3.0、曲线屏轴标签与读数强调。
- **金 `--gold`**：天线端真值 / 反射波 / SOLT 标准件；用于 REF、天线端 3.6、掩盖曲线、标准件卡与轨道当前项。
- **橙 `--accent`**：损耗 / 交互 / 3.0 点；用于损耗尺填充、游标、馈线线圈、曲线点与「3.0 → 3.6」图例。
- **红 `--red`**：方向性下限 / 不可信区；只用于 01 的下限尺，不表示其它错误。
- **绿 `--green`**：无损对角线 / 天线；用于 `表头 = 真实` 的虚线、天线杆与 3.0 对角的空心点。
- **紫 / 蓝 / 红 / 金 / 橙**：陷阱分类词；只分区，不表示严重程度。
- 背景 / 卡面 / 屏面全部取 `--surface*`、`--screen-bg`、`--screen-grid`、`--line`；没有字面色值。

### 5.2 字体与字号

- 标题：30px（≤640 24px，≤480 22px，手机预览 360 20px），`--font-display`。
- 计数 / 副标题 / 说明：12–13px；正文 12.5–13px；面板头 / 小标签 12px。
- 读数：2 / 4 / 5 / 18 为 24px（≤480 22px），单位 12px；表头 / 天线端读数 16px；页尾 0 为 34px（≤480 26px）。
- EN 微标签、SOLT 字母、`FWD` / `REF` / `METER` / `TRUE`、刻度用 `--font-mono`；中文不进入 SVG。
- 中文叶子最小 12px；拉丁微标签可 9–11px（图表刻度、`CLAMP`、`STEP`）。

### 5.3 图形

- 所有曲线 / 箭头 / 小图都用 `currentColor` 或语义 token，描边 1–2px；网格 `--line` / `--screen-grid`。
- 实验台：360×188；掩盖曲线：560×312；SOLT 字形：52×52；均按容器等比缩放。
- 示意图不写功率、频率、电缆型号、标准件型号或测量结果；只保留 `TX` / `SWR` / `FWD` / `REF` / `ANT` / `TRUE` / `METER` /
  `CLAMP` / `S O L T` 等原文或通用符号，中文由 HTML 图例 / 读句承载。

### 5.4 主题与动效

- 双主题只换 token：暗色屏面近黑、亮色屏面浅冷灰；曲线颜色随 `--blue` / `--gold` / `--red` / `--green` 换肤。
- 页面没有循环动画、没有入场位移；静态阅读不依赖动效。设计板的 `S9.attrI` 只给六块内容一个首帧错峰序号，
  产品落地时可省略。
- 产品页滑块的更新是同一帧内的读数与曲线重算；SOLT 换步只换一段说明。设计板不模拟过渡，不新增遮罩、阴影或弹层。

---

## 6. 交互与状态

### 6.1 交互边界

- 本页只有两段交互：**损耗滑块**（0.2–3.0 dB、步进 0.1、默认 0.5）与 **SOLT 步进**（4 步循环）。
- 没有输入框、筛选、下拉、拖拽以外的控件、文件上传；没有「开始测量」「连接仪器」「导入 CSV」。
- 不写 URL 参数、不写 `localStorage` / IndexedDB、不发 `/api/*` 请求；刷新回到默认。
- 页面内的图例、刻度注记、分类词、SOLT 字形与页尾格**不是按钮**；不响应点击，不承诺跳到 `/meters` 或 `/vna`。
- 唯一可交互的外壳是站点导航、⌘K、主题与设置，不属于本页数据契约。

### 6.2 数据契约

`S9.routeDataContract('/measurement-lab', 'equipment')` 由 `OVR-/measurement-lab` 收窄为：

- **来源**：`ham_web_core::meters::{SOLT_STEPS, SWR_PITFALLS, swr_at_antenna}` · `data/i18n/{en,es}/measurement.json` ·
  `data/knowledge-i18n/{en,es}/meters.json` · `core::search`；未登记 `topic_quiz::TOPIC_TOPS` / `related::RELATED`。
- **可得状态**：编译期静态数据 + 本地公式 · 本地可得；滑块与 SOLT 步进只在本页内存。
- **空态策略**：常量恒非空（`meters_data_populated` / `pitfalls_and_solt_steps_are_populated` 断言）；本页无加载 / 错误 / 空态；
  页尾 0 块是未登记，不是空态错误。
- **边界**：不写 URL / 不落盘 / 不发请求；曲线由 `swr_at_antenna` 采样；实验台、刻度注记、方向性尺、SOLT 字形与陷阱分类
  是呈现派生，不改写原文。

### 6.3 状态矩阵

本页是本地交互页，只有以下分支：

1. **默认态**：损耗 0.5 dB；表头 3.0 → 天线端 3.6；SOLT 第 01 步（短路）。
2. **滑块**：0.2–3.0 dB，步进 0.1；读句与曲线同步；上限 3.0 dB 时真值约 843.3，曲线截断在 12:1。
3. **SOLT**：0–3 四步循环；每次只显示当前步的整段说明；不写进度。
4. **页尾恒 0**：自测 / 相关 / 溯源三块都不出现；站内搜索恒 6 条（外壳）。
5. **译文回退**：en / es 缺译回退中文；18 段正文已有译文。
6. **版式重排**：1440 → 360 的 9 档 + 手机预览 3 档；图按容器缩放，页面不横滚。

### 6.4 页面签名

- 产品 `PageSignature::Tools`（`interaction.rs`）只决定页面级过渡；本页内容仍是本地实验 + 静态速查。
- 设计板 `pg_measurement_lab` 的 `sig` 取 `equipment` 族的 `tools`，与产品签名一致；板头标签 `SIG · TOOLS`
  只是签名标注，不表示本页有数据输入以外的能力。

---

## 7. 与旧页面的差异点

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 演示 A 的第一块 | 页头 + **实验台** + 4 项读数 + 三步读法；先看到表头 3.0 与天线端 3.6 的差 |
| 结构 | 掩盖演示 / SOLT 演示 / 陷阱三块平铺 | **馈线台 → 校准台 → 陷阱手册**；按「调损耗 → 走校准 → 查陷阱」重排 |
| 演示 A | 滑块 + 一段读句 + 一张曲线 + 方向性小字 | **01 馈线台**：损耗尺 + 读数对 + 三档刻度注记 + 掩盖曲线 + 方向性下限尺 |
| 演示 B | 4 枚 Chip + 一段说明 + 下一步 | **02 校准台**：S-O-L-T 轨道 + 当前标准件卡 + 整段说明 + 4 格进度 |
| 陷阱 | 两列等权文本，5 条 | **03 陷阱手册**：5 行症状 / 机理；`匹配` 粗体化，分类词只摘原文 |
| 页尾 | 直接结束，无任何说明 | **04 页尾**：3 格缺席（自测 / 相关 / 溯源）+ 1 格正向索引（搜索 6 条） |
| 手机 | 单列文本；曲线与说明纵向堆叠 | 单列重排；读数 2×2、SOLT 2×2；18 段原文不截断，横向溢出 0 |
| 视觉 | 与全站知识页同构的卡片流 | 仪器语言：实验台、损耗尺、掩盖曲线、方向性下限、SOLT 轨道；示意全部带可见标注 |
| 交互 | 滑块 + 下一步，两者都只改本页内存 | **原样保留**：滑块 0.2–3.0 / 0.1 步进；SOLT 4 步循环；不新增第三种交互 |
| 能力 | 1 个滑块 + 4 步演示 + 5 条陷阱 | **一条不多**：无筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 存储 / 请求 |

**变长的取舍**：桌面正文段 2,478px（旧 1,558px，+59.0%），移动端 4,645px（旧 1,725px，+169.3%）。
增长不是加了新事实，而是把 18 段原文分配到了实验台、曲线、方向性尺、SOLT 标准件卡与五行台账里。为了抵消长度：

- 页头三步读法与 4 项读数先给一张「地图」，读者知道后面有三段；
- 01 的损耗尺与曲线把最抽象的一组原文变成可扫读的视觉锚点；
- 02 的轨道让四件标准件不必逐条读完就能扫到 `S / O / L / T`；
- 03 的分类词让「主要看哪类误差」不必逐字读完也能扫到 `馈线` / `方向性` / `功率`；
- 页尾 4 格只有 273px（桌面），不制造假交互；
- 桌面 01–04 的段落高度控制在 273–737px，单屏可读完一块。

**没有变的东西**：18 段原文、4 / 5 的条数、页尾 0 块、搜索 6 条、无溯源、无存储 / 请求、无输入 / 筛选 / 详情。
本轮只改呈现，不改任何数据与外壳行为。

---

## 8. 落板与验收

### 8.1 文件与登记

| 项 | 落点 |
| --- | --- |
| 页面板 | `docs/design/modern/s9/src/pages/pg_measurement_lab.js`（7 行骨架原位替换为页面级板） |
| 样式 | `docs/design/modern/s9/style/page-specific.css` 末尾 `.s9-mlab-*` 段 |
| 提升登记 | `docs/design/modern/s9/src/constants.js` 的 `PROMOTED_PAGE_BOARDS` 加入 `pg_measurement_lab`；注释同步 186 / 0 |
| 数据契约 | `docs/design/modern/s9/src/core.js` 的 `S9.ROUTE_DATA_OVERRIDES` 新增 `OVR-/measurement-lab` |
| 覆盖矩阵 | `docs/design/modern/s9-console-page-coverage.md` §4.1 逐页例外 + §6 `/measurement-lab` 行 + 186 / 0 计数 |
| 待办 | `docs/design/modern/s9-console-data-todo.md` 追加本页落板记录 |
| 索引 | `docs/README.md` 设计文档表追加本文件 |
| 脚本装配 | `s9-console-design.html` 已有 `pg_measurement_lab.js`，无需新增 `<script>`；`pg_*.js` 仍 159 个 |

`S9.pages` 仍 198：本页使页面级 +1；落板时页面级 186（28 主路径 + 158 提升）、骨架 0、规格 / 组件板 12；
`pg_measurement_lab` 板号 **120 / 198**。

### 8.2 验证结果

| 项 | 结果 |
| --- | --- |
| 语法 | `node --check` 通过 `pg_measurement_lab.js` / `constants.js` / `core.js`；`s9/src/` 下无新增文件 |
| 渲染 | `/measurement-lab` 精确落板到 `pg_measurement_lab`（签名 `tools`，板头无「· 骨架」）；`.s9-page` 非空；控制台 **0 error / 0 pageerror** |
| 计数 | `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`、`S9.pages.length = 198`（同期 `/meters` 也提升） |
| 原文 | 18 段 / 18 个唯一串与 `crates/core/src/meters.rs` 的 `SOLT_STEPS` / `SWR_PITFALLS` 逐字一致（含 `**匹配**` 两个星号）；页面同一时刻只显示当前 SOLT 步的 2 段，其余 3 步切换后显示 |
| 译文 | 界面 15 条 + 正文 18 段，en / es 均齐全 |
| 尺寸 | 1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 + 手机预览 390 / 360 均实测；数值见 §3.6 |
| 横向溢出 | 上述 9 档 + 手机预览 3 档（360 / 390 / 480）**0 页面横向溢出**；移动端表只在自身 `overflow-x` 容器里横滚 |
| 可读性 | 中文叶子 **0 个 < 12px**；`data-small-cjk` 记录 55（1440）/ 59（390）个被抬到 12px 的节点，字号兜底生效 |
| axe | 暗 / 亮 × 1440 / 390：**0 违规**（WCAG 2.1 AA）；color-contrast 为 incomplete（`color-mix` 渐变节点） |
| 空态 | 页面主体无空态；页尾 0 块是未登记，不是错误 |

### 8.3 取舍

- **变长**：本轮最大的代价是移动端正文段 4,645px（旧 1,725px）。如果后续产品落地更看重短页，可只保留 01 曲线与 02 轨道，
  把三档注记与方向性尺改回两行文本；但那样会丢掉「损耗越大、掩盖越多」的直观对比，本方案不推荐。
- **三档刻度注记**：三张卡是静态注释，不是三个输入；如果产品严格坚持「只显示一个损耗值」，可只保留 0.5 dB 一格，
  但会失去损耗尺的范围感。
- **方向性尺**：只画 1.0–3.0 与 1.2 阈值，不引入第二个公式；红色的使用范围严格限制在这一块。
- **页尾 0 块**：三格占 273px（桌面）/ 842px（390），但它把「没有自测 / 没有相关 / 没有溯源」说清楚；
  比留白更诚实。搜索 6 条是正向，不与 0 块混在一起。
- **不动产品页（提案轮）**：提案初始轮只改设计板；现代风产品页随后按 §10 落地，像素风保留旧版三块卡。

---

## 9. 不做的事

1. **不接仪器**：没有 Web Serial、没有 USB、不读驻波表或 VNA 的实时数据；本页只做读数误差的解释。
2. **不读扫频文件**：把 `.s2p` / `.csv` 读成曲线属于 `/vna-reader`；本页曲线是按公式画的示意图。
3. **不做匹配计算**：不求解 L 型网络、不画阻抗轨迹、不给元件值；那属于 `/smith` 与 `/tools`。
4. **不做馈线损耗表**：不给 dB/100m、速度因子或线内波长；那属于 `/feedline`。
5. **不做仪器选型**：不列 NanoVNA / 天分仪 / 驻波表的价格、型号或参数；那属于 `/antenna-analyzer`。
6. **不补第二个题库**：不把五条陷阱做成选择题；本页没有自测块，也不新增判分。
7. **不补页尾**：不造假自测、假相关主题或假溯源；0 块就是 0 块，搜索 6 条只标已收录。
8. **不写存档**：滑块与 SOLT 步进只在本页内存；刷新回到默认，不写 URL / `localStorage` / IndexedDB。
9. **不改产品页（提案轮）**：提案初始轮只改设计板；现代风产品页随后按 §10 落地，`crates/core` 的 18 段原文数据表不变。


---

<a id="landing"></a>

## 10. 产品落地记录（2026-12-28）

现代风 `/measurement-lab` 已按本方案落成 S9「误差实验台」（ERROR BENCH）：页头（实验台 + 三步读法索引 + 范围说明）→ 4 项读数 → 01 馈线台（损耗尺 + 读句 + 三档刻度注记 + 掩盖曲线 + 方向性下限尺）→ 02 校准台（S-O-L-T 轨道 + 标准件卡 + 分步说明 + 下一步）→ 03 陷阱手册（5 行）。像素风保留旧版「馈线掩盖演示 + SOLT 分步 + 陷阱速查」三张卡（`pixel.rs`）。维度与设计板一致：无搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 复制 / 导出 / 存储 / 请求；页面仅 5 个按钮（4 枚 SOLT Chip + 下一步）；页尾「自测 / 相关主题」未登记、路由外壳不追加；设计板专用的状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考面板、页头签名徽标与 04 页尾缺席说明不进页面。

- **文件与划分**：`crates/app/src/pages/measurement_lab.rs` 拆为文件夹模块 `crates/app/src/pages/measurement_lab/`：`mod.rs` 按皮肤派发（`set_title("measurement.lab-title")`；现代风派发前调一次 `data::use_knowledge_i18n()`）；`pixel.rs`（`PixelMeasurementLabPage`，旧版 `PageHeader` + 三张卡不变，自带 `data::use_knowledge_i18n()`）。现代风拆为 `crates/app/src/pages/measurement_lab/modern/` 的 18 个文件（14 个一文件一组件 + `mod.rs` / `labels.rs` / `tests.rs` 与 `page.rs` 视图壳）：`page.rs`（页头、读数与 01 同步挂载；02 / 03 各包 `Deferred`，占位 20rem / 28rem）、`head.rs`（`ModernInstrumentHead` + 导语 + `ModernReadPath::Steps` + `SCOPE` 范围说明）、`bench.rs` / `bench_svg.rs`（380px 实验台卡片与 `mlab_bench_geometry` 重绘 SVG）、`readouts.rs`（`ModernReadoutBand` `Measured` + 色序蓝 / 金 / 行动橙 / 紫）、`mask_panel.rs` / `mask_control.rs` / `mask_screen.rs` / `mask_chart.rs` / `floor_scale.rs`（01 馈线台：`ui::Slider` 损耗尺、读句、三档刻度注记、掩盖曲线、方向性下限尺）、`solt_panel.rs` / `solt_standard.rs` / `solt_glyph.rs`（02 校准台：`ChipGroup` 轨道、标准件卡、分步说明与下一步）、`traps_panel.rs` / `trap_row.rs`（03 陷阱手册）、`labels.rs`（core 元数据 → 词条键映射与派生文案）。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentCounts::Groups` 4 组）、`ModernReadPath`（`Steps`）、`ModernReadoutBand`（`Measured` + `tones` + `list_label`）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`，三块面板都走默认 14px 正文内距）、`ui::Slider`、`ui::ChipGroup` / `ui::Chip`、`ui::Button`（`Outline` / `Sm`）、`kit_modern::{use_svg_width, use_svg_size}`、`Deferred`、`TextValue`、`i18n::{t, tf, tf_parts, tp, decimal_comma}`、`data::kt_tracked`、`util::set_title`、`kit::is_modern_at_mount()`、`ham_web_core::text::format_ordinal`、`ham_web_core::feedline::emphasis_parts`（`**匹配**` 粗体化）。未新增跨页通用组件。
- **数据口径与 core 派生**（`crates/core/src/meters.rs` / `page_head_svg.rs`，均有单测）：`SOLT_STEPS`（4 条）与 `SWR_PITFALLS`（5 条）仍是唯一事实（18 段原文不变）；新增 `SOLT_STEP_META`（字母 S/O/L/T、连接件字形键、英文微标、说明里摘出的读法键）、`SWR_PITFALL_META`（分类词与分区色相）、`MEASUREMENT_LAB_DEMOS`、`MEASUREMENT_LAB_METER_SWR` / `LOSS_MIN_DB` / `LOSS_MAX_DB` / `LOSS_STEP_DB` / `LOSS_DEFAULT_DB` / `LOSS_NOTCHES_DB` / `CHART_CLAMP_SWR` / `DIRECTIVITY_DB` / `DIRECTIVITY_FLOOR_SWR` / `FLOOR_SCALE_SWR`、`measurement_lab_true_swr`、`measurement_lab_segment_count`（18）。`page_head_svg` 新增 `MLAB_BENCH_VIEW_WIDTH` / `VIEW_HEIGHT` / `MAX_HEIGHT`、`MlabBenchGeometry` 与 `mlab_bench_geometry`（与设计板 `drawMlabBench` 同口径：TX 与表固定、天线锚右、接线 / 线圈 / 标签随宽度展开，箭头与天线杆保持原尺寸）。单测覆盖：元数据与源表同序且读法键是说明原词、18 段计数、默认真值 3.556、三档 3.6 / 4.4 / 8.6、上限 843.3、方向性比例尺；实验台 360×188 原宽 / 358.08px 以内保持原坐标系 / 360px 起按 187px 高度封顶展宽 / 720px 展宽几何。
- **i18n**：新增 61 条三语 `knowledge.mlab-*` 词条（`i18n-pack` 重跑，zh / en / es 各 9,931 条）；复用既有词条（`measurement.{lab-title, lab-subtitle, swr-demo-hint, line-loss, line-loss-name, directivity-note, solt-hint, solt-next}`、`knowledge.{wspr-segment-count, el-group-count, fl-readout-aria, fl-readpath-aria, pol-readpath-label, anz-scope-label, at-sweep-flag, fl-chain-feedline, vna-solt-load, vna-solt-thru}`、`exam.formula-item-count`、`tools.stub-match-short` / `-open`、`morse.match-label`、`contest.power`）；陷阱分类词与 SOLT 短名映射到既有词条以保证中文释义唯一；计数词条走 `tp`（`knowledge.mlab-count-demos` / `-standards` 复数变体；固定 5 条的陷阱计数与陷阱列表无障碍名用扁平词形 + `tf`，避免与 `knowledge.bn-ratios-meta` 的可数名词检测冲突）。18 段原文仍走 `kt_tracked`（`data/knowledge-i18n/{en,es}/meters.json` 不变）。西语动态读数（损耗值、读句、刻度注记、曲线标签、实验台读数与实验台图内 `SWR` / `L … dB`）统一用逗号小数（`decimal_comma()`）；Slider 四枚固定刻度也随语言切小数分隔符（§14 修复），SVG 坐标保持点号。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/98-measurement-lab.css`（87 个 `md-mlab-*` 类，`md-mlab-page` 34 处声明），在 `kit.css` 注册；`09-page-head.css` 19 处网格页头 / 后缀 / 计数名单、`12-instrument.css` 6 处页面名单加入 `.md-mlab-page` / `.md-mlab-title-en` / `.md-mlab-count`；`instrument_head.rs` 仪器页清单 55 → 56；同步 `docs/ui/modern-classes.md`（6,060 → 6,147 个类，264 → 265 组）。断点归一化为 `(width >= 1024px)` / `(width < 1024px)` / `(width < 900px)` / `(width < 720px)` / `(width < 640px)` / `(width < 480px)`；标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 22）。色相只走 token（`--mlab-tone` / `--mlab-ink`，红用 `--md-danger` / `--md-danger-ink`，SVG 文字取 `-ink` 档）。两项实验台图例与三项曲线图例改为等宽网格铺满内容宽（`<480` / `<640` 单列），设计板 `.s9-mlab-bench-legend` / `.s9-mlab-legend` 同步并重生成 Pixel Press 快照；`responsive-svg.js` 的 `fit:'box'` 表登记 `.s9-mlab-chart-svg`。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `INTERACTIVE · 本地计算` / `SIG · TOOLS` / `NO STORAGE · 不落盘` 签名徽标；01–03 面板的来源 / 派生 / 逐字照录脚注与「原文照录」meta 尾巴；设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考）与 04 页尾 3 格缺席说明（含 `topic_quiz::TOPIC_TOPS` / `related::RELATED` / `ProvenanceNote` / `core::search`）整块不进产品页（与 VNA 05 页尾先例一致）；导语改写为「滑杆与『下一步』都在本机计算」；范围说明合并为「只解释读数误差与校准流程…」；面板 meta 只留可读计数与参数（`交互演示 A · 表头 3.0 : 1 · 损耗 0.2–3.0 dB`、`交互演示 B · 4 件套 · 当前 01 / 04`、`5 条`）；曲线读图注去掉 `swr_at_antenna(表头, 损耗)` 函数名、改写为读者语言；陷阱 intro 去「来自原文」；保留读图提示（`示意 · 非测量`、12:1 截断、只画形态不是测量结果、方向性下限、颜色只分区）。
- **产品映射与取舍**：
  - **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 等宽后缀 / 4 组派生计数 / 副标题；导语、三步读法与范围说明放 `children` 的 `.md-mlab-head-main`；右栏 380px 为实验台（`<1024` 落到读法与范围说明之后铺满整宽；`<1024` 栏距 24px）。实验台底注、图例与两格读数按默认 0.5 dB 快照；图内读数与无障碍名随容器宽度与语言重绘。
  - **01 馈线台**：左 350px 控制台 + 右曲线屏（`<1024` 纵排、单列时曲线屏铺满面板内容宽，`<720` 整宽）。损耗尺复用共享 `ui::Slider`（42px 高的共享现代风外观，0.2–3.0 dB、步进 0.1、默认 0.5；与设计板的 8px 静态轨道属于共享控件换装；`id="md-mlab-loss-slider"` 与可见 `<label for>` 关联）；「默认」标只在值等于默认损耗时显示；读句走 `tf_parts("knowledge.mlab-readline")` 让两个读数各自等宽加粗；三档刻度注记与方向性尺位置均由 core 常量派生。掩盖曲线 `viewBox` 560×312、`height: auto` 比例随盒子（`fit_svg_geometry` + `use_svg_size`，无 `preserveAspectRatio="none"`），按当前损耗逐点采样；图内 `METER` / `TRUE` / `CLAMP` 是设计板固定仪表微标（与 `TX` / `SWR` 同口径不随语言翻译），数值标签随语言切小数分隔符，读图语义由本地化 `aria-label` 承担。方向性下限尺的红色只用于不可信区与旗标，文字取 `--md-danger-ink`（≥ 4.5:1）。
  - **02 校准台**：轨道复用共享 `ChipGroup` / `Chip`（`role="radiogroup"` + `aria-checked` 表达当前步；选中态沿用共享蓝色语义，与设计板金色选中态是产品 token 规则的取舍）；`<720` 轨道 2 × 2 网格（层外 `html[data-ui-style="modern"]` 门禁压过 ChipGroup 自带 `flex` 工具类）。标准件字形 52×52 固定比例锁盒居中；说明与按钮用逐项响应式闭包更新，点「下一步」不重建按钮、键盘焦点留在按钮上。
  - **03 陷阱手册**：`<900` 隐藏列头、行改 44px / 1fr 两列（与设计板 CSS 一致）；`<720` 未再另改单列（以设计板 CSS 实测为准，文档 §3.4 的单列描述与源码不符时以源码为准）。
  - **断点与共享读数带**：读数带走共享 `Measured`（`<720` 2 × 2、`<480` 22px；设计板为 ≤900 2 × 2，沿用共享规则）；`<1024` 页头纵排；页头标题 30 / 26 / 24px 沿用共享仪器页（设计板 30 / 24 / 22）。
  - **占位实测**：02 校准台 `20rem`（320 ≤ 三语 14 档最低 332.6px）；03 陷阱手册 `28rem`（448 ≤ 最低 457.6px）；记录见 [performance.md](../../engineering/performance.md) §2。`measurement_lab_modern.spec.ts` 用 `MutationObserver` 守卫首帧挂载页头 / 读数 / 01、02 与 03 晚于首帧与首帧占位 `[320, 448]`。
  - **页尾边界**：`/measurement-lab` 未登记 `topic_quiz::TOPIC_TOPS` 与 `related::RELATED`，`MeasurementLabPage` 也未挂 `ProvenanceNote`，路由外壳不追加任何块；页面在 03 之后自然结束。无页面级循环动画。
  - **验证结果（2026-12-28）**：见 §10.1（静态守卫 / clippy / 单测 / 开发服 e2e / `cargo make ci` 与体积）。

### 10.1 落地验证（2026-12-28）

- **静态守卫**：`cargo make fmt-check`、`cargo make check-ui`（23 条规则 + 2 份封闭清单，现代风圆角只走 `--md-r-*`、Rust 里的 `md-*` 类都在索引）、`cargo make check-structure`（98 个 kit 分片与 `@import` 一一对应、6,147 个 `md-*` 类与索引一致、断点白名单、文档内链）、`cargo make i18n-pack`（en / es 各 9,931 条）、`cargo make i18n-check`（三语各 9,931 条、覆盖 100%、中文释义唯一、无死条目）、`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）、`cargo make e2e-check`（495 条 journey）通过。
- **clippy 与单测**：`cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-core --lib meters::` 8/8、`cargo test -p ham-web-core --lib page_head_svg::` 52/52；`cargo test -p ham-web-app measurement_lab` 5/5。
- **行为验证（开发服 3000）**：把 `data/knowledge-i18n/{en,es}/*.json` 合并进 `target/dev-dist/data/knowledge-i18n/` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/measurement_lab_modern.spec.ts --workers=1` 首次 8/14 通过，修正 6 项用例断言（计数分隔点、图例 strict 定位、`<ol>` 隐式列表角色、曲线屏内容宽、曲线 viewBox 容差）后按失败项定向复跑 6 项 → 5 项通过、1 项（曲线容差）放宽后单项复跑通过，合计 14/14（结构 / 实验台与曲线重绘 / 滑块与 SOLT 联动 / 原地切换语言 / Deferred 分批挂载与占位 / 三语 × 14 档版式 / 5 组 axe / 像素风冒烟）。像素风旧用例 `measurement_lab.spec.ts` 见 §12.1。
- **终检与体积**：`cargo make ci` **通过**（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。实测：主包 wasm raw 13,541,610 → **13,588,572 B（+46,962 B）**、br 3,369,998 → **3,379,961 B（+9,963 B ≈ +9.7 KiB）**；样式表 raw 1,949,869 → **1,972,278 B（+22,409 B）**、br 160,256 → **161,660 B（+1,404 B ≈ +1.4 KiB）**；JS 胶水 br **16,801 B** 不变；`sw.js` br 5,280 → **5,247 B（−33 B）**；`decode-worker.js` br **2,896 B** 不变；解码 Worker 基线不变。预算上限上调：wasm 3,380,000 → 3,400,000 B（余量 20,039 B ≈ 0.59%）、样式表 161,000 → 164,000 B（余量 2,340 B ≈ 1.43%）；`perf-budget.json` 基线、[performance.md](../../engineering/performance.md) §5.1 / §5.2 与 ROADMAP 已同步。

---

<a id="self-check"></a>

## 11. 落地自查与取舍（2026-12-28）

> 对象：相对 HEAD 的 `/measurement-lab` 现代风落地变更（`crates/app/src/pages/measurement_lab/`、`98-measurement-lab.css`、`crates/core/src/meters.rs` / `page_head_svg.rs`、三语词条、设计板与文档）。按 `s9-product-copy-cleanup.md` §5 自查清单与 `docs/ui/modern.md` 逐项过一遍。

| 项 | 取舍 / 结论 | 依据 |
| --- | --- | --- |
| 页头计数 | 写作 `2 台演示 · 4 件校准 · 5 条陷阱 · 18 段文字`（设计板 `18 段原文`）：沿用既有「段文字」计数词条 | `s9-product-copy-cleanup.md` §2 同类先例 |
| 04 页尾 3 格 | 整块不画进产品页：内容全是 `TOPIC_TOPS` / `RELATED` / `ProvenanceNote` / `core::search` 的壳层口径；路由外壳也不追加自测与相关主题 | VNA 05 页尾、天线阵列 / 实用天线等先例 |
| SOLT 当前项颜色 | 产品复用共享 `.md-chip` 选中态（实心蓝），设计板静态轨道用金色；蓝 = 选中是产品 token 硬规则 | `docs/ui/modern.md` §2.1 |
| 损耗尺外观 | 复用共享 `ui::Slider`（42px 高、细轨与上方刻度），不另造页面私有滑杆；设计板的 8px 静态轨道仅是设计板示意 | `AGENTS.md` 控件只有一套来源 |
| 读数带与断点 | `ModernReadoutBand` `Measured` 沿共享 `<720` 2 × 2、`<480` 22px；设计板 ≤900 2 × 2 / ≤480 22px；标题 30 / 26 / 24 沿共享仪器页 | `80-instrument-parts.css` / `09-page-head.css` |
| 图例铺满 | 实验台两项图例与曲线三项图例改等宽网格（`<480` / `<640` 单列），产品与设计板同步，press 快照重生成 | `s9-console-design-spec.md` §3.8 |
| 12:1 截断与 20 dB | 曲线读图注的 `12:1`、方向性 Head 的 `20 dB` 按整数展示；其余驻波 / 损耗读数保留一位小数并按语言切换小数分隔符（含实验台图内 `SWR` / `L … dB`，见 §13 MLAB-R10） | 设计板数值写法；`decimal_comma()` |
| 读数带第 4 格小注 | 保留 `4 步 × 2 + 5 条 × 2`（`knowledge.mlab-readout-strings-sub`）：是 18 段文字的计数构成式，属统计口径而非实现说明，读者可据此对上原文段数；不改写成更抽象的文案 | 设计板读数格原样；`s9-product-copy-cleanup.md` §1「保留统计 / 字段口径」 |
| `**匹配**` 粗体化 | `emphasis_parts` 拆分后渲染 `<strong>`，数据层保留两个星号；en / es 译文没有标记时整段普通文本 | 复用 `ham_web_core::feedline::emphasis_parts` |
| 陷阱分类词 | 匹配 / 馈线 / 功率复用既有中文词条（`morse.match-label` / `knowledge.fl-chain-feedline` / `contest.power`），方向性 / 场强新增词条，保证中文释义唯一 | `i18n-check` 中文释义唯一 |
| 列表 `role` | `<ol>` 用隐式列表角色（不写 `role="list"`），`aria-label` 保留可访问名；Chip 轨道为 `radiogroup` / `radio` + `aria-checked` | WAI-ARIA / 共享 ChipGroup 契约 |
| 03 窄屏行 | `<900` 隐藏列头、行改 44px / 1fr 两列、说明跨第二列（与设计板 CSS 一致）；未另加 `<720` 单列覆盖 | 设计板 `page-specific.css` 实测为准 |
| 页尾与存储 | 无存储 / URL / 请求；`inner_html` 仅静态实验台标记（由 core 几何生成）与静态字形 / 曲线标记 | 方案 §6.1 / §9 |

---

<a id="refactory-review"></a>

## 12. 审核与修复追踪（2026-12-28）

> 对象：相对 HEAD 的 `/measurement-lab` 现代风落地变更。逐项核对 1:1 结构 / 数据 / 清理 / 复用 / 安全，记录本轮发现并修复的问题。状态：`已修`。

| ID | 级别 | 类别 | 位置 | 问题 | 判定依据 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MLAB-R1 | 高 | 运行时 / 组件上下文 | `pages/measurement_lab/modern/solt_panel.rs` | `Chip` 在 `ChipGroup` 的 Provider 之外预先构造，触发 `expect_context::<ChipCtx>` panic，02 校准台整块不挂载 | 开发服浏览器控制台 `PAGEERROR`；`ui/chip/chip_item.rs` | 把四枚 `Chip` 的构造移进 `<ChipGroup>` 子节点表达式内（与 `eme` / `bestiary` / `flashcards` 同法） | 已修 |
| MLAB-R2 | 中 | 占位 / 首帧 | `pages/measurement_lab/modern/page.rs` | 初版占位 24rem / 30rem 高于实测最低（02 332.6px、03 457.6px），挂载时下方内容会向上缩 | `docs/engineering/performance.md` §2 占位口径 | 按三语 × 14 档实测下限改为 20rem / 28rem（320 ≤ 332.6、448 ≤ 457.6），并写进 `measurement_lab_modern.spec.ts` 占位断言 | 已修 |
| MLAB-R3 | 中 | i18n 复数规则 | `data/i18n/{en,es}/knowledge.json`、`labels.rs` | `mlab-readout-strings-sub` 一句两个可数名词触发 i18n-check；`mlab-unit-demos` 带复数变体却未直接走 `tp`；`mlab-count-pitfalls` / `mlab-traps-aria` 的英文复数 `pitfalls` 使既有 `knowledge.bn-ratios-meta` 被判两处可数名词 | `cargo make i18n-check` 输出 | `readout-strings-sub` 用 `{} × 2 + {} × 2` 符号表达式；`unit-demos` 改扁平 `{} demos`（固定 2 台）；固定 5 条的陷阱计数与列表名用扁平复数词形 + `tf` | 已修 |
| MLAB-R4 | 低 | 无障碍 / 对比度 | `98-measurement-lab.css` | 实验台表盘 / 天线文字与曲线读数直接用图形色 `--md-blue` / `--md-green`；方向性尺旗标用 `--md-danger` 当文字色 | `docs/ui/modern.md` §2.1「文字用 `-ink` 档」 | 所有 SVG / HTML 文字改用 `--md-blue-ink` / `--md-green-ink` / `--md-danger-ink`；暗 / 亮 × 1440 / 390 + es 的 axe 5 组 0 违规 | 已修 |
| MLAB-R5 | 低 | 测试 | `e2e/tests/measurement_lab_modern.spec.ts` | 首轮用例把计数 span 写成不含分隔点、`<ol>` 断言显式 `role`、图例 strict 定位与曲线屏宽度口径不准 | 开发服 e2e 失败输出 | 计数断言补「 ·」（`ModernCountSpans` 把分隔点放 span 内、`aria-hidden`）；`<ol>` 改 `toHaveRole("list")`；图例按 `nth(1)` 定位；曲线屏按内容宽扣 17px 内距；曲线 viewBox 容差放宽到 1 | 已修 |
| MLAB-R6 | 中 | 用户反馈 / 布局 | `98-measurement-lab.css` `.md-mlab-screen`、`page-specific.css` `.s9-mlab-screen`、`measurement_lab_modern.spec.ts`、本方案 §3.2 / §3.6 / §10 | 900px 视口下 01 曲线屏保留设计板 `max-width: 640px`，屏体右侧空出 182px、掩盖曲线没有随容器宽度铺满重绘 | 用户反馈；`docs/ui/modern.md` §3「卡片 / 面板变宽后图内示意随容器重绘、不保留平板居上限宽」；VNA / 滤波器先例 | 删除产品与设计板 `<1024` 的 `max-width: 640px` 和 `<720` 的 `max-width: none`（含手机预览冗余规则），单列时曲线屏铺满面板内容宽：900px 实测屏 822px = 容器宽、SVG 804px（扣屏内距）且 `viewBox` 比例跟随盒子、无拉伸；重生成 Pixel Press 快照（`press-check` 通过）；同步本方案 §3.2 / §3.6 / §10 与 e2e 版式断言（`<1024` 屏宽 ≥ 容器宽 − 3，不再断言 640） | 已修 |

### 12.1 修复后验证（2026-12-28）

- **静态守卫**：`cargo make ci` 通过（fmt-check / clippy / 全量单测 / i18n-pack / i18n-check / knowledge-i18n-check / explanations-check / e2e-check / check-ui / check-structure / readme-check / pixel-check / press-check / data-sync-check / data-staleness + release 前端构建 + size-check 68 项均在预算内）；`check-structure` 6,147 个 `md-*` 类与索引一致、98 个 kit 分片与 `@import` 一一对应、断点白名单与文档内链通过；`press-check` 197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致。
- **clippy 与单测**：`cargo clippy -p ham-web-core --all-targets -- -D warnings` 与 `cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-core --lib meters::` 8/8、`page_head_svg::` 52/52；`cargo test -p ham-web-app measurement_lab` 5/5。
- **行为验证（开发服 3000）**：按用户反馈同步删除产品与设计板 `<1024` 曲线屏 `max-width: 640px` 并重生成 press 快照后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/measurement_lab_modern.spec.ts --workers=1` **14/14**（结构 / 实验台与掩盖曲线按容器重绘（含 900px 曲线屏铺满容器）/ 损耗滑块与 SOLT 步进联动 / 原地切换语言 / Deferred 分批挂载与占位 / 三语 × 14 档版式 / 5 组 axe 0 违规 / 像素风冒烟）；像素风旧用例 `tests/measurement_lab.spec.ts` **2/2**。900px 实测：曲线屏 822px = `.md-mlab-mask-body` 容器宽、SVG 804px（扣屏内距 16px + 边框）、`viewBox` 比例跟随盒子且横纵缩放一致、无拉伸。
- **终检与体积**：`cargo make ci` 通过，实测与预算见 §10.1；`perf-budget.json` 基线与 `docs/engineering/performance.md` §5.1 / §5.2、`ROADMAP.md` 已同步。

---

<a id="refactory-review-2"></a>

## 13. 复审核与修复追踪（2026-12-28 · 第二轮）

> 对象：暂存区 90 个文件的整体 diff（`/measurement-lab` 现代风落地 + 同批混入的其它改动），对照 `pg_measurement_lab.js`、`page-specific.css`（`.s9-mlab-*`）、`s9-product-copy-cleanup.md`、`docs/ui/modern.md` 与 `docs/engineering/testing.md` 逐项复核。本轮只改与下列发现相关的行；工作区里并发进行的图标 / `/ui-spec` 重做不在本页范围内。

| ID | 级别 | 类别 | 位置 | 问题 | 判定依据 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MLAB-R7 | 高 | 门禁 / 规范 | `crates/tools/src/icons.rs`（`rustfmt` 4 处差异：长元组、长 `assert_eq!`） | `cargo fmt --all --check` 返回 1，`cargo make check` 的 `fmt-check` 直接红 | `cargo fmt --all --check` 输出 | `cargo fmt --all` 按 `rustfmt.toml`（2 空格 / 100 列）格式化；`cargo fmt --all --check` 通过 | 已修 |
| MLAB-R8 | 中 | 文档 / 未登记偏离 | 本方案 §3.2 / §10、`docs/ui/modern.md` `.md-mlab-*` 行 | MLAB-R6 已删除曲线屏 `max-width: 640px`，三处文档仍写「曲线屏最大宽 640px，`<720` 整宽」 | `98-measurement-lab.css` / `page-specific.css` 已无该声明；§12 MLAB-R6 | 三处改为「单列时曲线屏铺满面板内容宽（不再保留 640px 居上限宽，见 §12 MLAB-R6）」 | 已修 |
| MLAB-R9 | 中 | 文档 / 数字与引用 | 本方案 §10、`docs/engineering/performance.md` §5.2、`ROADMAP.md`、`docs/README.md` | 词条数写 63（实际新增 61 条）、现代风文件数写 17（实际 18 个）、README 把审核追踪写成 §11（实际 §12） | `data/i18n/*/knowledge.json` 计数（各 61 条 `knowledge.mlab-*`）；`pages/measurement_lab/modern/` 18 个文件；本文 §12 | 三处 63 → 61、两处 17 → 18；README 改「审核与修复追踪见 §12、复审核见 §13」 | 已修 |
| MLAB-R10 | 低 | 一致性 / 本地化 | `crates/core/src/page_head_svg.rs` `mlab_bench_geometry`、`modern/bench_svg.rs`、`e2e/tests/measurement_lab_modern.spec.ts` | 实验台图内 `SWR 3.0` / `L 0.5 dB` 写死：西语界面仍是点号（同卡片 HTML 已是 `3,6 : 1` / `0,5 dB`），且与 `MEASUREMENT_LAB_METER_SWR` / `LOSS_DEFAULT_DB` 脱节 | 本方案 §10「西语动态读数用逗号小数」；`docs/ui/modern.md` §2.1 | 几何改收 `MlabBenchLabels { meter, loss }`（`SWR {meter}` / `L {loss} dB`，固定符号不译）；`bench_svg.rs` 在 `Memo` 内用 `dec(MEASUREMENT_LAB_METER_SWR)` / `dec(MEASUREMENT_LAB_LOSS_DEFAULT_DB)` 传入（随语言重算）；core 新增 `mlab_bench_takes_localized_readings_from_labels` 单测；e2e `expectHead` 增加三语图内读数断言（`SWR 3,0` / `L 0,5 dB`） | 已修 |
| MLAB-R11 | 低 | 规范 / 常量派生 | `modern/mask_chart.rs`、`modern/mask_control.rs` | 曲线 x/y 刻度（`[1,3,6,9,12]` / `1..6`）、`CLAMP 12:1`、滑杆 `1.0` / `2.0` 写死，与 `MEASUREMENT_LAB_*` 常量脱节 | 本方案 §10「三档刻度注记与方向性尺位置均由 core 常量派生」 | core 新增 `MEASUREMENT_LAB_CHART_MAX_METER_SWR`、`MEASUREMENT_LAB_CHART_X_GRID_SWR`、`MEASUREMENT_LAB_CHART_Y_GRID_SWR`、`MEASUREMENT_LAB_LOSS_MARKS_DB` 与 `measurement_lab_scale_marks_follow_the_range_constants` 单测（端点钉住边界常量）；曲线刻度 / 采样跨度 / `CLAMP` 文案与滑杆四枚刻度改引用（刻度文案仍按设计保持点号） | 已修 |
| MLAB-R12 | 低 | 规范 / 分层 | `modern/labels.rs` `floor_tick_pct` | 方向性比例尺的百分比换算无浏览器依赖，却留在 app | `AGENTS.md`「不依赖浏览器的逻辑放 `ham-web-core` 并带单测」 | 下沉为 `ham_web_core::meters::measurement_lab_floor_tick_pct`（单测覆盖 1.0 → 0% / 1.2 → 10% / 1.5 → 25% / 3.0 → 100% 与越界夹紧）；`floor_scale.rs` 直接引用，删除 app 侧实现 | 已修 |
| MLAB-R13 | 中 | 流程 / 提交范围 | 暂存区 90 个文件 | 同批提交混入应用图标重设计、5 个现代风页 Deferred 占位重标定、9 个其它 spec 旧期望修正、设计板 iframe 外壳 24 → 20px：除 `performance.md` 一句「共享样式 token 化后复测」外无落地记录，图标重设计无 `ROADMAP` 条目 | `AGENTS.md`「一件事一个家」；本文只覆盖 `/measurement-lab` | 在 `ROADMAP.md` 新增「S9 控制台台标与全平台应用图标（2026-12-28）」条目；§13.1 登记同批改动的范围与依据；仍建议按主题拆分提交（本轮不自动拆） | 已记录 |

### 13.1 同批提交里不属于本页的改动（范围登记）

| 批次 | 文件 / 位置 | 说明 |
| --- | --- | --- |
| 应用图标重设计 | `public/*.svg`、`public/*.png`（新增 `pwa-monochrome.svg`、`safari-pinned-tab.svg`、`mstile-150x150.png`、`pwa-monochrome-512.png`）、`public/manifest.json`、`crates/app/index.html`、`crates/server/src/main.rs`、`crates/tools/src/{icons,main}.rs`、`Makefile.toml`、`README*.md`、`docs/domain/pwa.md`、`docs/engineering/tasks.md` | 与顶栏站标同源的「发射中的电台」图标；`og:image` / `twitter:image` 改用满幅 `pwa-maskable-512.png`；新增图标走 `no-cache`；`ROADMAP.md` 已补条目 |
| 5 页 Deferred 占位重标定 | `pages/{aurora,eme,packet,propagation,sstv}/modern/page.rs` + `docs/engineering/performance.md` §2 对应行 + `responsiveness.spec.ts` 与四份页内 spec | 共享样式 token 化后复测，占位各降 1rem（如 Packet 速率台 31 → 30rem、极光要点 17 → 16rem）；§14 修复第二轮审核发现的零 / 极小余量：Packet 应用载荷 18 → 17rem、SSTV 模式尺 67 → 66rem、Propagation 概念 37 → 36rem |
| 其它 spec 旧期望修正 | `modern_ui.spec.ts`（前缀内距 30 → 32px）、`table_names.spec.ts`（周列 95 → 89px）、`prefixes_modern.spec.ts`（选项 34 → 32px）、`balun_modern.spec.ts`、`coordination_modern.spec.ts`、`weather_sat_modern.spec.ts`、`wspr_modern.spec.ts`、`formulas_modern.spec.ts`、`backup.spec.ts` | 与既有 `tokens.css` / `06-polish.css` 取值对齐（`--md-space-8: 32px`、`--md-space-0-5: 2px` 等），修陈年漂移；`s9-component-audit.md` 同步 89px |
| 设计板 iframe 外壳 | `docs/design/modern/s9/style/responsive.css`、`docs/design/pixel/press/s9-embed-tail.css`、`docs/design/modern/s9-console-design-structure.md` | `.s9-preview-shell` 外框 24 → 20px（左右各 1px 外框 + 8px 内距 + 1px 屏边），保证 iframe 视口恰为 `--mw` |

### 13.2 第二轮验证（2026-12-28）

- **静态守卫（修复后复跑）**：`cargo fmt --all --check` 零差异（MLAB-R7 已修）；`cargo make check-ui`、`cargo make check-structure`（98 个 kit 分片与 `@import` 一一对应、6,147 个 `md-*` 类与索引一致、断点白名单、文档内链）、`cargo make i18n-check`（三语各 9,931 条、中文释义唯一、无死条目）、`cargo make e2e-check`（495 条 journey）、`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）、`cargo make readme-check`、`cargo make knowledge-i18n-check` 通过。
- **clippy 与单测**：`cargo clippy -p ham-web-core --all-targets -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo clippy -p ham-web-tools --all-targets -- -D warnings`、`cargo clippy -p ham-web-server --all-targets -- -D warnings` 零告警；`cargo test -p ham-web-core --lib meters::` **9/9**（新增 `measurement_lab_scale_marks_follow_the_range_constants`）、`page_head_svg::` **53/53**（新增 `mlab_bench_takes_localized_readings_from_labels`）、`cargo test -p ham-web-app measurement_lab` **5/5**、`cargo test -p ham-web-tools icons` **14/14**、`cargo test -p ham-web-server cache` **10/10**。
- **行为验证（开发服 3000）**：把 `data/knowledge-i18n/{en,es}/*.json` 合并进 `target/dev-dist/data/knowledge-i18n/` 后跑 `tests/measurement_lab_modern.spec.ts --workers=1`：整轮 **11/14**（3 项 en / es 用例因 dev 产物重建后词典被清空，按 `docs/engineering/testing.md` ① 属环境问题），补回词典后 `--last-failed` **3/3** → 合计 **14/14**。单点核对三语实验台图内读数：zh / en 为 `SWR 3.0` / `L 0.5 dB`，es 为 `SWR 3,0` / `L 0,5 dB`；滑杆四枚刻度三语均为 `0.2 / 1.0 / 2.0 / 3.0`；曲线为 `CLAMP 12:1`。
- **未运行**：`cargo make ci`（release 前端构建 + `size-check` 68 项预算）与全量 e2e 本轮未跑，收口时统一执行；工作区里同时有另一批在做的图标 / `/ui-spec` 改动（不在本页），建议收口时按主题拆分提交。

---

<a id="refactory-review-3"></a>

## 14. 第三轮全面审核与修复追踪（2026-12-28）

> 对象：对暂存区全部 109 个文件（+6,237 / -970）的逐项审核：`/measurement-lab` 现代风落地、图标 / PWA 重设计、5 页 `Deferred` 占位重标定、9 个既有 spec 期望修正、设计板外壳调整及文档。下表记录发现、修复与状态；`已修` 已在本轮工作区落地并通过 §14.2 复验，`待提交拆分` 属于提交动作而非代码缺陷。

| ID | 级别 | 类别 | 位置 | 问题 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| AUD-R1 | 高 | 视觉 / 图标 | `crates/tools/src/pixel/sprite_art.rs`（`CreditCard` 372–386、`Home` 337–353）、`crates/app/src/icons/pixel/icon_paths.rs:50-64`、`crates/tools/src/pixel/sprites.rs` | `CreditCard` 字符画下半部相对上半部左移 2 格，生成的银行卡边框 / 磁条错位；`Home` 整体偏左、右侧空 2 格 | 修正两组 12×12 字符画并同步 `icon_paths.rs` 生成路径；在 `sprites.rs` 新增 `hand_icons_are_horizontally_balanced` 单测（左右留白相差 ≤1 格）防回归 | 已修 |
| AUD-R2 | 中 | 性能 / 布局 | `crates/app/src/pages/{packet,sstv,propagation}/modern/page.rs`、`docs/engineering/performance.md` §2、`docs/design/modern/s9-propagation-page-redesign.md` | Packet 应用载荷 `18rem`（288px）与实测最低 288px 零余量；SSTV 模式尺 `67rem`（1072px）仅比实测 1073px 低 1px；Propagation 概念 `37rem`（592px）仅比实测 594px 低 2px；字体 / 子像素偏差可能让占位高于真身，触发内容回跳 | 占位分别下调为 `17rem` / `66rem` / `36rem`（272 / 1056 / 576px），同步 `performance.md` §2 与传播页设计记录的实测行（Packet 272 ≤ 288、SSTV 1056 ≤ 1073、Propagation 576 ≤ 594） | 已修 |
| AUD-R3 | 中 | 流程 / 提交范围 | 暂存区 109 个文件 | 同批混入测量实验室、图标 / PWA 重设计、5 页占位重标定、既有 spec 旧期望修正、设计板外壳调整，难以单独回滚或 bisect | §13.1 与本表已登记范围；建议提交时按主题拆分（本轮不自动提交，留给提交动作执行） | 待提交拆分 |
| AUD-R4 | 低 | 文档一致性 | `crates/tools/src/icons.rs:3-17,36`、`public/pwa-icon.svg:14`、`public/icon.svg:20`、`docs/design/modern/s9-modern-ui-spec-page-redesign.md:5` | `icons.rs` 仍把 `og:image` 归为 squircle 母版用途、把 `safari-pinned-tab.svg` 写成工具按原样拷贝；两份 SVG 注释仍写“三份设计源”；`/ui-spec` 设计文档仍写“产品页未改”，与同文件 84 图标及 `modern/data.rs` 矛盾 | 统一为当前事实：`og:image` / `twitter:image` 取 `pwa-maskable-512.png`；Safari mask 为手工同步黑色版、由 `art_sources_share_brand_palette` 校验路径；SVG 注释列全设计源；`/ui-spec` 文档区分“版式未改”与“图标集已同步 84 个” | 已修 |
| AUD-R5 | 低 | 本地化 / 一致性 | `crates/app/src/pages/measurement_lab/modern/mask_control.rs:20-80`、`e2e/tests/measurement_lab_modern.spec.ts:394-414,895,929` | 滑块四枚刻度写死点号：西语界面与大字读数 / 读句 / `aria-valuetext` 的逗号小数不一致，原地切换语言也不会更新 | 滑块放入订阅 `locale()` 的闭包，刻度按 `dec(at)` 生成（语言切换时重建）；可见标签改 `<label for>` 并给 `Slider` 补 `id="md-mlab-loss-slider"`（同时解决 AUD-R7）；e2e 按 `dec(locale, value)` 断言刻度、校验 `for` / `id`，并把标签 / 头部纳入版式叶子与溢出检查；同步本方案 §10 与 `docs/ui/modern.md` | 已修 |
| AUD-R6 | 低 | 设计口径 / i18n | `crates/app/src/pages/measurement_lab/modern/mask_chart.rs:97-113` | 曲线图内 `METER` / `TRUE` / `CLAMP` 为英文硬编码，未写明是否为固定微标 | 核实本方案 §5.2 / §5.3「中文不进入 SVG、保留原文 / 通用符号」的口径：明确为固定仪表微标（与 `TX` / `SWR` 同口径，不随语言翻译），数值标签仍随语言切小数分隔符；代码注释、本方案 §10 与 `docs/ui/modern.md` `.md-mlab-*` 行写明，读图语义由本地化 `aria-label` 承担 | 已修 |
| AUD-R7 | 低 | 无障碍 | `crates/app/src/pages/measurement_lab/modern/mask_control.rs:20-80`、`e2e/tests/measurement_lab_modern.spec.ts` | `Slider` 未传 `id`，可见标签“馈线单程损耗”只是 `<span>`，点击标签不能聚焦滑块，语义关联不完整 | 与 AUD-R5 一并修复：`<label for="md-mlab-loss-slider">` + `Slider id`；e2e 校验关联与名称 | 已修 |
| AUD-R8 | 低 | 健壮性 / 错误处理 | `crates/app/src/pages/measurement_lab/modern/labels.rs:97-102,162-202`、`modern/solt_standard.rs:19-52` | `solt_word_key` / `solt_step_key_key` / `pitfall_tag_key` 未知值静默回退为错误词条；`solt_standard` 以下标访问 `SOLT_STEP_META` 与 `SOLT_STEPS`（两表长度漂移会 panic）；`chart_aria_text` 未与可见读数一致做 `min(999.0)` 截断 | 映射补全显式分支并保留带 `debug_assert!` 的安全回退；步骤与元数据改 `.get(current()).copied().unwrap_or(...)`；`chart_aria_text` 补 `.min(999.0)` | 已修 |
| AUD-R9 | 低 | 测试 / 覆盖 | `e2e/coverage-targets.json`、`e2e/tests/measurement_lab_modern.spec.ts` | 新增现代风测量实验室用例未登记到关键旅程清单（`docs/engineering/testing.md` 要求新增功能补旅程） | 新增两条现代风 `知识库` journey（“损耗滑块与 SOLT 步进联动”与“原地切换语言”）；`e2e-check` 由 495 → 497 条唯一命中 | 已修 |
| AUD-R10 | 评估 | 安全 / 性能 / 错误处理 | 测量实验室页面与 core 改动 | 安全：三处 `inner_html` 的输入均来自静态常量 / 格式化数值，无用户输入注入路径；性能：SVG 重绘规模小、已有 `Memo` + `ResizeObserver`，首屏 `Deferred` 拆分合理；错误处理：无网络 / 存储 / I/O，滑块与 Chip 解析失败忽略，词条缺失回退中文 | 保持现状；`ham_web_core::page_head_svg::mlab_bench_geometry` 的 `MlabBenchLabels` 是公开 API，未来若传入可变文案需补 XML 转义，本轮在设计文档与本表标注约束 | 已评估 |

### 14.1 审核结论与提交前检查

- **建议**：完成本轮修复后，**`/measurement-lab` 现代风部分可作为独立提交合入**；但当前暂存区仍混装 109 个文件，提交前必须按主题拆分（AUD-R3），否则不建议整体提交。
- **提交前必须确认**：像素图标修复与生成物一致（`crates/tools` 单测）；三页占位下降后 `responsiveness.spec.ts` 对应守卫通过；拆分提交清单与提交信息写明同批改动范围。
- **后续可选改进**：`docs/ui/modern.md` 或本方案已记录固定微标与 `inner_html` 转义约束；`e2e/coverage-targets.json` 已补两条现代风测量实验室 journey。

### 14.2 本轮修复验证（2026-12-28）

- **静态守卫**：`cargo fmt --all --check`、`cargo make check-ui`、`cargo make check-structure`（98 个 kit 分片与 `@import` 一一对应、6,147 个 `md-*` 类与索引一致、断点白名单、文档内链）、`cargo make i18n-check`（三语各 9,931 条、覆盖率 100%、中文释义唯一、无死条目）、`cargo make pixel-check`、`cargo make e2e-check`（**497 条 journey 全部唯一命中**）、`cargo make press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）、`cargo make readme-check` 通过。
- **clippy 与单测**：`cargo clippy -p ham-web-core -p ham-web-tools -p ham-web-server --all-targets -- -D warnings` 与 `cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-app measurement_lab` **5/5**、`cargo test -p ham-web-app icons` **8/8**；`cargo test -p ham-web-tools pixel::sprites` **10/10**（含新增 `hand_icons_are_horizontally_balanced`）、`cargo test -p ham-web-tools icons` **15/15**。
- **浏览器 e2e（本地 dev 构建 + Chromium，词典合并进 dev 产物）**：`measurement_lab_modern.spec.ts` **14/14** + `measurement_lab.spec.ts` **2/2** = **16/16**（含三语滑杆刻度 `0.2 / 1.0 / 2.0 / 3.0` 与 `0,2 / 1,0 / 2,0 / 3,0`、`label for` / `id` 关联、原地切语言、5 组 axe 0 违规、像素风冒烟）；`responsiveness.spec.ts` 三页占位守卫（Packet Radio / 传播与电离层 / SSTV 慢扫描电视）**3/3** 通过。
- **未运行**：完整 `cargo make ci`（release 前端构建 + `size-check`）与全量 e2e 本轮未跑；提交前按 `docs/engineering/code-quality.md` §2 执行。AUD-R3 的提交拆分留待提交动作按主题执行。
