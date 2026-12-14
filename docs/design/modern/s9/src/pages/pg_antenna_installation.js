/* S9 CONSOLE · s9/src/pages/pg_antenna_installation.js · 天线架设（/antenna-installation）页面级板
   功能基线：crates/app/src/pages/antenna_installation.rs
   + crates/core/src/antenna_installation.rs::{SUPPORT_TYPES（3 行）, INSTALL_TIPS（4 条）}
   + 路由外壳：/antenna-installation → topic_quiz 分类「天线」（自测 3 题）与 related 3 条。
   版面：页头（身份 + 架设剖面 + 读法）→ 4 项读数 → 01 支撑阶梯（3 级）
        → 02 架设四关（4 条要点）→ 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。

   3 行的方式 / 规模 / 用途与 4 条要点逐字照录 core；S1–S3、H/G/F/S、
   剖面图与「临时 / 基地 / 大型定向」只服务扫读，原文整句仍在阶梯与四关里。
   真实口径与差异见 docs/design/modern/s9-antenna-installation-page-redesign.md。 */

/* ---------- 数据：3 种支撑（name / scale / use 逐字照录 core） ----------
   level 只表示由低到高的层级（1–3），不是米数比例；tag 摘自用途原文。 */

S9.AI_SUPPORTS = [
  {
    no: 'S1',
    key: 'portable',
    tone: 'blue',
    level: 1,
    name: '便携撑杆',
    scale: '数米，玻璃钢/铝管',
    use: '临时架设，SOTA/POTA 常用。',
    tag: '临时',
  },
  {
    no: 'S2',
    key: 'mast',
    tone: 'accent',
    level: 2,
    name: '桅杆',
    scale: '10–20m，拉线固定',
    use: '基地台常用，倒 V、偶极天线。',
    tag: '基地',
  },
  {
    no: 'S3',
    key: 'tower',
    tone: 'gold',
    level: 3,
    name: '铁塔',
    scale: '20m+，需基础与拉线',
    use: '大型八木、高增益定向天线。',
    tag: '大型定向',
  },
];

/* ---------- 数据：4 条架设要点（tip 逐字照录 core） ----------
   key / short 是呈现派生：short 只摘原文里的短语，不补做法与数值。 */

S9.AI_GATES = [
  {
    no: 'C1',
    key: 'height',
    mark: 'H',
    tone: 'accent',
    name: '高度',
    short: 'VHF/UHF 越高越远 · HF 按波段',
    tip: '高度决定覆盖：VHF/UHF 天线越高越远，HF 则按波段选择合适高度。',
  },
  {
    no: 'C2',
    key: 'guy',
    mark: 'G',
    tone: 'blue',
    name: '拉线',
    short: '绝缘子分段',
    tip: '拉线用绝缘子分段，避免拉线感应电流影响天线方向图。',
  },
  {
    no: 'C3',
    key: 'feedline',
    mark: 'F',
    tone: 'green',
    name: '进线',
    short: '避雷器 + 就近接地',
    tip: '馈线进入室内前加装避雷器并就近接地。',
  },
  {
    no: 'C4',
    key: 'safety',
    mark: 'S',
    tone: 'gold',
    name: '作业安全',
    short: '远离电力线 · 雷雨停止',
    tip: '架设远离电力线，雷雨天气停止操作并断开天线。',
  },
];

S9.AI_TEXT = {
  kicker: 'ANTENNAS / RIGGING',
  title: '天线架设',
  en: 'ANTENNA INSTALLATION',
  sub: '高度 · 拉线 · 桅杆/塔 · 安全',
  ladder: '01 支撑方式 / SUPPORT LADDER',
  gates: '02 架设要点 / FOUR GATES',
  after: '03 页尾 / AFTER',
};

S9.AI_COUNT = {
  supports: S9.AI_SUPPORTS.length,
  tips: S9.AI_GATES.length,
  records: S9.AI_SUPPORTS.length + S9.AI_GATES.length,
  related: 3,
};

/* ---------- 页头剖面：三种支撑由低到高 + H/G/F/S 四个位置 ----------
   只画关系：谁更高、拉线在哪、馈线怎么进屋、风险在哪；不标米数刻度。
   画布 320×172（viewBox 0 24 320 172，地面 y=168）；三种支撑的横向间距与高度都不按真实比例。 */

S9.aiHatch = () => Array.from({ length: 25 }, (_, i) => `M${14 + i * 12} 174 l-5 7`).join('');

S9.aiLattice = () => {
  const parts = [];
  for (let y = 168; y >= 56; y -= 14) {
    const half = 12 - (168 - y) * 0.0345;
    parts.push(`<path d="M${(240 - half).toFixed(1)} ${y}H${(240 + half).toFixed(1)}"/>`);
  }
  for (let y = 168; y > 56; y -= 28) {
    const h1 = 12 - (168 - y) * 0.0345;
    const h2 = 12 - (154 - y) * 0.0345;
    parts.push(`<path d="M${(240 - h1).toFixed(1)} ${y}L${(240 + h2).toFixed(1)} ${y - 14}" opacity=".55"/>`);
  }
  return parts.join('');
};

S9.aiMark = (x, y, mark, tone) => `<g class="s9-ai-svg-key" data-tone="${tone}">
  <circle cx="${x}" cy="${y}" r="9"></circle>
  <text x="${x}" y="${y + 3.4}" text-anchor="middle">${mark}</text>
</g>`;

S9.aiFigureSvg = () => {
  const label = '架设剖面示意：从左到右是便携撑杆（数米）、桅杆（10–20m，带拉线）、铁塔（20m+）；H 标高度方向，G 标拉线，F 标馈线进线与接地，S 标电力线与雷雨风险。示意不按米数比例，原文见下方四关。';
  return `<svg class="s9-ai-svg" viewBox="0 24 320 172" role="img" aria-label="${escText(label)}">
    <g class="s9-ai-svg-ground" aria-hidden="true">
      <path d="M8 168H312"></path>
      <path d="${S9.aiHatch()}"></path>
    </g>

    <g class="s9-ai-svg-safety" aria-hidden="true">
      <path d="M22 168V78"></path>
      <path d="M12 84H32"></path>
      <path d="M16 92H28"></path>
      <path class="s9-ai-svg-bolt" d="M24 38l-8 18h6l-3 14 12-19h-6l4-13z"></path>
    </g>

    <g class="s9-ai-svg-s1" aria-hidden="true">
      <path d="M66 168V108"></path>
      <path d="M66 108V96"></path>
      <path d="M58 108H74"></path>
      <path d="M66 150L52 168M66 150L80 168" opacity=".55"></path>
    </g>

    <g class="s9-ai-svg-s2" aria-hidden="true">
      <path d="M156 168V66"></path>
      <path d="M156 66L134 86M156 66L178 86"></path>
      <path d="M156 74L138 108M134 114L116 160"></path>
      <path d="M156 74L174 108M178 114L196 160"></path>
      <circle class="s9-ai-svg-ins" cx="136" cy="111" r="2.2"></circle>
      <circle class="s9-ai-svg-ins" cx="176" cy="111" r="2.2"></circle>
    </g>

    <g class="s9-ai-svg-s3" aria-hidden="true">
      <path d="M228 168L234 52M252 168L246 52"></path>
      ${S9.aiLattice()}
      <path d="M216 40H264"></path>
      <path d="M240 52V40"></path>
      <path d="M222 31V49M240 27V53M256 32V48"></path>
    </g>

    <g class="s9-ai-svg-shack" aria-hidden="true">
      <path d="M274 168V152l16-9 16 9v16"></path>
      <path d="M250 150L274 158"></path>
      <circle class="s9-ai-svg-arr" cx="274" cy="158" r="3"></circle>
      <path d="M290 168v8M283 176H297M286 180H294M289 184H291"></path>
    </g>

    <g aria-hidden="true">
      <path class="s9-ai-svg-hline" d="M96 164V100"></path>
      <path class="s9-ai-svg-hline" d="M91 106l5-6 5 6"></path>
      <path class="s9-ai-svg-leader" d="M112 138l10-5"></path>
      ${S9.aiMark(96, 90, 'H', 'accent')}
      ${S9.aiMark(108, 142, 'G', 'blue')}
      ${S9.aiMark(294, 132, 'F', 'green')}
      ${S9.aiMark(44, 44, 'S', 'gold')}
    </g>

    <text class="s9-ai-svg-tag" x="66" y="190" text-anchor="middle">S1</text>
    <text class="s9-ai-svg-tag" x="156" y="190" text-anchor="middle">S2</text>
    <text class="s9-ai-svg-tag" x="240" y="190" text-anchor="middle">S3</text>
  </svg>`;
};

S9.aiFigure = () => `<div class="s9-ai-figure">
  <div class="s9-ai-figure-head"><span>架设剖面 / SECTION</span><span class="s9-mono">示意 · 非比例</span></div>
  <div class="s9-ai-figure-body">${S9.aiFigureSvg()}</div>
  <div class="s9-ai-figure-scale">
    ${S9.AI_SUPPORTS.map((s) => `<span data-tone="${s.tone}"><b class="s9-mono">${s.no}</b>${escText(s.name)} · <span class="s9-mono">${escText(s.scale.split('，')[0])}</span></span>`).join('')}
  </div>
  <div class="s9-ai-figure-keys">
    ${S9.AI_GATES.map((g) => `<span data-tone="${g.tone}"><b class="s9-mono">${g.mark}</b>${escText(g.name)}</span>`).join('')}
  </div>
  <p class="s9-ai-figure-note">示意 · 非比例；H/G/F/S 对应下方四关。</p>
</div>`;

/* ---------- 渲染：读数 / 阶梯 / 四关 ---------- */


S9.aiBars = (level) => `<span class="s9-ai-bars" aria-hidden="true">${[1, 2, 3]
  .map((n) => `<i data-on="${n <= level ? 1 : 0}" style="height:${6 + n * 4}px"></i>`)
  .join('')}</span>`;

S9.aiRung = (s) => `<div class="s9-ai-rung" id="ai-${s.key}" data-tone="${s.tone}" role="listitem">
  <div class="s9-ai-rung-tier">
    ${S9.aiBars(s.level)}
    <b class="s9-ai-rung-no s9-mono">${s.no}</b>
  </div>
  <div class="s9-ai-rung-main">
    <div class="s9-ai-rung-head">
      <h4 class="s9-ai-rung-name">${escText(s.name)}</h4>
      <span class="s9-ai-rung-tag">${escText(s.tag)}</span>
    </div>
    <dl class="s9-ai-rung-fields">
      <div class="s9-ai-rung-field">
        <dt>规模</dt>
        <dd class="s9-mono">${escText(s.scale)}</dd>
      </div>
      <div class="s9-ai-rung-field">
        <dt>用途</dt>
        <dd>${escText(s.use)}</dd>
      </div>
    </dl>
  </div>
</div>`;

S9.aiGateFig = (key) => {
  const common = 'class="s9-ai-gmini" viewBox="0 0 56 56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  if (key === 'height') {
    return `<svg ${common} aria-hidden="true">
      <path d="M16 46V14"></path>
      <path d="M10 20l6-6 6 6"></path>
      <path d="M38 46V28"></path>
      <path d="M32 34l6-6 6 6"></path>
      <path d="M8 46H44"></path>
    </svg>`;
  }
  if (key === 'guy') {
    return `<svg ${common} aria-hidden="true">
      <path d="M28 48V10"></path>
      <path d="M28 13L19 27M16 32L8 46"></path>
      <path d="M28 13L37 27M40 32L48 46"></path>
      <circle cx="17.5" cy="29.5" r="2.2" fill="currentColor" stroke="none"></circle>
      <circle cx="38.5" cy="29.5" r="2.2" fill="currentColor" stroke="none"></circle>
    </svg>`;
  }
  if (key === 'feedline') {
    return `<svg ${common} aria-hidden="true">
      <path d="M8 16H28l8 10"></path>
      <circle cx="36" cy="26" r="3"></circle>
      <path d="M36 29V38"></path>
      <path d="M26 43H46M30 47H42M34 51H38"></path>
    </svg>`;
  }
  return `<svg ${common} aria-hidden="true">
    <path d="M30 6L15 32h10l-4 18 17-27h-10l5-17z" fill="currentColor" stroke="none" opacity=".9"></path>
    <path d="M8 48L40 8" opacity=".3"></path>
  </svg>`;
};

S9.aiGate = (g) => `<div class="s9-ai-gate" id="ai-gate-${g.key}" data-tone="${g.tone}" role="listitem">
  <div class="s9-ai-gate-id">
    <div class="s9-ai-gate-idline">
      <span class="s9-ai-gate-key s9-mono">${g.mark}</span>
      <span class="s9-ai-gate-no s9-mono">${g.no}</span>
      <h4 class="s9-ai-gate-name">${escText(g.name)}</h4>
    </div>
    <i class="s9-ai-gate-short">${escText(g.short)}</i>
  </div>
  <p class="s9-ai-gate-tip">${escText(g.tip)}</p>
  <div class="s9-ai-gate-fig">${S9.aiGateFig(g.key)}</div>
</div>`;

/* ---------- 页面板 ---------- */

S9.B.pg_antenna_installation = () => {
  const C = S9.AI_COUNT;
  const contract = S9.routeDataContract('/antenna-installation', 'antennas');
  const related = [
    ['/safety', '射频安全'],
    ['/grounding', '接地与防雷'],
    ['/antennas', '天线型式'],
  ];

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-ai-head" ${S9.attrI(1)}>
    <div class="s9-ai-head-main">
      <span class="s9-ai-kicker s9-mono">${S9.AI_TEXT.kicker}</span>
      <div class="s9-ai-title-row">
        <h2 class="s9-h s9-ai-title">${S9.AI_TEXT.title}</h2>
        <span class="s9-ai-title-en s9-mono">${S9.AI_TEXT.en}</span>
        <span class="s9-ai-count s9-mono">${C.supports} 种支撑 · ${C.tips} 条要点 · ${C.related} 条相关主题</span>
      </div>
      <p class="s9-ai-sub">${escText(S9.AI_TEXT.sub)}</p>
      <p class="s9-ai-intro">三种支撑按高度排成阶梯，四条要点沿剖面过 H/G/F/S 四关；3 行与 4 条原文逐字照录，页尾自测与相关主题由路由外壳追加。</p>
      <div class="s9-ai-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-ai-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>选支撑</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>过四关</span>
      </div>
      <div class="s9-ai-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO CALC · 只读')}</div>
      <p class="s9-ai-scope"><span class="s9-mono">SCOPE</span>只读速查 · 不含风载 / 载荷校核、施工许可与法规判定；剖面示意不按米数比例。</p>
    </div>
    <div class="s9-ai-head-side">${S9.aiFigure()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-ai-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('ai', C.supports, '种', '支撑方式', '便携撑杆 / 桅杆 / 铁塔', 'blue')}
    ${F.readoutCard('ai', C.tips, '条', '架设要点', '高度 / 拉线 / 进线 / 安全', 'accent')}
    ${F.readoutCard('ai', C.records, '条', '原文条目', `${C.supports} 行 + ${C.tips} 条 · 全量上页`, 'green')}
    ${F.readoutCard('ai', C.related, '条', '相关主题', '外壳追加 · 不复制', 'gold')}
  </div>`;

  /* ---------- 01 支撑阶梯 ---------- */
  const ladder = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ai-ladder-h">支撑阶梯：便携撑杆、桅杆与铁塔</h3>
    <p class="s9-ai-intro-p">三种支撑按由低到高的顺序排成阶梯。左侧三条竖条只表示「临时 → 基地 → 大型」的层级，不是米数比例；规模与用途逐字照录，标签摘自用途原文。</p>
    <div class="s9-ai-rungs" role="list" aria-label="三种支撑方式，由低到高">${S9.AI_SUPPORTS.map(S9.aiRung).join('')}</div>
    <div class="s9-ai-foot">${F.note('3 行来自 ham_web_core::antenna_installation::SUPPORT_TYPES；S1–S3 与「临时 / 基地 / 大型定向」是呈现派生，原文仍在规模与用途里。')}</div>
  `, { className: 's9-ai-ladder', attrs: `aria-labelledby="ai-ladder-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AI_TEXT.ladder, `${C.supports} 级 · 方式 / 规模 / 用途`) })}`;

  /* ---------- 02 架设四关 ---------- */
  const gates = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ai-gates-h">架设四关：高度、拉线、进线与作业安全</h3>
    <p class="s9-ai-intro-p">四条要点按「高度 → 拉线 → 进线 → 作业安全」排成四关，与页头剖面的 H/G/F/S 同一套键。关名、缩写与摘录只服务扫读；原文整句在每条里，未补做法与数值。</p>
    <div class="s9-ai-gate-list" role="list" aria-label="四条架设要点">${S9.AI_GATES.map(S9.aiGate).join('')}</div>
    <div class="s9-ai-foot">${F.note('4 条来自 ham_web_core::antenna_installation::INSTALL_TIPS。H/G/F/S 与四个小图只标出要点涉及的位置（高度 / 拉线 / 进线 / 作业），不替代原文，也不给安全距离、接地电阻或绝缘子数量。')}</div>
  `, { className: 's9-ai-gates-panel', attrs: `aria-labelledby="ai-gates-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AI_TEXT.gates, `${C.tips} 条 · 原文照录 · H/G/F/S`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ai-after-h">页尾：自测 3 题、相关主题 3 条与本页没有溯源行</h3>
    <div class="s9-ai-after-body">
      <div class="s9-ai-after-cell">
        <div class="s9-ai-after-head"><span class="s9-ai-after-no s9-mono">01</span><span class="s9-ai-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-ai-after-figure"><span class="s9-ai-after-num s9-mono">3</span><span class="s9-ai-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /antenna-installation → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-ai-after-cell">
        <div class="s9-ai-after-head"><span class="s9-ai-after-no s9-mono">02</span><span class="s9-ai-after-flag s9-mono">静态登记 · 3 条</span></div>
        <div class="s9-ai-after-topics">${related.map(([path, name]) => {
    const board = routeBoardId(path);
    return `<a class="s9-ai-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(name)}</a>`;
  }).join('')}</div>
        <h4>相关主题</h4>
        <p class="s9-note">3 条由 core::related::RELATED 登记：射频安全 / 接地与防雷 / 天线型式；跳转后离开本页。</p>
      </div>
      <div class="s9-ai-after-cell">
        <div class="s9-ai-after-head"><span class="s9-ai-after-no s9-mono">03</span><span class="s9-ai-after-flag s9-mono">页面内</span></div>
        <h4>溯源</h4>
        <p class="s9-ai-source">本页没有溯源行。</p>
        <p class="s9-note">AntennaInstallationPage 只挂 KnowledgePage / TableSection / BulletSection，未使用 ProvenanceNote；3 行 + 4 条为编译期常量。设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
  `, { className: 's9-ai-after', attrs: `aria-labelledby="ai-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.AI_TEXT.after, '路由外壳 · 2 块 + 1 条说明') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['3 种支撑', '每行都有方式 / 规模 / 用途；不画骨架屏', '单测钉住'],
    ['4 条要点', '逐字显示；条数固定为 4', '单测钉住'],
    ['剖面图', 'H/G/F/S 只标位置；「示意 · 非比例」可见', '呈现派生'],
    ['S1–S3 阶梯', '只表示由低到高；标签摘自用途原文', '呈现派生'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 3 条：射频安全 / 接地与防雷 / 天线型式', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；缩写与单位不翻译', '译文层'],
    ['站内搜索', '3 行 + 4 条共 7 条入索引，落到本页', '外壳能力'],
    ['窄屏', '旧表 560px 在卡内横向滚；新页阶梯与四关单列，页面不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求，无加载 / 错误态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：3 种支撑与 4 条要点都是编译期常量，页面不发请求。', { tone: 'info' })}
      <div class="s9-ai-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-ai-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-ai-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-ai-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ai-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右剖面（340px）；4 项读数一行；01 三级阶梯；02 四关行（150px / 1fr / 64px）；03 三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），剖面整宽（≤ 460px）；读数 2×2；01 阶梯不变；02 四关压紧（≤1024 132px 列）；03 三格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、剖面整宽；读数 2×2；01 阶梯不变；02 四关在 ≤900 改两行式；03 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：3 级阶梯、4 关与 4 个 H/G/F/S 键；长规模文本换行不截断，不横向滚。')}
    </div>
    <div class="s9-ai-layouts-foot">${F.note('旧页表格最小 560px，手机端在卡内横向滚；新页仍只有一套信息结构（阶梯 → 四关 → 页尾），窄屏只换列数，不换语义。')}</div>
  `, { className: 's9-ai-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ai-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
    ['契约项', '内容', '来源 / 判定', '状态'],
    [
      [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
      [F.mono('3 种支撑'), '方式 / 规模 / 用途（逐字）', 'ham_web_core::antenna_installation::SUPPORT_TYPES', F.badge('静态数据', 'accent')],
      [F.mono('4 条要点'), '架设要点原文（逐字）', 'ham_web_core::antenna_installation::INSTALL_TIPS', F.badge('静态数据', 'accent')],
      [F.mono('标题 / 表头'), '支撑方式 / 架设要点；方式 / 规模 / 用途', 'common.support-methods / erection-notes / method / scale / uses', F.badge('界面词典', 'accent')],
      [F.mono('S1–S3 与层级'), '按由低到高排列；竖条只表示层级', '本页按规模文本排序，不画米数比例', F.badge('呈现派生')],
      [F.mono('四关键'), 'H/G/F/S：高度 / 拉线 / 进线 / 作业安全', '本页按四条要点的主题摘录', F.badge('呈现派生')],
      [F.mono('剖面图'), '三种支撑 + 拉线绝缘子 + 馈线接地 + 电力线风险', '本页按原文画关系，不画刻度与距离', F.badge('呈现派生')],
      [F.mono('页尾自测'), '/antenna-installation → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳')],
      [F.mono('相关主题'), '射频安全 / 接地与防雷 / 天线型式 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
      [F.mono('站内搜索'), '3 行 + 4 条共 7 条入索引；落到本页', 'core::search', F.badge('外壳能力')],
      [F.mono('多语言'), '13 段正文经 kt_tracked 挂知识库词典（en / es）', 'data/knowledge-i18n/{en,es}/antenna_installation.json', F.badge('译文层')],
      [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennaInstallationPage', F.badge('无')],
      [F.mono('空态策略'), '常量恒非空；只有外壳块可为空', '页面分支', F.badge('必须保持')],
      [F.mono('写入边界'), '页面不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
      [F.mono('工具边界'), '不含风载 / 载荷 / 接地电阻计算；/safety、/grounding、/antennas 各有专页', '本页不引用工具数据', F.badge('边界')],
    ],
    { density: 'compact' },
  )}
    </div>
    ${F.note(contract.note)}
    ${F.note('3 行与 4 条是 core 的编译期表；S1–S3、H/G/F/S、剖面与摘录标签是呈现派生，不改写任何读数。')}
  `, { className: 's9-ai-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 一张 3 行表格', '页头 + **架设剖面** + 4 项读数；先看到三种支撑的高低关系与 H/G/F/S 四个位置'],
    ['结构', '3 行表格 + 4 条圆点列表，两块互不相干', '**01 支撑阶梯** + **02 架设四关**；阶梯回答「用哪种」，四关回答「怎么架」'],
    ['规模', '表格中间一列自由文本', '规模回到阶梯行内，mono 显示；层级竖条只表示高低，不画米数'],
    ['要点', '无编号的圆点列表', '要点变成 C1–C4 四关：关名 + 摘录 + 原文 + 位置小图；原文整句不拆'],
    ['剖面', '无', '**页头剖面**把三种支撑、拉线绝缘子、馈线接地与电力线风险画在同一张图上'],
    ['手机', '560px 表格横向滚，规模列被切掉', '**阶梯与四关单列**；剖面整宽；页面横向溢出 0'],
    ['页尾', '自测 3 题 + 相关主题 3 条；无溯源', '同一位置；相关主题 3 条可点，明确「本页没有溯源行」'],
    ['能力', '3 行 + 4 条 + 自测 + 相关', '**一条不多**：无筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-ai-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-installation-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-ai-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ai-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
    ['维度', '内容'],
    [
      ['共享骨架', '页头（身份 + 架设剖面 + 读法）→ 4 项读数 → 01 支撑阶梯 → 02 架设四关 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
      ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
      ['差异清单', `本页 = ${C.supports} 种支撑 + ${C.tips} 条要点 + 1 张剖面 + 3 条相关；无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 历史记录。`],
      ['相邻页面', '/safety 射频安全；/grounding 接地与防雷；/antennas 天线型式；/antenna-farm 天线农场；/antenna-tuning 天线调试。'],
      ['覆盖路由', '/antenna-installation · 见 s9-console-page-coverage.md §6'],
    ],
    { density: 'compact' },
  )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ai-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ai-page">
    ${head}
    ${readout}
    ${ladder}
    ${gates}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
