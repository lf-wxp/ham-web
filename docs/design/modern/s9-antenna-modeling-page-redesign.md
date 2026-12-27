# S9 · 天线建模软件页重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品落地**。描述 `/antenna-modeling`（页面标题「天线建模软件」、注册表标题「天线建模」）在 S9 CONSOLE 视觉语言下的重新设计；
> 方案已落成页面级板 `pg_antenna_modeling`（`docs/design/modern/s9/src/pages/pg_antenna_modeling.js` + `docs/design/modern/s9/style/page-specific.css` 的 `.s9-amt-*` 段），
> **现代风产品页已按 §11 落地**（`crates/app/src/pages/antenna_modeling/modern/`）；像素风保留旧版页头 + 方向图卡 + 三个尺寸卡 + 软件表 + 流程 + 要点（`crates/app/src/pages/antenna_modeling/pixel/`）。
> **功能基线**：`crates/app/src/pages/antenna_modeling/` 的**现行全部功能**——页头标题「天线建模软件」/ 副标题「EZNEC · MMANA-GAL · 4NEC2」；
> 11 种归一化方向图（7 方位 + 4 仰角，`PatternKind::label()` 逐字）；「偶极子（架高可调）」的 0.10–1.00 λ 架高滑杆；
> 偶极 / Yagi / 垂直三个尺寸估算器（频率、缩短系数 k、引向器数量与各自读数）；5 个 `/tools` 关联计算器；
> 4 款软件表；4 步建模流程；4 条使用要点；路由外壳追加的「自测 3 题」「相关主题 3 条」。逐项对照见 §1.1 与 §4.0。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-amt-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/antenna-modeling` 原先由 7 行路由骨架板承接；本次把骨架**原位替换**为页面级板，并登进
> `PROMOTED_PAGE_BOARDS`（设计板签名 `tools`、数据契约 `OVR-/antenna-modeling`）。
> 该页产品 `PageSignature` 是 `Tools`（`interaction.rs` 的 `/antenna-modeling` 在 `Self::Tools` 分支），与注册表族
> `antennas` 的默认签名 `read` 不同，因此 `PG_SIG_OVERRIDES` 增 `/antenna-modeling: 'tools'`。
> `S9.pages` 仍为 **198** 张：当前页面级 **186**、骨架 **0**、规格 / 组件板 12 张（本页 +1；同期 `/nvis` 亦提升为页面级，计数以 `constants.js` 为准）；
> 落板方式见 §7.3，验收见 §8。
> **产品落地与规范**：本文 §1–§10 是 S9 设计与设计板记录；现代风产品页的落地、有意取舍、验证与文档同步见 §11–§12，未提交变更审核与修复追踪见 [§12.4](#refactory-review)。产品规范以 [`docs/ui/modern.md`](../../ui/modern.md) 为准。

---

## 0. 结论速览

把「一张方向图长卡 + 三张同形尺寸卡 + 软件表 + 流程 + 要点」改成一个**天线建模工作台（MODELING BENCH）**：

1. **页头先回答这页在做什么**。左侧是身份（标题 / 英文 / 「4 款 · 4 步 · 11 型 · 3 个估算器」/ 副标题 / scope / 三枚 tag /
   四步读法），右侧是一台 360px 宽的**建模链路**：`01 建模 → 02 设频段 → 03 求解 → 04 优化`，每步给出原文里的动作词
   （坐标 · 线径 · 材料 / 频率范围 · 地面 · 高度 / 阻抗 · 驻波比 · 方向图 / 尺寸 · 驻波比 · 增益）。
2. **方向图从「11 个竖排按钮 + 一句长说明」变成一台方向图台**：左侧 7 方位 + 4 仰角轨道，中间 360 × 360 归一化极坐标图，
   右侧是当前型式的**形状 / 最大方向 / 用途 / 读图**读数；「偶极子（架高可调）」额外给出架高卡与 0.25 / 0.50 / 1.00 λ 三态小图。
   11 型用**原生 radio + label** 切换（CSS 驱动，无脚本），Tab / 方向键可用。
3. **三个尺寸估算器从「一行拼起来的长句」变成三联估算卡**：每张卡两张输入、2 列读数格（4 / 6 / 2 格）、旧页原文说明、公式行与
   几何草图；三张卡共用一行，桌面同屏可比，窄屏单列。偶极 / Yagi / 垂直仍**各自独立**，不联动。
4. **软件与流程并排成「选哪个 / 怎么走」**：4 款软件改成带序号与类型徽标的台账；4 步流程改成 01–04 的竖向链路，
   与页头链路互为索引与细节。
5. **要点与工具并排**：4 条使用要点改成 T1–T4 条件卡；5 个关联计算器改成带真实 `/tools#…` 路径的链接台账。
6. **页尾如实标出外壳行为**：自测 3 题（题库「天线」A 类）、相关主题 3 条（天线分析仪 / 天线 DIY / 天线型式）、
   本页没有溯源行。不把「没有的东西」画成假按钮。
7. **能力一条不多**。仍是 11 型方向图 + 3 个估算器 + 4 款软件 + 4 步 + 4 条要点 + 5 个关联链接 + 外壳自测 / 相关；
   不新增搜索、筛选、排序、收藏、导出、打印、文件上传、`.nec` 导入导出、求解器调用、云端存档或第二个题库。
   页面不读存档、不写 URL、不发请求。

一句话：**从「看完一张长图再往下滚三张卡」变成「先在建链路上看清四步，再在方向图台与三联估算里各就各位」——
原文仍是唯一事实，曲线、读法格、几何草图与三态小图都只是呈现派生。**

> **实测口径**（详见 §1.2、§3.3 与 §8）：
> - 旧页面（3000 端口产品页）现代风 1440×1000：文档 **3,431px**；页头 **88px**；方向图 **589px**；偶极 / Yagi / 垂直
>   **216 / 216 / 216px**；关联工具 **107px**；软件 **225px**；流程 **191px**；要点 **179px**；自测 **797px**；相关主题 **101px**；横向溢出 **0**。
> - 旧页面现代风 390×844：文档 **4,633px**；页头 **92px**；方向图 **1,003px**；三张估算卡 **330 / 348 / 312px**；
>   关联工具 **147px**；软件 **261px**；流程 **311px**；要点 **211px**；自测 **957px**；相关主题 **101px**；横向溢出 **0**。
> - 旧页面像素风 1440 / 390：文档 **3,388 / 4,558px**；方向图 **595 / 1,021px**；三张估算卡 **215 / 215 / 215** 与 **321 / 339 / 303px**；
>   自测 **794 / 938px**；横向溢出 **0**。
> - 新设计板 `pg_antenna_modeling` 1440：页面板 **1,114 × 5,371px**；页头 **346px**；4 项读数 **88px**；01 方向图台 **675px**；
>   02 三联估算 **724px**；03 软件与流程 **412px**；04 要点与工具 **356px**；页尾 **229px**；
>   板专用五块 **589 / 257 / 1,035 / 400 / 262px**；横向溢出 **0**。
> - 1280：页面 **954 × 5,633px**；页头 **346px**；01 **696px**；02 **724px**；03 **412px**；04 **356px**；页尾 **248px**。
> - 1024：页面 **698 × 8,310px**；页头 **623px**；读数 **174px**；01 **1,063px**；02 **1,159px**；03 **547px**；04 **374px**；页尾 **269px**。
> - 900 / 721 / 720：页面 **586 × 9,551 / 643 × 9,360 / 642 × 9,973px**；页头 **662 / 642 / 681px**；01 **1,333 / 1,309 / 1,330px**；
>   02 **1,563 / 1,563 / 1,563px**；03 **745 / 699 / 757px**；04 **607 / 583 / 728px**；页尾 **288 / 269 / 506px**。
> - 640 / 480 / 390 / 360：页面 **562 × 10,378 / 430 × 11,025 / 340 × 11,582 / 310 × 12,094px**；
>   页头 **699 / 716 / 766 / 824px**；01 **1,374 / 1,462 / 1,456 / 1,546px**；02 **1,563 / 1,907 / 1,949 / 2,033px**；
>   03 **804 / 844 / 945 / 1,008px**；04 **752 / 752 / 810 / 890px**；页尾 **506 / 562 / 580 / 619px**；三档均 **0 横向溢出**。
> - 手机预览 360 / 390 / 480：屏内页面 **312 × 12,166 / 342 × 11,746 / 432 × 11,163px**；
>   `scrollWidth = clientWidth`，均 **0 横向溢出**。
> - 长度口径：1440 的「页头 → 页尾位置」产品内容约 **2,914px**（含 6 × 14px 段距），板专用五块约 **2,457px**；
>   390 的产品内容约 **6,789px**，板专用五块约 **4,793px**。设计板不画真实自测题；若按旧页外壳块实测高度折算
>   （1440 自测 797 + 相关 101；390 自测 957 + 相关 101），产品正文约 **3,597 / 7,281px**，
>   相对旧页 **3,431 / 4,633px** 为 **+5% / +57%**。增长来自方向图台读数、三张估算卡的读数格 + 原文说明 + 几何草图，
>   以及软件 / 流程 / 要点的分栏；原文一条未减，板专用五块不计入产品内容。
> - 本次验证：`node --check` 通过（`pg_antenna_modeling.js` / `core.js` / `constants.js`）；`S9.pages.length = 198`、
>   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；`/antenna-modeling` 精确落板到 `pg_antenna_modeling`
>   （签名 `tools`、级别 `page`、板头无「· 骨架」）；11 型名称与 4 款软件 / 4 步 / 4 条要点 / 3 段估算说明 / 长读法段
>   在板内逐字命中；11 型切换与方向键可用；浏览器控制台 **0 error / 0 pageerror**；
>   暗 / 亮 × 1440 的 axe（WCAG 2.1 AA）**0 违规**（color-contrast 各 28 / 3 处 `incomplete`，按规范不计）；
>   中文叶子 **0 个 < 12px**；1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览
>   均 `scrollWidth = clientWidth`。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「天线建模软件」、副标题「EZNEC · MMANA-GAL · 4NEC2」 | `shell.antenna-modeling-title`、`PageHeader` 的固定副标题 |
| 页面签名 | `PageSignature::Tools`（`crates/core/src/interaction.rs` 的 `/antenna-modeling`） | 无页级动作；只读 |
| 方向图 | `PatternPlot`：`AZIMUTH` 7 型（偶极 E / H、三 / 二 / 四单元 Yagi、方环、三角环）+ `ELEVATION` 4 型（垂直、垂直地网、偶极架高可调、水平环）；SVG 300 × 300；4 环；方位画整圆、仰角画 1/4 圆弧 | `PatternKind` 11 型；`pattern(kind, 72)` / `elevation_pattern(height_wl, 72)` |
| 架高滑杆 | 只在「偶极子（架高可调）」出现；0.10–1.00 λ，step 0.05，默认 0.50；拖动重算仰角曲线 | 本地输入；无存储 |
| 方向图说明 | 一段长文案：方位 E 面「8」字 / H 面全向 / 三单元 Yagi 前向主瓣 / 方环与三角环近全向 / 仰角垂直低仰角 / 水平环高仰角 / 架高变化 | `radio.polar-plots-show-the` |
| 偶极估算 | 频率（默认 14.2）、k（默认 0.95）→ 总长 / 单臂 / 1/4 波长 / 建议架高；f ≤ 0 显示「请输入正频率」；k 按 0.50–1.00 夹取 | `dipole_calculator.rs` 的 `150/f × k` 本地公式 |
| Yagi 估算 | 频率、引向器数量（0–5，默认 2）→ 反射器 / 激励 / 各引向器 / 两段间距；f ≤ 0 显示同一提示；引向器输入上限 5 | `antenna_design::yagi_dims` |
| 垂直估算 | 频率、k（默认 0.95）→ 辐射体 / 单根地网；f ≤ 0 或 k 越界显示「请输入有效频率」 | `antenna_design::vertical_dims` |
| 关联工具 | 5 个 `/tools` 锚点：天线长度 / 线圈 Yagi / 驻波比 / 馈线损耗 / 增益换算 | 旧页 `<a href="/tools#…">` |
| 软件表 | 4 行：EZNEC / MMANA-GAL / 4NEC2 / NEC2 内核，列「软件 / 类型 / 说明」 | `antenna_modeling::MODELING_SOFTWARE` |
| 建模流程 | 4 行：建模 / 设频段 / 求解 / 优化，各一句说明 | `antenna_modeling::MODELING_STEPS` |
| 使用要点 | 4 条：先建模后动手 / 地面与环境 / 线径与分段 / 免费工具足够 | `antenna_modeling::MODELING_TIPS` |
| 页尾自测 | `/antenna-modeling` → 天线，A 类题库抽 3 题；作答即判分，可换一组；无候选整块不出现 | `topic_quiz::TOPIC_TOPS` + `TopicQuiz` |
| 页尾相关 | 路由外壳 `RelatedTopics`：天线分析仪、天线 DIY、天线型式 | `core::related::RELATED['/antenna-modeling']` |
| 站内搜索 | 4 款软件 + 4 步 + 4 条要点 = 12 条知识命中；另 1 条页面入口 | `core::search` |
| 多语言 | 页面标题走 `t()`；软件 / 流程 / 要点走 `kt_tracked()`，挂知识库词典 | `data/knowledge-i18n/{en,es}/antenna_modeling.json`（19 组键 / 24 个条目位） |
| 加载 / 空 / 错误 | 常量恒非空（`antenna_modeling_data_populated`）；估算器只在输入无效时显示提示；本页无加载 / 错误态 | 不请求、不落盘 |

> **基线口径**：本页是「方向图速览 + 三个尺寸估算 + 软件 / 流程 / 要点」的静态工具页，
> **没有**搜索、筛选、排序、收藏、已读、详情页 / 抽屉、复制、分享、导出、打印、文件上传、`.nec` 导入导出、
> 求解器调用、云端存档或第二个题库；也没有页内锚点。
> 三个估算器互不联动；方向图默认选中「偶极子 E 面」；架高滑杆只影响「偶极子（架高可调）」。
> 页尾有自测 3 题与相关主题 3 条（外壳），没有溯源行。

### 1.2 现状实测

旧页（现代风，`ui:uiStyle = modern`；默认像素风同构）在 1440 / 390 的实测：

| 项 | 现代 1440×1000 | 像素 1440 | 现代 390×844 | 像素 390 |
| --- | --- | --- | --- | --- |
| 文档总高 | **3,431px** | **3,388px** | **4,633px** | **4,558px** |
| 页头（标题 + 副标题） | **88px** | **94px** | **92px** | **70px** |
| 方向图 | **589px** | **595px** | **1,003px** | **1,021px** |
| 偶极天线尺寸估算 | **216px** | **215px** | **330px** | **321px** |
| Yagi 天线尺寸 | **216px** | **215px** | **348px** | **339px** |
| 垂直天线尺寸 | **216px** | **215px** | **312px** | **303px** |
| 关联计算工具 | **107px** | **113px** | **147px** | **153px** |
| 常用软件 | **225px** | **223px** | **261px** | **259px** |
| 建模流程 | **191px** | **197px** | **311px** | **317px** |
| 使用要点 | **179px** | **185px** | **211px** | **201px** |
| 自测 3 题 | **797px** | **794px** | **957px** | **938px** |
| 相关主题 | **101px** | **113px** | **101px** | **113px** |
| 横向溢出 | **0** | **0** | **0** | **0** |

- 旧页 1440 上是 8 张等权卡片顺序堆叠；方向图卡左侧 11 个竖排按钮、右图 300px，读数只有顶部一段长说明。
- 三个估算器的结果都是一行用全角空格拼起来的长句；偶极 4 个数、Yagi 最多 8 个数、垂直 2 个数，都挤在同一个灰条里。
- 「建议架高」「1/4 波长」「引向器 1/2」「反射器–激励」这些标签在窄屏折行后与数值分离，无法按列扫描。
- 软件表、流程、要点三块都是同一种「标题 + 内容」卡片；流程与要点没有编号，读者看不出顺序与优先级。
- 页头只有标题与副标题；没有「这页在做什么」的一句话结构，也没有阅读顺序。
- 11 个方向图按钮没有分组容器的视觉权重；「架高可调」在仰角组第三个，选中后才在左栏底部出现滑杆，滑杆与图之间隔着按钮列。

### 1.3 问题诊断

| 问题 | 现象 | 设计回应 |
| --- | --- | --- |
| 结果埋在建模之后 | 三张估算卡的结果是一行长句，读者要逐字拆 | 读数格：每张卡 2–6 个「标签 + 数值 + 单位」格，按列扫读 |
| 三个估算器同形 | 三张卡标题、字号、灰条完全一样 | D1 / D2 / D3 编号 + 三种 tone + 几何草图 + 各自的原文说明 |
| 方向图与读数分离 | 图在上、长说明在上、按钮在左，读者要在三处之间跳 | 方向图台：轨道 / 图 / 当前型式读数三栏同屏；长说明降为图下「原文读法」 |
| 11 型不可扫读 | 11 个竖排按钮无分组头，也没有形状提示 | 方位 / 仰角两组 + 每项 22px 小字形 + 分面读数 |
| 架高滑杆出现得晚 | 只有选到最后一型才在左栏底部出现 | 架高卡随该型出现在右栏读数里，并给三态小图 |
| 流程与要点同形 | 4 步与 4 条都是无编号列表 | 01–04 竖向链路 + T1–T4 条件卡 |
| 软件表被夹在中间 | 软件表夹在关联工具与流程之间，权重低于三张估算卡 | 软件台账 + 流程并排成 03「选哪个 / 怎么走」 |
| 页头只有标题 | 没有 scope、计数与阅读顺序 | 计数、scope、三枚 tag、四步读法、建模链路 |
| 窄屏过长 | 11 个按钮整列 + 三张卡单列，长句折行 | 轨道变 2 列 chips、图整宽、三张卡单列，11 型一个不少 |

---

## 2. 设计概念：天线建模工作台

### 2.1 一句话

**把「一列等权卡片」变成一张建模工作台**：先在页头的建模链路上看见「建模 → 设频段 → 求解 → 优化」，
再在方向图台上看「长什么样」，在三联估算里算「建多大」，最后在软件 / 流程 / 要点里决定「用哪个、怎么走」。

### 2.2 三层信息

| 层 | 回答什么 | 版面 | 数据 |
| --- | --- | --- | --- |
| 身份层 | 这页是做什么的？ | 页头：标题 / 英文 / 4 项计数 / 副标题 / scope / tag / 四步读法 + 建模链路 | 标题、副标题、4 / 4 / 11 / 3、四步词 |
| 关系层 | 方向图长什么样、尺寸怎么变？ | 01 方向图台 + 02 三联估算 | `PatternKind` 11 型；三个本地公式 |
| 判断层 | 用哪个软件、按什么顺序做、注意什么？ | 03 软件与流程 + 04 要点与工具 | 4 款软件 / 4 步 / 4 条要点 / 5 个链接 |

### 2.3 为什么是「方向图台 + 三联估算」，而不是再加卡片

- 本页的核心不是「11 条知识」，而是**两个动作**：看方向图、估尺寸。方向图是软件的输出，尺寸估算是建模的输入。
  把两者各做成一个「台」，读者可以在同一屏里完成「输入 → 输出」的对照。
- 11 型方向图各自是一张归一化极坐标图；三张估算卡各自是「两张输入 + 一组读数」。这两类内容都适合用
  **固定几何**（环 / 弧 / 读数格）承载，而不是继续用等权卡片。
- 软件表、流程、要点是低频判断信息；把软件与流程并排、要点与工具并排，能把页面从「7 张卡」压成「4 个区块 + 页尾」。
- 不新增能力：方向图的 11 型、架高滑杆、三个估算器、软件 / 流程 / 要点 / 链接 / 自测 / 相关主题全部保留。

---

## 3. 版式布局

### 3.1 桌面（≥ 1025px）

```text
┌ 页头：ANTENNAS / ANTENNA MODELING ───────────────────────────────────┐
│ 天线建模软件  ANTENNA MODELING                                       │
│ 4 款软件 · 4 步流程 · 11 型方向图 · 3 个估算器      ┌ 建模链路 4 STEPS ┐│
│ EZNEC · MMANA-GAL · 4NEC2                          │ ◫ 01 建模        ││
│ 先估尺寸，再看方向图……                              │   坐标 · 线径…   ││
│ [READ PATH] 01 方向图 02 算尺寸 03 选软件 04 记要点 │ ◫ 02 设频段      ││
│ [STATIC][SIG·TOOLS][LOCAL]                         │ ◫ 03 求解        ││
│ SCOPE：只做速查与估算……                            │ ◫ 04 优化        ││
└────────────────────────────────────────────────────└──────────────────┘
┌ 4 项读数：4 款 / 11 型 / 3 个 / 4 条 ────────────────────────────────┐
└──────────────────────────────────────────────────────────────────────┘
┌ 01 方向图 / PATTERN SCOPE ───── 11 型 · 7 方位 + 4 仰角 · 归一化 ────┐
│ ┌ 方位 7 型 ─┐ ┌ 归一化极坐标图 360 ─┐ ┌ 当前型式读数 ───────────┐ │
│ │ 偶极 E 面  │ │   环 0.25–1.00       │ │ 偶极子 E 面  [方位角]   │ │
│ │ 偶极 H 面  │ │   8 字形曲线          │ │ 形状 / 最大方向 / 用途  │ │
│ │ …          │ │   0° / 90° / 180°…    │ │ 说明 / 切换 / 读图      │ │
│ ├ 仰角 4 型 ─┤ └──────────────────────┘ └─────────────────────────┘ │
│ └────────────┘                                                      │
│ NOTES / 原文读法（整段）                                             │
└──────────────────────────────────────────────────────────────────────┘
┌ 02 尺寸估算 / DIMENSION WORKBENCH ─── 3 个估算器 · 本地公式 ─────────┐
│ ┌ D1 偶极 ────────┐ ┌ D2 Yagi ────────┐ ┌ D3 垂直 ────────┐        │
│ │ 草图 / 输入 / 读数 │ │ 草图 / 输入 / 读数 │ │ 草图 / 输入 / 读数 │        │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘        │
│ GUARD / 输入边界                                                     │
└──────────────────────────────────────────────────────────────────────┘
┌ 03 软件与流程 ──────────────── 4 款 · 4 步 ─┬ 04 要点与工具 ─────────┐
│ 软件台账（4 行）                            │ T1–T4 条件卡（2 × 2）   │
│                                             │ 5 个 /tools 链接        │
└─────────────────────────────────────────────┴─────────────────────────┘
┌ 页尾 / AFTER ───── 自测 3 题 │ 相关主题 3 条 │ 无溯源 ───────────────┐
└──────────────────────────────────────────────────────────────────────┘
```

- 版心 1,064px（页面板 1,114px）；页头左文右 360px 建模链路；
- 01 正文 `240px + 360px + 1fr`；02 三列卡；03 / 04 各 `7fr + 5fr`；
- 设计板专用块接在页尾之后：状态、版式、数据契约、改版对照、族级参考。

### 3.2 断点与重排

| 视口 | 页面 / 内容 | 页头 | 01 方向图台 | 02 估算 | 03 / 04 | 页尾 |
| --- | --- | --- | --- | --- | --- | --- |
| ≥ 1025 | 954–1,114 / 906–1,064（1280 / 1440） | 左文右 360px 链路 | 240 + 360 + 读数 | 3 列 | 7 + 5 | 三格 |
| 721–1024 | 586–698 / 538–650（900 / 1024） | 纵排，链路整宽（不再限宽 460px） | 220 + 图，读数落整行（≤1024）；≤900 轨道变 chips | 1024 两列（第三张整行）；≤900 单列 | 单列 | 三格 |
| 641–720 | 642 / 594（720） | 纵排 | 轨道 2 列 chips + 图 | 单列 | 单列 | 单列（≤720） |
| 481–640 | 562 / 514（640） | 纵排 | 同上；图整宽 | 单列 | 单列 | 单列 |
| ≤ 480 | 340–430 / 292–382 | 纵排；标题 20–22px | 轨道 2 列 chips；图整宽；输入改单列 | 单列 | 单列 | 单列 |
| 360 | 310 / 262 | 纵排 | 同上；图 284 | 单列 | 单列 | 单列 |
| 手机预览 360 / 390 / 480 | 312 / 342 / 432 | 同窄屏 | 轨道 2 列 chips；图 ≤ 308 | 单列 | 单列 | 单列 |

> 设计板外壳在不同视口会收起左侧目录或换画布宽度，所以 720 / 480 / 390 的页面宽度会比 900 大；
> 页内版式只按内容宽度走，不写 `max-w-*`。手机预览与真实窄屏同一套单列规则。

### 3.3 纵向节奏（1440 / 390）

| 块 | 1440 | 390 | 说明 |
| --- | --- | --- | --- |
| 页头 | **346** | **766** | 标题 / 计数 / 副标题 / intro / 四步读法 / tag / scope + 建模链路；窄屏链路整宽 |
| 4 项读数 | **88** | **199** | 4 款 / 11 型 / 3 个 / 4 条；≤1024 2 × 2 |
| 01 方向图台 | **675** | **1,456** | 轨道 + 图 + 读数 + 长读法；窄屏轨道 chips、图整宽、读数在下 |
| 02 三联估算 | **724** | **1,949** | 3 列 / 单列；每卡输入 + 读数 + 原文说明 + 公式 + 草图 |
| 03 软件与流程 | **412** | **945** | 7 + 5 双栏 / 单列；软件台账 + 4 步链路 |
| 04 要点与工具 | **356** | **810** | 2 × 2 + 5 链接 / 单列 |
| 页尾位置 | **229** | **580** | 自测 3 题 / 相关主题 3 条 / 无溯源 |
| 产品内容小计（含 6 × 14 间距） | **2,914** | **6,789** | 页头 → 页尾位置 |
| 状态与空态 | **589** | **759** | 板专用 |
| 版式状态 | **257** | **720** | 板专用 |
| 数据契约 | **1,035** | **2,415** | 板专用；窄屏表内横向滚动 |
| 改版对照 | **400** | **589** | 板专用 |
| 族级参考 | **262** | **394** | 板专用 |
| 页面板总高 | **5,371** | **11,582** | 含板专用五块与 30px 页面内边距 |

> **长度说明**：旧页 1440 / 390 为 3,431 / 4,633px，其中自测块 **797 / 957px**、相关主题 **101 / 101px**；
> 新设计板的页尾位置只有 **229 / 580px**，**不画真实自测题**。若按旧页外壳块实测高度折算，产品正文约
> **3,597 / 7,281px**，相对旧页 **+5% / +57%**。1440 几乎持平；390 的增长来自方向图台的 11 型轨道 + 当前读数、
> 三张估算卡各自的读数格 + 原文说明 + 几何草图，以及软件 / 流程 / 要点的分栏。原文一条未减；
> 板专用五块（状态 / 版式 / 契约 / 改版 / 族级）不计入产品内容。

---

## 4. 各功能模块的呈现方式

### 4.0 逐项对照（旧 → 新）

| 旧模块 | 新呈现 | 数据来源 | 行为变化 |
| --- | --- | --- | --- |
| 页头标题 / 副标题 | 保留原文；增加 kicker、英文、4 项计数、scope、三枚 tag、四步读法与建模链路 | `shell.antenna-modeling-title`、固定副标题、`MODELING_STEPS` | 只增加呈现，不改标题 |
| 11 型方向图按钮 | 方位 / 仰角两组 + 22px 小字形 + 当前读数；原生 radio 切换 | `PatternKind` 11 型 | 仍是 11 个选项，按组排列 |
| 方向图 SVG | 360 × 360 归一化极坐标；方位整圆、仰角 1/4 弧；4 环 + 角度标签 | `gain()` / `dipole_elevation()` 采样 | 同一条公式，尺寸放大 |
| 架高滑杆 | 架高卡（默认 0.50 λ）+ 0.25 / 0.50 / 1.00 λ 三态小图 | `height_wl` 0.10–1.00 | 产品滑杆真实可拖；设计板展示默认态与三态 |
| 方向图长说明 | 图下「NOTES / 原文读法」整段保留；读数格只摘词与数字 | `radio.polar-plots-show-the` | 长说明不再压在图上 |
| 偶极估算 | D1 卡：频率 / k + 总长 / 单臂 / 1/4 / 架高 + 原文说明 + 公式 + 草图 | `150/f × k` | 长句 → 4 格读数 |
| Yagi 估算 | D2 卡：频率 / 引向器 + 6 格读数 + 原文说明 + 公式 + 草图 | `yagi_dims` | 长句 → 6 格读数 |
| 垂直估算 | D3 卡：频率 / k + 2 格读数 + 原文说明 + 公式 + 草图 | `vertical_dims` | 长句 → 2 格读数 |
| 关联工具 | 04 右侧 5 行链接台账，显示真实 `/tools#…` 路径 | 旧页 5 个锚点 | 链接目标不变 |
| 软件表 | 03 左侧软件台账：序号 + 名称 + 类型 + 说明 | `MODELING_SOFTWARE` | 3 列 → 4 列台账，窄屏改块 |
| 建模流程 | 03 右侧 01–04 竖向链路 + words + 原文 | `MODELING_STEPS` | 无编号列表 → 有序链路 |
| 使用要点 | 04 左侧 T1–T4 条件卡 + 短标签 + 原文 | `MODELING_TIPS` | 圆点列表 → 条件卡 |
| 页尾自测 | 页尾位置 01：3 题 · 题库「天线」· 可空 | `topic_quiz::TOPIC_TOPS` | 位置不变 |
| 页尾相关 | 页尾位置 02：3 条 | `related::RELATED` | 位置不变 |
| 站内搜索 13 条 | 不进页面视觉；在数据契约里登记 | `core::search` | 不变 |
| 19 组译文键 | 4 款软件 / 4 类型位 / 4 说明 / 4 步 / 4 段说明 / 4 条要点，逐字 | `antenna_modeling.json`（en / es） | 不变 |

### 4.1 页头（身份 + 建模链路 + 四步读法）

- **kicker**：`ANTENNAS / ANTENNA MODELING`（11px mono，字距 .08em）。
- **标题**：`天线建模软件`（30px / 1.15）；英文 `ANTENNA MODELING`（10.5px mono，accent）。
- **计数**：`4 款软件 · 4 步流程 · 11 型方向图 · 3 个估算器`（12px mono）。
- **副标题**：`EZNEC · MMANA-GAL · 4NEC2`，逐字保留。
- **intro**：`先估尺寸，再看方向图：偶极 / Yagi / 垂直三个估算器回答「建多大」，11 种归一化方向图回答「长什么样」，
  软件与流程回答「怎么算」。估算器只在本地按公式计算；方向图是 core 采样出来的示意曲线，不是仿真结果。`
- **scope**：`只做速查与估算：11 种归一化方向图 + 3 个尺寸估算器 + 4 款软件与 4 步流程；不连接求解器、不上传模型、不保存设计。`
- **tags**：`STATIC · 编译期`（默认灰）、`SIG · TOOLS`（蓝）、`LOCAL · 本地公式`（默认灰）。
- **四步读法**：`READ PATH` + `01 方向图` / `02 算尺寸` / `03 选软件` / `04 记要点`；
  一条上分隔线 + 四个 tone 索引项；≤720 改为 2 × 2，`READ PATH` 收起。
- **建模链路**（360px）：
  - 头行 `建模链路 / MODEL PIPELINE` + `4 STEPS`；
  - 四行：微字形（40 × 24）+ `01–04` + 步骤名 + 原文里的动作词；
  - 微字形只表达动作：线段 + 分段点 / 频带 + 两条界标 / 上下两瓣 / 左右箭头；
  - 图注：`示意：四步是建模软件的通用流程，不是本页的运行状态；本页不运行求解器。`；
  - ≤1024 页头纵排，链路整宽（不再限宽 460px），四步行铺满卡片。

### 4.2 4 项读数

- `4 款` 常用软件（EZNEC / MMANA-GAL / 4NEC2 / NEC2 内核），accent；
- `11 型` 归一化方向图（7 方位 + 4 仰角），blue；
- `3 个` 尺寸估算器（偶极 / Yagi / 垂直 · 本地公式），green；
- `4 条` 使用要点（环境 / 线径 / 分段 / 免费工具），gold。
- 数值 24px mono，单位 12px，标签 12px，副文 12px；≤1024 2 × 2，≤480 不缩小字号，只减内边距。

### 4.3 01 方向图台（11 型 + 架高卡 + 原文读法）

- **左轨道 240px**：
  - `方位角 / AZIMUTH` + `7 · 0–360°`；7 个 `label`，每项 22px 小字形 + 名称；
  - `仰角 / ELEVATION` + `4 · 0–90°`；4 个 `label`；
  - 选中项用 accent 实底 + `--on-accent` 字；hover 用 `--surface-2` + `--fg`；键盘焦点落在对应 `label` 上（2px `--blue` 外框）；
  - 11 个原生 radio 视觉隐藏但可聚焦；Tab 进入组，方向键换型（浏览器原生 radio 行为）。
- **中间图 360 × 360**：
  - 头行 `归一化方向图 / PATTERN` + `示意 · 非仿真`；
  - 方位：4 个整圆环 + 十字轴 + `0° / 90° / 180° / 270°`；
  - 仰角：4 个 1/4 弧 + 地平线 / 天顶轴 + `0° / 45° / 90°`；
  - 曲线按 `gain()` / `dipole_elevation()` **72 点采样**并归一化，方位用 accent、仰角用 blue；
  - 图例：`归一化曲线` / `环 0.25 / 0.50 / 0.75 / 1.00` / `方位 0–360° · 仰角 0–90°`。
- **右读数（1fr）**：
  - 当前型式名（16px）+ 英文小标（`DIPOLE E` 等，设计标注，非产品译文）+ 平面徽标（`方位角 · 0–360°` / `仰角 · 0–90°`）；
  - 三行读数：`形状` / `最大方向` / `用于`；
  - 一句话说明（只摘原文与 core 注释里的词与数字）；
  - `SELECT / 切换`：`方位 7 型 · 仰角 4 型；Tab 进入轨道，方向键换型。`
  - `读图 / HOW TO READ`：`径向 归一化增益 0–1` / `环 0.25 / 0.50 / 0.75 / 1.00` / `角度 方位 0–360° · 仰角 0–90°`。
- **架高卡**（只在「偶极子（架高可调）」出现）：
  - 头行 `架高 / HEIGHT` + `0.50 λ`；
  - 静态滑杆规格：track + 44.4% fill + thumb，`0.10 λ` / `1.00 λ` 两端；
  - 说明：`低架主瓣朝上，高架压低仰角；只在这一型出现。`；
  - 三态小图：`0.25 λ 天顶` / `0.50 λ 约 30°` / `1.00 λ 约 14.5°`；三张都是同一公式的采样，不是读数。
- **NOTES / 原文读法**：旧页长说明整段保留在图下，12.5px / 1.7，不再压在图上方。
- **脚注**：11 型名称逐字照录 `PatternKind::label()`；曲线是归一化采样，不是仿真结果；没有阻抗 / 增益读数。

### 4.4 02 三联尺寸估算

- **D1 偶极 / DIPOLE**（accent，`半波`）：
  - 输入：频率 `14.2` MHz、缩短系数 k `0.95`（`0.50–1.00`）；
  - 读数：`半波总长 10.04 m` / `单臂 5.02 m` / `1/4 波长 5.02 m` / `建议架高 10.56 m`；
  - 原文说明：`先估算尺寸再建模：半波偶极总长 ≈ 150/f × k（单臂为总长一半），建议架高约半波长。`；
  - 公式：`L ≈ 150/f × k · 单臂 = L/2 · 架高 ≈ 150/f`；
  - 草图：水平线 + 中心馈电 + `L` 尺寸线 + 两段 `L/2` + `h ≈ 150/f`。
- **D2 Yagi / YAGI**（blue，`反射 + 激励 + 引向器`）：
  - 输入：频率 `14.2` MHz、引向器数量 `2`（`0–5`）；
  - 读数：`反射器 11.09 m` / `激励振子 10.04 m` / `引向器 1 9.51 m` / `引向器 2 9.30 m` / `反射器–激励 4.23 m` / `引向器间距 3.17 m`；
  - 原文说明：`反射器比半波长略长、激励振子略短、引向器逐个更短；单元越多主瓣越尖锐、后瓣越小。`；
  - 公式：`λ = 300/f · 反射器 0.525λ · 激励 0.475λ · 引向器 0.450λ 起`；
  - 草图：boom + R / D / 1 / 2 四振子 + `S1` / `S2` 两段间距。
- **D3 垂直 / VERTICAL**（green，`1/4 λ + 地网`）：
  - 输入：频率 `14.2` MHz、k `0.95`；
  - 读数：`辐射体 5.02 m` / `地网（每根） 5.55 m`；
  - 原文说明：`1/4λ 垂直 + 地网：辐射体约 1/4λ（乘缩短系数），地网略长，主瓣在低仰角、适合 DX。`；
  - 公式：`辐射体 0.25λ × k · 地网 0.25λ × 1.05`；
  - 草图：竖线 + 地面线 + 两根地网 + `1/4λ · k` 竖标 + `RADIAL 1/4λ · 1.05`。
- **GUARD / 输入边界**：
  - `f ≤ 0` →「请输入正频率」；
  - 偶极 k 按 0.50–1.00 夹取；
  - 垂直 k 越界 →「请输入有效频率」；
  - 引向器 0–5；0 时只剩反射器 + 激励。
- **脚注**：读数按 `yagi_dims` / `vertical_dims` 与旧页偶极公式在默认输入下计算（两位小数）；不补 0、不四舍五入成整米；
  三个估算器互不联动，与旧页一致。

### 4.5 03 软件与流程（选哪个 / 怎么走）

- **软件台账**（左 7fr）：
  - 列：`#` / `软件 / SOFTWARE` / `类型` / `说明 / NOTES`；
  - 4 行：EZNEC（免费，NEC 内核）/ MMANA-GAL（免费）/ 4NEC2（免费，NEC2 内核）/ NEC2 内核（算法）；
  - 名称用 mono，类型用 `免费` / `算法` 徽标，说明逐字；
  - 窄屏隐藏表头，行变 `序号 + 名称 + 类型` 一行 + 说明整行。
- **四步链路**（右 5fr）：
  - `01 建模` / `02 设频段` / `03 求解` / `04 优化`；
  - 每步：编号圆点 + 名称 + words + 原文说明；
  - 左侧竖线把四步串起来；底部 `↺ 改尺寸 → 重算 → 看驻波比与增益，迭代到满意（第 04 步）`。
- 两边共用 03 面板头 `4 款软件 · 4 步流程 · 原文照录`。

### 4.6 04 要点与工具（注意什么 / 下一步）

- **T1–T4 条件卡**（左 7fr，2 × 2）：
  - `T1 先建模后动手 / 先算后剪`；
  - `T2 环境会改结果 / 装好还要微调`；
  - `T3 线径与分段 / 分段太少会不准`；
  - `T4 免费够了 / 免费工具够用`；
  - 每张卡都有原文整句；短标签只摘原文。
- **5 个关联计算器**（右 5fr）：
  - 天线长度 → `/tools#antenna-length`；
  - 线圈 / Yagi 振子 → `/tools#coil-yagi`；
  - 驻波比换算 → `/tools#swr`；
  - 馈线损耗 → `/tools#feedline-loss`；
  - 增益换算 → `/tools#gain-conversion`；
  - 设计板链接到 `#/tools` 板，路径以 mono 小字显示；产品页仍是 `/tools#…` 真实锚点。

### 4.7 页尾（自测 3 题 / 相关主题 3 条 / 无溯源）

- **01 自测**：大数字 `3` + `题` + `题库驱动 · 可空`；说明「按 /antenna-modeling → 天线 从 A 类题库抽 3 题；
  候选不足按实际条数；题库无候选时整块不出现」。
- **02 相关主题**：天线分析仪 / 天线 DIY / 天线型式；三条由 `related::RELATED` 登记，跳转后离开本页。
- **03 溯源**：`本页没有溯源行。` `AntennaModelingPage` 未挂 `ProvenanceNote`；软件、流程与要点均为编译期常量。
- 页尾三块由 `main_content.rs` 追加，不属于本页数据契约；本板只标位置与行为，不复制题库题目。

### 4.8 设计板专用块（不是产品内容）

- **状态与空态**：13 条分支（11 型默认 / 架高 / 三个估算器 / 偶极无效 / Yagi 边界 / 垂直无效 / 软件表 / 流程要点 /
  页尾自测 / 相关主题 / 译文缺失 / 站内搜索 / 加载错误）。
- **版式状态**：桌面 / 平板 / 小屏 / 窄屏四张卡，说明页头、方向图台、估算、软件 / 流程、页尾的重排。
- **数据契约**：页面元数据、签名、4 款软件、4 步、4 条要点、11 型方向图、3 个估算器、3 段估算说明、5 个链接、
  页头链路、读法格 / 草图 / 台账、自测、相关、搜索、多语言、输入边界、空态、溯源、写入边界、工具边界。
- **改版对照**：10 条（第一屏 / 方向图 / 尺寸估算 / 软件 / 流程 / 要点 / 页尾 / 手机 / 数据 / 能力）。
- **族级参考**：共享骨架、组件规范、差异清单、相邻页面、覆盖路由。
- 这五块是设计板的证据，不是产品页模块；产品落地时不渲染。

---

## 5. 视觉样式说明

### 5.1 颜色

全部取 S9 token，不写死色值：

| 用途 | token | 说明 |
| --- | --- | --- |
| 方位图 / 主行动 / 偶极 | `--accent` / `--accent-ink` | 选中轨道、方位曲线、D1 顶线、01 编号 |
| 仰角图 / 平衡 / Yagi | `--blue` | 仰角曲线、D2 顶线、`SIG · TOOLS`、焦点外框 |
| 垂直 / 通过 | `--green` | D3 顶线、T4、相关读法 |
| 要点 / 线径 / 关联 | `--gold` / `--gold-ink` | T3、流程 04、部分徽标 |
| 面板 / 卡 | `--surface` / `--surface-2` | 面板、方向图台、读数卡、估算卡 |
| 线 | `--line` / `--line-strong` | 1px 分隔、轴线、卡顶线 |

- 亮色主题由 `html[data-theme='light']` 的 token 覆盖；本页不写任何 `#rgb` / `rgba()` 字面量。
- 状态色只给语义：accent = 方位 / 偶极；blue = 仰角 / Yagi；green = 垂直；gold = 线径 / 关联。
  不把 green 当「正确」、红当「错误」，因为本页没有判分。

### 5.2 字体与字号

| 层级 | 规格 | 用途 |
| --- | --- | --- |
| 展示 | 30px / 1.15 | 页头标题（≤720 24px、≤640 22px、≤480 20px） |
| 读数 | 18–24px mono | 估算读数（18px）、4 项读数（24px）、页尾数字（30px） |
| 节名 | 13–16px / 600 | 方向图当前型式（16px）、软件名 / 流程名 / 要点名（13–14px） |
| 正文 | 12.5–13px / 1.6 | intro、原文说明、流程说明 |
| 读数标签 | 12px | 形状 / 最大方向 / 用途 / 输入标签 / 读数标签 |
| 微标签 | 10–12px mono | 计数、路径、`DIPOLE E`、`0.25 λ`；中文微标签一律 ≥12px |

- 数字统一 `font-variant-numeric: tabular-nums`（`s9-mono`）。
- 标题字体 `--font-display`；正文 `--font`；公式 / 读数 `--font-mono`。
- 中文叶子 0 个 < 12px；`10px` 只用于 ASCII 角标 / 路径 / 编号。

### 5.3 几何

- 页面板 1,114px；内容 1,064px；面板圆角 `--r4`（10px）；卡 / 读数 `--r2`（6px）/ `--r3`（8px）。
- 页头链路 360px；方向图台 `240px + 360px + 1fr`；估算卡三列；03 / 04 `7fr + 5fr`。
- 线宽统一 1px；SVG 线使用 `vector-effect: non-scaling-stroke`，缩放不变成粗线。
- 不叠阴影、不用渐变；tone 底只用 `color-mix` 5–7% 的浅洗。

### 5.4 方向图 / 草图 / 小图

- **方向图台**（`S9.amtPathAt`）：360 × 360，中心 180，半径 150；4 环 37.5 / 75 / 112.5 / 150；
  方位 0–360°、仰角 0–90°；72 点采样；闭合路径；方位 accent、仰角 blue。
- **轨道小字形**：24 × 24；方位整圆 r=9，仰角 1/4 弧 r=18；只画网格 + 曲线；选中时随 `currentColor` 反白。
- **架高三态**：80 × 80；中心 (8,72)、r=64；`dipole_elevation` 在 0.25 / 0.50 / 1.00 λ 的采样；只表达主瓣移动。
- **三张几何草图**：160 × 84；偶极 `L / L/2 / h`，Yagi `R / D / 1 / 2 / S1 / S2`，垂直 `1/4λ · k / RADIAL`；
  只有尺寸关系，不标具体米数；数值在读数格里。
- 所有这些图都 `aria-hidden="true"`，由可见读数与图注承担说明。

### 5.5 主题、动效与无障碍

- **主题**：暗色默认；亮色由 token 覆盖；切换只改颜色，不重建 DOM。
- **动效**：本页没有页面级循环动画、没有滚动监听、没有自动播放；只继承路由入场的全局过渡。方向图与草图是静态图；
  11 型切换是 `:checked` 状态切换，不需要脚本。
- **无障碍**：
  - `.s9-amt-scope` 是 `role="radiogroup"`，11 个原生 radio 有对应 `label`；Tab 进入组、方向键换型；
  - 各内容面板有 `aria-labelledby` 指向 `sr-only` 的 h3；
  - 方向图 `role="img"` + `aria-label`；草图 / 小图全部 `aria-hidden`；
  - 链接有可见路径与 `aria-label`；焦点外框 2px `--blue`；
  - 中文叶子 0 个 < 12px；axe 暗 / 亮 × 1440 均 0 违规（color-mix `incomplete` 28 / 3，按规范不计）。

---

## 6. 与旧页面的差异点

| 维度 | 旧页 | 新设计板 |
| --- | --- | --- |
| 首屏身份 | 标题 + 副标题 | 标题 + 英文 + 4 项计数 + scope + 三枚 tag + 四步读法 + 建模链路 |
| 方向图 | 11 个竖排按钮 + 一张 300px 图 + 一句长说明 | 方向图台：7 + 4 轨道 + 360px 图 + 当前型式读数 + 架高卡 + 原文读法 |
| 11 型可扫读 | 无分组头、无形状提示 | 方位 / 仰角两组 + 22px 小字形 + 选中反白 + 方向键换型 |
| 架高 | 选到最后一型才在左栏底部出现滑杆 | 随该型出现在右栏读数里 + 0.25 / 0.50 / 1.00 λ 三态小图 |
| 三个估算器 | 三张同形卡片，结果是一行长句 | D1–D3 三联卡：输入 + 读数格 + 原文说明 + 公式 + 几何草图 |
| 读数 | 全角空格拼接，窄屏标签与数值分离 | 2 列读数格（4 / 6 / 2 格），标签 / 数值 / 单位各就各位 |
| 软件 | 3 列表格，夹在关联工具与流程之间 | 软件台账 + 4 步链路并排成 03「选哪个 / 怎么走」 |
| 流程 | 4 个无编号条目 | 01–04 竖向链路 + words + 原文 |
| 要点 | 4 条圆点列表 | T1–T4 条件卡 + 短标签 + 原文 |
| 关联工具 | 5 个 chip 链接 | 5 行链接台账，显示真实 `/tools#…` 路径 |
| 页尾 | 自测 3 题 + 相关主题 3 条；无溯源 | 同一位置；相关主题 3 条可点，明确「本页没有溯源行」 |
| 手机 | 方向图按钮整列很长，三张卡单列 | 轨道 2 列 chips、图整宽、三张卡单列；11 型一个不少，0 横向溢出 |
| 页面长度 | 3,431 / 4,633px（现代） | 设计板 5,371 / 11,582px（含板专用）；产品内容约 3,597 / 7,281px（折算真实自测） |
| 能力 | 11 型 + 3 估算器 + 4 软件 + 4 步 + 4 要点 + 5 链接 + 自测 + 相关 | 同左，一条不多；方向图台、读数格、草图、三态小图是呈现派生 |

**不变的部分**：

- 标题、副标题、11 型名称、4 款软件 / 4 步 / 4 条要点、3 段估算说明、长读法段逐字不变；
- 路由 `/antenna-modeling`、`PageSignature::Tools`、相关主题 3 条、自测 3 题、13 条搜索、19 组译文键不变；
- 三个估算器的默认值与公式不变（14.200 MHz / k 0.95 / 2 个引向器）；
- 不写 URL、不落盘、不发请求；
- 现代风 / 像素风产品页、`crates/core/src/antenna_modeling.rs`、`antenna_design.rs`、`antenna_pattern.rs`、i18n 词典均未改。

**新增但不算能力的部分**：

- 建模链路、四步读法、4 项读数、方向图台读数、架高三态小图、三张几何草图、软件台账、流程 words、条件卡短标签；
- 这些都是呈现层；11 型、3 个估算器、4 款软件、4 步、4 条要点、5 个链接仍是旧页已有的内容。

---

## 7. 数据契约与落板

### 7.1 数据来源（逐项）

| 数据 | 来源 | 形态 |
| --- | --- | --- |
| 页面标题 / 副标题 | `data/i18n/{zh,en,es}/shell.json` 的 `shell.antenna-modeling-title`；`PageHeader` 固定副标题 | 界面文案 |
| 11 型方向图 | `ham_web_core::antenna_pattern::PatternKind`（`all()` / `label()` / `is_elevation()`） | 编译期枚举 |
| 方向图曲线 | `gain(kind, theta)` / `pattern(kind, steps)` / `elevation_pattern(height_wl, steps)` | 本地采样 |
| 架高 | `dipole_elevation(theta, height_wl)`；产品滑杆 0.10–1.00 λ | 本地输入 |
| 4 款软件 | `ham_web_core::antenna_modeling::MODELING_SOFTWARE`（名称 / 类型 / 说明） | 编译期常量 |
| 4 步流程 | `ham_web_core::antenna_modeling::MODELING_STEPS` | 编译期常量 |
| 4 条要点 | `ham_web_core::antenna_modeling::MODELING_TIPS` | 编译期常量 |
| 3 个估算器 | `antenna_design::yagi_dims` / `vertical_dims`；偶极公式在 `dipole_calculator.rs` | 本地公式 |
| 5 个关联计算器 | 旧页 `/tools#antenna-length` 等 5 个锚点 | 静态链接 |
| 正文译文 | `data/knowledge-i18n/{en,es}/antenna_modeling.json`（19 组键 / 24 个条目位） | 知识库词典 |
| 长读法段 | `data/i18n/{zh,en,es}/radio.json` 的 `radio.polar-plots-show-the` | 界面文案 |
| 3 段估算说明 | `radio.estimate-the-size-before` / `knowledge.the-reflector-is-slightly` / `knowledge.quarter-wave-vertical-radials` | 界面文案 |
| 页尾自测 | `topic_quiz::TOPIC_TOPS['/antenna-modeling'] = '天线'`；`TopicQuiz` 从 A 类题库抽 3 题 | 外壳 |
| 相关主题 | `core::related::RELATED['/antenna-modeling']` | 静态登记 |
| 站内搜索 | `core::search` 的 4 款软件 + 4 步 + 4 条要点 = 12 条，另 1 条页面入口 | 外壳能力 |

### 7.2 派生呈现（不新增数据）

- **页头计数**：4 / 4 / 11 / 3 = `MODELING_SOFTWARE.len()` / `MODELING_STEPS.len()` / `PatternKind` 数 / 3 个估算器。
- **建模链路 words**：从 4 段流程说明里摘出「坐标 · 线径 · 材料」「频率范围 · 地面 · 高度」「阻抗 · 驻波比 · 方向图」
  「尺寸 · 驻波比 · 增益」；原文整句仍在 03。
- **读法格**：11 型的形状 / 最大方向 / 用途只摘 `PatternKind` 注释与旧页长读法段里的词与数字；
  `−20 dB` / `−10 dB` / `−22 dB` 是 core 注释里的后瓣近似值，不是新读数。
- **架高三态小图**：同一 `dipole_elevation` 公式在 0.25 / 0.50 / 1.00 λ 的采样，只表达主瓣移动。
- **三张几何草图**：只画 `L / L/2 / h`、`R / D / 1 / 2 / S1 / S2`、`1/4λ · k / RADIAL` 的尺寸关系，不标具体米数。
- **软件台账序号 / 流程 words / 条件卡短标签**：呈现派生，不补做法、数值或新的软件。
- **英文小标**：`MODEL PIPELINE` / `PATTERN SCOPE` / `DIMENSION WORKBENCH` / `NOTES & TOOLS` 是设计标注，不是产品译文。

### 7.3 落板方式

1. **页面板**：`docs/design/modern/s9/src/pages/pg_antenna_modeling.js` 由 7 行骨架板**原位重建**为完整页面级板；
   板 ID 仍为 `pg_antenna_modeling`，不新增 JS 文件，不改 `s9-console-design.html` 的 `<script src>` / `<link>`。
2. **注册表**：`constants.js` 的 `PROMOTED_PAGE_BOARDS` 增 `pg_antenna_modeling`；
   `PG_SIG_OVERRIDES` 增 `'/antenna-modeling': 'tools'`；
   `S9.pages` 中 `pg_antenna_modeling` 变为 `level: 'page'`、标题「天线建模」、`sig: 'tools'`、
   备注「天线系统 / 天线知识 / 页面级 · /antenna-modeling」。
3. **数据契约**：`core.js` 的 `ROUTE_DATA_OVERRIDES` 增 `/antenna-modeling`，来源收窄到
   `antenna_modeling` + `antenna_design` + `antenna_pattern` + `knowledge-i18n` + `topic_quiz` + `related`；
   契约面板显示「编译期静态数据 + 本地公式 · 本地可得；页尾自测读本地题库」。
4. **样式**：`s9/style/page-specific.css` 末尾追加 `.s9-amt-*` 段（页头 / 链路 / 读数 / 方向图台 / 三联估算 /
   软件与流程 / 要点与工具 / 页尾 / 版式 / 契约 / 改版 / 族级 / 1024 / 900 / 720 / 640 / 480 / 手机预览），
   不改通用组件与 token。
5. **计数**：`S9.pages` 仍 198；页面级 **98**（28 主路径 + 70 提升）、骨架 **88**、规格 / 组件板 12；
   `S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`（本页 +1；同期 `/nvis` 亦 +1，合计从 96 / 90 到 186 / 0）。
6. **文档同步**：`s9-console-page-coverage.md` 的 `/antenna-modeling` 行改为 `tools` / `OVR-/antenna-modeling` /
   页面级板（原位重画），计数 186 / 0；`s9-console-design-spec.md`、`s9-console-design-structure.md`、
   `s9-console-kit-mapping.md`、`s9-console-data-readiness.md`、`s9-console-data-todo.md`、
   `docs/README.md` / `README.en.md` 的计数同步。

### 7.4 能力边界（明确不做）

- 不加搜索框、筛选、排序、收藏、已读、掌握度、进度存档；
- 不加详情页 / 抽屉 / 复制 / 分享 / 导出 / 打印 / 页内锚点；
- 不加文件上传、`.nec` 导入导出、求解器调用、云端同步、批量扫参；
- 不加外部链接、实时数据 / 刷新 / 在线状态；
- 不把 `/nec`（真正运行求解器）、`/antennas`、`/antenna-analyzer`、`/tools` 的内容搬进本页；
- 不改产品页 `crates/app/src/pages/antenna_modeling/`、`crates/core/src/antenna_modeling.rs`、
  `antenna_design.rs`、`antenna_pattern.rs`、路由注册表、题库、i18n 词典或远程同步行为。

---

## 8. 验收清单

### 8.1 功能与数据

- [x] 11 型名称逐字命中 `PatternKind::label()`；4 款软件 / 4 步 / 4 条要点 / 3 段估算说明 / 长读法段在板内逐字命中（脚本比对 0 缺失）；
- [x] 页头计数 4 / 4 / 11 / 3 为真实集合长度；
- [x] 三个估算器的默认值与读数按同一公式计算：偶极 `10.04 / 5.02 / 5.02 / 10.56`，Yagi `11.09 / 10.04 / 9.51 / 9.30 / 4.23 / 3.17`，垂直 `5.02 / 5.55`；
- [x] 方向图曲线按 `gain()` / `dipole_elevation()` 72 点采样；三态小图按同一公式；读法格 / 草图 / 台账为可见标注的呈现派生；
- [x] 页尾只标自测 3 题与相关主题 3 条，不复制题目、不画假按钮；
- [x] 没有新增搜索 / 筛选 / 详情 / 判分 / 收藏 / 存储 / 请求 / 外链 / 求解器；
- [x] 产品页与 `crates/core` 的四个相关模块未改。

### 8.2 版式与无障碍

- [x] 1440 / 1280 / 1024 / 900 / 721 / 720 / 640 / 480 / 390 / 360 均 0 页面横向溢出；
- [x] 手机预览 360 / 390 / 480 均 `scrollWidth = clientWidth`；
- [x] 中文叶子 0 个 < 12px（1440 / 390 / 手机预览实测）；
- [x] axe（WCAG 2.1 AA）暗 / 亮 × 1440 均 0 违规（color-contrast `incomplete` 28 / 3 处，按规范不计）；
- [x] 11 型原生 radio 可 Tab / 方向键切换；选中态、焦点外框、鼠标 hover 三种状态都有；
- [x] 方向图 / 草图 / 小图 `aria-hidden`；四个面板有 `aria-labelledby` + `sr-only` h3；
- [x] 无循环动画。

### 8.3 源码与设计板

- [x] `node --check` 通过（`pg_antenna_modeling.js` / `core.js` / `constants.js`）；
- [x] `S9.pages.length = 198`、`S9.PAGE_LEVEL_COUNT = 186`、`S9.SKELETON_COUNT = 0`；
- [x] `/antenna-modeling` 精确落板到 `pg_antenna_modeling`（签名 `tools`、级别 `page`、板头无「· 骨架」）；
- [x] 浏览器控制台 0 error / 0 pageerror；
- [x] `S9.routeDataContract('/antenna-modeling', 'antennas')` 返回 `OVR-/antenna-modeling` 登记的来源 / 可得状态 / 空态。

### 8.4 复核命令

```bash
# 设计板（仓库根目录）
python3 -m http.server 8765
# 打开 http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_antenna_modeling

# 语法 / 注册表 / 契约
node --check docs/design/modern/s9/src/pages/pg_antenna_modeling.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
node -e "const {chromium}=require('./e2e/node_modules/playwright');(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await (await b.newContext()).newPage();await p.goto('http://127.0.0.1:8765/docs/design/modern/s9-console-design.html#/pg_antenna_modeling',{waitUntil:'networkidle'});console.log(await p.evaluate(()=>({pages:S9.pages.length,page:S9.PAGE_LEVEL_COUNT,skel:S9.SKELETON_COUNT,hit:S9.pages.find(x=>x.id==='pg_antenna_modeling'),contract:S9.routeDataContract('/antenna-modeling','antennas').availability})));await b.close()})()"
```

---

## 9. 风险、取舍与后续

| 风险 / 取舍 | 说明 | 处理 |
| --- | --- | --- |
| 方向图被当成仿真读数 | 曲线是归一化采样，容易被读成软件算出的增益 | 页头 intro、图头「示意 · 非仿真」、图注、数据契约四处声明；SVG 不标 dB / 增益 |
| 架高三态被当成三款产品 | 三张小图是同一公式的三个采样 | 卡内写成 `0.25 / 0.50 / 1.00 λ` 三态，并标「示意」；产品仍只有一根连续滑杆 |
| 估算卡被当成可编辑 | 设计板的输入是只读默认值，产品里是真实输入 | 卡内值用 `readonly` 输入 + 默认值；数据契约写明「设计板展示默认态」 |
| 页面变长 | 产品正文约 3,597 / 7,281px（折算真实自测），390 +57% | 方向图台与三联卡都是内容本身；若产品评审要求更短，可只在 ≥720 显示读数卡 / 草图，不损失原文 |
| 11 型轨道在 390 较长 | 2 列 chips + 长标签折行 | 保留 11 型一个不少；不把型式收进下拉；长标签允许两行，选中反白仍清楚 |
| 软件 / 流程 / 要点分栏 | 桌面 7 + 5，窄屏单列 | 03 / 04 单列后仍按「软件 → 流程」「要点 → 工具」顺序读；不新增筛选 |
| 设计板不是产品 | `s9-amt-*` 类名、`OVR-/antenna-modeling`、三态小图不进入产品 | 产品落地时按 `docs/ui/*` 与 Kit 重写；本文只提供设计口径 |
| 关联链接落到设计板 | 设计板 `#/tools` 不是产品 `/tools#…` | 台账显示真实 `/tools#…` 路径；数据契约标注「设计板落到 tools 板，产品仍走锚点」 |

**后续可选（不在本次范围）**：

- 若产品决定给 `/antenna-modeling` 做现代风落地，可把方向图台的三栏在 ≤720 收成「图 → 读数」两段，
  11 型轨道保留 2 列 chips；
- 若未来把 `MODELING_SOFTWARE` / `MODELING_STEPS` / `MODELING_TIPS` 扩到更多语言，只需补
  `data/knowledge-i18n/{en,es}/antenna_modeling.json`，设计与数据契约不变；
- 若未来增加「.nec 模板导入 / 求解器联动 / 批量扫参」，应作为**新功能**单独评审，不能塞进本页的估算器或方向图台。

---

## 10. 附：设计板类名与文件

| 文件 | 作用 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_antenna_modeling.js` | 页面级板：4 款软件 / 4 步 / 4 条要点 / 11 型数据快照，方向图路径与三态小图、三联估算卡、软件台账、流程、要点、链接、页尾、版式 / 契约 / 改版 / 族级 |
| `docs/design/modern/s9/style/page-specific.css` | `.s9-amt-*` 样式段（页头 / 链路 / 读数 / 方向图台 / 三联估算 / 软件与流程 / 要点与工具 / 页尾 / 版式 / 契约 / 改版 / 族级 / 断点 / 手机预览） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` + `PG_SIG_OVERRIDES` + 186 / 0 计数注释 |
| `docs/design/modern/s9/src/core.js` | `ROUTE_DATA_OVERRIDES['/antenna-modeling']` 静态契约 |
| `docs/design/modern/s9-console-page-coverage.md` | `/antenna-modeling` 行改为 `tools` / `OVR-/antenna-modeling` / 页面级板（原位重画）；186 / 0 计数 |
| `docs/design/modern/s9-console-data-todo.md` | 2026-12-13 天线建模软件页落板记录 |
| `docs/README.md` / `docs/README.en.md` | 设计文档索引 + 计数 |

**类名前缀**：`.s9-amt-page` / `.s9-amt-head` / `.s9-amt-pipe` / `.s9-amt-readout` / `.s9-amt-scope` /
`.s9-amt-rail` / `.s9-amt-tab` / `.s9-amt-stage` / `.s9-amt-cur` / `.s9-amt-height` / `.s9-amt-est-grid` /
`.s9-amt-calc` / `.s9-amt-sw` / `.s9-amt-flow` / `.s9-amt-tips` / `.s9-amt-tool` / `.s9-amt-after` /
`.s9-amt-states` / `.s9-amt-layouts` / `.s9-amt-contract` / `.s9-amt-changed` / `.s9-amt-family`。
所有类名只存在于设计板，不进入产品。

---

<a id="landing"></a>

## 11. 产品落地记录（2026-12-27）

现代风 `/antenna-modeling` 已按本方案落成 S9「建模工作台」（MODELING BENCH），像素风保留旧版「页头 + 方向图卡 + 三个尺寸卡 + 软件表 + 流程 + 要点」（`pixel/`）。维度保持与设计板一致（页内不做搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 存储 / 请求；方向图型式与架高只写本组件信号；三个估算器只在本地按原公式计算）；页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，不画进页面。审核与验证见 §12。

- **文件与划分**：`crates/app/src/pages/antenna_modeling/mod.rs` 按皮肤派发（设标题 `shell.antenna-modeling-title`，按 `kit::is_modern_at_mount()` 选 `ModernAntennaModelingPage` / `PixelAntennaModelingPage`）；旧页面拆为 `pixel/page.rs`（原 `antenna_modeling_page.rs`）与 `pixel/{pattern_plot,dipole_calculator,yagi_calculator,vertical_calculator}.rs`（原样保留，由 `pixel/mod.rs` 汇总，知识库词典在 `pixel/page.rs` 挂一次）。现代风拆为 `crates/app/src/pages/antenna_modeling/modern/` 的 25 个文件（每个视图文件只放一个返回视图的组件，`labels.rs` 纯文案、`tests.rs` 文案回归、`mod.rs` 声明与重导出）：
  - `page.rs`（根 `.md-root > .md-page.md-amt-page`；页头 / 读数 / 01 同步挂载，02–04 各包 `Deferred`）；`head.rs`（`ModernInstrumentHead` + 导语 + 四步读法索引 + `SCOPE` 范围说明）；`pipeline.rs` + `pipeline_glyph.rs`（360px 建模链路：头行 `建模链路 / MODEL PIPELINE` + `4 步`、四行微字形 / `01`–`04` / 步骤名 / 动作词、读图注）；`readouts.rs`（`ModernReadoutBand` 的 `Measured` 版式）。
  - `scope_panel.rs`（`ModernPanel` H2 + 口径 + 左轨道 `RadioGroup` 与三栏 `.md-amt-bench` + 图下读图说明 + `ModernPanelFoot`）；`pattern_rail.rs`（方位 7 / 仰角 4 两组 11 项）、`pattern_mini.rs`（22×22 轨道 mini 字形）；`pattern_stage.rs`（头行 + 360×360 极坐标 SVG + 三项图例）；`pattern_read.rs`（当前型式读数卡：名称 `h3` / 英文小标 / 平面徽标 / 三格读法 / 说明 / 切换 / 读图说明 + 条件挂载架高卡）；`height_control.rs` + `height_mini.rs`（真实 `Slider` 0.10–1.00 λ + 两端刻度 + 说明 + 三幅 80×80 三态小图）。
  - `estimate_panel.rs`（说明 + 三卡 + 输入范围条 `role="list"` + 读数口径脚注）；`dipole_calc.rs` / `yagi_calc.rs` / `vertical_calc.rs`（各自本地信号与 `Field` / `NumberField` / `dl` 读数或提示句 / 原文说明 / 公式行）；`calc_sketch.rs`（160×84 固定比例草图）。
  - `software_panel.rs`（说明 + 7fr / 5fr 两栏）；`software_ledger.rs`（`role="table"` 台账 + `Badge` 类型徽标）；`flow_list.rs`（`ol` 四步链路）；`notes_panel.rs`（2×2 要点卡 + 5 个 `/tools#…` 链接台账 + 链接说明）；`tip_card.rs`。
  - 页面专属类统一前缀 `md-amt-*`（共享类只复用 `md-page` / `md-root` / `md-panel*` / `md-readout-band*` / `md-readpath` / `md-field*` / `md-mono` 等），`s9-*` 与设计板 token 不进产品。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentHeadClasses` / `InstrumentSuffix` / `InstrumentCounts::Groups`）、`ModernReadPath`（`ReadPath::FourSteps`）、`ModernReadoutBand`（`BandReading::counted`、`ReadoutLayout::Measured { compact: false }`）、`ModernPanel`（`PanelTitleTag::H2`、`title_id` / `aria_labelledby` / `id`、默认正文内距四向 14px）与 `ModernPanelFoot`、`Deferred`、`ui::RadioGroup` + `ui::RadioGroupItem`、`ui::Slider`（共享现代风外观）、`ui::Field` + `ui::NumberField`（`md-input-sm` 32px 等宽输入，`r#for` / `id` 配对，`hint` / `head_extra` 复用 Field 自带槽位）、`ui::Badge`（类型徽标）、`TextValue`、`i18n::{t, tf, tp}`、`data::{kt_tracked, use_knowledge_i18n}`、`kit::is_modern_at_mount()`、`util::{set_title, unique_id}`。**未新增跨页通用组件**；对共享组件只补了一处通用交互：`ui::RadioGroupItem` 增加方向键移动选择（`ArrowUp` / `ArrowLeft` 上一条、`ArrowDown` / `ArrowRight` 下一条，循环取模并跳过禁用项，`focus()` 后交给该项的 `click()`，与 `ui::Chip` 的 `move_focus` 同口径；不改变任何 DOM 与样式）。
- **数据口径与 core 派生**（`crates/core/src/antenna_modeling.rs`，均有单测）：
  - 保留原文唯一事实 `MODELING_SOFTWARE`（4 款）/ `MODELING_STEPS`（4 步）/ `MODELING_TIPS`（4 条），方向图与估算函数继续用 `antenna_pattern::{PatternKind::all, pattern, elevation_pattern}` 与 `antenna_design::{yagi_dims, vertical_dims}`。
  - 新增呈现元数据：`ModelingStepMeta` / `MODELING_STEP_META`（`no` 01–04、`key` model / band / solve / tune、`tone` blue / accent / green / gold）、`ModelingTipMeta` / `MODELING_TIP_META`（`T1`–`T4`，键 model-first / environment / wire-segments / free-tools，`tone` accent / blue / gold / green）、`ModelingPatternMeta` / `MODELING_PATTERN_META`（11 项：`kind: PatternKind` + 稳定 `key`（dipole-e / dipole-h / yagi3 / yagi2 / yagi4 / square / delta / vertical / vertical-gp / dipole-el / loop）+ 英文小标 `en`；`kind` 序列与 `PatternKind::all()` 完全一致）、`ModelingCalcMeta` / `MODELING_CALC_META`（D1–D3，dipole / yagi / vertical，accent / blue / green）、`ModelingTool` / `MODELING_TOOLS`（5 项 `label_key` + 真实 `path` `/tools#…`，标签复用 `tools.antenna-length` / `knowledge.coil-yagi-elements` / `knowledge.swr-conversion` / `tools.feedline-loss` / `tools.gain-conversion`（`MODELING_TOOLS` 在 core 里只存词条键与路径，不重复存中文标签））。
  - 新增 `pattern_path(kind, height_wl, cx, cy, radius, steps) -> String`：`DipoleEl` 取 `elevation_pattern(height_wl, steps)`、其余取 `pattern(kind, steps)`，增益夹到 0–1 后映射为极坐标一位小数闭合路径（`M x y L x y … Z`，与旧页及设计板同采样口径）。纯字符串逻辑放 core 并配单测（起止点、峰值点、72 段采样、架高只影响可调偶极）。
  - 计数全部由 core 数组长度派生：4 款 / 4 步 / 11 型（方位 7、仰角 4 由 `kind.is_elevation()` 过滤派生）/ 3 个估算器 / 4 条要点。估算公式仍由视图闭包调用原公式（`150/f × k` 总长与 `75/f × k`、夹取的 k 在 0.50–1.00；Yagi 走 `yagi_dims`；垂直走 `vertical_dims`），`f ≤ 0` 或 k 越界时读数位换成原有提示词条（`tools.enter-a-positive-frequency` / `knowledge.enter-a-valid-frequency`），不保留上一个结果。
- **i18n**：新增 **144** 条三语 `knowledge.amt-*` 词条（含 `amt-phrase-*` / `amt-unit-software` / `amt-tools-meta` 等计数词条在 en / es 带复数变体；11 型的读法格 `amt-p-<key>-{shape,peak,use,note}` 按稳定键命名，其中完全相同的读法格共享同一条词条以满足 `check-i18n` 的中文释义唯一：三档 Yagi 的「0° 前向」共用 `yagi3-peak`、两档垂直的「0° 地平线」共用 `vertical-peak` 与「DX」共用 `vertical-use`、方环与三角环的「多方向」共用 `square-use`，共省去 5 条重复条目；另有 4 个动作词与 4 组要点名称、短标签）。复用既有词条避免重复中文释义（`check-i18n` 反向索引唯一）：标题 `shell.antenna-modeling-title`、副标题固定 `EZNEC · MMANA-GAL · 4NEC2`、读法第 1 / 4 项 `tools.nec-jump-pattern` / `knowledge.af-readpath-tips`、读法索引标签与 aria `knowledge.pol-readpath-label` / `knowledge.fl-readpath-aria`、常用软件与使用要点与软件类型列头 `radio.common-software` / `radio.usage-notes` / `radio.type`、频率标签与滑杆 aria `log.frequency-mhz` / `knowledge.height-wavelengths`、4 项读数量词中的「型」「条」「个」用 `knowledge.an-type-count` / `exam.formula-item-count` / `log.entry`、反射器与引向器量词 `tools.nec-design-reflector` / `tools.nec-design-director`、三条估算原文说明与整段极坐标说明 `radio.estimate-the-size-before` / `knowledge.the-reflector-is-slightly` / `knowledge.quarter-wave-vertical-radials` / `radio.polar-plots-show-the`、输入提示 `tools.enter-a-positive-frequency` / `knowledge.enter-a-valid-frequency`。已执行 `cargo make i18n-pack`（en / es 各 9,394 条，较基线 9,245 增加 144）。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/91-antenna-modeling.css`（**136** 个 `md-amt-*` 类，含 `md-amt-title-en` / `md-amt-count` 与共享规则叠加），在 `kit.css` 末尾注册；`09-page-head.css`（19 处页面名单 + 后缀 / 计数 / 范围说明名单）与 `12-instrument.css`（6 处面板名单）加入 `.md-amt-page` 与 `md-amt-*`；本路由 `PageSignature` 是 `Tools`，不存在 `read` 的章节尺自动编号，因此 `interaction.css` 不需要新增排除名单（e2e 仍断言 `h2::before` 的 `content` 为 `none`）；`instrument_head.rs` 仪器页清单计入本页（**48 → 49 页**）；同步[类名索引](../../ui/modern-classes.md)（5,397 → **5,533** 个类，257 → **258** 组）与[现代风规范](../../ui/modern.md)（网格页头名单、48 → 49 仪器页、固定比例小图表新增本页草图与三态小图行、页面专属类表新增 `.md-amt-*` 行）。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：
  - 删除页头 `STATIC · 编译期` / `SIG · TOOLS` / `LOCAL · 本地公式` 签名徽标与 tags 行；删除 01–04 各面板的来源 / 派生 / 逐字照录脚注（保留两条真正属于读者的脚注：01 的「归一化曲线只表示形状，不是仿真结果，也不给阻抗或增益读数」与 02 的「读数保留两位小数；三个估算器互不联动」）；设计板专用的页尾 / 状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考面板与 03 页尾三块预览不画进产品；页尾自测与相关主题由外壳追加。
  - 面板 meta 只留可读计数与口径：`11 型 · 7 方位 + 4 仰角 · 归一化`、`3 个估算器 · 本地公式 · 随输入即时`、`4 款软件 · 4 步流程`、`4 条 · 5 个关联计算器`；去掉 meta 里的「原文照录」「原文」尾巴与 04 的「4 条原文」字样。
  - 措辞改写为读者语言：导语把「core 采样出来的示意曲线」改为「示意曲线」（保留「估算器只在本地按公式计算」）；03 导语去掉「软件表保留原顺序，不排序、不筛选」，保留「流程四步是通用顺序，不是一次性的清单」；图下长段说明头从 `NOTES / 原文读法` 改为「读图说明 / NOTES」（正文 `radio.polar-plots-show-the` 原文保留）；02 说明去掉「刷新即回默认，不读存档、不发请求」，改为「三个估算器各自独立，默认 14.200 MHz；读数在本地按公式计算。几何草图只标尺寸关系，数值在读数格里」；02 底部 `GUARD / 输入边界` 改为「输入范围」（无英文设计词），四条内容改写为面向读者的输入边界说明，并与三个估算器的实际提示逐字对齐（审核修正，见 §12.4）。
  - 保留读图与交互提示：`示意 · 非仿真` 图头旗标、`SELECT / 切换` 与 `Tab` / 方向键说明、`读图 / HOW TO READ` 三行读图键、架高卡说明「低架主瓣朝上，高架压低仰角；只在这一型出现。」、三态小图标签（`0.25 λ` 天顶 / `0.50 λ` 约 30° / `1.00 λ` 约 14.5°）、5 个链接跳到 `/tools` 锚点的说明。软件台账去掉「原文照录」表头，`#` / `软件 / SOFTWARE` / `类型` / `说明 / NOTES` 作普通列头。
- **产品映射与有意取舍**：
  - **11 型切换用 `RadioGroup` + `RadioGroupItem` 配 `<label>`**：项目硬规则禁止在 `ui/` 外写原生 `<input>`，因此不能照搬设计板的 11 个裸 `<input type="radio">` 与兄弟 `:checked` 选择器。实现为每项一枚 `RadioGroupItem`（`class="md-amt-tab-radio"` 视觉隐藏、保留 `role="radio"` / `aria-checked` 语义与焦点）+ 相邻 `<label>`（22×22 mini 字形 + `PatternKind::label()` 译名），选中态由 `[aria-checked='true'] + .md-amt-tab` 切到 `accent` 实底 + `--md-accent-fg` 字，焦点环 `:focus-visible` 画在 label 上（2px `--md-blue`）。为保证「Tab 进入轨道、方向键换型」与原设计一致，给共享 `RadioGroupItem` 补了方向键移动选择（复用 `Chip` 的做法）。
  - **方向图与读数按选中信号渲染，不预渲染 11 份隐藏曲线**：`selected: RwSignal<PatternKind>` 与 `height_wl: RwSignal<f64>` 收在 `scope_panel.rs`；轴组（方位 4 环 + 十字轴 + 0/90/180/270°，仰角 4 个 1/4 弧 + 地平线 / 天顶 + 0/45/90°）与曲线 `<path>` 随 `selected` 切换，`pattern_path` 结果挂 `Memo`；右侧只渲染当前型式读数卡，架高卡只在 `DipoleEl` 时挂载。因此把 `.md-amt-rail` 作为 `RadioGroup` 根（`role="radiogroup"`，aria-label「方向图型式」），方向图与读数区不属于 radio 内容，读屏关系更清楚。视觉与键盘行为与设计板的纯 CSS 三栏等价。
  - **滑杆复用共享 `ui::Slider` 的原生现代风外观**：设计板的架高卡画的是 20px 高蓝色圆钮滑杆；产品 `ui::Slider` 是 42px 高、橙色填充与六边形滑钮的标准现代风控件（`.md-slider` 样式在层外 `legacy-utilities.css`）。为保持全站控件一致、不重复造滑杆，直接复用共享外观，并在下方保留设计板的 `0.10 λ / 1.00 λ` 两端刻度行与三态小图；功能口径（0.10–1.00、步长 0.05、aria 名与 `aria-valuetext` `0.50 λ` 格式）不变。
  - **估算输入走 `Field` + `NumberField`**：标签复用 `log.frequency-mhz` 等既有词条，k 标签改统一的 `缩短系数 k` + `head_extra` `0.50–1.00`（设计板的 headExtra 对应 `Field` 自带槽位，不加第二套标签样式），频率 `hint` 显示 `默认 14.200`；输入框 32px 高（`md-input-sm`）。`NumberField` 聚焦期间冻结显示（共享 `Input` 行为），失焦后才回写夹取后的值：Yagi 引向器手输 `9` 时读数立即按 5 计算、输入框失焦后显示 `5`（e2e 先 `blur()` 再断言值）。输入无效时读数 `<dl>` 替换为提示句 `<p class="md-amt-calc-warn">`（不加 `role="alert"`，避免把实时校验当紧急告警念）。卡片标题用 `h3` 而非设计板的 `h4`，保证 `h1` → `h2` → `h3` 大纲不跳级。
  - **04 链接不另设 `aria-label`**：设计板链接带 `aria-label="打开 /tools 的锚点 …"`，不含可见标签文字，会触发 axe `label-content-name-mismatch`；产品链接的无障碍名取自可见内容（序号 + 标签 + 路径），箭头 `→` `aria-hidden`，`<a href="/tools#…">` 保留真实路径（与旧页一致跳转到 `/tools` 对应锚点）。软件台账用 `role="table"` / `role="row"` / `role="columnheader"` / `role="cell"` 保留语义，`/antenna-modeling` 因此从 `table_names.spec.ts` 的 `shared` 移到 `pixelOnly`（像素风保留 `ui::Table` 与可横滚表格「常用软件」，现代风不再渲染宽表滚动区）。
  - **断点与间距归一化**：设计板 `max-width: 1024 / 900 / 720 / 640 / 480px` 对应产品 `(width < 1024 / 900 / 720 / 480)`（900 以下读法轨道改 2 列 chips、方向图台改单列且图卡铺满容器宽（去掉设计板 `<900` 的 460px 居中限宽，与产品移动预览一致，设计板对应 CSS 已同步）、估算卡单列、03 / 04 分栏转单列；1024 以下右栏落到导语 / 读法 / 范围说明之后整宽 `grid-row: 5`、读数 2×2、方向图台 `220px + 1fr` 且读数跨整行、估算卡 2 列且第三张跨整行）。标题沿用共享仪器页 30 / 26 / 24px（`<720` / `<480`），面板四向内距沿用 `ModernPanel` 默认 14px（不用设计板的 14 / 16 混排），`md-panel-foot` 由共享规则衔接，不手补底距；`<480` 沿用共享面板 meta 保留可见的规则（把 `.md-amt-page` 加进 `12-instrument.css` 名单）。设计板 `<640` 只动 hstates 间距与 hstate padding 的两条微调并入既有 4px / 2px 档，不单立 `640` 规则。方向图台的 `.md-amt-bench` 与页头范围说明 `.md-amt-scope` 分开命名，避免与共享 `md-*-scope` 规则冲突。
  - **固定比例小图不重绘、不拉伸**：160×84 几何草图与 80×80 架高三态小图都是固定比例示意图（无文字依赖宽度重排，草图文字为固定符号），按 AGENTS 的固定比例小图口径锁盒等比缩放：草图 `width: 100%; max-width: 200px; height: auto; margin: 0 auto`，三态小图 `max-width: 64px`，不加 `preserveAspectRatio="none"`；页头建模链路的 4 枚 40×24 微字形与轨道 22×22 mini 字形是固定图标尺寸（`width: 22px; height: 22px`），也不按屏宽拉伸。图例三项 `justify-content: space-between` 铺满图卡内宽（不换行时首尾贴齐两端，不留右侧空白；与设计板 `.s9-amt-plot-legend` 同步）；大方向图 360×360 只有一套 `viewBox`，宽度自适应盒宽但保持 `max-width: 360px` 等比（`height: auto`），缩放横纵一致。
  - **色相与中文最小字号**：沿用仪器页两段式变量 `--amt-tone`（染线、描边、图形，取 `--md-accent` / `--md-blue` / `--md-green` / `--md-gold` / 中性 `--md-border-strong`）与 `--amt-ink`（染文字，取各色 `-ink` 档），不写字面色值，圆角只取 `--md-r-*` 阶梯；中文含汉字的小字走 `--md-text-*`（zh 抬到 12px 起），纯编号（`01`–`04`、`D1`–`D3`、`T1`–`T4`）、`#` / `SCOPE` 英文标签、英文小标、SVG 图内文字与 `m` 单位保持设计字号（8.5–11px）；中文读数卡标题 `16px`。
- **Deferred 与占位**：页头、4 项读数与 01 方向图台同步挂载；02 三联尺寸估算、03 软件与流程、04 要点与工具各包一层 `Deferred`。开发构建三语 × 13 档（1440 / 1024 / 1023 / 900 / 899 / 720 / 719 / 640 / 480 / 479 / 390 / 360 / 320px）实测最低高度分别为 **679 / 379 / 313px**，首帧占位取 `42rem`（672px）/ `23rem`（368px）/ `19rem`（304px），均低于实测下限（672 ≤ 679、368 ≤ 379、304 ≤ 313），已登记到 [performance.md](../../engineering/performance.md#deferred-占位高度)。
- **页尾边界**：`TopicQuiz`（「天线」题库自测 3 题，`topic_quiz::TOPIC_TOPS` 已含本路由）与 `RelatedTopics`（3 条）由路由外壳追加，产品页不画自测卡、相关卡或假按钮。

<a id="review"></a>

## 12. 产品审核与验证（2026-12-27）

### 12.1 静态守卫与单测

- 静态守卫（按阶段逐个跑，`cargo make` 每次只执行第一个任务，因此分开执行）：`cargo make fmt-check`、`cargo make check-ui`、`cargo make check-structure`、`cargo make i18n-pack`（en / es 各 **9,389** 条，`knowledge.amt-*` 共 **144** 条）、`cargo make i18n-check`（三语各 9,389 条、无死条目、中文释义唯一、源码 key 字面量均存在、无多计数文案）与 `cargo make e2e-check`（495 条 journey 全部唯一命中）均通过。
- 因同步设计板 `page-specific.css` 的两处改动（`.s9-amt-plot-legend` 加 `space-between`、`.s9-amt-stage` 在 `<900` 去掉 460px 限宽铺满容器）跑了 `cargo make press-build`（只更新 `docs/design/pixel/press/s9-pages/antenna-modeling.css`），`cargo make press-check` 通过（197 条清单 / 185 份逐页文档 / 11 套配色 / 185 份页面样式一致）。可选的 `cargo make press-parity` 中本页 `antenna-modeling` 通过（无差异）；`swl` 页报 2 个 `<span>` 宽度差（99.2969 vs 105.141px），本页 diff 仅 `.s9-amt-*` 三行且 `antenna-modeling` 单页 parity 通过，`swl` 不引用 `.s9-amt-*` 类，属与本次无关的既有差异。
- 编译与单测：`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 与 `cargo clippy -p ham-web-core -- -D warnings` 均零告警；`cargo test -p ham-web-core` 通过（lib **2,439** 项 + 集成测试 3 / 4 / 6 项，含 `antenna_modeling` 新增 6 项）；`cargo test -p ham-web-app` 全量 **322** 项通过（含 `antenna_modeling::modern` 的 3 项：计数与口径、词条解析与共享映射、144 条三语词条存在且无设计期说明）。
- 落地过程中的审核修正：
  - **图例铺满卡宽**：用户反馈 01 图例在部分页宽下右侧留白（`.md-amt-plot-legend` 左对齐，三项只占约 420px）。改为 `justify-content: space-between`（不换行时首尾贴齐内边距两端，窄屏折行），产品与设计板 `.s9-amt-plot-legend` 同步修改；e2e 新增断言 `justify-content: space-between`、首项贴左 1px 内、同一行时末项贴右 1px 内。
  - **窄屏图卡铺满容器**：用户反馈 830px 时「归一化方向图 / PATTERN」图卡未占满容器。原因是本页 CSS 沿用了设计板 `<900` 的 `max-width: 460px; justify-self: center`。改为 `<900` 图卡 `width: 100%; max-width: none; justify-self: stretch`（设计板对应规则同步修改；内部 360×360 极坐标图仍按 `viewBox` 上限 360px 等比居中），830px 实测 bench / stage / legend 宽度为 752 / 752 / 750px；e2e 断言 `<900` 时 `stageW == benchW`。
  - **词条静态可扫描与中文唯一**：`pattern_fact_key` 用字面量 `match` 返回 `&'static str`（不用 `format!` 拼 key），完全同值读法格合并分支共享词条（去掉 5 条重复中文 key，149 → 144）；`software_ledger.rs` 的「免费」徽标判定走 core 的 `MODELING_FREE_KIND`（不在页面代码里写中文判断字面量，也不依赖首行数据）；`amt-unit-software` 的 en / es 用纯字符串 `"{}"` 消掉「有复数变体但无 `tp()`」提示；`amt-tools-meta` 西语复数末词改名词 `calculadoras`（避免复数名词词表把形容词 `relacionadas` 当名词而误报 `af-after-count` 多计数）并同步 e2e 期望。
  - **页头右栏 `<1024` 排布**：补上与天线调试一致的 `.md-amt-page .md-page-head-actions { grid-row: 5; justify-self: stretch; margin-top: 24px }`（否则 actions 容器 `justify-self: start` 会让右栏只有内容宽 ~438px 而非整宽），三语版式断言 `<1024` 右栏与页头同宽。

### 12.2 行为验证（3000 端口热更新开发构建）

- `e2e/tests/antenna_modeling_modern.spec.ts` 在 `E2E_BASE_URL=http://127.0.0.1:3000` 的开发服上 **12 / 12 通过**（`--workers=1`，单轮连续跑完）：
  - 结构与派生计数（页头 / 建模链路 / 四步读法 / SCOPE / 4 项读数 / 01 图台 / 三估算卡 / 软件台账 / 四步链路 / T1–T4 与 5 个 `/tools#…` 链接、色相 token、`h1` 1 / `h2` 4 / `h3` 12）与设计期说明零残留；
  - 交互：点击 `<label>` 切到「偶极子（架高可调）」→ 仰角图 + 架高卡出现，拖 `Slider` 到 1.00 λ 曲线与 `aria-valuetext` 同步变化，切走卸载架高卡；聚焦首项单选按 `ArrowDown` / `ArrowUp` 移动选择与焦点；D1 `f=0` 提示正频率、28.4 MHz 与 k=0.2 夹取读数，D2 引向器 `0` 剩 4 格、`9` 夹取为 5 得 9 格、`f=0` 提示，D3 `k=0.2` 提示有效频率与缩短系数；
  - 三语 `zh` / `en` / `es` × 13 档宽度（1440 / 1024 / 1023 / 900 / 899 / 720 / 719 / 640 / 480 / 479 / 390 / 360 / 320px）零横向溢出、版式分档断言（含窄屏图卡铺满容器、图例铺满、轨道 `<900` 两列 chips、`SCOPE` 10px、面板 14px 内距、无 `::before` 自动编号、中文标签字号 ≥12px）、en / es 无残留汉字；
  - `Deferred` 分批挂载：页头与 01 同批首帧挂载，02 / 03 / 04 均晚于首帧批次，首帧占位实测恰为 `672 / 368 / 304px` 且三语各档挂载后实高不低于占位；
  - axe（WCAG 2 / 2.1 A & AA）：dark 1440 zh、light 1440 zh、dark 390 zh、light 390 zh、light 1440 es 共 **5 组零违规**；
  - 像素风旧页冒烟通过。
- dev 词典环境处理：按 [`docs/engineering/testing.md`](../../engineering/testing.md) 的已知 dev 构建说明，`trunk serve` 不跑 `postbuild`，知识库词典 `/data/knowledge-i18n/{en,es}.json` 在 dev-dist 里是 HTML 回退页（en / es 会停在中文）。在每次 trunk 重建 dev-dist 之后、跑 e2e 之前把 `dist/data/knowledge-i18n/{en,es}.json` 拷入 `target/dev-dist/data/knowledge-i18n/` 再执行上述 e2e（未改业务代码迁就）。
- 关联回归：
  - `e2e/tests/table_names.spec.ts`：把 `/antenna-modeling` 从 `shared` 移入 `pixelOnly`（现代风软件台账是 `role="table"` 网格而非可横滚宽表）。`-g "antenna-modeling"` 像素风 390px 宽表用例通过；整套跑过一次 54 项为 **53 通过 / 1 失败**，唯一失败是无关的「现代风 › 通联统计：窄屏日历可横滚，日期格仍可聚焦」（断言 `.md-cal-week` 高 `95px`，实测 `89px`），单独复跑该用例同样失败，与本页改动无关，未改代码迁就。
  - 共享 `ui::RadioGroupItem` 增加方向键移动选择后，抽跑用到 `RadioGroup` 的 `license_compliance.spec.ts` 与 `satellite_doppler.spec.ts`：**26 / 26 通过**。

### 12.3 全量门禁与体积预算

- 预算变化：本页新增整套现代风视图与 136 个 `md-amt-*` 类，`ci` 的 `check` 全部通过后，`size-check` 报原上限不足（wasm 上限 3,300,000 B、样式表上限 152,000 B 余量仅 4,086 / 404 B）。按 §5.2「拆不进 Worker 的上调」先例同步预算与基线：wasm 上限 **3,300,000 → 3,340,000 B**、样式表上限 **152,000 → 155,000 B**，其余上限不变（依据与逐项增量见 [performance.md](../../engineering/performance.md#52-已落地的预算与预载)）。ROADMAP 未改（沿用近几页农场 / 天线农场规划 / 实用天线专题的预算同步口径）。
- 过程环境记录：第一轮 `cargo make ci` 在 `press-check` 拦下未重生成的设计板样式生成物（已用 `cargo make press-build` 解决）；第二轮 `ci` 的 `check` 与 `trunk build --release` 均通过，在 `postbuild` 的 `precompress` 阶段报过一次 `No such file or directory`（当轮预缓存清单 320 条含残留旧文件，遍历期间消失；随后重新生成干净 `dist` 单独跑 `postbuild` 通过，预缓存清单为 145 条）。
- **最终 `cargo make ci` 终检通过**（`CI_EXIT=0`，含全量 `check`：fmt、clippy、全量单测、`i18n-pack` / `i18n-check`、`check-ui` / `check-structure`、`check-readme`、`pixel-check` / `press-check`、`data-sync-check`，加 `trunk build --release` + `postbuild` + `size-check`）：**68 项资源均在预算内**。终检产物实测：主包 wasm raw **13,290,051 B**、br **3,315,732 B**（预算 3,340,000 B，余量 **24,268 B ≈ 0.73%**）；样式表 raw **1,836,439 B**、br **153,295 B**（预算 155,000 B，余量 **1,705 B ≈ 1.10%**）；JS 胶水 br **16,810 B**；`sw.js` br **5,246 B**；`decode-worker.js` br **2,896 B**。`perf-budget.json` 的 baseline 与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步到这份终检产物。预算定稿后未再改 Rust / CSS，只同步预算 JSON 与本节文档，并复跑 `size-check` / `check-structure` 确认。

<a id="refactory-review"></a>

## 12.4 未提交变更审核与修复追踪（2026-12-27）

> 对象：相对 `feat/s9` HEAD `2114460a` 的工作区变更（首轮审核 52 个已暂存文件；修复后 53 个，新增 `press-build` 同步的 `docs/design/pixel/press/s9-pages/antenna-modeling.css` 与本文更新）。
> 依据：refactory-review（只读审核 + 全面修复轮）。主路径（页头建模链路、4 项读数、01 方向图台与架高卡、02 三联尺寸估算、03 软件与流程、04 要点与工具、像素风旧页）已走通。首轮发现 P1 × 1（AMT-1）、P2 × 1（AMT-2）与 P3 × 6（AMT-3…AMT-8）；AMT-1、AMT-2 已由落地轮处理（预算与 §12.1–§12.3），AMT-3…AMT-8 在修复轮关闭，全部关闭。
> 状态：`待修` → `已修`；全部关闭后本节只保留作为落地记录。

| ID | 级别 | 位置 | 问题 | 处理 | 状态 |
| --- | --- | --- | --- | --- | --- |
| AMT-1 | 高（P1） | `perf-budget.json`、`docs/engineering/performance.md` §5.1 / §5.2、`crates/app/style/modern/kit/91-antenna-modeling.css` | 新增 1,373 行页面 CSS（单文件 brotli 4,672 B）与薄视图层未同步体积预算：首轮 `cargo make ci` 在 `size-check` 失败（主包 wasm br 3,314,738 B / 上限 3,300,000 B，超 14,738 B；样式表 br 153,319 B / 上限 152,000 B，超 1,319 B） | 落地轮把主包预算 3,300,000 → **3,340,000 B**、样式表 152,000 → **155,000 B**，`perf-budget.json` 基线与 §5.1 / §5.2 同步（纯 CSS 单页版式 + 薄视图层 + core 纯函数，无重计算、拆不进 Worker）；修复轮改动后的终检与余量见 §12.3 / §12.4.1 | 已修 |
| AMT-2 | 中（P2） | `docs/design/modern/s9-antenna-modeling-page-redesign.md` §12、`docs/README.md` | §12「产品审核与验证」只有三个 `<!-- AMT_VERIFY_* -->` 占位注释，没有验证与审核记录；`docs/README.md` 文首 / 索引行也没有修复追踪链接 | 落地轮补 §12.1 静态守卫与单测、§12.2 行为验证、§12.3 全量门禁与体积实测；修复轮新增本节 `#refactory-review` 与 §12.4.1，并在文首与 `docs/README.md` 索引行加修复追踪链接 | 已修 |
| AMT-3 | 低（P3） | `data/i18n/{zh,en,es}/knowledge.json`、`crates/app/src/pages/antenna_modeling/modern/estimate_panel.rs`、`e2e/tests/antenna_modeling_modern.spec.ts` | 「输入范围」四条与实际提示不一致：`amt-guard-vertical` 写「垂直 k 越界 →『请输入有效频率』」，实际三个估算器的垂直卡在 f ≤ 0 或 k 越界都渲染 `knowledge.enter-a-valid-frequency`（「请输入有效频率与缩短系数」）；`amt-guard-freq` 写「f ≤ 0 →『请输入正频率』」，只适用于偶极 / Yagi，垂直不适用 | 三语词条改为「偶极 / Yagi：f ≤ 0 →『请输入正频率』」与「垂直：f ≤ 0 或 k 越界 →『请输入有效频率与缩短系数』」（en / es 同步引号与译文），e2e `guardItems` 三语逐字断言同步；§11 与 copy-cleanup 行说明同步 | 已修 |
| AMT-4 | 低（P3） | `crates/app/src/ui/radio/radio_group_item.rs` | 共享 `RadioGroupItem` 的方向键循环不跳过禁用项：目标项 `disabled` 时 `focus()` / `click()` 都无操作，焦点停在原地、无法移到后续可用项（原生 radio 组会跳过） | `move_focus` 从当前项沿方向最多看 `len - 1` 个候选、按 `has_attribute("disabled")` 跳过禁用项，全部禁用时保持焦点不动；注释与 §11 说明同步；本页 11 项均可用，行为不变 | 已修 |
| AMT-5 | 低（P3） | `crates/core/src/antenna_modeling.rs`、`crates/app/src/pages/antenna_modeling/modern/software_ledger.rs` | 软件台账类型徽标色用 `kind == MODELING_SOFTWARE[0].1` 判定「免费」，隐式依赖首行数据恰好是「免费」，与注释语义脱节 | core 新增 `pub const MODELING_FREE_KIND: &str = "免费"`，`MODELING_SOFTWARE` 前三行与 `software_ledger.rs` 共用；core 单测断言 3 款免费 + 1 款非免费；页面代码仍不写中文判断字面量 | 已修 |
| AMT-6 | 低（P3） | `crates/app/style/modern/kit/91-antenna-modeling.css`（`.md-amt-pipe-dot` / `.md-amt-plot-center` / `.md-amt-sk-feed`） | `stroke: 0` 不是合法 CSS 值（沿用设计板写法），仓库其它分片统一用 `stroke: none`；当前靠默认值无视觉影响 | 三处改 `stroke: none` | 已修 |
| AMT-7 | 低（P3） | `data/i18n/{zh,en,es}/knowledge.json`、`crates/app/src/pages/antenna_modeling/modern/tests.rs`、`e2e/tests/antenna_modeling_modern.spec.ts` | 04 链接说明 `amt-tools-note` 带「本页不复制计算器内容」，属设计期口径边界措辞（§5.3「拿不准就改写」） | 三语改为只留读者需要的「{} 个链接跳到 /tools 的对应锚点。」（en / es 同步），单测与 e2e `toolsNote` 同步，§11 与 copy-cleanup 行同步 | 已修 |
| AMT-8 | 低（P3） | `docs/ui/modern.md`（`.md-amt-*` 行）、`docs/design/modern/s9-antenna-modeling-page-redesign.md` §11 | 文档与事实小出入：`modern.md` 写「三块面板用 `ModernPanel`」，实际 01–04 共 4 块；设计文档 §11 写「en / es 各 9,394 条」，实际 `i18n-pack` 为 9,389 条（9,245 + 144） | `modern.md` 改「四块面板」；9,389 已在落地轮修正；§11 同步 `stroke: none`、`MODELING_FREE_KIND` 与输入范围措辞对齐说明 | 已修 |

### 12.4.1 修复后验证

> 2026-12-27，数字来自当前工作区实测（修复轮终检）。AMT-1…AMT-8 全部关闭。

- **静态守卫**：`cargo fmt --all --check`；`cargo make check-ui`（23 条规则 + 2 份封闭清单、现代风类名反向索引）；`cargo make check-structure`（含文档内链与 `§N` 引用解析）；`cargo make i18n-pack`（en / es 各 9,389 条）；`cargo make i18n-check`（三语 9,389 条一致、无死条目、中文释义唯一、源码 key 字面量均存在）；`cargo make e2e-check`（495 条 journey）均通过。
- **clippy 与单测**：`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings`、`cargo clippy -p ham-web-core -- -D warnings` 零告警；`cargo test -p ham-web-core antenna_modeling` **6 / 6**（含 `MODELING_FREE_KIND` 断言 3 免费 + 1 非免费）；`cargo test -p ham-web-app antenna_modeling` **3 / 3**（`tools_note_text()` 逐字断言同步）。
- **行为验证（开发服 3000）**：`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/antenna_modeling_modern.spec.ts` **12 / 12 通过**（结构、交互与输入边界、三语 × 13 档版式与溢出、`Deferred` 分批与占位、5 组 axe、像素风旧页冒烟；en / es `guardItems` 与 `toolsNote` 新文案逐字断言通过）。dev 环境按 §12.2 / [`testing.md`](../../engineering/testing.md) 已知口径处理：trunk 重建后 `target/dev-dist` 缺 `/data/knowledge-i18n/{en,es}.json` 且 `data/i18n/{en,es}.json` 为旧包，把 `dist/data/knowledge-i18n/` 与 `public/data/i18n/` 拷入 `target/dev-dist/`（仅构建产物，未改受控文件）后复跑。
- **全量门禁与体积**：`cargo make ci` 终检通过（`CI_EXIT=0`，7 分 47 秒；全量 `check` + `trunk build --release` + `postbuild` + `size-check`），**68 项资源均在预算内**：主包 wasm raw **13,290,051 B** / br **3,315,732 B**（预算 3,340,000 B，余量 24,268 B ≈ 0.73%）；样式表 raw **1,836,439 B** / br **153,295 B**（预算 155,000 B，余量 1,705 B ≈ 1.10%）；JS 胶水 br **16,810 B**；`sw.js` br **5,246 B**；`decode-worker.js` br **2,896 B**。`perf-budget.json` baseline 与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步；预算定稿后未改 Rust / CSS，仅改文档并复跑 `size-check` / `check-structure` / `readme-check` 确认。
