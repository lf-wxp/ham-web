/* S9 CONSOLE · s9/src/pages/pg_rfi.js · 射频干扰与电磁兼容（/rfi）页面级板
   功能基线：crates/app/src/pages/rfi.rs（KnowledgePage + 3 个静态区块）
   + crates/core/src/rfi.rs::{RFI_SOURCES 6 对, RFI_SOLUTIONS 8 对, RFI_TIPS 6 条}
   + 路由外壳追加的「自测 3 题」（/rfi → 安全，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 双向追踪图）→ 5 项读数
        → 01 干扰对象（方向读数 3/2/1 + 受扰端 4 + 噪声源 2）
        → 02 抑制手段链（M1 判断门 + 4 站 7 件）
        → 03 现场要点（S1–S6，S5 含三组磁材）
        → 04 页尾位置
        → 状态 / 版式 / 契约 / 改版 / 族级。

   34 段原文（6 × 2 + 8 × 2 + 6）都是 core 的逐字快照；方向标签、4+2 分组、
   4 站站位、磁材条与摘词只服务扫读，不新增判断步骤、数值或抑制效果。
   core 另有 FERRITE_MIXES / EMC_REGULATIONS，产品页未渲染，本板不引入。
   真实口径与差异见 docs/design/modern/s9-rfi-page-redesign.md。 */

/* 六个干扰对象：术语 / 说明逐字照录。
   group 只按「受扰端 / 噪声源」归组；dir 只在原句或同页手段 / 要点能点名时标注，
   音响两条都没有，保持 unstated。 */
S9.RFI_SOURCES = [
  {
    id: 'tv',
    no: '01',
    group: 'victim',
    dir: 'out',
    tone: 'blue',
    glyph: 'tv',
    en: 'TV / SET-TOP',
    name: '电视 / 机顶盒',
    key: '画面条纹 · 啸叫 · 遥控失灵',
    text: '大功率发射导致画面条纹、啸叫或遥控失灵，最常见于 HF 发射。',
  },
  {
    id: 'phone',
    no: '02',
    group: 'victim',
    dir: 'out',
    tone: 'blue',
    glyph: 'phone',
    en: 'PHONE / ADSL',
    name: '电话 / ADSL',
    key: '调制解调器掉线 · 电话线入口加滤波器',
    text: '调制解调器受 HF 干扰掉线，需在电话线入口加装滤波器。',
  },
  {
    id: 'audio',
    no: '03',
    group: 'victim',
    dir: 'unstated',
    tone: 'blue',
    glyph: 'audio',
    en: 'AUDIO / AMP',
    name: '音响 / 功放',
    key: '音频线拾取射频 · 喇叭里听到广播',
    text: '音频线拾取射频信号，整流后从喇叭中听到广播声。',
  },
  {
    id: 'cable',
    no: '04',
    group: 'victim',
    dir: 'out',
    tone: 'blue',
    glyph: 'cable',
    en: 'CABLE TV',
    name: '有线电视',
    key: '分配器 / 接头屏蔽不良 · 换屏蔽件',
    text: '屏蔽不良的分配器与接头易引入干扰，需换屏蔽件。',
  },
  {
    id: 'led',
    no: '05',
    group: 'noise',
    dir: 'in',
    tone: 'red',
    glyph: 'led',
    en: 'LED / SMPS',
    name: 'LED 灯 / 开关电源',
    key: '宽频噪声 · 反向干扰中短波接收',
    text: '向电网与空间辐射宽频噪声，反向干扰中短波接收。',
  },
  {
    id: 'charger',
    no: '06',
    group: 'noise',
    dir: 'in',
    tone: 'red',
    glyph: 'charger',
    en: 'CHARGER / INVERTER',
    name: '充电器 / 变频器',
    key: '开关电源谐波 · 污染接收',
    text: '开关电源谐波污染接收，劣质充电器尤为明显。',
  },
];

/* 两组：只重排呈现，组内保持 core 原序。 */
S9.RFI_GROUPS = [
  {
    key: 'victim',
    name: '受扰端',
    en: 'VICTIMS',
    countLabel: '4 个',
    hint: '电视 / 电话 / 音响 / 有线电视',
    tone: 'blue',
  },
  {
    key: 'noise',
    name: '噪声源',
    en: 'NOISE SOURCES',
    countLabel: '2 个',
    hint: 'LED / 开关电源 · 充电器 / 变频器',
    tone: 'red',
  },
];

/* 方向读数：按原句措辞与同页点名整理，不替原句补判断。 */
S9.RFI_DIRS = [
  { key: 'out', label: '出站', en: 'OUTBOUND', count: 3, names: '电视 / 电话 / 有线电视', tone: 'accent' },
  { key: 'in', label: '入站', en: 'INBOUND', count: 2, names: 'LED / 充电器', tone: 'blue' },
  { key: 'unstated', label: '原句未写方向', en: 'UNSTATED', count: 1, names: '音响', tone: 'gold' },
];

/* 八个抑制手段：名称 / 说明逐字照录。
   stage 只按原句里的名词归位；M1 是判断门，不进四站。 */
S9.RFI_METHODS = [
  {
    id: 'gate',
    no: 'M1',
    stage: 'gate',
    tone: 'violet',
    glyph: 'gate',
    en: 'DIRECTION',
    name: '确定干扰方向',
    key: '出站 / 入站 · 全页的入口',
    text: '先判断干扰是出站（自己干扰别人）还是入站（别人干扰自己）。',
  },
  {
    id: 'lpf',
    no: 'M2',
    stage: 'tx',
    tone: 'accent',
    glyph: 'lpf',
    en: 'LPF',
    name: '低通滤波器',
    key: '发射端 · 抑制谐波',
    text: '发射端加低通滤波器，抑制谐波对电视、电话的干扰。',
  },
  {
    id: 'choke',
    no: 'M3',
    stage: 'feed',
    tone: 'gold',
    glyph: 'choke',
    en: 'COMMON-MODE CHOKE',
    name: '共模扼流圈',
    key: '馈线 · 抑制屏蔽层共模电流',
    text: '馈线绕磁环（巴伦），抑制馈线屏蔽层上的共模电流。',
  },
  {
    id: 'ground',
    no: 'M4',
    stage: 'feed',
    tone: 'gold',
    glyph: 'ground',
    en: 'RF GROUND',
    name: '良好接地',
    key: '设备外壳 · 降低射频电位',
    text: '降低设备外壳射频电位，减少不必要的辐射与耦合。',
  },
  {
    id: 'shield',
    no: 'M5',
    stage: 'device',
    tone: 'green',
    glyph: 'shield',
    en: 'SHIELD',
    name: '屏蔽',
    key: '敏感设备 · 金属屏蔽罩',
    text: '对敏感设备加装金属屏蔽罩，减小信号耦合路径。',
  },
  {
    id: 'bead',
    no: 'M6',
    stage: 'device',
    tone: 'green',
    glyph: 'bead',
    en: 'FERRITE / FEED-THROUGH',
    name: '磁珠 / 穿心电容',
    key: '电源线与信号线 · 滤高频',
    text: '在设备电源线与信号线上加磁珠、穿心电容滤除高频。',
  },
  {
    id: 'preselector',
    no: 'M7',
    stage: 'rx',
    tone: 'blue',
    glyph: 'preselector',
    en: 'BPF / PRESELECTOR',
    name: '接收端带通 / 预选器',
    key: '接收前端 · 抑制带外能量',
    text: '强信号环境下先用带通滤波器或预选器抑制带外能量，避免前端过载去敏。',
  },
  {
    id: 'notch',
    no: 'M8',
    stage: 'rx',
    tone: 'blue',
    glyph: 'notch',
    en: 'NOTCH / ATTENUATOR',
    name: '陷波器 / 衰减器',
    key: '固定强干扰 · 陷波；整体过载 · 衰减',
    text: '对固定的强干扰（本地广播、邻近中继）用陷波器抑制；整体过载时先加衰减器。',
  },
];

/* 四站：位置带，不是施工顺序。 */
S9.RFI_STAGES = [
  { key: 'tx', no: 'ST 1', name: '发射端', en: 'TX', hint: '低通 · 1 件', tone: 'accent' },
  { key: 'feed', no: 'ST 2', name: '馈线与接地', en: 'FEED & GROUND', hint: '共模扼流圈 / 良好接地 · 2 件', tone: 'gold' },
  { key: 'device', no: 'ST 3', name: '设备与线缆', en: 'DEVICE & LINE', hint: '屏蔽 / 磁珠 · 2 件', tone: 'green' },
  { key: 'rx', no: 'ST 4', name: '接收端', en: 'RX', hint: '带通 / 陷波 · 2 件', tone: 'blue' },
];

/* 六条现场要点：原文逐字照录；tag / en / key 是摘词。 */
S9.RFI_TIPS = [
  {
    no: 'S1',
    tag: '沟通',
    en: 'COURTESY',
    tone: 'gold',
    glyph: 'chat',
    key: '先自查 → 再沟通 → 必要时请管理机构',
    text: '先礼后兵：出现干扰先自查，再与邻居沟通，必要时请无线电管理机构协助。',
  },
  {
    no: 'S2',
    tag: '功率',
    en: 'POWER',
    tone: 'accent',
    glyph: 'power',
    key: '功率 · 天线高度 与干扰成正比',
    text: '发射功率、天线高度与干扰成正比，必要时降低功率或调整天线方向。',
  },
  {
    no: 'S3',
    tag: '隔离',
    en: 'SEPARATION',
    tone: 'green',
    glyph: 'separation',
    key: '馈线远离电话线 / 有线电视线 / 电源线',
    text: '馈线尽量远离电话线、有线电视线与电源线，减小感应耦合。',
  },
  {
    no: 'S4',
    tag: '接头',
    en: 'CONNECTORS',
    tone: 'blue',
    glyph: 'connector',
    key: 'VHF/UHF 干扰电视：先查接头与分配器',
    text: 'VHF/UHF 干扰电视时，优先检查接头与分配器的屏蔽是否完好。',
  },
  {
    no: 'S5',
    tag: '磁材',
    en: 'FERRITE',
    tone: 'violet',
    glyph: 'ferrite',
    wide: true,
    material: true,
    key: '31 型 1.8–30MHz · 43 型 5–50MHz · 61 型 200MHz 以上',
    text: '绕共模扼流圈前先选材质：1.8–30MHz 用 31 型、5–50MHz 用 43 型、200MHz 以上用 61 型。',
  },
  {
    no: 'S6',
    tag: '过载',
    en: 'OVERLOAD',
    tone: 'red',
    glyph: 'overload',
    wide: true,
    band: true,
    key: '强信号区先怀疑前端过载与互调，不是天线',
    text: '强信号区接收变差先怀疑前端过载去敏与互调，而不是「天线不好」——加衰减器或预选器验证。',
  },
];

/* S5 原句里的三组「型号 + 频段」，只拆成三格，不引入 FERRITE_MIXES 的说明。 */
S9.RFI_MATERIAL = [
  { type: '31 型', band: '1.8–30MHz', tone: 'violet' },
  { type: '43 型', band: '5–50MHz', tone: 'violet' },
  { type: '61 型', band: '200MHz 以上', tone: 'violet' },
];

/* core::related::RELATED['/rfi'] 的三条目标（顺序即外壳展示顺序）。 */
S9.RFI_RELATED = [
  { name: '接地与防雷', board: 'pg_grounding' },
  { name: '滤波器与双工器', board: 'pg_filters' },
  { name: '射频安全', board: 'pg_safety' },
];

S9.RFI_COUNT = {
  sources: S9.RFI_SOURCES.length,
  victims: S9.RFI_SOURCES.filter(s => s.group === 'victim').length,
  noises: S9.RFI_SOURCES.filter(s => s.group === 'noise').length,
  out: S9.RFI_SOURCES.filter(s => s.dir === 'out').length,
  inbound: S9.RFI_SOURCES.filter(s => s.dir === 'in').length,
  unstated: S9.RFI_SOURCES.filter(s => s.dir === 'unstated').length,
  methods: S9.RFI_METHODS.length,
  chain: S9.RFI_METHODS.length - 1,
  stages: S9.RFI_STAGES.length,
  tips: S9.RFI_TIPS.length,
  material: S9.RFI_MATERIAL.length,
  strings: S9.RFI_SOURCES.length * 2 + S9.RFI_METHODS.length * 2 + S9.RFI_TIPS.length,
  unique: new Set([
    ...S9.RFI_SOURCES.flatMap(s => [s.name, s.text]),
    ...S9.RFI_METHODS.flatMap(m => [m.name, m.text]),
    ...S9.RFI_TIPS.map(t => t.text),
  ]).size,
  search: S9.RFI_SOURCES.length + S9.RFI_METHODS.length + S9.RFI_TIPS.length,
  related: S9.RFI_RELATED.length,
  quiz: 3,
  i18n: S9.RFI_SOURCES.length * 2 + S9.RFI_METHODS.length * 2 + S9.RFI_TIPS.length,
};

S9.RFI_TEXT = {
  kicker: 'ADVANCED / RFI · EMC',
  title: '射频干扰与电磁兼容',
  en: 'RFI TRACE BENCH',
  sub: 'RFI · EMC · 干扰排查与抑制',
  sources: '01 干扰对象 / SOURCES',
  methods: '02 抑制手段链 / METHOD CHAIN',
  tips: '03 现场要点 / FIELD NOTES',
  after: '04 页尾 / AFTER',
};

/* ---------- 卡片字形：只画对象与器件轮廓，不标频率或效果 ---------- */
S9.rfiGlyph = (kind) => {
  const open = '<svg class="s9-rfi-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    tv: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M8 21h8M12 17v4M7 9h6M7 12h4"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/><path d="M15 4h5v5"/>',
    audio: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8a5 5 0 0 1 0 8M19.5 5.5a9 9 0 0 1 0 13"/>',
    cable: '<rect x="3" y="8" width="6" height="8" rx="1"/><rect x="15" y="8" width="6" height="8" rx="1"/><path d="M9 12h6M5 8V6M7 8V6M17 16v2M19 16v2"/>',
    led: '<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 .8-1.5 2-1.5 4h-5c0-2-.5-3.2-1.5-4z"/>',
    charger: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 7h4M9 21v-2M15 21v-2M12 10v5M10 12h4"/>',
    tx: '<path d="M4 20V9l8-5 8 5v11"/><path d="M8 20v-6h8v6M12 4V2"/>',
    rx: '<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M7 12h6M7 15h3M17 12v4M15 14h4"/>',
    lpf: '<path d="M3 12h5l2-5h4l2 5h5"/><path d="M3 17h18"/>',
    choke: '<path d="M4 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/><path d="M3 18h18"/>',
    ground: '<path d="M12 3v9M5 12h14M7 16h10M9 20h6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8 12l3 3 5-6"/>',
    bead: '<path d="M4 12h3l2-5 4 10 3-5h4"/><circle cx="12" cy="12" r="9" opacity=".28"/>',
    preselector: '<path d="M3 16h4l3-8 4 12 3-6h4"/><path d="M3 20h18"/>',
    notch: '<path d="M3 9h18M3 15h18"/><path d="M9 5v14M15 5v14" opacity=".4"/>',
    gate: '<path d="M4 6h16M4 18h16"/><path d="M8 10l4-4 4 4M8 14l4 4 4-4"/>',
    chat: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    power: '<path d="M12 21V7M8 21h8M7 7h10M9 4h6"/><path d="M17 10a6 6 0 0 1 0 8M20 7a10 10 0 0 1 0 14"/>',
    separation: '<path d="M4 6v12M20 6v12M8 12h8M13 9l3 3-3 3"/>',
    connector: '<path d="M9 3v5M15 3v5M7 8h10v5a5 5 0 0 1-10 0z"/><path d="M12 18v3"/>',
    ferrite: '<ellipse cx="12" cy="12" rx="8" ry="5"/><ellipse cx="12" cy="12" rx="3" ry="1.8"/><path d="M4 12h2M18 12h2"/>',
    overload: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l5-6"/><path d="M4 18h16"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 页头双向追踪图 ---------- */
S9.rfiMap = () => `<div class="s9-rfi-map" role="group" aria-label="双向追踪示意：出站是本台发射经谐波与馈线共模电流到达电视、电话、音响与有线电视四个受扰端；入站是 LED 灯 / 开关电源与充电器 / 变频器产生的宽频噪声进入本台接收。图只画方向与两端，不标功率、场强或抑制效果。">
  <div class="s9-rfi-map-head"><span>双向追踪图 / TWO-WAY TRACE</span><span class="s9-mono">示意 · 非按比例</span></div>
  <div class="s9-rfi-map-body">
    <div class="s9-rfi-lane" data-lane="out">
      <div class="s9-rfi-lane-tag"><b>出站</b><span class="s9-mono">OUTBOUND · 自己干扰别人</span></div>
      <div class="s9-rfi-lane-flow">
        <div class="s9-rfi-node">
          <span class="s9-rfi-node-glyph">${S9.rfiGlyph('tx')}</span>
          <b>本台发射</b>
          <i class="s9-mono">TX</i>
        </div>
        <div class="s9-rfi-link" aria-hidden="true"><span class="s9-mono">谐波</span><i></i><span class="s9-mono">共模</span></div>
        <div class="s9-rfi-minis">
          <span class="s9-rfi-mini">${S9.rfiGlyph('tv')}<i>电视</i></span>
          <span class="s9-rfi-mini">${S9.rfiGlyph('phone')}<i>电话</i></span>
          <span class="s9-rfi-mini">${S9.rfiGlyph('audio')}<i>音响</i></span>
          <span class="s9-rfi-mini">${S9.rfiGlyph('cable')}<i>有线</i></span>
        </div>
      </div>
    </div>
    <div class="s9-rfi-map-gate"><span class="s9-rfi-map-gate-no s9-mono">M1</span><b>先判断方向</b><span class="s9-mono">出站 / 入站</span></div>
    <div class="s9-rfi-lane" data-lane="in">
      <div class="s9-rfi-lane-tag"><b>入站</b><span class="s9-mono">INBOUND · 别人干扰自己</span></div>
      <div class="s9-rfi-lane-flow">
        <div class="s9-rfi-minis s9-rfi-minis--noise">
          <span class="s9-rfi-mini">${S9.rfiGlyph('led')}<i>LED / 开关电源</i></span>
          <span class="s9-rfi-mini">${S9.rfiGlyph('charger')}<i>充电器 / 变频器</i></span>
        </div>
        <div class="s9-rfi-link" aria-hidden="true"><span class="s9-mono">宽频噪声</span><i></i></div>
        <div class="s9-rfi-node">
          <span class="s9-rfi-node-glyph">${S9.rfiGlyph('rx')}</span>
          <b>本台接收</b>
          <i class="s9-mono">RX</i>
        </div>
      </div>
    </div>
  </div>
  <p class="s9-rfi-map-note">只画「谁 → 谁」与耦合词：出站看本台发射 → 受扰端，入站看噪声源 → 本台接收。图不标功率、场强或抑制效果。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 方向读数 ---------- */
S9.rfiDirBar = () => `<div class="s9-rfi-dirbar" role="list" aria-label="按原句措辞与同页点名整理：出站 3 个（电视 / 电话 / 有线电视），入站 2 个（LED / 充电器），原句未写方向 1 个（音响）。">
  ${S9.RFI_DIRS.map(d => `<div class="s9-rfi-dir" data-tone="${d.tone}" role="listitem">
    <div class="s9-rfi-dir-main"><b class="s9-mono">${d.count}</b><span>${escText(d.label)}</span></div>
    <span class="s9-rfi-dir-en s9-mono">${escText(d.en)}</span>
    <i>${escText(d.names)}</i>
  </div>`).join('')}
  <p class="s9-rfi-dir-note">出站按原句「大功率发射」或同页手段 / 要点点名同一受扰端整理；入站按「反向干扰…接收」「污染接收」整理；音响两条都没有，保持「未写明」。</p>
</div>`;

/* ---------- 01 干扰对象卡 ---------- */
S9.rfiSource = (s) => {
  const dirLabel = { out: '出站', in: '入站', unstated: '未写明' }[s.dir];
  return `<article class="s9-rfi-source" data-tone="${s.tone}" id="rfi-source-${s.id}">
  <div class="s9-rfi-source-head">
    <span class="s9-rfi-no s9-mono" aria-hidden="true">${s.no}</span>
    <span class="s9-rfi-source-glyph">${S9.rfiGlyph(s.glyph)}</span>
    <span class="s9-rfi-source-en s9-mono">${escText(s.en)}</span>
  </div>
  <h4>${escText(s.name)}</h4>
  <p class="s9-rfi-source-key">${escText(s.key)}</p>
  <p class="s9-rfi-source-text">${escText(s.text)}</p>
  <div class="s9-rfi-source-foot">
    <span class="s9-rfi-source-kind s9-mono">${s.group === 'victim' ? '受扰端' : '噪声源'}</span>
    <span class="s9-rfi-dir-tag" data-dir="${s.dir}">${dirLabel}</span>
  </div>
</article>`;
};

/* ---------- 02 判断门 ---------- */
S9.rfiGate = () => {
  const g = S9.RFI_METHODS[0];
  return `<article class="s9-rfi-gate" data-tone="violet" id="rfi-method-${g.id}">
  <div class="s9-rfi-gate-head">
    <span class="s9-rfi-no s9-mono" aria-hidden="true">${g.no}</span>
    <span class="s9-rfi-gate-flag s9-mono">判断门 / GATE</span>
    <span class="s9-rfi-gate-glyph">${S9.rfiGlyph(g.glyph)}</span>
    <span class="s9-rfi-gate-en s9-mono">${escText(g.en)}</span>
  </div>
  <div class="s9-rfi-gate-body">
    <div class="s9-rfi-gate-copy">
      <h4>${escText(g.name)}</h4>
      <p class="s9-rfi-gate-key">${escText(g.key)}</p>
      <p class="s9-rfi-gate-text">${escText(g.text)}</p>
    </div>
    <div class="s9-rfi-gate-split" role="list" aria-label="原句的两个方向：出站是自己干扰别人，入站是别人干扰自己">
      <span data-tone="accent" role="listitem"><b>出站</b><i>自己干扰别人</i></span>
      <span data-tone="blue" role="listitem"><b>入站</b><i>别人干扰自己</i></span>
    </div>
  </div>
  <p class="s9-rfi-gate-note">原句只分两个方向；后续七件按作用位置排，不按方向归类，也不提供判断仪器或步骤。</p>
</article>`;
};

/* ---------- 02 处置件卡 ---------- */
S9.rfiMethod = (m) => `<article class="s9-rfi-method" data-tone="${m.tone}" id="rfi-method-${m.id}">
  <div class="s9-rfi-method-head">
    <span class="s9-rfi-no s9-mono" aria-hidden="true">${m.no}</span>
    <span class="s9-rfi-method-glyph">${S9.rfiGlyph(m.glyph)}</span>
    <span class="s9-rfi-method-en s9-mono">${escText(m.en)}</span>
  </div>
  <h4>${escText(m.name)}</h4>
  <p class="s9-rfi-method-key">${escText(m.key)}</p>
  <p class="s9-rfi-method-text">${escText(m.text)}</p>
</article>`;

/* ---------- 03 现场要点卡 ---------- */
S9.rfiTip = (t) => {
  const material = t.material
    ? `<div class="s9-rfi-material" role="list" aria-label="S5 原句里的三组磁材型号与频段：31 型 1.8–30MHz，43 型 5–50MHz，61 型 200MHz 以上">
        ${S9.RFI_MATERIAL.map(m => `<div class="s9-rfi-material-cell" data-tone="${m.tone}" role="listitem">
          <b class="s9-mono">${escText(m.type)}</b>
          <span class="s9-mono">${escText(m.band)}</span>
        </div>`).join('')}
      </div>
      <p class="s9-rfi-material-note">三格只拆 S5 原句的「型号 + 频段」；材质说明与其它型号不在产品页，也不在本板。</p>`
    : '';
  return `<article class="s9-rfi-tip${t.wide ? ' s9-rfi-tip--wide' : ''}${t.band ? ' s9-rfi-tip--band' : ''}" data-tone="${t.tone}" id="rfi-tip-${t.no}">
  <div class="s9-rfi-tip-head">
    <span class="s9-rfi-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-rfi-tip-glyph">${S9.rfiGlyph(t.glyph)}</span>
    <span class="s9-rfi-tip-tag">${escText(t.tag)}</span>
    <span class="s9-rfi-tip-en s9-mono">${escText(t.en)}</span>
  </div>
  <p class="s9-rfi-tip-key">${escText(t.key)}</p>
  <p class="s9-rfi-tip-text">${escText(t.text)}</p>
  ${material}
</article>`;
};

/* ---------- 页面板 ---------- */
S9.B.pg_rfi = () => {
  const C = S9.RFI_COUNT;
  const contract = S9.routeDataContract('/rfi', 'advanced');
  const methodsByStage = (key) => S9.RFI_METHODS.filter(m => m.stage === key);

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-rfi-head" ${S9.attrI(1)}>
    <div class="s9-rfi-head-main">
      <span class="s9-rfi-kicker s9-mono">${S9.RFI_TEXT.kicker}</span>
      <div class="s9-rfi-title-row">
        <h2 class="s9-h s9-rfi-title">${S9.RFI_TEXT.title}</h2>
        <span class="s9-rfi-title-en s9-mono">${S9.RFI_TEXT.en}</span>
        <span class="s9-rfi-count s9-mono">${C.sources} 个干扰对象 · ${C.methods} 条抑制手段 · ${C.tips} 条现场要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-rfi-sub">${escText(S9.RFI_TEXT.sub)}</p>
      <p class="s9-rfi-intro">本页只回答三个问题：干扰是谁干扰谁（出站 / 入站）、打到哪里（4 个受扰端 + 2 个噪声源）、沿哪一段下手（发射端 → 馈线与接地 → 设备与线缆 → 接收端）。先把方向定下来，再看两端，最后沿四站读七件处置；原文仍是唯一事实，方向、分组、站位与摘词只服务扫读。</p>
      <div class="s9-rfi-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-rfi-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">A</b>定方向</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">B</b>认两端</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">C</b>沿链选</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">D</b>核要点</span>
      </div>
      <div class="s9-rfi-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-rfi-bound"><span class="s9-mono">SCOPE</span>本页只做干扰排查速查；接地与防雷属于 <a href="#/pg_grounding" data-act="go" data-board="pg_grounding">/grounding</a>，滤波器器件属于 <a href="#/pg_filters" data-act="go" data-board="pg_filters">/filters</a>，射频安全属于 <a href="#/pg_safety" data-act="go" data-board="pg_safety">/safety</a>，接收环境属于 <a href="#/pg_noise" data-act="go" data-board="pg_noise">/noise</a>。</p>
    </div>
    <div class="s9-rfi-head-side">${S9.rfiMap()}</div>
  </div>`;

  /* ---------- 5 项读数 ---------- */
  const readout = `<div class="s9-rfi-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('rfi', C.sources, '个', '干扰对象', `${C.victims} 受扰端 + ${C.noises} 噪声源`, 'blue')}
    ${F.readoutCard('rfi', C.methods, '条', '抑制手段', `1 判断门 + ${C.chain} 处置件`, 'violet')}
    ${F.readoutCard('rfi', C.stages, '站', '作用位置', '发射端 → 馈线与接地 → 设备与线缆 → 接收端', 'gold')}
    ${F.readoutCard('rfi', C.tips, '条', '现场要点', `S5 含 ${C.material} 组磁材`, 'green')}
    ${F.readoutCard('rfi', C.strings, '段', '原文', '6×2 + 8×2 + 6', 'accent')}
  </div>`;

  /* ---------- 01 干扰对象 ---------- */
  const sources = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rfi-sources-h">干扰对象：四个受扰端与两个噪声源，按原句措辞与同页点名标注出站 / 入站</h3>
    <p class="s9-rfi-intro-p">六条按「干扰打到哪里」分两组：前四条是家里的受扰设备（电视、电话、音响、有线电视），后两条是向电网与空间辐射噪声的源头（LED / 开关电源、充电器 / 变频器）。分组只按原句的受扰端 / 噪声源归，不改写原句；方向标签按原句措辞与同页点名整理，未写明的保持未写明。</p>
    ${S9.rfiDirBar()}
    <div class="s9-rfi-source-groups">
      ${S9.RFI_GROUPS.map(g => `<div class="s9-rfi-source-group">
        <div class="s9-rfi-group-head">
          <span class="s9-rfi-group-name">${escText(g.name)}</span>
          <span class="s9-rfi-group-en s9-mono">${escText(g.en)}</span>
          <i>${escText(g.countLabel)} · ${escText(g.hint)}</i>
        </div>
        <div class="s9-rfi-sources s9-rfi-sources--${g.key}">
          ${S9.RFI_SOURCES.filter(s => s.group === g.key).map(S9.rfiSource).join('')}
        </div>
      </div>`).join('')}
    </div>
    <div class="s9-rfi-foot">${F.note(`${C.sources} 条术语与说明逐字照录 ham_web_core::rfi::RFI_SOURCES；4 + 2 分组、${C.out} / ${C.inbound} / ${C.unstated} 方向读数与摘词是呈现派生。音响原句没有方向词，也没有同名手段 / 要点，保持「未写明」，不补出站或入站结论。`)}</div>
  `, { className: 's9-rfi-sources-panel', attrs: `aria-labelledby="rfi-sources-h" ${S9.attrI(3)}`, bodyClassName: '', tag: 'section', head: F.panelHead(S9.RFI_TEXT.sources, `常见干扰源 · ${C.sources} 个 · 原文照录`) })}`;

  /* ---------- 02 抑制手段链 ---------- */
  const chain = `<div class="s9-rfi-chain" role="list" aria-label="四站作用位置：发射端、馈线与接地、设备与线缆、接收端">
    ${S9.RFI_STAGES.map(st => {
      const items = methodsByStage(st.key);
      return `<div class="s9-rfi-stage" data-tone="${st.tone}" role="listitem">
        <div class="s9-rfi-stage-head">
          <span class="s9-rfi-stage-no s9-mono" aria-hidden="true">${st.no}</span>
          <b>${escText(st.name)}</b>
          <span class="s9-rfi-stage-en s9-mono">${escText(st.en)}</span>
          <i>${escText(st.hint)}</i>
        </div>
        <div class="s9-rfi-stage-cards">
          ${items.map(S9.rfiMethod).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>`;

  const methods = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rfi-methods-h">抑制手段：先判断出站或入站，再按发射端、馈线与接地、设备与线缆、接收端四站读七件处置</h3>
    <p class="s9-rfi-intro-p">第 1 条不是器件，而是整页的入口：先判断出站还是入站。剩下七条按作用位置排到四个站：发射端（低通）、馈线与接地（共模扼流圈、良好接地）、设备与线缆（屏蔽、磁珠 / 穿心电容）、接收端（带通 / 预选器、陷波器 / 衰减器）。站位是按原句里的「发射端 / 馈线 / 设备外壳 / 敏感设备 / 电源线与信号线 / 接收端」摘出的，不是施工顺序。</p>
    ${S9.rfiGate()}
    <div class="s9-rfi-chain-rail" aria-hidden="true">
      <span>TX 发射端</span><i>→</i><span>FEED & GROUND 馈线与接地</span><i>→</i><span>DEVICE & LINE 设备与线缆</span><i>→</i><span>RX 接收端</span>
      <em>位置带 · 不是施工顺序</em>
    </div>
    ${chain}
    <div class="s9-rfi-foot">${F.note(`${C.methods} 条名称与说明逐字照录 ham_web_core::rfi::RFI_SOLUTIONS；M1 判断门、四站站位、编号与摘词是呈现派生。原句没有给出器材参数、接线图、施工顺序或抑制效果读数。`)}</div>
  `, { className: 's9-rfi-methods-panel', attrs: `aria-labelledby="rfi-methods-h" ${S9.attrI(4)}`, bodyClassName: '', tag: 'section', head: F.panelHead(S9.RFI_TEXT.methods, `排查与抑制手段 · ${C.methods} 条 · 原文照录`) })}`;

  /* ---------- 03 现场要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rfi-tips-h">现场要点：沟通、功率、隔离、接头、磁材与接收过载六条并列检查项</h3>
    <p class="s9-rfi-intro-p">六条是并列检查项，不是执行顺序：S1 沟通与自查、S2 功率与天线、S3 馈线隔离、S4 接头屏蔽、S5 磁材选择、S6 接收过载。S5 是唯一带数字的一条，单独把 31 / 43 / 61 三档材质抽成一条速查带；数字只来自原句。</p>
    <div class="s9-rfi-tips">
      ${S9.RFI_TIPS.map(S9.rfiTip).join('')}
    </div>
    <div class="s9-rfi-foot">${F.note(`${C.tips} 条逐字照录 ham_web_core::rfi::RFI_TIPS；S1–S6 编号、tag、en 与 keyline 是摘词。S5 的三格只拆原句的「型号 + 频段」，不引入未渲染的 FERRITE_MIXES 说明，也不补其它型号。`)}</div>
  `, { className: 's9-rfi-tips-panel', attrs: `aria-labelledby="rfi-tips-h" ${S9.attrI(5)}`, bodyClassName: '', tag: 'section', head: F.panelHead(S9.RFI_TEXT.tips, `处理要点 · ${C.tips} 条 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rfi-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-rfi-after-body">
      <div class="s9-rfi-after-cell">
        <div class="s9-rfi-after-head"><span class="s9-rfi-after-no s9-mono">01</span><span class="s9-rfi-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-rfi-after-figure"><span class="s9-rfi-after-num s9-mono">${C.quiz}</span><span class="s9-rfi-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /rfi → 安全 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-rfi-after-cell">
        <div class="s9-rfi-after-head"><span class="s9-rfi-after-no s9-mono">02</span><span class="s9-rfi-after-flag s9-mono">静态登记</span></div>
        <div class="s9-rfi-after-figure"><span class="s9-rfi-after-num s9-mono">${C.related}</span><span class="s9-rfi-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-rfi-after-topics">${S9.RFI_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-rfi-after-cell">
        <div class="s9-rfi-after-head"><span class="s9-rfi-after-no s9-mono">03</span><span class="s9-rfi-after-flag s9-mono">未挂载</span></div>
        <div class="s9-rfi-after-figure"><span class="s9-rfi-after-num s9-mono">—</span><span class="s9-rfi-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">RfiPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-rfi-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-rfi-after', attrs: `aria-labelledby="rfi-after-h" ${S9.attrI(6)}`, bodyClassName: '', tag: 'section', head: F.panelHead(S9.RFI_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 个干扰对象', '4 张受扰端卡 + 2 张噪声源卡；术语与说明逐字', '原文照录'],
    ['3 / 2 / 1 方向', `出站 ${C.out} · 入站 ${C.inbound} · 原句未写方向 ${C.unstated}（音响）`, '呈现派生'],
    ['8 条抑制手段', `1 张 M1 判断门通栏 + ${C.stages} 站 ${C.chain} 张处置卡`, '原文照录'],
    ['4 站位置', '发射端 → 馈线与接地 → 设备与线缆 → 接收端', '呈现派生'],
    ['6 条现场要点', 'S1–S4 两列，S5 / S6 通栏', '原文照录'],
    ['3 组磁材', '31 型 1.8–30MHz / 43 型 5–50MHz / 61 型 200MHz 以上', '原文摘出'],
    ['34 段原文', '6×2 + 8×2 + 6，全部上页，0 段折叠', '原文照录'],
    ['页头追踪图', '出站 / 入站两车道 + 4 受扰端 + 2 噪声源 + M1 门', '示意样本'],
    ['方向标签', '电视 / 电话 / 有线电视 = 出站；LED / 充电器 = 入站；音响未写明', '呈现派生'],
    ['页尾自测', '/rfi → 安全，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'RfiPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', `${C.search} 条：${C.sources} 源 + ${C.methods} 手段 + ${C.tips} 要点`, '外壳能力'],
    ['译文覆盖', `${C.i18n} 段均有 en / es；专名按原文`, '译文层'],
    ['窄屏', '单列重排，两车道图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
    ['未渲染常量', 'FERRITE_MIXES / EMC_REGULATIONS 不引入', '边界'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, ['原文照录', '本地题库', '静态数据', '外壳能力'].includes(n) ? 'accent' : ''),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：6 个干扰对象、8 条抑制手段与 6 条现场要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-rfi-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-rfi-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-rfi-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-rfi-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rfi-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 双向追踪图；5 项读数一行；01 方向读数 3 格 + 受扰端 4 列 + 噪声源 2 列；02 M1 通栏 + 4 站 7 件；03 两列 + S5 / S6 通栏；04 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，追踪图整宽且 ≤ 460px；5 项读数一行；01 受扰端与噪声源都收两列；02 四站收两列；03 保持两列；04 三格（≤ 900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2 + 1；01 / 02 / 03 单列；方向读数三格纵排；追踪图四枚受扰端收 2×2；04 单列；长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 34 段原文；追踪图与节点按容器缩放，方向读数三格单列，页面无横向滚动。')}
    </div>
    <div class="s9-rfi-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-rfi-layouts-panel', bodyClassName: '', head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rfi-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /rfi · 标题 射频干扰与电磁兼容（注册表标题 射频干扰排查）· 分组 advanced · 图标 shield-x · 签名 Read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('干扰源'), `${C.sources} 条 × 2 字段：名称 / 说明（逐字）`, 'ham_web_core::rfi::RFI_SOURCES', F.badge('静态数据', 'accent')],
          [F.mono('抑制手段'), `${C.methods} 条 × 2 字段：名称 / 说明（逐字）`, 'ham_web_core::rfi::RFI_SOLUTIONS', F.badge('静态数据', 'accent')],
          [F.mono('现场要点'), `${C.tips} 条（逐字）`, 'ham_web_core::rfi::RFI_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '常见干扰源 / 排查与抑制手段 / 处理要点', 'data/i18n/{zh,en,es}/common.json', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.sources} 个 · ${C.methods} 条 · ${C.stages} 站 · ${C.tips} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('方向读数'), `${C.out} 出站 / ${C.inbound} 入站 / ${C.unstated} 未写明`, 'RFI_SOURCES 原句措辞 + 同页手段 / 要点点名；音响不补方向', F.badge('呈现派生')],
          [F.mono('4 + 2 分组'), `${C.victims} 受扰端 + ${C.noises} 噪声源`, '按原句的受扰设备 / 噪声源归组', F.badge('呈现派生')],
          [F.mono('四站站位'), '发射端 → 馈线与接地 → 设备与线缆 → 接收端', 'RFI_SOLUTIONS 原句名词摘出；不是施工顺序', F.badge('呈现派生')],
          [F.mono('磁材条'), '31 型 1.8–30MHz / 43 型 5–50MHz / 61 型 200MHz 以上', 'RFI_TIPS[5] 原句的型号 + 频段', F.badge('原文摘出')],
          [F.mono('页头追踪图'), '出站 / 入站两车道 + 4 受扰端 + 2 噪声源 + M1 门', '按 RFI_SOLUTIONS[0] 与 RFI_SOURCES 画方向；不标功率或场强', F.badge('示意样本')],
          [F.mono('页尾自测'), '/rfi → 安全，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：接地与防雷 · 滤波器与双工器 · 射频安全`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：${C.sources} 源 + ${C.methods} 手段 + ${C.tips} 要点`, 'core::search::pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 段：rfi.json 34 个渲染键（共 54 键）`, 'data/knowledge-i18n/{en,es}', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（rfi_data_populated）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('未渲染常量'), 'FERRITE_MIXES（4 × 3）/ EMC_REGULATIONS（4 × 2）不引入', 'rfi.rs · 产品页未渲染', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.sources} × 2 + ${C.methods} × 2 + ${C.tips} = ${C.strings}；${C.unique} 个唯一字符串。方向标签、4 + 2 分组、四站站位、磁材条与摘词都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（SOURCES / METHOD CHAIN / FIELD NOTES）是设计标注，不是产品译文。面板标题里的「常见干扰源 / 排查与抑制手段 / 处理要点」是产品区块标题，保留原词。')}
  `, { className: 's9-rfi-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 第一条干扰源', '页头身份 + **双向追踪图** + 5 项读数 + 四步读法'],
    ['结构', '三块同构卡片平铺', '**01 干扰对象 → 02 抑制手段链 → 03 现场要点 → 04 页尾**'],
    ['编号', '三块无编号、视觉等权', '01–04 与正文顺序一致；干扰源 01–06、手段 M1–M8、要点 S1–S6'],
    ['方向', '埋在「确定干扰方向」一条里', '**3 / 2 / 1 方向读数 + 出站 / 入站追踪图**；未写明的保持未写明'],
    ['干扰源', '两列定义列表，六条等权', '**受扰端 4 + 噪声源 2**，六张设备字形卡；方向标签只在有依据时出现'],
    ['抑制手段', '两列定义列表，八条等权', '**M1 判断门 + 4 站 7 件**：发射端 → 馈线与接地 → 设备与线缆 → 接收端'],
    ['现场要点', '六条项目符号墙', '**S1–S6 卡片**；S5 与 S6 通栏，S5 拆出 31 / 43 / 61 三格磁材条'],
    ['手机', '定义列表纵向堆叠', '单列卡片；追踪图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页定义列表', '**双向追踪语言**：两车道、耦合词、设备字形、四站位置带；全部带「示意」口径'],
    ['能力', '34 段原文', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储 / 合规判定'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-rfi-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-rfi-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-rfi-changed', flush: true, head: F.panelHead('改版对照 / WHAT CHANGED', `旧页 → 新页 · ${changed.length} 条`) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rfi-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 追踪图 + 读法）→ 规模读数 → 01 干扰对象 → 02 抑制手段链 → 03 现场要点 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.sources} 条 × 2 字段 + ${C.methods} 条 × 2 字段 + ${C.tips} 条要点 + 方向读数 + 4 站位置带 + 磁材条；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/grounding 接地与防雷；/filters 滤波器与双工器；/safety 射频安全；/noise 接收环境与噪声；/antenna-installation 天线架设；/power-supply 电源供应；/measurement-lab 测量实验室；/regulations 法规与管理。'],
          ['覆盖路由', '/rfi · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rfi-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ADVANCED', 'advanced 族 · 静态速查 + 干扰页') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-rfi-page">
    ${head}
    ${readout}
    ${sources}
    ${methods}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
