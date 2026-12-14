/* S9 CONSOLE · s9/src/pages/pg_rig_reviews.js · 设备评测文章（/rig-reviews）页面级板
   功能基线：crates/app/src/pages/rig_reviews/mod.rs
   + crates/core/src/rig_reviews.rs::{RIG_REVIEWS, REVIEW_METRICS, REVIEW_GLOSSARY}
   + crates/core/src/gear_rx.rs（Sherwood 实测表，按器材 id 现场取数）
   + 页头「机型库」动作（/gear）。
   版面：页头（身份 + 实测覆盖盘 + 三条口径）→ 4 项读数
        → 00 评测索引（5 行，仅页内定位）→ 01 五份档案
        → 02 指标名词表（3 条，保留 glossary-N 锚点）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   五篇评测的测试条件、主观评价、适用人群与结论都是 core 的逐字快照；
   指标数值由 gear_rx 现场取数，UV-5R 如实「未收录」。
   索引、覆盖盘、读数格、编号与锚点只服务扫读，不新增评分、筛选、
   排序、详情、比较、存储或第二个题库。真实口径与差异见
   docs/design/modern/s9-rig-reviews-page-redesign.md。 */

S9.RVW_TEXT = {
  kicker: 'EQUIPMENT / REVIEW DOSSIER',
  title: '设备评测文章',
  en: 'REVIEW DOSSIER',
  sub: '测试条件 → 指标实测 → 主观评价 → 适用人群 → 结论',
  stance: '本站评测的立场：条件在前（测试条件不同，数字与感受都不可比）；指标实测与机型库同一来源（带出处与核对日期）；主观部分基于公开资料与社区共识，不是本站实测。',
  index: '00 评测索引 / DOSSIER INDEX',
  dossiers: '01 评测档案 / DOSSIERS',
  glossary: '02 指标名词表 / GLOSSARY',
};

/* 三条立场拆成三枚读法键：只重复页头原句的三个分句，不新增判断。 */
S9.RVW_RULES = [
  { no: '01', tone: 'gold', name: '条件在前', text: '测试条件不同，数字与感受都不可比' },
  { no: '02', tone: 'blue', name: '指标同源', text: '与机型库同一来源，带出处与核对日期' },
  { no: '03', tone: 'accent', name: '主观分开', text: '基于公开资料与社区共识，不是本站实测' },
];

S9.RVW_SOURCE = {
  name: 'Rob Sherwood (NC0B), Receiver Test Data',
  checked: '2026-10-08',
  url: 'http://sherweng.com/table.html',
  lead: '接收机指标来自 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08)：',
  rule: '原表只测 HF / 50 MHz 级别的接收机，未收录的机型留空；数值与测量条件以原表为准。',
  line: '接收机指标来自 Rob Sherwood (NC0B), Receiver Test Data(2026-10-08)：原表只测 HF / 50 MHz 级别的接收机，未收录的机型留空；数值与测量条件以原表为准。',
  empty: '这台机器没有被收录的第三方实测值 —— 数值栏如实留空，不找别的数字顶上。',
  gearCta: '去机型库录入自己的实测值',
};

/* REVIEW_GLOSSARY 的三条：名词名同时是「指标实测」的行名，互链目标 id 仍是 glossary-N。 */
S9.RVW_METRICS = [
  {
    id: 0,
    code: 'M-01',
    name: '窄间隔三阶互调动态范围（RMDR）',
    meaning: '2–3 kHz 间隔下同时处理强台与弱台的能力；测量受相位噪声限制时，这一列就是 ARRL RMDR。',
    how: '两台信号源（或一台双音源），间隔 2 kHz',
  },
  {
    id: 1,
    code: 'M-02',
    name: '20 kHz 间隔三阶互调动态范围',
    meaning: '较宽间隔下的互调抑制能力，反映滤波器与混频级的整体线性度。',
    how: '同上，间隔拉到 20 kHz',
  },
  {
    id: 2,
    code: 'M-03',
    name: '噪声底',
    meaning: '接收机本身的底噪电平（dBm），越接近 0 越好；主要由前级噪声系数决定。',
    how: '输入端接匹配负载，看频谱或电平表',
  },
];

/* RIG_REVIEWS 五篇（顺序即 core 行序）。values 与 REVIEW_METRICS 同序：
   null = 原表未收录，界面显示「未收录」，不补别的数字。
   数值是原表读数；display 只把负号换成排版用减号，数值本身不改。 */
S9.RVW_REVIEWS = [
  {
    no: '01',
    id: 'ft-710',
    brand: 'Yaesu',
    model: 'FT-710',
    short: 'FT-710',
    tier: '中端',
    bands: 'HF + 50MHz',
    measured: true,
    conditions: {
      antenna: '不适用（台架测试，不经过天线）',
      environment: '实验室，受控信号源（Sherwood 台架）',
      instruments: '双音信号源、频谱仪',
      when: '2022-10-01',
    },
    values: [
      { display: '107', unit: 'dB', sub: '（2 kHz）' },
      { display: '107', unit: 'dB' },
      { display: '−127', unit: 'dBm' },
    ],
    subjective: [
      '107 dB 的窄间隔动态范围在中端价位里是第一梯队：竞赛环境里邻频大台不易压住弱台。',
      '菜单层级较深，社区普遍反映上手需要一段时间。',
    ],
    forWhom: '预算有限、想打比赛或追弱信号的短波爱好者。',
    conclusion: '动态范围的性价比标杆；操作学习成本稍高。',
  },
  {
    no: '02',
    id: 'ic-7300',
    brand: 'Icom',
    model: 'IC-7300',
    short: 'IC-7300',
    tier: '中端',
    bands: 'HF + 50MHz',
    measured: true,
    conditions: {
      antenna: '不适用（台架测试，不经过天线）',
      environment: '实验室，受控信号源（Sherwood 台架）',
      instruments: '双音信号源、频谱仪',
      when: '2016-04-25',
    },
    values: [
      { display: '94', unit: 'dB', sub: '（2 kHz）' },
      { display: '103', unit: 'dB' },
      { display: '−133', unit: 'dBm' },
    ],
    subjective: [
      '噪声底 −133 dBm 比同价位更好，弱信号收听有底子。',
      '实时频谱与瀑布图对追 DX 帮助明显。',
      '94 dB 的窄间隔动态范围够日常用，但大台密集时不如 FT-710。',
    ],
    forWhom: '第一台短波电台、喜欢频谱显示的用户。',
    conclusion: '均衡全面的入门经典，胜在好用而不是参数顶尖。',
  },
  {
    no: '03',
    id: 'xiegu-g90',
    brand: 'Xiegu',
    model: 'G90',
    short: 'G90',
    tier: '入门',
    bands: 'HF（80–10m）',
    measured: true,
    conditions: {
      antenna: '不适用（台架测试，不经过天线）',
      environment: '实验室，受控信号源（Sherwood 台架）',
      instruments: '双音信号源、频谱仪',
      when: '2021-05-15',
    },
    values: [
      { display: '76', unit: 'dB', sub: '（2 kHz）' },
      { display: '78', unit: 'dB' },
      { display: '−120', unit: 'dBm' },
    ],
    subjective: [
      '76 dB 的窄间隔动态范围意味着强信号环境下更容易互调，这是价格与体积换来的。',
      '内置天调对野外架台省一套设备。',
    ],
    forWhom: '预算极低、以 QRP / 野外玩法为主的爱好者。',
    conclusion: '低价的代价在接收动态范围；野外轻量玩法够用。',
  },
  {
    no: '04',
    id: 'kx2',
    brand: 'Elecraft',
    model: 'KX2',
    short: 'KX2',
    tier: '高端',
    bands: 'HF（80–10m）',
    measured: true,
    conditions: {
      antenna: '不适用（台架测试，不经过天线）',
      environment: '实验室，受控信号源（Sherwood 台架）',
      instruments: '双音信号源、频谱仪',
      when: '2017-07-26',
    },
    values: [
      { display: '86', unit: 'dB', sub: '（3 kHz）' },
      { display: '93', unit: 'dB' },
      { display: '−123', unit: 'dBm' },
    ],
    subjective: [
      '86 dB（3 kHz 间隔）的窄间隔动态范围在 QRP 便携机里靠前。',
      '体积能装进口袋，但 10W 级功率决定它更适合 CW 与轻量 SSB。',
    ],
    forWhom: '背包客、SOTA 玩家。',
    conclusion: '便携优先的选择，接收性能在同类里靠前。',
  },
  {
    no: '05',
    id: 'uv-5r',
    brand: 'Baofeng',
    model: 'UV-5R',
    short: 'UV-5R',
    tier: '入门',
    bands: '2m / 70cm',
    measured: false,
    conditions: {
      antenna: '未收录 —— 本机不在 Sherwood 实测表内',
      environment: '未收录',
      instruments: '未收录',
      when: '—',
    },
    values: [null, null, null],
    subjective: [
      '价格极低、配件生态庞大，是很多人第一台对讲机。',
      '接收性能没有公开的第三方实测数据，本文不给它打分或排名。',
    ],
    forWhom: '入门练手、对参数没有要求的用户。',
    conclusion: '便宜易得；想比接收性能的话，先在机型库里录入自己的实测值。',
  },
];

S9.RVW_COUNT = {
  reviews: S9.RVW_REVIEWS.length,
  measured: S9.RVW_REVIEWS.filter(r => r.measured).length,
  unmeasured: S9.RVW_REVIEWS.filter(r => !r.measured).length,
  metrics: S9.RVW_METRICS.length,
  glossary: S9.RVW_METRICS.length,
  subjective: S9.RVW_REVIEWS.reduce((n, r) => n + r.subjective.length, 0),
  search: S9.RVW_REVIEWS.length,
  unique: new Set([
    ...S9.RVW_REVIEWS.flatMap(r => [
      r.conditions.antenna,
      r.conditions.environment,
      r.conditions.instruments,
      r.conditions.when,
      ...r.subjective,
      r.forWhom,
      r.conclusion,
    ]),
    ...S9.RVW_METRICS.flatMap(m => [m.name, m.meaning, m.how]),
  ]).size,
};
S9.RVW_COUNT.segments = S9.RVW_REVIEWS.reduce(
  (n, r) => n + 4 + S9.RVW_METRICS.length * 2 + r.subjective.length + 2,
  S9.RVW_METRICS.length * 3,
);

/* ---------- 小部件 ---------- */
S9.rvwState = (r) => (r.measured
  ? `<span class="s9-rvw-state" data-tone="blue"><i aria-hidden="true"></i>第三方实测</span>`
  : `<span class="s9-rvw-state" data-tone="gold"><i aria-hidden="true"></i>未收录</span>`);


S9.rvwSlot = (r) => `<span class="s9-rvw-slot" data-on="${r.measured ? '1' : '0'}" role="listitem">
  <i aria-hidden="true"></i>
  <b class="s9-mono">${escText(r.short)}</b>
  <em>${r.measured ? '实测' : '未收录'}</em>
</span>`;

S9.rvwRule = (rule) => `<span class="s9-rvw-rule" data-tone="${rule.tone}" role="listitem">
  <b class="s9-mono" aria-hidden="true">${rule.no}</b>
  <span><strong>${escText(rule.name)}</strong>${escText(rule.text)}</span>
</span>`;

/* ---------- 页头覆盖盘 ---------- */
S9.rvwCoverage = () => `<aside class="s9-rvw-coverage" aria-label="第三方实测覆盖：${S9.RVW_COUNT.reviews} 篇中 ${S9.RVW_COUNT.measured} 台有实测、${S9.RVW_COUNT.unmeasured} 台未收录">
  <div class="s9-rvw-cov-head">
    <span class="s9-mono">MEASURED COVERAGE</span>
    <b class="s9-mono">${S9.RVW_COUNT.measured} / ${S9.RVW_COUNT.reviews}</b>
  </div>
  <div class="s9-rvw-cov-slots" role="list" aria-label="五篇档案的实测状态">${S9.RVW_REVIEWS.map(S9.rvwSlot).join('')}</div>
  <div class="s9-rvw-cov-source">
    <span class="s9-mono">SOURCE</span>
    <p>${escText(S9.RVW_SOURCE.name)}</p>
    <i class="s9-mono">CHECKED ${escText(S9.RVW_SOURCE.checked)}</i>
  </div>
  <p class="s9-rvw-cov-note">只标覆盖，不显示读数；数值在各篇「指标实测」里。</p>
</aside>`;

/* ---------- 00 索引 ---------- */
S9.rvwIndexRow = (r) => `<div class="s9-rvw-idx-row" role="listitem" data-tone="${r.measured ? 'blue' : 'gold'}">
  <span class="s9-rvw-idx-no s9-mono" aria-hidden="true">${r.no}</span>
  <div class="s9-rvw-idx-name">
    <b>${escText(r.brand)} ${escText(r.model)}</b>
    <span>${escText(r.tier)} · ${escText(r.bands)}</span>
  </div>
  <span class="s9-rvw-idx-state" data-on="${r.measured ? '1' : '0'}"><i aria-hidden="true"></i>${r.measured ? `${S9.RVW_COUNT.metrics} 项有值` : `${S9.RVW_COUNT.metrics} 项未收录`}</span>
  <span class="s9-rvw-idx-date s9-mono">${escText(r.conditions.when)}</span>
  <p class="s9-rvw-idx-concl">${escText(r.conclusion)}</p>
  <button type="button" class="s9-rvw-jump" data-act="rvw-jump" data-target="rvw-${r.id}" aria-label="定位到 ${escText(r.brand)} ${escText(r.model)} 的评测档案">定位 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</button>
</div>`;

/* ---------- 01 档案 ---------- */
S9.rvwSecHead = (no, title, tag, tone) => `<div class="s9-rvw-sec-head" data-tone="${tone}">
  <span class="s9-rvw-sec-no s9-mono" aria-hidden="true">${no}</span>
  <h4 class="s9-rvw-sec-title">${escText(title)}</h4>
  ${tag ? `<span class="s9-rvw-sec-tag s9-mono">${escText(tag)}</span>` : ''}
</div>`;

S9.rvwCondition = (label, value) => `<div class="s9-rvw-cond-cell" role="listitem" data-empty="${value.includes('未收录') ? '1' : '0'}">
  <span class="s9-rvw-label">${escText(label)}</span>
  <p>${escText(value)}</p>
</div>`;

S9.rvwMetric = (r, m) => {
  const v = r.values[m.id];
  return `<div class="s9-rvw-metric" data-on="${v ? '1' : '0'}" data-tone="${v ? 'blue' : 'gold'}">
    <div class="s9-rvw-metric-top">
      <button type="button" class="s9-rvw-metric-name" data-act="rvw-jump" data-target="glossary-${m.id}" title="${escText(m.meaning)}" aria-label="查看指标名词：${escText(m.name)}">${escText(m.name)}</button>
      <span class="s9-rvw-metric-code s9-mono" aria-hidden="true">${m.code}</span>
    </div>
    ${v
      ? `<div class="s9-rvw-readout"><b class="s9-mono">${escText(v.display)}</b><span class="s9-mono">${escText(v.unit)}</span>${v.sub ? `<i class="s9-mono">${escText(v.sub)}</i>` : ''}</div>`
      : `<div class="s9-rvw-readout is-empty"><b class="s9-mono">未收录</b></div>`}
    <div class="s9-rvw-how"><span class="s9-mono">怎么量</span><p>${escText(m.how)}</p></div>
  </div>`;
};

S9.rvwArticle = (r) => `<article class="s9-rvw-file" id="rvw-${r.id}" tabindex="-1" data-tone="${r.measured ? 'blue' : 'gold'}" aria-labelledby="rvw-${r.id}-h">
  <div class="s9-rvw-rail" aria-hidden="true">
    <span class="s9-rvw-rail-no s9-mono">${r.no}</span>
    <span class="s9-rvw-rail-word s9-mono">DOSSIER</span>
    <span class="s9-rvw-rail-line"></span>
    <i class="s9-rvw-led" data-on="${r.measured ? '1' : '0'}"></i>
  </div>
  <div class="s9-rvw-file-body">
    <header class="s9-rvw-file-head">
      <div class="s9-rvw-file-id">
        <span class="s9-rvw-file-brand s9-mono">${escText(r.brand)}</span>
        <h3 class="s9-rvw-file-name" id="rvw-${r.id}-h">${escText(r.model)}</h3>
        <p class="s9-rvw-file-meta">${escText(r.tier)} · ${escText(r.bands)}</p>
      </div>
      <div class="s9-rvw-file-flags">
        ${S9.rvwState(r)}
        <span class="s9-rvw-file-date s9-mono"><span>数据时间</span>${escText(r.conditions.when)}</span>
      </div>
    </header>

    <section class="s9-rvw-cond" data-tone="gold" aria-label="测试条件（前置）">
      ${S9.rvwSecHead('01', '测试条件（前置）', 'CONDITIONS FIRST', 'gold')}
      <p class="s9-rvw-hint">数字与感受都依赖条件 —— 先看这里。</p>
      <div class="s9-rvw-cond-grid" role="list">
        ${S9.rvwCondition('天线', r.conditions.antenna)}
        ${S9.rvwCondition('环境', r.conditions.environment)}
        ${S9.rvwCondition('仪表', r.conditions.instruments)}
        ${S9.rvwCondition('数据时间', r.conditions.when)}
      </div>
    </section>

    <section class="s9-rvw-meas" data-tone="blue" aria-label="指标实测">
      ${S9.rvwSecHead('02', '指标实测', r.measured ? 'SAME SOURCE' : 'NO DATA', 'blue')}
      <div class="s9-rvw-metric-grid">${S9.RVW_METRICS.map(m => S9.rvwMetric(r, m)).join('')}</div>
      ${r.measured
        ? `<p class="s9-rvw-source"><span class="s9-mono">SOURCE</span><span class="s9-rvw-source-body"><span>${escText(S9.RVW_SOURCE.lead)}</span><span>${escText(S9.RVW_SOURCE.rule)}</span><a href="${escText(S9.RVW_SOURCE.url)}" target="_blank" rel="noopener noreferrer">${escText(S9.RVW_SOURCE.url)}</a></span></p>`
        : `<p class="s9-rvw-nodata"><span class="s9-mono">NO DATA</span><span>${escText(S9.RVW_SOURCE.empty)} <a href="#/pg_gear" data-act="go" data-board="pg_gear" aria-label="去机型库录入自己的实测值 /gear">${escText(S9.RVW_SOURCE.gearCta)}</a></span></p>`}
    </section>

    <section class="s9-rvw-subj" data-tone="accent" aria-label="主观评价">
      ${S9.rvwSecHead('03', '主观评价', 'NOT MEASURED HERE', 'accent')}
      <span class="s9-rvw-stamp s9-mono">SUBJECTIVE · 非本站实测</span>
      <ol class="s9-rvw-subj-list">
        ${r.subjective.map((line, i) => `<li>
          <span class="s9-rvw-subj-no s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <p>${escText(line)}</p>
        </li>`).join('')}
      </ol>
    </section>

    <div class="s9-rvw-verdict">
      <div class="s9-rvw-verdict-cell">
        <div class="s9-rvw-verdict-head"><span class="s9-rvw-sec-no s9-mono" aria-hidden="true">04</span><span class="s9-rvw-label">适用人群</span></div>
        <p>${escText(r.forWhom)}</p>
      </div>
      <div class="s9-rvw-verdict-cell is-conclusion">
        <div class="s9-rvw-verdict-head"><span class="s9-rvw-sec-no s9-mono" aria-hidden="true">05</span><span class="s9-rvw-label">结论</span></div>
        <p>${escText(r.conclusion)}</p>
      </div>
    </div>
  </div>
</article>`;

/* ---------- 02 名词表 ---------- */
S9.rvwGlossCard = (m) => `<div class="s9-rvw-gloss-card" id="glossary-${m.id}" tabindex="-1">
  <div class="s9-rvw-gloss-top">
    <span class="s9-rvw-gloss-no s9-mono" aria-hidden="true">G-0${m.id + 1}</span>
    <span class="s9-rvw-metric-code s9-mono" aria-hidden="true">${m.code}</span>
  </div>
  <h3 class="s9-rvw-gloss-name">${escText(m.name)}</h3>
  <p class="s9-rvw-gloss-meaning">${escText(m.meaning)}</p>
  <p class="s9-rvw-gloss-how"><span class="s9-mono">怎么量</span>${escText(m.how)}</p>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_rig_reviews = () => {
  const C = S9.RVW_COUNT;
  const contract = S9.routeDataContract('/rig-reviews', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-rvw-head" ${S9.attrI(1)}>
    <div class="s9-rvw-head-main">
      <span class="s9-rvw-kicker s9-mono">${S9.RVW_TEXT.kicker}</span>
      <div class="s9-rvw-title-row">
        <h2 class="s9-h s9-rvw-title">${S9.RVW_TEXT.title}</h2>
        <span class="s9-rvw-title-en s9-mono">${S9.RVW_TEXT.en}</span>
        <span class="s9-rvw-count s9-mono">${C.reviews} 篇 · ${C.measured} 台有实测 · ${C.unmeasured} 台未收录 · ${C.metrics} 项指标</span>
      </div>
      <p class="s9-rvw-sub">${escText(S9.RVW_TEXT.sub)}</p>
      <p class="s9-rvw-stance">${escText(S9.RVW_TEXT.stance)}</p>
      <div class="s9-rvw-rules" role="list" aria-label="本站评测的三条口径">${S9.RVW_RULES.map(S9.rvwRule).join('')}</div>
      <div class="s9-rvw-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-rvw-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">00</b>索引</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>档案</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">02</b>名词</span>
      </div>
      <div class="s9-rvw-tags">${F.tag('知识库')}${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-rvw-bound"><span class="s9-mono">SCOPE</span>只读评测档案：五篇固定模板，四台有第三方实测、一台如实未收录；条件在前，主观部分不是本站实测。</p>
      <a class="s9-rvw-gear" href="#/pg_gear" data-act="go" data-board="pg_gear" aria-label="打开机型库 /gear"><span class="s9-mono">GEAR LIBRARY</span>机型库 ${F.iconSvg('arrow', { className: 's9-ico-inline' })}</a>
    </div>
    <div class="s9-rvw-head-side">${S9.rvwCoverage()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-rvw-readout-row" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('rvw', C.reviews, '篇', '评测档案', `${C.measured} 台有实测 · ${C.unmeasured} 台未收录`, 'gold')}
    ${F.readoutCard('rvw', C.measured, '台', '第三方实测', 'Rob Sherwood 表 · 按器材 id 取数', 'blue')}
    ${F.readoutCard('rvw', C.metrics, '项', '指标', '窄间隔 / 20 kHz / 噪声底', 'green')}
    ${F.readoutCard('rvw', C.glossary, '条', '指标名词', '指标名互链到名词表', 'violet')}
  </div>`;

  /* ---------- 00 索引 ---------- */
  const index = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rvw-index-h">评测索引</h3>
    <div class="s9-panel-body s9-rvw-index-body">
      <p class="s9-rvw-intro-p">先按型号、档位与实测状态扫一遍；每行右侧「定位」只跳到本页对应档案，不筛选、不排序、不做比较。</p>
      <div class="s9-rvw-idx" role="list">${S9.RVW_REVIEWS.map(S9.rvwIndexRow).join('')}</div>
      <div class="s9-rvw-foot">${F.note('索引摘要只取每篇已有的结论与实测状态；「定位」是页内锚点，不新增路由、不写 URL、不改变顺序。')}</div>
    </div>
  `, { className: 's9-rvw-index', attrs: `aria-labelledby="rvw-index-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.RVW_TEXT.index, `${C.reviews} 篇 · ${C.measured} 实测 / ${C.unmeasured} 未收录`) })}`;

  /* ---------- 01 档案 ---------- */
  const dossiers = `<section class="s9-rvw-band" aria-labelledby="rvw-dossiers-h" ${S9.attrI(4)}>
    <div class="s9-rvw-band-head">
      <span class="s9-rvw-band-no s9-mono" aria-hidden="true">01</span>
      <h3 class="s9-h s9-rvw-band-title" id="rvw-dossiers-h">评测档案 / DOSSIERS</h3>
      <span class="s9-rvw-band-meta s9-mono">${C.reviews} 篇 · ${C.segments} 段上页 · ${C.unique} 个唯一串</span>
    </div>
    <p class="s9-rvw-band-note">每篇按同一模板展开：条件在最前，实测只从 Sherwood 表取数，主观单独标注，适用人群与结论收在底部。四台有实测的机器给读数格；UV-5R 的三格如实留空。</p>
    <div class="s9-rvw-files">${S9.RVW_REVIEWS.map(S9.rvwArticle).join('')}</div>
  </section>`;

  /* ---------- 02 名词表 ---------- */
  const glossary = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rvw-gloss-h">指标名词表</h3>
    <div class="s9-panel-body s9-rvw-gloss-body">
      <p class="s9-rvw-intro-p">三条名词都被「指标实测」的行引用；这里只解释指标含义与家里怎么量，不新增量程、门槛或推荐阈值。</p>
      <div class="s9-rvw-gloss-grid">${S9.RVW_METRICS.map(S9.rvwGlossCard).join('')}</div>
      <div class="s9-rvw-foot">${F.note('名词名与「指标实测」行名共用同一份 REVIEW_GLOSSARY；id 仍是 glossary-0 / 1 / 2，产品页的 #glossary-N 互链不变。')}</div>
    </div>
  `, { className: 's9-rvw-gloss', attrs: `aria-labelledby="rvw-gloss-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.RVW_TEXT.glossary, `${C.glossary} 条 · 指标名互链到这里`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['五篇档案', `${C.reviews} 篇全部上页；顺序照 core`, '单测钉住'],
    ['实测 / 未收录', `${C.measured} 台有 Sherwood 数据；${C.unmeasured} 台未收录`, '数据事实'],
    ['三格读数', `${C.metrics} 项 × ${C.reviews} 篇；未收录显示「未收录」`, '不补数字'],
    ['条件四格', '天线 / 环境 / 仪表 / 数据时间，每篇齐全', '原文照录'],
    ['主观条目', `${C.subjective} 条；单独标注「非本站实测」`, '原文照录'],
    ['人群 / 结论', '各 5 条；结论不写成评分或排名', '原文照录'],
    ['名词表', `${C.glossary} 条；都被指标行引用，无孤儿条目`, 'core 单测'],
    ['索引定位', '5 行「定位」只做页内锚点；不筛选 / 不排序', '呈现派生'],
    ['页尾自测', '未登记 TOPIC_TOPS，0 题', '缺席'],
    ['相关主题', '未登记 RELATED，0 条', '缺席'],
    ['溯源', 'RigReviewsPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', `${C.search} 条：每篇 1 条「品牌型号 评测」`, '外壳能力'],
    ['多语言', `${C.unique} 个唯一正文串经 kt_tracked 挂词典`, '译文层'],
    ['窄屏', '单列重排；读数格不横向滚', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') ? '' : 'accent'),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：五篇评测与三条名词都是编译期常量，页面不发请求。UV-5R 的「未收录」是如实的数据状态，不是错误态，也不显示 0 或替代读数。', { tone: 'info' })}
      <div class="s9-rvw-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('页尾自测 / 相关主题未登记，不画假按钮；页面不写 URL、不落盘、不发请求。索引与覆盖盘只影响扫读，不新增数据。')}
    `, { className: 's9-rvw-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-rvw-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-rvw-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rvw-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 360px 覆盖盘；4 项读数一行；00 索引 6 列；01 档案左侧 76px 文件脊，条件 4 列、实测 3 格、主观 + 04/05 判定。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，覆盖盘整宽且 ≤ 480px；读数 4 格；索引行改为两行（型号 / 状态 / 定位 + 结论）；条件 2×2；实测 3 格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '索引与档案都纵排；文件脊变横向题头；条件 2×2；实测 1 列；主观编号行；04/05 上下排。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持五篇 × 五段模板与全部原文；读数、条件、指标与判定按容器缩放，页面与卡片内都不横向滚。')}
    </div>
    <div class="s9-rvw-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、评分、比较、存储或第二题库；「状态」只有版式重排、索引锚点与 UV-5R 的未收录格。')}</div>
  `, { className: 's9-rvw-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 一条阅读顺序') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rvw-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 book-marked / 签名 read', 'registry.rs · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('评测文章'), `${C.reviews} 篇：rig_id / 条件 4 项 / 主观 / 人群 / 结论（逐字）`, 'ham_web_core::rig_reviews::RIG_REVIEWS', F.badge('静态数据', 'accent')],
          [F.mono('测试条件'), '天线 / 环境 / 仪表 / 数据时间，每篇 4 项', 'RigReview.conditions（结构第一位）', F.badge('原文照录', 'accent')],
          [F.mono('指标实测'), `${C.metrics} 行：窄间隔 / 20 kHz / 噪声底；数值按器材 id 现场取`, 'ham_web_core::gear_rx::for_gear + metric_value', F.badge('同源取数', 'accent')],
          [F.mono('测量来源'), 'Rob Sherwood (NC0B), Receiver Test Data · 2026-10-08 核对', 'gear_rx::SOURCE / CHECKED_ON / SOURCE_URL', F.badge('带出处', 'accent')],
          [F.mono('未收录'), 'UV-5R 三格留空、条件写「未收录」、数据时间「—」', 'gear_rx::for_gear 返回 None', F.badge('不补数字', 'accent')],
          [F.mono('主观评价'), `${C.subjective} 条，单独标注「非本站实测」`, 'RigReview.subjective', F.badge('原文照录')],
          [F.mono('适用人群 / 结论'), `${C.reviews} + ${C.reviews} 条；结论不评分、不排名`, 'RigReview.for_whom / conclusion', F.badge('原文照录')],
          [F.mono('指标名词表'), `${C.glossary} 条：名词 / 含义 / 怎么量；id = glossary-0..2`, 'REVIEW_GLOSSARY + REVIEW_METRICS', F.badge('互链契约', 'accent')],
          [F.mono('页头动作'), '「机型库」→ /gear（唯一页头动作）', 'RigReviewsPage 页头 actions', F.badge('已有动作')],
          [F.mono('页内定位'), `5 个档案锚点 + 3 个名词锚点；只滚动，不写 URL`, '设计板 rvw-jump；产品为 #glossary-N', F.badge('呈现派生')],
          [F.mono('索引摘要'), `5 行：型号 / 档位 / 实测状态 / 数据时间 / 结论`, '由现有五篇与 gear_rx 覆盖派生', F.badge('呈现派生')],
          [F.mono('页头覆盖盘'), `${C.measured} / ${C.reviews} 实测；只标覆盖不显示读数`, '由 RIG_REVIEWS × gear_rx 派生', F.badge('呈现派生')],
          [F.mono('页尾外壳'), '自测 0 题 / 相关主题 0 条 / 无溯源', '未登记 TOPIC_TOPS / RELATED；无 ProvenanceNote', F.badge('缺席')],
          [F.mono('站内搜索'), `${C.search} 条：每篇 1 条「品牌型号 评测」`, 'core::search::triples', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.unique} 个唯一正文串经 kt_tracked 挂 en / es；界面标签走 t()`, 'data/knowledge-i18n/{en,es}/rig_reviews.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空；未收录是数据状态，不是错误；无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求 / 不接仪器', '页面只读', F.badge('只读')],
          [F.mono('相邻页面'), '/gear 机型库与选购；/receiver 接收机指标；/transceiver 收发信机；/measurement-lab 读数演示；/antenna-analyzer 天线分析仪', '本页不复制它们的表与工具', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段上页 = 5 篇 ×（4 条件 + ${C.metrics} 指标名 + ${C.metrics} 怎么量 + 2–3 主观 + 2 判定）+ ${C.metrics} 名词 × 3；${C.unique} 个唯一正文串。索引、覆盖盘、读数格、文件脊与锚点都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳按登记决定；本页未登记，所以不出现。设计板不画产品页没有的外壳块，也不把「未收录」画成错误态。')}
  `, { className: 's9-rvw-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 立场句，随后直接第一篇', '页头身份 + **实测覆盖盘 4/5** + 三条口径 + 4 项读数'],
    ['结构', '五张同款长卡首尾相接，页尾一张名词表', '**00 索引 → 01 五份档案 → 02 名词表**；先扫目录再读全文'],
    ['条件', '卡内第一段，但和实测表同样是普通小标题', '**金色条件块**置顶：4 项条件 + 一句「先看这里」'],
    ['实测', '3 行 × 3 列表格；手机上每张表 640px 横滚', '**三格读数**：指标名 / 数值 / 怎么量；窄屏单列，不横滚'],
    ['来源', '表格下的一行 12px 脚注，URL 折行', '**SOURCE 行**贴着实测格；来源、核对日期、URL 同一处'],
    ['主观', '项目符号列表，视觉上与实测同权', '**SUBJECTIVE 印章** + 编号行；明确「非本站实测」'],
    ['未收录', '表格三格写「未收录」，与有数据的表同形', '**虚线空读数格** + NO DATA 条 + /gear 动作；不补 0'],
    ['判定', '适用人群 / 结论两列普通文本', '**04 / 05 判定条**：结论加粗提级，人群保持次要色'],
    ['索引', '没有索引；找 UV-5R 要滚到第 5 张卡', '**5 行索引**：实测状态 / 数据时间 / 结论，一键定位到档案'],
    ['手机', '每张表内部横向滚 640px；文档 5,194px', '单列读数格与条件格；页面与卡片内均无横向滚动'],
    ['视觉', '通用知识页卡片 + 表格', '档案语言：文件脊、覆盖 LED、条件金、读数蓝、主观印章、名词紫'],
    ['能力', '5 篇 × 模板 + 3 条名词', '**一条不多**：无评分 / 排名 / 筛选 / 排序 / 比较 / 收藏 / 导出 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-rvw-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度、结构与逐项对照见 docs/design/modern/s9-rig-reviews-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-rvw-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rvw-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 覆盖盘 + 三条口径）→ 4 项读数 → 00 索引 → 01 五份档案 → 02 名词表 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note；页面专属类 .s9-rvw-*'],
          ['差异清单', `本页 = ${C.reviews} 篇 ×（4 条件 + ${C.metrics} 指标 + 主观 + 人群 + 结论）+ ${C.glossary} 条名词；无输入、评分、筛选、排序、详情、比较、收藏、导出、存储。`],
          ['相邻页面', '/gear 设备评测与选购；/receiver 接收机指标；/transceiver 收发信机；/measurement-lab 测量实验室；/antenna-analyzer 天线分析仪；/meters 测量仪表。'],
          ['覆盖路由', '/rig-reviews · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rvw-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · REVIEW DOSSIER', 'equipment 族 · 静态评测档案') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rvw-page">
    ${head}
    ${readout}
    ${index}
    ${dossiers}
    ${glossary}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
