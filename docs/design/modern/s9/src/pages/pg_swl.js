/* S9 CONSOLE · s9/src/pages/pg_swl.js · SWL 短波监听（/swl）页面级板
   功能基线：crates/app/src/pages/swl.rs（KnowledgePage + 3 个静态区块）
   + crates/core/src/swl.rs::{SWL_TARGETS 6 行 × 3 字段, SWL_BANDS 9 行 × 2 字段,
     SWL_TIPS 5 条}
   + 路由外壳：/swl 登记在 topic_quiz::TOPIC_TOPS（操作）与 related::RELATED，
     页尾追加「自测 3 题」与「相关主题」3 条；SwlPage 没有 ProvenanceNote。
   版面：页头（身份 + 米波段鼓 + 三步读法）→ 4 项读数
        → 01 监听目标（A 直接收听 / B 看图文 / C 交给软件）
        → 02 广播米波段（低段 / 中段 / 高段 + 昼夜读法）
        → 03 开机顺序（01–04 四步 + 05 发射红线）
        → 04 页尾（自测 3 题 / 相关 3 条 / 溯源缺席）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   41 段原文（6 × 3 + 9 × 2 + 5）是 core 的逐字快照；A/B/C 分组、T1–T6、B1–B9、
   低/中/高段、四条开机步骤、摘词与米波段鼓只服务扫读，不新增台站、频率、功率、
   可收时段或设备建议。真实口径与差异见 docs/design/modern/s9-swl-page-redesign.md。 */

/* crates/core/src/swl.rs::SWL_TARGETS（6 行：名称 / 类别 / 说明逐字照录）。
   group 只决定呈现分组（按接收方式），tone / glyph / en / tags 只服务扫读。 */
S9.SWL_TARGETS = [
  {
    id: 'broadcast',
    no: 'T1',
    group: 'live',
    tone: 'accent',
    glyph: 'broadcast',
    name: '短波广播',
    cat: '国际广播',
    en: 'INTERNATIONAL BROADCAST',
    text: 'BBC、VOA、NHK 等，频率随季节与时段变化。',
    tags: ['BBC', 'VOA', 'NHK', '季节 / 时段'],
  },
  {
    id: 'ham',
    no: 'T2',
    group: 'live',
    tone: 'blue',
    glyph: 'key',
    name: '业余通联',
    cat: '火腿',
    en: 'AMATEUR RADIO',
    text: 'SSB / CW / 数字模式，是新手练耳的好材料。',
    tags: ['SSB', 'CW', '数字模式', '练耳'],
  },
  {
    id: 'wefax',
    no: 'T3',
    group: 'copy',
    tone: 'violet',
    glyph: 'fax',
    name: '气象传真',
    cat: 'WEFAX',
    en: 'WEATHER FAX',
    text: '各地气象台站的气象图传真广播。',
    tags: ['气象图', '传真广播'],
  },
  {
    id: 'navtex',
    no: 'T4',
    group: 'copy',
    tone: 'green',
    glyph: 'telex',
    name: 'NAVTEX',
    cat: '海事',
    en: 'MARITIME',
    text: '518kHz 海上安全与气象信息。',
    tags: ['518 kHz', '海上安全', '气象信息'],
  },
  {
    id: 'volmet',
    no: 'T5',
    group: 'live',
    tone: 'gold',
    glyph: 'plane',
    name: '航空气象',
    cat: 'VOLMET',
    en: 'AVIATION WEATHER',
    text: '机场天气广播，HF / VHF 航空波段。',
    tags: ['HF', 'VHF', '机场天气'],
  },
  {
    id: 'decode',
    no: 'T6',
    group: 'decode',
    tone: 'violet',
    glyph: 'decode',
    name: '数传解码',
    cat: '解码',
    en: 'DATA DECODE',
    text: '配合软件解码 RTTY、SSTV、PSK 等信号。',
    tags: ['RTTY', 'SSTV', 'PSK', '配合软件'],
  },
];

/* 三组只重排呈现，组内保持 core 原序（短波广播 → 业余通联 → 气象传真 →
   NAVTEX → 航空气象 → 数传解码）；组名按「怎么接收」分，不是官方分类。 */
S9.SWL_GROUPS = [
  {
    key: 'live',
    no: 'A',
    name: '直接收听',
    en: 'LIVE',
    tone: 'accent',
    hint: '人声与电码：短波广播、业余通联、航空气象，开机就能听。',
  },
  {
    key: 'copy',
    no: 'B',
    name: '看图文',
    en: 'COPY',
    tone: 'violet',
    hint: '气象传真是一张图，NAVTEX 是一段报文。',
  },
  {
    key: 'decode',
    no: 'C',
    name: '交给软件',
    en: 'DECODE',
    tone: 'blue',
    hint: 'RTTY、SSTV、PSK 等信号，配合软件解码。',
  },
];

/* crates/core/src/swl.rs::SWL_BANDS（9 行：米波段 / 频率范围逐字照录）。
   group 只把 9 段按频率高低排成低 / 中 / 高三组，不新增边界。 */
S9.SWL_BANDS = [
  { id: '120m', no: 'B1', group: 'low', meter: '120m', range: '2300–2495 kHz' },
  { id: '90m', no: 'B2', group: 'low', meter: '90m', range: '3200–3400 kHz' },
  { id: '60m', no: 'B3', group: 'low', meter: '60m', range: '4750–5060 kHz' },
  { id: '49m', no: 'B4', group: 'low', meter: '49m', range: '5900–6200 kHz' },
  { id: '31m', no: 'B5', group: 'mid', meter: '31m', range: '9400–9900 kHz' },
  { id: '25m', no: 'B6', group: 'mid', meter: '25m', range: '11600–12100 kHz' },
  { id: '19m', no: 'B7', group: 'mid', meter: '19m', range: '15100–15800 kHz' },
  { id: '16m', no: 'B8', group: 'high', meter: '16m', range: '17480–17900 kHz' },
  { id: '13m', no: 'B9', group: 'high', meter: '13m', range: '21450–21850 kHz' },
];

S9.SWL_BAND_GROUPS = [
  { key: 'low', no: '01', name: '低段', en: 'LOW', tone: 'blue', range: '120–49m', span: '2300–6200 kHz' },
  { key: 'mid', no: '02', name: '中段', en: 'MID', tone: 'gold', range: '31–19m', span: '9400–15800 kHz' },
  { key: 'high', no: '03', name: '高段', en: 'HIGH', tone: 'accent', range: '16–13m', span: '17480–21850 kHz' },
];

/* crates/core/src/swl.rs::SWL_TIPS（5 条逐字照录）。
   01–04 按原序作为开机步骤；05 是发射红线，不当作第五步。
   stage / key / chips / glyph 都只从原句摘词。 */
S9.SWL_STEPS = [
  {
    no: '01',
    stage: '设备',
    en: 'GEAR',
    tone: 'accent',
    glyph: 'radio',
    key: '带 SSB 的收音机 / RTL-SDR',
    text: '从一台带 SSB 的短波收音机或 RTL-SDR 开始。',
    chips: ['SSB', '短波收音机', 'RTL-SDR'],
  },
  {
    no: '02',
    stage: '天线',
    en: 'ANTENNA',
    tone: 'blue',
    glyph: 'antenna',
    key: '长线天线 + 巴伦',
    text: '天线对接收至关重要：长线天线加巴伦可显著改善信噪比。',
    chips: ['长线天线', '巴伦', '信噪比'],
  },
  {
    no: '03',
    stage: '传播',
    en: 'PROPAGATION',
    tone: 'gold',
    glyph: 'sunwave',
    key: '夜间低段 · 白天高段',
    text: '短波传播随昼夜与季节变化，傍晚/夜间选低段、白天选高段。',
    chips: ['昼夜', '季节', '低段 / 高段'],
  },
  {
    no: '04',
    stage: '日志',
    en: 'LOG',
    tone: 'green',
    glyph: 'log',
    key: '频率 · 时间 · 内容 · SINPO',
    text: '记录接收日志：频率、时间、内容与信号强度（SINPO）。',
    chips: ['频率', '时间', '内容', 'SINPO'],
  },
];

S9.SWL_BOUNDARY = {
  no: '05',
  stage: '红线',
  en: 'RX ONLY',
  key: '只收，不发',
  text: '接收不违法，但切勿擅自发射（无证发射违法）。',
};

/* 页尾自测：产品按 /swl → 操作 从 A 类题库抽 3 题，作答即判分，可换一组。
   板内只放第 1 题作为示意样本（A 正确），其余两题同构；不复制题库全部内容。 */
S9.SWL_QUIZ = {
  heading: '自测 3 题',
  meta: '3 题 · 即时判分',
  source: 'A 类题库 · 操作分类',
  total: 3,
  no: 1,
  type: '单选',
  stem: '法规和国际业余无线电惯例要求业余电台日志应记载的必要内容是：',
  options: [
    ['A', '通信时间、通信频率、通信模式、对方呼号、双方信号报告', 'right'],
    ['B', '通信对方姓名、对方所在国家或城市、通信模式、双方信号报告', 'idle'],
    ['C', '通信时间、通信频率、双方收发信设备和天线、对方台址', 'idle'],
    ['D', '通信时间、通信模式、对方信号报告、对方台址、对方天气', 'idle'],
  ],
  done: 1,
  right: 1,
};

S9.SWL_RELATED = [
  { no: 'R1', name: '常用频率', path: '/frequencies' },
  { no: 'R2', name: '传播与电离层', path: '/propagation' },
  { no: 'R3', name: 'SDR', path: '/sdr' },
];

S9.SWL_COUNT = {
  targets: S9.SWL_TARGETS.length,
  groups: S9.SWL_GROUPS.length,
  bands: S9.SWL_BANDS.length,
  bandGroups: S9.SWL_BAND_GROUPS.length,
  steps: S9.SWL_STEPS.length,
  tips: S9.SWL_STEPS.length + 1,
  quiz: S9.SWL_QUIZ.total,
  related: S9.SWL_RELATED.length,
  segments:
    S9.SWL_TARGETS.length * 3
    + S9.SWL_BANDS.length * 2
    + (S9.SWL_STEPS.length + 1),
  unique: 41,
  keys: 20,
  search: 1 + 6 + 9 + 5,
  low: S9.SWL_BANDS.filter(b => b.group === 'low').length,
  mid: S9.SWL_BANDS.filter(b => b.group === 'mid').length,
  high: S9.SWL_BANDS.filter(b => b.group === 'high').length,
};

S9.SWL_TEXT = {
  kicker: 'ADVANCED / SHORTWAVE LISTENING',
  title: 'SWL 短波监听',
  en: 'SHORTWAVE LISTENING',
  sub: '短波广播 · 数传解码 · 接收入门',
  targets: '01 监听目标 / LISTENING TARGETS',
  bands: '02 广播米波段 / BROADCAST BANDS',
  startup: '03 开机顺序 / START-UP',
  after: '04 页尾 / AFTER',
};

/* ---------- 字形：只画接收对象，不标频率、功率或可收性 ---------- */
S9.swlGlyph = (kind) => {
  const open = '<svg class="s9-swl-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    broadcast: '<path d="M12 21V9"/><path d="M8 21h8"/><path d="M9 9a3 3 0 0 1 6 0"/><path d="M6.5 6.5a7 7 0 0 1 11 0"/><path d="M4 4a11 11 0 0 1 16 0"/><circle cx="12" cy="9" r="1"/>',
    key: '<path d="M4 17h6"/><path d="M7 17v-3"/><path d="M10 14h4l6-6-3-3-6 6v3z"/><path d="M15 8l2 2"/>',
    fax: '<rect x="4" y="3" width="14" height="18" rx="1.5"/><path d="M7 7h5"/><path d="M7 11h8"/><path d="M7 15h3"/><path d="M13 15h2"/><path d="M17 8h3v10l-3 3z"/>',
    telex: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 9h6M7 12h10M7 15h8"/><path d="M18 9h.01"/>',
    plane: '<path d="M3 16c2.5 0 4-1 5.5-3l3-4.5V4l1.5-1 1.5 1v4.5L18 13c1.5 2 3 3 3 3"/><path d="M8.5 9H5l-1 2 4.5 .5"/><path d="M3 19h18"/>',
    decode: '<path d="M3 12h3l2-5 3 10 2-7 2 4h6"/><path d="M3 4h18M3 20h18"/>',
    radio: '<rect x="3" y="7" width="18" height="12" rx="1.5"/><path d="M6 11h5v4H6z"/><path d="M14 11h4M14 14h4M14 17h4"/><path d="M7 3l3 4M17 3l-3 4"/>',
    antenna: '<path d="M12 21V8"/><path d="M8 21h8"/><path d="M7 8l5-5 5 5"/><path d="M5 5l3 3M19 5l-3 3"/>',
    sunwave: '<circle cx="8" cy="8" r="3"/><path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M12.2 3.8l-1.4 1.4"/><path d="M3 17c2-2 4 2 6 0s4 2 6 0 4 2 6 0"/>',
    log: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 8h6M9 12h6M9 16h4"/><path d="M3 7h2M3 12h2M3 17h2"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

S9.swlBandTone = (groupId) => (S9.SWL_BAND_GROUPS.find(g => g.key === groupId) || {}).tone || 'blue';

/* ---------- 页头米波段鼓：只列 9 个米波段名，不是频率刻度 ---------- */
S9.swlDrum = () => `<aside class="s9-swl-drum" aria-label="9 个短波广播米波段：120m、90m、60m、49m、31m、25m、19m、16m、13m">
  <div class="s9-swl-drum-head"><span class="s9-mono">BAND DRUM / 米波段</span><span class="s9-mono">${S9.SWL_COUNT.bands} 段</span></div>
  <div class="s9-swl-drum-grid" role="list">
    ${S9.SWL_BANDS.map(b => `<div class="s9-swl-drum-cell" data-tone="${S9.swlBandTone(b.group)}" role="listitem" title="${b.meter} · ${b.range}">
      <span class="s9-mono" aria-hidden="true">${b.no}</span><b class="s9-mono">${b.meter}</b>
    </div>`).join('')}
  </div>
  <div class="s9-swl-drum-span"><b class="s9-mono">2.300 — 21.850</b><span class="s9-mono">MHz</span></div>
  <p class="s9-swl-drum-note">首末米波段跨度 · 9 段不连续覆盖；不是频率刻度，也不表示当前可收。</p>
  <div class="s9-swl-drum-foot">
    <span class="s9-swl-rx-lamp" aria-hidden="true"></span><span class="s9-mono">RX ONLY</span><span>只收不发</span><span class="s9-mono">非调谐控件</span>
  </div>
</aside>`;

/* ---------- 4 项读数 ---------- */

/* ---------- 01 监听目标 ---------- */
S9.swlDecodeScope = () => `<div class="s9-swl-scope" aria-hidden="true">
  <div class="s9-swl-scope-head"><span class="s9-mono">DECODE / 软件解码</span><span class="s9-mono">示意</span></div>
  <div class="s9-swl-scope-modes"><span>RTTY</span><span>SSTV</span><span>PSK</span></div>
  <svg class="s9-swl-scope-wave" viewBox="0 0 240 48" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 24h12l4-9 5 18 5-13 4 7h14l4-15 6 27 5-20 4 12h16l4-8 5 14 4-10h14l4-6 5 11 4-14 5 9h16l4-12 5 20 4-8h17" fill="none" stroke="currentColor" stroke-width="1.1"/>
  </svg>
  <p class="s9-swl-scope-foot s9-mono">FROM TEXT · 配合软件</p>
</div>`;

S9.swlTargetCard = (t) => {
  const mode = t.group === 'decode' ? 'DECODE' : t.group === 'copy' ? 'COPY' : 'LISTEN';
  const body = `<div class="s9-swl-target-main">
    <div class="s9-swl-target-head">
      <span class="s9-swl-target-no s9-mono" aria-hidden="true">${t.no}</span>
      <span class="s9-swl-target-cat">${escText(t.cat)}</span>
      <span class="s9-swl-target-glyph">${S9.swlGlyph(t.glyph)}</span>
    </div>
    <div class="s9-swl-target-name">
      <h4>${escText(t.name)}</h4>
      <span class="s9-swl-target-en s9-mono">${t.en}</span>
    </div>
    <p class="s9-swl-target-text">${escText(t.text)}</p>
    <div class="s9-swl-target-tags" aria-label="原文摘词">${t.tags.map(x => `<span>${escText(x)}</span>`).join('')}</div>
    <div class="s9-swl-target-foot s9-mono"><span>MODE · ${mode}</span><span>原文照录</span></div>
  </div>`;
  return `<article class="s9-swl-target" data-tone="${t.tone}" data-group="${t.group}"${t.id === 'decode' ? ' data-wide="1"' : ''} id="swl-target-${t.id}">
    ${body}
    ${t.id === 'decode' ? S9.swlDecodeScope() : ''}
  </article>`;
};

S9.swlGroup = (g) => {
  const items = S9.SWL_TARGETS.filter(t => t.group === g.key);
  return `<section class="s9-swl-group" data-group="${g.key}" data-tone="${g.tone}">
    <header class="s9-swl-group-head">
      <span class="s9-swl-group-no s9-mono">${g.no}</span>
      <h4>${escText(g.name)}</h4>
      <span class="s9-swl-group-en s9-mono">${g.en}</span>
      <span class="s9-swl-group-count s9-mono">${items.length} 类</span>
      <p>${escText(g.hint)}</p>
    </header>
    <div class="s9-swl-targets" data-group="${g.key}">${items.map(S9.swlTargetCard).join('')}</div>
  </section>`;
};

/* ---------- 02 广播米波段 ---------- */
S9.swlBandRow = (b) => `<li class="s9-swl-band-row" data-tone="${S9.swlBandTone(b.group)}">
  <span class="s9-swl-band-no s9-mono" aria-hidden="true">${b.no}</span>
  <span class="s9-swl-band-meter s9-mono">${b.meter}</span>
  <span class="s9-swl-band-range s9-mono">${b.range}</span>
</li>`;

S9.swlBandGroup = (g) => {
  const items = S9.SWL_BANDS.filter(b => b.group === g.key);
  return `<section class="s9-swl-band-group" data-group="${g.key}" data-tone="${g.tone}">
    <header class="s9-swl-band-group-head">
      <span class="s9-swl-band-group-no s9-mono">${g.no}</span>
      <h4>${escText(g.name)}</h4>
      <span class="s9-swl-band-group-en s9-mono">${g.en}</span>
      <span class="s9-swl-band-group-count s9-mono">${items.length} 段</span>
      <p class="s9-swl-band-group-span"><span class="s9-mono">${g.range}</span><span class="s9-mono">${g.span}</span></p>
    </header>
    <ol class="s9-swl-band-rows">${items.map(S9.swlBandRow).join('')}</ol>
  </section>`;
};

/* ---------- 03 开机顺序 ---------- */
S9.swlStep = (s) => `<article class="s9-swl-step" data-tone="${s.tone}">
  <span class="s9-swl-step-node" aria-hidden="true"></span>
  <div class="s9-swl-step-head">
    <span class="s9-swl-step-no s9-mono">${s.no}</span>
    <h4>${escText(s.stage)}</h4>
    <span class="s9-swl-step-en s9-mono">${s.en}</span>
    <span class="s9-swl-step-glyph">${S9.swlGlyph(s.glyph)}</span>
  </div>
  <p class="s9-swl-step-key">${escText(s.key)}</p>
  <p class="s9-swl-step-text">${escText(s.text)}</p>
  <div class="s9-swl-step-chips" aria-label="原文摘词">${s.chips.map(x => `<span>${escText(x)}</span>`).join('')}</div>
</article>`;

S9.swlBoundary = () => `<div class="s9-swl-rx" role="note" aria-label="发射红线：接收不违法；无证发射违法">
  <div class="s9-swl-rx-mark"><span class="s9-mono">${S9.SWL_BOUNDARY.no}</span><span class="s9-mono">${S9.SWL_BOUNDARY.en}</span></div>
  <div class="s9-swl-rx-main">
    <span class="s9-swl-rx-kicker s9-mono">红线 / BOUNDARY</span>
    <h4>${S9.SWL_BOUNDARY.key}</h4>
    <p>${escText(S9.SWL_BOUNDARY.text)}</p>
  </div>
  <div class="s9-swl-rx-marks">
    <span data-ok>${F.iconSvg('check', { className: 's9-swl-rx-ico' })}接收不违法</span>
    <span data-bad>${F.iconSvg('alert', { className: 's9-swl-rx-ico' })}无证发射违法</span>
  </div>
</div>`;

/* ---------- 04 页尾 ---------- */
S9.swlQuizOption = ([key, text, state]) => `<li class="s9-swl-opt" data-state="${state}">
  <span class="s9-swl-opt-key s9-mono">${key}</span>
  <span class="s9-swl-opt-text">${escText(text)}</span>
  ${state === 'right'
    ? `<span class="s9-swl-opt-mark" aria-hidden="true">${F.iconSvg('check', { className: 's9-swl-opt-ico' })}</span><span class="s9-sr-only">正确</span>`
    : state === 'wrong'
      ? `<span class="s9-swl-opt-mark" aria-hidden="true">${F.iconSvg('close', { className: 's9-swl-opt-ico' })}</span><span class="s9-sr-only">错误</span>`
      : ''}
</li>`;

S9.swlQuiz = () => `<div class="s9-swl-quiz" data-source="A 类题库 · 操作分类" data-contract="TopicQuiz · 3 题">
  <div class="s9-swl-quiz-head">
    <div class="s9-swl-quiz-title">
      <span class="s9-swl-kicker s9-mono">SELF CHECK / 页尾自测</span>
      <h4>${S9.SWL_QUIZ.heading}</h4>
    </div>
    <div class="s9-swl-quiz-meta">
      <span>${S9.SWL_QUIZ.meta}</span><span>${S9.SWL_QUIZ.source}</span>
    </div>
  </div>
  <div class="s9-swl-quiz-q">
    <div class="s9-swl-quiz-q-head">
      <span class="s9-mono">Q 0${S9.SWL_QUIZ.no} / 0${S9.SWL_QUIZ.total}</span>
      <span>${S9.SWL_QUIZ.type}</span>
      <span data-ok>已答 · 答对</span>
    </div>
    <p class="s9-swl-quiz-stem">${escText(S9.SWL_QUIZ.stem)}</p>
    <ol class="s9-swl-quiz-opts">${S9.SWL_QUIZ.options.map(S9.swlQuizOption).join('')}</ol>
    <div class="s9-swl-quiz-verdict" data-ok>
      ${F.iconSvg('check', { className: 's9-swl-quiz-ico' })}<span>答对</span><i>板内示意 · 第 1 题已答对</i>
    </div>
  </div>
  <div class="s9-swl-quiz-legend">
    <span class="s9-label">选项状态 / STATES</span>
    <span data-state="idle"><b class="s9-mono">A</b>默认</span>
    <span data-state="sel"><b class="s9-mono">A</b>选中</span>
    <span data-state="right"><b class="s9-mono">A</b>答对</span>
    <span data-state="wrong"><b class="s9-mono">A</b>答错</span>
  </div>
  <div class="s9-swl-quiz-foot">
    <span class="s9-swl-quiz-score">
      <span>已答 <b class="s9-mono">${S9.SWL_QUIZ.done}/${S9.SWL_QUIZ.total}</b></span>
      <span>答对 <b class="s9-mono">${S9.SWL_QUIZ.right}</b></span>
    </span>
    ${F.btn('换一组', { variant: 'outline', small: true, noArrow: true })}
  </div>
  <p class="s9-swl-quiz-note s9-note">按 /swl → 操作 从本地 A 类题库抽 3 题；作答即判分，可「换一组」。候选不足 3 道时按实际条数显示，无候选时整块不出现。板内只展示第 1 题，其余两题同构。</p>
</div>`;

S9.swlRelated = () => `<div class="s9-swl-side-card">
  <div class="s9-swl-side-head"><span class="s9-swl-kicker s9-mono">RELATED / 相关主题</span><span class="s9-mono">${S9.SWL_COUNT.related} 条</span></div>
  <ol class="s9-swl-related">
    ${S9.SWL_RELATED.map(r => `<li>
      <span class="s9-mono" aria-hidden="true">${r.no}</span>
      <div class="s9-swl-related-main"><b>${escText(r.name)}</b><span class="s9-mono">${r.path}</span></div>
      <span class="s9-swl-related-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-swl-arrow-ico' })}</span>
    </li>`).join('')}
  </ol>
  <p class="s9-swl-side-note s9-note">由 core::related::RELATED 登记；产品中点击跳转离开本页。</p>
</div>`;

S9.swlProvenance = () => `<div class="s9-swl-side-card s9-swl-provenance">
  <div class="s9-swl-side-head"><span class="s9-swl-kicker s9-mono">PROVENANCE / 溯源</span><span class="s9-mono">未挂载</span></div>
  <div class="s9-swl-provenance-body"><b class="s9-mono">—</b><p>SwlPage 没有 ProvenanceNote；本页不画「依据 / 核对日期」。</p></div>
</div>`;

S9.B.pg_swl = () => {
  const contract = S9.routeDataContract('/swl', 'advanced');
  const C = S9.SWL_COUNT;
  const T = S9.SWL_TEXT;

  const drum = S9.swlDrum();

  const head = `<div class="s9-swl-head" ${S9.attrI(1)}>
    <div class="s9-swl-head-main">
      <span class="s9-swl-kicker s9-mono">${T.kicker}</span>
      <div class="s9-swl-title-row">
        <h2 class="s9-h s9-swl-title">${T.title}</h2>
        <span class="s9-swl-title-en s9-mono">${T.en}</span>
        <span class="s9-swl-head-count s9-mono">${C.targets} 类目标 · ${C.bands} 个米波段 · ${C.tips} 条要点</span>
      </div>
      <p class="s9-swl-sub">${T.sub}</p>
      <p class="s9-swl-intro">从一台带 SSB 的收音机或 RTL-SDR 开始：先认监听目标与米波段，再按开机顺序接天线、挑时段、记日志。页尾自测与相关主题由路由外壳追加；本页只讲收听，不发射。</p>
      <div class="s9-swl-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-swl-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>目标</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>波段</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">03</b>开机</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">04</b>自测</span>
      </div>
      <div class="s9-swl-tags">${F.tag('STATIC · 编译期')}${F.tag('RX ONLY · 只收不发', { tone: 'blue' })}${F.tag('SIG · READ', { tone: 'green' })}</div>
      <p class="s9-swl-bound"><span class="s9-mono">SCOPE</span>本页只讲短波收听内容、米波段与入门要点；频率数据在 /frequencies，传播规律在 /propagation，SDR 在 /sdr，执照与发射权限在 /license。</p>
    </div>
    <div class="s9-swl-head-side">${drum}</div>
  </div>`;

  const readout = `<div class="s9-swl-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('swl', String(C.targets).padStart(2, '0'), '类', '监听目标', '广播 · 通联 · 气象 · 海事 · 航空 · 解码', 'accent')}
    ${F.readoutCard('swl', String(C.bands).padStart(2, '0'), '段', '广播米波段', '120m → 13m · 2300–21850 kHz', 'blue')}
    ${F.readoutCard('swl', '04', '步', '开机顺序', '另有 1 条发射红线', 'gold')}
    ${F.readoutCard('swl', String(C.quiz).padStart(2, '0'), '题', '页尾自测', 'A 类题库 · 操作分类', 'green')}
  </div>`;

  const targets = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="swl-targets-h">监听目标：按接收方式分为直接收听、看图文与交给软件三组</h3>
    <p class="s9-swl-intro-p">6 类目标按「怎么接收」分三组：A 组用耳朵，B 组用眼睛看图文，C 组把信号交给软件。组内保持 core 原序，分组不改变原文。</p>
    <div class="s9-swl-groups">${S9.SWL_GROUPS.map(S9.swlGroup).join('')}</div>
    <div class="s9-swl-foot">${F.note('6 条名称 / 类别 / 说明逐字照录 ham_web_core::swl::SWL_TARGETS；T1–T6、A/B/C 分组、英文小标与摘词是呈现派生，原文整句仍在每张卡里。本页不新增台站、频率、时间表或设备型号。')}</div>
  `, { className: 's9-swl-targets-panel', attrs: `aria-labelledby="swl-targets-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.targets, `${C.targets} 类 · A 直接收听 3 / B 看图文 2 / C 交给软件 1`) })}`;

  const bands = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="swl-bands-h">常用短波广播频段：低段四段、中段三段、高段两段</h3>
    <p class="s9-swl-intro-p">9 个米波段按频率从低到高排成低段、中段、高段三组。傍晚 / 夜间优先低段、白天优先高段（来自 03 要点）；频率随季节与时段变化（来自短波广播说明）。</p>
    <div class="s9-swl-daynight" role="img" aria-label="读法示意：傍晚与夜间优先低段 120–49 米，白天优先高段 16–13 米；只复述 03 要点，不表示当前传播。">
      <div class="s9-swl-daynight-zone" data-zone="night">
        <span class="s9-mono">NIGHT / 傍晚 · 夜间</span><b>低段 120–49m</b>
      </div>
      <div class="s9-swl-daynight-axis" aria-hidden="true"><i></i><span class="s9-mono">低 → 高</span></div>
      <div class="s9-swl-daynight-zone" data-zone="day">
        <span class="s9-mono">DAY / 白天</span><b>高段 16–13m</b>
      </div>
    </div>
    <div class="s9-swl-band-groups">${S9.SWL_BAND_GROUPS.map(S9.swlBandGroup).join('')}</div>
    <div class="s9-swl-foot">${F.note('9 条米波段与 9 条频率范围逐字照录 ham_web_core::swl::SWL_BANDS；低 / 中 / 高分组、B1–B9 与昼夜读法只复述原文，不新增波段边界、发射时间表或可收性判断。')}</div>
  `, { className: 's9-swl-bands-panel', attrs: `aria-labelledby="swl-bands-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.bands, `${C.bands} 段 · 2300–21850 kHz · 低 ${C.low} / 中 ${C.mid} / 高 ${C.high}`) })}`;

  const startup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="swl-startup-h">开机顺序：设备、天线、传播、日志四步，以及只收不发的发射红线</h3>
    <p class="s9-swl-intro-p">01–04 是开机顺序：设备、天线、传播、日志。05 不是第五步，是收听前就要知道的发射红线。四条步骤按 core 原序排列，不表示完成进度。</p>
    <div class="s9-swl-steps" role="list" aria-label="开机四步">${S9.SWL_STEPS.map(s => `<div role="listitem" class="s9-swl-step-slot">${S9.swlStep(s)}</div>`).join('')}</div>
    ${S9.swlBoundary()}
    <div class="s9-swl-foot">${F.note('5 条要点逐字照录 ham_web_core::swl::SWL_TIPS；01–04 的步骤名、摘词与 05 红线分栏是呈现派生，原文整句仍在每条里。本页不提供发射按钮、设备控制或计时器。')}</div>
  `, { className: 's9-swl-startup-panel', attrs: `aria-labelledby="swl-startup-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.startup, `${C.steps} 步 + 1 条红线 · 原序 · 不记录进度`) })}`;

  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="swl-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-swl-after-body">
      ${S9.swlQuiz()}
      <aside class="s9-swl-after-side">${S9.swlRelated()}${S9.swlProvenance()}</aside>
    </div>
    <div class="s9-swl-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与形态，不复制题库全部题目，也不画假跳转。')}</div>
  `, { className: 's9-swl-after', attrs: `aria-labelledby="swl-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 类监听目标', '6 条名称 / 类别 / 说明逐字显示；A/B/C 分组为呈现派生', '单测钉住'],
    ['9 个米波段', '9 条米波段 + 9 条频率范围逐字显示', '原文照录'],
    ['5 条入门要点', '逐字；01–04 作开机步骤，05 作发射红线', '原文照录'],
    ['41 段原文', '6 × 3 + 9 × 2 + 5 = 41；41 个唯一字符串', '原文照录'],
    ['20 个译键', 'en / es 各 20；NAVTEX / WEFAX / VOLMET 与米波段名、范围不进词典', '译文层'],
    ['21 条站内搜索', '1 页面标题 + 6 triples + 9 pairs + 5 tips', '外壳能力'],
    ['页尾自测', '/swl → 操作，3 题；可为空', '本地题库'],
    ['相关主题', '3 条静态登记', '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
    ['交互', '无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出', '只读'],
    ['窄屏', '目标卡、米波段组、步骤与页尾全部单列；不横向滚', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') ? '' : 'accent')]);
  const statesPanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：41 段原文是编译期常量，页面不发请求。只有页尾自测可能因题库候选取不到 3 题而不出现。', { tone: 'info' })}
      <div class="s9-swl-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；相关主题已登记，稳定为 3 条。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-swl-states-panel', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-swl-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p>${note}</p>
  </div>`;
  const layoutsPanel = `${F.panel('', '', `
    <div class="s9-swl-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 米波段鼓；4 项读数一行；01 A 三列 / B 两列 / C 通栏；02 低中高三列；03 四步横排 + 红线通栏；04 自测为左主栏、相关与溯源为右侧栏。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，米波段鼓整宽且 ≤ 560px；01 A/B 两列、C 通栏；02 三列保留；03 两列；04 自测整宽、右侧栏移到其下。')}
      ${layoutCard('窄屏', 'gold', '≤ 720px', '页头纵排；读数 2×2；01 / 02 / 03 / 04 全部单列；米波段鼓 9 格保持一行，标签不截断。')}
      ${layoutCard('手机预览', 'green', '360 / 390 / 480', '保持 6 类目标、9 个米波段与 5 条要点；长句换行不截断；表格只在契约面板内横向滚动，正文不横向滚。')}
    </div>
    <div class="s9-swl-foot">${F.note('本页无输入、判分、筛选、排序、计算或本地存储；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-swl-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-swl-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json / knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('监听目标'), `${C.targets} 行 × 3 字段：名称 / 类别 / 说明（逐字）`, 'ham_web_core::swl::SWL_TARGETS', F.badge('静态数据', 'accent')],
          [F.mono('广播米波段'), `${C.bands} 行 × 2 字段：米波段 / 频率范围（逐字）`, 'ham_web_core::swl::SWL_BANDS', F.badge('静态数据', 'accent')],
          [F.mono('入门要点'), `${C.tips} 条（逐字）`, 'ham_web_core::swl::SWL_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '可监听内容 / 常用短波广播频段 / 入门要点', '页面字面量 · 三份界面词典均无键，回退中文', F.badge('未翻译')],
          [F.mono('页面读数'), `${C.targets} 类 / ${C.bands} 段 / 04 步 + 01 红线 / ${C.quiz} 题`, '设计板派生 · 真实集合长度', F.badge('派生')],
          [F.mono('分组与编号'), 'A 直接收听 3 / B 看图文 2 / C 交给软件 1；T1–T6、B1–B9', '按接收方式与频率高低重排 · 不改写原文', F.badge('呈现派生')],
          [F.mono('低 / 中 / 高段'), `${C.low} / ${C.mid} / ${C.high} 段；2300–6200 / 9400–15800 / 17480–21850 kHz`, '按 SWL_BANDS 顺序分组 · 跨度取组内首末', F.badge('呈现派生')],
          [F.mono('米波段鼓'), '9 格米波段名 + 2.300–21.850 MHz 首末跨度', '只列原文；不是频率刻度，不表示可收性', F.badge('呈现派生')],
          [F.mono('开机四步 + 红线'), '01 设备 → 02 天线 → 03 传播 → 04 日志；05 只收不发', '按 SWL_TIPS 原序拆分 · 05 不当作第五步', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/swl → 操作，抽 3 题（可为空）', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${C.related} 条：常用频率 · 传播与电离层 · SDR`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('溯源'), '无', 'SwlPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), `${C.search} 条：1 页面标题 + 6 triples + 9 pairs + 5 tips`, 'core::search::triples / pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `标题 / 副标题走 t()；${C.keys} 组键经 kt_tracked 挂知识库词典`, 'data/knowledge-i18n/{en,es}/swl.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（swl_data_populated 断言：目标 ≥ 5 / 米波段 ≥ 8 / 要点非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '频率 /frequencies；传播 /propagation；SDR /sdr；执照 /license', '本页不引用发射、日志或设备读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.targets} × 3 + ${C.bands} × 2 + ${C.tips}；${C.unique} 个唯一字符串。A/B/C 分组、T1–T6、B1–B9、低中高段、开机四步、摘词与米波段鼓都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-swl-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 三列表格的前几行', '页头 + **米波段鼓** + 4 项读数 + 三步读法；先看到 9 个米波段'],
    ['结构', '可监听内容 / 常用短波广播频段 / 入门要点三张同权卡', '**01 监听目标 → 02 广播米波段 → 03 开机顺序 → 04 页尾**'],
    ['监听目标', '3 列 6 行表格，手机 520px 横向滚动', '**A/B/C 三组卡片**：按「怎么接收」分组，每卡带摘词与模式；单列换行'],
    ['米波段', '9 条「米波段 + 范围」两列定义列表，手机 723px 高', '**低/中/高段三列** + 昼夜读法条；9 条范围仍逐字保留'],
    ['要点', '5 条等权圆点列表', '**四条开机步骤 + 一条发射红线**：设备 → 天线 → 传播 → 日志，红线单列'],
    ['页尾', '自测与相关主题直接接在正文后', '**04 页尾**：自测为左主栏、相关与溯源为右侧栏；行为不变'],
    ['手机', '表格卡内横向滚 212px；9 条米波段铺满一屏', '目标卡 / 米波段组 / 步骤全部单列；正文 0 横向溢出'],
    ['能力', '3 张静态卡 + 外壳自测 / 相关', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 进度 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-swl-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-swl-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-swl-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-swl-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 米波段鼓 + 读法）→ 4 项读数 → 01 目标分组 → 02 米波段分组 → 03 开机步骤 + 红线 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.btn · F.note'],
          ['差异清单', `本页 = ${C.targets} 类 × 3 + ${C.bands} 段 × 2 + ${C.tips} 条要点；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 进度 / 存储。`],
          ['相邻页面', '/frequencies 常用频率；/propagation 传播与电离层；/sdr SDR；/license 执照与发射权限。本页只做短波收听速查。'],
          ['覆盖路由', '/swl · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-swl-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ADVANCED', 'advanced 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-swl-page">
    ${head}
    ${readout}
    ${targets}
    ${bands}
    ${startup}
    ${after}
    ${statesPanel}
    ${layoutsPanel}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
