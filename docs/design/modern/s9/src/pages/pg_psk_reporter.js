/* S9 CONSOLE · s9/src/pages/pg_psk_reporter.js · PSK Reporter（/psk-reporter）页面级板
   功能基线：crates/app/src/pages/psk_reporter/{mod,coverage_map,sector_summary}.rs
   + crates/app/src/components/spot_coverage.rs · crates/core/src/spot_coverage.rs
   + crates/server/src/psk_reporter.rs（GET /api/psk-reporter，300 s 缓存，最多 100 条）
   + data/i18n/{zh,en,es}/{radio,coverage,log,contest,common}.json
   + core::related::RELATED['/psk-reporter'] 3 条；本路由不在 topic_quiz::TOPIC_TOPS。
   版面：页头（身份 + 回执路径示意）→ 01 查询台（1 输入 / 1 动作 / 4 状态）
        → 02 覆盖摘要（3 读数 + 2 空态）→ 03 方向与时段（波段筛选 + 8 扇区 + 24 小时）
        → 04 接收台图（去重网格）→ 05 回执台账（≤100 条）→ 06 页尾
        → 版式状态 / 数据契约 / 族级参考。
   26 条报告是设计板样本（同网格重复 2 条），页面文案逐字照录；
   扇区 / 小时 / 波段 / 唯一网格都由样本现算，不写死统计值。
   真实口径与差异见 docs/design/modern/s9-psk-reporter-page-redesign.md。 */

/* 设计板样本：26 条报告，24 个唯一网格（JA1ABC / DL1ABC 各重复一次）。
   utc 用产品表格的完整格式；sector / x / y 由 OM89 反算后固定，只为画板稳定。
   样本不是实时查询结果，板内可见「示意样本」。 */
S9.PSKR_REPORTS = [
  { call: 'JA1ABC', loc: 'PM95', band: '20m', mode: 'FT8', freq: 14074.0, snr: -8, utc: '2026-12-13 22:58 UTC', sector: 2, x: 638, y: 109 },
  { call: 'BA4XYZ', loc: 'PM01', band: '20m', mode: 'FT8', freq: 14075.2, snr: -12, utc: '2026-12-13 22:41 UTC', sector: 3, x: 602, y: 117 },
  { call: 'VK3ABC', loc: 'QF21', band: '20m', mode: 'FT8', freq: 14074.0, snr: -15, utc: '2026-12-13 21:12 UTC', sector: 4, x: 650, y: 257 },
  { call: 'R0ABC', loc: 'OO31', band: '20m', mode: 'FT8', freq: 14076.0, snr: -18, utc: '2026-12-13 20:33 UTC', sector: 7, x: 574, y: 77 },
  { call: 'K6ABC', loc: 'CM87', band: '20m', mode: 'FT8', freq: 14074.0, snr: -20, utc: '2026-12-13 19:50 UTC', sector: 1, x: 114, y: 105 },
  { call: 'DL1ABC', loc: 'JO31', band: '20m', mode: 'FT8', freq: 14074.0, snr: -9, utc: '2026-12-13 18:06 UTC', sector: 7, x: 374, y: 77 },
  { call: 'G4ABC', loc: 'IO91', band: '40m', mode: 'FT8', freq: 7074.0, snr: -14, utc: '2026-12-13 17:40 UTC', sector: 7, x: 358, y: 77 },
  { call: 'UA9ABC', loc: 'MO06', band: '40m', mode: 'FT8', freq: 7074.0, snr: -11, utc: '2026-12-13 17:02 UTC', sector: 7, x: 482, y: 67 },
  { call: 'HL2ABC', loc: 'PM37', band: '40m', mode: 'FT8', freq: 7074.0, snr: -6, utc: '2026-12-13 16:20 UTC', sector: 2, x: 614, y: 105 },
  { call: 'YB1ABC', loc: 'OI33', band: '30m', mode: 'FT8', freq: 10136.0, snr: -17, utc: '2026-12-13 15:58 UTC', sector: 4, x: 574, y: 193 },
  { call: '9V1ABC', loc: 'OJ11', band: '30m', mode: 'FT8', freq: 10136.0, snr: -13, utc: '2026-12-13 15:32 UTC', sector: 4, x: 566, y: 177 },
  { call: 'DU1ABC', loc: 'PK04', band: '30m', mode: 'FT8', freq: 10136.0, snr: -19, utc: '2026-12-13 15:07 UTC', sector: 4, x: 602, y: 151 },
  { call: 'KH6ABC', loc: 'BL11', band: '17m', mode: 'FT8', freq: 18100.0, snr: -21, utc: '2026-12-13 14:58 UTC', sector: 2, x: 46, y: 137 },
  { call: 'VE7ABC', loc: 'CN89', band: '17m', mode: 'FT4', freq: 18100.0, snr: -16, utc: '2026-12-13 14:44 UTC', sector: 1, x: 114, y: 81 },
  { call: 'PY2ABC', loc: 'GG66', band: '15m', mode: 'FT8', freq: 21074.0, snr: -10, utc: '2026-12-13 14:31 UTC', sector: 7, x: 266, y: 227 },
  { call: 'LU1ABC', loc: 'GF05', band: '15m', mode: 'FT8', freq: 21074.0, snr: -22, utc: '2026-12-13 14:19 UTC', sector: 7, x: 242, y: 249 },
  { call: 'ZS6ABC', loc: 'KG33', band: '15m', mode: 'FT8', freq: 21074.0, snr: -23, utc: '2026-12-13 14:02 UTC', sector: 6, x: 414, y: 233 },
  { call: 'EA8ABC', loc: 'IL18', band: '12m', mode: 'FT8', freq: 24890.0, snr: -15, utc: '2026-12-13 13:47 UTC', sector: 7, x: 326, y: 123 },
  { call: 'CT1ABC', loc: 'IM58', band: '10m', mode: 'FT8', freq: 28074.0, snr: -7, utc: '2026-12-13 13:10 UTC', sector: 7, x: 342, y: 103 },
  { call: 'F4ABC', loc: 'JN18', band: '10m', mode: 'FT4', freq: 28074.0, snr: -12, utc: '2026-12-13 12:52 UTC', sector: 7, x: 366, y: 83 },
  { call: 'OH2ABC', loc: 'KP20', band: '10m', mode: 'FT8', freq: 28074.0, snr: -24, utc: '2026-12-13 12:18 UTC', sector: 7, x: 410, y: 59 },
  { call: 'S50ABC', loc: 'JN65', band: '6m', mode: 'FT8', freq: 50313.0, snr: -5, utc: '2026-12-13 11:35 UTC', sector: 7, x: 386, y: 89 },
  { call: 'BY1ABC', loc: 'OM89', band: '2m', mode: 'FT8', freq: 144174.0, snr: -3, utc: '2026-12-13 10:48 UTC', sector: 0, x: 594, y: 101 },
  { call: 'BD1XYZ', loc: 'ON80', band: '80m', mode: 'FT8', freq: 3574.0, snr: -9, utc: '2026-12-13 10:12 UTC', sector: 0, x: 594, y: 99 },
  { call: 'JA1ABC', loc: 'PM95', band: '20m', mode: 'FT4', freq: 14074.0, snr: -6, utc: '2026-12-13 09:33 UTC', sector: 2, x: 638, y: 109 },
  { call: 'DL1ABC', loc: 'JO31', band: '15m', mode: 'FT8', freq: 21074.0, snr: -13, utc: '2026-12-13 09:02 UTC', sector: 7, x: 374, y: 77 },
];

S9.PSKR_SECTOR_LABELS = [
  ['北（N）', 'N'],
  ['东北（NE）', 'NE'],
  ['东（E）', 'E'],
  ['东南（SE）', 'SE'],
  ['南（S）', 'S'],
  ['西南（SW）', 'SW'],
  ['西（W）', 'W'],
  ['西北（NW）', 'NW'],
];

/* 波段顺序与产品 band_rank 的常用段一致；只用于筛选条排列。 */
S9.PSKR_BAND_ORDER = ['80m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m'];

S9.PSKR_RELATED = [
  { name: 'PSK31 解码', route: '/psk-decode', board: 'pg_psk_decode' },
  { name: 'RBN 信标网络', route: '/rbn', board: 'pg_rbn' },
  { name: 'DX 实时热点', route: '/dx-spots', board: 'pg_dx_spots' },
];

S9.PSKR_TEXT = {
  kicker: 'TOOLS / LIVE · HEARD DESK',
  title: 'PSK Reporter',
  en: 'DIGITAL RECEPTION REPORTS',
  sub: '数字模式接收报告 · 谁收到了我发的信号',
  query: '01 查询台 / QUERY DESK',
  coverage: '02 覆盖摘要 / COVERAGE',
  bearing: '03 方向与时段 / BEARING & HOURS',
  map: '04 接收台图 / RECEIVER PLOTTER',
  log: '05 回执台账 / RECEPTION LOG',
  after: '06 页尾 / AFTER',
};

/* 现算统计：报告数 / 唯一网格 / 8 扇区 / 24 小时 / 波段计数。 */
S9.pskrData = () => {
  const reports = S9.PSKR_REPORTS;
  const sectors = Array.from({ length: 8 }, () => ({ count: 0, sum: 0, mean: 0 }));
  const hours = Array(24).fill(0);
  const bands = new Map();
  const points = new Map();
  let snrSum = 0;
  reports.forEach((r) => {
    sectors[r.sector].count += 1;
    sectors[r.sector].sum += r.snr;
    hours[Number(r.utc.slice(11, 13))] += 1;
    bands.set(r.band, (bands.get(r.band) || 0) + 1);
    if (!points.has(r.loc)) points.set(r.loc, r);
    snrSum += r.snr;
  });
  sectors.forEach((s) => { s.mean = s.count ? s.sum / s.count : 0; });
  const covered = sectors.filter((s) => s.count > 0).length;
  const hourPeak = Math.max(...hours);
  const hourPeakAt = hours.indexOf(hourPeak);
  return {
    total: reports.length,
    unique: points.size,
    valid: reports.length,
    snrMean: snrSum / reports.length,
    sectors,
    covered,
    pct: Math.floor((covered * 100) / 8),
    hours,
    hourPeak,
    hourPeakAt,
    bands,
    bandList: S9.PSKR_BAND_ORDER.filter((b) => bands.has(b)),
    points: [...points.values()],
  };
};

/* 8 扇区环：楔形长度 = 该扇区报告数 / 峰值；颜色只走 token。
   环上数字与右侧表同源，图只表达「哪个方向最多」，不是覆盖预测。 */
S9.pskrRose = (DS) => {
  const cx = 120;
  const cy = 120;
  const max = Math.max(...DS.sectors.map((s) => s.count), 1);
  const pt = (r, deg) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const wedges = DS.sectors.map((s, i) => {
    const a0 = i * 45 - 22.5;
    const a1 = i * 45 + 22.5;
    const inner = 34;
    const outer = 34 + Math.max(s.count / max, 0.04) * 62;
    const [x0, y0] = pt(outer, a0);
    const [x1, y1] = pt(outer, a1);
    const [x2, y2] = pt(inner, a1);
    const [x3, y3] = pt(inner, a0);
    const d = `M${x0.toFixed(1)} ${y0.toFixed(1)}A${outer.toFixed(1)} ${outer.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${inner} ${inner} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`;
    return `<path class="s9-pskr-wedge" data-zero="${s.count ? '0' : '1'}" style="--w:${(s.count / max).toFixed(3)}" d="${d}"></path>`;
  }).join('');
  const ticks = Array.from({ length: 8 }, (_, i) => {
    const [x0, y0] = pt(30, i * 45);
    const [x1, y1] = pt(23, i * 45);
    return `<line class="s9-pskr-tick" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"></line>`;
  }).join('');
  const labels = S9.PSKR_SECTOR_LABELS.map(([full, short], i) => {
    const [x, y] = pt(108, i * 45);
    return `<text class="s9-pskr-rose-label" data-zero="${DS.sectors[i].count ? '0' : '1'}" x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle">${short}</text>`;
  }).join('');
  const counts = DS.sectors.map((s, i) => {
    const [x, y] = pt(88, i * 45);
    return `<text class="s9-pskr-rose-count" data-zero="${s.count ? '0' : '1'}" x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle">${s.count}</text>`;
  }).join('');
  return `<svg class="s9-pskr-rose-svg" viewBox="0 0 240 240" role="img" aria-label="8 个 45° 扇区示意：有报告的扇区 ${DS.covered} / 8；各扇区数字与右侧方向表一致。">
    <circle class="s9-pskr-rose-ring" cx="120" cy="120" r="34"></circle>
    <circle class="s9-pskr-rose-ring" cx="120" cy="120" r="62"></circle>
    <circle class="s9-pskr-rose-ring" cx="120" cy="120" r="96"></circle>
    <g aria-hidden="true">${wedges}${ticks}</g>
    <g class="s9-pskr-rose-labels">${labels}${counts}</g>
    <circle class="s9-pskr-rose-home" cx="120" cy="120" r="3"></circle>
    <text class="s9-pskr-rose-call" x="120" y="114" text-anchor="middle">BG1XXX</text>
    <text class="s9-pskr-rose-grid" x="120" y="128" text-anchor="middle">OM89 · HOME</text>
    <text class="s9-pskr-rose-foot" x="120" y="141" text-anchor="middle">${DS.total} 条 / ${DS.unique} 台</text>
  </svg>`;
};

/* 页头回执路径示意：一次发射 → 8 扇区 → 逐条回执进台账。
   只表达形态，不画覆盖范围、台站数量或链路预算。 */
S9.pskrPath = () => `<svg class="s9-pskr-path-svg" viewBox="0 0 320 150" aria-hidden="true">
  <path class="s9-pskr-path-grid" d="M10 28h300M10 58h300M10 88h300M10 118h300M52 12v126M122 12v126M192 12v126M262 12v126"></path>
  <circle class="s9-pskr-path-orbit" cx="196" cy="74" r="46"></circle>
  <circle class="s9-pskr-path-orbit" cx="196" cy="74" r="30"></circle>
  <path class="s9-pskr-path-tick" d="M196 24v8M196 116v8M146 74h8M238 74h8M160 38l6 6M226 104l6 6M232 38l-6 6M166 104l-6 6"></path>
  <path class="s9-pskr-path-arc" d="M58 102 C 112 78, 150 52, 192 44"></path>
  <path class="s9-pskr-path-arc" d="M58 102 C 120 88, 176 78, 222 74" opacity=".55"></path>
  <path class="s9-pskr-path-arc" d="M58 102 C 118 104, 166 112, 206 114" opacity=".3"></path>
  <path class="s9-pskr-path-mast" d="M58 110v-8"></path>
  <circle class="s9-pskr-path-tx" cx="58" cy="99" r="3.2"></circle>
  <circle class="s9-pskr-path-wave" cx="58" cy="99" r="7"></circle>
  <circle class="s9-pskr-path-rx" cx="192" cy="44" r="2.6"></circle>
  <circle class="s9-pskr-path-rx" cx="222" cy="74" r="2.6"></circle>
  <circle class="s9-pskr-path-rx" cx="206" cy="114" r="2.6"></circle>
  <rect class="s9-pskr-path-node" x="236" y="92" width="58" height="28" rx="2"></rect>
  <path class="s9-pskr-path-node-line" d="M244 101h42M244 107h42M244 113h28"></path>
  <text class="s9-pskr-path-t" x="58" y="130" text-anchor="middle">TX</text>
  <text class="s9-pskr-path-t" x="196" y="22" text-anchor="middle">8 SECTORS</text>
  <text class="s9-pskr-path-t" x="286" y="86" text-anchor="middle">LOG</text>
</svg>`;

S9.pskrState = (tag, title, body, tone, extra = '') => `<div class="s9-pskr-state" data-tone="${tone}" role="listitem">
  <div class="s9-pskr-state-top">
    <span class="s9-pskr-state-tag s9-mono">${escText(tag)}</span>
    <span class="s9-pskr-state-dot" aria-hidden="true"></span>
  </div>
  <h4>${escText(title)}</h4>
  <p>${escText(body)}</p>
  ${extra}
</div>`;

S9.pskrSectorRow = (s, i, max) => {
  const [full] = S9.PSKR_SECTOR_LABELS[i];
  const pct = max ? Math.round((s.count / max) * 100) : 0;
  return `<tr data-zero="${s.count ? '0' : '1'}">
    <td data-label="方向"><span class="s9-pskr-sector-name">${escText(full)}</span></td>
    <td data-label="报告数" data-num="1">${s.count}</td>
    <td data-label="平均 SNR" data-num="1">${s.count ? `${s.mean.toFixed(1)} dB` : '—'}</td>
    <td data-label="分布"><span class="s9-pskr-bar" aria-hidden="true"><i style="width:${pct}%"></i></span></td>
  </tr>`;
};

S9.pskrLogRow = (r) => `<tr data-sign="${r.snr >= 0 ? 'pos' : 'neg'}">
  <td data-label="时间"><time class="s9-mono">${escText(r.utc)}</time></td>
  <td data-label="接收台"><b class="s9-mono">${escText(r.call)}</b><span class="s9-pskr-log-grid s9-mono">${escText(r.loc)}</span></td>
  <td data-label="频率" data-num="1">${r.freq.toFixed(1)} kHz</td>
  <td data-label="波段">${escText(r.band)}</td>
  <td data-label="模式">${escText(r.mode)}</td>
  <td data-label="SNR" data-num="1"><span class="s9-pskr-snr">${r.snr} dB</span></td>
</tr>`;

S9.pskrHourly = (DS) => {
  const bars = DS.hours.map((n, h) => {
    const pct = DS.hourPeak ? Math.max(3, Math.round((n / DS.hourPeak) * 100)) : 0;
    const peak = h === DS.hourPeakAt ? ' data-peak="1"' : '';
    return `<span class="s9-pskr-hour"${peak} role="img" aria-label="${h}:00 UTC · ${n} 条">
      <i style="height:${pct}%"></i>
      ${peak ? `<b class="s9-pskr-hour-peak s9-mono">${n}</b>` : ''}
    </span>`;
  }).join('');
  const ticks = [0, 3, 6, 9, 12, 15, 18, 21, 23].map((h) => `<span class="s9-pskr-hour-tick s9-mono" style="grid-column:${h + 1}">${String(h).padStart(2, '0')}</span>`).join('');
  return `<div class="s9-pskr-hourly">
    <div class="s9-pskr-hourly-head">
      <span>时段分布（UTC）</span>
      <span class="s9-pskr-hourly-peak s9-mono">PEAK ${String(DS.hourPeakAt).padStart(2, '0')}:00 · ${DS.hourPeak} 条</span>
    </div>
    <div class="s9-pskr-hours" role="group" aria-label="24 小时报告分布">${bars}</div>
    <div class="s9-pskr-hour-ticks" aria-hidden="true">${ticks}</div>
    <div class="s9-pskr-hourly-foot">
      <span>最忙时段：${String(DS.hourPeakAt).padStart(2, '0')}:00 UTC</span>
      <span class="s9-mono">BAR = 相对峰值 · 空小时为 0</span>
    </div>
  </div>`;
};

S9.pskrMap = (DS) => {
  const grid = [];
  for (let lon = -150; lon <= 150; lon += 30) {
    const x = ((lon + 180) / 360) * 720;
    grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="360"></line>`);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * 360;
    grid.push(`<line x1="0" y1="${y}" x2="720" y2="${y}"></line>`);
  }
  const labels = [
    ['亚洲', 95, 44], ['欧洲', 18, 52], ['非洲', 20, 2],
    ['北美洲', -100, 44], ['南美洲', -58, -14], ['大洋洲', 133, -27],
  ].map(([name, lon, lat]) => {
    const x = ((lon + 180) / 360) * 720;
    const y = ((90 - lat) / 180) * 360;
    return `<text class="s9-pskr-map-name" x="${x}" y="${y}" text-anchor="middle">${name}</text>`;
  }).join('');
  const dots = DS.points.map((r) => `<circle class="s9-pskr-dot" cx="${r.x}" cy="${r.y}" r="3" data-loc="${escText(r.loc)}">
    <title>${escText(r.call)} · ${escText(r.loc)}</title>
  </circle>`).join('');
  const ticks = [-180, -120, -60, 0, 60, 120, 180].map((lon) => {
    const x = ((lon + 180) / 360) * 720;
    const label = lon === 0 ? '0°' : `${Math.abs(lon)}°${lon < 0 ? 'W' : 'E'}`;
    return `<text class="s9-pskr-map-tick s9-mono" x="${x}" y="354" text-anchor="${lon === -180 ? 'start' : lon === 180 ? 'end' : 'middle'}">${label}</text>`;
  }).join('');
  return `<div class="s9-pskr-map-frame">
    <svg class="s9-pskr-map-svg" viewBox="0 0 720 360" role="img" aria-label="接收台分布示意：${DS.unique} 个去重网格，每点只表示网格中心，不表示信号强度。">
      <rect class="s9-pskr-map-ocean" width="720" height="360"></rect>
      <g class="s9-pskr-map-graticule" aria-hidden="true">${grid}</g>
      <line class="s9-pskr-map-axis" x1="0" y1="180" x2="720" y2="180"></line>
      <line class="s9-pskr-map-axis" x1="360" y1="0" x2="360" y2="360"></line>
      <g class="s9-pskr-map-names" aria-hidden="true">${labels}</g>
      <g class="s9-pskr-map-dots">${dots}</g>
      <g class="s9-pskr-map-ticks" aria-hidden="true">${ticks}</g>
    </svg>
    <div class="s9-pskr-map-hud" aria-hidden="true">
      <span class="s9-pskr-map-mode s9-mono">PLOTTER · ${DS.unique} PTS</span>
      <span class="s9-pskr-map-zoom">
        <i>+</i><i>−</i><i>⤢</i>
      </span>
    </div>
  </div>`;
};

S9.B.pg_psk_reporter = () => {
  const DS = S9.pskrData();
  const C = {
    reports: DS.total,
    unique: DS.unique,
    sectors: 8,
    covered: DS.covered,
    pct: DS.pct,
    max: 100,
    cache: 300,
    related: S9.PSKR_RELATED.length,
    quiz: 0,
    provenance: 0,
  };
  const mean = DS.snrMean.toFixed(1);
  const peak = Math.max(...DS.sectors.map((s) => s.count), 1);
  const contract = S9.routeDataContract('/psk-reporter', 'toolLive');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-pskr-head" ${S9.attrI(1)}>
    <div class="s9-pskr-head-main">
      <span class="s9-pskr-kicker s9-mono">${S9.PSKR_TEXT.kicker}</span>
      <div class="s9-pskr-title-row">
        <h2 class="s9-h s9-pskr-title">${S9.PSKR_TEXT.title}</h2>
        <span class="s9-pskr-title-en s9-mono">${S9.PSKR_TEXT.en}</span>
        <span class="s9-pskr-head-count s9-mono">${C.sectors} 扇区 · ${C.max} 条上限 · ${C.cache} s 缓存</span>
      </div>
      <p class="s9-pskr-sub">${escText(S9.PSKR_TEXT.sub)}</p>
      <p class="s9-pskr-scope">按发射呼号查询 pskreporter.info 的近期数字模式接收报告：先看 8 扇区覆盖与 24 小时时段，再看接收台地图与逐条台账。呼号默认取本台信息；只有「接收方向分布」可按波段筛选，摘要 / 地图 / 台账始终是全量。</p>
      <div class="s9-pskr-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-pskr-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>查呼号</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">02</b>读回执</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">03</b>对台账</span>
      </div>
      <div class="s9-pskr-tags">
        ${F.tag('LIVE · 远端只读', { tone: 'blue' })}
        ${F.tag('QUERY · 手动', { tone: 'accent' })}
        ${F.tag('SIG · BOARD')}
      </div>
    </div>
    <div class="s9-pskr-head-side">
      <div class="s9-pskr-path">
        <div class="s9-pskr-path-head"><span>回执路径 / RETURN PATH</span><span class="s9-mono">TX → 8 SECTORS</span></div>
        <div class="s9-pskr-path-figure">${S9.pskrPath()}</div>
        <div class="s9-pskr-path-read">
          <span><b class="s9-mono">8</b><i>方位扇区</i></span>
          <span><b class="s9-mono">24</b><i>小时时段</i></span>
          <span><b class="s9-mono">≤100</b><i>报告上限</i></span>
        </div>
        <p class="s9-pskr-path-note">示意：一次发射的回执按方向落进 8 个 45° 扇区；不是覆盖预测或链路预算。</p>
      </div>
      <div class="s9-pskr-head-lite" role="group" aria-label="PSK Reporter 页面规模">
        <span><b class="s9-mono">8</b><i>扇区</i></span>
        <span><b class="s9-mono">≤100</b><i>条报告</i></span>
        <span><b class="s9-mono">${C.cache} s</b><i>缓存</i></span>
      </div>
    </div>
  </div>`;

  /* ---------- 01 查询台 ---------- */
  const query = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pskr-q-h">查询接收报告</h3>
    <div class="s9-pskr-query-grid">
      <div class="s9-pskr-query-main">
        <span class="s9-pskr-field-label s9-mono">发射方呼号 / SENDER</span>
        <div class="s9-pskr-field-row">
          <div class="s9-pskr-field" role="img" aria-label="呼号输入框示意，当前值为 BG1XXX">
            <span class="s9-pskr-field-prefix s9-mono">TX</span>
            <b class="s9-mono">BG1XXX</b>
            <span class="s9-pskr-caret" aria-hidden="true"></span>
          </div>
          <span class="s9-pskr-btn" role="img" aria-label="查询按钮示意">查询</span>
        </div>
        <p class="s9-pskr-hint">默认取本台信息中的呼号；查询时统一转大写。空值点「查询」会提示「请输入呼号」。</p>
        <div class="s9-pskr-query-meta">
          <span>呼号（如 BG1XXX）</span>
          <span>输入框 320px · 按钮 58px</span>
        </div>
      </div>
      <div class="s9-pskr-query-contract" role="list" aria-label="查询契约">
        <div role="listitem"><span class="s9-mono">REQ</span><b class="s9-mono">GET /api/psk-reporter?callsign=</b></div>
        <div role="listitem"><span class="s9-mono">CACHE</span><b class="s9-mono">${C.cache} s 服务端缓存</b></div>
        <div role="listitem"><span class="s9-mono">LIMIT</span><b class="s9-mono">最多 100 条 · 最新在前</b></div>
        <div role="listitem"><span class="s9-mono">MODE</span><b>FT8 / FT4 / WSPR 等数字模式</b></div>
        <div role="listitem"><span class="s9-mono">HOME</span><b>本台网格只用于方位与地图</b></div>
      </div>
    </div>
    <div class="s9-pskr-states-head">
      <span class="s9-mono">SAME SLOT / 四种状态</span>
      <span>产品一次只显示一种；失败后查询台保持可用，可直接重试。</span>
    </div>
    <div class="s9-pskr-states" role="list" aria-label="查询的四种状态">
      ${S9.pskrState('IDLE', '输入呼号开始查询。', '未查询时只给一句「怎么开始」，不显示空的摘要 / 地图 / 台账。', 'muted')}
      ${S9.pskrState('LOADING', '查询中…', '按钮文案变为「查询中…」；只有加载指示，没有进度、取消或超时条。', 'blue')}
      ${S9.pskrState('FAILED', '查询暂不可用', '查询暂不可用，请确认已通过后端（dev-full / serve）访问，或稍后重试。', 'red', '<span class="s9-pskr-state-extra s9-mono">另：空呼号 → 请输入呼号</span>')}
      ${S9.pskrState('EMPTY', '无报告', '最近没有查询到该呼号的接收报告（默认仅返回近期数字模式记录）。', 'gold')}
    </div>
    <div class="s9-pskr-query-foot">${F.note('查询是页面唯一动作：没有自动刷新、历史记录、收藏、导出或第二个请求。离线快照与全局数据状态条由路由外壳追加，不在本页板内。')}</div>
  `, { className: 's9-pskr-query', attrs: `aria-labelledby="pskr-q-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PSKR_TEXT.query, '查询接收报告 · 4 种状态') })}`;

  /* ---------- 02 覆盖摘要 ---------- */
  const coverage = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pskr-c-h">方位覆盖率</h3>
    <p class="s9-pskr-cover-desc">按 8 个 45° 扇区统计；有报告的扇区占比就是覆盖率，不拿报告数冒充。</p>
    <div class="s9-pskr-cover-grid" role="list" aria-label="方位覆盖率读数">
      <div class="s9-pskr-cover-cell" data-tone="green" role="listitem">
        <div class="s9-pskr-cover-value"><b class="s9-mono">${C.covered} / ${C.sectors}</b></div>
        <span class="s9-pskr-cover-label">覆盖 ${C.pct}%</span>
        <i>有报告扇区 / 8</i>
      </div>
      <div class="s9-pskr-cover-cell" data-tone="blue" role="listitem">
        <div class="s9-pskr-cover-value"><b class="s9-mono">${mean} dB</b></div>
        <span class="s9-pskr-cover-label">平均 SNR</span>
        <i>全部 ${DS.total} 条 · dB 算术平均</i>
      </div>
      <div class="s9-pskr-cover-cell" data-tone="accent" role="listitem">
        <div class="s9-pskr-cover-value"><b class="s9-mono">${DS.total}</b></div>
        <span class="s9-pskr-cover-label">报告数</span>
        <i>网格有效 · 参与方向统计</i>
      </div>
    </div>
    <div class="s9-pskr-cover-formula">
      <span class="s9-mono">覆盖率 = 有报告扇区 ${C.covered} / 8 = ${C.pct}%</span>
      <span class="s9-mono">均值口径 ≠ 覆盖率</span>
    </div>
    <div class="s9-pskr-variants">
      <div class="s9-pskr-variant" data-tone="gold"><span class="s9-mono">NO HOME</span><p>还没有本台网格：先在通联日志的本台信息里填 Maidenhead 网格，才能算方位。</p></div>
      <div class="s9-pskr-variant" data-tone="muted"><span class="s9-mono">NO LOCATOR</span><p>这批报告里没有可用的接收台网格。</p></div>
    </div>
    <div class="s9-pskr-cover-foot">${F.note('两个空态在三处同文案：方位覆盖率、接收方向分布与接收台图；产品不拿 0 条报告冒充「无覆盖」。')}</div>
  `, { className: 's9-pskr-coverage', attrs: `aria-labelledby="pskr-c-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PSKR_TEXT.coverage, `方位覆盖率 · ${C.sectors} 扇区口径`) })}`;

  /* ---------- 03 方向与时段 ---------- */
  const bandChips = [`<button type="button" class="s9-pskr-chip" data-on="1" aria-pressed="true">全部波段（合计）<i class="s9-mono">${DS.total}</i></button>`]
    .concat(DS.bandList.map((b) => `<button type="button" class="s9-pskr-chip" aria-pressed="false">${b}<i class="s9-mono">${DS.bands.get(b)}</i></button>`))
    .join('');
  const sectorRows = DS.sectors.map((s, i) => S9.pskrSectorRow(s, i, peak)).join('');
  const bearing = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pskr-b-h">接收方向分布</h3>
    <p class="s9-pskr-bearing-desc">把接收台按相对本台的方向分成 8 个 45° 扇区，看哪个方向、哪个波段收到我的报告最多。</p>
    <div class="s9-pskr-filter">
      <div class="s9-pskr-chips" role="group" aria-label="覆盖波段筛选">${bandChips}</div>
      <span class="s9-pskr-filter-scope s9-mono">FILTER SCOPE · 仅本卡</span>
    </div>
    <div class="s9-pskr-bearing-grid">
      <div class="s9-pskr-rose-wrap">
        <div class="s9-pskr-rose-head"><span>方向环 / SECTOR ROSE</span><span class="s9-mono">${C.covered} / 8 COVERED</span></div>
        ${S9.pskrRose(DS)}
        <div class="s9-pskr-rose-legend">
          <span><i data-tone="green"></i>报告数</span>
          <span><i data-tone="line"></i>无报告扇区仍保留刻度</span>
          <span class="s9-mono">${DS.total} 条</span>
        </div>
        <p class="s9-pskr-rose-note">楔形长度只与扇区报告数成正比；数字与右侧表同源。零报告不画楔形，但保留方向标签。</p>
      </div>
      <div class="s9-pskr-sector-wrap">
        <div class="s9-pskr-sector-head">
          <span>扇区表 / SECTORS</span>
          <span class="s9-mono">参与统计 ${DS.total} 条（网格无效的已跳过）</span>
        </div>
        <div class="s9-pskr-sector-scroll" role="region" aria-label="方向分布表（可横向滚动）" tabindex="0">
          <table class="s9-pskr-sector-table">
            <caption class="s9-sr-only">接收方向分布：8 个 45° 扇区的报告数、平均 SNR 与相对分布</caption>
            <thead><tr><th scope="col">方向</th><th scope="col" data-num="1">报告数</th><th scope="col" data-num="1">平均 SNR</th><th scope="col">分布</th></tr></thead>
            <tbody>${sectorRows}</tbody>
          </table>
        </div>
        <div class="s9-pskr-sector-foot">
          <span>分布条相对本表峰值（${peak} 条），不是百分比。</span>
          <span class="s9-mono">dB 算术平均 · 非平均功率</span>
        </div>
      </div>
    </div>
    ${S9.pskrHourly(DS)}
    <div class="s9-pskr-bearing-foot">${F.note('波段筛选只重算本卡的扇区表与时段分布；摘要、地图与台账不受影响。选中的波段在刷新后消失时，产品回落到「全部波段（合计）」——不显示空表。')}</div>
  `, { className: 's9-pskr-bearing', attrs: `aria-labelledby="pskr-b-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PSKR_TEXT.bearing, '接收方向分布 · 波段筛选仅本卡') })}`;

  /* ---------- 04 接收台图 ---------- */
  const map = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pskr-m-h">接收台分布</h3>
    <p class="s9-pskr-map-desc">每个点是该接收台报告里网格的中心；只有位置，没有信号强度。</p>
    <div class="s9-pskr-map-grid">
      <div class="s9-pskr-map">${S9.pskrMap(DS)}</div>
      <div class="s9-pskr-map-side">
        <div class="s9-pskr-map-count">
          <b class="s9-mono">${C.unique}</b>
          <span>个接收台</span>
          <i class="s9-mono">共 ${C.unique} 个接收台</i>
        </div>
        <div class="s9-pskr-map-rows">
          <div><span>报告条数</span><b class="s9-mono">${DS.total}</b></div>
          <div><span>唯一网格</span><b class="s9-mono">${C.unique}</b></div>
          <div><span>同网格重复</span><b class="s9-mono">${DS.total - C.unique}</b></div>
          <div><span>无网格报告</span><b class="s9-mono">${DS.total - DS.valid}</b></div>
        </div>
        <div class="s9-pskr-map-legend">
          <span><i data-tone="green"></i>一个去重网格 = 一个点</span>
          <span><i data-tone="line"></i>经纬网 30° · 赤道 / 本初子午线加粗</span>
        </div>
        <p class="s9-pskr-map-note">地图不画本台标记，也不按 SNR 改变点的大小：点的位置来自 receiverLocator，强度只留在台账的 SNR 列。</p>
        <p class="s9-pskr-map-note">产品保留 MapView 的滚轮 / 拖拽 / 双指缩放与 + / − / 复位三键；本板只画 HUD 与位置层。</p>
      </div>
    </div>
    <div class="s9-pskr-map-foot">${F.note('同一接收台在不同时间 / 频点重复上报时只落一个点；表格仍逐条保留。没有网格的报告不参与地图与方位统计，但仍计入台账。')}</div>
  `, { className: 's9-pskr-map-panel', attrs: `aria-labelledby="pskr-m-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PSKR_TEXT.map, '接收台分布 · 去重网格 · 无强度') })}`;

  /* ---------- 05 回执台账 ---------- */
  const logRows = S9.PSKR_REPORTS.slice(0, 12).map(S9.pskrLogRow).join('');
  const log = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pskr-l-h">接收报告（${DS.total} 条）</h3>
    <div class="s9-pskr-log-head">
      <div>
        <h4>接收报告（${DS.total} 条）</h4>
        <p>逐条台账保留全部返回行；设计板截取前 12 行，产品一次展示全部（≤100），没有分页、排序或行内详情。</p>
      </div>
      <div class="s9-pskr-log-tags">
        <span class="s9-mono">UTC</span><span class="s9-mono">kHz</span><span class="s9-mono">dB</span>
      </div>
    </div>
    <div class="s9-pskr-log-wrap">
      <table class="s9-pskr-log-table">
        <caption class="s9-sr-only">接收报告：时间、接收台、频率、波段、模式与 SNR</caption>
        <thead><tr><th scope="col">时间</th><th scope="col">接收台</th><th scope="col" data-num="1">频率</th><th scope="col">波段</th><th scope="col">模式</th><th scope="col" data-num="1">SNR</th></tr></thead>
        <tbody>${logRows}</tbody>
      </table>
    </div>
    <div class="s9-pskr-log-foot">
      <span>时间按 UTC 显示；频率单位 kHz，保留 1 位小数；SNR ≥ 0 用绿色，负值用灰。</span>
      <span class="s9-mono">板内 12 / ${DS.total} 行</span>
    </div>
  `, { className: 's9-pskr-log-panel', attrs: `aria-labelledby="pskr-l-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PSKR_TEXT.log, '接收报告 · 最新在前 · 不超过 100 条') })}`;

  /* ---------- 06 页尾 ---------- */
  const after = `${F.panel('', '', `
    <p class="s9-pskr-source">数据来自 PSK Reporter（pskreporter.info），仅展示近期数字模式（FT8 / FT4 / WSPR 等）接收报告。</p>
    <div class="s9-pskr-after-grid">
      <div class="s9-pskr-after-cell" data-tone="muted">
        <div class="s9-pskr-after-head"><span class="s9-mono">01</span><span class="s9-mono">NOT REGISTERED</span></div>
        <b class="s9-pskr-after-num s9-mono">0</b>
        <h4>页尾自测</h4>
        <p class="s9-note">/psk-reporter 不在 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>；本页不追加自测块，也不补假题目。</p>
      </div>
      <div class="s9-pskr-after-cell" data-tone="blue">
        <div class="s9-pskr-after-head"><span class="s9-mono">02</span><span class="s9-mono">STATIC · 3</span></div>
        <b class="s9-pskr-after-num s9-mono">3</b>
        <h4>相关主题</h4>
        <div class="s9-pskr-topics">${S9.PSKR_RELATED.map((t) => `<a href="#/${t.board}" data-act="go" data-board="${t.board}">${escText(t.name)}</a>`).join('')}</div>
        <p class="s9-note">三条由 <span class="s9-mono">core::related::RELATED</span> 登记；跳转后离开本页，本板不复制目标页内容。</p>
      </div>
      <div class="s9-pskr-after-cell" data-tone="muted">
        <div class="s9-pskr-after-head"><span class="s9-mono">03</span><span class="s9-mono">NOT MOUNTED</span></div>
        <b class="s9-pskr-after-num s9-mono">0</b>
        <h4>溯源</h4>
        <p class="s9-note">本页未挂 <span class="s9-mono">ProvenanceNote</span>；来源只由上方一句 pskreporter.info 说明承担。</p>
      </div>
    </div>
  `, { className: 's9-pskr-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead(S9.PSKR_TEXT.after, '来源说明 + 外壳三项') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-pskr-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind) => `<div class="s9-pskr-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h4>${title}</h4>
    ${wire(kind)}
    <p class="s9-pskr-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-pskr-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 320px 回执路径；查询台两栏 + 四状态一行；摘要三格；方向环 280px + 8 行表；地图左图右读数；台账六列。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，路径卡整宽；状态 2 × 2；摘要三格；方向环与扇区表纵排；地图侧栏移到图下；台账六列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '全部单列；状态卡纵排；摘要 2 + 1；波段筛选换行；24 小时条压到 320px；台账每行改成两层堆叠，不横向滚。', 'mobile')}
    </div>
    <div class="s9-pskr-layouts-foot">${F.note('本页有 4 种查询状态、2 种空态与 1 种筛选回落；没有悬停详情、展开行、分页或抽屉，因此版式只画重排，不画未实现的交互层。')}</div>
  `, { className: 's9-pskr-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 台账不横向滚') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-pskr-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 PSK Reporter / 副标题 数字模式接收报告 · 谁收到了我发的信号 / 分组 工具 · 实时数据 / 签名 board', 'registry.rs · interaction.rs · ROUTES', F.badge('已登记', 'accent')],
          [F.mono('查询输入'), `1 个呼号输入（默认 station-info.callsign，trim + 大写）；空值只提示「请输入呼号」`, 'pages/psk_reporter/mod.rs · i18n/common', F.badge('用户输入')],
          [F.mono('接口'), `GET /api/psk-reporter?callsign= · 服务端 ${C.cache} s 缓存 · 上游 pskreporter.info · 最多 100 条 · 最新在前`, 'server/src/psk_reporter.rs', F.badge('需后端 · 可降级')],
          [F.mono('单条字段'), 'receiver / freq_khz / band / mode / snr / flow_start_seconds / receiver_locator', 'PskReport · /api/psk-reporter', F.badge('远端只读', 'blue')],
          [F.mono('查询状态'), `未查询 / 查询中 / 失败 / 无报告 / 有报告；失败后查询台保持可用`, 'mod.rs · EmptyState', F.badge('4 种状态')],
          [F.mono('覆盖摘要'), `${C.covered} / 8 = ${C.pct}%；平均 SNR ${mean} dB；报告数 ${DS.total}`, 'sector_summary.rs · spot_coverage::aggregate', F.badge('本地聚合')],
          [F.mono('方向分布'), `8 个 45° 扇区 · 报告数 / 平均 SNR / 相对峰值条 · 波段筛选只作用于本卡`, 'spot_coverage.rs · SpotCoverage', F.badge('本地聚合')],
          [F.mono('时段分布'), `24 个 UTC 小时 · 峰值 ${String(DS.hourPeakAt).padStart(2, '0')}:00（${DS.hourPeak} 条）· 无报告小时为 0`, 'SpotCoverage · hourly', F.badge('本地聚合')],
          [F.mono('接收台地图'), `${C.unique} 个唯一网格（${DS.total - C.unique} 条同网格重复已合并）；无强度、无本台标记；保留 MapView 缩放 / 平移`, 'coverage_map.rs · lat_lon_from_grid', F.badge('去重派生')],
          [F.mono('回执台账'), `${DS.total} 条样本 · 时间 / 接收台 + 网格 / 频率 / 波段 / 模式 / SNR · 产品最多 100 行`, 'mod.rs · Table', F.badge('远端只读', 'blue')],
          [F.mono('统计口径'), '覆盖率 = 有报告扇区 / 8；平均 SNR = 全部报告 dB 算术平均；报告数 = 网格有效条数', 'spot_coverage.rs / sector_summary.rs', F.badge('口径已写明')],
          [F.mono('页尾自测'), `0：/psk-reporter 不在 TOPIC_TOPS`, 'topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          [F.mono('相关主题'), `${C.related} 条：PSK31 解码 · RBN 信标网络 · DX 实时热点`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '页面标题 / 副标题 / 表头 / 空态 / 查询句走 t()；覆盖率文案在 coverage.json；中英西三份词条齐全', 'data/i18n/{zh,en,es}', F.badge('译文层')],
          [F.mono('写入边界'), '只发一次查询请求；不写 URL、不落盘、不写 localStorage', '页面无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('样本口径：26 条报告 / 24 个唯一网格 / 7 个有报告扇区 / 平均 -13.4 dB / 峰值 14:00 UTC，全部由板内样本现算；不是实时查询结果。')}
  `, { className: 's9-pskr-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-pskr-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 回执路径）→ 01 查询台 → 02 覆盖摘要 → 03 方向与时段 → 04 接收台图 → 05 回执台账 → 06 页尾 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 方向环 / 地图 / 小时条（页面级 SVG）'],
          ['差异清单', `本页 = 1 个呼号查询 + 4 种状态 + 3 项摘要 + 8 扇区 + 24 小时 + 去重地图 + ≤100 行台账；无自动刷新 / 收藏 / 导出 / 详情。`],
          ['相邻页面', '/psk-decode PSK31 解码；/rbn RBN 信标网络；/dx-spots DX 实时热点；/dashboard 实时仪表盘。'],
          ['覆盖路由', '/psk-reporter · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-pskr-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BOARD', 'board 族 · 实时数据') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-pskr-page">
    ${head}
    ${query}
    ${coverage}
    ${bearing}
    ${map}
    ${log}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
