# S9 · 设备评测文章页重设计方案

> **性质**：**设计提案 + 设计板落地**。描述 `/rig-reviews` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_rig_reviews`（`docs/design/modern/s9/src/pages/pg_rig_reviews.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-rvw-*` 段 +
> `docs/design/modern/s9/src/core.js` 的 `OVR-/rig-reviews` + `docs/design/modern/s9/src/constants.js` 的提升登记），
> **2026-12-29 已落成现代风产品页**（`crates/app/src/pages/rig_reviews/modern/`，像素风保留旧版
> `crates/app/src/pages/rig_reviews/pixel.rs`）；落地记录与自查见 §11–§12。
> **功能基线**：`crates/app/src/pages/rig_reviews/mod.rs` 与 `condition_row.rs` 的**现行全部功能**——页头标题
> 「设备评测文章」/ 副标题「测试条件 → 指标实测 → 主观评价 → 适用人群 → 结论」/ 眉标「知识库」/ 页头动作「机型库」→ `/gear`；
> 页头下一行立场句；`crates/core/src/rig_reviews.rs::RIG_REVIEWS` 的 5 篇评测（器材 id / 4 项测试条件 / 主观评价 /
> 适用人群 / 结论）；`REVIEW_METRICS` 的 3 行指标（窄间隔 RMDR / 20 kHz 间隔 IMD / 噪声底）按器材 id 从
> `gear_rx::for_gear` 现场取数，附 Rob Sherwood 来源、核对日期与 URL；未收录的 UV-5R 三格留空并给 `/gear` 入口；
> 页尾 `REVIEW_GLOSSARY` 的 3 条指标名词（`id=glossary-0..2`，指标名互链到这里）。
> 逐项对照见 §1.1 与 §6。
> **页尾没有**「自测」「相关主题」「溯源」：`/rig-reviews` 未登记 `topic_quiz::TOPIC_TOPS` 与 `related::RELATED`，
> `RigReviewsPage` 也未挂 `ProvenanceNote`；本文不把它们画成页面功能。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-rvw-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/rig-reviews` 原先是 7 行路由骨架板；本次**原位替换**为页面级板 `pg_rig_reviews`
> （`key: 'equipment'`、设计板签名 `read`、数据契约 `OVR-/rig-reviews`）。`constants.js` 把它登记进
> `PROMOTED_PAGE_BOARDS`，并在 `PG_SIG_OVERRIDES` 里把板头签名从族的 `tools` 纠正为产品真实的 `read`。
> `S9.pages` 仍为 **198** 张；本页落板时页面级 **186** / 骨架 **0**（并行落板会让计数继续变化，以运行中的
> `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 为准），板号 **126 / 198**。落板方式见 §7，验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。**本次没有修改任何真实页面、脚本或数据。**

---

## 0. 结论速览

把「五张同款长卡 + 一张名词表」改成一座**评测档案台（REVIEW DOSSIER）**：

1. **页头先给覆盖盘，再给口径**。旧页第一屏只有标题、副标题、立场句和第一张卡的标题；新页页头右侧是一只
   **360px 实测覆盖盘**：五枚文件槽（FT-710 / IC-7300 / G90 / KX2 实测，UV-5R 未收录）＋ `4 / 5`＋
   Rob Sherwood 来源与 `2026-10-08` 核对日期。左侧把立场句拆成三枚读法键：**条件在前 / 指标同源 / 主观分开**。
   读者在读到正文前就知道「五篇里四篇有第三方实测、一篇如实留空」。
2. **先目录，后档案**。新增 **00 评测索引**：5 行，列出型号、档位 / 频段、实测状态、数据时间与已有结论；
   每行右侧「定位」只跳到本页对应的档案锚点，不筛选、不排序、不比较、不写 URL。旧页找 UV-5R 要滚到
   第 5 张卡（约 3,700px），新页第一屏就能看到它在索引里的「3 项未收录」。
3. **每篇评测改成一份档案**。旧页五张卡结构完全相同，条件、实测、主观三块都是普通小标题；新页每篇有
   01–05 的固定顺序与一条 **76px 文件脊**（编号 / DOSSIER / 状态 LED）。**条件块用金色置顶**（4 格条件 +
   「先看这里」），实测区是三格**读数格**（数值 / 单位 / 间隔 + 怎么量），主观区盖一枚
   **SUBJECTIVE · 非本站实测** 印章，底部是 **04 适用人群 / 05 结论** 判定条。
4. **把「条件在前」落成视觉事实**。旧页的四个条件虽然排在最前，但和实测表、主观列表的标题同权；新页用
   `--gold` 边线与浅底把条件块单独提出来，实测用 `--blue`，主观用 `--accent`，名词表用 `--violet`。
   颜色不是唯一语义：每块都有标题、编号与文字标签。
5. **未收录不是错误，也不补 0**。UV-5R 的三格指标变成**虚线空读数格**，每格仍显示指标名与「怎么量」，
   数值处写「未收录」；下方是 NO DATA 条与「去机型库录入自己的实测值」→ `/gear`。旧页把它排成一张
   和有数据时同形的表格，三格都写「未收录」，读者很难一眼看出「这篇没有实测」。
6. **名词表保留原锚点**。3 条 `REVIEW_GLOSSARY` 做成 G-01–G-03 卡片，`id` 仍是 `glossary-0 / 1 / 2`；
   每篇的指标名仍可跳到对应名词，名词只解释含义与「怎么量」，不新增量程、门槛或推荐阈值。
7. **能力一条不多**。仍是 5 篇 ×（4 条件 + 3 指标 + 2–3 主观 + 人群 + 结论）+ 3 条名词 = **50 个内容串 /
   40 个唯一串**（按版面上页 **80 段**）。不新增评分、星级、排名、推荐指数、筛选、排序、比较、收藏、已读、
   详情抽屉、复制、分享、导出、打印、存储、请求或第二个题库。
8. **页尾不装外壳块**。`/rig-reviews` 未登记自测 / 相关主题，也没有溯源；页面以名词表结束，设计板不画
   假按钮、不补「依据 / 核对日期」之外的出处。

一句话：**从「五张同款卡片里找读数」变成「先看覆盖盘与索引，再按条件 → 实测 → 主观 → 判定读一份档案；
未收录的档案把空白也画成一种明确状态」。**

> **实测口径**（详见 §1.2、§3.4 与 §8）：
> - 旧页默认像素风 1440×1000：文档 **3,774px**；页头 **74px**；五张卡 **613 / 639 / 613 / 613 / 613px**；
>   名词表 **241px**；横向溢出 **0**。
> - 旧页默认像素风 390×844：文档 **5,194px**；页头 **50px**；五张卡 **849 / 875 / 849 / 865 / 831px**；
>   名词表 **377px**；页面横向溢出 **0**，但五张卡里的指标表各有一条 **640px 内容放进 322px 容器**的内部横滚。
> - 新设计板 `pg_rig_reviews` 1400：页面板 **1,074 × 7,636px**；产品正文段（页头至名词表）**4,903px**；
>   页头 **375px**；00 索引 **435px**；01 档案 **3,659px**（五份 **710 / 735 / 710 / 710 / 655px**）；
>   02 名词表 **288px**；横向溢出 **0**。
> - 新设计板 1024：页面 **698 × 9,585px**；正文段 **6,274px**；页头 **610px**；索引 **572px**；
>   档案 **4,384px**；名词表 **475px**；横向溢出 **0**。
> - 新设计板 1200 / 900 / 720 / 640 / 480 / 390 / 360：页面高 **8,134 / 10,295 / 11,543 / 11,817 / 12,588 /
>   13,526 / 14,351px**；正文段 **5,226 / 6,860 / 8,189 / 8,382 / 9,003 / 9,591 / 10,351px**；横向溢出 **0**。
> - 手机预览 360 / 390 / 480：页面 **312 × 13,633 / 342 × 13,006 / 432 × 12,535px**；正文段
>   **9,486 / 8,961 / 8,701px**；横向溢出 **0**。
> - 正文段相对旧页（不同视口，只作量级对照）：桌面 **+29.9%**（4,903 vs 3,774）；手机 **+84.7%**
>   （9,591 vs 5,194）。增长来自五份档案的条件格、三格读数与索引；这是本轮最明确的取舍（§9）。
> - 本次验证：`node --check` 通过（`pg_rig_reviews.js` / `core.js` / `constants.js` / `actions.js`）；运行时
>   `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`、板号 **126 / 198**；
>   50 个内容串逐字命中产品页、40 个唯一串；浏览器 console **0 error / 0 pageerror**；axe（WCAG 2.1 AA）
>   暗 1400 / 暗 390 / 亮 1400 **0 违规**；中文叶子 **0 个 < 12px**；十档宽度与 360 / 390 / 480 手机预览
>   均 **0 页面横向溢出**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：眉标「知识库」、标题「设备评测文章」、副标题「测试条件 → 指标实测 → 主观评价 → 适用人群 → 结论」 | `knowledge.rig-reviews` / `knowledge.rig-reviews-subtitle` |
| 页头动作 | 一个「机型库」链接 → `/gear` | `knowledge.rig-reviews-back-to-gear` |
| 页面签名 | `PageSignature::Read`（`interaction.rs` 的 `/rig-reviews` 在 `Self::Read` 分支） | 只影响页面级过渡 |
| 立场句 | 一行 12px 次要色文字：条件在前 / 指标与机型库同源 / 主观不是本站实测 | `knowledge.rig-reviews-stance` |
| 评测文章 | 5 篇，顺序照 core；每篇标题是品牌 + 型号 + 「档位 · 频段」 | `RIG_REVIEWS`；品牌 / 型号 / 档位 / 频段由 `gear::by_id` 取 |
| 测试条件 | 每篇 4 项：天线 / 环境 / 仪表 / 数据时间；排在实测前 | `RigReview.conditions`（结构第一位） |
| 指标实测 | 3 行 × 3 列表格：指标 / 数值 / 怎么量；数值由 `gear_rx` 按器材 id 现场取 | `REVIEW_METRICS` + `metric_value` |
| 来源 | 有实测的 4 篇显示 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08) + 取数说明 + URL | `gear_rx::SOURCE / CHECKED_ON / SOURCE_URL` |
| 未收录 | UV-5R：条件写「未收录」，三格数值写「未收录」，脚注「这台机器没有被收录的第三方实测值…」+ `/gear` 链接 | `gear_rx::for_gear` 返回 `None` |
| 主观评价 | 每篇 2–3 条，项目符号列表 | `RigReview.subjective`（11 条） |
| 适用人群 / 结论 | 每篇各 1 条，两列文本 | `RigReview.for_whom / conclusion`（各 5 条） |
| 指标名词表 | 1 张卡 3 条：名词 / 含义 / 家里怎么量；`id=glossary-0..2` | `REVIEW_GLOSSARY` |
| 互链 | 每篇 3 个指标名 → `#glossary-N`；4 条来源 URL | 15 个指标链接 + 4 条外链 |
| 站内搜索 | 5 条：每篇 1 条「品牌型号 评测」，text = 品牌型号 | `core::search::triples` |
| 多语言 | 50 个内容串经 `kt_tracked()` 挂知识库词典；界面标签走 `t()` | `data/knowledge-i18n/{en,es}/rig_reviews.json` |
| 页尾自测 | **没有**：`/rig-reviews` 不在 `TOPIC_TOPS` | 路由外壳不渲染 |
| 页尾相关 | **没有**：`/rig-reviews` 不在 `RELATED` | 路由外壳不渲染 |
| 页尾溯源 | **没有**：`RigReviewsPage` 未挂 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 加载 / 空 / 错误 | **都没有**：5 篇与 3 条名词是编译期常量，恒非空 | 不请求、不读存档 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无状态 |

> **基线口径**：本页是「5 篇固定模板的评测 + 3 条指标名词」的**静态阅读页**。它**没有**搜索、筛选、排序、收藏、
> 已读、掌握度、进度存档、详情页 / 抽屉、比较、评分、排名、推荐指数、复制、分享、导出、打印或第二个题库；
> 也不接仪器、不读扫频文件、不显示实时读数。所有数字都来自 Sherwood 表，未收录就是未收录。

### 1.2 旧页面的结构问题（实测）

测量环境：3000 端口产品页 `/rig-reviews`，Chrome；桌面 1440×1000、移动 390×844（Playwright viewport）。
读数为 `getBoundingClientRect` / `getComputedStyle` / DOM 计数实测；数据为当前快照（5 篇 / 4 实测 / 1 未收录 / 3 条名词）。

| # | 问题 | 证据 | 影响 |
| --- | --- | --- | --- |
| P1 | **五张卡同权，没有目录** | 页面只有 5 个 `<article>` + 1 张名词表；没有索引、锚点目录或型号速查 | 找 UV-5R 要从页首滚约 2,776px 到第 5 张卡；找名词表要滚约 3,413px |
| P2 | **「条件在前」只是标题顺序** | 条件、实测、主观三个 `<h3>` 都是 12px 主色小标题；条件没有独立底色或边框 | 页面最想强调的立场，在视觉上看不出来 |
| P3 | **实测表在手机上横滚** | 5 张表各 `min-w-[40rem]`；390 视口表格内容 640px、容器 322px | 每篇都要在卡内左右拖；三列表头与行容易看串 |
| P4 | **来源脚注弱且断行** | 12px 次要色一行，URL 在桌面也会折成两段（`sherw eng.com`） | 读者不容易把「数值」与「谁测的 / 何时核对」连起来 |
| P5 | **主观与实测视觉同权** | 主观条目是 12px 次要色 + 小圆点；没有「非本站实测」的就地标记 | 容易把社区共识误读成本站实测 |
| P6 | **未收录与有数据同形** | UV-5R 仍是一张 3×3 表，三格写「未收录」；顶部状态没有区别 | 读者要逐格读才知道这篇没有数据；也没有把「不补数字」变成可读的状态 |
| P7 | **结论不突出** | 「适用人群 / 结论」两列 12–14px 普通文本，与正文同权 | 一篇评测读完，最后的判断不落点 |
| P8 | **页头没有规模与覆盖** | 只有标题 + 副标题 + 一行立场句 | 不知道有几篇、几台有实测、哪台没有；也不知道数据来源 |
| P9 | **移动端文档 5,194px** | 五张卡 831–875px；每张卡里条件 2 列、表格 3 行、主观、判定 | 连续五张同形卡，滚动时缺少「第几篇 / 还有几篇」的位置感 |

补充读数：1440 视口页头 74px（h1 24px）；五张卡 613–639px；名词表 241px；正文 12px；卡内 h2 是 18px；
指标表三列在 1440 视口约 410 / 225 / 496px；390 视口表格仍是 640px 最小宽（三列约 232 / 127 / 280px），
容器 322px。旧页共有 **21 个链接**（页头 1 + 指标名 15 + 来源 4 + 未收录 CTA 1），没有按钮、没有筛选、没有排序。

### 1.3 与相邻页面的分工（不能混）

| 页面 | 负责 | 本页不负责 |
| --- | --- | --- |
| `/rig-reviews` | 5 篇固定模板评测：条件、实测、主观、适用人群、结论、指标名词 | — |
| `/gear` | 机型库、六轴加权得分、用户本机实测值录入 | 不复制机型表、不做对比、不做评分 |
| `/receiver` | 接收机指标的详细口径与噪声基础 | 不复制指标表；只在来源行说明「以原表为准」 |
| `/transceiver` | 收发信机概念、接收指标与选购要点 | 不把双链仪 / 选购要点搬进来 |
| `/measurement-lab` | 读数误差模型、馈线损耗演示、SOLT 校准 | 不做滑杆、不画掩盖曲线、不给读数陷阱 |
| `/antenna-analyzer` | 天线分析仪与史密斯圆图 | 不复制圆图、扫频或仪器卡 |
| `/meters` | 9 台测量仪表与测量对象 | 不复制仪表表；本页只用「双音信号源、频谱仪」这一条条件原文 |

> 本页的边界是「**评测档案 + 指标名词**」。机型对比、得分、选购建议、读数演示都属于相邻页面；本页只把
> 已有五篇评测的条件、读数、主观与判断排清楚。

### 1.4 五篇数据事实（逐字基线）

| # | 机身 | 档位 / 频段 | 实测 | 数据时间 | 窄间隔 | 20 kHz | 噪声底 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Yaesu FT-710 | 中端 · HF + 50MHz | 有 | 2022-10-01 | 107 dB（2 kHz） | 107 dB | −127 dBm |
| 02 | Icom IC-7300 | 中端 · HF + 50MHz | 有 | 2016-04-25 | 94 dB（2 kHz） | 103 dB | −133 dBm |
| 03 | Xiegu G90 | 入门 · HF（80–10m） | 有 | 2021-05-15 | 76 dB（2 kHz） | 78 dB | −120 dBm |
| 04 | Elecraft KX2 | 高端 · HF（80–10m） | 有 | 2017-07-26 | 86 dB（3 kHz） | 93 dB | −123 dBm |
| 05 | Baofeng UV-5R | 入门 · 2m / 70cm | **未收录** | — | 未收录 | 未收录 | 未收录 |

> 数值来自 `crates/core/data/gear-rx.txt`（Rob Sherwood 表，2026-10-08 核对）。KX2 的窄间隔是 **3 kHz**，而「怎么量」一列
> 仍是 glossary 的通用句「两台信号源…间隔 2 kHz」——这是原文现状，设计板如实保留，不偷偷改字。
> 负号在页面上用排版减号「−」，只是显示字形，数值本身仍是 `-127 / -133 / -120 / -123`。

---

## 2. 设计概念：评测档案台

### 2.1 一个页面，四层结构

**REVIEW DOSSIER / 评测档案台**把页面分成四层：

| 层 | 内容 | 读者的问题 |
| --- | --- | --- |
| 页头 | 身份 + 覆盖盘 + 三条口径 + 4 项读数 | 「这是什么页？有几篇？几台有实测？」 |
| 00 索引 | 5 行目录：型号 / 档位 / 实测状态 / 数据时间 / 结论 | 「先读哪篇？哪台没有数据？」 |
| 01 档案 | 五份 01–05 的完整档案 | 「这篇的条件、读数、主观与判断分别是什么？」 |
| 02 名词 | 3 条指标名词与「怎么量」 | 「这个指标是什么意思？家里怎么量？」 |

四层之外不再加第五层：没有详情页、没有对比台、没有评分卡、没有购买建议。

### 2.2 阅读顺序

1. **先看覆盖盘**：4 / 5，五枚文件槽，一台未收录；
2. **再扫索引**：五行的结论与实测状态，决定读哪篇；
3. **读一份档案**：01 条件 → 02 实测 → 03 主观 → 04 人群 → 05 结论；
4. **需要解释时**：点指标名跳到 02 名词表，再回到档案。

这条顺序与旧页「从上到下五张卡」的差别是：旧页只有一种进入方式（一直往下滚），新页先给一张地图，再让读者
按需进入某一篇。

### 2.3 三条设计原则

| 原则 | 落地 |
| --- | --- |
| **条件在前** | 每份档案的第一块就是金色条件块；条件块的 `01` 编号、边线与「先看这里」都比实测更早出现 |
| **数据与感受分开** | 实测读数用屏幕格与蓝色标签；主观区用 accent 印章与编号行；两块的标题、颜色、排版都不同 |
| **未收录不补** | UV-5R 的三格是虚线空读数格；不显示 0、不显示平均值、不拿别的机器顶替；NO DATA 条给 `/gear` 入口 |
| **原文是唯一事实** | 条件、主观、人群、结论、名词含义与「怎么量」逐字照录；索引、覆盖盘、读数格、编号、文件脊都是呈现派生 |

### 2.4 明确不做的事

- 不做评分、星级、排名、推荐指数或「值不值得买」；
- 不做筛选（档位 / 品牌 / 有无实测）、排序、比较、搜索框或分页；
- 不做详情抽屉 / 弹层 / 新路由；不做收藏、已读、笔记、进度、存储；
- 不接仪器、不读扫频文件、不显示实时读数或测量时间线；
- 不复制 `/gear` 的六轴得分、用户实测值或选购建议；
- 不补 1 条自测、1 条相关主题或 1 条溯源来「凑满」页尾。

---

## 3. 版式与布局

### 3.1 桌面结构（≥ 1025px）

```text
┌──────────────────────────────────────────────────────────────────────┐
│ 页头                                                                 │
│  EQUIPMENT / REVIEW DOSSIER                          ┌────────────┐ │
│  设备评测文章  REVIEW DOSSIER                       │ 实测覆盖    │ │
│  5 篇 · 4 台有实测 · 1 台未收录 · 3 项指标           │ 4 / 5      │ │
│  测试条件 → 指标实测 → 主观评价 → 适用人群 → 结论   │ 5 枚文件槽  │ │
│  立场句（条件在前 / 同源 / 主观分开）                │ 来源与核对  │ │
│  三条口径 + READ PATH + tags + scope + 机型库 →      └────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ 5 篇         │ 4 台         │ 3 项         │ 3 条         │
│ 评测档案     │ 第三方实测    │ 指标         │ 指标名词     │
└──────────────┴──────────────┴──────────────┴──────────────┘
┌ 00 评测索引 ────────────────────────────────────────────────────────┐
│ 01  Yaesu FT-710  中端 · HF+50M   3 项有值  2022-10-01  结论  定位 │
│ 02  Icom IC-7300  …                                                │
│ …                                                                  │
└────────────────────────────────────────────────────────────────────┘
┌ 01 评测档案 ────────────────────────────────────────────────────────┐
│ 76px 脊 │ 题头：品牌 / 型号 / 档位 · 频段 / 状态 / 数据时间          │
│  01     │ 01 测试条件（前置）：金色 4 格                              │
│  DOSSIER│ 02 指标实测：三格读数 + 怎么量 + SOURCE                     │
│  ●      │ 03 主观评价：印章 + 编号行                                  │
│         │ 04 适用人群 / 05 结论：判定条                               │
└────────────────────────────────────────────────────────────────────┘
… 五份 …
┌ 02 指标名词表 ─────────────────────────────────────────────────────┐
│ G-01 窄间隔 RMDR      G-02 20 kHz IMD      G-03 噪声底             │
│ 含义 / 怎么量         含义 / 怎么量         含义 / 怎么量            │
└────────────────────────────────────────────────────────────────────┘
```

### 3.2 断点与重排

| 断点 | 页头 | 00 索引 | 01 档案 | 02 名词 |
| --- | --- | --- | --- | --- |
| **≥ 1025px** | 左文右 360px 覆盖盘 | 6 列一行：编号 / 型号 / 状态 / 时间 / 结论 / 定位 | 76px 文件脊；条件 4 列；实测 3 列；04/05 左右 | 3 列 |
| **721–1024px** | 纵排，覆盖盘整宽 ≤ 480px | 两行：型号 / 状态 / 时间 / 定位 + 结论 | 条件 2×2；实测 3 列；04/05 上下 | 2 列 |
| **≤ 720px** | 纵排；三条口径各占一行 | 纵排：编号 / 型号 / 定位；状态、时间、结论在下方 | 文件脊横置为题头条；条件 2×2；实测 1 列；04/05 上下 | 1 列 |
| **≤ 480px** | 标题 21px；覆盖盘仍 5 槽；读数 2×2 | 同上；`定位` 按钮保持 12px | 指标值 24px；条件字 12px；主观字 12px | 1 列 |
| **手机预览 360 / 390 / 480** | 与 ≤ 720 相同，屏内独立滚动 | 与 ≤ 720 相同 | 与 ≤ 720 相同 | 1 列 |

- 版心只有一处：设计板的 `.s9-page` 取 `--page-max`；页面内没有第二个宽度容器。
- 390 / 360 档没有页面横向滚动，也没有卡片内横向滚动；旧页的 5 条表格内横滚不再存在。
- 五份档案的顺序固定为 core 行序（FT-710 → IC-7300 → G90 → KX2 → UV-5R），不按档位或实测状态重排。

### 3.3 间距与字号

| 对象 | 取值 | 说明 |
| --- | --- | --- |
| 页面纵向间距 | 14px | 与 `/meters` 页面板一致 |
| 页头与覆盖盘 | 24px | 桌面左右；≤1024 纵排 14px |
| 档案卡内边距 | 13–16px | 题头 13/16；区块 11/16 |
| 条件格 | 8–10px | 4 列等宽，1px 分隔线 |
| 读数格 | 7–10px | 深色屏幕底 + `--screen-shadow` |
| 标题 | 30 / 24 / 21 / 19px | 页面标题 / 档案型号 / ≤480 / 360 |
| 档案编号 | 22px | 文件脊上的 `01–05` |
| 指标值 | 27px（≤480 24px） | 等宽数字；负数用排版减号 |
| 中文正文 | ≥ 12px | 遵守 `s9-console-design-spec.md` §3.5；10px 只给纯拉丁 / 数字微标签 |
| 微标签 | 9–10px | `SOURCE` / `M01` / `DOSSIER` 等纯拉丁串 |

### 3.4 动效、交互与无障碍

- 首帧沿用 `S9.attrI` 的板块错峰；没有循环动画。
- 唯一的页内动作是 `rvw-jump`：索引「定位」跳到档案，指标名跳到名词；跳后目标短暂 `data-hit=1` 高亮，
  `location.hash` 仍是 `#/pg_rig_reviews`，不写 URL、不新增路由。
- 所有按钮有 `aria-label`；文件名 / 状态 / 数据时间都有文字，不只靠颜色；`article` 有 `aria-labelledby`；
  索引 / 覆盖槽 / 条件格 / 读数格 / 主观条目都是语义列表。
- 外链带 `target="_blank"` 与 `rel="noopener noreferrer"`；`机型库` 与未收录 CTA 都是站内跳转。
- 焦点样式：`focus-visible` 2px `--blue` / `--violet` 轮廓；跳转目标 `tabindex="-1"` 可聚焦。

---

## 4. 各功能模块的呈现方式

### 4.1 页头（身份 + 覆盖盘）

| 元素 | 内容 | 来源 |
| --- | --- | --- |
| Kicker | `EQUIPMENT / REVIEW DOSSIER` | 设计标注 |
| 标题 | 设备评测文章 + `REVIEW DOSSIER` | `knowledge.rig-reviews` |
| 计数 | 5 篇 · 4 台有实测 · 1 台未收录 · 3 项指标 | 由 `RIG_REVIEWS` / `gear_rx` 派生 |
| 副标题 | 测试条件 → 指标实测 → 主观评价 → 适用人群 → 结论 | `knowledge.rig-reviews-subtitle` |
| 立场句 | 完整原句，一字不改 | `knowledge.rig-reviews-stance` |
| 三条口径 | 条件在前 / 指标同源 / 主观分开 | 立场句的三个分句，拆成三枚读法键 |
| 读法 | `READ PATH` 00 索引 → 01 档案 → 02 名词 | 版式派生 |
| Tags | 知识库 / STATIC · 编译期 / SIG · READ / NO INPUT · 只读 | 保留原眉标 + 设计标注 |
| Scope | 只读评测档案：五篇固定模板，四台有第三方实测、一台如实未收录；条件在前，主观部分不是本站实测。 | 由立场句与数据事实派生 |
| 动作 | 「机型库」→ `/gear` | `knowledge.rig-reviews-back-to-gear` |

覆盖盘固定在页头右侧 360px：

- 顶部 `MEASURED COVERAGE` + `4 / 5`；
- 五枚槽：FT-710 / IC-7300 / G90 / KX2 / UV-5R；有实测的槽是蓝色 LED +「实测」，UV-5R 是金色 LED +「未收录」；
- 来源：Rob Sherwood (NC0B), Receiver Test Data；`CHECKED 2026-10-08`；
- 一行说明：只标覆盖，不显示读数；数值在各篇「指标实测」里。

> 覆盖盘只回答「哪几台有数据」，不显示 `107 / 94 / 76 / 86` 这类读数。读数只在各篇的实测格出现，
> 避免页头与正文各说一遍数字。

### 4.2 4 项读数

| 读数 | 内容 | 说明 |
| --- | --- | --- |
| 5 篇 | 评测档案 | 4 台有实测 · 1 台未收录 |
| 4 台 | 第三方实测 | Rob Sherwood 表 · 按器材 id 取数 |
| 3 项 | 指标 | 窄间隔 / 20 kHz / 噪声底 |
| 3 条 | 指标名词 | 指标名互链到名词表 |

读数只取真实集合长度，不补「平均分」「推荐数」之类的伪读数。

### 4.3 00 评测索引（新增的页内目录）

- 5 行，顺序照 core；
- 每行：`01` 编号 / 品牌型号 / 档位 · 频段 / 实测状态（`3 项有值` 或 `3 项未收录`）/ 数据时间 / 已有结论 / `定位`；
- `定位` 是 `<button data-act="rvw-jump" data-target="rvw-<id>">`，只滚动到本页对应档案，不改变 URL、不改变顺序；
- 索引不显示数值，只显示「有几项有值 / 未收录」；它不承担比较或评分；
- 索引的结论是每篇已有的 `conclusion` 原文，不新写摘要；
- 窄屏把 `定位` 收成右侧列，状态 / 时间 / 结论依次排在编号右侧，仍然可读。

> 为什么新增索引：旧页 5 篇同权，找一篇要滚过前几篇；索引是「评测档案」这个隐喻的目录页，不增加数据能力。
> 这是本页除既有链接外**唯一新增的页内动作**，且只做锚点定位。

### 4.4 01 档案的文件框

每篇是一个 `<article>`：

| 部位 | 内容 |
| --- | --- |
| 文件脊（76px） | 大号 `01–05` + 竖排 `DOSSIER` + 底部状态 LED |
| 题头 | `品牌` 小标签 + `型号` 大标题 + `档位 · 频段` |
| 状态 | 蓝色「第三方实测」或金色「未收录」 |
| 数据时间 | `数据时间 2022-10-01`；UV-5R 是 `—` |
| 锚点 | `id=rvw-ft-710` 等，供索引与焦点跳转 |

文件脊是档案的「页签」，不是装饰图片；它让五份档案在长滚动中有位置感。

### 4.5 测试条件（前置）

- 区块标题：`01 测试条件（前置）`，右侧小标 `CONDITIONS FIRST`；
- 提示：`数字与感受都依赖条件 —— 先看这里。`（原文）；
- 4 格：天线 / 环境 / 仪表 / 数据时间；
- 金色左边线 + `--surface-2` 浅底，与实测、主观区分；
- UV-5R 的条件值写「未收录」时用金色，不补「不适用」或其他替代值；
- 桌面 4 列；≤1024 2×2；≤720 仍是 2×2（四格内容都不长，2×2 比 1 列更省高度）。

### 4.6 指标实测

- 区块标题：`02 指标实测`，有实测时右侧 `SAME SOURCE`，未收录时 `NO DATA`；
- 三格读数，每格：
  - 指标名（可跳到 `glossary-N`，悬停 `title` 显示释义）；
  - 数值 + 单位 +（窄间隔）间隔：`107 dB（2 kHz）`、`107 dB`、`−127 dBm`；
  - `怎么量` 一句（原文）；
- 数值格用深色屏幕底 + `--screen-shadow`；未收录格是虚线框，正文写「未收录」；
- 有实测时，下方 `SOURCE` 行：来源 + 核对日期 + 取数说明 + URL；URL 单独一行，不拆断；
- 未收录时，下方 `NO DATA` 行：`这台机器没有被收录的第三方实测值 —— 数值栏如实留空，不找别的数字顶上。`
  + `去机型库录入自己的实测值` → `/gear`；
- 三格在桌面 3 列，≤720 单列；单列时仍是「指标名 / 读数 / 怎么量」的垂直顺序，没有横向滚动。

> 旧页的三列表格把「指标名 / 数值 / 怎么量」压在一行；新页让每一格自带指标名与测量方法，读者不必
> 在三列之间来回对齐。代价是页面变长，这是本轮的主要取舍。

### 4.7 主观评价

- 区块标题：`03 主观评价`，右侧 `NOT MEASURED HERE`；
- 印章：`SUBJECTIVE · 非本站实测`，accent 虚线框 + 浅底 + 1° 旋转；
- 条目：`01 / 02 / 03` 编号行，正文 12.5px；不补作者、日期、评分或投票；
- 主观文字来自 `RigReview.subjective`，一字不改；印章只重复页头立场句的「不是本站实测」。

### 4.8 适用人群 / 结论（04 / 05）

- 一条两格判定带：左 `04 适用人群`，右 `05 结论`；
- 结论格用 accent 浅底 + 3px 左边线，字号 14px、字重 600；人群格保持 12.5px 常规；
- 两格都只放原文，不补「推荐指数」或「适合 / 不适合」的新判断；
- ≤1024 上下排，结论仍在最后；≤720 仍上下排，不并回一行。

### 4.9 UV-5R 的未收录档案

| 模块 | 呈现 |
| --- | --- |
| 题头 | 金色「未收录」+ 数据时间 `—` |
| 条件 | 天线「未收录 —— 本机不在 Sherwood 实测表内」；环境 / 仪表「未收录」；时间「—」 |
| 实测 | 三格虚线空读数格；指标名与「怎么量」仍在；数值处「未收录」 |
| 来源 | 不画假来源；改为 NO DATA 条 + `/gear` 入口 |
| 主观 | 两条原文；明确「本文不给它打分或排名」 |
| 判定 | 原文「便宜易得；想比接收性能的话，先在机型库里录入自己的实测值。」 |

> 未收录是**数据事实**，不是错误态；空读数格、金色状态和 NO DATA 条三处共同表达「这里没有数字」，
> 且都不显示 `0` 或替代读数。

### 4.10 02 指标名词表

- 标题 `02 指标名词表 / GLOSSARY`，右侧 `3 条 · 指标名互链到这里`；
- 3 张卡：G-01 / G-02 / G-03；
- 每卡：名词 / 含义 / `怎么量`；`id=glossary-0..2` 与产品锚点一致；
- 桌面 3 列，≤1024 2 列，≤720 1 列；
- 不新增「推荐值」「合格线」「量程」或测量步骤的延伸说明；
- 名词卡 `tabindex="-1"`，跳到时可以聚焦并短暂高亮。

### 4.11 状态与空态

| 状态 | 呈现 | 口径 |
| --- | --- | --- |
| 5 篇常量 | 五份档案全部上页 | core 单测钉住 |
| 4 台实测 | 三格有值 + SOURCE | `gear_rx` 按 id 取数 |
| 1 台未收录 | 三格虚线 + NO DATA + `/gear` | 不补数字 |
| 名词 3 条 | 全部被指标行引用 | core 单测无孤儿 |
| 索引 5 行 | 静态目录；定位只滚动 | 呈现派生 |
| 页尾自测 | 0 题，不渲染 | 未登记 |
| 相关主题 | 0 条，不渲染 | 未登记 |
| 溯源 | 无，不渲染 | 未挂载 |
| 加载 / 错误 | 不出现 | 不发请求 |
| 窄屏 | 单列重排，无横滚 | 版式状态 |

### 4.12 本页没有的模块

没有搜索框、筛选 Tabs、排序控件、机型对比、评分卡、星级、排名、推荐指数、详情抽屉、收藏、已读、笔记、
复制、分享、导出、打印、分页、第二个题库、仪器连接、实时读数、扫频文件或测量时间线。索引与覆盖盘是
阅读辅助，不是筛选器或仪表。

### 4.13 内容保真

| 项 | 数量 | 核对 |
| --- | --- | --- |
| 评测 | 5 篇 | `RIG_REVIEWS` |
| 条件 | 20 条（5 × 4） | 逐字 |
| 指标名 / 怎么量 | 3 + 3（重复引用） | `REVIEW_GLOSSARY` |
| 主观 | 11 条 | 逐字 |
| 适用人群 / 结论 | 5 + 5 | 逐字 |
| 名词含义 / 怎么量 | 3 + 3 | 逐字 |
| 内容串 | **50 个（40 个唯一串）** | 产品页全文逐串命中 |
| 版面上页 | **80 段** | 5 ×（4 + 3 + 3 + 2–3 + 2）+ 3 × 3 |
| 搜索 | 5 条 | `core::search` |
| 页尾自测 / 相关 / 溯源 | 0 / 0 / 0 | 未登记 / 未挂载 |

---

## 5. 视觉样式说明

### 5.1 Token 与色彩角色

| 角色 | Token | 用途 |
| --- | --- | --- |
| 页面底 / 卡面 / 内凹 | `--bg` / `--surface` / `--surface-2` | 页面、档案卡、条件块与名词卡 |
| 分隔线 | `--line` / `--line-strong` | 卡边、格线、虚线空态 |
| 条件 | `--gold` / `--gold-ink` | 条件块边线、编号、未收录状态 |
| 实测 | `--blue` / `--screen-bg` | 读数格、实测状态、来源标签 |
| 主观 | `--accent` / `--accent-ink` / `--wash` | 印章、结论格、索引定位悬停 |
| 名词 | `--violet` / `--blue-wash` | 名词编号、名词跳转高亮 |
| 正文 / 次要 | `--fg` / `--muted` | 原文与标签 |
| 焦点 | `--blue` | `focus-visible` 轮廓 |

颜色只做「块的身份」，不单独承载语义：条件块有 `01` 与标题，实测有 `02`，主观有印章，名词有 `G-0N`。
亮色主题沿用同一组 token，读数格由 `--screen-bg` 切换为浅色屏，边框与文字对比保持可读。

### 5.2 档案语言

- **文件脊**：76px，`--surface-2` 底 + 右侧 `--line`；大号编号 + 竖排 `DOSSIER` + 状态 LED；
- **屏幕格**：深色 `--screen-bg` + `--screen-shadow`，只放读数，不画刻度或波形；
- **条件格**：`--surface-2` 底 + 金色区块边线；四格用 1px 线分隔；
- **印章**：accent 虚线 + 浅底 + 1° 旋转，只用于「主观 / 非本站实测」；
- **空读数格**：虚线 + 透明底，读者一眼能看出「这里没有数字」；
- **判定条**：结论格 accent 浅底 + 3px 左边线，人群格保持普通底。

### 5.3 字体与图标

- 页面标题 / 档案型号用 `--font-display`；编号、日期、单位、微标签用 `--font-mono`；
- 指标值等宽、`font-variant-numeric: tabular-nums`，负数用「−」；
- 图标只用 `F.iconSvg` 的 `chevron` / `arrow` / `external` 等既有图标；不用字符箭头冒充控件；
- 中文正文不小于 12px；9–10px 只出现在纯拉丁 / 数字微标签。

### 5.4 动效与主题

- 板块首帧 `S9.attrI` 错峰；跳转高亮用 `--dur` 级过渡；没有无限循环；
- 暗色与亮色共用结构，只换 token；亮色下 `--screen-bg` 变浅、金属光晕取消；
- 打印 / 导出不在本页；设计板不提供打印版。

---

## 6. 与旧页面的差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 立场句，随后直接第一篇 | 页头身份 + **覆盖盘 4/5** + 三条口径 + 4 项读数 |
| 结构 | 五张同款长卡首尾相接 + 一张名词表 | **00 索引 → 01 五份档案 → 02 名词表** |
| 条件 | 卡内第一段，和实测 / 主观同权 | **金色条件块置顶**：4 格 + 「先看这里」 |
| 实测 | 3 行 × 3 列表格；手机每表 640px 横滚 | **三格读数**：指标名 / 数值 / 怎么量；窄屏单列不横滚 |
| 来源 | 表下一行 12px 脚注，URL 折断 | **SOURCE 行**贴着实测格；URL 单独一行 |
| 主观 | 项目符号列表，与实测同权 | **SUBJECTIVE 印章** + 编号行；明确「非本站实测」 |
| 未收录 | 同形表格三格写「未收录」 | **虚线空读数格** + NO DATA 条 + `/gear` 动作 |
| 判定 | 人群 / 结论两列普通文本 | **04 / 05 判定条**：结论提级，人群保持次要 |
| 索引 | 没有；找 UV-5R 要滚约 2,776px | **5 行索引**：状态 / 时间 / 结论 + 一键定位 |
| 手机 | 五处卡片内 640px 横滚；文档 5,194px | 单列读数 / 条件；页面与卡内均无横滚；文档 9,591px |
| 视觉 | 通用知识页卡片 + 表格 | 档案语言：文件脊 / 覆盖 LED / 条件金 / 读数蓝 / 主观印章 / 名词紫 |
| 能力 | 5 篇 × 模板 + 3 条名词 | **一条不多**：无评分 / 排名 / 筛选 / 排序 / 比较 / 收藏 / 导出 / 存储 |

> 新页比旧页长：桌面正文段 +29.9%，手机 +84.7%。增长来自「把条件、读数、主观、判定拆成可读的块」与
> 5 行索引；如果评审认为过长，优先压缩条件格的说明与索引注释，不删任何一条原文或未收录状态。

---

## 7. 设计板落地

### 7.1 文件与登记

| 项 | 落点 |
| --- | --- |
| 板文件 | `docs/design/modern/s9/src/pages/pg_rig_reviews.js`（597 行；数据 `S9.RVW_*`、渲染 `S9.B.pg_rig_reviews`） |
| 样式 | `docs/design/modern/s9/style/page-specific.css` 的 `.s9-rvw-*` 段（页面布局、断点、手机预览） |
| 提升 | `docs/design/modern/s9/src/constants.js` 的 `PROMOTED_PAGE_BOARDS` 加入 `pg_rig_reviews` |
| 签名 | `PG_SIG_OVERRIDES['/rig-reviews'] = 'read'`（产品真实签名，族默认是 `tools`） |
| 数据契约 | `docs/design/modern/s9/src/core.js` 的 `S9.ROUTE_DATA_OVERRIDES['/rig-reviews']`（文档口径 `OVR-/rig-reviews`） |
| 页内定位 | `docs/design/modern/s9/src/runtime/actions.js` 的 `rvw-jump` 分支；只滚动 / 聚焦 / 高亮，不写 URL |
| 装配 | `s9-console-design.html` 既有的 `<script src="s9/src/pages/pg_rig_reviews.js">` |
| 覆盖矩阵 | `docs/design/modern/s9-console-page-coverage.md` 的 `/rig-reviews` 行改为「页面级板（原位重画）/ `read` / `OVR-/rig-reviews`」 |

### 7.2 数据与呈现的边界

| 类别 | 内容 |
| --- | --- |
| 原文数据 | 5 篇的 4 条件、11 条主观、5 条人群、5 条结论；3 条名词的名称 / 含义 / 怎么量 |
| 同源取数 | 4 台的三项指标由 `gear_rx::for_gear` 按器材 id 取；来源、核对日期、URL 随表 |
| 未收录 | `for_gear` 返回 `None` → 三格 `null` → 虚线空读数格 + NO DATA；不补 0 |
| 呈现派生 | 覆盖盘 4/5、5 枚槽、4 项读数、5 行索引、文件脊编号、页内锚点、颜色分区 |
| 外壳块 | 自测 0 / 相关 0 / 溯源 0；不画假按钮 |
| 写入边界 | 不写 URL / 不落盘 / 不发请求 / 不接仪器 |

### 7.3 计数

- `S9.pages` 仍为 **198**；
- 本页落板时页面级 **186** / 骨架 **0**；`PROMOTED_PAGE_BOARDS` 82 条；板号 **126 / 198**；
- 覆盖矩阵、`docs/README.md`、`docs/README.en.md` 与 `s9-console-data-todo.md` 已同步；
- 并行落板会继续改变页面级 / 骨架计数，最终以运行中的 `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 为准。

---

## 8. 验收

### 8.1 数据与源码

- [x] 50 个内容串在产品页中逐串命中；40 个唯一串；80 段版面上页。
- [x] 4 台指标值与 `crates/core/data/gear-rx.txt` 一致：107/107/−127、94/103/−133、76/78/−120、86/93/−123。
- [x] KX2 的窄间隔「3 kHz」与 glossary 的「间隔 2 kHz」原样保留，没有偷偷对齐。
- [x] UV-5R 条件「未收录 —— 本机不在 Sherwood 实测表内」、环境 / 仪表「未收录」、时间「—」原样保留。
- [x] 来源行与 `knowledge.rx-metrics-from` 的原文一致；URL 为 `http://sherweng.com/table.html`。
- [x] 未收录句与 `knowledge.review-measure-yourself` 一致；`/gear` 文案一致。
- [x] 3 条名词的 `id` 仍是 `glossary-0 / 1 / 2`；15 个指标名都能跳到对应名词。
- [x] 站内搜索 5 条、i18n 50 个内容串与 `core::search` / `rig_reviews.json` 对账；页尾 0 自测 / 0 相关 / 无溯源。

### 8.2 版式与无障碍

- [x] 1440 / 1400 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360：页面横向溢出 **0**。
- [x] 手机预览 360 / 390 / 480：页面横向溢出 **0**；卡片内也没有横向滚。
- [x] 五份档案在 390 下分别 **1,347 / 1,352 / 1,309 / 1,328 / 1,253px**；条件 2×2、实测 1 列、判定上下排。
- [x] 中文叶子 **0 个 < 12px**（1440–360 与 360 / 390 / 480 预览实测）。
- [x] axe（WCAG 2.1 AA）：暗 1400 / 暗 390 / 亮 1400 **0 违规**；incomplete 只有 `aria-valid-attr-value` 1 处
      （外壳）与 `color-contrast`（暗 1400 21、暗 390 50，多为主题透明底节点），没有新增违规。
- [x] 索引 `定位` 跳到 `rvw-ic-7300`、指标名跳到 `glossary-0`；`location.hash` 仍为 `#/pg_rig_reviews`；
      跳后目标 `data-hit=1` 并获得焦点。
- [x] 所有按钮 / 链接有可读名称；`article` 有 `aria-labelledby`；状态、条件、读数、主观、名词均为语义结构。

### 8.3 运行时与命令

```bash
node --check docs/design/modern/s9/src/pages/pg_rig_reviews.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
node --check docs/design/modern/s9/src/runtime/actions.js
# 从仓库根起服务后打开：
# http://127.0.0.1:8089/docs/design/modern/s9-console-design.html#/pg_rig_reviews
```

- [x] `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`。
- [x] `/rig-reviews` 精确落板到 `pg_rig_reviews`；meta `sig: 'read'`、`level: 'page'`，板头无「· 骨架」；
      板号 126 / 198。
- [x] 浏览器 console **0 error / 0 pageerror**；设计板渲染 0 个缺失板。
- [x] 数据契约面板 `availability` 为「编译期静态数据 + 机型库同源取数 · 本地可得；不接仪器、不发请求」。

---

## 9. 风险、取舍与后续

- **页面变长**：正文段桌面 +29.9%（4,903 vs 3,774）、手机 +84.7%（9,591 vs 5,194）。这是把三列表格拆成
  三格读数、把条件提成独立块、并加 5 行索引的代价。若评审认为过长，优先压缩条件提示与索引注释，
  不删原文、不删未收录状态、不把读数压成 90px 宽的三列。
- **索引是唯一新增动作**：它只做页内锚点，不改变数据、顺序或 URL。若产品不接受页内索引，可整体移除，
  页面其余结构不受影响。
- **未收录状态的误读风险**：虚线空读数格可能被看成「加载失败」。因此同时给了金色「未收录」、NO DATA 条、
  `数据时间 —` 与 `/gear` 入口，四处文字都说明这是数据事实，不是错误。
- **KX2 的口径不一致**：窄间隔 3 kHz，但 glossary 的「怎么量」仍写 2 kHz。这是原文现状；设计板保留，
  产品若改文案需同时改 core 与词典，不在本次设计范围内。
- **负号是显示层**：`display` 用排版减号，数据仍是数学负值；产品落地时可按等宽字体选择 ASCII 或 Unicode 减号，
  但不得改变数值。
- **覆盖盘 4/5 是派生**：新增评测或补录 UV-5R 时，覆盖盘、索引状态与页头计数会自动变化；不是写死的业务读数。
- **不构成购买建议**：本页只陈述已有评测与来源，不做评分、排名或推荐；购买与机型对比属于 `/gear`。

---

## 10. 附：设计板类名与文件

- 板文件：`docs/design/modern/s9/src/pages/pg_rig_reviews.js`（597 行）。
- 样式：`docs/design/modern/s9/style/page-specific.css` 的 `.s9-rvw-*` 段。
- 数据：`S9.RVW_TEXT` / `S9.RVW_RULES` / `S9.RVW_SOURCE` / `S9.RVW_METRICS` / `S9.RVW_REVIEWS` / `S9.RVW_COUNT`。
- 渲染：`S9.rvwState` / `S9.rvwReadout` / `S9.rvwSlot` / `S9.rvwRule` / `S9.rvwCoverage` / `S9.rvwIndexRow` /
  `S9.rvwSecHead` / `S9.rvwCondition` / `S9.rvwMetric` / `S9.rvwArticle` / `S9.rvwGlossCard` / `S9.B.pg_rig_reviews`。
- 主要类名：`.s9-rvw-page` / `-head` / `-coverage` / `-rule` / `-readout-row` / `-index` / `-idx-row` / `-file` /
  `-rail` / `-file-head` / `-cond` / `-metric` / `-source` / `-subj` / `-stamp` / `-verdict` / `-gloss` / `-layouts` /
  `-contract` / `-changed` / `-family`。
- 相关文档：[`s9-console-page-coverage.md`](s9-console-page-coverage.md)（§6 `/rig-reviews` 行）、
  [`s9-console-data-todo.md`](s9-console-data-todo.md)（本轮记录）、
  [`s9-console-design-spec.md`](s9-console-design-spec.md)（token / 无障碍 / 命名）。

---

<a id="landing"></a>

## 11. 产品落地记录（2026-12-29）

现代风 `/rig-reviews` 已按本方案落成 S9「评测档案台」（REVIEW DOSSIER）：页头（眉标 / 30px 标题 + 等宽后缀 `REVIEW DOSSIER` + 4 组派生计数 `5 篇 · 4 台有实测 · 1 台未收录 · 3 项指标` / 副标题 / 立场句 / 三条口径 `条件在前` / `指标同源` / `主观分开` / 三步读法索引 `00 索引 → 01 档案 → 02 名词` / 范围说明 / 机型库入口 + 360px 实测覆盖盘）→ 4 项读数 → 00 评测索引（5 行，`定位` 页内跳转）→ 01 五份档案（76px 文件脊 / 01 金色条件块 / 02 三格读数 + SOURCE 或 NO DATA / 03 主观印章 / 04–05 判定条）→ 02 指标名词表（3 条，保留 `glossary-0..2` 锚点）。像素风保留旧版「页头 + 五张同款长卡 + 名词表」（`pixel.rs`）。维度与设计板一致：无评分 / 星级 / 排名 / 筛选 / 排序 / 比较 / 收藏 / 已读 / 详情 / 导出 / 存储 / 请求；页内跳转只滚动、聚焦并高亮 2s，不改 URL；页尾没有自测 / 相关主题 / 溯源；设计板专用的状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考面板、页头签名徽标与页尾说明不进产品页。

- **文件与划分**：`crates/app/src/pages/rig_reviews/mod.rs` 拆为文件夹模块：`mod.rs` 按皮肤派发（`set_title("knowledge.rig-reviews")`；两套皮肤都渲染 core 中文原文，`data::use_knowledge_i18n()` 在派发前挂一次）；`pixel.rs`（`PixelRigReviewsPage`，旧版页头、五张长卡、指标表与名词表不变；`condition_row.rs` 只由像素风使用）。现代风拆为 `crates/app/src/pages/rig_reviews/modern/` 的 18 个文件：`page.rs`（`ModernRigReviewsPage`：页头、读数与 00 索引同步挂载；01 档案与 02 名词表各包 `Deferred`，占位 208rem / 15rem；页面统一持有 `HighlightTimer`）、`head.rs`（`ModernInstrumentHead` + 立场句 + 三条口径 + `ModernReadPath::Steps` + 范围说明 + 机型库入口）、`rule_chip.rs`、`coverage.rs` / `coverage_slot.rs`（360px 实测覆盖盘）、`readouts.rs`（`ModernReadoutBand` `Measured` + 色序 金 / 蓝 / 绿 / 紫）、`index_panel.rs` / `index_row.rs`（00 评测索引）、`dossiers.rs` / `article.rs` / `section_head.rs` / `condition_cell.rs` / `metric_cell.rs`（01 五份档案及内部小节）、`glossary_panel.rs` / `gloss_card.rs`（02 指标名词表）、`jump_button.rs`（索引「定位」与指标名共用的页内跳转按钮）、`labels.rs`（派生计数、口径、读数小注与无障碍名）、`tests.rs`（4 条单测）。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentCounts::Groups` 4 组）、`ModernReadPath`（`Steps`）、`ModernReadoutBand`（`Measured` + `tones` + `list_label`）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`，两块面板用默认正文内距 14px，不写 `flush`）、`ModernIcon`（`ChevronRight` / `ArrowRight`）、`Deferred`、`HighlightTimer`（`util::HighlightTimer`）、`util::{scroll_to_element, focus_without_scroll, set_attr_on_all}`、`TextValue`、`i18n::{t, tf, tp}`、`data::kt_tracked`、`kit::is_modern_at_mount()`。未新增跨页通用组件（`RvwJumpButton` 仅本页索引与指标名共用，留在页面目录）。
- **数据口径与 core 派生**（`crates/core/src/rig_reviews.rs`，均有单测）：5 篇评测、3 行指标与 3 条名词仍是唯一事实（50 个内容串 / 80 段上页不变）；新增 `ReviewCounts` + `review_counts()`（篇数 / 有实测 / 未收录 / 指标 / 名词 / 主观条数，实测数由 `gear_rx::for_gear` 覆盖派生）、`MetricReading` + `metric_reading()`（把一行读数拆成数值显示串 / 单位 / 窄间隔括注；负号显示层用 `−`，KX2 的 3 kHz 不统一成 2 kHz）、`condition_is_unlisted()`（按原文「未收录」标记判定条件格空态）。单测覆盖计数自洽（4 实测 / 1 未收录 / 11 条主观）、读数拆分与未收录、条件空态标记。
- **i18n**：新增 48 条三语 `knowledge.rvw-*` 词条（`i18n-pack` 重跑，zh / en / es 各 10,275 条；运行时语言包 en / es 各 10,275 条），复用既有词条（`knowledge.rig-reviews*`、`knowledge.review-*`、`knowledge.rx-metrics-from`、`knowledge.not-listed`、`knowledge.source`、`knowledge.anz-scope-label`、`knowledge.metrics`、`knowledge.fl-readout-aria`、`knowledge.pol-readpath-label`、`knowledge.fl-readpath-aria`、`knowledge.rcv-count-metrics`、`exam.formula-item-count`、`log.antenna`、`log.locate`、`radio.kp-kind-observed`、`common.meters`）。5 篇 × 五段模板与 3 条名词正文仍走 `kt_tracked`（`data/knowledge-i18n/{en,es}/rig_reviews.json` 键不变）；`rvw-count-*` / `rvw-gloss-*` 在 en / es 配了 `one` / `other` 复数变体（`rvw-scope` / `rvw-readout-reviews-sub` 是普通字符串，4 / 1 不触发单数）；多计数西语 / 英语文案按「名词在前 + 冒号」改写，通过 `i18n-check`。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/104-rig-reviews.css`（88 个 `md-rvw-*` 类，含通过共享列表声明的 `md-rvw-title-en` / `md-rvw-count`），在 `kit.css` 注册；`09-page-head.css` 19 + 1 + 2 处、`12-instrument.css` 6 处、`interaction.css` 2 处名单加入 `.md-rvw-page` / `.md-rvw-title-en` / `.md-rvw-count`；同步 `docs/ui/modern-classes.md`（6,528 → 6,616 个类，270 → 271 组）。两块面板用 `ModernPanel` 默认正文内距 14px，索引列表用负外边距贴到面板左右内沿（设计板同一口径）；断点归一化为 `(width >= 1024px)` / `(width < 1024px)` / `(width < 720px)` / `(width < 480px)`；色相只走 token（`--rvw-tone` 染线 / 图形、`--rvw-ink` 染文字），圆角走 `--md-r-*`。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · READ` / `NO INPUT · 只读` 签名徽标；设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考）与页尾说明；01 档案带 meta 的「段上页 / 唯一串」；读数小注「按器材 id 取数」改 `Rob Sherwood 表 · 与机型库同源`；面板 meta 只留可读计数（`5 篇 · 4 实测 / 1 未收录`、`5 篇 · 4 台有实测 · 1 台未收录`、`3 条 · 指标名互链到这里`）；保留读者提示（覆盖盘只标覆盖不显示读数；每篇按同一模板展开；未收录如实留空；索引定位不筛选 / 不排序 / 不比较；名词表只解释含义与怎么量）。
- **产品映射与取舍**：
  - **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 等宽后缀 / 4 组派生计数 / 副标题；立场句、三条口径、三步读法索引（共享 `ModernReadPath` 的 `00 / 01 / 02` 编号，金 / 蓝 / 紫）、`SCOPE` 范围说明与机型库入口放 `.md-rvw-head-main`；右栏 360px 为实测覆盖盘（`<1024` 落到主列之后铺满整宽）。
  - **页头动作**：机型库入口按设计板留在左列主区（共享 `ModernInstrumentHead` 的右栏被覆盖盘占用）；按钮可见文字 `GEAR LIBRARY 机型库`，不带会与可见文字不匹配的 `aria-label`。
  - **覆盖盘**：只标覆盖不显示读数；五槽状态来自 `RIG_REVIEWS` × `gear` × `gear_rx`，来源与核对日期来自 `gear_rx::SOURCE / CHECKED_ON`。
  - **4 项读数**：`ModernReadoutBand` 的 `Measured` 版式，`tones` 指定 `金 → 蓝 → 绿 → 紫`；第二格量词单独用 `knowledge.rvw-unit-rig`（`台` / `rigs` / `equipos`），第四格复用 `exam.formula-item-count`（`条` / `items` / `entradas`）；`<1024` 2 × 2、`<480` 数字 21px。
  - **索引与指标名跳转**：`RvwJumpButton` 统一触发 `jump_to()`：滚动到目标（让出吸顶导航）、`focus_without_scroll` 聚焦、目标与按钮 `data-hit="1"` 高亮 2s（`HighlightTimer`）；不写 URL hash、不筛选、不排序。指标名保留 `title` 悬停释义与 `aria-label`；索引行「定位」复用 `log.locate`。
  - **条件 / 实测 / 主观 / 判定**：`metric_reading()` 输出数值 / 单位 / 间隔三栏（屏幕读数格 + 未收录虚线空格）；`SOURCE` 行复用 `knowledge.rx-metrics-from` + `gear_rx::SOURCE_URL`；`NO DATA` 行复用 `knowledge.review-measure-yourself` / `review-go-to-gear`。印记 / 判定条 / 名词卡按设计板 1:1。
  - **占位与面板**：`Deferred` 占位 208rem（3328px）/ 15rem（240px），低于三语 × 13 档实测下限（01 档案最低 3398px · 中文 1440 / 1280，en / es 3798 / 3843px；02 名词表最低 251px · 中文 1440 / 1280，en / es 309 / 327px）；记录见 [performance.md](../../engineering/performance.md) §2；`rig_reviews_modern.spec.ts` 用 `MutationObserver` 守卫首帧挂页头 / 读数 / 索引与 01 / 02 分批挂载。
  - **设计板未改**：设计板 `pg_rig_reviews` 与 `.s9-rvw-*` 保持原样（本轮产品落地的断点 / 占位 / 文案清理按 `docs/ui/*.md` 规则处理），不重生成 press 快照。
  - **页尾边界**：`/rig-reviews` 未登记 `TOPIC_TOPS` / `RELATED`，未挂 `ProvenanceNote`，页面在 02 指标名词表之后自然结束；无页面级循环动画。

### 11.1 落地验证（2026-12-29）

- **静态守卫**：`cargo fmt --all --check` 零差异；`cargo make check-ui`（现代风圆角只走 `--md-r-*`、反向类名索引）；`cargo make check-structure`（6,616 个 `md-*` 类与索引一致、104 个 kit 分片与 `@import` 一一对应、断点白名单、文档内链通过）；`cargo make i18n-pack`（en / es 各 10,275 条）；`cargo make i18n-check`（三语各 10,275 条、覆盖率 100%、中文释义唯一、无死条目、无多计数文案）；`cargo make knowledge-i18n-check`；`cargo make e2e-check`（509 条 journey 唯一命中）。
- **clippy 与单测**：`cargo test -p ham-web-core rig_reviews` 9/9；`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-app rig_reviews::modern` 4/4。
- **行为验证（开发服 3000）**：`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/rig_reviews_modern.spec.ts` **13/13**（结构 / 页内定位与高亮 / 原地切换语言 / `Deferred` 分批挂载与占位 / 三语 × 13 档版式 / 5 组 axe 0 违规 / 像素风旧版冒烟）；`table_names.spec.ts -g "/rig-reviews"` 通过。e2e 路由用仓库 `data/knowledge-i18n` 合并词典，dev 产物缺该资源时三语正文也能验证。
- **终检与体积**：`cargo make ci` 的 check 全绿、release 前端构建完成后，`size-check` 因样式表 169,268 B 超出当时预算 169,000 B 报红 1 项；按 §11.1 的增量评估上调预算后复跑 `size-check` 通过。实测：主包 wasm raw 13,765,161 → **13,803,302 B（+38,141 B）**、br 3,418,792 → **3,429,927 B（+11,135 B ≈ +10.9 KiB）**；样式表 raw 2,066,746 → **2,093,384 B（+26,638 B）**、br 167,504 → **169,268 B（+1,764 B ≈ +1.7 KiB）**；JS 胶水 br 16,803 → **16,797 B（−6 B）**；`sw.js` br 5,311 → **5,338 B（+27 B）**；`decode-worker.js` br 2,896 B 不变。预算上限：wasm 3,430,000 → **3,450,000 B**（余 20,073 B ≈ 0.58%）、样式表 169,000 → **171,000 B**（余 1,732 B ≈ 1.01%）；`perf-budget.json` 基线与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步（2026-12-29）。

---

<a id="review"></a>

## 12. 落地自查与取舍（2026-12-29）

> 对象：本次 `/rig-reviews` 现代风落地变更（`crates/app/src/pages/rig_reviews/`、`104-rig-reviews.css`、`crates/core/src/rig_reviews.rs`、三语词条、e2e 与文档）。按 `s9-product-copy-cleanup.md` §5 自查清单与 `docs/ui/modern.md` 逐项过一遍。

| 项 | 取舍 / 结论 | 依据 |
| --- | --- | --- |
| 页头计数 | `5 篇 · 4 台有实测 · 1 台未收录 · 3 项指标`，计数全部由 `review_counts()` 派生 | 真实数据与派生口径 |
| 页头徽标 | `STATIC · 编译期` / `SIG · READ` / `NO INPUT · 只读` 整块不进产品 | `s9-product-copy-cleanup.md` §5 第 3 条 |
| 面板 meta | 留 `5 篇 · 4 实测 / 1 未收录`、`5 篇 · 4 台有实测 · 1 台未收录`、`3 条 · 指标名互链到这里`；去掉「段上页 / 唯一串」 | 同上 §5 第 5 条 |
| 读数小注 | 第二格改 `Rob Sherwood 表 · 与机型库同源`（去掉「按器材 id 取数」） | 派生说明不进产品页 |
| 面板正文内距 | 两块面板都用 `ModernPanel` 默认正文内距 14px，不写 `flush`；索引列表负外边距贴边 | `docs/ui/modern.md` §4.3（14px 规则） |
| 索引定位 | 只做页内锚点：滚动 / 聚焦 / 2s 高亮，不改 URL；不筛选、不排序、不做比较 | 方案 §2.4 / §4.3 |
| 指标名互链 | 从 `<a href="#glossary-N">` 改为按钮 + `RvwJumpButton`（与设计板一致）；锚点 `glossary-0..2` 保留，旧像素风仍用 `#glossary-N` | 方案 §3.4 / §4.10 |
| 字号 | 纯编号 / 英文小标 / 模型名保持 9–10.5px；含汉字标签走 12px 起（读数单位沿用 `--md-text-2xs`，中文 13px） | `docs/ui/modern.md` §2.3、§6 |
| 断点 | 归一化为 1024 / 720 / 480；720px 恰好三列指标格（`<720` 单列） | 现代风断点白名单 |
| 长文案 | 英文 / 西语模板改写为「标签：数字」结构，通过多计数文案检查；三语 × 13 档零横向溢出 | `i18n-check`、e2e |
| 逻辑分层 | 计数 / 读数拆分 / 条件空态判定下沉 `ham-web-core` 并配单测；`crates/app` 只做 DOM 与视图 | `AGENTS.md` 分层规则 |
| 跨页通用组件 | 未新增（复用 `ModernInstrumentHead` / `ModernReadPath` / `ModernReadoutBand` / `ModernPanel` / `ModernIcon` / `Deferred` / `HighlightTimer`）；`RvwJumpButton` 仅本页两处共用 | 复用优先 |
| 页尾与存储 | 无存储 / URL / 请求；页尾无自测 / 相关主题 / 溯源 | 方案 §2.4 |
| 名词表说明 | 三语去掉「不新增量程、门槛或推荐阈值」契约句，只留「解释含义与怎么量 + 指标名可跳转」 | `s9-product-copy-cleanup.md` §1 / §5 第 1 条 |
| 章节编号 | read 签名的章节计数器同时排除 `.md-rvw-page` 的面板标题与 `.md-rvw-band-title`；档案带只显示自带的 `01` | 原型 `.s9-rvw-band-title`（`page-specific.css:66135`）无伪元素 |
| 小屏标题与后缀 | 标题字号沿用共享页头 `<720` 26px / `<480` 24px（原型 24 / 21px，登记为取舍）；`<480` 英文后缀独占一行对齐原型（`104-rig-reviews.css`） | `docs/ui/modern.md` 共享页头规则；原型 `page-specific.css:66983–66989` |

---

<a id="refactory-review"></a>

## 13. 产品审核与修复跟踪（2026-12-29）

> 对象：本次 `/rig-reviews` 现代风落地变更（含暂存区全部 43 个文件），对照设计板 `pg_rig_reviews` + `.s9-rvw-*` 源码、`docs/ui/modern.md` §5.3 与 `s9-product-copy-cleanup.md` 逐项审核，并在开发服 3000 实测（1440 / 1024 / 390、深浅色、三语）与复跑相关门禁。**结论：P1 × 1、P2 × 2、P3 × 4**；以下 7 项已全部处理或确认已覆盖。

- [x] **RVW-R1 · P1｜未登记偏离原型 / 逻辑** 桌面 ≥1024px 档案带标题被 read 签名章节计数器注入伪元素编号，页面渲染成「01 01 评测档案 / DOSSIERS」（`.md-rvw-page` 只排除了 `.md-panel-head-title`）。修复：`interaction.css` 的 `h2:not(:where(…))` 两处排除名单加入 `.md-rvw-band-title`；`dossiers.rs` 注释纠正；e2e 在 `expectHeadCopy` 断言 `::before` 的 `content` 为 `none`；`modern-classes.md` 规则计数同步（`band-title` 1→3、`page` 44→45）。
- [x] **RVW-R2 · P2｜逻辑 / 交互状态** `RvwJumpButton` 先给按钮设 `data-hit="1"`，`on_jump` 里的 `clear_marks()` 随即清掉 → 按钮 2s 高亮从未生效（原型 `actions.js:1385–1393` 目标与按钮同时亮）。修复：`jump_to()` 改为先判目标、再清旧标记并点亮目标，返回 `bool`；`on_jump` 为 `Callback<String, bool>`（目标缺失时保持原状）；`RvwJumpButton` 在命中后把 `data-hit` 落回被点按钮；e2e 断言按钮 `data-hit` 出现与 2.4s 后清除。
- [x] **RVW-R3 · P2｜设计期说明文字泄漏** `knowledge.rvw-gloss-intro` 三语尾部仍带「不新增量程、门槛或推荐阈值」契约措辞（违背清理口径 §1 与 `/meters` 先例）。修复：zh / en / es 删除该句，`i18n-pack` 重跑；`modern/tests.rs` 与 e2e 页内文本禁用词均补「不新增」。
- [x] **RVW-R4 · P3｜规范（文档对齐）** `docs/ui/modern.md` 读数底色写 `--md-surface-2`（实现与原型为 `--md-surface`）；「`read` 签名不计章节号」表述补上档案带与排除名单。修复：同批改齐，并登记 `<480` 后缀换行与标题字号取舍。
- [x] **RVW-R5 · P3｜未登记偏离原型（小屏）** `<480` 英文后缀未按原型独占一行；标题字号 26 / 24px 与原型 24 / 21px 不同。修复：`104-rig-reviews.css` 在 `<480` 补 `.md-rvw-title-en { flex-basis: 100% }`（规则计数 `title-en` 1→2），e2e 在各档宽度断言；标题字号沿用共享页头规则并登记为取舍（§12）。
- [x] **RVW-R6 · P3｜规范（文档事实）** §11 复数变体清单误把 `rvw-scope` / `rvw-readout-reviews-sub` 写成 `one / other` 对象；实际只有 `rvw-count-*` / `rvw-gloss-*` 为复数对象。修复：§11 文案更正。
- [x] **RVW-R7 · P3｜逻辑（数据不变式）** 索引 / 档案 / 覆盖盘用 `gear::by_id` 跳过缺失器材，而 `review_counts()` 按全部 `RIG_REVIEWS` 计数。核对：core 单测 `every_review_points_at_a_rig_in_the_library`（`crates/core/src/rig_reviews.rs:281`）已钉住每个 `rig_id` 都能在器材库查到，无需改码，登记为已覆盖（见 §12 的「章节编号」与本节）。
- [x] **复核验证（2026-12-29）**：`cargo fmt --all --check` 通过；`cargo make check-ui`、`check-structure`（6,616 个 `md-*` 类与索引一致）、`i18n-pack`、`i18n-check`（三语各 10,275 条、无死条目、运行包新鲜）、`e2e-check`（509 条 journey）通过；`cargo clippy -p ham-web-core -- -D warnings` 与 `cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 通过；`cargo test -p ham-web-core rig_reviews` 9/9、`cargo test -p ham-web-app rig_reviews::modern` 4/4；开发服 3000 跑 `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/rig_reviews_modern.spec.ts tests/rig_reviews.spec.ts` **15/15**（现代风 13 + 像素旧版 2；新增伪元素 `none` / 按钮 `data-hit` / `<480` 后缀换行断言）；`cargo make build-web` + `cargo make size-check` **68 项资源均在预算内**（wasm br 3,430,060 B、样式表 br 169,209 B、JS 胶水 16,820 B、`sw.js` 5,317 B）。未运行全量 `cargo make ci`（本次改动按范围跑了定向检查 + release 构建 + 体积预算；全量 clippy / 单测留待提交前 `ci` 收口）。
- **提交前必须修复**：无（RVW-R1–R6 已修，R7 已覆盖）；**可选后续**：无。
