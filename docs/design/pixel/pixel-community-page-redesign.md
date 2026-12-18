# PIXEL PRESS · 火腿社区页面设计（`/community`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/community` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/community.js`](press/pages/community.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/community` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/community` |
| 注册表标题 | 火腿社区 |
| 页头标题 | 火腿社区 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_community`（key `advanced`） |
| 数据来源 | ham_web_core::community::{COMMUNITY_CATEGORIES（3 类）, COMMUNITY_LINKS（7 条 × 4 字段：名称 / 类别 / 简介 / 主页地址）} · data/knowledge-i18n/{en,es}/community.json（15 键）· related::RELATED · core::search::quads · registry::MODULES |
| 可得状态 | 编译期静态数据 · 本地可得；页尾只有相关主题，没有自测块 |
| 空态策略 | 常量恒非空（community::tests::links_populated_and_categorized 断言：≥ 5 条、每个分类都有链接、URL 以 http 开头）；本页无加载 / 错误 / 空态；本路由未登记 TOPIC_TOPS，自测块不出现（不是题库候选不足） |
| 页面实现 | [`press/pages/community.js`](press/pages/community.js) · [`../modern/s9/src/pages/pg_community.js`](../modern/s9/src/pages/pg_community.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；7 条名称、类别、简介与主页地址逐字照录 core，中文经知识库词典翻译（15 键，其中 3 键是测试消息）。域名、编号、短名、频道色与计数是呈现派生，原文整句仍在 02。页尾相关主题由路由外壳追加，不属于本页数据契约；/community 不在 topic_quiz::TOPIC_TOPS，自测块不出现；core::search 为每条外链登记 1 条，另含 registry 路由入口 1 条。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 7 个外链站点（名称 / 类别 / 简介 / 主页地址） / 3 个类别与展示顺序 / 7 个域名摘录（呈现派生） / 01–07 连续编号与配线盘短名（呈现派生） / 相关主题 4 条（外壳） / 自测 0 题（本路由不在 TOPIC_TOPS） | ham_web_core::community::{COMMUNITY_CATEGORIES（3 类）, COMMUNITY_LINKS（7 条 × 4 字段：名称 / 类别 / 简介 / 主页地址）} · data/knowledge-i18n/{en,es}/community.json（15 键）· related::RELATED · core::search::quads · registry::MODULES | 编译期静态数据 · 本地可得；页尾只有相关主题，没有自测块 |
| 空态策略 | 常量恒非空（community::tests::links_populated_and_categorized 断言：≥ 5 条、每个分类都有链接、URL 以 http 开头）；本页无加载 / 错误 / 空态；本路由未登记 TOPIC_TOPS，自测块不出现（不是题库候选不足） | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / COMMUNITY PATCH BAY |
| 主张（h1） | 火腿社区 |
| 副题 | 国内外业余无线电论坛与问答 · 外链直达 |
| 导语 / 边界说明 | 本站暂未自建论坛：把 7 个活跃社区按 3 类接进一只配线盘，点名称直达站点主页；学习进度与通联日志只留在本机。 SCOPE社区内容归各站点；本页只登记名称、类别、简介与主页地址，不镜像帖子、不代注册、也不统计点击。 7 OUT · 3 CH 2 4 1 |
| 标签行 | STATIC · 编译期 / SIG · READ / EXTERNAL · 新窗口 / NO LOGIN · 本页无登录 |
| 读法顺序 | 01 读范围 → 02 选频道 → 03 出站 |
| 页头读数 | 7 个站点· 3 个频道· 2 中文· 4 国际· 1 问答 |
| 页头右栏仪器 | 正文：「PATCH BAY 7 OUT · 3 CH」；条目行（3 条）：中文社区 / 国际论坛 / 问答与评测；正文：「01 CQ 02 CRAC 03 QRZ 04 EHAM 05 R/AR 06 DXS 07 HSE」；注记：「EXTERNAL ONLY 0 本地写入」；注记：「配线盘只画 7 个出口与 3 个频道；不表示在线状态、人气或推荐顺序。短名只服务配线盘，全名与简介见 02。」 |

本页由 2 个结构块组成，主要面板：01 范围 / SCOPE、02 频道索引 / CHANNEL INDEX。

**01 范围 / SCOPE** · 原文一段 · 3 条边界 · 本页不自建论坛
- 正文：「本站目前以题库、知识与工具为主，暂未自建论坛。这里聚合了国内外活跃的火腿社区，点击即可直达；你的学习进度、通联日志等个人数据只保存在浏览器本地，不会离开你的设备。 关于本站社区」
- 卡片（3 张）：题库 · 知识 · 工具 / 论坛 · 问答 · 评测 / 学习进度 · 通联日志
- 注记：「三条边界只从原文一段里拆出，不新增承诺：本站不自建论坛、外链直达各站点、个人数据留在本机。本页不写访问记录，也不写访问计数。」

**02 频道索引 / CHANNEL INDEX** · 7 个入口 · 3 个频道 · 全部外链
- 注记：「社区索引」
- 正文：「按类别整理，点击名称跳转对应站点（外部链接）。」
- 卡片（3 张）：中文社区 / 国际论坛 / 问答与评测
- 条目行（3 条）：7 个站点的主页地址逐字来自 core；域名从 URL 摘出，只服务扫读。 / 顺序即 core 数组顺序：中文社区 2 → 国际论坛 4 → 问答与评测 1；类别内照录，不按人气、字母或推荐重排。 / 全部外链在新窗口打开（target=_blank + rel=noopener noreferrer）；本站不镜像内容、不代注册、不统计点击。

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_community`（[pg_community.js](../modern/s9/src/pages/pg_community.js)）；对应重设计文档 [`s9-community-page-redesign.md`](../modern/s9-community-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「两张通用知识卡里的 7 条外链」改成一只社区配线盘（COMMUNITY PATCH BAY）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（community::tests::links_populated_and_categorized 断言：≥ 5 条、每个分类都有链接、URL 以 http 开头）；本页无加载 / 错误 / 空态；本路由未登记 TOPIC_TOPS，自测块不出现（不是题库候选不足）

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/community` 条目为 `custom: true`，页面文件 [`press/pages/community.js`](press/pages/community.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
