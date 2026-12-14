/* S9 CONSOLE · s9/src/pages/pg_developers.js · 开放 API（/developers）页面级板
   功能基线：crates/app/src/pages/developers.rs
   ——页头标题「开放 API」/ 副标题「版本化 · 可跨域 · 纯计算与静态数据」；
   接入约定 6 条（术语 + 说明）；配额与鉴权 2 段 + OpenAPI 链接；
   接口清单 12 个 GET 端点（路径 / 标签 / 说明 / 参数 / 示例）；
   错误码 4 行；说明 4 条；页尾由路由外壳追加相关主题 4 条，本路由无自测。
   数据基线：crates/core/src/api_v1.rs::{ENDPOINTS, ERROR_CODES, 三个配额 / 缓存常量}。
   版面：页头（身份 + 端口索引）→ 4 项读数 → 01 接入盘
        → 02 端点柜 → 03 错误码 → 04 适用边界 → 05 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。
   端口编号、标签编号、配额条长、灯色与摘词标签只服务扫读；
   原文整句仍在每条约定、每个端点、每个错误码与每条说明里。产品页未改。 */

/* crates/core/src/api_v1.rs::ENDPOINTS 的五个 tag（按首次出现顺序，原文照录）。
   en 是设计板微标签；产品用知识库译文显示 tag 本身。 */
S9.DEV_TAGS = [
  { id: 'T1', name: '参考数据', en: 'REFERENCE', tone: 'blue' },
  { id: 'T2', name: '网格计算', en: 'GRID MATH', tone: 'green' },
  { id: 'T3', name: '传播预测', en: 'PROPAGATION', tone: 'gold' },
  { id: 'T4', name: '计算', en: 'CALC', tone: 'accent' },
  { id: 'T5', name: '元信息', en: 'META', tone: 'steel' },
];

/* crates/core/src/api_v1.rs::ENDPOINTS（12 条，逐字照录；参数保持原序）。
   no 是呈现编号 E01–E12；tag 指向上面的五类标签。 */
S9.DEV_ENDPOINTS = [
  {
    no: 'E01',
    tag: 'T1',
    path: '/api/v1/dxcc',
    summary: 'DXCC 实体列表（340 个现行实体，游标分页）',
    params: [
      { name: 'limit', required: false, schema: 'integer', desc: '每页条数，1–200，默认 50' },
      { name: 'cursor', required: false, schema: 'string', desc: '上一页响应 meta.next_cursor 的值' },
    ],
    example: '/api/v1/dxcc?limit=5',
  },
  {
    no: 'E02',
    tag: 'T1',
    path: '/api/v1/dxcc/lookup',
    summary: '呼号 → DXCC 实体、CQ / ITU 分区与呼号结构解析（最长前缀匹配）',
    params: [
      {
        name: 'callsign',
        required: true,
        schema: 'string',
        desc: '呼号，支持 /P、/MM 等斜杠后缀，如 BA1XX、VP2E/W1AW',
      },
    ],
    example: '/api/v1/dxcc/lookup?callsign=BA1XX',
  },
  {
    no: 'E03',
    tag: 'T1',
    path: '/api/v1/bands',
    summary: '频谱波段划分表（带号、波长、业余业务划分与使用状态）',
    params: [],
    example: '/api/v1/bands',
  },
  {
    no: 'E04',
    tag: 'T2',
    path: '/api/v1/grid/to-latlon',
    summary: 'Maidenhead 网格 → 中心点经纬度',
    params: [{ name: 'grid', required: true, schema: 'string', desc: '4 或 6 位网格，如 FN31pr' }],
    example: '/api/v1/grid/to-latlon?grid=FN31pr',
  },
  {
    no: 'E05',
    tag: 'T2',
    path: '/api/v1/grid/from-latlon',
    summary: '经纬度 → 6 位 Maidenhead 网格',
    params: [
      { name: 'lat', required: true, schema: 'number', desc: '纬度，-90–90' },
      { name: 'lon', required: true, schema: 'number', desc: '经度，-180–180（东经为正）' },
    ],
    example: '/api/v1/grid/from-latlon?lat=31.23&lon=121.47',
  },
  {
    no: 'E06',
    tag: 'T2',
    path: '/api/v1/grid/distance',
    summary: '两个网格之间的大圆距离与双向方位角',
    params: [
      { name: 'from', required: true, schema: 'string', desc: '起点网格（4 或 6 位）' },
      { name: 'to', required: true, schema: 'string', desc: '终点网格（4 或 6 位）' },
    ],
    example: '/api/v1/grid/distance?from=OM89&to=FN31',
  },
  {
    no: 'E07',
    tag: 'T3',
    path: '/api/v1/propagation/muf',
    summary: '点对点 HF 传播预测：foF2 / MUF 与各波段可用性和可靠度（简化 VOACAP 模型）',
    params: [
      { name: 'tx', required: true, schema: 'string', desc: '发射端网格' },
      { name: 'rx', required: true, schema: 'string', desc: '接收端网格' },
      { name: 'month', required: false, schema: 'integer', desc: '月份 1–12，默认 10' },
      { name: 'ssn', required: false, schema: 'number', desc: '太阳黑子数 0–400，默认 100' },
      {
        name: 'hour',
        required: false,
        schema: 'number',
        desc: 'UTC 时刻 0–24，可为小数；省略时按路径日照最佳情况估算',
      },
    ],
    example: '/api/v1/propagation/muf?tx=OM89&rx=IO91&month=10&ssn=100&hour=12',
  },
  {
    no: 'E08',
    tag: 'T4',
    path: '/api/v1/units/convert',
    summary: '单位换算：dBm ↔ mW / W、dB ↔ 倍率、MHz ↔ 波长',
    params: [
      {
        name: 'from',
        required: true,
        schema: 'string',
        desc: '源单位：dbm / mw / w / db / ratio / mhz / m',
      },
      { name: 'to', required: true, schema: 'string', desc: '目标单位（与 from 同一组内，见上）' },
      { name: 'value', required: true, schema: 'number', desc: '待换算的数值' },
    ],
    example: '/api/v1/units/convert?from=dbm&to=mw&value=30',
  },
  {
    no: 'E09',
    tag: 'T4',
    path: '/api/v1/filter/design',
    summary: '巴特沃斯 LC 滤波器设计：低通 / 高通 / 带通 / 带阻',
    params: [
      { name: 'kind', required: true, schema: 'string', desc: 'lowpass / highpass / bandpass / bandstop' },
      { name: 'n', required: true, schema: 'integer', desc: '阶数 1–5' },
      {
        name: 'fc_hz',
        required: false,
        schema: 'number',
        desc: '截止频率 Hz（低通 / 高通必填）；带通 / 带阻改用 f0_hz + bw_hz',
      },
      { name: 'f0_hz', required: false, schema: 'number', desc: '中心频率 Hz（带通 / 带阻必填）' },
      { name: 'bw_hz', required: false, schema: 'number', desc: '带宽 Hz（带通 / 带阻必填）' },
      { name: 'z0', required: false, schema: 'number', desc: '特征阻抗 Ω，默认 50' },
    ],
    example: '/api/v1/filter/design?kind=lowpass&n=3&fc_hz=7100000&z0=50',
  },
  {
    no: 'E10',
    tag: 'T4',
    path: '/api/v1/link-budget',
    summary: '链路预算：自由空间损耗与接收功率（Friis 自由空间公式）',
    params: [
      { name: 'tx_dbm', required: true, schema: 'number', desc: '发射功率 dBm' },
      { name: 'tx_gain_dbi', required: true, schema: 'number', desc: '发射天线增益 dBi' },
      { name: 'rx_gain_dbi', required: true, schema: 'number', desc: '接收天线增益 dBi' },
      { name: 'freq_mhz', required: true, schema: 'number', desc: '频率 MHz' },
      { name: 'dist_km', required: true, schema: 'number', desc: '距离 km' },
      { name: 'extra_loss_db', required: false, schema: 'number', desc: '馈线等附加损耗 dB，默认 0' },
    ],
    example: '/api/v1/link-budget?tx_dbm=20&tx_gain_dbi=2&rx_gain_dbi=2&freq_mhz=146&dist_km=100',
  },
  {
    no: 'E11',
    tag: 'T5',
    path: '/api/v1/status',
    summary: '服务状态与已开放的端点清单',
    params: [],
    example: '/api/v1/status',
  },
  {
    no: 'E12',
    tag: 'T5',
    path: '/api/v1/openapi.json',
    summary: 'OpenAPI 3.1 文档（由本契约表生成）',
    params: [],
    example: '/api/v1/openapi.json',
  },
];

/* crates/core/src/api_v1.rs::ERROR_CODES（4 条，逐字照录）。
   led / tone 只是呈现派生：灯色区分类别，不表示严重级别。 */
S9.DEV_ERRORS = [
  {
    http: '400',
    code: 'invalid_parameter',
    desc: '参数缺失，或格式 / 取值范围非法（message 中指明具体参数）',
    tone: 'gold',
    led: 'PARAM',
  },
  {
    http: '404',
    code: 'not_found',
    desc: '路径未定义，或呼号无法归属任何 DXCC 实体（如 /MM 海上移动）',
    tone: 'steel',
    led: 'PATH',
  },
  {
    http: '429',
    code: 'rate_limited',
    desc: '超过配额；响应带 Retry-After（秒），到期后重试或改用 API key',
    tone: 'accent',
    led: 'QUOTA',
  },
  { http: '500', code: 'internal', desc: '服务内部错误，可稍后重试', tone: 'red', led: 'SERVICE' },
];

/* crates/app/src/pages/developers.rs 的 CONVENTIONS（术语 + 说明，逐字照录）。
   en 是设计板微标签；产品走界面词典。 */
S9.DEV_CONVENTIONS = [
  {
    no: 'C1',
    name: '基础地址',
    en: 'BASE URL',
    tone: 'accent',
    desc: '同站点域名下的 /api/v1/*；全部为 GET 请求，返回 JSON。',
  },
  {
    no: 'C2',
    name: '成功响应',
    en: 'SUCCESS',
    tone: 'blue',
    desc: '{ "data": …, "meta": { "source": … } }；列表接口的 meta 带 total 与 next_cursor。',
  },
  {
    no: 'C3',
    name: '错误响应',
    en: 'ERROR',
    tone: 'gold',
    desc: '{ "error": { "code": …, "message": … } }，code 见下方错误码表。',
  },
  {
    no: 'C4',
    name: '跨域 CORS',
    en: 'CORS',
    tone: 'green',
    desc: '对任意来源开放（只读 GET），网页前端可直接 fetch，无需自建代理。',
  },
  {
    no: 'C5',
    name: '条件请求',
    en: 'ETAG / 304',
    tone: 'violet',
    desc: '响应带 ETag；再次请求带 If-None-Match，内容未变化时返回 304，不消耗流量。',
  },
  {
    no: 'C6',
    name: '版本策略',
    en: 'VERSIONING',
    tone: 'steel',
    desc: 'v1 发布后向后兼容：只增字段、不改含义；破坏性变更会升到 v2 并保留 v1 一段时间。',
  },
];

/* crates/app/src/pages/developers.rs 的 NOTES（4 条，逐字照录）。
   label 只从同一句摘词，不是新增结论。 */
S9.DEV_NOTES = [
  {
    no: 'N1',
    label: '首批范围',
    tone: 'blue',
    text: '首批只开放纯计算与静态参考数据，不依赖任何上游服务，结果稳定、可放心做长时间缓存。',
  },
  {
    no: 'N2',
    label: '上线节奏',
    tone: 'green',
    text: '引用型接口（太阳活动、中继台、POTA / SOTA）会在复用服务端缓存后陆续开放，并保证缓存 TTL 不低于站内接口，避免放大对上游的压力。',
  },
  {
    no: 'N3',
    label: '模型口径',
    tone: 'gold',
    text: '传播预测使用简化 VOACAP 模型，适合估算趋势与规划操作时段，不等同于专业电离层预测软件。',
  },
  {
    no: 'N4',
    label: '静态托管',
    tone: 'accent',
    text: '纯静态托管（无后端）时本页文档仍可阅读，但接口不可用。',
  },
];

/* 页尾相关主题：core::related::RELATED 的 /developers 四条（逐字）。 */
S9.DEV_RELATED = [
  { label: '呼号知识', path: '/callsign' },
  { label: '网格定位', path: '/grid' },
  { label: '传播预测', path: '/muf' },
  { label: '开源项目与 DIY', path: '/open-source' },
];

S9.DEV_TEXT = {
  kicker: 'ADVANCED / OPEN API · V1 CONTRACT',
  title: '开放 API',
  en: 'OPEN API',
  sub: '版本化 · 可跨域 · 纯计算与静态数据',
  connect: '01 接入盘 / CONNECT',
  bay: '02 端点柜 / ENDPOINT BAY',
  faults: '03 错误码 / FAULT CODES',
  scope: '04 适用边界 / SCOPE',
  after: '05 页尾 / AFTER',
};

/* crates/core/src/api_v1.rs 的三个常量（快照）：配额 30 / 600 次每分、缓存 3600 秒。 */
S9.DEV_QUOTA = { anon: 30, keyed: 600, cache: 3600 };

/* 计数全部取真实集合长度：参数 28 = 12 个端点的 params 之和；
   原文 49 = 标签 5 + 端点说明 12 + 参数说明 28 + 错误码说明 4；
   译键 48 = 49 − 枚举串 lowpass / highpass / bandpass / bandstop（不译）。
   界面词条 30 = 页面标题 / 副标题 2 + 章节标题 5 + 约定 12 + 配额 2 + OpenAPI 链接 1
   + 错误码表头 3（说明与章节标题共用）+ 必填 / 可选 2 + 说明 4 − 共用 1。 */
S9.DEV_COUNT = (() => {
  const endpoints = S9.DEV_ENDPOINTS.length;
  const tags = S9.DEV_TAGS.length;
  const params = S9.DEV_ENDPOINTS.reduce((n, e) => n + e.params.length, 0);
  const required = S9.DEV_ENDPOINTS.reduce((n, e) => n + e.params.filter(p => p.required).length, 0);
  const errors = S9.DEV_ERRORS.length;
  const conventions = S9.DEV_CONVENTIONS.length;
  const notes = S9.DEV_NOTES.length;
  const strings = tags + endpoints + params + errors;
  return {
    endpoints,
    tags,
    params,
    required,
    optional: params - required,
    errors,
    conventions,
    notes,
    examples: endpoints,
    strings,
    translated: strings - 1,
    uiStrings: 30,
    search: endpoints,
    related: S9.DEV_RELATED.length,
  };
})();

/* ---------- 渲染辅助 ---------- */
S9.devTag = (id) => S9.DEV_TAGS.find(t => t.id === id);

S9.devTagCount = (id) => S9.DEV_ENDPOINTS.filter(e => e.tag === id).length;

S9.devMaxTagCount = () => Math.max(...S9.DEV_TAGS.map(t => S9.devTagCount(t.id)));

S9.devPad = (n) => String(n).padStart(2, '0');


S9.devTagRow = (t) => {
  const count = S9.devTagCount(t.id);
  const width = Math.round(count / S9.devMaxTagCount() * 100);
  return `<div class="s9-dev-index-row" data-tone="${t.tone}" role="listitem">
    <span class="s9-dev-index-no s9-mono">${t.id}</span>
    <span class="s9-dev-index-name">${escText(t.name)}</span>
    <span class="s9-dev-index-count s9-mono">${S9.devPad(count)}</span>
    <i class="s9-dev-index-bar" aria-hidden="true"><b style="width:${width}%"></b></i>
  </div>`;
};

S9.devConvention = (c) => `<div class="s9-dev-term" data-tone="${c.tone}" role="listitem">
  <span class="s9-dev-term-no s9-mono">${c.no}</span>
  <div class="s9-dev-term-main">
    <div class="s9-dev-term-head">
      <h4>${escText(c.name)}</h4>
      <span class="s9-dev-term-en s9-mono">${escText(c.en)}</span>
    </div>
    <p>${escText(c.desc)}</p>
  </div>
</div>`;

S9.devParam = (p) => `<div class="s9-dev-param" data-req="${p.required ? '1' : '0'}" role="listitem">
  <div class="s9-dev-param-top">
    <code class="s9-mono">${escText(p.name)}</code>
    <span class="s9-dev-schema s9-mono">${escText(p.schema)}</span>
    <span class="s9-dev-req s9-mono">${p.required ? '必填' : '可选'}</span>
  </div>
  <p>${escText(p.desc)}</p>
</div>`;

/* 单数类别的最后一张卡横跨两列：避免货架留出空槽；只改卡片宽度与参数列数，
   不改变顺序、字段与原文。 */
S9.devEndpoint = (e, wide = false) => {
  const params = e.params.length
    ? `<div class="s9-dev-params" role="list" aria-label="${escText(e.path)} 的查询参数">
        ${e.params.map(S9.devParam).join('')}
      </div>`
    : `<p class="s9-dev-noquery s9-mono">NO QUERY · 无查询参数</p>`;
  return `<article class="s9-dev-card"${wide ? ' data-wide="1"' : ''} data-tone="${S9.devTag(e.tag).tone}" aria-labelledby="dev-${e.no.toLowerCase()}">
    <div class="s9-dev-card-head">
      <span class="s9-dev-card-no s9-mono">${e.no}</span>
      <span class="s9-dev-method s9-mono">GET</span>
      <code class="s9-dev-path s9-mono" id="dev-${e.no.toLowerCase()}">${escText(e.path)}</code>
    </div>
    <p class="s9-dev-summary">${escText(e.summary)}</p>
    ${params}
    <a class="s9-dev-example" href="${escText(e.example)}" target="_blank" rel="noopener noreferrer" aria-label="打开示例请求 ${escText(e.example)}">
      <span class="s9-mono">TRY</span>
      <code class="s9-mono">${escText(e.example)}</code>
      <span class="s9-mono" aria-hidden="true">↗</span>
    </a>
  </article>`;
};

S9.devTagRack = (t) => {
  const items = S9.DEV_ENDPOINTS.filter(e => e.tag === t.id);
  const id = `dev-bay-${t.id.toLowerCase()}`;
  return `<section class="s9-dev-bay-tag" data-tone="${t.tone}" aria-labelledby="${id}">
    <div class="s9-dev-bay-head">
      <span class="s9-dev-bay-no s9-mono">${t.id}</span>
      <h4 id="${id}">${escText(t.name)}</h4>
      <span class="s9-dev-bay-en s9-mono">${escText(t.en)}</span>
      <span class="s9-dev-bay-count s9-mono">${S9.devPad(items.length)} 个端点</span>
    </div>
    <div class="s9-dev-cards">${items.map((e, i) => S9.devEndpoint(e, i === items.length - 1 && items.length % 2 === 1)).join('')}</div>
  </section>`;
};

S9.devMeter = (label, value, pct, note, tone) => `<div class="s9-dev-meter" data-tone="${tone}">
  <div class="s9-dev-meter-top"><span class="s9-mono">${escText(label)}</span><b class="s9-mono">${value}</b></div>
  <i class="s9-dev-meter-bar" aria-hidden="true"><b style="width:${pct}%"></b></i>
  <span class="s9-dev-meter-note">${escText(note)}</span>
</div>`;

S9.devFault = (f) => `<div class="s9-dev-fault" data-tone="${f.tone}" role="listitem">
  <div class="s9-dev-fault-top">
    <i class="s9-dev-led" aria-hidden="true"></i>
    <span class="s9-mono">HTTP · ${f.http}</span>
    <span class="s9-dev-fault-tag s9-mono">${escText(f.led)}</span>
  </div>
  <div class="s9-dev-fault-code">
    <b class="s9-mono">${f.http}</b>
    <code class="s9-mono">${escText(f.code)}</code>
  </div>
  <p>${escText(f.desc)}</p>
</div>`;

S9.devScopeNote = (n) => `<div class="s9-dev-note" data-tone="${n.tone}" role="listitem">
  <span class="s9-dev-note-no s9-mono">${n.no}</span>
  <div>
    <span class="s9-dev-note-label s9-mono">${escText(n.label)}</span>
    <p>${escText(n.text)}</p>
  </div>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_developers = () => {
  const C = S9.DEV_COUNT;
  const T = S9.DEV_TEXT;
  const Q = S9.DEV_QUOTA;
  const ratio = Q.keyed / Q.anon;
  const contract = S9.routeDataContract('/developers', 'advanced');

  /* ---------- 页头：身份 + 端口索引 ---------- */
  const index = `<aside class="s9-dev-index" aria-label="端口索引：五类标签与全部只读端点">
    <div class="s9-dev-index-head">
      <span class="s9-mono">PORT INDEX · 端口索引</span>
      <b class="s9-mono">${C.tags} BANKS</b>
    </div>
    <div class="s9-dev-index-body" role="list">${S9.DEV_TAGS.map(S9.devTagRow).join('')}</div>
    <div class="s9-dev-index-foot">
      <div class="s9-dev-index-split">
        <span><b class="s9-mono">GET ${S9.devPad(C.endpoints)}</b>只读</span>
        <span><b class="s9-mono">WRITE 00</b>无写接口</span>
      </div>
      <div class="s9-dev-index-quota">
        <span class="s9-mono">QUOTA</span>
        <b class="s9-mono">${Q.anon} / ${Q.keyed}</b>
        <span class="s9-mono">REQ·MIN</span>
      </div>
      <span class="s9-dev-index-note">柱长只表示每类端点数；标签顺序照录 core。全部为 GET，没有写接口，也没有排序或推荐。</span>
    </div>
  </aside>`;

  const head = `<div class="s9-dev-head" ${S9.attrI(1)}>
    <div class="s9-dev-head-main">
      <span class="s9-dev-kicker s9-mono">${T.kicker}</span>
      <div class="s9-dev-title-row">
        <h2 class="s9-h s9-dev-title">${T.title}</h2>
        <span class="s9-dev-title-en s9-mono">${T.en}</span>
        <span class="s9-dev-count s9-mono">${C.endpoints} 个端点 · ${C.tags} 类标签 · ${C.params} 个参数 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-dev-sub">${T.sub}</p>
      <p class="s9-dev-intro">这是一张接入盘：六条接线约定、两档配额、十二个只读端点按五类标签挂进柜里。路径、说明、参数、示例与错误码逐条照录 <span class="s9-mono">ham_web_core::api_v1</span>；示例地址只有在站点带后端时才会返回 JSON。</p>
      <div class="s9-dev-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-dev-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>读约定</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>查端点</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>试示例</span>
      </div>
      <div class="s9-dev-tags">${F.tag(`GET ×${C.endpoints}`, { tone: 'green' })}${F.tag('CORS · ANY', { tone: 'blue' })}${F.tag('ETAG · 304', { tone: 'gold' })}${F.tag('V1 · 稳定', { tone: 'accent' })}${F.tag(`CACHE · ${Q.cache}S`)}</div>
      <p class="s9-dev-bound"><span class="s9-mono">SCOPE</span>文档页本身是纯静态：没有后端时本页仍可读，但十二个端点都不可用。本板不发请求、不探测在线状态、不展示调用量，也不提供 key 申请；示例地址点击后在浏览器打开 JSON。</p>
    </div>
    <div class="s9-dev-head-side">${index}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-dev-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('dev', S9.devPad(C.endpoints), '个', '端点', 'E01 → E12 · 全部 GET', 'accent')}
    ${F.readoutCard('dev', S9.devPad(C.tags), '类', '标签', '参考 → 元信息', 'blue')}
    ${F.readoutCard('dev', S9.devPad(C.params), '个', '查询参数', `必填 ${C.required} · 可选 ${C.optional}`, 'green')}
    ${F.readoutCard('dev', S9.devPad(C.errors), '个', '错误码', '400 → 500', 'gold')}
  </div>`;

  /* ---------- 01 接入盘 ---------- */
  const terms = `<div class="s9-dev-terms" role="list" aria-label="六条接入约定">${S9.DEV_CONVENTIONS.map(S9.devConvention).join('')}</div>`;
  const quota = `<aside class="s9-dev-quota" aria-label="配额、缓存与 OpenAPI 文档">
    <div class="s9-dev-quota-head">
      <span class="s9-mono">配额与鉴权 · QUOTA &amp; AUTH</span>
      <span class="s9-dev-quota-ratio s9-mono">×${ratio}</span>
    </div>
    ${S9.devMeter('ANON · IP / MIN', `${Q.anon}`, Math.round(Q.anon / Q.keyed * 100), '匿名 · 不带 key', 'blue')}
    ${S9.devMeter('KEY · BEARER / MIN', `${Q.keyed}`, 100, 'Authorization: Bearer <key>', 'accent')}
    <div class="s9-dev-cache">
      <span class="s9-mono">CACHE · MAX-AGE</span>
      <b class="s9-mono">${Q.cache} s</b>
    </div>
    <p class="s9-dev-quota-text">${escText(`匿名访问：每 IP 每分钟 ${Q.anon} 次。请求头携带 Authorization: Bearer <key> 后提升到每分钟 ${Q.keyed} 次。`)}</p>
    <p class="s9-dev-quota-text">${escText(`key 只用于区分配额档位与统计，不做敏感鉴权；成功响应的缓存时长为 ${Q.cache} 秒。需要 key 请联系站点维护者。`)}</p>
    <a class="s9-dev-openapi" href="/api/v1/openapi.json" target="_blank" rel="noopener noreferrer">
      <span class="s9-dev-openapi-label">
        <span class="s9-mono">OPENAPI 3.1</span>
        <b>下载 OpenAPI 3.1 文档（openapi.json）</b>
      </span>
      <span class="s9-mono" aria-hidden="true">↗</span>
    </a>
  </aside>`;

  const connect = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dev-connect-h">接入盘：六条约定、两档配额与一份 OpenAPI 文档</h3>
    <p class="s9-dev-intro-p">「接入约定」六条按产品原序排成两列；右侧是「配额与鉴权」的两档配额与缓存读数。条款与两段配额原文一句不改，表头、条号与配额条长只服务扫读。</p>
    <div class="s9-dev-connect">${terms}${quota}</div>
    <div class="s9-dev-foot">${F.note(`约定 12 段与配额 2 段逐字照录 crates/app/src/pages/developers.rs 的 CONVENTIONS 与两段配额文案；${Q.anon} / ${Q.keyed} / ${Q.cache} 三个数值来自 api_v1 的三个常量。C1–C6、×${ratio}、${Math.round(Q.anon / Q.keyed * 100)}% / 100% 条长与 ANON / KEY 标签是呈现派生，不构成额外承诺。`)}</div>
  `, { className: 's9-dev-connect-panel', attrs: `aria-labelledby="dev-connect-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.connect, `${C.conventions} 条约定 · 2 档配额 · 1 份 OpenAPI · ${Q.cache}s 缓存`) })}`;

  /* ---------- 02 端点柜 ---------- */
  const bay = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dev-bay-h">端点柜：十二个只读端点</h3>
    <p class="s9-dev-intro-p">「接口清单」的十二个端点按 core 的展示顺序挂进五类标签；标签内顺序仍是原序。每张端口卡给出编号、路径、一句话说明、查询参数与示例地址；参数行保留类型与必填 / 可选，示例地址就是产品页上的可点击链接。</p>
    <div class="s9-dev-bay">${S9.DEV_TAGS.map(S9.devTagRack).join('')}</div>
    <div class="s9-dev-foot">${F.note(`${C.endpoints} 个端点（路径 / 标签 / 说明 / 参数 / 示例）与 ${C.params} 个参数（名称 / 类型 / 必填 / 说明）逐字照录 api_v1::ENDPOINTS；标签 / 说明 / 参数说明经知识库词典翻译（${C.translated} 个译键，枚举串 lowpass / highpass / bandpass / bandstop 不译）。E01–E12、T1–T5 与 NO QUERY 是呈现派生。`)}</div>
  `, { className: 's9-dev-bay-panel', attrs: `aria-labelledby="dev-bay-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.bay, `${C.endpoints} 个端点 · ${C.tags} 类标签 · ${C.params} 个参数 · 全部 GET`) })}`;

  /* ---------- 03 错误码 ---------- */
  const faults = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dev-faults-h">错误码：四个固定状态</h3>
    <p class="s9-dev-intro-p">四条错误码照录契约表；HTTP 状态与 code 并排，说明句不改写。灯色只区分类别，不表示严重级别。</p>
    <div class="s9-dev-faults" role="list" aria-label="四个错误码">${S9.DEV_ERRORS.map(S9.devFault).join('')}</div>
    <div class="s9-dev-foot">${F.note('4 个错误码（HTTP / code / 说明）逐字照录 api_v1::ERROR_CODES；PARAM / PATH / QUOTA / SERVICE 摘词与灯色是呈现派生。错误响应形（{ "error": { "code", "message" } }）已在 C3 约定里，不在此重复。')}</div>
  `, { className: 's9-dev-faults-panel', attrs: `aria-labelledby="dev-faults-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.faults, `${C.errors} 个错误码 · 400 → 500 · 429 带 Retry-After`) })}`;

  /* ---------- 04 适用边界 ---------- */
  const scope = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dev-scope-h">适用边界：四条说明</h3>
    <p class="s9-dev-intro-p">四条说明照录产品页；左侧编号与摘词只帮助扫读。最后一条是静态托管的边界：文档可读，接口不可用。</p>
    <div class="s9-dev-scope" role="list" aria-label="四条说明">${S9.DEV_NOTES.map(S9.devScopeNote).join('')}</div>
    <div class="s9-dev-foot">${F.note('4 条说明逐字照录 developers.rs::NOTES；N1–N4 与「首批范围 / 上线节奏 / 模型口径 / 静态托管」是从同一句摘出的标签，不是新增结论，也不承诺上线时间。')}</div>
  `, { className: 's9-dev-scope-panel', attrs: `aria-labelledby="dev-scope-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(T.scope, `${C.notes} 条说明 · 1 条静态托管边界`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dev-after-h">页尾：自测缺席、相关主题四条与溯源缺席</h3>
    <div class="s9-dev-after-body">
      <div class="s9-dev-after-cell">
        <div class="s9-dev-after-head"><span class="s9-dev-after-no s9-mono" aria-hidden="true">01</span><span class="s9-dev-after-flag s9-mono">未登记</span></div>
        <div class="s9-dev-after-figure"><span class="s9-dev-after-num s9-mono">0</span><span class="s9-dev-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/developers 不在 topic_quiz::TOPIC_TOPS，产品页不追加 TopicQuiz 块；本板不画假题目、不留空壳。</p>
      </div>
      <div class="s9-dev-after-cell">
        <div class="s9-dev-after-head"><span class="s9-dev-after-no s9-mono" aria-hidden="true">02</span><span class="s9-dev-after-flag s9-mono">静态登记</span></div>
        <div class="s9-dev-after-figure"><span class="s9-dev-after-num s9-mono">${C.related}</span><span class="s9-dev-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-dev-after-topics">${S9.DEV_RELATED.map(x => F.tag(escText(x.label))).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记：呼号知识 / 网格定位 / 传播预测 / 开源项目与 DIY。跳转后离开本页，本板只标位置与顺序。</p>
      </div>
      <div class="s9-dev-after-cell">
        <div class="s9-dev-after-head"><span class="s9-dev-after-no s9-mono" aria-hidden="true">03</span><span class="s9-dev-after-flag s9-mono">未挂载</span></div>
        <div class="s9-dev-after-figure"><span class="s9-dev-after-num s9-mono">—</span><span class="s9-dev-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">DevelopersPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-dev-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-dev-after', attrs: `aria-labelledby="dev-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 0 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    [`${C.endpoints} 个端点`, '路径 / 标签 / 说明 / 参数 / 示例逐字显示', '原文照录'],
    [`${C.params} 个参数`, `必填 ${C.required} / 可选 ${C.optional}，类型保持 string / number / integer`, '数据事实'],
    [`${C.tags} 类标签`, '参考数据 3 / 网格计算 3 / 传播预测 1 / 计算 3 / 元信息 2', '数据事实'],
    [`${C.errors} 个错误码`, '400 / 404 / 429 / 500 与 code 逐字显示', '原文照录'],
    [`${C.conventions} 条约定`, '术语 + 说明，按产品原序两列', '原文照录'],
    ['2 条配额', `匿名 ${Q.anon} / 带 key ${Q.keyed} 次每分`, '原文照录'],
    [`${Q.cache} 秒缓存`, '成功响应的 max-age', '原文照录'],
    [`${C.examples} 个示例`, '全部是 core 原文里的可点击地址', '原文'],
    [`${C.strings} 段原文`, `${C.tags} 标签 + ${C.endpoints} 说明 + ${C.params} 参数说明 + ${C.errors} 错误说明`, '原文照录'],
    [`${C.translated} 个译键`, `${C.strings} − 1 个枚举串（lowpass / …）`, '译文层'],
    [`${C.uiStrings} 个界面词条`, '章节 / 约定 / 配额 / 链接 / 表头 / 必填与可选 / 说明', '译文层'],
    [`${C.search} 条站内搜索`, `${C.endpoints} 个端点，另有路由入口 1 条`, '外壳能力'],
    [`${ratio}× 配额比例`, `${Q.keyed} ÷ ${Q.anon}；条长只表示比例`, '呈现派生'],
    ['5 行标签索引', '每类端点数 + 柱长', '呈现派生'],
    ['端口编号 E01–E12 / 标签 T1–T5', '按 core 的展示顺序', '呈现派生'],
    ['页尾自测', '/developers 不在 TOPIC_TOPS，整块不出现', '缺席'],
    ['相关主题', `${C.related} 条，静态登记`, '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['窄屏', '单列，路径 / 示例换行不截断，页面不横向滚', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('缺席') || n.includes('译文') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：12 个端点、5 个标签、6 条约定与 4 条说明都是编译期常量，页面不发请求。页尾自测因未登记而整块不出现；相关主题稳定为 4 条。', { tone: 'info' })}
      <div class="s9-dev-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：自测未登记、相关主题已登记；页面主体不补 0、不补示例读数、不补在线状态。')}
    `, { className: 's9-dev-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态契约只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-dev-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-dev-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-dev-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左侧文字 + 右侧 360px 端口索引；4 项读数一行；01 约定两列 + 右侧配额；02 每类标签两张端点卡；03 四个错误码一行；04 说明两列；05 页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，端口索引整宽且 ≤ 480px；读数 2×2；01 约定两列、配额移到下方；02 端点卡单列；03 错误码 2×2；04 说明两列；05 页尾单列。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 约定单列、配额单列；02 端点卡单列，参数行折行；03 错误码单列；04 说明单列；05 页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 12 个端点、5 类标签与 28 个参数；路径、示例与长句换行不截断，页面与卡片内都不横向滚。')}
    </div>
    <div class="s9-dev-layouts-foot">${F.note('本页没有输入、筛选、排序、搜索、收藏、详情、下载（除 OpenAPI 链接）、评分或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-dev-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 一条阅读顺序') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-dev-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 network / 签名 read', 'registry.rs · shell.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('端点条目'), `${C.endpoints} 条 × 5 字段：路径 / 标签 / 说明 / 参数 / 示例（逐字）`, 'ham_web_core::api_v1::ENDPOINTS', F.badge('静态数据', 'accent')],
          [F.mono('参数条目'), `${C.params} 条 × 4 字段：名称 / 必填 / 类型 / 说明（逐字）`, 'ENDPOINTS[].params', F.badge('静态数据', 'accent')],
          [F.mono('错误码'), `${C.errors} 条 × 3 字段：HTTP / code / 说明（逐字）`, 'ham_web_core::api_v1::ERROR_CODES', F.badge('静态数据', 'accent')],
          [F.mono('接入约定'), `${C.conventions} 条 × 2 段：术语 + 说明（页面内文案）`, 'developers.rs::CONVENTIONS · 界面词典', F.badge('原文照录', 'accent')],
          [F.mono('配额与缓存'), `${Q.anon} / ${Q.keyed} 次每分 · ${Q.cache} 秒 max-age`, 'ANON_LIMIT_PER_MIN / KEYED_LIMIT_PER_MIN / CACHE_MAX_AGE_SECS', F.badge('静态常量', 'accent')],
          [F.mono('说明'), `${C.notes} 条：范围 / 节奏 / 模型口径 / 静态托管`, 'developers.rs::NOTES', F.badge('原文照录', 'accent')],
          [F.mono('页面头计数'), `${C.endpoints} 端点 · ${C.tags} 标签 · ${C.params} 参数 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('标签索引'), '5 行分类 + 每类端点数 + 柱长', '只复述标签与端点数，不是推荐度', F.badge('呈现派生')],
          [F.mono('端口 / 标签编号'), 'E01–E12 · T1–T5', '按 core 原序生成', F.badge('呈现派生')],
          [F.mono('配额条 / 比例'), `${Math.round(Q.anon / Q.keyed * 100)}% / 100% 条长 · ×${ratio}`, `${Q.anon} ÷ ${Q.keyed}；只表示配额比例`, F.badge('呈现派生')],
          [F.mono('错误灯与摘词'), 'PARAM / PATH / QUOTA / SERVICE', '从 code 与说明摘出，不表示严重级别', F.badge('呈现派生')],
          [F.mono('页尾自测'), '0 题：/developers 不在 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS 未登记', F.badge('缺席')],
          [F.mono('相关主题'), `${C.related} 条：呼号知识 · 网格定位 · 传播预测 · 开源项目与 DIY`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条端点 + 路由入口 1 条`, 'core::search::triples', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.translated} 个 core 译键 + ${C.uiStrings} 个界面词条`, 'data/knowledge-i18n/{en,es}/api_v1.json · data/i18n/{zh,en,es}', F.badge('译文层')],
          [F.mono('溯源'), '无', 'DevelopersPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空（endpoints_are_well_formed_and_unique / openapi_lists_every_endpoint / quotas_are_sane 断言）', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求 / 不探测在线状态', '页面只读；示例与 OpenAPI 链接离开本站', F.badge('只读')],
          [F.mono('工具边界'), '呼号 /callsign；网格 /grid；传播 /muf；开源 /open-source', '本页不引用这些页面的读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.tags} 标签 + ${C.endpoints} 端点说明 + ${C.params} 参数说明 + ${C.errors} 错误说明；其中 ${C.translated} 段有 en / es 译文，枚举串 lowpass / highpass / bandpass / bandstop 不译。${Q.anon} / ${Q.keyed} / ${Q.cache} 与 ${ratio}× 只复述常量，不换算成功率、流量或时长承诺。`)}
    ${F.note('页尾相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL，也不检查示例地址是否在线。')}
  `, { className: 's9-dev-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 「01 接入约定」卡；端点清单在 900px 以下才开始', '页头 + **360px 端口索引** + 4 项读数 + 三步读法；先看到 5 类标签与 12 个 GET 端点'],
    ['结构', '接入约定 / 配额与鉴权 / 接口清单 / 错误码 / 说明 五张卡等权平铺', '**页头 → 01 接入盘 → 02 端点柜 → 03 错误码 → 04 适用边界 → 05 页尾**；约定与配额合成一块，端点成为主体'],
    ['接入约定', '`<dl>` 两列术语 / 定义，没有条号', '**6 只接线端子 C1–C6**：条号 / 术语 / 英文微标签 / 原句；与配额并排'],
    ['配额与鉴权', '独立卡里的两段文字 + 一个链接；30 与 600 埋在句中', `**右侧配额列**：${Q.anon} / ${Q.keyed} 两格读数 + ${Math.round(Q.anon / Q.keyed * 100)}% / 100% 条长 + ×${ratio} + ${Q.cache}s + 两段原文 + OpenAPI 下载块`],
    ['端点呈现', '一张 2,184px 的长卡：12 行不断，tag 只是路径后的描边小签', '**5 层标签柜 + 12 张端口卡 E01–E12**：GET 徽标 / 路径 / 说明 / 参数行 / TRY 地址；参数独立成行'],
    ['错误码', '296px 的三列表格，429 与其它三行同权', '**4 只故障灯**：HTTP 大号读数 + code + 说明；429 带 Retry-After，灯色只分类别'],
    ['说明', '329px 的圆点列表', '**4 张边界单 N1–N4**：编号 / 摘词 / 原句；静态托管一条留在最后'],
    ['页尾', '相关主题 4 条直接接在说明卡后，没有自测', '**05 页尾三格**：自测 0 题（缺席）/ 相关 4 / 溯源缺席，位置与行为不变'],
    ['手机', '单列 4,955px；端点清单 2,654px；表头与路径挤在一起', '端口索引整宽、读数 2×2、端点卡单列；路径 / 示例换行不截断，不横向滚'],
    ['视觉', '文档式卡片、表格与浅底示例框，缺少「接入」感', '**接线台 / 端口柜 / 配额表 / 故障灯 / OpenAPI 插口**；颜色只区分标签与错误类别'],
    ['能力', '6 约定 + 12 端点 + 4 错误码 + 4 说明的静态文档', '**一条不多**：无搜索 / 筛选 / 排序 / 收藏 / 详情 / 在线状态 / 调用量 / key 申请 / 评分 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-dev-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页尺寸与逐项对照见 docs/design/modern/s9-open-api-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-dev-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-dev-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 端口索引 + 读法）→ 4 项读数 → 01 接入盘 → 02 端点柜 → 03 错误码 → 04 适用边界 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.endpoints} 个端点 × 5 字段 + ${C.params} 个参数 × 4 字段 + ${C.errors} 个错误码 + ${C.conventions} 条约定 + ${C.notes} 条说明；无输入 / 筛选 / 排序 / 在线状态 / 调用量 / 存储。`],
          ['相邻页面', '/callsign 呼号知识；/grid 网格定位；/muf 传播预测；/open-source 开源项目与 DIY。本页只做静态接入契约。'],
          ['覆盖路由', '/developers · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dev-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · API PATCH BAY', 'advanced 族 · 静态契约') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dev-page">
    ${head}
    ${readout}
    ${connect}
    ${bay}
    ${faults}
    ${scope}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
