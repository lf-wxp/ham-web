# PIXEL PRESS · VNA 读数页面设计（`/vna-reader`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/vna-reader` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/vna-reader.js`](press/pages/vna-reader.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/vna-reader` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/vna-reader` |
| 注册表标题 | VNA 读数 |
| 页头标题 | VNA 读数 |
| 分组 / 签名 | 工具与实时 / `tools` |
| 现代风页面板 | `pg_vna_reader`（key `toolCalc`） |
| 数据来源 | crates/app/src/pages/vna_reader/{vna_reader_page,locus,swr_plot,tdr_panel}.rs · ham_web_core::touchstone::{parse_s1p, to_s1p, nanovna_sweep, min_swr_index, swr_band} · ham_web_core::tdr::{tdr, PEAK_THRESHOLD_DB, MAX_PEAKS, MAX_POINTS} · data/i18n/{zh,en,es}/tools.json（45 条 tools.vna-*）· File API / Web Serial；未登记 topic_quiz::TOPIC_TOPS / related::RELATED / core::search |
| 可得状态 | 用户文件 / 仪器串口 · 本地可得；结果随输入现算 |
| 空态策略 | 无 Sweep 时显示固定空态句（tools.vna-empty）；文件读取、6 类解析、范围校验、串口超时与 TDR 4 类各有错误文案；不预置读数，页尾 4 格是未登记 / 未挂载 |
| 页面实现 | [`press/pages/vna-reader.js`](press/pages/vna-reader.js) · [`../modern/s9/src/pages/pg_vna_reader.js`](../modern/s9/src/pages/pg_vna_reader.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发业务请求；两条入口、101 点协议、64 MiB 上限、5 s 空闲超时、读数公式、TDR 门限 / 峰数 / 点数上限与导出格式逐字照录 vna_reader_page.rs、touchstone.rs、tdr.rs 与 tools.json。读数台、入口徽标、空态屏、三张图与句子行是呈现派生，读数来自本板合成扫频并标「示意样本 · 合成扫频」。唯一写动作是浏览器下载 s11.s1p；页尾自测 / 相关主题未登记，块不出现；/vna-reader 不在 core::search 索引里，VnaReaderPage 未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 入口 A：.s1p 文件（.s1p / .S1P / .txt · 64 MiB） / 入口 B：NanoVNA Web Serial（101 点 · 起止 MHz · 5 s 空闲超时） / Sweep：N 点 × (f, Γre, Γim) + Z0 50 Ω / 4 个读数：频点 / 最低驻波 / 该点阻抗与回波损耗 / ≤ 2 频段 / Smith 轨迹与 SWR 曲线（示意样本） / TDR：vf / 距离回波 / 分辨率与最大距离 / 峰列表 / 导出 s11.s1p（RI · 50 Ω） / 去向 /smith（不带读数） / 45 条界面文案（三语） / 页尾 4 格：自测 0 / 相关 0 / 溯源 — / 搜索 0 | crates/app/src/pages/vna_reader/{vna_reader_page,locus,swr_plot,tdr_panel}.rs · ham_web_core::touchstone::{parse_s1p, to_s1p, nanovna_sweep, min_swr_index, swr_band} · ham_web_core::tdr::{tdr, PEAK_THRESHOLD_DB, MAX_PEAKS, MAX_POINTS} · data/i18n/{zh,en,es}/tools.json（45 条 tools.vna-*）· File API / Web Serial；未登记 topic_quiz::TOPIC_TOPS / related::RELATED / core::search | 用户文件 / 仪器串口 · 本地可得；结果随输入现算 |
| 空态策略 | 无 Sweep 时显示固定空态句（tools.vna-empty）；文件读取、6 类解析、范围校验、串口超时与 TDR 4 类各有错误文案；不预置读数，页尾 4 格是未登记 / 未挂载 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | VNA READER / S11 DECK |
| 主张（h1） | VNA 读数 |
| 副题 | 导入 .s1p 或经 Web Serial 读取 NanoVNA，在 Smith 圆图与驻波曲线上查看实测 S11 |
| 导语 / 边界说明 | 两条入口殊途同归：.s1p 文件在本机解析，NanoVNA 经 Web Serial 读回 101 点，两者都落成同一份 S11 扫频；随后在同一屏上看 Smith 轨迹、驻波曲线与 TDR 距离回波，最后导出或带着阻抗去 /smith。本页不做校准，读到的就是仪器给出的数。 SCOPE本页只做读数：参数与测量对象属于 /vna，匹配网络设计属于 /smith，仪器选型属于 /antenna-analyzer；不接第二台仪器、不写日志… |
| 标签行 | LOCAL · 只在本机解析 / SIG · TOOLS / NO UPLOAD · 不上传 |
| 读法顺序 | 01 进样 → 02 看读数 → 03 看三面 → 04 带走 |
| 页头右栏仪器 | 正文：「读数台 / READOUT DECKSCHEMATIC · 示意」；像素化 SVG 图形：「读数台示意：文件与 NanoVNA 串口两条入口汇入同一份 S11 扫频（Z0 50 欧），再分到 Smith 轨迹、驻波曲线与 TDR 距离回波三个读数面，最后导出 .s1p 或转到 /smith；只画数据流向，不标测量读数。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「两条入口 一份 Sweep 三个读数面 一个出口」；条目行（2 条）：.s1p · SERIAL / S11 · Z0 50 Ω；注记：「只画数据流向：两条入口都落成同一份 Sweep，三个读数面共用它；不标频率、功率或测量读数。」 |

本页由 5 个结构块组成，主要面板：01 进样 / INLETS、02 读数带 / READOUT STRIP、03 读数面 / SURFACES、04 出口 / EGRESS。

**自由区块（无面板外壳）**
- 读数（4 项）：入口 条 / 串口频点 点 / 读数面 面 / 出口 个

**01 进样 / INLETS** · 两条入口 · 同一份 Sweep · 101 点协议
- 正文：「先选一条入口：文件适合任何 VNA / 天线分析仪导出的离线扫频，串口适合把 NanoVNA 的 101 点直接读回来。两者都只在本机解析或收发；本页不做校准，读到的就是仪器给出的数。」
- 正文：「入口 A / FILETOUCHSTONE v1」
- 小标题：导入 .s1p 文件
- 注记：「任意 VNA / 天线分析仪软件导出的单端口 Touchstone 文件；文件只在本机浏览器里解析，不上传。」
- 图示 / 图形：「文件选择区示意：接受 .s1p、.S1P 与 .txt，只在本机解析，不上传。」
- 条目行（3 条）：成功（示意） / 读取失败 / 解析失败
- 注记：「只读第一个文件；超过 64 MiB 直接拒绝；多端口与 Y / Z / H / G 参数如实拒绝，不挑几列硬算。」
- 正文：「入口 B / SERIALNANOVNA · 101 PTS」
- 小标题：NanoVNA 串口读取
- 注记：「通过 Web Serial 连接 NanoVNA（需 Chrome / Edge），按下面的频段扫一次 101 点并读回 S11。读数前请先在仪器上完成 SOL 校准 —— 本页不做校准，读到的就是仪器给出的数。」
- 卡片（2 张）：6.9 / 7.4
- 图示 / 图形：「按钮示意：连接并扫频；读取期间显示正在读取并锁定。」
- 条目行（4 条）：读取中 / 浏览器不支持 / 范围非法 / 无响应
- 注记：「PROTOCOL sweep 6900000 7400000 101 → frequencies → data 0 · 115200 · 空闲 5 s 放弃 · 回显上限 1 MiB。」
- 正文：「FILE解析 → Sweep + SERIAL101 点 → Sweep = S11 · 50 Ω同一份读数」
- 注记：「两条入口、固定 101 点、64 MiB 读取上限、5 s 空闲超时与 SOL 校准提示逐字照录 vna_reader_page.rs 与 tools.json；读数台、入口徽标与汇合条只重排数据流，不新增仪器、校准步骤或测量值。」

**02 读数带 / READOUT STRIP** · 空态 → 载入后 · 读数句逐字
- 正文：「载入之前，读数带是一块空屏，不是错误；载入之后先给四个可扫读的数，再把产品拼出的整句读数逐字放在下面。频段、触边与「整段都高于 2」是三个并列分支。」
- 正文：「NO DATA / 尚未载入WAITING FOR INLET 还没有数据：导入一个 .s1p 文件，或从 NanoVNA 读一次。」
- 正文：「dipole.s1p 示意样本 · 合成扫频」
- 注记：「dipole.s1p · 11 个频点 · 6.900 MHz – 7.400 MHz」
- 读数（4 项）：扫频规模 频点 / 最低驻波 1.05 / 该点阻抗 + j0.0 Ω / 可用带宽 kHz
- 条目行（3 条）：最低驻波比 1.05 @ 7.150 MHz / 该点阻抗 52.5 + j0.0 Ω · 回波损耗 32.3 dB / 驻波比 ≤ 2 的频段：7.060 MHz – 7.240 MHz（宽 179.9 kHz）
- 正文：「NONE整段扫频内驻波比都高于 2。 EDGE频段有一侧碰到了扫频边界，实际可用带宽可能更宽 —— 把扫频范围放宽再读一次。」
- 注记：「空态句、最低驻波、该点阻抗与 ≤ 2 频段三段文案逐字照录 tools.vna-{empty,min-swr,impedance,band,band-none,band-edge-note}；读数带里的数字由本板合成扫频（R = 52.5 Ω、Q = 27、f₀ = 7.150…」

**03 读数面 / SURFACES** · Smith · SWR · TDR · 共用同一份 Sweep
- 正文：「三个读数面回答三个问题：匹配落在圆图的哪里（Smith）、可用频段有多宽（SWR）、失配点离参考面多远（TDR）。前两面共用 02 的 11 点扫频，TDR 用一份宽扫频夹具 —— 距离分辨率由带宽决定，窄扫频做不出可读的距离轴。」
- 正文：「Smith 轨迹 / LOCUSSCHEMATIC · 示意」
- 像素化 SVG 图形：「实测 S11 的 Smith 圆图轨迹示意：11 个频点连成一条穿过圆心附近的回环，最低驻波点落在圆心右侧；等电阻圆与等电抗弧只作底图，不是测量结果。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「实测 S11 轨迹 最低驻波点 等电阻圆 / 等电抗弧」
- 注记：「底图取样复用 /smith 的 resistance_circle / reactance_arc；11 个频点直接连线，不是平滑拟合，不标频率。」
- 正文：「驻波曲线 / SWRSCHEMATIC · 示意」
- 像素化 SVG 图形：「驻波比随频率变化的曲线示意：横轴 6.9 到 7.4 MHz，纵轴驻波比 1 到 5；曲线在 7.150 MHz 降到 1.05，绿色区带是驻波 ≤ 2 的 7.060–7.240 MHz；曲线为合成扫频，不是测量结果。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「SWR 曲线 SWR = 2 参考线 ≤ 2 频段」
- 注记：「纵轴 1–5，超过 5 一律截在顶边；边沿在相邻实测点之间线性插值，不补点。」
- 正文：「TDR 台 / DISTANCE DOMAINSCHEMATIC · 示意 速率因子 vf0.66step 0.01 · 0 < vf ≤ 1」
- 注记：「聚乙烯同轴 ≈ 0.66，发泡 ≈ 0.82，双线 ≈ 0.88」
- 正文：「距离分辨率 ≈ 11 cm，最大不模糊距离 28.06 m」
- 条目行（1 条）：10.0 m
- 注记：「门限 −30 dB · 最多 16 个峰 · 上限 65536 点 · 需要等间隔扫频」
- 注记：「失败分支：< 3 点 / > 65536 点 / 间隔不均匀 / vf 越界 —— 文案与处置见状态表；正常态不显示红条。」
- 像素化 SVG 图形：「TDR 距离回波示意：横轴 0 到 28.06 米，纵轴 0 到 −50 dB；−30 dB 虚线是峰值门限，10 米处有一个 0 dB 的主峰；扫频为 1 到 900 MHz、256 点、vf 0.66，不是测量结果。」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）
- 注记：「另一份合成扫频：1–900 MHz / 256 点 / 10 m 失配 / vf 0.66；只画主峰与 −30 dB 门限，不标功率或电缆型号。」
- 注记：「Smith 图例、SWR 参考线与 TDR 门限逐字对应 tools.vna-{locus,swr-curve,tdr-title,tdr-curve,tdr-resolution,tdr-peak-item,tdr-no-peaks,tdr-err-*}；帧图与门限虚线只服务…」

**04 出口 / EGRESS** · 导出 .s1p · 去 /smith · 不传读数
- 正文：「读数之外只有两个出口：把当前 Sweep 原样导出成 .s1p，或者带着这条轨迹去 /smith 设计匹配网络。前者是浏览器下载，后者只跳转、不带读数。」
- 正文：「导出 / EXPORTs11.s1p」
- 小标题：导出 .s1p
- 图示 / 图形：「导出文件示意：第一行是导出标记，第二行声明 Hz、S、RI 与 50 欧参考阻抗，随后每行一个频点与实部、虚部。」
- 注记：「RI 格式不经过角度换算，往返无损；参考阻抗沿用扫频的 50 Ω。」
- 正文：「去向 / HAND-OFF/SMITH」
- 小标题：去 Smith 圆图设计匹配网络
- 图示 / 图形：「跳转示意：本页的 Smith 轨迹交给 /smith，匹配求解在那边；不携带读数参数。」
- 注记：「只跳转，不把当前扫频或阻抗写进 URL；匹配求解与元件值都在 /smith。」
- 注记：「导出文件名 s11.s1p、RI 格式与 50 Ω 参考阻抗照录 vna_reader_page.rs::export 与 touchstone::to_s1p；文件头「! exported by ham-exam-web」是 to_s1p 的原文。导出是唯一写动作：浏览器下载…」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_vna_reader`（[pg_vna_reader.js](../modern/s9/src/pages/pg_vna_reader.js)）；对应重设计文档 [`s9-vna-reader-page-redesign.md`](../modern/s9-vna-reader-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「两张同构入口卡 + 一张长结果卡」改成一座S11 读数台（S11 READOUT DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：无 Sweep 时显示固定空态句（tools.vna-empty）；文件读取、6 类解析、范围校验、串口超时与 TDR 4 类各有错误文案；不预置读数，页尾 4 格是未登记 / 未挂载

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/vna-reader` 条目为 `custom: true`，页面文件 [`press/pages/vna-reader.js`](press/pages/vna-reader.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
