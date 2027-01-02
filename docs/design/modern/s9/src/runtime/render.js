/* S9 CONSOLE · s9/src/runtime/render.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.renderRail = () => {
  const groups = [];
  S9.pages.forEach((p) => {
    let g = groups.find(x => x.name === p.group);
    if (!g) { g = { name: p.group, items: [] }; groups.push(g); }
    g.items.push(p);
  });
  const GROUP_ORDER = ['规格与思路', '备考闭环', '知识与速查', '传播与设备', '工具与实时', '站点直链', '全局与组件'];
  const rank = (name) => { const i = GROUP_ORDER.indexOf(name); return i === -1 ? 99 : i; };
  groups.sort((a, b) => rank(a.name) - rank(b.name));
  const products = S9.pages.filter(p => p.route.startsWith('/'));
  const kits = S9.pages.filter(p => !p.route.startsWith('/') && p.id !== 'spec');
  const railNo = (p) => {
    if (p.id === 'spec') return 'M';
    if (p.route.startsWith('/')) return pad(products.indexOf(p) + 1);
    return 'K' + pad(kits.indexOf(p) + 1);
  };
  const railScroll = $('.s9-rail');
  const keepScroll = railScroll ? railScroll.scrollTop : 0;
  $('#rail-nav').innerHTML = groups.map(g => `
    <div class="s9-group">
      <div class="s9-group-title">${g.name}</div>
      ${g.items.map(p => F.navItem(railNo(p), p.title, { board: p.id, on: S9.state.board === p.id })).join('')}
    </div>`).join('');
  const routeBoardCount = S9.pages.filter(p => p.route.startsWith('/')).length;
  const signatureCount = new Set(S9.pages.map(p => p.sig)).size;
  const directCount = S9.ROUTES.filter(r => r[2] === 'direct').length;
  $('.s9-rail-foot .s9-note').textContent = `${S9.pages.length} 张设计板 · ${signatureCount} 个页面签名 · ${MORE_GROUPS.length - 1} 个功能分组 + ${directCount} 直链 · ${routeBoardCount} 条路由各有页面级板与数据契约`;
  if (S9.applyRailFilter) S9.applyRailFilter();
  if (railScroll) railScroll.scrollTop = keepScroll;
};

/* 左侧目录跨版位置：编码 / 定位 / 放弃恢复的规则在共享的 docs/design/rail-sync.js（契约见 board-shell.md §4）。 */
const railCtx = () => ({
  container: $('.s9-rail'),
  items: () => $$('#rail-nav .s9-nav-item'),
  titleOf: (el) => (el.querySelector('.s9-nav-title') || el).textContent,
});
S9.railState = () => (window.HAM_DESIGN_RAIL ? window.HAM_DESIGN_RAIL.capture(railCtx()) : '');
S9.restoreRail = (value) => {
  if (window.HAM_DESIGN_RAIL) window.HAM_DESIGN_RAIL.restore({ ...railCtx(), value });
};

S9.railQuery = '';
S9.applyRailFilter = () => {
  const q = String(S9.railQuery || '').trim().toLowerCase();
  $$('#rail-nav .s9-nav-item').forEach(el => {
    const page = S9.pages.find(p => p.id === el.dataset.board);
    const haystack = page ? `${page.title} ${page.route} ${page.group}` : el.textContent;
    el.hidden = Boolean(q) && !haystack.toLowerCase().includes(q);
  });
  $$('#rail-nav .s9-group').forEach(g => {
    g.hidden = !Array.from(g.querySelectorAll('.s9-nav-item')).some(el => !el.hidden);
  });
};

S9.statusText = () => {
  const s = S9.state;
  $('#status').dataset.state = S9.stateToken(s.status);
  $('#status-word').textContent = s.status;
  $('#status-freq').textContent = `${s.freq.toFixed(3)} MHz · S${Math.min(s.sValue, 9)}${s.sValue > 9 ? '+20' : ''} · BAND ${s.band}`;
};

S9.setScheme = (id) => {
  S9.state.scheme = S9.SCHEMES.some(([sid]) => sid === id) ? id : 'classic';
  S9.syncChrome();
};

S9.syncLiveBg = () => {
  const root = document.documentElement;
  root.dataset.liveBgPref = S9.state.liveBg || 'auto';
  root.dataset.liveBg = S9.liveBgTier();
  // 首页首屏自带传播模拟：与产品同口径，home 板收起与示意同构的层，只留星空、呼吸星点与地球地平线。
  if (S9.state.board === 'home') root.dataset.liveBgQuiet = 'home';
  else root.removeAttribute('data-live-bg-quiet');
  // 静默档与首页不保留换页脉冲的触发属性，之后恢复时不会补播一次旧脉冲；浅色照常播。
  if (root.dataset.liveBg === 'static' || root.dataset.liveBgQuiet === 'home') {
    root.removeAttribute('data-live-bg-burst');
  }
};

/* 切板时给动态背景一次性的信标脉冲（对齐产品换页写 html[data-live-bg-burst]）：
   摘属性 → 强制回流 → 挂属性，动画重播一遍后自然停在透明态；静默 / 首页不写，浅色照常播。 */
S9.burstLiveBg = () => {
  const root = document.documentElement;
  if (root.dataset.liveBg === 'static' || S9.state.board === 'home') return;
  const layer = document.querySelector('.s9-live-bg');
  if (!layer) return;
  root.removeAttribute('data-live-bg-burst');
  void layer.getBoundingClientRect();
  root.setAttribute('data-live-bg-burst', '');
};

S9.syncChrome = () => {
  const s = S9.state;
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.dataset.scheme = s.scheme || 'classic';
  $$('.s9-scheme-select').forEach(el => { el.value = s.scheme || 'classic'; });
  document.documentElement.dataset.grid = String(s.grid);
  document.documentElement.dataset.reduce = String(s.reduce);
  document.documentElement.dataset.palette = s.palette;
  document.documentElement.dataset.anim = S9.isReduced() ? 'off' : 'on';
  S9.syncLiveBg();
  $('[data-act="grid"]').dataset.on = String(s.grid);
  $('[data-act="reduce"]').dataset.on = String(s.reduce);
  S9.syncViewportButton();
  S9.syncViewportControls();
  $$('[data-act="theme"]').forEach(el => {
    el.dataset.on = s.theme === 'light' ? '1' : '0';
    if (el.classList.contains('s9-switch')) el.setAttribute('aria-checked', String(s.theme === 'light'));
    if (el.classList.contains('s9-tool')) el.textContent = s.theme === 'light' ? 'LIGHT' : 'DARK';
  });
  S9.refreshScale();
  S9.statusText();
  S9.postPreviewSync();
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

/* ---------- 视口预览（移动端手机壳 + 任意宽度嵌入 iframe） ----------
   宽度状态只有 S9.state.mobileWidth 一份：桌面 = mobile 0；固定宽度 = mobile 1。
   ≤480 继续用板内 .s9-mobile-shell（测试与既有 360/390/480 规则不变），
   >480 用嵌入 iframe 让页面真实的 @media 断点按所选宽度响应。 */
S9.previewModeFor = () => {
  if (S9.embed || !S9.state.mobile) return 'desktop';
  return S9.clampViewportWidth(S9.state.mobileWidth) > S9.VIEWPORT.inlineMax ? 'embed' : 'inline';
};

S9.previewFrameSrc = (p) => {
  const params = new URLSearchParams({
    embed: '1',
    theme: S9.state.theme === 'light' ? 'light' : 'dark',
    scheme: S9.state.scheme || 'classic',
    board: p.id,
  });
  return `s9-console-design.html?${params.toString()}#/${p.id}`;
};

S9.resizeHandleHtml = (width) => `<div class="s9-vp-resize" role="separator" tabindex="0" aria-orientation="vertical" aria-label="拖动调节视口宽度（方向键每次 10px）" aria-valuemin="${S9.VIEWPORT.min}" aria-valuemax="${S9.VIEWPORT.max}" aria-valuenow="${width}" data-vw-resize="1"><span class="s9-vp-resize-grip" aria-hidden="true"></span></div>`;

S9.viewportBarHtml = (p, width) => {
  const V = S9.VIEWPORT;
  const presets = V.presets.map((w) => F.chip(String(w), {
    sm: true,
    act: 'mobile-width',
    data: { w },
    on: width === w,
    extra: `aria-label="${w} 像素" aria-pressed="${width === w}"`,
  })).join('');
  return `<div class="s9-viewport-bar" role="region" aria-label="视口预览工具">
    <span class="s9-label">VIEWPORT PREVIEW · <span data-vp-title>${escText(p.title)}</span></span>
    <div class="s9-row s9-vp-presets" role="group" aria-label="视口宽度预设">${presets}</div>
    <div class="s9-vp-range">${F.slider({
      min: V.min,
      max: V.max,
      step: V.step,
      value: width,
      ariaLabel: '视口宽度',
      ariaValueText: `${width} 像素`,
      data: { vwRange: 1 },
    })}</div>
    <span class="s9-vp-num">${F.input({
      type: 'number',
      value: width,
      inputMode: 'numeric',
      ariaLabel: '自定义视口宽度（像素）',
      data: { vwInput: 1 },
      extra: `min="${V.min}" max="${V.max}" step="1"`,
    })}<span class="s9-label">PX</span></span>
    ${F.chip('桌面', { sm: true, act: 'viewport-desktop', extra: 'title="退出视口预览，回到桌面视图"' })}
  </div>`;
};

S9.syncViewportButton = () => {
  const s = S9.state;
  const w = S9.clampViewportWidth(s.mobileWidth);
  $$('[data-act="mobile-view"]').forEach((el) => {
    el.dataset.on = String(s.mobile);
    el.setAttribute('aria-pressed', String(!!s.mobile));
    const label = el.querySelector('[data-vp-label]');
    if (label) label.textContent = s.mobile ? `${w} PX` : 'VIEWPORT';
    el.title = s.mobile ? '退出视口预览回到桌面（快捷键 M）' : '进入视口预览，可自由调节宽度（快捷键 M）';
  });
};

S9.syncViewportControls = () => {
  const w = S9.clampViewportWidth(S9.state.mobileWidth);
  const board = $('#board');
  if (board) board.dataset.mw = String(w);
  $$('.s9-mobile-shell, .s9-preview-shell').forEach((el) => el.style.setProperty('--mw', `${w}px`));
  $$('[data-act="mobile-width"]').forEach((el) => {
    const on = Number(el.dataset.w) === w;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-pressed', String(on));
  });
  $$('[data-vw-range]').forEach((sl) => {
    S9.syncSliderDom(sl, w, `${w} px`, String(w));
    sl.setAttribute('aria-valuetext', `${w} 像素`);
  });
  $$('[data-vw-input]').forEach((input) => {
    if (document.activeElement !== input) input.value = String(w);
  });
  $$('[data-vw-resize]').forEach((h) => h.setAttribute('aria-valuenow', String(w)));
};

S9.postPreviewSync = () => {
  const frame = $('#board .s9-preview-frame');
  if (!frame || !frame.contentWindow) return;
  const s = S9.state;
  frame.contentWindow.postMessage({
    type: 's9-preview-sync',
    board: s.board,
    theme: s.theme === 'light' ? 'light' : 'dark',
    scheme: s.scheme || 'classic',
    liveBg: s.liveBg || 'auto',
  }, location.origin === 'null' ? '*' : location.origin);
};

S9.commitPreviewWidth = () => {
  if (S9.embed) return false;
  const mode = S9.previewModeFor();
  if (mode !== S9.previewMode) {
    S9.render();
    return true;
  }
  S9.renderedView = `${S9.state.mobile ? 1 : 0}-${S9.clampViewportWidth(S9.state.mobileWidth)}`;
  return false;
};

S9.setPreviewWidth = (next, opt = {}) => {
  if (S9.embed) return;
  const s = S9.state;
  s.mobileWidth = S9.clampViewportWidth(next);
  if (opt.enter !== false) s.mobile = 1;
  S9.syncViewportControls();
  S9.syncViewportButton();
  S9.syncLiveBg();
  if (opt.commit) S9.commitPreviewWidth();
};

S9.render = () => {
  // 全量替换 #board 之前先把浮层立刻归位，避免挂在 body 上的面板变成孤儿
  S9.pkLayerSweep();
  const p = S9.pages.find(x => x.id === S9.state.board) || S9.pages[0];
  S9.state.mobileWidth = S9.clampViewportWidth(S9.state.mobileWidth);
  const previewMode = S9.previewModeFor();
  const crumbGroup = $('#crumb-group');
  if (crumbGroup) crumbGroup.textContent = p.group;
  const crumbTitle = $('#crumb-title');
  if (crumbTitle) crumbTitle.textContent = p.title;
  const crumbRoute = $('#crumb-route');
  if (crumbRoute) crumbRoute.textContent = p.route;
  const enter = S9.renderedBoard !== p.id;
  const viewKey = `${S9.state.mobile ? 1 : 0}-${S9.state.mobileWidth}`;
  const viewChanged = S9.renderedView !== viewKey;
  const resetScroll = enter || viewChanged;
  const board = $('#board');
  board.dataset.board = p.id;
  const canvas = $('.s9-canvas');
  // 嵌入预览已装载时只更新外壳 / 工具栏并给 iframe 发同步消息：
  // 换板、切主题 / 配色都不重载 341 个脚本，宽度拖拽只改外壳 CSS 宽度。
  if (previewMode === 'embed' && S9.previewMode === 'embed' && board.querySelector('.s9-preview-frame')) {
    board.dataset.enter = '0';
    board.dataset.view = 'mobile';
    board.dataset.mw = String(S9.state.mobileWidth);
    $$('#board [data-vp-title]').forEach((el) => { el.textContent = p.title; });
    S9.renderRail();
    S9.syncChrome();
    document.title = `S9 CONSOLE · ${p.title}`;
    const hash = `#/${p.id}`;
    if (location.hash !== hash) {
      try { history.replaceState(null, '', hash); } catch (err) { /* file:// 下忽略地址栏同步 */ }
    }
    if (resetScroll) canvas.scrollTop = 0;
    S9.renderedBoard = p.id;
    S9.renderedView = viewKey;
    return;
  }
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
  // 页面本身 = 站点 header + 正文 + 站点 footer；页面函数大多已经自带 F.frame，
  // 只有不带 frame 的规格 / 组件板由这里补一份，避免出现两条站点 header。
  const inner = body.includes('class="s9-frame"') ? body : `${F.frame()}${body}`;
  // 板头整块搬到外壳面包屑后，这里补回它原先承担的两件事：
  // 1. 一级标题 —— 面包屑标题是 <b>，没有 h1 的话每块板都缺标题层级；
  // 2. 手绘板（非 pg_*）的示意数据声明 —— 读数全是示意值，必须随板可见（见 core.js 的「必须标注」）。
  const pageTitle = `<h1 class="s9-sr-only">${p.title}</h1>`;
  const sampleNote = p.route.startsWith('/') && !p.id.startsWith('pg_')
    ? `<div class="s9-sample-note">${F.note('手绘板内的具体读数均为示意样本 · 非业务读数；实际取值以 S9.routeDataContract 的数据源与空态策略为准。')}</div>`
    : '';
  const page = `<div class="s9-page-shell">${pageTitle}<div class="s9-board-body">${inner}</div>${sampleNote}${F.pageFoot()}</div>`;
  // 视口预览不是缩放整页：≤480 把这一页装进真实宽度的手机壳，再由
  // #board[data-view='mobile'] 的属性规则重排；>480 装进同宽 iframe，由页面真实 @media 断点响应。
  const previewWidth = S9.state.mobileWidth;
  const viewportBar = S9.state.mobile ? S9.viewportBarHtml(p, previewWidth) : '';
  const content = previewMode === 'inline' ? `
    ${viewportBar}
    <div class="s9-mobile-shell" style="--mw:${previewWidth}px">
      <div class="s9-mobile-notch"></div>
      <div class="s9-mobile-screen">${page}</div>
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
      ${S9.resizeHandleHtml(previewWidth)}
    </div>` : previewMode === 'embed' ? `
    ${viewportBar}
    <div class="s9-preview-shell" style="--mw:${previewWidth}px">
      <div class="s9-preview-screen">
        <iframe class="s9-preview-frame" title="视口预览 · ${escText(p.title)} · ${previewWidth}px" src="${S9.previewFrameSrc(p)}"></iframe>
      </div>
      ${S9.resizeHandleHtml(previewWidth)}
    </div>` : page;
  board.innerHTML = content;
  if (window.HAM_RESPONSIVE_SVG) window.HAM_RESPONSIVE_SVG.mount(board);
  if (previewMode === 'embed') {
    const frame = board.querySelector('.s9-preview-frame');
    if (frame) {
      frame.addEventListener('load', () => {
        frame.dataset.ready = '1';
        S9.postPreviewSync();
      });
    }
  }
  // 桌面视图：站点 header 提到 #board 顶层（页壳之外），才能横向铺满主区并与版心对齐；
  // 手机预览里的 header 仍留在手机屏内，不参与这条重排。
  if (!S9.state.mobile) {
    const frame = board.querySelector('.s9-page-shell .s9-board-body > .s9-frame');
    if (frame) board.insertBefore(frame, board.firstElementChild);
  }
  // 数据契约属性由渲染层统一补齐：各页面手写的只有少数几页，漏写的页面没法被 e2e / 审计脚本按同一口径检查。
  // 页面自己已经写了的保持原值（手写的来源描述可能比通用契约更具体）。
  if (p.route.startsWith('/')) {
    const root = board.querySelector('.s9-page');
    if (root) {
      const contract = S9.routeDataContract(p.route, p.key);
      const defaults = {
        'data-route-board': p.id,
        'data-data-source': contract.source,
        'data-availability': contract.availability,
      };
      Object.entries(defaults).forEach(([name, value]) => {
        if (!root.hasAttribute(name)) root.setAttribute(name, value);
      });
    }
  }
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
  if (previewMode !== 'embed') {
    if (p.id === 'home') {
      const root = $('#board .s9-home');
      if (root) root.dataset.enter = enter ? '1' : '0';
      S9.playHome(enter);
    } else {
      S9.stopHome();
    }
  } else {
    S9.stopHome();
  }
  S9.renderedBoard = p.id;
  S9.renderedView = viewKey;
  S9.previewMode = previewMode;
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
  if (previewMode !== 'embed' && enter) S9.animateCounts(board);
};

S9.setBoard = (id) => {
  if (!S9.pages.some(p => p.id === id)) return;
  const previous = S9.state.board;
  if (id !== 'pg_daily_challenge') S9.stopDailyTimer();
  S9.state.board = id;
  S9.render();
  // 键盘换板不走 click 委托，屏内 Dialog 的 inert / aria-hidden 在这里同步
  S9.syncPortalA11y();
  // 首屏（同一块 / 尚未有上一块）不播，只在真正切板时给背景一次脉冲。
  if (previous && previous !== id) S9.burstLiveBg();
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
  // 每页按自己的路由调谐，省去全局「更多」面板以免重复 id；不改正在浏览的板。
  try {
    $('#print-stack').innerHTML = S9.pages.map((p, i) => {
      S9.printPage = p;
      return `
        <section class="s9-print-page">
          <div class="s9-print-head">S9 CONSOLE · ${pad(i + 1)} / ${pad(S9.pages.length)} · ${p.title} · ${p.route} · SIG ${p.sig} · ${p.note}</div>
          ${F.head(p)}<div class="s9-board-body">${S9.B[p.id]()}</div>
        </section>`;
    }).join('');
  } finally {
    S9.printPage = null;
  }
};

S9.printAll = () => {
  S9.buildPrint();
  window.print();
};
