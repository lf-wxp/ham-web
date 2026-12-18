# PIXEL PRESS · DXCC 稀有度榜单页面设计（`/most-wanted`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/most-wanted` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/most-wanted.js`](press/pages/most-wanted.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/most-wanted` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/most-wanted` |
| 注册表标题 | DXCC 世纪俱乐部 |
| 页头标题 | DXCC 稀有度榜单 |
| 分组 / 签名 | 传播与设备 / `browse` |
| 现代风页面板 | `pg_most_wanted`（key `operating`） |
| 数据来源 | GET /api/most-wanted（Club Log api=1 · JsonCache 6h · TOP_N 30）· ham_web_core::most_wanted::{WANTED_CONCEPTS, WANTED_TIPS, WANTED_ENTITIES, WANTED_DXCC, wanted_prefix} · localStorage dxcc_wanted_done · logbook · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 实时榜需后端 · 可降级；清单、概念与策略本地可得 |
| 空态策略 | 实时榜加载中显示 LoadingBlock，失败 / 空显示固定文案并保留下方清单；清单 20 条、概念 4 条、策略 4 条恒非空；搜索无命中显示空态；题库无候选时自测整块不出现 |
| 接口 | /api/most-wanted |
| 页面实现 | [`press/pages/most-wanted.js`](press/pages/most-wanted.js) · [`../modern/s9/src/pages/pg_most_wanted.js`](../modern/s9/src/pages/pg_most_wanted.js) 的像素风重排 |

> 口径：不写 URL / 不发第二个请求；实时榜只在进入页面时请求一次，服务端缓存 6 小时，ADIF 编号不映射实体名。清单 20 条、4 条概念与 4 条策略逐字照录 core，中文经知识库词典翻译（34 组键）；三档分组只把 core 第三列显性化，组内保持原序；名次条只按名次递减，不表示通联量。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 实时榜 rank / adif（最多 30 条） / 20 条内置实体（前缀 / 实体名 / 稀有度） / 手动勾选 ∪ 日志识别的已通联进度（0–20） / 前缀 / 实体名搜索 / 4 条稀有度概念 / 4 条追台策略 / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | GET /api/most-wanted（Club Log api=1 · JsonCache 6h · TOP_N 30）· ham_web_core::most_wanted::{WANTED_CONCEPTS, WANTED_TIPS, WANTED_ENTITIES, WANTED_DXCC, wanted_prefix} · localStorage dxcc_wanted_done · logbook · topic_quiz::TOPIC_TOPS · related::RELATED | 实时榜需后端 · 可降级；清单、概念与策略本地可得 |
| 空态策略 | 实时榜加载中显示 LoadingBlock，失败 / 空显示固定文案并保留下方清单；清单 20 条、概念 4 条、策略 4 条恒非空；搜索无命中显示空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | DXCC / MOST WANTED |
| 主张（h1） | DXCC 稀有度榜单 |
| 副题 | DXCC 世纪俱乐部最稀有榜 · 稀有实体追台 |
| 导语 / 边界说明 | 两份名单分开读：01 是 Club Log 的全球实时最稀有榜，只给名次与 ADIF 编号；02 是 20 个内置稀有实体的猎取清单，勾选进度存在本地，并自动识别通联日志里的呼号前缀。两份数据不能按名次对齐；03 保留 4 条概念与 4 条策略，页尾由路由外壳追加。 SCOPE实时榜的 ADIF 编号在本页不映射实体名；内置清单也不含全部 DXCC 实体，只收录 20 个常被追的稀有前缀。个人奖状进度在 /log 与 /progres… |
| 标签行 | LIVE · 远端只读 / WATCHLIST · 本地可写 / SIG · BROWSE |
| 读法顺序 | 01 看实时榜 → 02 对猎取清单 → 03 读概念与策略 |
| 页头右栏仪器 | 图示 / 图形：「结构示意：20 个内置稀有实体按极稀有 5、稀有 11、较稀有 4 三档分组；这是结构样本，不是实时榜单，也不含个人进度。」 |

本页由 4 个结构块组成，主要面板：01 实时稀有榜 / LIVE、02 猎取清单 / WATCHLIST、03 读法与策略 / FIELD NOTES。

**自由区块（无面板外壳）**
- 读数（4 项）：内置实体 个 / 稀有度 档 / 实时上限 条 / 概念与策略 条

**01 实时稀有榜 / LIVE** · Club Log · 最多 30 条 · 服务端缓存 6 小时
- 正文：「整块是远端数据：进入页面时请求 /api/most-wanted，返回名次与 ADIF 编号。名次是 Club Log 的全球需求序，不是 02 清单的稀有度顺序；本页不把 ADIF 编号猜成实体名。加载中、失败或返回空列表各有独立文案。」
- 正文：「READY · 示例 30 / 30 SOURCE · CLUB LOG / api=1」
- 标签：示意样本 · 非实时
- 注记：「RANK ADIF 实体编号 RANK BAR · 只按名次递减，不表示通联量」
- 条目行（15 条）：344 / 24 / 41 / 20 等 15 项
- 条目行（15 条）：240 / 511 / 510 / 306 等 15 项
- 卡片（2 张）：数据来自 Club Log，编号为 ADIF DXCC 实体编号（可对照 DXCC 实体表）。 / 服务端缓存 6 小时，最多返回 30 条

**02 猎取清单 / WATCHLIST** · 20 个内置实体 · 手动勾选 + 日志识别 · 本地存储
- 正文：「第 02 块才是可操作的个人清单：勾选状态 = 手动勾选 ∪ 通联日志自动识别。分组只把 core 已有的第三列显性化，组内保持原序；搜索只过滤，不改勾选、不写入 URL。板内 6 / 20 是示例状态，不写真实存储。」
- 正文：「搜索前缀或实体名」
- 注记：「20 / 20 条 · 不区分大小写」
- 正文：「已通联 06 / 20 示例状态」
- 注记：「手动 03 日志 03 固定行动色 · 不因满格转绿」
- 小标题：极稀有
- 正文：「05 示例 03 / 05 CORE ORDER」
- 条目行（5 条）：朝鲜 / 布韦岛 / 克罗泽岛 / 贝克岛 / 豪兰岛 等 5 项
- 小标题：稀有
- 正文：「11 示例 02 / 11 CORE ORDER」
- 条目行（11 条）：东沙群岛 / 赫德岛 / 凯尔盖朗岛 / 爱德华王子 / 马里昂岛 等 11 项
- 小标题：较稀有
- 正文：「04 示例 01 / 04 CORE ORDER」
- 条目行（4 条）：东帝汶 / 巴勒斯坦 / 不丹 / 布隆迪
- 卡片（2 张）：勾选写入 dxcc_wanted_done（前缀数组） / 搜索按前缀与实体名做不区分大小写的包含匹配；无命中时显示空态，进度与勾选不受影响。清单 20 条与 core 原序逐字照录；三档合计 5 + 11 + 4。

**03 读法与策略 / FIELD NOTES** · 4 条概念 · 4 条策略 · 原文照录
- 小标题：稀有度概念
- 正文：「CONCEPTS · 4」
- 条目行（4 条）：Most Wanted / 稀有度来源 / 实体数量 / 追台价值
- 小标题：追台策略
- 正文：「FIELD NOTES · 4」
- 条目行（4 条）：把最想要的实体加入守候列表，关注其远征动态。 / 稀有台出现时按分区耐心等待，不要反复无序呼叫。 / 利用传播预测选择最佳时间与波段冲击稀有实体。 / 通联成功后及时确认（LoTW / QSL），避免错失奖状进度。
- 注记：「4 条概念与 4 条策略逐字照录 ham_web_core::most_wanted；中文经知识库词典翻译（34 组键）。编号只表示阅读顺序，不表示优先级。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_most_wanted`（[pg_most_wanted.js](../modern/s9/src/pages/pg_most_wanted.js)）；对应重设计文档 [`s9-most-wanted-page-redesign.md`](../modern/s9-most-wanted-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「两份名单上下相叠 + 两段文字」改成一座稀有度判读台（RARITY BOARD）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：实时榜加载中显示 LoadingBlock，失败 / 空显示固定文案并保留下方清单；清单 20 条、概念 4 条、策略 4 条恒非空；搜索无命中显示空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/most-wanted` 条目为 `custom: true`，页面文件 [`press/pages/most-wanted.js`](press/pages/most-wanted.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
