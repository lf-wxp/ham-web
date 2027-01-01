# S9 · DXCC 稀有度榜单页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 产品落地**。描述 `/most-wanted` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_most_wanted`（`docs/design/modern/s9/src/pages/pg_most_wanted.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-rare-*` 段）。
> **2027-01-01 已按本方案落成现代风产品页**（`crates/app/src/pages/most_wanted/modern/`，像素风保留旧版「实时榜 + 稀有度概念 + 进度追踪 + 追台策略」四块
> `pixel/`）；落地文件、设计期说明清理、取舍与验证见 §10，审核与修复见 §11、第二轮审核与修复见 §12（`#review-2`）；页尾仍由路由外壳追加「自测 3 题」与「相关主题」。
> **落板阶段产品页基线**：`crates/app/src/pages/most_wanted/`（`most_wanted_page` / `live_ranking` / `wanted_tracker`）仍是「一份远端实时榜 + 一份本地清单 + 两段静态文字」的四块结构。
> **功能基线**：`crates/app/src/pages/most_wanted/` 与 `crates/core/src/most_wanted.rs` 的**现行全部功能**——
> ① Club Log 实时最稀有榜（`GET /api/most-wanted`，名次 + ADIF 编号，加载 / 失败 / 空三态）；
> ② 4 条稀有度概念（`WANTED_CONCEPTS`）；③ 20 条内置稀有实体清单（`WANTED_ENTITIES`：前缀 / 实体名 / 稀有度），含搜索、手动勾选（`localStorage dxcc_wanted_done`）、通联日志前缀自动识别、`已通联 = 手动 ∪ 日志` 的 0–20 进度；
> ④ 4 条追台策略（`WANTED_TIPS`）；页尾外壳追加的「自测 3 题」（`/most-wanted → 操作`，A 类题库）与「相关主题」3 条（DX 技巧 / DX 远征 / DX 奖状）。
> 数据来自 `crates/core/src/most_wanted.rs`、`crates/server/src/most_wanted.rs`、`topic_quiz::TOPIC_TOPS` 与 `related::RELATED`。逐项对照见 §1.1 与 §4.0。
> **不进入本页基线**：本页**不是**全量 DXCC 实体表（只有 20 个常追稀有前缀），**不**把实时榜 ADIF 编号映射成实体名，
> **不**新增实体、排序按钮、详情、收藏、导出、刷新按钮、第二个请求或 URL 参数；个人奖状进度属于 `/log` 与 `/progress`，DX 技巧属于 `/dx`，远征动态属于 `/dxpedition`。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-rare-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/most-wanted` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`（设计板签名 `browse`、数据契约 `OVR-/most-wanted`）。`PG_SIG_OVERRIDES['/most-wanted'] = 'browse'`：
> 产品 `PageSignature` 是 `Browse`（`crates/core/src/interaction.rs` 的 `Self::Browse` 分支含 `/most-wanted`），
> 而注册表族 `operating` 的默认签名是 `log`，板头按真实签名显示 `browse`，族名只留作版式参考。
> `S9.pages` 仍为 **198** 张：收尾后页面级 / 骨架为 **186 / 0**（含同期其它页提升，以 `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 为准）；规格 / 组件板仍 12 张。落板方式见 §7.3，验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品按 token 的实现见 §10，
> 像素风保留旧版不随现代风重写。设计板不模拟 `KnowledgePage` 的粘性页头与滚动浮现，也不模拟站点页脚。

---

## 0. 结论速览

把「两份名单上下相叠 + 两段文字」改成一座**稀有度判读台（RARITY BOARD）**：

1. **先把两份名单分开**。旧页把 Club Log 实时榜与 20 条本地清单上下相叠，读者容易当成同一份榜；新页用
   `01 实时稀有榜 / LIVE`（远端只读）与 `02 猎取清单 / WATCHLIST`（本地可写）两块分开叙述，页头 `SCOPE` 明说
   「名次是 Club Log 全球需求序、清单是 core 的 20 条常追前缀，不能按名次对齐」，实时榜的 ADIF 编号在本页不映射实体名。
2. **先给结构，再给榜单**。旧页第一屏是标题 + 30 枚 `#n DXCC 编号` 小片平铺；新页在页头右侧给一张
   **三档阶梯样本**（极稀有 5 / 稀有 11 / 较稀有 4，20 格刻度），下面 4 项读数先回答「这份清单是什么」，再进入实时榜。
3. **把 30 枚小片做成两列名次台**。旧页标题写死「Top 15」却渲染 30 枚；新页连续 1–30、名次条只按名次递减
   （**不表示通联量**）、ADIF 编号等宽显示，标题与计数取返回条数，并写明「最多 30 条、服务端缓存 6 小时」。
4. **把 20 行平铺做成三档分组清单**。旧页的稀有度第三列只以 12px 灰字出现在行尾；新页把三档显性化为组头，
   每组带计数与 `CORE ORDER` 标记，行内保留勾选框、前缀、实体名、「日志」标签与三格热度；进度从一行加粗为
   20 格 + `手动 / 日志` 分计，且**固定行动色、不因满格转绿**。组内顺序与 core 原序一致。
5. **把概念与策略做成读法双栏**。旧页是两张普通卡（概念两列、策略圆点）；新页 `03 读法与策略` 两栏：
   4 条概念带编号与术语、4 条策略按 01–04 排列，原文逐字保留，编号只表示阅读顺序。
6. **状态被显式画出来**。旧页实时榜只有「加载中 / 不可用」两段文字，搜索无命中是空白列表；新页给出状态矩阵 +
   三张状态样本（LIVE LOADING / LIVE ERROR·EMPTY / SEARCH NO HIT），失败文案指向下方 02 清单，空态补明确文字。
7. **页尾三格，位置不变**。自测 3 题 / 相关主题 3 条 / 溯源缺席合成 `04 页尾` 三格，写清行为与归属；仍由
   `main_content.rs` 追加，本板只标位置，不复制题干、不画假按钮。
8. **能力一条不多**。仍是 1 次实时请求 + 本地勾选 + 搜索 + 日志识别 + 20 格进度；不新增实体、排序、详情、收藏、
   导出、刷新、第二个请求或 URL 参数。

一句话：**从「两份名单相叠 + 两段文字」变成「页头三档阶梯样本 → 01 远端实时榜 → 02 本地猎取清单 →
03 读法与策略 → 04 页尾位置」——数据仍是那 30 条上限 + 20 + 4 + 4 + 页尾 3 + 3，两份名单分开读，实时榜只给名次与编号。**

> **实测口径**（详见 §1.2、§3.4 与 §8）：
> - 旧页面（3000 端口产品页，像素风默认皮肤）1440×1000：文档 **2,836px**；页头 **74px**；
>   「Club Log 实时榜」卡 **214px**（实测 API 返回 30 条，小片平铺）；「稀有度概念」卡 **197px**；
>   「通联进度追踪」卡 **922px**；「追台策略」卡 **185px**；「自测 3 题」卡 **776px**；「相关主题」卡 **113px**；横向溢出 **0**。
> - 旧页面 390×844：文档 **3,432px**；页头 **50px**；实时榜 **513px**；概念 **335px**；清单 **922px**；
>   策略 **201px**；自测 **848px**；相关主题 **113px**；横向溢出 **0**。
> - 旧页面现代风 1440 / 390：文档 **2,845 / 3,657px**；页头 **88 / 92px**；四块 **205 / 191 / 875 / 179px**
>   与 **547 / 329 / 875 / 195px**；横向溢出 **0**。
> - 新设计板 `pg_most_wanted` 1440：页面 **1,114×4,908px**；页头 **302px**；4 项读数 **86px**；
>   01 实时榜 **677px**；02 猎取清单 **781px**；03 读法与策略 **354px**；04 页尾 **317px**；
>   状态 **634px**；版式 **263px**；契约 **679px**；改版对照 **382px**；族级 **244px**；横向溢出 **0**。
> - 1200：页面 **874×5,367px**；页头 **340px**；01 **697px**；02 **801px**；03 **354px**；04 **317px**；横向溢出 **0**。
> - 1024：页面 **698×5,846px**；页头 **562px**；01 **697px**；02 **829px**；03 **430px**；04 **365px**；横向溢出 **0**。
> - 900：页面 **586×6,805px**；页头 **562px**；01 **717px**；02 **945px**；03 **574px**；04 **673px**；横向溢出 **0**。
> - 720：页面 **642×7,138px**；页头 **558px**；读数 **171px**；01 **716px**；02 **1,219px**；03 **574px**；04 **673px**；横向溢出 **0**。
> - 640 / 480 / 390 / 360：页面 **562×7,222 / 430×7,899 / 340×8,709 / 310×8,997px**；
>   正文段 **3,931 / 4,274 / 4,779 / 5,001px**；三档均 **0 横向溢出**。
> - 手机预览 360 / 390 / 480：屏内页面 **312×8,903 / 342×8,682 / 432×7,934px**；正文段
>   **4,852 / 4,711 / 4,249px**；**0 横向溢出**。
> - 桌面正文段（页头→04 页尾）**2,517px**，相对旧像素风 **1,592px** 为 **+58.1%**；相对旧现代风 **1,538px** 为 **+63.7%**。
>   移动正文段 **4,852px**，相对旧像素风 **2,021px** 为 **+140.1%**；相对旧现代风 **2,038px** 为 **+138.1%**。
>   增长来自 30 条实时榜从「小片」变成可扫读的两列台、20 条清单加了三档组头与工具栏、页头加了阶梯样本；
>   旧页自测 776 / 848 与相关 113 / 113 收缩为 **317 / 801px** 的三格摘要（不渲染题目）。
> - 本次验证：`node --check` 通过（`pg_most_wanted.js` / `constants.js` / `core.js`，并全量扫描 `s9/src`）；
>   `S9.pages.length = 198`；`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；
>   `/most-wanted` 精确落板到 `pg_most_wanted`（签名 `browse`、级别 `page`，板头无「· 骨架」，板号 **142 / 198**）；
>   板内实例数：20 条实体行 / 30 条名次行 / 4 条概念 / 4 条策略 / 3 组三档 / 4 项读数 / 3 个页尾格；
>   core 的 **20 条实体 + 4 条概念 + 4 条策略 + 3 条相关**在板内**逐字命中**；浏览器控制台 **0 error / 0 pageerror**；
>   axe（WCAG 2.1 AA）暗 / 亮 × 1440 / 390 **0 违规**；九档宽度 + 360 / 390 / 480 手机预览均 **0 横向溢出**
>   （宽表只在自身 `.s9-rare-tw` 容器内横向滚动）。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「DXCC 稀有度榜单」、副标题「DXCC 世纪俱乐部最稀有榜 · 稀有实体追台」；`set_title("shell.dxcc-most-wanted")` | `shell.dxcc-most-wanted` / `log.dxcc-most-wanted-list` |
| 实时稀有榜 | `LiveRanking` 卡：进入页面 `spawn_local` 请求一次 `GET /api/most-wanted`，把 `entries[{ rank, adif }]` 平铺成 `flex-wrap` 小片；底部固定来源文案 | 服务端 Club Log `api=1`、`JsonCache` 6h、`TOP_N=30`；客户端只请求一次，无重试 |
| 实时榜加载态 | `LoadingBlock`，文案「正在获取实时榜单…」 | `loading = RwSignal(true)` |
| 实时榜失败 / 空态 | 固定文案「实时榜单暂不可用，以下为内置参考清单（按稀有度排序）。」（`failed` 或 `entries` 空） | 不补 0、不补假条目 |
| 稀有度概念 | 一张卡：标题「稀有度概念」，`WANTED_CONCEPTS` 4 条（术语 / 说明）两列网格 | `WANTED_CONCEPTS: [(&str,&str); 4]` |
| 猎取清单 | `WantedTracker` 卡：`Input` 搜索 + `ProgressRow` + 20 行（`Checkbox` + 前缀 + 实体名 + 「日志」标签 + 稀有度） | `WANTED_ENTITIES: [(&str,&str,&str); 20]` |
| 清单勾选 | `Checkbox` 切换写入 `localStorage["dxcc_wanted_done"]`（前缀字符串数组） | `storage::get_json` / `set_json` |
| 日志识别 | 读 `logbook.entries` 全部 QSO 呼号 → `wanted_prefix()`（呼号 → DXCC 编号 → 20 前缀）命中即视为已通联 | `use_log_store()`（非响应式快照） |
| 进度口径 | `已通联 = 勾选集合 ∪ 日志命中集合`，范围 0–20；`ProgressTone::Accent` 固定行动色 | 不因满格转绿 |
| 清单搜索 | 前缀 / 实体名不区分大小写包含匹配；只过滤列表，不改勾选、不写 URL | `query = RwSignal<String>` |
| 追台策略 | 一张卡：标题「追台策略」，`WANTED_TIPS` 4 条圆点列表 | `WANTED_TIPS: [&str; 4]` |
| 页尾自测 | 路由外壳 `TopicQuiz`：`/most-wanted → 操作`，A 类题库抽 3 题；单选 / 多选、作答即判分、显示已答 / 答对、可「换一组」；无候选整块不出现 | `topic_quiz::TOPIC_TOPS` + 本地题库 |
| 页尾相关主题 | 路由外壳 `RelatedTopics`：3 条 chip：DX 技巧 / DX 远征 / DX 奖状 | `related::RELATED['/most-wanted']` |
| 多语言 | 页头 / 区块标题走 `t()`；概念 / 清单实体名 / 策略 / 稀有度走 `kt_tracked()`（知识库词典） | `data/knowledge-i18n/{en,es}/most_wanted.json`（34 组键） |
| 站内搜索 | `WANTED_CONCEPTS` 4 条 + `WANTED_TIPS` 4 条，共 8 条 | `core::search`（`pairs` + `tips`） |
| 页面签名 | `PageSignature::Browse`（`interaction.rs` 的 `Self::Browse` 分支含 `/most-wanted`） | 无 URL 筛选参数 |
| 页尾溯源 | **没有**：页面组件不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

> **基线口径**：本页是「1 份远端实时榜（名次 + ADIF）+ 1 份 20 条本地清单（搜索 / 勾选 / 日志识别 / 进度）+ 4 概念 + 4 策略」。
> 它**没有**全量 DXCC 实体表、ADIF→实体名映射、实体详情、排序、收藏、导出、刷新按钮、第二个请求、URL 筛选或页尾溯源。
> 实时榜与本地清单是**两份独立数据**，不能按名次或编号对齐。

### 1.2 旧页面的结构问题（实测）

测量环境：3000 端口热更新产品页 `/most-wanted`，Chrome；桌面 1440×1000、移动 390×844（Playwright viewport）。
读数为 `getBoundingClientRect` / `getComputedStyle` / DOM 计数实测；产品页现行像素风默认皮肤，实测时 `/api/most-wanted` 返回 30 条。

1. **两份名单相叠，被当成同一份榜**。桌面首屏：实时榜在上（30 枚小片）、20 条清单紧随其后，两块都是「标题 + 卡」，
   读者会把 `#1 DXCC 344` 与清单第 1 行 `P5 朝鲜` 当成同一实体的两种显示；实际一份是 Club Log 全球需求序、一份是 core 的常追前缀，口径完全不同。
2. **标题写死「Top 15」，实际返回 30 条**。实时榜标题 `log.club-log-live-most` 写「Top 15」，但服务端 `TOP_N=30`、
   实测渲染 30 枚小片；标题与计数不自洽。
3. **30 枚小片是纯平铺**。桌面 214px、移动 513px 全是 `flex-wrap` 的小片，没有名次台、没有名次条，也看不出「名次条只随名次递减、不表示通联量」这条口径；
   移到了窄屏就是一串换行文字。
4. **清单把稀有度压成行尾灰字**。20 行的稀有度（极稀有 / 稀有 / 较稀有）只有 12px，三档结构不可见；桌面清单卡 922px、移动也是 922px，
   读者只能逐行读，看不到「20 = 5 + 11 + 4」。
5. **进度是一行，勾选口径不解释**。勾选 = 手动 ∪ 日志，但页面只在行尾给一枚「日志」标签，不说明「日志命中不会因取消勾选而消失」；
   进度条固定行动色这件事也没有交代。
6. **实时榜状态只有两段文字**。加载是一句 + 骨架，失败 / 空是一句固定文案；搜索无命中是空白列表，没有明确空态；
   失败时没有告诉读者「下方清单仍可用」。
7. **概念与策略是两张同权普通卡**。4 条概念两列、4 条策略圆点，和其他知识卡无差别；没有「先读概念、再按策略行动」的顺序。
8. **页头没有规模，也没有边界**。旧页头只有标题与副标题；读者不知道有 20 条内置实体、3 档稀有度、实时榜最多 30 条，
   也不知道实时榜与本地清单的关系。

### 1.3 与相邻页面的分工（不能混）

| 路由 | 内容 | 与本页的边界 |
| --- | --- | --- |
| `/most-wanted` | Club Log 实时最稀有榜（名次 + ADIF）+ 20 条常追稀有实体清单 + 稀有度概念 + 追台策略 | 本页只做稀有度判读与猎取清单 |
| `/dx` | DX 远距离通信技巧（分裂操作 / 收听间隙 / DX 窗口 / pileup） | 本页不画通联技巧细节，页尾只给入口 |
| `/dxpedition` | DX 远征组织与计划 | 本页不画远征日程、团队、经费 |
| `/awards` | 7 种 DX 奖状总表 | 本页不画奖状门槛与计数对象 |
| `/log` `/progress` | 通联日志与个人奖状进度 | 本页只把日志呼号用于清单识别，不显示个人奖状进度 |
| `/dxcc-map` | DXCC 实体着色地图 | 本页不画世界地图、实体边界 |
| `/dashboard` | 太阳 / 地磁 / DX 热点 / DXCC 稀有度聚合 | 本页不是聚合仪表盘，只做单一稀有榜 + 清单 |
| `/propagation` | 传播与电离层 | 本页不画传播预测或开通判断 |

> 这八条边界决定新页只做**稀有度判读 + 猎取清单**：不画全量实体表、不画地图、不画奖状、不画远征、不画传播。
> 页头 `SCOPE` 直接把「两份名单不能对齐」与 `/dx` `/dxpedition` `/awards` 的分工指出来。

---

## 2. 设计概念

### 2.1 稀有度判读台 / RARITY BOARD

旧页是「两份名单相叠 + 两段文字」，新页是一座**按远端 / 本地两条轨道判读稀有度的台面**：

- **判读头（BOARD HEAD）**：`DXCC / MOST WANTED` kicker + 32px 标题 + `RARITY BOARD` 英文标 + 「20 个内置实体 / 3 档稀有度 / 实时榜最多 30 条」计数行；
  副标题与一段 `intro` 明说「两份名单分开读、不能按名次对齐、ADIF 不映射实体名」；右侧 360px 阶梯样本卡画 `5 + 11 + 4 = 20`。
- **四格读数**：`20 内置实体 / 3 稀有档 / 30 实时上限 / 8 条概念与策略（4 + 4）`，先给规模再进内容。
- **01 实时轨道**：两列名次台，1–30 连续、名次条、ADIF 编号、来源状态条；标注「示意样本 · 非实时」与「名次条不表示通联量」。
- **02 本地轨道**：搜索 + 20 格进度 + 三档分组清单；勾选 / 日志并集口径写进组头与页脚。
- **03 读法轨道**：概念与策略双栏，编号只表示阅读顺序。
- **04 页尾轨道**：自测 / 相关 / 溯源三格，只标位置。

### 2.2 六条设计原则

1. **两份名单分开**：远端只读、本地可写，标题、边框、页头 `SCOPE` 三处都分开叙述，禁止按名次对齐。
2. **结构先行**：先在页头给出 `20 = 5 + 11 + 4`，再给 30 条实时榜与 20 条清单；读者先懂结构，再读条目。
3. **名次不冒充数据**：名次条只编码名次递减，明确标注「不表示通联量」；ADIF 编号是标识，不是实体名。
4. **稀有度显性化**：core 第三列升成三组组头 + 三格热度 + 组计数；组内保持 core 原序，不新增档位、不重排。
5. **状态可见**：实时榜三态、搜索两态、日志识别与 0/20–20/20 都画出来；空态补文字，不补假数据。
6. **能力守恒**：一次请求、本地勾选、搜索、日志识别、进度——一条不多；页尾两块仍归外壳。

### 2.3 版式概念示意

```
┌──────────────────────────────────────────────┬──────────────────────┐
│ DXCC / MOST WANTED                            │ RARITY LADDER        │
│ 稀有度榜单   RARITY BOARD   20 实体/3 档/≤30  │ ▸ 极稀有 05 ███       │
│ 副标题 · 两份名单分开读的 intro · SCOPE 边界  │ ▸ 稀有   11 ██        │
│                                              │ ▸ 较稀有 04 █         │
│                                              │ 20 格刻度 · 结构样本  │
├──────────┬──────────┬──────────┬──────────────┴──────────────────────┤
│ 20 实体  │ 3 稀有档 │ ≤30 实时 │ 8 条概念+策略                        │
├──────────┴──────────┴──────────┴─────────────────────────────────────┤
│ 01 实时稀有榜 / LIVE   来源状态条 · 两列名次台 1–15 / 16–30          │
├──────────────────────────────────────────────────────────────────────┤
│ 02 猎取清单 / WATCHLIST  搜索 + 20 格进度(手动/日志)                 │
│   极稀有组(5) / 稀有组(11) / 较稀有组(4)：勾选 · 前缀 · 实体 · 日志  │
├──────────────────────────────┬───────────────────────────────────────┤
│ 03 稀有度概念(4)             │ 追台策略(4)                            │
├──────────────────────────────┼───────────────────────────────────────┤
│ 04 自测 3   │ 相关 3  │ 溯源 —                                          │
├─────────────┴─────────┴──────────────────────────────────────────────┤
│ 状态矩阵 / 版式 / 数据契约 / 改版对照 / 族级参考                    │
└──────────────────────────────────────────────────────────────────────┘
```

### 2.4 术语与口径

| 词 | 本页含义 | 不是 |
| --- | --- | --- |
| 实时榜 / LIVE | Club Log `api=1` 返回的名次 → ADIF 编号，服务端缓存 6h、最多 30 条 | 全量 DXCC 实体表、实体名清单 |
| 名次条 | 只随名次递减的宽度示意 | 通联量、稀有度分值 |
| ADIF 编号 | DXCC 实体数字标识 | 可被本页翻译成实体名 |
| 猎取清单 / WATCHLIST | `WANTED_ENTITIES` 20 条常追前缀 | 用户自建清单、可新增实体 |
| 已通联 | 手动勾选 ∪ 日志前缀命中，0–20 | 按钮可增项、可写回日志 |
| 三档 | core 第三列的 极稀有 / 稀有 / 较稀有 | 本页新增分类或排序 |
| 示意样本 | 板内用于排版的 30 条名次与 6/20 勾选状态 | 真实榜单与个人存档 |

---

## 3. 版式布局

### 3.1 桌面（≥ 1025px）

- **页头**：左文（`kicker` / 标题 + 英文标 + 计数行 / 副标题 / `intro` / `SCOPE`），右侧 360px `s9-rare-specimen` 阶梯样本卡；
  样本卡画 `5 / 11 / 4` 三档横条 + 20 格刻度 + `SOURCE · WANTED_ENTITIES / 20 · 3 BANDS`，标「结构样本 · NON-LIVE」。
- **4 项读数**：一行四格（实体 / 档位 / 实时上限 / 概念 + 策略）。
- **01 实时榜**：来源状态条（SOURCE · CLUB LOG / api=1 + 「示意样本 · 非实时」标记）→ 三条图例（RANK / ADIF / RANK BAR 口径）→
  两列 `1–15 / 16–30` 名次台，每行「名次 + ADIF 标识 + 名次条」；底部两条来源 / 缓存口径注。
- **02 猎取清单**：工具栏左搜索（label + 输入 + 命中数提示）、右进度（20 格 + `手动 / 日志` 分计 + 固定行动色注）；
  下方三档分组，每组组头（热度 + 档名 + 计数 + 示例 x/y + CORE ORDER），组内每行「勾选框 + 前缀 + 实体名 + 日志标记 + 热度 + 档名」。
- **03 读法与策略**：两栏，左 4 条概念（编号 + 术语 + 说明），右 4 条策略（编号 + 原文）。
- **04 页尾**：三格（自测 3 / 相关 3 / 溯源 —）。
- 其后依次为状态、版式、数据契约、改版对照、族级参考五个设计板专用面板。

### 3.2 平板（721–1024px）

- 页头纵排，阶梯样本整宽且 ≤ 460px；4 项读数仍一行四格。
- 01 实时榜仍两列；02 清单每组两列；03 仍两栏。
- 04 页尾：≥ 901px 三格，≤ 900px 单列。
- 900px 实测：页头 562px、01 717px、02 945px、03 574px、04 673px，横向溢出 0。

### 3.3 窄屏（≤ 720px，含 480 / 390 / 360）

- 4 项读数 2×2；01 实时榜保持两列（每列 15 行），360 下每列约 137px，名次条缩短但保留；02 清单单列三组；03 概念与策略上下排列；04 页尾单列。
- 手机预览 360：页头 782px、读数 163px、01 943px、02 1,377px、03 786px、04 801px；
  `board.scrollWidth = board.clientWidth = 312`，横向溢出 0。长实体名换行不截断，名次条随容器缩放。
- 窄屏行内不再重复档位文字（组头已经写明档位），给实体名留整行宽度；搜索框、20 格进度与组头始终在清单顶部。

### 3.4 实测口径

| 视口 | 页面尺寸 | 页头 | 读数 | 01 实时 | 02 清单 | 03 概念 | 04 页尾 | 横向溢出 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1440 | 1114×4908 | 302 | 86 | 677 | 781 | 354 | 317 | 0 |
| 1200 | 874×5367 | 340 | 86 | 697 | 801 | 354 | 317 | 0 |
| 1024 | 698×5846 | 562 | 86 | 697 | 829 | 430 | 365 | 0 |
| 900 | 586×6805 | 562 | 86 | 717 | 945 | 574 | 673 | 0 |
| 720 | 642×7138 | 558 | 171 | 716 | 1219 | 574 | 673 | 0 |
| 640 | 562×7222 | 558 | 171 | 716 | 1239 | 574 | 673 | 0 |
| 480 | 430×7899 | 643 | 163 | 856 | 1298 | 613 | 701 | 0 |
| 390 | 340×8709 | 754 | 163 | 917 | 1377 | 786 | 782 | 0 |
| 360 | 310×8997 | 841 | 163 | 956 | 1435 | 786 | 820 | 0 |
| 390（手机预览） | 342×8682 | 717 | 171 | 904 | 1358 | 748 | 813 | 0 |
| 360（手机预览） | 312×8903 | 782 | 163 | 943 | 1377 | 786 | 801 | 0 |
| 480（手机预览） | 432×7934 | 628 | 171 | 844 | 1299 | 594 | 713 | 0 |

> 页头「高」在平板变高，是因为阶梯样本从右列挪到下方整宽块；这是预期的重排，不是溢出。
> 宽表（数据契约 / 改版对照）只在自身 `.s9-rare-tw` 容器内横向滚动，不是页面级溢出。

---

## 4. 各功能模块的呈现方式

### 4.0 旧模块 → 新位置（逐项对照）

| 旧模块 | 新位置 | 呈现方式 | 数据 / 状态不变 |
| --- | --- | --- | --- |
| `PageHeader` 标题 + 副标题 | 页头 `s9-rare-head` | 标题 + 英文标 + 计数行 + intro + SCOPE + 阶梯样本卡 | `t()` 词典，逐字 |
| 实时榜标题「Top 15」 | 01 面板头 | 「最多 30 条」口径 + 返回条数计数 | 服务端 `TOP_N=30`，不再写死 15 |
| 30 枚小片 | 01 两列名次台 | 连续 1–30 + 名次条 + ADIF 编号 | `entries[{rank,adif}]`，不映射实体名 |
| 实时榜加载 / 失败文案 | 01 状态条 + 状态矩阵 | 来源状态条 + 三张状态样本 | LoadingBlock / 固定失败文案 |
| 稀有度概念 4 条 | 03 左栏 | 编号 + 术语 + 说明 | `WANTED_CONCEPTS` 逐字 |
| 清单搜索 `Input` | 02 工具栏搜索 | label + 输入 + 命中数提示 | 包含匹配、不区分大小写、只过滤 |
| 清单 `ProgressRow` | 02 工具栏进度 | 20 格 + 手动 / 日志分计 | `ProgressTone::Accent` 固定色 |
| 20 行清单 | 02 三档分组 | 组头 + 行（勾选 / 前缀 / 名 / 日志 / 热度 / 档） | `WANTED_ENTITIES` 逐字、组内原序 |
| 行尾「日志」标签 | 02 行内日志标记 + 页脚口径 | 命中行带标记 + 一句并集口径 | `wanted_prefix` 命中 |
| 追台策略 4 条 | 03 右栏 | 编号 + 原文 | `WANTED_TIPS` 逐字 |
| 页尾自测 / 相关 | 04 页尾三格 | 格子标位置 / 行为 / 顺序 | 外壳追加，位置不变 |
| — | 04 页尾第三格 | 溯源缺席说明 | 页面未挂 `ProvenanceNote` |

### 4.1 页头与阶梯样本

- 左：`DXCC / MOST WANTED` kicker、32px 标题「DXCC 稀有度榜单」、`RARITY BOARD` 英文标、「20 个内置实体 · 3 档稀有度 · 实时榜最多 30 条」计数行。
- 副标题逐字取词典；`intro` 一段把「01 是 Club Log 全球实时榜、02 是 20 条内置清单、03 是概念与策略、页尾归外壳」讲清，并明说两份名单不是同一份数据。
- 右：`s9-rare-specimen`，role=img + `aria-label` 写清「20 个内置稀有实体按极稀有 5 / 稀有 11 / 较稀有 4 三档；这是结构样本，不是实时榜单，也不含个人进度」。
  三档每条「三格热度 + 档名 + 计数 + 百分比横条」，底下一排 20 格刻度；页脚 `SOURCE · WANTED_ENTITIES / 20 · 3 BANDS`。

### 4.2 01 实时稀有榜 / LIVE（远端只读，列表）

- **来源状态条**：`LIVE LAMP` + `READY · 示例` + `30 / 30` + `SOURCE · CLUB LOG / api=1` + 「示意样本 · 非实时」标记。
- **图例**：RANK / ADIF 实体编号 / `RANK BAR · 只按名次递减，不表示通联量`。
- **名次台**：两列（1–15 / 16–30），每行 `role=listitem` + `aria-label="第 N 名，ADIF 编号 X"`，
  `s9-rare-live-rank` 等宽名次、ADIF 标识、名次条（宽度随名次递减）。前三名 gold、4–10 名 blue、其余 muted。
- **页脚注**：数据来自 Club Log、编号为 ADIF DXCC 实体编号；服务端缓存 6h、最多 30 条，标题与计数取返回条数，
  设计板用示意样本，真实页面以 `entries` 为准。

### 4.3 02 猎取清单 / WATCHLIST（本地可写，搜索 + 勾选 + 进度 + 分组）

- **搜索**：可见 label + `F.input`（placeholder「搜索前缀或实体名…」、`aria-label`）+ 原页 clearable 清空按钮的静态外形（`aria-hidden`，真实实现继续走 `Input clearable`）+ 命中提示「20 / 20 条 · 不区分大小写」。
- **进度**：`已通联 06 / 20` + `F.progress(6, -1, 20)` + `手动 03 / 日志 03` + 「固定行动色 · 不因满格转绿」。
- **三档分组**：`极稀有(5) / 稀有(11) / 较稀有(4)` 三组，组头带热度、组计数、`示例 x / y`、`CORE ORDER`；组内保持 core 原序。
- **行**：`F.choice` 勾选框（无可见文字时 `aria-label` 写全「实体名（前缀），已通联 / 未通联；来源：通联日志」）+ 前缀 + 实体名 +
  「日志」标记（仅命中行）+ 三格热度 + 档名。6/20 是示例状态，不写真实存储。
- **页脚口径**：勾选写入 `dxcc_wanted_done`；日志识别按呼号 → DXCC 编号 → 20 前缀匹配；
  取消勾选只清手动、日志识别仍在；搜索只过滤、无命中显示空态。

### 4.4 03 读法与策略 / FIELD NOTES（静态文字，列表）

- 左栏「稀有度概念 · CONCEPTS 4」：4 条概念按 01–04 编号，术语 + 说明逐字。
- 右栏「追台策略 · FIELD NOTES 4」：4 条策略按 01–04 编号，原文逐字。
- 编号只表示阅读顺序；中文经知识库词典翻译（34 组键）。

### 4.5 04 页尾 / AFTER（外壳追加）

- **自测**：「题库驱动 · 可空」+ 大号 3 + 「按 /most-wanted → 操作 抽 3 题；单选 / 多选、作答即判分、可换一组；候选不足按实际条数，无候选整块不出现」。
- **相关主题**：「静态登记」+ 大号 3 + 三条 chip（DX 技巧 / DX 远征 / DX 奖状），顺序照录 `RELATED`。
- **溯源**：「未挂载」+ `—`，说明页面未挂 `ProvenanceNote`，实时榜来源写在 01 面板里。
- 三格由 `main_content.rs` 追加；本板只标位置，不复制题干、不画假按钮。

### 4.6 页面没有的（明确不画）

- 不全量 DXCC 实体表、不 ADIF→实体名映射、不实体详情抽屉、不数据图表坐标轴。
- 不新增实体、不排序按钮、不收藏、不导出、不打印、不刷新按钮、不第二个请求、不 URL 筛选参数。
- 不显示个人奖状进度、不地图、不远征计划、不传播预测。
- 站点页脚不画；实时榜的「示意样本」只服务版式，不冒充实时读数。

### 4.7 设计板专用面板

- **状态与空态**：1 条 alert + 3 张状态样本（LIVE LOADING 骨架 / LIVE ERROR·EMPTY 文案指向 02 / SEARCH NO HIT 空态）+ 11 行状态表。
- **版式状态**：4 档重排卡（桌面 / 平板 / 窄屏 / 手机预览）。
- **数据契约**：16 行契约表（页面元数据、实时榜、缓存、内置实体、前缀→DXCC、手动进度、日志识别、搜索、进度、概念与策略、页尾自测、相关主题、站内搜索、多语言、空态、边界）。
- **改版对照**：10 行旧 → 新。
- **族级参考**：operating 族共享骨架、组件规范、差异清单、相邻页面、覆盖路由。

---

## 5. 视觉样式说明

### 5.1 色彩角色与层级

- 页级根 `.s9-rare-page` 定义 `--rare-tone` / `--rare-ink`，按 `data-tone` 分派：
  - `accent`（橙 `--accent`）：本页主色，用于页头 / 04 标签 / 清单进度固定行动色，**不因满格转绿**。
  - `gold`：极稀有一档、前三名、阶梯样本第一档、状态样本 ERROR。
  - `violet`：稀有一档、阶梯样本第二档、SEARCH 状态样本。
  - `blue`：较稀有一档、4–10 名、LIVE LOADING 状态样本。
  - `muted`（`--muted` / `--line`）：其余名次、未勾选行、弱化文字。
- 三档热度只编码 core 第三列，文字档名始终同屏，颜色不是唯一信息（无障碍）。
- 亮色主题下 `.s9-rare-page .s9-tag--gold` 改用更深的 `--gold-ink`，避免 `--gold` 对浅底不足 4.5:1；
  只作用于本页，不覆盖全站 Tag 的语义色。

### 5.2 字体与数字

- 标题 / 档名走标题字；计数、名次、ADIF、前缀、条数、百分比走 `s9-mono` 等宽；前缀与 ADIF 不翻译。
- 名次、计数一律补零（`#01`、`06 / 20`、`05`）；名次条只编码名次。
- 标题 32 / 30 / 26 / 24px（随断点）；正文 12–13px；仪器小标签 9–11px 只用于辅助信息；勾选、搜索、进度值等操作文字不小于 12px。
- 前缀等宽避免 `FT5/W` 之类斜杠前缀误读；长实体名允许换行（`overflow-wrap: anywhere`），不截断。

### 5.3 几何与尺寸

- 面板间距 14px；页头右样本卡 360px（平板整宽 ≤ 460px）；读数 4 格一行、窄屏 2×2。
- 名次台两列、组内行分栏；网格在 720 / 480 / 360 逐档收成单列。
- 三格热度用 3 个 `<i>`，20 格进度用 20 个刻度，均为纯 CSS 块，不引入图标字体。

### 5.4 交互、状态与无障碍

- 勾选框：`F.choice` 输出 `role=checkbox` + `aria-checked`，无可见标签时 `aria-label` 写全「实体名（前缀），已/未通联；来源」；`data-state` on/off。
- 搜索：可见 `<label for>` 与输入 `id` 配对；`aria-label` 兜底；不写 URL、不写存储。
- 实时榜每行 `role=listitem` + `aria-label`；样本卡 `role=img` + 描述性 `aria-label`；装饰性名次条 `aria-hidden`。
- 表格容器 `tabindex=0` + `role=region` + `aria-label`（可横向滚动）。
- 三态 / 两态全部有文字，不靠颜色单独承载含义；空态补文字，不补假数据。

### 5.5 动效

- 设计板遵循 S9 `state-motion.css` 的进入态与 `--motion-*` token；面板按 `S9.attrI(n)` 递减出现。
- 名次条 / 热度格 / 进度格是静态呈现，不做实时轮询动画；实时榜是「示意样本 · 非实时」。

---

## 6. 与旧页面的差异点

### 6.1 逐项差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 首屏 | 标题 + 30 枚 `#n DXCC` 小片 | 页头 + 三档阶梯样本 + 4 项读数 + 三步读法；先看懂 20 = 5 + 11 + 4 |
| 实时榜 | 30 枚小片平铺、标题写死 Top 15 | 两列名次台：连续 1–30 + 名次条 + ADIF 编号；标题与计数取返回条数，写明最多 30 条 |
| 两份名单 | 上下相叠，读者易当成同一份榜 | 01 远端只读 / 02 本地可写分开叙述，页头 SCOPE 明说不能按名次对齐 |
| 清单 | 20 行平铺、一行进度、分组不可见 | 三档分组 + 组头计数 + 20 格进度 + 手动 / 日志分计，组内保持 core 原序 |
| 日志来源 | 行尾一枚「日志」小标签，口径不解释 | 「日志」标签 + 页脚一句并集口径：勾选 = 手动 ∪ 日志，取消只清手动 |
| 概念 / 策略 | 两张普通卡，概念两列、策略圆点 | 03 读法双栏：概念带编号与术语，策略按 01–04，原文逐字 |
| 状态 | 实时榜加载 / 失败两段文字，搜索无命中空白 | 状态矩阵 + 三张状态样本；失败文案指向 02，搜索无命中补空态 |
| 手机 | 30 枚小片换行约 513px、20 行清单约 922px | 实时榜两列、清单三组单列；长实体名换行、不横向滚 |
| 页尾 | 自测 3 题 / 相关 3 条直接接在策略后 | 04 页尾三格：自测 3 / 相关 3 / 溯源缺席，位置与行为不变 |
| 能力 | 1 次请求 + 勾选 + 搜索 + 日志识别 | 一条不多：无新增实体、排序、详情、收藏、导出、刷新、第二请求或 URL 参数 |

### 6.2 与旧页面的相同点（保证不是换皮丢功能）

- 20 条实体、4 条概念、4 条策略逐字保留；组内顺序与 core 原序一致。
- 实时榜仍是「名次 + ADIF 编号」，不映射实体名；标题计数仍取返回条数。
- 勾选仍写 `dxcc_wanted_done`；日志识别口径、固定行动色、`已通联 = 手动 ∪ 日志` 不变。
- 搜索仍是不区分大小写的包含匹配、只过滤、不写 URL。
- 页尾自测 / 相关主题仍是外壳追加，位置与行为不变；页面仍无溯源。
- 所有多语言仍走 `t()` 与知识库词典；前缀 / ADIF 数字不翻译。

### 6.3 代价与取舍

- **读数来自 core 长度**：20 / 3 / 30 / 8（4 + 4）都取真实集合与服务端上限；30 是上限不是当前返回数，板内明示「示意样本」。
- **示意状态**：6/20 勾选、30 条名次与 30/30 计数都是排版样本，板头与注脚双重标注「非实时 / 非存档」，不冒充真实读数。
- **名次条可能被误读**：用图例 + 行注「不表示通联量」两处压制。
- **设计板与产品皮肤分离**：`s9-rare-*` 类名与 token 不进产品；产品按 token 重写与像素风同步由后续决策。

---

## 7. 数据契约与落板

### 7.1 数据来源（逐项）

| 项 | 来源 | 口径 |
| --- | --- | --- |
| 实时榜 | `GET /api/most-wanted` → `entries[{rank, adif}]` | Club Log `api=1`，服务端 `JsonCache` 6h、`TOP_N=30`；客户端进入页时请求一次 |
| 内置实体 | `ham_web_core::most_wanted::WANTED_ENTITIES`（20 条 × 3 字段） | 极稀有 5 / 稀有 11 / 较稀有 4，逐字照录 |
| 前缀 → DXCC | `WANTED_DXCC`（20 个前缀→编号）+ `core::dxcc::lookup` | `wanted_prefix(callsign)` 命中后返回前缀 |
| 手动进度 | `localStorage["dxcc_wanted_done"]`（前缀数组） | 勾选 / 取消即写回；`backup_merge` / `delta` 共用 |
| 日志识别 | `pages/log::use_log_store().logbook.entries` 呼号 | 命中 20 前缀即视为已通联，非响应式快照 |
| 搜索 | `wanted_tracker.rs` 的 `query` | 前缀 / 实体名包含匹配，不区分大小写 |
| 进度 | `ProgressRow` + `ProgressTone::Accent` | `已通联 = 手动 ∪ 日志`，0–20，固定行动色 |
| 概念 / 策略 | `WANTED_CONCEPTS` / `WANTED_TIPS` | 4 + 4 条逐字 |
| 页尾自测 | `topic_quiz::TOPIC_TOPS`，`/most-wanted → 操作` | A 类题库抽 3 题，可为空 |
| 相关主题 | `core::related::RELATED['/most-wanted']` | DX 技巧 / DX 远征 / DX 奖状，原序 |
| 站内搜索 | `core::search`（`pairs` + `tips`） | 概念 4 + 策略 4 = 8 条 |
| 多语言 | 界面词典 + 知识库词典 | `most_wanted.json` 34 组键；en / es 缺译回退中文 |

### 7.2 派生呈现（不新增数据）

- 阶梯样本 `5 + 11 + 4 = 20`、三档热度、组头计数、20 格刻度：只把 core 第三列与集合长度显性化。
- 名次台两列、名次条、前三 / 前十配色、来源状态条：只排版 `entries`，名次条随名次递减。
- `6/20` 示例勾选、`手动 3 / 日志 3`、30 条名次样本：示意状态，板内标注「示意样本 · 非实时 / 非存档」。
- 页尾三格、状态矩阵、版式卡、契约表、改版对照、族级表：呈现层说明，不改任何数据。

### 7.3 落板方式

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_most_wanted.js` | 骨架替换为页面级板；新增 `S9.RARE_*` 数据快照与 `S9.rare*` 呈现函数；`S9.B.pg_most_wanted` 返回完整页面 |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-rare-*` 段（页头 / 阶梯样本 / 读数 / 实时榜 / 清单 / 概念 / 页尾 / 状态 / 版式 / 表格 / 响应式） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_most_wanted`；`PG_SIG_OVERRIDES['/most-wanted'] = 'browse'` |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES['/most-wanted']`（含 6h / TOP_N / 20+4+4 / 双名单边界口径） |
| `docs/design/modern/s9-console-design.html` | `pg_most_wanted.js` 脚本已登记（无需改动） |
| `docs/README.md` | 设计文档索引追加本文件一行 |

> 页面专属前缀用 `s9-rare-*`：`s9-mw-*` 已被 `/microwave` 页面占用，避免覆盖。
> 落板口径：`routeBoard('/most-wanted')` 精确命中 `pg_most_wanted`；`level=page`、`sig=browse`，板头无「· 骨架」。
> `S9.pages = 198` 保持不变，页面级 / 骨架实时计数由运行时计算。设计板不模拟站点页脚、不模拟知识页粘头。

### 7.4 能力边界（明确不做）

- 不新增实体、排序按钮、详情、收藏、导出、打印、刷新按钮、第二个请求或 URL 参数。
- 不把实时榜 ADIF 编号映射成实体名；不把两份名单按名次对齐。
- 不画个人奖状进度、地图、远征计划、传播预测；不画图表坐标轴。
- 落板阶段不改产品页（现代风 / 像素风）；2027-01-01 已按本方案落成现代风产品页（见 §10），像素风保留旧版。

---

## 8. 验收清单

### 8.1 功能与数据

- [x] 20 条实体（前缀 / 名 / 稀有度）、4 条概念、4 条策略、3 条相关主题在板内逐字命中 core。
- [x] 实时榜 30 条名次行、名次 + ADIF，不映射实体名；标注「示意样本 · 非实时」。
- [x] 三档分组 5 / 11 / 4，组内 core 原序；组头计数与示例状态可见。
- [x] 进度 6/20、`手动 3 / 日志 3`、固定行动色不转绿；日志识别口径写进页脚。
- [x] 搜索只过滤；空态、实时榜加载 / 失败态均有样本与文字。
- [x] 页尾三格：自测 3 / 相关 3 / 溯源缺席，位置与外壳行为不变。

### 8.2 版式与无障碍

- [x] 1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 九档测量完成，页面级横向溢出均为 0。
- [x] 360 / 390 / 480 三档手机预览测量完成，`board.scrollWidth = board.clientWidth`，横向溢出 0。
- [x] 页头、读数、01–04 与专用面板在各档重排后内容齐全；窄屏实时榜保持两列、清单单列。
- [x] 名次 / 实体 / 页尾格用 `role=list` / `listitem` / `group`；无可见标签的勾选框 `aria-label` 写全状态。
- [x] 阶梯样本 `role=img` + `aria-label` 写明「结构样本 · 非实时 · 不含个人进度」。
- [x] axe（WCAG 2.1 AA）暗 / 亮 × 1440 / 390 = **0 违规**；亮色金色标签改 `--gold-ink` 后通过对比度。
- [x] 宽表只在 `tabindex=0` 的 `.s9-rare-tw` 容器内横向滚动，不造成页面级横向溢出。

### 8.3 源码与设计板

- [x] `node --check`：`pg_most_wanted.js` / `constants.js` / `core.js` 通过，`s9/src` 全量扫描通过。
- [x] `S9.pages.length = 198`，`PAGE_LEVEL_COUNT = 186`、`SKELETON_COUNT = 0`。
- [x] `/most-wanted` 精确落板 `pg_most_wanted`（`level=page`、`sig=browse`，板号 142 / 198）。
- [x] 板内实例数：20 行 / 30 名次 / 4 概念 / 4 策略 / 3 组 / 4 读数 / 3 页尾格。
- [x] 浏览器控制台 0 error / 0 pageerror。
- [x] axe 暗 / 亮 × 桌面 / 手机预览均为 0 违规。
- [x] 文档索引 `docs/README.md` 已追加本文件；页面覆盖矩阵 `/most-wanted` 行改为页面级板 `browse`。

### 8.4 复核命令

```bash
# 语法
node --check docs/design/modern/s9/src/pages/pg_most_wanted.js
node --check docs/design/modern/s9/src/constants.js
node --check docs/design/modern/s9/src/core.js

# 设计板（仓库根静态服务已启动时）
# 打开 http://127.0.0.1:8000/docs/design/modern/s9-console-design.html#/pg_most_wanted
# 在控制台核对：S9.pages.find(p => p.route === '/most-wanted')
# 期望 { id:'pg_most_wanted', level:'page', sig:'browse' }
# S9.B.pg_most_wanted() 渲染后 .s9-rare-row=20 / .s9-rare-live-row=30 /
#   .s9-rare-concept=4 / .s9-rare-tip=4 / .s9-rare-group=3
```

---

## 9. 一句话总结

**`/most-wanted` 从「两份名单相叠 + 两段文字」重画为「三档阶梯样本 → 01 远端实时榜（名次 + ADIF）→ 02 本地猎取清单（搜索 + 勾选 + 日志并集 + 20 格进度 + 三档分组）→ 03 读法与策略 → 04 页尾三格」的稀有度判读台；数据仍是 30 上限 + 20 + 4 + 4 + 页尾 3 + 3，两份名单分开读，实时榜只给名次与编号，已落成 S9 页面板 `pg_most_wanted`；2027-01-01 已落成现代风产品页（`pages/most_wanted/modern/`，像素风保留旧版），见 §10。**

<a id="landing"></a>

## 10. 产品落地与审核（2027-01-01）

### 10.1 落地文件

| 文件 | 改动 |
| --- | --- |
| `crates/core/src/most_wanted.rs` | 保留 `WANTED_CONCEPTS`（4 条 × 2 字段）、`WANTED_TIPS`（4 条）与 `WANTED_ENTITIES`（20 条 × 3 字段）原文；补呈现元数据 `WANTED_LEVELS`（三档：极稀有 gold / 稀有 violet / 较稀有 blue）与 `WantedLevel` / `wanted_level`；补服务器上限常量 `MOST_WANTED_TOP_N = 30`（服务端直接引用）、规模派生 `wanted_entity_count` / `wanted_concept_count` / `wanted_tip_count` / `wanted_level_total` / `wanted_level_count` / `wanted_level_counts`、名次条 `wanted_bar_width`、两列分栏 `live_column_split`、搜索匹配 `wanted_matches` / `wanted_matches_any` 与手动 ∪ 日志并集分计 `WantedTotals` / `wanted_totals`；补 6 条单测（模块合计 8 条） |
| `crates/app/src/pages/most_wanted/mod.rs` | 页面入口：两套皮肤派发（`is_modern_at_mount`），派发前挂一次知识库词典（两套皮肤都渲染 `crates/core` 中文原文）；路由外壳不变 |
| `crates/app/src/pages/most_wanted/pixel/`（4 个文件） | 像素风旧版原样搬入：`page.rs`（页头 + 实时榜 + 稀有度概念 + 进度追踪 + 追台策略）、`live_ranking.rs`、`wanted_tracker.rs`、`mod.rs`（功能与 DOM 不变） |
| `crates/app/src/pages/most_wanted/modern/`（19 个文件，含 `mod.rs` 与 `tests.rs`） | `page.rs`（页头 + 读数 + 01 同步，02 / 03 各包 `Deferred`）、`head.rs`、`head_main.rs`、`specimen.rs`、`meter.rs`、`readout.rs`、`live_panel.rs`、`live_row.rs`、`watch_panel.rs`、`watch_group.rs`、`watch_row.rs`、`watch_state.rs`、`progress_cells.rs`、`notes_panel.rs`、`concept_row.rs`、`tip_row.rs`、`labels.rs`、`tests.rs`（+ `mod.rs`） |
| `crates/app/style/modern/kit/120-most-wanted.css` | 新分片 `md-rare-*`（81 个类 + 共享分片里的 `md-rare-title-en` / `md-rare-count`，共 82 个类，其中 `md-rare-title-en` 与 `md-rare-count` 计入共享分片）：页头导语 / 三步读法 / 领域标签 / `SCOPE` 范围说明、360px 阶梯样本（三档横条 + 20 格刻度）、4 项读数（Gap Decorations + 降级）、01 实时榜（状态条 / 图例 / 两列名次台 / 加载骨架 / 失败与空态）、02 猎取清单（搜索、20 格进度复用 `.md-bar-cell`、三档分组、行、空态）、03 读法与策略双栏（Gap Decorations + 降级）、`<1024` 页头纵排与样本整宽、`<900 / 720 / 480` 重排、`html[lang^="zh"]` 小字抬到 12px |
| `crates/app/style/modern/kit.css`、`kit/09-page-head.css`、`kit/12-instrument.css` | 导入 `120-most-wanted.css`；`.md-rare-page` 并入共享网格页头清单、仪器面板标题 / meta 名单；`.md-rare-title-en` 并入共享后缀名单、`.md-rare-count` 并入共享计数名单 |
| `data/i18n/{zh,en,es}/knowledge.json` | 净增 55 条 `knowledge.rare-*` 三语词条（第二轮复用 `radio.log` / `log.worked` 并删去 2 条冗余词条）；复用 18 条既有词条（`shell.dxcc-most-wanted` / `log.dxcc-most-wanted-list` / `log.rarity-concepts` / `log.chasing-strategy` / `log.search-prefix-or-entity` / `log.worked` / `log.fetching-the-live-list` / `log.the-live-list-is` / `log.data-from-club-log` / `radio.rarity` / `radio.log` / `radio.not-worked-label` / `learning.unavailable` / `rpg.dex-unit` / `knowledge.fl-readpath-aria` / `knowledge.aw-readpath-label` / `knowledge.anz-scope-label` / `knowledge.fl-readout-aria`） |
| `e2e/tests/most_wanted_modern.spec.ts` | 新增现代风 spec（15 条）：结构 / 逐项文案 / Deferred 占位（45rem / 21rem）/ 实时榜加载·失败·空三态 / 搜索·勾选·日志识别（含手动 + 日志重叠行）/ 原地切换语言 / 三语 × 15 档版式（320–1440，含 1200 / 1100）/ 6 组 axe / 像素风旧版冒烟 |

### 10.2 设计期说明文字清理（`docs/ui/modern.md` §5.3）

- **删除**：页头签名徽标 `SIG · BROWSE`；落板导语里的「页尾由路由外壳追加」；01 / 02 / 03 面板脚注里的来源 / 派生 / 逐字照录说明（`WANTED_CONCEPTS` / `WANTED_TIPS` / `WANTED_ENTITIES` / `WANTED_DXCC` / core 原序 / 三档合计 / `ham_web_core::most_wanted`）；设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考 / 04 页尾位置）与 `示意样本 · 非实时` 标记；样本页脚 `SOURCE · WANTED_ENTITIES`；组头 `示例 x / y` 与 `CORE ORDER`；进度头 `示例状态` 与「固定行动色 · 不因满格转绿」；`设计板用示意样本，真实页面以 /api/most-wanted 为准` 与 `不再写死「Top 15」`；`勾选写入 dxcc_wanted_done` 的存档键名；导语里的「板内 6 / 20 是示例状态」；读法脚注「编号只表示优先级」以外的来源句（保留「编号只表示阅读顺序，不表示优先级」）。
- **改写**：页头领域标签 `LIVE · 远端只读` / `WATCHLIST · 本地可写` → `实时榜 · 只读` / `猎取清单 · 本地保存`；读数 1 小注 `core 原序 · 20 条` → `常追前缀 20 条`；读数 4 小注 `4 条概念 + 4 条策略` → `概念 4 · 策略 4`；读数 3 / 4 量词 `条` → `条目`（避免与既有词条中文释义重复，`i18n-check` 守卫）；样本底注「三档是 core 第三列，不是本页新增分类」→「三档合计 5 + 11 + 4：结构示意，不含个人进度。」；样本页脚 `SOURCE · WANTED_ENTITIES / 20 · 3 BANDS` → `内置稀有实体 / 20 · 3 档`；样本抬头 `RARITY LADDER · 结构样本 / NON-LIVE` → `稀有度阶梯 · 结构示意 / 非实时`；01 导语去 API 路径，改写为「整块是远端数据：进入页面时从 Club Log 获取一次…」；失败文案旁补真实锚点链接「猎取清单在下方 →」；02 导语去「core 已有」「不改勾选、不写入 URL」等设计措辞，改写为「勾选状态 = 手动勾选 ∪ 通联日志自动识别；分组按稀有度三档，组内保持原顺序；搜索只过滤列表，不改勾选。」；02 组头 `示例 x / y` → `已通联 x / y`；02 脚注改写为本地保存与日志口径的读者语言；03 面板口径 `4 条概念 · 4 条策略 · 原文照录` → `4 条概念 · 4 条策略`。
- **保留**：三步读法（看实时榜 / 对猎取清单 / 读概念与策略）与 `SCOPE` 范围说明（两份名单不能按名次对齐、ADIF 不映射实体名、相邻页边界）；名次条「只按名次递减，不表示通联量」、ADIF 为实体编号、Club Log 来源（`SOURCE · CLUB LOG / api=1`）与「最多 30 条 · 服务端缓存 6 小时」口径；样本的三档计数与 20 格刻度；实时榜加载 / 失败 / 空态三份读者文案；清单的搜索、20 格进度、手动 / 日志分计、日志标记与无命中空态；概念与策略原文（经 `kt_tracked` 挂知识库词典）；页尾自测 3 题与相关主题 3 条仍由路由外壳追加、不画进页面。

### 10.3 相对设计板的有意取舍

1. **断点归一化**：设计板 `max-width: 1024 / 900 / 720 / 480` 归一为 `(width < 1024px)` / `(width < 900px)` / `(width < 720px)` / `(width < 480px)`；1024px 归入桌面档（页头右栏 360px、样本 max-width 360px），`<1024` 页头纵排、样本落到导语与范围说明之后铺满整宽（`grid-row: 5`）。标题字号走共享仪器页代际（30 / 26 / 24px，设计板 32 / 26 / 24px）。
2. **面板走默认正文**：三个 `ModernPanel` 都用默认 14px 正文（不写 `flush`）；设计板把内距收到 12px 的窄屏档统一归到共享 `--md-panel-pad` 14px，内部元素只留上距，不手补左右 / 底部 padding。
3. **读数格与 03 双栏用 Gap Decorations**：4 项读数与 03 读法与策略双栏的轨道间分隔都走 `column-gap` / `row-gap` + `column-rule` / `row-rule`，并配 `@supports not (row-rule: …)` 恢复子项边线；`<720` 读数折成 2×2，`<900` 双栏折成单列并保留分块上边线。
4. **20 格进度复用共享格子**：清单进度按已通联条数画 20 格并点亮前 N 格（分段进度条，与设计板 `F.progress` 一致，不做实体逐格映射），格子本体复用共享 `.md-bar-cell` 外观，容器 `.md-rare-progress-cells` 只改列数为 20 并加高一档；整条 `aria-hidden`，语义由上方「已通联 x / 20」文字承担，状态不因满格转绿。
5. **实时榜分栏按返回条数**：两列分界用 `live_column_split(len)`（`ceil(n / 2)`，30 条时 15 / 15）；失败 / 空态显示固定文案与锚点链接 `#md-rare-watch`，不补 0、不补假条目；接口带离线缓存，失败时可能回退上次快照（既有 `fetch_external_json` 行为，未改动）。
6. **搜索与日志语义**：搜索框接 `use_debounced`（150ms）并同时匹配前缀、core 中文实体名与译文实体名（命中计数与行过滤共用 `watch_state::entity_matches` → core `wanted_matches_any`）；日志命中为进入页面时对 `logbook` 的空闲借用快照（`.with_untracked`，不克隆整本日志）；日志独占行勾选框置为 `disabled`（保持已勾选的普通观感，不写手动记录），手动 + 日志重叠行可取消、取消只清手动记录。
7. **中文小字下限**：基础字号按设计板原值（8–11px 微标）；含汉字的小字经 `html[lang^="zh"]` 统一抬到 12px（`--md-text-xs`），纯拉丁微标保留原字号。
8. **像素风保持旧版**：像素风保留「实时榜 + 稀有度概念 + 通联进度追踪 + 追台策略」四块与原有 localStorage / 日志识别行为（`pixel/`），不随现代风重写。
9. **Deferred 占位**：首帧挂页头、4 项读数与 01 实时榜；02 猎取清单与 03 读法与策略各包一层 `Deferred`，占位 **45rem = 720px** / **21rem = 336px**（三语 × 10 档实测最低实高 742px / 354px，挂载后各档均高于占位）。
10. **页面没有的**：不全量 DXCC 实体表、不把 ADIF 映射成实体名、不排序 / 收藏 / 导出 / 刷新按钮 / 第二个请求 / URL 参数；页尾自测与相关主题由外壳追加。

### 10.4 验证记录

- `cargo test -p ham-web-core --lib most_wanted`：8 passed（数据非空、前缀匹配、多候选名匹配、三档覆盖与计数、名次条宽度与饱和下限、两列分栏、并集分计）。
- `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`：通过；`cargo test -p ham-web-app most_wanted`：3 passed。
- `cargo make fmt-check check-ui check-structure i18n-pack i18n-check e2e-check`：通过（类名索引 7912 类 / 286 组 / 120 分片；三语各 11,230 条、无死条目、中文释义唯一；530 条 journey 唯一命中）。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/most_wanted_modern.spec.ts`：**15 passed**（结构 / 文案、Deferred 占位 45rem·21rem、实时榜加载·失败·空三态、搜索·勾选·日志识别与重叠行、原地语言切换、三语 × 15 档 320–1440px（含 1200 / 1100）零溢出与版式断言、6 组 axe 0 违规、像素风旧版冒烟；非中文档按先例在 dev 下用 `page.route` 注入合并知识库词典）。
- `HAM_BUILD_MODE=agent cargo make build-web` + `size-check`：通过（68 项资源均在预算内；wasm raw 19,280,075 B / br **3,667,275 B**，上限 3,675,000 B；样式表 br **191,777 B**，上限 193,000 B；JS 胶水 br 16,853 B；`sw.js` br 5,334 B）。`perf-budget.json` 基线与 `docs/engineering/performance.md` §5.1 / §5.2 已同步。

<a id="review"></a>

## 11. 第一轮审核与修复（2027-01-01；第二轮见 §12）

第一轮提交前审核（对照 `pg_most_wanted` 与 `.s9-rare-*` 源码、`docs/ui/modern.md` §5.3、`s9-product-copy-cleanup.md`、`AGENTS.md`）P1 / P2 均为 0；P3 共 5 项，均已在同一批改动中处理：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| R-01 | P3 | `crates/app/style/modern/kit/120-most-wanted.css` | 阶梯样本抬头 / 页脚不换行在英 / 西语长词（`RARITY LADDER · structure` + `NON-LIVE`）下把样本撑到 371px，≤390px 横向溢出 5 / 35 / 75px；`<1024` 页头右栏 `flex: none` 在 flex 行里按 max-content 撑宽 | 抬头 / 页脚改 `flex-wrap: wrap`；`<1024` 增加 `.md-page-head-actions { grid-row: 5; justify-self: stretch }`、`.md-rare-head-side { width: 100%; max-width: none }`，三语 × 10 档复测横向溢出 0 |
| R-02 | P3 | `data/i18n/{zh,en,es}/knowledge.json`、`pages/most_wanted/modern/labels.rs`、`live_panel.rs` | 新词条中文释义与既有词条重复（`已通联` / `未通联` / `暂不可用` / `条`），`i18n-check` 拦截 | 复用 `log.worked` / `radio.not-worked-label` / `learning.unavailable`；读数 3 / 4 量词合并为 `knowledge.rare-readout-unit-count`（zh `条目`），删除 4 条重复词条 |
| R-03 | P3 | `pages/most_wanted/modern/live_panel.rs` | 实时榜网格 `aria-label` 在数据闭包里算成静态字符串，切换语言后仍停在旧语言 | 改为 `aria-label=move || live_grid_aria_text(count)`，随语言重算 |
| R-04 | P3 | `pages/most_wanted/modern/watch_row.rs` | 日志独占行（未手动勾选）点击复选框会把前缀写进 `dxcc_wanted_done`，手动分计凭空 +1（旧版遗留行为） | 日志独占行点击不写手动记录（保持勾选与来源不变）；手动 + 日志重叠行取消只清手动记录，日志标记仍在 |
| R-05 | P3 | `pages/most_wanted/modern/watch_row.rs`、`watch_group.rs` | 越界下标分支返回空 `<div>`，同组件出现两套返回路径 | 改用 `WANTED_ENTITIES.get(index).copied().unwrap_or(WANTED_ENTITIES[0])` 与 `WANTED_LEVELS.get(level_index).copied().unwrap_or(WANTED_LEVELS[0])`，单一返回路径 |

### 11.1 第一轮修复后复核（2027-01-01；当前状态见 §12.1）

- `cargo fmt --all --check`：通过。
- `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`：通过。
- `cargo test -p ham-web-core --lib most_wanted`：7 passed；`cargo test -p ham-web-app most_wanted`：3 passed。
- `cargo make fmt-check` / `check-ui` / `check-structure` / `i18n-pack` / `i18n-check` / `e2e-check`：通过（类名索引 7912 类 / 286 组 / 120 分片；三语各 11,232 条、无死条目、中文释义唯一；530 条 journey 唯一命中）。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/most_wanted_modern.spec.ts`：**14 passed**。
- `cargo make ci`：通过（第一轮记录；第二轮复测的 build-web / size 见 §12.1 与 `docs/engineering/performance.md` §5.1）。
- 未重跑：全量 e2e、`pixel-check` / `press-check` / `explanations-check` / `data-sync-check`（与本次改动无关）。

<a id="review-2"></a>

## 12. 第二轮审核与修复（2027-01-01）

第二轮提交前审核（对照 `pg_most_wanted` 与 `.s9-rare-*` 源码、`docs/ui/modern.md` §4.6 / §5.3、`s9-product-copy-cleanup.md`、`AGENTS.md`）：P1 = 0、P2 = 1、P3 = 12；均已在本次改动中处理：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| R2-01 | P2 | `crates/app/style/modern/kit/120-most-wanted.css` | 03 读法与策略双栏用子项 `border-left` 作轨道分隔，`<900` 再改 `border-top`，不符合 §4.6 的 Gap Decorations 硬规则 | `.md-rare-notes-grid` 改 `column-gap` / `row-gap` 1px + `column-rule` / `row-rule`；`<900` 单列归零 gap / rule 并保留分块上边线；`@supports not (row-rule: …)` 降级恢复子项边线 |
| R2-02 | P3 | `modern/watch_panel.rs`、`watch_group.rs`、`labels.rs`、`120-most-wanted.css`、`data/i18n/{zh,en,es}/knowledge.json` | 进度分计与组头已通联数丢了设计板的数值加粗（`b` 前景色 + 600） | 标签与数值分开渲染：数值用 `<b class="md-mono">` 并补 `.md-rare-progress-sub b` / `.md-rare-group-done b`；标签复用 `radio.log` / `log.worked`，`rare-progress-manual` 改为纯标签，删除冗余 `rare-progress-log` / `rare-group-done`（57 → 55 条 `rare-*`） |
| R2-03 | P3 | `live_panel.rs`、`labels.rs`、三语 `knowledge.json` | 01 来源 / 缓存口径未登记偏离：`SOURCE · CLUB LOG` 丢了 `/ api=1`，meta 少了「服务端」，脚注写成「服务缓存」 | 恢复 `SOURCE · CLUB LOG / api=1`、`服务端缓存 6 小时`；单测与 e2e 断言同步 |
| R2-04 | P3 | `120-most-wanted.css` | 阶梯样本 / 清单工具栏圆角用 `--md-r-md`（10px），原型为 6px / 8px | 分别改为 `--md-r-sm`（6px）与 `--md-r-ctl`（8px） |
| R2-05 | P3 | `crates/core/src/most_wanted.rs` | `wanted_bar_width` 的 `(rank - 1) * 31` 在异常大 `rank` 下会溢出（debug panic / release 回绕） | 改饱和乘加；补 `wanted_bar_width(u32::MAX) == 8` 断言 |
| R2-06 | P3 | `crates/core/src/most_wanted.rs`、`crates/server/src/most_wanted.rs` | 实时榜上限 30 在 core 与 server 各写一份常量，可漂移 | server 直接引用 `ham_web_core::most_wanted::MOST_WANTED_TOP_N`，删除本地 `TOP_N` |
| R2-07 | P3 | `modern/watch_panel.rs`、`watch_group.rs`、`watch_state.rs`、`crates/core/src/most_wanted.rs` | 搜索条件在「命中计数 Memo」与「分组行过滤」各写一份 | core 新增 `wanted_matches_any`（`wanted_matches` 复用）；app 抽 `watch_state::entity_matches`，两处共用并补多候选名单测 |
| R2-08 | P3 | `modern/progress_cells.rs`、`watch_panel.rs`、`s9-most-wanted-page-redesign.md` §10.3 #4 | 注释 / 文档写「每格对应一条实体」，实际按已通联条数点亮前 N 格；`aria-hidden` 嵌套重复 | 注释与 §10.3 #4 改为「按已通联条数点亮前 N 格（分段进度条）」；移除外层重复 `aria-hidden` 包裹 |
| R2-09 | P3 | `modern/live_panel.rs` | 加载→就绪 / 失败的状态变化不在 live region，读屏不播报 | 状态条 `.md-rare-live-state` 挂 `role="status" aria-live="polite"`；加载骨架去掉重复 `role="status"`，保留 `aria-busy="true"` |
| R2-10 | P3 | `modern/watch_row.rs`、`120-most-wanted.css`、e2e | 日志独占行的勾选框看似可用但点击无反应 | 日志独占行传 `Checkbox disabled=true`（`.md-rare-row[data-log='1'] .md-check:disabled { opacity: 1 }` 保持观感）；手动 + 日志重叠行仍可取消，e2e 覆盖重叠行取消与独占行 disabled |
| R2-11 | P3 | `120-most-wanted.css` | `<480` 面板 meta 规则重复声明了共享 `12-instrument.css` 已为 `.md-rare-page` 提供的属性 | 页面规则只留 `flex-basis: 100%; margin: 0`，其余沿用共享规则 |
| R2-12 | P3 | `modern/tests.rs`、`e2e/tests/most_wanted_modern.spec.ts` | `PAGE_KEYS` 重复 `log.worked`；locale 单测只在默认语言下调 `t()`；e2e 缺原地切换语言与重叠行用例 | 去重；locale 测试读源词典逐语校验 key / 非空 / en · es 无中文；e2e 补「原地切换语言」与重叠行 / 独占行断言（14 → 15 条） |
| R2-13 | P3 | `s9-most-wanted-page-redesign.md`、`docs/engineering/performance.md`、`ROADMAP.md`、`docs/ui/modern.md`、`docs/README.md` | 落地记录文件数 17 → 实际 19；「两步读法」实为三步；「9 档」与 `performance.md` 的 10 档不一致；ROADMAP 路径 `{modern,pixel/}` 写法有误；词条 / 用例计数未同步 | 统一为 19 文件 / 三步读法 / 10 档 / `{modern,pixel}` / 55 条词条 / 11,230 条三语 / 15 条 e2e；本文新增 §12 追踪表 |

### 12.1 第二轮验证记录

- `cargo fmt --all --check`：通过。
- `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-server -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`：通过。
- `cargo test -p ham-web-core --lib most_wanted`：8 passed；`cargo test -p ham-web-app most_wanted`：3 passed。
- `cargo make i18n-pack i18n-check`：通过（三语各 11,230 条、无死条目、中文释义唯一、运行时语言包与源词典一致）。
- `cargo make check-ui check-structure`、`cargo make e2e-check`：通过（类名索引 7912 类 / 286 组 / 120 分片；530 条 journey 唯一命中）。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/most_wanted_modern.spec.ts`：**15 passed**（新增原地语言切换与重叠行 / 独占行用例；三语 × 15 档零溢出、6 组 axe 0 违规、像素风冒烟通过）。
- `HAM_BUILD_MODE=agent cargo make build-web` + `size-check`：通过（68 项资源均在预算内；wasm raw 19,280,075 B / br **3,667,275 B**，上限 3,675,000 B，余 7,725 B ≈ 0.21%；样式表 br **191,777 B**，上限 193,000 B，余 1,223 B ≈ 0.63%；JS 胶水 br 16,853 B；`sw.js` br 5,334 B；`decode-worker.js` br 2,896 B 不变）。`perf-budget.json` 基线与 `docs/engineering/performance.md` §5.1 / §5.2 已同步。
- 未重跑：全量 `cargo make ci`（已分别跑受影响的守卫、单测、clippy、受影响的现代风 e2e 与 release 构建 / 体积预算）；与本次改动无关的全量 e2e 与 `pixel-check` 等守卫交由收口门禁。
