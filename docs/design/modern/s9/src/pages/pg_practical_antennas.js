/* S9 CONSOLE · s9/src/pages/pg_practical_antennas.js · 实用天线专题（/practical-antennas）页面级板
   功能基线：crates/app/src/pages/practical_antennas.rs
   + crates/core/src/practical_antennas.rs::{PRACTICAL_ANTENNAS_CONCEPTS, PRACTICAL_ANTENNAS_TABLE, PRACTICAL_ANTENNAS_TIPS}
   + crates/app/src/components/nec_template_link.rs（「在求解器中打开」，tooltip 为模板名）
   + 路由外壳：/practical-antennas 不在 topic_quiz::TOPIC_TOPS，也不在 related::RELATED，
     因此页尾没有「自测 3 题」与「相关主题」两块。
   版面：页头（身份 + 场景→候选选型盘 + 读法）→ 4 项读数 → 01 候选盘（5 行短名单）
        → 02 原理注记（4 条 + 数字读图）→ 03 要点（发射侧 2 + 接收侧 2）
        → 04 页尾（0 块）→ 状态 / 版式 / 契约 / 改版 / 族级。

   4 条概念、5 行对比（名称 / 特点 / 适用场景 / 模板 id）、4 条要点逐字照录 core；
   场景归拢、P1–P5、N1–N4、拓扑图标、阻抗条与模型状态只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-practical-antennas-page-redesign.md。 */

/* ---------- 数据：5 条方案（名称 / 特点 / 适用场景 / 模板 id 逐字照录 core） ----------
   scene 逐字照录；model 来自 nec_templates 的名称（NecTemplateLink 的悬停提示）。
   空 template = 原文「暂无可用模型」，不补原因、不补假链接。 ---------- */

S9.PT_ROWS = [
  {
    no: 'P1',
    key: 'efhw',
    tone: 'accent',
    glyph: 'efhw',
    name: 'EFHW 端馈半波',
    en: 'EFHW',
    feature: '单端馈电、架设简单、多波段',
    scene: '便携、SOTA/POTA、空间受限',
    template: 'efhw-40m',
    model: 'EFHW 端馈半波（40 m 段）',
    ready: true,
  },
  {
    no: 'P2',
    key: 'loop',
    tone: 'blue',
    glyph: 'loop',
    name: '磁环小环',
    en: 'MAG LOOP',
    feature: '体积极小、低噪、带宽极窄需频繁调谐',
    scene: '阳台/室内、强干扰市区接收',
    template: '',
    model: '',
    ready: false,
  },
  {
    no: 'P3',
    key: 'beverage',
    tone: 'green',
    glyph: 'beverage',
    name: 'Beverage',
    en: 'BEVERAGE',
    feature: '超长行波天线、方向性强、低噪',
    scene: '160/80m 低波段 DX 接收',
    template: '',
    model: '',
    ready: false,
  },
  {
    no: 'P4',
    key: 'k9ay',
    tone: 'gold',
    glyph: 'k9ay',
    name: 'K9AY loop',
    en: 'K9AY',
    feature: '小型环形、可切换方向',
    scene: '低波段接收、空间有限',
    template: '',
    model: '',
    ready: false,
  },
  {
    no: 'P5',
    key: 'invv',
    tone: 'accent',
    glyph: 'invv',
    name: '倒 V',
    en: 'INVERTED V',
    feature: '单支撑杆、半波偶极变体',
    scene: '野外架设、应急通信',
    template: 'inverted-v-14mhz',
    model: '倒 V（14 MHz，120° 夹角）',
    ready: true,
  },
];

/* 页头选型盘：4 条场景车道 → 5 个候选。
   车道文字只摘「适用场景」与「特点」原文，右列只归拢，不新增推荐顺序。 */
S9.PT_LANES = [
  { key: 'portable', tone: 'accent', label: '便携 / SOTA·POTA', note: '空间受限', picks: ['P1'] },
  { key: 'balcony', tone: 'blue', label: '阳台 / 室内', note: '强干扰市区', picks: ['P2'] },
  { key: 'lowband', tone: 'green', label: '低波段 DX 接收', note: '160/80m · 空间有限', picks: ['P3', 'P4'] },
  { key: 'field', tone: 'gold', label: '野外架设 / 应急', note: '单支撑杆 · 半波偶极变体', picks: ['P5'] },
];

/* ---------- 数据：4 条核心概念（逐字照录 core；key 读图只摘原文数字） ---------- */

S9.PT_NOTES = [
  {
    no: 'N1',
    key: 'efhw',
    tone: 'accent',
    term: 'EFHW 端馈半波',
    en: 'END-FED HALF-WAVE',
    tag: '端馈',
    text: '一根半波长导线，一端馈电约 2.5–3.2 kΩ，需经 49:1 或 64:1 不平衡变压器（unun）匹配到 50Ω。严格说它不是巴伦（balun）而是 unun；实际还常需馈线侧共模扼流圈与短线地网 / counterpoise，否则高频电流会沿馈线外皮回流。',
    kind: 'chain',
    chain: [
      { label: '端馈阻抗', value: '2.5–3.2 kΩ' },
      { label: 'unun', value: '49:1 / 64:1', emphasis: true },
      { label: '同轴', value: '50 Ω' },
    ],
    chips: ['不是 balun，是 unun', '共模扼流圈', '短线地网 / counterpoise'],
    aria: '端馈阻抗约 2.5 到 3.2 千欧，经 49:1 或 64:1 unun 匹配到 50 欧',
  },
  {
    no: 'N2',
    key: 'loop',
    tone: 'blue',
    term: '磁环天线 Mag Loop',
    en: 'MAG LOOP',
    tag: '小环',
    text: '小直径环形 + 高压可调电容，体积小、Q 值高，适合阳台/楼顶与低噪声接收。',
    kind: 'loop',
    chips: ['体积小', 'Q 值高', '阳台 / 楼顶', '低噪声接收'],
    aria: '小直径环形加高压可调电容的环形天线示意',
  },
  {
    no: 'N3',
    key: 'receive',
    tone: 'green',
    term: '接收天线',
    en: 'RX ONLY',
    tag: '接收',
    text: 'Beverage、K9AY loop 等专为低波段 DX 设计的低噪声接收天线。',
    kind: 'receive',
    names: ['Beverage', 'K9AY loop'],
    chips: ['低波段 DX', '低噪声接收'],
  },
  {
    no: 'N4',
    key: 'invv',
    tone: 'gold',
    term: '倒 V / 正 V',
    en: 'INVERTED V',
    tag: '偶极变体',
    text: '偶极子两臂下垂（或上扬）成夹角，减少架设空间。阻抗随夹角减小而下降：约 120° 时约 50Ω、90° 时约 42Ω，明显低于水平偶极的 73Ω —— 这正是倒 V 可以直接用 50Ω 同轴馈电的原因。方向图也由「8」字趋于近全向。',
    kind: 'bars',
    bars: [
      { label: '90° 夹角', value: '≈ 42 Ω', width: 57.5 },
      { label: '120° 夹角', value: '≈ 50 Ω', width: 68.5 },
      { label: '水平偶极', value: '73 Ω', width: 100, muted: true },
    ],
    chips: ['50Ω 同轴可直接馈电', '方向图：8 字 → 近全向'],
    aria: '阻抗对照：90 度约 42 欧，120 度约 50 欧，水平偶极 73 欧',
  },
];

/* ---------- 数据：4 条要点（逐字照录 core） ----------
   分组按原文主语：F1 / F2 说发射侧的匹配与耐压，F3 / F4 说接收侧的信噪比与低波段。 ---------- */

S9.PT_TIPS = [
  {
    no: 'F1',
    group: 'tx',
    tone: 'accent',
    tag: '匹配',
    title: 'EFHW 的 unun 与远端',
    text: 'EFHW 需 49:1 或 64:1 不平衡变压器，长线对端应远离人体与导电物。',
    chips: ['49:1 / 64:1', '长线对端远离人体与导电物'],
    links: ['P1'],
  },
  {
    no: 'F2',
    group: 'tx',
    tone: 'blue',
    tag: '高压',
    title: '磁环电容的耐压',
    text: '磁环天线调谐电容两端电压极高：100W 时可达数千伏（kV 量级），数百伏只适用于 QRP 几瓦的场景。必须按功率留足电容耐压与间距，调谐时勿触碰。',
    tiers: [
      { label: 'QRP 几瓦', value: '数百伏' },
      { label: '100 W', value: '数千伏（kV 量级）', strong: true },
    ],
    chips: ['按功率留足耐压与间距', '调谐时勿触碰'],
    links: ['P2'],
  },
  {
    no: 'F3',
    group: 'rx',
    tone: 'green',
    tag: '接收',
    title: '接收天线不按 SWR 优化',
    text: '接收天线不承担发射，可与发射天线分离，重点优化信噪比而非驻波比。',
    chips: ['不承担发射', '可与发射天线分离', '优化信噪比而非驻波比'],
    links: ['P3', 'P4'],
  },
  {
    no: 'F4',
    group: 'rx',
    tone: 'gold',
    tag: '低波段',
    title: '160/80m 优先接收天线',
    text: '低波段（160/80m）DX 收听优先上接收天线，效果常优于发射天线加前置放大。',
    chips: ['160/80m DX 收听', '常优于发射天线 + 前置放大'],
    links: ['P3', 'P4'],
  },
];

S9.PT_TEXT = {
  kicker: 'ANTENNAS / PRACTICAL',
  title: '实用天线专题',
  en: 'PRACTICAL ANTENNAS',
  sub: 'EFHW、磁环小环、接收天线与倒 V 的选型要点',
  shortlist: '01 候选盘 / SHORTLIST',
  notes: '02 原理注记 / WHY IT WORKS',
  field: '03 要点 / FIELD NOTES',
  after: '04 页尾 / AFTER',
};

S9.PT_COUNT = {
  concepts: S9.PT_NOTES.length,
  rows: S9.PT_ROWS.length,
  models: S9.PT_ROWS.filter(r => r.ready).length,
  tips: S9.PT_TIPS.length,
  segments: S9.PT_NOTES.length * 2 + S9.PT_ROWS.length * 3 + S9.PT_TIPS.length,
  translated: 24,
  lanes: S9.PT_LANES.length,
};

/* ---------- 渲染：拓扑图标（示意，不按比例） ---------- */

S9.ptGlyph = (kind) => {
  const body = {
    efhw: `<path class="s9-pt-glyph-line" d="M6 20h36"></path>
      <circle class="s9-pt-glyph-node" cx="6" cy="20" r="2.2"></circle>
      <rect class="s9-pt-glyph-box" x="44" y="14" width="12" height="12"></rect>
      <path class="s9-pt-glyph-line" d="M50 26v8M44 38h12"></path>`,
    loop: `<circle class="s9-pt-glyph-line" cx="30" cy="21" r="13"></circle>
      <path class="s9-pt-glyph-line" d="M24 8v5M36 8v5"></path>
      <path class="s9-pt-glyph-line" d="M23 8h8M33 8h8"></path>
      <path class="s9-pt-glyph-line" d="M30 34v5"></path>`,
    beverage: `<path class="s9-pt-glyph-line" d="M6 19h46"></path>
      <path class="s9-pt-glyph-line" d="M6 19v7M2 26h8"></path>
      <path class="s9-pt-glyph-line" d="M40 14l6 5-6 5"></path>
      <circle class="s9-pt-glyph-node" cx="52" cy="19" r="2.2"></circle>`,
    k9ay: `<path class="s9-pt-glyph-line" d="M32 6l13 15-13 15-13-15z"></path>
      <path class="s9-pt-glyph-line" d="M32 36v6M27 42h10"></path>
      <path class="s9-pt-glyph-line" d="M18 11l-5-4M46 11l5-4"></path>`,
    invv: `<path class="s9-pt-glyph-line" d="M32 6v30"></path>
      <path class="s9-pt-glyph-line" d="M32 8L8 28M32 8l24 20"></path>
      <circle class="s9-pt-glyph-node" cx="32" cy="8" r="2.2"></circle>
      <path class="s9-pt-glyph-line" d="M27 36h10"></path>`,
  }[kind] || '';
  return `<svg class="s9-pt-glyph-svg" viewBox="0 0 64 44" fill="none" aria-hidden="true" focusable="false">${body}</svg>`;
};

/* ---------- 渲染：页头选型盘 ---------- */

S9.ptLane = (lane) => {
  const picks = lane.picks
    .map((no) => {
      const row = S9.PT_ROWS.find((r) => r.no === no);
      return `<span class="s9-pt-pick" data-ready="${row.ready ? 1 : 0}">
        <i class="s9-pt-pick-dot" aria-hidden="true"></i>${escText(row.name)}
        ${row.ready ? '<span class="s9-sr-only">可加载求解器模型</span>' : ''}
      </span>`;
    })
    .join('');
  return `<div class="s9-pt-lane" data-tone="${lane.tone}" role="listitem">
    <span class="s9-pt-lane-scene"><b>${escText(lane.label)}</b><i>${escText(lane.note)}</i></span>
    <span class="s9-pt-lane-link" aria-hidden="true"></span>
    <span class="s9-pt-lane-picks">${picks}</span>
  </div>`;
};

S9.ptFigure = () => `<div class="s9-pt-figure">
  <div class="s9-pt-figure-head"><span>选型盘 / SCENE → PICK</span><span class="s9-mono">${S9.PT_COUNT.lanes} 场景 · ${S9.PT_COUNT.rows} 候选</span></div>
  <div class="s9-pt-lanes" role="list" aria-label="按使用场景归拢候选方案">${S9.PT_LANES.map(S9.ptLane).join('')}</div>
  <div class="s9-pt-figure-legend" aria-hidden="true">
    <span><i class="s9-pt-lg-empty"></i>候选</span>
    <span><i class="s9-pt-lg-ready"></i>可加载 .nec 模板</span>
  </div>
  <p class="s9-pt-figure-note">场景文字摘自对比表「适用场景」与「特点」；右列只归拢，候选仍按表序，不表示推荐排序。</p>
</div>`;

/* ---------- 渲染：读数 ---------- */


/* ---------- 渲染：01 候选盘 ---------- */

S9.ptModel = (row) => {
  if (!row.ready) {
    return `<div class="s9-pt-model-state" data-state="none">
      <i aria-hidden="true"></i><span>暂无可用模型</span>
    </div>
    <span class="s9-pt-model-dash s9-mono" aria-hidden="true">—</span>`;
  }
  return `<div class="s9-pt-model-state" data-state="ready">
    <i aria-hidden="true"></i><span>可加载</span>
  </div>
  <span class="s9-pt-template s9-mono">${escText(row.template)}</span>
  <a class="s9-pt-open" href="#/nec" data-act="go" data-board="nec" data-template="${escText(row.template)}" aria-label="在求解器中打开：${escText(row.model)}">在求解器中打开 <span aria-hidden="true">→</span></a>`;
};

S9.ptRow = (row) => `<li class="s9-pt-row" id="pt-row-${row.key}" data-tone="${row.tone}" role="row">
  <div class="s9-pt-no" role="cell"><span class="s9-mono">${row.no}</span></div>
  <div class="s9-pt-id" role="cell">
    <span class="s9-pt-glyph">${S9.ptGlyph(row.glyph)}</span>
    <span class="s9-pt-id-text"><b>${escText(row.name)}</b><i class="s9-mono">${escText(row.en)}</i></span>
  </div>
  <div class="s9-pt-cell" role="cell">
    <span class="s9-pt-cell-label">特点</span>
    <p>${escText(row.feature)}</p>
  </div>
  <div class="s9-pt-cell" role="cell">
    <span class="s9-pt-cell-label">适用场景</span>
    <p class="s9-pt-scene">${escText(row.scene)}</p>
  </div>
  <div class="s9-pt-model" role="cell">
    <span class="s9-pt-cell-label">求解器模型</span>
    ${S9.ptModel(row)}
  </div>
</li>`;

/* ---------- 渲染：02 原理注记 ---------- */

S9.ptNoteKey = (n) => {
  if (n.kind === 'chain') {
    return `<div class="s9-pt-chain" role="img" aria-label="${escText(n.aria)}">
      ${n.chain.map((c, i) => `${i > 0 ? '<span class="s9-pt-chain-arrow" aria-hidden="true">→</span>' : ''}
        <span class="s9-pt-chain-node"${c.emphasis ? ' data-emphasis="1"' : ''}>
          <i>${escText(c.label)}</i><b class="s9-mono">${escText(c.value)}</b>
        </span>`).join('')}
    </div>
    <div class="s9-pt-note-chips">${n.chips.map((x) => `<span>${escText(x)}</span>`).join('')}</div>`;
  }
  if (n.kind === 'loop') {
    return `<div class="s9-pt-loopfig" role="img" aria-label="${escText(n.aria)}">
      <svg class="s9-pt-loop-svg" viewBox="0 0 96 64" fill="none" aria-hidden="true" focusable="false">
        <circle class="s9-pt-loop-ring" cx="44" cy="32" r="22"></circle>
        <path class="s9-pt-loop-cap" d="M48 10v5M40 10v5M38 7h12M42 15h8M44 15v9"></path>
        <path class="s9-pt-loop-feed" d="M44 54v6M36 60h16"></path>
      </svg>
      <div class="s9-pt-loop-text"><b>小直径环形</b><i>+ 高压可调电容</i></div>
    </div>
    <div class="s9-pt-note-chips">${n.chips.map((x) => `<span>${escText(x)}</span>`).join('')}</div>`;
  }
  if (n.kind === 'receive') {
    return `<div class="s9-pt-rx">
      <div class="s9-pt-rx-glyphs" aria-hidden="true">
        <span>${S9.ptGlyph('beverage')}</span>
        <span>${S9.ptGlyph('k9ay')}</span>
      </div>
      <div class="s9-pt-rx-names">${n.names.map((x) => `<span class="s9-pt-rx-name s9-mono">${escText(x)}</span>`).join('')}</div>
      <div class="s9-pt-rx-tag">低波段 DX · 低噪声接收</div>
      <div class="s9-pt-note-chips">${n.chips.map((x) => `<span>${escText(x)}</span>`).join('')}</div>
    </div>`;
  }
  return `<div class="s9-pt-bars" role="img" aria-label="${escText(n.aria)}">
    ${n.bars.map((b) => `<div class="s9-pt-bar"${b.muted ? ' data-muted="1"' : ''}>
      <span>${escText(b.label)}</span>
      <i aria-hidden="true"><b style="width:${b.width}%"></b></i>
      <em class="s9-mono">${escText(b.value)}</em>
    </div>`).join('')}
  </div>
  <div class="s9-pt-note-chips">${n.chips.map((x) => `<span>${escText(x)}</span>`).join('')}</div>`;
};

S9.ptNote = (n) => `<article class="s9-pt-note" id="pt-note-${n.key}" data-tone="${n.tone}" aria-labelledby="pt-${n.key}-h">
  <header class="s9-pt-note-head">
    <span class="s9-pt-note-no s9-mono">${n.no}</span>
    <div class="s9-pt-note-id">
      <h4 id="pt-${n.key}-h">${escText(n.term)}</h4>
      <span class="s9-pt-note-en s9-mono">${escText(n.en)}</span>
    </div>
    <span class="s9-pt-note-tag">${escText(n.tag)}</span>
  </header>
  <p class="s9-pt-note-text">${escText(n.text)}</p>
  <div class="s9-pt-key">${S9.ptNoteKey(n)}</div>
</article>`;

/* ---------- 渲染：03 要点 ---------- */

S9.ptTip = (t) => {
  const links = t.links
    .map((no) => {
      const row = S9.PT_ROWS.find((r) => r.no === no);
      return `<span class="s9-pt-link-chip">${escText(row.name)}</span>`;
    })
    .join('');
  const extra = t.tiers
    ? `<div class="s9-pt-hv">
        <div class="s9-pt-hv-head"><span>电容两端电压 / 原文两档</span><span class="s9-pt-hv-flag">高压</span></div>
        ${t.tiers.map((x) => `<div class="s9-pt-hv-row"${x.strong ? ' data-strong="1"' : ''}>
          <span>${escText(x.label)}</span><b class="s9-mono">${escText(x.value)}</b>
        </div>`).join('')}
      </div>
      <div class="s9-pt-note-chips">${t.chips.map((x) => `<span>${escText(x)}</span>`).join('')}</div>`
    : `<div class="s9-pt-note-chips">${t.chips.map((x) => `<span>${escText(x)}</span>`).join('')}</div>`;
  return `<article class="s9-pt-tip" data-tone="${t.tone}">
    <header class="s9-pt-tip-head">
      <span class="s9-pt-tip-no s9-mono">${t.no}</span>
      <span class="s9-pt-tip-tag">${escText(t.tag)}</span>
      <span class="s9-pt-tip-links">${links}</span>
    </header>
    <h4>${escText(t.title)}</h4>
    <p class="s9-pt-tip-text">${escText(t.text)}</p>
    ${extra}
  </article>`;
};

S9.ptTipGroup = (group, title, meta, tone) => {
  const tips = S9.PT_TIPS.filter((t) => t.group === group);
  return `<div class="s9-pt-fcol" data-tone="${tone}">
    <div class="s9-pt-fgroup-head"><span>${escText(title)}</span><span class="s9-mono">${escText(meta)}</span></div>
    ${tips.map(S9.ptTip).join('')}
  </div>`;
};

/* ---------- 页面板 ---------- */

S9.B.pg_practical_antennas = () => {
  const P = S9.PT_COUNT;
  const contract = S9.routeDataContract('/practical-antennas', 'antennas');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-pt-head" ${S9.attrI(1)}>
    <div class="s9-pt-head-main">
      <span class="s9-pt-kicker s9-mono">${S9.PT_TEXT.kicker}</span>
      <div class="s9-pt-title-row">
        <h2 class="s9-h s9-pt-title">${S9.PT_TEXT.title}</h2>
        <span class="s9-pt-title-en s9-mono">${S9.PT_TEXT.en}</span>
        <span class="s9-pt-count s9-mono">${P.concepts} 概念 · ${P.rows} 方案 · ${P.models} 模型 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-pt-sub">${escText(S9.PT_TEXT.sub)}</p>
      <p class="s9-pt-intro">静态选型速查：先把 ${P.rows} 个候选按场景归拢，再读 ${P.concepts} 条原理注记，最后用 ${P.tips} 条要点确认匹配、耐压与接收策略。页尾没有自测与相关主题 —— /practical-antennas 未登记外壳映射；本页不提供选型计算器或采购清单。</p>
      <div class="s9-pt-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-pt-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>按场景选</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>读原理</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>查要点</span>
      </div>
      <div class="s9-pt-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}<span class="s9-tag s9-pt-ratio-tag">2.5–3.2 kΩ → 50 Ω</span></div>
      <p class="s9-pt-scope"><span class="s9-mono">SCOPE</span>只读速查 · 不含选型计算 / 材料采购 / 施工步骤，也不联网取器件参数。</p>
    </div>
    <div class="s9-pt-head-side">${S9.ptFigure()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-pt-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('pt', P.concepts, '条', '核心概念', '端馈 · 小环 · 接收 · 倒 V', 'accent')}
    ${F.readoutCard('pt', P.rows, '个', '候选方案', `${P.lanes} 条场景车道归拢`, 'blue')}
    ${F.readoutCard('pt', P.models, '个', '可加载模型', `${P.models}/${P.rows} 挂 .nec 模板`, 'green')}
    ${F.readoutCard('pt', P.tips, '条', '制作与使用要点', '发射侧 2 · 接收侧 2', 'gold')}
  </div>`;

  /* ---------- 01 候选盘 ---------- */
  const shortlist = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pt-shortlist-h">候选盘：5 种实用天线方案</h3>
    <p class="s9-pt-intro-p">五种方案按 core 原顺序排成一张短名单：特点与适用场景逐字照录；拓扑图标与 P1–P5 只服务扫读。模型列只区分「可加载」与「暂无可用模型」，不补原因、不补假链接。</p>
    <div class="s9-pt-matrix" role="table" aria-label="5 种实用天线方案对比">
      <div class="s9-pt-mhead" role="row">
        <span role="columnheader">候选</span><span role="columnheader">方案 / 拓扑</span><span role="columnheader">特点</span><span role="columnheader">适用场景</span><span role="columnheader">求解器模型</span>
      </div>
      <ol class="s9-pt-rows" role="rowgroup">${S9.PT_ROWS.map(S9.ptRow).join('')}</ol>
    </div>
    <div class="s9-pt-foot">${F.note('5 条来自 ham_web_core::practical_antennas::PRACTICAL_ANTENNAS_TABLE；2 个模板 id 指向真实 nec_templates（单测 table_models_point_at_real_templates 钉住）；空串是「暂无可用模型」，产品用 — 与 tooltip 表达。拓扑图标只是示意，不按比例、不改写方案。')}</div>
  `, { className: 's9-pt-shortlist', attrs: `aria-labelledby="pt-shortlist-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PT_TEXT.shortlist, `${P.rows} 种 · 3 字段 + 模型 · ${P.models}/${P.rows} 可加载`) })}`;

  /* ---------- 02 原理注记 ---------- */
  const notes = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pt-notes-h">原理注记：4 条核心概念</h3>
    <p class="s9-pt-intro-p">四条概念不是同权卡片：EFHW 讲端馈阻抗与 unun，磁环讲高压调谐，接收天线讲低噪声，倒 V 讲角度与阻抗。右侧只把原文里的数字画出来；整段原文仍在左侧，逐字保留。</p>
    <div class="s9-pt-notes-grid">${S9.PT_NOTES.map(S9.ptNote).join('')}</div>
    <div class="s9-pt-foot">${F.note('N1 / N3 / N4 的读数逐字来自概念原文；N2 的「高压」来自概念，kV 数字在 03 的 F2。倒 V 三条只做 42 / 50 / 73 Ω 的线性对照，不画角度曲线；EFHW 的 2.5–3.2 kΩ 与 50 Ω 不同量级，用链路表达而不画同尺长条。')}</div>
  `, { className: 's9-pt-notes', attrs: `aria-labelledby="pt-notes-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PT_TEXT.notes, `${P.concepts} 条 · 27 段原文中的 8 段 · 数字只摘录`) })}`;

  /* ---------- 03 要点 ---------- */
  const field = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pt-field-h">要点：发射侧的匹配与耐压、接收侧的信噪比与低波段</h3>
    <p class="s9-pt-intro-p">四条要点按原文主语分两组：F1 / F2 说发射侧的匹配与耐压，F3 / F4 说接收侧的信噪比与低波段。分组只影响排列，不改变原文顺序。</p>
    <div class="s9-pt-field-grid">
      ${S9.ptTipGroup('tx', '发射与调谐 / TX SIDE', '2 条 · 原文 F1–F2', 'accent')}
      ${S9.ptTipGroup('rx', '接收与低波段 / RX SIDE', '2 条 · 原文 F3–F4', 'green')}
    </div>
    <div class="s9-pt-foot">${F.note('分组是呈现派生：F1 讲 unun 与远端，F2 讲 100W 时 kV 量级的电容电压；F3 / F4 的主语都是接收。F2 两档电压逐字来自原文，本页不画连续曲线、不推算中间功率。')}</div>
  `, { className: 's9-pt-field', attrs: `aria-labelledby="pt-field-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PT_TEXT.field, `${P.tips} 条 · 发射侧 2 + 接收侧 2 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pt-after-h">页尾：自测、相关主题与本页溯源都不出现</h3>
    <div class="s9-pt-after-body">
      <div class="s9-pt-after-cell">
        <div class="s9-pt-after-head"><span class="s9-mono">01</span><span class="s9-pt-after-flag">未登记 · 不出现</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">/practical-antennas 不在 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>：page_top 返回 None，题库不抽题，本页底部不出现自测块。</p>
      </div>
      <div class="s9-pt-after-cell">
        <div class="s9-pt-after-head"><span class="s9-mono">02</span><span class="s9-pt-after-flag">未登记 · 不出现</span></div>
        <h4>相关主题</h4>
        <p class="s9-note">/practical-antennas 不在 <span class="s9-mono">related::RELATED</span>：按当前路由找不到条目，本页底部不出现相关主题块。</p>
      </div>
      <div class="s9-pt-after-cell">
        <div class="s9-pt-after-head"><span class="s9-mono">03</span><span class="s9-pt-after-flag">页面内</span></div>
        <h4>溯源</h4>
        <p class="s9-pt-source">本页没有溯源行。</p>
        <p class="s9-note">PracticalAntennasPage 只挂 PageHeader / 概念 / 卡片表格 / 要点，未使用 ProvenanceNote；三条数据都是编译期常量，设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
    <div class="s9-pt-foot">${F.note('页尾由 main_content.rs 追加；本页三块都不出现，不补假按钮、不为对齐邻页加块。')}</div>
  `, { className: 's9-pt-after', attrs: `aria-labelledby="pt-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.PT_TEXT.after, '路由外壳 · 0 块 · 无溯源') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['4 条概念', '每条都有名称 / 说明；页面不画骨架屏', '单测钉住'],
    ['5 个候选', '每个都有名称 / 特点 / 适用场景；模型列可空', '编译期常量'],
    ['模板映射', '2 个 id 指向真实 nec_templates；3 个空串 = 暂无可用模型', '单测钉住'],
    ['模型状态', '可加载 / 暂无可用模型都有文字，不只靠颜色', '呈现派生'],
    ['页尾自测', 'TOPIC_TOPS 无此路由，整块不出现；不补 0 题', '外壳 · 无'],
    ['相关主题', 'RELATED 无此路由，整块不出现；不补假链接', '外壳 · 无'],
    ['加载 / 错误', '无请求、无异步数据，常量恒非空', '无骨架屏'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；专名不译', '译文层'],
    ['搜索 / 深链', '正文未入 knowledge_index；页面入口可按标题检索', '外壳能力'],
    ['窄屏', '旧表 820px 横向滚；新页候选盘改单列，页面不横向溢出', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('外壳') || n.includes('译文') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 条概念、5 个候选与 4 条要点都是编译期常量。', { tone: 'info' })}
      <div class="s9-pt-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：自测与相关主题未登记，因此整块不出现；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-pt-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-pt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-pt-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-pt-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右选型盘（340px）；4 项读数一行；01 五行矩阵；02 两列注记；03 两列要点；04 三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），选型盘整宽（≤ 460px）；读数 2×2；01 行距压紧；02 仍两列；03 仍两列；04 三格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、选型盘整宽；读数 2×2；01 单列（字段带行内标签）；02 单列；03 单列；04 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：4 条注记、5 个候选、4 条要点、0 块页尾；长原文换行不截断，不横向滚。')}
    </div>
    <div class="s9-pt-layouts-foot">${F.note('旧页只有一张 820px 宽的表格，手机端必须横向滚；新页仍只有一套信息结构（场景 → 候选 → 原理 → 要点），窄屏只换列数，不换语义。')}</div>
  `, { className: 's9-pt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-pt-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 卡片标题 / 签名', 'registry.rs · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('4 条概念'), '名称 / 说明', 'ham_web_core::practical_antennas::PRACTICAL_ANTENNAS_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('5 个候选'), '名称 / 特点 / 适用场景 / 模板 id', 'PRACTICAL_ANTENNAS_TABLE', F.badge('静态数据', 'accent')],
          [F.mono('模板映射'), 'efhw-40m / inverted-v-14mhz；3 行空串', 'PRACTICAL_ANTENNAS_TABLE 第 4 列 + nec_templates', F.badge('静态数据', 'accent')],
          [F.mono('求解器侧名称'), '两个模板的 name（悬停提示）', 'crates/nec/src/nec_templates.rs', F.badge('静态数据', 'accent')],
          [F.mono('4 条要点'), '匹配 / 高压 / 接收 / 低波段', 'PRACTICAL_ANTENNAS_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('场景车道'), '4 条：便携 / 阳台 / 低波段 / 野外', '本页按「适用场景」与「特点」原文归拢', F.badge('呈现派生')],
          [F.mono('P1–P5 / N1–N4'), '候选号与注记号', '本页按 core 源顺序编号', F.badge('呈现派生')],
          [F.mono('拓扑图标'), '端馈 / 小环 / 行波 / 环形 / 倒 V 示意', '本页按方案名称与说明画，不按比例', F.badge('呈现派生')],
          [F.mono('阻抗读图'), '2.5–3.2 kΩ → 50 Ω；42 / 50 / 73 Ω', '概念原文数字 + 四则关系', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/practical-antennas 不在 TOPIC_TOPS', 'topic_quiz::page_top', F.badge('不出现')],
          [F.mono('相关主题'), '/practical-antennas 不在 RELATED', 'core::related::RELATED', F.badge('不出现')],
          [F.mono('站内搜索'), '页面入口可按标题检索；27 段正文不入索引', 'core::search（use 列表无 practical_antennas）', F.badge('现状')],
          [F.mono('多语言'), '24 条译文键；Beverage / K9AY loop 为专名', 'data/knowledge-i18n/{en,es}/practical_antennas.json', F.badge('译文层')],
          [F.mono('模型交接'), '点链接写模板 id → /nec 挂载取走并清除；一次性', 'nec_template_link.rs · util::stash_nec_template', F.badge('现行行为')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'PracticalAntennasPage', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空；只有模型列可为空、外壳块不出现', '页面分支', F.badge('必须保持')],
          [F.mono('写入边界'), '页面不写 URL / 不落盘 / 不发请求；只有交接点击写一次模板 id', '页面只读 + 链接动作', F.badge('只读')],
          [F.mono('工具边界'), '不含选型计算 / 采购 / 施工；/nec 是求解器', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('4 条概念、5 行对比与 4 条要点是 core 的编译期表；场景车道、编号、拓扑图标与阻抗条是呈现派生，不改写任何读数。')}
  `, { className: 's9-pt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 一张 4 列表格', '页头 + **场景→候选选型盘** + 4 项读数；先看到 4 条需求车道与 2 个可加载模型'],
    ['概念', '两列等宽定义网格，4 条同权', '**02 原理注记**：每条概念配一张只摘原文数字的读图（链路 / 小环 / 接收 / 阻抗条）'],
    ['对比表', '4 列 5 行，特点与场景挤在单元格里', '**01 候选盘**：5 行短名单，每行按「拓扑 / 名称 / 特点 / 场景 / 模型」分层'],
    ['场景', '只有一列自由文本', '场景列保留原文整句；页头再按 4 条车道归拢，车道文字仍是原文'],
    ['模型', '最后一列只有「在求解器中打开」或 —', '模型列给可加载 / 暂无可用模型两种状态；2 个可加载行给模板 id 与求解器侧名称'],
    ['要点', '4 条同权项目符号', '**03 要点**：按原文主语分「发射侧 2 + 接收侧 2」，F2 给出两档电压读数'],
    ['页尾', '自测 3 题 + 相关主题 3 条', '本页两块都不出现；本板如实画「0 块」，并注明没有溯源行'],
    ['手机', '820px 表格横向滚，至少 3 列看不到', '候选盘单列、字段带行内标签；注记与要点单列；页面横向溢出 0'],
    ['能力', '4 概念 + 5 方案 + 2 个模型链接 + 4 条要点', '**一条不多**：无筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-pt-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-practical-antennas-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-pt-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 9 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-pt-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 选型盘 + 读法）→ 4 项读数 → 01 候选盘 → 02 原理注记 → 03 要点 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.alert'],
          ['差异清单', `本页 = ${P.rows} 个候选 + ${P.concepts} 条概念 + ${P.tips} 条要点 + ${P.models} 个模型；无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 历史记录。`],
          ['相邻页面', '/antennas 天线型式；/antenna-diy 天线 DIY；/balun 巴伦；/feedline 匹配与馈线；/nec 矩量法求解器。'],
          ['覆盖路由', '/practical-antennas · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-pt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-pt-page">
    ${head}
    ${readout}
    ${shortlist}
    ${notes}
    ${field}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
