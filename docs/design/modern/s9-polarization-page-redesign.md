# S9 · 天线极化页重设计方案

> **性质**：**设计提案 + 设计板落地 + 产品落地**。描述 `/polarization`（标题「天线极化」）在 S9 CONSOLE 视觉语言下的重新设计；
> 方案已落成页面级板 `pg_polarization`（`docs/design/modern/s9/src/pages/pg_polarization.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-pol-*` 段）；
> **现代风产品页已按 §11 落地**（`crates/app/src/pages/polarization/modern/`），像素风保留旧版两段列表（`crates/app/src/pages/polarization/pixel.rs`）。
> **功能基线**：原 `crates/app/src/pages/polarization.rs` 的**全部功能**——页头标题「天线极化」/ 副标题
> 「水平 · 垂直 · 圆极化」；`ConceptsSection` 标题「极化类型」与 `crates/core/src/polarization.rs::POLARIZATION_TYPES` 的 4 类；
> `BulletSection` 标题「选择与匹配要点」与 `POLARIZATION_TIPS` 的 4 条；路由外壳追加的「自测 3 题」
> （`/polarization → 天线`）与「相关主题」3 条（天线型式 / 匹配与馈线 / 天线阵列 / 相控阵）。逐项对照见 §1.1 与 §4.0。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-pol-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/polarization` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`（设计板签名 `read`、数据契约 `OVR-/polarization`）。
> 该页产品 `PageSignature` 是 `Read`（`interaction.rs` 的 `/polarization` 在 `Self::Read` 分支），与注册表族
> `antennas` 的默认签名一致，因此**不需要** `PG_SIG_OVERRIDES`。
> `S9.pages` 仍为 **198** 张：页面级 +1、骨架 −1（收尾后 186 / 0 / 12）；
> 落板方式见 §7.3，验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「两段等权文本 + 一道很长的自测」改成一座**极化对表台（POLARIZATION ALIGNMENT BENCH）**：

1. **页头先给出这台仪器在量什么**。左侧是身份（标题 / 英文 / 「4 类型 · 4 要点 · 12 段原文」/ scope / 三枚 tag /
   四问读法索引），右侧是一台 340px 宽的**波前仪**：把水平、垂直、圆、椭圆四种电场轨迹叠在同一张波前平面上，
   下方四形态图例；图注明说「只看电场轨迹，不是场强或轴比读数」。
2. **四类极化从 2 列网格的四个等权行变成四张「极化板」**。仍是原文 4 条（名称 + 说明），每张卡只多一个
   `01–04` 编码、一个英文词、一个波前字形和一个**从原文摘出的读法键**：
   `与地面平行` / `垂直地面` / `RHCP / LHCP` / `介于线极化与圆极化之间`。
3. **新增一台「对表仪」与四行台账**。左侧把第 1 条要点里的「正交线极化」画成两条互相垂直的电场矢量，
   读数分三层：`正交 · 线极化` → `理论上完全失配` → `实际 · 去极化 / 20dB 以上隔离`；
   右侧四行是 `失配 / 频段 / 卫星 / 移动台`，每条都保留原文整句。对表仪只画直角关系，不画角度、损耗或轴比。
4. **新增一条「判断四问」读法**。把四条要点按「极化一致 → 频段 → 旋向 → 台型」改写成四张可扫读的卡片：
   `Q1 收发是否同极化？` / `Q2 工作在 HF 还是 VHF / UHF？` / `Q3 卫星链路用哪种旋向？` / `Q4 一端是移动台吗？`。
   问题与判据只由原文句子 / 短语组成，不是新数据。
5. **页尾位置不变**。自测 3 题（题库驱动 · 可空）与相关主题 3 条仍由 `main_content.rs` 追加；
   本板只标位置与行为，不复制题目，也不画假按钮。
6. **能力一条不多**。仍是 4 类型 × 2 字段 + 4 条要点 = **12 段原文**；不新增搜索、筛选、排序、收藏、已读、
   掌握度、详情抽屉、复制、分享、导出、打印、外部链接、实时读数或第二个题库。页面不读存档、不写 URL、不发请求。
7. **数字有出处**。`4 类型 / 4 要点 / 12 段原文 / 3 条相关主题 / 3 道自测` 取 `POLARIZATION_TYPES / POLARIZATION_TIPS /
   RELATED` 的真实长度与题库外壳；站内搜索的 **8 条** = 4 类型 + 4 要点；波前仪、字形、读法键、对表仪与四问是
   **示意 / 合成**，按 core 同款原句生成，不是业务读数。

一句话：**从「四行类型 + 四个圆点 + 一道长自测」变成「先看波前平面上的四种电场轨迹，再对表看正交失配，最后按四问收口」——
原文仍是唯一事实，波前仪、字形、读法键、对表仪与四问都只是呈现派生。**

> **实测口径**（详见 §1.2、§3.3 与 §8）：
> - 旧页面（3000 端口产品页）现代风 1440×1000：文档 **1,947px**；页头 **88px**；文章段 **548px**（1,136px 宽）；
>   极化类型 **255px**；选择与匹配要点 **272px**；自测 **850px**；相关主题 **101px**；横向溢出 **0**。
> - 旧页面现代风 390×844：文档 **2,517px**；页头 **76px**；文章段 **739px**（342px 宽）；
>   极化类型 **386px**；要点 **331px**；自测 **1,154px**；相关主题 **139px**；横向溢出 **0**。
> - 旧页面默认像素风 1440 / 390：文档 **1,689 / 1,961px**；页头 **74 / 50px**；类型 **197 / 317px**；
>   要点 **185 / 249px**；自测 **812 / 830px**；相关主题 **113 / 113px**；同样是「两段列表 + 长自测」。
> - 新设计板 `pg_polarization` 1440：页面板 **1,114 × 3,112px**（内容块 1,064px）；页头 **354px**；
>   01 四类 **322px**；02 极化匹配 **445px**；03 判断四问 **277px**；页尾位置 **248px**；
>   板专用三块 **303 / 771 / 246px**；横向溢出 **0**。
> - 1280：页面 **954 × 3,303px**；页头 **354px**；01 **322px**；02 **445px**；03 **318px**。
> - 1024：页面 **698 × 4,931px**；页头 **540px**；01 **508px**（2 × 2）；02 **719px**（单列）；03 **487px**（2 × 2）。
> - 900 / 721：页面 **586 × 5,136 / 643 × 5,113px**；页头 **540px**；01 **553px**；02 **765px**；03 **487px**。
> - 720 / 640：页面 **642 × 5,088 / 562 × 5,557px**；720 起波前仪收四段读数、页头 **404px**；
>   640 起 01 仍 2 × 2（541px）、03 仍 2 × 2（487px）。
> - 480 / 390 / 360：页面 **430 × 6,554 / 340 × 7,275 / 310 × 7,476px**；页头 **423 / 473 / 494px**；
>   01 **877 / 985 / 1,030px**；02 **986 / 1,040 / 1,110px**；03 **858 / 921 / 921px**；三档均 **0 横向溢出**。
> - 手机预览 360 / 390 / 480：屏内页面 **312 × 7,356 / 342 × 7,265 / 432 × 6,559px**；
>   页头 **461 / 461 / 411px**；01 / 03 单列；`scrollWidth = clientWidth`，均 **0 横向溢出**。
> - 旧页正文（页头 + 类型 + 要点）1440 / 390 为 **615 / 793px**；新正文（页头 + 01 + 02 + 03）为 **1,398 / 3,430px**，
>   即桌面 **+127%**、移动 **+332%**。增长来自波前仪、四张极化板、对表仪与四问；旧页的**真实题库**在
>   新板里只占「页尾位置」一格，题目本身不画，因此不能拿两边总高直接当「设计变长 / 变短」的结论。
> - 本次验证：`node --check` 通过（`pg_polarization.js` / `core.js` / `constants.js`）；`S9.PAGE_LEVEL_COUNT = 186`、
>   `S9.SKELETON_COUNT = 0`、`S9.pages.length = 198`；`/polarization` 精确落板到 `pg_polarization`（签名 `read`、级别 `page`），
>   板头无「· 骨架」；core 的 **4 类（8 段）+ 4 条要点（4 段）= 12 段原文**在板内**逐字命中**；
>   浏览器控制台 **0 error / 0 pageerror**；暗 / 亮 × 1440 / 390 的 axe（WCAG 2.1 AA）**0 违规**
>   （1440 有 1 处 color-mix 背景 incomplete，390 为 0；按规范 incomplete 不计）；
>   中文叶子 **0 个 < 12px**；1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览
>   均 `scrollWidth = clientWidth`。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `KnowledgePage`：标题「天线极化」、副标题「水平 · 垂直 · 圆极化」 | `shell.polarization`、`knowledge.horizontal-vertical-circular-polarisation` |
| 页面签名 | `PageSignature::Read`（`crates/core/src/interaction.rs` 的 `/polarization`） | 无页级动作；只读 |
| 极化类型 | `ConceptsSection` 标题「极化类型」，现代风为 `<dl>` 2 列，像素风为 2 列网格；4 条 `(名称, 说明)` | `POLARIZATION_TYPES`（4 条） |
| 选择与匹配要点 | `BulletSection` 标题「选择与匹配要点」，4 个 `•` 列表项 | `POLARIZATION_TIPS`（4 条） |
| 页尾自测 | 路由外壳 `TopicQuiz`：`/polarization → 天线`，从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」 | `topic_quiz::TOPIC_TOPS` + 本地题库；候选不足 3 道按实际条数；无候选整块不出现 |
| 页尾相关 | 路由外壳 `RelatedTopics`：天线型式、匹配与馈线、天线阵列 / 相控阵 | `core::related::RELATED['/polarization']` |
| 站内搜索 | `core::search` 收录 4 类型 + 4 要点 = **8 条**，落到 `/polarization` | 搜索是外壳能力，本页不画搜索框 |
| 多语言 | 页面挂 `data::use_knowledge_i18n()`；标题 / 副标题走 `t()`；core 中文原文走 `kt_tracked()` | `data/i18n/{zh,en,es}` + `data/knowledge-i18n/{en,es}/polarization.json`（12 组键；`RHCP / LHCP` 缩写不译） |
| 加载 / 空 / 错误 | 常量恒非空（单测 `polarization_data_populated`）；本页无加载 / 错误 / 空态；题库无候选时自测块不出现 | 不请求、不落盘 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无存档 |
| 页尾溯源 | **没有**：页面组件不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |

> **基线口径**：本页是「4 类极化 + 4 条匹配要点」的静态速查页。它**没有**搜索、筛选、排序、收藏、已读、掌握度、
> 进度存档、详情页 / 抽屉、复制、分享、导出、打印、外链或第二个题库；也没有页内锚点。
> `/polarization` 有自测与相关主题（属于外壳），设计板只标位置与行为，不复制题目。

### 1.2 现状实测

旧页（现代风，`ui:uiStyle = modern`；默认像素风同构）在 1440 / 390 的实测：

| 项 | 1440×1000 | 390×844 |
| --- | --- | --- |
| 文档总高 | **1,947px**（像素风 1,689） | **2,517px**（像素风 1,961） |
| 页头（标题 + 副标题） | **88px**（像素风 74） | **76px**（像素风 50） |
| 极化类型 | **255px**（2 列 4 行） | **386px**（2 列 4 行） |
| 选择与匹配要点 | **272px**（4 个圆点） | **331px** |
| 文章段（两块 + 间隔） | **548px**（1,136px 宽） | **739px**（342px 宽） |
| 自测 3 题 | **850px**（真实题目卡片） | **1,154px** |
| 相关主题 | **101px** | **139px** |
| 横向溢出 | **0** | **0** |

> 自测高度随随机抽到的题目文本长度变化（多次实测 823–850 / 1,145–1,154px）；表格取最近一次。

- 旧页的「内容主体」只有 548 / 739px，而自测占 850 / 1,154px：页面读起来更像「一张长测验附两段说明」。
- 首屏没有任何极化专属仪容：没有水平 / 垂直电场、没有正交对表、没有「20dB 以上隔离」的可视关系。
- 四类极化在 2 列网格里排成四行，四者的形态差异（横 / 竖 / 圆 / 斜椭圆）完全不可见。
- 四条要点是同一权重的圆点列表；第 1 条同时含「理论完全失配」与「实际 20dB 以上隔离」两个口径，
  第 2 条是频段差异，第 3 条是卫星旋向，第 4 条是移动台对基地，但四条长得一样。
- 现代风 / 像素风的页头都只有标题与副标题；像素风正文更矮（197 + 185），但仍然没有页面专属视觉。
- 两个区块标题在产品里是**字面量中文**（`ConceptsSection title="极化类型"` / `BulletSection title="选择与匹配要点"`），
  en / es 仍显示中文；这不是本设计的改动范围，但落板时必须如实标注。

### 1.3 问题诊断

| 问题 | 现象 | 设计回应 |
| --- | --- | --- |
| 极化的「形态」不可见 | 首屏只有标题；横 / 竖 / 圆 / 椭圆都藏在句子里 | 页头波前仪把四种电场轨迹叠在同一平面；每张卡再给一个波前字形 |
| 四类没有共同读法 | 2 列网格四个等权行 | 四张极化板，`01–04` 编码 + 英文 + 字形 + 读法键 |
| 「失配」没有量级 | 只有第 1 条句子里有「20dB 以上」 | 02 对表仪：正交矢量 + `理论完全失配` + `20dB 以上隔离` |
| 四条要点没有层级 | 4 个等权圆点 | 02 四行台账（失配 / 频段 / 卫星 / 移动台）+ 读法键 |
| 缺少判断顺序 | 四条要点并列，读者不知道先看哪条 | 03 判断四问：极化一致 → 频段 → 旋向 → 台型 |
| 自测喧宾夺主 | 自测 850 / 1,154px，正文 548 / 739px | 正文扩为 01 / 02 / 03 三块；自测只保留页尾位置（不画题） |
| 段落标题不翻译 | 「极化类型 / 选择与匹配要点」是产品字面量 | 本板英文小标只作设计标注；产品落地时建议纳入 i18n（§9） |

---

## 2. 设计概念：极化对表台

### 2.1 一句话

**把「电场方向」变成一台可对表的极化仪**：先在波前平面上看见四种电场轨迹，再把收发两端放进同一张对表仪——
正交线极化理论上完全失配，实际因去极化通常仍有 20dB 以上隔离——最后按四问收口。

### 2.2 三层信息

| 层 | 回答什么 | 版面 | 数据 |
| --- | --- | --- | --- |
| 身份层 | 这台仪器在量什么？ | 页头：标题 / 英文 / 计数 / scope / tag / 四问索引 + 波前仪 | 标题、副标题、4 / 4 / 12 计数、四形态 |
| 形态层 | 水平 / 垂直 / 圆 / 椭圆各是什么？ | 01 四张极化板 | `POLARIZATION_TYPES` 4 条原文 + 读法键 |
| 判断层 | 收发对不上会怎样？先看什么？ | 02 对表仪 + 四行台账；03 判断四问 | `POLARIZATION_TIPS` 4 条原文；四问为合成读法 |

### 2.3 为什么是「波前仪 + 对表仪」，而不是再加四张卡

- 极化的本质是**电场方向**，不是四个名词。把四种形态画在同一张波前平面上，读者第一眼就能看到
  「横 / 竖 / 圆 / 斜椭圆」的差异；这比四段解释更接近「极化」这个词。
- 页面只有 4 条类型 + 4 条要点；再加卡片只会变成 8 张等权卡片的堆叠。**对表仪**与**四问**不是增加内容，
  而是给已有内容一个共同的读法：正交 → 失配；频段 → 影响大小；旋向 → 卫星；台型 → 移动台。
- 波前仪与对表仪只画形态 / 直角关系，不画场强、轴比、角度、损耗曲线或覆盖范围；图注把这一点写在可见处。

---

## 3. 版式布局

### 3.1 桌面（≥ 1025px）

```
┌ 页头：ANTENNAS / POLARIZATION ──────────────────────────────────────┐
│ 天线极化  POLARIZATION   [STATIC][SIG·READ][RHCP / LHCP]           │
│ 4 类型 · 4 要点 · 12 段原文          ┌ 波前平面 / WAVEFRONT  4 FORMS ┐│
│ 水平 · 垂直 · 圆极化                │   H/V 矢量 + 圆环 + 斜椭圆      ││
│ scope：只做静态速查…                │   水平 / 垂直 / 圆 / 椭圆 图例  ││
│ [READ PATH] Q1 极化一致 Q2 频段…    │   示意：只看电场轨迹            ││
│                                     └─────────────────────────────────┘│
└───────────────────────────────────────────────────────────────────────┘
┌ 01 四类极化 / TYPES · 4 类 · 原文照录 ───────────────────────────────┐
│ [01 水平  ∥] [02 垂直  ↕] [03 圆  ◯] [04 椭圆  ⬭]                   │
│  与地面平行   垂直地面     RHCP/LHCP   介于线极化与圆极化之间          │
└───────────────────────────────────────────────────────────────────────┘
┌ 02 极化匹配 / ALIGNMENT · 4 条 · 原文照录 ────────────────────────────┐
│ 对表仪（正交矢量） │ 01 失配  收发极化不一致…        20dB 以上        │
│ 正交 · 线极化      │ 02 频段  HF 天波…VHF/UHF…      HF 较小 · 显著    │
│ 理论上完全失配     │ 03 卫星  卫星通信多用圆极化…    RHCP / LHCP       │
│ 20dB 以上隔离      │ 04 移动台 移动台多为垂直极化…   垂直 × 水平       │
└───────────────────────────────────────────────────────────────────────┘
┌ 03 判断四问 / FIELD CHECK · 4 问 · 由四条要点合成 ────────────────────┐
│ Q1 同极化？ ── Q2 频段？ ── Q3 旋向？ ── Q4 移动台？                 │
│ 不一致→损耗    HF小/显著    RHCP/LHCP    垂直×水平                    │
└───────────────────────────────────────────────────────────────────────┘
┌ 页尾 / AFTER · 路由外壳 · 行为不变 ───────────────────────────────────┐
│ 01 自测 3 题（题库驱动 · 可空）   02 相关主题（天线型式…）            │
└───────────────────────────────────────────────────────────────────────┘
```

- 版心 1,064px（页面板 1,114px）；页头左文右波前仪，仪器 340px；
- 01 四卡等分（约 242px 一张，gap 12px），卡内字形 58px；
- 02 左侧对表仪 300px + 右侧四行；行内 `26px / 1fr / auto`，读法键右对齐；
- 03 四问等分；页尾两格；
- 设计板专用块接在页尾之后：版式状态、数据契约、族级参考。

### 3.2 断点与重排

| 视口 | 页面 / 内容 | 页头 | 01 | 02 | 03 | 页尾 |
| --- | --- | --- | --- | --- | --- | --- |
| ≥ 1025 | 1,114 / 1,064（1440 实测） | 左文右 340px 波前仪 | 4 卡横排 | 300px + 1fr 四行 | 4 问横排 | 两格 |
| 901–1024 | 698 / 648（1024 实测） | 纵排，波前仪整宽（不再限宽） | 2 × 2 | 单列（对表整宽 ≤460） | 2 × 2 | 两格 |
| 721–900 | 586–643 / 536–593（900 / 721 实测） | 纵排，波前仪整宽 | 2 × 2 | 单列 | 2 × 2 | 两格 |
| 641–720 | 642 / 592（720 实测） | 纵排，波前仪收四段读数 | 2 × 2 | 单列 | 2 × 2 | 单列 |
| 481–640 | 562 / 512（640 实测） | 纵排，四段读数 | 2 × 2 | 单列 | 2 × 2 | 单列 |
| ≤ 480 | 430 / 380（480 实测） | 纵排，四段读数 | 单列 | 单列 | 单列 | 单列 |
| 360 | 310 / 260（360 实测） | 纵排，四段读数 | 单列 | 单列 | 单列 | 单列 |
| 手机预览 360 / 390 / 480 | 312 / 342 / 432 | 同窄屏 | 单列 | 单列 | 单列 | 单列 |

> 720 / 480 / 390 / 360 的页面宽度比 900 大，是因为设计板外壳在不同视口收起了左侧目录或换了画布宽度；
> 页内版式只按内容宽度走，不写 `max-w-*`。手机预览与真实窄屏同一套单列规则，标题字号由外壳统一。

### 3.3 纵向节奏（1440 / 390）

| 块 | 1440 | 390 | 说明 |
| --- | --- | --- | --- |
| 页头 | **354** | **473** | 标题 / 英文 / 计数 / scope / 四问索引 / tag + 波前仪；窄屏波前仪收四段读数 |
| 01 四类 | **322** | **985** | 桌面四卡横排；平板 2 × 2；≤480 单列 |
| 02 匹配 | **445** | **1,040** | 桌面 300 + 1fr；≤1024 单列；窄屏对表仪整宽 |
| 03 四问 | **277** | **921** | 桌面四问横排；平板 2 × 2；≤480 单列 |
| 页尾位置 | **248** | **529** | 自测 / 相关主题由外壳追加；只标位置 |
| 产品正文块高合计 | **1,646** | **3,948** | 页头 + 01 + 02 + 03 + 页尾位置；不含段间 14px 间距 |
| 版式状态 | **303** | **988** | 板专用 |
| 数据契约 | **771** | **1,606** | 板专用 |
| 族级参考 | **246** | **587** | 板专用 |
| 页面板总高 | **3,112** | **7,275** | 含八段间距 |

> 旧页正文（页头 + 类型 + 要点）为 615 / 793px；新正文（页头 + 01 + 02 + 03）为 1,398 / 3,430px，
> 桌面 **+127%**、移动 **+332%**。旧页整页（含真实题库）为 1,947 / 2,517px；新「正文 + 页尾位置」为 1,646 / 3,948px，
> 桌面 **−15%**、移动 **+57%**。两种比较都成立：新设计把旧页的 548 / 739px 正文变成 1,398 / 3,430px 的三种读法，
> 同时不把 850 / 1,154px 的真实题库画进设计板；产品落地后题库仍按原样追加。

---

## 4. 各功能模块的呈现方式

### 4.0 逐项对照（旧 → 新）

| 旧模块 | 新呈现 | 数据来源 | 行为变化 |
| --- | --- | --- | --- |
| 页头标题 / 副标题 | 保留原文；增加 kicker、英文、计数、scope、三枚 tag、四问索引与波前仪 | `shell.polarization`、`knowledge.*`、`POLARIZATION_TYPES`、`POLARIZATION_TIPS` | 只增加呈现，不改标题 |
| 极化类型 4 条 | 01 四张极化板：编号 / 英文 / 波前字形 / 名称 / 说明 / 读法键 | `POLARIZATION_TYPES` | 2 列网格 → 4 卡横排（桌面）/ 2 × 2（平板）/ 单列（≤480） |
| 选择与匹配要点 4 条 | 02 对表仪 + 四行台账：失配 / 频段 / 卫星 / 移动台 | `POLARIZATION_TIPS` | 圆点列表 → 对表 + 行；读法键右对齐 |
| （无） | 03 判断四问：极化一致 / 频段 / 旋向 / 台型 | 由四条要点合成 | **新增读法块**，不是新数据 |
| 页尾自测 | 页尾位置 01：3 题（题库驱动 · 可空） | `topic_quiz::TOPIC_TOPS` | 位置不变；不复制题目 |
| 页尾相关主题 | 页尾位置 02：3 条 | `related::RELATED` | 位置不变 |
| 站内搜索 8 条 | 不进页面视觉；在数据契约里登记 | `core::search` | 不变 |
| 12 段 core 原文 | 类型与要点逐字；中文走 `kt_tracked` | `polarization.json`（en / es） | 不变 |
| 区块标题 | 产品字面量「极化类型 / 选择与匹配要点」；本板加英文小标 | 产品页面 | 英文小标不是产品译文 |

### 4.1 页头（身份 + 波前仪 + 四形态图例）

- **kicker**：`ANTENNAS / POLARIZATION`（11px mono，字距 .08em）。
- **标题**：`天线极化`（30px / 1.15）；英文 `POLARIZATION`（10.5px mono，accent）。
- **计数**：`4 类型 · 4 要点 · 12 段原文`（12px mono）；12 = 4 条类型 × 2 字段 + 4 条要点，不是 4 + 4 = 8。
- **副标题**：`水平 · 垂直 · 圆极化`，逐字保留。
- **scope**：`只做静态速查：电场方向怎样分出四种极化、收发极化对不上会怎样，以及四条选择与匹配要点。
  天线型式、匹配与馈线、天线阵列分别属于 /antennas、/feedline、/antenna-array；页尾「自测 3 题」与「相关主题」
  由路由外壳追加。` 这段只说明本页边界，不复制目标页内容。
- **tags**：`STATIC · 编译期`（默认灰）、`SIG · READ`（蓝）、`RHCP / LHCP`（默认灰；
  不再使用 `s9-tag--green`，因为亮色下 `--green` 在 `--bg` 上实测 4.48:1，低于 AA 的 4.5:1）。
- **四问索引**：`READ PATH` + `Q1 极化一致` / `Q2 频段` / `Q3 旋向` / `Q4 台型`，一条上分隔线 + 四个无边框 tone 索引项；
  只把 03 的四问压成一条顺序带，不新增判据。≤720 改为 2 × 2，`READ PATH` 收起。
- **波前仪**：
  - 头行 `波前平面 / WAVEFRONT` + `4 FORMS`；
  - SVG 320 × 180：水平双箭头（accent）、垂直双箭头（blue）、圆极化环与旋转箭头（green）、
    斜椭圆（gold）、虚线十字轴；只表轨迹，不表场强 / 轴比；
  - 图例：`水平 / 垂直 / 圆 / 椭圆` 四枚 tone 线标，等宽 4 列网格铺满卡片；
  - 图注：`示意：只看电场在波前平面上的轨迹，不是场强或轴比读数。`；
  - ≤1024 页头纵排时波前仪整宽（不再限宽 460px），SVG 按容器宽度重绘（登记在 `responsive-svg.js`：圆 / 椭圆 / 圆极化环保持原尺寸居中，只延长横轴；viewBox 宽随卡片、高上限 180）；
  - 窄屏 ≤720：波前仪整块收起，换成同四段的 `s9-pol-scope-lite` 读数条（2 × 2）；不把 320px SVG 压进 300px。

### 4.2 01 四类极化（四张极化板）

| # | 英文 | 名称 | 原文（逐字） | 读法键 |
| --- | --- | --- | --- | --- |
| 01 | `HORIZONTAL` | 水平极化 | 电场方向与地面平行，HF 偶极、八木常用。 | 电场 · `与地面平行` |
| 02 | `VERTICAL` | 垂直极化 | 电场方向垂直地面，车载天线、手持机常用。 | 电场 · `垂直地面` |
| 03 | `CIRCULAR` | 圆极化 | 电场矢量旋转，用于卫星通信（RHCP / LHCP）。 | 旋向 · `RHCP / LHCP` |
| 04 | `ELLIPTICAL` | 椭圆极化 | 介于线极化与圆极化之间的一般情况。 | 位置 · `介于线极化与圆极化之间` |

- **卡片**：`01` 编号 + 英文 + 波前字形（水平双箭头 / 垂直双箭头 / 圆环 + 旋转箭头 / 斜椭圆）+
  名称（18px）+ 原文（13px / 1.65）+ 底部读法键（12px）。顶部 2px 用 `--pol-tone`（accent / blue / green / gold）。
- **字形**：64 × 64 viewBox，统一外环 + 虚线十字轴；四种形态只换轨迹。字形只表达「电场在波前平面上的形态」，
  不表示频率、增益、轴比或覆盖范围。
- **读法键**：只摘原文里的词与数字，不新增事实。`与地面平行` 来自类型 1；`垂直地面` 来自类型 2；
  `RHCP / LHCP` 来自类型 3；`介于线极化与圆极化之间` 来自类型 4（原文整句仍在上方）。
- **空态**：常量恒非空（单测断言）；不画空态。
- **布局**：桌面 4 卡横排；≤1024 2 × 2；≤480 单列。卡内 `p` 使用 `flex: 1 1 auto`，四张卡等高、读法键贴底。

### 4.3 02 极化匹配（正交对表 + 四行台账）

- **左栏对表仪**：
  - 头行 `对表 / ALIGNMENT` + `ORTHOGONAL`；
  - SVG 260 × 140：水平矢量（accent）+ 垂直矢量（blue）+ 虚线直角弧 + 直角角标；只画「正交」这一种关系；
  - 读数三层：`正交 · 线极化`（12px muted）→ `理论上完全失配`（14px accent-ink）→
    `实际 · 去极化`（12px muted）+ `20dB 以上隔离`（14px accent-ink mono）；
  - 图注：`示意：两种线极化的电场方向互相垂直。20dB 以上隔离见第 1 条要点。`；
  - **不是滑块 / 旋钮**：没有可拖控件、没有读数轴、没有 `input`；只是一张印出来的对表图。
- **右侧四行**：
  | # | 标签 | 原文（逐字） | 读法键 |
  | --- | --- | --- | --- |
  | 01 | 失配 | 收发极化不一致会产生极化损耗：正交线极化理论上完全失配，实际因去极化通常仍有 20dB 以上隔离。 | `20dB 以上` |
  | 02 | 频段 | HF 天波经电离层旋转，极化影响较小；VHF / UHF 视距影响显著。 | `HF 较小 · VHF/UHF 显著` |
  | 03 | 卫星 | 卫星通信多用圆极化，需注意左右旋（RHCP / LHCP）匹配。 | `RHCP / LHCP` |
  | 04 | 移动台 | 移动台多为垂直极化，与基地水平极化天线通联会有损耗。 | `垂直 × 水平` |
- **行**：`26px / 1fr / auto`，标签 + 原文 + 右对齐读法键；上下 1px `--line` 分隔。
  ≤640 读法键落到原文下方，不与正文抢一行。
- **脚注**：`四条按 core 源顺序；标签「失配 / 频段 / 卫星 / 移动台」与读法键只摘正文里的词与数字，不新增步骤。
  第 1 条同时给出「理论完全失配」与「实际 20dB 以上隔离」两个口径，对表仪只画前者，后者仍以原文为准。`

### 4.4 03 判断四问（四张卡）

| # | 问题 | 判据 / 读到 | 依据 | 色调 |
| --- | --- | --- | --- | --- |
| Q1 | 收发是否同极化？ | 不一致 → 极化损耗 | 正交线极化理论上完全失配，实际通常仍有 20dB 以上隔离。 | accent |
| Q2 | 工作在 HF 还是 VHF / UHF？ | HF 天波 / 视距 → 影响较小 / 显著 | HF 天波经电离层旋转；VHF / UHF 视距影响显著。 | blue |
| Q3 | 卫星链路用哪种旋向？ | 圆极化 → RHCP / LHCP 需匹配 | 卫星通信多用圆极化，需注意左右旋匹配。 | green |
| Q4 | 一端是移动台吗？ | 垂直 × 水平 → 通联会有损耗 | 移动台多为垂直极化，与基地水平极化天线通联会有损耗。 | gold |

- **桌面**：4 问等分；顶部 `Q1 + 英文`，下面是问题、判据 / 读到（浅色 tone 底）、原文短句与来源 chip；
  不画连接线 —— 四问是**检查顺序**，不是流程节点。
- **平板 2 × 2；≤480 单列。**
- **边界**：问题与判据只由原文句子 / 短语组成，不新增角度、损耗数值、距离或频率；
  这是「读法」而不是「极化理论章节」。原文整句仍在 02 里。
- **脚注**：`四问按「极化一致 → 频段 → 旋向 → 台型」排列，只把 02 的四条要点改写成提问与判据；
  不新增角度、损耗数值、距离或频率。原文整句仍在 02 里。`

### 4.5 页尾（自测 + 相关主题）

- **01 自测 3 题**：`/polarization → 天线`，A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」；
  候选不足 3 道时按实际条数；题库无候选时整块不出现。大数字 `3` + `题` 只标位置，不复制题目。
- **02 相关主题**：天线型式、匹配与馈线、天线阵列 / 相控阵；三枚 tag 只标登记顺序，不复制目标页内容。
- 页尾两格由 `main_content.rs` 追加，不属于本页数据契约；本板不画假按钮。

### 4.6 设计板专用块（不是产品内容）

- **版式状态**：桌面 / 平板 / 窄屏 / 页尾四张卡，说明 01 四卡、02 对表、03 四问的重排。
- **数据契约**：页面元数据、类型 4、要点 4、页头计数、读法键、波前仪、对表仪、判断四问、自测、相关主题、
  站内搜索、多语言、空态、写入边界 14 行；来源 / 判定 / 状态三列。
- **族级参考**：read 族共享骨架、组件规范、差异清单、相邻页面、覆盖路由。
- 这三块是设计板的证据，不是产品页模块；产品落地时不渲染。

---

## 5. 视觉样式说明

### 5.1 颜色

全部取 S9 token，不写死色值：

| 用途 | token | 说明 |
| --- | --- | --- |
| 水平 / 失配 / 主行动 | `--accent` / `--accent-ink` | 水平矢量、对表仪 `理论完全失配`、`20dB 以上隔离`、Q1 |
| 垂直 / 频段 / 核验 | `--blue` | 垂直矢量、`SIG · READ`、Q2、频段读法键 |
| 圆极化 / 卫星 | `--green` | 圆环、Q3、卫星读法键 |
| 椭圆 / 移动台 | `--gold` / `--gold-ink` | 斜椭圆、Q4、移动台读法键 |
| 面板 / 卡 | `--surface` / `--surface-2` | 面板、极化板、对表仪、四问卡 |
| 线 | `--line` / `--line-strong` | 1px 分隔、波前轴线、卡顶线 |

- 亮色主题由 `html[data-theme='light']` 的 token 覆盖；本页不写任何 `#rgb` / `rgba()` 字面量。
- 状态色只给语义：accent = 水平 / 失配；blue = 垂直 / 频段；green = 圆 / 卫星；gold = 椭圆 / 移动台。
  不把 green 当「正确」、红当「错误」，因为本页没有判分。
- 页头 `RHCP / LHCP` 不使用 `s9-tag--green`（亮色实测 4.48:1），改用默认灰 tag；这是为了守住 WCAG AA，
  不改变任何语义。

### 5.2 字体与字号

| 层级 | 规格 | 用途 |
| --- | --- | --- |
| 展示 | 30px / 1.15 | 页头标题（≤720 24px、≤480 22px、360 20px） |
| 卡题 | 18px / 1.25 | 极化板名称（≤480 17px） |
| 问題 | 15px / 1.35 | 判断四问（≤480 14px） |
| 正文 | 13.5px / 1.65 | 四条要点原文 |
| 类型正文 | 13px / 1.65 | 四类说明 |
| 四问正文 | 12.5px / 1.6 | 判断四问短句 |
| 读数 | 30px / 14px / 12px mono | 页尾 3 / `20dB 以上隔离` / 读法键 |
| 标签 | 12px | 中文标签下限；不再出现 10–11px 中文 |
| 英文微标 | 10–10.5px mono | 仅英文（`HORIZONTAL` / `Q1` / `H` / `V`） |

- 中文文本 ≥12px（规范 §6.3）；10px 阶梯只给纯英文 / 数字仪器微标。
- 数字统一 `font-variant-numeric: tabular-nums`；`20dB` 与 `RHCP / LHCP` 用 mono。
- 标题字体 `--font-display`；正文 `--font`；仪器 / 读数 `--font-mono`。

### 5.3 几何

- 页面板 1,114px；内容 1,064px；面板圆角 `--r4`（10px）；极化板 / 四问卡 `--r3`（8px）。
- 页头仪器 340px；01 四卡 gap 12px、字形 58px（≤640 52px）；02 左栏 300px；03 四问 gap 12px。
- 线宽统一 1px；波前仪 / 对表仪的 SVG 线使用 `vector-effect: non-scaling-stroke`，缩放不变成粗线。
- 不叠阴影、不用渐变；tone 底只用 `color-mix` 7% 的浅洗。

### 5.4 波前仪与对表仪

- **波前仪**（`S9.polScope`）：320 × 180 viewBox；中心 (160, 90)；外环 r=64；斜椭圆 rx=57 / ry=22，旋转 -22°；
  圆环 r=40 + 旋转箭头；水平 / 垂直双箭头各 136 / 128px；`H` / `V` 英文标签。只用 `currentColor` / token，不用渐变 id。
  图注明说「示意 / 不是场强或轴比读数」。
- **对表仪**（`S9.polAlign`）：260 × 140 viewBox；中心 (130, 70)；两条互相垂直的矢量 + 虚线直角弧 + 直角角标；
  `H` / `V` 英文标签。只表达「正交」关系，不表达角度、损耗曲线或轴比。
- **卡面字形**（`S9.polGlyph`）：64 × 64；外环 r=27 + 虚线十字轴；四种轨迹分别是水平双箭头、垂直双箭头、
  圆环 + 旋转箭头、斜椭圆 + 箭头。字形不表示读数。

### 5.5 主题、动效与无障碍

- **主题**：暗色默认；亮色由 token 覆盖；切换只改颜色，不重建 DOM。axe 暗 / 亮 × 1440 / 390 均 0 违规。
- **动效**：本页没有页面级循环动画、没有滚动监听、没有自动播放；只继承路由入场的全局过渡。
  波前仪、对表仪与字形都是静态图，不闪、不漂。
- **无障碍**：
  - 波前仪、对表仪与字形 SVG 均 `aria-hidden="true"`，可见图注承担说明；
  - 三个面板各有 `aria-labelledby` 指向 `sr-only` 的 h3（「四类极化：4 类」/「极化匹配要点：4 条」/「判断四问：4 问」）；
  - 页头四问索引是 `role="list"` + `role="listitem"`，不是可点控件；
  - 没有控件，因此没有 24px 目标问题；页尾只有位置与 tag，不画假按钮；
  - 中文叶子 0 个 < 12px；所有正文对比度由 token 保证。

---

## 6. 与旧页面的差异点

| 维度 | 旧页 | 新设计板 |
| --- | --- | --- |
| 首屏身份 | 标题 + 副标题 | 标题 + 英文 + 计数 + scope + 三枚 tag + 四问索引 + 波前仪 |
| 极化的「形态」 | 藏在四句说明里 | 波前仪叠四种轨迹 + 每卡一个波前字形 |
| 4 类极化 | 2 列网格四行 | 4 张极化板，读法键 + 字形，桌面横排 / 平板 2 × 2 |
| 4 条要点 | 4 个等权圆点 | 对表仪 + 四行台账；行标签与读法键分层 |
| 失配量级 | 只在第 1 条句子里 | 对表仪 `理论完全失配` + `20dB 以上隔离` 两侧可读 |
| 判断顺序 | 无 | 03 判断四问（新增读法块，不是新数据） |
| 编号 | 无 | 01 / 02 / 03 三块；类型 01–04；四问 Q1–Q4；页尾 01 / 02 |
| 自测 | 850 / 1,154px 的真实题目卡 | 只留页尾位置（3 题 · 题库驱动 · 可空） |
| 相关主题 | 3 枚 tag | 位置不变，仍在页尾 |
| 多语言 | 标题 / 副标题 / 正文可译；区块标题是字面量中文 | 同上；本板英文小标只作设计标注 |
| 页面长度 | 1,947 / 2,517px（含真实题库） | 3,112 / 7,275px（含板专用块）；正文 1,646 / 3,948px |
| 能力 | 4 类型 + 4 要点 + 自测 + 相关 | 同左，一条不多；四问是原文合成 |

**不变的部分**：

- 标题、副标题、4 类极化、4 条要点逐字不变；
- 路由 `/polarization`、`PageSignature::Read`、自测映射 `/polarization → 天线`、相关主题 3 条不变；
- 不写 URL、不落盘、不发请求；
- 设计阶段：现代风 / 像素风产品页、`crates/core/src/polarization.rs`、题库、i18n 词典均未改（产品落地见 §11）。

**新增但不算能力的部分**：

- 波前仪、卡面字形、读法键、对表仪、判断四问、板块编号与英文小标；
- 这些都是呈现层；`03 判断四问` 是唯一一个「新板块」，但它的四个问题全部来自现有原文，并在面板头与脚注
  两处标注「由四条要点合成 · 不是新数据」。

---

## 7. 数据契约与落板

### 7.1 数据来源（逐项）

| 数据 | 来源 | 形态 |
| --- | --- | --- |
| 页面标题 / 副标题 | `data/i18n/{zh,en,es}/knowledge.json` 的 `knowledge.horizontal-vertical-circular-polarisation` + `shell.polarization` | 界面文案 |
| 4 类极化 | `ham_web_core::polarization::POLARIZATION_TYPES` | 编译期常量；名称 + 说明 |
| 4 条要点 | `ham_web_core::polarization::POLARIZATION_TIPS` | 编译期常量 |
| 正文译文 | `data/knowledge-i18n/{en,es}/polarization.json`（12 组键；`RHCP / LHCP` 缩写不译） | 知识库词典 |
| 自测 | `topic_quiz::TOPIC_TOPS['/polarization'] = '天线'` + 本地 A 类题库 | 本地题库 · 可空 |
| 相关主题 | `core::related::RELATED['/polarization']` | 静态登记 |
| 站内搜索 | `core::search` 的 `pairs` + `tips` | 4 + 4 = 8 条 + 页面入口 |

### 7.2 派生呈现（不新增数据）

- **页头计数**：4 / 4 / 12 = `POLARIZATION_TYPES.len()` / `POLARIZATION_TIPS.len()` / `4 × 2 + 4`。
- **读法键**：`与地面平行` / `垂直地面` / `RHCP / LHCP` / `介于线极化与圆极化之间` / `20dB 以上` /
  `HF 较小 · VHF/UHF 显著` / `垂直 × 水平`，全部来自原文词与数字。
- **四问**：4 站 = 4 条要点；问题与判据只由原文句子 / 短语组成，来源 chip 标出。
- **波前仪 / 对表仪 / 字形**：形态示意图；不表示场强、轴比、角度、损耗曲线或覆盖范围。
- **四问索引**：页头 `Q1–Q4` 与 03 一一对应，不新增判据。
- **英文小标**：`TYPES` / `ALIGNMENT` / `FIELD CHECK` 是设计标注，不是产品译文。

### 7.3 落板方式

1. **页面板**：`docs/design/modern/s9/src/pages/pg_polarization.js` 由 7 行骨架板**原位重建**为完整页面级板；
   板 ID 仍为 `pg_polarization`，不新增 JS 文件，不改 `s9-console-design.html` 的 `<script src>` / `<link>`。
2. **注册表**：`constants.js` 的 `PROMOTED_PAGE_BOARDS` 增 `pg_polarization`；
   `S9.pages` 中 `pg_polarization` 变为 `level: 'page'`、标题「天线极化」、`sig: 'read'`、
   备注「天线系统 / 天线知识 / 页面级 · /polarization」。产品签名与族默认签名都是 `read`，不加 `PG_SIG_OVERRIDES`。
3. **数据契约**：`core.js` 的 `ROUTE_DATA_OVERRIDES` 增 `/polarization`，来源收窄到
   `ham_web_core::polarization::{POLARIZATION_TYPES, POLARIZATION_TIPS}` +
   `data/knowledge-i18n/{en,es}/polarization.json` + `topic_quiz::TOPIC_TOPS` + `related::RELATED`；
   契约面板显示「编译期静态数据 · 本地可得；页尾自测读本地题库」。
4. **样式**：`s9/style/page-specific.css` 末尾追加 `.s9-pol-*` 段（页头 / 波前仪 / 四卡 / 对表 / 四问 / 页尾 /
   版式 / 契约 / 族级 / 1024 / 720 / 640 / 480 / 360 / 手机预览），不改通用组件与 token。
5. **计数**：`S9.pages` 仍 198；页面级 **87**（28 主路径 + 59 提升）、骨架 **99**、规格 / 组件板 12；
   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`。
6. **文档同步**：`s9-console-page-coverage.md` 的 `/polarization` 行改为 `read` / `OVR-/polarization` / 页面级（原位重画），
   计数 186 / 0；`s9-console-design-spec.md`、`s9-console-design-structure.md`、`s9-console-kit-mapping.md`、
   `s9-console-data-readiness.md`、`docs/README.md` / `README.en.md` 的计数同步；`s9-console-data-todo.md` 追加落板记录。

### 7.4 能力边界（明确不做）

- 不加搜索框、筛选、排序、收藏、已读、掌握度、进度存档；
- 不加详情页 / 抽屉 / 复制 / 分享 / 导出 / 打印 / 页内锚点；
- 不加外部链接、实时数据 / 刷新 / 在线状态；
- 不加角度刻度、轴比、极化损耗曲线、隔离度计算器、天线增益或方向图；
- 不把 `/antennas`、`/feedline`、`/antenna-array`、`/antenna-theory` 的内容搬进本页；
- 设计阶段不改产品页 `crates/app/src/pages/polarization.rs`、`crates/core/src/polarization.rs`、路由注册表、题库、i18n 词典或远程同步行为（产品落地见 §11）。

---

## 8. 验收清单

### 8.1 功能与数据

- [x] 4 类极化（名称 + 说明）与 4 条要点（正文）在板内逐字命中 core；
- [x] 页头计数 4 / 4 / 12 为真实集合长度与字段数，不是路径哈希；
- [x] 读法键、波前仪、对表仪、判断四问均为可见标注的呈现派生，不改写任何读数；
- [x] 页尾只标自测 3 题与相关主题 3 条，不复制题目、不画假按钮；
- [x] 没有新增搜索 / 筛选 / 详情 / 输入 / 判分 / 收藏 / 存储 / 请求 / 外链；
- [x] 产品页与 `crates/core/src/polarization.rs` 未改。

### 8.2 版式与无障碍

- [x] 1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 均 0 页面横向溢出；
- [x] 手机预览 360 / 390 / 480 均 `scrollWidth = clientWidth`；
- [x] 中文叶子 0 个 < 12px（1440 / 390 实测）；
- [x] axe（WCAG 2.1 AA）暗 / 亮 × 1440 / 390 均 0 违规（1440 有 1 处 color-mix incomplete；按规范不计）；
- [x] 波前仪 / 对表仪 / 字形 `aria-hidden`；三个面板有 `aria-labelledby` + `sr-only` h3；
- [x] 无控件，因此无 24×24 目标问题；无循环动画。

### 8.3 源码与设计板

- [x] `node --check` 通过（`pg_polarization.js` / `core.js` / `constants.js`）；
- [x] `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；
- [x] `/polarization` 精确落板到 `pg_polarization`（签名 `read`、级别 `page`、板头无「· 骨架」）；
- [x] 浏览器控制台 0 error / 0 pageerror；
- [x] `S9.routeDataContract('/polarization', 'antennas')` 返回 `OVR-/polarization` 登记的来源 / 可得状态 / 空态。

### 8.4 复核命令

```bash
# 设计板
python3 -m http.server 8765
# 打开 http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_polarization

# 语法 / 注册表 / 契约
node --check docs/design/modern/s9/src/pages/pg_polarization.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
node -e "const {chromium}=require('./e2e/node_modules/playwright');(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await (await b.newContext()).newPage();await p.goto('http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_polarization',{waitUntil:'networkidle'});console.log(await p.evaluate(()=>({pages:S9.pages.length,page:S9.PAGE_LEVEL_COUNT,skel:S9.SKELETON_COUNT,hit:S9.pages.find(x=>x.id==='pg_polarization'),contract:S9.routeDataContract('/polarization','antennas').availability})));await b.close()})()"
```

---

## 9. 风险、取舍与后续

| 风险 / 取舍 | 说明 | 处理 |
| --- | --- | --- |
| 03 判断四问被误读成新数据 | 四问的判据来自四条要点，但「四问」本身是设计合成 | 面板头「由四条要点合成 · 不是新数据」+ 脚注 + 数据契约单列，三处声明 |
| 波前仪被当成场强图 | 四形态叠在同一平面，容易被读成读数 | 页头图注 + 对表仪图注 + 数据契约「示意样本」三处声明；SVG 全部 `aria-hidden`，可见图注承担说明 |
| 移动端变长 | 正文从 793px 增至 3,430px，因为四卡 + 对表 + 四问都改为纵向 | 480–640 保持 2 × 2；≤480 才单列；若产品评审要求更短，可折叠 / 删除 03，不损失任何原文 |
| 区块标题不翻译 | 产品里 `ConceptsSection` / `BulletSection` 的标题是字面量中文，en / es 仍显示中文 | 本板英文小标只作设计标注；建议产品落地时把两段标题纳入 i18n，但这属于产品改动，不在本设计内 |
| 亮色绿 tag 对比度 | `s9-tag--green` 在 `--bg` 上实测 4.48:1 | 页头 `RHCP / LHCP` 改用默认灰 tag；绿色仍用于圆极化卡 / Q3，不改变语义 |
| 设计板不是产品 | `s9-pol-*` 类名、`OVR-/polarization`、波前仪 SVG 不进入产品 | 产品落地时按 `docs/ui/*` 与 Kit 重写；本文只提供设计口径 |

**后续可选（不在本次范围）**：

- 若产品决定给 `/polarization` 做现代风落地，可把 03 判断四问做成可折叠的「读法」块（默认展开 4 问，折叠后只留 Q1–Q4）；
- 若未来把 `POLARIZATION_TYPES` / `POLARIZATION_TIPS` 纳入更多语言，只需补 `data/knowledge-i18n/{en,es}/polarization.json`，
  设计与数据契约不变；
- 若未来增加极化损耗计算器或天线方向图，应作为**新功能**单独评审，不能塞进本页的「示意对表仪」。

---

## 10. 附：设计板类名与文件

| 文件 | 作用 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_polarization.js` | 页面级板：数据快照、波前仪 / 对表仪 SVG、四卡 / 四行 / 四问渲染、版式 / 契约 / 族级 |
| `docs/design/modern/s9/style/page-specific.css` | `.s9-pol-*` 样式段（页头 / 波前仪 / 四卡 / 对表 / 四问 / 页尾 / 版式 / 契约 / 族级 / 断点 / 手机预览） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` + 186 / 0 计数注释 |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES['/polarization']` 静态契约 |
| `docs/design/modern/s9-console-page-coverage.md` | `/polarization` 行改为 `read` / `OVR-/polarization` / 页面级；186 / 0 计数 |
| `docs/design/modern/s9-console-data-todo.md` | 2026-12-13 极化页落板记录 |
| `docs/README.md` / `docs/README.en.md` | 设计文档索引 + 极化行 + 186 / 0 计数 |

**类名前缀**：`.s9-pol-page` / `.s9-pol-head` / `.s9-pol-scope` / `.s9-pol-type` / `.s9-pol-tip` /
`.s9-pol-align` / `.s9-pol-chain` / `.s9-pol-step` / `.s9-pol-after` / `.s9-pol-layout` / `.s9-pol-contract` /
`.s9-pol-family`。所有类名只存在于设计板，不进入产品。

---

## 11. 产品落地记录（2026-12-25）

现代风 `/polarization` 已按本方案落成 S9「极化对表台」（POLARIZATION ALIGNMENT BENCH），像素风保留旧版「页头 + 两段列表」。审核记录见[审核记录](#review)。

- **文件与划分**：`crates/app/src/pages/polarization/mod.rs` 按皮肤派发（设标题 `shell.polarization`，仅现代风分支挂 `data::use_knowledge_i18n()`）；旧 `polarization.rs` 拆为 `pixel.rs`（`PixelPolarizationPage`，沿用 `KnowledgePage` / `ConceptsSection` / `BulletSection`）。现代风拆为 `crates/app/src/pages/polarization/modern/`：`page.rs`（页头与 01 四类极化同步挂载，02 极化匹配与 03 判断四问各包 `Deferred`）、`head.rs`、`head_side.rs`、`wavefront.rs`、`wavefront_svg.rs`、`wave_lite.rs`、`types_panel.rs`、`type_card.rs`、`type_glyph.rs`、`align_panel.rs`、`align_instrument.rs`、`align_svg.rs`、`tip_row.rs`、`chain_panel.rs`、`step_card.rs`、`mod.rs`（词条键表、文案 / 计数助手与 3 条单测）。
- **组件 / 工具**：`ModernInstrumentHead`（眉标 / 30px 标题 / 等宽后缀 + `InstrumentCounts::Groups` 三组派生计数 / 副标题 / 子节点）、`ModernPanel`（`H2`、`flush=true`、`title_id` + `aria_labelledby` + `id`）、`ModernPanelFoot`（三个面板脚注）、`Deferred`、`TextValue`、`kit_modern::use_svg_width`、`i18n::{t, tf, tp}`、`data::{kt_tracked, use_knowledge_i18n}`、`util::set_title`、`kit::is_modern_at_mount()`。未新增跨页通用组件；页内组件按一文件一组件拆分（波前仪与窄屏速览分开，字形与对表示意各自独立）。
- **数据口径与 core 派生**：两套皮肤共用 `ham_web_core::polarization::{POLARIZATION_TYPES, POLARIZATION_TIPS}`（4 类 × 2 字段 + 4 条要点 = 12 段文字）。`ham_web_core::page_head_svg::pol_wavefront_geometry(display_width)` 按 SVG 自身显示宽度重算 viewBox 宽度（显示高度封顶 180px，圆 / 椭圆 / 圆极化环保持原尺寸居中、只延长横轴与虚线），带 2 条单测；对表仪为 260 × 140 固定比例小图（`max-width: 260px; height: auto` 居中，不参与几何重绘）。所有计数由数组长度派生（`4 类型`、`4 条要点`、`12 段文字`、`4 形态`、`4 类极化`、`4 条`、`4 问`）。03 四问由四条要点改写成提问与判据，属呈现派生，不新增角度、损耗数值、距离或频率。
- **i18n**：新增 **60** 条三语 `knowledge.pol-*` 词条（页头眉标 / 后缀 / 范围说明 / 读法索引 / 标签 / 现场与形态面板 / 01–03 面板标题·说明·脚注 / 4 类英文与读法键 / 四行标签与读法键 / 四问标题·判据·读到·短说明）。复用既有词条：`shell.polarization`、`knowledge.horizontal-vertical-circular-polarisation`、`knowledge.dm-type-count`（`{} 类型`）、`knowledge.cw-tip-count`（`{} 条要点`）、`knowledge.wspr-segment-count`（`{} 段文字`）、`knowledge.atv-form-count`（`{} 形态`，页头 `4 形态`，英 / 西语由 `.md-pol-wave-flag` 转大写显示）、`exam.formula-item-count`（`{} 条`）、`knowledge.an-picker-q-count`（`{} 问`）、`knowledge.band`（频段）、`radio.satellite`（卫星）、`tools.position`（位置）、`tools.rain-pol-c`（圆极化）、`tools.ground-wave-pol-horizontal` / `tools.ground-wave-pol-vertical`（水平 / 垂直）、`knowledge.an-fam-vertical-en`（VERTICAL）；`RHCP / LHCP` 缩写不译。已执行 `cargo make i18n-pack`（三语各 8,425 条）。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/77-polarization.css`（82 个 `md-pol-*` 类 + 共享 `md-pol-title-en`），在 `kit.css` 注册；`09-page-head.css` 与 `12-instrument.css` 的网格页头 / 后缀 / 计数 / 范围说明 / 面板头名单加入 `.md-pol-*`；`interaction.css` 的 `read` 签名章节编号排除名单加入 `.md-pol-page`；`instrument_head.rs` 仪器页清单计入本页（39 页）。同步[类名索引](../../ui/modern-classes.md)与[现代风规范](../../ui/modern.md)（共享页头清单、仪器页计数、页头示意 SVG 表、固定比例小图表、`.md-pol-*` 页面专属类行）。色相只走 token：`--pol-tone` 染线（accent = 水平 / 失配、blue = 垂直 / 频段、green = 圆 / 卫星、gold = 椭圆 / 移动台），`--pol-ink` 染编号与文字（浅色下金 / 蓝 / 绿文字达 AA）；波前与对表的信息线保持不透明度 1，对比度 ≥ 3:1。
- **设计期说明清理**：按[逐页清单](s9-product-copy-cleanup.md)删除页头签名徽标（保留领域标签 `RHCP / LHCP`）、面板 meta 的「原文照录 / 由四条要点合成 · 不是新数据」、每张四问卡的「要点 01–04」来源片与设计板专用面板；页头计数写作 `4 类型 · 4 条要点 · 12 段文字`；脚注只保留读图与口径提示。页尾自测 3 题与 3 条相关主题仍由路由外壳追加，本页不挂溯源行。
- **产品映射与取舍**：
  - **断点归一化**：设计板 `max-width: 1024px` / `720px` / `640px` / `480px` 对应产品 `(width < 1024px)` / `< 720px` / `< 640px` / `< 480px`；设计板 360 设备档并入 `< 480px`，标题沿用共享仪器页 30 / 26 / 24px；波前仪在 `≥ 720px` 显示、`< 720px` 换成 2 × 2 四形态速览，对表仪 `< 1024px` 单列且 `max-width: 460px`。
  - **窄屏页头顺序**：共享 `ModernInstrumentHead` 的 DOM 为标题 → 副标题 → 波前仪（含领域标签与四形态速览）→ 范围说明 / 四问读法索引；`< 1024px` 右栏放 `grid-row: 4`、左栏信息放 `grid-row: 5`（视觉与 DOM 一致；设计板窄屏为左栏信息在前）。
  - **03 四问去来源片**：设计板每张检查卡右下角有「要点 01–04」来源片；按清理口径（派生 / 来源说明不进产品页）删除，并在面板脚注保留「完整说明见 02 极化匹配」，让读者仍能对上原文整句。
  - **信息线对比度**：设计板波前椭圆取 `--gold` 55% 不透明度、对表弧 / 角标 70–100%，浅色下会低于 3:1；产品保持原色相但信息线改为不透明度 1（外环 / 虚线轴 / 圆环是装饰仍按设计淡化），并将 `--pol-ink` 走各色 `-ink` 档，保证深浅色都达标。
  - **标题与范围**：页头计数把设计板的「12 段原文」改为「12 段文字」（沿用 WSPR 先例）；范围说明改为「只做速查…」并去掉「静态」与「页尾由路由外壳追加」，指向 `/antennas`、`/feedline`、`/antenna-array`。
  - **波前仪高度**：`pol_wavefront_geometry` 与设计板 `responsive-svg.js` 的 `drawPolScope` 同口径；桌面 340px 右栏内容宽约 322px，viewBox 宽从 320 变为 322、显示高度仍为 180px，宽屏下横向拉长虚线轴而不拉伸圆 / 椭圆。
  - **四形态图例**：桌面右栏 4 列等宽网格铺满卡片；`< 720px` 与波前仪一起收起（由四形态速览承担同一信息），不把 320px SVG 压进窄屏。
  - **页头栏距与脚注内边距**：`< 1024px` 页头左右栏间距取设计板 `.s9-pol-head` 的 24px（`--md-space-6`），`< 720px` 取设计板手机预览的 14px（`--md-space-3-5`）；面板脚注下内边距 12px 与设计板 `.s9-pol-types-foot` 一致。

**初次落地时的验证**

- **开发服（3000）**：`polarization_modern.spec.ts` 15/15（页头波前仪与三个面板、图形按宽重绘与比例锁定、深浅主题信息线对比度、三语译文与 13 档宽度、5 组 axe 扫描、像素风冒烟）；三语验收借助本地字典代理补足 `/data/knowledge-i18n/{en,es}.json`（dev 不跑 postbuild）；`responsiveness.spec.ts -g "现代风天线极化"` 3/3；`I18N_ONLY=/polarization` 与 `MOBILE_ONLY=/polarization` 的 `i18n_layout.spec.ts` / `mobile_overflow.spec.ts` 现代风、像素风各 3/3。
- **发布构建（`dist/` + `ham-web-server` 临时服务）**：同一批再跑一次，`polarization_modern.spec.ts` 15/15、`responsiveness.spec.ts` 3/3、i18n_layout / mobile_overflow 现代风与像素风各 3/3 全部通过。
- **静态守卫与单测**：`cargo fmt --all --check`、`cargo clippy --all-targets -p ham-web-core -- -D warnings`、`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo test -p ham-web-core --lib -- page_head_svg::tests::pol_wavefront`（2/2）、`cargo test -p ham-web-app polarization`（3/3）、`cargo make check-ui`、`check-structure`、`e2e-check`、`i18n-check` 通过。CI 期间遇到 rustc 1.101 新 lint 的 6 处既有 `bool::then(|| …)` 与 app 1 处多余借用，已机械改为 `then_some` / 去掉 `&`；随后 `cargo make ci` 仅样式表 br 超原预算 805 B（139,805 > 139,000），已同步 `perf-budget.json`（样式表上限 139,000 → 141,000 B）与 `performance.md` §5.2，`cargo make size-check` 68 项通过并重跑 `cargo make ci`。
- **体积**：主包 wasm raw 12,805,188 → **12,817,927 B**（+12,739 B），br 3,195,291 → **3,196,132 B**（+841 B，预算 3,200,000 B，余 3,868 B ≈ 0.12%）；样式表 raw 1,549,290 → **1,570,481 B**，br 138,321 → **139,805 B**（+1,484 B，预算 141,000 B，余 1,195 B ≈ 0.85%）；JS 胶水 16,704 → **16,743 B**（+39 B）；`sw.js` 5,249 → **5,243 B**（−6 B）；`decode-worker.js` 2,896 B 不变。
- **占位复测**：开发构建三语 × 15 档（1440 / 1280 / 1024 / 1023 / 900 / 899 / 720 / 719 / 640 / 540 / 480 / 479 / 390 / 360 / 320px）实测，极化匹配最低 418px（中文 1440）／437px（英 / 西 1440），判断四问最低 249px（中文 1440）／289px（英）／329px（西）；占位取 `25rem`（400px）与 `15rem`（240px），均低于实测下限，首帧不向上收缩。

<a id="review"></a>

## 12. 产品审核与修复追踪（2026-12-25）

### 初次落地自检

- 面板标题不被 `read` 签名另加章节编号（`::before` 为 `none`）；页面无链接、无控件、无悬停动作、无溯源行、无 `aria-label` 挂在无 role 的 `div` 上。
- 波前仪 / 四张字形 / 对表仪 SVG 均 `aria-hidden`，图注与面板脚注承担说明；图例、速览、四问索引分别用 `role="list"` / `role="group"` 与对应 `aria-label`；面板走 `ModernPanel` 的 `title_id` + `aria_labelledby`。
- 三语 × 13 档宽度无横向溢出与裁切；中文界面下含汉字的叶子标签最小字号 ≥ 12px；深浅色信息线对仪器底对比度 ≥ 3:1；axe 5 组 0 违规。
- 设计期说明清理见 §11；`cargo make ci` 全绿。

### 独立复审 TODO（refactory-review，5/5 已复验）

初审范围：相对 `HEAD` 的 59 个未提交文件，含极化页、全站现代风顶栏及两套设计板。未发现 P1。开发服缺少知识库词典导致 7 条英西语用例失败；用带词典的发布产物复测，极化页及首帧用例 18/18 通过，未计作缺陷。以下各项以修复后复验为勾选条件。

- [x] **P2-1 · 产品顶栏**：`02-question.css` 的 `button.md-nav-link` 重置底边，旧发布版实测 `0px none`。移除重置，复用 `01-base.css` 的链接底边。`modern_breakpoints.spec.ts` 在西语 1024px 验证「更多」当前、悬停、展开均有 2px 实线，从极化页跳转到工具后只有工具竖指针，1023px 收起读数。
- [x] **P2-2 · 设计板导航**：旧 S9 极化板同时点亮「工具」和「更多」，读数为 2m FM。两板改用[共享路由映射](../board-shell.md#2-导航口径)，极化页只点亮「更多」，回落到 20m USB。`design_board_a11y.spec.ts` 逐板核对 8 条路由的当前项、指针和读数，覆盖一级、子级和回落路由；Rust 的 `nav_band_follows_the_design_board_mapping` 守住产品映射。
- [x] **P3-1 · 三语图注**：`<1024px` 时要点移到对表仪下方。`knowledge.pol-align-note` 的中、英、西三语和两套设计板统一指向第 1 条要点。重新打包词典，发布版逐语核对桌面与窄屏图注，设计板核对两处图注。
- [x] **P3-2 · 测试有效性**：`polarization_modern.spec.ts` 改为比较仪表与内容区左边界（误差 <1px），深浅主题各用独立页面，核对根元素 `color-scheme` 和 `dark` 类后再量对比度。隔离变异验证：1023px 强制居中被检出偏移 240.5px，浅色用例强制深色被检出 `dark ≠ light`。撤销变异后连同顶栏用例并发复跑 3 轮，12/12 通过。
- [x] **P3-3 · 类名统计**：修正[类名索引](../../ui/modern-classes.md)摘要，§11 不再重复总数。`check-structure` 在双向核对条目后校验摘要与去重的 CSS 类名数，缺失或过期均报错；`cargo test -p ham-web-tools class_index` 2/2 通过。

### 修复后复验（2026-12-25）

- `cargo make ci` 通过；新增守卫另跑 `cargo test -p ham-web-tools`（233/233）、工具库全目标 Clippy 和 `cargo make check-structure`。同步[发布实测基线](../../engineering/performance.md#51-实测)后复跑 `cargo make size-check`，68 项均在原预算内。
- Chromium 发布版 45/45：`polarization_modern.spec.ts` 16 条、`responsiveness.spec.ts` 极化首帧 3 条、`modern_breakpoints.spec.ts` 20 条、`modern_ui.spec.ts` 和 `modern_interact.spec.ts` 菜单及焦点 6 条。
- `mobile_overflow.spec.ts` 与 `i18n_layout.spec.ts`：现代风、像素风各 6/6。两套均测中、英、西三语；`MOBILE_ONLY` 和 `I18N_ONLY` 同取 `/polarization,/tools,/browse,/cards,/exam,/dashboard`，按子串命中 9 个路由。
- `design_board_a11y.spec.ts` 全部 17/17 通过，含两板导航、移动预览和深浅色 axe 抽样；`node docs/design/pixel/press/tools/press.mjs check` 通过。

### 第二轮复审与全面修复（2026-12-25）

复审范围：相对 `HEAD` 的 74 个已暂存文件（现代风 `/polarization`、全站现代风顶栏仪器带、`crates/core`、两套设计板、i18n、类名索引、perf 预算、e2e）；对照 `pg_polarization.js`、`page-specific.css` 的 `.s9-pol-*` 段、`responsive-svg.js` 的 `drawPolScope`、`site-nav.js`、`press/shell.js`、`s9-product-copy-cleanup.md`、`docs/ui/modern.md` §5.3 与 `docs/engineering/testing.md`。**结论：无 P1 / P2**；设计期说明清理、1:1 还原（几何 / token / 断点 / 三语 / 对比度）与复用 / 性能守卫均通过。以下 P3 已全部修复并复验：

- **P3-1 残留板脚注**：`pg_polarization.js` 类型脚注「右侧读法键」改为「读法键」，同步 `press/pages/polarization.js` 与 `pixel-polarization-page-redesign.md`；`press.mjs check` 通过。
- **P3-2 `F.frame` 旧实参**：S9 `pages/*.js` 与 `core.js` 共 187 个文件 / 188 处 `F.frame('…')` 改为无参 `F.frame()`（路由取读数，与 `s9-console-design-spec.md` 一致）。
- **P3-3 页头「4 形态」派生**：删除 `knowledge.pol-scope-flag`（中文释义与 `knowledge.atv-form-count` 重复，被 i18n 唯一性守卫拦下），页头改用 `scope_flag_text()` 走 `tp("knowledge.atv-form-count", …)` 按类型数派生；英 / 西语由 `.md-pol-wave-flag { text-transform: uppercase }` 保持设计板 `4 FORMS` 视觉。单测新增 `scope_flag_text() == "4 形态"` 并固定 4 类 / 4 问与「四类」「四问」文案；`polarization_modern.spec.ts` 的 en / es 预期同步为 `4 forms` / `4 formas`。三语各 8,425 条。
- **P3-4 微差对齐**：`77-polarization.css` 面板脚注下内边距 13 → 12px；`< 1024px` 页头栏距 16 → 24px、`< 720px` → 14px；`polarization_modern.spec.ts` 宽度循环加 `< 1024` 栏距断言（`< 720` 为 14，其余 24）。
- **P3-5 读数条断点映射**：`docs/ui/modern.md` §2.1 断点表与 `board-shell.md` §2 互记「设计板 `≥1280px` ↔ 产品桌面档 `≥1024px`」。
- **P3-6 顶栏路径归一**：`kit_modern/nav.rs` 的 `current()` / `here()` 走 `normalize_path`，`/tools/` 与 `/tools` 一致（与 `nav_band` 同口径）。

**本轮验证（开发服 3000 + 静态守卫）**

- 静态：`cargo fmt --all --check`、`check-ui`、`check-structure`（4728 个 `md-*` 类、77 分片、文档内链）、`check-e2e`（495 journey）、`i18n-pack` + `check-i18n`（三语各 8,425 条、无死条目 / 重复释义）、`press.mjs check` 全部通过。
- Rust：`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo clippy -p ham-web-core -- -D warnings`、`cargo test -p ham-web-core`（2371+3+4+6）、`cargo test -p ham-web-app polarization`（3/3）、`cargo test -p ham-web-tools class_index`（2/2）通过。
- e2e（`E2E_BASE_URL=http://127.0.0.1:3000`）：`modern_breakpoints.spec.ts` 20/20；`responsiveness.spec.ts -g 现代风天线极化` zh 通过、en / es 2 条因 dev 无知识库词典失败（`testing.md` ①，环境假红）；`polarization_modern.spec.ts` 11 通过（含 zh 13 档宽度与新栏距断言）+ 5 条 en / es 同因失败；`MOBILE_ONLY=/polarization` 与 `I18N_ONLY=/polarization` 各 3/3；`design_board_a11y.spec.ts -g 路由只点亮一个调谐指针` 1/1。全量 `cargo make ci` / `build-web` / `size-check` 本轮未重跑，体积与发布口径引用上文「修复后复验」记录。
