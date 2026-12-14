/* S9 CONSOLE · s9/src/pages/pg_grounding.js · 接地与防雷（/grounding）页面级板
   功能基线：crates/app/src/pages/grounding.rs（KnowledgePage + 4 个静态区块）
   + crates/core/src/grounding.rs::{GROUND_TYPES 5 对, GROUNDING_PRACTICE 4 对,
     SURGE_DEVICES 3 对, GROUNDING_TIPS 5 条}
   + 路由外壳追加的「自测 3 题」（/grounding → 安全，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 接地网总图）→ 5 项读数
        → 01 接地类型（参考 / 安全 / 拓扑三层 + 两条拓扑原则）
        → 02 接地做法（接地棒规格台 + 3 张做法卡）
        → 03 防雷器件（进户保护链 + 3 张器件卡）
        → 04 操作要点（S1–S5 检查线）→ 05 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   29 段原文（5 × 2 + 4 × 2 + 3 × 2 + 5）是 core 的逐字快照；
   分层、规格读数、进户链、字形与摘词只服务扫读，不新增数值、结论或施工步骤。
   真实口径与差异见 docs/design/modern/s9-grounding-page-redesign.md。 */

/* 五类接地：术语 / 说明逐字照录；layer / key / tone 是呈现分组与摘词。 */
S9.GND_TYPES = [
  {
    id: 'rf',
    no: 'T1',
    layer: 'ref',
    term: '射频接地 RF Ground',
    en: 'RF GROUND',
    key: '射频参考面 · 降共模电流',
    tone: 'blue',
    glyph: 'rf',
    text: '为天线系统提供射频参考面，降低共模电流与射频干扰。',
  },
  {
    id: 'safety',
    no: 'T2',
    layer: 'safe',
    term: '电源安全接地 Safety Ground',
    en: 'SAFETY GROUND',
    key: '金属外壳 → 保护地 · 防漏电触电',
    tone: 'green',
    glyph: 'safety',
    text: '设备金属外壳接保护地，防止漏电触电。',
  },
  {
    id: 'lightning',
    no: 'T3',
    layer: 'safe',
    term: '防雷接地 Lightning Ground',
    en: 'LIGHTNING GROUND',
    key: '雷击电流 → 大地',
    tone: 'red',
    glyph: 'lightning',
    text: '把雷击电流快速泄放至大地，保护设备与人身。',
  },
  {
    id: 'single',
    no: 'T4',
    layer: 'topo',
    term: '单点接地 Single-Point',
    en: 'SINGLE-POINT',
    key: '汇于一点 · 避免接地环路',
    tone: 'violet',
    glyph: 'single',
    text: '所有接地汇于一点，避免形成接地环路引入噪声 —— 这是低频噪声对策。',
  },
  {
    id: 'bonding',
    no: 'T5',
    layer: 'topo',
    term: '等电位连接 Bonding',
    en: 'BONDING',
    key: '电台 / 天调 / 屏蔽层 / 保护地 / 引下线 → 同一接地网',
    tone: 'accent',
    glyph: 'bonding',
    text: '把电台、天调、馈线屏蔽层、电源保护地、避雷引下线连成同一个接地网 —— 这是防雷对策。目的与「单点接地」不同：防雷要在雷击瞬间让所有导体电位一起抬升，而不是各自为政。两者不冲突：低频看拓扑，防雷看互联。',
  },
];

/* 三层分组：只重排呈现，组内保持 core 原序（射频 → 电源 → 防雷 → 单点 → 等电位）。 */
S9.GND_LAYERS = [
  { key: 'ref', name: '参考层', en: 'REFERENCE', tone: 'blue' },
  { key: 'safe', name: '安全层', en: 'SAFETY', tone: 'green' },
  { key: 'topo', name: '拓扑层', en: 'TOPOLOGY', tone: 'violet' },
];

/* 四种做法：原文逐字照录；specs 只从接地棒原句摘出数字，不新增或换算。 */
S9.GND_PRACTICE = [
  {
    id: 'rod',
    no: 'P1',
    name: '接地棒',
    en: 'GROUND ROD',
    glyph: 'rod',
    tone: 'gold',
    wide: true,
    key: '铜包钢 · 打深 2–3 m · 目标 < 10 Ω',
    specs: [
      { k: '打入深度', v: '2–3 m' },
      { k: 'NEC 最小', v: '≥ 8 ft ≈ 2.44 m' },
      { k: '目标电阻', v: '< 10 Ω' },
      { k: '单根 > 25 Ω', v: '加装第二根' },
      { k: '两棒间距', v: '≥ 6 ft ≈ 1.8 m' },
      { k: '进一步降低', v: '≥ 2 × 棒长' },
      { k: '等电位导体', v: '≥ #6 AWG ≈ 13.3 mm²' },
    ],
    text: '打入地下 2–3 米（NEC 要求至少 8 ft ≈ 2.44 m），铜包钢，电阻越低越好（最好 <10Ω）。按 NEC 250.53(A)(2)：单根棒对地电阻 >25Ω 时必须加装第二根，两棒间距 ≥6 ft（≈1.8 m）；若要进一步降低，棒间距应 ≥ 棒长的 2 倍。按 NEC 250.66，等电位连接导体建议不小于 #6 AWG 铜（≈13.3 mm²）。',
  },
  {
    id: 'grid',
    no: 'P2',
    name: '地网',
    en: 'GROUND GRID',
    glyph: 'grid',
    tone: 'gold',
    key: '多根并联 / 辐射埋设 → 降阻',
    text: '多根接地棒并联或辐射状埋设导线，进一步降低接地电阻。',
  },
  {
    id: 'bond',
    no: 'P3',
    name: '等电位连接',
    en: 'BONDING',
    glyph: 'bonding',
    tone: 'accent',
    key: '电台 / 天调 / 屏蔽层 / 电源负极 → 同一接地点',
    text: '把电台、天调、馈线屏蔽层、电源负极连到同一接地点。',
  },
  {
    id: 'wire',
    no: 'P4',
    name: '接地线',
    en: 'GROUND CONDUCTOR',
    glyph: 'wire',
    tone: 'blue',
    key: '短 · 粗 · 宽铜编织带',
    text: '尽量短而粗（宽铜编织带），避免长线在高频下变成电感。',
  },
];

/* 三种防雷器件：原文逐字照录；position / action / protect 只做字段化重排。 */
S9.GND_DEVICES = [
  {
    id: 'coax',
    no: 'D1',
    name: '同轴避雷器',
    en: 'COAX ARRESTER',
    glyph: 'coax',
    tone: 'blue',
    rows: [
      ['位置', '馈线进户处'],
      ['动作', '串接 · 浪涌泄放至接地'],
      ['保护', '收信机前端'],
    ],
    text: '串接在馈线进户处，把浪涌泄放至接地，保护收信机前端。',
  },
  {
    id: 'spd',
    no: 'D2',
    name: '浪涌保护器 SPD',
    en: 'SURGE PROTECTIVE DEVICE',
    glyph: 'spd',
    tone: 'gold',
    rows: [
      ['位置', '电源线'],
      ['动作', '抑制雷击 / 电网浪涌'],
      ['保护', '设备'],
    ],
    text: '用于电源线，抑制雷击或电网浪涌对设备的影响。',
  },
  {
    id: 'switch',
    no: 'D3',
    name: '接地开关',
    en: 'GROUNDING SWITCH',
    glyph: 'switch',
    tone: 'red',
    rows: [
      ['位置', '电台一侧'],
      ['平时', '接通天线正常通联'],
      ['雷雨', '断开馈线并短接到地'],
    ],
    text: '手动切换式避雷装置：平时接通天线正常通联，雷雨时把馈线从电台一侧断开并短接到地。',
  },
];

/* 五条操作要点：原文逐字照录；stage / en / key 是摘词。 */
S9.GND_TIPS = [
  {
    no: 'S1',
    stage: '雷雨前',
    en: 'BEFORE STORM',
    tone: 'red',
    key: '断开天线与电源 · 不在雷雨中操作',
    text: '雷雨来临前断开天线与电源，切勿在雷雨中操作或触摸设备。',
  },
  {
    no: 'S2',
    stage: '进户',
    en: 'ENTRY',
    tone: 'blue',
    key: '同轴避雷器就近接地 · 接地线越短越好',
    text: '馈线进户前加装同轴避雷器并就近接地，接地线越短越好。',
  },
  {
    no: 'S3',
    stage: '汇流',
    en: 'BONDING',
    tone: 'gold',
    key: '避雷接地 + 电源安全接地 → 同一接地系统',
    text: '避雷接地与电源安全接地最终应汇于同一接地系统，避免电位差。',
  },
  {
    no: 'S4',
    stage: '桅杆',
    en: 'MAST',
    tone: 'red',
    wide: true,
    warn: '不可独立接地',
    key: '避雷针可加 · 引下线必须等电位连接',
    text: '桅杆顶部可加装避雷针，但其引下线必须与电台接地、电源保护地做等电位连接（共用接地网），不可独立接地 —— 两个互相独立的接地在雷击时会产生数万伏电位差，经馈线与设备反击。',
  },
  {
    no: 'S5',
    stage: '户外',
    en: 'OUTDOOR',
    tone: 'gold',
    wide: true,
    key: '远离高树与电力线 · 倒塔坠落半径计入安全距离',
    text: '户外架设远离孤立高树与电力线；塔桅会感应并储存电荷，倒塔坠落半径要一并算进安全距离。',
  },
];

/* core::related::RELATED['/grounding'] 的三条目标（顺序即外壳展示顺序）。 */
S9.GND_RELATED = [
  { name: '射频安全', board: 'pg_safety' },
  { name: '天线架设', board: 'pg_antenna_installation' },
  { name: '射频干扰排查', board: 'pg_rfi' },
];

S9.GND_COUNT = {
  types: S9.GND_TYPES.length,
  layers: S9.GND_LAYERS.length,
  practice: S9.GND_PRACTICE.length,
  devices: S9.GND_DEVICES.length,
  tips: S9.GND_TIPS.length,
  strings:
    S9.GND_TYPES.length * 2
    + S9.GND_PRACTICE.length * 2
    + S9.GND_DEVICES.length * 2
    + S9.GND_TIPS.length,
  unique: new Set([
    ...S9.GND_TYPES.flatMap(t => [t.term, t.text]),
    ...S9.GND_PRACTICE.flatMap(p => [p.name, p.text]),
    ...S9.GND_DEVICES.flatMap(d => [d.name, d.text]),
    ...S9.GND_TIPS.map(t => t.text),
  ]).size,
  search: S9.GND_TYPES.length * 2 + S9.GND_PRACTICE.length * 2
    + S9.GND_DEVICES.length * 2 + S9.GND_TIPS.length,
  quiz: 3,
  related: S9.GND_RELATED.length,
  i18n: S9.GND_TYPES.length * 2 + S9.GND_PRACTICE.length * 2
    + S9.GND_DEVICES.length * 2 + S9.GND_TIPS.length,
};

S9.GND_TEXT = {
  kicker: 'ADVANCED / STATION GROUNDING',
  title: '接地与防雷',
  en: 'GROUNDING & LIGHTNING',
  sub: '射频接地 · 防雷接地 · 浪涌保护',
  types: '01 接地类型 / GROUND TYPES',
  practice: '02 接地做法 / PRACTICE',
  devices: '03 防雷器件 / SURGE DEVICES',
  tips: '04 操作要点 / OPERATING',
  after: '05 页尾 / AFTER',
};

/* ---------- 字形：只画对象，不标尺寸、电阻或电压 ---------- */
S9.gndGlyph = (kind) => {
  const open = '<svg class="s9-gnd-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    rf: '<path d="M4 20V9M8 20V6M12 20V9"/><path d="M14 12a4 4 0 0 1 0 6M17 9a8 8 0 0 1 0 12"/>',
    safety: '<path d="M9 3h6v5H9z"/><path d="M12 8v5M6 13h12v3H6z"/><path d="M12 16v5M8 21h8"/>',
    lightning: '<path d="M13 3L6 14h5l-1 7 8-12h-5z"/><path d="M4 21h16"/>',
    single: '<circle cx="12" cy="15" r="2"/><path d="M12 15L4 6M12 15l8-9M12 15V3"/><path d="M3 21h18"/>',
    bonding: '<path d="M3 14h18M6 14V6M12 14V4M18 14V6"/><path d="M4 20h16"/><circle cx="6" cy="18" r="1.4"/><circle cx="12" cy="17" r="1.4"/><circle cx="18" cy="18" r="1.4"/>',
    rod: '<path d="M12 3v14"/><path d="M9 17h6M7 20h10M9 23h6"/><path d="M8 6l4-3 4 3"/>',
    grid: '<path d="M6 10v8M12 8v10M18 10v8"/><path d="M4 18h16"/><path d="M6 18l-4 4M12 18l-4 4M18 18l4 4M12 18l4 4"/>',
    wire: '<path d="M3 8c3-3 6 3 9 0s6-3 9 0M3 16c3-3 6 3 9 0s6-3 9 0"/><path d="M4 12h16"/>',
    coax: '<rect x="7" y="4" width="10" height="7" rx="1.5"/><path d="M12 11v6M8 17h8M9 21h6M12 17v4"/>',
    spd: '<rect x="5" y="4" width="14" height="9" rx="1.5"/><path d="M12 13v4"/><path d="M9 17h6M9 21h6M8 8h8"/>',
    switch: '<path d="M4 8h6l8 8h2"/><circle cx="12" cy="12" r="2"/><path d="M4 20h16"/><path d="M19 5v6"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 页头接地网总图 ---------- */
S9.gndMap = () => `<div class="s9-gnd-map" role="group" aria-label="接地网示意：桅杆避雷针经引下线接至接地汇流排；天线经馈线与同轴避雷器接电台；电源经 SPD 接电台；电台、同轴避雷器与 SPD 都接至同一接地汇流排，汇流排经接地棒与地网入地。图只画相对位置与连接关系，示意非按比例。">
  <div class="s9-gnd-map-head"><span>接地网总图 / GROUNDING</span><span class="s9-mono">非按比例</span></div>
  <div class="s9-gnd-map-body">
    <svg class="s9-gnd-map-svg" viewBox="0 0 380 268" fill="none" aria-hidden="true" focusable="false">
      <path class="s9-gnd-soil" d="M8 214h364"/>
      <path class="s9-gnd-soil-hatch" d="M22 220l-6 8M46 220l-6 8M70 220l-6 8M94 220l-6 8M118 220l-6 8M142 220l-6 8M166 220l-6 8M190 220l-6 8M214 220l-6 8M238 220l-6 8M262 220l-6 8M286 220l-6 8M310 220l-6 8M334 220l-6 8M358 220l-6 8"/>
      <path class="s9-gnd-map-grid" d="M112 248h76M116 230l68 18M188 230l-68 18M112 248v8M150 248v14M188 248v8"/>
      <path class="s9-gnd-map-rod" d="M150 202v44"/>
      <path class="s9-gnd-map-earth" d="M141 250h18M144 256h12M147 262h6"/>
      <path class="s9-gnd-map-bus" d="M48 202h282"/>
      <path class="s9-gnd-map-bond" d="M60 208h252"/>
      <circle class="s9-gnd-map-node" cx="150" cy="202" r="3.6"/>
      <path class="s9-gnd-map-mast" d="M54 202V62M62 202V62M54 82l8 10M62 82l-8 10M54 112l8 10M62 112l-8 10M54 142l8 10M62 142l-8 10M54 172l8 10M62 172l-8 10"/>
      <path class="s9-gnd-map-base" d="M42 202h32M54 196l-10 6M62 196l10 6"/>
      <path class="s9-gnd-map-terminal" d="M58 62V42"/>
      <circle class="s9-gnd-map-tip" cx="58" cy="39" r="2.6"/>
      <path class="s9-gnd-map-bolt" d="M86 14l-9 17h7l-6 15 14-19h-7l5-13z"/>
      <path class="s9-gnd-map-down" d="M58 42v160"/>
      <path class="s9-gnd-map-boom" d="M62 70h66"/>
      <path class="s9-gnd-map-elements" d="M82 60v20M100 56v28M118 62v16"/>
      <circle class="s9-gnd-map-antenna-tip" cx="128" cy="70" r="2.2"/>
      <path class="s9-gnd-map-rf" d="M134 56a18 18 0 0 1 0 28M142 50a26 26 0 0 1 0 40"/>
      <path class="s9-gnd-map-feed" d="M128 70v42h28"/>
      <rect class="s9-gnd-map-box" x="156" y="104" width="30" height="16" rx="2"/>
      <path class="s9-gnd-map-drain" d="M171 120v82"/>
      <path class="s9-gnd-map-feed" d="M186 112h26"/>
      <rect class="s9-gnd-map-box" x="212" y="95" width="58" height="34" rx="3"/>
      <path class="s9-gnd-map-face" d="M220 103h30M220 111h20M220 119h14"/>
      <path class="s9-gnd-map-drain" d="M241 129v73"/>
      <path class="s9-gnd-map-power" d="M338 112h-20"/>
      <rect class="s9-gnd-map-box" x="288" y="104" width="30" height="16" rx="2"/>
      <path class="s9-gnd-map-drain" d="M303 120v82"/>
      <path class="s9-gnd-map-power" d="M270 112h18"/>
    </svg>
    <span class="s9-gnd-pin s9-mono" data-tone="red" style="left: 13.4%; top: 12.7%" aria-hidden="true">1</span>
    <span class="s9-gnd-pin s9-mono" data-tone="blue" style="left: 25.2%; top: 24.2%" aria-hidden="true">2</span>
    <span class="s9-gnd-pin s9-mono" data-tone="blue" style="left: 43.6%; top: 39.9%" aria-hidden="true">3</span>
    <span class="s9-gnd-pin s9-mono" data-tone="green" style="left: 62.4%; top: 39.9%" aria-hidden="true">4</span>
    <span class="s9-gnd-pin s9-mono" data-tone="gold" style="left: 78.4%; top: 39.9%" aria-hidden="true">5</span>
    <span class="s9-gnd-pin s9-mono" data-tone="accent" style="left: 28.9%; top: 75.4%" aria-hidden="true">6</span>
    <span class="s9-gnd-pin s9-mono" data-tone="gold" style="left: 38.2%; top: 90.3%" aria-hidden="true">7</span>
    <div class="s9-gnd-map-legend" role="list" aria-label="接地网总图图例">
      <span role="listitem" data-tone="red"><b class="s9-mono">1</b>避雷针 / 引下线</span>
      <span role="listitem" data-tone="blue"><b class="s9-mono">2</b>天线 / 馈线</span>
      <span role="listitem" data-tone="blue"><b class="s9-mono">3</b>同轴避雷器</span>
      <span role="listitem" data-tone="green"><b class="s9-mono">4</b>电台</span>
      <span role="listitem" data-tone="gold"><b class="s9-mono">5</b>SPD / 电源</span>
      <span role="listitem" data-tone="accent"><b class="s9-mono">6</b>接地汇流排 · 等电位</span>
      <span role="listitem" data-tone="gold"><b class="s9-mono">7</b>接地棒 / 地网</span>
    </div>
  </div>
  <p class="s9-gnd-map-note">只画相对位置与连接关系；不标接地电阻、线径、埋深或安全距离。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 01 类型卡 ---------- */
S9.gndType = (t) => `<article class="s9-gnd-type" data-tone="${t.tone}" id="gnd-type-${t.id}">
  <div class="s9-gnd-type-head">
    <span class="s9-gnd-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-gnd-type-en s9-mono">${escText(t.en)}</span>
    <span class="s9-gnd-type-glyph">${S9.gndGlyph(t.glyph)}</span>
  </div>
  <h4>${escText(t.term)}</h4>
  <p class="s9-gnd-type-key">${escText(t.key)}</p>
  <p class="s9-gnd-type-text">${escText(t.text)}</p>
</article>`;

/* ---------- 01 两条拓扑原则 ---------- */
S9.gndTopo = () => `<div class="s9-gnd-topo" role="group" aria-label="两条拓扑原则：单点接地是低频噪声对策，等电位连接是防雷对策；两者不冲突，低频看拓扑，防雷看互联。">
  <div class="s9-gnd-topo-cell" data-tone="violet">
    <div class="s9-gnd-topo-head"><span class="s9-gnd-no s9-mono" aria-hidden="true">T4</span><b>单点接地</b><span class="s9-mono">LOW-FREQUENCY</span></div>
    <p class="s9-gnd-topo-key">低频噪声对策</p>
    <p class="s9-gnd-topo-text">所有接地汇于一点，避免形成接地环路。</p>
  </div>
  <div class="s9-gnd-topo-cell" data-tone="accent">
    <div class="s9-gnd-topo-head"><span class="s9-gnd-no s9-mono" aria-hidden="true">T5</span><b>等电位连接</b><span class="s9-mono">LIGHTNING</span></div>
    <p class="s9-gnd-topo-key">防雷对策</p>
    <p class="s9-gnd-topo-text">所有导体连成同一个接地网，雷击瞬间一起抬升。</p>
  </div>
  <div class="s9-gnd-topo-verdict">
    <span class="s9-gnd-topo-verdict-tag s9-mono">不冲突</span>
    <p>两者不冲突：<b>低频看拓扑，防雷看互联。</b></p>
  </div>
</div>`;

/* ---------- 02 做法卡 ---------- */
S9.gndSpecs = (items) => `<dl class="s9-gnd-specs" aria-label="接地棒原文给出的规格读数">${items.map(s => `<div class="s9-gnd-spec"><dt>${escText(s.k)}</dt><dd class="s9-mono">${escText(s.v)}</dd></div>`).join('')}</dl>`;

S9.gndPractice = (p) => `<article class="s9-gnd-practice${p.wide ? ' s9-gnd-practice--wide' : ''}" data-tone="${p.tone}" id="gnd-practice-${p.id}">
  <div class="s9-gnd-practice-head">
    <span class="s9-gnd-no s9-mono" aria-hidden="true">${p.no}</span>
    <span class="s9-gnd-practice-glyph">${S9.gndGlyph(p.glyph)}</span>
    <span class="s9-gnd-practice-en s9-mono">${escText(p.en)}</span>
  </div>
  <h4>${escText(p.name)}</h4>
  <p class="s9-gnd-practice-key">${escText(p.key)}</p>
  ${p.specs ? S9.gndSpecs(p.specs) : ''}
  <p class="s9-gnd-practice-text">${escText(p.text)}</p>
</article>`;

/* ---------- 03 进户保护链 ---------- */
S9.gndChain = () => `<div class="s9-gnd-chain" role="group" aria-label="进户保护链：天线经馈线与同轴避雷器接电台；市电经 SPD 接电台；雷雨时接地开关把馈线从电台一侧断开并短接到地。">
  <div class="s9-gnd-chain-head"><span class="s9-mono">ENTRY PATH</span><b>进户保护链</b><span class="s9-mono">3 条路径 · 汇于同一接地</span></div>
  <div class="s9-gnd-chain-rows">
    <div class="s9-gnd-chain-row" data-tone="blue">
      <span class="s9-gnd-chain-tag s9-mono">RF</span>
      <span class="s9-gnd-chain-node">天线</span><i aria-hidden="true">→</i>
      <span class="s9-gnd-chain-node">馈线</span><i aria-hidden="true">→</i>
      <span class="s9-gnd-chain-node s9-gnd-chain-node--key">同轴避雷器</span><i aria-hidden="true">→</i>
      <span class="s9-gnd-chain-node">电台</span>
      <span class="s9-gnd-chain-away">↓ 泄放至接地</span>
    </div>
    <div class="s9-gnd-chain-row" data-tone="gold">
      <span class="s9-gnd-chain-tag s9-mono">AC</span>
      <span class="s9-gnd-chain-node">市电</span><i aria-hidden="true">→</i>
      <span class="s9-gnd-chain-node s9-gnd-chain-node--key">SPD</span><i aria-hidden="true">→</i>
      <span class="s9-gnd-chain-node">电台</span>
      <span class="s9-gnd-chain-away">↓ 抑制浪涌</span>
    </div>
    <div class="s9-gnd-chain-row" data-tone="red">
      <span class="s9-gnd-chain-tag s9-mono">MAN</span>
      <span class="s9-gnd-chain-node">天线</span><i aria-hidden="true">→</i>
      <span class="s9-gnd-chain-node s9-gnd-chain-node--key">接地开关</span><i aria-hidden="true">→</i>
      <span class="s9-gnd-chain-node">地</span>
      <span class="s9-gnd-chain-away">雷雨时断开电台一侧</span>
    </div>
  </div>
  <p class="s9-gnd-chain-note">三条路径都只是把浪涌或雷击电流引向接地；链上的器件位置与动作来自 03 原文，不表示先后施工顺序。</p>
</div>`;

/* ---------- 03 器件卡 ---------- */
S9.gndDevice = (d) => `<article class="s9-gnd-device" data-tone="${d.tone}" id="gnd-device-${d.id}">
  <div class="s9-gnd-device-head">
    <span class="s9-gnd-no s9-mono" aria-hidden="true">${d.no}</span>
    <span class="s9-gnd-device-glyph">${S9.gndGlyph(d.glyph)}</span>
    <span class="s9-gnd-device-en s9-mono">${escText(d.en)}</span>
  </div>
  <h4>${escText(d.name)}</h4>
  <dl class="s9-gnd-device-rows">${d.rows.map(([k, v]) => `<div><dt>${escText(k)}</dt><dd>${escText(v)}</dd></div>`).join('')}</dl>
  <p class="s9-gnd-device-text">${escText(d.text)}</p>
</article>`;

/* ---------- 04 要点卡 ---------- */
S9.gndTip = (t) => `<article class="s9-gnd-tip${t.wide ? ' s9-gnd-tip--wide' : ''}" data-tone="${t.tone}" id="gnd-tip-${t.no.toLowerCase()}">
  <div class="s9-gnd-tip-head">
    <span class="s9-gnd-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-gnd-tip-stage">${escText(t.stage)}</span>
    <span class="s9-gnd-tip-en s9-mono">${escText(t.en)}</span>
  </div>
  <div class="s9-gnd-tip-key-row"><p class="s9-gnd-tip-key">${escText(t.key)}</p>${t.warn ? `<span class="s9-gnd-tip-warn">${escText(t.warn)}</span>` : ''}</div>
  <p class="s9-gnd-tip-text">${escText(t.text)}</p>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_grounding = () => {
  const C = S9.GND_COUNT;
  const contract = S9.routeDataContract('/grounding', 'advanced');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-gnd-head" ${S9.attrI(1)}>
    <div class="s9-gnd-head-main">
      <span class="s9-gnd-kicker s9-mono">${S9.GND_TEXT.kicker}</span>
      <div class="s9-gnd-title-row">
        <h2 class="s9-h s9-gnd-title">${S9.GND_TEXT.title}</h2>
        <span class="s9-gnd-title-en s9-mono">${S9.GND_TEXT.en}</span>
        <span class="s9-gnd-count s9-mono">${C.types} 类接地 · ${C.practice} 种做法 · ${C.devices} 种防雷器件 · ${C.tips} 条操作要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-gnd-sub">${S9.GND_TEXT.sub}</p>
      <p class="s9-gnd-intro">先按「参考 / 安全 / 拓扑」分清五类接地，再沿进户路径看四种做法与三种器件，最后过五条雷雨操作要点。本页只做速查：不算接地电阻、不选线径、不替代施工与法规要求。</p>
      <div class="s9-gnd-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-gnd-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>分类型</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">B</b>看做法</span>
        <span role="listitem" data-tone="red"><b class="s9-mono">C</b>装器件</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">D</b>守要点</span>
      </div>
      <div class="s9-gnd-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-gnd-bound"><span class="s9-mono">SCOPE</span>本页只做接地与防雷速查；辐射防护属于 <a href="#/pg_safety" data-act="go" data-board="pg_safety">/safety</a>，干扰排查属于 <a href="#/pg_rfi" data-act="go" data-board="pg_rfi">/rfi</a>，架设施工属于 <a href="#/pg_antenna_installation" data-act="go" data-board="pg_antenna_installation">/antenna-installation</a>。</p>
    </div>
    <div class="s9-gnd-head-side">${S9.gndMap()}</div>
  </div>`;

  /* ---------- 5 项读数 ---------- */
  const readout = `<div class="s9-gnd-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('gnd', C.types, '类', '接地类型', '参考 1 · 安全 2 · 拓扑 2', 'blue')}
    ${F.readoutCard('gnd', C.practice, '种', '接地做法', '棒 / 网 / 等电位 / 线', 'gold')}
    ${F.readoutCard('gnd', C.devices, '种', '防雷器件', '馈线 / 电源 / 手动', 'red')}
    ${F.readoutCard('gnd', C.tips, '条', '操作要点', '雷雨前 → 进户 → 汇流 → 桅杆 → 户外', 'green')}
    ${F.readoutCard('gnd', C.strings, '段', '原文', `5×2 + 4×2 + 3×2 + 5`, 'violet')}
  </div>`;

  /* ---------- 01 接地类型 ---------- */
  const layer = (L) => {
    const cards = S9.GND_TYPES.filter(t => t.layer === L.key);
    return `<div class="s9-gnd-layer" data-tone="${L.tone}">
      <div class="s9-gnd-layer-label"><b>${L.name}</b><span class="s9-mono">${L.en}</span><i>${cards.length} 类</i></div>
      <div class="s9-gnd-layer-cards${cards.length === 1 ? ' s9-gnd-layer-cards--solo' : ''}">${cards.map(S9.gndType).join('')}</div>
    </div>`;
  };

  const types = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="gnd-types-h">接地类型：射频接地、电源安全接地、防雷接地、单点接地与等电位连接</h3>
      <p class="s9-gnd-intro-p">五类先按作用分三层：参考层只有射频接地；安全层是电源安全接地与防雷接地；拓扑层是单点接地与等电位连接。分层只服务扫读，原文顺序与整句不变。</p>
      <div class="s9-gnd-layers">${S9.GND_LAYERS.map(layer).join('')}</div>
      ${S9.gndTopo()}
      <div class="s9-gnd-foot">${F.note(`${C.types} 条术语与说明逐字照录 ham_web_core::grounding::GROUND_TYPES；层名、T1–T5、key 与拓扑对照条是呈现派生。T4 / T5 的整句仍在各自卡内，对照条只摘词。`)}</div>
    `, { className: 's9-gnd-types-panel', attrs: `aria-labelledby="gnd-types-h" ${S9.attrI(3)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.GND_TEXT.types, `${C.types} 类 · 参考 / 安全 / 拓扑 · 原文照录`) })}`;

  /* ---------- 02 接地做法 ---------- */
  const practice = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="gnd-practice-h">接地做法：接地棒、地网、等电位连接与接地线</h3>
      <p class="s9-gnd-intro-p">四种做法都在回答「怎么把电流送进大地」：棒要打深、网要多点并联、等电位要把设备连到一起、接地线要短而粗。四者是并列做法，不是施工顺序；接地棒的规格读数只从 P1 原句摘出。</p>
      <div class="s9-gnd-practices">${S9.GND_PRACTICE.map(S9.gndPractice).join('')}</div>
      <div class="s9-gnd-foot">${F.note(`${C.practice} 条做法逐字照录 ham_web_core::grounding::GROUNDING_PRACTICE；规格读数、P1–P4 与字形是呈现派生。读数只复述 P1 原文给出的 2–3 m / 8 ft / 25 Ω / 6 ft / 棒长 2 倍 / #6 AWG，不新增土壤电阻率、线径选择或施工步骤。`)}</div>
    `, { className: 's9-gnd-practice-panel', attrs: `aria-labelledby="gnd-practice-h" ${S9.attrI(4)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.GND_TEXT.practice, `${C.practice} 种 · 棒 / 网 / 等电位 / 线 · 原文照录`) })}`;

  /* ---------- 03 防雷器件 ---------- */
  const devices = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="gnd-devices-h">防雷器件：同轴避雷器、浪涌保护器 SPD 与接地开关</h3>
      <p class="s9-gnd-intro-p">三种器件分别守在三条路径上：馈线进户处串同轴避雷器，电源线接 SPD，电台一侧用接地开关手动切换。进户链只重排原文给出的位置与动作，不表示先后施工顺序。</p>
      ${S9.gndChain()}
      <div class="s9-gnd-devices">${S9.GND_DEVICES.map(S9.gndDevice).join('')}</div>
      <div class="s9-gnd-foot">${F.note(`${C.devices} 种器件逐字照录 ham_web_core::grounding::SURGE_DEVICES；位置 / 动作 / 保护、D1–D3、进户链与字形是呈现派生。本页不写器件型号、通流容量、插入损耗或安装间距。`)}</div>
    `, { className: 's9-gnd-devices-panel', attrs: `aria-labelledby="gnd-devices-h" ${S9.attrI(5)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.GND_TEXT.devices, `${C.devices} 种 · 馈线 / 电源 / 手动 · 原文照录`) })}`;

  /* ---------- 04 操作要点 ---------- */
  const tips = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="gnd-tips-h">防雷操作要点：雷雨前、进户、汇流、桅杆与户外</h3>
      <p class="s9-gnd-intro-p">五条按现场顺序排成一条检查线：雷雨前先断开，进户处就近接地，汇流到同一接地系统，桅杆引下线必须等电位连接，最后是户外架设与倒塔半径。S4 / S5 通栏，其余三条并排。</p>
      <div class="s9-gnd-tips">${S9.GND_TIPS.map(S9.gndTip).join('')}</div>
      <div class="s9-gnd-foot">${F.note(`${C.tips} 条逐字照录 ham_web_core::grounding::GROUNDING_TIPS；阶段名、S1–S5、key 与「不可独立接地」标记是摘词。S1–S5 是版式编号，不是执行步骤；本页不给检查表、施工顺序或合规判定。`)}</div>
    `, { className: 's9-gnd-tips-panel', attrs: `aria-labelledby="gnd-tips-h" ${S9.attrI(6)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.GND_TEXT.tips, `${C.tips} 条 · S1–S5 · 原文照录`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="gnd-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
      <div class="s9-gnd-after-body">
        <div class="s9-gnd-after-cell">
          <div class="s9-gnd-after-head"><span class="s9-gnd-after-no s9-mono">01</span><span class="s9-gnd-after-flag s9-mono">题库驱动 · 可空</span></div>
          <div class="s9-gnd-after-figure"><span class="s9-gnd-after-num s9-mono">${C.quiz}</span><span class="s9-gnd-after-unit s9-mono">题</span></div>
          <h4>自测</h4>
          <p class="s9-note">按 /grounding → 安全 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
        </div>
        <div class="s9-gnd-after-cell">
          <div class="s9-gnd-after-head"><span class="s9-gnd-after-no s9-mono">02</span><span class="s9-gnd-after-flag s9-mono">静态登记</span></div>
          <div class="s9-gnd-after-figure"><span class="s9-gnd-after-num s9-mono">${C.related}</span><span class="s9-gnd-after-unit s9-mono">条</span></div>
          <h4>相关主题</h4>
          <div class="s9-gnd-after-topics">${S9.GND_RELATED.map(t => F.tag(t.name)).join('')}</div>
          <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
        </div>
        <div class="s9-gnd-after-cell">
          <div class="s9-gnd-after-head"><span class="s9-gnd-after-no s9-mono">03</span><span class="s9-gnd-after-flag s9-mono">未挂载</span></div>
          <div class="s9-gnd-after-figure"><span class="s9-gnd-after-num s9-mono">—</span><span class="s9-gnd-after-unit s9-mono">无</span></div>
          <h4>溯源</h4>
          <p class="s9-note">GroundingPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
        </div>
      </div>
      <div class="s9-gnd-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
    `, { className: 's9-gnd-after', attrs: `aria-labelledby="gnd-after-h" ${S9.attrI(7)}`, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead(S9.GND_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['5 类接地', '3 层 × 5 张卡：T1–T5 / 术语 / 说明 / 摘词', '原文照录'],
    ['4 种做法', 'P1 规格台通栏 + P2–P4 三卡', '原文照录'],
    ['3 种器件', '进户链 3 行 + D1–D3 三卡', '原文照录'],
    ['5 条要点', 'S1–S5 检查线，S4 / S5 通栏', '原文照录'],
    ['29 段原文', '5×2 + 4×2 + 3×2 + 5，全部上页', '原文照录'],
    ['页头总图', '桅杆 / 馈线 / 同轴避雷器 / 电台 / SPD / 汇流排 / 接地棒', '示意样本'],
    ['图例 1–7', '只标对象与位置，不标数值', '呈现派生'],
    ['接地棒规格', '2–3 m / 8 ft / 25 Ω / 6 ft / 2× 棒长 / #6 AWG', '原文摘出'],
    ['拓扑对照', '单点 = 低频噪声对策；等电位 = 防雷对策', '摘词'],
    ['进户链', 'RF / AC / MAN 三条路径 + 汇于同一接地', '呈现派生'],
    ['页尾自测', '/grounding → 安全，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'GroundingPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '29 条：5 类型 + 4 做法 + 3 器件 + 5 要点', '外壳能力'],
    ['译文缺失', '29 段均有 en / es；NEC 与型号按原文', '译文层'],
    ['窄屏', '单列重排，总图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') || n.includes('样本') || n.includes('摘词') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：5 类接地、4 种做法、3 种器件与 5 条要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-gnd-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-gnd-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-gnd-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-gnd-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
      <div class="s9-gnd-layouts">
        ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 总图；5 项读数一行；01 三层（标签 104px + 2 列卡）+ 拓扑对照三格；02 接地棒通栏 + 3 卡；03 进户链 + 3 卡；04 三列 + S4 / S5 通栏；05 三格页尾。')}
        ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，总图整宽且 ≤ 460px；5 项读数一行；01 层标签变横条，卡保持两列；02 / 03 / 04 两列，接地棒与 S4 / S5 通栏；05 三格（≤ 900 单列）。')}
        ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2 + 1；总图图例两列；01 单列，层标签横条；02 / 03 / 04 单列；05 单列；长句换行不截断。')}
        ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 29 段原文；总图与图例按容器缩放，读数两格，页面无横向滚动。')}
      </div>
      <div class="s9-gnd-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
    `, { className: 's9-gnd-layouts-panel', bodyClassName: 's9-stack', head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-gnd-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /grounding · 标题 接地与防雷 · 分组 advanced · 图标 zap · 签名 Read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('接地类型'), `${C.types} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::grounding::GROUND_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('接地做法'), `${C.practice} 条 × 2 字段：名称 / 说明（逐字）`, 'ham_web_core::grounding::GROUNDING_PRACTICE', F.badge('静态数据', 'accent')],
          [F.mono('防雷器件'), `${C.devices} 条 × 2 字段：名称 / 说明（逐字）`, 'ham_web_core::grounding::SURGE_DEVICES', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${C.tips} 条（逐字）`, 'ham_web_core::grounding::GROUNDING_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '接地类型 / 接地做法 / 防雷器件 / 防雷操作要点', 'grounding.rs 字面量作为键（en/es 词典未登记，回退中文）', F.badge('字面量键')],
          [F.mono('页面头计数'), `${C.types} 类 · ${C.practice} 种 · ${C.devices} 种 · ${C.tips} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('接地网总图'), '桅杆 / 引下线 / 馈线 / 同轴避雷器 / 电台 / SPD / 汇流排 / 接地棒 / 地网', '按 T1–T5 与 P1–P4 原文画位置；不标数值', F.badge('示意样本')],
          [F.mono('接地棒规格'), '2–3 m / ≥8 ft≈2.44 m / <10 Ω / >25 Ω→第二根 / ≥6 ft≈1.8 m / ≥2×棒长 / ≥#6 AWG≈13.3 mm²', 'P1 原文摘出；不新增或换算', F.badge('原文摘出')],
          [F.mono('拓扑对照'), '单点 = 低频噪声对策；等电位 = 防雷对策；两者不冲突', 'T4 / T5 原文摘词与重组', F.badge('摘词')],
          [F.mono('进户保护链'), 'RF：天线 → 同轴避雷器 → 电台；AC：市电 → SPD → 电台；MAN：天线 → 接地开关 → 地', 'D1–D3 位置与动作的呈现派生', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/grounding → 安全，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：射频安全 · 天线架设 · 射频干扰排查`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：5 类型 + 4 做法 + 3 器件 + 5 要点`, 'core::search::pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 段：grounding.json 29 键`, 'data/knowledge-i18n/{en,es}', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（grounding_data_populated）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('未渲染常量'), 'ground_wave::GROUND_TYPES（9 种）与 nec::ground_material 属于 /tools 与 /nec；本页不引入', 'ground_wave/mod.rs · nec/ground_material.rs', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.types} × 2 + ${C.practice} × 2 + ${C.devices} × 2 + ${C.tips} = ${C.strings}；${C.unique} 个唯一字符串。分层、T1–T5 / P1–P4 / D1–D3 / S1–S5、规格读数、进户链、拓扑对照与字形都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题以中文原文作为键，en / es 词典未登记时回退中文，设计板的英文小标（GROUND TYPES / PRACTICE / SURGE DEVICES / OPERATING）只是设计标注。')}
  `, { className: 's9-gnd-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 第一条概念', '页头身份 + **接地网总图** + 5 项读数 + 四步读法'],
    ['结构', '四块同构卡片平铺', '**01 类型 → 02 做法 → 03 器件 → 04 要点 → 05 页尾**'],
    ['编号', '区块标题前的两位编号由 CSS counter 生成', '**01–05 与读法一一对应**，不再依赖自动编号'],
    ['类型', '两列定义列表，五条等权', '**参考 / 安全 / 拓扑三层** + 5 张卡 + 拓扑对照条'],
    ['做法', '四条定义行，接地棒的 NEC 细节埋在长句里', '**P1 规格台**（7 个原文读数）+ P2–P4 三卡，长句仍保留'],
    ['器件', '三条定义行，位置与动作不突出', '**RF / AC / MAN 进户保护链** + D1–D3 三卡'],
    ['要点', '5 条无序列表', '**S1–S5 检查线**：S4 带「不可独立接地」警示，S4 / S5 通栏'],
    ['页头', '没有页面规模读数', '**5 项读数**：类型 / 做法 / 器件 / 要点 / 段数'],
    ['手机', '定义列表纵向堆叠', '单列卡片；总图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页定义列表', '**接地网 / 汇流排 / 接地棒 / 进户链**语言；全部带「示意」口径'],
    ['能力', '29 段原文', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
    ['边界', '不引用邻页数据', '总图只画本页 T1–T5 / P1–P4 / D1–D3；不引入 /tools 的地网计算与 /nec 的土壤参数'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-gnd-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-grounding-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-gnd-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-gnd-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 总图 + 读法）→ 规模读数 → 01 类型 → 02 做法 → 03 器件 → 04 要点 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.types} 条 × 2 字段 + ${C.practice} 条 × 2 字段 + ${C.devices} 条 × 2 字段 + ${C.tips} 条要点 + 接地网总图 + 接地棒规格台 + 进户保护链；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/safety 射频安全；/rfi 射频干扰排查；/noise 接收环境与噪声；/antenna-installation 天线架设；/tools 地网与损耗计算；/nec 土壤与地网参数。'],
          ['覆盖路由', '/grounding · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-gnd-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ADVANCED', 'advanced 族 · 静态速查 + 安全页') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-gnd-page">
    ${head}
    ${readout}
    ${types}
    ${practice}
    ${devices}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
