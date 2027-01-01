# S9 · 电子 QSL 页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 产品落地**。描述 `/eqsl` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_eqsl`（`docs/design/modern/s9/src/pages/pg_eqsl.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-eqsl-*` 段）；
> 2027-01-01 已落成现代风产品页（`crates/app/src/pages/eqsl/modern/`），像素风保留旧版五块结构（`pages/eqsl/pixel/`），
> 见 §10–§11；第一、二轮审核与修复见 §12–§13（`#review` / `#review-2`）。
> **产品旧版基线**：`crates/app/src/pages/eqsl/`（`eqsl_page` / `lotw_station_location` / `row`）是
> 「一张服务表 + 一张步骤表 + 一张 Station Location 表 + 两张要点卡」的五块结构，页尾由路由外壳追加「自测 3 题」与「相关主题」；
> 现代风落成后这套结构原样留在 `pages/eqsl/pixel/`。
> **功能基线**：`crates/app/src/pages/eqsl/` 与 `crates/core/src/eqsl.rs` 的**现行全部功能**——
> ① 4 家确认服务（`EQSL_SERVICES`：LoTW / eQSL / QRZ Logbook / Club Log，三列：服务 / 类型 / 说明）；
> ② 6 步 LoTW 签名上传流程（`LOTW_UPLOAD_STEPS`：证书 → Station Location → 导出 ADIF → TQSL 签名 → 上传 .tq8 → 回写）；
> ③ TQSL Station Location 对照表（`lotw_station_fields`：呼号、DXCC 实体、CQ 分区、ITU 分区、网格；字段齐全才可复制，未填全只给提示与 `/log` 入口）；
> ④ 5 条 LoTW 边界与常见坑（`LOTW_UPLOAD_NOTES`）；⑤ 3 条说明要点（`EQSL_NOTES`）；
> 页尾外壳追加的「自测 3 题」（`/eqsl → 操作`，A 类题库）与「相关主题」3 条（QSL 卡片设计 / 通联日志 / DX 奖状）。
> **不进入本页基线**：本站**不代签、不碰私钥、不上传**；不在本页导出 ADIF、标记已上传或同步 QSL（这些都在 `/log`）；
> 不引入 LoTW 实时确认状态、证书上传表单、QSL 卡片设计器、纸质卡片直邮流程或第二份数据源。
> **视觉基线**：`docs/design/modern/s9-console-design-spec.md §3`–`§7` 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（`docs/design/modern/s9-console-design-spec.md §1`）。本文的 `s9-eqsl-*` 类名与 S9 的 `--*` token **不进入产品代码**。
> **设计板位置**：`/eqsl` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`。签名仍是 `log`（产品 `PageSignature::Log` 的分支含 `/eqsl`，与 `operating` 族默认签名一致），无需 `PG_SIG_OVERRIDES`。
> `S9.pages` 仍为 **198** 张；本次落板时页面级 **186** / 骨架 **0**（含同期其它页提升，以运行中的
> `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 为准）；`pg_eqsl` 板号 **144 / 198**。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。设计板不模拟 `KnowledgePage` 的粘性页头与滚动浮现，也不模拟站点页脚。

---

## 0. 结论速览

把「五块普通卡上下平铺」改成一座**确认链路台（CONFIRMATION DESK）**：

1. **先给关系，再给条目**。旧页第一屏是「主要服务」表，读者不知道这页与 `/log` 的分工；新页在页头写清
   `SCOPE`：本页只讲渠道与 LoTW 闭环，导出 / 回写发生在 `/log`，签名与上传发生在本机 TQSL。
2. **四格读数先报规模**。旧页没有规模感；新页给 `4 服务 / 6 步 / 5 字段 / 8 条说明（5 + 3）`，四格全部是 core 集合的真实长度。
3. **服务表变成四行分诊台**。旧页是三列 `min-w-[640px]` 表格，窄屏需要横滑；新页四行「编号 + 服务 + 类型 + 原文说明 + 角色 chip」，每行独立成块，
   服务名与角色一眼可扫，原文逐字保留。
4. **六步流程变成 3×2 链路卡**。旧页是一列长步骤列表，桌面 323px、移动 725px，看不出接力关系；新页按 01–06 排成链路，
   每步带「归属」标签（ARRL / TQSL / 本站 / LoTW），把原文里出现的操作方显性化，但不新增环节。
5. **Station Location 从窄表变成填单条**。旧页只有字段齐全时才出现一张 `dt/dd` 表；新页给出「示意样本 5 行 + 一键复制 + 要与 `MY_*` 一致」，
   并把「未填全」单独画成空态样本：分区留空、不猜值、给 `/log` 入口。样本明确标注来自 core 单测夹具，不冒充本机读数。
6. **两张同权 Bullet 变成 A/B 账本**。旧页「边界与常见坑」与「说明要点」都是圆点列表；新页用 A（5 条边界）/ B（3 条要点）双栏账本，
   编号只表示阅读顺序，原文一字不动。
7. **页尾三格只标位置**。自测 / 相关 / 溯源缺席合成 `05 页尾位置`，仍由 `main_content.rs` 追加；本板不复制题干、不画假按钮。
8. **能力一条不多**。仍是一次静态阅读 + 本机台站派生 + 复制按钮；不新增筛选、排序、弹层、请求、URL 参数或写入。

一句话：**从「五块说明书卡片」变成「页头边界 → 四格读数 → 01 服务分诊 → 02 六拍链路 → 03 Station 填单 →
04 边界账本 → 05 页尾位置」——文字仍是那 4 + 6 + 5 + 5 + 3 段，流程被排成链，站址被排成可核对的填单。**

> **实测口径**（详见 §1.2、§8）：
> - 旧页面（3000 端口产品页，像素风默认皮肤）1440×1000：文档 **2,358px**；页头 **74px**；
>   「主要服务」**224px**；「LoTW 签名上传流程」**323px**；「TQSL Station Location」**99px**；
>   「边界与常见坑」**213px**；「说明要点」**157px**；「自测 3 题」**776px**；「相关主题」**113px**；横向溢出 **0**。
> - 旧页面 390×844：文档 **3,304px**；页头 **50px**；五卡 **224 / 725 / 139 / 401 / 205px**；
>   自测 **974px**；相关主题 **113px**；横向溢出 **0**。
> - 旧页面现代风 1440 / 390：文档 **3,227 / 3,894px**；外壳页头 **88 / 76px**；内层五卡
>   **296 / 727 / 111 / 455 / 204px** 与 **277 / 981 / 143 / 539 / 247px**；横向溢出 **0**。
> - 新设计板 `pg_eqsl` 1440：页面 **1,114×2,955px**；页头 **137px**；四格读数 **96px**；
>   01 服务 **418px**；02 链路 **514px**；03 Station **443px**；04 账本 **669px**；05 页尾 **189px**；横向溢出 **0**。
> - 1200 / 1024 / 900 / 720：页面 **874×3,358 / 698×3,932 / 586×4,124 / 642×4,167px**；横向溢出 **0**。
> - 640 / 480 / 390 / 360：页面 **562×4,945 / 430×5,702 / 340×7,071 / 310×7,541px**；横向溢出 **0**。
> - 手机预览 360 / 390 / 480：屏内页面 **312×6,819 / 342×6,547 / 432×5,746px**；预览容器内溢出 **0**。
> - 桌面正文段（页头 → 05 页尾）**2,466px**，相对旧像素风 **1,016px** 为 **+142.7%**，相对旧现代风 **1,793px** 为 **+37.5%**；
>   增长来自把 6 步长列表改为 3×2 链路卡、把 5 + 3 条说明改为双栏账本、把两张同权卡拆成可扫读的编号行。
> - 本次验证：`node --check` 通过（`pg_eqsl.js` / `constants.js` / `core.js`）；`S9.pages.length = 198`；
>   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；`/eqsl` 精确落板到 `pg_eqsl`（签名 `log`、级别 `page`，板号 144 / 198）；
>   板内实例数：**4 服务 / 6 步骤 / 5 字段 / 8 条说明 / 4 状态 / 4 契约行**；浏览器控制台 **0 error / 0 pageerror**；
>   九档宽度 + 360 / 390 / 480 手机预览均 **0 横向溢出**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「电子 QSL」、副标题「LoTW / eQSL / QRZ 确认」；`set_title("shell.eqsl")` | `shell.eqsl` / `log.lotw-confirmations-eqsl-qrz` |
| 主要服务 | `TableSection`：`服务 / 类型 / 说明` 三列，`class="min-w-[640px]"`，4 行 | `EQSL_SERVICES: [(&str,&str,&str); 4]` |
| LoTW 流程 | `StepsSection`：标题「LoTW 签名上传流程」，6 条 `(步骤, 说明)` | `LOTW_UPLOAD_STEPS: [(&str,&str); 6]` |
| Station Location | `LotwStationLocation`：`Memo::new` 调 `lotw_station_fields(active_station())`，按 5 字段渲染 `dl`；齐全才显示复制按钮 | `logbook::StationInfo` + `dxcc::lookup`；`get_untracked` 复制 |
| 未填全态 | `f.is_complete()` 为假时只显示一句提示 + `<a href="/log">本台信息</a>`，不渲染字段表 | 呼号 / 网格非空且前缀能查到 DXCC 才算齐全 |
| 复制 | `Button(Variant::Outline, Size::Sm)`：`copy_text` + `push_success` | 文案来自 `log.tqsl-copy`；顺序按 TQSL 对话框字段顺序 |
| LoTW 边界 | `BulletSection`：标题「LoTW 的边界与常见坑」，5 条 | `LOTW_UPLOAD_NOTES: [&str; 5]` |
| 说明要点 | `BulletSection`：标题「说明要点」，3 条 | `EQSL_NOTES: [&str; 3]` |
| 页尾自测 | 路由外壳 `TopicQuiz`：`/eqsl → 操作`，A 类题库抽 3 题；单选 / 多选、作答即判分、可换一组；无候选整块不出现 | `topic_quiz::TOPIC_TOPS` + 本地题库 |
| 页尾相关主题 | 路由外壳 `RelatedTopics`：3 条 chip：QSL 卡片设计 / 通联日志 / DX 奖状 | `related::RELATED['/eqsl']` |
| 多语言 | 页头 / 区块标题走 `t()`；服务、流程、要点走 `kt_tracked()`（知识库词典） | `data/i18n/{zh,en,es}` + `data/knowledge-i18n/{en,es}` |
| 站内搜索 | `triples` 收 4 条服务、`tips` 收 3 条说明要点 | `crates/core/src/search.rs` |
| 页面签名 | `PageSignature::Log`（`interaction.rs` 的 `Self::Log` 分支含 `/eqsl`） | 无 URL 参数 |
| 页尾溯源 | **没有**：页面组件不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

> **基线口径**：本页是「4 服务 + 6 步流程 + 5 项本机派生字段 + 5 + 3 条静态说明」。
> 它没有实时确认状态、没有证书 / 上传表单、没有 QSL 卡片编辑器、没有纸质卡片流程，也不在页内导出 / 回写日志。

### 1.2 旧页面的结构问题（实测）

测量环境：3000 端口热更新产品页 `/eqsl`，Chrome；桌面 1440×1000、移动 390×844（Playwright viewport），
默认像素风与现代风各测一轮；读数为 `getBoundingClientRect` / `documentElement.scrollHeight` 实测。

1. **五块卡同权平铺，没有先后**。服务表、流程、站址、两组要点都是「标题 + 卡」，读者不知道先看哪块；
   页头也没有 `SCOPE`，看不出「签名在 TQSL、导出与回写在 `/log`」这条最重要的分工。
2. **服务表在窄屏要横滑**。桌面三列表 `min-w-[640px]`，390px 视口仍要保持 640px 内容宽度；新版改为四行自换行卡片，无横向滚动。
3. **六步流程是一列长列表**。桌面 323px、移动 725px、现代风移动 981px；步骤之间的「谁来做」没有视觉提示，
   最容易断的中间环节（Station Location 填错、本地时间差）淹没在长说明里。
4. **Station Location 只在字段齐全时出现**。未填全时旧页只给一句「先补齐」；读者看不到「要填的 5 项是什么」，
   也看不到「CQ / ITU 是从实体推出来的，不是手填的」。
5. **两组说明都是圆点列表**。5 条边界里有「不代签」「已上传 ≠ 已确认」两条硬边界，但视觉上与 3 条泛泛说明同权。
6. **页头没有规模**。读者不知道有 4 家服务、6 步流程、5 个字段、8 条说明；只能滚动后逐卡数。
7. **页尾外壳块占比过大**。像素风桌面自测 **776px**、移动 **974px**，远超本页正文任意一卡；新板只标位置，不复制题目。

### 1.3 五条设计原则

1. **边界先行**：页头第一段就写清本页不代签、不上传、不导出；任何视觉修饰都不能暗示「点一下就能上传」。
2. **原文逐字照录**：4 + 6 + 5 + 3 段 core 文案全部保留；编号、分组、chip、链路标签只是呈现派生，不改语义。
3. **本机派生要可核对**：Station Location 五字段带「来源」列；示例值标 `示意样本 · 来自 core 单测夹具`，不冒充用户数据。
4. **状态不补数**：未填全就是空态，分区留空；不写 0、不写示例分区、不画假确认报告。
5. **能力守恒**：一次静态阅读 + 一次本机派生 + 一个复制按钮；不新增请求、弹层、筛选、排序或写盘。

### 1.4 刻意不做的事

- 不做 LoTW 实时确认查询、证书上传、TQSL 配置代填；本页只给「该填什么」。
- 不在本页画 ADIF 导出、标记已上传、同步 QSL 的按钮；这些按钮在 `/log`，本页只用文字指向它们。
- 不引入 QSL 卡片设计器、纸质卡片邮寄、OQRS 下单流程；相邻路由只在页尾相关主题里出现。
- 不复制自测题干与选项；页尾三格只写归属、条数与行为。
- 不画站点页脚、不画粘性页头；那是站点外壳行为，不属于本板。

---

## 2. 信息架构与版式

### 2.1 分区表

| 区 | 标题 | 内容 | 来源 | 呈现 |
| --- | --- | --- | --- | --- |
| HEAD | 电子 QSL | kicker + 标题 + CONFIRMATION DESK + SCOPE 边界 + 4 枚计数 chip | `shell.eqsl` + 设计派生 | 左右两栏 |
| READOUT | 四格读数 | 4 服务 / 6 步 / 5 字段 / 8 条说明 | core 集合长度 | 4 格 → 2 格 → 1 格 |
| 01 | 服务分诊 | 4 行服务：编号 + 名称 + 类型 + 原文说明 + 角色 chip | `EQSL_SERVICES` | 连续行，首行行动色洗底 |
| 02 | 六拍链路 | 6 张步骤卡：编号 + 归属 + 标题 + 原文说明 | `LOTW_UPLOAD_STEPS` | 桌面 3×2 / 平板 2×3 / 窄屏 1×6 |
| 03 | Station Location | 5 行填单 + 复制按钮 + `MY_*` 提示 + 未填全态 | `lotw_station_fields` | 与 04 组成 7:5 双栏 |
| 04 | 边界与说明 | A 5 条边界 + B 3 条要点 | `LOTW_UPLOAD_NOTES` / `EQSL_NOTES` | 双栏编号账本 |
| 05 | 页尾位置 | 自测 / 相关 / 溯源缺席 | 路由外壳 | 三格摘要，只标位置 |
| STATES | 状态矩阵 | 台站两态 + 复制两态 | 派生 | 4 格 |
| CONTRACT | 数据契约 | 来源 / 可得 / 空态 / 条目 + 两条说明 | `S9.routeDataContract` | 行式 |
| LAYOUT | 版式与改版 | 三档栅格示意 + 4 条改版对照 | 设计派生 | 三卡 + 对照行 |

### 2.2 桌面版式（≥ 1024px，版心 1200px，板内页面 1114px）

```
┌───────────────────────────────────────────────┬──────────────────┐
│ OPERATING / QSL CONFIRMATION                  │ 4 服务  6 步链路 │
│ 电子 QSL · CONFIRMATION DESK                  │ 5 字段  8 条说明 │
│ SCOPE：不代签 / 不上传 / 不在此处导出          │                  │
└───────────────────────────────────────────────┴──────────────────┘
┌──────────┬──────────┬──────────┬──────────┐
│ 4 服务   │ 6 步     │ 5 字段   │ 8 条说明 │
└──────────┴──────────┴──────────┴──────────┘
┌──────────────────────────────────────────────────────────────────┐
│ 01 服务分诊 / 4 行：01 LoTW … 02 eQSL … 03 QRZ … 04 Club Log …  │
└──────────────────────────────────────────────────────────────────┘
┌───────────────┬───────────────┬───────────────┐
│ 01 证书       │ 02 Station    │ 03 导出 ADIF  │
│ 04 TQSL 签名  │ 05 上传 .tq8  │ 06 回写       │
└───────────────┴───────────────┴───────────────┘
┌────────────────────────────────┬────────────────────────────────┐
│ 03 Station Location / 填单 5 行 │ 04 边界与说明 / A 5 + B 3      │
│ 复制按钮 · MY_* 一致            │ 编号账本 · 原文逐字            │
└────────────────────────────────┴────────────────────────────────┘
┌──────────────────┬──────────────────┬──────────────────┐
│ 05 自测位置      │ 05 相关位置      │ 05 溯源缺席      │
└──────────────────┴──────────────────┴──────────────────┘
```

### 2.3 窄屏版式（< 720px）

- 页头改单列，四枚 chip 左对齐换行；标题 26px（360px 预览 24px）。
- 读数 4 → 2 → 1 格；服务行编号列压到 26px；六拍链路 3×2 → 2×3 → 1×6。
- 03 / 04 双栏拆成上下堆叠：先填单，再读边界；账本两栏也拆成上下，避免窄屏双列挤压。
- 字段行 `96px / 1fr / 120px` → `78px / 1fr`，来源列落到第二行左对齐。
- 360 / 390 / 480 三档手机预览实测预览容器内横向溢出为 0。

### 2.4 页面签名与数据契约

- 产品签名 `PageSignature::Log`；`operating` 族默认签名也是 `log`，本页不写 `PG_SIG_OVERRIDES`。
- 数据契约由 `S9.routeDataContract('/eqsl', 'operating')` 精确覆盖（`OVR-/eqsl`），不再套用族级「本地存档」。
- 可得状态：**编译期静态数据 + 本机台站派生 · 本地可得**；台站未填全时只给空态与入口，本页无加载 / 错误态。
- 页尾自测 / 相关主题属于路由外壳，写进契约条目但不计入本页正文模块。

---

## 3. 视觉语言

### 3.1 色彩角色

| 角色 | token | 用途 |
| --- | --- | --- |
| 页面 / 卡面 | `--bg` / `--surface` / `--surface-2` | 页面底、面板、六拍卡与填单条 |
| 正文 / 次要 | `--fg` / `--muted` | 原文说明 / 标签、来源、归属 |
| 行动色 | `--accent` / `--accent-ink` / `--wash` | LoTW 首行洗底、步骤编号、账本计数、页尾强调 |
| 蓝 / 绿 / 红 / 金 | `--blue` / `--green` / `--red` / `--gold` | 复制 IDLE / 台站齐全 / 未填全 / 说明计数 chip |
| 边界 | `--line` / `--line-strong` | 行分隔、卡片描边、空态虚线 |

一屏只有一个实心行动色：LoTW 首行用 `--wash` 洗底，其余角色 chip 都是透明底 + token 文字色，不叠实心块。

### 3.2 字体与数字

- 标题走 `--font-display`，32px（360px 24px）；正文 13px / 12px，行高 1.6–1.65。
- 呼号、网格、DXCC 编号、CQ / ITU 分区、步骤编号、计数 chip 一律 `--font-mono` + `tabular-nums`。
- 英文标 `CONFIRMATION DESK`、kicker `OPERATING / QSL CONFIRMATION` 用 `--font-mono` 小字 + `letter-spacing`。
- core 原文里的 `.tq6` / `.tq8` / `MY_*` / `Sign and upload` 按原样保留，不翻译、不改写法。

### 3.3 几何、间距与控件

- 圆角 `--r1`–`--r3`：卡片 `--r3`，填单条与账本内部不另起圆角；描边 `--line`。
- 版心只有 `--page-max` 一个来源；页内不写 `max-w-*`、不自造居中容器。
- 控件高 `--ctl-h` / `--ctl-h-sm`；复制按钮沿用 `F.copyButton`，不另写按钮样式。
- 面板间距 18px，面板内 10–14px；六拍卡缺口 10px；所有数值走 token 或 S9 既有间距阶梯。

### 3.4 模块解剖

- **服务行**：`编号(34px) | 名称 + 类型 + chip | 原文说明`。首行 `data-tone="accent"` 用行动色洗底，表示「奖状主通道」，不表示推荐排序。
- **步骤卡**：顶部 `01 / 06` 与归属标签，中部标题 + 原文说明，底部固定 `01 / 06` 与短行动条；短条只编码阅读进度，不编码完成度。
- **填单条**：`字段(96px) | 值 | 来源(120px)`；值用等宽，来源用 `--muted`。顶部「示意样本」说明与复制按钮同排。
- **账本行**：`序号(22px) | 原文`；A / B 两栏各自带标题与计数，序号只表示原文顺序。

### 3.5 动效与状态

- 设计板不新增循环动画；复制按钮的 `idle → done → idle` 使用 `F.copyButton` 与全局 Toast，时长读 `S9.motion.toastDwell`。
- 状态词只用词表内的小写 slug：`complete` / `empty` / `idle` / `done`；面板显示文案「COPY · IDLE」「COPY · DONE」为展示文字。
- 未填全态是静态样本，不用骨架屏；本页没有加载 / 失败态，不画假 spinner。

### 3.6 图标与状态

- 语义图标走 `F.iconSvg`：`info` 用于 `MY_*` 提示，`copy` / `check` 用于复制两态；装饰条 `aria-hidden="true"`。
- 复制按钮带 `aria-label="复制 TQSL Station Location 五项"`；页尾入口按钮带 `data-act="go" data-board="log"`。
- 四格状态样本用 `--green` / `--red` / `--blue` / `--accent` 左边框区分，不靠颜色单独传达含义（同时有文字标签）。

---

## 4. 功能模块逐项呈现

### 4.0 功能覆盖矩阵（旧 → 新）

| 旧模块 | 新模块 | 处理方式 |
| --- | --- | --- |
| 页头标题 + 副标题 | HEAD | 保留标题，补 kicker / 英文标 / SCOPE / 四枚计数 chip |
| 主要服务表 | 01 服务分诊 | 三列表 → 四行卡；4 行原文逐字保留 |
| LoTW 签名上传流程 | 02 六拍链路 | 一列列表 → 3×2 链路卡；6 段原文逐字保留，补归属标签 |
| TQSL Station Location | 03 填单条 + 状态矩阵 | 5 字段 → 5 行填单；补来源列与未填全态样本；复制按钮沿用 |
| LoTW 的边界与常见坑 | 04 账本 A | 5 条圆点 → 5 条编号行，原文逐字保留 |
| 说明要点 | 04 账本 B | 3 条圆点 → 3 条编号行，原文逐字保留 |
| 自测 3 题 | 05 页尾格 1 | 只标位置与题库口径，不复制题干 |
| 相关主题 3 条 | 05 页尾格 2 | 只列三条路由与标题 |
| 溯源缺席 | 05 页尾格 3 | 明写「不画依据行」，不伪造来源 |

### 4.1 页头（HEAD）与四格读数

- 页头左：kicker `OPERATING / QSL CONFIRMATION` → 标题「电子 QSL」→ 英文标 `CONFIRMATION DESK` → 一句话定位 → SCOPE 边界。
- 页头右：四枚 chip `4 服务 / 6 步链路 / 5 字段 / 8 条说明`，全部来自 core 集合长度。
- 四格读数：`04 家 · LoTW / eQSL / QRZ / Club Log`、`06 步 · 证书 → 回写`、`05 项 · 与 MY_* 一致`、`08 条 · 5 + 3`。
- 读数只报结构，不报用户进度；没有「已确认 N 条」这类本机派生数字，因为产品页根本没有这个读数。

### 4.2 01 服务分诊（4 行）

| 编号 | 服务 | 类型 | 说明（逐字） | 角色 chip |
| --- | --- | --- | --- | --- |
| 01 | LoTW | ARRL 维护，数字签名日志 | DXCC 等奖状的主要确认方式，需 TQSL 证书签名上传。 | 奖状主通道 |
| 02 | eQSL | 电子 QSL 卡片 | 电子卡片交换，与纸质 QSL 类似。 | 卡片交换 |
| 03 | QRZ Logbook | QRZ.com 日志 | 在线日志与 QSL 管理，社区广泛使用。 | 在线日志 |
| 04 | Club Log | 日志分析平台 | 传播分析、稀有台需求匹配与 OQRS 卡片请求。 | 分析与 OQRS |

> 角色 chip 是从「说明」里摘出的身份词，不新增服务、不改说明；「奖状主通道」行用行动色洗底，只表示本页后续链路讲的是 LoTW。

### 4.3 02 六拍链路（6 步）

| 编号 | 归属标签 | 步骤 | 说明（逐字） |
| --- | --- | --- | --- |
| 01 | ARRL · TQSL | 申请呼号证书 | 在 ARRL 的 LoTW 网站用呼号登录、申请 Callsign Certificate，收到 .tq6 邮件后导入 TQSL。证书有有效期，换呼号或到期都要重新申请。 |
| 02 | TQSL | 在 TQSL 里建立 Station Location | 填写呼号、DXCC 实体、CQ / ITU 分区与网格。这里填错不会报错，但会让 QSO 在 LoTW 判为「不匹配」—— 报给 LoTW 的分区以它为准。 |
| 03 | 本站 · 导出 | 从本站导出 ADIF | 通联日志页点「导出 ADIF」，得到整库的 .adi 文件。LoTW 按「呼号 + 日期 + 时间 + 波段 + 模式」匹配，所以本地时间差几分钟也会对不上，导出前值得核对一遍。 |
| 04 | TQSL · 本机 | 用 TQSL 签名 | 在 TQSL 里选 Sign and upload（或 Sign a log file）→ 选中刚导出的 .adi 与对应的 Station Location，生成签名后的 .tq8 文件。签名在你自己电脑上完成，私钥不出本机。 |
| 05 | TQSL · LoTW | 上传 .tq8 | TQSL 可以直接上传；也可以到 LoTW 网站的 Upload File 手动传 .tq8。上传成功后 LoTW 端记录的是「已上传」，真正的确认要等双方日志都在 LoTW 上。 |
| 06 | 本站 · 回写 | 把状态回写进日志 | 上传成功后回到本站，点「标记已上传 LoTW」把这一批标成已上传。等 LoTW 处理完（通常几分钟到一天），在 LoTW 网站下载确认报告（ADIF），回到通联日志页点「同步 QSL」：先看差异、逐条裁决，再应用。 |

> 归属标签只是把原文里已经出现的操作方（ARRL / TQSL / 本站 / LoTW）显性化，不是新流程。
> 链路底部两条 chip 复述边界：「本机签名 · 私钥不出本机」「已上传 ≠ 已确认」。

### 4.4 03 Station Location 填单条（5 字段）

| 字段 | 示意样本 | 来源 |
| --- | --- | --- |
| 本台呼号 | BG4XXX | 本台信息 |
| DXCC 实体 | 中国 · 318 | 按呼号前缀推断 |
| CQ 分区 | 24 | 按实体推断 |
| ITU 分区 | 44 | 按实体推断 |
| 网格 | OM89EW | 本台信息 |

- 样本取自 `crates/core/src/eqsl.rs` 的单测夹具（`bg4xxx` / `om89ew`），页头明确写「示意样本 · 来自 core 单测夹具，非本机读数」。
- 复制按钮文案「复制这几项」，顺序按 TQSL 对话框：呼号 → DXCC 实体（名称 + 编号）→ CQ 分区 → ITU 分区 → 网格；与产品页 `copy` 闭包一致。
- `MY_*` 提示：要与导出 ADIF 里的 `MY_*` 一致；TQSL 不会交叉校验，填错到 LoTW 端才判「不匹配」。
- **未填全态样本**：呼号 / 网格缺失或前缀查不出实体时，只显示提示 + 「本台信息 →」入口（跳 `/log`），
  DXCC / CQ / ITU 留空；不写 0、不写示例分区、不预置确认报告。

### 4.5 04 边界与说明（5 + 3 条）

**A · LoTW 的边界与常见坑（逐字）**

1. 本站不做代签：证书与私钥只存在你自己的电脑上，签名与上传都由 TQSL 完成。本站只负责导出待签名的 ADIF，以及把你手动回写的状态（已上传 / 已确认）合并进日志。
2. 「已上传」与「已确认」是两件事：上传只表示 LoTW 收到了你的日志，确认要等对方也上传、且两边关键字段一致。
3. 对不上的 QSO 会出现在「同步 QSL」的「本地缺失」里：多半是时间差了几分钟、波段或模式的写法不同，或者本地那条呼号抄错了。
4. 证书有有效期，到期后上传会被拒；换呼号（例如从 B 类升到 C 类）要为新呼号单独申请证书并新建 Station Location。
5. QSL 卡片与 LoTW 是两条独立的确认渠道：同一批通联可以既寄纸卡又走 LoTW，日志里的两位标志位互不影响。

**B · 说明要点（逐字）**

6. 电子确认通常比纸质 QSL 更快捷，是现代奖状申请的主流方式。
7. LoTW 需要 TQSL 证书并签名上传，可复用通联日志导出的 ADIF 文件。
8. 纸质 QSL 仍有纪念意义，可通过 OQRS 或直邮 + 回邮券交换。

> 序号 06–08 是连续的阅读序号，不是 core 原文自带的编号；原文没有编号，语义不变。

### 4.6 05 页尾位置（三格）

| 格 | 内容 | 边界 |
| --- | --- | --- |
| 自测 3 题 | `/eqsl → 操作`，A 类题库抽 3 题；单选 / 多选、作答即判分、可换一组 | 本板不复制题干与选项；无候选时整块不出现 |
| 相关主题 3 条 | QSL 卡片设计 `/qsl-card`、通联日志 `/log`、DX 奖状 `/awards` | 来自 `related::RELATED['/eqsl']`；不新增第四条 |
| 溯源缺席 | 显示 `— · 不画依据行` | 页面组件没有 `ProvenanceNote`，不补「依据 / 核对日期」 |

### 4.7 状态矩阵

| 状态 | 显示 | 行为 |
| --- | --- | --- |
| 台站齐全 | `05 项算准` | 五个字段照 TQSL 顺序给出；样本为单测夹具 |
| 台站未填全 | `空态 · 不猜分区` | 只给提示 + `/log` 入口；DXCC / CQ / ITU 留空 |
| 复制前 | `COPY · IDLE` | Outline 按钮，文案「复制这几项」 |
| 复制后 | `COPY · DONE` | 对勾图标 + Toast，短暂停留后回 IDLE；不写盘 |

### 4.8 数据契约（逐项回答「来自哪里」）

| 条目 | 来源 | 可得 / 空态 |
| --- | --- | --- |
| 4 家服务 | `ham_web_core::eqsl::EQSL_SERVICES` | 编译期静态，恒非空 |
| 6 步流程 | `ham_web_core::eqsl::LOTW_UPLOAD_STEPS` | 编译期静态，恒非空 |
| 5 项字段 | `lotw_station_fields(active_station())` + `dxcc::lookup` | 本机派生；未填全时 DXCC / CQ / ITU 为空 |
| 5 条边界 | `ham_web_core::eqsl::LOTW_UPLOAD_NOTES` | 编译期静态，恒非空 |
| 3 条要点 | `ham_web_core::eqsl::EQSL_NOTES` | 编译期静态，恒非空 |
| 自测 / 相关 | `topic_quiz::TOPIC_TOPS` / `related::RELATED` | 路由外壳；题库无候选时自测不出现 |
| 样本值 | `crates/core/src/eqsl.rs` 单测夹具 | 明确标注「示意样本 · 非本机读数」 |

---

## 5. 与旧页面的差异点

| 维度 | 旧页面 | 新设计 | 收益 |
| --- | --- | --- | --- |
| 首屏信息 | 标题 + 副标题 + 服务表 | 边界 SCOPE + 四格读数 + 服务分诊 | 先知道「这是哪一环」，再读条目 |
| 服务 | 三列宽表，窄屏横滑 | 四行自换行卡片 + 角色 chip | 390 / 360 零横向滚动 |
| 流程 | 一列长列表 | 3×2 链路卡 + 归属标签 | 能看出「本机签名、本站回写」的接力 |
| Station Location | 齐全才显示 5 行表 | 填单条 + 来源列 + 未填全态 + 复制 | 能看懂「哪些是算出来的」，空态不猜值 |
| 说明 | 两张同权圆点卡 | A 5 / B 3 编号账本 | 硬边界与普通要点分层 |
| 页尾 | 自测 776px / 相关 113px 实际占位 | 三格摘要只标位置 | 正文结构成为主角，题目仍由外壳提供 |
| 交互 | 只有复制按钮 | 复制按钮 + 静态状态样本；无新增交互 | 能力守恒，不误导成上传控件 |
| 数据 | 族级「本地存档」笼统契约 | `OVR-/eqsl` 精确契约，静态 + 本机派生 | 契约与本页实际形态一致 |

### 5.1 明确保留不动的行为

- 六步流程的先后与措辞、Station Location 五字段与顺序、5 + 3 条说明全部逐字保留。
- 复制按钮仍叫「复制这几项」，顺序仍是 TQSL 对话框顺序；未填全仍指向 `/log` 的本台信息。
- 页尾自测与相关主题仍由路由外壳追加，条文与条数不变；站点页脚仍由外壳承担。

---

## 6. 响应式与无障碍

### 6.1 断点行为

| 宽度 | 读数 | 六拍 | 03 / 04 | 页尾 |
| --- | --- | --- | --- | --- |
| ≥ 1024 | 4 格 | 3×2 | 7:5 双栏 | 3 格 |
| 900–1023 | 2 格 | 2×3 | 上下堆叠 | 3 格 |
| 720–899 | 2 格 | 2×3 | 上下堆叠 | 2 格 |
| < 720 | 1 格 | 1×6 | 上下堆叠 + 账本单列 | 1 格 |

九档宽度实测横向溢出均为 0；手机预览 360 / 390 / 480 的预览容器内溢出也为 0。

### 6.2 键盘与 ARIA

- 复制按钮是原生 `button`，带 `aria-label`；点击后 `data-state` 由 `idle` 切 `done`，Toast 由 `role="status"` 播报。
- 「本台信息 →」是 `data-act="go"` 的按钮，跳到板内 `log` 板；设计板用按钮模拟路由，不改产品页的 `<a href="/log">`。
- chip / tag / lane 都是说明性文本，不伪装成可点击控件；没有 `tabindex="0"` 的假按钮。
- 状态样本同时有颜色与文字标签，不依赖颜色单独传达含义。

### 6.3 对比度、字号与触控

- 正文 12–13px、`--fg` / `--muted` 取 S9 token；状态色只走 token，不写字面色值。
- 控件高沿用 `--ctl-h` / `--ctl-h-sm`；360px 预览不增高控件，触控目标由控件自身满足下限。
- 样本呼号 / 网格 / 编号等宽对齐，避免 `tabular-nums` 缺失导致的跳动。

---

## 7. 落地映射（若后续实现）

### 7.1 S9 侧组件与类

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_eqsl.js` | 骨架板原位替换为页面级板；4 / 6 / 5 / 5 + 3 段 core 原文逐字落位 |
| `docs/design/modern/s9/style/page-specific.css` | 新增 `.s9-eqsl-*` 段（含响应式与 `#board[data-view='mobile']` 覆盖） |
| `docs/design/modern/s9/src/core.js` | `S9.ROUTE_DATA_OVERRIDES` 加 `OVR-/eqsl` 精确契约 |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_eqsl`；`sig` 仍为 `log` |

### 7.2 产品侧映射（后续决策，本次不做）

- 服务行 → 可考虑用现有 `TableSection` 的响应式替代；六拍链路 → 现有 `StepsSection` 的栅格变体。
- Station 填单条 → `row()` 的 `dt/dd` 语义可保留，补「来源」与空态分支；复制仍走 `copy_text`。
- 账本 → `BulletSection` 保持原文，只调整分组与编号呈现；页尾三格仍由 `main_content.rs` 追加。
- 产品侧若落地，须按 `docs/ui/modern.md` / `docs/ui/pixel.md` 的 token 重写，不能直接复制 S9 类名与色值。

### 7.3 不落地判定

- 「示意样本」值只属于设计板说明，产品页仍从 `active_station()` 现算，不预置 BG4XXX / OM89EW。
- 归属 chip、角色 chip、链路短条、三档栅格示意都是呈现派生，不新增字段、不写本地存储、不进搜索索引。
- 状态矩阵是设计说明面板，不对应产品页的独立组件。

---

## 8. 验收清单

### 8.1 功能覆盖

- [x] 4 家服务全部在板内，服务名 / 类型 / 说明与 `EQSL_SERVICES` 逐字一致。
- [x] 6 步流程全部在板内，步骤名与说明与 `LOTW_UPLOAD_STEPS` 逐字一致，顺序 01–06 不变。
- [x] 5 项 Station Location 字段、来源、示意样本与复制顺序与产品页一致。
- [x] 5 条 LoTW 边界 + 3 条说明要点逐字落位，序号 01–08 只表示阅读顺序。
- [x] 页尾三格只标位置：自测 3 题、相关 3 条、溯源缺席；没有复制题干或伪造来源。
- [x] 未填全态给出空态与 `/log` 入口，DXCC / CQ / ITU 留空，不猜值。

### 8.2 视觉与状态

- [x] `/eqsl` 精确落板 `pg_eqsl`；签名 `log`、级别 `page`、板号 **144 / 198**。
- [x] `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`（落板时口径）。
- [x] 板内实例数：4 服务 / 6 步骤 / 5 字段 / 8 说明 / 4 状态 / 4 契约行。
- [x] 状态矩阵四种状态文案与 token 边框一致；复制按钮 `idle → done → idle` 走全局 Toast。
- [x] 控制台 0 error / 0 pageerror。

### 8.3 版式与无障碍

- [x] 1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 九档宽度横向溢出为 0。
- [x] 手机预览 360 / 390 / 480 预览容器内溢出为 0；字段来源列换行不截断。
- [x] 复制按钮有 `aria-label`；装饰条 `aria-hidden="true"`；状态同时有颜色与文字。
- [x] 无新增 `data-act`；没有假按钮、没有新增焦点陷阱。

### 8.4 数据与边界

- [x] `OVR-/eqsl` 契约可得状态为「编译期静态数据 + 本机台站派生 · 本地可得」。
- [x] 样本值明确标注「非本机读数」；产品页仍现算 `lotw_station_fields`。
- [x] 没有新增请求、写盘、URL 参数、筛选、排序、弹层或第二个数据源。
- [x] `node --check` 通过；设计板阶段 `crates/app/src/pages/eqsl/` 与 `crates/core/src/eqsl.rs` 未改（产品落成见 §10）。

### 8.5 自检命令

```bash
cd "$(git rev-parse --show-toplevel)"
node --check docs/design/modern/s9/src/pages/pg_eqsl.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
```

---

## 9. 设计板位置与查看方式

### 9.1 本轮改动文件

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9-eqsl-page-redesign.md` | 新增本方案 |
| `docs/design/modern/s9/src/pages/pg_eqsl.js` | 骨架板 → 页面级板 |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-eqsl-*` 样式与响应式规则 |
| `docs/design/modern/s9/src/core.js` | 新增 `/eqsl` 精确数据契约 |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_eqsl` |
| `docs/design/modern/s9-console-page-coverage.md` | `/eqsl` 行改为页面级板，计数 186 / 0 |
| `docs/design/modern/s9-console-data-todo.md` | P1 行与执行记录同步 |
| `docs/README.md` | 设计文档索引加本方案 |

### 9.2 查看方式

打开 `docs/design/modern/s9-console-design.html`，在左侧目录选「电子 QSL」，或直接用 hash：

```text
docs/design/modern/s9-console-design.html#/pg_eqsl
```

设计板是独立静态原型：暗 / 亮主题、`M` 手机预览、360 / 390 / 480 三档宽度均可查看；不需要产品后端。

### 9.3 与现有规范的关系

- 本板只受 S9 设计板规范约束，不约束 `crates/app/`；两套取值不互相套用。
- 页面签名与数据契约对齐 `crates/core/src/registry.rs`、`interaction.rs`、`topic_quiz.rs`、`related.rs`，不凭空造数据。
- 产品页若要落地，按 `docs/ui/modern.md`（现代风）或 `docs/ui/pixel.md`（像素风）另起实现，并走对应的 i18n / e2e 门禁。

<a id="landing"></a>
## 10. 产品落地记录（2027-01-01）

现代风 `/eqsl` 已按本方案落成 S9「确认链路台」（CONFIRMATION DESK）：页头（眉标 `OPERATING / QSL CONFIRMATION` / 30px 标题「电子 QSL」/ 副标题 `CONFIRMATION DESK · …` / 范围说明 SCOPE + 四枚派生计数标签 `4 服务` · `6 步链路` · `5 字段` · `8 条说明`）→ 四格读数（`04 确认服务` / `06 LoTW 上传` / `05 Station Location` / `08 边界与说明`）→ 01 服务分诊（4 行：编号 / 服务名 + 类型 + 角色标签 / 原文说明，LoTW 首行洗底）→ 02 六拍链路（3×2 步骤卡：步骤号 + 归属标签 + 标题 + 原文 + `01 / 06` 与短行动条；两条边界标签）→ 03 Station Location 填单（7fr 栏：5 行填单 + 来源列 + 复制按钮 + `MY_*` 提示；未填全只给虚线空态与 `/log` 链接）→ 04 边界与说明账本（5fr 栏：A 5 条 + B 3 条，编号 01–08）。像素风保留旧版五块结构（`pages/eqsl/pixel/{mod,page,lotw_station_location,row}.rs`）。页面没有搜索 / 筛选 / 排序 / 请求；唯一交互是复制五项；页尾「自测 3 题」与「相关主题 3 条」仍由路由外壳追加、不画进页面；设计板专用的状态矩阵 / 数据契约 / 版式与改版 / 05 页尾位置面板、页头签名徽标与设计期脚注不进产品页；4 服务 + 6 步 + 5 条边界 + 3 条要点共 18 段原文逐字上页。

- **页面拆分**：`crates/app/src/pages/eqsl.rs` 拆成 `pages/eqsl/mod.rs` + `pixel/`（4 个文件，旧版原样保留）+ `modern/` 15 个文件（`mod.rs` / `page.rs` / `head.rs` / `readout.rs` / `services_panel.rs` / `service_row.rs` / `steps_panel.rs` / `step_card.rs` / `station_panel.rs` / `field_row.rs` / `ledger_panel.rs` / `ledger_col.rs` / `ledger_item.rs` / `labels.rs` / `tests.rs`）。现代风自带页头（不经 `KnowledgePage`），知识库词典在现代分支挂一次 `data::use_knowledge_i18n`；像素风走 `KnowledgePage`，由其代挂。
- **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 副标题 / 范围说明（86ch / 1.6）；计数走 `InstrumentCounts::None`，四枚派生标签（`ui::Badge`：`Accent` / `Blue` / `Green` / `Warn`(金)）由 `side` 插槽落在 `md-eqsl-head-side`（`>=1024` 右对齐、`max-width: 260px`；`<1024` 落到范围说明之后第 5 行铺满整宽、左对齐）。计数用 `tp` 走三语复数：`4 服务` / `6 步链路` / `5 字段`（复用 `knowledge.op-run-count-log`）/ `8 条说明`，全部由 core 集合长度派生。
- **四格读数**：沿用设计板 `F.readout` 形态（`md-eqsl-readout` 四列网格 gap 8px；每格标签 / 17px 数值 / 小注同一行 `space-between`、2px 行动色左轨 + `--md-surface-2` 底），数值 04 / 06 / 05 / 08 与两个加数（`5 + 3`）由 core 计数派生；服务小注由 `EQSL_SERVICES` 名字连接；4 → 2（`<1024`）→ 1（`<480`）格。
- **01 服务分诊**：`ModernPanel` 的 `flush` 正文（全宽行与分隔线贴面板内沿；首行 `data-tone="accent"` 行动色 wash 铺满整行；行内距 12 / 14px，`<480` 26px 编号列 + 8px 内距）；角色标签由 `EQSL_SERVICE_META.tag` 映射 `knowledge.eqsl-tag-*`（LoTW 行动橙、其余蓝）；脚注只留读者提示（不排名、不比较确认速度）。
- **02 六拍链路**：`ModernPanel` 默认正文；6 张步骤卡由 `LOTW_STEP_META` 派生编号与归属标签（`本站` 等经 `knowledge.eqsl-lane-*`），标题用 `h3`（面板 `h2` 之下，层级不跳）；卡片 3×2（`<900` 2 列、`<720` 单列）；底部 `no / 06` 与 24×3 短条 `aria-hidden`；两条边界标签走 `ui::Badge`（绿「本机签名 · 私钥不出本机」/ 橙「已上传 ≠ 已确认」），三语长句可折行；脚注保留「归属标签不是另外的流程」阅读提示。
- **03 Station Location**：`ModernPanel` 默认正文；`Memo` 调 `lotw_station_fields(active_station())`（与像素版共用同一份派生，不预置示例值）；齐全时按 `LOTW_FIELD_META`（呼号 → DXCC → CQ → ITU → 网格）渲染 5 行（字段名走 `log.station-callsign` / `log.dxcc-entities` / `contest.cq-zone` / `log.tqsl-itu-zone` / `log.grid`，来源走 `log.station-info` / `log.tqsl-from-prefix` / `knowledge.eqsl-from-entity`），DXCC 实体名经 `kt_tracked` 随语言翻译；复制按钮用 `ui::Button` Outline Compact（剪贴板 → 对勾图标 + `data-state` 完成态 1.8s = 设计板 `S9.motion.toastDwell` 后回 idle，连续点击先清旧计时器再重计时；成功走全局 Toast，剪贴板写入失败给 `learning.copy-failed` 错误 Toast 且不切完成态）；复制文案由 `eqsl::station_copy_text` 统一构造（现代风标签「网格」对齐设计，像素风沿用「本台网格」，实体名经 `kt_tracked`），两套皮肤只差网格标签词条；`MY_*` 提示只留一个占位符，用 `tf_parts` 把 `MY_*` 排成行动色等宽粗体。未填全时只渲染虚线空态（一句提示 + `ui::ButtonLink` Outline Compact `/log`「本台信息」），不显示字段、不猜分区。
- **04 边界与说明**：`ModernPanel` 默认正文；A / B 双栏（`<720` 单列）；栏计数 `05` / `03` 由两段原文长度派生；条目编号连续 01–08（B 栏从 `LOTW_UPLOAD_NOTES.len() + 1` 起），原文经 `kt_tracked` 走知识库词典；脚注保留「编号只表示阅读顺序」提示。
- **占位实测**：`Deferred` 占位 02 `31rem`（496px）/ 03 `7rem`（112px）/ 04 `26.5rem`（424px），低于三语 × 11 档实测下限（02 最低 505px、03 空态最低 119px、04 最低 430px；03 按台站未填全的空态取占位，台站齐全时更高）；记录见 [performance.md](../../engineering/performance.md) §2；`eqsl_modern.spec.ts` 用 `MutationObserver` 守卫三语首帧挂页头 + 读数 + 01 与 02–04 分批挂载，并按每语种 10 档宽度复测挂载后高度不低于占位。
- **复用与新增**：复用 `ModernInstrumentHead` / `ModernPanel` / `ModernPanelFoot` / `ui::Badge` / `ui::Button` / `ui::ButtonLink` / `ModernIcon` / `Deferred` / `kt_tracked` / `TextValue` / `tf_parts` 与既有词条（`knowledge.op-run-count-log` / `knowledge.fl-readout-aria` / `log.station-callsign` / `log.dxcc-entities` / `contest.cq-zone` / `log.tqsl-itu-zone` / `log.grid` / `log.station-info` / `log.tqsl-from-prefix` / `log.tqsl-copy` / `learning.copied-to-clipboard` / `learning.copy-failed` / `shell.eqsl`）；未新增跨页通用组件；新增 `md-eqsl-*` 类 48 个（`kit/122-eqsl.css` + `09-page-head.css` / `12-instrument.css` 的 `.md-eqsl-page` 登记；不写 `interaction.css` 排除名单）与 43 条三语 `knowledge.eqsl-*` 词条；core 新增 `EqslServiceMeta` / `LotwStepMeta` / `LotwFieldMeta` 三张呈现元数据表与 `eqsl_service_count` / `lotw_step_count` / `lotw_field_count` / `lotw_note_count` / `eqsl_note_count` / `eqsl_note_total` 六个计数派生与 4 项单测（元数据长度 / 标签摘词 / 字段顺序 / 计数）。
- **设计与产品同步**：产品按设计板落地后，第二轮审核发现三处只改了产品侧（复制按钮 aria-label、`<1024` 页头纵排、长标签折行 / `<480` 服务行收缩），已同批同步回设计板 `pg_eqsl.js`、`copyButton.js` 与 `page-specific.css`，并重建 `docs/design/pixel/press/s9-{embed-base,pages/eqsl}.css`；设计板说明文字按 `s9-product-copy-cleanup.md` §1 不搬进产品。

### 10.1 落地验证（2027-01-01）

- `cargo fmt --all`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo test -p ham-web-core eqsl`（eqsl 模块 4 项新增 + 原 3 项）与 `cargo test -p ham-web-app eqsl`（8 项，含第二轮新增 `station_copy_text_keeps_the_tqsl_field_order`）通过。
- `cargo make i18n-pack` 生成 en / es 运行时语言包（各 11,319 条）；`cargo make i18n-check` 通过（三语 key 集合一致、中文释义唯一、无死条目、复数变体匹配）；`knowledge-i18n-check` 通过（无 key 漂移 / 无跨模块取值冲突）。
- 静态守卫：`cargo make fmt-check`、`check-ui`、`check-structure`（含类名索引 8,017 个 `md-*` 类、122 个 kit 分片）与 `e2e-check`（538 条 journey）通过。
- 行为验证：`eqsl_modern.spec.ts` 16 项在 3000 端口开发服（`E2E_BASE_URL=http://127.0.0.1:3000`）全绿（第二轮新增剪贴板失败用例与复制文本断言）：结构文案（zh，1440，4 服务 × 3 + 6 步 × 2 = 18 段原文、无按钮无输入无 `s9-` 类名、log 签名不为面板标题补编号）、台站齐全（5 行 + 来源列 + 复制按钮完成态与 Toast + 剪贴板文本五行顺序 + 剪贴板失败不切完成态 + 1440 / 390 字段列版式）、各档版式（11 档宽度：读数 4 / 2 / 1 列、服务行 34 / 26px 编号列、六拍 3 / 2 / 1 列、03 / 04 7:5 与单列、账本 2 / 1 栏、页头右栏 2 / 1 列、面板正文内距 0 / 14px、汉字最小 12px）、原地切换语言（390，zh → en → es → zh）、首帧分批挂载与占位（三语 × 10 档）、三语译文与各档版式（零溢出与无裁切）、台站齐全三语 × 4 档、深浅色 + 西语 5 组 axe（0 违规）、像素风旧版冒烟；`qsl_lotw.spec.ts` 旧版像素风用例保持通过。

## 11. 落地自查与取舍（2027-01-01）

### 11.1 已知差异（相对设计板）

- 产品页头用共享仪器页页头：标题 32 → 共享 30px（`<720` 26px、`<480` 24px，设计板 `<480` 26px、360 预览 24px 归一共享手机档）；右栏四枚标签在 `<1024` 落到范围说明之后铺满整宽，符合「`<1024` 页头右栏落到页头下方铺满整宽」规则（设计板 `.s9-eqsl-head` 已同步为 `<1024` 纵排）；`<1024` 动作区占页头第 5 行（`grid-row: 5`）。
- 小字与间距走共享 token：`md-label` 12px（设计板 10px，汉字 12px 起）、步骤归属标签用 `--md-text-3xs`（英文 10px / 中文 12px）、字段来源列 12px（设计板 11px）、读数小注 12px（设计板 10px，字距收一档 `.04em`）；页面块间距与 03 / 04 栏距取共享 `--md-space-3-5`（14px，设计板 18px）。
- 字体与字号：步骤卡标题走 `--md-font-display` / 600（设计板 `h3` 继承正文 S9 Sans 与浏览器默认粗体）；副标题走共享 `.md-lede`（13px、次要色、70ch），设计 `.s9-eqsl-sub` 为 14px `--fg`；沿共享仪器页口径。
- 设计板 03 Station 同时摆出示意样本与未填全样本（评审用）；产品按真实状态二选一：台站齐全时显示本机算出的 5 项 + 复制按钮，未填全只显示虚线空态 + `/log` 入口；设计板的「示意样本 · 来自 core 单测夹具，非本机读数」与「未填全态」状态标签不进产品。
- 复制按钮不带不含可见文字的自定义 `aria-label`（原「复制 TQSL Station Location 五项」违反 WCAG 2.5.3）：无障碍名取可见文字「复制这几项」，设计板 `F.copyButton` 默认 aria-label 已同步改为可见文字并去掉本页 `ariaLabel` 传参；完成态用 `data-state="done"` 在 1.8s（= 设计板 `S9.motion.toastDwell`）后回到 `idle`，连续点击先清旧定时器；剪贴板写入失败给 `learning.copy-failed` Toast 且不切完成态。
- 标签组件复用 `ui::Badge`（`md-badge`：24px 高、4px 圆角、等宽大写、透明底 token 描边），服务角色 / 步骤归属 / 页头四枚标签与两条边界标签都走它；三语长标签（`Signed locally · …` / 服务角色）允许折行，不靠 `nowrap` 顶出窄屏（设计板 `.s9-eqsl-service-head/.s9-eqsl-chain-key .s9-tag` 已同步）。
- 设计板「05 页尾位置」「状态矩阵」「数据契约」「版式与改版」整块面板与页头签名徽标（`STATIC · 编译期` 等）不进产品页；页尾自测 3 题与相关主题 3 条仍由路由外壳追加。
- 语义与无障碍：页头标题沿用 `ModernPageHead` 的 `h1` + 四块面板 `H2` + 六张步骤卡 `H3`（标题层级不跳，符合 `code-quality.md` F4.2）；`/eqsl` 为 `log` 签名，共享 h2 章节号计数只在 `read` 签名生效，面板标题自带 01–04 不重号，不向 `interaction.css` 的 `h2` 排除名单登记；四格读数 `role="list"` + `role="listitem"`（三语 `knowledge.fl-readout-aria`）；面板 `aria-labelledby` 指向标题 id；步骤短条与「本台信息 →」等装饰元素 `aria-hidden`。
- 页面无页面级循环动画；唯一动效是复制按钮的图标 / 颜色切换（1.8s 回 idle）与聚焦 / 悬停描边。

<a id="review"></a>
## 12. 第一轮审核与修复（2027-01-01）

第一轮提交前审核（对照 `pg_eqsl` 与 `.s9-eqsl-*` 源码、`docs/ui/modern.md` §5.3、`s9-product-copy-cleanup.md`、`AGENTS.md`）：P1 = 0、P2 = 0、P3 = 9；均已在同一批改动中处理：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| R-01 | P3 | `style/modern/kit/122-eqsl.css`（`<1024` 页头动作区） | 共享规则只把 `.md-page-head-actions` 排到第 1 列、未改 `grid-row`，右栏四枚标签停在第 1 行与标题重叠（实测 1023 侧栏顶 91px 早于范围说明底 216px） | `<1024` 补 `grid-row: 5; justify-self: stretch`（与 QRP 同型），e2e 断言 `<1024` 右栏顶边晚于范围说明底边、左沿与页头对齐 |
| R-02 | P3 | `122-eqsl.css`（`md-eqsl-head-side` / 长标签） | 页头右栏 `flex: none` 在 360 / 320 不收缩，四枚标签整体宽 345px 溢出（es@320 137px）；`md-badge` 的 `nowrap` 让英文 / 西语「本机签名 · 私钥不出本机」长句顶出六拍面板（en@390 108px）；es@320 服务角色标签溢出 2px | `<1024` 右栏改 `flex: 0 1 auto; max-width: 100%`；服务角色与链路边界标签 `height: auto; min-height: 24px; max-width: 100%; line-height: 1.4; white-space: normal; overflow-wrap: anywhere; text-align: start`，e2e 三语 × 9 档零溢出与裁切复测通过 |
| R-03 | P3 | `pages/eqsl/modern/page.rs`（占位） | 初稿占位 33rem / 25rem / 40rem 均高于实测下限（03 空态最低仅 119px，25rem = 400px 会让挂载后内容上缩 280px） | 按三语 × 11 档实测下限改为 `31rem`（496 ≤ 505）/ `7rem`（112 ≤ 119）/ `26.5rem`（424 ≤ 430）；03 按空态取占位并登记；e2e 三语 × 10 档守卫挂载后不低于占位 |
| R-04 | P3 | `pages/eqsl/modern/readout.rs` / `122-eqsl.css` | 小注 span 用了 `md-eqsl-readout-note` 但 CSS 未声明 → `check-ui` 类名反向索引 4 处未登记 | 补 `.md-eqsl-readout-note { letter-spacing: .04em; }`（长服务列表字距收一档），并登记 `docs/ui/modern-classes.md` |
| R-05 | P3 | `pages/eqsl/modern/station_panel.rs` | DXCC 实体名取 `f.dxcc_name` 原始中文，英 / 西语界面显示「中国 · 318」；复制文案与显示不一致 | 实体名走 `kt_tracked`（知识库词典已有「中国」→ China），显示与复制同步随语言切换；e2e 三语断言 `China · 318` |
| R-06 | P3 | `pages/eqsl/modern/station_panel.rs` | 空态链接沿用旧页纯 `<a>`，与设计板小号描边按钮外观不一致 | 改走 `ui::ButtonLink`（`Variant::Outline` + `Size::Compact`），仍保持链接语义与 `/log` 跳转，可见名「本台信息」+ `aria-hidden` 箭头 |
| R-07 | P3 | `e2e/tests/eqsl_modern.spec.ts`（像素风冒烟） | 像素风分区标题 CSS 大写转换使 `innerText` 变成「LOTW 签名上传流程」，断言误红 | 改比对 `textContent`（与设计文字一致），不动像素风样式 |
| R-08 | P3 | `pages/eqsl/modern/{mod.rs,head.rs}` | 文档初稿把四枚计数写进标题行并计划 `InstrumentCounts::Groups`；与设计板右栏标签不符 | 定稿改 `InstrumentCounts::None` + `side` 四枚 `ui::Badge`（`count` 传已登记的 `md-mono`），与 iota / beacons 同型；头注与设计文档同步 |
| R-09 | P3 | `docs/ui/modern.md`、`modern-classes.md`、`docs/README.md`、`s9-product-copy-cleanup.md`、`instrument_head.rs` | 仪器页篇数 70 → 71、类名索引 7,969 → 8,017 / 287 → 288 组、设计文档 README 行仍写「产品页未改」、清理清单缺本页行 | 同步更新：`instrument_head.rs` 与 `modern.md` 改 71 张并加 `.md-eqsl-*` 行、`modern-classes.md` 登记 `md-eqsl` 组 48 类与总数、README 行改「2027-01-01 已落成现代风产品页」、清理清单补 `/eqsl` 行、本文补 §10–§12 |

### 12.1 第一轮验证记录

- `cargo fmt --all --check`：通过。
- `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`：通过。
- `cargo test -p ham-web-core eqsl`：**15 passed**（eqsl 模块新增 4 项：服务元数据 / 步骤元数据 / 字段顺序 / 计数派生）；`cargo test -p ham-web-app eqsl`：**7 passed**。
- 静态守卫：`check-ui`、`check-structure`（类名索引 8,017 类 / 122 个 kit 分片 / 文档内链）、`i18n-check`（三语各 11,319 条、运行时语言包一致）、`knowledge-i18n-check`、`e2e-check`（538 条 journey 唯一命中）通过。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/eqsl_modern.spec.ts`：**15 passed**（1.2m）；`tests/qsl_lotw.spec.ts` 旧版像素风指引用例通过。
- 未重跑：全量 `cargo make ci`、全量 e2e、与本次改动无关的 `pixel-check` / `press-check` / `explanations-check` / `data-sync-check`；最终门禁与体积基线见 `performance.md` §5.1。


<a id="review-2"></a>
## 13. 第二轮审核与修复（2027-01-01）

第二轮提交前审核（对照 `pg_eqsl.js` / `.s9-eqsl-*` 源码、`docs/ui/modern.md` §5.3、`s9-product-copy-cleanup.md`、`AGENTS.md`、`s9-console-design-spec.md` §10.2、`docs/engineering/code-quality.md`）：P1 = 0、P2 = 1、P3 = 6；全部已在本批改动中修复（E-03 合并原 P3-2 与 P3-3）：

| 编号 | 级别 | 位置 | 问题 | 处理与状态 |
| --- | --- | --- | --- | --- |
| E-01 | P2 | `docs/design/modern/s9/src/pages/pg_eqsl.js` · `fragments/feedback/copyButton.js` · `style/page-specific.css` · `press/s9-{embed-base,pages/eqsl}.css` | 设计板 ↔ 产品页未双向同步（`AGENTS.md`、`§10.2`【必须】）：设计板复制按钮带不含可见文字的 `ariaLabel`（WCAG 2.5.3）；`.s9-eqsl-head` 只在 `<720` 纵排（产品 `<1024`）；`.s9-tag` nowrap 与 `.s9-eqsl-head-side { flex: none }` 未同步三语长标签折行 / 收缩，`<480` 服务行收缩只在 360 预览块生效 | **已修复**：`copyButton.js` 默认 `aria-label` 取可见文字并去掉 `pg_eqsl` 的 `ariaLabel`；`.s9-eqsl-head` / `head-side` 移到 `<1024` 块（`flex: 0 1 auto; max-width: 100%`）；`.s9-eqsl-service-head/.s9-eqsl-chain-key .s9-tag` 允许折行；`<480` 与手机预览（`data-view='mobile':not([data-mw='480'])`）同步 26px / 8px 服务行收缩；`press-build` 重建快照，`press-check` 通过 |
| E-02 | P3 | `pages/eqsl/modern/step_card.rs` · `pg_eqsl.js` | 步骤卡标题 `h4` 接在面板 `h2` 下，层级跳级（违反 `code-quality.md` F4.2「层级不跳」） | **已修复**：产品与设计板步骤标题都改 `h3`；e2e 断言 `h3.md-eqsl-step-title` 共 6 个、页面无 `h4` |
| E-03 | P3 | `pages/eqsl/modern/station_panel.rs` · `pages/eqsl/mod.rs` | 复制走 `util::copy_text` 静默吞掉剪贴板失败却弹成功 Toast 并切完成态；完成态 1.4s 与注释（「与全局 Toast 一致」，实际成功 Toast 2.4s）和设计板 `S9.motion.toastDwell` 1.8s 都不一致；连续点击叠加定时器会提前复位 | **已修复**：新增 `eqsl::copy_to_clipboard`（Promise 失败返回错误），失败 `push_error(tf("learning.copy-failed", …))` 且不切完成态；`COPIED_DWELL = 1800ms` 对齐设计板；`StoredValue<Option<TimeoutHandle>>` 存句柄 + `on_cleanup` 清理，重复点击先清旧定时器；e2e 新增「剪贴板写入失败」用例与授权后读回剪贴板五行文本断言 |
| E-04 | P3 | `pages/eqsl/modern/station_panel.rs` · `pages/eqsl/pixel/lotw_station_location.rs` | Station 五项复制文本两套皮肤各写一份，标签已漂移（`log.grid` / `log.station-grid`），文档「与像素版一致」自相矛盾 | **已修复**：抽 `eqsl::station_copy_text(fields, grid_key)` 共享构造（实体名走 `kt_tracked`），现代风传 `log.grid`、像素风传 `log.station-grid`；`modern/tests.rs` 增单测锁五行顺序 / 实体 / 空白回落；文档改「两套皮肤只差网格标签词条」 |
| E-05 | P3 | `style/modern/interaction.css` · `docs/ui/modern-classes.md` · `docs/ui/modern.md` · `e2e/tests/eqsl_modern.spec.ts` | `/eqsl` 为 `log` 签名，h2 章节号计数只在 `read` 签名生效，为此登记的 `.md-eqsl-page` 排除项是空操作；§11.1 / `modern.md` 写「与 `log` 签名章节号冲突」口径不准；e2e 只查标题 `::before` 抓不出旧问题 | **已修复**：从 `interaction.css` 两处 `read` 名单移除 `.md-eqsl-page`（`md-eqsl-page` 规则 28 → 26，索引同步）；文档改为「`/eqsl` 为 `log` 签名，不写排除名单」；e2e 断言 `#route-content[data-sig="log"]`、四块 `section` 与标题 `::before` 均为 `none`、面板标题自带 01–04 |
| E-06 | P3 | `122-eqsl.css` · 本文 §11.1 | 未登记的字号 / 字体偏差：步骤标题走 `--md-font-display` / 600（设计 `h3` 继承正文 S9 Sans 与浏览器默认粗体）；副标题走共享 `.md-lede`（13px muted / 70ch），设计 `.s9-eqsl-sub` 为 14px `--fg` | **已登记**：在 §11.1 记为共享仪器页口径（保留产品字体体系，不改共享 `.md-lede`） |

### 13.1 第二轮验证记录

- `cargo fmt --all --check`：通过。
- `cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`：通过（新增异步剪贴板路径无告警）。
- `cargo test -p ham-web-core eqsl`：**15 passed**；`cargo test -p ham-web-app eqsl`：**8 passed**（新增 `station_copy_text_keeps_the_tqsl_field_order`）。
- 静态守卫：`check-ui`、`check-structure`（类名索引 8,017 类 / `md-eqsl-page` 规则 26 / 122 个 kit 分片 / 文档内链）、`i18n-check`（三语各 11,319 条、运行时语言包一致）、`knowledge-i18n-check`、`e2e-check`（538 条 journey 唯一命中）、`press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）、`readme-check` 通过；`node --check` 通过修改后的 `pg_eqsl.js` / `copyButton.js`。
- `E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/eqsl_modern.spec.ts`：**16 passed**（58.6s，含新增剪贴板失败用例、剪贴板文本断言、标题 `h3` 与章节号断言）；`tests/qsl_lotw.spec.ts`：**3 passed**。

### 13.2 第二轮构建与体积复测

- `HAM_BUILD_MODE=agent cargo make build-web` + `cargo make size-check`（release，target/agent，不改 target/dev）：**68 项资源均在预算内**。
- 主包 wasm raw **19,352,785 B** / br **3,675,995 B**（预算 3,685,000 B，余量 9,005 B ≈ 0.24%）；JS 胶水 br **16,852 B**；样式表 br **193,752 B**（预算 195,000 B，余量 1,248 B ≈ 0.64%）；`sw.js` br **5,313 B**；`decode-worker.js` br **2,896 B** 不变。
- `perf-budget.json` 基线已同步（wasm 3,675,995 / JS 16,852 / 样式表 193,752 / sw 5,313 / decode-worker 2,896）；`docs/engineering/performance.md` §5.1 与 §5.2 记录同步。
- 未重跑：全量 `cargo make ci`（等价命令 `check` 由本次实跑的各项守卫、clippy、单测覆盖，`build-web` / `size-check` 已实跑；仅未再跑一次整链）、全量 e2e、与本次改动无关的 `pixel-check` / `explanations-check` / `data-sync-check`。
