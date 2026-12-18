# PIXEL PRESS · 频谱管理页面设计（`/spectrum-admin`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/spectrum-admin` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/spectrum-admin.js`](press/pages/spectrum-admin.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/spectrum-admin` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/spectrum-admin` |
| 注册表标题 | 频谱管理 |
| 页头标题 | 频谱管理 |
| 分组 / 签名 | 知识与速查 / `tools` |
| 现代风页面板 | `pg_spectrum_admin`（key `advanced`） |
| 数据来源 | ham_web_core::spectrum_admin::{MONITORING_STEPS（8 条 × 2）, RR_STRUCTURE（5 条 × 2）, SHARING_RULES（5 条 × 2）, ASSIGNMENT_FLOW（5 条 × 2）} · data/knowledge-i18n/{en,es}/spectrum_admin.json · radio_law（条号校验）· related::RELATED · provenance::PROVENANCES · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测未登记（0 题），相关主题 4 条与溯源 2 行由外壳 / 页面追加 |
| 空态策略 | 常量恒非空（all_sections_are_populated 断言：查处 8 条 / 其余三组非空；every_article_citation_points_to_a_real_article 校验条号）；本页无加载 / 错误 / 空态；自测整块不出现是未登记，不是题库不足 |
| 页面实现 | [`press/pages/spectrum-admin.js`](press/pages/spectrum-admin.js) · [`../modern/s9/src/pages/pg_spectrum_admin.js`](../modern/s9/src/pages/pg_spectrum_admin.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；8 + 5 + 5 + 5 条标题与说明逐字照录 core，46 段全部有 en / es（文件 48 键，另 2 个是单测字符串）。A/B/C 三阶段、01–08 / S1–S5 / A1–A25 / AP 编号、条号 chip、频段与期限摘词、双通道与页头条款索引是呈现派生，原文整句仍在各条里；原文 2 处 **…** 是 core 的 Markdown 强调标记，产品页目前原样显示星号，板内按强调渲染并在 data-raw 保留原串。本路由不在 topic_quiz::TOPIC_TOPS（自测不出现），在 related::RELATED 登记 4 条，ProvenanceNote 挂 regulations 与 rr 两域；core::search 只收录页面入口与 8 条查处步骤，RR / 共用 / 申请未收录。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 8 条查处流程（标题 / 说明） / 5 条 ITU 条款结构（含 1 条读法） / 5 条共用细则（1 条地位 + 4 个对象） / 5 步许可与指配（业余 2 · 其它 2 · 指配 1） / 条款索引：国内 12 条 · 14 处；ITU 3 条 + 附录（原文摘出） / A/B/C 三阶段与双通道（呈现派生） / 相关主题 4 条（外壳） / 溯源 2 行：regulations / rr，均 2026-10 / 自测 0 题（未登记） / 站内搜索 9 条（页面入口 1 + 查处步骤 8） | ham_web_core::spectrum_admin::{MONITORING_STEPS（8 条 × 2）, RR_STRUCTURE（5 条 × 2）, SHARING_RULES（5 条 × 2）, ASSIGNMENT_FLOW（5 条 × 2）} · data/knowledge-i18n/{en,es}/spectrum_admin.json · radio_law（条号校验）· related::RELATED · provenance::PROVENANCES · core::search | 编译期静态数据 · 本地可得；页尾自测未登记（0 题），相关主题 4 条与溯源 2 行由外壳 / 页面追加 |
| 空态策略 | 常量恒非空（all_sections_are_populated 断言：查处 8 条 / 其余三组非空；every_article_citation_points_to_a_real_article 校验条号）；本页无加载 / 错误 / 空态；自测整块不出现是未登记，不是题库不足 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / SPECTRUM GOVERNANCE |
| 主张（h1） | 频谱管理 |
| 副题 | 干扰查处流程 · ITU 条款结构 · 共用细则 · 频率申请与指配 |
| 导语 / 边界说明 | 本页把「谁在管、怎么查、依据什么、怎么申请」拆成四块：01 国内查处八步及其《条例》依据、02 ITU《无线电规则》里与业余业务直接相关的条款结构、03 与其它业务共用频段的五条细则、04 业余与其它业务的许可、审查与指配。只做结构速查：条文细则以原文为准，不转写款号、不判断个案。 SCOPE条文原文属于 /radio-law法规与管理属于 /regulations频率使用属于 /frequencies干扰排查属于 /rfi 条文原文… |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / NO INPUT · 只读 |
| 读法顺序 | A 看查处 → B 对条款 → C 查共用 → D 走许可 |
| 页头右栏仪器 | 正文：「条款索引 / CLAUSE INDEX示意 · 非条文全文 《条例》查处6 条 · 8 处 565764656667 《条例》申请6 条 · 6 处 141516192732 ITU《无线电规则》3 条 + 附录 1525AP」；注记：「格内按条号升序；只按 46 段原文括号里的条号整理，不展开条文、不判断效力，也不表示频段。」 |

本页由 5 个结构块组成，主要面板：01 查处链路 / ENFORCEMENT CHAIN、02 ITU 条款栈 / RR STRUCTURE、03 共用条件 / SHARING CONDITIONS、04 许可与指配 / LICENCE & ASSIGNMENT。

**自由区块（无面板外壳）**
- 读数（5 项）：查处流程 步 / ITU 结构 条 / 共用细则 条 / 许可与指配 步 / 原文 段

**01 查处链路 / ENFORCEMENT CHAIN** · 8 步 · 3 阶段 · 原文照录
- 正文：「八步仍按 core 原序排列，只补三段读法：A 发现与受理（监测 / 投诉）→ B 定位与判定（定位 / 四条「让」原则）→ C 处置与保护（处置 / 强制 / 保护 / 移送）。每张站卡保留原句，条号 chip 只从原句括号里取；条文全文在 /radio-law，本板不展开。…」
- 条目行（2 条）：日常监测 / 干扰投诉
- 正文：「B 定位与判定 LOCATE & RULE 2 步 先找到源，再按四条「让」原则判定。」
- 条目行（2 条）：干扰定位 / 处理原则
- 正文：「C 处置与保护 ENFORCE & PROTECT 4 步 处置、强制、特别保护与涉罪移送。」
- 条目行（4 条）：责令消除 / 非法处置 / 特别保护 / 涉嫌犯罪
- 注记：「8 条标题与说明逐字照录 ham_web_core::spectrum_admin::MONITORING_STEPS；A/B/C 三阶段、01–08 编号、条号 chip 与摘词是呈现派生。单测 every_article_citation_points_to_a_real_…」

**02 ITU 条款栈 / RR STRUCTURE** · 5 条 · 3 条 + 附录 + 读法 · 原文照录
- 正文：「ITU 部分只给条款结构：第 1 条术语（1.56 定义）、第 5 条频率划分表（5.282 脚注）、第 25 条业余业务（专条）与附录；最后一行是原文自带的读法——以 ITU《无线电规则》原文为准，不凭记忆转写款号。四张条款牌按原文顺序排列，读法单列成注。」
- 条目行（5 条）：1 A1 1 / 5 A5 5 / 25 A25 25 / AP AP AP 等 5 项
- 注记：「5 条逐字照录 ham_web_core::spectrum_admin::RR_STRUCTURE；A1 / A5 / A25 / AP 编号、1.56 / 5.282 叶子号、专条与摘词只复述原句。原文自己声明只整理结构、不转写具体款号，板内不补款号、不展开条文；款号细则以…」

**03 共用条件 / SHARING CONDITIONS** · 5 条 · 1 地位 + 4 对象 · 原文照录
- 正文：「先看地位，再看对象：S1 是多数业余频段的通用地位（次要业务），S2–S5 是四个具体共用对象（广播 / 固定·移动 / ISM / 卫星）。右列频段只从原句摘词，不新增边界、功率或时段。」
- 读数（2 项）：共用结构 / SHARING MAP 1 + 4 / 4 个共用对象 —
- 条目行（5 条）：次要业务地位 SECONDARY STATUS 地位 / 与广播业务 BROADCASTING 对象 / 与固定 / 移动业务 FIXED / MOBILE 对象 / 与 ISM 共用 ISM EQUIPMENT 对象 等 5 项
- 注记：「5 条逐字照录 ham_web_core::spectrum_admin::SHARING_RULES；S1–S5 编号、地位 / 对象分组、频段摘词与顶部地位条是呈现派生。频段摘词（7 MHz、7200–7300 kHz、2.4 GHz、卫星频段）只复述原句。原文 2 处 *…」

**04 许可与指配 / LICENCE & ASSIGNMENT** · 5 步 · 双通道 + 汇合 · 原文照录
- 正文：「两条通道并行：业余台走「免频率许可 → 设台申请」，其它业务走「频率许可 → 审查与期限」，最后汇到「指配」。编号仍是 core 的 01–05，双通道只重排位置，不改条目与顺序。许可回答「能不能用」，指配回答「用哪段」。 通道 A 业余台 AMATEUR STATION 免频…」
- 条目行（2 条）：免频率许可 / 设台申请
- 正文：「通道 B 其它业务 OTHER SERVICES 非业余频率：先许可，再审查期限。」
- 条目行（2 条）：其它业务的频率许可 / 审查与期限
- 小标题：指配
- 正文：「ASSIGNMENT 概念 许可 = 能不能用 · 指配 = 用哪段 许可是「能不能用」，指配是「用哪段」—— 管理机构在许可范围内指配具体频率，颁发频率使用许可证。」
- 注记：「5 条逐字照录 ham_web_core::spectrum_admin::ASSIGNMENT_FLOW；双通道、01–05 编号、20 个工作日 / 不超过 10 年 / 用途·方案·人员·无有害干扰 摘词是呈现派生。原文顺序是 01 → 05，双通道只把位置并排，不改条目…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_spectrum_admin`（[pg_spectrum_admin.js](../modern/s9/src/pages/pg_spectrum_admin.js)）；对应重设计文档 [`s9-spectrum-admin-page-redesign.md`](../modern/s9-spectrum-admin-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一列步骤 + 三张定义列表」改成一座频谱治理台（SPECTRUM GOVERNANCE DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（all_sections_are_populated 断言：查处 8 条 / 其余三组非空；every_article_citation_points_to_a_real_article 校验条号）；本页无加载 / 错误 / 空态；自测整块不出现是未登记，不是题库不足

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/spectrum-admin` 条目为 `custom: true`，页面文件 [`press/pages/spectrum-admin.js`](press/pages/spectrum-admin.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
