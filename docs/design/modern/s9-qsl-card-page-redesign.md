# S9 · QSL 卡片设计速查页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品落地（2027-01-01）**。描述 `/qsl-card` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_qsl_card`（`docs/design/modern/s9/src/pages/pg_qsl_card.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-qslc-*` 段 +
> `docs/design/modern/s9/style/tokens.css` 的 `--qslc-*` 纸色 token + `docs/design/modern/s9/src/runtime/actions.js` 的 `qslc-jump` +
> `docs/design/modern/s9/src/core.js` 的 `OVR-/qsl-card` + `docs/design/modern/s9/src/constants.js` 的提升与签名登记），**2027-01-01 已落成现代风产品页**
> （`crates/app/src/pages/qsl_card/modern/`；像素风保留旧版 `crates/app/src/pages/qsl_card/pixel.rs` 的「必备信息 + 设计建议」两个 `KnowledgePage` 区块）。
> 落地记录见 §10，自查与取舍见 §11，审核与修复见 §12。
> **功能基线**：`crates/app/src/pages/qsl_card.rs` 与 `crates/core/src/qsl_card.rs` 的**现行全部功能**——页头标题
> 「QSL 卡片设计速查」/ 副标题「必备信息与设计建议」；`QSL_REQUIRED` 的 **4 条 × 2 字段**（名称 / 说明）；
> `QSL_DESIGN_TIPS` 的 **4 条**建议；区块标题「必备信息」「设计建议」；路由外壳追加的「自测 3 题」
> （`/qsl-card → 操作`，A 类题库）与「相关主题」3 条（电子 QSL / 通联日志 / DX 奖状）。
> 共 **12 段正文原文 / 12 个唯一字符串**；知识库词典 12 组正文键（`data/knowledge-i18n/{en,es}/qsl_card.json`；词典另含版式测试键）；
> `QslCardPage` 未挂 `ProvenanceNote`，页尾没有溯源。逐项对照见 §1.1、§4 与 §9。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-qslc-*` 类名与 `--qslc-*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/qsl-card` 原先是 7 行路由骨架板；本次**原位替换**为页面级板 `pg_qsl_card`
> （`key: 'operating'`、板头签名 `tools`、数据契约 `OVR-/qsl-card`）。`constants.js` 把它登记进 `PROMOTED_PAGE_BOARDS`，
> `PG_SIG_OVERRIDES` 把签名修正为产品真实的 `PageSignature::Tools`。落板时运行时 `S9.pages` 为 **198** 张、
> 板号 **145 / 198**；页面级 / 骨架计数以 `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 为准
> （本页落板时为 128 / 58，之后并行提升持续变化，撰写时已到 186 / 0）。
> 落板方式见 §7，验收见 §7.4 与 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。§1–§9 是设计板落地时的提案与验收；
> 现代风产品如何按 token 落地、哪些取舍与审核修复见 §10–§12。

---

## 0. 结论速览

把「两列定义 + 四条 bullet」改成一份**卡片校样单（QSL CARD BRIEF）**：

1. **先看卡，再看清单**。页头下方不是列表，而是一张 **140 : 89 的横版卡面**：四个编号区 `01 双方呼号`、
   `02 通联确认`、`03 操作员信息`、`04 签名` 按真实卡片的位置排布；卡面外有裁切线、顶部刻度与淡淡的 `QSL` 水印。
   旧页面只有 `ConceptsSection` 的两列定义（桌面 y=174–451），没有任何卡面形状。
2. **必备信息变成卡面图例**。右栏 4 行清单逐字照录名称与说明，编号与卡面 4 区一一对应；指针悬停某一行时，
   卡面相应区描边（纯 CSS `:has()`，不改内容、不产生状态）。「本台 / 对方」「日期 / 时间 / 频率 / 模式 / 信号报告」
   「姓名 / QTH / 设备」只是从说明里摘出的填写位，用来把文字落到卡片上。
3. **01–08 一条校样线**。4 条必备占 `01–04`，4 条建议占 `05–08`；建议不再是无序 bullet，而是四条纵向排列的
   **设计四关**：`读 / 画 / 写 / 印`（从原句摘出的呈现标签）、大编号、原文整句。旧页面把建议放在 y=451 的
   第二张卡里，与必备信息没有编号关系。
4. **纸色是实物，不跟主题反转**。卡面使用 6 个 `--qslc-*` token（纸、墨、淡墨、虚线、点阵、水印），
   暗色主题是暖米白纸，亮色主题是更亮的纸；深墨字对比度 **14.48:1 / 16.53:1**，淡墨 **5.36:1 / 7.05:1**。
   这是本页唯一的颜色例外，作用域只到 `.s9-qslc-page` 与这组 token，不改变任何全局语义色。
5. **页头有校样章，目录有四个锚点**。页头右侧是一枚 118 × 128 的虚线「QSL / CARD BRIEF / 04 + 04」印章
   （窄屏退场），下方是 4 项校样目录：`01 卡面剖面`、`02 必备信息`、`03 设计四关`、`04 页尾位置`；
   目录只做锚点与 2 秒描边，不筛选、不改变集合。
6. **页尾仍是外壳块**。`04 页尾位置` 只标出「自测 3 题」与「相关主题 3 条」的位置；真正的题与链接仍由
   `main_content.rs` 的 `TopicQuiz` / `RelatedTopics` 追加，本页数据契约不接管它们。
7. **移动端不是把卡面压小**。≤720 时卡面保持横版，只留四个区名、隐藏填写位，细节交给下方必备清单；
   目录折成 4 列、页头印章退场、面板头在 ≤480 改为两行。卡面中文标签最低 12px，不用 9px 小字硬塞。
8. **能力一条不多**。仍是 12 段静态原文 + 4 个锚点；不新增搜索、筛选、详情、编辑、预览生成、打印、导出、
   收藏、已读、进度、判分、存档、复制、分享或第二个题库。不写 URL、不落盘、不发请求；页尾行为不变。

一句话：**从「两张文字卡」变成「一张卡面校样 + 四区必备图例 + 四道设计关」——先看见卡，再逐项核对。**

> **实测口径**（详见 §1.2、§7.3）：旧页现代风在 1440×1000 下文档高 **1,866px**，页头→建议结束
> **588px**（y=81→669）；390×844 下文档高 **2,351px**，页头→建议结束 **703px**（y=77→780）。
> 新设计板 `pg_qsl_card` 实测（不含设计板专用的版式矩阵 / 数据契约 / 族级参考）：桌面页头→页尾结束
> **1,341px**（y=254→1,595），相对旧正文 **+128%**；390 手机预览页头→页尾结束 **1,568px**（y=73→1,641），
> 相对旧正文 **+123%**。多出来的高度主要是 **509px 的卡面剖面**（卡面 + 必备清单）与 **337px 的设计四关**；
> 这不是一次以缩短页面为目标的改版，收益是卡面空间关系与 01–08 校样编号。设计板整页高 **2,645px**
> （页头→族级参考），其中 1,050px 是设计板专用的版式 / 契约 / 族级面板。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `KnowledgePage`：标题「QSL 卡片设计速查」、副标题「必备信息与设计建议」 | `shell.qsl-card-design-reference`、`log.essential-information-design-advice` |
| 必备信息 | `ConceptsSection` 渲染 `QSL_REQUIRED` 4 条 × 2 字段（名称 / 说明），两列网格 | 编译期常量；无计数、无图标 |
| 设计建议 | `BulletSection` 渲染 `QSL_DESIGN_TIPS` 4 条，项目符号列表 | 编译期常量；无编号、无分组 |
| i18n | 标题 / 副标题走 `t()`；正文走 `data::kt` + `use_knowledge_i18n()` | 知识库词典 12 组正文键（en / es） |
| 页面签名 | `PageSignature::Tools`（`crates/core/src/interaction.rs`） | 产品签名与族级 `operating` / `log` 版式不同 |
| 页尾自测 | 路由外壳 `TopicQuiz`：按 `page_top("/qsl-card") = 操作` 从 A 类题库抽 3 题 | 3 题 · 即时判分 · 换一组；不属于本页数据契约 |
| 页尾相关 | 路由外壳 `RelatedTopics`：电子 QSL / 通联日志 / DX 奖状 | 3 条内链；跳转后离开本页 |
| 加载 / 空 / 错误 | **都没有**：4 条必备与 4 条建议都是编译期常量；题库无候选时自测块不出现 | 不读存档、不发请求 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到页首 |

补充事实：12 个唯一正文串 = 4 个名称 + 4 条说明 + 4 条建议；名称同时作为卡面区名与清单标题出现，但只是同一字符串的两种呈现。
`QSL_REQUIRED` 与 `QSL_DESIGN_TIPS` 另有单测 `qsl_card_data_populated` 断言必备 ≥ 3、建议非空；`INFO_LABELS`（DATE / TIME /
FREQ / MODE / RST）与 `CardTemplate` 属于 `/qsl-designer` 的卡片版式，**不在本页**，本方案不把它们搬进来。

### 1.2 旧页面的结构问题（实测）

| # | 问题 | 证据（现代风实测） | 造成的影响 |
| --- | --- | --- | --- |
| P1 | **页面叫「卡片设计」，却没有一张卡** | 桌面页头下直接是「必备信息」两列定义（y=174–451），再是「设计建议」bullet（y=451–669） | 用户读完四条，仍不知道它们在卡片上的位置与相互关系 |
| P2 | **必备信息是定义表，不是制卡清单** | `ConceptsSection` 两列：术语左、说明右；4 条没有编号 | 不能按「01→02→03→04」核对，也不能与卡面区对应 |
| P3 | **设计建议是等权 bullet** | 4 条项目符号，无分组、无顺序语义 | 「可读性 / 画面 / 填写 / 印制」四个不同工序被画成同一层 |
| P4 | **没有页内索引** | 页面只有两张卡；滚动后没有回程 | 内容虽短，但「看卡面」与「看建议」之间没有锚点 |
| P5 | **页头信息量过低** | 标题 26px + 副标题；没有 4 / 4 计数、没有静态标记 | 用户不知道本页有多少条、是否静态、与设计器有什么区别 |
| P6 | **两套皮肤都没有视觉母题** | 现代风是文章页（`.md-article`），像素风是两张 `pxl-card` | 「QSL 卡」这一实物在两种皮肤里都没有出现 |
| P7 | **移动端只是把两列叠成一列** | 390 下必备 154–540、建议 540–780；每行说明换行 | 页面很长，但没有任何「卡面」帮助记忆位置 |
| P8 | **没有可加的功能** | 没有输入、筛选、详情、收藏、打印、导出、判分 | 这是现有边界，不是缺陷；重设计不能凭空加编辑器或预览生成器 |

补充：旧页 390×844 文档高 2,351px，其中页头→建议结束 703px，后面的 1,648px 是外壳的自测与相关主题；
也就是说，**页面自身的两张卡只占 703px**，问题不是长度，而是「读完没有形成一张卡」。

### 1.3 能力边界（不能越界）

本页是**速查 / 参考页**，不是 `/qsl-designer` 设计器。以下能力在旧页面不存在，本方案也不新增：

- 不提供卡片模板切换、正反面编辑、呼号 / 日期 / 频率输入、实时预览、PNG 导出、标签纸排版或打印。
- 不提供搜索、筛选、排序、收藏、已读、进度、详情抽屉、复制或分享。
- 不读取 `logbook`、`station-info`、`qsl-card-template` / `qsl-card-imposition`，也不调用 `/api/*`。
- 不把 `CardTemplate`、`INFO_LABELS`、`CARD_MM` 的版式、字段与毫米数搬进本页；卡面只沿用 140 : 89 的比例关系，不标实际尺寸。
- 页尾的「自测 3 题」「相关主题」仍由路由外壳追加，本页只标位置；不接管题目、判分或链接。

---

## 2. 设计方向：卡片校样单

### 2.1 一句话

**把「必备信息」从定义表变成一张可核对的卡面，把「设计建议」从 bullet 变成四道工序。**

### 2.2 三段读法

1. **看卡**：`01 卡面剖面` 先给一张 140 : 89 的横版卡面，四个编号区把「双方呼号 / 通联确认 / 操作员信息 / 签名」
   放回它们该在的位置；卡面外有裁切线、顶部刻度与 `QSL` 水印。
2. **对清单**：`02 必备信息` 的 4 行逐字照录名称与说明，编号与卡面区一一对应；指针悬停时卡面对应区描边。
3. **过四关**：`03 设计四关` 按 `05 读 → 06 画 → 07 写 → 08 印` 排列四条建议；`04 页尾位置` 只标外壳块。

### 2.3 视觉母题

**印前校样（prepress proof）**：纸张、裁切线、刻度、印章、编号与墨色。它不是装饰性的「复古」，而是把 QSL 卡片
这个**实物**放回界面：纸色在暗色控制台里形成唯一的暖色面，卡面文字用墨色而不是界面文字色；裁切线只画四角，
刻度只画 21 根短线，不标尺寸；印章只出现一次，不重复成贴纸墙。

### 2.4 为什么不是别的方向

| 方向 | 为什么不选 |
| --- | --- |
| 继续做两张文字卡，只换 token | 无法回答「四条必备在卡上放哪」，浪费了「卡片设计」这一页名 |
| 直接复用 `/qsl-designer` 的模板预览 | 那是设计器的功能（模板 / 呼号 / 导出），本页没有这些输入与数据；搬过来等于新增能力 |
| 做一张可编辑的卡面 | 同上：输入、预览、导出都是新功能，且需要 station-info / logbook 数据 |
| 做「卡片尺寸 / 纸张 / 印刷」长文 | 本页没有尺寸、纸张、印刷参数的正文；会凭空造内容 |
| 把四条建议做成 2 × 2 卡片 | 四条建议有先后（读 → 画 → 写 → 印），2 × 2 会暗示它们是四个并列类别；竖轨更准确 |

---

## 3. 版式与模块

### 3.1 页面骨架

```
页头（REFERENCE / QSL CARD · 标题 · 4+4 计数 · 副标题 · 读法 · 校样章 · 两张 Tag）
  ↓
校样目录（01 卡面剖面 · 02 必备信息 · 03 设计四关 · 04 页尾位置）
  ↓
┌──────────────────────────┬──────────────────────────┐
│ 01 卡面剖面              │ 02 必备信息              │
│ 刻度 / 裁切线 / 卡面     │ 01 双方呼号 + 说明       │
│ 四区 + 水印 + 图注       │ 02 通联确认 + 说明       │
│ 卡脚注                   │ 03 操作员信息 + 说明     │
│                          │ 04 签名 + 说明           │
└──────────────────────────┴──────────────────────────┘
  ↓
03 设计四关（05 读 / 06 画 / 07 写 / 08 印 · 竖轨 + 右侧读法）
  ↓
04 页尾位置（自测 3 题 / 相关主题 3 条 · 路由外壳）
  ↓
版式矩阵 / 数据契约 / 族级参考（设计板专用）
```

- 版心沿用 `.s9-page`（`--page-max: 1200px`），页面里不写宽度容器。
- 桌面 `01` / `02` 是 `7fr / 5fr` 双栏；≤1024 单栏堆叠；≤720 卡面保持横版、清单在下。
- 所有面板都是 `.s9-panel` + `F.panelHead`；没有第二套卡片容器。

### 3.2 页头与校样章

**桌面（≥1025）**

- 左：`REFERENCE / QSL CARD` 10px 等宽 kicker；标题 40px（`--font-display`，CJK 900）；同行右侧
  `4 必备 · 4 建议 · 8 项校样` 12px 等宽读数；下一行副标题「必备信息与设计建议」14px + 「看设计四关 →」12px 下划线链接；
  再下一行读法「01–04 看卡面四区，05–08 过四道设计关」12px 次要色。
- 右：118 × 128 的校样章（虚线描边、`--surface-2` 底、轻微 -2° 旋转、`--shadow-pop-sm`）：`QSL` 26px 行动色、
  `CARD / BRIEF` 15px display、`04 + 04` 10px 等宽；下方两枚 Tag：`STATIC · 编译期`、`SIG · TOOLS`（蓝）。
- 校样章是**装饰性示意**，`aria-hidden="true"`；4 / 4 / 8 的读数在标题行可读，不依赖印章。

**窄屏（≤720）**

- 页头纵向排列；印章退场，Tag 行保留在副标题/读法下方；标题 28px，≤480 26px。
- 「看设计四关」链接保留，点击同样走 `qslc-jump`。

### 3.3 校样目录

- 一条 `.s9-panel`，左侧 `校样目录 / BRIEF INDEX` 12px 标签，右侧 4 个等宽锚点：
  `01 卡面剖面 · 4 区`、`02 必备信息 · 4 项`、`03 设计四关 · 4 条`、`04 页尾位置 · 2 块`。
- 每行 `<a href="#…">` + `data-act="qslc-jump"`；点击平滑滚动、目标面板 `data-on="1"` 描边 2 秒、
  行 `aria-current="location"`；目标 `tabindex="-1"` 接收焦点。
- 目录不是筛选：不隐藏任何内容、不改计数、不写 URL；刷新回到页首。
- 桌面单行；721–1024 折成 **2 × 2**（标签在上，计数保留）；≤720 折成 **4 列**（编号与计数隐藏，只留 12px 名称）；
  ≤480 行内边距收紧，保证 360px 下 4 个四字名称不省略。

### 3.4 01 卡面剖面（CARD FACE）

**面板头**：`01 · 卡面剖面 / CARD FACE` · 右侧 `横版示意 · 非实际尺寸`。

**刻度与裁切线**

- 卡面上方一条等宽刻度：左右 `TRIM` / `FRONT` 9px 等宽英文，中间 21 根短线（每 5 根加高），只用 `--line` / `--line-strong`。
- 卡面四角外侧各一个 12 × 12 的 L 形裁切线，颜色 `--qslc-line`；纯装饰，`aria-hidden`。
- 不标 140 × 89 或任何毫米数；「非实际尺寸」写在面板头，避免把示意当规格。

**卡面本体（桌面 559 × 355，比例 140 : 89）**

- `.s9-qslc-paper`：`--qslc-paper` 纸色、1px `--qslc-line` 边、`--r1` 圆角、`--shadow-pop-sm`；
  背景是 12px 点阵（`--qslc-dot`）；右下角一个 `QSL` 大字水印（`--qslc-ghost`，`aria-hidden`）。
- 网格三行：
  - 第一行 `call call`：`01 双方呼号` 通栏；
  - 第二行 `qso operator`：`02 通联确认` 左、`03 操作员信息` 右；
  - 第三行 `sign sign`：`04 签名` 通栏。
- 每个区：虚线框、左上 13px 粗体区名、右侧 9px 等宽英文微标签、右上 20px 行动色圆点编号（`--on-accent` 数字）。
- 填写位只从说明里摘词：
  - `01`：本台 / 对方两条下划线；
  - `02`：日期 / 时间 / 频率 / 模式 / 信号报告五格（桌面五列，窄屏隐藏）；
  - `03`：姓名 / QTH / 设备三格；
  - `04`：签名线 + 「签名确认」。
- 图注 12px：「卡面示意 · 四区对应 01–04；背面另留填写 / 邮票 / 回邮位（见 07）。」
- 卡脚注 12px：「本页只标位置，不定配色与实际尺寸；卡面是实物，纸色不跟界面主题反转。」
- 悬停呼应：`.s9-qslc-map:has(.s9-qslc-req[data-zone='x']:hover) .s9-qslc-zone[data-zone='x']` 给虚线行动色描边；
  只在 `@media (hover: hover)` 下生效，不改变布局与内容。

**窄屏**

- 卡面保持横版（不改成竖版四段），只留四个区名与编号；填写位、英文微标签、签名线隐藏，细节由下方清单承担。
- 390 预览卡面 282 × 179；360 实机 226 × 160（`min-height: 160px`，给英文长词两行的高度）；右栏比例改为 `1.1fr / .9fr`，避免「操作员信息」换行；
  ≤480 左右区等宽（1fr / 1fr），编号保留，区名 13px 不被挤出。
- 卡脚注、图注在 ≤720 只保留图注；卡脚注是设计板注释，窄屏不占高度。

### 3.5 02 必备信息（REQUIRED）

- 面板头：`02 · 必备信息 / REQUIRED` · 右侧 `4 项 · 逐条照录`。
- 4 行 `.s9-qslc-req`，每行：
  - 26 × 26 的编号框（`--line-strong` 边、`--accent-ink` 数字）；
  - 15px 名称 + 9px 等宽英文（CALLSIGNS / QSO / OPERATOR / SIGNATURE）；
  - 13px 说明，次要色，1.55 行高。
- 行高由面板高度平分（桌面 `flex: 1` + 垂直居中），与左栏卡面底边对齐；行间 1px `--line`。
- 行右侧 9px 等宽位置标签 `TOP / MID-L / MID-R / BOTTOM`（≤720 隐藏），对应卡面四区，只服务扫读。
- 悬停行底色 `--surface-2`，并触发卡面对应区描边；这不是选中态，不写 `aria-selected` / `aria-pressed`。
- 脚注：「四项都是印刷内容，不是页内操作；指针悬停时卡面对应区会描边呼应。」（≤720 隐藏，属设计板注释）
- 没有筛选、排序、勾选、详情或复制；4 行就是全部。

### 3.6 03 设计四关（FOUR PASSES）

- 面板头：`03 · 设计四关 / FOUR PASSES` · 右侧 `05–08 · 4 条建议`。
- 主体两栏：左 `minmax(0,1fr)` 竖轨，右 240px 读法栏。
- 竖轨：容器左侧 18px，1px `--line-strong` 竖线从第一节点到最后一节点；每行左侧 9px 空心行动色圆点；
  行网格 `36px 58px minmax(0,1fr)`：编号 `05–08` / 标签 `读 / 画 / 写 / 印` + 9px 等宽 `READ / ART / FILL / PRINT` / 14px 原文。
- 四条原文逐字照录；`读 / 画 / 写 / 印` 是呈现派生标签（从原句摘出），不作为业务分类。
- 右侧读法栏：`PASS 01` 蓝 Tag、12px「先能一眼读到，再谈画面；最后才落到纸张与印制。」、
  32px 行动色短线、12px 等宽 `READ → ART → FILL → PRINT`；桌面垂直居中。
- 脚注：「四条建议按读 → 画 → 写 → 印排列；标签只服务扫读，原句逐字照录。」
- ≤720：侧栏、脚注隐藏，竖轨保留；行网格 `28px 46px 1fr`，原文 13px。

### 3.7 04 页尾位置（AFTER）

- 面板头：`04 · 页尾位置 / AFTER` · 右侧 `路由外壳 · 行为不变`。
- 两格：
  - `01 自测 3 题`：按 `/qsl-card → 操作` 从 A 类题库抽 3 题；即时判分 / 换一组。本板只标位置。
  - `02 相关主题`：电子 QSL / 通联日志 / DX 奖状；跳转后离开本页。本板只标位置。
- 脚注：「页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。」
- 这一块**不是新功能**：产品页本来就由外壳追加这两块；这里只是把位置画出来，并明确它不属于本页契约。

### 3.8 设计板专用面板

- **版式矩阵 / LAYOUTS**：三张线框 `≥1024` / `720–1023` / `<720`，用纸色块与线条示意卡面、清单、四关的堆叠关系；
  每张附一句行为说明。只作设计板参考，不是产品页面内容。
- **数据契约 / DATA CONTRACT**：9 行表，逐项登记页面元数据、4 条必备 × 2、4 条建议、卡面示意、01–08 编号、
  页尾自测、相关主题、空态策略、写入边界；脚注说明静态常量恒非空、没有加载 / 空 / 错误态。
- **族级参考 / FAMILY REFERENCE · F-REF**：共享骨架、组件规范、差异清单、覆盖路由四行；
  明确「族级矩阵只作组件契约参考，不作为页面覆盖口径」。

### 3.9 响应式与手机预览

| 档位 | 页头 | 目录 | 卡面 | 必备 | 四关 | 页尾 |
| --- | --- | --- | --- | --- | --- | --- |
| ≥1025 | 左右分栏 + 印章 | 单行 4 项 | 7fr，559 × 355 | 5fr，4 行平分 | 双栏 | 两格 |
| 721–1024 | 纵排，校样章落读法下方左对齐（产品同步；见 §10） | 2 × 2，标签在上 | 单栏，铺满整宽、按 140:89 等比变高（见 §10 R-01） | 单栏 | 单栏 + 侧栏在下 | 两格 |
| ≤720 | 纵向，印章退场 | 4 列，计数隐藏 | 横版 140 : 89，只留区名 | 单栏，行紧凑 | 单栏，侧栏隐藏 | 单列 |
| ≤480 | 标题 26px | 4 列，内边距 2px | 编号保留，左右区等宽 | 面板头两行 | 编号 28px | 单列 |

- 设计板手机预览（`#board[data-view='mobile']`）与 `@media` 双份规则：390 预览按 28px 标题、单行面板头与显示区编号；
  真机 ≤480 另有 26px 标题、两行面板头、左右区等宽的兜底（预览不触发，避免评审时误读为内容缺失）。
- 360 实机实测：`pageW 310 / pageScrollW 308`，无横向溢出；卡面 226 × 160（中文区名单行，英文长词可两行）；目录 4 列各 55.5px，
  名称 48px 不省略。

---

## 4. 功能模块对照（现有 → 新设计）

### 4.0 功能覆盖矩阵

| 现有能力 | 旧呈现 | 新呈现 | 数据 / 状态 |
| --- | --- | --- | --- |
| 页头标题 / 副标题 | `KnowledgePage` 标题 + 副标题 | 同文案 + 4 / 4 / 8 计数 + 读法 + 标签 + 校样章 | 计数由数组长度派生 |
| 4 条必备信息 | `ConceptsSection` 两列定义 | 01 卡面四区 + 02 四行图例，编号对应 | 12 段原文逐字照录 |
| 4 条设计建议 | `BulletSection` 4 条 bullet | 03 四关竖轨，05–08 编号 + 读 / 画 / 写 / 印 | 12 段原文逐字照录 |
| 页内导航 | 无 | 4 项校样目录 + 锚点 + 2 秒描边 | 只改滚动 / 焦点，不写 URL |
| 页尾自测 | 外壳 `TopicQuiz` | 04 页尾位置标注「自测 3 题」 | 行为不变，不属于本页契约 |
| 页尾相关 | 外壳 `RelatedTopics` | 04 页尾位置标注「相关主题 3 条」 | 行为不变，不属于本页契约 |
| 空 / 加载 / 错误 | 无 | 无；静态常量恒非空 | 不画骨架，不造空态 |
| 存储 / 请求 | 无 | 无；只挂知识库词典拉取 | 不写 URL / 不落盘 / 不发请求 |

### 4.1 逐项说明

- **页头**：旧页只有标题、副标题和一张「知识库」面包屑；新页把头信息收成「身份 + 读数 + 读法 + 印章 + 签名」五件，
  但不新增按钮。`4 必备 · 4 建议 · 8 项校样` 由 `QSL_REQUIRED.length` / `QSL_DESIGN_TIPS.length` 派生。
- **必备信息**：旧页两列定义能读，但不能「照卡核对」；新页把同一组名称 / 说明拆成「卡面区 + 图例行」两种视角，
  行顺序与卡面编号严格一致。说明文字一个字不改。
- **设计建议**：旧页 4 条 bullet 等权；新页给 05–08 编号与工序标签，但仍按 core 顺序逐条照录。标签不进入数据契约，
  也不改变任何一条建议的措辞。
- **页内索引**：旧页没有；新页 4 个锚点。索引不是筛选，不改变集合；`aria-current` 只表示当前跳转目标，2 秒后清除。
- **页尾**：旧页由外壳追加；新页只在设计板上标出位置，产品行为完全不变。题目与链接不复制进本页。
- **状态**：本页没有可点条目产生的选中 / 展开 / 收藏 / 判分状态；唯一的临时状态是锚点高亮（2 秒），
  以及指针悬停的卡面描边（CSS 增强）。两者都不落盘、不写 URL。

---

## 5. 视觉样式说明

### 5.1 颜色与 token

**纸色（本页唯一例外）**：卡面是印刷实物，不能跟着界面主题反转。6 个 token 定义在 `tokens.css` 的 `:root` 与
`html[data-theme='light']` 块，**只被 `.s9-qslc-page` 使用**：

| token | 暗色 | 亮色 | 用途 |
| --- | --- | --- | --- |
| `--qslc-paper` | `#f2ecdd` | `#fcf7ec` | 卡面纸底 |
| `--qslc-ink` | `#211b12` | `#1c1812` | 卡面正文 / 区名 |
| `--qslc-ink-soft` | `#6b5e49` | `#5e5340` | 填写位 / 微标签 |
| `--qslc-line` | `rgba(33,27,18,.22)` | `rgba(28,24,18,.2)` | 虚线区框 / 裁切线 |
| `--qslc-dot` | `rgba(33,27,18,.07)` | `rgba(28,24,18,.06)` | 卡面点阵 |
| `--qslc-ghost` | `rgba(33,27,18,.06)` | `rgba(28,24,18,.05)` | `QSL` 水印 |

实测对比度：暗色墨 / 纸 **14.48:1**、淡墨 **5.36:1**；亮色墨 / 纸 **16.53:1**、淡墨 **7.05:1**；
行动色 / 纸 2.41:1，因此**纸面上不把行动色用于文字**——编号圆点是行动色底 + `--on-accent` 字（7.03:1），
虚线描边只作装饰。界面层仍用通用 token：`--surface` 面板、`--muted` 次要文字（6.24:1）、`--fg` 正文（17.66:1）、
`--accent` / `--blue` / `--green` 状态色只出现在 Tag 与徽章。

**层级**：所有容器只有一层 `border`；面板靠 `--surface` / `--surface-2` 与 `--line` 分层。卡面是唯一的大色块，
用它承担页面焦点，不再给卡面外套第二层描边。

### 5.2 字体与数字

- 显示字体：`--font-display`（Bricolage + CJK 900）用于页面标题、印章 `CARD / BRIEF`、`QSL` 水印。
- 正文：`--font`；卡面区名 13px / 700，图例名称 15px / 600，说明 13px，四关原文 14px。
- 等宽：`--font-mono` + `tabular-nums` 用于 4 / 4 / 8 计数、01–08 编号、`TRIM` / `FRONT`、英文微标签、`READ → ART → FILL → PRINT`。
- 中文下限 12px：卡面填写位 12px、区名 13px（≤720 12px；≤480 左右区等宽后保持 13px）、索引名称 13px（≤720 12px）；9–10px 只给纯英文 / 数字微标签。
  设计板 `S9.enforceMinFont()` 会把通用 Tag / Badge 里的 10px 中文兜底到 12px（本页桌面 29 个节点、手机预览 36 个），
  卡面标签本身 CSS 已 ≥12px，不依赖兜底。

### 5.3 图标与图形

- 唯一的语义图标是「看设计四关」后的 `chevron`（`F.iconSvg`，14px `.s9-ico-inline`）。
- 裁切线、刻度、区框、签名线、点阵、水印全部用 CSS 绘制；不使用字符箭头、emoji 或图标字体。
- 区编号是文本 `01–04`，不是图标；圆点用 `border-radius: 50%`。
- 印章是装饰性示意（`aria-hidden`），不承担读数；读屏用户从标题行的 4 / 4 / 8 得到同样信息。

### 5.4 动效

- 锚点跳转：`scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth' })`；目标面板 `data-on="1"` 描边 2 秒
  （`S9.motion.bubble`），`aria-current` 同步；REDUCE 下立即跳转、无动画。
- 悬停：索引行、图例行底色 180ms（`--dur`）；卡面区描边无过渡时长，避免「呼吸」错觉。
- 没有循环动画、没有逐帧布局、没有视差；卡面水印是静态文本。
- 不新增 `@keyframes`，不写裸毫秒；所有时长取 `--dur` / `S9.motion`。

### 5.5 无障碍

- 卡面 `<figure>` + `<figcaption>`；卡面容器 `role="group" aria-label="QSL 卡面示意：四个必备信息区"`，
  四个区名是真实文本，读屏可读；点阵、水印、裁切线、刻度、印章 `aria-hidden="true"`。
- 4 个索引链接有可见文字与 `href` 回退；点击后目标 `tabindex="-1"` 接收焦点；当前目标 `aria-current="location"`。
- 必备信息是静态列表，不做 `role="listbox"` / `aria-selected`；悬停描边不产生 ARIA 状态。
- 页尾两块是设计板注释，不是控件；产品页的题与链接由外壳提供自己的语义。
- 键盘：Tab 依次经过 4 个索引链接；Enter 触发跳转；焦点环走全局 2px 虚线规则；没有自定义键盘陷阱。
- 触控：索引行高度 ≥30px；页头「看设计四关」链接 ≥24px；卡面与清单不是控件；无小于 24px 的可点目标。

---

## 6. 与旧页面的差异

| # | 旧页面 | 新设计 | 收益 |
| --- | --- | --- | --- |
| D1 | 页头 = 标题 + 副标题 | 标题 + 4 / 4 / 8 计数 + 读法 + 标签 + 校样章 | 一眼知道本页规模与静态属性 |
| D2 | 必备信息 = 两列定义 | 140 : 89 卡面四区 + 编号图例 | 把「必须印什么」放回卡片位置 |
| D3 | 设计建议 = 4 条 bullet | 05–08 竖轨 + 读 / 画 / 写 / 印 | 四条不同工序有了顺序与层级 |
| D4 | 没有页内导航 | 4 项校样目录 + 锚点 + 2 秒描边 | 卡面与建议之间可来回 |
| D5 | 没有视觉母题 | 纸色卡面 + 裁切线 + 刻度 + 水印 + 印章 | 「QSL 卡」成为页面识别 |
| D6 | 移动端两列叠一列 | 横版卡面（只留区名）+ 紧凑清单 + 4 列目录 | 首屏能看见卡，不再只是长文 |
| D7 | 页尾两块与正文同权 | 04 页尾位置明确标注「路由外壳 · 行为不变」 | 不把外壳块误读成本页功能 |
| D8 | 12 段原文无编号 | 01–08 一条校样线 | 「逐条核对」有了可引用的编号 |
| D9 | 无悬停呼应 | 悬停图例行 → 卡面区描边 | 文字与空间位置建立联系 |
| D10 | 页面正文 588px（桌面） | 1,341px（桌面，含页尾位置） | 多出 509px 卡面剖面 + 337px 四关；这是设计代价，不是空白 |

**明确保留不动的行为**：4 条必备与 4 条建议的文案、顺序、分组；知识库词典拉取；页尾自测 3 题与相关主题 3 条；
不写 URL / 不落盘 / 不发请求；像素风与现代风产品页均未改。

---

## 7. 设计板落点与验证

### 7.1 文件清单

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_qsl_card.js` | 7 行骨架板 → 页面级板（数据快照、卡面、清单、四关、页尾、版式 / 契约 / 族级） |
| `docs/design/modern/s9/style/page-specific.css` | 追加 `.s9-qslc-*` 段（页头 / 目录 / 卡面 / 清单 / 四关 / 页尾 / 线框 / 表格 / 断点） |
| `docs/design/modern/s9/style/tokens.css` | 新增 6 个 `--qslc-*` 纸色 token（暗 / 亮两套） |
| `docs/design/modern/s9/src/runtime/actions.js` | 新增 `qslc-jump`：锚点、短暂描边、焦点、`aria-current` |
| `docs/design/modern/s9/src/core.js` | 新增 `ROUTE_DATA_OVERRIDES['/qsl-card']`（来源 / 可得 / 空态 / 部件 / 写入边界） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_qsl_card`；`PG_SIG_OVERRIDES` 加 `/qsl-card: 'tools'` |
| `docs/design/modern/s9-console-page-coverage.md` | 计数与 §6 行：骨架板 → 页面级板（原位重画）、`OVR-/qsl-card` |
| `docs/README.md` | 本文件索引行 |
| `docs/design/modern/s9-console-design.html` | **不改**：`pg_qsl_card.js` 已在装配列表；不新增文件 |

### 7.2 运行时与内容核对

- `S9.pages.length = 198`；本页落板时 `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`（本页 +1；同期 `/eqsl`、`/emcomm` 已由其他改动提升）。之后并行改动继续提升其他页（撰写时 186 / 0）；最终以计数为准。
- `S9.pages.find(x => x.id === 'pg_qsl_card')` → `route: '/qsl-card'`、`sig: 'tools'`、`level: 'page'`、`key: 'operating'`。
- `S9.routeDataContract('/qsl-card', 'operating').availability` → `编译期静态数据 · 本地可得；页尾自测读本地题库`。
- 12 段正文逐字命中：4 名称 + 4 说明 + 4 建议；卡面填写位只从说明摘词（本台 / 对方 / 日期 / 时间 / 频率 / 模式 / 信号报告 / 姓名 / QTH / 设备 / 签名确认）。
- 页面无 `fetch` / `localStorage` / `history` 调用；设计板只读常量。

### 7.3 响应式与对比度实测

**旧页（现代风，Chromium / 1440×1000 / 390×844）**

| 口径 | 1440×1000 | 390×844 |
| --- | --- | --- |
| 文档高 | 1,866px | 2,351px |
| 页头标题 y | 81 | 77 |
| 必备信息 y | 174 | 154 |
| 设计建议 y | 451 | 540 |
| 建议结束 | 669 | 780 |
| 自测 3 题 y | 744 | 831 |

**新设计板（`#/pg_qsl_card`）**

| 口径 | 桌面 1440 | 手机预览 390 |
| --- | --- | --- |
| 页头 y | 254 | 73 |
| 目录底 | 496 | 334 |
| 卡面 + 必备 | 514–1,024 | 346–971 |
| 设计四关 | 1,042–1,379 | 983–1,325 |
| 页尾位置 | 1,397–1,595 | 1,337–1,641 |
| 页头→页尾 | **1,341px** | **1,568px** |
| 卡面尺寸 | 559 × 355 | 282 × 179 |
| 设计板整页 | 2,645px | 4,106px（含版式 / 契约 / 族级） |
| 横向溢出 | 无 | 无 |

- 360 实机：页面 310 × 自动，`pageScrollW 308`；卡面 226 × 160；目录 4 列 55.5px，名称 48px 不省略；面板头两行。
- 亮色主题：纸 `#fcf7ec`、墨 `#1c1812`、淡墨 `#5e5340`；暗色：纸 `#f2ecdd`、墨 `#211b12`、淡墨 `#6b5e49`。
- `#board[data-small-cjk]`：桌面 29 / 手机预览 36；均来自通用 Tag / Badge 的 10px 中文兜底，不是卡面区名（卡面 13 / 12px）。
- 控制台 `0 errors` / `0 pageerror`；锚点跳转后 `scrollTop 982`、目标顶 60、焦点在目标面板、`aria-current="location"`。

### 7.4 可复核的验收步骤

```bash
# 1) 语法
node --check docs/design/modern/s9/src/pages/pg_qsl_card.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
node --check docs/design/modern/s9/src/runtime/actions.js

# 2) 起静态服务（仓库根）
python3 -m http.server 8765
# 打开 http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_qsl_card

# 3) 运行时计数与契约（浏览器控制台）
# S9.pages.length === 198
# S9.PAGE_LEVEL_COUNT === 128（本页落板时；之后并行提升，以当前值为准）
# S9.SKELETON_COUNT === 58（本页落板时；之后并行提升，以当前值为准）
# S9.pages.find(x => x.id === 'pg_qsl_card').sig === 'tools'
# S9.routeDataContract('/qsl-card', 'operating').availability
```

- 1440 / 1024 / 720 / 480 / 390 / 360 六档检查：无横向滚动；卡面四区在 ≥721 保持横版，≤720 只留区名；目录 4 列在 360 不省略。
- 点击 4 个目录项：滚动到对应面板、目标描边、焦点进入、`aria-current` 2 秒后清除；Esc 不涉及（无弹层）。
- 切亮 / 暗主题：纸色更换、卡面文字对比度不降；切主题不重建板。
- 键盘 Tab：4 个索引链接依次获得焦点；Enter 跳转。

### 7.5 若落地为产品的词条边界

设计板是中文原型；正文 12 段继续走知识库词典（`data/knowledge-i18n/{en,es}/qsl_card.json`），
新增的界面文案则要按 `docs/data/i18n.md` 补 zh / en / es 三份词条：`REFERENCE / QSL CARD`、校样目录 / BRIEF INDEX、
卡面剖面 / CARD FACE、必备信息 / REQUIRED、设计四关 / FOUR PASSES、页尾位置 / AFTER、读 / 画 / 写 / 印、
本台 / 对方 / 日期 / 时间 / 频率 / 模式 / 信号报告 / 姓名 / QTH / 设备 / 签名确认、四区说明与页脚注。
这些是**呈现文案**，不新增业务字段；卡面英文微标签（CALLSIGNS / QSO / OPERATOR / SIGNATURE / READ / ART / FILL / PRINT）
是设计板固定英文，不进入词典。落地时中文标签仍须 ≥12px，英文长词在窄屏允许两行，卡面不裁切。

### 7.6 复跑命令

```bash
cd docs/design/modern/s9
find src -name '*.js' -print0 | xargs -0 -n 1 node --check
cd ../../..
python3 -m http.server 8765
open 'http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_qsl_card'
```

---

## 8. 验收清单

- [x] 页面级板：`pg_qsl_card` 渲染出非空 `.s9-page`，控制台 `0 errors` / `0 pageerror`。
- [x] 计数：`S9.pages.length = 198`；本页落板时 128 / 58，之后并行提升持续变化，以当前 `PAGE_LEVEL_COUNT` / `SKELETON_COUNT` 为准；本页 `sig = tools`、`level = page`。
- [x] 数据契约：`OVR-/qsl-card` 登记 4 条必备 × 2 + 4 条建议 + 卡面示意 + 页尾外壳；空态 / 写入边界明确。
- [x] 12 段原文逐字照录；卡面填写位只从说明摘词；01–08 编号与读 / 画 / 写 / 印标注为派生。
- [x] 能力边界：无输入、筛选、详情、编辑、打印、导出、收藏、判分、存储、请求；页尾行为不变。
- [x] 版式：1440 / 1024 / 720 / 480 / 390 / 360 六档无横向滚动；≤720 卡面横版只留区名；≤480 面板头两行。
- [x] 交互：4 个锚点平滑滚动、2 秒描边、焦点进入、`aria-current`；REDUCE 立即跳转。
- [x] 主题：暗 / 亮纸色与墨色正确；卡面墨 / 纸 14.48 / 16.53，淡墨 5.36 / 7.05。
- [x] 无障碍：卡面 `role="group"` + 文本区名；装饰 `aria-hidden`；索引链接有 `href` 回退；无焦点陷阱。
- [x] 文档：覆盖矩阵行与计数同步；README 索引行；本文件。
- [x] 产品页未改：`crates/app/src/pages/qsl_card.rs` 仍是两个 `KnowledgePage` 区块。

---

## 9. 附录：原文与派生口径

### 9.1 12 段原文（逐字）

**必备信息（4 × 2）**

| # | 名称 | 说明 |
| --- | --- | --- |
| 01 | 双方呼号 | 本台呼号与对方呼号（正反面均可）。 |
| 02 | 通联确认 | 日期、时间、频率、模式、信号报告。 |
| 03 | 操作员信息 | 操作员姓名、QTH、设备。 |
| 04 | 签名 | 操作员签名确认。 |

**设计建议（4 条）**

| # | 原文 |
| --- | --- |
| 05 | 突出呼号，正反面信息清晰、易读。 |
| 06 | 正面可用本地风光、设备照片或个性化设计。 |
| 07 | 留出填写区域与贴邮票/回邮位置。 |
| 08 | 批量打印或在线定制（如 Gennady/UX5UO 等专业打印服务）。 |

### 9.2 呈现派生 / 示意清单

| 派生项 | 来源 | 边界 |
| --- | --- | --- |
| 卡面四区 `01–04` | 4 条必备信息的名称 | 只决定位置与编号，不新增字段 |
| 填写位「本台 / 对方」「日期 / 时间 / 频率 / 模式 / 信号报告」「姓名 / QTH / 设备」「签名确认」 | 各条说明的拆词 | 不新增内容；原文整句仍在上表 |
| `TOP / MID-L / MID-R / BOTTOM` | 卡面四区的位置 | 只作扫读标签，不新增字段；≤720 隐藏 |
| `读 / 画 / 写 / 印` | 4 条建议的句意摘词 | 只作扫读标签，不是业务分类 |
| `05–08` | 4 条建议的顺序 | 与 01–04 连成一条校样线 |
| 卡面 140 : 89 比例 | QSL 卡片常见横版比例（core `CARD_MM` 的同比例） | 页面不写实际毫米数；面板头标「非实际尺寸」 |
| 裁切线 / 刻度 / 水印 / 印章 | 印前校样母题 | 纯装饰，`aria-hidden`；不承担读数 |
| 卡面纸色 / 墨色 | 实物纸张的视觉表达 | 本页唯一颜色例外，6 个 `--qslc-*` token，不进入其它页面 |
| 右侧读法短句「先能一眼读到…」 | 设计板读法提示 | 不属于 12 段正文；落地时可删，不改变四条建议 |
| 悬停描边 | 清单与卡面的空间对应 | 只在 `hover: hover` 下出现；不产生状态、不落盘 |

### 9.3 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路径 / 标题 | `/qsl-card` · 「QSL 卡片设计速查」 |
| 族 / 分组 | `operating`（版式 `log`）/「通联 · 活动」 |
| 产品签名 | `PageSignature::Tools` |
| 设计板签名 | `tools`（`PG_SIG_OVERRIDES`） |
| 数据来源 | `ham_web_core::qsl_card::{QSL_REQUIRED, QSL_DESIGN_TIPS}` · `data/knowledge-i18n/{en,es}/qsl_card.json` · `topic_quiz::TOPIC_TOPS` · `related::RELATED` |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态 | 常量恒非空（`qsl_card_data_populated`）；本页无加载 / 错误 / 空态 |
| 写入边界 | 不写 URL / 不落盘 / 不发请求；只挂知识库词典拉取 |
| 页尾 | 自测 3 题 + 相关主题 3 条，由 `main_content.rs` 追加，不属于本页数据契约 |

<a id="landing"></a>
## 10. 产品落地记录（2027-01-01）

现代风 `/qsl-card` 已按本方案落成 S9「卡面校样单」（CARD BRIEF）：页头（眉标 `REFERENCE / QSL CARD` / 30px 标题「QSL 卡片设计速查」+ 3 组派生计数 `4 必备 · 4 建议 · 8 项校样` / 副标题 / 读法与「看设计四关」跳转链接 / 118×128 校样章）→ 3 项校样目录（01 卡面剖面 `4 个区` / 02 必备信息 `4 项` / 03 设计四关 `4 条`）→ 01 卡面剖面（刻度 / 裁切线 / 140:89 纸面四区）+ 02 必备信息（7:5 双栏）→（首帧后）03 设计四关（05–08 竖轨 + 读法栏）。像素风保留旧版两个 `KnowledgePage` 区块（`pages/qsl_card/pixel.rs`）。页面没有输入 / 搜索 / 筛选 / 存储 / 请求；页尾「自测 3 题」与「相关主题 3 条」仍由路由外壳追加；设计板专用的版式矩阵 / 数据契约 / 族级参考 / 04 页尾位置面板、页头签名徽标（`STATIC · 编译期` / `SIG · TOOLS`）与设计期脚注不进产品页。

- **页面拆分**：`crates/app/src/pages/qsl_card.rs` 拆成 `pages/qsl_card/mod.rs` + `pixel.rs`（旧版两区块原样保留）+ `modern/` 14 个文件（`mod.rs` / `page.rs` / `head.rs` / `stamp.rs` / `index.rs` / `card_panel.rs` / `ruler.rs` / `zone.rs` / `required_panel.rs` / `req_row.rs` / `passes_panel.rs` / `pass_row.rs` / `passes_side.rs` / `labels.rs` + `tests.rs`）。现代风自带页头（不经 `KnowledgePage`），知识库词典在现代分支挂一次 `data::use_knowledge_i18n()`。
- **页面文案清理**：删除设计板专用面板（版式矩阵 / 数据契约 / 族级参考 / 04 页尾位置）、页头签名徽标与两条设计期脚注（卡面脚注、四关的「标签只服务扫读，原句逐字照录」）；面板 meta 只留可读计数与用途（01 `横版示意 · 非实际尺寸`、02 `4 项`、03 `05–08 · 4 条建议`）；脚注只留读者提示（悬停行时卡面对应区描边、四条建议按读 → 画 → 写 → 印排列）；读法句、图注与侧栏读法句改写为读者语言（不写「逐字照录 / 呈现派生 / core」）；索引去掉设计板专用的 `04 页尾位置 · 2 块`，只留 3 项锚点。
- **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 副标题 / 读法与跳转链接；计数走 `InstrumentCounts::Groups`（`4 必备` / `4 建议` / `8 项校样`，由 core 集合长度派生），直接参与标题行弹性布局（不独占整行，窄屏折行）；右栏 `md-qslc-head-side` 只放装饰性校样章（118×128、虚线描边、`-2°`、底行 `04 + 04` 由 core 计数派生，`aria-hidden`）；校样章左右各留 4px 让旋转后的角落在页头内（不撑出横向溢出）；`<1024` 校样章落到读法之后左对齐（`grid-row: 5`），`<720` 与页头动作区一起收起。
- **校样目录**：`<nav class="md-panel md-panel-flush md-qslc-index" aria-label>` + 3 项 `<a href="#…">`（`aria-controls` + 普通左键拦截）；点击调 `util::jump_to_marked_section_plain`（无吸顶索引条，目标只让出顶栏高度），目标面板与索引行 `data-on="1"`、索引行 `aria-current="location"`、焦点交给目标（`tabindex="-1"`），2 秒后由 `HighlightTimer` 清除；不写 URL hash。页头「看设计四关」走同一跳转并点亮索引第 3 行；若目标还在 `Deferred` 里（首帧点击），按帧补跳（最多 30 帧，约 0.5 秒）直到面板挂上。目录在所有宽度都是 3 列；`<1024` 名称即可折行（3 列比设计板 2×2 窄，en / es 长词不被省略号截断），`<720` 编号与计数隐藏。
- **01 卡面剖面**：`ModernPanel` `flush` 正文；`<figure>` + `<figcaption>`，纸面 `role="group"` + `aria-label`（`knowledge.qslc-card-aria`），四区名是真实文本（`kt_tracked`），水印 / 刻度 / 裁切线 / 编号 `aria-hidden`；卡面四区（编号 / 英文微标签 / 位置 / 填写位摘词）由 core `QSL_ZONE_META` 派生，填写位词走映射表复用既有词条（`log.home` / `morse.their-call` / `log.date` / `log.time` / `contest.freq` / `log.mode` / `exam.signal-report` / `radio.name` / `radio.qth` / `log.rig`）与新增 `knowledge.qslc-field-sign`；卡面纸色走 `tokens.css` 新增 6 个 `--md-qslc-*`（亮 / 暗各一套）：暗色纸 `#f2ecdd`、墨 `#211b12`、淡墨 `#6b5e49`，亮色纸 `#fcf7ec`、墨 `#1c1812`、淡墨 `#5e5340`；刻度与纸面之间留 `8px` 上内距 / `2px` 下内距（裁切线落在纸面上沿之外）；`<720` 四个区都只留区名，签名区的签名线与「签名确认」一并隐藏。
- **02 必备信息**：`ModernPanel` `flush` 正文；4 行（编号框 + 名称 / 英文微标签 + 说明 + 位置标签），行高平分（`flex: 1`）与左栏卡面底边对齐；行悬停底色 `--md-surface-2`，并触发 `:has()` 给卡面对应区虚线描边（只在 `(hover: hover)` 下，缺失只少一条描边）；脚注只留「悬停某一行，卡面对应区会描边呼应。」，`<720` 隐藏。
- **03 设计四关**：`ModernPanel` `flush` 正文；`QSL_PASS_META` 派生 05–08 编号、读 / 画 / 写 / 印单字标签（新增 4 条词条）与英文微标签；右侧 240px 读法栏（读法短句 + 32px 行动色短线 + `READ → ART → FILL → PRINT` 由 core 英文微标签拼接）；正文左右内距与栏距 18px、脚注左右 18px（同设计板）；`<720` 隐藏读法栏与脚注、正文 13px，行网格改 `28px / minmax(46px, auto) / 1fr`（西语长词不撑破列宽）。
- **占位实测**：`Deferred` 占位 03 设计四关 `16.5rem`（264px），低于三语 × 12 档实测下限（最低 273px，zh / en / es 均出现在 719–480px；320px es 537px）；记录见 [performance.md](../../engineering/performance.md) §2；`qsl_card_modern.spec.ts` 用 `MutationObserver` 守卫三语首帧挂页头 + 01 / 02 与 03 分批挂载，并按每语种 11 档宽度复测挂载后高度不低于占位。
- **复用与新增**：复用 `ModernInstrumentHead` / `ModernPanel` / `ModernPanelFoot` / `ModernIcon`（`ChevronRight`）/ `Deferred` / `HighlightTimer` / `kt_tracked` / `TextValue` 与 15 条既有词条（标题 / 副标题 2 条 + 复用计数 / 摘词 13 条）；新增 26 条三语 `knowledge.qslc-*` 词条（en / es 走运行时语言包，不进主包）；core 新增 `QslZoneMeta` / `QslPassMeta` / `QSL_ZONE_META` / `QSL_PASS_META` / `QSL_BACK_TIP_INDEX` / `qsl_required_count` / `qsl_tip_count` / `qsl_total_count` / `qsl_no` / `qsl_zone_no` / `qsl_pass_no` 与 4 条单测；`util` 新增 `jump_to_marked_section_plain`（与 `jump_to_marked_section` 共用标记逻辑）与 `retry_on_frames`。
- **设计与产品同步**：01 卡面在 `<1024` 单栏改为**铺满面板整宽、按 140:89 等比变高**（去掉设计板原来的 `max-width: 760px`：1200 版心下它会让纸面两侧留白而刻度仍是整宽，图例看起来没有占满父元素、未随父宽度重新铺开）；设计板 `page-specific.css` 的 `.s9-qslc-paper` / `.s9-qslc-caption` 已同批去掉限宽并重建 press 快照。另同步 `<1024` 页头纵排（校样章落到读法下方左对齐）。其余设计板说明文字按 `s9-product-copy-cleanup.md` §1 不搬进产品。

### 10.1 落地验证（2027-01-01）

- **编码阶段**：`cargo fmt --all`；`cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 通过；`cargo test -p ham-web-core qsl_card` **13 passed**（9 项原有 + 4 项新增元数据 / 摘词 / 编号 / 背面留位）；`cargo test -p ham-web-app qsl_card` **6 passed**（5 项页面词条与派生 + 1 项 photo 同名用例）；`cargo make i18n-pack` 生成 en / es 运行时语言包（各 11,344 条）。
- **静态守卫**：`cargo make fmt-check`、`check-ui`、`check-structure`（类名索引 **8,073** 个 `md-*` 类 / **123** 个 kit 分片 / 文档内链）、`i18n-check`（三语各 11,344 条、复数变体合法、中文释义唯一）、`knowledge-i18n-check`、`press-check`（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）、`e2e-check`（**542** 条 journey 全部唯一命中）通过。
- **行为验证**：`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/qsl_card_modern.spec.ts` **14 passed**（47.2s，末次全量）：结构与 12 段原文（zh，1440，含校样章 `04 + 04`、刻度 21 根 / 5 根加高、四角裁切线、四区标签与填写位、图注、锚点计数、无按钮 / 输入 / `s9-` 类名）、锚点跳转（3 个目录项 + 页头「看设计四关」：不写 URL hash、焦点进入目标面板、目标落在顶栏下方、2 秒后清除 `data-on` / `aria-current`）、12 档宽度版式（卡面横版 140:89 且铺满父元素宽度、7:5 → 单栏、目录 3 列、`<720` 校样章 / 填写位 / 脚注 / 读法栏收起、`<480` 面板头两行、汉字最小 12px、无横向溢出与裁切）、原地切换语言（390，zh → en → es → zh）、三语首帧分批与占位（`16.5rem` = 264px，三语 × 11 档挂载后不低于占位）、三语逐语种多档版式（10 档 × 3 语）、5 组深浅色 axe 零违规、像素风旧版冒烟。
- **最终门禁**：`HAM_BUILD_MODE=agent cargo make ci` 通过（`exit=0`，68 项资源均在预算内）：主包 wasm raw **19,402,043 B** / br **3,688,088 B**（预算 3,698,000 B，余 9,912 B ≈ 0.27%）；样式表 br **195,369 B**（预算 197,000 B，余 1,631 B ≈ 0.83%）；JS 胶水 br **16,842 B**；`sw.js` br **5,323 B**；`decode-worker.js` br 2,896 B 不变。基线同步见 `perf-budget.json` 与 [performance.md](../../engineering/performance.md) §5.1 / §5.2。

## 11. 落地自查与取舍（2027-01-01）

### 11.1 已知差异（相对设计板）

- 共享仪器页页头：标题 40 → 共享 30px（`<720` 26px、`<480` 24px，设计板 40 / 34 / 28 / 26）；副标题走共享 `.md-lede`（13px 次要色，设计 14px `--fg`）；校样章宽 118 保留。
- 「看设计四关」链接放在读法句行内（设计板在副标题同行的 `sub-row`），沿用共享仪器页页头的单行读法行，不改共享页头结构。
- 目录 3 项（去掉设计板专用的 04 页尾位置）；各宽度均为 3 列（设计板 4 项、平板 2×2 / 手机 4 列）；`<1024` 名称允许折行（3 列比 2×2 窄，en / es 长词不省略），`<720` 隐藏编号与计数。
- 设计板 03 右侧的蓝 Tag `PASS 01` 不搬（装饰性编号徽标）；保留读法短句、32px 短线与英文工序序列。
- 卡面填写位允许折行（设计板 `white-space: nowrap`）：`Signal report` / `Informe de señal` 等三语长词不顶出格；`<480` 纸面 `min-height` 160 → 168px（只影响 320–327px，兜住 es 长区名 3 行；360px 以上仍由 140:89 决定高度）。
- 卡面 `<1024` 去掉设计板 `max-width: 760px`（已同步设计板）：纸面、刻度与图注随面板整宽铺开。
- 设计板脚注与整块面板按 §5.3 清理口径不进产品；`<720` 隐藏脚注、读法栏与卡面四区内容（含签名区），与设计板一致。
- 无障碍：校样章 `aria-hidden`；卡面 `role="group"` + 名称；索引 `aria-controls` + `aria-current="location"`；目标面板 `tabindex="-1"`；卡面编号、英文微标签、位置标签、刻度 / 裁切线 / 水印 `aria-hidden`。
- 页面无循环动画；唯一动效是锚点跳转的平滑滚动与 2 秒描边（`prefers-reduced-motion` 下由全站规则压回 `auto`）。

<a id="review"></a>
## 12. 第一轮审核与修复（2027-01-01）

第一轮提交前审核（对照 `pg_qsl_card` 与 `.s9-qslc-*` 源码、`docs/ui/modern.md` §5.3、`s9-product-copy-cleanup.md`、`AGENTS.md`）：P1 = 0、P2 = 1、P3 = 4；均已在同一批改动中处理：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| R-01 | P2 | `123-qsl-card.css`（`<1024` 卡面） · `docs/design/modern/s9/style/page-specific.css` | 图例在 721–1024 档受 `max-width: 760px` 限制：1200 版心下纸面居中留白、上方刻度却仍是整宽，图例没有占满父元素宽度、没有随父宽度重新铺开（用户反馈） | 产品与设计板同批去掉 `.md-qslc-paper` / `.md-qslc-caption` 的 760 限宽：纸面铺满卡面面板整宽并按 140:89 等比变高；e2e 12 档断言 `paperW / stageInnerW > 0.99` 与横版比例；同步设计板并重建 press 快照 |
| R-02 | P3 | `123-qsl-card.css`（校样章旋转） | 校样章 `-2°` 旋转让页头 `scrollWidth` / `scrollHeight` 多出 2px（e2e 裁切断言误报，装饰角越出布局盒） | `.md-qslc-head-side` 加 `padding-inline: 4px` 收住旋转角；e2e 页头改只核对横向溢出（`headOverflowX ≤ 1`），纵向装饰越出不裁剪 |
| R-03 | P3 | `pages/qsl_card/modern/page.rs`（占位） | 初稿占位 `21rem`（336px）高于实测下限 273px（zh / en / es @ 719–480px），挂载后下方内容会向上缩 | 按三语 × 12 档实测下限改为 `16.5rem`（264 ≤ 273）；e2e 三语 × 11 档守卫挂载后不低于占位；`performance.md` §2 登记 |
| R-04 | P3 | `123-qsl-card.css`（320px es 卡面） | es 区名 `Información del operador` 在 320px 三行把区框内容挤出 4px | `<480` 纸面 `min-height: 168px`（只影响 320–327px；360px 以上由 140:89 决定）；三语 × 12 档复测零溢出 |
| R-05 | P3 | `pages/qsl_card/modern/{mod.rs,head.rs,index.rs,page.rs}` · `util.rs` | 锚点目录不吸顶，沿用 `jump_to_marked_section` 会按吸顶条高度多减偏移 | 新增 `util::jump_to_marked_section_plain`（与 `jump_to_marked_section` 共用标记逻辑，`focus_and_scroll_below_sticky(_, None)`）；首帧点击页头链接时下一拍补跳；e2e 断言不写 URL hash、焦点进入目标、2 秒后清除 |

### 12.1 第一轮验证记录

- 详见 §10.1：`fmt-check` / `check-ui` / `check-structure` / `i18n-check` / `knowledge-i18n-check` / `press-check` / `e2e-check` 通过；`clippy`（core + app wasm）与 `cargo test`（core 13 / app 6）通过；`qsl_card_modern.spec.ts` **14 passed**；`HAM_BUILD_MODE=agent cargo make ci` 通过（68 项预算内）。
- 未重跑：全量 e2e、与本次改动无关的 `pixel-check` / `explanations-check` / `data-sync-check`。

<a id="review-2"></a>
## 13. 第二轮审核与修复（2027-01-01）

第二轮提交前审核（逐项对照设计板 `pg_qsl_card` / `.s9-qslc-*` 源码与运行时几何、`docs/ui/modern.md` §5.3、`s9-product-copy-cleanup.md` 自查清单、`AGENTS.md`）：P1 = 1、P2 = 3、P3 = 6；全部在本批改动内修复，设计板同批同步并重建 press 快照：

| 编号 | 级别 | 位置 | 问题 | 处理 |
| --- | --- | --- | --- | --- |
| R2-01 | P1 | `123-qsl-card.css`（`<720` 卡面）· `docs/design/modern/s9/style/page-specific.css` | 窄屏卡面「签名」区内容没隐藏：`.md-qslc-zone-body { display: none }` 被更具体的基础规则 `.md-qslc-zone[data-zone='sign'] .md-qslc-zone-body { display: flex }` 压过，390px 下签名线与「签名确认」留在卡面上并压住水印；设计板 `@media (max-width: 720px)` 同样被压过（只有 `#board[data-view='mobile']` 因 ID 权重正常）。判定：§3.4 / §3.9「只留区名…签名线隐藏」 | 产品与设计板 `<720` 规则同时点名签名区；e2e 改按区断言 `zoneBodies`（`<720` 四区全 `none`，≥720 为 `block ×3 + flex`） |
| R2-02 | P2 | `pages/qsl_card/modern/labels.rs`（`zone_count_text`）· `data/i18n/{zh,en,es}/knowledge.json` · `pg_qsl_card.js` | 校样目录 01 计数复用 `common.zone`（原义是「第 N 区」）：中文碰巧读成 `4 区`，en / es 却渲染为 `Zone 4` / `Zona 4`，与「四个区」语义不符且不走复数 | 新增 `knowledge.qslc-zone-count`（zh `{} 个区`；en `{} zone(s)`；es `{} zona(s)`），改走 `tp`；设计板同步 `4 个区`；单测与 e2e 改键；`modern.md` / §10 同步 |
| R2-03 | P2 | `123-qsl-card.css`（目录名称） | 目录在 720–1024 档仍是 3 列（已登记），`nowrap + ellipsis` 让 en @720、es @720–800 的第二项名称被截断 9–36px；e2e 没查 `.md-qslc-index-name` | `<1024` 起允许名称折行（`<720` 仍隐藏编号与计数）；e2e 两处宽度循环都加 `indexNameOverflow ≤ 1` |
| R2-04 | P2 | `123-qsl-card.css`（卡面 stage） | 卡面 stage 缺设计板的上 8px / 下 2px 内距（≥720 为 0）：四角裁切线压在纸面上沿的边框上（设计板实测 `stage` 上内距 8px，产品 0） | `.md-qslc-stage` 补 `padding-top: 8px` / `padding-bottom: 2px`（`<720` 仍 `8px 4px 0`）；e2e 断言 tl 裁切线顶边在纸面上沿之上 ≥ 6px |
| R2-05 | P3 | `123-qsl-card.css`（`<720` 必备说明 / 四关原文） | 字号用了 `--md-text-xs`（12px），设计板是 13px，未登记 | 改回 13px |
| R2-06 | P3 | `123-qsl-card.css`（03 四关正文 / 脚注） | 正文左右内距、栏距与脚注左右用了 `--md-space-4`（16px），设计板是 18px；`<720` 正文底距 0（设计板 8px） | 改回 18px（间距阶梯没有 18，按原型保留字面值）；`<720` 补底距 8px |
| R2-07 | P3 | `123-qsl-card.css`（02 必备脚注顶距） | 顶距 8px，设计板是外框 2px + 脚注自身 8px = 10px | 改 `--md-space-2-5`（10px） |
| R2-08 | P3 | `pages/qsl_card/modern/page.rs` · `util.rs` | 首帧点击页头跳转的补跳只排一次 0ms 定时器；`Deferred` 在下一帧 rAF + 0ms 才挂载，补跳很容易先触发而落空（R-05 的路径不可靠） | 新增 `util::retry_on_frames`（按帧重试、上限 30 帧，固定上限不成无限等待），`page.rs` 改用它 |
| R2-09 | P3 | `e2e/tests/qsl_card_modern.spec.ts` | 「04 页尾位置不入产品」的断言 `not.toContainText(前缀 + "04")` 永远成立（空洞断言）；且漏查目录截断与签名区内容 | 删空洞断言（由 3 行 / 3 链接 + 逐条名称断言兜住）；补 `zoneBodies`、`indexNameOverflow`、`trimTopGap` 断言 |
| R2-10 | P3 | 设计板 / 文档 / press 快照 | §10 写的 `4 区`、25 + 16 词条，`modern.md` 写的 `14 / 16px`，设计板 `4 区` 与窄屏签名区都与修复后的实现不一致 | 同步 `page-specific.css` / `pg_qsl_card.js` / press 快照 / §10 / §11.1 / `modern.md` / `s9-product-copy-cleanup.md` / `docs/README.md` / `performance.md` |

### 13.1 待办（提交前收口）

- [x] `HAM_BUILD_MODE=agent cargo make check`：通过（fmt-check、全仓 clippy、全量单测 **4,245 passed** / 61 组、i18n / 知识库译文、check-ui / check-structure、readme-check、pixel-check、explanations-check、data-sync-check、press-check）。
- [x] `HAM_BUILD_MODE=agent cargo make build-web` + `cargo make size-check`：通过（68 项预算内）；与 `check` 合起来覆盖 `cargo make ci` 的三项组成，只是分两次运行。
- [x] `perf-budget.json` 基线与 `docs/engineering/performance.md` §5.1 / §5.2 已按第二轮 `build-web` + `size-check` 实测同步。
- [ ] 全量 e2e：未跑（只跑受影响的 `qsl_card_modern.spec.ts`）；需要时由最终 `cargo make e2e` / `cargo make ci` 覆盖。

### 13.2 第二轮验证记录（2027-01-01）

- **静态守卫**：`i18n-pack` 重建（en / es 各 11,345 条）；`i18n-check`（三语 11,345 条、中文释义唯一）、`check-ui`、`check-structure`、`e2e-check`（542 条 journey 唯一命中）、`press-check`（185 份页面样式一致）通过；`cargo fmt --all --check` 通过。
- **全量 check**：`HAM_BUILD_MODE=agent cargo make check` 通过（4m13s，exit=0；含全仓 clippy、全量单测 4,245 条、全部静态守卫）。
- **编译与单测（定向）**：`cargo clippy -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 通过；`cargo test -p ham-web-core qsl_card` **13 passed**；`cargo test -p ham-web-app qsl_card` **6 passed**。
- **行为验证**：`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/qsl_card_modern.spec.ts` **14 passed**（46.4s，含新增的按区显隐、目录不截断、裁切线偏移断言；三语 × 多档、原地切换语言、首帧分批与占位、5 组 axe、像素风冒烟）。
- **体积**：`HAM_BUILD_MODE=agent cargo make build-web` + `size-check` 通过（68 项预算内）：主包 wasm raw **19,402,000 B** / br **3,690,969 B**（预算 3,698,000 B，余 7,031 B ≈ 0.19%）；样式表 br **195,231 B**（预算 197,000 B，余 1,769 B ≈ 0.90%）；JS 胶水 br **16,853 B**；`sw.js` br **5,318 B**；`decode-worker.js` br 2,896 B 不变。
- **未运行**：全量 e2e；`cargo make ci` 未作为单条命令执行，但其组成（`check` / `build-web` / `size-check`）已分别在同一棵树上通过。
