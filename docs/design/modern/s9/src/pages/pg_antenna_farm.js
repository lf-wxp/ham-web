/* S9 CONSOLE · s9/src/pages/pg_antenna_farm.js · 天线农场规划（/antenna-farm）页面级板
   功能基线：crates/app/src/pages/antenna_farm.rs
   + crates/core/src/antenna_farm.rs::{FARM_FACTORS（6 条）, FARM_TIPS（4 条）}
   + 路由外壳：/antenna-farm → topic_quiz 分类「天线」（自测 3 题）与 related 3 条。
   版面：页头（身份 + 台站总图 + 读法）→ 4 项读数 → 01 规划要素（6 条 3 段）
        → 02 实践要点（4 条）→ 03 页尾（自测 / 相关主题 / 无溯源）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   6 条规划要素（术语 / 说明）与 4 条实践要点逐字照录 core；
   A1–A6 锚点、F1–F6、T1–T4、三段分组与总图只服务扫读，原文整句仍在台账与要点里。
   真实口径与差异见 docs/design/modern/s9-antenna-farm-page-redesign.md。 */

/* ---------- 数据：6 条规划要素（term / text 逐字照录 core） ----------
   group 是呈现派生：按原文顺序切成 2 / 2 / 2 三段，不改顺序。
   anchor 指向页头总图上的 A1–A6；chips 只摘原文里的短语。 ---------- */

S9.AF_FACTORS = [
  {
    no: 'F1',
    key: 'site',
    tone: 'accent',
    group: 'survey',
    term: '场地评估',
    en: 'SITE',
    anchor: 'A1',
    text: '记录可用面积、可架设高度、与邻居和电力线的距离。',
    chips: ['可用面积', '可架设高度', '与邻居和电力线的距离'],
  },
  {
    no: 'F2',
    key: 'list',
    tone: 'blue',
    group: 'survey',
    term: '天线清单',
    en: 'INVENTORY',
    anchor: 'A2',
    text: '列出所需波段与天线类型：HF 偶极、八木、垂直、VHF/UHF。',
    chips: ['HF 偶极', '八木', '垂直', 'VHF/UHF'],
  },
  {
    no: 'F3',
    key: 'spacing',
    tone: 'green',
    group: 'layout',
    term: '间距与隔离',
    en: 'SPACING',
    anchor: 'A3',
    text: '天线间保持足够间距，减小互耦与方向图畸变。',
    chips: ['足够间距', '减小互耦', '方向图畸变'],
  },
  {
    no: 'F4',
    key: 'height',
    tone: 'gold',
    group: 'layout',
    term: '高度分层',
    en: 'HEIGHT',
    anchor: 'A4',
    text: '不同波段天线错层架设，高频在上、低频在下。',
    chips: ['错层架设', '高频在上', '低频在下'],
  },
  {
    no: 'F5',
    key: 'feedline',
    tone: 'green',
    group: 'route',
    term: '馈线走向',
    en: 'FEEDLINE',
    anchor: 'A5',
    text: '馈线集中走线、就近接地，避免与天线平行耦合。',
    chips: ['集中走线', '就近接地', '避免与天线平行耦合'],
  },
  {
    no: 'F6',
    key: 'switch',
    tone: 'blue',
    group: 'route',
    term: '旋转器与切换',
    en: 'ROTATOR',
    anchor: 'A6',
    text: '多天线共用塔时配置旋转器与天线切换器、堆叠开关。',
    chips: ['旋转器', '天线切换器', '堆叠开关'],
  },
];

/* ---------- 数据：4 条实践要点（text 逐字照录 core） ----------
   title 摘自原文主语；links 指向 01 的相关要素，glyph 只画关系不写读数。 ---------- */

S9.AF_TIPS = [
  {
    no: 'T1',
    key: 'orthogonal',
    tone: 'accent',
    glyph: 'cross',
    title: '偶极相互垂直',
    text: 'HF 偶极相互垂直布置可显著减小相互影响。',
    links: ['F3', 'F4'],
    aria: '两副偶极在平面上相互垂直：一副东西向，一副南北向',
  },
  {
    no: 'T2',
    key: 'filter',
    tone: 'blue',
    glyph: 'bpf',
    title: '多部电台同时工作',
    text: '多部电台同时工作时，用带通滤波器隔离收发链路。',
    links: ['F6'],
    aria: '发射机经带通滤波器接到天线，接收链路同样经滤波器隔离',
  },
  {
    no: 'T3',
    key: 'record',
    tone: 'green',
    glyph: 'ledger',
    title: '记录每根天线的读数',
    text: '记录每根天线的谐振点与驻波比，便于快速定位故障。',
    links: ['F2'],
    aria: '一本两天线两行读数的台账：每行一条谐振点与驻波比记录',
  },
  {
    no: 'T4',
    key: 'ground',
    tone: 'gold',
    glyph: 'ground',
    title: '防雷与统一地网',
    text: '塔与天线做好防雷接地，统一接入地网。',
    links: ['F5'],
    aria: '塔与天线共用的接地符号，三条递减横线表示同一地网',
  },
];

S9.AF_GROUPS = [
  { key: 'survey', no: '01', label: '场地与清单', en: 'SURVEY & LIST', tone: 'accent', note: '先量场地，再列清单' },
  { key: 'layout', no: '02', label: '落位与隔离', en: 'PLACE & ISOLATE', tone: 'green', note: '间距与高度决定互耦' },
  { key: 'route', no: '03', label: '布线与切换', en: 'ROUTE & SWITCH', tone: 'blue', note: '馈线怎么走、天线怎么切' },
];

S9.AF_TEXT = {
  kicker: 'ANTENNAS / SITE PLAN',
  title: '天线农场规划',
  en: 'ANTENNA FARM',
  sub: '多天线台站的布局 · 隔离 · 馈线管理',
  plan: '01 规划要素 / SITE LEDGER',
  tips: '02 实践要点 / FIELD NOTES',
  after: '03 页尾 / AFTER',
};

S9.AF_COUNT = {
  factors: S9.AF_FACTORS.length,
  groups: S9.AF_GROUPS.length,
  tips: S9.AF_TIPS.length,
  segments: S9.AF_FACTORS.length * 2 + S9.AF_TIPS.length,
  quiz: 3,
  related: 3,
};

/* ---------- 渲染：02 要点小图（只画关系，不写读数） ---------- */

S9.afGlyph = (kind) => {
  const body = {
    cross: `<path d="M6 20h52M32 6v28"></path>
      <circle cx="32" cy="20" r="2.2"></circle>`,
    bpf: `<path d="M6 20h14M52 20h6"></path>
      <rect x="20" y="12" width="16" height="16" rx="1"></rect>
      <path d="M24 20h8M28 16v8"></path>
      <path d="M58 20l4-4v8z"></path>`,
    ledger: `<path d="M8 10h48M8 10v28M8 38h48"></path>
      <path d="M37 10v28"></path>
      <path d="M14 19h18M14 28h12"></path>
      <path d="M43 19h8M43 28h6"></path>`,
    ground: `<path d="M32 6v18"></path>
      <path d="M26 12h12M23 18h18M20 24h24"></path>
      <path d="M32 24v8"></path>
      <path d="M18 32h28M22 37h20M27 42h10"></path>`,
  }[kind] || '';
  return `<svg class="s9-af-glyph-svg" viewBox="0 0 64 46" fill="none" aria-hidden="true" focusable="false">${body}</svg>`;
};

/* ---------- 渲染：页头台站总图 ----------
   画布 320×250：场地边界内一座塔（八木在上、垂直在中、HF 偶极在下）、
   一副南北向偶极与塔上东西向偶极留出间距、馈线汇到地网、塔顶旋转器与塔基切换器；
   边界外画邻居与电力线。A1–A6 与 01 的锚点一一对应，全部不按真实比例。 ---------- */

S9.afKey = (x, y, mark, tone) => `<g class="s9-af-svg-key" data-tone="${tone}">
  <circle cx="${x}" cy="${y}" r="8.5"></circle>
  <text x="${x}" y="${y + 3.2}" text-anchor="middle">${mark}</text>
</g>`;

S9.afFigureSvg = () => {
  const label = '台站总平面示意：虚线方框是场地边界，左上角外是邻居房屋与电力线；场内右侧一座塔，从上到下依次是八木、垂直天线与东西向 HF 偶极，左侧另有一副南北向偶极，两副偶极之间标出间距；各天线馈线沿塔集中走线到左下角地网；塔顶是旋转器、塔基是切换器。A1 到 A6 与下方规划要素一一对应，示意不按比例。';
  return `<svg class="s9-af-svg" viewBox="0 0 320 250" role="img" aria-label="${escText(label)}">
    <!-- 场地边界：A1 -->
    <g class="s9-af-svg-site" aria-hidden="true">
      <path d="M16 32h288v186H16z" stroke-dasharray="5 4"></path>
      <path d="M16 40v-8h8M304 40v-8h-8M16 210v8h8M304 210v8h-8"></path>
    </g>

    <!-- 邻居与电力线：A1 -->
    <g class="s9-af-svg-neighbor" aria-hidden="true">
      <path d="M30 32v-14l15-9 15 9v14"></path>
      <path d="M38 32v-9h8v9"></path>
      <path d="M288 32V6M278 13h20M282 18h12"></path>
      <path d="M278 12Q264 19 248 15M282 17Q268 24 254 20" stroke-dasharray="3 3"></path>
    </g>

    <!-- 塔身 -->
    <g class="s9-af-svg-tower" aria-hidden="true">
      <path d="M216 212L222 78M240 212L234 78"></path>
      <path d="M218 190h20M219 168h18M220 146h16M221 124h14M222 102h12"></path>
      <path d="M218 190l18-22M238 190l-18-22M219 168l16-22M237 168l-16-22M221 124l12-22M233 124l-12-22" opacity=".45"></path>
    </g>

    <!-- 八木（高频在上）：A2 / A4 -->
    <g class="s9-af-svg-yagi" aria-hidden="true">
      <path d="M182 78h86"></path>
      <path d="M192 66v24M214 62v32M258 70v16"></path>
      <path d="M228 78v10"></path>
    </g>

    <!-- 垂直天线：A2 -->
    <g class="s9-af-svg-vert" aria-hidden="true">
      <path d="M198 112v30"></path>
      <path d="M193 142h10"></path>
      <circle cx="198" cy="112" r="1.8"></circle>
    </g>

    <!-- 东西向 HF 偶极（低频在下）：A2 / A3 / A4 -->
    <g class="s9-af-svg-dipole" aria-hidden="true">
      <path d="M178 158h100"></path>
      <path d="M178 153v10M278 153v10"></path>
      <circle cx="228" cy="158" r="2.2"></circle>
    </g>

    <!-- 南北向偶极：A2 / A3 -->
    <g class="s9-af-svg-dipole-alt" aria-hidden="true">
      <path d="M96 116v92"></path>
      <path d="M91 116h10M91 208h10"></path>
      <circle cx="96" cy="162" r="2.2"></circle>
    </g>

    <!-- 间距双向箭头：A3 -->
    <g class="s9-af-svg-dim" aria-hidden="true">
      <path d="M104 158h66" stroke-dasharray="4 3"></path>
      <path d="M104 158l7-3.5v7zM170 158l-7-3.5v7z"></path>
      <path d="M104 150v16M170 150v16"></path>
    </g>

    <!-- 馈线集中走线 + 地网：A5 -->
    <g class="s9-af-svg-feed" aria-hidden="true">
      <path d="M228 158v54l-54 14H86" stroke-dasharray="5 3"></path>
      <path d="M198 142v70" stroke-dasharray="2 4" opacity=".7"></path>
      <path d="M74 226h24M78 231h16M82 236h8"></path>
    </g>

    <!-- 旋转器（塔顶）与切换器（塔基）：A6 -->
    <g class="s9-af-svg-control" aria-hidden="true">
      <circle cx="228" cy="70" r="4.5"></circle>
      <path d="M228 74v4"></path>
      <rect x="242" y="196" width="14" height="11" rx="1"></rect>
      <path d="M245 199h8M245 203h5"></path>
    </g>

    <!-- 高度方向：A4 -->
    <g class="s9-af-svg-height" aria-hidden="true">
      <path d="M266 176V84"></path>
      <path d="M262 90l4-6 4 6"></path>
    </g>

    <!-- 编号与英文小标（中文说明在图例里） -->
    <g class="s9-af-svg-marks" aria-hidden="true">
      ${S9.afKey(30, 48, 'A1', 'accent')}
      ${S9.afKey(166, 64, 'A2', 'blue')}
      ${S9.afKey(137, 142, 'A3', 'green')}
      ${S9.afKey(290, 130, 'A4', 'gold')}
      ${S9.afKey(122, 232, 'A5', 'green')}
      ${S9.afKey(274, 204, 'A6', 'blue')}
      <text class="s9-af-svg-mark" x="274" y="96" text-anchor="start">HIGH</text>
      <text class="s9-af-svg-mark" x="274" y="182" text-anchor="start">LOW</text>
      <text class="s9-af-svg-mark" x="137" y="174" text-anchor="middle">SPACING</text>
      <text class="s9-af-svg-mark" x="74" y="248" text-anchor="middle">GROUND</text>
    </g>
  </svg>`;
};

S9.afFigure = () => `<div class="s9-af-figure">
  <div class="s9-af-figure-head"><span>台站总图 / SITE PLAN</span><span class="s9-mono">示意 · 非比例</span></div>
  <div class="s9-af-figure-body">${S9.afFigureSvg()}</div>
  <div class="s9-af-figure-legend" role="list" aria-label="总图锚点图例">
    ${S9.AF_FACTORS.map((f) => `<span role="listitem" data-tone="${f.tone}"><b class="s9-mono">${f.anchor}</b>${escText(f.term)}</span>`).join('')}
  </div>
  <p class="s9-af-figure-note">A1–A6 对应下方六条规划要素；天线高度、间距与场地尺寸都不按真实比例。</p>
</div>`;

/* ---------- 渲染：读数 / 台账 / 要点 ---------- */


S9.afItem = (f) => `<li class="s9-af-item" id="af-${f.key}" data-tone="${f.tone}">
  <div class="s9-af-item-no">
    <b class="s9-mono">${f.no}</b>
    <span class="s9-af-anchor s9-mono" aria-label="总图锚点 ${f.anchor}">${f.anchor}</span>
  </div>
  <div class="s9-af-item-main">
    <div class="s9-af-item-head">
      <h4>${escText(f.term)}</h4>
      <span class="s9-af-item-en s9-mono">${escText(f.en)}</span>
    </div>
    <p class="s9-af-item-text">${escText(f.text)}</p>
    <div class="s9-af-chips">${f.chips.map((c) => `<span>${escText(c)}</span>`).join('')}</div>
  </div>
</li>`;

S9.afGroup = (g) => {
  const items = S9.AF_FACTORS.filter((f) => f.group === g.key);
  return `<div class="s9-af-group" data-tone="${g.tone}">
    <div class="s9-af-group-head">
      <span class="s9-af-group-no s9-mono">${g.no}</span>
      <span class="s9-af-group-name">${escText(g.label)}</span>
      <span class="s9-af-group-en s9-mono">${escText(g.en)}</span>
      <span class="s9-af-group-meta">${escText(g.note)}</span>
    </div>
    <ol class="s9-af-items" aria-label="${escText(g.label)}：${items.length} 条规划要素">
      ${items.map(S9.afItem).join('')}
    </ol>
  </div>`;
};

S9.afTip = (t) => {
  const links = t.links
    .map((no) => {
      const f = S9.AF_FACTORS.find((x) => x.no === no);
      return `<span class="s9-af-link-chip"><b class="s9-mono">${f.no}</b>${escText(f.term)}</span>`;
    })
    .join('');
  return `<article class="s9-af-tip" id="af-tip-${t.key}" data-tone="${t.tone}">
    <header class="s9-af-tip-head">
      <span class="s9-af-tip-no s9-mono">${t.no}</span>
      <span class="s9-af-tip-glyph" role="img" aria-label="${escText(t.aria)}">${S9.afGlyph(t.glyph)}</span>
    </header>
    <h4>${escText(t.title)}</h4>
    <p class="s9-af-tip-text">${escText(t.text)}</p>
    <div class="s9-af-tip-links"><span class="s9-af-tip-links-label">对应要素</span>${links}</div>
  </article>`;
};

/* ---------- 页面板 ---------- */

S9.B.pg_antenna_farm = () => {
  const C = S9.AF_COUNT;
  const contract = S9.routeDataContract('/antenna-farm', 'antennas');
  const related = [
    ['/antenna-installation', '天线架设'],
    ['/grounding', '接地与防雷'],
    ['/safety', '射频安全'],
  ];

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-af-head" ${S9.attrI(1)}>
    <div class="s9-af-head-main">
      <span class="s9-af-kicker s9-mono">${S9.AF_TEXT.kicker}</span>
      <div class="s9-af-title-row">
        <h2 class="s9-h s9-af-title">${S9.AF_TEXT.title}</h2>
        <span class="s9-af-title-en s9-mono">${S9.AF_TEXT.en}</span>
        <span class="s9-af-count s9-mono">${C.factors} 条规划要素 · ${C.groups} 段 · ${C.tips} 条实践要点 · 页尾 ${C.quiz} 题 + ${C.related} 条相关</span>
      </div>
      <p class="s9-af-sub">${escText(S9.AF_TEXT.sub)}</p>
      <p class="s9-af-intro">一张台站总平面先把 ${C.factors} 条规划要素放回同一块场地：边界与邻居、四类天线、间距、高度分层、馈线汇线与旋转 / 切换；再用 ${C.tips} 条实践要点补上正交布置、滤波隔离、读数台账与防雷接地。${C.factors} 条与 ${C.tips} 条原文逐字照录，页尾自测与相关主题由路由外壳追加。</p>
      <div class="s9-af-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-af-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>看总图</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">02</b>对要素</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">03</b>记要点</span>
      </div>
      <div class="s9-af-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO CALC · 只读')}</div>
      <p class="s9-af-scope"><span class="s9-mono">SCOPE</span>只读规划速查 · 不含场地测量、风载 / 载荷校核、天线选型计算与施工许可；总图示意不按比例，也不给间距与高度的数值。</p>
    </div>
    <div class="s9-af-head-side">${S9.afFigure()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-af-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('af', C.factors, '条', '规划要素', '每条对应总图一个锚点', 'accent')}
    ${F.readoutCard('af', C.groups, '段', '规划顺序', '场地 → 落位 → 布线', 'green')}
    ${F.readoutCard('af', C.tips, '条', '实践要点', '布局 / 隔离 / 台账 / 接地', 'blue')}
    ${F.readoutCard('af', `${C.quiz}+${C.related}`, '项', '页尾两块', '自测 3 题 + 相关主题 3 条', 'gold')}
  </div>`;

  /* ---------- 01 规划要素 ---------- */
  const plan = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="af-plan-h">规划要素：场地与清单、落位与隔离、布线与切换</h3>
    <p class="s9-af-intro-p">六条要素按 core 原顺序切成三段，每段两条：先量场地、再列天线清单，然后排间距与高度，最后决定馈线怎么走、天线怎么切。F1–F6 与总图的 A1–A6 一一对应；分组只影响排列，不改写原文。</p>
    <div class="s9-af-groups">${S9.AF_GROUPS.map(S9.afGroup).join('')}</div>
    <div class="s9-af-foot">${F.note('6 条来自 ham_web_core::antenna_farm::FARM_FACTORS（术语 + 说明，共 12 段）；antenna_farm_data_populated 断言至少 5 条且要点非空。F1–F6、A1–A6、三段名与英文小标都是呈现派生，原文整句仍在每条里。')}</div>
  `, { className: 's9-af-plan', attrs: `aria-labelledby="af-plan-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AF_TEXT.plan, `${C.factors} 条 · ${C.groups} 段 · 原文照录`) })}`;

  /* ---------- 02 实践要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="af-tips-h">实践要点：正交、滤波隔离、读数台账与防雷接地</h3>
    <p class="s9-af-intro-p">四条要点各补一类规划要素没覆盖的动作：正交布置减少互耦、带通滤波器隔离多机、记录谐振点与驻波比、塔与天线统一接地。每条右下只标「对应要素」编号，方便回到 01 与总图。</p>
    <div class="s9-af-tips">${S9.AF_TIPS.map(S9.afTip).join('')}</div>
    <div class="s9-af-foot">${F.note('4 条来自 ham_web_core::antenna_farm::FARM_TIPS。T1–T4、标题与四个小图只服务扫读：小图不写频率、间距、驻波比或接地电阻，也不表示施工顺序。')}</div>
  `, { className: 's9-af-tips-panel', attrs: `aria-labelledby="af-tips-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AF_TEXT.tips, `${C.tips} 条 · 原文照录 · 与要素互为索引`) })}`;

  /* ---------- 03 页尾 ---------- */
  const quizCells = [1, 2, 3]
    .map((n) => `<span class="s9-af-qi s9-mono" aria-hidden="true">${n}</span>`)
    .join('');
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="af-after-h">页尾：自测 3 题、相关主题 3 条与本页没有溯源行</h3>
    <div class="s9-af-after-body">
      <div class="s9-af-after-cell">
        <div class="s9-af-after-head"><span class="s9-af-after-no s9-mono">01</span><span class="s9-af-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-af-after-quiz">${quizCells}</div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /antenna-farm → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。这里不预置题干。</p>
      </div>
      <div class="s9-af-after-cell">
        <div class="s9-af-after-head"><span class="s9-af-after-no s9-mono">02</span><span class="s9-af-after-flag s9-mono">静态登记 · 3 条</span></div>
        <div class="s9-af-after-topics">${related.map(([path, name]) => {
    const board = routeBoardId(path);
    return `<a class="s9-af-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(name)}</a>`;
  }).join('')}</div>
        <h4>相关主题</h4>
        <p class="s9-note">3 条由 core::related::RELATED 登记：天线架设 / 接地与防雷 / 射频安全；跳转后离开本页。</p>
      </div>
      <div class="s9-af-after-cell">
        <div class="s9-af-after-head"><span class="s9-af-after-no s9-mono">03</span><span class="s9-af-after-flag s9-mono">页面内</span></div>
        <h4>溯源</h4>
        <p class="s9-af-source">本页没有溯源行。</p>
        <p class="s9-note">AntennaFarmPage 只挂 KnowledgePage / ConceptsSection / BulletSection，未使用 ProvenanceNote；${C.segments} 段数据为编译期常量。设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
  `, { className: 's9-af-after', attrs: `aria-labelledby="af-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AF_TEXT.after, '路由外壳 · 2 块 + 1 条说明') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 条要素', '每条都有术语 / 说明；页面不画骨架屏', '单测钉住'],
    ['4 条要点', '逐字显示；条数固定为 4', '单测钉住'],
    ['总图', 'A1–A6 只标位置；「示意 · 非比例」可见', '呈现派生'],
    ['三段分组', '按原文顺序切 2 / 2 / 2；不改顺序', '呈现派生'],
    ['页尾自测', 'TOPIC_TOPS 映射「天线」→ A 类题库 3 题；不足按实际', '外壳 · 可空'],
    ['自测空态', '题库无「天线」候选 → 整块不出现，不补 0 题', '外壳 · 可空'],
    ['相关主题', 'RELATED 固定 3 条；不复制 01 / 02 的内容', '外壳 · 静态'],
    ['加载 / 错误', '无请求、无异步数据，常量恒非空', '无骨架屏'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；专名不译', '译文层'],
    ['搜索 / 深链', `${C.segments} 段正文已入 knowledge_index；页面入口可按标题检索`, '外壳能力'],
    ['窄屏', '总图整宽、台账与要点单列；页面不横向溢出', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('外壳') || n.includes('译文') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页主体没有加载 / 错误态：6 条要素与 4 条要点都是编译期常量；只有页尾自测会随题库变化。', { tone: 'info' })}
      <div class="s9-af-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自页尾自测；页面主体不补 0、不补示例读数、不补假场地尺寸。')}
    `, { className: 's9-af-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-af-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-af-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-af-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右总图（360px）；4 项读数一行；01 三段纵排、段内两条并排；02 四卡 2×2；03 三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），总图整宽（≤ 460px）；读数 2×2；01 段内两条并排；02 仍 2×2；03 三格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、总图整宽；读数 2×2；01 段内单列；02 单列；03 三段单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：6 条要素、4 条要点、3 题 + 3 条；总图与长原文换行不截断，不横向滚。')}
    </div>
    <div class="s9-af-layouts-foot">${F.note('旧页没有图，只有两列定义网格与四条项目符号；新页仍只有一套信息结构（总图 → 六条要素 → 四条要点 → 页尾），窄屏只换列数，不换语义。')}</div>
  `, { className: 's9-af-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-af-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 分组 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('6 条规划要素'), '术语 / 说明', 'ham_web_core::antenna_farm::FARM_FACTORS', F.badge('静态数据', 'accent')],
          [F.mono('4 条实践要点'), '正交 / 滤波 / 台账 / 接地', 'ham_web_core::antenna_farm::FARM_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('三段分组'), '场地与清单 / 落位与隔离 / 布线与切换', '本页按 core 源顺序切 2 / 2 / 2', F.badge('呈现派生')],
          [F.mono('F1–F6 / A1–A6 / T1–T4'), '要素号、总图锚点与要点号', '本页按源顺序编号', F.badge('呈现派生')],
          [F.mono('台站总图'), '场地 / 邻居 / 电力线 / 四类天线 / 间距 / 馈线 / 旋转切换', '本页按两条原文画关系，不按比例', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/antenna-farm → 天线 · 3 题 · A 类题库', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可空')],
          [F.mono('相关主题'), '天线架设 / 接地与防雷 / 射频安全', 'core::related::RELATED', F.badge('外壳 · 静态')],
          [F.mono('站内搜索'), `${C.segments} 段正文已入 knowledge_index`, 'core::search::knowledge_index', F.badge('现状')],
          [F.mono('多语言'), `${C.segments} 条译文键（12 + 4）`, 'data/knowledge-i18n/{en,es}/antenna_farm.json', F.badge('译文层')],
          [F.mono('签名'), 'interaction.rs 的 /antenna-farm 在 Tools 分支', '本板按 tools 签名显示，版式走天线知识台', F.badge('现行行为')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennaFarmPage', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空；只有页尾自测随题库变化', '页面分支', F.badge('必须保持')],
          [F.mono('写入边界'), '页面不写 URL / 不落盘 / 不发请求；自测作答只在内存里', '页面只读 + 自测会话', F.badge('只读')],
          [F.mono('工具边界'), '不含场地测量 / 选型计算 / 施工；总图不是 CAD', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('6 条要素、4 条要点是 core 的编译期表；分组、编号、锚点与总图是呈现派生，不改写任何读数，也不新增工程数值。')}
  `, { className: 's9-af-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 两列定义网格', '页头 + **台站总图** + 4 项读数；先看到 6 个锚点落在同一块场地'],
    ['规划要素', '两列等宽定义网格，6 条同权', '**01 三段台账**：场地与清单 / 落位与隔离 / 布线与切换，每条带锚点与原文摘录'],
    ['与图的关系', '没有图，要素之间没有空间关系', '每条要素给出 A1–A6 锚点；总图与台账互为索引'],
    ['实践要点', '4 条同权项目符号', '**02 四卡**：正交 / 滤波 / 台账 / 接地，每卡标「对应要素」与无读数小图'],
    ['页尾', '自测 3 题 + 相关主题 3 条', '保留两块并画出真实位置；注明自测可空、相关主题 3 条、没有溯源行'],
    ['信息密度', '现代风 1440 正文高 1,177px 量级（含页尾）', '新增总图与读数，但骨架保持「图 → 六条 → 四条」三块，不增加可交互控件'],
    ['手机', '两列在 390 下变单列，页高 2,520px', '总图整宽、台账与要点单列；保持同一信息结构，不横向滚'],
    ['能力', '6 要素 + 4 要点 + 自测 + 相关主题', '**一条不多**：无筛选 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-af-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-farm-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-af-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-af-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 总图 + 读法）→ 4 项读数 → 01 规划要素 → 02 实践要点 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.alert'],
          ['差异清单', `本页 = ${C.factors} 条要素 + ${C.groups} 段 + ${C.tips} 条要点 + ${C.quiz} 题自测 + ${C.related} 条相关；无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 历史记录。`],
          ['相邻页面', '/antenna-installation 天线架设（剖面）；/grounding 接地与防雷；/safety 射频安全；/antennas 天线型式；/nec 矩量法求解器。'],
          ['覆盖路由', '/antenna-farm · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-af-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族版式 · tools 签名') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-af-page" data-sig="tools">
    ${head}
    ${readout}
    ${plan}
    ${tips}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
