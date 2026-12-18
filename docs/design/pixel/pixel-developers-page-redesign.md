# PIXEL PRESS · 开放 API 页面设计（`/developers`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/developers` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/developers.js`](press/pages/developers.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/developers` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/developers` |
| 注册表标题 | 开放 API |
| 页头标题 | 开放 API |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_developers`（key `advanced`） |
| 数据来源 | ham_web_core::api_v1::{ENDPOINTS（12 条 × 5 字段）, ERROR_CODES（4 条）, ANON_LIMIT_PER_MIN / KEYED_LIMIT_PER_MIN / CACHE_MAX_AGE_SECS} · developers.rs::{CONVENTIONS（6 条 × 2）, NOTES（4 条）} · data/i18n/{zh,en,es}/{common,knowledge}.json · data/knowledge-i18n/{en,es}/api_v1.json · related::RELATED · core::search |
| 可得状态 | 编译期静态数据 · 本地可得；示例与 OpenAPI 链接需后端在线 |
| 空态策略 | 常量恒非空（endpoints_are_well_formed_and_unique / openapi_lists_every_endpoint / quotas_are_sane 断言：12 个端点路径唯一、参数类型合法、OpenAPI 覆盖全部端点）；本页无加载 / 错误 / 空态；不展示接口在线状态 / 调用量 |
| 页面实现 | [`press/pages/developers.js`](press/pages/developers.js) · [`../modern/s9/src/pages/pg_developers.js`](../modern/s9/src/pages/pg_developers.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；12 个端点的路径、标签、说明、参数与示例逐字照录 core，标签 / 说明 / 参数说明 / 错误说明经知识库词典翻译（48 个译键，枚举串 lowpass / highpass / bandpass / bandstop 不译）；6 条约定、2 条配额、4 条说明与章节标题走界面词典。端点编号 E01–E12、标签编号 T1–T5、必填 18 / 可选 10、配额条长与 20× 比例、错误灯色与摘词标签都是呈现派生；示例链接只是 core 原文，在线可用性由后端决定。页尾自测未登记、相关主题由路由外壳追加，均不属于本页数据契约；页面未挂 ProvenanceNote。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 12 个端点 × 5 字段（路径 / 标签 / 说明 / 参数 / 示例） / 28 个查询参数 × 4 字段（名称 / 必填 / 类型 / 说明） / 4 个错误码（HTTP / code / 说明） / 6 条接入约定（术语 + 说明） / 2 条配额说明 + 1 个 OpenAPI 链接 / 3 个常量读数：30 / 600 次每分、3600 秒 / 4 条说明（范围 / 节奏 / 模型口径 / 静态托管） / 站内搜索 12 条 + 路由入口 1 条 / 相关主题 4 条（外壳） / 自测 0 题（未登记） | ham_web_core::api_v1::{ENDPOINTS（12 条 × 5 字段）, ERROR_CODES（4 条）, ANON_LIMIT_PER_MIN / KEYED_LIMIT_PER_MIN / CACHE_MAX_AGE_SECS} · developers.rs::{CONVENTIONS（6 条 × 2）, NOTES（4 条）} · data/i18n/{zh,en,es}/{common,knowledge}.json · data/knowledge-i18n/{en,es}/api_v1.json · related::RELATED · core::search | 编译期静态数据 · 本地可得；示例与 OpenAPI 链接需后端在线 |
| 空态策略 | 常量恒非空（endpoints_are_well_formed_and_unique / openapi_lists_every_endpoint / quotas_are_sane 断言：12 个端点路径唯一、参数类型合法、OpenAPI 覆盖全部端点）；本页无加载 / 错误 / 空态；不展示接口在线状态 / 调用量 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | ADVANCED / OPEN API · V1 CONTRACT |
| 主张（h1） | 开放 API |
| 副题 | 版本化 · 可跨域 · 纯计算与静态数据 |
| 导语 / 边界说明 | 这是一张接入盘：六条接线约定、两档配额、十二个只读端点按五类标签挂进柜里。路径、说明、参数、示例与错误码逐条照录 ham_web_core::api_v1；示例地址只有在站点带后端时才会返回 JSON。 SCOPE文档页本身是纯静态：没有后端时本页仍可读，但十二个端点都不可用。本板不发请求、不探测在线状态、不展示调用量，也不提供 key 申请；示例地址点击后在浏览器打开 JSON。 12 个端点 · 5 类标签 · 28 个参数 · … |
| 标签行 | GET ×12 / CORS · ANY / ETAG · 304 / V1 · 稳定 / CACHE · 3600S |
| 读法顺序 | 01 读约定 → 02 查端点 → 03 试示例 |
| 页头右栏仪器 | 正文：「PORT INDEX · 端口索引 5 BANKS」；条目行（5 条）：T1 参考数据 / T2 网格计算 / T3 传播预测 / T4 计算 等 5 项；正文：「GET 12只读 WRITE 00无写接口 QUOTA 30 / 600 REQ·MIN」；注记：「柱长只表示每类端点数；标签顺序照录 core。全部为 GET，没有写接口，也没有排序或推荐。」 |

本页由 5 个结构块组成，主要面板：01 接入盘 / CONNECT、02 端点柜 / ENDPOINT BAY、03 错误码 / FAULT CODES、04 适用边界 / SCOPE。

**自由区块（无面板外壳）**
- 读数（4 项）：端点 个 / 标签 类 / 查询参数 个 / 错误码 个

**01 接入盘 / CONNECT** · 6 条约定 · 2 档配额 · 1 份 OpenAPI · 3600s 缓存
- 正文：「「接入约定」六条按产品原序排成两列；右侧是「配额与鉴权」的两档配额与缓存读数。条款与两段配额原文一句不改，表头、条号与配额条长只服务扫读。」
- 卡片（6 张）：C1 / C2 / C3 / C4 等 6 项
- 正文：「配额与鉴权 · QUOTA & AUTH ×20 ANON · IP / MIN30」
- 注记：「匿名 · 不带 key」
- 正文：「KEY · BEARER / MIN600」
- 注记：「Authorization: Bearer <key>」
- 正文：「CACHE · MAX-AGE 3600 s 匿名访问：每 IP 每分钟 30 次。请求头携带 Authorization: Bearer <key> 后提升到每分钟 600 次。 key 只用于区分配额档位与统计，不做敏感鉴权；成功响应的缓存时长为 3600 秒。需要 key…」
- 注记：「约定 12 段与配额 2 段逐字照录 crates/app/src/pages/developers.rs 的 CONVENTIONS 与两段配额文案；30 / 600 / 3600 三个数值来自 api_v1 的三个常量。C1–C6、×20、5% / 100% 条长与 ANO…」

**02 端点柜 / ENDPOINT BAY** · 12 个端点 · 5 类标签 · 28 个参数 · 全部 GET
- 正文：「「接口清单」的十二个端点按 core 的展示顺序挂进五类标签；标签内顺序仍是原序。每张端口卡给出编号、路径、一句话说明、查询参数与示例地址；参数行保留类型与必填 / 可选，示例地址就是产品页上的可点击链接。」
- 正文：「T1」
- 小标题：参考数据
- 正文：「REFERENCE 03 个端点 E01 GET /api/v1/dxcc」
- 注记：「DXCC 实体列表（340 个现行实体，游标分页）」
- 卡片（2 张）：每页条数，1–200，默认 50 / 上一页响应 meta.next_cursor 的值
- 正文：「TRY /api/v1/dxcc?limit=5 ↗ E02 GET /api/v1/dxcc/lookup」
- 注记：「呼号 → DXCC 实体、CQ / ITU 分区与呼号结构解析（最长前缀匹配）」
- 正文：「callsign string 必填 呼号，支持 /P、/MM 等斜杠后缀，如 BA1XX、VP2E/W1AW TRY /api/v1/dxcc/lookup?callsign=BA1XX ↗ E03 GET /api/v1/bands」
- 注记：「频谱波段划分表（带号、波长、业余业务划分与使用状态）」
- 正文：「NO QUERY · 无查询参数 TRY /api/v1/bands ↗ T2」
- 小标题：网格计算
- 正文：「GRID MATH 03 个端点 E04 GET /api/v1/grid/to-latlon」
- 注记：「Maidenhead 网格 → 中心点经纬度」
- 正文：「grid string 必填 4 或 6 位网格，如 FN31pr TRY /api/v1/grid/to-latlon?grid=FN31pr ↗ E05 GET /api/v1/grid/from-latlon」
- 注记：「经纬度 → 6 位 Maidenhead 网格」
- 卡片（2 张）：纬度，-90–90 / 经度，-180–180（东经为正）
- 正文：「TRY /api/v1/grid/from-latlon?lat=31.23&lon=121.47 ↗ E06 GET /api/v1/grid/distance」
- 注记：「两个网格之间的大圆距离与双向方位角」
- 条目行（2 条）：起点网格（4 或 6 位） / 终点网格（4 或 6 位）
- 正文：「TRY /api/v1/grid/distance?from=OM89&to=FN31 ↗ T3」
- 小标题：传播预测
- 正文：「PROPAGATION 01 个端点 E07 GET /api/v1/propagation/muf」
- 注记：「点对点 HF 传播预测：foF2 / MUF 与各波段可用性和可靠度（简化 VOACAP 模型）」
- 卡片（5 张）：发射端网格 / 接收端网格 / 月份 1–12，默认 10 / 太阳黑子数 0–400，默认 100 等 5 项
- 正文：「TRY /api/v1/propagation/muf?tx=OM89&rx=IO91&month=10&ssn=100&hour=12 ↗ T4」
- 小标题：计算
- 正文：「CALC 03 个端点 E08 GET /api/v1/units/convert」
- 注记：「单位换算：dBm ↔ mW / W、dB ↔ 倍率、MHz ↔ 波长」
- 卡片（3 张）：源单位：dbm / mw / w / db / ratio / mhz / m / 目标单位（与 from 同一组内，见上） / 待换算的数值
- 正文：「TRY /api/v1/units/convert?from=dbm&to=mw&value=30 ↗ E09 GET /api/v1/filter/design」
- 注记：「巴特沃斯 LC 滤波器设计：低通 / 高通 / 带通 / 带阻」
- 卡片（6 张）：lowpass / highpass / bandpass / bandstop / 阶数 1–5 / 截止频率 Hz（低通 / 高通必填）；带通 / 带阻改用 f0_hz + bw_hz / 中心频率 Hz（带通 / 带阻必填） 等 6 项
- 正文：「TRY /api/v1/filter/design?kind=lowpass&n=3&fc_hz=7100000&z0=50 ↗ E10 GET /api/v1/link-budget」
- 注记：「链路预算：自由空间损耗与接收功率（Friis 自由空间公式）」
- 卡片（6 张）：发射功率 dBm / 发射天线增益 dBi / 接收天线增益 dBi / 频率 MHz 等 6 项
- 正文：「TRY /api/v1/link-budget?tx_dbm=20&tx_gain_dbi=2&rx_gain_dbi=2&freq_mhz=146&dist_km=100 ↗ T5」
- 小标题：元信息
- 正文：「META 02 个端点 E11 GET /api/v1/status」
- 注记：「服务状态与已开放的端点清单」
- 正文：「NO QUERY · 无查询参数 TRY /api/v1/status ↗ E12 GET /api/v1/openapi.json」
- 注记：「OpenAPI 3.1 文档（由本契约表生成）」
- 正文：「NO QUERY · 无查询参数 TRY /api/v1/openapi.json ↗」
- 注记：「12 个端点（路径 / 标签 / 说明 / 参数 / 示例）与 28 个参数（名称 / 类型 / 必填 / 说明）逐字照录 api_v1::ENDPOINTS；标签 / 说明 / 参数说明经知识库词典翻译（48 个译键，枚举串 lowpass / highpass / band…」

**03 错误码 / FAULT CODES** · 4 个错误码 · 400 → 500 · 429 带 Retry-After
- 正文：「四条错误码照录契约表；HTTP 状态与 code 并排，说明句不改写。灯色只区分类别，不表示严重级别。」
- 卡片（4 张）：400 / 404 not_found 404 / 429 rate_limited 429 / 500 internal 500
- 注记：「4 个错误码（HTTP / code / 说明）逐字照录 api_v1::ERROR_CODES；PARAM / PATH / QUOTA / SERVICE 摘词与灯色是呈现派生。错误响应形（{ "error": { "code", "message" } }）已在 C3 约…」

**04 适用边界 / SCOPE** · 4 条说明 · 1 条静态托管边界
- 正文：「四条说明照录产品页；左侧编号与摘词只帮助扫读。最后一条是静态托管的边界：文档可读，接口不可用。」
- 卡片（4 张）：首批范围 / 上线节奏 / 模型口径 / 静态托管
- 注记：「4 条说明逐字照录 developers.rs::NOTES；N1–N4 与「首批范围 / 上线节奏 / 模型口径 / 静态托管」是从同一句摘出的标签，不是新增结论，也不承诺上线时间。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_developers`（[pg_developers.js](../modern/s9/src/pages/pg_developers.js)）；对应重设计文档 [`s9-open-api-page-redesign.md`](../modern/s9-open-api-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「五张等权文档卡」改成一张 API 接线台（API PATCH BAY）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（endpoints_are_well_formed_and_unique / openapi_lists_every_endpoint / quotas_are_sane 断言：12 个端点路径唯一、参数类型合法、OpenAPI 覆盖全部端点）；本页无加载 / 错误 / 空态；不展示接口在线状态 / 调用量

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/developers` 条目为 `custom: true`，页面文件 [`press/pages/developers.js`](press/pages/developers.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
