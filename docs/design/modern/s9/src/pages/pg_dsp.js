/* S9 CONSOLE · s9/src/pages/pg_dsp.js · 数字信号处理基础（/dsp）页面级板
   功能基线：crates/app/src/pages/dsp_basics.rs
   + crates/core/src/dsp_basics.rs::{DSP_CONCEPTS, DSP_FORMULAS, WINDOW_TABLE,
     FILTER_TYPES, DSP_STEPS, DSP_TIPS}
   + 路由外壳追加的「自测 3 题」（/dsp → 设备）与「相关主题」。
   版面：页头（采样监看 连续 / 采样 / 量化 + 奈奎斯特闸）→ 四个站（10 概念）
        → 采样与量化（5 条公式 + 位数阶梯）→ 窗函数（主瓣 × 旁瓣）
        → 滤波器（2 通用 + 2 专用）→ 典型 SDR 接收链（6 站）→ 要点（5 条）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   10 条概念、5 条公式、5 个窗、4 类滤波器、6 步链路与 5 条要点都是 crates/core 的逐字快照。
   四个站、角色标签、公式小图、位数阶梯、窗形与旁瓣刻度、链路域标签与交叉引用只是呈现派生：
   原文整句仍在各卡与各行里。页面本身没有输入、判分、筛选、详情、存储或请求；
   页尾两个外壳块只标位置与行为。真实口径与差异见 docs/design/modern/s9-dsp-page-redesign.md。 */

/* crates/core/src/dsp_basics.rs::DSP_CONCEPTS（10 条，字段逐字照录）。 */
S9.DSP_CONCEPTS = [
  ['采样 Sampling', '按固定时间间隔把连续信号变成离散序列，间隔的倒数即采样率 fs。'],
  ['奈奎斯特定理', '无失真采样要求 fs > 2 · fmax（fmax 为信号最高频率），否则发生混叠。'],
  ['混叠 Aliasing', '高于 fs/2 的频率被折回低频，形成无法与真实信号区分的假信号；采样前必须加抗混叠低通。'],
  ['量化 Quantization', '把连续幅度离散为有限电平，位数 N 决定量化噪声与动态范围。'],
  ['FFT', '快速傅里叶变换，把时域样本转到频域，是频谱 / 瀑布图的核心。'],
  ['窗函数 Window', '对有限长样本加权以抑制频谱泄漏；窗越平滑旁瓣越低，但主瓣越宽。'],
  ['卷积 / 相关', '卷积描述系统对输入的响应；相关用于同步、测距与信噪比估计。'],
  ['抽取 / 内插', '抽取降低采样率（须先抗混叠滤波），内插提高采样率（须后置平滑滤波）。'],
  ['DDC / DUC', '数字下变频 / 上变频：混频到基带并抽取（DDC），或内插并混频到射频（DUC），是 SDR 的核心。'],
  ['AGC', '自动增益控制，用可变增益把信号幅度维持在 ADC 的有效动态范围内。'],
];

/* 角色标签是呈现派生：每个词只取原文里的动作词，不改写说明。 */
S9.DSP_ROLES = {
  '采样 Sampling': '动作',
  '奈奎斯特定理': '条件',
  '混叠 Aliasing': '风险',
  '量化 Quantization': '动作',
  FFT: '变换',
  '窗函数 Window': '处理',
  '卷积 / 相关': '运算',
  '抽取 / 内插': '重采样',
  'DDC / DUC': '架构',
  AGC: '环路',
};

/* 四个站是呈现分组：站名与速记取自概念原文，术语仍按 core 顺序各出现一次。 */
S9.DSP_STATIONS = [
  {
    no: '01',
    name: '离散化',
    en: 'DISCRETIZE',
    note: '时间与幅度各切一刀',
    tone: 'blue',
    terms: ['采样 Sampling', '奈奎斯特定理', '混叠 Aliasing', '量化 Quantization'],
  },
  {
    no: '02',
    name: '频域',
    en: 'SPECTRUM',
    note: 'FFT 把样本变成频谱，窗函数压住泄漏',
    tone: 'accent',
    terms: ['FFT', '窗函数 Window'],
  },
  {
    no: '03',
    name: '运算',
    en: 'OPERATIONS',
    note: '卷积 / 相关描述系统与同步，抽取 / 内插改变数据率',
    tone: 'violet',
    terms: ['卷积 / 相关', '抽取 / 内插'],
  },
  {
    no: '04',
    name: '系统',
    en: 'SYSTEM',
    note: 'SDR 的变频与幅度控制',
    tone: 'green',
    terms: ['DDC / DUC', 'AGC'],
  },
];

/* crates/core/src/dsp_basics.rs::DSP_FORMULAS（5 条 × 3 字段，逐字照录）。
   viz / tag 是呈现派生，只决定小图形态，不改写公式与说明。 */
S9.DSP_FORMULAS = [
  {
    name: '采样定理',
    formula: 'fs > 2 · fmax',
    desc: '否则混叠；工程上常取 2.5–5 倍并配抗混叠滤波器。',
    viz: 'guard',
    tag: 'NYQUIST',
  },
  {
    name: 'FFT 频率分辨率',
    formula: 'Δf = fs / N',
    desc: 'N 为 FFT 点数；点越多分辨率越高，但时间窗越长。',
    viz: 'bins',
    tag: 'BINS',
  },
  {
    name: '量化信噪比',
    formula: 'SNR ≈ 6.02 · N + 1.76 dB',
    desc: '满量程正弦的理论量化 SNR，N 为 ADC 位数。',
    viz: 'snr',
    tag: 'SNR',
    same: 1,
  },
  {
    name: '动态范围',
    formula: 'DR ≈ 6.02 · N + 1.76 dB',
    desc: '可分辨的最大与最小信号之比，与位数直接相关。',
    viz: 'dr',
    tag: 'DR',
    same: 1,
  },
  {
    name: '过采样处理增益',
    formula: 'G = 10 · log₁₀(fs / (2B))',
    desc: '过采样配合数字滤波带来的等效信噪比提升。',
    viz: 'gain',
    tag: 'GAIN',
  },
];

/* 位数阶梯的读数来自 DSP_TIPS[1]，不是按公式另算一套数。 */
S9.DSP_BITS = [
  { bits: '8 位', db: '≈ 50 dB', pct: 51 },
  { bits: '12 位', db: '≈ 74 dB', pct: 75.5 },
  { bits: '16 位', db: '≈ 98 dB', pct: 100 },
];

/* crates/core/src/dsp_basics.rs::WINDOW_TABLE（5 条 × 3 字段，逐字照录）。
   side 是从第三列原文摘出的数值，仅用于刻度定位；Flat-top 原文未给旁瓣值，保持空。 */
S9.DSP_WINDOWS = [
  {
    key: 'rect',
    name: '矩形窗',
    lobe: '最窄（约 1）',
    cells: 1,
    side: -13,
    desc: '约 -13 dB，旁瓣最高，适合瞬态或整周期信号。',
  },
  {
    key: 'hann',
    name: 'Hann',
    lobe: '约 2',
    cells: 2,
    side: -31,
    desc: '约 -31 dB，通用频谱分析首选。',
  },
  {
    key: 'hamming',
    name: 'Hamming',
    lobe: '约 2',
    cells: 2,
    side: -43,
    desc: '约 -43 dB，旁瓣进一步压低。',
  },
  {
    key: 'blackman',
    name: 'Blackman',
    lobe: '约 3',
    cells: 3,
    side: -58,
    desc: '约 -58 dB，适合大动态范围测量。',
  },
  {
    key: 'flattop',
    name: 'Flat-top',
    lobe: '很宽',
    cells: 4,
    side: null,
    desc: '幅度读数最准，适合精确测幅。',
  },
];

/* crates/core/src/dsp_basics.rs::FILTER_TYPES（4 条 × 3 字段，逐字照录）。
   specs 是说明里的取值重排，原文整句仍在 desc；viz 只表达原文所述方向。 */
S9.DSP_FILTERS = [
  {
    name: 'FIR 有限冲激响应',
    group: 'general',
    prop: '输出只依赖有限个历史输入',
    desc: '可做严格线性相位（波形不畸变）、天然稳定；阶数高、运算量大。',
    specs: [['相位', '可做严格线性'], ['稳定性', '天然稳定'], ['阶数', '高'], ['运算量', '大']],
    viz: 'linear',
    tag: '线性相位',
  },
  {
    name: 'IIR 无限冲激响应',
    group: 'general',
    prop: '含反馈，输出也依赖历史输出',
    desc: '同指标下阶数远低于 FIR、效率高；相位非线性，需注意稳定性。',
    specs: [['相位', '非线性'], ['稳定性', '需注意'], ['阶数', '远低于 FIR'], ['效率', '高']],
    viz: 'nonlinear',
    tag: '反馈',
  },
  {
    name: '匹配滤波器',
    group: 'special',
    prop: '与已知符号波形做相关',
    desc: '加性高斯白噪声下输出信噪比最大，是数字解调的最优前端。',
    specs: [
      ['依据', '已知符号波形'],
      ['动作', '做相关'],
      ['最优', '高斯白噪声下 SNR 最大'],
      ['位置', '数字解调前端'],
    ],
    viz: 'matched',
    tag: '最优前端',
  },
  {
    name: '抗混叠 / 重建滤波',
    group: 'special',
    prop: '采样前低通 / DAC 后低通',
    desc: '抑制混叠与镜像，是 ADC/DAC 与 DDC/DUC 的必备环节。',
    specs: [
      ['位置', '采样前 · DAC 后'],
      ['手段', '低通'],
      ['抑制', '混叠与镜像'],
      ['环节', 'ADC/DAC · DDC/DUC'],
    ],
    viz: 'antialias',
    tag: '必备环节',
  },
];

/* crates/core/src/dsp_basics.rs::DSP_STEPS（6 步，字段逐字照录）。
   domain / trace / refs 是呈现派生：域标签取自说明，refs 只指向本页条目。 */
S9.DSP_STEPS = [
  {
    name: '天线 → 低噪放大',
    desc: '微弱射频信号先放大，尽量少引入噪声。',
    domain: 'RF · 模拟',
    trace: 1,
    refs: [],
  },
  {
    name: '混频 / 下变频',
    desc: '把目标频段搬到中频或基带（模拟或数字）。',
    domain: 'RF → IF',
    trace: 2,
    refs: [],
  },
  {
    name: 'ADC 采样',
    desc: '满足奈奎斯特定理，位数决定动态范围。',
    domain: '模 → 数',
    trace: 3,
    refs: ['概念 01–04', '公式 01'],
  },
  {
    name: 'DDC 数字下变频',
    desc: '数字混频到基带 + 抽取，降低数据率。',
    domain: '数字',
    trace: 4,
    refs: ['概念 03', '概念 08', '概念 09'],
  },
  {
    name: '数字滤波与解调',
    desc: '用 FIR/IIR 选频，再做 AM / FM / SSB / 数字解调。',
    domain: '数字',
    trace: 5,
    refs: ['滤波器 01–03'],
  },
  {
    name: '输出',
    desc: '音频经 DAC 播放，或数据交上层协议处理。',
    domain: '音频 · 数据',
    trace: 6,
    refs: [],
  },
];

/* crates/core/src/dsp_basics.rs::DSP_TIPS（5 条，顺序照录）。 */
S9.DSP_TIPS = [
  '看不见的混叠：采样率不足时高频信号会「伪装」成低频，频谱与瀑布图上都是假象，采样前必须抗混叠滤波。',
  '位数即动态范围：8 位 ADC 理论动态范围约 50 dB、12 位约 74 dB、16 位约 98 dB——弱信号能否被看见取决于它。',
  '加窗是频谱分析的默认动作：不加窗（矩形窗）旁瓣高，会掩盖邻近的小信号。',
  '数字滤波比模拟滤波更灵活：可做到近乎理想的矩形系数与严格线性相位，这正是 SDR 的优势。',
  '抽取前不滤波 = 制造混叠：DDC 里降低采样率之前必须先低通。',
];

/* 要点标签是呈现派生；正文保持原文顺序。 */
S9.DSP_TIP_TAGS = ['混叠', '位数', '加窗', '数字滤波', '抽取'];

/* 概念序号按 core 顺序生成 01–10：链路交叉引用读的是这一份编号。 */
S9.DSP_CONCEPT_NO = Object.fromEntries(S9.DSP_CONCEPTS.map(([term], i) => [term, String(i + 1).padStart(2, '0')]));

S9.DSP_FILTER_SPLIT = (name) => {
  // 「FIR 有限冲激响应」这类「缩写 + 中文」才拆成缩写主名 + 中文小字；
  // 「匹配滤波器」「抗混叠 / 重建滤波」整段保留。
  const m = name.match(/^([A-Z][A-Za-z0-9]*)\s+(.+)$/);
  return m ? [m[1], m[2]] : [name, ''];
};

S9.DSP_SPLIT = (term) => {
  // 只有「中文 + 尾部拉丁术语」才拆成中文主名 + 英文小字；
  // FFT / DDC / DUC / AGC 与「卷积 / 相关」整段保留，避免把缩写当英文后缀。
  if (!/[\u4e00-\u9fa5]/.test(term) || !/[A-Za-z]/.test(term)) return [term, ''];
  const i = term.lastIndexOf(' ');
  if (i < 0) return [term, ''];
  return [term.slice(0, i), term.slice(i + 1)];
};

/* ---------- 小图：只表达形态与方向，不是实测曲线 ---------- */

S9.dspLine = (fn, w = 132, step = 2) => {
  const pts = [];
  for (let x = 0; x <= w; x += step) pts.push(`${x},${fn(x).toFixed(1)}`);
  return pts.join(' ');
};

S9.dspTrace = (kind) => {
  const mid = 18;
  const wrap = (body) => `<svg class="s9-dsp-trace" viewBox="0 0 132 36" fill="none" aria-hidden="true">${body}</svg>`;
  if (kind === 'continuous') {
    return wrap(`<polyline class="s9-dsp-trace-line" points="${S9.dspLine((x) => mid - 10 * Math.sin(x * 0.1))}"></polyline>`);
  }
  if (kind === 'sampled') {
    let stems = '';
    for (let x = 6; x <= 126; x += 12) {
      const y = mid - 10 * Math.sin(x * 0.1);
      stems += `<line class="s9-dsp-trace-stem" x1="${x}" y1="${mid}" x2="${x}" y2="${y.toFixed(1)}"></line>
        <circle class="s9-dsp-trace-dot" cx="${x}" cy="${y.toFixed(1)}" r="1.6"></circle>`;
    }
    return wrap(`<polyline class="s9-dsp-trace-ghost" points="${S9.dspLine((x) => mid - 10 * Math.sin(x * 0.1))}"></polyline>${stems}`);
  }
  // 量化：把正弦吸到 4 个电平，画成阶梯；与原文的 8 / 12 / 16 位无关。
  const levels = [-7, -2.3, 2.3, 7];
  let d = '';
  for (let x = 6; x <= 126; x += 8) {
    const raw = Math.sin(x * 0.1) * 10;
    const lv = levels.reduce((a, b) => (Math.abs(b - raw) < Math.abs(a - raw) ? b : a));
    const y = (mid - lv).toFixed(1);
    d += x === 6 ? `M${x} ${y}` : `H${x} V${y}`;
  }
  return wrap(`<path class="s9-dsp-trace-step" d="${d}"></path>`);
};

S9.dspWindowShape = (key) => {
  if (key === 'rect') {
    return `<svg class="s9-dsp-window-shape" viewBox="0 0 100 30" fill="none" aria-hidden="true">
      <path class="s9-dsp-window-line" d="M0 25V7h100v18"></path>
    </svg>`;
  }
  const pts = [];
  for (let x = 0; x <= 100; x += 2) {
    const t = x / 100;
    let a = 1;
    if (key === 'hann') a = 0.5 - 0.5 * Math.cos(2 * Math.PI * t);
    else if (key === 'hamming') a = 0.54 - 0.46 * Math.cos(2 * Math.PI * t);
    else if (key === 'blackman') a = 0.42 - 0.5 * Math.cos(2 * Math.PI * t) + 0.08 * Math.cos(4 * Math.PI * t);
    else if (key === 'flattop') {
      a = 0.21557895 - 0.41663158 * Math.cos(2 * Math.PI * t)
        + 0.277263158 * Math.cos(4 * Math.PI * t)
        - 0.083578947 * Math.cos(6 * Math.PI * t)
        + 0.006947368 * Math.cos(8 * Math.PI * t);
    }
    pts.push(`${x},${(25 - a * 16).toFixed(1)}`);
  }
  return `<svg class="s9-dsp-window-shape" viewBox="0 0 100 30" fill="none" aria-hidden="true">
    <polyline class="s9-dsp-window-line" points="${pts.join(' ')}"></polyline>
    <path class="s9-dsp-window-base" d="M0 25h100"></path>
  </svg>`;
};

S9.dspFilterGlyph = (kind) => {
  const wrap = (body) => `<svg class="s9-dsp-filter-glyph" viewBox="0 0 120 44" preserveAspectRatio="none" fill="none" aria-hidden="true">${body}</svg>`;
  if (kind === 'linear') {
    return wrap(`<path class="s9-dsp-glyph-axis" d="M8 38h104M8 38V6"></path>
      <path class="s9-dsp-glyph-line" d="M8 34L112 8"></path>`);
  }
  if (kind === 'nonlinear') {
    return wrap(`<path class="s9-dsp-glyph-axis" d="M8 38h104M8 38V6"></path>
      <path class="s9-dsp-glyph-line" d="M8 34c30 0 44-2 62-12s30-12 42-12"></path>`);
  }
  if (kind === 'matched') {
    return wrap(`<path class="s9-dsp-glyph-axis" d="M8 38h104"></path>
      <path class="s9-dsp-glyph-noise" d="M8 32l8 3 6-2 8 4 7-3 8 2 8-1 7 3 8-4 8 2 7-3 9 1 8 2 8-3"></path>
      <path class="s9-dsp-glyph-peak" d="M46 36l14-24 14 24"></path>`);
  }
  return wrap(`<path class="s9-dsp-glyph-axis" d="M8 40h104"></path>
    <path class="s9-dsp-glyph-mask" d="M8 13h42c10 0 13 3 17 16s7 16 15 16h34"></path>`);
};

S9.dspStageTrace = (n) => {
  const wrap = (body) => `<svg class="s9-dsp-stage-trace" viewBox="0 0 132 44" preserveAspectRatio="none" fill="none" aria-hidden="true">${body}</svg>`;
  if (n === 1) {
    const weak = [];
    const strong = [];
    for (let x = 0; x <= 54; x += 2) {
      weak.push(`${x + 4},${(22 - 4 * Math.sin(x * 0.32)).toFixed(1)}`);
      strong.push(`${x + 74},${(22 - 12 * Math.sin(x * 0.32)).toFixed(1)}`);
    }
    return wrap(`<polyline class="s9-dsp-stage-weak" points="${weak.join(' ')}"></polyline>
      <polyline class="s9-dsp-stage-strong" points="${strong.join(' ')}"></polyline>
      <path class="s9-dsp-stage-arrow" d="M66 30V14m-4 4l4-4 4 4"></path>`);
  }
  if (n === 2) {
    return wrap(`<path class="s9-dsp-stage-axis" d="M6 38h120"></path>
      <rect class="s9-dsp-stage-band" x="18" y="14" width="9" height="24"></rect>
      <rect class="s9-dsp-stage-band" x="34" y="20" width="7" height="18"></rect>
      <path class="s9-dsp-stage-arrow" d="M48 26h18m-4-4l4 4-4 4"></path>
      <rect class="s9-dsp-stage-band" x="76" y="26" width="8" height="12"></rect>
      <rect class="s9-dsp-stage-band" x="92" y="29" width="6" height="9"></rect>`);
  }
  if (n === 3) {
    let stems = '';
    for (let x = 8; x <= 124; x += 10) {
      const y = 22 - 10 * Math.sin(x * 0.13);
      stems += `<line class="s9-dsp-stage-stem" x1="${x}" y1="38" x2="${x}" y2="${y.toFixed(1)}"></line>`;
    }
    return wrap(`<polyline class="s9-dsp-stage-ghost" points="${S9.dspLine((x) => 22 - 10 * Math.sin(x * 0.13))}"></polyline>${stems}`);
  }
  if (n === 4) {
    let dense = '';
    for (let x = 6; x <= 62; x += 6) {
      const y = 22 - 9 * Math.sin(x * 0.18);
      dense += `<line class="s9-dsp-stage-stem" x1="${x}" y1="38" x2="${x}" y2="${y.toFixed(1)}"></line>`;
    }
    let sparse = '';
    for (let x = 82; x <= 124; x += 14) {
      const y = 22 - 9 * Math.sin(x * 0.18);
      sparse += `<line class="s9-dsp-stage-stem" data-tone="keep" x1="${x}" y1="38" x2="${x}" y2="${y.toFixed(1)}"></line>`;
    }
    return wrap(`${dense}<path class="s9-dsp-stage-mask" d="M64 8v32M74 12v24"></path>${sparse}`);
  }
  if (n === 5) {
    return wrap(`<path class="s9-dsp-stage-axis" d="M6 38h120"></path>
      <path class="s9-dsp-stage-mask" d="M6 30h34c8 0 10 2 13 7s6 5 12 5h61"></path>
      <path class="s9-dsp-stage-bits" d="M70 30v-8h8v8h8v-8h8v8h8"></path>`);
  }
  return wrap(`<polyline class="s9-dsp-stage-strong" points="${S9.dspLine((x) => 24 - 8 * Math.sin(x * 0.26), 108, 2)}"></polyline>
    <path class="s9-dsp-stage-arrow" d="M116 22h10m-4-4l4 4-4 4"></path>`);
};

S9.B.pg_dsp = () => {
  const concepts = S9.DSP_CONCEPTS;
  const conceptBy = Object.fromEntries(concepts);
  const stations = S9.DSP_STATIONS;
  const formulas = S9.DSP_FORMULAS;
  const windows = S9.DSP_WINDOWS;
  const filters = S9.DSP_FILTERS;
  const steps = S9.DSP_STEPS;
  const tips = S9.DSP_TIPS;
  const contract = S9.routeDataContract('/dsp', 'modes');
  const countParts = [
    `${concepts.length} 概念`,
    `${formulas.length} 公式`,
    `${windows.length} 窗`,
    `${filters.length} 滤波器`,
    `${steps.length} 链路`,
    `${tips.length} 要点`,
  ];

  const head = `<div class="s9-dsp-head" ${S9.attrI(1)}>
    <div class="s9-dsp-head-main">
      <span class="s9-dsp-kicker s9-mono">MODES / DSP FUNDAMENTALS</span>
      <div class="s9-dsp-title-row">
        <h2 class="s9-h s9-dsp-title">数字信号处理基础</h2>
        <span class="s9-dsp-title-en s9-mono">DSP FUNDAMENTALS</span>
        <span class="s9-dsp-count s9-mono">${countParts.map((p, i) => `<span>${p}${i < countParts.length - 1 ? ' <i>·</i>' : ''}</span>`).join('')}</span>
      </div>
      <p class="s9-dsp-sub">采样 / 量化 / FFT / 滤波与 SDR 处理链</p>
      <p class="s9-dsp-scope">只做 DSP 原理速查：核心概念、采样与量化公式、窗函数、滤波器类型、典型 SDR 接收链与要点；不展开代码实现、器件选型或实测参数。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-dsp-head-side">
      <div class="s9-dsp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-dsp-monitor">
        <div class="s9-dsp-monitor-head"><span>采样监看 / SAMPLING</span><span class="s9-mono">t · A · f</span></div>
        <div class="s9-dsp-scope-row" data-trace="continuous">
          <span class="s9-dsp-scope-label">连续</span>
          <span class="s9-dsp-scope-view">${S9.dspTrace('continuous')}</span>
        </div>
        <div class="s9-dsp-scope-row" data-trace="sampled">
          <span class="s9-dsp-scope-label">采样</span>
          <span class="s9-dsp-scope-view">${S9.dspTrace('sampled')}</span>
        </div>
        <div class="s9-dsp-scope-row" data-trace="quantized">
          <span class="s9-dsp-scope-label">量化</span>
          <span class="s9-dsp-scope-view">${S9.dspTrace('quantized')}</span>
        </div>
        <div class="s9-dsp-guard">
          <div class="s9-dsp-guard-head"><span>不混叠的前提</span><span class="s9-mono">fs &gt; 2 · fmax</span></div>
          <div class="s9-dsp-guard-track" aria-hidden="true">
            <i class="s9-dsp-guard-band"></i>
            <i class="s9-dsp-guard-mark"></i>
            <span class="s9-dsp-guard-label" data-side="lo">0</span>
            <span class="s9-dsp-guard-label" data-side="mid">2·fmax</span>
            <span class="s9-dsp-guard-label" data-side="hi">fs</span>
          </div>
        </div>
      </div>
    </div>
  </div>`;

  const conceptCard = (term) => {
    const [cn, en] = S9.DSP_SPLIT(term);
    const text = conceptBy[term];
    return `<article class="s9-dsp-concept" data-tone="${stations.find((s) => s.terms.includes(term)).tone}">
      <header class="s9-dsp-concept-head">
        <span class="s9-dsp-concept-no s9-mono" aria-hidden="true">${S9.DSP_CONCEPT_NO[term]}</span>
        <h4 class="s9-dsp-concept-term">${escText(cn)}${en ? `<i class="s9-mono">${escText(en)}</i>` : ''}</h4>
        <span class="s9-dsp-role">${escText(S9.DSP_ROLES[term])}</span>
      </header>
      <p class="s9-dsp-concept-text">${escText(text)}</p>
    </article>`;
  };

  const station = (s) => `<section class="s9-dsp-station" data-station="${s.no}" data-tone="${s.tone}" aria-label="${escText(s.name)}">
    <div class="s9-dsp-station-rail">
      <span class="s9-dsp-station-no s9-mono">${s.no}</span>
      <h3 class="s9-dsp-station-name">${escText(s.name)} <i class="s9-mono">${s.en}</i></h3>
      <p class="s9-dsp-station-note">${escText(s.note)}</p>
      <span class="s9-dsp-station-count s9-mono">${s.terms.length} 概念</span>
    </div>
    <div class="s9-dsp-concepts">${s.terms.map(conceptCard).join('')}</div>
  </section>`;

  const stationsPanel = `${F.panel('', '', `
    <div class="s9-dsp-stations">${stations.map(station).join('')}</div>
    <div class="s9-dsp-panel-foot">${F.note('四个站与角色标签是呈现派生：离散化 4 条、频域 2 条、运算 2 条、系统 2 条；站内顺序与术语说明逐字照录 core，十条概念各出现一次。站名与速记只取原文用词，不新增事实。')}</div>
  `, { className: 's9-dsp-stations-panel', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('DSP 的四个站 / FOUR STATIONS', `${concepts.length} 概念 · 按信号形态分组 · 原文照录`) })}`;

  const formulaViz = (f) => {
    if (f.viz === 'guard') {
      return `<div class="s9-dsp-viz" data-viz="guard" aria-hidden="true">
        <div class="s9-dsp-mini-track"><i class="s9-dsp-mini-band"></i><i class="s9-dsp-mini-mark"></i></div>
        <span class="s9-dsp-viz-tag s9-mono">${f.tag}</span>
      </div>`;
    }
    if (f.viz === 'bins') {
      const ticks = Array.from({ length: 13 }, (_, i) => `<i${i % 3 === 0 ? ' data-on="1"' : ''}></i>`).join('');
      return `<div class="s9-dsp-viz" data-viz="bins" aria-hidden="true">
        <div class="s9-dsp-bins"><span class="s9-dsp-bins-bracket"></span>${ticks}</div>
        <span class="s9-dsp-viz-tag s9-mono">${f.tag}</span>
      </div>`;
    }
    if (f.viz === 'snr') {
      return `<div class="s9-dsp-viz" data-viz="snr" aria-hidden="true">
        <div class="s9-dsp-cols">
          <span class="s9-dsp-col"><i style="height:30px"></i><b>信号</b></span>
          <span class="s9-dsp-col"><i style="height:5px"></i><b>噪声</b></span>
        </div>
        <span class="s9-dsp-viz-tag s9-mono">${f.tag}</span>
      </div>`;
    }
    if (f.viz === 'dr') {
      return `<div class="s9-dsp-viz" data-viz="dr" aria-hidden="true">
        <div class="s9-dsp-cols">
          <span class="s9-dsp-col"><i style="height:30px"></i><b>最大</b></span>
          <span class="s9-dsp-col"><i style="height:5px"></i><b>最小</b></span>
        </div>
        <span class="s9-dsp-viz-tag s9-mono">${f.tag}</span>
      </div>`;
    }
    return `<div class="s9-dsp-viz" data-viz="gain" aria-hidden="true">
      <div class="s9-dsp-gain"><i class="s9-dsp-gain-span"></i><i class="s9-dsp-gain-band"></i></div>
      <span class="s9-dsp-viz-tag s9-mono">${f.tag}</span>
    </div>`;
  };

  const formulaRow = (f, i) => `<article class="s9-dsp-formula" data-viz="${f.viz}">
    <span class="s9-dsp-formula-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <div class="s9-dsp-formula-id">
      <h3 class="s9-dsp-formula-name">${escText(f.name)}${f.same ? '<span class="s9-dsp-same">同式</span>' : ''}</h3>
      <code class="s9-dsp-formula-exp s9-mono">${escText(f.formula)}</code>
    </div>
    ${formulaViz(f)}
    <div class="s9-dsp-formula-text"><span class="s9-dsp-field-label">说明</span><p class="s9-dsp-field-value">${escText(f.desc)}</p></div>
  </article>`;

  const bitRow = (b) => `<div class="s9-dsp-bit">
    <span class="s9-dsp-bit-name s9-mono">${b.bits}</span>
    <span class="s9-dsp-bit-track" aria-hidden="true"><i style="width:${b.pct}%"></i></span>
    <span class="s9-dsp-bit-db s9-mono">${b.db}</span>
  </div>`;

  const bits = `<div class="s9-dsp-bits">
    <div class="s9-dsp-bits-head"><span class="s9-dsp-bits-title">位数阶梯 / BITS</span><span class="s9-mono">8 · 12 · 16</span></div>
    <div class="s9-dsp-bits-rows">${S9.DSP_BITS.map(bitRow).join('')}</div>
    <p class="s9-dsp-bits-note">${escText('读数照录要点 02：8 位约 50 dB、12 位约 74 dB、16 位约 98 dB；柱长按约值等比示意，与量化信噪比、动态范围两个公式说的是同一件事。')}</p>
  </div>`;

  const formulasPanel = `${F.panel('', '', `
    <div class="s9-dsp-formulas">${formulas.map(formulaRow).join('')}</div>
    ${bits}
    <div class="s9-dsp-panel-foot">${F.note('五条公式与说明逐字照录 core。四处小图只表达方向与关系（阈值、bin 疏密、满量程与噪声 / 最小值、fs 与 2B 的宽窄），不是实测曲线；位数阶梯的三个读数取自要点 02，没有按公式另算一套数。')}</div>
  `, { className: 's9-dsp-formulas-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('采样与量化 / SAMPLING & BITS', `${formulas.length} 条公式 · 读数与阈值原文`) })}`;

  const windowRow = (w, i) => {
    const cells = Array.from({ length: 4 }, (_, k) => `<i${k < w.cells ? ' data-on="1"' : ''}${w.key === 'flattop' && k === 3 ? ' data-open="1"' : ''}></i>`).join('');
    const side = w.side === null
      ? `<div class="s9-dsp-side-meter" data-empty="1" aria-hidden="true"></div>
         <span class="s9-dsp-side-value s9-mono" data-empty="1">—</span>`
      : `<div class="s9-dsp-side-meter" aria-hidden="true"><i style="left:${((60 + w.side) / 60 * 100).toFixed(1)}%"></i></div>
         <span class="s9-dsp-side-value s9-mono">${w.side} dB</span>`;
    return `<article class="s9-dsp-window" data-window="${w.key}">
      <span class="s9-dsp-window-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-dsp-window-id">
        <h3 class="s9-dsp-window-name">${escText(w.name)}</h3>
        ${S9.dspWindowShape(w.key)}
      </div>
      <div class="s9-dsp-lobe">
        <div class="s9-dsp-lobe-head"><span class="s9-dsp-field-label">主瓣宽</span><span class="s9-dsp-lobe-value">${escText(w.lobe)}</span></div>
        <div class="s9-dsp-lobe-cells" aria-hidden="true">${cells}</div>
      </div>
      <div class="s9-dsp-side">
        <div class="s9-dsp-side-head"><span class="s9-dsp-field-label">最高旁瓣</span></div>
        <div class="s9-dsp-side-row">${side}</div>
        <div class="s9-dsp-side-scale s9-mono" aria-hidden="true"><span>−60</span><span>−40</span><span>−20</span><span>0</span></div>
      </div>
      <div class="s9-dsp-window-text"><span class="s9-dsp-field-label">旁瓣 / 适用</span><p class="s9-dsp-field-value">${escText(w.desc)}</p></div>
    </article>`;
  };

  const windowsPanel = `${F.panel('', '', `
    <div class="s9-dsp-window-legend">
      <span><i class="s9-dsp-legend-lobe" aria-hidden="true"></i>主瓣宽（原文口径）</span>
      <span><i class="s9-dsp-legend-side" aria-hidden="true"></i>最高旁瓣（0 → −60 dB）</span>
      <span><i class="s9-dsp-legend-shape" aria-hidden="true"></i>窗形示意</span>
      <span class="s9-dsp-legend-note">Flat-top 原文未给旁瓣值，读数为 —</span>
    </div>
    <div class="s9-dsp-windows">${windows.map(windowRow).join('')}</div>
    <div class="s9-dsp-tradeoff">
      <div class="s9-dsp-tradeoff-ends">
        <span>旁瓣低 · 弱信号不被掩盖</span>
        <span data-side="hi">主瓣窄 · 邻近信号分得开</span>
      </div>
      <span class="s9-dsp-tradeoff-axis" aria-hidden="true"><i></i></span>
      <p class="s9-dsp-tradeoff-note">选窗就是在这两端之间取舍（原文：窗越平滑旁瓣越低，但主瓣越宽）。</p>
    </div>
    <div class="s9-dsp-panel-foot">${F.note('窗名、主瓣宽、旁瓣与适用说明逐字照录 core；主瓣格数、旁瓣刻度与窗形是按原文的呈现派生（矩形 1 格 / Hann·Hamming 2 格 / Blackman 3 格 / Flat-top 很宽），窗形不是窗函数精确曲线，旁瓣刻度不替代原文的约值。')}</div>
  `, { className: 's9-dsp-windows-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('窗函数 / WINDOWS', `${windows.length} 窗 · 主瓣宽 × 最高旁瓣`) })}`;

  const filterCard = (f, i) => {
    const [code, cn] = S9.DSP_FILTER_SPLIT(f.name);
    return `<article class="s9-dsp-filter" data-kind="${f.viz}">
    <header class="s9-dsp-filter-head">
      <span class="s9-dsp-filter-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <h3 class="s9-dsp-filter-name">${escText(code)}${cn ? `<i>${escText(cn)}</i>` : ''}</h3>
      <span class="s9-dsp-filter-tag">${escText(f.tag)}</span>
    </header>
    <div class="s9-dsp-filter-figure">${S9.dspFilterGlyph(f.viz)}<span class="s9-dsp-figure-cap s9-mono">示意</span></div>
    <div class="s9-dsp-filter-prop"><span class="s9-dsp-field-label">特点</span><p class="s9-dsp-field-value">${escText(f.prop)}</p></div>
    <dl class="s9-dsp-specs">${f.specs.map(([k, v]) => `<div><dt>${escText(k)}</dt><dd>${escText(v)}</dd></div>`).join('')}</dl>
    <div class="s9-dsp-filter-desc"><span class="s9-dsp-field-label">说明</span><p class="s9-dsp-field-value">${escText(f.desc)}</p></div>
  </article>`;
  };

  const filterGroup = (id, title, en, note) => `<div class="s9-dsp-filter-group" data-group="${id}">
    <header class="s9-dsp-filter-group-head">
      <span class="s9-dsp-filter-group-name">${title}</span>
      <span class="s9-dsp-filter-group-en s9-mono">${en}</span>
      <span class="s9-dsp-filter-group-note">${note}</span>
    </header>
    <div class="s9-dsp-filter-grid">${filters.filter((f) => f.group === id).map(filterCard).join('')}</div>
  </div>`;

  const filtersPanel = `${F.panel('', '', `
    <div class="s9-dsp-filters">
      ${filterGroup('general', '通用滤波器', 'GENERAL', '按相位与阶数取舍')}
      ${filterGroup('special', '专用滤波器', 'SPECIAL', '按任务选择')}
    </div>
    <div class="s9-dsp-panel-foot">${F.note('四类滤波器的类型、特点与说明逐字照录 core。卡片里的四格读数是说明原文的取值重排（如「可做严格线性相位」读作相位一栏），相位 / 相关峰 / 低通小图只表达原文所述方向，不是实测响应。')}</div>
  `, { className: 's9-dsp-filters-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('滤波器 / FILTERS', `${filters.length} 类 · 2 通用 + 2 专用`) })}`;

  const stage = (s) => `<article class="s9-dsp-stage" data-stage="${s.trace}" data-refs="${s.refs.length ? 1 : 0}">
    <header class="s9-dsp-stage-head">
      <span class="s9-dsp-stage-no s9-mono" aria-hidden="true">${pad(s.trace)}</span>
      <span class="s9-dsp-domain">${escText(s.domain)}</span>
    </header>
    <div class="s9-dsp-stage-figure">${S9.dspStageTrace(s.trace)}</div>
    <h3 class="s9-dsp-stage-name">${escText(s.name)}</h3>
    <p class="s9-dsp-stage-text">${escText(s.desc)}</p>
    <div class="s9-dsp-refs">${s.refs.map((r) => `<span>${escText(r)}</span>`).join('')}</div>
  </article>`;

  const chain = `${F.panel('', '', `
    <div class="s9-dsp-chain">
      ${steps.map((s, i) => `${stage(s)}${i < steps.length - 1 ? `<span class="s9-dsp-flow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-dsp-flow-ico' })}</span>` : ''}`).join('')}
    </div>
    <div class="s9-dsp-chain-legend">
      <span class="s9-dsp-chain-legend-item">RF → IF → 数字 → 音频 / 数据</span>
      <span class="s9-dsp-chain-legend-note">域标签取自每一步说明；交叉引用只指向本页概念 / 公式 / 滤波器，不新增事实。</span>
    </div>
    <div class="s9-dsp-panel-foot">${F.note('六步名称与说明逐字照录 core。六站的迹线只表示信号形态怎么变（放大、搬移、抽样、降率、选频、输出），不是实测波形；步骤编号是原文顺序，不是器件先后依赖。')}</div>
  `, { className: 's9-dsp-chain-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('典型 SDR 接收链 / RECEIVE CHAIN', `${steps.length} 站 · 天线 → 输出`) })}`;

  const tipRow = (text, i) => `<article class="s9-dsp-tip" data-tip="${i + 1}">
    <span class="s9-dsp-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-dsp-tip-tag">${escText(S9.DSP_TIP_TAGS[i])}</span>
    <p class="s9-dsp-tip-text">${escText(text)}</p>
  </article>`;

  const tipsPanel = `${F.panel('', '', `
    <div class="s9-dsp-tips">${tips.map(tipRow).join('')}</div>
    <div class="s9-dsp-panel-foot">${F.note('标签（混叠 / 位数 / 加窗 / 数字滤波 / 抽取）是呈现派生；5 条正文逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-dsp-tips-panel', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('要点 / KEY POINTS', `${tips.length} 条 · 原文顺序`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-dsp-after-body">
      <div class="s9-dsp-after-cell">
        <span class="s9-dsp-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /dsp → 设备 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-dsp-after-cell">
        <span class="s9-dsp-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <div class="s9-dsp-related">
          ${[['SDR 软件定义无线电', '/sdr'], ['SDR 瀑布图', '/sdr-waterfall'], ['接收机指标', '/receiver'], ['数字通信原理', '/digital-comms']].map(([name, path]) => `<span class="s9-dsp-related-link"><b>${name}</b><i class="s9-mono">${path}</i></span>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-dsp-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与行为，不复制题库题目。')}</div>
  `, { className: 's9-dsp-after', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 2 块') })}`;

  const wire = (kind) => `<div class="s9-dsp-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-dsp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-dsp-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-dsp-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右采样监看；四个站左轨 + 2 列概念卡；公式 4 列（序号 / 名称公式 / 小图 / 说明）；窗函数 5 列（序号 / 窗名窗形 / 主瓣 / 旁瓣 / 说明）；滤波器 2×2；链路 6 站横排；要点 5 行。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '1024 设计板内容宽 698px，提前降级。采样监看移到页头下方横排；四个站保留左轨但收窄；公式小图落回说明上方；链路改 3 列 × 2 行并收起箭头；窗函数旁瓣列收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '采样监看收起；四个站纵排（站名成段首条），概念卡单列；公式行改「序号 + 名称」起头、小图整宽；窗函数改 2 列纵排；滤波器与链路单列；要点纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-dsp-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-dsp-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-dsp-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${concepts.length} 条（名称 + 说明），顺序照录`, 'ham_web_core::dsp_basics::DSP_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('采样与量化'), `${formulas.length} 条 × 3 字段：名称 / 公式 / 说明`, 'ham_web_core::dsp_basics::DSP_FORMULAS', F.badge('静态数据', 'accent')],
          [F.mono('窗函数'), `${windows.length} 条 × 3 字段：窗 / 主瓣宽 / 旁瓣与适用`, 'ham_web_core::dsp_basics::WINDOW_TABLE', F.badge('静态数据', 'accent')],
          [F.mono('滤波器'), `${filters.length} 条 × 3 字段：类型 / 特点 / 说明`, 'ham_web_core::dsp_basics::FILTER_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('SDR 接收链'), `${steps.length} 步（步骤名 + 说明）`, 'ham_web_core::dsp_basics::DSP_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('要点'), `${tips.length} 条，顺序照录`, 'ham_web_core::dsp_basics::DSP_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('四个站'), '离散化 4 · 频域 2 · 运算 2 · 系统 2', '设计板派生 · 概念原文的语义分组', F.badge('派生')],
          [F.mono('位数阶梯'), '8 位 ≈ 50 · 12 位 ≈ 74 · 16 位 ≈ 98 dB', '设计板派生 · 读数照录 DSP_TIPS[1]', F.badge('派生')],
          [F.mono('公式小图'), '阈值 / bin 疏密 / 信号与噪声 / 最大与最小 / fs 与 2B', '设计板派生 · 不改写公式与约值', F.badge('示意')],
          [F.mono('窗形与刻度'), '窗形示意；旁瓣刻度 0 → −60 dB', '设计板派生 · 原文未给的 Flat-top 留 —', F.badge('示意')],
          [F.mono('链路交叉引用'), '概念 01–09 / 公式 01 / 滤波器 01–03', '设计板派生 · 只指向本页条目', F.badge('派生')],
          [F.mono('页尾自测'), '/dsp → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'SDR / SDR 瀑布图 / 接收机指标 / 数字通信原理', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'dsp_basics.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥8 概念 / ≥4 公式 / ≥4 窗 / ≥4 滤波器 / ≥5 步 / 要点非空）；本页无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-dsp-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-dsp-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 四个站（概念）→ 采样与量化（公式）→ 窗函数 → 滤波器 → 典型链路 → 要点 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${concepts.length} 概念 + ${formulas.length} 公式 + ${windows.length} 窗 + ${filters.length} 滤波器 + ${steps.length} 步链路 + ${tips.length} 条要点；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/sdr SDR 软件定义无线电；/sdr-waterfall SDR 瀑布图；/receiver 接收机指标；/digital-comms 数字通信原理。本页只做 DSP 原理速查。'],
          ['覆盖路由', '/dsp · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dsp-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dsp-page">
    ${head}
    ${stationsPanel}
    ${formulasPanel}
    ${windowsPanel}
    ${filtersPanel}
    ${chain}
    ${tipsPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
