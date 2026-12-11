/* S9 CONSOLE · s9/src/runtime/actions.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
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
S9.onAction = (act, el, ev) => {
  const s = S9.state;
  switch (act) {
    case 'go': S9.setBoard(el.dataset.board); break;
    case 'copy': {
      el.dataset.state = 'done';
      const mark = el.querySelector('svg');
      if (mark) mark.innerHTML = `<path d="${ICON_PATHS.check}"></path>`;
      S9.toast(`已复制 · ${el.dataset.value || ''}`);
      window.setTimeout(() => {
        el.dataset.state = 'idle';
        if (mark) mark.innerHTML = `<path d="${ICON_PATHS.copy}"></path>`;
      }, S9.motion.toastDwell);
      break;
    }
    case 'scan': S9.scan(); break;
    case 'grid': s.grid = s.grid ? 0 : 1; S9.syncChrome(); if (s.drawerOpen) S9.openDrawer(); break;
    case 'mobile-view': {
      s.mobile = s.mobile ? 0 : 1;
      S9.render();
      S9.toast(s.mobile ? `移动端预览 · ${s.mobileWidth}px · 换板后保持` : '已回到桌面视图');
      break;
    }
    case 'mobile-width': {
      s.mobileWidth = Number(el.dataset.w);
      s.mobile = 1;
      S9.render();
      S9.toast(`移动端视口 · ${s.mobileWidth}px`);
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
    case 'print': S9.printAll(); break;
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
    case 'filter': s.filter = !s.filter; S9.render(); S9.toast(s.filter ? 'FILTER ON · 噪尖压低、队列重排' : 'FILTER OFF · 原始噪声'); break;
    case 'no-signal': s.noSignal = !s.noSignal; S9.render(); break;
    case 'run': s.run = !s.run; S9.render(); S9.toast(s.run ? 'RUN · 扫描线 560ms · TX 灯亮' : 'STOP · 读数冻结 · 灯转蓝'); break;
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
    case 'mobile-search': {
      S9.state.mobile = 1;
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
    default: break;
  }
};
