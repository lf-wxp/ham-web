# PIXEL PRESS · CW 操作页面设计（`/cw-operating`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/cw-operating` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/cw-operating.js`](press/pages/cw-operating.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/cw-operating` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/cw-operating` |
| 注册表标题 | CW 操作（等幅波） |
| 页头标题 | CW 操作 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_cw_operating`（key `reference`） |
| 数据来源 | ham_web_core::cw_op::{CW_ABBREVIATIONS, CW_TIPS} · TopicQuiz · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（测试断言 ≥6 条缩语 / 要点非空）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/cw-operating.js`](press/pages/cw-operating.js) · [`../modern/s9/src/pages/pg_cw_operating.js`](../modern/s9/src/pages/pg_cw_operating.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；缩语与要点按 core 原文展示，中文经知识库词典翻译；阶段分组只影响排列，不新增数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 10 条 CW 缩语 / 4 条操作要点 / 4 个通联阶段（呈现分组） / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::cw_op::{CW_ABBREVIATIONS, CW_TIPS} · TopicQuiz · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（测试断言 ≥6 条缩语 / 要点非空）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / CW OPERATING |
| 主张（h1） | CW 操作 |
| 副题 | 常用缩语 · 操作礼仪 |
| 导语 / 边界说明 | 按一次通联的顺序读：发前检查 → 呼叫 → 交替与报告 → 收尾。点划与听抄归 莫尔斯电码，信号报告归 RST；本页只收 CW 通联用语与习惯。 键控包络 · 装饰，不对应字符 10 条缩语 · 4 条要点 · 4 个阶段 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |
| 页头右栏仪器 | 注记：「键控包络 · 装饰，不对应字符」 |

本页由 1 个结构块组成，主要面板：通联四拍 / QSO FOUR BEATS。

**通联四拍 / QSO FOUR BEATS** · 4 个阶段 · 10 条缩语 · 4 条要点
- 正文：「按常见顺序排列，不是固定脚本；实际节奏以双方抄收为准。」
- 注记：「呈现分组 · 非数据字段」
- 卡片（4 张）：QRL? 发前检查 / CQ 呼叫 / K 交替与报告 / 73 收尾
- 注记：「QRL? 属于 Q 简语；88 仅用于女士；SK 另有 silent key 含义 —— 三处括注均按 core 原文保留。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_cw_operating`（[pg_cw_operating.js](../modern/s9/src/pages/pg_cw_operating.js)）；对应重设计文档 [`s9-cw-operating-page-redesign.md`](../modern/s9-cw-operating-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`01` 的依据保持。

> 现代风参考要点：把「一张通用两列表格 + 四条独立要点」改成一座四拍通联清单（QSO FOUR BEATS）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（测试断言 ≥6 条缩语 / 要点非空）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/cw-operating` 条目为 `custom: true`，页面文件 [`press/pages/cw-operating.js`](press/pages/cw-operating.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
