/* S9 CONSOLE · s9/src/pages/pg_transceiver.js · 收发信机（/transceiver）页面级板
   功能基线：crates/app/src/pages/transceiver.rs
   + crates/core/src/receiver.rs::RECEIVER_METRICS（6 行 × 3 字段：指标 / 含义 / 影响）
   + crates/core/src/transceiver.rs::{TRANSCEIVER_CONCEPTS（4 条：术语 / 说明）, BUYING_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/transceiver → 设备）与「相关主题」4 条。
   版面：页头（身份 + 双链仪）→ 4 项读数
        → 01 接收指标（6 张行卡，动态范围 / IP3 各一张关系图）
        → 02 概念落点（C1–C4）→ 03 选购（4 张决策卡）→ 04 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   30 段原文（6 × 3 + 4 × 2 + 4）都是 core 的逐字快照；双链仪、C1–C4 落点、
   两张关系图、决策短名与关键行只服务扫读。页面没有输入、判分、筛选、
   详情、计算或存储。真实口径与差异见
   docs/design/modern/s9-transceiver-page-redesign.md。 */

/* 接收机指标：全部属 RX 侧，统一用蓝色；顺序照 core 行序，不重排。 */
S9.TRX_METRICS = [
  {
    no: '01',
    id: 'sens',
    name: '灵敏度',
    en: 'SENSITIVITY',
    tone: 'blue',
    meaning: '能接收的最弱信号电平（dBm / μV）',
    effect: '由噪声系数与带宽共同决定，数值越小越灵敏。',
  },
  {
    no: '02',
    id: 'sel',
    name: '选择性',
    en: 'SELECTIVITY',
    tone: 'blue',
    meaning: '区分相邻频率信号的能力',
    effect: '取决于中频滤波器带宽与矩形系数。',
  },
  {
    no: '03',
    id: 'dr',
    name: '动态范围',
    en: 'DYNAMIC RANGE',
    tone: 'blue',
    figure: 'range',
    meaning: '同时处理强信号与弱信号的能力',
    effect: '下端是噪底 / MDS，上端是 1dB 压缩点或三阶截点 —— 两者之差才是动态范围。阻塞动态范围 ≈ P1dB − MDS；双音无杂散动态范围 ≈ (2/3)·(IP3 − MDS)。只提 P1dB / IP3 会漏掉「收窄带宽、降低 NF 同样能提高动态范围」这一半。',
  },
  {
    no: '04',
    id: 'ip3',
    name: '三阶截点 IP3',
    en: 'THIRD-ORDER INTERCEPT',
    tone: 'blue',
    figure: 'slope',
    meaning: '衡量互调失真抑制能力',
    effect: 'IP3 越高，强信号下互调产物越小。输入每升高 1dB，三阶互调产物升高 3dB；由此得到 IIP3 ≈ Pin + IMD/2（IMD 为三阶产物相对单音的 dBc）。',
  },
  {
    no: '05',
    id: 'block',
    name: '阻塞',
    en: 'BLOCKING',
    tone: 'blue',
    meaning: '强邻道信号压制弱信号的现象',
    effect: '取决于前端滤波与 AGC 性能。',
  },
  {
    no: '06',
    id: 'image',
    name: '镜像抑制',
    en: 'IMAGE REJECTION',
    tone: 'blue',
    meaning: '抑制镜像频率假响应的能力',
    effect: '超外差指标，二次变频可明显改善。',
  },
];

/* 4 条概念：术语 / 说明逐字照录；lane、station、key 是版式落点。 */
S9.TRX_CONCEPTS = [
  {
    id: 'super',
    no: 'C1',
    term: '超外差',
    en: 'SUPERHETERODYNE',
    tone: 'blue',
    lane: 'RX',
    station: '混频 → 中频（IF）',
    key: '混频 → 固定中频',
    desc: '把接收信号与本振混频，变频到固定中频（IF）再处理，选择性高。',
  },
  {
    id: 'mirror',
    no: 'C2',
    term: '镜像频率',
    en: 'IMAGE FREQUENCY',
    tone: 'violet',
    lane: 'RX',
    station: '混频前的对称频率',
    key: '相差一个中频',
    desc: '与本振相差一个中频的对称频率，抑制不足会产生假响应。',
  },
  {
    id: 'pa',
    no: 'C3',
    term: '末级功放',
    en: 'FINAL AMPLIFIER',
    tone: 'accent',
    lane: 'TX',
    station: '发射链 · 末级',
    key: '决定输出功率',
    desc: '发射机的功率放大级，决定输出功率，需良好匹配天线。',
  },
  {
    id: 'swr',
    no: 'C4',
    term: '驻波保护',
    en: 'SWR PROTECTION',
    tone: 'green',
    lane: 'TX',
    station: '天线口 · 失配检测',
    key: '失配降功率',
    desc: '天线失配时自动降低功率，保护功放不被反射功率损坏。',
  },
];

/* 4 条选购要点：原句逐字照录；short / key / chips 是摘词。 */
S9.TRX_TIPS = [
  {
    no: '01',
    short: '用途',
    tone: 'blue',
    key: '本地 VHF/UHF · 远距离 DX HF',
    chips: ['本地通联', 'VHF / UHF', '远距离 DX', 'HF'],
    text: '按用途选择：本地通联选手台/车台（VHF/UHF），远距离 DX 选短波电台（HF）。',
  },
  {
    no: '02',
    short: '指标',
    tone: 'gold',
    key: '接收指标 > 发射功率',
    chips: ['灵敏度', '选择性', '动态范围', '发射功率'],
    text: '关注接收指标：灵敏度、选择性、动态范围比发射功率更重要。',
  },
  {
    no: '03',
    short: '扩展',
    tone: 'violet',
    key: '天调 · CAT/USB · SDR 频谱',
    chips: ['内置天调', 'CAT / USB', 'SDR 频谱显示'],
    text: '考虑扩展：内置天调、数字模式接口（CAT/USB）、SDR 频谱显示。',
  },
  {
    no: '04',
    short: '预算',
    tone: 'green',
    key: '天线与馈线优先',
    chips: ['天线', '馈线', '比电台更关键'],
    text: '预算内优先保证天线与馈线质量，天线系统往往比电台本身更关键。',
  },
];

/* core::related::RELATED['/transceiver'] 的四条目标（顺序即外壳展示顺序）。 */
S9.TRX_RELATED = [
  { name: '接收机指标', route: '/receiver' },
  { name: '功率放大器', route: '/amplifier' },
  { name: 'SDR', route: '/sdr' },
  { name: '设备评测与选购', route: '/gear' },
];

/* 双链仪：站名是设计标注，链位只表达 4 条概念落在哪一段。 */
S9.TRX_RX_NODES = [
  { kind: 'demod', label: '解调' },
  { kind: 'if', label: '中频' },
  { kind: 'mixer', label: '混频', concept: 'C1' },
  { kind: 'image', label: '镜像', concept: 'C2', dashed: true },
  { kind: 'frontend', label: '前端' },
];

S9.TRX_TX_NODES = [
  { kind: 'mic', label: '话筒' },
  { kind: 'driver', label: '驱动' },
  { kind: 'pa', label: '功放', concept: 'C3' },
  { kind: 'swr', label: '保护', concept: 'C4' },
];

S9.TRX_COUNT = {
  metrics: S9.TRX_METRICS.length,
  concepts: S9.TRX_CONCEPTS.length,
  tips: S9.TRX_TIPS.length,
  strings: S9.TRX_METRICS.length * 3 + S9.TRX_CONCEPTS.length * 2 + S9.TRX_TIPS.length,
  unique: new Set([
    ...S9.TRX_METRICS.flatMap(m => [m.name, m.meaning, m.effect]),
    ...S9.TRX_CONCEPTS.flatMap(c => [c.term, c.desc]),
    ...S9.TRX_TIPS.map(t => t.text),
  ]).size,
  rxNodes: S9.TRX_RX_NODES.length,
  txNodes: S9.TRX_TX_NODES.length,
  search: S9.TRX_CONCEPTS.length + S9.TRX_TIPS.length,
  quiz: 3,
  related: S9.TRX_RELATED.length,
  i18n: S9.TRX_METRICS.length * 3 + S9.TRX_CONCEPTS.length * 2 + S9.TRX_TIPS.length,
};

S9.TRX_TEXT = {
  kicker: 'EQUIPMENT / TRANSCEIVER',
  title: '收发信机',
  en: 'TRANSCEIVER',
  sub: '接收机指标 · 超外差架构 · 选购要点',
  spec: '01 接收指标 / RX SPECS',
  path: '02 概念落点 / CONCEPTS',
  buy: '03 选购 / BUYING',
  after: '04 页尾 / AFTER',
};

/* ---------- 站形小字：只画链路位置，不标频率与功率 ---------- */
S9.trxGlyph = (kind) => {
  const open = '<svg class="s9-trx-glyph" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    demod: '<rect x="3" y="5" width="18" height="10" rx="1.5"/><path d="M6 10c1-2 2-2 3 0s2 2 3 0 2-2 3 0 2 2 3 0"/>',
    if: '<rect x="2" y="5" width="20" height="10" rx="1.5"/><path d="M6 5v10M10 5v10M14 5v10M18 5v10"/>',
    mixer: '<circle cx="12" cy="10" r="6"/><path d="M9 7l6 6M15 7l-6 6"/>',
    image: '<path d="M3 10h4l3-5 3 5h7" stroke-dasharray="2 3"/><path d="M3 15h17" stroke-dasharray="2 3"/>',
    frontend: '<path d="M3 5h18M5 9h14M7 13h10M9 17h6"/>',
    mic: '<rect x="9" y="3" width="6" height="9" rx="3"/><path d="M6 10a6 6 0 0 0 12 0M12 16v3M8 19h8"/>',
    driver: '<path d="M4 4l12 6-12 6z"/>',
    pa: '<path d="M3 4l14 6-14 6z"/><path d="M19 5v10"/>',
    swr: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 10h10M12 6v8M7 16v3M17 16v3"/>',
    antenna: '<path d="M12 3v14"/><path d="M6 8l6-5 6 5"/><path d="M8 19h8"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 双链仪 ---------- */
S9.trxNode = (n) => `<span class="s9-trx-node" data-kind="${n.kind}"${n.concept ? ` data-concept="${n.concept}"` : ''}${n.dashed ? ' data-dashed="1"' : ''}>
  ${S9.trxGlyph(n.kind)}
  <em>${escText(n.label)}</em>
  ${n.concept ? `<b class="s9-mono" aria-hidden="true">${n.concept}</b>` : ''}
</span>`;

S9.trxRig = () => `<div class="s9-trx-rig" role="group" aria-label="收发双链示意：接收链五站、发射链四站、共用天线；C1 至 C4 是四条核心概念的落点">
  <div class="s9-trx-rig-head"><span>收发双链 / DUAL CHAIN</span><span class="s9-mono">RX ${S9.TRX_COUNT.rxNodes} · TX ${S9.TRX_COUNT.txNodes}</span></div>
  <div class="s9-trx-rig-body">
    <div class="s9-trx-rig-lane" data-lane="rx">
      <span class="s9-trx-rig-tag"><b class="s9-mono">RX</b>接收</span>
      <div class="s9-trx-rig-nodes">${S9.TRX_RX_NODES.map(S9.trxNode).join('')}</div>
    </div>
    <div class="s9-trx-rig-lane" data-lane="tx">
      <span class="s9-trx-rig-tag"><b class="s9-mono">TX</b>发射</span>
      <div class="s9-trx-rig-nodes">${S9.TRX_TX_NODES.map(S9.trxNode).join('')}</div>
    </div>
    <div class="s9-trx-rig-antenna">
      ${S9.trxGlyph('antenna')}
      <em>天线</em>
      <i>收发共用</i>
    </div>
  </div>
  <p class="s9-trx-rig-note">只画链路位置；站名是设计标注，不标频率、增益与功率。C1–C4 对应下方四条概念。</p>
</div>`;

/* ---------- 读数格 ---------- */

/* ---------- 两张关系图 ---------- */
S9.trxRangeFigure = () => `<div class="s9-trx-figure">
  <div class="s9-trx-range" aria-hidden="true">
    <span class="s9-trx-range-end"><b>下端</b><em>噪底 / MDS</em></span>
    <span class="s9-trx-range-bar"></span>
    <span class="s9-trx-range-end"><b>上端</b><em>1dB 压缩点 / 三阶截点</em></span>
  </div>
  <p class="s9-trx-figure-note">两端之差才是动态范围 · 只画关系，不标数值</p>
</div>`;

S9.trxSlopeFigure = () => `<div class="s9-trx-figure">
  <div class="s9-trx-slope" aria-hidden="true">
    <div class="s9-trx-slope-row"><span>输入</span><i class="s9-trx-slope-bar" data-steps="1"><b></b></i><em class="s9-mono">+1 dB</em></div>
    <div class="s9-trx-slope-row"><span>三阶产物</span><i class="s9-trx-slope-bar" data-steps="3"><b></b><b></b><b></b></i><em class="s9-mono">+3 dB</em></div>
  </div>
  <p class="s9-trx-figure-note">输入每升高 1 dB，三阶互调产物升高 3 dB · 只画 1 : 3 的关系，不标数值</p>
</div>`;

/* ---------- 01 指标行 ---------- */
S9.trxMetric = (m) => {
  const figure = m.figure === 'range'
    ? S9.trxRangeFigure()
    : m.figure === 'slope' ? S9.trxSlopeFigure() : '';
  return `<article class="s9-trx-spec-row" data-tone="${m.tone}" id="trx-metric-${m.id}">
    <div class="s9-trx-spec-id">
      <span class="s9-trx-spec-no s9-mono" aria-hidden="true">${m.no}</span>
      <span class="s9-trx-spec-en s9-mono">${escText(m.en)}</span>
    </div>
    <h4 class="s9-trx-spec-name">${escText(m.name)}</h4>
    <div class="s9-trx-spec-cell">
      <span class="s9-trx-label">含义</span>
      <p>${escText(m.meaning)}</p>
    </div>
    <div class="s9-trx-spec-cell">
      <span class="s9-trx-label">影响</span>
      <p>${escText(m.effect)}</p>
    </div>
    ${figure ? `<div class="s9-trx-spec-figure">${figure}</div>` : ''}
  </article>`;
};

/* ---------- 02 概念卡 ---------- */
S9.trxConcept = (c) => `<article class="s9-trx-concept" data-tone="${c.tone}" id="trx-concept-${c.id}">
  <div class="s9-trx-concept-head">
    <span class="s9-trx-concept-no s9-mono" aria-hidden="true">${c.no}</span>
    <h4>${escText(c.term)}</h4>
    <span class="s9-trx-concept-en s9-mono">${escText(c.en)}</span>
  </div>
  <p class="s9-trx-concept-station"><span class="s9-mono">${c.lane}</span>${escText(c.station)}</p>
  <p class="s9-trx-concept-desc">${escText(c.desc)}</p>
  <span class="s9-trx-concept-key">${escText(c.key)}</span>
</article>`;

/* ---------- 03 决策卡 ---------- */
S9.trxTip = (t) => `<article class="s9-trx-buy-card" data-tone="${t.tone}" id="trx-tip-${t.no}">
  <div class="s9-trx-buy-head">
    <span class="s9-trx-buy-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-trx-buy-short">${escText(t.short)}</span>
  </div>
  <p class="s9-trx-buy-key">${escText(t.key)}</p>
  <div class="s9-trx-buy-chips">${t.chips.map(c => `<span>${escText(c)}</span>`).join('')}</div>
  <p class="s9-trx-buy-text">${escText(t.text)}</p>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_transceiver = () => {
  const C = S9.TRX_COUNT;
  const contract = S9.routeDataContract('/transceiver', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-trx-head" ${S9.attrI(1)}>
    <div class="s9-trx-head-main">
      <span class="s9-trx-kicker s9-mono">${S9.TRX_TEXT.kicker}</span>
      <div class="s9-trx-title-row">
        <h2 class="s9-h s9-trx-title">${S9.TRX_TEXT.title}</h2>
        <span class="s9-trx-title-en s9-mono">${S9.TRX_TEXT.en}</span>
        <span class="s9-trx-count s9-mono">${C.metrics} 项接收指标 · ${C.concepts} 个核心概念 · ${C.tips} 条选购要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-trx-sub">${escText(S9.TRX_TEXT.sub)}</p>
      <p class="s9-trx-intro">只做整机速查：先把接收机的 6 项指标按「含义 / 影响」读一遍，再把 4 个概念放回收发链路上（超外差、镜像频率、末级功放、驻波保护），最后按 4 条要点选机。本页不接电台、不测功率、不列型号与价格；接收机指标详解属于 /receiver，功放属于 /amplifier，SDR 属于 /sdr，选购与评测属于 /gear。</p>
      <div class="s9-trx-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-trx-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">A</b>读指标</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">B</b>认链路</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">C</b>按用途选</span>
      </div>
      <div class="s9-trx-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-trx-bound"><span class="s9-mono">SCOPE</span>本页只做整机速查；接收机指标详解属于 /receiver，功率放大属于 /amplifier，SDR 属于 /sdr，设备评测与选购属于 /gear。</p>
    </div>
    <div class="s9-trx-head-side">${S9.trxRig()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-trx-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('trx', C.metrics, '项', '接收指标', '指标 / 含义 / 影响 三字段', 'blue')}
    ${F.readoutCard('trx', C.concepts, '个', '核心概念', '超外差 / 镜像 / 末级功放 / 驻波保护', 'accent')}
    ${F.readoutCard('trx', C.tips, '条', '选购要点', '用途 → 指标 → 扩展 → 预算', 'green')}
    ${F.readoutCard('trx', C.strings, '段', '原文', '6 × 3 + 4 × 2 + 4', 'violet')}
  </div>`;

  /* ---------- 01 接收指标 ---------- */
  const spec = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="trx-spec-h">接收指标：六项指标的含义与影响</h3>
    <p class="s9-trx-intro-p">六项指标是接收侧的速查表：每项只回答「看什么（含义）」与「由什么决定（影响）」。动态范围与三阶截点的原句自带两端关系，各自配一张关系图；关系图只画方向，不标量程、读数或测试条件。</p>
    <div class="s9-trx-spec-list">${S9.TRX_METRICS.map(S9.trxMetric).join('')}</div>
    <div class="s9-trx-foot">${F.note('6 行 × 3 字段逐字照录 ham_web_core::receiver::RECEIVER_METRICS；编号照 core 行序。两张关系图只复述原句里的「两端」与「1 dB : 3 dB」，不补数值、量程、测试条件或仪器读数。')}</div>
  `, { className: 's9-trx-spec', attrs: `aria-labelledby="trx-spec-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.TRX_TEXT.spec, `${C.metrics} 项 · 含义 / 影响 · 原文照录`) })}`;

  /* ---------- 02 概念落点 ---------- */
  const path = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="trx-path-h">概念落点：四条核心概念在收发链上的位置</h3>
    <p class="s9-trx-intro-p">四个概念分属两条链：接收侧的超外差与镜像频率落在混频与中频附近，发射侧的末级功放与驻波保护落在末级与天线口。C1–C4 与页头双链仪的标记一一对应；落点只服务扫读，概念本身只有「术语 + 说明」两段原文。</p>
    <div class="s9-trx-concepts">${S9.TRX_CONCEPTS.map(S9.trxConcept).join('')}</div>
    <div class="s9-trx-foot">${F.note('4 条术语与说明逐字照录 ham_web_core::transceiver::TRANSCEIVER_CONCEPTS；RX / TX、站名与关键行是呈现派生，不新增架构、器件或指标。概念卡不展开电路图，也不给元件值。')}</div>
  `, { className: 's9-trx-path', attrs: `aria-labelledby="trx-path-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.TRX_TEXT.path, `${C.concepts} 个 · RX C1–C2 / TX C3–C4 · 原文照录`) })}`;

  /* ---------- 03 选购 ---------- */
  const buy = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="trx-buy-h">选购：四条决策要点</h3>
    <p class="s9-trx-intro-p">四条要点按「先定用途，再看接收，然后留扩展，最后保天线」排列。卡上的短名与关键行只做摘词，完整意思仍以每张卡的原文为准；不补型号、价格、功率档或推荐清单。</p>
    <div class="s9-trx-buy-grid">${S9.TRX_TIPS.map(S9.trxTip).join('')}</div>
    <div class="s9-trx-foot">${F.note('4 条要点逐字照录 ham_web_core::transceiver::BUYING_TIPS；短名（用途 / 指标 / 扩展 / 预算）与 chips 是摘词，不改写原句。本页不列具体机型、价格、功率或购买渠道。')}</div>
  `, { className: 's9-trx-buy', attrs: `aria-labelledby="trx-buy-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.TRX_TEXT.buy, `${C.tips} 条 · 按用途 → 指标 → 扩展 → 预算`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="trx-after-h">页尾：自测三题、相关主题四条与溯源缺席</h3>
    <div class="s9-trx-after-body">
      <div class="s9-trx-after-cell">
        <div class="s9-trx-after-head"><span class="s9-trx-after-no s9-mono">01</span><span class="s9-trx-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-trx-after-figure"><span class="s9-trx-after-num s9-mono">${C.quiz}</span><span class="s9-trx-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /transceiver → 设备 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-trx-after-cell">
        <div class="s9-trx-after-head"><span class="s9-trx-after-no s9-mono">02</span><span class="s9-trx-after-flag s9-mono">静态登记</span></div>
        <div class="s9-trx-after-figure"><span class="s9-trx-after-num s9-mono">${C.related}</span><span class="s9-trx-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-trx-after-topics">${S9.TRX_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-trx-after-cell">
        <div class="s9-trx-after-head"><span class="s9-trx-after-no s9-mono">03</span><span class="s9-trx-after-flag s9-mono">未挂载</span></div>
        <div class="s9-trx-after-figure"><span class="s9-trx-after-num s9-mono">—</span><span class="s9-trx-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">TransceiverPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-trx-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-trx-after', attrs: `aria-labelledby="trx-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.TRX_TEXT.after, '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 项指标', '6 张行卡全部上页；编号照 core 行序', '单测钉住'],
    ['4 条概念', '4 张落点卡：术语 / 说明 / RX·TX 站名', '原文照录'],
    ['4 条要点', '4 张决策卡：短名 / 关键行 / chips / 原句', '原文照录'],
    ['30 段原文', '6 × 3 + 4 × 2 + 4，全部上页', '原文照录'],
    ['双链仪', 'RX 5 站 + TX 4 站 + 共用天线；只画链路位置', '呈现派生'],
    ['C1–C4 落点', '混频 / 混频前 / 末级 / 天线口', '呈现派生'],
    ['两张关系图', '动态范围两端、IP3 的 1 : 3；不标数值', '示意样本'],
    ['页尾自测', '/transceiver → 设备，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '4 条，静态登记', '静态数据'],
    ['溯源', 'TransceiverPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '8 条：4 概念 + 4 条要点', '外壳能力'],
    ['译文缺失', '30 段均有 en / es；术语与型号缩写按原文', '译文层'],
    ['窄屏', '单列重排，双链仪按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：6 项指标、4 条概念与 4 条要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-trx-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页相关主题已登记，自测在题库无候选时整块不出现。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-trx-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-trx-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-trx-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-trx-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 双链仪；4 项读数一行；01 指标行四列（编号 / 指标名 / 含义 / 影响，关系图跨后两列）；02 与 03 各 2×2；04 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，双链仪整宽且 ≤ 460px；4 项读数一行；01 指标行三列（含义与影响上下叠）；02 与 03 两列；04 三格（≤ 900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 指标行单列，关系图整宽；02 与 03 单列；04 单列；长句换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 30 段原文；双链仪按容器缩放，节点只换行不截断，页面无横向滚动。')}
    </div>
    <div class="s9-trx-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-trx-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-trx-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 radio / 签名 read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('接收指标'), `${C.metrics} 行 × 3 字段：指标 / 含义 / 影响（逐字）`, 'ham_web_core::receiver::RECEIVER_METRICS', F.badge('静态数据', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::transceiver::TRANSCEIVER_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('选购要点'), `${C.tips} 条（逐字）`, 'ham_web_core::transceiver::BUYING_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '接收机关键指标 / 核心概念 / 选购要点；表头 指标 / 含义 / 影响', 'data/i18n/{zh,en,es}/knowledge.json · common.*', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.metrics} 项 · ${C.concepts} 个 · ${C.tips} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('双链示意'), `RX ${C.rxNodes} 站 + TX ${C.txNodes} 站 + 共用天线`, '按 4 条概念原文画链路位置；站名是设计标注', F.badge('示意样本')],
          [F.mono('C1–C4 落点'), 'C1 混频 → 中频 · C2 混频前 · C3 发射末级 · C4 天线口', '呈现派生 · 不新增器件与架构', F.badge('呈现派生')],
          [F.mono('动态范围图'), '下端 噪底 / MDS；上端 1dB 压缩点 / 三阶截点', '原文摘词；不标数值与测试条件', F.badge('示意样本')],
          [F.mono('IP3 斜率图'), '输入 +1 dB · 三阶产物 +3 dB（1 : 3）', '原文摘词；不标数值与测试条件', F.badge('示意样本')],
          [F.mono('页尾自测'), '/transceiver → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${C.related} 条：接收机指标 · 功率放大器 · SDR · 设备评测与选购`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：4 条概念 + 4 条要点`, 'core::search::pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.i18n} 段：transceiver.json 12 键 + receiver.json 18 键`, 'data/knowledge-i18n/{en,es}', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（receiver_data_populated · transceiver_data_populated）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('未渲染常量'), 'NOISE_CONCEPTS（6）· NOISE_BASICS（7）· RECEIVER_TIPS（4）在本页未渲染；噪声与接收调整属于 /noise 与 /receiver', 'transceiver.rs · receiver.rs · noise.rs', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.metrics} × 3 + ${C.concepts} × 2 + ${C.tips} = ${C.strings}；${C.unique} 个唯一字符串。双链仪、C1–C4 落点、两张关系图、决策短名与关键行都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（RX SPECS / CONCEPTS / BUYING）是设计标注，不是产品译文。')}
  `, { className: 's9-trx-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 表格首行', '页头身份 + **双链仪** + 4 项读数 + 三步读法'],
    ['结构', '表 / 概念 / 列表三块平铺', '**01 指标 → 02 概念 → 03 选购 → 04 页尾**'],
    ['指标', '一张 6 行三列表，长句挤在单元格', '**6 张指标行卡**；动态范围与 IP3 各配一张关系图'],
    ['概念', '两列定义列表', '**4 张落点卡**：术语 / 说明 / RX·TX 站名 / 关键行'],
    ['选购', '4 条无序列表', '**4 张决策卡**：短名 / 关键行 / chips / 原句'],
    ['页尾', '自测 + 相关主题', '位置与行为不变，补「溯源未挂载」说明'],
    ['手机', '表格 `min-w-[640px]` 块内横滚', '单列卡片；双链仪按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页表格与定义列表', '收发链路语言：RX / TX 站名、本振、镜像、驻波检测；全部带「示意」口径'],
    ['能力', '30 段原文', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
    ['边界', 'core 另再导出 NOISE_CONCEPTS', '仍不渲染；页头指向 /receiver /amplifier /sdr /gear'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-trx-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-transceiver-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-trx-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-trx-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 双链仪 + 读法）→ 4 项读数 → 01 指标 → 02 概念 → 03 选购 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.metrics} 项 × 3 字段 + ${C.concepts} 条 × 2 字段 + ${C.tips} 条要点 + 双链仪 + 两张关系图；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/receiver 接收机指标详解；/amplifier 功率放大器；/sdr 软件定义无线电；/gear 设备评测与选购；/meters 测量仪表；/filters 滤波器。'],
          ['覆盖路由', '/transceiver · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-trx-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · EQUIPMENT', 'equipment 族 · 静态速查 + 读法页') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-trx-page">
    ${head}
    ${readout}
    ${spec}
    ${path}
    ${buy}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
