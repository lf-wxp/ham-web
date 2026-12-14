/* S9 CONSOLE · s9/src/pages/eme.js · EME 月面反射（/eme）页面级板
   功能基线：crates/app/src/pages/eme/{eme_page,eme_planner,window_list}.rs
   + crates/core/src/eme.rs::{EME_CONCEPTS, EME_REQUIREMENTS, EME_TIPS}
   + crates/core/src/eme_plan.rs::{plan, Mutual, utc_stamp, signed}
   + crates/core/src/moon.rs::{topocentric, phase, windows, echo_doppler_hz, path_loss_delta_db}
   + 路由外壳追加的「自测 3 题」（/eme → 传播）与「相关主题」3 条。
   版面：页头（身份 + 地月地链路仪）→ 01 计划器（参数 + 此刻读数）
        → 02 未来 24 小时（仰角剖面 + 时刻表）→ 03 可用窗口（本台 / 共同）
        → 04 五概念 → 05 三项设备要求 → 06 三条操作要点 → 07 页尾位置
        → 状态与空态 / 版式状态 / 数据契约 / 族级参考。

   五条概念、三项设备要求、三条要点、计划器的全部文案与空态都是 crates/core / i18n 的逐字快照；
   链路仪、频段键、仰角剖面、窗口条与读法键只服务扫读，原文整句仍在每条里。
   板内读数取 OM89 / QF56 / 144 MHz / 5° / 2026-11-10 00:00 UTC 的示意样本，真实取值由 core 现算。
   真实口径与差异见 docs/design/modern/s9-eme-page-redesign.md。 */

/* crates/core/src/eme.rs::EME_CONCEPTS（5 条：术语 / 说明逐字照录）。
   en / readLabel / read 是版式派生：en 只做英文扫读，read 只摘原文里的词与数字。 */
S9.EM_CONCEPTS = [
  {
    no: '01',
    en: 'EARTH–MOON–EARTH',
    term: 'EME',
    text: 'Earth-Moon-Earth，利用月球反射电波，实现地球任意两地通联。',
    readLabel: '通联',
    read: '地球任意两地',
  },
  {
    no: '02',
    en: 'PATH LOSS',
    term: '路径损耗',
    text: '往返约 250dB+，是业余通信中最苛刻的传播方式。',
    readLabel: '往返',
    read: '250dB+',
  },
  {
    no: '03',
    en: 'MOON WINDOW',
    term: '月面窗口',
    text: '按月球位置与多普勒计算最佳通联窗口。',
    readLabel: '依据',
    read: '月球位置 + 多普勒',
  },
  {
    no: '04',
    en: 'LIBRATION FADING',
    term: '天平动衰落 libration fading',
    text: '月面各点到地球的径向速度不同，使回波频率展宽并产生约 0.1～数 Hz 的快速衰落。',
    readLabel: '衰落',
    read: '0.1～数 Hz',
  },
  {
    no: '05',
    en: 'FARADAY ROTATION',
    term: '法拉第旋转',
    text: '线极化波穿过电离层时极化面旋转，EME 常用圆极化天线以规避其影响。',
    readLabel: '对策',
    read: '圆极化',
  },
];

/* crates/core/src/eme.rs::EME_REQUIREMENTS（3 条：项目 / 要求 / 说明逐字照录）。
   en 只做英文扫读；tag 只摘原文里的词。 */
S9.EM_REQUIREMENTS = [
  {
    no: '01',
    en: 'ANTENNA',
    item: '天线',
    require: '高增益阵列',
    note: '多个八木组成阵列或大型抛物面。',
    tag: '阵列 / 抛物面',
  },
  {
    no: '02',
    en: 'POWER',
    item: '功率',
    require: '数十至数百瓦',
    note: '需大功率功放与低损耗馈线。',
    tag: '功放 + 馈线',
  },
  {
    no: '03',
    en: 'MODE',
    item: '模式',
    require: 'Q65 等弱信号模式',
    note: '现以 Q65 为主（JT65 已淘汰，两者是互不兼容的两种协议），大幅降低对功率与天线的要求。',
    tag: 'Q65',
    tone: 'blue',
  },
];

/* crates/core/src/eme.rs::EME_TIPS（3 条逐字照录）。
   tag 只摘每条正文里的词，不新增步骤或顺序含义。 */
S9.EM_TIPS = [
  { no: '01', tag: '模式', text: '现代 EME 以 Q65 为主的弱信号数字模式，小台站也能参与；JT65 已被淘汰且已从新版 WSJT-X 移除，与 Q65 不兼容。' },
  { no: '02', tag: '波段', text: '2m EME 用 144MHz，是最热门的 EME 波段。' },
  { no: '03', tag: '对准', text: '精确对准月球并补偿多普勒频率漂移。' },
];

/* crates/app/src/pages/eme/eme_planner.rs::BANDS_MHZ（8 档，顺序照录）。
   144 是页内默认值，也是原文点名的「最热门」波段。 */
S9.EM_BANDS = [50, 144, 432, 1296, 2304, 3400, 5760, 10368];

/* 计划器文案：data/i18n/zh/radio.json 的 radio.eme-* 逐字照录（{} 处由样本值填充）。
   这里是设计板的文案快照，不改产品词典。 */
S9.EM_PLANNER = {
  title: '月球位置与通联窗口',
  intro: '按月球位置算本台（可选再加对方）的方位 / 仰角、月距、回波多普勒、月相与未来 24 小时的可用窗口。月球位置用低精度公式，在对拍 JPL Horizons 的 48 个参照点上最大误差 0.053°：足够 50–432 MHz 的阵列天线，10 GHz 级抛物面不够。',
  myGrid: '本台网格',
  myGridHint: '默认取日志里当前台站的网格；留空或不合法就不算。',
  dxGrid: '对方网格（可选）',
  dxGridHint: '填了才算共同窗口。',
  band: 'EME 频段',
  minEl: '最低仰角 (°)',
  refresh: '按此刻刷新',
  needGrid: '先填一个合法的本台网格（如 OM89 或 OM89ab），最低仰角要在 −90° 到 90° 之间。',
  stateUp: '月球高于最低仰角。',
  stateDown: '月球低于最低仰角，现在不是窗口。',
  now: '此刻（UTC 11-10 00:00）',
  lossNote: '路径损耗相对平均月距（384 400 km）：+0.67 dB（按 1/d⁴，正数更差）',
  dopplerNote: '自己的回波多普勒（144 MHz）：+245 Hz（月距变化率 -0.255 km/s，正 = 远离）',
  phaseNote: '月相：受照 1%，渐盈',
  table: '未来 24 小时每隔 1 小时、月球在地平线之上的时刻',
  noRows: '未来 24 小时月球一直在地平线之下。',
  colTime: 'UTC 月-日 时:分',
  colAz: '方位 (°)',
  colEl: '仰角 (°)',
  colRange: '月距 (km)',
  colLoss: '损耗变化 (dB)',
  colDoppler: '回波多普勒 (Hz)',
  mine: '本台可用窗口（≥ 最低仰角，时间精确到 1 分钟）',
  none: '24 小时内没有。',
  mutual: '共同窗口（本台与对方同时 ≥ 最低仰角；“最高”取窗口内两端较低仰角的最大值）',
  invalidDx: '对方网格不合法，暂不算共同窗口。',
  note: '仰角是真仰角，不含大气折射（低仰角处可差 0.5°）；时间直接用 UTC 代替力学时，月球只差 0.01°。回波多普勒是你自己发射、经月球反射回来的偏移（一阶 −2fṙ/c）；两站通联时双方各自补偿自己的。月面噪声温度、绝对路径损耗、天平动衰落没有可对拍的来源，不收录；只给相对平均月距的几何损耗变化。',
};

/* 时刻表样本：OM89，2026-11-10 00:00 UTC 起每隔 1 小时、月球在地平线之上的 10 行。
   与 e2e/tests/eme_planner.spec.ts 的 Horizons 参照同一组时刻；本板只取显示精度。 */
S9.EM_ROWS = [
  { t: '11-10 00:00', az: '123.5', el: '0.8', range: '399408', loss: '+0.67', dop: '+245' },
  { t: '11-10 01:00', az: '133.6', el: '9.5', range: '398558', loss: '+0.63', dop: '+206' },
  { t: '11-10 02:00', az: '145.0', el: '16.7', range: '397887', loss: '+0.60', dop: '+150' },
  { t: '11-10 03:00', az: '158.0', el: '22.0', range: '397445', loss: '+0.58', dop: '+84' },
  { t: '11-10 04:00', az: '172.1', el: '24.8', range: '397269', loss: '+0.57', dop: '+9' },
  { t: '11-10 05:00', az: '186.7', el: '24.8', range: '397377', loss: '+0.58', dop: '-67' },
  { t: '11-10 06:00', az: '200.8', el: '22.0', range: '397770', loss: '+0.59', dop: '-141' },
  { t: '11-10 07:00', az: '213.7', el: '16.7', range: '398427', loss: '+0.62', dop: '-208' },
  { t: '11-10 08:00', az: '225.0', el: '9.5', range: '399314', loss: '+0.66', dop: '-263' },
  { t: '11-10 09:00', az: '235.0', el: '0.8', range: '400379', loss: '+0.71', dop: '-303' },
];

/* 窗口样本：本台 00:28–08:31（≥ 5°），共同窗口与它重合；最高取窗口内两端较低仰角的最大值。 */
S9.EM_WINDOWS = [
  { start: '11-10 00:28', end: '11-10 08:31', peak: '25', from: 28, to: 511, clippedStart: false, clippedEnd: false },
];

/* 状态矩阵的四条边界文案（逐字）。 */
S9.EM_STATES = [
  { key: 'up', name: '高于门槛', trigger: '此刻仰角 ≥ 最低仰角', view: '状态行「月球高于最低仰角。」（绿点）；时刻表与窗口照常。', tone: 'green' },
  { key: 'down', name: '低于门槛', trigger: '此刻仰角 < 最低仰角', view: '状态行「月球低于最低仰角，现在不是窗口。」；时刻表与窗口仍按数据画。', tone: 'gold' },
  { key: 'need-grid', name: '缺网格 · 不硬算', trigger: '本台网格为空 / 不合法，或最低仰角越界', view: '只显示「先填一个合法的本台网格（如 OM89 或 OM89ab），最低仰角要在 −90° 到 90° 之间。」；不画时刻表与窗口。', tone: 'red' },
  { key: 'invalid-dx', name: '对方网格不合法', trigger: '对方网格非空但不是合法网格', view: '「对方网格不合法，暂不算共同窗口。」；本台窗口照常，不画共同列表。', tone: 'red' },
  { key: 'no-window', name: '24 小时无窗口', trigger: '没有 ≥ 最低仰角的时段', view: '「24 小时内没有。」；共同窗口列表同样为空。', tone: 'gold' },
  { key: 'clip', name: '窗口被边界截断', trigger: '起点 = 此刻 / 终点 = 24 小时边界', view: '行内追加「（起点是此刻：月球已在最低仰角之上，窗口开始得更早）」与「（终点是 24 小时后的查询边界：月球那时仍在最低仰角之上，窗口结束得更晚）」。', tone: 'blue' },
  { key: 'refresh', name: '按此刻刷新', trigger: '点击按钮', view: '只重取 Date.now() 并同步重算；没有加载态，也没有请求。', tone: 'blue' },
];

/* core::related::RELATED['/eme'] 的三条目标（顺序即外壳展示顺序）。 */
S9.EM_RELATED = [
  { name: '特殊传播', route: '/special-prop' },
  { name: '业余卫星', route: '/satellites' },
  { name: '传播预测', route: '/muf' },
];

S9.EM_COUNT = {
  concepts: S9.EM_CONCEPTS.length,
  requirements: S9.EM_REQUIREMENTS.length,
  tips: S9.EM_TIPS.length,
  bands: S9.EM_BANDS.length,
  rows: S9.EM_ROWS.length,
  windows: S9.EM_WINDOWS.length,
  related: S9.EM_RELATED.length,
  segments: S9.EM_CONCEPTS.length * 2 + S9.EM_REQUIREMENTS.length * 3 + S9.EM_TIPS.length,
  search: S9.EM_CONCEPTS.length + S9.EM_REQUIREMENTS.length + S9.EM_TIPS.length + 1,
};

/* 地月地链路仪：本台 A → 月球 → 对方 B 的往返几何。
   只表达「信号要打到月球再回来」与三个静态量（平均月距 / 往返损耗 / Q65），
   不表示当前仰角、月相、多普勒或链路预算。 */
S9.emLink = () => `<svg class="s9-eme-link-svg" viewBox="0 0 340 152" aria-hidden="true">
  <path class="s9-eme-link-ground" d="M6 128h328"></path>
  <path class="s9-eme-link-mast" d="M30 128v-9 M310 128v-9"></path>
  <path class="s9-eme-link-beam" d="M34 122 149 56"></path>
  <path class="s9-eme-link-beam" d="M306 122 191 56"></path>
  <path class="s9-eme-link-beam s9-eme-link-beam--back" d="M157 66 42 128"></path>
  <path class="s9-eme-link-beam s9-eme-link-beam--back" d="M183 66 298 128"></path>
  <circle class="s9-eme-link-moon" cx="170" cy="44" r="22"></circle>
  <path class="s9-eme-link-crater" d="M162 36a4 4 0 1 0 0 8a4 4 0 1 0 0-8"></path>
  <path class="s9-eme-link-crater" d="M177 50a3 3 0 1 0 0 6a3 3 0 1 0 0-6"></path>
  <path class="s9-eme-link-term" d="M170 22a22 22 0 0 1 0 44"></path>
  <circle class="s9-eme-link-dot" cx="34" cy="122" r="2.4"></circle>
  <circle class="s9-eme-link-dot" cx="306" cy="122" r="2.4"></circle>
  <text class="s9-eme-link-t" x="170" y="14" text-anchor="middle">384 400 km</text>
  <text class="s9-eme-link-t s9-eme-link-t--sub" x="170" y="82" text-anchor="middle">平均单程</text>
  <text class="s9-eme-link-t s9-eme-link-t--accent" x="170" y="98" text-anchor="middle">250 dB+</text>
  <text class="s9-eme-link-t s9-eme-link-t--sub" x="170" y="112" text-anchor="middle">往返损耗</text>
  <text class="s9-eme-link-t" x="30" y="144" text-anchor="middle">A</text>
  <text class="s9-eme-link-t" x="310" y="144" text-anchor="middle">B</text>
  <text class="s9-eme-link-t s9-eme-link-t--moon" x="170" y="48" text-anchor="middle">Q65</text>
</svg>`;

/* 24 小时仰角剖面：横向 0–24 h，纵向 0–90°；曲线只连月球在地平线之上的 10 个整点。
   阴影取 00:28–08:31 的窗口；虚线是样本的 5° 门槛。读数全部在 HTML 里，
   SVG 只画几何 —— 全宽图缩放时文字不会跟着缩到读不出。不是链路预算。 */
S9.emProfile = () => {
  const L = 40, R = 980, T = 12, B = 112;
  const x = (min) => L + (min / 1440) * (R - L);
  const y = (el) => B - (el / 90) * (B - T);
  const pts = [[0, 0.8], [60, 9.5], [120, 16.7], [180, 22], [240, 24.8], [300, 24.8], [360, 22], [420, 16.7], [480, 9.5], [540, 0.8]];
  const path = pts.map(([m, el], i) => `${i ? 'L' : 'M'}${x(m).toFixed(1)} ${y(el).toFixed(1)}`).join(' ');
  return `<svg class="s9-eme-profile-svg" viewBox="0 0 1000 132" aria-hidden="true">
  <rect class="s9-eme-profile-window" x="${x(28).toFixed(1)}" y="${T}" width="${(x(511) - x(28)).toFixed(1)}" height="${B - T}"></rect>
  <path class="s9-eme-profile-line" d="M${L} ${B}h${R - L}"></path>
  <path class="s9-eme-profile-threshold" d="M${L} ${y(5).toFixed(1)}h${R - L}"></path>
  <path class="s9-eme-profile-curve" d="${path}"></path>
  <path class="s9-eme-profile-stem" d="M${x(0).toFixed(1)} ${B}v4 M${x(540).toFixed(1)} ${B}v4 M${x(1440).toFixed(1)} ${B}v4"></path>
  <circle class="s9-eme-profile-dot" cx="${x(240).toFixed(1)}" cy="${y(24.8).toFixed(1)}" r="2.6"></circle>
</svg>`;
};

S9.emConceptCard = (c) => `<article class="s9-eme-concept">
  <div class="s9-eme-c-top">
    <span class="s9-eme-c-no s9-mono">${escText(c.no)}</span>
    <span class="s9-eme-c-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.text)}</p>
  <div class="s9-eme-c-read">
    <span>${escText(c.readLabel)}</span>
    <b>${escText(c.read)}</b>
  </div>
</article>`;

S9.emRequirementRow = (r) => `<li class="s9-eme-req"${r.tone ? ` data-tone="${r.tone}"` : ''}>
  <div class="s9-eme-req-id">
    <span class="s9-eme-req-no s9-mono">${escText(r.no)}</span>
    <span class="s9-eme-req-item">${escText(r.item)}</span>
    <span class="s9-eme-req-en s9-mono">${escText(r.en)}</span>
  </div>
  <div class="s9-eme-req-main">
    <b>${escText(r.require)}</b>
    <p>${escText(r.note)}</p>
  </div>
  <span class="s9-eme-req-tag">${escText(r.tag)}</span>
</li>`;

S9.emTipRow = (t) => `<li class="s9-eme-op">
  <span class="s9-eme-op-no s9-mono">${escText(t.no)}</span>
  <span class="s9-eme-op-tag">${escText(t.tag)}</span>
  <p>${escText(t.text)}</p>
</li>`;

/* 时刻表的一行：桌面是 6 列表格行，窄屏用 data-label 变成 2×2 读数卡。 */
S9.emTableRow = (r) => `<tr>
  <th scope="row" class="s9-eme-t-time s9-mono" data-label="${escText(S9.EM_PLANNER.colTime)}">${escText(r.t)}</th>
  <td class="s9-mono" data-label="${escText(S9.EM_PLANNER.colAz)}">${escText(r.az)}</td>
  <td class="s9-mono" data-label="${escText(S9.EM_PLANNER.colEl)}">${escText(r.el)}</td>
  <td class="s9-mono" data-label="${escText(S9.EM_PLANNER.colRange)}">${escText(r.range)}</td>
  <td class="s9-mono" data-label="${escText(S9.EM_PLANNER.colLoss)}">${escText(r.loss)}</td>
  <td class="s9-mono" data-label="${escText(S9.EM_PLANNER.colDoppler)}">${escText(r.dop)}</td>
</tr>`;

/* 窗口条：24 h 轴上的起止与最高点，旁边是原文整句。 */
S9.emWindow = (w, kind) => `<li class="s9-eme-window" data-kind="${kind}">
  <div class="s9-eme-win-top">
    <span class="s9-eme-win-kind s9-mono">${kind === 'mutual' ? 'A · B' : 'A'}</span>
    <span class="s9-eme-win-text">${escText(w.start)} – ${escText(w.end)} UTC，最高 ${escText(w.peak)}°</span>
  </div>
  <div class="s9-eme-win-track" aria-hidden="true">
    <span class="s9-eme-win-span" style="--from:${w.from}; --to:${w.to}"></span>
    <i class="s9-eme-win-tick" style="--at:${w.from}"></i>
    <i class="s9-eme-win-tick" style="--at:${w.to}"></i>
  </div>
  ${w.clippedStart ? `<p class="s9-eme-win-clip">${escText('（起点是此刻：月球已在最低仰角之上，窗口开始得更早）')}</p>` : ''}
  ${w.clippedEnd ? `<p class="s9-eme-win-clip">${escText('（终点是 24 小时后的查询边界：月球那时仍在最低仰角之上，窗口结束得更晚）')}</p>` : ''}
</li>`;

S9.B.eme = () => {
  const P = S9.EM_COUNT;
  const contract = S9.routeDataContract('/eme', 'propagation');
  const planner = S9.EM_PLANNER;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-eme-head" ${S9.attrI(1)}>
    <div class="s9-eme-head-main">
      <span class="s9-eme-kicker s9-mono">PROPAGATION / EARTH–MOON–EARTH</span>
      <div class="s9-eme-title-row">
        <h2 class="s9-h s9-eme-title">EME 月面反射（地月地）</h2>
        <span class="s9-eme-title-en s9-mono">EME</span>
        <span class="s9-eme-count s9-mono">${P.concepts} 概念 · ${P.requirements} 要求 · ${P.tips} 要点 · ${P.bands} 频段</span>
      </div>
      <p class="s9-eme-sub">天线阵列 · 功率 · 弱信号模式</p>
      <p class="s9-eme-scope">本页 = 月面反射的位置 / 多普勒 / 窗口计划器 + 静态速查。计算全部在本机完成（eme_plan / moon），本台网格默认取日志里的当前台站；传播预测 / 特殊传播 / 业余卫星分别属于 /muf、/special-prop、/satellites。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-eme-head-side">
      <div class="s9-eme-tags">${F.tag('LOCAL · 本地计算')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-eme-link">
        <div class="s9-eme-link-head"><span>地月地链路 / PATH</span><span class="s9-mono">A → MOON → B</span></div>
        <div class="s9-eme-link-figure" aria-hidden="true">${S9.emLink()}</div>
        <div class="s9-eme-link-legend">
          <span><b class="s9-mono">384 400</b><i>平均月距 km</i></span>
          <span><b class="s9-mono">250 dB+</b><i>往返损耗</i></span>
          <span><b class="s9-mono">Q65</b><i>弱信号模式</i></span>
        </div>
        <p class="s9-eme-link-note">示意：只表信号打到月球再回来，以及平均月距 / 往返损耗 / Q65 三个静态量；不是链路预算，也不表示当前仰角或月相。</p>
      </div>
      <div class="s9-eme-inst-lite" role="group" aria-label="EME 静态读数">
        <span><b class="s9-mono">384 400</b><i>km 平均月距</i></span>
        <span><b class="s9-mono">250 dB+</b><i>往返损耗</i></span>
        <span><b class="s9-mono">Q65</b><i>弱信号模式</i></span>
      </div>
    </div>
  </div>`;

  /* ---------- 01 计划器 ---------- */
  const bandChips = S9.EM_BANDS.map((m) => F.chip(`${m} MHz`, { on: m === 144 })).join('');
  const plannerPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="em-p-h">${escText(planner.title)}：参数与此刻读数</h3>
    <p class="s9-eme-intro">${escText(planner.intro)}</p>
    <div class="s9-eme-band-strip">
      <span class="s9-eme-band-label">${escText(planner.band)}</span>
      <div class="s9-eme-band-chips" role="group" aria-label="${escText(planner.band)}">${bandChips}</div>
      <p class="s9-eme-band-note">8 档取值与产品下拉完全一致；144 MHz 为默认，也是原文点名的「最热门 EME 波段」。多普勒按频率等比放大（−2fṙ/c）。</p>
    </div>
    <div class="s9-eme-planner-body">
      <div class="s9-eme-form">
        <div class="s9-eme-form-head"><span>参数 / INPUT</span><span class="s9-mono">LOCAL · 0 REQUEST</span></div>
        <div class="s9-eme-fields">
          ${F.field({
            id: 'eme-my-grid',
            label: planner.myGrid,
            hint: planner.myGridHint,
            control: F.input({ id: 'eme-my-grid', value: 'OM89', ariaLabel: planner.myGrid }),
          })}
          ${F.field({
            id: 'eme-dx-grid',
            label: planner.dxGrid,
            hint: planner.dxGridHint,
            control: F.input({ id: 'eme-dx-grid', value: 'QF56', ariaLabel: planner.dxGrid }),
          })}
          ${F.field({
            id: 'eme-min-el',
            label: planner.minEl,
            control: F.inputAddon({ id: 'eme-min-el', value: '5', addon: '°', ariaLabel: planner.minEl, inputMode: 'decimal' }),
          })}
        </div>
        <div class="s9-eme-form-actions">
          ${F.btn(planner.refresh, { noArrow: true, className: 's9-eme-refresh' })}
          <span class="s9-eme-form-hint">同步重算，无加载态</span>
        </div>
      </div>
      <div class="s9-eme-now" role="status" aria-label="此刻读数">
        <div class="s9-eme-now-head">
          <span class="s9-eme-now-stamp s9-mono">${escText(planner.now)}</span>
          <span class="s9-eme-state" data-on="0"><i></i>${escText(planner.stateDown)}</span>
        </div>
        <div class="s9-eme-reads">
          <div class="s9-eme-read"><span class="s9-eme-read-k">方位</span><b class="s9-mono">123.5<i>°</i></b></div>
          <div class="s9-eme-read"><span class="s9-eme-read-k">仰角</span><b class="s9-mono">0.8<i>°</i></b></div>
          <div class="s9-eme-read"><span class="s9-eme-read-k">站心月距</span><b class="s9-mono">399408<i>km</i></b></div>
          <div class="s9-eme-read"><span class="s9-eme-read-k">路径损耗变化</span><b class="s9-mono">+0.67<i>dB</i></b></div>
          <div class="s9-eme-read"><span class="s9-eme-read-k">回波多普勒</span><b class="s9-mono">+245<i>Hz</i></b></div>
          <div class="s9-eme-read"><span class="s9-eme-read-k">月相</span><b class="s9-mono">受照 1%</b><span class="s9-eme-read-note">渐盈</span></div>
        </div>
        <div class="s9-eme-now-foot" aria-label="原文读数句">
          <span class="s9-eme-now-foot-k s9-mono">原文读数 / READOUT</span>
          <span class="s9-eme-now-line">${escText(planner.lossNote)}</span>
          <span class="s9-eme-now-line">${escText(planner.dopplerNote)}</span>
          <span class="s9-eme-now-line">${escText(planner.phaseNote)}</span>
        </div>
      </div>
    </div>
    <div class="s9-eme-planner-foot">${F.note('本板读数是 OM89 / QF56 / 144 MHz / 5° / 2026-11-10 00:00 UTC 的示意样本；真实值由 core::eme_plan::plan 与 core::moon 现算，缺网格不硬算。')}</div>
  `, { className: 's9-eme-planner', attrs: `aria-labelledby="em-p-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 计划器 / PLANNER', `${P.bands} 档频段 · 4 项输入 · 此刻读数`) })}`;

  /* ---------- 02 未来 24 小时 ---------- */
  const tablePanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="em-t-h">${escText(planner.table)}</h3>
    <div class="s9-eme-profile">
      <div class="s9-eme-profile-head"><span>仰角剖面 / ELEVATION</span><span class="s9-mono">0–90° · 1 h 步长</span></div>
      <div class="s9-eme-profile-figure" aria-hidden="true">
        ${S9.emProfile()}
        <span class="s9-eme-profile-flag">09:00 后月球落到地平线以下</span>
      </div>
      <div class="s9-eme-profile-axis s9-mono" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
      <div class="s9-eme-profile-legend">
        <span data-tone="curve"><i></i>每小时仰角</span>
        <span data-tone="threshold"><i></i>最低仰角门槛 5°</span>
        <span data-tone="window"><i></i>可用窗口 00:28–08:31 · 最高 25°</span>
      </div>
      <p class="s9-eme-profile-note">剖面只连月球在地平线之上的 10 个整点；窗口边界来自 1 分钟采样，见 03。它不表示链路预算。</p>
    </div>
    <div class="s9-eme-tbl-wrap" role="region" aria-label="${escText(planner.table)}">
      <table class="s9-eme-tbl">
        <caption class="s9-sr-only">${escText(planner.table)}</caption>
        <thead>
          <tr>
            <th scope="col">${escText(planner.colTime)}</th>
            <th scope="col">${escText(planner.colAz)}</th>
            <th scope="col">${escText(planner.colEl)}</th>
            <th scope="col">${escText(planner.colRange)}</th>
            <th scope="col">${escText(planner.colLoss)}</th>
            <th scope="col">${escText(planner.colDoppler)}</th>
          </tr>
        </thead>
        <tbody>${S9.EM_ROWS.map(S9.emTableRow).join('')}</tbody>
      </table>
    </div>
    <div class="s9-eme-horizon-foot">${F.note('表从「此刻」起每隔 1 小时一行，不是钟点整点；只列仰角 ≥ 0° 的时刻。月球一直在地平线之下时显示「未来 24 小时月球一直在地平线之下。」，不补示例行。')}</div>
  `, { className: 's9-eme-horizon', attrs: `aria-labelledby="em-t-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 未来 24 小时 / HORIZON', `${P.rows} 个时刻 · 只列月球在地平线之上`) })}`;

  /* ---------- 03 可用窗口 ---------- */
  const windowsPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="em-w-h">可用窗口：本台与共同窗口</h3>
    <div class="s9-eme-window-block">
      <div class="s9-eme-window-head"><span>${escText(planner.mine)}</span><span class="s9-mono">A</span></div>
      <ol class="s9-eme-window-list">${S9.EM_WINDOWS.map((w) => S9.emWindow(w, 'mine')).join('')}</ol>
      <p class="s9-eme-window-axis s9-mono" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></p>
    </div>
    <div class="s9-eme-window-block s9-eme-window-block--mutual">
      <div class="s9-eme-window-head"><span>${escText(planner.mutual)}</span><span class="s9-mono">A · B</span></div>
      <ol class="s9-eme-window-list">${S9.EM_WINDOWS.map((w) => S9.emWindow(w, 'mutual')).join('')}</ol>
      <p class="s9-eme-window-axis s9-mono" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></p>
    </div>
    <div class="s9-eme-window-empty" role="note">
      <span class="s9-eme-window-empty-k s9-mono">EMPTY / INVALID</span>
      <p>${escText(planner.none)}</p>
      <p>${escText(planner.invalidDx)}</p>
    </div>
    <div class="s9-eme-windows-foot">${F.note('窗口列表不截断：24 小时扫描里一端最多两三个窗口，静默丢条目比多显示一行更糟。起点 / 终点被查询边界截断时，行内保留原文注记。')}</div>
    <p class="s9-eme-note">${escText(planner.note)}</p>
  `, { className: 's9-eme-windows', attrs: `aria-labelledby="em-w-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 可用窗口 / WINDOWS', `本台 + 共同 · 1 分钟精度 · ${P.windows} 个窗口`) })}`;

  /* ---------- 04 核心概念 ---------- */
  const concepts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="em-c-h">核心概念：5 条</h3>
    <div class="s9-eme-concept-grid">${S9.EM_CONCEPTS.map(S9.emConceptCard).join('')}</div>
    <div class="s9-eme-concepts-foot">${F.note('五条按 core 源顺序：机制 → 损耗 → 窗口 → 衰落 → 极化；右侧读法键只摘原文里的词与数字（地球任意两地 / 250dB+ / 月球位置 + 多普勒 / 0.1～数 Hz / 圆极化）。')}</div>
  `, { className: 's9-eme-concepts-panel', attrs: `aria-labelledby="em-c-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 核心概念 / CONCEPTS', `${P.concepts} 条 · 术语 + 说明 · 原文照录`) })}`;

  /* ---------- 05 设备要求 ---------- */
  const requirements = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="em-r-h">设备要求：3 项</h3>
    <div class="s9-eme-req-head s9-mono" aria-hidden="true"><span>#</span><span>项目 / 要求 / 说明</span><span>摘录</span></div>
    <ol class="s9-eme-req-list">${S9.EM_REQUIREMENTS.map(S9.emRequirementRow).join('')}</ol>
    <div class="s9-eme-reqs-foot">${F.note('三项按 core 源顺序；要求列是原文的整段短语，说明逐字照录。模式一项保留「JT65 已淘汰，两者是互不兼容的两种协议」这句边界。')}</div>
  `, { className: 's9-eme-reqs', attrs: `aria-labelledby="em-r-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('05 设备要求 / REQUIREMENTS', `${P.requirements} 项 · 项目 / 要求 / 说明 · 原文照录`) })}`;

  /* ---------- 06 操作要点 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="em-o-h">操作要点：3 条</h3>
    <ol class="s9-eme-ops">${S9.EM_TIPS.map(S9.emTipRow).join('')}</ol>
    <div class="s9-eme-ops-foot">${F.note('三条按 core 源顺序；标签「模式 / 波段 / 对准」只摘每条正文里的词，不新增步骤。')}</div>
  `, { className: 's9-eme-tips-panel', attrs: `aria-labelledby="em-o-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('06 操作要点 / OPERATING', `${P.tips} 条 · 原文照录`) })}`;

  /* ---------- 07 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-eme-after-body">
      <div class="s9-eme-after-cell">
        <div class="s9-eme-after-head">
          <span class="s9-eme-after-no s9-mono">01</span>
          <span class="s9-eme-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-eme-after-figure"><span class="s9-eme-after-num s9-mono">3</span><span class="s9-eme-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /eme → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-eme-after-cell">
        <div class="s9-eme-after-head">
          <span class="s9-eme-after-no s9-mono">02</span>
          <span class="s9-eme-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-eme-topics">${S9.EM_RELATED.map((t) => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记：特殊传播 / 业余卫星 / 传播预测；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-eme-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-eme-after', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('07 页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = `${F.panel('', '', `
    <div class="s9-eme-table-wrap" role="region" aria-label="状态与空态表（可横向滚动）">
      ${F.table(
        ['状态', '触发', '页面表现'],
        S9.EM_STATES.map((s) => [F.mono(s.name), s.trigger, s.view]),
        { density: 'compact' },
      )}
    </div>
    ${F.note('计算是同步的：没有加载态、错误态或网络降级；「按此刻刷新」只重取时钟。缺网格 / 对方非法 / 无窗口都不补示例读数。')}
  `, { className: 's9-eme-states', rawBody: true, head: F.panelHead('状态与空态 / STATES', `${S9.EM_STATES.length} 种 · 全部来自输入边界`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-eme-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-eme-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-eme-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-eme-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右链路仪；01 表单 + 此刻读数并排；02 剖面 + 6 列表；03 两条窗口；04 两列五卡；05 / 06 行式；07 两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，链路仪整宽；01 表单在上、读数整宽；02 6 列表仍成立；04 两列；05 / 06 行式；07 两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '链路仪收成 50px 三段尺；01 单列；02 表变 2×2 读数卡（无横滑）；03 单列；04 单列；05 / 06 上下排；07 纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-eme-layouts-foot">${F.note('本页有输入与同步计算，因此状态比静态速查页多：见上方「状态与空态」。版式只重排，不增删功能。')}</div>
  `, { className: 's9-eme-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-eme-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('计划器输入'), `${P.bands} 档频段 / 本台网格 / 对方网格（可选）/ 最低仰角 / 按此刻刷新`, 'pages/eme/eme_planner.rs · ui::{Field, Input, SimpleSelect, NumberField, Button}', F.badge('本地计算', 'accent')],
          [F.mono('此刻读数'), '方位 / 仰角 / 月距 / 损耗变化 / 多普勒 / 月相', 'eme_plan::plan · moon::{topocentric, phase, range_rate_km_s, echo_doppler_hz, path_loss_delta_db}', F.badge('随输入可得', 'accent')],
          [F.mono('时刻表'), `最多 24 行 × 6 列（每小时一行，只列 el ≥ 0；板内 ${P.rows} 行样本）`, 'eme_plan::plan 的 rows（SPAN_HOURS 24 / TABLE_STEP_S 3600）', F.badge('随输入可得', 'accent')],
          [F.mono('可用窗口'), '本台 + 共同（1 分钟步长）', 'moon::windows · Mutual::{NotRequested, InvalidGrid, Windows}', F.badge('随输入可得', 'accent')],
          [F.mono('本台网格默认值'), '日志里当前台站的网格', 'log store · active_station().gridsquare', F.badge('本地存档')],
          [F.mono('核心概念'), `${P.concepts} 条：术语 / 说明`, 'ham_web_core::eme::EME_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('设备要求'), `${P.requirements} 项：项目 / 要求 / 说明`, 'ham_web_core::eme::EME_REQUIREMENTS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${P.tips} 条：正文`, 'ham_web_core::eme::EME_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('仰角剖面'), '10 个整点 + 5° 门槛 + 00:28–08:31 窗口', '设计板绘制 · 数据取自时刻表与窗口', F.badge('派生')],
          [F.mono('读法键 / 摘录'), '地球任意两地 / 250dB+ / 月球位置 + 多普勒 / 0.1～数 Hz / 圆极化；阵列 / 抛物面 / 功放 / Q65', '设计板派生 · 原文词与数字', F.badge('派生')],
          [F.mono('页尾自测'), '/eme → 传播，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${P.related} 条：特殊传播 / 业余卫星 / 传播预测`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条：11 条知识条目 + 1 条页面入口`, 'core::search（pairs / triples / tips + registry 循环）', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段原文经 kt_tracked 挂知识库词典（en / es；术语 EME 本身不译，词典 21 条）`, 'data/knowledge-i18n/{en,es}/eme.json · data/i18n/*/radio.json 的 radio.eme-*', F.badge('译文层')],
          [F.mono('空态策略'), '缺网格 / 对方非法 / 无窗口 / 边界截断各有原文文案（见状态表）；缺网格不硬算，不补示例读数', 'eme_plan::plan 返回 Option + Mutual 分支', F.badge('保持空态')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；本台网格只读日志，不回写', '页面无参数、无存储写入', F.badge('只读')],
          [F.mono('时钟'), '浏览器 Date.now()；按钮只重取此刻', 'js_sys::Date::now / 按此刻刷新', F.badge('本地时钟')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('链路仪、频段键、仰角剖面、窗口条与读法键都是版式层：core 只有 5 + 3 + 3 条原文与 plan() 的读数；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档（除当前台站网格）。')}
  `, { className: 's9-eme-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-eme-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 链路仪）→ 01 计划器 → 02 时刻表 → 03 窗口 → 04 概念 → 05 要求 → 06 要点 → 07 页尾 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.btn · F.field · F.input · F.chip'],
          ['差异清单', `本页 = ${P.concepts} 概念 + ${P.requirements} 项要求 + ${P.tips} 条要点 + 计划器（4 项输入 + 6 组读数 + ${P.rows} 行时刻表 + 窗口）；无搜索框 / 详情抽屉 / 本地存档写入。`],
          ['相邻页面', '/propagation 传播与电离层；/special-prop 特殊传播；/muf 传播预测；/satellites 业余卫星；/frequencies 常用频率。EME 只在月球几何上成立，不并入其它传播方式。'],
          ['覆盖路由', '/eme · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-eme-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 计算型速查 + 计划器') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-eme-page">
    ${head}
    ${plannerPanel}
    ${tablePanel}
    ${windowsPanel}
    ${concepts}
    ${requirements}
    ${tips}
    ${after}
    ${states}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
