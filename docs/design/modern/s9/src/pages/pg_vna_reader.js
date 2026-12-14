/* S9 CONSOLE · s9/src/pages/pg_vna_reader.js · VNA 读数（/vna-reader）页面级板
   功能基线：crates/app/src/pages/vna_reader/{vna_reader_page,locus,swr_plot,tdr_panel}.rs
   + crates/core/src/touchstone.rs::{parse_s1p, to_s1p, nanovna_sweep, min_swr_index, swr_band}
   + crates/core/src/tdr.rs::{tdr, PEAK_THRESHOLD_DB, MAX_PEAKS, MAX_POINTS}
   + data/i18n/{zh,en,es}/tools.json 的 45 条 tools.vna-* 文案
   + 路由外壳：/vna-reader 未登记 topic_quiz::TOPIC_TOPS / related::RELATED / core::search，
     VnaReaderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（身份 + 读数台）→ 4 项读数 → 01 进样（文件 / 串口）
        → 02 读数带（空态 + 载入后）→ 03 三读数面（Smith / SWR / TDR）
        → 04 出口（导出 / 去 /smith）→ 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。

   两条入口落成同一份 Sweep；Smith 轨迹、SWR 曲线与 TDR 回波都只是呈现。
   设计板的读数来自一份合成扫频（R = 52.5 Ω、Q = 27、f₀ = 7.150 MHz、11 点）
   与一份宽扫频 TDR 夹具（1–900 MHz、256 点、10 m 失配、vf = 0.66），
   全部标「示意样本 · 非测量结果」，不是业务读数。
   真实口径见 docs/design/modern/s9-vna-reader-page-redesign.md。 */

S9.VNAR_TEXT = {
  kicker: 'VNA READER / S11 DECK',
  title: 'VNA 读数',
  en: 'S11 READOUT DECK',
  sub: '导入 .s1p 或经 Web Serial 读取 NanoVNA，在 Smith 圆图与驻波曲线上查看实测 S11',
  inlets: '01 进样 / INLETS',
  strip: '02 读数带 / READOUT STRIP',
  surfaces: '03 读数面 / SURFACES',
  egress: '04 出口 / EGRESS',
  after: '05 页尾 / AFTER',
};

/* 45 = data/i18n/{zh,en,es}/tools.json 中 tools.vna-* 的词条数（三语齐全）。
   101 = 串口固定扫频点数；16 / 65536 / −30 / 5 来自 core 与页面常量。 */
S9.VNAR_COUNT = {
  inlets: 2,
  points: 101,
  surfaces: 3,
  exports: 1,
  keys: 45,
  peaks: 16,
  maxPoints: 65536,
  threshold: -30,
  timeout: 5,
};

/* ---------- 合成扫频 A：11 点、6.900–7.400 MHz ----------
   串联 RLC 的简化：R = 52.5 Ω、Q = 27、f₀ = 7.150 MHz，
   Γ = (Z − 50)/(Z + 50)；驻波、回波损耗与 ≤ 2 频段都按 core 同式现算。
   只用于画版式，不是测量结果；产品读数来自用户文件或仪器。 */
S9.vnarSample = (() => {
  const F0 = 7.15;
  const R0 = 52.5;
  const Q = 27;
  const Z0 = 50;
  const N = 11;
  const START = 6.9;
  const STOP = 7.4;
  const LIMIT = 2;
  const points = [];
  for (let i = 0; i < N; i += 1) {
    const f = START + (i * (STOP - START)) / (N - 1);
    const x = (R0 * 2 * Q * (f - F0)) / F0;
    const zr = R0 / Z0;
    const zi = x / Z0;
    const den = (zr + 1) * (zr + 1) + zi * zi;
    const gr = ((zr - 1) * (zr + 1) + zi * zi) / den;
    const gi = (2 * zi) / den;
    const mag = Math.min(Math.hypot(gr, gi), 1);
    const swr = (1 + mag) / Math.max(1 - mag, 1e-9);
    const rl = -20 * Math.log10(Math.max(mag, 1e-9));
    points.push({ f, x, gr, gi, swr, rl, zr: R0 });
  }
  let best = 0;
  points.forEach((p, i) => { if (p.swr < points[best].swr) best = i; });
  const cross = (a, b) => a.f + ((LIMIT - a.swr) / (b.swr - a.swr)) * (b.f - a.f);
  let lo = points[0].f;
  let hi = points[N - 1].f;
  for (let i = best - 1; i >= 0; i -= 1) {
    if (points[i].swr > LIMIT) { lo = cross(points[i + 1], points[i]); break; }
  }
  for (let i = best + 1; i < N; i += 1) {
    if (points[i].swr > LIMIT) { hi = cross(points[i - 1], points[i]); break; }
  }
  return {
    points, best, lo, hi, min: points[best], start: START, stop: STOP, limit: LIMIT,
  };
})();

S9.VNAR_FMT = {
  mhz: (v) => `${v.toFixed(3)} MHz`,
  khz: (v) => `${v.toFixed(1)} kHz`,
  swr: (v) => v.toFixed(2),
  ohm: (v) => v.toFixed(1),
  db: (v) => v.toFixed(1),
};

/* ---------- 读数台：两条入口 → 一份 Sweep → 三个读数面 → 一个出口 ----------
   只画数据流向，不标频率、功率或测量读数；中文说明由 HTML 图例承载。 */
S9.vnarDeck = () => `<svg class="s9-vnar-deck-svg" viewBox="0 0 360 210" role="img" aria-label="读数台示意：文件与 NanoVNA 串口两条入口汇入同一份 S11 扫频（Z0 50 欧），再分到 Smith 轨迹、驻波曲线与 TDR 距离回波三个读数面，最后导出 .s1p 或转到 /smith；只画数据流向，不标测量读数。">
  <g class="s9-vnar-deck-inlet" data-kind="file" aria-hidden="true">
    <rect x="8" y="24" width="96" height="42" rx="4"></rect>
    <text x="56" y="41" text-anchor="middle">FILE</text>
    <text x="56" y="57" text-anchor="middle">.s1p</text>
  </g>
  <g class="s9-vnar-deck-inlet" data-kind="serial" aria-hidden="true">
    <rect x="8" y="88" width="96" height="42" rx="4"></rect>
    <text x="56" y="105" text-anchor="middle">SERIAL</text>
    <text x="56" y="121" text-anchor="middle">101 PTS</text>
  </g>
  <g class="s9-vnar-deck-core" aria-hidden="true">
    <rect x="142" y="52" width="86" height="62" rx="4"></rect>
    <text x="185" y="70" text-anchor="middle">SWEEP</text>
    <text x="185" y="86" text-anchor="middle">S11</text>
    <text x="185" y="102" text-anchor="middle">Z0 50</text>
  </g>
  <g class="s9-vnar-deck-flow" aria-hidden="true">
    <path class="s9-vnar-deck-line s9-vnar-deck-line--file" d="M104 45H124V70H142"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--serial" d="M104 109H124V96H142"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--smith" d="M228 70H244V34H258"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--swr" d="M228 83H258"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--tdr" d="M228 96H244V150H258"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--out" d="M185 114V160H83V176"></path>
    <path class="s9-vnar-deck-line s9-vnar-deck-line--out" d="M185 114V160H263V176"></path>
  </g>
  <g aria-hidden="true">
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--file" d="M136 65l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--serial" d="M136 91l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--smith" d="M252 29l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--swr" d="M252 78l6 5-6 5z"></path>
    <path class="s9-vnar-deck-headmark s9-vnar-deck-headmark--tdr" d="M252 145l6 5-6 5z"></path>
  </g>
  <g class="s9-vnar-deck-surface" data-kind="smith" aria-hidden="true">
    <rect x="258" y="14" width="94" height="40" rx="4"></rect>
    <text x="305" y="31" text-anchor="middle">SMITH</text>
    <text x="305" y="45" text-anchor="middle">LOCUS</text>
  </g>
  <g class="s9-vnar-deck-surface" data-kind="swr" aria-hidden="true">
    <rect x="258" y="72" width="94" height="40" rx="4"></rect>
    <text x="305" y="89" text-anchor="middle">SWR</text>
    <text x="305" y="103" text-anchor="middle">CURVE</text>
  </g>
  <g class="s9-vnar-deck-surface" data-kind="tdr" aria-hidden="true">
    <rect x="258" y="130" width="94" height="40" rx="4"></rect>
    <text x="305" y="147" text-anchor="middle">TDR</text>
    <text x="305" y="161" text-anchor="middle">DISTANCE</text>
  </g>
  <g class="s9-vnar-deck-egress" aria-hidden="true">
    <rect x="8" y="176" width="150" height="26" rx="4"></rect>
    <text x="83" y="193" text-anchor="middle">EXPORT .s1p</text>
    <rect x="174" y="176" width="178" height="26" rx="4"></rect>
    <text x="263" y="193" text-anchor="middle">TO /SMITH</text>
  </g>
</svg>`;

/* ---------- Smith 底图与轨迹 ----------
   等电阻圆 / 等电抗弧的取样与 core smith::{resistance_circle, reactance_arc} 同式，
   只做 Γ 平面 → SVG 坐标的缩放与 y 轴翻转。 */
S9.vnarGamma = (r, x) => {
  const d = (r + 1) * (r + 1) + x * x;
  return [(r * r + x * x - 1) / d, (2 * x) / d];
};

S9.vnarSmithPath = (pts) => pts
  .map(([gr, gi], i) => `${i === 0 ? 'M' : 'L'}${(150 + gr * 140).toFixed(2)} ${(150 - gi * 140).toFixed(2)}`)
  .join('');

S9.vnarResCircle = (r) => {
  const pts = [];
  for (let i = 0; i <= 96; i += 1) {
    const phi = Math.PI * 0.49 * ((2 * i) / 96 - 1);
    pts.push(S9.vnarGamma(r, r * Math.tan(phi)));
  }
  return pts;
};

S9.vnarReactArc = (x) => {
  const pts = [];
  for (let i = 0; i <= 96; i += 1) {
    const frac = i / 96;
    const r = frac / Math.max(1 - frac, 1e-4);
    pts.push(S9.vnarGamma(r, x));
  }
  return pts;
};

S9.vnarLocus = () => {
  const s = S9.vnarSample;
  const grid = [
    ...[0.2, 0.5, 1, 2, 5].map((r) => `<path class="s9-vnar-locus-grid" d="${S9.vnarSmithPath(S9.vnarResCircle(r))}"></path>`),
    ...[0.2, 0.5, 1, 2, 5, -0.2, -0.5, -1, -2, -5].map((x) => `<path class="s9-vnar-locus-grid" d="${S9.vnarSmithPath(S9.vnarReactArc(x))}"></path>`),
  ].join('');
  const trace = S9.vnarSmithPath(s.points.map((p) => [p.gr, p.gi]));
  const mx = (150 + s.min.gr * 140).toFixed(2);
  const my = (150 - s.min.gi * 140).toFixed(2);
  return `<svg class="s9-vnar-locus-svg" viewBox="0 0 300 300" role="img" aria-label="实测 S11 的 Smith 圆图轨迹示意：11 个频点连成一条穿过圆心附近的回环，最低驻波点落在圆心右侧；等电阻圆与等电抗弧只作底图，不是测量结果。">
    <circle class="s9-vnar-locus-frame" cx="150" cy="150" r="140"></circle>
    <line class="s9-vnar-locus-axis" x1="10" y1="150" x2="290" y2="150"></line>
    <g aria-hidden="true">${grid}</g>
    <path class="s9-vnar-locus-trace" d="${trace}" data-points="${s.points.length}"></path>
    <circle class="s9-vnar-locus-mark" cx="${mx}" cy="${my}" r="4.5"></circle>
  </svg>`;
};

/* ---------- SWR 曲线：纵轴 1–5（超出截在 5），SWR = 2 参考线 + ≤ 2 频段 ---------- */
S9.vnarSwr = () => {
  const s = S9.vnarSample;
  const W = 480;
  const H = 260;
  const PAD = 38;
  const MAX = 5;
  const x = (f) => PAD + ((f - s.start) / (s.stop - s.start)) * (W - 2 * PAD);
  const y = (swr) => H - PAD - ((Math.min(Math.max(swr, 1), MAX) - 1) / (MAX - 1)) * (H - 2 * PAD);
  const curve = s.points
    .filter((p) => Number.isFinite(p.swr))
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.f).toFixed(2)} ${y(p.swr).toFixed(2)}`)
    .join('');
  const gridY = [1, 2, 3, 4, 5].map((g) => `<path d="M${PAD} ${y(g).toFixed(2)}H${W - PAD}"></path><text x="${PAD - 8}" y="${(y(g) + 3).toFixed(2)}" text-anchor="end">${g}</text>`).join('');
  const gridX = [6.9, 7, 7.1, 7.2, 7.3, 7.4].map((g) => `<path d="M${x(g).toFixed(2)} ${PAD}V${H - PAD}"></path><text x="${x(g).toFixed(2)}" y="${H - PAD + 18}" text-anchor="middle">${g.toFixed(1)}</text>`).join('');
  const bandX = x(s.lo).toFixed(2);
  const bandW = (x(s.hi) - x(s.lo)).toFixed(2);
  const mx = x(s.min.f).toFixed(2);
  const my = y(s.min.swr).toFixed(2);
  return `<svg class="s9-vnar-swr-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="驻波比随频率变化的曲线示意：横轴 6.9 到 7.4 MHz，纵轴驻波比 1 到 5；曲线在 7.150 MHz 降到 1.05，绿色区带是驻波 ≤ 2 的 7.060–7.240 MHz；曲线为合成扫频，不是测量结果。">
    <g class="s9-vnar-swr-grid" aria-hidden="true">${gridY}${gridX}</g>
    <rect class="s9-vnar-swr-band" x="${bandX}" y="${PAD}" width="${bandW}" height="${H - 2 * PAD}"></rect>
    <path class="s9-vnar-swr-axis" d="M${PAD} ${PAD}V${H - PAD}H${W - PAD}" aria-hidden="true"></path>
    <path class="s9-vnar-swr-limit" d="M${PAD} ${y(2).toFixed(2)}H${W - PAD}" aria-hidden="true"></path>
    <text class="s9-vnar-swr-lab s9-vnar-swr-lab--limit" x="${W - PAD}" y="${(y(2) - 7).toFixed(2)}" text-anchor="end">SWR 2</text>
    <path class="s9-vnar-swr-curve" d="${curve}" aria-hidden="true"></path>
    <circle class="s9-vnar-swr-min" cx="${mx}" cy="${my}" r="4"></circle>
    <text class="s9-vnar-swr-lab" x="${Number(mx) + 8}" y="${Number(my) - 8}">MIN 1.05</text>
    <text class="s9-vnar-swr-lab" x="${PAD - 8}" y="${PAD - 10}" text-anchor="end">SWR</text>
    <text class="s9-vnar-swr-lab" x="${W - PAD}" y="${H - PAD + 34}" text-anchor="end">MHz</text>
  </svg>`;
};

/* ---------- TDR：距离回波（另一份宽扫频夹具，10 m 失配） ----------
   1–900 MHz / 256 点 / vf 0.66：分辨率 ≈ 11 cm、最大不模糊距离 28.06 m。
   只画形态与 10 m 峰，不标功率或电缆型号。 */
S9.vnarTdr = () => {
  const W = 560;
  const H = 280;
  const PAD = 40;
  const MAX_D = 28.06;
  const MIN_DB = -50;
  const x = (d) => PAD + (d / MAX_D) * (W - 2 * PAD);
  const y = (db) => H - PAD - ((Math.min(Math.max(db, MIN_DB), 0) - MIN_DB) / -MIN_DB) * (H - 2 * PAD);
  const resp = (d) => {
    // 单一主瓣：真实 TDR 在 Hann 窗下首旁瓣约 −31 dB，落在 −30 dB 门限以下；
    // 这里用同宽的高斯主瓣表达「只有一个过门限的峰」，不画旁瓣。
    const u = (d - 10) / 0.22;
    return Math.max(-47, -22 * u * u);
  };
  const pts = [];
  for (let i = 0; i <= 280; i += 1) {
    const d = (i / 280) * MAX_D;
    pts.push(`${i === 0 ? 'M' : 'L'}${x(d).toFixed(2)} ${y(resp(d)).toFixed(2)}`);
  }
  const gridY = [0, -10, -20, -30, -40, -50].map((g) => `<path d="M${PAD} ${y(g).toFixed(2)}H${W - PAD}"></path><text x="${PAD - 8}" y="${(y(g) + 3).toFixed(2)}" text-anchor="end">${g === 0 ? '0' : `−${-g}`}</text>`).join('');
  const gridX = [0, 7, 14, 21, 28].map((g) => `<path d="M${x(g).toFixed(2)} ${PAD}V${H - PAD}"></path><text x="${x(g).toFixed(2)}" y="${H - PAD + 18}" text-anchor="middle">${g}</text>`).join('');
  return `<svg class="s9-vnar-tdr-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="TDR 距离回波示意：横轴 0 到 28.06 米，纵轴 0 到 −50 dB；−30 dB 虚线是峰值门限，10 米处有一个 0 dB 的主峰；扫频为 1 到 900 MHz、256 点、vf 0.66，不是测量结果。">
    <g class="s9-vnar-tdr-grid" aria-hidden="true">${gridY}${gridX}</g>
    <path class="s9-vnar-tdr-axis" d="M${PAD} ${PAD}V${H - PAD}H${W - PAD}" aria-hidden="true"></path>
    <path class="s9-vnar-tdr-threshold" d="M${PAD} ${y(-30).toFixed(2)}H${W - PAD}" aria-hidden="true"></path>
    <text class="s9-vnar-tdr-lab s9-vnar-tdr-lab--thr" x="${W - PAD}" y="${(y(-30) - 7).toFixed(2)}" text-anchor="end">−30 dB</text>
    <path class="s9-vnar-tdr-curve" d="${pts.join('')}" aria-hidden="true"></path>
    <circle class="s9-vnar-tdr-peak" cx="${x(10).toFixed(2)}" cy="${y(0).toFixed(2)}" r="4"></circle>
    <text class="s9-vnar-tdr-lab" x="${Number(x(10).toFixed(2)) + 10}" y="${(y(0) + 4).toFixed(2)}">10.0 m</text>
    <text class="s9-vnar-tdr-lab" x="${PAD - 8}" y="${PAD - 10}" text-anchor="end">dB</text>
    <text class="s9-vnar-tdr-lab" x="${W - PAD}" y="${H - PAD + 34}" text-anchor="end">m</text>
  </svg>`;
};

/* ---------- 渲染辅助 ---------- */

S9.vnarStat = (value, unit, label, sub, tone) => `<div class="s9-vnar-stat" data-tone="${tone}" role="listitem">
  <div class="s9-vnar-stat-value"><b class="s9-mono">${value}</b><span class="s9-mono">${unit}</span></div>
  <span class="s9-vnar-stat-label">${escText(label)}</span>
  <i>${escText(sub)}</i>
</div>`;

S9.vnarStateLine = (kind, label, text) => `<li class="s9-vnar-state" data-kind="${kind}">
  <span class="s9-vnar-state-dot" aria-hidden="true"></span>
  <b>${escText(label)}</b>
  <span>${escText(text)}</span>
</li>`;

S9.vnarAfterCell = (no, flag, num, unit, title, text, tone) => `<div class="s9-vnar-after-cell" data-tone="${tone || 'muted'}">
  <div class="s9-vnar-after-head"><span class="s9-vnar-after-no s9-mono">${no}</span><span class="s9-vnar-after-flag s9-mono">${escText(flag)}</span></div>
  <div class="s9-vnar-after-figure"><span class="s9-vnar-after-num s9-mono">${num}</span><span class="s9-vnar-after-unit s9-mono">${unit}</span></div>
  <h4>${escText(title)}</h4>
  <p class="s9-note">${text}</p>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_vna_reader = () => {
  const C = S9.VNAR_COUNT;
  const contract = S9.routeDataContract('/vna-reader', 'toolCalc');
  const s = S9.vnarSample;
  const f = S9.VNAR_FMT;
  const widthKhz = ((s.hi - s.lo) * 1000).toFixed(1);

  /* ---------- 页头 ---------- */
  const deck = `<div class="s9-vnar-deck">
    <div class="s9-vnar-deck-head"><span>读数台 / READOUT DECK</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
    <div class="s9-vnar-deck-body">${S9.vnarDeck()}</div>
    <div class="s9-vnar-deck-legend" role="list" aria-label="读数台数据流图例">
      <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>两条入口</span>
      <span role="listitem" data-tone="accent"><i aria-hidden="true"></i>一份 Sweep</span>
      <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>三个读数面</span>
      <span role="listitem" data-tone="violet"><i aria-hidden="true"></i>一个出口</span>
    </div>
    <div class="s9-vnar-deck-read">
      <div data-tone="blue"><span class="s9-mono">IN / 进</span><b>.s1p · SERIAL</b><i>两条入口</i></div>
      <div data-tone="gold"><span class="s9-mono">SWEEP / 读数</span><b>S11 · Z0 50 Ω</b><i>一份数据</i></div>
    </div>
    <p class="s9-vnar-deck-note">只画数据流向：两条入口都落成同一份 Sweep，三个读数面共用它；不标频率、功率或测量读数。</p>
  </div>`;

  const head = `<div class="s9-vnar-head" ${S9.attrI(1)}>
    <div class="s9-vnar-head-main">
      <span class="s9-vnar-kicker s9-mono">${S9.VNAR_TEXT.kicker}</span>
      <div class="s9-vnar-title-row">
        <h2 class="s9-h s9-vnar-title">${S9.VNAR_TEXT.title}</h2>
        <span class="s9-vnar-title-en s9-mono">${S9.VNAR_TEXT.en}</span>
        <span class="s9-vnar-count s9-mono">${C.inlets} 入口 · ${C.points} 频点 · ${C.surfaces} 读数面 · ${C.keys} 条文案</span>
      </div>
      <p class="s9-vnar-sub">${escText(S9.VNAR_TEXT.sub)}</p>
      <p class="s9-vnar-intro">两条入口殊途同归：<code>.s1p</code> 文件在本机解析，NanoVNA 经 Web Serial 读回 101 点，两者都落成同一份 S11 扫频；随后在同一屏上看 Smith 轨迹、驻波曲线与 TDR 距离回波，最后导出或带着阻抗去 /smith。本页不做校准，读到的就是仪器给出的数。</p>
      <div class="s9-vnar-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-vnar-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>进样</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>看读数</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>看三面</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">04</b>带走</span>
      </div>
      <div class="s9-vnar-tags">${F.tag('LOCAL · 只在本机解析', { tone: 'blue' })}${F.tag('SIG · TOOLS')}${F.tag('NO UPLOAD · 不上传')}</div>
      <p class="s9-vnar-bound"><span class="s9-mono">SCOPE</span>本页只做读数：参数与测量对象属于 /vna，匹配网络设计属于 /smith，仪器选型属于 /antenna-analyzer；不接第二台仪器、不写日志、不做校准。</p>
    </div>
    <div class="s9-vnar-head-side">${deck}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-vnar-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('vnar', C.inlets, '条', '入口', '.s1p 文件 / NanoVNA 串口', 'blue')}
    ${F.readoutCard('vnar', C.points, '点', '串口频点', '固定 101 点 · 50 Ω', 'green')}
    ${F.readoutCard('vnar', C.surfaces, '面', '读数面', 'Smith / SWR / TDR', 'gold')}
    ${F.readoutCard('vnar', C.exports, '个', '出口', '导出 .s1p / 去 /smith', 'violet')}
  </div>`;

  /* ---------- 01 进样 ---------- */
  const fileStates = [
    S9.vnarStateLine('ok', '成功（示意）', 'dipole.s1p · 11 个频点 · 6.900 MHz – 7.400 MHz'),
    S9.vnarStateLine('err', '读取失败', '文件读不出来：可能超过大小上限，或读取被浏览器拒绝。'),
    S9.vnarStateLine('err', '解析失败', '无法解析：第 2 行不是单端口数据（多端口文件请先单独导出 S11）'),
  ].join('');

  const serialStates = [
    S9.vnarStateLine('busy', '读取中', '正在读取… · 连接并扫频按钮锁定'),
    S9.vnarStateLine('warn', '浏览器不支持', '当前浏览器不支持 Web Serial（Firefox / Safari）；可以在仪器软件里导出 .s1p，再从左边导入。'),
    S9.vnarStateLine('err', '范围非法', '终止频率必须大于起始频率。'),
    S9.vnarStateLine('err', '无响应', '设备 5 秒内没有响应：确认选的是 NanoVNA 的串口、仪器已开机且没有被别的软件占用。'),
  ].join('');

  const inlets = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vnar-inlets-h">进样：导入 .s1p 文件或读取 NanoVNA 串口</h3>
    <p class="s9-vnar-intro-p">先选一条入口：文件适合任何 VNA / 天线分析仪导出的离线扫频，串口适合把 NanoVNA 的 101 点直接读回来。两者都只在本机解析或收发；本页不做校准，读到的就是仪器给出的数。</p>
    <div class="s9-vnar-inlets">
      <article class="s9-vnar-inlet" data-tone="blue">
        <div class="s9-vnar-inlet-head"><span>入口 A / FILE</span><span class="s9-mono">TOUCHSTONE v1</span></div>
        <h4>导入 .s1p 文件</h4>
        <p class="s9-vnar-inlet-note">任意 VNA / 天线分析仪软件导出的单端口 Touchstone 文件；文件只在本机浏览器里解析，不上传。</p>
        <div class="s9-vnar-drop" role="img" aria-label="文件选择区示意：接受 .s1p、.S1P 与 .txt，只在本机解析，不上传。">
          <span class="s9-vnar-drop-mark s9-mono" aria-hidden="true">↑</span>
          <b class="s9-mono">.s1p · .S1P · .txt</b>
          <span class="s9-vnar-drop-act">选择文件 / 拖入</span>
          <i>只在本机解析 · 不上传</i>
        </div>
        <ul class="s9-vnar-states" aria-label="文件入口的状态">${fileStates}</ul>
        <p class="s9-vnar-inlet-foot">只读第一个文件；超过 64 MiB 直接拒绝；多端口与 Y / Z / H / G 参数如实拒绝，不挑几列硬算。</p>
      </article>
      <article class="s9-vnar-inlet" data-tone="green">
        <div class="s9-vnar-inlet-head"><span>入口 B / SERIAL</span><span class="s9-mono">NANOVNA · ${C.points} PTS</span></div>
        <h4>NanoVNA 串口读取</h4>
        <p class="s9-vnar-inlet-note">通过 Web Serial 连接 NanoVNA（需 Chrome / Edge），按下面的频段扫一次 101 点并读回 S11。读数前请先在仪器上完成 SOL 校准 —— 本页不做校准，读到的就是仪器给出的数。</p>
        <div class="s9-vnar-fields">
          <div class="s9-vnar-field"><span>起始频率（MHz）</span><b class="s9-mono">6.9</b><i>step 0.1 · 0.05–6000</i></div>
          <div class="s9-vnar-field"><span>终止频率（MHz）</span><b class="s9-mono">7.4</b><i>step 0.1 · 0.05–6000</i></div>
        </div>
        <div class="s9-vnar-serial-btn" role="img" aria-label="按钮示意：连接并扫频；读取期间显示正在读取并锁定。"><b>连接并扫频</b><span class="s9-mono">READ</span></div>
        <ul class="s9-vnar-states" aria-label="串口入口的状态">${serialStates}</ul>
        <p class="s9-vnar-inlet-foot"><span class="s9-mono">PROTOCOL</span> sweep 6900000 7400000 101 → frequencies → data 0 · 115200 · 空闲 5 s 放弃 · 回显上限 1 MiB。</p>
      </article>
    </div>
    <div class="s9-vnar-verdict" role="list" aria-label="两条入口的汇合关系">
      <span role="listitem" data-tone="blue"><b class="s9-mono">FILE</b>解析 → Sweep</span>
      <em aria-hidden="true">+</em>
      <span role="listitem" data-tone="green"><b class="s9-mono">SERIAL</b>101 点 → Sweep</span>
      <em aria-hidden="true">=</em>
      <span role="listitem" data-tone="accent"><b class="s9-mono">S11 · 50 Ω</b>同一份读数</span>
    </div>
    <div class="s9-vnar-foot">${F.note('两条入口、固定 101 点、64 MiB 读取上限、5 s 空闲超时与 SOL 校准提示逐字照录 vna_reader_page.rs 与 tools.json；读数台、入口徽标与汇合条只重排数据流，不新增仪器、校准步骤或测量值。')}</div>
  `, { className: 's9-vnar-inlets-panel', attrs: `aria-labelledby="vnar-inlets-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNAR_TEXT.inlets, `两条入口 · 同一份 Sweep · ${C.points} 点协议`) })}`;

  /* ---------- 02 读数带 ---------- */
  const strip = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vnar-strip-h">读数带：最低驻波、该点阻抗、回波损耗与可用频段</h3>
    <p class="s9-vnar-intro-p">载入之前，读数带是一块空屏，不是错误；载入之后先给四个可扫读的数，再把产品拼出的整句读数逐字放在下面。频段、触边与「整段都高于 2」是三个并列分支。</p>
    <div class="s9-vnar-nodata">
      <div class="s9-vnar-nodata-head"><span>NO DATA / 尚未载入</span><span class="s9-mono">WAITING FOR INLET</span></div>
      <div class="s9-vnar-nodata-body">
        <span class="s9-vnar-nodata-mark s9-mono" aria-hidden="true">— —</span>
        <p>还没有数据：导入一个 .s1p 文件，或从 NanoVNA 读一次。</p>
        <div class="s9-vnar-nodata-flow" aria-hidden="true"><span>01A 文件</span><i>→</i><span>01B 串口</span><i>→</i><b>Sweep</b></div>
      </div>
    </div>
    <div class="s9-vnar-loaded">
      <div class="s9-vnar-loaded-head">
        <span class="s9-vnar-source s9-mono">dipole.s1p</span>
        <span class="s9-vnar-sample s9-mono">示意样本 · 合成扫频</span>
      </div>
      <p class="s9-vnar-summary">dipole.s1p · ${s.points.length} 个频点 · ${f.mhz(s.start)} – ${f.mhz(s.stop)}</p>
      <div class="s9-vnar-stats" role="list" aria-label="载入后的四个读数">
        ${S9.vnarStat(String(s.points.length), '频点', '扫频规模', `${f.mhz(s.start)} – ${f.mhz(s.stop)}`, 'blue')}
        ${S9.vnarStat(f.swr(s.min.swr), '', '最低驻波', `@ ${f.mhz(s.min.f)}`, 'gold')}
        ${S9.vnarStat(f.ohm(s.min.zr), '+ j0.0 Ω', '该点阻抗', `回波损耗 ${f.db(s.min.rl)} dB`, 'violet')}
        ${S9.vnarStat(widthKhz, 'kHz', '可用带宽', 'SWR ≤ 2 的连续频段', 'green')}
      </div>
      <div class="s9-vnar-sentences" aria-label="产品拼出的整句读数">
        <p><span>最低驻波</span><b>最低驻波比 ${f.swr(s.min.swr)} @ ${f.mhz(s.min.f)}</b></p>
        <p><span>该点</span><b>该点阻抗 ${f.ohm(s.min.zr)} + j0.0 Ω · 回波损耗 ${f.db(s.min.rl)} dB</b></p>
        <p><span>频段</span><b>驻波比 ≤ 2 的频段：${f.mhz(s.lo)} – ${f.mhz(s.hi)}（宽 ${f.khz((s.hi - s.lo) * 1000)}）</b></p>
      </div>
      <div class="s9-vnar-branches" role="list" aria-label="频段的另外两个分支">
        <span role="listitem" data-tone="muted"><b class="s9-mono">NONE</b>整段扫频内驻波比都高于 2。</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">EDGE</b>频段有一侧碰到了扫频边界，实际可用带宽可能更宽 —— 把扫频范围放宽再读一次。</span>
      </div>
    </div>
    <div class="s9-vnar-foot">${F.note('空态句、最低驻波、该点阻抗与 ≤ 2 频段三段文案逐字照录 tools.vna-{empty,min-swr,impedance,band,band-none,band-edge-note}；读数带里的数字由本板合成扫频（R = 52.5 Ω、Q = 27、f₀ = 7.150 MHz、11 点）按 core 同式现算，只用于画版式，不是测量结果。')}</div>
  `, { className: 's9-vnar-strip', attrs: `aria-labelledby="vnar-strip-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNAR_TEXT.strip, '空态 → 载入后 · 读数句逐字') })}`;

  /* ---------- 03 读数面 ---------- */
  const surfaces = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vnar-surfaces-h">读数面：Smith 轨迹、驻波曲线与 TDR 故障定位</h3>
    <p class="s9-vnar-intro-p">三个读数面回答三个问题：匹配落在圆图的哪里（Smith）、可用频段有多宽（SWR）、失配点离参考面多远（TDR）。前两面共用 02 的 11 点扫频，TDR 用一份宽扫频夹具 —— 距离分辨率由带宽决定，窄扫频做不出可读的距离轴。</p>
    <div class="s9-vnar-pair">
      <div class="s9-vnar-screen" data-tone="blue">
        <div class="s9-vnar-screen-head"><span>Smith 轨迹 / LOCUS</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
        <div class="s9-vnar-screen-body">${S9.vnarLocus()}</div>
        <div class="s9-vnar-legend" role="list" aria-label="Smith 轨迹图例">
          <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>实测 S11 轨迹</span>
          <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>最低驻波点</span>
          <span role="listitem" data-tone="muted"><i aria-hidden="true"></i>等电阻圆 / 等电抗弧</span>
        </div>
        <p class="s9-vnar-figure-note">底图取样复用 /smith 的 resistance_circle / reactance_arc；11 个频点直接连线，不是平滑拟合，不标频率。</p>
      </div>
      <div class="s9-vnar-screen" data-tone="green">
        <div class="s9-vnar-screen-head"><span>驻波曲线 / SWR</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
        <div class="s9-vnar-screen-body">${S9.vnarSwr()}</div>
        <div class="s9-vnar-legend" role="list" aria-label="驻波曲线图例">
          <span role="listitem" data-tone="green"><i aria-hidden="true"></i>SWR 曲线</span>
          <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>SWR = 2 参考线</span>
          <span role="listitem" data-tone="violet"><i aria-hidden="true"></i>≤ 2 频段</span>
        </div>
        <p class="s9-vnar-figure-note">纵轴 1–5，超过 5 一律截在顶边；边沿在相邻实测点之间线性插值，不补点。</p>
      </div>
    </div>
    <div class="s9-vnar-tdr" data-tone="gold">
      <div class="s9-vnar-tdr-head"><span>TDR 台 / DISTANCE DOMAIN</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
      <div class="s9-vnar-tdr-body">
        <div class="s9-vnar-tdr-ctl">
          <div class="s9-vnar-field s9-vnar-field--vf"><span>速率因子 vf</span><b class="s9-mono">0.66</b><i>step 0.01 · 0 &lt; vf ≤ 1</i></div>
          <p class="s9-vnar-hint">聚乙烯同轴 ≈ 0.66，发泡 ≈ 0.82，双线 ≈ 0.88</p>
          <p class="s9-vnar-facts">距离分辨率 ≈ <b class="s9-mono">11 cm</b>，最大不模糊距离 <b class="s9-mono">28.06 m</b></p>
          <ul class="s9-vnar-peaks" aria-label="检测到的反射点">
            <li><b class="s9-mono">10.0 m</b><span class="s9-mono">· 0.0 dB</span><i>最强反射</i></li>
          </ul>
          <p class="s9-vnar-hint">门限 −30 dB · 最多 16 个峰 · 上限 65536 点 · 需要等间隔扫频</p>
          <p class="s9-vnar-hint s9-vnar-errors-note">失败分支：&lt; 3 点 / &gt; 65536 点 / 间隔不均匀 / vf 越界 —— 文案与处置见状态表；正常态不显示红条。</p>
        </div>
        <div class="s9-vnar-tdr-screen">
          ${S9.vnarTdr()}
          <p class="s9-vnar-figure-note">另一份合成扫频：1–900 MHz / 256 点 / 10 m 失配 / vf 0.66；只画主峰与 −30 dB 门限，不标功率或电缆型号。</p>
        </div>
      </div>
    </div>
    <div class="s9-vnar-foot">${F.note('Smith 图例、SWR 参考线与 TDR 门限逐字对应 tools.vna-{locus,swr-curve,tdr-title,tdr-curve,tdr-resolution,tdr-peak-item,tdr-no-peaks,tdr-err-*}；帧图与门限虚线只服务扫读，数值来自合成扫频，不是测量结果。')}</div>
  `, { className: 's9-vnar-surfaces', attrs: `aria-labelledby="vnar-surfaces-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNAR_TEXT.surfaces, 'Smith · SWR · TDR · 共用同一份 Sweep') })}`;

  /* ---------- 04 出口 ---------- */
  const egress = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vnar-egress-h">出口：导出当前扫频或转到 Smith 圆图</h3>
    <p class="s9-vnar-intro-p">读数之外只有两个出口：把当前 Sweep 原样导出成 <code>.s1p</code>，或者带着这条轨迹去 /smith 设计匹配网络。前者是浏览器下载，后者只跳转、不带读数。</p>
    <div class="s9-vnar-egress-body">
      <div class="s9-vnar-egress-card" data-tone="violet">
        <div class="s9-vnar-egress-head"><span>导出 / EXPORT</span><span class="s9-mono">s11.s1p</span></div>
        <h4>导出 .s1p</h4>
        <div class="s9-vnar-specimen s9-mono" role="img" aria-label="导出文件示意：第一行是导出标记，第二行声明 Hz、S、RI 与 50 欧参考阻抗，随后每行一个频点与实部、虚部。">
          <span>! exported by ham-exam-web</span>
          <span># Hz S RI R 50</span>
          <span>6900000 4.957e-1 −4.876e-1</span>
          <span>…</span>
        </div>
        <p class="s9-vnar-egress-note">RI 格式不经过角度换算，往返无损；参考阻抗沿用扫频的 50 Ω。</p>
      </div>
      <div class="s9-vnar-egress-card" data-tone="accent">
        <div class="s9-vnar-egress-head"><span>去向 / HAND-OFF</span><span class="s9-mono">/SMITH</span></div>
        <h4>去 Smith 圆图设计匹配网络</h4>
        <div class="s9-vnar-handoff" role="img" aria-label="跳转示意：本页的 Smith 轨迹交给 /smith，匹配求解在那边；不携带读数参数。">
          <span class="s9-mono">READ</span><i>→</i><span class="s9-mono">/SMITH</span>
        </div>
        <p class="s9-vnar-egress-note">只跳转，不把当前扫频或阻抗写进 URL；匹配求解与元件值都在 /smith。</p>
      </div>
    </div>
    <div class="s9-vnar-foot">${F.note('导出文件名 s11.s1p、RI 格式与 50 Ω 参考阻抗照录 vna_reader_page.rs::export 与 touchstone::to_s1p；文件头「! exported by ham-exam-web」是 to_s1p 的原文。导出是唯一写动作：浏览器下载，不落盘、不写 URL、不发请求。')}</div>
  `, { className: 's9-vnar-egress', attrs: `aria-labelledby="vnar-egress-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNAR_TEXT.egress, '导出 .s1p · 去 /smith · 不传读数') })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vnar-after-h">页尾：自测、相关主题、溯源与站内搜索的缺席说明</h3>
    <div class="s9-vnar-after-body">
      ${S9.vnarAfterCell('01', '未登记 · 不出现', '0', '题', '自测', '/vna-reader 未登记 topic_quiz::TOPIC_TOPS；路由外壳不追加自测块。')}
      ${S9.vnarAfterCell('02', '未登记 · 不出现', '0', '条', '相关主题', '/vna-reader 未登记 related::RELATED；路由外壳不追加相关主题块。')}
      ${S9.vnarAfterCell('03', '未挂载', '—', '无', '溯源', 'VnaReaderPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。')}
      ${S9.vnarAfterCell('04', '未收录', '0', '条', '站内搜索', '/vna-reader 未进入 core::search 索引；搜索是外壳能力，本页不画搜索框。')}
    </div>
    <div class="s9-vnar-after-foot">${F.note('四格都是缺席说明：自测与相关主题未在 core 登记，页面也未挂 ProvenanceNote，站内搜索没有本页条目；不补假按钮、假题目或假链接。')}</div>
  `, { className: 's9-vnar-after', attrs: `aria-labelledby="vnar-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNAR_TEXT.after, '路由外壳 · 4 格缺席说明') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['默认（无数据）', '读数带显示 NO DATA 与空态句；结果卡、三读数面、出口都不出现', '产品初值'],
    ['文件载入成功', 'source = 文件名；摘要 / 最低驻波 / 阻抗 / 频段 / 两图 / TDR 出现', '本地解析'],
    ['文件读取失败', '读取失败句；保留上一份扫频（不清空）', '错误分支'],
    ['解析失败 · 无数据', '无法解析：没有数据行', '错误分支'],
    ['解析失败 · 多端口', '无法解析：第 N 行不是单端口数据', '错误分支'],
    ['解析失败 · 参数类型', '无法解析：不支持的选项 Y / Z / H / G', '错误分支'],
    ['解析失败 · 数字 / 递增 / 行数', '无法解析：第 N 行数字 / 频率不递增 / 行数不一致', '错误分支'],
    ['串口不支持', '入口 B 只显示不支持说明，不渲染频段与按钮', '浏览器能力'],
    ['串口读取中', '按钮锁定并显示「正在读取…」；成功 / 超时 / 取消三支', '异步状态'],
    ['范围非法', '终止频率必须大于起始频率。', '输入校验'],
    ['串口超时 / 失败', '5 秒无响应句 / 串口读取失败：{原因}', '错误分支'],
    ['频段为空', '整段扫频内驻波比都高于 2。', '读数分支'],
    ['频段触边', '追加「频段有一侧碰到了扫频边界…」提示', '读数分支'],
    ['全部频点 Γ = 1', '不显示最低驻波行；频段按「整段 > 2」处理', '读数分支'],
    ['TDR 频点太少', '至少需要 3 个频点', '错误分支'],
    ['TDR 频点太多', '上限 65536 点', '错误分支'],
    ['TDR 不等间隔', '从第 N 点起间隔不均匀', '错误分支'],
    ['TDR vf 越界', '速率因子必须在 0（不含）与 1（含）之间。', '输入校验'],
    ['TDR 无反射峰', '未检测到明显反射（−30 dB 以上）', '读数分支'],
    ['导出', '浏览器下载 s11.s1p；不写存档、不写 URL', '用户动作'],
    ['去 /smith', '只跳转，不携带读数', '用户动作'],
    ['译文缺失', 'en / es 缺译回退中文；.s1p / NanoVNA / S11 / TDR 等专名不译', '译文层'],
    ['窄屏', '单列重排，图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 网络错误', '页面不发业务请求；文件与串口是本地异步，没有网络加载态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('错误') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有网络加载态：文件读取、串口收发与 TDR 计算都在本机完成。空态是「还没载入」，不是错误；错误分文件读取、6 类解析、范围校验、串口超时与 TDR 4 类，逐条给原因。', { tone: 'info' })}
      <div class="s9-vnar-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('页尾四格是未登记 / 未挂载，不是加载失败；页面主体不补 0、不补示例读数。设计板只画默认、载入后、错误三类快照，交互由产品页承担。')}
    `, { className: 's9-vnar-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 工具页的全部分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-vnar-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-vnar-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-vnar-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 360px 读数台；4 项读数一行；01 两入口并排 + 汇合条；02 空态与载入后上下；03 Smith / SWR 并排 + TDR 左控右图；04 两卡；05 四格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），读数台整宽且 ≤ 480px；4 项读数仍一行（≤900 转 2×2）；01 两入口并排到 900 后单列；03 两图纵排、TDR 纵排；04 两卡到 900 后单列；05 两列。')}
      ${layoutCard('窄屏', 'green', '≤ 720px', '页头纵排；读数 2×2；01 / 02 / 03 / 04 / 05 全部单列；TDR 控制在上、图在下；句子行改标签在上。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 45 条文案；长句换行不截断，读数台、Smith 盘、SWR 与 TDR 图按容器缩放，不横向滚。')}
    </div>
    <div class="s9-vnar-layouts-foot">${F.note('本页只有两条入口、三张图与两个出口，没有筛选、排序、收藏、历史或详情；「状态」只有默认、载入、错误、重排与页尾 0 块。')}</div>
  `, { className: 's9-vnar-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页头读数台') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-vnar-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · tools.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('入口 A · 文件'), '接受 .s1p / .S1P / .txt；只取第一个文件；读取上限 64 MiB', 'vna_reader_page.rs::on_files · util::read_file_text', F.badge('本地读取', 'accent')],
          [F.mono('解析规则'), 'Touchstone v1：# 选项（Hz / kHz / MHz / GHz，S，RI / MA / DB，R z0）；严格递增；单端口', 'ham_web_core::touchstone::parse_s1p', F.badge('静态规则', 'accent')],
          [F.mono('入口 B · 串口'), `${C.points} 点；sweep {start} {stop} ${C.points} → frequencies → data 0；115200；空闲 ${C.timeout} s；回显上限 1 MiB`, 'vna_reader_page.rs::read_nanovna · web_serial.rs', F.badge('本地 IO', 'accent')],
          [F.mono('Sweep'), 'N 个频点 × (f, Γ 实部, Γ 虚部) + Z0 = 50 Ω', '两条入口的共同数据形态', F.badge('唯一事实', 'accent')],
          [F.mono('读数'), '最低驻波（有限值中最小）；该点阻抗与回波损耗；SWR ≤ 2 频段（相邻点线性插值）', 'touchstone::{min_swr_index, swr_band} · smith::{z_from_gamma, swr_and_return_loss}', F.badge('本地计算', 'accent')],
          [F.mono('Smith 图'), '等电阻圆 0.2 / 0.5 / 1 / 2 / 5 + 等电抗弧 ±0.2 / ±0.5 / ±1 / ±2 / ±5 + 轨迹 + 最低点', 'smith::{resistance_circle, reactance_arc}', F.badge('示意样本')],
          [F.mono('SWR 图'), '纵轴 1–5 截断；SWR = 2 参考线；≤ 2 频段着色', 'swr_plot.rs 的取样与截断', F.badge('示意样本')],
          [F.mono('TDR'), `vf ∈ (0, 1]；Hann 窗；门限 ${C.threshold} dB；最多 ${C.peaks} 峰；上限 ${C.maxPoints} 点；分辨率 ≈ v/(2·BW)，最大距离 = v/(2·Δf)`, 'ham_web_core::tdr::{tdr, PEAK_THRESHOLD_DB, MAX_PEAKS, MAX_POINTS}', F.badge('本地计算', 'accent')],
          [F.mono('TDR 读数'), '10.0 m · 0.0 dB（合成夹具）；分辨率 ≈ 11 cm / 最大距离 28.06 m', '本板按 e2e tdr 夹具的 1–900 MHz / 256 点 / vf 0.66 计算', F.badge('示意样本')],
          [F.mono('导出'), 's11.s1p；# Hz S RI R 50；每行 f / Γre / Γim', 'vna_reader_page.rs::export · touchstone::to_s1p', F.badge('用户动作', 'accent')],
          [F.mono('去向'), '/smith；不携带读数、不写 URL', 'ButtonLink href="/smith"', F.badge('只跳转', 'accent')],
          [F.mono('空态策略'), '无 Sweep → 固定空态句；不是错误；TDR 与出口不渲染', 'tools.vna-empty · vna_reader_page.rs', F.badge('必须保持')],
          [F.mono('错误文案'), '文件读取 / 解析 6 类 / 范围 / 超时 / 通用 / TDR 4 类；均为 45 条 tools.vna-* 的一部分', 'data/i18n/{zh,en,es}/tools.json', F.badge('界面词典', 'accent')],
          [F.mono('多语言'), `${C.keys} 条界面文案三语齐全；.s1p / NanoVNA / S11 / TDR / S21 等专名不译`, 'data/i18n/{zh,en,es}/tools.json', F.badge('译文层')],
          [F.mono('页尾自测'), '0 题', '/vna-reader 未登记 topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          [F.mono('相关主题'), '0 条', '/vna-reader 未登记 related::RELATED', F.badge('未登记')],
          [F.mono('溯源'), '无', 'VnaReaderPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), '0 条', '/vna-reader 未进入 core::search 索引', F.badge('未收录')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发业务请求；唯一写动作是浏览器下载 s11.s1p', '页面只读 + 本地 IO', F.badge('只读')],
          [F.mono('权限边界'), 'Web Serial 需 Chrome / Edge 与用户手势；文件读取只在本地', 'serial() 探测 + File.text()', F.badge('浏览器能力')],
          [F.mono('工具边界'), '参数 /vna、匹配 /smith、仪器 /antenna-analyzer、馈线 /feedline', '本页不引用其它工具读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('两条入口落成同一份 Sweep，三个读数面与两个出口都只读它；读数台、入口徽标、空态屏、三张图与句子行是版式层，不改写任何产品文案。')}
    ${F.note('页尾自测 / 相关主题未登记，路由外壳不追加块；本页不请求题库、不读存档、不进入站内搜索索引。')}
  `, { className: 's9-vnar-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 两张等权入口卡', '页头 + **读数台**（两条入口 → 一份 Sweep → 三个读数面 → 一个出口）+ 4 项读数 + 四步读法'],
    ['结构', '两张入口卡 / 一条错误行 / 一张结果卡', '**进样 → 读数带 → 读数面 → 出口**；错误与空态各自有位置'],
    ['入口', '两张同构卡片，说明 + 控件', '**01A 文件**（拖入区 + 三种状态）与 **01B 串口**（频段 + 按钮 + 四种状态），下方一条汇合条'],
    ['结果', '一张卡里五行文本 + 两图 + TDR + 两按钮', '**02 读数带**：空态屏 → 4 格读数 + 三段整句 + 频段分支；数字与句子分层'],
    ['图', '两张 SVG 直接排在卡里', '**03 读数面**：Smith / SWR 各自成屏（图例 + 底注），TDR 独立控制台与距离回波'],
    ['TDR', '标题 + 输入 + 图 + 峰列表', '**03C TDR 台**：vf 控制 / 分辨率与最大距离 / 峰列表 / 四个失败分支；门限与上限可见'],
    ['出口', '两个按钮并排', '**04 出口**：导出卡（文件名 / 格式 / 文件头）与 /smith 去向卡（不传读数）分开说明'],
    ['页尾', '页面直接结束', '**05 页尾 4 格**：自测 0 / 相关 0 / 溯源 — / 搜索 0；不补假按钮'],
    ['手机', '两张卡纵排，图与文本混排', '单列重排；读数 2×2；TDR 控制在上、图在下；45 条文案不截断，横向溢出 0'],
    ['能力', '文件 + 串口 + 读数 + 两图 + TDR + 导出 + /smith', '**一条不多**：不新增校准、历史、收藏、筛选、批量、第二种导出或第二个题库'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-vnar-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('逐项功能对照与旧页实测见 docs/design/modern/s9-vna-reader-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-vnar-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-vnar-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 读数台 + 读法）→ 4 项读数 → 01 进样 → 02 读数带 → 03 读数面 → 04 出口 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note · F.mono'],
          ['差异清单', `本页 = ${C.inlets} 条入口 + ${C.points} 点串口协议 + 1 份 Sweep + 3 个读数面 + 1 个导出 + 1 个去向；无校准 / 筛选 / 历史 / 收藏 / 批量。`],
          ['相邻页面', '/vna 参数与测量对象；/smith 匹配网络；/antenna-analyzer 仪器选型；/feedline 馈线理论；/tools 小工具。本页只做读数。'],
          ['覆盖路由', '/vna-reader · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-vnar-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · S11 READOUT DECK', 'toolCalc 族 · 本地读数工具') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-vnar-page">
    ${head}
    ${readout}
    ${inlets}
    ${strip}
    ${surfaces}
    ${egress}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
