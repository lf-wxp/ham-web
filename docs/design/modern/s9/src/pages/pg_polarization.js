/* S9 CONSOLE · s9/src/pages/pg_polarization.js · 天线极化（/polarization）页面级板
   功能基线：crates/app/src/pages/polarization.rs
   + crates/core/src/polarization.rs::{POLARIZATION_TYPES, POLARIZATION_TIPS}
   + 路由外壳追加的「自测 3 题」（/polarization → 天线）与「相关主题」3 条。
   版面：页头（身份 + 波前仪 + 四形态图例）→ 01 四类极化
        → 02 极化匹配（正交对表 + 四条要点）→ 03 判断四问
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   四类名称与说明、四条要点都是 core 的逐字快照；
   波前仪、卡面字形、读法键、对表图与判断四问只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-polarization-page-redesign.md。 */

/* crates/core/src/polarization.rs::POLARIZATION_TYPES（4 类：名称 / 说明逐字照录）。
   en / readLabel / read / glyph / tone 是版式派生：en 只做英文扫读，
   read 只摘原文里的词，glyph 只表达电场在波前平面上的形态。 */
S9.POL_TYPES = [
  {
    no: '01',
    key: 'horizontal',
    en: 'HORIZONTAL',
    term: '水平极化',
    text: '电场方向与地面平行，HF 偶极、八木常用。',
    readLabel: '电场',
    read: '与地面平行',
    tone: 'accent',
  },
  {
    no: '02',
    key: 'vertical',
    en: 'VERTICAL',
    term: '垂直极化',
    text: '电场方向垂直地面，车载天线、手持机常用。',
    readLabel: '电场',
    read: '垂直地面',
    tone: 'blue',
  },
  {
    no: '03',
    key: 'circular',
    en: 'CIRCULAR',
    term: '圆极化',
    text: '电场矢量旋转，用于卫星通信（RHCP / LHCP）。',
    readLabel: '旋向',
    read: 'RHCP / LHCP',
    tone: 'green',
  },
  {
    no: '04',
    key: 'elliptical',
    en: 'ELLIPTICAL',
    term: '椭圆极化',
    text: '介于线极化与圆极化之间的一般情况。',
    readLabel: '位置',
    read: '介于线极化与圆极化之间',
    tone: 'gold',
  },
];

/* crates/core/src/polarization.rs::POLARIZATION_TIPS（4 条逐字照录）。
   tag / key / tone 只摘每条正文里的词与数字，不新增步骤或结论。 */
S9.POL_TIPS = [
  {
    no: '01',
    tag: '失配',
    key: '20dB 以上',
    text: '收发极化不一致会产生极化损耗：正交线极化理论上完全失配，实际因去极化通常仍有 20dB 以上隔离。',
    tone: 'accent',
  },
  {
    no: '02',
    tag: '频段',
    key: 'HF 较小 · VHF/UHF 显著',
    text: 'HF 天波经电离层旋转，极化影响较小；VHF / UHF 视距影响显著。',
    tone: 'blue',
  },
  {
    no: '03',
    tag: '卫星',
    key: 'RHCP / LHCP',
    text: '卫星通信多用圆极化，需注意左右旋（RHCP / LHCP）匹配。',
    tone: 'green',
  },
  {
    no: '04',
    tag: '移动台',
    key: '垂直 × 水平',
    text: '移动台多为垂直极化，与基地水平极化天线通联会有损耗。',
    tone: 'gold',
  },
];

/* 判断四问：把四条要点按「先看是否同极化 → 看频段 → 看旋向 → 看台型」
   排成可扫读的顺序。问题与判据只由原文句子 / 短语组成，不是新数据。 */
S9.POL_CHAIN = [
  {
    no: 'Q1',
    key: 'polarity',
    title: '收发是否同极化？',
    en: 'POLARITY',
    judge: '不一致',
    read: '极化损耗',
    detail: '正交线极化理论上完全失配，实际通常仍有 20dB 以上隔离。',
    src: '要点 01',
    tone: 'accent',
  },
  {
    no: 'Q2',
    key: 'band',
    title: '工作在 HF 还是 VHF / UHF？',
    en: 'BAND',
    judge: 'HF 天波 / 视距',
    read: '影响较小 / 显著',
    detail: 'HF 天波经电离层旋转；VHF / UHF 视距影响显著。',
    src: '要点 02',
    tone: 'blue',
  },
  {
    no: 'Q3',
    key: 'sense',
    title: '卫星链路用哪种旋向？',
    en: 'SENSE',
    judge: '圆极化',
    read: 'RHCP / LHCP 需匹配',
    detail: '卫星通信多用圆极化，需注意左右旋匹配。',
    src: '要点 03',
    tone: 'green',
  },
  {
    no: 'Q4',
    key: 'station',
    title: '一端是移动台吗？',
    en: 'STATION',
    judge: '垂直 × 水平',
    read: '通联会有损耗',
    detail: '移动台多为垂直极化，与基地水平极化天线通联会有损耗。',
    src: '要点 04',
    tone: 'gold',
  },
];

/* core::related::RELATED['/polarization'] 的三条目标（顺序即外壳展示顺序）。 */
S9.POL_RELATED = [
  { name: '天线型式', route: '/antennas' },
  { name: '匹配与馈线', route: '/feedline' },
  { name: '天线阵列 / 相控阵', route: '/antenna-array' },
];

S9.POL_COUNT = {
  types: S9.POL_TYPES.length,
  tips: S9.POL_TIPS.length,
  chain: S9.POL_CHAIN.length,
  related: S9.POL_RELATED.length,
  segments: S9.POL_TYPES.length * 2 + S9.POL_TIPS.length,
  search: S9.POL_TYPES.length + S9.POL_TIPS.length,
  quiz: 3,
};

/* 卡面字形：波前平面上的电场轨迹（不是幅度、轴比或场强读数）。
   四种形态共用同一组轴与环，靠轨迹形状区分；颜色取 --pol-c。 */
S9.polGlyph = (kind) => {
  const axes = `<circle class="s9-pol-g-ring" cx="32" cy="32" r="27"></circle>
    <path class="s9-pol-g-axis" d="M5 32h54M32 5v54"></path>`;
  if (kind === 'horizontal') {
    return `<svg class="s9-pol-g-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      ${axes}
      <path class="s9-pol-g-vector" d="M13 32h38"></path>
      <path class="s9-pol-g-head" d="M13 32l7-4M13 32l7 4M51 32l-7-4M51 32l-7 4"></path>
    </svg>`;
  }
  if (kind === 'vertical') {
    return `<svg class="s9-pol-g-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      ${axes}
      <path class="s9-pol-g-vector" d="M32 13v38"></path>
      <path class="s9-pol-g-head" d="M32 13l-4 7M32 13l4 7M32 51l-4-7M32 51l4-7"></path>
    </svg>`;
  }
  if (kind === 'circular') {
    return `<svg class="s9-pol-g-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      ${axes}
      <circle class="s9-pol-g-vector" cx="32" cy="32" r="17"></circle>
      <path class="s9-pol-g-head" d="M43 19l6-1-1 6"></path>
    </svg>`;
  }
  return `<svg class="s9-pol-g-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    ${axes}
    <ellipse class="s9-pol-g-vector" cx="32" cy="32" rx="22" ry="9" transform="rotate(-24 32 32)"></ellipse>
    <path class="s9-pol-g-head" d="M47 19l5 2-3 5"></path>
  </svg>`;
};

/* 页头波前仪：把四种形态叠在同一张波前平面上 —— 水平 / 垂直两条电场矢量、
   圆极化的旋转环、椭圆极化的斜椭圆。只表形态，不是场强、轴比或隔离度读数。 */
S9.polScope = () => `<svg class="s9-pol-scope-svg" viewBox="0 0 320 180" fill="none" aria-hidden="true">
  <path class="s9-pol-s-axis" d="M78 90h164M160 14v152"></path>
  <circle class="s9-pol-s-ring" cx="160" cy="90" r="64"></circle>
  <ellipse class="s9-pol-s-ellipse" cx="160" cy="90" rx="57" ry="22" transform="rotate(-22 160 90)"></ellipse>
  <circle class="s9-pol-s-circle" cx="160" cy="90" r="40"></circle>
  <path class="s9-pol-s-spin" d="M190 62l7-2-1 7"></path>
  <path class="s9-pol-s-h" d="M92 90h136"></path>
  <path class="s9-pol-s-hhead" d="M92 90l8-4M92 90l8 4M228 90l-8-4M228 90l-8 4"></path>
  <path class="s9-pol-s-v" d="M160 26v128"></path>
  <path class="s9-pol-s-vhead" d="M160 26l-4 8M160 26l4 8M160 154l-4-8M160 154l4 8"></path>
  <circle class="s9-pol-s-dot" cx="160" cy="90" r="2.4"></circle>
  <text class="s9-pol-s-label" x="236" y="94">H</text>
  <text class="s9-pol-s-label" x="168" y="20">V</text>
</svg>`;

/* 02 对表仪：正交的两条线极化矢量 + 直角标记。
   只画「正交」这一种关系；20dB 以上隔离仍由右侧第 1 行原文给出。 */
S9.polAlign = () => `<svg class="s9-pol-align-svg" viewBox="0 0 260 140" fill="none" aria-hidden="true">
  <path class="s9-pol-a-axis" d="M58 70h144M130 10v120"></path>
  <circle class="s9-pol-a-ring" cx="130" cy="70" r="52"></circle>
  <path class="s9-pol-a-h" d="M84 70h92"></path>
  <path class="s9-pol-a-head" d="M84 70l7-4M84 70l7 4M176 70l-7-4M176 70l-7 4"></path>
  <path class="s9-pol-a-v" d="M130 26v88"></path>
  <path class="s9-pol-a-head" d="M130 26l-4 7M130 26l4 7M130 114l-4-7M130 114l4-7"></path>
  <path class="s9-pol-a-arc" d="M158 70a28 28 0 0 0-28-28"></path>
  <path class="s9-pol-a-corner" d="M130 82h12v-12"></path>
  <text class="s9-pol-a-label" x="184" y="74">H</text>
  <text class="s9-pol-a-label" x="138" y="20">V</text>
</svg>`;

S9.polTypeCard = (t) => `<article class="s9-pol-type" data-tone="${t.tone}" data-key="${t.key}">
  <div class="s9-pol-type-top">
    <span class="s9-pol-type-no s9-mono">${escText(t.no)}</span>
    <span class="s9-pol-type-en s9-mono">${escText(t.en)}</span>
    <span class="s9-pol-type-glyph">${S9.polGlyph(t.key)}</span>
  </div>
  <h4>${escText(t.term)}</h4>
  <p>${escText(t.text)}</p>
  <div class="s9-pol-type-read">
    <span class="s9-pol-type-read-k">${escText(t.readLabel)}</span>
    <b class="s9-mono">${escText(t.read)}</b>
  </div>
</article>`;

S9.polTipRow = (n) => `<li class="s9-pol-tip" data-tone="${n.tone}">
  <span class="s9-pol-tip-no s9-mono">${escText(n.no)}</span>
  <div class="s9-pol-tip-main">
    <div class="s9-pol-tip-top"><span class="s9-pol-tip-tag">${escText(n.tag)}</span></div>
    <p>${escText(n.text)}</p>
  </div>
  <span class="s9-pol-tip-key s9-mono">${escText(n.key)}</span>
</li>`;

S9.polStep = (s) => `<li class="s9-pol-step" data-tone="${s.tone}">
  <div class="s9-pol-step-top">
    <span class="s9-pol-step-no s9-mono">${escText(s.no)}</span>
    <span class="s9-pol-step-en s9-mono">${escText(s.en)}</span>
  </div>
  <h4>${escText(s.title)}</h4>
  <div class="s9-pol-step-judge">
    <span class="s9-pol-step-judge-k">${escText(s.judge)}</span>
    <span class="s9-pol-step-read s9-mono">${escText(s.read)}</span>
  </div>
  <p>${escText(s.detail)}</p>
  <span class="s9-pol-step-src s9-mono">${escText(s.src)}</span>
</li>`;

S9.B.pg_polarization = () => {
  const P = S9.POL_COUNT;
  const contract = S9.routeDataContract('/polarization', 'antennas');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-pol-head" ${S9.attrI(1)}>
    <div class="s9-pol-head-main">
      <span class="s9-pol-kicker s9-mono">ANTENNAS / POLARIZATION</span>
      <div class="s9-pol-title-row">
        <h2 class="s9-h s9-pol-title">天线极化</h2>
        <span class="s9-pol-title-en s9-mono">POLARIZATION</span>
        <span class="s9-pol-count s9-mono">${P.types} 类型 · ${P.tips} 要点 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-pol-sub">水平 · 垂直 · 圆极化</p>
      <p class="s9-pol-intro">只做静态速查：电场方向怎样分出四种极化、收发极化对不上会怎样，以及四条选择与匹配要点。天线型式、匹配与馈线、天线阵列分别属于 /antennas、/feedline、/antenna-array；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
      <div class="s9-pol-readpath" role="list" aria-label="本页判断四问索引">
        <span class="s9-pol-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">Q1</b>极化一致</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">Q2</b>频段</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">Q3</b>旋向</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">Q4</b>台型</span>
      </div>
    </div>
    <div class="s9-pol-head-side">
      <div class="s9-pol-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('RHCP / LHCP')}</div>
      <div class="s9-pol-scope">
        <div class="s9-pol-scope-head"><span>波前平面 / WAVEFRONT</span><span class="s9-mono">4 FORMS</span></div>
        <div class="s9-pol-scope-figure">${S9.polScope()}</div>
        <div class="s9-pol-legend" role="list" aria-label="四类极化">
          <span role="listitem" data-tone="accent"><i aria-hidden="true"></i>水平</span>
          <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>垂直</span>
          <span role="listitem" data-tone="green"><i aria-hidden="true"></i>圆</span>
          <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>椭圆</span>
        </div>
        <p class="s9-pol-scope-note">示意：只看电场在波前平面上的轨迹，不是场强或轴比读数。</p>
      </div>
      <div class="s9-pol-scope-lite" role="group" aria-label="四类极化速览">
        <span data-tone="accent"><b>水平</b><i>与地面平行</i></span>
        <span data-tone="blue"><b>垂直</b><i>垂直地面</i></span>
        <span data-tone="green"><b>圆</b><i>RHCP / LHCP</i></span>
        <span data-tone="gold"><b>椭圆</b><i>介于两者之间</i></span>
      </div>
    </div>
  </div>`;

  /* ---------- 01 四类极化 ---------- */
  const types = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pol-t-h">四类极化：4 类</h3>
    <div class="s9-pol-type-grid">${S9.POL_TYPES.map(S9.polTypeCard).join('')}</div>
    <div class="s9-pol-types-foot">${F.note('四张卡按 core 源顺序：水平 → 垂直 → 圆 → 椭圆；卡面字形只画电场在波前平面上的轨迹，不代表场强、轴比或增益。右侧读法键只摘原文里的词（与地面平行 / 垂直地面 / RHCP / LHCP / 介于线极化与圆极化之间）。')}</div>
  `, { className: 's9-pol-types', attrs: `aria-labelledby="pol-t-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 四类极化 / TYPES', `${P.types} 类 · 名称 + 说明 · 原文照录`) })}`;

  /* ---------- 02 极化匹配 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pol-a-h">极化匹配要点：4 条</h3>
    <div class="s9-pol-tips-body">
      <div class="s9-pol-align">
        <div class="s9-pol-align-head"><span>对表 / ALIGNMENT</span><span class="s9-mono">ORTHOGONAL</span></div>
        <div class="s9-pol-align-figure">${S9.polAlign()}</div>
        <div class="s9-pol-align-read">
          <span class="s9-pol-align-k">正交 · 线极化</span>
          <span class="s9-pol-align-fail">理论上完全失配</span>
          <span class="s9-pol-align-keep"><i>实际 · 去极化</i><b class="s9-mono">20dB 以上隔离</b></span>
        </div>
        <p class="s9-pol-align-note">示意：只画两条线极化电场方向的直角关系；20dB 以上隔离以右侧原文为准。</p>
      </div>
      <ol class="s9-pol-tips">${S9.POL_TIPS.map(S9.polTipRow).join('')}</ol>
    </div>
    <div class="s9-pol-tips-foot">${F.note('四条按 core 源顺序；标签「失配 / 频段 / 卫星 / 移动台」与读法键只摘正文里的词与数字，不新增步骤。第 1 条同时给出「理论完全失配」与「实际 20dB 以上隔离」两个口径，对表仪只画前者，后者仍以原文为准。')}</div>
  `, { className: 's9-pol-tips-panel', attrs: `aria-labelledby="pol-a-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 极化匹配 / ALIGNMENT', `${P.tips} 条 · 失配 / 频段 / 卫星 / 移动台 · 原文照录`) })}`;

  /* ---------- 03 判断四问 ---------- */
  const chain = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pol-q-h">判断四问：4 问</h3>
    <ol class="s9-pol-chain">${S9.POL_CHAIN.map(S9.polStep).join('')}</ol>
    <div class="s9-pol-chain-foot">${F.note('四问按「极化一致 → 频段 → 旋向 → 台型」排列，只把 02 的四条要点改写成提问与判据；不新增角度、损耗数值、距离或频率。原文整句仍在 02 里。')}</div>
  `, { className: 's9-pol-chain-panel', attrs: `aria-labelledby="pol-q-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 判断四问 / FIELD CHECK', `${P.chain} 问 · 由四条要点合成 · 不是新数据`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-pol-after-body">
      <div class="s9-pol-after-cell">
        <div class="s9-pol-after-head">
          <span class="s9-pol-after-no s9-mono">01</span>
          <span class="s9-pol-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-pol-after-figure"><span class="s9-pol-after-num s9-mono">${P.quiz}</span><span class="s9-pol-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /polarization → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-pol-after-cell">
        <div class="s9-pol-after-head">
          <span class="s9-pol-after-no s9-mono">02</span>
          <span class="s9-pol-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-pol-topics">${S9.POL_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-pol-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-pol-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-pol-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-pol-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-pol-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-pol-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 340px 波前仪；01 四卡横排；02 左对表 300px、右四行；03 四问横排；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，波前仪整宽；01 改为 2 × 2；02 单列（对表整宽）；03 改为 2 × 2；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '波前仪收成四段读数；01 在 641–720 为 2 × 2、≤640 单列；02 单列；03 单列；页尾纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-pol-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-pol-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-pol-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('四类极化'), `${P.types} 条：名称 / 说明`, 'ham_web_core::polarization::POLARIZATION_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('匹配要点'), `${P.tips} 条：正文`, 'ham_web_core::polarization::POLARIZATION_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${P.types} 类型 · ${P.tips} 要点 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度', F.badge('派生')],
          [F.mono('读法键'), '与地面平行 / 垂直地面 / RHCP / LHCP / 介于线极化与圆极化之间 / 20dB 以上 / HF 较小 · VHF/UHF 显著 / 垂直 × 水平', '设计板派生 · 只取原文词与数字', F.badge('派生')],
          [F.mono('波前仪'), '四种形态叠加在同一波前平面', '设计板绘制 · 非场强 / 轴比', F.badge('示意样本')],
          [F.mono('对表仪'), '正交线极化对 + 20dB 以上隔离', 'POLARIZATION_TIPS 第 1 条 · 原文', F.badge('静态数据', 'accent')],
          [F.mono('判断四问'), `${P.chain} 问：极化一致 → 频段 → 旋向 → 台型`, '设计板合成 · 4 条要点', F.badge('派生')],
          [F.mono('页尾自测'), '/polarization → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：天线型式 · 匹配与馈线 · 天线阵列 / 相控阵`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段正文经 kt_tracked 挂知识库词典（RHCP / LHCP 不译；en / es）；页头标题 / 副标题走 t()；两段区块标题在产品里是字面量中文`, 'data/knowledge-i18n/{en,es}/polarization.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 polarization_data_populated）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`波前仪、卡面字形、读法键、对表图与判断四问都是版式层：core 只有 ${P.types} 条类型 + ${P.tips} 条要点（${P.segments} 段原文）；派生层不改写任何读数。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块标题的英文小标（TYPES / ALIGNMENT / FIELD CHECK）是设计标注，不是产品译文。')}
  `, { className: 's9-pol-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-pol-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 波前仪）→ 01 四类 → 02 极化匹配 → 03 判断四问 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.types} 类型 + ${P.tips} 条要点 + ${P.chain} 步判断；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/antennas 天线型式；/feedline 匹配与馈线；/antenna-array 天线阵列 / 相控阵；/antenna-theory 天线理论。'],
          ['覆盖路由', '/polarization · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-pol-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-pol-page">
    ${head}
    ${types}
    ${tips}
    ${chain}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
