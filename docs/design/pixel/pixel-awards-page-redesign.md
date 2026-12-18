# PIXEL PRESS · DX 奖状体系页面设计（`/awards`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/awards` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/awards.js`](press/pages/awards.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/awards` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/awards` |
| 注册表标题 | DX 奖状 |
| 页头标题 | DX 奖状体系 |
| 分组 / 签名 | 传播与设备 / `log` |
| 现代风页面板 | `pg_awards`（key `operating`） |
| 数据来源 | ham_web_core::awards::AWARDS · data/knowledge-i18n/{en,es}/awards.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（awards_data_populated 断言：≥ 6 条且四字段非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/awards.js`](press/pages/awards.js) · [`../modern/s9/src/pages/pg_awards.js`](../modern/s9/src/pages/pg_awards.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；7 张奖状 × 4 字段逐字照录 core，中文经知识库词典翻译（15 条，机构缩写按原文）。钢印、机构色、计数对象 / 门槛摘词、颁发机构分组、计数索引与证书样本是呈现派生，原文整句仍在每张证书里；样本不写呼号、日期、成绩或证书编号，「规定数量」不补具体数字。页尾自测 3 题（/awards → 操作）与相关主题 3 条由路由外壳追加，不属于本页数据契约；AwardsPage 未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 7 张奖状 × 4 字段（简称 / 全称 / 颁发机构 / 基本规则） / 4 家颁发机构分组（呈现派生） / 7 类计数对象与门槛摘词（呈现派生） / 证书样本与 7 枚钢印（示意） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 7 条 | ham_web_core::awards::AWARDS · data/knowledge-i18n/{en,es}/awards.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（awards_data_populated 断言：≥ 6 条且四字段非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | DX AWARDS / REGISTRY |
| 主张（h1） | DX 奖状体系 |
| 副题 | DXCC · WAZ 全部 CQ 分区 · WAS 全部美国州 · IOTA 海岛 |
| 导语 / 边界说明 | 只读速查：先读一张奖状的四个字段（简称 / 全称 / 颁发机构 / 基本规则），再按钢印认机构，最后按计数对象与门槛横向对照。本页不读日志、不算个人进度、不写存储；页尾自测 3 题与相关主题 3 条由路由外壳追加。 SCOPE本页只解释 7 张主要国际奖状与基本规则；个人 DXCC / WAZ 进度在 /log 与 /progress，稀有实体清单在 /most-wanted，海岛通联在 /iota。 7 张奖状 · 4 家机构 · … |
| 标签行 | STATIC · 编译期 / SIG · LOG / NO INPUT · 只读 |
| 读法顺序 | 01 读奖状 → 02 认机构 → 03 数对象 |
| 页头右栏仪器 | 图示 / 图形：「奖状样本示意：DXCC，颁发机构 ARRL；基本规则为与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。样本取自第 01 张，不写呼号、日期、成绩或证书编号。」 |

本页由 3 个结构块组成，主要面板：01 主要国际奖状 / AWARD WALL、02 计数对象 / COUNT INDEX。

**自由区块（无面板外壳）**
- 读数（4 项）：奖状 张 / 颁发机构 家 / 计数对象 类 / 原文 段

**01 主要国际奖状 / AWARD WALL** · 7 张 · 4 家机构 · core 原序 · 原文照录
- 正文：「每一张奖状是一份证书：左侧是简称、全称与基本规则，右侧读数只摘原句里的计数对象与门槛。颜色与钢印只标颁发机构；DXCC、WAS、VUCC 同属 ARRL，WAZ、WPX 同属 CQ 杂志。」
- 卡片（8 张）：DXCC / WAZ / WAS / WAC 等 8 项
- 注记：「7 张奖状 × 4 字段逐字照录 ham_web_core::awards::AWARDS；钢印、机构颜色、计数对象与门槛是呈现派生，原文整句仍在每张卡里。「规定数量」不补具体数字，不同对象的门槛不可直接比大小。」

**02 计数对象 / COUNT INDEX** · 7 类对象 · 5 张写明数字 · 2 张按机构规定
- 正文：「七张奖状各数一种对象：DXCC 数实体、WAZ 数 CQ 分区、WAS 数美国州、WAC 数大洲、IOTA 数海岛组、VUCC 数网格方块、WPX 数呼号前缀。对象不同，门槛不可直接比大小；「规定数量」按机构规定，本页不补数字。」
- 条目行（7 条）：DXCC 实体 / CQ 分区 / 美国州 / 大洲 等 7 项
- 注记：「对象名与门槛只从 core 原文摘词：实体 / 分区 / 州 / 大洲 / 海岛组 / 网格定位方块 / 呼号前缀；5 张写明数字（100 / 40 / 50 / 6 / 100，DXCC 为 100 个以上），IOTA 与 WPX 原文为「规定数量」。索引不新增可追踪进度、筛…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_awards`（[pg_awards.js](../modern/s9/src/pages/pg_awards.js)）；对应重设计文档 [`s9-awards-page-redesign.md`](../modern/s9-awards-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张 7 行 × 4 列的通用表格」改成一面DX 奖状认证墙（AWARD REGISTRY WALL）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（awards_data_populated 断言：≥ 6 条且四字段非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/awards` 条目为 `custom: true`，页面文件 [`press/pages/awards.js`](press/pages/awards.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
