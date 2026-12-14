/* S9 CONSOLE · s9/src/runtime/presence.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
/* 弹层卸载延迟的唯一来源：退场动画播完再卸载，降级时立即卸载。
   时长对齐 CSS 的 --dur-fast，组件不各自写 setTimeout(…, 120)。 */
S9.presence = {
  exitMs: () => (S9.isReduced() ? 0 : S9.motion.exit),
  close(el, done) {
    clearTimeout(el.__exitTimer);
    el.dataset.state = 'closed';
    el.__exitTimer = setTimeout(done, S9.presence.exitMs());
  },
};

/* Picker 浮层：面板挂到 body 的独立层，脱离祖先的 overflow 与 stacking context。
   触发器留在原组件里，面板按它的 rect 定位；收起先播退场，再归位等待下次挂载。 */
S9.pkLayer = () => {
  let layer = $('.s9-pk-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 's9-pk-layer';
    layer.dataset.pkLayer = '1';
    document.body.appendChild(layer);
  }
  return layer;
};
S9.pkMounted = () => $$(PK_MOUNTED);
/* 面板挂载后离开 #board、收起后归位；打印栈有同 id 副本，一律只查这两处。
   先查 #board 可避开 layer 里残留的同 id 孤儿。 */
S9.pkPanelFor = (id) => $(`#board [id="${id}"]`)
  || S9.pkMounted().find(p => p.id === id && p.__pkMounted);
/* 切板 / 打印前清空浮层：board 会重新生成面板，layer / 手机壳里的一切都是上一轮的残留 */
S9.pkLayerSweep = () => {
  S9.pkMounted().forEach((p) => {
    clearTimeout(p.__exitTimer);
    p.__pkMounted = false;
    p.remove();
  });
};
S9.pkPlace = (panel) => {
  const trigger = panel.__pkTrigger;
  if (!panel.__pkMounted || !trigger || !trigger.isConnected) return;
  const rect = trigger.getBoundingClientRect();
  const gap = 6;
  // 顶栏「更多」是整条顶栏宽的路由目录：左沿与顶栏版心对齐，6px 间隙从顶栏下沿算，
  // 不按触发器下沿算；高度 clamp 到视口，多出来的条目在面板里滚。其余几何与 Picker 共用。
  if (panel.dataset.pkKind === 'nav') {
    // 手机预览：面板铺满手机屏的几何全交给 CSS（inset + flex），
    // 这里不能按顶栏 rect 写内联 width / left / top，否则会把 Sheet 缩成一条窄下拉。
    if (S9.state.mobile) {
      panel.style.cssText = '';
      panel.dataset.placement = 'sheet';
      return;
    }
    const frame = trigger.closest('.s9-frame') || trigger;
    const fr = frame.getBoundingClientRect();
    const wide = Math.max(0, Math.min(fr.width, window.innerWidth - 16));
    // 高度上限按「顶栏下沿到视口底」算，不然 620px 的目录会被 clamp 到顶栏上方、盖住导航
    const cap = Math.max(180, Math.min(620, window.innerHeight - fr.bottom - 16));
    panel.style.width = `${wide}px`;
    panel.style.maxHeight = `${cap}px`;
    const h = panel.offsetHeight;
    panel.dataset.placement = 'bottom';
    panel.style.left = `${clamp(fr.left, 8, Math.max(8, window.innerWidth - wide - 8))}px`;
    panel.style.top = `${clamp(fr.bottom + gap, 8, Math.max(8, window.innerHeight - h - 8))}px`;
    return;
  }
  const width = Math.max(rect.width, 200);
  const cap = S9.state.mobile ? 200 : 264;
  panel.style.width = `${width}px`;
  panel.style.maxHeight = `${Math.min(cap, window.innerHeight - 16)}px`;
  const h = panel.offsetHeight;
  let top = rect.bottom + gap;
  let place = 'bottom';
  // 下方空间不够就翻到上方，任何情况下都不压住触发器
  if (top + h > window.innerHeight - 8 && rect.top - gap - h > 8) {
    top = rect.top - gap - h;
    place = 'top';
  }
  panel.dataset.placement = place;
  panel.style.left = `${clamp(rect.left, 8, Math.max(8, window.innerWidth - width - 8))}px`;
  panel.style.top = `${clamp(top, 8, Math.max(8, window.innerHeight - h - 8))}px`;
};
/* 日历切月 / 切年只重绘面板内容，不卸载浮层，避免展开动画重播 */
S9.pkRefreshDate = () => {
  const panel = S9.pkPanelFor('pk-date');
  const wrap = panel && $('.s9-pk-cal-wrap', panel);
  if (!wrap) return;
  wrap.outerHTML = F.pkCalendar();
  S9.pkPlace(panel);
};
/* 时间面板挂载后把选中的时 / 分滚到各自列的可见区，两列互不影响 */
S9.pkScrollActive = (panel) => {
  $$('.s9-pk-clock-scroll', panel).forEach((col) => {
    const on = $('.s9-pk-clock-item[data-on="1"]', col);
    // 滚动容器自身是 offsetParent，选中项按 offsetTop 居中，不牵动另一列
    if (on) col.scrollTop = Math.max(0, on.offsetTop - (col.clientHeight - on.offsetHeight) / 2);
  });
};
S9.pkMount = (panel, trigger, pop) => {
  clearTimeout(panel.__exitTimer);
  // 退场动画还没播完就再点触发器：取消卸载，直接接着淡入，不闪一下
  if (panel.__pkMounted) {
    panel.dataset.state = 'open';
    S9.pkPlace(panel);
    return;
  }
  panel.__pkPop = pop;
  panel.__pkTrigger = trigger;
  panel.__pkMounted = true;
  // 手机预览里「更多」是屏内 Sheet：挂到手机壳而不是 body 层，才不会跑到手机外面。
  const sheet = panel.dataset.pkKind === 'nav' && S9.state.mobile;
  const host = sheet ? ($('.s9-mobile-shell') || S9.pkLayer()) : S9.pkLayer();
  host.appendChild(panel);
  if (sheet) {
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', '全站路由');
  }
  panel.hidden = false;
  // 先落初态再切终态，transition 才有起点；不依赖 @starting-style
  panel.dataset.state = 'closed';
  void panel.offsetHeight;
  panel.dataset.state = 'open';
  S9.pkPlace(panel);
  if (sheet) {
    const close = $('.s9-frame-more-close', panel);
    if (close) close.focus({ preventScroll: true });
    S9.syncPortalA11y();
  }
  if ($('.s9-pk-clock', panel)) S9.pkScrollActive(panel);
};
S9.pkUnmount = (panel, immediate = false) => {
  if (!panel || !panel.__pkMounted) return;
  const finish = () => {
    if (!panel.__pkMounted) return;
    clearTimeout(panel.__exitTimer);
    panel.__pkMounted = false;
    panel.hidden = true;
    panel.dataset.state = 'idle';
    panel.removeAttribute('data-placement');
    panel.style.cssText = '';
    // 屏内 Sheet 的模态语义与焦点只在展开期存在，收起后归还触发者
    if (panel.dataset.pkKind === 'nav') {
      panel.removeAttribute('role');
      panel.removeAttribute('aria-modal');
      panel.removeAttribute('aria-label');
      panel.removeAttribute('inert');
      panel.removeAttribute('aria-hidden');
      const back = panel.__pkTrigger;
      if (back && back.isConnected) back.focus({ preventScroll: true });
    }
    if (panel.__pkPop && panel.__pkPop.isConnected) panel.__pkPop.appendChild(panel);
    else panel.remove();
    S9.syncPortalA11y();
  };
  if (immediate || S9.presence.exitMs() === 0) finish();
  else S9.presence.close(panel, finish);
};
S9.pkCloseAll = (immediate = false, except = null) => {
  S9.pkMounted().forEach((p) => {
    if (p === except) return;
    if (!p.__pkMounted) { p.remove(); return; }
    const pop = p.__pkPop;
    S9.pkUnmount(p, immediate);
    if (pop) pop.dataset.open = '0';
    const combo = pop && $('.s9-pk-trigger[aria-expanded]', pop);
    if (combo) combo.setAttribute('aria-expanded', 'false');
  });
  $$('.s9-pk-trigger[aria-activedescendant]').forEach(el => el.removeAttribute('aria-activedescendant'));
  // Esc / 点面板外收起时，dock「更多」的展开态也要跟着落回 false
  $$('.s9-mobile-dock-item[data-board="palette"][aria-expanded]')
    .forEach(el => el.setAttribute('aria-expanded', 'false'));
};

S9.closeTimer = 0;
/* 浮层焦点只在这里管：记录触发者、打开移入、Tab 循环、关闭归还、背景 inert。 */
S9.portalTrigger = null;
S9.trackPortal = (el) => {
  const active = document.activeElement;
  if (active && active !== document.body && el && !el.contains(active)) S9.portalTrigger = active;
};
S9.restorePortalFocus = () => {
  const t = S9.portalTrigger;
  S9.portalTrigger = null;
  if (t && t.isConnected && !t.disabled && typeof t.focus === 'function') t.focus({ preventScroll: true });
};
S9.syncPortalA11y = () => {
  $$('[data-dlg-layer]').forEach((l) => {
    const open = l.dataset.open === '1';
    l.toggleAttribute('inert', !open);
    l.setAttribute('aria-hidden', String(!open));
  });
  // 手机屏内的路由 Sheet 也是模态：关闭态 inert / aria-hidden，展开态不拦自己
  const moreSheet = $('.s9-mobile-shell > .s9-pk-panel[data-pk-kind="nav"]');
  if (moreSheet) {
    const open = moreSheet.dataset.state === 'open';
    moreSheet.toggleAttribute('inert', !open);
    moreSheet.setAttribute('aria-hidden', String(!open));
  }
  const portals = ['#palette', '#drawer', '#modal'].map(sel => $(sel)).filter(el => el && !el.hidden);
  const phone = $('#mobile-search');
  // 不能把 .s9-shell 整体 inert：路由 Sheet 就在 #board 里，会连自己一起锁住
  const anyOpen = portals.length > 0 || (phone && phone.dataset.open === '1');
  const shell = $('.s9-shell');
  if (shell) shell.toggleAttribute('inert', anyOpen);
  ['#palette', '#drawer', '#modal'].forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.toggleAttribute('inert', el.hidden);
  });
};
S9.hidePortals = () => {
  ['#overlay', '#palette', '#drawer', '#modal'].forEach(sel => { $(sel).hidden = true; });
  $('#palette').dataset.state = 'idle';
  // 关闭态必须清掉，否则下次打开会被 CLOSED 规则继续套用退场动画
  ['#overlay', '#drawer', '#modal'].forEach(sel => { $(sel).removeAttribute('data-state'); });
};
S9.finishClose = () => {
  S9.hidePortals();
  // 先解除背景 inert，否则焦点无法落回 shell 内的触发者
  S9.syncPortalA11y();
  S9.restorePortalFocus();
};
S9.closeAll = () => {
  clearTimeout(S9.closeTimer);
  // Picker 与全局浮层共用 Esc：栈顶有打开的面板时先收它，其余在 closeAll 内兜底
  S9.pkCloseAll();
  const overlay = $('#overlay');
  $$('.s9-phone--fab[data-open="1"]').forEach((p) => {
    p.dataset.open = '0';
    const fab = $('.s9-fab', p);
    if (fab) fab.dataset.open = '0';
  });
  // 屏内浮层（手机预览搜索）由自身 transition 淡出；overlay 可见的桌面浮层先播 120ms 退场，再统一卸载
  const phoneSearch = $('#mobile-search');
  if (phoneSearch) phoneSearch.dataset.open = '0';
  if (!S9.isReduced() && overlay && !overlay.hidden) {
    // 只给当前可见的浮层打关闭态，四个浮层共用同一段退场与同一个 presence 延迟
    ['#palette', '#drawer', '#modal'].forEach((sel) => {
      const el = $(sel);
      if (el && !el.hidden) el.dataset.state = 'closed';
    });
    overlay.dataset.state = 'closed';
    S9.closeTimer = setTimeout(S9.finishClose, S9.presence.exitMs());
  } else {
    S9.finishClose();
  }
  S9.state.paletteOpen = false;
  S9.state.drawerOpen = false;
  S9.state.modal = null;
  if (S9.state.status === 'SCANNING') { S9.state.status = S9.state.locked ? 'LOCKED' : 'IDLE'; S9.statusText(); }
};

S9.openPalette = (mode = 'route') => {
  S9.trackPortal($('#palette'));
  S9.pkCloseAll(true);
  clearTimeout(S9.closeTimer);
  S9.state.paletteOpen = true;
  S9.state.drawerOpen = false;
  S9.state.searchMode = mode;
  S9.state.paletteQuery = '';
  S9.state.globalQuery = '';
  S9.state.paletteIndex = 0;
  $('#drawer').hidden = true;
  $('#modal').hidden = true;
  // 移动端预览：浮层落在手机屏内，盖过 dock，不再跑到手机壳外面
  const phoneSearch = S9.state.mobile && $('#mobile-search');
  if (phoneSearch) {
    $('#overlay').hidden = true;
    $('#palette').hidden = true;
    phoneSearch.dataset.open = '1';
    const input = $('#mobile-search-input');
    if (input) { input.value = ''; input.focus(); }
    const results = $('#mobile-search-results');
    if (results) results.innerHTML = S9.searchRows('', 8);
    S9.syncPortalA11y();
    return;
  }
  $('#overlay').hidden = false;
  $('#overlay').removeAttribute('data-state');
  $('#palette').hidden = false;
  $('#palette').dataset.mode = mode;
  $('#palette').innerHTML = mode === 'content' ? S9.globalSearchHtml() : S9.paletteHtml();
  $('#palette').dataset.state = 'idle';
  $('#palette').setAttribute('aria-label', mode === 'content' ? '全站搜索 · 静态内容' : '⌘K 调谐台 · 路由跳转');
  S9.syncPortalA11y();
  // 背景 inert 之后再移入焦点，避免浏览器把焦点抛回 body
  $('#command-query').focus();
};

/* 顶栏搜索按钮与 / 键：全局静态搜索（桌面与移动端共用同一份数据源）。 */
S9.openGlobalSearch = () => S9.openPalette('content');

S9.openDrawer = () => {
  S9.trackPortal($('#drawer'));
  S9.pkCloseAll(true);
  clearTimeout(S9.closeTimer);
  S9.state.drawerOpen = true;
  S9.state.paletteOpen = false;
  $('#palette').hidden = true;
  $('#modal').hidden = true;
  $('#overlay').hidden = false;
  $('#overlay').removeAttribute('data-state');
  $('#drawer').hidden = false;
  $('#drawer').removeAttribute('data-state');
  $('#drawer').innerHTML = S9.drawerHtml();
  $('#drawer').setAttribute('aria-label', '显示设置');
  S9.syncPortalA11y();
  // 背景 inert 之后再移入焦点，避免浏览器把焦点抛回 body
  const first = $('#drawer button, #drawer input, #drawer select, #drawer textarea');
  if (first) first.focus();
  else { $('#drawer').setAttribute('tabindex', '-1'); $('#drawer').focus(); }
};

S9.openModal = () => {
  S9.trackPortal($('#modal'));
  S9.pkCloseAll(true);
  clearTimeout(S9.closeTimer);
  S9.state.modal = 'exam';
  $('#overlay').hidden = false;
  $('#overlay').removeAttribute('data-state');
  $('#modal').hidden = false;
  $('#modal').removeAttribute('data-state');
  $('#modal').innerHTML = `
    ${F.label('TX WINDOW / 交卷确认')}
    <h3 class="s9-h" style="font-size: 22px; margin: 8px 0">确认交卷？</h3>
    <p class="s9-note">已答 ${S9.state.examAnswers} / 40 · 剩余 ${pad(Math.floor(S9.state.examSeconds / 60))}:${pad(S9.state.examSeconds % 60)} · 交卷后不可修改</p>
    <div class="s9-row" style="margin-top: 18px">${F.btn('返回检查', { act: 'cancel-exam', small: true })}${F.btn('确认交卷', { act: 'confirm-exam', variant: 'accent', small: true, tx: 1 })}</div>`;
  $('#modal').setAttribute('aria-label', '确认交卷');
  $('#modal').setAttribute('tabindex', '-1');
  S9.syncPortalA11y();
  $('#modal').focus();
};
