/* S9 CONSOLE · s9/src/pages/pg_mobile.js · 车载 / 移动电台（/mobile）页面级板
   功能基线：crates/app/src/pages/mobile.rs
   + crates/core/src/mobile.rs::{MOBILE_CONCEPTS（4 条：术语 / 说明）,
     MOBILE_INSTALL（4 条：要点 / 说明）, MOBILE_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/mobile → 设备）与「相关主题」3 条。
   版面：页头（身份 + 整车安装图）→ 4 项读数
        → 01 核心概念（C1–C4）→ 02 安装要点（P1–P4 四工位）
        → 03 操作要点（4 条行车与呼号规则）→ 04 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   20 段原文（4 × 2 + 4 × 2 + 4）都是 core 的逐字快照；整车安装图、
   P/C 落点、工位标签、短名与关键行只服务扫读。页面没有输入、判分、筛选、
   详情、计算或存储。真实口径与差异见
   docs/design/modern/s9-mobile-page-redesign.md。 */

/* 核心概念：术语 / 说明逐字照录；station / key 是版式落点与摘词。 */
S9.MOB_CONCEPTS = [
  {
    id: 'rig',
    no: 'C1',
    term: '车台',
    en: 'MOBILE RIG',
    tone: 'blue',
    station: '车内 · 主机',
    key: 'VHF/UHF · 25–50W',
    desc: '安装在车辆上的 VHF/UHF 收发信机，功率通常 25–50W。',
  },
  {
    id: 'battery',
    no: 'C2',
    term: '直连电瓶',
    en: 'DIRECT TO BATTERY',
    tone: 'gold',
    station: '车头 · 电瓶',
    key: '避开点烟器限流',
    desc: '电源线直接接电瓶，避免点烟器限流与共模噪声。',
  },
  {
    id: 'ignition',
    no: 'C3',
    term: '点火噪声',
    en: 'IGNITION NOISE',
    tone: 'accent',
    station: '车头 · 点火系统',
    key: '滤波 + 屏蔽',
    desc: '发动机点火系统产生的脉冲干扰，需滤波与屏蔽抑制。',
  },
  {
    id: 'rfground',
    no: 'C4',
    term: '射频接地',
    en: 'RF GROUND',
    tone: 'green',
    station: '天线座 · 车身',
    key: '改善辐射 · 降低噪声',
    desc: '天线系统与车身良好搭铁，改善辐射并降低噪声。',
  },
];

/* 安装要点：原句逐字照录；bay / key / chips 是呈现派生。 */
S9.MOB_INSTALL = [
  {
    id: 'power',
    no: 'P1',
    name: '电源',
    en: 'POWER',
    tone: 'gold',
    glyph: 'battery',
    bay: '车头 · 电瓶舱',
    key: '正负极 · 保险丝 · 线径',
    chips: ['正负极接电瓶', '保险丝', '线径', '减小压降'],
    text: '正负极均接电瓶，串接合适保险丝，线径足够粗以减小压降。',
  },
  {
    id: 'antenna',
    no: 'P2',
    name: '天线',
    en: 'ANTENNA',
    tone: 'blue',
    glyph: 'antenna',
    bay: '车顶 · 中央',
    key: '磁吸 / 夹边 · 车顶中央',
    chips: ['磁吸', '夹边', '车顶中央', '车身地网'],
    text: '磁吸或夹边固定，尽量装在车顶中央，用车身作地网。',
  },
  {
    id: 'noise',
    no: 'P3',
    name: '降噪',
    en: 'NOISE',
    tone: 'accent',
    glyph: 'choke',
    bay: '点火系统 · 馈线',
    key: '点火滤波 · 磁环',
    chips: ['点火滤波', '磁环', '屏蔽层', '共模电流'],
    text: '点火系统加滤波，馈线绕磁环抑制屏蔽层共模电流。',
  },
  {
    id: 'ground',
    no: 'P4',
    name: '接地',
    en: 'GROUND',
    tone: 'green',
    glyph: 'earth',
    bay: '天线座 · 车身金属',
    key: '可靠连接 · 编织带',
    chips: ['天线座', '车身金属', '可靠连接', '接地编织带'],
    text: '天线座与车身金属可靠连接，必要时加装接地编织带。',
  },
];

/* 操作要点：原句逐字照录；short / scene / key 是摘词。 */
S9.MOB_TIPS = [
  {
    no: '01',
    short: '驾驶',
    en: 'DRIVING',
    tone: 'red',
    scene: '行驶中 · 法规',
    key: '安全优先',
    text: '行驶中操作电台须遵守当地法规，优先保证驾驶安全。',
  },
  {
    no: '02',
    short: '起伏',
    en: 'MOBILE',
    tone: 'blue',
    scene: '移动中 · 传播',
    key: '多径起伏 · 正常',
    text: '移动中信号受多径与遮挡影响出现起伏，属正常现象。',
  },
  {
    no: '03',
    short: '禁区',
    en: 'PARKED',
    tone: 'accent',
    scene: '停车 · 危险区域',
    key: '远离易燃环境',
    text: '停车操作时远离加油站等危险区域，避免在易燃环境中发射。',
  },
  {
    no: '04',
    short: '后缀',
    en: 'SUFFIX',
    tone: 'violet',
    scene: '呼号 · 移动标识',
    key: '/M 陆地 · /MM 海上',
    text: '呼号后缀 /M 表示陆地移动操作，/MM 表示海上移动。',
  },
];

/* core::related::RELATED['/mobile'] 的三条目标（顺序即外壳展示顺序）。 */
S9.MOB_RELATED = [
  { name: '电源与电池', route: '/power' },
  { name: '天线型式', route: '/antennas' },
  { name: '射频安全', route: '/safety' },
];

/* 整车安装图上的 5 枚标记：P 是工位，C 是概念；坐标按 380 × 210 的视图。 */
S9.MOB_PINS = [
  { p: 'P1', c: 'C2', tone: 'gold', x: 15.3, y: 61.9, label: '电源 / 直连电瓶' },
  { p: 'C1', tone: 'blue', x: 68.4, y: 60, label: '车台 · 车内主机' },
  { p: 'P2', tone: 'blue', x: 54.2, y: 14.3, label: '天线 · 车顶中央' },
  { p: 'P3', c: 'C3', tone: 'accent', x: 48.9, y: 49.5, label: '降噪 / 点火噪声' },
  { p: 'P4', c: 'C4', tone: 'green', x: 40.5, y: 66.7, label: '接地 / 射频接地' },
];

S9.MOB_COUNT = {
  concepts: S9.MOB_CONCEPTS.length,
  install: S9.MOB_INSTALL.length,
  tips: S9.MOB_TIPS.length,
  strings: S9.MOB_CONCEPTS.length * 2 + S9.MOB_INSTALL.length * 2 + S9.MOB_TIPS.length,
  unique: new Set([
    ...S9.MOB_CONCEPTS.flatMap(c => [c.term, c.desc]),
    ...S9.MOB_INSTALL.flatMap(b => [b.name, b.text]),
    ...S9.MOB_TIPS.map(t => t.text),
  ]).size,
  pins: S9.MOB_PINS.length,
  workPoints: S9.MOB_INSTALL.length,
  search: S9.MOB_CONCEPTS.length + S9.MOB_INSTALL.length + S9.MOB_TIPS.length,
  quiz: 3,
  related: S9.MOB_RELATED.length,
  i18n: S9.MOB_CONCEPTS.length * 2 + S9.MOB_INSTALL.length * 2 + S9.MOB_TIPS.length,
};

S9.MOB_TEXT = {
  kicker: 'EQUIPMENT / MOBILE',
  title: '车载 / 移动电台',
  en: 'MOBILE STATION',
  sub: '车台安装 · 电源布线 · 噪声抑制',
  concept: '01 核心概念 / CONCEPTS',
  install: '02 安装要点 / INSTALL',
  tips: '03 操作要点 / OPERATING',
  after: '04 页尾 / AFTER',
};

/* ---------- 工位字形：只画安装位置，不标线径与功率 ---------- */
S9.mobGlyph = (kind) => {
  const open = '<svg class="s9-mob-glyph" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    battery: '<rect x="3" y="6" width="16" height="10" rx="1.5"/><path d="M19 9h3v4h-3M6 4v2M16 4v2M7 11h3M14 11h3"/>',
    antenna: '<path d="M12 4v13"/><path d="M6 9l6-5 6 5"/><path d="M8 17h8M6 20h12"/>',
    choke: '<path d="M3 10c2-4 4 4 6 0s4 4 6 0 4 4 6 0"/><circle cx="12" cy="16" r="2.5"/>',
    earth: '<path d="M12 3v9"/><path d="M6 12h12M8 15h8M10 18h4"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 整车安装图 ---------- */
S9.mobPin = (p) => `<span class="s9-mob-pin" data-tone="${p.tone}" style="--mob-x:${p.x}%;--mob-y:${p.y}%" aria-hidden="true"><b class="s9-mono">${p.p}</b>${p.c ? `<i class="s9-mono">${p.c}</i>` : ''}</span>`;

S9.mobMap = () => `<div class="s9-mob-map" role="group" aria-label="整车安装示意：P1 电源、P2 天线、P3 降噪、P4 接地四条安装要点，C1 车台、C2 直连电瓶、C3 点火噪声、C4 射频接地四条核心概念">
  <div class="s9-mob-map-head"><span>整车安装图 / INSTALL MAP</span><span class="s9-mono">P1–P4 · C1–C4</span></div>
  <div class="s9-mob-map-body">
    <svg class="s9-mob-car" viewBox="0 0 380 210" fill="none" aria-hidden="true" focusable="false">
      <path class="s9-mob-car-road" d="M6 196h368"/>
      <path class="s9-mob-car-body" d="M24 178V142q0-12 14-14l50-8 44-34q8-7 20-7h84q13 0 22 8l46 33 40 8q14 2 14 14v36"/>
      <path class="s9-mob-car-floor" d="M24 178h332"/>
      <path class="s9-mob-car-window" d="M148 88h42v28h-78z"/>
      <path class="s9-mob-car-window" d="M200 88h36l34 28h-70z"/>
      <circle class="s9-mob-car-wheel" cx="94" cy="178" r="17"/>
      <circle class="s9-mob-car-wheel" cx="288" cy="178" r="17"/>
      <path class="s9-mob-car-antenna" d="M206 79V34"/>
      <circle class="s9-mob-car-tip" cx="206" cy="31" r="3"/>
      <path class="s9-mob-car-plane" d="M176 79h60"/>
      <rect class="s9-mob-car-rig" x="218" y="124" width="30" height="15" rx="2"/>
      <path class="s9-mob-car-feed" d="M218 131h-18v-52h6"/>
      <circle class="s9-mob-car-choke" cx="200" cy="112" r="5"/>
      <rect class="s9-mob-car-battery" x="48" y="140" width="26" height="18" rx="2"/>
      <path class="s9-mob-car-fuse" d="M92 149h12"/>
      <path class="s9-mob-car-power" d="M61 158v10h172v-29"/>
      <path class="s9-mob-car-ground" d="M206 79q-18 17-38 33v38"/>
      <path class="s9-mob-car-noise" d="M96 132l4-6 4 6 4-6 4 6"/>
      <path class="s9-mob-car-earth" d="M160 150h16M163 154h10M166 158h4"/>
    </svg>
    ${S9.MOB_PINS.map(S9.mobPin).join('')}
  </div>
  <div class="s9-mob-legend" role="list" aria-label="四条安装要点的工位">
    ${S9.MOB_INSTALL.map(b => `<span class="s9-mob-legend-cell" data-tone="${b.tone}" role="listitem"><b class="s9-mono">${b.no}</b>${escText(b.name)}</span>`).join('')}
  </div>
  <p class="s9-mob-map-note">只画安装位置与线路走向；P1–P4 对应 02 四条工位，C1–C4 对应 01 四条概念。不标线径、保险丝安培数、功率、频率或机型。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 01 概念卡 ---------- */
S9.mobConcept = (c) => {
  const [where, at] = c.station.split(' · ');
  return `<article class="s9-mob-concept" data-tone="${c.tone}" id="mob-concept-${c.id}">
  <div class="s9-mob-concept-head">
    <span class="s9-mob-concept-no s9-mono" aria-hidden="true">${c.no}</span>
    <h4>${escText(c.term)}</h4>
    <span class="s9-mob-concept-en s9-mono">${escText(c.en)}</span>
  </div>
  <p class="s9-mob-concept-station"><span class="s9-mono">${escText(where)}</span>${escText(at)}</p>
  <p class="s9-mob-concept-desc">${escText(c.desc)}</p>
  <span class="s9-mob-concept-key">${escText(c.key)}</span>
</article>`;
};

/* ---------- 02 工位卡 ---------- */
S9.mobBay = (b) => `<article class="s9-mob-bay" data-tone="${b.tone}" id="mob-bay-${b.id}">
  <div class="s9-mob-bay-head">
    <span class="s9-mob-bay-no s9-mono" aria-hidden="true">${b.no}</span>
    ${S9.mobGlyph(b.glyph)}
    <span class="s9-mob-bay-en s9-mono">${escText(b.en)}</span>
  </div>
  <div class="s9-mob-bay-title">
    <h4>${escText(b.name)}</h4>
    <span class="s9-mob-bay-where">${escText(b.bay)}</span>
  </div>
  <p class="s9-mob-bay-key">${escText(b.key)}</p>
  <div class="s9-mob-bay-chips">${b.chips.map(c => `<span>${escText(c)}</span>`).join('')}</div>
  <p class="s9-mob-bay-text">${escText(b.text)}</p>
</article>`;

/* ---------- 03 操作卡 ---------- */
S9.mobTip = (t) => {
  const [when, at] = t.scene.split(' · ');
  return `<article class="s9-mob-tip" data-tone="${t.tone}" id="mob-tip-${t.no}">
  <div class="s9-mob-tip-head">
    <span class="s9-mob-tip-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-mob-tip-short">${escText(t.short)}</span>
    <span class="s9-mob-tip-en s9-mono">${escText(t.en)}</span>
  </div>
  <p class="s9-mob-tip-scene"><span class="s9-mono">${escText(when)}</span>${escText(at)}</p>
  <p class="s9-mob-tip-key">${escText(t.key)}</p>
  <p class="s9-mob-tip-text">${escText(t.text)}</p>
</article>`;
};

/* ---------- 页面板 ---------- */
S9.B.pg_mobile = () => {
  const C = S9.MOB_COUNT;
  const contract = S9.routeDataContract('/mobile', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-mob-head" ${S9.attrI(1)}>
    <div class="s9-mob-head-main">
      <span class="s9-mob-kicker s9-mono">${S9.MOB_TEXT.kicker}</span>
      <div class="s9-mob-title-row">
        <h2 class="s9-h s9-mob-title">${S9.MOB_TEXT.title}</h2>
        <span class="s9-mob-title-en s9-mono">${S9.MOB_TEXT.en}</span>
        <span class="s9-mob-count s9-mono">${C.concepts} 个核心概念 · ${C.install} 条安装要点 · ${C.tips} 条操作要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-mob-sub">${escText(S9.MOB_TEXT.sub)}</p>
      <p class="s9-mob-intro">把一台车台装进车里：先认四个词（车台、直连电瓶、点火噪声、射频接地），再按四个工位装（电源、天线、降噪、接地），最后记住四条行车与呼号规则。本页只做安装与操作速查，不接电台、不测电压、不列线径与机型；电源与电池属于 /power，天线型式属于 /antennas，射频安全属于 /safety。</p>
      <div class="s9-mob-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-mob-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>认四个词</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">B</b>装四工位</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>记四条操作</span>
      </div>
      <div class="s9-mob-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-mob-bound"><span class="s9-mono">SCOPE</span>本页只做安装与操作速查；电源与电池属于 /power，天线型式属于 /antennas，射频安全属于 /safety。</p>
    </div>
    <div class="s9-mob-head-side">${S9.mobMap()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-mob-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('mob', C.concepts, '个', '核心概念', '车台 / 直连电瓶 / 点火噪声 / 射频接地', 'blue')}
    ${F.readoutCard('mob', C.install, '条', '安装要点', '电源 → 天线 → 降噪 → 接地', 'gold')}
    ${F.readoutCard('mob', C.tips, '条', '操作要点', '驾驶 / 起伏 / 禁区 / 后缀', 'green')}
    ${F.readoutCard('mob', C.strings, '段', '原文', '4 × 2 + 4 × 2 + 4', 'violet')}
  </div>`;

  /* ---------- 01 核心概念 ---------- */
  const concept = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mob-concept-h">核心概念：四个术语与车上的落点</h3>
    <p class="s9-mob-intro-p">四个词分别落在车里的一段：车台是主机，直连电瓶在车头，点火噪声来自发动机舱，射频接地落在天线座与车身。C1–C4 与页头安装图上的标记一一对应；落点只服务扫读，概念本身只有「术语 + 说明」两段原文。</p>
    <div class="s9-mob-concepts">${S9.MOB_CONCEPTS.map(S9.mobConcept).join('')}</div>
    <div class="s9-mob-foot">${F.note('4 条术语与说明逐字照录 ham_web_core::mobile::MOBILE_CONCEPTS；落点（车内 / 电瓶 / 点火系统 / 车身）与关键行是呈现派生，不新增器件、线径或测量值。本页不展开电路图，也不给保险丝安培数。')}</div>
  `, { className: 's9-mob-concepts-panel', attrs: `aria-labelledby="mob-concept-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MOB_TEXT.concept, `${C.concepts} 个 · C1–C4 车上的位置 · 原文照录`) })}`;

  /* ---------- 02 安装要点 ---------- */
  const install = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mob-install-h">安装要点：电源、天线、降噪、接地四个工位</h3>
    <p class="s9-mob-intro-p">四条安装要点就是四个工位：电源从电瓶直接取电，天线尽量落在车顶中央，降噪同时处理点火系统与馈线共模电流，接地把天线座与车身金属可靠连起来。P1–P4 与页头安装图一一对应；工位名、关键行与 chips 只做摘词，完整做法仍以每条原句为准。</p>
    <div class="s9-mob-bays">${S9.MOB_INSTALL.map(S9.mobBay).join('')}</div>
    <div class="s9-mob-foot">${F.note('4 条安装要点逐字照录 ham_web_core::mobile::MOBILE_INSTALL；工位名（车头电瓶舱 / 车顶中央 / 点火与馈线 / 天线座与车身）、关键行与 chips 是呈现派生，不改写原句。本页不标线径、保险丝安培数、功率、频率或机型。')}</div>
  `, { className: 's9-mob-install-panel', attrs: `aria-labelledby="mob-install-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MOB_TEXT.install, `${C.install} 条 · P1–P4 四工位 · 原文照录`) })}`;

  /* ---------- 03 操作要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mob-tips-h">操作要点：行车、信号起伏、危险区域与呼号后缀</h3>
    <p class="s9-mob-intro-p">四条操作要点覆盖行驶、移动、停车与呼号四个场合：行驶中先保证驾驶安全，移动中的起伏是传播现象，停车时远离危险区域，呼号用 /M 与 /MM 标明移动状态。短名与场合只做摘词，规则本身仍是每条原句。</p>
    <div class="s9-mob-tips">${S9.MOB_TIPS.map(S9.mobTip).join('')}</div>
    <div class="s9-mob-foot">${F.note('4 条操作要点逐字照录 ham_web_core::mobile::MOBILE_TIPS；短名（驾驶 / 起伏 / 禁区 / 后缀）与场合标签是摘词，不改写原句。本页不提供法规条文、路线建议或通联计划。')}</div>
  `, { className: 's9-mob-tips-panel', attrs: `aria-labelledby="mob-tips-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MOB_TEXT.tips, `${C.tips} 条 · 行车 / 传播 / 安全 / 呼号 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mob-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-mob-after-body">
      <div class="s9-mob-after-cell">
        <div class="s9-mob-after-head"><span class="s9-mob-after-no s9-mono">01</span><span class="s9-mob-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-mob-after-figure"><span class="s9-mob-after-num s9-mono">${C.quiz}</span><span class="s9-mob-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /mobile → 设备 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-mob-after-cell">
        <div class="s9-mob-after-head"><span class="s9-mob-after-no s9-mono">02</span><span class="s9-mob-after-flag s9-mono">静态登记</span></div>
        <div class="s9-mob-after-figure"><span class="s9-mob-after-num s9-mono">${C.related}</span><span class="s9-mob-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-mob-after-topics">${S9.MOB_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-mob-after-cell">
        <div class="s9-mob-after-head"><span class="s9-mob-after-no s9-mono">03</span><span class="s9-mob-after-flag s9-mono">未挂载</span></div>
        <div class="s9-mob-after-figure"><span class="s9-mob-after-num s9-mono">—</span><span class="s9-mob-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">MobilePage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-mob-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-mob-after', attrs: `aria-labelledby="mob-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MOB_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['4 条概念', '4 张落点卡：术语 / 说明 / 车上位置', '单测钉住'],
    ['4 条安装', '4 张工位卡：P1–P4 / 工位 / 关键行 / chips / 原句', '原文照录'],
    ['4 条操作', '4 张操作卡：短名 / 场合 / 关键行 / 原句', '原文照录'],
    ['20 段原文', '4 × 2 + 4 × 2 + 4，全部上页', '原文照录'],
    ['整车安装图', 'P1–P4 与 C1–C4 共 5 枚标记', '呈现派生'],
    ['四工位', '车头电瓶舱 / 车顶中央 / 点火与馈线 / 天线座与车身', '呈现派生'],
    ['概念落点', '车内主机 / 电瓶 / 点火系统 / 车身', '呈现派生'],
    ['页尾自测', '/mobile → 设备，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'MobilePage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '12 条：4 概念 + 4 安装 + 4 操作', '外壳能力'],
    ['译文缺失', '20 段均有 en / es；缩写按原文', '译文层'],
    ['窄屏', '单列重排，安装图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 条概念、4 条安装与 4 条操作都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-mob-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-mob-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-mob-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-mob-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-mob-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 整车安装图；4 项读数一行；01 概念 2×2；02 工位 2×2；03 操作 2×2；04 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，安装图整宽且 ≤ 460px；4 项读数一行；01 / 02 / 03 保持两列；04 三格（≤ 900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；安装图图例 2×2；01 / 02 / 03 单列；04 单列；长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 20 段原文；安装图与标记按容器缩放，图例 2×2，页面无横向滚动。')}
    </div>
    <div class="s9-mob-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-mob-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-mob-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 radio-tower / 签名 read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::mobile::MOBILE_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('安装要点'), `${C.install} 条 × 2 字段：要点 / 说明（逐字）`, 'ham_web_core::mobile::MOBILE_INSTALL', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${C.tips} 条（逐字）`, 'ham_web_core::mobile::MOBILE_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '核心概念 / 安装要点 / 操作要点', 'data/i18n/{zh,en,es}/knowledge.json · common.*', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.concepts} 个 · ${C.install} 条 · ${C.tips} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('整车安装图'), `汽车侧视 + 电源 / 射频 / 接地三条线 + ${C.pins} 枚 P/C 标记`, '按 4 条概念与 4 条安装原文画位置；站名是设计标注', F.badge('示意样本')],
          [F.mono('C1–C4 落点'), 'C1 车内主机 · C2 电瓶 · C3 点火系统 · C4 天线座与车身', '呈现派生 · 不新增器件与布线', F.badge('呈现派生')],
          [F.mono('四工位'), 'P1 车头电瓶舱 · P2 车顶中央 · P3 点火与馈线 · P4 天线座与车身', '原文摘词；不标线径与安培数', F.badge('示意样本')],
          [F.mono('页尾自测'), '/mobile → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：电源与电池 · 天线型式 · 射频安全`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：4 概念 + 4 安装 + 4 操作`, 'core::search::pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 段：mobile.json 20 键`, 'data/knowledge-i18n/{en,es}', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（mobile_data_populated）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('未渲染常量'), 'POWER / POWER_SUPPLY / ANTENNAS / SAFETY 的读数在本页未引入；电池与供电属于 /power 与 /power-supply', 'power.rs · power_supply.rs · antennas.rs · safety.rs', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.concepts} × 2 + ${C.install} × 2 + ${C.tips} = ${C.strings}；${C.unique} 个唯一字符串。整车安装图、P/C 标记、工位标签、短名与关键行都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（CONCEPTS / INSTALL / OPERATING）是设计标注，不是产品译文。')}
  `, { className: 's9-mob-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 概念第一行', '页头身份 + **整车安装图** + 4 项读数 + 三步读法'],
    ['结构', '概念 / 安装 / 操作三块平铺', '**01 概念 → 02 安装 → 03 操作 → 04 页尾**'],
    ['编号', '三块无编号、视觉等权', '01 / 02 / 03 / 04 与正文顺序一致'],
    ['概念', '两列定义列表，没有车上位置', '**4 张落点卡**：术语 / 说明 / 车内位置 / 关键行'],
    ['安装', '两列定义列表，工位不明', '**4 张工位卡**：P1–P4 / 字形 / 工位 / chips / 原句'],
    ['操作', '4 条无序列表', '**4 张操作卡**：短名 / 场合 / 关键行 / 原句'],
    ['页尾', '自测 + 相关主题，与正文视觉等权', '位置与行为不变，收进「04 页尾」并补「溯源未挂载」'],
    ['手机', '定义列表纵向堆叠', '单列卡片；安装图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页定义列表', '整车安装语言：车侧视、电源 / 射频 / 接地三条线、P/C 标记；全部带「示意」口径'],
    ['能力', '20 段原文', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-mob-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-mobile-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-mob-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-mob-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 安装图 + 读法）→ 4 项读数 → 01 概念 → 02 安装 → 03 操作 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条 × 2 字段 + ${C.install} 条 × 2 字段 + ${C.tips} 条要点 + 整车安装图；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/power 电源与电池；/antennas 天线型式；/safety 射频安全；/transceiver 收发信机；/power-supply 电源供应；/grounding 接地。'],
          ['覆盖路由', '/mobile · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-mob-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · EQUIPMENT', 'equipment 族 · 静态速查 + 安装页') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-mob-page">
    ${head}
    ${readout}
    ${concept}
    ${install}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
