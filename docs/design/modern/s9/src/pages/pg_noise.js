/* S9 CONSOLE · s9/src/pages/pg_noise.js · 接收环境与噪声（/noise）页面级板
   功能基线：crates/app/src/pages/noise.rs（KnowledgePage + 3 个静态区块）
   + crates/core/src/noise.rs::{NOISE_CONCEPTS 6 对, NOISE_TYPES 5 行 × 3 字段,
     NOISE_TIPS 6 条}
   + 路由外壳：本路由未登记 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加
     自测与相关主题；NoisePage 也没有挂 ProvenanceNote。
   版面：页头（身份 + 噪声表头 + 三步读法）→ 4 项读数
        → 01 噪声识别（A 两类噪声码 / B 两个读数 / C 环境与对策）
        → 02 噪声来源剖面（N1–N5 原序）
        → 03 降噪路径（信号链位置 + 01–06 要点）
        → 04 页尾缺席 → 状态 / 版式 / 契约 / 改版 / 族级。

   33 段原文（6 × 2 + 5 × 3 + 6）是 core 的逐字快照；A/B/C 分组、编号、
   噪声域、作用范围、S 表刻度、城市 / 乡村读数与降噪路径只服务扫读，
   不新增实测底噪、干扰源判定或设备建议。
   真实口径与差异见 docs/design/modern/s9-noise-page-redesign.md。 */

/* crates/core/src/noise.rs::NOISE_CONCEPTS（6 条：术语 / 说明逐字照录）。
   group / key / glyph 是呈现分组与摘词；refs 只复述 S 表原句里的两个 S9 参考；
   levels 只复述城市底噪原句里的两个 S 值区间。 */
S9.NSE_CONCEPTS = [
  {
    id: 'qrn',
    no: 'A1',
    group: 'code',
    tone: 'blue',
    glyph: 'storm',
    term: 'QRN',
    en: 'NATURAL NOISE',
    key: '大气雷电 · 太阳 · 宇宙',
    text: '自然噪声（Natural），来自大气雷电、太阳与宇宙噪声。',
  },
  {
    id: 'qrm',
    no: 'A2',
    group: 'code',
    tone: 'red',
    glyph: 'plug',
    term: 'QRM',
    en: 'MAN-MADE INTERFERENCE',
    key: '电器 · 开关电源 · LED · 电力线',
    text: '人为干扰（Man-made），来自电器、开关电源、LED 灯、电力线等。',
  },
  {
    id: 'floor',
    no: 'B1',
    group: 'meter',
    tone: 'violet',
    glyph: 'floor',
    term: '底噪',
    en: 'NOISE FLOOR',
    key: '无信号时的噪声电平',
    text: '接收机在无信号时显示的噪声电平，通常用 S 表或 dBm 衡量。',
  },
  {
    id: 'smeter',
    no: 'B2',
    group: 'meter',
    tone: 'blue',
    glyph: 'meter',
    term: 'S 表',
    en: 'S-METER',
    key: '每格约 6 dB · S9 按频段分档',
    text: '信号强度指示，每格约 6 dB。S9 的电平按频段区分：HF（<30MHz）为 50 μV（约 -73 dBm），30MHz 以上按 IARU 一区建议为 5 μV（约 -93 dBm）。',
    refs: [
      ['HF &lt; 30 MHz', 'S9 = 50 μV', '约 -73 dBm'],
      ['&gt; 30 MHz · IARU 一区', 'S9 = 5 μV', '约 -93 dBm'],
    ],
  },
  {
    id: 'nb',
    no: 'C1',
    group: 'env',
    tone: 'green',
    glyph: 'nb',
    term: '噪声抑制',
    en: 'NOISE REDUCTION',
    key: 'NB 削脉冲 · DSP 压宽带',
    text: 'Noise Blanker（NB）削除脉冲噪声，DSP 降噪压低宽带噪声。',
  },
  {
    id: 'urban',
    no: 'C2',
    group: 'env',
    tone: 'gold',
    glyph: 'city',
    term: '城市底噪',
    en: 'URBAN FLOOR',
    key: '市区 S7–S9 · 乡村 S2–S3',
    text: '市区 HF 底噪可达 S7–S9，远高于乡村的 S2–S3，严重限制弱信号接收。',
    levels: [
      { name: '乡村', range: 'S2–S3', from: 2, to: 4 },
      { name: '市区', range: 'S7–S9', from: 7, to: 10 },
    ],
  },
];

/* 三组只重排呈现，组内保持 core 原序（QRN → QRM → 底噪 → S 表 → 噪声抑制 → 城市底噪）。 */
S9.NSE_GROUPS = [
  {
    key: 'code',
    name: 'A · 两类噪声码',
    en: 'THE TWO CODES',
    count: '2 条',
    tone: 'blue',
    hint: 'QRN 是自然、QRM 是人为；先分清来源，再查设备。',
  },
  {
    key: 'meter',
    name: 'B · 两个读数',
    en: 'TWO READINGS',
    count: '2 条',
    tone: 'violet',
    hint: '底噪是电平、S 表是刻度；S9 在 HF 与 30 MHz 以上分两档。',
  },
  {
    key: 'env',
    name: 'C · 环境与对策',
    en: 'ENVIRONMENT & TOOLS',
    count: '2 条',
    tone: 'green',
    hint: '城市底噪说明环境上限，噪声抑制说明机内手段。',
  },
];

/* crates/core/src/noise.rs::NOISE_TYPES（5 行：类型 / 来源 / 影响逐字照录）。
   dom / scope / glyph 是呈现派生；顺序照 core，不按域重排。 */
S9.NSE_SOURCES = [
  {
    no: 'N1',
    id: 'atmos',
    dom: 'natural',
    tone: 'blue',
    glyph: 'storm',
    name: '大气噪声',
    en: 'ATMOSPHERIC',
    from: '雷电、闪电放电',
    effect: '低频段（160/80m）为主，随季节天气变化',
    scope: ['160 / 80 m', '季节 · 天气'],
  },
  {
    no: 'N2',
    id: 'qrm',
    dom: 'man',
    tone: 'red',
    glyph: 'plug',
    name: '人为噪声 QRM',
    en: 'MAN-MADE',
    from: '电器、开关电源、LED、PLC',
    effect: '城市主要干扰源，宽带或脉冲型',
    scope: ['城市', '宽带 / 脉冲'],
  },
  {
    no: 'N3',
    id: 'solar',
    dom: 'natural',
    tone: 'blue',
    glyph: 'sun',
    name: '太阳噪声',
    en: 'SOLAR',
    from: '太阳黑子、耀斑',
    effect: '太阳活跃时升高，影响高波段',
    scope: ['高波段', '太阳活动'],
  },
  {
    no: 'N4',
    id: 'cosmic',
    dom: 'natural',
    tone: 'violet',
    glyph: 'galaxy',
    name: '宇宙噪声',
    en: 'COSMIC',
    from: '银河系、射电源',
    effect: '在约 10–300 MHz 最显著并构成自然底限；到 UHF/微波已被接收机热噪声淹没',
    scope: ['10–300 MHz', 'UHF / 微波'],
  },
  {
    no: 'N5',
    id: 'heat',
    dom: 'self',
    tone: 'gold',
    glyph: 'heat',
    name: '热噪声',
    en: 'THERMAL',
    from: '接收机自身底噪',
    effect: '由带宽与温度决定，限定接收灵敏度',
    scope: ['带宽', '温度'],
  },
];

/* 三个来源域：只按原文里的「大气 / 太阳 / 宇宙」「电器」「接收机自身」归，不是官方分级。 */
S9.NSE_DOMAINS = [
  { key: 'natural', name: '自然', short: '自然', en: 'NATURAL', tone: 'blue', count: 3 },
  { key: 'man', name: '人为', short: '人为', en: 'MAN-MADE', tone: 'red', count: 1 },
  { key: 'self', name: '接收机自身', short: '自身', en: 'RECEIVER', tone: 'gold', count: 1 },
];

/* crates/core/src/noise.rs::NOISE_TIPS（6 条逐字照录）。
   stage / loc / glyph / key / tools 都只从原句摘词。 */
S9.NSE_TIPS = [
  {
    no: '01',
    tone: 'blue',
    stage: '定位',
    en: 'LOCATE',
    loc: '自家电器',
    glyph: 'breaker',
    key: '拉总闸 → 逐路合闸',
    text: '优先排查自家电器：拉总闸后逐路合闸，定位干扰源。',
    tools: ['总闸', '逐路合闸'],
    wide: true,
  },
  {
    no: '02',
    tone: 'green',
    stage: '抑制',
    en: 'SUPPRESS',
    loc: '馈线',
    glyph: 'ferrite',
    key: '磁环 / 共模扼流圈',
    text: '在馈线加磁环 / 共模扼流圈，抑制屏蔽层上的共模噪声。',
    tools: ['磁环', '共模扼流圈'],
  },
  {
    no: '03',
    tone: 'gold',
    stage: '抑制',
    en: 'SUPPRESS',
    loc: '接收机前端',
    glyph: 'gain',
    key: '降低宽带前置放大器增益',
    text: '降低宽带前置放大器增益，避免把噪声一并放大。',
    tools: ['前置放大器', '增益'],
  },
  {
    no: '04',
    tone: 'blue',
    stage: '抑制',
    en: 'SUPPRESS',
    loc: '天线',
    glyph: 'loop',
    key: '磁环小环 · 远离建筑与电源线',
    text: '使用磁环小环等低噪接收天线，远离建筑与电源线。',
    tools: ['磁环小环', '远离建筑 / 电源线'],
  },
  {
    no: '05',
    tone: 'violet',
    stage: '定位',
    en: 'LOCATE',
    loc: '供电',
    glyph: 'battery',
    key: '电池供电测试',
    text: '用电池供电测试，排除开关电源带来的干扰。',
    tools: ['电池', '开关电源'],
  },
  {
    no: '06',
    tone: 'green',
    stage: '判读',
    en: 'READ',
    loc: 'S 表',
    glyph: 'meter',
    key: '按 S 表判断本地底噪',
    text: '参考 S 表读数判断本地底噪水平（HF 的 S9=50 μV、每格 6 dB；VHF 以上 S9 为 5 μV）。',
    tools: ['S 表', '50 μV', '5 μV'],
    wide: true,
  },
];

/* 信号链位置：只把 01–06 放回它作用的点，不改变原文顺序。
   链序为呈现派生，供电是旁路。 */
S9.NSE_PATH = [
  { no: '01', tone: 'blue', node: '噪声源', sub: '自家电器' },
  { no: '04', tone: 'blue', node: '天线', sub: '低噪 · 远离建筑' },
  { no: '02', tone: 'green', node: '馈线', sub: '磁环 / 扼流圈' },
  { no: '03', tone: 'gold', node: '接收机前端', sub: '降低前置增益' },
  { no: '06', tone: 'green', node: 'S 表 / 输出', sub: '判读底噪' },
];
S9.NSE_PATH_BRANCH = { no: '05', tone: 'violet', node: '供电', sub: '电池 / 开关电源' };

S9.NSE_COUNT = {
  concepts: S9.NSE_CONCEPTS.length,
  groups: S9.NSE_GROUPS.length,
  sources: S9.NSE_SOURCES.length,
  tips: S9.NSE_TIPS.length,
  natural: S9.NSE_SOURCES.filter(s => s.dom === 'natural').length,
  man: S9.NSE_SOURCES.filter(s => s.dom === 'man').length,
  self: S9.NSE_SOURCES.filter(s => s.dom === 'self').length,
  locate: S9.NSE_TIPS.filter(t => t.stage === '定位').length,
  suppress: S9.NSE_TIPS.filter(t => t.stage === '抑制').length,
  read: S9.NSE_TIPS.filter(t => t.stage === '判读').length,
  segments:
    S9.NSE_CONCEPTS.length * 2
    + S9.NSE_SOURCES.length * 3
    + S9.NSE_TIPS.length,
  unique: new Set([
    ...S9.NSE_CONCEPTS.flatMap(c => [c.term, c.text]),
    ...S9.NSE_SOURCES.flatMap(s => [s.name, s.from, s.effect]),
    ...S9.NSE_TIPS.map(t => t.text),
  ]).size,
  keys: 31,
  searchContent: 0,
  quiz: 0,
  related: 0,
};

S9.NSE_TEXT = {
  kicker: 'ADVANCED / RECEIVE ENVIRONMENT',
  title: '接收环境与噪声',
  en: 'RECEPTION & NOISE',
  sub: 'QRN / QRM 与底噪的识别和应对',
  codes: '01 噪声识别 / NOISE CODES',
  sources: '02 噪声来源 / NOISE SOURCES',
  tips: '03 降噪路径 / MITIGATION PATH',
  after: '04 页尾 / AFTER',
};

/* ---------- 字形：只画对象，不标读数、频段或设备型号 ---------- */
S9.nseGlyph = (kind) => {
  const open = '<svg class="s9-nse-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    storm: '<path d="M7 15a4 4 0 0 1 .6-8 5 5 0 0 1 9.4 1.2A3.4 3.4 0 0 1 17 15"/><path d="M13 11l-3 5h2.4L11 20l5-6h-2.4z"/>',
    plug: '<path d="M9 3v5M15 3v5"/><path d="M7 8h10v3a5 5 0 0 1-10 0z"/><path d="M12 16v3M9 21h6"/>',
    floor: '<path d="M3 18h18"/><path d="M3 13l2-2 2 3 2-4 2 5 2-3 2 2 2-5 2 4 2-2"/>',
    meter: '<path d="M4 17a8 8 0 0 1 16 0"/><path d="M4 17h16"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2"/>',
    nb: '<path d="M3 12h5l2-6 3 12 2-6h6"/><path d="M7 12h2"/>',
    city: '<path d="M4 20V9h5v11M9 20V4h6v16M15 20v-7h5v7"/><path d="M3 20h18M6 12h1M6 15h1M12 7h1M12 11h1M12 15h1M18 15h1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19"/>',
    galaxy: '<path d="M12 12a3 3 0 1 0 0 0"/><path d="M12 4a8 8 0 0 1 7 4.5M20 14a8 8 0 0 1-11 5.6M4 10a8 8 0 0 1 3-5"/><circle cx="19" cy="8" r="1"/><circle cx="5" cy="16" r="1"/>',
    heat: '<path d="M6 4h9v4H6zM9 8v2M7 12h4M11 12v4M9 16h4M9 20h4"/><path d="M15 6h3M15 10h3M15 14h3M15 18h3"/>',
    breaker: '<path d="M3 8h6l8 8h4"/><circle cx="12" cy="12" r="2"/><path d="M19 4v6"/><path d="M4 20h16"/>',
    ferrite: '<path d="M2 12h20"/><rect x="7" y="7" width="4" height="10" rx="1.4"/><rect x="13" y="7" width="4" height="10" rx="1.4"/>',
    gain: '<circle cx="12" cy="12" r="8"/><path d="M12 12l4-4"/><path d="M12 4v2M20 12h-2M12 20v-2M4 12h2"/>',
    loop: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2"/>',
    battery: '<rect x="3" y="8" width="15" height="8" rx="2"/><path d="M18 11h3v2h-3M7 12h6"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 页头噪声表头：只复述原文给出的 S 表刻度与两个参考 ---------- */
S9.nseMeter = () => `<div class="s9-nse-meter" role="img" aria-label="噪声表头示意：S 表刻度 S1 到 S9，每格约 6 dB；乡村 HF 底噪约 S2–S3，市区约 S7–S9；HF 的 S9 为 50 μV（约 -73 dBm），30 MHz 以上按 IARU 一区建议为 5 μV（约 -93 dBm）。只复述原文刻度，不是本机实测读数。">
  <div class="s9-nse-meter-head"><span>噪声表头 / NOISE HEAD</span><span class="s9-mono">示意 · 非实测</span></div>
  <div class="s9-nse-meter-body">
    <div class="s9-nse-meter-track" aria-hidden="true">
      <div class="s9-nse-meter-zones">
        <span data-zone="rural" style="--from:2;--to:4"></span>
        <span data-zone="city" style="--from:7;--to:10"></span>
      </div>
      <div class="s9-nse-meter-ticks"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="s9-nse-meter-labels s9-mono" aria-hidden="true"><span>S1</span><span>S2</span><span>S3</span><span>S4</span><span>S5</span><span>S6</span><span>S7</span><span>S8</span><span>S9</span></div>
    <div class="s9-nse-meter-range">
      <span data-zone="rural"><i aria-hidden="true"></i>乡村 S2–S3</span>
      <span data-zone="city"><i aria-hidden="true"></i>市区 S7–S9</span>
      <span class="s9-mono">每格 ≈ 6 dB</span>
    </div>
    <div class="s9-nse-meter-refs">
      <div><span>HF &lt; 30 MHz</span><b class="s9-mono">S9 = 50 μV</b><i>约 -73 dBm</i></div>
      <div><span>&gt; 30 MHz · IARU 一区</span><b class="s9-mono">S9 = 5 μV</b><i>约 -93 dBm</i></div>
    </div>
  </div>
  <div class="s9-nse-meter-side">
    <span><b class="s9-mono">QRN</b>自然噪声</span>
    <span><b class="s9-mono">QRM</b>人为干扰</span>
    <span><b class="s9-mono">FLOOR</b>无信号电平</span>
  </div>
  <p class="s9-nse-meter-note">只复述原文的 S 表刻度与两个 S9 参考；不标本机实测底噪、天线增益或场强。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 01 识别牌 ---------- */
S9.nseCardLevels = (c) => `<div class="s9-nse-levels" role="img" aria-label="城市底噪对比：乡村约 S2–S3，市区约 S7–S9。">
  ${c.levels.map(l => `<div class="s9-nse-level" data-tone="${l.name === '乡村' ? 'blue' : 'gold'}">
    <span>${escText(l.name)}</span>
    <b class="s9-mono">${escText(l.range)}</b>
    <div class="s9-nse-level-track" aria-hidden="true"><i style="--from:${l.from};--to:${l.to}"></i></div>
  </div>`).join('')}
</div>`;

S9.nseCardRefs = (c) => `<dl class="s9-nse-card-refs" aria-label="S 表原文给出的两个 S9 参考">
  ${c.refs.map(([band, value, dbm]) => `<div><dt>${band}</dt><dd><b class="s9-mono">${value}</b><i>${dbm}</i></dd></div>`).join('')}
</dl>`;

S9.nseCard = (c) => `<article class="s9-nse-card" data-tone="${c.tone}" id="nse-card-${c.id}">
  <div class="s9-nse-card-head">
    <span class="s9-nse-no s9-mono" aria-hidden="true">${c.no}</span>
    <h4>${escText(c.term)}</h4>
    <span class="s9-nse-card-en s9-mono">${escText(c.en)}</span>
    <span class="s9-nse-card-glyph">${S9.nseGlyph(c.glyph)}</span>
  </div>
  <p class="s9-nse-card-key">${escText(c.key)}</p>
  ${c.refs ? S9.nseCardRefs(c) : ''}
  ${c.levels ? S9.nseCardLevels(c) : ''}
  <p class="s9-nse-card-text">${escText(c.text)}</p>
</article>`;

/* ---------- 02 来源行 ---------- */
S9.nseSource = (s) => {
  const dom = S9.NSE_DOMAINS.find(d => d.key === s.dom);
  return `<article class="s9-nse-source" data-tone="${s.tone}" data-dom="${s.dom}" id="nse-source-${s.id}">
    <span class="s9-nse-no s9-mono" aria-hidden="true">${s.no}</span>
    <div class="s9-nse-source-type">
      <span class="s9-nse-source-glyph">${S9.nseGlyph(s.glyph)}</span>
      <div class="s9-nse-source-type-text">
        <h4>${escText(s.name)}</h4>
        <span class="s9-nse-source-en s9-mono">${escText(s.en)}</span>
        <span class="s9-nse-dom" data-tone="${dom.tone}">${escText(dom.name)}</span>
      </div>
    </div>
    <div class="s9-nse-source-cell">
      <span class="s9-nse-source-label">来源</span>
      <p>${escText(s.from)}</p>
    </div>
    <div class="s9-nse-source-cell">
      <span class="s9-nse-source-label">影响</span>
      <p>${escText(s.effect)}</p>
    </div>
    <div class="s9-nse-source-scope">
      <span class="s9-nse-source-label">作用范围 · 摘词</span>
      <div>${s.scope.map(x => `<span>${escText(x)}</span>`).join('')}</div>
    </div>
  </article>`;
};

/* ---------- 03 降噪路径 ---------- */
S9.nsePath = () => `<div class="s9-nse-path" role="group" aria-label="降噪要点的信号链位置：噪声源（01）→ 天线（04）→ 馈线（02）→ 接收机前端（03）→ S 表 / 输出（06）；供电（05）是旁路。位置只是呈现派生，不是施工顺序。">
  <div class="s9-nse-path-head"><span class="s9-mono">SIGNAL PATH</span><b>降噪位置</b><span class="s9-mono">不是施工顺序</span></div>
  <div class="s9-nse-path-chain" role="list" aria-label="信号链上的五个位置">
    ${S9.NSE_PATH.map((p, i) => `${i ? '<span class="s9-nse-path-arrow" aria-hidden="true">→</span>' : ''}<span class="s9-nse-path-node" data-tone="${p.tone}" role="listitem"><b class="s9-mono">${p.no}</b><i>${escText(p.node)}</i><small>${escText(p.sub)}</small></span>`).join('')}
  </div>
  <div class="s9-nse-path-branch" role="list" aria-label="旁路：供电位置">
    <span class="s9-nse-path-branch-line s9-mono" aria-hidden="true">↳</span>
    <span class="s9-nse-path-node" data-tone="${S9.NSE_PATH_BRANCH.tone}" role="listitem"><b class="s9-mono">${S9.NSE_PATH_BRANCH.no}</b><i>${escText(S9.NSE_PATH_BRANCH.node)}</i><small>${escText(S9.NSE_PATH_BRANCH.sub)}</small></span>
  </div>
  <p class="s9-nse-path-note">按信号链位置排列：源 → 天线 → 馈线 → 前端 → 读数；供电是旁路。六条要点的原文顺序仍是 01–06，不表示施工顺序。</p>
</div>`;

/* ---------- 03 要点卡 ---------- */
S9.nseTipHead = (t) => `<div class="s9-nse-tip-head">
  <span class="s9-nse-no s9-mono" aria-hidden="true">${t.no}</span>
  <span class="s9-nse-tip-stage">${escText(t.stage)}</span>
  <span class="s9-nse-tip-en s9-mono">${escText(t.en)}</span>
  <span class="s9-nse-tip-loc">${escText(t.loc)}</span>
  <span class="s9-nse-tip-glyph">${S9.nseGlyph(t.glyph)}</span>
</div>`;

S9.nseTip = (t) => {
  const tools = `<div class="s9-nse-tip-tools">${t.tools.map(x => `<span>${escText(x)}</span>`).join('')}</div>`;
  if (t.wide) {
    return `<article class="s9-nse-tip s9-nse-tip--wide" data-tone="${t.tone}" id="nse-tip-${t.no}">
      <div class="s9-nse-tip-wide-left">
        ${S9.nseTipHead(t)}
        <h4 class="s9-nse-tip-key">${escText(t.key)}</h4>
      </div>
      <div class="s9-nse-tip-wide-right">
        <p class="s9-nse-tip-text">${escText(t.text)}</p>
        ${tools}
      </div>
    </article>`;
  }
  return `<article class="s9-nse-tip" data-tone="${t.tone}" id="nse-tip-${t.no}">
    ${S9.nseTipHead(t)}
    <h4 class="s9-nse-tip-key">${escText(t.key)}</h4>
    <p class="s9-nse-tip-text">${escText(t.text)}</p>
    ${tools}
  </article>`;
};

/* ---------- 04 页尾缺席 ---------- */
S9.nseAfterCell = (no, value, unit, title, note, flag) => `<div class="s9-nse-after-cell">
  <div class="s9-nse-after-head"><span class="s9-nse-after-no s9-mono">${no}</span><span class="s9-nse-after-flag s9-mono">${escText(flag)}</span></div>
  <div class="s9-nse-after-figure"><span class="s9-nse-after-num s9-mono">${value}</span><span class="s9-nse-after-unit s9-mono">${escText(unit)}</span></div>
  <h4>${escText(title)}</h4>
  <p class="s9-note">${note}</p>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_noise = () => {
  const C = S9.NSE_COUNT;
  const contract = S9.routeDataContract('/noise', 'advanced');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-nse-head" ${S9.attrI(1)}>
    <div class="s9-nse-head-main">
      <span class="s9-nse-kicker s9-mono">${S9.NSE_TEXT.kicker}</span>
      <div class="s9-nse-title-row">
        <h2 class="s9-h s9-nse-title">${S9.NSE_TEXT.title}</h2>
        <span class="s9-nse-title-en s9-mono">${S9.NSE_TEXT.en}</span>
        <span class="s9-nse-count s9-mono">${C.concepts} 概念 · ${C.sources} 类噪声源 · ${C.tips} 条降噪要点 · ${C.segments} 段原文</span>
      </div>
      <p class="s9-nse-sub">${S9.NSE_TEXT.sub}</p>
      <p class="s9-nse-intro">先分清 QRN 与 QRM 这两种码，再把底噪和 S 表当作读数，随后按五类来源看噪声从哪里来，最后沿信号链过六条降噪要点。本页只做速查：不测本机底噪、不接电台、不判断干扰源归属。</p>
      <div class="s9-nse-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-nse-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>看识别</span>
        <span role="listitem" data-tone="red"><b class="s9-mono">B</b>查来源</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>过降噪</span>
      </div>
      <div class="s9-nse-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-nse-bound"><span class="s9-mono">SCOPE</span>本页只做噪声识别与降噪速查；干扰排查流程属于 <a href="#/pg_rfi" data-act="go" data-board="pg_rfi">/rfi</a>，接收机指标与噪声系数属于 <a href="#/pg_receiver" data-act="go" data-board="pg_receiver">/receiver</a>，接地与共模抑制属于 <a href="#/pg_grounding" data-act="go" data-board="pg_grounding">/grounding</a>。</p>
    </div>
    <div class="s9-nse-head-side">${S9.nseMeter()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-nse-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('nse', C.concepts, '条', '核心概念', 'A 码 2 · B 读数 2 · C 环境 2', 'blue')}
    ${F.readoutCard('nse', C.sources, '类', '噪声来源', `自然 ${C.natural} · 人为 ${C.man} · 自身 ${C.self}`, 'red')}
    ${F.readoutCard('nse', C.tips, '条', '降噪要点', `定位 ${C.locate} · 抑制 ${C.suppress} · 判读 ${C.read}`, 'green')}
    ${F.readoutCard('nse', C.segments, '段', '原文', `${C.concepts}×2 + ${C.sources}×3 + ${C.tips}`, 'violet')}
  </div>`;

  /* ---------- 01 噪声识别 ---------- */
  const group = (g) => {
    const cards = S9.NSE_CONCEPTS.filter(c => c.group === g.key);
    return `<div class="s9-nse-group" data-tone="${g.tone}">
      <div class="s9-nse-group-head">
        <span class="s9-nse-group-name">${escText(g.name)}</span>
        <span class="s9-nse-group-en s9-mono">${escText(g.en)}</span>
        <span class="s9-nse-group-count s9-mono">${escText(g.count)}</span>
        <span class="s9-nse-group-hint">${escText(g.hint)}</span>
      </div>
      <div class="s9-nse-group-cards">${cards.map(S9.nseCard).join('')}</div>
    </div>`;
  };

  const codes = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="nse-codes-h">噪声识别：QRN、QRM、底噪、S 表、噪声抑制与城市底噪</h3>
      <p class="s9-nse-intro-p">六个概念分三组：A 组是两个噪声码（QRN 自然 / QRM 人为）；B 组是两个读数（底噪 / S 表）；C 组是环境与对策（城市底噪 / 噪声抑制）。分组只服务读法，术语与整句仍照 core 原序。</p>
      <div class="s9-nse-legend" role="list" aria-label="识别牌图例">
        <span role="listitem" data-kind="code"><i aria-hidden="true"></i>码 = 先分类</span>
        <span role="listitem" data-kind="read"><i aria-hidden="true"></i>读数 = 再定量</span>
        <span role="listitem" data-kind="env"><i aria-hidden="true"></i>环境 = 最后应对</span>
      </div>
      <div class="s9-nse-groups">${S9.NSE_GROUPS.map(group).join('')}</div>
      <div class="s9-nse-foot">${F.note(`${C.concepts} 条术语与说明逐字照录 ham_web_core::noise::NOISE_CONCEPTS；A/B/C 分组、A1–C2 编号、key 与字形是呈现派生。S 表牌里的两个 S9 参考、城市底噪牌里的 S2–S3 / S7–S9 条只复述原文数值，不新增量程、测试条件或本机读数。`)}</div>
    `, { className: 's9-nse-codes', attrs: `aria-labelledby="nse-codes-h" ${S9.attrI(3)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.NSE_TEXT.codes, `${C.concepts} 条 · ${C.groups} 组 · 原文照录`) })}`;

  /* ---------- 02 噪声来源 ---------- */
  const domainLegend = `<div class="s9-nse-domain-legend" role="list" aria-label="五类噪声的来源域与条数">
    ${S9.NSE_DOMAINS.map(d => `<span role="listitem" data-tone="${d.tone}"><i aria-hidden="true"></i><b>${escText(d.name)}</b><em class="s9-mono">${d.count}</em></span>`).join('')}
  </div>`;

  const sources = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="nse-sources-h">噪声来源剖面：大气噪声、人为噪声 QRM、太阳噪声、宇宙噪声与热噪声</h3>
      <p class="s9-nse-intro-p">五类噪声按 core 原序排成一条来源剖面：大气 → 人为 QRM → 太阳 → 宇宙 → 热噪声。每行左侧是来源域（自然 / 人为 / 自身），中间是原文的「来源」与「影响」，右侧范围只从影响句里摘词。原序不重排，所以自然、人为、自然、自然、自身会交替出现。</p>
      <div class="s9-nse-domains" role="group" aria-label="五类噪声的来源域，按原文顺序">
        <div class="s9-nse-domain-strip" aria-hidden="true">
          ${S9.NSE_SOURCES.map(s => `<span data-tone="${s.tone}"><b class="s9-mono">${s.no}</b><i>${escText(S9.NSE_DOMAINS.find(d => d.key === s.dom).short)}</i></span>`).join('')}
        </div>
        ${domainLegend}
      </div>
      <div class="s9-nse-source-list">${S9.NSE_SOURCES.map(S9.nseSource).join('')}</div>
      <div class="s9-nse-foot">${F.note(`${C.sources} 行类型、来源与影响逐字照录 ham_web_core::noise::NOISE_TYPES；N1–N5、来源域与作用范围是呈现派生。范围 chip 只复述原文出现的地点、频段与因素（160/80m、城市、高波段、10–300 MHz、UHF / 微波、带宽、温度），不新增频段边界或场强。`)}</div>
    `, { className: 's9-nse-sources', attrs: `aria-labelledby="nse-sources-h" ${S9.attrI(4)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.NSE_TEXT.sources, `${C.sources} 类 · 类型 / 来源 / 影响 · 原文照录`) })}`;

  /* ---------- 03 降噪路径 ---------- */
  const tips = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="nse-tips-h">降噪路径：六条降低噪声的要点与它们在信号链上的位置</h3>
      <p class="s9-nse-intro-p">六条要点仍按 core 原序排列；上方路径只是把每条放回它作用的信号链位置（源 → 天线 → 馈线 → 前端 → 读数，供电是旁路），不是施工顺序。01 / 06 通栏，02–05 两列；阶段、位置、动作与工具都只从原句摘词。</p>
      ${S9.nsePath()}
      <div class="s9-nse-tips">${S9.NSE_TIPS.map(S9.nseTip).join('')}</div>
      <div class="s9-nse-foot">${F.note(`${C.tips} 条逐字照录 ham_web_core::noise::NOISE_TIPS；阶段（定位 / 抑制 / 判读）、位置、动作、工具 chip 与信号链路径是呈现派生。S1–S6 不另编号，01–06 即 core 顺序；本页不给排查顺序、设备型号、线径或施工步骤。`)}</div>
    `, { className: 's9-nse-tips-panel', attrs: `aria-labelledby="nse-tips-h" ${S9.attrI(5)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.NSE_TEXT.tips, `${C.tips} 条 · 定位 ${C.locate} / 抑制 ${C.suppress} / 判读 ${C.read} · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="nse-after-h">页尾：自测、相关主题与溯源都缺席</h3>
      ${F.alert('本页在 topic_quiz::TOPIC_TOPS 与 related::RELATED 中都没有登记，页尾不会出现「自测 3 题」与「相关主题」；NoisePage 也没有挂 ProvenanceNote。板内不画假按钮、不补题库。', { tone: 'info' })}
      <div class="s9-nse-after-body">
        ${S9.nseAfterCell('01', '0', '题', '自测', '/noise 不在 TOPIC_TOPS；TopicQuiz 对无映射路由整块不渲染。', '不出现')}
        ${S9.nseAfterCell('02', '0', '条', '相关主题', 'related::RELATED 没有 /noise；RelatedTopics 整块不渲染。', '不出现')}
        ${S9.nseAfterCell('03', '—', '无', '溯源', 'NoisePage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。', '未挂载')}
      </div>
      <div class="s9-nse-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页三块都是缺席，板上只标位置与原因，不复制题库题目，也不画假按钮。')}</div>
    `, { className: 's9-nse-after', attrs: `aria-labelledby="nse-after-h" ${S9.attrI(6)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.NSE_TEXT.after, '本路由无外壳块 · 3 项缺席') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 条概念', '3 组 × 2 张：A1–C2 / 术语 / 说明 / 摘词', '原文照录'],
    ['5 类来源', 'N1–N5 连续行；原序不重排', '原文照录'],
    ['6 条要点', '01 / 06 通栏，02–05 两列', '原文照录'],
    ['33 段原文', '6×2 + 5×3 + 6，全部上页', '原文照录'],
    ['A / B / C 三组', '两类噪声码 / 两个读数 / 环境与对策', '呈现派生'],
    ['来源域', '自然 3 · 人为 1 · 接收机自身 1', '呈现派生'],
    ['作用范围', '160/80 m · 城市 · 高波段 · 10–300 MHz · UHF/微波 · 带宽 / 温度', '原文摘出'],
    ['S 表刻度', '每格约 6 dB；HF S9 = 50 μV ≈ -73 dBm；>30 MHz S9 = 5 μV ≈ -93 dBm', '原文摘出'],
    ['城市 / 乡村', '市区 S7–S9；乡村 S2–S3', '原文摘出'],
    ['降噪路径', '源 → 天线 → 馈线 → 前端 → 读数；供电旁路', '呈现派生'],
    ['页尾自测', '未登记 /noise，整块不出现', '缺席'],
    ['相关主题', '未登记 /noise，整块不出现', '缺席'],
    ['溯源', 'NoisePage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '内容 0 条；仅注册表页面标题 1 条', '未覆盖'],
    ['译文缺失', '33 段中 31 段有 en / es；QRN / QRM 为专名', '译文层'],
    ['窄屏', '单列重排，表头与范围条按容器缩放，无横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') || n.includes('摘出') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：6 条概念、5 行类型与 6 条要点都是编译期常量，页面不发请求。页尾自测与相关主题未登记，因此也不存在「题库不足」的分支。', { tone: 'info' })}
      <div class="s9-nse-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳；本页外壳块未登记，页面主体不补 0、不补示例读数。')}
    `, { className: 's9-nse-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-nse-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-nse-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
      <div class="s9-nse-layouts">
        ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 噪声表头；4 项读数一行；01 三组并排，组内两张卡；02 五列表格行；03 路径 + 01 / 06 通栏、02–05 两列；04 三格页尾。')}
        ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，表头整宽（≤ 460px）；读数 4 格；01 两组 / 单列；02 行改两列，范围整宽；03 路径两行、要点单列；04 三格（≤ 900 单列）。')}
        ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 / 02 / 03 / 04 全部单列；表头刻度与 S 值按容器缩放；长句换行不截断。')}
        ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 33 段原文；表头、范围条与路径按容器缩放，页面无横向滚动。')}
      </div>
      <div class="s9-nse-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾缺席。')}</div>
    `, { className: 's9-nse-layouts-panel', bodyClassName: 's9-stack', head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 无页尾外壳块') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-nse-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /noise · 标题 接收环境与噪声 · 分组 advanced · 图标 waves · 签名 Read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::noise::NOISE_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('噪声类型'), `${C.sources} 行 × 3 字段：类型 / 来源 / 影响（逐字）`, 'ham_web_core::noise::NOISE_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('降噪要点'), `${C.tips} 条（逐字）`, 'ham_web_core::noise::NOISE_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '核心概念 / 噪声类型 / 降低噪声的要点', 'noise.rs 字面量（未走 t()）', F.badge('页面字面量')],
          [F.mono('表头'), '类型 / 来源 / 影响', 'TableSection 表头走 t()', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.concepts} 概念 · ${C.sources} 类 · ${C.tips} 条 · ${C.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('S 表刻度'), '每格约 6 dB；HF S9 = 50 μV ≈ -73 dBm；>30 MHz S9 = 5 μV ≈ -93 dBm', 'NOISE_CONCEPTS[3] 原句摘出（含 IARU 一区）', F.badge('原文摘出')],
          [F.mono('城市 / 乡村'), '市区 HF 底噪 S7–S9；乡村 S2–S3', 'NOISE_CONCEPTS[5] 原句摘出', F.badge('原文摘出')],
          [F.mono('A / B / C 分组'), '两类噪声码 / 两个读数 / 环境与对策', '设计板派生 · 码 / 读数 / 环境与对策', F.badge('呈现派生')],
          [F.mono('来源域'), `自然 ${C.natural} · 人为 ${C.man} · 接收机自身 ${C.self}`, '按类型与来源原句归域', F.badge('呈现派生')],
          [F.mono('作用范围'), '160/80 m · 城市 · 高波段 · 10–300 MHz · UHF/微波 · 带宽 / 温度', 'NOISE_TYPES 影响句摘词', F.badge('呈现派生')],
          [F.mono('降噪路径'), '源（01）→ 天线（04）→ 馈线（02）→ 前端（03）→ 读数（06）；供电（05）旁路', '六条要点位置摘词', F.badge('呈现派生')],
          [F.mono('页尾自测'), '未登记 /noise，整块不出现', 'topic_quiz::TOPIC_TOPS', F.badge('不出现')],
          [F.mono('相关主题'), '未登记 /noise，整块不出现', 'core::related::RELATED', F.badge('不出现')],
          [F.mono('站内搜索'), '内容 0 条：本页未登记 pairs / triples / tips；页面标题 1 条来自注册表', 'core::search', F.badge('未覆盖')],
          [F.mono('多语言'), `${C.segments} 段中 ${C.keys} 段有 en / es（QRN / QRM 为专名）；标题 / 副标题走 t()`, 'data/knowledge-i18n/{en,es}/noise.json（31 键）', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（noise_data_populated 断言：概念 ≥ 4 / 类型非空 / 要点非空）；本页无加载 / 错误 / 空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('溯源'), 'NoisePage 未挂 ProvenanceNote', 'noise.rs', F.badge('缺席')],
          [F.mono('未渲染常量'), 'transceiver.rs 只 re-export NOISE_CONCEPTS 作单测断言，未在其它页渲染；本页不引入邻页数据', 'transceiver.rs · search.rs', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.concepts} × 2 + ${C.sources} × 3 + ${C.tips} = ${C.segments}；${C.unique} 个唯一字符串。A/B/C 分组、编号、来源域、作用范围、S 表刻度、城市 / 乡村条与降噪路径都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题是产品页字面量（未走 t()），设计板的英文小标（NOISE CODES / NOISE SOURCES / MITIGATION PATH）只是设计标注。')}
  `, { className: 's9-nse-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题，直接进核心概念', '页头身份 + **噪声表头** + 4 项读数 + 三步读法'],
    ['结构', '概念 / 表格 / 要点三张同权卡', '**01 识别**（3 组）→ **02 来源剖面**（5 行）→ **03 降噪路径**（6 条）→ 04 页尾'],
    ['概念', '6 条两列定义列表，长句平铺', '**3 组 × 2 张识别牌**：A1–C2 / 摘词 / 原句 / 字形'],
    ['读数', '底噪与 S 表只有正文', '**S 表牌双参考**（HF 50 μV / >30 MHz 5 μV）+ **城市底噪 S2–S3 / S7–S9 条**'],
    ['表格', '5 行三列表，390 下 308px 容器里横滚 640px 表', '**5 行来源剖面**：域 / 类型 / 来源 / 影响 / 范围摘词，无横向滚动'],
    ['要点', '6 条 bullet 同权重', '**路径 + 要点卡**：01 / 06 通栏，02–05 两列；阶段 / 位置 / 工具'],
    ['页头', '没有页面规模读数', '**4 项读数**：概念 / 来源 / 要点 / 段数'],
    ['页尾', '无外壳块（旧页也没有）', '明确标 **3 项缺席**：自测 / 相关主题 / 溯源'],
    ['手机', '表 min-w 640px，390 下横向滚 332px', '单列卡片；表头与范围条按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页定义列表 + 表格', '**噪声表头 / 识别牌 / 来源剖面 / 信号链**语言；全部带「示意」口径'],
    ['能力', '33 段原文', '**一条不多**：无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-nse-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-noise-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-nse-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-nse-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 表头 + 读法）→ 4 项读数 → 01 识别 → 02 来源 → 03 降噪 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条 × 2 字段 + ${C.sources} 行 × 3 字段 + ${C.tips} 条要点 + 噪声表头 + 降噪路径；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储 / 页尾外壳。`],
          ['相邻页面', '/rfi 射频干扰排查；/receiver 接收机指标；/grounding 接地与防雷；/transceiver 收发信机；/safety 射频安全。'],
          ['覆盖路由', '/noise · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-nse-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ADVANCED', 'advanced 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-nse-page">
    ${head}
    ${readout}
    ${codes}
    ${sources}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
