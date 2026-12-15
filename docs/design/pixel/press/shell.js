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

  /* 全站路由目录的数据源：manifest 里的 186 条产品路由（不含设计总版 / 组件入口）。
     分组沿用清单里的五个产品分区，顺序与左侧目录一致。 */
  P.routeGroups = ['备考闭环', '知识与速查', '传播与设备', '工具与实时', '站点直链'];
  P.productRoutes = () => P.manifest.filter((page) => !page.master && !page.path.startsWith('/_'));
  P.searchGroupOrder = ['术语与简语', '电码与对照表', '公式与频段', '题库与解析', '页面与法规'];

  /* 全站静态搜索索引：与现代设计板 / 产品 search_dialog.rs 同一套分组口径
     （术语 / 电码 / 公式频段 / 题库 / 页面法规），路由跳转由 ⌘K 调谐台单独承担。 */
  P.staticSearch = [
    ['术语与简语', 'QRM', '人为干扰 · Q 简语', '答错时记录的干扰信号，Q 简语表收录 QRA–QUZ', '/q-code', 'qcode', 'Q 简语'],
    ['术语与简语', 'QTH', '位置 · 术语表', '业余无线电通信中报告电台所在位置', '/glossary?q=QTH', 'glossary', '术语'],
    ['术语与简语', 'SWR', '驻波比 · 术语表', '馈线与天线匹配程度的读数，1.0 为理想', '/glossary?q=SWR', 'tools', '术语'],
    ['术语与简语', '半波振子', 'dipole · 天线系统', '总长约 λ/2 的基本天线形式', '/glossary?q=半波振子', 'tools', '术语'],
    ['术语与简语', '电离层', 'ionosphere · 传播', '反射短波信号的电离层，决定 MUF 与跳距', '/glossary?q=电离层', 'indexref', '术语'],
    ['术语与简语', 'dBm', '功率单位 · 术语表', '以 1 mW 为基准的对数功率单位', '/glossary?q=dBm', 'tools', '术语'],
    ['电码与对照表', 'A · Alpha', '字母解释法 · 26 条', '字母 A 的标准解释法，用于口呼抄收', '/phonetic', 'indexref', '字母解释法'],
    ['电码与对照表', 'SOS · ···---···', '摩尔斯 · 54 字符', '国际求救信号，点划组合 3 短 3 长 3 短', '/morse', 'indexref', '摩尔斯'],
    ['电码与对照表', 'RST 599', '信号报告 · 26 条', '可读性 5、强度 9、音调 9 的满分报告', '/rst', 'indexref', 'RST'],
    ['电码与对照表', 'JA · 日本', 'DXCC 实体 · 340 个', '前缀 JA–JS，CQ 25 区 / ITU 45 区', '/zone-map?q=JA', 'map', 'DXCC'],
    ['电码与对照表', '3D2 · 斐济', '呼号前缀 · 83 条', '大洋洲前缀，对应 DXCC 实体斐济', '/prefixes', 'indexref', '前缀'],
    ['电码与对照表', 'CQ 14 区', 'CQ / ITU 分区', '欧洲西部所在的 CQ 分区', '/zone-map?q=14', 'map', '分区'],
    ['公式与频段', 'λ = 300 / f', '公式 · 35 条', '波长 λ（m）= 300 / 频率 f（MHz）', '/formulas', 'tools', '公式'],
    ['公式与频段', 'SWR = (1+|Γ|)/(1−|Γ|)', '公式 · 35 条', '由反射系数 Γ 换算驻波比', '/formulas', 'tools', '公式'],
    ['公式与频段', '20 m · 14.000–14.350 MHz', 'BANDS · 14 档', '业余业务 20 米波段，含专用与共用子段', '/bands', 'indexref', '频段'],
    ['公式与频段', '40 m · 7.000–7.200 MHz', 'BANDS · 14 档', '业余业务 40 米波段', '/bandplan', 'indexref', '频段'],
    ['公式与频段', '1 W = 30 dBm', '单位换算 · 14 条', '瓦特与 dBm 的对数换算', '/formulas', 'tools', '换算'],
    ['公式与频段', '菲涅尔区半径', '公式 · 35 条', '路径剖面净空判定用的第一菲涅尔区半径', '/tools', 'tools', '公式'],
    ['题库与解析', '业余业务频段内的发射权限', '题目 · 3108 条', 'A 类操作证书可用频率范围与最大发射功率', '/browse?bank=A&q=发射权限', 'browse', '题目'],
    ['题库与解析', 'SSB 信号占用带宽', '题目 · 3108 条', '单边带信号通常约 2.4 kHz', '/browse?bank=A&q=SSB', 'browse', '题目'],
    ['题库与解析', '电离层 MUF 与跳距', '解析 · 1369 条', '最高可用频率决定短波通信的最远跳距', '/browse?bank=B&q=MUF', 'browse', '解析'],
    ['题库与解析', '驻波比与反射功率', '解析 · 1369 条', '反射功率随驻波比升高而增大', '/browse?bank=C&q=驻波比', 'browse', '解析'],
    ['题库与解析', '干扰信号排查', '解析 · 1369 条', 'QRM 人为干扰与 QRN 天电噪声的区分', '/browse?bank=B&q=QRM', 'browse', '解析'],
    ['页面与法规', '第三十七条', '法规条文 · 143 条', '业余无线电台管理办法 · 频率使用规定', '/radio-law#办法-37', 'reference', '法规'],
    ['页面与法规', '第二十一条', '法规条文 · 143 条', '业余无线电台管理办法 · 操作证书等级', '/radio-law#办法-21', 'reference', '法规'],
    ['页面与法规', '题库浏览', '页面 · 186 条', '按题号 / 关键词 / 分类检索题库', '/browse', 'browse', '页面'],
    ['页面与法规', '错题归因图谱', '页面 · 186 条', '域 × 知识点两级热力图', '/mistake-topics', 'mistakes', '页面'],
  ];

  P.pageHead = (page) => {
    const active = activeNav(page.path);
    return `<header class="pp-site-head">
      <a class="pp-site-brand" href="#/" aria-label="HAM EXAM 首页">
        <span class="pp-site-mark" aria-hidden="true">P</span>
        <span><b>HAM EXAM</b><em>业余无线电备考</em></span>
      </a>
      <nav class="pp-site-nav" aria-label="站点主导航">
        ${SITE_NAV.map(([label, href]) => `<a href="#${href}"${label === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        <button class="pp-site-more-trigger" type="button" data-page-act="more" aria-haspopup="dialog" aria-expanded="false" aria-controls="pp-more-panel"${active ? '' : ' data-on="1" aria-current="true"'}>
          <span>更多</span>
          <svg class="pp-site-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </button>
      </nav>
      <div class="pp-site-tools">
        <span class="pp-site-status"><i class="pp-lamp" style="--lamp: var(--mint)"></i>ON AIR · A 类</span>
        <button class="pp-site-tool pp-site-key" type="button" data-page-act="palette" aria-label="打开 ⌘K 调谐台，跳转任意路由" aria-keyshortcuts="Meta+K Control+K">⌘K</button>
        <button class="pp-site-tool pp-site-search" type="button" data-page-act="search" aria-label="打开全站搜索：术语 / 题库 / 法规 / 页面" aria-keyshortcuts="/" title="全站搜索（/ 键）">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5L20 20"/></svg>
        </button>
        <button class="pp-site-tool" type="button" data-page-act="settings" aria-label="显示设置">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4"/></svg>
        </button>
      </div>
    </header>`;
  };

  /* 移动端底部 dock：与 S9 设计板同一口径，全站路由目录只由「更多」打开；
     顶栏在窄屏只剩品牌 + 搜索 + 设置，不再放「更多」触发器。 */
  const DOCK_NAV = [
    ['首页', '/', '首页'],
    ['练题', '/practice', '练题'],
    ['复习', '/cards', '复习'],
    ['我的', '/progress', '数据'],
  ];

  P.pageDock = (page) => {
    const active = activeNav(page.path);
    const items = DOCK_NAV.map(([label, href, navLabel]) => {
      const on = active === navLabel;
      return `<a class="pp-mobile-dock-item" href="#${href}"${on ? ' data-on="1" aria-current="page"' : ''}>
        <i class="pp-mobile-dock-lamp" aria-hidden="true"></i><span>${label}</span>
      </a>`;
    }).join('');
    return `<nav class="pp-mobile-dock" aria-label="底部导航">
      ${items}
      <button class="pp-mobile-dock-item" type="button" data-page-act="more" aria-haspopup="dialog" aria-expanded="false" aria-controls="pp-more-panel">
        <i class="pp-mobile-dock-lamp" aria-hidden="true"></i><span>更多</span>
      </button>
    </nav>`;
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
