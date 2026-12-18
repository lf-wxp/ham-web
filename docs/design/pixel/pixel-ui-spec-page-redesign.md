# PIXEL PRESS · Modern UI 设计规范 SPEC SHEET 页面设计（`/ui-spec`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/ui-spec` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/ui-spec.js`](press/pages/ui-spec.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/ui-spec` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/ui-spec` |
| 注册表标题 | UI 设计规范 |
| 页头标题 | Modern UI 设计规范 SPEC SHEET |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `uispec` |
| 数据来源 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/ui-spec.js`](press/pages/ui-spec.js) · 由设计规范章节装配（[`../modern/s9/src/pages/uispec.js`](../modern/s9/src/pages/uispec.js) 为现代风分支） |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 知识与速查 / READ |
| 主张（h1） | Modern UI 设计规范 SPEC SHEET |
| 副题 | 现代风的取值、部件与状态：一页校准，不另立一套视觉。 |
| 导语 / 边界说明 | 本页只读现代风分支（--md-* / md-*）。像素风在 /ui-spec 的另一分支；两套 token 不混用。本板是静态设计稿：筛选 / 搜索 / 选中 / 复制 / 状态切换只画形态，产品页保留原交互。 |
| 标签行 | READ ONLY / SIG · READ / REV 2026-12 |

本页由 2 个结构块组成。

**自由区块（无面板外壳）**
- 条目行（7 条）：08 / 96 / 60 / 45 等 7 项

**自由区块（无面板外壳）**
- 条目行（9 条）：CHAPTERS / 总则 / 组件 / 图标 等 9 项
- 正文：「00」
- 注记：「PRINCIPLES」
- 小标题：总则
- 正文：「8 原则 · 10 行 先定取值，再谈部件：八条原则与十行规格速查。」
- 注记：「READ FIRST」
- 正文：「先看取值，再看部件。总则的八张原则卡与十行速查是同一份事实：点卡片，速查表里对应的那一行会亮起。」
- 条目行（3 条）：选维度 / 点原则 / 读速查
- 注记：「PRINCIPLES / 设计原则」
- 正文：「8 张 · 选中态示意」
- 标签：FILTER / 全部维度 / 几何 / 配色 / 动效 / 排版 等 7 项
- 卡片（8 张）：P-01 圆角阶梯 / P-02 版心唯一 / P-03 控件同高 / P-04 阴影三档 等 8 项
- 注记：「SPEC / 规格速查」
- 正文：「10 行 · 当前高亮：圆角阶梯」
- 条目行（10 条）：版心宽度 / 视口断点 / 圆角阶梯 / 控件高度 等 10 项
- 注记：「取值来自 tokens.css；运行时的计算值在「色彩 / 动效」两章现场读取。」
- 正文：「01」
- 注记：「COMPONENTS」
- 小标题：组件
- 正文：「6 族 · 96 导出 同一套控件，十种看法：索引、样张与分组台。」
- 注记：「INDEX / 组件索引」
- 正文：「6 族 · 96 个导出 动作与链接 14 ButtonButtonLinkButtonKindChipChipGroupChipTagChipToggleDirectoryDirectoryGroupDirectoryItemDirectorySubItemVariantSi…」
- 注记：「KIT / 一页看全」
- 正文：「8 格 · 每族一个实样」
- 条目行（8 条）：ACTIONS ActionToggle / SELECTION CheckboxRadio / FORMS / DATA S9 PASSREG42 等 8 项
- 注记：「GROUPS / 样张分组」
- 正文：「10 组 · 15 个样张集」
- 条目行（10 条）：基础组件 / 输入补全 / 表格布局 / 侧边导航 等 10 项
- 注记：「组索引可见全部 10 组；当前为 00 基础组件。产品页点组名切换下方样张，其余九组沿用原页控件与状态。」
- 注记：「BENCH / 基础组件」
- 正文：「3 个样张集 · Button / Form / Selection」
- 条目行（4 条）：Button / 文字 / SMMDLG LOADING DISABLED / CHIPONCOUNT
- 正文：「Form输入 · 搜索 · 多行」
- 条目行（3 条）：呼号 / 搜索 / 备注
- 条目行（4 条）：Selection / 未选已选半选 / 选项 A选项 B 禁用错误 / ON OFF
- 正文：「02」
- 注记：「ICONS」
- 小标题：图标
- 正文：「60 图标 · 10 徽记 按形状命名的 24×24 网格，三档倍率与选中详情。」
- 注记：「QUERY / 查询条」
- 正文：「搜索 · 三档倍率 · 首批 24 / 60」
- 范围 / 筛选：1x（当前） / 2x / 3x
- 正文：「60 个图标 · 10 个徽记」
- 注记：「ICON GRID / 图标格」
- 正文：「24 / 60 · 滚动分批补齐」
- 条目行（24 条）：Antenna / ArrowRight / Chart / Clock 等 24 项
- 注记：「DETAIL / 选中详情」
- 正文：「Grid Grid 24×24 视框 · 1.8px 描边 · 当前倍率 1x <ModernIcon kind=MIcon::Grid />」
- 操作：复制代码
- 注记：「设计板字形仅示意排布，真实 60 个 MIcon 见产品页。产品页点击任意图标更新详情；复制按钮把代码片段写入剪贴板。」
- 注记：「EMBLEMS / 徽记」
- 正文：「10 个 · 与图标同一网格」
- 条目行（10 条）：hero / boss / mon_static / mon_swr 等 10 项
- 正文：「03」
- 注记：「COLOR」
- 小标题：色彩
- 正文：「6 组 · 45 tokens 五个角色，明暗两档；每个 token 都能被选中与复制。」
- 注记：「THEME / 明暗两档」
- 正文：「同一组 token 名 · 只换值 DARKbg / surface / 2 / fg / muted / accent LIGHTbg / surface / 2 / fg / muted / accent」
- 注记：「TOKEN / 选中读数」
- 正文：「--md-bg · 深色」
- 读数（2 项）：SELECTED TOKEN — / #04050a · 页面底
- 操作：复制 token
- 注记：「表面 / SURFACE」
- 正文：「8 个」
- 条目行（8 条）：--md-bg / --md-surface / --md-surface-2 / --md-surface-3 等 8 项
- 注记：「文字 / TEXT」
- 正文：「4 个」
- 条目行（4 条）：--md-fg / --md-fg-muted / --md-ink / --md-contrast-fg
- 注记：「品牌 / BRAND」
- 正文：「8 个」
- 条目行（8 条）：--md-primary / --md-primary-soft / --md-accent / --md-accent-soft 等 8 项
- 注记：「状态 / STATUS」
- 正文：「10 个」
- 条目行（10 条）：--md-danger / --md-danger-ink / --md-danger-fill / --md-danger-fill-hover 等 10 项
- 注记：「色相 / HUE」
- 正文：「12 个」
- 条目行（12 条）：--md-blue / --md-blue-soft / --md-blue-ink / --md-blue-fg 等 12 项
- 注记：「光晕 / GLOW」
- 正文：「3 个」
- 条目行（3 条）：--md-accent-line / --md-accent-wash / --md-glow-1
- 注记：「共 45 个 token；上表是深色主题取值，浅色在 html[data-ui-style="modern"] 块里同名覆盖。」
- 正文：「04」
- 注记：「TYPE」
- 小标题：排版
- 正文：「6 阶 · 4 字族 三个声部，一条流体阶梯；示例文本即改即看。」
- 注记：「SAMPLE / 示例文本」
- 正文：「示例文本 · 三档字族 示例文本」
- 范围 / 筛选：body（当前） / display / mono
- 正文：「从第一道题，到你的操作证」
- 注记：「SCALE / 字号阶梯」
- 正文：「6 阶 · 流体正文」
- 条目行（6 条）：display-1 / display-2 / display-3 / display-4 等 6 项
- 注记：「FAMILIES / 字族」
- 正文：「4 档 --md-fontbody 从第一道题，到你的操作证。 --md-font-displaydisplay 现代规范 / MODERN SPEC --md-font-monomono 14.200 MHz · Q 024/040 md-monomono class S9 …」
- 注记：「CLASSES / 排版类」
- 正文：「5 个 · 已登记 md-*」
- 条目行（5 条）：md-h2 / md-lede / md-mono / md-muted 等 5 项
- 正文：「05」
- 注记：「MOTION」
- 小标题：动效
- 正文：「4 token · 5 段 时长与缓动只走 token；五段动作可重播。」
- 注记：「TOKENS / 时长与缓动」
- 正文：「4 项 · 计算值现场读取」
- 条目行（4 条）：--md-dur-fast 120ms 0.12s / --md-dur 180ms 0.18s / --md-dur-slow 320ms 0.32s / --md-ease var(--md-ease-out) cubic-bezier(0.2, 0.7, 0.3, 1)
- 注记：「MOTION」
- 注记：「REDUCE」
- 注记：「减少动态效果：所有演示停在第一帧，状态差异仍由文字承担。」
- 注记：「DEMOS / 动作分镜」
- 正文：「5 段 · 可重播 ping 按压扩散」
- 操作：REPLAY
- 注记：「按下去的那一下，一圈蓝环从 12px 扩散到 120px。」
- 正文：「wave 波形流动」
- 操作：REPLAY
- 注记：「虚线沿正弦路径流动，表示信号仍在继续。」
- 正文：「ring-wave 同心电波」
- 操作：REPLAY
- 注记：「三圈依次向外，像一次呼叫后的余波。」
- 正文：「spotlight 指针高光」
- 操作：REPLAY
- 注记：「光斑跟随指针，给平面一点仪器感。」
- 正文：「skeleton 骨架扫光」
- 操作：REPLAY
- 注记：「内容未到时，占位条自己扫过一遍。」
- 正文：「06」
- 注记：「STATES」
- 小标题：状态
- 正文：「8 档 · 8 行 ARIA 视觉、文字、ARIA 三通道；错误态只认 aria-invalid。」
- 注记：「LAB / 状态试验台」
- 正文：「8 档 · 三态样张」
- 范围 / 筛选：normal（当前） / hover / focus / active / disabled / loading 等 8 项
- 注记：「产品页选中一档，整组控件切到该状态；设计板并列 NORMAL / FOCUS / ERROR 三态。」
- 注记：「MATRIX / 三态样张」
- 正文：「normal · focus · error NORMAL」
- 操作：提交 / 取消
- 正文：「复选 FOCUS」
- 操作：提交 / 取消
- 正文：「复选 ERROR」
- 操作：提交 / 取消
- 正文：「呼号 请输入有效呼号 复选」
- 注记：「ARIA / 属性对照」
- 正文：「8 行 · 错误态只认 aria-invalid」
- 表格（2 列 × 8 行）：表头 状态 / 选择器 / 属性；样例行 hover / :hover:not(:disabled) / focus / :focus-visible

## 3. 与 S9 参考页的关系

- 参考：像素风整体规范 [pixel-press.md](pixel-press.md)、[design-spec.md](design-spec.md) 与设计总版 [press/pages/spec.js](press/pages/spec.js)；现代风分支在同一产品路由里另走现代风规范页。
- 保留：Pixel Press 的四层材质、四支墨、三种字体角色、30px 图标座、双层框 / 角标 / 网格纸 / 半调屏与 8px 栅格。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/ui-spec` 条目为 `custom: true`，页面文件 [`press/pages/ui-spec.js`](press/pages/ui-spec.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
