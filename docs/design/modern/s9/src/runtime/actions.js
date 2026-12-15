/* S9 CONSOLE · s9/src/runtime/actions.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
/* 收藏集列表的唯一渲染口径：「加载更多」只放开 extra 行，分组筛选只管分组，两者叠加；
   计数永远是「当前可见 / 现存总数」，筛选、加载、移出都走这一处，不各算各的。 */
const bmRender = () => {
  const on = $('#board [data-act="bm-filter"][data-on="1"]');
  const k = on ? on.dataset.g : 'all';
  const rows = $$('#board [data-bm-row]');
  rows.forEach(row => {
    const pending = row.dataset.extra === '1' && row.dataset.loaded !== '1';
    row.hidden = pending || (k !== 'all' && row.dataset.g !== k);
  });
  const count = $('#board #bm-count');
  if (count) count.textContent = `${rows.filter(r => !r.hidden).length} / ${rows.length} 条示例`;
};
/* 每日挑战：状态切换后回到板首，避免在底部状态矩阵点完仍停在底部。 */
const dailyToTop = () => {
  const c = $('#board .s9-mobile-screen') || $('.s9-canvas');
  if (c) c.scrollTop = 0;
};
/* 闪卡：切题库 / 切换预览态后回到板首；卡面本身不滚动。 */
const flashToTop = () => {
  const c = $('#board .s9-mobile-screen') || $('.s9-canvas');
  if (c) c.scrollTop = 0;
};
/* 闪卡一轮的样本态：正面 / 背面共用一组中途读数，结算按当前题库整库读完。
   返回的键必须是 S9.state 上的 flash* 字段，整组 Object.assign 才不会漏掉索引。 */
const flashSample = (phase, bank = 'A') => {
  if (phase === 'finished') {
    const total = (S9.FLASHCARD_BANKS[bank] || { total: 0 }).total;
    const skipped = Math.round(total * 0.11);
    const unknown = Math.round(total * 0.29);
    return {
      flashPhase: phase,
      flashIndex: total,
      flashKnown: total - skipped - unknown,
      flashUnknown: unknown,
      flashSkipped: skipped,
    };
  }
  return { flashPhase: phase, flashIndex: 12, flashKnown: 7, flashUnknown: 3, flashSkipped: 1 };
};
/* 闪卡推进：计一次自评 / 跳过，到队尾进入结算。 */
const flashAdvance = (s, key) => {
  s[key] += 1;
  const total = (S9.FLASHCARD_BANKS[s.flashBank] || { total: 0 }).total;
  s.flashOpenExplain = false;
  if (s.flashIndex >= total) {
    s.flashPhase = 'finished';
    s.flashIndex = total;
  } else {
    s.flashIndex += 1;
    s.flashPhase = 'front';
  }
};
/* 易混淆辨析：索引跳转 / 回看共用同一套定位与高亮，避免两处各写一份滚动。 */
const confJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  clearTimeout(box.__confHighlight);
  box.dataset.highlight = '1';
  box.__confHighlight = setTimeout(() => {
    if (box.isConnected) delete box.dataset.highlight;
  }, S9.motion.bubble);
};
const confMarkIndex = (target) => {
  $$('[data-act="conf-jump"]').forEach((x) => {
    const on = x.dataset.target === target;
    x.dataset.on = on ? '1' : '0';
    if (on) x.setAttribute('aria-current', 'location');
    else x.removeAttribute('aria-current');
  });
};
/* 莫尔斯电码：板内用 Web Audio 合成点划，不加载音频文件。
   播放失败（浏览器没有 AudioContext / 自动播放被拦）时只留文字回执，不伪造播放成功。 */
S9.morseCtx = null;
S9.morseNodes = [];
S9.morseKeyNode = null;
S9.morseStop = () => {
  S9.morseNodes.forEach((node) => {
    try { node.stop(); } catch (err) { /* 已停止的振荡器 */ }
  });
  S9.morseNodes = [];
};
S9.morseToneStop = () => {
  const node = S9.morseKeyNode;
  S9.morseKeyNode = null;
  if (!node) return;
  try {
    const { osc, gain, ctx } = node;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.01);
    osc.stop(ctx.currentTime + 0.02);
  } catch (err) { /* 已停止 */ }
};
S9.morseToneStart = (tone = 700, volume = 100) => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return false;
  S9.morseStop();
  S9.morseToneStop();
  try {
    const ctx = S9.morseCtx || (S9.morseCtx = new Ctx());
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime;
    const amp = Math.max(0.0001, Math.min(0.16, ((Number(volume) || 100) / 100) * 0.14));
    osc.type = 'sine';
    osc.frequency.setValueAtTime(Number(tone) || 700, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(amp, t0 + 0.008);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    S9.morseKeyNode = { osc, gain, ctx };
    return true;
  } catch (err) {
    return false;
  }
};
S9.morsePlay = (code, opt = {}) => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || !code) return 0;
  S9.morseStop();
  S9.morseToneStop();
  try {
    const ctx = S9.morseCtx || (S9.morseCtx = new Ctx());
    if (ctx.state === 'suspended') ctx.resume();
    const wpm = Math.max(5, Number(opt.wpm) || 20);
    const tone = Math.max(300, Math.min(1200, Number(opt.tone) || 700));
    const volume = Number(opt.volume) === undefined ? 100 : Number(opt.volume);
    const amp = Math.max(0.0001, Math.min(0.18, (volume / 100) * 0.16));
    const dot = 1.2 / wpm;
    const now = ctx.currentTime + 0.04;
    let cursor = now;
    const marks = [];
    const tokens = String(code).toUpperCase().trim().split(/\s+/);
    tokens.forEach((token, ti) => {
      if (token === '/') {
        cursor += 7 * dot;
        return;
      }
      [...token].forEach((mark, mi) => {
        const dur = mark === '-' ? 3 * dot : dot;
        marks.push([cursor, dur]);
        cursor += dur;
        if (mi + 1 < token.length) cursor += dot;
      });
      cursor += 2 * dot;
      if (ti + 1 === tokens.length) cursor += dot;
    });
    if (!marks.length) return 0;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(tone, now);
    gain.gain.setValueAtTime(0.0001, now);
    marks.forEach(([start, dur]) => {
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(amp, start + 0.005);
      gain.gain.setValueAtTime(amp, start + Math.max(0.006, dur - 0.005));
      gain.gain.linearRampToValueAtTime(0.0001, start + dur);
    });
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(cursor + 0.06);
    S9.morseNodes.push(osc);
    osc.onended = () => {
      try { gain.disconnect(); } catch (err) { /* 已断开 */ }
    };
    return Math.max(120, Math.round((cursor + 0.08 - now) * 1000));
  } catch (err) {
    return 0;
  }
};
S9.morsePlayText = (text, opt = {}) => S9.morsePlay(S9.morseEncode(text), opt);
S9.morseRange = (key, fallback) => {
  const el = document.querySelector(`[data-morse-range="${key}"]`);
  return el ? Number(el.value) : fallback;
};
S9.morsePlayback = (text, note, tone = 'playing') => {
  const box = document.querySelector('[data-morse-playback]');
  if (!box) return;
  box.dataset.tone = tone;
  const label = box.querySelector('[data-morse-playback-text]');
  const sub = box.querySelector('[data-morse-playback-note]');
  if (label) label.textContent = text;
  if (sub) sub.textContent = note;
};
/* 连续点两个码表条目时，上一段播放的收尾定时器不能把新一段的状态改回「待播放」。 */
S9.morsePlaybackGen = 0;
S9.morsePlaybackReset = (duration) => {
  const gen = S9.morsePlaybackGen + 1;
  S9.morsePlaybackGen = gen;
  window.setTimeout(() => {
    if (S9.morsePlaybackGen === gen) S9.morsePlayback('待播放', '点击码表或训练键播放', 'idle');
  }, duration + S9.motion.exit);
};
S9.morseFlash = (el, duration) => {
  if (!el) return;
  $$('#board [data-playing]').forEach((node) => { node.removeAttribute('data-playing'); });
  el.dataset.playing = '1';
  window.setTimeout(() => {
    if (el.isConnected) el.removeAttribute('data-playing');
  }, duration + S9.motion.exit);
};
/* 字母解释法：板内朗读用 Web Speech API；无语音包时只留 toast 回执，不伪造播放成功。 */
const phonSpeak = (word) => {
  if (!word) return;
  S9.toast(`朗读 · ${word}`);
  const synth = window.speechSynthesis;
  const Utterance = window.SpeechSynthesisUtterance;
  if (!synth || !Utterance) return;
  synth.cancel();
  const utterance = new Utterance(word);
  utterance.lang = 'en-US';
  synth.speak(utterance);
};
/* 莫尔斯板内判定与拍发辅助：只改就地状态，不重挂载整板。 */
const morseSetVerdict = (node, tone, text) => {
  if (!node) return;
  node.dataset.tone = tone;
  node.textContent = text;
};
const morseResetSend = (stage) => {
  if (!stage) return;
  const box = $('[data-morse-send-marks]', stage);
  if (box) {
    box.dataset.empty = '1';
    box.dataset.marks = '';
    box.textContent = '— 按住电键开始';
  }
  morseSetVerdict($('[data-morse-send-feedback]', stage), 'idle', '等待拍发');
  const wpm = $('[data-morse-send-wpm]', stage);
  if (wpm) wpm.textContent = '— WPM';
  const rhythm = $('[data-morse-send-rhythm]', stage);
  if (rhythm) rhythm.textContent = '节奏 — / 100';
};
const morseAppendMark = (stage, mark) => {
  if (!stage) return;
  const box = $('[data-morse-send-marks]', stage);
  if (!box) return;
  if (box.dataset.empty === '1') {
    box.textContent = '';
    box.dataset.empty = '0';
    box.dataset.marks = '';
  }
  box.dataset.marks = `${box.dataset.marks || ''}${mark}`;
  box.insertAdjacentHTML('beforeend', S9.morseTape(mark, { inline: true }));
  const wpm = $('[data-morse-send-wpm]', stage);
  if (wpm) wpm.textContent = '≈ 20 WPM';
  const rhythm = $('[data-morse-send-rhythm]', stage);
  if (rhythm) rhythm.textContent = '节奏 84 / 100';
  const feedback = $('[data-morse-send-feedback]', stage);
  if (feedback && feedback.dataset.tone !== 'right') {
    morseSetVerdict(feedback, 'idle', `已拍发 ${box.dataset.marks.length} 个符号`);
  }
};
S9.onAction = (act, el, ev) => {
  const s = S9.state;
  switch (act) {
    case 'go': S9.setBoard(el.dataset.board); break;
    // 首页传播模拟：换方式只把频率写到预设值，换昼夜只改电离层环境；读数与插画就地重画。
    case 'lab-mode': S9.labPickMode(el.dataset.mode); break;
    case 'lab-period': S9.labPickPeriod(el.dataset.period === 'night'); break;
    // 史密斯圆图：拓扑、自动解与清零都只改板内状态，不写 URL / 存储。
    case 'sm-topology': S9.smTopology(el.dataset.first === '1'); break;
    case 'sm-auto': S9.smAuto(); break;
    case 'sm-clear': S9.smClear(); break;
    case 'copy': {
      S9.copy(el.dataset.value || '', { preview: 24 }).then((ok) => {
        if (!ok) return;
        el.dataset.state = 'done';
        const mark = el.querySelector('svg');
        if (mark) mark.innerHTML = `<path d="${ICON_PATHS.check}"></path>`;
        window.setTimeout(() => {
          el.dataset.state = 'idle';
          if (mark) mark.innerHTML = `<path d="${ICON_PATHS.copy}"></path>`;
        }, S9.motion.toastDwell);
      });
      break;
    }
    case 'scan': S9.scan(); break;
    case 'grid': s.grid = s.grid ? 0 : 1; S9.syncChrome(); if (s.drawerOpen) S9.openDrawer(); break;
    case 'mobile-view': {
      if (S9.embed) break;
      s.mobile = s.mobile ? 0 : 1;
      if (s.mobile) s.mobileWidth = S9.clampViewportWidth(s.mobileWidth);
      S9.render();
      S9.toast(s.mobile ? `视口预览 · ${s.mobileWidth}px · 拖动右侧手柄或预览栏调节宽度` : '已回到桌面视图');
      if (s.drawerOpen) S9.openDrawer();
      break;
    }
    case 'mobile-width': {
      if (S9.embed) break;
      const width = S9.clampViewportWidth(el.dataset.w);
      S9.setPreviewWidth(width, { commit: true });
      S9.toast(`视口宽度 · ${width}px`);
      if (s.drawerOpen) S9.openDrawer();
      break;
    }
    case 'viewport-desktop': {
      if (S9.embed) break;
      s.mobile = 0;
      S9.render();
      S9.toast('已回到桌面视图');
      if (s.drawerOpen) S9.openDrawer();
      break;
    }
    case 'reduce':
      s.reduce = s.reduce ? 0 : 1;
      S9.syncChrome();
      if (s.board === 'home') S9.playHome(false);
      if (s.drawerOpen) S9.openDrawer();
      S9.toast(s.reduce ? '动效降级 · 首页静止终态' : '动效恢复 · 120/180/320ms');
      break;
    case 'theme': s.theme = s.theme === 'dark' ? 'light' : 'dark'; S9.syncChrome(); if (s.drawerOpen) S9.openDrawer(); break;
    case 'skin-pixel': {
      const p = S9.pages.find(x => x.id === s.board) || S9.pages[0];
      const PIXEL_META = {
        spec: '/_spec',
        command: '/_spec/shell',
        kitall: '/_spec/components',
        kitbase: '/_spec/forms',
        kitlayout: '/_spec/layout',
        navmenu: '/_spec/navigation',
        kitpick: '/_spec/pickers',
        kitdisplay: '/_spec/display',
        kitsurface: '/_spec/overlays',
        components: '/_spec/states',
        motion: '/_spec/motion',
      };
      const route = PIXEL_META[p.id] || (p.route && p.route.startsWith('/') ? p.route : '/');
      const params = new URLSearchParams({
        route,
        board: p.id,
        theme: s.theme === 'light' ? 'light' : 'dark',
        scheme: s.scheme || 'classic',
        view: s.mobile ? 'mobile' : 'desktop',
      });
      if (s.mobile) params.set('w', String(S9.clampViewportWidth(s.mobileWidth)));
      const rail = S9.railState ? S9.railState() : '';
      if (rail) params.set('rail', rail);
      location.href = `../pixel/pixel-press.html?${params.toString()}#${route}`;
      break;
    }
    // 当前文档本身就是 S9：这颗按钮只是顶栏「S9 | PIXEL」分段控件里的当前态，点它不需要跳转。
    case 'skin-modern': break;
    case 'print': S9.printAll(); break;
    case 'cheat-print': S9.printBoard(); break;
    case 'cheat-jump': {
      const target = document.getElementById(el.dataset.target);
      if (target) {
        $$('#board .s9-cheat-chapter').forEach((x) => { x.dataset.on = '0'; });
        target.dataset.on = '1';
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      break;
    }
    // 公式速查：目录是锚点跳转，不是筛选，也不做滚动监听 —— 标记只在跳转后短暂亮一下，
    // 读完滚走不会留下一个假的「当前章」。条目集合始终不变。
    case 'form-jump': {
      const target = document.getElementById(el.dataset.target);
      if (target) {
        clearTimeout(S9.__formMark);
        $$('#board .s9-form-chapter').forEach((x) => { x.dataset.on = '0'; });
        target.dataset.on = '1';
        $$('#board [data-act="form-jump"]').forEach((x) => {
          const on = x.dataset.target === el.dataset.target;
          x.dataset.on = on ? '1' : '0';
          if (on) x.setAttribute('aria-current', 'location');
          else x.removeAttribute('aria-current');
        });
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        // 跳转后把焦点交给章（tabindex=-1），键盘用户接着 Tab 就从这一章继续。
        target.focus({ preventScroll: true });
        S9.__formMark = setTimeout(() => {
          if (!target.isConnected) return;
          target.dataset.on = '0';
          $$('#board [data-act="form-jump"][data-on="1"]').forEach((x) => {
            x.dataset.on = '0';
            x.removeAttribute('aria-current');
          });
        }, S9.motion.bubble);
      }
      break;
    }
    case 'form-calc':
      S9.toast(`代入计算 · /tools#${el.dataset.tool}（产品跳到对应计算器）`);
      break;
    case 'palette': S9.openPalette(); break;
    case 'global-search': S9.openGlobalSearch(); break;
    case 'drawer': S9.openDrawer(); break;
    case 'close': S9.closeAll(); break;
    case 'lang': s.lang = el.dataset.lang; S9.render(); if (s.drawerOpen) S9.openDrawer(); break;
    case 'style': S9.toast(el.dataset.style === 'modern' ? 'MODERN · 当前设计板' : '像素风零影响 · 本板不切换'); break;
    case 'palette-color': {
      const order = ['default', 'mono', 'warm'];
      const idx = order.indexOf(s.palette);
      s.palette = order[(idx + 1) % order.length];
      S9.render();
      if (s.drawerOpen) S9.openDrawer();
      S9.toast(`数据色阶 · ${s.palette.toUpperCase()}`);
      break;
    }
    case 'band': s.band = el.dataset.band; s.status = s.locked ? 'LOCKED' : 'IDLE'; S9.render(); S9.toast(`BAND ${s.band} · 频谱重排 180ms`); break;
    case 'bank-refresh': S9.toast('题库版本已刷新 · 示意（未发请求）'); break;
    case 'meter': s.sValue = Number(el.dataset.s); S9.render(); S9.toast(`S 表读数 S${Math.min(s.sValue, 9)}${s.sValue > 9 ? '+20' : ''}`); break;
    case 'choice': {
      // 选项选中是基础控件换态：就地改属性，让 180ms 过渡真正触发，不重建整板。
      s.choice = el.dataset.choice;
      s.judged = null;
      $$('#board .s9-option[data-act="choice"]').forEach(x => {
        x.dataset.state = x === el ? 'on' : '';
        x.setAttribute('aria-pressed', String(x === el));
      });
      const explain = $('#board .s9-explain');
      if (explain) explain.remove();
      break;
    }
    case 'submit': {
      if (!s.choice) { S9.toast('先选中一个选项 · 1–4 可快捷选择'); break; }
      s.judged = s.choice === 'A' ? 'right' : 'wrong';
      s.sValue = clamp(s.sValue + (s.judged === 'right' ? 1 : -1), 1, 11);
      S9.render();
      S9.toast(s.judged === 'right' ? '判对 · 信号清晰 · S 表上扬一格' : '判错 · QRM 已写入错题本');
      break;
    }
    case 'next-q': s.question = clamp(s.question + 1, 1, 40); s.choice = null; s.judged = null; S9.render(); break;
    case 'prev-q': s.question = clamp(s.question - 1, 1, 40); s.choice = null; s.judged = null; S9.render(); break;
    case 'exam-choice': s.examChoice = el.dataset.choice; S9.render(); break;
    case 'exam-cell': s.examAnswers = clamp(Number(el.dataset.n) - 1, 0, 40); S9.render(); break;
    case 'exam-submit': S9.openModal(); break;
    case 'cancel-exam': S9.closeAll(); break;
    case 'confirm-exam': s.examPhase = 'result'; S9.closeAll(); S9.render(); S9.toast('交卷完成 · 88 / 100 · PASS'); break;
    case 'exam-back': s.examPhase = 'window'; S9.render(); break;
    case 'exam-timer': S9.toggleExamTimer(); break;
    case 'daily-bank': {
      s.dailyBank = el.dataset.b;
      s.dailyPhase = 'idle';
      s.dailyAnswers = {};
      s.dailyOpenExplain = {};
      s.dailySeconds = 10 * 60;
      S9.stopDailyTimer();
      S9.render();
      dailyToTop();
      S9.toast(`题库 ${s.dailyBank} 类 · 本板重置 · 真实页面会重新抽题`);
      break;
    }
    case 'daily-start':
    case 'daily-retry': {
      s.dailyPhase = 'running';
      s.dailyAnswers = {};
      s.dailyOpenExplain = {};
      s.dailySeconds = 10 * 60;
      S9.render();
      dailyToTop();
      S9.startDailyTimer();
      S9.toast('开始挑战 · 10 题 / 10 分钟 · 板内示例');
      break;
    }
    case 'daily-choice': {
      const n = Number(el.dataset.q);
      const k = el.dataset.k;
      const cur = s.dailyAnswers[n] || [];
      if (el.dataset.multi === '1') {
        const next = cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k].sort();
        if (next.length) s.dailyAnswers[n] = next;
        else delete s.dailyAnswers[n];
      } else {
        s.dailyAnswers[n] = [k];
      }
      S9.render();
      break;
    }
    case 'daily-submit': {
      S9.stopDailyTimer();
      s.dailyPhase = 'finished';
      S9.render();
      dailyToTop();
      S9.toast('交卷完成 · 板内示例计分 · 不计入本地存档');
      break;
    }
    case 'daily-view': {
      S9.stopDailyTimer();
      s.dailyPhase = 'reviewing';
      S9.render();
      dailyToTop();
      break;
    }
    case 'daily-explain': {
      const n = Number(el.dataset.q);
      s.dailyOpenExplain[n] = !s.dailyOpenExplain[n];
      S9.render();
      break;
    }
    case 'daily-cell': {
      const n = Number(el.dataset.n);
      const target = document.getElementById(`daily-q-${n}`);
      if (target) target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
      break;
    }
    case 'daily-phase': {
      const phase = el.dataset.phase;
      S9.stopDailyTimer();
      s.dailyPhase = phase;
      s.dailyOpenExplain = {};
      if (phase === 'running') {
        s.dailyAnswers = { ...S9.DAILY_RUNNING_ANSWERS };
        s.dailySeconds = 9 * 60 + 54;
        S9.render();
        dailyToTop();
        S9.startDailyTimer();
      } else if (phase === 'finished' || phase === 'reviewing') {
        s.dailyAnswers = { ...S9.DAILY_SAMPLE_ANSWERS };
        s.dailySeconds = 9 * 60 + 54;
        S9.render();
        dailyToTop();
      } else {
        s.dailyAnswers = {};
        s.dailySeconds = 10 * 60;
        S9.render();
        dailyToTop();
      }
      S9.toast(`板内预览 · ${phase === 'idle' ? '今日简报' : phase === 'running' ? '答题中' : phase === 'finished' ? '结算' : '复盘'}`);
      break;
    }
    case 'flash-bank': {
      s.flashBank = el.dataset.b;
      s.flashPhase = 'front';
      s.flashIndex = 1;
      s.flashKnown = 0;
      s.flashUnknown = 0;
      s.flashSkipped = 0;
      s.flashOpenExplain = false;
      S9.render();
      flashToTop();
      S9.toast(`题库 ${s.flashBank} 类 · 重新洗牌 · 本轮计数清零`);
      break;
    }
    case 'flash-reveal': {
      s.flashPhase = 'back';
      s.flashOpenExplain = false;
      S9.render();
      requestAnimationFrame(() => document.getElementById('flash-answer')?.focus({ preventScroll: true }));
      S9.toast('已揭晓 · 自评「会 / 不会」');
      break;
    }
    case 'flash-known':
    case 'flash-unknown': {
      flashAdvance(s, act === 'flash-known' ? 'flashKnown' : 'flashUnknown');
      S9.render();
      requestAnimationFrame(() => $('#board [data-act="flash-reveal"], #board [data-act="flash-retry"]')?.focus({ preventScroll: true }));
      S9.toast(act === 'flash-known' ? '会 ✓ · 计入统计 · 下一张' : '不会 ✗ · 加入错题本 · 下一张');
      break;
    }
    case 'flash-skip': {
      flashAdvance(s, 'flashSkipped');
      S9.render();
      requestAnimationFrame(() => $('#board [data-act="flash-reveal"], #board [data-act="flash-retry"]')?.focus({ preventScroll: true }));
      S9.toast('跳过 · 不计分 · 下一张');
      break;
    }
    case 'flash-explain': {
      s.flashOpenExplain = !s.flashOpenExplain;
      S9.render();
      requestAnimationFrame(() => $('#board [data-act="flash-explain"]')?.focus({ preventScroll: true }));
      break;
    }
    case 'flash-retry': {
      s.flashPhase = 'front';
      s.flashIndex = 1;
      s.flashKnown = 0;
      s.flashUnknown = 0;
      s.flashSkipped = 0;
      s.flashOpenExplain = false;
      S9.render();
      flashToTop();
      S9.toast('再来一轮 · 同一题库重新洗牌 · 计数从 0 开始');
      break;
    }
    case 'flash-phase': {
      const phase = el.dataset.phase;
      if (phase === 'loading' || phase === 'empty') {
        s.flashPhase = phase;
      } else {
        Object.assign(s, flashSample(phase, s.flashBank));
      }
      s.flashOpenExplain = false;
      S9.render();
      flashToTop();
      S9.toast(`板内预览 · ${phase === 'front' ? '正面' : phase === 'back' ? '已揭晓' : phase === 'finished' ? '本轮完成' : phase === 'loading' ? '加载' : '空题库'}`);
      break;
    }
    case 'filter': s.filter = !s.filter; S9.render(); S9.toast(s.filter ? 'FILTER ON · 噪尖压低、队列重排' : 'FILTER OFF · 原始噪声'); break;
    case 'no-signal': s.noSignal = !s.noSignal; S9.render(); break;
    case 'run': s.run = !s.run; S9.render(); S9.toast(s.run ? 'RUN · 扫描线 560ms · TX 灯亮' : 'STOP · 读数冻结 · 灯转蓝'); break;
    // 业余卫星：只切「固定频点 / 线性转发器」两个频点块；切到线性时同时把目标换成 FO-29，
    // 否则会出现「ISS 的轨迹 + FO-29 的通带」这种物理上不存在的组合。
    case 'sat-mode': {
      const mode = el.dataset.mode;
      const target = mode === 'linear'
        ? {
          preset: 'FO-29 · 24278', norad: '24278', down: '435.850000', up: '145.950000',
          meta: 'FO-29 · 本地 11:26 至 11:31（最大仰角 18°）',
          look: ['274', '18', '2 104', '4.102'],
          rig: ['435.848 200 MHz', '134 次 · 最近 435.848 200 MHz'],
          rotor: ['274°', '18°', '48 次 · 最近 方位 274° · 仰角 18°', 'AZ 274° / EL 18°（来自多普勒）'],
        }
        : {
          preset: 'ISS · 25544', norad: '25544', down: '437.800000', up: '145.990000',
          meta: 'ISS · 本地 08:42 至 08:49（最大仰角 38°）',
          look: ['212', '38', '1 204', '5.812'],
          rig: ['437.798 120 MHz', '128 次 · 最近 437.798 120 MHz'],
          rotor: ['212°', '38°', '42 次 · 最近 方位 212° · 仰角 38°', 'AZ 212° / EL 38°（来自多普勒）'],
        };
      $$('#board [data-act="sat-mode"]').forEach((x) => {
        const on = x.dataset.mode === mode;
        x.dataset.on = on ? '1' : '0';
        x.setAttribute('aria-pressed', String(on));
      });
      $$('#board [data-sat-panel]').forEach((p) => {
        p.hidden = p.dataset.satPanel !== mode;
      });
      const pv = $('#board #sat-preset [data-pk-value]');
      if (pv) pv.textContent = target.preset;
      ['norad', 'down', 'up'].forEach((key) => {
        const input = $(`#board #sat-${key}`);
        if (input) input.value = target[key];
      });
      const meta = $('#board #sat-ready-meta');
      if (meta) meta.textContent = target.meta;
      ['az', 'el', 'range', 'rate'].forEach((key, i) => {
        const cell = $(`#board #sat-look-${key}`);
        if (cell) cell.textContent = target.look[i];
      });
      const rigCurrent = $('#board #sat-rig-current');
      if (rigCurrent) rigCurrent.textContent = target.rig[0];
      const rigLast = $('#board #sat-rig-last');
      if (rigLast) rigLast.textContent = target.rig[1];
      const rotorAz = $('#board #sat-rotor-az');
      if (rotorAz) rotorAz.textContent = target.rotor[0];
      const rotorEl = $('#board #sat-rotor-el');
      if (rotorEl) rotorEl.textContent = target.rotor[1];
      const rotorLast = $('#board #sat-rotor-last');
      if (rotorLast) rotorLast.textContent = target.rotor[2];
      const rotorTarget = $('#board #sat-rotor-target');
      if (rotorTarget) rotorTarget.textContent = target.rotor[3];
      break;
    }
    // 只看收藏：真的隐藏非收藏行，计数跟着变；侧栏仍是冻结快照。
    case 'sat-filter': {
      const on = el.dataset.state !== 'on';
      el.dataset.state = on ? 'on' : 'off';
      el.setAttribute('aria-checked', String(on));
      const rows = $$('#board .s9-sat-pass-row');
      rows.forEach((row) => {
        row.style.display = on && row.dataset.fav !== '1' ? 'none' : '';
      });
      const shown = on ? rows.filter((row) => row.dataset.fav === '1').length : rows.length;
      // F.choice 的文案是按钮里的文本节点（前面是勾选框），直接换句尾计数，不重建整块。
      const label = el.lastChild;
      if (label && label.nodeType === 3) {
        label.textContent = `只看收藏（共 ${shown} 次过境）`;
      }
      break;
    }
    // 收藏星只改本行与按钮状态，不动侧栏（侧栏是冻结快照，避免板上出现第二份业务读数）。
    case 'sat-fav': {
      const on = el.dataset.on !== '1';
      el.dataset.on = on ? '1' : '0';
      el.setAttribute('aria-pressed', String(on));
      el.textContent = on ? '★' : '☆';
      const row = el.closest('[data-fav]');
      if (row) row.dataset.fav = on ? '1' : '0';
      break;
    }
    // SDR 瀑布：走带只切监听 / 录音两个演示态，屏幕上始终标「示意 · 非业务读数」。
    case 'swf-run':
      s.run = !s.run;
      if (!s.run) s.rec = false;
      S9.render();
      S9.toast(s.run ? 'LISTENING · 麦克风已开启 · 20 fps' : 'IDLE · 麦克风已关闭');
      break;
    case 'swf-rec':
      if (!s.run) { S9.toast('先开始监听，再录音'); break; }
      s.rec = !s.rec;
      S9.render();
      S9.toast(s.rec ? 'REC · 最长 120 s · 到时自动停止' : 'WAV · 已生成并导出（示意）');
      break;
    case 'swf-floor': S9.toast('噪声本底已记录 · −62.4 dB（示意）'); break;
    case 'swf-download': S9.toast('PNG · waterfall.png · 1024 × 512（示意）'); break;
    case 'swf-reset': S9.toast('设计板：产品会清除本次结果并回到上传区'); break;
    case 'chip': $$('[data-act="chip"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; }); break;
    case 'flip': s.reviewFlip = !s.reviewFlip; S9.render(); break;
    case 'review-deck': {
      const all = $$('[data-act="review-deck"]');
      s.deckIndex = all.indexOf(el);
      S9.render();
      S9.toast(`DECK ${pad(s.deckIndex + 1)} · 卡组切换 180ms`);
      break;
    }
    case 'review-grade': s.reviewFlip = false; s.sValue = clamp(s.sValue + (el.dataset.grade === 'good' ? 1 : -1), 1, 11); S9.render(); S9.toast(el.dataset.grade === 'good' ? 'LOCK · 已掌握' : 'QRM · 回到队列'); break;
    case 'palette-pick': {
      const item = S9.filtered()[Number(el.dataset.i)];
      if (!item) break;
      S9.closeAll();
      if (item.board) S9.setBoard(item.board);
      S9.toast(`LOCKED · ${item.name} · ${item.path}`);
      break;
    }
    /* 命令面板统一结果行：routes / content 共用一个 onPick，差异只在 data-detail。 */
    case 'command-pick': {
      if (el.dataset.detail === '1') {
        const box = $('#command-detail') || $('#site-search-detail') || $('#mobile-search-detail') || $('.s9-dlg-detail');
        if (box) {
          box.hidden = false;
          box.innerHTML = `<b>${escText(el.dataset.title)}</b> · ${escText(el.dataset.snip)}<br>落点 <span class="s9-mono">${escText(el.dataset.href)}</span> · 短对照表就地展开，不跳整页以保留命中上下文`;
        }
        $$('.s9-cmd-row').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
        return;
      }
      const board = el.dataset.board;
      S9.closeAll();
      if (board) S9.setBoard(board);
      S9.toast(`LOCKED · ${el.dataset.title} · ${el.dataset.href}`);
      break;
    }
    // 考后复盘：收藏是页内独立开关（不进 kit-chip 的单选组），解析是行内折叠。
    case 'review-bookmark': {
      const on = el.dataset.on === '1' ? '0' : '1';
      el.dataset.on = on;
      el.setAttribute('aria-pressed', String(on === '1'));
      // 可见文字在「收藏 / 已收藏」间切换，无障碍名必须跟着走（WCAG 2.5.3）。
      const n = el.dataset.n;
      if (n) el.setAttribute('aria-label', on === '1' ? `已收藏第 ${n} 题` : `收藏第 ${n} 题`);
      break;
    }
    case 'review-expand': {
      const open = el.getAttribute('aria-expanded') !== 'true';
      el.setAttribute('aria-expanded', String(open));
      const panel = document.getElementById(el.getAttribute('aria-controls') || '');
      if (panel) panel.dataset.open = open ? '1' : '0';
      break;
    }
    case 'review-speak': {
      S9.toast('朗读解析 · 本机语音合成，不上传');
      break;
    }
    case 'review-page': {
      const list = $('.s9-review-list');
      if (!list) break;
      const pages = Number(list.dataset.pages || 1);
      const size = Number(list.dataset.size || 10);
      const total = Number(list.dataset.total || 0);
      const cur = Number(list.dataset.page || 1);
      const dir = el.dataset.dir;
      const target = dir === 'prev' ? cur - 1 : dir === 'next' ? cur + 1 : Number(el.dataset.page || cur);
      const page = Math.min(pages, Math.max(1, target));
      list.dataset.page = String(page);
      $$('.s9-review-q', list).forEach((q) => {
        q.hidden = Number(q.dataset.page) !== page;
      });
      $$('.s9-review-pager [data-act="review-page"]').forEach((b) => {
        if (b.dataset.dir) {
          b.disabled = b.dataset.dir === 'prev' ? page === 1 : page === pages;
        } else if (b.dataset.page) {
          const on = Number(b.dataset.page) === page;
          b.dataset.on = on ? '1' : '0';
          if (on) b.setAttribute('aria-current', 'page');
          else b.removeAttribute('aria-current');
        }
      });
      $$('.s9-review-page-now b').forEach((b) => { b.textContent = String(page); });
      const range = $('.s9-review-range');
      if (range) {
        const start = total === 0 ? 0 : (page - 1) * size + 1;
        const end = Math.min(page * size, total);
        range.textContent = `第 ${start}–${end} / 共 ${total} 题`;
      }
      const box = $('.s9-review-questions');
      if (box) box.scrollIntoView({ block: 'start' });
      break;
    }
    // 信号听辨：三组单选只改局部 DOM；候选数、刻度、条件条与卡片一起重画，
    // 不重建整板，滚动位置与焦点都留在当前选项上。
    case 'sid-filter': {
      if (!S9.sidState) S9.sidState = S9.sidDefault();
      const kind = el.dataset.sidKind;
      const value = el.dataset.sidValue;
      if (!kind || !value || S9.sidState[kind] === value) break;
      S9.sidState[kind] = value;
      S9.sidPaint();
      break;
    }
    // DIY 工单：筛选与勾选就地改 DOM，保住滚动位置，也不重放首帧。
    case 'diy-filter': {
      const group = el.dataset.diyGroup;
      const value = el.dataset.diyValue;
      if (!S9.diyState || !group) break;
      S9.diyState.filters[group] = value;
      $$(`#board [data-act="diy-filter"][data-diy-group="${group}"]`).forEach((x) => {
        const on = x === el;
        x.dataset.on = on ? '1' : '0';
        x.setAttribute('aria-pressed', String(on));
      });
      S9.applyDiyFilter();
      break;
    }
    case 'diy-reset': {
      if (!S9.diyState) break;
      Object.keys(S9.diyState.filters).forEach((key) => { S9.diyState.filters[key] = 'all'; });
      $$('#board [data-act="diy-filter"]').forEach((x) => {
        const on = x.dataset.diyValue === 'all';
        x.dataset.on = on ? '1' : '0';
        x.setAttribute('aria-pressed', String(on));
      });
      S9.applyDiyFilter();
      break;
    }
    case 'diy-check': {
      if (!S9.diyState) break;
      const type = el.dataset.diyCheck;
      const project = el.dataset.diyProject;
      const next = el.dataset.state === 'on' ? 'off' : 'on';
      el.dataset.state = next;
      el.setAttribute('aria-checked', String(next === 'on'));
      if (type === 'done') {
        if (next === 'on') S9.diyState.done.add(project);
        else S9.diyState.done.delete(project);
      } else {
        const key = `${project}|${el.dataset.diyItem || ''}`;
        if (next === 'on') S9.diyState.bought.add(key);
        else S9.diyState.bought.delete(key);
      }
      S9.diyPaintCard(el.closest('[data-diy-card]'));
      S9.diyPaintTotals();
      break;
    }
    // 基础组件板的交互全部就地改 DOM，不走 S9.render()：演示「状态切换不重挂载」。
    case 'kit-chip': {
      $$('[data-act="kit-chip"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    case 'kit-chip-x': {
      const chip = el.closest('.s9-chip');
      if (chip) chip.remove();
      break;
    }
    case 'kit-check': {
      let next;
      if (el.dataset.cycle === 'tri') {
        const order = ['off', 'on', 'mixed'];
        next = order[(order.indexOf(el.dataset.state) + 1) % order.length];
      } else {
        next = el.dataset.state === 'on' ? 'off' : 'on';
      }
      el.dataset.state = next;
      el.setAttribute('aria-checked', next === 'mixed' ? 'mixed' : String(next === 'on'));
      el.removeAttribute('aria-invalid');
      break;
    }
    case 'kit-radio': {
      $$('[data-act="kit-radio"]').forEach(x => { x.dataset.state = 'off'; x.setAttribute('aria-checked', 'false'); });
      el.dataset.state = 'on';
      el.setAttribute('aria-checked', 'true');
      break;
    }
    case 'kit-switch': {
      const on = el.dataset.on === '1' ? '0' : '1';
      el.dataset.on = on;
      el.setAttribute('aria-checked', String(on === '1'));
      break;
    }
    case 'kit-drop': {
      el.dataset.state = el.dataset.state === 'over' ? 'idle' : 'over';
      break;
    }
    case 'kit-upload': {
      const row = $('[data-file="1"]');
      if (!row) break;
      row.dataset.state = 'uploading';
      $('.s9-file-state', row).textContent = '45%';
      setTimeout(() => {
        if (!row.isConnected) return;
        row.dataset.state = 'done';
        $('.s9-file-state', row).textContent = 'DONE';
      }, S9.motion.feedback);
      S9.toast('上传完成 · questions-B.csv · 842 KB');
      break;
    }
    case 'kit-retry': {
      const row = el.closest('.s9-file-row');
      if (!row) break;
      row.dataset.state = 'uploading';
      setTimeout(() => { if (row.isConnected) row.dataset.state = 'done'; }, S9.motion.feedback);
      S9.toast('重试上传 · 校验通过');
      break;
    }
    case 'kit-sort': {
      const idx = Number(el.dataset.col);
      const dir = el.dataset.sort === 'asc' ? 'desc' : 'asc';
      $$('[data-act="kit-sort"]').forEach(x => { x.dataset.sort = ''; });
      el.dataset.sort = dir;
      const body = $('#kit-tbody');
      if (!body) break;
      $$('tr', body).sort((a, b) => {
        const cmp = a.children[idx].textContent.trim()
          .localeCompare(b.children[idx].textContent.trim(), 'zh-CN', { numeric: true });
        return dir === 'asc' ? cmp : -cmp;
      }).forEach(tr => body.appendChild(tr));
      break;
    }
    case 'kit-row': {
      const row = el.closest('tr');
      if (row) row.dataset.selected = row.dataset.selected === '1' ? '0' : '1';
      break;
    }
    case 'kit-density': {
      const tbl = $('#ds-table') || $('#board .s9-tbl');
      if (tbl) tbl.dataset.density = el.dataset.density;
      $$('[data-act="kit-density"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    case 'kit-page': {
      const pager = el.closest('.s9-pager');
      if (pager) $$('[data-act="kit-page"]', pager).forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    case 'kit-tab': {
      $$('[data-act="kit-tab"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    case 'kit-bp': {
      const vp = $('#board .s9-layout-viewport');
      if (vp) vp.dataset.bp = el.dataset.bp;
      $$('[data-act="kit-bp"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    // 侧栏与悬浮入口同样就地改状态：目录高亮、抽屉开合都不重挂载整板。
    case 'nav-vp': {
      const vp = el.dataset.vp;
      const root = $('#board .s9-navmenu');
      if (root) root.dataset.vp = vp;
      $$('[data-act="nav-vp"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      $$('.s9-nav-zone').forEach(z => {
        z.dataset.muted = vp === 'all' || z.dataset.zone === vp ? '0' : '1';
      });
      break;
    }
    case 'dir-group': {
      const sub = $(`[data-dir-sub="${el.dataset.dir}-${el.dataset.g}"]`);
      if (!sub) break;
      sub.hidden = !sub.hidden;
      el.dataset.expanded = String(!sub.hidden);
      break;
    }
    case 'dir-item': {
      const id = el.dataset.dir;
      $$(`[data-dir="${id}"] .s9-dir-sub-item`).forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      const target = $(`[data-dir-target="${id}"]`);
      if (target) {
        target.dataset.flash = '1';
        setTimeout(() => { if (target.isConnected) target.dataset.flash = '0'; }, S9.motion.flash);
      }
      S9.toast(`落点高亮 · ${el.dataset.name}`);
      break;
    }
    case 'fab-toggle': {
      const phone = el.closest('.s9-phone--fab');
      if (!phone) break;
      const open = phone.dataset.open === '1' ? '0' : '1';
      phone.dataset.open = open;
      el.dataset.open = open;
      break;
    }
    case 'fab-close':
    case 'fab-mask': {
      const phone = el.closest('.s9-phone--fab');
      if (!phone) break;
      phone.dataset.open = '0';
      const fab = $('.s9-fab', phone);
      if (fab) fab.dataset.open = '0';
      break;
    }
    case 'fab-row': {
      const phone = el.closest('.s9-phone--fab');
      if (!phone) break;
      if (el.dataset.hasSub === '1') {
        const sub = $(`[data-fab-sub="${el.dataset.k}"]`, phone);
        if (sub) sub.hidden = !sub.hidden;
        $$('.s9-fab-row', phone).forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
        el.dataset.expanded = String(sub && !sub.hidden);
      } else {
        $$('.s9-fab-sub-item', phone).forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
        const cur = $('[data-fab-current]', phone);
        if (cur) cur.textContent = el.dataset.name;
        phone.dataset.open = '0';
        const fab = $('.s9-fab', phone);
        if (fab) fab.dataset.open = '0';
        S9.toast(`LOCKED · ${el.dataset.name} · 抽屉自动收起`);
      }
      break;
    }
    case 'fab-drag': {
      const fab = $('#board .s9-phone--fab[data-open="0"] .s9-fab') || $('#board .s9-fab');
      if (!fab) break;
      fab.dataset.dragged = fab.dataset.dragged === '1' ? '0' : '1';
      S9.toast(fab.dataset.dragged === '1' ? '拖动位置已收拢并写入 fab-position' : '位置回到默认右下角');
      break;
    }
    // 输入补全 / 只读展示 / 浮层反馈三块新增板，同样只改就地状态。
    case 'pk-toggle': {
      // 挂载期间面板在 body 的 layer 里，收起后归位到 #board；打印栈的同 id 副本不参与
      const panel = S9.pkPanelFor(el.dataset.target);
      const trigger = $(`#board .s9-pk-trigger[data-target="${el.dataset.target}"]`);
      if (!panel || !trigger) break;
      const pop = trigger.closest('.s9-pk-pop');
      const isOpen = panel.__pkMounted && panel.dataset.state === 'open';
      // 同一板只留一个浮层，其他面板播退场后再卸载
      S9.pkCloseAll(false, panel);
      if (isOpen) S9.pkUnmount(panel);
      else S9.pkMount(panel, trigger, pop);
      if (pop) pop.dataset.open = isOpen ? '0' : '1';
      const combo = pop && $('.s9-pk-trigger[aria-expanded]', pop);
      if (combo) combo.setAttribute('aria-expanded', String(!isOpen));
      break;
    }
    case 'pk-opt': {
      const panel = el.closest('.s9-pk-panel');
      if (!panel) break;
      const pop = panel.__pkPop || panel.closest('.s9-pk-pop');
      $$('.s9-pk-opt', panel).forEach(x => {
        x.dataset.checked = x === el ? '1' : '0';
        x.dataset.active = x === el ? '1' : '0';
      });
      const label = pop && $('[data-pk-value]', pop);
      if (label) label.textContent = el.dataset.v;
      S9.pkUnmount(panel);
      if (pop) pop.dataset.open = '0';
      // Select 选中即完成校验：撤掉 aria-invalid / 红框 / 错误文案，状态仍只认 aria-*
      if (pop && pop.dataset.select === '1') {
        pop.removeAttribute('aria-invalid');
        const combo = $('.s9-pk-trigger[aria-expanded]', pop);
        if (combo) {
          combo.removeAttribute('aria-invalid');
          combo.setAttribute('aria-expanded', 'false');
        }
        $$('.s9-pk-opt', panel).forEach(x => x.setAttribute('aria-selected', String(x === el)));
        const field = pop.closest('.s9-field');
        const err = field && $('.s9-field-err', field);
        if (err) err.remove();
      }
      // Cabrillo：换竞赛与产品一致——清空已生成输出并禁用下载；输入值保留。
      // 面板挂在 body 上的 pk layer 里，不能用 closest('.s9-cb-form') 判定。
      if (S9.state.board === 'pg_cabrillo' && S9.cbPickByName && S9.cbPickByName(el.dataset.v)) {
        break;
      }
      // QSL 设计器：选一条日志即填 7 个字段；通用 pk-opt 已把触发器文案换好。
      if (S9.state.board === 'pg_qsl_designer' && S9.qdPickQso && S9.qdPickQso(el.dataset.v)) {
        break;
      }
      // 竞赛录入：竞赛 / 模式 / 功率三个选择器分别落到板内状态；换竞赛重置场次。
      if (S9.state.board === 'aux') {
        const trigger = pop && $('.s9-pk-trigger', pop);
        const triggerId = trigger && trigger.id;
        if (triggerId === 'cl-contest' && S9.clPickContest(el.dataset.v)) break;
        if (triggerId === 'cl-mode' && S9.clPickMode(el.dataset.v)) break;
        if (triggerId === 'cl-power' && S9.clPickPower(el.dataset.v)) break;
      }
      // 网格台：五个筛选选择器共用一个 pk 引擎，选中后回写本板状态并重算读数。
      if (S9.state.board === 'pg_grid_map' && panel.__pkTrigger && panel.__pkTrigger.dataset.gmFilter) {
        const root = panel.__pkTrigger.closest('[data-gm-root]');
        if (root && S9.gmPick) {
          S9.gmPick(root, panel.__pkTrigger.dataset.gmFilter, el.dataset.v);
          break;
        }
      }
      S9.toast(`SELECTED · ${el.dataset.v}`);
      break;
    }
    case 'pk-month': {
      const d = Number(el.dataset.d);
      let m = S9.state.pkMonth + d;
      let y = S9.state.pkYear;
      if (m < 0) { m = 11; y -= 1; }
      else if (m > 11) { m = 0; y += 1; }
      S9.state.pkMonth = m;
      S9.state.pkYear = y;
      S9.pkRefreshDate();
      break;
    }
    case 'pk-year-view': {
      S9.state.pkView = S9.state.pkView === 'years' ? 'days' : 'years';
      S9.state.pkDecade = Math.floor(S9.state.pkYear / 10) * 10;
      S9.pkRefreshDate();
      break;
    }
    case 'pk-decade': {
      S9.state.pkDecade += Number(el.dataset.d) * 12;
      S9.pkRefreshDate();
      break;
    }
    case 'pk-year-pick': {
      S9.state.pkYear = Number(el.dataset.y);
      S9.state.pkView = 'days';
      S9.pkRefreshDate();
      break;
    }
    case 'pk-day': {
      const panel = el.closest('.s9-pk-panel');
      if (!panel) break;
      const pop = panel.__pkPop || panel.closest('.s9-pk-pop');
      const y = Number(el.dataset.y);
      const m = Number(el.dataset.m);
      const day = Number(el.dataset.day);
      S9.state.pkYear = y;
      S9.state.pkMonth = m;
      S9.state.pkDay = day;
      $$('.s9-pk-cell', panel).forEach(x => {
        x.dataset.on = x === el ? '1' : '0';
        x.setAttribute('aria-pressed', String(x === el));
      });
      const label = pop && $('[data-pk-date]', pop);
      if (label) label.textContent = `${y}-${pad(m + 1)}-${pad(day)}`;
      // 点溢出日就落到那个月，42 格始终按当前年月重算
      if (el.dataset.out === '1') S9.pkRefreshDate();
      break;
    }
    case 'pk-time': {
      const panel = el.closest('.s9-pk-panel');
      if (!panel) break;
      const pop = panel.__pkPop || panel.closest('.s9-pk-pop');
      const col = el.closest('.s9-pk-clock-scroll') || el.closest('.s9-pk-clock-col');
      $$('.s9-pk-clock-item', col).forEach(x => {
        x.dataset.on = x === el ? '1' : '0';
        x.setAttribute('aria-selected', String(x === el));
      });
      const h = $('.s9-pk-clock-scroll[data-part="h"] .s9-pk-clock-item[data-on="1"]', panel);
      const m = $('.s9-pk-clock-scroll[data-part="m"] .s9-pk-clock-item[data-on="1"]', panel);
      const label = pop && $('[data-pk-time]', pop);
      if (label && h && m) {
        S9.state.pkHour = Number(h.dataset.v);
        S9.state.pkMinute = Number(m.dataset.v);
        label.textContent = `${h.dataset.v}:${m.dataset.v}`;
      }
      break;
    }
    case 'pk-step': {
      const input = $('input', el.parentElement);
      if (!input || input.dataset.pkDecimal === '1') {
        S9.toast('DECIMAL · 半截输入保留原文，步进请手动修正');
        break;
      }
      input.value = String((Number(input.value) || 0) + Number(el.dataset.d));
      break;
    }
    case 'ds-qrow': {
      const block = $(`#${el.dataset.target}`);
      if (!block) break;
      block.hidden = !block.hidden;
      el.dataset.expanded = String(!block.hidden);
      break;
    }
    case 'ds-sort': {
      const order = ['none', 'ascending', 'descending'];
      const next = order[(order.indexOf(el.dataset.sort) + 1) % order.length];
      $$('[data-act="ds-sort"]').forEach(x => { x.dataset.sort = 'none'; x.setAttribute('aria-sort', 'none'); });
      el.dataset.sort = next;
      el.setAttribute('aria-sort', next);
      break;
    }
    case 'sf-tone': {
      const dlg = $('#sf-dialog');
      if (dlg) {
        dlg.dataset.tone = el.dataset.tone;
        const btn = $('[data-sf-confirm]', dlg);
        if (btn) btn.classList.toggle('s9-btn--danger', el.dataset.tone === 'danger');
      }
      $$('[data-act="sf-tone"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    case 'sf-toast': S9.toast('INFO · 本条由设计板演示触发 · 3.5s'); break;
    case 'sf-bubble': {
      const bubble = $('[data-sf-bubble]');
      if (!bubble) break;
      bubble.hidden = false;
      clearTimeout(S9.bubbleTimer);
      S9.bubbleTimer = setTimeout(() => { bubble.hidden = true; }, S9.motion.bubble);
      break;
    }
    case 'sf-tip': {
      const tip = $('[data-sf-tip]');
      if (tip) tip.hidden = !tip.hidden;
      break;
    }
    // 新增页面板：同样只改就地状态，不重挂载整板。
    case 'q-answer': {
      $$('[data-act="q-answer"]').forEach(x => {
        x.dataset.state = x === el ? (el.dataset.i === '0' ? 'right' : 'wrong') : '';
      });
      S9.toast(el.dataset.i === '0' ? 'HIT · 干扰信号 -20%' : 'MISS · 信号格 -1');
      break;
    }
    case 'q-book': {
      el.dataset.on = el.dataset.on === '1' ? '0' : '1';
      el.style.borderColor = el.dataset.on === '1' ? 'var(--green)' : '';
      break;
    }
    // 易混淆辨析：模式切换 / 索引定位 / 回看 / 下一题演示
    case 'conf-mode': {
      const mode = el.dataset.mode;
      $$('[data-act="conf-mode"]').forEach((x) => {
        x.dataset.on = x === el ? '1' : '0';
        x.setAttribute('aria-selected', String(x === el));
        x.tabIndex = x === el ? 0 : -1;
      });
      $$('[data-conf-pane]').forEach((p) => {
        p.hidden = p.dataset.confPane !== mode;
      });
      const sub = $('[data-conf-sub]');
      if (sub) sub.textContent = mode === 'quiz' ? sub.dataset.quiz : sub.dataset.reference;
      break;
    }
    case 'conf-jump': {
      confMarkIndex(el.dataset.target);
      confJump(el.dataset.target);
      break;
    }
    case 'conf-review': {
      const chip = $('[data-act="conf-mode"][data-mode="reference"]');
      if (chip) S9.onAction('conf-mode', chip, ev);
      confMarkIndex(el.dataset.target);
      requestAnimationFrame(() => confJump(el.dataset.target));
      break;
    }
    case 'conf-next': S9.toast('下一题 · 设计板只演示第 8 题；产品按固定顺序继续'); break;
    case 'conf-restart': S9.toast('已重置本轮 · 产品回到第 1 题，刷新仍清零'); break;
    // 术语表：检索 / 分类 / 只看缩写 / 加载更多 / 参见 / 题库题数。状态只留在板内。
    case 'gloss-cat': {
      s.glossCat = el.dataset.cat || '全部';
      s.glossLimit = 60;
      S9.glossUpdate();
      break;
    }
    case 'gloss-abbr': {
      s.glossAbbr = !s.glossAbbr;
      s.glossLimit = 60;
      S9.glossUpdate();
      break;
    }
    case 'gloss-clear': {
      s.glossQ = '';
      s.glossLimit = 60;
      const input = $('#board [data-gloss-search]');
      if (input) {
        input.value = '';
        input.focus();
      }
      S9.glossUpdate();
      break;
    }
    case 'gloss-reset': {
      s.glossQ = '';
      s.glossCat = '全部';
      s.glossAbbr = false;
      s.glossLimit = 60;
      const input = $('#board [data-gloss-search]');
      if (input) input.value = '';
      S9.glossUpdate();
      if (input) input.focus();
      break;
    }
    case 'gloss-more': {
      s.glossLimit += 60;
      S9.glossUpdate();
      break;
    }
    case 'gloss-jump': {
      s.glossQ = el.dataset.term || '';
      s.glossCat = '全部';
      s.glossAbbr = false;
      s.glossLimit = 60;
      const input = $('#board [data-gloss-search]');
      if (input) input.value = s.glossQ;
      S9.glossUpdate();
      const panel = $('#board .s9-gloss-list-panel');
      if (panel) panel.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
      if (s.glossQ) S9.toast(`已定位「${s.glossQ}」`);
      break;
    }
    case 'gloss-browse': {
      const bank = el.dataset.bank || '';
      const term = el.dataset.term || '';
      S9.toast(`产品页跳转 · /browse?bank=${bank}&q=${encodeURIComponent(term)}`);
      break;
    }
    // 法规原文库：目录与卷头索引只跳现有条文锚点（id 带法律 key），跳转后短暂高亮目标条。
    case 'rl-jump': {
      ev.preventDefault();
      const target = document.getElementById(el.dataset.target);
      if (!target) break;
      clearTimeout(S9.__rlMark);
      $$('#board [data-act="rl-jump"][data-hit="1"]').forEach((x) => { x.dataset.hit = '0'; });
      target.dataset.hit = '1';
      el.dataset.hit = '1';
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      target.focus({ preventScroll: true });
      S9.__rlMark = setTimeout(() => {
        if (target.isConnected) target.dataset.hit = '0';
        if (el.isConnected) el.dataset.hit = '0';
      }, S9.motion.bubble);
      break;
    }
    // 设备评测文章：索引「定位」与指标名只跳本页档案 / 名词锚点，跳后短暂高亮目标。
    case 'rvw-jump': {
      ev.preventDefault();
      const target = document.getElementById(el.dataset.target);
      if (!target) break;
      clearTimeout(S9.__rvwMark);
      $$('#board [data-act="rvw-jump"][data-hit="1"]').forEach((x) => { x.dataset.hit = '0'; });
      target.dataset.hit = '1';
      el.dataset.hit = '1';
      target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
      S9.__rvwMark = setTimeout(() => {
        if (target.isConnected) target.dataset.hit = '0';
        if (el.isConnected) el.dataset.hit = '0';
      }, S9.motion.bubble);
      break;
    }
    // 呼号前缀：大洲索引只跳锚点，不是筛选；跳转后 2s 清除高亮，不假装「当前大洲」。
    case 'pfx-jump': {
      ev.preventDefault();
      const target = document.getElementById(el.dataset.target);
      if (!target) break;
      clearTimeout(S9.__pfxMark);
      $$('#board [data-act="pfx-jump"]').forEach((x) => {
        x.dataset.on = '0';
        x.removeAttribute('aria-current');
      });
      $$('#board .s9-pfx-region').forEach((x) => { x.dataset.on = '0'; });
      if (el.dataset.target.startsWith('pfx-region-')) {
        target.dataset.on = '1';
        el.dataset.on = '1';
        el.setAttribute('aria-current', 'location');
        S9.__pfxMark = setTimeout(() => {
          if (target.isConnected) target.dataset.on = '0';
          if (el.isConnected) {
            el.dataset.on = '0';
            el.removeAttribute('aria-current');
          }
        }, S9.motion.bubble);
      }
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      target.focus({ preventScroll: true });
      break;
    }
    // 呼号前缀：选项判分只改就地状态（你的选择 / 正确答案 / 其余），不重挂载整板。
    case 'pfx-option': {
      const drill = el.closest('[data-pfx-drill]');
      if (!drill || drill.dataset.pfxAnswered === '1') break;
      const answer = Number(drill.dataset.pfxCorrect);
      const chosen = Number(el.dataset.i);
      const ok = chosen === answer;
      drill.dataset.pfxAnswered = '1';
      $$('.s9-pfx-option[data-act="pfx-option"]', drill).forEach((opt) => {
        const i = Number(opt.dataset.i);
        const state = i === answer ? 'right' : i === chosen ? 'wrong' : 'muted';
        opt.dataset.state = state;
        opt.disabled = true;
        const flag = $('[data-flag]', opt);
        if (!flag) return;
        if (i === answer) {
          flag.textContent = i === chosen ? '你的选择 · 正确' : '正确答案';
          flag.hidden = false;
        } else if (i === chosen) {
          flag.textContent = '你的选择';
          flag.hidden = false;
        } else {
          flag.hidden = true;
        }
      });
      const feedback = $('[data-pfx-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = ok ? 'right' : 'wrong';
        const verdict = $('[data-pfx-verdict]', feedback);
        if (verdict) verdict.textContent = ok ? '回答正确' : '回答错误';
        const answerEl = $('[data-pfx-answer-text]', feedback);
        if (answerEl) {
          const zone = String(drill.dataset.pfxZone).padStart(2, '0');
          const region = drill.dataset.pfxRegion;
          answerEl.textContent = ok ? `${zone} 区 → ${region}` : `正确答案 ${zone} 区 → ${region}`;
        }
      }
      const key = ok ? 'right' : 'wrong';
      const counter = $(`[data-pfx-${key}]`, drill);
      if (counter) {
        counter.textContent = String(Number(counter.textContent) + 1);
        const item = counter.closest('.s9-pfx-score-item');
        if (item) item.dataset.zero = '0';
      }
      const next = $('[data-act="pfx-next"]', drill);
      if (next) {
        next.classList.remove('s9-btn--ghost');
        next.classList.add('s9-btn--accent');
      }
      break;
    }
    // 呼号前缀：下一题只演示「清空状态 + 计数保留」；产品随机抽下一个分区号。
    case 'pfx-next': {
      const drill = el.closest('[data-pfx-drill]');
      if (!drill) break;
      drill.dataset.pfxAnswered = '0';
      $$('.s9-pfx-option[data-act="pfx-option"]', drill).forEach((opt) => {
        opt.dataset.state = '';
        opt.disabled = false;
        const flag = $('[data-flag]', opt);
        if (flag) {
          flag.textContent = '';
          flag.hidden = true;
        }
      });
      const feedback = $('[data-pfx-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = 'idle';
        const verdict = $('[data-pfx-verdict]', feedback);
        if (verdict) verdict.textContent = '—';
        const answerEl = $('[data-pfx-answer-text]', feedback);
        if (answerEl) answerEl.textContent = '';
      }
      el.classList.remove('s9-btn--accent');
      el.classList.add('s9-btn--ghost');
      const zone = $('.s9-pfx-zone', drill);
      if (zone) zone.focus({ preventScroll: true });
      S9.toast('下一题 · 设计板演示：产品随机抽下一个分区号');
      break;
    }
    // 天线型式：用途索引只做页内定位，跳到对应卡片并短暂高亮；不改数据、不筛列表。
    case 'an-jump': {
      ev.preventDefault();
      const abbr = el.dataset.an;
      const target = document.querySelector(`#board [data-an-card="${CSS.escape(abbr)}"]`);
      if (!target) break;
      clearTimeout(S9.__anMark);
      $$('#board [data-an-card][data-hit="1"]').forEach((x) => { x.dataset.hit = '0'; });
      target.dataset.hit = '1';
      target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'center' });
      target.focus({ preventScroll: true });
      S9.__anMark = setTimeout(() => {
        if (target.isConnected) target.dataset.hit = '0';
      }, S9.motion.footnote);
      break;
    }
    // 频谱波段划分表：脚注编号只跳首次注释；后续引用与索引共用同一个目标。
    case 'bd-fn': {
      ev.preventDefault();
      const code = el.dataset.fn;
      const target = document.querySelector(`#board [data-fn-note="${CSS.escape(code)}"]`);
      if (!target) break;
      clearTimeout(S9.__bdMark);
      $$('#board [data-fn-note][data-hit="1"]').forEach((x) => { x.dataset.hit = '0'; });
      $$('#board [data-act="bd-fn"][data-hit="1"]').forEach((x) => { x.dataset.hit = '0'; });
      target.dataset.hit = '1';
      el.dataset.hit = '1';
      target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'center' });
      target.focus({ preventScroll: true });
      S9.__bdMark = setTimeout(() => {
        if (target.isConnected) target.dataset.hit = '0';
        if (el.isConnected) el.dataset.hit = '0';
      }, S9.motion.footnote);
      break;
    }
    // 频段换算：答后锁选项、标出正确项、就地累加本次成绩。
    case 'bd-quiz-option': {
      const drill = el.closest('[data-bd-drill]');
      if (!drill || drill.dataset.bdAnswered === '1') break;
      const answer = drill.dataset.bdCorrect;
      const chosen = el.dataset.band;
      const ok = chosen === answer;
      drill.dataset.bdAnswered = '1';
      $$('.s9-bd-option[data-act="bd-quiz-option"]', drill).forEach((opt) => {
        const band = opt.dataset.band;
        opt.dataset.state = band === answer ? 'right' : band === chosen ? 'wrong' : 'muted';
        opt.setAttribute('aria-pressed', band === chosen ? 'true' : 'false');
        opt.disabled = true;
        const flag = $('[data-flag]', opt);
        if (!flag) return;
        flag.textContent = band === answer
          ? (band === chosen ? '你的选择 · 正确' : '正确答案')
          : band === chosen ? '你的选择' : '';
        flag.hidden = !flag.textContent;
      });
      const feedback = $('[data-bd-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = ok ? 'right' : 'wrong';
        const verdict = $('[data-bd-verdict]', feedback);
        if (verdict) verdict.textContent = ok ? S9.BD_TEXT.correct : `${S9.BD_TEXT.wrongPrefix}${answer}`;
      }
      const counter = $(`[data-bd-${ok ? 'correct' : 'wrong'}-count]`, drill);
      if (counter) counter.textContent = String(Number(counter.textContent) + 1);
      const next = $('[data-act="bd-quiz-next"]', drill);
      if (next) {
        next.classList.remove('s9-btn--outline');
        next.classList.add('s9-btn--accent');
      }
      break;
    }
    // 频段换算：下一题重新抽一个波段，干扰项与选项顺序都重排；成绩保留。
    case 'bd-quiz-next': {
      const drill = el.closest('[data-bd-drill]');
      if (!drill) break;
      const pool = S9.BD_QUIZ_POOL;
      let pick = pool[Math.floor(Math.random() * pool.length)];
      for (let guard = 0; guard < 20 && pick[0] === drill.dataset.bdCorrect; guard += 1) {
        pick = pool[Math.floor(Math.random() * pool.length)];
      }
      const [answer, freq] = pick;
      const options = S9.bdShuffle([
        answer,
        ...S9.bdShuffle(pool.filter(([band]) => band !== answer)).slice(0, 3).map(([band]) => band),
      ]);
      drill.dataset.bdAnswered = '0';
      drill.dataset.bdCorrect = answer;
      drill.dataset.bdFreq = String(freq);
      const read = $('[data-bd-q]', drill);
      if (read) read.textContent = String(freq);
      const box = $('.s9-bd-options', drill);
      if (box) box.innerHTML = options.map(S9.bdQuizOption).join('');
      const feedback = $('[data-bd-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = 'idle';
        const verdict = $('[data-bd-verdict]', feedback);
        if (verdict) verdict.textContent = '作答后显示判读';
      }
      const next = $('[data-act="bd-quiz-next"]', drill);
      if (next) {
        next.classList.remove('s9-btn--accent');
        next.classList.add('s9-btn--outline');
      }
      const question = $('.s9-bd-question', drill);
      if (question) question.focus({ preventScroll: true });
      break;
    }
    // 活动日历：加入提醒只演示产品 Toast；板内不写真实 countdowns。
    case 'ev-remind': {
      S9.evRemind(el.dataset.eventId, el);
      break;
    }
    // 竞赛日历：同上，只演示「竞赛：名称」的加入提醒 Toast。
    case 'cc-remind': {
      S9.ccRemind(el.dataset.contestId, el);
      break;
    }
    // 执照申办：勾选 / 重置 / 组跳转 / 到期提醒都只改板内 DOM，不写 localStorage。
    case 'li-check': {
      S9.liCheck(el);
      break;
    }
    case 'li-reset': {
      S9.liReset();
      break;
    }
    case 'li-jump': {
      S9.liJump(el, ev);
      break;
    }
    case 'li-add-reminder': {
      S9.liAddReminder(el);
      break;
    }
    // Cabrillo：生成 / 下载 / 索引跳转。生成只重绘输出区，不重挂载整板。
    case 'cb-generate': {
      S9.cbGenerate();
      break;
    }
    case 'cb-download': {
      S9.cbDownload();
      break;
    }
    case 'cb-jump': {
      ev.preventDefault();
      S9.cbJump(el.dataset.target || 'cb-generate');
      break;
    }
    // 竞赛录入：录入 / 删除 / 开新场次 / SCP 候选与来源 / 空闲阈值 / 索引跳转。
    case 'cl-log': {
      S9.clLog();
      break;
    }
    case 'cl-delete': {
      S9.clDelete(el.dataset.id);
      break;
    }
    case 'cl-new-session': {
      S9.clNewSession();
      break;
    }
    case 'cl-session-toggle': {
      S9.clSessionToggle();
      break;
    }
    case 'cl-scp-pick': {
      S9.clPickScp(el.dataset.call);
      break;
    }
    case 'cl-scp-load': {
      S9.clScpLoad();
      break;
    }
    case 'cl-scp-clear': {
      S9.clScpClear();
      break;
    }
    case 'cl-idle': {
      S9.clIdle(el.dataset.min);
      break;
    }
    case 'cl-jump': {
      ev.preventDefault();
      S9.clJump(el.dataset.target || 'cl-session');
      break;
    }
    case 'cl-export': {
      S9.toast(`导出 ${S9.clContest().id}.cbr · 板内演示`);
      break;
    }
    case 'cl-import': {
      S9.toast('导入 Cabrillo · 板内演示（产品打开本地文件）');
      break;
    }
    case 'cl-cat': {
      S9.toast('连接电台 · 板内演示（产品走 CAT 控件）');
      break;
    }
    // NTS Radiogram：索引跳转只做锚点；本页没有试听 / 判分 / 生成器，动作不再分叉。
    case 'rg-jump': {
      ev.preventDefault();
      S9.rgJump(el.dataset.target || 'rg-formats');
      break;
    }
    // QSL 卡片设计速查：目录跳转只做锚点与短暂描边，不改变任何速查内容。
    case 'qslc-jump': {
      ev.preventDefault();
      S9.qslcJump(el.dataset.target || 'qslc-card');
      break;
    }
    // QSL 卡片设计器：版式 / 拼版 / 导出 / 打印 / 目录跳转都只改板内状态，
    // 不写 localStorage、不真的下载或调用打印；产品页的动作边界以数据契约为准。
    case 'qd-template': {
      S9.qdSetTemplate(el.dataset.template || 'classic');
      break;
    }
    case 'qd-imposition': {
      S9.qdSetImposition(el.dataset.imposition || 'single');
      break;
    }
    case 'qd-export': {
      S9.qdExport();
      break;
    }
    case 'qd-print': {
      S9.qdPrint();
      break;
    }
    case 'qd-jump': {
      ev.preventDefault();
      S9.qdJump(el.dataset.target || 'qd-plate');
      break;
    }
    // QSL 标签打印：出片参数只改板内状态；标记已寄出在板内只改 S9.qlState.marked，
    // 不写 localStorage（产品才写 logbook 的 QSL_SENT / QSL_SENT_VIA）。
    case 'qll-scope': {
      S9.qlState.scope = el.dataset.scope || el.dataset.qlScope || 'unsent';
      S9.qlState.confirm = false;
      S9.qlSync();
      break;
    }
    case 'qll-layout': {
      const id = el.dataset.qlLayout;
      if (!id) break;
      S9.qlState.layout = id;
      S9.qlState.skip = Math.min(S9.qlState.skip, S9.qlPerPage() - 1);
      S9.qlState.confirm = false;
      S9.qlSync();
      break;
    }
    case 'qll-skip-step': {
      const input = document.getElementById('ql-skip');
      const base = input ? input.value : S9.qlState.skip;
      S9.qlState.skip = S9.qlClampSkip(Number(base) + Number(el.dataset.step || 0));
      S9.qlState.confirm = false;
      S9.qlSync();
      break;
    }
    case 'qll-via': {
      const via = el.dataset.qlVia;
      if (via) S9.qlState.via = via;
      S9.qlSync();
      break;
    }
    case 'qll-mark': S9.qlMark(); break;
    case 'qll-mark-ok': S9.qlMarkConfirm(); break;
    case 'qll-mark-cancel': S9.qlMarkCancel(); break;
    case 'qll-clear-date': {
      S9.qlState.since = '';
      S9.qlState.confirm = false;
      const since = document.getElementById('ql-since');
      if (since) since.value = '';
      S9.qlSync();
      break;
    }
    case 'qll-demo': S9.qlApplyDemo(el.dataset.qlDemo || 'normal'); break;
    case 'qll-print': {
      S9.toast(S9.qlCompute().labels.length
        ? '打印 · 实际大小 100% · 关闭页眉页脚（板内不调起打印）'
        : '没有标签可打印');
      break;
    }
    case 'qll-jump': {
      S9.qlJump(el.dataset.qlTarget || '');
      break;
    }
    case 'qll-jump-section': {
      ev.preventDefault();
      S9.qlJumpSection(el.dataset.target || 'qll-job');
      break;
    }
    // 学习资源：取用顺序三站只跳到台账对应段，不改任何资源内容。
    case 'lr-jump': {
      ev.preventDefault();
      S9.lrJump(el.dataset.target || 'lr-video');
      break;
    }
    // RST：索引跳转只做锚点；试听、听辨、测验都只改就地状态，不重挂载整板。
    case 'rst-jump': {
      ev.preventDefault();
      S9.rstJump(el.dataset.target || 'rst-anatomy');
      break;
    }
    case 'rst-play': {
      const level = Math.min(9, Math.max(1, Number(el.dataset.level) || 9));
      const volume = Math.round(S9.rstLevel(level - 1) * 100);
      const played = S9.rstPlay(level);
      S9.toast(played
        ? `试听 S${level} · 700 Hz · 0.7 s · 音量 ${volume}%`
        : `试听 S${level} · 当前浏览器不支持音频合成`);
      break;
    }
    case 'rst-listen-play': {
      const drill = el.closest('[data-rst-listen]');
      if (!drill) break;
      const played = S9.rstPlay(S9.rstListenTarget);
      const status = $('[data-rst-listen-status]', drill);
      if (status) {
        status.dataset.tone = 'played';
        status.textContent = drill.dataset.answered === '1' ? '已播放 · 本轮已作答' : '已播放 · 等待选择';
      }
      if (!played) S9.toast('当前浏览器不支持音频合成');
      break;
    }
    case 'rst-listen-guess': {
      const drill = el.closest('[data-rst-listen]');
      if (!drill || drill.dataset.answered === '1') break;
      const target = S9.rstListenTarget;
      const chosen = Number(el.dataset.level);
      const ok = chosen === target;
      const targetMeaning = S9.RST_S[target - 1][1];
      const chosenMeaning = S9.RST_S[chosen - 1][1];
      drill.dataset.answered = '1';
      $$('.s9-rst-skey', drill).forEach((key) => {
        const level = Number(key.dataset.level);
        key.disabled = true;
        key.dataset.live = level <= target ? '1' : '0';
        if (level === target) {
          key.dataset.state = 'right';
          key.setAttribute('aria-label', ok
            ? `你的选择 S${level} · ${S9.RST_S[level - 1][1]} · 正确`
            : `正确答案 S${level} · ${S9.RST_S[level - 1][1]}`);
        } else if (level === chosen) {
          key.dataset.state = 'wrong';
          key.setAttribute('aria-label', `你的选择 S${level} · ${chosenMeaning}`);
        } else {
          key.dataset.state = 'muted';
          key.setAttribute('aria-label', `S${level} · ${S9.RST_S[level - 1][1]}`);
        }
      });
      const feedback = $('[data-rst-listen-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = ok ? 'right' : 'wrong';
        const verdict = $('[data-rst-listen-verdict]', feedback);
        if (verdict) verdict.textContent = ok ? '回答正确' : '回答错误';
        const answer = $('[data-rst-listen-answer]', feedback);
        if (answer) {
          answer.textContent = ok
            ? `S${target} · ${targetMeaning}`
            : `正确答案 S${target} · ${targetMeaning}`;
        }
      }
      const status = $('[data-rst-listen-status]', drill);
      if (status) {
        status.dataset.tone = 'idle';
        status.textContent = ok ? '已作答 · 正确' : '已作答 · 错误';
      }
      const counter = $(ok ? '[data-rst-listen-right]' : '[data-rst-listen-wrong]', drill);
      if (counter) counter.textContent = String(Number(counter.textContent) + 1);
      const next = $('[data-rst-listen-next]', drill);
      if (next) {
        next.classList.remove('s9-btn--ghost');
        next.classList.add('s9-btn--accent');
        next.focus({ preventScroll: true });
      }
      break;
    }
    case 'rst-listen-next': {
      const drill = el.closest('[data-rst-listen]');
      if (!drill) break;
      drill.dataset.answered = '0';
      S9.rstListenTarget = 1 + Math.floor(Math.random() * S9.RST_S.length);
      $$('.s9-rst-skey', drill).forEach((key) => {
        const level = Number(key.dataset.level);
        key.disabled = false;
        key.dataset.state = '';
        key.dataset.live = '0';
        key.setAttribute('aria-label', `判断为 S${level}`);
      });
      const feedback = $('[data-rst-listen-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = 'idle';
        const verdict = $('[data-rst-listen-verdict]', feedback);
        if (verdict) verdict.textContent = '—';
        const answer = $('[data-rst-listen-answer]', feedback);
        if (answer) answer.textContent = '播放后凭响度判断信号强度';
      }
      const status = $('[data-rst-listen-status]', drill);
      if (status) {
        status.dataset.tone = 'idle';
        status.textContent = '点击播放一段信号';
      }
      el.classList.remove('s9-btn--accent');
      el.classList.add('s9-btn--ghost');
      const play = $('.s9-rst-audio .s9-btn', drill);
      if (play) play.focus({ preventScroll: true });
      S9.toast('下一题 · 设计板演示：产品随机播放下一个 S 档');
      break;
    }
    case 'rst-quiz-option': {
      const drill = el.closest('[data-rst-quiz]');
      if (!drill || drill.dataset.answered === '1') break;
      const answer = S9.RST_QUIZ.answer;
      const answerIndex = S9.RST_QUIZ.options.findIndex((option) => option.meaning === answer.meaning);
      const chosen = Number(el.dataset.i);
      const ok = chosen === answerIndex;
      drill.dataset.answered = '1';
      $$('.s9-rst-option', drill).forEach((option) => {
        const i = Number(option.dataset.i);
        option.disabled = true;
        const flag = $('[data-flag]', option);
        if (i === answerIndex) {
          option.dataset.state = 'right';
          if (flag) {
            flag.textContent = ok ? '你的选择 · 正确' : '正确答案';
            flag.hidden = false;
          }
        } else if (i === chosen) {
          option.dataset.state = 'wrong';
          if (flag) {
            flag.textContent = '你的选择';
            flag.hidden = false;
          }
        } else {
          option.dataset.state = 'muted';
          if (flag) flag.hidden = true;
        }
      });
      const feedback = $('[data-rst-quiz-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = ok ? 'right' : 'wrong';
        const verdict = $('[data-rst-quiz-verdict]', feedback);
        if (verdict) verdict.textContent = ok ? '回答正确' : '回答错误';
        const answerEl = $('[data-rst-quiz-answer]', feedback);
        if (answerEl) {
          answerEl.textContent = `${ok ? '' : '正确答案 '}${answer.code} · ${answer.meaning}`;
        }
      }
      const counter = $(ok ? '[data-rst-quiz-right]' : '[data-rst-quiz-wrong]', drill);
      if (counter) counter.textContent = String(Number(counter.textContent) + 1);
      const next = $('[data-rst-quiz-next]', drill);
      if (next) {
        next.classList.remove('s9-btn--ghost');
        next.classList.add('s9-btn--accent');
        next.focus({ preventScroll: true });
      }
      break;
    }
    case 'rst-quiz-next': {
      const drill = el.closest('[data-rst-quiz]');
      if (!drill) break;
      S9.rstQuizNew();
      drill.dataset.answered = '0';
      const nextQuiz = S9.RST_QUIZ.answer;
      const channel = S9.rstChannel(nextQuiz.channel);
      const code = $('[data-rst-quiz-code]', drill);
      if (code) {
        code.textContent = nextQuiz.code;
        code.dataset.ch = nextQuiz.channel;
      }
      const channelEl = $('[data-rst-quiz-channel]', drill);
      if (channelEl) channelEl.dataset.ch = nextQuiz.channel;
      const channelName = $('[data-rst-quiz-channel-name]', drill);
      if (channelName) channelName.textContent = channel.name;
      const hint = $('[data-rst-quiz-hint]', drill);
      if (hint) hint.textContent = channel.hint;
      const options = $('[data-rst-quiz-options]', drill);
      if (options) options.innerHTML = S9.rstQuizOptions();
      const feedback = $('[data-rst-quiz-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = 'idle';
        const verdict = $('[data-rst-quiz-verdict]', feedback);
        if (verdict) verdict.textContent = '—';
        const answerEl = $('[data-rst-quiz-answer]', feedback);
        if (answerEl) answerEl.textContent = '选择一个含义后判分';
      }
      el.classList.remove('s9-btn--accent');
      el.classList.add('s9-btn--ghost');
      const q = $('.s9-rst-quiz-q', drill);
      if (q) q.focus({ preventScroll: true });
      S9.toast('下一题 · 设计板演示：产品随机抽下一个 R/S/T 代码');
      break;
    }
    // 字母解释法：朗读 / 判分 / 下一题。判分只改就地状态，不重挂载整板。
    case 'phon-jump': {
      ev.preventDefault();
      const target = document.getElementById(el.dataset.target || 'phon-listen');
      if (!target) break;
      target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
      break;
    }
    case 'phon-play': {
      const drill = el.closest('[data-phon-drill]');
      const word = el.dataset.word || (drill && drill.dataset.phonWord) || '';
      phonSpeak(word);
      if (!drill) break;
      const answered = drill.dataset.phonAnswered === '1';
      const count = Number(drill.dataset.phonPlays || 0) + 1;
      drill.dataset.phonPlays = String(count);
      if (answered) break;
      const status = $('[data-phon-status]', drill);
      if (status) status.dataset.tone = 'played';
      const text = $('[data-phon-status-text]', drill);
      if (text) text.textContent = '已播放 · 等待选择';
      const note = $('[data-phon-status-note]', drill);
      if (note) note.textContent = `第 ${count} 次播放`;
      break;
    }
    case 'phon-answer': {
      const drill = el.closest('[data-phon-drill]');
      if (!drill || drill.dataset.phonAnswered === '1') break;
      const answer = drill.dataset.phonTarget;
      const word = drill.dataset.phonWord;
      const chosen = el.dataset.key;
      const ok = chosen === answer;
      drill.dataset.phonAnswered = '1';
      $$('.s9-phon-key[data-act="phon-answer"]', drill).forEach((opt) => {
        const key = opt.dataset.key;
        const state = key === answer ? 'right' : key === chosen ? 'wrong' : 'muted';
        opt.dataset.state = state;
        opt.disabled = true;
      });
      const status = $('[data-phon-status]', drill);
      if (status) status.dataset.tone = ok ? 'right' : 'wrong';
      const statusText = $('[data-phon-status-text]', drill);
      if (statusText) statusText.textContent = ok ? '回答正确' : '回答错误';
      const statusNote = $('[data-phon-status-note]', drill);
      if (statusNote) statusNote.textContent = ok ? '继续下一题，或再听一次' : '正确答案已标绿，可再听一次';
      const feedback = $('[data-phon-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = ok ? 'right' : 'wrong';
        const verdict = $('[data-phon-verdict]', feedback);
        if (verdict) verdict.textContent = ok ? '回答正确' : '回答错误';
        const answerEl = $('[data-phon-answer-text]', feedback);
        if (answerEl) {
          answerEl.textContent = ok
            ? `${word} 代表 ${answer}`
            : `你的选择 ${chosen} · 正确答案 ${answer} · ${word}`;
        }
      }
      const counter = $(`[data-phon-${ok ? 'right' : 'wrong'}]`, drill);
      if (counter) {
        counter.textContent = String(Number(counter.textContent) + 1);
        const item = counter.closest('.s9-phon-score-item');
        if (item) item.dataset.zero = '0';
      }
      const audioLabel = $('[data-phon-audio-label]', drill);
      if (audioLabel) audioLabel.textContent = '再听一次';
      const next = $('[data-act="phon-next"]', drill);
      if (next) {
        next.classList.remove('s9-btn--ghost');
        next.classList.add('s9-btn--accent');
      }
      break;
    }
    case 'phon-next': {
      const drill = el.closest('[data-phon-drill]');
      if (!drill) break;
      drill.dataset.phonAnswered = '0';
      drill.dataset.phonPlays = '0';
      $$('.s9-phon-key[data-act="phon-answer"]', drill).forEach((opt) => {
        opt.dataset.state = '';
        opt.disabled = false;
      });
      const status = $('[data-phon-status]', drill);
      if (status) status.dataset.tone = 'idle';
      const statusText = $('[data-phon-status-text]', drill);
      if (statusText) statusText.textContent = '待播放';
      const statusNote = $('[data-phon-status-note]', drill);
      if (statusNote) statusNote.textContent = '点击下方播放一个拼读词';
      const feedback = $('[data-phon-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = 'idle';
        const verdict = $('[data-phon-verdict]', feedback);
        if (verdict) verdict.textContent = '—';
        const answerEl = $('[data-phon-answer-text]', feedback);
        if (answerEl) answerEl.textContent = '听不清可以重播；选择后立即判分。';
      }
      const audioLabel = $('[data-phon-audio-label]', drill);
      if (audioLabel) audioLabel.textContent = '播放拼读单词';
      el.classList.remove('s9-btn--accent');
      el.classList.add('s9-btn--ghost');
      const audio = $('[data-act="phon-play"]', drill);
      if (audio) audio.focus({ preventScroll: true });
      S9.toast('下一题 · 设计板固定样本；产品随机抽下一个拼读词');
      break;
    }
    // 呼号抄收训练：音源切换 / 速度步进 / 播放 / 判定 / 下一题。
    case 'copy-jump': {
      ev.preventDefault();
      const target = document.getElementById(el.dataset.target || 'copy-drill');
      if (!target) break;
      target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
      break;
    }
    case 'copy-mode': {
      const drill = $('[data-copy-drill]');
      const mode = el.dataset.mode === 'cw' ? 'cw' : 'phonetic';
      if (drill) drill.dataset.copyMode = mode;
      $$('[data-act="copy-mode"]').forEach((btn) => {
        const on = btn.dataset.mode === mode;
        btn.dataset.on = on ? '1' : '0';
        btn.setAttribute('aria-pressed', String(on));
        btn.classList.toggle('s9-btn--outline', !on);
      });
      const label = $('[data-copy-audio-label]');
      if (label) label.textContent = mode === 'cw' ? '播放摩尔斯' : '播放拼读';
      const note = $('[data-copy-status-note]');
      if (note) note.textContent = `已切换音源：${mode === 'cw' ? '摩尔斯电码' : '字母解释法'}；输入与判定保留。`;
      break;
    }
    case 'copy-wpm-step': {
      const input = $('#copy-wpm');
      if (!input) break;
      const step = Number(el.dataset.step || 0);
      const next = Math.max(5, Math.min(40, (Number(input.value) || 15) + step));
      input.value = String(next);
      const note = $('[data-copy-wpm-note]');
      if (note) note.textContent = `${next} WPM · 仅摩尔斯模式生效`;
      break;
    }
    case 'copy-play': {
      const drill = el.closest('[data-copy-drill]');
      if (!drill) break;
      const mode = drill.dataset.copyMode === 'cw' ? 'cw' : 'phonetic';
      const plays = Number(drill.dataset.copyPlays || 0) + 1;
      drill.dataset.copyPlays = String(plays);
      let detail = '';
      if (mode === 'cw') {
        const wpm = Math.max(5, Math.min(40, Number($('#copy-wpm')?.value) || 15));
        const dur = S9.morsePlayText(drill.dataset.copyTarget, { wpm, tone: 700, volume: 100 });
        if (!dur) {
          S9.toast('浏览器未允许播放音频');
          break;
        }
        S9.morseFlash(el, dur);
        detail = `${wpm} WPM · 700 Hz · 约 ${Math.ceil(dur / 1000)} 秒`;
      } else {
        phonSpeak(drill.dataset.copySpelled);
        detail = '英文语音包由浏览器提供';
      }
      const status = $('[data-copy-status]', drill);
      if (status) status.dataset.tone = 'played';
      const text = $('[data-copy-status-text]', drill);
      if (text) text.textContent = '已播放 · 等待抄写';
      const note = $('[data-copy-status-note]', drill);
      if (note) note.textContent = `第 ${plays} 次播放 · ${detail}`;
      break;
    }
    case 'copy-check': {
      const drill = el.closest('[data-copy-drill]');
      if (!drill || drill.dataset.copyAnswered === '1') break;
      const input = $('#copy-input');
      const raw = input ? input.value : '';
      const typed = String(raw).trim();
      const normalized = typed.toUpperCase().replace(/[\s\-/]/g, '');
      const target = drill.dataset.copyTarget || '';
      const ok = normalized === target;
      drill.dataset.copyAnswered = '1';

      $$('.s9-copy-slot', drill).forEach((cell, i) => {
        cell.dataset.reveal = '1';
        const char = $('.s9-copy-slot-char', cell);
        if (char) char.textContent = target[i] || '?';
      });
      const reveal = $('[data-copy-reveal]');
      if (reveal) reveal.dataset.reveal = '1';
      const spelled = $('[data-copy-reveal-spelled]');
      if (spelled) spelled.textContent = drill.dataset.copySpelled || '';
      const morse = $('[data-copy-reveal-morse]');
      if (morse) morse.textContent = drill.dataset.copyMorse || '';

      const status = $('[data-copy-status]', drill);
      if (status) status.dataset.tone = ok ? 'right' : 'wrong';
      const statusText = $('[data-copy-status-text]', drill);
      if (statusText) statusText.textContent = ok ? '核对正确' : '核对错误';
      const statusNote = $('[data-copy-status-note]', drill);
      if (statusNote) statusNote.textContent = ok ? '对照已展开，可继续下一题' : '正确答案已展开，可再听一次';

      const feedback = $('[data-copy-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = ok ? 'right' : 'wrong';
        const verdict = $('[data-copy-verdict]', feedback);
        if (verdict) verdict.textContent = ok ? '核对正确' : '核对错误';
        const typedEl = $('[data-copy-typed]', feedback);
        if (typedEl) typedEl.textContent = `你抄的 ${typed || '（空）'}`;
        const answer = $('[data-copy-answer]', feedback);
        if (answer) answer.textContent = ok ? '抄收与目标一致' : `正确答案 ${target}`;
      }
      if (input) {
        if (ok) {
          input.removeAttribute('aria-invalid');
        } else {
          input.setAttribute('aria-invalid', 'true');
        }
      }

      const bump = (sel, inc) => {
        const node = $(sel);
        if (!node) return;
        node.textContent = String(Number(node.textContent) + inc);
        const item = node.closest('[data-zero]');
        if (item) item.dataset.zero = '0';
      };
      bump('[data-copy-total]', 1);
      if (ok) {
        bump('[data-copy-correct]', 1);
        bump('[data-copy-streak]', 1);
      } else {
        const streak = $('[data-copy-streak]');
        if (streak) streak.textContent = '0';
      }
      const checkBtn = $('[data-act="copy-check"]', drill);
      if (checkBtn) checkBtn.disabled = true;
      const next = $('[data-act="copy-next"]', drill);
      if (next) {
        next.disabled = false;
        next.classList.remove('s9-btn--ghost');
        next.classList.add('s9-btn--accent');
      }
      break;
    }
    case 'copy-next': {
      const drill = el.closest('[data-copy-drill]');
      if (!drill) break;
      drill.dataset.copyAnswered = '0';
      drill.dataset.copyPlays = '0';

      $$('.s9-copy-slot', drill).forEach((cell) => {
        cell.dataset.reveal = '0';
        const char = $('.s9-copy-slot-char', cell);
        if (char) char.textContent = '?';
      });
      const reveal = $('[data-copy-reveal]');
      if (reveal) reveal.dataset.reveal = '0';
      const spelled = $('[data-copy-reveal-spelled]');
      if (spelled) spelled.textContent = '核对后展开拼读串';
      const morse = $('[data-copy-reveal-morse]');
      if (morse) morse.textContent = '核对后展开点划带';

      const input = $('#copy-input');
      if (input) {
        input.value = '';
        input.removeAttribute('aria-invalid');
      }
      const status = $('[data-copy-status]', drill);
      if (status) status.dataset.tone = 'idle';
      const statusText = $('[data-copy-status-text]', drill);
      if (statusText) statusText.textContent = '待播放';
      const statusNote = $('[data-copy-status-note]', drill);
      if (statusNote) statusNote.textContent = '先点播放，再抄写；核对后展开对照。';
      const feedback = $('[data-copy-feedback]', drill);
      if (feedback) {
        feedback.dataset.tone = 'idle';
        const verdict = $('[data-copy-verdict]', feedback);
        if (verdict) verdict.textContent = '—';
        const typedEl = $('[data-copy-typed]', feedback);
        if (typedEl) typedEl.textContent = '你抄的 —';
        const answer = $('[data-copy-answer]', feedback);
        if (answer) answer.textContent = '核对后显示正确答案';
      }
      const checkBtn = $('[data-act="copy-check"]', drill);
      if (checkBtn) checkBtn.disabled = false;
      el.disabled = true;
      el.classList.remove('s9-btn--accent');
      el.classList.add('s9-btn--ghost');
      if (input) input.focus({ preventScroll: true });
      S9.toast('下一题 · 设计板固定样本；产品每次随机生成新呼号');
      break;
    }
    // 莫尔斯电码：台面播放 / 信道切换 / 四路训练 / 三项听抄。
    case 'morse-jump': {
      ev.preventDefault();
      const target = document.getElementById(el.dataset.target || 'morse-bench');
      if (!target) break;
      target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
      break;
    }
    case 'morse-play': {
      const code = el.dataset.code || '';
      const label = el.dataset.label || code;
      const dur = S9.morsePlay(code, {
        wpm: 20,
        tone: S9.morseRange('tone', 700),
        volume: S9.morseRange('volume', 100),
      });
      if (!dur) {
        S9.toast('浏览器未允许播放音频');
        break;
      }
      S9.morseFlash(el, dur);
      S9.morsePlayback(`播放中 · ${label}`, `${code} · 20 WPM`);
      S9.morsePlaybackReset(dur);
      break;
    }
    case 'morse-play-text': {
      const text = el.dataset.text || '';
      const wpm = Number(el.dataset.wpm || 20);
      const dur = S9.morsePlayText(text, {
        wpm,
        tone: S9.morseRange('tone', 700),
        volume: S9.morseRange('volume', 100),
      });
      if (!dur) {
        S9.toast('浏览器未允许播放音频');
        break;
      }
      S9.morseFlash(el, dur);
      S9.morsePlayback(`播放中 · ${text}`, `${wpm} WPM · ${S9.morseRange('tone', 700)} Hz`);
      S9.morsePlaybackReset(dur);
      break;
    }
    case 'morse-channel': {
      const bench = el.closest('[data-morse-bench]');
      if (!bench) break;
      const k = el.dataset.k;
      $$('.s9-morse-channel', bench).forEach((tab) => {
        const on = tab === el;
        tab.dataset.on = on ? '1' : '0';
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      $$('.s9-morse-stage', bench).forEach((panel) => {
        panel.hidden = panel.dataset.stage !== k;
      });
      break;
    }
    case 'morse-opt': {
      const group = el.closest('[data-morse-group]');
      if (!group) break;
      $$('[data-act="morse-opt"]', group).forEach((option) => {
        const on = option === el;
        option.dataset.on = on ? '1' : '0';
        option.setAttribute('aria-pressed', String(on));
      });
      if (group.dataset.morseGroup === 'send-target') {
        const stage = el.closest('[data-stage="send"]');
        const type = el.dataset.k;
        const target = type === '单字符' ? 'A' : type === '单词' ? 'CQ' : 'BG4XYZ';
        const targetEl = $('[data-morse-send-target-text]', stage);
        if (targetEl) targetEl.textContent = target;
        if (stage) stage.dataset.sampleIndex = '0';
        morseResetSend(stage);
      }
      if (group.dataset.morseGroup === 'mode') {
        const stage = el.closest('[data-stage="decode"]');
        const isChoice = el.dataset.k === '选择';
        const entry = $('[data-morse-decode-entry]', stage);
        const choice = $('[data-morse-decode-choice]', stage);
        if (entry) entry.hidden = isChoice;
        if (choice) {
          choice.hidden = !isChoice;
          choice.dataset.answered = '0';
          $$('button', choice).forEach((button) => {
            button.dataset.state = '';
            button.disabled = false;
          });
        }
        const hint = $('[data-morse-decode-hint]', stage);
        if (hint) hint.textContent = isChoice ? '4 选 1' : '单字符 · 1 位';
        const keyHint = $('[data-morse-decode-key-hint]', stage);
        if (keyHint) keyHint.textContent = el.dataset.k === '选择' ? '听音后选择 · 4 选 1' : el.dataset.k === '看码' ? '看码后输入 · 逐字符高亮' : '听音后输入 · 样本答案 K';
        morseSetVerdict(
          $('[data-morse-decode-feedback]', stage),
          'idle',
          isChoice ? '选择模式 · 从 4 个字符中选一个' : '等待播放 · 样本答案 K（-.-）',
        );
      }
      break;
    }
    case 'morse-toggle': {
      const on = el.dataset.on !== '1';
      el.dataset.on = on ? '1' : '0';
      el.setAttribute('aria-checked', String(on));
      break;
    }
    case 'morse-key': {
      const stage = el.closest('[data-stage="send"]');
      const pressed = Number(el.dataset.lastPress || 140);
      delete el.dataset.lastPress;
      const mark = pressed < 200 ? '.' : '-';
      morseAppendMark(stage, mark);
      break;
    }
    case 'morse-koch-level': {
      const stage = el.closest('[data-stage="koch"]');
      if (!stage) break;
      const cur = Number(stage.dataset.level || 2);
      const next = clamp(cur + Number(el.dataset.d || 0), 2, S9.MORSE_KOCH_ORDER.length);
      stage.dataset.level = String(next);
      const label = $('[data-morse-koch-level]', stage);
      if (label) label.textContent = `第 ${next} / ${S9.MORSE_KOCH_ORDER.length} 级`;
      S9.toast(`Koch 级别 · ${next} / ${S9.MORSE_KOCH_ORDER.length}（设计板示意）`);
      break;
    }
    case 'morse-koch-reset': {
      const stage = el.closest('[data-stage="koch"]');
      if (!stage) break;
      stage.dataset.level = '2';
      stage.dataset.roundDone = '0';
      const submit = $('[data-morse-koch-submit]', stage);
      if (submit) submit.textContent = '提交';
      const label = $('[data-morse-koch-level]', stage);
      if (label) label.textContent = `第 2 / ${S9.MORSE_KOCH_ORDER.length} 级`;
      const input = $('[data-morse-koch-input]', stage);
      if (input) input.value = '';
      const result = $('[data-morse-koch-result]', stage);
      if (result) result.hidden = true;
      morseSetVerdict($('[data-morse-koch-feedback]', stage), 'idle', '已重置 · 设计板保留示意进度');
      S9.toast('Koch 进度已重置（设计板示意）');
      break;
    }
    case 'morse-koch-submit': {
      const stage = el.closest('[data-stage="koch"]');
      if (!stage) break;
      const input = $('[data-morse-koch-input]', stage);
      const submit = $('[data-morse-koch-submit]', stage);
      if (stage.dataset.roundDone === '1') {
        stage.dataset.roundDone = '0';
        if (input) {
          input.value = '';
          input.focus();
        }
        const result = $('[data-morse-koch-result]', stage);
        if (result) result.hidden = true;
        morseSetVerdict($('[data-morse-koch-feedback]', stage), 'idle', '等待提交 · 本组按位置逐字符比对');
        if (submit) submit.textContent = '提交';
        S9.toast('下一轮 · 设计板复用固定样本');
        break;
      }
      const typed = (input ? input.value : '').toUpperCase().replace(/\s+/g, '');
      if (!typed) {
        if (input) input.focus();
        S9.toast('先输入抄到的 10 个字符');
        break;
      }
      const expected = 'KMURESRAPN';
      const marks = [...expected].map((ch, i) => [ch, typed[i] === ch]);
      const correct = marks.filter(([, ok]) => ok).length;
      const pass = correct >= 9;
      const groupHtml = (group) => `<div class="s9-morse-mark-groups" aria-hidden="true"><span>${group
        .map(([ch, ok]) => `<b data-ok="${ok ? 1 : 0}">${ch}</b>`).join('')}</span></div>`;
      const result = $('[data-morse-koch-result]', stage);
      if (result) {
        result.hidden = false;
        result.innerHTML = `<span class="s9-label">本组判定</span>${groupHtml(marks.slice(0, 5))}${groupHtml(marks.slice(5))}<span class="s9-morse-result-score">${correct} / 10 · 正确率 ${correct * 10}%</span>${pass ? '<span class="s9-morse-levelup">+ 新字符 R</span>' : ''}`;
      }
      morseSetVerdict(
        $('[data-morse-koch-feedback]', stage),
        pass ? 'right' : 'wrong',
        pass ? `✓ 本组 ${correct} / 10 · 达到通过线` : `✗ 本组 ${correct} / 10 · 未达 90% 通过线`,
      );
      if (input) input.value = '';
      stage.dataset.roundDone = '1';
      if (submit) submit.textContent = '下一轮';
      break;
    }
    case 'morse-runner-end':
      S9.toast('本轮结束 · 设计板不结算（产品按 10 个 QSO 计分）');
      break;
    case 'morse-runner-reset': {
      const best = document.querySelector('[data-morse-runner-best]');
      if (best) best.textContent = '最佳 0 分';
      S9.toast('呼号抄收累计得分已重置（设计板示意）');
      break;
    }
    case 'morse-runner-skip':
      S9.toast('跳过当前通联 · 设计板示意');
      break;
    case 'morse-runner-reveal':
      morseSetVerdict($('[data-morse-runner-feedback]', el.closest('[data-stage="callsign"]')), 'blue', '答案 · BG4XYZ 5NN 023');
      break;
    case 'morse-runner-submit': {
      const stage = el.closest('[data-stage="callsign"]');
      const call = $('#morse-run-call', stage);
      const serial = $('#morse-run-serial', stage);
      if (!call || !serial) break;
      const copiedCall = call.value.trim().toUpperCase();
      const copiedSerial = serial.value.trim();
      if (!copiedCall) {
        call.focus();
        S9.toast('先抄下呼号');
        break;
      }
      const ok = copiedCall === 'BG4XYZ' && copiedSerial.replace(/^0+/, '') === '23';
      morseSetVerdict(
        $('[data-morse-runner-feedback]', stage),
        ok ? 'right' : 'wrong',
        ok
          ? `✓ 记录 · ${copiedCall} 5NN ${copiedSerial || '—'}`
          : `✗ 应为 BG4XYZ 5NN 023 · 你抄到 ${copiedCall} ${copiedSerial || '—'}`,
      );
      call.value = '';
      serial.value = '';
      if (call) call.focus();
      break;
    }
    case 'morse-decode-submit': {
      const stage = el.closest('[data-stage="decode"]');
      const input = $('[data-morse-decode-input]', stage);
      if (!input) break;
      const typed = input.value.trim().toUpperCase();
      if (!typed) {
        input.focus();
        break;
      }
      const ok = typed === 'K';
      const counter = $(`[data-morse-decode-${ok ? 'right' : 'wrong'}]`, stage);
      if (counter) counter.textContent = String(Number(counter.textContent) + 1);
      morseSetVerdict(
        $('[data-morse-decode-feedback]', stage),
        ok ? 'right' : 'wrong',
        ok ? '✓ 回答正确 · K（-.-）· 700 ms 后换题' : `✗ 回答错误 · 正确答案 K（-.-）· 你输入 ${typed}`,
      );
      input.value = '';
      if (ok) {
        window.setTimeout(() => {
          if (!stage.isConnected) return;
          morseSetVerdict($('[data-morse-decode-feedback]', stage), 'idle', '下一题 · 设计板固定样本 K（产品随机出题）');
        }, 900);
      } else {
        input.focus();
      }
      break;
    }
    case 'morse-decode-reveal':
      morseSetVerdict($('[data-morse-decode-feedback]', el.closest('[data-stage="decode"]')), 'blue', '答案 · K（-.-）· 看答案不计入统计');
      break;
    case 'morse-decode-choice': {
      const stage = el.closest('[data-stage="decode"]');
      const choice = $('[data-morse-decode-choice]', stage);
      if (!choice || choice.dataset.answered === '1') break;
      const ok = el.dataset.k === 'K';
      choice.dataset.answered = '1';
      $$('button', choice).forEach((button) => {
        button.dataset.state = button.dataset.k === 'K' ? 'right' : button === el ? 'wrong' : 'muted';
        button.disabled = true;
      });
      const counter = $(`[data-morse-decode-${ok ? 'right' : 'wrong'}]`, stage);
      if (counter) counter.textContent = String(Number(counter.textContent) + 1);
      morseSetVerdict(
        $('[data-morse-decode-feedback]', stage),
        ok ? 'right' : 'wrong',
        ok ? '✓ 回答正确 · K（-.-）' : `✗ 回答错误 · 正确答案 K（-.-）· 你选择 ${el.dataset.k}`,
      );
      break;
    }
    case 'morse-decode-next': {
      const stage = el.closest('[data-stage="decode"]');
      const input = $('[data-morse-decode-input]', stage);
      if (input) {
        input.value = '';
        input.focus();
      }
      const choice = $('[data-morse-decode-choice]', stage);
      if (choice) {
        choice.dataset.answered = '0';
        $$('button', choice).forEach((button) => {
          button.dataset.state = '';
          button.disabled = false;
        });
      }
      const isChoice = choice && !choice.hidden;
      morseSetVerdict(
        $('[data-morse-decode-feedback]', stage),
        'idle',
        isChoice ? '下一题 · 设计板固定样本 K（产品随机出题）' : '下一题 · 设计板固定样本 K（产品随机出题）',
      );
      break;
    }
    case 'morse-decode-reset': {
      const stage = el.closest('[data-stage="decode"]');
      [['right', '0'], ['wrong', '0'], ['rate', '0'], ['streak', '0'], ['today', '0 / 0'], ['top', '0']].forEach(([key, val]) => {
        const counter = $(`[data-morse-decode-${key}]`, stage);
        if (counter) counter.textContent = val;
      });
      const week = $('.s9-morse-week-wrap', stage);
      if (week) week.hidden = true;
      morseSetVerdict($('[data-morse-decode-feedback]', stage), 'idle', '统计已重置（设计板示意）');
      S9.toast('解码统计已重置（设计板示意）');
      break;
    }
    case 'morse-export':
      S9.toast('导出 morse-all-stats.json（产品由 download_text 生成）');
      break;
    case 'morse-send-judge': {
      const stage = el.closest('[data-stage="send"]');
      const box = $('[data-morse-send-marks]', stage);
      const marks = box ? box.dataset.marks || '' : '';
      if (!marks) {
        S9.toast('先按住电键拍发');
        break;
      }
      const target = ($('[data-morse-send-target-text]', stage) || {}).textContent || 'A';
      const expected = S9.morseEncode(target).replace(/\s+/g, '');
      const ok = marks === expected;
      morseSetVerdict(
        $('[data-morse-send-feedback]', stage),
        ok ? 'right' : 'wrong',
        ok ? `✓ 判定正确 · ${target} = ${expected}` : `✗ 判定错误 · 应为 ${expected}`,
      );
      break;
    }
    case 'morse-send-rekey':
      morseResetSend(el.closest('[data-stage="send"]'));
      break;
    case 'morse-send-next': {
      const stage = el.closest('[data-stage="send"]');
      const targetEl = $('[data-morse-send-target-text]', stage);
      const typeEl = $('[data-morse-group="send-target"] [data-act="morse-opt"][data-on="1"]', stage);
      const type = typeEl ? typeEl.dataset.k : '单字符';
      const pools = {
        单字符: ['A', 'K', 'R', 'M'],
        单词: ['CQ', 'DE', '73', 'RST'],
        呼号: ['BG4XYZ', 'JA1ABC', 'DL3ABC', 'KP4AB'],
      };
      const pool = pools[type] || pools['单字符'];
      const next = (Number(stage.dataset.sampleIndex || 0) + 1) % pool.length;
      stage.dataset.sampleIndex = String(next);
      if (targetEl) targetEl.textContent = pool[next];
      morseResetSend(stage);
      S9.toast(`下一题 · ${pool[next]}（设计板固定样本）`);
      break;
    }
    case 'morse-send-reset': {
      const stage = el.closest('[data-stage="send"]');
      [['correct', '0'], ['wrong', '0'], ['rate', '0'], ['streak', '0'], ['best', '0']].forEach(([key, val]) => {
        const counter = $(`[data-morse-send-${key}]`, stage);
        if (counter) counter.textContent = val;
      });
      morseResetSend(stage);
      S9.toast('发报统计已重置（设计板示意）');
      break;
    }
    case 'morse-abbrev-answer': {
      const drill = el.closest('[data-morse-abbrev]');
      if (!drill || drill.dataset.answered === '1') break;
      const ok = el.dataset.i === '0';
      drill.dataset.answered = '1';
      $$('.s9-morse-drill-opt', drill).forEach((option) => {
        option.dataset.state = option.dataset.i === '0' ? 'right' : option === el ? 'wrong' : 'muted';
        option.disabled = true;
      });
      const chosen = el.querySelector('span:last-child');
      morseSetVerdict(
        $('[data-morse-abbrev-feedback]', drill),
        ok ? 'right' : 'wrong',
        ok ? '✓ 正确 · DE = from，来自（分隔双方呼号）' : `✗ 你的选择 ${chosen ? chosen.textContent : '—'} · 正确 DE = from，来自`,
      );
      const counter = $(`[data-morse-abbrev-${ok ? 'right' : 'wrong'}]`, drill);
      if (counter) counter.textContent = String(Number(counter.textContent) + 1);
      break;
    }
    case 'morse-abbrev-next': {
      const drill = el.closest('[data-morse-abbrev]');
      if (!drill) break;
      drill.dataset.answered = '0';
      $$('.s9-morse-drill-opt', drill).forEach((option) => {
        option.dataset.state = '';
        option.disabled = false;
      });
      morseSetVerdict($('[data-morse-abbrev-feedback]', drill), 'idle', '— 选择一个含义后判分');
      S9.toast('下一题 · 设计板固定样本 DE（产品随机抽题）');
      break;
    }
    case 'morse-word-check': {
      const drill = el.closest('[data-morse-word]');
      if (!drill || drill.dataset.answered === '1') break;
      const input = $('[data-morse-word-input]', drill);
      if (!input) break;
      const typed = input.value.trim().toUpperCase();
      if (!typed) {
        input.focus();
        break;
      }
      const ok = typed === 'CQ';
      drill.dataset.answered = '1';
      morseSetVerdict(
        $('[data-morse-word-feedback]', drill),
        ok ? 'right' : 'wrong',
        ok ? '✓ 正确 · CQ' : `✗ 正确答案 CQ · 你输入 ${typed}`,
      );
      const counter = $(`[data-morse-word-${ok ? 'right' : 'wrong'}]`, drill);
      if (counter) counter.textContent = String(Number(counter.textContent) + 1);
      break;
    }
    case 'morse-word-next': {
      const drill = el.closest('[data-morse-word]');
      if (!drill) break;
      drill.dataset.answered = '0';
      const input = $('[data-morse-word-input]', drill);
      if (input) {
        input.value = '';
        input.focus();
      }
      morseSetVerdict($('[data-morse-word-feedback]', drill), 'idle', '播放后输入，按 Enter 或点检查');
      S9.toast('下一题 · 设计板固定样本 CQ（产品随机抽词）');
      break;
    }
    case 'morse-decoder-toggle': {
      const root = el.closest('[data-morse-decoder]');
      if (!root) break;
      const on = root.dataset.state !== 'listening';
      root.dataset.state = on ? 'listening' : 'idle';
      const status = $('[data-morse-decoder-status]', root);
      if (status) {
        status.dataset.tone = on ? 'blue' : 'idle';
        const title = status.querySelector('b');
        const note = status.querySelector('span');
        if (title) title.textContent = on ? '监听中' : '待启动';
        if (note) note.textContent = on ? '设计板不采集麦克风' : '点击开始后请求麦克风权限';
      }
      el.textContent = on ? '停止' : '开始监听';
      const log = $('[data-morse-decoder-log]', root);
      if (log) {
        log.innerHTML = on
          ? '<span class="s9-note">正在监听…（设计板不接入麦克风，产品在此显示实时解码）</span>'
          : '<span class="s9-note">解码结果会显示在这里</span>';
      }
      const key = $('[data-morse-decoder-key]', root);
      if (key) key.dataset.on = on ? '1' : '0';
      break;
    }
    case 'morse-decoder-clear': {
      const log = $('[data-morse-decoder-log]', el.closest('[data-morse-decoder]'));
      if (log) log.innerHTML = '<span class="s9-note">解码结果会显示在这里</span>';
      break;
    }
    case 'morse-decoder-copy': {
      const log = $('[data-morse-decoder-log]', el.closest('[data-morse-decoder]'));
      const text = log ? log.textContent.trim() : '';
      if (!text || text === '解码结果会显示在这里' || text.startsWith('正在监听')) {
        S9.toast('没有可复制的解码内容');
        break;
      }
      S9.copy(text);
      break;
    }
    case 'ix-letter': {
      const k = el.dataset.k;
      $$('[data-act="ix-letter"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      $$('tbody tr[data-k]', $('#board')).forEach(tr => { tr.hidden = k !== 'all' && tr.dataset.k !== k; });
      break;
    }
    case 'ix-play': S9.toast(`试听 / 朗读 · ${el.dataset.v}`); break;
    case 'kn-tab': {
      $$('[data-act="kn-tab"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      const h = $('.s9-page .s9-h');
      if (h) h.textContent = `${el.dataset.k} / KNOWLEDGE`;
      break;
    }
    case 'ax-contest':
    case 'ax-layout': {
      const group = el.dataset.act;
      $$(`[data-act="${group}"]`).forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    case 'ax-save': S9.toast('已保存到本机 · 无需注册'); break;
    // ── 倒计时与提醒（/countdown）──────────────────────────────────
    // 设计板不写 localStorage：新增 / 删除只给回执，避免评审时以为自己改了本机数据。
    case 'cd-add':
    case 'cd-del': {
      const isAdd = el.dataset.act === 'cd-add';
      S9.toast(isAdd
        ? 'ADD · 标题 + 目标日期 + 时间 → 写入本机 countdowns（示意，未写入）'
        : `DEL · ${el.dataset.title || '条目'}（示意，未删除）`);
      break;
    }
    // ── 通知中心（/notifications）──────────────────────────────────
    // 设计板不写 localStorage、不发请求：权限 / 订阅 / 开关只改板内 DOM 与回执。
    case 'nt-toggle': {
      const on = el.dataset.on !== '1';
      el.dataset.on = on ? '1' : '0';
      el.setAttribute('aria-checked', String(on));
      const row = el.closest('.s9-nt-switch-row');
      if (row) {
        row.dataset.on = on ? '1' : '0';
        const state = row.querySelector('[data-nt-switch-state]');
        if (state) state.textContent = on ? '已开启' : '已关闭';
      }
      const all = $$('#board [data-nt-switch]');
      const count = all.filter((x) => x.dataset.on === '1').length;
      $$('#board [data-nt-switch-count]').forEach((x) => { x.textContent = String(count); });
      S9.toast(`${el.getAttribute('aria-label') || '开关'} · ${on ? '已开启' : '已关闭'}（示意，不写本机）`);
      break;
    }
    case 'nt-permission': {
      const lane = el.closest('[data-nt-lane="page"]');
      const pill = lane && lane.querySelector('[data-nt-perm-status]');
      if (pill) {
        pill.dataset.tone = 'granted';
        const label = pill.querySelector('b');
        if (label) label.textContent = '已授权';
      }
      const note = lane && lane.querySelector('[data-nt-perm-note]');
      if (note) note.textContent = '已授权 · 到期与过境提醒可在页面打开期间弹出。';
      el.disabled = true;
      el.hidden = true;
      S9.toast('请求权限 · 示意（产品调用 Notification.requestPermission()）');
      break;
    }
    case 'nt-subscribe':
    case 'nt-unsubscribe': {
      const subscribe = el.dataset.act === 'nt-subscribe';
      const lane = el.closest('[data-nt-lane="push"]');
      const pill = lane && lane.querySelector('[data-nt-push-status]');
      if (pill) {
        pill.dataset.tone = subscribe ? 'info' : 'muted';
        const label = pill.querySelector('b');
        if (label) label.textContent = subscribe ? '已订阅' : '未订阅';
      }
      const sub = lane && lane.querySelector('.s9-nt-sub-btn');
      const unsub = lane && lane.querySelector('.s9-nt-unsub-btn');
      if (sub) sub.disabled = subscribe;
      if (unsub) unsub.disabled = !subscribe;
      const feedback = lane && lane.querySelector('[data-nt-push-feedback]');
      const feedbackText = lane && lane.querySelector('[data-nt-push-feedback-text]');
      if (feedback) feedback.hidden = false;
      if (feedbackText) {
        feedbackText.textContent = subscribe
          ? '已订阅 · 示意（产品走 Service Worker + VAPID）'
          : '已退订 · 示意（产品清除本机订阅并上报）';
      }
      S9.toast(subscribe
        ? '订阅后台推送 · 示意（产品走 Service Worker + VAPID，写本机订阅记录）'
        : '退订 · 示意（产品会清除本机订阅并上报 /api/push/unsubscribe）');
      break;
    }
    // ── 数据备份（/backup）────────────────────────────────────────
    // 设计板不写 localStorage、不发请求：勾选 / 开关 / 动作只改板内 DOM 与回执。
    case 'bk-mod': {
      const next = el.dataset.state === 'on' ? 'off' : 'on';
      el.dataset.state = next;
      el.setAttribute('aria-checked', String(next === 'on'));
      el.removeAttribute('aria-invalid');
      const mods = $$('#board [data-act="bk-mod"]');
      const count = mods.filter(x => x.dataset.state === 'on').length;
      $$('#board [data-bk-mod-count]').forEach((x) => { x.textContent = `${count} / ${mods.length}`; });
      const exportBtn = $('#board [data-bk-export]');
      if (exportBtn) exportBtn.disabled = count === 0;
      if (count === 0) S9.toast('EXPORT · 全不选时按钮禁用：空的 JSON 恢复不出任何东西（示意）');
      break;
    }
    case 'bk-switch': {
      const on = el.dataset.on !== '1';
      const channel = el.dataset.channel === 'custom' ? 'custom' : 'account';
      const active = on ? channel : '';
      // 两条通道互斥：打开一个就把另一个关掉；同一通道的示意开关一起镜像。
      $$('#board [data-act="bk-switch"]').forEach((x) => {
        const state = active !== '' && x.dataset.channel === active;
        x.dataset.on = state ? '1' : '0';
        x.setAttribute('aria-checked', String(state));
      });
      const stamp = '已自动同步（2026-12-14 09:12）';
      const accountLine = $('#board [data-bk-status="account"]');
      const customLine = $('#board [data-bk-status="custom"]');
      if (accountLine) {
        accountLine.textContent = active === 'account' ? stamp : '手动同步 · 自动关';
        accountLine.dataset.tone = active === 'account' ? 'ok' : 'muted';
      }
      if (customLine) {
        customLine.textContent = active === 'custom'
          ? stamp
          : active === 'account' ? '手动同步 · 自动关（现由在线账号自动同步占用）' : '手动同步 · 自动关';
        customLine.dataset.tone = active === 'custom' ? 'ok' : 'muted';
      }
      const customPill = $('#board [data-bk-custom-pill] b');
      if (customPill) customPill.textContent = active === 'custom' ? '已配置 · 自动开' : '已配置 · 自动关';
      S9.toast(`自动同步 · ${channel === 'custom' ? '自定义远端' : '在线账号'} · ${on ? '已开（另一条自动关掉）' : '已关'} · 示意`);
      break;
    }
    case 'bk-export': {
      const count = $$('#board [data-act="bk-mod"]').filter(x => x.dataset.state === 'on').length;
      S9.toast(`EXPORT · ${count} 个模块 → 生成一份 JSON（示意，未下载）`);
      break;
    }
    case 'bk-import':
    case 'bk-merge': {
      const merge = el.dataset.act === 'bk-merge';
      S9.toast(merge
        ? 'IMPORT · 选择 .json → 合并两边（示意，未写入）'
        : 'IMPORT · 选择 .json → 覆盖同名数据（示意，未写入）');
      break;
    }
    case 'bk-sync': {
      const map = {
        overwrite: '恢复（覆盖）· 先弹危险确认',
        merge: '恢复（合并）· 尽量保留两边',
        push: '写入完整快照',
      };
      S9.toast(`${el.dataset.channel === 'custom' ? '自定义远端' : '在线账号'} · ${map[el.dataset.do] || '同步动作'} · 示意（未发请求）`);
      break;
    }
    case 'bk-account': {
      const map = {
        logout: '退出登录 · 本机数据不动',
        password: '修改口令 · 其他设备会失效',
        delete: '注销账号 · 再输一次口令；本机数据不动',
      };
      S9.toast(`${map[el.dataset.do] || '账号动作'} · 示意`);
      break;
    }
    case 'mobile-search': {
      if (S9.embed) break;
      S9.state.mobile = 1;
      S9.state.mobileWidth = S9.clampViewportWidth(S9.state.mobileWidth);
      S9.render();
      S9.openGlobalSearch();
      S9.toast('移动端 · 屏内全站搜索');
      break;
    }
    case 'dlg-pick': {
      if (el.dataset.detail === '1') {
        const box = $('#command-detail') || $('#site-search-detail') || $('#mobile-search-detail') || $('.s9-dlg-detail');
        if (box) {
          box.hidden = false;
          box.innerHTML = `<b>${escText(el.dataset.title)}</b> · ${escText(el.dataset.snip)}<br>落点 <span class="s9-mono">${escText(el.dataset.href)}</span> · 短对照表就地展开，不跳整页以保留命中上下文`;
        }
        $$('.s9-cmd-row').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
        return;
      }
      const board = el.dataset.board;
      S9.closeAll();
      if (board) S9.setBoard(board);
      break;
    }
    case 'dock-nav': {
      const board = el.dataset.board;
      if (board === 'palette') {
        // dock 的「更多」与顶栏「更多」同一个面板：手机上是屏内全站路由 Sheet，
        // 不再退化成只演示 8 条结果的屏内搜索框。
        S9.moreToggle(el);
        return;
      }
      if (!board) break;
      S9.setBoard(board);
      S9.toast(`DOCK · ${el.dataset.name}`);
      break;
    }
    case 'frame-more-close': S9.pkCloseAll(); break;
    case 'mt-play': {
      const demo = $('[data-mt-demo]');
      if (!demo) break;
      const states = ['default', 'hover', 'active', 'focus', 'selected', 'expanded', 'disabled', 'default'];
      const tokens = ['120 / 180 / 320ms', '120ms · HOVER', '120ms · ACTIVE', '180ms · FOCUS', '180ms · SELECTED', '320ms · EXPANDED', '180ms · DISABLED', '120 / 180 / 320ms'];
      clearInterval(S9.mtTimer);
      let i = 0;
      S9.mtTimer = setInterval(() => {
        if (!demo.isConnected) { clearInterval(S9.mtTimer); return; }
        demo.dataset.state = states[i];
        const label = $('[data-mt-label]');
        const token = $('[data-mt-token]');
        if (label) label.textContent = states[i].toUpperCase();
        if (token) token.textContent = tokens[i];
        i += 1;
        if (i >= states.length) clearInterval(S9.mtTimer);
      }, S9.motion.feedback);
      break;
    }
    // 工具页：分组索引与 C1 图联动
    case 'tool-group': {
      const k = el.textContent.trim();
      $$('[data-act="tool-group"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      const box = $('#board .s9-tbl');
      if (box) Array.from(box.querySelectorAll('tbody tr')).forEach(tr => {
        tr.hidden = k !== '全部' && tr.children[0].textContent.trim() !== k;
      });
      break;
    }
    // 小工具 / 计算台：选工位、分组筛选、窄屏目录、清空过滤。
    case 'tb-pick': {
      const jump = el.dataset.jump === '1';
      S9.state.tbTool = el.dataset.id;
      S9.state.tbCat = 0;
      S9.render();
      if (S9.tbApplyFilter) S9.tbApplyFilter();
      if (jump) {
        requestAnimationFrame(() => {
          const bench = $('.s9-tb-bench');
          if (bench) bench.scrollIntoView({ block: 'start', behavior: 'smooth' });
        });
      }
      break;
    }
    case 'tb-group': {
      S9.state.tbGroup = el.dataset.g || 'all';
      if (S9.state.tbGroup !== 'all') {
        const group = S9.TOOL_GROUPS_DECK.find((x) => x.id === S9.state.tbGroup);
        if (group && !group.tools.includes(S9.state.tbTool)) S9.state.tbTool = group.tools[0];
      }
      S9.render();
      if (S9.tbApplyFilter) S9.tbApplyFilter();
      break;
    }
    case 'tb-cat': {
      S9.state.tbCat = S9.state.tbCat ? 0 : 1;
      const page = $('.s9-tb-page');
      if (page) page.dataset.cat = S9.state.tbCat ? '1' : '0';
      el.setAttribute('aria-expanded', String(!!S9.state.tbCat));
      break;
    }
    case 'tb-map': {
      S9.state.tbMap = S9.state.tbMap ? 0 : 1;
      const page = $('.s9-tb-page');
      if (page) page.dataset.map = S9.state.tbMap ? '1' : '0';
      el.setAttribute('aria-expanded', String(!!S9.state.tbMap));
      el.textContent = `${S9.state.tbMap ? '收起' : '展开'}工位全图 · ${Object.keys(S9.TOOL_DECK).length}`;
      break;
    }
    case 'tb-clear': {
      S9.state.tbQuery = '';
      S9.state.tbGroup = 'all';
      const input = $('#tb-q');
      if (input) input.value = '';
      if (S9.tbApplyFilter) S9.tbApplyFilter();
      break;
    }
    case 'tool-chart': {
      S9.state.toolChart = el.dataset.kind;
      $$('[data-act="tool-chart"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      const host = $('#tool-chart-host');
      if (host) host.innerHTML = F.toolChart(S9.state.toolChart, S9.state.freq);
      break;
    }
    case 'tool-param': {
      S9.state.freq = clamp(S9.state.freq + Number(el.dataset.d) * .2, 1.8, 28);
      const host = $('#tool-chart-host');
      if (host) host.innerHTML = F.toolChart(S9.state.toolChart, S9.state.freq);
      const note = $('#tool-chart-readout');
      if (note) note.textContent = `f = ${S9.state.freq.toFixed(3)} MHz · Γ = 0.173 · 改参数图上的点会动`;
      const field = $('#tc-f');
      if (field) field.value = S9.state.freq.toFixed(3);
      break;
    }
    // 工作台：图类型 / 参数 / 页内锚点
    case 'wb-chart': {
      S9.state.wbChart = el.dataset.kind;
      $$('[data-act="wb-chart"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      const host = $('#wb-chart-host');
      if (host) host.innerHTML = F.workbenchChart(S9.state.wbChart, S9.state.freq);
      break;
    }
    case 'wb-param': {
      S9.state.freq = clamp(S9.state.freq + Number(el.dataset.d) * .2, 1.8, 28);
      const host = $('#wb-chart-host');
      if (host) host.innerHTML = F.workbenchChart(S9.state.wbChart, S9.state.freq);
      const note = $('#wb-readout');
      if (note) note.textContent = `f = ${S9.state.freq.toFixed(3)} MHz · 图 / 表 / 结果同源更新`;
      const field = $('#wb-f');
      if (field) field.value = S9.state.freq.toFixed(3);
      break;
    }
    case 'wb-anchor': {
      $$('[data-act="wb-anchor"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      break;
    }
    // 全站静态数据搜索：数据源切换 + 一键试搜
    case 'search-src': {
      const src = el.textContent.trim();
      S9.state.searchSrc = src;
      $$('[data-act="search-src"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      const q = $('#site-search-input');
      if (q) q.value = '';
      const demo = $('#site-search-results');
      if (demo) demo.innerHTML = S9.searchRows('', 8, src);
      const detail = $('#site-search-detail');
      if (detail) detail.hidden = true;
      const phone = $('#mobile-search-results');
      if (phone) phone.innerHTML = S9.searchRows('', 8, src);
      break;
    }
    case 'site-search': {
      S9.state.searchSrc = '全部';
      const chips = $$('[data-act="search-src"]');
      chips.forEach((x, i) => { x.dataset.on = i === 0 ? '1' : '0'; });
      const input = $('#site-search-input');
      if (input) { input.value = 'QRM'; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); }
      break;
    }
    // 错题本：图表全部有字段，点一下就地筛列表
    case 'due-pick': {
      const d = Number(el.dataset.day);
      S9.state.dueDay = S9.state.dueDay === d ? -1 : d;
      $$('[data-act="due-pick"]').forEach(x => {
        x.dataset.on = Number(x.dataset.day) === S9.state.dueDay ? '1' : '0';
      });
      S9.applyMistakeFilter();
      break;
    }
    case 'cat-pick': {
      const cat = el.dataset.cat;
      S9.state.mistakeCat = S9.state.mistakeCat === cat ? '全部' : cat;
      $$('[data-act="cat-pick"]').forEach(x => {
        const on = x.dataset.cat === S9.state.mistakeCat
          || (S9.state.mistakeCat === '全部' && x.dataset.cat === '全部');
        x.dataset.on = on ? '1' : '0';
      });
      S9.applyMistakeFilter();
      break;
    }
    case 'due-only': {
      S9.state.dueOnly = !S9.state.dueOnly;
      el.dataset.on = S9.state.dueOnly ? '1' : '0';
      el.setAttribute('aria-checked', String(S9.state.dueOnly));
      S9.applyMistakeFilter();
      break;
    }
    case 'heat-pick': {
      $$('[data-act="heat-pick"]').forEach(x => { x.dataset.pick = x === el ? '1' : '0'; });
      S9.toast(`${el.dataset.domain} / ${el.dataset.topic} · ${el.dataset.n} 题`);
      break;
    }
    // 考试速查：分区矩阵一格 = 地图上的一个分区（产品页按省着色，点省即选中该区）。
    case 'ref-area': {
      $$('[data-act="ref-area"]').forEach(x => { x.dataset.pick = x === el ? '1' : '0'; });
      S9.toast(`分区 ${el.dataset.area} 区 · ${el.dataset.regions}`);
      break;
    }
    case 'row-pick': {
      $$('#board tr[data-mistake-row]').forEach(x => { x.dataset.pick = x === el ? '1' : '0'; });
      S9.toast(`LOCK · ${el.dataset.pcode}`);
      break;
    }
    // 收藏集：分组筛选 / 分组删除 / 笔记展开 / 取消收藏都只改就地状态，不重挂载整板。
    case 'bm-filter': {
      $$('[data-act="bm-filter"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      bmRender();
      break;
    }
    case 'bm-del-group': {
      // 删除键是 chip 的内嵌 ×：通用带 close 的 chip（tag=div，避免按钮套按钮），
      // 组名从 chip 自己的 data-g 读，删除即整枚 chip 消失。
      const chip = el.closest('.s9-chip');
      const g = chip ? chip.dataset.g : el.dataset.g;
      if (chip && chip.dataset.on === '1') {
        const all = $('#board [data-act="bm-filter"][data-g="all"]');
        if (all) all.click();
      }
      if (chip) chip.remove();
      S9.toast(`分组「${g}」已删除 · 成员回到未分组（演示）`);
      break;
    }
    // 题目卡折叠块（知识考点 / 笔记）：收藏集与题库浏览共用，就地切换不重挂整板。
    case 'fold-toggle': {
      const block = $(`#${el.dataset.target}`);
      if (block) {
        block.hidden = !block.hidden;
        el.dataset.expanded = String(!block.hidden);
        el.setAttribute('aria-expanded', String(!block.hidden));
      }
      break;
    }
    case 'bm-unbook': {
      // 时长只取 token：退场用 --dur，卸载延迟由 S9.presence 承担。
      const card = el.closest('[data-bm-row]');
      if (card) {
        S9.presence.close(card, () => { card.remove(); bmRender(); });
        S9.toast('已移出收藏 · 列表就地更新（演示）');
      }
      break;
    }
    case 'mst-remove': {
      // 错题本移出：与收藏集同一套退场口径，连对达标 / 手动移出都走这里。
      const card = el.closest('[data-mst-row]');
      if (card) {
        S9.presence.close(card, () => card.remove());
        S9.toast('已移出错题本 · 连对达标或手动移出（演示）');
      }
      break;
    }
    // 题库浏览分类筛选一层：全部 + 各分类带题数，点分类就地过滤题目卡。
    case 'browse-cat': {
      $$('[data-act="browse-cat"]').forEach(x => { x.dataset.on = x === el ? '1' : '0'; });
      S9.applyBrowseFilter();
      break;
    }
    case 'bm-load': {
      $$('#board [data-bm-row][data-extra="1"]').forEach(x => { x.dataset.loaded = '1'; });
      el.hidden = true;
      bmRender();
      break;
    }
    // ── CQ / ITU 分区台 ─────────────────────────────────────────────
    // 制式切换：有定位实体就跟着它换到另一套分区；没有定位时清掉选中，
    // 因为 CQ 25 与 ITU 25 并不是同一个地理带，沿用号码会读出一个无关分区。
    case 'zone-mode': {
      const root = el.closest('[data-zone-root]');
      if (!root) break;
      const next = el.dataset.mode === 'itu' ? 'itu' : 'cq';
      if (root.dataset.zoneMode === next) break;
      root.dataset.zoneMode = next;
      const hit = S9.ZONE_BY_DXCC.get(Number(root.dataset.zoneHit) || 0);
      root.dataset.zoneSelected = hit ? String(next === 'cq' ? hit.cq : hit.itu) : '';
      S9.zoneDraw(root);
      break;
    }
    // 标尺选分区：定位实体不在新分区里就解除高亮，避免「读数说 24，地图还亮着日本」。
    case 'zone-select': {
      const root = el.closest('[data-zone-root]');
      if (!root) break;
      const zone = Number(el.dataset.zone);
      if (!zone) break;
      const mode = root.dataset.zoneMode === 'itu' ? 'itu' : 'cq';
      const hit = S9.ZONE_BY_DXCC.get(Number(root.dataset.zoneHit) || 0);
      if (hit && (mode === 'cq' ? hit.cq : hit.itu) !== zone) {
        // 旧定位已经不在新分区里：撤掉金标，并把视图拉回全图，避免新分区在屏外。
        root.dataset.zoneHit = '';
        root.dataset.zoneView = '0 0 720 360';
        const svg = $('[data-zone-svg]', root);
        if (svg) svg.setAttribute('viewBox', '0 0 720 360');
      }
      root.dataset.zoneSelected = String(zone);
      S9.zoneDraw(root);
      break;
    }
    // 分区构成里的实体行：点一下就在地图上标出它，并把视图居中。
    case 'zone-entity': {
      const root = el.closest('[data-zone-root]');
      if (!root) break;
      const ent = S9.ZONE_BY_DXCC.get(Number(el.dataset.dxcc) || 0);
      if (!ent) break;
      const mode = root.dataset.zoneMode === 'itu' ? 'itu' : 'cq';
      root.dataset.zoneHit = String(ent.dxcc);
      root.dataset.zoneSelected = String(mode === 'cq' ? ent.cq : ent.itu);
      S9.zoneDraw(root, { focus: true });
      break;
    }
    // 地图上的色块 / 中心点：和产品一样，选中该实体所在的分区。
    case 'zone-pick': {
      const root = el.closest('[data-zone-root]');
      if (!root) break;
      if (root.__suppressClick) { root.__suppressClick = false; break; }
      const ent = S9.ZONE_BY_DXCC.get(Number(el.dataset.dxcc) || 0);
      if (!ent) break;
      const mode = root.dataset.zoneMode === 'itu' ? 'itu' : 'cq';
      root.dataset.zoneHit = String(ent.dxcc);
      root.dataset.zoneSelected = String(mode === 'cq' ? ent.cq : ent.itu);
      S9.zoneDraw(root);
      break;
    }
    // 呼号 / 实体名定位：错误留在输入框下方，不用 Toast 顶掉；成功则居中并高亮。
    case 'zone-locate': {
      const root = el.closest('[data-zone-root]');
      if (!root) break;
      const input = $('[data-zone-q]', root);
      const raw = input ? input.value.trim() : '';
      const error = $('[data-zone-error]', root);
      const ent = S9.zoneMatch(raw);
      if (!raw || !ent) {
        if (input) input.setAttribute('aria-invalid', 'true');
        if (error) {
          error.hidden = false;
          error.textContent = raw ? `未找到「${raw}」· 试试呼号或中文实体名` : '先输入呼号或实体名';
        }
        // 上一次定位不能冒充这一次的结果：撤掉金色标记与「已定位」徽标，保留已选分区。
        root.dataset.zoneHit = '';
        S9.zoneDraw(root);
        break;
      }
      if (input) input.removeAttribute('aria-invalid');
      if (error) { error.hidden = true; error.textContent = ''; }
      const mode = root.dataset.zoneMode === 'itu' ? 'itu' : 'cq';
      root.dataset.zoneHit = String(ent.dxcc);
      root.dataset.zoneSelected = String(mode === 'cq' ? ent.cq : ent.itu);
      S9.zoneDraw(root, { focus: true });
      break;
    }
    // 清除：输入、错误、定位、选中与视图一起回到首屏状态。
    case 'zone-clear': {
      const root = el.closest('[data-zone-root]');
      if (!root) break;
      const input = $('[data-zone-q]', root);
      if (input) { input.value = ''; input.removeAttribute('aria-invalid'); }
      const error = $('[data-zone-error]', root);
      if (error) { error.hidden = true; error.textContent = ''; }
      root.dataset.zoneHit = '';
      root.dataset.zoneSelected = '';
      root.dataset.zoneView = '0 0 720 360';
      const svg = $('[data-zone-svg]', root);
      if (svg) svg.setAttribute('viewBox', '0 0 720 360');
      S9.zoneDraw(root);
      break;
    }
    case 'zone-zoom': {
      const root = el.closest('[data-zone-root]');
      if (root) S9.zoneZoom(root, el.dataset.dir || 'in');
      break;
    }
    // ── 灰线地图（/grayline）────────────────────────────────────────
    // 时刻偏移（5 个预设）与地图缩放三键：只改板内预览状态，不写 URL、不落盘。
    case 'gl-preset': S9.glSetOffset(Number(el.dataset.offset) || 0); break;
    case 'gl-zoom': S9.glZoom(el.dataset.dir || 'in'); break;
    // 传播预测：矩阵选格与「跳到最佳时刻」，读数由 S9.mufSel 现算。
    case 'muf-pick': S9.mufPick(el.dataset.band, Number(el.dataset.hour)); break;
    case 'muf-best': S9.mufPick(S9.mufSel.band, S9.MUF_SAMPLE.bestHour); break;
    // SOTA / POTA 地图：沿用 MapView 的三档缩放，重置回整张世界地图。
    case 'ppm-zoom': {
      const root = el.closest('[data-ppm-root]');
      if (root) S9.ppmZoom(root, el.dataset.dir || 'in');
      break;
    }
    // ── 网格台（/grid-map）──────────────────────────────────────────
    // 查询：输入即读数；只有「定位」（Enter / 按钮）才把视图居中，避免逐字输入时地图乱跳。
    case 'gm-query': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      S9.gmQueryDraw(root);
      if (el.dataset.focus === '1' && root.dataset.gmQuery) {
        const lat = Number(root.dataset.gmQueryLat);
        const lon = Number(root.dataset.gmQueryLon);
        const [px, py] = S9.gmProject(lon, lat);
        const w = 90;
        const h = 45;
        const nx = Math.min(Math.max(0, px - w / 2), 720 - w);
        const ny = Math.min(Math.max(0, py - h / 2), 360 - h);
        const svg = $('[data-gm-svg]', root);
        if (svg) S9.gmApplyView(root, svg, nx, ny, w, h);
      }
      S9.gmDraw(root);
      break;
    }
    // 点 field / square：选中读数栏与地图轮廓一起更新，不重建地图底图。
    case 'gm-field': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      if (root.__gmSuppressClick) { root.__gmSuppressClick = false; break; }
      root.dataset.gmSelType = 'field';
      root.dataset.gmSel = el.dataset.key || '';
      S9.gmDraw(root);
      break;
    }
    case 'gm-square': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      if (root.__gmSuppressClick) { root.__gmSuppressClick = false; break; }
      root.dataset.gmSelType = 'square';
      root.dataset.gmSel = el.dataset.key || '';
      S9.gmDraw(root);
      break;
    }
    case 'gm-close-sel': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      root.dataset.gmSelType = '';
      root.dataset.gmSel = '';
      S9.gmDraw(root);
      break;
    }
    // 邻近未通联：选中该 square 并把视图居中，仍是 90° 宽（与产品 focus 同档）。
    case 'gm-nearby': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      const key = el.dataset.key || '';
      const idx = key.split('-').map(Number);
      if (idx.length !== 2 || idx.some((n) => !Number.isFinite(n))) break;
      root.dataset.gmSelType = 'square';
      root.dataset.gmSel = key;
      const [lat, lon] = S9.gmSquareCenter(idx);
      const [px, py] = S9.gmProject(lon, lat);
      const w = 90;
      const h = 45;
      const svg = $('[data-gm-svg]', root);
      if (svg) {
        const nx = Math.min(Math.max(0, px - w / 2), 720 - w);
        const ny = Math.min(Math.max(0, py - h / 2), 360 - h);
        S9.gmApplyView(root, svg, nx, ny, w, h);
      }
      S9.gmDraw(root);
      break;
    }
    case 'gm-layer': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      const key = el.dataset.stateKey;
      if (!key) break;
      root.dataset[key] = root.dataset[key] === '1' ? '0' : '1';
      S9.gmDraw(root);
      break;
    }
    case 'gm-zoom': {
      const root = el.closest('[data-gm-root]');
      if (root) S9.gmZoom(root, el.dataset.dir || 'in');
      break;
    }
    case 'gm-point-clear': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      root.dataset.gmPointLat = '';
      root.dataset.gmPointLon = '';
      S9.gmPointDraw(root);
      break;
    }
    // 导出 / 复制是用户动作现场生成的结果；设计板只给回执，不下载、不写存档。
    case 'gm-export': {
      S9.toast('已导出 grid-map.svg（设计板演示，不产生文件）');
      break;
    }
    case 'gm-copy': {
      const root = el.closest('[data-gm-root]');
      if (!root) break;
      const d = S9.gmDerive(root);
      const bandCount = new Map();
      const modeCount = new Map();
      d.rows.forEach((e) => {
        bandCount.set(e.band, (bandCount.get(e.band) || 0) + 1);
        modeCount.set(e.mode, (modeCount.get(e.mode) || 0) + 1);
      });
      const bands = [...bandCount.entries()].sort((a, b) => b[1] - a[1]).map(([b, n]) => `${b}×${n}`).join(' · ');
      const modes = [...modeCount.entries()].sort((a, b) => b[1] - a[1]).map(([m, n]) => `${m}×${n}`).join(' · ');
      const text = `网格地图 · ${d.rows.length} 条 QSO · ${d.fields.size} field · ${d.squares.size} square · ${d.gridCount} 网格 · ${d.dxccCount} DXCC · ${d.confirmed} QSL 已确认 · 波段 ${bands || '—'} · 模式 ${modes || '—'}`;
      S9.copy(text, { preview: 42 });
      break;
    }
    // ── DXCC 奖状台（/dxcc-map）──────────────────────────────────
    // 波段切换：三态与读数只重算，不重建地图；详情仍按全部波段统计（与产品一致）。
    case 'dxcc-band': {
      const root = el.closest('[data-dxcc-root]');
      if (!root) break;
      root.dataset.dxccBand = el.dataset.band || '';
      S9.dxccDraw(root);
      break;
    }
    // 点实体：选中并更新右侧读数；拖拽后的 click 已被 root.__suppressClick 抑制。
    case 'dxcc-pick': {
      const root = el.closest('[data-dxcc-root]');
      if (!root) break;
      if (root.__suppressClick) { root.__suppressClick = false; break; }
      const id = Number(el.dataset.dxcc) || 0;
      if (id) S9.dxccSelect(root, id);
      break;
    }
    case 'dxcc-close': {
      const root = el.closest('[data-dxcc-root]');
      if (!root) break;
      root.dataset.dxccSelected = '';
      S9.dxccDraw(root);
      break;
    }
    case 'dxcc-zoom': {
      const root = el.closest('[data-dxcc-root]');
      if (root) S9.dxccZoom(root, el.dataset.dir || 'in');
      break;
    }
    // 在日志中查看：产品跳 /log?q=实体名；设计板只给回执，不离开当前板。
    case 'dxcc-open-log': {
      const ent = S9.ZONE_BY_DXCC.get(Number(el.dataset.dxcc) || 0);
      const name = ent ? ent.name : '实体';
      S9.toast(`LOCAL LOG · /log?q=${name}（产品跳日志并按实体过滤）`);
      break;
    }
    // ── 话音通联（/voice-qso）────────────────────────────────────
    // 板内只演示三件事：脚本语言、常驻条的三档呈现、七项自评的回写。
    // 七项在 02 台账与常驻条七格里是同一状态，点任一处两处一起变。
    // 都不碰计时、录音与剧本本身，产品行为与文案保持原样。
    case 'vq-lang': {
      const lang = el.dataset.lang === 'en' ? 'en' : 'zh';
      $$('#board [data-act="vq-lang"]').forEach((x) => {
        const on = x === el;
        x.dataset.on = on ? '1' : '0';
        x.setAttribute('aria-pressed', String(on));
      });
      $$('#board [data-vq-script]').forEach((x) => { x.hidden = x.dataset.vqScript !== lang; });
      $$('#board [data-vq-tts]').forEach((x) => {
        x.textContent = lang === 'zh' ? 'TTS · zh-CN' : 'TTS · en-US';
      });
      break;
    }
    case 'vq-phase': {
      const phase = ['idle', 'run', 'ended'].includes(el.dataset.phase) ? el.dataset.phase : 'ended';
      const panel = $('#board .s9-vq-deck');
      if (panel) panel.dataset.vqMode = phase;
      $$('#board [data-act="vq-phase"]').forEach((x) => {
        const on = x.dataset.phase === phase;
        x.dataset.on = on ? '1' : '0';
        x.setAttribute('aria-pressed', String(on));
      });
      break;
    }
    case 'vq-item': {
      const next = el.dataset.state !== 'on';
      const idx = el.dataset.vqIndex;
      const nodes = idx === undefined ? [el] : $$(`#board [data-vq-index="${idx}"]`);
      nodes.forEach((x) => {
        x.dataset.state = next ? 'on' : 'off';
        x.setAttribute('aria-checked', String(next));
      });
      S9.vqSync();
      break;
    }
    // 设计板动效重播：克隆带 data-anim-play 的节点，让 CSS animation 从头开始。
    // 这些节点没有事件监听，替换不会丢交互；SVG path 与 HTML 元素都适用。
    case 'anim-replay': {
      const root = el.closest('[data-anim-root]');
      if (!root) break;
      root.querySelectorAll('[data-anim-play]').forEach((node) => {
        node.replaceWith(node.cloneNode(true));
      });
      break;
    }
    // 打印版：来源 / 题库 / 答案位置 / 解析都只改板内状态；打印只回执，不调起对话框。
    case 'prt-source': {
      S9.prtState.source = el.dataset.prtSource || 'mistakes';
      S9.prtState.demo = 'custom';
      S9.prtSync();
      break;
    }
    case 'prt-bank': {
      S9.prtState.bank = el.dataset.prtBank || 'all';
      S9.prtState.demo = 'custom';
      S9.prtSync();
      break;
    }
    case 'prt-answer': {
      S9.prtState.answers = el.dataset.prtAnswer || 'end';
      S9.prtState.demo = 'custom';
      S9.prtSync();
      break;
    }
    case 'prt-explain': {
      if (el.disabled) break;
      S9.prtState.explain = !S9.prtState.explain;
      S9.prtState.demo = 'custom';
      S9.prtSync();
      break;
    }
    case 'prt-demo': S9.prtApplyDemo(el.dataset.prtDemo || 'normal'); break;
    case 'prt-print': {
      const q = S9.prtDerive();
      S9.toast(q.items.length
        ? `打印 / 存为 PDF · ${q.items.length} 题 · A4 · 实际大小 100%（板内不调起打印）`
        : '没有可打印的题目');
      break;
    }
    case 'prt-jump-section': {
      ev.preventDefault();
      S9.prtJumpSection(el.dataset.target || 'prt-job');
      break;
    }
    default: break;
  }
};
