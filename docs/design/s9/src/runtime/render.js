/* S9 CONSOLE · s9/src/runtime/render.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.renderRail = () => {
  const groups = [];
  S9.pages.forEach((p) => {
    let g = groups.find(x => x.name === p.group);
    if (!g) { g = { name: p.group, items: [] }; groups.push(g); }
    g.items.push(p);
  });
  $('#rail-nav').innerHTML = groups.map(g => `
    <div class="s9-group">
      <div class="s9-group-title">${g.name}</div>
      ${g.items.map(p => F.navItem(pad(S9.pages.indexOf(p) + 1), p.title, { board: p.id, on: S9.state.board === p.id })).join('')}
    </div>`).join('');
  const routeBoardCount = S9.pages.filter(p => p.route.startsWith('/')).length;
  const signatureCount = new Set(S9.pages.map(p => p.sig)).size;
  const directCount = S9.ROUTES.filter(r => r[2] === 'direct').length;
  $('.s9-rail-foot .s9-note').textContent = `${S9.pages.length} 张设计板 · ${signatureCount} 个页面签名 · ${MORE_GROUPS.length - 1} 个功能分组 + ${directCount} 直链 · ${routeBoardCount} 条路由各有页面级板与数据契约`;
};

S9.statusText = () => {
  const s = S9.state;
  $('#status').dataset.state = S9.stateToken(s.status);
  $('#status-word').textContent = s.status;
  $('#status-freq').textContent = `${s.freq.toFixed(3)} MHz · S${Math.min(s.sValue, 9)}${s.sValue > 9 ? '+20' : ''} · BAND ${s.band}`;
};

S9.syncChrome = () => {
  const s = S9.state;
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.dataset.grid = String(s.grid);
  document.documentElement.dataset.reduce = String(s.reduce);
  document.documentElement.dataset.palette = s.palette;
  document.documentElement.dataset.anim = S9.isReduced() ? 'off' : 'on';
  $('[data-act="grid"]').dataset.on = String(s.grid);
  $('[data-act="reduce"]').dataset.on = String(s.reduce);
  $$('[data-act="mobile-view"]').forEach(el => { el.dataset.on = String(s.mobile); });
  $$('.s9-switch[data-act="theme"]').forEach(el => {
    el.dataset.on = s.theme === 'light' ? '1' : '0';
    el.setAttribute('aria-checked', String(s.theme === 'light'));
  });
  S9.refreshScale();
  S9.statusText();
};

/* 中文文本一律 ≥12px：内联样式与微标签众多，渲染后按叶子节点兜底；
   纯英文 / 数字的仪器微标签保留 10px 阶梯，data-small-cjk 供自检脚本读取。 */
S9.enforceMinFont = (root) => {
  // 先只读、后只写：逐节点「读 computedStyle → 写内联样式」会让每次写入后强制一次样式重算，
  // 板上中文叶子有几百个，边读边写等于 O(n) 次重排；分两遍只付一次。
  const small = [];
  root.querySelectorAll('*').forEach((el) => {
    if (el.children.length || !el.textContent.trim() || !/[\u4e00-\u9fa5]/.test(el.textContent)) return;
    if (parseFloat(getComputedStyle(el).fontSize) < 12) small.push(el);
  });
  small.forEach((el) => { el.style.fontSize = '12px'; });
  // 记录的是「本轮修正了几个节点」，不是违规数：`.s9-tr` 矩阵这类中英混排的仪器微标签
  // 由 CSS 给 10px，靠这里统一抬到 12px；渲染后的中文一律 ≥12px。
  root.dataset.smallCjk = String(small.length);
};

S9.render = () => {
  // 全量替换 #board 之前先把浮层立刻归位，避免挂在 body 上的面板变成孤儿
  S9.pkLayerSweep();
  const p = S9.pages.find(x => x.id === S9.state.board) || S9.pages[0];
  const enter = S9.renderedBoard !== p.id;
  const viewKey = `${S9.state.mobile ? 1 : 0}-${S9.state.mobileWidth}`;
  const viewChanged = S9.renderedView !== viewKey;
  const resetScroll = enter || viewChanged;
  const board = $('#board');
  const canvas = $('.s9-canvas');
  // 原型为了同步状态做的是 innerHTML 全量替换；只有切板 / 换视图才回顶部，
  // 同板内改状态要留住滚动位置，否则每次点按钮都像整页跳回开头。
  const prevScroller = $('#board .s9-mobile-screen') || canvas;
  const keepScroll = resetScroll ? 0 : prevScroller.scrollTop;
  // 全量替换会丢焦点：按 data-* 身份找回同一个控件，键盘操作才不会被打断。
  const active = document.activeElement;
  let focusKey = '';
  let focusFallback = '';
  if (!resetScroll && active && board.contains(active) && active.dataset.act) {
    // data-state / data-on 这类会随本次点击改变，不能进身份串，否则重建后匹配不到。
    const volatile = ['state', 'on', 'enter', 'accent', 'demo', 'reveal', 'liveOn', 'offscreen'];
    const attr = k => `[data-${k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}="${CSS.escape(String(active.dataset[k]))}"]`;
    focusKey = Object.keys(active.dataset).filter(k => !volatile.includes(k)).map(attr).join('');
    focusFallback = `[data-act="${CSS.escape(active.dataset.act)}"]`;
  }
  board.dataset.enter = enter ? '1' : '0';
  board.dataset.view = S9.state.mobile ? 'mobile' : 'desktop';
  board.dataset.mw = String(S9.state.mobileWidth);
  const body = S9.B[p.id] ? S9.B[p.id]() : '<div class="s9-note">待补设计板</div>';
  // 移动端视图不是缩放整页：把这一板的内容装进真实宽度的手机屏，
  // 再由 #board[data-view='mobile'] 的属性规则重排内部布局。
  const content = S9.state.mobile ? `
    <div class="s9-mobile-bar">
      <span class="s9-label">MOBILE PREVIEW · ${p.title}</span>
      <div class="s9-row" style="gap: 4px; flex-wrap: nowrap">
        ${[360, 390, 480].map(w => F.chip(String(w), { sm: true, act: 'mobile-width', data: { w }, on: S9.state.mobileWidth === w })).join('')}
      </div>
      ${F.chip(F.iconSvg('close', { className: 's9-ico-inline' }) + '退出', { sm: true, act: 'mobile-view' })}
    </div>
    <div class="s9-mobile-shell" style="--mw:${S9.state.mobileWidth}px">
      <div class="s9-mobile-notch"></div>
      <div class="s9-mobile-screen"><div class="s9-board-body">${body}</div></div>
      ${F.mobileDock()}
      ${body.includes('s9-frame-more-trigger') ? '' : `<div class="s9-more-portal">${F.frameMorePanel()}</div>`}
      ${F.dialogLayer({
        id: 'mobile-search',
        open: false,
        variant: 'search',
        title: '全站搜索',
        placeholder: '搜术语 / 题号 / 法条 / 频段…',
        inputId: 'mobile-search-input',
        resultsId: 'mobile-search-results',
        results: S9.searchRows('', 8, S9.state.searchSrc),
        detailId: 'mobile-search-detail',
        footNote: '内容 + 页面 · 总 30 上限 · 页面组 8 · 四档排序',
        cancel: false,
        confirm: false,
      })}
    </div>` : `<div class="s9-board-body">${body}</div>`;
  board.innerHTML = `${F.head(p)}${content}`;
  S9.enforceMinFont(board);
  // 计算台的目录筛选是 DOM 状态，重渲染（换工位 / 切主题 / 手机预览）后要按同一份查询恢复。
  if (S9.state.board === 'tools' && S9.tbApplyFilter) S9.tbApplyFilter();
  $$('#board button[tx="1"]').forEach((b) => {
    if (!b.querySelector('.s9-tx-lamp')) {
      b.insertAdjacentHTML('afterbegin', '<i class="s9-tx-lamp"></i>');
    }
  });
  S9.renderRail();
  S9.syncChrome();
  document.title = `S9 CONSOLE · ${p.title}`;
  const hash = `#/${p.id}`;
  if (location.hash !== hash) {
    try { history.replaceState(null, '', hash); } catch (err) { /* file:// 下忽略地址栏同步 */ }
  }
  const screen = $('#board .s9-mobile-screen');
  if (screen) {
    canvas.scrollTop = 0;
    screen.scrollTop = keepScroll;
  } else {
    canvas.scrollTop = keepScroll;
  }
  if (focusKey) {
    const next = $(focusKey, board) || $(focusFallback, board);
    if (next) next.focus({ preventScroll: true });
  }
  // 同板内的状态重渲染不重放首帧编排；离开首页要把观察器、滚动回调与计时器全部摘掉。
  if (p.id === 'home') {
    const root = $('#board .s9-home');
    if (root) root.dataset.enter = enter ? '1' : '0';
    S9.playHome(enter);
  } else {
    S9.stopHome();
  }
  S9.renderedBoard = p.id;
  S9.renderedView = viewKey;
  S9.fitScopes(board);
  if (p.id === 'mistakes') S9.applyMistakeFilter();
  if (p.id === 'pg_diy_projects') S9.applyDiyFilter();
  // 史密斯板的圆图与读数由状态现算：首帧、主题切换与手机预览重渲染后都补画一次。
  if (p.id === 'smith') S9.smPaint();
  // 灰线台的缩放 / 平移写在板内状态里，重渲染后把同一 viewBox 再贴回地图。
  if (p.id === 'map') S9.glMount();
  // 网格地图的派生读数（地图 / 读数栏 / 猎取条）在 DOM 落地后才能算，首帧与手机预览各补一次。
  if (p.id === 'pg_grid_map') S9.gmMount();
  // 话音通联的常驻条在放开溢出的板上补一个 stuck 标记（仅设计板需要）。
  if (p.id === 'voiceqso') S9.vqMount();
  // 数字起跳是首帧动效，不该在每次状态刷新时从 0 重新滚一遍。
  if (enter) S9.animateCounts(board);
};

S9.setBoard = (id) => {
  if (!S9.pages.some(p => p.id === id)) return;
  if (id !== 'pg_daily_challenge') S9.stopDailyTimer();
  S9.state.board = id;
  S9.render();
  // 键盘换板不走 click 委托，屏内 Dialog 的 inert / aria-hidden 在这里同步
  S9.syncPortalA11y();
};

S9.printAll = () => {
  const stack = $('#print-stack');
  stack.innerHTML = S9.pages.map((p, i) => `
    <section class="s9-print-page">
      <div class="s9-print-head">S9 CONSOLE · ${pad(i + 1)} / ${pad(S9.pages.length)} · ${p.title} · ${p.route} · SIG ${p.sig} · ${p.note}</div>
      ${F.head(p)}<div class="s9-board-body">${S9.B[p.id]()}</div>
    </section>`).join('');
  // 网格地图的读数由脚本派生；打印栈里的副本也要补画一次，否则打印稿是空图。
  const gm = stack.querySelector('[data-gm-root]');
  if (gm) S9.gmMount(gm);
  window.print();
};

// 单板打印：只把当前板放进打印栈，供有打印语义的页面（如 /cheat-sheet）使用；
// 全板打印仍走 `printAll`，不改变打印页数 = 板数的自检口径。
S9.printBoard = () => {
  const p = S9.pages.find(x => x.id === S9.state.board) || S9.pages[0];
  const stack = $('#print-stack');
  stack.innerHTML = `
    <section class="s9-print-page s9-print-cheat">
      <div class="s9-print-head">S9 CONSOLE · ${p.title} · ${p.route} · SIG ${p.sig}</div>
      ${F.head(p)}<div class="s9-board-body">${S9.B[p.id]()}</div>
    </section>`;
  const gm = stack.querySelector('[data-gm-root]');
  if (gm) S9.gmMount(gm);
  window.print();
};

// 示波屏按面板实际像素宽度重采样：viewBox 与 viewport 1:1，波形 / 噪尖 / 游标
// 都不再被横向拉伸；标注层用百分比定位，与 480 基准一一对应，无需重算。
S9.fitScopes = (root = document) => {
  $$('.s9-scope[data-scope]', root).forEach((box) => {
    const svg = $('svg', box);
    const w = svg && Math.round(box.clientWidth);
    if (!w || w < 2) return;
    const h = Number(box.dataset.scopeH);
    const filter = box.dataset.scopeFilter === '1';
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const paths = $$('path', svg);
    if (paths[0]) paths[0].setAttribute('d', F.wave(3, 10, h - 30, filter, w));
    if (paths[1]) paths[1].setAttribute('d', F.wave(7, 26, h / 2, filter, w));
    const k = w / 480;
    $$('line[data-spike]', svg).forEach((line) => {
      const x = (Number(line.dataset.spike) * k).toFixed(1);
      line.setAttribute('x1', x);
      line.setAttribute('x2', x);
    });
    const cursor = $('line[data-cursor]', svg);
    if (cursor) {
      const x = (236 * k).toFixed(1);
      cursor.setAttribute('x1', x);
      cursor.setAttribute('x2', x);
    }
  });
};

S9.animateCounts = (root = document) => {
  if (S9.isReduced()) return;
  $$('[data-count]', root).forEach((el) => {
    const raw = el.dataset.count;
    const hit = raw.match(/^(.*?)([\d][\d\s.]*)(.*)$/);
    if (!hit) return;
    const target = Number(hit[2].replace(/[\s]/g, ''));
    if (!Number.isFinite(target)) return;
    const decimals = (hit[2].split('.')[1] || '').length;
    const spaced = hit[2].includes(' ');
    let step = 0;
    const id = setInterval(() => {
      if (!el.isConnected) { clearInterval(id); return; }
      step += 1;
      const t = step / S9.motion.countSteps;
      const v = target * (1 - Math.pow(1 - t, 3));
      let val = decimals ? v.toFixed(decimals) : String(Math.round(v));
      if (spaced) val = String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      el.textContent = hit[1] + val + hit[3];
      if (step >= S9.motion.countSteps) clearInterval(id);
    }, S9.motion.countFrame);
  });
};

S9.buildPrint = () => {
  S9.pkLayerSweep();
  // 打印栈一次装 198 张板；全局「更多」面板每板一份，关掉它避免整页出现重复 id。
  S9.printMode = true;
  try {
    $('#print-stack').innerHTML = S9.pages.map((p, i) => `
      <section class="s9-print-page">
        <div class="s9-print-head">S9 CONSOLE · ${pad(i + 1)} / ${pad(S9.pages.length)} · ${p.title} · ${p.route} · SIG ${p.sig} · ${p.note}</div>
        ${F.head(p)}<div class="s9-board-body">${S9.B[p.id]()}</div>
      </section>`).join('');
  } finally {
    S9.printMode = false;
  }
};

S9.printAll = () => {
  S9.buildPrint();
  window.print();
};
