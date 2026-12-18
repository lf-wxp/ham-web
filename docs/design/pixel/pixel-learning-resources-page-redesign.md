# PIXEL PRESS · 学习资源页面设计（`/learning-resources`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/learning-resources` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/learning-resources.js`](press/pages/learning-resources.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/learning-resources` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/learning-resources` |
| 注册表标题 | 学习资源 |
| 页头标题 | 学习资源 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_learning_resources`（key `advanced`） |
| 数据来源 | ham_web_core::learning_resources::{VIDEO_RESOURCES（3 条 × 3 字段：平台 / 内容 / 建议）, DOC_RESOURCES（4 条 × 3 字段：文档 / 内容 / 用途）, LEARNING_RESOURCES_TIPS（3 条）} · data/knowledge-i18n/{en,es}/learning_resources.json · registry::MODULES |
| 可得状态 | 编译期静态数据 · 本地可得；本路由不追加页尾自测与相关主题 |
| 空态策略 | 常量恒非空（learning_resources_populated 断言：3 组都非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/learning-resources.js`](press/pages/learning-resources.js) · [`../modern/s9/src/pages/pg_learning_resources.js`](../modern/s9/src/pages/pg_learning_resources.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；3 个来源 × 3、4 份文档 × 3 与 3 条建议逐字照录 core，中文经知识库词典翻译（24 键）。取用顺序、编号、图标与「内容 / 建议 / 用途」标签是呈现派生，原文整句仍在各条里。外部内容没有 URL 字段，页内不加外链、不下载、不评分；本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加外壳块；core::search 未登记本页正文条目。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 个视频来源（平台 / 内容 / 建议） / 4 份技术文档（文档 / 内容 / 用途） / 3 条自学建议 / 取用顺序三段（呈现派生） / 连续编号 01–10（呈现派生） / 类型图标三种（呈现派生） / 页尾自测 0 题 / 相关主题 0 条（未登记） | ham_web_core::learning_resources::{VIDEO_RESOURCES（3 条 × 3 字段：平台 / 内容 / 建议）, DOC_RESOURCES（4 条 × 3 字段：文档 / 内容 / 用途）, LEARNING_RESOURCES_TIPS（3 条）} · data/knowledge-i18n/{en,es}/learning_resources.json · registry::MODULES | 编译期静态数据 · 本地可得；本路由不追加页尾自测与相关主题 |
| 空态策略 | 常量恒非空（learning_resources_populated 断言：3 组都非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / LEARNING RESOURCES |
| 主张（h1） | 学习资源 |
| 副题 | 视频课程、技术文档与自学建议 |
| 导语 / 边界说明 | 先看视频建立直觉，再读文档与法规夯实细节；本页只做索引，不托管外部内容。 7 个来源 · 3 条自学建议 |
| 标签行 | STATIC · 编译期 / SIG · READ |

本页由 3 个结构块组成，主要面板：资源台账 / RESOURCES、索引边界 / SCOPE。

**无标题面板**
- 注记：「取用顺序 / HOW TO USE」
- 条目行（3 条）：看视频 / 读文档 / 排计划
- 注记：「依据「自学建议」02 / 03」

**资源台账 / RESOURCES** · 10 条记录 · 3 段 · 逐字照录
- 小标题：视频资源VIDEO
- 注记：「平台 · 内容 · 建议」
- 正文：「3 个来源」
- 正文：「01」
- 小标题：B 站 / YouTube
- 正文：「VIDEO 内容呼号抄收、天线架设、通联实录 建议 搜索「业余无线电 入门」等关键词」
- 正文：「02」
- 小标题：ARRL 官方
- 正文：「VIDEO 内容操作、执照、技术 建议 英文权威入门资料」
- 正文：「03」
- 小标题：火腿个人频道
- 正文：「VIDEO 内容设备评测、实战经验 建议 结合评论区交叉验证」
- 小标题：技术文档DOCUMENTS
- 注记：「文档 · 内容 · 用途」
- 正文：「4 份文档」
- 正文：「04」
- 小标题：操作证考试大纲
- 正文：「DOC 内容各级别知识点 用途 对照复习、查漏补缺」
- 正文：「05」
- 小标题：《业余无线电台管理办法》
- 正文：「DOC 内容设台、呼号、功率 用途 法规依据」
- 正文：「06」
- 小标题：ITU《无线电规则》
- 正文：「DOC 内容频段划分 用途 国际法规参考」
- 正文：「07」
- 小标题：设备手册 PDF
- 正文：「DOC 内容各厂商说明书 用途 操作与维护」
- 小标题：自学建议STUDY NOTES
- 注记：「原文照录 · 不改写」
- 正文：「3 条建议」
- 正文：「08 本站题库 + 解析是最直接的备考资源，配合术语表与考点手册使用。」
- 正文：「09 视频与文档互补：先看视频建立直觉，再看文档与法规夯实细节。」
- 正文：「10 用「备考计划」安排每日任务，用「学习周报」复盘进度。」
- 注记：「静态索引 · 3 个视频来源 + 4 份技术文档 + 3 条自学建议；不托管内容、不加外链、不评分。」

**索引边界 / SCOPE** · 静态索引 · 只读
- 小标题：这份索引管什么，不管什么
- 卡片（3 张）：不代管 / 不评分 / 不重复
- 注记：「外部内容在 core 里没有 URL 字段，旧页也没有外链与下载；本页不补链接、不补评分、不补进度。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_learning_resources`（[pg_learning_resources.js](../modern/s9/src/pages/pg_learning_resources.js)）；对应重设计文档 [`s9-learning-resources-page-redesign.md`](../modern/s9-learning-resources-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「三张静态表格 + 三条圆点」改成一座资源索引台（RESOURCE INDEX）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（learning_resources_populated 断言：3 组都非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/learning-resources` 条目为 `custom: true`，页面文件 [`press/pages/learning-resources.js`](press/pages/learning-resources.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
