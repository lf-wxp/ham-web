/* S9 CONSOLE · s9/src/pages/pg_qsl_designer.js · QSL 卡片设计（/qsl-designer）页面级板
   功能基线：crates/app/src/pages/qsl_designer.rs
   + crates/core/src/qsl_card.rs::{CardTemplate::ALL, CARD_MM, layout, decor}
   + crates/core/src/qsl_sheet.rs::{Imposition::ALL, sheet, CUT_MARK_*}
   + data/i18n/{zh,en,es}/log.json 与 shell.json 的页面词条。
   版面：页头（标准卡规格章）→ 6 项页内目录
        → 04 卡面预览（右栏） / 01 版式 → 02 带入 → 03 卡片信息（左栏） / 05 输出（右栏）
        → 06 规格与状态 → 版式矩阵 / 数据契约 / 族级参考。

   产品页只有两块面板：版式 + 从日志带入 + 11 字段，预览 + 拼版 + 导出/打印。
   本板把「卡面」立为第一读点：预览用 1400×890 的 SVG 校样按真实版式几何绘制，
   三种版式、字段写入、日志带入与两种拼版都能就地切换；没有新增模板编辑、
   自定义配色、批量导入、PDF 直出或另一个标签打印器。
   真实口径与差异见 docs/design/modern/s9-qsl-designer-page-redesign.md。 */

S9.QD_TEMPLATES = [
  {
    id: 'classic',
    name: '经典',
    en: 'CLASSIC',
    note: '细边框 + 完整五栏 + 73 落款',
  },
  {
    id: 'minimal',
    name: '极简',
    en: 'MINIMAL',
    note: '无边框，一条细线分隔，留白多',
  },
  {
    id: 'bold',
    name: '醒目',
    en: 'BOLD',
    note: '顶部色条 + 信息底衬，呼号最大',
  },
];

S9.QD_IMPOSITIONS = [
  {
    id: 'single',
    name: '每页 1 张',
    sub: 'A4 竖向',
    detail: '140 × 89 mm 居中',
  },
  {
    id: 'grid',
    name: '每页 4 张',
    sub: 'A4 横向',
    detail: '2 × 2 共刀 · 12 条裁切线',
  },
];

S9.QD_GROUPS = [
  {
    id: 'A',
    name: '台站',
    en: 'STATION',
    where: '卡面抬头：呼号 / 网格 / OP / QTH',
    keys: ['my_call', 'my_grid', 'operator', 'my_qth'],
  },
  {
    id: 'B',
    name: '对方',
    en: 'COUNTERPART',
    where: '卡面中央：Confirming QSO with',
    keys: ['to_call', 'to_grid'],
  },
  {
    id: 'C',
    name: '通联',
    en: 'QSO',
    where: '卡面五栏：DATE / TIME / FREQ / MODE / RST',
    keys: ['date', 'time', 'freq', 'mode', 'rst'],
  },
];

S9.QD_FIELDS = [
  { key: 'my_call', label: '本台呼号', placeholder: 'BG4XXX' },
  { key: 'my_grid', label: '本台网格', placeholder: 'OM89' },
  { key: 'operator', label: '操作员', placeholder: 'OP' },
  { key: 'my_qth', label: '本台 QTH', placeholder: '城市' },
  { key: 'to_call', label: '对方呼号', placeholder: 'JA1XXX' },
  { key: 'to_grid', label: '对方网格', placeholder: 'PM95' },
  { key: 'date', label: '日期', placeholder: '2026-10-01' },
  { key: 'time', label: '时间', placeholder: '12:34' },
  { key: 'freq', label: '频率', placeholder: '14.074' },
  { key: 'mode', label: '模式', placeholder: 'FT8' },
  { key: 'rst', label: 'RST', placeholder: '599' },
];

/* 日志下拉的读法样本：文案与产品一致（呼号 · 日期 时间 · 波段）。
   产品取 logbook 最近 50 条；设计板只放 4 条，并明确标注为示意样本。 */
S9.QD_QSOS = [
  { call: 'JA1ABC', grid: 'PM95AA', date: '2026-10-31', time: '00:10', freq: '14.020', mode: 'CW', rst: '599', band: '20m' },
  { call: 'BY1AA', grid: 'OM89AA', date: '2026-10-30', time: '23:42', freq: '7.025', mode: 'CW', rst: '579', band: '40m' },
  { call: 'HL1ZZ', grid: 'PM37AA', date: '2026-10-30', time: '22:18', freq: '21.070', mode: 'FT8', rst: '-12', band: '15m' },
  { call: '9V1SG', grid: 'OJ11AA', date: '2026-10-29', time: '12:07', freq: '28.500', mode: 'SSB', rst: '59', band: '10m' },
].map((q) => ({ ...q, label: `${q.call} · ${q.date} ${q.time} · ${q.band}` }));

/* 首帧示意值：产品首帧只从活动台站档案带入本台呼号 / 网格 / 操作员，
   其余为空。设计板为了让卡面可读，给出一组完整样本并在界面标注。 */
S9.QD_SAMPLE = {
  template: 'classic',
  imposition: 'single',
  qso: '',
  my_call: 'BG4ABC',
  my_grid: 'PM01AA',
  operator: 'LI LEI',
  my_qth: 'SHANGHAI',
  to_call: 'JA1ABC',
  to_grid: 'PM95AA',
  date: '2026-10-31',
  time: '00:10',
  freq: '14.020',
  mode: 'CW',
  rst: '599',
};

S9.qdState = S9.qdState || { ...S9.QD_SAMPLE };

S9.QD_INFO = ['DATE', 'TIME', 'FREQ', 'MODE', 'RST'];

S9.qdNo = (i) => String(i + 1).padStart(2, '0');

S9.qdBind = (key) => ` data-qd-bind="${key}"`;

S9.qdLocation = (s) => {
  const grid = String(s.my_grid || '').trim();
  const qth = String(s.my_qth || '').trim();
  if (grid && qth) return `${grid} · ${qth}`;
  return grid || qth;
};

S9.qdFileName = () => {
  const call = String(S9.qdState.to_call || '')
    .trim()
    .replace(/[^A-Za-z0-9_-]/g, '');
  return call ? `qsl-card-${call}.png` : 'qsl-card.png';
};

S9.qdReceiptText = (label) => {
  const qso = S9.QD_QSOS.find((q) => q.label === label);
  return qso
    ? `最近带入 ${qso.call} · RST ${qso.rst} · 7 个字段`
    : '选择后一次填入 7 个字段；本台与 QTH 不受影响。';
};

S9.qdTemplateName = (id) => {
  const t = S9.QD_TEMPLATES.find((x) => x.id === id);
  return t ? `${t.name} ${t.en}` : '';
};

/* 信息五栏：首末两列贴边对齐（start / end），中间三列居中。
   这是本方案对旧版式的一处修正：旧版五列都居中，10 字符日期会越过纸边。 */
S9.qdInfoRow = ({ captionY, captionSize, valueY, valueSize }) => {
  const s = S9.qdState;
  const xs = [140, 460, 700, 940, 1260];
  const anchors = ['start', 'middle', 'middle', 'middle', 'end'];
  const keys = ['date', 'time', 'freq', 'mode', 'rst'];
  return S9.QD_INFO.map((label, i) => {
    const value = escText(s[keys[i]] || '');
    return `<text x="${xs[i]}" y="${captionY}" font-size="${captionSize}" fill="var(--qd-ink-soft)" text-anchor="${anchors[i]}" letter-spacing="2">${label}</text>
      <text x="${xs[i]}" y="${valueY}" font-size="${valueSize}" font-weight="700" fill="var(--qd-ink)" text-anchor="${anchors[i]}"${S9.qdBind(keys[i])}>${value}</text>`;
  }).join('');
};

/* 1400 × 890 的卡面校样：坐标与 core::qsl_card 的比例一致；
   经典版 73 落款从 0.95h 提到 0.93h，避免压在边框上（提案修正）。 */
S9.qdCardSvg = (template) => {
  const s = S9.qdState;
  const safe = (v) => escText(String(v || ''));
  const loc = escText(S9.qdLocation(s));
  const tpl = S9.QD_TEMPLATES.find((t) => t.id === template);
  const label = `QSL 卡片预览：${tpl ? tpl.name : ''}版式，${s.my_call || '本台未填'} 发给 ${s.to_call || '对方未填'}`;
  const paper = '<rect width="1400" height="890" fill="var(--qd-paper)"></rect>';

  if (template === 'minimal') {
    return `<svg class="s9-qd-svg" viewBox="0 0 1400 890" role="img" aria-label="${escText(label)}">
      ${paper}
      <line x1="140" y1="373.8" x2="1260" y2="373.8" stroke="var(--qd-rule)" stroke-width="3.56"></line>
      <text x="700" y="178" font-size="102.35" font-weight="700" fill="var(--qd-ink)" text-anchor="middle"${S9.qdBind('my_call')}>${safe(s.my_call)}</text>
      <text x="700" y="253.65" font-size="42.72" fill="var(--qd-ink-soft)" text-anchor="middle"${S9.qdBind('location_line')}>${loc}</text>
      <text x="700" y="511.75" font-size="106.8" font-weight="700" fill="var(--qd-ink)" text-anchor="middle"${S9.qdBind('to_call')}>${safe(s.to_call)}</text>
      <text x="700" y="574.05" font-size="42.72" fill="var(--qd-ink-soft)" text-anchor="middle"${S9.qdBind('to_grid')}>${safe(s.to_grid)}</text>
      ${S9.qdInfoRow({ captionY: 689.75, captionSize: 30, valueY: 752, valueSize: 40 })}
    </svg>`;
  }

  if (template === 'bold') {
    return `<svg class="s9-qd-svg" viewBox="0 0 1400 890" role="img" aria-label="${escText(label)}">
      ${paper}
      <rect x="0" y="0" width="1400" height="178" fill="var(--qd-accent)"></rect>
      <rect x="0" y="623" width="1400" height="160.2" fill="var(--qd-band)"></rect>
      <text x="105" y="129.05" font-size="142.4" font-weight="700" fill="var(--qd-inverse)"${S9.qdBind('my_call')}>${safe(s.my_call)}</text>
      <text x="1295" y="120.15" font-size="40.05" fill="var(--qd-inverse)" text-anchor="end">OP <tspan${S9.qdBind('operator')}>${safe(s.operator)}</tspan></text>
      <text x="105" y="293.7" font-size="44.5" fill="var(--qd-ink-soft)"${S9.qdBind('location_line')}>${loc}</text>
      <text x="700" y="387.15" font-size="42.72" fill="var(--qd-ink-soft)" text-anchor="middle">Confirming QSO with</text>
      <text x="700" y="511.75" font-size="133.5" font-weight="700" fill="var(--qd-ink)" text-anchor="middle"${S9.qdBind('to_call')}>${safe(s.to_call)}</text>
      <text x="700" y="565.15" font-size="44.5" fill="var(--qd-accent)" text-anchor="middle"${S9.qdBind('to_grid')}>${safe(s.to_grid)}</text>
      ${S9.qdInfoRow({ captionY: 671.95, captionSize: 30, valueY: 730, valueSize: 42 })}
      <text x="700" y="854.4" font-size="44.5" font-style="italic" fill="var(--qd-ink-soft)" text-anchor="middle">73</text>
    </svg>`;
  }

  return `<svg class="s9-qd-svg" viewBox="0 0 1400 890" role="img" aria-label="${escText(label)}">
    ${paper}
    <rect x="70" y="44.5" width="1260" height="801" fill="none" stroke="var(--qd-ink)" stroke-width="7"></rect>
    <line x1="140" y1="356" x2="1260" y2="356" stroke="var(--qd-rule)" stroke-width="3.56"></line>
    <text x="112" y="155.75" font-size="129.05" font-weight="700" fill="var(--qd-ink)"${S9.qdBind('my_call')}>${safe(s.my_call)}</text>
    <text x="112" y="226.95" font-size="46.28" fill="var(--qd-ink-soft)"${S9.qdBind('location_line')}>${loc}</text>
    <text x="112" y="289.25" font-size="46.28" fill="var(--qd-ink-soft)">OP: <tspan${S9.qdBind('operator')}>${safe(s.operator)}</tspan></text>
    <text x="700" y="404.95" font-size="44.5" fill="var(--qd-ink-soft)" text-anchor="middle">Confirming QSO with</text>
    <text x="700" y="534" font-size="120.15" font-weight="700" fill="var(--qd-ink)" text-anchor="middle"${S9.qdBind('to_call')}>${safe(s.to_call)}</text>
    <text x="700" y="587.4" font-size="44.5" fill="var(--qd-accent)" text-anchor="middle"${S9.qdBind('to_grid')}>${safe(s.to_grid)}</text>
    ${S9.qdInfoRow({ captionY: 689.75, captionSize: 32, valueY: 748, valueSize: 42 })}
    <text x="700" y="818" font-size="48.95" font-weight="700" font-style="italic" fill="var(--qd-ink)" text-anchor="middle">73 · TNX QSO</text>
  </svg>`;
};

S9.qdThumb = (id) => `<span class="s9-qd-thumb" data-template="${id}" aria-hidden="true">
  <span class="s9-qd-thumb-paper">
    <b class="s9-qd-thumb-my">BG4ABC</b>
    <span class="s9-qd-thumb-line"></span>
    <strong class="s9-qd-thumb-to">JA1ABC</strong>
    <span class="s9-qd-thumb-rule"></span>
    <span class="s9-qd-thumb-info" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
  </span>
</span>`;

S9.qdPlate = (t, i) => {
  const on = t.id === S9.qdState.template;
  return `<button type="button" class="s9-qd-plate" role="radio" aria-checked="${String(on)}"
    tabindex="${on ? 0 : -1}" data-act="qd-template" data-template="${t.id}" data-qd-radio data-on="${on ? 1 : 0}">
    ${S9.qdThumb(t.id)}
    <span class="s9-qd-plate-copy">
      <span class="s9-qd-plate-no s9-mono">PLATE ${S9.qdNo(i)}</span>
      <b>${t.name}</b>
      <span class="s9-qd-plate-en s9-mono">${t.en}</span>
      <span class="s9-qd-plate-note">${t.note}</span>
    </span>
    <span class="s9-qd-plate-check" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
  </button>`;
};

S9.qdSheetMini = (id) => id === 'single'
  ? `<span class="s9-qd-sheet" data-imposition="single" aria-hidden="true"><i class="s9-qd-sheet-card"></i></span>`
  : `<span class="s9-qd-sheet" data-imposition="grid" aria-hidden="true">${'<i class="s9-qd-sheet-card"></i>'.repeat(4)}<span class="s9-qd-sheet-cut" data-cut="x1"></span><span class="s9-qd-sheet-cut" data-cut="x2"></span><span class="s9-qd-sheet-cut" data-cut="y1"></span><span class="s9-qd-sheet-cut" data-cut="y2"></span></span>`;

S9.qdImposition = (imp) => {
  const on = imp.id === S9.qdState.imposition;
  return `<button type="button" class="s9-qd-layout" role="radio" aria-checked="${String(on)}"
    tabindex="${on ? 0 : -1}" data-act="qd-imposition" data-imposition="${imp.id}" data-qd-radio data-on="${on ? 1 : 0}">
    ${S9.qdSheetMini(imp.id)}
    <span class="s9-qd-layout-copy">
      <b>${imp.name}</b>
      <span class="s9-qd-layout-sub">${imp.sub}</span>
      <span class="s9-qd-layout-detail">${imp.detail}</span>
    </span>
    <span class="s9-qd-layout-check" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
  </button>`;
};

S9.qdField = (f) => {
  const id = `qd-${f.key}`;
  return F.field({
    id,
    label: f.label,
    control: F.input({
      id,
      value: escText(S9.qdState[f.key] || ''),
      ariaLabel: f.label,
      placeholder: f.placeholder,
      extra: `data-qd-field="${f.key}" autocomplete="off" spellcheck="false"`,
    }),
  });
};

S9.qdPaint = () => {
  const s = S9.qdState;
  $$('#board [data-qd-bind]').forEach((el) => {
    const key = el.dataset.qdBind;
    el.textContent = key === 'location_line' ? S9.qdLocation(s) : (s[key] || '');
  });

  const file = $('#board [data-qd-file]');
  if (file) file.textContent = S9.qdFileName();

  const filled = S9.QD_FIELDS.filter((f) => String(s[f.key] || '').trim() !== '').length;
  $$('#board [data-qd-filled]').forEach((el) => {
    el.textContent = `${filled} / ${S9.QD_FIELDS.length}`;
  });

  const qso = S9.QD_QSOS.find((q) => q.label === s.qso);
  const receipt = $('#board [data-qd-receipt]');
  if (receipt) receipt.textContent = S9.qdReceiptText(s.qso);
  const dot = $('#board [data-qd-receipt-dot]');
  if (dot) dot.dataset.on = qso ? '1' : '0';

  $$('#board .s9-qd-svg').forEach((svg) => {
    const card = svg.closest('.s9-qd-card');
    const tpl = S9.QD_TEMPLATES.find((t) => t.id === (card ? card.dataset.template : ''));
    svg.setAttribute('aria-label', `QSL 卡片预览：${tpl ? tpl.name : ''}版式，${s.my_call || '本台未填'} 发给 ${s.to_call || '对方未填'}`);
  });
};

S9.qdSetTemplate = (id) => {
  const tpl = S9.QD_TEMPLATES.find((t) => t.id === id);
  if (!tpl) return;
  S9.qdState.template = id;
  const stage = $('#board [data-qd-stage]');
  if (stage) stage.dataset.template = id;
  $$('#board .s9-qd-plate').forEach((btn) => {
    const on = btn.dataset.template === id;
    btn.dataset.on = on ? '1' : '0';
    btn.setAttribute('aria-checked', String(on));
    btn.tabIndex = on ? 0 : -1;
  });
  const name = $('#board [data-qd-template-name]');
  if (name) name.textContent = S9.qdTemplateName(id);
  S9.qdPaint();
};

S9.qdSetImposition = (id) => {
  const imp = S9.QD_IMPOSITIONS.find((x) => x.id === id);
  if (!imp) return;
  S9.qdState.imposition = id;
  $$('#board .s9-qd-layout').forEach((btn) => {
    const on = btn.dataset.imposition === id;
    btn.dataset.on = on ? '1' : '0';
    btn.setAttribute('aria-checked', String(on));
    btn.tabIndex = on ? 0 : -1;
  });
  const readout = $('#board [data-qd-print-readout]');
  if (readout) readout.textContent = `${imp.sub} · ${imp.id === 'grid' ? '4 张' : '1 张'}`;
  const note = $('#board [data-qd-print-note]');
  if (note) {
    note.textContent = imp.id === 'grid'
      ? 'A4 横向 · 2 × 2 共刀 · 12 条裁切线'
      : 'A4 竖向 · 140 × 89 mm 居中';
  }
};

S9.qdPickQso = (label) => {
  const q = S9.QD_QSOS.find((x) => x.label === label);
  if (!q) return false;
  const s = S9.qdState;
  ['to_call', 'to_grid', 'date', 'time', 'freq', 'mode', 'rst'].forEach((key) => {
    // 样本用 call / grid 命名（与日志字段一致）；卡片字段是 to_call / to_grid。
    s[key] = key === 'to_call' ? q.call : key === 'to_grid' ? q.grid : (q[key] || '');
    const input = $(`#qd-${key}`);
    if (input) input.value = s[key];
  });
  s.qso = label;
  S9.qdPaint();
  S9.toast(`已带入 ${q.call} · 7 个字段`);
  return true;
};

S9.qdJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__qdMark);
  $$('#board .s9-qd-index-row').forEach((row) => {
    row.dataset.on = '0';
    row.removeAttribute('aria-current');
  });
  $$('#board .s9-qd-plate-panel, #board .s9-qd-pull, #board .s9-qd-copy, #board .s9-qd-proof, #board .s9-qd-output, #board .s9-qd-spec')
    .forEach((el) => { el.dataset.on = '0'; });
  box.dataset.on = '1';
  const row = $(`#board .s9-qd-index-row[data-target="${CSS.escape(target)}"]`);
  if (row) {
    row.dataset.on = '1';
    row.setAttribute('aria-current', 'location');
  }
  S9.__qdMark = setTimeout(() => {
    if (box.isConnected) box.dataset.on = '0';
    if (row && row.isConnected) {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    }
  }, S9.motion.bubble);
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
};

S9.qdExport = () => {
  S9.toast(`已导出 ${S9.qdFileName()} · 1400 × 890 · 板内演示`);
};

S9.qdPrint = () => {
  const grid = S9.qdState.imposition === 'grid';
  S9.toast(grid
    ? '已调用打印 · A4 横向 · 4 张 · 12 条裁切线 · 板内演示'
    : '已调用打印 · A4 竖向 · 1 张 · 板内演示');
};

S9.B.pg_qsl_designer = () => {
  const contract = S9.routeDataContract('/qsl-designer', 'toolLog');
  const s = S9.qdState;
  const filled = S9.QD_FIELDS.filter((f) => String(s[f.key] || '').trim() !== '').length;
  const total = S9.QD_FIELDS.length;

  const head = `<div class="s9-qd-head" ${S9.attrI(1)}>
    <div class="s9-qd-head-main">
      <span class="s9-qd-kicker s9-mono">LOG / QSL PRESS</span>
      <div class="s9-qd-title-row">
        <h2 class="s9-h s9-qd-title">QSL 卡片设计</h2>
        <span class="s9-qd-title-en s9-mono">QSL CARD DESIGNER</span>
        <span class="s9-qd-count s9-mono">${S9.QD_TEMPLATES.length} 版式 · ${total} 字段 · ${S9.QD_IMPOSITIONS.length} 拼版</span>
      </div>
      <p class="s9-qd-sub">选版式，再从日志带入通联信息</p>
      <p class="s9-qd-scope">把一条通联与台站信息排进 140 × 89 mm 标准卡：预览、导出 PNG 与 A4 打印都在本机完成，不上传。</p>
    </div>
    <div class="s9-qd-head-side">
      <div class="s9-qd-spec-card" aria-label="标准卡规格">
        <span class="s9-qd-spec-card-label s9-mono">STOCK / TRIM</span>
        <b class="s9-qd-spec-card-value s9-mono">140 × 89 <i>MM</i></b>
        <span class="s9-qd-spec-card-sub s9-mono">3.5 × 5.5 IN · ≈ 254 DPI</span>
      </div>
      <div class="s9-qd-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · TOOLS', { tone: 'blue' })}</div>
    </div>
  </div>`;

  const indexRows = [
    ['qd-proof', '01', '预览', '140 : 89'],
    ['qd-plate', '02', '版式', `${S9.QD_TEMPLATES.length} 种`],
    ['qd-pull', '03', '带入', '50 条'],
    ['qd-copy', '04', '字段', `${total} 个`],
    ['qd-output', '05', '输出', 'PNG / A4'],
    ['qd-spec', '06', '规格', '3 项'],
  ];
  const index = `${F.panel('', '', `
    <span class="s9-qd-index-label s9-label">印制目录 / PRESS INDEX</span>
    <div class="s9-qd-index-list">
      ${indexRows.map(([target, no, name, count]) => `<a class="s9-qd-index-row" href="#${target}" data-act="qd-jump" data-target="${target}" data-on="0">
        <span class="s9-qd-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-qd-index-name">${name}</span>
        <span class="s9-qd-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
  `, { className: 's9-qd-index', rawBody: true, attrs: `aria-label="QSL 卡片设计页内目录" ${S9.attrI(2)}`, tag: 'nav' })}`;

  const plates = `${F.panel('', '', `
    <div class="s9-qd-panel-body">
      <div class="s9-qd-plates" role="radiogroup" aria-label="卡片版式">
        ${S9.QD_TEMPLATES.map((t, i) => S9.qdPlate(t, i)).join('')}
      </div>
      <div class="s9-qd-panel-foot">${F.note('版式只改文字位置与主色，不改字段内容；选择写入本机 qsl-card-template。')}</div>
    </div>
  `, { className: 's9-qd-plate-panel', attrs: `id="qd-plate" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('02 · 版式 / PLATE', '3 种 · 记住上次选择') })}`;

  const options = S9.QD_QSOS.map((q) => ({ text: q.label, selected: q.label === s.qso }));
  const pull = `${F.panel('', '', `
    <div class="s9-qd-panel-body">
      ${F.field({
        id: 'qd-qso',
        label: '从日志填入一条通联',
        control: F.selectPop({
          id: 'qd-qso',
          value: s.qso || '选择通联',
          label: '从日志填入一条通联',
          options,
        }),
      })}
      <div class="s9-qd-receipt">
        <i class="s9-qd-receipt-dot" data-qd-receipt-dot data-on="${s.qso ? '1' : '0'}" aria-hidden="true"></i>
        <span data-qd-receipt>${S9.qdReceiptText(s.qso)}</span>
      </div>
      <div class="s9-qd-panel-foot">${F.note('带入对方呼号 / 网格 / 日期 / 时间 / 频率 / 模式 / RST；RST 取发出的报告，空则借用收到的；手改字段不回写日志。')}</div>
    </div>
  `, { className: 's9-qd-pull', attrs: `id="qd-pull" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('03 · 带入 / PULL FROM LOG', '最近 50 条 · 本地日志') })}`;

  const groups = S9.QD_GROUPS.map((g) => `<div class="s9-qd-group">
    <div class="s9-qd-group-head">
      <span class="s9-qd-group-no s9-mono" aria-hidden="true">${g.id}</span>
      <b>${g.name}</b>
      <span class="s9-qd-group-en s9-mono" aria-hidden="true">${g.en}</span>
      <span class="s9-qd-group-where">${g.where}</span>
    </div>
    <div class="s9-qd-fields s9-qd-fields--${g.keys.length}">
      ${g.keys.map((key) => S9.qdField(S9.QD_FIELDS.find((f) => f.key === key))).join('')}
    </div>
  </div>`).join('');

  const copy = `${F.panel('', '', `
    <div class="s9-qd-panel-body">
      <div class="s9-qd-groups">${groups}</div>
      <div class="s9-qd-panel-foot">${F.note('首帧只在本台呼号 / 网格 / 操作员为空时从活动台站档案带入；字段本身不持久化。')}</div>
    </div>
  `, { className: 's9-qd-copy', attrs: `id="qd-copy" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('04 · 卡片信息 / CARD COPY', `${total} 字段 · 台站预填`) })}`;

  const ticks = Array.from({ length: 29 }, (_, i) => `<i${i % 5 === 0 ? ' data-major="1"' : ''}></i>`).join('');
  const cards = S9.QD_TEMPLATES.map((t) => `<div class="s9-qd-card" data-template="${t.id}">${S9.qdCardSvg(t.id)}</div>`).join('');
  const proof = `${F.panel('', '', `
    <div class="s9-qd-proof-body">
      <div class="s9-qd-stage" data-qd-stage data-template="${s.template}">
        <div class="s9-qd-ruler" aria-hidden="true">
          <span class="s9-qd-ruler-label s9-mono">0</span>
          <span class="s9-qd-ruler-ticks">${ticks}</span>
          <span class="s9-qd-ruler-label s9-mono">140 MM</span>
        </div>
        <div class="s9-qd-stage-frame">
          <span class="s9-qd-crop" data-corner="tl" aria-hidden="true"></span>
          <span class="s9-qd-crop" data-corner="tr" aria-hidden="true"></span>
          <span class="s9-qd-crop" data-corner="bl" aria-hidden="true"></span>
          <span class="s9-qd-crop" data-corner="br" aria-hidden="true"></span>
          <div class="s9-qd-card-stack">${cards}</div>
        </div>
        <span class="s9-qd-stage-side s9-mono" aria-hidden="true">89 MM</span>
      </div>
      <div class="s9-qd-proof-meta">
        <span class="s9-qd-live"><i aria-hidden="true"></i>LIVE · 150 MS 防抖</span>
        <span class="s9-qd-proof-fill s9-mono">已填 <b data-qd-filled>${filled} / ${total}</b></span>
        <span class="s9-qd-proof-size s9-mono">1400 × 890 PX</span>
      </div>
      <div class="s9-qd-proof-foot">
        <span class="s9-qd-proof-mode" data-qd-template-name>${S9.qdTemplateName(s.template)}</span>
        <span class="s9-qd-proof-sample">示意样本 · 非业务读数</span>
      </div>
      <div class="s9-qd-proof-note">${F.note('空字段不印：固定栏位标题与 73 落款保留，其余位置留白。')}</div>
    </div>
  `, { className: 's9-qd-proof', attrs: `id="qd-proof" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('01 · 卡面预览 / PROOF', '140 × 89 mm · 实时') })}`;

  const output = `${F.panel('', '', `
    <div class="s9-qd-output-body">
      <div class="s9-qd-file">
        <span class="s9-qd-file-label s9-mono">FILE</span>
        <code class="s9-qd-file-name" data-qd-file>${escText(S9.qdFileName())}</code>
        <span class="s9-qd-file-meta s9-mono">1400 × 890 · PNG · 本地</span>
      </div>
      <div class="s9-qd-actions">
        ${F.btn('导出 PNG', { variant: 'accent', act: 'qd-export', noArrow: true })}
        ${F.btn('打印', { variant: 'outline', act: 'qd-print', noArrow: true })}
      </div>
      <div class="s9-qd-print">
        <div class="s9-qd-print-head">
          <span class="s9-qd-print-label s9-label">打印方式 / IMPOSITION</span>
          <span class="s9-qd-print-readout s9-mono" data-qd-print-readout>${s.imposition === 'grid' ? 'A4 横向 · 4 张' : 'A4 竖向 · 1 张'}</span>
        </div>
        <div class="s9-qd-layouts" role="radiogroup" aria-label="打印方式">
          ${S9.QD_IMPOSITIONS.map((imp) => S9.qdImposition(imp)).join('')}
        </div>
        <p class="s9-qd-print-note" data-qd-print-note>${s.imposition === 'grid' ? 'A4 横向 · 2 × 2 共刀 · 12 条裁切线' : 'A4 竖向 · 140 × 89 mm 居中'}</p>
      </div>
      <div class="s9-qd-output-foot">${F.note('打印为 140 × 89 mm 标准卡；在打印对话框里选「另存为 PDF」即可导出 PDF。')}</div>
    </div>
  `, { className: 's9-qd-output', attrs: `id="qd-output" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('05 · 输出 / OUTPUT', 'PNG · A4') })}`;

  const specCells = [
    ['CARD', '卡面', '140 × 89', 'MM', '3.5 × 5.5 IN'],
    ['IMAGE', '图像', '1400 × 890', 'PX', 'PNG · ≈ 254 DPI'],
    ['SHEET', '纸张', 'A4', '210 × 297 MM', '1 张 / 4 张 · 12 条裁切线'],
  ];
  const specs = `${F.panel('', '', `
    <div class="s9-qd-spec-body">
      <div class="s9-qd-spec-grid">
        ${specCells.map(([tag, name, value, unit, note]) => `<div class="s9-qd-spec-cell">
          <span class="s9-qd-spec-tag s9-mono">${tag}</span>
          <span class="s9-qd-spec-name">${name}</span>
          <b class="s9-qd-spec-value s9-mono">${value}<i>${unit}</i></b>
          <span class="s9-qd-spec-note">${note}</span>
        </div>`).join('')}
      </div>
      ${F.note('全部在浏览器本机完成：不写 URL、不上传、不发业务请求；导出是浏览器下载，打印走浏览器对话框。')}
    </div>
  `, { className: 's9-qd-spec', attrs: `id="qd-spec" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('06 · 输出规格 / SPECS', '3 项规格 · 本地输出') })}`;

  // 状态矩阵是设计板附页，不进产品页的六个读点；产品行为以数据契约与 §4.7 为准。
  const states = `${F.panel('', '', `
    <div class="s9-qd-states-body">
      <div class="s9-qd-table-wrap" tabindex="0" role="region" aria-label="QSL 设计器状态表（可横向滚动）">
        ${F.table(['状态', '触发', '页面表现'], [
          ['首帧 · 台站有档案', '进入 /qsl-designer', '本台呼号 / 网格 / 操作员预填；其余字段为空；预览立即绘制。'],
          ['首帧 · 台站为空', '本机没有活动台站', '11 字段全空；卡面只留固定标题与 73；仍可导出与打印。'],
          ['从日志带入', '选择最近 50 条之一', '对方呼号 / 网格 / 日期 / 时间 / 频率 / 模式 / RST 一次填好。'],
          ['连续输入', '在任一字段键入', '停止 150 ms 后重画预览；输入不被阻塞。'],
          ['换版式', '点 3 种版式之一', '文字位置与主色改变，内容不变；选择写 qsl-card-template。'],
          ['换拼版', '点 1 张 / 4 张', 'A4 竖向 1 张 ↔ A4 横向 4 张 + 12 条裁切线；写 qsl-card-imposition。'],
          ['日志为空', 'logbook 没有记录', '下拉位置显示「暂无记录，添加第一条通联日志吧。」；字段仍可手填。'],
          ['渲染失败', '导出时 canvas → PNG 失败', 'Toast「生成失败，请重试。」；预览保持上一帧。'],
          ['刷新', '重新进入页面', '版式 / 拼版保留；字段回到台站档案与空值。'],
        ], { density: 'compact' })}
      </div>
      ${F.note('状态矩阵只用于评审与落地核对，不作为产品页面的一块内容。')}
    </div>
  `, { className: 's9-qd-states-panel', rawBody: true, head: F.panelHead('状态矩阵 / STATES', '9 种 · 设计板附页') })}`;

  const wire = (tag, title, note, kind) => `<div class="s9-qd-wire" data-kind="${kind}">
    <div class="s9-qd-wire-head"><span class="s9-mono">${tag}</span><b>${title}</b></div>
    <div class="s9-qd-wire-body" aria-hidden="true">
      <span class="s9-qd-wire-headline"></span>
      <div class="s9-qd-wire-cols">
        <span class="s9-qd-wire-stack"><i></i><i></i><i></i></span>
        <span class="s9-qd-wire-card"></span>
      </div>
      <span class="s9-qd-wire-wide"></span>
    </div>
    <p class="s9-qd-wire-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-qd-wire-grid">
      ${wire('≥ 900', '双栏并视', '左栏版式 / 带入 / 字段，右栏卡面 / 输出；目录 6 列。', 'desktop')}
      ${wire('720–899', '单栏先卡面', '卡面 → 版式 → 带入 → 字段 → 输出；左栏与卡面同宽（≤680px）。', 'tablet')}
      ${wire('< 720', '手机印制台', '卡面 → 版式 → 字段 → 输出；版式单列，字段 2 列；目录 2 行。', 'mobile')}
    </div>
    <div class="s9-qd-layouts-foot">${F.note('两档单栏都先给卡面，再改内容，最后输出；手机档仅重排，不隐藏任何字段或按钮。')}</div>
  `, { className: 's9-qd-layouts-panel', rawBody: true, head: F.panelHead('版式矩阵 / LAYOUTS', '桌面 · 720 · 390') })}`;

  const contractRows = [
    ['页面元数据', '路径 / 标题 / 分组 / 签名', 'crates/core/src/registry.rs · PageSignature::Tools', F.badge('已登记', 'accent')],
    [F.mono('版式'), '3 种：经典 / 极简 / 醒目；写入 qsl-card-template', 'CardTemplate::ALL · localStorage', F.badge('本地偏好')],
    [F.mono('卡片字段'), '11 个：台站 4 / 对方 2 / 通联 5', '活动台站档案（仅空着时）+ 用户输入', F.badge('本地')],
    [F.mono('日志带入'), '最近 50 条；一次填 7 个字段；RST 发→收兜底', 'pages/log · use_log_store', F.badge('本地存档', 'green')],
    [F.mono('卡面预览'), '1400 × 890；停止输入 150 ms 后重画', 'qsl_card::layout / decor · canvas', F.badge('本地渲染')],
    [F.mono('导出 PNG'), 'qsl-card-{CALL}.png；呼号过滤非法字符', 'canvas.toDataURL · util::download', F.badge('浏览器下载')],
    [F.mono('打印'), 'A4 竖向 1 张 / 横向 4 张 + 12 条裁切线', 'qsl_sheet::sheet · Imposition', F.badge('浏览器打印')],
    [F.mono('拼版偏好'), '写入 qsl-card-imposition', 'localStorage', F.badge('本地偏好')],
    [F.mono('空态'), contract.empty, '缺数据不补 0 / 不补哈希值', F.badge('必须保持空态')],
    [F.mono('写入边界'), '不写 URL / 不发业务请求 / 不上传', 'qsl_designer.rs', F.badge('只读 + 下载')],
  ];
  const contractPanel = `${F.panel('', '', `
    <div class="s9-qd-table-wrap" tabindex="0" role="region" aria-label="QSL 设计器数据契约表（可横向滚动）">
      ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
    </div>
    ${F.note(contract.note)}
    ${F.note('本页没有加载态：数据全在本地；空态、渲染失败与刷新边界见状态矩阵附页。')}
  `, { className: 's9-qd-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-qd-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 页内目录 → 控制 / 预览 → 输出 / 状态 → 契约'],
        ['组件规范', 'F.frame · F.panelHead · F.field · F.input · F.selectPop · F.btn · F.tag · F.table'],
        ['差异清单', '本页 = 3 版式 + 最近 50 条带入 + 11 字段 + 1400×890 预览 + PNG / A4 打印；没有模板编辑器、自定义配色或批量导出。'],
        ['覆盖路由', '/qsl-designer · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-qd-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TOOLS', '工具族 · 日志与竞赛') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-qd-page" data-route-board="pg_qsl_designer" data-sig="tools"
    data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${index}
    <div class="s9-qd-desk">
      ${proof}
      <div class="s9-qd-controls">
        ${plates}
        ${pull}
        ${copy}
      </div>
      ${output}
    </div>
    ${specs}
    ${states}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
