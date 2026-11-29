/* S9 CONSOLE · s9/src/main.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
document.addEventListener('click', (ev) => {
  const target = ev.target instanceof Element ? ev.target : null;
  // 点浮层外任意处收起 Picker；手机屏内的路由 Sheet 不算「外部」，否则点条目会先被收起
  if (target && !target.closest('.s9-pk-layer')
    && !target.closest('.s9-mobile-shell > .s9-pk-panel')
    && !target.closest('[data-act="pk-toggle"]')
    && !target.closest('[data-act="dock-nav"][data-board="palette"]')) S9.pkCloseAll();
  const el = target && target.closest('[data-act]');
  if (el && !el.disabled) S9.ripple(ev.clientX, ev.clientY);
  if (ev.target.id === 'overlay') { S9.closeAll(); return; }
  if (!el) return;
  if (el.disabled) return;
  S9.onAction(el.dataset.act, el, ev);
  // 屏内 Dialog / FAB 抽屉由 data-open 驱动，交互后同步 inert 与 aria-hidden
  S9.syncPortalA11y();
});

document.addEventListener('input', (ev) => {
  // 全站路由目录：按名称 / 路径 / 分组就地过滤，整组无命中才隐藏组块；
  // 高度变了要重新 clamp 面板，否则筛选后面板底边会落到视口外。
  if (ev.target.dataset && ev.target.dataset.moreSearch) {
    const q = String(ev.target.value).trim().toLowerCase();
    const panel = ev.target.closest('.s9-frame-more-panel');
    if (panel) {
      $$('.s9-frame-more-route', panel).forEach((row) => {
        row.hidden = q !== '' && !row.dataset.name.toLowerCase().includes(q);
      });
      $$('.s9-frame-more-group', panel).forEach((group) => {
        const rows = $$('.s9-frame-more-route', group);
        group.hidden = rows.length > 0 && rows.every(r => r.hidden);
      });
      const empty = $('.s9-frame-more-empty', panel);
      if (empty) empty.hidden = $$('.s9-frame-more-group', panel).some(g => !g.hidden);
      // 换了关键词就从中间区顶部看起，别让用户停在上一轮滚到的位置
      const body = $('.s9-frame-more-body', panel);
      if (body) body.scrollTop = 0;
      if (panel.__pkMounted) S9.pkPlace(panel);
    }
    return;
  }
  // 目录搜索：按名称就地过滤，隐藏行不卸载，清掉关键词即全部回来。
  const dirId = ev.target.dataset && ev.target.dataset.dirSearch;
  if (dirId) {
    const q = String(ev.target.value).trim().toLowerCase();
    $$(`[data-dir="${dirId}"] .s9-dir-sub-item`).forEach((item) => {
      item.hidden = q !== '' && !item.dataset.name.toLowerCase().includes(q);
    });
    return;
  }
  if (ev.target.id === 'mobile-search-input') {
    const box = $('#mobile-search-results');
    if (box) box.innerHTML = S9.searchRows(ev.target.value, 8, S9.state.searchSrc);
    return;
  }
  if (ev.target.id === 'site-search-input') {
    const box = $('#site-search-results');
    if (box) box.innerHTML = S9.searchRows(ev.target.value, 8, S9.state.searchSrc);
    const detail = $('#site-search-detail');
    if (detail) detail.hidden = true;
    return;
  }
  if (ev.target.id !== 'command-query') return;
  const host = ev.target.closest('.s9-cmd');
  const source = host ? host.dataset.source : 'routes';
  const s = S9.state;
  const value = ev.target.value;
  if (source === 'content') s.globalQuery = value; else s.paletteQuery = value;
  s.paletteIndex = 0;
  const box = $('#command-results');
  if (box) box.innerHTML = S9.commandRows(source, value, { src: s.searchSrc });
  const detail = $('#command-detail');
  if (detail) detail.hidden = true;
  const count = $('#command-count');
  const stateEl = $('#command-state');
  const label = value ? 'SCANNING' : (source === 'content' ? 'STATIC' : 'IDLE');
  if (count) count.textContent = source === 'content'
    ? '全局静态搜索 · 术语与简语 / 电码与对照表 / 公式与频段 / 题库与解析 / 页面与法规'
    : `${S9.commandQuery(source, value).length} 条路由 · ↑↓ 选择 · ↵ 跳转 · Esc 收束`;
  if (stateEl) stateEl.textContent = label;
  if (host) host.dataset.state = S9.stateToken(label);
  $('#palette').dataset.state = source === 'content' ? 'idle' : S9.stateToken(label);
  if (s.status !== 'LOCKED') s.status = value ? 'SCANNING' : 'IDLE';
  S9.statusText();
});

let knobDrag = null;
let sliderDrag = null;
document.addEventListener('pointerdown', (ev) => {
  const knob = ev.target.closest('.s9-knob');
  if (knob) {
    knobDrag = { startY: ev.clientY, startFreq: S9.state.freq };
    knob.setPointerCapture(ev.pointerId);
    ev.preventDefault();
    return;
  }
  const sl = ev.target.closest('.s9-slider');
  if (sl) {
    sliderDrag = sl;
    sl.setPointerCapture(ev.pointerId);
    S9.tuneFromSlider(sl, ev.clientX);
    ev.preventDefault();
  }
});
document.addEventListener('pointermove', (ev) => {
  if (knobDrag) S9.tune(knobDrag.startFreq + (knobDrag.startY - ev.clientY) * .06);
  if (sliderDrag) S9.tuneFromSlider(sliderDrag, ev.clientX);
});
document.addEventListener('pointerup', () => { knobDrag = null; sliderDrag = null; });
document.addEventListener('pointercancel', () => { knobDrag = null; sliderDrag = null; });
document.addEventListener('wheel', (ev) => {
  const knob = ev.target.closest('.s9-knob');
  if (!knob) return;
  ev.preventDefault();
  S9.tune(S9.state.freq - Math.sign(ev.deltaY) * .1);
}, { passive: false });

document.addEventListener('keydown', (ev) => {
  const s = S9.state;
  const mod = ev.metaKey || ev.ctrlKey;
  // 与产品分工一致：⌘K / Ctrl+K 只做路由跳转，/ 才开全局静态搜索。
  if (mod && ev.key.toLowerCase() === 'k') { ev.preventDefault(); S9.openPalette(); return; }
  if (ev.key === '/' && !mod && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)
      && !document.activeElement.isContentEditable) { ev.preventDefault(); S9.openGlobalSearch(); return; }
  if (ev.key === 'Escape') {
    // 只关最上层：打开的 Picker 面板优先收起，其余交给 closeAll
    if (S9.pkMounted().some(p => p.dataset.state === 'open')) { S9.pkCloseAll(); return; }
    S9.closeAll();
    return;
  }
  // Picker 键盘契约：焦点留触发器，游标靠 data-active + aria-activedescendant
  const openPanel = S9.pkMounted().find(x => x.dataset.state === 'open');
  // 全站路由目录自带筛选框：焦点在输入框里时把方向键 / Enter 还给输入控件，Tab 仍收起面板
  if (openPanel && openPanel.dataset.pkKind === 'nav'
    && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
    if (ev.key === 'Tab') S9.pkCloseAll(true);
    return;
  }
  if (openPanel) {
    const opts = $$('[role="option"]:not([disabled])', openPanel).filter(o => !o.hidden);
    const combo = openPanel.__pkTrigger;
    const cur = Math.max(0, opts.findIndex(o => o.dataset.active === '1'));
    // Tab 离开即收起，焦点仍按默认顺序走向下一个控件
    if (ev.key === 'Tab') { S9.pkCloseAll(true); return; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(ev.key)) {
      ev.preventDefault();
      if (!opts.length) return;
      const n = ev.key === 'Home' ? 0 : ev.key === 'End' ? opts.length - 1
        : clamp(cur + (ev.key === 'ArrowDown' ? 1 : -1), 0, opts.length - 1);
      opts.forEach((o, i) => { o.dataset.active = i === n ? '1' : '0'; });
      if (!opts[n].id) opts[n].id = `pk-opt-${n}`;
      if (combo) combo.setAttribute('aria-activedescendant', opts[n].id);
      opts[n].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      const target = opts[cur] || opts[0];
      if (target) target.click();
      return;
    }
  }
  // 拖放区是 role=button 的 div：补齐 Enter / Space 激活
  const drop = document.activeElement;
  if ((ev.key === 'Enter' || ev.key === ' ') && drop && drop.classList.contains('s9-drop')) {
    ev.preventDefault();
    drop.click();
    return;
  }
  if (ev.key === 'Tab') {
    const phone = $('#mobile-search');
    const layer = ['#palette', '#drawer', '#modal'].map(sel => $(sel)).find(el => el && !el.hidden)
      || (phone && phone.dataset.open === '1' ? phone : null);
    if (layer) {
      const items = $$('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]', layer)
        .filter(el => el.offsetParent !== null);
      if (items.length) {
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (!layer.contains(active) || active === layer) { ev.preventDefault(); first.focus(); }
        else if (ev.shiftKey && active === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && active === last) { ev.preventDefault(); first.focus(); }
      }
      return;
    }
  }
  if (s.paletteOpen) {
    const phone = $('#mobile-search');
    if (phone && phone.dataset.open === '1') {
      const rows = $$('.s9-dlg-row', phone);
      const idx = Math.max(0, rows.findIndex(r => r.dataset.on === '1'));
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        const next = clamp(idx + (ev.key === 'ArrowDown' ? 1 : -1), 0, Math.max(0, rows.length - 1));
        rows.forEach((r, i) => { r.dataset.on = i === next ? '1' : '0'; });
        return;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        const row = rows[idx];
        if (row) { S9.closeAll(); S9.setBoard(row.dataset.board); }
        return;
      }
      return;
    }
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      const n = S9.filtered().length;
      s.paletteIndex = clamp(s.paletteIndex + (ev.key === 'ArrowDown' ? 1 : -1), 0, Math.max(0, n - 1));
      const box = $('#palette-results');
      if (box) box.innerHTML = S9.paletteResults();
      return;
    }
    if (ev.key === 'Enter') {
      ev.preventDefault();
      const item = S9.filtered()[s.paletteIndex];
      if (item) {
        S9.closeAll();
        if (item.board) S9.setBoard(item.board);
        S9.toast(`LOCKED · ${item.name} · ${item.path}`);
      }
      return;
    }
    return;
  }
  const ae = document.activeElement;
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName)
    || ae.isContentEditable || ae.getAttribute('role') === 'combobox' || ev.isComposing;
  if (typing) return;
  if (ev.key.toLowerCase() === 'm') {
    S9.onAction('mobile-view', document.body, ev);
    return;
  }
  const tuning = document.activeElement.classList.contains('s9-knob') || document.activeElement.classList.contains('s9-slider');
  if (tuning && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) {
    ev.preventDefault();
    const d = (ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : -1) * (ev.key === 'ArrowUp' || ev.key === 'ArrowDown' ? .5 : .1);
    S9.tune(s.freq + d);
    return;
  }
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    ev.preventDefault();
    const i = S9.pages.findIndex(p => p.id === s.board);
    const next = clamp(i + (ev.key === 'ArrowRight' ? 1 : -1), 0, S9.pages.length - 1);
    S9.setBoard(S9.pages[next].id);
    return;
  }
  if (s.board === 'practice' && ['1', '2', '3', '4'].includes(ev.key)) {
    const k = ['A', 'B', 'C', 'D'][Number(ev.key) - 1];
    const target = $(`[data-act="choice"][data-choice="${k}"]`);
    if (target) S9.onAction('choice', target, ev);
    return;
  }
  if (s.board === 'practice' && ev.key === 'Enter') {
    S9.onAction('submit', document.body, ev);
  }
});

window.addEventListener('hashchange', () => {
  const id = location.hash.replace('#/', '');
  if (id && id !== S9.state.board && S9.pages.some(p => p.id === id)) S9.setBoard(id);
});

window.addEventListener('beforeprint', () => {
  document.documentElement.dataset.anim = 'off';
  if ($('#print-stack').innerHTML.trim() === '') S9.buildPrint();
});
window.addEventListener('afterprint', () => {
  S9.syncChrome();
  // 30 页副本只服务打印，打印完清栈，避免同名 landmark 常驻 DOM
  $('#print-stack').innerHTML = '';
});

const initial = location.hash.replace('#/', '');
if (S9.pages.some(p => p.id === initial)) S9.state.board = initial;
// 顶栏控件与其他界面控件同源：静态 HTML 只留容器，控件由 F.barTools() 渲染
$('.s9-bar-tools').innerHTML = F.barTools();
S9.render();

// 画布或手机屏滚动、视口变化时，已挂载的面板跟着触发器重定位
const placeOpenPanels = () => S9.pkMounted().forEach(S9.pkPlace);
document.addEventListener('scroll', placeOpenPanels, { passive: true, capture: true });
window.addEventListener('resize', placeOpenPanels);

let fitRaf = 0;
window.addEventListener('resize', () => {
  if (fitRaf) return;
  fitRaf = requestAnimationFrame(() => {
    fitRaf = 0;
    S9.fitScopes($('#board'));
  });
});

