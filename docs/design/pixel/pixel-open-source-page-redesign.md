# PIXEL PRESS · 开源项目与 DIY 索引页面设计（`/open-source`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/open-source` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/open-source.js`](press/pages/open-source.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/open-source` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/open-source` |
| 注册表标题 | 开源项目与 DIY |
| 页头标题 | 开源项目与 DIY 索引 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_open_source`（key `advanced`） |
| 数据来源 | ham_web_core::open_source::{OSS_CATEGORIES（6 类）, OSS_PROJECTS（24 条 × 4 字段）, DIY_GUIDES（12 条 × 3 字段）} · data/knowledge-i18n/{en,es}/open_source.json · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；本路由不追加页尾自测 |
| 空态策略 | 常量恒非空（open_source 单测：项目 ≥ 15 / 六类全覆盖 / 教程 ≥ 8）；本页无加载 / 错误 / 空态；/open-source 不在 topic_quiz::TOPIC_TOPS，自测块不出现 |
| 页面实现 | [`press/pages/open-source.js`](press/pages/open-source.js) · [`../modern/s9/src/pages/pg_open_source.js`](../modern/s9/src/pages/pg_open_source.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求 / 不代理外链；24 个项目与 6 个分类、12 条教程逐字照录 core，中文经知识库词典翻译（54 个译键，24 个项目名不译）。层号、项目编号、来源域名、工位编号、EXT / SITE 标签、目录柱长与 4 项读数都是呈现派生；域名只复述链接落点，不代表项目质量或活跃度。页尾自测未登记、相关主题由路由外壳追加，均不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 24 个项目（名称 / 分类 / 说明 / url） / 6 类用途（原序） / 12 条教程（路由 / 名称 / 说明） / 目录索引与 EXT / SITE 比例条（呈现派生） / 项目编号 P01–P24 与来源域名（呈现派生） / 工位编号 D01–D12 与站内路由（呈现派生） / 自测 0 题（未登记） / 相关主题 4 条（外壳） | ham_web_core::open_source::{OSS_CATEGORIES（6 类）, OSS_PROJECTS（24 条 × 4 字段）, DIY_GUIDES（12 条 × 3 字段）} · data/knowledge-i18n/{en,es}/open_source.json · related::RELATED · core::search | 编译期静态数据 · 本地可得；本路由不追加页尾自测 |
| 空态策略 | 常量恒非空（open_source 单测：项目 ≥ 15 / 六类全覆盖 / 教程 ≥ 8）；本页无加载 / 错误 / 空态；/open-source 不在 topic_quiz::TOPIC_TOPS，自测块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / OPEN-SOURCE & DIY INDEX |
| 主张（h1） | 开源项目与 DIY 索引 |
| 副题 | 社区开源软件与自制教程 · 一站直达 |
| 导语 / 边界说明 | 这是一张静态索引台：二十四款社区开源软件按六类用途挂在外链仓，十二条自制教程按 core 原序排进站内工位。名称与说明逐字照录，编号只表示顺序；不排名、不评分，也不代表项目仍在维护。 SCOPE项目卡是外部链接，点击即离开本站；教程卡是站内路由。不提供下载、安装、版本或兼容性说明，链接可用性由外部站点决定。想把 SDR 用起来去 /sdr，日志软件去 /logging-software，动手做天线去 /antenna-diy。 24 … |
| 标签行 | STATIC · 编译期 / SIG · READ / EXT 24 · SITE 12 / 6 SHELVES |
| 读法顺序 | 01 认用途 → 02 进项目 → 03 动手做 |
| 页头右栏仪器 | 正文：「CATALOG · 目录06 SHELVES」；条目行（6 条）：SDR 与信号处理 / 数字模式 / 日志与竞赛 / 卫星与空间 等 6 项；注记：「EXT 24外链 SITE 12站内」；注记：「柱长只表示每类项目数；外链打开项目官网或代码仓库，站内卡在本站打开。」 |

本页由 3 个结构块组成，主要面板：01 外链仓 / PROJECT SHELF、02 站内工位 / BUILD BENCH。

**自由区块（无面板外壳）**
- 读数（4 项）：开源项目 个 / 用途 类 / 站内教程 条 / 原文 段

**01 外链仓 / PROJECT SHELF** · 24 个项目 · 6 层 · 官网或代码仓库
- 正文：「六层按 core 的分类顺序排列，层内项目照原序；不按流行度、评分或推荐排序。每张卡给出编号、名称、说明与来源域名——域名只复述链接落点，不代表项目质量或活跃度。」
- 正文：「C1」
- 小标题：SDR 与信号处理
- 正文：「SDR & SIGNAL PROCESSING 07 个项目」
- 卡片（7 张）：GNU Radio / SDR++ / SDRangel / Gqrx 等 7 项
- 正文：「C2」
- 小标题：数字模式
- 正文：「DIGITAL MODES 04 个项目」
- 卡片（4 张）：WSJT-X / JTDX / JS8Call / fldigi
- 正文：「C3」
- 小标题：日志与竞赛
- 正文：「LOGGING & CONTEST 04 个项目」
- 卡片（4 张）：Cloudlog / GridTracker / Log4OM / QLog
- 正文：「C4」
- 小标题：卫星与空间
- 正文：「SATELLITES & SPACE 02 个项目」
- 卡片（2 张）：GPredict / SatDump
- 正文：「C5」
- 小标题：网络与网关
- 正文：「NETWORK & GATEWAYS 04 个项目」
- 卡片（4 张）：Dire Wolf / Pat / M17 Project / Pi-Star
- 正文：「C6」
- 小标题：硬件与工具
- 正文：「HARDWARE & TOOLS 03 个项目」
- 条目行（3 条）：Hamlib / CHIRP / KiCad
- 注记：「24 条项目与 6 个分类逐字照录 ham_web_core::open_source::{OSS_CATEGORIES, OSS_PROJECTS}；层号、项目编号、来源域名与 EXT 标签是呈现派生。颜色只区分用途层，不表示难度、排名或推荐。」

**02 站内工位 / BUILD BENCH** · 12 条 · core 原序 · 站内路由
- 正文：「十二条教程照 core 原序排列；编号只表示顺序，不是学习先后要求。每条右侧给出站内路由，点击后在本站内打开。」
- 卡片（12 张）：偶极与简易天线制作 / 巴伦与不平衡变压器绕制 / 馈线与匹配 / 天线建模入门 等 12 项
- 注记：「12 条教程（名称 + 说明 + 路由）逐字照录 DIY_GUIDES；工位编号与 SITE 标签是呈现派生。路由都是站内页面，本板只画位置与顺序，不复制各页内容。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_open_source`（[pg_open_source.js](../modern/s9/src/pages/pg_open_source.js)）；对应重设计文档 [`s9-open-source-page-redesign.md`](../modern/s9-open-source-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「两张等权卡片」改成一张 双仓索引台（DUAL CATALOG）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（open_source 单测：项目 ≥ 15 / 六类全覆盖 / 教程 ≥ 8）；本页无加载 / 错误 / 空态；/open-source 不在 topic_quiz::TOPIC_TOPS，自测块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/open-source` 条目为 `custom: true`，页面文件 [`press/pages/open-source.js`](press/pages/open-source.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
