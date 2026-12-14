/* S9 CONSOLE · s9/src/pages/pg_safety.js · 射频安全与电磁防护（/safety）页面级板
   功能基线：crates/app/src/pages/safety/safety_page.rs（5 个静态区块）
   + crates/core/src/safety.rs::{SAR_CONCEPTS 5 对, EXPOSURE_LIMITS 4 对,
     SAFETY_DISTANCE 3 对, SAFETY_TIPS 8 条, ANTENNA_SAFETY 4 条}
   + 路由外壳追加的「自测 3 题」（/safety → 安全，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 曝露分区图）→ 5 项读数
        → 01 基础概念（A1–A5）→ 02 曝露限值（L1–L4 + 口径警示）
        → 03 安全距离（D1–D3）→ 04 操作要点（S1–S8）
        → 05 架设安全（A1–A4）→ 06 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   36 段原文（5 × 2 + 4 × 2 + 3 × 2 + 8 + 4）都是 core 的逐字快照；
   分区图、限值标尺、条形长度、D1–D3 与摘词只服务扫读，不新增限值、
   距离、场强或合规结论。真实口径与差异见
   docs/design/modern/s9-safety-page-redesign.md。 */

/* 基础概念：术语 / 说明逐字照录；role / key 是评估链上的呈现落点。 */
S9.SAFE_CONCEPTS = [
  {
    id: 'sar',
    no: 'A1',
    term: 'SAR 比吸收率',
    en: 'SPECIFIC ABSORPTION RATE',
    role: '吸收',
    tone: 'accent',
    key: 'W/kg · 热效应',
    text: '单位质量组织吸收电磁能量的速率，单位 W/kg，用于衡量电磁辐射对人体组织的热效应。',
  },
  {
    id: 'mpe',
    no: 'A2',
    term: 'MPE 最大允许曝露',
    en: 'MAXIMUM PERMISSIBLE EXPOSURE',
    role: '限值',
    tone: 'blue',
    key: 'V/m · W/m²',
    text: '人体可安全承受的电磁场最大强度，常用电场强度（V/m）或功率密度（W/m²）表示。',
  },
  {
    id: 'field',
    no: 'A3',
    term: '近场 / 远场',
    en: 'NEAR / FAR FIELD',
    role: '场区',
    tone: 'green',
    key: 'r < λ/2π ≈ 0.16λ · 2D²/λ',
    text: '无功近场为 r < λ/(2π) ≈ 0.16λ，此处电场与磁场需分别评估；远场可用功率密度统一描述。对电大尺寸天线，远场起点按 2D²/λ 估算（D 为天线最大尺寸）。',
  },
  {
    id: 'std',
    no: 'A4',
    term: '主要标准',
    en: 'STANDARDS',
    role: '依据',
    tone: 'gold',
    key: 'GB 8702 / ICNIRP / IEEE / FCC',
    text: '中国 GB 8702-2014；国际 ICNIRP 2020、IEEE C95.1-2019；美国 FCC OET-65（分受控 / 非受控环境）。',
  },
  {
    id: 'time',
    no: 'A5',
    term: '平均时间',
    en: 'AVERAGING TIME',
    role: '时间',
    tone: 'violet',
    key: 'GB 6 min · FCC 6 / 30 min',
    text: '限值多为一定时间平均值：GB 8702 为 6 分钟，FCC 受控环境 6 分钟、非受控环境 30 分钟，瞬时峰值可更高。',
    avg: [
      { label: 'GB 8702', min: 6, tone: 'gold' },
      { label: 'FCC 受控', min: 6, tone: 'blue' },
      { label: 'FCC 非受控', min: 30, tone: 'violet' },
    ],
  },
];

/* 环境层限值：L1（EXPOSURE_LIMITS 第 1 条，逐字照录）。 */
S9.SAFE_FIELD = {
  no: 'L1',
  label: '公众曝露 30–3000 MHz',
  value: '12',
  unit: 'V/m',
  power: '0.4',
  powerUnit: 'W/m²',
  text: '电场强度 12 V/m，等效平面波功率密度 0.4 W/m²。',
};

/* 人体层三条 SAR：按全身 → 局部的口径重排，数值与原文不变。
   原文顺序为 L2 公众全身 / L3 公众局部 / L4 职业全身；这里把两条全身放在一起，
   局部 10g 单独一条，避免把 2 W/kg 读成「职业限值的五倍」。 */
S9.SAFE_SAR = [
  {
    no: 'L2',
    key: 'public-body',
    label: '公众曝露 SAR（全身平均）',
    value: 0.08,
    tone: 'green',
    text: '0.08 W/kg（任意 6 分钟平均）。',
  },
  {
    no: 'L4',
    key: 'occ-body',
    label: '职业曝露 SAR（全身平均）',
    value: 0.4,
    tone: 'gold',
    text: '0.4 W/kg。',
  },
  {
    no: 'L3',
    key: 'public-local',
    label: '公众曝露 SAR（局部 10g 平均）',
    value: 2,
    tone: 'red',
    text: '2 W/kg（头、躯干）。',
  },
];

/* S3 原文给出的跨标准差距；数值只从原文摘出，不另算。 */
S9.SAFE_GAP = {
  gb: { label: 'GB 8702 · 公众', value: '0.4 W/m²', sub: '0.04 mW/cm²' },
  fcc: { label: 'FCC 非受控 · 30–300 MHz', value: '2 W/m²', sub: '0.2 mW/cm²' },
  ratios: [
    { band: '30–300 MHz', ratio: '5×' },
    { band: '435 MHz', ratio: '约 7×' },
    { band: '≥ 1.5 GHz', ratio: '25×' },
  ],
  note: 'FCC 数值不可直接用于国内合规判定',
};

/* 三档安全距离：原文逐字照录；big / keyline 只从原句摘词。 */
S9.SAFE_DISTANCES = [
  {
    no: 'D1',
    key: 'handheld',
    short: '手持',
    en: 'HANDHELD',
    label: 'VHF/UHF 手持台（约 5W）',
    big: '30',
    unit: 'cm+',
    tone: 'green',
    keyline: '保守建议 · 非限值依据',
    after: '评估路径 · SAR',
    text: '发射时天线距人体尽量保持 30cm 以上（保守建议，非限值依据；手持台实际按 SAR 路径评估）。',
  },
  {
    no: 'D2',
    key: 'mobile',
    short: '车载',
    en: 'MOBILE',
    label: '车载台（约 25–50W）',
    big: '车外',
    unit: '',
    tone: 'blue',
    keyline: '避开天线辐射主方向',
    after: '控制方式 · 位置规则',
    text: '车外天线，人员避开天线辐射主方向。',
  },
  {
    no: 'D3',
    key: 'base',
    short: '基地',
    en: 'BASE',
    label: '基地台（≥100W）',
    big: '架高',
    unit: '',
    tone: 'gold',
    keyline: '人员勿在天线正前方',
    after: '控制方式 · 架高规则',
    text: '天线架高远离人群，发射时人员勿在天线正前方。',
  },
];

/* 操作要点：8 条原文逐字照录；tag / en / key 是摘词。 */
S9.SAFE_TIPS = [
  {
    no: 'S1',
    key: 'distance',
    tag: '距离',
    en: 'DISTANCE',
    tone: 'blue',
    keyline: '功率越大 · 频率越高 · 增益越高 → 距离越远',
    text: '发射时人与天线应保持安全距离：功率越大、频率越高、天线增益越高，所需距离越远。',
  },
  {
    no: 'S2',
    key: 'siting',
    tag: '架设',
    en: 'SITING',
    tone: 'blue',
    keyline: '高处 · 远离人群 · 避免长时间正对',
    text: '天线应架设于高处并远离人群，避免长时间正对人体方向照射。',
  },
  {
    no: 'S3',
    key: 'standards',
    tag: '标准',
    en: 'STANDARDS',
    tone: 'gold',
    wide: true,
    keyline: '口径不同 · 时间平均 · 不可直接换算',
    text: '各国限值口径不同（GB 8702 / ICNIRP / IEEE C95.1 / FCC OET-65），且多为时间平均值，评估时需注明依据与平均时间。注意同一频段不同标准可差数倍：公众曝露 GB 8702 在 30–3000MHz 为 0.4 W/m²（0.04 mW/cm²），而 FCC 非受控在 30–300MHz 为 0.2 mW/cm²（2 W/m²），相差 5 倍；300MHz 以上 FCC 的限值随频率抬高，差距更大（435MHz 约 7 倍，1.5GHz 以上 25 倍）—— FCC 数值不可直接用于国内合规判定。',
  },
  {
    no: 'S4',
    key: 'lightning',
    tag: '防雷',
    en: 'LIGHTNING',
    tone: 'red',
    keyline: '可靠接地 · 雷雨天断开天线与电源',
    text: '防雷：天线及馈线应可靠接地，雷雨天气断开天线与电源，停止操作。',
  },
  {
    no: 'S5',
    key: 'mains',
    tag: '用电',
    en: 'MAINS',
    tone: 'red',
    keyline: '先断电 · 电容放电 · 挂牌上锁',
    text: '用电安全：检修设备前先断电，大电容充分放电后再触碰电路，断电后挂牌上锁防止误合闸。',
  },
  {
    no: 'S6',
    key: 'battery',
    tag: '电池',
    en: 'BATTERY',
    tone: 'red',
    keyline: '短路大电流 · 氢气 4%–75% · 通风',
    text: '铅酸/锂电池短路会产生大电流导致灼伤、爆炸或火灾。富液式铅酸电池充电会析出氢气与氧气，体积浓度达到 4%–75% 遇火花即爆：必须通风、远离明火与火花，接线时先接负载后通电，拆线先拆负极。',
  },
  {
    no: 'S7',
    key: 'burn',
    tag: '灼伤',
    en: 'RF BURN',
    tone: 'red',
    keyline: '勿触天线 / 馈线 / 未接地的机壳',
    text: '射频灼伤：发射时切勿触碰天线、馈线或未接地的机壳 —— 射频电流会造成深部组织灼伤，且痛感滞后。发射前确认所有接头接牢、机壳接地。',
  },
  {
    no: 'S8',
    key: 'shock',
    tag: '市电',
    en: 'SHOCK',
    tone: 'red',
    wide: true,
    keyline: '1mA / 10mA / 50mA · GFCI / RCD',
    text: '市电触电危害取决于流经人体的电流与路径，而非电压本身：约 1mA 有感知、10mA 无法自主摆脱、50mA 以上可致心室颤动；手—手过胸的路径最危险。潮湿场所应装 GFCI/RCD（美国 Class A 动作电流 4–6mA，人身保护型通常 30mA）。',
  },
];

/* 天线架设安全：4 条原文逐字照录；glyph / key 只做扫读。 */
S9.SAFE_RIGGING = [
  {
    no: 'R1',
    key: 'powerline',
    tag: '电力线',
    en: 'POWER LINE',
    tone: 'red',
    glyph: 'powerline',
    keyline: '倾倒范围 · 绝缘不保证 · 联系停电',
    text: '远离电力线：天线、馈线及其倾倒坠落范围须与架空电力线保持足够安全距离。导线绝缘层不保证安全；金属塔桅会感应并储存电荷，事前应联系供电部门停电。',
  },
  {
    no: 'R2',
    key: 'height',
    tag: '高处',
    en: 'WORK AT HEIGHT',
    tone: 'gold',
    glyph: 'harness',
    keyline: '安全带 · 安全帽 · 雷雨大风停止',
    text: '高处作业系安全带、戴安全帽，雷雨大风天气停止登高作业。',
  },
  {
    no: 'R3',
    key: 'structure',
    tag: '结构',
    en: 'STRUCTURE',
    tone: 'blue',
    glyph: 'mast',
    keyline: '支撑稳固 · 馈线固定 · 避开门窗',
    text: '架设前确认支撑结构稳固，馈线固定牢靠、避开门窗等活动范围。',
  },
  {
    no: 'R4',
    key: 'temporary',
    tag: '临时',
    en: 'TEMPORARY',
    tone: 'green',
    glyph: 'sign',
    keyline: '警示标识 · 防触碰 / 绊倒',
    text: '临时架设应设警示标识，防止他人触碰或绊倒。',
  },
];

/* core::related::RELATED['/safety'] 的三条目标（顺序即外壳展示顺序）。 */
S9.SAFE_RELATED = [
  { name: '接地与防雷', board: 'pg_grounding' },
  { name: '射频干扰排查', board: 'pg_rfi' },
  { name: '天线架设', board: 'pg_antenna_installation' },
];

S9.SAFE_COUNT = {
  concepts: S9.SAFE_CONCEPTS.length,
  limits: S9.SAFE_SAR.length + 1,
  sar: S9.SAFE_SAR.length,
  distances: S9.SAFE_DISTANCES.length,
  tips: S9.SAFE_TIPS.length,
  rigging: S9.SAFE_RIGGING.length,
  strings:
    S9.SAFE_CONCEPTS.length * 2
    + (S9.SAFE_SAR.length + 1) * 2
    + S9.SAFE_DISTANCES.length * 2
    + S9.SAFE_TIPS.length
    + S9.SAFE_RIGGING.length,
  unique: new Set([
    ...S9.SAFE_CONCEPTS.flatMap(c => [c.term, c.text]),
    ...S9.SAFE_SAR.flatMap(s => [s.label, s.text]),
    ...S9.SAFE_DISTANCES.flatMap(d => [d.label, d.text]),
    ...S9.SAFE_TIPS.map(t => t.text),
    ...S9.SAFE_RIGGING.map(r => r.text),
    S9.SAFE_FIELD.label,
    S9.SAFE_FIELD.text,
  ]).size,
  search: S9.SAFE_CONCEPTS.length + (S9.SAFE_SAR.length + 1)
    + S9.SAFE_DISTANCES.length + S9.SAFE_TIPS.length + S9.SAFE_RIGGING.length,
  quiz: 3,
  related: S9.SAFE_RELATED.length,
  i18n: S9.SAFE_CONCEPTS.length * 2 + (S9.SAFE_SAR.length + 1) * 2
    + S9.SAFE_DISTANCES.length * 2 + S9.SAFE_TIPS.length + S9.SAFE_RIGGING.length,
};

S9.SAFE_TEXT = {
  kicker: 'ADVANCED / RF EXPOSURE',
  title: '射频安全与电磁防护',
  en: 'RF SAFETY & EMF PROTECTION',
  sub: 'SAR · 曝露限值 · 安全距离 · 操作要点',
  concept: '01 基础概念 / CONCEPTS',
  limits: '02 曝露限值 / EXPOSURE LIMITS',
  distance: '03 安全距离 / DISTANCE',
  tips: '04 操作要点 / OPERATING',
  rigging: '05 架设安全 / RIGGING',
  after: '06 页尾 / AFTER',
};

/* ---------- 架设字形：只画现场对象，不标尺寸或电压 ---------- */
S9.safeGlyph = (kind) => {
  const open = '<svg class="s9-safe-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    powerline: '<path d="M3 7h18M3 12h18M6 7v5M12 7v5M18 7v5"/><path d="M8 4l-3 16M16 4l3 16"/>',
    harness: '<circle cx="12" cy="6" r="3"/><path d="M6 21l3-7 3 2 3-2 3 7M9 14v-4M15 14v-4M12 11v7"/>',
    mast: '<path d="M10 21L12 3l2 18M8 21h8M7 9h10M8 14h8"/><path d="M4 21h16"/>',
    sign: '<path d="M12 3v18M6 21h12"/><path d="M12 5l7 3-7 3z"/><path d="M5 11h5"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 页头曝露分区图 ---------- */
S9.safeMap = () => `<div class="s9-safe-map" role="group" aria-label="曝露分区示意：天线主方向前方禁止人员停留，近场为 r 小于 λ/2π，远场可用功率密度描述；三档安全距离为手持 30cm 以上、车载车外避开主方向、基地架高远离人群。示意非按比例。">
  <div class="s9-safe-map-head"><span>曝露分区图 / EXPOSURE ZONE</span><span class="s9-mono">示意 · 非按比例</span></div>
  <div class="s9-safe-map-body">
    <svg class="s9-safe-map-svg" viewBox="0 0 380 236" fill="none" aria-hidden="true" focusable="false">
      <path class="s9-safe-ground" d="M8 206h364"/>
      <path class="s9-safe-mast" d="M88 206V54M96 206V54M88 78l8 12M96 78l-8 12M88 108l8 12M96 108l-8 12M88 138l8 12M96 138l-8 12M88 168l8 12M96 168l-8 12"/>
      <path class="s9-safe-mast-base" d="M70 206h44M92 198l-18 8M92 198l18 8"/>
      <path class="s9-safe-boom" d="M92 54h62"/>
      <path class="s9-safe-element" d="M112 44v20M130 40v28M148 46v16"/>
      <circle class="s9-safe-tip" cx="158" cy="54" r="2.6"/>
      <circle class="s9-safe-near" cx="158" cy="54" r="44"/>
      <path class="s9-safe-far" d="M222 18a64 64 0 0 1 0 72M248 6a92 92 0 0 1 0 96"/>
      <path class="s9-safe-beam" d="M168 50l156-28v58z"/>
      <path class="s9-safe-beam-line" d="M168 54h156"/>
      <path class="s9-safe-person-ring" d="M292 186a34 34 0 0 1 68 0"/>
      <g class="s9-safe-person">
        <circle cx="326" cy="136" r="7"/>
        <path d="M326 143v26M314 154h24M326 169l-9 27M326 169l9 27"/>
      </g>
      <path class="s9-safe-check" d="M313 173l8 8 15-18"/>
    </svg>
    <span class="s9-safe-lbl s9-safe-lbl--near">近场 r &lt; λ/2π</span>
    <span class="s9-safe-lbl s9-safe-lbl--far">远场 2D²/λ</span>
    <span class="s9-safe-lbl s9-safe-lbl--beam">主方向 · 勿正对</span>
    <span class="s9-safe-lbl s9-safe-lbl--person">人员区</span>
    <div class="s9-safe-map-legend" role="list" aria-label="三档安全距离">
      <span class="s9-safe-map-chip" data-tone="green" role="listitem"><b class="s9-mono">H</b><i>手持</i><em>30cm+</em></span>
      <span class="s9-safe-map-chip" data-tone="blue" role="listitem"><b class="s9-mono">M</b><i>车载</i><em>车外</em></span>
      <span class="s9-safe-map-chip" data-tone="gold" role="listitem"><b class="s9-mono">B</b><i>基地</i><em>架高</em></span>
    </div>
  </div>
  <p class="s9-safe-map-note">近场边界 r &lt; λ/2π ≈ 0.16λ 与远场起点 2D²/λ 来自 A3；图只画场区、主方向与人员位置，不标增益、场强、功率或具体米数。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 01 概念卡 ---------- */
S9.safeConcept = (c) => {
  const avg = c.avg
    ? `<div class="s9-safe-avg" role="img" aria-label="平均时间：${c.avg.map(a => `${a.label} ${a.min} 分钟`).join('、')}">
        ${c.avg.map(a => `<div class="s9-safe-avg-row" data-tone="${a.tone}"><span class="s9-safe-avg-label">${escText(a.label)}</span><span class="s9-safe-avg-track"><i style="width:${(a.min / 30 * 100).toFixed(1)}%"></i></span><b class="s9-mono">${a.min} min</b></div>`).join('')}
      </div>
      <p class="s9-safe-avg-note">条长按 30 分钟归一 · 只示意平均窗口，不表示曝露强度</p>`
    : '';
  return `<article class="s9-safe-concept${c.avg ? ' s9-safe-concept--wide' : ''}" data-tone="${c.tone}" id="safe-concept-${c.id}">
  <div class="s9-safe-concept-head">
    <span class="s9-safe-no s9-mono" aria-hidden="true">${c.no}</span>
    <span class="s9-safe-role s9-mono">${escText(c.role)}</span>
    <span class="s9-safe-concept-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p class="s9-safe-concept-key">${escText(c.key)}</p>
  <p class="s9-safe-concept-text">${escText(c.text)}</p>
  ${avg}
</article>`;
};

/* ---------- 02 限值卡 ---------- */
S9.safeSarRow = (s) => `<div class="s9-safe-sar-row" data-tone="${s.tone}" role="listitem">
  <div class="s9-safe-sar-label">
    <span class="s9-mono">${s.no}</span>
    <b>${escText(s.label)}</b>
  </div>
  <div class="s9-safe-sar-track" aria-hidden="true"><i style="width:${(s.value / 2 * 100).toFixed(1)}%"></i></div>
  <div class="s9-safe-sar-value"><b class="s9-mono">${s.value}</b><span class="s9-mono">W/kg</span></div>
  <p class="s9-safe-sar-text">${escText(s.text)}</p>
</div>`;

/* ---------- 03 距离卡 ---------- */
S9.safeDistance = (d) => `<article class="s9-safe-dist" data-tone="${d.tone}" id="safe-dist-${d.key}">
  <div class="s9-safe-dist-head">
    <span class="s9-safe-no s9-mono" aria-hidden="true">${d.no}</span>
    <span class="s9-safe-dist-en s9-mono">${escText(d.en)}</span>
  </div>
  <div class="s9-safe-dist-main"><b>${escText(d.big)}</b>${d.unit ? `<span class="s9-mono">${escText(d.unit)}</span>` : ''}</div>
  <p class="s9-safe-dist-label">${escText(d.label)}</p>
  <p class="s9-safe-dist-key">${escText(d.keyline)}</p>
  <p class="s9-safe-dist-text">${escText(d.text)}</p>
  <span class="s9-safe-dist-after">${escText(d.after)}</span>
</article>`;

/* ---------- 04 要点卡 ---------- */
S9.safeTip = (t) => `<article class="s9-safe-tip${t.wide ? ' s9-safe-tip--wide' : ''}" data-tone="${t.tone}" id="safe-tip-${t.no}">
  <div class="s9-safe-tip-head">
    <span class="s9-safe-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-safe-tip-tag">${escText(t.tag)}</span>
    <span class="s9-safe-tip-en s9-mono">${escText(t.en)}</span>
  </div>
  <p class="s9-safe-tip-key">${escText(t.keyline)}</p>
  <p class="s9-safe-tip-text">${escText(t.text)}</p>
</article>`;

/* ---------- 05 架设卡 ---------- */
S9.safeRig = (r) => `<article class="s9-safe-rig" data-tone="${r.tone}" id="safe-rig-${r.no}">
  <div class="s9-safe-rig-head">
    <span class="s9-safe-no s9-mono" aria-hidden="true">${r.no}</span>
    ${S9.safeGlyph(r.glyph)}
    <span class="s9-safe-rig-en s9-mono">${escText(r.en)}</span>
  </div>
  <div class="s9-safe-rig-title"><h4>${escText(r.tag)}</h4><span>${escText(r.keyline)}</span></div>
  <p class="s9-safe-rig-text">${escText(r.text)}</p>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_safety = () => {
  const C = S9.SAFE_COUNT;
  const contract = S9.routeDataContract('/safety', 'advanced');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-safe-head" ${S9.attrI(1)}>
    <div class="s9-safe-head-main">
      <span class="s9-safe-kicker s9-mono">${S9.SAFE_TEXT.kicker}</span>
      <div class="s9-safe-title-row">
        <h2 class="s9-h s9-safe-title">${S9.SAFE_TEXT.title}</h2>
        <span class="s9-safe-title-en s9-mono">${S9.SAFE_TEXT.en}</span>
        <span class="s9-safe-count s9-mono">${C.concepts} 个基础概念 · ${C.limits} 条曝露限值 · ${C.distances} 档安全距离 · ${C.tips + C.rigging} 条安全要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-safe-sub">${escText(S9.SAFE_TEXT.sub)}</p>
      <p class="s9-safe-intro">先读五个量（SAR、MPE、近远场、标准、平均时间），再看 GB 8702 的四条限值，按手持 / 车载 / 基地三档保持距离，最后过八条操作与四条架设要点。本页只做辐射防护参考：不接仪器、不测场强、不算法定合规结论，也不复制邻页的接地与干扰内容。</p>
      <div class="s9-safe-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-safe-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">A</b>认五个量</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">B</b>读四条限值</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>守三档距离</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">D</b>过十二条要点</span>
      </div>
      <div class="s9-safe-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-safe-bound"><span class="s9-mono">SCOPE</span>本页只做辐射防护参考；接地与防雷属于 <a href="#/pg_grounding" data-act="go" data-board="pg_grounding">/grounding</a>，干扰排查属于 <a href="#/pg_rfi" data-act="go" data-board="pg_rfi">/rfi</a>，架设施工属于 <a href="#/pg_antenna_installation" data-act="go" data-board="pg_antenna_installation">/antenna-installation</a>。</p>
    </div>
    <div class="s9-safe-head-side">${S9.safeMap()}</div>
  </div>`;

  /* ---------- 5 项读数 ---------- */
  const readout = `<div class="s9-safe-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('safe', C.concepts, '个', '基础概念', 'SAR → MPE → 近远场 → 标准 → 时间', 'accent')}
    ${F.readoutCard('safe', C.limits, '条', '曝露限值', 'GB 8702-2014 · 公众 / 职业', 'blue')}
    ${F.readoutCard('safe', C.distances, '档', '安全距离', '手持 30cm+ → 车外 → 架高', 'green')}
    ${F.readoutCard('safe', C.tips + C.rigging, '条', '安全要点', `${C.tips} 操作 + ${C.rigging} 架设`, 'gold')}
    ${F.readoutCard('safe', C.strings, '段', '原文', '5×2 + 4×2 + 3×2 + 8 + 4', 'violet')}
  </div>`;

  /* ---------- 01 基础概念 ---------- */
  const concept = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="safe-concepts-h">基础概念：SAR、MPE、近远场、主要标准与平均时间</h3>
    <p class="s9-safe-intro-p">五个概念连成一条评估链：先看组织吸收多少（SAR），再看允许曝露多少（MPE），再确认在哪一段场区测（近场 / 远场），接着选依据（主要标准），最后对齐平均时间。A1–A5 按原文顺序排列，只表示概念关系，不表示操作步骤。</p>
    <div class="s9-safe-concepts">
      ${S9.SAFE_CONCEPTS.map(S9.safeConcept).join('')}
    </div>
    <div class="s9-safe-foot">${F.note(`${C.concepts} 条术语与说明逐字照录 ham_web_core::safety::SAR_CONCEPTS；role、key 与平均时间条是呈现派生。平均时间只画原文给出的 6 / 6 / 30 分钟，不补 GB 与 FCC 的其它时间窗。`)}</div>
  `, { className: 's9-safe-concepts-panel', attrs: `aria-labelledby="safe-concepts-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.SAFE_TEXT.concept, `${C.concepts} 个 · A1–A5 一条评估链 · 原文照录`) })}`;

  /* ---------- 02 曝露限值 ---------- */
  const field = `<article class="s9-safe-field" data-tone="blue" id="safe-limit-field">
    <div class="s9-safe-limit-head"><span class="s9-safe-no s9-mono" aria-hidden="true">${S9.SAFE_FIELD.no}</span><span class="s9-safe-limit-tier">环境层 · FIELD</span><span class="s9-safe-limit-en s9-mono">PUBLIC 30–3000 MHz</span></div>
    <p class="s9-safe-field-label">${escText(S9.SAFE_FIELD.label)}</p>
    <div class="s9-safe-field-main"><b class="s9-mono">${S9.SAFE_FIELD.value}</b><span class="s9-mono">${S9.SAFE_FIELD.unit}</span></div>
    <div class="s9-safe-field-eq">
      <span class="s9-mono">12 V/m</span><i aria-hidden="true">⇌</i><span class="s9-mono">0.4 W/m²</span>
    </div>
    <p class="s9-safe-field-text">${escText(S9.SAFE_FIELD.text)}</p>
    <div class="s9-safe-field-scale" aria-hidden="true"><span>0</span><span>6</span><span>12 V/m</span><i></i></div>
    <p class="s9-safe-field-note">电场强度与等效平面波功率密度是同一限值的两种写法。</p>
  </article>`;

  const sar = `<article class="s9-safe-sar" data-tone="red" id="safe-limit-sar">
    <div class="s9-safe-limit-head"><span class="s9-safe-no s9-mono" aria-hidden="true">L2–L4</span><span class="s9-safe-limit-tier">人体层 · SAR</span><span class="s9-safe-limit-en s9-mono">0–2 W/kg</span></div>
    <p class="s9-safe-sar-intro">前两条同为全身平均，可直接对比；第三条是 10g 局部口径，不与前两条互换。</p>
    <div class="s9-safe-sar-axis" aria-hidden="true"><span>0</span><span>0.5</span><span>1</span><span>1.5</span><span>2 W/kg</span></div>
    <div class="s9-safe-sar-list" role="list" aria-label="SAR 限值三条：公众全身 0.08、职业全身 0.4、公众局部 10g 2 W/kg">
      ${S9.SAFE_SAR.map(S9.safeSarRow).join('')}
    </div>
    <p class="s9-safe-sar-note">三条共用一个 0–2 W/kg 标尺；条长只做比较，不表示曝露持续时间或危害程度。</p>
  </article>`;

  const gap = `<div class="s9-safe-gap" role="group" aria-label="标准口径警示：GB 8702 公众 0.4 W/m²，FCC 非受控 30–300 MHz 2 W/m²，相差 5 倍；435 MHz 约 7 倍；1.5 GHz 以上 25 倍。FCC 数值不可直接用于国内合规判定。">
    <div class="s9-safe-gap-head"><span class="s9-safe-no s9-mono" aria-hidden="true">C</span><span>口径警示 / STANDARD GAP</span><span class="s9-mono">摘自主文 S3</span></div>
    <div class="s9-safe-gap-grid">
      <div class="s9-safe-gap-cell" data-tone="gold"><span>${escText(S9.SAFE_GAP.gb.label)}</span><b class="s9-mono">${escText(S9.SAFE_GAP.gb.value)}</b><i class="s9-mono">${escText(S9.SAFE_GAP.gb.sub)}</i></div>
      <div class="s9-safe-gap-cell" data-tone="red"><span>${escText(S9.SAFE_GAP.fcc.label)}</span><b class="s9-mono">${escText(S9.SAFE_GAP.fcc.value)}</b><i class="s9-mono">${escText(S9.SAFE_GAP.fcc.sub)}</i></div>
      <div class="s9-safe-gap-ratios">
        ${S9.SAFE_GAP.ratios.map(r => `<div class="s9-safe-gap-ratio"><span>${escText(r.band)}</span><b class="s9-mono">${escText(r.ratio)}</b></div>`).join('')}
      </div>
    </div>
    <p class="s9-safe-gap-note"><b>${escText(S9.SAFE_GAP.note)}</b><span>各国限值口径与平均时间不同，评估时需注明依据与平均时间。</span></p>
  </div>`;

  const limits = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="safe-limits-h">曝露限值：公众电场强度与功率密度，以及公众 / 职业 SAR</h3>
    <p class="s9-safe-intro-p">四条限值分两层：环境层用场强与功率密度（公众 30–3000 MHz），人体层用 SAR（公众 / 职业、全身 / 局部）。SAR 三条按全身平均 → 局部 10g 重排，数值与原文不变；口径不同，不能直接相减或互换。</p>
    <div class="s9-safe-limits-grid">
      ${field}
      ${sar}
    </div>
    ${gap}
    <div class="s9-safe-foot">${F.note(`L1–L4 逐字照录 ham_web_core::safety::EXPOSURE_LIMITS；SAR 重排为 L2 公众全身 → L4 职业全身 → L3 公众局部，只改阅读顺序。标尺、条形长度与 5× / 7× / 25× 对照均由图注或 S3 原文摘出，不新增限值。`)}</div>
  `, { className: 's9-safe-limits-panel', attrs: `aria-labelledby="safe-limits-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.SAFE_TEXT.limits, `${C.limits} 条 · GB 8702-2014 · 原文照录`) })}`;

  /* ---------- 03 安全距离 ---------- */
  const distances = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="safe-distance-h">安全距离：手持台 30cm 以上、车载台车外天线、基地台架高远离人群</h3>
    <p class="s9-safe-intro-p">三条距离按发射条件升级：手持台只有一条 30cm 以上的保守建议，车载台与基地台不给固定米数，而是用车外天线、避开主方向、架高远离人群来控制曝露。三档里只有 30cm 是数字；其余两条是位置与方向规则，不能换算成距离。</p>
    <div class="s9-safe-distances">
      ${S9.SAFE_DISTANCES.map(S9.safeDistance).join('')}
    </div>
    <div class="s9-safe-dist-track" aria-hidden="true">
      <span class="s9-mono">约 5W</span><i>→</i><span class="s9-mono">25–50W</span><i>→</i><span class="s9-mono">≥100W</span>
      <em>功率递增 · 控制方式从距离升级到位置与架高</em>
    </div>
    <div class="s9-safe-foot">${F.note('三条逐字照录 ham_web_core::safety::SAFETY_DISTANCE；D1–D3、大号摘词、功率轨道与 after 行是呈现派生。30cm 是原文的保守建议，不等同于任何标准限值；本页不把车外与架高换算成米数。')}</div>
  `, { className: 's9-safe-distance-panel', attrs: `aria-labelledby="safe-distance-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.SAFE_TEXT.distance, `${C.distances} 档 · 手持 → 车载 → 基地 · 原文照录`) })}`;

  /* ---------- 04 操作要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="safe-tips-h">操作要点：距离、架设、标准口径、防雷、用电、电池、射频灼伤与市电</h3>
    <p class="s9-safe-intro-p">八条按风险类型排：前两条是距离与架设，S3 是标准口径，后五条是防雷、用电、电池、射频灼伤与市电。S3 单独通栏，因为它解释「为什么不能拿 FCC 数字做国内判定」；S4–S8 按原文顺序排成两列，S8 独占一行。</p>
    <div class="s9-safe-tips">
      ${S9.SAFE_TIPS.map(S9.safeTip).join('')}
    </div>
    <div class="s9-safe-foot">${F.note(`${C.tips} 条逐字照录 ham_web_core::safety::SAFETY_TIPS；tag、en 与 keyline 是摘词，不改写原句。S1–S8 是版式编号，不是执行顺序；本页不给操作步骤、检查表或合规判定。`)}</div>
  `, { className: 's9-safe-tips-panel', attrs: `aria-labelledby="safe-tips-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.SAFE_TEXT.tips, `${C.tips} 条 · S1–S8 · 原文照录`) })}`;

  /* ---------- 05 架设安全 ---------- */
  const rigging = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="safe-rigging-h">天线架设安全：电力线、高处作业、支撑结构与临时架设</h3>
    <p class="s9-safe-intro-p">四条只讲架设现场：先看电力线，再看人（安全带 / 安全帽 / 天气），再看结构（支撑与馈线固定），最后看周边（临时架设的警示）。R1–R4 是并列检查项，不是施工顺序。</p>
    <div class="s9-safe-rigs">
      ${S9.SAFE_RIGGING.map(S9.safeRig).join('')}
    </div>
    <div class="s9-safe-foot">${F.note(`${C.rigging} 条逐字照录 ham_web_core::safety::ANTENNA_SAFETY；字形、tag 与 keyline 是摘词。本页不画施工图，也不给电力线安全距离、塔桅高度或作业资质要求。`)}</div>
  `, { className: 's9-safe-rigging-panel', attrs: `aria-labelledby="safe-rigging-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.SAFE_TEXT.rigging, `${C.rigging} 条 · R1–R4 · 原文照录`) })}`;

  /* ---------- 06 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="safe-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-safe-after-body">
      <div class="s9-safe-after-cell">
        <div class="s9-safe-after-head"><span class="s9-safe-after-no s9-mono">01</span><span class="s9-safe-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-safe-after-figure"><span class="s9-safe-after-num s9-mono">${C.quiz}</span><span class="s9-safe-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /safety → 安全 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-safe-after-cell">
        <div class="s9-safe-after-head"><span class="s9-safe-after-no s9-mono">02</span><span class="s9-safe-after-flag s9-mono">静态登记</span></div>
        <div class="s9-safe-after-figure"><span class="s9-safe-after-num s9-mono">${C.related}</span><span class="s9-safe-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-safe-after-topics">${S9.SAFE_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-safe-after-cell">
        <div class="s9-safe-after-head"><span class="s9-safe-after-no s9-mono">03</span><span class="s9-safe-after-flag s9-mono">未挂载</span></div>
        <div class="s9-safe-after-figure"><span class="s9-safe-after-num s9-mono">—</span><span class="s9-safe-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">SafetyPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-safe-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-safe-after', attrs: `aria-labelledby="safe-after-h" ${S9.attrI(8)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.SAFE_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['5 条概念', '5 张概念卡：A1–A5 / 术语 / 说明 / 评估链落点', '原文照录'],
    ['4 条限值', '1 张环境层卡 + 3 条 SAR 标尺', '原文照录'],
    ['3 档距离', '3 张距离卡：D1 30cm+ / D2 车外 / D3 架高', '原文照录'],
    ['8 条操作', '8 张要点卡：S1–S8，S3 通栏', '原文照录'],
    ['4 条架设', '4 张架设卡：R1–R4 + 字形', '原文照录'],
    ['36 段原文', '5×2 + 4×2 + 3×2 + 8 + 4，全部上页', '原文照录'],
    ['页头分区图', '近场 / 远场 / 主方向 / 人员区 + H/M/B 图例', '示意样本'],
    ['限值标尺', '12 V/m ⇌ 0.4 W/m²；SAR 0.08 / 0.4 / 2', '呈现派生'],
    ['标准差距', '5× / 约 7× / 25× 与 FCC 警示', '原文摘出'],
    ['平均时间条', 'GB 6 min / FCC 6 min / FCC 30 min', '呈现派生'],
    ['页尾自测', '/safety → 安全，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'SafetyPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '24 条：5 概念 + 4 限值 + 3 距离 + 12 要点', '外壳能力'],
    ['译文缺失', '36 段均有 en / es；缩写按原文', '译文层'],
    ['窄屏', '单列重排，分区图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') || n.includes('样本') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：5 条概念、4 条限值、3 档距离、8 条操作与 4 条架设都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-safe-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-safe-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-safe-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-safe-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-safe-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 分区图；5 项读数一行；01 概念 2×2 + 平均时间通栏；02 环境层与 SAR 两列；03 距离三列；04 两列 + S3 通栏；05 两列；06 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，分区图整宽且 ≤ 460px；5 项读数一行；01 / 02 / 03 / 04 / 05 保持两列；06 三格（≤ 900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2 + 1；分区图图例三格；01–05 单列；02 的 SAR 标尺保留数值列；06 单列；长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 36 段原文；分区图与标记按容器缩放，图例三格，页面无横向滚动。')}
    </div>
    <div class="s9-safe-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-safe-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-safe-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /safety · 标题 射频安全 · 分组 advanced · 图标 shield-alert · 签名 Read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('基础概念'), `${C.concepts} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::safety::SAR_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('曝露限值'), `${C.limits} 条 × 2 字段：限值 / 说明（逐字）`, 'ham_web_core::safety::EXPOSURE_LIMITS', F.badge('静态数据', 'accent')],
          [F.mono('安全距离'), `${C.distances} 条 × 2 字段：设备 / 做法（逐字）`, 'ham_web_core::safety::SAFETY_DISTANCE', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${C.tips} 条（逐字）`, 'ham_web_core::safety::SAFETY_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('架设安全'), `${C.rigging} 条（逐字）`, 'ham_web_core::safety::ANTENNA_SAFETY', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '基础概念 / 电磁曝露限值（GB 8702-2014）/ 安全距离参考 / 安全操作要点 / 天线架设安全', 'data/i18n/{zh,en,es}/knowledge.json', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.concepts} 个 · ${C.limits} 条 · ${C.distances} 档 · ${C.tips + C.rigging} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('曝露分区图'), '桅杆 / 近场圆 / 远场弧 / 主方向扇 / 人员区 + H/M/B 图例', '按 A3 与 D1–D3 原文画位置；不标场强或米数', F.badge('示意样本')],
          [F.mono('限值标尺'), '12 V/m ⇌ 0.4 W/m²；SAR 0–2 W/kg 三条', 'L1–L4 数值的条形与刻度呈现', F.badge('呈现派生')],
          [F.mono('标准差距'), 'GB 0.4 W/m²（0.04 mW/cm²）vs FCC 2 W/m²（0.2 mW/cm²）；5× / 约 7× / 25×', 'S3 原文摘出；不新增标准数值', F.badge('原文摘出')],
          [F.mono('平均时间条'), 'GB 8702 6 min / FCC 受控 6 min / FCC 非受控 30 min', 'A5 原文的 6 / 6 / 30 分钟', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/safety → 安全，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：接地与防雷 · 射频干扰排查 · 天线架设`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：5 概念 + 4 限值 + 3 距离 + 8 操作 + 4 架设`, 'core::search::pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 段：safety.json 36 键`, 'data/knowledge-i18n/{en,es}', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（safety_data_populated）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('未渲染常量'), 'GROUNDING / RFI / NOISE / POWER / ANTENNAS 的读数属于邻页；本页不引入', 'grounding.rs · rfi.rs · noise.rs · power.rs · antennas.rs', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.concepts} × 2 + ${C.limits} × 2 + ${C.distances} × 2 + ${C.tips} + ${C.rigging} = ${C.strings}；${C.unique} 个唯一字符串（含 L1 标签与说明）。分区图、H/M/B 图例、限值标尺、条形长度与摘词都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（CONCEPTS / EXPOSURE LIMITS / DISTANCE / OPERATING / RIGGING）是设计标注，不是产品译文。')}
  `, { className: 's9-safe-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 第一条概念', '页头身份 + **曝露分区图** + 5 项读数 + 四步读法'],
    ['结构', '五块同构卡片平铺', '**01 概念 → 02 限值 → 03 距离 → 04 操作 → 05 架设 → 06 页尾**'],
    ['编号', '五块无编号、视觉等权', '01–06 与正文顺序一致；概念 A1–A5、限值 L1–L4、距离 D1–D3、操作 S1–S8、架设 R1–R4'],
    ['概念', '两列定义列表，没有关系', '**A1–A5 评估链**：吸收 → 限值 → 场区 → 依据 → 时间'],
    ['限值', '两列定义列表，四条等权', '**环境层读数 + SAR 标尺**：12 V/m ⇌ 0.4 W/m²，0–2 W/kg 三条'],
    ['标准', '埋在 S3 长句里', '**通栏口径警示**：5× / 约 7× / 25× 与 FCC 不可直接合规判定'],
    ['距离', '三条定义行', '**D1–D3 距离卡**：只有 30cm 是数字，车外 / 架高是位置规则'],
    ['操作', '8 条无序列表', '**8 张要点卡**：S3 通栏，其余两列；tag / keyline 只做扫读'],
    ['架设', '4 条无序列表', '**4 张架设卡**：R1–R4 + 电力线 / 高处 / 结构 / 临时字形'],
    ['手机', '定义列表纵向堆叠', '单列卡片；分区图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页定义列表', '**电磁曝露监看语言**：场区圆 / 主方向扇 / 标尺 / 刻度 / H-M-B 图例；全部带「示意」口径'],
    ['能力', '36 段原文', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储 / 合规判定'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-safe-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-safety-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-safe-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-safe-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 场区图 + 读法）→ 规模读数 → 01 概念 → 02 限值 → 03 距离 → 04 操作 → 05 架设 → 06 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条 × 2 字段 + ${C.limits} 条 × 2 字段 + ${C.distances} 条 × 2 字段 + ${C.tips} 条操作 + ${C.rigging} 条架设 + 场区图 + 限值标尺；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/grounding 接地与防雷；/rfi 射频干扰排查；/noise 接收环境与噪声；/regulations 法规与管理；/antenna-installation 天线架设；/mobile 车载 / 移动电台；/power 电源与电池；/antennas 天线型式。'],
          ['覆盖路由', '/safety · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-safe-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ADVANCED', 'advanced 族 · 静态速查 + 安全页') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-safe-page">
    ${head}
    ${readout}
    ${concept}
    ${limits}
    ${distances}
    ${tips}
    ${rigging}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
