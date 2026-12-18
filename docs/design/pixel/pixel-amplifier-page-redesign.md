# PIXEL PRESS · 功率放大器页面设计（`/amplifier`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/amplifier` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/amplifier.js`](press/pages/amplifier.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/amplifier` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/amplifier` |
| 注册表标题 | 功率放大器 |
| 页头标题 | 功率放大器 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_amplifier`（key `equipment`） |
| 数据来源 | ham_web_core::amplifier::{PA_CONCEPTS, PA_TIPS} · data/knowledge-i18n/{en,es}/amplifier.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（amplifier_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/amplifier.js`](press/pages/amplifier.js) · [`../modern/s9/src/pages/pg_amplifier.js`](../modern/s9/src/pages/pg_amplifier.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；5 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译（14 段在用；amplifier.json 的 PA_CLASSES 键未渲染）。末级台、5 张概念图、A / B 分组、四道边界与摘词是呈现派生，原文整句仍在各条里；图不标增益、瓦数、频率、效率百分比或测试条件。core 另有 PA_CLASSES（5 类 × 3 字段），产品页未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 条核心概念（术语 / 说明） / 4 条使用要点 / 末级功放台链路 3 站 + 三问（呈现派生） / 5 张概念图：链位 / 增益比例 / 压缩曲线 / 交调产物 / A·AB·C 类别尺（示意） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 9 条 | ham_web_core::amplifier::{PA_CONCEPTS, PA_TIPS} · data/knowledge-i18n/{en,es}/amplifier.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（amplifier_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / POWER AMPLIFIER |
| 主张（h1） | 功率放大器 |
| 副题 | 功率放大 · 线性度 · IMD |
| 导语 / 边界说明 | 只做末级速查：先认功放与增益（C1–C2），再用 1dB 压缩点与 IMD 两把尺读线性度（C3–C4），最后看 A / AB / C 的取舍（C5），并用四条要点守住模式、驻波、推动与散热。本页不接电台、不测功率、不选型号；整机指标属于 /transceiver，电源与供电属于 /power-supply，射频安全属于 /safety。 SCOPE本页只做末级速查；整机指标属于 /transceiver，电源与供电属于 /power… |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / NO INPUT · 只读 |
| 读法顺序 | A 认末级与增益 → B 读线性度 → C 选类别 · 守边界 |
| 页头右栏仪器 | 正文：「末级功放台 / FINAL STAGESCHEMATIC 低功率 RF 输入 末级 PA C1 天线 负载 Q1放大多少GAIN」；条目行（2 条）：输入 / 输出；注记：「输出 ÷ 输入功率，用 dB 表示；只画比例，不标增益值。」；正文：「Q2线性到哪COMP / IMD」；条目行（2 条）：压缩点 / IMD；注记：「压缩点看线性上限，IMD 看交调产物；只画方向，不标 dB 值。」；正文：「Q3效率多高CLASS A 线性最好 AB 折中 C 仅限 FM / CW」；注记：「线性效率线性 ↓ · 效率 ↑」；注记：「线性 ↓、效率 ↑；C 类仅限 FM / CW。不标效率百分比。」；注记：「只画链路位置与相对关系；不标增益、瓦数、频率、效率百分比或测试条件。」 |

本页由 3 个结构块组成，主要面板：01 核心概念 / CONCEPTS、02 使用要点 / OPERATING LIMITS。

**自由区块（无面板外壳）**
- 读数（4 项）：核心概念 个 / 使用要点 条 / 原文 段 / 外壳条目 条

**01 核心概念 / CONCEPTS** · 5 条 · 2 + 3 分组 · 原文照录
- 正文：「五个概念按「放大链 → 线性度」两段读：01–02 是末级与增益（放大什么、放大多少），03–05 是 1dB 压缩点、IMD 与工作类别（线性到哪、效率多高）。每张卡只保留一条原文整句与一句摘词；图只画关系，不标读数。」
- 正文：「A · 放大链 AMPLIFY 2 条 末级 · 增益」
- 卡片（2 张）：功率放大器 / 增益 Gain
- 正文：「B · 线性度与类别 LINEARITY & CLASS 3 条 压缩 · 交调 · 类别」
- 卡片（3 张）：1dB 压缩点 / 互调失真 IMD / 工作类别
- 注记：「5 条术语与说明逐字照录 ham_web_core::amplifier::PA_CONCEPTS；A / B 两组按「放大链 / 线性度与类别」分组，组内顺序照 core。末级功放台、5 张概念图、2 + 3 分组与摘词是呈现派生，原文整句仍在各条里。core 另有 PA_C…」

**02 使用要点 / OPERATING LIMITS** · 4 条 · 模式 → 驻波 → 推动 → 散热 · 原文照录
- 正文：「四条要点是四道边界：信号侧先保线性，天线侧先保匹配，驱动不过量，热与电留余量。卡片只摘关键词，整句保留在卡底；不补型号、功率档、散热器尺寸或购买建议。」
- 正文：「01信号 · 线性 02天线 · 匹配 03驱动 · 不过量 04热与电 · 余量」
- 正文：「01 模式 信号边界 线性不好 → 邻道干扰 SSB / 数字模式频谱扩展邻道 SSB / 数字模式要求功放线性好，避免频谱扩展干扰邻道。 02 驻波 天线边界 先调天线，再上功率 驻波驻波保护天线 驻波过高会损坏功放，须配驻波保护或先调好天线。 03 推动 驱动边界 推动过大…」
- 注记：「4 条逐字照录 ham_web_core::amplifier::PA_TIPS；短名（模式 / 驻波 / 推动 / 散热）、边界标签与 chips 都从原句截词，不改写原句。本页不列具体机型、功率、价格或散热方案。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_amplifier`（[pg_amplifier.js](../modern/s9/src/pages/pg_amplifier.js)）；对应重设计文档 [`s9-amplifier-page-redesign.md`](../modern/s9-amplifier-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「两张平铺文本卡」改成一座末级功放台（FINAL-STAGE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（amplifier_data_populated 断言：概念 ≥ 4 / 要点非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/amplifier` 条目为 `custom: true`，页面文件 [`press/pages/amplifier.js`](press/pages/amplifier.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
