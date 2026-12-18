# PIXEL PRESS · 频率功率合规页面设计（`/compliance`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/compliance` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/compliance.js`](press/pages/compliance.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/compliance` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/compliance` |
| 注册表标题 | 频率功率合规 |
| 页头标题 | 频率功率合规 |
| 分组 / 签名 | 工具与实时 / `read` |
| 现代风页面板 | `pg_compliance`（key `toolCalc`） |
| 数据来源 | ham_web_core::license_compliance::{check, Class, Compliance, LawRef} · license_classes::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W, VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ} · bands::{BANDS, Usage, parse_range_mhz} · frequencies::band_of_opt · radio_law::law · data/i18n/{zh,en,es}/radio.json（12 条 radio.compliance-*） |
| 可得状态 | 编译期静态规则 · 本地即时判定；无加载 / 错误 / 空态 |
| 空态策略 | 输入为空、0、负数或非数字时只给固定错误句；结果区不显示波段 / 功率 / 协调 / 法条 |
| 页面实现 | [`press/pages/compliance.js`](press/pages/compliance.js) · [`../modern/s9/src/pages/pg_compliance.js`](../modern/s9/src/pages/pg_compliance.js) 的像素风重排 |

> 口径：判定在本机完成：频率划分来自 bands::BANDS，类别功率上限来自 license_classes，法条只给 /radio-law 的原文锚点链接；不写 URL / 不落盘 / 不发请求。类别选择与频率输入是唯一用户动作；结果随输入实时重算，没有「查询」按钮。页尾自测 / 相关主题未登记，站内搜索只有页面入口，ProvenanceNote 未挂载。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | A / B / C 三类操作证 / 频率（MHz） / 命中的业余业务划分（范围 / 使用状态 / 常用波段） / 类别权限与功率上限 / ITU 脚注 e.i.r.p. 上限 / 频率协调判定 / 法条引用第 30 / 15 / 32 条 | ham_web_core::license_compliance::{check, Class, Compliance, LawRef} · license_classes::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W, VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ} · bands::{BANDS, Usage, parse_range_mhz} · frequencies::band_of_opt · radio_law::law · data/i18n/{zh,en,es}/radio.json（12 条 radio.compliance-*） | 编译期静态规则 · 本地即时判定；无加载 / 错误 / 空态 |
| 空态策略 | 输入为空、0、负数或非数字时只给固定错误句；结果区不显示波段 / 功率 / 协调 / 法条 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | CALC / CLASS × FREQUENCY |
| 主张（h1） | 频率功率合规 |
| 副题 | 按操作证类别核对频率可用性与功率上限 |
| 导语 / 边界说明 | 只回答一个问题：持 A / B / C 类操作证，在某个频率能不能发射、最多多少瓦。判定在本机完成：频率划分来自 bands::BANDS 的业余业务条目，类别功率上限来自 license_classes，法条只给 /radio-law 的原文锚点链接。 SCOPE本页只做合规判定：操作证怎么考属于 /license，类别权限速查属于 /license-classes，频段划分属于 /bands，法规原文属于 /radio-law；不… |
| 标签行 | LOCAL · 本地判定 / SIG · TOOLS / NO WRITE · 不写存档 |
| 读法顺序 | 01 选类别 → 02 输频率 → 03 读判定 → 04 查法条 |
| 页头右栏仪器 | 正文：「判定台 / BENCHSCHEMATIC · 示意」；像素化 SVG 图形：「判定台示意：操作证类别与频率两项输入进入本地判定，输出可用性或不可用，并给出功率上限、频率协调与法条引用；只画判定流向，不预置频率或功率读数。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「类别 频率 判定 结果 · 依据」；注记：「只画数据流向：类别与频率进入 check()，输出可用性、功率、协调与法条；本板不预置频率或功率读数。」 |

本页由 5 个结构块组成，主要面板：01 设置台 / SETUP、02 判定台 / VERDICT、03 判定口径 / RULE BASIS、04 法条出口 / LAW REFS。

**自由区块（无面板外壳）**
- 读数（4 项）：3 / 2 / 4 / 3

**01 设置台 / SETUP** · 2 项输入 · 判定随输入实时重算
- 正文：「两个输入决定结论：类别决定权限与功率档位，频率决定命中的业余划分。判定随输入即时重算，没有「查询」按钮，也不写 URL 或存档。产品初值是 A 类 · 145.0 MHz；本板固定演示这一组，其余分支见 02。」
- 正文：「操作证类别 / CLASSRADIOGROUP · 单选」
- 条目行（3 条）：A 类 / B 类 / C 类
- 注记：「A 类自 30 MHz 起至 3000 MHz；B / C 类不受类别频率限制，但频率仍须落在业余业务划分内。」
- 正文：「频率（MHz）」
- 注记：「DECIMAL」
- 正文：「MHz 输入频率，例如 7.074 或 145.5」
- 注记：「设计板只展示 145.0 MHz 的判定快照；输入与重算由产品页承担。输入无效（空、0、负数、非数字）时只给固定错误句，不沿用上一次结果。」
- 条目行（5 条）：输入 / 命中划分 / 类别权限 / 功率上限 等 5 项
- 注记：「类别与频率的控件形态照录页面的 RadioGroup + NumberField；设计板固定演示 A 类 · 145.0 MHz，输入框为只读快照。判定链只把 02 的结果拆成五步，不是新的计算。」

**02 判定台 / VERDICT** · 主态 + 4 张分支回执 · 四种结论
- 正文：「先给主态：A 类在 145.0 MHz 可用，功率上限 25 W，无需协调。其余四类回执（脚注、类别无权、不在频段、输入无效）并列在下方，避免把失败分支埋在一条错误行里。」
- 正文：「CASE 01 主态 A × 145.0 MHz 可用 USABLE 波段：2m · 144-146MHz · 使用状态：唯一主要」
- 条目行（2 条）：POWER 功率上限 ≤ 25 W / COORD 无需频率协调
- 正文：「《业余无线电台管理办法》第30条」
- 注记：「A 类落在 30–3000 MHz 内；2m 是唯一主要，不与其它业务共用主要地位。」
- 条目行（4 条）：A 类 / 2m / ≤25 W / 无需
- 卡片（4 张）：为什么可用 / 为什么是 25 W / 为什么不协调 / 本页不判断
- 正文：「分支回执 / BRANCH RECEIPTS 示意样本 · 非业务读数」
- 卡片（4 张）：波段：60m · 5.3515-5.3665MHz · 使用状态：次要 / 波段：20m · 14-14.25MHz · 使用状态：专用 / 该频率不在业余业务频段内 / 请输入有效的频率（MHz）
- 注记：「主态与分支的每一行读数都照录 radio.compliance-* 模板填空后的原文；「不在频段」「输入无效」是卡片标签，产品正文分别是下方整句与 role="alert" 的固定错误句。分支卡只画四种回执，不新增查询按钮、历史记录或收藏。」

**03 判定口径 / RULE BASIS** · 3 组常量 · 不复制法规原文
- 正文：「判定只依赖三组常量：类别上限、使用状态与协调、ITU 脚注。这里把常量摊开，方便核对 02 的每个数；不复制法规原文，也不新增规则。类别权限速查在 /license-classes，频段全表在 /bands。」
- 正文：「类别上限 / CLASS LIMITS3 类 · 30MHz 分界」
- 表格（5 列 × 3 行）：表头 类别 / 频率范围 / < 30 MHz / ≥ 30 MHz / 备注；样例行 A 类 / 30–3000 MHz / 不可用 / ≤ 25 W / 30 MHz 以下与 3000 MHz 以上都无权使用 / B 类 / 不受类别频率限制 / ≤ 15 W / ≤ 25 W / 仍须落在业余业务划分内
- 注记：「A 类的 30–3000 MHz 两端都含；B / C 类不受类别频率限制，但仍须先命中业余划分。表格里的「不可用」只指类别权限，不代表频率不在业余频段内。」
- 正文：「使用状态 → 协调 / 法条4 种 · 第 30 / 15 / 32 条」
- 表格（3 列 × 4 行）：表头 使用状态 / 协调 / 引用法条；样例行 专用 / 无需 / 第30条 / 唯一主要 / 无需 / 第30条
- 注记：「「主要」指与其他业务共同划分为主要业务；「次要」另受第 32 条约束，不得干扰主要业务。专用与唯一主要只引第 30 条。」
- 正文：「ITU 脚注上限 / EIRP CAPS2 条 · 与类别上限取较小者 2200 m5.67A 0.1357–0.1378 MHz 1 W e.i.r.p.」
- 注记：「A 类不可用（低于 30 MHz）；B / C 类与类别上限取较小者。」
- 正文：「60 m5.133B 5.3515–5.3665 MHz 15 W e.i.r.p.」
- 注记：「B 类本已 ≤15 W；C 类从 1000 W 取到 15 W。」
- 注记：「脚注给的是 e.i.r.p.，本页按 0 dBi 折算成发射功率；天线有增益时实际可用的发射功率更低。」
- 注记：「类别上限逐字对应 license_classes::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W, VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ}；使用状态与法条对应 license_compl…」

**04 法条出口 / LAW REFS** · 3 条 · /radio-law 原文锚点
- 正文：「本页只引用三条法条，链接到 /radio-law 的原文锚点。书名保持法规原文（不译），条号走界面词典；本页不摘录条文，也不把法条改写成结论。」
- 卡片（3 张）：类别频率与功率上限 / 频率协调 / 次要业务保护
- 注记：「链接文字是 law(ref)?.title + knowledge.radio-law-article-n 拼出的原文，如「《业余无线电台管理办法》第30条」；产品 href 指向 /radio-law#办法-30。设计板转到 pg_radio_law，锚点值保留在 data-…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_compliance`（[pg_compliance.js](../modern/s9/src/pages/pg_compliance.js)）；对应重设计文档 [`s9-compliance-page-redesign.md`](../modern/s9-compliance-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张输入卡 + 一张结果卡」改成一座判定台（CLEARANCE BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：输入为空、0、负数或非数字时只给固定错误句；结果区不显示波段 / 功率 / 协调 / 法条

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/compliance` 条目为 `custom: true`，页面文件 [`press/pages/compliance.js`](press/pages/compliance.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
