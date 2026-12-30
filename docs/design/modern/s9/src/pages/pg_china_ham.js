/* S9 CONSOLE · s9/src/pages/pg_china_ham.js · 国内业余卫星与 409 MHz 对讲机（/china-ham）页面级板
   功能基线：crates/app/src/pages/china_ham.rs
   + crates/core/src/china_ham.rs::{XW2_TRANSPONDERS, PMR_VS_HAM, CHINA_HAM_CONCEPTS, CHINA_HAM_TIPS}
   版面：页头（频段归属梯）→ 01 概念四读（A 太空段 / B 地面段）
        → 02 六星转发器台（6 星 × 4 字段 + 制式条 + 信标偏移）
        → 03 双身份证（409 信道格 / 业余段条 + 6 维对照）→ 04 操作底线（4 条）
        → 页尾（自测 / 相关 / 溯源 / 页脚）→ 版式 / 契约 / 族级参考。

   4 概念、6 颗转发器 × 4 字段、6 维 × 2 列对照与 4 条要点都是 crates/core 的逐字快照。
   页头频段归属、20 格信道、信标 −15 kHz 与业余段内位置只是呈现派生：原文整句仍在各条里。
   页面本身没有输入、判分、筛选、详情、存储或请求；/china-ham 未登记自测、相关主题与溯源，
   页尾只说明「不出现」。真实口径与差异见 docs/design/modern/s9-china-ham-page-redesign.md。 */

/* crates/core/src/china_ham.rs::CHINA_HAM_CONCEPTS（4 条，顺序与字面照录）。
   segment / tone / glyph 是呈现分组：前两条属太空段，后两条属地面段。 */
S9.CHM_CONCEPTS = [
  {
    term: '希望二号（XW-2）',
    text: '中国业余卫星系列（CAS-3），共 6 颗，均搭载 U/V 模式 20 kHz 带宽线性转发器；多颗已再入，可用状态以 AMSAT 现状为准。',
    segment: 'space',
    tone: 'blue',
    glyph: 'orbit',
  },
  {
    term: '线性转发器',
    text: '把上行通带里的整段信号搬到下行通带，SSB/CW 可同时通联；XW-2 为反相（上行向高、下行向低）。',
    segment: 'space',
    tone: 'blue',
    glyph: 'transponder',
  },
  {
    term: '公众对讲机',
    text: '工作于 409 MHz 频段、免执照的低功率对讲机，只用于短距离日常通信，不能进业余频段。',
    segment: 'ground',
    tone: 'green',
    glyph: 'pmr',
  },
  {
    term: '业余手台',
    text: '工作在业余频段的收发信机，操作者须持操作证书、设备须办执照，功率与用途都受业余电台规则约束。',
    segment: 'ground',
    tone: 'gold',
    glyph: 'ham',
  },
];

/* crates/core/src/china_ham.rs::XW2_TRANSPONDERS（6 颗 × 4 字段，顺序与字面照录）。 */
S9.CHM_XW2 = [
  ['XW-2A（CAS-3A）', '145.675 MHz', '435.040 MHz', '145.660 MHz'],
  ['XW-2B（CAS-3B）', '145.740 MHz', '435.100 MHz', '145.725 MHz'],
  ['XW-2C（CAS-3C）', '145.805 MHz', '435.160 MHz', '145.790 MHz'],
  ['XW-2D（CAS-3D）', '145.870 MHz', '435.220 MHz', '145.855 MHz'],
  ['XW-2E（CAS-3E）', '145.925 MHz', '435.280 MHz', '145.910 MHz'],
  ['XW-2F（CAS-3F）', '145.990 MHz', '435.340 MHz', '145.975 MHz'],
];

/* crates/core/src/china_ham.rs::PMR_VS_HAM（6 维 × 3 字段，顺序与字面照录）。 */
S9.CHM_PMR = [
  ['使用频段', '409.7500–409.9875 MHz（12.5 kHz 间隔 20 个信道）', '430–440 MHz 业余 UHF 段（次要业务）'],
  ['执照', '免执照、免频率使用许可', '需《业余无线电台操作证书》+ 电台执照'],
  ['发射功率', '低功率（约 0.5 W e.r.p.，以附件 3 为准）', '按执照类别，可较大功率'],
  ['干扰保护', '不得要求免受有害干扰', '按业余业务规则，次要业务需避让主要业务'],
  ['设备限制', '不得具备使用业余电台频段的能力', '不得按公众对讲机免执照使用'],
  ['典型用途', '短距离日常通信（家庭、户外）', '业余无线电通信与实验'],
];

/* crates/core/src/china_ham.rs::CHINA_HAM_TIPS（4 条，顺序照录）。 */
S9.CHM_TIPS = [
  'XW-2 转发器频率是发射时的设计值；卫星会随寿命关停，操作前务必查 AMSAT 卫星状态页确认还在不在。',
  '公众对讲机「免执照」只适用于 409 MHz 低功率那一类：拿业余手台当公众对讲机用、或把公众对讲机改到业余频段，都违反各自的规则。',
  '公众对讲机与业余手台的频段、功率、执照要求完全不同，两者不能互相替代。',
  '409 MHz 公众对讲机不享有干扰保护，遇到干扰自行换信道即可。',
];

/* 要点标签是呈现派生；正文保持原文顺序。 */
S9.CHM_TIP_TAGS = ['时效', '越界', '不可互替', '干扰'];

/* 拆分「数值 + 单位」：只用于排版（数值大、单位小），不改变原文。 */
S9.chmSplitFreq = (text) => {
  const m = String(text).match(/^([\d.]+) (MHz)$/);
  return m ? { value: m[1], unit: m[2] } : { value: String(text), unit: '' };
};

/* 卫星名拆成「XW-2A」+「（CAS-3A）」两段排版；textContent 拼起来仍是原文。 */
S9.chmSplitName = (text) => {
  const m = String(text).match(/^(XW-2[A-F])（(CAS-3[A-F])）$/);
  return m ? { main: m[1], sub: `（${m[2]}）` } : { main: String(text), sub: '' };
};

/* 表内范围的数字派生：只取表内读数的最小 / 最大值。 */
S9.chmRange = (values, digits = 3) => {
  const nums = values.map((v) => parseFloat(v));
  return [Math.min(...nums).toFixed(digits), Math.max(...nums).toFixed(digits)];
};

S9.chmGlyph = (kind) => {
  if (kind === 'orbit') {
    const dots = [[10, 25], [19, 16], [29, 11], [39, 11], [49, 16], [58, 25]]
      .map(([x, y]) => `<circle class="s9-chm-glyph-dot" cx="${x}" cy="${y}" r="1.8"></circle>`)
      .join('');
    return `<svg class="s9-chm-glyph-svg" viewBox="0 0 68 40" fill="none" aria-hidden="true">
      <path class="s9-chm-glyph-axis" d="M4 33h60"></path>
      <path class="s9-chm-glyph-arc" d="M6 29C16 4 52 4 62 29"></path>
      <rect class="s9-chm-glyph-body" x="30" y="7" width="8" height="6" rx="1"></rect>
      <path class="s9-chm-glyph-line" d="M30 10H20M38 10h10"></path>
      ${dots}
    </svg>`;
  }
  if (kind === 'transponder') {
    return `<svg class="s9-chm-glyph-svg" viewBox="0 0 68 40" fill="none" aria-hidden="true">
      <path class="s9-chm-glyph-line" d="M8 11h52M8 29h52"></path>
      <path class="s9-chm-glyph-arrow" d="M14 11l5-4M14 11l5 4M54 29l-5-4M54 29l-5 4"></path>
      <path class="s9-chm-glyph-dash" d="M34 11v18"></path>
      <path class="s9-chm-glyph-arc" d="M28 20c2-4 8-4 10 0"></path>
    </svg>`;
  }
  if (kind === 'pmr') {
    const ticks = Array.from({ length: 20 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
    return `<span class="s9-chm-glyph-pmr" aria-hidden="true">
      <span class="s9-chm-glyph-pmr-grid">${ticks}</span>
    </span>`;
  }
  return `<svg class="s9-chm-glyph-svg" viewBox="0 0 68 40" fill="none" aria-hidden="true">
    <rect class="s9-chm-glyph-body" x="24" y="4" width="20" height="32" rx="2"></rect>
    <path class="s9-chm-glyph-axis" d="M28 9h12M28 31h12"></path>
    <path class="s9-chm-glyph-line" d="M52 12v12M48 18l4-6 4 6"></path>
    <circle class="s9-chm-glyph-dot" cx="54" cy="30" r="3"></circle>
    <path class="s9-chm-glyph-dash" d="M50 30h8"></path>
  </svg>`;
};

S9.chmPanelHead = (no, title, en, meta, id) => `<header class="s9-chm-ph">
  <span class="s9-chm-ph-no s9-mono" aria-hidden="true">${no}</span>
  <h3 class="s9-chm-ph-title" id="${id}">${title}</h3>
  <span class="s9-chm-ph-en s9-mono">${en}</span>
  <span class="s9-chm-ph-meta s9-label">${meta}</span>
</header>`;

S9.chmBandLadder = () => {
  const xw2 = S9.CHM_XW2;
  const down = S9.chmRange(xw2.map((row) => row[1]));
  const up = S9.chmRange(xw2.map((row) => row[2]));
  const pmr = S9.CHM_PMR[0][1].match(/^([\d.]+)–([\d.]+) MHz/);
  const rows = [
    {
      tone: 'blue',
      range: `${down[0]}–${down[1]}`,
      unit: 'MHz',
      role: '卫星下行 · 接收',
      tag: '6 星',
      meta: '',
    },
    {
      tone: 'green',
      range: pmr ? `${pmr[1]}–${pmr[2]}` : '409.7500–409.9875',
      unit: 'MHz',
      role: '公众对讲机 · 免执照',
      tag: '20 信道',
      meta: '',
    },
    {
      tone: 'gold',
      range: '430–440',
      unit: 'MHz',
      role: '业余 UHF · 次要业务',
      tag: '需执照',
      meta: `含 ${up[0]}–${up[1]} 卫星上行`,
    },
  ];
  return `<div class="s9-chm-band" role="img" aria-label="频段归属示意：145.675 到 145.990 MHz 为 XW-2 卫星下行接收，409.7500 到 409.9875 MHz 为免执照公众对讲机，430 到 440 MHz 为业余 UHF 次要业务，435.040 到 435.340 MHz 的卫星上行落在业余段内；非等比；145 ↓ 与 435 ↑ 是同一转发器的两端（U/V 反相）；409 不落在 430–440 业余段内。">
    <div class="s9-chm-band-head"><span>频段归属 / BAND OWNERSHIP</span><span class="s9-mono">非等比</span></div>
    ${rows.map((r) => `<div class="s9-chm-band-row" data-tone="${r.tone}">
      <span class="s9-chm-band-dot" aria-hidden="true"></span>
      <div class="s9-chm-band-body">
        <span class="s9-chm-band-range s9-mono">${r.range}<i>${r.unit}</i></span>
        <span class="s9-chm-band-role">${r.role}${r.meta ? `<i>${r.meta}</i>` : ''}</span>
      </div>
      <span class="s9-chm-band-tag">${r.tag}</span>
    </div>`).join('')}
    <p class="s9-chm-band-note">145 ↓ 与 435 ↑ 是同一转发器的两端（U/V 反相）；409 不落在 430–440 业余段内。范围取自表内读数。</p>
  </div>`;
};

S9.B.pg_china_ham = () => {
  const concepts = S9.CHM_CONCEPTS;
  const xw2 = S9.CHM_XW2;
  const pmr = S9.CHM_PMR;
  const tips = S9.CHM_TIPS;
  const contract = S9.routeDataContract('/china-ham', 'operating');

  const down = S9.chmRange(xw2.map((row) => row[1]));
  const up = S9.chmRange(xw2.map((row) => row[2]));
  const beacon = S9.chmRange(xw2.map((row) => row[3]));
  const deltas = xw2.map((row) => (parseFloat(row[1]) - parseFloat(row[3])) * 1000);
  const delta = Math.round(deltas[0] * 10) / 10;
  const pmrBand = pmr[0][1].match(/^([\d.]+)–([\d.]+) MHz/);
  const pmrStart = pmrBand ? pmrBand[1] : '409.7500';
  const pmrEnd = pmrBand ? pmrBand[2] : '409.9875';
  const hamBand = pmr[0][2].match(/^(\d+)–(\d+) MHz/);
  const hamStart = hamBand ? Number(hamBand[1]) : 430;
  const hamEnd = hamBand ? Number(hamBand[2]) : 440;
  const upStart = parseFloat(up[0]);
  const upEnd = parseFloat(up[1]);
  const insetLeft = ((upStart - hamStart) / (hamEnd - hamStart)) * 100;
  const insetWidth = ((upEnd - upStart) / (hamEnd - hamStart)) * 100;
  const count = `${concepts.length} 概念 · ${xw2.length} 转发器 · ${pmr.length} 维对比 · ${tips.length} 要点`;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-chm-head" ${S9.attrI(1)}>
    <div class="s9-chm-head-main">
      <span class="s9-chm-kicker s9-mono">OPERATING / CHINA · SATELLITE &amp; 409 MHz</span>
      <div class="s9-chm-title-row">
        <h2 class="s9-h s9-chm-title">国内业余卫星与 409 MHz 对讲机</h2>
        <span class="s9-chm-title-en s9-mono">XW-2 / PMR 409</span>
        <span class="s9-chm-count s9-mono">${count}</span>
      </div>
      <p class="s9-chm-sub">希望二号转发器频率表与公众对讲机 / 业余手台的合规区别</p>
      <p class="s9-chm-scope">一页两段：A 太空段只读 6 颗 XW-2 的上下行与信标；B 地面段只对照 409 MHz 公众机与业余手台的频段、执照、功率与边界。过境预测见 /satellites，操作流程见 /sat-operation，频率合规见 /compliance。</p>
    </div>
    <div class="s9-chm-head-side">
      <div class="s9-chm-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      ${S9.chmBandLadder()}
    </div>
  </div>`;

  /* ---------- 01 概念四读 ---------- */
  const conceptCard = (c, i) => `<article class="s9-chm-concept" data-tone="${c.tone}">
    <header class="s9-chm-concept-head">
      <span class="s9-chm-concept-no s9-mono" aria-hidden="true">${pad(c.no || i + 1)}</span>
      <h4 class="s9-chm-concept-term">${escText(c.term)}</h4>
      <span class="s9-chm-concept-glyph" data-glyph="${c.glyph}">${S9.chmGlyph(c.glyph)}</span>
    </header>
    <p class="s9-chm-concept-text">${escText(c.text)}</p>
  </article>`;

  const segment = (no, name, en, tone, cards) => `<div class="s9-chm-segment" data-tone="${tone}">
    <div class="s9-chm-segment-rail">
      <span class="s9-chm-segment-no s9-mono" aria-hidden="true">${no}</span>
      <b class="s9-chm-segment-name">${name}</b>
      <span class="s9-chm-segment-en s9-mono">${en}</span>
      <span class="s9-chm-segment-n s9-mono">${cards.length} 条</span>
    </div>
    <div class="s9-chm-segment-cards">${cards.map(conceptCard).join('')}</div>
  </div>`;

  const spaceCards = concepts.map((c, i) => ({ ...c, no: i + 1 })).filter((c) => c.segment === 'space');
  const groundCards = concepts.map((c, i) => ({ ...c, no: i + 1 })).filter((c) => c.segment === 'ground');

  const conceptsPanel = `${F.panel('', '', `
    ${S9.chmPanelHead('01', '核心概念', 'FOUR TERMS', '4 条 · A 太空段 2 + B 地面段 2', 'chm-concepts')}
    <div class="s9-chm-segments">
      ${segment('A', '太空段', 'ORBIT', 'blue', spaceCards)}
      ${segment('B', '地面段', 'GROUND', 'green', groundCards)}
    </div>
    <div class="s9-chm-foot">${F.note('4 条术语与说明逐字照录 core；A / B 分段是呈现分组（前两条属卫星，后两条属地面），不改变原文顺序。')}</div>
  `, { className: 's9-chm-panel', flush: true, attrs: `aria-labelledby="chm-concepts" ${S9.attrI(2)}`, tag: 'section' })}`;

  /* ---------- 02 六星转发器台 ---------- */
  const modeChips = ['U/V 模式', '反相', '20 kHz 带宽', 'SSB / CW 同时', 'CW 信标']
    .map((chip) => `<span class="s9-chm-mode">${chip}</span>`)
    .join('');

  const xw2Row = (row, i) => {
    const name = S9.chmSplitName(row[0]);
    const dl = S9.chmSplitFreq(row[1]);
    const ul = S9.chmSplitFreq(row[2]);
    const bcn = S9.chmSplitFreq(row[3]);
    return `<li class="s9-chm-xw2-row">
      <span class="s9-chm-xw2-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-chm-xw2-sat"><b>${name.main}</b><i>${name.sub}</i></div>
      <div class="s9-chm-xw2-cell" data-dir="down">
        <span class="s9-chm-xw2-key s9-sr-only">下行（接收）</span>
        <span class="s9-chm-xw2-short" aria-hidden="true">下行 ↓</span>
        <span class="s9-chm-xw2-dir" aria-hidden="true">↓</span>
        <span class="s9-chm-xw2-value"><b>${dl.value}</b><i> ${dl.unit}</i></span>
      </div>
      <div class="s9-chm-xw2-cell" data-dir="up">
        <span class="s9-chm-xw2-key s9-sr-only">上行（发射）</span>
        <span class="s9-chm-xw2-short" aria-hidden="true">上行 ↑</span>
        <span class="s9-chm-xw2-dir" aria-hidden="true">↑</span>
        <span class="s9-chm-xw2-value"><b>${ul.value}</b><i> ${ul.unit}</i></span>
      </div>
      <div class="s9-chm-xw2-cell" data-dir="beacon">
        <span class="s9-chm-xw2-key s9-sr-only">CW 信标</span>
        <span class="s9-chm-xw2-short" aria-hidden="true">CW 信标</span>
        <span class="s9-chm-xw2-dir" aria-hidden="true">•</span>
        <span class="s9-chm-xw2-value"><b>${bcn.value}</b><i> ${bcn.unit}</i></span>
      </div>
      <span class="s9-chm-xw2-delta s9-mono"><span class="s9-sr-only">信标比下行低 ${delta} kHz</span>−${delta} kHz</span>
    </li>`;
  };

  const xw2Panel = `${F.panel('', '', `
    ${S9.chmPanelHead('02', '希望二号（XW-2）转发器频率', 'TRANSPONDER DECK', '6 星 × 4 字段 · 发射设计值', 'chm-xw2')}
    <div class="s9-chm-xw2-meta">
      <div class="s9-chm-modes" aria-label="转发器制式摘要">${modeChips}</div>
      <div class="s9-chm-ranges">
        <div class="s9-chm-range"><span>下行范围 · 接收</span><b class="s9-mono">${down[0]}–${down[1]}</b><i> MHz</i></div>
        <div class="s9-chm-range"><span>上行范围 · 发射</span><b class="s9-mono">${up[0]}–${up[1]}</b><i> MHz</i></div>
        <div class="s9-chm-range" data-tone="muted"><span>CW 信标范围</span><b class="s9-mono">${beacon[0]}–${beacon[1]}</b><i> MHz</i></div>
      </div>
    </div>
    <div class="s9-chm-xw2">
      <div class="s9-chm-xw2-head" aria-hidden="true">
        <span></span><span>卫星</span><span>下行（接收）</span><span>上行（发射）</span><span>CW 信标</span><span>信标偏移</span>
      </div>
      <ol class="s9-chm-xw2-list">${xw2.map(xw2Row).join('')}</ol>
    </div>
    <div class="s9-chm-foot">${F.note('卫星名、下行、上行与 CW 信标逐字照录 core；上下行范围、信标 −15 kHz 与反相方向是表内读数与概念原文的呈现派生。频率为发射设计值，是否在轨以 AMSAT 现状为准。')}</div>
  `, { className: 's9-chm-panel', flush: true, attrs: `aria-labelledby="chm-xw2" ${S9.attrI(3)}`, tag: 'section' })}`;

  /* ---------- 03 双身份证 ---------- */
  const channelCells = Array.from({ length: 20 }, (_, i) => `<i${i === 0 || i === 19 ? ' data-edge="1"' : ''}></i>`).join('');

  const idCards = `<div class="s9-chm-ids">
    <article class="s9-chm-id" data-tone="green">
      <header class="s9-chm-id-head">
        <span class="s9-chm-id-no s9-mono" aria-hidden="true">01</span>
        <h4 class="s9-chm-id-title">公众对讲机（409 MHz）</h4>
        <span class="s9-chm-id-stamp">免执照</span>
      </header>
      <div class="s9-chm-ch20" role="img" aria-label="409 MHz 公众对讲机频段示意：409.7500 到 409.9875 MHz，12.5 kHz 间隔共 20 个信道">
        <div class="s9-chm-ch20-head"><span class="s9-mono">${pmrStart}</span><span>20 信道 · 12.5 kHz</span><span class="s9-mono">${pmrEnd}</span></div>
        <div class="s9-chm-ch20-grid" aria-hidden="true">${channelCells}</div>
        <div class="s9-chm-ch20-foot"><span class="s9-mono">CH 01</span><span>信道格 · 呈现派生</span><span class="s9-mono">CH 20</span></div>
      </div>
      <p class="s9-chm-id-note">频段与 20 个信道取自「使用频段」原文；功率限值以附件 3 为准。</p>
    </article>
    <article class="s9-chm-id" data-tone="gold">
      <header class="s9-chm-id-head">
        <span class="s9-chm-id-no s9-mono" aria-hidden="true">02</span>
        <h4 class="s9-chm-id-title">业余手台（UHF）</h4>
        <span class="s9-chm-id-stamp">需证书 + 执照</span>
      </header>
      <div class="s9-chm-ham" role="img" aria-label="430 到 440 MHz 业余 UHF 段示意：435.040 到 435.340 MHz 的 XW-2 卫星上行范围落在段内，按频率等比放置">
        <div class="s9-chm-ham-head"><span class="s9-mono">430</span><span>业余 UHF · 次要业务</span><span class="s9-mono">440 MHz</span></div>
        <div class="s9-chm-ham-bar" aria-hidden="true"><span class="s9-chm-ham-inset" style="left:${insetLeft.toFixed(1)}%;width:${insetWidth.toFixed(1)}%"></span></div>
        <div class="s9-chm-ham-foot"><span class="s9-mono">${up[0]}–${up[1]} ↑</span><span>卫星上行落在段内</span></div>
      </div>
      <p class="s9-chm-id-note">430–440 MHz 与上行范围取自表内读数；段内位置按频率等比，非整段占宽。</p>
    </article>
  </div>`;

  const cmpRow = (row, i) => `<div class="s9-chm-cmp-row"${i === 4 ? ' data-guard="1"' : ''}>
    <dt class="s9-chm-cmp-dim">
      <span class="s9-chm-cmp-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-chm-cmp-name">${escText(row[0])}</span>
      ${i === 4 ? '<span class="s9-chm-cmp-guard">不得越界</span>' : ''}
    </dt>
    <dd class="s9-chm-cmp-cell" data-tone="green">
      <span class="s9-chm-cmp-key s9-sr-only">公众对讲机（409 MHz）</span>
      <span class="s9-chm-cmp-text">${escText(row[1])}</span>
    </dd>
    <dd class="s9-chm-cmp-cell" data-tone="gold">
      <span class="s9-chm-cmp-key s9-sr-only">业余手台（UHF）</span>
      <span class="s9-chm-cmp-text">${escText(row[2])}</span>
    </dd>
  </div>`;

  const pairPanel = `${F.panel('', '', `
    ${S9.chmPanelHead('03', '公众对讲机 vs 业余手台', 'TWO LICENCES', '6 维对比 · 2 种身份', 'chm-pair')}
    ${idCards}
    <div class="s9-chm-cmp-head" aria-hidden="true"><span>维度</span><span>公众对讲机（409 MHz）</span><span>业余手台（UHF）</span></div>
    <dl class="s9-chm-cmp">${pmr.map(cmpRow).join('')}</dl>
    <div class="s9-chm-foot">${F.note('6 维 × 2 列共 12 段原文逐字照录 core；两卡的信道格、业余段条、免执照 / 需执照标签只做身份摘要。设备限制行是两种设备互不替代的边界，原文仍在行内。')}</div>
  `, { className: 's9-chm-panel', flush: true, attrs: `aria-labelledby="chm-pair" ${S9.attrI(4)}`, tag: 'section' })}`;

  /* ---------- 04 操作底线 ---------- */
  const tipRow = (text, i) => `<article class="s9-chm-tip" data-tip="${i + 1}">
    <span class="s9-chm-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-chm-tip-tag">${S9.CHM_TIP_TAGS[i]}</span>
    <p class="s9-chm-tip-text">${escText(text)}</p>
  </article>`;

  const tipsPanel = `${F.panel('', '', `
    ${S9.chmPanelHead('04', '要点', 'KEY POINTS', '4 条 · 原文顺序', 'chm-tips')}
    <div class="s9-chm-tips">${tips.map(tipRow).join('')}</div>
    <div class="s9-chm-foot">${F.note('标签（时效 / 越界 / 不可互替 / 干扰）是呈现派生；4 条正文逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-chm-panel', flush: true, attrs: `aria-labelledby="chm-tips" ${S9.attrI(5)}`, tag: 'section' })}`;

  /* ---------- 页尾 ---------- */
  const afterCell = (no, title, state, text) => `<div class="s9-chm-after-cell">
    <span class="s9-chm-after-no s9-mono" aria-hidden="true">${no}</span>
    <div class="s9-chm-after-main"><h4>${title}</h4><span class="s9-chm-after-state">${state}</span></div>
    <p class="s9-note">${text}</p>
  </div>`;

  const afterPanel = `${F.panel('', '', `
    ${S9.chmPanelHead('05', '页尾', 'AFTER', '自测 0 · 相关 0 · 溯源 0 · 站点页脚', 'chm-after')}
    <div class="s9-chm-after">
      ${afterCell('01', '自测', '未登记', '/china-ham 不在 topic_quiz::TOPIC_TOPS 中；路由外壳不追加自测块。')}
      ${afterCell('02', '相关主题', '未登记', '/china-ham 不在 related::RELATED 中；路由外壳不追加相关主题。')}
      ${afterCell('03', '溯源', '不出现', '页面未调用 ProvenanceNote；设计板不补「依据 / 核对日期」。')}
      ${afterCell('04', '站点页脚', '外壳承担', '页面未调用 use_no_site_footer，页脚由站点外壳承担；设计板不画页脚。')}
    </div>
    <div class="s9-chm-foot">${F.note('本页页尾没有自测、相关主题与溯源；这里只标「不出现」，不为设计板补假块。')}</div>
  `, { className: 's9-chm-panel', flush: true, attrs: `aria-labelledby="chm-after" ${S9.attrI(6)}`, tag: 'section' })}`;

  /* ---------- 版式 / 契约 / 族级 ---------- */
  const wire = (kind) => `<div class="s9-chm-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind) => `<div class="s9-chm-layout" data-tone="${tone || ''}">
    ${F.tag(label, tone ? { tone } : {})}
    <h3>${title}</h3>
    ${wire(kind)}
    <p class="s9-chm-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-chm-layouts">
      ${layoutCard('桌面', '', '≥ 1001px', '页头左文右频段归属；概念 A / B 两段各 2 卡横排；转发器 6 行 6 列；双身份证 2 卡 + 6 维 3 列；要点 4 行；页尾 4 格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1000px', '频段归属在 ≤1000 移到页头下方；概念每段 2 卡横排；转发器改 3 列读数卡（下行 / 上行 / 信标同排）；身份证 2 卡保持横排，对照行 3 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '频段归属、概念卡、转发器、身份证、对照行、要点、页尾全部纵排；转发器改 2 列读数卡（信标通栏），字段名回到卡内；0 横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '0 外壳块', '自测 / 相关主题 / 溯源均未出现；站点页脚由外壳承担，设计板不画。', 'after')}
    </div>
    <div class="s9-chm-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾块的可见性。')}</div>
  `, { className: 's9-chm-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-chm-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), '4 条（名称 + 说明）：XW-2 / 线性转发器 / 公众对讲机 / 业余手台', 'ham_web_core::china_ham::CHINA_HAM_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('XW-2 转发器'), '6 颗 × 4 字段：卫星 / 下行 / 上行 / CW 信标', 'ham_web_core::china_ham::XW2_TRANSPONDERS', F.badge('静态数据', 'accent')],
          [F.mono('公众机 vs 业余台'), '6 维 × 3 字段：维度 / 公众对讲机 / 业余手台', 'ham_web_core::china_ham::PMR_VS_HAM', F.badge('静态数据', 'accent')],
          [F.mono('要点'), '4 条，顺序照录', 'ham_web_core::china_ham::CHINA_HAM_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('频段归属'), `145.675–${down[1]} ↓ / 409.7500–409.9875 / 430–440（含 ${up[0]}–${up[1]} ↑）`, '设计板派生 · 表内读数', F.badge('示意')],
          [F.mono('20 信道格'), '409.7500 → 409.9875，12.5 kHz 间隔 20 格', '设计板派生 · 「20 个信道」', F.badge('派生')],
          [F.mono('信标偏移'), `−${delta} kHz × 6（每颗卫星同值）`, '设计板派生 · 下行 − 信标', F.badge('派生')],
          [F.mono('业余段位置'), `${up[0]}–${up[1]} 在 430–440 内按频率等比`, '设计板派生 · 只示意位置', F.badge('示意')],
          [F.mono('页尾自测'), '未登记：/china-ham 不在 topic_quiz::TOPIC_TOPS', 'core::topic_quiz::TOPIC_TOPS', F.badge('不出现')],
          [F.mono('相关主题'), '未登记：/china-ham 不在 related::RELATED', 'core::related::RELATED', F.badge('不出现')],
          [F.mono('溯源'), '不出现：页面未调用 ProvenanceNote', 'crates/app/src/pages/china_ham.rs', F.badge('不出现')],
          [F.mono('站内搜索'), '未收录：core::search 未导入 china_ham', 'core::search', F.badge('不出现')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'china_ham.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（6 转发器 / 6 维 / 4 概念 / 4 要点）；本页无加载 / 错误态', 'crates/core 常量', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-chm-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-chm-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（频段归属）→ 01 概念四读（A 太空 / B 地面）→ 02 六星转发器台 → 03 双身份证 + 6 维对照 → 04 操作底线 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 自定义 s9-chm-* 图示'],
          ['差异清单', '本页 = 4 概念 + 6 转发器 + 6 维对照 + 4 要点；无搜索 / 筛选 / 详情 / 判分 / 存储。'],
          ['相邻页面', '/satellites 过境预测与多普勒；/sat-operation 卫星通联操作；/frequencies 常用频率；/bands 波段表；/compliance 频率功率合规。本页只做国内 XW-2 频率速查与 409 MHz 合规对照。'],
          ['覆盖路由', '/china-ham · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-chm-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-OP', 'operating 族 · 通联专题') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-chm-page">
    ${head}
    ${conceptsPanel}
    ${xw2Panel}
    ${pairPanel}
    ${tipsPanel}
    ${afterPanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
