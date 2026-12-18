# PIXEL PRESS · 学习路径与认证路线图页面设计（`/learning-path`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/learning-path` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/learning-path.js`](press/pages/learning-path.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/learning-path` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/learning-path` |
| 注册表标题 | 学习路径 |
| 页头标题 | 学习路径与认证路线图 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_learning_path`（key `advanced`） |
| 数据来源 | ham_web_core::learning_path::{LEARNING_PATH（5 条 × 2 字段：标题 / 说明）, LEARNING_LEVELS（3 条 × 3 字段：级别 / 重点 / 对应页面）, TOPIC_GRAPH（15 节点：route / name / codes / prerequisites）, LEARNING_TIPS（3 条）, suggested_reviews} · data/knowledge-i18n/{en,es}/learning_path.json · 本地错题本（study::load_book）· registry::MODULES |
| 可得状态 | 编译期静态数据 + 本地错题本 · 本地可得；错题回推可为空 |
| 空态策略 | 阶段 / 级别 / 专题 / 建议都是编译期常量，core 单测钉住图无环、前置可达与回推顺序；本页无加载 / 错误态；错题本为空或错题码未命中专题时，回推块显示空态与「练全部题目」 |
| 页面实现 | [`press/pages/learning-path.js`](press/pages/learning-path.js) · [`../modern/s9/src/pages/pg_learning_path.js`](../modern/s9/src/pages/pg_learning_path.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；5 个阶段、3 个级别、15 个专题与 3 条建议逐字照录 core，中文经知识库词典翻译。站点编号、门徽、层号、前置名、页面名分片与两态并置是呈现派生，原文整句仍在各条里。错题回推只读本地错题本并按 suggested_reviews 的传递闭包排序；空态也覆盖「有错题但未命中专题码」。本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加外壳块；core::search 只登记 registry 页面入口，没有正文条目。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 个学习阶段（标题 / 说明） / 3 个级别（级别 / 重点 / 对应页面） / 15 个专题（route / name / prerequisites） / 16 条前置关系（呈现计数） / L0–L3 依赖分层（呈现派生） / 3 条备考建议 / 错题回推两态（本地 · 可为空） / 自测 0 题 / 相关主题 0 条（未登记） | ham_web_core::learning_path::{LEARNING_PATH（5 条 × 2 字段：标题 / 说明）, LEARNING_LEVELS（3 条 × 3 字段：级别 / 重点 / 对应页面）, TOPIC_GRAPH（15 节点：route / name / codes / prerequisites）, LEARNING_TIPS（3 条）, suggested_reviews} · data/knowledge-i18n/{en,es}/learning_path.json · 本地错题本（study::load_book）· registry::MODULES | 编译期静态数据 + 本地错题本 · 本地可得；错题回推可为空 |
| 空态策略 | 阶段 / 级别 / 专题 / 建议都是编译期常量，core 单测钉住图无环、前置可达与回推顺序；本页无加载 / 错误态；错题本为空或错题码未命中专题时，回推块显示空态与「练全部题目」 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / CERTIFICATION ROUTE |
| 主张（h1） | 学习路径与认证路线图 |
| 副题 | 从新手到 A/B/C 操作证的循序渐进指引 |
| 导语 / 边界说明 | 先沿 01–04 看四步怎么走，再对照 A/B/C 三张级别卡，最后按 15 个专题的依赖层决定先学什么；错题本有记录时，页尾按前置关系给出补课顺序。 SCOPE本页只排学习顺序：不刷题、不判分、不报名、不验证学时；练习属于 /practice，分类浏览属于 /browse，备考计划属于 /study-calendar，错题本属于 /mistakes。 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 页头右栏仪器 | 图示 / 图形：「认证航线示意：第 1 步新手入门，第 2 步 A 类，第 3 步 B 类，第 4 步 C 类；实战贯穿 01–04」；读数（4 项）：阶段 05阶段 / 级别 03级别 / 专题 15专题 / 前置关系 16前置关系；正文：「L0–L34 层2 入口13 依赖」；注记：「读数取 core 集合长度与前置边数；错题回推在运行时读本地错题本，板上不预置个人读数。」 |

本页由 5 个结构块组成，主要面板：01 学习航线 / LEARNING ROUTE、02 各级别重点 / LEVEL BRIEF、03 专题依赖图 / TOPIC GRAPH、04 错题回推 / REVIEW BEFORE、05 备考建议 / STUDY NOTES。

**01 学习航线 / LEARNING ROUTE** · 4 个阶段 + 1 条贯穿线 · 原文照录
- 卡片（4 张）：01 / 02 / 03 / 04
- 注记：「CROSS-STAGE / ALWAYS ON」
- 小标题：贯穿始终 · 实战
- 正文：「边学边练：抄收呼号、摩尔斯电码、数字模式，用通联日志记录每一次 QSO。 覆盖 01–04」
- 注记：「01–04 的标题与说明、05 的「贯穿始终 · 实战」与说明逐字取 core；站点编号、门徽与贯穿线只重排原文，不新增学习顺序。」

**02 各级别重点 / LEVEL BRIEF** · 3 个级别 · 每级 3 个页面名 · 原文照录
- 正文：「级别」
- 小标题：A 类
- 正文：「航线 · 第 2 步 重点 法规、安全、基础操作 对应页面 执照申办新手入门操作实务 级别」
- 小标题：B 类
- 正文：「航线 · 第 3 步 重点 传播、天线、短波 对应页面 传播与电离层波段表天线型式 级别」
- 小标题：C 类
- 正文：「航线 · 第 4 步 重点 电路、数字模式、进阶 对应页面 电子电路基础数字模式功率放大器」
- 注记：「三个级别的「级别 / 重点 / 对应页面」逐字取 core；A/B/C 印章、航线位置与页面名分片是呈现派生，「对应页面」只列名称，不是链接。」

**03 专题依赖图 / TOPIC GRAPH** · 15 节点 · 16 条前置 · 4 层
- 注记：「01–15拓扑序编号 L0–L3前置链最长长度 ←卡片内列出全部前置 ↗专题名可打开对应页面」
- 正文：「L0 无前置 · 入口 2 个」
- 条目行（2 条）：法规与管理 / 新手入门
- 正文：「L1 依赖深度 1 5 个」
- 条目行（5 条）：操作证类别与权限 / 频率与波段 / 通联程序与规范 / 频谱管理 等 5 项
- 正文：「L2 依赖深度 2 5 个」
- 卡片（5 张）：频率使用与划分 / 天线与馈线 / 电波传播 / 信号报告 RST 等 5 项
- 正文：「L3 依赖深度 3 3 个」
- 条目行（3 条）：馈线与驻波 / 天线理论 / 业余卫星
- 注记：「15 个专题名与前置关系逐字取 core；层号、编号与前置名标签是呈现派生。旧页把 15 个胶囊串成一条带箭头的线性链，会让人误读为「新手入门 → 操作证」；本页按真实前置分层，前置永远在更靠前的层。」

**04 错题回推 / REVIEW BEFORE** · 本地错题本 · 空态 / 有记录两态
- 条目行（4 条）：错题本 / 知识点码 / 专题节点 / 前置闭包
- 读数（2 项）：还没有错题记录 —— 先去练习，答错后这里会自动给出补课顺序。 — / 1
- 注记：「真实页面按 reviews.is_empty() 二选一：空态也覆盖「有错题但未命中专题码」；示例取自 core 单测 3.4.3 的传递闭包，本板并置两态供评审，不读本地错题本。」

**05 备考建议 / STUDY NOTES** · 3 条 · 原文照录
- 条目行（3 条）：分类浏览 / 备考计划 / 错题本
- 注记：「3 条逐字取 core；编号与标签只摘原文引号里的页面名，不新增学习任务或打卡要求。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_learning_path`（[pg_learning_path.js](../modern/s9/src/pages/pg_learning_path.js)）；对应重设计文档 [`s9-learning-path-page-redesign.md`](../modern/s9-learning-path-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「一张步骤列表 + 一张级别表 + 一条 15 个胶囊的假线性链 + 一个空态框 + 三条圆点」改成一座 认证航线台（CERTIFICATION ROUTE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：阶段 / 级别 / 专题 / 建议都是编译期常量，core 单测钉住图无环、前置可达与回推顺序；本页无加载 / 错误态；错题本为空或错题码未命中专题时，回推块显示空态与「练全部题目」

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/learning-path` 条目为 `custom: true`，页面文件 [`press/pages/learning-path.js`](press/pages/learning-path.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
