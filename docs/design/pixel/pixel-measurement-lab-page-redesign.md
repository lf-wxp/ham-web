# PIXEL PRESS · 测量实验室页面设计（`/measurement-lab`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/measurement-lab` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/measurement-lab.js`](press/pages/measurement-lab.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/measurement-lab` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/measurement-lab` |
| 注册表标题 | 测量实验室 |
| 页头标题 | 测量实验室 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_measurement_lab`（key `equipment`） |
| 数据来源 | ham_web_core::meters::{SOLT_STEPS, SWR_PITFALLS, swr_at_antenna} · data/i18n/{en,es}/measurement.json · data/knowledge-i18n/{en,es}/meters.json · core::search |
| 可得状态 | 编译期静态数据 + 本地公式 · 本地可得；滑杆与 SOLT 步进只在本页内存 |
| 空态策略 | 常量恒非空（meters_data_populated / pitfalls_and_solt_steps_are_populated 断言）；掩盖曲线由本地公式计算；本页无加载 / 错误态；页尾 0 块是未登记，不是空态错误 |
| 页面实现 | [`press/pages/measurement-lab.js`](press/pages/measurement-lab.js) · [`../modern/s9/src/pages/pg_measurement_lab.js`](../modern/s9/src/pages/pg_measurement_lab.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；4 步 SOLT 与 5 条陷阱逐字照录 core，中文经知识库词典翻译（18 段，meters.json）。界面文案 17 条走 measurement.json。实验台、掩盖曲线、刻度注记、方向性下限尺、SOLT 字形与陷阱分类是呈现派生，原文整句仍在各条里；示意图不标功率、频率或电缆型号。滑杆只改本页损耗值，SOLT 只在本页切步，不写进度。页尾自测 / 相关主题未登记；站内搜索已收录标题与 5 条陷阱，共 6 条。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 2 段本地交互（损耗滑块 / SOLT 步进） / 4 步 SOLT（标题 / 说明） / 5 条读数陷阱（标题 / 说明） / 实验台 / 掩盖曲线 / 方向性下限尺（呈现派生） / 站内搜索 6 条（标题 + 5 条陷阱） / 页尾：自测 0 题 / 相关主题 0 条 / 无溯源 | ham_web_core::meters::{SOLT_STEPS, SWR_PITFALLS, swr_at_antenna} · data/i18n/{en,es}/measurement.json · data/knowledge-i18n/{en,es}/meters.json · core::search | 编译期静态数据 + 本地公式 · 本地可得；滑杆与 SOLT 步进只在本页内存 |
| 空态策略 | 常量恒非空（meters_data_populated / pitfalls_and_solt_steps_are_populated 断言）；掩盖曲线由本地公式计算；本页无加载 / 错误态；页尾 0 块是未登记，不是空态错误 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MEASUREMENT LAB / ERROR BENCH |
| 主张（h1） | 测量实验室 |
| 副题 | 驻波与功率读数的误差从哪来 —— 动手调一调 |
| 导语 / 边界说明 | 一台驻波表、一段馈线、一支天线：表头读数为什么会比天线端低？SOLT 校准又在消除什么？本页用两次实验和一本陷阱手册回答，滑杆与「下一步」都只在浏览器里计算。 SCOPE只解释读数误差与校准流程；仪表用途速查属于 /meters，VNA 参数与测量对象属于 /vna，匹配与馈线属于 /feedline，计算器属于 /tools。 2 台演示 · 4 件校准 · 5 条陷阱 · 18 段原文 |
| 标签行 | INTERACTIVE · 本地计算 / SIG · TOOLS / NO STORAGE · 不落盘 |
| 读法顺序 | 01 调损耗 → 02 走校准 → 03 查陷阱 |
| 页头右栏仪器 | 正文：「实验台 / BENCHSCHEMATIC · 示意」；像素化 SVG 图形：「实验台示意：电台经驻波表与馈线接天线；正向波到天线，反射波回程被馈线损耗衰减，所以表头读到 3.0 时天线端约 3.6；只画路径，不标功率或频率。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「正向 反射 · 回程被衰减」；条目行（2 条）：3.0 : 1 / 3.6 : 1；注记：「默认态：0.5 dB 单程损耗；只画信号路径与默认读数，不标功率、频率或电缆型号。」 |

本页由 4 个结构块组成，主要面板：01 馈线台 / MASK BENCH、02 校准台 / SOLT GATE、03 陷阱手册 / PITFALL INDEX。

**自由区块（无面板外壳）**
- 读数（4 项）：交互演示 台 / 校准标准件 件 / 读数陷阱 条 / 知识库原文 段

**01 馈线台 / MASK BENCH** · 交互演示 A · 表头 3:1 · 损耗 0.2–3.0 dB
- 正文：「表头读到的永远是不高于真实值的数：馈线损耗同时衰减了反射波。拖动损耗，看曲线如何偏离对角线。」
- 正文：「馈线单程损耗ONE-WAY LOSS 0.5dB默认」
- 图示 / 图形：「馈线单程损耗滑块示意：当前 0.5 dB，范围 0.2 到 3.0 dB，步进 0.1。」
- 注记：「拖动 0.2 – 3.0 dB，曲线与读数即时更新；步进 0.1 dB。」
- 正文：「表头读到 3.0 : 1 时，天线端约 3.6 : 1 0.5 dB3.6 : 11.0 dB4.4 : 12.0 dB8.6 : 1」
- 注记：「同一表头 3:1 在三个损耗位上的反推值；拖动滑块只改一个损耗值。」
- 正文：「掩盖曲线 / MASKSCHEMATIC · 示意」
- 像素化 SVG 图形：「驻波掩盖曲线示意：横轴表头读数 1 到 6，纵轴天线端真实驻波 1 到 12；绿色虚线是无损对角线，金色实线是 0.5 dB 单程损耗；表头 3.0 时曲线落在约 3.6。只画形态，不是测量结果。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「表头 = 真实（无损） 0.5 dB 损耗 3.0 → 3.6」
- 注记：「曲线只表达「损耗把读数拉低」的形态；纵轴在 12:1 截断，数值由 swr_at_antenna(表头, 损耗) 换算。」
- 正文：「另一个方向的误差 / DIRECTIVITY FLOOR20 dB」
- 图示 / 图形：「方向性下限示意：普通驻波表约 20 dB，约 1.2 比 1 以下的读数不可信；比例尺从 1.0 到 3.0。」
- 正文：「另一个方向的误差来自方向性：普通驻波表约 20 dB，约 1.2 : 1 以下的读数不可信。」
- 注记：「演示 A 的滑杆范围、默认值、固定读句与方向性说明逐字照录 measurement.{line-loss, meter-vs-true, swr-demo-hint, directivity-note}；曲线、刻度注记、实验台与方向性尺只服务扫读，数学仍由 ham_web_co…」

**02 校准台 / SOLT GATE** · 交互演示 B · 4 件套 · 当前 01 / 04
- 正文：「校准是测量的前提：不校准，读到的 S 参数里混着线缆与仪器的误差。」
- 范围 / 筛选：S短路 Short（当前） / O开路 Open / L负载 Load / T直通 Thru
- 正文：「STEP 01 / 04」
- 小标题：短路 Short
- 正文：「SHORT 标准短路件：定标反射系数 -1 的参考点，与开路件一起解出源匹配与反射跟踪误差。 定标反射系数 -1 的参考点」
- 注记：「下一步按 S → O → L → T 循环」
- 操作：下一步
- 注记：「SOLT 四步的标题与说明逐字照录 ham_web_core::meters::SOLT_STEPS；字母、字形、step 号与读法键只重排原文里的词。设计板静态展示第 01 步，产品页每次只显示当前步的整段说明，点「下一步」循环。」

**03 陷阱手册 / PITFALL INDEX** · 5 条 · 原文照录
- 正文：「五条陷阱来自原文：每条先给读数症状，再给为什么会这样；颜色只分区，不表示严重程度。」
- 条目行（5 条）：驻波 1:1 ≠ 好天线 / 长馈线让表头读数「更好看」 / 方向性不足，小驻波读不出 / SSB 的功率读数随话音跳 等 5 项
- 注记：「5 条标题与说明逐字照录 ham_web_core::meters::SWR_PITFALLS；说明里的 **匹配** 是 core 原文的强调标记，这里按粗体渲染，数据不改；分类词（匹配 / 馈线 / 方向性 / 功率 / 场强）只摘原文里的词。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_measurement_lab`（[pg_measurement_lab.js](../modern/s9/src/pages/pg_measurement_lab.js)）；对应重设计文档 [`s9-measurement-lab-page-redesign.md`](../modern/s9-measurement-lab-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三张等权卡片」改成一座误差实验台（ERROR BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（meters_data_populated / pitfalls_and_solt_steps_are_populated 断言）；掩盖曲线由本地公式计算；本页无加载 / 错误态；页尾 0 块是未登记，不是空态错误

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/measurement-lab` 条目为 `custom: true`，页面文件 [`press/pages/measurement-lab.js`](press/pages/measurement-lab.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
