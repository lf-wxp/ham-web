/* S9 CONSOLE · s9/src/pages/pg_grid.js · Maidenhead 网格定位（/grid）页面级板
   功能基线：crates/app/src/pages/grid_system.rs
   + crates/core/src/grid_system.rs::{GRID_LEVELS（4 条：位数 / 示例 / 精度）, GRID_NOTES（3 条）}
   + data/knowledge-i18n/{en,es}/grid_system.json（15 个中文键）
   + 路由外壳追加的「自测 3 题」（/grid → 操作，A 类题库）与「相关主题」4 条。
   版面：页头（身份 + 4 级索引）→ 01 字位拆解（OM89EW + 扩展 +2）
        → 02 精度阶梯（10×10 / 24×24 缩放 + 4 行账簿）→ 03 三条读法
        → 页尾位置 → 状态 / 版式 / 契约 / 改版 / 族级。
   4 条层级与 3 条说明逐字照录 core；字位槽、缩放格、比率、层级编号与摘词
   只是呈现派生。8 位原文没有示例，也没有数值细分，板上不补。
   真实口径与差异见 docs/design/modern/s9-grid-page-redesign.md。 */

/* crates/core/src/grid_system.rs::GRID_LEVELS（4 条，顺序与字面照录）。
   bit / en / zh / use / tone / zoom 只服务版式：
   - short 是精度行开头的量纲摘录，不改写整句；
   - use 是原句里已有的短语；
   - zoom 的 10 / 24 来自 20°/2°、10°/1°、2°/(5′)、1°/(2.5′)；
   - 8 位的 n 为 null：core 只写「更高精度」，不补细分规则。 */
S9.GRID_LEVELS = [
  {
    bits: '2 位',
    bit: '2',
    en: 'FIELD',
    zh: '字段',
    example: 'OM',
    short: '20° × 10°',
    precision: '经度 20° × 纬度 10°，覆盖大区域。',
    use: '覆盖大区域',
    tone: 'accent',
    standard: false,
    zoom: { n: 10, factor: '×1', label: '10 × 10 格' },
  },
  {
    bits: '4 位',
    bit: '4',
    en: 'SQUARE',
    zh: '网格',
    example: 'OM89',
    short: '2° × 1°',
    precision: '经度 2° × 纬度 1°，最常用，交换台址的标准精度。',
    use: '最常用',
    tone: 'gold',
    standard: true,
    zoom: { n: 10, factor: '×10', label: '1 / 10 × 1 / 10' },
  },
  {
    bits: '6 位',
    bit: '6',
    en: 'SUBSQUARE',
    zh: '子网格',
    example: 'OM89EW',
    short: '5′ × 2.5′',
    precision: '经度 5′ × 纬度 2.5′，约 9×5 km（赤道附近，随纬度收缩）。',
    use: '约 9×5 km',
    tone: 'blue',
    standard: false,
    zoom: { n: 24, factor: '×24', label: '1 / 24 × 1 / 24' },
  },
  {
    bits: '8 位',
    bit: '8',
    en: 'EXTENDED',
    zh: '扩展精度',
    example: null,
    short: '更高精度',
    precision: '更高精度，用于卫星、测向等。',
    use: '卫星、测向',
    tone: 'green',
    standard: false,
    zoom: { n: null, factor: '×?', label: '原文未给细分' },
  },
];

/* crates/core/src/grid_system.rs::GRID_NOTES（3 条，逐字照录）。 */
S9.GRID_NOTES = [
  {
    text: '网格由经纬度编码而成，第一个字母按经度 20° 分，第二个字母按纬度 10° 分。',
    key: 'LON → LAT',
    tone: 'accent',
    kind: 'order',
  },
  {
    text: '通联中通常交换 4 位网格（如 OM89），用于距离与方向计算。',
    key: '4 位 / STANDARD',
    tone: 'gold',
    kind: 'standard',
  },
  {
    text: '本工具支持经纬度 ↔ 网格互转，见「小工具 · Maidenhead 网格定位」。',
    key: 'CROSS / TOOLS',
    tone: 'blue',
    kind: 'cross',
  },
];

/* core::related::RELATED['/grid'] 的四条目标（顺序即外壳展示顺序）。 */
S9.GRID_RELATED = [
  { label: '网格地图', board: 'pg_grid_map', route: '/grid-map' },
  { label: 'DX 技巧', board: 'pg_dx', route: '/dx' },
  { label: '通联日志', board: 'log', route: '/log' },
  { label: '呼号知识', board: 'pg_callsign', route: '/callsign' },
];

S9.grPips = (i) => `<span class="s9-gr-pips" aria-hidden="true">${[0, 1, 2, 3]
  .map((n) => `<i data-on="${n <= i ? '1' : '0'}"></i>`)
  .join('')}</span>`;

/* 页头索引：同一组 4 条的紧凑视图，不做筛选 / 跳转。 */
S9.grIndexRow = (lvl, i) => `<li class="s9-gr-index-row" data-tone="${lvl.tone}">
  <span class="s9-gr-index-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
  <span class="s9-gr-index-bits"><b class="s9-mono">${lvl.bit}</b><i>位</i></span>
  <span class="s9-gr-index-name">${lvl.en}<i>${lvl.zh}</i></span>
  <span class="s9-gr-index-prec s9-mono">${lvl.short}</span>
  ${S9.grPips(i)}
</li>`;

/* 字位组：两位字符 + 层级托架 + 层级名 / 精度。 */
S9.grPair = (lvl, chars) => `<div class="s9-gr-pair" data-tone="${lvl.tone}"${lvl.standard ? ' data-standard="1"' : ''}>
  <div class="s9-gr-pair-slots">
    ${chars.map((c, i) => `<span class="s9-gr-slot">
      <i aria-hidden="true">${i === 0 ? 'LON' : 'LAT'}</i>
      <b>${escText(c)}</b>
    </span>`).join('')}
  </div>
  <span class="s9-gr-pair-bracket" aria-hidden="true"></span>
  <div class="s9-gr-pair-meta">
    <span class="s9-gr-pair-name"><b>${lvl.zh}</b><i class="s9-mono">${lvl.en}</i></span>
    <span class="s9-gr-pair-prec s9-mono">${lvl.short}</span>
    ${lvl.standard ? '<span class="s9-gr-pair-flag">交换标准</span>' : ''}
  </div>
</div>`;

/* 8 位扩展：core 没有示例，不补字母 / 数字；用虚线块标出「+2 位」。 */
S9.grGhostPair = () => {
  const lvl = S9.GRID_LEVELS[3];
  return `<div class="s9-gr-pair s9-gr-pair--ghost" data-tone="${lvl.tone}">
    <div class="s9-gr-pair-slots">
      <span class="s9-gr-slot s9-gr-slot--ghost">
        <i class="s9-mono">EXT</i>
        <b class="s9-mono">+2</b>
      </span>
    </div>
    <span class="s9-gr-pair-bracket" aria-hidden="true"></span>
    <div class="s9-gr-pair-meta">
      <span class="s9-gr-pair-name"><b>${lvl.zh}</b><i class="s9-mono">${lvl.en}</i></span>
      <span class="s9-gr-pair-prec s9-mono">${lvl.short}</span>
      <span class="s9-gr-pair-note">原文未给示例</span>
    </div>
  </div>`;
};

/* 缩放格：10×10 表示一个 field 被分成 100 个 square；24×24 表示一个 square
   被分成 576 个 subsquare。格子只表达相对细分，不按地理面积等比。 */
S9.grZoomFigure = (lvl, i) => `<figure class="s9-gr-zoom-fig" data-tone="${lvl.tone}" data-level="${i + 1}">
  <div class="s9-gr-zoom-frame"${lvl.zoom.n ? ` style="--n:${lvl.zoom.n}"` : ''}>
    ${lvl.zoom.n
      ? '<i class="s9-gr-zoom-hit" aria-hidden="true"></i>'
      : '<span class="s9-gr-zoom-q s9-mono" aria-hidden="true">?</span>'}
    <span class="s9-gr-zoom-factor s9-mono" aria-hidden="true">${lvl.zoom.factor}</span>
  </div>
  <figcaption>
    <b class="s9-mono">${lvl.en}</b>
    <span>${lvl.zoom.label}</span>
  </figcaption>
</figure>`;

/* 层级账簿：4 行，完整精度句逐字照录；4 位是交换标准，8 位示例缺席。 */
S9.grLevelRow = (lvl, i) => `<li class="s9-gr-level" data-tone="${lvl.tone}"${lvl.standard ? ' data-standard="1"' : ''}>
  <span class="s9-gr-level-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
  <span class="s9-gr-level-bits"><b class="s9-mono">${lvl.bit}</b><i>位</i></span>
  <div class="s9-gr-level-main">
    <div class="s9-gr-level-head">
      <h3>${lvl.zh}</h3>
      <span class="s9-gr-level-en s9-mono">${lvl.en}</span>
      <span class="s9-gr-level-use">${lvl.use}</span>
      ${lvl.standard ? '<span class="s9-gr-level-flag">交换标准</span>' : ''}
    </div>
    ${lvl.example
      ? `<span class="s9-gr-example s9-mono">${escText(lvl.example)}</span>`
      : '<span class="s9-gr-example s9-gr-example--empty s9-mono">— 原文未给示例</span>'}
    <p class="s9-gr-level-precision">${lvl.precision}</p>
  </div>
  <div class="s9-gr-level-side">
    ${S9.grPips(i)}
    <span class="s9-gr-level-bits-label s9-mono">${lvl.bits}</span>
  </div>
</li>`;

/* 三条读法的键图：1 经度 / 2 纬度；4 位标准；跨页入口。 */
S9.grNoteKey = (note) => {
  if (note.kind === 'order') {
    return `<div class="s9-gr-note-glyphs" aria-hidden="true">
      <span><b class="s9-mono">O</b><i>经度 20°</i></span>
      <span><b class="s9-mono">M</b><i>纬度 10°</i></span>
    </div>`;
  }
  if (note.kind === 'standard') {
    return `<div class="s9-gr-note-standard" aria-hidden="true">
      <b class="s9-mono">4</b><i>位</i>
      <span class="s9-mono">OM89</span>
    </div>`;
  }
  return `<div class="s9-gr-note-cross" aria-hidden="true">
    <b class="s9-mono">↔</b>
    <span class="s9-mono">/grid-map</span>
    <span class="s9-mono">/tools</span>
  </div>`;
};

S9.B.pg_grid = () => {
  const levels = S9.GRID_LEVELS;
  const notes = S9.GRID_NOTES;
  const chars = ['O', 'M', '8', '9', 'E', 'W'];
  const contract = S9.routeDataContract('/grid', 'operating');
  const related = S9.GRID_RELATED;
  const numeric = levels.filter((l) => l.zoom.n !== null).length;
  const unknown = levels.length - numeric;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-gr-head" ${S9.attrI(1)}>
    <div class="s9-gr-head-main">
      <span class="s9-gr-kicker s9-mono">OPERATING / MAIDENHEAD GRID</span>
      <div class="s9-gr-title-row">
        <h2 class="s9-h s9-gr-title">Maidenhead 网格定位</h2>
        <span class="s9-gr-title-en s9-mono">GRID LOCATOR</span>
        <span class="s9-gr-count s9-mono">${levels.length} 级 · ${notes.length} 条说明</span>
      </div>
      <p class="s9-gr-sub">网格层级 · 精度 · 应用</p>
      <p class="s9-gr-scope">只做层级与精度速查：2 / 4 / 6 / 8 位各覆盖多大、用在哪。已通联分布与网格查询见 <a href="#/pg_grid_map" data-act="go" data-board="pg_grid_map">网格地图</a>，两点距离与初始方位见 <a href="#/tools" data-act="go" data-board="tools">距离 / 方位</a>；页尾自测与相关主题由路由外壳追加。</p>
    </div>
    <aside class="s9-gr-head-side" aria-label="网格层级索引">
      <div class="s9-gr-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · MAP', { tone: 'blue' })}</div>
      <div class="s9-gr-index">
        <div class="s9-gr-index-head">
          <span>层级索引 / LEVEL INDEX</span>
          <span class="s9-mono">2 → 8 位</span>
        </div>
        <ol class="s9-gr-index-list">${levels.map(S9.grIndexRow).join('')}</ol>
        <p class="s9-note">索引只是同一组 4 条的紧凑视图；不筛选、不跳转。</p>
      </div>
    </aside>
  </div>`;

  /* ---------- 01 字位拆解 ---------- */
  const readbar = `<div class="s9-gr-readbar">
    <div class="s9-gr-readbar-cell" data-tone="accent">
      <span class="s9-gr-readbar-no s9-mono">01</span>
      <span><b class="s9-mono">1 · 3 · 5</b> 经度</span>
      <span class="s9-gr-readbar-en s9-mono">LONGITUDE</span>
    </div>
    <div class="s9-gr-readbar-cell" data-tone="blue">
      <span class="s9-gr-readbar-no s9-mono">02</span>
      <span><b class="s9-mono">2 · 4 · 6</b> 纬度</span>
      <span class="s9-gr-readbar-en s9-mono">LATITUDE</span>
    </div>
    <div class="s9-gr-readbar-cell" data-tone="gold">
      <span class="s9-gr-readbar-no s9-mono">03</span>
      <span><b class="s9-mono">4 位</b> = OM89</span>
      <span class="s9-gr-readbar-en s9-mono">STANDARD EXCHANGE</span>
    </div>
  </div>`;

  const code = `${F.panel('', '', `
    <div class="s9-gr-plate">
      <div class="s9-gr-plate-head">
        <span class="s9-mono">GRID STRING / 字位序</span>
        <span class="s9-mono">LON · LAT · LON · LAT · LON · LAT</span>
      </div>
      <div class="s9-gr-code" role="group" aria-label="OM89EW 加两位扩展精度的字位拆解">
        ${S9.grPair(levels[0], chars.slice(0, 2))}
        ${S9.grPair(levels[1], chars.slice(2, 4))}
        ${S9.grPair(levels[2], chars.slice(4, 6))}
        ${S9.grGhostPair()}
      </div>
      ${readbar}
    </div>
    <div class="s9-gr-chars-foot">
      ${F.note('6 位示例逐字来自 core 的「子网格（Subsquare），如 OM89EW」；8 位只写「扩展精度」，原文没有示例，也没有细分规则，板上不补。')}
    </div>
  `, { className: 's9-gr-chars', attrs: `aria-label="01 字位拆解" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 字位拆解 / CHARACTERS', 'OM89EW · 6 位示例 + 2 位扩展') })}`;

  /* ---------- 02 精度阶梯 ---------- */
  const zoom = `<div class="s9-gr-zoom" aria-label="相对上一级的细分示意">
    <div class="s9-gr-zoom-head">
      <span>缩放 / ZOOM</span>
      <span class="s9-mono">相对上一级</span>
    </div>
    <div class="s9-gr-zoom-grid">${levels.map(S9.grZoomFigure).join('')}</div>
    <p class="s9-note">10×10 与 24×24 只表示上一级被细分的格数，不是地图，也不按面积等比。</p>
  </div>`;

  const ladder = `${F.panel('', '', `
    <div class="s9-gr-ladder-body">
      ${zoom}
      <ol class="s9-gr-levels">${levels.map(S9.grLevelRow).join('')}</ol>
    </div>
    <div class="s9-gr-ladder-foot">
      ${F.note('精度整句逐字照录 core；10×10 / 24×24 由「经度 20° × 纬度 10°」「经度 2° × 纬度 1°」「经度 5′ × 纬度 2.5′」三条原文换算，只做缩放示意。8 位原文没有数值精度，不折算成公里。')}
    </div>
  `, { className: 's9-gr-ladder', attrs: `aria-label="02 精度阶梯" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 精度阶梯 / PRECISION LADDER', `${levels.length} 级 · ${numeric} 级有数值 · ${unknown} 级原文未给数值`) })}`;

  /* ---------- 03 三条读法 ---------- */
  const noteCell = (note, i) => `<article class="s9-gr-note" data-tone="${note.tone}">
    <div class="s9-gr-note-head">
      <span class="s9-gr-note-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-gr-note-key s9-mono">${note.key}</span>
    </div>
    ${S9.grNoteKey(note)}
    <p class="s9-gr-note-text">${note.text}</p>
    ${note.kind === 'cross'
      ? `<div class="s9-gr-note-links">
        <a href="#/pg_grid_map" data-act="go" data-board="pg_grid_map">网格地图</a>
        <a href="#/tools" data-act="go" data-board="tools">距离 / 方位</a>
      </div>`
      : ''}
  </article>`;

  const notesPanel = `${F.panel('', '', `
    <div class="s9-gr-notes-grid">${notes.map(noteCell).join('')}</div>
    <div class="s9-gr-notes-foot">
      ${F.note('第 3 条原文提到的「小工具 · Maidenhead 网格定位」；板内入口按现有路由指向 /grid-map 与 /tools。落地时是否改写原文，由产品文案决策。')}
    </div>
  `, { className: 's9-gr-notes', attrs: `aria-label="03 三条读法" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 三条读法 / NOTES', `${notes.length} 条 · 逐字照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const relatedTags = related
    .map((r) => `<a class="s9-gr-topic" href="#/${r.board}" data-act="go" data-board="${r.board}">${r.label}</a>`)
    .join('');

  const after = `${F.panel('', '', `
    <div class="s9-gr-after-body">
      <div class="s9-gr-after-cell">
        <div class="s9-gr-after-head">
          <span class="s9-gr-after-no s9-mono">01</span>
          <span class="s9-gr-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-gr-after-figure"><span class="s9-gr-after-num s9-mono">3</span><span class="s9-gr-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /grid → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-gr-after-cell">
        <div class="s9-gr-after-head">
          <span class="s9-gr-after-no s9-mono">02</span>
          <span class="s9-gr-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-gr-after-figure"><span class="s9-gr-after-num s9-mono">${related.length}</span><span class="s9-gr-after-unit s9-mono">条</span></div>
        <h3>相关主题</h3>
        <div class="s9-gr-topics">${relatedTags}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-gr-after-foot">${F.note('页尾两块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-gr-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['常量恒非空', '4 个层级 + 3 条说明都是编译期常量；不画加载 / 空 / 错误态', 'grid_system_populated'],
    ['8 位无示例', '字位板用虚线 +2 表示；账簿写「— 原文未给示例」；不补字母或数字', 'GRID_LEVELS[3].example = null'],
    ['8 位无数值精度', '只写「更高精度」，不折算成公里或度分秒', 'GRID_LEVELS[3].precision'],
    ['页尾自测无候选', '整个「自测 3 题」块不出现；不留空壳', 'topic_quiz::TOPIC_TOPS'],
    ['相关主题固定 4 条', '网格地图 / DX 技巧 / 通联日志 / 呼号知识；缺条目时不补占位', 'core::related::RELATED'],
    ['多语言缺词', '15 个中文键经 kt_tracked 挂词典；en / es 缺词时回退中文', 'data/knowledge-i18n'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('不') || n.includes('空') ? '' : 'accent'),
  ]);
  const statesPanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 个层级与 3 条说明都是编译期常量；单测钉住常量非空。', { tone: 'info' })}
      <div class="s9-gr-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('8 位的示例与数值精度都不补：原文只写「扩展精度 / 更高精度，用于卫星、测向等」。')}
    `, { className: 's9-gr-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-gr-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-gr-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-gr-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1100px', '页头左文右索引；字位板 4 组一行；精度阶梯 360px 缩放 + 1fr 账簿；三条读法 3 列。')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，索引整宽；字位板仍 4 组一行，槽可收缩；≤900 阶梯纵排 + 缩放 4 列，901+ 阶梯 300px + 1fr；读法 3 列。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '字位组纵向 4 行；缩放 2×2；账簿单列；读法单列；页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：4 级、3 条说明、8 位虚线 +2 都在；不横向滚。')}
    </div>
    <div class="s9-gr-layouts-foot">${F.note('本页无输入、筛选、排序、详情、判分或本地存储；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-gr-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractRows = [
    [F.mono('4 个层级'), '位数 / 名称示例 / 精度与用途', 'ham_web_core::grid_system::GRID_LEVELS', F.badge('静态数据', 'accent')],
    [F.mono('3 条说明'), '编码顺序 / 4 位交换 / 跨页工具', 'ham_web_core::grid_system::GRID_NOTES', F.badge('静态数据', 'accent')],
    [F.mono('字位拆解'), 'O M / 8 9 / E W 取自第 1–3 条示例；+2 为 8 位占位', 'GRID_LEVELS[0–2].example', F.badge('呈现派生')],
    [F.mono('缩放格'), '10×10 / 24×24：由 20°/2°、10°/1°、5′/2.5′ 换算', 'GRID_LEVELS[].precision', F.badge('呈现派生')],
    [F.mono('8 位缺席'), '无示例、无细分规则、无数值精度；不补', 'GRID_LEVELS[3]', F.badge('缺口 · 不补')],
    [F.mono('层级编号 / 摘词'), '01–04、覆盖大区域 / 最常用 / 约 9×5 km / 卫星、测向', '原文整句的摘词', F.badge('呈现派生')],
    [F.mono('三语词典'), '15 个中文键（4 级 × 3 字段 + 3 条说明）', 'data/knowledge-i18n/{en,es}/grid_system.json', F.badge('译文层')],
    [F.mono('页尾自测'), '/grid → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
    [F.mono('相关主题'), '网格地图 / DX 技巧 / 通联日志 / 呼号知识', 'core::related::RELATED', F.badge('静态数据', 'accent')],
    [F.mono('站内搜索'), '4 条层级 + 3 条说明 = 7 条入索引', 'core::search', F.badge('外壳能力')],
    [F.mono('空态策略'), '常量恒非空；不画假空态；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('不适用')],
    [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
  ];
  const contractPanel = `${F.panel('', '', `
      <div class="s9-gr-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
      </div>
      ${F.note(contract.note)}
    `, { className: 's9-gr-contract', bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const diff = `${F.panel('', '', `
      <div class="s9-gr-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
        ${F.table(['维度', '旧页', '新页'], [
          ['页头', '标题 + 副标题，没有总量与口径', '身份 + 4 级索引 + 计数 + 作用域说明'],
          ['层级', '4 行宽表，精度在第三列', '01 字位板 + 02 精度阶梯：先看字符串，再看每级'],
          ['窄屏', '表 min-w 560 放在 354px 容器里，精度列要横向滚', '字位组纵向、账簿单列；不横向滚'],
          ['说明', '一张「说明要点」卡，三条等权项目符号', '03 三条读法：键图 + 整句 + 跨页入口'],
          ['8 位', '只写「扩展精度」一行，没有示例与细分', '虚线 +2 + 「原文未给示例」+ 「×?」，不补值'],
          ['精度', '靠文字读 20°×10° / 2°×1° / 5′×2.5′', '10×10 / 24×24 缩放格 + 4 级 pips + 金色交换标准'],
          ['视觉', '通用卡片 + 表格，和任何速查页同构', '定位尺意象：屏幕字位板、层级托架、缩放格'],
          ['页尾', '自测 3 题 + 相关主题 4 条', '位置与行为不变；只重画外壳块的视觉'],
        ], { density: 'compact' })}
      </div>
      ${F.note('功能一条不多：4 个层级、3 条说明、页尾自测与相关主题仍是全部内容；新增的字位槽、缩放格、pips 与摘词只是呈现派生。')}
    `, { className: 's9-gr-diff', bodyClassName: 's9-stack', head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
      <div class="s9-gr-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table([
          '维度',
          '内容',
        ], [
          ['共享骨架', '页头（身份 + 4 级索引）→ 01 字位拆解 → 02 精度阶梯 → 03 三条读法 → 页尾位置 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 页内字位槽 / 缩放格'],
          ['族内定位', '/grid = Maidenhead 层级与精度速查；/grid-map = 已通联网格地图与网格查询；/tools = 两点距离 / 方位；/log = 通联记录。'],
          ['差异清单', `本页 = ${levels.length} 级 + ${notes.length} 条说明 + 页尾 2 块；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/grid-map 网格地图；/dx DX 技巧；/log 通联日志；/callsign 呼号知识。四条由 core::related 登记。'],
          ['覆盖路由', '/grid · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    `, { className: 's9-gr-family', bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-IDX', 'index 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-gr-page">
    ${head}
    ${code}
    ${ladder}
    ${notesPanel}
    ${after}
    ${statesPanel}
    ${layouts}
    ${contractPanel}
    ${diff}
    ${family}
  </div>`;
};
