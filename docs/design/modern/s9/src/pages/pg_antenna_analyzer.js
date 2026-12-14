/* S9 CONSOLE · s9/src/pages/pg_antenna_analyzer.js · 天线分析仪与史密斯圆图（/antenna-analyzer）页面级板
   功能基线：crates/app/src/pages/antenna_analyzer.rs
   + crates/core/src/antenna_analyzer.rs::{ANALYZER_TOOLS（3 行）, SMITH_CONCEPTS（4 条）,
     ANALYZER_USES（4 条）, ANALYZER_TIPS（4 条）}
   + 路由外壳：/antenna-analyzer → topic_quiz 分类「天线」（自测 3 题）与 related 3 条。
   版面：页头（身份 + 史密斯盘 + 读法）→ 4 项读数 → 01 测量工具
        → 02 史密斯圆图 → 03 测量应用 → 04 使用要点 → 05 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   3 行工具 × 3 字段 + 4 概念 × 2 + 4 应用 × 2 + 4 条要点 = 29 段逐字照录 core；
   圆图几何、仪表卡、选型条、扫频示意与四张要点小图只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-antenna-analyzer-page-redesign.md。 */

/* ---------- 数据：3 种测量工具（名称 / 类型 / 说明逐字照录 core） ----------
   en / read / use 是呈现派生：en 只作仪器微标签，read 只摘原文里写出的读数，
   use 只把原文用途压成一句选型提示，不补参数、型号或新的测量能力。 */

S9.ANZ_TOOLS = [
  {
    no: '01',
    key: 'nanovna',
    tone: 'blue',
    en: 'VNA',
    name: 'NanoVNA',
    type: '矢量网络分析仪',
    read: 'S11 / 驻波比 / 阻抗 / 史密斯圆图',
    use: '看阻抗与圆图',
    text: '低成本便携 VNA，测 S11、驻波比、阻抗、史密斯圆图，DIY 时代标配。',
  },
  {
    no: '02',
    key: 'analyzer',
    tone: 'accent',
    en: 'ANALYZER',
    name: '天分仪（Antenna Analyzer）',
    type: '驻波比/阻抗分析',
    read: '驻波比 / 谐振频率',
    use: '只扫驻波与谐振',
    text: '手持专用仪表，扫描天线驻波比与谐振频率，操作简单。',
  },
  {
    no: '03',
    key: 'swr',
    tone: 'gold',
    en: 'SWR METER',
    name: '驻波表 SWR Meter',
    type: '驻波比测量',
    read: '正反向功率 / 匹配状态',
    use: '在线监视匹配',
    text: '串接馈线测量正反向功率，实时监视匹配状态。',
  },
];

/* ---------- 数据：4 条史密斯圆图概念（术语 / 说明逐字照录 core） ----------
   mark 与图上的 01–04 对应；key 只摘原文里的读数词，不新增阻抗点或驻波数值。 */

S9.ANZ_CONCEPTS = [
  {
    no: '01',
    key: 'chart',
    tone: 'blue',
    term: '史密斯圆图',
    short: '整张 Γ 平面',
    text: '把复数阻抗（电阻 + 电抗）映射到一个圆内，直观显示阻抗与匹配状态。',
  },
  {
    no: '02',
    key: 'center',
    tone: 'accent',
    term: '圆心',
    short: '50Ω · 1:1',
    text: '对应系统特性阻抗（通常 50Ω），圆心处驻波比 = 1:1，完全匹配。',
  },
  {
    no: '03',
    key: 'swr-ring',
    tone: 'gold',
    term: '等驻波圆',
    short: '同一圆 · 同一 SWR',
    text: '同一圆上的点驻波比相同，离圆心越远驻波比越大、匹配越差。',
  },
  {
    no: '04',
    key: 'reactance',
    tone: 'green',
    term: '感性与容性',
    short: '上 +jX / 下 -jX',
    text: '圆图上半部分为感性（+jX），下半部分为容性（-jX）。',
  },
];

/* ---------- 数据：4 条测量应用（名称 / 说明逐字照录 core） ----------
   read 只把原文的动作链压成一行，不补扫频参数、补偿元件值或馈线型号。 */

S9.ANZ_USES = [
  {
    no: '01',
    key: 'resonance',
    tone: 'blue',
    name: '找谐振点',
    read: '扫描 → 最低点',
    text: '扫描频率，驻波比最低处即为天线谐振频率。',
  },
  {
    no: '02',
    key: 'bandwidth',
    tone: 'green',
    name: '看带宽',
    read: 'SWR ≤ 2:1 的范围',
    text: '驻波比 ≤ 2:1 的频率范围，即天线可用带宽。',
  },
  {
    no: '03',
    key: 'reactance',
    tone: 'accent',
    name: '判阻抗性质',
    read: '偏感 / 偏容 → 补偿',
    text: '谐振点偏感性/容性，决定需加电容还是电感补偿。',
  },
  {
    no: '04',
    key: 'feedline',
    tone: 'gold',
    name: '验证馈线',
    read: '已知负载 → 损耗 / 电气长度',
    text: '配合已知负载检查馈线损耗与电气长度。',
  },
];

/* ---------- 数据：4 条使用要点（逐字照录 core） ----------
   name / tag 是呈现派生：只把原文里的场景压成短标签，做法与数值仍在整句里。 */

S9.ANZ_TIPS = [
  {
    no: '01',
    key: 'cal',
    tone: 'blue',
    name: '先校准',
    tag: 'SOL',
    text: '测量前先校准（开路 / 短路 / 50Ω 负载），尤其 NanoVNA 需做 SOL 校准。',
  },
  {
    no: '02',
    key: 'env',
    tone: 'green',
    name: '远离金属',
    tag: '位置',
    text: '测量天线时应远离金属物与人体，避免影响谐振频率读数。',
  },
  {
    no: '03',
    key: 'trim',
    tone: 'accent',
    name: '边调边扫',
    tag: '修剪',
    text: '谐振频率偏高可加长振子，偏低则剪短，边调边扫频。',
  },
  {
    no: '04',
    key: 'noise',
    tone: 'gold',
    name: '选带宽',
    tag: '干扰',
    text: 'VNA 输出功率极低，测量时附近强信号可能干扰，选择合适带宽。',
  },
];

S9.ANZ_TEXT = {
  kicker: 'ANTENNAS / ANALYZER',
  title: '天线分析仪与史密斯圆图',
  en: 'ANTENNA ANALYZER & SMITH CHART',
  sub: 'NanoVNA · 阻抗测量 · 驻波比判断',
  tools: '01 测量工具 / INSTRUMENTS',
  chart: '02 史密斯圆图 / SMITH CHART',
  uses: '03 测量应用 / MEASUREMENT',
  tips: '04 使用要点 / FIELD NOTES',
  after: '05 页尾 / AFTER',
};

/* core::related::RELATED['/antenna-analyzer'] 的三条目标（顺序即外壳展示顺序）。 */
S9.ANZ_RELATED = [
  { name: '天线调试', route: '/antenna-tuning' },
  { name: '测量仪表', route: '/meters' },
  { name: '天线建模', route: '/antenna-modeling' },
];

/* 29 段 = 3 行 × 3 字段 + 4 概念 × 2 + 4 应用 × 2 + 4 条要点；搜索 15 条 = 3 + 4 + 4 + 4。 */
S9.ANZ_COUNT = {
  tools: S9.ANZ_TOOLS.length,
  concepts: S9.ANZ_CONCEPTS.length,
  uses: S9.ANZ_USES.length,
  tips: S9.ANZ_TIPS.length,
  strings: S9.ANZ_TOOLS.length * 3 + S9.ANZ_CONCEPTS.length * 2 + S9.ANZ_USES.length * 2 + S9.ANZ_TIPS.length,
  search: S9.ANZ_TOOLS.length + S9.ANZ_CONCEPTS.length + S9.ANZ_USES.length + S9.ANZ_TIPS.length,
  quiz: 3,
  related: S9.ANZ_RELATED.length,
};

/* ---------- 史密斯圆图（Γ 平面几何示意） ----------
   圆心 (180,160)、半径 132；等电阻圆与等电抗弧按归一化阻抗精确计算，
   等驻波圆只画 3 圈、不标 SWR 数值；标记 01–04 与右侧四条概念对应。
   图中不放中文：中文由 HTML 图例承载，避免 SVG 文字被最小字号兜底挤位。 */

S9.anzChartSvg = (kind = 'full') => {
  const mark = (x, y, n) => `<g class="s9-anz-mark" transform="translate(${x} ${y})">
    <circle r="8"></circle>
    <text class="s9-anz-mark-text" text-anchor="middle" dominant-baseline="central">${n}</text>
  </g>`;
  if (kind === 'mini') {
    const label = '史密斯圆图小盘：圆内为复数阻抗映射，圆心对应 50Ω 与驻波比 1:1；同一等驻波圆上驻波比相同，离圆心越远驻波比越大；上半部分为感性 +jX，下半部分为容性 -jX。只画几何关系，不标测量阻抗或驻波读数。';
    return `<svg class="s9-anz-chart-svg" data-kind="mini" viewBox="0 0 220 200" role="img" aria-label="${label}">
      <g class="s9-anz-chart-frame" aria-hidden="true">
        <circle cx="110" cy="100" r="82"></circle>
        <line x1="14" y1="100" x2="206" y2="100"></line>
      </g>
      <g class="s9-anz-chart-grid" aria-hidden="true">
        <circle cx="151" cy="100" r="41"></circle>
        <path d="M192 100 A82 82 0 0 1 110 18"></path>
        <path d="M192 100 A82 82 0 0 0 110 182"></path>
      </g>
      <g class="s9-anz-chart-swr" aria-hidden="true">
        <circle cx="110" cy="100" r="41"></circle>
        <circle cx="110" cy="100" r="27"></circle>
      </g>
      <g class="s9-anz-chart-marks" aria-hidden="true">
        <path class="s9-anz-chart-leader" d="M44 38L58 52"></path>
        <path class="s9-anz-chart-leader" d="M176 32L168 42"></path>
        ${mark(38, 30, '01')}
        ${mark(110, 100, '02')}
        ${mark(139, 71, '03')}
        ${mark(184, 24, '04')}
      </g>
      <text class="s9-anz-chart-cap" x="110" y="10" text-anchor="middle">+jX</text>
      <text class="s9-anz-chart-cap" x="110" y="196" text-anchor="middle">-jX</text>
      <text class="s9-anz-chart-cap" x="14" y="94">Γ</text>
      <text class="s9-anz-chart-center" x="110" y="128" text-anchor="middle">50 Ω · 1:1</text>
    </svg>`;
  }
  const grid = `<g class="s9-anz-chart-grid">
      <circle cx="224" cy="160" r="88"></circle>
      <circle cx="246" cy="160" r="66"></circle>
      <circle cx="268" cy="160" r="44"></circle>
      <circle cx="290" cy="160" r="22"></circle>
      <path d="M312 160 A132 132 0 0 1 180 28"></path>
      <path d="M312 160 A66 66 0 0 1 246 94"></path>
      <path d="M312 160 A264 264 0 0 1 187.8 128.9"></path>
      <path d="M312 160 A132 132 0 0 0 180 292"></path>
      <path d="M312 160 A66 66 0 0 0 246 226"></path>
      <path d="M312 160 A264 264 0 0 0 187.8 191.1"></path>
    </g>`;
  const swr = `<g class="s9-anz-chart-swr">
      <circle cx="180" cy="160" r="66"></circle>
      <circle cx="180" cy="160" r="44"></circle>
      <circle cx="180" cy="160" r="26"></circle>
    </g>`;
  const label = '史密斯圆图示意：圆内为复数阻抗映射，圆心对应 50Ω 与驻波比 1:1；同一等驻波圆上驻波比相同，离圆心越远驻波比越大；上半部分为感性 +jX，下半部分为容性 -jX。圆图只画几何关系，不标测量阻抗或驻波读数。';
  return `<svg class="s9-anz-chart-svg" data-kind="full" viewBox="0 0 360 320" role="img" aria-label="${label}">
    <g class="s9-anz-chart-frame" aria-hidden="true">
      <circle cx="180" cy="160" r="132"></circle>
      <line x1="40" y1="160" x2="320" y2="160"></line>
    </g>
    ${grid}
    ${swr}
    <g class="s9-anz-chart-marks" aria-hidden="true">
      <path class="s9-anz-chart-leader" d="M72 60L94 82"></path>
      <path class="s9-anz-chart-leader" d="M282 48L273 67"></path>
      ${mark(66, 52, '01')}
      ${mark(180, 160, '02')}
      ${mark(226.7, 113.3, '03')}
      ${mark(286, 40, '04')}
    </g>
    <text class="s9-anz-chart-cap" x="180" y="16" text-anchor="middle">+jX</text>
    <text class="s9-anz-chart-cap" x="180" y="312" text-anchor="middle">-jX</text>
    <text class="s9-anz-chart-cap" x="36" y="152">Γ</text>
    <text class="s9-anz-chart-center" x="180" y="196" text-anchor="middle">50 Ω · 1:1</text>
  </svg>`;
};

S9.anzPlate = () => `<div class="s9-anz-plate">
  <div class="s9-anz-plate-head"><span>史密斯盘 / SMITH CHART</span><span class="s9-mono">示意 · 非测量</span></div>
  <div class="s9-anz-plate-body">
    ${S9.anzChartSvg('mini')}
    <div class="s9-anz-plate-legend" role="list" aria-label="史密斯圆图四概念">
      ${S9.ANZ_CONCEPTS.map((c) => `<span role="listitem" data-tone="${c.tone}"><i class="s9-mono" aria-hidden="true">${c.no}</i>${escText(c.term)}</span>`).join('')}
    </div>
  </div>
  <p class="s9-anz-plate-note">只画 Γ 平面与四个概念的位置；不标测量阻抗、驻波读数或仪器型号。</p>
</div>`;

/* ---------- 扫频示意：谐振点 + ≤2:1 带宽 ----------
   只复述 01 找谐振点与 02 看带宽两句话；不画 1.5、不标频率与驻波读数。 */

S9.anzSweepSvg = () => {
  const label = '扫频示意图：横轴频率、纵轴驻波比；曲线最低点为谐振点，驻波比 2:1 以下的一段为可用带宽。示意图不标频率与驻波读数，不是测量结果。';
  return `<svg class="s9-anz-sweep-svg" viewBox="0 0 360 220" role="img" aria-label="${label}">
    <g class="s9-anz-sweep-grid" aria-hidden="true">
      <path d="M36 78H336M36 158H336M96 40V188M156 40V188M216 40V188M276 40V188"></path>
    </g>
    <rect class="s9-anz-sweep-band" x="148" y="40" width="66" height="148" aria-hidden="true"></rect>
    <path class="s9-anz-sweep-axis" d="M36 40V188H336" aria-hidden="true"></path>
    <path class="s9-anz-sweep-th" d="M36 118H336" aria-hidden="true"></path>
    <path class="s9-anz-sweep-curve" d="M40 66C96 78 142 118 180 176C218 118 264 78 320 66" aria-hidden="true"></path>
    <circle class="s9-anz-sweep-dot" cx="180" cy="176" r="3.6" aria-hidden="true"></circle>
    <circle class="s9-anz-sweep-ring" cx="180" cy="176" r="8" aria-hidden="true"></circle>
    <text class="s9-anz-sweep-lab" x="36" y="30">SWR</text>
    <text class="s9-anz-sweep-lab" x="336" y="206" text-anchor="end">f</text>
    <text class="s9-anz-sweep-th-lab" x="330" y="112" text-anchor="end">2:1</text>
  </svg>`;
};

S9.anzSweep = () => `<div class="s9-anz-sweep">
  <div class="s9-anz-sweep-head"><span>扫频 / SWEEP</span><span class="s9-mono">示意 · 非测量</span></div>
  <div class="s9-anz-sweep-body">${S9.anzSweepSvg()}</div>
  <div class="s9-anz-sweep-legend" role="list" aria-label="扫频示意图例">
    <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>扫频曲线</span>
    <span role="listitem" data-tone="accent"><i aria-hidden="true"></i>谐振点 · 最低处</span>
    <span role="listitem" data-tone="green"><i aria-hidden="true"></i>SWR ≤ 2:1 · 带宽</span>
  </div>
  <p class="s9-anz-sweep-note">只画「最低处是谐振、≤ 2:1 的范围是带宽」的关系；不标频率与驻波读数。</p>
</div>`;

/* ---------- 仪器小图：三张卡各画自己的读数形态，不承担真实读数 ---------- */

S9.anzToolFig = (key) => {
  const open = '<svg class="s9-anz-fig" viewBox="0 0 120 72" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">';
  if (key === 'nanovna') {
    return `${open}
      <rect x="8" y="10" width="104" height="52" rx="4"></rect>
      <rect class="s9-anz-fig-screen" x="16" y="18" width="54" height="36" rx="2"></rect>
      <circle class="s9-anz-fig-soft" cx="45" cy="36" r="14"></circle>
      <path class="s9-anz-fig-soft" d="M31 36H59"></path>
      <path class="s9-anz-fig-trace" d="M31 36C37 28 53 44 59 36"></path>
      <circle class="s9-anz-fig-dot" cx="51" cy="31" r="2.4"></circle>
      <circle cx="88" cy="28" r="9"></circle>
      <path d="M88 28l5-3"></path>
      <path d="M78 48h20M78 54h20"></path>
      <path d="M98 20v16"></path>
    </svg>`;
  }
  if (key === 'analyzer') {
    return `${open}
      <rect x="8" y="10" width="104" height="52" rx="4"></rect>
      <rect class="s9-anz-fig-screen" x="16" y="18" width="54" height="36" rx="2"></rect>
      <path class="s9-anz-fig-soft" d="M20 30H66"></path>
      <path class="s9-anz-fig-trace" d="M20 26C30 28 38 46 42 48C46 46 54 28 66 26"></path>
      <path class="s9-anz-fig-dot" d="M42 44V52"></path>
      <circle cx="88" cy="28" r="9"></circle>
      <path d="M88 28l-5-3"></path>
      <path d="M78 48h20M78 54h20"></path>
      <path d="M100 20v16"></path>
    </svg>`;
  }
  return `${open}
    <rect x="8" y="10" width="104" height="52" rx="4"></rect>
    <path class="s9-anz-fig-soft" d="M20 50A18 18 0 0 1 56 50"></path>
    <path class="s9-anz-fig-trace" d="M38 50l9-12"></path>
    <circle class="s9-anz-fig-dot" cx="38" cy="50" r="2.2"></circle>
    <path class="s9-anz-fig-soft" d="M20 58H56"></path>
    <rect class="s9-anz-fig-trace" x="72" y="22" width="26" height="8" rx="1"></rect>
    <rect class="s9-anz-fig-soft" x="72" y="38" width="18" height="8" rx="1"></rect>
    <path class="s9-anz-fig-soft" d="M72 54h26"></path>
  </svg>`;
};

/* ---------- 要点小图：校准 / 位置 / 修剪 / 干扰 ---------- */

S9.anzTipFig = (key) => {
  const open = '<svg class="s9-anz-fig" viewBox="0 0 120 72" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">';
  if (key === 'cal') {
    return `${open}
      <circle cx="26" cy="30" r="10"></circle>
      <path d="M26 20v-5M26 45v5"></path>
      <rect x="52" y="22" width="16" height="16" rx="2"></rect>
      <path d="M60 30v6"></path>
      <rect x="86" y="22" width="20" height="16" rx="2"></rect>
      <path d="M90 26v8M94 26v8M98 26v8M102 26v8"></path>
      <text class="s9-anz-fig-lab" x="26" y="56" text-anchor="middle">OPEN</text>
      <text class="s9-anz-fig-lab" x="60" y="56" text-anchor="middle">SHORT</text>
      <text class="s9-anz-fig-lab" x="96" y="56" text-anchor="middle">50Ω</text>
    </svg>`;
  }
  if (key === 'env') {
    return `${open}
      <path class="s9-anz-fig-soft" d="M26 58V18M26 26L14 38M26 32L38 20"></path>
      <path class="s9-anz-fig-danger" d="M26 12a22 22 0 0 1 22 22"></path>
      <path class="s9-anz-fig-danger" d="M26 12a22 22 0 0 0-22 22"></path>
      <circle cx="86" cy="24" r="5"></circle>
      <path d="M86 29v14M86 34l-8 8M86 34l8 8M86 43l-6 12M86 43l6 12"></path>
      <rect x="54" y="48" width="18" height="10" rx="1"></rect>
      <path class="s9-anz-fig-danger" d="M52 46l22 14"></path>
      <text class="s9-anz-fig-lab" x="26" y="66" text-anchor="middle">METAL / BODY</text>
    </svg>`;
  }
  if (key === 'trim') {
    return `${open}
      <path d="M18 36H102"></path>
      <path class="s9-anz-fig-trace" d="M18 36H8M18 36h-1"></path>
      <path class="s9-anz-fig-soft" d="M14 30l-6 6 6 6"></path>
      <path class="s9-anz-fig-soft" d="M94 30l6 6-6 6"></path>
      <text class="s9-anz-fig-lab" x="10" y="24">+</text>
      <text class="s9-anz-fig-lab" x="104" y="24" text-anchor="end">-</text>
      <text class="s9-anz-fig-lab" x="10" y="58">LONG</text>
      <text class="s9-anz-fig-lab" x="104" y="58" text-anchor="end">SHORT</text>
    </svg>`;
  }
  return `${open}
    <rect x="8" y="20" width="34" height="26" rx="3"></rect>
    <path class="s9-anz-fig-trace" d="M14 34c3-5 6 5 9 0s6 5 9 0"></path>
    <path class="s9-anz-fig-soft" d="M50 12v44"></path>
    <path class="s9-anz-fig-danger" d="M62 20l8 8-10 4 10 10-8 8"></path>
    <path class="s9-anz-fig-soft" d="M62 16a20 20 0 0 1 0 40"></path>
    <text class="s9-anz-fig-lab" x="12" y="58">WEAK</text>
    <text class="s9-anz-fig-lab" x="84" y="58" text-anchor="end">STRONG</text>
  </svg>`;
};

/* ---------- 渲染辅助 ---------- */


S9.anzToolCard = (t) => `<article class="s9-anz-tool" id="anz-tool-${t.key}" data-tone="${t.tone}">
  <div class="s9-anz-tool-top">
    <span class="s9-anz-tool-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-anz-tool-type">${escText(t.type)}</span>
    <span class="s9-anz-tool-en s9-mono">${escText(t.en)}</span>
  </div>
  <h4 class="s9-anz-tool-name">${escText(t.name)}</h4>
  <p class="s9-anz-tool-text">${escText(t.text)}</p>
  <div class="s9-anz-tool-figure">${S9.anzToolFig(t.key)}</div>
  <div class="s9-anz-tool-read"><span>原文读数</span><b>${escText(t.read)}</b></div>
  <div class="s9-anz-tool-use"><span>选型</span><b>${escText(t.use)}</b></div>
</article>`;

S9.anzConcept = (c) => `<li class="s9-anz-concept" id="anz-concept-${c.key}" data-tone="${c.tone}">
  <span class="s9-anz-concept-no s9-mono" aria-hidden="true">${c.no}</span>
  <div class="s9-anz-concept-main">
    <div class="s9-anz-concept-top">
      <h4>${escText(c.term)}</h4>
      <span class="s9-anz-concept-key s9-mono">${escText(c.short)}</span>
    </div>
    <p>${escText(c.text)}</p>
  </div>
</li>`;

S9.anzUse = (u) => `<li class="s9-anz-use" id="anz-use-${u.key}" data-tone="${u.tone}">
  <span class="s9-anz-use-no s9-mono" aria-hidden="true">${u.no}</span>
  <div class="s9-anz-use-main">
    <div class="s9-anz-use-top">
      <h4>${escText(u.name)}</h4>
      <span class="s9-anz-use-read s9-mono">${escText(u.read)}</span>
    </div>
    <p>${escText(u.text)}</p>
  </div>
</li>`;

S9.anzTip = (t) => `<li class="s9-anz-tip" id="anz-tip-${t.key}" data-tone="${t.tone}">
  <span class="s9-anz-tip-no s9-mono" aria-hidden="true">${t.no}</span>
  <div class="s9-anz-tip-main">
    <div class="s9-anz-tip-top">
      <h4>${escText(t.name)}</h4>
      <span class="s9-anz-tip-tag s9-mono">${escText(t.tag)}</span>
    </div>
    <p>${escText(t.text)}</p>
  </div>
  <div class="s9-anz-tip-figure">${S9.anzTipFig(t.key)}</div>
</li>`;

/* ---------- 页面板 ---------- */

S9.B.pg_antenna_analyzer = () => {
  const C = S9.ANZ_COUNT;
  const contract = S9.routeDataContract('/antenna-analyzer', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-anz-head" ${S9.attrI(1)}>
    <div class="s9-anz-head-main">
      <span class="s9-anz-kicker s9-mono">${S9.ANZ_TEXT.kicker}</span>
      <div class="s9-anz-title-row">
        <h2 class="s9-h s9-anz-title">${S9.ANZ_TEXT.title}</h2>
        <span class="s9-anz-title-en s9-mono">${S9.ANZ_TEXT.en}</span>
        <span class="s9-anz-count s9-mono">${C.tools} 工具 · ${C.concepts} 概念 · ${C.uses} 应用 · ${C.tips} 要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-anz-sub">${escText(S9.ANZ_TEXT.sub)}</p>
      <p class="s9-anz-intro">只读速查：先用三类仪器拿到读数，再在圆图上读匹配，最后用扫频找谐振、量带宽、判阻抗性质并验证馈线。页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加。</p>
      <div class="s9-anz-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-anz-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>选工具</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>读圆图</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>量天线</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">04</b>守条件</span>
      </div>
      <div class="s9-anz-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-anz-bound"><span class="s9-mono">SCOPE</span>只读速查 · 不含仪器型号参数、校准流程细节、扫频数据或匹配计算；圆图与扫频图是示意，不是测量结果。</p>
    </div>
    <div class="s9-anz-head-side">${S9.anzPlate()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-anz-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('anz', C.tools, '类', '测量工具', 'VNA / 天分仪 / 驻波表', 'blue')}
    ${F.readoutCard('anz', C.concepts, '条', '圆图概念', '圆图 / 圆心 / 等驻波圆 / 感性与容性', 'accent')}
    ${F.readoutCard('anz', C.uses, '条', '测量应用', '谐振 / 带宽 / 阻抗性质 / 馈线', 'green')}
    ${F.readoutCard('anz', C.tips, '条', '使用要点', '先校准 / 远离金属 / 边调边扫 / 选带宽', 'gold')}
  </div>`;

  /* ---------- 01 测量工具 ---------- */
  const tools = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="anz-tools-h">测量工具：NanoVNA、天分仪、驻波表</h3>
    <p class="s9-anz-intro-p">三类工具不是同一种测量：VNA 看 S11 与全参数，天分仪扫驻波与谐振，驻波表串在馈线里看正反向功率。卡片下方的「选型」只把原文用途压成一句提示。</p>
    <div class="s9-anz-tool-grid">${S9.ANZ_TOOLS.map(S9.anzToolCard).join('')}</div>
    <div class="s9-anz-tool-guide"><span class="s9-mono" aria-hidden="true">SELECT</span>看阻抗与圆图 → NanoVNA；只扫驻波与谐振 → 天分仪；在线监视匹配 → 驻波表。<i>呈现派生 · 只摘原文用途</i></div>
    <div class="s9-anz-foot">${F.note('3 行 × 3 字段逐字照录 ham_web_core::antenna_analyzer::ANALYZER_TOOLS；VNA / ANALYZER / SWR METER、「原文读数」与「选型」是呈现派生，不补型号、价格或测量精度。')}</div>
  `, { className: 's9-anz-tools-panel', attrs: `aria-labelledby="anz-tools-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.ANZ_TEXT.tools, `${C.tools} 类 · 三种测量位置 · 原文照录`) })}`;

  /* ---------- 02 史密斯圆图 ---------- */
  const chart = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="anz-chart-h">史密斯圆图概念：圆图、圆心、等驻波圆、感性与容性</h3>
    <p class="s9-anz-intro-p">圆图把复数阻抗映射到一个圆内：先看圆心（50Ω / 1:1），再看离圆心的距离（等驻波圆），最后看在上半还是下半（±jX）。四个编号与图上标记一一对应。</p>
    <div class="s9-anz-chart-layout">
      <div class="s9-anz-chart-wrap">
        <div class="s9-anz-chart-head"><span>Γ 平面 / SMITH CHART</span><span class="s9-mono">示意 · 非测量</span></div>
        <div class="s9-anz-chart-body">${S9.anzChartSvg('full')}</div>
        <div class="s9-anz-chart-read" role="list" aria-label="圆图读法顺序">
          ${S9.ANZ_CONCEPTS.map((c) => `<span role="listitem" data-tone="${c.tone}"><b class="s9-mono">${c.no}</b>${escText(c.term)}</span>`).join('')}
        </div>
        <p class="s9-anz-chart-note">圆图是 Γ 平面几何示意；01–04 标记对应右侧四条原文，不标测量阻抗或驻波读数。</p>
      </div>
      <ol class="s9-anz-concepts" aria-label="四条史密斯圆图概念">${S9.ANZ_CONCEPTS.map(S9.anzConcept).join('')}</ol>
    </div>
    <div class="s9-anz-foot">${F.note('4 条术语与说明逐字照录 ham_web_core::antenna_analyzer::SMITH_CONCEPTS；等电阻圆、等电抗弧与等驻波圆只是 Γ 平面几何，01–04 标记、短语与读法顺序是呈现派生，不新增阻抗点或驻波数值。')}</div>
  `, { className: 's9-anz-chart-panel', attrs: `aria-labelledby="anz-chart-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.ANZ_TEXT.chart, `${C.concepts} 条概念 · Γ 平面几何示意 · 原文照录`) })}`;

  /* ---------- 03 测量应用 ---------- */
  const uses = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="anz-uses-h">测量应用：找谐振点、看带宽、判阻抗性质、验证馈线</h3>
    <p class="s9-anz-intro-p">扫频回答「谐振在哪、带宽多宽」，单点测量回答「偏感还是偏容」「馈线是否可信」。左侧只画谐振点与 ≤ 2:1 带宽的关系，右侧四条是原文。</p>
    <div class="s9-anz-use-grid">
      <div class="s9-anz-use-figure">${S9.anzSweep()}</div>
      <ol class="s9-anz-use-list" aria-label="四条测量应用">${S9.ANZ_USES.map(S9.anzUse).join('')}</ol>
    </div>
    <div class="s9-anz-foot">${F.note('4 条名称与说明逐字照录 ham_web_core::antenna_analyzer::ANALYZER_USES；「扫描 → 最低点」「≤ 2:1 的范围」「偏感 / 偏容 → 补偿」「已知负载 → 损耗 / 电气长度」只摘原文动作，不补扫频参数、补偿元件值或馈线型号。')}</div>
  `, { className: 's9-anz-uses-panel', attrs: `aria-labelledby="anz-uses-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.ANZ_TEXT.uses, `${C.uses} 条 · 扫频与单点测量 · 原文照录`) })}`;

  /* ---------- 04 使用要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="anz-tips-h">使用要点：先校准、远离金属、边调边扫、选带宽</h3>
    <p class="s9-anz-intro-p">四条都是让读数可信的条件：先做 SOL 校准，天线远离金属与人，动过振子就复扫，VNA 输出低时选合适带宽。短标签从原文摘出，整句在行内。</p>
    <ol class="s9-anz-tips" aria-label="四条使用要点">${S9.ANZ_TIPS.map(S9.anzTip).join('')}</ol>
    <div class="s9-anz-foot">${F.note('4 条逐字照录 ham_web_core::antenna_analyzer::ANALYZER_TIPS；01–04、四条短标签与四张小图是呈现派生，不补校准步骤、剪切长度或仪器参数。')}</div>
  `, { className: 's9-anz-tips-panel', attrs: `aria-labelledby="anz-tips-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.ANZ_TEXT.tips, `${C.tips} 条 · 测量条件 · 原文照录`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="anz-after-h">页尾：自测 3 题与相关主题 3 条</h3>
    <div class="s9-anz-after-body">
      <div class="s9-anz-after-cell">
        <div class="s9-anz-after-head"><span class="s9-anz-after-no s9-mono">01</span><span class="s9-anz-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-anz-after-figure"><span class="s9-anz-after-num s9-mono">${C.quiz}</span><span class="s9-anz-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /antenna-analyzer → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-anz-after-cell">
        <div class="s9-anz-after-head"><span class="s9-anz-after-no s9-mono">02</span><span class="s9-anz-after-flag s9-mono">静态登记 · ${C.related} 条</span></div>
        <div class="s9-anz-after-topics">${S9.ANZ_RELATED.map((topic) => {
    const board = routeBoardId(topic.route);
    return `<a class="s9-anz-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(topic.name)}</a>`;
  }).join('')}</div>
        <h4>相关主题</h4>
        <p class="s9-note">3 条由 core::related::RELATED 登记：天线调试 / 测量仪表 / 天线建模；跳转后离开本页。</p>
      </div>
    </div>
    <div class="s9-anz-after-foot">${F.note('页尾两块由路由外壳追加，不属于本页数据契约；AntennaAnalyzerPage 未挂 ProvenanceNote，本页没有溯源行。设计不补一条没有来源戳的「依据」，也不复制题库题目。')}</div>
  `, { className: 's9-anz-after', attrs: `aria-labelledby="anz-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.ANZ_TEXT.after, '路由外壳 · 2 块 · 页面无溯源行') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['3 类工具', '每卡保留名称 / 类型 / 说明；不画骨架屏', '单测钉住'],
    ['4 条概念', '四条逐字显示；圆图标记 01–04 与行号一致', '单测钉住'],
    ['4 条应用', '四条逐字显示；扫频图只画关系', '单测钉住'],
    ['4 条要点', '四条逐字显示；短标签从原文摘出', '单测钉住'],
    ['29 段原文', '3×3 + 4×2 + 4×2 + 4 全部上页', '原文照录'],
    ['史密斯盘', '小图与全图都只画 Γ 平面几何；「示意 · 非测量」可见', '呈现派生'],
    ['扫频示意', '只标谐振点与 ≤ 2:1 带宽；「示意 · 非测量」可见', '呈现派生'],
    ['仪器与要点小图', '五张小图各画读数形态或测量条件；对读屏隐藏，原文在卡内', '呈现派生'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 3 条：天线调试 / 测量仪表 / 天线建模', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；NanoVNA 与公式单位不译', '译文层'],
    ['站内搜索', '3 类工具 + 4 概念 + 4 应用 + 4 要点共 15 条入索引，落到本页', '外壳能力'],
    ['窄屏', '页头、工具、圆图、应用与要点单列；圆图与扫频图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求，无加载 / 错误态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：3 类工具、4 条概念、4 条应用与 4 条要点都是编译期常量，页面不发请求。', { tone: 'info' })}
      <div class="s9-anz-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-anz-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-anz-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-anz-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-anz-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 360px 史密斯盘；4 项读数一行；01 三张工具卡；02 左图右 4 行概念；03 左扫频右 4 行应用；04 四行要点（右侧 140px 小图）；05 两格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），史密斯盘整宽且 ≤ 460px；读数 2 × 2；01 三卡（≤900 单列）；02 图整宽 + 概念 2 × 2；03 图整宽 + 应用 2 × 2；04 小图落在主文下方；05 两格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2 × 2；01 单列；02 图整宽、概念单列；03 图整宽、应用单列；04 单列、小图整宽；05 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 29 段原文；长句换行不截断，圆图与扫频图按容器缩放，不横向滚。')}
    </div>
    <div class="s9-anz-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-anz-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-anz-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('测量工具'), `${C.tools} 行 × 3 字段：名称 / 类型 / 说明（逐字）`, 'ham_web_core::antenna_analyzer::ANALYZER_TOOLS', F.badge('静态数据', 'accent')],
          [F.mono('圆图概念'), `${C.concepts} 条：术语 / 说明（逐字）`, 'ham_web_core::antenna_analyzer::SMITH_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('测量应用'), `${C.uses} 条：名称 / 说明（逐字）`, 'ham_web_core::antenna_analyzer::ANALYZER_USES', F.badge('静态数据', 'accent')],
          [F.mono('使用要点'), `${C.tips} 条（逐字）`, 'ham_web_core::antenna_analyzer::ANALYZER_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '测量工具 / 史密斯圆图概念 / 测量应用 / 使用要点', 'common.measuring-tools · common.smith-chart-concepts · common.measurement-uses · radio.usage-notes', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.tools} 工具 · ${C.concepts} 概念 · ${C.uses} 应用 · ${C.tips} 要点 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('圆图几何'), '等电阻圆 / 等电抗弧 / 3 圈等驻波圆 / 01–04 标记', '本页按 Γ 平面几何绘制，不标测量阻抗或 SWR 数值', F.badge('示意样本')],
          [F.mono('仪器卡派生'), 'VNA / ANALYZER / SWR METER、原文读数与选型句', '本页从 3 行说明摘出，不补型号与参数', F.badge('呈现派生')],
          [F.mono('扫频示意'), '谐振点最低 + SWR ≤ 2:1 带宽', '本页按应用 01 / 02 画关系，不标频率与读数', F.badge('示意样本')],
          [F.mono('要点小图'), '校准三件套 / 金属与人体 / 加长与剪短 / 弱信号与强干扰', '本页按四条要点画关系，不补校准步骤与数值', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/antenna-analyzer → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可空')],
          [F.mono('相关主题'), '天线调试 / 测量仪表 / 天线建模 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（3 工具 + 4 概念 + 4 应用 + 4 要点）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.strings} 段正文经 kt_tracked 挂知识库词典（en / es；NanoVNA 与公式不译）；标题 / 副标题与四个区块标题走 t()`, 'data/knowledge-i18n/{en,es}/antenna_analyzer.json（28 条）+ data/i18n', F.badge('译文层')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennaAnalyzerPage', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空（analyzer_data_populated 断言）；只有外壳块可为空', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '不含仪器型号参数、SOL 校准细节、扫频数据与匹配计算；/vna、/meters、/smith、/tools 各有专页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = 3 行 × 3 字段 + 4 概念 × 2 + 4 应用 × 2 + 4 条要点；搜索 ${C.search} 条 = 3 + 4 + 4 + 4。圆图、仪器卡、选型条、扫频图与四张小图都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块标题的英文小标（INSTRUMENTS / SMITH CHART / MEASUREMENT / FIELD NOTES）是设计标注，不是产品译文。')}
  `, { className: 's9-anz-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 四张等权面板', '页头 + **史密斯盘** + 4 项读数 + 四步读法；先看到圆图、圆心与等驻波圆'],
    ['结构', '测量工具表 / 圆图概念 / 测量应用 / 使用要点，四块互不相干', '**01 工具 → 02 圆图 → 03 应用 → 04 要点**；先选仪器，再读匹配，再用扫频量天线，最后守测量条件'],
    ['工具', '一张三列表格，三行等权', '**三张仪器卡**：类型 + 原文 + 原文读数 + 选型提示 + 仪器小图；表格的「类型 / 说明」仍在卡内'],
    ['圆图', '四条术语 + 说明，没有图', '**大圆图 + 01–04 标记 + 读法顺序**：圆心 50Ω、等驻波圆、上半 +jX / 下半 -jX 一眼可见'],
    ['应用', '四条名称 + 说明，没有读数关系', '**扫频图 + 四行应用**：谐振点最低、≤ 2:1 为带宽；判性质与验证馈线逐行读'],
    ['要点', '四条圆点列表', '**四行条件轨道**：01–04 + 短标签 + 原文 + 小图；不加勾选框或进度'],
    ['手机', '单列文本', '单列重排；圆图与扫频图整宽；29 段原文不截断，横向溢出 0'],
    ['页尾', '自测 3 题 + 相关主题 3 条；无溯源', '同一位置；相关主题 3 条可点，明确「本页没有溯源行」'],
    ['能力', '3 工具 + 4 概念 + 4 应用 + 4 要点 + 自测 + 相关', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
    ['数据', '四组 core 常量', '同一四组常量；29 段原文逐字照录，图示只复述原文关系'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-anz-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-analyzer-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-anz-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-anz-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 史密斯盘 + 读法）→ 4 项读数 → 01 测量工具 → 02 史密斯圆图 → 03 测量应用 → 04 使用要点 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.tools} 类工具 + ${C.concepts} 条概念 + ${C.uses} 条应用 + ${C.tips} 条要点 + 1 张圆图 + 1 张扫频示意 + 3 题自测 + 3 条相关；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/antenna-tuning 天线调试；/vna VNA 矢量网络分析仪；/meters 测量仪表；/smith 史密斯圆图与匹配；/measurement-lab 测量实验室。'],
          ['覆盖路由', '/antenna-analyzer · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-anz-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ANALYZER BENCH', 'tools 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-anz-page">
    ${head}
    ${readout}
    ${tools}
    ${chart}
    ${uses}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
