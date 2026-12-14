/* S9 CONSOLE · s9/src/pages/pg_emcomm.js · 应急通信 EmComm（/emcomm）页面级板
   功能基线：crates/app/src/pages/emcomm.rs（KnowledgePage 的三个静态区块）
   + crates/core/src/emcomm.rs::{EMCOMM_CONCEPTS 6 对, EMCOMM_FREQS 4 对, EMCOMM_TIPS 5 条}
   + 路由外壳追加的「自测 3 题」（/emcomm → 操作）与「相关主题」3 条。
   版面：页头（身份 + 值班台卡）→ 01 组织与概念 → 02 现场节点与报文
        → 03 应急频率 → 04 值班五律 → 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   6 概念 + 4 条频率 + 5 条要点共 25 段原文逐字照录（ARES / RACES / EmComm / NTS / LSB 不译）；
   组织牌、节点牌、NTS 报头八段、波段分组与五律标签都是呈现派生：
   字段只从原文括注与句子中拆出，不新增组织、频点、模式或操作步骤。
   设计板不读题库、不写 URL / 存储、不发请求；页尾块由 main_content.rs 追加，本板只标位置。
   真实口径、实测与差异见 docs/design/modern/s9-emcomm-page-redesign.md。 */

/* crates/core/src/emcomm.rs::EMCOMM_CONCEPTS（6 条，源顺序照录）。
   这里只把前 3 条组织 / 概念抽成组织牌；scope 与 en 只从原文取词。 */
S9.EW_ORGS = [
  {
    key: 'ares',
    no: '01',
    term: 'ARES',
    en: 'AMATEUR RADIO EMERGENCY SERVICE',
    scope: '美国 · 应急服务',
    tone: 'accent',
    text: 'Amateur Radio Emergency Service，美国业余无线电应急服务组织。',
  },
  {
    key: 'races',
    no: '02',
    term: 'RACES',
    en: 'RADIO AMATEUR CIVIL EMERGENCY SERVICE',
    scope: '美国 · 民间应急',
    tone: 'blue',
    text: 'Radio Amateur Civil Emergency Service，美国业余无线电民间应急服务。',
  },
  {
    key: 'emcomm',
    no: '03',
    term: 'EmComm',
    en: 'EMERGENCY COMMUNICATIONS',
    scope: '通用术语',
    tone: 'gold',
    text: 'Emergency Communications，泛指利用业余无线电在灾害中提供通信保障。',
  },
];

/* 现场两类节点（EMCOMM_CONCEPTS 第 5、6 条，源顺序照录）。
   keys 只从原文摘词：灾害现场 ↔ 指挥中心、电池供电、便携架设、大范围覆盖、现场指挥关键。 */
S9.EW_NODES = [
  {
    key: 'station',
    term: '应急台站',
    en: 'EMERGENCY STATION',
    tone: 'accent',
    text: '灾害现场与指挥中心之间的通信节点，通常电池供电、便携架设。',
    keys: ['灾害现场 ↔ 指挥中心', '电池供电', '便携架设'],
  },
  {
    key: 'repeater',
    term: '中继保障',
    en: 'REPEATER SUPPORT',
    tone: 'blue',
    text: '应急中继台提供大范围覆盖，是现场指挥的关键。',
    keys: ['大范围覆盖', '现场指挥关键'],
  },
];

/* EMCOMM_CONCEPTS 第 4 条（源顺序照录）。
   fields 只从原文括注里拆出（序号 / 优先级 / 处理指示 / 发起台 / 校验 / 地点 / 时间 / 日期）；
   tail 是括注后的「收件人地址、正文、署名」。不新增报头字段。 */
S9.EW_NTS = {
  key: 'nts',
  term: 'NTS 报文 Radiogram',
  en: 'NTS RADIOGRAM',
  text: '北美国家交通系统的标准报文格式：报头（序号 / 优先级 / 处理指示 / 发起台 / 校验 / 地点 / 时间 / 日期）、收件人地址、正文、署名，用于结构化转发应急信息。',
  fields: ['序号', '优先级', '处理指示', '发起台', '校验', '地点', '时间', '日期'],
  tail: ['收件人地址', '正文', '署名'],
};

/* crates/core/src/emcomm.rs::EMCOMM_FREQS（4 条，源顺序照录）。
   band / use / mode 只从原文取词：VHF / UHF / HF、应急呼叫常用 / 应急通信常用、LSB；
   7.050 / 7.060 共用一条原文，所以是 4 条频率、5 个频值。 */
S9.EW_FREQS = [
  { key: 'vhf', band: 'VHF', value: '145.000', unit: 'MHz', use: '应急呼叫常用' },
  { key: 'uhf', band: 'UHF', value: '435.000', unit: 'MHz', use: '应急呼叫常用' },
  { key: 'hf-7', band: 'HF', value: '7.050 / 7.060', unit: 'MHz', use: '应急通信常用', mode: 'LSB', long: true },
  { key: 'hf-3', band: 'HF', value: '3.760', unit: 'MHz', use: '应急通信常用', mode: 'LSB' },
];

/* 波段分组是呈现派生：顺序按原文 VHF → UHF → HF，不表示频率高低或优先级。 */
S9.EW_BANDS = ['VHF', 'UHF', 'HF'].map((band) => {
  const items = S9.EW_FREQS.filter((f) => f.band === band);
  return {
    band,
    items,
    use: band === 'HF' ? '应急通信常用 · LSB' : '应急呼叫常用',
    count: items.length,
  };
});

/* crates/core/src/emcomm.rs::EMCOMM_TIPS（5 条，源顺序照录）。
   tag / en 只从正文摘词，不新增第 6 条，也不表示先后步骤。 */
S9.EW_RULES = [
  {
    key: 'command',
    no: '01',
    tag: '总则',
    en: 'COMMAND',
    text: '应急通信必须服从统一指挥，先听后发，避免占用与干扰。',
    lead: true,
  },
  {
    key: 'priority',
    no: '02',
    tag: '优先级',
    en: 'PRIORITY',
    text: '优先保障生命财产安全相关的信息传递，用语简明准确。',
  },
  {
    key: 'power',
    no: '03',
    tag: '电源',
    en: 'POWER',
    text: '准备独立于市电的电源：电池、发电机、太阳能。',
  },
  {
    key: 'drill',
    no: '04',
    tag: '演练',
    en: 'DRILL',
    text: '平时多参加应急演练，熟悉预案与频点。',
  },
  {
    key: 'log',
    no: '05',
    tag: '日志',
    en: 'LOG',
    text: '记录完整通信日志，重要信息复诵确认。',
  },
];

/* core::related::RELATED['/emcomm'] 的三条目标（顺序即外壳展示顺序）。 */
S9.EW_RELATED = [
  { name: 'SOTA / POTA', route: '/portable' },
  { name: '射频安全', route: '/safety' },
  { name: 'QRP 低功率', route: '/qrp' },
];

S9.EW_COUNT = {
  orgs: S9.EW_ORGS.length,
  nodes: S9.EW_NODES.length,
  nts: 1,
  concepts: S9.EW_ORGS.length + S9.EW_NODES.length + 1,
  freqs: S9.EW_FREQS.length,
  bands: S9.EW_BANDS.length,
  rules: S9.EW_RULES.length,
  related: S9.EW_RELATED.length,
  quiz: 3,
  search: S9.EW_ORGS.length + S9.EW_NODES.length + 1 + S9.EW_FREQS.length + S9.EW_RULES.length,
  segments: (S9.EW_ORGS.length + S9.EW_NODES.length + 1) * 2 + S9.EW_FREQS.length * 2 + S9.EW_RULES.length,
  trans: 17,
  freqValues: 5,
};

/* 六枚字形只表达「组织 / 节点 / 报文」的物件形态，不表示隶属、覆盖或距离。 */
S9.ewGlyph = (kind) => {
  if (kind === 'ares') {
    return `<svg class="s9-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <path d="M15 3l9 3v7c0 5-4 7.5-9 9-5-1.5-9-4-9-9V6z" stroke="currentColor" stroke-width="1.3"></path>
      <path d="M11 10a6 6 0 0 0 0 5M15 8a8 8 0 0 0 0 9M19 10a6 6 0 0 1 0 5" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  if (kind === 'races') {
    return `<svg class="s9-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="22" height="14" rx="2" stroke="currentColor" stroke-width="1.3"></rect>
      <circle cx="10" cy="12" r="2.2" stroke="currentColor"></circle>
      <path d="M7 17c1.3-2.2 6.7-2.2 8 0" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M18 11h5M18 14h5M18 17h3" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  if (kind === 'emcomm') {
    return `<svg class="s9-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <path d="M15 22V8" stroke="currentColor" stroke-width="1.4"></path>
      <path d="M11 22h8" stroke="currentColor" stroke-opacity=".45"></path>
      <circle cx="15" cy="5" r="2" fill="currentColor"></circle>
      <path d="M9 9a8 8 0 0 0 0 8M21 9a8 8 0 0 1 0 8" stroke="currentColor" stroke-opacity=".6"></path>
      <path d="M6 6a13 13 0 0 0 0 14M24 6a13 13 0 0 1 0 14" stroke="currentColor" stroke-opacity=".35"></path>
    </svg>`;
  }
  if (kind === 'station') {
    return `<svg class="s9-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="18" height="11" rx="1.5" stroke="currentColor" stroke-width="1.3"></rect>
      <path d="M22 11h2v5h-2" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M8 11h6v4H8z" stroke="currentColor"></path>
      <path d="M17 11h3M17 14h3" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M15 8V3M12 3h6" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M8 22h12" stroke="currentColor" stroke-opacity=".3"></path>
    </svg>`;
  }
  if (kind === 'repeater') {
    return `<svg class="s9-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <path d="M15 22V9" stroke="currentColor" stroke-width="1.4"></path>
      <path d="M10 22h10" stroke="currentColor" stroke-opacity=".45"></path>
      <circle cx="15" cy="7" r="1.8" fill="currentColor"></circle>
      <path d="M8 9a8 8 0 0 0 0 8M22 9a8 8 0 0 1 0 8" stroke="currentColor" stroke-opacity=".6"></path>
      <path d="M5 6a13 13 0 0 0 0 14M25 6a13 13 0 0 1 0 14" stroke="currentColor" stroke-opacity=".35"></path>
    </svg>`;
  }
  return `<svg class="s9-ew-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
    <rect x="4" y="4" width="22" height="16" rx="1.5" stroke="currentColor" stroke-width="1.3"></rect>
    <path d="M8 8h6M18 8h4M8 12h6M18 12h4M8 16h14" stroke="currentColor" stroke-opacity=".55"></path>
  </svg>`;
};

S9.ewOrgCard = (o) => `<article class="s9-ew-org" data-key="${o.key}" data-tone="${o.tone}" role="listitem">
  <div class="s9-ew-org-top">
    <span class="s9-ew-org-no s9-mono">${escText(o.no)}</span>
    <span class="s9-ew-org-scope">${escText(o.scope)}</span>
  </div>
  <div class="s9-ew-org-id">
    <span class="s9-ew-org-glyph">${S9.ewGlyph(o.key)}</span>
    <div class="s9-ew-org-name">
      <span class="s9-ew-org-en s9-mono">${escText(o.en)}</span>
      <h4>${escText(o.term)}</h4>
    </div>
  </div>
  <p>${escText(o.text)}</p>
</article>`;

S9.ewNodeCard = (n) => `<article class="s9-ew-node" data-key="${n.key}" data-tone="${n.tone}">
  <div class="s9-ew-node-head">
    <span class="s9-ew-node-glyph">${S9.ewGlyph(n.key)}</span>
    <div class="s9-ew-node-name">
      <span class="s9-ew-node-en s9-mono">${escText(n.en)}</span>
      <h4>${escText(n.term)}</h4>
    </div>
  </div>
  <p>${escText(n.text)}</p>
  <div class="s9-ew-keys">${n.keys.map((k) => `<span class="s9-ew-key">${escText(k)}</span>`).join('')}</div>
</article>`;

S9.ewFreqPlate = (f) => `<article class="s9-ew-plate" data-key="${f.key}" role="listitem">
  <span class="s9-ew-plate-use">${escText(f.use)}</span>
  <div class="s9-ew-plate-val"${f.long ? ' data-long="1"' : ''}>
    <b class="s9-mono">${escText(f.value)}</b>
    <i class="s9-mono">${escText(f.unit)}</i>
  </div>
  <div class="s9-ew-plate-foot">
    <span class="s9-ew-plate-band s9-mono">${escText(f.band)}</span>
    ${f.mode ? `<span class="s9-ew-plate-mode s9-mono">${escText(f.mode)}</span>` : ''}
  </div>
</article>`;

S9.ewRuleCard = (r) => `<article class="s9-ew-rule" data-key="${r.key}">
  <div class="s9-ew-rule-top">
    <span class="s9-ew-rule-no s9-mono">${escText(r.no)}</span>
    <span class="s9-ew-rule-tag">${escText(r.tag)}</span>
    <span class="s9-ew-rule-en s9-mono">${escText(r.en)}</span>
  </div>
  <p>${escText(r.text)}</p>
</article>`;

S9.B.pg_emcomm = () => {
  const C = S9.EW_COUNT;
  const contract = S9.routeDataContract('/emcomm', 'operating');
  const leadRule = S9.EW_RULES.find((r) => r.lead) || S9.EW_RULES[0];
  const restRules = S9.EW_RULES.filter((r) => r !== leadRule);

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-ew-head" ${S9.attrI(1)}>
    <div class="s9-ew-head-main">
      <span class="s9-ew-kicker s9-mono">REFERENCE / EMERGENCY COMMS</span>
      <div class="s9-ew-title-row">
        <h2 class="s9-h s9-ew-title">应急通信 EmComm</h2>
        <span class="s9-ew-title-mod s9-mono">应急 / EMCOMM</span>
        <span class="s9-ew-count s9-mono">${C.concepts} 个概念 · ${C.freqs} 条频率 · ${C.rules} 条纪律</span>
      </div>
      <p class="s9-ew-sub">ARES 业余应急服务 · RACES 业余民防 · 应急频率</p>
      <p class="s9-ew-scope">本页只收组织与概念、现场节点、应急频率和操作要点；报文格式细节归 <a href="#/pg_radiogram" data-act="go" data-board="pg_radiogram">NTS 报文</a>，便携架设归 <a href="#/pg_portable" data-act="go" data-board="pg_portable">SOTA / POTA</a>。</p>
      <div class="s9-ew-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
    </div>
    <div class="s9-ew-head-side">
      <div class="s9-ew-crest" role="group" aria-label="应急通信值班台卡：先听后发">
        <div class="s9-ew-crest-hazard" aria-hidden="true"></div>
        <div class="s9-ew-crest-head"><span>WATCH DESK / 值班台</span><span class="s9-mono">REFERENCE</span></div>
        <div class="s9-ew-crest-main">
          <b>先听后发</b>
          <i class="s9-mono">LISTEN FIRST</i>
        </div>
        <ul class="s9-ew-crest-list">
          <li><b class="s9-mono">${C.orgs}</b><span>条组织与概念</span></li>
          <li><b class="s9-mono">${C.bands}</b><span>个波段 · ${C.freqs} 条频率</span></li>
          <li><b class="s9-mono">${C.rules}</b><span>条值班纪律</span></li>
        </ul>
        <p class="s9-ew-crest-note">总则摘自操作要点第 1 条 · 只读速查</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 组织与概念 ---------- */
  const orgsPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ew-orgs-h">组织与概念：ARES、RACES 与 EmComm</h3>
    <p class="s9-ew-lead">ARES / RACES 是美国的两个组织，EmComm 是这类通信保障的统称。三条并列，不表示隶属关系。</p>
    <div class="s9-ew-org-list" role="list" aria-label="三条组织与概念">${S9.EW_ORGS.map(S9.ewOrgCard).join('')}</div>
    <div class="s9-ew-foot">${F.note('三条按 core 源顺序；右侧「美国 · 应急服务」「美国 · 民间应急」「通用术语」三枚标签只从原文摘词，不表示组织规模、层级或隶属。')}</div>
  `, { className: 's9-ew-orgs', attrs: `aria-labelledby="ew-orgs-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 组织与概念 / WHO IS WHO', `${C.orgs} 条 · 两家美国组织 + 一个通用术语`) })}`;

  /* ---------- 02 现场节点与报文 ---------- */
  const fieldPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ew-field-h">现场节点与报文：应急台站、中继保障与 NTS 报文</h3>
    <p class="s9-ew-lead">现场靠台站与中继，结构化转发靠报文。三条是原文里的三种角色，不表示拓扑、距离或操作步骤。</p>
    <div class="s9-ew-nodes">${S9.EW_NODES.map(S9.ewNodeCard).join('')}</div>
    <article class="s9-ew-nts">
      <div class="s9-ew-nts-main">
        <div class="s9-ew-nts-head">
          <span class="s9-ew-node-glyph">${S9.ewGlyph('nts')}</span>
          <div class="s9-ew-nts-name">
            <span class="s9-ew-node-en s9-mono">${escText(S9.EW_NTS.en)}</span>
            <h4>${escText(S9.EW_NTS.term)}</h4>
          </div>
        </div>
        <p>${escText(S9.EW_NTS.text)}</p>
        <a class="s9-ew-link" href="#/pg_radiogram" data-act="go" data-board="pg_radiogram">报文格式与读法 ${F.iconSvg('arrow', { className: 's9-ico-inline' })}</a>
        <div class="s9-ew-nts-path" aria-label="报文顺序（原文摘录）">
          <b>顺序</b>
          <span>报头</span><i aria-hidden="true">→</i>
          <span>收件人地址</span><i aria-hidden="true">→</i>
          <span>正文</span><i aria-hidden="true">→</i>
          <span>署名</span>
        </div>
      </div>
      <div class="s9-ew-sheet" role="group" aria-label="NTS 报头八段与报文尾部（原文摘录）">
        <div class="s9-ew-sheet-head"><span>报头 / PREAMBLE</span><span class="s9-mono">8 段</span></div>
        <ol class="s9-ew-sheet-fields">
          ${S9.EW_NTS.fields.map((f, i) => `<li><span class="s9-mono">${String(i + 1).padStart(2, '0')}</span>${escText(f)}</li>`).join('')}
        </ol>
        <div class="s9-ew-sheet-tail">
          ${S9.EW_NTS.tail.map((t) => `<span>${escText(t)}</span>`).join('')}
        </div>
        <p class="s9-ew-sheet-note">八段只从原文括注拆出，不新增报头字段。</p>
      </div>
    </article>
    <div class="s9-ew-foot">${F.note('台站与中继的摘词（灾害现场 ↔ 指挥中心、电池供电、便携架设、大范围覆盖、现场指挥关键）只从原文取词；NTS 的八段报头 + 地址 / 正文 / 署名也只拆自第 4 条原文，格式细节与生成器不搬进本页。')}</div>
  `, { className: 's9-ew-field', attrs: `aria-labelledby="ew-field-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 现场节点与报文 / FIELD & TRAFFIC', `${C.nodes} 个节点 + ${C.nts} 种报文 · 原文角色`) })}`;

  /* ---------- 03 应急频率 ---------- */
  const freqPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ew-freq-h">应急频率：VHF、UHF 与 HF 的常用频点</h3>
    <div class="s9-ew-caveat" role="note">
      ${F.iconSvg('alert', { className: 's9-ew-caveat-ico' })}
      <div class="s9-ew-caveat-text">
        <b>具体以主管部门公布为准</b>
        <span>原文四条都带这句限定；下面是常用频点摘录，不是完整波段规划。</span>
      </div>
      <a class="s9-ew-caveat-link" href="#/pg_bandplan" data-act="go" data-board="pg_bandplan">波段规划 ${F.iconSvg('arrow', { className: 's9-ico-inline' })}</a>
    </div>
    <div class="s9-ew-bands">
      ${S9.EW_BANDS.map((b) => `<section class="s9-ew-band" data-band="${b.band}" aria-label="${b.band} 频点">
        <div class="s9-ew-band-head">
          <b class="s9-ew-band-id s9-mono">${b.band}</b>
          <span class="s9-ew-band-use">${escText(b.use)}</span>
          <i class="s9-ew-band-count s9-mono">${b.count} 条</i>
        </div>
        <div class="s9-ew-plates" role="list" aria-label="${b.band} 频点清单">
          ${b.items.map(S9.ewFreqPlate).join('')}
        </div>
      </section>`).join('')}
    </div>
    <div class="s9-ew-foot">${F.note(`VHF / UHF 原文只写「应急呼叫常用」，未给模式；HF 原文写明 LSB。7.050 / 7.060 共用一条原文，所以是 ${C.freqs} 条频率、${C.freqValues} 个频值；原文给的是常用频点，具体以主管部门公布为准，完整划分归 /bandplan。`)}</div>
  `, { className: 's9-ew-freq', attrs: `aria-labelledby="ew-freq-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 应急频率 / FREQUENCY BOARD', `${C.freqs} 条 · ${C.bands} 个波段 · 中国口径`) })}`;

  /* ---------- 04 值班五律 ---------- */
  const rulesPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ew-rules-h">值班五律：统一指挥、生命财产优先、独立电源、演练与日志</h3>
    <div class="s9-ew-rule-lead">
      <div class="s9-ew-rule-lead-main">
        <div class="s9-ew-rule-top">
          <span class="s9-ew-rule-no s9-mono">${escText(leadRule.no)}</span>
          <span class="s9-ew-rule-tag">${escText(leadRule.tag)}</span>
          <span class="s9-ew-rule-en s9-mono">${escText(leadRule.en)}</span>
        </div>
        <h4 class="s9-ew-rule-title">统一指挥，先听后发</h4>
        <p>${escText(leadRule.text)}</p>
      </div>
      <div class="s9-ew-stamp" aria-hidden="true">
        <b>先听</b>
        <b>后发</b>
        <i class="s9-mono">LISTEN FIRST</i>
      </div>
    </div>
    <div class="s9-ew-rule-grid">${restRules.map(S9.ewRuleCard).join('')}</div>
    <div class="s9-ew-foot">${F.note('五条按 core 源顺序；第 1 条是同时提到「统一指挥」与「先听后发」的总则，02–05 平行，不表示执行步骤，也不表示现场优先级排序。')}</div>
  `, { className: 's9-ew-rules', attrs: `aria-labelledby="ew-rules-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 值班五律 / WATCH RULES', `${C.rules} 条 · 首条总则 + 四条纪律`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-ew-after-body">
      <div class="s9-ew-after-cell">
        <div class="s9-ew-after-head">
          <span class="s9-ew-after-no s9-mono">01</span>
          <span class="s9-ew-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-ew-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /emcomm → 操作 从 A 类题库抽 3 题；即时判分 / 换一组。候选不足按实际条数，无候选时整块不出现。</p>
      </div>
      <div class="s9-ew-after-cell">
        <div class="s9-ew-after-head">
          <span class="s9-ew-after-no s9-mono">02</span>
          <span class="s9-ew-after-flag s9-mono">静态登记 · ${C.related} 条</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-ew-topics">${S9.EW_RELATED.map((t) => {
          const board = routeBoardId(t.route);
          return `<a class="s9-ew-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(t.name)}</a>`;
        }).join('')}</div>
        <p class="s9-note">三条由 core::related::RELATED 登记：SOTA / POTA、射频安全、QRP 低功率。</p>
      </div>
    </div>
    <div class="s9-ew-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源行，本板不补一条没有来源戳的「依据」。')}</div>
  `, { className: 's9-ew-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-ew-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ew-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ew-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ew-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 300px 值班卡；01 三张组织牌一行；02 两张节点牌 + NTS 通栏；03 VHF / UHF 两列 + HF 通栏（两条）；04 总则 + 2 × 2；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排、值班卡整宽；01 两列 + 末张通栏；02 节点两列、NTS 上下；03 两列（HF 通栏）；04 总则 + 2 × 2；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 / 02 / 04 单列；NTS 报头 2 × 4；03 三个波段纵排；页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-ew-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排、译文回退与页尾外壳块的可见性。')}</div>
  `, { className: 's9-ew-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ew-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '/emcomm · 标题「应急通信 EmComm」· 副标题「ARES 业余应急服务 · RACES 业余民防 · 应急频率」· 分组「通联 · 活动」· 签名 read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 对：术语 + 说明（逐字）`, 'ham_web_core::emcomm::EMCOMM_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('应急频率'), `${C.freqs} 对：频点 + 说明（逐字）`, 'ham_web_core::emcomm::EMCOMM_FREQS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${C.rules} 条：正文（逐字）`, 'ham_web_core::emcomm::EMCOMM_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('波段分组'), `${C.bands} 组：VHF / UHF / HF`, '设计板派生 · 只取原文波段词', F.badge('派生')],
          [F.mono('NTS 报头八段'), '序号 / 优先级 / 处理指示 / 发起台 / 校验 / 地点 / 时间 / 日期；地址 / 正文 / 署名', '设计板派生 · 只拆原文括注', F.badge('派生')],
          [F.mono('组织 / 责任标签'), '美国 · 应急服务 / 美国 · 民间应急 / 通用术语；五律标签', '设计板派生 · 只从原文摘词', F.badge('派生')],
          [F.mono('页尾自测'), '/emcomm → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'SOTA / POTA · 射频安全 · QRP 低功率 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（6 + 4 对 + 5 条）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.segments} 段正文经 kt_tracked 挂知识库词典（en / es）；ARES / RACES / EmComm 与 4 个频点名不译，NTS / LSB 缩写保留`, `data/knowledge-i18n/{en,es}/emcomm.json（${C.trans} 键）`, F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（emcomm_data_populated 断言：三组均非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不含报文生成、中继查询或频率规划；/radiogram、/repeater、/bandplan 各有专页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.concepts} 个概念名 + ${C.concepts} 段说明 + ${C.freqs} 个频点名 + ${C.freqs} 段说明 + ${C.rules} 条要点；${C.trans} 个译键不含不译的缩写与频点名，HF 两条共用一条说明。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块英文小标（WHO IS WHO / FIELD & TRAFFIC / FREQUENCY BOARD / WATCH RULES）是设计标注，不是产品译文。')}
  `, { className: 's9-ew-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ew-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 值班卡）→ 01 组织与概念 → 02 现场节点与报文 → 03 应急频率 → 04 值班五律 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.concepts} 概念 + ${C.freqs} 条频率 + ${C.rules} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/radiogram 报文格式与生成器；/portable 便携架设；/safety 射频安全；/bandplan 完整波段规划（本页只收原文 4 条频率）。'],
          ['覆盖路由', '/emcomm · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ew-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ew-page">
    ${head}
    ${orgsPanel}
    ${fieldPanel}
    ${freqPanel}
    ${rulesPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
