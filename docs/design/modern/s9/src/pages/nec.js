/* S9 CONSOLE · s9/src/pages/nec.js · 页面级设计板，归属见 s9-console-page-coverage.md
   工作台：吸顶读数 / 7+5 双栏 / 结果与分析分区 / 设计存档并排对比。
   本板只画页面：数据为示意样本，实际取值由 core::nec 按当前几何现算。 */

const necRound = (v) => Math.round(v * 10) / 10;

/** 方位面极坐标路径：主瓣指向 +X，−90° / +90° 为零点，后瓣约 −18 dB。 */
const necPolarPath = () => {
  const C = 180, R = 140, FLOOR = 30;
  const pt = (az, db) => {
    const rr = R * Math.max(0, (db + FLOOR) / FLOOR);
    const a = az * Math.PI / 180;
    return [C + rr * Math.cos(a), C - rr * Math.sin(a)];
  };
  const pts = [];
  for (let az = 0; az < 360; az += 3) {
    const d = az > 180 ? 360 - az : az;
    const loss = d <= 90
      ? -30 * Math.pow(d / 90, 1.3)
      : -30 + 12 * Math.pow((d - 90) / 90, 0.8);
    pts.push([az, loss]);
  }
  return pts.map(([az, db], i) => {
    const [x, y] = pt(az, db);
    return `${i ? 'L' : 'M'}${necRound(x)} ${necRound(y)}`;
  }).join(' ') + ' Z';
};

/** 仰角面曲线：控制点 + Catmull-Rom，0° 以下为地面遮挡。 */
const necElevationPath = () => {
  const L = 38, Rr = 342, T = 18, B = 184;
  const x = (el) => L + (el + 90) / 180 * (Rr - L);
  const y = (db) => T + (-db) / 30 * (B - T);
  const ctrl = [[0, -14], [5, -9], [10, -5], [15, -2], [22, 0], [30, -1], [38, -3], [45, -6], [55, -11], [65, -18], [75, -25], [90, -30]];
  const ext = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]];
  const cr = (p0, p1, p2, p3, t) => {
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  };
  const out = [];
  for (let i = 1; i < ext.length - 2; i++) {
    const [e0, g0] = ext[i - 1], [e1, g1] = ext[i], [e2, g2] = ext[i + 1], [e3, g3] = ext[i + 2];
    const steps = i === 1 ? 10 : 6;
    for (let k = i === 1 ? 0 : 1; k <= steps; k++) {
      const t = k / steps;
      out.push(`${out.length ? 'L' : 'M'}${necRound(x(cr(e0, e1, e2, e3, t)))} ${necRound(Math.max(T, Math.min(B, y(cr(g0, g1, g2, g3, t)))))}`);
    }
  }
  return out.join(' ');
};

/** 频带扫描：顶点 13.98 MHz / 1.61，左裙陡、右裙缓。 */
const necSweepPath = () => {
  const L = 48, Rr = 620, T = 20, B = 180;
  const fmin = 12.69, fmax = 15.51, ymax = 6;
  const x = (f) => L + (f - fmin) / (fmax - fmin) * (Rr - L);
  const y = (s) => B - (Math.min(s, ymax) - 1) / (ymax - 1) * (B - T);
  const swr = (f) => {
    const w = f < 13.98 ? 0.06 : 0.33;
    return Math.min(5.2, 1.42 + 0.58 * Math.pow((f - 13.98) / w, 2));
  };
  const out = [];
  for (let f = fmin; f <= fmax + 1e-9; f += 0.02) {
    out.push(`${out.length ? 'L' : 'M'}${necRound(x(f))} ${necRound(y(swr(f)))}`);
  }
  return out.join(' ');
};

/** NVIS 一跳覆盖：峰值 960 km / 9.8 dBi，NVIS 窗口止于 60° 仰角落点。 */
const necNvisPath = () => {
  const L = 46, Rr = 548, T = 18, B = 186, max = 2000;
  const x = (d) => L + Math.min(1, d / max) * (Rr - L);
  const y = (g) => T + (9.8 - g) / 30 * (B - T);
  const gain = (d) => 9.8 - 30 * (1 - Math.exp(-Math.pow((d - 960) / 620, 2)));
  const out = [];
  for (let d = 0; d <= max; d += 10) {
    out.push(`${out.length ? 'L' : 'M'}${necRound(x(d))} ${necRound(y(gain(d)))}`);
  }
  return out.join(' ');
};

S9.B.nec = () => {
  const tag = (text, tone = '') => `<span class="s9-tag${tone ? ` s9-tag--${tone}` : ''}">${text}</span>`;
  const chip = (text, on = false) => F.chip(text, {
    on,
    extra: `type="button" role="radio" aria-checked="${on}" data-nec-opt`,
  });
  const chipRow = (label, items, active) => `
    <div class="s9-nec-chip-row" role="radiogroup" aria-label="${label}">
      ${items.map((x, i) => chip(x, i === active)).join('')}
    </div>`;
  const field = (id, label, unit, value) => F.field({
    id,
    label,
    control: unit
      ? F.inputAddon({ id, value, addon: unit, ariaLabel: label, inputMode: 'decimal' })
      : F.input({ id, value, ariaLabel: label }),
  });
  const cell = (value, label) => F.input({
    className: 's9-input s9-nec-cell',
    value,
    ariaLabel: label,
  });
  const actionBtn = (text, opt = {}) => F.btn(text, { xs: true, noArrow: true, ...opt });
  const panelAction = (title, meta, action, body, attrs = '') => `
    ${F.panel('', '', `
      <div class="s9-panel-head">
        <span class="s9-panel-title">${title}</span>
        <span class="s9-panel-meta s9-label">${meta}</span>
        ${action}
      </div>
      <div class="s9-panel-body s9-stack">${body}</div>
    `, { rawBody: true, attrs: `${attrs ? ` ${attrs}` : ''}` })}`;
  const sampleTag = '<span class="s9-nec-sample">示意样本 · 非业务读数</span>';
  const glance = (label, value, unit) => `
    <div class="s9-nec-glance-cell">
      <span class="s9-label">${label}</span>
      <span class="s9-nec-glance-main"><b>${value}</b><i>${unit}</i></span>
    </div>`;
  const readoutPanel = (title, items) => F.panel(title, 'CORE::NEC · 本次求解', `
    <div class="s9-nec-readouts" data-source="core::nec · NecResult">
      ${items.map(([l, v, u]) => F.readout(l, v, u)).join('')}
    </div>`);
  const secHead = (label, title, note) => `
    <div class="s9-nec-sec">
      <span class="s9-label">${label}</span>
      <h3>${title}</h3>
      <span class="s9-note">${note}</span>
    </div>`;

  /* ── 几何画布：三根沿 Y 轴的导线，沿 X 排列，中间一根中点馈电 ── */
  const wireCanvas = () => {
    const C = 180, scale = 28, cxModel = -0.5;
    const sy = (xModel) => C - (xModel - cxModel) * scale;
    const wires = [
      { id: 'W1', x: -3.1, len: 10.574, feed: false },
      { id: 'W2', x: 0, len: 10.1, feed: true },
      { id: 'W3', x: 2.108, len: 9.312, feed: false },
    ];
    const grid = [];
    for (let i = -6; i <= 6; i++) {
      const p = C + i * scale;
      grid.push(`<line class="s9-nec-grid-line" x1="${p}" y1="12" x2="${p}" y2="348"/>`);
      grid.push(`<line class="s9-nec-grid-line" x1="12" y1="${p}" x2="348" y2="${p}"/>`);
    }
    const drawings = wires.map((w) => {
      const yy = necRound(sy(w.x));
      const half = w.len / 2 * scale;
      return `
        <line class="s9-nec-wire" x1="${necRound(C - half)}" y1="${yy}" x2="${necRound(C + half)}" y2="${yy}"/>
        <circle class="s9-nec-handle" cx="${necRound(C - half)}" cy="${yy}" r="4.5"/>
        <circle class="s9-nec-handle" cx="${necRound(C + half)}" cy="${yy}" r="4.5"/>
        <text class="s9-nec-chart-label" x="${necRound(C - half) - 6}" y="${yy - 6}" text-anchor="end">${w.id}</text>
        ${w.feed ? `<rect class="s9-nec-feed" x="${C - 4}" y="${yy - 4}" width="8" height="8"/>` : ''}`;
    }).join('');
    return `
      <svg class="s9-nec-chart-svg" viewBox="0 0 360 360" role="img" aria-label="几何画布：三根沿 Y 轴的导线，沿 X 轴排列；中间一根中点馈电">
        ${grid.join('')}
        <line class="s9-nec-axis-line" x1="${C}" y1="8" x2="${C}" y2="352"/>
        <line class="s9-nec-axis-line" x1="8" y1="${C}" x2="352" y2="${C}"/>
        ${drawings}
        <text class="s9-nec-chart-label" x="352" y="${C - 6}" text-anchor="end">+Y</text>
        <text class="s9-nec-chart-label" x="${C + 6}" y="16">+X</text>
        <text class="s9-nec-chart-label" x="12" y="${C + 14}">−Y</text>
        <text class="s9-nec-chart-label" x="${C - 6}" y="352" text-anchor="end">−X</text>
      </svg>`;
  };

  const polarChart = () => {
    const C = 180, R = 140;
    const rings = [10, 20].map((down) => {
      const rr = R * (1 - down / 30);
      return `<circle class="s9-nec-grid-line" cx="${C}" cy="${C}" r="${necRound(rr)}"/>`;
    }).join('');
    const spokes = Array.from({ length: 12 }, (_, i) => {
      const a = i * 30 * Math.PI / 180;
      return `<line class="s9-nec-grid-line" x1="${C}" y1="${C}" x2="${necRound(C + R * Math.cos(a))}" y2="${necRound(C - R * Math.sin(a))}"/>`;
    }).join('');
    return `
      <svg class="s9-nec-chart-svg" viewBox="0 0 360 360" role="img" aria-label="方位面方向图：主瓣指向 +X，峰值 9.8 dBi，最大增益仰角 22 度">
        <circle class="s9-nec-grid-line" cx="${C}" cy="${C}" r="${R}"/>
        ${rings}${spokes}
        <line class="s9-nec-axis-line" x1="${C - R - 6}" y1="${C}" x2="${C + R + 6}" y2="${C}"/>
        <line class="s9-nec-axis-line" x1="${C}" y1="${C - R - 6}" x2="${C}" y2="${C + R + 6}"/>
        <path class="s9-nec-curve-fill" d="${necPolarPath()}"/>
        <path class="s9-nec-curve" d="${necPolarPath()}"/>
        <circle class="s9-nec-peak" cx="${C + R}" cy="${C}" r="4"/>
        <text class="s9-nec-chart-label" x="${C + R + 8}" y="${C + 4}">+X</text>
        <text class="s9-nec-chart-label" x="${C}" y="${C - R - 8}" text-anchor="middle">+Y</text>
        <text class="s9-nec-chart-label" x="${C - R - 8}" y="${C + 4}" text-anchor="end">−X</text>
        <text class="s9-nec-chart-label" x="${C}" y="${C + R + 14}" text-anchor="middle">−Y</text>
        <text class="s9-nec-chart-label" x="350" y="170" text-anchor="end">0°</text>
        <text class="s9-nec-chart-label" x="174" y="90" text-anchor="end">−10</text>
        <text class="s9-nec-chart-label" x="174" y="136" text-anchor="end">−20</text>
      </svg>`;
  };

  const elevationChart = () => {
    const L = 38, Rr = 342, T = 18, B = 184, H = 220;
    const x = (el) => L + (el + 90) / 180 * (Rr - L);
    const y = (db) => T + (-db) / 30 * (B - T);
    const vgrid = [-90, -60, -30, 0, 30, 60, 90].map((el) =>
      `<line class="s9-nec-grid-line" x1="${necRound(x(el))}" y1="${T}" x2="${necRound(x(el))}" y2="${B}"/>`).join('');
    const hgrid = [0, -10, -20, -30].map((db) =>
      `<line class="s9-nec-grid-line" x1="${L}" y1="${necRound(y(db))}" x2="${Rr}" y2="${necRound(y(db))}"/>`).join('');
    return `
      <svg class="s9-nec-chart-svg" viewBox="0 0 360 ${H}" role="img" aria-label="仰角面方向图：峰值在 22 度，地面线 0 度，相对峰值下限 −30 dB">
        ${vgrid}${hgrid}
        <line class="s9-nec-axis-line" x1="${necRound(x(0))}" y1="${T}" x2="${necRound(x(0))}" y2="${B}"/>
        <line class="s9-nec-axis-line" x1="${L}" y1="${B}" x2="${Rr}" y2="${B}"/>
        <line class="s9-nec-peak-line" x1="${necRound(x(22))}" y1="${T}" x2="${necRound(x(22))}" y2="${B}"/>
        <path class="s9-nec-curve" d="${necElevationPath()}"/>
        <circle class="s9-nec-peak" cx="${necRound(x(22))}" cy="${necRound(y(0))}" r="4"/>
        <circle class="s9-nec-peak" cx="58" cy="26" r="3"/>
        <text class="s9-nec-chart-cjk" x="66" y="30">峰值 22° · 9.8 dBi</text>
        <text class="s9-nec-chart-cjk" x="${necRound(x(0)) + 6}" y="${B - 6}">地面 0°</text>
        ${[-90, -45, 0, 45, 90].map((el) =>
          `<text class="s9-nec-chart-label" x="${necRound(x(el))}" y="${B + 16}" text-anchor="middle">${el}°</text>`).join('')}
        ${[0, -10, -20, -30].map((db) =>
          `<text class="s9-nec-chart-label" x="${L - 6}" y="${necRound(y(db) + 3)}" text-anchor="end">${db}</text>`).join('')}
      </svg>`;
  };

  const sweepChart = () => {
    const L = 48, Rr = 620, T = 20, B = 180, W = 640, H = 220;
    const fmin = 12.69, fmax = 15.51, ymax = 6;
    const x = (f) => L + (f - fmin) / (fmax - fmin) * (Rr - L);
    const y = (s) => B - (Math.min(s, ymax) - 1) / (ymax - 1) * (B - T);
    return `
      <svg class="s9-nec-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="频带扫描：SWR 在 13.92 到 14.31 MHz 之间低于 2.0，中心频率 14.1 MHz">
        <rect class="s9-nec-band" x="${necRound(x(13.92))}" y="${T}" width="${necRound(x(14.31) - x(13.92))}" height="${B - T}"/>
        <line class="s9-nec-limit" x1="${L}" y1="${necRound(y(2))}" x2="${Rr}" y2="${necRound(y(2))}"/>
        <text class="s9-nec-chart-label" x="${L + 4}" y="${necRound(y(2) - 5)}">SWR 2.0</text>
        <line class="s9-nec-peak-line" x1="${necRound(x(14.1))}" y1="${T}" x2="${necRound(x(14.1))}" y2="${B}"/>
        <text class="s9-nec-chart-accent" x="${necRound(x(14.1)) + 6}" y="${T + 12}">14.1*</text>
        <path class="s9-nec-curve" d="${necSweepPath()}"/>
        ${[12.7, 14.1, 15.5].map((f) =>
          `<text class="s9-nec-chart-label" x="${necRound(x(f))}" y="${B + 18}" text-anchor="middle">${f.toFixed(1)}</text>`).join('')}
        ${[1, 2, 3, 4, 6].map((s) =>
          `<text class="s9-nec-chart-label" x="${L - 8}" y="${necRound(y(s) + 3)}" text-anchor="end">${s}</text>`).join('')}
        <text class="s9-nec-chart-label" x="${L}" y="${T - 4}">SWR</text>
      </svg>`;
  };

  const nvisChart = () => {
    const L = 46, Rr = 548, T = 18, B = 186, W = 560, H = 220, max = 2000;
    const x = (d) => L + Math.min(1, d / max) * (Rr - L);
    return `
      <svg class="s9-nec-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="NVIS 仰角距离覆盖：NVIS 窗口 0 至 346 公里，主瓣在 960 公里、仰角 22 度">
        <rect class="s9-nec-window" x="${L}" y="${T}" width="${necRound(x(346) - L)}" height="${B - T}"/>
        <text class="s9-nec-chart-cjk" x="${L + 6}" y="${T + 14}">NVIS 窗口 ≤ 60°</text>
        <line class="s9-nec-grid-line" x1="${L}" y1="${T}" x2="${Rr}" y2="${T}"/>
        <line class="s9-nec-axis-line" x1="${L}" y1="${B}" x2="${Rr}" y2="${B}"/>
        <path class="s9-nec-curve" d="${necNvisPath()}"/>
        <circle class="s9-nec-peak" cx="${necRound(x(960))}" cy="18" r="4"/>
        <line class="s9-nec-peak-line" x1="${necRound(x(960))}" y1="18" x2="${necRound(x(960))}" y2="${B}"/>
        <text class="s9-nec-chart-accent" x="300" y="70">960 km / 22°</text>
        <text class="s9-nec-chart-label" x="${L}" y="${B + 16}" text-anchor="middle">0</text>
        <text class="s9-nec-chart-label" x="${necRound(x(1000))}" y="${B + 16}" text-anchor="middle">1000</text>
        <text class="s9-nec-chart-label" x="${Rr}" y="${B + 16}" text-anchor="end">2000 km</text>
        <text class="s9-nec-chart-label" x="${L - 6}" y="${T + 4}" text-anchor="end">9.8</text>
        <text class="s9-nec-chart-label" x="${L - 6}" y="${B}" text-anchor="end">−20</text>
      </svg>`;
  };

  const pattern3d = () => {
    const C = 180, CY = 160;
    const ell = (rx, ry, rot = 0) =>
      `<ellipse class="s9-nec-3d-grid" cx="${C}" cy="${CY}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${C} ${CY})"/>`;
    return `
      <svg class="s9-nec-chart-svg" viewBox="0 0 360 320" role="img" aria-label="三维方向图示意：橙色波瓣指向右上方，蓝色球面线框">
        ${ell(112, 112)}
        ${ell(112, 34)}
        ${ell(34, 112)}
        ${ell(112, 70, 35)}
        ${ell(112, 70, -35)}
        <line class="s9-nec-axis-line" x1="${C}" y1="${CY}" x2="312" y2="196"/>
        <line class="s9-nec-axis-line" x1="${C}" y1="${CY}" x2="${C}" y2="38"/>
        <line class="s9-nec-axis-line" x1="${C}" y1="${CY}" x2="112" y2="244"/>
        <text class="s9-nec-chart-label" x="316" y="200">Y</text>
        <text class="s9-nec-chart-label" x="${C - 4}" y="34">Z</text>
        <text class="s9-nec-chart-label" x="100" y="252">X</text>
        <g class="s9-nec-3d-lobe-group">
          <ellipse class="s9-nec-grid-line" cx="212" cy="148" rx="76" ry="28" transform="rotate(-24 212 148)"/>
          <path class="s9-nec-3d-lobe" d="M180 160 C 200 132 236 112 292 100 C 312 130 294 166 250 184 C 222 196 192 190 180 160 Z"/>
          <path class="s9-nec-3d-lobe-core" d="M180 160 C 198 140 228 124 272 116 C 284 138 268 160 238 174 C 214 184 192 180 180 160 Z"/>
          <circle class="s9-nec-peak" cx="286" cy="106" r="3"/>
        </g>
      </svg>`;
  };

  const wireRow = (idx, feed, a, b) => `
    <tr>
      <td data-label="序号"><span class="s9-nec-rowid">W${idx}</span>${feed ? '<span class="s9-nec-feed-tag">馈电</span>' : ''}</td>
      <td data-label="起点 X">${cell(a[0], `第 ${idx} 根导线起点 X`)}</td>
      <td data-label="起点 Y">${cell(a[1], `第 ${idx} 根导线起点 Y`)}</td>
      <td data-label="起点 Z">${cell(a[2], `第 ${idx} 根导线起点 Z`)}</td>
      <td data-label="终点 X">${cell(b[0], `第 ${idx} 根导线终点 X`)}</td>
      <td data-label="终点 Y">${cell(b[1], `第 ${idx} 根导线终点 Y`)}</td>
      <td data-label="终点 Z">${cell(b[2], `第 ${idx} 根导线终点 Z`)}</td>
      <td data-label="半径 mm">${cell('2.00', `第 ${idx} 根导线半径`)}</td>
      <td data-label="分段">${cell('20', `第 ${idx} 根导线分段`)}</td>
      <td data-label="操作">${F.btn('×', { xs: true, icon: true, noArrow: true, extra: `aria-label="删除第 ${idx} 根导线"` })}</td>
    </tr>`;

  const statusBar = `
    <div class="s9-nec-status" data-nec-state="solved" role="status" aria-live="polite">
      <div class="s9-nec-status-model">
        <span class="s9-nec-state"><i></i>已求解</span>
        <strong>三单元八木</strong>
        <span class="s9-mono">14.100 MHz · 10.100 m · 理想导体地面 · 铜</span>
      </div>
      <div class="s9-nec-glance">
        ${glance('阻抗 Z', '35.0 + j8.0', 'Ω')}
        ${glance('SWR 50Ω', '1.50', '')}
        ${glance('最大增益', '9.80', 'dBi')}
        ${glance('前后比', '18.4', 'dB')}
        ${glance('效率', '98.1', '%')}
        ${glance('最大仰角', '22', '°')}
      </div>
      <div class="s9-nec-glance-empty">— · 参数无法求解</div>
      <nav class="s9-nec-jump" aria-label="页内跳转">
        <a class="s9-chip" href="#nec-readout">方向图</a>
        <a class="s9-chip" href="#nec-sweep">扫频</a>
        <a class="s9-chip" href="#nec-nvis">NVIS</a>
        <a class="s9-chip" href="#nec-direction">方向增益</a>
      </nav>
    </div>`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-nec-page">
    <header class="s9-nec-head">
      <div class="s9-nec-eyebrow"><span>TOOL / NEC</span><span>·</span><span>矩量法 · 本地计算 · 离线可用</span></div>
      <div class="s9-nec-title-row">
        <div>
          <h2 class="s9-nec-title">天线矩量法求解</h2>
          <p class="s9-nec-lede">按矩量法（混合位积分方程 + 三角基 + Galerkin）求解线天线的馈电阻抗、驻波比、增益与方向图：几何参数改一下就能看到方向图和前后比怎么变。全部在浏览器本地计算，不联网。</p>
        </div>
        <div class="s9-nec-head-tags">
          ${tag('/NEC', 'accent')}
          ${tag('SIG · TOOLS')}
          <span class="s9-nec-solve" data-nec-state="solved"><i></i><span>已求解</span></span>
        </div>
      </div>
    </header>

    ${statusBar}

    <div class="s9-nec-bench">
      <section class="s9-nec-col s9-nec-col--model" aria-label="建模·几何">
        ${secHead('A / GEOMETRY', '建模 · 几何', '预设 → 参数 → 画布 → 表格')}
        ${F.panel('预设与主参数', 'PRESET / PARAM', `
          ${chipRow('预设结构', ['水平偶极', '垂直（λ/4）', '两单元八木', '三单元八木', '倒 V'], 3)}
          <div class="s9-nec-fields">
            ${field('nec-freq', '中心频率', 'MHz', '14.100')}
            ${field('nec-len', '主尺寸', 'm', '10.100')}
            ${field('nec-spacing', '单元间距', 'm', '3.100')}
            ${field('nec-radius', '导线半径', 'mm', '2.00')}
          </div>
          <p class="s9-note">预设只是把导线表填好；主尺寸的含义随预设而异（振子长度 / 垂直高度 / 倒 V 总臂展）。改完坐标后可以接着逐格编辑，增删导线也行。</p>
        `)}
        ${panelAction('几何画布', '投影 Y–X · 拖拽端点 / 线身', '', `
          <div class="s9-nec-toolbar">
            <span class="s9-label">阵列方向</span>
            ${chipRow('阵列方向', ['X', 'Y', 'Z'], 0)}
            ${F.field({ id: 'nec-array-spacing', label: '间距', control: F.inputAddon({ id: 'nec-array-spacing', value: '3.100', addon: 'm', ariaLabel: '阵列间距', className: 's9-input s9-input--addon s9-nec-input-sm' }) })}
            ${F.field({ id: 'nec-array-count', label: '份数', control: F.input({ id: 'nec-array-count', value: '3', ariaLabel: '阵列份数', className: 's9-input s9-nec-input-sm' }) })}
            ${actionBtn('阵列复制')}
          </div>
          <div class="s9-nec-stage s9-nec-stage--canvas">
            ${wireCanvas()}
            <div class="s9-nec-canvas-legend" aria-hidden="true">
              <span><i class="s9-nec-legend-feed"></i>馈电点</span>
              <span><i class="s9-nec-legend-wire"></i>导线</span>
              <span><i class="s9-nec-legend-handle"></i>端点手柄</span>
            </div>
            <div class="s9-nec-canvas-scale" aria-hidden="true"><b>2 m</b><i></i></div>
          </div>
          <p class="s9-note">画布只是快捷方式：精确数值在下面的导线表里改。拖动端点改两个坐标，拖动线身整根平移；拖动期间只动图形（虚线表示还没提交），松手才重算一次。拖拽无法用键盘操作，无障碍入口是导线表。</p>
        `)}
        ${panelAction('导线几何', '3 根 · 60 段', actionBtn('添加导线'), `
          <div class="s9-nec-table-wrap s9-nec-table-wrap--wires">
            <table class="s9-nec-table s9-nec-table--wires">
              <colgroup>
                <col style="width: 56px">
                <col span="6" style="width: 64px">
                <col style="width: 54px">
                <col style="width: 48px">
                <col style="width: 44px">
              </colgroup>
              <thead>
                <tr>
                  <th rowspan="2" scope="col">#</th>
                  <th colspan="3" scope="colgroup">起点 (m)</th>
                  <th colspan="3" scope="colgroup">终点 (m)</th>
                  <th rowspan="2" scope="col">半径<br>mm</th>
                  <th rowspan="2" scope="col">分段</th>
                  <th rowspan="2" scope="col">操作</th>
                </tr>
                <tr><th scope="col">X</th><th scope="col">Y</th><th scope="col">Z</th><th scope="col">X</th><th scope="col">Y</th><th scope="col">Z</th></tr>
              </thead>
              <tbody>
                ${wireRow(1, false, ['-3.100', '-5.287', '0.000'], ['-3.100', '5.287', '0.000'])}
                ${wireRow(2, true, ['0.000', '-5.050', '0.000'], ['0.000', '5.050', '0.000'])}
                ${wireRow(3, false, ['2.108', '-4.656', '0.000'], ['2.108', '4.656', '0.000'])}
              </tbody>
            </table>
          </div>
          <p class="s9-note">序号从 1 起；馈电点在 W2 的中点（相对位置 0.5）。表格与画布共用同一份状态，改一格画布立刻跟着动。</p>
        `)}
      </section>

      <section class="s9-nec-col s9-nec-col--read" id="nec-readout" aria-label="结果·观察">
        ${secHead('B / READOUT', '结果 · 观察', '本次求解 · core::nec')}
        <div class="s9-nec-b-readouts">
          ${readoutPanel('馈电与匹配', [
            ['阻抗 Z', '35.0 + j8.0', 'Ω'],
            ['SWR（50Ω）', '1.50', ''],
            ['最大增益', '9.80', 'dBi'],
            ['前后比', '18.4', 'dB'],
            ['最大增益仰角', '22', '°'],
          ])}
          ${readoutPanel('效率与损耗', [
            ['辐射效率', '98.1', '%'],
            ['损耗', '0.08', 'dB'],
            ['方向性系数', '9.90', 'dBi'],
          ])}
          ${readoutPanel('模型规模', [
            ['波长', '21.26', 'm'],
            ['电长度', '0.475', 'λ'],
            ['分段', '60', ''],
            ['未知量', '60', ''],
          ])}
        </div>
        ${F.panel('方位面方向图', '最大增益仰角 22° · 0° = +X', `
          <div class="s9-nec-chart" tabindex="0" role="region" aria-label="方位面方向图">${polarChart()}</div>
          <div class="s9-nec-samples s9-nec-samples--8">
            ${[['0°', '9.8'], ['45°', '6.2'], ['90°', '−3.1'], ['135°', '−12.4'], ['180°', '−8.6'], ['225°', '−12.4'], ['270°', '−3.1'], ['315°', '6.2']].map(([a, v], i) =>
              `<div class="s9-nec-sample-cell${i === 0 ? ' is-peak' : ''}"><span class="s9-label">${a}</span><b>${v}</b><i>dBi</i></div>`).join('')}
          </div>
        `)}
        ${F.panel('仰角面方向图', '0° 水平 · 地面：理想导体', `
          <div class="s9-nec-chart" tabindex="0" role="region" aria-label="仰角面方向图">${elevationChart()}</div>
          <div class="s9-nec-samples s9-nec-samples--6">
            ${[['0°', '−14.0'], ['15°', '−2.0'], ['30°', '−1.0'], ['45°', '−6.0'], ['60°', '−14.4'], ['90°', '−30.0']].map(([a, v], i) =>
              `<div class="s9-nec-sample-cell${i === 2 ? ' is-peak' : ''}"><span class="s9-label">${a}</span><b>${v}</b><i>dBi</i></div>`).join('')}
          </div>
        `)}
        ${F.panel('三维方向图', 'WEBGL2 · 拖拽旋转', `
          <div class="s9-nec-stage s9-nec-stage--3d">
            ${pattern3d()}
            <div class="s9-nec-3d-angles"><span>YAW <b>−24°</b></span><span>PITCH <b>−18°</b></span></div>
            <div class="s9-nec-3d-hint">按住拖动可旋转视角</div>
          </div>
          <p class="s9-note">半径按场强（dB 折算成幅度）缩放，所以凹陷就是方向图的零点。无解时舞台隐藏，不卸载渲染器。</p>
        `)}
        <div class="s9-nec-alerts">
          <div class="s9-nec-alert s9-nec-alert--gold"><strong>精度提示</strong><span>方向图、增益、前后比、谐振长度与镜像关系已对齐教科书；阻抗绝对值有约 10% 的系统偏差（天线越短偏差越大），请把阻抗与驻波比当作趋势参考。</span></div>
          <div class="s9-nec-alert s9-nec-alert--blue"><strong>模型假设</strong><span>导线按理想细线处理；地面为镜像法；不含导线损耗与有耗地面；只算单个频率点。</span></div>
        </div>
      </section>

      <section class="s9-nec-col s9-nec-col--env" aria-label="建模·环境与工具">
        ${secHead('C / ENVIRONMENT', '建模 · 环境与工具', '负载 / 地面 / 馈线 / 向导 / 文本')}
        <div class="s9-nec-c-grid">
          ${panelAction('集总负载', '0 行 · 串联 R–L–C', actionBtn('添加负载'), `
            <div class="s9-nec-empty">
              <span class="s9-label">NO LOAD</span>
              <strong>还没有负载</strong>
              <p class="s9-note">加感线圈、陷波器、终端电阻都在这里添加。</p>
              ${actionBtn('添加负载')}
            </div>
            <p class="s9-note">负载串在指定导线的相对位置（0 = 起点，1 = 终点）；解析失败的行不参与求解。</p>
          `)}
          ${F.panel('地面与材质', 'GROUND / MATERIAL', `
            <div class="s9-nec-field-row">
              <span class="s9-label">地面模型</span>
              ${chipRow('地面模型', ['自由空间', '理想导体地面', '有耗地面'], 1)}
            </div>
            <div class="s9-nec-fields s9-nec-fields--2">
              ${field('nec-eps', '相对介电常数 εr', '', '13.0')}
              ${field('nec-sigma', '电导率 σ', 'S/m', '0.005')}
            </div>
            <div class="s9-nec-field-row">
              <span class="s9-label">导线材质</span>
              ${chipRow('导线材质', ['理想导体', '铜 Cu', '铝 Al', '黄铜'], 1)}
            </div>
            <p class="s9-note">损耗按圆导线的集肤效应表面电阻折算；有耗地面用 Fresnel 反射系数折减镜像。效率 = 辐射功率 / 馈电功率，增益 = 方向性系数 − 损耗。</p>
          `)}
        </div>
        ${panelAction('传输线 TL', '0 段', actionBtn('添加传输线'), `
          <div class="s9-nec-empty s9-nec-empty--row">
            <div>
              <span class="s9-label">NO FEEDER</span>
              <strong>还没有传输线</strong>
              <p class="s9-note">把一段无耗馈线接在两个断口之间；端口用「第几根导线 + 相对位置」指定。</p>
            </div>
            ${actionBtn('添加传输线')}
          </div>
          <details class="s9-nec-details">
            <summary>${F.iconSvg('chevron', { className: 's9-ico-inline' })}说明 · 端口 / 交叉线 / λ/2 线</summary>
            <p>线长按米给，速度因子同轴线约 0.66–0.8。Z0 取负号是交叉线（180° 反相，对数周期天线相邻振子的接法）。落在同一段上的端口与激励源是并联的（源接在线的输入端）。注意 λ/2 线并不等价于导线（它把电压反相、电流同相），只有零长线等价于导线。</p>
          </details>
        `)}
        ${F.panel('Yagi 设计向导', '坐标下降 · 约 40 次求解', `
          <div class="s9-nec-toolbar">
            <span class="s9-label">单元数</span>
            ${chipRow('单元数', ['2', '3', '4', '5'], 1)}
            ${actionBtn('开始设计')}
            <span class="s9-nec-ok">已加载到导线表</span>
            ${sampleTag}
          </div>
          <div class="s9-nec-table-wrap">
            <table class="s9-nec-table s9-nec-table--design">
              <thead><tr><th scope="col">#</th><th scope="col">单元</th><th scope="col">长度 m (λ)</th><th scope="col">与前一个间距 m (λ)</th></tr></thead>
              <tbody>
                <tr><td>1</td><td>反射器</td><td>10.574 (0.497λ)</td><td>—</td></tr>
                <tr><td>2</td><td>有源振子</td><td>10.100 (0.475λ)</td><td>3.100 (0.146λ)</td></tr>
                <tr><td>3</td><td>引向器 1</td><td>9.312 (0.438λ)</td><td>2.108 (0.099λ)</td></tr>
              </tbody>
            </table>
          </div>
          <div class="s9-nec-readouts s9-nec-readouts--4" data-source="core::nec · YagiDesign">
            ${F.readout('增益', '9.80', 'dBi')}
            ${F.readout('前后比', '18.4', 'dB')}
            ${F.readout('SWR', '1.50', '')}
            ${F.readout('评估', '41', '次')}
          </div>
          <p class="s9-note">向导用本页求解器跑坐标下降，目标是「增益 + 0.08 × 前后比 − 0.6 × 超出 3 的驻波比惩罚」。给出的数都是设计完成后实测的，加载到导线表后能复现。</p>
        `)}
        ${panelAction('导入 / 导出 .nec', 'GW / GE / GN / LD / EX / TL / FR', actionBtn('展开'), `
          <p class="s9-note">粘贴 <code>.nec</code> 文本导入，或把当前几何导出到文本框；支持 GW / GE / GN / LD / EX / TL / FR，RP 等其它卡片会被列出但不生效。</p>
        `)}
      </section>
    </div>

    <section class="s9-nec-analysis" aria-label="分析">
      ${secHead('D / ANALYSIS', '分析', '跨频段与场景 · 示意样本')}
      <div class="s9-nec-analysis-grid">
        ${panelAction('频带扫描（SWR 曲线）', 'MHz · 展开时才计算', actionBtn('收起'), `
          <div class="s9-nec-toolbar">
            ${F.field({ id: 'nec-sweep-span', label: '扫描范围 ±%', control: F.input({ id: 'nec-sweep-span', value: '10', ariaLabel: '扫描范围百分比', className: 's9-input s9-nec-input-sm' }) })}
            <span class="s9-label">频点数</span>
            ${chipRow('频点数', ['11', '21', '41'], 1)}
          </div>
          <div class="s9-nec-chart" tabindex="0" role="region" aria-label="频带扫描曲线">${sweepChart()}</div>
          <p class="s9-nec-scroll-hint">← 横向滚动查看完整曲线 →</p>
          <div class="s9-nec-readouts s9-nec-readouts--2" data-source="core::nec · SweepPoint">
            ${F.readout('中心频率 SWR', '1.50', '')}
            ${F.readout('最低 SWR', '1.42 @ 13.98 MHz', '')}
          </div>
          <div class="s9-nec-readouts s9-nec-readouts--2" data-source="core::nec · 带宽扫描">
            ${F.readout('SWR ≤ 2.0 带宽', '13.92 – 14.31 MHz', '')}
            ${F.readout('相对带宽', '390 kHz · 2.8', '%')}
          </div>
          <p class="s9-note">每个频点都重新求解一次阻抗（不算方向图）。带宽先粗扫定位、再二分收紧两侧边界，边界处 SWR 收敛到 2.0；模型假设与上方一致。</p>
        `, 'id="nec-sweep"')}
        <div id="nec-nvis">${F.panel('NVIS 仰角-距离覆盖', '单跳 · 平地近似', `
          <div class="s9-nec-toolbar">
            ${F.field({ id: 'nec-nvis-layer', label: '电离层虚高 km', control: F.input({ id: 'nec-nvis-layer', value: '300', ariaLabel: '电离层虚高', className: 's9-input s9-nec-input-sm' }) })}
            ${F.field({ id: 'nec-nvis-max', label: '最大距离 km', control: F.input({ id: 'nec-nvis-max', value: '2000', ariaLabel: '最大距离', className: 's9-input s9-nec-input-sm' }) })}
          </div>
          <div class="s9-nec-chart" tabindex="0" role="region" aria-label="NVIS 仰角距离覆盖图">${nvisChart()}</div>
          <p class="s9-nec-scroll-hint">← 横向滚动查看完整曲线 →</p>
          <div class="s9-nec-readouts s9-nec-readouts--2" data-source="core::nec · CoveragePoint">
            ${F.readout('主瓣落点', '960', 'km')}
            ${F.readout('主瓣仰角', '22', '°')}
          </div>
          <div class="s9-nec-alert s9-nec-alert--gold"><strong>仰角偏低</strong><span>22° 不是 NVIS 天线：NVIS 要把主瓣抬到 60° 以上 —— 把架高压到 0.1–0.25λ 试试。</span></div>
          <p class="s9-note">只含几何与天线增益：d = 2h·cot Δ（平地近似、单跳），不含电离层吸收、MUF/LUF 与地反射损耗。</p>
        `)}</div>
      </div>
      ${panelAction('方向增益（对比 DXCC 实体）', '只算天线本身', actionBtn('收起'), `
        <div class="s9-nec-toolbar">
          ${F.field({ id: 'nec-grid', label: '本台网格（Maidenhead）', control: F.input({ id: 'nec-grid', value: 'OM89', ariaLabel: '本台网格' }) })}
          ${actionBtn('从站信息重新读取')}
          <span class="s9-label">取值口径</span>
          ${chipRow('取值口径', ['最佳仰角', '水平面切面'], 0)}
        </div>
        <p class="s9-note">只算天线本身（含当前地面模型与效率）；未计传播、噪声、功率与对方天线。方位按模型的摆位换算（+X 指东、+Y 指北）。</p>
        <div class="s9-nec-table-wrap s9-nec-table-wrap--scroll" tabindex="0" role="region" aria-label="方向增益表">
          <table class="s9-nec-table s9-nec-table--dir">
            <thead><tr><th scope="col">实体</th><th scope="col">指向方位</th><th scope="col">大圆距离</th><th scope="col">该方向增益</th><th scope="col">相对峰值</th></tr></thead>
            <tbody>
              ${[
                ['日本 JA', '96°', '2,100 km', '9.4 dBi', '−0.4 dB'],
                ['俄罗斯 UA0', '25°', '3,400 km', '8.9 dBi', '−0.9 dB'],
                ['中国 BY', '210°', '1,800 km', '8.6 dBi', '−1.2 dB'],
                ['韩国 HL', '110°', '1,000 km', '8.2 dBi', '−1.6 dB'],
                ['德国 DL', '320°', '7,800 km', '7.4 dBi', '−2.4 dB'],
                ['澳大利亚 VK', '160°', '8,900 km', '6.9 dBi', '−2.9 dB'],
                ['美国 W', '34°', '11,000 km', '6.2 dBi', '−3.6 dB'],
                ['巴西 PY', '210°', '17,600 km', '5.4 dBi', '−4.4 dB'],
              ].map((r) => `<tr>${r.map((c, i) => `<td class="${i === 0 ? '' : 's9-nec-num'}">${c}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      `, 'id="nec-direction"')}
    </section>

    <section class="s9-nec-archive" id="nec-archive" aria-label="设计存档">
      ${secHead('E / ARCHIVE', '工具架 · 存档', '保存 / 载回 / 两份并排')}
      ${F.panel('设计存档', '本机 · 随数据备份导出', `
        <div class="s9-nec-save">
          ${F.field({ id: 'nec-archive-name', label: '存档名称', control: F.input({ id: 'nec-archive-name', placeholder: '例如：20m 三单元八木', ariaLabel: '存档名称' }) })}
          ${F.btn('保存当前设计', { variant: 'accent', noArrow: true })}
        </div>
        <p class="s9-note">把当前模型（几何、负载、地面、材质、传输线与馈电点）按名字存在本机浏览器里，之后一键载回；同名保存即覆盖。</p>
        <ul class="s9-nec-archive-list">
          <li class="s9-nec-archive-row is-compared">
            <div class="s9-nec-archive-main">
              <strong>20m 三单元八木</strong>
              <span class="s9-label">2026-12-08 · 可载入</span>
            </div>
            <span class="s9-nec-compare-tag">对比 1</span>
            <div class="s9-nec-archive-actions">
              ${actionBtn('移出对比')}
              ${actionBtn('载入')}
              ${actionBtn('删除')}
            </div>
          </li>
          <li class="s9-nec-archive-row is-compared">
            <div class="s9-nec-archive-main">
              <strong>20m 水平偶极</strong>
              <span class="s9-label">2026-12-07 · 可载入</span>
            </div>
            <span class="s9-nec-compare-tag">对比 2</span>
            <div class="s9-nec-archive-actions">
              ${actionBtn('移出对比')}
              ${actionBtn('载入')}
              ${actionBtn('删除')}
            </div>
          </li>
        </ul>
        <p class="s9-note">选两份存档即可并排比较；两份都在本地重新求解，换选择会各重算一次。</p>
        <div class="s9-nec-alert s9-nec-alert--gold"><strong>模型不一致</strong><span>两份设计的地面模型不同，增益与前后比不能直接比较。</span></div>
        <div class="s9-nec-table-wrap" tabindex="0" role="region" aria-label="设计对比表">
          <table class="s9-nec-table s9-nec-table--compare">
            <thead><tr><th scope="col">对比项</th><th scope="col">20m 三单元八木</th><th scope="col">20m 水平偶极</th><th scope="col">差值（B − A）</th></tr></thead>
            <tbody>
              <tr><td>设计频率</td><td class="s9-nec-num">14.100 MHz</td><td class="s9-nec-num">14.100 MHz</td><td class="s9-nec-num s9-nec-muted">—</td></tr>
              <tr><td>地面模型</td><td class="s9-nec-num">理想导体</td><td class="s9-nec-num">自由空间</td><td class="s9-nec-num s9-nec-muted">—</td></tr>
              <tr><td>最大增益</td><td class="s9-nec-num">9.80 dBi</td><td class="s9-nec-num">7.96 dBi</td><td class="s9-nec-num s9-nec-delta">+1.84</td></tr>
              <tr><td>前后比</td><td class="s9-nec-num">18.4 dB</td><td class="s9-nec-num">8.8 dB</td><td class="s9-nec-num s9-nec-delta">+9.6</td></tr>
              <tr><td>驻波比（50Ω）</td><td class="s9-nec-num">1.50</td><td class="s9-nec-num">2.16</td><td class="s9-nec-num s9-nec-delta">−0.66</td></tr>
              <tr><td>辐射效率</td><td class="s9-nec-num">98.1%</td><td class="s9-nec-num">97.4%</td><td class="s9-nec-num s9-nec-delta">+0.7</td></tr>
              <tr><td>最大增益仰角</td><td class="s9-nec-num">22°</td><td class="s9-nec-num">32°</td><td class="s9-nec-num s9-nec-delta">−10</td></tr>
            </tbody>
          </table>
        </div>
      `, 'id="nec-direction"')}
    </section>

    ${F.panel('状态矩阵 / STATE MATRIX', '求解四态 · 状态灯 / 读数 / ARIA', F.table(
      ['状态', '状态灯', '读数', '文字 / ARIA'],
      [
        ['已求解', '绿', '正常', 'role=status · aria-live=polite'],
        ['输入已变更', '金', '保留上一份 · 待更新', '文字 + 金色灯'],
        ['求解中', '蓝', '保留上一份 · 60%', '扫描线 · aria-busy'],
        ['无法求解', '红', '—', 'role=alert · 参数无法求解'],
      ],
      { density: 'compact' }
    ))}

    <p class="s9-note" ${S9.attrI(6)}>说明：本板是 /nec 的页面级设计。吸顶、拖拽、250ms 防抖求解与存档交互在真实页面生效，设计板内为静态状态与示意读数；状态矩阵只作组件契约参考，不参与覆盖判定。逐项见 s9-console-page-coverage.md §6。</p>
  </div>`;
};
