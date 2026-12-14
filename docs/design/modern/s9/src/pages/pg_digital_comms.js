/* S9 CONSOLE · s9/src/pages/pg_digital_comms.js · 数字通信原理（/digital-comms）页面级板
   功能基线：crates/app/src/pages/digital_comms.rs
   + crates/core/src/digital_comms.rs::{DIGITAL_CONCEPTS, DIGITAL_SCHEMES, DIGITAL_FORMULAS,
     CHANNEL_CODING, WEAK_SIGNAL_PROTOCOLS, DIGITAL_STEPS, DIGITAL_TIPS}
   + 路由外壳追加的「自测 3 题」（/digital-comms → 调制）与「相关主题」。
   版面：页头（星座监看 / 符号率 → 比特率）→ 概念对读（8 概念 / 4 对）
        → 调制阶梯（7 方式 / 按每符号比特 1→4 分组）→ 公式尺（5 条，香农通栏）
        → 编码谱系（7 条 / 检错 · 纠错 · 抗突发）→ 弱信号协议（5 条 / 短帧 · 长积分）
        → 数字链路（6 步 / 发端 4 + 收端 2）→ 要点（5 条）→ 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   8 概念、7 方式、5 公式、7 编码、5 协议、6 链路与 5 要点都是 crates/core 的逐字快照。
   概念配对、每符号比特分组、星座 / 波形 / 曲线与标签只是呈现派生：原文整句仍在各卡与各行里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-digital-comms-page-redesign.md。 */

/* crates/core/src/digital_comms.rs::DIGITAL_CONCEPTS（8 条，字段逐字照录）。 */
S9.DCM_CONCEPTS = [
  ['比特 Bit', '信息的最小单位，取值 0 或 1。'],
  ['符号 Symbol', '一次调制/传输所承载的波形，可表示 1 个或多个比特。'],
  ['波特率 Baud', '每秒传输的符号数（符号率 Rs），与调制阶数无关，不等于比特率。'],
  ['比特率 bps', '每秒传输的比特数：Rb = Rs × log₂M（M 为星座点数）。'],
  ['Eb/N0', '每比特能量与噪声功率谱密度之比，衡量数字链路质量的核心指标，与带宽无关。'],
  ['星座图 Constellation', '把每种符号映射为 I/Q 平面上的一个点；点越密每符号比特越多，但抗噪越差。'],
  ['码间干扰 ISI', '前一符号的拖尾叠加到后一符号，由信道带宽受限或多径引起，是数字传输的主要误差来源。'],
  ['香农极限 Shannon', '给定带宽 B 与信噪比 S/N，可靠传输的最高速率 C = B · log₂(1 + S/N)。'],
];

/* 8 概念 → 4 组对读：配对与连接语是呈现派生，两条原文都逐字保留。 */
S9.DCM_PAIRS = [
  { a: '比特 Bit', b: '符号 Symbol', link: '最小单位 → 一次波形', no: '01', tone: 'blue' },
  { a: '波特率 Baud', b: '比特率 bps', link: '符号率 × log₂M → 比特率', no: '02', tone: 'green' },
  { a: 'Eb/N0', b: '星座图 Constellation', link: '质量口径 ↔ 符号密度', no: '03', tone: 'gold' },
  { a: '码间干扰 ISI', b: '香农极限 Shannon', link: '误差来源 ↔ 速率上限', no: '04', tone: 'accent' },
];

/* 角色标签是呈现派生，只给每张概念卡一个可扫读的定位。 */
S9.DCM_CONCEPT_ROLES = {
  '比特 Bit': '单位',
  '符号 Symbol': '单位',
  '波特率 Baud': '换算',
  '比特率 bps': '换算',
  'Eb/N0': '质量',
  '星座图 Constellation': '映射',
  '码间干扰 ISI': '误差',
  '香农极限 Shannon': '上限',
};

/* crates/core/src/digital_comms.rs::DIGITAL_SCHEMES（7 条 × 3 字段，逐字照录）。
   glyph 只是呈现派生：PSK / QAM 画星座，ASK / FSK / MSK 画波形或双音。 */
S9.DCM_SCHEMES = [
  {
    name: 'ASK 幅移键控',
    code: 'ASK',
    cn: '幅移键控',
    bits: '1',
    desc: '用幅度表示比特，最简单但抗噪差，已少用。',
    glyph: 'ask',
  },
  {
    name: 'BPSK',
    code: 'BPSK',
    cn: '',
    bits: '1',
    desc: '二相相移键控，相位 0°/180°，最抗噪，是 PSK31 的调制基础。',
    glyph: 'bpsk',
  },
  {
    name: 'QPSK',
    code: 'QPSK',
    cn: '',
    bits: '2',
    desc: '正交相移键控，四相位，频谱效率翻倍，常用于卫星与数据链路。',
    glyph: 'qpsk',
  },
  {
    name: '8PSK',
    code: '8PSK',
    cn: '',
    bits: '3',
    desc: '八相移键控，效率更高但对相位噪声更敏感。',
    glyph: '8psk',
  },
  {
    name: 'FSK',
    code: 'FSK',
    cn: '频移键控',
    bits: '1',
    desc: '频移键控，用两个频率表示 0/1，RTTY 用约 170 Hz 频移。',
    glyph: 'fsk',
  },
  {
    name: 'MSK / GFSK',
    code: 'MSK / GFSK',
    cn: '',
    bits: '1',
    desc: '最小频移键控 / 高斯滤波 FSK，恒包络、频谱紧凑，用于 APRS 9600 等。',
    glyph: 'msk',
  },
  {
    name: '16QAM',
    code: '16QAM',
    cn: '',
    bits: '4',
    desc: '正交调幅，幅度与相位同时承载信息，频谱效率高但需高线性度。',
    glyph: '16qam',
  },
];

/* 按「每符号比特」分组：只做排序，不改写每行字段；1 bit 组内有 4 种方式。 */
S9.DCM_TIERS = [
  { bits: '1', tone: 'blue', note: '四种方式都只传 1 bit / 符号', indexes: [0, 1, 4, 5] },
  { bits: '2', tone: 'green', note: '四相位，原文：频谱效率翻倍', indexes: [2] },
  { bits: '3', tone: 'gold', note: '八相位，原文：对相位噪声更敏感', indexes: [3] },
  { bits: '4', tone: 'accent', note: '幅度 + 相位同时承载信息', indexes: [6] },
];

/* crates/core/src/digital_comms.rs::DIGITAL_FORMULAS（5 条 × 3 字段，逐字照录）。 */
S9.DCM_FORMULAS = [
  {
    name: '香农容量',
    formula: 'C = B · log₂(1 + S/N)',
    desc: '带宽 B、信噪比 S/N 下可靠传输的理论上限（bit/s）。',
    kind: 'shannon',
  },
  {
    name: '比特率',
    formula: 'Rb = Rs · log₂M',
    desc: '符号率 Rs 与星座点数 M 决定每秒比特数。',
    kind: 'bitrate',
  },
  {
    name: 'Eb/N0',
    formula: 'Eb/N0 = (S/N) · (B / Rb)',
    desc: '把信噪比换算到「每比特」口径，便于跨带宽、跨模式比较。',
    kind: 'ebn0',
  },
  {
    name: '无 ISI 条件',
    formula: 'Rs ≤ 2B',
    desc: '奈奎斯特第一准则：符号率不超过带宽的两倍，否则符号间互相干扰。',
    kind: 'nyquist',
  },
  {
    name: 'BPSK 理论误码率',
    formula: 'Pe = Q(√(2 · Eb/N0))',
    desc: 'Q 为高斯尾概率函数；Eb/N0 越高，误码率越低。',
    kind: 'ber',
  },
];

/* crates/core/src/digital_comms.rs::CHANNEL_CODING（7 条 × 3 字段，逐字照录）。
   family 是呈现分组：检错 2 条 → 纠错 4 条 → 抗突发 1 条，保持原文顺序。 */
S9.DCM_CODING = [
  {
    name: '奇偶校验 / 校验和',
    how: '追加冗余位使 1 的个数满足约定',
    use: '最弱，只能发现部分错误，不能纠正。',
    family: 'detect',
  },
  {
    name: 'CRC',
    how: '对数据做多项式除法、取余作为校验',
    use: '强检错（AX.25 用 CRC-16、FT8 用 CRC-14），用于帧校验。',
    family: 'detect',
  },
  {
    name: '汉明码',
    how: '在码字中嵌入多个校验位',
    use: '能纠正 1 位错误，是最早的纠错码之一。',
    family: 'correct',
  },
  {
    name: '卷积码 + Viterbi',
    how: '把输入编码为受约束的码流，用 Viterbi 最大似然译码',
    use: 'WSPR 等弱信号模式的核心，擅长纠正随机错误。',
    family: 'correct',
  },
  {
    name: 'Reed-Solomon',
    how: '以符号为单位的纠错码',
    use: '擅长纠正成串（突发）错误，用于 JT65 等。',
    family: 'correct',
  },
  {
    name: 'LDPC',
    how: '稀疏校验矩阵 + 迭代译码',
    use: '性能逼近香农极限，FT8 与现代卫星广播采用。',
    family: 'correct',
  },
  {
    name: '交织 Interleaving',
    how: '打乱码字顺序后再发送',
    use: '把成串突发错误摊成随机错误，与纠错码配合使用。',
    family: 'burst',
  },
];

S9.DCM_CODE_FAMILIES = [
  {
    id: 'detect',
    name: '检错',
    en: 'DETECT',
    tone: 'gold',
    note: '只判断帧是否出错，不负责纠正',
    indexes: [0, 1],
  },
  {
    id: 'correct',
    name: '纠错',
    en: 'CORRECT',
    tone: 'green',
    note: '用冗余位纠错：从 1 位到逼近香农极限',
    indexes: [2, 3, 4, 5],
  },
  {
    id: 'burst',
    name: '抗突发',
    en: 'INTERLEAVE',
    tone: 'violet',
    note: '把成串错误摊成随机错误',
    indexes: [6],
  },
];

/* crates/core/src/digital_comms.rs::WEAK_SIGNAL_PROTOCOLS（5 条 × 3 字段，逐字照录）。
   group 是呈现分组：短帧 3 条 → 长积分 2 条，保持原文顺序。 */
S9.DCM_WEAK = [
  {
    name: 'FT8',
    mod: '8-FSK，15 秒周期',
    desc: '8 个音的多音 FSK + LDPC 前向纠错；全网同步到 15 秒帧，收发严格交替，是当前最流行的 HF 弱信号模式。',
    group: 'short',
  },
  {
    name: 'FT4',
    mod: '4-GFSK，7.5 秒周期',
    desc: 'FT8 的竞赛变体：帧长减半，灵敏度比 FT8 低约 3 dB 以上，换取比赛节奏。',
    group: 'short',
  },
  {
    name: 'JS8',
    mod: '8-FSK，15 秒周期',
    desc: '复用 FT8 的调制与编码，帧里装自由文本消息：把「只交换网格与信噪比」的 FT8 变成可以聊天的弱信号模式。',
    group: 'short',
  },
  {
    name: 'Q65',
    mod: '多音，30–300 秒',
    desc: '为极弱信号与特殊传播（EME、对流层散射）设计，支持深度平均与多普勒容忍。',
    group: 'long',
  },
  {
    name: 'WSPR',
    mod: '4-FSK，约 2 分钟',
    desc: '单向信标协议：只发呼号 / 网格 / 功率，配合全球监听网看传播开通情况。',
    group: 'long',
  },
];

S9.DCM_WEAK_GROUPS = [
  {
    id: 'short',
    name: '短帧',
    en: 'SHORT FRAME · ≤ 15 S',
    tone: 'blue',
    note: '帧短、节奏快；灵敏度取舍见各条说明',
    indexes: [0, 1, 2],
  },
  {
    id: 'long',
    name: '长积分',
    en: 'LONG INTEGRATION · ≥ 30 S',
    tone: 'green',
    note: '更长的积分与平均，面向极弱信号与特殊传播',
    indexes: [3, 4],
  },
];

/* crates/core/src/digital_comms.rs::DIGITAL_STEPS（6 条，逐字照录）。 */
S9.DCM_STEPS = [
  ['信源编码', '把话音/文本/图像压缩为比特流（语音压缩、文本 Varicode 等）。'],
  ['信道编码', '加入 CRC / 纠错码 / 交织，用冗余换取抗错能力。'],
  ['调制映射', '把比特映射到星座点，做脉冲成形以限带并避免 ISI。'],
  ['上变频与发射', '把基带信号搬移到射频载波，经天线辐射。'],
  ['接收与同步', '低噪放大、下变频、ADC 采样，用前导/同步字完成时间与频率同步。'],
  ['解调与译码', '判决星座点 → 纠错译码 → 恢复比特 → 信源解码还原信息。'],
];

/* crates/core/src/digital_comms.rs::DIGITAL_TIPS（5 条，顺序照录）。 */
S9.DCM_TIPS = [
  '香农极限说明：要传得更快，要么加带宽，要么提高信噪比——弱信号模式（FT8、WSPR）靠「窄带宽 + 长积分时间 + 纠错码」换取极限灵敏度。',
  'Eb/N0 与带宽无关，是跨模式比较灵敏度的公平口径；SNR 则依赖带宽，直接比较不同模式的 SNR 会误导。',
  '纠错码不是万能的：冗余越多纠错越强，但有效速率越低，需与信道条件权衡。',
  '时间同步对微弱数字模式至关重要：FT8 / WSPR 依赖精确 UTC（误差需在 1 秒内），否则无法解码。',
  '「波特率 ≠ 比特率」：8PSK 每符号 3 比特，同样波特率下比特率是 BPSK 的 3 倍。',
];

/* 要点标签是呈现派生；正文保持原文顺序。 */
S9.DCM_TIP_TAGS = ['极限', '口径', '冗余', '同步', '单位'];

/* 只有带拉丁术语的标题才拆成中文 + 英文小字；纯中文标题整段保留。 */
S9.dcmSplitTerm = (term) => {
  if (!/[A-Za-z]/.test(term)) return [term, ''];
  const i = term.lastIndexOf(' ');
  return i < 0 ? [term, ''] : [term.slice(0, i), term.slice(i + 1)];
};

S9.dcmLine = (fn, w = 64, step = 2) => {
  const pts = [];
  for (let x = 0; x <= w; x += step) pts.push(`${x},${fn(x).toFixed(1)}`);
  return pts.join(' ');
};

/* 星座 / 幅度 / 双音图只表达符号怎么排，不是实测图。 */
S9.dcmDot = (x, y, r = 2.2) => `<circle class="s9-dcm-dot" cx="${x}" cy="${y}" r="${r}"></circle>`;

S9.dcmConstellation = (kind) => {
  const axes = '<path class="s9-dcm-axis" d="M8 40h56M36 6v34"></path>';
  let body = '';
  if (kind === 'bpsk') {
    body = S9.dcmDot(20, 24) + S9.dcmDot(52, 24);
  } else if (kind === 'qpsk') {
    body = S9.dcmDot(22, 14) + S9.dcmDot(50, 14) + S9.dcmDot(22, 34) + S9.dcmDot(50, 34);
  } else if (kind === '8psk') {
    body = Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 8 - Math.PI / 2;
      return S9.dcmDot((36 + 14 * Math.cos(a)).toFixed(1), (24 + 14 * Math.sin(a)).toFixed(1));
    }).join('');
  } else {
    const xs = [18, 30, 42, 54];
    const ys = [12, 20, 28, 36];
    body = ys.map((y) => xs.map((x) => S9.dcmDot(x, y, 1.9)).join('')).join('');
  }
  return `<svg class="s9-dcm-const" viewBox="0 0 72 48" fill="none" aria-hidden="true">${axes}${body}</svg>`;
};

S9.dcmAsk = `<svg class="s9-dcm-wave" viewBox="0 0 72 48" fill="none" aria-hidden="true">
  <path class="s9-dcm-axis" d="M8 40h56"></path>
  <path class="s9-dcm-wave-line" d="M10 32h12V16h12v16h12V16h12v16h4"></path>
</svg>`;

S9.dcmTone = (kind) => {
  if (kind === 'msk') {
    const left = S9.dcmLine((x) => 24 - 8 * Math.sin(x * 0.22), 36, 2);
    const right = [];
    for (let x = 36; x <= 72; x += 2) {
      right.push(`${x},${(24 - 8 * Math.sin((x - 36) * 0.46 + 2.4)).toFixed(1)}`);
    }
    return `<svg class="s9-dcm-wave" viewBox="0 0 72 48" fill="none" aria-hidden="true">
      <path class="s9-dcm-axis" d="M8 40h56"></path>
      <path class="s9-dcm-axis" d="M8 24h56"></path>
      <polyline class="s9-dcm-wave-line" points="${left}"></polyline>
      <polyline class="s9-dcm-wave-line" points="${right.join(' ')}"></polyline>
    </svg>`;
  }
  return `<svg class="s9-dcm-wave" viewBox="0 0 72 48" fill="none" aria-hidden="true">
    <path class="s9-dcm-axis" d="M8 40h56"></path>
    <polyline class="s9-dcm-wave-line" points="${S9.dcmLine((x) => 14 - 5 * Math.sin(x * 0.18))}"></polyline>
    <polyline class="s9-dcm-wave-line" points="${S9.dcmLine((x) => 32 - 5 * Math.sin(x * 0.5))}"></polyline>
  </svg>`;
};

S9.dcmSchemeGlyph = (s) => {
  if (s.glyph === 'ask') {
    return `<div class="s9-dcm-glyph">${S9.dcmAsk}<span class="s9-dcm-glyph-tag s9-mono">ASK</span></div>`;
  }
  if (s.glyph === 'fsk' || s.glyph === 'msk') {
    return `<div class="s9-dcm-glyph">${S9.dcmTone(s.glyph)}<span class="s9-dcm-glyph-tag s9-mono">${s.glyph === 'fsk' ? 'FSK' : 'GFSK'}</span></div>`;
  }
  return `<div class="s9-dcm-glyph">${S9.dcmConstellation(s.glyph)}<span class="s9-dcm-glyph-tag s9-mono">I/Q</span></div>`;
};

/* 公式小图只表达方向与关系；横纵轴都不标数值。 */
S9.dcmFormulaFig = (kind) => {
  if (kind === 'shannon') {
    return `<svg class="s9-dcm-fig" viewBox="0 0 120 56" fill="none" aria-hidden="true">
      <path class="s9-dcm-fig-axis" d="M10 48h100M10 48V8"></path>
      <path class="s9-dcm-fig-area" d="M10 48c30 0 44-26 62-34 14-6 26-8 38-8v42z"></path>
      <path class="s9-dcm-fig-line" d="M10 48c30 0 44-26 62-34 14-6 26-8 38-8"></path>
    </svg>`;
  }
  if (kind === 'bitrate') {
    return `<svg class="s9-dcm-fig" viewBox="0 0 120 56" fill="none" aria-hidden="true">
      <path class="s9-dcm-fig-axis" d="M12 48h96"></path>
      <rect class="s9-dcm-fig-bar" x="18" y="38" width="12" height="10"></rect>
      <rect class="s9-dcm-fig-bar" x="40" y="30" width="12" height="18"></rect>
      <rect class="s9-dcm-fig-bar" x="62" y="22" width="12" height="26"></rect>
      <rect class="s9-dcm-fig-bar" x="84" y="14" width="12" height="34"></rect>
      <path class="s9-dcm-fig-dash" d="M18 8h78"></path>
    </svg>`;
  }
  if (kind === 'ebn0') {
    return `<div class="s9-dcm-eq" aria-hidden="true">
      <span class="s9-dcm-eq-node s9-mono">S/N</span>
      <span class="s9-dcm-eq-op s9-mono">× B/Rb</span>
      <span class="s9-dcm-eq-node s9-mono" data-tone="accent">Eb/N0</span>
    </div>`;
  }
  if (kind === 'nyquist') {
    return `<svg class="s9-dcm-fig" viewBox="0 0 120 56" fill="none" aria-hidden="true">
      <path class="s9-dcm-fig-axis" d="M10 48h100"></path>
      <path class="s9-dcm-fig-line" d="M14 48c6-34 16-34 22 0s16 34 22 0 16-34 22 0 16 34 22 0"></path>
      <path class="s9-dcm-fig-dash" d="M28 10v38M76 10v38"></path>
    </svg>`;
  }
  return `<svg class="s9-dcm-fig" viewBox="0 0 120 56" fill="none" aria-hidden="true">
    <path class="s9-dcm-fig-axis" d="M10 48h100M10 48V8"></path>
    <path class="s9-dcm-fig-line" d="M12 13c18 0 26 2 38 12 12 10 18 20 58 22"></path>
    <path class="s9-dcm-fig-dash" d="M10 32h100"></path>
  </svg>`;
};

S9.dcmCodeGlyph = (kind) => {
  const cells = Array.from({ length: 9 }, (_, i) => `<i data-kind="${kind}" data-i="${i}"></i>`).join('');
  return `<span class="s9-dcm-code-glyph" data-kind="${kind}" aria-hidden="true">${cells}</span>`;
};

S9.B.pg_digital_comms = () => {
  const concepts = S9.DCM_CONCEPTS;
  const conceptBy = Object.fromEntries(concepts.map(([term, desc]) => [term, desc]));
  const pairs = S9.DCM_PAIRS;
  const schemes = S9.DCM_SCHEMES;
  const tiers = S9.DCM_TIERS;
  const schemeOrder = tiers.flatMap((t) => t.indexes);
  const formulas = S9.DCM_FORMULAS;
  const coding = S9.DCM_CODING;
  const families = S9.DCM_CODE_FAMILIES;
  const weak = S9.DCM_WEAK;
  const weakGroups = S9.DCM_WEAK_GROUPS;
  const steps = S9.DCM_STEPS;
  const tips = S9.DCM_TIPS;
  const contract = S9.routeDataContract('/digital-comms', 'modes');
  const count = `${concepts.length} 概念 · ${schemes.length} 方式 · ${formulas.length} 公式 · ${coding.length} 编码 · ${weak.length} 弱信号 · ${steps.length} 链路 · ${tips.length} 要点`;

  const head = `<div class="s9-dcm-head" ${S9.attrI(1)}>
    <div class="s9-dcm-head-main">
      <span class="s9-dcm-kicker s9-mono">MODES / DIGITAL COMMUNICATIONS</span>
      <div class="s9-dcm-title-row">
        <h2 class="s9-h s9-dcm-title">数字通信原理</h2>
        <span class="s9-dcm-title-en s9-mono">DIGITAL LINK</span>
        <span class="s9-dcm-count s9-mono">${count}</span>
      </div>
      <p class="s9-dcm-sub">比特如何在无线信道中可靠传输</p>
      <p class="s9-dcm-scope">只做数字通信原理速查：核心概念、数字调制方式、关键公式、信道编码、弱信号协议、数字链路与要点；不展开具体模式操作、设备参数或解码软件。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-dcm-head-side">
      <div class="s9-dcm-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-dcm-monitor">
        <div class="s9-dcm-monitor-head"><span>星座监看 / CONSTELLATION</span><span class="s9-mono">I / Q</span></div>
        <div class="s9-dcm-consts">
          ${[['BPSK', '1 bit', 'bpsk'], ['QPSK', '2 bit', 'qpsk'], ['16QAM', '4 bit', '16qam']].map(([name, bits, kind]) => `<div class="s9-dcm-const-cell">
            <span class="s9-dcm-const-name s9-mono">${name}</span>
            ${S9.dcmConstellation(kind)}
            <span class="s9-dcm-const-bits s9-mono">${bits}</span>
          </div>`).join('')}
        </div>
        <p class="s9-dcm-monitor-note">点越密每符号比特越多，但抗噪越差。</p>
        <div class="s9-dcm-monitor-rule">
          <span class="s9-mono">Rs × log₂M = Rb</span>
          <span class="s9-mono">Eb/N0 · 与带宽无关</span>
        </div>
      </div>
    </div>
  </div>`;

  const pairNode = (name) => {
    const item = conceptBy[name];
    const [cn, en] = S9.dcmSplitTerm(name);
    return `<div class="s9-dcm-pair-node">
      <span class="s9-dcm-node-role">${S9.DCM_CONCEPT_ROLES[name]}</span>
      <h3 class="s9-dcm-term">${escText(cn)}${en ? `<i class="s9-mono">${escText(en)}</i>` : ''}</h3>
      <p class="s9-dcm-node-text">${escText(item)}</p>
    </div>`;
  };

  const pairCard = (p) => `<article class="s9-dcm-pair" data-tone="${p.tone}">
    <header class="s9-dcm-pair-head">
      <span class="s9-dcm-pair-no s9-mono" aria-hidden="true">${p.no}</span>
      <span class="s9-dcm-pair-link s9-mono">${escText(p.link)}</span>
    </header>
    <div class="s9-dcm-pair-body">
      ${pairNode(p.a)}
      <span class="s9-dcm-pair-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-dcm-arrow-ico' })}</span>
      ${pairNode(p.b)}
    </div>
  </article>`;

  const conceptsPanel = `${F.panel('', '', `
    <div class="s9-dcm-pairs">${pairs.map(pairCard).join('')}</div>
    <div class="s9-dcm-panel-foot">${F.note('配对与连接语是呈现派生：比特 ↔ 符号、波特率 ↔ 比特率、Eb/N0 ↔ 星座、ISI ↔ 香农；八条术语与说明逐字照录 core，术语按原文顺序每对出现一次。')}</div>
  `, { className: 's9-dcm-pairs-panel', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('概念对读 / CONCEPT PAIRS', `${concepts.length} 概念 · ${pairs.length} 组 · 逐字照录`) })}`;

  const schemeRow = (s, i) => `<article class="s9-dcm-scheme" data-bits="${s.bits}">
    <span class="s9-dcm-scheme-no s9-mono" aria-hidden="true">${pad(schemeOrder.indexOf(i) + 1)}</span>
    <div class="s9-dcm-scheme-id">
      <h3 class="s9-dcm-scheme-name"><b class="s9-mono">${escText(s.code)}</b>${s.cn ? `<span>${escText(s.cn)}</span>` : ''}</h3>
      <span class="s9-dcm-bits-pill s9-mono"><b>${escText(s.bits)}</b> bit / 符号</span>
    </div>
    ${S9.dcmSchemeGlyph(s)}
    <div class="s9-dcm-scheme-text">
      <span class="s9-dcm-field-label">说明</span>
      <p class="s9-dcm-field-value">${escText(s.desc)}</p>
    </div>
  </article>`;

  const tierGroup = (t) => `<section class="s9-dcm-tier" data-tone="${t.tone}" aria-label="每符号 ${t.bits} 比特">
    <header class="s9-dcm-tier-head">
      <span class="s9-dcm-tier-bits s9-mono">${t.bits}<i> bit</i></span>
      <span class="s9-dcm-tier-name">/ 符号</span>
      <span class="s9-dcm-tier-note">${escText(t.note)}</span>
      <span class="s9-dcm-tier-count s9-mono">${t.indexes.length} 方式</span>
    </header>
    ${t.indexes.map((i) => schemeRow(schemes[i], i)).join('')}
  </section>`;

  const schemesPanel = `${F.panel('', '', `
    <div class="s9-dcm-ladder-legend">
      <span class="s9-dcm-ladder-arrow s9-mono">频带效率 ↑</span>
      <span class="s9-dcm-ladder-note">同一波特率下，每符号比特越多，比特率越高；抗噪与线性度要求也越高。</span>
      <span class="s9-dcm-ladder-arrow s9-mono">抗噪余量 ↓</span>
    </div>
    <div class="s9-dcm-tiers">${tiers.map(tierGroup).join('')}</div>
    <div class="s9-dcm-panel-foot">${F.note('按「每符号比特」分组是呈现派生（1 / 2 / 3 / 4 bit）；组内保持原文顺序，方式名、每符号比特与说明逐字照录 core。星座、幅度波形与双音图只表示符号怎么排，不是实测图。')}</div>
  `, { className: 's9-dcm-schemes-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('调制阶梯 / MODULATION LADDER', `${schemes.length} 方式 · 每符号 1 → 4 bit · 按原文分组`) })}`;

  const formulaCard = (f, i) => {
    const wide = f.kind === 'shannon';
    return `<article class="s9-dcm-formula" data-kind="${f.kind}"${wide ? ' data-wide="1"' : ''}>
      <header class="s9-dcm-formula-head">
        <span class="s9-dcm-formula-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="s9-dcm-formula-name">${escText(f.name)}</h3>
        <span class="s9-dcm-fig-tag">示意</span>
      </header>
      <div class="s9-dcm-formula-readout s9-mono">${escText(f.formula)}</div>
      <div class="s9-dcm-formula-figure">${S9.dcmFormulaFig(f.kind)}</div>
      <div class="s9-dcm-formula-text">
        <span class="s9-dcm-field-label">含义</span>
        <p class="s9-dcm-field-value">${escText(f.desc)}</p>
      </div>
    </article>`;
  };

  const formulasPanel = `${F.panel('', '', `
    <div class="s9-dcm-formulas">${formulas.map(formulaCard).join('')}</div>
    <div class="s9-dcm-panel-foot">${F.note('公式与含义逐字照录 core。曲线、柱与节点只表达公式所述的方向（容量随 S/N 上升、比特率随 M 上升、Eb/N0 与带宽无关、Rs ≤ 2B、误码率随 Eb/N0 下降），横纵轴都不标数值。')}</div>
  `, { className: 's9-dcm-formulas-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('公式尺 / FORMULA BENCH', `${formulas.length} 条 · 香农通栏 · 其余 2×2`) })}`;

  const codeRow = (code, globalIndex) => `<article class="s9-dcm-code" data-family="${code.family}">
    <span class="s9-dcm-code-no s9-mono" aria-hidden="true">${pad(globalIndex + 1)}</span>
    <div class="s9-dcm-code-id">
      <h3 class="s9-dcm-code-name">${escText(code.name)}</h3>
    </div>
    <div class="s9-dcm-code-how">
      <span class="s9-dcm-field-label">原理</span>
      <p class="s9-dcm-field-value">${escText(code.how)}</p>
    </div>
    <div class="s9-dcm-code-use">
      <span class="s9-dcm-field-label">用途 / 特点</span>
      <p class="s9-dcm-field-value">${escText(code.use)}</p>
    </div>
  </article>`;

  const codeFamily = (family) => `<section class="s9-dcm-code-family" data-tone="${family.tone}" aria-label="${family.name}">
    <header class="s9-dcm-code-family-head">
      ${S9.dcmCodeGlyph(family.id)}
      <span class="s9-dcm-code-family-name">${family.name}</span>
      <span class="s9-dcm-code-family-en s9-mono">${family.en}</span>
      <span class="s9-dcm-code-family-note">${escText(family.note)}</span>
      <span class="s9-dcm-code-family-count s9-mono">${family.indexes.length} 条</span>
    </header>
    ${family.indexes.map((i) => codeRow(coding[i], i)).join('')}
  </section>`;

  const codingPanel = `${F.panel('', '', `
    <div class="s9-dcm-code-families">${families.map(codeFamily).join('')}</div>
    <div class="s9-dcm-panel-foot">${F.note('家族分组是呈现派生，且按原文顺序连续切分；编码名、原理与用途 / 特点逐字照录 core。左侧编码块只表达「数据 + 校验 / 纠错 / 重排」的关系，不表示真实码长。')}</div>
  `, { className: 's9-dcm-coding-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('信道编码与差错控制 / CHANNEL CODING', `${coding.length} 条 · 检错 2 · 纠错 4 · 抗突发 1`) })}`;

  const weakCard = (p, i) => `<article class="s9-dcm-weak-card" data-group="${p.group}">
    <header class="s9-dcm-weak-head">
      <span class="s9-dcm-weak-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <h3 class="s9-dcm-weak-name s9-mono">${escText(p.name)}</h3>
    </header>
    <span class="s9-dcm-weak-mod s9-mono">${escText(p.mod)}</span>
    <p class="s9-dcm-weak-text">${escText(p.desc)}</p>
  </article>`;

  const weakGroup = (group) => `<section class="s9-dcm-weak-group" data-group="${group.id}" aria-label="${group.name}">
    <header class="s9-dcm-weak-group-head">
      <span class="s9-dcm-weak-group-name">${group.name}</span>
      <span class="s9-dcm-weak-group-en s9-mono">${group.en}</span>
      <span class="s9-dcm-weak-group-note">${escText(group.note)}</span>
      <span class="s9-dcm-weak-group-count s9-mono">${group.indexes.length} 协议</span>
    </header>
    <div class="s9-dcm-weak-grid" data-group="${group.id}">${group.indexes.map((i) => weakCard(weak[i], i)).join('')}</div>
  </section>`;

  const weakPanel = `${F.panel('', '', `
    <div class="s9-dcm-weak-groups">${weakGroups.map(weakGroup).join('')}</div>
    <div class="s9-dcm-panel-foot">${F.note('短帧 / 长积分分组与组名是呈现派生，分组依据是原文「调制与周期」列的周期；协议名、调制与周期、机理逐字照录 core。周期只按原文抄录，不作灵敏度换算。')}</div>
  `, { className: 's9-dcm-weak-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('弱信号协议 / WEAK SIGNAL', `${weak.length} 协议 · 短帧 3 · 长积分 2`) })}`;

  const chainCard = ([name, desc], i) => {
    const tx = i < 4;
    return `<article class="s9-dcm-chain-card" data-side="${tx ? 'tx' : 'rx'}">
      <header class="s9-dcm-chain-head">
        <span class="s9-dcm-chain-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <span class="s9-dcm-chain-side">${tx ? '发端' : '收端'}</span>
      </header>
      <h3 class="s9-dcm-chain-name">${escText(name)}</h3>
      <p class="s9-dcm-chain-text">${escText(desc)}</p>
    </article>`;
  };

  const chainPanel = `${F.panel('', '', `
    <div class="s9-dcm-chain">
      <div class="s9-dcm-chain-row" data-side="tx">
        <span class="s9-dcm-chain-row-label s9-mono">TX</span>
        ${steps.slice(0, 4).map(chainCard).join('')}
      </div>
      <div class="s9-dcm-channel"><span class="s9-dcm-channel-line" aria-hidden="true"></span><span class="s9-dcm-channel-name">无线信道 / CHANNEL</span><span class="s9-dcm-channel-line" aria-hidden="true"></span></div>
      <div class="s9-dcm-chain-row" data-side="rx">
        <span class="s9-dcm-chain-row-label s9-mono">RX</span>
        ${steps.slice(4).map((step, i) => chainCard(step, i + 4)).join('')}
      </div>
    </div>
    <div class="s9-dcm-panel-foot">${F.note('发端 / 收端与「无线信道」的位置是呈现派生：原文前四步从信源走到天线，后两步从接收与同步走到译码还原；六个步骤名与说明逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-dcm-chain-panel', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('数字通信链路 / LINK', `${steps.length} 步 · 发端 4 → 无线信道 → 收端 2`) })}`;

  const tipRow = (text, i) => `<article class="s9-dcm-tip" data-tip="${i + 1}">
    <span class="s9-dcm-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-dcm-tip-tag">${escText(S9.DCM_TIP_TAGS[i])}</span>
    <p class="s9-dcm-tip-text">${escText(text)}</p>
  </article>`;

  const tipsPanel = `${F.panel('', '', `
    <div class="s9-dcm-tips">${tips.map(tipRow).join('')}</div>
    <div class="s9-dcm-panel-foot">${F.note('标签（极限 / 口径 / 冗余 / 同步 / 单位）是呈现派生；5 条正文逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-dcm-tips-panel', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('要点 / KEY POINTS', `${tips.length} 条 · 原文顺序`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-dcm-after-body">
      <div class="s9-dcm-after-cell">
        <span class="s9-dcm-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /digital-comms → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-dcm-after-cell">
        <span class="s9-dcm-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <div class="s9-dcm-related">
          ${[['数字模式', '/modes'], ['FT8 / FT4', '/ft8'], ['调制理论', '/modulation'], ['数字信号处理基础', '/dsp']].map(([name, path]) => `<span class="s9-dcm-related-link"><b>${name}</b><i class="s9-mono">${path}</i></span>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-dcm-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与行为，不复制题库题目。')}</div>
  `, { className: 's9-dcm-after', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 2 块') })}`;

  const wire = (kind) => `<div class="s9-dcm-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-dcm-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-dcm-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-dcm-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右星座监看；概念 2×2；调制阶梯 7 行（1 / 2 / 3 / 4 bit 四档）；公式香农通栏 + 2×2；编码 3 族；弱信号 3 + 2；链路 4 + 2；要点 5 行。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '1024 设计板内容宽 698px，提前降级：监视器移到页头下方横排；概念对读单列；调制行改成两行（说明落到下一行）；公式 2 列；弱信号 2 列（短帧末条通栏）；链路 2 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '星座监看收起；概念节点、调制行、公式、编码行、弱信号、链路、要点全部纵排；每张卡的说明整宽，无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-dcm-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-dcm-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-dcm-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${concepts.length} 条（名称 + 说明），顺序照录`, 'ham_web_core::digital_comms::DIGITAL_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('数字调制方式'), `${schemes.length} 条 × 3 字段：方式 / 每符号比特 / 特点`, 'ham_web_core::digital_comms::DIGITAL_SCHEMES', F.badge('静态数据', 'accent')],
          [F.mono('关键公式'), `${formulas.length} 条 × 3 字段：名称 / 公式 / 含义`, 'ham_web_core::digital_comms::DIGITAL_FORMULAS', F.badge('静态数据', 'accent')],
          [F.mono('信道编码'), `${coding.length} 条 × 3 字段：编码 / 原理 / 用途`, 'ham_web_core::digital_comms::CHANNEL_CODING', F.badge('静态数据', 'accent')],
          [F.mono('弱信号协议'), `${weak.length} 条 × 3 字段：协议 / 调制与周期 / 机理`, 'ham_web_core::digital_comms::WEAK_SIGNAL_PROTOCOLS', F.badge('静态数据', 'accent')],
          [F.mono('数字链路'), `${steps.length} 条（步骤 + 说明），顺序照录`, 'ham_web_core::digital_comms::DIGITAL_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('要点'), `${tips.length} 条，顺序照录`, 'ham_web_core::digital_comms::DIGITAL_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('概念对读'), '4 组（比特 / 符号、波特率 / 比特率、Eb/N0 / 星座、ISI / 香农）', '设计板派生 · 概念原文的语义关系', F.badge('派生')],
          [F.mono('每符号比特分组'), '1 bit 4 条 · 2 bit 1 条 · 3 bit 1 条 · 4 bit 1 条', '设计板派生 · 「每符号比特」列逐字照录', F.badge('派生')],
          [F.mono('星座 / 波形 / 曲线'), '星座、幅度、双音与公式小图只是示意', '设计板派生 · 不改写公式与原文', F.badge('示意')],
          [F.mono('页尾自测'), '/digital-comms → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), '数字模式 / FT8 / FT4 / 调制理论 / 数字信号处理基础', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'digital_comms.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥6 / ≥5 / ≥4 / ≥6 / ≥5 / 要点非空）；本页无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-dcm-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-dcm-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 概念对读 → 调制阶梯 → 公式尺 → 编码谱系 → 弱信号协议 → 数字链路 → 要点 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${concepts.length} 概念 + ${schemes.length} 方式 + ${formulas.length} 公式 + ${coding.length} 编码 + ${weak.length} 协议 + ${steps.length} 链路 + ${tips.length} 条要点；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/modulation 调制理论；/modern-digital-modes 现代数字模式；/dsp 数字信号处理基础；/ft8 FT8 / FT4。本页只做数字通信原理速查。'],
          ['覆盖路由', '/digital-comms · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dcm-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dcm-page">
    ${head}
    ${conceptsPanel}
    ${schemesPanel}
    ${formulasPanel}
    ${codingPanel}
    ${weakPanel}
    ${chainPanel}
    ${tipsPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
