/* S9 CONSOLE · s9/src/pages/pg_community.js · 火腿社区（/community）页面级板
   功能基线：crates/app/src/pages/community.rs
   + crates/core/src/community.rs::{COMMUNITY_CATEGORIES（3 类）, COMMUNITY_LINKS（7 条 × 4 字段：
     名称 / 类别 / 简介 / 主页地址）}
   + data/knowledge-i18n/{en,es}/community.json（15 键，其中 3 键是测试消息）。
   路由外壳：/community 没有自测（不在 topic_quiz::TOPIC_TOPS），
   有 4 条相关主题（core::related::RELATED），未挂 ProvenanceNote。
   版面：页头（身份 + 社区配线盘）→ 01 范围（原文一段 + 3 条边界）
        → 02 频道索引（3 个频道、7 个外链出口）→ 03 页尾（自测 / 相关 / 溯源）
        → 状态 / 版式 / 契约 / 改版 / 族级。
   7 条外链、3 个类别与全部文案都是 core 的逐字快照；域名、01–07 编号、配线盘短名、
   频道色与计数只服务扫读，原文整句仍每条都在。
   页面本身没有输入、筛选、判分、详情、收藏、登录、存储或请求；唯一动作是点外链离开本站。
   真实口径与差异见 docs/design/modern/s9-community-page-redesign.md。 */

/* crates/core/src/community.rs::COMMUNITY_CATEGORIES（3 类，顺序照录）。
   en 与 tone 只服务版式：en 是频道英文名，tone 只编码类别。 */
S9.COMM_CATEGORIES = [
  { name: '中文社区', en: 'CHINESE COMMUNITIES', tone: 'accent' },
  { name: '国际论坛', en: 'INTERNATIONAL FORUMS', tone: 'blue' },
  { name: '问答与评测', en: 'Q&A / REVIEWS', tone: 'gold' },
];

/* crates/core/src/community.rs::COMMUNITY_LINKS（7 条，四字段逐字照录，顺序即数组顺序）。
   short 只服务页头配线盘；全名、简介与主页地址仍在 02 的出口行里。 */
S9.COMM_LINKS = [
  {
    name: '哈罗CQ火腿社区',
    category: '中文社区',
    desc: '国内规模最大的业余无线电论坛，器材、天线、通联与考试讨论一应俱全。',
    url: 'https://www.hellocq.net/',
    short: 'CQ',
  },
  {
    name: '中国无线电协会业余无线电分会（CRAC）',
    category: '中文社区',
    desc: '官方机构，考试报名、操作证与电台执照政策的权威发布渠道。',
    url: 'https://www.crac.org.cn/',
    short: 'CRAC',
  },
  {
    name: 'QRZ.com',
    category: '国际论坛',
    desc: '全球呼号数据库与论坛，火腿世界的「黄页」与日常交流地。',
    url: 'https://www.qrz.com/',
    short: 'QRZ',
  },
  {
    name: 'eHam.net',
    category: '国际论坛',
    desc: '老牌论坛与设备评测库，选购收发信机前先看真实用户评价。',
    url: 'https://www.eham.net/',
    short: 'EHAM',
  },
  {
    name: 'Reddit r/amateurradio',
    category: '国际论坛',
    desc: '英文社区，全球火腿的日常讨论、晒台与求助。',
    url: 'https://www.reddit.com/r/amateurradio/',
    short: 'R/AR',
  },
  {
    name: 'DX Summit',
    category: '国际论坛',
    desc: '实时 DX 热点社区，配合本站「DX 实时热点」页使用。',
    url: 'https://www.dxsummit.fi/',
    short: 'DXS',
  },
  {
    name: 'Ham Radio Stack Exchange',
    category: '问答与评测',
    desc: '结构化问答社区，技术问题最可能找到准确、被验证过的答案。',
    url: 'https://ham.stackexchange.com/',
    short: 'HSE',
  },
];

/* core::related::RELATED['/community']（4 条，顺序照录）。 */
S9.COMM_RELATED = [
  { label: '通联实务', board: 'pg_operating' },
  { label: '设备评测与选购', board: 'pg_gear' },
  { label: '开源项目与 DIY', board: 'pg_open_source' },
  { label: '新手入门', board: 'pg_beginner' },
];

/* 域名从 URL 摘出：只服务扫读，不是 core 字段；取不到时返回空串，绝不补假域名。 */
S9.commDomain = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

S9.commNo = (n) => String(n).padStart(2, '0');

/* 03 段的自测 / 相关 / 溯源口径：与产品路由外壳一一对应。 */
S9.COMM_SHELL = {
  quiz: 0,
  related: S9.COMM_RELATED.length,
  provenance: false,
};

S9.COMM_COUNT = {
  links: S9.COMM_LINKS.length,
  categories: S9.COMM_CATEGORIES.length,
  zh: S9.COMM_LINKS.filter(l => l.category === '中文社区').length,
  intl: S9.COMM_LINKS.filter(l => l.category === '国际论坛').length,
  qa: S9.COMM_LINKS.filter(l => l.category === '问答与评测').length,
  domains: new Set(S9.COMM_LINKS.map(l => S9.commDomain(l.url))).size,
  external: S9.COMM_LINKS.filter(l => /^https:\/\//.test(l.url)).length,
  related: S9.COMM_RELATED.length,
  quiz: S9.COMM_SHELL.quiz,
  search: S9.COMM_LINKS.length,
};

/* 频道内条目：按 core 数组顺序取，不排序、不按人气或字母重排。 */
S9.commChannel = (category) => S9.COMM_LINKS.filter(l => l.category === category);

/* 出口行：整行是一个外链，编号 / 短名只做扫读，名称与简介仍是原文。 */
S9.commRow = (link, index) => {
  const domain = S9.commDomain(link.url);
  const aria = `打开${link.name}（外部站点，新窗口）`;
  return `<li class="s9-comm-row-item">
    <a class="s9-comm-row" href="${escText(link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escText(aria)}">
      <span class="s9-comm-row-no s9-mono" aria-hidden="true">${S9.commNo(index + 1)}</span>
      <span class="s9-comm-row-main">
        <span class="s9-comm-row-title">
          <b>${escText(link.name)}</b>
          <span class="s9-comm-row-ext s9-mono" aria-hidden="true">EXTERNAL</span>
        </span>
        <span class="s9-comm-row-desc">${escText(link.desc)}</span>
      </span>
      <span class="s9-comm-row-meta">
        <span class="s9-comm-row-domain s9-mono">${escText(domain)}</span>
        <span class="s9-comm-row-arrow" aria-hidden="true">${F.iconSvg('external', { className: 's9-comm-row-ico' })}</span>
      </span>
    </a>
  </li>`;
};

S9.B.pg_community = () => {
  const C = S9.COMM_COUNT;
  const contract = S9.routeDataContract('/community', 'advanced');

  const toneOf = (category) => (S9.COMM_CATEGORIES.find(c => c.name === category) || S9.COMM_CATEGORIES[0]).tone;

  /* ---------- 页头：身份 + 社区配线盘 ---------- */
  const channelLine = (cat, index) => {
    const rows = S9.commChannel(cat.name);
    const jacks = rows.map(() => '<i class="s9-comm-jack" aria-hidden="true"></i>').join('');
    return `<div class="s9-comm-bay-ch" data-tone="${cat.tone}">
      <span class="s9-comm-bay-ch-no s9-mono" aria-hidden="true">CH ${S9.commNo(index + 1)}</span>
      <span class="s9-comm-bay-ch-name">${escText(cat.name)}</span>
      <span class="s9-comm-bay-jacks" aria-hidden="true">${jacks}</span>
      <span class="s9-comm-bay-ch-count s9-mono">${rows.length}</span>
    </div>`;
  };

  const port = (link, index) => `<span class="s9-comm-bay-port" data-tone="${toneOf(link.category)}" aria-hidden="true">
    <i class="s9-comm-jack"></i>
    <b class="s9-mono">${S9.commNo(index + 1)}</b>
    <em>${escText(link.short)}</em>
  </span>`;

  const bay = `<aside class="s9-comm-bay" aria-label="社区配线盘示意：${C.links} 个外链出口分 ${C.categories} 个频道，不表示在线状态">
    <div class="s9-comm-bay-head">
      <span class="s9-comm-bay-kicker s9-mono">PATCH BAY</span>
      <span class="s9-comm-bay-count s9-mono">${C.links} OUT · ${C.categories} CH</span>
    </div>
    <div class="s9-comm-bay-channels">${S9.COMM_CATEGORIES.map(channelLine).join('')}</div>
    <div class="s9-comm-bay-ports">${S9.COMM_LINKS.map(port).join('')}</div>
    <div class="s9-comm-bay-foot s9-mono">
      <span>EXTERNAL ONLY</span>
      <span>0 本地写入</span>
    </div>
    <p class="s9-comm-bay-note">配线盘只画 ${C.links} 个出口与 ${C.categories} 个频道；不表示在线状态、人气或推荐顺序。短名只服务配线盘，全名与简介见 02。</p>
  </aside>`;

  const head = `<div class="s9-comm-head" ${S9.attrI(1)}>
    <div class="s9-comm-head-main">
      <span class="s9-comm-kicker s9-mono">ADVANCED / COMMUNITY PATCH BAY</span>
      <div class="s9-comm-title-row">
        <h2 class="s9-h s9-comm-title">火腿社区</h2>
        <span class="s9-comm-title-en s9-mono">COMMUNITY DIRECTORY</span>
        <span class="s9-comm-head-count s9-mono">
          <span>${C.links} 个站点<i>·</i></span>
          <span>${C.categories} 个频道<i>·</i></span>
          <span>${C.zh} 中文<i>·</i></span>
          <span>${C.intl} 国际<i>·</i></span>
          <span>${C.qa} 问答</span>
        </span>
      </div>
      <p class="s9-comm-sub">国内外业余无线电论坛与问答 · 外链直达</p>
      <p class="s9-comm-intro">本站暂未自建论坛：把 ${C.links} 个活跃社区按 ${C.categories} 类接进一只配线盘，点名称直达站点主页；学习进度与通联日志只留在本机。</p>
      <div class="s9-comm-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-comm-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>读范围</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>选频道</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">03</b>出站</span>
      </div>
      <div class="s9-comm-tags">
        ${F.tag('STATIC · 编译期')}
        ${F.tag('SIG · READ', { tone: 'blue' })}
        <span class="s9-comm-tag-opt">${F.tag('EXTERNAL · 新窗口')}</span>
        <span class="s9-comm-tag-opt">${F.tag('NO LOGIN · 本页无登录')}</span>
      </div>
      <p class="s9-comm-bound"><span class="s9-mono">SCOPE</span>社区内容归各站点；本页只登记名称、类别、简介与主页地址，不镜像帖子、不代注册、也不统计点击。</p>
    </div>
    <div class="s9-comm-head-side">${bay}</div>
  </div>`;

  /* ---------- 01 范围 ---------- */
  const boundaries = [
    {
      no: '01',
      en: 'ON SITE',
      tone: 'accent',
      title: '题库 · 知识 · 工具',
      text: '目前以这三类内容为主，暂未自建论坛。',
    },
    {
      no: '02',
      en: 'OFF SITE',
      tone: 'blue',
      title: '论坛 · 问答 · 评测',
      text: `7 个站点按中文社区、国际论坛、问答与评测三类接出，内容归各站点。`,
    },
    {
      no: '03',
      en: 'LOCAL',
      tone: 'gold',
      title: '学习进度 · 通联日志',
      text: '只保存在浏览器本地，不会离开你的设备。',
    },
  ];

  const scope = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="comm-scope-h">关于本站社区：原文一段与三条边界</h3>
    <div class="s9-comm-scope-body">
      <blockquote class="s9-comm-quote">
        <span class="s9-comm-quote-mark" aria-hidden="true">“</span>
        <p>本站目前以题库、知识与工具为主，暂未自建论坛。这里聚合了国内外活跃的火腿社区，点击即可直达；你的学习进度、通联日志等个人数据只保存在浏览器本地，不会离开你的设备。</p>
        <footer>关于本站社区</footer>
      </blockquote>
      <div class="s9-comm-boundaries">
        ${boundaries.map(b => `<div class="s9-comm-boundary" data-tone="${b.tone}">
          <div class="s9-comm-boundary-head">
            <span class="s9-comm-boundary-no s9-mono" aria-hidden="true">${b.no}</span>
            <span class="s9-comm-boundary-en s9-mono">${b.en}</span>
          </div>
          <h4>${escText(b.title)}</h4>
          <p>${escText(b.text)}</p>
        </div>`).join('')}
      </div>
    </div>
    <div class="s9-comm-scope-foot">${F.note('三条边界只从原文一段里拆出，不新增承诺：本站不自建论坛、外链直达各站点、个人数据留在本机。本页不写访问记录，也不写访问计数。')}</div>
  `, { className: 's9-comm-scope', attrs: `aria-labelledby="comm-scope-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 范围 / SCOPE', '原文一段 · 3 条边界 · 本页不自建论坛') })}`;

  /* ---------- 02 频道索引 ---------- */
  const channel = (cat, index) => {
    const rows = S9.commChannel(cat.name);
    const start = S9.COMM_LINKS.findIndex(l => l.category === cat.name);
    const jacks = rows.map(() => '<i class="s9-comm-jack" aria-hidden="true"></i>').join('');
    const id = `comm-ch-${index + 1}`;
    return `<article class="s9-comm-channel" data-tone="${cat.tone}" aria-labelledby="${id}">
      <header class="s9-comm-ch-head">
        <div class="s9-comm-ch-main">
          <span class="s9-comm-ch-no s9-mono" aria-hidden="true">CH ${S9.commNo(index + 1)}</span>
          <h3 class="s9-comm-ch-name" id="${id}">${escText(cat.name)}</h3>
          <span class="s9-comm-ch-en s9-mono">${escText(cat.en)}</span>
        </div>
        <div class="s9-comm-ch-meta">
          <span class="s9-comm-ch-jacks" aria-hidden="true">${jacks}</span>
          <span class="s9-comm-ch-count s9-mono">${rows.length} 个入口</span>
        </div>
      </header>
      <ol class="s9-comm-rows">${rows.map((l, i) => S9.commRow(l, start + i)).join('')}</ol>
    </article>`;
  };

  const index = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="comm-index-h">社区索引：中文社区、国际论坛、问答与评测</h3>
    <div class="s9-comm-index-head">
      <p class="s9-comm-index-kicker">社区索引</p>
      <p class="s9-comm-index-intro">按类别整理，点击名称跳转对应站点（外部链接）。</p>
    </div>
    <div class="s9-comm-channels">${S9.COMM_CATEGORIES.map(channel).join('')}</div>
    <div class="s9-comm-index-foot">
      ${F.note('7 个站点的主页地址逐字来自 core；域名从 URL 摘出，只服务扫读。')}
      ${F.note('顺序即 core 数组顺序：中文社区 2 → 国际论坛 4 → 问答与评测 1；类别内照录，不按人气、字母或推荐重排。')}
      ${F.note('全部外链在新窗口打开（target=_blank + rel=noopener noreferrer）；本站不镜像内容、不代注册、不统计点击。')}
    </div>
  `, { className: 's9-comm-index', attrs: `aria-labelledby="comm-index-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 频道索引 / CHANNEL INDEX', `${C.links} 个入口 · ${C.categories} 个频道 · 全部外链`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="comm-after-h">页尾：自测未登记、相关主题四条与溯源缺席</h3>
    <div class="s9-comm-after-body">
      <div class="s9-comm-after-cell" data-tone="blue">
        <div class="s9-comm-after-head">
          <span class="s9-comm-after-no s9-mono" aria-hidden="true">01</span>
          <span class="s9-comm-after-flag s9-mono">未登记</span>
        </div>
        <div class="s9-comm-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/community 不在 topic_quiz::TOPIC_TOPS 的映射表里，TopicQuiz 整块不出现；这不是空态错误，也不是候选不足。</p>
      </div>
      <div class="s9-comm-after-cell" data-tone="gold">
        <div class="s9-comm-after-head">
          <span class="s9-comm-after-no s9-mono" aria-hidden="true">02</span>
          <span class="s9-comm-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-comm-after-figure"><b class="s9-mono">${C.related}</b><span class="s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-comm-after-links">
          ${S9.COMM_RELATED.map(x => `<a class="s9-comm-topic" href="#/${escText(x.board)}" data-act="go" data-board="${escText(x.board)}">${escText(x.label)}</a>`).join('')}
        </div>
        <p class="s9-note">四条由 core::related::RELATED 登记：通联实务 / 设备评测与选购 / 开源项目与 DIY / 新手入门；点击后离开本页。</p>
      </div>
      <div class="s9-comm-after-cell" data-tone="accent">
        <div class="s9-comm-after-head">
          <span class="s9-comm-after-no s9-mono" aria-hidden="true">03</span>
          <span class="s9-comm-after-flag s9-mono">未挂载</span>
        </div>
        <div class="s9-comm-after-figure"><b class="s9-mono">—</b><span class="s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">CommunityPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」，也没有站点级来源脚注。</p>
      </div>
    </div>
    <div class="s9-comm-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-comm-after', attrs: `aria-labelledby="comm-after-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 页尾 / AFTER', `路由外壳 · 自测 ${C.quiz} · 相关 ${C.related} · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['7 个外链', 'COMMUNITY_LINKS 逐条显示：名称 / 类别 / 简介 / 主页地址', '核心常量'],
    ['3 个频道', `中文社区 ${C.zh} / 国际论坛 ${C.intl} / 问答与评测 ${C.qa}；顺序即 core`, '派生'],
    ['全部外链', '7 条均 target=_blank + rel=noopener noreferrer', '原文照录'],
    ['0 站内账号', '本页不渲染登录、注册或发帖入口', '边界'],
    ['0 本地写入', '不读不写 localStorage；不写 URL', '边界'],
    ['0 请求', '7 条与 3 类都是编译期常量', '必须保持'],
    ['0 加载 / 错误', '不发请求，没有加载、错误或重试态', '必须保持'],
    ['0 空态', '常量恒非空（测试断言 ≥ 5 条、每个分类都有链接）', '空态不适用'],
    ['相关主题 4', '通联实务 / 设备评测与选购 / 开源项目与 DIY / 新手入门', '外壳'],
    ['自测 0', '/community 未登记 TOPIC_TOPS，整块不出现', '外壳'],
    ['站内搜索 7 + 1', '7 条外链（名称 + 类别 · 简介）+ 1 条页面入口', '外壳能力'],
    ['域名 7', '从 URL 摘 host；去掉 www', '派生'],
    ['译文缺失', 'en / es 缺译回退中文；QRZ / eHam / Reddit / DX Summit / HSE 名称原文保留', '译文层'],
    ['计数', `${C.links} / ${C.categories} / ${C.zh} / ${C.intl} / ${C.qa} / ${C.related} / ${C.quiz}`, '派生'],
    ['点击行为', '整行是外链；没有站内详情页、抽屉或二次确认', '边界'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('外壳') ? '' : 'accent')]);

  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误 / 空态：7 条外链与 3 个类别都是编译期常量，页面不发请求、不读存档。唯一会变化的是 en / es 缺译时回退中文，以及浏览器是否允许新窗口。', { tone: 'info' })}
      <div class="s9-comm-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('全部外链在新窗口打开；页面不写访问记录、不统计点击、不弹注册或登录窗口。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。')}
    `, { className: 's9-comm-states', attrs: `data-comm-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态外链索引 + 一个外壳页尾`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-comm-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-comm-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-comm-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-comm-layouts">
      ${layoutCard('桌面', '', '≥ 1101px', '页头左文右 360px 配线盘；01 左原文右三格边界；02 频道牌 + 出口行；03 三格页尾。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1100px', '页头纵排，配线盘整宽；01 纵排；02 行仍是三列；03 三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 边界三格纵排；02 频道头换行、出口行两列（编号 + 正文），域名落到正文下；03 单列。', 'mobile')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '7 条全部展开；配线盘 7 格改 4 + 3；长名称换行不截断；0 横向滚。', 'after')}
    </div>
    <div class="s9-comm-layouts-foot">${F.note('本页没有输入、筛选、排序控件或站内详情；「版式状态」只描述重排，不新增可操作能力。7 条外链在窄屏也不折叠、不换页。')}</div>
  `, { className: 's9-comm-layouts-panel', attrs: `data-comm-board-only="1"`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-comm-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '火腿社区 / 国内外业余无线电论坛与问答 · 外链直达', 'registry.rs · knowledge.json', F.badge('已登记', 'accent')],
          [F.mono('外链条目'), `${C.links} 条 × 4 字段：名称 / 类别 / 简介 / 主页地址（逐字）`, 'ham_web_core::community::COMMUNITY_LINKS', F.badge('静态数据', 'accent')],
          [F.mono('类别'), `${C.categories} 类与展示顺序：中文社区 / 国际论坛 / 问答与评测`, 'ham_web_core::community::COMMUNITY_CATEGORIES', F.badge('静态数据', 'accent')],
          [F.mono('排序'), '类别顺序 + 类别内数组顺序；不按人气 / 字母重排', 'core 常量', F.badge('必须保持')],
          [F.mono('外部链接'), `${C.external} 条 https；target=_blank + rel=noopener noreferrer`, 'COMMUNITY_LINKS.url + 页面属性', F.badge('原文照录')],
          [F.mono('域名'), `${C.domains} 条，从 URL 摘 host；取不到不补`, '呈现派生', F.badge('派生')],
          [F.mono('编号'), '01–07 连续；只服务扫读', '呈现派生', F.badge('派生')],
          [F.mono('短名'), '7 个（CQ / CRAC / QRZ / EHAM / R/AR / DXS / HSE），只服务配线盘', '呈现派生', F.badge('派生')],
          [F.mono('频道色'), 'accent / blue / gold 只编码类别，不表示推荐', '呈现派生', F.badge('派生')],
          [F.mono('页尾自测'), '0 题：/community 不在 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          [F.mono('相关主题'), `${C.related} 条：通联实务 / 设备评测与选购 / 开源项目与 DIY / 新手入门`, 'core::related::RELATED', F.badge('外壳')],
          [F.mono('站内搜索'), `${C.search} 条正文（一条外链一条：名称 + 类别 · 简介）+ 1 条路由入口`, 'core::search::quads + registry::MODULES', F.badge('外壳能力')],
          [F.mono('多语言'), '页面 6 键 + 知识库 15 键（含 3 条测试消息）', 'data/i18n/knowledge.json · data/knowledge-i18n/{en,es}/community.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（community::tests::links_populated_and_categorized：≥ 5 条、每个分类都有链接、URL 以 http 开头）；无加载 / 错误 / 空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；不统计点击', '页面只读静态常量', F.badge('只读')],
          [F.mono('页面签名'), 'Read · 无页级动作', 'crates/core/src/interaction.rs', F.badge('只读')],
          [F.mono('页尾溯源'), '本页未挂 ProvenanceNote，整块不出现', '页面组件', F.badge('不出现')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('配线盘、连续编号、域名、短名、频道色与计数都是呈现层：core 只有 7 条外链与 3 个类别；派生层不改写任何原文。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不显示浏览记录或点击统计。')}
  `, { className: 's9-comm-contract', attrs: `data-comm-board-only="1"`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 副标题，两行文字', '身份 + **社区配线盘（7 OUT · 3 CH）** + 5 项计数 + 读法 + 能力边界'],
    ['关于社区', '一张卡里一段文字', '**01 范围**：原文一段 + **3 条边界**（本站 / 站外 / 本地）'],
    ['索引', '一块大卡里 3 组、每行两个等高方框', '**02 频道索引**：3 个频道牌 + 7 条连续编号的出口行'],
    ['类别', '一行小标题', '**频道牌**：CH 01 / 英文名 / 插孔轨 / 计数；颜色只编码类别'],
    ['链接', '名称 + 简介 + 通用外链图标', '**整行外链**：名称 + 简介 + 域名 + 外链标记；均可聚焦、均含名称的 aria-label'],
    ['域名', '不可见', '**从 URL 摘出**，7 条都在行尾；取不到不补'],
    ['视觉身份', '通用知识页 + 外链卡', '**社区配线盘**：插孔、频道牌、端口短名、外链出口；不画在线状态或人气'],
    ['页尾', '直接以「相关主题」结束', '**03 页尾三格**：自测 0（未登记）/ 相关 4 / 溯源缺席'],
    ['手机', '两列挤压；长名称换行', '频道架单列，域名落到正文下；7 条全部展开，0 横向滚'],
    ['能力', '7 条外链 + 相关主题 4', '**一条不多**：无筛选 / 搜索框 / 收藏 / 登录 / 发帖 / 评分 / 点击统计 / 详情页'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-comm-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-community-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-comm-changed', attrs: `data-comm-board-only="1"`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-comm-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 配线盘）→ 01 范围 → 02 频道索引 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.links} 条外链 × 4 字段 + ${C.categories} 个类别 + ${C.related} 条相关主题 + 0 自测；无筛选 / 搜索框 / 排序 / 收藏 / 登录 / 发帖 / 评分 / 点击统计。`],
          ['相邻页面', '/operating 通联实务；/gear 设备评测与选购；/open-source 开源项目与 DIY；/beginner 新手入门。本页只做外链索引，不镜像社区内容。'],
          ['覆盖路由', '/community · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-comm-family', attrs: `data-comm-board-only="1"`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'advanced 族 · 静态外链索引') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-comm-page" data-route-board="pg_community" data-sig="read" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${scope}
    ${index}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
