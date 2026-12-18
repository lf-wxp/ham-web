# PIXEL PRESS · 法规与管理页面设计（`/regulations`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/regulations` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/regulations.js`](press/pages/regulations.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/regulations` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/regulations` |
| 注册表标题 | 法规与管理 |
| 页头标题 | 法规与管理 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_regulations`（key `advanced`） |
| 数据来源 | ham_web_core::regulations::{LICENSE_LEVELS（3 类）, REGULATIONS（6 条）, REG_TIPS（4 条）} · core::provenance["regulations"] · data/knowledge-i18n/{en,es} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（regulations_data_populated 断言：等级 ≥ 3 / 管理要点 ≥ 5 / 合规要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/regulations.js`](press/pages/regulations.js) · [`../modern/s9/src/pages/pg_regulations.js`](../modern/s9/src/pages/pg_regulations.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发业务请求；3 类、6 条与 4 条逐字照录 core，中文经知识库词典翻译。许可闸门、关键差异、阶段分组、2 字标签与页头计数是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 类操作证（名称 + 说明） / 6 条管理要点（名称 + 说明） / 4 条合规要点 / 3 阶段分组与 6 个阶段标签（呈现派生） / 许可闸门与关键差异（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::regulations::{LICENSE_LEVELS（3 类）, REGULATIONS（6 条）, REG_TIPS（4 条）} · core::provenance["regulations"] · data/knowledge-i18n/{en,es} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（regulations_data_populated 断言：等级 ≥ 3 / 管理要点 ≥ 5 / 合规要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / REGULATIONS |
| 主张（h1） | 法规与管理 |
| 副题 | 操作证 · 电台执照 · 频率使用 |
| 导语 / 边界说明 | 只做管理速查：把「资格 → 设台 → 运行」的合规要点排成一条链；法规原文见 法规原文库，A/B/C 权限详见 操作证权限，设台清单见 执照申办。页尾自测 3 题与相关主题由路由外壳追加。 3 类操作证 · 6 条管理要点 · 4 条合规要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |

本页由 4 个结构块组成，主要面板：01 / 操作证等级、02 / 管理要点、03 / 合规要点。

**01 / 操作证等级** · CLASS · 3 类 · 原文照录
- 正文：「30MHz 是操作证权限的分界：A 类只在 30MHz 以上；B / C 增加短波，功率上限分别是 ≤15W 与 ≤1000W。」
- 注记：「派生速读 · 原文为准」
- 小标题：A 类
- 正文：「CLASS A 入门级 关键差异 / KEY 30MHz 以上·≤25W」
- 注记：「不含 30MHz 以下」
- 正文：「原文 / SOURCE 入门级，可操作 30MHz 以上的 VHF/UHF 业余业务频段（≤25W）。」
- 小标题：B 类
- 正文：「CLASS B 含短波 关键差异 / KEY 30MHz 以下·≤15W」
- 注记：「含 A 类全部」
- 正文：「原文 / SOURCE 可操作 A 类全部，外加短波（HF）业余业务频段；30MHz 以下功率 ≤15W（不大于 15W）。」
- 小标题：C 类
- 正文：「CLASS C 同频段 关键差异 / KEY 30MHz 以下·≤1000W」
- 注记：「频段同 B 类」
- 正文：「原文 / SOURCE 可用频段与 B 类完全相同（没有「更多短波频段」），区别只在功率：30MHz 以下可到 ≤1000W。」
- 注记：「类别标签与「关键差异」为呈现派生；每张卡下方的原文逐字照录 LICENSE_LEVELS，数字与标点不改。」

**02 / 管理要点** · RULES · 6 条 · 三个阶段
- 正文：「STAGE 01 设台与识别 SETUP · 证照与呼号 2 条」
- 条目行（2 条）：电台执照 / 呼号管理
- 正文：「STAGE 02 运行与禁则 OPERATE · 频率、标识与禁则 3 条」
- 条目行（3 条）：频率使用 / 发射标识 / 禁止事项
- 正文：「R-06」
- 小标题：应急义务
- 正文：「例外 紧急情况下，业余电台可越级使用频率协助抢险救灾。」
- 注记：「三阶段分组与 2 字阶段标签（设台 / 识别 / 使用 / 通联 / 禁则 / 例外）为呈现派生；组内保持 REGULATIONS 原序，正文逐字照录。」

**03 / 合规要点** · PRE-FLIGHT · 4 条 · 只读清单
- 条目行（4 条）：双证 / 先听 / 监督 / 更新
- 注记：「左侧 2 字标签为呈现派生；右侧逐字照录 REG_TIPS。此处不是勾选控件，没有已读 / 完成状态。」

**自由区块（无面板外壳）**
- 正文：「依据 《中华人民共和国无线电管理条例》（国务院、中央军委令第672号）与《业余无线电台管理办法》（工信部令第67号） 2026-10 核对」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_regulations`（[pg_regulations.js](../modern/s9/src/pages/pg_regulations.js)）；对应重设计文档 [`s9-regulations-page-redesign.md`](../modern/s9-regulations-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三张同款卡片、十二条 12px 文字、四个圆点」改成一条合规链（CLEARANCE CHAIN）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（regulations_data_populated 断言：等级 ≥ 3 / 管理要点 ≥ 5 / 合规要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/regulations` 条目为 `custom: true`，页面文件 [`press/pages/regulations.js`](press/pages/regulations.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
