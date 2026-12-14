/* S9 CONSOLE · s9/src/pages/pg_beginner.js · 新手入门（/beginner）页面级板
   功能基线：crates/app/src/pages/beginner.rs
   + crates/core/src/beginner.rs::{BEGINNER_STEPS（6 条 × 2 字段）, RIG_TYPES（4 条 × 3 字段）,
     FIRST_QSO_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/beginner → 法规）与「相关主题」3 条。
   版面：页头（身份 + 六阶段启动卡）→ 4 项读数
        → 01 入门路线图（六阶段轨道）
        → 02 设备类型（四类机型架 + 频段覆盖）
        → 03 首次通联要点（三拍通话 + 守听锁）
        → 04 页尾（自测 / 相关主题 / 溯源缺席）
        → 状态 / 版式 / 契约 / 改版 / 族级。
   6 步 × 2、4 类 × 3 与 4 条要点是 crates/core 的逐字快照；阶段码、准备 / 上线 / 留痕分组、
   机型剪影、频段覆盖条、TX / RX 标签与 59 / 599、73 摘词只服务扫读，原文整句仍每条里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-beginner-page-redesign.md。 */

/* crates/core/src/beginner.rs::BEGINNER_STEPS（6 条，两字段逐字照录）。
   code 只是阶段代号，取自标题的语义，不改写标题；cross 只标与 02 / 03 的读法对应。 */
S9.BGN_STEPS = [
  {
    no: '01',
    code: 'EXAM',
    tone: 'blue',
    title: '1 报名考证',
    desc: '在当地无线电管理机构报名，考取 A 类操作证（最低一级）。',
    cross: '',
  },
  {
    no: '02',
    code: 'LICENCE',
    tone: 'blue',
    title: '2 申请执照',
    desc: '凭操作证申请业余无线电台执照，取得个人呼号。',
    cross: '',
  },
  {
    no: '03',
    code: 'RIG',
    tone: 'gold',
    title: '3 选购设备',
    desc: '入门建议先入手持对讲机或双段手台，熟悉本地中继。',
    cross: '关联 · 设备类型',
  },
  {
    no: '04',
    code: 'LISTEN',
    tone: 'green',
    title: '4 学会守听',
    desc: '先守听本地中继与常用频率，熟悉通联流程与规范。',
    cross: '',
  },
  {
    no: '05',
    code: 'QSO',
    tone: 'accent',
    title: '5 首次通联',
    desc: '呼号报读规范、用语简洁，从本地中继开始第一次呼叫。',
    cross: '关联 · 首次通联要点',
  },
  {
    no: '06',
    code: 'LOG',
    tone: 'violet',
    title: '6 记录日志',
    desc: '养成记录通联日志的习惯，为后续 DX 与奖状打基础。',
    cross: '',
  },
];

/* crates/core/src/beginner.rs::RIG_TYPES（4 条，三字段逐字照录）。
   kind 只决定剪影形状，tone 只决定频段覆盖色；功率与用途仍以说明原文为准。 */
S9.BGN_RIGS = [
  {
    no: '01',
    name: '手持对讲机（手台）',
    band: 'VHF/UHF',
    desc: '便携、功率小（约 5W），入门与本地通联。',
    kind: 'ht',
    tone: 'blue',
  },
  {
    no: '02',
    name: '车载电台（车台）',
    band: 'VHF/UHF',
    desc: '功率 25–50W，装车或作基地台。',
    kind: 'mobile',
    tone: 'blue',
  },
  {
    no: '03',
    name: '基地台',
    band: 'HF/VHF/UHF',
    desc: '功率大、功能全，配好天线远距离通联。',
    kind: 'base',
    tone: 'violet',
  },
  {
    no: '04',
    name: '短波电台',
    band: 'HF',
    desc: '全球 DX 通联核心设备，需对应等级操作证。',
    kind: 'hf',
    tone: 'gold',
  },
];

/* crates/core/src/beginner.rs::FIRST_QSO_TIPS（4 条逐字照录）。
   前三条是同一次呼叫的三拍，第四条是发射前的守听纪律；tag 与 title 只是读法标注。 */
S9.BGN_TIPS = [
  {
    no: '01',
    code: 'CALL',
    tag: 'TX',
    tone: 'accent',
    title: '呼叫',
    text: '先报「CQ CQ CQ，这里是 <你的呼号>，请讲」。',
  },
  {
    no: '02',
    code: 'REPLY',
    tag: 'TX',
    tone: 'accent',
    title: '回应',
    text: '收到回应后报对方呼号、信号报告（如 59/599）、姓名与位置。',
  },
  {
    no: '03',
    code: 'CLOSE',
    tag: 'TX',
    tone: 'accent',
    title: '收束',
    text: '结束时报 73 或「祝好」，简洁礼貌。',
  },
  {
    no: '04',
    code: 'HOLD',
    tag: 'RX',
    tone: 'green',
    title: '守听纪律',
    text: '不确定时宁可先听，不要贸然发射干扰他人。',
  },
];

S9.BGN_TEXT = {
  kicker: 'ONBOARDING / FIRST LIGHT',
  title: '新手入门指南',
  en: 'FIRST LIGHT',
  sub: '从考证到首次通联 · 设备选购',
  rail: '01 入门路线图 / ASCENT RAIL',
  rigs: '02 设备类型 / RIG RACK',
  qso: '03 首次通联要点 / QSO SCRIPT',
  after: '04 页尾 / AFTER',
};

S9.BGN_COUNT = {
  steps: 6,
  rigs: 4,
  bands: 3,
  tips: 4,
  fields: 28,
  unique: 27,
  translated: 24,
  search: 14,
  quiz: 3,
  related: 3,
};

/* 页尾相关主题：core::related::RELATED 的 /beginner 三条（逐字）。 */
S9.BGN_RELATED = [
  { label: '执照申办', path: '/license' },
  { label: '考试速查', path: '/reference' },
  { label: '通联实务', path: '/operating' },
];

/* ---------- 频段覆盖：把原文写法拆成 VHF / UHF / HF 三格 ----------
   只做读法拆分，不补原文没有的频段；aria-hidden 由「频段」字段承担可读文本。 */
S9.bgnBandCells = (band) => {
  const parts = String(band).split('/');
  return ['VHF', 'UHF', 'HF']
    .map((b) => `<span class="s9-bgn-band"${parts.includes(b) ? ' data-on="1"' : ''}>${b}</span>`)
    .join('');
};

/* ---------- 机型剪影：只画形状，不标功率、价格或等级 ---------- */
S9.bgnArt = (kind) => {
  const open = '<svg class="s9-bgn-rig-svg" viewBox="0 0 120 72" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    ht: '<rect x="43" y="20" width="28" height="42" rx="4"/><path d="M57 20V9"/><rect x="47" y="25" width="20" height="10" rx="1"/><path d="M47 41h20M47 45h14M47 49h18M47 53h12"/><rect x="66" y="29" width="3" height="9" rx="1"/>',
    mobile: '<path d="M23 18h58l6 10v4H17v-4z"/><rect x="22" y="32" width="62" height="24" rx="3"/><rect x="28" y="37" width="25" height="12" rx="1"/><circle cx="64" cy="43" r="5"/><circle cx="76" cy="43" r="3"/><path d="M29 51h8M42 51h8M64 51h16"/><path d="M53 18V9M58 18V12"/>',
    base: '<rect x="14" y="26" width="72" height="30" rx="4"/><rect x="21" y="32" width="32" height="16" rx="1"/><circle cx="68" cy="40" r="8"/><path d="M68 34v12M62 40h12"/><path d="M22 51h26M51 51h10M66 51h16"/><path d="M50 26V12h8"/>',
    hf: '<rect x="9" y="28" width="82" height="26" rx="4"/><rect x="15" y="33" width="28" height="14" rx="1"/><path d="M15 51h28M50 51h8M72 51h13"/><circle cx="83" cy="41" r="9"/><path d="M83 34v14M76 41h14"/><path d="M24 28V14M31 28V18M38 28V22"/><path d="M48 33h20v10H48z"/><path d="M52 36h12M52 39h8"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 渲染辅助 ---------- */

S9.bgnStartRow = (s) => `<li class="s9-bgn-start-row" data-tone="${s.tone}"${s.no === '05' ? ' data-target="1"' : ''}>
  <span class="s9-bgn-start-code s9-mono">${escText(s.code)}</span>
  <span class="s9-bgn-start-title">${escText(s.title)}</span>
  ${s.no === '05' ? '<span class="s9-bgn-start-flag s9-mono">TARGET</span>' : ''}
</li>`;

S9.bgnStep = (s) => `<li class="s9-bgn-step" data-tone="${s.tone}">
  <div class="s9-bgn-step-track" aria-hidden="true">
    <span class="s9-bgn-step-dot"></span>
    <span class="s9-bgn-step-code s9-mono">${escText(s.code)}</span>
  </div>
  <div class="s9-bgn-step-body">
    <div class="s9-bgn-step-head">
      <h4 class="s9-bgn-step-title">${escText(s.title)}</h4>
      ${s.cross ? `<span class="s9-bgn-step-cross s9-mono">${escText(s.cross)}</span>` : ''}
      ${s.no === '05' ? '<span class="s9-bgn-step-target s9-mono">TARGET</span>' : ''}
    </div>
    <p class="s9-bgn-step-desc">${escText(s.desc)}</p>
  </div>
</li>`;

S9.bgnRig = (r) => `<article class="s9-bgn-rig" data-tone="${r.tone}" aria-labelledby="bgn-rig-${r.no}">
  <div class="s9-bgn-rig-top">
    <span class="s9-bgn-rig-no s9-mono">RIG ${r.no} / 04</span>
    <span class="s9-bgn-rig-bandtag s9-mono">${escText(r.band)}</span>
  </div>
  <div class="s9-bgn-rig-art" aria-hidden="true">${S9.bgnArt(r.kind)}</div>
  <div class="s9-bgn-rig-fields">
    <div class="s9-bgn-rig-field">
      <span class="s9-bgn-rig-label s9-mono">类型</span>
      <h4 class="s9-bgn-rig-name" id="bgn-rig-${r.no}">${escText(r.name)}</h4>
    </div>
    <div class="s9-bgn-rig-field">
      <span class="s9-bgn-rig-label s9-mono">频段</span>
      <span class="s9-bgn-rig-bandval s9-mono">${escText(r.band)}</span>
    </div>
    <div class="s9-bgn-rig-field">
      <span class="s9-bgn-rig-label s9-mono">说明</span>
      <p class="s9-bgn-rig-desc">${escText(r.desc)}</p>
    </div>
  </div>
  <div class="s9-bgn-rig-bands" aria-hidden="true">${S9.bgnBandCells(r.band)}</div>
</article>`;

S9.bgnQsoRow = (t) => `<li class="s9-bgn-qso-row" data-tone="${t.tone}">
  <div class="s9-bgn-qso-rail" aria-hidden="true">
    <span class="s9-bgn-qso-tag s9-mono">${escText(t.tag)}</span>
    <span class="s9-bgn-qso-no s9-mono">${t.no}</span>
  </div>
  <div class="s9-bgn-qso-copy">
    <h4 class="s9-bgn-qso-title">${escText(t.title)}<span class="s9-mono">${escText(t.code)}</span></h4>
    <p>${escText(t.text)}</p>
  </div>
</li>`;

S9.bgnAfterCell = (no, flag, figure, unit, title, body, tone) => `<div class="s9-bgn-after-cell" data-tone="${tone}">
  <div class="s9-bgn-after-head"><span class="s9-bgn-after-no s9-mono" aria-hidden="true">${no}</span><span class="s9-bgn-after-flag s9-mono">${escText(flag)}</span></div>
  <div class="s9-bgn-after-figure"><span class="s9-bgn-after-num s9-mono">${escText(figure)}</span><span class="s9-bgn-after-unit s9-mono">${escText(unit)}</span></div>
  <h4>${escText(title)}</h4>
  ${body}
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_beginner = () => {
  const C = S9.BGN_COUNT;
  const T = S9.BGN_TEXT;
  const contract = S9.routeDataContract('/beginner', 'advanced');
  const guard = S9.BGN_TIPS[3];

  /* ---------- 页头：身份 + 六阶段启动卡 ---------- */
  const wave = `<svg class="s9-bgn-start-wave" viewBox="0 0 340 30" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true" focusable="false">
    <path d="M0 15h14l5-7 5 14 5-14 5 14 5-7h14l5-7 5 14 5-14 5 14 5-7h14l5-7 5 14 5-14 5 14 5-7h14l5-7 5 14 5-14 5 14 5-7h14l5-7 5 14 5-14 5 14 5-7h14"/>
  </svg>`;
  const start = `<aside class="s9-bgn-start" data-tone="accent" aria-labelledby="bgn-start-h">
    <div class="s9-bgn-start-head"><span class="s9-mono">START SEQUENCE</span><span class="s9-mono">06 STAGES</span></div>
    <h3 class="s9-sr-only" id="bgn-start-h">入门启动顺序：从报名考证到记录日志</h3>
    <ol class="s9-bgn-start-list">${S9.BGN_STEPS.map(S9.bgnStartRow).join('')}</ol>
    <div class="s9-bgn-start-foot"><span class="s9-mono">SCHEMATIC · 顺序示意</span><span class="s9-mono">不记录进度</span></div>
    ${wave}
  </aside>`;

  const head = `<div class="s9-bgn-head" ${S9.attrI(1)}>
    <div class="s9-bgn-head-main">
      <span class="s9-bgn-kicker s9-mono">${T.kicker}</span>
      <div class="s9-bgn-title-row">
        <h2 class="s9-h s9-bgn-title">${T.title}</h2>
        <span class="s9-bgn-title-en s9-mono">${T.en}</span>
        <span class="s9-bgn-head-count s9-mono">${C.steps} 步 · ${C.rigs} 类机型 · ${C.bands} 种频段组合 · ${C.tips} 条要点</span>
      </div>
      <p class="s9-bgn-sub">${escText(T.sub)}</p>
      <p class="s9-bgn-intro">从报名考证到第一次呼叫：先取得操作证与执照，再挑设备、守听、开口，最后把通联记下来。六步是顺序不是清单；03 选购设备与 02 机型架对应，05 首次通联与 03 通话脚本对应。页尾自测与相关主题由路由外壳追加。</p>
      <div class="s9-bgn-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-bgn-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>路线</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>机型</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>首通</span>
      </div>
      <div class="s9-bgn-tags">${F.tag('STATIC · 编译期')}${F.tag('READ ONLY · 只读', { tone: 'blue' })}${F.tag('SIG · READ', { tone: 'green' })}</div>
      <p class="s9-bgn-bound"><span class="s9-mono">SCOPE</span>本页只解释入门路线、机型类型与首次通联要点；执照申办在 /license，考试速查在 /reference，通联实务在 /operating。</p>
    </div>
    <div class="s9-bgn-head-side">${start}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-bgn-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('bgn', String(C.steps).padStart(2, '0'), '步', '路线图', '考证 → 日志', 'accent')}
    ${F.readoutCard('bgn', String(C.rigs).padStart(2, '0'), '类', '设备', '手台 → 短波', 'gold')}
    ${F.readoutCard('bgn', String(C.bands).padStart(2, '0'), '种', '频段组合', 'VHF/UHF → HF', 'blue')}
    ${F.readoutCard('bgn', String(C.tips).padStart(2, '0'), '条', '通话要点', '呼叫 → 守听', 'green')}
  </div>`;

  /* ---------- 01 入门路线图 ---------- */
  const rail = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bgn-rail-h">入门路线图：从报名考证到记录日志的六个阶段</h3>
    <p class="s9-bgn-intro-p">六步按顺序读：01–02 是准备，03–05 是上线，06 是留痕。03 与 02 设备类型对应，05 与 03 首次通联要点对应；阶段颜色只标分组，不表示难度或完成度。</p>
    <ol class="s9-bgn-rail">${S9.BGN_STEPS.map(S9.bgnStep).join('')}</ol>
    <div class="s9-bgn-foot">${F.note('6 条标题与说明逐字照录 ham_web_core::beginner::BEGINNER_STEPS；EXAM / LICENCE / RIG / LISTEN / QSO / LOG 与「关联」是读法标注，原文整句仍在每条里。本页不记录进度、不打勾、不写存储。')}</div>
  `, { className: 's9-bgn-rail-panel', attrs: `aria-labelledby="bgn-rail-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.rail, `${C.steps} 阶段 · 原序 · 准备 01–02 / 上线 03–05 / 留痕 06`) })}`;

  /* ---------- 02 设备类型 ---------- */
  const rigs = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bgn-rigs-h">设备类型：手持对讲机、车载电台、基地台与短波电台四类机型</h3>
    <p class="s9-bgn-intro-p">四类机型按「类型 / 频段 / 说明」三字段读；右侧频段条只把原文写法拆成 VHF / UHF / HF 三格。功率数字只出现在原文写明的两行，基地台与短波电台不补功率。</p>
    <div class="s9-bgn-rigs">${S9.BGN_RIGS.map(S9.bgnRig).join('')}</div>
    <div class="s9-bgn-rig-legend">
      <span class="s9-bgn-legend-item" data-tone="blue"><i aria-hidden="true"></i>VHF/UHF</span>
      <span class="s9-bgn-legend-item" data-tone="violet"><i aria-hidden="true"></i>HF/VHF/UHF</span>
      <span class="s9-bgn-legend-item" data-tone="gold"><i aria-hidden="true"></i>HF</span>
      <span class="s9-bgn-legend-note">颜色只标频段覆盖，不表示功率、等级或性能。</span>
    </div>
    <div class="s9-bgn-foot">${F.note('4 类 × 3 字段逐字照录 ham_web_core::beginner::RIG_TYPES；机型剪影、频段覆盖条与图例是呈现派生，不标价格、增益、等级或实际功率；原文没有写明的字段不补。')}</div>
  `, { className: 's9-bgn-rig-panel', attrs: `aria-labelledby="bgn-rigs-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.rigs, `${C.rigs} 类机型 · ${C.bands} 种频段组合 · 类型 / 频段 / 说明`) })}`;

  /* ---------- 03 首次通联要点 ---------- */
  const qso = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bgn-qso-h">首次通联要点：呼叫、回应、收束与守听纪律</h3>
    <p class="s9-bgn-intro-p">前三条是同一次呼叫的三拍：呼叫、回应、收束；第四条是发射前的守听纪律。TX / RX 与「呼叫 / 回应 / 收束」是读法标注，原文仍是每条整句。</p>
    <div class="s9-bgn-qso">
      <ol class="s9-bgn-qso-main">${S9.BGN_TIPS.slice(0, 3).map(S9.bgnQsoRow).join('')}</ol>
      <div class="s9-bgn-qso-guard" data-tone="green" role="note" aria-label="守听纪律：不确定时宁可先听，不要贸然发射干扰他人">
        <div class="s9-bgn-qso-guard-head"><span class="s9-mono">HOLD / RX</span><span class="s9-mono">BEFORE TX</span></div>
        <p>${escText(guard.text)}</p>
      </div>
      <aside class="s9-bgn-qso-side" aria-label="首次通联摘词">
        <div class="s9-bgn-qso-side-head"><span class="s9-mono">QSO CRIB · 摘词</span><span class="s9-mono">FROM TEXT</span></div>
        <div class="s9-bgn-qso-big"><b class="s9-mono">59 / 599</b><span>信号报告示例</span></div>
        <div class="s9-bgn-qso-close"><b class="s9-mono">73</b><span>祝好</span></div>
        <p class="s9-bgn-qso-side-note">只摘原文出现过的词；不补频率、功率、呼号或通联流程。</p>
        <div class="s9-bgn-qso-side-foot s9-mono">SOURCE · FIRST_QSO_TIPS · 4</div>
      </aside>
    </div>
    <div class="s9-bgn-foot">${F.note('4 条要点逐字照录 ham_web_core::beginner::FIRST_QSO_TIPS；TX / RX、三拍标题与 59 / 599、73 摘词是呈现派生，原文整句仍在每条里。本页不提供计时器、发射按钮、录音或示例音频。')}</div>
  `, { className: 's9-bgn-qso-panel', attrs: `aria-labelledby="bgn-qso-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.qso, `${C.tips} 条 · 原序 · TX 三拍 + RX 守听`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bgn-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-bgn-after-body">
      ${S9.bgnAfterCell('01', '题库驱动 · 可为空', C.quiz, '题', '自测', `<p class="s9-note">按 /beginner → 法规 从本地题库抽 3 题；作答即判分，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>`, 'accent')}
      ${S9.bgnAfterCell('02', '静态登记', C.related, '条', '相关主题', `<div class="s9-bgn-after-topics">${S9.BGN_RELATED.map(x => F.tag(escText(x.label))).join('')}</div><p class="s9-note">三条相关主题由 core::related::RELATED 登记：执照申办 / 考试速查 / 通联实务。跳转后离开本页，本板只标位置与顺序。</p>`, 'blue')}
      ${S9.bgnAfterCell('03', '未挂载', '—', '无', '溯源', '<p class="s9-note">BeginnerPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>', 'violet')}
    </div>
    <div class="s9-bgn-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-bgn-after', attrs: `aria-labelledby="bgn-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 步路线图', '6 条标题 + 说明逐字显示；顺序固定', '单测钉住'],
    ['4 类机型', '4 条 × 3 字段：类型 / 频段 / 说明', '原文照录'],
    ['28 段原文', '6 × 2 + 4 × 3 + 4 = 28；27 个唯一字符串', '原文照录'],
    ['3 种频段组合', 'VHF/UHF · HF/VHF/UHF · HF', '派生'],
    ['24 组译键', 'en / es 各 24 条；缺译回退中文', '译文层'],
    ['14 条站内搜索', '6 步 + 4 类 + 4 条要点', '外壳能力'],
    ['页尾自测', '/beginner → 法规，3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
    ['交互', '无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出', '只读'],
    ['窄屏', '轨道、机型架与通话序列单列；长句换行，不横向滚', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：6 步、4 类机型与 4 条要点是编译期常量，页面不发请求。只有页尾自测可能因题库候选取不到 3 题而不出现。', { tone: 'info' })}
      <div class="s9-bgn-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；相关主题已登记，稳定为 3 条。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-bgn-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-bgn-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-bgn-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-bgn-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 340–380px 启动卡；4 项读数一行；01 轨道整宽；02 四列机型架；03 左三拍 + 右摘词卡，守听锁通栏；04 页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，启动卡整宽且 ≤ 460px；读数 4 格；02 两列；03 摘词卡移到通话序列下方；04 ≥901 三格、≤900 单列。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 轨道单列；02 单列；03 三拍与守听锁单列；04 页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 6 步、4 类机型与 4 条要点；剪影与频段条按容器缩放，长句换行不截断，不横向滚。')}
    </div>
    <div class="s9-bgn-layouts-foot">${F.note('本页无输入、判分、筛选、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-bgn-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-bgn-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json / knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('路线图条目'), `${C.steps} 条 × 2 字段：标题 / 说明（逐字）`, 'ham_web_core::beginner::BEGINNER_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('设备类型'), `${C.rigs} 条 × 3 字段：类型 / 频段 / 说明（逐字）`, 'ham_web_core::beginner::RIG_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('首次通联要点'), `${C.tips} 条（逐字）`, 'ham_web_core::beginner::FIRST_QSO_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '入门路线图 / 设备类型 / 首次通联要点', 'knowledge.json：beginner-roadmap / equipment-type / first-contact-notes', F.badge('界面词典', 'accent')],
          [F.mono('页面读数'), `${C.steps} 步 / ${C.rigs} 类 / ${C.bands} 种频段组合 / ${C.tips} 条要点`, '设计板派生 · 真实集合长度与唯一频段', F.badge('派生')],
          [F.mono('阶段码与分组'), 'EXAM / LICENCE / RIG / LISTEN / QSO / LOG；准备 01–02 / 上线 03–05 / 留痕 06', '本页读法标注 · 不改写标题', F.badge('呈现派生')],
          [F.mono('机型剪影与频段条'), 'HT / MOBILE / BASE / HF；VHF / UHF / HF 三格', '按类型与频段字段派生 · 不标价格 / 功率 / 等级', F.badge('呈现派生')],
          [F.mono('通话序列与摘词'), 'TX 三拍 + RX 守听；59 / 599、73 / 祝好从原文摘词', '按 FIRST_QSO_TIPS 派生 · 原文整句仍在', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/beginner → 法规，抽 3 题（可为空）', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${C.related} 条：执照申办 · 考试速查 · 通联实务`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('溯源'), '无', 'BeginnerPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), `${C.search} 条：6 步 + 4 类 + 4 条要点`, 'core::search::pairs / triples / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `标题 / 副标题 / 区块标题走 t()；${C.translated} 组键经 kt_tracked 挂知识库词典`, 'data/knowledge-i18n/{en,es}/beginner.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（beginner_data_populated 断言：≥ 5 / ≥ 3 / 非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '执照 /license；考试速查 /reference；通联实务 /operating；设备评测 /gear', '本页不引用日志、进度或器材读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.fields} 段 = ${C.steps} × 2 + ${C.rigs} × 3 + ${C.tips}；${C.unique} 个唯一字符串（VHF/UHF 出现两次、HF/VHF/UHF 与 HF 各一次）。阶段码、分组、剪影、频段条、TX / RX 与摘词都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-bgn-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 第一张卡的前几行', '页头 + **六阶段启动卡** + 4 项读数 + 三步读法；先看到整条路线'],
    ['结构', '入门路线图 / 设备类型 / 首次通联要点三张同权卡', '**01 路线轨道 → 02 机型架 → 03 通话脚本 → 04 页尾**'],
    ['路线图', '6 行「标题 + 说明」平铺', '**六阶段轨道**：阶段码、圆点、关联标注；准备 / 上线 / 留痕三段读法'],
    ['设备类型', '三列表格，手机 560px 横向滚动', '**四张机型卡**：类型 / 频段 / 说明 + 剪影 + VHF/UHF/HF 覆盖条；单列换行'],
    ['首次通联', '4 条圆点列表，四条同权', '**三拍通话 + 守听锁**：TX 呼叫 / 回应 / 收束，RX 守听纪律通栏'],
    ['摘词', '数字与结束语埋在句子里', '**59 / 599、73 / 祝好**摘词卡；只摘原文出现过的词'],
    ['页尾', '自测与相关主题直接接在正文后', '**04 页尾三格**：自测 3 / 相关 3 / 溯源缺席，位置与行为不变'],
    ['手机', '表格卡内横向滚动；长页滚过表格才见自测', '轨道 / 机型 / 通话全部单列；长句换行，不横向滚；原文不截断'],
    ['能力', '3 张静态卡 + 外壳自测 / 相关', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 进度 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-bgn-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-beginner-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-bgn-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 9 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-bgn-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 启动卡 + 读法）→ 4 项读数 → 01 路线轨道 → 02 机型架 → 03 通话脚本 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.steps} 步 × 2 + ${C.rigs} 类 × 3 + ${C.tips} 条要点；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 进度 / 存储。`],
          ['相邻页面', '/license 执照申办；/reference 考试速查；/operating 通联实务；/gear 设备评测与选购；/learning-path 学习路径。本页只做入门速查。'],
          ['覆盖路由', '/beginner · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-bgn-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ONBOARDING', 'advanced 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-bgn-page">
    ${head}
    ${readout}
    ${rail}
    ${rigs}
    ${qso}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
