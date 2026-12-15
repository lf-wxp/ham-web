/* S9 CONSOLE · s9/src/runtime/interactions.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.toast = (msg) => {
  // 同一时刻只留一条：旧提示先播退场，新提示紧接着进场，不做瞬间移除
  $$('.s9-toast').forEach(dismissToast);
  const el = document.createElement('div');
  el.className = 's9-toast';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-atomic', 'true');
  el.textContent = msg;
  document.body.appendChild(el);
  // 动态节点在部分读屏里不播报，常驻 live region 再写一次
  const live = $('#s9-live');
  if (live) live.textContent = msg;
  el.__dwellTimer = setTimeout(() => dismissToast(el), S9.motion.toastDwell);
};

/* 复制唯一入口：成功 / 失败 / 不支持三态与文案只在这里定义。
   页面与动作分支只调用 S9.copy()，不再各自写 navigator.clipboard。 */
S9.copy = (text, opt = {}) => {
  const value = String(text || '').trim();
  if (!value) {
    S9.toast(opt.empty || '没有可复制的内容');
    return Promise.resolve(false);
  }
  const preview = opt.preview || 24;
  const okMsg = opt.ok || `已复制 · ${value.length > preview ? `${value.slice(0, preview)}…` : value}`;
  const fail = () => {
    S9.toast(opt.fail || '复制失败，请手动选择文本');
    return false;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(value)
      .then(() => {
        S9.toast(okMsg);
        return true;
      })
      .catch(fail);
  }
  // 非安全上下文没有 Clipboard API：用临时 textarea + execCommand 兜底，仍失败才提示手动选择。
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (e) {
    copied = false;
  }
  area.remove();
  if (copied) {
    S9.toast(okMsg);
    return Promise.resolve(true);
  }
  S9.toast(opt.unsupported || '当前环境不支持自动复制，请手动选择文本');
  return Promise.resolve(false);
};

S9.ripple = (x, y) => {
  const el = document.createElement('span');
  el.className = 's9-ripple';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), S9.motion.ripple);
};

/* ---------- 无业务动作控件的统一反馈层 ----------
   设计板里绝大多数控件只演示外观：`F.btn` / `F.chip` 没传 `act` 时输出的是裸 `<button>`，
   以前点击既没有涟漪、也没有 Toast，声明了 `data-on` / `aria-pressed` 的选中态也永远不变 ——
   看起来能点、点了没反应。这里统一兜底，把「可点」与「有响应」对齐：

   1) 声明了选中态的控件（`data-on` / `aria-pressed` / `aria-checked` / `aria-current` /
      `role=radio|tab|option|switch` / chip / pager / MUF 格子）在自己所在组内切换选中态；
   2) 纯动作按钮给一条板内 Toast（`已触发 · <名称>`），说明点击已被接收。

   已有 `data-act` 的控件不经过这里，页面的业务动作优先。 */
S9.PRESSABLE = 'button, [role="button"], [role="tab"], [role="radio"], [role="option"], [role="switch"], [role="checkbox"]';

S9.pressableOf = (node) => (node instanceof Element ? node.closest(S9.PRESSABLE) : null);

/* 组：先取语义容器，再退回父节点；MUF 矩阵的格子跨多行，归整张矩阵。 */
S9.groupOf = (el) => {
  if (el.classList.contains('s9-muf-cell')) return el.closest('.s9-muf-matrix') || el.parentElement;
  return el.closest('[role="radiogroup"], [role="tablist"], [role="group"], .s9-chips, .s9-tabs, .s9-pager, .s9-gl-presets')
    || el.parentElement;
};

/* 同组同类：标签 + 首个 `s9-*` 类名相同才算一组，避免把动作按钮混进选择组。 */
S9.controlKey = (el) => {
  const cls = typeof el.className === 'string'
    ? el.className.split(/\s+/).find(c => c.startsWith('s9-')) || ''
    : '';
  return `${el.tagName}.${cls}`;
};

S9.groupMembers = (el) => {
  const group = S9.groupOf(el);
  if (!group) return [el];
  const key = S9.controlKey(el);
  return [...group.querySelectorAll(S9.PRESSABLE)]
    .filter(n => n === el || S9.controlKey(n) === key);
};

S9.stateMode = (el) => {
  if (el.matches('[role="radio"], [role="tab"], [role="option"]')) return 'role';
  if (el.hasAttribute('aria-pressed')) return 'pressed';
  if (el.hasAttribute('aria-checked')) return 'checked';
  if (el.hasAttribute('aria-current')) return 'current';
  if (el.hasAttribute('data-on')) return 'on';
  if (el.matches('.s9-chip, .s9-pager-btn, .s9-muf-cell, .s9-apt-mode, .s9-pskr-chip, .s9-gear-model, .s9-choice, .s9-switch')) return 'on';
  return null;
};

S9.isOn = (el, mode) => {
  switch (mode) {
    case 'pressed': return el.getAttribute('aria-pressed') === 'true';
    case 'checked': return el.getAttribute('aria-checked') === 'true';
    case 'current': return el.getAttribute('aria-current') !== 'false';
    case 'role': {
      if (el.getAttribute('role') === 'tab') return el.getAttribute('aria-selected') === 'true' || el.dataset.on === '1';
      return el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-selected') === 'true' || el.dataset.on === '1';
    }
    default: return el.dataset.on === '1' || el.dataset.state === 'on';
  }
};

S9.setOn = (el, on, mode) => {
  const flag = on ? '1' : '0';
  el.dataset.on = flag;
  if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', String(on));
  if (el.hasAttribute('aria-checked') || el.getAttribute('role') === 'radio' || el.getAttribute('role') === 'switch') {
    el.setAttribute('aria-checked', String(on));
  }
  if (el.getAttribute('role') === 'tab' || el.getAttribute('role') === 'option') el.setAttribute('aria-selected', String(on));
  if (el.hasAttribute('aria-current')) {
    const cur = el.getAttribute('aria-current');
    el.setAttribute('aria-current', on ? (cur && cur !== 'false' ? cur : 'true') : 'false');
  }
  if (el.classList.contains('s9-choice')) el.dataset.state = on ? 'on' : 'off';
};

/* 无 `data-act` 的控件：有选中态就切换，没有就提示一次「已触发」。 */
S9.inertPress = (el) => {
  const mode = S9.stateMode(el);
  if (mode) {
    const members = S9.groupMembers(el);
    const on = members.length > 1 ? true : !S9.isOn(el, mode);
    members.forEach((m) => S9.setOn(m, m === el ? on : false, mode));
    return 'state';
  }
  if (el.dataset.inertToast === 'off') return 'none';
  const label = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  S9.toast(label ? `已触发 · ${label}` : '已触发 · 板内示意');
  return 'toast';
};

/* 共享滑块（F.slider）几何 / ARIA 刷新的唯一入口：默认调频滑块与传播模拟参数滑杆共用。 */
S9.syncSliderDom = (sl, value, text, now = String(value)) => {
  const min = Number(sl.dataset.min ?? sl.getAttribute('aria-valuemin') ?? 0);
  const max = Number(sl.dataset.max ?? sl.getAttribute('aria-valuemax') ?? 100);
  const pct = max > min ? clamp((value - min) / (max - min), 0, 1) * 100 : 0;
  const pos = `${pct.toFixed(2)}%`;
  const fill = $('.s9-slider-fill', sl);
  const thumb = $('.s9-slider-thumb', sl);
  const bubble = $('.s9-slider-bubble', sl);
  if (fill) fill.style.width = pos;
  if (thumb) thumb.style.left = pos;
  if (bubble) {
    bubble.style.left = pos;
    if (text !== undefined) bubble.textContent = text;
  }
  sl.setAttribute('aria-valuenow', now);
  if (text !== undefined) sl.setAttribute('aria-valuetext', text);
};

S9.updateTuneDom = () => {
  const s = S9.state;
  const pct = clamp((s.freq - 1.8) / 26.2, 0, 1);
  const deg = -135 + pct * 270;
  const on = Math.round(pct * 23);
  $$('.s9-knob-pointer').forEach(el => { el.style.transform = `rotate(${deg}deg)`; });
  $$('.s9-knob-ticks').forEach(box => $$('i', box).forEach((el, i) => { el.dataset.on = i === on ? '1' : '0'; }));
  $$('.s9-knob').forEach(el => { el.setAttribute('aria-valuenow', s.freq.toFixed(3)); });
  const text = `${s.freq.toFixed(3)} MHz${s.locked ? ' · LOCK' : ''}`;
  $$('.s9-slider[data-slider="1"]').forEach((sl) => {
    sl.dataset.locked = s.locked ? '1' : '0';
    S9.syncSliderDom(sl, s.freq, text, s.freq.toFixed(3));
  });
  $$('[data-freq]').forEach((el) => {
    const unit = el.textContent.includes('MHz') ? ' MHz' : '';
    el.textContent = s.freq.toFixed(3) + unit;
  });
  S9.statusText();
};

S9.tune = (next) => {
  const s = S9.state;
  s.freq = clamp(Math.round(Number(next) * 1000) / 1000, 1.8, 28);
  if (!s.locked && !s.scanning) s.status = 'IDLE';
  S9.updateTuneDom();
};

/* 滑杆点击 / 拖动共用一套取值：按元素上的 min / max / step 吸附，再交给所属业务。 */
S9.sliderValueFromPointer = (sl, clientX) => {
  const box = sl.getBoundingClientRect();
  const pct = clamp((clientX - box.left) / box.width, 0, 1);
  const min = Number(sl.dataset.min ?? 0);
  const max = Number(sl.dataset.max ?? 100);
  const step = Number(sl.dataset.step ?? 1) || 1;
  const raw = min + pct * (max - min);
  return clamp(min + Math.round((raw - min) / step) * step, min, max);
};

S9.dragSlider = (sl, clientX) => {
  const value = S9.sliderValueFromPointer(sl, clientX);
  if (sl.dataset.vwRange) S9.setPreviewWidth(value, { live: true });
  else if (sl.dataset.labRange) S9.labSetRange(sl.dataset.labRange, value);
  else S9.tune(value);
};

S9.stepSliderByKey = (sl, key) => {
  const min = Number(sl.dataset.min ?? 0);
  const max = Number(sl.dataset.max ?? 100);
  const step = Number(sl.dataset.step ?? 1) || 1;
  const cur = Number(sl.getAttribute('aria-valuenow') ?? min);
  let next = cur;
  if (key === 'Home') next = min;
  else if (key === 'End') next = max;
  else {
    const dir = key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 1;
    const mult = key === 'PageUp' || key === 'PageDown' ? 10 : 1;
    next = cur + dir * step * mult;
  }
  next = clamp(min + Math.round((next - min) / step) * step, min, max);
  if (sl.dataset.vwRange) {
    S9.setPreviewWidth(next, { live: true });
    S9.commitPreviewWidth();
  } else if (sl.dataset.labRange) S9.labSetRange(sl.dataset.labRange, next);
  else S9.tune(next);
};

S9.scan = () => {
  const s = S9.state;
  if (s.scanning) return;
  s.scanning = true;
  s.locked = false;
  s.status = 'SCANNING';
  S9.render();
  let i = 0;
  const step = () => {
    const cols = $$('.s9-sp-col');
    cols.forEach((c, j) => { c.dataset.hit = j <= i ? '1' : '0'; });
    i += 1;
    if (i < 8) setTimeout(step, S9.motion.scanStep);
  };
  step();
  setTimeout(() => {
    s.scanning = false;
    s.locked = true;
    s.status = 'LOCKED';
    s.sValue = clamp(s.sValue + 1, 1, 11);
    S9.render();
    S9.toast(`LOCKED · ${s.freq.toFixed(3)} MHz · S${Math.min(s.sValue, 9)}`);
  }, S9.motion.scanTotal);
};

S9.homeFx = { observer: null, clock: null, scroller: null };
// 移动端预览里内容在手机屏内滚动，浮现 / 循环暂停都要跟着这个容器走。
S9.homeScroller = () => $('.s9-mobile-screen') || $('.s9-canvas');
/* 题库浏览分类筛选 → 题目卡：分类读自就地 chips 选中态，只改 hidden 与计数，不调 S9.render() */
S9.applyBrowseFilter = () => {
  const catEl = $('#board [data-act="browse-cat"][data-on="1"]');
  const cat = catEl ? catEl.dataset.cat : 'all';
  let n = 0;
  $$('#board [data-browse-row]').forEach(r => {
    const ok = cat === 'all' || r.dataset.cat === cat;
    r.hidden = !ok;
    if (ok) n += 1;
  });
  const count = $('#browse-count');
  if (count) count.textContent = `${n} / ${$$('#board [data-browse-row]').length}`;
};

/* 错题本图表 → 列表：只改行 hidden 与计数文案，不调 S9.render() */
S9.applyMistakeFilter = () => {
  const { dueDay, mistakeCat, dueOnly } = S9.state;
  let n = 0;
  $$('#board tr[data-mistake-row]').forEach(r => {
    const ok = (dueDay < 0 || Number(r.dataset.day) === dueDay)
      && (mistakeCat === '全部' || r.dataset.cat === mistakeCat)
      && (!dueOnly || r.dataset.due === '1');
    r.hidden = !ok;
    if (ok) n += 1;
  });
  const count = $('#mistake-count');
  if (count) {
    count.textContent = `${n} 条示例 / 共 32 条 · ${dueDay < 0 ? '全部日期' : '指定日'} / ${mistakeCat} / ${dueOnly ? '只看待复习' : '全部状态'}`;
  }
  const hint = $('#mistake-hint');
  if (hint) hint.textContent = n === 0 ? 'NO RESULT · 清除筛选条件' : `已筛出 ${n} 条，按最近答错排序`;
};

/* DIY 工单：筛选四轴 AND 叠加；只改当前板 DOM，不调 S9.render()。
   计数、空态与结果条都由真实卡片集合派生，不补示例项目。 */
S9.applyDiyFilter = () => {
  if (!S9.diyState) return;
  const f = S9.diyState.filters;
  const cards = $$('#board [data-diy-card]');
  let n = 0;
  cards.forEach((card) => {
    const instruments = (card.dataset.instruments || '').split(' ').filter(Boolean);
    const ok = (f.difficulty === 'all' || card.dataset.difficulty === f.difficulty)
      && (f.cost === 'all' || card.dataset.cost === f.cost)
      && (f.band === 'all' || card.dataset.band === f.band)
      && (f.instrument === 'all' || instruments.includes(f.instrument));
    card.hidden = !ok;
    if (ok) n += 1;
  });
  const total = cards.length;
  const count = $('#diy-count');
  if (count) count.textContent = `${pad(n)} / ${pad(total)}`;
  const panelCount = $('#diy-panel-count');
  if (panelCount) panelCount.textContent = `${pad(n)} / ${pad(total)}`;
  const active = $('#diy-active');
  if (active) active.textContent = S9.diyActiveLabel();
  const empty = $('#diy-empty');
  if (empty) empty.hidden = n !== 0;
  const list = $('#diy-orders');
  if (list) list.hidden = n === 0;
};

/* 单张工单：BOM 计数、进度格与 COMPLETE 旗都从勾选状态现算。 */
S9.diyPaintCard = (card) => {
  if (!card || !S9.diyState) return;
  const checks = $$('[data-diy-check="bought"]', card);
  const bought = checks.filter((el) => el.dataset.state === 'on').length;
  const total = checks.length;
  const count = $('[data-diy-bom-count]', card);
  if (count) count.textContent = String(bought);
  const foot = $('[data-diy-foot-count]', card);
  if (foot) foot.textContent = `${bought} / ${total}`;
  const rail = $('[data-diy-rail]', card);
  if (rail) {
    rail.setAttribute('aria-valuenow', String(bought));
    $$('.s9-progress-cell', rail).forEach((cell, i) => {
      cell.dataset.state = i < bought ? 'done' : '';
    });
  }
  const done = S9.diyState.done.has(card.dataset.project);
  card.dataset.done = done ? '1' : '0';
  const state = $('[data-diy-state-text]', card);
  if (state) state.textContent = done ? 'DONE' : 'OPEN';
};

/* 工位目录的总进度：完成数 / 采购数都来自本机状态集合。 */
S9.diyPaintTotals = () => {
  if (!S9.diyState) return;
  const cards = $$('#board [data-diy-card]');
  const done = cards.filter((card) => card.dataset.done === '1').length;
  const doneCount = $('#diy-done-count');
  if (doneCount) doneCount.textContent = String(done);
  const boughtCount = $('#diy-bought-count');
  if (boughtCount) boughtCount.textContent = String(S9.diyState.bought.size);
  const bar = $('#diy-done-bar');
  if (bar) bar.style.width = `${Math.round(done / Math.max(1, cards.length) * 100)}%`;
};

S9.stopHome = () => {
  const fx = S9.homeFx;
  if (fx.observer) { fx.observer.disconnect(); fx.observer = null; }
  if (fx.clock) { clearInterval(fx.clock); fx.clock = null; }
};

S9.playHome = (enter) => {
  S9.stopHome();
  const root = $('#board .s9-home');
  if (!root) return;
  const scroller = S9.homeScroller();
  S9.homeFx.scroller = scroller;
  const reduced = S9.isReduced();
  if (enter) S9.homeRevealed = new Set();

  // 首帧编排的错峰延迟按列号写：瀑布从最后一列往前亮、频谱柱从左往右长起。
  $$('.s9-wf-row', root).forEach((row) => {
    const cells = $$('.s9-wf-cell', row);
    cells.forEach((cell, c) => {
      cell.style.animationDelay = `${60 + (cells.length - 1 - c) * 7}ms`;
    });
  });
  $$('.s9-sp-col', root).forEach((col, c) => {
    const bar = $('.s9-sp-bar', col);
    if (bar) bar.style.animationDelay = `${80 + c * 45}ms`;
  });
  const liveCards = $$('.s9-home-live-card', root);
  const waveMs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-live')) || 2400;
  liveCards.forEach((card, c) => {
    const bars = $$('.s9-chart-bar', card);
    // 负相位：同卡内 7 根依次错开、卡与卡再错开一点，动画一开始就是一整条流动波形
    bars.forEach((b, i) => {
      b.style.animationDelay = `${-Math.round(c * waveMs / 9 + i * waveMs / bars.length)}ms`;
    });
  });
  const clock = $('[data-home-clock]', root);
  const tickClock = () => {
    if (clock) clock.textContent = `${new Date().toISOString().slice(11, 16)} UTC`;
  };
  tickClock();

  const hero = $('.s9-home-hero', root);
  const reveals = $$('[data-home-reveal]', root);
  reveals.forEach((el) => {
    if (reduced || S9.homeRevealed.has(el.dataset.revealKey)) el.dataset.reveal = 'in';
  });
  if (reduced) S9.homeRevealed = new Set(reveals.map(el => el.dataset.revealKey));

  // root 是设计板的滚动容器而非 window；滚出视口时循环电波暂停。
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (el === hero) {
          root.dataset.offscreen = entry.isIntersecting ? '0' : '1';
          return;
        }
        // 实时波形跟自己这一块的可见性走，不跟 Hero 一起停。
        if (el.dataset.revealKey === 'live') el.dataset.liveOff = entry.isIntersecting ? '0' : '1';
        if (entry.isIntersecting && el.dataset.reveal !== 'in') {
          el.dataset.reveal = 'in';
          S9.homeRevealed.add(el.dataset.revealKey);
          if (el.dataset.revealKey !== 'live') observer.unobserve(el);
        }
      });
    }, { root: scroller, rootMargin: '0px 0px 40px 0px', threshold: .01 });
    reveals.forEach(el => observer.observe(el));
    if (hero) observer.observe(hero);
    S9.homeFx.observer = observer;
  } else {
    reveals.forEach(el => { el.dataset.reveal = 'in'; });
  }

  // 首页首屏不随滚动做视差位移：内容保持固定位置，只保留下方区块的滚动浮现。
  const fx = S9.homeFx;

  // 实时读数：UTC 每秒；波形起伏完全交给 CSS 合成层行波，每 3s 只轮换峰值卡，
  // 不再写 height 触发 flex 重排，也不与 transform 动画抢同一帧。
  let beat = 0;
  fx.clock = setInterval(() => {
    if (!$('#board .s9-home') || S9.isReduced()) return;
    tickClock();
    beat += 1;
    if (beat % 3 !== 0) return;
    liveCards.forEach((card, i) => { card.dataset.liveOn = i === (beat / 3) % liveCards.length ? '1' : '0'; });
  }, S9.motion.tick);
};

S9.toggleExamTimer = () => {
  const s = S9.state;
  s.examRunning = !s.examRunning;
  if (examTick) { clearInterval(examTick); examTick = null; }
  if (s.examRunning) {
    examTick = setInterval(() => {
      s.examSeconds = Math.max(0, s.examSeconds - 1);
      const time = `${pad(Math.floor(s.examSeconds / 60))}:${pad(s.examSeconds % 60)}`;
      $$('[data-exam-timer]').forEach(el => { el.textContent = time; });
      if (s.examSeconds <= 300) {
        $$('[data-danger]').forEach(el => {
          el.dataset.danger = '1';
          el.textContent = '剩余 05:00';
        });
      }
      if (s.examSeconds === 0) { clearInterval(examTick); examTick = null; s.examRunning = false; }
    }, S9.motion.tick);
  }
  S9.render();
  S9.toast(s.examRunning ? 'TX WINDOW · 计时开始' : '倒计时已暂停');
};

/* 每日挑战的板内计时：只在 daily-start / 答题中预览时启动，交卷 / 切状态 / 离开板即停。
   倒计时只改文本与一个 data-danger，不重建整板；到 0 自动进结算。 */
S9.startDailyTimer = () => {
  const s = S9.state;
  if (dailyTick) { clearInterval(dailyTick); dailyTick = null; }
  dailyTick = setInterval(() => {
    s.dailySeconds = Math.max(0, s.dailySeconds - 1);
    const time = `${pad(Math.floor(s.dailySeconds / 60))}:${pad(s.dailySeconds % 60)}`;
    const danger = s.dailySeconds <= 60;
    $$('[data-daily-timer]').forEach(el => { el.textContent = time; });
    $$('[data-daily-danger]').forEach(el => { el.dataset.danger = danger ? '1' : '0'; });
    $$('[data-daily-warning]').forEach(el => {
      el.hidden = !danger;
      el.textContent = danger ? `只剩 ${time}，到点将自动交卷` : '';
    });
    if (s.dailySeconds === 0) {
      clearInterval(dailyTick);
      dailyTick = null;
      s.dailyPhase = 'finished';
      S9.render();
      const scroller = $('#board .s9-mobile-screen') || $('.s9-canvas');
      if (scroller) scroller.scrollTop = 0;
      S9.toast('时间到 · 自动交卷 · 板内示例');
    }
  }, S9.motion.tick);
};

S9.stopDailyTimer = () => {
  if (dailyTick) { clearInterval(dailyTick); dailyTick = null; }
};

/* dock 的「更多」是移动端唯一的路由目录入口：顶栏不再有「更多」触发器，
   所以触发者就是 dock 按钮本身（收起时焦点也还给它）；面板归位容器仍是原来的
   .s9-frame-more / .s9-more-portal —— 后者给 12 张没有 F.frame 的规格 / 组件板用。 */
S9.moreToggle = (source) => {
  const panel = S9.pkPanelFor('frame-more-panel');
  if (!panel) return;
  const open = !!(panel.__pkMounted && panel.dataset.state === 'open');
  const pop = $('#board .s9-frame-more') || $('.s9-more-portal');
  if (open) S9.pkUnmount(panel);
  else {
    // 顶栏搜索 icon 与 dock「更多」是两个不同浮层，展开目录前先收起可能开着的屏内全站搜索
    const phone = $('#mobile-search');
    if (phone && phone.dataset.open === '1') phone.dataset.open = '0';
    S9.pkMount(panel, source, pop);
    S9.syncPortalA11y();
  }
  source.setAttribute('aria-expanded', String(!open));
};
