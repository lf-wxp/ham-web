(function () {
  const P = window.PRESS;
  const root = document.documentElement;
  const board = document.getElementById('board');
  const nav = document.getElementById('nav');
  const titleEl = document.getElementById('title');
  const groupEl = document.getElementById('group');
  const pathEl = document.getElementById('path');
  const sigEl = document.getElementById('sig');
  const countEl = document.getElementById('count');
  const search = document.getElementById('q');
  const themeBtn = document.getElementById('theme');
  const viewBtn = document.getElementById('view');
  const menuBtn = document.getElementById('menu');
  const scrim = document.getElementById('scrim');
  const gridBtn = document.getElementById('grid');
  const reduceBtn = document.getElementById('reduce');
  const paletteBtn = document.getElementById('palette-open');
  const drawerBtn = document.getElementById('drawer-open');
  const printBtn = document.getElementById('print');
  const paletteLayer = document.getElementById('palette');
  const settingsLayer = document.getElementById('settings');
  const paletteQ = document.getElementById('palette-q');
  const paletteResults = document.getElementById('palette-results');
  const schemeSelect = document.getElementById('scheme');
  const setScheme = document.getElementById('set-scheme');
  const setGrid = document.getElementById('set-grid');
  const setReduce = document.getElementById('set-reduce');
  const setTheme = document.getElementById('set-theme');
  const setView = document.getElementById('set-view');
  const pageCssLink = document.getElementById('s9-page-css');

  const qp = new URLSearchParams(location.search);
  const embed = qp.get('embed') === '1';
  if (embed) document.body.dataset.embed = '1';

  const SCHEME_LIST = window.HAM_DESIGN_SCHEMES && window.HAM_DESIGN_SCHEMES.length
    ? window.HAM_DESIGN_SCHEMES
    : (console.warn('color-schemes.js 未加载或为空：配色方案只剩 classic'), [['classic', '经典像素']]);
  const SCHEMES = SCHEME_LIST.map(([id, label]) => ({ id, label }));
  const SCHEME_IDS = SCHEMES.map((item) => item.id);
  const fillSchemeOptions = (select) => {
    if (!select) return;
    select.textContent = '';
    SCHEMES.forEach(({ id, label }) => {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = label;
      select.appendChild(option);
    });
  };
  fillSchemeOptions(schemeSelect);
  fillSchemeOptions(setScheme);

  const state = {
    view: qp.get('view') === 'mobile' ? 'mobile' : 'desktop',
    s9Board: qp.get('board') || '',
    scheme: SCHEME_IDS.includes(qp.get('scheme')) ? qp.get('scheme') : 'classic',
    grid: true,
    reduce: false,
  };
  const isMobilePreview = () => state.view === 'mobile' && !embed;
  let pixelArtFrame = 0;
  const schedulePixelArt = () => {
    if (!P.pixelArt || !board) return;
    if (pixelArtFrame) return;
    pixelArtFrame = requestAnimationFrame(() => {
      pixelArtFrame = 0;
      // 移动预览态下 #board 被隐藏，尺寸为 0 无法过滤 SVG；等切回桌面时重新调度。
      if (isMobilePreview()) return;
      P.pixelArt.apply(board);
    });
  };
  // 画布按「当时」的宽度取样；视口宽度变了（含侧栏开合）要重算，否则只是被 CSS 拉伸、颗粒大小不对。
  let lastBoardWidth = 0;
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const width = board ? Math.round(board.getBoundingClientRect().width) : 0;
      if (!width || width === lastBoardWidth) return;
      lastBoardWidth = width;
      schedulePixelArt();
    }, 200);
  });
  const applyScheme = (id, options = {}) => {
    state.scheme = SCHEME_IDS.includes(id) ? id : 'classic';
    root.dataset.scheme = state.scheme;
    if (schemeSelect) schemeSelect.value = state.scheme;
    if (setScheme) setScheme.value = state.scheme;
    schedulePixelArt();
    if (options.refreshView !== false && isMobilePreview()) applyView(canonicalPath());
  };

  const qTheme = qp.get('theme');
  if (qTheme === 'light' || qTheme === 'dark') {
    root.dataset.theme = qTheme === 'light' ? 'day' : 'night';
  }
  if (qTheme === 'day' || qTheme === 'night') {
    root.dataset.theme = qTheme;
  }

  const total = P.manifest.length;
  const pad = (n) => String(n).padStart(2, '0');
  const themeLabel = () => (root.dataset.theme === 'night' ? 'DARK' : 'LIGHT');
  if (themeBtn) {
    themeBtn.textContent = themeLabel();
    themeBtn.dataset.on = root.dataset.theme === 'day' ? '1' : '0';
  }

  // 侧栏：与 S9 设计板同一套产品分区；组内保持注册表顺序。
  const groups = [];
  const index = new Map();
  P.manifest.forEach((page, i) => {
    if (!index.has(page.group)) {
      index.set(page.group, []);
      groups.push(page.group);
    }
    index.get(page.group).push({ page, i });
  });

  let productNo = 0;
  let kitNo = 0;
  P.manifest.forEach((page) => {
    if (page.path === '/_spec') page.num = 'M';
    else if (page.master) page.num = 'K' + pad(++kitNo);
    else page.num = pad(++productNo);
  });

  const ORDER = ['规格与思路', '备考闭环', '知识与速查', '传播与设备', '工具与实时', '站点直链', '全局与组件'];
  const rank = (group) => {
    const i = ORDER.indexOf(group);
    return i === -1 ? 99 : i;
  };
  groups.sort((a, b) => rank(a) - rank(b));

  nav.innerHTML = groups.map((group) => {
    const pages = index.get(group);
    return `<details class="pr-group" open>
      <summary><span>${group}</span><span class="pr-group-n">${pages.length}</span></summary>
      ${pages.map(({ page, i }) => `<a class="pr-link" href="#${page.path}" data-path="${page.path}" data-search="${page.title} ${page.path} ${group}">
        <span class="pr-link-num">${page.num}</span>
        <span class="pr-link-title">${page.title}</span>
      </a>`).join('')}
    </details>`;
  }).join('');

  const links = [...nav.querySelectorAll('.pr-link')];
  const details = [...nav.querySelectorAll('.pr-group')];

  // 左侧目录跨版位置：编码 / 定位 / 放弃恢复的规则在共享的 docs/design/rail-sync.js（契约见 board-shell.md §4）。
  const RAIL = window.HAM_DESIGN_RAIL;
  const railCtx = () => ({
    container: nav,
    items: () => links,
    titleOf: (el) => (el.querySelector('.pr-link-title') || el).textContent,
  });
  const railState = () => (RAIL ? RAIL.capture(railCtx()) : '');
  // 目标条目所在分组被用户折叠时先展开，否则量不到位置。
  const restoreRail = (value) => {
    if (RAIL) RAIL.restore({ ...railCtx(), value, reveal: (el) => { const g = el.closest('details'); if (g) g.open = true; } });
  };
  const pendingRail = qp.get('rail') || '';

  const currentPath = () => {
    // 手敲或外链带来的 hash 可能是非法的百分号序列：decodeURIComponent 会抛 URIError，
    // 启动期抛出就是整块设计板白屏，所以解码失败按「没有 hash」回到首页。
    let raw = '';
    try {
      raw = decodeURIComponent(location.hash.replace(/^#/, ''));
    } catch (_) {
      raw = '';
    }
    return raw && raw.charAt(0) === '/' ? raw : '/';
  };

  const findPage = (path) => P.manifest.find((page) => page.path === path) || P.manifest.find((page) => page.path === '/');
  // 视图重建只认清单里的规范路径，不把地址栏的原始文本带进 DOM。
  const canonicalPath = () => findPage(currentPath()).path;

  const markActive = (path) => {
    links.forEach((link) => {
      if (link.dataset.path === path) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };

  const loadPage = (page) => new Promise((resolve, reject) => {
    // K01–K10 共用 spec.js，按落到 /_spec 的键去重，避免每次点组件入口都重拉同一个文件。
    const key = page.master ? '/_spec' : page.path;
    if (P.pages[key]) {
      resolve(P.pages[key]);
      return;
    }
    const script = document.createElement('script');
    script.src = 'press/pages/' + page.file + '.js';
    script.onload = () => resolve(P.pages[page.master ? '/_spec' : page.path]);
    script.onerror = () => reject(new Error('无法加载 ' + script.src));
    document.head.appendChild(script);
  });

  // 逐页嵌入样式：185 个 S9 嵌入页分别加载自己的 page-specific 规则，不再全量加载 4MB S9 CSS。
  const loadPageCss = (page) => new Promise((resolve) => {
    if (!pageCssLink) {
      resolve();
      return;
    }
    const href = page.file && page.file !== 'home' && page.file !== 'spec'
      ? 'press/s9-pages/' + page.file + '.css'
      : '';
    if (!href) {
      pageCssLink.disabled = true;
      pageCssLink.removeAttribute('href');
      pageCssLink.dataset.href = '';
      resolve();
      return;
    }
    if (pageCssLink.dataset.href === href) {
      pageCssLink.disabled = false;
      resolve();
      return;
    }
    const seq = (loadPageCss.seq = (loadPageCss.seq || 0) + 1);
    const finish = () => {
      if (seq !== loadPageCss.seq) return;
      pageCssLink.dataset.href = href;
      pageCssLink.disabled = false;
      resolve();
    };
    pageCssLink.disabled = false;
    pageCssLink.onload = finish;
    pageCssLink.onerror = () => {
      if (seq !== loadPageCss.seq) return;
      console.warn('无法加载页面样式：' + href);
      pageCssLink.dataset.href = '';
      pageCssLink.removeAttribute('href');
      resolve();
    };
    pageCssLink.href = href;
  });

  // 嵌入的 S9 页面只做静态视觉展示：阻止链接 / 表单控件响应，并保留可读文本（不使用 inert 以免读屏丢内容）。
  // 只冻结「会响应操作的东西」；带 tabindex 的可滚动区域不动，否则键盘用户滚不了那块内容。
  const EMBED_CONTROLS = 'a[href], button, input, select, textarea, [data-act], [contenteditable="true"],'
    + ' [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], [role="option"]';
  const freezeEmbed = (container) => {
    container.querySelectorAll('.pp-s9-embed').forEach((embedRoot) => {
      embedRoot.querySelectorAll(EMBED_CONTROLS).forEach((el) => {
        el.setAttribute('tabindex', '-1');
        if (el.matches('a[href], button, input, select, textarea')) el.setAttribute('aria-disabled', 'true');
        if (el.matches('input:not([type="checkbox"]):not([type="radio"]), textarea')) el.readOnly = true;
      });
    });
  };
  if (!window.__ppEmbedStaticBound) {
    window.__ppEmbedStaticBound = true;
    const embedControls = EMBED_CONTROLS.split(',').map((part) => `.pp-s9-embed ${part.trim()}`).join(', ');
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target && target.closest(embedControls)) event.preventDefault();
    });
  }

  const applyChrome = () => {
    const night = root.dataset.theme === 'night';
    root.dataset.scheme = state.scheme;
    if (schemeSelect) schemeSelect.value = state.scheme;
    if (setScheme) setScheme.value = state.scheme;
    root.dataset.grid = state.grid ? '1' : '0';
    root.dataset.reduce = state.reduce ? '1' : '0';
    if (gridBtn) gridBtn.dataset.on = state.grid ? '1' : '0';
    if (reduceBtn) reduceBtn.dataset.on = state.reduce ? '1' : '0';
    if (themeBtn) {
      themeBtn.textContent = night ? 'DARK' : 'LIGHT';
      themeBtn.dataset.on = night ? '0' : '1';
    }
    if (setGrid) {
      setGrid.textContent = state.grid ? 'ON' : 'OFF';
      setGrid.setAttribute('aria-pressed', String(state.grid));
    }
    if (setReduce) {
      setReduce.textContent = state.reduce ? 'ON' : 'OFF';
      setReduce.setAttribute('aria-pressed', String(state.reduce));
    }
    if (setTheme) setTheme.textContent = night ? 'DARK' : 'LIGHT';
    if (setView) {
      setView.textContent = state.view === 'mobile' ? 'MOBILE' : 'DESKTOP';
      setView.setAttribute('aria-pressed', String(state.view === 'mobile'));
    }
  };

  const toggleTheme = () => {
    root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night';
    applyChrome();
    schedulePixelArt();
    if (isMobilePreview()) applyView(canonicalPath());
  };

  const toggleView = () => {
    state.view = state.view === 'mobile' ? 'desktop' : 'mobile';
    applyView(canonicalPath());
    applyChrome();
    if (state.view === 'desktop') schedulePixelArt();
  };

  const closeOverlays = () => {
    const active = document.activeElement;
    if (active && ((paletteLayer && paletteLayer.contains(active)) || (settingsLayer && settingsLayer.contains(active)))) {
      active.blur();
    }
    if (paletteLayer) paletteLayer.hidden = true;
    if (settingsLayer) settingsLayer.hidden = true;
  };

  const paletteItems = () => {
    const q = (paletteQ.value || '').trim().toLowerCase();
    const rows = P.manifest.filter((page) => !q
      || page.title.toLowerCase().includes(q)
      || page.path.toLowerCase().includes(q)
      || page.group.toLowerCase().includes(q)).slice(0, 12);
    paletteResults.innerHTML = rows.length
      ? rows.map((page) => `<button class="pr-palette-item" type="button" data-path="${page.path}">
          <span><b>${page.title}</b><em>${page.group}</em></span>
          <code>${page.path}</code>
        </button>`).join('')
      : '<p class="pp-note">没有命中。</p>';
  };

  const openPalette = () => {
    if (!paletteLayer) return;
    closeOverlays();
    paletteLayer.hidden = false;
    paletteQ.value = '';
    paletteItems();
    paletteQ.focus();
  };

  const openSettings = () => {
    if (!settingsLayer) return;
    closeOverlays();
    settingsLayer.hidden = false;
    applyChrome();
  };

  const applyView = (path) => {
    const old = board.querySelector('.pr-mobile-stage');
    if (old) old.remove();
    board.dataset.view = state.view;
    document.body.dataset.view = state.view;
    if (viewBtn) {
      viewBtn.dataset.on = state.view === 'mobile' ? '1' : '0';
      viewBtn.setAttribute('aria-pressed', String(state.view === 'mobile'));
    }
    if (embed || state.view !== 'mobile') return;
    const stage = document.createElement('div');
    stage.className = 'pr-mobile-stage';
    const theme = root.dataset.theme === 'night' ? 'night' : 'day';
    // 用 DOM API 设属性而不是拼 HTML：path 即使将来不再来自清单，也不会逃出属性。
    const phone = document.createElement('div');
    phone.className = 'pr-phone';
    const frame = document.createElement('iframe');
    frame.title = '移动端预览 · ' + path;
    frame.src = 'pixel-press.html?embed=1&theme=' + theme + '&scheme=' + encodeURIComponent(state.scheme) + '#' + encodeURI(path);
    phone.appendChild(frame);
    const note = document.createElement('p');
    note.className = 'pr-phone-note';
    note.textContent = '390 × 844 · 当前页面 · 与桌面视图共用同一路由';
    stage.append(phone, note);
    board.appendChild(stage);
  };

  let renderSeq = 0;
  const render = async (path) => {
    const seq = ++renderSeq;
    if (P.lab && P.lab.destroy) P.lab.destroy();
    const page = findPage(path);
    markActive(page.path);
    groupEl.textContent = page.group;
    titleEl.textContent = page.title;
    pathEl.textContent = page.path;
    sigEl.textContent = page.signature;
    document.title = page.title + ' · PIXEL PRESS';
    if (page.s9) state.s9Board = page.s9;
    else if (path !== '/') state.s9Board = '';
    board.innerHTML = '<p class="pp-loading">正在装载 ' + page.title + '…</p>';
    try {
      // 清单条目统一 custom: true 并按需装载页面脚本；P.layouts 仅保留给未来新增的 custom:false 路由。
      const cssReady = loadPageCss(page);
      const source = page.custom ? await loadPage(page) : null;
      await cssReady;
      if (seq !== renderSeq) return;
      const html = source && source.render ? source.render() : P.layouts[page.layout](page);
      board.innerHTML = `${P.pageHead(page)}${html}${P.pageFoot()}`;
      freezeEmbed(board);
      if (source && source.mount) source.mount();
      schedulePixelArt();
      applyView(page.path);
      if (page.anchor) {
        requestAnimationFrame(() => {
          document.getElementById('master-' + page.anchor)?.scrollIntoView({ block: 'start' });
        });
      }
    } catch (error) {
      if (seq !== renderSeq) return;
      board.innerHTML = '<div class="pp-panel pp-panel--inner"><div class="pp-inner"><h2 class="pp-title">装载失败</h2><p class="pp-note"></p></div></div>';
      board.querySelector('.pp-note').textContent = error.message;
    }
    if (seq !== renderSeq) return;
    const main = document.querySelector('.pr-main');
    if (main) main.scrollTop = 0;
    document.body.dataset.rail = 'closed';
  };

  window.addEventListener('hashchange', () => render(currentPath()));

  if (search) {
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      links.forEach((link) => {
        const hit = !q || link.dataset.search.toLowerCase().includes(q);
        link.hidden = !hit;
        if (hit) shown += 1;
      });
      details.forEach((group) => {
        const visible = [...group.querySelectorAll('.pr-link')].some((link) => !link.hidden);
        group.hidden = !visible;
        if (q && visible) group.open = true;
      });
      if (countEl) countEl.textContent = q ? shown + ' / ' + total : total + ' PAGES';
    });
  }

  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  if (schemeSelect) schemeSelect.addEventListener('change', () => applyScheme(schemeSelect.value));
  if (setScheme) setScheme.addEventListener('change', () => applyScheme(setScheme.value));
  if (viewBtn) viewBtn.addEventListener('click', toggleView);
  if (gridBtn) gridBtn.addEventListener('click', () => { state.grid = !state.grid; applyChrome(); });
  if (reduceBtn) reduceBtn.addEventListener('click', () => { state.reduce = !state.reduce; applyChrome(); });
  if (printBtn) printBtn.addEventListener('click', () => window.print());
  if (paletteBtn) paletteBtn.addEventListener('click', openPalette);
  if (drawerBtn) drawerBtn.addEventListener('click', openSettings);
  if (paletteQ) paletteQ.addEventListener('input', paletteItems);
  if (paletteQ) paletteQ.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const first = paletteResults.querySelector('.pr-palette-item');
      if (first) first.click();
    }
  });
  if (paletteResults) paletteResults.addEventListener('click', (event) => {
    const item = event.target.closest('.pr-palette-item');
    if (!item) return;
    location.hash = item.dataset.path;
    closeOverlays();
  });
  if (setGrid) setGrid.addEventListener('click', () => { state.grid = !state.grid; applyChrome(); });
  if (setReduce) setReduce.addEventListener('click', () => { state.reduce = !state.reduce; applyChrome(); });
  if (setTheme) setTheme.addEventListener('click', toggleTheme);
  if (setView) setView.addEventListener('click', toggleView);
  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', closeOverlays);
  });
  [paletteLayer, settingsLayer].forEach((layer) => {
    if (layer) layer.addEventListener('click', (event) => {
      if (event.target === layer) closeOverlays();
    });
  });
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette();
      return;
    }
    if (event.key === 'Escape') {
      closeOverlays();
      return;
    }
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (!typing && event.key.toLowerCase() === 'm') toggleView();
  });

  document.querySelectorAll('[data-skin]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.skin === 'pixel') return;
      const theme = root.dataset.theme === 'night' ? 'dark' : 'light';
      const params = new URLSearchParams({
        route: canonicalPath(),
        theme,
        scheme: state.scheme,
        view: state.view,
      });
      const rail = railState();
      if (rail) params.set('rail', rail);
      const current = findPage(currentPath());
      if (state.s9Board && (current.path === '/' || current.master)) params.set('board', state.s9Board);
      location.href = '../modern/s9-console-design.html?' + params.toString();
    });
  });

  board.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page-act]');
    if (!button) return;
    if (button.dataset.pageAct === 'palette') openPalette();
    if (button.dataset.pageAct === 'settings') openSettings();
  });

  menuBtn.addEventListener('click', () => {
    document.body.dataset.rail = document.body.dataset.rail === 'open' ? 'closed' : 'open';
  });
  scrim.addEventListener('click', () => { document.body.dataset.rail = 'closed'; });
  const closeBtn = document.getElementById('close');
  if (closeBtn) closeBtn.addEventListener('click', () => { document.body.dataset.rail = 'closed'; });

  applyScheme(state.scheme, { refreshView: false });
  applyChrome();
  render(currentPath());
  if (pendingRail && RAIL) RAIL.restoreWhenSettled(nav, () => restoreRail(pendingRail));
})();
