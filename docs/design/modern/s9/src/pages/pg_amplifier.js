/* S9 CONSOLE · s9/src/pages/pg_amplifier.js · 功率放大器（/amplifier）页面级板
   功能基线：crates/app/src/pages/amplifier.rs
   + crates/core/src/amplifier.rs::{PA_CONCEPTS（5 条 × 2 字段）, PA_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/amplifier → 设备，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 末级功放台 + 读法）→ 4 项读数
        → 01 核心概念（A 放大链 2 + B 线性度与类别 3）
        → 02 使用要点（4 张边界卡）→ 03 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   14 段原文（5 × 2 + 4）都是 core 的逐字快照；末级功放台、5 张概念图、
   2 + 3 分组、四道边界与摘词只服务扫读。core 另有 PA_CLASSES（5 类 × 3 字段），
   产品页没有渲染，本板也不引入——类别尺只复述 C5 原句里的 A / AB / C 取舍。
   真实口径与差异见 docs/design/modern/s9-amplifier-page-redesign.md。 */

/* PA_CONCEPTS：术语 / 说明逐字照录；en、tone、key、fig 是版式层。 */
S9.AMP_CONCEPTS = [
  {
    id: 'pa',
    no: 'C1',
    group: 'chain',
    term: '功率放大器',
    en: 'POWER AMPLIFIER',
    tone: 'accent',
    key: '末级 · 发射功率',
    fig: 'chain',
    desc: 'PA，把低功率射频信号放大到发射所需功率的末级放大器。',
  },
  {
    id: 'gain',
    no: 'C2',
    group: 'chain',
    term: '增益 Gain',
    en: 'GAIN',
    tone: 'blue',
    key: '输出 ÷ 输入 · dB',
    fig: 'gain',
    desc: '输出与输入功率之比（dB），表示放大能力。',
  },
  {
    id: 'p1db',
    no: 'C3',
    group: 'linear',
    term: '1dB 压缩点',
    en: '1 dB COMPRESSION',
    tone: 'gold',
    key: '线性工作的上限',
    fig: 'comp',
    desc: '增益比线性值下降 1dB 时的输出功率，标志线性工作上限。',
  },
  {
    id: 'imd',
    no: 'C4',
    group: 'linear',
    term: '互调失真 IMD',
    en: 'INTERMODULATION',
    tone: 'violet',
    key: 'IMD3 越小越好',
    fig: 'imd',
    desc: '多信号输入产生的交调产物，衡量线性度，IMD3 越小越好。',
  },
  {
    id: 'class',
    no: 'C5',
    group: 'linear',
    term: '工作类别',
    en: 'OPERATING CLASS',
    tone: 'green',
    key: '线性 ↔ 效率 的取舍',
    fig: 'class',
    wide: true,
    desc: 'A 类线性最好效率最低，AB 类折中，C 类高效但仅限 FM / CW。',
  },
];

/* 两组顺序 = 放大链 → 线性度与类别；组内顺序照 core。 */
S9.AMP_GROUPS = [
  {
    key: 'chain',
    name: 'A · 放大链',
    en: 'AMPLIFY',
    countLabel: '2 条',
    hint: '末级 · 增益',
    tone: 'accent',
  },
  {
    key: 'linear',
    name: 'B · 线性度与类别',
    en: 'LINEARITY &amp; CLASS',
    countLabel: '3 条',
    hint: '压缩 · 交调 · 类别',
    tone: 'gold',
  },
];

/* PA_TIPS：4 条逐字照录；short / key / chips / guard 只从原句截词。 */
S9.AMP_TIPS = [
  {
    no: '01',
    tone: 'blue',
    guard: '信号边界',
    short: '模式',
    key: '线性不好 → 邻道干扰',
    chips: ['SSB / 数字模式', '频谱扩展', '邻道'],
    text: 'SSB / 数字模式要求功放线性好，避免频谱扩展干扰邻道。',
  },
  {
    no: '02',
    tone: 'green',
    guard: '天线边界',
    short: '驻波',
    key: '先调天线，再上功率',
    chips: ['驻波', '驻波保护', '天线'],
    text: '驻波过高会损坏功放，须配驻波保护或先调好天线。',
  },
  {
    no: '03',
    tone: 'gold',
    guard: '驱动边界',
    short: '推动',
    key: '推动过大 → 失真与烧毁',
    chips: ['推动功率', '过驱动', '失真', '烧毁'],
    text: '推动功率不可过大，防止过驱动导致失真与烧毁。',
  },
  {
    no: '04',
    tone: 'accent',
    guard: '热与电边界',
    short: '散热',
    key: '散热与电源都要留余量',
    chips: ['散热', '电源', '长时间', '余量'],
    text: '功放散热与电源供电要充足，长时间大功率工作需留余量。',
  },
];

/* core::related::RELATED['/amplifier'] 的三条目标（顺序即外壳展示顺序）。 */
S9.AMP_RELATED = [
  { name: '收发信机', route: '/transceiver' },
  { name: '电源供应', route: '/power-supply' },
  { name: '射频安全', route: '/safety' },
];

S9.AMP_COUNT = {
  concepts: S9.AMP_CONCEPTS.length,
  tips: S9.AMP_TIPS.length,
  chain: S9.AMP_CONCEPTS.filter(c => c.group === 'chain').length,
  linear: S9.AMP_CONCEPTS.filter(c => c.group === 'linear').length,
  strings: S9.AMP_CONCEPTS.length * 2 + S9.AMP_TIPS.length,
  unique: new Set([
    ...S9.AMP_CONCEPTS.flatMap(c => [c.term, c.desc]),
    ...S9.AMP_TIPS.map(t => t.text),
  ]).size,
  search: S9.AMP_CONCEPTS.length + S9.AMP_TIPS.length,
  quiz: 3,
  related: S9.AMP_RELATED.length,
  shell: 3 + S9.AMP_RELATED.length,
};

S9.AMP_TEXT = {
  kicker: 'EQUIPMENT / POWER AMPLIFIER',
  title: '功率放大器',
  en: 'POWER AMPLIFIER',
  sub: '功率放大 · 线性度 · IMD',
  concepts: '01 核心概念 / CONCEPTS',
  tips: '02 使用要点 / OPERATING LIMITS',
  after: '03 页尾 / AFTER',
};

/* ---------- 字形：只画器件位置与方向，不标增益、瓦数或频率 ---------- */
S9.ampGlyph = (kind) => {
  const open = '<svg class="s9-amp-glyph" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    input: '<path d="M2 10c2.5-5 5-5 7.5 0s5 5 7.5 0 4-5 5 0"/>',
    gain: '<path d="M4 4l13 6-13 6z"/><path d="M20 6v8"/>',
    pa: '<path d="M3 4l13 6-13 6z"/><path d="M18 5v10"/><path d="M18 10h4"/>',
    antenna: '<path d="M12 3v14"/><path d="M6 8l6-5 6 5"/><path d="M8 19h8"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 功放链路：低功率 RF → 末级 PA → 天线 ----------
   增益是末级的属性（C2），不画成独立增益级：原文只定义一个末级放大器。 */
S9.ampChain = (mini = false) => {
  const nodes = [
    { kind: 'input', label: '低功率', sub: 'RF 输入' },
    { kind: 'pa', label: '末级 PA', sub: 'C1', concept: 'C1', tone: 'accent' },
    { kind: 'antenna', label: '天线', sub: '负载', tone: 'green' },
  ];
  return `<div class="s9-amp-chain${mini ? ' s9-amp-chain--mini' : ''}" role="list" aria-label="功放链路：低功率射频输入、末级功放、天线">
    ${nodes.map((n, i) => `${i ? '<span class="s9-amp-chain-arrow" aria-hidden="true"></span>' : ''}<span class="s9-amp-chain-node" data-tone="${n.tone || ''}" role="listitem">
      ${S9.ampGlyph(n.kind)}
      <em>${escText(n.label)}</em>
      <i class="s9-mono">${n.concept ? `<b aria-hidden="true">${n.concept}</b>` : escText(n.sub)}</i>
    </span>`).join('')}
  </div>`;
};

/* ---------- 放大多少：输入 / 输出两条比例条 ---------- */
S9.ampGainFig = () => `<div class="s9-amp-gain" aria-hidden="true">
  <div class="s9-amp-gain-row"><span>输入</span><i data-level="in"><b></b></i></div>
  <div class="s9-amp-gain-row"><span>输出</span><i data-level="out"><b></b></i></div>
</div>`;

/* ---------- 线性到哪：1dB 压缩曲线（只画方向） ---------- */
S9.ampCompFig = () => `<div class="s9-amp-comp" aria-hidden="true">
  <svg viewBox="0 0 200 92" fill="none" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">
    <path class="s9-amp-comp-axis" d="M12 82H190M12 10V82"/>
    <path class="s9-amp-comp-ideal" d="M12 74L190 22" stroke-dasharray="4 4"/>
    <path class="s9-amp-comp-actual" d="M12 74L110 45C140 38 165 35 190 38"/>
    <circle class="s9-amp-comp-dot" cx="190" cy="38" r="2.8"/>
    <path class="s9-amp-comp-gap" d="M186 24V37"/>
  </svg>
</div>`;

/* ---------- 交调：多信号 → 交调产物（只画相对高度） ---------- */
S9.ampImdFig = () => `<div class="s9-amp-imd" aria-hidden="true">
  <svg viewBox="0 0 200 92" fill="none" focusable="false" aria-hidden="true">
    <path class="s9-amp-imd-axis" d="M12 78H190"/>
    <g class="s9-amp-imd-in">
      <rect x="22" y="38" width="6" height="40" rx="1"></rect>
      <rect x="36" y="46" width="6" height="32" rx="1"></rect>
    </g>
    <path class="s9-amp-imd-arrow" d="M52 58h22" stroke-linecap="round"></path>
    <path class="s9-amp-imd-arrowhead" d="M72 54l6 4-6 4" stroke-linecap="round" stroke-linejoin="round"></path>
    <g class="s9-amp-imd-out">
      <rect x="104" y="30" width="6" height="48" rx="1"></rect>
      <rect x="132" y="36" width="6" height="42" rx="1"></rect>
    </g>
    <g class="s9-amp-imd-products">
      <rect x="90" y="64" width="5" height="14" rx="1"></rect>
      <rect x="118" y="60" width="5" height="18" rx="1"></rect>
      <rect x="152" y="68" width="5" height="10" rx="1"></rect>
    </g>
  </svg>
</div>`;

/* ---------- 效率多高：A / AB / C 的线性 ↔ 效率取舍 ---------- */
S9.AMP_CLASSES = [
  { name: 'A', lin: 100, eff: 30, tag: '线性最好' },
  { name: 'AB', lin: 68, eff: 56, tag: '折中' },
  { name: 'C', lin: 34, eff: 92, tag: '仅限 FM / CW' },
];

S9.ampClassLadder = (compact = false) => `<div class="s9-amp-class${compact ? ' s9-amp-class--compact' : ''}" role="list" aria-label="工作类别取舍：A 类线性最好效率最低，AB 类折中，C 类效率最高但仅限 FM / CW">
  ${S9.AMP_CLASSES.map(c => `<div class="s9-amp-class-stop" role="listitem">
    <b class="s9-amp-class-name s9-mono">${c.name}</b>
    <div class="s9-amp-class-bars" aria-hidden="true">
      <span class="s9-amp-class-bar" data-kind="lin"><i style="width:${c.lin}%"></i></span>
      <span class="s9-amp-class-bar" data-kind="eff"><i style="width:${c.eff}%"></i></span>
    </div>
    <span class="s9-amp-class-tag">${escText(c.tag)}</span>
  </div>`).join('')}
</div>
<div class="s9-amp-class-legend"><span data-kind="lin">线性</span><span data-kind="eff">效率</span><span class="s9-amp-class-direction s9-mono">线性 ↓ · 效率 ↑</span></div>`;

/* ---------- 末级功放台：链路 + 三问 ---------- */
S9.ampBench = () => `<div class="s9-amp-bench" role="group" aria-label="末级功放台示意：低功率信号经末级功放送到天线；三问分别是放大多少、线性到哪、效率多高">
  <div class="s9-amp-bench-head"><span>末级功放台 / FINAL STAGE</span><span class="s9-mono">SCHEMATIC</span></div>
  <div class="s9-amp-bench-body">
    ${S9.ampChain()}
    <div class="s9-amp-bench-q" data-tone="blue">
      <div class="s9-amp-bench-q-head"><span class="s9-amp-bench-q-no s9-mono">Q1</span><b>放大多少</b><span class="s9-amp-bench-q-en s9-mono">GAIN</span></div>
      ${S9.ampGainFig()}
      <p class="s9-amp-bench-q-note">输出 ÷ 输入功率，用 dB 表示；只画比例，不标增益值。</p>
    </div>
    <div class="s9-amp-bench-q" data-tone="gold">
      <div class="s9-amp-bench-q-head"><span class="s9-amp-bench-q-no s9-mono">Q2</span><b>线性到哪</b><span class="s9-amp-bench-q-en s9-mono">COMP / IMD</span></div>
      <div class="s9-amp-bench-pair">
        <div class="s9-amp-probe"><span class="s9-amp-probe-label">压缩点</span>${S9.ampCompFig()}</div>
        <div class="s9-amp-probe"><span class="s9-amp-probe-label">IMD</span>${S9.ampImdFig()}</div>
      </div>
      <p class="s9-amp-bench-q-note">压缩点看线性上限，IMD 看交调产物；只画方向，不标 dB 值。</p>
    </div>
    <div class="s9-amp-bench-q" data-tone="green">
      <div class="s9-amp-bench-q-head"><span class="s9-amp-bench-q-no s9-mono">Q3</span><b>效率多高</b><span class="s9-amp-bench-q-en s9-mono">CLASS</span></div>
      ${S9.ampClassLadder(true)}
      <p class="s9-amp-bench-q-note">线性 ↓、效率 ↑；C 类仅限 FM / CW。不标效率百分比。</p>
    </div>
  </div>
  <p class="s9-amp-bench-note">只画链路位置与相对关系；不标增益、瓦数、频率、效率百分比或测试条件。</p>
</div>`;

/* ---------- 5 张概念图 ---------- */
S9.ampConceptFig = (c) => {
  const inner = c.fig === 'chain'
    ? S9.ampChain(true)
    : c.fig === 'gain' ? S9.ampGainFig()
      : c.fig === 'comp' ? S9.ampCompFig()
        : c.fig === 'imd' ? S9.ampImdFig()
          : c.fig === 'class' ? S9.ampClassLadder(true)
            : '';
  const note = {
    chain: '低功率 RF → 末级 PA → 天线；只画位置，增益见 C2。',
    gain: '输出与输入的比例；只画相对长度。',
    comp: '虚线为线性延长，实线为实际增益；末端差 1 dB 即压缩点。',
    imd: '灰柱 = 多信号；紫柱 = 输出；金柱 = 交调产物；只画相对高度。',
    class: 'A / AB / C 三档；只画线性与效率的方向。',
  }[c.fig] || '';
  return `<div class="s9-amp-concept-fig">${inner}<p class="s9-amp-fig-note">${escText(note)}</p></div>`;
};

/* ---------- 01 概念卡 ---------- */
S9.ampConceptCard = (c) => {
  const side = `<p class="s9-amp-concept-desc">${escText(c.desc)}</p>
  <div class="s9-amp-concept-foot">
    <span class="s9-amp-label">原文摘词</span>
    <span class="s9-amp-concept-key">${escText(c.key)}</span>
  </div>`;
  return `<article class="s9-amp-concept" data-tone="${c.tone}" id="amp-concept-${c.id}"${c.wide ? ' data-wide="1"' : ''}>
  <div class="s9-amp-concept-head">
    <span class="s9-amp-concept-no s9-mono" aria-hidden="true">${c.no}</span>
    <h4>${escText(c.term)}</h4>
    <span class="s9-amp-concept-en s9-mono">${escText(c.en)}</span>
  </div>
  ${S9.ampConceptFig(c)}
  ${c.wide ? `<div class="s9-amp-concept-side">${side}</div>` : side}
</article>`;
};

S9.ampGroup = (g) => {
  const items = S9.AMP_CONCEPTS.filter(c => c.group === g.key);
  return `<div class="s9-amp-group" data-tone="${g.tone}">
    <div class="s9-amp-group-head">
      <span class="s9-amp-group-name">${escText(g.name)}</span>
      <span class="s9-amp-group-en s9-mono">${g.en}</span>
      <span class="s9-amp-group-count s9-mono">${g.countLabel}</span>
      <span class="s9-amp-group-hint">${escText(g.hint)}</span>
    </div>
    <div class="s9-amp-grid">${items.map(S9.ampConceptCard).join('')}</div>
  </div>`;
};

/* ---------- 02 边界卡 ---------- */
S9.ampTipCard = (t) => `<article class="s9-amp-tip" data-tone="${t.tone}" id="amp-tip-${t.no}">
  <div class="s9-amp-tip-head">
    <span class="s9-amp-tip-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-amp-tip-short">${escText(t.short)}</span>
    <span class="s9-amp-tip-guard s9-mono">${escText(t.guard)}</span>
  </div>
  <p class="s9-amp-tip-key">${escText(t.key)}</p>
  <div class="s9-amp-tip-chips">${t.chips.map(c => `<span>${escText(c)}</span>`).join('')}</div>
  <p class="s9-amp-tip-text">${escText(t.text)}</p>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_amplifier = () => {
  const C = S9.AMP_COUNT;
  const contract = S9.routeDataContract('/amplifier', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-amp-head" ${S9.attrI(1)}>
    <div class="s9-amp-head-main">
      <span class="s9-amp-kicker s9-mono">${S9.AMP_TEXT.kicker}</span>
      <div class="s9-amp-title-row">
        <h2 class="s9-h s9-amp-title">${S9.AMP_TEXT.title}</h2>
        <span class="s9-amp-title-en s9-mono">${S9.AMP_TEXT.en}</span>
        <span class="s9-amp-count s9-mono">${C.concepts} 个核心概念 · ${C.tips} 条使用要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-amp-sub">${escText(S9.AMP_TEXT.sub)}</p>
      <p class="s9-amp-intro">只做末级速查：先认功放与增益（C1–C2），再用 1dB 压缩点与 IMD 两把尺读线性度（C3–C4），最后看 A / AB / C 的取舍（C5），并用四条要点守住模式、驻波、推动与散热。本页不接电台、不测功率、不选型号；整机指标属于 /transceiver，电源与供电属于 /power-supply，射频安全属于 /safety。</p>
      <div class="s9-amp-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-amp-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">A</b>认末级与增益</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">B</b>读线性度</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>选类别 · 守边界</span>
      </div>
      <div class="s9-amp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-amp-bound"><span class="s9-mono">SCOPE</span>本页只做末级速查；整机指标属于 /transceiver，电源与供电属于 /power-supply，射频安全属于 /safety。</p>
    </div>
    <div class="s9-amp-head-side">${S9.ampBench()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-amp-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-amp-readout-cell" data-tone="accent" role="listitem"><div class="s9-amp-readout-value"><b class="s9-mono">${C.concepts}</b><span class="s9-mono">个</span></div><span class="s9-amp-readout-label">核心概念</span><i>末级 · 增益 · 压缩 · IMD · 类别</i></div>
    <div class="s9-amp-readout-cell" data-tone="green" role="listitem"><div class="s9-amp-readout-value"><b class="s9-mono">${C.tips}</b><span class="s9-mono">条</span></div><span class="s9-amp-readout-label">使用要点</span><i>模式 → 驻波 → 推动 → 散热</i></div>
    <div class="s9-amp-readout-cell" data-tone="gold" role="listitem"><div class="s9-amp-readout-value"><b class="s9-mono">${C.strings}</b><span class="s9-mono">段</span></div><span class="s9-amp-readout-label">原文</span><i>${C.concepts} × 2 + ${C.tips}</i></div>
    <div class="s9-amp-readout-cell" data-tone="violet" role="listitem"><div class="s9-amp-readout-value"><b class="s9-mono">${C.shell}</b><span class="s9-mono">条</span></div><span class="s9-amp-readout-label">外壳条目</span><i>自测 3 · 相关 ${C.related}</i></div>
  </div>`;

  /* ---------- 01 核心概念 ---------- */
  const concepts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="amp-concepts-h">核心概念：功率放大器、增益、1dB 压缩点、互调失真与工作类别</h3>
    <p class="s9-amp-intro-p">五个概念按「放大链 → 线性度」两段读：01–02 是末级与增益（放大什么、放大多少），03–05 是 1dB 压缩点、IMD 与工作类别（线性到哪、效率多高）。每张卡只保留一条原文整句与一句摘词；图只画关系，不标读数。</p>
    <div class="s9-amp-groups">${S9.AMP_GROUPS.map(S9.ampGroup).join('')}</div>
    <div class="s9-amp-foot">${F.note('5 条术语与说明逐字照录 ham_web_core::amplifier::PA_CONCEPTS；A / B 两组按「放大链 / 线性度与类别」分组，组内顺序照 core。末级功放台、5 张概念图、2 + 3 分组与摘词是呈现派生，原文整句仍在各条里。core 另有 PA_CLASSES（5 类 × 3 字段），产品页未渲染，本板不引入，也不标效率百分比。')}</div>
  `, { className: 's9-amp-concepts-panel', attrs: `aria-labelledby="amp-concepts-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AMP_TEXT.concepts, `${C.concepts} 条 · ${C.chain} + ${C.linear} 分组 · 原文照录`) })}`;

  /* ---------- 02 使用要点 ---------- */
  const guardrail = `<div class="s9-amp-guardrail" role="list" aria-label="四条使用要点的边界顺序">
    <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>信号 · 线性</span>
    <span role="listitem" data-tone="green"><b class="s9-mono">02</b>天线 · 匹配</span>
    <span role="listitem" data-tone="gold"><b class="s9-mono">03</b>驱动 · 不过量</span>
    <span role="listitem" data-tone="accent"><b class="s9-mono">04</b>热与电 · 余量</span>
  </div>`;

  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="amp-tips-h">使用要点：模式、驻波、推动与散热四道边界</h3>
    <p class="s9-amp-intro-p">四条要点是四道边界：信号侧先保线性，天线侧先保匹配，驱动不过量，热与电留余量。卡片只摘关键词，整句保留在卡底；不补型号、功率档、散热器尺寸或购买建议。</p>
    ${guardrail}
    <div class="s9-amp-tips">${S9.AMP_TIPS.map(S9.ampTipCard).join('')}</div>
    <div class="s9-amp-foot">${F.note('4 条逐字照录 ham_web_core::amplifier::PA_TIPS；短名（模式 / 驻波 / 推动 / 散热）、边界标签与 chips 都从原句截词，不改写原句。本页不列具体机型、功率、价格或散热方案。')}</div>
  `, { className: 's9-amp-tips-panel', attrs: `aria-labelledby="amp-tips-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AMP_TEXT.tips, `${C.tips} 条 · 模式 → 驻波 → 推动 → 散热 · 原文照录`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="amp-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-amp-after-body">
      <div class="s9-amp-after-cell">
        <div class="s9-amp-after-head"><span class="s9-amp-after-no s9-mono">01</span><span class="s9-amp-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-amp-after-figure"><span class="s9-amp-after-num s9-mono">${C.quiz}</span><span class="s9-amp-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /amplifier → 设备 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-amp-after-cell">
        <div class="s9-amp-after-head"><span class="s9-amp-after-no s9-mono">02</span><span class="s9-amp-after-flag s9-mono">静态登记</span></div>
        <div class="s9-amp-after-figure"><span class="s9-amp-after-num s9-mono">${C.related}</span><span class="s9-amp-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-amp-after-topics">${S9.AMP_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-amp-after-cell">
        <div class="s9-amp-after-head"><span class="s9-amp-after-no s9-mono">03</span><span class="s9-amp-after-flag s9-mono">未挂载</span></div>
        <div class="s9-amp-after-figure"><span class="s9-amp-after-num s9-mono">—</span><span class="s9-amp-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">AmplifierPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-amp-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-amp-after', attrs: `aria-labelledby="amp-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AMP_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['5 个概念', '5 张概念卡全部上页；A 组 2 / B 组 3', '单测钉住'],
    ['4 条要点', '4 张边界卡全部上页', '单测钉住'],
    ['14 段原文', '5 × 2 + 4 全部上页', '原文照录'],
    ['2 + 3 分组', '放大链 / 线性度与类别；组内照 core 顺序', '呈现派生'],
    ['末级功放台', '链路 3 站 + 三问；只画关系', '示意样本'],
    ['5 张概念图', '链位 / 增益比例 / 压缩曲线 / 交调产物 / 类别尺', '呈现派生'],
    ['类别尺', 'A / AB / C；仅限 FM / CW；不标效率百分比', '呈现派生'],
    ['页尾自测', '/amplifier → 设备，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'AmplifierPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '9 条：5 概念 + 4 条要点', '外壳能力'],
    ['译文缺失', '14 段均有 en / es；术语与缩写按原文', '译文层'],
    ['窄屏', '单列重排，图随容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：5 个概念与 4 条要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-amp-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-amp-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-amp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-amp-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-amp-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 末级台；4 项读数一行；01 A 组两列、B 组两列 + 类别宽卡；02 边界条 + 2 × 2 边界卡；03 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，末级台整宽且 ≤ 460px；4 项读数一行；01 两列；02 2 × 2（≤ 720 单列）；03 三格（≤ 900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 / 02 / 03 全部单列；图整宽并按容器缩放，长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 14 段原文；末级台、压缩 / IMD 图与类别尺按容器缩放，页面无横向滚动。')}
    </div>
    <div class="s9-amp-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-amp-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-amp-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /amplifier · 标题 功率放大器 · 副标题 功率放大 · 线性度 · IMD · 图标 flame · 签名 tools', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::amplifier::PA_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('使用要点'), `${C.tips} 条（逐字）`, 'ham_web_core::amplifier::PA_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '核心概念 → radio.key-concepts-heading；使用要点 → radio.usage-notes；标题 → shell.amplifiers；副标题 → knowledge.power-amplification-linearity-imd', 'data/i18n/{zh,en,es}/{radio,shell,knowledge}.json · t() 反查中文原文', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.concepts} 个 · ${C.tips} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('概念分组'), `${C.chain} 条放大链 + ${C.linear} 条线性度与类别`, '设计板派生 · 只按原文语义归组', F.badge('派生')],
          [F.mono('末级功放台'), `链路 3 站 + 三问（放大多少 / 线性到哪 / 效率多高）`, '按 5 条概念原文画链路与关系；站名是设计标注', F.badge('示意样本')],
          [F.mono('5 张概念图'), '链位 / 增益比例 / 压缩曲线 / 交调产物 / A·AB·C 类别尺', '呈现派生 · 不新增器件、读数或测试条件', F.badge('呈现派生')],
          [F.mono('类别尺'), 'A 线性最好 / AB 折中 / C 高效且仅限 FM / CW', '只复述 C5 原句；不引用 PA_CLASSES 的效率数值', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/amplifier → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：收发信机 · 电源供应 · 射频安全`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：5 条概念 + 4 条要点`, 'core::search::pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.strings} 段正文经 kt_tracked 挂知识库词典（en / es）；标题 / 副标题与两段区块标题走 t()`, 'data/knowledge-i18n/{en,es}/amplifier.json（25 键，14 段在用）', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（amplifier_data_populated 断言：概念 ≥ 4 / 要点非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('未渲染常量'), 'PA_CLASSES（5 类 × 3 字段：类别 / 典型效率 / 说明）在产品页未渲染；本板不引入，也不标效率百分比', 'crates/core/src/amplifier.rs · knowledge_consistency.rs', F.badge('边界')],
          [F.mono('工具边界'), '整机指标 / 电源与供电 / 射频安全属于 /transceiver /power-supply /safety', '本页不引用这些页面的读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.concepts} × 2 + ${C.tips} = ${C.strings}；${C.unique} 个唯一字符串。末级功放台、5 张概念图、2 + 3 分组、四道边界与摘词都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（CONCEPTS / OPERATING LIMITS）是设计标注，不是产品译文。')}
  `, { className: 's9-amp-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题，直接进两张卡', '页头身份 + **末级功放台**（链路 + 三问）+ 4 项读数 + 三步读法'],
    ['结构', '核心概念 / 使用要点两张平铺卡', '**01 概念 → 02 使用要点 → 03 页尾**'],
    ['概念', '两列定义列表，5 条同权', '**5 张概念卡**：A 放大链 2 + B 线性度与类别 3；C5 宽卡'],
    ['线性度', '只有文字定义', '**压缩曲线 + 交调产物**两张关系图；只画方向'],
    ['类别', '一句「A / AB / C」', '**A·AB·C 类别尺**：线性与效率反向条；仅限 FM / CW'],
    ['要点', '4 条 bullet 同权重', '**4 张边界卡**：信号 / 天线 / 驱动 / 热·电 + 摘词'],
    ['页尾', '自测 + 相关主题', '位置与行为不变，收进「03 页尾」并补「溯源未挂载」'],
    ['手机', '定义网格与 bullet 直接堆叠', '单列卡片；图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页卡片流', '末级功放台语言：链路、压缩曲线、交调柱、类别尺；全部带「示意」口径'],
    ['能力', '14 段原文', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
    ['边界', 'core 另有 PA_CLASSES', '仍不渲染；页头指向 /transceiver /power-supply /safety'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-amp-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-amplifier-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-amp-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-amp-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 末级台 + 读法）→ 4 项读数 → 01 核心概念 → 02 使用要点 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条 × 2 字段 + ${C.tips} 条要点 + 末级台 + 5 张概念图；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/transceiver 收发信机；/power-supply 电源供应；/safety 射频安全；/electronics 电子电路基础；/filters 滤波器与双工器。'],
          ['覆盖路由', '/amplifier · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-amp-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · FINAL STAGE', 'equipment 族 · 静态速查 + 关系图') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-amp-page">
    ${head}
    ${readout}
    ${concepts}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
