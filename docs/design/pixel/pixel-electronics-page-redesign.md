# PIXEL PRESS · 电子电路基础页面设计（`/electronics`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/electronics` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/electronics.js`](press/pages/electronics.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/electronics` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/electronics` |
| 注册表标题 | 电子电路基础 |
| 页头标题 | 电子电路基础 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_electronics`（key `equipment`） |
| 数据来源 | ham_web_core::electronics::{COMPONENTS, CIRCUITS, FORMULAS} · data/knowledge-i18n/{en,es}/electronics.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页内识别台只在本页内存，页尾自测读本地题库 |
| 空态策略 | 常量恒非空（electronics_data_populated 断言：元件 ≥ 8 / 电路 ≥ 6 / 公式 ≥ 6）；识别台从同一张 COMPONENTS 表出题，恒有 10 条；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/electronics.js`](press/pages/electronics.js) · [`../modern/s9/src/pages/pg_electronics.js`](../modern/s9/src/pages/pg_electronics.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；10 种元件、8 个电路单元与 8 条公式逐字照录 core，中文经知识库词典翻译（57 组键）。符号墙、元件分族、电路泳道、公式主行与识别台三态是呈现派生，原文整句仍在各条里；符号不标型号与数值，识别台不写存储、不另建题库。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 10 种元件（名称 / 符号与单位 / 作用） / 8 个基本电路单元（名称 / 说明） / 8 条关键公式（名称 / 表达式与说明） / 元件识别台（10 题源 · 四选一 · 计数只在内存） / 10 枚通用符号（呈现派生） / 3 组元件 / 4 条电路泳道（呈现派生） / 公式主行（原文拆分） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::electronics::{COMPONENTS, CIRCUITS, FORMULAS} · data/knowledge-i18n/{en,es}/electronics.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页内识别台只在本页内存，页尾自测读本地题库 |
| 空态策略 | 常量恒非空（electronics_data_populated 断言：元件 ≥ 8 / 电路 ≥ 6 / 公式 ≥ 6）；识别台从同一张 COMPONENTS 表出题，恒有 10 条；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / ELECTRONICS |
| 主张（h1） | 电子电路基础 |
| 副题 | 常见元件 · 基本电路 · 关键公式 |
| 导语 / 边界说明 | 只做静态速查加一个页内识别台：先认 10 种元件的符号与单位，再用四选一识别台自测，随后沿 4 组看懂 8 个基本电路单元，最后把 8 条关键公式抄下来。页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加；本页没有计算器，/filters、/meters、/power 的工具不在本页。 10 元件 · 8 电路 · 8 公式 · 62 段原文 |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / 10 符号 |
| 读法顺序 | 01 认元件 → 02 辨符号 → 03 组电路 → 04 套公式 |
| 页头右栏仪器 | 图示 / 图形：「十种元件的通用符号：电阻、电容、电感、二极管、发光二极管、三极管、场效应管、变压器、晶振、保险丝」；注记：「符号墙与 01 的符号同源：只按元件名画通用符号，不读测量值，也不代表某种具体封装。」 |

本页由 5 个结构块组成，主要面板：01 元件册 / COMPONENT BOX、02 识别台 / IDENTIFY BENCH、03 电路册 / CIRCUIT LANES、04 公式台 / FORMULA DESK。

**自由区块（无面板外壳）**
- 读数（4 项）：10 / 8 / 8 / 1

**01 元件册 / COMPONENT BOX** · 10 件 · 3 组 · 原文照录
- 正文：「无源三件 PASSIVE · R C L 3 件」
- 注记：「限流 · 储能 · 储能」
- 条目行（3 条）：电阻 / 电容 / 电感
- 正文：「半导体四件 SEMICONDUCTOR 4 件」
- 注记：「单向 · 发光 · 放大 · 开关」
- 条目行（4 条）：二极管 / 发光二极管 / 三极管 / 场效应管
- 正文：「磁、时钟与保护 MAGNETICS & PROTECTION 3 件」
- 注记：「互感 · 压电 · 熔断」
- 条目行（3 条）：变压器 / 晶振 / 保险丝
- 注记：「10 种按原文用途分成 3 组：无源 3、半导体 4、磁与保护 3；编号是本板顺序，与 core 源序号一致。符号是通用画法，只表达接线与极性，不标型号、阻容值或封装；单位串与作用句逐字照录 core。」

**02 识别台 / IDENTIFY BENCH** · 四选一 · 作答即判分 · 只在本页内存
- 正文：「IDENTIFY · 4 CHOICES 示例抽题 · 非真实抽题顺序 这个符号 / 单位对应哪个元件？ C，单位 F（常用 μF/nF/pF）」
- 选择（4 项）：电感 / 电容 / 二极管 / 晶振
- 正文：「正确 0 错误 0 题源 / POOLCOMPONENTS · 10 电阻电容电感二极管发光二极管三极管场效应管变压器晶振保险丝」
- 注记：「题面取自 COMPONENTS 第 2 条的「符号 / 单位」串，四项是真实元件名；题干只取每条的第 2 列，选项只取名称列。主卡只画未作答态，「下一题」是控件样式示意，本板不挂动作。」
- 卡片（5 张）：抽题与判分 / RULES10 题源 / 抽题 / 选项 / 判分 等 5 项
- 条目行（4 条）：三态 / STATES视觉 + 文字 / 待作答 / 答对 / 答错
- 注记：「识别台是页内唯一可交互模块；题干、正确项与三个干扰项都来自同一张 COMPONENTS 表，没有第二套题库。主卡只画未作答态，右侧三态说明答对 / 答错的变化；真实页的四项在作答前都可选，作答后一起锁定，计数器从 0 / 0 开始，只服务本次浏览。示意样本 · 非业务读数。」

**03 电路册 / CIRCUIT LANES** · 8 单元 · 4 条泳道 · 原文照录
- 卡片（4 张）：连接 / 选频 / 整流与滤波 / 放大与振荡
- 注记：「8 个单元按原文描述归成 4 条泳道：连接 2、选频 1、整流与滤波 3、放大与振荡 2；组内保持 core 源顺序。泳道名与提示只说明读法，不新增电路；每条原文整句仍在卡片里。」

**04 公式台 / FORMULA DESK** · 8 条 · 原文照录 · 不含计算器
- 条目行（8 条）：欧姆定律 / 电功率 / 串联电阻 / 并联电阻 等 8 项
- 注记：「8 条公式按 core 源顺序；主行的表达式与单位说明都从原文拆出，整句仍保留在「原文」行。本板不提供输入框、不代算、不做单位换算；需要计算时去 /tools 的对应工具。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_electronics`（[pg_electronics.js](../modern/s9/src/pages/pg_electronics.js)）；对应重设计文档 [`s9-electronics-page-redesign.md`](../modern/s9-electronics-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张同权表 + 一个混在中间的测验 + 两段平铺清单」改成一座电路实验台（CIRCUIT BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（electronics_data_populated 断言：元件 ≥ 8 / 电路 ≥ 6 / 公式 ≥ 6）；识别台从同一张 COMPONENTS 表出题，恒有 10 条；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/electronics` 条目为 `custom: true`，页面文件 [`press/pages/electronics.js`](press/pages/electronics.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
