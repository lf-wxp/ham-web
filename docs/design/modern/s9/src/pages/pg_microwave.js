/* S9 CONSOLE · s9/src/pages/pg_microwave.js · 微波通信（/microwave）页面级板
   功能基线：crates/app/src/pages/microwave.rs
   + crates/core/src/microwave.rs::{MICROWAVE_BANDS（3 条 × 3 字段）,
     MICROWAVE_CONCEPTS（3 条 × 2 字段）, MICROWAVE_TIPS（3 条）}
   + 路由外壳追加的「自测 3 题」（/microwave → 频率）与「相关主题」3 条。
   版面：页头（身份 + 点对点链路台）→ 4 项读数
        → 01 波段梯（共用频率尺 + 3 行）
        → 02 抛物面链（链路剖面 + 3 条概念）
        → 03 开台三则（3 条要点）
        → 04 页尾（自测 / 相关主题 / 溯源缺席）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   3 波段、3 概念与 3 条要点都是 crates/core 的逐字快照；
   频率尺、链路剖面与三枚要点字形只服务扫读，原文整句仍在每一条里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-microwave-page-redesign.md。 */

/* crates/core/src/microwave.rs::MICROWAVE_BANDS（3 条，名称 / 频率 / 说明逐字照录）。
   start / end 只用于在共用频率尺上落位；chips 只截取原句里出现的词。 */
S9.MW_BANDS = [
  {
    no: '01',
    tone: 'accent',
    wave: '3cm',
    waveEn: '3 CM',
    name: '3cm 波段',
    freq: '10.0–10.5 GHz',
    desc: '最活跃的业余微波段，抛物面天线为主。',
    chips: ['最活跃', '抛物面天线为主'],
    start: 10.0,
    end: 10.5,
  },
  {
    no: '02',
    tone: 'blue',
    wave: '1.2cm',
    waveEn: '1.2 CM',
    name: '1.2cm 波段',
    freq: '24.0–24.25 GHz',
    desc: '窄波束，适合点对点与比赛。',
    chips: ['窄波束', '点对点', '比赛'],
    start: 24.0,
    end: 24.25,
  },
  {
    no: '03',
    tone: 'violet',
    wave: '6mm',
    waveEn: '6 MM',
    name: '6mm 波段',
    freq: '47.0–47.2 GHz',
    desc: '毫米波，带宽大，距离受限。',
    chips: ['毫米波', '带宽大', '距离受限'],
    start: 47.0,
    end: 47.2,
  },
];

/* crates/core/src/microwave.rs::MICROWAVE_CONCEPTS（3 条，术语 / 说明逐字照录）。
   en / key / slot 是版式派生：en 只作仪器微标签，key 只摘原文里的词。 */
S9.MW_CONCEPTS = [
  {
    no: '01',
    slot: 'dish',
    tone: 'accent',
    term: '抛物面天线',
    en: 'PARABOLIC DISH',
    desc: '用抛物面反射器聚焦电波，增益高、波束窄，微波通信核心。',
    key: '高增益 · 窄波束',
  },
  {
    no: '02',
    slot: 'feed',
    tone: 'gold',
    term: '波导',
    en: 'WAVEGUIDE',
    desc: '微波段馈线损耗大，常用波导代替同轴电缆。',
    key: '损耗大 · 代替同轴电缆',
  },
  {
    no: '03',
    slot: 'aim',
    tone: 'blue',
    term: '对准',
    en: 'AIMING',
    desc: '波束极窄，需精确对准对方方向，通常配合信标与功率计。',
    key: '信标 · 功率计',
  },
];

/* crates/core/src/microwave.rs::MICROWAVE_TIPS（3 条逐字照录）。
   title 只摘原句里的词；glyph 只画关系，不补设备型号或读数。 */
S9.MW_TIPS = [
  {
    no: '01',
    tone: 'green',
    glyph: 'aim',
    title: '先对准再发射',
    en: 'AIM FIRST',
    desc: '先对准再发射，用对方信标或场强仪辅助对准。',
    keys: ['信标', '场强仪', '先对准再发射'],
  },
  {
    no: '02',
    tone: 'blue',
    glyph: 'aperture',
    title: '短距小口径 · 长距大口径',
    en: 'APERTURE',
    desc: '短距离（数十 km）用小型抛物面即可，长距离需更大口径。',
    keys: ['数十 km', '小型抛物面', '更大口径'],
  },
  {
    no: '03',
    tone: 'gold',
    glyph: 'safety',
    title: '本地实验 · 注意功率与安全',
    en: 'LOCAL & SAFETY',
    desc: '微波多用于本地竞赛与实验，注意功率与安全。',
    keys: ['本地竞赛与实验', '功率与安全'],
  },
];

/* 路由外壳登记：自测走「频率」分类，相关主题 3 条；MicrowavePage 未挂 ProvenanceNote。 */
S9.MW_SHELL = {
  quiz: 3,
  topic: '频率',
  related: ['波段表', '业余卫星', '天线阵列 / 相控阵'],
  provenance: false,
};

S9.MW_TEXT = {
  kicker: 'MICROWAVE / LINK BENCH',
  title: '微波通信',
  en: 'MICROWAVE',
  sub: '10GHz+ · 抛物面天线 · 波导',
  bands: '01 波段梯 / BAND LADDER',
  chain: '02 抛物面链 / DISH CHAIN',
  tips: '03 开台三则 / OPERATING',
  after: '04 页尾 / AFTER',
};

/* 18 段 = 3 波段 × 3 + 3 概念 × 2 + 3 要点 × 1；18 个唯一字符串。
   页尾 3 题与 3 条相关主题由路由外壳追加，不计入正文。 */
S9.MW_COUNT = {
  bands: S9.MW_BANDS.length,
  concepts: S9.MW_CONCEPTS.length,
  tips: S9.MW_TIPS.length,
  strings: S9.MW_BANDS.length * 3 + S9.MW_CONCEPTS.length * 2 + S9.MW_TIPS.length,
  unique: new Set([
    ...S9.MW_BANDS.flatMap(b => [b.name, b.freq, b.desc]),
    ...S9.MW_CONCEPTS.flatMap(c => [c.term, c.desc]),
    ...S9.MW_TIPS.map(t => t.desc),
  ]).size,
  quiz: S9.MW_SHELL.quiz,
  related: S9.MW_SHELL.related.length,
  search: S9.MW_BANDS.length + S9.MW_CONCEPTS.length + S9.MW_TIPS.length,
};

/* ---------- 共用频率尺：8–52 GHz 线性刻度 ----------
   三段按中心频率落位；只用位置表达先后，不按带宽画宽度。 */
S9.MW_AXIS_MIN = 8;
S9.MW_AXIS_MAX = 52;
S9.MW_TICKS = [10, 20, 30, 40, 50];
S9.mwPos = (ghz) => ((ghz - S9.MW_AXIS_MIN) / (S9.MW_AXIS_MAX - S9.MW_AXIS_MIN)) * 100;

S9.mwAxis = () => {
  const ticks = S9.MW_TICKS.map((ghz, i) => `<i class="s9-mw-axis-tick" data-edge="${i === 0 ? 'start' : i === S9.MW_TICKS.length - 1 ? 'end' : 'mid'}" style="left:${S9.mwPos(ghz).toFixed(2)}%" aria-hidden="true"><span class="s9-mono">${ghz}</span></i>`).join('');
  const pins = S9.MW_BANDS.map((b) => {
    const at = S9.mwPos((b.start + b.end) / 2);
    return `<i class="s9-mw-axis-pin" data-tone="${b.tone}" data-edge="${b.no === '01' ? 'start' : b.no === '03' ? 'end' : 'mid'}" style="left:${at.toFixed(2)}%" aria-hidden="true"><b class="s9-mono">${escText(b.wave)}</b><span></span></i>`;
  }).join('');
  return `<div class="s9-mw-axis">
    <div class="s9-mw-axis-head">
      <span>频率尺 / FREQUENCY</span>
      <span class="s9-mono">8–52 GHz · 线性刻度 · 示意</span>
    </div>
    <div class="s9-mw-axis-track" role="img" aria-label="频率尺示意：3cm 波段约在 10GHz、1.2cm 波段约在 24GHz、6mm 波段约在 47GHz；刻度只标位置，不按带宽画宽度。">
      <span class="s9-mw-axis-line" aria-hidden="true"></span>
      ${ticks}
      ${pins}
    </div>
    <p class="s9-mw-axis-note">三段按中心频率落位；刻度为示意，不按带宽比例画宽度。</p>
  </div>`;
};

/* ---------- 页头链路台：A ⇄ B 窄波束 + 对准点 ----------
   只画两台抛物面之间的窄波束与对准点；不标距离、增益、功率或频点读数。 */
S9.mwLink = () => `<svg class="s9-mw-link-svg" viewBox="0 0 320 150" role="img" aria-label="点对点链路示意：左侧 A 台与右侧 B 台各一台抛物面，中间是窄波束，波束上方有一个对准点；只画关系，不标距离、增益、功率或频点读数。">
  <g class="s9-mw-link-grid" aria-hidden="true">
    <path d="M20 24H300M20 52H300M20 80H300M20 108H300M20 136H300"></path>
  </g>
  <path class="s9-mw-link-beam" d="M62 58L258 70L258 90L62 102Z" aria-hidden="true"></path>
  <path class="s9-mw-link-axis" d="M62 80H258" aria-hidden="true"></path>
  <g class="s9-mw-link-station" aria-hidden="true">
    <path class="s9-mw-link-dish" d="M62 42C32 56 32 104 62 118"></path>
    <path class="s9-mw-link-mast" d="M52 118v16M36 136h32"></path>
    <circle class="s9-mw-link-feed" cx="38" cy="80" r="3"></circle>
    <text class="s9-mw-link-lab" x="52" y="148" text-anchor="middle">A</text>
  </g>
  <g class="s9-mw-link-station" aria-hidden="true">
    <path class="s9-mw-link-dish" d="M258 42C288 56 288 104 258 118"></path>
    <path class="s9-mw-link-mast" d="M268 118v16M252 136h32"></path>
    <circle class="s9-mw-link-feed" cx="282" cy="80" r="3"></circle>
    <text class="s9-mw-link-lab" x="268" y="148" text-anchor="middle">B</text>
  </g>
  <g class="s9-mw-link-aim" aria-hidden="true">
    <circle cx="160" cy="30" r="8"></circle>
    <path d="M160 18v6M160 36v6M148 30h6M166 30h6"></path>
  </g>
  <text class="s9-mw-link-lab s9-mw-link-lab--aim" x="160" y="50" text-anchor="middle">AIM</text>
  <text class="s9-mw-link-lab s9-mw-link-lab--beam" x="230" y="66" text-anchor="middle">BEAM</text>
</svg>`;

/* ---------- 链路剖面：抛物面 + 波导 + 对准 ----------
   只画「抛物面聚焦 → 波导馈线 → 窄波束指向对方」的关系；
   不标口径、增益、功率、距离或频点读数。 */
S9.mwDish = () => `<svg class="s9-mw-dish-svg" viewBox="0 0 420 300" role="img" aria-label="链路剖面示意：抛物面把馈源电波聚焦成窄波束，波导从设备接到馈源，波束指向右侧对准点；只画关系，不标口径、增益、功率、距离或频点读数。">
  <g class="s9-mw-dish-grid" aria-hidden="true">
    <path d="M30 40H390M30 90H390M30 140H390M30 190H390M30 240H390"></path>
    <path d="M60 20V280M120 20V280M180 20V280M240 20V280M300 20V280M360 20V280"></path>
  </g>
  <path class="s9-mw-dish-beam" d="M168 70L390 128V172L168 230Z" aria-hidden="true"></path>
  <path class="s9-mw-dish-axis" d="M168 150H390" aria-hidden="true"></path>
  <g class="s9-mw-dish-waveguide" aria-hidden="true">
    <path d="M32 138H206M32 162H206"></path>
    <path d="M50 138v24M74 138v24M98 138v24M122 138v24M146 138v24M170 138v24M194 138v24"></path>
  </g>
  <path class="s9-mw-dish-surface" d="M168 62C72 100 72 200 168 238" aria-hidden="true"></path>
  <circle class="s9-mw-dish-flange" cx="168" cy="150" r="7" aria-hidden="true"></circle>
  <rect class="s9-mw-dish-feed" x="198" y="138" width="18" height="24" rx="2" aria-hidden="true"></rect>
  <circle class="s9-mw-dish-aim" cx="360" cy="150" r="12" aria-hidden="true"></circle>
  <path class="s9-mw-dish-aim-cross" d="M360 130v8M360 162v8M340 150h8M372 150h8" aria-hidden="true"></path>
  <text class="s9-mw-dish-lab" x="112" y="40" text-anchor="middle">DISH</text>
  <text class="s9-mw-dish-lab" x="64" y="202" text-anchor="middle">WAVEGUIDE</text>
  <text class="s9-mw-dish-lab" x="360" y="202" text-anchor="middle">AIM</text>
  <text class="s9-mw-dish-lab s9-mw-dish-lab--beam" x="292" y="124" text-anchor="middle">NARROW BEAM</text>
</svg>`;

/* ---------- 要点字形：对准 / 口径 / 安全 ----------
   三枚小图只画关系；不标口径尺寸、距离、功率或频率。 */
S9.mwTipGlyph = (kind) => {
  const open = '<svg class="s9-mw-tip-glyph" viewBox="0 0 44 40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    aim: '<path d="M7 10c7 4 7 16 0 20M37 10c-7 4-7 16 0 20"></path><path d="M11 20h9M33 20h-9" stroke-dasharray="2 3"></path><circle cx="22" cy="20" r="3"></circle><path d="M22 14v2M22 24v2M16 20h2M26 20h2"></path>',
    aperture: '<path d="M14 12c7 4 7 12 0 16M30 5c10 6 10 24 0 30"></path><path d="M18 20h12" stroke-dasharray="2 3"></path><path d="M10 32h24"></path>',
    safety: '<path d="M22 5L40 35H4z"></path><path d="M22 15v10"></path><circle cx="22" cy="30" r="1"></circle>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 渲染辅助 ---------- */

S9.mwBand = (b) => `<article class="s9-mw-band" data-tone="${b.tone}" id="mw-band-${b.no}">
  <div class="s9-mw-band-wave">
    <span class="s9-mw-band-no s9-mono" aria-hidden="true">${b.no}</span>
    <b class="s9-mono">${escText(b.wave)}</b>
    <i class="s9-mono" aria-hidden="true">${escText(b.waveEn)}</i>
  </div>
  <div class="s9-mw-band-main">
    <div class="s9-mw-band-top">
      <h4>${escText(b.name)}</h4>
      <span class="s9-mw-band-freq s9-mono">${escText(b.freq)}</span>
    </div>
    <p>${escText(b.desc)}</p>
    <div class="s9-mw-band-keys">${b.chips.map(c => `<span class="s9-mw-ch">${escText(c)}</span>`).join('')}</div>
  </div>
</article>`;

S9.mwConcept = (c) => `<article class="s9-mw-concept" data-tone="${c.tone}" id="mw-concept-${c.no}">
  <div class="s9-mw-concept-top">
    <span class="s9-mw-concept-no s9-mono" aria-hidden="true">${c.no}</span>
    <span class="s9-mw-concept-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.desc)}</p>
  <div class="s9-mw-concept-key s9-mono">${escText(c.key)}</div>
</article>`;

S9.mwTip = (t) => `<article class="s9-mw-tip" data-tone="${t.tone}">
  <div class="s9-mw-tip-top">
    <span class="s9-mw-tip-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-mw-tip-en s9-mono">${escText(t.en)}</span>
    <span class="s9-mw-tip-glyph-wrap">${S9.mwTipGlyph(t.glyph)}</span>
  </div>
  <h4>${escText(t.title)}</h4>
  <p>${escText(t.desc)}</p>
  <div class="s9-mw-tip-keys">${t.keys.map(k => `<span class="s9-mw-ch">${escText(k)}</span>`).join('')}</div>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_microwave = () => {
  const C = S9.MW_COUNT;
  const contract = S9.routeDataContract('/microwave', 'equipment');

  /* ---------- 页头 ---------- */
  const link = `<div class="s9-mw-link">
    <div class="s9-mw-link-head"><span>点对点链路 / LINK</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
    <div class="s9-mw-link-body">${S9.mwLink()}</div>
    <div class="s9-mw-link-read">
      <div><span class="s9-mono">3cm</span><b>波段</b><i>10.0–10.5 GHz</i></div>
      <div><span class="s9-mono">A ⇄ B</span><b>窄波束</b><i>两台抛物面</i></div>
      <div><span class="s9-mono">AIM</span><b>先对准</b><i>再发射</i></div>
    </div>
    <p class="s9-mw-link-note">只画两台抛物面之间的窄波束与对准点；不标距离、增益、功率或频点之外的读数。</p>
  </div>`;

  const head = `<div class="s9-mw-head" ${S9.attrI(1)}>
    <div class="s9-mw-head-main">
      <span class="s9-mw-kicker s9-mono">${S9.MW_TEXT.kicker}</span>
      <div class="s9-mw-title-row">
        <h2 class="s9-h s9-mw-title">${S9.MW_TEXT.title}</h2>
        <span class="s9-mw-title-en s9-mono">${S9.MW_TEXT.en}</span>
        <span class="s9-mw-count s9-mono">${C.bands} 波段 · ${C.concepts} 概念 · ${C.tips} 要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-mw-sub">${escText(S9.MW_TEXT.sub)}</p>
      <p class="s9-mw-intro">只读速查：先按波长选一段（3cm / 1.2cm / 6mm），再认抛物面、波导与对准三件事，最后按「先对准、再发射」开台。本页不接仪器、不算链路预算，也不给口径与增益读数；页尾自测 3 题与相关主题 3 条由路由外壳追加。</p>
      <div class="s9-mw-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-mw-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>选波段</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>认链路</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>先对准再发射</span>
      </div>
      <div class="s9-mw-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-mw-bound"><span class="s9-mono">SCOPE</span>本页只解释三段微波频段、抛物面链路与三条操作要点；完整波段规划属于 /bandplan，业余卫星属于 /satellites，天线阵列属于 /antenna-array。</p>
    </div>
    <div class="s9-mw-head-side">${link}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-mw-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('mw', C.bands, '段', '波段', '3cm / 1.2cm / 6mm', 'accent')}
    ${F.readoutCard('mw', C.concepts, '条', '核心概念', '抛物面 / 波导 / 对准', 'gold')}
    ${F.readoutCard('mw', C.tips, '条', '操作要点', '对准 / 口径 / 功率', 'green')}
    ${F.readoutCard('mw', C.strings, '段', '原文', '9 + 6 + 3 = 18', 'violet')}
  </div>`;

  /* ---------- 01 波段梯 ---------- */
  const bands = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mw-bands-h">波段梯：3cm、1.2cm 与 6mm 三个微波频段</h3>
    <p class="s9-mw-intro-p">从 3cm 到 6mm：波长越短，频率越高。三段依次落在 10 / 24 / 47 GHz 附近；频率尺只标先后位置，右侧每行给原文的频率范围与用法。</p>
    ${S9.mwAxis()}
    <div class="s9-mw-band-list">${S9.MW_BANDS.map(S9.mwBand).join('')}</div>
    <div class="s9-mw-foot">${F.note('3 行 × 3 字段逐字照录 ham_web_core::microwave::MICROWAVE_BANDS；频率尺按原文范围的中心频率落位，刻度是示意，不按带宽比例画宽度；chips 只截原句里出现的词，整句仍在行内。')}</div>
  `, { className: 's9-mw-bands', attrs: `aria-labelledby="mw-bands-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MW_TEXT.bands, `微波频段 · ${C.bands} 段 · 波长 → 频率 → 用法 · 原文照录`) })}`;

  /* ---------- 02 抛物面链 ---------- */
  const chain = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mw-chain-h">抛物面链：抛物面天线、波导与对准</h3>
    <p class="s9-mw-intro-p">一条微波链路的三件事：抛物面把电波聚焦成窄波束，波导把设备接到馈源，窄波束再精确对准对方。左侧剖面只画这三步的位置关系，右侧三条原文逐字保留。</p>
    <div class="s9-mw-chain-body">
      <div class="s9-mw-screen">
        <div class="s9-mw-screen-head"><span>链路剖面 / LINK SECTION</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
        <div class="s9-mw-screen-body">${S9.mwDish()}</div>
        <div class="s9-mw-screen-legend" role="list" aria-label="链路剖面图例">
          <span role="listitem" data-tone="accent"><i aria-hidden="true"></i>抛物面 · 聚焦</span>
          <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>波导 · 馈线</span>
          <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>对准 · 方向</span>
        </div>
        <p class="s9-mw-figure-note">只画「抛物面聚焦 → 波导馈线 → 窄波束指向对方」的关系；不标口径、增益、功率、距离或频点读数。</p>
      </div>
      <div class="s9-mw-chain-cards">${S9.MW_CONCEPTS.map(S9.mwConcept).join('')}</div>
    </div>
    <div class="s9-mw-foot">${F.note('3 条概念逐字照录 ham_web_core::microwave::MICROWAVE_CONCEPTS；「高增益 · 窄波束」「损耗大 · 代替同轴电缆」「信标 · 功率计」只摘原文里的词。链路剖面是呈现派生，不补口径、增益、功率、距离或频点读数。')}</div>
  `, { className: 's9-mw-chain', attrs: `aria-labelledby="mw-chain-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MW_TEXT.chain, `核心概念 · ${C.concepts} 条 · 抛物面 → 波导 → 对准 · 原文照录`) })}`;

  /* ---------- 03 开台三则 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mw-tips-h">开台三则：先对准再发射、按距离选口径、注意功率与安全</h3>
    <p class="s9-mw-intro-p">三条要点各自独立：第一条是开台顺序，第二条按距离选口径，第三条划出使用场景与安全边界。标题只摘原句里的词，正文整句照录。</p>
    <div class="s9-mw-tip-grid">${S9.MW_TIPS.map(S9.mwTip).join('')}</div>
    <div class="s9-mw-foot">${F.note('3 条逐字照录 ham_web_core::microwave::MICROWAVE_TIPS；标题与 chips 只从原句摘词，不补推荐口径、功率上限或作用距离。')}</div>
  `, { className: 's9-mw-tips-panel', attrs: `aria-labelledby="mw-tips-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MW_TEXT.tips, `操作要点 · ${C.tips} 条 · 顺序 / 口径 / 边界 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mw-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-mw-after-body">
      <div class="s9-mw-after-cell">
        <div class="s9-mw-after-head"><span class="s9-mw-after-no s9-mono" aria-hidden="true">01</span><span class="s9-mw-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-mw-after-figure"><span class="s9-mw-after-num s9-mono">${C.quiz}</span><span class="s9-mw-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /microwave → 频率 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-mw-after-cell">
        <div class="s9-mw-after-head"><span class="s9-mw-after-no s9-mono" aria-hidden="true">02</span><span class="s9-mw-after-flag s9-mono">静态登记</span></div>
        <div class="s9-mw-after-figure"><span class="s9-mw-after-num s9-mono">${C.related}</span><span class="s9-mw-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-mw-after-topics">${S9.MW_SHELL.related.map(x => F.tag(escText(x))).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-mw-after-cell">
        <div class="s9-mw-after-head"><span class="s9-mw-after-no s9-mono" aria-hidden="true">03</span><span class="s9-mw-after-flag s9-mono">未挂载</span></div>
        <div class="s9-mw-after-figure"><span class="s9-mw-after-num s9-mono">—</span><span class="s9-mw-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">MicrowavePage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-mw-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-mw-after', attrs: `aria-labelledby="mw-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MW_TEXT.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['3 波段', '3 行逐字显示：名称 / 频率 / 说明', '单测钉住'],
    ['3 概念', '3 张链卡逐字显示：术语 / 说明', '单测钉住'],
    ['3 要点', '3 张要点卡逐字显示', '单测钉住'],
    ['18 段原文', '3×3 + 3×2 + 3 全部上页', '原文照录'],
    ['频率尺', '3 枚位置针；刻度示意，不按带宽画宽', '呈现派生'],
    ['链路剖面', '抛物面 / 波导 / 对准；「示意」可见', '呈现派生'],
    ['要点字形', '3 枚小图只画关系，不标尺寸', '呈现派生'],
    ['读法键与 chips', '只截原句词；整句仍保留', '呈现派生'],
    ['页尾自测', '/microwave → 频率，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['站内搜索', `9 条：3 波段 + 3 概念 + 3 要点`, '外壳能力'],
    ['译文缺失', 'en / es 缺译回退中文；3cm 等按原文', '译文层'],
    ['窄屏', '单列重排，图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：3 波段、3 概念与 3 条要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-mw-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；相关主题已登记，稳定为 3 条。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-mw-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-mw-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-mw-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-mw-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 360px 链路台；4 项读数一行；01 频率尺 + 3 行（波长 / 正文 / chips 三列）；02 左剖面右三卡；03 三列要点；04 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，链路台整宽且 ≤ 460px；读数仍 4 格；01 行保持三列；02 纵排（剖面在上）；03 三列（≤900 转单列）；04 三格（≤900 转单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 每行改纵排（波长与名称一行、说明整宽、chips 换行）；02 剖面在上、三卡在下；03 单列；04 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 18 段原文与页尾 3 + 3；频率尺与剖面按容器缩放，长句换行不截断，不横向滚。')}
    </div>
    <div class="s9-mw-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-mw-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-mw-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('微波频段'), `${C.bands} 条 × 3 字段：波段 / 频率 / 说明（逐字）`, 'ham_web_core::microwave::MICROWAVE_BANDS', F.badge('静态数据', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条：术语 / 说明（逐字）`, 'ham_web_core::microwave::MICROWAVE_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${C.tips} 条（逐字）`, 'ham_web_core::microwave::MICROWAVE_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '微波频段 / 核心概念 / 操作要点', 'knowledge.microwave-bands · radio.key-concepts-heading · radio.operating-tips', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.bands} 波段 · ${C.concepts} 概念 · ${C.tips} 要点 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('频率尺'), '8–52 GHz 线性刻度；3 枚位置针', '按原文范围的中心频率落位；不按带宽画宽', F.badge('示意样本')],
          [F.mono('链路剖面'), '抛物面 → 波导 → 对准 + 窄波束', '本页按三条概念画关系，不标口径 / 增益 / 功率 / 距离', F.badge('示意样本')],
          [F.mono('要点字形'), '对准 / 口径 / 安全三枚', '本页按三条要点画关系，不标尺寸与读数', F.badge('示意样本')],
          [F.mono('读法键与 chips'), '只截原句词，整句保留', '原文摘词 · 不改写', F.badge('呈现派生')],
          [F.mono('页尾自测'), `/microwave → ${S9.MW_SHELL.topic}，A 类题库抽 3 题（可为空）`, 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${C.related} 条：${S9.MW_SHELL.related.join(' · ')}`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('溯源'), '无', 'MicrowavePage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), `${C.search} 条：3 波段 + 3 概念 + 3 要点`, 'core::search::{triples, pairs, tips}', F.badge('外壳能力')],
          [F.mono('多语言'), `标题 / 副标题 / 区块标题走 t()；15 个唯一串经 kt_tracked 挂知识库词典`, 'data/knowledge-i18n/{en,es}/microwave.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（microwave_data_populated 断言）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '波段规划 /bandplan、卫星 /satellites、阵列 /antenna-array', '本页不引用工具读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.bands} × 3 + ${C.concepts} × 2 + ${C.tips}；${C.unique} 个唯一字符串。频率尺、剖面与三枚字形都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-mw-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 三张等权卡片的第一块', '页头 + **点对点链路台** + 4 项读数 + 三步读法；先看到两台抛物面与窄波束'],
    ['结构', '微波频段 / 核心概念 / 操作要点三卡平铺', '**波段梯 → 抛物面链 → 开台三则 → 页尾**；按「选波段 → 认链路 → 先对准再发射」重排'],
    ['频段', '3 行普通表格（波段 / 频率 / 说明）', '**01 波段梯**：共用频率尺 + 3 枚位置针 + 波长块 + 原文 chips'],
    ['概念', '两列网格 3 条术语', '**02 抛物面链**：链路剖面 + 01–03 概念卡；剖面对应三条概念'],
    ['要点', '项目符号列表 3 条', '**03 开台三则**：3 张要点卡 + 字形 + 摘词 chips + 原文整句'],
    ['页尾', '自测与相关主题直接接在卡片后', '**04 页尾三格**：自测 3 / 相关 3 / 溯源缺席，位置与行为不变'],
    ['手机', '单列文本；长页滚过三块才见页尾', '单列重排；读数 2×2、剖面缩放、要点逐张堆叠；18 段原文不截断'],
    ['视觉', '与全站知识页同构的卡片流', '仪器语言：频率尺、链路剖面、窄波束与对准点；示意全部带可见标注'],
    ['能力', '3 波段 + 3 概念 + 3 要点', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-mw-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-microwave-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-mw-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 9 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-mw-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 链路台 + 读法）→ 4 项读数 → 01 波段梯 → 02 抛物面链 → 03 开台三则 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.bands} 波段 × 3 字段 + ${C.concepts} 概念 × 2 字段 + ${C.tips} 条要点 + 1 张频率尺 + 1 张链路剖面 + 3 枚要点字形；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/bandplan 波段规划；/bands 波段表；/satellites 业余卫星；/antenna-array 天线阵列；/feedline 馈线与匹配。本页只做静态速查。'],
          ['覆盖路由', '/microwave · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-mw-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · LINK BENCH', 'equipment 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-mw-page">
    ${head}
    ${readout}
    ${bands}
    ${chain}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
