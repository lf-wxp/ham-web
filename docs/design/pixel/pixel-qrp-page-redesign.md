# PIXEL PRESS · QRP 低功率操作页面设计（`/qrp`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/qrp` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/qrp.js`](press/pages/qrp.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/qrp` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/qrp` |
| 注册表标题 | QRP 低功率 |
| 页头标题 | QRP 低功率操作 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_qrp`（key `operating`） |
| 数据来源 | ham_web_core::qrp::{QRP_CONCEPTS, QRP_RIGS, QRP_TIPS} · data/knowledge-i18n/{en,es}/qrp.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（qrp_data_populated 断言：概念 ≥4 / 设备 ≥3 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/qrp.js`](press/pages/qrp.js) · [`../modern/s9/src/pages/pg_qrp.js`](../modern/s9/src/pages/pg_qrp.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；13 个条目共 22 段原文逐字照录 core，中文经知识库词典翻译（20 键；QRP / QRPp 缩写不译）。四档功率、频点牌、装台摘词与编号是呈现派生，原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 5 个核心概念（术语 / 说明） / 4 件设备建议（名称 / 说明） / 4 条操作要点 / 4 档功率口径（呈现派生） / 自测 3 题（外壳 · 可为空） / 相关主题 3 条（外壳） / 站内搜索 13 条 | ham_web_core::qrp::{QRP_CONCEPTS, QRP_RIGS, QRP_TIPS} · data/knowledge-i18n/{en,es}/qrp.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（qrp_data_populated 断言：概念 ≥4 / 设备 ≥3 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / QRP OPERATING |
| 主张（h1） | QRP 低功率操作 |
| 副题 | ≤5W 的低功率通联理念与技巧 |
| 导语 / 边界说明 | 把 5 瓦花在传播上：先看功率口径，再挑传播与频率，最后装台、上台。通联流程归 通联实务，便携上山归 SOTA / POTA，机型参数归 收发信机；本页只收 QRP 的理念、装台与习惯。 5 个概念 · 4 件设备 · 4 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 页头右栏仪器 | 正文：「POWER / 功率口径W 5 W CW 上限」；条目行（3 条）：10 W / 1 W / 20 W；注记：「口径摘录 · 非实测 · 非线性」 |

本页由 4 个结构块组成，主要面板：01 功率与姿态 / POWER & SPIRIT、02 传播与频率 / BANDS & MODES、03 装台四件 / STATION KIT、04 上台四条 / ON AIR。

**01 功率与姿态 / POWER & SPIRIT** · 4 档口径 · 3 条概念 · 原文照录
- 条目行（4 条）：< 1 W / ≤ 5 W / ≤ 10 W / 20 W
- 条目行（3 条）：01 STANDARD QRP QRP / 02 ULTRA-LOW QRPp / 03 THE SPIRIT QRP 精神
- 注记：「四档只把 QRP / QRPp 原文括注里的 5W / 10W / 1W 与设备建议第 1 条的 20W 机型说明提成限值牌；不是线性刻度、不是实测功率，也不表示推荐发射功率。」

**02 传播与频率 / BANDS & MODES** · 2 条概念 · 模式举例 + 聚集频点
- 正文：「QRP 的射程不靠瓦数：一条路是让弱信号模式把信息压到噪声里，另一条路是去各波段低端的 QRP 聚集区找人。两条原文都收在下面。」
- 正文：「04 WEAK SIGNAL」
- 小标题：弱信号模式
- 正文：「FT8 / WSPR / JS8 等弱信号模式让 QRP 也能完成远距离通联。 FT8WSPRJS8 05 CALLING SPOTS」
- 小标题：QRP 聚集频率
- 正文：「各波段低端为 QRP 聚集区，如 40m 7.030、20m 14.060。」
- 条目行（2 条）：7.030 / 14.060
- 注记：「FT8 / WSPR / JS8 与 40m 7.030 / 20m 14.060 都直接从原文摘出；频点牌只复述原文，不是波段规划或实时传播预测，完整划分归 /bandplan。」

**03 装台四件 / STATION KIT** · 4 件 · 收发信机 / 套件 / 天线 / 电源
- 条目行（4 条）：TRANSCEIVER QRP 收发信机 / DIY KIT DIY 套件 / ANTENNA 天线 / POWER 电源
- 注记：「四件按 core 源顺序；右侧摘词（内置电池、可降功率、低成本、焊接入门、谐振、全尺寸、轻便、放电好）只从原文取词，不是必买清单或器材排名。」

**04 上台四条 / ON AIR** · 4 条 · 传播 / 模式 / 报功率 / 赛事
- 正文（导语）：「01 传播 CONDITIONS QRP 靠天吃饭，选对传播时间与波段比盲目发射更重要。」
- 卡片（3 张）：优先 CW 与弱信号数字模式，SSB 小功率很难被抄收。 / 主动报告 QRP 功率，许多电台会特别关照小功率信号。 / 参加 QRP 竞赛与奖状（如 QRP DXCC、QRP ARCI），累积成就感。
- 注记：「四条按 core 源顺序；第 1 条是同时提到「传播时间」与「波段」的总则，02–04 平行，不表示先后步骤。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_qrp`（[pg_qrp.js](../modern/s9/src/pages/pg_qrp.js)）；对应重设计文档 [`s9-qrp-page-redesign.md`](../modern/s9-qrp-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「三段同构的定义列表」改成一座低功率值机台（LOW-POWER DESK），用瓦数组织页面。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（qrp_data_populated 断言：概念 ≥4 / 设备 ≥3 / 要点非空）；本页无加载 / 错误态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/qrp` 条目为 `custom: true`，页面文件 [`press/pages/qrp.js`](press/pages/qrp.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
