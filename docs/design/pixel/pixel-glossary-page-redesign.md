# PIXEL PRESS · 术语表页面设计（`/glossary`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/glossary` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/glossary.js`](press/pages/glossary.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/glossary` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/glossary` |
| 注册表标题 | 术语表 |
| 页头标题 | 术语表 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_glossary`（key `reference`） |
| 数据来源 | data/glossary/*.json（10 个分类文件；页面排除 slang.json 的「用语」）· crates/core/src/glossary.rs · public/questions/{A,B,C}.json 题库题数 |
| 可得状态 | 静态词条 · 本地可得；题库题数首帧后分批统计 |
| 空态策略 | 词条常量恒非空（当前 359 条 / 9 类）；空态只属于搜索 / 分类无匹配 |
| 页面实现 | [`press/pages/glossary.js`](press/pages/glossary.js) · [`../modern/s9/src/pages/pg_glossary.js`](../modern/s9/src/pages/pg_glossary.js) 的像素风重排 |

> 口径：只读 ?q= 定位；不写 URL / 不落盘 / 不发请求。题库题数按题目检索文本逐题子串统计，未算完显示「统计中…」，全零显示「题库中暂无题目」。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 359 条术语 / 9 个分类计数 / 170 条英文缩写 / 题库出现题数 A / B / C | data/glossary/*.json（10 个分类文件；页面排除 slang.json 的「用语」）· crates/core/src/glossary.rs · public/questions/{A,B,C}.json 题库题数 | 静态词条 · 本地可得；题库题数首帧后分批统计 |
| 空态策略 | 词条常量恒非空（当前 359 条 / 9 类）；空态只属于搜索 / 分类无匹配 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / GLOSSARY |
| 主张（h1） | 术语表 |
| 副题 | 业余无线电常用术语 · 英文缩写 · 通俗解释 |
| 导语 / 边界说明 | 按分类浏览，或用关键词检索；每条词条标注它在 A / B / C 题库中出现的题数。 359 条术语 · 170 条英文缩写 · 9 个分类 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |

本页由 2 个结构块组成，主要面板：分类 / CATEGORIES、词条 / ENTRIES。

**无标题面板**
- 范围 / 筛选：只看英文缩写170
- 注记：「输入即筛 · 本地静态数据」
- 范围 / 筛选：只看缩写170 / 全部术语359（当前） / 无线电法规与管理20 / 频率与波段21 / 通联程序与规范18 / 调制方式与数字通信51 等 11 项

**并排面板（第 2 组）**

**分类 / CATEGORIES** · 筛选
- 条目行（10 条）：全部术语 / 无线电法规与管理 / 频率与波段 / 通联程序与规范 等 10 项
- 条目行（4 条）：359 / 170 / 9 / 分类只筛选当前词条，不改变搜索词。

**词条 / ENTRIES** · 359 条 · 9 类 · 相关度优先
- 正文：「匹配 359 条 / 359 全部术语 相关度优先 · 同分按分类」
- 条目行（60 条）：业余业务 无线电法规与管理 / 卫星业余业务 无线电法规与管理 / 业余无线电台 无线电法规与管理 / 电台执照 无线电法规与管理 等 60 项
- 操作：加载更多（已显示 60 / 359）
- 注记：「静态词条 · 每批 60 条 · 题库题数在首帧后分批统计；不写 URL / 存储。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_glossary`（[pg_glossary.js](../modern/s9/src/pages/pg_glossary.js)）；对应重设计文档 [`s9-glossary-page-redesign.md`](../modern/s9-glossary-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「搜索框 + 两行分类胶囊 + 118px 大数字 + 60 张两列卡片」改成一座词条检索台（LEXICON CONSOLE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：词条常量恒非空（当前 359 条 / 9 类）；空态只属于搜索 / 分类无匹配

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/glossary` 条目为 `custom: true`，页面文件 [`press/pages/glossary.js`](press/pages/glossary.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
