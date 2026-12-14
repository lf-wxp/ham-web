(function () {
  const P = window.PRESS;
  const esc = (value) => String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const groupOf = (page) => page.group || '其他';

  const head = (page) => `
    <section class="pp-page-head">
      <span class="pp-kicker">${esc(groupOf(page))} / ${esc(page.signature)}</span>
      <h1 class="pp-page-title">${esc(page.title)}</h1>
      <p class="pp-page-note">结构页：按 <b>${esc(page.signature)}</b> 原型排布，区块与读数占位；本页细节待细化。</p>
      <span class="pp-badge">STRUCTURE</span>
    </section>`;

  const panel = (title, meta, body, extra = '') => `
    <article class="pp-panel pp-panel--inner ${extra}">
      <div class="pp-inner">
        <div class="pp-head">
          <h2 class="pp-title">${title}</h2>
          <span class="pp-meta">${meta}</span>
        </div>
        ${body}
      </div>
    </article>`;

  const stat = (label, value, unit, tone = '') => `
    <div class="pp-stat-card" ${tone ? `data-tone="${tone}"` : ''}>
      <span class="pp-label">${label}</span>
      <span class="pp-num pp-num--sm">${value}<span class="pp-unit">${unit}</span></span>
      <span class="pp-stat-line"></span>
    </div>`;

  const bars = (heights) => `<div class="pp-bars pp-bars--compact">${heights.map((h) => `<div class="pp-column" style="height:${h}%"></div>`).join('')}</div>`;

  const strip = (count, lit = 20) => `<div class="pp-strip" style="grid-template-columns:repeat(${count},1fr)" role="img" aria-label="近 ${count} 天记录">${Array.from({ length: count }, (_, i) => `<i data-l="${i < lit ? 1 + (i % 4) : 0}"></i>`).join('')}</div>`;

  const rows = (items) => `<div class="pp-rows">${items.map(([a, b, c]) => `<a class="pp-task" href="#"><span class="pp-task-state">${a}</span><b>${b}</b><span class="pp-task-meta">${c}</span><span class="pp-arrow">›</span></a>`).join('')}</div>`;

  P.layouts = {
    board(page) {
      return `<div class="pp-stack">
        ${head(page)}
        <section class="pp-grid-3">
          ${stat('当前进度', '68', '%')}
          ${stat('连续天数', '18', ' d', 'mint')}
          ${stat('待处理', '32', ' 条', 'verm')}
        </section>
        <section class="pp-row2">
          ${panel('关键读数', 'READOUT', `${bars([52, 64, 46, 72, 58, 80, 62])}<p class="pp-note">示意：本页的主读数与分布。</p>`)}
          ${panel('近 14 天', 'LOG', `${strip(14, 9)}<div class="pp-legend"><span>低</span><i></i><i data-l="2"></i><i data-l="4"></i><span>高</span></div>`)}
        </section>
        ${panel('最近记录', 'RECENT', rows([['已完成', '条目一', '12 min'], ['待发射', '条目二', '32 条'], ['随时可做', '条目三', '12 / 30']]))}
      </div>`;
    },

    session(page) {
      const options = ['选项 A：结构示意文本', '选项 B：结构示意文本', '选项 C：结构示意文本', '选项 D：结构示意文本'];
      return `<div class="pp-stack">
        ${head(page)}
        <div class="pp-session-bar">
          <span class="pp-label">QUESTION 12 / 40</span>
          <span class="pp-session-progress"><i style="width:30%"></i></span>
          <span class="pp-num pp-num--sm">38:12</span>
        </div>
        <article class="pp-panel pp-panel--inner pp-question">
          <div class="pp-inner">
            <span class="pp-label">SINGLE CHOICE</span>
            <p class="pp-question-text">题干将在这里出现。本页用于展示判分前后的选项状态、进度与计时，不代表真实题目。</p>
            <div class="pp-options">
              ${options.map((text, i) => `<button class="pp-option" type="button" data-state="${i === 1 ? 'on' : 'off'}"><span>${['A', 'B', 'C', 'D'][i]}</span>${text}</button>`).join('')}
            </div>
            <div class="pp-question-foot">
              <span class="pp-note">判分结论：常驻 <code>role="status"</code>，不抢占选项。</span>
              <span class="pp-links"><a href="#">上一题</a><a href="#">标记</a><a href="#">交卷</a></span>
            </div>
          </div>
        </article>
      </div>`;
    },

    index(page) {
      const items = Array.from({ length: 8 }, (_, i) => [String(i + 1).padStart(2, '0'), `条目 ${i + 1}`, i === 2 ? '当前' : '—']);
      return `<div class="pp-stack">
        ${head(page)}
        <div class="pp-toolbar">
          <span class="pp-search">搜索 / 筛选</span>
          <button class="pp-chip" type="button" aria-pressed="true">全部</button>
          <button class="pp-chip" type="button" aria-pressed="false">最近</button>
          <button class="pp-chip" type="button" aria-pressed="false">收藏</button>
          <span class="pp-count">186 条</span>
        </div>
        ${panel('全部条目', 'INDEX', rows(items))}
      </div>`;
    },

    lab(page) {
      return `<div class="pp-stack">
        ${head(page)}
        <section class="pp-row2">
          ${panel('输入', 'INPUT', `
            <div class="pp-field"><span class="pp-label">频率</span><span class="pp-field-value">14.074 MHz</span><span class="pp-field-bar"><i style="width:42%"></i></span></div>
            <div class="pp-field"><span class="pp-label">功率</span><span class="pp-field-value">30 kW</span><span class="pp-field-bar"><i style="width:30%"></i></span></div>
            <div class="pp-field"><span class="pp-label">天线高度</span><span class="pp-field-value">80 m</span><span class="pp-field-bar"><i style="width:26%"></i></span></div>
            <div class="pp-field"><span class="pp-label">模式</span><span class="pp-field-value">天波</span><span class="pp-field-bar"><i style="width:66%"></i></span></div>
          `)}
          ${panel('结果', 'OUTPUT', `
            <div class="pp-screen" style="margin-top:0">
              <div class="pp-screen-top"><span class="pp-caption">示意覆盖</span><span class="pp-caption">S9</span></div>
              <div class="pp-num">3,100<span class="pp-unit"> km</span></div>
              ${bars([36, 48, 58, 64, 72, 64, 50])}
            </div>
            <p class="pp-note">示意值，不是链路预算；真实口径由页面数据契约提供。</p>
          `)}
        </section>
        ${panel('说明', 'NOTE', `<p class="pp-note">左输入、右结果；参数改变只更新读数，不重建页面。错误态在对应输入下方就地说明。</p>`)}
      </div>`;
    },

    record(page) {
      return `<div class="pp-stack">
        ${head(page)}
        <section class="pp-grid-3">
          ${stat('记录总数', '1,284', '')}
          ${stat('本周新增', '86', '')}
          ${stat('最近更新', '3', ' d')}
        </section>
        <section class="pp-row2">
          ${panel('时间带', 'TIMELINE', rows([['08:42', '条目一', '20 m'], ['07:10', '条目二', '15 m'], ['昨天', '条目三', '40 m'], ['昨天', '条目四', '10 m'], ['周一', '条目五', '12 m']]))}
          ${panel('汇总', 'SUMMARY', `${bars([44, 58, 66, 52, 74])}<p class="pp-note">按时间排序；筛选与导出在页头操作区。</p>`)}
        </section>
      </div>`;
    },

    map(page) {
      return `<div class="pp-stack">
        ${head(page)}
        <section class="pp-row2 pp-row2--map">
          <div class="pp-map" role="img" aria-label="地图结构示意">
            <span class="pp-map-grid"></span>
            <i class="pp-map-pin" style="left:28%;top:42%"></i>
            <i class="pp-map-pin" style="left:62%;top:30%"></i>
            <i class="pp-map-pin" style="left:48%;top:68%"></i>
            <span class="pp-map-label" style="left:30%;top:44%">P5</span>
            <span class="pp-map-label" style="left:64%;top:32%">9M2</span>
          </div>
          ${panel('侧读数', 'SIDE', `
            <div class="pp-map-stat"><span class="pp-label">当前分区</span><span class="pp-num pp-num--sm">CQ 24</span></div>
            <div class="pp-sep"></div>
            <div class="pp-map-stat"><span class="pp-label">已通联</span><span class="pp-num pp-num--sm">18<span class="pp-unit"> / 40</span></span></div>
            <p class="pp-note">图例：实心 = 已通联，空心 = 待通联。</p>
          `)}
        </section>
        ${panel('标记列表', 'MARKERS', rows([['已通联', 'P5', '20 m'], ['待通联', '9M2', '15 m'], ['待通联', 'VK9', '10 m']]))}
      </div>`;
    }
  };

  const SITE_NAV = [
    ['首页', '/'],
    ['练题', '/practice'],
    ['模拟考', '/exam'],
    ['复习', '/cards'],
    ['数据', '/progress'],
    ['工具', '/tools'],
  ];

  const activeNav = (path) => {
    if (path === '/') return '首页';
    if (path.startsWith('/exam')) return '模拟考';
    if (['/cards', '/mistakes', '/mistake-topics', '/bookmarks'].some((p) => path === p || path.startsWith(p + '-'))) return '复习';
    if (['/progress', '/dashboard', '/stats', '/weekly', '/achievements'].some((p) => path === p || path.startsWith(p + '-'))) return '数据';
    if (path === '/tools' || path.startsWith('/tools/')) return '工具';
    if (['/practice', '/browse', '/daily-challenge', '/flashcards', '/listen', '/map', '/battle', '/bestiary'].some((p) => path === p || path.startsWith(p + '-'))) return '练题';
    return '';
  };

  P.pageHead = (page) => {
    const active = activeNav(page.path);
    return `<header class="pp-site-head">
      <a class="pp-site-brand" href="#/" aria-label="HAM EXAM 首页">
        <span class="pp-site-mark" aria-hidden="true">P</span>
        <span><b>HAM EXAM</b><em>业余无线电备考</em></span>
      </a>
      <nav class="pp-site-nav" aria-label="站点导航">
        ${SITE_NAV.map(([label, href]) => `<a href="#${href}"${label === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      <div class="pp-site-tools">
        <span class="pp-site-status"><i class="pp-lamp" style="--lamp: var(--mint)"></i>ON AIR · A 类</span>
        <button class="pp-site-tool" type="button" data-page-act="palette">⌘K</button>
        <button class="pp-site-tool" type="button" data-page-act="settings" aria-label="显示设置">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4"/></svg>
        </button>
      </div>
    </header>`;
  };

  P.pageFoot = () => {
    const col = (title, links) => `<div class="pp-site-foot-col">
      <span class="pp-label">${title}</span>
      ${links.map(([label, href]) => `<a href="#${href}">${label}</a>`).join('')}
    </div>`;
    return `<footer class="pp-site-foot">
      <div class="pp-site-foot-top">
        <div class="pp-site-foot-brand">
          <span class="pp-site-mark" aria-hidden="true">P</span>
          <div><b>HAM EXAM</b><p>从第一道题，到你的操作证。</p></div>
        </div>
        <div class="pp-site-foot-cols">
          ${col('练题', [['练习', '/practice'], ['模拟考试', '/exam'], ['每日挑战', '/daily-challenge'], ['错题集', '/mistakes']])}
          ${col('资料', [['考试速查', '/reference'], ['术语表', '/glossary'], ['呼号前缀', '/prefixes'], ['频段', '/bands']])}
          ${col('关于', [['学习进度', '/progress'], ['成就墙', '/achievements'], ['许可与源码', '/license.html'], ['数据备份', '/backup']])}
        </div>
      </div>
      <div class="pp-site-foot-base">
        <span>© 2026 HAM EXAM</span>
        <span>无需注册 · 进度只存在本机</span>
        <span>PIXEL PRESS · DESIGN BOARD</span>
      </div>
    </footer>`;
  };
})();
