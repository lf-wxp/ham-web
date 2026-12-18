# PIXEL PRESS · 线材与连接器页面设计（`/connectors`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/connectors` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/connectors.js`](press/pages/connectors.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/connectors` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/connectors` |
| 注册表标题 | 线材与连接器 |
| 页头标题 | 线材与连接器 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_connectors`（key `equipment`） |
| 数据来源 | ham_web_core::connectors::{CONNECTORS, CABLES, SELECTION_TIPS, INSTALL_TIPS, FAULTS} · data/knowledge-i18n/{en,es}/connectors.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（connector_and_cable_data_populated / every_connector_states_its_impedance / waterproofing_is_covered 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/connectors.js`](press/pages/connectors.js) · [`../modern/s9/src/pages/pg_connectors.js`](../modern/s9/src/pages/pg_connectors.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；9 种接头、7 种电缆与 16 条要点逐字照录 core，中文经知识库词典翻译。阻抗分组、按频率上限排序、上限条、外径条、工艺键与排查顺序是呈现派生，原文整句仍在各条里。RCA 是反例条目，不画上限条；损耗与速度因子数值属于 /feedline，本页不引用。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 9 种接头（型号 / 阻抗与频率上限 / 特点与用途） / 7 种电缆（型号 / 结构与屏蔽 / 选型建议） / 6 条连接器选型要点 / 5 条安装与防水要点 / 5 条常见故障与排查 / 8 条频率上限读数（原文摘录） / 5 条外径读数（原文摘录） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::connectors::{CONNECTORS, CABLES, SELECTION_TIPS, INSTALL_TIPS, FAULTS} · data/knowledge-i18n/{en,es}/connectors.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（connector_and_cable_data_populated / every_connector_states_its_impedance / waterproofing_is_covered 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / CONNECTORS |
| 主张（h1） | 线材与连接器 |
| 副题 | 电缆选型 · 射频连接器 · 安装与故障 |
| 导语 / 边界说明 | 只做静态速查：先按阻抗与频率上限选 9 种接头，再按结构配 7 种电缆，最后照 6 条选型、5 步安装与 5 条故障排查收口。页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加；/feedline 的损耗与速度因子不在本页，/tools#feedline-loss 的计算器也不在本页。 9 接头 · 7 电缆 · 16 条工艺 · 64 段原文 |
| 标签行 | STATIC · 编译期 / SIG · READ / 50 Ω / 75 Ω |
| 读法顺序 | 01 选接头 → 02 配电缆 → 03 做工艺 → 04 查故障 |
| 页头右栏仪器 | 正文：「接头剖面 / CROSS-SECTIONCOAX」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「中心针 介质 屏蔽 / 压接 外护套 防水端面」；注记：「示意：同轴接头剖面；中心针、介质、屏蔽与外护套的相对位置，尺寸与比例不按实物；防水端面与压接点是 03 的两处重点。」；正文：「INSTALL 5 01焊接02屏蔽03防水04弯曲05复测」 |

本页由 5 个结构块组成，主要面板：01 接头册 / CONNECTOR ATLAS、02 电缆册 / CABLE REEL、03 工艺台 / WORKMANSHIP、04 故障台 / FAULT DESK。

**自由区块（无面板外壳）**
- 读数（4 项）：9 / 7 / 16 / 3

**01 接头册 / CONNECTOR ATLAS** · 9 种 · 3 组 · 原文照录
- 正文：「50 Ω · 射频接头 RF · 50 Ω 7 种」
- 注记：「组内按上限升序」
- 正文：「型号 / 原文规格频率上限 · 0.3–18 GHz（对数）」
- 条目行（7 条）：PL-259 / SO-239（UHF 接头） / BNC / SMB / 7/16 DIN 等 7 项
- 正文：「75 Ω · 视频接头 VIDEO · 75 Ω 1 种」
- 注记：「不能用于 50 Ω 发射系统」
- 正文：「型号 / 原文规格频率上限」
- 条目行（1 条）：F 型
- 正文：「非射频 · 反例 NOT RF 1 种」
- 注记：「不画上限条」
- 正文：「型号 / 原文规格频率上限」
- 条目行（1 条）：RCA / 音视频插头
- 注记：「9 种按阻抗分 3 组：50Ω 射频 7、75Ω 视频 1、非射频 1；组内按原文频率上限升序，编号是本板顺序，不是 core 源序号。上限条按 0.3–18 GHz 对数展开，只复述原文写出的上限；RCA 是反例条目，不画上限条。」

**02 电缆册 / CABLE REEL** · 7 种 · 3 组 · 原文照录
- 正文：「50 Ω 同轴 COAX · 50 Ω 5 种」
- 注记：「原文给出外径的 5 条」
- 正文：「型号 / 结构 / 选型外径 · 0–10 mm」
- 条目行（5 条）：RG-58 / RG-8X / RG-213 / RG-174 等 5 项
- 正文：「75 Ω 视频 COAX · 75 Ω 1 种」
- 注记：「不能与 50 Ω 发射系统混用」
- 正文：「型号 / 结构 / 选型阻抗 / 屏蔽」
- 条目行（1 条）：RG-59 / RG-6（75 Ω）
- 正文：「平衡馈线 BALANCED 1 种」
- 注记：「需配巴伦」
- 正文：「型号 / 结构 / 选型阻抗 / 介质」
- 条目行（1 条）：300 Ω 扁馈线 / 450 Ω 梯形线
- 注记：「7 种按阻抗分 3 组：50Ω 同轴 5、75Ω 视频 1、平衡 1；50Ω 组由型号归组，原文未逐行写阻抗。右侧外径条只复述原文写出的 5 个外径（5 / 6 / 10 / 2.5 / 10 mm），按 0–10 mm 线性；75Ω 与平衡线原文未给外径，改显屏蔽 / 介质。…」

**03 工艺台 / WORKMANSHIP** · 6 条选型 + 5 步安装 · 原文照录
- 注记：「A · 选型六问 / SELECT6 条 · 先定频率、位置与阻抗」
- 正文：「01 频率 HF · PL-259 / NVHF/UHF · N / BNC / SMA 按频率选：HF 用 PL-259 或 N 型；VHF/UHF 用 N、BNC 或 SMA —— 频率越高越要恒阻抗、屏蔽好的接头。 02 位置 室外 · N + 防水手台 / SDR · …」
- 注记：「B · 安装五步 / INSTALL5 步 · 从焊接到复测」
- 条目行（5 条）：焊接 / 屏蔽 / 防水 / 弯曲 等 5 项
- 注记：「选型六问与安装五步都按 core 源顺序；六个键（频率 / 位置 / 阻抗 / 转接 / 功率与尺寸 / 1/4 波长）与五个词（焊接 / 屏蔽 / 防水 / 弯曲 / 复测）只从原文摘出，整句仍逐字保留。屏蔽一步的 360° 环接与防水一步的自融胶带 + 热缩管是原文强调的两…」

**04 故障台 / FAULT DESK** · 4 故障 + 1 排查顺序 · 原文照录
- 卡片（4 张）：受潮进水 / 屏蔽破损 / 氧化 / 接头松动 / 中心针缩回 / 50 Ω 与 75 Ω 混用
- 正文：「DIAGNOSE ORDER 排查顺序 01 外观 氧化 · 进水 · 松动 02 万用表 通断 · 短路 03 驻波表 / 分析仪 上机复测 04 逐段定位 缩小范围 排查顺序：先看外观（氧化、进水、松动），再用万用表测通断与短路，最后用驻波表或天线分析仪逐段定位。」
- 注记：「4 条故障与 1 条排查顺序按 core 源顺序；症状词（受潮进水 / 屏蔽破损或氧化 / 接头松动、中心针缩回 / 50 Ω 与 75 Ω 混用）与「表现」只从原文摘出。排查顺序的四站（外观 → 万用表 → 驻波表或天线分析仪 → 逐段定位）由第 5 条原文的先后顺序拆出，不…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_connectors`（[pg_connectors.js](../modern/s9/src/pages/pg_connectors.js)）；对应重设计文档 [`s9-connectors-page-redesign.md`](../modern/s9-connectors-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「两张同权表 + 三段要点清单」改成一座连接工作台（CONNECTOR BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（connector_and_cable_data_populated / every_connector_states_its_impedance / waterproofing_is_covered 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/connectors` 条目为 `custom: true`，页面文件 [`press/pages/connectors.js`](press/pages/connectors.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
