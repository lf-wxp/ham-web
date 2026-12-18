# PIXEL PRESS · 天线分析仪与史密斯圆图页面设计（`/antenna-analyzer`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/antenna-analyzer` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/antenna-analyzer.js`](press/pages/antenna-analyzer.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/antenna-analyzer` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/antenna-analyzer` |
| 注册表标题 | 天线分析仪 |
| 页头标题 | 天线分析仪与史密斯圆图 |
| 分组 / 签名 | 传播与设备 / `tools` |
| 现代风页面板 | `pg_antenna_analyzer`（key `equipment`） |
| 数据来源 | ham_web_core::antenna_analyzer::{ANALYZER_TOOLS, SMITH_CONCEPTS, ANALYZER_USES, ANALYZER_TIPS} · data/knowledge-i18n/{en,es}/antenna_analyzer.json · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（analyzer_data_populated 断言：3 工具 / 4 概念 / 4 应用 / 4 要点）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/antenna-analyzer.js`](press/pages/antenna-analyzer.js) · [`../modern/s9/src/pages/pg_antenna_analyzer.js`](../modern/s9/src/pages/pg_antenna_analyzer.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；工具、概念、应用与要点逐字照录 core，中文经知识库词典翻译（28 条，NanoVNA 不译）。圆图几何、仪器卡、选型条、扫频图与四张要点小图是呈现派生，原文整句仍在各条里；示意图不标测量阻抗、驻波读数或仪器型号参数。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 种测量工具（名称 / 类型 / 说明） / 4 条史密斯圆图概念（术语 + 说明） / 4 条测量应用（名称 + 说明） / 4 条使用要点 / 史密斯盘与全圆图（呈现派生） / 扫频示意（呈现派生） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::antenna_analyzer::{ANALYZER_TOOLS, SMITH_CONCEPTS, ANALYZER_USES, ANALYZER_TIPS} · data/knowledge-i18n/{en,es}/antenna_analyzer.json · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（analyzer_data_populated 断言：3 工具 / 4 概念 / 4 应用 / 4 要点）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ANTENNAS / ANALYZER |
| 主张（h1） | 天线分析仪与史密斯圆图 |
| 副题 | NanoVNA · 阻抗测量 · 驻波比判断 |
| 导语 / 边界说明 | 只读速查：先用三类仪器拿到读数，再在圆图上读匹配，最后用扫频找谐振、量带宽、判阻抗性质并验证馈线。页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加。 SCOPE只读速查 · 不含仪器型号参数、校准流程细节、扫频数据或匹配计算；圆图与扫频图是示意，不是测量结果。 3 工具 · 4 概念 · 4 应用 · 4 要点 · 29 段原文 |
| 标签行 | STATIC · 编译期 / SIG · TOOLS / NO INPUT · 只读 |
| 读法顺序 | 01 选工具 → 02 读圆图 → 03 量天线 → 04 守条件 |
| 页头右栏仪器 | 正文：「史密斯盘 / SMITH CHART示意 · 非测量」；像素化 SVG 图形：「史密斯圆图小盘：圆内为复数阻抗映射，圆心对应 50Ω 与驻波比 1:1；同一等驻波圆上驻波比相同，离圆心越远驻波比越大；上半部分为感性 +jX，下半部分为容性 -jX。只画几何关系，不标测量阻抗或驻波读数。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「01史密斯圆图02圆心03等驻波圆04感性与容性」；注记：「只画 Γ 平面与四个概念的位置；不标测量阻抗、驻波读数或仪器型号。」 |

本页由 5 个结构块组成，主要面板：01 测量工具 / INSTRUMENTS、02 史密斯圆图 / SMITH CHART、03 测量应用 / MEASUREMENT、04 使用要点 / FIELD NOTES。

**自由区块（无面板外壳）**
- 读数（4 项）：测量工具 类 / 圆图概念 条 / 测量应用 条 / 使用要点 条

**01 测量工具 / INSTRUMENTS** · 3 类 · 三种测量位置 · 原文照录
- 正文：「三类工具不是同一种测量：VNA 看 S11 与全参数，天分仪扫驻波与谐振，驻波表串在馈线里看正反向功率。卡片下方的「选型」只把原文用途压成一句提示。」
- 正文：「01 矢量网络分析仪 VNA」
- 小标题：NanoVNA
- 正文：「低成本便携 VNA，测 S11、驻波比、阻抗、史密斯圆图，DIY 时代标配。」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「原文读数S11 / 驻波比 / 阻抗 / 史密斯圆图 选型看阻抗与圆图 02 驻波比/阻抗分析 ANALYZER」
- 小标题：天分仪（Antenna Analyzer）
- 正文：「手持专用仪表，扫描天线驻波比与谐振频率，操作简单。」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「原文读数驻波比 / 谐振频率 选型只扫驻波与谐振 03 驻波比测量 SWR METER」
- 小标题：驻波表 SWR Meter
- 正文：「串接馈线测量正反向功率，实时监视匹配状态。」
- 像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「原文读数正反向功率 / 匹配状态 选型在线监视匹配」
- 正文：「SELECT看阻抗与圆图 → NanoVNA；只扫驻波与谐振 → 天分仪；在线监视匹配 → 驻波表。呈现派生 · 只摘原文用途」
- 注记：「3 行 × 3 字段逐字照录 ham_web_core::antenna_analyzer::ANALYZER_TOOLS；VNA / ANALYZER / SWR METER、「原文读数」与「选型」是呈现派生，不补型号、价格或测量精度。」

**02 史密斯圆图 / SMITH CHART** · 4 条概念 · Γ 平面几何示意 · 原文照录
- 正文：「圆图把复数阻抗映射到一个圆内：先看圆心（50Ω / 1:1），再看离圆心的距离（等驻波圆），最后看在上半还是下半（±jX）。四个编号与图上标记一一对应。」
- 正文：「Γ 平面 / SMITH CHART示意 · 非测量」
- 像素化 SVG 图形：「史密斯圆图示意：圆内为复数阻抗映射，圆心对应 50Ω 与驻波比 1:1；同一等驻波圆上驻波比相同，离圆心越远驻波比越大；上半部分为感性 +jX，下半部分为容性 -jX。圆图只画几何关系，不标测量阻抗或驻波读数。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 正文：「01史密斯圆图02圆心03等驻波圆04感性与容性」
- 注记：「圆图是 Γ 平面几何示意；01–04 标记对应右侧四条原文，不标测量阻抗或驻波读数。」
- 条目行（4 条）：史密斯圆图 / 圆心 / 等驻波圆 / 感性与容性
- 注记：「4 条术语与说明逐字照录 ham_web_core::antenna_analyzer::SMITH_CONCEPTS；等电阻圆、等电抗弧与等驻波圆只是 Γ 平面几何，01–04 标记、短语与读法顺序是呈现派生，不新增阻抗点或驻波数值。」

**03 测量应用 / MEASUREMENT** · 4 条 · 扫频与单点测量 · 原文照录
- 正文：「扫频回答「谐振在哪、带宽多宽」，单点测量回答「偏感还是偏容」「馈线是否可信」。左侧只画谐振点与 ≤ 2:1 带宽的关系，右侧四条是原文。」
- 正文：「扫频 / SWEEP示意 · 非测量」
- 像素化 SVG 图形：「扫频示意图：横轴频率、纵轴驻波比；曲线最低点为谐振点，驻波比 2:1 以下的一段为可用带宽。示意图不标频率与驻波读数，不是测量结果。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「扫频曲线 谐振点 · 最低处 SWR ≤ 2:1 · 带宽」
- 注记：「只画「最低处是谐振、≤ 2:1 的范围是带宽」的关系；不标频率与驻波读数。」
- 条目行（4 条）：找谐振点 / 看带宽 / 判阻抗性质 / 验证馈线
- 注记：「4 条名称与说明逐字照录 ham_web_core::antenna_analyzer::ANALYZER_USES；「扫描 → 最低点」「≤ 2:1 的范围」「偏感 / 偏容 → 补偿」「已知负载 → 损耗 / 电气长度」只摘原文动作，不补扫频参数、补偿元件值或馈线型号。」

**04 使用要点 / FIELD NOTES** · 4 条 · 测量条件 · 原文照录
- 正文：「四条都是让读数可信的条件：先做 SOL 校准，天线远离金属与人，动过振子就复扫，VNA 输出低时选合适带宽。短标签从原文摘出，整句在行内。」
- 条目行（4 条）：先校准 / 远离金属 / 边调边扫 / 选带宽
- 注记：「4 条逐字照录 ham_web_core::antenna_analyzer::ANALYZER_TIPS；01–04、四条短标签与四张小图是呈现派生，不补校准步骤、剪切长度或仪器参数。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_antenna_analyzer`（[pg_antenna_analyzer.js](../modern/s9/src/pages/pg_antenna_analyzer.js)）；对应重设计文档 [`s9-antenna-analyzer-page-redesign.md`](../modern/s9-antenna-analyzer-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张工具表 + 三组等权文本」改成一座分析仪测量台（ANALYZER BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（analyzer_data_populated 断言：3 工具 / 4 概念 / 4 应用 / 4 要点）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/antenna-analyzer` 条目为 `custom: true`，页面文件 [`press/pages/antenna-analyzer.js`](press/pages/antenna-analyzer.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
