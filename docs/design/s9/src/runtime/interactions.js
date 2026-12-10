/* S9 CONSOLE · s9/src/runtime/interactions.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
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

S9.ripple = (x, y) => {
  const el = document.createElement('span');
  el.className = 's9-ripple';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), S9.motion.ripple);
};

S9.updateTuneDom = () => {
  const s = S9.state;
  const pct = clamp((s.freq - 1.8) / 26.2, 0, 1);
  const deg = -135 + pct * 270;
  const on = Math.round(pct * 23);
  $$('.s9-knob-pointer').forEach(el => { el.style.transform = `rotate(${deg}deg)`; });
  $$('.s9-knob-ticks').forEach(box => $$('i', box).forEach((el, i) => { el.dataset.on = i === on ? '1' : '0'; }));
  $$('.s9-knob').forEach(el => { el.setAttribute('aria-valuenow', s.freq.toFixed(3)); });
  $$('.s9-slider').forEach((sl) => {
    const pos = (pct * 100).toFixed(2) + '%';
    const fill = $('.s9-slider-fill', sl);
    const thumb = $('.s9-slider-thumb', sl);
    const bubble = $('.s9-slider-bubble', sl);
    if (fill) fill.style.width = pos;
    if (thumb) thumb.style.left = pos;
    if (bubble) {
      bubble.style.left = pos;
      bubble.textContent = `${s.freq.toFixed(3)} MHz${s.locked ? ' · LOCK' : ''}`;
    }
    sl.dataset.locked = s.locked ? '1' : '0';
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

S9.tuneFromSlider = (sl, clientX) => {
  const box = sl.getBoundingClientRect();
  const pct = clamp((clientX - box.left) / box.width, 0, 1);
  S9.tune(1.8 + pct * 26.2);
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

S9.homeFx = { observer: null, onScroll: null, clock: null, raf: 0, ticking: false, scroller: null };
// 移动端预览里内容在手机屏内滚动，视差 / 浮现 / 循环暂停都要跟着这个容器走。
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

S9.stopHome = () => {
  const fx = S9.homeFx;
  if (fx.observer) { fx.observer.disconnect(); fx.observer = null; }
  if (fx.onScroll) {
    (fx.scroller || $('.s9-canvas')).removeEventListener('scroll', fx.onScroll);
    fx.onScroll = null;
  }
  if (fx.clock) { clearInterval(fx.clock); fx.clock = null; }
  if (fx.raf) { cancelAnimationFrame(fx.raf); fx.raf = 0; }
  fx.ticking = false;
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

  // 三层视差：rAF 合帧，只写 transform / opacity 两个属性，不整体替换内联样式。
  const copy = $('.s9-home-copy', root);
  const art = $('.s9-home-art', root);
  const eq = $('.s9-home-eq', root);
  const fx = S9.homeFx;
  const apply = () => {
    fx.raf = 0;
    fx.ticking = false;
    const y = S9.isReduced() ? 0 : clamp(scroller.scrollTop, 0, 900);
    if (copy) {
      copy.style.transform = `translateY(${(-y * .18).toFixed(1)}px)`;
      copy.style.opacity = Math.max(.45, 1 - y / 1100).toFixed(2);
    }
    if (art) {
      art.style.transform = `translateY(${(y * .30).toFixed(1)}px) scale(${(1 + y * .0004).toFixed(3)})`;
    }
    if (eq) {
      eq.style.transform = `translateY(${(y * .15).toFixed(1)}px)`;
      eq.style.opacity = Math.max(.2, 1 - y / 900).toFixed(2);
    }
  };
  fx.onScroll = () => {
    if (fx.ticking) return;
    fx.ticking = true;
    fx.raf = requestAnimationFrame(apply);
  };
  scroller.addEventListener('scroll', fx.onScroll, { passive: true });
  apply();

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
