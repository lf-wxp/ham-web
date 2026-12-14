/* S9 CONSOLE · s9/src/pages/pg_antenna_theory.js · 天线理论（/antenna-theory）页面级板
   功能基线：crates/app/src/pages/antenna_theory.rs
   + crates/core/src/antenna_theory.rs::{THEORY_SECTIONS, NEAR_FAR, Q_BANDWIDTH, G_T, MUTUAL_COUPLING}
   + 路由外壳追加的「相关主题」4 条（related::RELATED）；本路由不在 topic_quiz::TOPIC_TOPS，没有自测块。
   版面：页头（身份 + 理论台四量表 + 四步读法）→ 01 近场 / 远场边界
        → 02 天线 Q 与带宽 → 03 噪声温度与 G/T → 04 互耦
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   4 节标题、11 条公式（名称 / Unicode 表达式 / TeX / 说明）都是 core 的逐字快照；
   四台仪器、读法键与四步读法只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-antenna-theory-page-redesign.md。 */

/* crates/core/src/antenna_theory.rs::THEORY_SECTIONS（4 节 / 11 条，名称 / 表达式 / TeX / 说明逐字照录）。
   read 只摘原文里的词与数字；inst 是本节仪器的标题与读数标签，glyph 是页头理论台的小字形。 */
S9.ATH_SECTIONS = [
  {
    no: '01',
    key: 'range',
    title: '近场 / 远场边界',
    en: 'NEAR–FAR',
    tone: 'accent',
    readLabel: '在哪测',
    bench: 'r = 2D²/λ',
    inst: { head: '距离轴 / RANGE', flag: '2 BOUNDARIES' },
    reads: [
      ['近侧', '储能场占主导'],
      ['远侧', '方向图 / 增益'],
    ],
    note: '示意：一条距离轴上的两条边界；轴的间距不代表真实比例，读数以原文为准。',
    rows: [
      {
        id: 'F1',
        name: '远场边界（夫琅禾费距离）',
        expr: 'r = 2D² / λ',
        tex: String.raw`r = \frac{2D^2}{\lambda}`,
        desc: 'D 为天线最大尺寸，λ 为波长。超过这个距离才谈得上方向图与增益；天线越大、频率越高，远场越远。',
        read: '天线越大、频率越高，远场越远',
        kind: 'formula',
      },
      {
        id: 'F2',
        name: '电抗近场边界',
        expr: 'r = λ / 2π',
        tex: String.raw`r = \frac{\lambda}{2\pi}`,
        desc: '更近的距离内储能场占主导，测量与辐射模式都失真 —— 场地测量要在这条线之外。',
        read: '场地测量要在这条线之外',
        kind: 'formula',
      },
      {
        id: 'F3',
        name: '实例 · 2m 波段八木',
        expr: 'D ≈ λ → r ≈ 2λ ≈ 4 m',
        tex: String.raw`D \approx \lambda \Rightarrow r \approx 2\lambda \approx 4\,\mathrm{m}`,
        desc: '2m 波段一根约 2 米的八木（D≈λ），远场只有 4 米左右；同样 D≈λ 的八木搬到 20m 波段（λ=20m，天线约 20 米长），远场要到 40m。',
        read: '2m → 4 m · 20m → 40 m',
        kind: 'example',
        cmp: [
          ['2m 波段', 'D ≈ λ · 天线约 2 米', 'r ≈ 4 m'],
          ['20m 波段', 'λ = 20 m · 天线约 20 米', 'r ≈ 40 m'],
        ],
      },
    ],
  },
  {
    no: '02',
    key: 'q',
    title: '天线 Q 与带宽',
    en: 'Q & BANDWIDTH',
    tone: 'blue',
    readLabel: '有多宽',
    bench: 'BW ≈ f₀/Q',
    inst: { head: '谐振峰 / RESONANCE', flag: 'SAME f₀' },
    reads: [
      ['Q 越高', '谐振越尖锐'],
      ['带宽', '与 Q 成反比'],
    ],
    note: '示意：同一个 f₀ 上的两条响应曲线，只表达「Q 越高越尖锐」；不是实测曲线或读数。',
    rows: [
      {
        id: 'F4',
        name: 'Q 的定义',
        expr: 'Q = 2π · 储能 / 每周损耗',
        tex: String.raw`Q = \frac{2\pi W_s}{W_l}`,
        desc: '天线与匹配电路的「尖锐程度」：Q 越高，谐振越尖锐。',
        read: 'Q 越高，谐振越尖锐',
        kind: 'formula',
      },
      {
        id: 'F5',
        name: '带宽与 Q',
        expr: 'BW ≈ f₀ / Q',
        tex: String.raw`\mathrm{BW} \approx \frac{f_0}{Q}`,
        desc: '带宽与 Q 成反比：谐振点相同，Q 翻倍则带宽减半。电小天线（短于 λ/10）天然高 Q、窄带。',
        read: 'Q 翻倍则带宽减半 · 短于 λ/10 天然高 Q',
        kind: 'formula',
      },
      {
        id: 'F6',
        name: '实例 · 磁环小环',
        expr: 'Q ≈ 100 → BW ≈ 1%',
        tex: String.raw`Q \approx 100 \Rightarrow \mathrm{BW} \approx 1\%`,
        desc: '7 MHz 谐振的小环天线带宽只有几十 kHz —— 这就是小环「换频段要重调」的数学原因。',
        read: '带宽只有几十 kHz',
        kind: 'example',
        cmp: [
          ['7 MHz 谐振', 'Q ≈ 100', 'BW ≈ 1%'],
          ['小环', '换频段要重调', '几十 kHz'],
        ],
      },
    ],
  },
  {
    no: '03',
    key: 'noise',
    title: '噪声温度与 G/T',
    en: 'NOISE & G/T',
    tone: 'green',
    readLabel: '多弱能收',
    bench: 'G/T',
    inst: { head: '噪声温度 / NOISE', flag: 'T sys' },
    reads: [
      ['天线', '冷空：几十 K'],
      ['指向', '地面 / 热源：接近室温'],
    ],
    note: '示意：天线温度随指向在「几十 K」与「接近室温」之间移动，接收机噪声叠加在上面；不是读数。',
    rows: [
      {
        id: 'F7',
        name: '噪声温度',
        expr: 'T = 噪声功率 / (k·B)',
        tex: String.raw`T = \frac{P_n}{k\,B}`,
        desc: '把噪声功率折算成等效温度：室温约 290 K，对应约 −174 dBm/Hz 的热噪声底（kTB 取 1 Hz）。',
        read: '290 K ≈ −174 dBm/Hz',
        kind: 'formula',
      },
      {
        id: 'F8',
        name: '系统噪声温度',
        expr: 'T系统 = T天线 + T接收机',
        tex: String.raw`T_\mathrm{sys} = T_\mathrm{ant} + T_\mathrm{rx}`,
        desc: '天线指向冷空时 T天线 很低（几十 K），指向地面/热源时接近室温。',
        read: '冷空几十 K · 地面接近室温',
        kind: 'formula',
      },
      {
        id: 'F9',
        name: '品质因数 G/T',
        expr: 'G/T = G(dBi) − 10·lg(T/K)',
        tex: String.raw`G/T = G_{\mathrm{dBi}} - 10\lg(T)`,
        desc: '弱信号（卫星 / EME）看的是增益与噪声的比：增益高但噪声大，弱信号照样出不来。',
        read: '弱信号看增益与噪声的比',
        kind: 'formula',
      },
    ],
  },
  {
    no: '04',
    key: 'coupling',
    title: '互耦',
    en: 'MUTUAL COUPLING',
    tone: 'gold',
    readLabel: '隔多远',
    bench: 'd ≥ λ/2',
    inst: { head: '单元间距 / SPACING', flag: 'd ≥ λ/2' },
    reads: [
      ['太近', '输入阻抗漂移 · 方向图畸变'],
      ['起步', '间距 ≥ λ/2'],
    ],
    note: '示意：两根天线与它们的间距；d ≥ λ/2 是起步间距，阵列的单元间距正是有意利用互耦来成形。',
    rows: [
      {
        id: 'F10',
        name: '互耦是什么',
        expr: 'Z₁ = Z₁₁ + Z₁₂ · I₂ / I₁',
        tex: String.raw`Z_1 = Z_{11} + Z_{12}\frac{I_2}{I_1}`,
        desc: '两根天线靠得太近会互相「看得到」：输入阻抗漂移、方向图畸变、谐振点移动。',
        read: '靠太近会互相「看得到」',
        kind: 'formula',
      },
      {
        id: 'F11',
        name: '工程惯例',
        expr: '间距 ≥ λ/2 起步',
        tex: String.raw`d \gtrsim \lambda/2`,
        desc: '多单元阵列与多天线架设的起步间距；阵列天线的单元间距正是有意利用互耦来成形。',
        read: 'd ≥ λ/2',
        kind: 'formula',
      },
    ],
  },
];

/* core::related::RELATED['/antenna-theory'] 的四条目标（顺序即外壳展示顺序）。 */
S9.ATH_RELATED = [
  { name: '天线型式', route: '/antennas' },
  { name: '馈线', route: '/feedline' },
  { name: '天线建模', route: '/antenna-modeling' },
  { name: '测量实验室', route: '/measurement-lab' },
];

/* 本路由不在 topic_quiz::TOPIC_TOPS：页尾只有相关主题，没有自测块。 */
S9.ATH_QUIZ = 0;

S9.ATH_COUNT = {
  sections: S9.ATH_SECTIONS.length,
  rows: S9.ATH_SECTIONS.reduce((n, s) => n + s.rows.length, 0),
  examples: S9.ATH_SECTIONS.reduce((n, s) => n + s.rows.filter(r => r.kind === 'example').length, 0),
  related: S9.ATH_RELATED.length,
  search: 1 + S9.ATH_SECTIONS.reduce((n, s) => n + s.rows.length, 0),
  i18n: 33,
  quiz: S9.ATH_QUIZ,
};

/* 页头理论台的小字形：四种量各一枚，只表达关系（轴 / 峰 / 温度 / 间距）。 */
S9.athGlyph = (kind) => {
  if (kind === 'range') {
    return `<svg class="s9-ath-bench-svg" viewBox="0 0 40 24" fill="none" aria-hidden="true">
      <path class="s9-ath-bench-axis" d="M4 16h32"></path>
      <path class="s9-ath-bench-mark" d="M14 7v12M26 7v12"></path>
    </svg>`;
  }
  if (kind === 'q') {
    return `<svg class="s9-ath-bench-svg" viewBox="0 0 40 24" fill="none" aria-hidden="true">
      <path class="s9-ath-bench-line" d="M4 19h32"></path>
      <path class="s9-ath-bench-peak" d="M8 19L18 7l4 12L30 19"></path>
    </svg>`;
  }
  if (kind === 'noise') {
    return `<svg class="s9-ath-bench-svg" viewBox="0 0 40 24" fill="none" aria-hidden="true">
      <path class="s9-ath-bench-axis" d="M8 4v16"></path>
      <path class="s9-ath-bench-mark" d="M5 8h6M5 16h6"></path>
      <path class="s9-ath-bench-peak" d="M18 19h18"></path>
      <path class="s9-ath-bench-line" d="M18 13h12"></path>
    </svg>`;
  }
  return `<svg class="s9-ath-bench-svg" viewBox="0 0 40 24" fill="none" aria-hidden="true">
    <path class="s9-ath-bench-mark" d="M12 5v14M28 5v14"></path>
    <path class="s9-ath-bench-axis" d="M12 19h16"></path>
    <path class="s9-ath-bench-line" d="M8 12h8M24 12h8"></path>
  </svg>`;
};

/* 01 距离轴：0 → r = λ/2π → r = 2D²/λ，只画两条边界；间距不代表真实比例。 */
S9.athRange = () => `<svg class="s9-ath-inst-svg" viewBox="0 0 300 132" fill="none" aria-hidden="true">
  <path class="s9-ath-r-band s9-ath-r-band-near" d="M18 86h84"></path>
  <path class="s9-ath-r-band" d="M96 86h100"></path>
  <path class="s9-ath-r-band s9-ath-r-band-far" d="M196 86h86"></path>
  <path class="s9-ath-r-axis" d="M18 86h256"></path>
  <path class="s9-ath-r-head" d="M274 86l-7-3M274 86l-7 3"></path>
  <path class="s9-ath-r-mark" d="M102 38v48M196 38v48"></path>
  <circle class="s9-ath-r-dot" cx="102" cy="38" r="2.2"></circle>
  <circle class="s9-ath-r-dot" cx="196" cy="38" r="2.2"></circle>
  <text class="s9-ath-r-lab" x="102" y="28" text-anchor="middle">r = λ/2π</text>
  <text class="s9-ath-r-lab" x="196" y="28" text-anchor="middle">r = 2D²/λ</text>
  <text class="s9-ath-r-near" x="14" y="100">0</text>
  <path class="s9-ath-r-ant" d="M34 56v30M34 70l-9-9M34 70l9-9"></path>
</svg>`;

/* 02 谐振峰：同一个 f₀ 上的高 Q / 低 Q 两条曲线。 */
S9.athQ = () => `<svg class="s9-ath-inst-svg" viewBox="0 0 300 132" fill="none" aria-hidden="true">
  <path class="s9-ath-q-base" d="M18 104h264"></path>
  <path class="s9-ath-q-f0" d="M150 24v80"></path>
  <path class="s9-ath-q-broad" d="M24 104C80 104 106 30 150 30s70 74 126 74"></path>
  <path class="s9-ath-q-sharp" d="M24 104C118 104 140 30 150 30s38 74 126 74"></path>
  <text class="s9-ath-q-lab" x="150" y="18" text-anchor="middle">f₀</text>
  <path class="s9-ath-q-bw s9-ath-q-bw-sharp" d="M140 112h20"></path>
  <path class="s9-ath-q-bw s9-ath-q-bw-broad" d="M112 120h76"></path>
</svg>`;

/* 03 噪声温度：竖直温标（冷空 → 室温）+ T天线 / T接收机 / T系统 叠条。 */
S9.athNoise = () => `<svg class="s9-ath-inst-svg" viewBox="0 0 300 132" fill="none" aria-hidden="true">
  <path class="s9-ath-n-scale" d="M48 22v88"></path>
  <path class="s9-ath-n-tick" d="M44 26h8M44 66h8M44 106h8"></path>
  <text class="s9-ath-n-lab" x="58" y="30">290 K</text>
  <text class="s9-ath-n-lab" x="58" y="110">K</text>
  <path class="s9-ath-n-bar" d="M140 46h96v20h-96z"></path>
  <path class="s9-ath-n-bar-k" d="M140 46h64v20h-64z"></path>
  <path class="s9-ath-n-bar-r" d="M204 46h32v20h-32z"></path>
  <path class="s9-ath-n-bracket" d="M140 78v6h96v-6"></path>
  <text class="s9-ath-n-lab" x="140" y="40">T ant</text>
  <text class="s9-ath-n-lab" x="212" y="40">T rx</text>
  <text class="s9-ath-n-lab" x="140" y="98">T sys</text>
</svg>`;

/* 04 互耦：两根天线 + 间距 d + 两条互耦弧。 */
S9.athCoupling = () => `<svg class="s9-ath-inst-svg" viewBox="0 0 300 132" fill="none" aria-hidden="true">
  <path class="s9-ath-c-ant" d="M92 34v60M208 34v60"></path>
  <path class="s9-ath-c-arm" d="M76 64h32M192 64h32"></path>
  <path class="s9-ath-c-arc" d="M110 46c22 10 58 10 80 0"></path>
  <path class="s9-ath-c-arc" d="M110 82c22-10 58-10 80 0"></path>
  <path class="s9-ath-c-head" d="M186 44l6 2-2 6M186 84l6-2-2-6"></path>
  <text class="s9-ath-c-lab" x="150" y="30" text-anchor="middle">Z12</text>
  <path class="s9-ath-c-dim" d="M92 106h116M92 102v8M208 102v8"></path>
  <text class="s9-ath-c-lab" x="150" y="122" text-anchor="middle">d</text>
  <text class="s9-ath-c-num" x="92" y="28" text-anchor="middle">1</text>
  <text class="s9-ath-c-num" x="208" y="28" text-anchor="middle">2</text>
</svg>`;

S9.athRow = (f) => `<li class="s9-ath-row" data-kind="${f.kind}" data-id="${f.id}">
  <span class="s9-ath-row-no s9-mono">${escText(f.id)}</span>
  <div class="s9-ath-row-main">
    <div class="s9-ath-row-top">
      <span class="s9-ath-row-name">${escText(f.name)}</span>
      <span class="s9-ath-row-kind s9-mono">${f.kind === 'example' ? 'EXAMPLE' : 'FORMULA'}</span>
    </div>
    <div class="s9-ath-expr s9-mono" data-tex="${escText(f.tex)}">${escText(f.expr)}</div>
    <div class="s9-ath-tex s9-mono" aria-hidden="true">${escText(f.tex)}</div>
    <p>${escText(f.desc)}</p>
    ${f.cmp ? `<div class="s9-ath-cmp">${f.cmp.map(([band, meta, val]) => `<span class="s9-ath-cmp-item">
      <b class="s9-mono">${escText(band)}</b>
      <i>${escText(meta)}</i>
      <em class="s9-mono">${escText(val)}</em>
    </span>`).join('')}</div>` : ''}
  </div>
  <span class="s9-ath-row-read s9-mono">${escText(f.read)}</span>
</li>`;

S9.athSection = (s, i) => `${F.panel('', '', `
  <h3 class="s9-sr-only" id="ath-h-${s.key}">${escText(s.title)}：${s.rows.length} 条</h3>
  <div class="s9-ath-body">
    <div class="s9-ath-inst">
      <div class="s9-ath-inst-head"><span>${escText(s.inst.head)}</span><span class="s9-mono">${escText(s.inst.flag)}</span></div>
      <div class="s9-ath-inst-figure">${i === 0 ? S9.athRange() : i === 1 ? S9.athQ() : i === 2 ? S9.athNoise() : S9.athCoupling()}</div>
      <div class="s9-ath-inst-read" role="list" aria-label="${escText(s.title)}要点">
        ${s.reads.map(([k, v]) => `<span role="listitem"><i>${escText(k)}</i><b>${escText(v)}</b></span>`).join('')}
      </div>
      <p class="s9-ath-inst-note">${escText(s.note)}</p>
    </div>
    <ol class="s9-ath-rows">${s.rows.map(S9.athRow).join('')}</ol>
  </div>
  <div class="s9-ath-foot">${F.note(`本块 ${s.rows.length} 条与本页小节「${s.title}」逐字照录 core；右侧读法键只摘本块正文里的词与数字。`)}</div>
`, { className: 's9-ath-sec', attrs: `data-tone="${s.tone}" aria-labelledby="ath-h-${s.key}" ${S9.attrI(i + 1)}`, rawBody: true, tag: 'section', head: F.panelHead(
    `${s.no} ${s.title} / ${s.en}`,
    `${s.rows.length} 条 · ${s.rows.filter(r => r.kind === 'example').length ? '含实例' : '公式'} · 原文照录`,
  ) })}`;

S9.B.pg_antenna_theory = () => {
  const C = S9.ATH_COUNT;
  const contract = S9.routeDataContract('/antenna-theory', 'antennas');

  /* ---------- 页头 ---------- */
  const benchRow = (s) => `<span class="s9-ath-bench-row" data-tone="${s.tone}">
    <span class="s9-ath-bench-glyph">${S9.athGlyph(s.key)}</span>
    <span class="s9-ath-bench-no s9-mono">${escText(s.no)}</span>
    <span class="s9-ath-bench-name">${escText(s.readLabel)}</span>
    <span class="s9-ath-bench-val s9-mono">${escText(s.bench)}</span>
  </span>`;

  const head = `<div class="s9-ath-head" ${S9.attrI(1)}>
    <div class="s9-ath-head-main">
      <span class="s9-ath-kicker s9-mono">ANTENNAS / ANTENNA THEORY</span>
      <div class="s9-ath-title-row">
        <h2 class="s9-h s9-ath-title">天线理论</h2>
        <span class="s9-ath-title-en s9-mono">ANTENNA THEORY</span>
        <span class="s9-ath-count s9-mono">${C.sections} 小节 · ${C.rows} 公式 · ${C.examples} 个实例</span>
      </div>
      <p class="s9-ath-sub">近远场边界 · Q 与带宽 · 噪声温度与 G/T · 互耦</p>
      <p class="s9-ath-intro">只做静态速查：四个量各给一条公式与一句原文——在哪测（远场边界 r = 2D²/λ）、有多宽（BW ≈ f₀/Q）、多弱能收（G/T）、隔多远（d ≥ λ/2）。天线型式、匹配与馈线、天线建模、测量实验室分别属于 /antennas、/feedline、/antenna-modeling、/measurement-lab；页尾「相关主题」由路由外壳追加，本页没有自测块。</p>
      <div class="s9-ath-readpath" role="list" aria-label="本页四步读法">
        <span class="s9-ath-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        ${S9.ATH_SECTIONS.map(s => `<span role="listitem" data-tone="${s.tone}"><b class="s9-mono">${escText(s.no)}</b>${escText(s.readLabel)}</span>`).join('')}
      </div>
    </div>
    <div class="s9-ath-head-side">
      <div class="s9-ath-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('KATEX · 按需')}</div>
      <div class="s9-ath-bench">
        <div class="s9-ath-bench-head"><span>理论台 / THEORY BENCH</span><span class="s9-mono">4 QUANTITIES</span></div>
        <div class="s9-ath-bench-rows">${S9.ATH_SECTIONS.map(benchRow).join('')}</div>
        <div class="s9-ath-bench-lite" role="group" aria-label="四个量速览">
          ${S9.ATH_SECTIONS.map(s => `<span data-tone="${s.tone}"><b>${escText(s.readLabel)}</b><i class="s9-mono">${escText(s.bench)}</i></span>`).join('')}
        </div>
        <p class="s9-ath-bench-note">示意：四种量的关系图，不是计算器或读数；公式与原文在 01–04。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-ath-after-body">
      <div class="s9-ath-after-cell">
        <div class="s9-ath-after-head">
          <span class="s9-ath-after-no s9-mono">01</span>
          <span class="s9-ath-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-ath-after-figure"><span class="s9-ath-after-num s9-mono">${C.related}</span><span class="s9-ath-after-unit s9-mono">条</span></div>
        <h3>相关主题</h3>
        <div class="s9-ath-topics">${S9.ATH_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">四条由 core::related::RELATED 登记：天线型式 / 馈线 / 天线建模 / 测量实验室；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-ath-after-cell">
        <div class="s9-ath-after-head">
          <span class="s9-ath-after-no s9-mono">02</span>
          <span class="s9-ath-after-flag s9-mono">不出现</span>
        </div>
        <div class="s9-ath-after-figure"><span class="s9-ath-after-num s9-mono">${C.quiz}</span><span class="s9-ath-after-unit s9-mono">题</span></div>
        <h3>自测</h3>
        <p class="s9-note">/antenna-theory 不在 topic_quiz::TOPIC_TOPS：本页不出现「自测 3 题」块。这不是设计省略，而是与相关主题一起如实标出外壳在本路由的实际行为。</p>
      </div>
    </div>
    <div class="s9-ath-after-foot">${F.note('页尾两块由 main_content.rs 追加，不属于本页数据契约；本板不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-ath-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-ath-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ath-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ath-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ath-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 340px 理论台；四节都是「左仪器 300px + 右公式行」；行内三列（编号 / 正文 / 读法键）；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排、理论台整宽（≤460）；四节改单列：仪器在上、公式行在下；读法键仍右对齐。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '理论台收成 2 × 2 读数；标题 24px；公式行的读法键落到正文下方；页尾纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳追加', '相关主题 4 条出现；自测块不出现（本路由不在 TOPIC_TOPS）。', 'after')}
    </div>
    <div class="s9-ath-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-ath-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ath-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('四个小节'), `${C.sections} 条：近场 / 远场边界 · 天线 Q 与带宽 · 噪声温度与 G/T · 互耦`, 'ham_web_core::antenna_theory::THEORY_SECTIONS', F.badge('静态数据', 'accent')],
          [F.mono('公式条目'), `${C.rows} 条：名称 / Unicode 表达式 / TeX 源 / 说明`, 'THEORY_SECTIONS 的 (title, formulas)', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${C.sections} 小节 · ${C.rows} 公式 · ${C.examples} 个实例`, '设计板派生 · 真实集合长度', F.badge('派生')],
          [F.mono('读法键'), '天线越大、频率越高，远场越远 / 场地测量要在这条线之外 / 2m → 4 m · 20m → 40 m / Q 翻倍则带宽减半 / 带宽只有几十 kHz / 290 K ≈ −174 dBm/Hz / 冷空几十 K · 地面接近室温 / 弱信号看增益与噪声的比 / 靠太近会互相「看得到」 / d ≥ λ/2', '设计板派生 · 只取原文词与数字', F.badge('派生')],
          [F.mono('四台仪器'), '距离轴 / 谐振双峰 / 噪声温度条 / 单元间距', '设计板绘制 · 非读数或实测曲线', F.badge('示意样本')],
          [F.mono('KaTeX'), `${C.rows} / ${C.rows} 条带 data-tex；可用时按需注入渲染，不可用回退 Unicode 表达式`, 'index.html 按需注入 + public/vendor/katex', F.badge('浏览器能力')],
          [F.mono('站内搜索'), `${C.search} 条：页面入口 + ${C.rows} 条公式名`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 组键：4 节标题 + ${C.rows} 条名称 + 含中文的表达式 + ${C.rows} 条说明`, 'data/knowledge-i18n/{en,es}/antenna_theory.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测 all_sections_are_populated_and_well_formed）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('页尾相关主题'), `${C.related} 条：天线型式 · 馈线 · 天线建模 · 测量实验室`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('页尾自测'), '不出现：本路由不在 topic_quiz::TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS', F.badge('空集')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`四台仪器、读法键与四步读法都是版式层：core 只有 ${C.sections} 节 ${C.rows} 条公式；派生层不改写任何读数，TeX 源与 Unicode 表达式是同一公式的两种写法。`)}
    ${F.note('页尾相关主题 / 自测由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块的英文小标（NEAR–FAR / Q & BANDWIDTH / NOISE & G/T / MUTUAL COUPLING）是设计标注，不是产品译文。')}
  `, { className: 's9-ath-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ath-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 仪器）→ 01–04 每节「仪器 + 公式行」→ 页尾位置 → 版式 / 契约 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.sections} 节 + ${C.rows} 条公式（含 ${C.examples} 个实例）+ 4 台仪器；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/antennas 天线型式；/feedline 匹配与馈线；/antenna-array 天线阵列 / 相控阵；/polarization 天线极化；/antenna-modeling 天线建模。'],
          ['覆盖路由', '/antenna-theory · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ath-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 公式速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ath-page">
    ${head}
    ${S9.ATH_SECTIONS.map(S9.athSection).join('')}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
