/* PIXEL PRESS · press/kit.js · 像素组件交互与嵌入页通用交互层
   设计板里的组件都能被点 / 拖 / 键盘操作：
   1) 手写页（home / spec）走 pp-* 组件：单选组、开关、输入校验、排序表、弹层、Toast、动效分镜；
   2) 嵌入的 185 页 S9 面板没有 S9 运行时 —— 这里按 aria / data 状态做通用切换，
      并补齐最常用的业务动作（折叠、选择器、滑杆、旋钮）与链接跳转；
   3) 没有业务动作的按钮统一给一次板内 Toast，说明点击已被接收。 */
(function () {
  const P = window.PRESS;
  const doc = document;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const esc = (value) => String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const labelOf = (el) => (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '')
    .trim().replace(/\s+/g, ' ').slice(0, 28);

  /* ---------- 板内 Toast ---------- */
  let toastLayer = null;
  let toastTimer = 0;
  const ensureToastLayer = () => {
    if (toastLayer && doc.body.contains(toastLayer)) return toastLayer;
    toastLayer = doc.createElement('div');
    toastLayer.className = 'pp-toast-layer';
    toastLayer.setAttribute('role', 'status');
    toastLayer.setAttribute('aria-live', 'polite');
    toastLayer.setAttribute('aria-atomic', 'true');
    doc.body.appendChild(toastLayer);
    return toastLayer;
  };
  const toast = (message, tone = 'info') => {
    const layer = ensureToastLayer();
    const lamp = tone === 'error' ? 'var(--verm)' : tone === 'ok' ? 'var(--mint)' : 'var(--cobalt)';
    layer.innerHTML = `<div class="pp-toast" data-tone="${tone}"><i class="pp-lamp" style="--lamp:${lamp}"></i><span>${esc(message)}</span></div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (layer) layer.innerHTML = ''; }, 2600);
  };

  /* ---------- 选中态切换（pp-* 与嵌入 S9 控件共用） ---------- */
  const STATE_GROUP = '[role="radiogroup"], [role="tablist"], [role="group"], [role="listbox"],'
    + ' .pp-band, .s9-tabs, .s9-answer-grid, .s9-chips, .s9-pk-panel, .s9-muf-matrix,'
    + ' .s9-gear-cats, .s9-gear-presets, .s9-gear-models, .s9-bestiary-topic-rows';
  const STATE_SELECTOR = 'button, [role="button"], [role="tab"], [role="radio"], [role="option"], [role="switch"], [role="checkbox"],'
    + ' .s9-chip, .s9-choice, .s9-pk-opt, .s9-pager-btn, .s9-muf-cell, .s9-option, .s9-gear-model, .s9-gear-preset,'
    + ' .s9-us-token, .s9-us-principle, .s9-us-icon-cell, .s9-daily-vcell, .s9-heat-cell, .s9-swatch, .pp-chip, .pp-choice, .pp-option, .pp-dir-item';

  const isOn = (el) => {
    if (el.classList.contains('pp-option')) return el.dataset.state === 'on';
    if (el.hasAttribute('aria-checked')) return el.getAttribute('aria-checked') === 'true';
    if (el.hasAttribute('aria-pressed')) return el.getAttribute('aria-pressed') === 'true';
    if (el.hasAttribute('aria-selected')) return el.getAttribute('aria-selected') === 'true';
    if (el.dataset.state === 'on') return true;
    if (el.dataset.state === 'off') return false;
    if (el.dataset.on !== undefined) return el.dataset.on === '1';
    if (el.dataset.selected !== undefined) return el.dataset.selected === '1';
    if (el.dataset.checked !== undefined) return el.dataset.checked === '1';
    return false;
  };

  const setOn = (el, on) => {
    if (el.hasAttribute('data-on') || el.matches('.pp-chip, .s9-chip, .pp-choice, .s9-pk-opt, .s9-pager-btn, .s9-muf-cell')) {
      el.dataset.on = on ? '1' : '0';
    }
    if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', String(on));
    if (el.hasAttribute('aria-checked') || ['radio', 'switch', 'checkbox'].includes(el.getAttribute('role'))) {
      el.setAttribute('aria-checked', String(on));
    }
    if (el.hasAttribute('aria-selected') || ['tab', 'option'].includes(el.getAttribute('role'))) {
      el.setAttribute('aria-selected', String(on));
    }
    if (el.classList.contains('s9-choice')) el.dataset.state = on ? 'on' : 'off';
    if (el.classList.contains('s9-option')) el.dataset.state = on ? 'on' : '';
    if (el.classList.contains('pp-option')) el.dataset.state = on ? 'on' : 'off';
    if (el.hasAttribute('data-selected')) el.dataset.selected = on ? '1' : '0';
    if (el.hasAttribute('data-checked')) el.dataset.checked = on ? '1' : '0';
    if (el.hasAttribute('aria-current')) el.setAttribute('aria-current', on ? 'true' : 'false');
  };

  const groupKey = (el, n) => {
    if (el.classList.contains('pp-chip')) return n.classList.contains('pp-chip') ? 'pp-chip' : null;
    if (el.classList.contains('s9-chip')) return n.classList.contains('s9-chip') ? 's9-chip' : null;
    if (el.classList.contains('s9-choice')) return n.classList.contains('s9-choice') ? 's9-choice' : null;
    if (el.classList.contains('s9-option')) return n.classList.contains('s9-option') ? 's9-option' : null;
    if (el.classList.contains('s9-pk-opt')) return n.classList.contains('s9-pk-opt') ? 's9-pk-opt' : null;
    if (el.classList.contains('pp-choice')) return n.classList.contains('pp-choice') ? 'pp-choice' : null;
    if (el.classList.contains('pp-option')) return n.classList.contains('pp-option') ? 'pp-option' : null;
    if (el.classList.contains('pp-dir-item')) return n.classList.contains('pp-dir-item') ? 'pp-dir-item' : null;
    if (el.dataset.act) return n.dataset.act === el.dataset.act ? n.dataset.act : null;
    return n.className === el.className ? el.className : null;
  };

  const groupMembers = (el) => {
    const role = el.getAttribute('role');
    if (role === 'switch' || role === 'checkbox' || (el.matches('.s9-choice') && role !== 'radio')) return [el];
    const group = el.closest(STATE_GROUP) || el.parentElement;
    if (!group) return [el];
    const members = [...group.querySelectorAll(STATE_SELECTOR)].filter((n) => {
      if (n.disabled || n.getAttribute('aria-disabled') === 'true') return false;
      return groupKey(el, n);
    });
    return members.length ? members : [el];
  };

  const toggleControl = (el) => {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    if (!hasToggleState(el)) return false;
    const role = el.getAttribute('role');
    const independent = role === 'switch' || role === 'checkbox'
      || (el.matches('.s9-choice') && role !== 'radio');
    const members = independent ? [el] : groupMembers(el);
    const nextOn = members.length > 1 ? true : !isOn(el);
    members.forEach((m) => setOn(m, m === el ? nextOn : false));
    return true;
  };

  const hasToggleState = (el) => el.hasAttribute('aria-pressed')
    || el.hasAttribute('aria-checked')
    || el.hasAttribute('aria-selected')
    || el.hasAttribute('data-on')
    || el.hasAttribute('data-selected')
    || el.hasAttribute('data-checked')
    || el.dataset.state === 'on' || el.dataset.state === 'off'
    || el.matches('.pp-chip, .pp-choice, .pp-switch, .pp-option, .pp-dir-item, .s9-chip, .s9-choice, .s9-pk-opt, .s9-pager-btn, .s9-muf-cell, .s9-option, .s9-gear-model, .s9-gear-preset, .s9-us-token, .s9-us-principle, .s9-us-icon-cell, .s9-daily-vcell, .s9-heat-cell, .s9-swatch');

  /* ---------- 折叠 / 目标显隐 ---------- */
  const toggleTarget = (el, targetId) => {
    const target = targetId ? doc.getElementById(targetId) : null;
    if (!target) return false;
    const open = target.hidden;
    target.hidden = !open;
    if (el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', String(open));
    if (el.hasAttribute('data-expanded')) el.setAttribute('data-expanded', String(open));
    if (el.hasAttribute('data-open')) el.setAttribute('data-open', open ? '1' : '0');
    return true;
  };

  /* ---------- 嵌入页选择器（s9-pk-*） ---------- */
  const closePick = (pop) => {
    if (!pop) return;
    pop.removeAttribute('data-open');
    pop.querySelectorAll('.s9-pk-panel').forEach((panel) => {
      panel.hidden = true;
      panel.dataset.state = 'closed';
    });
    pop.querySelectorAll('.s9-pk-trigger[aria-expanded="true"]').forEach((trigger) => {
      trigger.setAttribute('aria-expanded', 'false');
    });
  };

  const closeAllPicks = (except) => {
    doc.querySelectorAll('.pp-s9-embed .s9-pk-pop').forEach((pop) => {
      if (pop !== except) closePick(pop);
    });
  };

  const togglePick = (trigger) => {
    const pop = trigger.closest('.s9-pk-pop');
    const targetId = trigger.dataset.target || trigger.getAttribute('aria-controls');
    const panel = (targetId && doc.getElementById(targetId)) || (pop && pop.querySelector('.s9-pk-panel'));
    if (!panel) return;
    const open = trigger.getAttribute('aria-expanded') === 'true';
    closeAllPicks(pop);
    if (open) {
      panel.hidden = true;
      panel.dataset.state = 'closed';
      trigger.setAttribute('aria-expanded', 'false');
      if (pop) pop.removeAttribute('data-open');
      return;
    }
    panel.hidden = false;
    panel.dataset.state = 'open';
    trigger.setAttribute('aria-expanded', 'true');
    if (pop) pop.setAttribute('data-open', '1');
  };

  const pickOption = (opt) => {
    const panel = opt.closest('.s9-pk-panel');
    const pop = opt.closest('.s9-pk-pop');
    if (!panel) return;
    panel.querySelectorAll('.s9-pk-opt').forEach((m) => {
      const on = m === opt;
      m.dataset.checked = on ? '1' : '0';
      m.dataset.active = on ? '1' : '0';
      m.setAttribute('aria-selected', String(on));
    });
    const value = opt.dataset.v || opt.textContent.trim();
    const trigger = pop ? pop.querySelector('.s9-pk-trigger') : null;
    const slot = trigger ? trigger.querySelector('[data-pk-value]') : null;
    if (slot) slot.textContent = value;
    closePick(pop);
  };

  /* ---------- 嵌入页滑杆 / 旋钮 ---------- */
  const setSliderValue = (sl, value) => {
    const min = Number(sl.dataset.min ?? sl.getAttribute('aria-valuemin') ?? 0);
    const max = Number(sl.dataset.max ?? sl.getAttribute('aria-valuemax') ?? 100);
    const step = Number(sl.dataset.step ?? 1) || 1;
    const raw = clamp(value, min, max);
    const snapped = clamp(min + Math.round((raw - min) / step) * step, min, max);
    const decimals = Math.max(0, (String(step).split('.')[1] || '').length);
    const textValue = decimals ? snapped.toFixed(decimals) : String(snapped);
    const oldText = sl.getAttribute('aria-valuetext') || '';
    const suffix = oldText.replace(/^-?[\d.,]+/, '');
    const text = textValue + suffix;
    const pos = `${(max > min ? (snapped - min) / (max - min) * 100 : 0).toFixed(2)}%`;
    const fill = sl.querySelector('.s9-slider-fill');
    const thumb = sl.querySelector('.s9-slider-thumb');
    const bubble = sl.querySelector('.s9-slider-bubble');
    if (fill) fill.style.width = pos;
    if (thumb) thumb.style.left = pos;
    if (bubble) {
      bubble.style.left = pos;
      bubble.textContent = text;
    }
    sl.setAttribute('aria-valuenow', textValue);
    sl.setAttribute('aria-valuetext', text);
    return snapped;
  };

  const sliderFromPointer = (sl, clientX) => {
    const rect = sl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const min = Number(sl.dataset.min ?? sl.getAttribute('aria-valuemin') ?? 0);
    const max = Number(sl.dataset.max ?? sl.getAttribute('aria-valuemax') ?? 100);
    const step = Number(sl.dataset.step ?? 1) || 1;
    const pct = clamp((clientX - rect.left) / rect.width, 0, 1);
    const raw = min + pct * (max - min);
    const snapped = clamp(min + Math.round((raw - min) / step) * step, min, max);
    setSliderValue(sl, snapped);
  };

  const setKnobValue = (knob, value) => {
    const min = Number(knob.getAttribute('aria-valuemin') ?? 0);
    const max = Number(knob.getAttribute('aria-valuemax') ?? 100);
    const v = clamp(value, min, max);
    const pct = max > min ? (v - min) / (max - min) : 0;
    const pointer = knob.querySelector('.s9-knob-pointer');
    if (pointer) pointer.style.transform = `rotate(${-135 + pct * 270}deg)`;
    const ticks = [...knob.querySelectorAll('.s9-knob-ticks i')];
    const active = Math.round(pct * Math.max(0, ticks.length - 1));
    ticks.forEach((tick, i) => { tick.dataset.on = i === active ? '1' : '0'; });
    const oldNow = knob.getAttribute('aria-valuenow') || '0';
    const decimals = (oldNow.split('.')[1] || '').length;
    const textValue = v.toFixed(Math.min(3, decimals || 1));
    knob.setAttribute('aria-valuenow', textValue);
    const root = knob.closest('.s9-page') || knob.parentElement;
    if (root) {
      root.querySelectorAll('[data-freq]').forEach((out) => {
        out.textContent = textValue + (out.textContent.includes('MHz') ? ' MHz' : '');
      });
      const linkSlider = root.querySelector('.s9-slider[data-slider="1"]');
      if (linkSlider) setSliderValue(linkSlider, v);
    }
    return v;
  };

  let sliderDrag = null;
  let knobDrag = null;
  let pixelKnobDrag = null;
  const setPixelKnob = (knob, value) => {
    const min = Number(knob.dataset.min || 0);
    const max = Number(knob.dataset.max || 100);
    const v = clamp(value, min, max);
    const pct = max > min ? (v - min) / (max - min) : 0;
    const pointer = knob.querySelector('.pp-knob-pointer');
    if (pointer) pointer.style.transform = `rotate(${-135 + pct * 270}deg)`;
    const decimals = Number(knob.dataset.decimals || 1);
    const text = v.toFixed(decimals);
    knob.setAttribute('aria-valuenow', text);
    knob.setAttribute('aria-valuetext', text + (knob.dataset.unit || ''));
    const outId = knob.dataset.ppKnobOut;
    const out = outId ? doc.getElementById(outId) : null;
    if (out) out.textContent = text + (knob.dataset.unit || '');
    return v;
  };
  doc.addEventListener('pointerdown', (event) => {
    if (!(event.target instanceof Element)) return;
    const pixelKnob = event.target.closest('.pp-knob');
    if (pixelKnob) {
      event.preventDefault();
      pixelKnobDrag = {
        knob: pixelKnob,
        id: event.pointerId,
        startX: event.clientX,
        startValue: Number(pixelKnob.getAttribute('aria-valuenow') || pixelKnob.dataset.min || 0),
      };
      const min = Number(pixelKnob.dataset.min || 0);
      const max = Number(pixelKnob.dataset.max || 100);
      const rect = pixelKnob.getBoundingClientRect();
      const pct = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      pixelKnobDrag.startValue = min + pct * (max - min);
      setPixelKnob(pixelKnob, pixelKnobDrag.startValue);
      return;
    }
    const embed = event.target.closest('.pp-s9-embed');
    if (!embed) return;
    const sl = event.target.closest('.s9-slider[role="slider"]');
    if (sl) {
      event.preventDefault();
      sliderDrag = { sl, id: event.pointerId };
      if (sl.setPointerCapture) {
        try { sl.setPointerCapture(event.pointerId); } catch (error) { /* 非指针事件忽略 */ }
      }
      sliderFromPointer(sl, event.clientX);
      return;
    }
    const knob = event.target.closest('.s9-knob');
    if (knob) {
      event.preventDefault();
      knobDrag = {
        knob,
        id: event.pointerId,
        startX: event.clientX,
        startValue: Number(knob.getAttribute('aria-valuenow') || 0),
      };
      return;
    }
    // 点选择器外任意处收起已展开的 Picker
    const pop = event.target.closest('.s9-pk-pop');
    if (!event.target.closest('.s9-pk-trigger')) closeAllPicks(pop);
  });
  doc.addEventListener('pointermove', (event) => {
    if (pixelKnobDrag && pixelKnobDrag.id === event.pointerId) {
      const knob = pixelKnobDrag.knob;
      const min = Number(knob.dataset.min || 0);
      const max = Number(knob.dataset.max || 100);
      const delta = (event.clientX - pixelKnobDrag.startX) / 140 * (max - min);
      setPixelKnob(knob, pixelKnobDrag.startValue + delta);
      return;
    }
    if (sliderDrag && sliderDrag.id === event.pointerId) {
      sliderFromPointer(sliderDrag.sl, event.clientX);
      return;
    }
    if (knobDrag && knobDrag.id === event.pointerId) {
      const knob = knobDrag.knob;
      const min = Number(knob.getAttribute('aria-valuemin') ?? 0);
      const max = Number(knob.getAttribute('aria-valuemax') ?? 100);
      const delta = (event.clientX - knobDrag.startX) / 140 * (max - min);
      setKnobValue(knob, knobDrag.startValue + delta);
    }
  });
  const endDrag = (event) => {
    if (sliderDrag && sliderDrag.id === event.pointerId) sliderDrag = null;
    if (knobDrag && knobDrag.id === event.pointerId) knobDrag = null;
    if (pixelKnobDrag && pixelKnobDrag.id === event.pointerId) pixelKnobDrag = null;
  };
  doc.addEventListener('pointerup', endDrag);
  doc.addEventListener('pointercancel', endDrag);

  /* ---------- 手写页：像素弹层 / 排序表 / 动效 ---------- */
  let dialogReturn = null;
  const openDialog = (id, trigger) => {
    const layer = doc.getElementById(id);
    if (!layer) return;
    dialogReturn = trigger || doc.activeElement;
    layer.hidden = false;
    const first = layer.querySelector('[data-pp-dialog-close], button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (first) first.focus();
  };
  const closeDialog = (layer) => {
    if (!layer) return;
    layer.hidden = true;
    if (dialogReturn && typeof dialogReturn.focus === 'function') dialogReturn.focus();
    dialogReturn = null;
  };

  const sortTable = (th) => {
    const table = th.closest('table.pp-table');
    if (!table) return;
    const headRow = th.parentElement;
    const index = [...headRow.children].indexOf(th);
    const tbody = table.tBodies[0];
    if (!tbody) return;
    if (!table._rows) table._rows = [...tbody.rows];
    const current = th.getAttribute('aria-sort') || 'none';
    const next = current === 'ascending' ? 'descending' : current === 'descending' ? 'none' : 'ascending';
    [...headRow.children].forEach((cell) => {
      if (cell.hasAttribute('data-sort')) cell.setAttribute('aria-sort', 'none');
    });
    th.setAttribute('aria-sort', next);
    const rows = next === 'none' ? [...table._rows] : [...table._rows].sort((a, b) => {
      const av = a.cells[index].textContent.trim();
      const bv = b.cells[index].textContent.trim();
      const an = Number.parseFloat(av);
      const bn = Number.parseFloat(bv);
      const cmp = Number.isFinite(an) && Number.isFinite(bn) ? an - bn : av.localeCompare(bv, 'zh-CN');
      return next === 'ascending' ? cmp : -cmp;
    });
    rows.forEach((row) => tbody.appendChild(row));
  };

  const playMotion = (card) => {
    const box = card.querySelector('.pp-motion-box');
    if (!box) return;
    box.removeAttribute('data-play');
    void box.offsetWidth;
    box.setAttribute('data-play', card.dataset.motion || 'press');
  };

  /* ---------- 嵌入页链接 ---------- */
  const routeExists = (path) => P.manifest.some((page) => page.path === path);
  const navigateEmbedLink = (event, link) => {
    const href = link.getAttribute('href') || '';
    if (/^(https?:|mailto:|tel:)/.test(href)) return;
    if (href.startsWith('#/')) {
      const rawPath = href.slice(1).split(/[?#]/)[0];
      let path = rawPath;
      if (!routeExists(path) && path.startsWith('/pg_')) {
        const guess = '/' + path.slice(4).replace(/_/g, '-');
        if (routeExists(guess)) path = guess;
      }
      if (!routeExists(path)) {
        event.preventDefault();
        toast(`已触发 · ${labelOf(link) || rawPath}`);
        return;
      }
      event.preventDefault();
      location.hash = '#' + path;
      return;
    }
    event.preventDefault();
    toast(labelOf(link) ? `已触发 · ${labelOf(link)}` : '已触发 · 链接');
  };

  /* ---------- 统一点击分发 ---------- */
  doc.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const board = doc.getElementById('board');
    if (!board || !board.contains(target)) return;

    const dialogOpen = target.closest('[data-pp-dialog-open]');
    if (dialogOpen) {
      event.preventDefault();
      openDialog(dialogOpen.dataset.ppDialogOpen, dialogOpen);
      return;
    }
    const dialogClose = target.closest('[data-pp-dialog-close]');
    if (dialogClose) {
      event.preventDefault();
      closeDialog(dialogClose.closest('.pp-dialog-layer'));
      if (dialogClose.hasAttribute('data-pp-toast')) {
        toast(dialogClose.dataset.ppToast || labelOf(dialogClose), dialogClose.dataset.ppToastTone || 'info');
      }
      return;
    }
    const dialogLayer = target.closest('.pp-dialog-layer');
    if (dialogLayer && target === dialogLayer) {
      closeDialog(dialogLayer);
      return;
    }

    const toastBtn = target.closest('[data-pp-toast]');
    if (toastBtn) {
      event.preventDefault();
      toast(toastBtn.dataset.ppToast || labelOf(toastBtn), toastBtn.dataset.ppToastTone || 'info');
      return;
    }

    const refreshBtn = target.closest('[data-pp-refresh]');
    if (refreshBtn) {
      event.preventDefault();
      refreshBtn.dataset.busy = '1';
      setTimeout(() => { delete refreshBtn.dataset.busy; }, 1000);
      toast(refreshBtn.dataset.ppRefresh || '已刷新', 'ok');
      return;
    }

    const clickBtn = target.closest('[data-pp-click]');
    if (clickBtn) {
      event.preventDefault();
      const targetId = clickBtn.dataset.ppClick;
      const targetBtn = targetId ? doc.getElementById(targetId) : null;
      if (targetBtn) {
        targetBtn.click();
        toast(clickBtn.dataset.ppClickToast || labelOf(clickBtn));
      }
      return;
    }

    const stepBtn = target.closest('[data-pp-step]');
    if (stepBtn) {
      event.preventDefault();
      const input = doc.getElementById(stepBtn.dataset.ppStep);
      if (input) {
        const dir = stepBtn.dataset.ppStepDir === '-1' ? -1 : 1;
        const step = Number(input.getAttribute('step') || 1) * dir;
        const min = input.min !== '' ? Number(input.min) : -Infinity;
        const max = input.max !== '' ? Number(input.max) : Infinity;
        const next = clamp((Number(input.value) || 0) + step, min, max);
        input.value = String(next);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return;
    }

    const sortTh = target.closest('table.pp-table th[data-sort]');
    if (sortTh) {
      event.preventDefault();
      sortTable(sortTh);
      return;
    }

    const motionCard = target.closest('[data-motion]');
    if (motionCard) {
      event.preventDefault();
      playMotion(motionCard);
      return;
    }

    const embed = target.closest('.pp-s9-embed');
    if (embed) {
      const link = target.closest('a[href]');
      if (link) {
        navigateEmbedLink(event, link);
        return;
      }
      if (target.closest('input, select, textarea, label')) return;
      const ctl = target.closest('button, [data-act], [role="button"], [role="tab"], [role="radio"], [role="option"], [role="switch"], [role="checkbox"], .s9-chip, .s9-choice, .s9-pk-opt, .s9-pager-btn');
      if (!ctl || ctl === embed) return;
      if (ctl.matches('summary')) return;
      if (ctl.disabled || ctl.getAttribute('aria-disabled') === 'true') {
        event.preventDefault();
        return;
      }
      if (ctl.matches('.s9-knob, .s9-slider')) return;
      const act = ctl.dataset.act || '';
      if (act === 'bm-filter' || act === 'bm-del-group') {
        event.preventDefault();
        window.HAM_BOOKMARK_GROUPS.activate(ctl, setOn, toast);
        return;
      }
      if (act === 'pk-toggle') {
        event.preventDefault();
        togglePick(ctl);
        return;
      }
      if (act === 'pk-opt') {
        event.preventDefault();
        pickOption(ctl);
        return;
      }
      if (act === 'fold-toggle') {
        event.preventDefault();
        toggleTarget(ctl, ctl.dataset.target);
        return;
      }
      if (act === 'review-expand') {
        event.preventDefault();
        toggleTarget(ctl, ctl.getAttribute('aria-controls'));
        return;
      }
      if (act === 'dir-group') {
        event.preventDefault();
        toggleTarget(ctl, `${ctl.dataset.dir || ''}-${ctl.dataset.g || ''}`);
        return;
      }
      event.preventDefault();
      if (toggleControl(ctl)) return;
      toast(labelOf(ctl) ? `已触发 · ${labelOf(ctl)}` : '已触发 · 面板按钮');
      return;
    }

    const row = target.closest('table.pp-table tbody tr[data-row]');
    if (row && !target.closest('button, a, input, .pp-choice, .pp-chip, .pp-dir-item')) {
      event.preventDefault();
      const selected = row.getAttribute('data-selected') === '1';
      row.setAttribute('data-selected', selected ? '0' : '1');
      row.setAttribute('aria-selected', String(!selected));
      return;
    }

    const hit = target.closest('.pp-chip, .pp-choice, .pp-switch, .pp-btn, .pp-option, .pp-dir-item');
    if (hit) {
      if (hit.disabled) return;
      if (hit.matches('a[href]')) return;
      if (hit.matches('.pp-chip, .pp-choice, .pp-switch, .pp-option, .pp-dir-item')) {
        if (hit.matches('.pp-chip') && hit.closest('[role="radiogroup"]')) event.preventDefault();
        if (hit.matches('.pp-option, .pp-dir-item')) event.preventDefault();
        const toggled = toggleControl(hit);
        if (toggled && hit.hasAttribute('data-pp-set')) {
          const targetEl = hit.dataset.ppSet ? doc.querySelector(hit.dataset.ppSet) : null;
          if (targetEl) targetEl.setAttribute(hit.dataset.ppAttr || 'data-state', hit.dataset.ppValue || '');
        }
        if (toggled && hit.hasAttribute('data-pp-meter-set')) {
          const meter = doc.getElementById(hit.dataset.ppMeterSet);
          if (meter) {
            const value = Number(hit.dataset.ppMeterVal || 0);
            [...meter.querySelectorAll('i')].forEach((seg, i) => {
              if (i < value) seg.setAttribute('data-lit', '1');
              else seg.removeAttribute('data-lit');
            });
            meter.setAttribute('aria-valuenow', String(value));
            meter.setAttribute('aria-valuetext', 'S' + value);
          }
        }
        if (toggled && hit.closest('.pp-band')) {
          const band = hit.closest('.pp-band');
          const selected = band.querySelector('.pp-chip[aria-checked="true"]');
          const display = doc.querySelector('[data-band-display]');
          if (selected && display) display.textContent = `ON AIR / 今日值机 · ${selected.textContent.trim()}`;
          const status = doc.querySelector('.pp-site-status');
          if (selected && status) {
            const lamp = status.querySelector('.pp-lamp');
            status.textContent = '';
            if (lamp) status.appendChild(lamp);
            status.append(`ON AIR · ${selected.textContent.trim()}`);
          }
        }
        return;
      }
      if (hit.matches('.pp-btn')) {
        if (hit.dataset.act === 'toggle') {
          event.preventDefault();
          toggleControl(hit);
          return;
        }
        if (hit.hasAttribute('data-pp-set')) {
          const targetEl = hit.dataset.ppSet ? doc.querySelector(hit.dataset.ppSet) : null;
          if (targetEl) targetEl.setAttribute(hit.dataset.ppAttr || 'data-state', hit.dataset.ppValue || '');
        }
      }
    }
  });

  /* ---------- 输入：滑杆读数 / 就地校验 ---------- */
  doc.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.matches('input[data-pp-filter]')) {
      const scope = target.closest('[data-pp-filter-root]') || doc;
      const needle = target.value.trim().toLowerCase();
      scope.querySelectorAll('[data-pp-filter-item]').forEach((item) => {
        item.hidden = needle !== '' && !item.textContent.toLowerCase().includes(needle);
      });
      if (needle) {
        scope.querySelectorAll('details').forEach((group) => {
          if ([...group.querySelectorAll('[data-pp-filter-item]')].some((item) => item.textContent.toLowerCase().includes(needle))) {
            group.open = true;
          }
        });
      }
      return;
    }
    if (target.matches('input[data-pp-range-out]')) {
      const out = doc.getElementById(target.dataset.ppRangeOut);
      if (out) out.textContent = target.value + (target.dataset.ppUnit || '');
      return;
    }
    if (target.matches('input[data-pp-freq]')) {
      const value = Number(target.value);
      const valid = Number.isFinite(value) && value >= 1.8 && value <= 30;
      target.setAttribute('aria-invalid', valid ? 'false' : 'true');
      const err = doc.getElementById(target.dataset.ppFreq);
      if (err) err.hidden = valid;
      return;
    }
    if (target.matches('.pp-s9-embed input[type="range"]')) {
      target.setAttribute('aria-valuetext', target.value + (target.dataset.unit ? ' ' + target.dataset.unit : ''));
      const key = target.dataset.morseRange;
      if (key) {
        const out = doc.querySelector(`.pp-s9-embed [data-morse-out="${key}"]`);
        if (out) {
          const text = target.value + (target.dataset.unit ? ' ' + target.dataset.unit : '');
          const first = out.firstChild;
          if (first && first.nodeType === Node.TEXT_NODE) first.nodeValue = target.value + ' ';
          else out.textContent = text;
        }
      }
    }
  });

  doc.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (!target.closest('#board .pp-page-body')) return;
    if (target.matches('[data-pp-select-toast]')) {
      toast(`${target.dataset.ppSelectToast} · ${target.value}`);
    }
  });

  /* ---------- 键盘：Esc 关弹层 / 方向键换选项 / 滑杆与旋钮步进 ---------- */
  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const openLayer = doc.querySelector('.pp-dialog-layer:not([hidden])');
      if (openLayer) {
        event.preventDefault();
        event.stopPropagation();
        closeDialog(openLayer);
        return;
      }
    }
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const openDialogLayer = doc.querySelector('.pp-dialog-layer:not([hidden])');
    if (openDialogLayer && event.key === 'Tab') {
      const focusable = [...openDialogLayer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.disabled && !el.hidden);
      if (focusable.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }
    const pick = target.closest('[role="radio"], [role="tab"]');
    if (pick && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      const group = pick.closest('[role="radiogroup"], [role="tablist"]');
      if (group) {
        const items = [...group.querySelectorAll('[role="radio"], [role="tab"]')]
          .filter((el) => !el.disabled && el.getAttribute('aria-disabled') !== 'true');
        const index = items.indexOf(pick);
        if (index >= 0 && items.length > 1) {
          const next = event.key === 'Home' ? 0
            : event.key === 'End' ? items.length - 1
              : (index + ((event.key === 'ArrowRight' || event.key === 'ArrowDown') ? 1 : -1) + items.length) % items.length;
          event.preventDefault();
          items[next].focus();
          items[next].click();
          return;
        }
      }
    }
    const pixelKnob = target.closest('.pp-knob');
    if (pixelKnob) {
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const min = Number(pixelKnob.dataset.min || 0);
      const max = Number(pixelKnob.dataset.max || 100);
      const step = Number(pixelKnob.dataset.step || (max - min) / 24);
      const cur = Number(pixelKnob.getAttribute('aria-valuenow') || min);
      let next = cur;
      if (event.key === 'Home') next = min;
      else if (event.key === 'End') next = max;
      else {
        const dir = (event.key === 'ArrowLeft' || event.key === 'ArrowDown') ? -1 : 1;
        const mult = (event.key === 'PageUp' || event.key === 'PageDown') ? 10 : 1;
        next = cur + dir * step * mult;
      }
      setPixelKnob(pixelKnob, next);
      return;
    }
    if (!target.closest('.pp-s9-embed')) return;
    const sl = target.closest('.s9-slider[role="slider"]');
    const knob = target.closest('.s9-knob');
    if (!sl && !knob) return;
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const el = sl || knob;
    const min = Number(el.dataset.min ?? el.getAttribute('aria-valuemin') ?? 0);
    const max = Number(el.dataset.max ?? el.getAttribute('aria-valuemax') ?? 100);
    const step = sl ? Number(sl.dataset.step ?? 1) : (max - min) / 24;
    const cur = Number(el.getAttribute('aria-valuenow') ?? min);
    let next = cur;
    if (event.key === 'Home') next = min;
    else if (event.key === 'End') next = max;
    else {
      const dir = (event.key === 'ArrowLeft' || event.key === 'ArrowDown') ? -1 : 1;
      const mult = (event.key === 'PageUp' || event.key === 'PageDown') ? 10 : 1;
      next = cur + dir * step * mult;
    }
    if (sl) setSliderValue(sl, next);
    else setKnobValue(knob, next);
  }, true);

  P.kit = { toast, toggleControl, setSliderValue, setKnobValue, setPixelKnob };
})();
