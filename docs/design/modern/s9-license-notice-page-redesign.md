# S9 · 许可与对应源码页面重设计方案

> **性质**：**设计提案 + 设计板落地**。描述 `/license.html` 在 S9 CONSOLE 视觉语言下的重新设计；方案已原位重画页面级板
> `pg_license_html`（`docs/design/modern/s9/src/pages/pg_license_html.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-lnd-*` 段 +
> `docs/design/modern/s9/src/core.js` 的板元数据与 `ROUTE_DATA_OVERRIDES['/license.html']` +
> `docs/design/modern/s9/src/constants.js` 的路由板 ID / `PROMOTED_PAGE_BOARDS` 登记），
> **产品页未改**（`crates/app/src/pages/license_notice.rs` 仍是「组件许可 / 对应源码 / 组件来源」三张卡；现代风与像素风同样未改）。
>
> **功能基线**：`crates/app/src/pages/license_notice.rs` 的**现行全部功能**——`PageHeader` 标题「许可与对应源码」、
> 副标题「各组件的许可全文、来源与发布版本源码」；「组件许可」卡内 MIT / GPL 两段文字、`Copyright (c) 2026 lf-wxp` 版权行与
> **6 个声明文件链接**；「对应源码」卡内两段说明与 **1 个 GitHub 仓库按钮**；「组件来源」卡内 **6 条带仓库路径的上游来源**
> （其中 NAVTEX 是**无链接的纯文本**）与 **1 条第三方附则**；页面底部 **1 个「首页」ButtonLink**。
> 路由图标 `file-text`（`crates/core/src/registry.rs`，`group: None`，站点直链），页面签名 **`Read`**
>（`crates/core/src/interaction.rs`）。`/license.html` **不在** `topic_quiz::TOPIC_TOPS`，`related::RELATED` 未登记本路由，
> 页面未挂 `ProvenanceNote`；**没有**页内搜索、筛选、排序、收藏、下载、评分、进度、存储或第二个题库。逐项对照见 §1.1 与 §6。
>
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§9 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-lnd-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
>
> **设计板位置**：旧板 `license.js` 已重命名为页面级板 `pg_license_html.js`，板 ID 从 `license` 改为 `pg_license_html`；
> `S9.pages` 仍为 **198** 张，`constants.js` 已把该 ID 登记进 `PROMOTED_PAGE_BOARDS`；板头不再出现「示意样本」提示
> （该提示只给非 `pg_*` 的手绘板，本板是逐字照录的静态文档）。数据契约从一条「postbuild 生成的静态许可页」补成
> 覆盖 37 处可见文本、8 个链接与页尾缺席的完整契约。验收见 §7.3。
>
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「左侧六行假章节 + 右侧三段概述」改成一张 **许可卷宗（LICENSE DOSSIER）**：

1. **页头先立边界**。右侧一张 `LICENSE BOUNDARY` 卡把 `MIT / 基础` 与 `GPL-3.0-only / 例外 · 解码器` 并列写出，
   明标「并列 · 非数量比例」；一句话「完整发布物不是纯 MIT 分发」来自产品页原文。读者在读到正文前就知道这不是纯 MIT 站点。
2. **01 把两段许可文字做成闸门**。G1 / G2 两张卡逐字照录 MIT 与 GPL 段落，保留版权字面行；下方 D01–D06 六张文件卡
   是产品页真实存在的六个链接，不再出现旧板自造的「字体 OFL / 图标 CC0 / 题库 CC BY-SA」表格。
3. **02 把对应源码讲清楚**。左侧五枚摘词只复述「完整对应源码包含……」一句；右侧逐字照录版本一致要求，
   GitHub 仓库按钮保留原标签 `GitHub 仓库` 与原 href。
4. **03 把组件来源完整落板**。S1–S6 每条 = 上游名 / 许可族 / 原文说明 / 仓库路径；S7 是第三方附则。
   NAVTEX 在产品页没有 `<a>`，本板也只画文字与「原文无外链」，不替它补链接。
5. **04 页尾如实缺席**。自测 0 / 相关主题 0 / 溯源未挂，只有 1 个「首页」链接；正文的「组件来源」不是外壳的 `ProvenanceNote`。
6. **能力一条不多**。仍是静态文档：无搜索、筛选、排序、收藏、下载、评分、进度、存储、API 请求或复制按钮。
   编号 G1–G2、D01–D06、S1–S7 与 4 项读数都是呈现派生，原文整句不变。

一句话：**从「概述型静态板」变成「按产品页原文装订的许可卷宗」——条款、声明、源码、来源四段各有落点，
不补链接、不补阅读量、不把设台清单搬进本页。**

> **实测口径**（详见 §1.2、§6 与 §7.3）：
> - 旧板桌面 1440×1000：页面 **1,112 × 862px**；画布 **1,204 × 1,134px**；横向溢出 **0**。
> - 旧板手机预览 390：外壳宽 **366px**、高 **1,529px**；内页 **340 × 1,394px**；横向溢出 **0**。
> - 新板 1440：页面 **1,112 × 3,745px**；横向溢出 **0**。
> - 新板 1024：页面 **696 × 5,247px**；横向溢出 **0**。
> - 新板手机预览 360 / 390 / 480：内页 **310 × 8,709 / 340 × 8,439 / 430 × 7,548px**；三段横向溢出均为 **0**。
> - 正文段相对旧板：桌面 **+334%**（3,745 vs 862），手机 390 **+505%**（8,439 vs 1,394）。
>   增量来自把产品页原本未落板的 6 个声明链接、7 条来源、两段源码说明与五块板专用说明完整画出。
> - 本次验证：`node --check` 通过（`pg_license_html.js` / `core.js` / `constants.js`）；运行时
>   `S9.pages.length = 198`、板 `pg_license_html`、2 闸门 / 6 文件 / 7 来源、`0 pageerror`、`0` 失败资源；
>   1440 / 1024 / 360 / 390 / 480 五档 `scrollWidth == clientWidth`。
> - **未在本轮跑**：全量 axe、产品 e2e、打印页数；产品页未改，不需要产品回归。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `LicenseNoticePage` + `PageHeader`：标题「许可与对应源码」、副标题「各组件的许可全文、来源与发布版本源码」；`set_title("shell.software-license-title")` | `shell.json` 词条 |
| 页面签名 | `PageSignature::Read`（`interaction.rs` 的 `/license.html`） | 只影响页面级过渡，内容是静态文档 |
| 注册表 | `registry.rs`：`file-text` / `group: None` | 站点直链，不在功能分组里 |
| 组件许可 | 一张卡：MIT 段 + `Copyright (c) 2026 lf-wxp` 字面行 + GPL 段 + 6 个声明链接 | 2 段许可原文 + 1 版权行 + 6 个 `href` / 标签 |
| 对应源码 | 一张卡：完整对应源码说明 + 版本一致说明 + `ButtonLink` 到 GitHub | 2 段原文 + 1 个外链按钮 |
| 组件来源 | 一张卡：`ul` 内 6 条（5 个 `<a>` + 1 个 `<span>`）带名称 / 说明 / 仓库路径 + 第 7 条附则纯文本 | 6 × 3 字段 + 1 段原文 |
| 页尾按钮 | `ButtonLink href="/"` → `t("shell.home")` = 「首页」 | 页面底部唯一动作 |
| 页尾自测 | **没有**：`/license.html` 不在 `topic_quiz::TOPIC_TOPS` | 不出现 `TopicQuiz` |
| 页尾相关 | **没有**：`related::RELATED` 未登记 `/license.html` | 不出现 `RelatedTopics` |
| 溯源 | **没有**：页面未挂 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站内搜索 | 只有路由入口 1 条；正文不是题库内容 | 外壳能力 |
| 加载 / 空 / 错误 | **没有**：24 个词条 + 13 处字面串都是编译期常量，页面不发请求 | 无分支 |
| URL / 存储 | 不写 URL、不落盘、不发请求、不代理外链 | 刷新回到默认 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

**基线口径**：本页是「MIT + GPL 两段许可 + 6 个声明文件 + 2 段源码说明 + 7 条来源 + 1 个首页链接」的**静态许可文档**。
它**没有**搜索、筛选、排序、收藏、已读、掌握度、进度存档、详情页 / 抽屉、复制、分享、导出、打印、下载、安装、版本、
平台、维护状态、评分、星级、截图、兼容性矩阵或第二个题库。设台申请 6 组 23 项清单属 **`/license`**，与本页分开。

**可见文本口径**：**37 处 = 24 个词条 + 13 处字面串**。

| 类别 | 数量 | 内容 |
| --- | --- | --- |
| `shell.software-license-*` 等词条 | 24 | 标题 / 副标题 / 组件许可 / MIT / GPL / 6 个链接标签 / 对应源码 / 2 段说明 / 组件来源 / 7 条来源正文 / 首页 / GitHub 仓库 |
| 上游名称字面串 | 6 | DominoEX · fldigi / MFSK · fldigi / THOR · fldigi / LRPT · artlav/meteor_decoder / NAVTEX · AI5GW/CCIR476 / FT8 / FT4 · kgoba/ft8_lib · KISS FFT |
| 仓库路径字面串 | 6 | `crates/dominoex/reference/README.md` / `crates/mfsk/reference/README.md` / `crates/mfsk/reference/README.md` / `crates/lrpt/reference/README.md` / `crates/navtex/src/codec.rs` / `crates/ft8/samples/README.md` |
| 版权字面行 | 1 | `Copyright (c) 2026 lf-wxp` |

**6 个声明文件逐字基线**：

| # | 标签 | href |
| --- | --- | --- |
| D01 | MIT 许可全文 | `/licenses/LICENSE` |
| D02 | GNU GPL v3 许可全文 | `/licenses/GPL-3.0-only.txt` |
| D03 | lrpt-encoder 的 MIT 声明 | `/licenses/MIT-lrpt-encoder.txt` |
| D04 | olivia-python 的 MIT 声明 | `/licenses/MIT-olivia-python.txt` |
| D05 | ft8_lib 的 MIT 声明 | `/licenses/MIT-ft8_lib.txt` |
| D06 | KISS FFT 的 BSD-3-Clause 声明 | `/licenses/BSD-3-Clause-kissfft.txt` |

**7 条组件来源逐字基线**：S1 DominoEX · fldigi → `crates/dominoex/reference/README.md`；
S2 MFSK · fldigi → `crates/mfsk/reference/README.md`；S3 THOR · fldigi → `crates/mfsk/reference/README.md`；
S4 LRPT · artlav/meteor_decoder → `crates/lrpt/reference/README.md`；
S5 NAVTEX · AI5GW/CCIR476 → `crates/navtex/src/codec.rs`（**无外链**）；
S6 FT8 / FT4 · kgoba/ft8_lib · KISS FFT → `crates/ft8/samples/README.md`；S7 第三方附则（无链接、无单一路径）。
S2 与 S3 指向同一路径是产品页原文，本板不合并、不改序。

### 1.2 旧板实测与阅读问题

| 视口 | 页面板 | 画布 / 外壳 | 横向溢出 |
| --- | --- | --- | --- |
| 1440 × 1000 | 1,112 × 862 | 1,204 × 1,134 | 0 |
| 手机预览 390 | 340 × 1,394 | 366 × 1,529 | 0 |

旧板的问题不在「短」，而在**它描述了一个不存在的产品页**：

1. **板名与 note 错位**。板名叫「许可与设台核对」，note 写「设台申请 6 组 23 项清单」；那是 `/license` 的内容。
   本问题已由 `docs/design/modern/s9-console-data-readiness.md` C10 记录，本轮按该结论修正。
2. **正文是概述，不是许可文本**。旧板写「本站以开源许可发布……具体许可以生成正文为准」，
   产品页实际有 MIT / GPL 两段完整原文和版权行，读者在板上读不到。
3. **六行假章节**。旧板左侧列「软件许可 / 第三方组件 / 字体 / 图标 / 题库与数据 / 源码对应」，
   产品页没有这些锚点；右侧表格的「字体 OFL / 图标 CC0 / 题库 CC BY-SA」也不是本页内容。
4. **六个真实链接全缺席**。D01–D06 是产品页唯一的「许可全文」入口，旧板一个都没画。
5. **对应源码段被压成一条注**。旧板只有「获取地址以正文为准」和一个虚构的「复制本页链接」按钮；
   产品页的两段说明与 GitHub 按钮都不在。
6. **组件来源整块缺席**。S1–S7 七条原文一条没有，GPL 例外「来自哪里」在板上无法核对。
7. **页尾说明跨页**。旧板末尾写「设台清单在 /license，与本页分开」是对的，但它占据了本该说明本页页尾缺席的位置；
   自测 / 相关 / 溯源三个真实状态一个都没交代。
8. **首屏没有边界感**。读完页头仍不知道「MIT 基础 + GPL 例外」是什么关系，也不知道发布物不是纯 MIT 分发。

### 1.3 设计目标

1. **3 秒分清条款**：页头 `MIT / 基础` 与 `GPL-3.0-only / 例外` 并列，且不暗示数量比例。
2. **37 处原文全部在场**：24 个词条 + 13 处字面串逐字照录，不改写、不合并 S2 / S3 的同路径。
3. **6 个声明链接可定位**：D01–D06 卡上同时给标签与路径，路径来自 `href`，不是新增声明。
4. **源码交付讲清楚**：五类材料是上一句的摘词；版本一致要求完整照录；仓库链接保留原 href 与标签。
5. **来源可核对**：S1–S6 上游名 / 说明 / 路径同屏；NAVTEX 的「无外链」如实呈现，不补虚构上游。
6. **页尾不造内容**：自测 0 / 相关 0 / 溯源未挂 / 首页 1，四格交代完就结束。
7. **移动端可读**：360 / 390 / 480 三档不横向滚，长路径与长说明换行不截断，中文叶子不小于 12px。

---

## 2. 设计概念与信息架构

### 2.1 概念：许可卷宗 / LICENSE DOSSIER

把页面想成一本按条款装订的卷宗，台面上依次摆四页：

- **页头 = 卷宗封面**：标题、副标题、静态文档范围，以及一张 `LICENSE BOUNDARY` 边界卡；
  两条条款并列，不画比例条，避免暗示「MIT 占几成」。
- **01 许可闸门 = 条款页**：G1 / G2 两张卡是两份条款；D01–D06 是随卷附上的六份文件。
- **02 对应源码 = 交付页**：左边「交付包含」是原文摘词，右边「版本一致」是部署方义务原文 + GitHub 仓库。
- **03 组件来源 = 溯源页**：S1–S6 是六条带路径的登记行，S7 是覆盖其余组件的附则。
- **04 页尾 = 封底**：只记缺席项与唯一真实动作（首页）。

### 2.2 三条设计原则

1. **原文先于图形**。所有条款、说明、来源正文逐字照录；编号、色轨、摘词 chip、4 项读数都是版式层。
2. **不替产品补链接**。产品页用 `<span>` 的 NAVTEX 不加 `<a>`；没有的锚点、按钮、下载、复制一律不画。
3. **边界必须可见**。MIT 与 GPL 并列、静态文档与业务读数分开、页面正文与外壳溯源分开、本页与 `/license` 分开。

### 2.3 信息架构

```
页头（身份 + 范围 + LICENSE BOUNDARY 并列条款）
  ↓
4 项读数（2 许可闸门 / 6 声明文件 / 7 来源条目 / 37 可见原文）
  ↓
01 许可闸门（G1 MIT · G2 GPL） → 许可全文与声明（D01–D06）
  ↓
02 对应源码（交付包含 5 摘词 · 版本一致 + GitHub 仓库）
  ↓
03 组件来源（S1–S6 六行 · S7 第三方附则）
  ↓
04 页尾（自测 0 · 相关 0 · 溯源未挂 · 首页 1）
  ↓
状态 / 版式 / 数据契约 / 改版对照 / 族级参考
```

### 2.4 读法顺序

先读边界卡判断「这是不是纯 MIT」；再读 G1 / G2 原文；要核对许可全文时看 D01–D06；
要分发时看 02 的版本一致句；要追 GPL 例外来源时看 03 的 S1–S6；最后在 04 确认本页没有自测 / 相关 / 溯源。

---

## 3. 版式与各功能模块

### 3.1 页头

左侧：`STATIC NOTICE · /LICENSE.HTML` 小标 → 标题「许可与对应源码」+ 英文微标 `LICENSES / CORRESPONDING SOURCE` →
副标题原文 → 范围句（postbuild 静态文档、不展示业务读数）→ 三枚标签 `静态文档 / 2 许可条款 / 37 处原文`。
右侧 260px 边界卡：`LICENSE BOUNDARY / 并列 · 非比例` 头，两条车道 `MIT / 基础` 与 `GPL-3.0-only / 例外 · 解码器`，
底部一句「完整发布物不是纯 MIT 分发」。颜色只区分条款，不构成比例或推荐。

### 3.2 4 项读数

`2 / 6 / 7 / 37` 四格，分别注明「MIT 基础 + GPL 例外」「2 许可全文 + 4 第三方声明」「6 条带路径 + 1 条附则」
「24 词条 + 13 字面串」。每个数字都从产品页真实集合或 `shell.json` 词条数派生，不是模拟读数。

### 3.3 01 许可闸门与声明文件

- G1 `MIT / 基础许可`：原文段落 + 版权字面行 + D01 链接；顶部色轨 `accent`。
- G2 `GNU GPL v3（GPL-3.0-only）/ 例外条款`：原文段落 + D02 链接；顶部色轨 `red`。
- 两卡之间不画对比箭头，不写「推荐」「优先」；只在面板 meta 写「2 条款并列 · 不能用 MIT 概括整个发布物」。
- D01–D06 六张文件卡：编号 / 标签 / `href` 路径 / 派生类别（许可全文 / 第三方声明）。标签与 `href` 是原文，类别是派生。

### 3.4 02 对应源码

- 左卡 `INCLUDED / 交付包含`：完整照录「完整对应源码包含……」；下方五枚 chip 是这句里的五个摘词。
- 右卡 `VERSION / 版本一致`：完整照录「部署方应提供与实际构建版本一致的提交或源码归档……」；
  大按钮 `GitHub 仓库` + `EXTERNAL ↗`；一句「仓库地址逐字照录；是否可用由外部站点决定」。
- 不画「复制」按钮、不检查仓库可达性、不写发布版本号。

### 3.5 03 组件来源

S1–S6 每条四列：`编号` / `上游名 + 许可族标签` / `原文说明` / `仓库路径`。
S5 的上游名是 `<span>` 而不是链接，并挂「原文无外链」小标；S6 的许可族标签为 `MIT + BSD`，只复述原文里出现的两个许可。
S7 是虚线通栏：编号 / `THIRD PARTY / 附则` / 原文 / 「原文无单一路径」。
S2 与 S3 保留各自的 `crates/mfsk/reference/README.md`，不合并成一行。

### 3.6 04 页尾

四格：自测 `0`（未登记 `TOPIC_TOPS`）、相关主题 `0`（`RELATED` 未登记）、溯源 `—`（未挂 `ProvenanceNote`，
正文的「组件来源」不是外壳溯源）、返回首页 `1`（`t("shell.home")` = 「首页」）。不追加额外按钮。

### 3.7 板专用块

状态与边界 11 条、版式状态 4 档、数据契约 12 行、改版对照 9 行、族级参考 5 行。
全部只描述本页；其中「设台清单属 `/license`」作为边界写两次（状态表 + 改版对照），不写进正文模块。

### 3.8 响应式规则

- 桌面 ≥ 1025px：页头左文右卡；读数 4 列；闸门 2 列、文件 3 列、源码 2 列、来源行 4 列、页尾 4 格。
- 平板 721–1024px：页头纵排、边界卡 ≤480px；读数 2×2；文件 2 列；来源行折为编号 + 正文两行；页尾 2×2。
- 窄屏 ≤ 720px：全部单列；长路径 `overflow-wrap: anywhere`；面板头允许折行。
- 手机预览 360 / 390 / 480：保持 37 处原文与 S1–S7 完整顺序；内页与手机壳都不横向滚。

---

## 4. 视觉样式说明

### 4.1 色彩与语义

| 语义 | token | 用在哪 |
| --- | --- | --- |
| 基础条款 / 首页 | `--accent` / `--accent-ink` | G1 色轨、D01、边界卡 MIT 车道、首页格 |
| GPL 例外 | `--red` | G2 色轨、D02、边界卡 GPL 车道、S1–S5 许可族标签 |
| 第三方声明 / 非 GPL 来源 | `--blue` | D03–D05、S6 |
| BSD 声明 / 来源条目读数 | `--gold` / `--gold-ink` | D06、来源读数 |
| 手机预览档 | `--green` | 版式状态卡 |
| 无语义 | `--line-strong` / `--muted` | S7 附则、路径、页脚注 |

颜色只区分条款与来源族，不表示推荐度、风险等级或维护状态。

### 4.2 字体与字号

标题 30px（手机 360 降到 20px）；英文微标 10.5px；正文 12px / 行高 1.7；来源说明 11.5px / 行高 1.65；
路径与编号 10px 等宽；读数 22px 等宽。中文叶子由运行时兜底到 ≥12px，微标签保留 9–11px 的英文 / 数字阶梯。

### 4.3 材质与图形母题

卷宗台材质：面板是细线框 + 小圆角，条款卡用**顶部 3px 色轨**，文件卡用**左侧 3px 色轨**，来源行只画分隔线，
S7 用**虚线通栏**表示「附则而非独立上游」。不画天平、法槌、盾牌、文件堆叠伪图标；不把 license 文本缩成装饰字。

### 4.4 间距与圆角

页面块间距 14px；面板内部 12–14px；卡片间距 8–12px；圆角统一 `var(--r2)`；来源行上下 10px。
手机预览把面板内边距收成 8–10px，不牺牲换行空间。

### 4.5 动效与主题

无新增动画；沿用 S9 的切板入场与 `Reduce` 档。亮 / 暗主题只换 token，条款色轨与文字说明同时存在，
不靠颜色单独传达「基础 / 例外」。

### 4.6 可访问性

页头、01–04 各节用 `aria-labelledby` + `s9-sr-only` 标题；读数用 `role="list"`；状态 / 契约 / 对照表用
`tabindex="0" role="region" aria-label="…（可横向滚动）"`；边界卡用 `role="img"` + `aria-label` 说明「非比例」；
所有链接保留可见中文名，`EXTERNAL ↗` 与 `↗` 用 `aria-hidden` 时不删主标签；`GitHub 仓库` / 六个声明链接 / 「首页」
都有键盘焦点样式。NAVTEX 不伪装成链接。

---

## 5. 数据契约

### 5.1 契约表

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 页面元数据 | `/license.html` · 「许可与对应源码」· `file-text` · `read` | `registry.rs` · `interaction.rs` · `shell.json` | 已登记 |
| 许可段落 | MIT 基础 + GPL-3.0-only 例外，逐字照录 | `license_notice.rs` · `shell.software-license-mit` / `-gpl` | 静态数据 |
| 版权行 | `Copyright (c) 2026 lf-wxp` | `license_notice.rs` 字面量 | 原文 |
| 声明文件 | 6 个链接（标签 + `href` 逐字照录） | `license_notice.rs` 的 6 个 `<a>` | 静态数据 |
| 对应源码 | 完整对应源码 1 段 + 版本一致 1 段 | `shell.software-license-source-details` / `-source-version` | 静态数据 |
| 仓库链接 | `https://github.com/lf-wxp/ham-web` | `shell.github-repository` · `ButtonLink` | 外链 |
| 组件来源 | 6 条 × 3 字段 + 1 条附则；S5 无外链 | `shell.software-license-dominoex` / `-mfsk` / `-thor` / `-lrpt` / `-navtex` / `-ft8` / `-third-party` | 静态数据 |
| 可见文本 | 37 处 = 24 词条 + 13 字面串 | `data/i18n/zh/shell.json` + `license_notice.rs` | 原文合计 |
| 页尾 | 自测 0 / 相关 0 / 溯源未挂 / 首页 1 | `topic_quiz` · `related` · `main_content.rs` | 缺席 + 1 链接 |
| 写入与请求 | 不写 URL / 不落盘 / 不发请求 / 不代理外链 | 页面只读 | 只读 |
| 呈现派生 | G1–G2 / D01–D06 / S1–S7 / 4 项读数 / 色轨 / 摘词 chip | 只复述原文顺序与条款，不是新条款 | 呈现派生 |
| 边界 | 设台清单在 `/license`；本页不展示业务读数 | `license_checklist` 属 `/license` | 边界 |

`S9.routeDataContract('/license.html')` 已按这张表更新：源码字段列出产品页 3 张卡、24 个词条与 `docs/engineering/licensing.md`；
可用性写明「编译期静态文案、无 API / 题库 / 日志 / 本地存储」；空态写明「无加载 / 错误 / 空态，页尾三块缺席」；
note 写明「NAVTEX 原文无外链」「设台清单属 `/license`」两条边界。

### 5.2 哪些是原文，哪些是呈现派生

- **原文**：两段许可文字、版权行、6 个链接标签与 `href`、两段源码说明、GitHub 按钮标签与 `href`、
  6 条上游名 / 说明 / 路径、S7 附则、「首页」按钮标签。
- **派生**：G / D / S 编号、4 项读数、`MIT / 基础` 与 `GPL-3.0-only / 例外` 的并列车道、
  D01–D06 的「许可全文 / 第三方声明」类别、S1–S6 的 `GPL` / `MIT + BSD` 许可族标签、
  五枚源码摘词、页尾四格的「0 / — / 1」计数。派生项只复述原文，不改变许可范围。

### 5.3 空态与边界

页面没有加载 / 错误 / 空态：所有文本是编译期常量，不发请求。唯一可能变化的是外部站点是否可达，
本板只保留链接，不显示在线状态、不检查可用性、不代理外链。设台清单、题库、日志、`/api/*` 与本页无关。

---

## 6. 与旧页的差异点

### 6.1 旧板问题逐条对应

| 旧板问题 | 新板处理 |
| --- | --- |
| 板名 / note 写成设台核对 | 板 ID 与标题回到「许可与对应源码」，note 改为 2 / 6 / 7 / 页尾 0 块 |
| 许可文字是概述 | G1 / G2 逐字照录 MIT / GPL 段落与版权行 |
| 六行假章节与自制组件表 | 删除；换成 D01–D06 六个真实声明链接 |
| 对应源码只有一条注 + 虚构复制按钮 | 换成 5 摘词 + 版本一致原文 + GitHub 仓库按钮 |
| 组件来源整块缺席 | 新增 S1–S7 完整列表，NAVTEX 不补外链 |
| 页尾只写跨页边界 | 换成自测 0 / 相关 0 / 溯源未挂 / 首页 1 四格 |
| 首屏没有条款边界 | 新增 `LICENSE BOUNDARY` 并列卡，明标非比例 |
| 手机端概述仍是短块 | 完整内容单列重排，360 / 390 / 480 零横向溢出 |

### 6.2 能力不增

仍是一次打开的静态文档：无搜索框、筛选、排序、收藏、详情、下载、评分、进度、存储、复制、分享、打印、
版本选择、平台矩阵、API 请求或第二个题库。8 个链接（6 声明 + 1 仓库 + 1 首页）是产品页的全部外跳动作。

---

## 7. 设计板落地与验收

### 7.1 文件与登记

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_license_html.js` | 旧 `license.js` 原位重命名并重写：`S9.LND_*` 常量 + `S9.B.pg_license_html` |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-lnd-*` 段：页头 / 读数 / 闸门 / 文件 / 源码 / 来源 / 页尾 / 状态 / 版式 / 契约 / 对照 / 族级 + 三档媒体查询与手机预览覆盖 |
| `docs/design/modern/s9/src/core.js` | 板元数据 `pg_license_html`；`ROUTE_DATA_OVERRIDES['/license.html']` 补全数据契约 |
| `docs/design/modern/s9/src/constants.js` | 路由板 ID 从 `license` 改为 `pg_license_html`；加入 `PROMOTED_PAGE_BOARDS` |
| `docs/design/modern/s9-console-design.html` | 页面脚本标签同步为新文件名 |
| `docs/design/modern/s9-console-page-coverage.md` | `/license.html` 行的板 ID / 板文件 / 数据契约摘要更新 |
| `docs/design/modern/s9-console-data-readiness.md` | C10 与第 27 行标注错位已在本轮纠正 |
| `docs/README.md` | 追加本文索引行 |

### 7.2 板状态

`S9.pages` 仍是 **198** 张（板 ID 改名，不新增 / 删除板）。`/license.html` 通过 `ROUTE_BOARD_OVERRIDES` 精确命中
`pg_license_html`；该 ID 同时登记在 `PROMOTED_PAGE_BOARDS`，页脚计数归入页面级板。板头不再显示「示意样本」提示。

### 7.3 验证记录

- **语法**：`node --check` 通过 `pg_license_html.js`、`core.js`、`constants.js`。
- **运行时**（本地 Chromium 加载 `docs/design/modern/s9-console-design.html#/pg_license_html`）：
  `S9.pages.length = 198`、`S9.state.board = pg_license_html`、板头标题「许可与对应源码」；
  `.s9-lnd-gate = 2`、`.s9-lnd-file = 6`、`.s9-lnd-src + .s9-lnd-third = 7`；`0 pageerror`。
- **逐字抽取**：MIT / GPL / 源码 details / 源码 version 四段 DOM 文本与产品页 `shell.json` 词条逐字一致。
- **视口**：1440 / 1024 与手机预览 360 / 390 / 480 的 `scrollWidth - clientWidth` 均为 **0**；
  桌面与手机首屏、来源 / 页尾中段截图人工检查无重叠、无截断。
- **链接**：D01–D06 的 `href` 与产品页 6 个声明链接一一对应；GitHub 仓库与「首页」链接存在。

### 7.4 未运行

全量 axe 扫描、产品 e2e（`navigation.spec.ts` 等）、打印页数、产品构建。产品代码未改，这些不属于本轮验收口径。

---

## 8. 边界与后续

1. 本文只约束 S9 设计板；**产品页改版是另一个决策**。若要把这套卷宗落进产品，需要另起现代风 / 像素风两档方案，
   并同步 e2e 的标题 / 链接断言。
2. 37 处原文来自当前 `license_notice.rs` 与 `data/i18n/zh/shell.json`；产品文案或许可例外清单变化时，
   本板常量、`ROUTE_DATA_OVERRIDES` 与本文 §1.1 / §5 必须一起改。
3. 设台清单属 `/license`（见 `s9-license-page-redesign.md`），不要再次搬回本页。
4. 许可的工程边界（哪些 crate 是 GPL、部署方义务）以 [`engineering/licensing.md`](../../engineering/licensing.md) 为准；
   本板只呈现产品页已有的文字，不替代工程说明或法律意见。
