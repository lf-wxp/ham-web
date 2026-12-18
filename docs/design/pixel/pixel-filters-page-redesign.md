# PIXEL PRESS · 滤波器与双工器页面设计（`/filters`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/filters` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/filters.js`](press/pages/filters.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/filters` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/filters` |
| 注册表标题 | 滤波器与双工器 |
| 页头标题 | 滤波器与双工器 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_filters`（key `equipment`） |
| 数据来源 | ham_web_core::filters::{FILTER_TYPES, FILTER_TIPS} · data/knowledge-i18n/{en,es}/filters.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（filters_data_populated 断言：≥ 5 种器件 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/filters.js`](press/pages/filters.js) · [`../modern/s9/src/pages/pg_filters.js`](../modern/s9/src/pages/pg_filters.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；6 种器件与 4 条要点逐字照录 core，中文经知识库词典翻译（22 段，名字与缩写按原文）。响应曲线、频率门 / 专用器件分组、场景键、摘词与 4 / 6 覆盖读数都是呈现派生，原文整句仍在各条里；曲线不标频率、带宽、衰减或元件值。core 另有 FILTER_METRICS / FILTER_RESPONSES，产品页未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 种器件（名称 / 缩写 / 说明） / 4 条选用要点 / 6 张响应示意（呈现派生） / 3 + 3 分组（呈现派生） / 4 / 6 覆盖读数（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） | ham_web_core::filters::{FILTER_TYPES, FILTER_TIPS} · data/knowledge-i18n/{en,es}/filters.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（filters_data_populated 断言：≥ 5 种器件 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / FILTERS & DUPLEXERS |
| 主张（h1） | 滤波器与双工器 |
| 副题 | 低通 · 带通 · 陷波器 · 双工器 |
| 导语 / 边界说明 | 只做静态速查：先认六条响应曲线（通什么、阻什么），再照原文读六种器件的用途，最后按发射、竞赛、中继与接收四个场景选型。页尾自测 3 题与相关主题 3 条由路由外壳追加；本页不接仪器、不算频率、不给元件参数。 SCOPE本页只做选型速查；元件与电路分析属于 /electronics，仪器读数属于 /meters，整机指标属于 /transceiver。 6 器件 · 4 条选型 · 22 段原文 |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / NO INPUT · 只读 |
| 读法顺序 | A 看曲线 → B 对原文 → C 按场景选 |
| 页头右栏仪器 | 正文：「六种曲线 / SIX RESPONSESSCHEMATIC」；条目行（6 条）：低通 / 高通 / 带通 / 陷波器 等 6 项；注记：「曲线只画通与阻的相对位置；不标频率、带宽、衰减或元件值。」 |

本页由 3 个结构块组成，主要面板：01 器件类型 / FILTER ATLAS、02 选用要点 / SELECTION。

**自由区块（无面板外壳）**
- 读数（4 项）：器件类型 种 / 选用要点 条 / 原文 段 / 外壳条目 条

**01 器件类型 / FILTER ATLAS** · 6 种 · 3 频率门 + 3 专用 · 原文照录
- 正文：「先看曲线的「通 / 阻」：三条频率门只放行一段频率；陷波器在通带里挖掉一点；双工器把收发分成两段；晶体滤波器只留一条窄带。曲线只示意相对位置，不标频率、带宽与衰减量。」
- 注记：「色块 = 通带 曲线 = 原文描述的形状（示意） 摘词 = 原句里出现的用途词」
- 正文：「A · 频率门 FREQUENCY GATE 3 种 只放行一段频率：低通 / 高通 / 带通」
- 卡片（3 张）：低通滤波器 / 高通滤波器 / 带通滤波器
- 正文：「B · 专用器件 SPECIAL PURPOSE 3 种 点阻 / 收发共用 / 窄带中频」
- 卡片（3 张）：陷波器 / 双工器 / 晶体滤波器
- 注记：「6 种器件 × 3 字段逐字照录 ham_web_core::filters::FILTER_TYPES；A / B 两组按「频率门 / 专用器件」分组，组内顺序照 core。曲线按原文描述画通阻关系，不标频率、带宽、衰减或元件值；「原文摘词」只截取原句里出现的词，整句仍在上方…」

**02 选用要点 / SELECTION** · 4 条 · 场景 → 器件 → 防什么 · 原文照录
- 正文：「四条要点各落在一个场景：先看场景，再看它点名的器件，最后回到原文整句。器件 chip 只摘原文名词，不新增推荐，也不排优先级。」
- 正文：「覆盖 / COVERAGE 4/ 6 种器件在四条要点里出现 低通滤波器 高通滤波器 带通滤波器 陷波器 双工器 晶体滤波器」
- 注记：「高通滤波器与晶体滤波器只在上方器件册出现，四条要点没有点名；这里保持未点亮，不补推荐。」
- 正文：「01 发射 低通滤波器 GUARD 谐波（电视 / 电话） 发射低通滤波器按最高工作频段选择，抑制谐波干扰电视 / 电话。 最高工作频段谐波电视 / 电话 02 多机竞赛台 带通滤波器 GUARD 互相压制 多机竞赛台用带通滤波器隔离，避免互相压制。 多机竞赛台隔离互相压制 0…」
- 注记：「4 条逐字照录 ham_web_core::filters::FILTER_TIPS；场景（发射 / 多机竞赛台 / 中继台 / 接收端）、器件与「要防」都从原句摘出，不补原文没有的推荐或顺序。4 / 6 覆盖读数按器件名在四条原句里是否出现计算，不手写结论。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_filters`（[pg_filters.js](../modern/s9/src/pages/pg_filters.js)）；对应重设计文档 [`s9-filters-page-redesign.md`](../modern/s9-filters-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「一张 6 行等权表 + 四条同权要点」改成一座滤波台（FILTER BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（filters_data_populated 断言：≥ 5 种器件 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/filters` 条目为 `custom: true`，页面文件 [`press/pages/filters.js`](press/pages/filters.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
