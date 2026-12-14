/* S9 CONSOLE · s9/src/pages/pg_history.js · 业余无线电历史（/history）页面级板
   功能基线：crates/app/src/pages/history.rs
   + crates/core/src/history.rs::HISTORY_TIMELINE（8 条 × 2 字段：年份 / 事件）
   + 路由外壳追加的「自测 3 题」（/history → 法规，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 1888 → 1990s– 跨度卡）
        → 4 项读数
        → 01 里程碑时间线（I–IV 四段时代 + 年份轨 + 节点卡）
        → 02 名录（人物 / 组织 / 系统与技术，6 项专名）
        → 03 页尾（自测 / 相关主题 / 溯源缺席）
        → 状态 / 版式 / 契约 / 改版 / 族级。
   8 条年份与事件是 crates/core 的逐字快照；时代分组、等距刻度、节点编号、专名标签
   与名录只从原文摘词，原文整句仍在每条里。页面本身没有输入、判分、筛选、详情、
   存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-history-page-redesign.md。 */

/* crates/core/src/history.rs::HISTORY_TIMELINE（8 条，年份 / 事件逐字照录，顺序即条目顺序）。
   era 只决定时代分组；kind 只从事件原文摘出的专名或类别，不改写事件。 */
S9.HIST_EVENTS = [
  {
    no: '01',
    year: '1888',
    era: 'foundation',
    kind: '人物 · 赫兹',
    text: '赫兹用实验证实电磁波存在。',
  },
  {
    no: '02',
    year: '1895',
    era: 'foundation',
    kind: '人物 · 马可尼',
    text: '马可尼实现早期无线电通信。',
  },
  {
    no: '03',
    year: '1901',
    era: 'foundation',
    kind: '人物 · 马可尼',
    text: '马可尼实现跨大西洋无线电通信。',
  },
  {
    no: '04',
    year: '1914',
    era: 'organise',
    kind: '组织 · ARRL',
    text: 'ARRL（美国业余无线电联盟）成立。',
  },
  {
    no: '05',
    year: '1925',
    era: 'organise',
    kind: '组织 · IARU',
    text: 'IARU（国际业余无线电联盟）成立。',
  },
  {
    no: '06',
    year: '1957',
    era: 'space',
    kind: '事件 · 首颗人造卫星',
    text: '苏联发射首颗人造卫星，催生卫星业余通信。',
  },
  {
    no: '07',
    year: '1961',
    era: 'space',
    kind: '系统 · OSCAR-1',
    text: '首颗业余卫星 OSCAR-1 发射。',
  },
  {
    no: '08',
    year: '1990s–',
    era: 'digital',
    kind: '技术 · 数字模式',
    text: '数字模式兴起，PSK31、JT65、FT8 相继普及，弱信号通信进入新时代。',
  },
];

/* 四段时代只把事件按原序分组；名称、摘要与罗马编号都是读法标注，不新增史实。
   摘要只压缩原文已经写出的动作，不补因果、年份或人物生平。 */
S9.HIST_ERAS = [
  {
    key: 'foundation',
    no: 'I',
    code: 'FOUNDATION',
    name: '发现与越洋',
    years: '1888–1901',
    tone: 'gold',
    summary: '从实验证实电磁波，到跨大西洋通信。',
  },
  {
    key: 'organise',
    no: 'II',
    code: 'ORGANISE',
    name: '组织化',
    years: '1914–1925',
    tone: 'blue',
    summary: 'ARRL 与 IARU 相继成立。',
  },
  {
    key: 'space',
    no: 'III',
    code: 'SPACE AGE',
    name: '太空时代',
    years: '1957–1961',
    tone: 'violet',
    summary: '首颗人造卫星升空，首颗业余卫星 OSCAR-1 随后发射。',
  },
  {
    key: 'digital',
    no: 'IV',
    code: 'DIGITAL',
    name: '数字化',
    years: '1990s–',
    tone: 'green',
    summary: 'PSK31、JT65、FT8 相继普及，弱信号通信进入新时代。',
  },
];

/* 名录只收原文出现过的专名：2 位人物、2 个组织、2 项系统与技术。
   1957 年的人造卫星原文没有给出名称，故不立条目；引文是时间线原句，不是新资料。 */
S9.HIST_CAST = [
  {
    id: 'C-01',
    group: 'people',
    name: '赫兹',
    years: '1888',
    tone: 'gold',
    nodes: ['01'],
  },
  {
    id: 'C-02',
    group: 'people',
    name: '马可尼',
    years: '1895 · 1901',
    tone: 'gold',
    nodes: ['02', '03'],
  },
  {
    id: 'C-03',
    group: 'orgs',
    name: 'ARRL',
    years: '1914',
    tone: 'blue',
    nodes: ['04'],
  },
  {
    id: 'C-04',
    group: 'orgs',
    name: 'IARU',
    years: '1925',
    tone: 'blue',
    nodes: ['05'],
  },
  {
    id: 'C-05',
    group: 'systems',
    name: 'OSCAR-1',
    years: '1961',
    tone: 'violet',
    nodes: ['07'],
  },
  {
    id: 'C-06',
    group: 'systems',
    name: 'PSK31、JT65、FT8',
    years: '1990s–',
    tone: 'green',
    nodes: ['08'],
  },
];

S9.HIST_GROUPS = [
  {
    key: 'people',
    en: 'PEOPLE',
    name: '人物',
    tone: 'gold',
    note: '原文出现 2 位',
  },
  {
    key: 'orgs',
    en: 'ORGANISATIONS',
    name: '组织',
    tone: 'blue',
    note: '原文出现 2 个',
  },
  {
    key: 'systems',
    en: 'SYSTEMS & TECH',
    name: '系统与技术',
    tone: 'green',
    note: '原文出现 2 项',
  },
];

S9.HIST_TEXT = {
  kicker: 'ADVANCED / HERITAGE LOG',
  title: '业余无线电历史',
  en: 'HERITAGE LOG',
  sub: '重要人物 · 里程碑时间线',
  log: '01 里程碑时间线 / CHRONO LOG',
  cast: '02 名录 / CAST INDEX',
  after: '03 页尾 / AFTER',
};

S9.HIST_COUNT = {
  nodes: 8,
  eras: 4,
  names: 6,
  people: 2,
  orgs: 2,
  systems: 2,
  fields: 16,
  unique: 16,
  translated: 8,
  search: 8,
  quiz: 3,
  related: 3,
};

/* 页尾相关主题：core::related::RELATED 的 /history 三条（逐字）。 */
S9.HIST_RELATED = [
  { label: '国际组织与分区', path: '/organizations', board: 'pg_organizations' },
  { label: '新手入门', path: '/beginner', board: 'pg_beginner' },
  { label: '法规与管理', path: '/regulations', board: 'pg_regulations' },
];

/* ---------- 读法辅助 ---------- */
S9.histEra = (key) => S9.HIST_ERAS.find(era => era.key === key);

S9.histEraCount = (key) => S9.HIST_EVENTS.filter(e => e.era === key).length;

S9.histDots = (n) => Array.from({ length: n }, () => '<i aria-hidden="true"></i>').join('');

/* ---------- 页头跨度卡：四段按节点数分段，明确「等距 · 非等比」 ---------- */
S9.histSpanTrack = () => S9.HIST_ERAS.map(era => {
  const n = S9.histEraCount(era.key);
  return `<span class="s9-hist-span-seg" data-tone="${era.tone}" style="--n:${n}">
    <b class="s9-mono">${era.no}</b>
    <i class="s9-hist-span-dots" aria-hidden="true">${S9.histDots(n)}</i>
  </span>`;
}).join('');

S9.histSpanLegend = () => S9.HIST_ERAS.map(era => `<span class="s9-hist-span-key" data-tone="${era.tone}">
  <b class="s9-mono">${era.no}</b>
  <span>${escText(era.years)}</span>
  <i class="s9-mono">${pad(S9.histEraCount(era.key))}</i>
</span>`).join('');

/* ---------- 4 项读数 ---------- */

/* ---------- 01 时间线：每段时代一个块，节点保持原序 ---------- */
S9.histEventRow = (e) => {
  const total = S9.HIST_COUNT.nodes;
  return `<li class="s9-hist-event">
    <div class="s9-hist-rail">
      <span class="s9-hist-node-no s9-mono" aria-hidden="true">${e.no}</span>
      <span class="s9-hist-year s9-mono">${escText(e.year)}</span>
    </div>
    <div class="s9-hist-dotcell" aria-hidden="true"><span class="s9-hist-dot"></span></div>
    <div class="s9-hist-card">
      <div class="s9-hist-card-main">
        <span class="s9-hist-card-no s9-mono">NODE ${e.no} / ${pad(total)}</span>
        <p class="s9-hist-text">${escText(e.text)}</p>
      </div>
      <div class="s9-hist-card-side">
        <span class="s9-hist-kind s9-mono">${escText(e.kind)}</span>
        <span class="s9-hist-ghost s9-mono" aria-hidden="true">${e.no}</span>
      </div>
    </div>
  </li>`;
};

S9.histEraBlock = (era) => {
  const events = S9.HIST_EVENTS.filter(e => e.era === era.key);
  return `<section class="s9-hist-era" data-tone="${era.tone}" aria-labelledby="hist-era-${era.key}">
    <header class="s9-hist-era-head">
      <span class="s9-hist-era-no s9-mono" aria-hidden="true">${era.no}</span>
      <div class="s9-hist-era-id">
        <span class="s9-hist-era-code s9-mono">${era.code} / ${escText(era.years)}</span>
        <h3 id="hist-era-${era.key}">${escText(era.name)}</h3>
        <p>${escText(era.summary)}</p>
      </div>
      <span class="s9-hist-era-count s9-mono">${pad(events.length)} 节点</span>
    </header>
    <ol class="s9-hist-events">${events.map(S9.histEventRow).join('')}</ol>
  </section>`;
};

/* ---------- 02 名录：只摘原文出现过的专名 ---------- */
S9.histCastCard = (c) => `<article class="s9-hist-cast-card" data-tone="${c.tone}" aria-labelledby="hist-cast-${c.id}">
  <div class="s9-hist-cast-card-top">
    <span class="s9-hist-cast-id s9-mono">${c.id}</span>
    <span class="s9-hist-cast-years s9-mono">${escText(c.years)}</span>
  </div>
  <h4 id="hist-cast-${c.id}">${escText(c.name)}</h4>
  <div class="s9-hist-cast-nodes">${c.nodes.map(n => `<span class="s9-mono">NODE ${n}</span>`).join('')}</div>
</article>`;

S9.histCastGroup = (group) => {
  const items = S9.HIST_CAST.filter(c => c.group === group.key);
  return `<section class="s9-hist-cast-group" data-tone="${group.tone}" aria-labelledby="hist-cast-${group.key}">
    <header class="s9-hist-cast-head">
      <span class="s9-hist-cast-en s9-mono">${group.en}</span>
      <h3 id="hist-cast-${group.key}">${escText(group.name)}</h3>
      <span class="s9-hist-cast-count s9-mono">${pad(items.length)}</span>
      <span class="s9-hist-cast-note">${escText(group.note)}</span>
    </header>
    <div class="s9-hist-cast-list">${items.map(S9.histCastCard).join('')}</div>
  </section>`;
};

/* ---------- 03 页尾 ---------- */
S9.histAfterCell = (no, flag, figure, unit, title, body, tone) => `<div class="s9-hist-after-cell" data-tone="${tone}">
  <div class="s9-hist-after-head"><span class="s9-hist-after-no s9-mono" aria-hidden="true">${no}</span><span class="s9-hist-after-flag s9-mono">${escText(flag)}</span></div>
  <div class="s9-hist-after-figure"><span class="s9-hist-after-num s9-mono">${escText(figure)}</span><span class="s9-hist-after-unit s9-mono">${escText(unit)}</span></div>
  <h4>${escText(title)}</h4>
  ${body}
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_history = () => {
  const C = S9.HIST_COUNT;
  const T = S9.HIST_TEXT;
  const contract = S9.routeDataContract('/history', 'advanced');

  /* ---------- 页头：身份 + 跨度卡 ---------- */
  const wave = `<svg class="s9-hist-span-wave" viewBox="0 0 340 30" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true" focusable="false">
    <path d="M0 16c8-10 16-10 24 0s16 10 24 0 16-10 24 0 16 10 24 0 16-10 24 0 8 6 12 6"/>
    <path d="M136 16h12v-9h12v18h12V7h12v18h12V7h12v18h12V7h12v18h12V7h12v18h12V7h12v18h12V7h12v18h12V7h12v18h12"/>
  </svg>`;

  const span = `<aside class="s9-hist-span" aria-labelledby="hist-span-h">
    <div class="s9-hist-span-head"><span class="s9-mono">SPAN / 1888 → 1990s–</span><span class="s9-mono">08 NODES</span></div>
    <h3 class="s9-sr-only" id="hist-span-h">时间跨度：1888 年至 1990s–，共 8 个节点，分属四段时代</h3>
    <div class="s9-hist-span-years">
      <div><span class="s9-hist-span-big s9-mono">1888</span><i>首节点</i></div>
      <span class="s9-hist-span-arrow" aria-hidden="true">→</span>
      <div><span class="s9-hist-span-big s9-mono">1990s–</span><i>最近节点</i></div>
    </div>
    <div class="s9-hist-span-track" role="img" aria-label="8 个节点分属四段时代：发现与越洋 3 个、组织化 2 个、太空时代 2 个、数字化 1 个；按节点数分段，非等比年代轴">
      ${S9.histSpanTrack()}
    </div>
    <div class="s9-hist-span-keys">${S9.histSpanLegend()}</div>
    <div class="s9-hist-span-foot"><span class="s9-mono">等距分段 · 非等比年代轴</span><span class="s9-mono">SOURCE · HISTORY_TIMELINE</span></div>
    ${wave}
  </aside>`;

  const head = `<div class="s9-hist-head" ${S9.attrI(1)}>
    <div class="s9-hist-head-main">
      <span class="s9-hist-kicker s9-mono">${T.kicker}</span>
      <div class="s9-hist-title-row">
        <h2 class="s9-h s9-hist-title">${T.title}</h2>
        <span class="s9-hist-title-en s9-mono">${T.en}</span>
        <span class="s9-hist-head-count s9-mono"><span>${pad(C.nodes)} 节点<i>·</i></span><span>${pad(C.eras)} 段时代<i>·</i></span><span>${pad(C.names)} 项专名<i>·</i></span><span>${pad(C.quiz)} 题自测</span></span>
      </div>
      <p class="s9-hist-sub">${T.sub}</p>
      <p class="s9-hist-intro">8 条里程碑按原序分成四段时代：发现与越洋、组织化、太空时代、数字化。人名、组织与系统只从原文摘出，另列一份名录；原文没有写的生卒年、国籍、机构规模、功率与技术参数，本页一律不补。</p>
      <div class="s9-hist-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-hist-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">01</b>时间线</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>名录</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>页尾</span>
      </div>
      <div class="s9-hist-tags">${F.tag('STATIC · 编译期')}${F.tag('READ ONLY · 只读', { tone: 'blue' })}${F.tag('SIG · READ', { tone: 'green' })}${F.tag('NO FILTER · 无筛选')}</div>
      <p class="s9-hist-bound"><span class="s9-mono">SCOPE</span>国际组织与分区在 /organizations，法规与管理在 /regulations，新手入门在 /beginner；本页只讲时间线，页尾自测与相关主题由路由外壳追加。</p>
    </div>
    <div class="s9-hist-head-side">${span}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-hist-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('hist', pad(C.nodes), '节点', '时间线', '原序 · 8 条', 'gold')}
    ${F.readoutCard('hist', pad(C.eras), '段', '时代', '3 / 2 / 2 / 1', 'blue')}
    ${F.readoutCard('hist', pad(C.names), '项', '专名', '人物 / 组织 / 系统', 'violet')}
    ${F.readoutCard('hist', pad(C.quiz), '题', '页尾自测', 'A 类 · 可为空', 'green')}
  </div>`;

  /* ---------- 01 里程碑时间线 ---------- */
  const log = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="hist-log-h">里程碑时间线：从 1888 年赫兹证实电磁波，到 1990s– 数字模式兴起</h3>
    <p class="s9-hist-lead">四段时代按原序排列，节点不按年份等距：年份就是原文写法，最后一段是「1990s–」。每条的年份与事件逐字照录，右侧时代码、节点编号与专名标签只服务扫读。</p>
    <div class="s9-hist-eras">${S9.HIST_ERAS.map(S9.histEraBlock).join('')}</div>
    <div class="s9-hist-log-foot">${F.note('8 条年份与事件逐字照录 ham_web_core::history::HISTORY_TIMELINE；I–IV 时代、等距刻度、节点编号与专名标签是呈现派生，原文整句仍在每条里。时间尺按节点数分段，不代表真实年代比例；1957 年原文未给卫星名称，不补。')}</div>
  `, { className: 's9-hist-log', attrs: `aria-labelledby="hist-log-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.log, `${pad(C.nodes)} 节点 · ${pad(C.eras)} 段时代 · 原序 · 不排序`) })}`;

  /* ---------- 02 名录 ---------- */
  const cast = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="hist-cast-h">名录：赫兹、马可尼、ARRL、IARU、OSCAR-1 与数字模式</h3>
    <p class="s9-hist-lead">只收原文出现过的专名：2 位人物、2 个组织、2 项系统与技术。1957 年的人造卫星原文没有给出名称，故不立条目；生卒年、国籍、机构规模、功率与技术参数原文本就没有，不补。</p>
    <div class="s9-hist-casts">${S9.HIST_GROUPS.map(S9.histCastGroup).join('')}</div>
    <div class="s9-hist-cast-foot">${F.note('名录是索引，不是第二份时间线：只给专名、年份与节点号，原句只在 01 出现一次。1957 年的人造卫星原文未具名，不立条目。')}</div>
  `, { className: 's9-hist-cast', attrs: `aria-labelledby="hist-cast-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.cast, `${pad(C.names)} 项 · 人物 / 组织 / 系统与技术 · 只摘原文`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="hist-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-hist-after-body">
      ${S9.histAfterCell('01', '题库驱动 · 可为空', pad(C.quiz), '题', '自测 3 题', `<p class="s9-note">按 /history → 法规 从 A 类题库抽 3 题；作答即判分，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>`, 'blue')}
      ${S9.histAfterCell('02', '静态登记 · 可跳转', pad(C.related), '条', '相关主题', `<div class="s9-hist-after-links">${S9.HIST_RELATED.map(r => `<a href="#/${r.board}" data-act="go" data-board="${r.board}"><b>${escText(r.label)}</b><i class="s9-mono">${r.path}</i></a>`).join('')}</div>`, 'gold')}
      ${S9.histAfterCell('03', '未挂载', '—', '无', '溯源', '<p class="s9-note">HistoryPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>', 'violet')}
    </div>
    <div class="s9-hist-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题干与选项，也不画假按钮。')}</div>
  `, { className: 's9-hist-after', attrs: `aria-labelledby="hist-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['8 条时间线', '8 条年份 + 事件逐字显示；顺序固定', '单测钉住'],
    ['4 段时代', 'I 3 / II 2 / III 2 / IV 1；按原序分组', '派生'],
    ['6 项专名', '人物 2 / 组织 2 / 系统与技术 2；1957 卫星未具名，不补', '派生'],
    ['16 段原文', '8 × 2 = 16；16 个唯一字符串', '原文照录'],
    ['8 组译键', 'en / es 各 8 条；缺译回退中文', '译文层'],
    ['8 条站内搜索', 'pairs() 逐条入库：年份 + 事件', '外壳能力'],
    ['页尾自测', '/history → 法规，A 类题库抽 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
    ['交互', '无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出', '只读'],
    ['窄屏', '时代头、节点卡、名录与页尾全部单列；长句换行，不横向滚', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：8 条时间线是编译期常量，页面不发请求。只有页尾自测可能因题库候选取不到 3 题而不出现。', { tone: 'info' })}
      <div class="s9-hist-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；相关主题已登记，稳定为 3 条。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-hist-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-hist-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-hist-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-hist-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-hist-layouts">
      ${layoutCard('桌面', 'gold', '≥ 1101px', '页头左文右 360px 跨度卡；4 项读数一行；01 时代头 + 年份轨 + 节点卡整宽；02 名录三列；03 页尾三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1100px', '页头纵排，跨度卡整宽且 ≤ 520px；读数 4 格；01 年份轨收窄；02 名录三列保持到 901px；03 页尾三格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 年份与节点号移到卡顶，轨线隐藏；02 名录单列；03 页尾单列。', 'mobile')}
      ${layoutCard('手机预览', 'green', '360 / 390 / 480', '保持 8 节点、4 段时代与 6 项专名；年代与长句换行不截断，跨度卡与节点卡不横向滚。', 'after')}
    </div>
    <div class="s9-hist-layouts-foot">${F.note('本页无输入、判分、筛选、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-hist-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-hist-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '业余无线电历史 / 重要人物 · 里程碑时间线', 'shell.amateur-radio-history · knowledge.key-figures-milestone-timeline', F.badge('界面词典', 'accent')],
          [F.mono('时间线条目'), `${C.nodes} 条 × 2 字段：年份 / 事件（逐字）`, 'ham_web_core::history::HISTORY_TIMELINE', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '里程碑时间线', 'knowledge.milestone-timeline', F.badge('界面词典', 'accent')],
          [F.mono('时代分组'), 'I 发现与越洋 3 / II 组织化 2 / III 太空时代 2 / IV 数字化 1', '事件原序 + 原文年份区间 · 呈现派生', F.badge('呈现派生')],
          [F.mono('专名名录'), `${C.names} 项：人物 2 / 组织 2 / 系统与技术 2`, 'HISTORY_TIMELINE 原句摘词 · 1957 卫星未具名不立条目', F.badge('呈现派生')],
          [F.mono('跨度读数'), '1888 → 1990s–；4 段按节点数 3 / 2 / 2 / 1 分段', '年份字段原值 · 等距分段，非等比年代轴', F.badge('呈现派生')],
          [F.mono('页面读数'), `${C.nodes} 节点 / ${C.eras} 段 / ${C.names} 项 / ${C.quiz} 题`, '真实集合长度与唯一分组', F.badge('派生')],
          [F.mono('页尾自测'), '/history → 法规，A 类题库抽 3 题（可为空）', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${C.related} 条：国际组织与分区 · 新手入门 · 法规与管理`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('溯源'), '无', 'HistoryPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), `${C.search} 条：8 组年份 + 事件`, 'core::search::pairs', F.badge('外壳能力')],
          [F.mono('多语言'), `标题 / 副标题 / 区块标题走 t()；${C.translated} 组键经 kt_tracked 挂知识库词典`, 'data/knowledge-i18n/{en,es}/history.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（history_populated 断言：≥ 6 条且年份 / 事件非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('页面签名'), 'Read · 无页级动作', 'crates/core/src/interaction.rs', F.badge('只读')],
          [F.mono('工具边界'), '组织与分区 /organizations；法规 /regulations；入门 /beginner', '本页不引用日志、进度或器材读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.fields} 段 = ${C.nodes} × 2；${C.unique} 个唯一字符串。时代分组、等距跨度卡、节点编号、专名标签与名录都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-hist-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 第一张卡的前几行', '页头 + **1888 → 1990s– 跨度卡** + 4 项读数 + 三步读法；先看到整条时间带'],
    ['结构', '一张「里程碑时间线」卡，8 行平铺', '**01 时间线（4 段时代）→ 02 名录 → 03 页尾**'],
    ['时间线', '8 行「年份 + 事件」，没有分组与节点号', '**四段时代 + 年份轨 + 节点卡**：时代码、罗马编号、节点号、专名标签；原句不动'],
    ['人物', '副标题写「重要人物」，正文没有人物条目', '**6 项专名名录**：2 人物 / 2 组织 / 2 系统与技术；只摘原文，不补生平'],
    ['跨度', '没有整体跨度读数', '**1888 → 1990s– 跨度卡**：8 个点、4 段按节点数分段；明写「非等比年代轴」'],
    ['页尾', '自测与相关主题直接接在正文后', '**03 页尾三格**：自测 3 / 相关 3 / 溯源缺席，位置与行为不变'],
    ['手机', '8 行时间线；自测块 1,084px 排在后面', '时代头、年份、节点卡全部单列；长句换行，不横向滚；原文不截断'],
    ['能力', '1 张静态卡 + 外壳自测 / 相关', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 进度 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-hist-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-history-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-hist-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-hist-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 跨度卡 + 读法）→ 4 项读数 → 01 时间线 → 02 名录 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.nodes} 条 × 2 + 6 项派生专名；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 进度 / 存储。`],
          ['相邻页面', '/organizations 国际组织与分区；/regulations 法规与管理；/beginner 新手入门；/license 执照申办；/awards 奖状与分区。本页只做历史时间线。'],
          ['覆盖路由', '/history · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-hist-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ADVANCED', '进阶 · 关于族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-hist-page">
    ${head}
    ${readout}
    ${log}
    ${cast}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
