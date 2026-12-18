# PIXEL PRESS · 电源供应页面设计（`/power-supply`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/power-supply` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/power-supply.js`](press/pages/power-supply.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/power-supply` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/power-supply` |
| 注册表标题 | 电源供应 |
| 页头标题 | 电源供应 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_power_supply`（key `equipment`） |
| 数据来源 | ham_web_core::power_supply::{SUPPLY_TYPES, SUPPLY_CONCEPTS, SUPPLY_TIPS} · data/knowledge-i18n/{en,es}/power_supply.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（supply_data_populated 断言：类型 ≥ 3 / 概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/power-supply.js`](press/pages/power-supply.js) · [`../modern/s9/src/pages/pg_power_supply.js`](../modern/s9/src/pages/pg_power_supply.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；3 类电源（9 段）、4 条概念（8 段）与 4 条要点（4 段）逐字照录 core，中文经知识库词典翻译（21 组唯一键）。级联链、得到 / 代价分色、母线示意、四站图示与四查摘词都是呈现派生，原文整句仍在各条里；母线、纹波波形与 ΔU 只画相对关系，不标实测值、频率或元件值。电池化学与整机供电方案属于 /power，整流电路属于 /electronics，整机指标属于 /transceiver。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 类电源（名称 / 原理 / 特点） / 4 条稳压概念（术语 + 说明） / 4 条选用要点 / 三型级联链与得到 / 代价分色（呈现派生） / 13.8V 母线示意与四站图示（示意） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 21 条 | ham_web_core::power_supply::{SUPPLY_TYPES, SUPPLY_CONCEPTS, SUPPLY_TIPS} · data/knowledge-i18n/{en,es}/power_supply.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（supply_data_populated 断言：类型 ≥ 3 / 概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / POWER SUPPLY |
| 主张（h1） | 电源供应 |
| 副题 | 线性电源 · 开关电源 · 稳压供电 |
| 导语 / 边界说明 | 只做静态速查：先看三型电源的来路——工频变压器、高频开关与电池，如何接到同一条 13.8V 母线；再沿直流母线认四个稳压概念；最后用四条要点核对选型与接线。页尾自测 3 题与相关主题 3 条由路由外壳追加；本页不接仪器、不测纹波、不代算电流与线径。 SCOPE本页只做供电速查；电池化学与整机供电方案属于 /power，整流与滤波电路属于 /electronics，整机指标属于 /transceiver。 3 类电源 · 4 个概念 ·… |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / 13.8V 母线 |
| 读法顺序 | 01 看拓扑 → 02 认母线 → 03 核接线 |
| 页头右栏仪器 | 正文：「母线示意 / DC BUSSCHEMATIC」；图示 / 图形：「13.8V 母线示意：线性电源、开关电源、电池直供三路输入汇入 13.8V 母线，供给电台」；注记：「三路汇入一条母线再供电台；只画汇流关系，不标型号、纹波与实测电流。」；注记：「母线电压取原文的 13.8V 标称值；示意不读实测纹波、电流或压降，三型卡里的级联顺序才是原理原文。」 |

本页由 4 个结构块组成，主要面板：01 电源三型 / TOPOLOGY、02 直流母线 / 13.8V RAIL、03 选用四查 / CHECKS。

**自由区块（无面板外壳）**
- 读数（4 项）：电源类型 类 / 标称母线 V / 稳压概念 站 / 选用要点 查

**01 电源三型 / TOPOLOGY** · 3 类 · 3 × 3 字段 · 原文照录
- 正文：「三张卡按 core 顺序排列。每张卡上方是把「原理」按原文的「+」「/」拆成的级联链；下方是「特点」整句，只在「但 / 注意」处分色——绿色是原文里的长处，暖色是原文里的代价或提醒，句子本身连续不断。」
- 注记：「原文里的长处 原文里的代价 / 注意 级联链 = 原理原文拆段」
- 正文：「01 线性电源 3 级 原理 工频变压器+整流+线性稳压 纹波小、无高频干扰，但笨重、效率低、发热大。 02 开关电源 2 级 原理 高频开关+变压器 轻便高效，但可能产生高频噪声干扰接收。 03 电池直供 2 体系 原理 铅酸/磷酸铁锂 无纹波与干扰，便携与应急首选，注意电压…」
- 注记：「3 类 × 3 字段逐字照录 ham_web_core::power_supply::SUPPLY_TYPES；级联链只按原文的「+」「/」拆分，不补第四段、不标注元件型号与参数。得到 / 代价的分色不改字序，去掉分色标记后与 core 原句逐字相同。」

**02 直流母线 / 13.8V RAIL** · 4 站 · 8 段原文 · 图形为示意
- 正文：「四个概念按 core 顺序挂在同一条母线上：先定标称电压，再看输出里的交流残余，随后是线路与接头上的压降，最后是故障时的限流与短路保护。站序只表示读法，不表示施工顺序；每站图形都只画相对关系。」
- 条目行（4 条）：13.8V 标准电压 / 纹波 Ripple / 压降 / 过流保护
- 注记：「4 条术语与说明逐字照录 SUPPLY_CONCEPTS；S1–S4 是本板站序，与 core 源顺序一致。母线、电压箭头、纹波波形与断路器符号都是示意：纹波只画「小 / 大」的相对关系，压降只标 ΔU，不写实测值、频率或元件值。」

**03 选用四查 / CHECKS** · 4 条 · 查项 + 原句 + 摘词
- 正文：「四条要点各对应一项检查：先看用在哪，再看会不会干扰接收，随后核对电流余量，最后检查电源线与接头。查项与摘词只从原句提取，不新增推荐顺序或数值。」
- 正文：「C1 场景 CHECK 基地台首选线性电源（纹波小、无干扰），便携用磷酸铁锂电池。 基地台便携磷酸铁锂电池 C2 干扰 CHECK 开关电源若用于 HF 接收，需选择电磁兼容好、带屏蔽的产品，必要时加共模扼流圈。 HF 接收屏蔽共模扼流圈 C3 余量 CHECK 电源额定电流应…」
- 注记：「4 条逐字照录 ham_web_core::power_supply::SUPPLY_TIPS；C1–C4 顺序照 core。「场景 / 干扰 / 余量 / 接线」是本板查项，摘词都是原句里出现的词；20% 余量只在 C3 原句里出现，本页不代算具体电流。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_power_supply`（[pg_power_supply.js](../modern/s9/src/pages/pg_power_supply.js)）；对应重设计文档 [`s9-power-supply-page-redesign.md`](../modern/s9-power-supply-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「一张三行表 + 一张概念网格 + 一段要点清单」改成一座13.8V 直流供电台（DC POWER BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（supply_data_populated 断言：类型 ≥ 3 / 概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/power-supply` 条目为 `custom: true`，页面文件 [`press/pages/power-supply.js`](press/pages/power-supply.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
