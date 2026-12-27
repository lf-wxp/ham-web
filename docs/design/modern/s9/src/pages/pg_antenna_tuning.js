/* S9 CONSOLE · s9/src/pages/pg_antenna_tuning.js · 天线调试（/antenna-tuning）页面级板
   功能基线：crates/app/src/pages/antenna_tuning.rs
   + crates/core/src/antenna_tuning.rs::{TUNING_STEPS（4 步）, TUNING_TIPS（4 条）}
   + 路由外壳：/antenna-tuning → topic_quiz 分类「天线」（自测 3 题）与 related 3 条。
   版面：页头（身份 + 扫频示意 + 读法）→ 4 项读数 → 01 调试流程（4 步闭环）
        → 02 调试要点（4 条测量条件）→ 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。

   4 个步骤词名（core 自带序号 1–4 提为 01–04）、4 段说明与 4 条要点共 12 段逐字照录 core；01–04、SWEEP/JUDGE/TRIM/VERIFY、
   扫频图、判断双向尺、修剪小图、阈值条与四条短标签只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-antenna-tuning-page-redesign.md。 */

/* ---------- 数据：4 步调试流程（步骤名 / 说明逐字照录 core） ----------
   no 由 core 步骤名前的 1–4 提为 01–04；tag / short / read 是呈现派生，只摘原文动作。 */

S9.AT_STEPS = [
  {
    no: '01',
    key: 'sweep',
    tone: 'blue',
    name: '初测',
    tag: 'SWEEP',
    short: '扫频 · 找谐振点',
    read: '谐振点 / 最低驻波',
    text: '用天线分析仪扫频，找到谐振点与驻波最低频率。',
  },
  {
    no: '02',
    key: 'judge',
    tone: 'accent',
    name: '判断',
    tag: 'JUDGE',
    short: '偏高 = 偏短 · 偏低 = 偏长',
    read: '先看谐振偏向哪边',
    text: '谐振频率偏高说明天线偏短，偏低说明偏长。',
  },
  {
    no: '03',
    key: 'trim',
    tone: 'gold',
    name: '修剪',
    tag: 'TRIM',
    short: '少量修剪 / 加长 · 每次复扫',
    read: '小步走 · 不一次剪到底',
    text: '逐次少量修剪或加长振子，每次后重新扫频。',
  },
  {
    no: '04',
    key: 'verify',
    tone: 'green',
    name: '验证',
    tag: 'VERIFY',
    short: 'SWR < 2（理想 < 1.5）· 带宽',
    read: '目标频率 / 带宽',
    text: '确认目标频率驻波比 < 2（理想 < 1.5），带宽满足需要。',
  },
];

/* ---------- 数据：4 条调试要点（逐字照录 core） ----------
   name / short 是呈现派生：name 是测量条件名，short 只摘原文里的短语，不补做法与数值。 */

S9.AT_TIPS = [
  {
    no: 'T1',
    key: 'margin',
    tone: 'gold',
    name: '留余量',
    short: '宁长勿短',
    text: '修剪留有余量，宁长勿短（加长比截短容易）。',
  },
  {
    no: 'T2',
    key: 'inplace',
    tone: 'blue',
    name: '原位测',
    short: '最终高度与位置',
    text: '测量时天线置于最终架设高度与位置，避免环境影响误判。',
  },
  {
    no: 'T3',
    key: 'at-antenna',
    tone: 'accent',
    name: '测天线端',
    short: '馈线会影响读数',
    text: '馈线长度也会影响测量，尽量用分析仪直接测天线端。',
  },
  {
    no: 'T4',
    key: 'record',
    tone: 'green',
    name: '边测边记',
    short: '记录 · 少往返',
    text: '边测边记，避免来回反复。',
  },
];

S9.AT_TEXT = {
  kicker: 'ANTENNAS / TUNING',
  title: '天线调试',
  en: 'ANTENNA TUNING',
  sub: '天线分析仪 · 修剪流程',
  loop: '01 调试流程 / TUNING LOOP',
  tips: '02 调试要点 / FIELD NOTES',
  after: '03 页尾 / AFTER',
};

/* core::related::RELATED['/antenna-tuning'] 的三条目标（顺序即外壳展示顺序）。 */
S9.AT_RELATED = [
  { name: '匹配与馈线', route: '/feedline' },
  { name: '天线分析仪', route: '/antenna-analyzer' },
  { name: '测量仪表', route: '/meters' },
];

/* 12 段 = 4 个步骤词名 + 4 段说明 + 4 条要点；搜索 8 条 = 4 个步骤对 + 4 条要点。 */
S9.AT_COUNT = {
  steps: S9.AT_STEPS.length,
  tips: S9.AT_TIPS.length,
  strings: S9.AT_STEPS.length * 2 + S9.AT_TIPS.length,
  search: S9.AT_STEPS.length + S9.AT_TIPS.length,
  quiz: 3,
  related: S9.AT_RELATED.length,
};

/* ---------- 页头扫频示意 ----------
   横轴频率、纵轴驻波比；目标频率处谐振点最低，偏低一侧标「偏长」，偏高一侧标「偏短」。
   1.5 / 2.0 两条线逐字来自第 04 步；图不标频率、驻波读数或测量结果。 */

S9.atScopeSvg = () => {
  const label = '扫频示意图：横轴频率、纵轴驻波比；目标频率处谐振点最低。谐振偏低表示天线偏长，偏高表示天线偏短；1.5 与 2.0 是原文给出的驻波参考线。示意图不标频率与驻波读数，不是测量结果。';
  return `<svg class="s9-at-scope-svg" viewBox="0 0 360 240" role="img" aria-label="${label}">
    <g class="s9-at-scope-grid" aria-hidden="true">
      <path d="M28 48H332M28 92H332M28 136H332M28 180H332"></path>
      <path d="M72 40V204M116 40V204M160 40V204M204 40V204M248 40V204M292 40V204"></path>
    </g>
    <rect class="s9-at-scope-band" x="152" y="40" width="56" height="164" aria-hidden="true"></rect>
    <path class="s9-at-scope-axis" d="M28 40V204H332" aria-hidden="true"></path>
    <path class="s9-at-scope-threshold" d="M28 116H332" aria-hidden="true"></path>
    <path class="s9-at-scope-threshold" d="M28 156H332" aria-hidden="true"></path>
    <path class="s9-at-scope-target" d="M180 46V204" aria-hidden="true"></path>
    <path class="s9-at-scope-curve" d="M32 66C86 74 128 136 180 192C232 136 274 74 328 66" aria-hidden="true"></path>
    <circle class="s9-at-scope-dot" cx="180" cy="192" r="3.4" aria-hidden="true"></circle>
    <circle class="s9-at-scope-ring" cx="180" cy="192" r="7.4" aria-hidden="true"></circle>
    <text class="s9-at-scope-axis-label" x="28" y="30">SWR</text>
    <text class="s9-at-scope-axis-label" x="332" y="200" text-anchor="end">频率</text>
    <text class="s9-at-scope-th-label" x="334" y="112">2.0</text>
    <text class="s9-at-scope-th-label" x="334" y="152">1.5</text>
    <text class="s9-at-scope-target-label" x="180" y="38" text-anchor="middle">目标频率</text>
    <text class="s9-at-scope-dot-label" x="194" y="188">谐振点</text>
    <path class="s9-at-scope-arrow" d="M96 214H40M48 210l-8 4 8 4" aria-hidden="true"></path>
    <path class="s9-at-scope-arrow" d="M264 214H320M312 210l8 4-8 4" aria-hidden="true"></path>
    <text class="s9-at-scope-dir" x="28" y="232">偏低 · 偏长</text>
    <text class="s9-at-scope-dir" x="332" y="232" text-anchor="end">偏高 · 偏短</text>
  </svg>`;
};

S9.atScope = () => `<div class="s9-at-scope">
  <div class="s9-at-scope-head"><span>扫频 / SWEEP</span><span class="s9-mono">示意 · 非测量</span></div>
  <div class="s9-at-scope-body">${S9.atScopeSvg()}</div>
  <div class="s9-at-scope-legend" role="list" aria-label="扫频示意图例">
    <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>扫频曲线</span>
    <span role="listitem" data-tone="green"><i aria-hidden="true"></i>谐振点 / 目标频率</span>
    <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>SWR 1.5 · 2.0</span>
  </div>
  <p class="s9-at-scope-note">只画「谐振点最低、偏低偏长、偏高偏短」的关系；不标频率与驻波读数。</p>
</div>`;

/* ---------- 四步小图：只画本步关系，不承担读数 ---------- */

S9.atStepFig = (key) => {
  const common = 'class="s9-at-fig" viewBox="0 0 168 88" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  if (key === 'sweep') {
    return `<svg ${common} aria-hidden="true">
      <path d="M14 72H154"></path>
      <path d="M20 25C46 29 66 58 84 68C102 58 122 29 148 25"></path>
      <path class="s9-at-fig-dash" d="M84 18V74"></path>
      <circle class="s9-at-fig-dot" cx="84" cy="68" r="3"></circle>
      <text class="s9-at-fig-text" x="84" y="14" text-anchor="middle">找最低点</text>
      <text class="s9-at-fig-mono" x="14" y="78">扫频</text>
    </svg>`;
  }
  if (key === 'judge') {
    return `<svg ${common} aria-hidden="true">
      <path d="M84 14V76"></path>
      <path d="M42 44H20M28 38l-8 6 8 6"></path>
      <path d="M126 44H148M140 38l8 6-8 6"></path>
      <text class="s9-at-fig-text" x="84" y="24" text-anchor="middle">谐振</text>
      <text class="s9-at-fig-text" x="20" y="34">偏低</text>
      <text class="s9-at-fig-mono" x="20" y="72">偏长</text>
      <text class="s9-at-fig-text" x="148" y="34" text-anchor="end">偏高</text>
      <text class="s9-at-fig-mono" x="148" y="72" text-anchor="end">偏短</text>
    </svg>`;
  }
  if (key === 'trim') {
    return `<svg ${common} aria-hidden="true">
      <path d="M92 12V64"></path>
      <path class="s9-at-fig-dash" d="M92 22H122V64H92"></path>
      <path class="s9-at-fig-dash" d="M60 22V64"></path>
      <text class="s9-at-fig-text" x="58" y="18" text-anchor="end">留余量</text>
      <text class="s9-at-fig-mono" x="154" y="16" text-anchor="end">少量</text>
      <circle cx="134" cy="34" r="4"></circle>
      <path d="M138 38l8 10M130 38l-8 10"></path>
      <text class="s9-at-fig-mono" x="84" y="80" text-anchor="middle">每次后复扫</text>
    </svg>`;
  }
  return `<svg ${common} aria-hidden="true">
    <path d="M18 30H150"></path>
    <path d="M18 56H150"></path>
    <text class="s9-at-fig-mono" x="18" y="22">SWR 2.0</text>
    <text class="s9-at-fig-mono" x="18" y="48">SWR 1.5</text>
    <path class="s9-at-fig-good" d="M64 68H108"></path>
    <path class="s9-at-fig-good" d="M64 64V72M108 64V72"></path>
    <text class="s9-at-fig-text" x="86" y="78" text-anchor="middle">带宽</text>
  </svg>`;
};

/* ---------- 渲染：读数 / 闭环 / 步骤 / 要点 ---------- */


S9.atLoopNode = (s) => `<li class="s9-at-loop-node" data-tone="${s.tone}">
  <b class="s9-at-loop-no s9-mono">${s.no}</b>
  <span>${escText(s.name)}</span>
</li>`;

S9.atStep = (s) => `<li class="s9-at-step" id="at-step-${s.key}" data-tone="${s.tone}">
  <span class="s9-at-step-no s9-mono" aria-hidden="true">${s.no}</span>
  <div class="s9-at-step-main">
    <div class="s9-at-step-head">
      <h4 class="s9-at-step-name">${escText(s.name)}</h4>
      <span class="s9-at-step-tag s9-mono">${escText(s.tag)}</span>
      <span class="s9-at-step-short">${escText(s.short)}</span>
    </div>
    <p class="s9-at-step-text">${escText(s.text)}</p>
    <span class="s9-at-step-read"><i>读法</i>${escText(s.read)}</span>
  </div>
  <div class="s9-at-step-fig">${S9.atStepFig(s.key)}</div>
</li>`;

S9.atTip = (t) => `<li class="s9-at-tip" id="at-tip-${t.key}" data-tone="${t.tone}">
  <div class="s9-at-tip-top">
    <span class="s9-at-tip-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-at-tip-short s9-mono">${escText(t.short)}</span>
  </div>
  <h4 class="s9-at-tip-name">${escText(t.name)}</h4>
  <p class="s9-at-tip-text">${escText(t.text)}</p>
</li>`;

/* ---------- 页面板 ---------- */

S9.B.pg_antenna_tuning = () => {
  const C = S9.AT_COUNT;
  const contract = S9.routeDataContract('/antenna-tuning', 'antennas');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-at-head" ${S9.attrI(1)}>
    <div class="s9-at-head-main">
      <span class="s9-at-kicker s9-mono">${S9.AT_TEXT.kicker}</span>
      <div class="s9-at-title-row">
        <h2 class="s9-h s9-at-title">${S9.AT_TEXT.title}</h2>
        <span class="s9-at-title-en s9-mono">${S9.AT_TEXT.en}</span>
        <span class="s9-at-count s9-mono">${C.steps} 步 · ${C.tips} 条要点 · ${C.strings} 段原文 · ${C.quiz} 题自测</span>
      </div>
      <p class="s9-at-sub">${escText(S9.AT_TEXT.sub)}</p>
      <p class="s9-at-intro">四步是一圈闭环：先扫频找谐振点，再按谐振偏哪边判断振子长短，逐次少量修剪并复扫，最后用驻波比与带宽验收。四条要点是测量条件；12 段原文逐字照录，页尾自测与相关主题由路由外壳追加。</p>
      <div class="s9-at-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-at-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        ${S9.AT_STEPS.map((s) => `<span role="listitem" data-tone="${s.tone}"><b class="s9-mono">${s.no}</b>${escText(s.name)}</span>`).join('')}
      </div>
      <div class="s9-at-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-at-bound"><span class="s9-mono">SCOPE</span>只读速查 · 不含分析仪型号、扫频参数与修剪尺寸计算；扫频图是示意，不是测量结果。</p>
    </div>
    <div class="s9-at-head-side">${S9.atScope()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-at-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('at', C.steps, '步', '调试流程', '初测 / 判断 / 修剪 / 验证', 'blue')}
    ${F.readoutCard('at', C.tips, '条', '调试要点', '留余量 / 原位 / 测天线端 / 记录', 'accent')}
    ${F.readoutCard('at', C.strings, '段', '原文条目', `${C.steps} 步 + ${C.tips} 条 · 全量上页`, 'green')}
    ${F.readoutCard('at', C.quiz, '题', '页尾自测', '外壳追加 · 可空', 'gold')}
  </div>`;

  /* ---------- 01 调试流程 ---------- */
  const loop = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="at-loop-h">调试流程：初测、判断、修剪、验证</h3>
    <p class="s9-at-intro-p">四步按顺序读，但不是一个一次性清单：每次动过振子，都回到 01 复扫。右侧小图只画本步的关系，原文整句在每一步里。</p>
    <ol class="s9-at-loop" aria-label="调试闭环的四步">${S9.AT_STEPS.map(S9.atLoopNode).join('')}</ol>
    <p class="s9-at-loop-return"><span class="s9-mono" aria-hidden="true">↺</span>修剪 / 加长之后回到 01 复扫，直到 04 的驻波与带宽满足需要。</p>
    <ol class="s9-at-steps" aria-label="四条调试步骤">${S9.AT_STEPS.map(S9.atStep).join('')}</ol>
    <div class="s9-at-foot">${F.note('4 个步骤词名（序号提为 01–04）与 4 段说明来自 ham_web_core::antenna_tuning::TUNING_STEPS；SWEEP / JUDGE / TRIM / VERIFY 是呈现派生，未改写原文。02 的「偏高 / 偏低」方向与 04 的 1.5 / 2.0 阈值都逐字取自对应句子。')}</div>
  `, { className: 's9-at-loop-panel', attrs: `aria-labelledby="at-loop-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead(S9.AT_TEXT.loop, `${C.steps} 步 · 一圈闭环 · 原文照录`) })}`;

  /* ---------- 02 调试要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="at-tips-h">调试要点：留余量、原位测、测天线端、边测边记</h3>
    <p class="s9-at-intro-p">四条都是让读数可信的条件：修剪留余量、天线在原位、尽量测天线端、边测边记。短标签从原文摘出，整句在卡内。</p>
    <ul class="s9-at-tips" aria-label="四条调试要点">${S9.AT_TIPS.map(S9.atTip).join('')}</ul>
    <div class="s9-at-foot">${F.note('4 条来自 ham_web_core::antenna_tuning::TUNING_TIPS；T1–T4 与四条短标签是呈现派生，不补做法、数值或新的测量步骤。')}</div>
  `, { className: 's9-at-tips-panel', attrs: `aria-labelledby="at-tips-h" ${S9.attrI(4)}`, flush: true, tag: 'section', head: F.panelHead(S9.AT_TEXT.tips, `${C.tips} 条 · 测量条件 · 原文照录`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="at-after-h">页尾：自测 3 题、相关主题 3 条与本页没有溯源行</h3>
    <div class="s9-at-after-body">
      <div class="s9-at-after-cell">
        <div class="s9-at-after-head"><span class="s9-at-after-no s9-mono">01</span><span class="s9-at-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-at-after-figure"><span class="s9-at-after-num s9-mono">${C.quiz}</span><span class="s9-at-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /antenna-tuning → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-at-after-cell">
        <div class="s9-at-after-head"><span class="s9-at-after-no s9-mono">02</span><span class="s9-at-after-flag s9-mono">静态登记 · ${C.related} 条</span></div>
        <div class="s9-at-after-topics">${S9.AT_RELATED.map((topic) => {
    const board = routeBoardId(topic.route);
    return `<a class="s9-at-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(topic.name)}</a>`;
  }).join('')}</div>
        <h4>相关主题</h4>
        <p class="s9-note">3 条由 core::related::RELATED 登记：匹配与馈线 / 天线分析仪 / 测量仪表；跳转后离开本页。</p>
      </div>
      <div class="s9-at-after-cell">
        <div class="s9-at-after-head"><span class="s9-at-after-no s9-mono">03</span><span class="s9-at-after-flag s9-mono">页面内</span></div>
        <h4>溯源</h4>
        <p class="s9-at-source">本页没有溯源行。</p>
        <p class="s9-note">AntennaTuningPage 只挂 KnowledgePage / StepsSection / BulletSection，未使用 ProvenanceNote；4 步 + 4 条为编译期常量。设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
  `, { className: 's9-at-after', attrs: `aria-labelledby="at-after-h" ${S9.attrI(5)}`, flush: true, tag: 'section', head: F.panelHead(S9.AT_TEXT.after, '路由外壳 · 2 块 + 1 条说明') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['4 步流程', '每步都有步骤名与说明；不画骨架屏', '单测钉住'],
    ['4 条要点', '逐字显示；条数固定为 4', '单测钉住'],
    ['12 段原文', '4 个步骤词名（序号提为 01–04）+ 4 段说明 + 4 条要点，全部上页', '原文照录'],
    ['扫频示意', '只标谐振点、目标频率、1.5 / 2.0 与偏低 / 偏高方向；「示意 · 非测量」可见', '呈现派生'],
    ['步骤小图', '四张小图各画一步的关系；对读屏隐藏，原文在行内', '呈现派生'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 3 条：匹配与馈线 / 天线分析仪 / 测量仪表', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；公式与单位不翻译', '译文层'],
    ['站内搜索', '4 步 + 4 条共 8 条入索引，落到本页', '外壳能力'],
    ['窄屏', '页头、步骤与要点单列；小图整宽，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求，无加载 / 错误态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 步与 4 条要点都是编译期常量，页面不发请求。', { tone: 'info' })}
      <div class="s9-at-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-at-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-at-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-at-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-at-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 360px 扫频图；4 项读数一行；01 闭环条 + 四步行（右侧 168px 小图）；02 2 × 2 条件卡；03 三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），扫频图整宽且 ≤ 460px；读数 2 × 2；01 步行改为「编号 + 主文」两列，小图落在主文下方；02 2 × 2；03 三格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2 × 2；01 闭环条两行、四步行单列、小图整宽；02 单列；03 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 12 段原文；长句换行不截断，扫频图与小图按容器缩放，不横向滚。')}
    </div>
    <div class="s9-at-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-at-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-at-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('4 步流程'), '词名 + 说明（序号提为 01–04，词名与说明逐字）', 'ham_web_core::antenna_tuning::TUNING_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('4 条要点'), '调试要点原文（逐字）', 'ham_web_core::antenna_tuning::TUNING_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '调试步骤 / 调试要点', 'common.tuning-steps / common.tuning-notes', F.badge('界面词典', 'accent')],
          [F.mono('扫频示意'), '谐振点 / 目标频率 / 1.5 / 2.0 / 偏低偏长 / 偏高偏短', '本页按步骤 01 / 02 / 04 画关系，不标频率与读数', F.badge('呈现派生')],
          [F.mono('步骤短标签'), 'SWEEP / JUDGE / TRIM / VERIFY 与四条读法', '本页按步骤动作摘录', F.badge('呈现派生')],
          [F.mono('要点短标签'), '宁长勿短 / 最终高度与位置 / 馈线会影响读数 / 记录少往返', '本页从四条要点摘出', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/antenna-tuning → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可空')],
          [F.mono('相关主题'), '匹配与馈线 / 天线分析仪 / 测量仪表 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（4 个步骤对 + 4 条要点）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.strings} 段正文经 kt_tracked 挂知识库词典（en / es）`, 'data/knowledge-i18n/{en,es}/antenna_tuning.json', F.badge('译文层')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennaTuningPage', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空（步骤 ≥ 3、要点非空）；只有外壳块可为空', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '页面不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '不含分析仪读数、扫频参数与修剪尺寸计算；/antenna-analyzer、/vna、/meters 各有专页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = 4 个步骤词名 + 4 段说明 + 4 条要点；搜索 ${C.search} 条 = 4 个步骤对 + 4 条要点。扫频图、四张小图、编号与短标签都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块标题的英文小标（TUNING LOOP / FIELD NOTES）是设计标注，不是产品译文。')}
  `, { className: 's9-at-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 两张面板', '页头 + **扫频示意** + 4 项读数 + 四步读法；先看到「谐振点 / 偏高 / 偏低 / 1.5 / 2.0」的关系'],
    ['结构', '4 条步骤行 + 4 条圆点列表，两块互不相干', '**01 调试流程** + **02 调试要点**；流程回答「怎么调」，要点回答「怎么测得准」'],
    ['步骤', '步骤名 + 一句说明，等权排列', '四步变成 **01–04 闭环**：编号 + 动作标签 + 原文 + 读法 + 本步小图；原文整句不拆'],
    ['判断', '一句话「偏高偏短、偏低偏长」', '**双向尺**：偏低 · 偏长 ↔ 谐振 ↔ 偏高 · 偏短，方向一眼可见'],
    ['修剪', '一句话「逐次少量修剪或加长」', '**留余量 / 少量 / 每次复扫** 小图；不新增剪切长度或次数'],
    ['验证', '一句话「< 2（理想 < 1.5）+ 带宽」', '**阈值条**：2.0 / 1.5 两条参考线与带宽括线；不新增测量值'],
    ['要点', '4 条无编号圆点', '**2 × 2 测量条件卡**：T1–T4 + 短标签 + 原文；不加勾选框或进度'],
    ['手机', '单列文本', '单列重排；扫频图与小图整宽；12 段原文不截断，横向溢出 0'],
    ['页尾', '自测 3 题 + 相关主题 3 条；无溯源', '同一位置；相关主题 3 条可点，明确「本页没有溯源行」'],
    ['能力', '4 步 + 4 条 + 自测 + 相关', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-at-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-tuning-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-at-changed', flush: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-at-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 扫频示意 + 读法）→ 4 项读数 → 01 调试流程 → 02 调试要点 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.steps} 步 + ${C.tips} 条要点 + 1 张扫频示意 + 3 题自测 + 3 条相关；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/feedline 匹配与馈线；/antenna-analyzer 天线分析仪；/meters 测量仪表；/antenna-installation 天线架设。'],
          ['覆盖路由', '/antenna-tuning · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-at-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · TUNING BENCH', 'tools 族 · 静态速查') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-at-page">
    ${head}
    ${readout}
    ${loop}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
