/* S9 CONSOLE · s9/src/pages/pg_bandplan.js · 波段规划（/bandplan）页面级板
   功能基线：crates/app/src/pages/bandplan/{band_plan_page.rs, mode_windows_table.rs,
   avoid_ranges_table.rs, band_plan_card.rs}
   + crates/core/src/bandplan.rs::{BAND_PLANS(15 波段 / 33 子段), MODE_WINDOWS(7),
     AVOID_RANGES(5), SegmentModes(cw / narrow / phone)}
   + routes 外壳追加的「自测 3 题」（/bandplan → 频率）与「相关主题」3 条
   + provenance::for_domain("bandplan")。
   版面：页头（身份 + 15 波段子段构成架 + 4 项读数）
        → 01 能落在哪（7 条窗口轨）→ 02 要让开哪（5 条避让行）
        → 03 逐波段正册（4 组 × 15 波段 × 33 子段）→ 04 页尾位置
        → 状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考。

   产品能力一条不多：15 个波段的模式子段、7 条按调制方式的可实际占用窗口、
   5 条应避免占用的区段、1 行溯源，加上外壳的 3 题自测与 3 条相关主题。
   子段范围与说明、窗口、避让原因、波段范围都是 crates/core 的逐字快照；
   构成轨、窗口轨、分组、模式摘要与读数只是呈现派生。
   真实口径与差异见 docs/design/modern/s9-bandplan-page-redesign.md。 */

/* ---------- 数据：crates/core/src/bandplan.rs ---------- */

/* 15 个波段，保持 core 表顺序（2200m → 70cm）。
   segs = [范围, 正文, 机读模式类别]；正文是知识库中文原文（en / es 走 kt_tracked）。
   模式类别取值：cw / narrow / phone / cw-narrow / cw-phone / phone-narrow / all。 */
S9.BP_PLANS = [
  { band: '2200m', range: '135.7–137.8 kHz', unit: 'kHz', cat: 'LF', segs: [
    ['135.7–137.8 kHz', '仅 CW / 窄带数据（LF，e.i.r.p. ≤1W）', 'cw-narrow'],
  ] },
  { band: '630m', range: '472–479 kHz', unit: 'kHz', cat: 'MF', segs: [
    ['472–479 kHz', '仅 CW / 窄带数据（MF）', 'cw-narrow'],
  ] },
  { band: '160m', range: '1.8–2.0 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['1.800–1.830', 'CW', 'cw'],
    ['1.830–1.840', '窄带数据', 'narrow'],
    ['1.840–2.000', '话音（SSB）', 'phone'],
  ] },
  { band: '80m', range: '3.5–3.9 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['3.500–3.600', 'CW', 'cw'],
    ['3.600–3.700', '数据', 'narrow'],
    ['3.700–3.900', '话音（SSB）', 'phone'],
  ] },
  { band: '40m', range: '7.0–7.2 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['7.000–7.100', 'CW / 数据', 'cw-narrow'],
    ['7.100–7.200', '话音（SSB）', 'phone'],
  ] },
  { band: '60m', range: '5.3515–5.3665 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['5.3515–5.3665', 'USB 话音 / 窄带数据（WARC，e.i.r.p. ≤15W）', 'phone-narrow'],
  ] },
  { band: '30m', range: '10.10–10.15 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['10.100–10.150', '仅 CW / 窄带数据（WARC）', 'cw-narrow'],
  ] },
  { band: '20m', range: '14.0–14.35 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['14.000–14.150', 'CW', 'cw'],
    ['14.150–14.350', '话音（SSB）', 'phone'],
  ] },
  { band: '17m', range: '18.068–18.168 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['18.068–18.110', 'CW', 'cw'],
    ['18.110–18.168', '话音（WARC）', 'phone'],
  ] },
  { band: '15m', range: '21.0–21.45 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['21.000–21.150', 'CW', 'cw'],
    ['21.150–21.450', '话音（SSB）', 'phone'],
  ] },
  { band: '12m', range: '24.89–24.99 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['24.890–24.930', 'CW', 'cw'],
    ['24.930–24.990', '话音（WARC）', 'phone'],
  ] },
  { band: '10m', range: '28.0–29.7 MHz', unit: 'MHz', cat: 'HF', segs: [
    ['28.000–28.200', 'CW', 'cw'],
    ['28.200–29.700', '话音 / 信标', 'phone'],
  ] },
  { band: '6m', range: '50–54 MHz', unit: 'MHz', cat: 'VHF', segs: [
    ['50.0–50.1', 'CW / 信标', 'cw'],
    ['50.1–50.3', 'SSB', 'phone'],
    ['50.3–54.0', 'FM / 数据', 'phone-narrow'],
  ] },
  { band: '2m', range: '144–148 MHz', unit: 'MHz', cat: 'VHF', segs: [
    ['144.000–144.100', 'CW / 数据', 'cw-narrow'],
    ['144.100–144.400', 'SSB', 'phone'],
    ['144.400–145.800', 'FM / 中继', 'phone'],
    ['145.800–146.000', '业余卫星（FM / SSB）', 'phone'],
    ['146.000–148.000', 'FM / 中继（扩展段）', 'phone'],
  ] },
  { band: '70cm', range: '430–440 MHz', unit: 'MHz', cat: 'UHF', segs: [
    ['430.000–432.000', '各种模式（CW / 数据 / 话音）', 'all'],
    ['432.000–438.000', '弱信号 / 卫星（CW / SSB）', 'cw-phone'],
    ['438.000–440.000', 'FM / 中继', 'phone'],
  ] },
];

/* 7 条「按调制方式的可实际占用频率」：边界已扣掉 CW / 数字段、信标保护带与专用 FM 段。 */
S9.BP_WINDOWS = [
  { band: '40m', mode: 'LSB', window: '7.030–7.200 MHz', note: '7.030 以下留给 CW 与数字模式' },
  { band: '20m', mode: 'USB', window: '14.100–14.350 MHz', note: '起点让开 14.100 的 IARU 信标频率' },
  { band: '17m', mode: 'USB', window: '18.1105–18.168 MHz', note: '让开 18.110 信标 ±500Hz，上限到波段顶端' },
  { band: '15m', mode: 'USB', window: '21.125–21.450 MHz（除去 21.1495–21.1505）', note: '中间扣掉 21.150 信标 ±500Hz 的保护带' },
  { band: '12m', mode: 'USB', window: '24.9305–24.990 MHz', note: '让开 24.930 信标，上限到 24.990' },
  { band: '10m', mode: 'USB', window: '28.300–29.300 MHz', note: '避开下端的 CW / 数字段与上端的专用段' },
  { band: '10m', mode: 'FM', window: '29.510–29.700 MHz', note: '10 米波段顶部专门给 FM 的一段' },
];

/* 5 条「应避免占用的频段」：卫星业余业务专用 + 本地联络要让开的弱信号段。 */
S9.BP_AVOIDS = [
  { band: '10m', range: '29.3–29.51 MHz', note: '卫星业余业务专用，话音及其他通信方式不应占用' },
  { band: '2m', range: '144–144.035 MHz', note: '弱信号优先段（EME / 流星散射等）' },
  { band: '2m', range: '145.8–146 MHz', note: '卫星业余业务专用，本地通联与话音不应占用' },
  { band: '70cm', range: '431.9–432.240 MHz', note: '弱信号 / EME 优先段' },
  { band: '70cm', range: '435–438 MHz', note: '卫星业余业务专用，地面通信应主动避让' },
];

/* 只做阅读分组：组内顺序仍是 core 表顺序，不改变任何数据。 */
S9.BP_GROUPS = [
  { no: '01', title: 'LF / MF 低频', en: 'LOW FREQUENCY', bands: ['2200m', '630m'] },
  { no: '02', title: 'HF 低段', en: '160–30m', bands: ['160m', '80m', '40m', '60m', '30m'] },
  { no: '03', title: 'HF 高段', en: '20–10m', bands: ['20m', '17m', '15m', '12m', '10m'] },
  { no: '04', title: 'VHF / UHF', en: '6m · 2m · 70cm', bands: ['6m', '2m', '70cm'] },
];

S9.BP_COUNT = {
  bands: S9.BP_PLANS.length,
  segs: S9.BP_PLANS.reduce((n, p) => n + p.segs.length, 0),
  windows: S9.BP_WINDOWS.length,
  avoids: S9.BP_AVOIDS.length,
};

/* ---------- 呈现派生 ---------- */

/* 从「14.000–14.150」「135.7–137.8 kHz」「29.3–29.51 MHz」里取数值区间；
   同一比较只发生在同一波段内，因此 kHz / MHz 不混算。 */
S9.bpNums = (text) => {
  const m = String(text).match(/([\d.]+)\s*[–-]\s*([\d.]+)/);
  return m ? [Number(m[1]), Number(m[2])] : [0, 0];
};
S9.bpPlan = band => S9.BP_PLANS.find(p => p.band === band);
S9.bpSpan = plan => S9.bpNums(plan.range);
S9.bpPct = (v, lo, hi) => ((v - lo) / (hi - lo)) * 100;
S9.bpClamp = v => Math.min(100, Math.max(0, v));
S9.bpNum = v => String(Number(v.toFixed(3)));
S9.bpSegPct = (plan, range) => {
  const [lo, hi] = S9.bpSpan(plan);
  const [slo, shi] = S9.bpNums(range);
  return Math.max(S9.bpPct(shi, lo, hi) - S9.bpPct(slo, lo, hi), 0);
};
S9.bpFlags = (plan) => {
  const phone = plan.segs.some(([, , modes]) => modes.includes('phone') || modes === 'all');
  const warc = plan.segs.some(([, text]) => text.includes('WARC'));
  return { phone, warc };
};

/* 子段构成轨：宽度按频率跨度等比；颜色按 core 的机读模式位。
   轨本身是扫读层（aria-hidden），正文与清单才是语义。 */
S9.bpBar = (plan) => `<div class="s9-bp-bar" aria-hidden="true">${plan.segs
  .map(([range, , modes]) => `<i class="s9-bp-seg" data-modes="${modes}" style="width:${S9.bpSegPct(plan, range).toFixed(2)}%"></i>`)
  .join('')}</div>`;

/* 波段架：15 个波段的构成总览。只表构成，不是频率轴。 */
S9.bpRack = () => `<div class="s9-bp-rack" aria-hidden="true">
  <div class="s9-bp-rack-head"><span>波段架 / BAND RACK</span><span class="s9-mono">${S9.BP_COUNT.bands} 波段</span></div>
  <div class="s9-bp-rack-legend">
    <span data-modes="cw"><i></i>CW</span>
    <span data-modes="narrow"><i></i>数据</span>
    <span data-modes="phone"><i></i>话务</span>
    <span class="s9-bp-rack-legend-note">混排 = 同一子段</span>
  </div>
  <div class="s9-bp-rack-rows">${S9.BP_PLANS.map(plan => `<div class="s9-bp-rack-row">
    <span class="s9-bp-rack-name s9-mono">${plan.band}</span>
    <span class="s9-bp-rack-track">${plan.segs
      .map(([range, , modes]) => `<i data-modes="${modes}" style="width:${S9.bpSegPct(plan, range).toFixed(2)}%"></i>`)
      .join('')}</span>
    <span class="s9-bp-rack-count s9-mono">${plan.segs.length}</span>
  </div>`).join('')}</div>
  <p class="s9-bp-rack-note">条形按子段频率跨度等比；只表示构成，不是频率轴。</p>
</div>`;

/* 波段内轨道：一条窗口 / 避让段画在所属波段的整段里。
   guard 是窗口中间扣掉的保护带，画成红色缺口但不单独写读数。 */
S9.bpRail = (kind, plan, lo, hi, guard, label) => {
  const [blo, bhi] = S9.bpSpan(plan);
  const left = S9.bpClamp(S9.bpPct(lo, blo, bhi));
  const width = Math.max(S9.bpClamp(S9.bpPct(hi, blo, bhi)) - left, 0.5);
  const guardHtml = guard
    ? `<span class="s9-bp-rail-guard" style="left:${S9.bpClamp(S9.bpPct(guard[0], blo, bhi)).toFixed(2)}%;width:${Math.max(S9.bpPct(guard[1], blo, bhi) - S9.bpPct(guard[0], blo, bhi), 0.4).toFixed(2)}%"></span>`
    : '';
  return `<div class="s9-bp-rail" data-tone="${kind}" role="img" aria-label="${escText(label)}">
    <span class="s9-bp-rail-track"></span>
    <span class="s9-bp-rail-on" style="left:${left.toFixed(2)}%;width:${width.toFixed(2)}%"></span>
    ${guardHtml}
    <span class="s9-bp-rail-tick s9-mono" style="left:0">${S9.bpNum(blo)}</span>
    <span class="s9-bp-rail-tick s9-mono" style="right:0">${S9.bpNum(bhi)}</span>
  </div>`;
};

/* 一条窗口：左标（波段 + 工作模式），右侧原文 + 轨道。 */
S9.bpWindowRow = (w) => {
  const plan = S9.bpPlan(w.band);
  const [lo, hi] = S9.bpNums(w.window);
  const guardMatch = String(w.window).match(/除去\s*([\d.]+)[–-]([\d.]+)/);
  const guard = guardMatch ? [Number(guardMatch[1]), Number(guardMatch[2])] : null;
  const label = `${w.band} ${w.mode} 可实际占用 ${w.window}；波段 ${plan.range}`;
  return `<article class="s9-bp-window">
    <div class="s9-bp-window-id">
      <span class="s9-bp-bandtag s9-mono">${w.band}</span>
      <span class="s9-bp-mode" data-mode="${w.mode}">${w.mode}</span>
    </div>
    <div class="s9-bp-window-body">
      <div class="s9-bp-window-head">
        <span class="s9-bp-window-range s9-mono">${escText(w.window)}</span>
        <span class="s9-bp-window-note">${escText(w.note)}</span>
      </div>
      ${S9.bpRail('win', plan, lo, hi, guard, label)}
    </div>
  </article>`;
};

/* 一条避让段：波段 / 范围 / 原因 + 红色轨道。 */
S9.bpAvoidRow = (a) => {
  const plan = S9.bpPlan(a.band);
  const [lo, hi] = S9.bpNums(a.range);
  const label = `${a.band} 应避免占用 ${a.range}；原因：${a.note}`;
  return `<article class="s9-bp-avoid">
    <span class="s9-bp-bandtag s9-mono">${a.band}</span>
    <span class="s9-bp-avoid-range s9-mono">${escText(a.range)}</span>
    <span class="s9-bp-avoid-note">${escText(a.note)}</span>
    <div class="s9-bp-avoid-rail">${S9.bpRail('avoid', plan, lo, hi, null, label)}</div>
  </article>`;
};

/* 一个波段：头（波段 / 范围 / 子段数 / 摘要）+ 构成轨 + 子段清单。 */
S9.bpBandRow = (plan) => {
  const flags = S9.bpFlags(plan);
  const tags = [
    `<span class="s9-bp-chip">${plan.cat} · ${plan.unit}</span>`,
    flags.warc ? '<span class="s9-bp-chip" data-tone="gold">WARC</span>' : '',
    `<span class="s9-bp-chip" data-tone="${flags.phone ? 'accent' : 'blue'}">${flags.phone ? '含话务' : '仅 CW / 数据'}</span>`,
  ].join('');
  return `<article class="s9-bp-band">
    <div class="s9-bp-band-head">
      <div class="s9-bp-band-id">
        <h4 class="s9-bp-band-name">${plan.band}</h4>
        <span class="s9-bp-band-range s9-mono">${escText(plan.range)}</span>
      </div>
      <span class="s9-bp-band-count s9-mono">${plan.segs.length} 子段</span>
      <div class="s9-bp-band-tags">${tags}</div>
    </div>
    ${S9.bpBar(plan)}
    <div class="s9-bp-segs" role="list">
      ${plan.segs.map(([range, text, modes]) => `<div class="s9-bp-segrow" data-modes="${modes}" role="listitem">
        <span class="s9-bp-segdot" aria-hidden="true"></span>
        <span class="s9-bp-segrange s9-mono">${escText(range)}</span>
        <span class="s9-bp-segtext">${escText(text)}</span>
      </div>`).join('')}
    </div>
  </article>`;
};

S9.bpGroup = (g) => {
  const plans = g.bands.map(S9.bpPlan);
  const segs = plans.reduce((n, p) => n + p.segs.length, 0);
  return `<section class="s9-bp-group" aria-label="${g.title}">
    <div class="s9-bp-group-head">
      <span class="s9-bp-group-no s9-mono">${g.no}</span>
      <h3 class="s9-bp-group-title">${g.title}</h3>
      <span class="s9-bp-group-en s9-mono">${g.en}</span>
      <span class="s9-bp-group-meta s9-mono">${plans.length} 波段 · ${segs} 子段</span>
    </div>
    ${plans.map(S9.bpBandRow).join('')}
  </section>`;
};

S9.bpReadout = (value, label, note) => `<div class="s9-bp-readout">
  <span class="s9-label">${label}</span>
  <b>${value}</b>
  <span class="s9-note">${note}</span>
</div>`;

/* ---------- 页面 ---------- */

S9.B.pg_bandplan = () => {
  const C = S9.BP_COUNT;
  const contract = S9.routeDataContract('/bandplan', 'propagation');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-bp-head" ${S9.attrI(1)}>
    <div class="s9-bp-head-main">
      <span class="s9-bp-kicker s9-mono">IARU REGION 3 / SEGMENT REGISTER</span>
      <div class="s9-bp-title-row">
        <h2 class="s9-h s9-bp-title">波段规划</h2>
        <span class="s9-bp-title-en s9-mono">BAND PLAN · MODE SEGMENTS</span>
        <span class="s9-bp-count s9-mono">${C.bands} 波段 · ${C.segs} 模式子段 · ${C.windows} 可占用窗口 · ${C.avoids} 避让段</span>
      </div>
      <p class="s9-bp-sub">IARU 三区 · 各波段模式子段（中国大陆口径）</p>
      <p class="s9-bp-scope">本页 = ${C.bands} 个业余波段的 ${C.segs} 条模式子段 + ${C.windows} 条按调制方式的可实际占用窗口 + ${C.avoids} 条应避免占用的区段。子段边界与说明逐字来自 core；窗口与避让表回答题库里 29.510 / 431.9–432.24 这类只看规划表推不出的边界。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
      <div class="s9-bp-tags">${F.tag('静态 · 编译期', { tone: 'accent' })}${F.tag('IARU R3', { tone: 'blue' })}${F.tag('原文照录')}${F.tag('kHz · MHz')}</div>
    </div>
    <div class="s9-bp-head-side">${S9.bpRack()}</div>
  </div>
  <div class="s9-bp-readouts" ${S9.attrI(2)}>
    ${S9.bpReadout(C.bands, '波段', '135.7 kHz – 440 MHz')}
    ${S9.bpReadout(C.segs, '模式子段', '2200m – 70cm')}
    ${S9.bpReadout(C.windows, '可占用窗口', '含信标保护带')}
    ${S9.bpReadout(C.avoids, '避让段', '卫星 · 弱信号')}
  </div>`;

  /* ---------- 01 能落在哪 ---------- */
  const windows = `${F.panel('', '', `
    <p class="s9-bp-intro">规划表只划到「这一段允许话音」；下面 ${C.windows} 条窗口是「实际能落在哪」：已扣掉 CW / 数字段、IARU 信标 ±500 Hz 保护带与波段顶部的专用 FM 段。轨道只把边界画在波段内，窗口原文不改。</p>
    <div class="s9-bp-window-list">${S9.BP_WINDOWS.map(S9.bpWindowRow).join('')}</div>
    <div class="s9-bp-panel-foot">${F.note('来源 crates/core/src/bandplan.rs::MODE_WINDOWS；15m 的 21.1495–21.1505 是扣掉的 21.150 信标保护带，轨道上以红色缺口表示。')}</div>
  `, { className: 's9-bp-windows', attrs: `aria-label="01 能落在哪" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 能落在哪 / MODE WINDOWS', `${C.windows} 条 · 已扣保护带`) })}`;

  /* ---------- 02 要让开哪 ---------- */
  const avoids = `${F.panel('', '', `
    <p class="s9-bp-intro">与 01 相反：这些区段留给卫星业余业务或弱信号优先使用，话音与其他通信应主动避让。10m 的 29.3–29.51 正好解释了 01 里 SSB 上限 29.300 与 FM 下限 29.510 之间的空档。</p>
    <div class="s9-bp-avoid-list">${S9.BP_AVOIDS.map(S9.bpAvoidRow).join('')}</div>
    <div class="s9-bp-panel-foot">${F.note('来源 AVOID_RANGES；卫星专用段（题库 LK1031–LK1033）与本地避让段（LK0171–LK0172）分开登记，同一波段有几段就列几行。')}</div>
  `, { className: 's9-bp-avoids', attrs: `aria-label="02 要让开哪" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 要让开哪 / AVOID RANGES', `${C.avoids} 条 · 卫星 / 弱信号`) })}`;

  /* ---------- 03 逐波段正册 ---------- */
  const register = `${F.panel('', '', `
    <p class="s9-bp-intro">${C.bands} 个波段按频率分成 4 组；组内保持 core 表顺序。每行是一条子段：左侧色条是机读模式类别，正文逐字照录；轨道按子段频率跨度等比，窄段不在轨内写字。</p>
    ${S9.BP_GROUPS.map(S9.bpGroup).join('')}
    <div class="s9-bp-panel-foot">${F.note('子段文案是知识库正文（中文原文为 key），页面用 kt_tracked 订阅词典；色条与轨道宽度只做扫读，不替代原文。')}</div>
  `, { className: 's9-bp-register', attrs: `aria-label="03 逐波段正册" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 逐波段正册 / SEGMENT REGISTER', `${C.bands} 波段 · ${C.segs} 子段 · 按频率分组`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-bp-after-body">
      <div class="s9-bp-after-cell">
        <div class="s9-bp-after-head"><span class="s9-bp-after-no s9-mono">01</span><span class="s9-bp-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-bp-after-figure"><span class="s9-bp-after-num">3</span><span class="s9-bp-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /bandplan → 频率 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-bp-after-cell">
        <div class="s9-bp-after-head"><span class="s9-bp-after-no s9-mono">02</span><span class="s9-bp-after-flag s9-mono">静态登记</span></div>
        <h3>相关主题</h3>
        <div class="s9-bp-topics">${['波段表', '常用频率', '法规与管理'].map(t => F.tag(t)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-bp-after-cell">
        <div class="s9-bp-after-head"><span class="s9-bp-after-no s9-mono">03</span><span class="s9-bp-after-flag s9-mono">页面内</span></div>
        <h3>溯源</h3>
        <p class="s9-bp-source">依据 IARU 第三区波段计划（含各区域差异说明），2026-10 核对。</p>
        <p class="s9-note">溯源行属于本页；上方两块由路由外壳追加。页脚不复制条文，也不画假按钮。</p>
      </div>
    </div>
  `, { className: 's9-bp-after', attrs: `aria-label="04 页尾" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('04 页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['单子段波段（2200m / 630m / 60m / 30m）', '轨道一整段；清单仍列 1 行；不画空条', '4 个波段'],
    ['kHz 段（2200m / 630m）', '头徽标写「LF · kHz / MF · kHz」；频率串保留原文，不与 MHz 混算', '原文单位'],
    ['多子段波段（2m 5 段）', '轨道按跨度切 5 段；清单 5 行；不在轨内写字', '2m = 5 段'],
    ['极窄子段（160m 1.830–1.840）', '占 200 kHz 的 5%；轨内最小 2px，标签只在清单里出现', '不小于 2px'],
    ['混合模式段（40m 7.000–7.100）', '轨道双色各半；正文「CW / 数据」逐字照录；图例写「混排」', '机读标志位'],
    ['信标保护带（15m 21.1495–21.1505）', '窗口轨画红色缺口；宽 0.22%，不靠视觉读数，正文写明', '正文为准'],
    ['仅 CW / 数据波段（2200m / 630m / 30m）', '模式摘要写「仅 CW / 数据」；轨道里没有话务色', '由 phone 位判定'],
    ['页尾自测未答', '3 题可点；作答即判分；显示已答 / 答对', '题库驱动'],
    ['页尾自测无候选', '整个「自测 3 题」块不出现；不留空壳', '可为空'],
    ['相关主题 / 溯源', '恒 3 条主题 + 1 行溯源；缺条目时不补、不占位', '静态登记'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('不') || n.includes('空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：15 个波段、33 条子段、7 条窗口与 5 条避让都是编译期常量；单测钉住子段范围可解析且落在波段内。', { tone: 'info' })}
      <div class="s9-bp-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('单子段、极窄子段、混合模式与保护带都不补示例值；页尾自测只存在页面内存。')}
    `, { className: 's9-bp-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-bp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-bp-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-bp-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1100px', '页头左文右架（360px）；4 项读数一行；01 左标右轨；02 三列 + 红色轨道；03 每组一段，波段头三段，子段行三列。')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，波段架整宽两列 8 行；读数 2×2；01 / 02 保持行式；03 子段行范围列 128px。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '波段架整宽单列；读数 2×2；01 左标移到顶部；02 频段 + 范围一行、原因下一行；03 波段头两行，子段行两行。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：15 波段、33 子段、7 窗口、5 避让都在；轨道保留，列表换行，不横向滚。')}
    </div>
    <div class="s9-bp-layouts-foot">${F.note('本页无输入、筛选、排序、详情、判分或本地存储；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-bp-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-bp-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('15 个波段'), '波段名 / 频段范围（kHz、MHz 原文单位）', 'ham_web_core::bandplan::BAND_PLANS', F.badge('静态数据', 'accent')],
          [F.mono('33 条子段'), '范围 / 正文 / 机读模式位（cw、narrow、phone）', 'BAND_PLANS[].segments', F.badge('静态数据', 'accent')],
          [F.mono('7 条窗口'), '波段 / 工作模式 / 可实际占用 / 边界说明', 'MODE_WINDOWS', F.badge('静态数据', 'accent')],
          [F.mono('5 条避让'), '波段 / 应避免占用 / 原因', 'AVOID_RANGES', F.badge('静态数据', 'accent')],
          [F.mono('模式位'), '3 位：cw / narrow / phone；日志体检 phone_out_of_segment 同源', 'SegmentModes', F.badge('只读')],
          [F.mono('构成轨 / 波段架'), '按子段频率跨度等比；只表构成，不是频率轴', '本页由范围字符串派生', F.badge('呈现派生')],
          [F.mono('窗口轨 / 保护带'), '窗口与保护带在所属波段内的百分比位置', 'MODE_WINDOWS + BAND_PLANS 范围', F.badge('呈现派生')],
          [F.mono('分组'), 'LF / MF、HF 低段、HF 高段、VHF / UHF；组内保持 core 顺序', '本页只做阅读分组', F.badge('呈现派生')],
          [F.mono('模式摘要'), '含话务 / 仅 CW · 数据 / WARC / 单位徽标', 'phone 位与正文 WARC 字样', F.badge('派生')],
          [F.mono('溯源'), 'IARU 第三区波段计划（含各区域差异说明）· 2026-10', 'provenance::for_domain("bandplan")', F.badge('静态数据', 'accent')],
          [F.mono('页尾自测'), '/bandplan → 频率，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '波段表 / 常用频率 / 法规与管理', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '15 个波段 + 33 条子段 = 48 条入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '子段正文经 kt_tracked 挂知识库词典（en / es）', 'data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空：单测断言 ≥10 个波段且每个都有子段；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('构成轨、波段架、窗口轨、分组与模式摘要都是版式层：core 只有 15 + 33 + 7 + 5 条原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
    `, { className: 's9-bp-contract', bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const diff = `${F.panel('', '', `
    <div class="s9-bp-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], [
        ['页头', '标题 + 副标题，没有数据总览', '身份 + 15 波段架 + 4 项读数 + 单位 / 口径说明'],
        ['答案顺序', '两张表在前，但表格观感弱，窗口与原因同权重', '01 窗口轨 → 02 避让行：先给「能占哪 / 别占哪」'],
        ['正册', '15 张卡片 3 列纯文字，无分组、无比例', '4 组正册；每波段 = 比例轨 + 子段清单；模式三色'],
        ['单位 / 受限', 'kHz 与 MHz 混排无提示；WARC / e.i.r.p. 藏在正文', '头徽标「LF · kHz」；WARC / 含话务 / 仅 CW·数据摘要'],
        ['窄屏', '表 min-w 720 / 560 横向滚；卡片单列', '行式 ledger；子段行两行；无横向滚'],
        ['页尾', '只有溯源一行小字', '自测 / 相关主题 / 溯源三格（外壳块只标位置）'],
      ], { density: 'compact' })}
    </div>
    ${F.note('功能一条不多：15 波段、33 子段、7 窗口、5 避让与溯源仍是全部内容；新增的轨道、色条、分组与读数只是呈现派生。')}
    `, { className: 's9-bp-diff', bodyClassName: 's9-stack', head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 6 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-bp-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 波段架 + 读数）→ 01 窗口 → 02 避让 → 03 正册 → 04 页尾 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 页内轨道'],
          ['族内定位', '/bands = ITU 频谱划分总账；/bandplan = IARU 三区模式子段；/frequencies = 常用频点；/regulations = 法规与管理。本页只做子段速查。'],
          ['差异清单', `本页 = ${C.bands} 波段 + ${C.segs} 子段 + ${C.windows} 窗口 + ${C.avoids} 避让 + 溯源；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/bands 波段表；/frequencies 常用频率；/regulations 法规与管理。三条由 core::related 登记。'],
          ['覆盖路由', '/bandplan · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    `, { className: 's9-bp-family', bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-IDX', 'index 族 · 静态速查表') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-bp-page">
    ${head}
    ${windows}
    ${avoids}
    ${register}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${diff}
    ${family}
  </div>`;
};
