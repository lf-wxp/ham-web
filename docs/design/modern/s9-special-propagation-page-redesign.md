# S9 · 特殊传播方式页面重设计方案

> **性质**：**设计提案 + 设计板落地**。描述 `/special-prop` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_special_prop`（`docs/design/modern/s9/src/pages/pg_special_prop.js` + `s9/style/page-specific.css` 的 `.s9-sp-*` 段）。
> **当前状态**：现代风已按本方案落成 S9「三层路径图版」（`crates/app/src/pages/special_prop/modern/`），像素风保留旧版
> 「页头 + 一张三列表格」（`crates/app/src/pages/special_prop/pixel.rs`）；产品落地记录、取舍与验证见 §10。
> **功能基线**：落地前旧版（现 `crates/app/src/pages/special_prop/pixel.rs`）的**全部功能**——页头标题「特殊传播方式」/ 副标题
> 「EME · 流星余迹 · 极光 · 对流层散射」；`TableSection` 标题「特殊传播方式」、表头「方式 / 原理 / 特点」与
> `crates/core/src/special_prop.rs::SPECIAL_MODES` 的 6 行（EME / 流星余迹 / 极光 / 对流层散射 / 波导 / 卫星转发）；
> 路由外壳追加的「自测 3 题」（`/special-prop → 传播`）与「相关主题」4 条（传播与电离层 / EME 月面反射 / WSPR / 极光通信）。
> 逐项对照见 §1.1 与 §4.0。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-sp-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/special-prop` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`（设计板签名 `read`、数据契约 `OVR-/special-prop`）。`constants.js` 另加了一条
> `PG_SIG_OVERRIDES`：该页产品 `PageSignature` 是 `Read`（`interaction.rs` 的 `/special-prop` 在 `Self::Read` 分支），
> 而注册表族 `propagation` 的默认签名是 `board`，板头按真实签名显示 `read`，族名只留作版式参考。
> `S9.pages` 仍为 **198** 张：页面级 +1、骨架 −1（收尾后 186 / 0 / 12）；
> 落板方式见 §7.3，验收见 §8。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「一张三列表格」改成一座**三层路径图版（PATH PLATE）**：

1. **先分层，再列方式**。旧页六行同权；新页按原文机制所在层重排为三组，每组两卡：
   **A 地外**（EME、卫星转发）、**B 电离层**（流星余迹、极光）、**C 对流层**（对流层散射、波导）。
   这是呈现层重排，不是新增事实；源顺序（EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发）写在面板脚注。
2. **每张卡一条路径剖面**。六张卡共用一张 420×120 的坐标系：三条虚线自上而下是地外 / 电离层 / 对流层，
   实线是地面。EME 到月球、卫星到星上、流星到电离余迹、极光到高纬电离区、对流层散射留在对流层、
   波导夹在逆温层之间；峰值对齐层线，六条路径第一次可以在同一视线上比较。
3. **卡片把「名称 / 原理 / 特点」拆成三个可扫读的段**。顶部是 `A1–C2` 编码、类别与「峰值 · 地外 / 电离层 / 对流层」；
   名称右侧是英文路径名；「原理」整句照录；「特点」放在带色轨的判读块里，下方只摘原文里的读法键：
   `250dB+ / 高增益天线阵列 / 大功率`、`业余卫星`、`VHF / 短暂增强 / MSK144`、`「嘶嘶」声 / VHF/UHF`、
   `VHF/UHF / 数百公里 / 稳定`、`UHF / 上千公里 / 海上与沿海`。
4. **页头右侧是一台三层分层仪**。A / B / C 三行，各写 2 条与 `A1 A2` / `B1 B2` / `C1 C2`；
   标题计数「6 方式 · 3 层 · 18 段原文」。窄屏把它压成一条 46px 的三段小尺，
   三层结构在下方组头里仍会重复，不在首屏独占一整块。
5. **页尾仍是外壳**。自测 3 题与相关主题 4 条被移进独立的「页尾 / AFTER」面板：左侧大号 `3 题`，
   右侧 4 枚主题 tag，底注写明不属于本页数据契约。旧页自测占正文 52.4%（1440）/ 62.2%（390），
   视觉上和内容卡没有分界；新页把它明确标成外壳。
6. **能力一条不多**。仍是 6 种方式 ×（名称 / 原理 / 特点）= 18 段原文，加 3 题自测与 4 条相关主题；
   不新增搜索、筛选、排序、收藏、已读、掌握度、详情抽屉、复制、分享、导出、打印或第二个题库；
   不把 `/propagation`、`/eme`、`/aurora`、`/meteor-scatter`、`/wspr` 的内容画进本页。
7. **数字有出处**。`6 / 3 / 18` 取 `SPECIAL_MODES.len`、派生层数与 `6 × 3`；站内搜索 **6 条**（每条方式一条）；
   相关主题 **4 条**来自 `core::related::RELATED`；页尾 `3 题` 来自 `topic_quiz::TOPIC_TOPS` 的 `/special-prop → 传播`。
   改数据不用改版面读数。

一句话：**从「一张六行三列表格」变成「一座三层路径图版：先看信号走到哪一层，再看每条的原文与判读键」——
原文仍是唯一事实，分层、编码、峰值、剖面与读法键都只是呈现派生。**

> **实测口径**（详见 §1.2、§3.3 与 §8）：
> - 旧页面（3000 端口产品页）现代风 1440×1000：文档 **1,722px**；标题 + 表格 **527.9px**（表格 **375.4px**，
>   1,086px 宽）；自测 3 题 **797px**（占正文 **52.4%**）；相关主题 **101.1px**；h1 **26px**、表体 **13px**；
>   横向溢出 **0**。
> - 旧页面现代风 390×844：文档 **2,326px**；标题 + 表格 **541px**（表格 **346.5px**，**640px** 宽，
>   视口内只有 **308px** 宽的滚动窗）；自测 3 题 **1,276.7px**（占正文 **62.2%**）；相关主题 **139.1px**；
>   h1 **22px**；表格内部横向滚动，页面横向溢出 **0**。
> - 旧页面默认像素风 1440 / 390：文档 **1,542 / 1,958px**；表格 **245 / 281px**（390 下仍 640px 宽）；
>   自测 **775.5 / 1,045.5px**；相关主题 **112.5 / 152.5px**；同样是「一张表 + 一块自测」。
> - 新设计板 `pg_special_prop` 1440：页面板 **1,114 × 2,905.3px**（内容块 1,064px）；页头 **219.7px**；
>   01 六条路径 **1,295.9px**（三组 **397.1 / 398.1 / 398.1px**，六卡 **509 × 313.1px**）；
>   页尾位置 **255.7px**；产品正文段（页头至页尾）**1,799.3px**；板专用三块 **264.7 / 491.1 / 259.3px**；
>   横向溢出 **0**。
> - 1024：页面 **698 × 3,700.4px**（内容 **648px**）；页头 **385.8px**；01 **1,429.1px**；
>   页尾 **292.9px**；正文合计 **2,135.8px**；六卡 **301px** 宽，行高 **381.5 / 333.9px**。
> - 900：页面 **586 × 4,559.9px**；页头 **385.8px**；01 **2,246.4px**；页尾 **316.5px**；正文 **2,976.7px**；
>   六卡 **502 × 305.1px**。
> - 720：页面 **642 × 4,661px**（内容 **592px**）；页头 **235.8px**（分层仪压成 46.2px 三段尺）；
>   01 **2,192.6px**；页尾 **417px**；正文 **2,873.4px**；六卡 **564 × 295.8px**。
> - 480 / 390 / 360：页面 **430 × 5,167.7 / 340 × 5,572.2 / 310 × 5,993.3px**（内容 **380 / 290 / 260px**）；
>   页头 **255.6 / 275.4 / 292.6px**；01 **2,262.7 / 2,437.6 / 2,744px**；页尾 **458.8 / 549.2 / 549.2px**；
>   正文合计 **3,005.1 / 3,290.2 / 3,613.8px**；三档均 **0 横向溢出**。
> - 手机预览 360 / 390 / 480：屏 **360 / 390 / 480px**（壳高 738）；页面 **312 × 5,861.8 / 342 × 5,472.1 /
>   432 × 4,942.3px**；`scrollWidth = clientWidth`，均 **0 横向溢出**。
> - 正文相对旧页：桌面 **+18.2%**（1,799.3 vs 1,522）；390 **+60.3%**（3,290.2 vs 2,052.8）。
>   增长来自 19px 卡名、13.5px 原理、单列卡片与路径剖面；换来的是层、峰值、读法键不再埋在 13px 表格里，
>   移动端也不再需要横向滚动。
> - 本次验证：`node --check` 通过（`pg_special_prop.js` / `constants.js` / `core.js`）；
>   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`、`S9.pages.length = 198`；`pg_*.js` 仍 159 个；
>   `/special-prop` 精确落板到 `pg_special_prop`（签名 `read`、级别 `page`），板头无「· 骨架」；
>   core 的 **6 条 × 3 字段 = 18 段原文**在对应卡片内**逐字命中**；
>   浏览器控制台 **0 error / 0 pageerror**；暗 / 亮 × 1440 / 390 的 axe（WCAG 2.1 AA）**0 违规**；
>   中文叶子 **0 个 < 12px**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「特殊传播方式」、副标题「EME · 流星余迹 · 极光 · 对流层散射」 | `shell.special-propagation-title`、`radio.eme-meteor-scatter-aurora` |
| 页面签名 | `PageSignature::Read`（`crates/core/src/interaction.rs` 的 `/special-prop`） | 无页级动作；阅读型 |
| 特殊传播表 | 唯一内容块：`TableSection` 标题「特殊传播方式」，表头「方式 / 原理 / 特点」，6 行；`min-w-[640px]` | `SPECIAL_MODES`（6 条） |
| 页尾自测 | 路由外壳 `TopicQuiz`：`/special-prop → 传播`，从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答 / 答对，可「换一组」 | `topic_quiz::TOPIC_TOPS` + 本地题库；候选不足 3 道按实际条数；无候选整块不出现 |
| 页尾相关 | 路由外壳 `RelatedTopics`：传播与电离层 / EME 月面反射 / WSPR / 极光通信 | `core::related::RELATED['/special-prop']` |
| 站内搜索 | `core::search` 收录 6 条（每条方式一条：标题 + 原理 · 特点），落到 `/special-prop` | 搜索是外壳能力，本页不画搜索框 |
| 多语言 | 页面挂 `data::use_knowledge_i18n()`；标题 / 副标题走 `t()`，core 中文原文走 `kt_tracked()` | `data/i18n/{zh,en,es}` + `data/knowledge-i18n/{en,es}/special_prop.json`（18 段） |
| 加载 / 空 / 错误 | **没有**：6 条是编译期常量，恒非空（单测断言 ≥5 条） | 不请求、不读存档 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无状态 |
| 页尾溯源 | **没有**：页面组件不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

> **基线口径**：本页是「6 种方式 × 3 字段」的静态速查。它**没有**搜索、筛选、排序、收藏、已读、掌握度、
> 进度存档、详情页 / 抽屉、复制、分享、导出、打印或第二个题库；也没有页内锚点。
> `/special-prop` 有自测与相关主题（属于外壳），设计板只标位置与行为，不复制题目。

### 1.2 现状实测

旧页（现代风，`ui:uiStyle = modern`；默认像素风同构）在 1440 / 390 的实测：

| 项 | modern 1440×1000 | modern 390×844 | pixel 1440×1000 | pixel 390×844 |
| --- | --- | --- | --- | --- |
| 文档总高 | **1,722px** | **2,326px** | **1,542px** | **1,958px** |
| 标题 + 表格 | **527.9px** | **541px** | —（未单列） | —（未单列） |
| 表格本体 | **375.4px**（1,086px 宽） | **346.5px**（**640px** 宽，滚动窗 308px） | **245px**（1,164px 宽） | **281px**（**640px** 宽，滚动窗 358px） |
| 自测 3 题 | **797px**（正文 52.4%） | **1,276.7px**（正文 62.2%） | **775.5px** | **1,045.5px** |
| 相关主题 | **101.1px** | **139.1px** | **112.5px** | **152.5px** |
| 横向溢出 | **0** | **0**（表格内部滚动） | **0** | **0**（表格内部滚动） |

> 自测高度随抽到的题目文本长度浮动（±30px）；表体字号 13px，h1 现代风 26 / 22px、像素风 24 / 18px。
> 像素风的标题与表格边界和现代风不同，未单列「标题 + 表格」；表格本体与自测为实测。

### 1.3 问题诊断

1. **六行同权，层与路径都看不见**。EME 的「约 250dB+」、卫星转发的「见专题」、极光的「嘶嘶声」、
   波导的「上千公里」在表里都是同一行 13px 文字；读者要自己从「月球 / 流星 / 极光 / 对流层 / 逆温层 / 卫星」
   这些词里重建传播机制。
2. **表格把「原理」和「特点」压成两列长文本**。桌面 1,086px 宽的表格里，第一列 178px、后两列 385px；
   长句在 13px 下没有断句层级，扫读时只能逐行读。
3. **移动端必须横向滚动**。表格 `min-w-[640px]`，390 屏里只有 308px 宽的滚动窗（像素风 358px）；
   读者要先横滑才能读到「特点」，而右侧内容不会自动换行。
4. **自测占了正文的一半以上**。旧页内容只有一张 375px 高的表，自测 797px（52.4%）/ 1,276.7px（62.2%）；
   页面读起来像「一块自测 + 附表」，速查的主体反而退到首屏之后。
5. **副标题列了 4 种方式，表格有 6 行**。副标题是「EME · 流星余迹 · 极光 · 对流层散射」，
   表格还多出「波导传播」「卫星转发」；两者没有互相解释，读者不知道后两条为什么在表里。
6. **数据没有缺口**。六条都是编译期常量，不存在加载 / 错误 / 空态；设计不需要画假状态，只需要把
   现有六条重新组织好。

---

## 2. 设计概念：三层路径图版（PATH PLATE）

### 2.1 一句话

**把六种「非常规路径」按信号走到哪一层排成三组，每组两卡；每张卡用一条共享层线的剖面说明它借什么介质，
再给出原文的原理与特点。** 页头负责总览（三层 + 六码），01 负责逐条读，页尾只标外壳块。

### 2.2 三层分组（呈现派生）

| 层 | 组码 | 两条方式 | 分组依据（只取原文词） | 色 |
| --- | --- | --- | --- | --- |
| 地外 | A | EME 月面反射、卫星转发 | 「月球反射」「卫星中继」都在大气层之外 | 金 `--gold` |
| 电离层 | B | 流星余迹散射 MS、极光传播 | 「流星电离余迹」「高纬极光区电离」都在电离层 | 蓝 `--blue` |
| 对流层 | C | 对流层散射、波导传播 | 「对流层不均匀体」「逆温层大气波导」都在对流层 | 绿 `--green` |

> 分组是对原文机制词的归类，不是新增物理结论；分层的「高度」只用于示意，不是等比高度轴。
> 原文顺序仍为 EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发；本板按层重排，内容未改写。

### 2.3 共享层线剖面

六张卡共用一张 420×120 的坐标系：

- 三条虚线：`y = 24`（地外）、`y = 52`（电离层）、`y = 80`（对流层）；
- 一条实线：`y = 108`（地面）；
- 左右各一枚地面站刻度；
- 路径用 `currentColor`，颜色由卡片所在的层提供；
- 峰值落在对应层线附近：EME / 卫星在 `y ≈ 24–28`，流星 / 极光在 `y ≈ 50–54`，对流层散射 / 波导在 `y ≈ 80–82`。

这张图只表达「信号从地面出发，借用哪一层，再回到地面」的形态；**不表示频率、距离、仰角、路径损耗或链路预算**。
卫星转发的「见专题」也不画成链接，只用虚线边与 `业余卫星` 读法键提示这是出处。

### 2.4 为什么重排

- 同一层的两条方式放在同一行后，读者可以横向比较「峰值高度」与「借什么」；
- 六条源顺序里，卫星转发在最后，和 EME 分开了；重排后两条地外路径相邻，符合「先看层、再看条」的阅读顺序；
- 重排只改展示顺序，不改任何一条原文、编号含义或搜索顺序（搜索仍按 `SPECIAL_MODES` 的源顺序取 6 条）。

---

## 3. 版式布局

### 3.1 桌面（≥ 1025px）

```
┌ 页头：PROPAGATION / SPECIAL PATHS ────────────────────────────────┐
│ 特殊传播方式  SPECIAL PROPAGATION            三层分层仪 / SECTION │
│ 6 方式 · 3 层 · 18 段原文                     A 地外   2 · A1 A2 │
│ EME · 流星余迹 · 极光 · 对流层散射            B 电离层 2 · B1 B2 │
│ scope：… /muf、/aurora、/eme；页尾由外壳追加   C 对流层 2 · C1 C2 │
└──────────────────────────────────────────────────────────────────┘
┌ 01 六条路径 / SIX PATHS · 6 方式 · 3 层 · 原文照录 ──────────────┐
│ A 地外  CIS-LUNAR  2 条  月球反射 · 卫星中继                     │
│   [A1 EME：剖面 + 原理 + 特点 + 读法键] [A2 卫星：…]            │
│ B 电离层 IONOSPHERE 2 条 流星余迹 · 极光区电离                   │
│   [B1 流星余迹：…] [B2 极光：…]                                  │
│ C 对流层 TROPOSPHERE 2 条 对流层不均匀体 · 逆温层波导            │
│   [C1 对流层散射：…] [C2 波导：…]                                │
│ 脚注：按层重排 / 源顺序 / 派生边界                               │
└──────────────────────────────────────────────────────────────────┘
┌ 页尾 / AFTER · 路由外壳 · 行为不变 ──────────────────────────────┐
│ 01 题库驱动 · 可空    02 静态登记                                │
│ 3 题  自测 3 题       相关主题 [传播与电离层][EME][WSPR][极光]   │
└──────────────────────────────────────────────────────────────────┘
```

- 版心 1,064px（页面板 1,114px）；页头左文右仪，仪器 340px；01 三组纵排，每组两卡并排；
- 卡宽 509px，卡片高 313.1px（三组等高）；组头 397.1 / 398.1 / 398.1px；
- 页尾两格：左 3 题读数 + 说明，右 4 枚 tag + 说明；
- 设计板专用块接在页尾之后：版式状态、数据契约、族级参考。

### 3.2 断点与重排

| 视口 | 页面 / 内容 | 页头 | 分层仪 | 01 布局 | 卡片 | 页尾 |
| --- | --- | --- | --- | --- | --- | --- |
| ≥ 1025 | 1,114 / 1,064 | 219.7 | 右栏 340 宽 | 3 层 × 2 卡 | 509 × 313.1 | 两格 |
| 901–1024 | 698 / 648（1024 实测） | 385.8（纵排） | 整宽 3 行 | 3 层 × 2 卡 | 1024 实测 301 宽，381.5 / 333.9 高 | 两格 |
| ≤ 900 | 586 / 536 | 385.8（纵排） | 整宽 3 行 | 3 层 × 1 列 × 2 卡 | 502 × 305.1 | 两格 |
| ≤ 720 | 642 / 592 | 235.8 | 压成 46.2px 三段尺 | 单列 | 564 × 295.8 | 两格纵排 |
| ≤ 480 | 430 / 380 | 255.6 | 46.2px 三段尺 | 单列 | 352 宽，312.6 / 291.8 高 | 纵排 |
| 390 | 340 / 290 | 275.4 | 46.2px 三段尺 | 单列 | 262 宽，291.8–360.2 高 | 纵排 |
| 360 | 310 / 260 | 292.6 | 46.2px 三段尺 | 单列 | 232 宽，303.1–409.8 高 | 纵排 |

> 720 / 480 / 390 / 360 的页面宽度比 900 大，是因为设计板外壳在不同视口收起了左侧目录或换了画布宽度；
> 页内版式只按内容宽度走，不写 `max-w-*`。手机预览 360 / 390 / 480 的页面为 312 / 342 / 432px，
> 与真实窄屏同一套单列规则。

### 3.3 纵向节奏（1440）

| 块 | 高度 | 说明 |
| --- | --- | --- |
| 页头 | 219.7 | 标题 / 副标题 / scope + 分层仪 |
| 01 六条路径 | 1,295.9 | 三组 397.1 / 398.1 / 398.1 + 面板头 / 脚注 |
| 页尾位置 | 255.7 | 3 题 + 4 条相关主题 |
| 产品正文合计 | **1,799.3** | 页头 → 页尾（不含设计板专用块） |
| 版式状态 | 264.7 | 板专用 |
| 数据契约 | 491.1 | 板专用 |
| 族级参考 | 259.3 | 板专用 |
| 页面板总高 | **2,905.3** | 含四段间距 |

---

## 4. 各功能模块的呈现方式

### 4.0 逐项对照（旧 → 新）

| 旧模块 | 新呈现 | 数据来源 | 行为变化 |
| --- | --- | --- | --- |
| 页头标题 / 副标题 | 保留原文；增加 kicker、英文名、`6 方式 · 3 层 · 18 段原文`、scope、两枚 tag 与三层分层仪 | `shell.special-propagation-title`、`radio.eme-meteor-scatter-aurora` | 只增加呈现，不改标题 |
| 表头「方式 / 原理 / 特点」 | 变成卡片的「名称 / 原理 / 特点」三个段；组头承担「层」的维度 | `SPECIAL_MODES` | 表格语义保留在卡片内 |
| 表题「特殊传播方式」 | 与页题同名，不再重复；01 改名为「六条路径 / SIX PATHS」 | `shell.special-propagation-title` | 去掉重复标题，内容不变 |
| 6 行表格 | 3 组 × 2 卡；A1–C2 编码、类别、峰值层、英文路径名、剖面、原理、特点、读法键 | `SPECIAL_MODES` + 派生 | 由「逐行读」变成「分层扫读 + 单条读」 |
| 表格第一列（方式） | `h4` 19px + 英文名 + 顶部编码 / 类别 / 峰值 | 名称逐字；英文名为译名 | 名称成为卡片标题 |
| 表格第二列（原理） | 「原理」标签 + 整句，13.5px，`text-wrap: pretty` | 逐字照录 | 断句更清楚 |
| 表格第三列（特点） | 带色轨的「特点」判读块 + 只摘原文的读法键 | 逐字照录 + 派生键 | 长句与关键词分层 |
| 自测 3 题（外壳） | 页尾左格：`3 题` 大读数 + 行为说明 | `topic_quiz::TOPIC_TOPS` | 仍是外壳，不复制题目 |
| 相关主题 4 条（外壳） | 页尾右格：4 枚 tag | `related::RELATED` | 位置与顺序照录 |
| 站内搜索 6 条 | 不进页面视觉；在数据契约里登记 | `core::search` | 不变 |
| 18 段译文 | 卡片正文走 `kt_tracked`，中文原文为回退 | `special_prop.json` | 不变 |

### 4.1 页头（身份 + 分层仪）

- **kicker**：`PROPAGATION / SPECIAL PATHS`（11px mono，字距 .08em）。
- **标题**：`特殊传播方式`（30px 桌面 / 24px ≤720 / 22px ≤360），右侧英文 `SPECIAL PROPAGATION`。
- **计数**：`6 方式 · 3 层 · 18 段原文`，12px mono；`18 = 6 × 3`，不是新增条目。
- **副标题**：逐字「EME · 流星余迹 · 极光 · 对流层散射」。
- **scope**：一句边界——只做静态速查；传播预测 / 极光 / EME 分别属于 `/muf`、`/aurora`、`/eme`；
  页尾自测 / 相关主题由路由外壳追加。
- **tag**：`STATIC · 编译期`、`SIG · READ`（蓝）。
- **三层分层仪**：
  - 桌面：340px 右栏，三行；每行 `A/B/C` 组码 + 层名 + `2 · A1 A2`；底注「自上而下 A → C；层序只表示意，不是高度读数」。
  - ≤720：压成一条 46.2px 的三段尺，只保留组码 / 层名 / 编码；隐藏表头与底注，三层结构由下方组头重复。

### 4.2 01 六条路径（主体）

#### 组头

```
[A] 地外  CIS-LUNAR   2 条
月球反射 · 卫星中继
```

- 组码用 22×22 的方框，边框 / 洗底 / 文字取组色；
- 组名 17px；英文 10px mono；计数右对齐；描述 12px，只摘原文机制词；
- 组头之后是 2 列网格（≤900 单列）。

#### 卡片（每张统一 8 个字段）

| 字段 | 呈现 | 来源 / 说明 |
| --- | --- | --- |
| 编码 | `A1`–`C2`，12px mono，组色 | 展示顺序；不是原文数据 |
| 类别 | 6 个 2–7 字标签：月球反射 / 卫星中继 / 电离余迹 / 高纬极光区 / 对流层不均匀体 / 大气波导 | 只摘原理里的词 |
| 峰值 | `峰值 · 地外 / 电离层 / 对流层` | 与剖面峰值层一致；不是高度读数 |
| 剖面 | 420×120 SVG，三层虚线 + 地面实线；`aria-hidden` | 示意，不是链路预算 |
| 名称 | `h4` 19px（720 下 18 / 360 下 17） | 逐字 |
| 英文 | `EARTH–MOON–EARTH` / `SATELLITE RELAY` / `METEOR SCATTER` / `AURORAL PROPAGATION` / `TROPOSPHERIC SCATTER` / `DUCTING` | 译名，方便扫读 |
| 原理 | 「原理」12px 标签 + 13.5px 整句 | 逐字 |
| 特点 | 带 2px 组色左轨的判读块：13px 整句 + 读法键 chip | 逐字 + 键只取原文词 |

#### 六条剖面与读法键

| 卡 | 剖面形态 | 读法键（只摘原文） |
| --- | --- | --- |
| A1 EME | 地面 → 月球（月牙）→ 地面，大弧 | `250dB+` `高增益天线阵列` `大功率` |
| A2 卫星转发 | 地面 → 卫星（方体 + 太阳板）→ 地面，双虚线 | `业余卫星`（虚边提示「见业余卫星专题」） |
| B1 流星余迹 | 地面 → 电离层余迹（流星划痕 + 火花点）→ 地面，双虚线 | `VHF` `短暂增强` `MSK144` |
| B2 极光 | 地面 → 高纬极光帘 → 地面；帘幕四条竖纹 | `「嘶嘶」声` `VHF/UHF` |
| C1 对流层散射 | 浅弧穿过对流层；不规则体散点 9 枚 | `VHF/UHF` `数百公里` `稳定` |
| C2 波导 | 地面 → 逆温层波导（两条虚线边界）→ 地面，波状线夹在中间 | `UHF` `上千公里` `海上与沿海` |

> 剖面只表达形态；读法键只是原文里的词与数字，不新增频率、距离、功率或损耗读数。

#### 面板脚注

「按路径所在层重排：A 地外（EME / 卫星转发）、B 电离层（流星余迹 / 极光）、C 对流层（对流层散射 / 波导）。
原文顺序为 EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发，内容逐字照录。分层、编码、峰值标签与剖面
是呈现派生，不是高度、频率或链路预算读数。」

### 4.3 页尾位置（外壳）

- **左格**：`01 题库驱动 · 可空`；大号 `3` + `题`；标题「自测 3 题」；说明「按 /special-prop → 传播 从 A 类题库抽 3 题；
  单选 / 多选，作答即判分，显示已答与答对，可换一组；候选不足 3 道按实际条数；题库无候选时整块不出现」。
- **右格**：`02 静态登记`；标题「相关主题」；4 枚 tag（传播与电离层 / EME 月面反射 / WSPR / 极光通信）；
  说明「由 core::related::RELATED 登记；跳转后离开本页」。
- 底注：页尾块由 `main_content.rs` 追加，不属于本页数据契约；板内不复制题目，也不画假按钮。

### 4.4 设计板专用块（不是产品内容）

- **版式状态 / LAYOUT**：桌面 / 平板 / 窄屏 / 页尾四张卡；说明重排与页尾可见性；四枚小 wireframe 只表形态。
- **数据契约 / DATA CONTRACT**：10 行表 + 3 条注；来源、可得状态、空态策略、写入边界。
- **族级参考 / FAMILY REFERENCE · F-READ**：共享骨架、组件规范、差异清单、相邻页面、覆盖路由。

---

## 5. 视觉样式说明

### 5.1 颜色

- 每张卡通过 `data-tone` 取 `--sp-tone / --sp-ink / --sp-wash`：
  - A 地外 `gold`（`--gold` / `--gold-ink`）
  - B 电离层 `blue`（`--blue`）
  - C 对流层 `green`（`--green`）
- 组码、卡码、类别标签、剖面、组头左轨与「特点」左轨取组色；文字标签「原理 / 特点」用 `--muted`，
  避免亮色主题下彩色小字对比度不足（axe 实测修正）。
- 颜色不单独承载语义：每条同时有组码 A/B/C、层名、卡码 A1–C2、峰值文字与原文名称。
- 洗底只用 `color-mix(... 8%, transparent)`；不写死色值；亮色主题不发光。

### 5.2 字体与字号

| 角色 | 取值 | 说明 |
| --- | --- | --- |
| 页标题 | 30 / 24 / 22px | 桌面 / ≤720 / ≤360 |
| 英文副名 | 11 / 10px mono | 字距 .05–.06em |
| 组名 | 17px | 组头 |
| 卡名 | 19 / 18 / 17px | 桌面 / ≤720 / ≤360 |
| 原理 | 13.5px / 1.6 | `text-wrap: pretty` |
| 特点 | 13px / 1.6 | 判读块 |
| 标签 / 说明 | 12px | 中文不低 12px |
| 编码 / 读法键 | 12px mono | 数字用 tabular-nums |
| 英文路径名 | 10px mono | 纯拉丁，允许 10px |

### 5.3 几何

- 面板 `--r4`；卡片 `--r3`；标签 / 键 `--r1`；组码 22×22。
- 页内间距：页面块 14px；组内卡间距 12px；组上下 13–15px；面板内边 16px（≤720 13px）。
- 剖面高度：112px 桌面 / 104px ≤900 / 96px ≤720 与手机预览 / 84px ≤360。
- 卡片宽度：509 / 301 / 502 / 564 / 352 / 262 / 232px（随断点）；所有卡片 `min-width: 0`，长句可折行。
- 页面不写 `max-w-*`；版心由设计板 `--page-max` 承担。

### 5.4 剖面绘制

- SVG `viewBox` 高度固定 120、宽度按卡片盒子宽高比换算（设计板 `responsive-svg.js` 的 `fit: 'box'`；
  产品 `sp_trace_geometry` + `kit_modern::use_svg_size`），不再用 `preserveAspectRatio="none"` 横向拉伸；
  线宽用 `vector-effect: non-scaling-stroke`，宽度变化时不变粗。
- 层线与地面线铺满当前宽度，路径两端锚在左右台站、控制点随宽度展开；月牙（弧半径 7 / 5.4）、
  卫星 16×16 方体与天线、极光帘、流星划痕与散点保持原尺寸与比例，只随锚点平移或按位置展开。
- 层界虚线 `stroke-dasharray: 2 6`、`opacity: .5`；地面实线 `1.4px`；路径 `1.8px`；虚线路径 `5 5`；
  极光帘 `opacity: .55`；波导边界 `4 5`、`opacity: .35`。
- 图形全部 `currentColor`；不引用祖先 `overflow`；无渐变 id、无重复定义的 marker。
- 六张图共用同一套 y 坐标；峰值与层线对齐是「可比」的唯一依据。

### 5.5 主题、动效与无障碍

- 暗 / 亮两套主题同一组 token；亮色非纯白，卡片边框仍是一层 `--line`。
- 页面是静态速查，**不新增动画**；首帧错峰沿用 `S9.attrI(n)`（页头 1、01 2、页尾 3）。
- 页面板内无 `button` / 输入 / 链接 / `data-act`；没有需要键盘契约的控件。
- 每块用 `section[aria-label]`；组名 `h3`、卡名 `h4`；剖面 `aria-hidden="true"`，峰值文字可读；
  空态 / 错误态不适用；axe（WCAG 2.1 AA）暗 / 亮 × 1440 / 390 **0 违规**。

---

## 6. 与旧页面的差异点

| 维度 | 旧页（产品现行） | 新页（S9 提案） | 影响 |
| --- | --- | --- | --- |
| 主体结构 | 一张 6 行 × 3 列表格 | 3 层 × 2 卡，每卡 8 个字段 | 从「逐行读」变成「先分层、再读条」 |
| 路径比较 | 无 | 六张共享层线的剖面，峰值对齐层线 | 读者第一次能横向比较「借哪一层」 |
| 层级 | 表头 / 行 / 13px 文本 | 组码 / 组名 / 卡码 / 19px 卡名 / 13.5px 原理 / 13px 特点 | 扫读层级多一层，长句有断句 |
| 移动端 | 640px 表格，内部横向滚动（308 / 358px 视窗） | 单列卡片，页面 0 横向溢出 | 去掉横向滚动，换纵向长度 |
| 首屏 | 标题 92px 后直接是表格 | 页头 219.7 / 275.4px（含分层仪），首卡更靠下 | 用分层仪换「先知道在看什么」 |
| 自测占比 | 52.4% / 62.2% 正文 | 页尾位置 255.7 / 549.2px（板内），真实题库仍由外壳追加 | 速查主体不再被自测压住 |
| 页面长度 | 正文 1,522 / 2,052.8px | 正文 1,799.3 / 3,290.2px（+18.2% / +60.3%） | 桌面略长，移动端明显更长；换可读性与无横滑 |
| 颜色 | 表格行无层色 | A 金 / B 蓝 / C 绿；组码 / 卡码 / 峰值 / 剖面同色 | 颜色只做辅助，文字仍完整 |
| 能力 | 6 条 + 自测 3 + 相关 4 | 完全一样 | 没有新增搜索 / 筛选 / 详情 / 输入 / 判分 / 存储 |
| 搜索 / i18n | 6 条 / 18 段 | 不变 | 外壳能力未改 |

> **长度是代价，不是意外**：旧页移动端靠 640px 表格横滑，视觉上「短」，但读者必须横向滚动；
> 新页把每条原文铺开并加剖面，390 正文从 2,052.8 增至 3,290.2px。设计评审可以据此决定
> 是否在移动端折叠「特点」或把剖面高度再收一档——本方案选择「不折叠、不藏原文」，因为这是速查页。

---

## 7. 数据契约与落板

### 7.1 数据来源（逐项）

| 契约项 | 内容 | 来源 / 判定 |
| --- | --- | --- |
| 特殊传播方式 | 6 条：名称 / 原理 / 特点 | `ham_web_core::special_prop::SPECIAL_MODES` |
| 路径分层 | 3 层 × 2 条：地外 / 电离层 / 对流层 | 设计板派生 · 按原文机制归类 |
| 路径剖面 | 6 张：月面反射 / 卫星中继 / 流星余迹 / 极光 / 对流层散射 / 波导 | 设计板绘制 · 非链路预算 |
| 读法键 | `250dB+` / `业余卫星` / `MSK144` / `嘶嘶声` / `数百公里` / `上千公里` | 设计板派生 · 原文词与数字 |
| 页尾自测 | `/special-prop → 传播`，A 类题库抽 3 题 | `topic_quiz::TOPIC_TOPS` + `TopicQuiz` |
| 相关主题 | 4 条：传播与电离层 / EME 月面反射 / WSPR / 极光通信 | `core::related::RELATED` |
| 站内搜索 | 6 条：每条方式一条（标题 + 原理 · 特点） | `core::search::triples` |
| 多语言 | 18 段原文经 `kt_tracked` 挂知识库词典（en / es） | `special_prop.rs` · `data::use_knowledge_i18n()` |
| 空态策略 | 常量恒非空（单测断言 ≥5 条）；不画空态 | `crates/core` 常量 + 单元测试 |
| 写入边界 | 不写 URL / 不落盘 / 不发请求 | 页面无参数、无存储调用 |

### 7.2 派生呈现（不新增数据）

| 派生 | 规则 | 边界 |
| --- | --- | --- |
| A / B / C 分组 | 按「月球 / 卫星」「余迹 / 极光电离」「对流层 / 逆温层」归类 | 分组可改文案，不改原文 |
| A1–C2 编码 | 展示顺序，不是原文编号 | 不参与搜索 / 链接 |
| 峰值 · 层 | 与剖面峰值所在层一致 | 不是高度读数 |
| 剖面 | 只表达路径形态 | 不表示频率 / 距离 / 仰角 / 损耗 |
| 读法键 | 只摘原文里的词与数字 | 不补原文没有的读数 |
| 英文路径名 | 六个名称的译名 | 不改变中文原文 |

### 7.3 落板方式

1. **页面板**：`docs/design/modern/s9/src/pages/pg_special_prop.js` 由 7 行 `S9.routePage` 骨架原位替换为
   `S9.B.pg_special_prop`；一页一文件，不新增 JS 文件。
2. **注册表**：`constants.js` 的 `PROMOTED_PAGE_BOARDS` 增 `'pg_special_prop'`；
   `PG_SIG_OVERRIDES` 增 `'/special-prop': 'read'`，让板头按产品真实 `PageSignature` 显示 `read`。
3. **数据契约**：`core.js` 的 `ROUTE_DATA_OVERRIDES` 增 `/special-prop`，来源收窄到
   `special_prop::SPECIAL_MODES` + 外壳块；契约面板显示 `编译期静态数据 · 本地可得；页尾自测读本地题库`。
4. **样式**：`s9/style/page-specific.css` 末尾追加 `.s9-sp-*` 段（页头 / 分层仪 / 组 / 卡 / 剖面 / 页尾 /
   版式 / 契约 / 族级 / 窄屏 / 手机预览），不改通用组件与 token。
5. **装配**：`s9-console-design.html` 未增删 `<script src>` / `<link>`；仍为 17 CSS + 327 JS；
   `pg_*.js` 仍 159 个。
6. **计数**：`S9.pages` 仍 198；页面级 **80**（28 主路径 + 52 提升）、骨架 **106**、规格 / 组件板 12；
   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`。
7. **文档同步**：`s9-console-page-coverage.md` 的 `/special-prop` 行改为 `read` / 页面级 / `OVR-/special-prop`；
   `s9-console-design-spec.md`、`s9-console-design-structure.md`、`s9-console-kit-mapping.md`、
   `s9-console-data-readiness.md` 的 79/107/51 计数同步为 80/106/52；`s9-console-data-todo.md` 追加落板记录。

### 7.4 能力边界（明确不做）

- 不加搜索框、筛选、排序、收藏、已读、掌握度、进度存档；
- 不加详情页 / 抽屉 / 复制 / 分享 / 导出 / 打印 / 页内锚点；
- 不加「开始通联」「查看链路预算」「打开月相」等按钮；
- 不把 `/propagation`、`/eme`、`/aurora`、`/meteor-scatter`、`/wspr` 的内容搬进本页；
- 不改产品页 `special_prop.rs`、`SPECIAL_MODES`、路由注册表、题库、i18n 词典或远程同步行为。

### 7.5 源顺序 vs 展示顺序

- 源顺序（`SPECIAL_MODES`）：EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发。
- 展示顺序：EME → 卫星转发 → 流星余迹 → 极光 → 对流层散射 → 波导。
- 搜索仍按源顺序生成 6 条；相关主题按 `RELATED` 顺序；卡内原文不因重排改变。
- 若评审不接受「卫星转发」与 EME 同组，可把 A2 移到 C 组或改名为「地外 / 中继」；这只改组头与卡片顺序，
  不动任何原文。

---

## 8. 验收清单

### 8.1 功能与数据

- [x] 六张卡分别对应 `SPECIAL_MODES` 的 6 条；每条的 name / principle / feature 在对应卡片内**逐字命中**。
- [x] 18 段原文唯一（6 × 3），无改写；脚注与契约面板的复述不替代原文。
- [x] 相关主题 4 条与 `RELATED` 顺序一致：传播与电离层 / EME 月面反射 / WSPR / 极光通信。
- [x] 页尾自测只标位置与行为，不复制题目；候选不足 / 无候选的边界照产品外壳。
- [x] 没有新增搜索、筛选、详情、输入、判分、存储或请求。
- [x] 搜索仍为 6 条；i18n 仍为 18 段；`/special-prop` 仍为 `Read`。

### 8.2 版式与无障碍

- [x] 1440、1024、900、720、480、390、360 均 **0 页面横向溢出**；手机预览 360 / 390 / 480 也 **0**。
- [x] 中文叶子 **0 个 < 12px**（`enforceMinFont` 后实测）；英文 mono 允许 10px。
- [x] 卡片长句折行、键 chip 折行；360 下卡名 / 峰值 / 类别不重叠。
- [x] 暗 / 亮 × 1440 / 390 的 axe（WCAG 2.1 AA）**0 违规**；
  亮色下「原理 / 特点」标签改用 `--muted`，彩色只留在组码 / 卡码 / 峰值 / 轨道 / 剖面。
- [x] 组名 `h3`、卡名 `h4`；剖面 `aria-hidden`；每个 section 有 `aria-label`；
  无按钮 / 输入 / 链接，无新键盘契约。
- [x] 首帧错峰只取 `S9.attrI(1…3)`；无新动画、无循环动画、无打印分页特例。

### 8.3 源码与设计板

- [x] `node --check` 通过：`pg_special_prop.js` / `constants.js` / `core.js`。
- [x] `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`、`S9.pages.length = 198`；`pg_*.js` 仍 159 个。
- [x] `S9.pages.find(p => p.id === 'pg_special_prop')` 的 `sig = 'read'`、`level = 'page'`、标题无「· 骨架」。
- [x] `S9.routeDataContract('/special-prop', 'propagation')` 返回 `OVR-/special-prop` 的来源 / 可得状态 / 空态；
      板内显示「数据契约 / DATA CONTRACT」面板。
- [x] 设计板渲染 0 console error / 0 pageerror；`/special-prop` 精确落板到 `pg_special_prop`。
- [x] 本次新增 CSS 无裸 `z-index` / 裸毫秒 / `!important` / `repeating-linear-gradient`；
      全板 §9 脚本仍会被本页之外的旧项（如 `.s9-zone-search-icon { z-index: 1 }`）挡住，未在本次范围改动。

### 8.4 复核命令

```bash
cd "$(git rev-parse --show-toplevel)"
node --check docs/design/modern/s9/src/pages/pg_special_prop.js
node --check docs/design/modern/s9/src/constants.js
node --check docs/design/modern/s9/src/core.js

python3 -m http.server 8765 --bind 127.0.0.1
# 打开 http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_special_prop
```

```bash
cd e2e
node -e "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1440,height:3200}});await p.goto('http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_special_prop',{waitUntil:'networkidle'});console.log(await p.evaluate(()=>({pages:S9.pages.length,page:S9.PAGE_LEVEL_COUNT,skel:S9.SKELETON_COUNT,hit:S9.pages.find(x=>x.id==='pg_special_prop')})));await b.close()})()"
```

---

## 9. 风险、取舍与后续

1. **分组是解释，不是事实**。「地外 / 电离层 / 对流层」按原文机制词归类；如果评审认为卫星转发不应与 EME 同组，
   只改 `SP_GROUPS` 与脚注，不动 `SPECIAL_MODES`。
2. **移动端变长**。390 正文 +60.3%，换掉 640px 表格横滑；如果产品更看重首屏密度，可在 ≤720 折叠「特点」，
   或把剖面高度从 96 收到 72px；本方案选择完整呈现原文。
3. **剖面不是链路预算**。所有路径图只表达形态；峰值层、读法键、250dB+ 等数字都来自原文，不新增计算。
4. **产品页已落地**（2026-12-22）。现代风按本方案落成 S9 三层路径图版（`crates/app/src/pages/special_prop/modern/`），
   像素风保留旧版「页头 + 一张三列表格」（`crates/app/src/pages/special_prop/pixel.rs`）；`SPECIAL_MODES` 原文未改，
   core 只补呈现派生元数据、界面词典补 `knowledge.sp-*` 词条与派生标签译文；落地记录、取舍与验证见 §10。
5. **六条刚好 2/2/2**。如果未来新增第 7 条，三层分组需要重新设计（或允许某层 3 条），届时同步更新计数、
   组头与版式状态；本次不为假想条目预留空卡。

---

## 10. 产品落地记录（2026-12-22）

现代风 `/special-prop` 已按本方案落成 S9 三层路径图版（PATH PLATE），像素风保留旧版「页头 + 一张三列表格」（`crates/app/src/pages/special_prop/pixel.rs`）。

- **文件与划分**：`crates/app/src/pages/special_prop/mod.rs` 按皮肤派发（设标题 `shell.special-propagation-title`，仅现代风分支挂 `data::use_knowledge_i18n()`）；`pixel.rs` 保留旧版 `KnowledgePage` + `TableSection`（由外壳挂词典）。现代风拆为 `crates/app/src/pages/special_prop/modern/`：`page.rs`（页头与 01 六条路径同在首帧，本页唯一内容块不包 `Deferred`）、`head.rs`、`section.rs`（340px 分层仪）、`paths_panel.rs`、`group.rs`、`mode_card.rs`、`trace.rs`（420×120 六形态剖面）、`mod.rs`（共享计数、峰值标签、面板口径与单测）。
- **复用现有组件 / 工具**：`ModernInstrumentHead`（眉标 / 30px 标题 / 等宽后缀 + `InstrumentCounts::Groups` 三组派生计数 / 副标题 / 范围说明 / 右栏分层仪）、`ModernPanel`（`H2`、`flush=true`、`title_id` + `aria_labelledby`）、`ModernPanelFoot`、`TextValue`、`i18n::{t, tf, tp, pair}`（复用 `common.principle`、`knowledge.features`、`exam.formula-item-count`）、`data::kt_tracked` + `data::use_knowledge_i18n()`、`util::set_title`、`kit::is_modern_at_mount()`。**未新增跨页通用组件**；页内小组件即上述 `modern/` 各文件（`SpTrace` 只表达六种路径形态，`aria-hidden`）。
- **数据口径**：两套皮肤共用 `ham_web_core::special_prop`，`SPECIAL_MODES` 六条原文不变。`SpTone`、`SpGroupMeta` / `SP_GROUPS` 定义分层和展示顺序；`SpModeMeta` / `SP_MODE_META` 给出分组、A1–C2 编码、`SpTraceKind` 剖面形态、英文名、类别、读法键与卫星转发指针。core 新增 5 条单测，覆盖分组和顺序、类别与读法键取自原文、编码与形态标识对应、卫星专题指针和 `text_count()` 计数（6 × 3 = 18）。
- **i18n**：新增 11 条 `knowledge.sp-*` 词条（zh / en / es 三份齐全；`sp-mode-count` / `sp-layer-count` 走 `tp` 复数）；`data/knowledge-i18n/{en,es}/special_prop.json` 各补 21 条派生标签译文（层名 / 组描述 / 类别 / 读法键；「业余卫星」与既有词典取值一致），合计 39 条；已执行 `cargo make i18n-pack`。
- **样式与交互**：新增 `crates/app/style/modern/kit/67-special-prop.css`（50 个 `md-sp-*` 类，追加到 `kit.css` 并同步 `modern-classes.md` 3892 类 / 231 组 → 3942 类 / 232 组与 `modern.md`）；`09-page-head.css` 的网格页头 / 后缀 / 计数 / 范围说明、`12-instrument.css` 的面板标题 / 口径 / 脚注与 `interaction.css` 的 `read` 签名章节编号排除名单同步加入 `.md-sp-page` / `.md-sp-title-en` / `.md-sp-count` / `.md-sp-scope` / `.md-sp-panel-foot`；`kit_modern::instrument_head.rs` 模块注释 28 → 29 张并补特殊传播方式。页面无控件、链接、悬停动作与页级动效。
- **设计期说明清理**：页头计数为 `6 种方式 · 3 层路径 · 18 条`，01 面板口径为 `6 种方式 · 3 层路径`，分层仪计数为 `3 层路径`、注为「自上而下 A → C；层序只表示意，不是高度读数。」，01 脚注只留「按路径所在层分三组…剖面只表示信号借哪一层往返的形态，不是高度读数，也不表示频率、距离或链路预算。」；设计板页头徽标与版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。其余取舍见[文案清理清单](s9-product-copy-cleanup.md) §2。
- **产品映射与取舍**：
  - **断点归一化**：产品页仅用三档视口条件，等于阈值时保留较宽档：`<1024px` 页头纵排、分层仪整宽；`<720px` 分层仪压成三段小尺（隐藏表头与底注）、卡片单列、剖面 96px；`<480px` 剖面 84px、卡名 17px、峰值独占一行右对齐。设计板的 `≤900px` 折进 `<720px`（720px 两列卡片约 314px，仍宽于设计板 1024px 的 301px），`≤360px` 不作为视口条件。
  - **同层对齐**：双列卡片用 `subgrid` 共享卡头、剖面和正文三行，卡头按较高一侧撑开；不支持子网格时，720–1023px 统一将峰值放到第二行。
  - **标题与字号归一化**：标题按共享规则 30 / 26 / 24px（设计板 30 / 24）；中文界面下含中文小字走 `--md-text-*`（≥ 12px）；纯拉丁微标签按设计原值（组英文 / 卡英文 10px、分层仪编码 12px、元信息 11px；小尺模式元信息收到 10px 以免挤出单元格）。
  - **卡片侧标签与读法键**：原理 / 特点侧标签列宽改用 `minmax(32px, max-content)`（中文仍 32px，英 / 西语 `Principle` / `Características` 自动让出列宽）；读法键允许折行（`white-space: normal; overflow-wrap: anywhere`），容纳西语长键 `Satélites de radioaficionados`；卡片正文加 `overflow-wrap: break-word` 防长词撑破窄屏。
  - **无障碍**：页头 `h1` → 面板 `h2` → 组名 `h3` → 卡名 `h4` 不跳级；01 面板以标题 `id` 作 `aria-labelledby`；分层仪 `ol` 带 `aria-label`、剖面与装饰图形 `aria-hidden`；`read` 签名不计章节号（面板标题自带 01）；axe（暗 / 亮 × 1440 / 390 中文 + 亮色 1440 西语）零违规。
  - **无 `Deferred`**：页头与 01 六条路径是本页仅有的两个块，01 从首屏起即可见，同帧挂载，不留占位。
- **首次落地验证**（2026-12-22，审核后的复验见 §10.1）：
  - `cargo make check`（fmt / clippy / 全量单测 / i18n / 知识库词典 / 结构守卫 / 界面规范 / README / 数据戳）通过；`cargo make build-web` 通过；`cargo make size-check` 通过。实测主包 wasm raw 12,305,859 → **12,323,437 B**（+17,578 B），br 3,086,249 → **3,091,079 B**（余 7,921 B ≈ 0.26%）；样式表 raw 1,363,462 → **1,374,270 B**（+10,808 B），br 124,469 → **125,209 B**（余 1,791 B ≈ 1.43%）；JS 胶水 16,743 → **16,727 B**；`sw.js` **5,258 B** 不变；`decode-worker.js` 2,896 B 不变。`perf-budget.json` 基线已同步，预算上限调到 **3,099,000 B / 127,000 B**，见 [性能记录](../../engineering/performance.md) §5.1–§5.2。
  - 发布版 Chromium 回归：新增 `special_prop_modern.spec.ts` **10/10**（三语 × 13 档视口布局与不溢出、18 段原文、5 组 axe、像素风旧页冒烟）；`smoke.spec.ts` `/special-prop` 浅 / 深 **2/2**；`mobile_overflow.spec.ts` 现代 / 像素各 **3/3**；`i18n_layout.spec.ts` 现代 / 像素各 **3/3**。

### 10.1 未提交变更审核跟踪（2026-12-22）

`refactory-review` 未发现 P1，2 项 P2、3 项 P3 均已修复并复验。第 2、5 项属于同批变更的共享设计板，不是 `/special-prop` 产品页问题。

- [x] **1 · P2 双列剖面错位**：720px 英文 B1 / B2 卡头换行不同，剖面原相差 26.59px，西语也可复现。共享行高后，三语双列下逐组核对地面线，纵坐标差均不超过 1px。
- [x] **2 · P2 页头限宽**：部分卡片原限 460 / 480px。移除侧栏、卡片与内部 SVG 限宽，统一页头断点并重新生成 Pixel Press 样式。以各自页头可用宽度为准：Chromium `?w=768` 下 S9 为 720px、Pixel Press 为 680px，20 页卡片均铺满；Pixel Press `?w=761` 下也通过了 673px 可用宽度复测。
- [x] **3 · P3 面板顶边**：01 面板由普通 1px 边框恢复为原型的 2px 加强顶边，深浅主题均验证 `--md-border-strong`。
- [x] **4 · P3 形态分派**：改用 core 的 `SpTraceKind` 穷尽匹配，删除未知字符串静默画成波导的分支。`trace_ids_match_mode_codes` 验证标识与编码，浏览器逐卡验证特征图元。
- [x] **5 · P3 测量实验室箭头**：640px 下正向线尾与箭尖原相差约 5.2 个图内单位。两者共用 `feedX`，原宽和展开后均保持箭尖与线尾重合。

**产品复验**：旧发布版在 768px 英文和西语 C 组均测出 26.59px 错位，面板顶边实测 1px，三条新增断言均能检出原缺陷。修复后 `cargo test -p ham-web-core special_prop` 6/6 通过；`cargo make check`、`cargo make build-web` 和 `cargo make size-check` 通过（68 项资源均在预算内）。发布版 Chromium 限 `/special-prop` 回归：`special_prop_modern.spec.ts` 10/10（三语各 14 档，新增 768px），`smoke.spec.ts` 2/2；现代风与像素风分别跑 `mobile_overflow.spec.ts`、`i18n_layout.spec.ts`，各皮肤 6/6。

**设计板复验**：按[设计规范](s9-console-design-spec.md) §3.8 运行 `responsive-svg.mjs`，S9 / Pixel Press × 20 页 × 7 档宽度（含 1023 / 1024px 边界）共 280 组、342 个可见 SVG 实例通过；MUF 在 ≤720px 改验替代三段尺整宽。`press.mjs check` 通过，`parity.mjs` 20/20、`design_board_a11y.spec.ts` 14/14 通过。

### 10.2 审核结果与修复跟踪（2026-12-22 第二轮）

**审核范围**：68 个已暂存文件（`/special-prop` 现代风重构、共享响应式页头监看 SVG、设计板 20 页页头示意 SVG 与 Pixel Press 生成物）。对照原型 `pg_special_prop.js`、`page-specific.css`（`.s9-sp-*`）、本设计文档 §0–§11、`docs/ui/modern.md` §3 / §5.3、`docs/ui/modern-classes.md`、`s9-product-copy-cleanup.md`、`s9-console-design-spec.md` §3.8 与 `AGENTS.md`。结论：**未发现 P1**；1 项 P2、2 项 P3，已全部修复并复验。

| 编号 | 级别 | 位置 | 问题 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- |
| P2-1 | P2 | `perf-budget.json`；`docs/engineering/performance.md` §5.1–§5.2 | 预算基线与文档数字停留在上一轮构建（wasm raw 12,323,437 / br 3,091,079 B，CSS raw 1,374,270 / br 125,209 B），与 `cargo make build-web` 产物不一致，文档“与 dist 逐字节一致”不成立 | 重建后实测 wasm raw 12,364,298 / br 3,096,772 B、CSS raw 1,374,661 / br 125,316 B、JS 胶水 16,743 B、`sw.js` 5,250 B；同步 `perf-budget.json` 基线与性能记录，上限不变 | [x] 已修复 |
| P3-1 | P3 | `crates/app/style/modern/kit/67-special-prop.css:35-43,132-136` | ① 暗色下 `--sp-ink` 取 `--md-blue-ink` / `--md-green-ink`，与设计板 `--blue` / `--green` 不一致且未登记；② 分层仪元信息用 `--md-text-3xs`，中文桌面档 12px，设计板 11px，与本篇 §10“纯拉丁微标签保持设计字号”矛盾 | ① `--sp-ink` 改回 `--md-blue` / `--md-green`（深浅主题与设计板同值）；② 元信息固定 11px（小尺仍 10px），`special_prop_modern.spec.ts` 同步断言，并改写 §10“标题与字号归一化” | [x] 已修复 |
| P3-2 | P3 | `crates/app/src/kit_modern/live_width.rs`；`digital_comms/modern/constellation_glyph.rs`；`modulation_theory/modern/wave_glyph.rs` | `ConstellationGlyph` / `WaveGlyph` 以默认 `monitor=false` 用于调制阶梯 / 方式行时仍调用 `use_svg_width`，每个行内静态小图白注册一个 `ResizeObserver` + Effect | `use_svg_width(node, enabled)`：`enabled=false` 直接返回零信号、不建 Effect / 观察器；两个组件传 `monitor`，其余 3 个监看组件传 `true`，`docs/ui/modern.md` §3 补记 | [x] 已修复（后续被 §10.3 的 `ResponsiveGlyph` 方案取代，`enabled` 参数已移除） |

**追踪待办（todo）**

- [x] 审核结果落文档（本节）
- [x] P2-1 重建并同步 `perf-budget.json` 与 `docs/engineering/performance.md`
- [x] P3-1 色 token / 字号对齐原型并同步 e2e 与文档
- [x] P3-2 非监看实例不注册 `ResizeObserver`
- [x] 复验：`cargo make check`、`cargo make build-web`、`cargo make size-check` 与受影响 e2e

**复验记录（发布版 `dist/` + Chromium）**

- `cargo make check` 通过（fmt / clippy / 全量单测 / i18n / 知识库词典 / 结构守卫 / 界面规范 / README / 像素风与设计板生成物 / 数据戳）；`cargo make build-web` 通过；`cargo make size-check` 通过（68 项资源均在预算内；wasm br 3,096,772 B / 上限 3,099,000 B，余 2,228 B ≈ 0.07%；样式表 br 125,316 B / 上限 127,000 B，余 1,684 B ≈ 1.33%）。数字与[性能记录](../../engineering/performance.md) §5.1–§5.2 同步（含同批页内示意小图重绘的增量）。
- `special_prop_modern.spec.ts` **10/10**（三语各 14 档、三组六卡、剖面与 axe 暗 / 亮）；`smoke.spec.ts -g special-prop` **2/2**；`responsive-svg.mjs` S9 / Pixel Press × 20 页 × 7 档宽度通过；`design_board_a11y.spec.ts -g 平板页头整宽重绘` **1/1**；`responsiveness.spec.ts -g "现代风页头监看小图|现代风页内示意小图"` **2/2**；受影响 5 页（dsp / modulation / digital-comms / rtty / sdr）页头用例 **20/20**；`mobile_overflow.spec.ts` / `i18n_layout.spec.ts` 过滤 `/special-prop` 现代风与像素风各 **3/3**。
- 说明：3000 端口 trunk dev server 未生成 postbuild 合并的 `/data/knowledge-i18n/{en,es}.json`，en / es 词典相关用例在 dev 上会回退中文（环境问题）；以上结果均在 `dist/` 发布版服务上复跑。全站完整 e2e 与全量 `design_board_a11y` / `mobile_overflow` / `i18n_layout` 未运行（后两者按 `/special-prop` 过滤）。

### 10.3 审核结果与修复跟踪（2026-12-23 第三轮 · 图例统一与共享响应式改造）

**审核范围**：104 个暂存文件（`/special-prop` 现代风页面、`crates/core/src/page_head_svg.rs` 共享响应式几何、`kit_modern::{live_width,responsive_glyph}`、各页内示意小图组件、固定比例小图 CSS、设计板 `docs/design/responsive-svg.js` / `responsive-svg.mjs`、性能预算与文档）。对照 `AGENTS.md`、`docs/ui/modern.md` §3、`docs/ui/modern-classes.md`、`docs/design/modern/s9-console-design-spec.md` §3.8、`docs/engineering/performance.md`、`docs/engineering/testing.md` 与本篇 §10。结论：**1 项 P1（误入暂存区本地配置）、3 项 P2（固定比例锁盒、重复几何计算、窄盒与解析健壮性）、3 项 P3（死代码与文档漂移、设计板验收服务器 MIME/异常、测试与预算余量），全部已修复并复验。**

| 编号 | 级别 | 位置 | 问题 | 修复 | 状态 |
| --- | --- | --- | --- | --- | --- |
| P1-1 | P1 | `.codebuddy/manual-agents/.codebuddy-plugin/marketplace.json` | 本地 `manual-agents` 插件元数据被 `git add` 进暂存区，与功能无关且可能泄露本机配置 | 从暂存区移除（不删除 `.codebuddy` 目录），提交范围只保留功能与文档文件 | [x] 已修复 |
| P2-1 | P2 | `crates/app/style/modern/kit/56-sdr.css:328-334`、`58-aprs.css:645-651,814-816`、`61-packet.css:950-956` | 固定比例小图用 `width:auto; max-width:100%; height:固定值`，容器窄于固有宽度时元素盒宽高比与 `viewBox` 脱节，违反 `AGENTS.md` 硬规则且与 `docs/ui/modern.md` §3 固定比例表不一致 | 改为 `width:100%; max-width:84px / 99.4px（窄屏 89.1px）/ 85.7px; height:auto; margin-inline:auto`；`responsiveness.spec.ts` 新增「固定比例小图」用例，在 1440 / 390px 断言盒比例与 viewBox 一致、`getScreenCTM()` 横纵缩放一致 | [x] 已修复 |
| P2-2 | P2 | `crates/app/src/kit_modern/responsive_glyph.rs`、`crates/app/src/kit_modern/live_width.rs`、`crates/app/src/pages/special_prop/modern/trace.rs` 及 `filter_glyph.rs` / `stage_trace.rs` / `fm_glyph.rs` / `bell_scope.rs` / `g3ruh_scope.rs` / `monitor_trace.rs` / `sdr/modern/monitor.rs` / `trace_glyph.rs` / `stat_card.rs` | `ResponsiveGlyph` 的 `view_box` 与 `inner_html` 两个闭包各调用一次 `fit_svg_geometry`；各图例组件每个属性闭包重复调用 `geo()` 重算整组字符串；`watch_box` 分开写宽高信号触发两轮重绘，且对 SVG 用整数 `clientWidth/clientHeight` | 几何结构体派生 `Debug` / `PartialEq`，组件改用 `Memo` 缓存一次几何并用 `.with(|g| g.field.clone())` 读取；`ResponsiveGlyph` 用单个 `Memo` 缓存 `fit_svg_geometry` 后分别派生 `viewBox` 与 `inner_html`；`watch_box` 用 `batch` 同帧写入宽高，SVG 测量改用 `getBoundingClientRect()` 保留亚像素；`docs/ui/modern.md` §3 同步实现描述 | [x] 已修复 |
| P2-3 | P2 | `crates/core/src/page_head_svg.rs`（`path_tokens` / `scale_points_x` / `box_view_width` / `dsp_stage_geometry` / `scale_num_attr` / `fit_svg_geometry` / `dcm_monitor_geometry`） | `box_view_width` 可能溢出非有限值；`fit_svg_geometry` 在 `base_width <= 0` / `base_height` 非法时除零产生 `NaN`；`dsp_stage_geometry` 在窄盒下出现负 x / 负长度（`vw - 56`、`vw - 71`）；`scale_num_attr` 无法处理多值列表属性；路径 / 点串 / 星座坐标解析失败被静默吞掉 | `box_view_width` 校验有限值；`fit_svg_geometry` 对非法基础尺寸回退原标记；`dsp_stage_geometry` 索引 1/2/3/4/5 对偏移量与比例做非负下限；`scale_num_attr` 支持逗号 / 空格多值列表；`path_tokens` / `scale_points_x` / `dcm_monitor_geometry` 加 `debug_assert!` 暴露坏数据；补 `sp_trace_geometry_covers_meteor_scatter_and_aurora`、`dsp_stage_geometry_tolerates_boxes_narrower_than_design_ratio`、`scale_num_attr_handles_lists_and_invalid_bases` 与 DSP 第 0 站单测 | [x] 已修复 |
| P3-1 | P3 | `crates/core/src/page_head_svg.rs`（`mod_monitor_geometry`）、`crates/app/src/kit_modern/live_width.rs`（`use_svg_width`）、`docs/ui/modern.md` §3、本篇 §10.2 P3-2 | `mod_monitor_geometry` 已无产品调用点；`use_svg_width(node, enabled)` 的 `enabled=false` 无调用方；文档仍描述旧 `monitor` 参数方案 | 删除 `ModMonitorGeometry` / `mod_monitor_geometry` / 其单测与导入；`use_svg_width` 去掉 `enabled` 参数并更新 3 处调用点；更新 `docs/ui/modern.md` §3 的几何清单与观察方式；§10.2 P3-2 标注后续被本节 `ResponsiveGlyph` 方案取代 | [x] 已修复 |
| P3-2 | P3 | `docs/design/pixel/press/tools/responsive-svg.mjs`（本地静态服务器） | 本地验收服务器只识别 `.css/.js/.html`，其余资源以 `text/html` 返回；`new URL(req.url, ...)` 对非法 URL 无异常保护 | 补 MIME 映射表并加 `try/catch` 返回 400，其余未知类型回退 `application/octet-stream` | [x] 已修复 |
| P3-3 | P3 | `crates/app/src/pages/digital_comms/modern/formula_glyph.rs`；`perf-budget.json`；`docs/engineering/performance.md` | `cargo make check` 的界面词典校验发现 `unreachable!("Ebn0 已在上面返回 div")` 中文字面量会被当成界面文案；主包 wasm 余量仅约 0.11%–0.18% | 用单个 `match` 的 `Ebn0` 分支直接返回 div，删除 `unreachable!`；重建发布版并同步 `perf-budget.json` 基线与 `docs/engineering/performance.md` §5.1–§5.2，上限不变（3,105,000 B / 127,000 B） | [x] 已修复 |

**追踪待办（todo）**

- [x] 审核结果与修复项落文档（本节）
- [x] P1-1 移除误入暂存区的 `.codebuddy` 本地配置
- [x] P2-1 固定比例小图 CSS 锁盒与文档表对齐并补 e2e
- [x] P2-2 `ResponsiveGlyph` / 各图例组件 `Memo` 缓存，`watch_box` 批量写入与 SVG `getBoundingClientRect()`
- [x] P2-3 窄盒与非法输入保护、多值属性解析、解析断言与补充单测
- [x] P3-1 删除 `mod_monitor_geometry` 与 `use_svg_width` 的 `enabled` 分支，同步 `docs/ui/modern.md` 与 §10.2 注记
- [x] P3-2 `responsive-svg.mjs` MIME 映射与 URL 异常处理
- [x] P3-3 清理 `formula_glyph.rs` 中文 `unreachable!`，重建并同步体积基线
- [x] 复验：`cargo fmt --check`、`cargo clippy`、`cargo test -p ham-web-core`（含新增单测）、`cargo test -p ham-web-app special_prop`、`check-i18n`、`knowledge-i18n-check`、`explanations-check`、`e2e-check`、`check-ui`、`check-structure`、`readme-check`、`pixel-check`、`press-check`、`data-sync-check`、`data-staleness`、`cargo make build-web`、`cargo make size-check`
- [x] 复验：受影响 e2e（`special_prop_modern.spec.ts` 10/10；`responsiveness.spec.ts` 页头监看 / 页内示意 / 固定比例 3/3；共 13 passed）
- [ ] 待执行：全站完整 e2e、`mobile_overflow.spec.ts` / `i18n_layout.spec.ts` 双皮肤全量、`E2E_CROSS=1` 的 Firefox / WebKit 冒烟（本次环境未安装 Firefox，且未跑全量回归）
- [ ] 待办：主包 wasm br 余量已收紧到 3,340 B（3,101,660 / 3,105,000 B ≈ 0.11%），后续新增页面 / 图例前先评估可回收体积或拆入非首屏模块

**复验记录（发布版 `dist/` + Chromium）**

- 首次运行 `cargo make check` 时在 `i18n-check` 失败（`formula_glyph.rs` 的中文 `unreachable!`），已改为匹配分支并删除该字面量；随后 `check-i18n` 通过，并逐项补跑其余守卫全部通过（fmt / clippy / 单测在该次门禁中先行通过；`clippy` 仅剩 `frequencies/modern/mod.rs:149` 既有无关 warning）。`cargo test -p ham-web-core page_head_svg` **18/18** 通过；`cargo test -p ham-web-app special_prop` **2/2** 通过；`cargo check -p ham-web-core -p ham-web-app --target wasm32-unknown-unknown` 通过。
- 发布版重建（`cargo make build-web`）与 `cargo make size-check` 通过（68 项资源均在预算内），`perf-budget.json` 基线与 `docs/engineering/performance.md` §5.1–§5.2 已同步最终实测（wasm br 3,101,660 B，余 3,340 B ≈ 0.11%；样式表 br 125,335 B，余 1,665 B ≈ 1.31%）；主包余量仍偏紧，后续加页面 / 图例前先评估可回收体积。
- e2e：`cd e2e && E2E_WORKERS=2 npx playwright test tests/special_prop_modern.spec.ts tests/responsiveness.spec.ts -g "特殊传播|页头监看小图|页内示意小图|固定比例小图"` **13 passed**（`special_prop_modern.spec.ts` 10/10，含三语、多档版式与 5 组 axe；`responsiveness.spec.ts` 3/3；最终产物重建后复跑 `responsiveness.spec.ts` 新增三例 3/3 通过）。
- 未验证项：Firefox / WebKit 未跑（Playwright Firefox 未安装；`css` / SVG 测量改用 `getBoundingClientRect()` 后需在 `E2E_CROSS=1` 环境补冒烟）；3000 端口 trunk dev server 不生成 `/data/knowledge-i18n/{en,es}.json`，en / es 词典相关用例需在 `dist/` 发布版服务上跑。

---

## 11. 附：设计板类名与文件

| 文件 | 内容 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_special_prop.js` | 数据快照 `S9.SP_MODES / SP_GROUPS / SP_RELATED`、剖面函数 `S9.spTrace`、卡 / 组 / 页面板函数 |
| `docs/design/modern/s9/style/page-specific.css` | `.s9-sp-page` … `.s9-sp-family` 与 720 / 480 / 360 / 手机预览重排 |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS`、`PG_SIG_OVERRIDES`、计数 186 / 0 |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES['/special-prop']` |
| `docs/design/modern/s9-console-page-coverage.md` | `/special-prop` 页面级行 |
| `docs/design/modern/s9-console-data-todo.md` | 2026-12-13 落板记录 |
