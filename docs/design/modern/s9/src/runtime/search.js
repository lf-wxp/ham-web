/* S9 CONSOLE · s9/src/runtime/search.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
/* 全局搜索结果：按标题 / 路由 / 说明过滤设计板注册表，上限 8 条 */
/* 全站静态数据索引：对齐 search_dialog.rs 的数据源分组（术语 / 电码 / 公式频段 / 题库 / 页面法规） */
S9.staticData = [
  ['术语与简语', 'QRM', '人为干扰 · Q 简语', '答错时记录的干扰信号，Q 简语表收录 QRA–QUZ', '/q-code', 'qcode', 'Q 简语', 'glossary'],
  ['术语与简语', 'QTH', '位置 · 术语表', '业余无线电通信中报告电台所在位置', '/glossary?q=QTH', 'glossary', '术语', 'reference'],
  ['术语与简语', 'SWR', '驻波比 · 术语表', '馈线与天线匹配程度的读数，1.0 为理想', '/glossary?q=SWR', 'tools', '术语', 'tools'],
  ['术语与简语', '半波振子', 'dipole · 天线系统', '总长约 λ/2 的基本天线形式', '/glossary?q=半波振子', 'tools', '术语', 'tools'],
  ['术语与简语', '电离层', 'ionosphere · 传播', '反射短波信号的电离层，决定 MUF 与跳距', '/glossary?q=电离层', 'indexref', '术语', 'knowledge'],
  ['术语与简语', 'dBm', '功率单位 · 术语表', '以 1 mW 为基准的对数功率单位', '/glossary?q=dBm', 'tools', '术语', 'tools'],
  ['电码与对照表', 'A · Alpha', '字母解释法 · 26 条', '字母 A 的标准解释法，用于口呼抄收', '/phonetic', 'indexref', '字母解释法', 'indexref'],
  ['电码与对照表', 'SOS · ···---···', '摩尔斯 · 54 字符', '国际求救信号，点划组合 3 短 3 长 3 短', '/morse', 'indexref', '摩尔斯', 'indexref'],
  ['电码与对照表', 'RST 599', '信号报告 · 26 条', '可读性 5、强度 9、音调 9 的满分报告', '/rst', 'indexref', 'RST', 'indexref'],
  ['电码与对照表', 'JA · 日本', 'DXCC 实体 · 340 个', '前缀 JA–JS，CQ 25 区 / ITU 45 区', '/zone-map?q=JA', 'map', 'DXCC', 'map'],
  ['电码与对照表', '3D2 · 斐济', '呼号前缀 · 83 条', '大洋洲前缀，对应 DXCC 实体斐济', '/prefixes', 'indexref', '前缀', 'map'],
  ['电码与对照表', 'CQ 14 区', 'CQ / ITU 分区', '欧洲西部所在的 CQ 分区', '/zone-map?q=14', 'map', '分区', 'map'],
  ['公式与频段', 'λ = 300 / f', '公式 · 35 条', '波长 λ（m）= 300 / 频率 f（MHz）', '/formulas', 'tools', '公式', 'indexref'],
  ['公式与频段', 'SWR = (1+|Γ|)/(1−|Γ|)', '公式 · 35 条', '由反射系数 Γ 换算驻波比', '/formulas', 'tools', '公式', 'tools'],
  ['公式与频段', '20 m · 14.000–14.350 MHz', 'BANDS · 14 档', '业余业务 20 米波段，含专用与共用子段', '/bands', 'indexref', '频段', 'knowledge'],
  ['公式与频段', '40 m · 7.000–7.200 MHz', 'BANDS · 14 档', '业余业务 40 米波段', '/bandplan', 'indexref', '频段', 'knowledge'],
  ['公式与频段', '1 W = 30 dBm', '单位换算 · 14 条', '瓦特与 dBm 的对数换算', '/formulas', 'tools', '换算', 'tools'],
  ['公式与频段', '菲涅尔区半径', '公式 · 35 条', '路径剖面净空判定用的第一菲涅尔区半径', '/tools', 'tools', '公式', 'tools'],
  ['题库与解析', '业余业务频段内的发射权限', '题目 · 3108 条', 'A 类操作证书可用频率范围与最大发射功率', '/browse?bank=A&q=发射权限', 'browse', '题目', 'browse'],
  ['题库与解析', 'SSB 信号占用带宽', '题目 · 3108 条', '单边带信号通常约 2.4 kHz', '/browse?bank=A&q=SSB', 'browse', '题目', 'browse'],
  ['题库与解析', '电离层 MUF 与跳距', '解析 · 1369 条', '最高可用频率决定短波通信的最远跳距', '/browse?bank=B&q=MUF', 'browse', '解析', 'browse'],
  ['题库与解析', '驻波比与反射功率', '解析 · 1369 条', '反射功率随驻波比升高而增大', '/browse?bank=C&q=驻波比', 'browse', '解析', 'browse'],
  ['题库与解析', '干扰信号排查', '解析 · 1369 条', 'QRM 人为干扰与 QRN 天电噪声的区分', '/browse?bank=B&q=QRM', 'browse', '解析', 'browse'],
  ['页面与法规', '第三十七条', '法规条文 · 143 条', '业余无线电台管理办法 · 频率使用规定', '/radio-law#办法-37', 'reference', '法规', 'reference'],
  ['页面与法规', '第二十一条', '法规条文 · 143 条', '业余无线电台管理办法 · 操作证书等级', '/radio-law#办法-21', 'reference', '法规', 'reference'],
  ['页面与法规', '题库浏览', '页面 · 186 条', '按题号 / 关键词 / 分类检索题库', '/browse', 'browse', '页面', 'browse'],
  ['页面与法规', '错题归因图谱', '页面 · 186 条', '域 × 知识点两级热力图', '/mistake-topics', 'mistakes', '页面', 'mistakes'],
];
/* 静态索引里的 board 是历史代表板：命中注册表时改落精确独立板，非注册表路径保留 fallback。 */
S9.boardForHref = (href, fallback) => {
  const path = String(href).split(/[?#]/)[0];
  return path.startsWith('/') && S9.ROUTES.some(r => r[0] === path) ? routeBoard(path) : fallback;
};
S9.searchGroups = [
  ['术语与简语', '546 条术语 + 187 条 Q 简语/缩写', 'term / abbr / en / desc / aliases', '/glossary · /q-code'],
  ['电码与对照表', '26 字母解释法 · 54 摩尔斯 · 26 RST · 83 前缀 · 340 DXCC', 'letter / code / prefix / entity / zone', '/phonetic · /morse · /rst · /prefixes · /zone-map'],
  ['公式与频段', '35 公式 · 14 换算 · 14 波段 · 15 波段计划', 'name / expr / range / modes', '/formulas · /bands · /bandplan'],
  ['题库与解析', '3108 条题目索引 + 1369 条解析', 'id / bank / question / exp', '/browse?bank=&q='],
  ['页面与法规', '186 条页面 + 143 条法规条文', 'path / title / group / article', '/radio-law#锚点 · 全站路由'],
];
S9.searchIndex = [
  ...S9.pages.map((p, i) => ({ name: p.title, path: p.route, group: p.group, board: p.id, strength: 5 - (i % 3) })),
  { name: '频段划分', path: '/frequencies', group: '传播·频段', board: '', strength: 5 },
  { name: '波段计划', path: '/bandplan', group: '传播·频段', board: 'map', strength: 4 },
  { name: '太阳与地磁', path: '/solar', group: '工具·实时数据', board: 'dashboard', strength: 4 },
  { name: 'DX 点位', path: '/dx-spots', group: '工具·实时数据', board: 'dashboard', strength: 4 },
  { name: '呼号查询', path: '/callsign', group: '通联·活动', board: 'browse', strength: 3 },
  { name: 'QSL 卡设计', path: '/qsl-designer', group: '工具·日志·竞赛', board: 'log', strength: 3 },
  { name: '信号识别', path: '/signal-id', group: '工具·计算·解码', board: 'lab', strength: 3 },
  { name: '频率单位换算', path: '/tools/frequency-units', group: '工具·计算·解码', board: 'tools', strength: 3 },
  { name: '法规速查', path: '/radio-law', group: '备考速查', board: 'reference', strength: 4 },
  { name: '学习路径', path: '/learning-path', group: '进阶·关于', board: 'map', strength: 2 },
];

/* 命令面板：一个壳 + 两种数据源适配器。
   壳（F.commandDialog）统一容器 / 输入 / 页脚 / 空态 / 键盘 / 焦点 / 退场；
   commandQuery 负责命中与排序，commandRows 负责结果行，两者按 source 插拔。 */
S9.commandSources = {
  routes: {
    label: '⌘K 调谐台 · 路由跳转',
    placeholder: '输入页面标题或路由，回车直接跳转…',
    keycap: '⌘K',
    glyph: '⌖',
  },
  content: {
    label: '全站搜索 · 静态内容',
    placeholder: '搜术语 / 题号 / 法条 / 频段…',
    keycap: '/',
    glyph: '⌕',
  },
};

S9.commandQuery = (source = 'routes', q = '', opt = {}) => {
  const needle = String(q).trim().toLowerCase();
  const limit = opt.limit || 8;
  if (source === 'routes') {
    return S9.searchIndex
      .filter(x => !needle || `${x.name}${x.path}${x.group}`.toLowerCase().includes(needle))
      .slice(0, limit)
      .map((x, i) => ({
        i, group: x.group, title: x.name, name: x.name, sub: x.path, path: x.path,
        href: x.path, tag: x.group, kind: '路由', board: S9.boardForHref(x.path, x.board),
        strength: x.strength, detail: '0',
      }));
  }
  const pages = S9.pages.map(p => ['页面与法规', p.title, p.group, `${p.route} · ${p.note}`, p.route, p.group, '页面', p.id]);
  const all = [...S9.staticData, ...pages];
  const src = opt.src || '全部';
  return all
    .filter(row => src === '全部' || row[0] === src)
    .map((row, i) => ({ row, i, rank: searchRank(row[1], `${row[2]} ${row[3]} ${row[4]}`, needle) }))
    .filter(h => h.rank < 9)
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .slice(0, limit)
    .map(({ row }, i) => ({
      i, group: row[0], title: row[1], sub: row[2], snippet: row[3], href: row[4],
      tag: row[5], kind: row[6], board: S9.boardForHref(row[4], row[7]), strength: 0,
      detail: ['Q 简语', '字母解释法', '摩尔斯', 'RST', '频段', '公式', '换算', '前缀', '分区', 'DXCC'].includes(row[6]) ? '1' : '0',
    }));
};

S9.commandRows = (source = 'routes', q = '', opt = {}) => {
  const hits = S9.commandQuery(source, q, opt);
  if (!hits.length) {
    return `<div class="s9-cmd-empty">NO SIGNAL · ${source === 'routes'
      ? '没有匹配的路由，换一个关键词' : '换一个关键词或切数据源'}</div>`;
  }
  const needle = String(q).trim().toLowerCase();
  let lastGroup = '';
  return hits.map(h => {
    let head = '';
    if (source === 'content' && h.group !== lastGroup) {
      lastGroup = h.group;
      head = `<div class="s9-cmd-group" role="presentation">${escText(h.group)}</div>`;
    }
    const bars = source === 'routes'
      ? `<span class="s9-cmd-bars" aria-hidden="true">${Array.from({ length: 5 }, (_, j) => `<i data-on="${j < h.strength ? '1' : '0'}"></i>`).join('')}</span>`
      : '';
    const sub = source === 'routes' ? escText(h.sub) : `${hiText(h.snippet, needle)} · ${escText(h.href)}`;
    return `${head}<button class="s9-cmd-row" role="option" data-source="${source}" data-act="command-pick" data-on="${h.i === 0 ? '1' : '0'}" data-board="${escText(h.board)}" data-href="${escText(h.href)}" data-title="${escText(h.title)}" data-snip="${escText(h.snippet || h.sub)}" data-detail="${h.detail}" aria-selected="${h.i === 0}">
      ${bars}<span class="s9-cmd-main"><span class="s9-cmd-title">${hiText(h.title, needle)}</span><span class="s9-cmd-sub">${sub}</span></span><span class="s9-tag">${escText(h.tag)}</span>
    </button>`;
  }).join('');
};

/* 兼容旧调用：静态搜索结果行已统一为 .s9-cmd-row，路由结果也走同一个渲染器。 */
S9.filtered = () => S9.commandQuery('routes', S9.state.paletteQuery);
S9.paletteResults = () => S9.commandRows('routes', S9.state.paletteQuery);
S9.searchRows = (q = '', limit = 8, src = '全部') => S9.commandRows('content', q, { limit, src });

S9.paletteHtml = () => F.commandDialog({ source: 'routes', query: S9.state.paletteQuery, state: S9.state.paletteQuery ? 'scanning' : 'idle' });
S9.globalSearchHtml = () => F.commandDialog({ source: 'content', query: S9.state.globalQuery, state: S9.state.globalQuery ? 'scanning' : 'idle' });

/* 设置抽屉的模块壳：编号 + 标签 + 右端读数标签 + 正文（与产品 `.md-settings-group` 同构）。 */
S9.drawerModule = (idx, label, tag, body) => `
  <div class="s9-drawer-group">
    <div class="s9-dr-module-head">
      <span class="s9-dr-idx" aria-hidden="true">${idx}</span>
      <span class="s9-label">${label}</span>
      <span class="s9-dr-tag" aria-hidden="true">${tag}</span>
    </div>
    <div class="s9-dr-module-body">${body}</div>
  </div>`;

S9.drawerHtml = () => {
  const themeCode = S9.state.theme === 'light' ? 'LIGHT' : 'DARK';
  const langCode = String(S9.state.lang || 'zh').toUpperCase();
  const vpTag = S9.state.mobile ? `${S9.clampViewportWidth(S9.state.mobileWidth)}PX` : 'DESKTOP';
  return `
  <div class="s9-dr-head">
    <div>
      <p class="s9-dr-kicker">显示偏好 / DISPLAY PREFS</p>
      <h3 class="s9-h s9-dr-title">设置 / SETTINGS</h3>
    </div>
    ${F.toolButton(F.iconSvg('close', { className: 's9-ico-inline' }) + 'ESC', { act: 'close' })}
  </div>
  <div class="s9-dr-readout" aria-hidden="true">
    <span class="s9-dr-lamp"></span>
    <span>MODERN · ${themeCode} · ${langCode}</span>
  </div>
  <div class="s9-dr-scroll">
    <div class="s9-dr-track">
      <span class="s9-dr-rail" aria-hidden="true"></span>
      <div class="s9-dr-body">
        ${S9.drawerModule('01', '界面风格 / UI STYLE', 'MODERN', `
          <div class="s9-row">${F.chip('像素 PXL', { act: 'style', data: { style: 'pixel' }, on: false })}${F.chip('现代 MODERN', { act: 'style', data: { style: 'modern' }, on: true })}</div>
          <div class="s9-note" style="margin-top: 8px">本设计板只演示现代风；像素风一行未改</div>
        `)}
        ${S9.drawerModule('02', '语言 / LANGUAGE', langCode, `
          <div class="s9-row">${F.chips(['zh', 'en', 'es'].map(l => ({ text: l.toUpperCase(), data: { lang: l }, on: S9.state.lang === l })), { act: 'lang' })}</div>
        `)}
        ${S9.drawerModule('03', '明暗 / 动效 / 背景 / 自测', themeCode, `
          <div class="s9-drawer-row"><span>深色 RX / 浅色 TX</span>${F.switch('theme', S9.state.theme === 'light', 'DARK', 'LIGHT')}</div>
          <div class="s9-drawer-row"><span>动效降级 1ms</span>${F.switch('reduce', !!S9.state.reduce, 'OFF', 'ON')}</div>
          <div class="s9-drawer-row"><span>24px 网格标注</span>${F.switch('grid', !!S9.state.grid, 'OFF', 'ON')}</div>
          <div class="s9-drawer-row"><span>动态背景</span>${F.chips([
            { text: '自动', data: { live: 'auto' }, on: (S9.state.liveBg || 'auto') === 'auto' },
            { text: '完整', data: { live: 'full' }, on: S9.state.liveBg === 'full' },
            { text: '静默', data: { live: 'off' }, on: S9.state.liveBg === 'off' },
          ], { act: 'live-bg' })}</div>
          <div class="s9-drawer-row"><span>页面自测题</span>${F.switch('topic-quiz', !!S9.state.topicQuiz, 'OFF', 'ON')}</div>
        `)}
        ${S9.drawerModule('04', '配色方案 / COLOR SCHEME', String(S9.state.scheme || 'classic').toUpperCase(), `
          <div class="s9-row">
            <select class="s9-scheme-select" aria-label="配色方案" title="配色方案">${S9.SCHEMES.map(([id, label]) => `<option value="${id}"${id === S9.state.scheme ? ' selected' : ''}>${label}</option>`).join('')}</select>
          </div>
          <div class="s9-note" style="margin-top: 6px">11 套配色与产品同一来源；每套都有深 / 浅两套，与下方明暗主题可任意搭配。</div>
        `)}
        ${S9.embed ? '' : S9.drawerModule('05', '视口宽度 / VIEWPORT', vpTag, `
          <div class="s9-row s9-vp-presets" style="gap: 4px; flex-wrap: wrap">
            ${S9.VIEWPORT.presets.map((w) => {
              const on = S9.clampViewportWidth(S9.state.mobileWidth) === w && !!S9.state.mobile;
              return F.chip(String(w), { sm: true, act: 'mobile-width', data: { w }, on, extra: `aria-label="${w} 像素" aria-pressed="${on}"` });
            }).join('')}
            ${F.chip('桌面', { sm: true, act: 'viewport-desktop', on: !S9.state.mobile, extra: `aria-pressed="${!S9.state.mobile}"` })}
          </div>
          <div class="s9-drawer-row">
            <span>自定义宽度</span>
            <span class="s9-vp-num">${F.input({ type: 'number', value: S9.clampViewportWidth(S9.state.mobileWidth), inputMode: 'numeric', ariaLabel: '自定义视口宽度（像素）', data: { vwInput: 1 }, extra: 'min="320" max="1600" step="1"' })}<span class="s9-label">PX</span></span>
          </div>
          <div class="s9-note" style="margin-top: 6px">点顶栏 VIEWPORT 或按 M 进入预览；工具栏滑杆、数值与右侧手柄可自由调节（320–1600px）。</div>
        `)}
        ${S9.drawerModule('06', '数据色阶 / 11 档（语义色不变）', '11', F.scaleSwatches())}
        <div class="s9-note">焦点环画在元素外 2px，容器留 4px 余量；关闭 120ms 右移淡出、关闭态不拦截点击、卸载延迟只走 ${F.mono('presence')}；背景滚动锁只有一份。</div>
      </div>
    </div>
  </div>
  <div class="s9-dr-foot">
    ${F.btn('数据备份 / 导出设计图', { act: 'print', small: true })}
    <span class="s9-dr-serial" aria-hidden="true"><span class="s9-dr-lamp"></span>RX·9 / CONTROL</span>
  </div>`;
};
