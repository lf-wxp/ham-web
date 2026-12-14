/* S9 CONSOLE · s9/src/pages/pg_electronics.js · 电子电路基础（/electronics）页面级板
   功能基线：crates/app/src/pages/electronics/electronics_page.rs
   + crates/app/src/pages/electronics/component_quiz.rs
   + crates/core/src/electronics.rs::{COMPONENTS, CIRCUITS, FORMULAS}
   + 路由外壳追加的「自测 3 题」（/electronics → 基础）与「相关主题」3 条。
   版面：页头（身份 + 十枚元件符号 + 四档读法）→ 4 项读数 → 01 元件册（3 组 10 件）
        → 02 识别台（题面 + 四选一 + 三态口径）→ 03 电路册（4 组 8 单元）
        → 04 公式台（8 条）→ 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   10 种元件、8 个电路单元、8 条公式都是 core 的逐字快照；元件分族、符号画法、
   电路分组、公式表达式与识别台三态只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-electronics-page-redesign.md。 */

/* crates/core/src/electronics.rs::COMPONENTS（10 条：名称 / 符号与单位 / 作用逐字照录）。
   group 按原文用途归族；sym 是通用元件符号的键，只作示意，不标型号与数值。 */
S9.EL_PARTS = [
  {
    no: '01',
    group: 'passive',
    sym: 'r',
    name: '电阻',
    unit: 'R，单位 Ω',
    text: '限制电流、分压、限流，阻值用色环或数码表示。',
  },
  {
    no: '02',
    group: 'passive',
    sym: 'c',
    name: '电容',
    unit: 'C，单位 F（常用 μF/nF/pF）',
    text: '储存电荷、隔直流通交流、滤波、耦合。',
  },
  {
    no: '03',
    group: 'passive',
    sym: 'l',
    name: '电感',
    unit: 'L，单位 H（常用 mH/μH）',
    text: '储存磁场能量、通直流阻交流、构成谐振回路。',
  },
  {
    no: '04',
    group: 'semi',
    sym: 'd',
    name: '二极管',
    unit: 'D',
    text: '单向导电，用于整流、检波、稳压、保护。',
  },
  {
    no: '05',
    group: 'semi',
    sym: 'led',
    name: '发光二极管',
    unit: 'LED',
    text: '正向导通发光，常作指示灯，需串限流电阻。',
  },
  {
    no: '06',
    group: 'semi',
    sym: 'bjt',
    name: '三极管',
    unit: 'Q（BJT）',
    text: '电流放大器件，基极小电流控制集电极大电流。',
  },
  {
    no: '07',
    group: 'semi',
    sym: 'fet',
    name: '场效应管',
    unit: 'Q（FET）',
    text: '电压控制器件，输入阻抗高，用于放大与开关。',
  },
  {
    no: '08',
    group: 'mag',
    sym: 'tr',
    name: '变压器',
    unit: 'T',
    text: '利用互感变换电压、做阻抗匹配与隔离。',
  },
  {
    no: '09',
    group: 'mag',
    sym: 'xtal',
    name: '晶振',
    unit: 'X',
    text: '压电效应产生稳定频率，用于本振与时钟。',
  },
  {
    no: '10',
    group: 'mag',
    sym: 'fuse',
    name: '保险丝',
    unit: 'F',
    text: '电流过大时熔断，保护电路与设备。',
  },
];

/* 三组顺序 = 无源 → 半导体 → 磁、时钟与保护；组内保持 core 源顺序。 */
S9.EL_PART_GROUPS = [
  {
    key: 'passive',
    name: '无源三件',
    en: 'PASSIVE · R C L',
    tone: 'blue',
    hint: '限流 · 储能 · 储能',
    readHead: '符号 · 单位',
  },
  {
    key: 'semi',
    name: '半导体四件',
    en: 'SEMICONDUCTOR',
    tone: 'accent',
    hint: '单向 · 发光 · 放大 · 开关',
    readHead: '符号 · 单位',
  },
  {
    key: 'mag',
    name: '磁、时钟与保护',
    en: 'MAGNETICS & PROTECTION',
    tone: 'gold',
    hint: '互感 · 压电 · 熔断',
    readHead: '符号 · 单位',
  },
];

/* crates/core/src/electronics.rs::CIRCUITS（8 条逐字照录）。
   lane 按原文描述归组：连接 2 / 选频 1 / 整流与滤波 3 / 放大与振荡 2。 */
S9.EL_CIRCUITS = [
  {
    no: '01',
    lane: 'connect',
    name: '串联',
    text: '电流处处相等，总电阻 R = R1 + R2 + …，总电压等于各分压之和。',
  },
  {
    no: '02',
    lane: 'connect',
    name: '并联',
    text: '电压相等，总电阻倒数 1/R = 1/R1 + 1/R2 + …，总电流等于各支路电流之和。',
  },
  {
    no: '03',
    lane: 'select',
    name: 'LC 谐振回路',
    text: '电感与电容组成，谐振频率 f = 1/(2π√(LC))，用于选频与滤波。',
  },
  {
    no: '04',
    lane: 'rect',
    name: '半波整流',
    text: '单只二极管，只通过正半周，输出脉动直流。',
  },
  {
    no: '05',
    lane: 'rect',
    name: '桥式整流',
    text: '四只二极管组成电桥，正负半周都利用，输出更平滑。',
  },
  {
    no: '06',
    lane: 'rect',
    name: '滤波',
    text: '电容滤波减小纹波，电感滤波平滑电流。',
  },
  {
    no: '07',
    lane: 'amp',
    name: '共发射极放大',
    text: '最常用放大电路，输入输出反相，增益高。',
  },
  {
    no: '08',
    lane: 'amp',
    name: '振荡器',
    text: '正反馈 + 选频网络，产生连续波，是发射机本振的核心。',
  },
];

/* 四条泳道顺序 = core 源顺序的归并：01–02 连接、03 选频、04–06 整流与滤波、07–08 放大与振荡。 */
S9.EL_LANES = [
  {
    key: 'connect',
    no: 'L1',
    name: '连接',
    en: 'CONNECT',
    tone: 'blue',
    hint: '电流 / 电压的分与合',
  },
  {
    key: 'select',
    no: 'L2',
    name: '选频',
    en: 'RESONANCE',
    tone: 'gold',
    hint: 'LC 决定谐振频率',
  },
  {
    key: 'rect',
    no: 'L3',
    name: '整流与滤波',
    en: 'RECTIFY',
    tone: 'accent',
    hint: '交流 → 脉动直流 → 平滑',
  },
  {
    key: 'amp',
    no: 'L4',
    name: '放大与振荡',
    en: 'AMPLIFY',
    tone: 'green',
    hint: '增益与正反馈',
  },
];

/* crates/core/src/electronics.rs::FORMULAS（8 条逐字照录）。
   lines 只把原文里的表达式拆到主行：表达式与单位说明都是原文字串，不改写；
   text 保留整句，作为唯一事实源。 */
S9.EL_FORMULAS = [
  {
    no: '01',
    name: '欧姆定律',
    tag: '直流',
    tone: 'blue',
    lines: [['U = I × R', '电压 = 电流 × 电阻']],
    text: 'U = I × R（电压 = 电流 × 电阻）。',
  },
  {
    no: '02',
    name: '电功率',
    tag: 'W',
    tone: 'accent',
    lines: [['P = U × I = I²R = U²/R', '单位 W']],
    text: 'P = U × I = I²R = U²/R，单位 W。',
  },
  {
    no: '03',
    name: '串联电阻',
    tag: 'R',
    tone: 'blue',
    lines: [['R = R1 + R2 + R3 + …', '逐只相加']],
    text: 'R = R1 + R2 + R3 + …。',
  },
  {
    no: '04',
    name: '并联电阻',
    tag: 'R',
    tone: 'blue',
    lines: [
      ['1/R = 1/R1 + 1/R2 + …', '倒数相加'],
      ['R = R1·R2/(R1+R2)', '两电阻简式'],
    ],
    text: '1/R = 1/R1 + 1/R2 + …（两电阻：R = R1·R2/(R1+R2)）。',
  },
  {
    no: '05',
    name: '谐振频率',
    tag: 'Hz',
    tone: 'gold',
    lines: [['f = 1 / (2π√(LC))', 'f：Hz · L：H · C：F']],
    text: 'f = 1 / (2π√(LC))，f 单位 Hz、L 单位 H、C 单位 F。',
  },
  {
    no: '06',
    name: 'RC 时间常数',
    tag: 's',
    tone: 'green',
    lines: [['τ = R × C', '单位 s · 决定充放电快慢']],
    text: 'τ = R × C，单位 s，决定充放电快慢。',
  },
  {
    no: '07',
    name: '波长与频率',
    tag: 'λ',
    tone: 'gold',
    lines: [['λ = c / f', 'c = 3×10⁸ m/s']],
    text: 'λ = c / f，c = 3×10⁸ m/s。',
  },
  {
    no: '08',
    name: 'dB 换算',
    tag: 'dB',
    tone: 'accent',
    lines: [
      ['dB = 10·lg(P₂/P₁)', '功率增益'],
      ['dB = 20·lg(U₂/U₁)', '电压增益'],
    ],
    text: '功率增益 dB = 10·lg(P₂/P₁)；电压增益 dB = 20·lg(U₂/U₁)。',
  },
];

/* 识别台示例：题面取 COMPONENTS 第 2 条的「符号 / 单位」串，四项全取真实的元件名。
   只是版式示意；真实页每次随机抽一条，判分只在本页内存。 */
S9.EL_QUIZ = {
  question: 'C，单位 F（常用 μF/nF/pF）',
  answer: '电容',
  options: ['电感', '电容', '二极管', '晶振'],
  correctIndex: 1,
};

/* core::related::RELATED['/electronics'] 的三条目标（顺序即外壳展示顺序）。 */
S9.EL_RELATED = [
  { name: '滤波器与双工器', route: '/filters' },
  { name: '测量仪表', route: '/meters' },
  { name: '电源与电池', route: '/power' },
];

S9.EL_COUNT = {
  parts: S9.EL_PARTS.length,
  passive: S9.EL_PARTS.filter(p => p.group === 'passive').length,
  semi: S9.EL_PARTS.filter(p => p.group === 'semi').length,
  mag: S9.EL_PARTS.filter(p => p.group === 'mag').length,
  groupsP: S9.EL_PART_GROUPS.length,
  circuits: S9.EL_CIRCUITS.length,
  lanes: S9.EL_LANES.length,
  formulas: S9.EL_FORMULAS.length,
  related: S9.EL_RELATED.length,
  quiz: 3,
  segments: S9.EL_PARTS.length * 3 + S9.EL_CIRCUITS.length * 2 + S9.EL_FORMULAS.length * 2,
  search: S9.EL_PARTS.length + S9.EL_CIRCUITS.length + S9.EL_FORMULAS.length,
  i18n: 57,
};

/* 通用元件符号：只画相对接线与极性，不标型号、数值与封装。 */
S9.EL_SYMBOLS = {
  r: '<path class="s9-el-sym-line" d="M2 20h8l4-8 6 16 6-16 6 16 6-16 4 8h12"/>',
  c: '<path class="s9-el-sym-line" d="M2 20h23M27 8v24M37 8v24M39 20h23"/>',
  l: '<path class="s9-el-sym-line" d="M2 20h6a5 5 0 0 1 10 0 5 5 0 0 1 10 0 5 5 0 0 1 10 0 5 5 0 0 1 10 0h14"/>',
  d: '<path class="s9-el-sym-line" d="M2 20h20M22 10v20l18-10zM40 10v20M40 20h22"/>',
  led: '<path class="s9-el-sym-line" d="M2 20h20M22 10v20l18-10zM40 10v20M40 20h18"/>'
    + '<path class="s9-el-sym-arrow" d="M46 13l7-6M50 18l7-6"/>'
    + '<path class="s9-el-sym-arrow" d="M53 7l4-1-1 4M57 12l4-1-1 4"/>',
  bjt: '<circle class="s9-el-sym-ring" cx="27" cy="20" r="13"/>'
    + '<path class="s9-el-sym-line" d="M6 20h13M19 10v20M19 15l16-8h9M19 25l16 8h9"/>'
    + '<path class="s9-el-sym-arrow" d="M29 28l7 2-6 3"/>',
  fet: '<path class="s9-el-sym-line" d="M4 20h8M12 10v20M18 10v6M18 17v6M18 24v6M18 13h16V2M18 27h16v11"/>'
    + '<path class="s9-el-sym-arrow" d="M30 20l-7-3v6z"/>',
  tr: '<path class="s9-el-sym-line" d="M2 20h14M20 8a4 4 0 0 0 0 8a4 4 0 0 0 0 8a4 4 0 0 0 0 8M44 8a4 4 0 0 1 0 8a4 4 0 0 1 0 8a4 4 0 0 1 0 8M48 20h14M30 6v28M34 6v28"/>',
  xtal: '<path class="s9-el-sym-line" d="M2 20h18M20 8v24M44 8v24M44 20h18"/>'
    + '<rect class="s9-el-sym-box" x="26" y="12" width="12" height="16" rx="2"/>',
  fuse: '<path class="s9-el-sym-line" d="M2 20h12M50 20h12M18 20c4-8 8 8 12 0s8 8 12 0"/>'
    + '<rect class="s9-el-sym-box" x="14" y="12" width="36" height="16" rx="2"/>',
};

S9.elSym = (key) => `<svg class="s9-el-sym" viewBox="0 0 64 40" fill="none" aria-hidden="true">${S9.EL_SYMBOLS[key] || ''}</svg>`;

/* 页头符号墙：4 × 3 的格子里放十枚元件符号，名称取 COMPONENTS 原文；
   最后一格是图例，不占第十一枚符号。 */
S9.elWall = () => `<div class="s9-el-wall" role="img" aria-label="十种元件的通用符号：电阻、电容、电感、二极管、发光二极管、三极管、场效应管、变压器、晶振、保险丝">
  <div class="s9-el-wall-head"><span>符号墙 / SYMBOL WALL</span><span class="s9-mono">10 SYMBOLS</span></div>
  <div class="s9-el-wall-grid" aria-hidden="true">
    ${S9.EL_PARTS.map(p => `<span class="s9-el-wall-cell" data-tone="${S9.EL_PART_GROUPS.find(g => g.key === p.group)?.tone || 'blue'}">
      ${S9.elSym(p.sym)}<i>${escText(p.name)}</i>
    </span>`).join('')}
    <span class="s9-el-wall-note">通用画法<br>不标型号与数值</span>
  </div>
</div>`;

S9.elPart = (p) => {
  const group = S9.EL_PART_GROUPS.find(g => g.key === p.group);
  return `<li class="s9-el-part" data-tone="${group?.tone || 'blue'}">
  <div class="s9-el-part-top">
    <span class="s9-el-part-no s9-mono">${escText(p.no)}</span>
    <b class="s9-el-part-name">${escText(p.name)}</b>
  </div>
  <div class="s9-el-part-sym">${S9.elSym(p.sym)}</div>
  <div class="s9-el-part-unit s9-mono">${escText(p.unit)}</div>
  <p class="s9-el-part-desc">${escText(p.text)}</p>
</li>`;
};

S9.elPartGroup = (g) => {
  const items = S9.EL_PARTS.filter(p => p.group === g.key);
  return `<div class="s9-el-group" data-tone="${g.tone}" data-size="${items.length}">
  <div class="s9-el-group-head">
    <span class="s9-el-group-name">${escText(g.name)}</span>
    <span class="s9-el-group-en s9-mono">${escText(g.en)}</span>
    <span class="s9-el-group-count s9-mono">${items.length} 件</span>
  </div>
  <div class="s9-el-group-hint">${escText(g.hint)}</div>
  <ol class="s9-el-parts">${items.map(S9.elPart).join('')}</ol>
</div>`;
};

/* 识别台：主卡固定一组示例题，选项状态只由 data-state 表达，不带动作。 */
S9.elQuizCard = () => {
  const q = S9.EL_QUIZ;
  return `<div class="s9-el-quiz">
  <div class="s9-el-quiz-head">
    <span class="s9-el-quiz-kicker s9-mono">IDENTIFY · 4 CHOICES</span>
    <span class="s9-el-quiz-flag">示例抽题 · 非真实抽题顺序</span>
  </div>
  <div class="s9-el-prompt">
    <span class="s9-el-prompt-label">这个符号 / 单位对应哪个元件？</span>
    <b class="s9-el-prompt-text s9-mono">${escText(q.question)}</b>
  </div>
  <div class="s9-el-opts" role="list" aria-label="四选一选项">
    ${q.options.map(o => `<div class="s9-option s9-el-opt" data-state="" role="listitem">
      <span>${escText(o)}</span>
    </div>`).join('')}
  </div>
  <div class="s9-el-quiz-foot">
    <div class="s9-el-counts">
      <span>正确 <b class="s9-mono">0</b></span>
      <span>错误 <b class="s9-mono">0</b></span>
    </div>
    <span class="s9-el-next" aria-hidden="true">下一题</span>
  </div>
  <div class="s9-el-pool">
    <div class="s9-el-pool-head"><span>题源 / POOL</span><span class="s9-mono">COMPONENTS · ${S9.EL_COUNT.parts}</span></div>
    <div class="s9-el-pool-chips">${S9.EL_PARTS.map(p => `<span data-tone="${S9.EL_PART_GROUPS.find(g => g.key === p.group)?.tone || 'blue'}">${escText(p.name)}</span>`).join('')}</div>
  </div>
  <p class="s9-el-quiz-note">题面取自 COMPONENTS 第 2 条的「符号 / 单位」串，四项是真实元件名；题干只取每条的第 2 列，选项只取名称列。主卡只画未作答态，「下一题」是控件样式示意，本板不挂动作。</p>
</div>`;
};

S9.elState = (key, tone, title, desc) => `<div class="s9-el-state" data-tone="${tone}">
  <span class="s9-el-state-no s9-mono">${key}</span>
  <div class="s9-el-state-main"><b>${title}</b><p>${desc}</p></div>
</div>`;

S9.elCircuit = (c) => `<li class="s9-el-circuit" data-tone="${S9.EL_LANES.find(l => l.key === c.lane)?.tone || 'blue'}">
  <div class="s9-el-circuit-top">
    <span class="s9-el-circuit-no s9-mono">${escText(c.no)}</span>
    <b class="s9-el-circuit-name">${escText(c.name)}</b>
  </div>
  <p>${escText(c.text)}</p>
</li>`;

S9.elLane = (l) => {
  const items = S9.EL_CIRCUITS.filter(c => c.lane === l.key);
  return `<div class="s9-el-lane" data-tone="${l.tone}" data-size="${items.length}">
  <div class="s9-el-lane-head">
    <span class="s9-el-lane-no s9-mono">${escText(l.no)}</span>
    <b class="s9-el-lane-name">${escText(l.name)}</b>
    <span class="s9-el-lane-en s9-mono">${escText(l.en)}</span>
    <span class="s9-el-lane-count s9-mono">${items.length} 单元</span>
  </div>
  <div class="s9-el-lane-hint">${escText(l.hint)}</div>
  <ol class="s9-el-lane-cards">${items.map(S9.elCircuit).join('')}</ol>
</div>`;
};
S9.elFormula = (f) => `<li class="s9-el-formula" data-tone="${f.tone}">
  <div class="s9-el-formula-top">
    <span class="s9-el-formula-no s9-mono">${escText(f.no)}</span>
    <b class="s9-el-formula-name">${escText(f.name)}</b>
    <span class="s9-el-formula-tag s9-mono">${escText(f.tag)}</span>
  </div>
  <div class="s9-el-expr">
    ${f.lines.map(([line, note]) => `<div class="s9-el-expr-line">
      <span class="s9-el-expr-text s9-mono">${escText(line)}</span>
      <span class="s9-el-expr-note">${escText(note)}</span>
    </div>`).join('')}
  </div>
  <p class="s9-el-origin"><span class="s9-mono">原文</span>${escText(f.text)}</p>
</li>`;

S9.B.pg_electronics = () => {
  const P = S9.EL_COUNT;
  const contract = S9.routeDataContract('/electronics', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-el-head" ${S9.attrI(1)}>
    <div class="s9-el-head-main">
      <span class="s9-el-kicker s9-mono">EQUIPMENT / ELECTRONICS</span>
      <div class="s9-el-title-row">
        <h2 class="s9-h s9-el-title">电子电路基础</h2>
        <span class="s9-el-title-en s9-mono">ELECTRONICS FUNDAMENTALS</span>
        <span class="s9-el-count s9-mono">${P.parts} 元件 · ${P.circuits} 电路 · ${P.formulas} 公式 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-el-sub">常见元件 · 基本电路 · 关键公式</p>
      <p class="s9-el-intro">只做静态速查加一个页内识别台：先认 ${P.parts} 种元件的符号与单位，再用四选一识别台自测，随后沿 ${P.lanes} 组看懂 ${P.circuits} 个基本电路单元，最后把 ${P.formulas} 条关键公式抄下来。页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加；本页没有计算器，/filters、/meters、/power 的工具不在本页。</p>
      <div class="s9-el-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-el-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>认元件</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>辨符号</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>组电路</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">04</b>套公式</span>
      </div>
    </div>
    <div class="s9-el-head-side">
      <div class="s9-el-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('10 符号')}</div>
      ${S9.elWall()}
      <p class="s9-el-side-note">符号墙与 01 的符号同源：只按元件名画通用符号，不读测量值，也不代表某种具体封装。</p>
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-el-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-el-readout-cell" data-tone="blue" role="listitem"><b class="s9-mono">${P.parts}</b><span>种元件</span><i>${P.passive} 无源 · ${P.semi} 半导体 · ${P.mag} 磁与保护</i></div>
    <div class="s9-el-readout-cell" data-tone="green" role="listitem"><b class="s9-mono">${P.circuits}</b><span>个电路单元</span><i>${P.lanes} 组 · 连接 / 选频 / 整流 / 放大</i></div>
    <div class="s9-el-readout-cell" data-tone="gold" role="listitem"><b class="s9-mono">${P.formulas}</b><span>条公式</span><i>欧姆 · 功率 · 谐振 · RC · λ · dB</i></div>
    <div class="s9-el-readout-cell" data-tone="accent" role="listitem"><b class="s9-mono">1</b><span>个识别台</span><i>${P.parts} 题源 · 四选一 · 计数不落盘</i></div>
  </div>`;

  /* ---------- 01 元件册 ---------- */
  const parts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="el-parts-h">元件册：10 种，分 3 组</h3>
    <div class="s9-el-groups">${S9.EL_PART_GROUPS.map(S9.elPartGroup).join('')}</div>
    <div class="s9-el-foot">${F.note(`${P.parts} 种按原文用途分成 3 组：无源 ${P.passive}、半导体 ${P.semi}、磁与保护 ${P.mag}；编号是本板顺序，与 core 源序号一致。符号是通用画法，只表达接线与极性，不标型号、阻容值或封装；单位串与作用句逐字照录 core。`)}</div>
  `, { className: 's9-el-parts-panel', attrs: `aria-labelledby="el-parts-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 元件册 / COMPONENT BOX', `${P.parts} 件 · ${P.groupsP} 组 · 原文照录`) })}`;

  /* ---------- 02 识别台 ---------- */
  const quiz = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="el-quiz-h">识别台：题面 + 四个选项 + 三态口径</h3>
    <div class="s9-el-quiz-grid">
      ${S9.elQuizCard()}
      <aside class="s9-el-side">
        <div class="s9-el-rules">
          <div class="s9-el-side-head"><span class="s9-mono">抽题与判分 / RULES</span><span class="s9-mono">${P.parts} 题源</span></div>
          <div class="s9-el-rule"><span class="s9-el-rule-key s9-mono">01</span><div><b>抽题</b><p>从 ${P.parts} 条 COMPONENTS 里随机取 1 条，题干取「符号 / 单位」列。</p></div></div>
          <div class="s9-el-rule"><span class="s9-el-rule-key s9-mono">02</span><div><b>选项</b><p>正确元件名 + 3 个其他元件名，乱序排列。</p></div></div>
          <div class="s9-el-rule"><span class="s9-el-rule-key s9-mono">03</span><div><b>判分</b><p>点选即判分并锁定选项；答错给出正确答案。</p></div></div>
          <div class="s9-el-rule"><span class="s9-el-rule-key s9-mono">04</span><div><b>计数</b><p>正确 / 错误只在内存累计，刷新归零。</p></div></div>
        </div>
        <div class="s9-el-states">
          <div class="s9-el-side-head"><span class="s9-mono">三态 / STATES</span><span class="s9-mono">视觉 + 文字</span></div>
          ${S9.elState('01', 'muted', '待作答', '四项都是中性态；计数不变。')}
          ${S9.elState('02', 'green', '答对', '选中项转绿并显示「正确」；正确 +1，选项锁定。')}
          ${S9.elState('03', 'red', '答错', '选中项转红，同时标出「正确答案：电容」；错误 +1。')}
        </div>
      </aside>
    </div>
    <div class="s9-el-foot">${F.note('识别台是页内唯一可交互模块；题干、正确项与三个干扰项都来自同一张 COMPONENTS 表，没有第二套题库。主卡只画未作答态，右侧三态说明答对 / 答错的变化；真实页的四项在作答前都可选，作答后一起锁定，计数器从 0 / 0 开始，只服务本次浏览。示意样本 · 非业务读数。')}</div>
  `, { className: 's9-el-quiz-panel', attrs: `aria-labelledby="el-quiz-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 识别台 / IDENTIFY BENCH', '四选一 · 作答即判分 · 只在本页内存') })}`;

  /* ---------- 03 电路册 ---------- */
  const circuits = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="el-circuits-h">电路册：8 个单元，分 4 条泳道</h3>
    <div class="s9-el-lanes">${S9.EL_LANES.map(S9.elLane).join('')}</div>
    <div class="s9-el-foot">${F.note(`${P.circuits} 个单元按原文描述归成 ${P.lanes} 条泳道：连接 2、选频 1、整流与滤波 3、放大与振荡 2；组内保持 core 源顺序。泳道名与提示只说明读法，不新增电路；每条原文整句仍在卡片里。`)}</div>
  `, { className: 's9-el-circuits-panel', attrs: `aria-labelledby="el-circuits-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 电路册 / CIRCUIT LANES', `${P.circuits} 单元 · ${P.lanes} 条泳道 · 原文照录`) })}`;

  /* ---------- 04 公式台 ---------- */
  const formulas = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="el-formulas-h">公式台：8 条关键公式</h3>
    <ol class="s9-el-formulas">${S9.EL_FORMULAS.map(S9.elFormula).join('')}</ol>
    <div class="s9-el-foot">${F.note('8 条公式按 core 源顺序；主行的表达式与单位说明都从原文拆出，整句仍保留在「原文」行。本板不提供输入框、不代算、不做单位换算；需要计算时去 /tools 的对应工具。')}</div>
  `, { className: 's9-el-formulas-panel', attrs: `aria-labelledby="el-formulas-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('04 公式台 / FORMULA DESK', `${P.formulas} 条 · 原文照录 · 不含计算器`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-el-after-body">
      <div class="s9-el-after-cell">
        <div class="s9-el-after-head">
          <span class="s9-el-after-no s9-mono">01</span>
          <span class="s9-el-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-el-after-figure"><span class="s9-el-after-num s9-mono">3</span><span class="s9-el-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /electronics → 基础 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-el-after-cell">
        <div class="s9-el-after-head">
          <span class="s9-el-after-no s9-mono">02</span>
          <span class="s9-el-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-el-after-figure"><span class="s9-el-after-num s9-mono">${P.related}</span><span class="s9-el-after-unit s9-mono">条</span></div>
        <h3>相关主题</h3>
        <div class="s9-el-topics">${S9.EL_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-el-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-el-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-el-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-el-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-el-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-el-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 340px 符号墙；读数 4 格；01 三组（3 / 4 / 3 卡）；02 主卡 + 320px 三态栏；03 四条泳道横排；04 公式 2 列；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，符号墙整宽（≤ 460px）；读数 2 × 2；01 每组 2 列；02 主卡与三态栏上下排；03 泳道两列；04 公式 2 列；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '符号墙 4 × 3；读数 2 × 2；01 单列；02 选项 1 列、三态纵排；03 泳道单列；04 公式单列；页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题 3 条由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-el-layouts-foot">${F.note('本页除识别台外没有输入、判分以外的筛选、详情、排序或本地存储；识别台的计数只在内存，因此没有加载 / 错误 / 空态可画。版式只重排，不改变章节顺序。')}</div>
  `, { className: 's9-el-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-el-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('元件'), `${P.parts} 种：名称 / 符号与单位 / 作用`, 'ham_web_core::electronics::COMPONENTS', F.badge('静态数据', 'accent')],
          [F.mono('电路单元'), `${P.circuits} 个：名称 / 说明`, 'ham_web_core::electronics::CIRCUITS', F.badge('静态数据', 'accent')],
          [F.mono('公式'), `${P.formulas} 条：名称 / 表达式与说明`, 'ham_web_core::electronics::FORMULAS', F.badge('静态数据', 'accent')],
          [F.mono('识别台'), `${P.parts} 题源；四选一；正确 / 错误计数只在内存`, 'component_quiz.rs · 同一张 COMPONENTS 表', F.badge('页内交互 · 不落盘')],
          [F.mono('页面头计数'), `${P.parts} 元件 · ${P.circuits} 电路 · ${P.formulas} 公式 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('分族'), `${P.groupsP} 组：无源 ${P.passive} / 半导体 ${P.semi} / 磁与保护 ${P.mag}`, '设计板派生 · 只按原文用途归组', F.badge('派生')],
          [F.mono('符号'), `${P.parts} 枚通用符号：电阻 / 电容 / 电感 / 二极管 / LED / BJT / FET / 变压器 / 晶振 / 保险丝`, '设计板绘制 · 示意，不标型号与数值', F.badge('示意图')],
          [F.mono('公式主行'), '8 条表达式与单位说明', 'FORMULAS 原文拆分 · 整句仍保留', F.badge('原文摘录')],
          [F.mono('页尾自测'), '/electronics → 基础，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：滤波器与双工器 · 测量仪表 · 电源与电池`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段正文经 kt_tracked 挂知识库词典（${P.i18n} 组键，en / es；符号与单位串不新增翻译）；页头标题 / 副标题与区块标题走 t()`, 'data/knowledge-i18n/{en,es}/electronics.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（electronics_data_populated 断言：元件 ≥ 8 / 电路 ≥ 6 / 公式 ≥ 6）；识别台题库恒有 10 条；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；识别台计数只在内存', '页面与识别台均无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '本页不代算、不做单位换算；计算器与测量工具属于 /tools、/filters、/meters', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`符号墙、分族、泳道、公式主行与识别台三态都是版式层：core 只有 ${P.parts} 种元件 + ${P.circuits} 个电路单元 + ${P.formulas} 条公式（${P.segments} 段原文）；派生层不改写任何读数。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（COMPONENT BOX / IDENTIFY BENCH / CIRCUIT LANES / FORMULA DESK）是设计标注，不是产品译文。')}
  `, { className: 's9-el-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-el-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 符号墙 + 四档读法）→ 4 项读数 → 01 元件册 → 02 识别台 → 03 电路册 → 04 公式台 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · .s9-option'],
          ['差异清单', `本页 = ${P.parts} 种元件 + ${P.circuits} 个电路单元 + ${P.formulas} 条公式 + 1 个四选一识别台；无搜索 / 筛选 / 详情 / 存储 / 计算器。`],
          ['相邻页面', '/filters 滤波器与双工器；/meters 测量仪表；/power 电源与电池；/tools 是小工具集合。'],
          ['覆盖路由', '/electronics · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-el-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TOOLS', 'tools 族 · 静态速查 + 页内识别') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-el-page">
    ${head}
    ${readout}
    ${parts}
    ${quiz}
    ${circuits}
    ${formulas}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
