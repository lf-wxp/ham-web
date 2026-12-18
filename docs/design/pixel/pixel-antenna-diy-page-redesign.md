# PIXEL PRESS · 天线 DIY 页面设计（`/antenna-diy`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/antenna-diy` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/antenna-diy.js`](press/pages/antenna-diy.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/antenna-diy` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/antenna-diy` |
| 注册表标题 | 天线 DIY |
| 页头标题 | 天线 DIY |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_antenna_diy`（key `antennas`） |
| 数据来源 | ham_web_core::antenna_diy::DIY_ANTENNAS · crates/nec/src/nec_templates.rs（模板名）· data/knowledge-i18n/{en,es}/antenna_diy.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（antenna_diy_data_populated 断言：四个字段非空、模板 id 指向真实 nec_templates）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/antenna-diy.js`](press/pages/antenna-diy.js) · [`../modern/s9/src/pages/pg_antenna_diy.js`](../modern/s9/src/pages/pg_antenna_diy.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；四条字段逐字照录 core，中文经知识库词典翻译。工单号、λ 标签、2:1 同源、长度关系图与模型台账是呈现派生，原文整句仍在工单里。点「在求解器中打开」会写一次模板 id 交给 /nec，页面本身不读存档。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条经典自制天线（名称 / 材料 / 尺寸估算 / 说明） / 4 个 .nec 模板 id（4/4 挂模型） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::antenna_diy::DIY_ANTENNAS · crates/nec/src/nec_templates.rs（模板名）· data/knowledge-i18n/{en,es}/antenna_diy.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（antenna_diy_data_populated 断言：四个字段非空、模板 id 指向真实 nec_templates）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNA / BUILD SHEET |
| 主张（h1） | 天线 DIY |
| 副题 | 偶极 · GP · J 型 · 八木 尺寸估算 |
| 导语 / 边界说明 | 把四种经典自制天线拆成四张施工单：材料、尺寸估算、说明与可载入的 NEC 模型。尺寸公式逐字照录；工单号、λ 标签与 2:1 同源只服务扫读，不改写原文。页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加。 SCOPE只读速查 · 不含自动计算 / 采购清单 / 施工步骤，也不联网取器件参数。 4 种 · 4 模板 · 16 段原文 |
| 标签行 | STATIC · 编译期 / SIG · READ / 143/f ↔ 71.5/f |
| 读法顺序 | 01 读工单 → 02 对公式 → 03 进求解器 |
| 页头右栏仪器 | 图示 / 图形：「长度关系：半波偶极总长 143/f 是四分之一波长 GP 振子 71.5/f 的两倍；J 型总长约 3λ/4、短臂 1λ/4；2m 八木反射器 0.52λ、振子 0.47λ、引向器 0.44λ。条长只示意原文关系，不是比例尺。」 |

本页由 4 个结构块组成，主要面板：01 工单册 / BUILD REGISTER、02 尺寸同源 / ONE ORIGIN、03 模型交接 / INTO THE SOLVER。

**自由区块（无面板外壳）**
- 读数（4 项）：经典自制天线 种 / 可载入模型 个 / 同源公式 个 / 相关主题 条

**01 工单册 / BUILD REGISTER** · 4 种 · 5 字段 · 4/4 挂模型
- 正文：「每张工单把「天线 / 材料 / 尺寸估算 / 说明 / 求解器模型」放回同一张纸：名称与尺寸用 mono，材料与说明用正文；工单号 B1–B4、λ 标签与色标是呈现派生。原文逐字照录，未补频率、未补米数。」
- 正文：「B1」
- 小标题：半波偶极
- 正文：「½λ 最易制作」
- 对照 / 词条（3 条）：材料 / 尺寸估算 / 说明
- 注记：「求解器模型 · dipole-14mhz 半波偶极（14 MHz，架高 10 m） 在求解器中打开 →」
- 正文：「B2」
- 小标题：四分之一波长 GP
- 正文：「¼λ 与 143/f 同源」
- 对照 / 词条（3 条）：材料 / 尺寸估算 / 说明
- 注记：「求解器模型 · vertical-gp-2m λ/4 垂直地网天线（2 m） 在求解器中打开 →」
- 正文：「B3」
- 小标题：J 型天线
- 正文：「¾λ 无需地网」
- 对照 / 词条（3 条）：材料 / 尺寸估算 / 说明
- 注记：「求解器模型 · j-pole-2m J 型天线（2 m） 在求解器中打开 →」
- 正文：「B4」
- 小标题：2m 八木
- 正文：「0.44–0.52λ 定向高增益」
- 对照 / 词条（3 条）：材料 / 尺寸估算 / 说明
- 注记：「求解器模型 · yagi3-2m 三单元八木（2 m） 在求解器中打开 →」
- 注记：「4 条来自 ham_web_core::antenna_diy::DIY_ANTENNAS；antenna_diy_data_populated 断言四个字段非空、模板 id 指向真实 nec_templates。λ 标签只摘名称或尺寸原文里的分数；「最易制作 / 无需地网 /…」

**02 尺寸同源 / ONE ORIGIN** · 2 个公式 · 4 种尺寸 · 原文照录
- 正文：「四条尺寸估算有两种写法：偶极与 GP 给频率除数，J 型与八木给 λ 分数。前者不是两个公式——143 与 71.5 是 2:1；后者不代入频率，本页也不补算。」
- 正文：「同源公式 / SAME SOURCE143 ÷ 2 = 71.5」
- 条目行（2 条）：143/f / 71.5/f
- 正文：「原文在 GP 行写明「与 143/f 同源」；两行长度是 2:1，不是两套独立公式。频率越高，两种尺寸都按同一比例变短。」
- 卡片（2 张）：3λ/4 · 1λ/4 / 0.44–0.52λ
- 注记：「2:1 由 143 ÷ 71.5 得出；「同源」是 GP 原文的措辞。J 型与八木的分数逐字来自原文；本页不给出 2m / 70cm 的具体米数，也不把 143/f 换算成 λ 系数。」

**03 模型交接 / INTO THE SOLVER** · 4 个模板 · 一次性交接 · 不写 URL
- 正文：「四张工单的「在求解器中打开」都把 .nec 模板交给 /nec：这是方案库的现行交接，不是本页计算。模板名来自求解器侧（悬停提示），模板 id 只在交接时使用。」
- 条目行（4 条）：点「在求解器中打开」 / 写入模板 id / 跳到 /nec / 挂载时取走并清除
- 条目行（4 条）：半波偶极 / 四分之一波长 GP / J 型天线 / 2m 八木
- 注记：「交接走存入 / 取走：点链接时先写入模板 id，跳到 /nec 后由挂载逻辑取走并清除，因此刷新或再次进入不会重复加载。模板 id 不进站内搜索文本（quints 只索引前四列）；四个 id 都已在 nec_templates 中存在。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_antenna_diy`（[pg_antenna_diy.js](../modern/s9/src/pages/pg_antenna_diy.js)）；对应重设计文档 [`s9-antenna-diy-page-redesign.md`](../modern/s9-antenna-diy-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张 5 列表格」改成一张施工单（BUILD SHEET）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（antenna_diy_data_populated 断言：四个字段非空、模板 id 指向真实 nec_templates）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/antenna-diy` 条目为 `custom: true`，页面文件 [`press/pages/antenna-diy.js`](press/pages/antenna-diy.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
