/* S9 CONSOLE · s9/src/main.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
document.addEventListener('change', (ev) => {
  const target = ev.target instanceof Element ? ev.target : null;
  if (target && target.matches('.s9-scheme-select')) { S9.setScheme(target.value); return; }
  // 视口宽度数字输入：失焦 / Enter 时提交；越界夹回 320–1600，非法输入还原当前值。
  if (target && target.matches('[data-vw-input]')) {
    const raw = Number(target.value);
    if (Number.isFinite(raw) && String(target.value).trim() !== '') {
      S9.setPreviewWidth(raw, { commit: true });
      target.value = String(S9.state.mobileWidth);
    } else {
      target.value = String(S9.clampViewportWidth(S9.state.mobileWidth));
    }
  }
});

document.addEventListener('click', (ev) => {
  const target = ev.target instanceof Element ? ev.target : null;
  // 点浮层外任意处收起 Picker；手机屏内的路由 Sheet 不算「外部」，否则点条目会先被收起
  if (target && !target.closest('.s9-pk-layer')
    && !target.closest('.s9-mobile-shell > .s9-pk-panel')
    && !target.closest('[data-act="pk-toggle"]')
    && !target.closest('[data-act="dock-nav"][data-board="palette"]')) S9.pkCloseAll();
  const el = target && target.closest('[data-act]');
  // 任何可点控件都先给指针反馈：以前只有 `[data-act]` 有涟漪，裸 `<button>` 点下去毫无反应。
  const ctl = el || (target ? S9.pressableOf(target) : null);
  if (ctl && !ctl.disabled && ev.detail !== 0) S9.ripple(ev.clientX, ev.clientY);
  if (ev.target.id === 'overlay') { S9.closeAll(); return; }
  if (!el) {
    // 没有业务动作的控件走统一兜底：切换选中态或提示「已触发」
    if (ctl && !ctl.disabled && !ctl.closest('a[href]')) S9.inertPress(ctl);
    return;
  }
  if (el.disabled) return;
  S9.onAction(el.dataset.act, el, ev);
  // 屏内 Dialog / FAB 抽屉由 data-open 驱动，交互后同步 inert 与 aria-hidden
  S9.syncPortalA11y();
});

document.addEventListener('input', (ev) => {
  // 史密斯圆图：滑杆与频率输入只局部刷新读数，不重建整板，拖动时焦点与指针捕获都不丢。
  const smRange = ev.target.closest ? ev.target.closest('[data-sm-range]') : null;
  if (smRange) {
    S9.smSetFromRange(smRange);
    return;
  }
  const smFreq = ev.target.closest ? ev.target.closest('[data-sm-freq]') : null;
  if (smFreq) {
    S9.smSetFreq(smFreq);
    return;
  }
  // 小工具 / 计算台：目录搜索只筛 DOM，不重建整板；试算工位就地重算。
  const tbQ = ev.target.dataset && ev.target.dataset.tbQ;
  if (tbQ !== undefined) {
    S9.state.tbQuery = ev.target.value;
    if (S9.tbApplyFilter) S9.tbApplyFilter();
    return;
  }
  const tbCalc = ev.target.dataset && ev.target.dataset.tbCalc;
  if (tbCalc !== undefined) {
    if (S9.tbCalc) S9.tbCalc(tbCalc, ev.target.dataset.k);
    return;
  }
  // Cabrillo：输入值同步到板内状态，主题切换 / 手机预览重渲染后不丢；生成时再读一次 DOM。
  const cbField = ev.target.dataset && ev.target.dataset.cbField;
  if (cbField !== undefined) {
    if (S9.cbState) S9.cbState[cbField] = ev.target.value;
    return;
  }
  // QSL 设计器：字段输入同步到板内状态并立即重画卡面；
  // 产品的 150 ms 防抖只影响 canvas 重绘，不阻塞输入，这里也不做输入节流。
  const qdField = ev.target.dataset && ev.target.dataset.qdField;
  if (qdField !== undefined) {
    if (S9.qdState) {
      S9.qdState[qdField] = ev.target.value;
      S9.qdPaint();
    }
    return;
  }
  // 竞赛录入：呼号 / 交换 / 频率同步到板内状态；呼号变体提示与「我发出」读数就地更新。
  const clField = ev.target.dataset && ev.target.dataset.clField;
  if (clField !== undefined) {
    if (!S9.clState) return;
    ev.target.removeAttribute('aria-invalid');
    if (clField === 'call' || clField === 'rcvd') {
      S9.clState.draft[clField] = ev.target.value;
      if (clField === 'call') {
        const call = String(ev.target.value).trim().toUpperCase();
        const info = S9.clInfo(call);
        S9.clSetHint('muted', info ? `${call} · ${info[0]} · CQ ${info[2]}` : '输入呼号后显示实体与分区');
        S9.clScpGroupsRefresh();
      }
    } else if (clField === 'freq') {
      S9.clState.freq = ev.target.value;
    } else if (clField === 'myExch') {
      S9.clState.myExch = ev.target.value;
      const sent = document.getElementById('cl-sent-value');
      if (sent) sent.textContent = S9.clSentText();
    }
    S9.clUpdateSummary();
    return;
  }
  // 配速：目标 / 计划时长只重算读数区，不重建整板，输入焦点不丢。
  const clPace = ev.target.dataset && ev.target.dataset.clPace;
  if (clPace !== undefined) {
    if (!S9.clState) return;
    S9.clState[clPace] = ev.target.value;
    const body = document.getElementById('cl-pace-body');
    if (body) body.innerHTML = S9.clPaceBodyHtml();
    return;
  }
  // 执照申办：发照日期变了就重算 5 年后的到期日，并收起上一次的成功态。
  const liIssue = ev.target.dataset && ev.target.dataset.liIssue;
  if (liIssue !== undefined) {
    S9.liIssueChanged(ev.target);
    return;
  }
  // QSL 标签打印：起始日期与跳过张数只收窄本页派生，不重建整板，输入焦点不丢。
  const qlSince = ev.target.dataset && ev.target.dataset.qlSince;
  if (qlSince !== undefined) {
    S9.qlState.since = ev.target.value;
    S9.qlState.confirm = false;
    S9.qlSync();
    return;
  }
  const qlSkip = ev.target.dataset && ev.target.dataset.qlSkip;
  if (qlSkip !== undefined) {
    S9.qlState.skip = S9.qlClampSkip(ev.target.value);
    S9.qlState.confirm = false;
    S9.qlSync();
    return;
  }
  // 莫尔斯台面 / 训练参数：原生 range 只更新同行的读数，不重建面板。
  const morseRange = ev.target.dataset && ev.target.dataset.morseRange;
  if (morseRange !== undefined) {
    const row = ev.target.closest('.s9-morse-range-row');
    const out = row ? row.querySelector(`[data-morse-out="${morseRange}"]`) : null;
    const unit = ev.target.dataset.unit || '';
    if (out) out.innerHTML = `${ev.target.value} <i>${unit}</i>`;
    ev.target.setAttribute('aria-valuetext', `${ev.target.value} ${unit}`);
    return;
  }
  // 分区台：输入即撤掉上一次「未找到」的红框与错误句，避免旧错误跟着新输入。
  if (ev.target.dataset && ev.target.dataset.zoneQ !== undefined) {
    const root = ev.target.closest('[data-zone-root]');
    if (root) {
      ev.target.removeAttribute('aria-invalid');
      const error = $('[data-zone-error]', root);
      if (error) {
        error.hidden = true;
        error.textContent = '';
      }
    }
    return;
  }
  // 网格台：查询框转大写并即时更新读数 + 地图十字；呼号搜索即时重算筛选，不重建输入框。
  if (ev.target.dataset && ev.target.dataset.gmQuery !== undefined) {
    const root = ev.target.closest('[data-gm-root]');
    if (root) {
      const pos = ev.target.selectionStart;
      ev.target.value = ev.target.value.toUpperCase();
      if (pos !== null) ev.target.setSelectionRange(pos, pos);
      S9.gmQueryDraw(root);
      S9.gmDraw(root);
    }
    return;
  }
  if (ev.target.dataset && ev.target.dataset.gmCallsign !== undefined) {
    const root = ev.target.closest('[data-gm-root]');
    if (root) {
      root.dataset.gmCall = ev.target.value.trim().toUpperCase();
      S9.gmDraw(root);
    }
    return;
  }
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
  // 术语表：输入即筛，保留焦点与滚动位置；计数 / 分类条 / 空态由 glossUpdate 统一刷新。
  const glossSearch = ev.target.dataset && ev.target.dataset.glossSearch;
  if (glossSearch !== undefined) {
    S9.state.glossQ = ev.target.value;
    S9.state.glossLimit = 60;
    S9.glossUpdate();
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
let viewportResize = null;
/* 史密斯圆图拖动：捕获挂在 <svg> 上，重画内部图元不会中断拖动。 */
let smDrag = null;
// 频率输入失焦时把越界值夹回 0.1–6000 MHz，并写回归一化后的显示值。
document.addEventListener('change', (ev) => {
  const smFreq = ev.target.closest ? ev.target.closest('[data-sm-freq]') : null;
  if (!smFreq) return;
  S9.smSetFreq(smFreq);
  smFreq.value = String(S9.smState.freq);
  S9.smPaint();
});
document.addEventListener('pointerdown', (ev) => {
  const smChart = ev.target instanceof Element ? ev.target.closest('[data-sm-chart]') : null;
  if (!smChart || ev.button !== 0) return;
  smDrag = { svg: smChart, id: ev.pointerId };
  S9.smState.dragging = true;
  try { smChart.setPointerCapture(ev.pointerId); } catch (err) { /* 非指针事件忽略 */ }
  S9.smSetFromPoint(smChart, ev.clientX, ev.clientY);
  ev.preventDefault();
}, { passive: false });
document.addEventListener('pointermove', (ev) => {
  if (!smDrag || smDrag.id !== ev.pointerId) return;
  S9.smSetFromPoint(smDrag.svg, ev.clientX, ev.clientY);
});
const smDragEnd = (ev) => {
  if (!smDrag || smDrag.id !== ev.pointerId) return;
  try { smDrag.svg.releasePointerCapture(ev.pointerId); } catch (err) { /* 已释放 */ }
  smDrag = null;
  S9.smState.dragging = false;
  S9.smPaint();
};
document.addEventListener('pointerup', smDragEnd);
document.addEventListener('pointercancel', smDragEnd);
document.addEventListener('pointerdown', (ev) => {
  // 发报键：按下起侧音并记起点，松开写入按键时长；真正的点/划在 click 里追加，
  // 这样鼠标、触摸和键盘 Enter 共用同一条拍发路径。
  const morseKey = ev.target.closest('[data-morse-send-key]');
  if (morseKey) {
    morseKey.dataset.state = 'active';
    morseKey.__down = performance.now();
    S9.morseToneStart(
      Number((document.querySelector('[data-morse-range="tone"]') || {}).value || 700),
      Number((document.querySelector('[data-morse-range="volume"]') || {}).value || 100),
    );
    return;
  }
  const vpResize = ev.target.closest('[data-vw-resize]');
  if (vpResize) {
    viewportResize = { id: ev.pointerId, startX: ev.clientX, startWidth: S9.clampViewportWidth(S9.state.mobileWidth) };
    try { vpResize.setPointerCapture(ev.pointerId); } catch (err) { /* 非指针事件忽略 */ }
    ev.preventDefault();
    return;
  }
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
    S9.dragSlider(sl, ev.clientX);
    ev.preventDefault();
  }
});
document.addEventListener('pointermove', (ev) => {
  if (viewportResize && ev.pointerId === viewportResize.id) {
    S9.setPreviewWidth(viewportResize.startWidth + (ev.clientX - viewportResize.startX), { live: true });
    return;
  }
  if (knobDrag) S9.tune(knobDrag.startFreq + (knobDrag.startY - ev.clientY) * .06);
  if (sliderDrag) S9.dragSlider(sliderDrag, ev.clientX);
});
const morseKeyUp = () => {
  const key = document.querySelector('[data-morse-send-key][data-state="active"]');
  if (!key) return;
  const start = key.__down || performance.now();
  key.dataset.lastPress = String(Math.max(40, performance.now() - start));
  key.dataset.state = 'idle';
  S9.morseToneStop();
};
const pointerDragEnd = () => {
  if (viewportResize) {
    viewportResize = null;
    S9.commitPreviewWidth();
  }
  if (sliderDrag && sliderDrag.dataset && sliderDrag.dataset.vwRange) S9.commitPreviewWidth();
  knobDrag = null;
  sliderDrag = null;
};
document.addEventListener('pointerup', () => { pointerDragEnd(); morseKeyUp(); });
document.addEventListener('pointercancel', () => { pointerDragEnd(); morseKeyUp(); });
document.addEventListener('wheel', (ev) => {
  const knob = ev.target.closest('.s9-knob');
  if (!knob) return;
  ev.preventDefault();
  S9.tune(S9.state.freq - Math.sign(ev.deltaY) * .1);
}, { passive: false });

document.addEventListener('keydown', (ev) => {
  const s = S9.state;
  const embed = !!S9.embed;
  const mod = ev.metaKey || ev.ctrlKey;
  // 嵌入预览（父板 >480px 视口）：只屏蔽会驱动设计板外壳的全局快捷键（M / 方向键换板 / ⌘K / `/`），
  // 页面内交互（滑杆方向键、练习页 1–4 / Enter、各 tablist、Esc 收浮层）仍走下面同一套分支。
  // 与产品分工一致：⌘K / Ctrl+K 只做路由跳转，/ 才开全局静态搜索。
  if (!embed && mod && ev.key.toLowerCase() === 'k') { ev.preventDefault(); S9.openPalette(); return; }
  if (!embed && ev.key === '/' && !mod && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)
      && !document.activeElement.isContentEditable) { ev.preventDefault(); S9.openGlobalSearch(); return; }
  // 易混淆辨析的模式 tablist：方向键 / Home / End 移动并激活，和产品 Tabs 的键盘契约一致。
  if (ev.target instanceof Element) {
    // 可排序表头：Enter / Space 等同点击表头，键盘不再只能看不能切排序。
    const sortTh = ev.target.closest('th[data-sort]');
    if (sortTh && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      sortTh.click();
      return;
    }
    // QSL 设计器的版式 / 拼版两组单选：roving tabindex + 方向键移动并选中，
    // 与产品 RadioGroup 的键盘契约一致；选中动作仍走统一的 qd-template / qd-imposition。
    const qdRadio = ev.target.closest('[data-qd-radio]');
    if (qdRadio && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(ev.key)) {
      const group = qdRadio.closest('[role="radiogroup"]');
      const opts = group ? $$('[data-qd-radio]', group) : [];
      const i = opts.indexOf(qdRadio);
      if (i >= 0 && opts.length) {
        const next = ev.key === 'Home' ? 0
          : ev.key === 'End' ? opts.length - 1
            : (i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
        ev.preventDefault();
        opts[next].focus();
        opts[next].click();
      }
      return;
    }
    // 信号听辨、呼号抄收的单选：方向键在同一组内移动并选中，与产品 ChipGroup 的
    // 「选中随焦点」一致；所有选项仍留在 Tab 序里，不做 roving tabindex。
    const chip = ev.target.closest('[data-act="sid-filter"], [data-act="copy-mode"]');
    if (chip && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(ev.key)) {
      const group = chip.closest('[role="radiogroup"]');
      const opts = group ? $$('[role="radio"]:not(:disabled)', group) : [];
      const i = opts.indexOf(chip);
      if (i >= 0 && opts.length) {
        const next = ev.key === 'Home' ? 0
          : ev.key === 'End' ? opts.length - 1
            : (i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
        ev.preventDefault();
        opts[next].focus();
        opts[next].click();
      }
      return;
    }
    const morseTab = ev.target.closest('[data-act="morse-channel"]');
    if (morseTab && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(ev.key)) {
      const tabs = $$('[data-act="morse-channel"]', morseTab.closest('[role="tablist"]'));
      const i = tabs.indexOf(morseTab);
      const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1
        : (i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length;
      ev.preventDefault();
      tabs[next].focus();
      S9.onAction('morse-channel', tabs[next], ev);
      return;
    }
    const confTab = ev.target.closest('[data-act="conf-mode"]');
    if (confTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) {
      const tabs = $$('[data-act="conf-mode"]');
      const i = tabs.indexOf(confTab);
      const n = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1
        : (i + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      ev.preventDefault();
      tabs[n].focus();
      S9.onAction('conf-mode', tabs[n], ev);
      return;
    }
    // 分区台的定位框：Enter 等同「定位」，不把 Enter 冒泡给全站快捷键。
    const zoneInput = ev.target.closest('[data-zone-q]');
    if (zoneInput && ev.key === 'Enter') {
      ev.preventDefault();
      const root = zoneInput.closest('[data-zone-root]');
      const locate = root ? $('[data-act="zone-locate"]', root) : null;
      if (locate) S9.onAction('zone-locate', locate, ev);
      return;
    }
    // 网格查询框：Enter 等同「定位」按钮，把地图居中到网格；逐字输入只更新读数。
    const gmInput = ev.target.closest('[data-gm-query]');
    if (gmInput && ev.key === 'Enter') {
      ev.preventDefault();
      const root = gmInput.closest('[data-gm-root]');
      const locate = root ? $('[data-act="gm-query"][data-focus="1"]', root) : null;
      if (locate) S9.onAction('gm-query', locate, ev);
      return;
    }
    // 分区标尺：一行 10 格（CQ）/ 15 格（ITU），方向键按行列移动，Home / End 到首尾；
    // 只移动焦点、不自动选中，避免读屏用户扫格时不断触发读数。
    const zoneCell = ev.target.closest('.s9-zone-cell');
    if (zoneCell && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(ev.key)) {
      const cells = $$('.s9-zone-cell', zoneCell.closest('[data-zone-grid]'));
      const i = cells.indexOf(zoneCell);
      const cols = Number(getComputedStyle(zoneCell.closest('[data-zone-grid]')).getPropertyValue('--zone-cols')) || 10;
      const next = ev.key === 'Home' ? 0
        : ev.key === 'End' ? cells.length - 1
          : ev.key === 'ArrowLeft' ? i - 1
            : ev.key === 'ArrowRight' ? i + 1
              : ev.key === 'ArrowUp' ? i - cols
                : i + cols;
      ev.preventDefault();
      if (next >= 0 && next < cells.length) {
        cells.forEach((cell) => { cell.tabIndex = cell === cells[next] ? 0 : -1; });
        cells[next].focus();
      }
      return;
    }
  }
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
    if (!embed) S9.onAction('mobile-view', document.body, ev);
    return;
  }
  // 预览右侧拖拽手柄：方向键 ±10px（Shift ±1px），Home / End 到 320 / 1600。
  if (ae.dataset && ae.dataset.vwResize !== undefined
      && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(ev.key)) {
    ev.preventDefault();
    const V = S9.VIEWPORT;
    const cur = S9.clampViewportWidth(s.mobileWidth);
    const step = ev.shiftKey ? 1 : V.step;
    let next = cur;
    if (ev.key === 'Home') next = V.min;
    else if (ev.key === 'End') next = V.max;
    else next = cur + ((ev.key === 'ArrowRight' || ev.key === 'ArrowUp') ? step : -step);
    S9.setPreviewWidth(next, { commit: true });
    return;
  }
  const tuning = ae.classList.contains('s9-knob') || ae.classList.contains('s9-slider');
  if (tuning && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) {
    ev.preventDefault();
    if (ae.dataset.labRange || ae.dataset.vwRange) S9.stepSliderByKey(ae, ev.key);
    else {
      const d = (ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : -1) * (ev.key === 'ArrowUp' || ev.key === 'ArrowDown' ? .5 : .1);
      S9.tune(s.freq + d);
    }
    return;
  }
  if ((ae.dataset.labRange || ae.dataset.vwRange) && ['PageUp', 'PageDown', 'Home', 'End'].includes(ev.key)) {
    ev.preventDefault();
    S9.stepSliderByKey(ae, ev.key);
    return;
  }
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    // 保留横滚区的原生方向键滚动，滑杆步进也不能触发换板。
    if (ae.getAttribute('role') === 'slider' || ae.closest('[data-gl-scrub], ham-scroll-region[tabindex="0"]')) return;
    if (embed) return;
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

const qp = new URLSearchParams(location.search);
// 嵌入预览：父板以 iframe 按所选视口宽度加载本页，隐藏设计板外壳，只渲染页面本身。
S9.embed = qp.get('embed') === '1';
if (S9.embed) document.documentElement.dataset.embed = '1';
const qTheme = qp.get('theme');
if (qTheme === 'light' || qTheme === 'dark') S9.state.theme = qTheme;
const qScheme = qp.get('scheme');
if (qScheme && S9.SCHEMES.some(([id]) => id === qScheme)) S9.state.scheme = qScheme;
if (!S9.embed) {
  if (qp.get('view') === 'mobile') S9.state.mobile = 1;
  const qW = qp.get('w');
  if (qW !== null && qW.trim() !== '' && Number.isFinite(Number(qW))) {
    S9.state.mobileWidth = S9.clampViewportWidth(Number(qW));
    S9.state.mobile = 1;
  }
}
const qRoute = qp.get('route');
if (qRoute) {
  const routePage = S9.pages.find(p => p.route === qRoute);
  if (routePage) S9.state.board = routePage.id;
}
const qBoard = qp.get('board');
if (qBoard && S9.pages.some(p => p.id === qBoard)) S9.state.board = qBoard;
const initial = location.hash.replace('#/', '');
if (S9.pages.some(p => p.id === initial)) S9.state.board = initial;
if (S9.embed) {
  window.addEventListener('message', (ev) => {
    // 只接受父窗口（同源 iframe 预览）或自身来源；file:// 下 origin 为 'null' 时也不能放开给任意窗口。
    if (ev.source !== window.parent && ev.source !== window) return;
    if (location.origin !== 'null' && ev.origin !== location.origin) return;
    if (!ev.data || typeof ev.data !== 'object') return;
    const d = ev.data;
    if (d.type !== 's9-preview-sync') return;
    let rerender = false;
    if (d.board && S9.pages.some(p => p.id === d.board) && d.board !== S9.state.board) {
      S9.state.board = d.board;
      rerender = true;
    }
    if (d.theme === 'light' || d.theme === 'dark') S9.state.theme = d.theme;
    if (d.scheme && S9.SCHEMES.some(([id]) => id === d.scheme)) S9.state.scheme = d.scheme;
    if (d.liveBg === 'auto' || d.liveBg === 'full' || d.liveBg === 'off') S9.state.liveBg = d.liveBg;
    if (rerender) { S9.render(); S9.burstLiveBg(); } else S9.syncChrome();
  });
}
// 顶栏控件与其他界面控件同源：静态 HTML 只留容器，控件由 F.barTools() 渲染
$('.s9-bar-tools').innerHTML = F.barTools();
S9.render();
const qRail = qp.get('rail');
if (qRail && window.HAM_DESIGN_RAIL) {
  window.HAM_DESIGN_RAIL.restoreWhenSettled($('.s9-rail'), () => S9.restoreRail(qRail));
}
const railQ = $('#rail-q');
if (railQ) {
  railQ.value = S9.railQuery || '';
  railQ.addEventListener('input', () => {
    S9.railQuery = railQ.value;
    S9.applyRailFilter();
  });
}

/* ---------- 分区台地图：拖拽平移 / 悬停读数 ---------- */
let zoneDrag = null;
const zoneViewOf = (svg) => {
  const [x, y, w, h] = (svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/).map(Number);
  return { x, y, w, h };
};
const zoneApplyView = (root, svg, x, y, w, h) => {
  const view = `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  root.dataset.zoneView = view;
  svg.setAttribute('viewBox', view);
};
document.addEventListener('pointerdown', (ev) => {
  const svg = ev.target instanceof Element ? ev.target.closest('[data-zone-svg]') : null;
  if (!svg || ev.button !== 0) return;
  const root = svg.closest('[data-zone-root]');
  if (!root) return;
  const v = zoneViewOf(svg);
  zoneDrag = { svg, root, id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, ...v, moved: false };
  svg.dataset.dragging = '1';
  const tip = $('[data-zone-tip]', root);
  if (tip) tip.hidden = true;
});
document.addEventListener('pointermove', (ev) => {
  if (zoneDrag && zoneDrag.id === ev.pointerId) {
    const d = zoneDrag;
    const rect = d.svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = (ev.clientX - d.sx) * (d.w / rect.width);
    const dy = (ev.clientY - d.sy) * (d.h / rect.height);
    if (Math.abs(ev.clientX - d.sx) + Math.abs(ev.clientY - d.sy) > 4) d.moved = true;
    const nx = Math.min(Math.max(0, d.x - dx), 720 - d.w);
    const ny = Math.min(Math.max(0, d.y - dy), 360 - d.h);
    zoneApplyView(d.root, d.svg, nx, ny, d.w, d.h);
    return;
  }
  const map = ev.target instanceof Element ? ev.target.closest('[data-zone-map]') : null;
  if (!map) return;
  const root = map.closest('[data-zone-root]');
  const svg = root ? $('[data-zone-svg]', root) : null;
  if (!root || !svg) return;
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const v = zoneViewOf(svg);
  const px = (ev.clientX - rect.left) / rect.width;
  const py = (ev.clientY - rect.top) / rect.height;
  const lon = ((v.x + px * v.w) / 2 - 180 + 540) % 360 - 180;
  const lat = 90 - (v.y + py * v.h) / 2;
  const coord = $('[data-zone-coord] b', root);
  if (coord) {
    coord.textContent = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
  }
  const node = ev.target.closest('.s9-zone-shape, .s9-zone-dot');
  const tip = $('[data-zone-tip]', root);
  if (!node || !tip) {
    if (tip) tip.hidden = true;
    return;
  }
  const ent = S9.ZONE_BY_DXCC.get(Number(node.dataset.dxcc) || 0);
  if (!ent) { tip.hidden = true; return; }
  const name = $('[data-zone-tip-name]', tip);
  const zone = $('[data-zone-tip-zone]', tip);
  if (name) name.textContent = ent.name;
  if (zone) zone.textContent = `CQ ${S9.zonePad(ent.cq)} · ITU ${S9.zonePad(ent.itu)}`;
  tip.hidden = false;
  const tx = Math.min(Math.max(8, ev.clientX - rect.left + 14), Math.max(8, rect.width - 196));
  const ty = Math.min(Math.max(8, ev.clientY - rect.top - 16), Math.max(8, rect.height - 54));
  tip.style.left = `${tx}px`;
  tip.style.top = `${ty}px`;
});
const zoneDragEnd = (ev) => {
  if (!zoneDrag || zoneDrag.id !== ev.pointerId) return;
  const d = zoneDrag;
  zoneDrag = null;
  d.svg.dataset.dragging = '0';
  if (d.moved) {
    d.root.__suppressClick = true;
    setTimeout(() => { d.root.__suppressClick = false; }, 350);
  }
};
document.addEventListener('pointerup', zoneDragEnd);
document.addEventListener('pointercancel', zoneDragEnd);
document.addEventListener('pointerleave', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-zone-map]') : null;
  if (!map) return;
  const tip = $('[data-zone-tip]', map);
  if (tip) tip.hidden = true;
  const root = map.closest('[data-zone-root]');
  const coord = root ? $('[data-zone-coord] b', root) : null;
  if (coord) coord.textContent = '—';
}, true);
document.addEventListener('dblclick', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-zone-map]') : null;
  const root = map ? map.closest('[data-zone-root]') : null;
  if (root) S9.zoneZoom(root, 'reset');
});

/* ---------- 灰线台（/grayline）：拖拽平移 / 滚轮缩放 / 双击复位 / 偏移滑杆 ----------
   板面 aria-label 与提示早就写着这四个动作，但此前没有任何监听：
   缩放按钮与 5 个预设没有 data-act，滑杆也没有指针处理，鼠标操作完全没有反应。 */
let glDrag = null;
let glScrub = null;
const glScrubAt = (el, clientX, quiet) => {
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0) return;
  const pct = clamp((clientX - rect.left) / rect.width, 0, 1);
  S9.glSetOffset((pct - 0.5) * 24, quiet);
};
document.addEventListener('pointerdown', (ev) => {
  const target = ev.target instanceof Element ? ev.target : null;
  if (!target) return;
  const scrub = target.closest('[data-gl-scrub]');
  if (scrub) {
    glScrub = { id: ev.pointerId, el: scrub };
    glScrubAt(scrub, ev.clientX);
    ev.preventDefault();
    return;
  }
  const svg = target.closest('[data-gl-svg]');
  if (!svg || ev.button !== 0) return;
  const v = S9.glView();
  glDrag = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, cx: v.x + v.w / 2, cy: v.y + v.h / 2, w: v.w, h: v.h };
  svg.dataset.dragging = '1';
  ev.preventDefault();
});
document.addEventListener('pointermove', (ev) => {
  if (glScrub && glScrub.id === ev.pointerId) {
    const scrub = $('#board [data-gl-scrub]');
    if (scrub) glScrubAt(scrub, ev.clientX, true);
    return;
  }
  if (!glDrag || glDrag.id !== ev.pointerId) return;
  const svg = $('#board [data-gl-svg]');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0) return;
  const d = glDrag;
  const dx = (ev.clientX - d.sx) * (d.w / rect.width);
  const dy = (ev.clientY - d.sy) * (d.h / rect.height);
  S9.glState.view = { cx: d.cx - dx, cy: d.cy - dy };
  S9.glMount();
});
const glPointerEnd = (ev) => {
  if (glScrub && glScrub.id === ev.pointerId) {
    glScrub = null;
    S9.toast(S9.glOffsetLabel().badge);
  }
  if (glDrag && glDrag.id === ev.pointerId) {
    glDrag = null;
    const svg = $('#board [data-gl-svg]');
    if (svg) svg.dataset.dragging = '0';
  }
};
document.addEventListener('pointerup', glPointerEnd);
document.addEventListener('pointercancel', glPointerEnd);
document.addEventListener('wheel', (ev) => {
  const svg = ev.target instanceof Element ? ev.target.closest('[data-gl-svg]') : null;
  if (!svg) return;
  ev.preventDefault();
  S9.glZoom(ev.deltaY < 0 ? 'in' : 'out', true);
}, { passive: false });
document.addEventListener('dblclick', (ev) => {
  if (ev.target instanceof Element && ev.target.closest('[data-gl-map]')) S9.glZoom('reset');
});
document.addEventListener('keydown', (ev) => {
  const scrub = ev.target instanceof Element ? ev.target.closest('[data-gl-scrub]') : null;
  if (!scrub) return;
  const step = { ArrowLeft: -0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowUp: 0.5, PageDown: -6, PageUp: 6 }[ev.key];
  if (step === undefined && ev.key !== 'Home' && ev.key !== 'End') return;
  ev.preventDefault();
  if (ev.key === 'Home') S9.glSetOffset(-12);
  else if (ev.key === 'End') S9.glSetOffset(12);
  else S9.glSetOffset(S9.glState.offset + step);
});

/* ---------- 传播预测（/muf）：矩阵选格 / 时刻滑杆 ----------
   矩阵 240 个格子与时刻滑杆此前都只有 aria 状态，没有动作：点格不选中、拖滑杆不动。 */
let mufScrub = null;
const mufScrubAt = (el, clientX, quiet) => {
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0) return;
  const pct = clamp((clientX - rect.left) / rect.width, 0, 1);
  S9.mufPick(null, Math.round(pct * 23), quiet);
};
document.addEventListener('pointerdown', (ev) => {
  const scrub = ev.target instanceof Element ? ev.target.closest('[data-muf-scrub]') : null;
  if (!scrub) return;
  mufScrub = { id: ev.pointerId };
  mufScrubAt(scrub, ev.clientX);
  ev.preventDefault();
});
document.addEventListener('pointermove', (ev) => {
  if (!mufScrub || mufScrub.id !== ev.pointerId) return;
  const scrub = $('#board [data-muf-scrub]');
  if (scrub) mufScrubAt(scrub, ev.clientX, true);
});
const mufScrubEnd = (ev) => {
  if (!mufScrub || mufScrub.id !== ev.pointerId) return;
  mufScrub = null;
  S9.toast(`查看时刻 · ${pad(S9.mufSel.hour)}:00 UTC`);
};
document.addEventListener('pointerup', mufScrubEnd);
document.addEventListener('pointercancel', mufScrubEnd);
document.addEventListener('keydown', (ev) => {
  const scrub = ev.target instanceof Element ? ev.target.closest('[data-muf-scrub]') : null;
  if (!scrub) return;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, PageDown: -6, PageUp: 6 }[ev.key];
  if (step === undefined && ev.key !== 'Home' && ev.key !== 'End') return;
  ev.preventDefault();
  if (ev.key === 'Home') S9.mufPick(null, 0);
  else if (ev.key === 'End') S9.mufPick(null, 23);
  else S9.mufPick(null, S9.mufSel.hour + step);
});

/* ---------- 网格台地图：拖拽 / 悬停 / 点击反查 ---------- */
let gmDrag = null;
const gmPointAt = (svg, clientX, clientY) => {
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const [x, y, w, h] = (svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/).map(Number);
  const svgX = x + (clientX - rect.left) / rect.width * w;
  const svgY = y + (clientY - rect.top) / rect.height * h;
  const lon = ((svgX / 2 - 180 + 540) % 360) - 180;
  const lat = 90 - svgY / 2;
  return { lat: Math.min(90, Math.max(-90, lat)), lon };
};
document.addEventListener('pointerdown', (ev) => {
  const svg = ev.target instanceof Element ? ev.target.closest('[data-gm-svg]') : null;
  if (!svg || ev.button !== 0) return;
  const root = svg.closest('[data-gm-root]');
  if (!root) return;
  const [x, y, w, h] = (svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/).map(Number);
  gmDrag = { svg, root, id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, x, y, w, h, moved: false };
  // 点击反查在 pointerdown 就落值：选中动作会重建热力层，click 阶段原来的 rect 已脱离文档，
  // 那时再按 closest 找地图会找不到。
  const pos = gmPointAt(svg, ev.clientX, ev.clientY);
  if (pos) {
    root.dataset.gmPointLat = pos.lat.toFixed(4);
    root.dataset.gmPointLon = pos.lon.toFixed(4);
  }
  svg.dataset.dragging = '1';
  const tip = $('[data-gm-tip]', root);
  if (tip) tip.hidden = true;
});
document.addEventListener('pointermove', (ev) => {
  if (gmDrag && gmDrag.id === ev.pointerId) {
    const d = gmDrag;
    const rect = d.svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = (ev.clientX - d.sx) * (d.w / rect.width);
    const dy = (ev.clientY - d.sy) * (d.h / rect.height);
    if (Math.abs(ev.clientX - d.sx) + Math.abs(ev.clientY - d.sy) > 4) d.moved = true;
    const nx = Math.min(Math.max(0, d.x - dx), 720 - d.w);
    const ny = Math.min(Math.max(0, d.y - dy), 360 - d.h);
    S9.gmApplyView(d.root, d.svg, nx, ny, d.w, d.h);
    return;
  }
  const map = ev.target instanceof Element ? ev.target.closest('[data-gm-map]') : null;
  if (!map) return;
  const root = map.closest('[data-gm-root]');
  const svg = root ? $('[data-gm-svg]', root) : null;
  if (!root || !svg) return;
  const pos = gmPointAt(svg, ev.clientX, ev.clientY);
  if (!pos) return;
  const coord = $('[data-gm-coord] b', root);
  if (coord) {
    coord.textContent = `${Math.abs(pos.lat).toFixed(1)}°${pos.lat >= 0 ? 'N' : 'S'} ${Math.abs(pos.lon).toFixed(1)}°${pos.lon >= 0 ? 'E' : 'W'}`;
  }
  const tip = $('[data-gm-tip]', root);
  if (!tip) return;
  const level = S9.gmLevel(root);
  const grid = S9.gmGridFromLatLon(pos.lat, pos.lon);
  const key = level === 'square' ? S9.gmSquareIndex(grid).join('-') : S9.gmFieldKey(grid);
  const derive = S9.gmDerive(root);
  const field = level === 'field' ? derive.fields.get(key) : null;
  const square = level === 'square' ? derive.squares.get(key) : null;
  $$('.s9-gm-hit[data-hover]', root).forEach((x) => { delete x.dataset.hover; });
  const hit = $(`.s9-gm-hit[data-key="${key}"]`, root);
  if (hit) hit.dataset.hover = '1';
  const name = $('[data-gm-tip-name]', tip);
  const meta = $('[data-gm-tip-meta]', tip);
  if (level === 'field') {
    if (name) name.textContent = S9.gmFieldLabel(key);
    if (meta) meta.textContent = field ? `${field.grids.size} 网格 · ${field.rows.length} QSO` : '未通联';
  } else {
    if (name) name.textContent = S9.gmSquareLabel(key.split('-').map(Number));
    if (meta) {
      const n = square ? square.rows.length : 0;
      const confirmed = square ? square.rows.filter((e) => e.qsl === 'confirmed').length : 0;
      meta.textContent = n ? `${n} QSO · ${confirmed} 已确认` : '未通联';
    }
  }
  tip.hidden = false;
  const rect = svg.getBoundingClientRect();
  const tx = Math.min(Math.max(8, ev.clientX - rect.left + 14), Math.max(8, rect.width - 190));
  const ty = Math.min(Math.max(8, ev.clientY - rect.top - 16), Math.max(8, rect.height - 54));
  tip.style.left = `${tx}px`;
  tip.style.top = `${ty}px`;
});
const gmDragEnd = (ev) => {
  if (!gmDrag || gmDrag.id !== ev.pointerId) return;
  const d = gmDrag;
  gmDrag = null;
  d.svg.dataset.dragging = '0';
  if (d.moved) {
    d.root.__gmSuppressClick = true;
    setTimeout(() => { d.root.__gmSuppressClick = false; }, 350);
  }
};
document.addEventListener('pointerup', gmDragEnd);
document.addEventListener('pointercancel', gmDragEnd);
document.addEventListener('pointerleave', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-gm-map]') : null;
  if (!map) return;
  // 在 map 内部从一个子元素移到另一个子元素也会触发 pointerleave；只有真正离开地图才清读数。
  if (ev.relatedTarget instanceof Node && map.contains(ev.relatedTarget)) return;
  const tip = $('[data-gm-tip]', map);
  if (tip) tip.hidden = true;
  const root = map.closest('[data-gm-root]');
  $$('.s9-gm-hit[data-hover]', root).forEach((x) => { delete x.dataset.hover; });
  const coord = root ? $('[data-gm-coord] b', root) : null;
  if (coord) coord.textContent = '—';
}, true);
document.addEventListener('click', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-gm-map]') : null;
  if (!map) return;
  // HUD 里的缩放按钮不是地图点选：不写点击反查。
  if (ev.target.closest('.s9-gm-hud')) return;
  const root = map.closest('[data-gm-root]');
  // field / square 的点击已由动作重绘（pointerdown 也写好了反查坐标），这里不再重画一次。
  if (ev.target.closest('[data-act="gm-field"], [data-act="gm-square"]')) return;
  const svg = root ? $('[data-gm-svg]', root) : null;
  if (!root || !svg) return;
  const pos = gmPointAt(svg, ev.clientX, ev.clientY);
  if (!pos) return;
  root.dataset.gmPointLat = pos.lat.toFixed(4);
  root.dataset.gmPointLon = pos.lon.toFixed(4);
  S9.gmDraw(root);
});
document.addEventListener('dblclick', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-gm-map]') : null;
  const root = map ? map.closest('[data-gm-root]') : null;
  if (root) S9.gmZoom(root, 'reset');
});

/* ---------- DXCC 奖状台地图：拖拽 / 悬停 / 双击 ---------- */
let dxccDrag = null;
const dxccViewOf = (svg) => {
  const [x, y, w, h] = (svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/).map(Number);
  return { x, y, w, h };
};
const dxccPointAt = (svg, clientX, clientY) => {
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const v = dxccViewOf(svg);
  const px = v.x + (clientX - rect.left) / rect.width * v.w;
  const py = v.y + (clientY - rect.top) / rect.height * v.h;
  const lon = ((px / 2 - 180 + 540) % 360) - 180;
  const lat = 90 - py / 2;
  return { lat: Math.min(90, Math.max(-90, lat)), lon };
};
document.addEventListener('pointerdown', (ev) => {
  const svg = ev.target instanceof Element ? ev.target.closest('[data-dxcc-svg]') : null;
  if (!svg || ev.button !== 0) return;
  // HUD 里的缩放按钮是控件，不是地图拖动。
  if (ev.target.closest('.s9-dxcc-hud')) return;
  const root = svg.closest('[data-dxcc-root]');
  if (!root) return;
  const v = dxccViewOf(svg);
  dxccDrag = { svg, root, id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, ...v, moved: false };
  svg.dataset.dragging = '1';
  const tip = $('[data-dxcc-tip]', root);
  if (tip) tip.hidden = true;
});
document.addEventListener('pointermove', (ev) => {
  if (dxccDrag && dxccDrag.id === ev.pointerId) {
    const d = dxccDrag;
    const rect = d.svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = (ev.clientX - d.sx) * (d.w / rect.width);
    const dy = (ev.clientY - d.sy) * (d.h / rect.height);
    if (Math.abs(ev.clientX - d.sx) + Math.abs(ev.clientY - d.sy) > 4) d.moved = true;
    const nx = Math.min(Math.max(0, d.x - dx), 720 - d.w);
    const ny = Math.min(Math.max(0, d.y - dy), 360 - d.h);
    S9.dxccApplyView(d.root, d.svg, nx, ny, d.w, d.h);
    return;
  }
  const map = ev.target instanceof Element ? ev.target.closest('[data-dxcc-map]') : null;
  if (!map) return;
  const root = map.closest('[data-dxcc-root]');
  const svg = root ? $('[data-dxcc-svg]', root) : null;
  if (!root || !svg) return;
  const pos = dxccPointAt(svg, ev.clientX, ev.clientY);
  if (!pos) return;
  const coord = $('[data-dxcc-coord] b', root);
  if (coord) {
    coord.textContent = `${Math.abs(pos.lat).toFixed(1)}°${pos.lat >= 0 ? 'N' : 'S'} ${Math.abs(pos.lon).toFixed(1)}°${pos.lon >= 0 ? 'E' : 'W'}`;
  }
  const tip = $('[data-dxcc-tip]', root);
  const node = ev.target.closest('.s9-dxcc-shape, .s9-dxcc-dot');
  if (!node || !tip) {
    if (tip) tip.hidden = true;
    return;
  }
  const ent = S9.ZONE_BY_DXCC.get(Number(node.dataset.dxcc) || 0);
  if (!ent) { tip.hidden = true; return; }
  const band = root.dataset.dxccBand || '';
  const state = S9.dxccState(ent.dxcc, band);
  const name = $('[data-dxcc-tip-name]', tip);
  const meta = $('[data-dxcc-tip-state]', tip);
  if (name) name.textContent = ent.name;
  if (meta) meta.textContent = `${band ? band + ' · ' : ''}${S9.dxccStateText(state)}`;
  tip.hidden = false;
  const rect = svg.getBoundingClientRect();
  const tx = Math.min(Math.max(8, ev.clientX - rect.left + 14), Math.max(8, rect.width - 196));
  const ty = Math.min(Math.max(8, ev.clientY - rect.top - 16), Math.max(8, rect.height - 54));
  tip.style.left = `${tx}px`;
  tip.style.top = `${ty}px`;
});
const dxccDragEnd = (ev) => {
  if (!dxccDrag || dxccDrag.id !== ev.pointerId) return;
  const d = dxccDrag;
  dxccDrag = null;
  d.svg.dataset.dragging = '0';
  if (d.moved) {
    d.root.__suppressClick = true;
    setTimeout(() => { d.root.__suppressClick = false; }, 350);
  }
};
document.addEventListener('pointerup', dxccDragEnd);
document.addEventListener('pointercancel', dxccDragEnd);
document.addEventListener('pointerleave', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-dxcc-map]') : null;
  if (!map) return;
  // 地图内部从色块移到中心点也会触发 pointerleave；只有真正离开地图才清读数。
  if (ev.relatedTarget instanceof Node && map.contains(ev.relatedTarget)) return;
  const tip = $('[data-dxcc-tip]', map);
  if (tip) tip.hidden = true;
  const root = map.closest('[data-dxcc-root]');
  const coord = root ? $('[data-dxcc-coord] b', root) : null;
  if (coord) coord.textContent = '—';
}, true);
document.addEventListener('dblclick', (ev) => {
  const map = ev.target instanceof Element ? ev.target.closest('[data-dxcc-map]') : null;
  const root = map ? map.closest('[data-dxcc-root]') : null;
  if (root) S9.dxccZoom(root, 'reset');
});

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

