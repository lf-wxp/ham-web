# PIXEL PRESS · 收发信机页面设计（`/transceiver`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/transceiver` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/transceiver.js`](press/pages/transceiver.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/transceiver` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/transceiver` |
| 注册表标题 | 收发信机 |
| 页头标题 | 收发信机 |
| 分组 / 签名 | 传播与设备 / `read` |
| 现代风页面板 | `pg_transceiver`（key `equipment`） |
| 数据来源 | ham_web_core::receiver::RECEIVER_METRICS · transceiver::{TRANSCEIVER_CONCEPTS, BUYING_TIPS} · data/knowledge-i18n/{en,es}/{transceiver,receiver}.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（receiver_data_populated / transceiver_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 |
| 页面实现 | [`press/pages/transceiver.js`](press/pages/transceiver.js) · [`../modern/s9/src/pages/pg_transceiver.js`](../modern/s9/src/pages/pg_transceiver.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；6 行 × 3 字段、4 条概念与 4 条要点逐字照录 core，中文经知识库词典翻译（30 段：transceiver.json 12 + receiver.json 18）。双链仪、C1–C4 落点、两张关系图、决策短名与关键行都是呈现派生，原文整句仍在各条里；示意的站名与关系图不标频率、增益、功率或测试条件。transceiver.rs 另再导出 NOISE_CONCEPTS / NOISE_BASICS，产品页未渲染，本板不引入。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 项接收指标（指标 / 含义 / 影响） / 4 条核心概念（术语 / 说明） / 4 条选购要点 / 双链仪 RX 5 + TX 4 / C1–C4 落点（呈现派生） / 动态范围两端 / IP3 1 : 3 两张关系图（原文摘词） / 自测 3 题（外壳 · 可为空） / 相关主题 4 条（外壳） / 站内搜索 8 条 | ham_web_core::receiver::RECEIVER_METRICS · transceiver::{TRANSCEIVER_CONCEPTS, BUYING_TIPS} · data/knowledge-i18n/{en,es}/{transceiver,receiver}.json · topic_quiz::TOPIC_TOPS · related::RELATED · core::search | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（receiver_data_populated / transceiver_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | EQUIPMENT / TRANSCEIVER |
| 主张（h1） | 收发信机 |
| 副题 | 接收机指标 · 超外差架构 · 选购要点 |
| 导语 / 边界说明 | 只做整机速查：先把接收机的 6 项指标按「含义 / 影响」读一遍，再把 4 个概念放回收发链路上（超外差、镜像频率、末级功放、驻波保护），最后按 4 条要点选机。本页不接电台、不测功率、不列型号与价格；接收机指标详解属于 /receiver，功放属于 /amplifier，SDR 属于 /sdr，选购与评测属于 /gear。 SCOPE本页只做整机速查；接收机指标详解属于 /receiver，功率放大属于 /amplifier，SDR… |
| 标签行 | STATIC · 编译期 / SIG · READ / NO INPUT · 只读 |
| 读法顺序 | A 读指标 → B 认链路 → C 按用途选 |
| 页头右栏仪器 | 正文：「收发双链 / DUAL CHAINRX 5 · TX 4 RX接收 解调 中频 混频 C1 镜像 C2 前端 TX发射 话筒 驱动 功放 C3 保护 C4 天线 收发共用」；注记：「只画链路位置；站名是设计标注，不标频率、增益与功率。C1–C4 对应下方四条概念。」 |

本页由 4 个结构块组成，主要面板：01 接收指标 / RX SPECS、02 概念落点 / CONCEPTS、03 选购 / BUYING。

**自由区块（无面板外壳）**
- 读数（4 项）：接收指标 项 / 核心概念 个 / 选购要点 条 / 原文 段

**01 接收指标 / RX SPECS** · 6 项 · 含义 / 影响 · 原文照录
- 正文：「六项指标是接收侧的速查表：每项只回答「看什么（含义）」与「由什么决定（影响）」。动态范围与三阶截点的原句自带两端关系，各自配一张关系图；关系图只画方向，不标量程、读数或测试条件。」
- 正文：「01 SENSITIVITY」
- 小标题：灵敏度
- 正文：「含义 能接收的最弱信号电平（dBm / μV） 影响 由噪声系数与带宽共同决定，数值越小越灵敏。 02 SELECTIVITY」
- 小标题：选择性
- 正文：「含义 区分相邻频率信号的能力 影响 取决于中频滤波器带宽与矩形系数。 03 DYNAMIC RANGE」
- 小标题：动态范围
- 正文：「含义 同时处理强信号与弱信号的能力 影响 下端是噪底 / MDS，上端是 1dB 压缩点或三阶截点 —— 两者之差才是动态范围。阻塞动态范围 ≈ P1dB − MDS；双音无杂散动态范围 ≈ (2/3)·(IP3 − MDS)。只提 P1dB / IP3 会漏掉「收窄带宽、降低…」
- 注记：「两端之差才是动态范围 · 只画关系，不标数值」
- 正文：「04 THIRD-ORDER INTERCEPT」
- 小标题：三阶截点 IP3
- 正文：「含义 衡量互调失真抑制能力 影响 IP3 越高，强信号下互调产物越小。输入每升高 1dB，三阶互调产物升高 3dB；由此得到 IIP3 ≈ Pin + IMD/2（IMD 为三阶产物相对单音的 dBc）。」
- 注记：「输入每升高 1 dB，三阶互调产物升高 3 dB · 只画 1 : 3 的关系，不标数值」
- 正文：「05 BLOCKING」
- 小标题：阻塞
- 正文：「含义 强邻道信号压制弱信号的现象 影响 取决于前端滤波与 AGC 性能。 06 IMAGE REJECTION」
- 小标题：镜像抑制
- 正文：「含义 抑制镜像频率假响应的能力 影响 超外差指标，二次变频可明显改善。」
- 注记：「6 行 × 3 字段逐字照录 ham_web_core::receiver::RECEIVER_METRICS；编号照 core 行序。两张关系图只复述原句里的「两端」与「1 dB : 3 dB」，不补数值、量程、测试条件或仪器读数。」

**02 概念落点 / CONCEPTS** · 4 个 · RX C1–C2 / TX C3–C4 · 原文照录
- 正文：「四个概念分属两条链：接收侧的超外差与镜像频率落在混频与中频附近，发射侧的末级功放与驻波保护落在末级与天线口。C1–C4 与页头双链仪的标记一一对应；落点只服务扫读，概念本身只有「术语 + 说明」两段原文。」
- 卡片（4 张）：超外差 / 镜像频率 / 末级功放 / 驻波保护
- 注记：「4 条术语与说明逐字照录 ham_web_core::transceiver::TRANSCEIVER_CONCEPTS；RX / TX、站名与关键行是呈现派生，不新增架构、器件或指标。概念卡不展开电路图，也不给元件值。」

**03 选购 / BUYING** · 4 条 · 按用途 → 指标 → 扩展 → 预算
- 正文：「四条要点按「先定用途，再看接收，然后留扩展，最后保天线」排列。卡上的短名与关键行只做摘词，完整意思仍以每张卡的原文为准；不补型号、价格、功率档或推荐清单。」
- 正文：「01 用途 本地 VHF/UHF · 远距离 DX HF 本地通联VHF / UHF远距离 DXHF 按用途选择：本地通联选手台/车台（VHF/UHF），远距离 DX 选短波电台（HF）。 02 指标 接收指标 > 发射功率 灵敏度选择性动态范围发射功率 关注接收指标：灵敏度、…」
- 注记：「4 条要点逐字照录 ham_web_core::transceiver::BUYING_TIPS；短名（用途 / 指标 / 扩展 / 预算）与 chips 是摘词，不改写原句。本页不列具体机型、价格、功率或购买渠道。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_transceiver`（[pg_transceiver.js](../modern/s9/src/pages/pg_transceiver.js)）；对应重设计文档 [`s9-transceiver-page-redesign.md`](../modern/s9-transceiver-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三张平铺的文本卡」改成一座收发双链台（DUAL-CHAIN RIG）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（receiver_data_populated / transceiver_data_populated 断言）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/transceiver` 条目为 `custom: true`，页面文件 [`press/pages/transceiver.js`](press/pages/transceiver.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
