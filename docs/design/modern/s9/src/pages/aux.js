/* S9 CONSOLE · s9/src/pages/aux.js · 竞赛录入（/contest-log）页面级板
   功能基线：crates/app/src/pages/log/contest_log/{view,session,pace,analysis,scp_*,cabrillo_import,import_report}.rs
   ——页头（通联日志 / 导入 Cabrillo / 导出 Cabrillo）；未设本台呼号提示；竞赛设置（CAT / 竞赛 / 频率 / 模式 /
   我发出的交换 / 功率类别 / 本场开始 / 开新场次）；快速录入（对方呼号 / 我发 / 对方交换 / 记下 / 实时查重 /
   SCP 候选与来源）；本次记分（有效通联 / 重复 / 点数 / 乘数 / 自报总分）；本场记录（按波段计数 / 最近 50 条 /
   删除）；Cabrillo 导入回执；赛前目标与配速；赛后分析（每小时 / 空闲 / 乘数缺口）；页尾说明。
   数据基线：crates/core/src/{contest,contest_pace,contest_analysis,scp,cabrillo_import}.rs 与本地 logbook / station。
   版面：页头 → 索引 → 场次 → 录入台（录入 + 记分 / 波段）→ 本场记录 → 导入回执 → 配速 → 赛后分析 → 页尾说明
        → 版式状态 / 数据契约 / 族级参考。
   板内样例行、分数、配速与分析是读法演示；产品读本机 logbook / contest-session / IndexedDB 的 SCP 文件，
   不写 URL、不发请求；Cabrillo 导出是用户动作。 */

/* crates/core/src/contest.rs · CONTESTS（15 个，顺序照录）
   mode 为「混合」即 ContestDef.mode = None；sent / rcvd 取 Exch::label()；scoring 取 Scoring 的短名。
   count 只是板内样例条数，产品取 logbook 里 CONTEST_ID 命中的实际条数。 */
S9.CL_CONTESTS = [
  { id: 'CQ-WW-CW', name: 'CQ WW DX CW', mode: 'CW', sent: 'CQ 分区', rcvd: 'CQ 分区', scoring: '分区 / 实体系数' },
  { id: 'CQ-WW-SSB', name: 'CQ WW DX SSB', mode: 'SSB', sent: 'CQ 分区', rcvd: 'CQ 分区', scoring: '分区 / 实体系数' },
  { id: 'CQ-WPX-CW', name: 'CQ WPX CW', mode: 'CW', sent: '序号', rcvd: '序号', scoring: '前缀系数' },
  { id: 'CQ-WPX-SSB', name: 'CQ WPX SSB', mode: 'SSB', sent: '序号', rcvd: '序号', scoring: '前缀系数' },
  { id: 'ARRL-DX-CW', name: 'ARRL International DX CW', mode: 'CW', sent: '功率', rcvd: '州 / 省', scoring: '州 / 省系数' },
  { id: 'ARRL-DX-SSB', name: 'ARRL International DX SSB', mode: 'SSB', sent: '功率', rcvd: '州 / 省', scoring: '州 / 省系数' },
  { id: 'OTHER', name: '其他竞赛（序号交换）', mode: '混合', sent: '序号', rcvd: '交换', scoring: '每通联 1 分' },
  { id: 'ALL-ASIAN-CW', name: 'All Asian DX CW', mode: 'CW', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数' },
  { id: 'ALL-ASIAN-SSB', name: 'All Asian DX SSB', mode: 'SSB', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数' },
  { id: 'JIDX-CW', name: 'JIDX CW', mode: 'CW', sent: 'CQ 分区', rcvd: '交换', scoring: '分区系数' },
  { id: 'JIDX-SSB', name: 'JIDX SSB', mode: 'SSB', sent: 'CQ 分区', rcvd: '交换', scoring: '分区系数' },
  { id: 'WAE-CW', name: 'WAE DX CW', mode: 'CW', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数' },
  { id: 'WAE-SSB', name: 'WAE DX SSB', mode: 'SSB', sent: '序号', rcvd: '序号', scoring: 'DXCC 系数' },
  { id: 'IARU-HF', name: 'IARU HF 锦标赛', mode: '混合', sent: '交换', rcvd: '交换', scoring: '分区系数' },
  { id: 'RUSSIAN-DX', name: '俄罗斯 DX', mode: '混合', sent: '序号', rcvd: 'CQ 分区', scoring: '分区系数' },
];

/* crates/app/src/pages/log/contest_log/view.rs · MODES（4 种） */
S9.CL_MODES = ['CW', 'SSB', 'FT8', 'RTTY'];

/* crates/core/src/contest.rs · Exch（5 类交换） */
S9.CL_EXCH_TYPES = ['CQ 分区', '序号', '功率', '州 / 省', '交换'];

/* 板内样例台站与场次：产品取活动台站档案与 contest-session；首帧没有记录。 */
S9.CL_SESSION = {
  contestId: 'CQ-WW-CW',
  start: '2026-10-31 00:00',
  freq: '14.025',
  mode: 'CW',
  power: 'LOW',
  myExch: '24',
};

/* 15 条样例记录：14 条有效 + 1 条重复；分数按「同洲 1 分 / 跨洲 3 分」的 CQ WW 口径示意。
   dupe = 同呼号 + 同波段（混合模式竞赛再加模式大类）；产品由 contest::is_dupe 判定。 */
S9.CL_ENTRIES = [
  { time: '00:18', freq: '14025', call: 'K1ZZ', sent: '599 24', srx: '05', entity: '美国', band: '20m', points: 3, dupe: false },
  { time: '00:32', freq: '3520', call: 'LU1AA', sent: '599 24', srx: '13', entity: '阿根廷', band: '80m', points: 3, dupe: false },
  { time: '00:42', freq: '1825', call: 'YB1AA', sent: '599 24', srx: '28', entity: '印度尼西亚', band: '160m', points: 1, dupe: false },
  { time: '01:05', freq: '7025', call: 'I2AA', sent: '599 24', srx: '15', entity: '意大利', band: '40m', points: 3, dupe: false },
  { time: '01:18', freq: '14040', call: 'JA1ABC', sent: '599 24', srx: '25', entity: '日本', band: '20m', points: 0, dupe: true },
  { time: '01:32', freq: '3520', call: 'LU1AA', sent: '599 24', srx: '13', entity: '阿根廷', band: '80m', points: 3, dupe: false },
  { time: '01:50', freq: '7015', call: 'PY2XX', sent: '599 24', srx: '11', entity: '巴西', band: '40m', points: 3, dupe: false },
  { time: '02:05', freq: '3515', call: 'G4ABC', sent: '599 24', srx: '14', entity: '英国', band: '80m', points: 3, dupe: false },
  { time: '02:21', freq: '14015', call: 'ZL1AA', sent: '599 24', srx: '32', entity: '新西兰', band: '20m', points: 3, dupe: false },
  { time: '02:38', freq: '21040', call: 'VK2ZZ', sent: '599 24', srx: '30', entity: '澳大利亚', band: '15m', points: 3, dupe: false },
  { time: '02:52', freq: '14020', call: 'F5XX', sent: '599 24', srx: '14', entity: '法国', band: '20m', points: 3, dupe: false },
  { time: '03:08', freq: '7035', call: 'UA9XX', sent: '599 24', srx: '17', entity: '俄罗斯', band: '40m', points: 1, dupe: false },
  { time: '03:21', freq: '14035', call: 'DL1AA', sent: '599 24', srx: '14', entity: '德国', band: '20m', points: 3, dupe: false },
  { time: '03:45', freq: '14025', call: 'K1ZZ', sent: '599 24', srx: '05', entity: '美国', band: '20m', points: 3, dupe: false },
  { time: '03:58', freq: '21020', call: 'JA1ABC', sent: '599 24', srx: '25', entity: '日本', band: '15m', points: 1, dupe: false },
];

/* SCP 候选样例：产品由 Index::lookup 现算，本板只演示「已收录 / 包含 / 只差一位」三组。 */
S9.CL_SCP = {
  fromLog: 128,
  exact: 'JA1ABC',
  partial: ['JA1ABC', 'JA1XYZ', 'JA1QQQ', 'JA1ZZZ'],
  partialTotal: 12,
  similar: ['JA1ABD', 'JA2ABC'],
  similarTotal: 2,
  file: null,
};

/* Cabrillo 导入回执样例：产品只在导入成功后出现，并常驻到下一次导入。 */
S9.CL_IMPORT = {
  contest: 'CQ-WW-CW',
  name: 'CQ WW DX CW',
  added: 37,
  dupes: 2,
  skipped: 4,
  samples: [
    ['12', '频率', 'QSO: 14.025 CW 2026-10-31 0012 BG4ABC 599 24 JA1ABC 599 25 0'],
    ['48', '模式', 'QSO: 14020 RTTY 2026-10-31 0048 BG4ABC 599 24 K1ZZ 599 05 0'],
    ['87', '日期', 'QSO: 14020 CW 2026-13-31 0087 BG4ABC 599 24 DL1AA 599 14 0'],
  ],
  xQso: 1,
  switchedTo: '2026-10-31 00:00',
};

/* 赛后分析的样例读数：结构照 contest_analysis::analyze，值为样例场次的演示数据。 */
S9.CL_ANALYSIS = {
  best: { qsos: 4, start: '00:42' },
  hours: [
    ['00', 4, 11, 3],
    ['01', 3, 7, 2],
    ['02', 3, 6, 2],
    ['03', 3, 7, 2],
    ['04', 2, 5, 1],
  ],
  idle: [
    [42, 65],
    [110, 141],
    [201, 225],
  ],
  cross: [
    ['CQ 分区 05', '20m', '15m, 10m'],
    ['CQ 分区 17', '40m', '20m, 15m'],
    ['日本 (JA)', '15m, 20m', '10m'],
    ['德国 (DL)', '20m', '15m, 10m'],
  ],
  crossMore: 5,
  zones: [
    ['20m', 4, 36, '01, 02, 03, 04, 06'],
    ['15m', 3, 37, '02, 04, 05, 06, 07'],
    ['10m', 1, 39, '01, 02, 03, 04, 05'],
  ],
};

/* 样例呼号的实体 / 大洲 / CQ 分区：只用于板内提示与分数示意。 */
S9.CL_CALL_INFO = {
  JA1ABC: ['日本', 'AS', 25],
  HL1ZZ: ['韩国', 'AS', 25],
  '9V1SG': ['新加坡', 'AS', 28],
  K1ZZ: ['美国', 'NA', 5],
  DL1AA: ['德国', 'EU', 14],
  UA9XX: ['俄罗斯', 'AS', 17],
  F5XX: ['法国', 'EU', 14],
  VK2ZZ: ['澳大利亚', 'OC', 30],
  ZL1AA: ['新西兰', 'OC', 32],
  G4ABC: ['英国', 'EU', 14],
  PY2XX: ['巴西', 'SA', 11],
  LU1AA: ['阿根廷', 'SA', 13],
  I2AA: ['意大利', 'EU', 15],
  YB1AA: ['印度尼西亚', 'AS', 28],
};

/* 板内状态：theme 切换 / 手机预览重渲染时不丢输入与录入结果。 */
S9.clState = S9.clState || {
  contestId: S9.CL_SESSION.contestId,
  sessionStart: S9.CL_SESSION.start,
  freq: S9.CL_SESSION.freq,
  mode: S9.CL_SESSION.mode,
  power: S9.CL_SESSION.power,
  myExch: S9.CL_SESSION.myExch,
  clockMin: 260,
  entries: S9.CL_ENTRIES.map((row, i) => ({ ...row, id: `cl-${i + 1}` })),
  seq: 100,
  draft: { call: 'JA1ABC', rcvd: '25' },
  hint: { tone: 'muted', text: '日本 · AS · CQ 25' },
  target: 60,
  plannedHours: 12,
  idleMin: 30,
  scpFile: null,
};

S9.clContest = (id = S9.clState.contestId) =>
  S9.CL_CONTESTS.find(c => c.id === id) || S9.CL_CONTESTS[0];

S9.clContestByName = (name) => S9.CL_CONTESTS.find(c => c.name === name);

S9.clInfo = (call) => S9.CL_CALL_INFO[String(call || '').trim().toUpperCase()] || null;

/* CQ WW 口径示意：同实体 0 分、同洲 1 分、跨洲 3 分。 */
S9.clPointsFor = (call) => {
  const info = S9.clInfo(call);
  if (!info) return 3;
  return info[1] === 'AS' ? 1 : 3;
};

S9.clRstFor = (mode) => (String(mode).toUpperCase() === 'SSB' ? '59' : '599');

S9.clDefaultExch = (def) => {
  if (def.sent === 'CQ 分区') return '24';
  if (def.sent === '功率') return '100';
  if (def.sent === '州 / 省') return 'CA';
  if (def.sent === '序号') return '自动递增';
  return '';
};

S9.clBandOf = (freq) => {
  const n = Number.parseFloat(String(freq).replace(',', '.'));
  if (!Number.isFinite(n)) return '其他';
  if (n >= 1.8 && n <= 2.0) return '160m';
  if (n >= 3.5 && n <= 4.0) return '80m';
  if (n >= 7.0 && n <= 7.3) return '40m';
  if (n >= 10.1 && n <= 10.15) return '30m';
  if (n >= 14.0 && n <= 14.35) return '20m';
  if (n >= 18.068 && n <= 18.168) return '17m';
  if (n >= 21.0 && n <= 21.45) return '15m';
  if (n >= 24.89 && n <= 24.99) return '12m';
  if (n >= 28.0 && n <= 29.7) return '10m';
  if (n >= 50 && n <= 54) return '6m';
  return '其他';
};

S9.clNextSerial = () => {
  const max = S9.clState.entries
    .map(e => Number.parseInt(e.serial || '', 10))
    .filter(Number.isFinite)
    .reduce((a, b) => Math.max(a, b), 0);
  return String(max + 1).padStart(3, '0');
};

S9.clSentExch = (def = S9.clContest()) =>
  def.sent === '序号' ? S9.clNextSerial() : String(S9.clState.myExch || '').toUpperCase();

S9.clSentText = (def = S9.clContest()) =>
  `${S9.clRstFor(S9.clState.mode)} ${S9.clSentExch(def)}`.trim();

S9.clScore = () => {
  const valid = S9.clState.entries.filter(e => !e.dupe);
  const dupes = S9.clState.entries.length - valid.length;
  const points = valid.reduce((sum, e) => sum + Number(e.points || 0), 0);
  const mults = new Set(valid.map(e => e.srx)).size;
  return { qsos: valid.length, dupes, points, mults, total: points * mults };
};

S9.clBands = () => {
  const order = ['160m', '80m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '其他'];
  const counts = new Map();
  S9.clState.entries.forEach((e) => counts.set(e.band, (counts.get(e.band) || 0) + 1));
  return order.filter(b => counts.has(b)).map(b => [b, counts.get(b)]);
};

S9.clClock = (minutes) => {
  const n = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
};

S9.clDuration = (minutes) => {
  const n = Math.max(0, Math.round(minutes));
  if (n >= 60) return `${Math.floor(n / 60)} h ${n % 60} min`;
  return `${n} min`;
};

S9.clPace = () => {
  const target = Math.max(0, Math.round(Number(S9.clState.target) || 0));
  const plannedHours = Math.max(0, Number(S9.clState.plannedHours) || 0);
  const done = S9.clState.entries.length;
  const elapsed = Math.max(0, Number(S9.clState.clockMin) || 0);
  if (!target || !plannedHours) return null;
  const planned = plannedHours * 60;
  const expected = target * Math.min(elapsed, planned) / planned;
  const rate = elapsed > 0 ? done / (elapsed / 60) : 0;
  const projected = rate * plannedHours;
  const delta = done - expected;
  const reached = done >= target;
  const overTime = !reached && elapsed >= planned;
  const required = !reached && planned > elapsed ? (target - done) / ((planned - elapsed) / 60) : null;
  const eta = !reached && rate > 0 ? (target - done) / rate : null;
  return { target, plannedHours, done, elapsed, expected, rate, projected, delta, reached, overTime, required, eta };
};

/* ---------- 渲染片段 ---------- */
S9.clMetaChips = (def) => [
  `<span class="s9-cl-metachip" data-tone="blue">${escText(def.mode)}</span>`,
  `<span class="s9-cl-metachip">交换 ${escText(def.sent)} / ${escText(def.rcvd)}</span>`,
  `<span class="s9-cl-metachip">系数 ${escText(def.scoring)}</span>`,
].join('');

S9.clScoreHtml = () => {
  const s = S9.clScore();
  return `<div class="s9-cl-total" aria-label="自报总分 ${s.total} 分">
    <span class="s9-cl-total-label">自报总分 / CLAIMED</span>
    <b class="s9-cl-total-value" id="cl-total">${s.total}</b>
    <i>分</i>
  </div>
  <div class="s9-cl-cells" role="list" aria-label="本次记分">
    <div class="s9-cl-cell" role="listitem"><span>有效通联</span><b>${s.qsos}</b></div>
    <div class="s9-cl-cell" role="listitem"${s.dupes ? ' data-tone="gold"' : ''}><span>重复</span><b>${s.dupes}</b></div>
    <div class="s9-cl-cell" role="listitem"><span>点数</span><b>${s.points}</b></div>
    <div class="s9-cl-cell" role="listitem"><span>乘数</span><b>${s.mults}</b></div>
  </div>
  <p class="s9-cl-score-note">重复不计分；自报分数按中国台站视角简化，最终以主办方核对为准。</p>`;
};

S9.clBandsHtml = () => {
  const bands = S9.clBands();
  if (!bands.length) return '<span class="s9-cl-band" data-empty="1">—</span>';
  return bands.map(([band, n]) => `<span class="s9-cl-band">${escText(band)} <b>${n}</b></span>`).join('');
};

S9.clRowHtml = (e) => `<tr class="s9-cl-row"${e.dupe ? ' data-dupe="1"' : ''}>
  <td class="s9-mono">${escText(e.time)}</td>
  <td class="s9-mono">${escText(e.freq)}</td>
  <td class="s9-mono s9-cl-call-cell">${escText(e.call)}</td>
  <td class="s9-mono">${escText(e.sent)}</td>
  <td class="s9-mono">${escText(e.rcvd || `599 ${e.srx}`)}</td>
  <td class="s9-cl-entity">${escText(e.entity)}</td>
  <td class="s9-cl-del">${F.btn('删除', {
    variant: 'ghost',
    xs: true,
    noArrow: true,
    act: 'cl-delete',
    data: { id: e.id },
    extra: `aria-label="删除 ${escText(e.call)}"`,
  })}</td>
</tr>`;

S9.clLogHtml = () => {
  const latest = S9.clState.entries.slice(-8).reverse();
  if (!latest.length) {
    return '<tr class="s9-cl-empty-row"><td colspan="7">还没有通联，输入呼号开始吧。</td></tr>';
  }
  return latest.map(S9.clRowHtml).join('');
};

S9.clLogMeta = () => {
  const total = S9.clState.entries.length;
  return total ? `按时间倒序 · 显示最近 ${Math.min(total, 8)} / ${total} 条` : '按时间倒序 · 0 条';
};

/* 窄屏不用横向表格：同一份记录改成两行卡片，时间 / 频率 / 呼号在第一行，交换与实体在第二行。
   桌面仍用 7 列表格；卡片与表格是同一数据的两套呈现，不同时显示。 */
S9.clLogCardsHtml = () => {
  const latest = S9.clState.entries.slice(-8).reverse();
  if (!latest.length) {
    return '<p class="s9-cl-log-empty">还没有通联，输入呼号开始吧。</p>';
  }
  return latest.map(e => `<article class="s9-cl-card"${e.dupe ? ' data-dupe="1"' : ''}>
    <div class="s9-cl-card-head">
      <span class="s9-mono">${escText(e.time)}</span>
      <span class="s9-mono">${escText(e.freq)}</span>
      <b class="s9-mono">${escText(e.call)}</b>
      ${F.btn('删除', {
        variant: 'ghost',
        xs: true,
        noArrow: true,
        act: 'cl-delete',
        data: { id: e.id },
        extra: `class="s9-cl-card-del" aria-label="删除 ${escText(e.call)}"`,
      })}
    </div>
    <div class="s9-cl-card-body">
      <span>发出 <b class="s9-mono">${escText(e.sent)}</b></span>
      <span>收到 <b class="s9-mono">${escText(e.rcvd || `599 ${e.srx}`)}</b></span>
      <span class="s9-cl-card-entity">${escText(e.entity)}</span>
    </div>
  </article>`).join('');
};

S9.clHintHtml = () => {
  const tone = S9.clState.hint.tone || 'muted';
  return `<span data-tone="${tone}">${escText(S9.clState.hint.text)}</span>`;
};

S9.clScpGroupsHtml = () => {
  const typed = String(S9.clState.draft.call || '').trim().toUpperCase();
  if (!typed) {
    return '<div class="s9-cl-scp-idle">输入呼号后显示 SCP 候选（样例输入 JA1ABC）。</div>';
  }
  if (!typed.startsWith('JA1')) {
    return '<div class="s9-cl-scp-idle">样例候选只演示 JA1 前缀；产品按输入实时查 Index（日志 + 载入的 .scp）。</div>';
  }
  return `<div class="s9-cl-scp-group">
    <div class="s9-cl-scp-title"><span class="s9-cl-scp-status" data-tone="green">${escText(typed)} 在候选库里（你的日志或载入的 SCP 文件）</span><span class="s9-cl-scp-tag s9-mono">SCP · 样例</span></div>
    <div class="s9-cl-scp-caption">包含「JA1」的呼号（共 ${S9.CL_SCP.partialTotal} 个）：</div>
    <div class="s9-cl-scp-chips">
      ${S9.CL_SCP.partial.map(c => F.btn(c, { variant: 'outline', xs: true, act: 'cl-scp-pick', data: { call: c }, noArrow: true, extra: `class="s9-mono" aria-label="选用 ${c}"` })).join('')}
      <span class="s9-cl-scp-more">…还有 ${S9.CL_SCP.partialTotal - S9.CL_SCP.partial.length} 个</span>
    </div>
  </div>
  <div class="s9-cl-scp-group">
    <div class="s9-cl-scp-title"><span class="s9-cl-scp-caption">只差一位的呼号（共 ${S9.CL_SCP.similarTotal} 个）</span></div>
    <div class="s9-cl-scp-chips">
      ${S9.CL_SCP.similar.map(c => F.btn(c, { variant: 'outline', xs: true, act: 'cl-scp-pick', data: { call: c }, noArrow: true, extra: `class="s9-mono" aria-label="选用 ${c}"` })).join('')}
    </div>
  </div>`;
};

S9.clScpGroupsRefresh = () => {
  const box = document.getElementById('cl-scp-groups');
  if (!box) return;
  const typed = String(S9.clState.draft.call || '').trim();
  box.dataset.empty = typed ? '0' : '1';
  box.innerHTML = S9.clScpGroupsHtml();
};

S9.clScpSourceHtml = () => {
  const file = S9.clState.scpFile;
  const fileChip = file
    ? `<span class="s9-cl-scp-chip" data-tone="green">SCP · ${file.calls.toLocaleString('en-US')}</span>`
    : '<span class="s9-cl-scp-chip" data-empty="1">SCP · 未载入</span>';
  return `<div class="s9-cl-scp-source-row">
    <span class="s9-cl-scp-chip" data-tone="blue">LOG · ${S9.CL_SCP.fromLog}</span>
    ${fileChip}
    <button class="s9-cl-mini" data-act="cl-scp-load">载入 .scp 文件</button>
    ${F.btn('清除已载入的文件', {
      variant: 'ghost',
      xs: true,
      noArrow: true,
      act: 'cl-scp-clear',
      disabled: !file,
    })}
    <a class="s9-cl-scp-link" href="https://www.supercheckpartial.com/" target="_blank" rel="noopener noreferrer">官方站 supercheckpartial.com ↗</a>
  </div>
  <details class="s9-cl-scp-note">
    <summary>说明</summary>
    <p>本站不带 SCP 数据：官方 Super Check Partial 数据库的站点页脚写着保留所有权利，没有再分发许可。请自己从官方站下载（国际赛用 master.scp，ARRL DX 用 masterdx.scp，Sweepstakes 用 masterss.scp），再在这里载入。文件只存在这台设备的浏览器里，不上传，也不进备份文件。候选按字母序排，不按出现频率（.scp 文件里没有这个信息），也不区分竞赛类别。</p>
  </details>`;
};

S9.clPaceBodyHtml = () => {
  const p = S9.clPace();
  if (!p) {
    return '<p class="s9-cl-empty-line">先填目标通联数与计划时长，才会出现配速。</p>';
  }
  const pct = v => Math.min(100, Math.max(0, v / p.target * 100));
  const donePct = pct(p.done);
  const expectedPct = pct(p.expected);
  const status = p.reached
    ? '已达到目标'
    : p.overTime
      ? `计划时间已用完，还差 ${Math.max(0, Math.round(p.target - p.done))} 条`
      : p.delta >= 0
        ? `领先 ${Math.round(p.delta)} 条`
        : `落后 ${Math.round(-p.delta)} 条`;
  const required = p.required === null ? '' : `剩余时间需要 ${p.required.toFixed(1)} 条/小时`;
  const eta = p.eta === null ? '' : `按当前速率还需 ${Math.round(p.eta * 60)} 分钟`;
  return `<div class="s9-cl-pace-grid">
    <div>
      <div class="s9-cl-ruler" role="img" aria-label="配速：已完成 ${p.done} 条，应完成 ${Math.round(p.expected)} 条，目标 ${p.target} 条">
        <div class="s9-cl-ruler-track">
          <span class="s9-cl-ruler-done" style="width: ${donePct.toFixed(1)}%"></span>
          <span class="s9-cl-ruler-expected" style="left: ${expectedPct.toFixed(1)}%"><i></i><b>应到 ${Math.round(p.expected)}</b></span>
          <span class="s9-cl-ruler-target"><b>目标 ${p.target}</b></span>
        </div>
        <div class="s9-cl-ruler-scale"><span>0</span><span>实际 ${p.done}</span><span>${p.target}</span></div>
      </div>
      <p class="s9-cl-pace-status" data-tone="${p.reached ? 'green' : p.overTime ? 'gold' : p.delta >= 0 ? 'green' : 'gold'}">${status}</p>
    </div>
    <div class="s9-cl-pace-stats" role="list" aria-label="配速读数">
      <div role="listitem"><span>本场完成</span><b>${p.done}</b></div>
      <div role="listitem"><span>应完成</span><b>${Math.round(p.expected)}</b></div>
      <div role="listitem"><span>当前速率（条/小时）</span><b>${Math.round(p.rate)}</b></div>
      <div role="listitem"><span>预计总量</span><b>${Math.round(p.projected)}</b></div>
    </div>
  </div>
  <div class="s9-cl-pace-lines">
    ${required ? `<span>${required}</span>` : ''}
    ${eta ? `<span>${eta}</span>` : ''}
  </div>
  <p class="s9-cl-pace-hint">按线性进度显示此刻「应该」在哪儿：只做算术，不预测传播，也不参与记分。</p>`;
};

S9.clIdleChipsHtml = () => [15, 30, 60].map(m => F.chip(`${m} min`, {
  sm: true,
  act: 'cl-idle',
  data: { min: m },
  on: S9.clState.idleMin === m,
})).join('');

S9.clIdleBodyHtml = () => {
  const min = S9.clState.idleMin;
  const gaps = S9.CL_ANALYSIS.idle
    .map(([from, to]) => ({ from, to, minutes: to - from }))
    .filter(g => g.minutes >= min);
  if (!gaps.length) {
    return `<p class="s9-cl-empty-line">没有 ${min} min 以上的空闲段。</p>`;
  }
  const total = gaps.reduce((n, g) => n + g.minutes, 0);
  return `<p class="s9-cl-idle-summary">${gaps.length} 段，合计 ${S9.clDuration(total)}</p>
  <ul class="s9-cl-idle-list" aria-label="空闲时段">
    ${gaps.map(g => `<li><span class="s9-mono">${S9.clClock(g.from)} → ${S9.clClock(g.to)}</span><span class="s9-mono">${S9.clDuration(g.minutes)}</span></li>`).join('')}
  </ul>`;
};

S9.clAnalysisBodyHtml = () => {
  if (!S9.clState.entries.length) {
    return '<p class="s9-cl-empty-line">还没有有效通联。录入几条之后，这里会出现速率、空闲时段和乘数缺口。</p>';
  }
  const max = Math.max(...S9.CL_ANALYSIS.hours.map(h => h[1]), 1);
  return `<div class="s9-cl-analysis-sec">
    <div class="s9-cl-sec-head"><span class="s9-cl-sec-no s9-mono">01</span><h3>每小时速率（UTC）</h3><span class="s9-cl-sec-note">样例分析 · 不随板内录入重算</span></div>
    <p class="s9-cl-analysis-line">任意连续 60 分钟内最多 ${S9.CL_ANALYSIS.best.qsos} 条（起于 ${S9.CL_ANALYSIS.best.start} UTC）</p>
    <div class="s9-cl-table-wrap" tabindex="0" role="region" aria-label="每小时速率表（可横向滚动）">
      ${F.table(['小时', '通联', '点数', '新乘数', '速率条'], S9.CL_ANALYSIS.hours.map(([hour, qsos, points, mults]) => [
        hour,
        String(qsos),
        String(points),
        String(mults),
        `<span class="s9-cl-bar" aria-hidden="true"><i style="width: ${(qsos / max * 100).toFixed(0)}%"></i></span>`,
      ]), { density: 'compact', numBodyCols: [1, 2, 3] })}
    </div>
  </div>
  <div class="s9-cl-analysis-sec">
    <div class="s9-cl-sec-head"><span class="s9-cl-sec-no s9-mono">02</span><h3>空闲时段</h3><span class="s9-cl-sec-note">相邻两条通联的间隔</span></div>
    <p class="s9-cl-analysis-note">不一定是休息，也可能是波段没开或在做别的事。</p>
    <div class="s9-cl-idle-chips" id="cl-idle-chips">${S9.clIdleChipsHtml()}</div>
    <div id="cl-idle-body">${S9.clIdleBodyHtml()}</div>
  </div>
  <div class="s9-cl-analysis-sec">
    <div class="s9-cl-sec-head"><span class="s9-cl-sec-no s9-mono">03</span><h3>乘数缺口</h3><span class="s9-cl-sec-note">只按已用波段列出</span></div>
    <p class="s9-cl-analysis-note">缺口只按你已经用过的波段列出，不代表对方此刻在那个波段上能听到。</p>
    <h4 class="s9-cl-subhead">在一些波段拿到、另一些还没有的乘数（缺得最少的排在前）</h4>
    <ul class="s9-cl-mult-list">
      ${S9.CL_ANALYSIS.cross.map(([label, worked, missing]) => `<li>${escText(label)}：已有 ${escText(worked)}；缺 ${escText(missing)}</li>`).join('')}
    </ul>
    <p class="s9-cl-analysis-note">还有 ${S9.CL_ANALYSIS.crossMore} 条没有列出。</p>
    <h4 class="s9-cl-subhead">各波段还缺的 CQ 分区</h4>
    <ul class="s9-cl-mult-list">
      ${S9.CL_ANALYSIS.zones.map(([band, worked, missing, list]) => `<li>${escText(band)}：已有 ${worked} 个，缺 ${missing} 个：${escText(list)}</li>`).join('')}
    </ul>
  </div>`;
};

/* ---------- 板内动作 ---------- */
S9.clUpdateSummary = () => {
  const def = S9.clContest();
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('cl-sum-contest', def.name);
  set('cl-sum-freq', `${S9.clState.freq} MHz`);
  set('cl-sum-mode', S9.clState.mode);
  set('cl-sum-exch', `${def.sent} ${def.sent === '序号' ? '自动递增' : S9.clState.myExch}`);
  set('cl-sum-power', S9.clState.power);
};

S9.clSessionToggle = () => {
  const panel = document.getElementById('cl-session');
  const button = document.getElementById('cl-session-toggle');
  if (!panel) return;
  const open = panel.dataset.open === '1';
  panel.dataset.open = open ? '0' : '1';
  if (button) {
    button.textContent = open ? '编辑场次' : '收起场次';
    button.setAttribute('aria-expanded', String(!open));
  }
};

S9.clRefresh = () => {
  const score = document.getElementById('cl-score');
  if (score) score.innerHTML = S9.clScoreHtml();
  const bands = document.getElementById('cl-bands');
  if (bands) bands.innerHTML = S9.clBandsHtml();
  const body = document.getElementById('cl-log-body');
  if (body) body.innerHTML = S9.clLogHtml();
  const meta = document.getElementById('cl-log-meta');
  if (meta) meta.textContent = S9.clLogMeta();
  const cards = document.getElementById('cl-log-cards');
  if (cards) cards.innerHTML = S9.clLogCardsHtml();
  const pace = document.getElementById('cl-pace-body');
  if (pace) pace.innerHTML = S9.clPaceBodyHtml();
  const idle = document.getElementById('cl-idle-body');
  if (idle) idle.innerHTML = S9.clIdleBodyHtml();
  const analysis = document.getElementById('cl-analysis-body');
  if (analysis) analysis.innerHTML = S9.clAnalysisBodyHtml();
  const sent = document.getElementById('cl-sent-value');
  if (sent) sent.textContent = S9.clSentText();
  const hint = document.getElementById('cl-hint');
  if (hint) hint.innerHTML = S9.clHintHtml();
  const total = document.getElementById('cl-head-total');
  if (total) total.textContent = String(S9.clScore().total);
  const start = document.getElementById('cl-session-start');
  if (start) start.textContent = S9.clState.sessionStart;
  const logPanel = document.querySelector('.s9-cl-log');
  if (logPanel) logPanel.dataset.empty = S9.clState.entries.length ? '0' : '1';
  S9.clScpGroupsRefresh();
  S9.clUpdateSummary();
};

S9.clSetHint = (tone, text) => {
  S9.clState.hint = { tone, text };
  const hint = document.getElementById('cl-hint');
  if (hint) hint.innerHTML = S9.clHintHtml();
};

S9.clLog = () => {
  const callEl = document.getElementById('cl-call');
  const rcvdEl = document.getElementById('cl-rcvd');
  if (!callEl || !rcvdEl) return;
  const call = callEl.value.trim().toUpperCase();
  let rcvd = rcvdEl.value.trim().toUpperCase();
  if (call.length < 3) {
    callEl.setAttribute('aria-invalid', 'true');
    callEl.focus();
    S9.clSetHint('red', '先输入对方呼号（至少 3 个字符）');
    S9.toast('先输入对方呼号');
    return;
  }
  callEl.removeAttribute('aria-invalid');
  const def = S9.clContest();
  if (!rcvd) {
    const info = S9.clInfo(call);
    if (def.rcvd === 'CQ 分区' && info) rcvd = String(info[2]);
    else if (def.rcvd === '交换') rcvd = '—';
    else {
      rcvdEl.setAttribute('aria-invalid', 'true');
      rcvdEl.focus();
      S9.clSetHint('red', `填写对方交换信息（${def.rcvd}）`);
      S9.toast('填写对方交换信息');
      return;
    }
  }
  rcvdEl.removeAttribute('aria-invalid');
  const band = S9.clBandOf(S9.clState.freq);
  const dupe = S9.clState.entries.some(e => e.call === call && e.band === band);
  S9.clState.clockMin += 2;
  const info = S9.clInfo(call);
  const entry = {
    id: `cl-${++S9.clState.seq}`,
    time: S9.clClock(S9.clState.clockMin),
    freq: S9.clState.freq,
    call,
    sent: S9.clSentText(def),
    srx: rcvd,
    rcvd: `${S9.clRstFor(S9.clState.mode)} ${rcvd}`,
    entity: info ? info[0] : '未知实体',
    band,
    points: dupe ? 0 : S9.clPointsFor(call),
    dupe,
  };
  S9.clState.entries.push(entry);
  S9.clState.draft = { call: '', rcvd: '' };
  callEl.value = '';
  rcvdEl.value = '';
  callEl.removeAttribute('aria-invalid');
  rcvdEl.removeAttribute('aria-invalid');
  S9.clSetHint(dupe ? 'gold' : 'green', dupe ? `已记录 ${call} ${rcvd}（重复，不计分）` : `已记录 ${call} ${rcvd}`);
  S9.clRefresh();
  callEl.focus();
  S9.toast(dupe ? `已记录 ${call}（重复）` : `已记录 ${call}`);
};

S9.clDelete = (id) => {
  const before = S9.clState.entries.length;
  S9.clState.entries = S9.clState.entries.filter(e => e.id !== id);
  if (S9.clState.entries.length === before) return;
  S9.clSetHint('muted', '已删除一条本场通联（只影响本机日志）');
  S9.clRefresh();
  S9.toast('已删除一条通联');
};

S9.clNewSession = () => {
  S9.clState.sessionStart = '2026-12-14 00:00';
  S9.clState.clockMin = 0;
  S9.clState.entries = [];
  S9.clState.draft = { call: '', rcvd: '' };
  S9.clSetHint('green', '已开始新一场，之前的通联仍保留在通联日志里');
  const call = document.getElementById('cl-call');
  const rcvd = document.getElementById('cl-rcvd');
  if (call) call.value = '';
  if (rcvd) rcvd.value = '';
  S9.clRefresh();
  S9.toast('已开始新一场');
};

S9.clPickContest = (name) => {
  const def = S9.clContestByName(name);
  if (!def) return false;
  S9.clState.contestId = def.id;
  S9.clState.sessionStart = '2026-12-14 00:00';
  S9.clState.clockMin = 0;
  S9.clState.entries = [];
  S9.clState.draft = { call: '', rcvd: '' };
  S9.clState.myExch = S9.clDefaultExch(def);
  if (def.mode !== '混合') S9.clState.mode = def.mode;
  S9.clSetHint('muted', `已切换到 ${def.name} · 本次场次从此刻开始`);
  const start = document.getElementById('cl-session-start');
  if (start) start.textContent = S9.clState.sessionStart;
  const sentLabel = document.getElementById('cl-sent-label');
  if (sentLabel) sentLabel.textContent = `我发出的${def.sent}`;
  const rcvdLabel = document.getElementById('cl-rcvd-label');
  if (rcvdLabel) rcvdLabel.textContent = `收到的${def.rcvd}`;
  const myExch = document.getElementById('cl-my-exch');
  if (myExch) {
    myExch.value = def.sent === '序号' ? '自动递增' : S9.clState.myExch;
    myExch.disabled = def.sent === '序号';
  }
  const meta = document.getElementById('cl-contest-meta');
  if (meta) meta.innerHTML = S9.clMetaChips(def);
  const modePop = document.getElementById('cl-mode');
  const modeValue = modePop && modePop.closest('.s9-pk-pop')?.querySelector('[data-pk-value]');
  if (modeValue && def.mode !== '混合') modeValue.textContent = def.mode;
  const call = document.getElementById('cl-call');
  const rcvd = document.getElementById('cl-rcvd');
  if (call) call.value = '';
  if (rcvd) rcvd.value = '';
  S9.clRefresh();
  S9.toast(`已切到 ${def.name} · 场次已重置（板内演示）`);
  return true;
};

S9.clPickMode = (mode) => {
  S9.clState.mode = mode;
  const sent = document.getElementById('cl-sent-value');
  if (sent) sent.textContent = S9.clSentText();
  S9.clUpdateSummary();
  S9.toast(`模式 ${mode} · 默认信号报告 ${S9.clRstFor(mode)}`);
  return true;
};

S9.clPickPower = (power) => {
  S9.clState.power = power;
  const value = document.querySelector('#cl-power [data-pk-value]');
  if (value) value.textContent = power;
  S9.clUpdateSummary();
  S9.toast(`功率类别 ${power}`);
  return true;
};

S9.clPickScp = (call) => {
  S9.clState.draft.call = call;
  const input = document.getElementById('cl-call');
  if (input) {
    input.value = call;
    input.removeAttribute('aria-invalid');
  }
  const info = S9.clInfo(call);
  S9.clSetHint('muted', info ? `${call} · ${info[0]} · CQ ${info[2]}` : `已填入 ${call}`);
  S9.clScpGroupsRefresh();
  const rcvd = document.getElementById('cl-rcvd');
  if (rcvd) rcvd.focus();
  S9.toast(`选用 ${call}`);
};

S9.clScpLoad = () => {
  S9.clState.scpFile = { calls: 36000, release: '2026-11' };
  const box = document.getElementById('cl-scp-source');
  if (box) box.innerHTML = S9.clScpSourceHtml();
  S9.toast('已载入 36000 个呼号（版本 2026-11）');
};

S9.clScpClear = () => {
  if (!S9.clState.scpFile) {
    S9.toast('还没有载入 SCP 文件');
    return;
  }
  S9.clState.scpFile = null;
  const box = document.getElementById('cl-scp-source');
  if (box) box.innerHTML = S9.clScpSourceHtml();
  S9.toast('已清除载入的 SCP 文件');
};

S9.clIdle = (min) => {
  S9.clState.idleMin = Number(min) || 30;
  const chips = document.getElementById('cl-idle-chips');
  if (chips) chips.innerHTML = S9.clIdleChipsHtml();
  const body = document.getElementById('cl-idle-body');
  if (body) body.innerHTML = S9.clIdleBodyHtml();
  S9.toast(`空闲段下限 ${S9.clState.idleMin} min`);
};

S9.clJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__clMark);
  $$('#board .s9-cl-index-row').forEach((row) => {
    row.dataset.on = '0';
    row.removeAttribute('aria-current');
  });
  $$('#board .s9-cl-session, #board .s9-cl-run, #board .s9-cl-log, #board .s9-cl-import, #board .s9-cl-pace, #board .s9-cl-analysis')
    .forEach((el) => { el.dataset.on = '0'; });
  box.dataset.on = '1';
  const row = $(`#board .s9-cl-index-row[data-target="${CSS.escape(target)}"]`);
  if (row) {
    row.dataset.on = '1';
    row.setAttribute('aria-current', 'location');
  }
  S9.__clMark = setTimeout(() => {
    if (box.isConnected) box.dataset.on = '0';
    if (row && row.isConnected) {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    }
  }, S9.motion.bubble);
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
};

/* ---------- 页面级板 ---------- */
S9.B.aux = () => {
  const contract = S9.routeDataContract('/contest-log', 'log');
  const def = S9.clContest();
  const score = S9.clScore();
  const totals = {
    contests: S9.CL_CONTESTS.length,
    modes: S9.CL_MODES.length,
    exch: S9.CL_EXCH_TYPES.length,
    entries: S9.clState.entries.length,
  };

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-cl-head" ${S9.attrI(1)}>
    <div class="s9-cl-head-main">
      <span class="s9-cl-kicker s9-mono">LOG / CONTEST</span>
      <div class="s9-cl-title-row">
        <h2 class="s9-h s9-cl-title">竞赛录入</h2>
        <span class="s9-cl-title-mod s9-mono">操作台 / RUN</span>
        <span class="s9-cl-count s9-mono">${totals.contests} 个竞赛 · ${totals.modes} 种模式 · ${totals.exch} 类交换 · 1 个场次</span>
      </div>
      <p class="s9-cl-sub">键盘快速录入 · 实时查重 · 自报分数 · 导出 Cabrillo</p>
      <p class="s9-cl-scope">一条通联只按一次回车：呼号 → 交换 → 记下。场次与自报分数都在本机；
        导出的 <b>.cbr</b> 在 <a href="#/pg_cabrillo" data-act="go" data-board="pg_cabrillo">Cabrillo</a>，
        ADIF 与 QSL 在 <a href="#/log" data-act="go" data-board="log">通联日志</a>。</p>
    </div>
    <div class="s9-cl-head-side">
      <div class="s9-cl-head-actions">
        ${F.btn('通联日志', { variant: 'outline', small: true, act: 'go', board: 'log', noArrow: true })}
        ${F.btn('导入 Cabrillo', { variant: 'outline', small: true, act: 'cl-import', noArrow: true })}
        ${F.btn('导出 Cabrillo', { variant: 'accent', small: true, act: 'cl-export', noArrow: true })}
      </div>
      <div class="s9-row">${F.tag('LOCAL · 本机日志')}${F.tag('LIVE · 场次进行中', { tone: 'green' })}</div>
      <span class="s9-cl-keyline s9-mono" aria-hidden="true">JA1ABC ↵  599 25 ↵  已记 <b id="cl-head-total">${score.total}</b></span>
      <p class="s9-note">样例速录 · 呼号 → 交换 → ↵</p>
    </div>
  </div>`;

  /* ---------- 索引 ---------- */
  const index = `${F.panel('', '', `
    <span class="s9-cl-index-label">操作台 / INDEX</span>
    <div class="s9-cl-index-list">
      ${[
        ['cl-session', '01', '场次', `${totals.contests} 个竞赛`],
        ['cl-run', '02', '录入台', '4 个字段'],
        ['cl-log', '03', '本场记录', `${totals.entries} 条`],
        ['cl-import', '04', '导入回执', '7 类跳过'],
        ['cl-pace', '05', '配速', '2 个目标'],
        ['cl-analysis', '06', '赛后分析', '3 段'],
      ].map(([target, no, name, count]) => `<a class="s9-cl-index-row" href="#${target}" data-act="cl-jump" data-target="${target}" data-on="0">
        <span class="s9-cl-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-cl-index-name">${name}</span>
        <span class="s9-cl-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
  `, { className: 's9-cl-index', rawBody: true, attrs: `aria-label="竞赛录入页内索引" ${S9.attrI(2)}`, tag: 'nav' })}`;

  /* ---------- 场次 ---------- */
  const session = `${F.panel('', '', `
    <div class="s9-cl-session-body">
      <div class="s9-cl-session-summary">
        <div class="s9-cl-session-summary-main">
          <b id="cl-sum-contest">${escText(def.name)}</b>
          <span class="s9-mono" id="cl-sum-freq">${escText(S9.clState.freq)} MHz</span>
          <span class="s9-mono" id="cl-sum-mode">${escText(S9.clState.mode)}</span>
          <span class="s9-mono" id="cl-sum-exch">${escText(def.sent)} ${escText(def.sent === '序号' ? '自动递增' : S9.clState.myExch)}</span>
          <span class="s9-mono" id="cl-sum-power">${escText(S9.clState.power)}</span>
        </div>
        ${F.btn('编辑场次', {
          variant: 'ghost',
          small: true,
          act: 'cl-session-toggle',
          noArrow: true,
          extra: 'id="cl-session-toggle" aria-expanded="false" aria-controls="cl-session-form"',
        })}
      </div>
      <div class="s9-cl-session-form" id="cl-session-form">
      <div class="s9-cl-session-grid">
        ${F.field({
          id: 'cl-contest',
          label: '竞赛',
          control: F.selectPop({
            id: 'cl-contest',
            value: def.name,
            label: '竞赛',
            options: S9.CL_CONTESTS.map(c => ({ text: c.name, selected: c.id === def.id })),
          }),
        })}
        ${F.field({
          id: 'cl-freq',
          label: '频率（MHZ）',
          control: F.input({
            id: 'cl-freq',
            value: escText(S9.clState.freq),
            inputMode: 'decimal',
            ariaLabel: '频率（MHz）',
            extra: 'data-cl-field="freq" autocomplete="off" spellcheck="false"',
          }),
        })}
        ${F.field({
          id: 'cl-mode',
          label: '模式',
          control: F.selectPop({
            id: 'cl-mode',
            value: S9.clState.mode,
            label: '模式',
            options: S9.CL_MODES.map(m => ({ text: m, selected: m === S9.clState.mode })),
          }),
        })}
        <div class="s9-field">
          <label class="s9-field-label" for="cl-my-exch" id="cl-sent-label">我发出的${escText(def.sent)}</label>
          ${F.input({
            id: 'cl-my-exch',
            value: escText(def.sent === '序号' ? '自动递增' : S9.clState.myExch),
            ariaLabel: `我发出的${def.sent}`,
            disabled: def.sent === '序号',
            extra: 'data-cl-field="myExch" autocomplete="off" spellcheck="false"',
          })}
        </div>
        ${F.field({
          id: 'cl-power',
          label: '功率类别',
          control: F.selectPop({
            id: 'cl-power',
            value: S9.clState.power,
            label: '功率类别',
            options: ['HIGH', 'LOW', 'QRP'].map(p => ({ text: p, selected: p === S9.clState.power })),
          }),
        })}
        <div class="s9-field">
          <span class="s9-field-label">本场开始（UTC）</span>
          <span class="s9-cl-start s9-mono" id="cl-session-start">${escText(S9.clState.sessionStart)}</span>
        </div>
        <div class="s9-cl-session-action">${F.btn('开新场次', { variant: 'outline', act: 'cl-new-session', noArrow: true })}</div>
      </div>
      <div class="s9-cl-contest-meta" id="cl-contest-meta">${S9.clMetaChips(def)}</div>
      <div class="s9-cl-cat">
        <span class="s9-cl-cat-label s9-label">电台 CAT</span>
        <span class="s9-cl-cat-model">Kenwood / Elecraft / 新款 Yaesu</span>
        <span class="s9-cl-cat-chip s9-mono">9600 bps</span>
        <button class="s9-cl-mini" data-act="cl-cat">连接电台</button>
        <span class="s9-cl-cat-note">连接后自动回填频率与模式</span>
      </div>
      <div class="s9-cl-session-foot">
        <span>场次字段写入 <code>contest-session</code>；结束前不导出。</span>
        <span>换竞赛会重置本场开始时间与交换，之前的通联仍保留在日志里。</span>
      </div>
      </div>
    </div>
  `, { className: 's9-cl-session', attrs: `id="cl-session" tabindex="-1" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('场次 / SESSION', 'contest-session · 本机存档') })}`;

  /* ---------- 录入台 ---------- */
  const entry = `${F.panel('', '', `
    <div class="s9-cl-run-body">
      <div class="s9-cl-entry">
        <div class="s9-cl-entry-head">
          <span class="s9-cl-form-no s9-mono">INPUT / 01</span>
          <span class="s9-cl-form-note">样例输入 · 板内演示</span>
        </div>
        ${F.field({
          id: 'cl-call',
          label: '对方呼号',
          headExtra: '呼号大写 · 至少 3 位',
          control: F.input({
            id: 'cl-call',
            value: escText(S9.clState.draft.call),
            placeholder: 'JA1ABC',
            ariaLabel: '对方呼号',
            extra: 'data-cl-field="call" autocomplete="off" spellcheck="false" autocapitalize="characters" aria-describedby="cl-hint"',
            className: 's9-input s9-cl-call',
          }),
        })}
        <div class="s9-cl-entry-row">
          <div class="s9-field">
            <span class="s9-field-label">发出 / SENT</span>
            <div class="s9-cl-sent" id="cl-sent-value">${escText(S9.clSentText(def))}</div>
            <span class="s9-cl-sent-note">默认 RST · ${def.sent === '序号' ? '自动递增' : '场次交换'}</span>
          </div>
          ${F.field({
            id: 'cl-rcvd',
            label: `<span id="cl-rcvd-label">收到的${escText(def.rcvd)}</span>`,
            control: F.input({
              id: 'cl-rcvd',
              value: escText(S9.clState.draft.rcvd),
              placeholder: '25',
              ariaLabel: `收到的${def.rcvd}`,
              extra: 'data-cl-field="rcvd" autocomplete="off" spellcheck="false" autocapitalize="characters"',
              className: 's9-input s9-cl-rcvd',
            }),
          })}
          ${F.btn('记下', { variant: 'accent', act: 'cl-log', noArrow: true, className: 's9-cl-log-btn' })}
        </div>
        <div class="s9-cl-hint" id="cl-hint" aria-live="polite">${S9.clHintHtml()}</div>
        <div class="s9-cl-scp">
          <div class="s9-cl-scp-groups" id="cl-scp-groups" data-empty="${S9.clState.draft.call ? '0' : '1'}">${S9.clScpGroupsHtml()}</div>
          <div class="s9-cl-scp-source" id="cl-scp-source">${S9.clScpSourceHtml()}</div>
        </div>
      </div>
      <aside class="s9-cl-side">
        <div class="s9-cl-side-head">
          <span class="s9-cl-form-no s9-mono">SCORE / 02</span>
          <span class="s9-cl-form-note">自报 · 仅供参考</span>
        </div>
        <div class="s9-cl-score" id="cl-score">${S9.clScoreHtml()}</div>
        <div class="s9-cl-bands">
          <div class="s9-cl-bands-head"><span class="s9-label">波段 / BANDS</span><span class="s9-cl-bands-note">本场有效通联</span></div>
          <div class="s9-cl-band-row" id="cl-bands">${S9.clBandsHtml()}</div>
        </div>
        <div class="s9-cl-keys">
          <span class="s9-label">键盘 / KEYS</span>
          <div class="s9-cl-key-row"><kbd>↵</kbd><span>呼号 → 交换</span></div>
          <div class="s9-cl-key-row"><kbd>↵</kbd><span>记下</span></div>
          <div class="s9-cl-key-row"><kbd>Esc</kbd><span>清空</span></div>
          <p>时间按 UTC 自动填写，信号报告默认 599 / 59。</p>
        </div>
        <div class="s9-cl-side-foot">重复与 SCP 提示来自本机日志；不预置呼号或成绩。</div>
      </aside>
    </div>
  `, { className: 's9-cl-run', attrs: `id="cl-run" tabindex="-1" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('录入台 / RUN', '键盘流 · ↵ 提交 · Esc 清空') })}`;

  /* ---------- 本场记录 ---------- */
  const log = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title">本场记录 / RUN LOG</span>
      <span class="s9-panel-meta s9-label" id="cl-log-meta">${S9.clLogMeta()}</span>
    </div>
    <div class="s9-cl-log-body">
      <div class="s9-cl-bandstrip"><span class="s9-label">BAND</span><div class="s9-cl-band-row">${S9.clBandsHtml()}</div></div>
      <div class="s9-cl-table-wrap" tabindex="0" role="region" aria-label="本场通联表（可横向滚动）">
        <table class="s9-tbl" data-density="compact">
          <thead><tr>
            <th scope="col">时间</th>
            <th scope="col">频率</th>
            <th scope="col">呼号</th>
            <th scope="col">发出</th>
            <th scope="col">收到</th>
            <th scope="col">实体</th>
            <th scope="col"><span class="s9-sr-only">操作</span></th>
          </tr></thead>
          <tbody id="cl-log-body">${S9.clLogHtml()}</tbody>
        </table>
      </div>
      <div class="s9-cl-cards" id="cl-log-cards">${S9.clLogCardsHtml()}</div>
      <p class="s9-cl-log-foot">最多显示最近 50 条；删除只影响本机日志。板内只列最近 8 条。</p>
    </div>
  `, { className: 's9-cl-log', rawBody: true, attrs: `id="cl-log" tabindex="-1" data-empty="${S9.clState.entries.length ? '0' : '1'}" ${S9.attrI(5)}`, tag: 'section' })}`;

  /* ---------- 导入回执 ---------- */
  const imp = S9.CL_IMPORT;
  const receipt = `${F.panel('', '', `
    <div class="s9-cl-import-body">
      <div class="s9-cl-stamp">
        <span class="s9-cl-stamp-state s9-mono">IMPORTED</span>
        <b>${imp.added}</b>
        <span>条 · ${escText(imp.name)}</span>
        <span class="s9-cl-stamp-sample">样例回执 · 板内演示</span>
      </div>
      <div class="s9-cl-receipt">
        <p class="s9-cl-receipt-line">已导入 <b>${imp.added}</b> 条通联（${escText(imp.name)}）</p>
        <div class="s9-cl-receipt-cells">
          <div><span>已导入</span><b>${imp.added}</b></div>
          <div><span>重复跳过</span><b>${imp.dupes}</b></div>
          <div><span>X-QSO</span><b>${imp.xQso}</b></div>
          <div><span>无法识别</span><b>${imp.skipped}</b></div>
        </div>
        <p class="s9-cl-receipt-switch">场次切换到 <span class="s9-mono">${imp.switchedTo} UTC</span>，开始时间之前的同名竞赛记录不计入。</p>
        <div class="s9-cl-skip">
          <p class="s9-cl-skip-head">${imp.skipped} 行无法识别，没有导入：</p>
          <ul class="s9-cl-skip-list">
            ${imp.samples.map(([line, reason, text]) => `<li><span class="s9-cl-skip-line">第 ${line} 行：${reason}</span><code>${escText(text)}</code></li>`).join('')}
          </ul>
          <p class="s9-cl-analysis-note">还有 1 行没有列出。</p>
        </div>
        <p class="s9-cl-import-limits">只认「每边一个交换字段」的格式。模式只有 CW / 话音 / FM / RTTY / 数字几类，原日志里的 FT8、USB 等细分读不回来；多发射机编号不保留。单文件上限 8 MB。</p>
      </div>
    </div>
  `, { className: 's9-cl-import', attrs: `id="cl-import" tabindex="-1" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('导入回执 / IMPORT REPORT', '最近一次 Cabrillo 导入 · 常驻显示') })}`;

  /* ---------- 配速 ---------- */
  const pace = `${F.panel('', '', `
    <div class="s9-cl-pace-body-wrap">
      <div class="s9-cl-pace-inputs">
        ${F.field({
          id: 'cl-target',
          label: '目标通联数',
          control: F.input({
            id: 'cl-target',
            value: String(S9.clState.target),
            inputMode: 'numeric',
            ariaLabel: '目标通联数',
            extra: 'data-cl-pace="target" autocomplete="off"',
          }),
        })}
        ${F.field({
          id: 'cl-plan',
          label: '计划时长（小时）',
          control: F.input({
            id: 'cl-plan',
            value: String(S9.clState.plannedHours),
            inputMode: 'decimal',
            ariaLabel: '计划时长（小时）',
            extra: 'data-cl-pace="plannedHours" autocomplete="off"',
          }),
        })}
      </div>
      <div id="cl-pace-body">${S9.clPaceBodyHtml()}</div>
    </div>
  `, { className: 's9-cl-pace', attrs: `id="cl-pace" tabindex="-1" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('配速 / PACE', '线性进度 · 赛前目标') })}`;

  /* ---------- 赛后分析 ---------- */
  const analysis = `${F.panel('', '', `
    <div class="s9-cl-analysis-body" id="cl-analysis-body">${S9.clAnalysisBodyHtml()}</div>
    <div class="s9-cl-analysis-foot">${F.note('分析为赛后样例，不随板内演示录入重算；产品按 contest_analysis::analyze 现算。')}</div>
  `, { className: 's9-cl-analysis', attrs: `id="cl-analysis" tabindex="-1" ${S9.attrI(8)}`, rawBody: true, tag: 'section', head: F.panelHead('赛后分析 / AFTER ACTION', '按本场记录派生 · 与自报分数同源') })}`;

  /* ---------- 页尾说明 ---------- */
  const foot = `<p class="s9-cl-footnote" ${S9.attrI(9)}>竞赛通联同时保存在通联日志中（带 CONTEST_ID 与交换信息，ADIF 导出时一并写出）。
    分数按中国台站视角简化计算，仅供参考，以主办方核对为准。</p>`;

  /* ---------- 版式与状态（设计板专用） ---------- */
  const states = `${F.panel('', '', `
    <div class="s9-cl-states-body">
      <div class="s9-cl-table-wrap" tabindex="0" role="region" aria-label="版式与状态表（可横向滚动）">
        ${F.table(['状态', '呈现', '约束'], [
          ['桌面 ≥ 1024', '页头左右分栏；场次 7 列；录入台 1.6fr + .9fr；本场记录表 7 列；导入回执 220px + 1fr；配速 240px + 1fr；分析 3 段', '表格按需横滚，页面不横滚'],
          ['平板 721–1024', '场次 3 列；录入台单列（记分板在录入之后）；配速上下叠；分析 3 段单列', '不折叠字段，不缩字'],
          ['窄屏 ≤ 720', '场次单列；录入台单列；记分 2×2；本场记录横滚；导入回执单列；配速单列；分析 3 段单列', '页面无横向滚动；表格 / 分析表可横滚'],
          ['未设本台呼号', '页头下提示条：记分与 Cabrillo 需要它，链接到 通联日志 → 本台信息', '仍可打开页面，只是分数不可用'],
          ['场次进行中', '本场开始时间 + 绿色 LIVE 标签；开新场次后本场记录清空、日志保留', '与 product 的 contest-session 一致'],
          ['重复呼号', '呼号框 aria-invalid + 金红色提示「重复：本波段已通联过」；仍可记录，但不计分', '颜色不单独承载语义，提示有文字'],
          ['SCP 三态', '已收录（绿）/ 包含（候选 chips）/ 只差一位（候选 chips）；无候选时显示固定说明', '候选来自本机日志 + 用户载入的 .scp'],
          ['配速 4 态', '未设目标 / 领先 / 落后 / 已达到或计划超时', '刻度尺与文字同时表达，不只换颜色'],
          ['分析空态', '还没有有效通联。录入几条之后，这里会出现速率、空闲时段和乘数缺口。', '与产品空态原文一致'],
        ], { density: 'compact' })}
      </div>
      <div class="s9-cl-statechips">
        <span class="s9-cl-statechip" data-tone="muted"><i aria-hidden="true"></i>空日志 · 空表 + 提示句</span>
        <span class="s9-cl-statechip" data-tone="green"><i aria-hidden="true"></i>已录入 · 记分与波段更新</span>
        <span class="s9-cl-statechip" data-tone="gold"><i aria-hidden="true"></i>重复 · 记录但不计分</span>
        <span class="s9-cl-statechip" data-tone="blue"><i aria-hidden="true"></i>SCP · 日志 + 本地文件</span>
      </div>
    </div>
    <div class="s9-cl-states-foot">${F.note('本页没有加载 / 错误态：录入、查重、记分与配速都在本机同步完成；唯一失败分支是历史场次不能并入当前场次，产品会提示先开始新一场。')}</div>
  `, { className: 's9-cl-states', rawBody: true, head: F.panelHead('版式与状态 / LAYOUT & STATES', '3 档重排 · 8 种状态') })}`;

  /* ---------- 数据契约（设计板专用） ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-cl-contract-body">
      <div class="s9-cl-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], [
          [F.mono('页面元数据'), '/contest-log · 日志 · 竞赛 / toolLog · PageSignature::Log', 'registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('竞赛'), `${totals.contests} 个：id / 名称 / 模式 / 发送交换 / 接收交换 / 记分规则`, 'contest::CONTESTS', F.badge('静态数据', 'accent')],
          [F.mono('模式'), `${totals.modes} 种：CW / SSB / FT8 / RTTY；竞赛限定模式优先`, 'pages/log/contest_log/view.rs · ContestDef.mode', F.badge('本地表单')],
          [F.mono('交换'), `${totals.exch} 类：CQ 分区 / 序号 / 功率 / 州省 / 自由文本`, 'contest::Exch', F.badge('静态数据', 'accent')],
          [F.mono('场次'), 'contest_id / start / end / station_id / my_exch / freq / mode / power / target_qsos / planned_minutes', 'contest::ContestSession · localStorage contest-session', F.badge('本地存档')],
          [F.mono('本场记录'), '时间 / 频率 / 呼号 / 发出 / 收到 / 实体 / 删除；按 contest_id + 台站 + 时间窗过滤', 'logbook（localStorage）· session_contains', F.badge('本地存档')],
          [F.mono('查重'), '同呼号 + 同波段；混合模式竞赛再加模式大类', 'contest::is_dupe', F.badge('派生')],
          [F.mono('序号'), '取已有 stx 最大值 + 1；空场次从 001 起', 'contest::next_serial', F.badge('派生')],
          [F.mono('记分'), '有效通联 / 重复 / 点数 / 乘数 / 自报总分；按中国台站视角简化', 'contest::score', F.badge('派生 · 待主办方核对')],
          [F.mono('配速'), '目标 / 计划时长 / 本场完成 / 应完成 / 当前速率 / 预计总量 / 领先或落后 / 需要速率 / ETA', 'contest_pace::pace', F.badge('派生')],
          [F.mono('赛后分析'), '每小时速率 / 空闲时段（15 / 30 / 60 min）/ 乘数缺口（跨波段最多 30 条）', 'contest_analysis::analyze', F.badge('派生')],
          [F.mono('SCP'), '本机日志里的不同呼号 + 用户载入的 .scp 文件；已收录 / 包含 / 只差一位', 'scp::{parse_scp, Index} · IndexedDB scp-file', F.badge('本地文件')],
          [F.mono('Cabrillo 导入'), '只读 Cabrillo 3.0 / 2.0；单文件 ≤ 8 MB；跳过样本常驻回执', 'cabrillo_import::{parse_cabrillo, drop_logged, MAX_BYTES}', F.badge('用户动作')],
          [F.mono('导出 Cabrillo'), '{CONTEST}.cbr · text/plain；只导出本场记录', 'contest::cabrillo · util::download_text', F.badge('用户动作')],
          [F.mono('CAT'), '连接电台后自动回填频率与模式；DATA 在竞赛里按 FT8 处理', 'components::cat_control', F.badge('本地硬件')],
          [F.mono('多语言'), 'contest.* / log.* / shell.contest-log 走 zh / en / es 词典', 'data/i18n', F.badge('译文层')],
          [F.mono('写入边界'), '写 localStorage（contest-session / logbook）与 IndexedDB（scp-file）；不写 URL / 不发请求 / 不上传', '页面无参数与业务请求', F.badge('本机')],
          [F.mono('空态策略'), '空日志 / 未设台站呼号 / 配速未设 / 分析空态 / SCP 未载入；没有加载与错误态', '页面内状态机', F.badge('5 种状态')],
          [F.mono('读数口径'), `${totals.contests} / ${totals.modes} / ${totals.exch} 由数组长度派生；样例行、分数、配速与分析是示意`, 'S9.CL_* 常量', F.badge('派生')],
        ], { density: 'compact' })}
      </div>
      ${F.note(contract.note)}
      ${F.note('样例台站 BG4ABC / PM01、15 条 CQ WW CW 通联、320 分、配速与分析只用于读法演示；产品取 logbook 的实际记录与 contest / contest_pace 的实际结果。')}
      ${F.note('页尾没有自测与相关主题：/contest-log 未登记 topic_quiz::TOPIC_TOPS / related::RELATED；本页不读题库、不写其它存档。')}
    </div>
  `, { className: 's9-cl-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考（设计板专用） ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-cl-family-body">
      <div class="s9-cl-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头 → 索引 → 场次 → 录入台（记分 / 波段）→ 本场记录 → 导入回执 → 配速 → 赛后分析 → 页尾说明 → 状态 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.field · F.input · F.selectPop · F.btn · F.chip · F.table · F.tag · F.badge · F.note · F.mono'],
          ['差异清单', `本页 = ${totals.contests} 个竞赛 + ${totals.modes} 种模式 + ${totals.exch} 类交换 + 1 个场次 + 1 块记分 + 1 份导入回执 + 3 段分析；无搜索 / 筛选 / 排序 / 收藏 / spot / 云提交。`],
          ['相邻页面', '/log 通联日志；/cabrillo 生成 .cbr；/contest 赛历；/contest-calendar 开赛日；/qsl-designer 卡片；/backup 备份。本页只录入与评分。'],
          ['覆盖路由', '/contest-log · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-cl-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-LOG', '日志与竞赛族 · 快速录入 + 本场记录') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-cl-page">
    ${head}
    ${index}
    ${session}
    ${entry}
    ${log}
    ${receipt}
    ${pace}
    ${analysis}
    ${foot}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
