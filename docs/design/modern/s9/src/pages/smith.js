/* S9 CONSOLE · s9/src/pages/smith.js · 史密斯圆图与匹配（/smith）页面级设计板
   功能基线：crates/app/src/pages/smith/{mod,chart}.rs
   + crates/core/src/smith.rs（gamma / swr_and_return_loss / l_match / series_element /
     shunt_element / network_swr / matched_bandwidth）
   + 页面内「相关工具」4 个出口；路由外壳没有追加块（/smith 不在 TOPIC_TOPS / RELATED）。
   版面：页头（身份 + 网络示意 + 三档读法）→ 4 项读数 → 01 负载落点
        → 02 L 型匹配（拓扑 / 元件 / 结果 / 带宽 / 说明）→ 03 相关工具（页尾 0 块）
        → 状态矩阵 / 版式 / 数据契约 / 族级参考。
   本板是可交互示意：拖动圆点、R / X 滑杆、拓扑、自动解、清零与频率输入都按
   core::smith 的同一套公式在浏览器现算；数值是设计板样本，不是产品预置读数。
   真实口径与差异见 docs/design/modern/s9-smith-page-redesign.md。 */

/* ---------- 静态清单 ---------- */
S9.SM_GRID_R = [0.2, 0.5, 1, 2, 5];
S9.SM_GRID_X = [-5, -2, -1, -0.5, 0.5, 1, 2, 5];

S9.SM_LINKS = [
  {
    no: '01',
    tag: 'TOOLS',
    title: '小工具 · L 型天线匹配网络（元件值计算）',
    note: '独立计算器 · 复核元件值',
    path: '/tools#antenna-matcher',
  },
  {
    no: '02',
    tag: 'TOOLS',
    title: '小工具 · 驻波比 ↔ 反射系数',
    note: '换算入口 · SWR / Γ',
    path: '/tools#swr',
  },
  {
    no: '03',
    tag: 'LAB',
    title: '波形实验室 · 滤波器响应曲线',
    note: '频率响应 · 另一类匹配问题',
    path: '/waveform-lab#filter',
  },
  {
    no: '04',
    tag: 'KNOWLEDGE',
    title: '知识库 · 匹配与馈线',
    note: '概念与馈线损耗',
    path: '/feedline',
  },
];

/* ---------- 基础数值 ---------- */
const SM_Z0 = 50;
const SM_C = 180;
const SM_R = 150;
const SM_SIZE = 360;

/* 与 crates/core/src/smith.rs 同式的浏览器实现：
   只服务设计板的即时预览，真实产品仍以 core 的返回值为准。 */
S9.smGamma = (r, x) => {
  const denom = (r + 1) * (r + 1) + x * x;
  if (denom < 1e-12) return [NaN, NaN];
  return [(r * r - 1 + x * x) / denom, 2 * x / denom];
};

S9.smSwr = (gr, gi) => {
  const mag = Math.hypot(gr, gi);
  if (!Number.isFinite(mag)) return [NaN, NaN];
  const m = Math.min(mag, 1);
  const swr = (1 + m) / Math.max(1 - m, 1e-9);
  const rl = -20 * Math.log10(Math.max(m, 1e-9));
  return [swr, rl];
};

S9.smZFromGamma = (gr, gi) => {
  const d = (1 - gr) * (1 - gr) + gi * gi;
  if (d < 1e-12) return null;
  return [(1 - gr * gr - gi * gi) / d, 2 * gi / d];
};

S9.smSeries = (z, xAdd) => [z[0], z[1] + xAdd];

S9.smShunt = (z, bAdd) => {
  const d = z[0] * z[0] + z[1] * z[1];
  if (d < 1e-12) return [0, 0];
  const g = z[0] / d;
  const b = -z[1] / d + bAdd;
  const dp = g * g + b * b;
  if (dp < 1e-12) return [0, 0];
  return [g / dp, -b / dp];
};

S9.smLM = (r, x) => {
  if (r < 1e-6) return null;
  if (r >= 1) {
    const d = r * r + x * x;
    const g = r / d;
    const b = -x / d;
    const disc = Math.sqrt(Math.max(g - g * g, 0));
    const sol = (bp) => ({ shuntFirst: true, b: bp - b, x: bp / g });
    return [sol(disc), sol(-disc)];
  }
  const disc = Math.sqrt(Math.max(r - r * r, 0));
  const sol = (xp) => ({ shuntFirst: false, b: xp / r, x: xp - x });
  return [sol(disc), sol(-disc)];
};

S9.smSeriesEl = (xNorm, freqHz, z0) => {
  const w = Math.PI * 2 * Math.max(freqHz, 1);
  if (xNorm > 0) return { l: xNorm * z0 / w * 1e6, c: null };
  if (xNorm < 0) return { l: null, c: 1 / (w * Math.abs(xNorm) * z0) * 1e12 };
  return { l: null, c: null };
};

S9.smShuntEl = (bNorm, freqHz, z0) => {
  const w = Math.PI * 2 * Math.max(freqHz, 1);
  if (bNorm > 0) return { l: null, c: bNorm / (w * z0) * 1e12 };
  if (bNorm < 0) return { l: z0 / (w * Math.abs(bNorm)) * 1e6, c: null };
  return { l: null, c: null };
};

S9.smNetworkZ = (load, xAddNorm, bAddNorm, shuntFirst) => {
  if (shuntFirst) return S9.smSeries(S9.smShunt(load, bAddNorm), xAddNorm);
  return S9.smShunt(S9.smSeries(load, xAddNorm), bAddNorm);
};

S9.smNetworkSwr = (loadOhm, seriesX, shuntB, shuntFirst, z0, k) => {
  const scale = (v) => (v >= 0 ? v * Math.max(k, 1e-9) : v / Math.max(k, 1e-9));
  const x = scale(seriesX);
  const b = scale(shuntB);
  const z = shuntFirst
    ? (() => {
      const z1 = S9.smShunt([loadOhm[0], loadOhm[1]], b);
      return [z1[0], z1[1] + x];
    })()
    : (() => {
      const z1 = [loadOhm[0], loadOhm[1] + x];
      const d = z1[0] * z1[0] + z1[1] * z1[1];
      if (d < 1e-12) return [0, 0];
      const g = z1[0] / d;
      const bb = -z1[1] / d + b;
      const dp = g * g + bb * bb;
      return dp < 1e-12 ? [0, 0] : [g / dp, -bb / dp];
    })();
  const [gr, gi] = S9.smGamma(z[0] / z0, z[1] / z0);
  return S9.smSwr(gr, gi)[0];
};

S9.smBandwidth = (loadOhm, seriesX, shuntB, shuntFirst, f0, z0, limit) => {
  const at = (k) => S9.smNetworkSwr(loadOhm, seriesX, shuntB, shuntFirst, z0, k);
  const lim = Math.max(limit, 1);
  const center = at(1);
  if (!Number.isFinite(center) || center > lim) return null;
  const loK = 0.125;
  const hiK = 8;
  const scan = 600;
  const ratio = Math.log(hiK / loK);
  const ks = Array.from({ length: scan }, (_, i) => loK * Math.exp(ratio * i / (scan - 1)));
  const inBand = ks.map((k) => at(k) <= lim);
  let start = -1;
  let best = Infinity;
  inBand.forEach((ok, i) => {
    if (!ok) return;
    const d = Math.abs(ks[i] - 1);
    if (d < best) { best = d; start = i; }
  });
  if (start < 0) return null;
  let loI = -1;
  for (let i = start; i >= 0; i -= 1) { if (!inBand[i]) { loI = i; break; } }
  let hiI = -1;
  for (let i = start; i < scan; i += 1) { if (!inBand[i]) { hiI = i; break; } }
  const refine = (inside, outside) => {
    let a = inside;
    let b = outside;
    for (let i = 0; i < 48; i += 1) {
      const mid = (a + b) / 2;
      if (at(mid) <= lim) a = mid; else b = mid;
    }
    return a;
  };
  const kLo = loI >= 0 ? refine(ks[loI + 1], ks[loI]) : loK;
  const kHi = hiI >= 0 ? refine(ks[hiI - 1], ks[hiI]) : hiK;
  return [f0 * kLo, f0 * kHi];
};

/* ---------- 采样与路径 ---------- */
S9.smResistanceCircle = (r, n = 120) => {
  const out = [];
  for (let i = 0; i <= n; i += 1) {
    const phi = Math.PI * 0.49 * (2 * i / n - 1);
    out.push(S9.smGamma(r, Math.tan(phi)));
  }
  return out;
};

S9.smReactanceArc = (x, n = 120) => {
  const out = [];
  for (let i = 0; i <= n; i += 1) {
    const frac = i / n;
    out.push(S9.smGamma(frac / Math.max(1 - frac, 1e-4), x));
  }
  return out;
};

S9.smConstantRArc = (r, from, to, n = 36) => {
  const out = [];
  for (let i = 0; i <= n; i += 1) out.push(S9.smGamma(r, from + (to - from) * i / n));
  return out;
};

S9.smConstantGArc = (g, from, to, n = 36) => S9
  .smConstantRArc(g, from, to, n)
  .map(([gr, gi]) => [-gr, -gi]);

S9.smPath = (pts) => pts
  .map(([gr, gi], i) => `${i ? 'L' : 'M'}${(SM_C + gr * SM_R).toFixed(1)} ${(SM_C - gi * SM_R).toFixed(1)}`)
  .join(' ');

S9.smTrajectory = (load, xAdd, bAdd, shuntFirst) => {
  const arcs = [];
  let finalZ;
  if (shuntFirst) {
    const d = load[0] * load[0] + load[1] * load[1];
    const g = d > 1e-12 ? load[0] / d : 0;
    const b = d > 1e-12 ? -load[1] / d : 0;
    arcs.push(S9.smConstantGArc(g, b, b + bAdd, 36));
    const z1 = S9.smShunt(load, bAdd);
    arcs.push(S9.smConstantRArc(z1[0], z1[1], z1[1] + xAdd, 36));
    finalZ = S9.smSeries(z1, xAdd);
  } else {
    arcs.push(S9.smConstantRArc(load[0], load[1], load[1] + xAdd, 36));
    const z1 = S9.smSeries(load, xAdd);
    const d = z1[0] * z1[0] + z1[1] * z1[1];
    const g = d > 1e-12 ? z1[0] / d : 0;
    const b = d > 1e-12 ? -z1[1] / d : 0;
    arcs.push(S9.smConstantGArc(g, b, b + bAdd, 36));
    finalZ = S9.smShunt(z1, bAdd);
  }
  return { arcs, finalZ };
};

/* ---------- 格式化 ---------- */
S9.smNum = (v, digits = 1) => {
  if (!Number.isFinite(v)) return '—';
  return v.toFixed(digits).replace('-', '−');
};

S9.smZ = (r, x) => `${S9.smNum(r, 1)} ${x < 0 ? '−' : '+'} j${S9.smNum(Math.abs(x), 1)} Ω`;

S9.smElement = (el) => {
  if (!el) return '—';
  if (el.l) return `L = ${S9.smNum(el.l, 3)} µH`;
  if (el.c) return `C = ${S9.smNum(el.c, 2)} pF`;
  return '—';
};

/* ---------- 状态与计算 ---------- */
S9.smState = {
  r: 100,
  x: -50,
  seriesX: 0,
  shuntB: 0,
  shuntFirst: true,
  freq: 7.1,
  dragging: false,
  auto: 'idle',
  ready: false,
};

S9.smBoot = () => {
  const s = S9.smState;
  if (s.ready) return;
  const sols = S9.smLM(s.r / SM_Z0, s.x / SM_Z0);
  if (sols) {
    const m = sols[0];
    s.shuntFirst = m.shuntFirst;
    s.seriesX = m.x * SM_Z0;
    s.shuntB = m.b / SM_Z0 * 1000;
    s.auto = 'demo';
  }
  s.ready = true;
};

S9.smCalc = () => {
  const s = S9.smState;
  const load = [s.r / SM_Z0, s.x / SM_Z0];
  const [gr, gi] = S9.smGamma(load[0], load[1]);
  const [swr, rl] = S9.smSwr(gr, gi);
  const xAdd = s.seriesX / SM_Z0;
  const bAdd = s.shuntB / 1000 * SM_Z0;
  const traj = S9.smTrajectory(load, xAdd, bAdd, s.shuntFirst);
  const [mgr, mgi] = S9.smGamma(traj.finalZ[0], traj.finalZ[1]);
  const [mswr, mrl] = S9.smSwr(mgr, mgi);
  const freqHz = s.freq * 1e6;
  const seriesEl = S9.smSeriesEl(xAdd, freqHz, SM_Z0);
  const shuntEl = S9.smShuntEl(bAdd, freqHz, SM_Z0);
  const band = S9.smBandwidth(
    [s.r, s.x],
    s.seriesX,
    s.shuntB / 1000,
    s.shuntFirst,
    freqHz,
    SM_Z0,
    2,
  );
  return {
    load, gr, gi, swr, rl, traj, mswr, mrl, seriesEl, shuntEl, band,
  };
};

/* ---------- 圆图 ---------- */
S9.smChartSvg = () => {
  const c = S9.smCalc();
  const s = S9.smState;
  const gridR = S9.SM_GRID_R.map((r) => `<path class="s9-sm-grid" d="${S9.smPath(S9.smResistanceCircle(r))}"></path>`).join('');
  const gridX = S9.SM_GRID_X.map((x) => `<path class="s9-sm-grid" d="${S9.smPath(S9.smReactanceArc(x))}"></path>`).join('');
  const arcs = c.traj.arcs.map((arc) => `<path class="s9-sm-arc" d="${S9.smPath(arc)}"></path>`).join('');
  const swrMag = Math.min(Math.hypot(c.gr, c.gi), 0.999);
  const loadX = SM_C + c.gr * SM_R;
  const loadY = SM_C - c.gi * SM_R;
  const [mgr, mgi] = S9.smGamma(c.traj.finalZ[0], c.traj.finalZ[1]);
  const matched = c.mswr < 1.15;
  return `
    <circle class="s9-sm-unit" cx="${SM_C}" cy="${SM_C}" r="${SM_R}"></circle>
    ${gridR}
    ${gridX}
    <line class="s9-sm-axis" x1="${SM_C - SM_R}" y1="${SM_C}" x2="${SM_C + SM_R}" y2="${SM_C}"></line>
    <text class="s9-sm-chart-label" x="${SM_C}" y="16" text-anchor="middle">+jX</text>
    <text class="s9-sm-chart-label" x="${SM_C}" y="352" text-anchor="middle">−jX</text>
    <text class="s9-sm-chart-label s9-sm-chart-label--soft" x="10" y="184">OPEN</text>
    <text class="s9-sm-chart-label s9-sm-chart-label--soft" x="350" y="184" text-anchor="end">Γ = 1</text>
    <text class="s9-sm-chart-label s9-sm-chart-label--soft" x="${SM_C}" y="202" text-anchor="middle">MATCH</text>
    <circle class="s9-sm-swr" cx="${SM_C}" cy="${SM_C}" r="${(swrMag * SM_R).toFixed(1)}"></circle>
    ${arcs}
    <rect class="s9-sm-matched${matched ? '' : ' s9-sm-matched--off'}" x="${(SM_C + mgr * SM_R - 4).toFixed(1)}" y="${(SM_C - mgi * SM_R - 4).toFixed(1)}" width="8" height="8"></rect>
    <circle class="s9-sm-load-halo" cx="${loadX.toFixed(1)}" cy="${loadY.toFixed(1)}" r="8"></circle>
    <circle class="s9-sm-load-dot" cx="${loadX.toFixed(1)}" cy="${loadY.toFixed(1)}" r="4.5"></circle>
    <circle class="s9-sm-chart-hit" cx="${SM_C}" cy="${SM_C}" r="${SM_R + 4}"></circle>
  `;
};

S9.smChartLabel = () => {
  const c = S9.smCalc();
  return `史密斯圆图：负载 ${S9.smZ(S9.smState.r, S9.smState.x)}，驻波比 ${S9.smNum(c.swr, 2)}；拖动改变负载阻抗`;
};

/* ---------- 绘画（局部更新，不重建整板，保住指针捕获与焦点） ---------- */
S9.smPaint = () => {
  const root = document.querySelector('.s9-sm-page');
  if (!root) return;
  const c = S9.smCalc();
  const s = S9.smState;
  const one = (key) => Array.from(root.querySelectorAll(`[data-sm-out="${key}"]`));
  const set = (key, text) => one(key).forEach((el) => { el.textContent = text; });
  const attr = (key, name, value) => one(key).forEach((el) => el.setAttribute(name, value));

  const chart = root.querySelector('[data-sm-chart]');
  if (chart) {
    chart.innerHTML = S9.smChartSvg();
    chart.setAttribute('aria-label', S9.smChartLabel());
  }

  set('z', S9.smZ(s.r, s.x));
  set('zsub', `R ${S9.smNum(s.r, 1)} Ω · X ${S9.smNum(s.x, 1)} Ω`);
  set('gmag', S9.smNum(Math.hypot(c.gr, c.gi), 3));
  set('gsub', `|Γ| = ${S9.smNum(Math.hypot(c.gr, c.gi), 3)} · ∠ ${S9.smNum(Math.atan2(c.gi, c.gr) * 180 / Math.PI, 1)}°`);
  set('swr', `${S9.smNum(c.swr, 2)} : 1`);
  set('swrsub', `回波损耗 ${S9.smNum(c.rl, 1)} dB`);
  set('rl', `${S9.smNum(c.rl, 1)} dB`);
  set('rlsub', 'Γ 已按 50 Ω 归一化');
  set('gmag2', S9.smNum(Math.hypot(c.gr, c.gi), 3));
  set('gang2', `${S9.smNum(Math.atan2(c.gi, c.gr) * 180 / Math.PI, 1)}°`);
  set('normR', S9.smNum(s.r / SM_Z0, 2));
  set('normX', S9.smNum(s.x / SM_Z0, 2));
  set('rval', `${S9.smNum(s.r, 1)} Ω`);
  set('xval', `${S9.smNum(s.x, 1)} Ω`);
  set('sval', `${S9.smNum(s.seriesX, 0)} Ω`);
  set('bval', `${S9.smNum(s.shuntB, 1)} mS`);
  set('seriesEl', S9.smElement(c.seriesEl));
  set('shuntEl', S9.smElement(c.shuntEl));
  set('mz', S9.smZ(c.traj.finalZ[0] * SM_Z0, c.traj.finalZ[1] * SM_Z0));
  set('mswr', S9.smNum(c.mswr, 3));
  set('mrl', `${S9.smNum(c.mrl, 1)} dB`);
  const matched = c.mswr < 1.1;
  set('verdict', matched ? '已匹配' : '仍需调整');
  const verdict = root.querySelector('[data-sm-verdict]');
  if (verdict) verdict.dataset.tone = matched ? 'green' : 'gold';

  const drag = root.querySelector('[data-sm-drag]');
  if (drag) drag.textContent = s.dragging ? '拖动中…' : '拖动圆点改变负载阻抗';

  const autoHint = root.querySelector('[data-sm-auto-hint]');
  if (autoHint) {
    autoHint.textContent = s.auto === 'short'
      ? '近似短路 · 无 L 型解'
      : s.auto === 'drag'
        ? '拖动定位 · 元件不变'
        : s.auto === 'manual'
          ? '手动拓扑 · 元件自调'
          : s.auto === 'clear'
            ? '元件已清零'
            : '自动解 · 取第一组';
    autoHint.dataset.tone = s.auto === 'short' ? 'gold' : '';
  }

  // 滑杆：值同步 + 填充百分比（R 用对数刻度，其余线性）
  const ranges = {
    r: { value: Math.log10(Math.max(s.r, 1)), fill: Math.log10(Math.max(s.r, 1)) / 3.7 * 100, text: `${S9.smNum(s.r, 1)} 欧` },
    x: { value: s.x, fill: (s.x + 500) / 1000 * 100, text: `${S9.smNum(s.x, 1)} 欧` },
    series: { value: s.seriesX, fill: (s.seriesX + 500) / 1000 * 100, text: `${S9.smNum(s.seriesX, 0)} 欧` },
    shunt: { value: s.shuntB, fill: (s.shuntB + 40) / 80 * 100, text: `${S9.smNum(s.shuntB, 1)} 毫西` },
  };
  Object.entries(ranges).forEach(([key, v]) => {
    const input = root.querySelector(`[data-sm-range="${key}"]`);
    if (!input) return;
    if (document.activeElement !== input) input.value = String(v.value);
    input.style.setProperty('--fill', `${Math.min(100, Math.max(0, v.fill))}%`);
    input.setAttribute('aria-valuetext', v.text);
  });

  const freq = root.querySelector('[data-sm-freq]');
  if (freq && document.activeElement !== freq) freq.value = String(s.freq);

  Array.from(root.querySelectorAll('[data-sm-topo]')).forEach((btn) => {
    const on = (btn.dataset.first === '1') === s.shuntFirst;
    btn.dataset.on = on ? '1' : '0';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  Array.from(root.querySelectorAll('[data-sm-lane]')).forEach((lane) => {
    const on = (lane.dataset.first === '1') === s.shuntFirst;
    lane.dataset.on = on ? '1' : '0';
  });

  const band = root.querySelector('[data-sm-band]');
  if (band) {
    if (c.band) {
      band.dataset.empty = '0';
      const rel = (c.band[1] - c.band[0]) / (s.freq * 1e6) * 100;
      set('bwlo', `${S9.smNum(c.band[0] / 1e6, 3)} MHz`);
      set('bwmid', `${S9.smNum(s.freq, 3)} MHz`);
      set('bwhi', `${S9.smNum(c.band[1] / 1e6, 3)} MHz`);
      set('bwspan', `${S9.smNum((c.band[1] - c.band[0]) / 1e3, 0)} kHz`);
      set('bwrel', `${S9.smNum(rel, 1)} %`);
      const win = band.querySelector('[data-sm-band-window]');
      if (win) win.style.width = `${Math.min(100, Math.max(2, rel))}%`;
    } else {
      band.dataset.empty = '1';
      const win = band.querySelector('[data-sm-band-window]');
      if (win) win.style.width = '0%';
      set('bwlo', '—');
      set('bwmid', `${S9.smNum(s.freq, 3)} MHz`);
      set('bwhi', '—');
      set('bwspan', '—');
      set('bwrel', '—');
    }
  }

  Array.from(root.querySelectorAll('[data-sm-freq-note]')).forEach((el) => {
    el.textContent = `换算频率 ${S9.smNum(s.freq, 1)} MHz · 只影响元件值`;
  });
};

/* ---------- 指针 / 输入 ---------- */
S9.smSetFromPoint = (svg, clientX, clientY) => {
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const x = (clientX - rect.left) / rect.width * SM_SIZE;
  const y = (clientY - rect.top) / rect.height * SM_SIZE;
  let gr = (x - SM_C) / SM_R;
  let gi = -(y - SM_C) / SM_R;
  const mag = Math.hypot(gr, gi);
  if (mag > 0.995) {
    gr *= 0.995 / mag;
    gi *= 0.995 / mag;
  }
  const z = S9.smZFromGamma(gr, gi);
  if (!z) return;
  const s = S9.smState;
  s.r = Math.min(5000, Math.max(1, z[0] * SM_Z0));
  s.x = Math.min(500, Math.max(-500, z[1] * SM_Z0));
  s.auto = 'drag';
  S9.smPaint();
};

S9.smSetFromRange = (el) => {
  const s = S9.smState;
  const key = el.dataset.smRange;
  const v = Number(el.value);
  if (!Number.isFinite(v)) return;
  if (key === 'r') s.r = Math.pow(10, v);
  else if (key === 'x') s.x = v;
  else if (key === 'series') s.seriesX = v;
  else if (key === 'shunt') s.shuntB = v;
  s.auto = 'manual';
  S9.smPaint();
};

S9.smSetFreq = (el) => {
  const v = Number(el.value);
  if (!Number.isFinite(v) || v <= 0) return;
  S9.smState.freq = Math.min(6000, Math.max(0.1, v));
  S9.smPaint();
};

S9.smTopology = (shuntFirst) => {
  S9.smState.shuntFirst = !!shuntFirst;
  S9.smState.auto = 'manual';
  S9.smPaint();
};

S9.smAuto = () => {
  const s = S9.smState;
  const sols = S9.smLM(s.r / SM_Z0, s.x / SM_Z0);
  if (!sols) {
    s.auto = 'short';
    S9.smPaint();
    return;
  }
  const m = sols[0];
  s.shuntFirst = m.shuntFirst;
  s.seriesX = m.x * SM_Z0;
  s.shuntB = m.b / SM_Z0 * 1000;
  s.auto = 'auto';
  S9.smPaint();
};

S9.smClear = () => {
  S9.smState.seriesX = 0;
  S9.smState.shuntB = 0;
  S9.smState.auto = 'clear';
  S9.smPaint();
};

/* ---------- 页面 ---------- */
S9.B.smith = () => {
  S9.smBoot();
  const c = S9.smCalc();
  const s = S9.smState;
  const contract = S9.routeDataContract('/smith', 'toolCalc');
  const band = c.band;
  const rel = band ? (band[1] - band[0]) / (s.freq * 1e6) * 100 : 0;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-sm-head" ${S9.attrI(1)}>
    <div class="s9-sm-head-main">
      <span class="s9-sm-kicker s9-mono">TOOLS / SMITH</span>
      <div class="s9-sm-title-row">
        <h2 class="s9-h s9-sm-title">史密斯圆图与匹配</h2>
        <span class="s9-sm-title-en s9-mono">SMITH CHART &amp; MATCH</span>
        <span class="s9-sm-count s9-mono">50 Ω · 2 元件 · 2 轨迹 · 4 读数</span>
      </div>
      <p class="s9-sm-sub">拖动定位负载阻抗 · 串联 / 并联元件轨迹 · L 型匹配网络求解</p>
      <p class="s9-sm-intro">一颗圆点就是负载：串联元件沿等电阻圆走，并联元件沿等电导圆走，两颗元件足以把任意阻抗推向圆心。自动 L 型给出第一组解，最后读 SWR ≤ 2.0 的连续带宽。所有读数在浏览器里现算，不读仪器，也不保存设计。</p>
      <div class="s9-sm-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-sm-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>落点</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>配元件</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>读带宽</span>
      </div>
      <div class="s9-sm-index" role="list" aria-label="四项负载读数">
        <span role="listitem"><b class="s9-mono">Z</b>负载阻抗</span>
        <span role="listitem"><b class="s9-mono">Γ</b>反射系数</span>
        <span role="listitem"><b class="s9-mono">SWR</b>驻波比</span>
        <span role="listitem"><b class="s9-mono">RL</b>回波损耗</span>
      </div>
      <p class="s9-sm-scope"><span class="s9-mono">SCOPE</span>单频点匹配 · 不读仪器 / 不扫频 / 不落盘；带宽按理想元件假设，负载视为与频率无关。</p>
    </div>
    <div class="s9-sm-head-side">
      <div class="s9-sm-tags">${F.tag('LOCAL · 本地计算', { tone: 'accent' })}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('DEMO · 交互样本')}</div>
      <div class="s9-sm-topo-figure">
        <div class="s9-sm-topo-head"><span>L 型网络 / TOPOLOGY</span><span class="s9-mono">Z0 = 50 Ω</span></div>
        <div class="s9-sm-topo-lane" data-sm-lane="1" data-first="0" role="img" aria-label="先串后并：源端经串联元件，再在负载侧并联元件，最后到负载">
          <span class="s9-sm-topo-lane-label s9-mono">SERIES → SHUNT</span>
          <svg viewBox="0 0 320 64" fill="none" aria-hidden="true">
            <text class="s9-sm-fg-label" x="4" y="34">TX</text>
            <line class="s9-sm-fg-line" x1="30" y1="28" x2="86" y2="28"></line>
            <rect class="s9-sm-fg-el" x="86" y="20" width="28" height="16"></rect>
            <text class="s9-sm-fg-label" x="100" y="50" text-anchor="middle">X</text>
            <line class="s9-sm-fg-line" x1="114" y1="28" x2="190" y2="28"></line>
            <circle class="s9-sm-fg-node" cx="190" cy="28" r="2.6"></circle>
            <line class="s9-sm-fg-line" x1="190" y1="28" x2="190" y2="44"></line>
            <rect class="s9-sm-fg-el" x="176" y="44" width="28" height="10"></rect>
            <line class="s9-sm-fg-line" x1="190" y1="54" x2="190" y2="56"></line>
            <path class="s9-sm-fg-ground" d="M182 56h16 M185 60h10 M188 64h4"></path>
            <text class="s9-sm-fg-label" x="214" y="52">B</text>
            <line class="s9-sm-fg-line" x1="190" y1="28" x2="268" y2="28"></line>
            <rect class="s9-sm-fg-load" x="268" y="18" width="28" height="20"></rect>
            <text class="s9-sm-fg-label" x="282" y="50" text-anchor="middle">Z_L</text>
          </svg>
        </div>
        <div class="s9-sm-topo-lane" data-sm-lane="0" data-first="1" role="img" aria-label="先并后串：源端先并联元件，再经串联元件到负载">
          <span class="s9-sm-topo-lane-label s9-mono">SHUNT → SERIES</span>
          <svg viewBox="0 0 320 64" fill="none" aria-hidden="true">
            <text class="s9-sm-fg-label" x="4" y="34">TX</text>
            <line class="s9-sm-fg-line" x1="30" y1="28" x2="94" y2="28"></line>
            <circle class="s9-sm-fg-node" cx="94" cy="28" r="2.6"></circle>
            <line class="s9-sm-fg-line" x1="94" y1="28" x2="94" y2="44"></line>
            <rect class="s9-sm-fg-el" x="80" y="44" width="28" height="10"></rect>
            <line class="s9-sm-fg-line" x1="94" y1="54" x2="94" y2="56"></line>
            <path class="s9-sm-fg-ground" d="M86 56h16 M89 60h10 M92 64h4"></path>
            <text class="s9-sm-fg-label" x="118" y="52">B</text>
            <line class="s9-sm-fg-line" x1="94" y1="28" x2="170" y2="28"></line>
            <rect class="s9-sm-fg-el" x="170" y="20" width="28" height="16"></rect>
            <text class="s9-sm-fg-label" x="184" y="50" text-anchor="middle">X</text>
            <line class="s9-sm-fg-line" x1="198" y1="28" x2="268" y2="28"></line>
            <rect class="s9-sm-fg-load" x="268" y="18" width="28" height="20"></rect>
            <text class="s9-sm-fg-label" x="282" y="50" text-anchor="middle">Z_L</text>
          </svg>
        </div>
        <p class="s9-sm-figure-note">两种顺序各画一条：高阻侧自动取「先并后串」，低阻侧取「先串后并」；板上初始态为自动匹配后的示例。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-sm-readout" role="list" aria-label="负载与匹配读数" ${S9.attrI(2)}>
    <div class="s9-sm-cell" data-tone="blue" role="listitem">
      <span class="s9-sm-cell-label s9-mono">LOAD Z</span>
      <b class="s9-sm-cell-value" data-sm-out="z">${S9.smZ(s.r, s.x)}</b>
      <span class="s9-sm-cell-sub" data-sm-out="zsub">R ${S9.smNum(s.r, 1)} Ω · X ${S9.smNum(s.x, 1)} Ω</span>
    </div>
    <div class="s9-sm-cell" data-tone="accent" role="listitem">
      <span class="s9-sm-cell-label s9-mono">REFLECTION Γ</span>
      <b class="s9-sm-cell-value" data-sm-out="gmag">${S9.smNum(Math.hypot(c.gr, c.gi), 3)}</b>
      <span class="s9-sm-cell-sub" data-sm-out="gsub">|Γ| = ${S9.smNum(Math.hypot(c.gr, c.gi), 3)} · ∠ ${S9.smNum(Math.atan2(c.gi, c.gr) * 180 / Math.PI, 1)}°</span>
    </div>
    <div class="s9-sm-cell" data-tone="green" role="listitem">
      <span class="s9-sm-cell-label s9-mono">SWR</span>
      <b class="s9-sm-cell-value" data-sm-out="swr">${S9.smNum(c.swr, 2)} : 1</b>
      <span class="s9-sm-cell-sub" data-sm-out="swrsub">回波损耗 ${S9.smNum(c.rl, 1)} dB</span>
    </div>
    <div class="s9-sm-cell" data-tone="gold" role="listitem">
      <span class="s9-sm-cell-label s9-mono">RETURN LOSS</span>
      <b class="s9-sm-cell-value" data-sm-out="rl">${S9.smNum(c.rl, 1)} dB</b>
      <span class="s9-sm-cell-sub" data-sm-out="rlsub">Γ 已按 50 Ω 归一化</span>
    </div>
  </div>`;

  /* ---------- 01 负载落点 ---------- */
  const load = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sm-load-h">负载落点：可拖史密斯圆图与 R / X 滑杆</h3>
    <div class="s9-sm-load-body">
      <div class="s9-sm-chart-card">
        <div class="s9-sm-chart-head">
          <span class="s9-mono">SMITH CHART</span>
          <span class="s9-mono">50 Ω</span>
          <span data-sm-drag>拖动圆点改变负载阻抗</span>
        </div>
        <div class="s9-sm-chart-wrap">
          <svg class="s9-sm-chart-svg" data-sm-chart viewBox="0 0 360 360" role="img" aria-label="${S9.smChartLabel()}">${S9.smChartSvg()}</svg>
        </div>
        <div class="s9-sm-legend" role="list" aria-label="圆图图例">
          <span role="listitem" data-kind="load"><i></i>负载点 · 可拖</span>
          <span role="listitem" data-kind="match"><i></i>匹配后落点</span>
          <span role="listitem" data-kind="arc"><i></i>元件轨迹</span>
          <span role="listitem" data-kind="swr"><i></i>等驻波圆</span>
        </div>
        <p class="s9-sm-chart-note">圆图以 50Ω 归一化：圆心是完全匹配，上半圆为感性（+jX），下半圆为容性（−jX）。圆点即负载阻抗，可直接拖动；蓝线是匹配元件把阻抗「推」向圆心的轨迹 —— 串联元件沿等电阻圆走，并联元件沿等电导圆走。</p>
      </div>
      <div class="s9-sm-load-side">
        <label class="s9-sm-slider-field" for="sm-r">
          <span class="s9-sm-slider-head"><span>负载电阻 R <i>Ω · 对数刻度</i></span><b class="s9-mono" data-sm-out="rval">${S9.smNum(s.r, 1)} Ω</b></span>
          ${F.input({ id: 'sm-r', className: 's9-sm-range', type: 'range', value: Math.log10(Math.max(s.r, 1)).toFixed(3), ariaLabel: '负载电阻', extra: `min="0" max="3.7" step="0.01" data-sm-range="r" aria-valuetext="${S9.smNum(s.r, 1)} 欧"` })}
          <span class="s9-sm-range-scale s9-mono" aria-hidden="true"><span>1 Ω</span><span>50</span><span>500</span><span>5 kΩ</span></span>
        </label>
        <label class="s9-sm-slider-field" for="sm-x">
          <span class="s9-sm-slider-head"><span>负载电抗 X <i>Ω · 感性为正</i></span><b class="s9-mono" data-sm-out="xval">${S9.smNum(s.x, 1)} Ω</b></span>
          ${F.input({ id: 'sm-x', className: 's9-sm-range', type: 'range', value: s.x, ariaLabel: '负载电抗', extra: `min="-500" max="500" step="1" data-sm-range="x" aria-valuetext="${S9.smNum(s.x, 1)} 欧"` })}
          <span class="s9-sm-range-scale s9-mono" aria-hidden="true"><span>−500</span><span>0</span><span>+500</span></span>
        </label>
        <div class="s9-sm-coord" role="list" aria-label="归一化坐标与反射系数">
          <span role="listitem"><i>归一化 r</i><b class="s9-mono" data-sm-out="normR">${S9.smNum(s.r / SM_Z0, 2)}</b></span>
          <span role="listitem"><i>归一化 x</i><b class="s9-mono" data-sm-out="normX">${S9.smNum(s.x / SM_Z0, 2)}</b></span>
          <span role="listitem"><i>|Γ|</i><b class="s9-mono" data-sm-out="gmag2">${S9.smNum(Math.hypot(c.gr, c.gi), 3)}</b></span>
          <span role="listitem"><i>∠Γ</i><b class="s9-mono" data-sm-out="gang2">${S9.smNum(Math.atan2(c.gi, c.gr) * 180 / Math.PI, 1)}°</b></span>
        </div>
        <div class="s9-sm-guide" role="list" aria-label="圆图读法">
          <span class="s9-sm-guide-label s9-mono" aria-hidden="true">READ</span>
          <span role="listitem" data-tone="blue"><b>串联</b>沿等电阻圆滑动</span>
          <span role="listitem" data-tone="accent"><b>并联</b>沿等电导圆滑动</span>
          <span role="listitem" data-tone="green"><b>键盘</b>用 R / X 滑杆代替拖动</span>
        </div>
      </div>
    </div>
  `, { className: 's9-sm-load', attrs: `aria-labelledby="sm-load-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 负载落点 / LOAD', '拖动圆点或滑杆 · 双向同步 · Z0 = 50 Ω') })}`;

  /* ---------- 02 L 型匹配 ---------- */
  const match = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sm-match-h">L 型匹配网络：拓扑、元件、匹配结果与带宽</h3>
    <div class="s9-sm-match-top">
      <div class="s9-sm-topo" role="group" aria-label="匹配网络顺序">
        <button class="s9-sm-topo-btn" type="button" data-act="sm-topology" data-sm-topo data-first="0" data-on="${s.shuntFirst ? '0' : '1'}" aria-pressed="${s.shuntFirst ? 'false' : 'true'}">先串后并</button>
        <button class="s9-sm-topo-btn" type="button" data-act="sm-topology" data-sm-topo data-first="1" data-on="${s.shuntFirst ? '1' : '0'}" aria-pressed="${s.shuntFirst ? 'true' : 'false'}">先并后串</button>
      </div>
      <div class="s9-sm-actions">
        ${F.btn('自动 L 型匹配', { act: 'sm-auto', variant: 'accent', small: true, noArrow: true })}
        ${F.btn('清零元件', { act: 'sm-clear', small: true, noArrow: true })}
      </div>
      <span class="s9-sm-auto-hint" data-sm-auto-hint>自动解 · 取第一组</span>
    </div>
    <div class="s9-sm-match-body">
      <div class="s9-sm-match-controls">
        <label class="s9-sm-slider-field" for="sm-series">
          <span class="s9-sm-slider-head"><span>串联电抗 <i>Ω · 感性为正</i></span><b class="s9-mono" data-sm-out="sval">${S9.smNum(s.seriesX, 0)} Ω</b></span>
          ${F.input({ id: 'sm-series', className: 's9-sm-range', type: 'range', value: s.seriesX, ariaLabel: '串联电抗', extra: `min="-500" max="500" step="1" data-sm-range="series" aria-valuetext="${S9.smNum(s.seriesX, 0)} 欧"` })}
          <span class="s9-sm-range-scale s9-mono" aria-hidden="true"><span>−500</span><span>0</span><span>+500</span></span>
        </label>
        <label class="s9-sm-slider-field" for="sm-shunt">
          <span class="s9-sm-slider-head"><span>并联电纳 <i>mS · 容性为正</i></span><b class="s9-mono" data-sm-out="bval">${S9.smNum(s.shuntB, 1)} mS</b></span>
          ${F.input({ id: 'sm-shunt', className: 's9-sm-range', type: 'range', value: s.shuntB, ariaLabel: '并联电纳', extra: `min="-40" max="40" step="0.2" data-sm-range="shunt" aria-valuetext="${S9.smNum(s.shuntB, 1)} 毫西"` })}
          <span class="s9-sm-range-scale s9-mono" aria-hidden="true"><span>−40</span><span>0</span><span>+40</span></span>
        </label>
        <div class="s9-sm-freq">
          ${F.field({
            id: 'sm-freq',
            label: '换算频率（MHz）',
            headExtra: '只影响元件值',
            control: F.input({
              type: 'number',
              id: 'sm-freq',
              className: 's9-input',
              value: s.freq,
              inputMode: 'decimal',
              extra: 'min="0.1" max="6000" step="0.1" data-sm-freq aria-label="换算频率（MHz）"',
            }),
          })}
          <p class="s9-sm-freq-note" data-sm-freq-note>换算频率 ${S9.smNum(s.freq, 1)} MHz · 只影响元件值</p>
        </div>
        <div class="s9-sm-element-row">
          <span>串联元件<b data-sm-out="seriesEl">${S9.smElement(c.seriesEl)}</b></span>
          <span>并联元件<b data-sm-out="shuntEl">${S9.smElement(c.shuntEl)}</b></span>
        </div>
      </div>
      <div class="s9-sm-result">
        <div class="s9-sm-result-head">
          <span class="s9-mono">MATCHED / 匹配后</span>
          <span class="s9-sm-verdict" data-sm-verdict data-tone="${c.mswr < 1.1 ? 'green' : 'gold'}" data-sm-out="verdict">${c.mswr < 1.1 ? '已匹配' : '仍需调整'}</span>
        </div>
        <div class="s9-sm-result-grid" role="list" aria-label="匹配后读数">
          <div class="s9-sm-result-cell" role="listitem"><span>匹配后 Z</span><b class="s9-mono" data-sm-out="mz">${S9.smZ(c.traj.finalZ[0] * SM_Z0, c.traj.finalZ[1] * SM_Z0)}</b></div>
          <div class="s9-sm-result-cell" role="listitem"><span>SWR</span><b class="s9-mono" data-sm-out="mswr">${S9.smNum(c.mswr, 3)}</b></div>
          <div class="s9-sm-result-cell" role="listitem"><span>回波损耗</span><b class="s9-mono" data-sm-out="mrl">${S9.smNum(c.mrl, 1)} dB</b></div>
        </div>
        <div class="s9-sm-band" data-sm-band data-empty="${band ? '0' : '1'}">
          <div class="s9-sm-band-head"><span>匹配带宽</span><span class="s9-mono">SWR ≤ 2.0</span></div>
          <div class="s9-sm-band-track" aria-hidden="true">
            <span class="s9-sm-band-window" data-sm-band-window style="width:${band ? Math.min(100, Math.max(2, rel)) : 0}%"></span>
            <i class="s9-sm-band-mid"></i>
          </div>
          <div class="s9-sm-band-scale s9-mono"><span data-sm-out="bwlo">${band ? `${S9.smNum(band[0] / 1e6, 3)} MHz` : '—'}</span><span data-sm-out="bwmid">${S9.smNum(s.freq, 3)} MHz</span><span data-sm-out="bwhi">${band ? `${S9.smNum(band[1] / 1e6, 3)} MHz` : '—'}</span></div>
          <div class="s9-sm-band-facts">
            <span><i>跨度</i><b class="s9-mono" data-sm-out="bwspan">${band ? `${S9.smNum((band[1] - band[0]) / 1e3, 0)} kHz` : '—'}</b></span>
            <span><i>相对带宽</i><b class="s9-mono" data-sm-out="bwrel">${band ? `${S9.smNum(rel, 1)} %` : '—'}</b></span>
          </div>
          <p class="s9-sm-band-empty" data-sm-band-empty>当前元件组合在中心频率上未达到 SWR ≤ 2.0，还谈不上带宽。</p>
          <p class="s9-sm-band-note">窗宽按相对带宽绘制，仅示意；lo / hi 为实际读数。</p>
        </div>
        <div class="s9-sm-notes">
          <p>串联电容 / 电感只改变电抗（沿等电阻圆滑动），并联元件只改变电纳（沿等电导圆滑动），两者各走一个方向，因此两颗元件就足以把任意阻抗推到圆心。串联电抗为负时用串联电容，并联电纳为负时用并联电感。</p>
          <p>带宽按元件自身的频率特性换算（电感电抗与频率成正比、电容电抗与频率成反比），负载按与频率无关处理。真实天线阻抗会随频率变化，所以这里给出的带宽偏乐观，适合比较不同匹配方案谁更宽。</p>
        </div>
      </div>
    </div>
  `, { className: 's9-sm-match', attrs: `aria-labelledby="sm-match-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 L 型匹配 / MATCH', '2 组拓扑 · 2 颗元件 · 自动解 / 清零') })}`;

  /* ---------- 03 相关工具 + 页尾 0 块 ---------- */
  const next = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sm-next-h">相关工具：4 个出口</h3>
    <div class="s9-sm-links">
      ${S9.SM_LINKS.map((l) => `<article class="s9-sm-link">
        <div class="s9-sm-link-top">
          <span class="s9-sm-link-no s9-mono">${escText(l.no)}</span>
          <span class="s9-sm-link-tag s9-mono">${escText(l.tag)}</span>
        </div>
        <h4>${escText(l.title)}</h4>
        <p>${escText(l.note)}</p>
        <code class="s9-sm-link-path s9-mono">${escText(l.path)}</code>
      </article>`).join('')}
    </div>
    <div class="s9-sm-after">
      <div class="s9-sm-after-head"><span class="s9-mono">页尾 / AFTER</span><span class="s9-mono">路由外壳 · 0 块</span></div>
      <p>/smith 不在 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>，也不在 <span class="s9-mono">related::RELATED</span>：路由外壳不追加自测与相关主题；本页只有上面 4 个工具出口。页面不写 URL、不落盘、不发请求。</p>
    </div>
  `, { className: 's9-sm-next', attrs: `aria-labelledby="sm-next-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 相关工具 / NEXT', '4 个出口 · 只跳转 · 不传当前读数') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-sm-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sm-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sm-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-sm-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 320px 网络示意；读数 4 格；01 圆图 1fr + 300px 参数栏；02 控件与结果并排；03 出口 2 × 2；板专用三块。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排、网络示意整宽（≤ 460px）；读数 2 × 2；01 圆图整宽 + 参数栏 2 列；02 控件与结果单列；03 出口 2 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '读数 2 × 2；圆图整宽；参数栏单列；02 单列、结果网格 3 列；03 出口单列；说明与图例收窄。', 'mobile')}
      ${layoutCard('页尾', 'gold', '0 块', '自测与相关主题都未登记，页尾不渲染；不因邻页有而补画。', 'after')}
    </div>
    <div class="s9-sm-layouts-foot">${F.note('本页有输入与本地计算，但没有加载 / 错误 / 空态：无解与未达标都是结果态，分别写在 02 的自动提示与带宽块里。')}</div>
  `, { className: 's9-sm-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 页尾 0 块') })}`;

  /* ---------- 状态矩阵 ---------- */
  const states = `${F.panel('', '', `
    <div class="s9-sm-table-wrap" tabindex="0" role="region" aria-label="状态矩阵（可横向滚动）">
      ${F.table(
        ['状态', '触发', '视觉 / 读数', '文字 / ARIA'],
        [
          ['拖动中', F.mono('pointerdown / move'), '圆点跟随，读数实时刷新；十字光标', F.mono('[data-sm-drag] = 拖动中…')],
          ['已匹配', '匹配后 SWR < 1.1', '落点方框绿色；结果条「已匹配」；带宽窗出现', '结果条文本 + 绿 tone'],
          ['仍需调整', '匹配后 SWR ≥ 1.1', '落点方框蓝色；结果条「仍需调整」', '结果条文本 + 金 tone'],
          ['自动匹配无解', '负载近似短路（r ≈ 0）', '自动按钮不写入元件；提示「近似短路 · 无 L 型解」', '提示文本，不改按钮语义'],
          ['带宽不可读', '中心频率 SWR > 2.0', '带宽窗归零；显示原文「还谈不上带宽」', '带宽块 data-empty="1"'],
          ['频率越界', '输入 < 0.1 或 > 6000', '输入被夹到 0.1–6000 MHz；不弹错误层', '只影响元件值换算'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('「无解」与「带宽不可读」都不是错误弹层：本页没有网络与存档，失败只可能来自当前输入，所以留在原位用文字说明。')}
  `, { className: 's9-sm-states', rawBody: true, head: F.panelHead('状态矩阵 / STATE MATRIX', '拖动 · 已匹配 · 仍需调整 · 无解 · 带宽不可读') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-sm-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('负载定位'), 'R 对数滑杆（1 Ω–5 kΩ）+ X 滑杆（±500 Ω）+ 圆图拖动', 'pages/smith/chart.rs · set_from_event', F.badge('交互', 'accent')],
          [F.mono('负载读数'), 'Z / Γ（模与相角）/ SWR / 回波损耗', 'smith::{gamma, swr_and_return_loss}', F.badge('本地计算', 'accent')],
          [F.mono('拓扑'), '先串后并 / 先并后串（radio）', 'pages/smith/mod.rs · shunt_first', F.badge('交互')],
          [F.mono('元件'), '串联电抗（Ω，±500）/ 并联电纳（mS，±40）/ 换算频率（0.1–6000 MHz）', 'smith::{series_element, shunt_element}', F.badge('本地计算', 'accent')],
          [F.mono('自动 L 型'), '两组解，页面取第一组；r ≈ 0 时无解', 'smith::l_match', F.badge('本地计算', 'accent')],
          [F.mono('清零元件'), '串联电抗与并联电纳归零，拓扑不变', 'pages/smith/mod.rs · reset', F.badge('交互')],
          [F.mono('匹配结果'), '匹配后 Z / SWR / 回波损耗 / 已匹配或仍需调整', 'smith::{series_reactance, shunt_susceptance, gamma}', F.badge('本地计算', 'accent')],
          [F.mono('匹配带宽'), 'SWR ≤ 2.0 的连续区间（lo / hi / 跨度 / 相对带宽）；f0 未达标时无', 'smith::matched_bandwidth（600 点粗扫 + 二分收紧）', F.badge('本地计算', 'accent')],
          [F.mono('圆图'), '等电阻圆 0.2 / 0.5 / 1 / 2 / 5 + 等电抗弧 ±0.5 / ±1 / ±2 / ±5 + 轨迹 + 等驻波圆 + 两点', 'smith::{resistance_circle, reactance_arc, constant_r_arc, constant_g_arc}', F.badge('呈现派生')],
          [F.mono('说明'), '两条原文：串 / 并元件方向；带宽按理想元件且负载与频率无关', 'tools.a-series-capacitor-or · tools.the-bandwidth-is-derived', F.badge('原文')],
          [F.mono('相关工具'), '4 个出口：L 型匹配 / SWR 换算 / 滤波器响应 / 匹配与馈线', 'pages/smith/mod.rs · 相关工具 4 条', F.badge('页面内')],
          [F.mono('页尾外壳'), '自测 0 题 / 相关主题 0 条（未登记）', 'topic_quiz::TOPIC_TOPS · related::RELATED', F.badge('不适用')],
          [F.mono('多语言'), '全部界面文案走 tools.json / common.json（zh / en / es）；无知识库正文', 'data/i18n/{zh,en,es}/{tools,common}.json', F.badge('译文层')],
          [F.mono('空态策略'), '无加载 / 错误 / 空态；无解与带宽不可读是结果态', '页面无请求、无存档', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；频率与读数都不持久化', '页面无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '本页只做单频点匹配；仪器读数 / 扫频 / 校准 / 存档在 /vna-reader、/vna、/nec、/tools', '本页不引用其它工具读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('板上初始态为自动匹配后的示例（负载 100 − j50 Ω、7.1 MHz）；点「清零元件」回到产品默认的未匹配态。R / X 滑杆与圆图拖动共用同一取值域（R 1 Ω–5 kΩ、X ±500 Ω），避免滑杆到头而圆点仍在域外。')}
  `, { className: 's9-sm-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-sm-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 网络示意 + 读法）→ 4 项读数 → 01 图与参数 → 02 求解与结果 → 03 出口 → 状态 / 版式 / 契约 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.field · F.input · F.btn · F.table · F.note；圆图与滑杆是本页专属'],
          ['差异清单', '本页独有：可拖圆点、等电阻 / 等电导轨迹、L 型两组解、SWR ≤ 2.0 连续带宽；其余工具页没有圆图。'],
          ['相邻页面', '/tools 计算器索引（L 型 / SWR）；/waveform-lab 滤波器响应；/feedline 匹配与馈线；/vna-reader 实测 S11；/nec 天线求解。'],
          ['覆盖路由', '/smith · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sm-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TOOLS', 'tools 族 · 图与参数联动') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-sm-page">
    ${head}
    ${readout}
    ${load}
    ${match}
    ${next}
    ${states}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
