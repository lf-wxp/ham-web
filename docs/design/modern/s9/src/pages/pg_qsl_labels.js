/* S9 CONSOLE · s9/src/pages/pg_qsl_labels.js · QSL 标签打印（/qsl-labels）页面级板
   功能基线：crates/app/src/pages/qsl_labels/{qsl_labels_page.rs, label_view.rs}
   ——页头标题 / 副标题；通联范围（未寄出 / 全部）；起始日期；5 种标签纸版式；
   跳过前 N 张；按呼号合并 / 拆张 / 分页；QSL 寄出方式（卡片局 / 直寄）；
   「标记为已寄出（N）」+ 确认；打印（浏览器 window.print + @page）；本台呼号告警；
   空态两句；页尾无自测 / 相关主题（路由未登记）。
   数据基线：crates/core/src/qsl_labels.rs（LAYOUTS / layout / build / paginate）、
   qsl_status.rs（QslVia / mark_sent）、logbook（localStorage + IndexedDB）、station-book。
   版面：页头（RUN 微样张）→ 索引 → 01 出片单 + 02 版式 → 03 拼版台（纸张 / 空位 / 跳位）
        → 04 寄出登记 → 05 标签索引 → 06 页尾（0 块）→ 版式状态 / 数据契约 / 族级参考。
   板内日志是读法样本；产品读本机 logbook，唯一写入是 QSL_SENT / QSL_SENT_VIA，
   不写 URL、不发请求；标签内容是印刷内容，英文固定不译。 */

/* crates/core/src/qsl_labels.rs · LAYOUTS（5 种，顺序与字段照录；尺寸单位 mm） */
S9.QL_LAYOUTS = [
  { id: 'L7163', name: 'Avery L7163', paper: 'A4', pw: 210, ph: 297, cols: 2, rows: 7, w: 99.1, h: 38.1, top: 15.15, left: 4.65, cg: 2.5, rg: 0, per: 4 },
  { id: 'L7160', name: 'Avery L7160', paper: 'A4', pw: 210, ph: 297, cols: 3, rows: 7, w: 63.5, h: 38.1, top: 15.15, left: 7.25, cg: 2.5, rg: 0, per: 4 },
  { id: 'L7159', name: 'Avery L7159', paper: 'A4', pw: 210, ph: 297, cols: 3, rows: 8, w: 63.5, h: 33.9, top: 12.9, left: 7.25, cg: 2.5, rg: 0, per: 3 },
  { id: '5160', name: 'Avery 5160', paper: 'Letter', pw: 215.9, ph: 279.4, cols: 3, rows: 10, w: 66.675, h: 25.4, top: 12.7, left: 4.7625, cg: 3.175, rg: 0, per: 2 },
  { id: '5163', name: 'Avery 5163', paper: 'Letter', pw: 215.9, ph: 279.4, cols: 2, rows: 5, w: 101.6, h: 50.8, top: 12.7, left: 3.96875, cg: 4.7625, rg: 0, per: 6 },
];

/* 板内日志样本：12 条通联 / 6 个呼号；W1AW 5 条（默认版式拆 2 张），后 3 条已寄出。
   产品读 logbook；这里的日期、呼号与 RST 只作读法演示，不是预置数据。 */
S9.QL_QSO = [
  { id: 1, date: '2026-11-02', time: '08:12', freq: '14.024', band: '20m', mode: 'CW', call: 'JA1AA', rst: '599', rstSent: '599', sent: false, via: '' },
  { id: 2, date: '2026-11-02', time: '09:40', freq: '14.074', band: '20m', mode: 'FT8', call: 'W1AW', rst: '-12', rstSent: '-08', sent: false, via: '' },
  { id: 3, date: '2026-11-03', time: '01:05', freq: '7.030', band: '40m', mode: 'CW', call: 'W1AW', rst: '599', rstSent: '599', sent: false, via: '' },
  { id: 4, date: '2026-11-03', time: '02:20', freq: '21.074', band: '15m', mode: 'FT8', call: 'W1AW', rst: '-14', rstSent: '-10', sent: false, via: '' },
  { id: 5, date: '2026-11-04', time: '03:30', freq: '18.100', band: '17m', mode: 'FT8', call: 'W1AW', rst: '-16', rstSent: '-12', sent: false, via: '' },
  { id: 6, date: '2026-11-04', time: '04:10', freq: '24.915', band: '12m', mode: 'CW', call: 'W1AW', rst: '569', rstSent: '579', sent: false, via: '' },
  { id: 7, date: '2026-11-05', time: '22:05', freq: '3.573', band: '80m', mode: 'FT8', call: 'DL1ABC', rst: '-09', rstSent: '-05', sent: false, via: '' },
  { id: 8, date: '2026-11-06', time: '00:30', freq: '10.136', band: '30m', mode: 'WSPR', call: 'DL1ABC', rst: '-22', rstSent: '-20', sent: false, via: '' },
  { id: 9, date: '2026-11-06', time: '05:00', freq: '28.500', band: '10m', mode: 'SSB', call: 'VK2XYZ', rst: '57', rstSent: '58', sent: false, via: '' },
  { id: 10, date: '2026-11-07', time: '06:00', freq: '14.010', band: '20m', mode: 'CW', call: 'ZS6AA', rst: '599', rstSent: '599', sent: true, via: 'Bureau' },
  { id: 11, date: '2026-11-07', time: '07:00', freq: '7.020', band: '40m', mode: 'CW', call: 'PY2BB', rst: '559', rstSent: '579', sent: true, via: 'Direct' },
  { id: 12, date: '2026-11-08', time: '08:00', freq: '21.300', band: '15m', mode: 'SSB', call: 'PY2BB', rst: '55', rstSent: '57', sent: true, via: 'Direct' },
];

S9.QL_STATION = 'BG4ABC';

/* 板内状态：范围 / 起始日期 / 版式 / 跳位 / 寄出方式 / 板内已标记 / 状态演示。
   demo 只服务设计板的状态评审（normal / nocall / empty / allsent / filtered），产品没有。 */
S9.qlState = S9.qlState || {
  scope: 'unsent',
  since: '',
  layout: 'L7163',
  skip: 0,
  via: 'Bureau',
  marked: {},
  confirm: false,
  demo: 'normal',
};

S9.qlLayout = () => S9.QL_LAYOUTS.find((l) => l.id === S9.qlState.layout) || S9.QL_LAYOUTS[0];
S9.qlPerPage = (l = S9.qlLayout()) => l.cols * l.rows;
S9.qlFrom = () => (S9.qlState.demo === 'nocall' ? '' : S9.QL_STATION);

/* 板内日志：demo=empty 时为空；demo=allsent 时全部视为已寄出；marked 是板内标记。 */
S9.qlAllEntries = () => {
  const st = S9.qlState;
  if (st.demo === 'empty') return [];
  const forceAllSent = st.demo === 'allsent';
  return S9.QL_QSO.map((e) => {
    const markedVia = st.marked[e.id];
    return {
      ...e,
      sent: forceAllSent || e.sent || !!markedVia,
      via: forceAllSent ? (e.via || 'Bureau') : (e.via || markedVia || ''),
    };
  });
};

S9.qlEntryKey = (e) => `${e.date} ${e.time} ${String(e.id).padStart(6, '0')}`;

/* 照录 core 的 build：按 date / time / id 排序 → 同呼号合并 → 超出每张容量拆张；
   标签按每个呼号最早一次通联的顺序排列。空呼号跳过。 */
S9.qlBuild = (entries, per) => {
  const size = Math.max(1, per);
  const sorted = entries.slice().sort((a, b) => (S9.qlEntryKey(a) < S9.qlEntryKey(b) ? -1 : 1));
  const groups = new Map();
  sorted.forEach((e) => {
    const call = String(e.call || '').trim().toUpperCase();
    if (!call) return;
    if (!groups.has(call)) groups.set(call, []);
    groups.get(call).push(e);
  });
  const labels = [];
  groups.forEach((rows, call) => {
    const chunks = [];
    for (let i = 0; i < rows.length; i += size) chunks.push(rows.slice(i, i + size));
    chunks.forEach((chunk, i) => {
      labels.push({
        id: `L${String(labels.length + 1).padStart(2, '0')}`,
        call,
        rows: chunk,
        part: i + 1,
        parts: chunks.length,
      });
    });
  });
  return labels;
};

/* 照录 core 的 paginate：开头空出 skip 个位置（用过一部分的标签纸）。
   返回每页各位置的标签下标；null = 空位；第一页 skip 之前的位置由渲染层标成「跳过」。 */
S9.qlPaginate = (count, layout, skip) => {
  const perPage = layout.cols * layout.rows;
  const start = Math.min(Math.max(0, skip), perPage - 1);
  if (count === 0) return [];
  const total = start + count;
  return Array.from({ length: Math.ceil(total / perPage) }, (_, p) => (
    Array.from({ length: perPage }, (_, s) => {
      const i = p * perPage + s - start;
      return i >= 0 && i < count ? i : null;
    })
  ));
};

S9.qlOrigin = (layout, slot) => {
  const r = Math.floor(slot / layout.cols);
  const c = slot % layout.cols;
  return [
    layout.left + c * (layout.w + layout.cg),
    layout.top + r * (layout.h + layout.rg),
  ];
};

/* 一次出片的全量派生：范围计数按起始日期收窄；页数 / 空位 / 拆张都从 labels + pages 算。 */
S9.qlCompute = () => {
  const st = S9.qlState;
  const layout = S9.qlLayout();
  const all = S9.qlAllEntries();
  const dated = all.filter((e) => !st.since || e.date >= st.since);
  const selected = dated.filter((e) => st.scope === 'all' || !e.sent);
  const labels = S9.qlBuild(selected, layout.per);
  const perPage = layout.cols * layout.rows;
  const skipped = labels.length ? Math.min(st.skip, perPage - 1) : 0;
  const pages = S9.qlPaginate(labels.length, layout, skipped);
  const positions = {};
  pages.forEach((page, p) => page.forEach((li, s) => {
    if (li !== null && positions[li] === undefined) positions[li] = { p, s };
  }));
  const splitCalls = [...new Set(labels.filter((l) => l.parts > 1).map((l) => l.call))];
  return {
    layout,
    all,
    dated,
    selected,
    labels,
    pages,
    skipped,
    perPage,
    positions,
    splitCalls,
    empty: pages.length * perPage - skipped - labels.length,
    scopeCounts: {
      unsent: dated.filter((e) => !e.sent).length,
      all: dated.length,
    },
  };
};

/* 空态三句：日志为空 / 全部已寄出 / 起始日期之后为空。
   旧页只按范围给一句，日志为空时也会说「没有待寄出的通联」。 */
S9.qlEmptyState = (q) => {
  const st = S9.qlState;
  if (!q.all.length) {
    return {
      kicker: 'NO LOG',
      title: '日志里还没有通联记录。',
      body: '先到「通联日志」添加或导入 ADIF / CSV，再回来打印标签。',
      href: '#/log',
      board: 'log',
      cta: '去通联日志',
    };
  }
  // 「全部已寄出」只看未过滤的日志：日期把未寄出记录挡住时，应落到下面的日期句。
  if (st.scope === 'unsent' && q.all.filter((e) => !e.sent).length === 0) {
    return {
      kicker: 'ALL SENT',
      title: '没有待寄出的通联。',
      body: '可切换到「全部」重新打印。',
      act: 'qll-scope',
      scope: 'all',
      cta: '切到「全部」',
    };
  }
  return {
    kicker: 'NO DATE',
    title: '这个起始日期之后没有符合条件的通联。',
    body: '把起始日期往前调，或清空日期。',
    act: 'qll-clear-date',
    cta: '清空起始日期',
  };
};

S9.qlViaLabel = (key = S9.qlState.via) => (key === 'Direct' ? '直寄' : '卡片局');

/* ---------- 渲染 ---------- */
S9.qlLabelHtml = (label, layout, from) => {
  const compact = layout.h < 30;
  return `<div class="s9-qll-label" data-compact="${compact ? 1 : 0}">
    <div class="s9-qll-label-top">
      <span class="s9-qll-label-to"><i>To Radio</i> <b>${escText(label.call)}</b></span>
      <span class="s9-qll-label-conf">Confirming QSO</span>
    </div>
    <table class="s9-qll-label-table" aria-label="${escText(label.call)} 通联明细${label.parts > 1 ? `（${label.part}/${label.parts}）` : ''}">
      <thead><tr><th>Date</th><th>UTC</th><th>MHz</th><th>Mode</th><th>RST</th></tr></thead>
      <tbody>${label.rows.map((e) => `<tr>
        <td>${escText(e.date)}</td><td>${escText(e.time)}</td>
        <td>${escText(e.freq || e.band)}</td><td>${escText(e.mode)}</td>
        <td>${escText(e.rstSent || e.rst)}</td>
      </tr>`).join('')}</tbody>
    </table>
    <div class="s9-qll-label-foot"><span>${from ? `From ${escText(from)}` : ''}</span><span>PSE QSL TNX 73</span></div>
  </div>`;
};

S9.qlDateRange = (rows) => {
  const first = rows[0].date;
  const last = rows[rows.length - 1].date;
  const short = (d) => d.slice(5);
  return first === last ? short(first) : `${short(first)} → ${short(last)}`;
};

S9.qlSheetbarHtml = (idx, total, layout, used) => `<div class="s9-qll-sheetbar">
  <span class="s9-qll-pageno s9-mono">PAGE ${pad(idx + 1)} / ${pad(total)}</span>
  <span class="s9-mono">${layout.paper} · ${layout.pw} × ${layout.ph} mm</span>
  <span class="s9-mono">${layout.cols} × ${layout.rows} · 已用 ${used} / ${layout.cols * layout.rows}</span>
</div>`;

S9.qlPageHtml = (page, idx, q, from) => {
  const l = q.layout;
  const skipped = idx === 0 ? q.skipped : 0;
  const used = page.filter((x) => x !== null).length + skipped;
  const slots = page.map((li, slot) => {
    const kind = li !== null ? 'label' : (idx === 0 && slot < skipped ? 'skip' : 'empty');
    const [x, y] = S9.qlOrigin(l, slot);
    const inner = kind === 'label'
      ? S9.qlLabelHtml(q.labels[li], l, from)
      : `<span class="s9-qll-slotno s9-mono">${kind === 'skip' ? 'SKIP' : String(slot + 1).padStart(2, '0')}</span>`;
    return `<div class="s9-qll-slot" data-kind="${kind}"${kind === 'label' ? ` data-ql-label="${q.labels[li].id}" tabindex="-1"` : ' aria-hidden="true"'} style="left:${x.toFixed(2)}mm;top:${y.toFixed(2)}mm;width:${l.w}mm;height:${l.h}mm">${inner}</div>`;
  }).join('');
  const cells = page.map((li, slot) => {
    const kind = li !== null ? 'label' : (idx === 0 && slot < skipped ? 'skip' : 'empty');
    if (kind === 'label') {
      const label = q.labels[li];
      return `<div class="s9-qll-mapcell" data-kind="label" data-ql-label="${label.id}" tabindex="-1"><b>${escText(label.call)}</b><i>×${label.rows.length}</i></div>`;
    }
    return `<div class="s9-qll-mapcell" data-kind="${kind}" aria-hidden="true"><span class="s9-mono">${kind === 'skip' ? 'SKIP' : String(slot + 1).padStart(2, '0')}</span></div>`;
  }).join('');
  const aria = `第 ${idx + 1} 页标签纸：${l.paper} ${l.cols} × ${l.rows}，已用 ${used} 张，空 ${l.cols * l.rows - used} 张`;
  return `<section class="s9-qll-sheetwrap">
    ${S9.qlSheetbarHtml(idx, q.pages.length, l, used)}
    <div class="s9-qll-stage">
      <div class="s9-qll-paperwrap" style="width:${l.pw}mm;height:${l.ph}mm">
        <div class="s9-qll-sheet" role="group" aria-label="${aria}">${slots}</div>
        <span class="s9-qll-crop" data-c="tl" aria-hidden="true"></span>
        <span class="s9-qll-crop" data-c="tr" aria-hidden="true"></span>
        <span class="s9-qll-crop" data-c="bl" aria-hidden="true"></span>
        <span class="s9-qll-crop" data-c="br" aria-hidden="true"></span>
      </div>
      <div class="s9-qll-map" style="--c:${l.cols};--r:${l.rows};aspect-ratio:${l.pw} / ${l.ph}" role="group" aria-label="${aria}">${cells}</div>
    </div>
  </section>`;
};

S9.qlEmptyHtml = (q) => {
  const s = S9.qlEmptyState(q);
  const cta = s.href
    ? `${F.btn(`${s.cta}`, { variant: 'outline', small: true, noArrow: true, href: `${s.href}`, act: 'go', board: '${s.board}' })}`
    : `${F.btn(`${s.cta}`, { variant: 'outline', small: true, noArrow: true, act: '${s.act}', extra: `${s.scope ? ` data-scope="${s.scope}"` : ''}` })}`;
  return `<div class="s9-qll-empty">
    <div class="s9-qll-empty-paper" aria-hidden="true">
      ${Array.from({ length: 8 }, () => '<span></span>').join('')}
    </div>
    <div class="s9-qll-empty-body">
      <span class="s9-qll-empty-kicker s9-mono">${s.kicker}</span>
      <h3>${s.title}</h3>
      <p>${s.body}</p>
      ${cta}
    </div>
  </div>`;
};

S9.qlSheetsHtml = (q, from) => {
  if (!q.labels.length) return S9.qlEmptyHtml(q);
  const sheets = q.pages.map((page, i) => S9.qlPageHtml(page, i, q, from)).join('');
  return `${sheets}
    <p class="s9-qll-printnote">
      <span class="s9-qll-printnote-ico" aria-hidden="true">${F.iconSvg('info', { className: 's9-ico-inline' })}</span>
      打印时请选择「实际大小 / 100%」并关闭页眉页脚，否则标签会错位。
    </p>`;
};

S9.qlIndexHtml = (q) => {
  if (!q.labels.length) return '<p class="s9-qll-index-empty">没有标签可索引。</p>';
  const rows = q.labels.map((l, i) => {
    const pos = q.positions[i];
    const p = pos ? pos.p : 0;
    const s = pos ? pos.s : 0;
    const call = `${escText(l.call)}${l.parts > 1 ? ` <span class="s9-qll-split">${l.part}/${l.parts}</span>` : ''}`;
    return [
      F.mono(`<b>${l.id.slice(1)}</b>`),
      `<span class="s9-qll-call">${call}</span>`,
      `${l.rows.length} 条`,
      `<span title="${escText(l.rows[0].date)} → ${escText(l.rows[l.rows.length - 1].date)}">${S9.qlDateRange(l.rows)}</span>`,
      F.mono(`P${pad(p + 1)}·${pad(s + 1)}`),
      `<button class="s9-qll-loc" data-act="qll-jump" data-ql-target="${l.id}" aria-label="定位到第 ${l.id.slice(1)} 张标签 ${escText(l.call)}">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</button>`,
    ];
  });
  return F.table(['#', '呼号', '通联', '日期', '页·位', '定位'], rows, {
    scrollClass: 's9-qll-table-wrap', ariaLabel: '标签索引表', density: 'compact', monoFirstCol: false,
  });
};

S9.qlHandoffHtml = (q) => {
  const st = S9.qlState;
  const n = q.selected.length;
  const already = q.selected.filter((e) => e.sent).length;
  const via = [['Bureau', '卡片局'], ['Direct', '直寄']].map(([key, label]) => F.chip(label, { sm: true, act: 'qll-via', data: { qlVia: key }, on: st.via === key, extra: `role="radio" aria-checked="${st.via === key}" type="button"` })).join('');
  const confirm = st.confirm && n > 0;
  return `<div class="s9-qll-handoff-body">
    <div class="s9-qll-handoff-count">
      <span class="s9-label">待登记</span>
      <span class="s9-qll-handoff-num s9-mono">${pad(n)}</span>
      <span class="s9-label">条</span>
      <span class="s9-qll-handoff-scope">${st.scope === 'unsent' ? '未寄出范围' : '全部范围'}${st.since ? ` · ${st.since} 起` : ''}</span>
    </div>
    <div class="s9-qll-handoff-set">
      <span class="s9-label">寄出方式</span>
      <div class="s9-qll-via" role="radiogroup" aria-label="QSL 寄出方式">${via}</div>
      <p class="s9-note">卡片局回收慢、直寄快；写入 QSL_SENT_VIA。</p>
    </div>
    <div class="s9-qll-handoff-write">
      ${F.btn(`标记为已寄出（${n}）`, { variant: 'accent', act: 'qll-mark', noArrow: true, disabled: n === 0, extra: 'id="ql-mark"' })}
      <p class="s9-note">${n ? `其中已寄出 ${already} 条不会变化；标记后不再出现在「未寄出」。` : '没有待登记的通联；打印结束或切换范围后再来。'}</p>
      ${confirm ? `<div class="s9-qll-confirm" role="group" aria-label="确认标记已寄出">
        <span>把这 ${n} 条通联标记为「QSL 已寄出」？</span>
        <span class="s9-qll-confirm-actions">
          ${F.btn(`取消`, { variant: 'ghost', xs: true, noArrow: true, act: 'qll-mark-cancel' })}
          ${F.btn(`确定`, { variant: 'accent', xs: true, noArrow: true, act: 'qll-mark-ok' })}
        </span>
      </div>` : ''}
    </div>
  </div>
  <div class="s9-qll-writebar">
    <span><i class="s9-mono">QSL_SENT</i> → 是</span>
    <span><i class="s9-mono">QSL_SENT_VIA</i> → ${S9.qlViaLabel()}</span>
    <span><i class="s9-mono">范围</i> → ${n} 条 · 写本机 logbook</span>
  </div>`;
};

S9.qlStationHtml = () => {
  if (!S9.qlFrom()) {
    return `<span class="s9-qll-station-dot" data-on="0" aria-hidden="true"></span>
      <span>还没有设置本台呼号，标签上不会显示「From」。</span>
      <a class="s9-qll-station-link" href="#/log" data-act="go" data-board="log">去日志填写</a>`;
  }
  return `<span class="s9-qll-station-dot" data-on="1" aria-hidden="true"></span>
    <span>本台呼号 <b>${escText(S9.qlFrom())}</b></span>
    <span class="s9-qll-station-note">标签左下角 From</span>
    <a class="s9-qll-station-link" href="#/log" data-act="go" data-board="log">去日志</a>`;
};

S9.qlCountHtml = (q) => `<b>${pad(q.labels.length)}</b> 张标签 · <b>${pad(q.selected.length)}</b> 条通联 · <b>${pad(q.pages.length)}</b> 页${q.labels.length ? ` · <b>${pad(q.empty)}</b> 空位` : ''}`;

S9.qlMiniHtml = (q) => {
  const first = q.pages[0] || [];
  const cells = Array.from({ length: q.perPage }, (_, s) => {
    const kind = q.labels.length && first[s] !== null && first[s] !== undefined
      ? 'label'
      : (q.labels.length && s < q.skipped ? 'skip' : 'empty');
    return `<i data-kind="${kind}"></i>`;
  }).join('');
  const used = q.labels.length
    ? (q.pages[0] || []).filter((x) => x !== null).length + q.skipped
    : 0;
  return `<div class="s9-qll-mini-head"><span class="s9-mono">RUN</span><span class="s9-mono">PAGE 01</span></div>
    <div class="s9-qll-mini-sheet" style="--c:${q.layout.cols};--r:${q.layout.rows};aspect-ratio:${q.layout.pw} / ${q.layout.ph}">${cells}</div>
    <div class="s9-qll-mini-foot"><span class="s9-mono">${used} / ${q.perPage}</span><span class="s9-mono">${q.layout.paper} ${q.layout.cols}×${q.layout.rows}</span></div>`;
};

S9.qlStockHtml = () => S9.QL_LAYOUTS.map((l) => `<button class="s9-qll-stock" type="button" data-act="qll-layout" data-ql-layout="${l.id}" data-on="${S9.qlState.layout === l.id ? 1 : 0}" role="radio" aria-checked="${S9.qlState.layout === l.id}">
    <span class="s9-qll-stock-mini" aria-hidden="true" style="--c:${l.cols};--r:${l.rows};aspect-ratio:${l.pw} / ${l.ph}">${Array.from({ length: l.cols * l.rows }, () => '<i></i>').join('')}</span>
    <span class="s9-qll-stock-info">
      <span class="s9-qll-stock-name">${l.name} <i>${l.paper}</i></span>
      <span class="s9-qll-stock-meta s9-mono">${l.cols} × ${l.rows} · ${l.w} × ${l.h} mm</span>
      <span class="s9-qll-stock-cap">每张 ${l.per} 条 · 每页 ${l.cols * l.rows} 张</span>
    </span>
    <span class="s9-qll-stock-check" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
  </button>`).join('');

/* ---------- 同步：只替换派生区，控件与滚动位置不动 ---------- */
S9.qlSetHtml = (id, html) => {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
};

S9.qlSyncControls = () => {
  const st = S9.qlState;
  $$('#board [data-ql-scope]').forEach((el) => {
    const on = el.dataset.qlScope === st.scope;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
  $$('#board [data-ql-layout]').forEach((el) => {
    const on = el.dataset.qlLayout === st.layout;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
  $$('#board [data-ql-via]').forEach((el) => {
    const on = el.dataset.qlVia === st.via;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
};

S9.qlSync = () => {
  const q = S9.qlCompute();
  const st = S9.qlState;
  S9.qlSyncControls();

  const sum = document.getElementById('ql-count');
  if (sum) sum.innerHTML = S9.qlCountHtml(q);
  S9.qlSetHtml('ql-mini', S9.qlMiniHtml(q));
  S9.qlSetHtml('ql-station', S9.qlStationHtml());
  S9.qlSetHtml('ql-sheets', S9.qlSheetsHtml(q, S9.qlFrom()));
  S9.qlSetHtml('ql-index-body', S9.qlIndexHtml(q));
  S9.qlSetHtml('ql-handoff', S9.qlHandoffHtml(q));

  const nUnsent = document.getElementById('ql-n-unsent');
  if (nUnsent) nUnsent.textContent = String(q.scopeCounts.unsent);
  const nAll = document.getElementById('ql-n-all');
  if (nAll) nAll.textContent = String(q.scopeCounts.all);
  const skipHint = document.getElementById('ql-skip-hint');
  if (skipHint) skipHint.textContent = `用过一部分的标签纸：最多 ${q.perPage - 1} 张（每页 ${q.perPage} 张）。`;
  const skipInput = document.getElementById('ql-skip');
  if (skipInput && skipInput.value !== String(st.skip)) skipInput.value = String(st.skip);
  if (skipInput) skipInput.setAttribute('max', String(q.perPage - 1));

  const sheetMeta = document.getElementById('ql-sheet-meta');
  if (sheetMeta) sheetMeta.textContent = `${q.layout.name} · ${q.layout.paper} · ${q.layout.cols}×${q.layout.rows} · 每页 ${q.perPage} 张`;
  const indexMeta = document.getElementById('ql-index-meta');
  if (indexMeta) indexMeta.textContent = `${q.labels.length} 张 · 按最早通联排序`;
  const ixSheets = document.getElementById('ql-ix-sheets');
  if (ixSheets) ixSheets.textContent = `${q.pages.length} 页`;
  const ixHandoff = document.getElementById('ql-ix-handoff');
  if (ixHandoff) ixHandoff.textContent = `${q.selected.length} 条`;
  const ixLabels = document.getElementById('ql-ix-labels');
  if (ixLabels) ixLabels.textContent = `${q.labels.length} 张`;

  const print = document.getElementById('ql-print');
  if (print) {
    print.disabled = q.labels.length === 0;
    print.setAttribute('aria-disabled', String(q.labels.length === 0));
  }
  const per = document.getElementById('ql-per');
  if (per) per.textContent = String(q.layout.per);
  const mergeNote = document.getElementById('ql-merge-note');
  if (mergeNote) mergeNote.textContent = `同一呼号按时间排序后每 ${q.layout.per} 条一张；标签按最早通联排序。「定位」跳到对应标签并描边 2 秒。`;
  const miniNote = document.getElementById('ql-mini-note');
  if (miniNote) miniNote.textContent = `当前出片 · ${pad(q.labels.length)} 张 / ${pad(q.pages.length)} 页`;
};

S9.qlClampSkip = (value, layout = S9.qlLayout()) => {
  const n = Number.parseInt(String(value), 10);
  const max = layout.cols * layout.rows - 1;
  return Number.isFinite(n) ? Math.min(Math.max(0, n), max) : 0;
};

S9.qlJump = (id) => {
  if (!id) return;
  const all = $$(`#board [data-ql-label="${CSS.escape(id)}"]`);
  const el = all.find((x) => x.offsetParent !== null) || all[0];
  if (!el) return;
  clearTimeout(S9.__qlHit);
  $$('#board [data-ql-label]').forEach((x) => delete x.dataset.hit);
  el.dataset.hit = '1';
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'center' });
  S9.__qlHit = setTimeout(() => { if (el.isConnected) delete el.dataset.hit; }, S9.motion.bubble);
};

S9.qlJumpSection = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__qlSection);
  $$('#board .s9-qll-index-row').forEach((row) => {
    row.dataset.on = '0';
    row.removeAttribute('aria-current');
  });
  $$('#board .s9-qll-job, #board .s9-qll-stock-panel, #board .s9-qll-sheets-panel, #board .s9-qll-handoff, #board .s9-qll-labels, #board .s9-qll-after')
    .forEach((el) => { el.dataset.on = '0'; });
  box.dataset.on = '1';
  const row = $(`#board .s9-qll-index-row[data-target="${CSS.escape(target)}"]`);
  if (row) {
    row.dataset.on = '1';
    row.setAttribute('aria-current', 'location');
  }
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
  S9.__qlSection = setTimeout(() => {
    if (box.isConnected) box.dataset.on = '0';
    if (row && row.isConnected) {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    }
  }, S9.motion.bubble);
};

S9.qlMark = () => {
  const st = S9.qlState;
  const q = S9.qlCompute();
  if (!q.selected.length) {
    S9.toast('没有待登记的通联');
    return;
  }
  st.confirm = true;
  S9.qlSetHtml('ql-handoff', S9.qlHandoffHtml(q));
  const ok = document.querySelector('#ql-handoff [data-act="qll-mark-ok"]');
  if (ok) ok.focus({ preventScroll: true });
};

S9.qlMarkConfirm = () => {
  const st = S9.qlState;
  const q = S9.qlCompute();
  const ids = q.selected.map((e) => e.id);
  ids.forEach((id) => { st.marked[id] = st.via; });
  st.confirm = false;
  S9.qlSync();
  // 确认后确认条会被整段替换；焦点交给结果（空态标题或 04 面板），不要掉回 body。
  const emptyTitle = document.querySelector('.s9-qll-empty-body h3');
  if (emptyTitle) {
    emptyTitle.setAttribute('tabindex', '-1');
    emptyTitle.focus({ preventScroll: true });
  } else {
    const handoff = document.getElementById('qll-handoff');
    if (handoff) handoff.focus({ preventScroll: true });
  }
  S9.toast(`已标记 ${ids.length} 条为已寄出 · ${S9.qlViaLabel()} · 板内演示`);
};

S9.qlMarkCancel = () => {
  S9.qlState.confirm = false;
  S9.qlSync();
  const mark = document.getElementById('ql-mark');
  if (mark) mark.focus({ preventScroll: true });
};

S9.qlApplyDemo = (key) => {
  const st = S9.qlState;
  st.demo = key;
  st.marked = {};
  st.confirm = false;
  st.skip = 0;
  st.scope = 'unsent';
  st.since = key === 'filtered' ? '2026-11-20' : '';
  const since = document.getElementById('ql-since');
  if (since) since.value = st.since;
  const skip = document.getElementById('ql-skip');
  if (skip) skip.value = '0';
  $$('#board [data-ql-demo]').forEach((el) => {
    const on = el.dataset.qlDemo === key;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
  S9.qlSync();
};

/* ---------- 页面板 ---------- */
S9.B.pg_qsl_labels = () => {
  const st = S9.qlState;
  const q = S9.qlCompute();
  const contract = S9.routeDataContract('/qsl-labels', 'toolLog');
  const l = q.layout;
  const from = S9.qlFrom();
  const scopeChip = (key, label, count) => F.chip('', {
    html: `${label} <span class="s9-chip-count" id="ql-n-${key}">${count}</span>`,
    act: 'qll-scope',
    data: { qlScope: key },
    on: st.scope === key,
    extra: `role="radio" aria-checked="${st.scope === key}" type="button"`,
  });

  const head = `<div class="s9-qll-head" ${S9.attrI(1)}>
    <div class="s9-qll-head-main">
      <span class="s9-qll-kicker s9-mono">TOOL / QSL LABELS</span>
      <div class="s9-qll-title-row">
        <h2 class="s9-h s9-qll-title">QSL 标签打印</h2>
        <span class="s9-qll-title-mod s9-mono">拼版台 / IMPOSITION</span>
        <span class="s9-qll-count s9-mono" id="ql-count" aria-live="polite">${S9.qlCountHtml(q)}</span>
      </div>
      <p class="s9-qll-sub">同一呼号的通联合并到一张标签，贴在 QSL 卡背面即可寄出</p>
      <p class="s9-qll-lead">按呼号合并 → <span class="s9-qll-nowrap">每 <b id="ql-per">${l.per}</b> 条一张</span> → 按最早通联排序，超出容量自动拆张；打印用实际大小 100%。</p>
      <div class="s9-qll-head-tags">
        ${F.tag('LOCAL · logbook', { tone: 'blue' })}
        ${F.tag('PRINT · 100%', { tone: 'gold' })}
        <span class="s9-qll-tag-sig">${F.tag('SIG · LOG')}</span>
      </div>
      <div class="s9-qll-head-actions">
        ${F.btn(`返回日志`, { variant: 'ghost', small: true, noArrow: true, href: `#/log`, act: 'go', board: 'log' })}
        ${F.btn('打印', { variant: 'accent', small: true, act: 'qll-print', noArrow: true, disabled: q.labels.length === 0, extra: `id="ql-print" aria-disabled="${q.labels.length === 0}"` })}
      </div>
    </div>
    <div class="s9-qll-head-side">
      <div class="s9-qll-mini" id="ql-mini" aria-hidden="true">${S9.qlMiniHtml(q)}</div>
      <p class="s9-qll-mini-note" id="ql-mini-note">当前出片 · ${pad(q.labels.length)} 张 / ${pad(q.pages.length)} 页</p>
    </div>
  </div>`;

  const index = `${F.panel('', '', `
    <span class="s9-qll-index-label">拼版目录 / INDEX</span>
    <div class="s9-qll-index-list">
      ${[
        ['qll-job', '01', '出片单', '4 个控件'],
        ['qll-stock', '02', '版式', `${S9.QL_LAYOUTS.length} 种纸张`],
        ['qll-sheets', '03', '拼版台', `<span id="ql-ix-sheets">${q.pages.length} 页</span>`],
        ['qll-handoff', '04', '寄出登记', `<span id="ql-ix-handoff">${q.selected.length} 条</span>`],
        ['qll-labels', '05', '标签索引', `<span id="ql-ix-labels">${q.labels.length} 张</span>`],
        ['qll-after', '06', '页尾', '0 块'],
      ].map(([target, no, name, count]) => `<a class="s9-qll-index-row" href="#${target}" data-act="qll-jump-section" data-target="${target}" data-on="0">
        <span class="s9-qll-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-qll-index-name">${name}</span>
        <span class="s9-qll-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
  `, { className: 's9-qll-index', flush: true, attrs: `aria-label="QSL 标签打印页内索引" ${S9.attrI(2)}`, tag: 'nav' })}`;

  const job = `${F.panel('', '', `
    <div class="s9-qll-job-body">
      <div class="s9-qll-field">
        <span class="s9-field-label" id="ql-scope-label">通联范围</span>
        <div class="s9-qll-scope" role="radiogroup" aria-labelledby="ql-scope-label">
          ${scopeChip('unsent', '未寄出', q.scopeCounts.unsent)}
          ${scopeChip('all', '全部', q.scopeCounts.all)}
        </div>
        <p class="s9-note">「未寄出」只含 QSL_SENT 为假的记录；计数随起始日期变化。</p>
      </div>
      <div class="s9-qll-field">
        ${F.field({
          id: 'ql-since',
          label: '起始日期',
          control: F.input({
            id: 'ql-since',
            type: 'date',
            value: st.since,
            ariaLabel: '起始日期',
            extra: 'data-ql-since',
          }),
          hint: '留空 = 不设下限',
        })}
      </div>
      <div class="s9-qll-field">
        <div class="s9-qll-field-head">
          <span class="s9-field-label">跳过前</span>
          ${F.tooltip('用过一部分的标签纸：跳过前面已撕掉的标签。', { triggerLabel: '查看跳过说明' })}
        </div>
        <div class="s9-qll-stepper">
          <button class="s9-qll-step" type="button" data-act="qll-skip-step" data-step="-1" aria-label="减少跳过张数">−</button>
          ${F.input({ id: 'ql-skip', className: 's9-qll-stepinput', value: String(st.skip), ariaLabel: '跳过前几张标签', inputMode: 'numeric', extra: 'data-ql-skip' })}
          <button class="s9-qll-step" type="button" data-act="qll-skip-step" data-step="1" aria-label="增加跳过张数">+</button>
          <span class="s9-qll-step-unit">张标签</span>
        </div>
        <p class="s9-note" id="ql-skip-hint">用过一部分的标签纸：最多 ${q.perPage - 1} 张（每页 ${q.perPage} 张）。</p>
      </div>
      <div class="s9-qll-station" id="ql-station">${S9.qlStationHtml()}</div>
    </div>
  `, { className: 's9-qll-job', attrs: `id="qll-job" tabindex="-1"`, flush: true, tag: 'section', head: F.panelHead('01 · 出片单 / JOB', 'logbook · 本地') })}`;

  const stock = `${F.panel('', '', `
    <div class="s9-qll-stock-body">
      <div class="s9-qll-stock-grid" role="radiogroup" aria-label="标签纸版式">
        ${S9.qlStockHtml()}
      </div>
      <p class="s9-qll-stock-foot">版式决定每张容量与每页张数；换版式会重新分页，跳过张数按新每页上限收口。</p>
    </div>
  `, { className: 's9-qll-stock-panel', attrs: `id="qll-stock" tabindex="-1"`, flush: true, tag: 'section', head: F.panelHead('02 · 版式 / STOCK', `${S9.QL_LAYOUTS.length} 种 Avery 标签纸`) })}`;

  const setup = `<div class="s9-qll-setup" ${S9.attrI(3)}>${job}${stock}</div>`;

  const sheets = `${F.panel('', '', `
    <div class="s9-qll-sheets-head">
      <span class="s9-label">拼版预览</span>
      <span class="s9-qll-legend">
        <span data-kind="label"><i aria-hidden="true"></i>实排标签</span>
        <span data-kind="empty"><i aria-hidden="true"></i>空位</span>
        <span data-kind="skip"><i aria-hidden="true"></i>跳过</span>
        <span class="s9-qll-legend-screen">屏幕上为示意；打印按实际尺寸</span>
      </span>
    </div>
    <div class="s9-qll-sheets" id="ql-sheets">${S9.qlSheetsHtml(q, from)}</div>
  `, { className: 's9-qll-sheets-panel', attrs: `id="qll-sheets" tabindex="-1"`, flush: true, tag: 'section', head: F.panelHead('03 · 拼版台 / IMPOSITION', `<span id="ql-sheet-meta">${l.name} · ${l.paper} · ${l.cols}×${l.rows} · 每页 ${q.perPage} 张</span>`) })}`;

  const handoff = `${F.panel('', '', `
    <div class="s9-qll-handoff-panel" id="ql-handoff">${S9.qlHandoffHtml(q)}</div>
  `, { className: 's9-qll-handoff', attrs: `id="qll-handoff" tabindex="-1"`, flush: true, tag: 'section', head: F.panelHead('04 · 寄出登记 / HANDOFF', '写 QSL_SENT · 本地') })}`;

  const labels = `${F.panel('', '', `
    <div class="s9-qll-labels-body">
      <div id="ql-index-body">${S9.qlIndexHtml(q)}</div>
      <p class="s9-qll-labels-foot" id="ql-merge-note">同一呼号按时间排序后每 ${l.per} 条一张；标签按最早通联排序。「定位」跳到对应标签并描边 2 秒。</p>
    </div>
  `, { className: 's9-qll-labels', attrs: `id="qll-labels" tabindex="-1"`, flush: true, tag: 'section', head: F.panelHead('05 · 标签索引 / LABELS', `<span id="ql-index-meta">${q.labels.length} 张 · 按最早通联排序</span>`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-qll-after-body">
      <div class="s9-qll-after-main">
        <span class="s9-qll-after-kicker s9-mono">END OF PAGE</span>
        <h3>标签索引之后结束</h3>
        <p>本路由未登记自测题与相关主题，页尾没有外壳追加块；产品页在 05 标签索引之后结束。</p>
      </div>
      <div class="s9-qll-after-tags">
        ${F.badge('自测 0 题', '')}
        ${F.badge('相关主题 0 条', '')}
        ${F.badge('溯源 0 行', '')}
      </div>
    </div>
  `, { className: 's9-qll-after', attrs: `id="qll-after" tabindex="-1"`, flush: true, tag: 'section', head: F.panelHead('06 · 页尾 / AFTER', '路由外壳 · 0 块') })}`;

  const stateChips = [
    ['normal', '正常'],
    ['nocall', '未设呼号'],
    ['empty', '暂无日志'],
    ['allsent', '全部已寄出'],
    ['filtered', '日期为空'],
  ].map(([key, label]) => F.chip(label, { sm: true, act: 'qll-demo', data: { qlDemo: key }, on: st.demo === key, extra: `type="button" role="radio" aria-checked="${st.demo === key}"` })).join('');

  const states = `${F.panel('', '', `
    <div class="s9-qll-states-body">
      <div class="s9-qll-statebar">
        <span class="s9-label">状态演示</span>
        <div class="s9-qll-statechips" role="radiogroup" aria-label="状态演示（只改板内状态）">${stateChips}</div>
        <span class="s9-note">只改板内状态，不写存档</span>
      </div>
      <div class="s9-qll-table-wrap" tabindex="0" role="region" aria-label="版式与状态表（可横向滚动）">
        ${F.table(['状态', '呈现', '约束'], [
          ['桌面 ≥ 1025', '出片单 4fr + 版式 8fr；5 张版式卡 2 列；A4 纸张按 mm 实际尺寸（794 × 1123 px）', '纸张完整落在版心内，页面不横滚'],
          ['901–1024', '两栏收窄；版式卡仍 2 列；纸张保持实际尺寸', 'Letter 816 px 仍可完整显示'],
          ['≤ 900', '纸张改为同比例的槽位缩略图，标签细节交给 05 标签索引', '页面无横向滚动；不缩字硬塞'],
          ['≤ 720', '页头纵排、索引 3 × 2、版式卡单列、寄出登记纵排', '中文最小 12px；纸张缩略图保留全部槽位'],
          ['≤ 480', '标题 26px、索引 2 × 3、跳过与日期单行', '360 实机无溢出'],
          ['未设呼号', '出片单告警；标签左下角 From 为空；其余照常', '不猜呼号、不补默认值'],
          ['暂无日志', '「日志里还没有通联记录。」+ 去通联日志入口', '与「全部已寄出」分开，不误报'],
          ['全部已寄出', '「没有待寄出的通联。」+ 切到「全部」', '范围仍是未寄出时出现'],
          ['日期为空', '「这个起始日期之后没有符合条件的通联。」+ 清空日期', '日志非空、日期过滤为 0 时出现'],
          ['跳过导致多页', '第一页前 N 格标 SKIP，后续页照常分页；空位只算真实空位', '跳过不计入空位'],
          ['拆张', 'W1AW 5 条在每张 4 条版式下拆成 2 张；索引标 1/2、2/2', '按 core build 的 chunks 口径'],
        ], { density: 'compact' })}
      </div>
      <div class="s9-qll-statefoot">
        ${['未设呼号', '暂无日志', '全部已寄出', '日期为空', '跳过多页', '拆张'].map((x) => `<span class="s9-qll-statepill">${x}</span>`).join('')}
      </div>
    </div>
    <div class="s9-qll-states-foot">${F.note('没有加载 / 错误态：日志与版式都在本机；两处写入是版式偏好 qsl-label-layout 与「标记为已寄出」的 logbook，不写 URL、不发请求。')}</div>
  `, { className: 's9-qll-states', flush: true, head: F.panelHead('版式与状态 / LAYOUT & STATES', '3 档重排 · 5 种状态') })}`;

  const contractRows = [
    [F.mono('页面元数据'), '/qsl-labels · QSL 标签打印 / 日志 · 竞赛 · toolLog · PageSignature::Log', 'registry.rs · interaction.rs', F.badge('已登记', 'accent')],
    [F.mono('版式'), `${S9.QL_LAYOUTS.length} 种：纸张 / 列×行 / 标签尺寸 / 每张容量；选中写 localStorage qsl-label-layout`, 'qsl_labels::LAYOUTS · layout()', F.badge('静态 + 偏好')],
    [F.mono('合并与拆张'), '按 date / time / id 排序 → 同呼号合并 → 超出每张容量拆张', 'qsl_labels::build', F.badge('纯函数', 'accent')],
    [F.mono('分页与跳位'), '第一页空出 skip 格；每页 cols × rows；返回每格标签下标', 'qsl_labels::paginate', F.badge('纯函数', 'accent')],
    [F.mono('通联来源'), 'logbook（localStorage + IndexedDB）按范围与起始日期过滤', 'pages/log · logbook', F.badge('本地存档')],
    [F.mono('本台呼号'), 'station-book 的当前台站；为空时标签不显示 From 并告警', 'station::StationBook', F.badge('本地派生')],
    [F.mono('寄出方式'), '卡片局 / 直寄 → QSL_SENT_VIA', 'qsl_status::QslVia', F.badge('2 档')],
    [F.mono('标记已寄出'), 'QSL_SENT = 是 + QSL_SENT_VIA = 所选方式；持久化 logbook', 'qsl_status::mark_sent', F.badge('唯一写入')],
    [F.mono('打印'), '浏览器 window.print()；@page 纸张取当前版式，margin 0', 'qsl_labels_page::page_css', F.badge('用户动作')],
    [F.mono('标签内容'), 'To Radio / Confirming QSO / Date · UTC · MHz · Mode · RST / From / PSE QSL TNX 73', 'label_view.rs（英文固定不译）', F.badge('印刷内容')],
    [F.mono('空态策略'), '日志为空 / 全部已寄出 / 日期过滤为空 三句分开；无加载 / 错误态', '页面内派生', F.badge('3 句')],
    [F.mono('写入边界'), '不写 URL / 不发请求；版式偏好写 qsl-label-layout，标记已寄出写 logbook', 'storage::set · qsl_status::mark_sent', F.badge('2 处写入')],
    [F.mono('页尾'), '未登记 TopicQuiz / RelatedTopics；0 块', 'topic_quiz::TOPIC_TOPS · related::RELATED', F.badge('0 块')],
    [F.mono('读数口径'), '标签 / 通联 / 页 / 空位由 build + paginate 派生；样本条数与呼号仅作图内演示', 'S9.qlCompute', F.badge('派生')],
  ];

  const contractPanel = `${F.panel('', '', `
    <div class="s9-qll-contract-body">
      <div class="s9-qll-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
      </div>
      ${F.note(contract.note)}
      ${F.note('板内日志 12 条 / 6 个呼号、WSPR 与 FT8 的 RST 只用于读法演示；产品取 logbook 的实际记录。标签内容是印刷内容，英文固定不译。')}
      ${F.note('页尾 0 块是未登记，不是空态错误；本页只写版式偏好与 QSL_SENT，不新增搜索 / 导出 / 编辑日志。')}
    </div>
  `, { className: 's9-qll-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-qll-family-body">
      <div class="s9-qll-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头 → 索引 → 出片单 + 版式 → 拼版台 → 寄出登记 → 标签索引 → 页尾 → 版式 / 契约 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.field · F.input · F.btn · F.tag · F.badge · F.table · F.note · F.tooltip · F.iconSvg'],
          ['差异清单', `本页 = ${S9.QL_LAYOUTS.length} 种版式 + 出片单 4 控件 + 纸张拼版 + 寄出登记 + 标签索引；无搜索 / 排序 / 收藏 / 编辑日志 / 导出 PDF。`],
          ['相邻页面', '/log 通联日志（来源）；/qsl-designer 卡片设计（不同产物）；/eqsl 电子 QSL；/cabrillo 竞赛日志。'],
          ['覆盖路由', '/qsl-labels · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-qll-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-LOG', 'log 族 · 出片与交接') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-qll-page">
    ${head}
    ${index}
    ${setup}
    ${sheets}
    ${handoff}
    ${labels}
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
