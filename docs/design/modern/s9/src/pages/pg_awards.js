/* S9 CONSOLE · s9/src/pages/pg_awards.js · DX 奖状体系（/awards）页面级板
   功能基线：crates/app/src/pages/awards.rs
   + crates/core/src/awards.rs::AWARDS（7 条 × 4 字段：简称 / 全称 / 颁发机构 / 基本规则）
   + 路由外壳追加的「自测 3 题」（/awards → 操作，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 奖状样本）→ 4 项读数
        → 01 奖状墙（7 张证书 + 1 张登记卡）
        → 02 计数对象索引（7 类对象 × 门槛）
        → 03 页尾（自测 / 相关主题 / 溯源缺席）
        → 状态 / 版式 / 契约 / 改版 / 族级。
   7 条奖状四字段是 crates/core 的逐字快照；颁发机构颜色、钢印、对象 / 门槛摘词、
   计数索引与证书样本只服务扫读，原文整句仍每张证书里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-awards-page-redesign.md。 */

/* crates/core/src/awards.rs::AWARDS（7 条，四字段逐字照录）。
   object / value / unit / note 只从原文摘词：不补「规定数量」的具体数字，
   也不把不同对象的门槛换算成同一单位。 */
S9.AW_AWARDS = [
  {
    no: '01',
    abbr: 'DXCC',
    issuer: 'ARRL',
    tone: 'accent',
    full: 'DX 世纪俱乐部（DX Century Club）',
    rule: '与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。',
    object: 'DXCC 实体',
    value: '100',
    plus: false,
    unit: '个以上',
    note: '按波段 / 模式细分',
    a11y: '门槛：100 个以上 DXCC 实体，按波段 / 模式细分',
  },
  {
    no: '02',
    abbr: 'WAZ',
    issuer: 'CQ 杂志',
    tone: 'blue',
    full: '全部 CQ 分区（Worked All Zones）',
    rule: '通联全部 40 个 CQ 分区。',
    object: 'CQ 分区',
    value: '40',
    plus: false,
    unit: '个',
    note: '数字门槛',
    a11y: '门槛：40 个 CQ 分区',
  },
  {
    no: '03',
    abbr: 'WAS',
    issuer: 'ARRL',
    tone: 'accent',
    full: '全部美国州（Worked All States）',
    rule: '通联美国全部 50 个州。',
    object: '美国州',
    value: '50',
    plus: false,
    unit: '个',
    note: '数字门槛',
    a11y: '门槛：50 个美国州',
  },
  {
    no: '04',
    abbr: 'WAC',
    issuer: 'IARU',
    tone: 'gold',
    full: '全部大洲（Worked All Continents）',
    rule: '通联全部 6 大洲。',
    object: '大洲',
    value: '6',
    plus: false,
    unit: '',
    note: '数字门槛',
    a11y: '门槛：6 个大洲',
  },
  {
    no: '05',
    abbr: 'IOTA',
    issuer: 'RSGB',
    tone: 'green',
    full: '空中岛屿（Islands On The Air）',
    rule: '通联规定数量的海岛组。',
    object: '海岛组',
    value: '规定',
    plus: false,
    unit: '数量',
    note: '按机构规定',
    a11y: '门槛：规定数量的海岛组，按机构规定',
  },
  {
    no: '06',
    abbr: 'VUCC',
    issuer: 'ARRL',
    tone: 'accent',
    full: 'VHF/UHF 世纪俱乐部（VHF/UHF Century Club）',
    rule: 'VHF/UHF 通联 100 个网格定位方块。',
    object: '网格定位方块',
    value: '100',
    plus: false,
    unit: '个',
    note: '数字门槛',
    a11y: '门槛：100 个网格定位方块',
  },
  {
    no: '07',
    abbr: 'WPX',
    issuer: 'CQ 杂志',
    tone: 'blue',
    full: '全部呼号前缀（Worked All Prefixes）',
    rule: '通联规定数量的不同呼号前缀。',
    object: '呼号前缀',
    value: '规定',
    plus: false,
    unit: '数量',
    note: '按机构规定',
    a11y: '门槛：规定数量的不同呼号前缀，按机构规定',
  },
];

/* 颁发机构：由 AWARDS 第三列计数派生，顺序按条数降序、同数按首次出现。
   颜色只编码机构，不表示难度、含金量或先后。 */
S9.AW_ISSUERS = [
  { name: 'ARRL', en: 'ARRL', tone: 'accent', count: 3, awards: ['DXCC', 'WAS', 'VUCC'] },
  { name: 'CQ 杂志', en: 'CQ MAGAZINE', tone: 'blue', count: 2, awards: ['WAZ', 'WPX'] },
  { name: 'IARU', en: 'IARU', tone: 'gold', count: 1, awards: ['WAC'] },
  { name: 'RSGB', en: 'RSGB', tone: 'green', count: 1, awards: ['IOTA'] },
];

S9.AW_TEXT = {
  kicker: 'DX AWARDS / REGISTRY',
  title: 'DX 奖状体系',
  en: 'DX AWARDS',
  sub: 'DXCC · WAZ 全部 CQ 分区 · WAS 全部美国州 · IOTA 海岛',
  wall: '01 主要国际奖状 / AWARD WALL',
  index: '02 计数对象 / COUNT INDEX',
  after: '03 页尾 / AFTER',
};

S9.AW_COUNT = {
  awards: 7,
  issuers: 4,
  objects: 7,
  segments: 28,
  unique: 25,
  translated: 15,
  numeric: 5,
  quota: 2,
  search: 7,
  quiz: 3,
  related: 3,
};

/* 页尾相关主题：core::related::RELATED 的 /awards 三条（逐字）。 */
S9.AW_RELATED = [
  { label: 'DXCC 稀有度', path: '/most-wanted' },
  { label: 'IOTA 海岛通联', path: '/iota' },
  { label: 'DX 技巧', path: '/dx' },
];

/* ---------- 钢印：外圈机构名，中心奖状缩写 ----------
   只作证书母题，不改写机构字段；机构原文仍在每张卡顶部与登记卡里。 */
S9.awSeal = (a, suffix = '') => {
  const issuer = S9.AW_ISSUERS.find(x => x.name === a.issuer) || S9.AW_ISSUERS[0];
  const id = `aw-seal-${a.no}${suffix}`;
  const ring = `${issuer.en} · ISSUER · ${issuer.en} · ISSUER · `;
  return `<svg class="s9-aw-seal" viewBox="0 0 72 72" aria-hidden="true" focusable="false">
    <defs><path id="${id}" d="M36 7a29 29 0 1 1 0 58 29 29 0 1 1 0-58"/></defs>
    <circle class="s9-aw-seal-ring" cx="36" cy="36" r="34"/>
    <circle class="s9-aw-seal-ring2" cx="36" cy="36" r="26"/>
    <path class="s9-aw-seal-ticks" d="M36 1.5v4M36 66.5v4M1.5 36h4M66.5 36h4M11.6 11.6l2.9 2.9M57.5 57.5l2.9 2.9M60.4 11.6l-2.9 2.9M14.5 57.5l-2.9 2.9"/>
    <text class="s9-aw-seal-ringtext"><textPath href="#${id}">${escText(ring)}</textPath></text>
    <text class="s9-aw-seal-mark" x="36" y="39" text-anchor="middle">${escText(a.abbr)}</text>
    <text class="s9-aw-seal-sub" x="36" y="52" text-anchor="middle">ISSUER</text>
  </svg>`;
};

/* ---------- 计数对象字形：只画对象类别，不标数量 ---------- */
S9.awGlyph = (kind) => {
  const open = '<svg class="s9-aw-obj-glyph" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    entity: '<circle cx="16" cy="16" r="10"/><path d="M16 6v20M6 16h20"/><circle cx="16" cy="16" r="2.5"/>',
    zone: '<circle cx="16" cy="16" r="10"/><path d="M6 12h20M6 20h20"/><path d="M16 6c-4 4-4 16 0 20"/>',
    state: '<path d="M16 5l3.2 6.8 7.3.9-5.4 5 1.4 7.2-6.5-3.6-6.5 3.6 1.4-7.2-5.4-5 7.3-.9z"/>',
    continent: '<circle cx="16" cy="16" r="10"/><path d="M6 16h20"/><path d="M16 6c4 4 4 16 0 20"/>',
    island: '<path d="M4 24c4-3 8-3 12 0s8 3 12 0"/><path d="M4 29c4-3 8-3 12 0s8 3 12 0"/><circle cx="20" cy="14" r="4"/><path d="M20 10V6"/>',
    grid: '<path d="M6 6h8v8H6zM18 6h8v8h-8zM6 18h8v8H6zM18 18h8v8h-8z"/>',
    prefix: '<path d="M6 9h12l9 7-9 7H6z"/><path d="M13 9l6 14"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 渲染辅助 ---------- */

S9.awCard = (a) => `<article class="s9-aw-card" data-tone="${a.tone}" aria-labelledby="aw-abbr-${a.no} aw-name-${a.no}">
  <div class="s9-aw-card-top">
    <span class="s9-aw-no s9-mono">NO. ${a.no} / 07</span>
    <span class="s9-aw-issuer s9-mono">ISSUER · ${escText(a.issuer)}</span>
  </div>
  <div class="s9-aw-card-main">
    <div class="s9-aw-card-copy">
      <div class="s9-aw-card-heading">
        <h4 class="s9-aw-abbr" id="aw-abbr-${a.no}">${escText(a.abbr)}</h4>
        <span class="s9-aw-sealwrap">${S9.awSeal(a)}</span>
      </div>
      <p class="s9-aw-name" id="aw-name-${a.no}">${escText(a.full)}</p>
      <p class="s9-aw-rule">${escText(a.rule)}</p>
    </div>
    <div class="s9-aw-count" role="group" aria-label="${escText(a.a11y)}">
      <span class="s9-aw-count-label s9-mono">COUNT · 门槛</span>
      <div class="s9-aw-count-value${a.value === '规定' ? ' is-quota' : ''}"><b class="s9-mono">${escText(a.value)}</b>${a.plus ? '<i class="s9-mono">+</i>' : ''}</div>
      <span class="s9-aw-count-unit">${escText(a.unit)}</span>
      <span class="s9-aw-count-obj">${escText(a.object)}</span>
      <span class="s9-aw-count-sub">${escText(a.note)}</span>
    </div>
  </div>
</article>`;

S9.awPlacard = () => {
  const rows = S9.AW_ISSUERS.map((i) => {
    const blocks = Array.from({ length: i.count }, () => '<i aria-hidden="true"></i>').join('');
    return `<div class="s9-aw-issuer-row" data-tone="${i.tone}">
      <span class="s9-aw-issuer-name">${escText(i.name)}</span>
      <span class="s9-aw-issuer-bar" aria-hidden="true">${blocks}</span>
      <b class="s9-mono">${i.count}</b>
      <span class="s9-aw-issuer-list s9-mono">${i.awards.map(escText).join(' · ')}</span>
    </div>`;
  }).join('');
  return `<aside class="s9-aw-placard" data-tone="violet" aria-label="登记卡：颁发机构、颜色与门槛读法">
    <div class="s9-aw-placard-head"><span class="s9-mono">REGISTRY · 登记卡</span><span class="s9-mono">4 ISSUERS</span></div>
    <h4>谁颁发 / WHO ISSUES</h4>
    <div class="s9-aw-issuers">${rows}</div>
    <p class="s9-aw-placard-note">颜色只标颁发机构，不表示难度或先后；门槛与对象摘词见每张证书右栏。</p>
    <div class="s9-aw-placard-foot s9-mono">SOURCE · ham_web_core::awards::AWARDS · 7 × 4</div>
  </aside>`;
};

S9.awObject = (a, glyph) => `<article class="s9-aw-obj" data-tone="${a.tone}" aria-labelledby="aw-obj-${a.no}">
  <div class="s9-aw-obj-top">
    <span class="s9-aw-obj-glyphwrap">${S9.awGlyph(glyph)}</span>
    <span class="s9-aw-obj-no s9-mono" aria-hidden="true">${a.no}</span>
  </div>
  <h4 class="s9-aw-obj-name" id="aw-obj-${a.no}">${escText(a.object)}</h4>
  <p class="s9-aw-obj-award s9-mono"><b>${escText(a.abbr)}</b> · ${escText(a.issuer)}</p>
  <div class="s9-aw-obj-target" role="group" aria-label="${escText(a.a11y)}">
    <b class="s9-mono">${escText(a.value)}</b>${a.plus ? '<i class="s9-mono">+</i>' : ''}<span>${escText(a.unit)}</span>
  </div>
  <p class="s9-aw-obj-note">${escText(a.note)}</p>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_awards = () => {
  const C = S9.AW_COUNT;
  const T = S9.AW_TEXT;
  const contract = S9.routeDataContract('/awards', 'operating');
  const dxcc = S9.AW_AWARDS[0];

  /* ---------- 页头：身份 + 奖状样本 ---------- */
  const specimen = `<div class="s9-aw-specimen" data-tone="accent" role="img" aria-label="奖状样本示意：DXCC，颁发机构 ARRL；基本规则为与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。样本取自第 01 张，不写呼号、日期、成绩或证书编号。">
    <div class="s9-aw-specimen-head"><span class="s9-mono">CERTIFICATE · 样本</span><span class="s9-mono">NO. 01 / 07</span></div>
    <div class="s9-aw-specimen-main">
      <div class="s9-aw-specimen-abbr s9-mono">DXCC</div>
      <span class="s9-aw-specimen-seal">${S9.awSeal(dxcc, '-specimen')}</span>
    </div>
    <p class="s9-aw-specimen-name">${escText(dxcc.full)}</p>
    <p class="s9-aw-specimen-rule">${escText(dxcc.rule)}</p>
    <div class="s9-aw-specimen-chips"><span>100 个以上实体</span><span>按波段 / 模式细分</span></div>
    <div class="s9-aw-specimen-foot"><span class="s9-mono">ISSUER · ARRL</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
  </div>`;

  const head = `<div class="s9-aw-head" ${S9.attrI(1)}>
    <div class="s9-aw-head-main">
      <span class="s9-aw-kicker s9-mono">${T.kicker}</span>
      <div class="s9-aw-title-row">
        <h2 class="s9-h s9-aw-title">${T.title}</h2>
        <span class="s9-aw-title-en s9-mono">${T.en}</span>
        <span class="s9-aw-head-count s9-mono">${C.awards} 张奖状 · ${C.issuers} 家机构 · ${C.objects} 类对象 · ${C.segments} 段原文</span>
      </div>
      <p class="s9-aw-sub">${escText(T.sub)}</p>
      <p class="s9-aw-intro">只读速查：先读一张奖状的四个字段（简称 / 全称 / 颁发机构 / 基本规则），再按钢印认机构，最后按计数对象与门槛横向对照。本页不读日志、不算个人进度、不写存储；页尾自测 3 题与相关主题 3 条由路由外壳追加。</p>
      <div class="s9-aw-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-aw-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>读奖状</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>认机构</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">03</b>数对象</span>
      </div>
      <div class="s9-aw-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · LOG', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-aw-bound"><span class="s9-mono">SCOPE</span>本页只解释 7 张主要国际奖状与基本规则；个人 DXCC / WAZ 进度在 /log 与 /progress，稀有实体清单在 /most-wanted，海岛通联在 /iota。</p>
    </div>
    <div class="s9-aw-head-side">${specimen}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-aw-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('aw', String(C.awards).padStart(2, '0'), '张', '奖状', 'DXCC → WPX', 'accent')}
    ${F.readoutCard('aw', String(C.issuers).padStart(2, '0'), '家', '颁发机构', 'ARRL / CQ / IARU / RSGB', 'gold')}
    ${F.readoutCard('aw', String(C.objects).padStart(2, '0'), '类', '计数对象', '实体 → 前缀', 'green')}
    ${F.readoutCard('aw', String(C.segments).padStart(2, '0'), '段', '原文', '7 × 4 · 25 唯一', 'violet')}
  </div>`;

  /* ---------- 01 奖状墙 ---------- */
  const wall = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="aw-wall-h">主要国际奖状：DXCC、WAZ、WAS、WAC、IOTA、VUCC 与 WPX 共 7 张</h3>
    <p class="s9-aw-intro-p">每一张奖状是一份证书：左侧是简称、全称与基本规则，右侧读数只摘原句里的计数对象与门槛。颜色与钢印只标颁发机构；DXCC、WAS、VUCC 同属 ARRL，WAZ、WPX 同属 CQ 杂志。</p>
    <div class="s9-aw-wall">${S9.AW_AWARDS.map(S9.awCard).join('')}${S9.awPlacard()}</div>
    <div class="s9-aw-foot">${F.note(`${C.awards} 张奖状 × 4 字段逐字照录 ham_web_core::awards::AWARDS；钢印、机构颜色、计数对象与门槛是呈现派生，原文整句仍在每张卡里。「规定数量」不补具体数字，不同对象的门槛不可直接比大小。`)}</div>
  `, { className: 's9-aw-wall-panel', attrs: `aria-labelledby="aw-wall-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.wall, `${C.awards} 张 · ${C.issuers} 家机构 · core 原序 · 原文照录`) })}`;

  /* ---------- 02 计数对象索引 ---------- */
  const glyphs = ['entity', 'zone', 'state', 'continent', 'island', 'grid', 'prefix'];
  const index = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="aw-index-h">计数对象索引：7 张奖状各数一种对象</h3>
    <p class="s9-aw-intro-p">七张奖状各数一种对象：DXCC 数实体、WAZ 数 CQ 分区、WAS 数美国州、WAC 数大洲、IOTA 数海岛组、VUCC 数网格方块、WPX 数呼号前缀。对象不同，门槛不可直接比大小；「规定数量」按机构规定，本页不补数字。</p>
    <div class="s9-aw-index">${S9.AW_AWARDS.map((a, i) => S9.awObject(a, glyphs[i])).join('')}</div>
    <div class="s9-aw-foot">${F.note('对象名与门槛只从 core 原文摘词：实体 / 分区 / 州 / 大洲 / 海岛组 / 网格定位方块 / 呼号前缀；5 张写明数字（100 / 40 / 50 / 6 / 100，DXCC 为 100 个以上），IOTA 与 WPX 原文为「规定数量」。索引不新增可追踪进度、筛选或收藏。')}</div>
  `, { className: 's9-aw-index-panel', attrs: `aria-labelledby="aw-index-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.index, `${C.objects} 类对象 · ${C.numeric} 张写明数字 · ${C.quota} 张按机构规定`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="aw-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-aw-after-body">
      <div class="s9-aw-after-cell">
        <div class="s9-aw-after-head"><span class="s9-aw-after-no s9-mono" aria-hidden="true">01</span><span class="s9-aw-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-aw-after-figure"><span class="s9-aw-after-num s9-mono">${C.quiz}</span><span class="s9-aw-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /awards → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-aw-after-cell">
        <div class="s9-aw-after-head"><span class="s9-aw-after-no s9-mono" aria-hidden="true">02</span><span class="s9-aw-after-flag s9-mono">静态登记</span></div>
        <div class="s9-aw-after-figure"><span class="s9-aw-after-num s9-mono">${C.related}</span><span class="s9-aw-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-aw-after-topics">${S9.AW_RELATED.map(x => F.tag(escText(x.label))).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记：DXCC 稀有度 / IOTA 海岛通联 / DX 技巧。跳转后离开本页，本板只标位置与顺序。</p>
      </div>
      <div class="s9-aw-after-cell">
        <div class="s9-aw-after-head"><span class="s9-aw-after-no s9-mono" aria-hidden="true">03</span><span class="s9-aw-after-flag s9-mono">未挂载</span></div>
        <div class="s9-aw-after-figure"><span class="s9-aw-after-num s9-mono">—</span><span class="s9-aw-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">AwardsPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-aw-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-aw-after', attrs: `aria-labelledby="aw-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['7 张奖状', '7 张证书逐字显示：简称 / 全称 / 机构 / 规则', '单测钉住'],
    ['28 段原文', '7 × 4 全部上页；25 个唯一字符串', '原文照录'],
    ['4 家机构', 'ARRL 3 / CQ 杂志 2 / IARU 1 / RSGB 1', '派生'],
    ['7 类对象', '一奖一对象；对象名从原句摘词', '派生'],
    ['5 个数字门槛', '100 / 40 / 50 / 6 / 100（DXCC 为 100 个以上）', '派生'],
    ['2 条规定数量', 'IOTA / WPX；不补具体数字', '原文照录'],
    ['钢印与机构色', '4 种颜色只编码机构；钢印为装饰', '呈现派生'],
    ['证书样本', '取自第 01 张 DXCC；不写呼号 / 日期 / 成绩', '示意样本'],
    ['页尾自测', '/awards → 操作，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['站内搜索', `${C.search} 条：一条奖状一条`, '外壳能力'],
    ['译文缺失', 'en / es 缺译回退中文；机构缩写按原文', '译文层'],
    ['窄屏', '单列重排，证书与索引按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：7 张奖状是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-aw-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；相关主题已登记，稳定为 3 条。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-aw-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-aw-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-aw-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-aw-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 证书样本；4 项读数一行；01 奖状墙两列（7 张 + 登记卡）；02 计数索引 7 列（1025–1200 为 4 列）；03 页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，样本整宽且 ≤ 460px；读数仍 4 格；01 奖状墙 ≥901 两列、≤900 单列；02 索引 3–4 列；03 页尾 ≥901 三格、≤900 单列。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 每张证书纵排（读数移到规则下）；02 索引 2 列；03 页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 7 张证书与 7 类对象；钢印与样本按容器缩放，长句换行不截断，不横向滚。')}
    </div>
    <div class="s9-aw-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-aw-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-aw-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('奖状条目'), `${C.awards} 条 × 4 字段：简称 / 全称 / 颁发机构 / 基本规则（逐字）`, 'ham_web_core::awards::AWARDS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '主要国际奖状（原页唯一区块标题）', 'log.major-international-awards', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.awards} 张 · ${C.issuers} 家 · ${C.objects} 类 · ${C.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('颁发机构分组'), `ARRL 3 / CQ 杂志 2 / IARU 1 / RSGB 1`, '按 AWARDS 第三列计数派生', F.badge('派生')],
          [F.mono('计数对象'), '实体 / 分区 / 州 / 大洲 / 海岛组 / 网格定位方块 / 呼号前缀', '从 AWARDS 第四列摘词 · 一奖一对象', F.badge('呈现派生')],
          [F.mono('门槛读数'), '100 个以上 / 40 / 50 / 6 / 规定数量 / 100 / 规定数量', '从 AWARDS 第四列摘词；规定数量不补数字', F.badge('呈现派生')],
          [F.mono('钢印与机构色'), 'ARRL / CQ 杂志 / IARU / RSGB 四色 + 中心奖状缩写', '本页按第三列编码；钢印为装饰', F.badge('示意样本')],
          [F.mono('证书样本'), 'DXCC 一张，含 100+ 实体与按波段 / 模式细分', '取自第 01 张；不写呼号 / 日期 / 成绩', F.badge('示意样本')],
          [F.mono('页尾自测'), `/awards → 操作，A 类题库抽 3 题（可为空）`, 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${C.related} 条：DXCC 稀有度 · IOTA 海岛通联 · DX 技巧`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('溯源'), '无', 'AwardsPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), `${C.search} 条：一条奖状一条（简称 + 全称 · 机构 · 规则）`, 'core::search::quads', F.badge('外壳能力')],
          [F.mono('多语言'), `标题 / 副标题 / 区块标题走 t()；${C.translated} 条词库经 kt_tracked 挂知识库词典`, 'data/knowledge-i18n/{en,es}/awards.json', F.badge('译文层')],
          [F.mono('空态策略'), `常量恒非空（awards_data_populated 断言：≥ 6 条且四字段非空）；题库无候选时自测整块不出现`, 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '个人进度 /log 与 /progress；稀有度 /most-wanted；海岛 /iota', '本页不引用日志或进度读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.awards} × 4；${C.unique} 个唯一字符串（ARRL ×3、CQ 杂志 ×2）。钢印、机构色、对象 / 门槛摘词、计数索引与证书样本都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-aw-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 表格卡的第一块', '页头 + **奖状样本** + 4 项读数 + 三步读法；先看到一张证书的四个字段'],
    ['结构', '主要国际奖状表 / 自测 / 相关主题三卡平铺', '**奖状墙 → 计数索引 → 页尾**；把 7 行表格重排成 7 张证书 + 1 张登记卡'],
    ['呈现', '4 列表格：简称 / 全称 / 机构 / 规则，规则挤在末列', '**每张证书**：编号 / 钢印 / 简称 / 全称 / 规则 + 门槛读数；规则回到正文'],
    ['机构', '机构只是表格第三列的缩写', '**机构色 + 钢印 + 登记卡**：ARRL 3 / CQ 杂志 2 / IARU 1 / RSGB 1'],
    ['门槛', '数字埋在规则句子里', '**右栏读数 + 02 计数索引**：100 个以上 / 40 / 50 / 6 / 规定 / 100 / 规定'],
    ['对象', '读者要自己从规则里概括「数什么」', '**7 类计数对象**：实体 / 分区 / 州 / 大洲 / 海岛组 / 网格方块 / 前缀'],
    ['页尾', '自测与相关主题直接接在表格后', '**03 页尾三格**：自测 3 / 相关 3 / 溯源缺席，位置与行为不变'],
    ['手机', '表格 720px 横向滚动；长页滚过表格才见自测', '证书单列、索引 2 列；长句换行，不横向滚；原文不截断'],
    ['能力', '7 行 × 4 列静态表', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 进度 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-aw-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-awards-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-aw-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 9 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-aw-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 证书样本 + 读法）→ 4 项读数 → 01 奖状墙 → 02 计数索引 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.awards} 张奖状 × 4 字段 + 4 家机构分组 + 7 类计数对象 + 证书样张与 7 枚钢印；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 进度 / 存储。`],
          ['相邻页面', '/log 与 /progress 的个人奖状进度；/most-wanted DXCC 稀有度；/iota 海岛通联；/dx DX 技巧。本页只做静态速查。'],
          ['覆盖路由', '/awards · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-aw-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · AWARD REGISTRY', 'operating 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-aw-page">
    ${head}
    ${readout}
    ${wall}
    ${index}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
