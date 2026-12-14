/* S9 CONSOLE · s9/src/pages/pg_modulation.js · 调制理论（/modulation）页面级板
   功能基线：crates/app/src/pages/modulation_theory.rs
   + crates/core/src/modulation_theory.rs::{MOD_CONCEPTS, MOD_SCHEMES, MOD_BANDWIDTH,
     FM_EFFECTS, DEMOD_METHODS, MOD_TIPS}
   + 路由外壳追加的「自测 3 题」（/modulation → 调制）与「相关主题」。
   版面：页头（载波监看 A / f / φ）→ 调制链（6 概念）→ 调制方式（4 条，按改变参数分 3 组）
        → 带宽与频谱（4 条公式 + 频谱示意）→ FM 四效应（2×2）→ 检波（4 条）
        → 要点（4 条）→ 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   6 条概念、4 条方式、4 条带宽、4 条 FM 效应、4 条检波与 4 条要点都是 crates/core 的逐字快照。
   参数分组、调制链角色、波形 / 频谱示意与标签只是呈现派生：原文整句仍在各卡与各行里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-modulation-theory-page-redesign.md。 */

/* crates/core/src/modulation_theory.rs::MOD_CONCEPTS（6 条，字段逐字照录）。 */
S9.MDT_CONCEPTS = [
  ['调制 Modulation', '用信息信号（基带）去改变载波的幅度、频率或相位，使信息便于天线辐射与传输。'],
  ['载波 Carrier', '未调制的射频正弦波；频率高、便于天线高效辐射，本身不携带信息。'],
  ['基带 Baseband', '原始的音频或数据信号，频谱从接近直流开始，必须搬移到射频才能有效辐射。'],
  ['包络 Envelope', '已调波振幅的轮廓；AM 的包络直接反映音频，因此可用包络检波恢复。'],
  ['边带 Sideband', '调制在载波频率上下两侧新生出的频率分量，真正承载信息。'],
  ['调制指数 m / β', '信息改变载波的深度：AM 用调幅系数 m，FM 用 β = Δf / fm（峰值频偏 ÷ 音频频率）。'],
];

/* crates/core/src/modulation_theory.rs::MOD_SCHEMES（4 条 × 3 字段，逐字照录）。
   param 是呈现分组：按被改变的载波参数归到幅度 / 频率 / 相位，不改写「关键参数」。 */
S9.MDT_SCHEMES = [
  {
    code: 'AM',
    cn: '调幅',
    name: 'AM 调幅',
    param: 'amplitude',
    key: 'm（0–100%）',
    desc: '载波 + 上下两个边带。100% 调制时载波占 2/3 功率、每边带各占 1/6，承载信息的功率仅 1/3，效率低但解调简单。',
    glyph: 'am',
  },
  {
    code: 'DSB / SSB',
    cn: '单边带',
    name: 'DSB / SSB 单边带',
    param: 'amplitude',
    key: '—',
    desc: '先抑制载波（DSB），再抑制一个边带（SSB）。全部功率集中在单个边带，功率与带宽效率最高，是 HF 话音主力。',
    glyph: 'sideband',
  },
  {
    code: 'FM',
    cn: '调频',
    name: 'FM 调频',
    param: 'frequency',
    key: 'β = Δf / fm',
    desc: '幅度恒定、频率随音频变化；抗幅度噪声强、有捕获效应，但占用带宽大（见 Carson 公式）。',
    glyph: 'fm',
  },
  {
    code: 'PM',
    cn: '调相',
    name: 'PM 调相',
    param: 'phase',
    key: 'β（相位偏移）',
    desc: '相位随音频变化；许多标称“调频”的电台实际采用相位调制（发射标识 G3E）。',
    glyph: 'pm',
  },
];

/* 参数分组是呈现派生：三条速记都取自对应方式说明里的原词。 */
S9.MDT_PARAMS = [
  {
    id: 'amplitude',
    name: '幅度 A',
    en: 'AMPLITUDE',
    tone: 'blue',
    note: '载波 / 边带的幅度',
    modes: 'AM · DSB / SSB',
    schemes: [0, 1],
  },
  {
    id: 'frequency',
    name: '频率 f',
    en: 'FREQUENCY',
    tone: 'accent',
    note: '幅度恒定、频率随音频变化',
    modes: 'FM',
    schemes: [2],
  },
  {
    id: 'phase',
    name: '相位 φ',
    en: 'PHASE',
    tone: 'violet',
    note: '相位随音频变化',
    modes: 'PM',
    schemes: [3],
  },
];

/* crates/core/src/modulation_theory.rs::MOD_BANDWIDTH（4 条 × 3 字段，逐字照录）。 */
S9.MDT_BANDWIDTH = [
  {
    mode: 'AM',
    formula: 'BW = 2 · fm(max)',
    desc: '上下边带各占一段等于音频最高频率 fm 的频谱，总带宽为音频带宽的两倍（话音约 6 kHz）。',
    kind: 'am',
  },
  {
    mode: 'SSB',
    formula: 'BW ≈ fm(max)',
    desc: '只传一个边带，带宽等于音频带宽（话音约 2.4–2.7 kHz）。',
    kind: 'ssb',
  },
  {
    mode: 'FM（Carson 公式）',
    formula: 'BW ≈ 2(Δf + fm)',
    desc: '宽带 FM 占用带宽约为峰值频偏 Δf 与最高音频 fm 之和的两倍。',
    kind: 'fm',
  },
  {
    mode: '窄带 FM',
    formula: 'β < 1',
    desc: '调制指数小于 1，带宽接近 2 · fm，常用于对讲与低速数据。',
    kind: 'nbfm',
  },
];

/* crates/core/src/modulation_theory.rs::FM_EFFECTS（4 条，逐字照录）。 */
S9.MDT_FM_EFFECTS = [
  ['捕获效应 Capture', 'FM 解调时较强信号压制较弱信号，强弱幅度比约 2:1（数 dB）以上时强台完全胜出——这既是同频“盖台”的原因，也是 FM 同频复用受限的根源。'],
  ['门限效应 Threshold', '输入信噪比低于约 10 dB 的门限时，鉴频器输出信噪比急剧恶化（出现脉冲噪声“噼啪”声），故弱信号宜用窄带或改用 SSB。'],
  ['信噪比改善', '宽带 FM 靠增大调制指数换取输出信噪比改善（大 β 时改善量约正比于 β²，即约 3β²）；代价是占用带宽变宽。'],
  ['预加重 / 去加重', '发射端预加重提升音频高频（时间常数 75 µs 美制 / 50 µs 欧制），接收端去加重等量衰减，从而改善高频信噪比。'],
];

/* crates/core/src/modulation_theory.rs::DEMOD_METHODS（4 条 × 3 字段，逐字照录）。 */
S9.MDT_DEMOD = [
  {
    name: '包络检波',
    applies: 'AM',
    desc: '二极管 + RC 低通，取出已调波包络即恢复音频，简单但要求载波足够强。',
    glyph: 'envelope',
  },
  {
    name: '乘积（同步）检波',
    applies: 'DSB / SSB',
    desc: '本地恢复的载波与接收信号相乘再低通；SSB 常用拍频振荡器（BFO）注入，因此需要稳定 BFO。',
    glyph: 'product',
  },
  {
    name: '鉴频器',
    applies: 'FM',
    desc: '把频率变化转换为幅度变化（Foster-Seeley / 比例鉴频器），或用 PLL 锁相解调。',
    glyph: 'discriminator',
  },
  {
    name: '相干解调',
    applies: '数字 PSK / QAM',
    desc: '用与发端同频同相的本地载波相乘，配合载波恢复环（如 Costas 环）。',
    glyph: 'coherent',
  },
];

/* crates/core/src/modulation_theory.rs::MOD_TIPS（4 条，顺序照录）。 */
S9.MDT_TIPS = [
  '同一种信息（话音）用不同调制方式，占用带宽与所需功率差别很大：SSB 最省带宽与功率，FM 最费带宽但抗噪最好。',
  'AM 的“功率利用率”指信息功率占总功率的比例，100% 调制时也只有 1/3，故同等信息功率下 SSB 明显更省电（常记作效率约高 4 倍 / 6 dB）。',
  '调制指数决定占用带宽：AM 过调制会产生谐波与邻道干扰，FM 频偏过大同样会超出允许带宽。',
  '用「带宽」与「信噪比」两个维度比较调制方式，就能理解为何 HF 远距离用 SSB、VHF 本地用 FM。',
];

/* 要点标签与调制链角色是呈现派生；正文保持原文顺序。 */
S9.MDT_TIP_TAGS = ['取舍', '功率', '指数', '判读'];
S9.MDT_ROLES = {
  '调制 Modulation': ['动作', 'action'],
  '载波 Carrier': ['输入', 'input'],
  '基带 Baseband': ['输入', 'input'],
  '包络 Envelope': ['输出', 'output'],
  '边带 Sideband': ['输出', 'output'],
  '调制指数 m / β': ['尺度', 'scale'],
};

/* 头部小图：三条参数各画一条波形；幅度 / 频率 / 相位只是示意，不是实测波形。 */
S9.mdtLine = (fn, w = 132, step = 2) => {
  const pts = [];
  for (let x = 0; x <= w; x += step) pts.push(`${x},${fn(x).toFixed(1)}`);
  return pts.join(' ');
};

S9.mdtWave = (kind) => {
  const mid = 20;
  const wrap = (body) => `<svg class="s9-mdt-wave" viewBox="0 0 132 40" fill="none" aria-hidden="true">${body}</svg>`;
  if (kind === 'am') {
    const env = (x) => 4 + 11 * (0.5 + 0.5 * Math.sin(x * 0.055 - 1.57));
    return wrap(`<polyline class="s9-mdt-wave-env" points="${S9.mdtLine((x) => mid - env(x))}"></polyline>
      <polyline class="s9-mdt-wave-env" points="${S9.mdtLine((x) => mid + env(x))}"></polyline>
      <polyline class="s9-mdt-wave-line" points="${S9.mdtLine((x) => mid - env(x) * Math.sin(x * 0.45))}"></polyline>`);
  }
  if (kind === 'fm') {
    return wrap(`<polyline class="s9-mdt-wave-line" points="${S9.mdtLine((x) => mid - 9 * Math.sin(0.16 * x + 1.8 * Math.sin(x * 0.04)))}"></polyline>`);
  }
  return wrap(`<polyline class="s9-mdt-wave-base" points="${S9.mdtLine((x) => mid - 9 * Math.sin(0.32 * x))}"></polyline>
    <polyline class="s9-mdt-wave-line" points="${S9.mdtLine((x) => mid - 9 * Math.sin(0.32 * x + 1.1 * Math.sin(x * 0.04)))}"></polyline>`);
};

/* 频谱示意：载波在 50%，边带块只表达数量与相对位置，不按同一频率轴换算。
   carrier=off 表示原文的「抑制载波」，用虚线；bracket 只画占宽范围，读数放行尾。 */
S9.MDT_SPECS = {
  am: {
    carrier: 'on',
    sides: [{ l: 24, w: 18 }, { l: 58, w: 18 }],
    bracket: { l: 24, r: 24 },
  },
  dsb: {
    carrier: 'off',
    sides: [{ l: 24, w: 18 }, { l: 58, w: 18 }],
  },
  ssb: {
    carrier: 'off',
    sides: [{ l: 58, w: 24 }],
    bracket: { l: 58, r: 18 },
  },
  fm: {
    carrier: 'on',
    sides: [
      { l: 42, w: 4 }, { l: 54, w: 4 },
      { l: 34, w: 3, o: 0.72 }, { l: 63, w: 3, o: 0.72 },
      { l: 27, w: 2, o: 0.45 }, { l: 71, w: 2, o: 0.45 },
    ],
    bracket: { l: 27, r: 27 },
  },
  nbfm: {
    carrier: 'on',
    sides: [{ l: 42, w: 3 }, { l: 55, w: 3 }],
    bracket: { l: 42, r: 42 },
  },
};

S9.mdtSpec = (kind, size = 'row') => {
  const cfg = S9.MDT_SPECS[kind];
  const sides = cfg.sides.map((s) => `<i class="s9-mdt-spec-sb" style="left:${s.l}%;width:${s.w}%;opacity:${s.o ?? 1}" aria-hidden="true"></i>`).join('');
  const bracket = cfg.bracket
    ? `<span class="s9-mdt-spec-bracket" style="left:${cfg.bracket.l}%;right:${cfg.bracket.r}%" aria-hidden="true"></span>`
    : '';
  return `<div class="s9-mdt-spec" data-kind="${kind}" data-size="${size}">
    <span class="s9-mdt-spec-axis" aria-hidden="true"></span>
    ${sides}
    <i class="s9-mdt-spec-carrier" data-state="${cfg.carrier}" style="left:50%" aria-hidden="true"></i>
    ${bracket}
  </div>`;
};

S9.mdtSchemeGlyph = (s) => {
  if (s.glyph === 'sideband') {
    return `<div class="s9-mdt-glyph s9-mdt-glyph--pair">
      <span class="s9-mdt-mini"><b class="s9-mono">DSB</b>${S9.mdtSpec('dsb', 'mini')}</span>
      <span class="s9-mdt-mini"><b class="s9-mono">SSB</b>${S9.mdtSpec('ssb', 'mini')}</span>
    </div>`;
  }
  return `<div class="s9-mdt-glyph">${S9.mdtWave(s.glyph)}</div>`;
};

/* FM 四效应的示意图：只表达原文所述的方向与关系，不是实测曲线。
   图注用 HTML 放在图框角落，避免 SVG 文字被最小字号兜底撑破。 */
S9.MDT_FM_FIG_NOTES = ['强信号压制弱信号', '门限 ≈10 dB', '改善 ≈3β²', '75 µs / 50 µs'];

S9.mdtFmGlyph = (key) => {
  if (key === 0) {
    return `<svg class="s9-mdt-fm-glyph" viewBox="0 0 132 46" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path class="s9-mdt-fm-strong" d="M6 23c5-13 10-13 15 0s10 13 15 0 10-13 15 0 10 13 15 0 10-13 15 0 10 13 15 0 10-13 15 0"></path>
      <path class="s9-mdt-fm-weak" d="M6 23c5-5 10-5 15 0s10 5 15 0 10-5 15 0 10 5 15 0 10-5 15 0 10 5 15 0 10-5 15 0"></path>
    </svg>`;
  }
  if (key === 1) {
    return `<svg class="s9-mdt-fm-glyph" viewBox="0 0 132 46" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path class="s9-mdt-fm-axis" d="M8 40h116M8 40V6"></path>
      <path class="s9-mdt-fm-curve" d="M8 39c18-1 28-2 36-6 8-5 12-13 24-18 12-4 34-5 56-5"></path>
      <path class="s9-mdt-fm-dash" d="M54 8v32"></path>
    </svg>`;
  }
  if (key === 2) {
    return `<svg class="s9-mdt-fm-glyph" viewBox="0 0 132 46" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path class="s9-mdt-fm-axis" d="M10 40h112"></path>
      <rect class="s9-mdt-fm-bar" x="22" y="30" width="18" height="10"></rect>
      <rect class="s9-mdt-fm-bar" x="56" y="22" width="18" height="18"></rect>
      <rect class="s9-mdt-fm-bar" x="90" y="12" width="18" height="28"></rect>
    </svg>`;
  }
  return `<svg class="s9-mdt-fm-glyph" viewBox="0 0 132 46" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path class="s9-mdt-fm-axis" d="M8 23h116"></path>
    <path class="s9-mdt-fm-pre" d="M8 34c26 0 44-2 60-8s34-10 56-12"></path>
    <path class="s9-mdt-fm-de" d="M8 12c26 0 44 2 60 8s34 10 56 12"></path>
  </svg>`;
};

/* 检波图标只表达动作，不是电路图。 */
S9.mdtDemodIcon = (kind) => {
  if (kind === 'envelope') {
    return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M4 22c4-9 8-9 12 0s8 8 12 0" class="ico-line"></path><path d="M4 29h28" class="ico-axis"></path><path d="M18 6v10m-4-4l4 4 4-4" class="ico-arrow"></path></svg>`;
  }
  if (kind === 'product') {
    return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="10" class="ico-line"></circle><path d="M13 13l10 10M23 13L13 23" class="ico-line"></path><path d="M6 30c3-4 6-4 9 0s6 4 9 0" class="ico-arrow"></path></svg>`;
  }
  if (kind === 'discriminator') {
    return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M4 18h28M18 4v28" class="ico-axis"></path><path d="M6 27c8 0 8-18 16-18s8 18 14 18" class="ico-line"></path></svg>`;
  }
  return `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 6a12 12 0 1 1-8.5 3.5" class="ico-line"></path><path d="M9 4v6h6" class="ico-arrow"></path><path d="M14 14l8 8M22 14l-8 8" class="ico-line"></path></svg>`;
};

S9.B.pg_modulation = () => {
  const concepts = S9.MDT_CONCEPTS;
  const conceptBy = Object.fromEntries(concepts);
  const schemes = S9.MDT_SCHEMES;
  const params = S9.MDT_PARAMS;
  const bandwidth = S9.MDT_BANDWIDTH;
  const fmEffects = S9.MDT_FM_EFFECTS;
  const demod = S9.MDT_DEMOD;
  const tips = S9.MDT_TIPS;
  const contract = S9.routeDataContract('/modulation', 'modes');
  const count = `${concepts.length} 概念 · ${schemes.length} 方式 · ${bandwidth.length} 带宽 · ${fmEffects.length} 效应 · ${demod.length} 检波 · ${tips.length} 要点`;

  const splitTerm = (term) => {
    // 只有带拉丁术语的「捕获效应 Capture」才拆成中文 + 英文小字；
    // 「预加重 / 去加重」这类纯中文标题整段保留，避免把「去加重」误当英文后缀。
    if (!/[A-Za-z]/.test(term)) return [term, ''];
    const i = term.lastIndexOf(' ');
    return i < 0 ? [term, ''] : [term.slice(0, i), term.slice(i + 1)];
  };

  const head = `<div class="s9-mdt-head" ${S9.attrI(1)}>
    <div class="s9-mdt-head-main">
      <span class="s9-mdt-kicker s9-mono">MODES / MODULATION</span>
      <div class="s9-mdt-title-row">
        <h2 class="s9-h s9-mdt-title">调制理论</h2>
        <span class="s9-mdt-title-en s9-mono">MODULATION THEORY</span>
        <span class="s9-mdt-count s9-mono">${count}</span>
      </div>
      <p class="s9-mdt-sub">信息如何加载到载波上</p>
      <p class="s9-mdt-scope">只做调制原理速查：核心概念、模拟调制方式、带宽与调制指数、FM 四效应、检波方式与要点；不展开电路计算、频谱实测或具体设备操作。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-mdt-head-side">
      <div class="s9-mdt-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-mdt-monitor">
        <div class="s9-mdt-monitor-head"><span>载波监看 / CARRIER</span><span class="s9-mono">A · f · φ</span></div>
        ${params.map((p) => `<div class="s9-mdt-param" data-param="${p.id}">
          <span class="s9-mdt-param-name">${p.name}</span>
          <span class="s9-mdt-param-wave" aria-hidden="true">${S9.mdtWave(p.id === 'amplitude' ? 'am' : p.id === 'frequency' ? 'fm' : 'pm')}</span>
          <span class="s9-mdt-param-modes s9-mono">${p.modes}</span>
        </div>`).join('')}
        <div class="s9-mdt-depth">
          <div class="s9-mdt-depth-head"><span>调制指数 m / β</span><span class="s9-mono">DEPTH</span></div>
          <div class="s9-mdt-depth-track" aria-hidden="true">
            <i></i><i></i><i></i><i></i><i></i>
            <span class="s9-mdt-depth-scale">浅</span><span class="s9-mdt-depth-scale" data-side="hi">深</span>
          </div>
        </div>
      </div>
    </div>
  </div>`;

  const nodeKeys = {
    '基带 Baseband': 'baseband',
    '载波 Carrier': 'carrier',
    '调制 Modulation': 'mod',
    '包络 Envelope': 'envelope',
    '边带 Sideband': 'sideband',
  };
  const node = (termType, tone) => {
    const term = concepts.find(([t]) => t === termType);
    const [cn, en] = splitTerm(term[0]);
    return `<article class="s9-mdt-node" data-tone="${tone}" data-key="${nodeKeys[termType]}">
      <span class="s9-mdt-node-role">${S9.MDT_ROLES[termType][0]}</span>
      <h3 class="s9-mdt-node-term">${escText(cn)}${en ? `<i class="s9-mono">${escText(en)}</i>` : ''}</h3>
      <p class="s9-mdt-node-text">${escText(term[1])}</p>
    </article>`;
  };

  const depth = concepts.find(([t]) => t === '调制指数 m / β');
  const chain = `${F.panel('', '', `
    <div class="s9-mdt-chain-grid">
      ${node('基带 Baseband', 'input')}
      ${node('载波 Carrier', 'input')}
      <span class="s9-mdt-arrow" data-side="in" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-mdt-arrow-ico' })}</span>
      ${node('调制 Modulation', 'action')}
      <div class="s9-mdt-depth-card">
        <div class="s9-mdt-depth-card-head">
          <span class="s9-mdt-node-role" data-tone="scale">${S9.MDT_ROLES['调制指数 m / β'][0]}</span>
          <h3 class="s9-mdt-node-term">调制指数 <i class="s9-mono">m / β</i></h3>
        </div>
        <p class="s9-mdt-node-text">${escText(depth[1])}</p>
      </div>
      <span class="s9-mdt-arrow" data-side="out" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-mdt-arrow-ico' })}</span>
      ${node('包络 Envelope', 'output')}
      ${node('边带 Sideband', 'output')}
    </div>
    <div class="s9-mdt-panel-foot">${F.note('调制链是按概念原文归纳的呈现结构：基带与载波两路输入，经调制得到包络与边带，调制指数是贯穿全程的深度尺度。六张卡片的术语与说明逐字照录 core；调制指数不写具体数值。')}</div>
  `, { className: 's9-mdt-chain', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('调制链 / SIGNAL CHAIN', `${concepts.length} 概念 · 2 输入 → 1 调制 → 2 输出 + 1 尺度`) })}`;

  const schemeRow = (s, i) => {
    const p = params.find((x) => x.id === s.param);
    return `<article class="s9-mdt-scheme" data-param="${s.param}">
      <span class="s9-mdt-scheme-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-mdt-scheme-id">
        <h3 class="s9-mdt-scheme-name"><b class="s9-mono">${escText(s.code)}</b><span>${escText(s.cn)}</span></h3>
        <span class="s9-mdt-param-pill" data-tone="${p.tone}">${p.name}</span>
      </div>
      <div class="s9-mdt-key">
        <span class="s9-mdt-key-label">关键参数</span>
        <span class="s9-mdt-key-value s9-mono">${escText(s.key)}</span>
      </div>
      ${S9.mdtSchemeGlyph(s)}
      <div class="s9-mdt-scheme-text">
        <span class="s9-mdt-field-label">说明</span>
        <p class="s9-mdt-field-value">${escText(s.desc)}</p>
      </div>
    </article>`;
  };

  const schemeGroup = (p) => `<section class="s9-mdt-scheme-group" data-tone="${p.tone}" aria-label="${p.name}">
    <header class="s9-mdt-group-head">
      <span class="s9-mdt-group-name">${p.name}</span>
      <span class="s9-mdt-group-en s9-mono">${p.en}</span>
      <span class="s9-mdt-group-note">${p.note}</span>
      <span class="s9-mdt-group-count s9-mono">${p.schemes.length} 方式</span>
    </header>
    ${p.schemes.map((i) => schemeRow(schemes[i], i)).join('')}
  </section>`;

  const schemePanel = `${F.panel('', '', `
    <div class="s9-mdt-schemes">${params.map(schemeGroup).join('')}</div>
    <div class="s9-mdt-panel-foot">${F.note('参数分组是呈现派生：幅度组 2 条、频率组 1 条、相位组 1 条；三条速记都取自方式说明的原词。波形与 DSB / SSB 频谱只表示载波参数怎么变，不是实测波形；「关键参数」与「说明」逐字照录。')}</div>
  `, { className: 's9-mdt-schemes-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('调制方式 / MODULATION MODES', `${schemes.length} 方式 · 按被改变的载波参数分 ${params.length} 组`) })}`;

  const bwRow = (b, i) => `<article class="s9-mdt-bw-row" data-kind="${b.kind}">
    <span class="s9-mdt-bw-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <div class="s9-mdt-bw-id">
      <h3 class="s9-mdt-bw-mode">${escText(b.mode)}</h3>
      <span class="s9-mdt-bw-formula s9-mono">${escText(b.formula)}</span>
    </div>
    <div class="s9-mdt-bw-spec">${S9.mdtSpec(b.kind)}</div>
    <div class="s9-mdt-bw-text">
      <span class="s9-mdt-field-label">说明</span>
      <p class="s9-mdt-field-value">${escText(b.desc)}</p>
    </div>
  </article>`;

  const bwPanel = `${F.panel('', '', `
    <div class="s9-mdt-bw-legend">
      <span><i class="s9-mdt-legend-carrier" aria-hidden="true"></i>载波</span>
      <span><i class="s9-mdt-legend-carrier" data-state="off" aria-hidden="true"></i>抑制载波</span>
      <span><i class="s9-mdt-legend-sb" aria-hidden="true"></i>边带</span>
      <span class="s9-mdt-legend-note">频谱块只表达边带数量与相对位置，不按同一频率轴换算</span>
    </div>
    <div class="s9-mdt-bw-rows">${bandwidth.map(bwRow).join('')}</div>
    <div class="s9-mdt-panel-foot">${F.note('四条带宽公式与说明逐字照录 core。频谱示意由公式与说明派生：AM 画两个边带、SSB 画一个边带、FM 画多对边带、窄带 FM 画一对窄边带；除原文的「约 6 kHz」「约 2.4–2.7 kHz」外不标具体 Hz。')}</div>
  `, { className: 's9-mdt-bw-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('带宽与频谱 / BANDWIDTH', `${bandwidth.length} 条公式 · 频谱布局示意 · 非同一频率轴`) })}`;

  const fmCard = ([term, text], i) => {
    const [cn, en] = splitTerm(term);
    return `<article class="s9-mdt-fm-card" data-effect="${i + 1}">
      <header class="s9-mdt-fm-head">
        <span class="s9-mdt-fm-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="s9-mdt-fm-name">${escText(cn)}${en ? `<i class="s9-mono">${escText(en)}</i>` : ''}</h3>
      </header>
      <div class="s9-mdt-fm-figure">${S9.mdtFmGlyph(i)}<span class="s9-mdt-fm-note s9-mono">${S9.MDT_FM_FIG_NOTES[i]}</span></div>
      <p class="s9-mdt-fm-text">${escText(text)}</p>
    </article>`;
  };

  const fmPanel = `${F.panel('', '', `
    <div class="s9-mdt-fm-grid">${fmEffects.map(fmCard).join('')}</div>
    <div class="s9-mdt-panel-foot">${F.note('四张图只表达原文所述的方向与关系：强信号压制弱信号、门限约 10 dB、改善约 3β²、75 µs / 50 µs 预加重与去加重；不是实测曲线，纵轴与横轴都不标数值。')}</div>
  `, { className: 's9-mdt-fm-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('FM 的四个关键效应 / FM EFFECTS', `${fmEffects.length} 条 · 捕获 / 门限 / 信噪比 / 预加重`) })}`;

  const demodRow = (d, i) => `<article class="s9-mdt-demod-row" data-demod="${d.glyph}">
    <span class="s9-mdt-demod-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-mdt-demod-ico" aria-hidden="true">${S9.mdtDemodIcon(d.glyph)}</span>
    <div class="s9-mdt-demod-id">
      <h3 class="s9-mdt-demod-name">${escText(d.name)}</h3>
      <span class="s9-mdt-use">适用 <b class="s9-mono">${escText(d.applies)}</b></span>
    </div>
    <div class="s9-mdt-demod-text">
      <span class="s9-mdt-field-label">原理</span>
      <p class="s9-mdt-field-value">${escText(d.desc)}</p>
    </div>
  </article>`;

  const demodPanel = `${F.panel('', '', `
    <div class="s9-mdt-demod">${demod.map(demodRow).join('')}</div>
    <div class="s9-mdt-panel-foot">${F.note('四条方式的名称、适用与原理逐字照录 core；图标只表达检波动作，不是电路图。方式与调制不是一一对应：FM 也可用 PLL 锁相解调（见 03 原理原文），SSB 依靠稳定的 BFO。')}</div>
  `, { className: 's9-mdt-demod-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('解调（检波）方式 / DEMODULATION', `${demod.length} 方式 · AM / DSB·SSB / FM / PSK·QAM`) })}`;

  const tipRow = (text, i) => `<article class="s9-mdt-tip" data-tip="${i + 1}">
    <span class="s9-mdt-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-mdt-tip-tag">${escText(S9.MDT_TIP_TAGS[i])}</span>
    <p class="s9-mdt-tip-text">${escText(text)}</p>
  </article>`;

  const tipsPanel = `${F.panel('', '', `
    <div class="s9-mdt-tips">${tips.map(tipRow).join('')}</div>
    <div class="s9-mdt-panel-foot">${F.note('标签（取舍 / 功率 / 指数 / 判读）是呈现派生；4 条正文逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-mdt-tips-panel', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('要点 / KEY POINTS', `${tips.length} 条 · 原文顺序`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-mdt-after-body">
      <div class="s9-mdt-after-cell">
        <span class="s9-mdt-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /modulation → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-mdt-after-cell">
        <span class="s9-mdt-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <div class="s9-mdt-related">
          ${[['模拟模式', '/analog-modes'], ['数字通信原理', '/digital-comms'], ['公式速查', '/formulas'], ['接收机指标', '/receiver']].map(([name, path]) => `<span class="s9-mdt-related-link"><b>${name}</b><i class="s9-mono">${path}</i></span>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-mdt-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与行为，不复制题库题目。')}</div>
  `, { className: 's9-mdt-after', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 2 块') })}`;

  const wire = (kind) => `<div class="s9-mdt-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-mdt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-mdt-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-mdt-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右载波监看；调制链 5 列（2 输入 / 调制 / 2 输出）+ 深度整行；方式 3 组；带宽 4 行（公式 / 频谱 / 说明）；FM 2×2；检波 4 行；要点 4 行。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '1024 设计板内容宽 698px，提前降级。载波监看移到页头下方横排；调制链保留 5 列但收窄；方式行改纵排（说明落到下一行）；带宽频谱收窄；FM 仍 2 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '调制链、方式、带宽、FM、检波、要点全部纵排；方式行单列，频谱整宽；页头计数与监视器纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-mdt-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-mdt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-mdt-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${concepts.length} 条（名称 + 说明），顺序照录`, 'ham_web_core::modulation_theory::MOD_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('调制方式'), `${schemes.length} 条 × 3 字段：方式 / 关键参数 / 说明`, 'ham_web_core::modulation_theory::MOD_SCHEMES', F.badge('静态数据', 'accent')],
          [F.mono('带宽'), `${bandwidth.length} 条 × 3 字段：模式 / 带宽 / 说明`, 'ham_web_core::modulation_theory::MOD_BANDWIDTH', F.badge('静态数据', 'accent')],
          [F.mono('FM 四效应'), `${fmEffects.length} 条（名称 + 说明）`, 'ham_web_core::modulation_theory::FM_EFFECTS', F.badge('静态数据', 'accent')],
          [F.mono('检波方式'), `${demod.length} 条 × 3 字段：方式 / 适用 / 原理`, 'ham_web_core::modulation_theory::DEMOD_METHODS', F.badge('静态数据', 'accent')],
          [F.mono('要点'), `${tips.length} 条，顺序照录`, 'ham_web_core::modulation_theory::MOD_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('调制链'), '2 输入 + 1 调制 + 2 输出 + 1 尺度', '设计板派生 · 概念原文的语义关系', F.badge('派生')],
          [F.mono('参数分组'), '幅度 2 · 频率 1 · 相位 1', '设计板派生 · 「关键参数」整句照录', F.badge('派生')],
          [F.mono('波形 / 频谱'), '波形只是示意；频谱不按同一频率轴', '设计板派生 · 不改写公式与约值', F.badge('示意')],
          [F.mono('页尾自测'), '/modulation → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), '模拟模式 / 数字通信原理 / 公式速查 / 接收机指标', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'modulation_theory.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥5 / ≥4 / 要点非空）；本页无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-mdt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-mdt-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 调制链 → 调制方式 → 带宽与频谱 → FM 四效应 → 检波 → 要点 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${concepts.length} 概念 + ${schemes.length} 方式 + ${bandwidth.length} 带宽式 + ${fmEffects.length} FM 效应 + ${demod.length} 检波 + ${tips.length} 条要点；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/analog-modes 模拟模式；/digital-comms 数字通信原理；/formulas 公式速查；/receiver 接收机指标。本页只做调制原理速查。'],
          ['覆盖路由', '/modulation · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-mdt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-mdt-page">
    ${head}
    ${chain}
    ${schemePanel}
    ${bwPanel}
    ${fmPanel}
    ${demodPanel}
    ${tipsPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
