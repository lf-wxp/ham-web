/* S9 CONSOLE · s9/src/pages/pg_solar.js · 太阳活动（/solar）页面级板
   功能基线：crates/app/src/pages/solar/{solar_page.rs, metric_card.rs, kp_forecast_card.rs,
   kp_outlook.rs, alerts_card.rs, conditions_table.rs, xray_trend.rs, flux_trend.rs}
   + crates/core/src/solar.rs::{SOLAR_INDICES, CONDITIONS, CYCLE_NOTES, propagation_level}
   + crates/core/src/kp_forecast.rs::{SLOT_LABELS, live_outlook, level, g_scale}
   + GET /api/solar（HamQSL）· /api/xray（GOES）· /api/alerts · /api/kp-forecast（NOAA SWPC）
   + /api/solar 失败时直连 NOAA SWPC 的 planetary_k_index_1m 与 observed-solar-cycle-indices。
   版面：页头（身份 + 太阳盘 / 指数范围仪器 + Kp 0–9 刻度）→ 01 实时读数 + 传播结论
        → 02 Kp 三日预报（8 时段 × 4 日）→ 03 空间天气警报 → 04 各波段传播条件
        → 05 X 射线通量 → 06 太阳通量趋势 → 07 指数手册 → 08 传播条件分级
        → 09 太阳活动周期 → 页尾（本页无外壳追加块）→ 状态 / 版式 / 契约 / 族级。

   页头仪器只画「观测对象 + 原文里的指数范围 + Kp 阈值」，不写实时值；
   01–06 的读数取一份冻结的示意样本（页头 tag 与各面板 meta 均标「示意样本」），
   07–09 是 crates/core 的逐字快照。真实口径与差异见 docs/design/modern/s9-solar-page-redesign.md。 */

/* crates/core/src/solar.rs::SOLAR_INDICES（5 条：名称 / 范围 / 含义逐字照录）。 */
S9.SL_INDICES = [
  {
    no: '01',
    name: 'SFI 太阳通量',
    en: 'SOLAR FLUX',
    short: '10.7cm 流量',
    read: '118.0',
    range: '10.7cm 射电流量，取值范围约 50–300（低于 50 几乎不出现，300 为可能上限）',
    desc: '数值越高，HF 高波段传播越好。',
    dir: '↑ 传播更好',
    rail: { min: 50, max: 300, value: 118, label: '50', end: '300' },
    tone: 'green',
  },
  {
    no: '02',
    name: 'SSN 太阳黑子数',
    en: 'SUNSPOT NUMBER',
    short: '相对数',
    read: '56.0',
    range: '太阳黑子相对数',
    desc: '黑子越多，电离层电离越强、MUF 越高。',
    dir: '↑ MUF 更高',
    rail: { min: null, max: null, value: null, label: '相对数', end: '原文无上下限' },
    tone: 'blue',
  },
  {
    no: '03',
    name: 'A 指数',
    en: 'A INDEX',
    short: '日地磁指数',
    read: '6.0',
    range: '地磁活动日指数，0–400',
    desc: '数值越高，传播条件越差（磁暴）。',
    dir: '↓ 传播更差',
    rail: { min: 0, max: 400, value: 6, label: '0', end: '400' },
    tone: 'gold',
  },
  {
    no: '04',
    name: 'K 指数',
    en: 'K INDEX',
    short: '0–9（越低越安静）',
    read: '2.0',
    range: '地磁活动 3 小时指数，0–9',
    desc: 'K≥5 为磁暴，HF 传播明显恶化。',
    dir: '↓ 传播更差',
    rail: { min: 0, max: 9, value: 2, label: '0', end: '9', storm: 5 },
    tone: 'gold',
  },
  {
    no: '05',
    name: 'X 射线耀斑',
    en: 'X-RAY FLARE',
    short: 'A/B/C/M/X 五个等级',
    read: 'C',
    range: 'A/B/C/M/X 五个等级',
    desc: 'M/X 级会引发短波中断（黑子活动强时）。',
    dir: '→ 分级 A→X',
    rail: { steps: ['A', 'B', 'C', 'M', 'X'], value: 'C' },
    tone: 'red',
  },
];

/* crates/core/src/solar.rs::CONDITIONS（4 条：等级 / 说明逐字照录）。 */
S9.SL_CONDITIONS = [
  { no: '01', level: '优秀', en: 'EXCELLENT', text: 'SFI 高、A/K 低，HF 各波段普遍开放。', tag: 'SFI 高 · A/K 低', tone: 'green' },
  { no: '02', level: '良好', en: 'GOOD', text: 'SFI 中等，HF 中低波段稳定可用。', tag: 'SFI 中等 · 中低波段', tone: 'blue' },
  { no: '03', level: '一般', en: 'FAIR', text: 'SFI 偏低，仅较低波段可用。', tag: 'SFI 偏低 · 仅低波段', tone: 'gold' },
  { no: '04', level: '差', en: 'POOR', text: '磁暴或耀斑爆发，短波中断。', tag: '磁暴 / 耀斑 · 中断', tone: 'red' },
];

/* crates/core/src/solar.rs::CYCLE_NOTES（3 条逐字照录）。 */
S9.SL_CYCLE = [
  { no: '01', tag: '峰值', text: '太阳活动约 11 年一个周期，峰值年份 HF 高波段（10m/12m/15m）传播最佳。' },
  { no: '02', tag: '低谷', text: '低谷年份则依赖较低波段（40m/80m/160m）进行远距离通信。' },
  { no: '03', tag: '地磁暴', text: '地磁暴会使极区吸收增强、MUF 下降，同时可能带来极光散射通信机会。' },
];

/* 实时读数：冻结一份 /api/solar + /api/xray 的示意快照。
   propagation_level(2, 56, 118) = 良好（K < 4、SFI ≥ 100），与产品同一判定规则。 */
S9.SL_LIVE = {
  k: 2,
  sfi: 118,
  ssn: 56,
  a: 6,
  xray: 'C3.0',
  updated: '13 Dec 2026 1620 GMT',
  source: 'HamQSL / NOAA SWPC',
  level: '良好',
  levelEn: 'GOOD',
  rule: 'K 2 < 4 · SFI 118 ≥ 100 → 良好',
};

/* HamQSL 波段条件：4 组 × 昼 / 夜，取值逐字来自 /api/solar 的 conditions。 */
S9.SL_BANDS = [
  { band: '80m-40m', day: 'Good', night: 'Good' },
  { band: '30m-20m', day: 'Good', night: 'Good' },
  { band: '17m-15m', day: 'Fair', night: 'Fair' },
  { band: '12m-10m', day: 'Poor', night: 'Poor' },
];

/* 条件值 → 界面词 / 色档：对应 core::solar::{condition_label_key, condition_tone}。 */
S9.SL_COND = {
  Good: { cn: '良好', tone: 'green' },
  Fair: { cn: '一般', tone: 'gold' },
  Poor: { cn: '差', tone: 'red' },
};

/* Kp 三日预报：4 日 × 8 个 UTC 时段，kind 对应 observed / estimated / predicted。
   数值为示意样本；峰值 4.67（12-14 03–06 UTC）按 g_scale 为 G1。 */
S9.SL_KP_DAYS = [
  {
    date: '12-12',
    slots: [
      { kp: 1.67, kind: 'observed' }, { kp: 1.33, kind: 'observed' },
      { kp: 2, kind: 'observed' }, { kp: 2.33, kind: 'observed' },
      { kp: 1.67, kind: 'observed' }, { kp: 2, kind: 'observed' },
      { kp: 1.33, kind: 'observed' }, { kp: 1.67, kind: 'observed' },
    ],
  },
  {
    date: '12-13',
    slots: [
      { kp: 2, kind: 'observed' }, { kp: 3, kind: 'observed' },
      { kp: 4.33, kind: 'observed' }, { kp: 3.67, kind: 'observed' },
      { kp: 2.67, kind: 'observed' }, { kp: 2.33, kind: 'estimated' },
      { kp: 3, kind: 'estimated' }, { kp: 3.33, kind: 'estimated' },
    ],
  },
  {
    date: '12-14',
    slots: [
      { kp: 3.67, kind: 'predicted' }, { kp: 4.67, kind: 'predicted' },
      { kp: 4, kind: 'predicted' }, { kp: 3, kind: 'predicted' },
      { kp: 2.67, kind: 'predicted' }, { kp: 2.33, kind: 'predicted' },
      { kp: 2, kind: 'predicted' }, { kp: 1.67, kind: 'predicted' },
    ],
  },
  {
    date: '12-15',
    slots: [
      { kp: 2, kind: 'predicted' }, { kp: 1.67, kind: 'predicted' },
      { kp: 1.33, kind: 'predicted' }, { kp: 1.67, kind: 'predicted' },
      { kp: 2.33, kind: 'predicted' }, { kp: 2.67, kind: 'predicted' },
      { kp: 2.33, kind: 'predicted' }, { kp: 2, kind: 'predicted' },
    ],
  },
];

/* crates/core/src/kp_forecast.rs::SLOT_LABELS（8 段，UTC 起点–终点）。 */
S9.SL_SLOTS = ['00–03', '03–06', '06–09', '09–12', '12–15', '15–18', '18–21', '21–00'];

/* 空间天气警报：级别 / 产品号 / 发布时间 / 正文；正文按产品口径截 140 字。
   第 3 条级别为空，用来展示「无级别时不画级别块」的现行行为。 */
S9.SL_ALERTS = [
  {
    level: 'G1',
    tone: 'red',
    id: 'K05W',
    time: '2026-12-14 03:12',
    message: 'Space Weather Message Code: WARK05 Serial Number: 2187 Issue Time: 2026 Dec 14 0312 UTC WARNING: Geomagnetic K-index of 5 expected Valid From: 2026 Dec 14 0312 UTC Valid To: 2026 Dec 14 0900 UTC Warning Condition: Onset Potential Impacts: Area of impact primarily poleward of 60 degrees Geomagnetic Latitude. Induced Currents - Weak power grid fluctuations can occur. Aurora - Aurora may be visible at high latitudes.',
  },
  {
    level: 'R1',
    tone: 'gold',
    id: 'R01A',
    time: '2026-12-14 01:40',
    message: 'Space Weather Message Code: ALTR01 Serial Number: 1042 Issue Time: 2026 Dec 14 0140 UTC ALERT: Type II Radio Emission Begin Time: 2026 Dec 14 0112 UTC Estimated Velocity: 780 km/s Description: Type II emissions occur in association with eruptions on the sun and typically indicate a coronal mass ejection is associated with a flare event.',
  },
  {
    level: '',
    tone: 'none',
    id: 'K04A',
    time: '2026-12-13 22:05',
    message: 'Space Weather Message Code: ALTK04 Serial Number: 2700 Issue Time: 2026 Dec 13 2205 UTC ALERT: Geomagnetic K-index of 4 Threshold Reached: 2026 Dec 13 2205 UTC Synoptic Period: 2100-0000 Active Warning: YES Potential Impacts: Area of impact primarily poleward of 65 degrees Geomagnetic Latitude.',
  },
];

/* NOAA SWPC observed-solar-cycle-indices 的近 12 个月 f10.7 示意样本（最后一个月 = 当前 SFI）。 */
S9.SL_TREND = [
  { month: '2026-01', value: 96 },
  { month: '2026-02', value: 103 },
  { month: '2026-03', value: 111 },
  { month: '2026-04', value: 124 },
  { month: '2026-05', value: 136 },
  { month: '2026-06', value: 142 },
  { month: '2026-07', value: 135 },
  { month: '2026-08', value: 128 },
  { month: '2026-09', value: 121 },
  { month: '2026-10', value: 113 },
  { month: '2026-11', value: 108 },
  { month: '2026-12', value: 118 },
];

/* /api/xray 的近 6 小时 series：按锚点在对数域插值，峰值 C9 级、末值 C3.0。
   只服务版式；产品取 GOES 的真实 series。 */
S9.SL_XRAY = (() => {
  const anchors = [[0, 2.2e-6], [10, 1.1e-6], [20, 8.2e-7], [30, 1.5e-6], [38, 9.4e-6], [44, 3.2e-6], [50, 1.8e-6], [60, 3.0e-6]];
  const points = [];
  let a = 0;
  for (let i = 0; i <= 60; i += 1) {
    while (a < anchors.length - 2 && i > anchors[a + 1][0]) a += 1;
    const [i0, f0] = anchors[a];
    const [i1, f1] = anchors[a + 1];
    const t = (i - i0) / (i1 - i0);
    const flux = Math.exp(Math.log(f0) + (Math.log(f1) - Math.log(f0)) * t);
    const minutes = 10 * 60 + 20 + i * 6;
    const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
    const mm = String(minutes % 60).padStart(2, '0');
    points.push({ time: `${hh}:${mm}`, flux });
  }
  return points;
})();

S9.SL_COUNT = {
  readings: 4,
  indices: S9.SL_INDICES.length,
  conditions: S9.SL_CONDITIONS.length,
  cycle: S9.SL_CYCLE.length,
  bands: S9.SL_BANDS.length,
  kpSlots: S9.SL_SLOTS.length,
  kpDays: S9.SL_KP_DAYS.length,
  alerts: S9.SL_ALERTS.length,
  trend: S9.SL_TREND.length,
  segments: S9.SL_INDICES.length * 3 + S9.SL_CONDITIONS.length * 2 + S9.SL_CYCLE.length,
  search: S9.SL_INDICES.length + S9.SL_CONDITIONS.length + S9.SL_CYCLE.length,
};

/* Kp → NOAA G 级；与 core::kp_forecast::g_scale 同式（8.67 归 G4，整 9 才是 G5）。 */
S9.slG = (kp) => {
  const whole = Math.round(kp);
  let g = whole - 4;
  if (kp < 9 - 1e-9) g = Math.min(g, 4);
  return g >= 1 ? g : 0;
};

/* Kp → 显示档：quiet / active / storm。 */
S9.slKpLevel = (kp) => {
  const g = S9.slG(kp);
  if (g) return 'storm';
  return Math.round(kp) >= 4 ? 'active' : 'quiet';
};

/* 正文按字符截断；产品取前 140 个字符后补 …。 */
S9.slClip = (text, max = 140) => {
  const chars = Array.from(text);
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : text;
};

S9.slPct = (value, min, max) => Math.max(0, Math.min(100, (value - min) / (max - min) * 100));

/* X 射线五档的颜色：C 金、M/X 红、A/B 蓝；01 的步进尺与 07 的步进尺共用。 */
S9.slStepTone = (step) => (step === 'C' ? 'gold' : step === 'M' || step === 'X' ? 'red' : 'blue');

/* 太阳盘：只表「观测对象」，盘面黑子与活动区是示意，不是实时影像。 */
S9.slSun = () => `<svg class="s9-sl-sun-svg" viewBox="0 0 240 150" aria-hidden="true">
  <circle cx="120" cy="74" r="50" class="s9-sl-sun-limb"></circle>
  <circle cx="120" cy="74" r="38" class="s9-sl-sun-ring"></circle>
  <path class="s9-sl-sun-grid" d="M120 24v100 M70 74h100 M88 44h64 M88 104h64"></path>
  <circle cx="96" cy="60" r="2.6" class="s9-sl-sun-spot"></circle>
  <circle cx="104" cy="66" r="1.7" class="s9-sl-sun-spot"></circle>
  <circle cx="147" cy="84" r="2.2" class="s9-sl-sun-spot"></circle>
  <circle cx="138" cy="93" r="1.4" class="s9-sl-sun-spot"></circle>
  <path class="s9-sl-sun-active" d="M142 55q12-9 20 2"></path>
  <path class="s9-sl-sun-flare" d="M160 50l8-9 M165 58l10-4"></path>
  <text x="22" y="30" class="s9-sl-sun-t">SFI</text>
  <text x="218" y="30" class="s9-sl-sun-t" text-anchor="end">SSN</text>
  <text x="22" y="128" class="s9-sl-sun-t">A</text>
  <text x="218" y="128" class="s9-sl-sun-t" text-anchor="end">K</text>
  <text x="120" y="140" class="s9-sl-sun-t" text-anchor="middle">SOLAR DISK · 示意</text>
</svg>`;

/* Kp 0–9 刻度：5–9 为地磁暴档，只作阈值示意。 */
S9.slKpStrip = () => `<div class="s9-sl-kp" role="img" aria-label="Kp 指数 0 到 9，5 及以上为地磁暴">
  ${Array.from({ length: 10 }, (_, i) => `<span data-storm="${i >= 5 ? '1' : '0'}"></span>`).join('')}
</div>
<div class="s9-sl-kp-foot s9-mono"><span>0</span><span>Kp ≥ 5 · 地磁暴</span><span>9</span></div>`;

/* X 射线曲线：viewBox 640 × 190；纵轴 log10 通量 −8…−4。 */
S9.SL_XRAY_BOX = { w: 640, h: 190, padX: 26, padY: 18 };

S9.slXrayY = (flux) => {
  const { h, padY } = S9.SL_XRAY_BOX;
  const lg = Math.log10(Math.max(flux, 1e-8));
  return padY + (-4 - lg) / 4 * (h - padY * 2);
};

S9.slXrayPath = () => {
  const { w, padX } = S9.SL_XRAY_BOX;
  return S9.SL_XRAY.map((p, i) => {
    const x = padX + i / (S9.SL_XRAY.length - 1) * (w - padX * 2);
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${S9.slXrayY(p.flux).toFixed(1)}`;
  }).join(' ');
};

/* A/B/C/M/X 分界：−7 / −6 / −5 / −4；A–M 四段淡色带，X 只留顶线。 */
S9.slXrayBands = () => {
  const { w, h, padX, padY } = S9.SL_XRAY_BOX;
  const yOf = (lg) => padY + (-4 - lg) / 4 * (h - padY * 2);
  const levels = [
    { key: 'A', top: -7, bottom: -8, tone: 'blue' },
    { key: 'B', top: -6, bottom: -7, tone: 'blue' },
    { key: 'C', top: -5, bottom: -6, tone: 'gold' },
    { key: 'M', top: -4, bottom: -5, tone: 'red' },
  ];
  const bands = levels.map(l => `<rect x="${padX}" y="${yOf(l.top).toFixed(1)}" width="${w - padX * 2}" height="${(yOf(l.bottom) - yOf(l.top)).toFixed(1)}" class="s9-sl-xr-band" data-tone="${l.tone}"></rect>`).join('');
  const lines = ['B', 'C', 'M', 'X'].map((key, i) => {
    const y = yOf(-7 + i);
    return `<line x1="${padX}" y1="${y.toFixed(1)}" x2="${w - padX}" y2="${y.toFixed(1)}" class="s9-sl-xr-line"></line>
      <text x="${padX + 3}" y="${(y - 3).toFixed(1)}" class="s9-sl-xr-t" text-anchor="start">${key}</text>`;
  }).join('');
  return `${bands}${lines}`;
};

/* 11 年周期曲线：只表「一个周期」的形状，不标当前年份或周期序号。 */
S9.slCyclePath = () => {
  const pts = [];
  for (let i = 0; i <= 60; i += 1) {
    const t = i / 60 * Math.PI * 2;
    const x = 20 + i / 60 * 600;
    const y = 58 - 28 * Math.sin(t);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};

S9.B.pg_solar = () => {
  const P = S9.SL_COUNT;
  const L = S9.SL_LIVE;
  const contract = S9.routeDataContract('/solar', 'toolLive');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-sl-head" ${S9.attrI(1)}>
    <div class="s9-sl-head-main">
      <span class="s9-sl-kicker s9-mono">PROPAGATION / SOLAR OBSERVATORY</span>
      <div class="s9-sl-title-row">
        <h2 class="s9-h s9-sl-title">太阳活动</h2>
        <span class="s9-sl-title-en s9-mono">SOLAR ACTIVITY</span>
        <span class="s9-sl-count s9-mono">${P.readings} 读数 · ${P.indices} 指数 · ${P.kpSlots}×${P.kpDays} Kp · ${P.cycle} 要点</span>
      </div>
      <p class="s9-sl-sub">太阳活动指数 · 传播条件 · 实时数据</p>
      <p class="s9-sl-scope">本页 = 四路实时接口（<span class="s9-mono">/api/solar</span>、<span class="s9-mono">/api/xray</span>、<span class="s9-mono">/api/alerts</span>、<span class="s9-mono">/api/kp-forecast</span>）+ 三组静态速查。实时值带来源与时间戳；取不到时保持空态 / 降级，不补示例读数。传播预测 / 传播与电离层 / 极光通信分别属于 <span class="s9-mono">/muf</span>、<span class="s9-mono">/propagation</span>、<span class="s9-mono">/aurora</span>。页尾没有外壳追加块 —— <span class="s9-mono">/solar</span> 未登记自测与相关主题。</p>
    </div>
    <div class="s9-sl-head-side">
      <div class="s9-sl-tags">${F.tag('LIVE · 4 路接口', { tone: 'accent' })}${F.tag('SIG · BOARD', { tone: 'blue' })}${F.tag('SOURCE · HamQSL / NOAA')}${F.btn('刷新', { variant: 'outline', small: true, noArrow: true })}</div>
      <div class="s9-sl-sun">
        <div class="s9-sl-sun-head"><span>太阳盘 / SUN DISK</span><span class="s9-mono">4 指数 · Kp 0–9</span></div>
        <div class="s9-sl-sun-figure">${S9.slSun()}</div>
        <div class="s9-sl-sun-legend">
          <span data-tone="green"><i></i>SFI 50–300</span>
          <span data-tone="blue"><i></i>SSN 相对数</span>
          <span data-tone="gold"><i></i>A 0–400</span>
          <span data-tone="gold"><i></i>K 0–9</span>
        </div>
        ${S9.slKpStrip()}
        <p class="s9-sl-sun-note">盘面只表观测对象；黑子位置为示意，不是实时影像。指数范围取自 core 原文，Kp ≥ 5 为地磁暴。</p>
      </div>
      <div class="s9-sl-lite" role="group" aria-label="指数范围与 Kp 阈值">
        <span><b class="s9-mono">50–300</b><i>SFI</i></span>
        <span><b class="s9-mono">相对数</b><i>SSN</i></span>
        <span><b class="s9-mono">0–400</b><i>A</i></span>
        <span><b class="s9-mono">0–9</b><i>K</i></span>
      </div>
    </div>
  </div>`;

  /* ---------- 01 实时读数 ---------- */
  const gauge = (g) => {
    let rail = '';
    if (g.rail.steps) {
      rail = `<div class="s9-sl-g-steps" aria-hidden="true">${g.rail.steps.map(s => `<span data-on="${s === g.rail.value ? '1' : '0'}" data-tone="${S9.slStepTone(s)}">${s}</span>`).join('')}</div>`;
    } else if (g.rail.min === null) {
      rail = `<div class="s9-sl-g-rail" data-norange="1" aria-hidden="true"><i></i></div>
        <div class="s9-sl-g-scale s9-mono"><span>${g.rail.label}</span><span>${g.rail.end}</span></div>`;
    } else {
      const pct = S9.slPct(g.rail.value, g.rail.min, g.rail.max);
      rail = `<div class="s9-sl-g-rail" aria-hidden="true"${g.rail.storm ? ' data-storm="1"' : ''}><i style="--v:${pct.toFixed(1)}%"></i></div>
        <div class="s9-sl-g-scale s9-mono"><span>${g.rail.label}</span><span>${g.rail.end}</span></div>`;
    }
    return `<article class="s9-sl-gauge" data-tone="${g.tone}">
      <div class="s9-sl-g-top"><span class="s9-sl-g-label">${escText(g.name)}</span><span class="s9-sl-g-en s9-mono">${escText(g.en)}</span></div>
      <div class="s9-sl-g-read"><b class="s9-mono">${escText(g.read)}</b></div>
      <div class="s9-sl-g-unit">${escText(g.short)}</div>
      ${rail}
      <div class="s9-sl-g-dir s9-mono">${escText(g.dir)}</div>
    </article>`;
  };

  /* 01 保持产品顺序：K → SFI → SSN → A（07 仍按 core 源顺序）。 */
  const gaugeOrder = [3, 0, 1, 2];

  const live = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-live-h">实时太阳活动：4 个指数与传播结论</h3>
    <div class="s9-sl-live-body">
      <div class="s9-sl-gauges">${gaugeOrder.map(i => gauge(S9.SL_INDICES[i])).join('')}</div>
      <aside class="s9-sl-verdict" data-tone="blue">
        <div class="s9-sl-v-top"><span>传播结论 / VERDICT</span><span class="s9-mono">K ${L.k} · SSN ${L.ssn} · SFI ${L.sfi}</span></div>
        <div class="s9-sl-v-level"><b>${escText(L.level)}</b><span class="s9-mono">${escText(L.levelEn)}</span></div>
        <p class="s9-sl-v-rule s9-mono">${escText(L.rule)}</p>
        <p class="s9-sl-v-note">优秀还要求 SFI ≥ 130 且 SSN ≥ 80；K ≥ 5 直接判「差」，K ≥ 4 判「一般」。</p>
        <dl class="s9-sl-prov">
          <div><dt>更新</dt><dd class="s9-mono">${escText(L.updated)}</dd></div>
          <div><dt>X 射线耀斑</dt><dd class="s9-mono">${escText(L.xray)}</dd></div>
          <div><dt>来源</dt><dd class="s9-mono">${escText(L.source)}</dd></div>
        </dl>
        <p class="s9-sl-v-foot">「传播条件（按 K / SSN / SFI 综合判断）」为产品原标签，数值随接口刷新。</p>
      </aside>
    </div>
    <div class="s9-sl-foot">${F.note('实时读数来自 /api/solar 与 /api/xray；/api/solar 失败时直连 NOAA SWPC 取 Kp 与 SFI / SSN，仍失败则显示 — 与「实时数据暂不可用」原文提示。K / SFI / SSN / A 的读数与结论绑定同一份样本，只用于版式。')}</div>
  `, { className: 's9-sl-live', attrs: `aria-labelledby="sl-live-h" ${S9.attrI(2)}`, flush: true, tag: 'section', head: F.panelHead('01 实时读数 / LIVE TELEMETRY', '4 路接口 · 示意样本') })}`;

  /* ---------- 02 Kp 三日预报 ---------- */
  const kpCell = (slot) => {
    if (!slot) {
      return '<div class="s9-sl-kp-cell" role="cell" data-empty="1"><span class="s9-sl-kp-val s9-mono">—</span></div>';
    }
    const g = S9.slG(slot.kp);
    const level = S9.slKpLevel(slot.kp);
    const pct = (slot.kp / 9 * 100).toFixed(1);
    return `<div class="s9-sl-kp-cell" role="cell" data-kind="${slot.kind}" data-level="${level}"${g ? ` data-g="${g}"` : ''}>
      <span class="s9-sl-kp-val s9-mono">${slot.kp.toFixed(2)}</span>
      ${g ? `<span class="s9-sl-kp-g s9-mono">G${g}</span>` : ''}
      <span class="s9-sl-kp-rail" aria-hidden="true"><i style="--v:${pct}%"></i></span>
    </div>`;
  };

  const kpRows = S9.SL_SLOTS.map((label, i) => `<div class="s9-sl-kp-row" role="row">
    <span class="s9-sl-kp-slot s9-mono" role="rowheader">${label}</span>
    ${S9.SL_KP_DAYS.map(d => kpCell(d.slots[i])).join('')}
  </div>`).join('');

  const kp = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-kp-h">Kp 三日预报：8 个时段 × 4 日</h3>
    <div class="s9-sl-kp-summary">
      <span class="s9-sl-kp-peak s9-mono">Kp 4.67</span>
      <p>预报期内最高 Kp 4.67（12-14 03–06 UTC），达到 G1 级（轻微）。</p>
    </div>
    <ham-scroll-region class="s9-sl-kp-scroll" data-scroll-label="Kp 三日预报表">
      <div class="s9-sl-kp-grid" role="table" aria-label="Kp 三日预报表">
        <div class="s9-sl-kp-row s9-sl-kp-row--head" role="row">
          <span class="s9-sl-kp-slot s9-mono" role="columnheader">UTC</span>
          ${S9.SL_KP_DAYS.map(d => `<span class="s9-sl-kp-day s9-mono" role="columnheader">${escText(d.date)}</span>`).join('')}
        </div>
        ${kpRows}
      </div>
    </ham-scroll-region>
    <div class="s9-sl-kp-legend">
      <span data-kind="observed"><i></i>实线格 = 实测</span>
      <span data-kind="estimated"><i></i>斜体 = 估计</span>
      <span data-kind="predicted"><i></i>虚线格 = 预报</span>
      <span data-level="active"><i></i>琥珀 = Kp 4（地磁活跃）</span>
      <span data-level="storm"><i></i>红 = G1 及以上（磁暴）</span>
    </div>
    <div class="s9-sl-foot">${F.note('数据来自 NOAA SWPC。Kp 是行星地磁活动指数，数值越高，地磁扰动越强；这是 NOAA 的预报，不是保证，预报与实际常有出入。时间均为 UTC。')}</div>
    <div class="s9-sl-foot">${F.note('Kp 更新于 2026-12-13 12:00 UTC。进入页面每 600 秒自动重取；页头「刷新」也会触发一次。')}</div>
  `, { className: 's9-sl-kp-panel', attrs: `aria-labelledby="sl-kp-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('02 Kp 三日预报 / KP OUTLOOK', 'NOAA SWPC · 8 时段 × 4 日 · 示意样本') })}`;

  /* ---------- 03 空间天气警报 ---------- */
  const alert = (a) => `<li class="s9-sl-alert" data-tone="${a.tone}">
    <span class="s9-sl-alert-rail" aria-hidden="true"></span>
    <div class="s9-sl-alert-main">
      <div class="s9-sl-alert-head">
        ${a.level ? `<span class="s9-sl-alert-level s9-mono">${escText(a.level)}</span>` : ''}
        <span class="s9-sl-alert-id s9-mono">${escText(a.id)}</span>
        <span class="s9-sl-alert-time s9-mono">${escText(a.time)}</span>
      </div>
      <p class="s9-sl-alert-msg">${escText(S9.slClip(a.message))}</p>
    </div>
  </li>`;

  const alerts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-alert-h">空间天气警报</h3>
    <ol class="s9-sl-alert-list">${S9.SL_ALERTS.map(alert).join('')}</ol>
    <div class="s9-sl-foot">${F.note('最多显示 10 条；正文超过 140 字截断并补 …；级别为空时不画级别块，只留产品号与时间。加载失败与无警报共用同一句空态。')}</div>
  `, { className: 's9-sl-alerts', attrs: `aria-labelledby="sl-alert-h" ${S9.attrI(4)}`, flush: true, tag: 'section', head: F.panelHead('03 空间天气警报 / ALERTS', 'NOAA SWPC · 最多 10 条 · 示意样本') })}`;

  /* ---------- 04 各波段传播条件 ---------- */
  const cond = (when, value) => {
    const c = S9.SL_COND[value];
    if (!c) {
      return `<div class="s9-sl-cond" data-tone="none"><span class="s9-sl-cond-when">${when}</span><b class="s9-mono">—</b><i class="s9-mono">UNKNOWN</i></div>`;
    }
    return `<div class="s9-sl-cond" data-tone="${c.tone}">
      <span class="s9-sl-cond-when">${when}</span>
      <b>${c.cn}</b>
      <i class="s9-mono">${escText(value.toUpperCase())}</i>
      <span class="s9-sl-cond-rail" aria-hidden="true"></span>
    </div>`;
  };

  const bands = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-band-h">各波段传播条件：4 组 × 白天 / 夜间</h3>
    <ol class="s9-sl-band-list">${S9.SL_BANDS.map(b => `<li class="s9-sl-band">
      <span class="s9-sl-band-name s9-mono">${escText(b.band)}</span>
      <div class="s9-sl-band-conds">${cond('白天', b.day)}${cond('夜间', b.night)}</div>
    </li>`).join('')}</ol>
    <div class="s9-sl-foot">${F.note('Good / Fair / Poor 逐字来自 HamQSL；中文「良好 / 一般 / 差」复用 core::solar::condition_label_key 的既有映射，原值以小号 mono 保留。不认识的取值显示 —，不猜等级。')}</div>
  `, { className: 's9-sl-bands', attrs: `aria-labelledby="sl-band-h" ${S9.attrI(5)}`, flush: true, tag: 'section', head: F.panelHead('04 各波段传播条件 / BANDS', 'HamQSL · 4 组 × 昼 / 夜 · 示意样本') })}`;

  /* ---------- 05 X 射线通量 ---------- */
  const lastXray = S9.SL_XRAY[S9.SL_XRAY.length - 1];
  const lastY = S9.slXrayY(lastXray.flux);
  const firstXray = S9.SL_XRAY[0];
  const xray = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-xray-h">X 射线通量：近 6 小时曲线</h3>
    <div class="s9-sl-xray-body">
      <figure class="s9-sl-xray-fig">
        <div class="s9-sl-xray-read"><b class="s9-mono">C 级</b><span class="s9-mono">3.0e-6 W/m²</span></div>
        <svg viewBox="0 0 640 190" class="s9-sl-xray-svg" role="img" aria-label="X 射线通量近 6 小时曲线：峰值 C9，末值 C3.0（示意样本）">
          ${S9.slXrayBands()}
          <line x1="26" y1="${lastY.toFixed(1)}" x2="614" y2="${lastY.toFixed(1)}" class="s9-sl-xr-current"></line>
          <path d=${`"${S9.slXrayPath()}"`} class="s9-sl-xr-curve" vector-effect="non-scaling-stroke"></path>
          <circle cx="614" cy="${lastY.toFixed(1)}" r="3.4" class="s9-sl-xr-dot"></circle>
        </svg>
        <figcaption class="s9-sl-xray-axis s9-mono"><span>${escText(firstXray.time)} UTC</span><span>${escText(lastXray.time)} UTC</span></figcaption>
      </figure>
      <div class="s9-sl-xray-scale">
        ${['X', 'M', 'C', 'B', 'A'].map((k, i) => `<div class="s9-sl-xr-step" data-tone="${k === 'M' || k === 'X' ? 'red' : k === 'C' ? 'gold' : 'blue'}"${k === 'C' ? ' data-on="1"' : ''}>
          <b class="s9-mono">${k}</b>
          <span class="s9-mono">${['10⁻⁴', '10⁻⁵', '10⁻⁶', '10⁻⁷', '10⁻⁸'][i]}</span>
        </div>`).join('')}
        <p class="s9-sl-xr-note">纵轴为 log10 通量；虚线为 A/B/C/M/X 级边界。</p>
      </div>
    </div>
    <div class="s9-sl-foot">${F.note('曲线取 /api/xray 的 series（近 6 小时）；series 少于 2 点整块不出现。纵轴 log10 通量 −8…−4，虚线为 A/B/C/M/X 级边界；产品在标题右侧显示当前等级与通量。')}</div>
  `, { className: 's9-sl-xray', attrs: `aria-labelledby="sl-xray-h" ${S9.attrI(6)}`, flush: true, tag: 'section', head: F.panelHead('05 X 射线通量 / X-RAY', 'GOES · 近 6 小时 · 对数纵轴 · 示意样本') })}`;

  /* ---------- 06 太阳通量趋势 ---------- */
  const maxTrend = Math.max(...S9.SL_TREND.map(t => t.value));
  const trend = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-trend-h">太阳通量趋势：近 12 个月</h3>
    <div class="s9-sl-trend-bars" role="group" aria-label="近 12 个月太阳通量（示意样本）">
      ${S9.SL_TREND.map(t => `<span class="s9-sl-bar" tabindex="0" role="img" aria-label="${escText(t.month)}：${t.value}" title="${escText(t.month)}：${t.value}">
        <b class="s9-mono">${t.value}</b>
        <i style="--h:${(t.value / maxTrend * 110).toFixed(1)}px"></i>
        <em class="s9-mono">${escText(t.month.slice(5))}</em>
      </span>`).join('')}
    </div>
    <div class="s9-sl-foot">${F.note('柱高按当月 SFI 线性归一；每根柱可聚焦（tabindex=0）并显示「月份：数值」提示。少于 2 个月整块不出现。')}</div>
  `, { className: 's9-sl-trend', attrs: `aria-labelledby="sl-trend-h" ${S9.attrI(7)}`, flush: true, tag: 'section', head: F.panelHead('06 太阳通量趋势 / SFI TREND', 'NOAA SWPC · 近 12 个月 · 示意样本') })}`;

  /* ---------- 07 指数手册 ---------- */
  const idxRail = (r) => {
    if (r.steps) {
      return `<div class="s9-sl-idx-steps" aria-hidden="true">${r.steps.map(s => `<span data-on="${s === r.value ? '1' : '0'}" data-tone="${S9.slStepTone(s)}">${s}</span>`).join('')}</div>`;
    }
    if (r.min === null) {
      return `<div class="s9-sl-idx-rail" data-norange="1" aria-hidden="true"><i></i></div>
        <div class="s9-sl-idx-axis s9-mono"><span>${escText(r.label)}</span><span>${escText(r.end)}</span></div>`;
    }
    const pct = S9.slPct(r.value, r.min, r.max);
    return `<div class="s9-sl-idx-rail" aria-hidden="true"${r.storm ? ' data-storm="1"' : ''}><i style="--v:${pct.toFixed(1)}%"></i></div>
      <div class="s9-sl-idx-axis s9-mono"><span>${escText(r.label)}</span><span>${escText(r.end)}</span></div>`;
  };

  const manual = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-manual-h">太阳活动指数：5 条</h3>
    <div class="s9-sl-idx-grid">${S9.SL_INDICES.map(g => `<article class="s9-sl-idx-card" data-tone="${g.tone}"${g.no === '05' ? ' data-wide="1"' : ''}>
      <span class="s9-sl-idx-no s9-mono">${escText(g.no)}</span>
      <div class="s9-sl-idx-main">
        <div class="s9-sl-idx-head"><h4>${escText(g.name)}</h4><span class="s9-sl-idx-en s9-mono">${escText(g.en)}</span><span class="s9-sl-idx-dir s9-mono">${escText(g.dir)}</span></div>
        <p class="s9-sl-idx-range s9-mono">${escText(g.range)}</p>
        <p class="s9-sl-idx-desc">${escText(g.desc)}</p>
        ${idxRail(g.rail)}
      </div>
    </article>`).join('')}</div>
    <div class="s9-sl-foot">${F.note('名称 / 范围 / 含义逐字照录 core；范围尺只把原文里的数字画成刻度，方向键只摘「数值越高 / 越低」的判读方向，不表示实时读数。')}</div>
  `, { className: 's9-sl-manual', attrs: `aria-labelledby="sl-manual-h" ${S9.attrI(8)}`, flush: true, tag: 'section', head: F.panelHead('07 太阳活动指数 / INDEX MANUAL', `${P.indices} 条 · 名称 / 范围 / 含义 · 原文照录`) })}`;

  /* ---------- 08 传播条件分级 ---------- */
  const scale = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-scale-h">传播条件分级：4 档</h3>
    <ol class="s9-sl-scale-list">${S9.SL_CONDITIONS.map(c => `<li class="s9-sl-scale-item" data-tone="${c.tone}">
      <span class="s9-sl-scale-no s9-mono">${escText(c.no)}</span>
      <div class="s9-sl-scale-main">
        <div class="s9-sl-scale-head"><h4>${escText(c.level)}</h4><span class="s9-mono">${escText(c.en)}</span></div>
        <p>${escText(c.text)}</p>
        <span class="s9-sl-scale-tag s9-mono">${escText(c.tag)}</span>
      </div>
    </li>`).join('')}</ol>
    <div class="s9-sl-foot">${F.note('四档按 core 源顺序；当前等级见 01，本块不重复标「当前」。')}</div>
  `, { className: 's9-sl-scale', attrs: `aria-labelledby="sl-scale-h" ${S9.attrI(9)}`, flush: true, tag: 'section', head: F.panelHead('08 传播条件分级 / SCALE', `${P.conditions} 档 · 优秀 → 差 · 原文照录`) })}`;

  /* ---------- 09 太阳活动周期 ---------- */
  const cycle = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sl-cycle-h">太阳活动周期：3 条要点</h3>
    <div class="s9-sl-cycle-figure">
      <svg viewBox="0 0 640 108" class="s9-sl-cycle-svg" role="img" aria-label="太阳活动约 11 年一个周期的形状示意，不标当前年份">
        <path d=${`"${S9.slCyclePath()}"`} class="s9-sl-cycle-curve" vector-effect="non-scaling-stroke"></path>
        <line x1="20" y1="58" x2="620" y2="58" class="s9-sl-cycle-axis"></line>
        <text x="170" y="14" class="s9-sl-cycle-t" text-anchor="middle">峰值</text>
        <text x="470" y="100" class="s9-sl-cycle-t" text-anchor="middle">低谷</text>
        <text x="20" y="100" class="s9-sl-cycle-t">0</text>
        <text x="620" y="100" class="s9-sl-cycle-t" text-anchor="end">11 年</text>
      </svg>
      <p class="s9-sl-cycle-note">只表「约 11 年一个周期」的形状，不标当前周期位置。</p>
    </div>
    <ol class="s9-sl-cycle-list">${S9.SL_CYCLE.map(c => `<li class="s9-sl-cycle-item">
      <span class="s9-sl-cycle-no s9-mono">${escText(c.no)}</span>
      <span class="s9-sl-cycle-tag">${escText(c.tag)}</span>
      <p>${escText(c.text)}</p>
    </li>`).join('')}</ol>
    <div class="s9-sl-foot">${F.note('三条按 core 源顺序；峰值 / 低谷 / 地磁暴标签只摘每条正文里的词。')}</div>
  `, { className: 's9-sl-cycle', attrs: `aria-labelledby="sl-cycle-h" ${S9.attrI(10)}`, flush: true, tag: 'section', head: F.panelHead('09 太阳活动周期 / SOLAR CYCLE', `约 11 年 · ${P.cycle} 条要点 · 原文照录`) })}`;

  /* ---------- 页尾 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-sl-after-body">
      <div class="s9-sl-after-slot" data-empty="1">
        <span class="s9-sl-after-no s9-mono">01</span>
        <div>
          <h3>自测 3 题</h3>
          <p class="s9-note">未登记：<span class="s9-mono">/solar</span> 不在 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>，路由外壳的 <span class="s9-mono">TopicQuiz</span> 不渲染。</p>
        </div>
        <span class="s9-sl-after-flag s9-mono">NOT REGISTERED</span>
      </div>
      <div class="s9-sl-after-slot" data-empty="1">
        <span class="s9-sl-after-no s9-mono">02</span>
        <div>
          <h3>相关主题</h3>
          <p class="s9-note">未登记：<span class="s9-mono">core::related::RELATED</span> 没有 <span class="s9-mono">/solar</span> 键；<span class="s9-mono">RelatedTopics</span> 不渲染。</p>
        </div>
        <span class="s9-sl-after-flag s9-mono">NOT REGISTERED</span>
      </div>
    </div>
    <div class="s9-sl-foot">${F.note('真实页尾直接接站点页脚；本板不画假按钮、不复制题目，也不把别的页面的相关主题搬过来。')}</div>
  `, { className: 's9-sl-after', attrs: `${S9.attrI(11)}`, flush: true, head: F.panelHead('页尾 / AFTER', '本页无外壳追加块') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['页头刷新', '按钮文案「刷新中」并进入 loading；重取 /api/solar、/api/xray 与 12 个月趋势，并触发 Kp 卡片重取', '不重取警报'],
    ['实时读数加载中', '四个读数为 `…`，结论为 `…`；其余面板照常', '不阻塞'],
    ['实时读数取不到', '四个读数显示 `—`；面板底追加「实时数据暂不可用（可能因网络受限），以下为科普内容。」', '保持空态'],
    ['/api/solar 不可用', '直连 NOAA SWPC：Kp 取最后一条 estimated_kp / kp_index，时间套「Kp 更新于 {} UTC」；SFI / SSN 取最近一条 > 0 的值', '降级路径'],
    ['Kp 预报加载中', '「正在获取预报…」', '整块 LoadingBlock'],
    ['Kp 预报取不到', '「预报暂时取不到（可能因网络受限），稍后重试。」', '整块提示'],
    ['Kp 无预报时段', '「数据里没有预报时段，下面只有实测值。」', '仍画表格'],
    ['Kp 峰值低于 G1', '摘要改为「预报期内最高 Kp 3.67（12-13 21–00 UTC），低于 NOAA 磁暴标度（G1 起算）。」；表格照常', '不补 G 级'],
    ['警报加载中', '「正在获取警报…」', '整块 LoadingBlock'],
    ['警报为空 / 失败', '「当前无有效警报或数据暂不可用。」', '共用空态'],
    ['波段条件为空', '整块不出现（产品用 `conditions.is_empty()` 控制）', '不画空表'],
    ['X 射线 series < 2', '整块不出现（产品用 `series.len() < 2` 控制）', '不画空图'],
    ['通量趋势 < 2 个月', '整块不出现（产品用 `history.len() < 2` 控制）', '不画空图'],
    ['自动轮询', 'Kp 每 600 秒重取；UTC 时钟每 60 秒重算一次；警报只在挂载时取一次', '后台刷新'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('不') || n.includes('空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      <div class="s9-sl-state-row">
        ${F.btn('刷新', { variant: 'outline', small: true, noArrow: true })}
        ${F.btn('刷新中', { variant: 'outline', small: true, noArrow: true, loading: true })}
        <span class="s9-note">刷新中按钮带 loading + aria-busy；刷新后重取 solar / xray / 趋势，并触发 Kp 卡片。</span>
      </div>
      ${F.alert('实时数据暂不可用（可能因网络受限），以下为科普内容。', { tone: 'warn' })}
      ${F.alert('预报暂时取不到（可能因网络受限），稍后重试。', { tone: 'error' })}
      ${F.alert('当前无有效警报或数据暂不可用。', { tone: 'info' })}
      <div class="s9-sl-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('四路接口各自加载、各自失败；空态不补 0、不补示例读数，也不替换其它面板的内容。')}
    `, { className: 's9-sl-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 逐句原文`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = kind => `<div class="s9-sl-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sl-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sl-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-sl-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1100px', '页头左文右太阳盘；01 四表 + 结论并排；02 8×4 矩阵；03 警报列表；04 / 05 并排；06 通栏；07 / 08 并排；09 通栏；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，太阳盘整宽；01 四表 2×2 + 结论整宽；02 矩阵；03 列表；04 / 05 上下排；06 通栏；07 / 08 上下排；09 通栏。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '太阳盘收成四段范围尺；01 四表 2×2；02 矩阵横滑（时段列固定）；03 头部换行；06 只标 4 个月份；07 / 08 单列；09 单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '无外壳块', '/solar 未登记自测与相关主题；页尾直接接站点页脚。', 'after')}
    </div>
    <div class="s9-sl-layouts-foot">${F.note('本页无输入、筛选、排序、收藏或本地存储；「状态」只有四路接口的加载 / 失败 / 空态与版式重排。')}</div>
  `, { className: 's9-sl-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-sl-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('实时太阳活动'), 'K / SFI / SSN / A + 更新时间 + X 射线等级', 'GET /api/solar（HamQSL）', F.badge('需后端 · 可降级', 'accent')],
          [F.mono('传播结论'), 'propagation_level(K, SSN, SFI) → 优秀 / 良好 / 一般 / 差', 'ham_web_core::solar', F.badge('本地派生', 'accent')],
          [F.mono('Kp 三日预报'), `${P.kpSlots} 时段 × ${P.kpDays} 日 + observed / estimated / predicted`, 'GET /api/kp-forecast（NOAA SWPC）', F.badge('需后端 · 可空')],
          [F.mono('空间天气警报'), `级别 / 产品号 / 发布时间 / 正文（≤ 10 条，140 字截断）`, 'GET /api/alerts（NOAA SWPC）', F.badge('需后端 · 可空')],
          [F.mono('各波段条件'), `${P.bands} 组 × 昼 / 夜的 Good / Fair / Poor`, '/api/solar → conditions', F.badge('需后端 · 可隐藏')],
          [F.mono('X 射线通量'), '当前通量 / 耀斑等级 / 近 6 小时 series', 'GET /api/xray（GOES）', F.badge('需后端 · 可隐藏')],
          [F.mono('通量趋势'), `近 ${P.trend} 个月 f10.7`, 'NOAA SWPC observed-solar-cycle-indices（直连）', F.badge('外部 · 可隐藏')],
          [F.mono('指数手册'), `${P.indices} 条：名称 / 范围 / 含义`, 'SOLAR_INDICES', F.badge('静态数据', 'accent')],
          [F.mono('条件分级'), `${P.conditions} 档：等级 / 说明`, 'CONDITIONS', F.badge('静态数据', 'accent')],
          [F.mono('周期要点'), `${P.cycle} 条：正文`, 'CYCLE_NOTES', F.badge('静态数据', 'accent')],
          [F.mono('页尾自测'), '未登记，整块不出现', 'topic_quiz::TOPIC_TOPS 无 /solar', F.badge('不适用')],
          [F.mono('相关主题'), '未登记，整块不出现', 'core::related::RELATED 无 /solar', F.badge('不适用')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段原文经 kt_tracked 挂知识库词典（en / es，26 条键）`, 'data/knowledge-i18n/{en,es}/solar.json', F.badge('译文层')],
          [F.mono('空态策略'), '四路接口各自空态；波段 / X 射线 / 趋势整块隐藏；不补 0、不补示例值', '页面分支 + 常量单测', F.badge('必须保持空态')],
          [F.mono('写入边界'), '不写 URL / 不落盘；只读四路接口', '页面无存储写入', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('太阳盘、指数范围尺、Kp 档色、波段条件色与周期曲线都是版式层：core 只有 5 条指数、4 档条件、3 条周期要点；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-sl-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-sl-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 仪器）→ 01 实时读数 → 02 预报 → 03 警报 → 04 条件 → 05 曲线 → 06 趋势 → 07 手册 → 08 分级 → 09 周期 → 页尾位置 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.alert'],
          ['差异清单', `本页 = 4 路接口 + ${P.kpSlots} × ${P.kpDays} Kp + ${P.bands} 组波段条件 + ${P.indices} 条指数 + ${P.conditions} 档分级 + ${P.cycle} 条周期要点；无搜索 / 筛选 / 排序 / 收藏 / 导出 / 存储。`],
          ['相邻页面', '/dashboard 实时仪表盘；/muf 传播预测；/propagation 传播与电离层；/aurora 极光通信。本页只做太阳活动与波段条件。'],
          ['覆盖路由', '/solar · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sl-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BOARD', 'board 族 · 实时数据台') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-sl-page">
    ${head}
    ${live}
    ${kp}
    ${alerts}
    <div class="s9-sl-row">
      ${bands}
      ${xray}
    </div>
    ${trend}
    ${manual}
    <div class="s9-sl-row">
      ${scale}
      ${cycle}
    </div>
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
