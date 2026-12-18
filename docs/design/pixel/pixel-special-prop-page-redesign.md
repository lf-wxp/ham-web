# PIXEL PRESS · 特殊传播方式页面设计（`/special-prop`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/special-prop` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/special-prop.js`](press/pages/special-prop.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/special-prop` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/special-prop` |
| 注册表标题 | 特殊传播 |
| 页头标题 | 特殊传播方式 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_special_prop`（key `propagation`） |
| 数据来源 | ham_web_core::special_prop::SPECIAL_MODES · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言 ≥5 条）；本页无加载 / 错误态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/special-prop.js`](press/pages/special-prop.js) · [`../modern/s9/src/pages/pg_special_prop.js`](../modern/s9/src/pages/pg_special_prop.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；六条名称、原理与特点逐字照录 core，中文经知识库词典翻译。分层、编码、峰值标签、路径剖面与读法键是呈现派生，不新增传播数据。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 种特殊传播方式（名称 / 原理 / 特点） / 3 层路径分组（派生） / 6 张路径剖面（示意） / 自测 3 题（外壳） / 相关主题 4 条（外壳） | ham_web_core::special_prop::SPECIAL_MODES · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（单测断言 ≥5 条）；本页无加载 / 错误态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | PROPAGATION / SPECIAL PATHS |
| 主张（h1） | 特殊传播方式 |
| 副题 | EME · 流星余迹 · 极光 · 对流层散射 |
| 导语 / 边界说明 | 只做静态速查：六种非常规路径的名字、原理与判读特点。传播预测 / 极光 / EME 分别属于 /muf、/aurora、/eme；页尾「自测 3 题」与「相关主题」由路由外壳追加。 6 方式 · 3 层 · 18 段原文 2 · A1 A2 2 · B1 B2 2 · C1 C2 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「路径分层 / SECTION3 层」；条目行（3 条）：地外 / 电离层 / 对流层；注记：「自上而下 A → C；层序只表示意，不是高度读数。」 |

本页由 1 个结构块组成，主要面板：01 六条路径 / SIX PATHS。

**01 六条路径 / SIX PATHS** · 6 方式 · 3 层 · 原文照录
- 正文：「A」
- 小标题：地外
- 正文：「CIS-LUNAR 2 条 月球反射 · 卫星中继」
- 卡片（2 张）：A1 EME 月面反射 EARTH–MOON–EARTH / A2 卫星转发 SATELLITE RELAY
- 正文：「B」
- 小标题：电离层
- 正文：「IONOSPHERE 2 条 流星余迹 · 极光区电离」
- 卡片（2 张）：B1 流星余迹散射 MS METEOR SCATTER / B2 极光传播 AURORAL PROPAGATION
- 正文：「C」
- 小标题：对流层
- 正文：「TROPOSPHERE 2 条 对流层不均匀体 · 逆温层波导」
- 卡片（2 张）：C1 对流层散射 TROPOSPHERIC SCATTER / C2 波导传播 DUCTING
- 注记：「按路径所在层重排：A 地外（EME / 卫星转发）、B 电离层（流星余迹 / 极光）、C 对流层（对流层散射 / 波导）。原文顺序为 EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发，内容逐字照录。分层、编码、峰值标签与剖面是呈现派生，不是高度、频率或链路…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_special_prop`（[pg_special_prop.js](../modern/s9/src/pages/pg_special_prop.js)）；对应重设计文档 [`s9-special-propagation-page-redesign.md`](../modern/s9-special-propagation-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`01` 的依据保持。

> 现代风参考要点：把「一张三列表格」改成一座三层路径图版（PATH PLATE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（单测断言 ≥5 条）；本页无加载 / 错误态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/special-prop` 条目为 `custom: true`，页面文件 [`press/pages/special-prop.js`](press/pages/special-prop.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
