/* S9 CONSOLE · s9/src/pages/pg_filters.js · 滤波器与双工器（/filters）页面级板
   功能基线：crates/app/src/pages/filters.rs
   + crates/core/src/filters.rs::{FILTER_TYPES（6 条 × 3 字段）, FILTER_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/filters → 基础）与「相关主题」3 条。
   版面：页头（身份 + 六格响应矩阵 + 读法）→ 4 项读数 → 01 器件类型（A 频率门 3 + B 专用 3）
        → 02 选用要点（4 场景 + 4/6 覆盖条）→ 页尾位置 → 状态 / 版式 / 契约 / 改版 / 族级。

   6 种器件、4 条要点都是 core 的逐字快照；响应曲线、3 + 3 分组、场景键、摘词与覆盖读数
   只服务扫读，原文整句仍在各条里。core 另有 FILTER_METRICS / FILTER_RESPONSES，
   产品页未渲染，本板不引入。真实口径与差异见 docs/design/modern/s9-filters-page-redesign.md。 */

/* crates/core/src/filters.rs::FILTER_TYPES（6 条：名称 / 缩写 / 说明逐字照录）。
   group 只按「频率门 / 专用器件」归组；key 是曲线读法；chips 只截取原句里出现的词。 */
S9.FLT_TYPES = [
  {
    no: '01',
    group: 'gate',
    tone: 'blue',
    kind: 'lpf',
    short: '低通',
    shortEn: 'LPF',
    name: '低通滤波器',
    abbr: 'LPF（Low Pass Filter）',
    key: '通低 · 阻高',
    desc: '只通过低频，抑制谐波，接在发射机输出端。',
    chips: ['接在发射机输出端', '抑制谐波'],
  },
  {
    no: '02',
    group: 'gate',
    tone: 'blue',
    kind: 'hpf',
    short: '高通',
    shortEn: 'HPF',
    name: '高通滤波器',
    abbr: 'HPF（High Pass Filter）',
    key: '阻低 · 通高',
    desc: '只通过高频，用于抑制低频干扰。',
    chips: ['只通过高频', '抑制低频干扰'],
  },
  {
    no: '03',
    group: 'gate',
    tone: 'green',
    kind: 'bpf',
    short: '带通',
    shortEn: 'BPF',
    name: '带通滤波器',
    abbr: 'BPF（Band Pass Filter）',
    key: '只通一段',
    desc: '只通过某频段，竞赛多机工作时隔离收发。',
    chips: ['只通过某频段', '竞赛多机工作时隔离收发'],
  },
  {
    no: '04',
    group: 'special',
    tone: 'gold',
    kind: 'notch',
    short: '陷波器',
    shortEn: 'NOTCH',
    name: '陷波器',
    abbr: 'Notch Filter',
    key: '挖掉一点',
    desc: '滤除特定频率的强干扰，如广播干扰。',
    chips: ['特定频率的强干扰', '广播干扰'],
  },
  {
    no: '05',
    group: 'special',
    tone: 'accent',
    kind: 'duplex',
    short: '双工器',
    shortEn: 'DUP',
    name: '双工器',
    abbr: 'Duplexer',
    key: '两路共用',
    desc: '让收发共用一根天线，中继台核心器件。',
    chips: ['收发共用一根天线', '中继台核心器件'],
  },
  {
    no: '06',
    group: 'special',
    tone: 'violet',
    kind: 'crystal',
    short: '晶体',
    shortEn: 'XTAL',
    name: '晶体滤波器',
    abbr: 'Crystal Filter',
    key: '窄带一片',
    desc: '窄带高选择性，用于收信机中频。',
    chips: ['窄带高选择性', '收信机中频'],
  },
];

/* 两组顺序 = 频率门 → 专用器件；组内顺序照 core。 */
S9.FLT_GROUPS = [
  {
    key: 'gate',
    name: 'A · 频率门',
    en: 'FREQUENCY GATE',
    countLabel: '3 种',
    hint: '只放行一段频率：低通 / 高通 / 带通',
    tone: 'blue',
  },
  {
    key: 'special',
    name: 'B · 专用器件',
    en: 'SPECIAL PURPOSE',
    countLabel: '3 种',
    hint: '点阻 / 收发共用 / 窄带中频',
    tone: 'gold',
  },
];

/* crates/core/src/filters.rs::FILTER_TIPS（4 条逐字照录）。
   scene / device / guard 只从原句截词，用来先扫场景，再回到整句。 */
S9.FLT_SELECT = [
  {
    no: '01',
    tone: 'blue',
    scene: '发射',
    device: '低通滤波器',
    guard: '谐波（电视 / 电话）',
    keys: ['最高工作频段', '谐波', '电视 / 电话'],
    text: '发射低通滤波器按最高工作频段选择，抑制谐波干扰电视 / 电话。',
  },
  {
    no: '02',
    tone: 'green',
    scene: '多机竞赛台',
    device: '带通滤波器',
    guard: '互相压制',
    keys: ['多机竞赛台', '隔离', '互相压制'],
    text: '多机竞赛台用带通滤波器隔离，避免互相压制。',
  },
  {
    no: '03',
    tone: 'accent',
    scene: '中继台',
    device: '双工器',
    guard: '大功率 + 隔离度',
    keys: ['大功率', '收发隔离度'],
    text: '中继台双工器需承受大功率且收发隔离度足够。',
  },
  {
    no: '04',
    tone: 'gold',
    scene: '接收端',
    device: '陷波器',
    guard: '本地强广播干扰',
    keys: ['本地强广播干扰', '信噪比'],
    text: '接收端陷波器可压制本地强广播干扰，改善信噪比。',
  },
];

/* 4 / 6 覆盖由真实文本匹配得出：只数在四条要点里被点名的器件，不手写结论。 */
S9.FLT_COVERED = new Set(
  S9.FLT_TYPES
    .filter(t => S9.FLT_SELECT.some(s => s.text.includes(t.name)))
    .map(t => t.name),
);

/* core::related::RELATED['/filters'] 的三条目标（顺序即外壳展示顺序）。 */
S9.FLT_RELATED = [
  { name: '电子电路基础', route: '/electronics' },
  { name: '测量仪表', route: '/meters' },
  { name: '收发信机', route: '/transceiver' },
];

S9.FLT_COUNT = {
  types: S9.FLT_TYPES.length,
  tips: S9.FLT_SELECT.length,
  gates: S9.FLT_TYPES.filter(t => t.group === 'gate').length,
  special: S9.FLT_TYPES.filter(t => t.group === 'special').length,
  segments: S9.FLT_TYPES.length * 3 + S9.FLT_SELECT.length,
  unique: new Set([
    ...S9.FLT_TYPES.flatMap(t => [t.name, t.abbr, t.desc]),
    ...S9.FLT_SELECT.map(s => s.text),
  ]).size,
  chips: S9.FLT_TYPES.reduce((n, t) => n + t.chips.length, 0),
  covered: S9.FLT_COVERED.size,
  search: S9.FLT_TYPES.length + S9.FLT_SELECT.length,
  related: S9.FLT_RELATED.length,
  quiz: 3,
  shell: 3 + S9.FLT_RELATED.length,
};

/* ---------- 响应曲线：只画通与阻的相对位置 ----------
   六种曲线由原文描述决定形状：低通保低频、高通保高频、带通保中段、
   陷波在通带里挖一点、双工器分出发射 / 接收两段、晶体只留窄带。
   不标频率、带宽、衰减或元件值；色块只表示通带。 */
S9.fltCurve = (kind, opt = {}) => {
  const mini = !!opt.mini;
  const pass = {
    lpf: '<rect class="s9-flt-curve-pass" x="16" y="20" width="92" height="56"></rect>',
    hpf: '<rect class="s9-flt-curve-pass" x="116" y="20" width="88" height="56"></rect>',
    bpf: '<rect class="s9-flt-curve-pass" x="88" y="20" width="52" height="56"></rect>',
    notch: '<rect class="s9-flt-curve-pass" x="16" y="20" width="82" height="56"></rect>'
      + '<rect class="s9-flt-curve-pass" x="122" y="20" width="82" height="56"></rect>',
    duplex: '<rect class="s9-flt-curve-pass" x="16" y="20" width="68" height="56"></rect>'
      + '<rect class="s9-flt-curve-pass" x="140" y="20" width="64" height="56"></rect>',
    crystal: '<rect class="s9-flt-curve-pass" x="106" y="20" width="24" height="56"></rect>',
  }[kind] || '';
  const line = {
    lpf: 'M16 30H92C104 30 108 72 120 72H204',
    hpf: 'M16 72H100C112 72 116 30 128 30H204',
    bpf: 'M16 72H70C82 70 88 30 100 30H128C140 30 146 70 158 72H204',
    notch: 'M16 30H98L110 68L122 30H204',
    duplex: 'M16 44H84C94 44 98 72 108 72H116C126 72 130 44 140 44H204',
    crystal: 'M16 72H92C100 72 102 30 110 30H126C134 30 136 72 144 72H204',
  }[kind] || '';
  const mark = kind === 'notch'
    ? '<path class="s9-flt-curve-mark" d="M110 30V72"></path>'
    : kind === 'crystal'
      ? '<path class="s9-flt-curve-mark" d="M110 30V72M126 30V72"></path>'
      : '';
  const labels = mini
    ? ''
    : `<text class="s9-flt-curve-lab" x="10" y="16" text-anchor="end">|H|</text>
       <text class="s9-flt-curve-lab" x="204" y="91" text-anchor="end">f</text>
       ${kind === 'notch' ? '<text class="s9-flt-curve-lab" x="110" y="91" text-anchor="middle">f0</text>' : ''}
       ${kind === 'crystal' ? '<text class="s9-flt-curve-lab" x="118" y="91" text-anchor="middle">XTAL</text>' : ''}
       ${kind === 'duplex' ? '<text class="s9-flt-curve-lab" x="50" y="91" text-anchor="middle">TX</text><text class="s9-flt-curve-lab" x="172" y="91" text-anchor="middle">RX</text>' : ''}`;
  return `<svg class="s9-flt-curve${mini ? ' s9-flt-curve--mini' : ''}" viewBox="0 0 220 96" fill="none" aria-hidden="true" focusable="false">
    <g class="s9-flt-curve-grid">
      <path d="M16 20H204M16 48H204M16 76H204M16 20V76M63 20V76M110 20V76M157 20V76M204 20V76"></path>
    </g>
    ${pass}
    <path class="s9-flt-curve-axis" d="M16 12V76H204"></path>
    ${mark}
    <path class="s9-flt-curve-line" d="${line}"></path>
    ${labels}
  </svg>`;
};

/* ---------- 页头六格矩阵 ---------- */
S9.fltMatrixCell = (t) => `<div class="s9-flt-mx" data-tone="${t.tone}" role="listitem">
  <span class="s9-flt-mx-no s9-mono" aria-hidden="true">${t.no}</span>
  <div class="s9-flt-mx-fig">${S9.fltCurve(t.kind, { mini: true })}</div>
  <b>${escText(t.short)}</b>
  <span class="s9-flt-mx-en s9-mono">${escText(t.shortEn)}</span>
</div>`;

S9.fltMatrix = () => `<div class="s9-flt-matrix">
  <div class="s9-flt-matrix-head"><span>六种曲线 / SIX RESPONSES</span><span class="s9-mono">SCHEMATIC</span></div>
  <div class="s9-flt-matrix-grid" role="list" aria-label="六种滤波器响应示意">
    ${S9.FLT_TYPES.map(S9.fltMatrixCell).join('')}
  </div>
  <p class="s9-flt-matrix-note">曲线只画通与阻的相对位置；不标频率、带宽、衰减或元件值。</p>
</div>`;

/* ---------- 器件卡 ---------- */
S9.fltTypeCard = (t) => `<article class="s9-flt-type" data-tone="${t.tone}">
  <div class="s9-flt-type-top">
    <span class="s9-flt-type-no s9-mono" aria-hidden="true">${t.no}</span>
    <b class="s9-flt-type-name">${escText(t.name)}</b>
    <span class="s9-flt-type-abbr s9-mono">${escText(t.abbr)}</span>
  </div>
  <div class="s9-flt-type-fig">
    ${S9.fltCurve(t.kind)}
    <span class="s9-flt-type-key">${escText(t.key)}</span>
  </div>
  <p class="s9-flt-type-desc">${escText(t.desc)}</p>
  <div class="s9-flt-type-foot">
    <span class="s9-flt-type-foot-label">原文摘词</span>
    <div class="s9-flt-type-chips">${t.chips.map(c => `<span>${escText(c)}</span>`).join('')}</div>
  </div>
</article>`;

S9.fltGroup = (g) => {
  const items = S9.FLT_TYPES.filter(t => t.group === g.key);
  return `<div class="s9-flt-group" data-tone="${g.tone}">
    <div class="s9-flt-group-head">
      <span class="s9-flt-group-name">${escText(g.name)}</span>
      <span class="s9-flt-group-en s9-mono">${escText(g.en)}</span>
      <span class="s9-flt-group-count s9-mono">${escText(g.countLabel)}</span>
      <span class="s9-flt-group-hint">${escText(g.hint)}</span>
    </div>
    <div class="s9-flt-grid">${items.map(S9.fltTypeCard).join('')}</div>
  </div>`;
};

/* ---------- 选用卡与覆盖条 ---------- */
S9.fltSelectCard = (s) => `<article class="s9-flt-sel" data-tone="${s.tone}">
  <div class="s9-flt-sel-top">
    <span class="s9-flt-sel-no s9-mono" aria-hidden="true">${s.no}</span>
    <b class="s9-flt-sel-scene">${escText(s.scene)}</b>
    <span class="s9-flt-sel-device">${escText(s.device)}</span>
  </div>
  <div class="s9-flt-sel-guard">
    <span class="s9-flt-sel-guard-label s9-mono">GUARD</span>
    <b>${escText(s.guard)}</b>
  </div>
  <p class="s9-flt-sel-text">${escText(s.text)}</p>
  <div class="s9-flt-sel-keys">${s.keys.map(k => `<span>${escText(k)}</span>`).join('')}</div>
</article>`;

S9.fltCoverage = () => `<div class="s9-flt-cover">
  <div class="s9-flt-cover-head">
    <span class="s9-flt-cover-title">覆盖 / COVERAGE</span>
    <span class="s9-flt-cover-value"><b class="s9-mono">${S9.FLT_COUNT.covered}</b><i class="s9-mono">/ ${S9.FLT_COUNT.types}</i></span>
    <span class="s9-flt-cover-note">种器件在四条要点里出现</span>
  </div>
  <div class="s9-flt-cover-chips" role="list" aria-label="四条要点点名的器件">
    ${S9.FLT_TYPES.map(t => {
      const lit = S9.FLT_COVERED.has(t.name);
      return `<span role="listitem" data-tone="${t.tone}" data-lit="${lit ? '1' : '0'}" aria-label="${escText(t.name)}${lit ? '' : '（四条要点未点名）'}">
        <i aria-hidden="true"></i>${escText(t.name)}
      </span>`;
    }).join('')}
  </div>
  <p class="s9-flt-cover-foot">高通滤波器与晶体滤波器只在上方器件册出现，四条要点没有点名；这里保持未点亮，不补推荐。</p>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_filters = () => {
  const C = S9.FLT_COUNT;
  const contract = S9.routeDataContract('/filters', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-flt-head" ${S9.attrI(1)}>
    <div class="s9-flt-head-main">
      <span class="s9-flt-kicker s9-mono">EQUIPMENT / FILTERS &amp; DUPLEXERS</span>
      <div class="s9-flt-title-row">
        <h2 class="s9-h s9-flt-title">滤波器与双工器</h2>
        <span class="s9-flt-title-en s9-mono">FILTERS &amp; DUPLEXERS</span>
        <span class="s9-flt-count s9-mono">${C.types} 器件 · ${C.tips} 条选型 · ${C.segments} 段原文</span>
      </div>
      <p class="s9-flt-sub">低通 · 带通 · 陷波器 · 双工器</p>
      <p class="s9-flt-intro">只做静态速查：先认六条响应曲线（通什么、阻什么），再照原文读六种器件的用途，最后按发射、竞赛、中继与接收四个场景选型。页尾自测 3 题与相关主题 3 条由路由外壳追加；本页不接仪器、不算频率、不给元件参数。</p>
      <div class="s9-flt-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-flt-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>看曲线</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">B</b>对原文</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>按场景选</span>
      </div>
      <div class="s9-flt-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-flt-bound"><span class="s9-mono">SCOPE</span>本页只做选型速查；元件与电路分析属于 /electronics，仪器读数属于 /meters，整机指标属于 /transceiver。</p>
    </div>
    <div class="s9-flt-head-side">${S9.fltMatrix()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-flt-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-flt-readout-cell" data-tone="blue" role="listitem"><div class="s9-flt-readout-value"><b class="s9-mono">${C.types}</b><span class="s9-mono">种</span></div><span class="s9-flt-readout-label">器件类型</span><i>${C.gates} 频率门 · ${C.special} 专用</i></div>
    <div class="s9-flt-readout-cell" data-tone="green" role="listitem"><div class="s9-flt-readout-value"><b class="s9-mono">${C.tips}</b><span class="s9-mono">条</span></div><span class="s9-flt-readout-label">选用要点</span><i>发射 · 竞赛 · 中继 · 接收</i></div>
    <div class="s9-flt-readout-cell" data-tone="gold" role="listitem"><div class="s9-flt-readout-value"><b class="s9-mono">${C.segments}</b><span class="s9-mono">段</span></div><span class="s9-flt-readout-label">原文</span><i>${C.types} × 3 + ${C.tips}</i></div>
    <div class="s9-flt-readout-cell" data-tone="violet" role="listitem"><div class="s9-flt-readout-value"><b class="s9-mono">${C.shell}</b><span class="s9-mono">条</span></div><span class="s9-flt-readout-label">外壳条目</span><i>自测 3 · 相关 ${C.related}</i></div>
  </div>`;

  /* ---------- 01 器件类型 ---------- */
  const atlas = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="flt-atlas-h">器件类型：六种滤波器与双工器</h3>
    <p class="s9-flt-intro-p">先看曲线的「通 / 阻」：三条频率门只放行一段频率；陷波器在通带里挖掉一点；双工器把收发分成两段；晶体滤波器只留一条窄带。曲线只示意相对位置，不标频率、带宽与衰减量。</p>
    <div class="s9-flt-legend" role="list" aria-label="曲线图例">
      <span role="listitem" data-kind="pass"><i aria-hidden="true"></i>色块 = 通带</span>
      <span role="listitem" data-kind="line"><i aria-hidden="true"></i>曲线 = 原文描述的形状（示意）</span>
      <span role="listitem" data-kind="chip"><i aria-hidden="true"></i>摘词 = 原句里出现的用途词</span>
    </div>
    <div class="s9-flt-groups">${S9.FLT_GROUPS.map(S9.fltGroup).join('')}</div>
    <div class="s9-flt-foot">${F.note('6 种器件 × 3 字段逐字照录 ham_web_core::filters::FILTER_TYPES；A / B 两组按「频率门 / 专用器件」分组，组内顺序照 core。曲线按原文描述画通阻关系，不标频率、带宽、衰减或元件值；「原文摘词」只截取原句里出现的词，整句仍在上方。core 另有 FILTER_METRICS / FILTER_RESPONSES，产品页未渲染，本板不引入。')}</div>
  `, { className: 's9-flt-atlas', attrs: `aria-labelledby="flt-atlas-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 器件类型 / FILTER ATLAS', `${C.types} 种 · ${C.gates} 频率门 + ${C.special} 专用 · 原文照录`) })}`;

  /* ---------- 02 选用要点 ---------- */
  const selection = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="flt-select-h">选用要点：发射、竞赛、中继与接收四个场景</h3>
    <p class="s9-flt-intro-p">四条要点各落在一个场景：先看场景，再看它点名的器件，最后回到原文整句。器件 chip 只摘原文名词，不新增推荐，也不排优先级。</p>
    ${S9.fltCoverage()}
    <div class="s9-flt-select-grid">${S9.FLT_SELECT.map(S9.fltSelectCard).join('')}</div>
    <div class="s9-flt-foot">${F.note('4 条逐字照录 ham_web_core::filters::FILTER_TIPS；场景（发射 / 多机竞赛台 / 中继台 / 接收端）、器件与「要防」都从原句摘出，不补原文没有的推荐或顺序。4 / 6 覆盖读数按器件名在四条原句里是否出现计算，不手写结论。')}</div>
  `, { className: 's9-flt-select', attrs: `aria-labelledby="flt-select-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 选用要点 / SELECTION', `${C.tips} 条 · 场景 → 器件 → 防什么 · 原文照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="flt-after-h">页尾：自测三题与相关主题三条</h3>
    <div class="s9-flt-after-body">
      <div class="s9-flt-after-cell">
        <div class="s9-flt-after-head"><span class="s9-flt-after-no s9-mono">01</span><span class="s9-flt-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-flt-after-figure"><span class="s9-flt-after-num s9-mono">${C.quiz}</span><span class="s9-flt-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /filters → 基础 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-flt-after-cell">
        <div class="s9-flt-after-head"><span class="s9-flt-after-no s9-mono">02</span><span class="s9-flt-after-flag s9-mono">静态登记</span></div>
        <div class="s9-flt-after-figure"><span class="s9-flt-after-num s9-mono">${C.related}</span><span class="s9-flt-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-flt-after-topics">${S9.FLT_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-flt-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-flt-after', attrs: `aria-labelledby="flt-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 种器件', '6 张曲线卡全部上页；A 组 3 / B 组 3', '单测钉住'],
    ['4 条要点', '4 张场景卡全部上页', '单测钉住'],
    ['22 段原文', '6 × 3 + 4 全部上页', '原文照录'],
    ['6 张曲线', '只画通阻关系；每张卡片可见「示意」口径', '呈现派生'],
    ['3 + 3 分组', '频率门 / 专用器件；组内照 core 顺序', '呈现派生'],
    ['摘词与场景', '只截原句词；整句仍保留', '呈现派生'],
    ['4 / 6 覆盖', '按器件名在四条原句里匹配', '呈现派生'],
    ['页尾自测', '/filters → 基础，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['站内搜索', '10 条：6 器件 + 4 要点', '外壳能力'],
    ['译文缺失', 'en / es 缺译回退中文；LPF 等缩写按原文', '译文层'],
    ['窄屏', '单列重排，曲线随容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') ? '' : 'accent'),
  ]);
  const statePanel = F.panel(
    '状态与空态 / STATES',
    `${states.length} 条 · 静态页只有这些分支`,
    `${F.alert('本页没有加载 / 错误态：6 种器件与 4 条要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
     <div class="s9-flt-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
       ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
     </div>
     ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}`,
  );

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-flt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-flt-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-flt-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 360px 六格矩阵；读数 4 格；01 两组各 3 列曲线卡；02 覆盖条 + 2 × 2 场景卡；页尾两格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，矩阵整宽（≤ 460px）；读数仍 4 格（≤720 转 2×2）；01 单列横排卡（曲线左 220px + 文案右）；02 场景卡单列；页尾两格（≤900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 / 02 / 页尾全部单列；曲线整宽并按容器缩放，长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 22 段原文；矩阵、曲线卡与场景卡按容器缩放，页面无横向滚动。')}
    </div>
    <div class="s9-flt-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-flt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-flt-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名 tools', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('器件类型'), `${C.types} 种：名称 / 缩写 / 说明（逐字）`, 'ham_web_core::filters::FILTER_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('选用要点'), `${C.tips} 条：场景 / 器件 / 原句（逐字）`, 'ham_web_core::filters::FILTER_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '器件类型 / 选用要点', 'tools.component-type · tools.selection-notes', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.types} 器件 · ${C.tips} 条选型 · ${C.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('器件分组'), `${C.gates} 频率门 + ${C.special} 专用`, '设计板派生 · 只按原文用途归组', F.badge('派生')],
          [F.mono('响应曲线'), '6 张示意：低通 / 高通 / 带通 / 陷波 / 双工 / 晶体', '本页按原文描述画通阻关系', F.badge('示意样本')],
          [F.mono('原文摘词'), `${C.chips} 枚：传输位置 / 抑制对象 / 使用场合`, 'FILTER_TYPES 原文截词', F.badge('原文摘录')],
          [F.mono('场景映射'), `${C.tips} 条：发射 / 多机竞赛台 / 中继台 / 接收端`, 'FILTER_TIPS 原文截词 + 器件名', F.badge('呈现派生')],
          [F.mono('覆盖读数'), `${C.covered} / ${C.types} 种器件在要点中出现`, '设计板派生 · 名称子串匹配', F.badge('派生')],
          [F.mono('页尾自测'), '/filters → 基础，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：电子电路基础 · 测量仪表 · 收发信机`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：6 条器件（名称 + 缩写 · 说明）+ 4 条要点`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.segments} 段正文经 kt_tracked 挂知识库词典（en / es）；标题 / 副标题与两段区块标题走 t()`, 'data/knowledge-i18n/{en,es}/filters.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（filters_data_populated 断言：≥5 种 / 要点非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '元件值 / 电路分析 / 仪器读数 / 整机指标属于 /electronics /meters /transceiver', '本页不引用工具数据', F.badge('边界')],
          [F.mono('未渲染常量'), 'FILTER_METRICS（4 条指标）/ FILTER_RESPONSES（4 类响应）不在产品页', '本板不引入', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.types} × 3 + ${C.tips}；${C.unique} 个唯一字符串。六格矩阵、响应曲线、3 + 3 分组、场景映射与覆盖读数都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（FILTER ATLAS / SELECTION）是设计标注，不是产品译文。')}
  `, { className: 's9-flt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题，直接进两张卡', '页头身份 + **六格曲线矩阵** + 4 项读数 + 读法'],
    ['结构', '器件类型表 → 选用要点清单', '**01 器件类型**（A 频率门 / B 专用）→ **02 选用要点**（4 场景 + 覆盖条）'],
    ['器件', '6 行三列表格，缩写与说明埋在行里', '**6 张曲线卡**：序号 / 名称 / 缩写 / 通阻曲线 / 原句 / 摘词'],
    ['分组', '无分组，6 行同权', '**3 频率门 + 3 专用器件**，两段组头'],
    ['选型', '4 条 bullet 同权重', '**4 张场景卡**：场景 / 器件 / 要防 / 原句 / 摘词 + 4 / 6 覆盖条'],
    ['页尾', '自测 + 相关主题', '位置与行为不变，只标三题与三条'],
    ['手机', '表 min-w 560px，390 下横向滚', '单列卡片；曲线按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页卡片流', '仪器曲线语言：色块通带 / 曲线形状 / 原文摘词'],
    ['能力', '6 × 3 + 4 = 22 段', '**一条不多**：无搜索 / 筛选 / 详情 / 收藏 / 计算 / 存储'],
    ['边界', '未渲染 FILTER_METRICS / FILTER_RESPONSES', '仍不引入；只重排产品页现有 22 段'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-flt-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-filters-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-flt-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-flt-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 六格矩阵 + 读法）→ 4 项读数 → 01 器件类型 → 02 选用要点 → 页尾位置 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.types} 种器件 × 3 字段 + ${C.tips} 条要点 + 6 张响应曲线 + 4 张场景卡；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/electronics 电子电路基础；/meters 测量仪表；/transceiver 收发信机；/feedline 天线匹配与馈线；/rfi 射频干扰排查。'],
          ['覆盖路由', '/filters · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-flt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · FILTER BENCH', 'tools 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-flt-page">
    ${head}
    ${readout}
    ${atlas}
    ${selection}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
