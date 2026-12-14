/* S9 CONSOLE · s9/src/pages/pg_organizations.js · 国际组织与分区（/organizations）页面级板
   功能基线：crates/app/src/pages/organizations.rs
   + crates/core/src/organizations.rs::{ORGS（6 条 × 3 字段）, ZONES（3 条 × 2 字段）}
   + 路由外壳追加的「自测 3 题」（/organizations → 法规，A 类题库）与「相关主题」4 条。
   版面：页头（身份 + 世界登记卡读数 + 经纬网示意）
        → 01 组织名录（2 组：国际组织 / 国家协会，6 条）
        → 02 分区簿（CQ 40 / ITU 90 两张计数卡 + 中国所在分区条）
        → 页尾（自测 / 相关主题位置）
        → 版式状态 / 数据契约 / 改版对照 / 族级参考。
   6 条组织与 3 条分区概念都是 crates/core 的逐字快照；编号、分组、关键词、
   40 / 90 方格计数与中国条读数只服务扫读，原文整句仍每条都在。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-organizations-page-redesign.md。 */

/* crates/core/src/organizations.rs::ORGS（6 条，缩写 / 全称 / 职责逐字照录，顺序即条目顺序）。
   tier 与 tags 只从职责原文摘词：tier 把「联合国下属机构 / 代表全球」与「美国 / 日本 / 英国 / 中国」分开，
   不表示隶属、排名或优先级。 */
S9.ORG_REGISTER = [
  {
    no: '01',
    abbr: 'ITU',
    tier: 'global',
    full: '国际电信联盟（International Telecommunication Union）',
    role: '联合国下属机构，统一全球无线电频谱与呼号前缀分配。',
    tags: ['联合国', '频谱', '呼号前缀'],
  },
  {
    no: '02',
    abbr: 'IARU',
    tier: 'global',
    full: '国际业余无线电联盟（International Amateur Radio Union）',
    role: '代表全球业余无线电爱好者，协调国际事务与频段。',
    tags: ['全球', '国际事务', '频段'],
  },
  {
    no: '03',
    abbr: 'ARRL',
    tier: 'national',
    full: '美国业余无线电联盟（American Radio Relay League）',
    role: '美国最大业余组织，颁发 DXCC 等奖状、出版刊物。',
    tags: ['美国', 'DXCC 等奖状', '出版刊物'],
  },
  {
    no: '04',
    abbr: 'JARL',
    tier: 'national',
    full: '日本业余无线电联盟（Japan Amateur Radio League）',
    role: '日本业余组织，管理 JARL 奖状与活动。',
    tags: ['日本', 'JARL 奖状', '活动'],
  },
  {
    no: '05',
    abbr: 'RSGB',
    tier: 'national',
    full: '英国无线电协会（Radio Society of Great Britain）',
    role: '英国业余组织，颁发 IOTA 奖状。',
    tags: ['英国', 'IOTA 奖状'],
  },
  {
    no: '06',
    abbr: 'CRAC',
    tier: 'national',
    full: '中国无线电协会业余无线电分会（Chinese Radio Amateurs Club）',
    role: '中国业余无线电全国性组织，负责题库与考试相关工作。',
    tags: ['中国', '题库', '考试'],
  },
];

/* 两组只把 tier 显性化；组名与归级说明都从原文口径来，不是官方分级。 */
S9.ORG_GROUPS = [
  {
    key: 'global',
    en: 'INTERNATIONAL',
    name: '国际组织',
    tone: 'accent',
    note: '按原文「联合国下属机构 / 代表全球」归组',
  },
  {
    key: 'national',
    en: 'NATIONAL SOCIETIES',
    name: '国家协会',
    tone: 'blue',
    note: '按原文「美国 / 日本 / 英国 / 中国」归组',
  },
];

/* crates/core/src/organizations.rs::ZONES 前两条（术语 / 说明逐字照录）。
   count 与 en / tags 只取原文：40 / 90 来自句内数字，标签只摘原文词。 */
S9.ORG_ZONES = [
  {
    no: '01',
    name: 'CQ 分区',
    en: 'CQ ZONES',
    tone: 'accent',
    count: 40,
    cols: 20,
    desc: '全球划分为 40 个 CQ 分区，是 WAZ（Worked All Zones，全部 CQ 分区）奖状与竞赛的基础。',
    tags: ['WAZ 奖状', '竞赛'],
  },
  {
    no: '02',
    name: 'ITU 分区',
    en: 'ITU ZONES',
    tone: 'blue',
    count: 90,
    cols: 30,
    desc: '全球划分为 90 个 ITU 分区，用于呼号与频率协调。',
    tags: ['呼号', '频率协调'],
  },
];

/* ZONES 第三条：术语 / 说明逐字照录；两组读数只是把句中的范围拆开。 */
S9.ORG_CHINA = {
  name: '中国所在分区',
  en: 'ZONES COVERING CHINA',
  desc: '中国大陆主要位于 CQ 23、24 区，ITU 42–44 区。',
  read: [
    { system: 'CQ', value: '23 · 24' },
    { system: 'ITU', value: '42–44' },
  ],
};

/* core::related::RELATED['/organizations']（4 条，顺序照录）。 */
S9.ORG_RELATED = [
  { label: '法规与管理', path: '/regulations' },
  { label: '执照申办', path: '/license' },
  { label: '业余无线电历史', path: '/history' },
  { label: 'CQ / ITU 分区地图', path: '/zone-map' },
];

S9.ORG_COUNT = {
  orgs: S9.ORG_REGISTER.length,
  global: S9.ORG_REGISTER.filter(o => o.tier === 'global').length,
  national: S9.ORG_REGISTER.filter(o => o.tier === 'national').length,
  systems: S9.ORG_ZONES.length,
  zones: S9.ORG_ZONES.length + 1,
  quiz: 3,
  related: S9.ORG_RELATED.length,
};

/* 世界登记印记：只画球面经纬网，不含国界、城市或分区位置；
   「非地图」同时写在可见标签与 aria-label 里，避免被误读成 /zone-map。 */
S9.orgGlobe = () => `<div class="s9-org-globe-wrap" role="img" aria-label="世界登记示意：球面经纬网，不是分区地图，也不含国界">
  <svg class="s9-org-globe" viewBox="0 0 120 120" fill="none" aria-hidden="true" focusable="false">
    <circle class="s9-org-globe-ring" cx="60" cy="60" r="46"></circle>
    <ellipse class="s9-org-globe-line" cx="60" cy="60" rx="46" ry="18"></ellipse>
    <ellipse class="s9-org-globe-line" cx="60" cy="60" rx="22" ry="46"></ellipse>
    <ellipse class="s9-org-globe-line2" cx="60" cy="60" rx="38" ry="46"></ellipse>
    <path class="s9-org-globe-axis" d="M14 60h92M60 14v92"></path>
    <path class="s9-org-globe-line2" d="M22 34h76M22 86h76"></path>
    <circle class="s9-org-globe-dot" cx="60" cy="60" r="2.6"></circle>
    <path class="s9-org-globe-ticks" d="M60 6v6M60 108v6M6 60h6M108 60h6"></path>
  </svg>
  <span class="s9-org-globe-note">经纬网 · 非地图</span>
</div>`;

/* 一区一格：方块只表达数量（40 / 90 来自原文），不表达分区位置、面积或顺序。 */
S9.orgTally = (n, cols, label) => `<div class="s9-org-tally" data-cols="${cols}" role="img" aria-label="${escText(label)}">${
  Array.from({ length: n }, () => '<i></i>').join('')
}</div>`;

S9.orgRow = (o, tone) => `<div class="s9-org-row" data-tone="${tone}">
  <span class="s9-org-no s9-mono">${o.no}</span>
  <span class="s9-sr-only">缩写：</span>
  <span class="s9-org-seal"><b class="s9-mono">${escText(o.abbr)}</b></span>
  <div class="s9-org-main">
    <h4 class="s9-org-name">${escText(o.full)}</h4>
    <p class="s9-org-role">${escText(o.role)}</p>
  </div>
  <div class="s9-org-row-tags">${o.tags.map((tag, i) => `<span class="s9-org-kw${i === 0 ? ' s9-org-kw--scope' : ''}">${escText(tag)}</span>`).join('')}</div>
</div>`;

S9.B.pg_organizations = () => {
  const C = S9.ORG_COUNT;
  const contract = S9.routeDataContract('/organizations', 'advanced');

  /* ---------- 页头 ---------- */
  const readings = [
    [String(C.orgs), '组织'],
    [String(C.systems), '分区体系'],
    [String(C.zones), '分区条目'],
    [String(C.quiz), '自测题'],
  ];
  const head = `<div class="s9-org-head" ${S9.attrI(1)}>
    <div class="s9-org-head-main">
      <span class="s9-org-kicker s9-mono">ADVANCED / WORLD REGISTER</span>
      <div class="s9-org-title-row">
        <h2 class="s9-h s9-org-title">国际组织与分区</h2>
        <span class="s9-org-title-en s9-mono">ORGANISATIONS &amp; ZONES</span>
      </div>
      <p class="s9-org-sub">ITU · IARU · ARRL · CQ/ITU 分区</p>
      <p class="s9-org-scope">只做组织与分区速查：<span class="s9-org-nowrap">6 个主要组织</span>分别做什么，CQ / ITU 两套分区各有多少、<span class="s9-org-nowrap">中国落在哪几区</span>。</p>
      <p class="s9-org-scope s9-org-bound">分区地图 / 频率协调 / 法规 / 奖状分别属于 /zone-map、/coordination、/regulations、/awards；页尾自测与相关主题由路由外壳追加。</p>
      <div class="s9-org-tags">${F.tag('6 组织')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
    </div>
    <aside class="s9-org-card" aria-label="世界登记卡">
      <div class="s9-org-card-top">
        ${S9.orgGlobe()}
        <div class="s9-org-readout" role="list" aria-label="本页规模读数">
          ${readings.map(([value, label]) => `<div class="s9-org-readout-cell" role="listitem">
            <b class="s9-org-readout-value s9-mono">${value}</b>
            <span class="s9-org-readout-label">${label}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="s9-org-card-strip s9-mono" aria-label="两套分区与本页中国条目">
        <span>CQ 40</span><span>ITU 90</span><span>中国 CQ 23、24</span><span>中国 ITU 42–44</span>
      </div>
      <p class="s9-org-card-note">读数取 core 集合长度与条目数；本页不显示分区地图，也不查询呼号。</p>
    </aside>
  </div>`;

  /* ---------- 01 组织名录 ---------- */
  const groups = S9.ORG_GROUPS.map(group => {
    const rows = S9.ORG_REGISTER.filter(o => o.tier === group.key);
    return `<div class="s9-org-group" data-tone="${group.tone}">
      <div class="s9-org-group-head">
        <span class="s9-org-group-en s9-mono">${group.en}</span>
        <span class="s9-org-group-name">${escText(group.name)}</span>
        <span class="s9-org-group-count s9-mono">${rows.length} 条</span>
        <span class="s9-org-group-note">${escText(group.note)}</span>
      </div>
      ${rows.map(o => S9.orgRow(o, group.tone)).join('')}
    </div>`;
  }).join('');

  const register = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="org-register-h">组织名录：ITU、IARU、ARRL、JARL、RSGB、CRAC</h3>
    <div class="s9-org-groups">${groups}</div>
    <div class="s9-org-register-foot">${F.note(`${C.orgs} 条的缩写 / 全称 / 职责逐字取 crates/core；编号、两组归级与关键词只从原文摘词，不新增职能、隶属关系或优先级。`)}</div>
  `, { className: 's9-org-register', attrs: `aria-labelledby="org-register-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 组织名录 / ORGANISATION REGISTER', `${C.orgs} 条 · 2 组 · 原文照录`) })}`;

  /* ---------- 02 分区簿 ---------- */
  const systems = S9.ORG_ZONES.map(z => `<article class="s9-org-system" data-tone="${z.tone}">
    <div class="s9-org-system-head">
      <span class="s9-org-system-no s9-mono">${z.no} / ${pad(C.systems)}</span>
      <span class="s9-org-system-en s9-mono">${z.en}</span>
    </div>
    <div class="s9-org-system-main">
      <h4 class="s9-org-system-title">${escText(z.name)}</h4>
      <p class="s9-org-system-count"><b class="s9-mono">${z.count}</b><span>个分区</span></p>
      <p class="s9-org-system-desc">${escText(z.desc)}</p>
      <div class="s9-org-system-tags">${z.tags.map(tag => `<span class="s9-org-kw">${escText(tag)}</span>`).join('')}</div>
    </div>
    ${S9.orgTally(z.count, z.cols, `${z.name}计数示意：${z.count} 格，一格代表一个分区，不代表地理位置`)}
    <div class="s9-org-tally-legend s9-mono"><span>一区一格</span><span>计数示意 · 非地图</span></div>
  </article>`).join('');

  const china = `<article class="s9-org-cn" data-tone="gold">
    <div class="s9-org-cn-head">
      <span class="s9-org-cn-mark s9-mono" aria-hidden="true">中国</span>
      <div class="s9-org-cn-title">
        <span class="s9-org-cn-kicker s9-mono">03 / ${pad(C.zones)} · ${S9.ORG_CHINA.en}</span>
        <h4>${escText(S9.ORG_CHINA.name)}</h4>
      </div>
      <span class="s9-org-cn-flag s9-mono">原文摘录</span>
    </div>
    <p class="s9-org-cn-desc">${escText(S9.ORG_CHINA.desc)}</p>
    <div class="s9-org-cn-read" role="list" aria-label="中国所在分区读数">
      ${S9.ORG_CHINA.read.map(r => `<div class="s9-org-cn-read-cell" role="listitem">
        <span class="s9-mono">${r.system}</span>
        <b class="s9-mono">${escText(r.value)}</b>
        <i>区</i>
      </div>`).join('')}
    </div>
  </article>`;

  const zones = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="org-zones-h">分区概念：CQ 分区、ITU 分区、中国所在分区</h3>
    <div class="s9-org-systems">${systems}</div>
    ${china}
    <div class="s9-org-zones-foot">${F.note(`${C.zones} 条分区概念逐字取 crates/core；40 / 90 两个计数取自原文数字，一区一格只表达数量；中国条只照录原文范围，不展开省份、不画地图、不给分区边界。`)}</div>
  `, { className: 's9-org-zones', attrs: `aria-labelledby="org-zones-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 分区簿 / ZONE LEDGER', `${C.systems} 个体系 · ${C.zones} 条 · 原文照录`) })}`;

  /* ---------- 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="org-after-h">页尾：自测 3 题与相关主题</h3>
    <div class="s9-org-after-body">
      <div class="s9-org-after-cell" data-tone="blue">
        <div class="s9-org-after-head">
          <span class="s9-org-after-no s9-mono">01</span>
          <span class="s9-org-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-org-after-readout"><b class="s9-mono">${C.quiz}</b><span>题 · 从 A 类题库抽</span></div>
        <h4>自测 3 题</h4>
        <p>按 /organizations → 法规 抽取 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
        <div class="s9-org-after-tags">${F.tag('A 类题库', { tone: 'blue' })}${F.tag('即时判分', { tone: 'blue' })}${F.tag('换一组', { tone: 'blue' })}</div>
        <p class="s9-org-after-meta">题干由本地题库决定，实测抽到过分区号相关题，但不保证逐条讲本页组织；本板只标位置，不复制题干与选项。</p>
      </div>
      <div class="s9-org-after-cell" data-tone="gold">
        <div class="s9-org-after-head">
          <span class="s9-org-after-no s9-mono">02</span>
          <span class="s9-org-after-flag s9-mono">静态登记 · 可跳转</span>
        </div>
        <div class="s9-org-after-readout"><b class="s9-mono">${C.related}</b><span>条 · core 原序</span></div>
        <h4>相关主题</h4>
        <div class="s9-org-links">${S9.ORG_RELATED.map(r => `<span class="s9-org-link">
          <b>${escText(r.label)}</b><i class="s9-mono">${r.path}</i>
        </span>`).join('')}</div>
        <p>四条来自 core::related::RELATED，顺序照录；点击后离开本页。</p>
        <p class="s9-org-after-meta">相关主题是站内链接，不是本页的筛选或详情入口。</p>
      </div>
    </div>
    <div class="s9-org-after-foot">${F.note('两个页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源脚注，站点页脚由外壳承担，板内都不画。')}</div>
  `, { className: 's9-org-after', attrs: `aria-labelledby="org-after-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '外壳追加 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-org-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-org-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-org-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-org-layouts">
      ${layoutCard('桌面', '', '≥ 1101px', '页头左文右登记卡；01 名录 4 列（编号 / 印记 / 全称职责 / 关键词）；02 两张计数卡并排 + 中国条通栏；页尾两格并排。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1100px', '页头纵排，登记卡整宽；01 名录仍 4 列，关键词列收窄；02 计数卡保持并排；页尾两格并排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 名录行纵排，关键词落到职责下方；02 计数卡纵排，中国条读数两格；页尾两格纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳追加', '自测 3 题与相关主题由路由外壳追加；无候选时自测整块不出现，相关主题保持 4 条。', 'after')}
    </div>
    <div class="s9-org-layouts-foot">${F.note('本页是静态速查，没有输入、筛选、详情、排序或本地存储；「状态」只剩版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-org-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-org-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '国际组织与分区 / ITU · IARU · ARRL · CQ/ITU 分区', 'shell.organizations-zones · knowledge.itu-iaru-arrl-cq', F.badge('界面词典', 'accent')],
          [F.mono('组织名录'), `${C.orgs} 条 × 3 字段（缩写 / 全称 / 职责）`, 'ham_web_core::organizations::ORGS', F.badge('静态数据', 'accent')],
          [F.mono('分区条目'), `${C.zones} 条（术语 / 说明）`, 'ham_web_core::organizations::ZONES', F.badge('静态数据', 'accent')],
          [F.mono('分区计数'), '40 CQ / 90 ITU', 'ZONES[0] / ZONES[1] 原文数字', F.badge('派生摘录')],
          [F.mono('中国分区'), 'CQ 23、24 / ITU 42–44', 'ZONES[2] 原文', F.badge('静态数据', 'accent')],
          [F.mono('两组归级'), `${C.global} 国际组织 / ${C.national} 国家协会`, 'ORGS 职责原文摘词', F.badge('派生呈现')],
          [F.mono('关键词'), '每行 2–3 个（scope + 职责词）', 'ORGS 职责原文摘词', F.badge('派生呈现')],
          [F.mono('页尾自测'), `/organizations → 法规，A 类题库抽 3 题`, 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), `${C.related} 条：法规 / 执照 / 历史 / 分区地图`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '标题 / 副标题走界面词典；组织 / 分区走知识库词典', 'data/knowledge-i18n/{en,es}/organizations.json', F.badge('译文层')],
          [F.mono('站内搜索'), '页面入口 1 条 + 6 组织（三字段）+ 3 分区（两字段）', 'core::search', F.badge('外壳能力')],
          [F.mono('空态策略'), '常量恒非空；自测无候选时整块不出现', 'crates/core 常量 + 本地题库', F.badge('不适用 · 可空')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发业务请求', '页面只读静态常量', F.badge('只读')],
          [F.mono('页面签名'), 'Index · 无页级动作', 'crates/core/src/interaction.rs', F.badge('只读')],
          [F.mono('页尾溯源'), '本页未挂 ProvenanceNote，整块不出现', '页面组件', F.badge('不出现')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('两组归级、关键词、40 / 90 方格、中国条读数与登记卡读数都是呈现层：core 只有 6 条组织与 3 条分区原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不显示个人通联或奖状进度。')}
  `, { className: 's9-org-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', '编译期静态 · 本地题库') })}`;

  /* ---------- 改版对照 ---------- */
  const changedPanel = `${F.panel('', '', `
    <div class="s9-org-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(
        ['维度', '旧页', '新页'],
        [
          ['页头', '标题 + 副标题，两行文字', '身份 + 经纬网登记卡 + 6 / 2 / 3 / 3 读数 + 能力边界'],
          ['组织名录', '3 列 6 行表格（缩写 / 全称 / 职责）', '01 名录：2 组、01–06 编号、缩写印记、全称 + 职责、关键词'],
          ['分区概念', '2 列 3 条同权', '02 分区簿：CQ / ITU 两张计数卡 + 金边中国条'],
          ['分区计数', '藏在「40 / 90」句子里', '大方数字 + 一区一格计数（40 / 90 格）'],
          ['中国分区', '第三条与其它同权', '中国条 + CQ 23·24 / ITU 42–44 两组读数'],
          ['页尾', '两张 18px 卡，题库主导', '一块双格「页尾」：/organizations → 法规、A 类、可空、4 条相关'],
          ['移动', '表格横向滚动 / 两列挤压', '三档重排；名录行、计数卡、页尾纵排，0 横向溢出'],
          ['视觉身份', '通用知识页', '世界登记台：经纬网、缩写印记、一区一格、原文摘录条'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('改版只动呈现，不动数据：6 条组织与 3 条分区仍逐字照录，页尾仍由路由外壳追加，不新增搜索、筛选、收藏、进度或详情。')}
  `, { className: 's9-org-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-org-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 组织名录 → 02 分区簿 → 页尾位置 → 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.orgs} 条组织 + ${C.zones} 条分区 + ${C.quiz} 题自测 + ${C.related} 条相关；无筛选 / 详情 / 输入 / 判分 / 存储 / 进度。`],
          ['相邻页面', '/zone-map 是可交互分区地图；/coordination 讲频率协调；/regulations 讲法规；/license 讲执照；/history 讲历史；/awards 讲奖状。本页只做组织名录与分区概念速查。'],
          ['覆盖路由', '/organizations · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-org-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'advanced 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-org-page">
    ${head}
    ${register}
    ${zones}
    ${after}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
