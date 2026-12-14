/* S9 CONSOLE · s9/src/pages/toolworkbench.js · 波形实验室（/waveform-lab）页面级板
   功能基线：crates/app/src/pages/waveform_lab/{wave_section,symbol_section,filter_section,shannon_section}.rs
   + crates/core/src/waveform_lab.rs（waveform / spectrum / am_power / carson_bandwidth_hz /
     scatter / raised_cosine / eye_traces / response_curve_log / capacity_bps / spectral_efficiency / ebn0_db）
   + data/i18n/{zh,en,es}/tools.json（72 条）+ knowledge.json（4 条滤波类型）
   + 路由外壳：/waveform-lab 未登记 topic_quiz::TOPIC_TOPS / related::RELATED / ProvenanceNote；
     未进入 core::search；只在路由目录 toolCalc 分组出现。
   版面：页头（身份 + 四站机架 + 读法）→ 4 项读数 → 01 波形台 → 02 符号台
        → 03 滤波台 → 04 容量台 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。

   板内曲线按 core 的同一组公式在浏览器里现算（FFT / xorshift / 升余弦 / Butterworth / 香农），
   默认值就是产品初值；缩略图与主屏只画默认态，切换后的分支写在「状态」面板里。
   原文整句、读数格式与交互边界都不改；新增的只有坐标刻度、图例、自动量程与量程尺这些
   呈现派生。真实口径见 docs/design/modern/s9-waveform-lab-page-redesign.md。 */

/* ---------- 文案与规模 ---------- */
S9.WLAB_TEXT = {
  kicker: 'TOOLS / SIGNAL BENCH',
  title: '波形实验室',
  en: 'WAVEFORM LAB',
  sub: '调制波形与频谱 · 星座图与眼图 · 滤波器响应 · 香农容量',
  wave: '01 波形台 / WAVE',
  symbols: '02 符号台 / SYMBOLS',
  filter: '03 滤波台 / FILTER',
  shannon: '04 容量台 / SHANNON',
  after: '05 页尾 / AFTER',
};

S9.WLAB_COUNT = {
  stations: 4,
  plots: 8,
  modulations: 5,
  schemes: 3,
  filterTypes: 4,
  orders: 5,
  prototypes: 4,
  i18n: 72,
  shared: 4,
  anchors: 4,
  search: 0,
  related: 0,
  quiz: 0,
};

/* ---------- 现有选项（名称与顺序照产品页） ---------- */
S9.WLAB_MODS = [
  { key: 'am', name: 'AM 调幅', note: '载波 + 双边带', tone: 'accent' },
  { key: 'dsb', name: 'DSB 双边带', note: '抑制载波', tone: 'blue' },
  { key: 'usb', name: 'USB 上边带', note: '只留上边带', tone: 'green' },
  { key: 'lsb', name: 'LSB 下边带', note: '只留下边带', tone: 'violet' },
  { key: 'fm', name: 'FM 调频', note: '恒包络 · 频偏', tone: 'gold' },
];

S9.WLAB_SCHEMES = [
  { key: 'bpsk', name: 'BPSK', bits: 1, tone: 'blue', points: 2 },
  { key: 'qpsk', name: 'QPSK', bits: 2, tone: 'accent', points: 4 },
  { key: 'qam16', name: '16QAM', bits: 4, tone: 'gold', points: 16 },
];

S9.WLAB_FILTER_TYPES = [
  { key: 'low-pass', name: '低通', en: 'LPF', tone: 'accent' },
  { key: 'high-pass', name: '高通', en: 'HPF', tone: 'blue' },
  { key: 'band-pass', name: '带通', en: 'BPF', tone: 'green' },
  { key: 'band-stop', name: '带阻', en: 'BSF', tone: 'gold' },
];

S9.WLAB_PROTOTYPES = [
  { key: 'butterworth', name: 'Butterworth', note: '最平坦', tone: 'accent', ripple: '—' },
  { key: 'cheby1', name: 'Chebyshev I', note: '通带波纹', tone: 'blue', ripple: '0.1 / 0.5 / 1 / 3 dB' },
  { key: 'cheby2', name: 'Chebyshev II', note: '阻带波纹', tone: 'green', ripple: '20 / 40 / 60 / 80 dB' },
  { key: 'elliptic', name: '椭圆 / Cauer', note: '两侧均波纹', tone: 'gold', ripple: '两组档位 + Ωs' },
];

/* ---------- 数值格式：与页面 mod.rs / shannon_section.rs 同口径 ---------- */
S9.wlabFmtNum = (v) => {
  const a = Math.abs(v);
  if (a >= 1000) return v.toFixed(0);
  if (a >= 100) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  if (a >= 0.001) return v.toFixed(4);
  return v.toExponential(2);
};

S9.wlabFmtRate = (bps) => {
  if (bps >= 1e6) return `${(bps / 1e6).toFixed(3)} Mbit/s`;
  if (bps >= 1e3) return `${(bps / 1e3).toFixed(2)} kbit/s`;
  return `${bps.toFixed(1)} bit/s`;
};

S9.wlabFmtFreq = (hz) => {
  if (hz >= 1e6) return `${(hz / 1e6).toFixed(3)} MHz`;
  if (hz >= 1e3) return `${(hz / 1e3).toFixed(0)} kHz`;
  return `${hz.toFixed(0)} Hz`;
};

/* ---------- 波形 / 频谱 ---------- */
S9.wlabWave = (kind, ratio, index, periods = 2, samples = 1024) => {
  const out = new Array(samples);
  const step = periods / samples;
  for (let i = 0; i < samples; i += 1) {
    const t = i * step;
    const msg = Math.cos(2 * Math.PI * t);
    const ph = 2 * Math.PI * ratio * t;
    if (kind === 'dsb') out[i] = index * msg * Math.cos(ph);
    else if (kind === 'fm') out[i] = Math.cos(ph + index * Math.sin(2 * Math.PI * t));
    else out[i] = (1 + index * msg) * Math.cos(ph);
  }
  return out;
};

/* 与 core 相同的原地 radix-2 FFT（板内只服务频谱图）。 */
S9.wlabFft = (re, im) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wRe = Math.cos(ang);
    const wIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let curRe = 1;
      let curIm = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const a = i + k;
        const b = a + len / 2;
        const vRe = re[b] * curRe - im[b] * curIm;
        const vIm = re[b] * curIm + im[b] * curRe;
        re[b] = re[a] - vRe;
        im[b] = im[a] - vIm;
        re[a] += vRe;
        im[a] += vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
};

S9.wlabSpectrum = (samples, periods) => {
  const n = samples.length;
  const re = samples.map((v, i) => v * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)));
  const im = new Array(n).fill(0);
  S9.wlabFft(re, im);
  const bins = n / 2;
  const freqs = [];
  const mags = [];
  for (let i = 0; i < bins; i += 1) {
    freqs.push(i / periods);
    mags.push(Math.hypot(re[i], im[i]));
  }
  const peak = Math.max(...mags, 1e-12);
  return {
    freqs,
    magDb: mags.map((m) => Math.max(20 * Math.log10(Math.max(m / peak, 1e-9)), -120)),
  };
};

S9.wlabAmPower = (m) => {
  const each = (m * m) / 4;
  const total = 1 + 2 * each;
  return {
    carrier: 1,
    sidebandEach: each,
    sidebandTotal: 2 * each,
    total,
    efficiency: (2 * each) / total,
  };
};

S9.wlabCarson = (beta, mod = 1) => 2 * (Math.abs(beta) + Math.abs(mod));

/* ---------- 符号：星座点云 / 眼图 ---------- */
S9.wlabConstellation = (scheme) => {
  if (scheme === 'bpsk') return [[-1, 0], [1, 0]];
  if (scheme === 'qpsk') {
    const s = Math.SQRT1_2;
    return [[-s, -s], [-s, s], [s, -s], [s, s]];
  }
  const s = 1 / Math.sqrt(10);
  const pts = [];
  for (const a of [-3, -1, 1, 3]) for (const b of [-3, -1, 1, 3]) pts.push([a * s, b * s]);
  return pts;
};

/* 与 core 同式的 xorshift64*：种子固定，换 SNR 时符号序列不变。 */
S9.wlabRng = (seed) => {
  const mask = (1n << 64n) - 1n;
  let s = BigInt(seed) | 1n;
  const next = () => {
    let x = s;
    x ^= x >> 12n;
    x ^= (x << 25n) & mask;
    x ^= x >> 27n;
    s = x;
    return (x * 0x2545F4914F6CDD1Dn) & mask;
  };
  const uniform = () => Number(next() >> 11n) / 2 ** 53;
  const gauss = () => {
    const u1 = Math.max(uniform(), 1e-12);
    const u2 = uniform();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  return { uniform, gauss };
};

S9.wlabScatter = (scheme, snrDb, points, seed) => {
  const ideal = S9.wlabConstellation(scheme);
  const sigma = Math.sqrt(1 / (2 * 10 ** (snrDb / 10)));
  const rng = S9.wlabRng(seed);
  const out = [];
  for (let i = 0; i < points; i += 1) {
    const idx = Math.min(Math.floor(rng.uniform() * ideal.length), ideal.length - 1);
    out.push([ideal[idx][0] + sigma * rng.gauss(), ideal[idx][1] + sigma * rng.gauss()]);
  }
  return out;
};

S9.wlabRaisedCosine = (t, beta) => {
  if (Math.abs(t) < 1e-9) return 1;
  const sinc = Math.sin(Math.PI * t) / (Math.PI * t);
  const den = 1 - 4 * beta * beta * t * t;
  if (Math.abs(den) < 1e-9) return (Math.PI / 4) * sinc;
  return (sinc * Math.cos(Math.PI * beta * t)) / den;
};

S9.wlabEyeTraces = (beta, sps = 16, span = 6, traces = 40, seed = 0x5eed20261006n) => {
  const rng = S9.wlabRng(seed);
  const total = traces + 2 * span + 2;
  const symbols = Array.from({ length: total }, () => (rng.uniform() < 0.5 ? -1 : 1));
  const len = total * sps;
  const out = new Array(len).fill(0);
  const half = span * sps;
  symbols.forEach((a, k) => {
    const center = k * sps;
    const lo = Math.max(0, center - half);
    const hi = Math.min(len - 1, center + half);
    for (let n = lo; n <= hi; n += 1) {
      out[n] += a * S9.wlabRaisedCosine((n - center) / sps, beta);
    }
  });
  const window = 2 * sps + 1;
  return Array.from({ length: traces }, (_, i) => out.slice(span * sps + i * sps, span * sps + i * sps + window));
};

/* ---------- 香农 ---------- */
S9.wlabSpectralEfficiency = (snrDb) => Math.log2(1 + 10 ** (snrDb / 10));
S9.wlabCapacity = (bwHz, snrDb) => Math.max(0, bwHz) * S9.wlabSpectralEfficiency(snrDb);
S9.wlabEbn0 = (snrDb, se) => (se <= 0 ? -1.59 : snrDb - 10 * Math.log10(se));

/* ---------- 滤波器：Butterworth 低通原型 + 对数扫描（默认态精确） ---------- */
S9.wlabButterPoles = (order) => {
  const n = Math.max(1, order);
  return Array.from({ length: n }, (_, k) => {
    const ang = (Math.PI * (2 * k + n + 1)) / (2 * n);
    return [Math.cos(ang), Math.sin(ang)];
  });
};

S9.wlabFilterCurve = (order, fcHz, loHz, hiHz, points = 260) => {
  const poles = S9.wlabButterPoles(order);
  let g = [1, 0];
  poles.forEach(([pr, pi]) => {
    const a = -pr;
    const b = -pi;
    g = [g[0] * a - g[1] * b, g[0] * b + g[1] * a];
  });
  const evalAt = (f) => {
    const x = f / fcHz;
    let d = [1, 0];
    poles.forEach(([pr, pi]) => {
      const a = -pr;
      const b = x - pi;
      d = [d[0] * a - d[1] * b, d[0] * b + d[1] * a];
    });
    const den = d[0] * d[0] + d[1] * d[1];
    const re = (g[0] * d[0] + g[1] * d[1]) / den;
    const im = (g[1] * d[0] - g[0] * d[1]) / den;
    return { magDb: 20 * Math.log10(Math.max(Math.hypot(re, im), 1e-12)), arg: Math.atan2(im, re) };
  };
  const l0 = Math.log10(loHz);
  const l1 = Math.log10(hiHz);
  const raw = Array.from({ length: points }, (_, i) => {
    const f = 10 ** (l0 + ((l1 - l0) * i) / (points - 1));
    const h = evalAt(f);
    return { f, magDb: h.magDb, arg: h.arg };
  });
  let acc = 0;
  let prev = null;
  raw.forEach((p) => {
    if (prev === null) acc = p.arg;
    else {
      let d = p.arg - prev;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      acc += d;
    }
    prev = p.arg;
    p.phaseDeg = (acc * 180) / Math.PI;
  });
  return raw.map((p, i) => {
    const a = i === 0 ? 0 : i === raw.length - 1 ? raw.length - 2 : i - 1;
    const b = i === 0 ? 1 : i === raw.length - 1 ? raw.length - 1 : i + 1;
    const dw = 2 * Math.PI * (raw[b].f - raw[a].f);
    const dphi = ((raw[b].phaseDeg - raw[a].phaseDeg) * Math.PI) / 180;
    return {
      f: p.f,
      magDb: p.magDb,
      phaseDeg: p.phaseDeg,
      delayUs: dw === 0 ? 0 : (-dphi / dw) * 1e6,
    };
  });
};

S9.wlabFilterAt = (order, fcHz, fHz) => {
  const poles = S9.wlabButterPoles(order);
  let g = [1, 0];
  poles.forEach(([pr, pi]) => {
    const a = -pr;
    const b = -pi;
    g = [g[0] * a - g[1] * b, g[0] * b + g[1] * a];
  });
  const x = fHz / fcHz;
  let d = [1, 0];
  poles.forEach(([pr, pi]) => {
    const a = -pr;
    const b = x - pi;
    d = [d[0] * a - d[1] * b, d[0] * b + d[1] * a];
  });
  const den = d[0] * d[0] + d[1] * d[1];
  const re = (g[0] * d[0] + g[1] * d[1]) / den;
  const im = (g[1] * d[0] - g[0] * d[1]) / den;
  return 20 * Math.log10(Math.max(Math.hypot(re, im), 1e-12));
};

/* ---------- 通用 SVG 坐标 ---------- */
S9.wlabAxes = ({ x0, x1, y0, y1, w, h, pad }) => {
  const px = (x) => pad + ((x - x0) / (x1 - x0)) * (w - 2 * pad);
  const py = (y) => {
    const yy = Math.min(Math.max(y, y0), y1);
    return h - pad - ((yy - y0) / (y1 - y0)) * (h - 2 * pad);
  };
  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)} ${py(p[1]).toFixed(1)}`).join(' ');
  return { px, py, path };
};

S9.wlabTick = (x, y, text, opt = {}) => `<text class="s9-wlab-tick${opt.cls ? ` ${opt.cls}` : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}"${opt.anchor ? ` text-anchor="${opt.anchor}"` : ''}>${text}</text>`;

/* 横轴文案放在 SVG 外：窄屏时 SVG 文本会随 viewBox 一起缩小，
   HTML 行仍按 CSS 字号走，12px 的下限才真正生效。 */
S9.wlabAxisRow = (items, opt = {}) => {
  const absolute = items.some((it) => it.pos !== undefined);
  return `<div class="s9-wlab-axis-row${opt.cls ? ` ${opt.cls}` : ''}${absolute ? ' s9-wlab-axis-row--abs' : ''}">
    ${items.map((it) => `<span${it.minor ? ' data-minor="1"' : ''}${it.anchor ? ` data-anchor="${it.anchor}"` : ''}${it.pos !== undefined ? ` style="left:${it.pos}%"` : ''}>${it.text}</span>`).join('')}
  </div>`;
};

/* ---------- 默认态参数（就是产品初值） ---------- */
S9.WLAB_DEFAULT = {
  mod: 'am',
  index: 1,
  ratio: 20,
  scheme: 'qpsk',
  snr: 12,
  beta: 0.35,
  filterType: 'low-pass',
  order: 3,
  prototype: 'butterworth',
  fcMhz: 7.1,
  bwKhz: 500,
  shannonBwKhz: 3,
  shannonSnr: 20,
};

/* 一次算好默认态，四个台位与页头缩略图共用，避免每处各写一遍采样。 */
S9.wlabComputeDefault = () => {
  const D = S9.WLAB_DEFAULT;
  const wave = S9.wlabWave(D.mod, D.ratio, D.index, 2, 1024);
  const power = S9.wlabAmPower(D.index);
  const cloud = S9.wlabScatter(D.scheme, D.snr, 600, 0x5eed20261006n);
  const eye = S9.wlabEyeTraces(D.beta);
  const fcHz = D.fcMhz * 1e6;
  const lo = fcHz / 100;
  const hi = fcHz * 100;
  const curve = S9.wlabFilterCurve(D.order, fcHz, lo, hi, 260);
  const se = S9.wlabSpectralEfficiency(D.shannonSnr);
  return {
    wave,
    spectrum: S9.wlabSpectrum(wave, 2),
    power,
    cloud,
    eye,
    filter: { fcHz, lo, hi, curve },
    shannon: {
      se,
      cap: S9.wlabCapacity(D.shannonBwKhz * 1e3, D.shannonSnr),
      ebn0: S9.wlabEbn0(D.shannonSnr, se),
    },
  };
};

/* ---------- 缩略图（页头四站机架） ---------- */
S9.wlabMiniWave = (data) => {
  const w = 164;
  const h = 38;
  const ax = S9.wlabAxes({ x0: 0, x1: 2, y0: -2.3, y1: 2.3, w, h, pad: 3 });
  const pts = data.wave.filter((_, i) => i % 4 === 0).map((v, i) => [(i / (data.wave.length / 4)) * 2, v]);
  return `<svg class="s9-wlab-mini" viewBox="0 0 ${w} ${h}" role="img" aria-label="AM 时域波形缩略图：m = 1，fc / fm = 20，2 个调制周期；纵轴自动量程。">
    <path class="s9-wlab-mini-axis" d="M3 ${h / 2}H${w - 3}"></path>
    <path class="s9-wlab-trace" d="${ax.path(pts)}" vector-effect="non-scaling-stroke"></path>
  </svg>`;
};

S9.wlabMiniSpectrum = (data) => {
  const w = 164;
  const h = 34;
  const max = 26;
  const ax = S9.wlabAxes({ x0: 0, x1: max, y0: -80, y1: 5, w, h, pad: 3 });
  const pts = data.spectrum.freqs.map((f, i) => [f, data.spectrum.magDb[i]]).filter((p) => p[0] <= max);
  return `<svg class="s9-wlab-mini" viewBox="0 0 ${w} ${h}" role="img" aria-label="AM 幅度谱缩略图：载波在 20 fm，上下边带各低约 6 dB。">
    <path class="s9-wlab-mini-axis" d="M3 ${h - 3}H${w - 3}"></path>
    <path class="s9-wlab-ref" d="M${ax.px(20).toFixed(1)} 3V${h - 3}" stroke-dasharray="2 2"></path>
    <path class="s9-wlab-trace s9-wlab-trace--blue" d="${ax.path(pts)}" vector-effect="non-scaling-stroke"></path>
  </svg>`;
};

S9.wlabMiniConstellation = (data) => {
  const w = 164;
  const h = 58;
  const ax = S9.wlabAxes({ x0: -1.5, x1: 1.5, y0: -1.5, y1: 1.5, w, h, pad: 6 });
  const ideal = S9.wlabConstellation('qpsk');
  return `<svg class="s9-wlab-mini" viewBox="0 0 ${w} ${h}" role="img" aria-label="QPSK 星座缩略图：12 dB 噪声下的点云与四个理想点。">
    <path class="s9-wlab-mini-axis" d="M${ax.px(0)} 4V${h - 4}M6 ${ax.py(0)}H${w - 6}"></path>
    ${data.cloud.map(([re, im]) => `<circle class="s9-wlab-cloud" cx="${ax.px(re).toFixed(1)}" cy="${ax.py(im).toFixed(1)}" r=".8"></circle>`).join('')}
    ${ideal.map(([re, im]) => `<circle class="s9-wlab-ideal" cx="${ax.px(re).toFixed(1)}" cy="${ax.py(im).toFixed(1)}" r="2.4"></circle>`).join('')}
  </svg>`;
};

S9.wlabMiniFilter = (data) => {
  const w = 164;
  const h = 58;
  const ax = S9.wlabAxes({
    x0: Math.log10(data.filter.lo),
    x1: Math.log10(data.filter.hi),
    y0: -80,
    y1: 5,
    w,
    h,
    pad: 6,
  });
  const pts = data.filter.curve.map((p) => [Math.log10(p.f), p.magDb]);
  return `<svg class="s9-wlab-mini" viewBox="0 0 ${w} ${h}" role="img" aria-label="Butterworth 低通 3 阶幅频缩略图：截止 7.1 MHz，−3 dB 点落在 fc。">
    ${[-40, -20, 0].map((g) => `<path class="s9-wlab-mini-grid" d="M6 ${ax.py(g).toFixed(1)}H${w - 6}"></path>`).join('')}
    <path class="s9-wlab-trace" d="${ax.path(pts)}" vector-effect="non-scaling-stroke"></path>
    <circle class="s9-wlab-dot" cx="${ax.px(Math.log10(data.filter.fcHz)).toFixed(1)}" cy="${ax.py(-3.0103).toFixed(1)}" r="2.2"></circle>
  </svg>`;
};

S9.wlabMiniShannon = (data) => {
  const w = 164;
  const h = 58;
  const ax = S9.wlabAxes({ x0: -5, x1: 40, y0: 0, y1: 13, w, h, pad: 6 });
  const pts = [];
  for (let i = 0; i <= 60; i += 1) {
    const snr = -5 + (45 * i) / 60;
    pts.push([snr, Math.min(S9.wlabSpectralEfficiency(snr), 13)]);
  }
  return `<svg class="s9-wlab-mini" viewBox="0 0 ${w} ${h}" role="img" aria-label="香农频谱效率缩略图：3 kHz 带宽、20 dB 信噪比时可达 6.66 bit/s/Hz。">
    ${[0, 4, 8, 12].map((g) => `<path class="s9-wlab-mini-grid" d="M6 ${ax.py(g).toFixed(1)}H${w - 6}"></path>`).join('')}
    <path class="s9-wlab-trace s9-wlab-trace--blue" d="${ax.path(pts)}" vector-effect="non-scaling-stroke"></path>
    <path class="s9-wlab-ref" d="M${ax.px(19.5).toFixed(1)} ${ax.py(Math.min(data.shannon.se, 13)).toFixed(1)}V${h - 6}" stroke-dasharray="2 2"></path>
    <circle class="s9-wlab-dot" cx="${ax.px(19.5).toFixed(1)}" cy="${ax.py(Math.min(data.shannon.se, 13)).toFixed(1)}" r="2.2"></circle>
  </svg>`;
};

/* ---------- 页头四站机架 ---------- */
S9.wlabStation = (no, name, en, meta, screen) => `<div class="s9-wlab-station" role="listitem">
  <div class="s9-wlab-station-head"><span class="s9-mono">${no}</span><b>${name}</b><span class="s9-mono">${en}</span></div>
  <div class="s9-wlab-station-screen">${screen}</div>
  <div class="s9-wlab-station-foot"><span>${meta}</span><span class="s9-mono">LOCAL</span></div>
</div>`;

S9.wlabRack = (data) => `<div class="s9-wlab-rack">
  <div class="s9-wlab-rack-head"><span>四站机架 / FOUR STATIONS</span><span class="s9-mono">DEFAULT</span></div>
  <div class="s9-wlab-rack-grid" role="list" aria-label="四座台位的默认曲线缩略图">
    ${S9.wlabStation('01', '波形', 'WAVE', 'm 1.0 · fc/fm 20', S9.wlabMiniWave(data) + S9.wlabMiniSpectrum(data))}
    ${S9.wlabStation('02', '符号', 'SYMBOL', 'QPSK · 12 dB', S9.wlabMiniConstellation(data))}
    ${S9.wlabStation('03', '滤波', 'FILTER', 'LP · n3 · 7.1 MHz', S9.wlabMiniFilter(data))}
    ${S9.wlabStation('04', '容量', 'SHANNON', '3 kHz · 20 dB', S9.wlabMiniShannon(data))}
  </div>
  <p class="s9-wlab-rack-note">缩略图按 core 的同一组公式现算，取产品初值；切换参数后的分支见下方各台位与「状态」面板。</p>
</div>`;

/* ---------- 静态控件 ---------- */
S9.wlabChips = (items, activeKey, ariaLabel, opt = {}) => `<div class="s9-wlab-chips" role="list" aria-label="${ariaLabel}">
  ${items.map((it) => {
    const on = it.key === activeKey;
    const ico = opt.icons ? `<span class="s9-wlab-chip-ico" aria-hidden="true">${opt.icons(it)}</span>` : '';
    return `<span class="s9-wlab-chip" data-on="${on ? 1 : 0}" role="listitem"${on ? ' aria-current="true"' : ''} data-tone="${it.tone || 'accent'}"${it.note ? ` title="${it.note}"` : ''}>
      ${ico}<b>${it.name}</b>${it.en ? `<i class="s9-mono">${it.en}</i>` : ''}
    </span>`;
  }).join('')}
</div>`;

S9.wlabSlider = ({ label, value, unit, min, max, ticks, note, aria }) => {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const nums = ticks.map((t) => parseFloat(String(t).replace('−', '-')));
  const proportional = nums.every((n) => Number.isFinite(n));
  const tickEls = ticks.map((t, i) => {
    if (!proportional) return `<span>${t}</span>`;
    const p = Math.min(100, Math.max(0, ((nums[i] - min) / (max - min)) * 100));
    const anchor = p <= 1 ? 'start' : p >= 99 ? 'end' : 'mid';
    return `<span data-anchor="${anchor}" style="left:${p.toFixed(2)}%">${t}</span>`;
  }).join('');
  return `<div class="s9-wlab-ctl">
    <div class="s9-wlab-ctl-head"><span>${label}</span><span class="s9-mono">${min}–${max}</span></div>
    <div class="s9-wlab-ctl-value"><b class="s9-mono">${value}</b><span class="s9-mono">${unit}</span></div>
    <div class="s9-wlab-slider" role="img" aria-label="${aria}">
      <div class="s9-wlab-rail"><span class="s9-wlab-fill" style="width:${pct.toFixed(2)}%"></span><span class="s9-wlab-thumb" style="left:${pct.toFixed(2)}%"></span></div>
      <div class="s9-wlab-ticks${proportional ? ' s9-wlab-ticks--abs' : ''}">${tickEls}</div>
    </div>
    ${note ? `<p class="s9-wlab-ctl-note">${note}</p>` : ''}
  </div>`;
};

S9.wlabField = ({ label, value, unit, note, muted }) => `<div class="s9-wlab-field" data-muted="${muted ? 1 : 0}">
  <span class="s9-wlab-field-lab">${label}</span>
  <div class="s9-wlab-input"><b class="s9-mono">${value}</b><span class="s9-mono">${unit}</span></div>
  ${note ? `<i>${note}</i>` : ''}
</div>`;

S9.wlabResultCell = (value, unit, label, sub, tone = 'accent') => `<div class="s9-wlab-result-cell" data-tone="${tone}" role="listitem">
  <div class="s9-wlab-result-value"><b class="s9-mono">${value}</b><span class="s9-mono">${unit}</span></div>
  <span class="s9-wlab-result-label">${label}</span>
  <i>${sub}</i>
</div>`;

S9.wlabLegend = (items) => `<div class="s9-wlab-legend" role="list" aria-label="曲线图例">
  ${items.map(([tone, text]) => `<span role="listitem" data-tone="${tone}"><i aria-hidden="true"></i>${text}</span>`).join('')}
</div>`;

/* ---------- 01 波形台 ---------- */
S9.wlabWaveScreen = (data) => {
  const W = 640;
  const H = 170;
  const max = 26;
  const yMax = Math.max(...data.wave.map((v) => Math.abs(v)), 1) * 1.12;
  const timeAx = S9.wlabAxes({ x0: 0, x1: 2, y0: -yMax, y1: yMax, w: W, h: H, pad: 30 });
  const specAx = S9.wlabAxes({ x0: 0, x1: max, y0: -80, y1: 5, w: W, h: H, pad: 30 });
  const timePts = data.wave.filter((_, i) => i % 2 === 0).map((v, i) => [(i / (data.wave.length / 2)) * 2, v]);
  const specPts = data.spectrum.freqs.map((f, i) => [f, data.spectrum.magDb[i]]).filter((p) => p[0] <= max);
  const binAt = (f) => data.spectrum.magDb[Math.round(f * 2)] ?? -120;
  const stemEls = specPts.map(([f, m]) => {
    const x = specAx.px(f);
    const y = specAx.py(m);
    const key = f === 19 || f === 20 || f === 21 ? ' s9-wlab-stem--key' : '';
    return `<path class="s9-wlab-stem${key}" d="M${x.toFixed(1)} ${H - 30}V${y.toFixed(1)}"></path>`;
  }).join('');
  return `<div class="s9-wlab-screen">
    <div class="s9-wlab-screen-head"><span>SCREEN A / 时域 + 频谱</span><span class="s9-mono">LOCAL · 即时重算</span></div>
    <div class="s9-wlab-screen-body">
      <div class="s9-wlab-plot-block">
        <div class="s9-wlab-plot-lab"><span>时域波形</span><span class="s9-mono">AUTO RANGE · 纵轴自动量程</span></div>
        <svg class="s9-wlab-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="AM 调制波形：m = 1，载波比 20，2 个调制周期；纵轴按当前波形自动量程，因此 100% 调幅的包络不被裁平。">
          ${[-1, 0, 1].map((g, i) => `<path class="s9-wlab-grid${i === 1 ? ' s9-wlab-grid--zero' : ''}" d="M30 ${timeAx.py(g * yMax / 1.12).toFixed(1)}H${W - 30}"></path>`).join('')}
          ${[0, 0.5, 1, 1.5, 2].map((x) => `<path class="s9-wlab-grid s9-wlab-grid--v" d="M${timeAx.px(x).toFixed(1)} 30V${H - 30}"></path>`).join('')}
          <path class="s9-wlab-axis" d="M30 30V${H - 30}H${W - 30}"></path>
          <path class="s9-wlab-trace" d="${timeAx.path(timePts)}" vector-effect="non-scaling-stroke"></path>
          ${S9.wlabTick(26, timeAx.py(yMax / 1.12) + 4, `+${(yMax / 1.12).toFixed(1)}`, { anchor: 'end' })}
          ${S9.wlabTick(26, timeAx.py(-yMax / 1.12) + 4, `−${(yMax / 1.12).toFixed(1)}`, { anchor: 'end' })}
        </svg>
        ${S9.wlabAxisRow([{ text: '0', pos: 0 }, { text: '1', pos: 50 }, { text: '2 调制周期', pos: 100 }])}
      </div>
      <div class="s9-wlab-plot-block">
        <div class="s9-wlab-plot-lab"><span>幅度谱（单边，峰值归一化到 0 dB）</span><span class="s9-mono">0.5 fm/bin · 载波 0 dB / 边带 −6 dB</span></div>
        <svg class="s9-wlab-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="AM 幅度谱：载波在 20 fm，上下边带在 19 与 21 fm，各低约 6 dB；金色虚线标记载波位置。">
          ${[0, -20, -40, -60].map((g) => `<path class="s9-wlab-grid${g === 0 ? ' s9-wlab-grid--zero' : ''}" d="M30 ${specAx.py(g).toFixed(1)}H${W - 30}"></path>`).join('')}
          ${[0, 10, 20, 26].map((x) => `<path class="s9-wlab-grid s9-wlab-grid--v" d="M${specAx.px(x).toFixed(1)} 30V${H - 30}"></path>`).join('')}
          <path class="s9-wlab-axis" d="M30 30V${H - 30}H${W - 30}"></path>
          <path class="s9-wlab-ref" d="M${specAx.px(20).toFixed(1)} 30V${H - 30}" stroke-dasharray="4 3"></path>
          ${stemEls}
          <circle class="s9-wlab-dot" cx="${specAx.px(20).toFixed(1)}" cy="${specAx.py(binAt(20)).toFixed(1)}" r="3"></circle>
          <circle class="s9-wlab-stem-dot" cx="${specAx.px(19).toFixed(1)}" cy="${specAx.py(binAt(19)).toFixed(1)}" r="2.2"></circle>
          <circle class="s9-wlab-stem-dot" cx="${specAx.px(21).toFixed(1)}" cy="${specAx.py(binAt(21)).toFixed(1)}" r="2.2"></circle>
          ${S9.wlabTick(26, specAx.py(0) + 4, '0 dB', { anchor: 'end' })}
          ${S9.wlabTick(26, specAx.py(-60) + 4, '−60', { anchor: 'end' })}
        </svg>
        ${S9.wlabAxisRow([
          { text: '0', pos: 0 },
          { text: '10', minor: true, pos: 38.46 },
          { text: '20 (fc)', pos: 76.92 },
          { text: '26 fm', pos: 100 },
        ], { cls: 's9-wlab-axis-row--4' })}
      </div>
    </div>
    ${S9.wlabLegend([['accent', '波形 / 离散谱线'], ['gold', '载波位置（20 fm）'], ['blue', '边带 19 / 21 fm'], ['muted', '低于 −80 dB 截断']])}
  </div>`;
};

S9.wlabPowerStrip = (data) => {
  const p = data.power;
  const pct = (v) => ((v / p.total) * 100).toFixed(1);
  return `<div class="s9-wlab-power" role="img" aria-label="AM 功率分配：载波 66.7%，上下边带各 16.7%，边带合计 33.3%，即效率上限。">
    <div class="s9-wlab-power-bar">
      <span data-part="carrier" style="width:${pct(p.carrier)}%"></span>
      <span data-part="lsb" style="width:${pct(p.sidebandEach)}%"></span>
      <span data-part="usb" style="width:${pct(p.sidebandEach)}%"></span>
    </div>
    <div class="s9-wlab-power-lab"><span>载波 <b class="s9-mono">${pct(p.carrier)}%</b></span><span>LSB <b class="s9-mono">${pct(p.sidebandEach)}%</b></span><span>USB <b class="s9-mono">${pct(p.sidebandEach)}%</b></span></div>
  </div>`;
};

S9.wlabWaveBay = (data) => {
  const power = data.power;
  return `${F.panel('', '', `
    ${F.panelHead(S9.WLAB_TEXT.wave, '5 种调制 · 2 个滑块 · 2 张图')}
    <h3 class="s9-sr-only" id="wlab-wave-h">波形台：调制波形、频谱与功率分配</h3>
    <p class="s9-wlab-intro-p">横轴单位为调制周期（1 个周期 = 调制信号跑完一周），纵轴为归一化幅度；频谱横轴单位为「偏离载波多少个 fm」。全部由浏览器本地计算，波形与频谱即时联动。</p>
    <div class="s9-wlab-bay-body">
      <div class="s9-wlab-deck">
        <div class="s9-wlab-deck-group">
          <span class="s9-wlab-deck-lab">MODULATION <i>调制方式</i></span>
          ${S9.wlabChips(S9.WLAB_MODS, S9.WLAB_DEFAULT.mod, '调制方式（静态展示当前 AM）')}
        </div>
        ${S9.wlabSlider({
          label: '调制指数 m',
          value: '1.0',
          unit: '',
          min: 0.1,
          max: 6,
          ticks: ['0.1', '1', '3', '6'],
          note: '0–1 为正常调幅，超过 1 即过调制；切到 FM 时同一滑杆改读 β（峰值频偏 / fm）。',
          aria: '调制指数滑块：当前 1.0，范围 0.1 到 6.0，步进 0.1。',
        })}
        ${S9.wlabSlider({
          label: '载波比 fc / fm',
          value: '20',
          unit: '',
          min: 10,
          max: 60,
          ticks: ['10', '20', '40', '60'],
          note: '取整数可让频谱落在整数 bin 上；频谱的黄色虚线跟着载波移动。',
          aria: '载波比滑块：当前 20，范围 10 到 60，步进 2。',
        })}
        <div class="s9-wlab-mode-note">
          <span class="s9-mono">MODE SWITCH</span>
          <p>切到 FM：读数条换成 β / Δf / 卡森带宽，边带幅度由贝塞尔函数 Jₙ(β) 决定；DSB / USB / LSB 复用同一滑杆，功率条仍按 AM 公式显示（现有口径）。</p>
        </div>
      </div>
      <div class="s9-wlab-bay-main">
        ${S9.wlabWaveScreen(data)}
        <div class="s9-wlab-results" data-cols="3" role="list" aria-label="AM 功率读数">
          ${S9.wlabResultCell(S9.wlabFmtNum(power.total), '', '总功率', '载波归一化为 1', 'accent')}
          ${S9.wlabResultCell(S9.wlabFmtNum(power.sidebandEach), '', '单边带功率', 'LSB / USB 各一份', 'blue')}
          ${S9.wlabResultCell((power.efficiency * 100).toFixed(1), '%', '边带占比', '即效率上限', 'gold')}
        </div>
        <div class="s9-wlab-power-row">
          ${S9.wlabPowerStrip(data)}
          <p class="s9-wlab-body-note">100% 调幅（m = 1）时总功率 1.5 倍、边带只占 1/3 —— 载波本身不携带信息，却吃掉三分之二的功率；这就是单边带（SSB）只用 1/4 功率就能通同样距离的原因。m &gt; 1 为过调制，包络检波会产生严重失真。</p>
        </div>
      </div>
    </div>
  `, { className: 's9-wlab-bay s9-wlab-bay--wave', rawBody: true, attrs: `id="wave" aria-labelledby="wlab-wave-h" ${S9.attrI(3)}`, tag: 'section' })}`;
};

/* ---------- 02 符号台 ---------- */
S9.wlabConstellationScreen = (data) => {
  const W = 360;
  const H = 300;
  const ax = S9.wlabAxes({ x0: -1.5, x1: 1.5, y0: -1.5, y1: 1.5, w: W, h: H, pad: 40 });
  const ideal = S9.wlabConstellation(S9.WLAB_DEFAULT.scheme);
  return `<div class="s9-wlab-screen s9-wlab-screen--square">
    <div class="s9-wlab-screen-head"><span>CONSTELLATION / 星座</span><span class="s9-mono">QPSK · 12 dB</span></div>
    <div class="s9-wlab-screen-body">
      <svg class="s9-wlab-plot s9-wlab-plot--square" viewBox="0 0 ${W} ${H}" role="img" aria-label="QPSK 星座图：600 个加噪样本在 12 dB Es/N0 下形成四簇点云；琥珀色空心圆是四个理想星座点，平均功率归一化为 1。">
        ${[-1, 0, 1].map((g) => `<path class="s9-wlab-grid${g === 0 ? ' s9-wlab-grid--zero' : ''}" d="M40 ${ax.py(g).toFixed(1)}H${W - 40}"></path>`).join('')}
        ${[-1, 0, 1].map((g) => `<path class="s9-wlab-grid${g === 0 ? ' s9-wlab-grid--zero' : ''}" d="M${ax.px(g).toFixed(1)} 40V${H - 40}"></path>`).join('')}
        <path class="s9-wlab-axis" d="M40 ${ax.py(0)}H${W - 40}M${ax.px(0)} 40V${H - 40}"></path>
        ${data.cloud.map(([re, im]) => `<circle class="s9-wlab-cloud" cx="${ax.px(re).toFixed(1)}" cy="${ax.py(im).toFixed(1)}" r="1.9"></circle>`).join('')}
        ${ideal.map(([re, im]) => `<circle class="s9-wlab-ideal" cx="${ax.px(re).toFixed(1)}" cy="${ax.py(im).toFixed(1)}" r="5.4"></circle>`).join('')}
        ${S9.wlabTick(W - 42, ax.py(0) - 8, 'I', { anchor: 'end' })}
        ${S9.wlabTick(ax.px(0) + 8, 46, 'Q')}
        ${S9.wlabTick(42, ax.py(1) - 6, '+1', { anchor: 'start' })}
        ${S9.wlabTick(42, ax.py(-1) + 12, '−1', { anchor: 'start' })}
      </svg>
    </div>
    ${S9.wlabLegend([['blue', '加噪点云（600 点）'], ['gold', '理想星座点']])}
  </div>`;
};

S9.wlabEyeScreen = (data) => {
  const W = 640;
  const H = 200;
  const ax = S9.wlabAxes({ x0: 0, x1: 32, y0: -1.8, y1: 1.8, w: W, h: H, pad: 30 });
  return `<div class="s9-wlab-screen">
    <div class="s9-wlab-screen-head"><span>EYE / 眼图</span><span class="s9-mono">β 0.35 · 40 条轨迹</span></div>
    <div class="s9-wlab-screen-body">
      <svg class="s9-wlab-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="眼图：40 条升余弦成形轨迹在 β = 0.35 下叠加；琥珀色虚线是最佳判决时刻，所有轨迹在该时刻汇聚成两条清晰电平带。">
        ${[-1, 0, 1].map((g) => `<path class="s9-wlab-grid${g === 0 ? ' s9-wlab-grid--zero' : ''}" d="M30 ${ax.py(g).toFixed(1)}H${W - 30}"></path>`).join('')}
        <path class="s9-wlab-axis" d="M30 30V${H - 30}H${W - 30}"></path>
        ${data.eye.map((trace) => `<path class="s9-wlab-eye-trace" d="${ax.path(trace.map((v, i) => [i, v]))}" vector-effect="non-scaling-stroke"></path>`).join('')}
        <path class="s9-wlab-ref" d="M${ax.px(16).toFixed(1)} 30V${H - 30}" stroke-dasharray="5 4"></path>
        ${S9.wlabTick(26, ax.py(1) + 4, '+1', { anchor: 'end' })}
        ${S9.wlabTick(26, ax.py(-1) + 4, '−1', { anchor: 'end' })}
      </svg>
      ${S9.wlabAxisRow([{ text: '−T/2', pos: 0 }, { text: '0 · 最佳判决时刻', pos: 50 }, { text: '+T/2', pos: 100 }])}
    </div>
    ${S9.wlabLegend([['accent', '成形轨迹（40 条）'], ['gold', '最佳判决时刻']])}
  </div>`;
};

S9.wlabSymbolBay = (data) => {
  const scheme = S9.WLAB_SCHEMES.find((s) => s.key === S9.WLAB_DEFAULT.scheme);
  const ebn0 = S9.WLAB_DEFAULT.snr - 10 * Math.log10(scheme.bits);
  const h = S9.wlabRaisedCosine(0.5, S9.WLAB_DEFAULT.beta);
  return `${F.panel('', '', `
    ${F.panelHead(S9.WLAB_TEXT.symbols, '3 种星座 · 2 个滑块 · 2 张图')}
    <h3 class="s9-sr-only" id="wlab-symbols-h">符号台：星座图、噪声点云与眼图</h3>
    <p class="s9-wlab-intro-p">星座图看的是「噪声把判决点推多远」：Es/N0 越低，点云越散，判决越容易出错。眼图看的是「码间干扰」：升余弦成形的滚降系数 β 越小，占用的带宽越窄，但波形尾巴越长、定时误差的代价越大。</p>
    <div class="s9-wlab-sym-top">
      <div class="s9-wlab-deck">
        <div class="s9-wlab-deck-group">
          <span class="s9-wlab-deck-lab">MAPPING <i>星座映射</i></span>
          ${S9.wlabChips(S9.WLAB_SCHEMES, S9.WLAB_DEFAULT.scheme, '星座映射（静态展示当前 QPSK）', {
            icons: (it) => {
              const pts = S9.wlabConstellation(it.key).slice(0, 16);
              return `<svg viewBox="0 0 16 16" aria-hidden="true">${pts.map(([x, y]) => `<circle cx="${8 + x * 5.4}" cy="${8 - y * 5.4}" r="${it.key === 'qam16' ? 0.9 : 1.5}" fill="currentColor"></circle>`).join('')}</svg>`;
            },
          })}
        </div>
        ${S9.wlabSlider({
          label: '信噪比 Es/N0',
          value: '12',
          unit: 'dB',
          min: -5,
          max: 25,
          ticks: ['−5', '0', '12', '25'],
          note: '点云每个分量按 √(1/(2·10^(Es/N0/10))) 加噪；固定种子让换 SNR 时符号序列不变。',
          aria: '信噪比滑块：当前 12 dB，范围 −5 到 25 dB，步进 1 dB。',
        })}
        <div class="s9-wlab-ledger">
          <span class="s9-mono">SYMBOL LEDGER</span>
          <div><b class="s9-mono">${scheme.bits}</b><i>bit / 符号</i></div>
          <div><b class="s9-mono">${S9.wlabFmtNum(ebn0)}</b><i>等效 Eb/N0 · dB</i></div>
        </div>
        <p class="s9-wlab-ctl-note">琥珀色空心圆为理想星座点（平均功率归一化为 1）。高阶调制每符号携带更多比特，但点间距更小 —— 同样的噪声下更容易误判。</p>
      </div>
      ${S9.wlabConstellationScreen(data)}
      <div class="s9-wlab-sym-read" role="list" aria-label="符号读数">
        ${S9.wlabResultCell('QPSK', '', '当前映射', '每符号 2 bit', 'accent')}
        ${S9.wlabResultCell(S9.wlabFmtNum(ebn0), 'dB', '等效 Eb/N0', '12 − 10·lg 2', 'blue')}
        <div class="s9-wlab-sym-note">
          <span class="s9-mono">READ</span>
          <p>星座框固定 ±1.5；越界点裁到边框，不改变点云统计。点云 600 点、固定种子，切换 SNR 只看噪声，不看换了哪串符号。</p>
        </div>
      </div>
    </div>
    <div class="s9-wlab-eye-row">
      <div class="s9-wlab-deck s9-wlab-deck--eye">
        ${S9.wlabSlider({
          label: '成形滚降系数 β',
          value: '0.35',
          unit: '',
          min: 0,
          max: 1,
          ticks: ['0', '0.35', '0.7', '1'],
          note: 'β 越小，占用带宽越窄，但波形尾巴越长；0 与 1 是两端。',
          aria: '成形滚降系数滑块：当前 0.35，范围 0 到 1，步进 0.05。',
        })}
        <div class="s9-wlab-inline-read"><span>占用带宽 ≈ <b class="s9-mono">${((1 + S9.WLAB_DEFAULT.beta) / 2).toFixed(3)}</b> × 符号率</span><span>h(0.5) = <b class="s9-mono">${S9.wlabFmtNum(h)}</b></span></div>
        <p class="s9-wlab-ctl-note">琥珀色虚线是最佳判决时刻（符号边界）。所有轨迹在该时刻汇聚成两条清晰的电平带 —— 这就是「眼睛张开」；β 越小，其余时刻的轨迹越交织，对时钟抖动的容忍度越低。</p>
      </div>
      ${S9.wlabEyeScreen(data)}
    </div>
  `, { className: 's9-wlab-bay s9-wlab-bay--symbols', rawBody: true, attrs: `id="symbols" aria-labelledby="wlab-symbols-h" ${S9.attrI(4)}`, tag: 'section' })}`;
};

/* ---------- 03 滤波台 ---------- */
S9.wlabProtoGlyph = (kind) => {
  const curves = {
    butterworth: 'M10 22H92C108 22 112 60 128 60H210',
    cheby1: 'M10 18l8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-4C188 32 198 62 210 62',
    cheby2: 'M10 22H120C136 22 142 58 158 58l8-5 8 5 8-5 8 5 8-5 8 5 8-5',
    elliptic: 'M10 18l8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 4C150 26 160 58 176 58l8-5 8 5 8-5 8 5',
  };
  return `<svg class="s9-wlab-proto-glyph" viewBox="0 0 220 72" fill="none" aria-hidden="true">
    <path class="s9-wlab-mini-grid" d="M10 22H210M10 42H210M10 62H210"></path>
    <path class="s9-wlab-proto-line" d="${curves[kind]}"></path>
  </svg>`;
};

S9.wlabFilterRack = () => `<div class="s9-wlab-filter-rack">
  <div class="s9-wlab-rack-group">
    <span class="s9-wlab-deck-lab">TYPE <i>滤波类型</i></span>
    ${S9.wlabChips(S9.WLAB_FILTER_TYPES, S9.WLAB_DEFAULT.filterType, '滤波类型（静态展示当前低通）')}
  </div>
  <div class="s9-wlab-rack-group">
    <span class="s9-wlab-deck-lab">ORDER <i>阶数</i></span>
    <div class="s9-wlab-chips" role="list" aria-label="阶数（静态展示当前 3 阶）">
      ${[1, 2, 3, 4, 5].map((n) => `<span class="s9-wlab-chip s9-wlab-chip--num" data-on="${n === S9.WLAB_DEFAULT.order ? 1 : 0}" role="listitem"${n === S9.WLAB_DEFAULT.order ? ' aria-current="true"' : ''}><b class="s9-mono">${n}</b></span>`).join('')}
    </div>
    <span class="s9-wlab-rack-hint">带通 / 带阻为等效 2n 阶</span>
  </div>
  <div class="s9-wlab-rack-group s9-wlab-rack-group--wide">
    <span class="s9-wlab-deck-lab">PROTOTYPE <i>滤波器原型</i></span>
    ${S9.wlabChips(S9.WLAB_PROTOTYPES, S9.WLAB_DEFAULT.prototype, '滤波器原型（静态展示当前 Butterworth）')}
    <span class="s9-wlab-rack-hint">选 Chebyshev / 椭圆时，下方出现波纹档位；Butterworth 没有波纹参数。</span>
  </div>
  <div class="s9-wlab-rack-group s9-wlab-rack-group--ripple">
    <span class="s9-wlab-deck-lab">RIPPLE <i>条件控件</i></span>
    <div class="s9-wlab-conditional" aria-label="波纹档位为条件控件：当前 Butterworth 不出现">
      <span class="s9-wlab-conditional-chip">0.1 dB</span><span class="s9-wlab-conditional-chip">0.5 dB</span><span class="s9-wlab-conditional-chip">1 dB</span><span class="s9-wlab-conditional-chip">3 dB</span>
      <i>当前原型不出现</i>
    </div>
  </div>
  <div class="s9-wlab-rack-group">
    ${S9.wlabField({ label: '截止频率（MHz）', value: '7.1', unit: 'MHz' })}
  </div>
  <div class="s9-wlab-rack-group">
    ${S9.wlabField({ label: '带宽（kHz，仅带通 / 带阻）', value: '500', unit: 'kHz', note: '当前低通未参与', muted: true })}
  </div>
  <div class="s9-wlab-rack-group s9-wlab-rack-group--proto">
    <span class="s9-wlab-deck-lab">FAMILY <i>原型族示意</i></span>
    <div class="s9-wlab-proto-grid" role="list" aria-label="四种原型的示意曲线">
      ${S9.WLAB_PROTOTYPES.map((p) => `<div class="s9-wlab-proto" data-on="${p.key === S9.WLAB_DEFAULT.prototype ? 1 : 0}" role="listitem" data-tone="${p.tone}">
        <span class="s9-mono">${p.name}</span>${S9.wlabProtoGlyph(p.key)}<i>${p.note}</i>
      </div>`).join('')}
    </div>
    <span class="s9-wlab-rack-hint">示意：只画四种原型的通 / 阻形状，不按当前阶数与频率重算。</span>
  </div>
</div>`;

S9.wlabFilterScreens = (data) => {
  const W = 640;
  const { lo, hi, curve, fcHz } = data.filter;
  const l0 = Math.log10(lo);
  const l1 = Math.log10(hi);
  const magAx = S9.wlabAxes({ x0: l0, x1: l1, y0: -80, y1: 5, w: W, h: 210, pad: 40 });
  const phaseAx = S9.wlabAxes({
    x0: l0,
    x1: l1,
    y0: Math.min(...curve.map((p) => p.phaseDeg)) - 20,
    y1: Math.max(...curve.map((p) => p.phaseDeg)) + 20,
    w: W,
    h: 160,
    pad: 34,
  });
  const delayAx = S9.wlabAxes({
    x0: l0,
    x1: l1,
    y0: Math.min(...curve.map((p) => p.delayUs)) * 0.9,
    y1: Math.max(...curve.map((p) => p.delayUs)) * 1.1,
    w: W,
    h: 160,
    pad: 34,
  });
  const magPts = curve.map((p) => [Math.log10(p.f), p.magDb]);
  const phasePts = curve.map((p) => [Math.log10(p.f), p.phaseDeg]);
  const delayPts = curve.map((p) => [Math.log10(p.f), p.delayUs]);
  const ticks = [fcHz * 0.01, fcHz * 0.1, fcHz, fcHz * 10, fcHz * 100];
  const tickX = ticks.map((f) => magAx.px(Math.log10(f)));
  const atFc = S9.wlabFilterAt(S9.WLAB_DEFAULT.order, fcHz, fcHz);
  return `<div class="s9-wlab-screen">
    <div class="s9-wlab-screen-head"><span>SCREEN B / BODE + PHASE + GROUP DELAY</span><span class="s9-mono">BUTTERWORTH · LP · n3</span></div>
    <div class="s9-wlab-screen-body">
      <div class="s9-wlab-plot-block">
        <div class="s9-wlab-plot-lab"><span>幅频响应（dB）</span><span class="s9-mono">−3 dB @ fc · 低于 −80 dB 截断</span></div>
        <svg class="s9-wlab-plot" viewBox="0 0 ${W} 210" role="img" aria-label="Butterworth 低通 3 阶幅频响应：截止 7.1 MHz，fc 处 −3.0 dB；频率轴 71 kHz 到 710 MHz 对数刻度。">
          ${[0, -3.0103, -20, -40, -60].map((g, i) => `<path class="s9-wlab-grid${i === 0 ? ' s9-wlab-grid--zero' : ''}${i === 1 ? ' s9-wlab-grid--three' : ''}" d="M40 ${magAx.py(g).toFixed(1)}H${W - 40}"></path>`).join('')}
          ${tickX.map((x) => `<path class="s9-wlab-grid s9-wlab-grid--v" d="M${x.toFixed(1)} 30V180"></path>`).join('')}
          <path class="s9-wlab-axis" d="M40 30V180H${W - 40}"></path>
          <path class="s9-wlab-ref" d="M${magAx.px(Math.log10(fcHz)).toFixed(1)} 30V180" stroke-dasharray="4 3"></path>
          <path class="s9-wlab-trace" d="${magAx.path(magPts)}" vector-effect="non-scaling-stroke"></path>
          <circle class="s9-wlab-dot" cx="${magAx.px(Math.log10(fcHz)).toFixed(1)}" cy="${magAx.py(atFc).toFixed(1)}" r="3.6"></circle>
          ${S9.wlabTick(W - 42, magAx.py(0) + 4, '0 dB', { anchor: 'end' })}
          ${S9.wlabTick(W - 42, magAx.py(-60) + 4, '−60', { anchor: 'end' })}
          ${S9.wlabTick(magAx.px(Math.log10(fcHz)) + 8, 44, 'fc 7.1 MHz', { anchor: 'start', cls: 's9-wlab-tick--fc' })}
        </svg>
        <div class="s9-wlab-freq-row" aria-hidden="true">
          ${ticks.map((f, i) => `<span${i === 1 || i === 3 ? ' data-minor="1"' : ''}>${S9.wlabFmtFreq(f)}</span>`).join('')}
        </div>
      </div>
      <div class="s9-wlab-two-plots">
        <div class="s9-wlab-plot-block">
          <div class="s9-wlab-plot-lab"><span>相频响应（度，已解卷绕）</span><span class="s9-mono">UNWRAPPED · 0 → −270°</span></div>
          <svg class="s9-wlab-plot" viewBox="0 0 ${W} 160" role="img" aria-label="相频响应：相位已解卷绕，从直流通带的 0 度连续下降到阻带的约 −270 度。">
            ${[0, -90, -180, -270].map((g) => `<path class="s9-wlab-grid" d="M34 ${phaseAx.py(g).toFixed(1)}H${W - 34}"></path>`).join('')}
            <path class="s9-wlab-axis" d="M34 20V130H${W - 34}"></path>
            <path class="s9-wlab-trace s9-wlab-trace--blue" d="${phaseAx.path(phasePts)}" vector-effect="non-scaling-stroke"></path>
            ${S9.wlabTick(W - 36, phaseAx.py(-90) + 4, '−90°', { anchor: 'end', cls: 's9-wlab-tick--phase' })}
            ${S9.wlabTick(W - 36, phaseAx.py(-180) + 4, '−180°', { anchor: 'end', cls: 's9-wlab-tick--phase' })}
            ${S9.wlabTick(W - 36, phaseAx.py(-270) + 4, '−270°', { anchor: 'end', cls: 's9-wlab-tick--phase' })}
          </svg>
        </div>
        <div class="s9-wlab-plot-block">
          <div class="s9-wlab-plot-lab"><span>群延迟（μs）</span><span class="s9-mono">峰值 0.2 µs · τ = −dφ/dω</span></div>
          <svg class="s9-wlab-plot" viewBox="0 0 ${W} 160" role="img" aria-label="群延迟：通带内较平坦，截止频率附近出现峰值；单位微秒。">
            ${[0, 0.1, 0.2].map((g) => `<path class="s9-wlab-grid" d="M34 ${delayAx.py(g).toFixed(1)}H${W - 34}"></path>`).join('')}
            <path class="s9-wlab-axis" d="M34 20V130H${W - 34}"></path>
            <path class="s9-wlab-trace s9-wlab-trace--green" d="${delayAx.path(delayPts)}" vector-effect="non-scaling-stroke"></path>
            ${S9.wlabTick(W - 36, delayAx.py(0.1) + 4, '0.1', { anchor: 'end', cls: 's9-wlab-tick--delay' })}
            ${S9.wlabTick(W - 36, delayAx.py(0.2) + 4, '0.2', { anchor: 'end', cls: 's9-wlab-tick--delay' })}
          </svg>
        </div>
      </div>
    </div>
    ${S9.wlabLegend([['accent', '幅频 / dB'], ['blue', '相频 / 度'], ['green', '群延迟 / μs'], ['gold', 'fc 7.1 MHz']])}
  </div>`;
};

S9.wlabFilterBay = (data) => `${F.panel('', '', `
  ${F.panelHead(S9.WLAB_TEXT.filter, '4 类型 · 5 阶 · 4 原型 · 3 张图')}
  <h3 class="s9-sr-only" id="wlab-filter-h">滤波台：滤波类型、阶数、原型与幅频 / 相频 / 群延迟</h3>
  <p class="s9-wlab-intro-p">三种原型（Butterworth / Chebyshev I / Chebyshev II）都按极点与零点位置解析求值，不是查表拟合，因此幅频、相频、群延迟三条曲线严格出自同一个传递函数。同阶数下 Chebyshev 的过渡带更陡，代价是通带或阻带出现等幅波纹、相位非线性更强 —— 这就是「选择性」与「波形保真」的取舍。</p>
  ${S9.wlabFilterRack()}
  <div class="s9-wlab-bay-main">
    ${S9.wlabFilterScreens(data)}
    <div class="s9-wlab-results" data-cols="4" role="list" aria-label="滤波器响应读数">
      ${S9.wlabResultCell('7.1', 'MHz', '中心 / 截止点', '低通：−3.0 dB', 'accent')}
      ${S9.wlabResultCell('71 kHz – 710 MHz', '', '扫描区间', '两端 0.0 / −120.0 dB', 'blue')}
      ${S9.wlabResultCell('3', '', '阶数', 'n 阶（非 2n）', 'green')}
      ${S9.wlabResultCell('Butterworth', '', '原型', '最平坦 · 无波纹', 'gold')}
    </div>
    <p class="s9-wlab-body-note">群延迟描述「不同频率的包络到达时间差」：它在通带内越平坦，宽带信号（SSB 话音、数字模式）的波形失真越小。平坦幅度（Butterworth）的代价正是相位非线性，而 Chebyshev 用等幅波纹换来更陡的过渡带 —— 带阻在陷波中心处群延迟必然出现尖峰。</p>
  </div>
`, { className: 's9-wlab-bay s9-wlab-bay--filter', rawBody: true, attrs: `id="filter" aria-labelledby="wlab-filter-h" ${S9.attrI(5)}`, tag: 'section' })}`;

/* ---------- 04 容量台 ---------- */
S9.wlabShannonRuler = (data) => {
  const lo = -2;
  const hi = 20;
  const pos = (v) => (((v - lo) / (hi - lo)) * 100).toFixed(2);
  return `<div class="s9-wlab-limit" role="img" aria-label="Eb/N0 极限尺：香农极限 −1.59 dB 在左端，当前工作点 ${S9.wlabFmtNum(data.ebn0)} dB 在右侧；低于极限不可能可靠通信。">
    <div class="s9-wlab-limit-head"><span>Eb/N0 极限尺 / LIMIT RULER</span><span class="s9-mono">−2 … 20 dB</span></div>
    <div class="s9-wlab-limit-track">
      <span class="s9-wlab-limit-zone" style="width:${pos(-1.59)}%"></span>
      <span class="s9-wlab-limit-mark" style="left:${pos(-1.59)}%"><i class="s9-mono">−1.59 dB · 香农极限</i></span>
      <span class="s9-wlab-limit-now" style="left:${pos(data.ebn0)}%"><i class="s9-mono">${S9.wlabFmtNum(data.ebn0)} dB · 当前</i></span>
    </div>
    <div class="s9-wlab-limit-ticks"><span>−2</span><span>0</span><span>5</span><span>10</span><span>15</span><span>20 dB</span></div>
  </div>`;
};

S9.wlabShannonScreen = (data) => {
  const W = 640;
  const H = 240;
  const ax = S9.wlabAxes({ x0: -5, x1: 40, y0: 0, y1: 13, w: W, h: H, pad: 34 });
  const pts = [];
  for (let i = 0; i <= 120; i += 1) {
    const snr = -5 + (45 * i) / 120;
    pts.push([snr, Math.min(S9.wlabSpectralEfficiency(snr), 13)]);
  }
  const mx = ax.px(S9.WLAB_DEFAULT.shannonSnr);
  const my = ax.py(Math.min(data.se, 13));
  return `<div class="s9-wlab-screen">
    <div class="s9-wlab-screen-head"><span>SCREEN C / SE–SNR</span><span class="s9-mono">SPECTRAL EFFICIENCY</span></div>
    <div class="s9-wlab-screen-body">
      <div class="s9-wlab-plot-block">
        <div class="s9-wlab-plot-lab"><span>频谱效率上限（bit/s/Hz）随信噪比变化</span><span class="s9-mono">13 bit/s/Hz 截断</span></div>
        <svg class="s9-wlab-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="香农频谱效率曲线：横轴信噪比 −5 到 40 dB，纵轴 0 到 13 bit/s/Hz；20 dB 时工作点 6.66 bit/s/Hz，虚线十字标记。">
          ${[0, 4, 8, 12].map((g) => `<path class="s9-wlab-grid" d="M34 ${ax.py(g).toFixed(1)}H${W - 34}"></path>`).join('')}
          ${[-5, 0, 10, 20, 30, 40].map((x) => `<path class="s9-wlab-grid s9-wlab-grid--v" d="M${ax.px(x).toFixed(1)} 24V${H - 34}"></path>`).join('')}
          <path class="s9-wlab-axis" d="M34 24V${H - 34}H${W - 34}"></path>
          <path class="s9-wlab-trace s9-wlab-trace--blue" d="${ax.path(pts)}" vector-effect="non-scaling-stroke"></path>
          <path class="s9-wlab-ref" d="M${mx.toFixed(1)} ${my.toFixed(1)}V${H - 34}" stroke-dasharray="5 4"></path>
          <path class="s9-wlab-ref" d="M34 ${my.toFixed(1)}H${mx.toFixed(1)}" stroke-dasharray="5 4"></path>
          <circle class="s9-wlab-dot" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5"></circle>
          ${[0, 4, 8, 12].map((g) => S9.wlabTick(30, ax.py(g) + 4, String(g), { anchor: 'end' })).join('')}
          ${S9.wlabTick(ax.px(20) + 8, my - 10, '20 dB · 6.66', { anchor: 'start' })}
          ${S9.wlabTick(W - 34, 20, 'SE bit/s/Hz', { anchor: 'end' })}
        </svg>
        ${S9.wlabAxisRow([
          { text: '−5', pos: 0 },
          { text: '0', minor: true, pos: 11.11 },
          { text: '10', minor: true, pos: 33.33 },
          { text: '20', pos: 55.56 },
          { text: '30', minor: true, pos: 77.78 },
          { text: '40 dB', pos: 100 },
        ], { cls: 's9-wlab-axis-row--6' })}
      </div>
      ${S9.wlabShannonRuler(data)}
    </div>
    ${S9.wlabLegend([['blue', 'SE = log₂(1 + S/N)'], ['gold', '当前工作点'], ['muted', '极限尺：−1.59 dB 以下不可达']])}
  </div>`;
};

S9.wlabShannonBay = (data) => `${F.panel('', '', `
  ${F.panelHead(S9.WLAB_TEXT.shannon, '2 个滑块 · 1 张图 · 3 项读数')}
  <h3 class="s9-sr-only" id="wlab-shannon-h">容量台：带宽、信噪比与香农容量</h3>
  <p class="s9-wlab-intro-p">香农公式 C = B·log₂(1 + S/N) 给出了带宽 B、信噪比 S/N 与无差错可达速率 C 的硬上限。它解释了业余无线电里的两个常识：提高功率（涨 S/N）能换速率，但收益是对数的；而 CW 能在极低信噪比下工作，是因为它把速率压到极低。</p>
  <div class="s9-wlab-bay-body">
    <div class="s9-wlab-deck">
      <div class="s9-wlab-formula"><span class="s9-mono">SHANNON</span><b>C = B · log₂(1 + S/N)</b><i>硬上限，不是实现速率</i></div>
      ${S9.wlabSlider({
        label: '带宽 B',
        value: '3.0',
        unit: 'kHz',
        min: 0.1,
        max: 500,
        ticks: ['0.1', '100', '300', '500'],
        note: '量程 0.1–500 kHz、步进 0.1；常用短波带宽挤在左端，读数与滑杆同看。',
        aria: '带宽滑块：当前 3.0 kHz，范围 0.1 到 500 kHz，步进 0.1 kHz。',
      })}
      ${S9.wlabSlider({
        label: '信噪比 S/N',
        value: '20',
        unit: 'dB',
        min: -10,
        max: 40,
        ticks: ['−10', '0', '20', '40'],
        note: '曲线与读数取同一个工作点；SE 趋于 0 时 Eb/N0 收敛到 −1.59 dB。',
        aria: '信噪比滑块：当前 20 dB，范围 −10 到 40 dB，步进 1 dB。',
      })}
    </div>
    <div class="s9-wlab-bay-main">
      ${S9.wlabShannonScreen(data.shannon)}
      <div class="s9-wlab-results" data-cols="3" role="list" aria-label="香农容量读数">
        ${S9.wlabResultCell(S9.wlabFmtRate(data.shannon.cap), '', '可达速率上限', 'B 3.0 kHz', 'accent')}
        ${S9.wlabResultCell(S9.wlabFmtNum(data.shannon.se), 'bit/s/Hz', '频谱效率', 'log₂(1 + 100)', 'blue')}
        ${S9.wlabResultCell(S9.wlabFmtNum(data.shannon.ebn0), 'dB', '等效 Eb/N0', '20 − 10·lg 6.66', 'gold')}
      </div>
      <p class="s9-wlab-body-note">香农极限是 Eb/N0 = −1.59 dB：频谱效率再低也跨不过这条线，这正是「深空通信能极低速通联」的理论依据。把带宽翻倍可以换来 3 dB 的等效信噪比改善 —— 这就是扩频与 FT8 这类窄带弱信号模式用时间换功率的原因。</p>
    </div>
  </div>
`, { className: 's9-wlab-bay s9-wlab-bay--shannon', rawBody: true, attrs: `id="shannon" aria-labelledby="wlab-shannon-h" ${S9.attrI(6)}`, tag: 'section' })}`;

/* ---------- 05 页尾 ---------- */
S9.wlabAfter = () => `${F.panel('', '', `
  <h3 class="s9-sr-only" id="wlab-after-h">页尾：自测、相关主题、溯源与路由目录</h3>
  <div class="s9-wlab-after-body">
    <div class="s9-wlab-after-cell" data-tone="muted">
      <div class="s9-wlab-after-head"><span class="s9-mono">01</span><span class="s9-wlab-after-flag s9-mono">未登记 · 不出现</span></div>
      <div class="s9-wlab-after-figure"><b class="s9-mono">0</b><span class="s9-mono">题</span></div>
      <h4>自测</h4>
      <p class="s9-note">/waveform-lab 未登记 topic_quiz::TOPIC_TOPS；路由外壳不追加自测块。</p>
    </div>
    <div class="s9-wlab-after-cell" data-tone="muted">
      <div class="s9-wlab-after-head"><span class="s9-mono">02</span><span class="s9-wlab-after-flag s9-mono">未登记 · 不出现</span></div>
      <div class="s9-wlab-after-figure"><b class="s9-mono">0</b><span class="s9-mono">条</span></div>
      <h4>相关主题</h4>
      <p class="s9-note">/waveform-lab 未登记 related::RELATED；路由外壳不追加相关主题块。</p>
    </div>
    <div class="s9-wlab-after-cell" data-tone="muted">
      <div class="s9-wlab-after-head"><span class="s9-mono">03</span><span class="s9-wlab-after-flag s9-mono">未挂载</span></div>
      <div class="s9-wlab-after-figure"><b class="s9-mono">—</b><span class="s9-mono">无</span></div>
      <h4>溯源</h4>
      <p class="s9-note">WaveformLabPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
    </div>
    <div class="s9-wlab-after-cell" data-tone="blue">
      <div class="s9-wlab-after-head"><span class="s9-mono">04</span><span class="s9-wlab-after-flag s9-mono">已收录</span></div>
      <div class="s9-wlab-after-figure"><b class="s9-mono">1</b><span class="s9-mono">条</span></div>
      <h4>路由目录</h4>
      <p class="s9-note">registry.rs 的 toolCalc 分组收录「波形实验室」；core::search 静态搜索 0 条，本页不画搜索框。</p>
    </div>
  </div>
  <div class="s9-wlab-after-foot">${F.note('页尾前三格是缺席说明：自测与相关主题未在 core 登记，页面也未挂 ProvenanceNote；第四格是正向索引：路由目录有条目，但静态搜索不收录本页。不补假按钮、假题目或假链接。')}</div>
`, { className: 's9-wlab-after', attrs: `aria-labelledby="wlab-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.WLAB_TEXT.after, '路由外壳 · 3 块缺席 + 1 条目录') })}`;

/* ---------- 页面板 ---------- */
S9.B.toolworkbench = () => {
  const data = S9.wlabComputeDefault();
  const C = S9.WLAB_COUNT;
  const power = data.power;

  const head = `<div class="s9-wlab-head" ${S9.attrI(1)}>
    <div class="s9-wlab-head-main">
      <span class="s9-wlab-kicker s9-mono">${S9.WLAB_TEXT.kicker}</span>
      <div class="s9-wlab-title-row">
        <h2 class="s9-h s9-wlab-title">${S9.WLAB_TEXT.title}</h2>
        <span class="s9-wlab-title-en s9-mono">${S9.WLAB_TEXT.en}</span>
        <span class="s9-wlab-count s9-mono">${C.stations} 座台位 · ${C.plots} 张曲线 · ${C.modulations} 种调制 · ${C.filterTypes} 类滤波</span>
      </div>
      <p class="s9-wlab-sub">${S9.WLAB_TEXT.sub}</p>
      <p class="s9-wlab-intro">四座独立的本地台位：先看波形与频谱，再看符号的星座与眼图，然后检查滤波器的幅频 / 相频 / 群延迟，最后用香农公式量一量信道容量。每座台位各有一组参数，全部在浏览器里计算；页面不读存档、不发请求。</p>
      <div class="s9-wlab-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-wlab-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>看波形</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>读符号</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>查滤波</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">04</b>量容量</span>
      </div>
      <div class="s9-wlab-tags">${F.tag('LOCAL · 本地计算', { tone: 'blue' })}${F.tag('SIG · LAB')}${F.tag('NO STORAGE · 不落盘')}</div>
      <p class="s9-wlab-bound"><span class="s9-mono">SCOPE</span>四座台位彼此独立；天线求解归 /nec，匹配归 /smith，滤波器器件与选型归 /filters，DSP 基础归 /dsp，调制理论归 /modulation。本页只做波形 / 符号 / 滤波 / 容量的本地演示。</p>
    </div>
    <div class="s9-wlab-head-side">${S9.wlabRack(data)}</div>
  </div>`;

  const readout = `<div class="s9-wlab-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${S9.wlabResultCell(String(C.stations), '座', '独立台位', '波形 / 符号 / 滤波 / 容量', 'accent')}
    ${S9.wlabResultCell(String(C.plots), '张', '曲线', '2 + 2 + 3 + 1', 'blue')}
    ${S9.wlabResultCell(String(C.modulations), '种', '模拟调制', 'AM / DSB / USB / LSB / FM', 'green')}
    ${S9.wlabResultCell(String(C.filterTypes), '类', '滤波类型', '4 类型 · 5 阶 · 4 原型', 'gold')}
  </div>`;

  const states = [
    ['默认态', 'AM m=1 · fc/fm=20；QPSK 12 dB · β=0.35；LP Butterworth n=3 @ 7.1 MHz；3 kHz · 20 dB', '产品初值'],
    ['切 FM', '滑杆改读 β；读数条换成 β / Δf / 卡森带宽；波形与频谱重算', '本地计算'],
    ['DSB / USB / LSB', '波形与频谱变；功率条仍按 AM 公式显示（现有口径，不在本轮改算法）', '现有实现'],
    ['m 下限 0.1', '总功率 1.005、边带占比 0.5%；波形几乎是一条纯载波', '本地计算'],
    ['m 上限 6', '包络严重过调制；时域纵轴自动量程，不再被 ±1.25 裁平；功率按 m=6', '本地计算'],
    ['fc/fm 10 / 60', '频谱横轴范围与载波虚线位置跟着变；边带间距不变（±1 fm）', '本地计算'],
    ['星座切换', 'BPSK / QPSK / 16QAM；每符号 1 / 2 / 4 bit；点云与理想点重算', '本地计算'],
    ['SNR −5 / 25', '点云散 / 聚；等效 Eb/N0 = SNR − 10·lg(每符号 bit)', '本地计算'],
    ['β 0 / 1', '眼图最交织 / 最张开；占用带宽 0.5× / 1× 符号率；h(0.5) 随之变', '本地计算'],
    ['滤波类型切换', '带通 / 带阻使用带宽；扫描区间改为 fc ± 3bw；阶数标注变 2n；刻度加 fc±bw', '本地计算'],
    ['阶数 1–5', '滚降变陡；结果条阶数同步；带通 / 带阻仍为 2n', '本地计算'],
    ['原型切换', 'Butterworth 无波纹；Cheby1 通带 0.1/0.5/1/3 dB；Cheby2 阻带 20/40/60/80 dB；椭圆两组都出现并给出 Ωs', '本地计算'],
    ['频率 / 带宽留空', 'fc 回退 7.1 MHz、bw 回退 500 kHz（页面现有 unwrap_or）', '现有实现'],
    ['低通 / 高通时的带宽', '字段仍显示，但不参与计算；设计加「仅带通 / 带阻」与「未参与」标记', '呈现标注'],
    ['B 0.1 / 500 kHz', 'C = B·SE；SE 不变；极限尺上的当前点只随 SNR', '本地计算'],
    ['SNR −10 / 40', 'SE 0.14 / 13.29（曲线在 13 截断）；C 随 B 成比例', '本地计算'],
    ['空 / 加载 / 错误', '无：常量 + 本地公式；core 对非法 spec 返回空波形 / 空谱，UI 不触发', '必须保持'],
    ['存储 / 网络 / URL', '不读存档、不发请求、不写 URL；刷新回到初值', '只读'],
    ['多语言', `${C.i18n} 条界面文案 + ${C.shared} 条 knowledge 词条；缺译回退中文`, '译文层'],
    ['搜索 / 相关 / 自测 / 溯源', '0 / 0 / 0 / 无；路由目录有条目', '外壳'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('计算') || n.includes('登记') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：四座台位都由编译期常量与本地纯函数驱动；滑杆、芯片与输入框只改本页内存。页尾的 0 块是「未登记」，不是空态错误。', { tone: 'info' })}
      <div class="s9-wlab-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('默认值与边界值都来自产品页；「切 FM」「带通」「椭圆」等分支只改读数与曲线，不新增存储、请求或分享。设计板只画默认快照，其余状态以本表为准。')}
    `, { className: 's9-wlab-states', attrs: `${S9.attrI(8)}`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 交互页只有这些分支`) })}`;

  const layoutCard = (label, tone, title, note) => `<div class="s9-wlab-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-wlab-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-wlab-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 380px 四站机架；4 项读数一行；01 / 02 / 04 左 300px 控制台 + 右屏幕；03 控制架在上、三张图在下；结果条 3–4 格一行。')}
      ${layoutCard('平板', 'blue', '901–1199px', '页头纵排（≤1024），机架整宽且 4 列；01 / 02 / 04 控制台 260px；03 控制架 2 列，三张图纵向；结果条保持一行。')}
      ${layoutCard('窄屏', 'green', '721–900px', '页头纵排；读数 2×2；01 / 02 / 04 控制台与屏幕纵排；03 控制架单列；相频 / 群延迟并排改成纵排；结果条 2×2。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与全部读数；四站机架 2×2；结果条 2×2；长句换行不截断；曲线按容器缩放，0 横向溢出。')}
    </div>
    <div class="s9-wlab-layouts-foot">${F.note('本页只有参数控件与曲线重算，没有筛选、排序、详情、收藏、导出或打印；版式只改控制台、屏幕与结果条的排列。')}</div>
  `, { className: 's9-wlab-layouts-panel', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 4 座台位') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-wlab-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 toolCalc / 签名 Lab', 'registry.rs · MORE_GROUPS · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('波形参数'), '调制 5 种；m / β 0.1–6 step 0.1；fc/fm 10–60 step 2；periods 2；samples 1024', 'wave_section.rs 的常量与 Slider 边界', F.badge('静态边界', 'accent')],
          [F.mono('波形输出'), '时域波形 1024 点；单边谱 512 bin；Hann 窗；峰值归一化 0 dB；−120 dB 下限', 'ham_web_core::waveform_lab::{waveform, spectrum}', F.badge('本地公式', 'accent')],
          [F.mono('功率读数'), '总功率 / 单边带 / 边带占比；AM 载波归一化为 1', 'waveform_lab::am_power', F.badge('本地公式', 'accent')],
          [F.mono('FM 读数'), 'β / 峰值频偏 Δf = β·fm / 卡森带宽 2(β+1)·fm', 'waveform_lab::carson_bandwidth_hz', F.badge('本地公式', 'accent')],
          [F.mono('符号参数'), '3 种映射；Es/N0 −5–25 step 1；点云 600 点；固定种子', 'symbol_section.rs 的 Slider 与常量', F.badge('静态边界', 'accent')],
          [F.mono('星座输出'), '理想点（平均功率归一化 1）+ 加噪点云；每分量 σ = √(1/(2·10^(SNR/10)))', 'waveform_lab::{scatter, Scheme::constellation}', F.badge('本地公式', 'accent')],
          [F.mono('眼图参数'), 'β 0–1 step 0.05；SPS 16；SPAN 6；TRACES 40；固定种子', 'symbol_section.rs 的常量', F.badge('静态边界', 'accent')],
          [F.mono('眼图输出'), '40 条 × 33 点；升余弦成形；最佳判决时刻在 2 个符号中点', 'waveform_lab::{raised_cosine, eye_traces}', F.badge('本地公式', 'accent')],
          [F.mono('滤波参数'), '类型 4；阶数 1–5；原型 4；波纹 0.1/0.5/1/3 或 20/40/60/80 dB；fc 0.01–6000 MHz；bw 0.1–100000 kHz', 'filter_section.rs 的 Slider / NumberField 边界', F.badge('静态边界', 'accent')],
          [F.mono('滤波输出'), '对数扫描 260 点；幅频 / 解卷绕相频 / 群延迟；LP/HP 看 2 个十倍频程，BP/BS 看 ±3bw', 'waveform_lab::response_curve_log', F.badge('本地公式', 'accent')],
          [F.mono('香农参数'), 'B 0.1–500 kHz step 0.1；S/N −10–40 dB step 1；STEPS 120；SE_MAX 13', 'shannon_section.rs 的常量与 Slider 边界', F.badge('静态边界', 'accent')],
          [F.mono('香农输出'), 'C = B·log₂(1+S/N)；SE = log₂(1+S/N)；Eb/N0 = S/N − 10·lg SE；极限 −1.59 dB', 'waveform_lab::{capacity_bps, spectral_efficiency, ebn0_db, SHANNON_LIMIT_EBN0_DB}', F.badge('本地公式', 'accent')],
          [F.mono('界面文案'), `${C.i18n} 条 tools.json + ${C.shared} 条 knowledge.json（低通 / 高通 / 带通 / 带阻）`, 'data/i18n/{zh,en,es}', F.badge('译文层', 'accent')],
          [F.mono('页内锚点'), '#wave / #symbols / #filter / #shannon；/smith 链到 #filter', 'waveform_lab/*.rs 的 section id · smith/mod.rs', F.badge('必须保持', 'accent')],
          [F.mono('e2e 契约'), 'section#wave / #filter；role=radio 的调制与原型；input aria-label=调制指数；#filter-fc-mhz', 'e2e/tests/waveform_lab.spec.ts', F.badge('必须保持', 'accent')],
          [F.mono('页尾自测'), '0 题', '/waveform-lab 未登记 topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          [F.mono('相关主题'), '0 条', '/waveform-lab 未登记 related::RELATED', F.badge('未登记')],
          [F.mono('溯源'), '无', 'WaveformLabPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), '0 条；路由目录有条目', 'core::search 未收录；registry toolCalc 分组', F.badge('外壳')],
          [F.mono('多语言'), '缺译回退中文', 'data/i18n/{en,es}/tools.json · knowledge.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空；非法 spec 由 core 返回空波形 / 空谱', 'waveform_lab 的 spec_is_usable / spectrum 前置条件', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；滑杆与输入只在本页内存', '页面只读 + 本地交互', F.badge('只读')],
          [F.mono('工具边界'), '/nec · /smith · /filters · /dsp · /modulation · /tools', '相邻页各有独立路由；本页不引用它们的读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('全部读数由 ham_web_core::waveform_lab 的纯函数在浏览器本地计算；设计板按同一组公式现算默认态。曲线、刻度、图例、原型族示意与极限尺是呈现派生，不改写任何读数或原文。')}
    ${F.note('页尾自测 / 相关主题未登记，路由外壳不追加块；站内静态搜索未收录本页，路由目录有条目。')}
  `, { className: 's9-wlab-contract', attrs: `${S9.attrI(10)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', 'LOCAL · 纯函数 · 无后端') })}`;

  const changed = [
    ['第一屏', '标题 + 副标题 + 四张等权卡的第一块', '页头 + **四站机架** + 4 项读数 + 四步读法；先看到四张缩略图与默认读数'],
    ['结构', '四张同构卡片平铺（波形 / 星座 / 滤波 / 香农）', '**01 波形台 → 02 符号台 → 03 滤波台 → 04 容量台**；每座台位都是「控制台 + 屏幕 + 读数条」'],
    ['波形', '芯片 + 两个滑杆 + 两张图 + 一段功率条', '**01 波形台**：调制芯片 / 指数 / 载波比 + 时域（自动量程）+ 频谱（刻度 / 载波虚线）+ 三格功率读数'],
    ['符号', '星座在左、滑杆在右、眼图整宽', '**02 符号台**：映射芯片（带微型星座）+ SNR + 星座屏 + 读数；β 与眼图独立成行'],
    ['滤波', '5 行芯片 / 字段 + 三张图挤在一列', '**03 滤波台**：控制架（类型 / 阶数 / 原型 / 条件波纹 / 频率）在上，Bode 屏 + 相频 / 群延迟并排 + 四格读数'],
    ['容量', '两个滑杆 + 一张曲线 + 结果条', '**04 容量台**：公式卡 + 两个滑杆 + SE–SNR 屏 + **Eb/N0 极限尺** + 三格读数'],
    ['页尾', '直接结束，无任何说明', '**05 页尾**：3 格缺席（自测 / 相关 / 溯源）+ 1 格正向目录（路由已收录、搜索 0 条）'],
    ['手机', '单列文本；图与说明纵向堆叠；滤波刻度右侧被裁', '四站机架 2×2；读数 2×2；控制台与屏幕纵排；刻度抽稀且首尾锚定；0 横向溢出'],
    ['视觉', '与全站知识页同构的卡片流；曲线无图例 / 无刻度', '仪器语言：四站机架、屏幕边框、网格、图例、自动量程、极限尺；色只分区不表状态'],
    ['交互', '滑杆 + 芯片 + 数字输入；全部本地重算', '**原样保留**：5 调制 / 3 星座 / 4 类型 / 5 阶 / 4 原型 / 6 滑杆 / 2 输入；不新增第三种交互'],
    ['能力', '4 座台位、8 张图、4 段读数', '**一条不多**：无筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 存储 / 请求'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-wlab-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-waveform-lab-page-redesign.md §1.2、§7；本页只改呈现，不改任何计算、交互边界与外壳行为。')}
  `, { className: 's9-wlab-changed', attrs: `${S9.attrI(11)}`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  const family = `${F.panel('', '', `
    <div class="s9-wlab-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 机架 + 读法）→ 4 项读数 → 01–04 台位 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note；页面专用 .s9-wlab-* 只服务本板'],
          ['差异清单', `本页 = ${C.stations} 座台位 + ${C.plots} 张曲线 + ${C.modulations} 种调制 + ${C.schemes} 种星座 + ${C.filterTypes} 类型 / ${C.orders} 阶 / ${C.prototypes} 原型 + 6 个滑杆（波形 2 / 符号 2 / 香农 2）；无筛选 / 排序 / 详情 / 收藏 / 导出 / 存储。`],
          ['相邻页面', '/nec 天线矩量法；/smith 匹配；/filters 滤波器件与选型；/dsp 数字信号处理；/modulation 调制理论；/tools 计算器。本页只做四座本地演示台。'],
          ['覆盖路由', '/waveform-lab · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-wlab-family', attrs: `${S9.attrI(12)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · SIGNAL BENCH', '工具族 · 本地计算 + 多屏曲线') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-wlab-page">
    ${head}
    ${readout}
    ${S9.wlabWaveBay(data)}
    ${S9.wlabSymbolBay(data)}
    ${S9.wlabFilterBay(data)}
    ${S9.wlabShannonBay(data)}
    ${S9.wlabAfter()}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
