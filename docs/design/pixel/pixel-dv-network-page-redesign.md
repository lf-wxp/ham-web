# PIXEL PRESS · 数字语音组网页面设计（`/dv-network`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/dv-network` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/dv-network.js`](press/pages/dv-network.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/dv-network` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/dv-network` |
| 注册表标题 | 数字语音组网 |
| 页头标题 | 数字语音组网 |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_dv_network`（key `modes`） |
| 数据来源 | ham_web_core::dv_network::{DV_NETWORKS, DMR_BASICS, DV_NETWORK_TIPS, ANALOG_LINKS, ANALOG_LINK_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（dv_network_data_populated / analog_linking_is_separate_from_digital_networks 断言）；本页无加载 / 错误态 |
| 页面实现 | [`press/pages/dv-network.js`](press/pages/dv-network.js) · [`../modern/s9/src/pages/pg_dv_network.js`](../modern/s9/src/pages/pg_dv_network.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；4×3 网络表、6 条机理、4+5 条要点与 3×3 网关表逐字照录 core。两族链路、入口 / 厂商徽标、帧条、色码刻度、Tier 标签与节点身份 chips 是呈现派生，原文整句仍在卡与行里。数字语音与模拟联网分列：单测断言两侧条目不重叠；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 4 条数字网络（网络 / 厂商 / 说明） / 6 条 DMR 机理（3 条机理 + 3 级 Tier） / 4 条数字接入要点 / 3 条模拟网关（网络 / 厂商 / 说明） / 5 条模拟接入要点 / 自测 3 题（外壳） / 相关主题 3 条（外壳） | ham_web_core::dv_network::{DV_NETWORKS, DMR_BASICS, DV_NETWORK_TIPS, ANALOG_LINKS, ANALOG_LINK_TIPS} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（dv_network_data_populated / analog_linking_is_separate_from_digital_networks 断言）；本页无加载 / 错误态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / DV NETWORK |
| 主张（h1） | 数字语音组网 |
| 副题 | D-STAR · DMR 数字移动无线电 · C4FM 4 电平调频 |
| 导语 / 边界说明 | 只做两族速查：数字语音网络（D-STAR / DMR / System Fusion / FreeDMR）与模拟中继联网（EchoLink / IRLP / AllStar Link），并把 DMR 的时隙 / 色码 / Tier 展开成机理；不列设备型号、中继频率、编解码参数与通联流程。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。 4 网络 · 6 机理 · 3 网关 · 9 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「两族分列 / FAMILIES7 数字语音 4 声码器 + 通话组 模拟语音 3 VoIP · 无通话组」；注记：「数字 4 / 模拟 3 · 两族不混排」 |

本页由 5 个结构块组成，主要面板：数字语音网络 / DIGITAL VOICE、DMR 机理：时隙 / 色码 / Tier、接入要点 / DIGITAL ACCESS、模拟中继联网（语音网关）、联网接入要点 / LINK ETIQUETTE。

**数字语音网络 / DIGITAL VOICE** · 4 网络 · 声码器 + 通话组
- 条目行（4 条）：电台 / 中继 / 网关 / 节点 / 反射器 / 网络
- 注记：「载荷 / PAYLOAD 声码器 + 通话组」
- 卡片（4 张）：D-STAR / DMR / System Fusion / FreeDMR
- 注记：「4 条说明逐字照录 DV_NETWORKS；「入口」是从各自说明取出的呈现标签（反射器 / 时隙与通话组 / 房间与节点 / 多协议桥接），厂商徽标只区分专有、多厂商与开源，不新增数据。链路条只标「射频进、IP 出」的相对位置，不表示频段或具体设备。」

**DMR 机理：时隙 / 色码 / Tier** · 6 概念 · 一帧两时隙 → 三级 Tier
- 卡片（3 张）：TDMA 时隙 / 色码 Color Code / 通话组与私有呼叫
- 正文：「Tier 分级 / TIERS I → II → III」
- 卡片（3 张）：Tier I / Tier II / Tier III
- 注记：「6 条概念逐字照录 DMR_BASICS：前 3 条是机理行，后 3 条是 Tier 梯；「最常用」取自 Tier II 正文，不表示推荐。帧条只画 60 ms / 两个 30 ms 时隙 / 12.5 kHz，色码刻度只画 0–15 共 16 格，不表示某台中继的配置。」

**接入要点 / DIGITAL ACCESS** · 数字族 · 4 条 · 原文顺序
- 卡片（4 张）：DMR 需配置色码、时隙与通话组，匹配当地中继设置。 / D-STAR 反射器/网关的模块字母（A / B / C）通常对应频段：A=23cm、B=70cm、C=2m。 / WIRES-X 按房间号加入，支持跨洲语音与数据传输。 / 遵守当地中继的使用规范，避免长时间占用通话组。
- 注记：「标签（参数 / 模块 / 房间 / 礼仪）是呈现分组，不是可点筛选，也不新增数据；4 条正文顺序与原文一致。」

**模拟中继联网（语音网关）** · 3 网关 · 不涉及声码器与通话组
- 条目行（4 条）：电台 / 中继或单台 / 网关节点 / 互联网
- 注记：「载荷 / PAYLOAD 模拟语音 · 无通话组」
- 小标题：EchoLink
- 正文：「业余 VoIP 用呼号验证后把本地中继或单台接入互联网；节点分 -L（链路）、-R（中继）、-E（用户）三种身份。」
- 注记：「节点身份 -L 链路-R 中继-E 用户」
- 小标题：IRLP
- 正文：「业余 VoIP 基于 Linux 节点与控制板的联网方案，用 DTMF 指令连接远端节点；节点号由节点持有者维护。」
- 注记：「接入方式 DTMF 指令节点号」
- 小标题：AllStar Link
- 正文：「开源 基于 Asterisk 的开源语音联网，节点之间可互联，也常用于把模拟中继接进其他网络。」
- 注记：「底座 Asterisk节点互联」
- 注记：「3 条说明逐字照录 ANALOG_LINKS；节点身份 chips 取自说明里的 -L / -R / -E、DTMF 指令与 Asterisk，不新增字段。与上三块分列：这三套走模拟语音，不涉及声码器与通话组（单测断言两侧条目不重叠）。」

**联网接入要点 / LINK ETIQUETTE** · 模拟族 · 5 条 · 原文顺序
- 卡片（5 张）：联网语音进入本地中继后仍然占用本地频率：先听再做，别把网关当成自己的专用频道。 / EchoLink 需要呼号验证；-L / -R 节点由持有者申请与维护，普通用户用 -E 或直接连 -R。 / IRLP 的 DTMF 指令与节点号由节点持有者设定，连接前先查当地节点的说明。 / 语音质量取决于两端网络，丢包时听起来像「断续」，不是你的电台出了故障。 等 5 项
- 注记：「标签（频率 / 验证 / 指令 / 质量 / 跨境）是呈现分组；5 条正文顺序与原文一致。两句都指向同一件事：网关不改变本地频率的占用规则。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_dv_network`（[pg_dv_network.js](../modern/s9/src/pages/pg_dv_network.js)）；对应重设计文档 [`s9-dv-network-page-redesign.md`](../modern/s9-dv-network-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「两张表 + 一张定义卡 + 两列要点」改成一座组网台（NETWORK BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（dv_network_data_populated / analog_linking_is_separate_from_digital_networks 断言）；本页无加载 / 错误态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/dv-network` 条目为 `custom: true`，页面文件 [`press/pages/dv-network.js`](press/pages/dv-network.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
