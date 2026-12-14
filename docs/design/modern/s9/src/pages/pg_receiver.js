/* S9 CONSOLE · s9/src/pages/pg_receiver.js · 接收机关键指标（/receiver）页面级板
   功能基线：crates/app/src/pages/receiver.rs
   + crates/core/src/receiver.rs::{RECEIVER_METRICS（6 行 × 3 字段）, NOISE_BASICS（7 条 × 2 字段）, RECEIVER_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/receiver → 设备）与「相关主题」3 条。
   版面：页头（身份 + 信号窗口 + 三步读法）→ 4 项读数
        → 01 指标牌（A 核心三项 3 + B 失真与假响应 3，六张关系小图）
        → 02 噪声链（7 条）→ 03 接收调整（4 条）→ 04 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   6 项指标、7 条噪声基础与 4 条要点都是 core 的逐字快照；A / B 分组、链序、
   语义标签、场景与动作只服务扫读，原文整句仍在每条里。信号窗口与六张小图
   只画相对关系，不标 dBm 读数、量程或测试条件。真实口径与差异见
   docs/design/modern/s9-receiver-specs-page-redesign.md。 */

/* crates/core/src/receiver.rs::RECEIVER_METRICS（6 条：指标 / 含义 / 决定因素逐字照录）。
   group 只按「原文第一条要点点名的三项 / 其余三项」归；fig 是关系小图的键。 */
S9.RCV_METRICS = [
  {
    no: '01',
    id: 'sens',
    group: 'core',
    tone: 'blue',
    fig: 'sens',
    name: '灵敏度',
    en: 'SENSITIVITY',
    meaning: '能接收的最弱信号电平（dBm / μV）',
    factor: '由噪声系数与带宽共同决定，数值越小越灵敏。',
  },
  {
    no: '02',
    id: 'sel',
    group: 'core',
    tone: 'green',
    fig: 'sel',
    name: '选择性',
    en: 'SELECTIVITY',
    meaning: '区分相邻频率信号的能力',
    factor: '取决于中频滤波器带宽与矩形系数。',
  },
  {
    no: '03',
    id: 'dr',
    group: 'core',
    tone: 'accent',
    fig: 'dr',
    name: '动态范围',
    en: 'DYNAMIC RANGE',
    meaning: '同时处理强信号与弱信号的能力',
    factor: '下端是噪底 / MDS，上端是 1dB 压缩点或三阶截点 —— 两者之差才是动态范围。阻塞动态范围 ≈ P1dB − MDS；双音无杂散动态范围 ≈ (2/3)·(IP3 − MDS)。只提 P1dB / IP3 会漏掉「收窄带宽、降低 NF 同样能提高动态范围」这一半。',
  },
  {
    no: '04',
    id: 'ip3',
    group: 'spur',
    tone: 'violet',
    fig: 'ip3',
    name: '三阶截点 IP3',
    en: 'THIRD-ORDER INTERCEPT',
    meaning: '衡量互调失真抑制能力',
    factor: 'IP3 越高，强信号下互调产物越小。输入每升高 1dB，三阶互调产物升高 3dB；由此得到 IIP3 ≈ Pin + IMD/2（IMD 为三阶产物相对单音的 dBc）。',
  },
  {
    no: '05',
    id: 'block',
    group: 'spur',
    tone: 'red',
    fig: 'block',
    name: '阻塞',
    en: 'BLOCKING',
    meaning: '强邻道信号压制弱信号的现象',
    factor: '取决于前端滤波与 AGC 性能。',
  },
  {
    no: '06',
    id: 'image',
    group: 'spur',
    tone: 'gold',
    fig: 'image',
    name: '镜像抑制',
    en: 'IMAGE REJECTION',
    meaning: '抑制镜像频率假响应的能力',
    factor: '超外差指标，二次变频可明显改善。',
  },
];

/* 两组顺序 = 原文第一条要点点名的三项 → 其余三项；组内顺序照 core。 */
S9.RCV_GROUPS = [
  {
    key: 'core',
    name: 'A · 核心三项',
    en: 'CORE THREE',
    countLabel: '3 项',
    hint: '第一条要点点名优先关注：灵敏度 / 选择性 / 动态范围',
    tone: 'blue',
  },
  {
    key: 'spur',
    name: 'B · 失真与假响应',
    en: 'DISTORTION & SPUR',
    countLabel: '3 项',
    hint: '强信号下才显形：互调 / 压制 / 镜像',
    tone: 'gold',
  },
];

/* crates/core/src/receiver.rs::NOISE_BASICS（7 条：术语 / 说明逐字照录）。
   tag 只做读法标签；formula 标记原文自带公式的三条。 */
S9.RCV_NOISE = [
  {
    no: 'N1',
    tone: 'blue',
    term: '热噪声底线',
    en: 'THERMAL FLOOR',
    tag: '物理极限',
    desc: '常温下约 -174 dBm/Hz，是接收灵敏度的物理极限。',
    formula: false,
  },
  {
    no: 'N2',
    tone: 'blue',
    term: '噪声系数 NF',
    en: 'NOISE FIGURE',
    tag: '器件参数',
    desc: '接收机自身引入的噪声（dB），越小越好。',
    formula: false,
  },
  {
    no: 'N3',
    tone: 'accent',
    term: '最小可辨信号 MDS',
    en: 'MINIMUM DISCERNIBLE SIGNAL',
    tag: '可辨门限',
    desc: 'MDS ≈ −174 + NF + 10·lg(B) + S/N_min（B 为带宽 Hz）。缺了 S/N_min 的式子算出来的是**噪声底**（0dB 信噪比），不是可辨门限；通常取 S/N_min ≈ 3dB，若按「10dB 信噪比灵敏度」口径还要再 +10dB。',
    formula: true,
  },
  {
    no: 'N4',
    tone: 'green',
    term: '带宽每增 10 倍',
    en: 'BANDWIDTH ×10',
    tag: '带宽换算',
    desc: '噪声底线升高约 10 dB，灵敏度相应变差。',
    formula: false,
  },
  {
    no: 'N5',
    tone: 'gold',
    term: '灵敏度典型值',
    en: 'TYPICAL SENSITIVITY',
    tag: '典型值',
    desc: '典型 HF 接收机约 0.2 μV @50Ω（≈ −121 dBm）；同一灵敏度用 dBm 与 μV 表示时必须注明阻抗。',
    formula: false,
  },
  {
    no: 'N6',
    tone: 'violet',
    term: '噪声温度',
    en: 'NOISE TEMPERATURE',
    tag: '等效表述',
    desc: 'Te = T₀·(F − 1)（T₀ = 290K），与噪声系数等价的另一种表述，级联计算时用噪声温度更方便。',
    formula: true,
  },
  {
    no: 'N7',
    tone: 'red',
    term: '噪声系数级联（Friis）',
    en: 'FRIIS CASCADE',
    tag: '级联计算',
    desc: 'F = F₁ + (F₂−1)/G₁ + (F₃−1)/(G₁G₂) + …；前级增益越高、噪声系数越低，整机越好。',
    formula: true,
  },
];

/* crates/core/src/receiver.rs::RECEIVER_TIPS（4 条逐字照录）。
   scene / 动作 / 代价或目的 都只从原句摘词，整句仍保留。 */
S9.RCV_TIPS = [
  {
    no: '01',
    tone: 'blue',
    scene: '常态',
    sceneEn: 'ALWAYS',
    actionLabel: '先看',
    action: '灵敏度 · 选择性 · 动态范围',
    keyLabel: '而不是',
    key: '只看发射功率',
    text: '优先关注灵敏度、选择性、动态范围三项，而非只看发射功率。',
  },
  {
    no: '02',
    tone: 'accent',
    scene: '弱信号',
    sceneEn: 'WEAK SIGNAL',
    actionLabel: '动作',
    action: '开启前置放大器（preamp）',
    keyLabel: '代价',
    key: '会降低动态范围',
    text: '弱信号可开启前置放大器（preamp），但会降低动态范围。',
  },
  {
    no: '03',
    tone: 'green',
    scene: 'CW / 数据',
    sceneEn: 'CW / DATA',
    actionLabel: '动作',
    action: '窄带滤波器',
    keyLabel: '收益',
    key: '弱信号可辨度',
    text: 'CW/数据模式用窄带滤波器，能显著提升弱信号可辨度。',
  },
  {
    no: '04',
    tone: 'gold',
    scene: '本地强干扰',
    sceneEn: 'STRONG LOCAL QRM',
    actionLabel: '动作',
    action: '陷波器 / 适当衰减',
    keyLabel: '目的',
    key: '保护前端不过载',
    text: '本地强干扰可加陷波器或适当衰减，保护前端不过载。',
  },
];

/* core::related::RELATED['/receiver'] 的三条目标（顺序即外壳展示顺序）。 */
S9.RCV_RELATED = [
  { name: '收发信机', route: '/transceiver' },
  { name: '滤波器与双工器', route: '/filters' },
  { name: 'SDR', route: '/sdr' },
];

S9.RCV_COUNT = {
  metrics: S9.RCV_METRICS.length,
  noise: S9.RCV_NOISE.length,
  tips: S9.RCV_TIPS.length,
  core: S9.RCV_METRICS.filter(m => m.group === 'core').length,
  spur: S9.RCV_METRICS.filter(m => m.group === 'spur').length,
  segments: S9.RCV_METRICS.length * 3 + S9.RCV_NOISE.length * 2 + S9.RCV_TIPS.length,
  unique: new Set([
    ...S9.RCV_METRICS.flatMap(m => [m.name, m.meaning, m.factor]),
    ...S9.RCV_NOISE.flatMap(n => [n.term, n.desc]),
    ...S9.RCV_TIPS.map(t => t.text),
  ]).size,
  formulas: S9.RCV_NOISE.filter(n => n.formula).length,
  figures: S9.RCV_METRICS.length,
  search: S9.RCV_METRICS.length + S9.RCV_NOISE.length + S9.RCV_TIPS.length,
  related: S9.RCV_RELATED.length,
  quiz: 3,
  shell: 3 + S9.RCV_RELATED.length,
};

S9.RCV_TEXT = {
  kicker: 'EQUIPMENT / RECEIVER METRICS',
  title: '接收机关键指标',
  en: 'RECEIVER METRICS',
  sub: '灵敏度 · 选择性 · 动态范围 · 三阶截点',
  spec: '01 指标牌 / METRIC PLATES',
  noise: '02 噪声链 / NOISE CHAIN',
  adjust: '03 接收调整 / RX ADJUST',
  after: '04 页尾 / AFTER',
};

/* ---------- 六张关系小图：只画关系，不标频率、电平与读数 ----------
   灵敏度：同一频率上由强到弱的三条信号，最弱一条落在 MDS 线上。
   选择性：通带框住有用信号，邻道信号在框外。
   动态范围：上端 P1dB / IP3、下端噪底 / MDS，两线之差。
   IP3：输入 1 dB 与三阶产物 3 dB 的斜率关系。
   阻塞：强邻道越过 AGC 线，弱信号仍在下面。
   镜像抑制：有用信号与镜像频率，镜像被打叉。 */
S9.rcvFig = (kind) => {
  const body = {
    sens: `
      <path class="s9-rcv-fig-line" d="M52 70V40M92 70V50M132 70V58M172 70V64"/>
      <path class="s9-rcv-fig-mark" d="M20 64H204"/>
      <text class="s9-rcv-fig-lab" x="200" y="59" text-anchor="end">MDS</text>
      <text class="s9-rcv-fig-lab" x="172" y="80" text-anchor="middle">最弱</text>
      <text class="s9-rcv-fig-dim-lab" x="24" y="20">电平</text>`,
    sel: `
      <rect class="s9-rcv-fig-pass" x="76" y="18" width="50" height="52"></rect>
      <path class="s9-rcv-fig-mark" d="M76 18V70M126 18V70"/>
      <path class="s9-rcv-fig-line" d="M101 70V28"/>
      <path class="s9-rcv-fig-dim" d="M150 70V36"></path>
      <text class="s9-rcv-fig-lab" x="101" y="14" text-anchor="middle">通带</text>
      <text class="s9-rcv-fig-lab" x="150" y="14" text-anchor="middle">邻道</text>`,
    dr: `
      <path class="s9-rcv-fig-mark" d="M28 26H204M28 62H204"/>
      <path class="s9-rcv-fig-line" d="M176 26V62"/>
      <path class="s9-rcv-fig-mark" d="M170 26H182M170 62H182"/>
      <text class="s9-rcv-fig-lab" x="34" y="21">P1dB / IP3</text>
      <text class="s9-rcv-fig-lab" x="34" y="57">噪底 / MDS</text>
      <text class="s9-rcv-fig-lab" x="168" y="46" text-anchor="end">差</text>`,
    ip3: `
      <path class="s9-rcv-fig-dim" d="M32 62L196 52"></path>
      <path class="s9-rcv-fig-line" d="M32 62L160 18"/>
      <text class="s9-rcv-fig-lab" x="196" y="48" text-anchor="end">输入</text>
      <text class="s9-rcv-fig-lab" x="160" y="13" text-anchor="end">三阶产物</text>
      <text class="s9-rcv-fig-lab" x="176" y="36" text-anchor="end">1 : 3</text>`,
    block: `
      <path class="s9-rcv-fig-line" d="M60 70V52"/>
      <path class="s9-rcv-fig-line" d="M120 70V22"/>
      <path class="s9-rcv-fig-mark" d="M28 30H204"/>
      <text class="s9-rcv-fig-lab" x="120" y="16" text-anchor="middle">强邻道</text>
      <text class="s9-rcv-fig-lab" x="60" y="80" text-anchor="middle">弱信号</text>
      <text class="s9-rcv-fig-lab" x="200" y="26" text-anchor="end">AGC</text>`,
    image: `
      <path class="s9-rcv-fig-line" d="M70 70V30"/>
      <path class="s9-rcv-fig-dim" d="M155 70V40"></path>
      <path class="s9-rcv-fig-mark" d="M147 46l16 12M163 46l-16 12"/>
      <text class="s9-rcv-fig-lab" x="70" y="24" text-anchor="middle">有用</text>
      <text class="s9-rcv-fig-lab" x="155" y="24" text-anchor="middle">镜像</text>
      <text class="s9-rcv-fig-lab" x="200" y="60" text-anchor="end">抑制</text>`,
  }[kind] || '';
  return `<svg class="s9-rcv-fig" viewBox="0 0 220 88" fill="none" aria-hidden="true" focusable="false">
    <path class="s9-rcv-fig-grid" d="M20 26H204M20 48H204M20 70H204M75 14V70M130 14V70M185 14V70"/>
    <path class="s9-rcv-fig-axis" d="M20 14V70H204"/>
    ${body}
  </svg>`;
};

/* ---------- 页头信号窗口 ---------- */
S9.rcvWindow = () => `<div class="s9-rcv-window">
  <div class="s9-rcv-window-head"><span>信号窗口 / SIGNAL WINDOW</span><span class="s9-mono">SCHEMATIC</span></div>
  <div class="s9-rcv-window-body" role="img" aria-label="接收机信号窗口示意：下端是噪底与最小可辨信号，上端是 1dB 压缩点或三阶截点，中间是动态范围；只画相对位置，不标 dBm 读数。">
    <div class="s9-rcv-window-axis" aria-hidden="true">
      <span class="s9-mono">强</span>
      <div class="s9-rcv-window-ticks"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <span class="s9-mono">弱</span>
    </div>
    <div class="s9-rcv-window-plot">
      <div class="s9-rcv-window-zone" data-zone="ceil">
        <span class="s9-rcv-window-zone-label">上端 · 强信号</span>
        <div class="s9-rcv-window-chips"><span>1dB 压缩点 P1dB</span><span>三阶截点 IP3</span></div>
      </div>
      <div class="s9-rcv-window-dr">
        <i aria-hidden="true"></i>
        <div class="s9-rcv-window-dr-label"><b>动态范围</b><em>两端之差</em></div>
        <i aria-hidden="true"></i>
      </div>
      <div class="s9-rcv-window-zone" data-zone="floor">
        <span class="s9-rcv-window-zone-label">下端 · 弱信号</span>
        <div class="s9-rcv-window-chips"><span>噪底 / MDS</span><span>−174 dBm/Hz</span></div>
      </div>
    </div>
  </div>
  <div class="s9-rcv-window-side">
    <span><b class="s9-mono">SENS</b>灵敏度 → 下端：能辨出的最弱信号</span>
    <span><b class="s9-mono">SEL · IMG</b>选择性与镜像抑制 → 频率轴：邻道与假响应</span>
  </div>
  <p class="s9-rcv-window-note">只画电平上下限与相对位置；不标 dBm 读数、量程或测试条件。</p>
</div>`;

/* ---------- 指标牌 ---------- */
S9.rcvMetric = (m) => `<article class="s9-rcv-spec" data-tone="${m.tone}" id="rcv-metric-${m.id}">
  <div class="s9-rcv-spec-top">
    <span class="s9-rcv-spec-no s9-mono" aria-hidden="true">${m.no}</span>
    <h4 class="s9-rcv-spec-name">${escText(m.name)}</h4>
    <span class="s9-rcv-spec-en s9-mono">${escText(m.en)}</span>
  </div>
  <div class="s9-rcv-spec-fig">${S9.rcvFig(m.fig)}</div>
  <div class="s9-rcv-spec-cell">
    <span class="s9-rcv-spec-label">含义</span>
    <p>${escText(m.meaning)}</p>
  </div>
  <div class="s9-rcv-spec-cell">
    <span class="s9-rcv-spec-label">决定因素</span>
    <p>${escText(m.factor)}</p>
  </div>
</article>`;

S9.rcvGroup = (g) => {
  const items = S9.RCV_METRICS.filter(m => m.group === g.key);
  return `<div class="s9-rcv-group" data-tone="${g.tone}">
    <div class="s9-rcv-group-head">
      <span class="s9-rcv-group-name">${escText(g.name)}</span>
      <span class="s9-rcv-group-en s9-mono">${escText(g.en)}</span>
      <span class="s9-rcv-group-count s9-mono">${escText(g.countLabel)}</span>
      <span class="s9-rcv-group-hint">${escText(g.hint)}</span>
    </div>
    <div class="s9-rcv-grid">${items.map(S9.rcvMetric).join('')}</div>
  </div>`;
};

/* ---------- 噪声链 ---------- */
S9.rcvNoise = (n) => `<li class="s9-rcv-noise-row" data-tone="${n.tone}">
  <span class="s9-rcv-noise-node s9-mono" aria-hidden="true">${n.no}</span>
  <div class="s9-rcv-noise-main">
    <div class="s9-rcv-noise-head">
      <h4>${escText(n.term)}</h4>
      <span class="s9-rcv-noise-en s9-mono">${escText(n.en)}</span>
      <span class="s9-rcv-noise-tag">${escText(n.tag)}</span>
      ${n.formula ? '<span class="s9-rcv-noise-fx s9-mono">ƒ</span>' : ''}
    </div>
    <p class="s9-rcv-noise-desc">${escText(n.desc)}</p>
  </div>
</li>`;

/* ---------- 接收调整卡 ---------- */
S9.rcvTip = (t) => `<article class="s9-rcv-tip" data-tone="${t.tone}" id="rcv-tip-${t.no}">
  <div class="s9-rcv-tip-top">
    <span class="s9-rcv-tip-no s9-mono" aria-hidden="true">${t.no}</span>
    <h4 class="s9-rcv-tip-scene">${escText(t.scene)}</h4>
    <span class="s9-rcv-tip-en s9-mono">${escText(t.sceneEn)}</span>
  </div>
  <p class="s9-rcv-tip-text">${escText(t.text)}</p>
  <div class="s9-rcv-tip-foot">
    <span><i class="s9-mono">${escText(t.actionLabel)}</i><b>${escText(t.action)}</b></span>
    <span><i class="s9-mono">${escText(t.keyLabel)}</i><b>${escText(t.key)}</b></span>
  </div>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_receiver = () => {
  const C = S9.RCV_COUNT;
  const contract = S9.routeDataContract('/receiver', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-rcv-head" ${S9.attrI(1)}>
    <div class="s9-rcv-head-main">
      <span class="s9-rcv-kicker s9-mono">${S9.RCV_TEXT.kicker}</span>
      <div class="s9-rcv-title-row">
        <h2 class="s9-h s9-rcv-title">${S9.RCV_TEXT.title}</h2>
        <span class="s9-rcv-title-en s9-mono">${S9.RCV_TEXT.en}</span>
        <span class="s9-rcv-count s9-mono">${C.metrics} 项指标 · ${C.noise} 条噪声基础 · ${C.tips} 条改善要点 · ${C.segments} 段原文</span>
      </div>
      <p class="s9-rcv-sub">${escText(S9.RCV_TEXT.sub)}</p>
      <p class="s9-rcv-intro">只做指标速查：先看一张信号窗口，把「弱到什么程度还能听见、强到什么程度开始失真」分开；再按「含义 / 决定因素」读六项指标；最后沿七条噪声基础走到灵敏度门限，用四条要点调整接收。本页不接电台、不测读数、不算链路预算；整机架构与选购属于 /transceiver，滤波器件属于 /filters，SDR 属于 /sdr。</p>
      <div class="s9-rcv-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-rcv-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>看窗口</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">B</b>读指标</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>调接收</span>
      </div>
      <div class="s9-rcv-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-rcv-bound"><span class="s9-mono">SCOPE</span>本页只做指标速查；整机架构与选购属于 /transceiver，滤波器件属于 /filters，SDR 属于 /sdr。</p>
    </div>
    <div class="s9-rcv-head-side">${S9.rcvWindow()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-rcv-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-rcv-readout-cell" data-tone="blue" role="listitem"><div class="s9-rcv-readout-value"><b class="s9-mono">${C.metrics}</b><span class="s9-mono">项</span></div><span class="s9-rcv-readout-label">指标</span><i>${C.core} 核心 + ${C.spur} 失真与假响应</i></div>
    <div class="s9-rcv-readout-cell" data-tone="accent" role="listitem"><div class="s9-rcv-readout-value"><b class="s9-mono">${C.noise}</b><span class="s9-mono">条</span></div><span class="s9-rcv-readout-label">噪声基础</span><i>物理极限 → 可辨门限 → 级联</i></div>
    <div class="s9-rcv-readout-cell" data-tone="green" role="listitem"><div class="s9-rcv-readout-value"><b class="s9-mono">${C.tips}</b><span class="s9-mono">条</span></div><span class="s9-rcv-readout-label">改善要点</span><i>优先 → preamp → 窄带 → 陷波</i></div>
    <div class="s9-rcv-readout-cell" data-tone="violet" role="listitem"><div class="s9-rcv-readout-value"><b class="s9-mono">${C.segments}</b><span class="s9-mono">段</span></div><span class="s9-rcv-readout-label">原文</span><i>${C.metrics} × 3 + ${C.noise} × 2 + ${C.tips}</i></div>
  </div>`;

  /* ---------- 01 指标牌 ---------- */
  const specs = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rcv-specs-h">指标牌：六项接收机关键指标的含义与决定因素</h3>
    <p class="s9-rcv-intro-p">六项指标分两组：A 组是第一条要点点名要优先关注的三项（灵敏度 / 选择性 / 动态范围），B 组是强信号下才会显形的三项（三阶截点 / 阻塞 / 镜像抑制）。每张牌只放「含义」与「决定因素」两段原文；小图只画关系，不标频率、电平与读数。</p>
    <div class="s9-rcv-legend" role="list" aria-label="指标牌图例">
      <span role="listitem" data-kind="fig"><i aria-hidden="true"></i>小图 = 关系示意</span>
      <span role="listitem" data-kind="text"><i aria-hidden="true"></i>原文 = 唯一事实</span>
      <span role="listitem" data-kind="group"><i aria-hidden="true"></i>A / B = 读法分组</span>
    </div>
    <div class="s9-rcv-groups">${S9.RCV_GROUPS.map(S9.rcvGroup).join('')}</div>
    <div class="s9-rcv-foot">${F.note('6 行 × 3 字段逐字照录 ham_web_core::receiver::RECEIVER_METRICS；编号照 core 行序。A / B 只按「第一条要点点名的三项 / 其余三项」归组，不改写指标含义。六张小图只复述原文里的相对关系（门限、通带、两端之差、1 dB : 3 dB、强邻道、镜像），不补数值、量程、测试条件或仪器读数。')}</div>
  `, { className: 's9-rcv-specs', attrs: `aria-labelledby="rcv-specs-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.RCV_TEXT.spec, `${C.metrics} 项 · ${C.core} 核心 + ${C.spur} 失真与假响应 · 原文照录`) })}`;

  /* ---------- 02 噪声链 ---------- */
  const noise = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rcv-noise-h">噪声链：七条噪声与灵敏度基础</h3>
    <p class="s9-rcv-intro-p">七条基础按「从物理极限到整机级联」的顺序排成一条链：先有 −174 dBm/Hz 的热噪声底线，再叠加接收机自己的噪声系数，才得到最小可辨信号 MDS；带宽、典型值与噪声温度是三种换算口径，最后用 Friis 公式把多级串起来。链上的分组与标签只服务读法，原文仍是唯一事实。</p>
    <ol class="s9-rcv-chain" role="list" aria-label="七条噪声与灵敏度基础，按原文顺序">${S9.RCV_NOISE.map(S9.rcvNoise).join('')}</ol>
    <div class="s9-rcv-foot">${F.note('7 条术语与说明逐字照录 ham_web_core::receiver::NOISE_BASICS；链序照 core 顺序，不从原文之外补推导。N3 / N6 / N7 带 ƒ 标记，表示原文自带公式；公式里的 **噪声底** 保留字面星号，不转 Markdown、不改写原句。')}</div>
  `, { className: 's9-rcv-noise', attrs: `aria-labelledby="rcv-noise-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.RCV_TEXT.noise, `${C.noise} 条 · 物理极限 → 器件 → 门限 → 带宽 → 典型值 → 等效 → 级联 · 原文照录`) })}`;

  /* ---------- 03 接收调整 ---------- */
  const adjust = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rcv-adjust-h">接收调整：四条改善接收的要点</h3>
    <p class="s9-rcv-intro-p">四条要点按「先看什么 → 弱信号怎么做 → 窄带怎么选 → 强干扰怎么挡」排成一次调整流程。卡上的场景、动作与代价只从原句摘词；每条原文整句仍是唯一依据，不补操作步骤、旋钮位置或设备型号。</p>
    <div class="s9-rcv-flow" role="list" aria-label="四条要点的场景顺序">
      ${S9.RCV_TIPS.map(t => `<span role="listitem" data-tone="${t.tone}"><b class="s9-mono">${t.no}</b>${escText(t.scene)}</span>`).join('')}
    </div>
    <div class="s9-rcv-tips">${S9.RCV_TIPS.map(S9.rcvTip).join('')}</div>
    <div class="s9-rcv-foot">${F.note('4 条要点逐字照录 ham_web_core::receiver::RECEIVER_TIPS；场景（常态 / 弱信号 / CW / 数据 / 本地强干扰）、动作与「代价 / 目的」都从原句摘出，不补原文没有的推荐顺序或设备型号。')}</div>
  `, { className: 's9-rcv-adjust', attrs: `aria-labelledby="rcv-adjust-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.RCV_TEXT.adjust, `${C.tips} 条 · 常态 → 弱信号 → CW / 数据 → 本地强干扰 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rcv-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-rcv-after-body">
      <div class="s9-rcv-after-cell">
        <div class="s9-rcv-after-head"><span class="s9-rcv-after-no s9-mono">01</span><span class="s9-rcv-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-rcv-after-figure"><span class="s9-rcv-after-num s9-mono">${C.quiz}</span><span class="s9-rcv-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /receiver → 设备 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-rcv-after-cell">
        <div class="s9-rcv-after-head"><span class="s9-rcv-after-no s9-mono">02</span><span class="s9-rcv-after-flag s9-mono">静态登记</span></div>
        <div class="s9-rcv-after-figure"><span class="s9-rcv-after-num s9-mono">${C.related}</span><span class="s9-rcv-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-rcv-after-topics">${S9.RCV_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-rcv-after-cell">
        <div class="s9-rcv-after-head"><span class="s9-rcv-after-no s9-mono">03</span><span class="s9-rcv-after-flag s9-mono">未挂载</span></div>
        <div class="s9-rcv-after-figure"><span class="s9-rcv-after-num s9-mono">—</span><span class="s9-rcv-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">ReceiverPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-rcv-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-rcv-after', attrs: `aria-labelledby="rcv-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.RCV_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 项指标', '6 张指标牌全部上页；A 组 3 / B 组 3', '单测钉住'],
    ['7 条噪声基础', '7 条链式行全部上页；顺序照 core', '单测钉住'],
    ['4 条改善要点', '4 张场景卡全部上页', '原文照录'],
    ['36 段原文', '6 × 3 + 7 × 2 + 4，全部上页', '原文照录'],
    ['A / B 分组', '3 核心 + 3 失真与假响应；只按原文归', '呈现派生'],
    ['页头信号窗口', '上端 P1dB / IP3，下端噪底 / MDS；只画相对位置', '示意样本'],
    ['6 张关系小图', '门限 / 通带 / 两端 / 1:3 / 强邻道 / 镜像', '示意样本'],
    ['7 个链标签', '物理极限 → 级联计算；只作读法', '呈现派生'],
    ['3 条 ƒ 公式', 'N3 / N6 / N7；**噪声底** 保留字面星号', '原文照录'],
    ['页尾自测', '/receiver → 设备，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'ReceiverPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', `${C.search} 条：6 指标 + 7 噪声 + 4 要点`, '外壳能力'],
    ['译文缺失', '36 段均有 en / es；术语与单位缩写按原文', '译文层'],
    ['窄屏', '单列重排，小图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：6 项指标、7 条噪声基础与 4 条要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-rcv-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-rcv-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-rcv-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-rcv-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rcv-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 信号窗口；读数 4 格；01 指标牌 3 列 × 2 组；02 噪声链单列；03 调整台 2 × 2；04 页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，信号窗口整宽（≤ 460px）；读数 4 格（≤720 转 2×2）；01 指标牌 2 列（≤720 单列）；02 噪声链单列；03 调整台 2 列（≤900 单列）；04 页尾三格（≤900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 / 03 / 04 全部单列；信号窗口与六张小图按容器缩放，长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 36 段原文；窗口、指标牌与调整卡按容器缩放，页面无横向滚动。')}
    </div>
    <div class="s9-rcv-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-rcv-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rcv-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名 read', 'shell.json · knowledge.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('指标'), `${C.metrics} 行 × 3 字段：指标 / 含义 / 决定因素（逐字）`, 'ham_web_core::receiver::RECEIVER_METRICS', F.badge('静态数据', 'accent')],
          [F.mono('噪声基础'), `${C.noise} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::receiver::NOISE_BASICS', F.badge('静态数据', 'accent')],
          [F.mono('改善要点'), `${C.tips} 条（逐字）`, 'ham_web_core::receiver::RECEIVER_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '指标 / 含义 / 决定因素 / 噪声与灵敏度基础 / 改善接收的要点', 'data/i18n/{zh,en,es}/knowledge.json', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.metrics} 项 · ${C.noise} 条 · ${C.tips} 条 · ${C.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('A / B 分组'), `${C.core} 核心三项 + ${C.spur} 失真与假响应`, '设计板派生 · 第一条要点点名的三项 / 其余三项', F.badge('派生')],
          [F.mono('信号窗口'), '上端 1dB 压缩点 / 三阶截点；下端 噪底 / MDS；中间 动态范围', '本页按原文摘词画电平上下限', F.badge('示意样本')],
          [F.mono('关系小图'), `${C.figures} 张：门限 / 通带 / 两端 / 1:3 / 强邻道 / 镜像`, '只画关系，不标频率、电平与读数', F.badge('示意样本')],
          [F.mono('噪声链标签'), `${C.noise} 个：物理极限 → 器件 → 门限 → 带宽 → 典型值 → 等效 → 级联`, 'NOISE_BASICS 原文顺序 + 摘词', F.badge('呈现派生')],
          [F.mono('改善场景'), `${C.tips} 条：常态 / 弱信号 / CW·数据 / 本地强干扰`, 'RECEIVER_TIPS 原文摘词', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/receiver → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：收发信机 · 滤波器与双工器 · SDR`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：6 指标 + 7 噪声 + 4 要点`, 'core::search::triples / pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.segments} 段正文经 kt_tracked 挂知识库词典（en / es）；标题 / 副标题与三段区块标题走 t()`, 'data/knowledge-i18n/{en,es}/receiver.json（36 键）', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（receiver_data_populated 断言：指标 ≥ 4 / 噪声非空 / 要点非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('溯源'), 'ReceiverPage 未挂 ProvenanceNote', 'receiver.rs', F.badge('缺席')],
          [F.mono('未渲染常量'), 'receiver.rs 只有这三组常量，全部上页；无隐藏条目', '本板不引入额外数据', F.badge('边界')],
          [F.mono('工具边界'), '整机架构 / 器件 / SDR 属于 /transceiver /filters /sdr', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.metrics} × 3 + ${C.noise} × 2 + ${C.tips} = ${C.segments}；${C.unique} 个唯一字符串。信号窗口、A / B 分组、噪声链、场景、动作与关系小图都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（METRIC PLATES / NOISE CHAIN / RX ADJUST）是设计标注，不是产品译文。')}
  `, { className: 's9-rcv-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题，直接进三列表', '页头身份 + **信号窗口** + 4 项读数 + 三步读法'],
    ['结构', '指标表 → 噪声定义 → 要点清单', '**01 指标牌**（A 核心 / B 失真）→ **02 噪声链** → **03 接收调整** → 04 页尾'],
    ['指标', '6 行三列表，长句挤在单元格', '**6 张指标牌**：序号 / 名称 / 含义 / 决定因素 / 关系小图'],
    ['分组', '无分组，6 行同权', '**3 核心 + 3 失真与假响应**，两段组头'],
    ['噪声', '7 条两列定义列表，公式夹在段落里', '**7 条链式行**：N1–N7 / 术语 / 说明 / 语义标签 / ƒ 公式标记'],
    ['改善', '4 条 bullet 同权重', '**4 张场景卡**：场景 / 动作 / 代价或目的 / 原句'],
    ['页尾', '自测 + 相关主题', '位置与行为不变，补「溯源未挂载」说明'],
    ['手机', '表 min-w 640px，390 下横向滚 300px', '单列卡片；窗口与小图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页表格与定义列表', '接收机测试台：电平窗口 / 指标牌 / 噪声链 / 调整流程'],
    ['能力', '36 段原文', '**一条不多**：无搜索 / 筛选 / 详情 / 收藏 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-rcv-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-receiver-specs-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-rcv-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rcv-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 信号窗口 + 读法）→ 4 项读数 → 01 指标牌 → 02 噪声链 → 03 接收调整 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.metrics} 项 × 3 字段 + ${C.noise} 条 × 2 字段 + ${C.tips} 条要点 + 信号窗口 + 6 张关系小图；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/transceiver 收发信机；/filters 滤波器与双工器；/sdr 软件定义无线电；/noise 接收环境与噪声；/meters 测量仪表。'],
          ['覆盖路由', '/receiver · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rcv-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · RX BENCH', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rcv-page">
    ${head}
    ${readout}
    ${specs}
    ${noise}
    ${adjust}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
