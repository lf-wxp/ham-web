# PIXEL PRESS · 业余电视页面设计（`/atv`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/atv` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/atv.js`](press/pages/atv.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/atv` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/atv` |
| 注册表标题 | 业余电视 |
| 页头标题 | 业余电视 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_atv`（key `modes`） |
| 数据来源 | ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（atv_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/atv.js`](press/pages/atv.js) · [`../modern/s9/src/pages/pg_atv.js`](../modern/s9/src/pages/pg_atv.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；5 条概念与 4 条要点逐字照录 core。形态标签、占宽条、压缩三步与频率梯是呈现派生，原文整句仍在卡片与面板底部；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 3 条电视形态（ATV / SSTV / DATV 的术语 + 说明） / 2 条维度（带宽 / 频段） / 4 条操作要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（atv_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / ATV |
| 主张（h1） | 业余电视 |
| 副题 | ATV 业余电视 · DATV 数字业余电视 |
| 导语 / 边界说明 | 只做 ATV / SSTV / DATV 三种电视形态的概念速查：术语、带宽与频段、4 条操作要点；不展开设备搭建、软件配置或通联流程。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。 3 形态 · 2 维度 · 4 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「监视器 / MONITORTEST CARD」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token） |

本页由 3 个结构块组成，主要面板：三种形态 / THREE FORMS、带宽 / 码率、频段 / BAND、开台清单 / PRE-FLIGHT。

**三种形态 / THREE FORMS** · 3 形态 · 术语与说明逐字照录
- 卡片（3 张）：ATV / SSTV / DATV
- 注记：「三张卡的说明逐字照录 ATV_CONCEPTS 前 3 条；编号与「运动 / 静止 / 数字」是从说明取出的呈现标签，不新增字段；屏内示意只表达形态，不表示分辨率、帧率或调制参数。」

**并排面板（第 2 组）**

**带宽 / 码率** · 定性占宽 · 不给实测值
- 条目行（3 条）：ATV 数 MHz 宽带 / SSTV 话音带宽内 / DATV 压缩编码 · 降码率
- 正文：「原文 / SOURCEATV 占用数 MHz 宽带，DATV 用压缩编码大幅降低码率。」
- 注记：「占宽条只表达「宽带 / 话音带宽」的定性差别，条长是版面比例，不是实测带宽；第三行的三步只表示压缩编码在降码率，不表示带宽读数。」

**频段 / BAND** · UHF → 微波
- 正文：「原文 / SOURCE常用 UHF（如 430 / 1200MHz）及以上微波频段。」
- 注记：「频率梯只把说明里的 UHF / 430 / 1200MHz / 微波及以上按顺序排开；430 / 1200 是原文给出的示例频点，不是全站频率表。」

**开台清单 / PRE-FLIGHT** · 4 条 · 原文顺序
- 条目行（4 条）：ATV 带宽大，需确认操作证允许的频段与发射类别。 / DATV 常用软件（如 DATV Express）配合 SDR 或专用调制器。 / 电视信号对失真与干扰敏感，注意功放线性与馈线质量。 / 国际空间站不定期开展 SSTV 活动，是入门图像接收的好机会。
- 注记：「标签是呈现分组（合规 / 设备 / 信号 / 接收），不是可点筛选，也不新增数据；清单不是待办，不保存勾选状态。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_atv`（[pg_atv.js](../modern/s9/src/pages/pg_atv.js)）；对应重设计文档 [`s9-atv-page-redesign.md`](../modern/s9-atv-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一张 5 项定义卡 + 4 条要点」改成一座图像台（VIDEO BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（atv_data_populated 断言 ≥4 概念 / 要点非空）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/atv` 条目为 `custom: true`，页面文件 [`press/pages/atv.js`](press/pages/atv.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
