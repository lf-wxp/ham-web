/* S9 CONSOLE · s9/src/pages/pg_cabrillo.js · 竞赛 Cabrillo 日志（/cabrillo）页面级板
   功能基线：crates/app/src/pages/cabrillo/{cabrillo_page.rs, cabrillo_generator.rs}
   ——页头标题 / 副标题；CABRILLO_CONCEPTS 4 条；CABRILLO_TIPS 4 条；
   生成器 4 个输入（本台呼号 / 竞赛 / 操作员 / 本台网格）、15 个竞赛、生成 / 下载 .cbr、
   「标记为该竞赛的通联：N 条」、未生成时的来源说明与 /contest-log 出口；
   页尾由路由外壳追加的自测 3 题与相关主题。
   数据基线：crates/core/src/cabrillo.rs、contest.rs（CONTESTS / cabrillo / score）。
   版面：页头 → 索引 → 生成器（表单 + 输出）→ 文件剖面（4 概念 / 16 行头信息 / 11 列 QSO / 记分）
        → 提交动线（4 条要点）→ 页尾外壳 → 版式状态 / 数据契约 / 族级参考。
   生成器先于格式读本：来提交的人先拿到文件，再按需读结构；概念与要点不另起同权卡片。
   板内样例行、分数与输出是读法演示；产品读本机 logbook + contest::{cabrillo, score}，
   不写 URL、不发请求，下载的是 text/plain 的 {CONTEST}.cbr。 */

/* crates/core/src/cabrillo.rs · CABRILLO_CONCEPTS（4 条，原文照录） */
S9.CB_CONCEPTS = [
  ['Cabrillo', '业余无线电竞赛提交日志的标准纯文本格式。'],
  ['头信息', '以 START-OF-LOG / END-OF-LOG 包裹，含台站与比赛信息。'],
  ['QSO 行', '每条记录：频率、模式、日期、时间、对方呼号、交换信息。'],
  ['记分', '按规则统计通联数、系数（分区 / 前缀 / 州）与总分。'],
];

/* crates/core/src/cabrillo.rs · CABRILLO_TIPS（4 条，原文照录；按提交顺序挂在动线上） */
S9.CB_TIPS = [
  '用日志软件（N1MM、DXLog 等）自动导出 Cabrillo，避免手工出错。',
  '提交前核对呼号、交换信息与时间，格式错误会被拒收。',
  '在比赛官网指定截止时间前提交日志。',
  '保留原始日志，便于申诉或核对通联有效性。',
];

/* crates/core/src/contest.rs · CONTESTS（15 个，顺序照录）
   mode 为 None 即混合；sent / rcvd 取 Exch::label()，scoring 取 Scoring 的短名；
   count 只是板内样例条数（产品取 logbook 里 CONTEST_ID 命中的实际条数）。 */
S9.CB_CONTESTS = [
  { id: 'CQ-WW-CW', name: 'CQ WW DX CW', mode: 'CW', sent: 'CQ 分区', rcvd: 'CQ 分区', scoring: '分区 / 实体系数', count: 4 },
  { id: 'CQ-WW-SSB', name: 'CQ WW DX SSB', mode: 'SSB', sent: 'CQ 分区', rcvd: 'CQ 分区', scoring: '分区 / 实体系数', count: 3 },
  { id: 'CQ-WPX-CW', name: 'CQ WPX CW', mode: 'CW', sent: '序号', rcvd: '序号', scoring: '前缀系数', count: 4 },
  { id: 'CQ-WPX-SSB', name: 'CQ WPX SSB', mode: 'SSB', sent: '序号', rcvd: '序号', scoring: '前缀系数', count: 2 },
  { id: 'ARRL-DX-CW', name: 'ARRL International DX CW', mode: 'CW', sent: '功率', rcvd: '州 / 省', scoring: '州 / 省系数', count: 4 },
  { id: 'ARRL-DX-SSB', name: 'ARRL International DX SSB', mode: 'SSB', sent: '功率', rcvd: '州 / 省', scoring: '州 / 省系数', count: 3 },
  { id: 'OTHER', name: '其他竞赛（序号交换）', mode: '混合', sent: '序号', rcvd: '交换', scoring: '每通联 1 分', count: 1 },
  { id: 'ALL-ASIAN-CW', name: 'All Asian DX CW', mode: 'CW', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数', count: 4 },
  { id: 'ALL-ASIAN-SSB', name: 'All Asian DX SSB', mode: 'SSB', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数', count: 3 },
  { id: 'JIDX-CW', name: 'JIDX CW', mode: 'CW', sent: 'CQ 分区', rcvd: '交换', scoring: '分区系数', count: 4 },
  { id: 'JIDX-SSB', name: 'JIDX SSB', mode: 'SSB', sent: 'CQ 分区', rcvd: '交换', scoring: '分区系数', count: 2 },
  { id: 'WAE-CW', name: 'WAE DX CW', mode: 'CW', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数', count: 4 },
  { id: 'WAE-SSB', name: 'WAE DX SSB', mode: 'SSB', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数', count: 3 },
  { id: 'IARU-HF', name: 'IARU HF 锦标赛', mode: '混合', sent: '交换', rcvd: '交换', scoring: '分区系数', count: 4 },
  { id: 'RUSSIAN-DX', name: '俄罗斯 DX', mode: '混合', sent: '序号', rcvd: 'CQ 分区', scoring: '分区系数', count: 0 },
];

/* 板内样例台站：产品首帧取活动台站档案，档案为空时这些字段就是空串。 */
S9.CB_STATION = { callsign: 'BG4ABC', operator: 'BG4ABC', grid: 'PM01' };

/* 样例 QSO：4 条 CQ WW CW 通联；其它竞赛只按 sent / rcvd 的交换类型改列值。
   日期 / 时间 / 呼号 / 频率是读法示例，不是 logbook 实测。 */
S9.CB_QSO_SAMPLE = [
  ['14020', '0010', 'JA1ABC'],
  ['14035', '0023', 'BY1AA'],
  ['21015', '0107', 'HL1ZZ'],
  ['28025', '0212', '9V1SG'],
];
S9.CB_EXCH = {
  zone: ['25', '24', '25', '28'],
  serial: ['118', '092', '007', '233'],
  state: ['CA', 'TX', 'NY', 'ON'],
  free: ['51', '14', '25', '03'],
};

/* QSO 行的 11 列：字段序即 cabrillo() 的 format! 顺序。
   tone 只决定分组的颜色，不改变数据；label 与 note 都是读法。 */
S9.CB_COLS = [
  ['频率', '14020', 'kHz', 'blue'],
  ['模式', 'CW', 'CW / PH / RY / DG', 'blue'],
  ['日期', '2026-10-31', 'UTC 日期', 'blue'],
  ['时间', '0010', 'UTC 时间', 'blue'],
  ['本台', 'BG4ABC', '呼号大写', 'accent'],
  ['RST 发', '599', '空值补 599 / 59', 'accent'],
  ['交换发', '24', '分区 / 序号 / 功率', 'accent'],
  ['对方', 'JA1ABC', '呼号大写', 'gold'],
  ['RST 收', '599', '空值补 599 / 59', 'gold'],
  ['交换收', '25', '与竞赛一致', 'gold'],
  ['发射机', '0', '固定 0', 'muted'],
];

/* 16 行头信息：cabrillo() 的写出顺序，LOCATION / NAME / SOAPBOX 本页不填（空值只留键）。
   lineNo 由渲染顺序派生，不在数据里写死。 */
S9.CB_HEADER = [
  ['START-OF-LOG', '3.0', 'file'],
  ['CREATED-BY', 'HamExamWeb', 'meta'],
  ['CONTEST', 'CQ-WW-CW', 'meta'],
  ['CALLSIGN', 'BG4ABC', 'station'],
  ['CATEGORY-OPERATOR', 'SINGLE-OP', 'cat'],
  ['CATEGORY-ASSISTED', 'NON-ASSISTED', 'cat'],
  ['CATEGORY-BAND', 'ALL', 'cat'],
  ['CATEGORY-MODE', 'CW', 'cat'],
  ['CATEGORY-POWER', 'LOW', 'cat'],
  ['CATEGORY-TRANSMITTER', 'ONE', 'cat'],
  ['CLAIMED-SCORE', '12', 'score'],
  ['GRID-LOCATOR', 'PM01', 'station'],
  ['LOCATION', '', 'station'],
  ['NAME', '', 'station'],
  ['OPERATORS', 'BG4ABC', 'station'],
  ['SOAPBOX', '', 'station'],
];

/* ---------- 板内状态与派生的演示数据 ---------- */
S9.cbState = S9.cbState || {
  contestId: 'CQ-WW-CW',
  callsign: S9.CB_STATION.callsign,
  operator: S9.CB_STATION.operator,
  grid: S9.CB_STATION.grid,
  // undefined = 首次进入，板内直接展示生成后状态；null = 已清空（切换竞赛）；对象 = 当前输出
  output: undefined,
};

S9.cbContest = (id) => S9.CB_CONTESTS.find((c) => c.id === id) || S9.CB_CONTESTS[0];

S9.cbMode = (def, i) => {
  if (def.mode === 'CW') return 'CW';
  if (def.mode === 'SSB') return 'PH';
  return i % 2 === 0 ? 'CW' : 'PH';
};

S9.cbRst = (mode) => (mode === 'PH' ? '59' : '599');

S9.cbCategoryMode = (def) => {
  if (def.mode === 'CW') return 'CW';
  if (def.mode === 'SSB') return 'SSB';
  return 'MIXED';
};

/* 交换值：sent / rcvd 的 Exch 类型只决定样例列，不改变 QSO 行结构。 */
S9.cbExchValue = (label, i, serial) => {
  if (label === 'CQ 分区') return S9.CB_EXCH.zone[i % 4];
  if (label === '序号') return serial;
  if (label === '功率') return '100';
  if (label === '州 / 省') return S9.CB_EXCH.state[i % 4];
  return S9.CB_EXCH.free[i % 4];
};

/* 样例记分：结构照 score()（点数 × 系数），系数取样例里真实出现过的类别；
   只用于板内读法演示，产品以 core 的 DXCC / 分区查表为准。 */
S9.cbScore = (def, rows) => {
  const n = rows.length;
  if (n === 0) return { qsos: 0, points: 0, mults: 0, total: 0 };
  const ppr = def.scoring === '前缀系数' || def.scoring === '州 / 省系数' ? 3 : 1;
  let mults;
  if (def.scoring === '每通联 1 分') {
    mults = 0;
  } else if (def.scoring === '前缀系数') {
    // 与 wpx_prefix 同义：取呼号里到最后一个数字为止的部分（JA1ABC → JA1，9V1SG → 9V1）
    mults = new Set(rows.map((r) => (r.dx.match(/^.*\d/) || [r.dx])[0])).size;
  } else {
    mults = new Set(rows.map((r) => r.srx)).size;
  }
  const points = n * ppr;
  return { qsos: n, points, mults, total: mults === 0 ? points : points * mults };
};

/* 生成一份与 cabrillo() 同序同格式的文本快照。
   freq / 日期 / 时间列沿用样例；头信息按当前表单值替换。 */
S9.cbBuild = (state) => {
  const def = S9.cbContest(state.contestId);
  const call = String(state.callsign || '').trim().toUpperCase();
  const operator = String(state.operator || '').trim();
  const grid = String(state.grid || '').trim().toUpperCase();
  const rows = S9.CB_QSO_SAMPLE.slice(0, def.count).map(([freq, time, dx], i) => {
    const mode = S9.cbMode(def, i);
    const serial = String(i + 1).padStart(3, '0');
    return {
      freq,
      mode,
      time,
      dx,
      serial,
      stx: S9.cbExchValue(def.sent, i, serial),
      srx: S9.cbExchValue(def.rcvd, i, serial),
      rst: S9.cbRst(mode),
    };
  });
  const score = S9.cbScore(def, rows);
  const head = [
    ['START-OF-LOG', '3.0', 'file'],
    ['CREATED-BY', 'HamExamWeb', 'meta'],
    ['CONTEST', def.id, 'meta'],
    ['CALLSIGN', call, 'station'],
    ['CATEGORY-OPERATOR', 'SINGLE-OP', 'cat'],
    ['CATEGORY-ASSISTED', 'NON-ASSISTED', 'cat'],
    ['CATEGORY-BAND', 'ALL', 'cat'],
    ['CATEGORY-MODE', S9.cbCategoryMode(def), 'cat'],
    ['CATEGORY-POWER', 'LOW', 'cat'],
    ['CATEGORY-TRANSMITTER', 'ONE', 'cat'],
    ['CLAIMED-SCORE', String(score.total), 'score'],
    ['GRID-LOCATOR', grid, 'station'],
    ['LOCATION', '', 'station'],
    ['NAME', '', 'station'],
    ['OPERATORS', operator || call, 'station'],
    ['SOAPBOX', '', 'station'],
  ];
  // 与 contest.rs 的 format! 同宽：call 13、rst 3、交换 6、对方 13，行尾固定发射机 0。
  const qso = rows.map((r) => ({
    kind: 'qso',
    text: `QSO: ${r.freq.padStart(5)} ${r.mode} 2026-10-31 ${r.time} ${call.padEnd(13)} ${r.rst.padStart(3)} ${r.stx.padEnd(6)} ${r.dx.padEnd(13)} ${r.rst.padStart(3)} ${r.srx.padEnd(6)} 0`.trimEnd(),
  }));
  return {
    def,
    call,
    operator,
    grid,
    score,
    qsos: rows.length,
    lines: [
      ...head.map(([key, value, kind]) => ({ kind, text: value ? `${key}: ${value}` : `${key}:` })),
      ...qso,
      { kind: 'file', text: 'END-OF-LOG:' },
    ],
  };
};

/* ---------- 渲染片段 ---------- */
S9.cbConcept = ([name, desc], i, target) => `<button class="s9-cb-concept" data-act="cb-jump" data-target="${target}" data-tone="${['accent', 'blue', 'gold', 'green'][i]}">
  <span class="s9-cb-concept-top">
    <span class="s9-cb-concept-no s9-mono">0${i + 1}</span>
    <span class="s9-cb-concept-name">${escText(name)}</span>
    <span class="s9-cb-concept-jump" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
  </span>
  <span class="s9-cb-concept-desc">${escText(desc)}</span>
</button>`;

S9.cbHeaderLine = ([key, value, kind], i, offset = 0) => `<li class="s9-cb-hline" data-kind="${kind}">
  <span class="s9-cb-hno s9-mono" aria-hidden="true">${String(i + offset + 1).padStart(2, '0')}</span>
  <code class="s9-cb-hcode"><span class="s9-cb-key">${escText(key)}</span>:${value ? ` <span class="s9-cb-val">${escText(value)}</span>` : ''}</code>
  ${value ? '' : '<span class="s9-cb-null">空值</span>'}
</li>`;

S9.cbOutputLine = ({ kind, text }, i) => `<div class="s9-cb-line" data-kind="${kind}">
  <span class="s9-cb-lno s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
  <code>${escText(text)}</code>
</div>`;

S9.cbEmptyOutput = () => `<div class="s9-cb-empty">
  <div class="s9-cb-ghost" aria-hidden="true">
    <span class="s9-cb-ghost-line">START-OF-LOG: 3.0</span>
    <span class="s9-cb-ghost-line">QSO: 14020 CW 2026-10-31 0010 BG4ABC 599 24 JA1ABC 599 25 0</span>
    <span class="s9-cb-ghost-line">END-OF-LOG:</span>
  </div>
  <div class="s9-cb-steps" aria-label="生成步骤">
    <span class="s9-cb-step"><i class="s9-mono">01</i>选择竞赛</span>
    <span class="s9-cb-step-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
    <span class="s9-cb-step"><i class="s9-mono">02</i>生成 Cabrillo</span>
    <span class="s9-cb-step-arrow" aria-hidden="true">${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
    <span class="s9-cb-step"><i class="s9-mono">03</i>下载 .cbr</span>
  </div>
  <p class="s9-cb-empty-source">读取通联日志中带对应 CONTEST_ID 的记录（含交换信息与自报分数）。比赛时推荐直接用
    <a href="#/aux" data-act="go" data-board="aux">竞赛录入</a>：自动序号、实时查重，结束后一键导出。</p>
</div>`;

S9.cbResultOutput = (built) => {
  const file = built.def.id;
  return `<div class="s9-cb-result">
  <div class="s9-cb-readout" aria-label="输出读数">
    <div class="s9-cb-readout-cell"><span>通联</span><b>${built.qsos}</b><i>条</i></div>
    <div class="s9-cb-readout-cell" data-tone="accent"><span>自报分数</span><b>${built.score.total}</b><i>CLAIMED-SCORE</i></div>
    <div class="s9-cb-readout-cell"><span>文件行数</span><b>${built.lines.length}</b><i>行</i></div>
  </div>
  <div class="s9-cb-code" tabindex="0" role="region" aria-label="${file}.cbr 的生成结果（可横向滚动）">
    ${built.lines.map(S9.cbOutputLine).join('')}
  </div>
  <div class="s9-cb-result-foot">
    <span>${built.qsos === 0 ? '0 条 QSO · 只生成头信息与 END-OF-LOG' : '按时间排序 · 重复不计分'}</span>
    <span class="s9-cb-sample-tag">样例台站 · 板内演示</span>
  </div>
</div>`;
};

S9.cbOutputHtml = (output) => (output ? S9.cbResultOutput(output) : S9.cbEmptyOutput());

/* ---------- 板内动作：生成 / 下载 / 换竞赛 / 索引跳转 ---------- */
S9.cbSyncChrome = (def, output) => {
  const count = def.count;
  const countEl = document.getElementById('cb-count');
  if (countEl) countEl.textContent = `${count} 条`;
  const meta = document.getElementById('cb-contest-meta');
  if (meta) {
    meta.innerHTML = [
      `<span class="s9-cb-metachip" data-tone="blue">${escText(def.mode)}</span>`,
      `<span class="s9-cb-metachip">交换 ${escText(def.sent)} / ${escText(def.rcvd)}</span>`,
      `<span class="s9-cb-metachip">系数 ${escText(def.scoring)}</span>`,
    ].join('');
  }
  const fileEl = document.getElementById('cb-file-name');
  if (fileEl) fileEl.textContent = `${def.id}.cbr`;
  const stateEl = document.getElementById('cb-state');
  if (stateEl) {
    stateEl.dataset.on = output ? '1' : '0';
    stateEl.textContent = output ? `已生成 · ${output.lines.length} 行` : '未生成';
  }
  const lamp = document.getElementById('cb-lamp');
  if (lamp) lamp.dataset.on = output ? '1' : '0';
  const dl = document.getElementById('cb-download');
  if (dl) {
    dl.disabled = !output;
    dl.setAttribute('aria-disabled', String(!output));
  }
  const note = document.getElementById('cb-action-note');
  if (note) note.textContent = output ? `下载 ${def.id}.cbr · text/plain` : `生成后可下载 · 文件名 ${def.id}.cbr`;
};

S9.cbGenerate = () => {
  const state = S9.cbState;
  const read = (id, key) => {
    const el = document.getElementById(id);
    if (el) state[key] = el.value;
  };
  read('cb-callsign', 'callsign');
  read('cb-operator', 'operator');
  read('cb-grid', 'grid');
  const def = S9.cbContest(state.contestId);
  const built = S9.cbBuild(state);
  state.output = built;
  const out = document.getElementById('cb-output');
  if (out) out.innerHTML = S9.cbResultOutput(built);
  S9.cbSyncChrome(def, built);
  S9.toast(`已生成 · ${def.id}.cbr · ${built.lines.length} 行`);
};

S9.cbDownload = () => {
  const output = S9.cbState.output;
  if (!output) {
    S9.toast('先生成 Cabrillo');
    return;
  }
  // 设计板不落真实文件：产品走 download_text(name, text, text/plain)
  S9.toast(`下载 ${output.def.id}.cbr · 板内演示`);
};

S9.cbPickByName = (name) => {
  const def = S9.CB_CONTESTS.find((c) => c.name === name);
  if (!def) return false;
  S9.cbState.contestId = def.id;
  // 与产品一致：换竞赛把已生成结果清空，下载随之禁用；输入值保留。
  S9.cbState.output = null;
  const out = document.getElementById('cb-output');
  if (out) out.innerHTML = S9.cbEmptyOutput();
  S9.cbSyncChrome(def, null);
  S9.toast(`已切到 ${def.name} · 输出已清空`);
  return true;
};

S9.cbJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__cbMark);
  $$('#board .s9-cb-index-row').forEach((row) => {
    row.dataset.on = '0';
    row.removeAttribute('aria-current');
  });
  $$('#board .s9-cb-zone, #board .s9-cb-score, #board .s9-cb-anatomy, #board .s9-cb-gen, #board .s9-cb-submit, #board .s9-cb-after')
    .forEach((el) => { el.dataset.on = '0'; });
  box.dataset.on = '1';
  const row = $(`#board .s9-cb-index-row[data-target="${CSS.escape(target)}"]`);
  if (row) {
    row.dataset.on = '1';
    row.setAttribute('aria-current', 'location');
  }
  S9.__cbMark = setTimeout(() => {
    if (box.isConnected) box.dataset.on = '0';
    if (row && row.isConnected) {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    }
  }, S9.motion.bubble);
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
};

S9.B.pg_cabrillo = () => {
  const totalConcepts = S9.CB_CONCEPTS.length;
  const totalTips = S9.CB_TIPS.length;
  const totalContests = S9.CB_CONTESTS.length;
  const totalCols = S9.CB_COLS.length;
  const totalHeader = S9.CB_HEADER.length;
  const sampleRows = 4;
  const sampleLines = totalHeader + sampleRows + 1;
  const contract = S9.routeDataContract('/cabrillo', 'operating');

  const def = S9.cbContest(S9.cbState.contestId);
  if (S9.cbState.output === undefined) S9.cbState.output = S9.cbBuild(S9.cbState);
  const output = S9.cbState.output;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-cb-head" ${S9.attrI(1)}>
    <div class="s9-cb-head-main">
      <span class="s9-cb-kicker s9-mono">OPERATING / CABRILLO</span>
      <div class="s9-cb-title-row">
        <h2 class="s9-h s9-cb-title">竞赛 Cabrillo 日志</h2>
        <span class="s9-cb-title-mod s9-mono">竞赛提交 / CONTEST LOG</span>
        <span class="s9-cb-count s9-mono">${totalConcepts} 条格式概念 · ${totalTips} 条提交要点 · ${totalContests} 个竞赛 · 1 台生成器</span>
      </div>
      <p class="s9-cb-sub">标准格式 · 记分 · 提交</p>
      <p class="s9-cb-scope">把通联日志里带对应 CONTEST_ID 的记录导出为可提交的 <b>.cbr</b>；比赛录入、实时查重与自动序号在
        <a href="#/aux" data-act="go" data-board="aux">竞赛录入</a>，本页负责格式、生成与提交边界。</p>
    </div>
    <div class="s9-cb-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('LOCAL · 本地日志', { tone: 'blue' })}</div>
      <span class="s9-cb-head-sample s9-mono" aria-hidden="true">QSO: 14020 CW 2026-10-31 0010 BG4ABC 599 24 JA1ABC 599 25 0</span>
      <p class="s9-note">样例 QSO 行 · ${totalCols} 列 · 最后一位是发射机</p>
    </div>
  </div>`;

  /* ---------- 索引 ---------- */
  const index = `${F.panel('', '', `
    <span class="s9-cb-index-label">提交台 / INDEX</span>
    <div class="s9-cb-index-list">
      ${[
        ['cb-generate', '01', '生成器', `${totalContests} 个竞赛`],
        ['cb-anatomy', '02', '文件剖面', `${totalConcepts} 条概念`],
        ['cb-qso', '03', 'QSO 行', `${totalCols} 列`],
        ['cb-score', '04', '记分', '4 项读数'],
        ['cb-submit', '05', '提交动线', `${totalTips} 步`],
        ['cb-after', '06', '页尾', '3 题 + 3 主题'],
      ].map(([target, no, name, count]) => `<a class="s9-cb-index-row" href="#${target}" data-act="cb-jump" data-target="${target}" data-on="0">
        <span class="s9-cb-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-cb-index-name">${name}</span>
        <span class="s9-cb-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
  `, { className: 's9-cb-index', rawBody: true, attrs: `aria-label="竞赛 Cabrillo 日志页内索引" ${S9.attrI(2)}`, tag: 'nav' })}`;

  /* ---------- 生成器：表单 + 输出 ---------- */
  const fields = `<div class="s9-cb-fields">
    ${F.field({
      id: 'cb-callsign',
      label: '本台呼号',
      control: F.input({
        id: 'cb-callsign',
        value: escText(S9.cbState.callsign),
        ariaLabel: '本台呼号',
        placeholder: 'BG4ABC',
        extra: 'data-cb-field="callsign" autocomplete="off" spellcheck="false"',
      }),
    })}
    ${F.field({
      id: 'cb-contest',
      label: '竞赛',
      control: F.selectPop({
        id: 'cb-contest',
        value: def.name,
        label: '竞赛',
        options: S9.CB_CONTESTS.map((c) => ({ text: c.name, selected: c.id === def.id })),
      }),
    })}
    ${F.field({
      id: 'cb-operator',
      label: '操作员',
      control: F.input({
        id: 'cb-operator',
        value: escText(S9.cbState.operator),
        ariaLabel: '操作员',
        placeholder: 'BG4ABC',
        extra: 'data-cb-field="operator" autocomplete="off" spellcheck="false"',
      }),
    })}
    ${F.field({
      id: 'cb-grid',
      label: '本台网格',
      control: F.input({
        id: 'cb-grid',
        value: escText(S9.cbState.grid),
        ariaLabel: '本台网格',
        placeholder: 'PM01',
        extra: 'data-cb-field="grid" autocomplete="off" spellcheck="false"',
      }),
    })}
  </div>`;

  const generator = `${F.panel('', '', `
    <div class="s9-cb-gen-body">
      <div class="s9-cb-form">
        <div class="s9-cb-form-head">
          <span class="s9-cb-form-no s9-mono">INPUT / 01</span>
          <span class="s9-cb-form-note">台站默认值取活动台站档案，可改</span>
        </div>
        ${fields}
        <div class="s9-cb-contest-meta" id="cb-contest-meta">${[
          `<span class="s9-cb-metachip" data-tone="blue">${escText(def.mode)}</span>`,
          `<span class="s9-cb-metachip">交换 ${escText(def.sent)} / ${escText(def.rcvd)}</span>`,
          `<span class="s9-cb-metachip">系数 ${escText(def.scoring)}</span>`,
        ].join('')}</div>
        <div class="s9-cb-source">
          <div class="s9-cb-source-row">
            <span class="s9-cb-source-label s9-label">SOURCE</span>
            <span class="s9-cb-source-text">日志中标记为该竞赛的通联：<b id="cb-count">${def.count} 条</b></span>
          </div>
          <a class="s9-cb-source-link" href="#/aux" data-act="go" data-board="aux">进竞赛录入核对 →</a>
        </div>
        <div class="s9-cb-actions">
          ${F.btn('生成 Cabrillo', { variant: 'accent', act: 'cb-generate', noArrow: true })}
          ${F.btn('下载 .cbr', {
            variant: 'outline',
            act: 'cb-download',
            noArrow: true,
            disabled: !output,
            extra: `id="cb-download" aria-disabled="${output ? 'false' : 'true'}"`,
          })}
        </div>
        <p class="s9-cb-action-note" id="cb-action-note">${output ? `下载 ${def.id}.cbr · text/plain` : `生成后可下载 · 文件名 ${def.id}.cbr`}</p>
      </div>

      <div class="s9-cb-output" aria-live="polite">
        <div class="s9-cb-out-head">
          <span class="s9-cb-out-file">
            <i class="s9-cb-lamp" id="cb-lamp" data-on="${output ? '1' : '0'}" aria-hidden="true"></i>
            <code id="cb-file-name">${def.id}.cbr</code>
          </span>
          <span class="s9-cb-out-state" id="cb-state" data-on="${output ? '1' : '0'}">${output ? `已生成 · ${output.lines.length} 行` : '未生成'}</span>
          <span class="s9-cb-out-tag s9-mono">OUTPUT / 02</span>
        </div>
        <div id="cb-output">${S9.cbOutputHtml(output)}</div>
      </div>
    </div>
    <div class="s9-cb-gen-foot">${F.note('生成读取本机通联日志；不请求后端、不上传。文件名取 CONTEST 值，内容是 text/plain。')}</div>
  `, { className: 's9-cb-gen', attrs: `id="cb-generate" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('生成器 / SUBMIT DESK', '读取本地日志 · 生成 .cbr · 不上传') })}`;

  /* ---------- 文件剖面：4 概念 + 头信息 + QSO 行 + 记分 ---------- */
  const concepts = `<div class="s9-cb-concepts" role="list" aria-label="${totalConcepts} 条格式概念">
    ${S9.CB_CONCEPTS.map((item, i) => `<div role="listitem">${S9.cbConcept(item, i, ['cb-anatomy', 'cb-header', 'cb-qso', 'cb-score'][i])}</div>`).join('')}
  </div>`;

  const headerLines = `<div class="s9-cb-lines">
    <ol class="s9-cb-hcol" aria-label="头信息第 1 至 10 行">
      ${S9.CB_HEADER.slice(0, 10).map((row, i) => S9.cbHeaderLine(row, i)).join('')}
    </ol>
    <ol class="s9-cb-hcol" aria-label="头信息第 11 至 16 行">
      ${S9.CB_HEADER.slice(10).map((row, i) => S9.cbHeaderLine(row, i, 10)).join('')}
    </ol>
  </div>`;

  const qsoCols = `<ol class="s9-cb-cols" aria-label="QSO 行的 ${totalCols} 列">${S9.CB_COLS.map(([label, value, note, tone]) => `<li class="s9-cb-col" data-tone="${tone}">
    <span class="s9-cb-col-label">${escText(label)}</span>
    <b class="s9-cb-col-value s9-mono">${escText(value)}</b>
    <span class="s9-cb-col-note">${escText(note)}</span>
  </li>`).join('')}</ol>`;

  const score = `<div class="s9-cb-score" id="cb-score" tabindex="-1">
    <div class="s9-cb-score-main">
      <span class="s9-cb-score-kicker s9-mono">记分 / SCORE</span>
      <div class="s9-cb-score-eq">
        <b>4</b><span>点数</span><i aria-hidden="true">×</i><b>3</b><span>系数</span><i aria-hidden="true">=</i><b class="s9-cb-score-total">12</b><span>自报分数</span>
      </div>
      <p>${escText(S9.CB_CONCEPTS[3][1])}</p>
    </div>
    <div class="s9-cb-score-cells">
      <div><span>通联</span><b>4</b></div>
      <div><span>点数</span><b>4</b></div>
      <div><span>系数</span><b>3</b></div>
      <div data-tone="accent"><span>自报分数</span><b>12</b></div>
    </div>
    <p class="s9-cb-score-note">样例记分 · 重复通联不计入；最终成绩以主办方核对为准。CLAIMED-SCORE 写在第 11 行。</p>
  </div>`;

  const anatomy = `${F.panel('', '', `
    <div class="s9-cb-anatomy-body">
      ${concepts}
      <div class="s9-cb-sheet" role="group" aria-label="Cabrillo 文件结构：${totalHeader} 行头信息、${sampleRows} 条 QSO 行、END-OF-LOG">
        <div class="s9-cb-sheet-bar">
          <span class="s9-cb-sheet-file s9-mono">CQ-WW-CW.cbr</span>
          <span class="s9-cb-sheet-meta s9-mono">${sampleLines} 行 · ${sampleRows} 条 QSO</span>
          ${F.tag('SAMPLE · 非实测', { tone: 'gold' })}
        </div>

        <section class="s9-cb-zone" id="cb-header" tabindex="-1" aria-labelledby="cb-header-title">
          <div class="s9-cb-zone-head">
            <span class="s9-cb-zone-no s9-mono">01</span>
            <h3 class="s9-cb-zone-title" id="cb-header-title">头信息</h3>
            <span class="s9-cb-zone-en s9-mono">HEADER · ${totalHeader} LINES</span>
            <span class="s9-cb-zone-note">START-OF-LOG → SOAPBOX</span>
          </div>
          ${headerLines}
          <p class="s9-cb-zone-note-line">LOCATION / NAME / SOAPBOX 本页不填，空值只留键名；OPERATORS 为空时回落本台呼号。</p>
        </section>

        <section class="s9-cb-zone" id="cb-qso" tabindex="-1" aria-labelledby="cb-qso-title">
          <div class="s9-cb-zone-head">
            <span class="s9-cb-zone-no s9-mono">02</span>
            <h3 class="s9-cb-zone-title" id="cb-qso-title">QSO 行</h3>
            <span class="s9-cb-zone-en s9-mono">QSO LINE · ${totalCols} COLUMNS</span>
            <span class="s9-cb-zone-note">每条通联一行 · 日期与时间是 UTC</span>
          </div>
          <div class="s9-cb-raw" tabindex="0" role="region" aria-label="样例 QSO 行（可横向滚动）">
            <code>QSO: 14020 CW 2026-10-31 0010 BG4ABC 599 24 JA1ABC 599 25 0</code>
          </div>
          ${qsoCols}
          <p class="s9-cb-zone-note-line">频率有 MHz 值时 ×1000，缺频率取波段下沿；RST 为空时按模式补 599 / 59；行尾的 0 是发射机。</p>
        </section>

        <div class="s9-cb-end" aria-label="文件结束">
          <span class="s9-cb-end-no s9-mono">${totalHeader + sampleRows + 1}</span>
          <code>END-OF-LOG:</code>
          <span class="s9-cb-end-note">文件结束 · 后面不再有 QSO 行</span>
        </div>
      </div>
      ${score}
    </div>
    <div class="s9-cb-anatomy-foot">${F.note('概念、头信息字段顺序与 QSO 列序照录 core；样例行、样例分数与行号用于读法演示，不是 logbook 实测。')}</div>
  `, { className: 's9-cb-anatomy', attrs: `id="cb-anatomy" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('文件剖面 / FILE ANATOMY', `${totalConcepts} 条概念 · ${totalHeader} 行头信息 · ${totalCols} 列 QSO 行`) })}`;

  /* ---------- 提交动线：4 条要点 ---------- */
  const flow = `${F.panel('', '', `
    <ol class="s9-cb-flow">
      ${[
        ['accent', '本页', '导出', S9.CB_TIPS[0], '生成器 + 下载 .cbr；比赛时也可在竞赛录入里一键导出。'],
        ['blue', '手工', '核对', S9.CB_TIPS[1], '三项：呼号 · 交换信息 · 时间。'],
        ['gold', '官网', '提交', S9.CB_TIPS[2], '以比赛官网的截止时间为准。'],
        ['muted', '本地', '留档', S9.CB_TIPS[3], '原始日志与导出的 .cbr 各留一份。'],
      ].map(([tone, who, title, tip, note], i) => `<li class="s9-cb-flow-step" data-tone="${tone}">
        <div class="s9-cb-flow-top">
          <span class="s9-cb-flow-no s9-mono">0${i + 1}</span>
          <span class="s9-cb-flow-who">${who}</span>
        </div>
        <h3 class="s9-cb-flow-title">${title}</h3>
        <p class="s9-cb-flow-tip">${escText(tip)}</p>
        <span class="s9-cb-flow-note">${escText(note)}</span>
      </li>`).join('')}
    </ol>
    <div class="s9-cb-submit-foot">${F.note('第 2–4 步在站外完成；本页只提供 .cbr 与核对清单。')}</div>
  `, { className: 's9-cb-submit', attrs: `id="cb-submit" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('提交动线 / SUBMISSION FLOW', `${totalTips} 步 · 只有第 1 步在页内`) })}`;

  /* ---------- 页尾外壳 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-cb-after-body">
      <div class="s9-cb-after-cell">
        <span class="s9-cb-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p>按 /cabrillo → 操作 从 A 类题库抽 3 题；作答即判分，可换一组。旧页面这块 797px（移动 1,207px），新版仍由外壳渲染，本板只标位置。</p>
        <span class="s9-cb-after-tag">TopicQuiz · 本地题库</span>
      </div>
      <div class="s9-cb-after-cell">
        <span class="s9-cb-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p>生成前后都可以从这里离开本页；三条相关主题与产品登记一致。</p>
        <div class="s9-cb-after-topics">
          <a class="s9-cb-topic" href="#/pg_contest" data-act="go" data-board="pg_contest">通联竞赛</a>
          <a class="s9-cb-topic" href="#/pg_logging_software" data-act="go" data-board="pg_logging_software">日志与竞赛软件</a>
          <a class="s9-cb-topic" href="#/log" data-act="go" data-board="log">通联日志</a>
        </div>
      </div>
    </div>
    <div class="s9-cb-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-cb-after', attrs: `id="cb-after" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('页尾外壳 / AFTER', '路由外壳追加 · 行为不变') })}`;

  /* ---------- 版式与状态（设计板专用） ---------- */
  const states = `${F.panel('', '', `
    <div class="s9-cb-states-body">
      <div class="s9-cb-table-wrap" tabindex="0" role="region" aria-label="版式与输出状态表（可横向滚动）">
        ${F.table(['状态', '呈现', '约束'], [
          ['桌面 ≥ 1024', '生成器 380px 表单 + 1fr 输出；概念 4 列、头信息 2 列、QSO 11 列、提交动线 4 列', '代码区按需横向滚动，页面不横滚'],
          ['平板 721–1024', '生成器表单在上、输出在下；概念 2 列、头信息 2 列、QSO 6 列、提交动线 2 列', '不折叠字段，不缩字'],
          ['窄屏 ≤ 720', '生成器单列；字段单列；概念 1–2 列、QSO 3 列、提交动线单列；读数 3 列', '页面无横向滚动；代码区可横滚'],
          ['未生成', '输出区虚线文件骨架 + 三步（选竞赛 / 生成 / 下载）+ 来源说明', '下载按钮禁用；说明始终可见'],
          ['已生成', '文件名 + 状态灯 + 行数 + 通联 / 自报分数 / 文件行数 + 带行号的文本', '下载可用'],
          ['0 条 QSO', '计数 0 条；仍生成 16 行头信息 + END-OF-LOG（17 行），没有 QSO 行', '不报错，不补假记录'],
          ['切换竞赛', '输出清空、状态回到未生成、下载禁用；四个输入值保留', '与产品一致：change 竞赛才清空'],
        ], { density: 'compact' })}
      </div>
      <div class="s9-cb-statechips">
        <span class="s9-cb-statechip" data-tone="muted"><i aria-hidden="true"></i>未生成 · 虚线骨架 + 三步</span>
        <span class="s9-cb-statechip" data-tone="green"><i aria-hidden="true"></i>已生成 · 文件 + 读数</span>
        <span class="s9-cb-statechip" data-tone="gold"><i aria-hidden="true"></i>0 条 · 只有头信息与 END</span>
        <span class="s9-cb-statechip" data-tone="blue"><i aria-hidden="true"></i>下载 · 未生成禁用 / 已生成可用</span>
      </div>
    </div>
    <div class="s9-cb-states-foot">${F.note('本页没有加载 / 错误态：生成在本机同步完成，不请求后端；唯一失败分支是生成前点下载，按钮本身即禁用。')}</div>
  `, { className: 's9-cb-states', rawBody: true, head: F.panelHead('版式与输出状态 / LAYOUT & STATES', '3 档重排 · 4 种输出状态') })}`;

  /* ---------- 数据契约（设计板专用） ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-cb-contract-body">
      <div class="s9-cb-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], [
          [F.mono('页面元数据'), '/cabrillo · 通联 · 活动 / operating · PageSignature::Log', 'registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('概念'), `${totalConcepts} 条：Cabrillo / 头信息 / QSO 行 / 记分`, 'cabrillo::CABRILLO_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('要点'), `${totalTips} 条：导出 / 核对 / 提交 / 留档`, 'cabrillo::CABRILLO_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('竞赛'), `${totalContests} 个：id / 名称 / 模式 / 交换 / 记分`, 'contest::CONTESTS', F.badge('静态数据', 'accent')],
          [F.mono('生成器输入'), '4 个：本台呼号 / 竞赛 / 操作员 / 本台网格；默认取活动台站档案', 'pages/cabrillo/cabrillo_generator.rs', F.badge('本地表单')],
          [F.mono('输出'), `16 行头信息 + N 条 QSO 行 + END-OF-LOG；CLAIMED-SCORE 取 score().total`, 'contest::cabrillo', F.badge('派生')],
          [F.mono('记分'), 'qsos / dupes / points / mults / total；按 DX 一方视角简化', 'contest::score', F.badge('派生 · 待主办方核对')],
          [F.mono('日志来源'), 'logbook（localStorage）中 CONTEST_ID 命中的记录；默认日志可为空', 'pages/log · logbook', F.badge('本地存档')],
          [F.mono('下载'), '{CONTEST}.cbr · text/plain；生成后才可用', 'util::download_text', F.badge('用户动作')],
          [F.mono('页尾自测'), '/cabrillo → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS', F.badge('外壳')],
          [F.mono('相关主题'), '通联竞赛 / 日志与竞赛软件 / 通联日志', 'related::RELATED', F.badge('外壳')],
          [F.mono('多语言'), 'log.* 与 shell.cabrillo-logs 走 zh / en / es 词典', 'data/i18n', F.badge('译文层')],
          [F.mono('空态策略'), '未生成 / 0 条 QSO / 切换竞赛清空；没有加载与错误态', '页面内状态机', F.badge('3 种状态')],
          [F.mono('写入边界'), '下载写文件；不写 URL / 不发请求 / 不上传', '页面无参数与业务请求', F.badge('只读日志')],
          [F.mono('读数口径'), `${totalConcepts} / ${totalTips} / ${totalContests} 由数组长度派生；样例行、分数与行号是示意`, 'S9.CB_* 常量', F.badge('派生')],
        ], { density: 'compact' })}
      </div>
      ${F.note(contract.note)}
      ${F.note('样例台站 BG4ABC / PM01、4 条 CQ WW CW 通联与 12 分只用于读法演示；产品取 logbook 的实际记录与 score() 的实际结果。')}
      ${F.note('页尾自测 / 相关主题由 路由外壳追加，不属于本页数据契约；本页不读题库、不写存档。')}
    </div>
  `, { className: 's9-cb-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考（设计板专用） ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-cb-family-body">
      <div class="s9-cb-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头 → 索引 → 生成器 → 文件剖面 → 提交动线 → 页尾外壳 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.field · F.input · F.selectPop · F.btn · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${totalConcepts} 概念 + ${totalTips} 要点 + ${totalContests} 个竞赛 + 1 台生成器 + 页尾自测 / 相关主题；无搜索 / 筛选 / 排序 / 收藏 / 编辑日志 / 上传。`],
          ['相邻页面', '/contest-log 竞赛录入；/log 通联日志；/logging-software 日志与竞赛软件；/contest 通联竞赛。本页只生成 .cbr。'],
          ['覆盖路由', '/cabrillo · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-cb-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-OPS', 'operating 族 · 竞赛提交速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-cb-page">
    ${head}
    ${index}
    ${generator}
    ${anatomy}
    ${flow}
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
