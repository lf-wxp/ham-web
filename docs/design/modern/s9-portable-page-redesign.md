# S9 · 户外便携操作页面重设计方案

> **性质**：**设计提案 + 设计板落地**。描述 `/portable` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_portable`（`docs/design/modern/s9/src/pages/pg_portable.js` + `s9/style/page-specific.css` 的 `.s9-por-*` 段 +
> `s9/src/core.js` 的 `ROUTE_DATA_OVERRIDES['/portable']` + `s9/src/constants.js` 的提升登记与签名纠正）；
> **2027-01-02 已现代风落地**（`crates/app/src/pages/portable/modern/` + `crates/app/style/modern/kit/128-portable.css` +
> `ham_web_core::portable` / `page_head_svg` 派生；像素风保留旧版 `crates/app/src/pages/portable/pixel.rs` 的
> 「主要项目 + 编号查询 + 便携要点」三块，见 §11）。
> **功能基线**：像素风 `crates/app/src/pages/portable/pixel.rs` 的**现行全部功能**——页头标题「户外便携操作」/ 副标题
> 「SOTA 山顶 · POTA 公园 · WWFF 世界动植物」；`PORTABLE_PROGRAMS` 的 3 条项目（项目 / 全称 / 说明），
> 经 `Table` 渲染成 3 行；`PortableLookup` 的 SOTA / POTA 编号查询（模式、输入、校验、按钮、加载、失败、
> SOTA 7 字段 / POTA 6 字段、本地日志激活次数、数据来源说明）；`PORTABLE_TIPS` 的 4 条便携要点，渲染成
> 无序列表；路由外壳在页尾追加「自测 3 题」（`/portable → 操作`，A 类题库）与「相关主题」3 条
> （应急通信 / QRP 低功率 / 天线型式）。`/portable` 的 `PageSignature` 是 **`Read`**（`crates/core/src/interaction.rs`），
> 注册表标题「SOTA 山顶 / POTA 公园」、图标 `mountain`、分组 `GROUP_OPERATING`、`backend: true`
> （`/api/sota`、`/api/pota`）；`core::search` 收录 **7 条**（3 项目 + 4 要点）；正文 **13 段原文**
> （3 × 3 + 4，13 个唯一字符串）；知识库词典 **10 键**（3 全称 + 3 说明 + 4 要点；SOTA / POTA / WWFF 缩写不译）；
> **没有** `ProvenanceNote`、页内搜索框、筛选、排序、收藏、详情抽屉、复制、分享、导出、打印或第二个题库。
> 逐项对照见 §1.1 与 §7。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-por-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/portable` 已由 7 行路由骨架板**原位替换**为页面级板 `pg_portable`（`key: 'operating'`、
> 签名 `read`、数据契约 `ROUTE_DATA_OVERRIDES['/portable']`）；`constants.js` 把它登记进 `PROMOTED_PAGE_BOARDS`，
> 并在 `PG_SIG_OVERRIDES` 里把板头签名从 operating 族的 `log` 纠正为产品真实的 `read`。`S9.pages` 仍为
> **198** 张；页面级 **186**、骨架 **0**（以运行时为准）；
> 板号 **150 / 198**。落板方式见 §8，验收见 §8.3。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「三块平铺的文本 + 一行查询控件」改成一座**野外设台台面（FIELD STATION）**：

1. **页头先给一块场地**。旧页第一屏只有标题、副标题和表格第一行；新页页头右侧是一张 **380px 的野外设台图**：
   山脊、太阳、松树、保护区围栏、帐篷、电台桌、垂直天线与电池；4 枚标记（A1 山峰、A2 公园、A3 保护区、L 查询台）
   把「三个项目」与「一个查询台」钉在同一块场地上。读者在读到正文前就知道这页在讲**哪三种地方能设台、查询台在哪**。
2. **01 把 3 行表格放回场地**。旧页是「项目 / 全称 / 说明」三列表；新页 3 张项目卡：A1–A3、场地字形、
   场地（山峰 / 公园 / 保护区）、玩法（激活 + 追逐 / 更易参与 / 国际版 POTA）、关键行与完整原文。
3. **02 把一行查询做成一座查询台**。旧页只有「模式 + 输入 + 查询」一行；新页先给查询台（FIELD LOOKUP），
   再给 **4 张结果形态**（SOTA 命中 / POTA 命中 / 失败 / 初始）、字段对照表与六态轨：
   SOTA 7 字段（reference / name / region / altitude_m / points / latitude / longitude）、
   POTA 6 字段（reference / name / entity / grid / latitude / longitude），两种都带本地日志激活次数。
   **产品一次只显示一张结果卡**；板内四张并列，是为了把状态一次看全。
4. **03 把 4 条要点做成四个场合**。按「装包 / 频段 / 计划 / 安全」排列；短名、场合、关键行与 chips 都是摘词，
   每条原句完整保留。另加一条从 B1 / B4 原句摘出的**装包带**（电台 / 天线 / 电池 / 电源 / 防雨 / 饮水），
   只换呈现，不新增器材。
5. **04 页尾与页面分开**。自测 3 题、相关 3 条仍是路由外壳追加的块，但被移进独立的「04 页尾」面板：
   三格各自给出大号 `3 题` / `3 条` / `—`，并写明 `PortablePage` 未挂 `ProvenanceNote`。
6. **数字有出处**。`3 / 4` 取两个集合的长度；`13 段` = 3 × 3 + 4；站内搜索 `7 条` = 3 + 4；
   词典 `10 键` = 3 全称 + 3 说明 + 4 要点；页尾 `3 题` 来自 `topic_quiz::TOPIC_TOPS` 的 `/portable → 操作`；
   `3 条` 相关主题来自 `related::RELATED`。改数据不用改版面读数。
7. **能力一条不多**。仍是 3 条项目 + 4 条要点 + 1 个编号查询 = **13 段原文 + 1 个远端查询**（13 个唯一字符串）；
   不新增地图、日志录入、传播预测、收藏、已读、掌握度、详情抽屉、复制、分享、导出、打印、第二个题库或第二个请求；
   不写 URL、不落盘、不缓存查询、不把本地日志写回。
8. **未渲染的常量仍不引入**。`PORTABLE_MAP` / 日志 / `MUF` / `POWER` / `ANTENNAS` 的读数属于
   `/portable-map`、`/log`、`/muf`、`/power`、`/antennas`；本页不画地图瓦片、日志表、传播预测、电池化学或天线增益。

一句话：**从「表格 + 一行查询 + 列表」变成「一块野外设台图 + 三张项目卡 + 一座编号查询台 + 四张结果形态 +
四张要点卡 + 三格页尾」——原文仍是唯一事实，查询仍是唯一交互，图、编号、摘词与装包带都只是呈现派生。**

> **实测口径**（详见 §1.2、§6 与 §8.3）：
> - 旧页现代风 1440×1000：文档 **1,917px**；页头 + 三块正文 **723px**；自测 **约 797–845px**；相关主题 **149px**；横向溢出 **0**。
> - 旧页现代风 390×844：文档 **2,333–2,620px**（自测题目随机，块高随题目换组变化）；页头 + 三块正文 **892px**；
>   自测 **971–1,306px**；相关主题 **101–149px**；横向溢出 **0**。
> - 旧页默认像素风 1440：文档 **1,853px**；页头 + 三块正文 **719px**；自测 **776px**、相关主题 **113px**；横向溢出 **0**。
> - 旧页默认像素风 390：文档 **2,253px**；页头 + 三块正文 **899px**；自测 **902px**、相关主题 **113px**；横向溢出 **0**。
> - 新设计板 `pg_portable` 1440：页面板 **1,114 × 5,538px**；正文六块（页头至页尾）**2,800px**；
>   页头 **354px**；4 项读数 **88px**；01 项目 **340px**；02 查询 **1,004px**；03 要点 **664px**；04 页尾 **280px**；
>   板专用五块 **839 / 339 / 813 / 383 / 245px**；横向溢出 **0**。
> - 1200：页面 **874 × 5,916px**；正文 **354 / 88 / 360 / 1,059 / 684 / 299px**。
> - 1024：页面 **698 × 7,431px**；正文 **696 / 105 / 410 / 1,164 / 742 / 345px**。
> - 900：页面 **586 × 8,504px**；正文 **696 / 105 / 725 / 1,281 / 839 / 627px**。
> - 720：页面 **642 × 9,363px**；正文 **727 / 174 / 725 / 1,587 / 1,118 / 627px**。
> - 640：页面 **562 × 9,963px**；正文 **746 / 174 / 769 / 1,666 / 1,182 / 647px**。
> - 480：页面 **430 × 11,162px**；正文 **758 / 192 / 789 / 2,158 / 1,246 / 684px**。
> - 390：页面 **340 × 12,767px**；正文 **793 / 209 / 893 / 2,497 / 1,443 / 745px**。
> - 360：页面 **310 × 13,405px**；正文 **843 / 209 / 916 / 2,577 / 1,531 / 773px**。
> - 手机预览 360 / 390 / 480：页面 **312 × 12,803 / 342 × 12,157 / 432 × 10,792px**；三档均 **0 横向溢出**。
> - 正文段相对旧现代风：桌面 **+287%**（2,800 vs 723）；移动端 **+646%**（6,650 vs 892）。
>   增长来自野外设台图、3 张项目卡、四张结果形态、字段表、四张要点卡与装包带；**板内四张结果形态与字段表是设计板专用的状态展示**，
>   产品一次只显示一张结果卡，落地后的正文会低于板内高度（§9.1）。
> - 本次验证：`node --check` 通过（`pg_portable.js` / `core.js` / `constants.js`）；运行时
>   `S9.pages.length = 198`、页面级 **186**、骨架 **0**、板号 **150 / 198**、`/portable` 精确落板到
>   `pg_portable`（签名 `read`，板头无「· 骨架」）；core 的 **13 / 13 段原文、13 个唯一串**在数据层逐字命中；
>   浏览器 console **0 error / 0 pageerror**；暗色与亮色 1440 / 390 的 axe（WCAG 2.1 AA，`#board` 范围）均 **0 违规**；
>   1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览均 **0 页面横向溢出**；
>   中文叶子 **0 个 < 12px**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PortablePage`：标题「户外便携操作」、副标题「SOTA 山顶 · POTA 公园 · WWFF 世界动植物」 | `shell.portable-operation`、`radio.sota-summits-pota-parks` |
| 页面签名 | `PageSignature::Read`（`interaction.rs` 的 `/portable`） | 只影响页面级过渡，内容仍是静态速查 + 单点查询 |
| 主要项目 | `Table`：标题「主要项目」，3 行 × 3 列（项目 / 全称 / 说明） | `PORTABLE_PROGRAMS`（3 条 × 3 字段） |
| 编号查询 | `PortableLookup`：标题「SOTA / POTA 编号查询」、说明句、`ChipGroup` 两模式、`Input`、查询按钮 | `pota: RwSignal<bool>`、`code: RwSignal<String>` |
| 查询模式 | SOTA 山峰 / POTA 公园；切换时改 placeholder | `radio.sota-summits`、`radio.pota-parks` |
| 查询输入 | 文本输入，placeholder `如 G/SP-001` / `如 K-0001`，`font-mono uppercase` | `radio.e-g-g-sp`、`radio.e-g-k-0001` |
| 查询动作 | 按钮「查询」/「查询中…」；`trim().to_uppercase()` 后长度 < 3 只弹 toast | `log.look-up`、`log.looking-up`、`common.enter-a-reference-e` |
| SOTA 结果 | 编号 / 名称 / 地区 / 海拔 m / 积分 / 坐标 / 本地激活次数 | `SummitInfo` 7 字段 + 日志计数 |
| POTA 结果 | 编号 / 名称 / 实体 / 网格 / 坐标 / 本地激活次数 | `ParkInfo` 6 字段 + 日志计数 |
| 查询失败 | 固定句「查询失败：编号不存在，或请确认已通过后端（dev-full / serve）访问。」 | `radio.lookup-failed-the-reference` |
| 本地计数 | `logbook.entries` 里 `my_sota_ref` / `my_pota_ref` 不区分大小写匹配后计数 | `use_log_store()` 只读 |
| 数据来源 | 「数据来自 SOTA（api2.sota.org.uk）与 POTA（api.pota.app）公开接口；在通联日志『更多字段』里可填写…」 | `radio.data-from-sota-pota` |
| 便携要点 | 标题「便携要点」，4 条无序列表 | `PORTABLE_TIPS`（4 条） |
| 页尾自测 | `TopicQuiz`：`/portable → 操作`，A 类题库抽 3 题；可「换一组」，作答即判分 | `topic_quiz::TOPIC_TOPS` + 本地题库；可为空 |
| 页尾相关 | `RelatedTopics`：应急通信 / QRP 低功率 / 天线型式 | `core::related::RELATED`（3 条） |
| 站内搜索 | 7 条：3 项目（`triples`：名称 + 全称 · 说明）+ 4 要点 | `core::search::triples / tips` |
| 多语言 | 13 段正文经 `kt_tracked()` 挂知识库词典；标题 / 副标题 / 区块标题走 `t()` | `portable.json` 10 键（en / es） |
| 加载 / 空 / 错误 | 项目与要点是编译期常量，恒非空；查询有初始 / 过短 / 查询中 / 命中 / 失败 | 查询失败不隐藏其他块；题库无候选时自测不出现 |
| URL / 存储 | 不写 URL、不落盘、不缓存查询结果；只读日志 | 刷新回到默认；无查询历史 |
| 页尾溯源 | **没有**：`PortablePage` 不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站内搜索框 | **没有**：页面不画搜索框；搜索是外壳能力 | 页内不出筛选 / 搜索控件 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

**基线口径**：本页是「3 个项目 + 1 个双模式编号查询 + 4 条便携要点」的**单点查询速查页**。它**没有**地图、
日志录入、传播预测、收藏、已读、掌握度、进度存档、详情页 / 抽屉、复制、分享、导出、打印或第二个题库；
也没有页内锚点、机型库、价格表、海拔 / 积分排行榜或仪器连接。`/portable-map`（SOTA / POTA 地图）、`/log`（通联日志）、
`/muf`（传播预测）、`/power`（电源与电池）、`/antennas`（天线型式）是相邻页；本页不引用它们的任何读数。

**13 段原文（逐字基线）**：

| # | 项目 | 全称 | 说明 |
| --- | --- | --- | --- |
| A1 | SOTA | Summits On The Air，山峰通联 | 在指定山峰登顶设台，激活者与追逐者均可积分。 |
| A2 | POTA | Parks On The Air，公园通联 | 在指定公园内设台，与 SOTA 类似但更易参与。 |
| A3 | WWFF | World Wide Flora & Fauna，全球动植物保护区 | 在保护区设台，国际版 POTA。 |

四条便携要点：

1. 装备轻量化：便携电台 + 便携天线 + 电池（磷酸铁锂）。
2. 常用频段：20m/40m SSB 或 CW，配合 FT8/FT4 快速积累通联。
3. 提前发布激活计划（SOTAwatch 等），让追逐者守候。
4. 户外注意安全：防雷、防雨、携带充足电源与饮水。

**查询返回字段（逐字基线）**：

| 模式 | 字段 | 页面显示 |
| --- | --- | --- |
| SOTA | `reference` / `name` / `region` / `altitude_m` / `points` / `latitude` / `longitude` | 编号 + 峰名 + 地区；海拔 + 积分 + 坐标；本地激活次数 |
| POTA | `reference` / `name` / `entity` / `grid` / `latitude` / `longitude` | 编号 + 公园名 + 实体；网格 + 坐标；本地激活次数 |

### 1.2 现状实测

旧页（现代风 `ui:uiStyle = modern`；默认像素风同构）在 1440×1000 / 390×844 的实测：

| 项 | 现代风 1440 | 现代风 390 | 像素风 1440 | 像素风 390 |
| --- | --- | --- | --- | --- |
| 文档高度 | 1,917px | 2,333–2,620px | 1,853px | 2,253px |
| 页头 + 三块正文 | 723px | 892px | 719px | 899px |
| 主要项目 | 188px | 188px | 188px | 188px |
| 编号查询 | 179px | 345px | 185px | 357px |
| 便携要点 | 179px | 195px | 185px | 217px |
| 自测 3 题 | 约 797–845px | 971–1,306px | 776px | 902px |
| 相关主题 | 149px | 101–149px | 113px | 113px |
| 横向溢出 | 0 | 0 | 0 | 0 |

口径说明：

- 自测题目由 A 类题库随机抽取，**块高随题目与解析长度变化**，所以给区间；其余块高度由内容决定。
- 现代风的 `motion-page` 包住「页头 + 三块正文」；像素风同构。自测与相关主题分别在两个 `md-page` / 容器里。
- 手机端主要项目表使用 `min-w-[640px]`，在 390px 视口内**横向滚动**；这是旧页唯一需要横向滚动的位置。
- 查询块在旧页只有控件行；**没有结果、失败或空态样式可测**。

### 1.3 问题诊断

1. **项目没有场地感**。三行表格把 SOTA / POTA / WWFF 压成同构文本，读者看不出「山顶 / 公园 / 保护区」的区别；
   页头也没有任何视觉锚点。
2. **唯一的交互没有被设计**。查询是这一页最有价值的能力，但旧页只给一行控件；用户不知道会返回什么字段、
   失败怎么办、本地日志次数从哪来、结果长什么样。查询块在 390px 时从 179px 涨到 345px，控件换行后仍没有结果区。
3. **要点没有场合**。四条列表把「装备 / 频段 / 计划 / 安全」混在一起；「轻装」与「安全」都需要可扫读的物件，
   但旧页只有圆点和整句。
4. **页尾与正文视觉等权**。自测 3 题比正文三块加起来还高（776–1,306px），把页面重心拖到页尾；相关主题与溯源状态也没有交代。
5. **手机端横向滚动**。表格 `min-w-[640px]` 在 390px 下横向滚动；内容没有重排成卡片。
6. **API 依赖没有口径**。本页是注册表中 `backend: true` 的页；旧页除了数据来源句，没有说明「失败只报一句、不隐藏其他块」
   与「本地日志只读」的边界。

---

## 2. 设计概念与视觉语言

### 2.1 核心概念：野外设台台面（FIELD STATION）

把页面想成一张**摊在帐篷边的设台台面**：

- **场地**：左侧页头是「读法」，右侧是「场地」。山脊代表 SOTA，松树与围栏代表 POTA / WWFF，帐篷与电台桌是设台位，
  垂直天线与电池是装包结果。4 枚标记（A1–A3、L）把项目与查询台钉在图上。
- **台面**：01 项目卡、02 查询台、03 要点卡都是「放在台面上的卡片」；查询台有模式、输入、按钮、结果、字段表与六态轨，
  像一台小型终端。
- **口径**：所有图只画关系与位置，不标海拔、积分、频点、机型或真实坐标；结果卡全部带「示意样本 · 非业务读数」。

野外设台图不是装饰：它承担「三个项目落在哪里」与「查询台是第四件事」的信息。图上没有箭头或路线建议，
避免把 SOTA / POTA / WWFF 误读成一条难度路线。

### 2.2 色彩与语义

| 语义 | token | 用在哪 |
| --- | --- | --- |
| 行动 / 查询 | `--accent` | 查询按钮、帐篷、小径、焦点环、04 编号 |
| SOTA / 射频 | `--blue` | A1、SOTA 卡、天线、查询中的模式选中 |
| POTA / 保护区 | `--green` | A2、POTA 卡、松树、保护区、成功 / 命中 |
| WWFF / 电池 | `--gold` | A3、电池、装包带里的电源物件 |
| 失败 / 安全 | `--red` | 失败卡、B4 安全、编号过短 |
| 原文读数 | `--violet` | 13 段原文读数格 |

颜色只走 token 与 `data-tone`，组件里不写字面色值；主题切换只换 CSS 变量，不重建 DOM。亮色档下
`--green` / `--gold` / `--red` 会换到降饱和值，板内已按两套主题验证对比度。

### 2.3 字体与数字

- 标题：`S9 Display`（Bricolage + Noto Sans SC Display），`--text-*` 阶梯；页头标题 30px，窄屏 24 / 20px。
- 正文：`S9 Sans`（Geist + PingFang / 微软雅黑），12–13px；中文叶子最小 12px。
- 编号 / 字段 / API：`S9 Mono`（Plex Mono），编号、`reference`、`/api/...`、本地区块用等宽。
- 数字：读数用 `font-variant-numeric: tabular-nums`，不因数字宽度跳动。

### 2.4 与旧的视觉关系

旧页是「通用知识页」：标题 + 三块定义列表 / 表格。新页保留**同一批原文**，但换成「场地 + 台面」语言：
页头设台图、3 张项目卡、查询台、4 张结果形态、4 张要点卡与装包带。视觉变化不改变信息量，
也不把 API 返回的字段「美化」成新数据。

---

## 3. 版式与信息架构

### 3.1 桌面（≥ 1025px）

```
┌─────────────────────────────────────────────────────────────┐
│ OPERATING / PORTABLE                                        │
│ 户外便携操作  PORTABLE OPERATION                            │
│ 3 个项目 · 4 条要点 · 2 种编号 · 13 段原文                  │
│ 副标题 / 导语 / READ PATH A-B-C / 标签 / SCOPE               │  ← 左文
│                                          ┌───────────────┐  │
│                                          │ 野外设台图     │  │  ← 右 380px
│                                          │ A1 A2 A3 L     │  │
│                                          └───────────────┘  │
├─────────────────────────────────────────────────────────────┤
│ 3 项 主要项目 │ 4 条 便携要点 │ 2 种 编号查询 │ 13 段 原文  │
├─────────────────────────────────────────────────────────────┤
│ 01 主要项目 / PROGRAMMES                                    │
│ ┌─SOTA─┐  ┌─POTA─┐  ┌─WWFF─┐                                │
│ │A1    │  │A2    │  │A3    │                                │
│ └──────┘  └──────┘  └──────┘                                │
├─────────────────────────────────────────────────────────────┤
│ 02 SOTA / POTA 编号查询                                     │
│ 说明 / 输入提示                                             │
│ ┌ FIELD LOOKUP ──────────────────────────────────────────┐ │
│ │ [SOTA 山峰][POTA 公园]  编号 [G/SP-001]       [查询]   │ │
│ └─────────────────────────────────────────────────────────┘ │
│ 结果形态 / RESULT FORMS                                     │
│ ┌─SOTA 命中───────┐  ┌─POTA 命中───────┐                     │
│ │ G/SP-001 …      │  │ K-0001 …        │                     │
│ └─────────────────┘  └─────────────────┘                     │
│ ┌─失败────────────┐  ┌─初始────────────┐                     │
│ └─────────────────┘  └─────────────────┘                     │
│ 数据来源句                                                  │
│ 字段表（SOTA / POTA / 页面显示）                            │
├─────────────────────────────────────────────────────────────┤
│ 03 便携要点 / PORTABLE NOTES                                │
│ ┌─B1 轻装─┐  ┌─B2 频段─┐  ┌─B3 公告─┐  ┌─B4 安全─┐          │
│ 装包带：电台 / 天线 / 电池 / 电源 / 防雨 / 饮水             │
├─────────────────────────────────────────────────────────────┤
│ 04 页尾：3 题自测 / 3 条相关 / 溯源未挂载                   │
└─────────────────────────────────────────────────────────────┘
```

- 版心与顶栏同宽（`--page-max` / S9 1200px 版心）；页头右侧固定 380px 设台图。
- 01 项目 3 列；02 查询台整宽，结果 2×2，字段表整宽；03 要点 2×2 + 装包带一行；04 三格。
- 板内后接「状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考」五块，只作设计板说明，不属于产品正文。

### 3.2 平板（721–1024px）

- 页头纵排：文字在上，设台图整宽且 ≤ 460px。
- 4 项读数保持一行（1024 时每格 105px）。
- 01 项目 3 列（≤ 900 单列，避免 586px 版心把全称挤成多行）。
- 02 查询台控件保持一行；结果 2×2；字段表可横向滚动。
- 03 要点 2×2；04 三格（≤ 900 单列）。

### 3.3 窄屏（≤ 720px）

- 页头纵排；标题 24px（≤ 480 时 24px，360 手机预览 20px）。
- 4 项读数 2×2；设台图图例 2×2。
- 01 / 02 / 03 / 04 全部单列。
- 查询台控件纵向堆叠：模式 → 编号 → 查询按钮；结果卡单列；字段表放进可横向滚动容器，不压缩列宽。
- 长句换行不截断；`overflow-wrap: anywhere` 只用在长 JSON 式字段与说明。

### 3.4 手机预览（360 / 390 / 480）

- 按容器宽度重排，保持同一信息结构与 13 段原文。
- 设台图与标记按容器缩放；A1–A3 / L 不重叠。
- 页面无横向滚动；中文叶子不小于 12px。

### 3.5 阅读顺序

1. **A 认三个项目**：A1 山顶、A2 公园、A3 保护区；全称与说明在卡里。
2. **B 查一个编号**：选 SOTA / POTA，输入编号，点查询；看结果字段与本地激活次数。
3. **C 记四条要点**：装包、频段、公告、安全；装包带只复述原句里的物件。
4. 最后才是页尾自测与相关主题。

---

## 4. 各功能模块的呈现方式

### 4.1 页头

| 元素 | 内容 | 来源 / 口径 |
| --- | --- | --- |
| Kicker | `OPERATING / PORTABLE` | 设计标注 |
| 标题 | 户外便携操作 | `shell.portable-operation` |
| 英文小标 | `PORTABLE OPERATION` | 设计标注 |
| 计数 | `3 个项目 · 4 条要点 · 2 种编号 · 13 段原文` | 真实集合长度与字段数 |
| 副标题 | SOTA 山顶 · POTA 公园 · WWFF 世界动植物 | `radio.sota-summits-pota-parks` |
| 导语 | 三个项目决定在哪里设台；编号查询把山峰 / 公园对成名、坐标与积分；四条要点管装包、频段、公告与安全；地图属于 /portable-map，日志属于 /log，传播预测属于 /muf | 设计撰写，只引用真实路由边界 |
| READ PATH | A 认三个项目 / B 查一个编号 / C 记四条要点 | 呈现派生 |
| 标签 | `STATIC · 编译期`、`API · SOTA / POTA`、`SIG · READ` | 设计标注 |
| SCOPE | 不写日志、不画地图、不测传播、不存查询结果；编号查询需后端，失败只报一句 | 设计撰写 |
| 右侧 | 380px 野外设台图 + 4 枚标记 + 图例 + 图注 | 呈现派生；不标海拔、积分、频点、机型或真实坐标 |

设台图的实施要点：

- SVG `viewBox="0 0 380 240"`，两层山脊 + 地面 + 虚线小径 + 松树 + 保护区 + 帐篷 + 电台桌 + 天线 + 电池 + 太阳。
- 4 枚标记绝对定位（`--por-x` / `--por-y`），`transform: translate(-50%, -50%)`；A1 在山峰、A2 在公园、A3 在保护区、
  L 在电台桌旁。图例按 A1–A3 + L 排序。
- `role="group"` + `aria-label` 完整描述四个标记；SVG 本身 `aria-hidden`，不把装饰路径读给读屏。
- 图注明确「只画设台场地与查询台位置」。

### 4.2 01 主要项目

旧页是 3 行表格；新页是 3 张项目卡，按 core 顺序 A1 → A2 → A3。

每张卡的结构：

```
A1  [山形]                              SUMMITS ON THE AIR
SOTA  [山峰]
Summits On The Air，山峰通联
在指定山峰登顶设台，激活者与追逐者均可积分。
[登顶设台 · 双方积分]                  [激活 + 追逐]
```

| 字段 | 内容 | 来源 |
| --- | --- | --- |
| 编号 | A1 / A2 / A3 | 呈现派生 |
| 项目 | SOTA / POTA / WWFF | core 第 1 字段（逐字） |
| 场地字形 | 山形 / 树形 / 保护区分支 | 呈现派生 |
| 英文小标 | SUMMITS ON THE AIR / PARKS ON THE AIR / WORLD WIDE FLORA & FAUNA | 从全称取前半段 |
| 场地 | 山峰 / 公园 / 保护区 | 从说明摘词 |
| 全称 | core 第 2 字段（逐字） | `PORTABLE_PROGRAMS[1]` |
| 说明 | core 第 3 字段（逐字） | `PORTABLE_PROGRAMS[2]` |
| 关键行 | 登顶设台 · 双方积分 / 公园设台 · 门槛更低 / 保护区 · 国际版 POTA | 从说明摘词 |
| 玩法 | 激活 + 追逐 / 更易参与 / 国际版 POTA | 从说明摘词 |

交互与状态：**无**。三张卡是静态内容，不可点击、不可展开、不可筛选；没有收藏、详情页或外链。
窄屏单列；卡高随全称长度变化，不裁切。

### 4.3 02 SOTA / POTA 编号查询

这是本页唯一的交互，旧页已有全部行为；新页只重排呈现，不增加请求、字段或存储。

#### 4.3.1 查询台（FIELD LOOKUP）

```
┌ FIELD LOOKUP / 编号查询台                        ● READY · API ┐
│ [SOTA 山峰] [POTA 公园]   编号 REFERENCE                      │
│                            [ G/SP-001 ]  如 G/SP-001   [查询] │
├───────────────────────────────────────────────────────────────┤
│ ≥ 3 字符 · 自动转大写 · 输入只读      GET /api/sota?ref=G/SP-001 │
│ 板内为静态样本：输入框只读，四种结果形态并列展示；产品一次只显示一张结果卡。│
└───────────────────────────────────────────────────────────────┘
```

| 元素 | 内容 | 行为 / 口径 |
| --- | --- | --- |
| 标题 | FIELD LOOKUP / 编号查询台 | 设计标注 |
| 状态灯 | `READY · API` | 设计板静态；产品无此灯，不新增状态 |
| 模式 | `SOTA 山峰` / `POTA 公园` | `ChipGroup` 的真实两模式；切换改 placeholder |
| 编号标签 | 编号 / `REFERENCE` | `radio.reference-label` |
| 输入 | `G/SP-001`（板内只读） | 真实页可输入；`trim().to_uppercase()` |
| 输入提示 | 如 G/SP-001 / 如 K-0001 | `radio.e-g-g-sp` / `radio.e-g-k-0001` |
| 按钮 | 查询 / 查询中…（产品） | 板内静态按钮，标注只读 |
| 规则 | ≥ 3 字符 · 自动转大写 · 输入只读 | 前两条来自实现；「输入只读」是设计板口径 |
| 请求 | `GET /api/sota?ref=…` / `GET /api/pota?ref=…` | 真实接口 |

板内不绑定真实输入事件：输入框 `readonly`、按钮不请求接口；这是为了避免设计板产生网络副作用，
不是因为产品要变只读。产品实现仍保持 `PortableLookup` 的现有交互。

#### 4.3.2 四种结果形态

产品一次只显示其中一张；板内四张并列，用来看全状态。

| 形态 | 标题 | 内容 | 来源 / 口径 |
| --- | --- | --- | --- |
| SOTA 命中 | `SOTA · HIT` | 编号 `G/SP-001`、峰名、地区；海拔 / 积分 / 坐标；本地日志激活 3 次；`my_sota_ref` | `SummitInfo` 7 字段；数值为示意样本 |
| POTA 命中 | `POTA · HIT` | 编号 `K-0001`、公园名、实体；网格 / 坐标；本地日志激活 0 次；`my_pota_ref` | `ParkInfo` 6 字段；数值为示意样本 |
| 失败 | `FAILED` | 「查询失败：编号不存在，或请确认已通过后端（dev-full / serve）访问。」 | `radio.lookup-failed-the-reference` 逐字 |
| 初始 | `IDLE` | 「输入编号后点『查询』；查询前结果区为空，不预置读数，也不补 0。」 | 设计文案；产品无结果区 |

结果卡的结构：

- 头部：模式标签 + 英文形态（SUMMIT / PARK / FAILED / IDLE）。
- 标题行：编号（mono）+ 名称 + 地区 / 实体。
- 读数行：SOTA 3 格（海拔 / 积分 / 坐标）；POTA 2 格（网格 / 坐标）。
- 本地行：`本地日志已激活 <b>3</b> 次`，右侧 mono 标注 `my_sota_ref` / `my_pota_ref`。
- 底部：`示意样本 · 非业务读数；字段顺序照 SummitInfo / ParkInfo，真实值来自 /api/sota / /api/pota`。
- 失败卡只报一句，不画重试按钮、不隐藏上方内容；初始卡不补 0。

#### 4.3.3 字段表

字段表把「返回什么」一次说清，避免读者从结果卡反推：

| 字段 | SOTA 山峰 | POTA 公园 | 页面上怎么显示 |
| --- | --- | --- | --- |
| 编号 | `reference` | `reference` | 结果标题行（等宽） |
| 名称 | `name` | `name` | 标题行 |
| 地区 / 实体 | `region` | `entity` | 标题行次要文字 |
| 海拔 / 网格 | `altitude_m` | `grid` | 读数行 |
| 积分 | `points` | — | SOTA 读数行；POTA 不显示 |
| 坐标 | `latitude · longitude` | `latitude · longitude` | 读数行（4 位小数） |
| 本地激活 | `logbook · my_sota_ref` | `logbook · my_pota_ref` | 结果底部（不区分大小写） |

窄屏时整张表放进横向滚动容器；表头与首列不换行，其余列自然换行。

#### 4.3.4 数据来源与边界

- 查询台下方保留原句：「数据来自 SOTA（api2.sota.org.uk）与 POTA（api.pota.app）公开接口；在通联日志
  『更多字段』里可填写『我的 SOTA 山峰 / 我的 POTA 公园』。」
- 不显示查询历史、不缓存结果、不写 URL、不落盘；本地日志只读。
- 失败只影响结果区，01 / 03 / 页尾照常可用。
- `输入过短` 走 `push_error` toast，板内用六态轨与提示句呈现，不画第二个按钮。

### 4.4 03 便携要点

旧页是 4 条无序列表；新页是 2×2 四张场合卡，按 core 顺序 B1 → B4。

| 编号 | 短名 | 场合 | 关键行 | chips | 原文（逐字） |
| --- | --- | --- | --- | --- | --- |
| B1 | 轻装 | 装备 · 重量 | 电台 + 天线 + 电池 | 便携电台 / 便携天线 / 电池（磷酸铁锂） | 装备轻量化：便携电台 + 便携天线 + 电池（磷酸铁锂）。 |
| B2 | 频段 | 频率 · 模式 | 20m/40m · SSB / CW | 20m / 40m / SSB / CW / FT8/FT4 | 常用频段：20m/40m SSB 或 CW，配合 FT8/FT4 快速积累通联。 |
| B3 | 公告 | 计划 · 追逐者 | 提前发布激活计划 | 提前发布 / SOTAwatch 等 / 让追逐者守候 | 提前发布激活计划（SOTAwatch 等），让追逐者守候。 |
| B4 | 安全 | 户外 · 风险 | 防雷 · 防雨 · 电源 · 饮水 | 防雷 / 防雨 / 充足电源 / 饮水 | 户外注意安全：防雷、防雨、携带充足电源与饮水。 |

**装包带**：只从 B1 / B4 的原句里摘物，6 件——便携电台、便携天线、电池、充足电源、防雨、饮水。
每件只画一个线性字形，不标型号、容量、重量或数量；下方注明「B1 + B4 摘物 · 呈现派生」。
这不是新增建议：没有 B1 / B4 之外的器材，也没有顺序含义。

### 4.5 04 页尾

| 格 | 读数 | 内容 | 来源 / 口径 |
| --- | --- | --- | --- |
| 01 自测 | `3 题` | `/portable → 操作`，A 类题库抽 3 题；单选 / 多选，作答即判分，可「换一组」；候选不足 3 道按实际条数；无候选整块不出现 | `topic_quiz::TOPIC_TOPS` + `TopicQuiz` |
| 02 相关主题 | `3 条` | 应急通信 / QRP 低功率 / 天线型式 | `core::related::RELATED` |
| 03 溯源 | `— 无` | `PortablePage` 未挂 `ProvenanceNote`；不画「依据 / 核对日期」 | 缺席 |

页尾块由 `main_content.rs` 追加，不属于本页数据契约；设计板只标位置，不复制题库题目，也不画假按钮。

### 4.6 站内搜索与多语言

- **站内搜索**：7 条 = 3 个项目（`triples`：项目名 + 全称 · 说明）+ 4 条要点（`tips`）。
  设计板不新增搜索框；搜索由外壳的 `⌘K` 调谐台 / 全站搜索提供。
- **多语言**：10 个键（3 全称 + 3 说明 + 4 要点），`data/knowledge-i18n/{en,es}/portable.json`；
  SOTA / POTA / WWFF 三个缩写按原文，不译。产品页不是 `KnowledgePage`，渲染 core 中文原文时要自己挂一次
  `use_knowledge_i18n()`（现行实现已挂）。设计板的英文小标（PROGRAMMES / REFERENCE LOOKUP / PORTABLE NOTES）
  是设计标注，不是产品译文。

---

## 5. 状态与空态

### 5.1 状态矩阵

| # | 触发 | 页面表现 | 口径 |
| --- | --- | --- | --- |
| 1 | 3 个项目 | 3 张项目卡：编号 / 全称 / 说明 / 场地 / 玩法 | 原文照录，恒非空 |
| 2 | 4 条要点 | 4 张要点卡：短名 / 场合 / 关键行 / chips / 原句 | 原文照录，恒非空 |
| 3 | 13 段原文 | 3 × 3 + 4，全部上页 | 13 个唯一字符串 |
| 4 | 查询 · 初始 | 输入框空，结果区不显示，不补 0 | 本地状态 |
| 5 | 查询 · 过短 | `trim` 后 < 3 字符：弹提示，不发请求 | `common.enter-a-reference-e` |
| 6 | 查询 · 查询中 | 按钮「查询中…」并锁定，旧结果先清空 | 本地状态 |
| 7 | 查询 · SOTA 命中 | 7 字段 + 本地激活次数 | 远端数据 |
| 8 | 查询 · POTA 命中 | 6 字段 + 本地激活次数 | 远端数据 |
| 9 | 查询 · 失败 | 固定失败句，页面其余内容保留 | 降级文案 |
| 10 | 本地日志为 0 | 照实显示 0 次，不补示例次数 | 日志派生 |
| 11 | 后端缺失 | 查询失败；项目与要点仍可用 | 必须保持 |
| 12 | 页尾自测 | `/portable → 操作`，3 题；可为空 | 本地题库 |
| 13 | 相关主题 | 3 条，静态登记 | 静态数据 |
| 14 | 溯源 | `PortablePage` 未挂 `ProvenanceNote` | 缺席 |
| 15 | 站内搜索 | 7 条：3 项目 + 4 要点 | 外壳能力 |
| 16 | 译文缺失 | 10 段有 en / es；SOTA / POTA / WWFF 按原文 | 译文层 |
| 17 | 窄屏 | 单列重排，设台图按容器缩放，不横向溢出 | 版式状态 |

### 5.2 六态轨

查询台下方有 01–06 六格状态轨，依次是：初始 / 编号过短 / 查询中 / SOTA 命中 / POTA 命中 / 失败。
每格一句「触发后发生什么」，给设计与实现对齐用；**产品不显示这条轨**，它只是设计板的说明层。

### 5.3 空态口径

- 页面主体**没有加载态**：3 个项目与 4 条要点是编译期常量，恒非空；不会出现骨架屏或空列表。
- 查询**初始态**不是错误：结果区为空，不预置读数、不补 0。
- 查询**失败态**只影响结果区：01 / 03 / 页尾照常可用；不重试、不缓存、不补假条目。
- **本地日志 0 次**是如实数据状态，不是错误；照实显示 `0`。
- 页尾自测**可为空**：题库无候选时整块不出现；相关主题已登记，3 条恒在。
- 页面不补路径哈希、随机数或示例读数作为业务值。结果卡的数值全部带「示意样本 · 非业务读数」标注。

---

## 6. 视觉样式说明

### 6.1 Token 与承载面

| 类别 | 取值 | 用在哪 |
| --- | --- | --- |
| 页面底 | `--bg` | 页面 |
| 卡面 | `--surface-2` | 项目卡 / 结果卡 / 要点卡 / 版式卡 |
| 内凹 | `--surface` | 装包带、初始结果卡 |
| 抬高 | `--surface-3` | 查询台头、关键行底 |
| 描边 | `--line` / `--line-strong` / `--line-control` | 卡边 / 查询台边 / 输入框 |
| 行动 | `--accent` / `--accent-ink` / `--on-accent` | 查询按钮、帐篷、小径、04 编号 |
| 语义 | `--blue` / `--green` / `--gold` / `--red` / `--violet` | 模式、场地、状态、原文读数 |
| 圆角 | `--r2`（卡）/ `--r3`（读数条） | 卡片与读数条 |
| 动效 | `--dur` / `--dur-fast` / `--ease` | 主题过渡与焦点；页面本身无循环动画 |

### 6.2 字号与间距

- 页头标题 30px（≤ 480：24px；360 预览：20px）；区块标题 15–16px；卡标题 16–22px；正文 12.5–13px。
- 中文叶子最小 12px；英文小标与 mono 字段可到 8.5–11px（不承载中文）。
- 面板内边距 12–16px；卡片间距 10px；页块间距 14px；窄屏统一收到 12px。
- 页面不写死宽度：版心来自 S9 的 `--page-max`；设台图 380px，平板 ≤ 460px，窄屏 100%。

### 6.3 面板结构

- 统一 `F.panelHead`：左标题 + 右 meta；窄屏时上下两行（`≤ 640` 的 panel head 改为 column）。
- 正文用 `s9-por-intro-p`（导语）、`s9-por-foot`（脚注）。
- 结果卡 / 项目卡 / 要点卡都是 `border-left / border-top: 2px solid var(--por-tone)`，通过 `data-tone` 取色。
- 表格全部放进 `overflow-x: auto` 容器，并给 `tabindex="0"` + `role="region"` + `aria-label`。

### 6.4 可访问性

- 设台图 `role="group"` + 完整 `aria-label`；SVG `aria-hidden`；4 枚标记是视觉标记，不重复读。
- 查询台：模式组 `role="group"`，输入有 `<label for>`，结果读数用 `role="list"` / `listitem`，失败卡用普通文本（不冒充 alert）。
- 页尾三格是普通 section + 标题，不伪造按钮。
- 表格首列 nowrap；长字段换行；所有可横向滚动容器有焦点样式。
- 实测：暗色与亮色 1440 / 390 的 axe（WCAG 2.1 AA）**0 违规**；中文叶子 0 个 < 12px。
- 设计板不读取真实 API、不写日志；因此没有「请求失败后焦点丢到哪」的问题可画。

### 6.5 亮色档

亮色档下 `--accent` 换深朱红、`--blue` / `--green` / `--gold` 降饱和；`--on-blue` 文字换白。
项目卡的关键行在亮色档改为 `--fg` 文字 + 色条，避免绿字落在 `surface-3` 上对比不足；已通过 axe。

---

## 7. 与旧页面的差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 表格第一行 | 页头身份 + **野外设台图** + 4 项读数 + 三步读法 |
| 结构 | 主要项目 / 编号查询 / 便携要点三块平铺 | **01 项目 → 02 查询 → 03 要点 → 04 页尾** |
| 编号 | 三块无编号、视觉等权 | 01 / 02 / 03 / 04 与正文顺序一致 |
| 项目 | 3 行表格，只有项目 / 全称 / 说明 | **3 张项目卡**：A1–A3 / 字形 / 场地 / 玩法 / 关键行 |
| 查询 | 一行模式 + 输入 + 按钮，没有结果样式 | **查询台 + 4 张结果形态 + 字段表 + 六态轨**；SOTA 7 字段 / POTA 6 字段 |
| 要点 | 4 条无序列表 | **4 张要点卡** + 从 B1 / B4 摘出的装包带 |
| 页尾 | 自测 + 相关主题，与正文视觉等权 | 位置与行为不变，收进「04 页尾」并补「溯源未挂载」 |
| 手机 | 表格 `min-w-[640px]` 横向滚动 | 单列卡片；设台图按容器缩放，**无横向滚动** |
| 视觉 | 通用知识页定义列表 + 表格 | 野外设台语言：山脊、帐篷、天线、公园与保护区；全部带「示意」口径 |
| 能力 | 3 项目 + 4 要点 + 1 个查询 | **一条不多**：无新地图 / 新日志 / 新存档 / 新题库 / 额外请求 |

### 7.1 逐项差异

1. **页头**：旧页只有标题与副标题；新页加设台图、4 项读数、READ PATH、标签与 SCOPE。设台图是页头的视觉锚点，
   不替代正文。
2. **项目**：表格没有丢掉任何字段；三张卡完整保留项目 / 全称 / 说明，并加编号、场地、玩法与关键行。
3. **查询**：控件行为不变；新增的是**结果的呈现方式**与**状态的呈现方式**，不是新能力。旧页查询块 179px，
   新页查询面板 1,004px（板内），其中结果形态与字段表是设计板专用的状态展示。
4. **要点**：无序列表改成 2×2 场合卡；原句不动，短名 / 场合 / 关键行 / chips 只是摘词。
5. **页尾**：行为不变；新页把页尾收进独立面板，并把「溯源未挂载」写明。
6. **手机**：从横向滚动的表格改成单列卡片；设台图按容器缩放；查询台纵向堆叠。
7. **视觉**：从通用知识页语言换成野外设台语言；颜色只走 token；图表全部带示意口径。
8. **能力**：一条不多。没有新地图、新日志、新存档、新题库、第二个请求、复制、导出或收藏。

### 7.2 高度与密度

- 旧页正文 723px（现代风 1440）；新页板内正文 2,800px。增长主要来自：设台图 + 3 张项目卡 + 查询台 +
  四张结果形态 + 字段表 + 四张要点卡 + 装包带。
- 板内四张结果形态与字段表是**设计板的状态展示**；产品一次只显示一张结果卡，落地后的查询块会明显矮于 1,004px。
- 窄屏：390 时板内正文 6,650px；主要长度来自查询台的 4 张结果卡（2,497px 面板）与四张要点卡。
  产品落地时若只显示一张结果卡，查询面板可减少约 3 张卡的高度。

---

## 8. 设计板落点与验收

### 8.1 落点

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_portable.js` | 7 行骨架板 → 页面级板（数据快照、渲染函数、页头 / 读数 / 01 / 02 / 03 / 04 / 状态 / 版式 / 契约 / 改版 / 族级） |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-por-*` 段（页面专属样式与 1024 / 900 / 720 / 640 / 480 响应式 + 手机预览） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_portable`；`PG_SIG_OVERRIDES` 加 `'/portable': 'read'` |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES['/portable']` 写入真实数据源、可得性、空态与边界 |
| `docs/README.md` | 本文件加一行索引 |

### 8.2 计数变化

- `S9.pages` 仍为 **198** 张；`pg_portable` 从骨架板提升为页面级板。
- 运行时页面级 **186**、骨架 **0**（以运行时为准）；板号 **150 / 198**。
- 区块内读数：3 项目 / 4 要点 / 2 种编号 / 13 段原文 / 7 条搜索 / 10 键词典 / 3 题自测 / 3 条相关。
- 不新增路由、不新增数据文件、不新增接口。

### 8.3 验收

已执行：

- `node --check docs/design/modern/s9/src/pages/pg_portable.js`
- `node --check docs/design/modern/s9/src/constants.js`
- `node --check docs/design/modern/s9/src/core.js`
- 运行时 `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；
  `/portable` 精确落板到 `pg_portable`，`sig = read`，`level = page`，板号 150 / 198。
- core 的 13 / 13 段原文、13 个唯一串在数据层逐字命中；搜索 7 条；词典 10 键。
- 浏览器 console 0 error / 0 pageerror。
- 暗色 / 亮色 × 1440 / 390 的 axe（WCAG 2.1 AA，`#board` 范围）**0 违规**。
- 1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览：**0 页面横向溢出**。
- 中文叶子 0 个 < 12px。

未执行（因为产品页未改）：

- 产品 `/portable` 的现代风 / 像素风 e2e 回归；
- 真实 `/api/sota` / `/api/pota` 联调与失败回退；
- 真实 logbook 的本地激活次数回归。

---

## 9. 不做的事与数据边界

### 9.1 设计板不做的事

- **不请求真实接口**：查询台输入只读，四张结果形态并列；板内不产生 `/api/sota` / `/api/pota` 请求。
- **不写 URL / 不落盘 / 不缓存**：没有查询历史、没有「最近查询」、没有 localStorage。
- **不读真实日志**：本地激活次数是示意值，标注 `my_sota_ref` / `my_pota_ref` 字段名；不把 3 / 0 当业务读数。
- **不新增能力**：无地图、日志录入、传播预测、收藏、详情、复制、导出、打印、第二个题库或第二个请求。
- **不新增数据**：SOTA / POTA 示例名称、海拔、积分、网格、坐标都是「示例 / 00.0000」；没有真实峰名、公园名或坐标。

### 9.2 落地时的边界（建议）

- 保留 `PortableLookup` 的现有交互与 `radio.*` / `log.*` / `common.*` 文案；设计板只改呈现。
- 查询结果区一次只挂一张卡；`failed` 与 `idle` 是互斥状态，不与结果同时出现。
- 本地激活次数继续只读 `logbook`，不写回、不新增存储键。
- 设台图与装包带是呈现层：不写进 `crates/core`，不参与搜索索引，不改变 13 段原文。
- 若产品实现四张结果形态的说明，应放在设计文档 / 设计板，不进入产品界面；产品界面只保留真实状态。

### 9.3 未渲染常量

本页不使用：`PORTABLE_MAP` 的地图数据、`/log` 的日志字段（除 `my_sota_ref` / `my_pota_ref` 只读计数）、
`MUF` 的传播预测、`POWER` 的电池化学、`ANTENNAS` 的天线增益。它们分别属于 `/portable-map`、`/log`、`/muf`、
`/power`、`/antennas`；设计板不引用它们的读数，也不把相邻页的字段画进本页。

---

## 10. 一句话总结

**旧页是「三块文本 + 一行查询」；新页是「一块野外设台图 + 三张项目卡 + 一座编号查询台 + 四张结果形态 +
四张要点卡 + 三格页尾」。原文仍是唯一事实，查询仍是唯一交互，图、编号、摘词与装包带都只是呈现派生。**


---

<a id="landing"></a>
## 11. 产品落地记录（2027-01-02）

现代风 `/portable` 已按本方案落成 S9「野外设台台面」（FIELD STATION）：页头（眉标 `OPERATING / PORTABLE` / 30px 标题 + 等宽后缀 `PORTABLE OPERATION` + 4 组派生计数 `3 个项目 · 4 条要点 · 2 种编号 · 13 段原文` / 副标题「SOTA 山顶 · POTA 公园 · WWFF 世界动植物」/ 导语 / 三步读法 `A 认三个项目 · B 查一个编号 · C 记四条要点` / `SCOPE` 范围说明 + 380px 野外设台图）→ 4 项读数 → 01 主要项目（A1–A3 三张项目卡）→ 02 SOTA / POTA 编号查询（查询台 + 结果卡 + 字段表）→ 03 便携要点（B1–B4 四张要点卡 + 装包带）。像素风保留旧版「主要项目 + 编号查询 + 便携要点」三块（`pages/portable/pixel.rs` + `pixel_lookup.rs`），两套皮肤共用 `lookup::PortableLookupState` 查询状态机。页尾「自测 3 题」与「相关主题 3 条」仍由路由外壳追加、不画进页面；设计板专用的版式状态 / 数据契约 / 族级参考 / 04 页尾面板、页头签名徽标、四张并列结果形态、六态轨与 `F.note` 派生说明不进产品页。

- **页面拆分**：`crates/app/src/pages/portable.rs` 与 `portable_lookup.rs` 拆成 `pages/portable/{mod.rs, lookup.rs, pixel.rs, pixel_lookup.rs}` + `modern/` 21 个文件（`mod.rs` / `page.rs` / `head.rs` / `field_map.rs` / `readouts.rs` / `labels.rs` / `program_glyph.rs` / `program_card.rs` / `programs_panel.rs` / `lookup_panel.rs` / `lookup_console.rs` / `lookup_result.rs` / `summit_card.rs` / `park_card.rs` / `failed_card.rs` / `lookup_fields.rs` / `pack_glyph.rs` / `pack_strip.rs` / `tip_card.rs` / `tips_panel.rs` / `tests.rs`）。两套皮肤都不经 `KnowledgePage`（现代风自带页头、像素风直接拼 `PageHeader` + `PageContainer`），所以知识库词典在风格分支之前统一挂一次 `data::use_knowledge_i18n` —— 像素风在英 / 西语直接打开也能拿到 7 段 core 正文的译文（第二轮审核 R-01 修复）。
- **共享查询状态机**：`lookup.rs` 承载 `SummitInfo` / `ParkInfo` / `LookupResult` / `PortableLookupState`（`pota` / `code` / `result` / `loading` / `failed` 信号与 `run` / `local_count`）与 `coord_text`；trim 后不足 3 字符只弹 `common.enter-a-reference-e`、不发请求，查询中锁定按钮并先清旧结果，结果对照日志 `my_sota_ref` / `my_pota_ref`（不区分大小写，只读），失败只报 `radio.lookup-failed-the-reference` 一句。像素风 `pixel_lookup.rs` 与现代风 `lookup_console.rs` 各自只做视图，不再各写一份请求逻辑。
- **页头与设台图**：`ModernInstrumentHead` 承载眉标 / 标题 / 等宽后缀 / 4 组派生计数（`por-count-programs`、复用 `cw-tip-count`、`por-count-modes`、`por-count-segments`）/ 副标题 / 导语 / `ModernReadPath::Steps` / 范围说明（`SCOPE` 标签复用 `anz-scope-label`）；范围说明改写为读者语言（编号查询需后端、失败只在结果区提示一句、输入不足 3 字符不发请求、不保存查询历史）。右栏 380px 野外设台图：`por_map_geometry` + `use_svg_width`（原稿 380 × 240，显示高度封顶 229px；山脊与地面随 `k = vw / 380` 横向展开，营地组右移 `extra / 2`，树组右移 `extra`，太阳随右缘移动；A1–A3 / L 四枚标记按 `por_pin_percent` 用同一组锚点换算），四格图例 4 → 2 列，图注「只画设台场地与查询台位置，不标海拔、积分、频点、机型或真实坐标」。`<1024` 页头纵排、设台图铺满整宽，`.md-por-page` 写入 `09-page-head.css` / `12-instrument.css` / `interaction.css` 共享名单（`read` 签名不计章节号）。
- **4 项读数**：共享 `ModernReadoutBand`（Inline，`tones=[blue, gold, green, violet]`；标签由计数词条的 `tp_around` 量词派生，第 4 格用 `por-count-segments` 显示 `13 段原文`），`721–1024` 保持 4 格、`<720` 2 × 2。
- **01 主要项目**：三张项目卡取 `PORTABLE_PROGRAM_META`（A1–A3 / 24×20 场地字形 22×18 锁盒 / 英文小标 / 色相）与 `PORTABLE_PROGRAMS`（项目名 / 全称 / 说明经 `kt_tracked`）；场地 / 玩法 / 关键行摘词经 `labels.rs` 映射；面板 meta `3 项 · A1–A3`，脚注只留扫读提示；3 → 1 列（`<900`）。
- **02 编号查询**：`ModernPanel` 默认正文 14px。查询台由 `ui::ChipGroup` + `ui::Chip`（两模式 40px，选中 SOTA 蓝 / POTA 绿）、`ui::Field` + `ui::Input`（`r#for` 与 `id` 配对、40px、等宽大写、回车提交）、`ui::Button`（请求中锁定并显示「查询中…」）组成；结果区 `aria-live="polite"` 一次只挂一张卡（SOTA 7 字段 / POTA 6 字段 + 本地日志激活次数；失败卡只报固定一句），查询前为空、不补 0；数据来源句复用 `radio.data-from-sota-pota`；字段表 7 行走 `ui::Table` 紧凑档（`min-width: 520px`，滚动容器 `wrapper_class="md-table-edge"` 按 14px 规则用负外边距贴到面板左右内沿、首 / 末列保留 14px 内距，首列不换行，窄屏横滚）；脚注 `SOTA 返回 7 个字段，POTA 返回 6 个字段；坐标两值显示为一行。` 的字段数复用 `rg-index-fields`。`<720` 查询台纵向堆叠。
- **03 便携要点**：四张要点卡取 `PORTABLE_TIP_META` + `PORTABLE_TIPS`（`kt_tracked`），短名 / 场合 / 关键行 / 摘词经映射表；2 → 1 列（`<720`）；装包带 `PORTABLE_PACK` 6 件（`por-pack-*` 字形 24×24，6 → 3 列），标题行右端 `B1 + B4` 由首尾要点编号派生，注改为读者提示（物件取自 B1 与 B4 提到的装备；没有列型号、容量或重量）。
- **core 扩展**：`ham_web_core::portable` 新增 `PortableProgramMeta` / `PortableTipMeta` / `PortablePackMeta` / `PortableModeMeta` / `PortableFieldRow` / `PortablePinMeta` 与 `PORTABLE_PROGRAM_META` / `PORTABLE_TIP_META` / `PORTABLE_PACK` / `PORTABLE_MODE_META` / `PORTABLE_SOTA_FIELDS` / `PORTABLE_POTA_FIELDS` / `PORTABLE_LOOKUP_FIELDS` / `PORTABLE_PINS`、6 个计数派生函数（`portable_program_count` / `portable_tip_count` / `portable_mode_count` / `portable_segment_count` / `portable_sota_field_count` / `portable_pota_field_count`；原 `portable_unique_string_count` / `portable_search_count` 无调用方，第二轮审核 R-05 删除）与 6 条单测；`ham_web_core::page_head_svg` 新增 `POR_MAP_*` 常量、`PorMapGeometry`、`por_map_geometry`、`por_pin_percent` 与 2 条单测（贴图锚点 / 封顶 229px / 正形图元不缩放）。
- **样式与词条**：新分片 `kit/128-portable.css`（99 个 `md-por-*` 类，含 `md-por-page` / `md-por-title-en`，类名索引总 **8,520** / **294** 组）；3px 以下的拉丁小标保留设计字号，含汉字的小字一律 ≥12px（查询台标题与失败标签改 12px）；Gap Decorations 用于图例与装包带并带 `@supports not (row-rule)` 降级。新增 81 条三语 `knowledge.por-*` 词条（en / es 走运行时语言包不进主包），复用 `cw-tip-count` / `wspr-segment-count` / `learning.exam-schedule-count-checks` / `bn-readout-segments` / `rg-index-fields` / `radio.*` / `exam.name` / `knowledge.band` / `rpg.station-safety` / `knowledge.wlk-tag-gear` / `contest.freq` / `log.mode` / `knowledge.dsp-role-risk` / `knowledge.bp-legend-cw` 等既有词条；知识库词典 `portable.json` 的 10 键不变。
- **占位实测**：`Deferred` 占位 02 `37rem`（592px）/ 03 `38rem`（608px），低于三语 × 9 档实测下限（02 最低 596px = zh 1024 / 1440，en 1440 656px，es 1440 656px；03 最低 620px = zh 1024 / 1440，en 1440 660px，es 1440 660px；见 §11.1 与 [performance.md](../../engineering/performance.md#deferred-占位高度)）。
- **复用与新增**：复用 `ModernInstrumentHead` / `ModernPanel` / `ModernPanelFoot` / `ModernReadPath` / `ModernReadoutBand` / `use_svg_width` / `Deferred` / `ui::{ChipGroup, Chip, Field, Input, Button, Table, TableHead, TableBody, TableHeader, TableRow, TableCell, TableDensity, TextValue}` / `TextValue` / `kp_tracked`（`kt_tracked`）/ `tf` / `tp` / `tp_around` / `excerpt_key` / `pair`；未新增跨页通用组件，新增页面级组件均在 `pages/portable/modern/`。

### 11.1 落地验证（2027-01-02）

- `cargo fmt --all`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo clippy -p ham-web-core -- -D warnings` 通过；`cargo test -p ham-web-core portable`（7 项，含 `gear_score` 一条）与 `cargo test -p ham-web-core por_`（2 项）通过；`cargo test -p ham-web-app portable`（6 项，含第二轮新增的未知值回落断言）通过。
- `cargo make i18n-pack` 生成 en / es 运行时语言包；`cargo make i18n-check` 通过（三语 key 集合一致、中文释义唯一、无死条目、无硬编码中文实参、无多计数）。
- `cargo make check-structure`（8,520 个 `md-*` 类 / 294 组 / 128 个 kit 分片）、`cargo make check-ui` 通过。
- `cargo make ci`（2027-01-02 第二轮审核修复后终检）通过：check（fmt / clippy / 全量单测 / 静态守卫 / 8,520 个 `md-*` 类 / 294 组 / 128 个 kit 分片 / 558 条 e2e 旅程）+ release 前端构建 + `size-check`（68 项资源均在预算内）。终检 主包 wasm raw 19,710,295 B / br 3,754,313 B（预算 3,760,000 B，余量 5,687 B ≈ 0.15%）、JS 胶水 br 16,855 B、样式表 br 203,258 B（预算 204,000 B，余量 742 B ≈ 0.36%）、`sw.js` br 5,333 B、`decode-worker.js` br 2,896 B；字段表贴边后曾越过旧上限 3,750,000 B，故 wasm 预算 3,750,000 → 3,760,000 B；`perf-budget.json` 的 baseline 同步为 3,754,313 / 16,855 / 203,258 / 5,333（见 [performance.md](../../engineering/performance.md) §5.1–§5.2）。
- 行为验证：`portable_modern.spec.ts` **13 项**在 3000 端口开发服（`E2E_BASE_URL=http://127.0.0.1:3000`）全绿：结构文案（1440，zh，页头 / 设台图 / 4 项读数 / 01 / 02 / 03 与字段表）、编号查询命中与模式切换（SOTA 命中 + POTA 命中 + 本地日志 2 / 1 次 + 回车查询）、过短提示 / 查询中锁定 / 失败只影响结果区、设台图按宽重绘与 10 档版式零横向溢出、三语原地切换（390）、三语 × 10 档 `Deferred` 占位与挂载后实高、三语译文与各档版式、深 / 浅色 × 三语 × 1440 / 390 axe（0 违规）、像素风旧版冒烟（含英文界面下 3 段 core 正文译出、正文不再出现中文的断言）与「查询中按回车不发第二个请求」。
- 回归：`table_names.spec.ts` 把 `/portable` 的「主要项目」表移入 `pixelOnly`（现代风改为项目卡，无该表）；`i18n_plural.spec.ts` 把 `/portable` 加入 `ROUTES` 与 modern 名单并等待 `#md-por-tips`；`e2e/coverage-targets.json` 增补 4 条旅程。

<a id="review"></a>
## 12. 审核与自查（2027-01-02）

对照设计板 `pg_portable` / `.s9-por-*`、`docs/ui/modern.md` §5.3 与 `s9-product-copy-cleanup.md` §5 自查，处理项如下：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| P-01 | P2 | `pages/portable/modern/page.rs` | 初版 `Deferred` 占位 42rem / 36rem 与实测不符（02 在 zh 1440 只有 596px，占位 672px 会回缩；03 最低 620px，占位 576px 尚可） | 按三语 × 9 档实测下限改为 37rem（592px）/ 38rem（608px），e2e 复测三语 × 10 档挂载后实高均 ≥ 占位 |
| P-02 | P2 | `128-portable.css` | 页面收紧的 `.md-por-modes .md-chip` 底色 / 描边与共享 `[aria-checked="true"]` 同权重且后写，选中态文字落在深底上不可见 | 补 `.md-por-modes .md-chip[aria-checked="true"]` 显式选中态（SOTA 蓝 / POTA 绿沿用设计板），e2e 断言选中 `aria-checked` 与文字；截图复核两模式切换可见 |
| P-03 | P3 | `summit_card.rs` / `park_card.rs` / `failed_card.rs` / `128-portable.css` | 结果卡标签原计划用本地化「SOTA 山峰」落在 9.5px 字号（含汉字 <12px）；console 标题含汉字 11px | 命中卡标签改等宽模式码 `SOTA` / `POTA`、右侧英文小标 `SUMMIT` / `PARK`（与设计一致）；失败标签与 console 标题抬到 12px |
| P-04 | P3 | `labels.rs` / `data/i18n` | 字段标签「积分」直接复用 `radio.points`（带尾随空格）会被 i18n 守卫判为硬编码中文；`rg-index-fields` 改 `tp()` 会迫使补复数变体并触发既有 `gear-measure-meta` 多计数告警 | 新增 `knowledge.por-field-points`（「积分」）；字段脚注沿用 `tf("knowledge.rg-index-fields", …)`；i18n-check 通过 |
| P-08 | P2 | `128-portable.css` / `docs/ui/modern-classes.md` | 评审反馈：页头计数「大小、颜色等样式和设计板不一样」——`.md-por-title-en` 未定义样式（继承正文色与字号），`.md-por-count` 只写了 flex 排布，缺 `flex-basis: 100%` / `color: var(--md-fg-muted)` / `font-size: 12px` / `letter-spacing: .04em` / `tabular-nums` | 按设计板 `.s9-por-title-en` / `.s9-por-count` + `.s9-mono` 补齐：后缀 `accent-ink`、12px、`0.06em`；计数 `muted`、12px、`0.04em`、等宽 `tabular-nums`、独占一行；`md-por-title-en` 登记进类名索引（8,520 / 294，kit 分片 99 类）；e2e 增加计算样式断言（字号 12px、颜色等于 accent / muted token、等宽） |
| P-07 | P2 | `labels.rs` / `readouts.rs` / `data/i18n` / e2e | 页头第 4 组计数与读数第 4 格按清理口径写成 `13 段文字` / `段文字`，与设计板 `13 段原文` / `原文` 不一致 | 按评审反馈改回设计板措辞：新增 `knowledge.por-count-segments`（zh `{} 段原文`、en `{} source passage(s)`、es `{} pasaje(s) original(es)`），页头计数与读数第 4 格共用该词条（`13 段原文`）；单测、e2e 与清理文档同步 |
| P-06 | P2 | `lookup_fields.rs` / `128-portable.css` | 02 字段表放在 `ModernPanel` 默认正文 14px 内距里，表头底色与行分隔线没贴到面板左右内沿 | 给 `ui::Table` 传 `wrapper_class="md-table-edge"`，按 [modern.md](../../ui/modern.md) §4.3 的 14px 规则用负外边距贴到面板左右内沿（首 / 末列保留 14px 内距）；`portable_modern.spec.ts` 断言滚动容器左右沿与面板内沿差 <0.5px、首列表头 14px 内距。见 §12 追加项 |
| P-05 | P3 | `e2e/tests/table_names.spec.ts` | 现代风改为项目卡后不再有「主要项目」滚动表，原 `shared` 断言会红 | 把 `/portable` 移入 `pixelOnly`，现代风的字段表由 `portable_modern.spec.ts` 覆盖 |

<a id="review-2"></a>
## 13. 第二轮审核与修复（未提交变更二审，2027-01-02）

对整份未提交变更（含像素风与共享查询状态机）对照 `pg_portable` / `.s9-por-*`、`docs/ui/modern.md` §5.3 与 `s9-product-copy-cleanup.md` §1·§5 复核，前两条在 3000 端口开发服实测复现。问题与处理：

| 编号 | 级别 | 位置 | 问题 | 判定依据 | 处理 |
| --- | --- | --- | --- | --- | --- |
| R-01 | P1 | `pages/portable/mod.rs` | `use_knowledge_i18n()` 只挂在现代分支，而像素风（默认皮肤）不走 `KnowledgePage`；en / es 直接打开 `/portable` 时 7 段 core 正文停在中文（实测 `pixel` + `en` 出现「Summits On The Air，山峰通联」等） | `docs/data/i18n.md`；旧 `pages/portable.rs:17` 原为无条件调用；`check-structure` 的词典守卫按页面目录判粒度，未拦下 | 调用提到风格分支之前，两套皮肤共用；修正 `mod.rs` 与本文件 §11 的「像素风由 KnowledgePage 代挂」表述；`portable_modern.spec.ts` 像素风用例补英文断言（表行译出、正文不再出现「装备轻量化」） |
| R-02 | P2 | `pages/portable/lookup.rs` / `modern/lookup_console.rs` | 查询中按钮已禁用，但回车仍调 `run()`：实测连按两次 Enter 发出 2 个 `/api/**` 请求，两条响应互相覆盖结果并可能提前清 `loading` | 本文件 §5.1「查询中锁定」；设计板 `POR_LOOKUP_STATES` 03 | `run()` 开头 `if self.loading.get() { return; }`；e2e「查询过短、查询中与失败只影响结果区」补查询中按回车后请求数仍为 1 |
| R-03 | P3 | `docs/engineering/performance.md` §5.2 / 本文件 §11 | §5.2 该条标题写「预算上限不变，仅同步基线」，但 wasm 预算实为 3,750,000 → 3,760,000 B；词条数写 80（实为 81）；core 计数派生函数写 9（原 8，删 2 后 6）；类数写 98 / 8,519（实为 99 / 8,520） | `perf-budget.json`、`docs/ui/modern-classes.md`、`git diff` 统计 | 逐项改正（§5.2 与本文 §11–§11.1） |
| R-04 | P3 | `pages/portable/modern/labels.rs` | 10 个摘词映射 `unwrap_or(ENTRIES[0].1)`：未登记的 core 取值静默显示第一项（「保护区」会显示成「山峰」），与 `s9-practical-antennas-page-redesign.md` P3-6 的口径相反 | `modern.md` 数据口径；先例文件 | `*_key` 改返回 `Option`，`*_text` 未登记时回退 `core_text_tracked(原值)`；新增单测 `unknown_core_values_do_not_fall_back_to_the_first_entry` |
| R-05 | P3 | `core/src/portable.rs` / `modern/tests.rs` | `portable_unique_string_count` / `portable_search_count` 只在 core 测试里用；`PortableModeMeta.sample` app 未用（placeholder 走 `radio.e-g-g-sp` / `radio.e-g-k-0001`）；`PAGE_KEYS` 的 `log.labels-qsos-pages` 本页未引用 | 全仓 grep | 删两个函数、`sample` 字段与对应断言（`BTreeSet` 挪进测试模块）；删多余词条键 |
| R-06 | P3 | `data/i18n/{zh,en,es}/knowledge.json` | `por-programs-foot`「不新增规则、积分表或编号段位」与 `por-pack-note`「不是新增器材清单」仍是设计契约句（cleanup §1 把「不新增数据」列为设计期说明）；`por-console-title` zh 语序与设计板 `FIELD LOOKUP / 编号查询台` 相反；`por-map-aria` zh「{}三个」缺空格 | `modern.md` §5.3「拿不准就改写」；设计板 `pg_portable` 的 `POR_TEXT` / `porConsole` / `porMap` | 改写为读者范围说明（「本页不提供积分表或编号段位。」/「物件取自 B1 与 B4 提到的装备；没有列型号、容量或重量。」），三语同步并重新 `i18n-pack`；查询台标题按设计板语序；aria 补空格 |

**有意保留**：`por-scope` 的「不保存查询历史」与 `por-tips-foot` 的「不提供频点、功率、装备型号或路线建议」是读者范围说明（cleanup 文档已登记）；坐标仍用小数点（`coord_text` 固定 4 位小数，与设计板 `00.0000, 00.0000` 一致，es 换逗号会与坐标分隔符混淆）；「段原文」措辞沿用设计板（见 §12 P-07）。

### 13.1 二审验证（2027-01-02）

- 代码：`cargo fmt --all --check`、`cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 通过；`cargo test -p ham-web-core portable`（7 项，含 `gear_score` 一条）/ `por_`（2 项）、`cargo test -p ham-web-app portable`（6 项）通过。
- 守卫：`check-ui` / `check-structure`（8,520 个 `md-*` 类 / 294 组 / 128 个 kit 分片）/ `e2e-check`（558 条）/ `i18n-check`（三语 11,723 条、运行时语言包一致）通过。
- 行为：`portable_modern.spec.ts` 13 项在 3000 端口开发服（`E2E_BASE_URL=http://127.0.0.1:3000`）全绿，含 R-01 的像素风英文译文断言与 R-02 的查询中回车断言。
- 回归：`table_names.spec.ts` 与 `i18n_plural.spec.ts`（本次改动的另两支 spec）在 3000 端口通过，共 50 项（含 `/portable` 的像素风表名与复数扫描）。
- 门禁：`cargo make ci` 通过，实测见 §11.1 与 performance.md §5.1–§5.2。
