/* S9 CONSOLE · s9/src/pages/pg_compliance.js · 频率功率合规（/compliance）页面级板
   功能基线：crates/app/src/pages/license_compliance.rs
   + crates/core/src/license_compliance.rs::{check, Class, Compliance, ITU_EIRP_CAPS, REFS_*}
   + crates/core/src/license_classes.rs::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W,
     VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ, BAND_PERMISSIONS}
   + crates/core/src/bands.rs::{BANDS, Usage, AMATEUR_BAND_EDGES}
   + crates/core/src/frequencies.rs::band_of_opt
   + crates/core/src/radio_law.rs::law
   + data/i18n/{zh,en,es}/radio.json 的 12 条 radio.compliance-* 文案
   + 路由外壳：/compliance 未登记 topic_quiz::TOPIC_TOPS / related::RELATED，
     LicenseCompliancePage 未挂 ProvenanceNote；core::search 只收录页面入口。
   版面：页头（身份 + 判定台示意 + 四步读法）→ 4 项读数
        → 01 设置台（类别 / 频率 / 判定链）→ 02 判定台（主态 + 4 张分支回执）
        → 03 判定口径（类别上限 / 使用状态 / ITU 脚注）→ 04 法条出口
        → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。

   页面只有两个输入与一个结论：A/B/C 类别 × 频率 → 可用性、功率上限、
   是否需协调与法条引用。所有判定读数按 core 的公开规则复算并标「示意样本」；
   设计板固定演示 A 类 · 145.0 MHz，输入与判定由产品页承担。
   真实口径与差异见 docs/design/modern/s9-compliance-page-redesign.md。 */

S9.CMPL_TEXT = {
  kicker: 'CALC / CLASS × FREQUENCY',
  title: '频率功率合规',
  en: 'FREQUENCY & POWER CLEARANCE',
  sub: '按操作证类别核对频率可用性与功率上限',
  setup: '01 设置台 / SETUP',
  verdict: '02 判定台 / VERDICT',
  basis: '03 判定口径 / RULE BASIS',
  laws: '04 法条出口 / LAW REFS',
  after: '05 页尾 / AFTER',
};

/* 3 类操作证、2 项输入、4 种结论、3 条法条、4 种使用状态、2 条 ITU 脚注；
   12 = data/i18n/{zh,en,es}/radio.json 中 radio.compliance-* 的词条数（三语齐全）。 */
S9.CMPL_COUNT = {
  classes: 3,
  inputs: 2,
  verdicts: 4,
  laws: 3,
  usage: 4,
  caps: 2,
  keys: 12,
};

/* 类别口径：频率范围与 30MHz 分界取自 license_classes；
   A 类 30–3000MHz 两端都含，B / C 类不受类别频率限制但仍须命中业余划分。 */
S9.CMPL_CLASSES = [
  {
    key: 'A',
    name: 'A 类',
    tone: 'blue',
    range: '30–3000 MHz',
    hf: '不可用',
    vhf: '≤ 25 W',
    rule: '30–3000 MHz · ≤25 W',
    note: '30 MHz 以下与 3000 MHz 以上都无权使用',
  },
  {
    key: 'B',
    name: 'B 类',
    tone: 'green',
    range: '不受类别频率限制',
    hf: '≤ 15 W',
    vhf: '≤ 25 W',
    rule: '30 MHz 以下 ≤15 W · 以上 ≤25 W',
    note: '仍须落在业余业务划分内',
  },
  {
    key: 'C',
    name: 'C 类',
    tone: 'gold',
    range: '不受类别频率限制',
    hf: '≤ 1000 W',
    vhf: '≤ 25 W',
    rule: '30 MHz 以下 ≤1000 W · 以上 ≤25 W',
    note: '仍须落在业余业务划分内',
  },
];

/* 使用状态 → 协调与法条：专用 / 唯一主要只引第三十条；
   主要（与其他业务共同主要）加第十五条；次要再加第三十二条。 */
S9.CMPL_USAGE = [
  { key: 'exclusive', label: '专用', coord: '无需', refs: [30], tone: 'green' },
  { key: 'sole', label: '唯一主要', coord: '无需', refs: [30], tone: 'blue' },
  { key: 'primary', label: '主要', coord: '需开展', refs: [30, 15], tone: 'blue' },
  { key: 'secondary', label: '次要', coord: '需开展', refs: [30, 15, 32], tone: 'muted' },
];

/* ITU 脚注：只收 core 里明确写有功率上限的两段；限额与类别上限取较小者。
   脚注给的是 e.i.r.p.，页面按 0 dBi 折算成发射功率。 */
S9.CMPL_CAPS = [
  {
    band: '2200 m',
    range: '0.1357–0.1378 MHz',
    code: '5.67A',
    value: '1',
    note: 'A 类不可用（低于 30 MHz）；B / C 类与类别上限取较小者。',
  },
  {
    band: '60 m',
    range: '5.3515–5.3665 MHz',
    code: '5.133B',
    value: '15',
    note: 'B 类本已 ≤15 W；C 类从 1000 W 取到 15 W。',
  },
];

/* 四张分支回执：主态 + 脚注 + 类别无权 + 不在频段。
   状态词「不在频段」是卡片标签，产品正文是下面的整句；
   每一行读数都照录页面模板填空后的原文。 */
S9.CMPL_CASES = [
  {
    no: '01',
    id: 'usable',
    tone: 'green',
    flag: '主态',
    classKey: 'A',
    freq: '145.0',
    status: '可用',
    statusEn: 'USABLE',
    band: '波段：2m · 144-146MHz · 使用状态：唯一主要',
    lines: [
      { tag: 'POWER', text: '功率上限 ≤ 25 W' },
      { tag: 'COORD', text: '无需频率协调' },
    ],
    refs: [30],
    note: 'A 类落在 30–3000 MHz 内；2m 是唯一主要，不与其它业务共用主要地位。',
  },
  {
    no: '02',
    id: 'eirp',
    tone: 'gold',
    flag: '脚注',
    classKey: 'C',
    freq: '5.360',
    status: '可用',
    statusEn: 'USABLE',
    band: '波段：60m · 5.3515-5.3665MHz · 使用状态：次要',
    lines: [
      { tag: 'POWER', text: '功率上限 ≤ 15 W' },
      { tag: 'EIRP', text: '受 ITU 脚注 5.133B 限制：≤ 15 W e.i.r.p.' },
      { tag: 'COORD', text: '需开展频率协调（次要业务 / 与其他业务共同主要）' },
    ],
    refs: [30, 15, 32],
    note: 'C 类本可 1000 W；5.133B 只允许 15 W e.i.r.p.，与类别上限取较小者。',
  },
  {
    no: '03',
    id: 'denied',
    tone: 'red',
    flag: '类别',
    classKey: 'A',
    freq: '14.2',
    status: '不可用',
    statusEn: 'NOT PERMITTED',
    band: '波段：20m · 14-14.25MHz · 使用状态：专用',
    lines: [{ tag: 'CLASS', text: 'A 类无权使用该频率' }],
    refs: [30],
    note: '频率仍在业余划分内，但 A 类只能从 30 MHz 起；这里不显示功率与协调行。',
  },
  {
    no: '04',
    id: 'outside',
    tone: 'muted',
    flag: '频段',
    classKey: 'C',
    freq: '10.5',
    status: '不在频段',
    statusEn: 'NO ALLOCATION',
    band: '该频率不在业余业务频段内',
    lines: [],
    refs: [],
    note: '10.5 MHz 不落在任何业余业务划分内；不猜波段，也不补功率。',
  },
];

/* 输入无效是另一支：产品用 role="alert" 只给一句固定错误，
   不保留上一次结果。卡片标题「输入无效」是呈现派生。 */
S9.CMPL_INVALID = {
  no: '05',
  id: 'invalid',
  tone: 'red',
  flag: '输入',
  classKey: '—',
  freq: '—',
  status: '输入无效',
  statusEn: 'INVALID INPUT',
  band: '请输入有效的频率（MHz）',
  lines: [],
  refs: [],
  note: '空、0、负数、非数字或非有限值都走这一支；不沿用上一次结果。',
};

/* 本页只引用三条法条；标题、条号与场景都来自 core 的规则注释。 */
S9.CMPL_LAWS = [
  {
    article: 30,
    tone: 'accent',
    title: '类别频率与功率上限',
    text: 'A 类 30–3000 MHz 且 ≤25 W；B 类 30 MHz 以下 ≤15 W、以上 ≤25 W；C 类 30 MHz 以下 ≤1000 W、以上 ≤25 W。',
  },
  {
    article: 15,
    tone: 'blue',
    title: '频率协调',
    text: '次要业务，或与其他业务共同划分为主要业务的频率，须开展必要的频率协调。',
  },
  {
    article: 32,
    tone: 'gold',
    title: '次要业务保护',
    text: '次要业务不得对主要业务产生有害干扰，也不得对来自主要业务的有害干扰提出保护要求。',
  },
];

/* ---------- 渲染辅助 ---------- */
S9.cmplLawLink = (article, opt = {}) => {
  const label = opt.label || `《业余无线电台管理办法》第${article}条`;
  return `<a class="${opt.className || ''}" href="#/pg_radio_law" data-act="go" data-board="pg_radio_law" data-law-article="${article}" data-law-anchor="办法-${article}" aria-label="法规原文库 · ${escText(label)}">${escText(label)}</a>`;
};

S9.cmplClassCard = (c, selected) => F.choice(
  `<span class="s9-cmpl-class-key s9-mono">${c.key}</span>
   <span class="s9-cmpl-class-name">${c.name}</span>
   <span class="s9-cmpl-class-rule">${escText(c.rule)}</span>`,
  {
    kind: 'radio',
    state: selected ? 'on' : 'off',
    act: '',
    extra: `data-tone="${c.tone}" data-cmpl-class="${c.key}" aria-label="${escText(c.name)}：${escText(c.rule)}"`,
  },
);

S9.cmplChainStep = (no, label, value, tone) => `<div class="s9-cmpl-chain-step" data-tone="${tone}">
  <span class="s9-cmpl-chain-no s9-mono">${no}</span>
  <span class="s9-cmpl-chain-label">${label}</span>
  <b class="s9-cmpl-chain-value">${value}</b>
</div>`;

S9.cmplFact = (tag, value, sub, tone) => `<div class="s9-cmpl-fact" data-tone="${tone}">
  <span class="s9-cmpl-fact-tag s9-mono">${tag}</span>
  <b class="s9-cmpl-fact-value">${value}</b>
  <i>${escText(sub)}</i>
</div>`;

S9.cmplReceipt = (c, opt = {}) => {
  const lines = c.lines.map((line) => `<p class="s9-cmpl-line">
    <span class="s9-cmpl-line-tag s9-mono" aria-hidden="true">${line.tag}</span>
    <span>${line.text}</span>
  </p>`).join('');
  const refs = c.refs.length
    ? `<div class="s9-cmpl-refs" role="list" aria-label="关联法条">
        ${c.refs.map((n) => `<span role="listitem">${S9.cmplLawLink(n)}</span>`).join('')}
      </div>`
    : '';
  const facts = opt.facts && opt.facts.length
    ? `<div class="s9-cmpl-facts">${opt.facts.map((f) => S9.cmplFact(f.tag, f.value, f.sub, f.tone)).join('')}</div>`
    : '';
  return `<article class="s9-cmpl-receipt${opt.primary ? ' s9-cmpl-receipt--primary' : ''}" data-tone="${c.tone}" data-case="${c.id}">
    <h4 class="s9-sr-only">CASE ${c.no}：${c.status}</h4>
    <header class="s9-cmpl-receipt-head">
      <span class="s9-cmpl-receipt-no s9-mono">CASE ${c.no}</span>
      <span class="s9-cmpl-receipt-flag s9-mono">${c.flag}</span>
      <span class="s9-cmpl-receipt-key s9-mono">${c.classKey} × ${c.freq} MHz</span>
    </header>
    <div class="s9-cmpl-receipt-main">
      <div class="s9-cmpl-receipt-verdict">
        <div class="s9-cmpl-receipt-status">
          <span class="s9-cmpl-stamp">${c.status}</span>
          <span class="s9-cmpl-status-en s9-mono">${c.statusEn}</span>
        </div>
        <p class="s9-cmpl-band">${c.band}</p>
        <div class="s9-cmpl-lines">${lines}</div>
        ${refs}
        <p class="s9-cmpl-receipt-note">${escText(c.note)}</p>
      </div>
      ${facts}
    </div>
  </article>`;
};

S9.cmplLawCard = (law) => `<article class="s9-cmpl-law" data-tone="${law.tone}">
  <div class="s9-cmpl-law-head">
    <span class="s9-mono">ARTICLE ${law.article}</span>
    <span class="s9-cmpl-law-anchor s9-mono" aria-hidden="true">#办法-${law.article}</span>
  </div>
  <div class="s9-cmpl-law-no s9-mono" aria-hidden="true">${law.article}</div>
  <h4>${escText(law.title)}</h4>
  <p>${escText(law.text)}</p>
  <p class="s9-cmpl-law-link">${S9.cmplLawLink(law.article)}</p>
</article>`;

S9.cmplAfterCell = (no, flag, num, unit, title, text, tone) => `<div class="s9-cmpl-after-cell" data-tone="${tone || 'muted'}">
  <div class="s9-cmpl-after-head">
    <span class="s9-cmpl-after-no s9-mono">${no}</span>
    <span class="s9-cmpl-after-flag s9-mono">${escText(flag)}</span>
  </div>
  <div class="s9-cmpl-after-figure"><span class="s9-cmpl-after-num s9-mono">${num}</span><span class="s9-cmpl-after-unit s9-mono">${unit}</span></div>
  <h4>${escText(title)}</h4>
  <p class="s9-note">${text}</p>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_compliance = () => {
  const C = S9.CMPL_COUNT;
  const contract = S9.routeDataContract('/compliance', 'toolCalc');
  const primary = S9.CMPL_CASES[0];
  const branches = [...S9.CMPL_CASES.slice(1), S9.CMPL_INVALID];

  /* ---------- 页头 ---------- */
  const deck = `<div class="s9-cmpl-deck">
    <div class="s9-cmpl-deck-head"><span>判定台 / BENCH</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
    <div class="s9-cmpl-deck-body">
      <svg class="s9-cmpl-deck-svg" viewBox="0 0 360 214" role="img" aria-label="判定台示意：操作证类别与频率两项输入进入本地判定，输出可用性或不可用，并给出功率上限、频率协调与法条引用；只画判定流向，不预置频率或功率读数。">
        <g class="s9-cmpl-deck-box" data-kind="class" aria-hidden="true">
          <rect x="6" y="18" width="104" height="62" rx="4"></rect>
          <text x="16" y="38">CLASS</text>
          <text class="is-key" x="16" y="57">A · B · C</text>
          <text class="is-cjk" x="16" y="72">操作证类别</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="freq" aria-hidden="true">
          <rect x="6" y="110" width="104" height="62" rx="4"></rect>
          <text x="16" y="130">FREQ</text>
          <text class="is-key" x="16" y="149">MHz</text>
          <text class="is-cjk" x="16" y="164">频率</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="check" aria-hidden="true">
          <rect x="142" y="54" width="76" height="82" rx="4"></rect>
          <text x="180" y="78" text-anchor="middle">CHECK</text>
          <text class="is-key" x="180" y="98" text-anchor="middle">本地判定</text>
          <text x="180" y="114" text-anchor="middle">BANDS · CLASSES</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="verdict" aria-hidden="true">
          <rect x="250" y="18" width="104" height="62" rx="4"></rect>
          <text x="260" y="38">VERDICT</text>
          <text class="is-key" x="260" y="57">可用 / 不可用</text>
          <text class="is-cjk" x="260" y="72">结论</text>
        </g>
        <g class="s9-cmpl-deck-box" data-kind="facts" aria-hidden="true">
          <rect x="250" y="110" width="104" height="62" rx="4"></rect>
          <text x="260" y="130">POWER · COORD</text>
          <text class="is-key" x="260" y="149">法条 30 / 15 / 32</text>
          <text class="is-cjk" x="260" y="164">依据</text>
        </g>
        <g class="s9-cmpl-deck-flow" aria-hidden="true">
          <path d="M110 49H126V86H142"></path>
          <path d="M110 141H126V104H142"></path>
          <path d="M218 95H234V49H250"></path>
          <path d="M218 95H234V141H250"></path>
          <path class="is-mark" d="M136 81l6 5-6 5z"></path>
          <path class="is-mark" d="M136 99l6 5-6 5z"></path>
          <path class="is-mark" d="M244 44l6 5-6 5z"></path>
          <path class="is-mark" d="M244 136l6 5-6 5z"></path>
        </g>
        <g class="s9-cmpl-deck-note" aria-hidden="true">
          <text class="is-cjk" x="180" y="196" text-anchor="middle">两条输入 → 一次 check() → 四类回执</text>
        </g>
      </svg>
    </div>
    <div class="s9-cmpl-deck-legend" role="list" aria-label="判定台图例">
      <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>类别</span>
      <span role="listitem" data-tone="green"><i aria-hidden="true"></i>频率</span>
      <span role="listitem" data-tone="accent"><i aria-hidden="true"></i>判定</span>
      <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>结果 · 依据</span>
    </div>
    <p class="s9-cmpl-deck-note-p">只画数据流向：类别与频率进入 check()，输出可用性、功率、协调与法条；本板不预置频率或功率读数。</p>
  </div>`;

  const head = `<div class="s9-cmpl-head" ${S9.attrI(1)}>
    <div class="s9-cmpl-head-main">
      <span class="s9-cmpl-kicker s9-mono">${S9.CMPL_TEXT.kicker}</span>
      <div class="s9-cmpl-title-row">
        <h2 class="s9-h s9-cmpl-title">${S9.CMPL_TEXT.title}</h2>
        <span class="s9-cmpl-title-en s9-mono">${S9.CMPL_TEXT.en}</span>
        <span class="s9-cmpl-count s9-mono">${C.classes} 类 · ${C.inputs} 输入 · ${C.verdicts} 结论 · ${C.laws} 法条</span>
      </div>
      <p class="s9-cmpl-sub">${escText(S9.CMPL_TEXT.sub)}</p>
      <p class="s9-cmpl-intro">只回答一个问题：持 A / B / C 类操作证，在某个频率能不能发射、最多多少瓦。判定在本机完成：频率划分来自 <code>bands::BANDS</code> 的业余业务条目，类别功率上限来自 <code>license_classes</code>，法条只给 <code>/radio-law</code> 的原文锚点链接。</p>
      <div class="s9-cmpl-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-cmpl-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>选类别</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">02</b>输频率</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">03</b>读判定</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">04</b>查法条</span>
      </div>
      <div class="s9-cmpl-tags">${F.tag('LOCAL · 本地判定')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('NO WRITE · 不写存档')}</div>
      <p class="s9-cmpl-scope"><span class="s9-mono">SCOPE</span>本页只做合规判定：操作证怎么考属于 <code>/license</code>，类别权限速查属于 <code>/license-classes</code>，频段划分属于 <code>/bands</code>，法规原文属于 <code>/radio-law</code>；不代填申请表、不做协调、不按天线增益折算实际 EIRP。</p>
    </div>
    <div class="s9-cmpl-head-side">${deck}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-cmpl-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-cmpl-readout-cell" data-tone="blue" role="listitem"><b class="s9-mono">${C.classes}</b><span>类操作证</span><i>A · B · C</i></div>
    <div class="s9-cmpl-readout-cell" data-tone="green" role="listitem"><b class="s9-mono">${C.inputs}</b><span>项输入</span><i>类别 · 频率</i></div>
    <div class="s9-cmpl-readout-cell" data-tone="accent" role="listitem"><b class="s9-mono">${C.verdicts}</b><span>种结论</span><i>可用 · 不可用 · 不在频段 · 输入无效</i></div>
    <div class="s9-cmpl-readout-cell" data-tone="gold" role="listitem"><b class="s9-mono">${C.laws}</b><span>条法条</span><i>第 30 · 15 · 32 条</i></div>
  </div>`;

  /* ---------- 01 设置台 ---------- */
  const classCards = S9.CMPL_CLASSES.map((c, i) => S9.cmplClassCard(c, i === 0)).join('');
  const setup = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cmpl-setup-h">设置台：选择操作证类别并输入频率</h3>
    <p class="s9-cmpl-intro-p">两个输入决定结论：类别决定权限与功率档位，频率决定命中的业余划分。判定随输入即时重算，没有「查询」按钮，也不写 URL 或存档。产品初值是 A 类 · 145.0 MHz；本板固定演示这一组，其余分支见 02。</p>
    <div class="s9-cmpl-setup-body">
      <div class="s9-cmpl-class-panel">
        <div class="s9-cmpl-field-head"><span>操作证类别 / CLASS</span><span class="s9-mono">RADIOGROUP · 单选</span></div>
        <div class="s9-cmpl-class-group" role="radiogroup" aria-label="操作证类别">${classCards}</div>
        <p class="s9-cmpl-note">A 类自 30 MHz 起至 3000 MHz；B / C 类不受类别频率限制，但频率仍须落在业余业务划分内。</p>
      </div>
      <div class="s9-cmpl-freq-panel">
        ${F.field({
          id: 'cmpl-freq',
          label: '频率（MHz）',
          headExtra: 'DECIMAL',
          control: F.inputAddon({
            id: 'cmpl-freq',
            value: '145.0',
            addon: 'MHz',
            inputMode: 'decimal',
            readonly: true,
            ariaLabel: '频率（MHz）',
            extra: 'data-cmpl-freq="1"',
          }),
          hint: '输入频率，例如 7.074 或 145.5',
        })}
        <p class="s9-cmpl-note">设计板只展示 145.0 MHz 的判定快照；输入与重算由产品页承担。输入无效（空、0、负数、非数字）时只给固定错误句，不沿用上一次结果。</p>
      </div>
    </div>
    <div class="s9-cmpl-chain" role="list" aria-label="判定链五步">
      ${S9.cmplChainStep('01', '输入', 'A 类 · 145.0 MHz', 'blue')}
      ${S9.cmplChainStep('02', '命中划分', '144-146MHz', 'green')}
      ${S9.cmplChainStep('03', '类别权限', '允许 · 30–3000 MHz', 'blue')}
      ${S9.cmplChainStep('04', '功率上限', '≤25 W · 无脚注', 'gold')}
      ${S9.cmplChainStep('05', '协调 / 法条', '无需 · 第30条', 'accent')}
    </div>
    <div class="s9-cmpl-foot">${F.note('类别与频率的控件形态照录页面的 RadioGroup + NumberField；设计板固定演示 A 类 · 145.0 MHz，输入框为只读快照。判定链只把 02 的结果拆成五步，不是新的计算。')}</div>
  `, { className: 's9-cmpl-setup', attrs: `aria-labelledby="cmpl-setup-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.CMPL_TEXT.setup, `${C.inputs} 项输入 · 判定随输入实时重算`) })}`;

  /* ---------- 02 判定台 ---------- */
  const verdict = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cmpl-verdict-h">判定台：可用性、功率上限、协调与法条</h3>
    <p class="s9-cmpl-intro-p">先给主态：A 类在 145.0 MHz 可用，功率上限 25 W，无需协调。其余四类回执（脚注、类别无权、不在频段、输入无效）并列在下方，避免把失败分支埋在一条错误行里。</p>
    <div class="s9-cmpl-verdict-body">
      ${S9.cmplReceipt(primary, {
        primary: true,
        facts: [
          { tag: 'CLASS', value: 'A 类', sub: '30–3000 MHz 允许', tone: 'blue' },
          { tag: 'BAND', value: '2m', sub: '144-146MHz · 唯一主要', tone: 'green' },
          { tag: 'POWER', value: '≤25 W', sub: '无 ITU 脚注', tone: 'gold' },
          { tag: 'COORD', value: '无需', sub: '第30条唯一引用', tone: 'accent' },
        ],
      })}
      <div class="s9-cmpl-notes">
        <div class="s9-cmpl-note-card" data-tone="green">
          <h4>为什么可用</h4>
          <p>145.0 MHz 命中 144-146MHz（唯一主要），A 类允许 30–3000 MHz。</p>
        </div>
        <div class="s9-cmpl-note-card" data-tone="gold">
          <h4>为什么是 25 W</h4>
          <p>类别上限 25 W；该频段无 ITU 脚注，直接取类别上限。</p>
        </div>
        <div class="s9-cmpl-note-card" data-tone="blue">
          <h4>为什么不协调</h4>
          <p>唯一主要视为不与其它业务共用主要地位；第 30 条是唯一引用。</p>
        </div>
        <div class="s9-cmpl-note-card" data-tone="muted">
          <h4>本页不判断</h4>
          <p>天线增益后的实际 EIRP；脚注按 0 dBi 折算成发射功率，天线有增益时实际可用功率更低。</p>
        </div>
      </div>
    </div>
    <div class="s9-cmpl-branch-head">
      <span class="s9-cmpl-branch-title s9-mono">分支回执 / BRANCH RECEIPTS</span>
      <span class="s9-mono">示意样本 · 非业务读数</span>
    </div>
    <div class="s9-cmpl-branches">${branches.map((c) => S9.cmplReceipt(c)).join('')}</div>
    <div class="s9-cmpl-foot">${F.note('主态与分支的每一行读数都照录 radio.compliance-* 模板填空后的原文；「不在频段」「输入无效」是卡片标签，产品正文分别是下方整句与 role="alert" 的固定错误句。分支卡只画四种回执，不新增查询按钮、历史记录或收藏。')}</div>
  `, { className: 's9-cmpl-verdict', attrs: `aria-labelledby="cmpl-verdict-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.CMPL_TEXT.verdict, `主态 + ${branches.length} 张分支回执 · 四种结论`) })}`;

  /* ---------- 03 判定口径 ---------- */
  const classRows = S9.CMPL_CLASSES.map((c) => [
    `<b>${c.name}</b>`,
    c.range,
    c.hf,
    c.vhf,
    c.note,
  ]);
  const usageRows = S9.CMPL_USAGE.map((u) => [
    u.label,
    u.coord,
    u.refs.map((n) => `第${n}条`).join(' · '),
  ]);
  const basis = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cmpl-basis-h">判定口径：类别上限、使用状态与 ITU 脚注</h3>
    <p class="s9-cmpl-intro-p">判定只依赖三组常量：类别上限、使用状态与协调、ITU 脚注。这里把常量摊开，方便核对 02 的每个数；不复制法规原文，也不新增规则。类别权限速查在 <code>/license-classes</code>，频段全表在 <code>/bands</code>。</p>
    <div class="s9-cmpl-basis-body">
      <div class="s9-cmpl-basis-block">
        <div class="s9-cmpl-basis-head"><span>类别上限 / CLASS LIMITS</span><span class="s9-mono">3 类 · 30MHz 分界</span></div>
        <div class="s9-cmpl-tw s9-cmpl-tw--limits" tabindex="0" role="region" aria-label="类别上限表（可横向滚动）">
          ${F.table(['类别', '频率范围', '< 30 MHz', '≥ 30 MHz', '备注'], classRows, { density: 'compact', monoFirstCol: false })}
        </div>
        <p class="s9-cmpl-note">A 类的 30–3000 MHz 两端都含；B / C 类不受类别频率限制，但仍须先命中业余划分。表格里的「不可用」只指类别权限，不代表频率不在业余频段内。</p>
      </div>
      <div class="s9-cmpl-basis-block">
        <div class="s9-cmpl-basis-head"><span>使用状态 → 协调 / 法条</span><span class="s9-mono">${C.usage} 种 · 第 30 / 15 / 32 条</span></div>
        <div class="s9-cmpl-tw s9-cmpl-tw--usage" tabindex="0" role="region" aria-label="使用状态与协调表（可横向滚动）">
          ${F.table(['使用状态', '协调', '引用法条'], usageRows, { density: 'compact', monoFirstCol: false })}
        </div>
        <p class="s9-cmpl-note">「主要」指与其他业务共同划分为主要业务；「次要」另受第 32 条约束，不得干扰主要业务。专用与唯一主要只引第 30 条。</p>
      </div>
      <div class="s9-cmpl-basis-block">
        <div class="s9-cmpl-basis-head"><span>ITU 脚注上限 / EIRP CAPS</span><span class="s9-mono">${C.caps} 条 · 与类别上限取较小者</span></div>
        <div class="s9-cmpl-caps">
          ${S9.CMPL_CAPS.map((cap) => `<article class="s9-cmpl-cap" data-tone="gold">
            <div class="s9-cmpl-cap-head"><span class="s9-mono">${cap.band}</span><span class="s9-cmpl-cap-code s9-mono">${cap.code}</span></div>
            <p class="s9-cmpl-cap-range s9-mono">${cap.range}</p>
            <p class="s9-cmpl-cap-value"><b class="s9-mono">${cap.value}</b><span> W e.i.r.p.</span></p>
            <p class="s9-cmpl-cap-note">${escText(cap.note)}</p>
          </article>`).join('')}
        </div>
        <p class="s9-cmpl-note">脚注给的是 e.i.r.p.，本页按 0 dBi 折算成发射功率；天线有增益时实际可用的发射功率更低。</p>
      </div>
    </div>
    <div class="s9-cmpl-foot">${F.note('类别上限逐字对应 license_classes::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W, VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ}；使用状态与法条对应 license_compliance::{REFS_CLASS, REFS_COORD, REFS_SECONDARY}；脚注两条对应 ITU_EIRP_CAPS。本板只重排这些常量，不改判定。')}</div>
  `, { className: 's9-cmpl-basis', attrs: `aria-labelledby="cmpl-basis-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.CMPL_TEXT.basis, '3 组常量 · 不复制法规原文') })}`;

  /* ---------- 04 法条出口 ---------- */
  const laws = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cmpl-laws-h">法条出口：第 30、15、32 条</h3>
    <p class="s9-cmpl-intro-p">本页只引用三条法条，链接到 <code>/radio-law</code> 的原文锚点。书名保持法规原文（不译），条号走界面词典；本页不摘录条文，也不把法条改写成结论。</p>
    <div class="s9-cmpl-laws-body">${S9.CMPL_LAWS.map(S9.cmplLawCard).join('')}</div>
    <div class="s9-cmpl-foot">${F.note('链接文字是 law(ref)?.title + knowledge.radio-law-article-n 拼出的原文，如「《业余无线电台管理办法》第30条」；产品 href 指向 /radio-law#办法-30。设计板转到 pg_radio_law，锚点值保留在 data-law-anchor 上。')}</div>
  `, { className: 's9-cmpl-laws', attrs: `aria-labelledby="cmpl-laws-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.CMPL_TEXT.laws, `${C.laws} 条 · /radio-law 原文锚点`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cmpl-after-h">页尾：自测、相关主题、溯源与站内搜索</h3>
    <div class="s9-cmpl-after-body">
      ${S9.cmplAfterCell('01', '未登记 · 不出现', '0', '题', '自测', '/compliance 未登记 topic_quiz::TOPIC_TOPS；路由外壳不追加自测块。', 'muted')}
      ${S9.cmplAfterCell('02', '未登记 · 不出现', '0', '条', '相关主题', '/compliance 未登记 related::RELATED；路由外壳不追加相关主题块。', 'muted')}
      ${S9.cmplAfterCell('03', '未挂载', '—', '无', '溯源', 'LicenseCompliancePage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。', 'muted')}
      ${S9.cmplAfterCell('04', '已收录', '1', '条', '站内搜索', 'core::search 只收录注册表的页面入口（路径 + 标题），不含判定结果或规则条目。', 'blue')}
    </div>
    <div class="s9-cmpl-after-foot">${F.note('四格按路由外壳的真实登记状态：自测与相关主题不出现，溯源未挂载，站内搜索只有页面入口；不补假题目、假链接或假依据。设计板不复制题库、目标页内容或搜索索引。')}</div>
  `, { className: 's9-cmpl-after', attrs: `aria-labelledby="cmpl-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.CMPL_TEXT.after, '路由外壳 · 4 格真实状态') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['默认（A 类 · 145.0 MHz）', '可用 · 2m · 唯一主要 · ≤25 W · 无需协调 · 第30条', '产品初值'],
    ['输入为空 / 0 / 负数 / 非数字', 'role="alert" · 请输入有效的频率（MHz）', '输入校验'],
    ['频率不在业余划分', '该频率不在业余业务频段内；不显示功率、协调与法条', '频段分支'],
    ['类别无权（A 类 · 14.2 MHz）', '不可用 · 20m · 专用 · A 类无权使用该频率 · 第30条', '类别分支'],
    ['可用 · 专用 / 唯一主要', '无需频率协调；只引第30条', '读数分支'],
    ['可用 · 主要', '需开展频率协调；引第30、15条', '读数分支'],
    ['可用 · 次要', '需开展频率协调；引第30、15、32条', '读数分支'],
    ['可用 · 60 m / 2200 m', '受 ITU 脚注限制；功率取类别上限与 e.i.r.p. 上限的较小者', '脚注分支'],
    ['常用波段未命中（微波段）', '波段线显示「其他」，划分范围照常给出', '显示分支'],
    ['类别切换', '频率不变，权限与功率随类别重算', '用户动作'],
    ['频率输入变化', '结论随输入即时重算；没有「查询」按钮', '用户动作'],
    ['译文缺失', 'en / es 缺译回退中文；书名保持法规原文，条号走词典', '译文层'],
    ['窄屏', '单列重排，长句换行不截断，表格可横向滚动', '版式状态'],
    ['加载 / 网络错误', '页面不发业务请求；无加载态与网络错误态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('校验') || n.includes('分支') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有网络加载态：判定、频率划分与法条引用都在本机完成。空态是「输入还没给出合法频率」，不是错误；错误只分输入校验、不在频段与类别无权三支。', { tone: 'info' })}
      <div class="s9-cmpl-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('页尾四格是真实登记状态，不是加载失败；页面主体不补 0、不补示例读数。设计板只画默认、四个分支与重排快照，交互由产品页承担。')}
    `, { className: 's9-cmpl-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 两个输入的全部分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-cmpl-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-cmpl-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-cmpl-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 340px 判定台；4 项读数一行；01 类别三卡 + 频率输入并排，判定链五格；02 主回执 + 注记并排、四张分支回执 2×2；03 三块纵排；04 三张法条卡；05 四格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排（≤1024），判定台整宽且 ≤ 480px；4 项读数仍一行（≤900 转 2×2）；01 两类面板到 900 后单列；02 主回执与注记到 900 后单列，分支仍 2×2；03 / 04 / 05 保持。')}
      ${layoutCard('窄屏', 'green', '≤ 720px', '页头纵排；读数 2×2；01 / 02 / 03 / 04 / 05 全部单列；类别卡到 640 后单列；判定链纵排；分支回执单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构与 12 条合规文案；长句换行不截断，判定台、回执、表格与法条卡按容器缩放，不横向滚。')}
    </div>
    <div class="s9-cmpl-layouts-foot">${F.note('本页只有两个输入、四种结论与三条法条，没有筛选、排序、收藏、历史或批量；「状态」只有输入校验、频段、类别、脚注、重排与页尾登记状态。')}</div>
  `, { className: 's9-cmpl-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页头判定台') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-cmpl-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          ['页面元数据', '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · radio.json · interaction.rs', F.badge('已登记', 'accent')],
          ['输入 A · 类别', 'A / B / C 单选，默认 A；解析忽略大小写与首尾空格', 'license_compliance::Class::parse · license_compliance_page.rs', F.badge('用户输入', 'accent')],
          ['输入 B · 频率', 'MHz 十进制，默认 145.0；只接受有限正数，其余走输入错误', 'NumberField + parse::<f64>()', F.badge('用户输入', 'accent')],
          ['频率划分', '按 bands::BANDS 的业余业务条目取首个命中（互不重叠，半开区间 [下, 上)）', 'license_compliance::find_allocation · bands::{BANDS, parse_range_mhz}', F.badge('编译期静态', 'accent')],
          ['常用波段', '命中 AMATEUR_BAND_EDGES 时显示波段名，否则显示「其他」', 'frequencies::band_of_opt · tools.other', F.badge('派生', 'accent')],
          ['类别权限', 'A 类 30–3000 MHz；B / C 类不受类别频率限制', 'license_compliance::class_permitted · license_classes::{VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ}', F.badge('编译期静态', 'accent')],
          ['功率上限', 'A ≤25 W；B 30 MHz 以下 ≤15 W、以上 ≤25 W；C 以下 ≤1000 W、以上 ≤25 W；与脚注取较小者', 'license_compliance::class_max_power · ITU_EIRP_CAPS', F.badge('编译期静态', 'accent')],
          ['协调', '专用 / 唯一主要 → 无需；主要 / 次要 → 需开展', 'license_compliance::needs_coordination · bands::Usage', F.badge('编译期静态', 'accent')],
          ['法条引用', '专用 / 唯一主要 → 第30条；主要 → 第30、15条；次要 → 第30、15、32条', 'license_compliance::{REFS_CLASS, REFS_COORD, REFS_SECONDARY} · radio_law::law', F.badge('编译期静态', 'accent')],
          ['结果文案', '12 条 radio.compliance-* 三语齐全；书名保持中文，条号走 knowledge.radio-law-article-n', 'data/i18n/{zh,en,es}/radio.json · knowledge.json', F.badge('界面词典', 'accent')],
          ['空态策略', '输入非法 → 固定错误句；不在业余划分 → 固定整句；都不补功率或法条', 'license_compliance_page.rs · radio.compliance-*', F.badge('必须保持')],
          ['页尾自测', '0 题', '/compliance 未登记 topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          ['相关主题', '0 条', '/compliance 未登记 related::RELATED', F.badge('未登记')],
          ['溯源', '无', 'LicenseCompliancePage 未挂 ProvenanceNote', F.badge('未挂载')],
          ['站内搜索', '1 条页面入口（路径 + 标题）', 'core::search 的 registry::MODULES 循环', F.badge('已收录', 'accent')],
          ['写入边界', '不写 URL / 不落盘 / 不发请求；两个输入只在内存', '页面只读 + 本地判定', F.badge('只读')],
          ['工具边界', '操作证 /license；类别权限 /license-classes；频段 /bands；法规 /radio-law', '本页不引用其它工具读数', F.badge('边界')],
        ],
        { density: 'compact', monoFirstCol: false },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('判定只读两组 core 常量与一张频率划分表；类别、频率、回执与法条链接是版式层，不改写任何产品文案。设计板固定演示 A 类 · 145.0 MHz，并把其余四支排成并列回执。')}
    ${F.note('本页没有加载态、网络错误态与本地存档；站内搜索只收录页面入口，不收录判定结果或规则条目。')}
  `, { className: 's9-cmpl-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 一张输入卡 + 一张结果卡', '页头 + **判定台**（类别 / 频率 → check() → 结论 / 依据）+ 4 项读数 + 四步读法'],
    ['结构', '输入卡在上、结果卡在下，结果是一串同字号文本', '**设置台 → 判定台 → 判定口径 → 法条出口**；输入、主态、分支、规则、依据各有位置'],
    ['输入', 'RadioGroup 三个选项 + 一个数字输入框，默认 A · 145.0', '**01 设置台**：三张类别卡（权限与功率档位可见）+ 大号频率读数 + 五格判定链'],
    ['结果', '一张卡里五行文本；不可用时只剩三行', '**02 判定台**：主回执（印章 + 波段句 + 功率 / 协调 + 法条）+ 四张并列分支回执'],
    ['错误', '无效频率与不在频段共用一条结果行', '输入无效用 **role=alert** 单列；不在频段、类别无权、脚注限制各自成回执'],
    ['规则', '规则只藏在结果里，读者看不到 15 / 25 / 1000 W 与 30MHz 分界', '**03 判定口径**：类别上限表 + 使用状态 → 协调 / 法条 + 两条 ITU 脚注'],
    ['法条', '结果底部几条小字链接', '**04 法条出口**：三张法条卡（条号 / 场景 / 原文锚点），与结果的引用顺序对应'],
    ['页尾', '页面直接结束', '**05 页尾 4 格**：自测 0 / 相关 0 / 溯源 — / 搜索 1；不补假按钮'],
    ['手机', '输入卡与结果卡纵排，结果行紧随输入', '单列重排；读数 2×2；类别卡单列；判定链纵排；回执与表格不横向溢出'],
    ['能力', 'A/B/C × 频率 → 可用 / 功率 / 协调 / 法条', '**一条不多**：不新增查询按钮、历史、收藏、筛选、批量、第二种判定或第二套法条'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-cmpl-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact', monoFirstCol: false })}
    </div>
    ${F.note('逐项功能对照与旧页实测见 docs/design/modern/s9-compliance-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-cmpl-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-cmpl-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 判定台 + 读法）→ 4 项读数 → 01 设置台 → 02 判定台 → 03 判定口径 → 04 法条出口 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.field · F.inputAddon · F.choice · F.tag · F.badge · F.alert · F.table · F.note · F.mono'],
          ['差异清单', `本页 = ${C.classes} 类 + ${C.inputs} 输入 + ${C.verdicts} 结论 + ${C.laws} 法条；无筛选 / 历史 / 收藏 / 批量 / 第二种判定。`],
          ['相邻页面', '/license 执照申办；/license-classes 类别权限；/bands 频段划分；/frequencies 常用频率；/radio-law 法规原文。本页只做合规判定。'],
          ['覆盖路由', '/compliance · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact', monoFirstCol: false },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-cmpl-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · CLEARANCE BENCH', 'toolCalc 族 · 本地判定工具') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-cmpl-page">
    ${head}
    ${readout}
    ${setup}
    ${verdict}
    ${basis}
    ${laws}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
