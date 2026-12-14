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
  const setGrid = document.getElementById('set-grid');
  const setReduce = document.getElementById('set-reduce');
  const setTheme = document.getElementById('set-theme');
  const setView = document.getElementById('set-view');

  const qp = new URLSearchParams(location.search);
  const embed = qp.get('embed') === '1';
  if (embed) document.body.dataset.embed = '1';

  const state = {
    view: qp.get('view') === 'mobile' ? 'mobile' : 'desktop',
    s9Board: qp.get('board') || '',
    grid: true,
    reduce: false,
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

  const applyChrome = () => {
    const night = root.dataset.theme === 'night';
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
    if (state.view === 'mobile' && !embed) applyView(canonicalPath());
  };

  const toggleView = () => {
    state.view = state.view === 'mobile' ? 'desktop' : 'mobile';
    applyView(canonicalPath());
    applyChrome();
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
    frame.src = 'pixel-press.html?embed=1&theme=' + theme + '#' + encodeURI(path);
    phone.appendChild(frame);
    const note = document.createElement('p');
    note.className = 'pr-phone-note';
    note.textContent = '390 × 844 · 当前页面 · 与桌面视图共用同一路由';
    stage.append(phone, note);
    board.appendChild(stage);
  };

  const render = async (path) => {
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
      // 只有手写板（首页 / 设计总版 / K01–K10）带 render；其余结构页由 P.layouts 现场拼装，
      // 不再为它们各发一个「只注册元数据、从不渲染」的脚本请求。
      const source = page.custom ? await loadPage(page) : null;
      const html = source && source.render ? source.render() : P.layouts[page.layout](page);
      board.innerHTML = `${P.pageHead(page)}${html}${P.pageFoot()}`;
      if (source && source.mount) source.mount();
      applyView(page.path);
      if (page.anchor) {
        requestAnimationFrame(() => {
          document.getElementById('master-' + page.anchor)?.scrollIntoView({ block: 'start' });
        });
      }
    } catch (error) {
      board.innerHTML = '<div class="pp-panel pp-panel--inner"><div class="pp-inner"><h2 class="pp-title">装载失败</h2><p class="pp-note"></p></div></div>';
      board.querySelector('.pp-note').textContent = error.message;
    }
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
        view: state.view,
      });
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

  applyChrome();
  render(currentPath());
})();
