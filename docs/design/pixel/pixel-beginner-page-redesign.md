# PIXEL PRESS · 新手入门指南页面设计（`/beginner`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/beginner` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/beginner.js`](press/pages/beginner.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/beginner` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/beginner` |
| 注册表标题 | 新手入门 |
| 页头标题 | 新手入门指南 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_beginner`（key `advanced`） |
| 数据来源 | ham_web_core::beginner::{BEGINNER_STEPS（6 条 × 2）, RIG_TYPES（4 条 × 3）, FIRST_QSO_TIPS（4 条）} · data/knowledge-i18n/{en,es}/beginner.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（beginner_data_populated 断言：BEGINNER_STEPS ≥ 5 / RIG_TYPES ≥ 3 / FIRST_QSO_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/beginner.js`](press/pages/beginner.js) · [`../modern/s9/src/pages/pg_beginner.js`](../modern/s9/src/pages/pg_beginner.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；6 步 × 2、4 类 × 3 与 4 条要点逐字照录 core，中文经知识库词典翻译（24 组键）。阶段码、准备 / 上线 / 留痕分组、机型剪影、频段覆盖条、TX / RX 标签与摘词是呈现派生，原文整句仍在各条里；原文没有写功率的机型不补功率。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 步路线图（标题 + 说明） / 4 类机型（类型 / 频段 / 说明） / 4 条首次通联要点 / 阶段码与准备 / 上线 / 留痕分组（呈现派生） / 机型剪影与频段覆盖条（呈现派生） / TX / RX 通话序列与 59 / 599、73 摘词（呈现派生） / 自测 3 题（外壳 · 法规 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::beginner::{BEGINNER_STEPS（6 条 × 2）, RIG_TYPES（4 条 × 3）, FIRST_QSO_TIPS（4 条）} · data/knowledge-i18n/{en,es}/beginner.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（beginner_data_populated 断言：BEGINNER_STEPS ≥ 5 / RIG_TYPES ≥ 3 / FIRST_QSO_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ONBOARDING / FIRST LIGHT |
| 主张（h1） | 新手入门指南 |
| 副题 | 从考证到首次通联 · 设备选购 |
| 导语 / 边界说明 | 从报名考证到第一次呼叫：先取得操作证与执照，再挑设备、守听、开口，最后把通联记下来。六步是顺序不是清单；03 选购设备与 02 机型架对应，05 首次通联与 03 通话脚本对应。页尾自测与相关主题由路由外壳追加。 SCOPE本页只解释入门路线、机型类型与首次通联要点；执照申办在 /license，考试速查在 /reference，通联实务在 /operating。 6 步 · 4 类机型 · 3 种频段组合 · 4 条要点 |
| 标签行 | STATIC · 编译期 / READ ONLY · 只读 / SIG · READ |
| 读法顺序 | 01 路线 → 02 机型 → 03 首通 |
| 页头右栏仪器 | 正文：「START SEQUENCE06 STAGES」；条目行（6 条）：1 报名考证 / 2 申请执照 / 3 选购设备 / 4 学会守听 等 6 项；注记：「SCHEMATIC · 顺序示意不记录进度」 |

本页由 4 个结构块组成，主要面板：01 入门路线图 / ASCENT RAIL、02 设备类型 / RIG RACK、03 首次通联要点 / QSO SCRIPT。

**自由区块（无面板外壳）**
- 读数（4 项）：路线图 步 / 设备 类 / 频段组合 种 / 通话要点 条

**01 入门路线图 / ASCENT RAIL** · 6 阶段 · 原序 · 准备 01–02 / 上线 03–05 / 留痕 06
- 正文：「六步按顺序读：01–02 是准备，03–05 是上线，06 是留痕。03 与 02 设备类型对应，05 与 03 首次通联要点对应；阶段颜色只标分组，不表示难度或完成度。」
- 条目行（6 条）：1 报名考证 / 2 申请执照 / 3 选购设备 / 4 学会守听 等 6 项
- 注记：「6 条标题与说明逐字照录 ham_web_core::beginner::BEGINNER_STEPS；EXAM / LICENCE / RIG / LISTEN / QSO / LOG 与「关联」是读法标注，原文整句仍在每条里。本页不记录进度、不打勾、不写存储。」

**02 设备类型 / RIG RACK** · 4 类机型 · 3 种频段组合 · 类型 / 频段 / 说明
- 正文：「四类机型按「类型 / 频段 / 说明」三字段读；右侧频段条只把原文写法拆成 VHF / UHF / HF 三格。功率数字只出现在原文写明的两行，基地台与短波电台不补功率。」
- 正文：「RIG 01 / 04 VHF/UHF」
- 条目行（3 条）：类型 / 频段 / 说明
- 正文：「RIG 02 / 04 VHF/UHF」
- 条目行（3 条）：类型 / 频段 / 说明
- 正文：「RIG 03 / 04 HF/VHF/UHF」
- 条目行（3 条）：类型 / 频段 / 说明
- 正文：「RIG 04 / 04 HF」
- 条目行（3 条）：类型 / 频段 / 说明
- 注记：「VHF/UHF HF/VHF/UHF HF 颜色只标频段覆盖，不表示功率、等级或性能。」
- 注记：「4 类 × 3 字段逐字照录 ham_web_core::beginner::RIG_TYPES；机型剪影、频段覆盖条与图例是呈现派生，不标价格、增益、等级或实际功率；原文没有写明的字段不补。」

**03 首次通联要点 / QSO SCRIPT** · 4 条 · 原序 · TX 三拍 + RX 守听
- 正文：「前三条是同一次呼叫的三拍：呼叫、回应、收束；第四条是发射前的守听纪律。TX / RX 与「呼叫 / 回应 / 收束」是读法标注，原文仍是每条整句。」
- 条目行（3 条）：呼叫CALL / 回应REPLY / 收束CLOSE
- 正文：「HOLD / RXBEFORE TX 不确定时宁可先听，不要贸然发射干扰他人。 QSO CRIB · 摘词FROM TEXT 59 / 599信号报告示例 73祝好」
- 注记：「只摘原文出现过的词；不补频率、功率、呼号或通联流程。」
- 注记：「SOURCE · FIRST_QSO_TIPS · 4」
- 注记：「4 条要点逐字照录 ham_web_core::beginner::FIRST_QSO_TIPS；TX / RX、三拍标题与 59 / 599、73 摘词是呈现派生，原文整句仍在每条里。本页不提供计时器、发射按钮、录音或示例音频。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_beginner`（[pg_beginner.js](../modern/s9/src/pages/pg_beginner.js)）；对应重设计文档 [`s9-beginner-page-redesign.md`](../modern/s9-beginner-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三张同权卡片 + 一张三列表格」改成一座六阶段入门启动台（FIRST LIGHT / START SEQUENCE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（beginner_data_populated 断言：BEGINNER_STEPS ≥ 5 / RIG_TYPES ≥ 3 / FIRST_QSO_TIPS 非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/beginner` 条目为 `custom: true`，页面文件 [`press/pages/beginner.js`](press/pages/beginner.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
