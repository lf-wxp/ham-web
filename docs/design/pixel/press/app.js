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
  const viewLabel = document.getElementById('view-label');
  const menuBtn = document.getElementById('menu');
  const scrim = document.getElementById('scrim');
  const gridBtn = document.getElementById('grid');
  const reduceBtn = document.getElementById('reduce');
  const paletteBtn = document.getElementById('palette-open');
  const drawerBtn = document.getElementById('drawer-open');
  const printBtn = document.getElementById('print');
  const paletteLayer = document.getElementById('palette');
  const settingsLayer = document.getElementById('settings');
  const moreLayer = document.getElementById('more-layer');
  const morePanel = document.getElementById('pp-more-panel');
  const moreQ = document.getElementById('pp-more-q');
  const moreBody = document.getElementById('pp-more-body');
  const moreMeta = document.getElementById('pp-more-meta');
  const moreNote = document.getElementById('pp-more-note');
  const paletteQ = document.getElementById('palette-q');
  const paletteResults = document.getElementById('palette-results');
  const schemeSelect = document.getElementById('scheme');
  const setScheme = document.getElementById('set-scheme');
  const setGrid = document.getElementById('set-grid');
  const setReduce = document.getElementById('set-reduce');
  const setTheme = document.getElementById('set-theme');
  const setView = document.getElementById('set-view');
  const setViewRange = document.getElementById('set-view-range');
  const setViewWidth = document.getElementById('set-view-width');
  const pageCssLink = document.getElementById('s9-page-css');

  const qp = new URLSearchParams(location.search);
  const embed = qp.get('embed') === '1';
  if (embed) document.body.dataset.embed = '1';

  // 视口宽度与 board-shell.md 同源：320–1600，默认软键盘宽度 390；w 参数优先于旧的 view=mobile。
  const VIEW_MIN = 320;
  const VIEW_MAX = 1600;
  const VIEW_STEP = 10;
  const VIEW_DEFAULT = 390;
  const VIEW_PRESETS = [360, 390, 480, 640, 768, 1024, 1280];
  const clampView = (value, fallback = VIEW_DEFAULT) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(VIEW_MAX, Math.max(VIEW_MIN, Math.round(n)));
  };
  const qW = qp.get('w');
  const hasQW = qW !== null && qW.trim() !== '' && Number.isFinite(Number(qW));
  // 嵌入预览 iframe 永远只是页面本体：?embed=1 下的 w / view 参数不应让它进入预览态。
  const initialWidth = embed ? null : (hasQW ? clampView(qW) : (qp.get('view') === 'mobile' ? VIEW_DEFAULT : null));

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
    viewWidth: initialWidth,
    lastWidth: initialWidth ?? VIEW_DEFAULT,
    s9Board: qp.get('board') || '',
    scheme: SCHEME_IDS.includes(qp.get('scheme')) ? qp.get('scheme') : 'classic',
    grid: true,
    reduce: false,
  };
  const isPreview = () => !embed && state.viewWidth !== null;
  if (initialWidth !== null && !embed) {
    document.body.dataset.view = 'preview';
    if (board) board.dataset.view = 'preview';
  }
  let pixelArtFrame = 0;
  const schedulePixelArt = () => {
    if (!P.pixelArt || !board) return;
    if (pixelArtFrame) return;
    pixelArtFrame = requestAnimationFrame(() => {
      pixelArtFrame = 0;
      // 预览态下 #board 被隐藏，尺寸为 0 无法过滤 SVG；等切回桌面时重新调度。
      if (isPreview()) return;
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
    if (options.refreshView !== false && isPreview()) applyView(canonicalPath());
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

  const esc = (value) => String(value).replace(/[&<>"]/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[ch]));
  const hiText = (text, needle) => {
    const safe = esc(text);
    if (!needle) return safe;
    const pattern = esc(needle).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(pattern, 'ig'), (match) => `<mark>${match}</mark>`);
  };
  const searchRank = (title, sub, needle) => {
    if (!needle) return 0;
    const lower = title.toLowerCase();
    if (lower === needle) return 0;
    if (lower.startsWith(needle)) return 1;
    if (lower.includes(needle)) return 2;
    return sub.toLowerCase().includes(needle) ? 3 : 9;
  };
  const routeOfHref = (href) => {
    const path = String(href).split(/[?#]/)[0];
    return P.manifest.some((page) => page.path === path) ? path : '/';
  };

  // 调谐台（⌘K，路由跳转）与全站搜索（/，静态内容）共用 #palette 壳，与 S9 设计板同一分工。
  let paletteMode = 'route';
  let paletteActive = 0;
  let moreTrigger = null;
  let moreActive = 0;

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
    const activeW = state.viewWidth ?? state.lastWidth;
    if (viewLabel) viewLabel.textContent = state.viewWidth ? activeW + ' PX' : 'VIEWPORT';
    if (viewBtn) {
      viewBtn.dataset.on = state.viewWidth ? '1' : '0';
      viewBtn.setAttribute('aria-pressed', String(state.viewWidth !== null));
      viewBtn.title = state.viewWidth
        ? '退出视口预览回到桌面（快捷键 M）'
        : '进入视口预览，可自由调节宽度（快捷键 M）';
    }
    if (setView) {
      setView.textContent = state.viewWidth ? activeW + ' PX' : 'DESKTOP';
      setView.setAttribute('aria-pressed', String(state.viewWidth !== null));
    }
    if (setViewRange && document.activeElement !== setViewRange) setViewRange.value = String(activeW);
    if (setViewWidth && document.activeElement !== setViewWidth) setViewWidth.value = String(activeW);
  };

  const toggleTheme = () => {
    root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night';
    applyChrome();
    schedulePixelArt();
    if (isPreview()) applyView(canonicalPath());
  };

  const exitPreview = () => {
    if (embed || state.viewWidth === null) return;
    state.lastWidth = state.viewWidth;
    state.viewWidth = null;
    applyView(canonicalPath());
    applyChrome();
    schedulePixelArt();
  };

  const enterPreview = (width = state.lastWidth) => {
    if (embed) return;
    state.viewWidth = clampView(width, state.lastWidth);
    state.lastWidth = state.viewWidth;
    applyView(canonicalPath());
    applyChrome();
  };

  const toggleView = () => {
    if (embed) return;
    if (state.viewWidth !== null) exitPreview();
    else enterPreview(state.lastWidth);
  };

  // 预览宽度变化只改外壳 CSS 与工具栏，不重建 iframe / 不触发页面重载。
  const syncPreviewStage = () => {
    const stage = board.querySelector('.pr-preview-stage');
    if (!stage) return;
    const w = state.viewWidth ?? state.lastWidth;
    const frame = stage.querySelector('.pr-preview-frame');
    if (frame) frame.style.setProperty('--vw', w + 'px');
    const size = stage.querySelector('[data-vp-size]');
    if (size) size.textContent = w + ' × 844';
    stage.querySelectorAll('[data-vp-preset]').forEach((btn) => {
      const on = Number(btn.dataset.vpPreset) === w;
      btn.dataset.on = on ? '1' : '0';
      btn.setAttribute('aria-pressed', String(on));
    });
    const range = stage.querySelector('.pr-preview-range');
    if (range && document.activeElement !== range) range.value = String(w);
    const num = stage.querySelector('.pr-preview-num');
    if (num && document.activeElement !== num) num.value = String(w);
    const sep = stage.querySelector('.pr-preview-resize');
    if (sep) sep.setAttribute('aria-valuenow', String(w));
  };

  const setPreviewWidth = (value) => {
    if (embed) return;
    const w = clampView(value, state.viewWidth ?? state.lastWidth);
    const wasPreview = state.viewWidth !== null;
    state.viewWidth = w;
    state.lastWidth = w;
    if (!wasPreview) applyView(canonicalPath());
    syncPreviewStage();
    applyChrome();
  };

  let resizeDrag = null;
  const onResizeMove = (event) => {
    if (!resizeDrag || event.pointerId !== resizeDrag.id) return;
    setPreviewWidth(resizeDrag.startWidth + (event.clientX - resizeDrag.startX));
  };
  const onResizeEnd = (event) => {
    if (!resizeDrag || (event && event.pointerId !== resizeDrag.id)) return;
    resizeDrag = null;
  };
  window.addEventListener('pointermove', onResizeMove);
  window.addEventListener('pointerup', onResizeEnd);
  window.addEventListener('pointercancel', onResizeEnd);

  const closeMore = (restoreFocus = false) => {
    if (!moreLayer) return;
    const wasOpen = !moreLayer.hidden;
    moreLayer.hidden = true;
    document.querySelectorAll('[data-page-act="more"]').forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
    });
    if (wasOpen && restoreFocus && moreTrigger && moreTrigger.isConnected) moreTrigger.focus();
  };

  const closeOverlays = (restoreFocus = true) => {
    const active = document.activeElement;
    if (active && ((paletteLayer && paletteLayer.contains(active))
      || (settingsLayer && settingsLayer.contains(active))
      || (moreLayer && moreLayer.contains(active)))) {
      active.blur();
    }
    if (paletteLayer) paletteLayer.hidden = true;
    if (settingsLayer) settingsLayer.hidden = true;
    closeMore(restoreFocus);
  };

  const renderMore = () => {
    if (!moreBody || !P.productRoutes) return;
    const routes = P.productRoutes();
    const current = canonicalPath();
    let index = 0;
    const groups = P.routeGroups.map((group) => {
      const rows = routes.filter((page) => page.group === group);
      if (!rows.length) return '';
      const items = rows.map((page) => {
        const i = index++;
        const on = page.path === current;
        const name = `${page.title} ${page.path} ${group}`;
        return `<button class="pp-more-item" id="pp-more-opt-${i}" type="button" role="option" data-path="${esc(page.path)}" data-name="${esc(name)}" data-on="${on ? 1 : 0}" aria-selected="${on}" aria-label="${esc(page.title)} · ${esc(page.path)}"${on ? ' aria-current="page"' : ''}>
          <span class="pp-more-path">${esc(page.path)}</span><span class="pp-more-name">${esc(page.title)}</span>${on ? '<span class="pp-more-flag">当前</span>' : ''}
        </button>`;
      }).join('');
      return `<div class="pp-more-group" role="group" aria-label="${esc(group)}" data-group="${esc(group)}">
        <div class="pp-more-group-title"><span>${esc(group)}</span><span class="pp-more-group-count">${String(rows.length).padStart(2, '0')}</span></div>
        ${items}
      </div>`;
    }).join('');
    moreBody.innerHTML = `<div class="pp-more-grid" id="pp-more-list" role="listbox" aria-label="全站路由">${groups}</div>
      <div class="pp-more-empty" hidden>NO SIGNAL · 没有匹配的路由</div>`;
    if (moreMeta) moreMeta.textContent = `${routes.length} 条路由 · ${P.routeGroups.length} 个分区`;
    if (moreNote) moreNote.textContent = `全部 ${routes.length} 条路由逐条列出，按功能分组；点条目跳到对应页面，筛选框与全站搜索可跨组查找。`;
  };

  const setMoreActive = (index) => {
    if (!moreBody) return;
    const items = [...moreBody.querySelectorAll('.pp-more-item')].filter((item) => !item.hidden);
    if (!items.length) {
      moreActive = -1;
      if (moreQ) moreQ.removeAttribute('aria-activedescendant');
      return;
    }
    const next = ((index % items.length) + items.length) % items.length;
    moreActive = next;
    items.forEach((item, i) => {
      if (i === next) item.setAttribute('data-active', '1');
      else item.removeAttribute('data-active');
    });
    items[next].scrollIntoView({ block: 'nearest' });
    // 焦点留在搜索框里时，读屏靠它知道「当前高亮的是哪一条」。
    if (moreQ) moreQ.setAttribute('aria-activedescendant', items[next].id);
  };

  const moreDefaultActive = () => {
    if (!moreBody) return 0;
    const items = [...moreBody.querySelectorAll('.pp-more-item')].filter((item) => !item.hidden);
    const current = items.findIndex((item) => item.dataset.on === '1');
    return current >= 0 ? current : 0;
  };

  const filterMore = (value) => {
    if (!moreBody) return;
    const needle = String(value || '').trim().toLowerCase();
    moreBody.querySelectorAll('.pp-more-item').forEach((item) => {
      item.hidden = needle !== '' && !item.dataset.name.toLowerCase().includes(needle);
    });
    const groups = [...moreBody.querySelectorAll('.pp-more-group')];
    groups.forEach((group) => {
      const rows = [...group.querySelectorAll('.pp-more-item')];
      group.hidden = rows.length > 0 && rows.every((row) => row.hidden);
    });
    const empty = moreBody.querySelector('.pp-more-empty');
    if (empty) empty.hidden = groups.some((group) => !group.hidden);
    moreBody.scrollTop = 0;
    setMoreActive(moreDefaultActive());
  };

  const openMore = (trigger) => {
    if (!moreLayer) return;
    closeOverlays(false);
    moreTrigger = trigger || null;
    renderMore();
    const header = board.querySelector('.pp-site-head');
    const top = header ? Math.round(header.getBoundingClientRect().bottom) : 64;
    moreLayer.style.setProperty('--more-top', `${top}px`);
    moreLayer.hidden = false;
    document.querySelectorAll('[data-page-act="more"]').forEach((button) => {
      button.setAttribute('aria-expanded', 'true');
    });
    if (moreQ) {
      moreQ.value = '';
      filterMore('');
      moreQ.focus();
    }
  };

  const toggleMore = (trigger) => {
    if (!moreLayer) return;
    if (moreLayer.hidden) openMore(trigger);
    else closeMore(true);
  };

  const pagedContentRows = () => {
    const pages = P.productRoutes().map((page) => [
      '页面与法规', page.title, page.group, `${page.path} · ${page.signature}`, page.path, page.group, '页面',
    ]);
    return [...P.staticSearch, ...pages];
  };

  const paletteItems = () => {
    const q = (paletteQ.value || '').trim().toLowerCase();
    if (paletteMode === 'content') {
      const rows = pagedContentRows()
        .map((row, i) => ({
          row,
          i,
          rank: searchRank(row[1], `${row[2]} ${row[3]} ${row[4]}`, q),
        }))
        .filter((hit) => hit.rank < 9)
        .sort((a, b) => a.rank - b.rank || a.i - b.i)
        .slice(0, 30);
      if (!rows.length) {
        paletteResults.innerHTML = '<p class="pp-note">NO SIGNAL · 换一个关键词或切数据源。</p>';
        setPaletteActive(0);
        return;
      }
      let lastGroup = '';
      paletteResults.innerHTML = rows.map(({ row }) => {
        const [group, title, sub, snippet, href, , tag] = row;
        const head = group !== lastGroup ? `<div class="pr-palette-group" role="presentation">${esc(group)}</div>` : '';
        lastGroup = group;
        return `${head}<button class="pr-palette-item" type="button" data-path="${esc(routeOfHref(href))}">
          <span><b>${hiText(title, q)}</b><em>${hiText(snippet || sub, q)} · ${esc(href)}</em></span>
          <code>${esc(tag || '')}</code>
        </button>`;
      }).join('');
      setPaletteActive(0);
      return;
    }
    const rows = P.manifest.filter((page) => !q
      || page.title.toLowerCase().includes(q)
      || page.path.toLowerCase().includes(q)
      || page.group.toLowerCase().includes(q)).slice(0, 12);
    paletteResults.innerHTML = rows.length
      ? rows.map((page) => `<button class="pr-palette-item" type="button" data-path="${esc(page.path)}">
          <span><b>${esc(page.title)}</b><em>${esc(page.group)}</em></span>
          <code>${esc(page.path)}</code>
        </button>`).join('')
      : '<p class="pp-note">没有命中。</p>';
    setPaletteActive(0);
  };

  const setPaletteActive = (index) => {
    if (!paletteResults) return;
    const items = [...paletteResults.querySelectorAll('.pr-palette-item')];
    if (!items.length) {
      paletteActive = -1;
      return;
    }
    const next = ((index % items.length) + items.length) % items.length;
    paletteActive = next;
    items.forEach((item, i) => item.setAttribute('data-active', i === next ? '1' : '0'));
    items[next].scrollIntoView({ block: 'nearest' });
  };

  const movePalette = (delta) => {
    if (!paletteResults) return;
    const count = paletteResults.querySelectorAll('.pr-palette-item').length;
    if (!count) return;
    setPaletteActive((paletteActive < 0 ? 0 : paletteActive + delta));
  };

  const openPalette = (mode = 'route') => {
    if (!paletteLayer) return;
    closeOverlays(false);
    paletteMode = mode === 'content' ? 'content' : 'route';
    const label = paletteLayer.querySelector('.pp-label');
    if (label) label.textContent = paletteMode === 'content' ? 'SITE SEARCH · /' : 'PAGE PALETTE · ⌘K';
    paletteLayer.dataset.mode = paletteMode;
    const dialog = paletteLayer.querySelector('.pr-dialog');
    if (dialog) {
      dialog.setAttribute('aria-label', paletteMode === 'content' ? '全站搜索 · 静态内容' : '⌘K 调谐台 · 路由跳转');
    }
    paletteQ.placeholder = paletteMode === 'content' ? '搜术语 / 题号 / 法条 / 频段…' : '搜索页面 / 路由 / 分组';
    paletteQ.setAttribute('aria-label', paletteMode === 'content' ? '全站搜索' : '搜索页面');
    paletteLayer.hidden = false;
    paletteQ.value = '';
    paletteItems();
    paletteQ.focus();
  };

  const openSettings = () => {
    if (!settingsLayer) return;
    closeOverlays(false);
    settingsLayer.hidden = false;
    applyChrome();
  };

  const startResize = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    resizeDrag = {
      id: event.pointerId,
      startX: event.clientX,
      startWidth: state.viewWidth ?? state.lastWidth,
    };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) { /* 非指针事件忽略 */ }
  };

  const onResizeKey = (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const cur = state.viewWidth ?? state.lastWidth;
    const step = event.shiftKey ? 1 : VIEW_STEP;
    let next = cur;
    if (event.key === 'Home') next = VIEW_MIN;
    else if (event.key === 'End') next = VIEW_MAX;
    else next = cur + ((event.key === 'ArrowRight' || event.key === 'ArrowUp') ? step : -step);
    setPreviewWidth(next);
  };

  const applyView = (path) => {
    if (embed) return;
    const old = board.querySelector('.pr-preview-stage');
    if (old) old.remove();
    const preview = isPreview();
    board.dataset.view = preview ? 'preview' : 'desktop';
    document.body.dataset.view = preview ? 'preview' : 'desktop';
    if (!preview) return;
    const width = state.viewWidth;
    const stage = document.createElement('div');
    stage.className = 'pr-preview-stage';

    const bar = document.createElement('div');
    bar.className = 'pr-preview-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '视口预览工具');
    const label = document.createElement('span');
    label.className = 'pp-label';
    label.textContent = 'VIEWPORT PREVIEW';
    bar.appendChild(label);
    const presets = document.createElement('div');
    presets.className = 'pr-preview-presets';
    presets.setAttribute('role', 'group');
    presets.setAttribute('aria-label', '视口宽度预设');
    VIEW_PRESETS.forEach((pw) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-chip pr-preset';
      btn.dataset.vpPreset = String(pw);
      btn.textContent = String(pw);
      btn.setAttribute('aria-label', pw + ' 像素');
      btn.addEventListener('click', () => setPreviewWidth(pw));
      presets.appendChild(btn);
    });
    bar.appendChild(presets);
    const range = document.createElement('input');
    range.type = 'range';
    range.className = 'pr-range pr-preview-range';
    range.min = String(VIEW_MIN);
    range.max = String(VIEW_MAX);
    range.step = String(VIEW_STEP);
    range.value = String(width);
    range.setAttribute('aria-label', '视口宽度滑杆');
    range.addEventListener('input', () => setPreviewWidth(Number(range.value)));
    bar.appendChild(range);
    const numWrap = document.createElement('span');
    numWrap.className = 'pr-preview-num-wrap';
    const num = document.createElement('input');
    num.type = 'number';
    num.className = 'pr-input pr-preview-num';
    num.min = String(VIEW_MIN);
    num.max = String(VIEW_MAX);
    num.step = '1';
    num.value = String(width);
    num.setAttribute('aria-label', '自定义视口宽度（像素）');
    num.addEventListener('change', () => {
      const raw = Number(num.value);
      if (Number.isFinite(raw) && String(num.value).trim() !== '') setPreviewWidth(raw);
      num.value = String(state.viewWidth ?? state.lastWidth);
    });
    const unit = document.createElement('span');
    unit.className = 'pp-label';
    unit.textContent = 'PX';
    numWrap.append(num, unit);
    bar.appendChild(numWrap);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'pp-chip';
    reset.textContent = '桌面';
    reset.title = '退出视口预览，回到桌面视图';
    reset.addEventListener('click', exitPreview);
    bar.appendChild(reset);

    const frame = document.createElement('div');
    frame.className = 'pr-preview-frame';
    frame.style.setProperty('--vw', width + 'px');
    const iframe = document.createElement('iframe');
    iframe.className = 'pr-preview-iframe';
    iframe.title = '视口预览 · ' + path + ' · ' + width + 'px';
    const theme = root.dataset.theme === 'night' ? 'night' : 'day';
    iframe.src = 'pixel-press.html?embed=1&theme=' + theme + '&scheme=' + encodeURIComponent(state.scheme) + '#' + encodeURI(path);
    frame.appendChild(iframe);
    const sep = document.createElement('div');
    sep.className = 'pr-preview-resize';
    sep.setAttribute('role', 'separator');
    sep.setAttribute('tabindex', '0');
    sep.setAttribute('aria-orientation', 'vertical');
    sep.setAttribute('aria-label', '拖动调节视口宽度（方向键每次 10 像素）');
    sep.setAttribute('aria-valuemin', String(VIEW_MIN));
    sep.setAttribute('aria-valuemax', String(VIEW_MAX));
    sep.setAttribute('aria-valuenow', String(width));
    sep.dataset.vpResize = '1';
    const grip = document.createElement('span');
    grip.className = 'pr-preview-resize-grip';
    grip.setAttribute('aria-hidden', 'true');
    sep.appendChild(grip);
    sep.addEventListener('pointerdown', startResize);
    sep.addEventListener('keydown', onResizeKey);
    frame.appendChild(sep);

    const note = document.createElement('p');
    note.className = 'pr-phone-note';
    const size = document.createElement('b');
    size.dataset.vpSize = '';
    size.textContent = width + ' × 844';
    note.append('视口 ', size, ' · 拖动右侧手柄或工具栏滑杆调节宽度');
    stage.append(bar, frame, note);
    board.appendChild(stage);
    syncPreviewStage();
  };

  let renderSeq = 0;
  const render = async (path) => {
    const seq = ++renderSeq;
    closeOverlays(false);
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
    board.innerHTML = '<div class="pp-page-body"><p class="pp-loading">正在装载 ' + esc(page.title) + '…</p></div>';
    try {
      // 清单条目统一 custom: true 并按需装载页面脚本；P.layouts 仅保留给未来新增的 custom:false 路由。
      const cssReady = loadPageCss(page);
      const source = page.custom ? await loadPage(page) : null;
      await cssReady;
      if (seq !== renderSeq) return;
      const html = source && source.render ? source.render() : P.layouts[page.layout](page);
      board.innerHTML = `${P.pageHead(page)}<div class="pp-page-body">${html}${P.pageFoot()}</div>${P.pageDock(page)}`;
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
      board.innerHTML = '<div class="pp-page-body"><div class="pp-panel pp-panel--inner"><div class="pp-inner"><h2 class="pp-title">装载失败</h2><p class="pp-note"></p></div></div></div>';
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
  if (paletteBtn) paletteBtn.addEventListener('click', () => openPalette('route'));
  if (drawerBtn) drawerBtn.addEventListener('click', openSettings);
  if (paletteQ) paletteQ.addEventListener('input', paletteItems);
  if (paletteQ) paletteQ.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      movePalette(1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      movePalette(-1);
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setPaletteActive(0);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      const count = paletteResults.querySelectorAll('.pr-palette-item').length;
      if (count) setPaletteActive(count - 1);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const items = [...paletteResults.querySelectorAll('.pr-palette-item')];
      const pick = items[paletteActive] || items[0];
      if (pick) pick.click();
    }
  });
  if (paletteResults) paletteResults.addEventListener('click', (event) => {
    const item = event.target.closest('.pr-palette-item');
    if (!item) return;
    location.hash = item.dataset.path;
    closeOverlays(false);
  });
  if (setGrid) setGrid.addEventListener('click', () => { state.grid = !state.grid; applyChrome(); });
  if (setReduce) setReduce.addEventListener('click', () => { state.reduce = !state.reduce; applyChrome(); });
  if (setTheme) setTheme.addEventListener('click', toggleTheme);
  if (setView) setView.addEventListener('click', toggleView);
  if (setViewRange) {
    setViewRange.addEventListener('input', () => setPreviewWidth(Number(setViewRange.value)));
  }
  if (setViewWidth) {
    setViewWidth.addEventListener('change', () => {
      const raw = Number(setViewWidth.value);
      if (Number.isFinite(raw) && String(setViewWidth.value).trim() !== '') setPreviewWidth(raw);
      setViewWidth.value = String(state.viewWidth ?? state.lastWidth);
    });
  }
  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => closeOverlays());
  });
  [paletteLayer, settingsLayer].forEach((layer) => {
    if (layer) layer.addEventListener('click', (event) => {
      if (event.target === layer) closeOverlays();
    });
  });
  if (moreQ) moreQ.addEventListener('input', () => filterMore(moreQ.value));
  if (morePanel) {
    morePanel.addEventListener('click', (event) => {
      const close = event.target.closest('[data-page-act="more-close"]');
      if (close) {
        closeMore(true);
        return;
      }
      const paletteOpen = event.target.closest('[data-page-act="palette"]');
      if (paletteOpen) {
        openPalette('route');
        return;
      }
      const item = event.target.closest('.pp-more-item');
      if (!item) return;
      location.hash = item.dataset.path;
      closeMore(false);
    });
    morePanel.addEventListener('keydown', (event) => {
      const key = event.key;
      if (key === 'Tab') {
        const focusables = [...morePanel.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex="0"]')]
          .filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !morePanel.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !morePanel.contains(active))) {
          event.preventDefault();
          first.focus();
        }
        return;
      }
      const inInput = event.target === moreQ;
      const items = [...moreBody.querySelectorAll('.pp-more-item')].filter((item) => !item.hidden);
      if (!items.length) return;
      // 焦点停在某个条目上时，方向键要把焦点一并带过去，否则 Enter 会点到旧焦点。
      const move = (index) => {
        setMoreActive(index);
        if (!inInput && event.target.closest && event.target.closest('.pp-more-item')) {
          const next = moreBody.querySelector('.pp-more-item[data-active="1"]');
          if (next) next.focus();
        }
      };
      if (key === 'ArrowDown') {
        event.preventDefault();
        move((moreActive < 0 ? -1 : moreActive) + 1);
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        move((moreActive < 0 ? 0 : moreActive) - 1);
      } else if (!inInput && key === 'Home') {
        // 输入框里的 Home / End 是移动光标，不抢。
        event.preventDefault();
        move(0);
      } else if (!inInput && key === 'End') {
        event.preventDefault();
        move(items.length - 1);
      } else if (inInput && key === 'Enter') {
        // 只在搜索框里替用户「选中高亮项」；其它按钮（关闭 / 调谐台）与条目按钮走原生 Enter。
        const pick = items[moreActive];
        if (pick) {
          event.preventDefault();
          pick.click();
        }
      }
    });
  }
  if (moreLayer) {
    moreLayer.addEventListener('click', (event) => {
      if (event.target === moreLayer) closeMore(true);
    });
  }
  document.addEventListener('keydown', (event) => {
    const activeEl = document.activeElement;
    const typing = activeEl instanceof HTMLElement
      && (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName) || activeEl.isContentEditable);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette('route');
      return;
    }
    if (event.key === 'Escape') {
      closeOverlays();
      return;
    }
    if (!typing && event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      openPalette('content');
      return;
    }
    if (!embed && !typing && event.key.toLowerCase() === 'm') toggleView();
  });

  document.querySelectorAll('[data-skin]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.skin === 'pixel') return;
      const theme = root.dataset.theme === 'night' ? 'dark' : 'light';
      const params = new URLSearchParams({
        route: canonicalPath(),
        theme,
        scheme: state.scheme,
        view: state.viewWidth !== null ? 'mobile' : 'desktop',
      });
      if (state.viewWidth !== null) params.set('w', String(state.viewWidth));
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
    if (button.dataset.pageAct === 'palette') openPalette('route');
    if (button.dataset.pageAct === 'search') openPalette('content');
    if (button.dataset.pageAct === 'more') toggleMore(button);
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
