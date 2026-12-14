/* S9 CONSOLE · s9/src/pages/pg_antenna_modeling.js · 天线建模软件（/antenna-modeling）页面级板
   功能基线：crates/app/src/pages/antenna_modeling/
   （antenna_modeling_page.rs + pattern_plot.rs + dipole_calculator.rs + yagi_calculator.rs + vertical_calculator.rs）
   + crates/core/src/antenna_modeling.rs::{MODELING_SOFTWARE（4 款）, MODELING_STEPS（4 步）, MODELING_TIPS（4 条）}
   + crates/core/src/antenna_design.rs::{yagi_dims, vertical_dims} + antenna_pattern.rs::{PatternKind（11 型）, pattern, elevation_pattern}
   + 路由外壳：/antenna-modeling → topic_quiz 分类「天线」（自测 3 题）与 related 3 条。
   版面：页头（身份 + 建模链路 + 读法）→ 4 项读数 → 01 方向图台（11 型，纯 CSS 切换）
        → 02 三联尺寸估算 → 03 软件与流程 → 04 要点与工具 → 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   4 款软件、4 条软件说明、4 步流程、4 段流程说明与 4 条要点共 24 个条目位 / 19 组中文键逐字照录 core；
   11 型方向图标签逐字照录 PatternKind::label()，曲线按 core 的 gain() 公式采样归一化。
   页头建模链路的词、读法格、几何草图、软件台账与方向图三态只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-antenna-modeling-page-redesign.md。 */

/* ---------- 数据：4 款常用建模软件（名称 / 类型 / 说明逐字照录 core） ---------- */
S9.AMT_SOFTWARE = [
  {
    no: '01',
    name: 'EZNEC',
    type: '免费',
    tone: 'accent',
    note: '基于矩量法（NEC 内核），界面友好，经典首选；作者 2022 年退休后已免费发布。',
  },
  {
    no: '02',
    name: 'MMANA-GAL',
    type: '免费',
    tone: 'blue',
    note: '免费天线建模与优化，界面简洁。',
  },
  {
    no: '03',
    name: '4NEC2',
    type: '免费',
    tone: 'green',
    note: 'NEC2 内核的免费建模工具，功能全面。',
  },
  {
    no: '04',
    name: 'NEC2 内核',
    type: '算法',
    tone: 'gold',
    note: '数值电磁学代码，计算天线的方向图与阻抗。',
  },
];

/* ---------- 数据：4 步建模流程（步骤名 / 说明逐字照录 core；words 只摘原文动作） ---------- */
S9.AMT_STEPS = [
  {
    no: '01',
    key: 'model',
    tone: 'blue',
    name: '建模',
    words: '坐标 · 线径 · 材料',
    text: '输入振子坐标、线径、材料，定义天线几何结构。',
  },
  {
    no: '02',
    key: 'band',
    tone: 'accent',
    name: '设频段',
    words: '频率范围 · 地面 · 高度',
    text: '指定仿真频率范围，设置地面类型与架设高度。',
  },
  {
    no: '03',
    key: 'solve',
    tone: 'green',
    name: '求解',
    words: '阻抗 · 驻波比 · 方向图',
    text: '运行求解器，得到阻抗、驻波比与方向图。',
  },
  {
    no: '04',
    key: 'tune',
    tone: 'gold',
    name: '优化',
    words: '尺寸 · 驻波比 · 增益',
    text: '调整尺寸观察驻波比与增益变化，迭代到满意。',
  },
];

/* ---------- 数据：4 条使用要点（逐字照录 core；name / short 只摘原文短语） ---------- */
S9.AMT_TIPS = [
  {
    no: 'T1',
    tone: 'accent',
    name: '先建模后动手',
    short: '先算后剪',
    text: '先建模后动手，仿真能大幅减少天线调试的试错成本。',
  },
  {
    no: 'T2',
    tone: 'blue',
    name: '环境会改结果',
    short: '装好还要微调',
    text: '仿真结果受地面与周围环境影响，实际架设后仍需微调。',
  },
  {
    no: 'T3',
    tone: 'gold',
    name: '线径与分段',
    short: '分段太少会不准',
    text: '注意线径与分段数设置，分段过少会导致结果不准。',
  },
  {
    no: 'T4',
    tone: 'green',
    name: '免费够了',
    short: '免费工具够用',
    text: '免费工具（MMANA-GAL / 4NEC2）足以满足绝大多数业余需求。',
  },
];

/* ---------- 数据：11 型方向图（名称逐字照录 PatternKind::label()）
   shape / peak / use / note 只摘 core 注释与旧页原文里的词与数字，不补增益曲线或读数。 ---------- */
S9.AMT_PATTERNS = [
  {
    id: 'p1',
    key: 'dipole-e',
    group: 'az',
    tone: 'accent',
    name: '偶极子 E 面',
    en: 'DIPOLE E',
    shape: '「8」字形',
    peak: '90° / 270°',
    use: '双向 · DX',
    note: '最大辐射垂直于振子，轴向为零。',
  },
  {
    id: 'p2',
    key: 'dipole-h',
    group: 'az',
    tone: 'accent',
    name: '偶极子 H 面',
    en: 'DIPOLE H',
    shape: '全向圆',
    peak: '0–360° 全向',
    use: '全向',
    note: '水平面全向；只有垂直架设的偶极子，水平面方位图才是 H 面。',
  },
  {
    id: 'p3',
    key: 'yagi3',
    group: 'az',
    tone: 'accent',
    name: '三单元 Yagi',
    en: 'YAGI 3',
    shape: '前向主瓣 · 后瓣约 −20 dB',
    peak: '0° 前向',
    use: 'DX · 定向',
    note: '前向主瓣，后瓣显著被抑制。',
  },
  {
    id: 'p4',
    key: 'yagi2',
    group: 'az',
    tone: 'accent',
    name: '二单元 Yagi',
    en: 'YAGI 2',
    shape: '前向主瓣 · 后瓣约 −10 dB',
    peak: '0° 前向',
    use: '入门定向',
    note: '反射器 + 激励振子；后瓣比三单元大。',
  },
  {
    id: 'p5',
    key: 'yagi4',
    group: 'az',
    tone: 'accent',
    name: '四单元 Yagi',
    en: 'YAGI 4',
    shape: '窄前向主瓣 · 后瓣约 −22 dB',
    peak: '0° 前向',
    use: '远距 DX',
    note: '主瓣更尖锐、后瓣更小。',
  },
  {
    id: 'p6',
    key: 'square',
    group: 'az',
    tone: 'accent',
    name: '方形环天线',
    en: 'SQUARE LOOP',
    shape: '近全向 · 4 向略强',
    peak: '边中点方向',
    use: '多方向',
    note: '水平面近似全向，方位起伏约 2 dB。',
  },
  {
    id: 'p7',
    key: 'delta',
    group: 'az',
    tone: 'accent',
    name: '三角环天线',
    en: 'DELTA LOOP',
    shape: '近全向 · 3 向略强',
    peak: '三个方向',
    use: '多方向',
    note: '水平面近似全向，方向性很弱。',
  },
  {
    id: 'p8',
    key: 'vertical',
    group: 'el',
    tone: 'blue',
    name: '垂直天线',
    en: 'VERTICAL',
    shape: '低仰角主瓣',
    peak: '0° 地平线',
    use: 'DX',
    note: '1/4λ 接地，低仰角主瓣。',
  },
  {
    id: 'p9',
    key: 'vertical-gp',
    group: 'el',
    tone: 'blue',
    name: '垂直天线（地网）',
    en: 'VERTICAL + GP',
    shape: '更低 · 更集中的低仰角主瓣',
    peak: '0° 地平线',
    use: 'DX',
    note: '地网改善地面损耗，主瓣比无地网垂直更低。',
  },
  {
    id: 'p10',
    key: 'dipole-el',
    group: 'el',
    tone: 'blue',
    name: '偶极子（架高可调）',
    en: 'DIPOLE @ HEIGHT',
    shape: '主瓣随架高移动',
    peak: '0.25λ 天顶 · 0.50λ 约 30° · 1.00λ 约 14.5°',
    use: 'NVIS ↔ DX',
    note: '低架主瓣朝上，高架压低仰角。',
  },
  {
    id: 'p11',
    key: 'loop',
    group: 'el',
    tone: 'blue',
    name: '水平环天线',
    en: 'HORIZONTAL LOOP',
    shape: '高仰角主瓣',
    peak: '90° 天顶',
    use: 'NVIS 近距',
    note: '1λ 水平环，高仰角主瓣最强。',
  },
];

/* ---------- 数据：5 个关联计算器（标签与 /tools 锚点照录旧页） ---------- */
S9.AMT_TOOLS = [
  { no: '01', label: '天线长度', path: '/tools#antenna-length' },
  { no: '02', label: '线圈 / Yagi 振子', path: '/tools#coil-yagi' },
  { no: '03', label: '驻波比换算', path: '/tools#swr' },
  { no: '04', label: '馈线损耗', path: '/tools#feedline-loss' },
  { no: '05', label: '增益换算', path: '/tools#gain-conversion' },
];

/* core::related::RELATED['/antenna-modeling'] 的三条目标（顺序即外壳展示顺序）。 */
S9.AMT_RELATED = [
  { name: '天线分析仪', route: '/antenna-analyzer' },
  { name: '天线 DIY', route: '/antenna-diy' },
  { name: '天线型式', route: '/antennas' },
];

S9.AMT_TEXT = {
  kicker: 'ANTENNAS / ANTENNA MODELING',
  title: '天线建模软件',
  en: 'ANTENNA MODELING',
  sub: 'EZNEC · MMANA-GAL · 4NEC2',
  scope: '只做速查与估算：11 种归一化方向图 + 3 个尺寸估算器 + 4 款软件与 4 步流程；不连接求解器、不上传模型、不保存设计。',
  intro: '先估尺寸，再看方向图：偶极 / Yagi / 垂直三个估算器回答「建多大」，11 种归一化方向图回答「长什么样」，软件与流程回答「怎么算」。估算器只在本地按公式计算；方向图是 core 采样出来的示意曲线，不是仿真结果。',
};

S9.AMT_COUNT = {
  software: S9.AMT_SOFTWARE.length,
  steps: S9.AMT_STEPS.length,
  tips: S9.AMT_TIPS.length,
  azimuth: S9.AMT_PATTERNS.filter((p) => p.group === 'az').length,
  elevation: S9.AMT_PATTERNS.filter((p) => p.group === 'el').length,
  patterns: S9.AMT_PATTERNS.length,
  calculators: 3,
  tools: S9.AMT_TOOLS.length,
  related: S9.AMT_RELATED.length,
  quiz: 3,
  // 4 软件 + 4 步 + 4 条要点 = 12 条知识命中；另 1 条页面入口由外壳登记。
  search: 12 + 1,
  // knowledge-i18n/{en,es}/antenna_modeling.json 的 19 组键：24 个条目位里有 5 处重复（免费 × 2 等）。
  i18n: 19,
  entries: 24,
};

/* ---------- 方向图数学：与 crates/core/src/antenna_pattern.rs::gain 同一口径 ---------- */
S9.amtGain = (key, thetaDeg, heightWl = 0.5) => {
  const t = thetaDeg * Math.PI / 180;
  const c = Math.cos(t);
  switch (key) {
    case 'dipole-e':
      return Math.abs(Math.sin(t));
    case 'dipole-h':
      return 1;
    case 'yagi3':
      return c >= 0 ? c ** 3 : Math.abs(c) ** 3 * 0.01;
    case 'yagi2':
      return c >= 0 ? Math.abs(c) ** 2.5 : Math.abs(c) ** 2.5 * 0.1;
    case 'yagi4':
      return c >= 0 ? Math.abs(c) ** 3.5 : Math.abs(c) ** 3.5 * 0.006;
    case 'square':
      return 0.9 + 0.1 * Math.cos(4 * t);
    case 'delta':
      return 0.9 + 0.1 * Math.cos(3 * t);
    case 'vertical':
      return Math.max(0, c);
    case 'vertical-gp':
      return Math.max(0, c) ** 1.15;
    case 'dipole-el':
      return Math.abs(Math.sin(2 * Math.PI * heightWl * Math.sin(t)));
    case 'loop':
      return Math.max(0, Math.sin(t));
    default:
      return 0;
  }
};

S9.amtPathAt = (pattern, cx, cy, radius, heightWl = 0.5, steps = 72) => {
  const span = pattern.group === 'el' ? 90 : 360;
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const theta = span * i / steps;
    const g = Math.max(0, Math.min(1, S9.amtGain(pattern.key, theta, heightWl)));
    const a = theta * Math.PI / 180;
    const x = cx + g * radius * Math.cos(a);
    const y = cy - g * radius * Math.sin(a);
    d += `${i ? ' L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} Z`;
};

S9.amtPath = (pattern, heightWl = 0.5) => S9.amtPathAt(pattern, 180, 180, 150, heightWl, 72);

/* 小字形：方位图画整圆，仰角图画 0–90° 扇区。只表达形状，不标读数。 */
S9.amtMini = (pattern) => {
  const elevation = pattern.group === 'el';
  const path = elevation
    ? S9.amtPathAt(pattern, 3, 21, 18, 0.5, 72)
    : S9.amtPathAt(pattern, 12, 12, 9, 0.5, 72);
  const grid = elevation
    ? '<path class="s9-amt-mini-grid" d="M21 21A18 18 0 0 0 3 3"></path><path class="s9-amt-mini-grid" d="M21 21H3M3 21V3"></path>'
    : '<circle class="s9-amt-mini-grid" cx="12" cy="12" r="9"></circle>';
  return `<svg class="s9-amt-tab-svg" viewBox="0 0 24 24" aria-hidden="true">${grid}<path class="s9-amt-mini-shape" d="${path}"></path></svg>`;
};

/* 架高三态：0.25λ / 0.50λ / 1.00λ，只表达主瓣随架高移动，不是读数。 */
S9.amtHeightMini = (heightWl) => {
  const pattern = { key: 'dipole-el', group: 'el' };
  return `<svg class="s9-amt-hstate-svg" viewBox="0 0 80 80" aria-hidden="true">
    <path class="s9-amt-hstate-grid" d="M72 72A64 64 0 0 0 8 8"></path>
    <path class="s9-amt-hstate-grid" d="M72 72H4M8 72V8"></path>
    <path class="s9-amt-hstate-shape" d="${S9.amtPathAt(pattern, 8, 72, 64, heightWl, 72)}"></path>
  </svg>`;
};

/* ---------- 三张几何草图：只标尺寸关系，数值在右侧读数格里 ---------- */
S9.amtSketch = (key) => {
  if (key === 'dipole') {
    return `<svg class="s9-amt-sketch-svg" viewBox="0 0 160 84" fill="none" aria-hidden="true">
      <path class="s9-amt-sk-wire" d="M16 26H144"></path>
      <circle class="s9-amt-sk-feed" cx="80" cy="26" r="2.4"></circle>
      <path class="s9-amt-sk-dash" d="M80 26V10"></path>
      <text class="s9-amt-sk-lab" x="86" y="12">h ≈ 150/f</text>
      <path class="s9-amt-sk-dim" d="M16 44H144M16 40v8M144 40v8"></path>
      <text class="s9-amt-sk-lab" x="80" y="58" text-anchor="middle">L</text>
      <text class="s9-amt-sk-mono" x="46" y="72" text-anchor="middle">L/2</text>
      <text class="s9-amt-sk-mono" x="114" y="72" text-anchor="middle">L/2</text>
      <path class="s9-amt-sk-dash" d="M80 44v14"></path>
    </svg>`;
  }
  if (key === 'yagi') {
    return `<svg class="s9-amt-sketch-svg" viewBox="0 0 160 84" fill="none" aria-hidden="true">
      <path class="s9-amt-sk-boom" d="M12 44H148"></path>
      <path class="s9-amt-sk-wire" d="M28 16V72M68 22V66M104 26V62M136 30V58"></path>
      <circle class="s9-amt-sk-feed" cx="68" cy="44" r="2.4"></circle>
      <text class="s9-amt-sk-mono" x="28" y="12" text-anchor="middle">R</text>
      <text class="s9-amt-sk-mono" x="68" y="18" text-anchor="middle">D</text>
      <text class="s9-amt-sk-mono" x="104" y="22" text-anchor="middle">1</text>
      <text class="s9-amt-sk-mono" x="136" y="26" text-anchor="middle">2</text>
      <path class="s9-amt-sk-dim" d="M28 78H68M28 74v8M68 74v8"></path>
      <path class="s9-amt-sk-dim" d="M104 78H136M104 74v8M136 74v8"></path>
      <text class="s9-amt-sk-mono" x="48" y="72" text-anchor="middle">S1</text>
      <text class="s9-amt-sk-mono" x="120" y="72" text-anchor="middle">S2</text>
    </svg>`;
  }
  return `<svg class="s9-amt-sketch-svg" viewBox="0 0 160 84" fill="none" aria-hidden="true">
    <path class="s9-amt-sk-wire" d="M80 12V66"></path>
    <path class="s9-amt-sk-ground" d="M24 66H136"></path>
    <path class="s9-amt-sk-radial" d="M80 66L40 76M80 66L120 76"></path>
    <circle class="s9-amt-sk-feed" cx="80" cy="66" r="2.4"></circle>
    <path class="s9-amt-sk-dim" d="M92 12H98V66H92M92 12h12M92 66h12"></path>
    <text class="s9-amt-sk-mono" x="104" y="42" transform="rotate(90 104 42)">1/4λ · k</text>
    <text class="s9-amt-sk-lab" x="80" y="82" text-anchor="middle">RADIAL 1/4λ · 1.05</text>
  </svg>`;
};

/* ---------- 建模链路微字形：只表达一步的动作，不承担读数 ---------- */
S9.amtStepGlyph = (key) => {
  const common = 'class="s9-amt-pipe-svg" viewBox="0 0 40 24" fill="none" aria-hidden="true"';
  if (key === 'model') {
    return `<svg ${common} aria-hidden="true">
      <path class="s9-amt-pipe-wire" d="M5 12h30"></path>
      <circle class="s9-amt-pipe-dot" cx="12" cy="12" r="1.6"></circle>
      <circle class="s9-amt-pipe-dot" cx="20" cy="12" r="1.6"></circle>
      <circle class="s9-amt-pipe-dot" cx="28" cy="12" r="1.6"></circle>
      <path class="s9-amt-pipe-mark" d="M5 5v14M35 5v14"></path>
    </svg>`;
  }
  if (key === 'band') {
    return `<svg ${common} aria-hidden="true">
      <path class="s9-amt-pipe-axis" d="M4 12h32"></path>
      <path class="s9-amt-pipe-mark" d="M13 6v12M27 6v12"></path>
      <path class="s9-amt-pipe-band" d="M13 12h14"></path>
    </svg>`;
  }
  if (key === 'solve') {
    return `<svg ${common} aria-hidden="true">
      <path class="s9-amt-pipe-axis" d="M20 20V4M6 12h28"></path>
      <path class="s9-amt-pipe-lobe" d="M20 12c-5 0-9-2-9-6s4-6 9-6 9 2 9 6-4 6-9 6zM20 12c-5 0-9 2-9 6s4 6 9 6 9-2 9-6-4-6-9-6z"></path>
    </svg>`;
  }
  return `<svg ${common} aria-hidden="true">
    <path class="s9-amt-pipe-axis" d="M5 12h30"></path>
    <path class="s9-amt-pipe-mark" d="M9 8v8M31 8v8"></path>
    <path class="s9-amt-pipe-lobe" d="M13 8l5 4-5 4M27 8l-5 4 5 4"></path>
  </svg>`;
};

/* ---------- 页头：身份 + 建模链路 ---------- */
S9.amtHead = () => {
  const C = S9.AMT_COUNT;
  const readpath = ['01 方向图', '02 算尺寸', '03 选软件', '04 记要点'];
  const pipeRows = S9.AMT_STEPS.map((s) => `<div class="s9-amt-pipe-row" data-tone="${s.tone}" role="listitem">
    <span class="s9-amt-pipe-glyph">${S9.amtStepGlyph(s.key)}</span>
    <span class="s9-amt-pipe-no s9-mono">${s.no}</span>
    <span class="s9-amt-pipe-name">${escText(s.name)}</span>
    <span class="s9-amt-pipe-words">${escText(s.words)}</span>
  </div>`).join('');
  return `<div class="s9-amt-head" ${S9.attrI(1)}>
    <div class="s9-amt-head-main">
      <span class="s9-amt-kicker s9-mono">${S9.AMT_TEXT.kicker}</span>
      <div class="s9-amt-title-row">
        <h2 class="s9-h s9-amt-title">${S9.AMT_TEXT.title}</h2>
        <span class="s9-amt-title-en s9-mono">${S9.AMT_TEXT.en}</span>
        <span class="s9-amt-count s9-mono">${C.software} 款软件 · ${C.steps} 步流程 · ${C.patterns} 型方向图 · ${C.calculators} 个估算器</span>
      </div>
      <p class="s9-amt-sub">${S9.AMT_TEXT.sub}</p>
      <p class="s9-amt-intro">${S9.AMT_TEXT.intro}</p>
      <div class="s9-amt-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-amt-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        ${readpath.map((item, i) => `<span role="listitem" data-tone="${i === 0 ? 'accent' : i === 1 ? 'blue' : i === 2 ? 'green' : 'gold'}"><b class="s9-mono">${item.slice(0, 2)}</b>${escText(item.slice(3))}</span>`).join('')}
      </div>
      <div class="s9-amt-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('LOCAL · 本地公式')}</div>
      <p class="s9-amt-bound"><span class="s9-mono">SCOPE</span>${S9.AMT_TEXT.scope}</p>
    </div>
    <div class="s9-amt-head-side">
      <div class="s9-amt-pipe">
        <div class="s9-amt-pipe-head"><span>建模链路 / MODEL PIPELINE</span><span class="s9-mono">4 STEPS</span></div>
        <div class="s9-amt-pipe-rows" role="list" aria-label="四步建模流程">${pipeRows}</div>
        <p class="s9-amt-pipe-note">示意：四步是建模软件的通用流程，不是本页的运行状态；本页不运行求解器。</p>
      </div>
    </div>
  </div>`;
};

/* ---------- 4 项读数 ---------- */

S9.amtReadouts = () => {
  const C = S9.AMT_COUNT;
  return `<div class="s9-amt-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('amt', C.software, '款', '常用软件', 'EZNEC / MMANA-GAL / 4NEC2 / NEC2 内核', 'accent')}
    ${F.readoutCard('amt', C.patterns, '型', '归一化方向图', `7 方位 + ${C.elevation} 仰角 · 纯示意`, 'blue')}
    ${F.readoutCard('amt', C.calculators, '个', '尺寸估算器', '偶极 / Yagi / 垂直 · 本地公式', 'green')}
    ${F.readoutCard('amt', C.tips, '条', '使用要点', '环境 / 线径 / 分段 / 免费工具', 'gold')}
  </div>`;
};

/* ---------- 01 方向图台 ---------- */
S9.amtPlotAxes = () => {
  const rings = [37.5, 75, 112.5, 150];
  const az = `<g class="s9-amt-axes" data-plane="az" aria-hidden="true">
    ${rings.map((r) => `<circle class="s9-amt-axis-ring" cx="180" cy="180" r="${r}"></circle>`).join('')}
    <path class="s9-amt-axis-line" d="M30 180H330M180 30V330"></path>
    <text class="s9-amt-axis-lab" x="330" y="174">0°</text>
    <text class="s9-amt-axis-lab" x="180" y="26" text-anchor="middle">90°</text>
    <text class="s9-amt-axis-lab" x="30" y="174" text-anchor="end">180°</text>
    <text class="s9-amt-axis-lab" x="180" y="344" text-anchor="middle">270°</text>
  </g>`;
  const el = `<g class="s9-amt-axes" data-plane="el" aria-hidden="true">
    ${rings.map((r) => `<path class="s9-amt-axis-ring" d="M${180 + r} 180A${r} ${r} 0 0 0 180 ${180 - r}"></path>`).join('')}
    <path class="s9-amt-axis-line" d="M30 180H330M180 180V30"></path>
    <text class="s9-amt-axis-lab" x="330" y="174">0°</text>
    <text class="s9-amt-axis-lab" x="292" y="74">45°</text>
    <text class="s9-amt-axis-lab" x="180" y="26" text-anchor="middle">90°</text>
  </g>`;
  return `${az}${el}`;
};

S9.amtHeightControl = () => `<div class="s9-amt-height">
  <div class="s9-amt-height-head"><span>架高 / HEIGHT</span><span class="s9-mono">0.50 λ</span></div>
  <div class="s9-amt-range" role="img" aria-label="架高滑杆：0.10 到 1.00 波长，默认 0.50 波长">
    <span class="s9-amt-range-track"></span><span class="s9-amt-range-fill"></span><span class="s9-amt-range-thumb"></span>
  </div>
  <div class="s9-amt-range-scale"><span class="s9-mono">0.10 λ</span><span class="s9-mono">1.00 λ</span></div>
  <p class="s9-amt-height-note">低架主瓣朝上，高架压低仰角；只在这一型出现。</p>
  <div class="s9-amt-hstates" role="list" aria-label="架高三态示意">
    <span class="s9-amt-hstate" role="listitem">${S9.amtHeightMini(0.25)}<b class="s9-mono">0.25 λ</b><i>天顶</i></span>
    <span class="s9-amt-hstate" role="listitem">${S9.amtHeightMini(0.5)}<b class="s9-mono">0.50 λ</b><i>约 30°</i></span>
    <span class="s9-amt-hstate" role="listitem">${S9.amtHeightMini(1.0)}<b class="s9-mono">1.00 λ</b><i>约 14.5°</i></span>
  </div>
</div>`;

S9.amtCur = (p) => `<div class="s9-amt-cur" data-p="${p.id}" data-group="${p.group}">
  <div class="s9-amt-cur-head">
    <h3 class="s9-amt-cur-name">${escText(p.name)}</h3>
    <span class="s9-amt-cur-en s9-mono" aria-hidden="true">${escText(p.en)}</span>
    <span class="s9-amt-plane s9-mono">${p.group === 'az' ? '方位角 · 0–360°' : '仰角 · 0–90°'}</span>
  </div>
  <dl class="s9-amt-facts">
    <div><dt>形状</dt><dd>${escText(p.shape)}</dd></div>
    <div><dt>最大方向</dt><dd>${escText(p.peak)}</dd></div>
    <div><dt>用于</dt><dd>${escText(p.use)}</dd></div>
  </dl>
  <p class="s9-amt-cur-note">${escText(p.note)}</p>
  <div class="s9-amt-switch">
    <span class="s9-amt-switch-head s9-mono">SELECT / 切换</span>
    <span>方位 ${S9.AMT_COUNT.azimuth} 型 · 仰角 ${S9.AMT_COUNT.elevation} 型；Tab 进入轨道，方向键换型。</span>
  </div>
  <div class="s9-amt-howto">
    <span class="s9-amt-howto-head s9-mono">读图 / HOW TO READ</span>
    <span><b>径向</b>归一化增益 0–1</span>
    <span><b>环</b>0.25 / 0.50 / 0.75 / 1.00</span>
    <span><b>角度</b>方位 0–360° · 仰角 0–90°</span>
  </div>
  ${p.id === 'p10' ? S9.amtHeightControl() : ''}
</div>`;

S9.amtScope = () => {
  const radios = S9.AMT_PATTERNS.map((p, i) => `${F.input({ id: `amt-${p.id}`, type: 'radio', className: 's9-amt-radio', extra: `name="amt-pattern"${i === 0 ? ' checked' : ''}` })}`).join('');
  const rail = (group, label, meta) => {
    const items = S9.AMT_PATTERNS.filter((p) => p.group === group);
    return `<div class="s9-amt-rail-group">
      <div class="s9-amt-rail-head"><span>${label}</span><span class="s9-mono">${meta}</span></div>
      ${items.map((p) => `<label class="s9-amt-tab" for="amt-${p.id}" data-tone="${p.tone}">
        ${S9.amtMini(p)}
        <span class="s9-amt-tab-name">${escText(p.name)}</span>
      </label>`).join('')}
    </div>`;
  };
  const shapes = S9.AMT_PATTERNS.map((p) => `<g class="s9-amt-shape" data-p="${p.id}" data-group="${p.group}"><path d="${S9.amtPath(p)}"></path></g>`).join('');
  const curs = S9.AMT_PATTERNS.map(S9.amtCur).join('');
  return `${F.panel('', '', `
    <h3 class="s9-sr-only" id="amt-scope-h">方向图台：11 种归一化方向图与架高说明</h3>
    <div class="s9-amt-scope" role="radiogroup" aria-label="方向图型式">
      ${radios}
      <div class="s9-amt-rail">
        ${rail('az', '方位角 / AZIMUTH', `${S9.AMT_COUNT.azimuth} · 0–360°`)}
        ${rail('el', '仰角 / ELEVATION', `${S9.AMT_COUNT.elevation} · 0–90°`)}
      </div>
      <div class="s9-amt-stage">
        <div class="s9-amt-stage-head"><span>归一化方向图 / PATTERN</span><span class="s9-mono">示意 · 非仿真</span></div>
        <svg class="s9-amt-plot" viewBox="0 0 360 360" role="img" aria-label="归一化天线方向图；选中型式的名称、形状与用途在读数里">
          <circle class="s9-amt-plot-center" cx="180" cy="180" r="2"></circle>
          ${S9.amtPlotAxes()}
          ${shapes}
        </svg>
        <div class="s9-amt-plot-legend" role="list" aria-label="方向图图例">
          <span role="listitem"><i class="s9-amt-legend-shape" aria-hidden="true"></i>归一化曲线</span>
          <span role="listitem"><i class="s9-amt-legend-ring" aria-hidden="true"></i>环 0.25 / 0.50 / 0.75 / 1.00</span>
          <span role="listitem" class="s9-mono">方位 0–360° · 仰角 0–90°</span>
        </div>
      </div>
      <div class="s9-amt-read">${curs}</div>
    </div>
    <div class="s9-amt-scope-note">
      <span class="s9-amt-scope-note-head s9-mono">NOTES / 原文读法</span>
      <p>极坐标图展示归一化辐射方向。方位角图：偶极子 E 面呈「8」字形（最大辐射垂直于振子）、H 面水平全向，三单元 Yagi 前向主瓣、后瓣显著被抑制，方形 / 三角环水平面近似全向（方向性很弱）。仰角图：垂直天线低仰角（适合 DX）、水平环高仰角（适合 NVIS 近距通信）；选「偶极子（架高可调）」可拖动架高滑块，观察主瓣随架高变化——低架朝上、高架压低仰角。</p>
    </div>
    <div class="s9-amt-foot">${F.note('11 型名称逐字照录 PatternKind::label()；曲线按 core 的 gain() / dipole_elevation() 公式采样并归一化，环 0.25–1.00 是线性归一化增益。读法格只摘原文与 core 注释里的词与数字；不是仿真结果，没有阻抗 / 增益读数。')}</div>
  `, { className: 's9-amt-scope-panel', attrs: `aria-labelledby="amt-scope-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 方向图 / PATTERN SCOPE', `${S9.AMT_COUNT.patterns} 型 · 7 方位 + ${S9.AMT_COUNT.elevation} 仰角 · 归一化`) })}`;
};

/* ---------- 02 三联尺寸估算 ---------- */
S9.amtRead = (label, value, unit) => `<div><dt>${escText(label)}</dt><dd><b class="s9-mono">${value}</b><i class="s9-mono">${unit}</i></dd></div>`;

S9.amtCalc = (opt) => `<article class="s9-amt-calc" data-tone="${opt.tone}">
  <header class="s9-amt-calc-head">
    <span class="s9-amt-calc-no s9-mono">${opt.no}</span>
    <h4>${escText(opt.title)}</h4>
    <span class="s9-amt-calc-tag s9-mono">${escText(opt.tag)}</span>
  </header>
  <div class="s9-amt-calc-sketch">${opt.sketch}</div>
  <div class="s9-amt-fields">${opt.fields}</div>
  <dl class="s9-amt-reads">${opt.reads}</dl>
  <p class="s9-amt-calc-note">${escText(opt.note)}</p>
  <p class="s9-amt-formula s9-mono">${opt.formula}</p>
</article>`;

S9.amtEstimate = () => {
  const dipoleFields = F.field({
    id: 'amt-dipole-f',
    label: '频率 / MHz',
    control: F.input({ id: 'amt-dipole-f', value: '14.2', readonly: true, className: 's9-amt-input' }),
    hint: '默认 14.200',
  }) + F.field({
    id: 'amt-dipole-k',
    label: '缩短系数 k',
    headExtra: '0.50–1.00',
    control: F.input({ id: 'amt-dipole-k', value: '0.95', readonly: true, className: 's9-amt-input' }),
  });
  const yagiFields = F.field({
    id: 'amt-yagi-f',
    label: '频率 / MHz',
    control: F.input({ id: 'amt-yagi-f', value: '14.2', readonly: true, className: 's9-amt-input' }),
    hint: '默认 14.200',
  }) + F.field({
    id: 'amt-yagi-d',
    label: '引向器数量',
    headExtra: '0–5',
    control: F.input({ id: 'amt-yagi-d', value: '2', readonly: true, className: 's9-amt-input' }),
  });
  const verticalFields = F.field({
    id: 'amt-vert-f',
    label: '频率 / MHz',
    control: F.input({ id: 'amt-vert-f', value: '14.2', readonly: true, className: 's9-amt-input' }),
    hint: '默认 14.200',
  }) + F.field({
    id: 'amt-vert-k',
    label: '缩短系数 k',
    headExtra: '0.50–1.00',
    control: F.input({ id: 'amt-vert-k', value: '0.95', readonly: true, className: 's9-amt-input' }),
  });
  return `${F.panel('', '', `
    <h3 class="s9-sr-only" id="amt-est-h">尺寸估算：偶极、Yagi 与垂直天线</h3>
    <p class="s9-amt-intro-p">三个估算器各自独立，默认 14.200 MHz；读数由同一组公式在本地计算，刷新即回默认，不读存档、不发请求。几何草图只标尺寸关系，数值在读数格里。</p>
    <div class="s9-amt-est-grid">
      ${S9.amtCalc({
        no: 'D1',
        tone: 'accent',
        title: '偶极 / DIPOLE',
        tag: '半波',
        sketch: S9.amtSketch('dipole'),
        fields: dipoleFields,
        reads: [
          S9.amtRead('半波总长', '10.04', 'm'),
          S9.amtRead('单臂', '5.02', 'm'),
          S9.amtRead('1/4 波长', '5.02', 'm'),
          S9.amtRead('建议架高', '10.56', 'm'),
        ].join(''),
        note: '先估算尺寸再建模：半波偶极总长 ≈ 150/f × k（单臂为总长一半），建议架高约半波长。',
        formula: 'L ≈ 150/f × k · 单臂 = L/2 · 架高 ≈ 150/f',
      })}
      ${S9.amtCalc({
        no: 'D2',
        tone: 'blue',
        title: 'Yagi / YAGI',
        tag: '反射 + 激励 + 引向器',
        sketch: S9.amtSketch('yagi'),
        fields: yagiFields,
        reads: [
          S9.amtRead('反射器', '11.09', 'm'),
          S9.amtRead('激励振子', '10.04', 'm'),
          S9.amtRead('引向器 1', '9.51', 'm'),
          S9.amtRead('引向器 2', '9.30', 'm'),
          S9.amtRead('反射器–激励', '4.23', 'm'),
          S9.amtRead('引向器间距', '3.17', 'm'),
        ].join(''),
        note: '反射器比半波长略长、激励振子略短、引向器逐个更短；单元越多主瓣越尖锐、后瓣越小。',
        formula: 'λ = 300/f · 反射器 0.525λ · 激励 0.475λ · 引向器 0.450λ 起',
      })}
      ${S9.amtCalc({
        no: 'D3',
        tone: 'green',
        title: '垂直 / VERTICAL',
        tag: '1/4 λ + 地网',
        sketch: S9.amtSketch('vertical'),
        fields: verticalFields,
        reads: [
          S9.amtRead('辐射体', '5.02', 'm'),
          S9.amtRead('地网（每根）', '5.55', 'm'),
        ].join(''),
        note: '1/4λ 垂直 + 地网：辐射体约 1/4λ（乘缩短系数），地网略长，主瓣在低仰角、适合 DX。',
        formula: '辐射体 0.25λ × k · 地网 0.25λ × 1.05',
      })}
    </div>
    <div class="s9-amt-guard" role="list" aria-label="估算器输入边界">
      <span class="s9-amt-guard-head s9-mono">GUARD / 输入边界</span>
      <span role="listitem"><b>f ≤ 0</b> →「请输入正频率」</span>
      <span role="listitem"><b>偶极 k</b> 按 0.50–1.00 夹取</span>
      <span role="listitem"><b>垂直 k</b> 越界 →「请输入有效频率」</span>
      <span role="listitem"><b>引向器</b> 0–5 · 0 时只剩反射器 + 激励</span>
    </div>
    <div class="s9-amt-foot">${F.note('读数按 antenna_design 的 yagi_dims / vertical_dims 与旧页偶极公式在默认输入下计算（两位小数）；不补 0、不四舍五入成整米。三个估算器互不联动，与旧页一致。')}</div>
  `, { className: 's9-amt-est-panel', attrs: `aria-labelledby="amt-est-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 尺寸估算 / DIMENSION WORKBENCH', '3 个估算器 · 本地公式 · 随输入即时') })}`;
};

/* ---------- 03 软件与流程 ---------- */
S9.amtSoftware = () => `<div class="s9-amt-sw" role="table" aria-label="常用天线建模软件">
  <div class="s9-amt-sw-head" role="row">
    <span role="columnheader">#</span>
    <span role="columnheader">软件 / SOFTWARE</span>
    <span role="columnheader">类型</span>
    <span role="columnheader">说明 / NOTES</span>
  </div>
  ${S9.AMT_SOFTWARE.map((s) => `<div class="s9-amt-sw-row" role="row" data-tone="${s.tone}">
    <span class="s9-amt-sw-no s9-mono" role="cell">${s.no}</span>
    <span class="s9-amt-sw-name s9-mono" role="cell">${escText(s.name)}</span>
    <span class="s9-amt-sw-type" role="cell">${F.badge(s.type, s.type === '免费' ? 'accent' : '')}</span>
    <span class="s9-amt-sw-note" role="cell">${escText(s.note)}</span>
  </div>`).join('')}
</div>`;

S9.amtFlow = () => `<ol class="s9-amt-flow" aria-label="四步建模流程">
  ${S9.AMT_STEPS.map((s) => `<li class="s9-amt-flow-item" data-tone="${s.tone}">
    <span class="s9-amt-flow-no s9-mono">${s.no}</span>
    <div class="s9-amt-flow-main">
      <div class="s9-amt-flow-head"><h4>${escText(s.name)}</h4><span class="s9-amt-flow-words">${escText(s.words)}</span></div>
      <p>${escText(s.text)}</p>
    </div>
  </li>`).join('')}
</ol>`;

S9.amtSoftwarePanel = () => `${F.panel('', '', `
  <h3 class="s9-sr-only" id="amt-sw-h">软件与流程：4 款常用软件与 4 步建模流程</h3>
  <p class="s9-amt-intro-p">左边回答「用哪个」，右边回答「怎么走」。软件表保留原顺序，不排序、不筛选；流程四步是通用顺序，不是一次性的清单。</p>
  <div class="s9-amt-sw-grid">
    <div class="s9-amt-sw-col">
      ${S9.amtSoftware()}
      <div class="s9-amt-sw-foot">${F.note('4 款名称 / 类型 / 说明逐字照录 MODELING_SOFTWARE；免费工具足以满足绝大多数业余需求（T4）。')}</div>
    </div>
    <div class="s9-amt-flow-col">
      ${S9.amtFlow()}
      <p class="s9-amt-flow-note"><span class="s9-mono" aria-hidden="true">↺</span>改尺寸 → 重算 → 看驻波比与增益，迭代到满意（第 04 步）。</p>
    </div>
  </div>
  <div class="s9-amt-foot">${F.note('4 款软件与 4 步流程逐字照录 core；软件台账的序号、流程的 words 与右侧回路箭头是呈现派生，不改写原文。')}</div>
`, { className: 's9-amt-sw-panel', attrs: `aria-labelledby="amt-sw-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 软件与流程 / SOFTWARE &amp; WORKFLOW', `${S9.AMT_COUNT.software} 款软件 · ${S9.AMT_COUNT.steps} 步流程 · 原文照录`) })}`;

/* ---------- 04 要点与工具 ---------- */
S9.amtNotes = () => `${F.panel('', '', `
  <h3 class="s9-sr-only" id="amt-notes-h">使用要点与关联计算工具</h3>
  <div class="s9-amt-notes-grid">
    <div class="s9-amt-tips-col">
      <ul class="s9-amt-tips" aria-label="四条使用要点">
        ${S9.AMT_TIPS.map((t) => `<li class="s9-amt-tip" data-tone="${t.tone}">
          <div class="s9-amt-tip-top"><span class="s9-amt-tip-no s9-mono">${t.no}</span><span class="s9-amt-tip-short">${escText(t.short)}</span></div>
          <h4>${escText(t.name)}</h4>
          <p>${escText(t.text)}</p>
        </li>`).join('')}
      </ul>
    </div>
    <div class="s9-amt-tools-col">
      <ul class="s9-amt-tools" aria-label="五个关联计算工具">
        ${S9.AMT_TOOLS.map((tool) => `<li><a class="s9-amt-tool" href="#/tools" data-act="go" data-board="tools" aria-label="打开 /tools 的锚点 ${tool.path}">
          <span class="s9-amt-tool-no s9-mono">${tool.no}</span>
          <span class="s9-amt-tool-label">${escText(tool.label)}</span>
          <span class="s9-amt-tool-path s9-mono">${tool.path}</span>
          <span class="s9-amt-tool-arrow" aria-hidden="true">→</span>
        </a></li>`).join('')}
      </ul>
      <p class="s9-amt-tools-note">5 个链接跳到 /tools 的对应锚点；本页不复制计算器内容。</p>
    </div>
  </div>
  <div class="s9-amt-foot">${F.note('4 条要点逐字照录 MODELING_TIPS；T1–T4、短标签与关联工具台账是呈现派生，不补做法、数值或新的工具。')}</div>
`, { className: 's9-amt-notes-panel', attrs: `aria-labelledby="amt-notes-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('04 要点与工具 / NOTES &amp; TOOLS', `${S9.AMT_COUNT.tips} 条原文 · ${S9.AMT_COUNT.tools} 个关联计算器`) })}`;

/* ---------- 页尾 ---------- */
S9.amtAfter = () => `${F.panel('', '', `
  <h3 class="s9-sr-only" id="amt-after-h">页尾：自测 3 题、相关主题 3 条与本页没有溯源行</h3>
  <div class="s9-amt-after-body">
    <div class="s9-amt-after-cell">
      <div class="s9-amt-after-head"><span class="s9-amt-after-no s9-mono">01</span><span class="s9-amt-after-flag s9-mono">题库驱动 · 可空</span></div>
      <div class="s9-amt-after-figure"><span class="s9-amt-after-num s9-mono">${S9.AMT_COUNT.quiz}</span><span class="s9-amt-after-unit s9-mono">题</span></div>
      <h4>自测 3 题</h4>
      <p class="s9-note">按 /antenna-modeling → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
    </div>
    <div class="s9-amt-after-cell">
      <div class="s9-amt-after-head"><span class="s9-amt-after-no s9-mono">02</span><span class="s9-amt-after-flag s9-mono">静态登记 · ${S9.AMT_COUNT.related} 条</span></div>
      <div class="s9-amt-after-topics">${S9.AMT_RELATED.map((topic) => {
        const board = routeBoardId(topic.route);
        return `<a class="s9-amt-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(topic.name)}</a>`;
      }).join('')}</div>
      <h4>相关主题</h4>
      <p class="s9-note">3 条由 core::related::RELATED 登记：天线分析仪 / 天线 DIY / 天线型式；跳转后离开本页。</p>
    </div>
    <div class="s9-amt-after-cell">
      <div class="s9-amt-after-head"><span class="s9-amt-after-no s9-mono">03</span><span class="s9-amt-after-flag s9-mono">页面内</span></div>
      <h4>溯源</h4>
      <p class="s9-amt-source">本页没有溯源行。</p>
      <p class="s9-note">AntennaModelingPage 只挂 PageHeader / PageContainer 与各内容区块，未使用 ProvenanceNote；软件、流程与要点均为编译期常量。设计不补一条没有来源戳的「依据」。</p>
    </div>
  </div>
`, { className: 's9-amt-after', attrs: `aria-labelledby="amt-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '路由外壳 · 2 块 + 1 条说明') })}`;

/* ---------- 状态 / 版式 / 契约 / 改版 / 族级（板专用） ---------- */
S9.amtStates = () => {
  const states = [
    ['11 型方向图', '7 方位 + 4 仰角；默认选中「偶极子 E 面」；切换只换曲线与右侧读数，不改数据', '组件'],
    ['架高滑杆', '只在「偶极子（架高可调）」出现；0.10–1.00 λ，默认 0.50；三态小图是示意', '输入 · 本地'],
    ['三个估算器', '默认 14.200 MHz；偶极 / 垂直 k 0.95；Yagi 2 个引向器；读数随输入即时更新', '本地公式'],
    ['偶极输入无效', 'f ≤ 0 →「请输入正频率」；k 按 0.50–1.00 夹取', '真实行为'],
    ['Yagi 输入边界', '引向器 0–5；0 → 只剩反射器 + 激励；输入上限 5', '真实行为'],
    ['垂直输入无效', 'f ≤ 0 或 k 不在 0.50–1.00 →「请输入有效频率」', '真实行为'],
    ['软件表', '4 行全量；不折叠 / 不排序 / 不筛选', '静态'],
    ['流程 / 要点', '4 步 + 4 条全量；无勾选 / 进度', '静态'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 3 条：天线分析仪 / 天线 DIY / 天线型式', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；软件名 / 公式与单位不翻译', '译文层'],
    ['站内搜索', '4 软件 + 4 步 + 4 要点 = 12 条知识命中 + 1 条页面入口', '外壳能力'],
    ['加载 / 错误', '常量恒非空；估算器只做本地公式，页面不发请求；无加载 / 错误态', '必须保持'],
  ];
  const rows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') || n.includes('本地') || n.includes('组件') ? '' : 'accent')]);
  return `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 款软件、4 步流程与 4 条要点是编译期常量；方向图与尺寸读数由本地公式生成，不发请求。', { tone: 'info' })}
      <div class="s9-amt-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], rows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。输入无效时读数位换成提示句，不保留上一个结果。')}
    `, { className: 's9-amt-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;
};

S9.amtLayouts = () => {
  const card = (label, tone, title, note) => `<div class="s9-amt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-amt-layout-note">${note}</p>
  </div>`;
  return `${F.panel('', '', `
    <div class="s9-amt-layouts">
      ${card('桌面', 'accent', '≥ 1201px', '页头左文右 360px 建模链路；4 项读数一行；01 方向图台 240px 轨道 + 360px 图 + 读数；02 三列估算卡；03 / 04 7 + 5 双栏；页尾三格。')}
      ${card('平板', 'blue', '1025–1200px', '页头纵排、链路整宽 ≤ 460；读数 2 × 2；01 方向图台改 220px 轨道 + 图，读数落整行；02 三列；03 / 04 7 + 5；页尾三格。')}
      ${card('小屏', 'blue', '721–1024px', '读数 2 × 2；01 轨道变横向 chips、图整宽；02 1024 两列（第三张整行）、900 以下单列；03 / 04 单列；页尾三格。')}
      ${card('窄屏 / 手机', 'gold', '≤ 720px', '页头、读数、方向图、估算、软件、流程、要点全部单列；轨道 2 列 chips；图 ≤ 320；页尾单列；中文不截断，0 横向溢出。')}
    </div>
    <div class="s9-amt-layouts-foot">${F.note('方向图台在 720 以下仍保留 11 型轨道（2 列 chips），不把 11 个型式收进下拉；切换用原生 radio + label，键盘 Tab / 方向键可用。')}</div>
  `, { className: 's9-amt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;
};

S9.amtContract = () => {
  const contract = S9.routeDataContract('/antenna-modeling', 'antennas');
  return `${F.panel('', '', `
    <div class="s9-amt-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题「天线建模软件」/ 注册表标题「天线建模」/ 副标题 / 图标 / 签名', 'registry.rs · shell.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('页面签名'), 'PageSignature::Tools（/antenna-modeling 在 interaction.rs 的 Self::Tools 分支）', 'crates/core/src/interaction.rs', F.badge('真实签名', 'accent')],
          [F.mono('4 款软件'), '名称 / 类型 / 说明（EZNEC · MMANA-GAL · 4NEC2 · NEC2 内核）', 'ham_web_core::antenna_modeling::MODELING_SOFTWARE', F.badge('静态数据', 'accent')],
          [F.mono('4 步流程'), '步骤名 / 说明（建模 · 设频段 · 求解 · 优化）', 'ham_web_core::antenna_modeling::MODELING_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('4 条要点'), '先建模 / 环境 / 线径与分段 / 免费工具', 'ham_web_core::antenna_modeling::MODELING_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('11 型方向图'), '7 方位 + 4 仰角；名称逐字照录，曲线按 gain() / dipole_elevation() 采样', 'ham_web_core::antenna_pattern::{PatternKind, gain, pattern, elevation_pattern}', F.badge('静态数据 + 采样', 'accent')],
          [F.mono('3 个估算器'), '偶极 / Yagi / 垂直；默认 14.200 MHz、k 0.95、2 个引向器', 'antenna_design::{yagi_dims, vertical_dims} · dipole_calculator.rs', F.badge('本地公式', 'accent')],
          [F.mono('3 段估算说明'), '先估算尺寸再建模 / 反射器比半波长略长 / 1/4λ 垂直 + 地网（逐字）', '旧页 radio.estimate-the-size-before · knowledge.the-reflector-is-slightly · knowledge.quarter-wave-vertical-radials', F.badge('界面词典', 'accent')],
          [F.mono('5 个关联计算器'), '天线长度 / 线圈 Yagi / 驻波比 / 馈线损耗 / 增益换算', '旧页 /tools 锚点', F.badge('静态链接', 'accent')],
          [F.mono('页头建模链路'), '4 步词 + 坐标 / 频率 / 阻抗 / 尺寸四组 words', '本页从 MODELING_STEPS 摘录', F.badge('呈现派生')],
          [F.mono('读法格 / 草图 / 台账'), '11 型形状 / 最大方向 / 用途；3 张几何草图；软件序号', '本页按原文与 core 注释绘制', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/antenna-modeling → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可空')],
          [F.mono('相关主题'), '天线分析仪 / 天线 DIY / 天线型式 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${S9.AMT_COUNT.search} 条：4 软件 + 4 步 + 4 要点 + 1 条页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${S9.AMT_COUNT.i18n} 组键（24 个条目位，5 处重复）：软件 / 类型 / 说明 / 步骤 / 要点`, 'data/knowledge-i18n/{en,es}/antenna_modeling.json', F.badge('译文层')],
          [F.mono('输入边界'), 'f ≤ 0 → 正频率提示；偶极 k 夹取；垂直 k 越界提示；引向器 0–5', 'dipole_calculator.rs · yagi_calculator.rs · vertical_calculator.rs', F.badge('真实行为')],
          [F.mono('空态策略'), '常量恒非空（antenna_modeling_data_populated 断言）；只有外壳块可为空', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennaModelingPage', F.badge('无')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；估算器与滑杆只在内存里算', '页面只读 + 本地公式', F.badge('只读')],
          [F.mono('工具边界'), '不运行求解器、不导入 .nec、不导出模型；求解器在 /nec', '本页只做速查与估算', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${S9.AMT_COUNT.entries} 个条目位 = 4 软件名 + 4 类型位 + 4 软件说明 + 4 步骤名 + 4 步骤说明 + 4 条要点；知识库词典 ${S9.AMT_COUNT.i18n} 组键（「免费」等重复）。11 型方向图名称逐字照录 core；曲线、三态小图、读法格与几何草图都是版式层，不改写任何原文或读数。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块英文小标（MODEL PIPELINE / PATTERN SCOPE / DIMENSION WORKBENCH）是设计标注，不是产品译文。')}
  `, { className: 's9-amt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;
};

S9.amtChanged = () => {
  const changed = [
    ['第一屏', '标题 + 副标题 + 一张长方向图卡，读者先看到 11 个竖排按钮', '页头 + **建模链路** + 4 项读数；先看到 4 款 / 11 型 / 3 个 / 4 条的结构'],
    ['方向图', '11 个竖排按钮 + 一张 300px 图，读数只有一句长说明', '**方向图台**：11 型可切换 + 平面 / 形状 / 最大方向 / 用途读数 + 架高三态小图'],
    ['尺寸估算', '三张同形卡片，结果是一行拼起来的长句', '**三联估算卡**：两张输入 + 2×2 / 3×2 读数格 + 公式行 + 几何草图；三器仍独立'],
    ['软件', '3 列表格，夹在关联工具与流程之间', '**软件台账**：序号 + 名称 + 类型 + 说明；与 4 步流程并排成 03'],
    ['流程', '4 个无编号条目，和要点一样是列表', '**四步链路**：01–04 + words + 原文；页头链路给索引，03 给细节'],
    ['要点', '4 条圆点列表', '**T1–T4 条件卡** + 5 个关联计算器并排；短标签只摘原文'],
    ['页尾', '自测 3 题 + 相关主题 3 条；无溯源', '同一位置；相关主题 3 条可点，明确「本页没有溯源行」'],
    ['手机', '方向图按钮整列很长，三张卡单列', '方向图轨道变 2 列 chips，图整宽；三张卡单列；11 型一个不少，0 横向溢出'],
    ['数据', '同一份 core 常量 + 本地公式', '逐字不变；曲线 / 草图 / 三态小图都带「示意」标注'],
    ['能力', '11 型 + 3 估算器 + 4 软件 + 4 步 + 4 要点 + 5 链接', '**一条不多**：无搜索框 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 求解 / 上传 / 存储'],
  ];
  const rows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  return `${F.panel('', '', `
    <div class="s9-amt-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], rows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-modeling-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据、公式与外壳行为。')}
  `, { className: 's9-amt-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;
};

S9.amtFamily = () => `${F.panel('', '', `
  <div class="s9-amt-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
    ${F.table(
      ['维度', '内容'],
      [
        ['共享骨架', '页头（身份 + 建模链路 + 读法）→ 4 项读数 → 01 方向图台 → 02 尺寸估算 → 03 软件与流程 → 04 要点与工具 → 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
        ['组件规范', 'F.panel · F.panelHead · F.field · F.input · F.tag · F.badge · F.alert · F.table · F.note'],
        ['差异清单', `本页 = ${S9.AMT_COUNT.patterns} 型方向图 + ${S9.AMT_COUNT.calculators} 个估算器 + ${S9.AMT_COUNT.software} 款软件 + ${S9.AMT_COUNT.steps} 步流程 + ${S9.AMT_COUNT.tips} 条要点 + ${S9.AMT_COUNT.tools} 个链接 + 3 题自测 + 3 条相关；无搜索框 / 筛选 / 排序 / 收藏 / 导出 / 求解 / 上传 / 存储。`],
        ['相邻页面', '/antennas 天线型式；/antenna-analyzer 天线分析仪；/antenna-diy 天线 DIY；/nec 天线矩量法求解（真正运行求解器）；/feedline 匹配与馈线。本页只做建模软件速查与尺寸估算。'],
        ['覆盖路由', '/antenna-modeling · 见 s9-console-page-coverage.md §6'],
      ],
      { density: 'compact' },
    )}
  </div>
  ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
`, { className: 's9-amt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · TOOLS-SIG', '天线知识 · 静态速查 + 本地公式') })}`;

/* ---------- 页面板 ---------- */
S9.B.pg_antenna_modeling = () => `
  ${F.frame('工具')}
  <div class="s9-page s9-amt-page">
    ${S9.amtHead()}
    ${S9.amtReadouts()}
    ${S9.amtScope()}
    ${S9.amtEstimate()}
    ${S9.amtSoftwarePanel()}
    ${S9.amtNotes()}
    ${S9.amtAfter()}
    ${S9.amtStates()}
    ${S9.amtLayouts()}
    ${S9.amtContract()}
    ${S9.amtChanged()}
    ${S9.amtFamily()}
  </div>`;
