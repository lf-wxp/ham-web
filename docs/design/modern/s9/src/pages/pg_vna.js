/* S9 CONSOLE · s9/src/pages/pg_vna.js · VNA 矢量网络分析仪（/vna）页面级板
   功能基线：crates/app/src/pages/vna.rs
   + crates/core/src/vna.rs::{VNA_CONCEPTS（5 条）, VNA_STEPS（5 条）, VNA_USES（5 行 × 3 字段）}
   + 路由外壳：/vna 未登记 topic_quiz::TOPIC_TOPS 与 related::RELATED，页尾 0 块。
   版面：页头（身份 + 双端口测试台）→ 4 项读数 → 01 参数屏（核心概念 01–04）
        → 02 校准门（核心概念 05 + 流程 01）→ 03 测量四法（流程 02–05）
        → 04 对象册（5 行）→ 05 页尾（0 块）→ 状态 / 版式 / 契约 / 改版 / 族级。

   5 概念、5 流程与 5 行对象逐字照录 core；双端口、S 参数屏、SOLT 四件套、
   四张流程小图与对象通道分类只服务扫读，原文整句仍在每一条里。
   页面本身没有输入、判分、筛选、详情、存储或请求。真实口径见
   docs/design/modern/s9-vna-page-redesign.md。 */

/* ---------- 数据：5 条核心概念（术语 / 说明逐字照录 core） ----------
   en / key / tone / slot 是版式派生：en 只作仪器微标签，key 只摘原文里的词，
   slot 决定落点（参数屏 / 校准门 / 回波损耗条）。 */
S9.VNA_CONCEPTS = [
  {
    no: '01',
    slot: 'instrument',
    tone: 'accent',
    term: 'VNA',
    en: 'VECTOR NETWORK ANALYZER',
    desc: '矢量网络分析仪，测量器件在扫频范围内的复散射参数（S 参数）与复阻抗。',
    key: '扫频 · S 参数 · 复阻抗',
  },
  {
    no: '02',
    slot: 's11',
    tone: 'blue',
    term: 'S11',
    en: 'INPUT REFLECTION',
    desc: '输入反射系数，反映端口匹配程度（回波损耗）。',
    key: '端口匹配 · 回波损耗',
  },
  {
    no: '03',
    slot: 's21',
    tone: 'green',
    term: 'S21',
    en: 'FORWARD TRANSMISSION',
    desc: '正向传输系数，反映增益 / 插损。',
    key: '增益 / 插损',
  },
  {
    no: '04',
    slot: 'rl',
    tone: 'violet',
    term: '回波损耗',
    en: 'RETURN LOSS',
    desc: 'RL = -20·lg|Γ|，越大匹配越好。',
    /* formula + punct + tail 逐字拼回 desc；分行时逗号留在公式末尾，后半句整体换行 */
    formula: 'RL = -20·lg|Γ|',
    punct: '，',
    tail: '越大匹配越好。',
    key: '越大匹配越好',
  },
  {
    no: '05',
    slot: 'cal',
    tone: 'gold',
    term: '校准',
    en: 'CALIBRATION',
    desc: 'SOLT（短路/开路/负载/直通）校准消除系统误差，是准确测量的前提。',
    key: 'SOLT · 消除系统误差',
  },
];

/* ---------- 数据：5 步测量流程（步骤 / 说明逐字照录 core） ----------
   en / tag / key / tone / slot 是呈现派生：tag 与 key 只摘说明里出现的词。 */
S9.VNA_STEPS = [
  {
    no: '01',
    slot: 'cal',
    tone: 'gold',
    name: '校准',
    en: 'CALIBRATE',
    tag: '预热 · SOLT · 复校',
    desc: '开机预热后用校准件做 SOLT（或电子校准），每次改变频率范围 / 线缆后重新校准。',
    key: '预热 → SOLT → 变更后复校',
  },
  {
    no: '02',
    slot: 'antenna',
    tone: 'blue',
    name: '测天线',
    en: 'ANTENNA',
    tag: 'S11 · SWR · 圆图',
    desc: '接 S11 测回波损耗与史密斯圆图，找谐振点（SWR 最低）判断谐振频率与带宽。',
    key: '谐振点 = SWR 最低',
  },
  {
    no: '03',
    slot: 'filter',
    tone: 'green',
    name: '测滤波器',
    en: 'FILTER',
    tag: 'S21 · S11',
    desc: '接 S21 看通带插损与带外抑制，S11 看带内回波。',
    key: '通带插损 / 带外抑制',
  },
  {
    no: '04',
    slot: 'feedline',
    tone: 'blue',
    name: '测馈线',
    en: 'FEEDLINE',
    tag: 'S11 · TDR',
    desc: '测开路 / 短路 S11 或 TDR 模式，定位断点与故障距离。',
    key: '断点 / 故障距离',
  },
  {
    no: '05',
    slot: 'read',
    tone: 'violet',
    name: '读数',
    en: 'READ OUT',
    tag: '圆图 · SWR · 相位',
    desc: '史密斯圆图看复阻抗，SWR 圆看驻波，相位看电长度。',
    key: '复阻抗 / 驻波 / 电长度',
  },
];

/* ---------- 数据：5 行常见测量对象（对象 / 主要看 / 意义逐字照录 core） ----------
   en / glyph / tone 是呈现派生；look 只把「主要看」按 " / " 拆成 chip，
   lookText 保留原文整串，颜色只区分参数 / 读数 / 模式，不补仪器型号或测量值。 */
S9.VNA_USES = [
  {
    no: '01',
    name: '天线',
    en: 'ANTENNA',
    glyph: 'antenna',
    tone: 'blue',
    lookText: 'S11 / SWR / 圆图',
    why: '确认谐振频率与带宽，指导修剪',
  },
  {
    no: '02',
    name: '滤波器',
    en: 'FILTER',
    glyph: 'filter',
    tone: 'green',
    lookText: 'S21 / S11',
    why: '验证通带与带外抑制',
  },
  {
    no: '03',
    name: '馈线',
    en: 'FEEDLINE',
    glyph: 'feedline',
    tone: 'blue',
    lookText: 'S11 / TDR',
    why: '定位断点、测损耗',
  },
  {
    no: '04',
    name: '放大器',
    en: 'AMPLIFIER',
    glyph: 'amp',
    tone: 'green',
    lookText: 'S21 / S11',
    why: '增益与输入输出匹配',
  },
  {
    no: '05',
    name: '巴伦',
    en: 'BALUN',
    glyph: 'balun',
    tone: 'violet',
    lookText: 'S11 / 平衡度',
    why: '验证阻抗变换与平衡性能',
  },
].map(u => ({ ...u, look: u.lookText.split(' / ') }));

S9.VNA_TEXT = {
  kicker: 'VNA / SWEEP BENCH',
  title: 'VNA 矢量网络分析仪',
  en: 'VECTOR NETWORK ANALYZER',
  sub: '校准方法与天线 / 滤波器 / 馈线测量',
  params: '01 参数屏 / S-PARAMETERS',
  cal: '02 校准门 / CALIBRATION GATE',
  proc: '03 测量四法 / PROCEDURE',
  duts: '04 对象册 / DUT ROSTER',
  after: '05 页尾 / AFTER',
};

/* 35 段 = 5 概念 × 2 + 5 流程 × 2 + 5 对象 × 3；33 个唯一字符串。
   params 只数 S11 / S21 两条；standards 是原文 SOLT 括注里的四件套。 */
S9.VNA_COUNT = {
  concepts: S9.VNA_CONCEPTS.length,
  steps: S9.VNA_STEPS.length,
  uses: S9.VNA_USES.length,
  strings: S9.VNA_CONCEPTS.length * 2 + S9.VNA_STEPS.length * 2 + S9.VNA_USES.length * 3,
  unique: new Set([
    ...S9.VNA_CONCEPTS.flatMap(c => [c.term, c.desc]),
    ...S9.VNA_STEPS.flatMap(s => [s.name, s.desc]),
    ...S9.VNA_USES.flatMap(u => [u.name, u.lookText, u.why]),
  ]).size,
  params: S9.VNA_CONCEPTS.filter(c => c.slot === 's11' || c.slot === 's21').length,
  standards: 4,
  shell: 0,
};

/* ---------- 双端口测试台：P1 → DUT → P2 + S11 反射 / S21 传输 ----------
   只画两条 S 参数路径，不标频率、功率或测量读数；中文由 HTML 读数格承载。 */
S9.vnaBench = () => `<svg class="s9-vna-bench-svg" viewBox="0 0 320 156" role="img" aria-label="双端口示意：端口 1 的输入反射为 S11，经过被测件到端口 2 的正向传输为 S21；只画路径，不标频率、功率或测量读数。">
  <g class="s9-vna-bench-port" aria-hidden="true">
    <rect x="8" y="54" width="58" height="44" rx="4"></rect>
    <text x="37" y="80" text-anchor="middle">P1</text>
  </g>
  <g class="s9-vna-bench-port" aria-hidden="true">
    <rect x="254" y="54" width="58" height="44" rx="4"></rect>
    <text x="283" y="80" text-anchor="middle">P2</text>
  </g>
  <g class="s9-vna-bench-dut" aria-hidden="true">
    <rect x="128" y="42" width="64" height="68" rx="4"></rect>
    <text x="160" y="80" text-anchor="middle">DUT</text>
  </g>
  <path class="s9-vna-bench-in" d="M66 82H120" aria-hidden="true"></path>
  <path class="s9-vna-bench-in-head" d="M114 77l8 5-8 5z" aria-hidden="true"></path>
  <path class="s9-vna-bench-s11" d="M120 66H76" aria-hidden="true"></path>
  <path class="s9-vna-bench-s11-head" d="M82 61l-8 5 8 5z" aria-hidden="true"></path>
  <path class="s9-vna-bench-s21" d="M192 76H248" aria-hidden="true"></path>
  <path class="s9-vna-bench-s21-head" d="M242 71l8 5-8 5z" aria-hidden="true"></path>
  <text class="s9-vna-bench-lab s9-vna-bench-lab--s11" x="98" y="56" text-anchor="middle">S11</text>
  <text class="s9-vna-bench-lab s9-vna-bench-lab--s21" x="220" y="64" text-anchor="middle">S21</text>
</svg>`;

/* ---------- S 参数屏：S11 最低点 + S21 通带 ----------
   只画两条曲线的形态与最低点 / 通带的位置，不标频率、插损、阻抗或回波损耗读数。 */
S9.vnaSweep = () => `<svg class="s9-vna-screen-svg" viewBox="0 0 440 250" role="img" aria-label="扫频屏示意：横轴频率、纵轴幅度；S11 在谐振处最低，S21 在中段形成通带；两条曲线只表达形态，不标频率、插损或回波损耗读数。">
  <g class="s9-vna-screen-grid" aria-hidden="true">
    <path d="M44 24H420M44 62H420M44 100H420M44 138H420M44 176H420M44 214H420"></path>
    <path d="M44 24V214M106 24V214M168 24V214M230 24V214M292 24V214M354 24V214M416 24V214"></path>
  </g>
  <path class="s9-vna-screen-axis" d="M44 24V214H420" aria-hidden="true"></path>
  <path class="s9-vna-screen-s11" d="M44 88C110 96 170 190 230 196C290 190 350 96 416 88" aria-hidden="true"></path>
  <path class="s9-vna-screen-s21" d="M44 204C90 202 112 100 156 96H292C336 100 358 202 416 204" aria-hidden="true"></path>
  <path class="s9-vna-screen-min" d="M230 196V214" aria-hidden="true"></path>
  <circle class="s9-vna-screen-min-ring" cx="230" cy="196" r="7" aria-hidden="true"></circle>
  <text class="s9-vna-screen-lab" x="36" y="20" text-anchor="end">dB</text>
  <text class="s9-vna-screen-lab" x="416" y="232" text-anchor="end">f</text>
  <text class="s9-vna-screen-lab s9-vna-screen-lab--s11" x="56" y="80">S11</text>
  <text class="s9-vna-screen-lab s9-vna-screen-lab--s21" x="330" y="88">S21</text>
  <text class="s9-vna-screen-lab" x="230" y="236" text-anchor="middle">MIN</text>
</svg>`;

/* ---------- 流程小图：谐振 / 通带 / TDR 断点 / 圆图读数 ----------
   四张图只把流程 02–05 的关系画出来；不标频率、插损、阻抗或距离。 */
S9.vnaFig = (kind) => {
  const open = '<svg class="s9-vna-fig-svg" viewBox="0 0 180 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  if (kind === 'antenna') {
    return `${open}
      <g class="s9-vna-fig-grid" aria-hidden="true">
        <path d="M18 24H162M18 54H162M18 84H162M54 18V104M90 18V104M126 18V104"></path>
      </g>
      <path class="s9-vna-fig-axis" d="M18 18V104H162"></path>
      <path class="s9-vna-fig-s11" d="M18 38C54 42 72 98 90 100C108 98 126 42 162 38"></path>
      <path class="s9-vna-fig-min" d="M90 100V104"></path>
      <circle class="s9-vna-fig-ring" cx="90" cy="100" r="5"></circle>
      <text class="s9-vna-fig-lab" x="18" y="14">SWR</text>
      <text class="s9-vna-fig-lab" x="162" y="117" text-anchor="end">f</text>
      <text class="s9-vna-fig-lab" x="90" y="117" text-anchor="middle">MIN</text>
    </svg>`;
  }
  if (kind === 'filter') {
    return `${open}
      <g class="s9-vna-fig-grid" aria-hidden="true">
        <path d="M18 24H162M18 54H162M18 84H162M54 18V104M90 18V104M126 18V104"></path>
      </g>
      <rect class="s9-vna-fig-band" x="66" y="18" width="48" height="86" aria-hidden="true"></rect>
      <path class="s9-vna-fig-axis" d="M18 18V104H162"></path>
      <path class="s9-vna-fig-s21" d="M18 92C48 92 56 50 66 50H114C124 50 132 92 162 92"></path>
      <path class="s9-vna-fig-s11" d="M18 34C48 36 56 80 66 82H114C124 80 132 36 162 34"></path>
      <path class="s9-vna-fig-edge" d="M66 18V104M114 18V104"></path>
      <text class="s9-vna-fig-lab" x="18" y="14">S21 / S11</text>
      <text class="s9-vna-fig-lab" x="90" y="117" text-anchor="middle">PASS</text>
    </svg>`;
  }
  if (kind === 'feedline') {
    return `${open}
      <g class="s9-vna-fig-coax" aria-hidden="true">
        <path d="M14 30H92M106 30H166"></path>
        <circle cx="14" cy="30" r="4"></circle>
        <circle cx="166" cy="30" r="4"></circle>
        <path d="M92 24l6 6-6 6M106 24l-6 6 6 6"></path>
      </g>
      <g class="s9-vna-fig-grid" aria-hidden="true">
        <path d="M18 76H162M18 96H162M54 62V104M90 62V104M126 62V104"></path>
      </g>
      <path class="s9-vna-fig-axis" d="M18 62V104H162"></path>
      <path class="s9-vna-fig-tdr" d="M18 96H36V70H44V96H108V80H116V96H162"></path>
      <path class="s9-vna-fig-min" d="M99 30V96"></path>
      <text class="s9-vna-fig-lab" x="18" y="14">BREAK</text>
      <text class="s9-vna-fig-lab" x="18" y="117">TDR</text>
    </svg>`;
  }
  return `${open}
    <circle class="s9-vna-fig-frame" cx="82" cy="58" r="42"></circle>
    <path class="s9-vna-fig-axis" d="M40 58H124M82 16V100"></path>
    <circle class="s9-vna-fig-swr" cx="82" cy="58" r="18"></circle>
    <path class="s9-vna-fig-phase" d="M82 58L94 46"></path>
    <circle class="s9-vna-fig-dot" cx="94" cy="46" r="3"></circle>
    <text class="s9-vna-fig-lab" x="32" y="20">Γ</text>
    <text class="s9-vna-fig-lab" x="130" y="20" text-anchor="end">SWR</text>
    <text class="s9-vna-fig-lab" x="106" y="88">φ</text>
  </svg>`;
};

/* ---------- 对象字形：天线 / 滤波器 / 馈线 / 放大器 / 巴伦 ---------- */
S9.vnaGlyph = (kind) => {
  const open = '<svg class="s9-vna-glyph-svg" viewBox="0 0 44 40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    antenna: '<path d="M22 34V10M22 18L12 10M22 18l10-8M22 26L10 34M22 26l12 8M22 34l-6 4M22 34l6 4"></path>',
    filter: '<rect x="6" y="10" width="32" height="20" rx="2"></rect><path d="M10 26c4 0 5-12 9-12h6c4 0 5 12 9 12"></path>',
    feedline: '<path d="M4 20h14M26 20h14"></path><path d="M18 14l4 6-4 6M26 14l-4 6 4 6"></path>',
    amp: '<path d="M10 8L34 20L10 32z"></path><path d="M4 20h6M34 20h6"></path>',
    balun: '<path d="M14 8c-6 2-6 8 0 10s6 8 0 10"></path><path d="M30 8c6 2 6 8 0 10s-6 8 0 10"></path><path d="M22 8v24"></path>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 渲染辅助 ---------- */

S9.vnaConcept = (c) => `<article class="s9-vna-concept" id="vna-concept-${c.no}" data-tone="${c.tone}">
  <div class="s9-vna-concept-top">
    <span class="s9-vna-concept-no s9-mono" aria-hidden="true">${c.no}</span>
    <span class="s9-vna-concept-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.desc)}</p>
  <div class="s9-vna-concept-key s9-mono">${escText(c.key)}</div>
</article>`;

S9.vnaStep = (s) => `<article class="s9-vna-step" data-tone="${s.tone}">
  <div class="s9-vna-step-top">
    <span class="s9-vna-step-no s9-mono" aria-hidden="true">${s.no}</span>
    <span class="s9-vna-step-name">${escText(s.name)}</span>
    <span class="s9-vna-step-en s9-mono">${escText(s.en)}</span>
    <span class="s9-vna-step-tag s9-mono">${escText(s.tag)}</span>
  </div>
  <div class="s9-vna-step-body">
    <div class="s9-vna-step-main">
      <p>${escText(s.desc)}</p>
      <div class="s9-vna-step-key s9-mono">${escText(s.key)}</div>
    </div>
    <div class="s9-vna-step-fig">${S9.vnaFig(s.slot)}</div>
  </div>
</article>`;

S9.vnaChKind = (text) => (text === 'S11'
  ? 's11'
  : text === 'S21'
    ? 's21'
    : text === 'SWR' || text === '圆图'
      ? 'read'
      : text === 'TDR'
        ? 'mode'
        : text === '平衡度'
          ? 'balance'
          : 'other');

S9.vnaDut = (u) => `<li class="s9-vna-dut" data-tone="${u.tone}">
  <div class="s9-vna-dut-id">
    <span class="s9-vna-dut-no s9-mono" aria-hidden="true">${u.no}</span>
    <span class="s9-vna-dut-glyph">${S9.vnaGlyph(u.glyph)}</span>
    <span class="s9-vna-dut-name"><b>${escText(u.name)}</b><i class="s9-mono">${escText(u.en)}</i></span>
  </div>
  <div class="s9-vna-dut-look">${u.look.map(x => `<span class="s9-vna-ch" data-kind="${S9.vnaChKind(x)}">${escText(x)}</span>`).join('')}</div>
  <p class="s9-vna-dut-why">${escText(u.why)}</p>
</li>`;

/* ---------- 页面板 ---------- */
S9.B.pg_vna = () => {
  const C = S9.VNA_COUNT;
  const contract = S9.routeDataContract('/vna', 'equipment');
  const instr = S9.VNA_CONCEPTS.find(c => c.slot === 'instrument');
  const s11 = S9.VNA_CONCEPTS.find(c => c.slot === 's11');
  const s21 = S9.VNA_CONCEPTS.find(c => c.slot === 's21');
  const rl = S9.VNA_CONCEPTS.find(c => c.slot === 'rl');
  const calConcept = S9.VNA_CONCEPTS.find(c => c.slot === 'cal');
  const calStep = S9.VNA_STEPS.find(s => s.slot === 'cal');
  const procSteps = S9.VNA_STEPS.filter(s => s.slot !== 'cal');

  /* ---------- 页头 ---------- */
  const bench = `<div class="s9-vna-bench">
    <div class="s9-vna-bench-head"><span>双端口 / TWO-PORT</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
    <div class="s9-vna-bench-body">${S9.vnaBench()}</div>
    <div class="s9-vna-bench-read">
      <div><span class="s9-mono">S11</span><b>反射</b><i>端口匹配</i></div>
      <div><span class="s9-mono">S21</span><b>传输</b><i>增益 / 插损</i></div>
    </div>
    <p class="s9-vna-bench-note">只画两个端口与 S11 / S21 两条路径；不标频率、功率或测量读数。</p>
  </div>`;

  const head = `<div class="s9-vna-head" ${S9.attrI(1)}>
    <div class="s9-vna-head-main">
      <span class="s9-vna-kicker s9-mono">${S9.VNA_TEXT.kicker}</span>
      <div class="s9-vna-title-row">
        <h2 class="s9-h s9-vna-title">${S9.VNA_TEXT.title}</h2>
        <span class="s9-vna-title-en s9-mono">${S9.VNA_TEXT.en}</span>
        <span class="s9-vna-count s9-mono">${C.concepts} 概念 · ${C.steps} 流程 · ${C.uses} 对象 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-vna-sub">${escText(S9.VNA_TEXT.sub)}</p>
      <p class="s9-vna-intro">只读速查：先认两条 S 参数（S11 反射 / S21 传输），再在测量前完成 SOLT 校准；随后按对象接线，最后在圆图、驻波与相位上读数。本页不接仪器、不读扫频文件；页尾没有自测与相关主题。</p>
      <div class="s9-vna-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-vna-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>认参数</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>先校准</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>按对象测</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">04</b>读结果</span>
      </div>
      <div class="s9-vna-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-vna-bound"><span class="s9-mono">SCOPE</span>本页只解释参数、校准与读法；把扫频文件读成曲线属于 /vna-reader，匹配求解属于 /smith，仪器选型属于 /antenna-analyzer。</p>
    </div>
    <div class="s9-vna-head-side">${bench}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-vna-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('vna', C.params, '项', 'S 参数', 'S11 反射 / S21 传输', 'blue')}
    ${F.readoutCard('vna', C.standards, '件', '校准件', '短路/开路/负载/直通', 'gold')}
    ${F.readoutCard('vna', C.steps, '步', '测量流程', '校准 → 天线 → 滤波器 → 馈线 → 读数', 'green')}
    ${F.readoutCard('vna', C.uses, '类', '测量对象', '天线 / 滤波器 / 馈线 / 放大器 / 巴伦', 'violet')}
  </div>`;

  /* ---------- 01 参数屏 ---------- */
  const param = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vna-param-h">参数屏：VNA、S11、S21 与回波损耗</h3>
    <p class="s9-vna-intro-p">VNA 把器件的反射与传输拆成两条 S 参数：S11 看端口匹配，S21 看增益与插损；回波损耗再把 |Γ| 换算成 dB 读数。屏幕只画两条曲线的形态，不是测量结果。</p>
    <div class="s9-vna-param-body">
      <div class="s9-vna-screen">
        <div class="s9-vna-screen-head"><span>扫频屏 / SWEEP</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
        <div class="s9-vna-screen-body">${S9.vnaSweep()}</div>
        <div class="s9-vna-screen-legend" role="list" aria-label="扫频屏图例">
          <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>S11 反射</span>
          <span role="listitem" data-tone="green"><i aria-hidden="true"></i>S21 传输</span>
          <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>MIN · 最低点</span>
        </div>
        <p class="s9-vna-figure-note">两条曲线只表达「S11 有最低点、S21 有通带」的形态；不标频率、插损、阻抗或回波损耗读数。</p>
      </div>
      <div class="s9-vna-param-main">
        ${S9.vnaConcept(instr)}
        <div class="s9-vna-pair">${S9.vnaConcept(s11)}${S9.vnaConcept(s21)}</div>
        <div class="s9-vna-rl" data-tone="violet">
          <div class="s9-vna-rl-head">
            <span class="s9-vna-rl-no s9-mono" aria-hidden="true">${rl.no}</span>
            <span class="s9-vna-rl-term">${escText(rl.term)}</span>
            <span class="s9-vna-rl-en s9-mono">${escText(rl.en)}</span>
          </div>
          <p class="s9-vna-rl-line"><b class="s9-mono">${escText(rl.formula)}${escText(rl.punct)}</b><span>${escText(rl.tail)}</span></p>
        </div>
      </div>
    </div>
    <div class="s9-vna-foot">${F.note('VNA / S11 / S21 / 回波损耗四条逐字照录 ham_web_core::vna::VNA_CONCEPTS；「扫频 · S 参数 · 复阻抗」「端口匹配 · 回波损耗」「增益 / 插损」「越大匹配越好」只摘原文里的词；回波损耗整句逐字保留，公式以行内粗体强调。')}</div>
  `, { className: 's9-vna-param', attrs: `aria-labelledby="vna-param-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNA_TEXT.params, `核心概念 01–04 · ${C.params} 项 S 参数 · 原文照录`) })}`;

  /* ---------- 02 校准门 ---------- */
  const solt = [
    ['S', 'SHORT', '短路'],
    ['O', 'OPEN', '开路'],
    ['L', 'LOAD', '负载'],
    ['T', 'THRU', '直通'],
  ].map(([letter, en, cn]) => `<div class="s9-vna-solt-pip" role="listitem">
    <span class="s9-vna-solt-letter s9-mono" aria-hidden="true">${letter}</span>
    <b>${escText(cn)}</b>
    <i class="s9-mono">${en}</i>
  </div>`).join('');

  const cal = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vna-cal-h">校准门：SOLT 校准、消除系统误差与复校触发</h3>
    <p class="s9-vna-intro-p">校准是测量之前的一道门：先用 SOLT 四件套（或电子校准）消除系统误差，之后每次改频率范围或线缆都重新校准。左侧是原文，右侧只把 SOLT 与三个条件拆出来扫读。</p>
    <div class="s9-vna-cal-body">
      <div class="s9-vna-cal-text">
        <article class="s9-vna-concept s9-vna-concept--cal" data-tone="gold">
          <div class="s9-vna-concept-top">
            <span class="s9-vna-concept-no s9-mono" aria-hidden="true">${calConcept.no}</span>
            <span class="s9-vna-concept-en s9-mono">${escText(calConcept.en)}</span>
          </div>
          <h4>${escText(calConcept.term)}</h4>
          <p>${escText(calConcept.desc)}</p>
          <div class="s9-vna-concept-key s9-mono">${escText(calConcept.key)}</div>
        </article>
        <article class="s9-vna-proc" data-tone="gold">
          <div class="s9-vna-proc-top">
            <span class="s9-vna-proc-no s9-mono">STEP ${calStep.no}</span>
            <span class="s9-vna-proc-en s9-mono">${escText(calStep.en)}</span>
          </div>
          <h4>${escText(calStep.name)}</h4>
          <p>${escText(calStep.desc)}</p>
          <div class="s9-vna-proc-key s9-mono">${escText(calStep.key)}</div>
        </article>
      </div>
      <div class="s9-vna-gate">
        <div class="s9-vna-gate-head"><span>校准件 / SOLT</span><span class="s9-mono">SHORT · OPEN · LOAD · THRU</span></div>
        <div class="s9-vna-solt" role="list" aria-label="SOLT 四件套">${solt}</div>
        <div class="s9-vna-gate-flag">${F.tag('或电子校准', { tone: 'gold' })}${F.tag('消除系统误差', { tone: 'gold' })}${F.tag('准确测量的前提', { tone: 'gold' })}</div>
        <div class="s9-vna-triggers">
          <span class="s9-vna-triggers-head s9-mono">RECAL / 复校触发</span>
          <div class="s9-vna-trigger"><span class="s9-mono" aria-hidden="true">01</span><b>开机预热后</b><i>校准</i></div>
          <div class="s9-vna-trigger"><span class="s9-mono" aria-hidden="true">02</span><b>频率范围改变</b><i>重新校准</i></div>
          <div class="s9-vna-trigger"><span class="s9-mono" aria-hidden="true">03</span><b>线缆改变</b><i>重新校准</i></div>
        </div>
        <p class="s9-vna-figure-note">四件套由原文「SOLT（短路/开路/负载/直通）」展开；三条触发把流程 01 的条件拆开列出，整句仍在左侧。</p>
      </div>
    </div>
    <div class="s9-vna-foot">${F.note('校准定义（核心概念 05）与流程 01 逐字照录；SOLT 四件套、「或电子校准」「消除系统误差」「准确测量的前提」与三条触发只重排原文里的词，不补校准步骤、标准件型号或误差模型。')}</div>
  `, { className: 's9-vna-cal', attrs: `aria-labelledby="vna-cal-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNA_TEXT.cal, `核心概念 05 + 流程 01 · SOLT 四件套`) })}`;

  /* ---------- 03 测量四法 ---------- */
  const proc = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vna-proc-h">测量四法：测天线、测滤波器、测馈线、读数</h3>
    <p class="s9-vna-intro-p">校准完成后按对象接线：天线看 S11 的谐振与带宽，滤波器看 S21 的通带与带外，馈线看 S11 / TDR 的断点，最后在三个读数面上收口。四张图只画关系，不标读数。</p>
    <div class="s9-vna-step-grid">${procSteps.map(S9.vnaStep).join('')}</div>
    <div class="s9-vna-foot">${F.note('四步逐字照录 ham_web_core::vna::VNA_STEPS 的 02–05；四张图只画「谐振点最低 / 通带有无 / 断点回波 / 三个读数面」的关系，不标频率、插损、阻抗或距离。')}</div>
  `, { className: 's9-vna-proc-panel', attrs: `aria-labelledby="vna-proc-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNA_TEXT.proc, `流程 02–05 · 4 张示意图 · 原文照录`) })}`;

  /* ---------- 04 对象册 ---------- */
  const dutKey = [
    ['s11', 'S11 · 反射参数'],
    ['s21', 'S21 · 传输参数'],
    ['read', 'SWR / 圆图 · 读数'],
    ['mode', 'TDR · 模式'],
    ['balance', '平衡度 · 指标'],
  ].map(([kind, label]) => `<span role="listitem" data-kind="${kind}"><i aria-hidden="true"></i>${escText(label)}</span>`).join('');

  const duts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vna-duts-h">常见测量对象：天线、滤波器、馈线、放大器、巴伦</h3>
    <p class="s9-vna-intro-p">同一台 VNA 按对象换接法与读数：S11 与 S21 是两条参数通道，SWR、圆图、TDR 与平衡度是读数或模式。下表只重排原文，不补仪器型号、测量值或端口功率。</p>
    <div class="s9-vna-dut-key" role="list" aria-label="对象通道图例">${dutKey}</div>
    <div class="s9-vna-dut-head" aria-hidden="true"><span>对象</span><span>主要看</span><span>意义</span></div>
    <ol class="s9-vna-duts" aria-label="常见测量对象">${S9.VNA_USES.map(S9.vnaDut).join('')}</ol>
    <div class="s9-vna-foot">${F.note('5 行 × 3 字段逐字照录 ham_web_core::vna::VNA_USES；「主要看」按 / 拆成 chip，顺序与用词照原文，颜色只区分参数 / 读数 / 模式；不补仪器型号、测量值或端口功率。')}</div>
  `, { className: 's9-vna-duts-panel', attrs: `aria-labelledby="vna-duts-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNA_TEXT.duts, `${C.uses} 行 × 3 字段 · 原文照录`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vna-after-h">页尾：自测、相关主题与溯源的缺席说明</h3>
    <div class="s9-vna-after-body">
      <div class="s9-vna-after-cell">
        <div class="s9-vna-after-head"><span class="s9-vna-after-no s9-mono">01</span><span class="s9-vna-after-flag s9-mono">未登记 · 不出现</span></div>
        <div class="s9-vna-after-figure"><span class="s9-vna-after-num s9-mono">0</span><span class="s9-vna-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/vna 未登记 topic_quiz::TOPIC_TOPS；路由外壳不追加自测块。</p>
      </div>
      <div class="s9-vna-after-cell">
        <div class="s9-vna-after-head"><span class="s9-vna-after-no s9-mono">02</span><span class="s9-vna-after-flag s9-mono">未登记 · 不出现</span></div>
        <div class="s9-vna-after-figure"><span class="s9-vna-after-num s9-mono">0</span><span class="s9-vna-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <p class="s9-note">/vna 未登记 related::RELATED；路由外壳不追加相关主题块。</p>
      </div>
      <div class="s9-vna-after-cell">
        <div class="s9-vna-after-head"><span class="s9-vna-after-no s9-mono">03</span><span class="s9-vna-after-flag s9-mono">未挂载</span></div>
        <div class="s9-vna-after-figure"><span class="s9-vna-after-num s9-mono">—</span><span class="s9-vna-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">VnaPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-vna-after-foot">${F.note('页尾三格是缺席说明：自测与相关主题未在 core 登记，VnaPage 也未挂 ProvenanceNote；不补假按钮、假题目或假链接。')}</div>
  `, { className: 's9-vna-after', attrs: `aria-labelledby="vna-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.VNA_TEXT.after, '路由外壳 · 0 块 · 缺席说明') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['5 概念', '5 条逐字显示：01 参数屏 + 05 校准门', '单测钉住'],
    ['5 流程', '01 校准进门；02–05 四法', '单测钉住'],
    ['5 对象', '5 行逐字显示；「主要看」按 / 拆分', '单测钉住'],
    ['35 段原文', '5×2 + 5×2 + 5×3 全部上页', '原文照录'],
    ['双端口图', '只画 P1 / DUT / P2 与 S11 / S21 路径；「示意」可见', '呈现派生'],
    ['S 参数屏', '只画最低点与通带；「示意」可见', '呈现派生'],
    ['SOLT 门', '四件套 + 三条触发；整句仍在左侧', '呈现派生'],
    ['流程四图', '四张图只画关系；不标读数', '呈现派生'],
    ['对象通道', 'chip 颜色只分区；原文整串在行内', '呈现派生'],
    ['页尾自测', '未登记，0 题，整块不出现', '缺席'],
    ['相关主题', '未登记，0 条，整块不出现', '缺席'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '0 条；/vna 未进入 core::search 索引', '缺席'],
    ['译文缺失', 'en / es 缺译回退中文；S11 / S21 / VNA 等参数名不译', '译文层'],
    ['窄屏', '单列重排，图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求，无加载 / 错误态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：5 概念、5 流程与 5 行对象都是编译期常量，页面不发请求。页尾 0 块是「未登记」，不是空态错误。', { tone: 'info' })}
      <div class="s9-vna-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足或相关主题未登记；本页两者都未登记，因此页尾稳定为 0 块。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-vna-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-vna-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-vna-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-vna-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 360px 双端口台；4 项读数一行；01 左屏右卡；02 左文右门；03 2×2 四法；04 三列对象行；05 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），双端口台整宽且 ≤ 460px；读数仍 4 格（≤720 转 2×2）；01 / 02 纵排；03 单列；04 两列行（意义跨行）；05 三格（≤900 单列）。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 / 02 / 03 / 04 / 05 全部单列；四法卡小图落在正文下方；对象行逐行堆叠。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 35 段原文；长句换行不截断，双端口台、S 参数屏与四张小图按容器缩放，不横向滚。')}
    </div>
    <div class="s9-vna-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾 0 块。')}</div>
  `, { className: 's9-vna-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-vna-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条：术语 / 说明（逐字）`, 'ham_web_core::vna::VNA_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('测量流程'), `${C.steps} 条：步骤 / 说明（逐字）`, 'ham_web_core::vna::VNA_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('常见测量对象'), `${C.uses} 行 × 3 字段：对象 / 主要看 / 意义（逐字）`, 'ham_web_core::vna::VNA_USES', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '核心概念 / 测量流程 / 常见测量对象', 'radio.key-concepts-heading · knowledge.measurement-procedure · knowledge.common-measurement-targets', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.concepts} 概念 · ${C.steps} 流程 · ${C.uses} 对象 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('双端口图'), 'P1 → DUT → P2 + S11 / S21 两条路径', '本页按 S11 输入反射 / S21 正向传输绘制', F.badge('示意样本')],
          [F.mono('S 参数屏'), 'S11 最低点 + S21 通带两条曲线', '本页按四条概念画形态，不标读数', F.badge('示意样本')],
          [F.mono('SOLT 四件套'), 'SHORT / OPEN / LOAD / THRU + 短路 / 开路 / 负载 / 直通', '原文 SOLT 括注展开', F.badge('呈现派生')],
          [F.mono('复校触发'), '预热 / 频率范围 / 线缆三行', '流程 01 条件拆分，整句仍在左侧', F.badge('呈现派生')],
          [F.mono('流程四图'), '谐振 / 通带 / TDR 断点 / 圆图读数', '本页按流程 02–05 画关系，不标读数', F.badge('示意样本')],
          [F.mono('对象通道分类'), 'S11 / S21 / SWR / 圆图 / TDR / 平衡度', '「主要看」按 / 拆分；颜色只分区', F.badge('呈现派生')],
          [F.mono('页尾自测'), '0 题', '/vna 未登记 topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          [F.mono('相关主题'), '0 条', '/vna 未登记 related::RELATED', F.badge('未登记')],
          [F.mono('溯源'), '无', 'VnaPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), '0 条', '/vna 未进入 core::search 索引', F.badge('未登记')],
          [F.mono('多语言'), `标题 / 副标题 / 区块标题走 t()；${C.strings} 段正文挂 vna.json（28 条译文，S11 / S21 / VNA 等参数名不译）`, 'data/knowledge-i18n/{en,es}/vna.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（vna_data_populated 断言：概念 ≥ 4 / 流程与对象非空）；页尾 0 块不是错误', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '读数 /vna-reader、匹配 /smith、仪器 /antenna-analyzer、馈线 /feedline', '本页不引用工具读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.concepts} × 2 + ${C.steps} × 2 + ${C.uses} × 3；${C.unique} 个唯一字符串。双端口、参数屏、SOLT 门、四张流程小图与对象通道分类都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题未登记，路由外壳不追加块；本页不请求题库、不读存档、不进入站内搜索索引。')}
  `, { className: 's9-vna-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 三张等权卡片的第一块', '页头 + **双端口测试台** + 4 项读数 + 四步读法；先看到两个端口与两条 S 参数'],
    ['结构', '概念 / 流程 / 对象三块平铺', '**参数屏 → 校准门 → 测量四法 → 对象册**；按「认参数 → 先校准 → 按对象测 → 读结果」重排'],
    ['概念', '5 条术语塞在一张两列卡里', '**01 参数屏**：VNA 定义 + S11 / S21 两张卡 + 回波损耗公式条；校准单独成门'],
    ['校准', '概念第 5 条与流程第 1 步分散在两块', '**02 校准门**：定义 + 流程 + SOLT 四件套 + 三条复校触发'],
    ['流程', '5 行编号文本', '**03 测量四法**：2×2 卡 + 每步一张小图 + 通道标签；校准移到门'],
    ['对象', '三列表格，5 行等权', '**04 对象册**：对象字形 + 原文「主要看」chip + 意义；按参数 / 读数 / 模式分区'],
    ['页尾', '没有自测与相关主题，页面直接结束', '**05 页尾 0 块**：三格缺席说明；不补假按钮或假链接'],
    ['手机', '单列文本；长页滚过两块才见对象表', '单列重排；读数 2×2、对象册逐行堆叠；35 段原文不截断，横向溢出 0'],
    ['视觉', '与全站知识页同构的卡片流', '仪器语言：双端口、扫频屏、SOLT 门、圆图小图；示意全部带可见标注'],
    ['能力', '5 概念 + 5 流程 + 5 对象', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-vna-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-vna-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-vna-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-vna-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 双端口台 + 读法）→ 4 项读数 → 01 参数屏 → 02 校准门 → 03 测量四法 → 04 对象册 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条概念 + ${C.steps} 步流程 + ${C.uses} 行对象 + 1 张双端口图 + 1 张扫频屏 + 1 道 SOLT 门 + 4 张流程小图；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/vna-reader VNA 读数；/antenna-analyzer 天线分析仪；/smith 史密斯圆图与匹配；/feedline 天线匹配与馈线；/tools 小工具。本页只做静态速查。'],
          ['覆盖路由', '/vna · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-vna-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · SWEEP BENCH', 'tools 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-vna-page">
    ${head}
    ${readout}
    ${param}
    ${cal}
    ${proc}
    ${duts}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
