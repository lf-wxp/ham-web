# PIXEL PRESS · 天线理论页面设计（`/antenna-theory`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/antenna-theory` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/antenna-theory.js`](press/pages/antenna-theory.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/antenna-theory` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/antenna-theory` |
| 注册表标题 | 天线理论 |
| 页头标题 | 天线理论 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_antenna_theory`（key `antennas`） |
| 数据来源 | ham_web_core::antenna_theory::THEORY_SECTIONS（NEAR_FAR / Q_BANDWIDTH / G_T / MUTUAL_COUPLING）· data/knowledge-i18n/{en,es}/antenna_theory.json · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾只有相关主题，没有自测块 |
| 空态策略 | 常量恒非空（all_sections_are_populated_and_well_formed 断言：4 节非空、每节有公式、tex 无 Unicode 符号）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/antenna-theory.js`](press/pages/antenna-theory.js) · [`../modern/s9/src/pages/pg_antenna_theory.js`](../modern/s9/src/pages/pg_antenna_theory.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；4 节标题、11 条名称 / 表达式 / 说明逐字照录 core，中文经知识库词典翻译（33 组键）。距离轴、谐振峰、噪声温度条、单元间距与读法键是呈现派生，原文整句仍在各条里。KaTeX 只在页面出现 [data-tex] 时按需注入，不可用回退 Unicode 表达式。页尾相关主题由路由外壳追加，不属于本页数据契约；/antenna-theory 不在 topic_quiz::TOPIC_TOPS，自测块不出现。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 个小节（近场 / 远场边界 · 天线 Q 与带宽 · 噪声温度与 G/T · 互耦） / 11 条公式（名称 / Unicode 表达式 / TeX 源 / 说明） / 4 台仪器（呈现派生） / 11 条 KaTeX 源（可用时按需渲染） / 相关主题 4 条（外壳） / 自测 0 题（本路由不在 TOPIC_TOPS） | ham_web_core::antenna_theory::THEORY_SECTIONS（NEAR_FAR / Q_BANDWIDTH / G_T / MUTUAL_COUPLING）· data/knowledge-i18n/{en,es}/antenna_theory.json · related::RELATED | 编译期静态数据 · 本地可得；页尾只有相关主题，没有自测块 |
| 空态策略 | 常量恒非空（all_sections_are_populated_and_well_formed 断言：4 节非空、每节有公式、tex 无 Unicode 符号）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / ANTENNA THEORY |
| 主张（h1） | 天线理论 |
| 副题 | 近远场边界 · Q 与带宽 · 噪声温度与 G/T · 互耦 |
| 导语 / 边界说明 | 只做静态速查：四个量各给一条公式与一句原文——在哪测（远场边界 r = 2D²/λ）、有多宽（BW ≈ f₀/Q）、多弱能收（G/T）、隔多远（d ≥ λ/2）。天线型式、匹配与馈线、天线建模、测量实验室分别属于 /antennas、/feedline、/antenna-modeling、/measurement-lab；页尾「相关主题」由路由外壳追加，本页没有自测块。 4 小节 · 11 公式 · 2 个实例 |
| 标签行 | STATIC · 编译期 / SIG · READ / KATEX · 按需 |
| 读法顺序 | 01 在哪测 → 02 有多宽 → 03 多弱能收 → 04 隔多远 |
| 页头右栏仪器 | 正文：「理论台 / THEORY BENCH4 QUANTITIES 01 在哪测 r = 2D²/λ 02 有多宽 BW ≈ f₀/Q 03 多弱能收 G/T 04 隔多远 d ≥ λ/2 在哪测r = 2D²/λ有多宽BW ≈ f₀/Q多弱能收G/T隔多远d ≥ λ/2」；注记：「示意：四种量的关系图，不是计算器或读数；公式与原文在 01–04。」 |

本页由 4 个结构块组成，主要面板：01 近场 / 远场边界 / NEAR–FAR、02 天线 Q 与带宽 / Q & BANDWIDTH、03 噪声温度与 G/T / NOISE & G/T、04 互耦 / MUTUAL COUPLING。

**01 近场 / 远场边界 / NEAR–FAR** · 3 条 · 含实例 · 原文照录
- 正文：「距离轴 / RANGE2 BOUNDARIES」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「近侧储能场占主导远侧方向图 / 增益」
- 注记：「示意：一条距离轴上的两条边界；轴的间距不代表真实比例，读数以原文为准。」
- 条目行（3 条）：远场边界（夫琅禾费距离） / 电抗近场边界 / 实例 · 2m 波段八木
- 注记：「本块 3 条与本页小节「近场 / 远场边界」逐字照录 core；右侧读法键只摘本块正文里的词与数字。」

**02 天线 Q 与带宽 / Q & BANDWIDTH** · 3 条 · 含实例 · 原文照录
- 正文：「谐振峰 / RESONANCESAME f₀ Q 越高谐振越尖锐带宽与 Q 成反比」
- 注记：「示意：同一个 f₀ 上的两条响应曲线，只表达「Q 越高越尖锐」；不是实测曲线或读数。」
- 条目行（3 条）：Q 的定义 / 带宽与 Q / 实例 · 磁环小环
- 注记：「本块 3 条与本页小节「天线 Q 与带宽」逐字照录 core；右侧读法键只摘本块正文里的词与数字。」

**03 噪声温度与 G/T / NOISE & G/T** · 3 条 · 公式 · 原文照录
- 正文：「噪声温度 / NOISET sys」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「天线冷空：几十 K指向地面 / 热源：接近室温」
- 注记：「示意：天线温度随指向在「几十 K」与「接近室温」之间移动，接收机噪声叠加在上面；不是读数。」
- 条目行（3 条）：噪声温度 / 系统噪声温度 / 品质因数 G/T
- 注记：「本块 3 条与本页小节「噪声温度与 G/T」逐字照录 core；右侧读法键只摘本块正文里的词与数字。」

**04 互耦 / MUTUAL COUPLING** · 2 条 · 公式 · 原文照录
- 正文：「单元间距 / SPACINGd ≥ λ/2」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「太近输入阻抗漂移 · 方向图畸变起步间距 ≥ λ/2」
- 注记：「示意：两根天线与它们的间距；d ≥ λ/2 是起步间距，阵列的单元间距正是有意利用互耦来成形。」
- 条目行（2 条）：互耦是什么 / 工程惯例
- 注记：「本块 2 条与本页小节「互耦」逐字照录 core；右侧读法键只摘本块正文里的词与数字。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_antenna_theory`（[pg_antenna_theory.js](../modern/s9/src/pages/pg_antenna_theory.js)）；对应重设计文档 [`s9-antenna-theory-page-redesign.md`](../modern/s9-antenna-theory-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「四张等权卡片 + 十一张同形公式卡」改成一座天线理论台（ANTENNA THEORY BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（all_sections_are_populated_and_well_formed 断言：4 节非空、每节有公式、tex 无 Unicode 符号）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/antenna-theory` 条目为 `custom: true`，页面文件 [`press/pages/antenna-theory.js`](press/pages/antenna-theory.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
