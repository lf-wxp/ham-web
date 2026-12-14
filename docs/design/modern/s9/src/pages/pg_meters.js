/* S9 CONSOLE · s9/src/pages/pg_meters.js · 测量仪表（/meters）页面级板
   功能基线：crates/app/src/pages/meters.rs
   + crates/core/src/meters.rs::METERS（9 行 × 3 字段：仪表 / 测量对象 / 用途）
   + 路由外壳追加的「自测 3 题」（/meters → 基础）与「相关主题」3 条。
   版面：页头（身份 + 仪表台九槽 + 4 项读数 + 三步读法）
        → 01 台面（A 电与场 2 / B 功率与匹配 4 / C 波形与频谱 3，九张表面）
        → 02 选表盘（17 项「量 → 表」）→ 03 页尾（自测 / 相关 / 溯源）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   9 行 × 3 字段都是 core 的逐字快照；三族分组、17 项拆分、九张表面、
   短名与读数顺序只服务扫读，原文整句仍在每张卡里。页面没有输入、判分、
   筛选、详情、计算或存储。真实口径与差异见
   docs/design/modern/s9-meters-page-redesign.md。 */

/* 三族只按「测量对象」列归：组内顺序照 core 行序，不重排原文。 */
S9.MTR_FAMILIES = [
  {
    key: 'electric',
    letter: 'A',
    tone: 'blue',
    name: '电与场',
    en: 'ELECTRIC & FIELD',
    hint: '电压 / 电流 / 电阻 / 通断 / 电场强度',
  },
  {
    key: 'power',
    letter: 'B',
    tone: 'gold',
    name: '功率与匹配',
    en: 'POWER & MATCH',
    hint: '驻波比 / 正向与反向功率 / 发射功率 / 阻抗 / 驻波 / 谐振频率 / 吸收功率',
  },
  {
    key: 'wave',
    letter: 'C',
    tone: 'green',
    name: '波形与频谱',
    en: 'WAVE & SPECTRUM',
    hint: '频率 / 波形 / 幅度 / 周期 / 频谱',
  },
];

/* crates/core/src/meters.rs::METERS（9 条：仪表 / 测量对象 / 用途逐字照录）。
   face 是表面示意的键，short 只去掉原文括注（驻波表（SWR 表）→ 驻波表），
   en 只作仪器微标签；targets 只把「测量对象」按 " / " 拆成 chip。 */
S9.MTR_UNITS = [
  {
    no: '01',
    id: 'dmm',
    family: 'electric',
    tone: 'blue',
    face: 'dmm',
    short: '万用表',
    name: '万用表',
    en: 'DMM',
    targetText: '电压 / 电流 / 电阻 / 通断',
    use: '最基础仪表，检修与调试必备，可测交直流电压、电阻、电流。',
  },
  {
    no: '02',
    id: 'swr',
    family: 'power',
    tone: 'gold',
    face: 'swr',
    short: '驻波表',
    name: '驻波表（SWR 表）',
    en: 'SWR METER',
    targetText: '驻波比 / 正向与反向功率',
    use: '串接在电台与天线之间，检测天线系统匹配情况。',
  },
  {
    no: '03',
    id: 'pwr',
    family: 'power',
    tone: 'accent',
    face: 'power',
    short: '功率计',
    name: '功率计',
    en: 'POWER METER',
    targetText: '发射功率',
    use: '测量发射机实际输出功率，常与驻波表合一。',
  },
  {
    no: '04',
    id: 'ant',
    family: 'power',
    tone: 'green',
    face: 'analyzer',
    short: '天线分析仪',
    name: '天线分析仪',
    en: 'ANTENNA ANALYZER',
    targetText: '阻抗 / 驻波 / 谐振频率',
    use: '扫频测量天线谐振点与阻抗，调天线利器。',
  },
  {
    no: '05',
    id: 'field',
    family: 'electric',
    tone: 'violet',
    face: 'field',
    short: '场强仪',
    name: '场强仪',
    en: 'FIELD METER',
    targetText: '电场强度',
    use: '测量某处信号场强，用于评估辐射与天线方向图。',
  },
  {
    no: '06',
    id: 'freq',
    family: 'wave',
    tone: 'blue',
    face: 'counter',
    short: '频率计',
    name: '频率计',
    en: 'FREQUENCY COUNTER',
    targetText: '频率',
    use: '精确测量信号频率，校准发射机。',
  },
  {
    no: '07',
    id: 'scope',
    family: 'wave',
    tone: 'green',
    face: 'scope',
    short: '示波器',
    name: '示波器',
    en: 'OSCILLOSCOPE',
    targetText: '波形 / 幅度 / 周期',
    use: '观察信号波形，分析放大、调制与失真。',
  },
  {
    no: '08',
    id: 'load',
    family: 'power',
    tone: 'violet',
    face: 'load',
    short: '假负载',
    name: '假负载',
    en: 'DUMMY LOAD',
    targetText: '吸收功率',
    use: '替代天线的纯阻性负载，调机不发信号时使用，避免干扰。',
  },
  {
    no: '09',
    id: 'spec',
    family: 'wave',
    tone: 'violet',
    face: 'spectrum',
    short: '频谱分析仪',
    name: '频谱分析仪',
    en: 'SPECTRUM ANALYZER',
    targetText: '频谱',
    use: '观察信号的频谱分布，分析杂散与谐波。',
  },
].map(u => ({ ...u, targets: u.targetText.split(' / ') }));

/* 17 项「量 → 表」= 9 行「测量对象」按 " / " 拆分，组按三族、组内照 core 行序。 */
S9.MTR_QUANTITIES = S9.MTR_FAMILIES.flatMap(f => S9.MTR_UNITS
  .filter(u => u.family === f.key)
  .flatMap(u => u.targets.map(q => ({ q, unit: u.short, tone: u.tone, family: f.key }))));

/* core::related::RELATED['/meters'] 的三条目标（顺序即外壳展示顺序）。 */
S9.MTR_RELATED = [
  { name: '电子电路基础', route: '/electronics' },
  { name: '天线分析仪', route: '/antenna-analyzer' },
  { name: '射频安全', route: '/safety' },
];

S9.MTR_COUNT = {
  units: S9.MTR_UNITS.length,
  families: S9.MTR_FAMILIES.length,
  quantities: S9.MTR_QUANTITIES.length,
  strings: S9.MTR_UNITS.length * 3,
  unique: new Set(S9.MTR_UNITS.flatMap(u => [u.name, u.targetText, u.use])).size,
  faces: S9.MTR_UNITS.length,
  quiz: 3,
  related: S9.MTR_RELATED.length,
  search: S9.MTR_UNITS.length,
  i18n: S9.MTR_UNITS.length * 3,
};

S9.MTR_TEXT = {
  kicker: 'EQUIPMENT / TEST INSTRUMENTS',
  title: '测量仪表',
  en: 'TEST INSTRUMENTS',
  sub: '万用表 · 驻波表 · 功率计 · 天线分析仪',
  bench: '01 台面 / INSTRUMENT BENCH',
  select: '02 选表 / SELECTOR',
  after: '03 页尾 / AFTER',
};

/* ---------- 仪表台小字形：只画仪表外形，不标型号与读数 ---------- */
S9.mtrGlyph = (kind) => {
  const open = '<svg class="s9-mtr-glyph" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    dmm: '<rect x="5" y="2" width="14" height="16" rx="2"/><path d="M8 5h8v4H8z"/><circle cx="12" cy="13" r="2.2"/><path d="M9 17h6"/>',
    swr: '<rect x="2" y="4" width="20" height="12" rx="2"/><circle cx="10" cy="10" r="4.5"/><path d="M10 10l-2-2.4M10 10l2-3.4M17 9h2M17 12h2"/>',
    power: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M6 13h12M9 13v-3M12 13v-4M15 13v-2"/>',
    analyzer: '<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M6 6h9v8H6zM7 12c2 0 2.4-5 3.8-5s1.8 5 3.6 5"/><circle cx="18" cy="8" r="1.6"/>',
    field: '<path d="M7 7L3 3M5 5l2 2"/><rect x="7" y="6" width="14" height="11" rx="2"/><path d="M10 14v-2M12.5 14v-3.4M15 14v-4.6M17.5 14v-3"/>',
    counter: '<rect x="2" y="5" width="20" height="10" rx="2"/><path d="M5 9h3M9.5 9h3M14 9h3M18.5 9h1.5"/>',
    scope: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M5 10c1.4-3 2.6-3 4 0s2.6 3 4 0 2.6-3 4 0"/><circle cx="19" cy="14" r="1.4"/>',
    load: '<rect x="4" y="6" width="12" height="8" rx="4"/><path d="M8 6v8M11 6v8M14 6v8M18 10h4"/>',
    spectrum: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M5 14V9M8 14V6.5M11 14V8M14 14V5M17 14V8.5M20 14v-2"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 九张表面示意 ----------
   只画控件布局：屏幕用短划、表盘用刻度、频谱用条形轮廓；
   不标量程、读数、频率、型号或端口功率。 */
S9.MTR_FACES = {
  dmm: `<rect class="s9-mtr-face-body" x="42" y="6" width="76" height="84" rx="6"/>
    <rect class="s9-mtr-face-screen" x="50" y="14" width="60" height="26" rx="2"/>
    <path class="s9-mtr-face-seg" d="M56 24h7M68 24h7M80 24h7M92 24h7M100 24h4"/>
    <circle class="s9-mtr-face-dial" cx="80" cy="58" r="14"/>
    <path class="s9-mtr-face-ticks" d="M80 44v3M94 58h-3M80 72v-3M66 58h3M89.9 48.1l-2.1 2.1M70.1 48.1l2.1 2.1M89.9 67.9l-2.1-2.1M70.1 67.9l2.1-2.1"/>
    <path class="s9-mtr-face-needle" d="M80 58l8-8"/>
    <circle class="s9-mtr-face-hub" cx="80" cy="58" r="2.2"/>
    <circle class="s9-mtr-face-jack" cx="64" cy="82" r="3"/>
    <circle class="s9-mtr-face-jack" cx="80" cy="82" r="3"/>
    <circle class="s9-mtr-face-jack" cx="96" cy="82" r="3"/>`,
  swr: `<rect class="s9-mtr-face-body" x="12" y="14" width="136" height="72" rx="5"/>
    <circle class="s9-mtr-face-dial" cx="66" cy="52" r="30"/>
    <path class="s9-mtr-face-ticks" d="M42 38l4 3M50 30l3 4M60 27v5M72 30l-3 4M82 38l-4 3M58 74v-5M70 74v-5M80 70l-3-4M52 70l3-4"/>
    <path class="s9-mtr-face-needle" d="M66 52L49 34"/>
    <path class="s9-mtr-face-needle s9-mtr-face-needle--alt" d="M66 52l3-26"/>
    <circle class="s9-mtr-face-hub" cx="66" cy="52" r="2.4"/>
    <circle class="s9-mtr-face-knob" cx="116" cy="38" r="8"/>
    <path class="s9-mtr-face-knob-dot" d="M116 32v3"/>
    <circle class="s9-mtr-face-knob" cx="116" cy="62" r="8"/>
    <path class="s9-mtr-face-knob-dot" d="M116 56v3"/>
    <circle class="s9-mtr-face-jack" cx="20" cy="78" r="2.4"/>
    <circle class="s9-mtr-face-jack" cx="30" cy="78" r="2.4"/>`,
  power: `<rect class="s9-mtr-face-body" x="20" y="18" width="120" height="66" rx="4"/>
    <rect class="s9-mtr-face-screen" x="28" y="26" width="66" height="20" rx="2"/>
    <path class="s9-mtr-face-seg" d="M34 36h8M46 36h8M58 36h8M70 36h8M82 36h4"/>
    <g class="s9-mtr-face-bargraph">
      <rect x="28" y="54" width="104" height="10" rx="2"/>
      <path d="M52 54v10M76 54v10M100 54v10M124 54v10"/>
    </g>
    <circle class="s9-mtr-face-knob" cx="116" cy="36" r="7"/>
    <path class="s9-mtr-face-knob-dot" d="M116 30v3"/>
    <circle class="s9-mtr-face-jack" cx="24" cy="78" r="2.4"/>
    <circle class="s9-mtr-face-jack" cx="34" cy="78" r="2.4"/>`,
  analyzer: `<rect class="s9-mtr-face-body" x="16" y="12" width="128" height="76" rx="5"/>
    <rect class="s9-mtr-face-screen" x="24" y="20" width="74" height="50" rx="2"/>
    <g class="s9-mtr-face-grid"><path d="M24 32h74M24 44h74M24 56h74M42 20v50M60 20v50M78 20v50"/></g>
    <path class="s9-mtr-face-curve" d="M28 30C44 32 48 64 61 66C74 64 78 32 94 30"/>
    <circle class="s9-mtr-face-mark" cx="61" cy="66" r="3.2"/>
    <path class="s9-mtr-face-mark-line" d="M61 66V70"/>
    <circle class="s9-mtr-face-knob" cx="116" cy="34" r="9"/>
    <path class="s9-mtr-face-knob-dot" d="M116 27v3"/>
    <circle class="s9-mtr-face-knob" cx="116" cy="60" r="6"/>
    <circle class="s9-mtr-face-jack" cx="22" cy="82" r="2.4"/>`,
  field: `<path class="s9-mtr-face-antenna" d="M96 28L120 8M112 16l4 4M104 24l4 4"/>
    <rect class="s9-mtr-face-body" x="36" y="28" width="96" height="58" rx="5"/>
    <rect class="s9-mtr-face-screen" x="44" y="36" width="50" height="22" rx="2"/>
    <g class="s9-mtr-face-bars">
      <rect x="50" y="40" width="5" height="14" rx="1"/>
      <rect x="59" y="40" width="5" height="14" rx="1"/>
      <rect x="68" y="40" width="5" height="14" rx="1"/>
      <rect x="77" y="40" width="5" height="14" rx="1"/>
      <rect x="86" y="40" width="5" height="14" rx="1"/>
    </g>
    <circle class="s9-mtr-face-knob" cx="112" cy="46" r="8"/>
    <path class="s9-mtr-face-knob-dot" d="M112 40v3"/>
    <circle class="s9-mtr-face-jack" cx="52" cy="74" r="2.4"/>
    <circle class="s9-mtr-face-jack" cx="62" cy="74" r="2.4"/>`,
  counter: `<rect class="s9-mtr-face-body" x="14" y="18" width="132" height="66" rx="5"/>
    <rect class="s9-mtr-face-screen" x="22" y="26" width="92" height="30" rx="2"/>
    <path class="s9-mtr-face-seg" d="M28 34h7M39 34h7M50 34h7M61 34h7M72 34h7M83 34h7M94 34h7"/>
    <text class="s9-mtr-face-label" x="108" y="68" text-anchor="end">Hz</text>
    <circle class="s9-mtr-face-jack" cx="22" cy="76" r="2.4"/>
    <circle class="s9-mtr-face-jack" cx="32" cy="76" r="2.4"/>
    <circle class="s9-mtr-face-knob" cx="128" cy="38" r="7"/>
    <path class="s9-mtr-face-knob-dot" d="M128 32v3"/>
    <rect class="s9-mtr-face-button" x="116" y="58" width="24" height="9" rx="2"/>`,
  scope: `<rect class="s9-mtr-face-body" x="8" y="14" width="144" height="76" rx="5"/>
    <rect class="s9-mtr-face-screen" x="16" y="22" width="92" height="60" rx="2"/>
    <g class="s9-mtr-face-grid"><path d="M16 42h92M16 62h92M39 22v60M62 22v60M85 22v60"/></g>
    <path class="s9-mtr-face-sine" d="M20 52C25 34 31 34 36 52S47 70 52 52 63 34 68 52 79 70 84 52 95 34 100 52"/>
    <circle class="s9-mtr-face-knob" cx="122" cy="34" r="7"/>
    <circle class="s9-mtr-face-knob" cx="122" cy="54" r="7"/>
    <circle class="s9-mtr-face-knob" cx="122" cy="74" r="7"/>
    <path class="s9-mtr-face-knob-dot" d="M122 28v3M122 48v3M122 68v3"/>`,
  load: `<path class="s9-mtr-face-heat" d="M52 18l-6-6M72 16l-4-6M92 18l6-6"/>
    <rect class="s9-mtr-face-body" x="38" y="24" width="76" height="52" rx="10"/>
    <path class="s9-mtr-face-fins" d="M52 24v52M64 24v52M76 24v52M88 24v52M100 24v52"/>
    <rect class="s9-mtr-face-flange" x="26" y="28" width="12" height="44" rx="2"/>
    <circle class="s9-mtr-face-connector" cx="122" cy="50" r="8"/>
    <circle class="s9-mtr-face-connector" cx="122" cy="50" r="2.4"/>`,
  spectrum: `<rect class="s9-mtr-face-body" x="6" y="14" width="148" height="76" rx="5"/>
    <rect class="s9-mtr-face-screen" x="14" y="22" width="102" height="60" rx="2"/>
    <g class="s9-mtr-face-grid"><path d="M14 42h102M14 62h102M34 22v60M54 22v60M74 22v60M94 22v60"/></g>
    <g class="s9-mtr-face-bars s9-mtr-face-bars--lit">
      <rect x="19" y="66" width="5" height="12" rx="1"/>
      <rect x="27" y="58" width="5" height="20" rx="1"/>
      <rect x="35" y="50" width="5" height="28" rx="1"/>
      <rect x="43" y="42" width="5" height="36" rx="1"/>
      <rect x="51" y="54" width="5" height="24" rx="1"/>
      <rect x="59" y="46" width="5" height="32" rx="1"/>
      <rect x="67" y="62" width="5" height="16" rx="1"/>
      <rect x="75" y="52" width="5" height="26" rx="1"/>
      <rect x="83" y="68" width="5" height="10" rx="1"/>
      <rect x="91" y="60" width="5" height="18" rx="1"/>
      <rect x="99" y="72" width="5" height="6" rx="1"/>
    </g>
    <path class="s9-mtr-face-marker" d="M61.5 22v60"/>
    <circle class="s9-mtr-face-knob" cx="130" cy="34" r="7"/>
    <circle class="s9-mtr-face-knob" cx="130" cy="54" r="7"/>
    <circle class="s9-mtr-face-knob" cx="130" cy="74" r="7"/>
    <path class="s9-mtr-face-knob-dot" d="M130 28v3M130 48v3M130 68v3"/>`,
};

S9.MTR_FACE_LABELS = {
  dmm: 'DMM',
  swr: 'SWR',
  power: 'PWR',
  analyzer: 'ANT',
  field: 'FIELD',
  counter: 'CNT',
  scope: 'SCOPE',
  load: 'LOAD',
  spectrum: 'SPEC',
};

S9.mtrFace = (kind, name) => `<svg class="s9-mtr-face-svg" viewBox="0 0 160 96" fill="none" role="img" aria-label="${escText(name)}表面示意：只画控件布局，不标量程与读数。" focusable="false">
  <text class="s9-mtr-face-label" x="4" y="12">${S9.MTR_FACE_LABELS[kind] || ''}</text>
  ${S9.MTR_FACES[kind] || ''}
</svg>`;

/* ---------- 仪表台：三族九槽 ---------- */
S9.mtrRack = () => `<div class="s9-mtr-rack" role="group" aria-label="仪表台排布：三族九台仪表">
  <div class="s9-mtr-rack-head"><span>仪表台 / BENCH</span><span class="s9-mono">9 UNITS · 3 BAYS</span></div>
  <div class="s9-mtr-rack-body">
    ${S9.MTR_FAMILIES.map(f => {
      const units = S9.MTR_UNITS.filter(u => u.family === f.key);
      return `<div class="s9-mtr-rack-bay" data-tone="${f.tone}">
        <div class="s9-mtr-rack-tag">
          <b class="s9-mono" aria-hidden="true">${f.letter}</b>
          <span>${escText(f.name)}</span>
          <i class="s9-mono">${units.length} 台</i>
        </div>
        <div class="s9-mtr-rack-slots">
          ${units.map(u => `<span class="s9-mtr-slot" data-tone="${u.tone}">
            ${S9.mtrGlyph(u.face)}<em>${escText(u.short)}</em>
          </span>`).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>
  <p class="s9-mtr-rack-note">只画三族九台的排布；不标型号、量程或读数。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 仪表卡 ---------- */
S9.mtrUnit = (u) => `<article class="s9-mtr-unit" data-tone="${u.tone}" id="mtr-unit-${u.id}">
  <div class="s9-mtr-unit-top">
    <span class="s9-mtr-unit-no s9-mono" aria-hidden="true">${u.no}</span>
    <span class="s9-mtr-unit-en s9-mono">${escText(u.en)}</span>
  </div>
  <h4 class="s9-mtr-unit-name">${escText(u.name)}</h4>
  <div class="s9-mtr-face">${S9.mtrFace(u.face, u.name)}</div>
  <div class="s9-mtr-unit-row">
    <span class="s9-mtr-label">测量对象</span>
    <div class="s9-mtr-chips">${u.targets.map(q => `<span>${escText(q)}</span>`).join('')}</div>
  </div>
  <div class="s9-mtr-unit-row s9-mtr-unit-row--use">
    <span class="s9-mtr-label">用途</span>
    <p>${escText(u.use)}</p>
  </div>
</article>`;

S9.mtrBay = (f) => {
  const units = S9.MTR_UNITS.filter(u => u.family === f.key);
  return `<div class="s9-mtr-bay" data-tone="${f.tone}">
    <div class="s9-mtr-bay-head">
      <div class="s9-mtr-bay-id">
        <span class="s9-mtr-bay-letter s9-mono" aria-hidden="true">${f.letter}</span>
        <b class="s9-mtr-bay-name">${escText(f.name)}</b>
        <span class="s9-mtr-bay-count s9-mono">${units.length} 台</span>
      </div>
      <span class="s9-mtr-bay-en s9-mono">${escText(f.en)}</span>
      <p class="s9-mtr-bay-hint">${escText(f.hint)}</p>
    </div>
    <div class="s9-mtr-unit-grid" data-size="${units.length}">${units.map(S9.mtrUnit).join('')}</div>
  </div>`;
};

/* ---------- 选表行 ---------- */
S9.mtrQuantity = (q) => `<li class="s9-mtr-q" data-tone="${q.tone}">
  <span class="s9-mtr-q-name">${escText(q.q)}</span>
  <span class="s9-mtr-q-arrow" aria-hidden="true">→</span>
  <span class="s9-mtr-q-unit">${escText(q.unit)}</span>
</li>`;

S9.mtrSelectColumn = (f) => {
  const items = S9.MTR_QUANTITIES.filter(q => q.family === f.key);
  return `<div class="s9-mtr-sel-col" data-tone="${f.tone}">
    <div class="s9-mtr-sel-head">
      <span class="s9-mtr-sel-letter s9-mono" aria-hidden="true">${f.letter}</span>
      <b>${escText(f.name)}</b>
      <span class="s9-mtr-sel-count s9-mono">${items.length} 项</span>
    </div>
    <ul class="s9-mtr-sel-list">${items.map(S9.mtrQuantity).join('')}</ul>
  </div>`;
};

/* ---------- 页面板 ---------- */
S9.B.pg_meters = () => {
  const C = S9.MTR_COUNT;
  const contract = S9.routeDataContract('/meters', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-mtr-head" ${S9.attrI(1)}>
    <div class="s9-mtr-head-main">
      <span class="s9-mtr-kicker s9-mono">${S9.MTR_TEXT.kicker}</span>
      <div class="s9-mtr-title-row">
        <h2 class="s9-h s9-mtr-title">${S9.MTR_TEXT.title}</h2>
        <span class="s9-mtr-title-en s9-mono">${S9.MTR_TEXT.en}</span>
        <span class="s9-mtr-count s9-mono">${C.units} 台 · ${C.quantities} 项测量对象 · ${C.families} 族 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-mtr-sub">${escText(S9.MTR_TEXT.sub)}</p>
      <p class="s9-mtr-intro">只做静态速查：九台仪表按「电与场 / 功率与匹配 / 波形与频谱」排成一台仪表台，每台对回原文的测量对象与用途；后半再按「量什么 → 用哪台」反查。本页不接仪器、不显示读数；读数误差与 SOLT 校准的交互演示属于 /measurement-lab。</p>
      <div class="s9-mtr-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-mtr-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>认族</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">B</b>找表</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>反查</span>
      </div>
      <div class="s9-mtr-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-mtr-bound"><span class="s9-mono">SCOPE</span>本页只做仪表速查；读数误差与 SOLT 校准的交互演示属于 /measurement-lab，天线调试属于 /antenna-tuning，仪器选购属于 /gear。</p>
    </div>
    <div class="s9-mtr-head-side">${S9.mtrRack()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-mtr-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('mtr', C.units, '台', '仪表', '三族 · 电与场 / 功率与匹配 / 波形与频谱', 'blue')}
    ${F.readoutCard('mtr', C.quantities, '项', '测量对象', '9 行「测量对象」按 / 拆分', 'gold')}
    ${F.readoutCard('mtr', C.families, '族', '台面分区', '2 + 4 + 3 台', 'green')}
    ${F.readoutCard('mtr', C.strings, '段', '原文', '9 行 × 3 字段', 'violet')}
  </div>`;

  /* ---------- 01 台面 ---------- */
  const legend = `<div class="s9-mtr-legend" role="list" aria-label="台面图例">
    <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>A 电与场</span>
    <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>B 功率与匹配</span>
    <span role="listitem" data-tone="green"><i aria-hidden="true"></i>C 波形与频谱</span>
    <span role="listitem" data-kind="face"><i aria-hidden="true"></i>表面 = 控件布局（示意）</span>
  </div>`;

  const bench = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mtr-bench-h">台面：三族九台测量仪表</h3>
    <p class="s9-mtr-intro-p">三族只按「测量对象」列归：电与场收电压、电流、电阻、通断与电场强度；功率与匹配收驻波比、正反向功率、发射功率、阻抗、谐振与吸收功率；波形与频谱收频率、波形、幅度、周期与频谱。每张卡只画仪表表面，不标量程与读数。</p>
    ${legend}
    <div class="s9-mtr-bays">${S9.MTR_FAMILIES.map(S9.mtrBay).join('')}</div>
    <div class="s9-mtr-foot">${F.note('9 行 × 3 字段逐字照录 ham_web_core::meters::METERS；编号照 core 行序，三族按「测量对象」列归族、不新增字段；「驻波表（SWR 表）」的括注保留在卡名里，仪表台短名只去掉括注。九张表面只画控件布局，不标量程、读数、频率、型号或端口功率。')}</div>
  `, { className: 's9-mtr-bench-panel', attrs: `aria-labelledby="mtr-bench-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MTR_TEXT.bench, `${C.units} 台 · 3 族 · 2 / 4 / 3 · 原文照录`) })}`;

  /* ---------- 02 选表盘 ---------- */
  const select = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mtr-select-h">选表盘：测量对象到仪表的反查</h3>
    <p class="s9-mtr-intro-p">把九行的「测量对象」拆成 ${C.quantities} 项，反向按「量什么 → 用哪台」排：每一项都指向它那一行的仪表，不合并同义词，也不补量程。驻波比（驻波表）与驻波（天线分析仪）按原文分列。</p>
    <div class="s9-mtr-selector">${S9.MTR_FAMILIES.map(S9.mtrSelectColumn).join('')}</div>
    <div class="s9-mtr-foot">${F.note('17 项 = 9 行「测量对象」按 / 拆分；仪表名取自同一行的「仪表」列，顺序照 core；不新增可测范围、量程、精度或推荐。')}</div>
  `, { className: 's9-mtr-select-panel', attrs: `aria-labelledby="mtr-select-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MTR_TEXT.select, `${C.quantities} 项 · 量 → 表 · 按 / 拆分`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mtr-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-mtr-after-body">
      <div class="s9-mtr-after-cell">
        <div class="s9-mtr-after-head"><span class="s9-mtr-after-no s9-mono">01</span><span class="s9-mtr-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-mtr-after-figure"><span class="s9-mtr-after-num s9-mono">${C.quiz}</span><span class="s9-mtr-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /meters → 基础 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-mtr-after-cell">
        <div class="s9-mtr-after-head"><span class="s9-mtr-after-no s9-mono">02</span><span class="s9-mtr-after-flag s9-mono">静态登记</span></div>
        <div class="s9-mtr-after-figure"><span class="s9-mtr-after-num s9-mono">${C.related}</span><span class="s9-mtr-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-mtr-after-topics">${S9.MTR_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-mtr-after-cell">
        <div class="s9-mtr-after-head"><span class="s9-mtr-after-no s9-mono">03</span><span class="s9-mtr-after-flag s9-mono">未挂载</span></div>
        <div class="s9-mtr-after-figure"><span class="s9-mtr-after-num s9-mono">—</span><span class="s9-mtr-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">MetersPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-mtr-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-mtr-after', attrs: `aria-labelledby="mtr-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MTR_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['9 台仪表', '9 张卡全部上页；三族 2 + 4 + 3', '单测钉住'],
    ['17 项测量对象', '每行按 / 拆成 chip；选表盘 17 行', '呈现派生'],
    ['27 段原文', '9 × 3 字段全部上页', '原文照录'],
    ['九张表面', '只画控件布局；不标量程与读数', '呈现派生'],
    ['三族分组', '按「测量对象」归族；组内照 core 行序', '呈现派生'],
    ['选表顺序', '同一行拆分项指向同一台仪表；不合并同义词', '呈现派生'],
    ['页尾自测', '/meters → 基础，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'MetersPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '9 条：每行 1 条（对象 · 用途）', '外壳能力'],
    ['译文缺失', '27 段均有 en / es；型号缩写按原文', '译文层'],
    ['窄屏', '单列重排，表面按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：9 行仪表都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-mtr-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-mtr-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-mtr-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-mtr-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-mtr-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 360px 仪表台；4 项读数一行；01 三族各一段（左标签 + 2 / 4 / 3 张卡）；02 三列选表盘；03 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，仪表台整宽且 ≤ 460px；读数仍 4 格（≤720 转 2×2）；01 族头在上、卡片两列；02 两列（≤640 单列）；03 三格（≤900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 卡片单列，表面整宽；02 单列；03 单列；长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 27 段原文；仪表台、九张表面与选表盘按容器缩放，页面无横向滚动。')}
    </div>
    <div class="s9-mtr-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-mtr-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-mtr-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名 index', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('常用仪表'), `${C.units} 行 × 3 字段：仪表 / 测量对象 / 用途（逐字）`, 'ham_web_core::meters::METERS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '常用仪表；表头 仪表 / 测量对象 / 用途', 'common.common-meters · common.meters · common.what-to-measure · common.uses', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.units} 台 · ${C.quantities} 项 · ${C.families} 族 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与拆分结果', F.badge('派生')],
          [F.mono('三族分组'), `电与场 ${S9.MTR_UNITS.filter(u => u.family === 'electric').length} / 功率与匹配 ${S9.MTR_UNITS.filter(u => u.family === 'power').length} / 波形与频谱 ${S9.MTR_UNITS.filter(u => u.family === 'wave').length}`, '按「测量对象」列归族；组内照 core 行序', F.badge('呈现派生')],
          [F.mono('测量对象拆分'), `${C.quantities} 项：按 / 拆分，保留原文用词`, 'METERS 第 2 列', F.badge('原文拆分')],
          [F.mono('仪表台短名'), '只去掉「驻波表（SWR 表）」的括注', 'METERS 第 1 列', F.badge('呈现派生')],
          [F.mono('九张表面'), '万用表 / 驻波表 / 功率计 / 天线分析仪 / 场强仪 / 频率计 / 示波器 / 假负载 / 频谱分析仪', '本页按仪表形态画控件布局，不标读数', F.badge('示意样本')],
          [F.mono('页尾自测'), '/meters → 基础，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：电子电路基础 · 天线分析仪 · 射频安全`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：每行 1 条，text = 对象 · 用途`, 'core::search::triples', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 段正文经 kt_tracked 挂知识库词典（en / es）；标题 / 副标题 / 区块标题走 t()`, 'data/knowledge-i18n/{en,es}/meters.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（meters_data_populated 断言：≥ 7 行）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '读数误差与 SOLT 演示 /measurement-lab；天线调试 /antenna-tuning；仪器选购 /gear', '本页不引用工具读数', F.badge('边界')],
          [F.mono('未渲染常量'), 'SWR_PITFALLS（5 条）· SOLT_STEPS（4 条）· 6 个换算函数不在产品页', 'meters.rs 另供 /measurement-lab；本板不引入', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.units} × 3；${C.unique} 个唯一字符串。仪表台、三族分组、17 项拆分、九张表面与选表顺序都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（INSTRUMENT BENCH / SELECTOR）是设计标注，不是产品译文。')}
  `, { className: 's9-mtr-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 九行表格', '页头身份 + **仪表台九槽** + 4 项读数 + 三步读法'],
    ['结构', '单张 9 行长表', '**01 台面 → 02 选表盘 → 03 页尾**；按「认族 → 找表 → 反查」重排'],
    ['仪表', '九行等权，仪表没有形象', '**九张表面卡**：编号 / 名称 / 类型 / 表面 / 对象 chip / 原句'],
    ['分组', '无分组，九行同权', '**A 电与场 2 · B 功率与匹配 4 · C 波形与频谱 3**，组内照 core 行序'],
    ['对象', '「测量对象」是一行斜杠文本', '**17 项 chip + 选表盘**：量 → 表，逐项指向同一行仪表'],
    ['页尾', '自测 + 相关主题', '位置与行为不变，补「溯源未挂载」说明'],
    ['手机', '表格 min-w 640 横向滚', '单列卡片；表面按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页表格', '仪表语言：表盘、屏幕、频谱、假负载散热片；全部带可见「示意」口径'],
    ['能力', '9 × 3 = 27 段', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
    ['边界', 'core 另有读数误差模型与 SOLT', '仍不引入；只在页头指向 /measurement-lab'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-mtr-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-meters-page-redesign.md §1.2、§8；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-mtr-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-mtr-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 仪表台 + 读法）→ 4 项读数 → 01 台面 → 02 选表盘 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.units} 台 × 3 字段 + 九张表面 + ${C.quantities} 行选表；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/measurement-lab 测量实验室；/electronics 电子电路基础；/antenna-analyzer 天线分析仪；/antenna-tuning 天线调试；/gear 设备评测与选购；/filters 滤波器与双工器。'],
          ['覆盖路由', '/meters · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-mtr-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · INSTRUMENT BENCH', 'equipment 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-mtr-page">
    ${head}
    ${readout}
    ${bench}
    ${select}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
