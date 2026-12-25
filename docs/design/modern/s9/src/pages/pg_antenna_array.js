/* S9 CONSOLE · s9/src/pages/pg_antenna_array.js · 天线阵列与相控阵（/antenna-array）页面级板
   功能基线：crates/app/src/pages/antenna_array.rs（KnowledgePage + 3 个区块）
   + crates/core/src/antenna_array.rs::{ARRAY_CONCEPTS, ARRAY_TYPES, ARRAY_TIPS}
   + 路由外壳追加的「自测 3 题」（/antenna-array → 天线）与「相关主题」3 条。
   版面：页头（身份 + 孔径示意 + 4 项读数）→ 01 原理链（4 概念）
        → 02 五型图谱（5 型式）→ 03 设计要点（4 条）→ 04 页尾
        → 状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考。

   产品能力一条不多：4 条概念 + 5 种型式 + 4 条设计要点 + 页尾外壳块（自测 3 题 / 相关主题 3 条）。
   13 条原文（22 段字段）逐字照录 core；孔径、图示、读法与校准卡只是呈现派生，不新增读数或计算。
   本页产品签名是 PageSignature::Tools（crates/core/src/interaction.rs），板头按真实签名显示；
   签名只影响页面级过渡，本页仍是静态阅读页。真实口径与差异见
   docs/design/modern/s9-antenna-array-page-redesign.md。 */

/* ---------- 数据：4 条核心概念（术语 / 说明逐字照录） ---------- */

S9.AA_CONCEPTS = [
  {
    no: 'C1',
    term: '天线阵',
    en: 'GEOMETRY',
    text: '多个单元按一定间距与相位排列，合成定向波束。',
    read: '间距 + 相位 → 定向波束',
    art: 'array',
  },
  {
    no: 'C2',
    term: '阵列因子',
    en: 'ARRAY FACTOR',
    text: '阵列中各单元信号的矢量叠加，决定波束方向与旁瓣。',
    read: '矢量叠加 → 主瓣与旁瓣',
    art: 'factor',
  },
  {
    no: 'C3',
    term: '增益叠加',
    en: 'STACKING',
    text: '单元数加倍时理论增益约 +3 dB（需满足间距与同相馈电）。',
    read: '单元 ×2 → 约 +3 dB',
    art: 'gain',
  },
  {
    no: 'C4',
    term: '波束成形',
    en: 'BEAMFORMING',
    text: '通过调整各单元相位，使主瓣指向特定方向。',
    read: '相位差 → 主瓣指向',
    art: 'steer',
  },
];

/* ---------- 数据：5 种常见阵列（名称 / 说明逐字照录）
   layoutTag / beamTag 只摘原文里的排布与波束描述，是扫读标签，不是新字段。 ---------- */

S9.AA_TYPES = [
  {
    no: 'A1',
    kind: 'stack',
    name: '八木堆叠',
    nameEn: '',
    desc: '多个八木上下/左右并列，增益提高、波束变窄。',
    layoutTag: '上下 / 左右并列',
    beamTag: '增益提高 · 波束变窄',
    layout: 'stack',
    beam: 'narrow',
  },
  {
    no: 'A2',
    kind: 'collinear',
    name: '共线阵',
    nameEn: 'Collinear',
    desc: '垂直方向串联半波单元，水平全向、垂直压缩。',
    layoutTag: '垂直串联半波',
    beamTag: '水平全向 · 垂直压缩',
    layout: 'collinear',
    beam: 'omni',
  },
  {
    no: 'A3',
    kind: 'phased',
    name: '相控阵',
    nameEn: '',
    desc: '电控相位，波束可快速扫描，无需机械转动。',
    layoutTag: '电控相位',
    beamTag: '快速扫描 · 无需机械转动',
    layout: 'phased',
    beam: 'scan',
  },
  {
    no: 'A4',
    kind: 'broadside',
    name: '宽边阵',
    nameEn: 'Broadside',
    desc: '单元并排，主瓣垂直于阵列平面。',
    layoutTag: '单元并排',
    beamTag: '主瓣与阵列平面垂直',
    layout: 'broadside',
    beam: 'broadside',
  },
  {
    no: 'A5',
    kind: 'endfire',
    name: '端射阵',
    nameEn: 'End-fire',
    desc: '单元轴向排列，主瓣沿阵列轴线方向。',
    layoutTag: '单元轴向排列',
    beamTag: '主瓣沿阵列轴线',
    layout: 'endfire',
    beam: 'endfire',
  },
];

/* ---------- 数据：4 条设计要点（逐字照录） ---------- */

S9.AA_TIPS = [
  {
    no: 'T1',
    key: 'spacing',
    title: '间距',
    en: 'SPACING',
    text: '单元间距通常取 0.5–1 个波长，过近耦合强、过远产生栅瓣。',
    flag: '边界',
  },
  {
    no: 'T2',
    key: 'feed',
    title: '馈电',
    en: 'FEED',
    text: '各单元需等幅同相馈电，用功分器或匹配网络保证一致性。',
    flag: '条件',
  },
  {
    no: 'T3',
    key: 'phase',
    title: '移相',
    en: 'PHASE',
    text: '相控阵用移相器控制波束，适合 VHF/UHF 及以上频段。',
    flag: '频段',
  },
  {
    no: 'T4',
    key: 'stack',
    title: '堆叠',
    en: 'STACKING',
    text: '堆叠单元数每加倍，增益约 +3 dB，同时主瓣变窄。',
    flag: '近似',
  },
];

/* ---------- 文案 ---------- */

S9.AA_TEXT = {
  title: '天线阵列与相控阵',
  en: 'ARRAY & PHASED ARRAY',
  kicker: 'ANTENNA / ARRAY BENCH',
  subtitle: '堆叠增益 · 波束成形 · 常见阵列',
  scope:
    '本页 = 4 条阵列概念 + 5 种常见阵列型式 + 4 条设计要点。概念按「排列 → 叠加 → 增益 → 控相」的因果顺序阅读；型式用排布与波束两张示意图对照；要点落到间距、馈电、移相与堆叠四个检查项。所有正文逐字照录 core，图只复述原文关系，不新增计算。页尾「自测 3 题」与「相关主题」由路由外壳追加。',
  primer: '01 原理链 / PRINCIPLE CHAIN',
  primerMeta: '4 条概念 · 原文照录',
  primerIntro:
    'core 的 4 条概念是一条因果链：先把单元排成阵，单元的场矢量叠加成阵列因子，数量翻倍带来约 +3 dB 的增益叠加，最后用相位控制把主瓣指向想要的方向。正文逐字照录；图示与「读法」只摘原文里的关系。',
  atlas: '02 五型图谱 / ARRAY ATLAS',
  atlasMeta: '5 种型式 · 原文照录',
  atlasIntro:
    '5 种型式按 core 顺序排列。左图只画原文点名的排布，右图只画原文点名的波束；下方正文逐字照录。「排布 / 波束」是扫读标签，不是新的字段，也不表示推荐顺序。',
  alignment: '03 设计要点 / ALIGNMENT',
  alignmentMeta: '4 条 · 原文照录',
  alignmentIntro:
    '4 条要点是架设与馈电时的检查项，不是操作步骤。前三条给出边界或条件，第四条给出堆叠的近似收益；原文没有给具体阈值，图上的量级只按原文复述。',
  after: '04 页尾 / AFTER',
  afterMeta: '路由外壳 · 页面内无溯源行',
};

/* ---------- 通用渲染 ---------- */

S9.aaHead = (title, meta) => F.panelHead(title, meta);

S9.aaReadout = (value, unit, label, sub, source) => F.readoutCard('aa', value, unit, label, sub, null, {
  className: 's9-aa-readout',
  plainValue: true,
  labelTag: 'div',
  subTag: 'div',
  role: false,
  extra: `<div class="s9-aa-readout-src s9-mono">${escText(source)}</div>`,
});

S9.aaArt = (inner, label, box = '0 0 120 76') => `<div class="s9-aa-art" role="img" aria-label="${escText(label)}">
  <svg viewBox="${box}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>
</div>`;

/* ---------- 页头孔径示意 ----------
   6 列 × 4 行单元、等幅馈电、移相器与偏转主瓣；所有几何只是原文关系的示意。 */

S9.aaAperture = () => {
  const cols = [0, 1, 2, 3, 4, 5];
  const rows = [0, 1, 2, 3];
  const elements = cols.map(c => rows.map((r) => {
    const x = 36 + c * 48;
    const y = 44 + r * 34;
    return `<rect class="aa-el" x="${x}" y="${y}" width="16" height="16" rx="2"></rect>`;
  }).join('')).join('');
  const feeds = cols.map((c) => {
    const x = 44 + c * 48;
    return `<path class="aa-feed" d="M${x} 162V204"></path>
      <rect class="aa-ps" x="${x - 7}" y="176" width="14" height="14" rx="2"></rect>
      <text class="aa-svg-label" x="${x - 4}" y="187">φ</text>`;
  }).join('');
  return `<div class="s9-aa-aperture-art" role="img" aria-label="相控阵孔径示意：六列单元等幅馈电，经移相器形成相位梯度，主瓣向右上方偏转。">
    <svg viewBox="0 0 380 250" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect class="aa-frame" x="14" y="20" width="300" height="190" rx="6"></rect>
      ${elements}
      <path class="aa-feed" d="M18 204H300"></path>
      ${feeds}
      <path class="aa-beam" d="M176 128C232 108 292 74 352 36"></path>
      <path class="aa-beam-head" d="M352 36l-17 2 8 13z"></path>
      <g class="aa-wave">
        <path d="M224 106Q244 86 266 74"></path>
        <path d="M252 94Q272 74 294 62"></path>
        <path d="M280 82Q300 62 322 50"></path>
      </g>
      <text class="aa-svg-label" x="18" y="14">APERTURE</text>
      <text class="aa-svg-label" x="18" y="232">Δφ · PHASE GRADIENT</text>
    </svg>
    <span class="s9-aa-aperture-lobe" aria-hidden="true">主瓣</span>
  </div>`;
};

/* ---------- 概念微图 ---------- */

S9.aaConceptArt = (kind) => {
  const arts = {
    array: `<path class="aa-stroke" d="M24 18V52M44 18V52M64 18V52M84 18V52"></path>
      <path class="aa-dim" d="M18 58H92M24 62v-8M44 62v-8"></path>
      <path class="aa-dash" d="M54 56V20"></path>
      <path class="aa-beam" d="M50 24l4-8 4 8"></path>`,
    factor: `<path class="aa-vec" d="M18 58L44 34M18 58L54 42M18 58L48 50M18 58L38 54"></path>
      <path class="aa-sum" d="M18 58L98 22"></path>
      <path class="aa-lobe" d="M18 58q30 18 68-4"></path>
      <text class="aa-sym" x="92" y="18">Σ</text>`,
    gain: `<rect class="aa-bar" x="20" y="48" width="14" height="12" rx="1"></rect>
      <rect class="aa-bar" x="42" y="38" width="14" height="22" rx="1"></rect>
      <rect class="aa-bar" x="64" y="26" width="14" height="34" rx="1"></rect>
      <rect class="aa-bar" x="86" y="12" width="14" height="48" rx="1"></rect>
      <text class="aa-sym" x="20" y="70">1</text>
      <text class="aa-sym" x="42" y="70">2</text>
      <text class="aa-sym" x="64" y="70">4</text>
      <text class="aa-sym" x="86" y="70">8</text>`,
    steer: `<path class="aa-dim" d="M16 58H104"></path>
      <rect class="aa-ps" x="22" y="40" width="10" height="10" rx="2"></rect>
      <rect class="aa-ps" x="46" y="40" width="10" height="10" rx="2"></rect>
      <rect class="aa-ps" x="70" y="40" width="10" height="10" rx="2"></rect>
      <rect class="aa-ps" x="94" y="40" width="10" height="10" rx="2"></rect>
      <path class="aa-feed" d="M27 50v8M51 50v8M75 50v8M99 50v8"></path>
      <path class="aa-beam" d="M60 58L100 16"></path>
      <path class="aa-beam-head" d="M100 16l-9 1 4 8z"></path>
      <text class="aa-sym" x="74" y="70">Δφ</text>`,
  };
  return arts[kind] || '';
};

/* ---------- 型式排布图 ---------- */

S9.aaLayoutArt = (kind) => {
  const arts = {
    stack: `<g class="aa-stroke">
        <path d="M26 16H112M26 42H112M26 68H112"></path>
        <path d="M38 6V26M58 6V26M76 10V22M94 12V20"></path>
        <path d="M38 32V52M58 32V52M76 36V48M94 38V46"></path>
        <path d="M38 58V78M58 58V78M76 62V74M94 64V72"></path>
      </g>
      <path class="aa-dim" d="M120 16V68"></path>
      <text class="aa-sym" x="124" y="46">×3</text>`,
    collinear: `<path class="aa-stroke" d="M70 10V72"></path>
      <path class="aa-stroke" d="M62 18h16M62 30h16M62 42h16M62 54h16"></path>
      <circle class="aa-ps" cx="70" cy="36" r="3"></circle>
      <path class="aa-feed" d="M70 72v8"></path>
      <text class="aa-sym" x="84" y="20">λ/2</text>`,
    phased: `<g class="aa-stroke">
        <rect x="28" y="14" width="14" height="14" rx="2"></rect>
        <rect x="56" y="14" width="14" height="14" rx="2"></rect>
        <rect x="84" y="14" width="14" height="14" rx="2"></rect>
        <rect x="112" y="14" width="14" height="14" rx="2"></rect>
        <rect x="28" y="38" width="14" height="14" rx="2"></rect>
        <rect x="56" y="38" width="14" height="14" rx="2"></rect>
        <rect x="84" y="38" width="14" height="14" rx="2"></rect>
        <rect x="112" y="38" width="14" height="14" rx="2"></rect>
      </g>
      <path class="aa-dim" d="M20 62H134"></path>
      <path class="aa-feed" d="M35 52v10M63 52v10M91 52v10M119 52v10"></path>
      <rect class="aa-ps" x="28" y="64" width="14" height="12" rx="2"></rect>
      <rect class="aa-ps" x="56" y="64" width="14" height="12" rx="2"></rect>
      <rect class="aa-ps" x="84" y="64" width="14" height="12" rx="2"></rect>
      <rect class="aa-ps" x="112" y="64" width="14" height="12" rx="2"></rect>
      <text class="aa-sym" x="58" y="82">Δφ</text>`,
    broadside: `<g class="aa-stroke">
        <path d="M28 28V56M56 28V56M84 28V56M112 28V56"></path>
      </g>
      <path class="aa-dash" d="M18 58H126"></path>
      <path class="aa-beam" d="M70 26V8"></path>
      <path class="aa-beam-head" d="M70 8l-5 8h10z"></path>`,
    endfire: `<g class="aa-stroke">
        <path d="M28 32V52M50 32V52M72 32V52M94 32V52"></path>
      </g>
      <path class="aa-dash" d="M18 42H128"></path>
      <path class="aa-beam" d="M70 42H124"></path>
      <path class="aa-beam-head" d="M124 42l-9-5v10z"></path>`,
  };
  return arts[kind] || '';
};

/* ---------- 型式波束图 ---------- */

S9.aaBeamArt = (kind) => {
  const arts = {
    narrow: `<path class="aa-beam" d="M18 43Q60 18 104 32Q66 43 104 54Q60 68 18 43"></path>
      <path class="aa-lobe" d="M18 43Q6 34 6 43Q6 52 18 43"></path>
      <path class="aa-dash" d="M18 12V74"></path>`,
    omni: `<circle class="aa-stroke" cx="30" cy="31" r="18"></circle>
      <path class="aa-beam" d="M30 8V3M30 54V59M7 31H2M53 31H58M14 15l-4-4M46 47l4 4M46 15l4-4M14 47l-4 4"></path>
      <ellipse class="aa-beam" cx="89" cy="31" rx="26" ry="10"></ellipse>
      <text class="aa-sym" x="30" y="70" text-anchor="middle">AZ</text>
      <text class="aa-sym" x="89" y="70" text-anchor="middle">EL</text>`,
    scan: `<path class="aa-stroke" d="M22 14V68"></path>
      <path class="aa-beam aa-beam--off" d="M26 41L102 18"></path>
      <path class="aa-beam" d="M26 41L106 41"></path>
      <path class="aa-beam aa-beam--off" d="M26 41L102 64"></path>
      <path class="aa-dash" d="M96 12Q118 41 96 70"></path>
      <path class="aa-beam-head" d="M106 41l-9-5v10z"></path>`,
    broadside: `<path class="aa-stroke" d="M20 38H100"></path>
      <path class="aa-dash" d="M60 4V72"></path>
      <path class="aa-beam" d="M60 38Q36 22 60 4Q84 22 60 38"></path>
      <path class="aa-beam" d="M60 38Q36 54 60 72Q84 54 60 38"></path>`,
    endfire: `<path class="aa-stroke" d="M20 41H56"></path>
      <path class="aa-beam" d="M56 41Q78 16 112 41Q78 66 56 41"></path>
      <path class="aa-beam-head" d="M112 41l-10-5v10z"></path>
      <path class="aa-dash" d="M16 41H118"></path>`,
  };
  return arts[kind] || '';
};

/* ---------- 设计要点图：间距尺 / 馈电 / 移相 / 倍增梯 ---------- */

S9.aaSpacingArt = () => `<div class="s9-aa-ruler">
  <div class="s9-aa-ruler-track">
    <span class="s9-aa-ruler-band"></span>
    <span class="s9-aa-ruler-tick" style="left:0%"><b class="s9-mono">0</b></span>
    <span class="s9-aa-ruler-tick" style="left:33.33%"><b class="s9-mono">0.5λ</b></span>
    <span class="s9-aa-ruler-tick" style="left:66.67%"><b class="s9-mono">1λ</b></span>
    <span class="s9-aa-ruler-tick" style="left:100%"><b class="s9-mono">1.5λ</b></span>
  </div>
  <div class="s9-aa-ruler-notes"><span>过近 · 耦合强</span><span class="s9-aa-ruler-safe">原文可取 0.5–1λ</span><span>过远 · 栅瓣</span></div>
  <div class="s9-aa-ruler-warn">原文只给定性边界，没有具体阈值；尺上位置按原文区间绘制。</div>
</div>`;

S9.aaFeedArt = () => S9.aaArt(`
  <text class="aa-sym" x="6" y="48">TX</text>
  <path class="aa-feed" d="M26 45H54"></path>
  <circle class="aa-ps" cx="58" cy="45" r="4"></circle>
  <path class="aa-feed" d="M62 45H102M102 12V78M102 12H132M102 34H132M102 56H132M102 78H132"></path>
  <rect class="aa-stroke" x="140" y="4" width="10" height="16" rx="2"></rect>
  <rect class="aa-stroke" x="140" y="26" width="10" height="16" rx="2"></rect>
  <rect class="aa-stroke" x="140" y="48" width="10" height="16" rx="2"></rect>
  <rect class="aa-stroke" x="140" y="70" width="10" height="16" rx="2"></rect>
  <text class="aa-sym" x="112" y="10">=</text>
  <text class="aa-sym" x="112" y="32">=</text>
  <text class="aa-sym" x="112" y="54">=</text>
  <text class="aa-sym" x="112" y="76">=</text>
  <text class="aa-sym" x="160" y="48">0°</text>`, '四路等幅同相馈电示意：功分器把一路信号等分到四个单元', '0 0 220 90');

S9.aaPhaseArt = () => S9.aaArt(`
  <path class="aa-feed" d="M34 10V80"></path>
  <path class="aa-feed" d="M34 14H94M34 36H94M34 58H94M34 80H94"></path>
  <rect class="aa-ps" x="94" y="8" width="16" height="12" rx="2"></rect>
  <rect class="aa-ps" x="94" y="30" width="16" height="12" rx="2"></rect>
  <rect class="aa-ps" x="94" y="52" width="16" height="12" rx="2"></rect>
  <rect class="aa-ps" x="94" y="74" width="16" height="12" rx="2"></rect>
  <text class="aa-sym" x="98" y="18">φ0</text>
  <text class="aa-sym" x="98" y="40">φ1</text>
  <text class="aa-sym" x="98" y="62">φ2</text>
  <text class="aa-sym" x="98" y="84">φ3</text>
  <path class="aa-feed" d="M110 14H150M110 36H150M110 58H150M110 80H150"></path>
  <path class="aa-stroke" d="M160 6V88"></path>
  <path class="aa-beam" d="M150 46L206 18"></path>
  <path class="aa-beam-head" d="M206 18l-10 1 4 8z"></path>`, '移相器控制波束示意：四路相位 φ0–φ3 依次递增，主瓣随之偏转', '0 0 220 96');

S9.aaStackArt = () => {
  const rows = [
    [1, '0 dB', 16],
    [2, '+3 dB', 36],
    [4, '+6 dB', 58],
    [8, '+9 dB', 80],
  ];
  return `<div class="s9-aa-ladder">${rows.map(([n, gain, h]) => `<div class="s9-aa-ladder-col">
    <span class="s9-aa-ladder-gain s9-mono">${gain}</span>
    <span class="s9-aa-ladder-bar" style="height:${h}%"></span>
    <span class="s9-aa-ladder-n s9-mono">×${n}</span>
  </div>`).join('')}</div>
  <div class="s9-aa-ladder-foot">相对 1 单元 · 近似 · 需满足间距与同相馈电</div>`;
};

S9.aaTipArt = (key) => {
  if (key === 'spacing') return S9.aaSpacingArt();
  if (key === 'feed') return S9.aaFeedArt();
  if (key === 'phase') return S9.aaPhaseArt();
  return S9.aaStackArt();
};

/* ---------- 01 原理链 ---------- */

S9.aaConcept = (c) => `<article class="s9-aa-cstep" data-art="${c.art}">
  <div class="s9-aa-cstep-head">
    <span class="s9-aa-cno s9-mono">${c.no}</span>
    <span class="s9-aa-cen s9-mono">${c.en}</span>
  </div>
  <h3 class="s9-aa-cterm">${escText(c.term)}</h3>
  <div class="s9-aa-cart">${S9.aaArt(S9.aaConceptArt(c.art), `${c.term}示意`)}</div>
  <p class="s9-aa-cdesc">${escText(c.text)}</p>
  <div class="s9-aa-cread"><span class="s9-label">读法</span>${escText(c.read)}</div>
</article>`;

/* ---------- 02 五型图谱 ---------- */

S9.aaType = (t) => `<article class="s9-aa-type" data-kind="${t.kind}" id="aa-type-${t.no.toLowerCase()}">
  <div class="s9-aa-type-id">
    <span class="s9-aa-type-no s9-mono">${t.no}</span>
    <div class="s9-aa-type-art">${S9.aaArt(S9.aaLayoutArt(t.layout), `${t.name}排布示意图`, '0 0 140 86')}</div>
    <span class="s9-aa-artcap">排布</span>
  </div>
  <div class="s9-aa-type-main">
    <h3 aria-label="${escText(t.nameEn ? `${t.name} ${t.nameEn}` : t.name)}"><span>${escText(t.name)}</span>${t.nameEn ? ` <span class="s9-aa-type-en s9-mono">${escText(t.nameEn)}</span>` : ''}</h3>
    <p>${escText(t.desc)}</p>
    <div class="s9-aa-type-tags">
      ${F.tag(`排布 · ${t.layoutTag}`, { tone: 'accent' })}
      ${F.tag(`波束 · ${t.beamTag}`, { tone: 'blue' })}
    </div>
  </div>
  <div class="s9-aa-type-beam">
    <div class="s9-aa-type-art">${S9.aaArt(S9.aaBeamArt(t.beam), `${t.name}波束示意图`)}</div>
    <span class="s9-aa-artcap">波束</span>
  </div>
</article>`;

/* ---------- 03 设计要点 ---------- */

S9.aaTip = (t) => `<article class="s9-aa-tip" data-tip="${t.key}">
  <div class="s9-aa-tip-head">
    <span class="s9-aa-tip-no s9-mono">${t.no}</span>
    <h3>${escText(t.title)}</h3>
    <span class="s9-aa-tip-en s9-mono">${t.en}</span>
    <span class="s9-aa-tip-flag s9-mono">${escText(t.flag)}</span>
  </div>
  <div class="s9-aa-tip-art">${S9.aaTipArt(t.key)}</div>
  <p class="s9-aa-tip-text">${escText(t.text)}</p>
  ${t.key === 'phase' ? '<div class="s9-aa-freq"><span data-on="0">HF</span><span data-on="1">VHF</span><span data-on="1">UHF</span><span data-on="1">及以上 ↑</span></div>' : ''}
</article>`;

/* ---------- 页面板 ---------- */

S9.B = S9.B || {};
S9.B.pg_antenna_array = () => {
  const contract = S9.routeDataContract('/antenna-array', 'antennas');
  const conceptCount = S9.AA_CONCEPTS.length;
  const typeCount = S9.AA_TYPES.length;
  const tipCount = S9.AA_TIPS.length;

  const head = `<div class="s9-aa-head" ${S9.attrI(1)}>
    <div class="s9-aa-head-main">
      <span class="s9-aa-kicker s9-mono">${S9.AA_TEXT.kicker}</span>
      <div class="s9-aa-title-row">
        <h2 class="s9-h s9-aa-title">${escText(S9.AA_TEXT.title)}</h2>
        <span class="s9-aa-title-en s9-mono">${S9.AA_TEXT.en}</span>
        <span class="s9-aa-count s9-mono">${conceptCount} 概念 · ${typeCount} 型式 · ${tipCount} 条要点</span>
      </div>
      <p class="s9-aa-sub">${escText(S9.AA_TEXT.subtitle)}</p>
      <p class="s9-aa-scope">${escText(S9.AA_TEXT.scope)}</p>
      <div class="s9-aa-tags">${F.tag('静态 · 离线', { tone: 'accent' })}${F.tag(`${conceptCount} 概念 · ${typeCount} 型式`, { tone: 'blue' })}${F.tag('原文照录')}</div>
      <div class="s9-aa-map">
        <span><b class="s9-mono">01</b>原理链</span>
        <span><b class="s9-mono">02</b>五型图谱</span>
        <span><b class="s9-mono">03</b>设计要点</span>
      </div>
      <div class="s9-aa-hero-notes">
        <div><span class="s9-label">排布</span>上下 / 串联 / 并排 / 轴向</div>
        <div><span class="s9-label">波束</span>变窄 / 全向压缩 / 电扫 / 垂直 / 沿轴</div>
        <div><span class="s9-label">边界</span>0.5–1λ · 等幅同相 · 移相 · 每倍 +3 dB</div>
      </div>
    </div>
    <div class="s9-aa-head-side">
      <div class="s9-aa-aperture">
        <div class="s9-aa-aperture-head">
          <span class="s9-aa-aperture-title s9-mono">APERTURE / 孔径示意</span>
          <span class="s9-aa-aperture-flag s9-mono">示意样本 · 非业务读数</span>
        </div>
        ${S9.aaAperture()}
        <div class="s9-aa-aperture-foot">
          <div class="s9-aa-afoot"><span class="s9-label">间距</span><b class="s9-mono">0.5–1λ</b></div>
          <div class="s9-aa-afoot"><span class="s9-label">馈电</span><b>等幅同相</b></div>
          <div class="s9-aa-afoot"><span class="s9-label">控相</span><b class="s9-mono">Δφ → 扫描</b></div>
        </div>
        <div class="s9-aa-aperture-cap">图形只表达原文里的排布与相位关系；单元数、偏转角与相位值不是产品读数。</div>
      </div>
    </div>
  </div>
  <div class="s9-aa-readouts" ${S9.attrI(2)}>
    ${S9.aaReadout(conceptCount, '条', '核心概念', '排列 → 叠加 → 增益 → 控相', 'ARRAY_CONCEPTS')}
    ${S9.aaReadout(typeCount, '型', '常见阵列', '八木堆叠 → 端射阵', 'ARRAY_TYPES')}
    ${S9.aaReadout(tipCount, '条', '设计要点', '间距 / 馈电 / 移相 / 堆叠', 'ARRAY_TIPS')}
    ${S9.aaReadout('+3', 'dB', '每倍增益', '单元数每翻一倍 · 需满足间距与同相馈电', '原文复述')}
  </div>`;

  const primer = `${F.panel('', '', `
    ${S9.aaHead(S9.AA_TEXT.primer, S9.AA_TEXT.primerMeta)}
    <p class="s9-aa-intro">${escText(S9.AA_TEXT.primerIntro)}</p>
    <div class="s9-aa-chain">${S9.AA_CONCEPTS.map(S9.aaConcept).join('')}</div>
    <div class="s9-aa-foot">${F.note('4 条全部来自 ham_web_core::antenna_array::ARRAY_CONCEPTS，顺序照录；「排列 / 叠加 / 增益 / 控相」只是扫读标签，不新增操作步骤。')}</div>
  `, { className: 's9-aa-primer', rawBody: true, attrs: `aria-label="01 原理链" ${S9.attrI(3)}`, tag: 'section' })}`;

  const atlas = `${F.panel('', '', `
    ${S9.aaHead(S9.AA_TEXT.atlas, S9.AA_TEXT.atlasMeta)}
    <p class="s9-aa-intro">${escText(S9.AA_TEXT.atlasIntro)}</p>
    <div class="s9-aa-types">${S9.AA_TYPES.map(S9.aaType).join('')}</div>
    <div class="s9-aa-foot">${F.note('5 条名称与说明来自 ham_web_core::antenna_array::ARRAY_TYPES，顺序照录。示意图只画原文点名的「上下 / 左右并列、垂直串联、电控相位、单元并排、轴向排列」与对应波束；没有新增型号、增益数字或适用场景。')}</div>
  `, { className: 's9-aa-atlas', rawBody: true, attrs: `aria-label="02 五型图谱" ${S9.attrI(4)}`, tag: 'section' })}`;

  const alignment = `${F.panel('', '', `
    ${S9.aaHead(S9.AA_TEXT.alignment, S9.AA_TEXT.alignmentMeta)}
    <p class="s9-aa-intro">${escText(S9.AA_TEXT.alignmentIntro)}</p>
    <div class="s9-aa-tips">${S9.AA_TIPS.map(S9.aaTip).join('')}</div>
    <div class="s9-aa-foot">${F.note('4 条全部来自 ham_web_core::antenna_array::ARRAY_TIPS，顺序照录。间距门、倍增梯与频段条是按原文复述的示意；具体设计值要以建模或实测为准，本页不提供计算。')}</div>
  `, { className: 's9-aa-alignment', rawBody: true, attrs: `aria-label="03 设计要点" ${S9.attrI(5)}`, tag: 'section' })}`;

  const after = `${F.panel('', '', `
    ${S9.aaHead(S9.AA_TEXT.after, S9.AA_TEXT.afterMeta)}
    <div class="s9-aa-after-body">
      <div class="s9-aa-after-cell">
        <div class="s9-aa-after-head"><span class="s9-aa-after-no s9-mono">01</span><span class="s9-aa-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-aa-after-figure"><span class="s9-aa-after-num">3</span><span class="s9-aa-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /antenna-array → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-aa-after-cell">
        <div class="s9-aa-after-head"><span class="s9-aa-after-no s9-mono">02</span><span class="s9-aa-after-flag s9-mono">静态登记 · 3 条</span></div>
        <div class="s9-aa-after-topics">${['天线型式', '天线极化', '天线建模'].map(t => F.tag(t)).join('')}</div>
        <h3>相关主题</h3>
        <p class="s9-note">3 条由 core::related::RELATED 登记；旧页同样展示 3 条。跳转后离开本页。</p>
      </div>
      <div class="s9-aa-after-cell">
        <div class="s9-aa-after-head"><span class="s9-aa-after-no s9-mono">03</span><span class="s9-aa-after-flag s9-mono">页面内</span></div>
        <h3>溯源</h3>
        <p class="s9-aa-source">本页没有溯源行。</p>
        <p class="s9-note">KnowledgePage 只挂页头与三个区块，未使用 ProvenanceNote；概念、型式与要点均为编译期常量。设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
  `, { className: 's9-aa-after', rawBody: true, attrs: `aria-label="04 页尾" ${S9.attrI(6)}`, tag: 'section' })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['4 条概念', '术语 + 说明逐字显示；没有折叠 / 详情层', '单测钉住'],
    ['5 种型式', '名称 + 排布图 + 波束图 + 说明；顺序照录', '单测钉住'],
    ['4 条要点', '全部显示；没有步骤编号或勾选状态', '原文照录'],
    ['孔径示意', '只表达单元、馈电、移相与主瓣；标「示意样本」', '呈现派生'],
    ['概念微图', '只表达排布、矢量和、倍增与相位差', '呈现派生'],
    ['型式图谱', '只表达原文排布与波束；不补型号或增益', '呈现派生'],
    ['间距门', '只画 0.5–1λ 与两侧定性；不补具体阈值', '不猜数值'],
    ['倍增梯', '0 / +3 / +6 / +9 dB 是按「每倍 +3 dB」的近似换算', '近似换算'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 3 条：天线型式 / 极化 / 建模', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 条目时回退中文；缩写不翻译', '译文层'],
    ['搜索 / 深链', '9 组 pairs + 4 条 tips + 1 条页面入口 = 14 条；页面不写 URL', '外壳能力'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') || n.includes('换算') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 条概念、5 种型式与 4 条要点都是编译期常量，图示是内联 SVG。', { tone: 'info' })}
      <div class="s9-aa-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-aa-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-aa-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-aa-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-aa-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右孔径（420px）；读数一行 4 格；01 四列链；02 每型三列（排布 / 正文 / 波束）；03 两列卡；04 三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1100），孔径整宽；读数一行；01 两列；02 排布图 120px + 正文，波束图落到正文下方；03 两列；04 三格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '读数 2×2；01 单列，箭头隐藏；02 每型单列（正文 → 排布 → 波束）；03 单列；04 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：4 张概念卡、5 型图谱、4 张要点卡与 3 格页尾；不折成第二套卡片，不横向滚。')}
    </div>
    <div class="s9-aa-layouts-foot">${F.note('旧页是三块等权文本，没有页头读数、图示与型式对照；新页仍只有一套信息结构（概念 → 型式 → 要点），窄屏只换列数，不换语义。')}</div>
  `, { className: 's9-aa-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-aa-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '标题「天线阵列与相控阵」/ 副标题「堆叠增益 · 波束成形 · 常见阵列」', 'shell.antenna-arrays-title · knowledge.stacking-gain-beamforming-common', F.badge('静态数据', 'accent')],
          [F.mono('页面签名'), 'PageSignature::Tools；只影响页面级过渡，本页仍是静态阅读页', 'crates/core/src/interaction.rs', F.badge('真实签名')],
          [F.mono('4 条概念'), '术语 + 说明（天线阵 / 阵列因子 / 增益叠加 / 波束成形）', 'ham_web_core::antenna_array::ARRAY_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('5 种型式'), '名称 + 说明（八木堆叠 / 共线阵 / 相控阵 / 宽边阵 / 端射阵）', 'ham_web_core::antenna_array::ARRAY_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('4 条要点'), '间距 / 馈电 / 移相 / 堆叠', 'ham_web_core::antenna_array::ARRAY_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('孔径与图示'), '单元、馈电、移相、主瓣 / 排布、波束 / 间距门、倍增梯', '本页按原文关系绘制', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/antenna-array → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可为空')],
          [F.mono('相关主题'), '天线型式 / 天线极化 / 天线建模 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '9 组 pairs + 4 条 tips + 1 条页面入口 = 14 条', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '22 条中文原文经 kt_tracked 挂知识库词典（en / es）', 'data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'crates/app/src/pages/antenna_array.rs', F.badge('无')],
          [F.mono('空态策略'), '三段常量恒非空；只有外壳块可为空', '页面分支', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('13 条原文（4 + 5 + 4，共 22 段字段）逐字来自 crates/core；孔径、微图、图谱与校准卡是呈现派生，不改写任何正文。')}
  `, { className: 's9-aa-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 三块等权文本，读者先读定义', '页头 + **相控阵孔径** + 4 项读数；先看到「单元 → 移相 → 主瓣」与 4 / 5 / 4 的结构'],
    ['概念', '两列术语表，4 条同权', '**01 原理链**：排列 → 叠加 → 增益 → 控相，每段一张微图与一条读法'],
    ['型式', '沿用概念网格的 5 张同权卡，只有一句说明', '**02 五型图谱**：排布图 / 原文 / 波束图三列对照；5 型一次可比'],
    ['要点', '4 条项目符号，没有量级', '**03 设计要点**：间距门 / 四路馈电 / 移相链 / 倍增梯四张校准卡'],
    ['扫读', '名称 + 一句说明', '每项多一条派生标签：读法 / 排布 / 波束 / 检查项；原文仍在'],
    ['页尾', '自测 3 题 + 相关主题 3 条；无溯源', '同一位置；明确「可空」与「本页没有溯源行」'],
    ['移动端', '三块单列长文，没有图示锚点', '单列仍保留孔径、四链、五型图谱与四卡；0 横向溢出'],
    ['数据', '同一份 core 常量', '逐字不变；新增图示都带「示意样本 · 非业务读数」或「原文复述」标注'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-aa-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-array-page-redesign.md §1.2、§8；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-aa-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-aa-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 孔径 + 读数）→ 01 原理链 → 02 五型图谱 → 03 设计要点 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.alert · F.mono'],
          ['差异清单', `本页 = ${conceptCount} 概念 + ${typeCount} 型式 + ${tipCount} 条要点 + 3 题自测 + 3 条相关主题；无搜索框 / 筛选 / 排序 / 收藏 / 导出 / 历史记录。`],
          ['相邻页面', '/antennas 天线型式；/polarization 天线极化；/antenna-modeling 天线建模；/feedline 匹配与馈线。本页只做阵列与相控阵速查。'],
          ['覆盖路由', '/antenna-array · 见 s9-console-page-coverage.md'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；产品签名 tools 只影响页面级过渡，不改变本页的静态阅读属性。')}
  `, { className: 's9-aa-familyref', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · TOOLS-SIG', '天线知识 · 静态速查 + 图示') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-aa-page" style="--aa-safe-left:33.33%;--aa-safe-right:66.67%">
    ${head}
    ${primer}
    ${atlas}
    ${alignment}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
