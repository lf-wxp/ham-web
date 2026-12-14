/* S9 CONSOLE · s9/src/pages/pg_operating.js · 通联实务（/operating）页面级板
   功能基线：crates/app/src/pages/operating/{operating_page,field_list,tip_list}.rs
   + crates/core/src/operating.rs（CONTACT_STEPS 4 对 / LOG_FIELDS 7 对 / QSL_FIELDS 4 对
     / REPEATER_TIPS 4 条 / GROUNDING_TIPS 4 条）
   + 路由外壳追加的「自测 3 题」（/operating → 操作）与「相关主题」3 条。
   版面：页头（工序单）→ 01 四拍流程 → 02 日志 + 03 QSL → 04 中继 + 05 接地 → 页尾位置
        → 版式 / 状态 / 数据契约 / 改版对照 / 族级参考。

   23 个条目共 38 段原文逐字照录，中文经知识库词典翻译（37 键；CQ 英文句原样保留）。
   工序单、CALL / REPLY / EXCHANGE / CLOSE、日志序号、QSL 卡面、上下行示意与安全短标签
   都是呈现派生，原文整句仍在各条里。设计板不读题库、不写 URL / 存储、不发请求；
   页尾块由 main_content.rs 追加，本板只标位置。
   真实口径、实测与差异见 docs/design/modern/s9-operating-page-redesign.md。 */

/* ---------- 01 通联流程：4 个步骤（步骤名 / 说明逐字照录 core） ----------
   no 与本板英文标签是呈现派生；tx 只决定第 1 条用发信屏呈现那句英文 CQ。 */

S9.OP_STEPS = [
  {
    no: '01',
    key: 'call',
    en: 'CALL',
    tone: 'blue',
    name: '发起呼叫',
    text: 'CQ CQ CQ, this is BG4XXX calling CQ and standing by.',
    tx: true,
  },
  {
    no: '02',
    key: 'reply',
    en: 'REPLY',
    tone: 'blue',
    name: '应答确认',
    text: '对方回应后，报双方呼号并给出信号报告（如 59）。',
  },
  {
    no: '03',
    key: 'exchange',
    en: 'EXCHANGE',
    tone: 'blue',
    name: '交换信息',
    text: '简短交换姓名、QTH 位置、设备等信息。',
  },
  {
    no: '04',
    key: 'close',
    en: 'CLOSE',
    tone: 'accent',
    name: '通联结束',
    text: '致 73，再次报双方呼号，结束并转入守听。',
  },
];

/* ---------- 02 通联日志：7 个字段（字段名 / 记录内容逐字照录 core） ---------- */

S9.OP_LOG = [
  { no: '01', name: '日期', text: '通联日期（建议用 UTC）' },
  { no: '02', name: '时间', text: '通联开始时间（UTC）' },
  { no: '03', name: '频率', text: '本次通联所用频率' },
  { no: '04', name: '模式', text: 'CW / SSB / FM / FT8 等' },
  { no: '05', name: '对方呼号', text: '通联对象呼号' },
  { no: '06', name: '信号报告', text: 'RST 或 RS 报告' },
  { no: '07', name: '备注', text: '对方 QTH、设备、姓名等' },
];

/* ---------- 03 QSL 卡片：4 个区块（区块名 / 说明逐字照录 core） ---------- */

S9.OP_QSL = [
  { mark: 'A', key: 'calls', name: '双方呼号', text: '本台呼号与对方呼号' },
  { mark: 'B', key: 'confirm', name: '确认内容', text: '日期、时间、频率、模式、信号报告' },
  { mark: 'C', key: 'info', name: '双方信息', text: '操作员姓名、QTH、设备' },
  { mark: 'D', key: 'sign', name: '签名', text: '操作员签名确认' },
];

/* ---------- 04 中继台：4 条要点（逐字照录 core） ----------
   short 是呈现短标签，全部从原文摘词：异频 / 亚音 / 先报呼号 / 频差。 */

S9.OP_REPEATER = [
  {
    no: '01',
    short: '异频',
    tone: 'accent',
    text: '中继台上下行异频：上行是你的发射频率，下行是收听频率，二者之差为频差。',
  },
  {
    no: '02',
    short: '亚音',
    tone: 'blue',
    text: '多数中继台发射时需加亚音（CTCSS），否则无法打开中继。',
  },
  {
    no: '03',
    short: '先报呼号',
    tone: 'green',
    text: '上台先报呼号，通联简短，留出间隔让其他台插入。',
  },
  {
    no: '04',
    short: '频差',
    tone: 'gold',
    text: 'VHF 频差通常 0.6 MHz，UHF 通常 5 MHz。',
  },
];

/* ---------- 05 接地与防雷：4 条要点（逐字照录 core） ----------
   name / tag 是呈现派生，短名从原文摘词；tone 只表风险语义。 */

S9.OP_GROUND = [
  { no: '01', name: '接地', tag: 'GROUND', tone: 'green', text: '电台、馈线与天线的良好接地是防雷与安全的基础。' },
  { no: '02', name: '避雷器', tag: 'ARRESTER', tone: 'blue', text: '馈线进入室内前应加装避雷器并就近接地。' },
  {
    no: '03',
    name: '雷电',
    tag: 'STORM',
    tone: 'red',
    text: '雷电天气应断开天线与电源，切勿操作电台。',
  },
  { no: '04', name: '电力线', tag: 'POWER LINE', tone: 'gold', text: '天线应远离架空电力线，防止触电与感应雷击。' },
];

/* ---------- 页头工序单：5 道工序的规模索引（呈现派生，不是新数据） ---------- */

S9.OP_RUN = [
  { no: '01', name: '通联流程', en: 'SEQUENCE', count: '4 拍' },
  { no: '02', name: '通联日志', en: 'LOGBOOK', count: '7 字段' },
  { no: '03', name: 'QSL 卡片', en: 'QSL CARD', count: '4 区块' },
  { no: '04', name: '中继台', en: 'REPEATER', count: '4 条' },
  { no: '05', name: '接地防雷', en: 'GROUNDING', count: '4 条' },
];

/* core::related::RELATED['/operating'] 的三条目标（顺序即外壳展示顺序）。 */
S9.OP_RELATED = [
  { name: 'CW 操作', route: '/cw-operating' },
  { name: 'RST 信号报告', route: '/rst' },
  { name: '简语', route: '/q-code' },
];

/* 23 个条目 = 4 + 7 + 4 + 4 + 4；38 段原文 = 条目名 / 说明各一段；37 个译键（CQ 英文句除外）。 */
S9.OP_COUNT = {
  steps: S9.OP_STEPS.length,
  log: S9.OP_LOG.length,
  qsl: S9.OP_QSL.length,
  repeater: S9.OP_REPEATER.length,
  ground: S9.OP_GROUND.length,
  items: S9.OP_STEPS.length + S9.OP_LOG.length + S9.OP_QSL.length + S9.OP_REPEATER.length + S9.OP_GROUND.length,
  strings: S9.OP_STEPS.length * 2 + S9.OP_LOG.length * 2 + S9.OP_QSL.length * 2 + S9.OP_REPEATER.length + S9.OP_GROUND.length,
  trans: 37,
  search: S9.OP_STEPS.length + S9.OP_LOG.length + S9.OP_QSL.length + S9.OP_REPEATER.length + S9.OP_GROUND.length,
  quiz: 3,
  related: S9.OP_RELATED.length,
};

S9.OP_TEXT = {
  kicker: 'OPERATING / QSO RUN SHEET',
  title: '通联实务',
  en: 'QSO PRACTICE',
  sequence: '01 通联流程 / QSO SEQUENCE',
  logbook: '02 通联日志 / LOGBOOK',
  qsl: '03 QSL 卡片 / QSL CARD',
  repeater: '04 中继台 / REPEATER',
  grounding: '05 接地与防雷 / GROUNDING',
  after: '页尾 / AFTER',
};

/* ---------- 页头工序单 ---------- */

S9.opRunSheet = () => {
  const C = S9.OP_COUNT;
  return `<div class="s9-op-run" role="group" aria-label="通联实务工序单：5 道工序与规模">
    <div class="s9-op-run-head"><span>RUN SHEET / 5 工序</span><span class="s9-op-run-total">${C.strings} 段原文</span></div>
    <ol class="s9-op-run-list">
      ${S9.OP_RUN.map((r) => `<li class="s9-op-run-row">
        <span class="s9-op-run-no s9-mono" aria-hidden="true">${r.no}</span>
        <span class="s9-op-run-name">${r.name}</span>
        <span class="s9-op-run-en s9-mono">${r.en}</span>
        <span class="s9-op-run-count s9-mono">${r.count}</span>
      </li>`).join('')}
    </ol>
    <div class="s9-op-run-foot"><span>${C.quiz} 题自测</span><span>${C.related} 条相关</span><span>${C.trans} 个译键</span></div>
  </div>`;
};

/* ---------- 01 四拍 ---------- */

S9.opStep = (s) => `<li class="s9-op-step" data-tone="${s.tone}" id="op-step-${s.key}">
  <div class="s9-op-step-top">
    <span class="s9-op-step-no s9-mono" aria-hidden="true">${s.no}</span>
    <span class="s9-op-step-en s9-mono">${s.en}</span>
  </div>
  <h4 class="s9-op-step-name">${escText(s.name)}</h4>
  ${s.tx
    ? `<div class="s9-op-tx"><span class="s9-op-tx-label s9-mono">TX</span><p class="s9-op-tx-text s9-mono">${escText(s.text)}</p></div>`
    : `<p class="s9-op-step-text">${escText(s.text)}</p>`}
</li>`;

/* ---------- 02 日志字段 ---------- */

S9.opLogRow = (f) => `<li class="s9-op-log-row">
  <span class="s9-op-log-no s9-mono" aria-hidden="true">${f.no}</span>
  <h4 class="s9-op-log-name">${escText(f.name)}</h4>
  <p class="s9-op-log-text">${escText(f.text)}</p>
</li>`;

/* ---------- 03 QSL 卡面 ---------- */

S9.opQslCell = (f) => `<div class="s9-op-qslcell" data-key="${f.key}">
  <span class="s9-op-qslcell-mark s9-mono" aria-hidden="true">${f.mark}</span>
  <h4>${escText(f.name)}</h4>
  <p>${escText(f.text)}</p>
</div>`;

/* ---------- 04 中继：上下行示意 ----------
   只复述第 1 条（上行 / 下行 / 频差）与第 2 条（亚音 CTCSS）的关系；
   不标具体频率、不标亚音频率，也不画中继台的设备结构。 */

S9.opDuplexSvg = () => {
  const label = '中继台上下行示意：你的电台从上行把信号发射到中继台，中继台从下行把信号送回你的收听；上行是发射频率、下行是收听频率，二者之差为频差；多数中继台发射时需加亚音（CTCSS）。示意图不标具体频率。';
  return `<svg class="s9-op-svg" viewBox="0 0 320 190" role="img" aria-label="${label}">
    <rect class="s9-op-svg-box" x="8" y="52" width="84" height="76" rx="6"></rect>
    <rect class="s9-op-svg-box" x="228" y="52" width="84" height="76" rx="6"></rect>
    <text class="s9-op-svg-name" x="50" y="94" text-anchor="middle">你的电台</text>
    <text class="s9-op-svg-name" x="270" y="94" text-anchor="middle">中继台</text>
    <path class="s9-op-svg-up" d="M96 76H220M212 70l8 6-8 6" aria-hidden="true"></path>
    <path class="s9-op-svg-down" d="M224 108H100M108 102l-8 6 8 6" aria-hidden="true"></path>
    <text class="s9-op-svg-label" x="160" y="64" text-anchor="middle">上行 · 发射</text>
    <text class="s9-op-svg-label" x="160" y="126" text-anchor="middle">下行 · 收听</text>
    <path class="s9-op-svg-offset" d="M214 76V108M209 76h5M209 108h5" aria-hidden="true"></path>
    <text class="s9-op-svg-offset-label" x="204" y="96" text-anchor="end">频差</text>
    <rect class="s9-op-svg-tone" x="100" y="146" width="120" height="24" rx="12"></rect>
    <text class="s9-op-svg-tone-text" x="160" y="162" text-anchor="middle">亚音（CTCSS）</text>
  </svg>`;
};

/* ---------- 04 / 05 要点 ---------- */

S9.opRepeaterItem = (t) => `<li class="s9-op-rpt-item" data-tone="${t.tone}" id="op-rpt-${t.no}">
  <div class="s9-op-rpt-top">
    <span class="s9-op-rpt-no s9-mono" aria-hidden="true">${t.no}</span>
    <span class="s9-op-rpt-tag s9-mono">${escText(t.short)}</span>
  </div>
  <p>${escText(t.text)}</p>
</li>`;

S9.opGroundItem = (g) => `<li class="s9-op-gnd-item" data-tone="${g.tone}" id="op-gnd-${g.no}">
  <div class="s9-op-gnd-top">
    <span class="s9-op-gnd-no s9-mono" aria-hidden="true">${g.no}</span>
    <h4>${escText(g.name)}</h4>
    <span class="s9-op-gnd-tag s9-mono">${g.tag}</span>
  </div>
  <p>${escText(g.text)}</p>
</li>`;

/* ---------- 页面板 ---------- */

S9.B.pg_operating = () => {
  const C = S9.OP_COUNT;
  const contract = S9.routeDataContract('/operating', 'operating');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-op-head" ${S9.attrI(1)}>
    <div class="s9-op-head-main">
      <span class="s9-op-kicker s9-mono">${S9.OP_TEXT.kicker}</span>
      <div class="s9-op-title-row">
        <h2 class="s9-h s9-op-title">${S9.OP_TEXT.title}</h2>
        <span class="s9-op-title-en s9-mono">${S9.OP_TEXT.en}</span>
        <span class="s9-op-count s9-mono">${C.items} 条 · ${C.strings} 段原文 · 5 道工序</span>
      </div>
      <p class="s9-op-sub">通联流程 · 日志 · QSL · 中继台 · 接地防雷</p>
      <p class="s9-op-scope">把一次通联的五道工序放在同一张工序单上：先按四拍完成通联，再把这次通联写进日志、填进 QSL；中继台与接地防雷是上台前后都要守住的两条底线。${C.strings} 段原文逐字照录，只重排版面。</p>
      <div class="s9-op-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-op-bound"><span class="s9-mono">SCOPE</span>只读速查 · 不含呼号查询、日志录入、QSL 寄送或中继参数计算；页尾自测与相关主题由路由外壳追加。</p>
    </div>
    <div class="s9-op-head-side">${S9.opRunSheet()}</div>
  </div>`;

  /* ---------- 01 通联流程 ---------- */
  const sequence = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="op-seq-h">标准通联流程：发起呼叫、应答确认、交换信息、通联结束</h3>
    <p class="s9-op-lead">按一次通联的顺序读：先报呼号发起，再应答确认并给出信号报告，简短交换信息，最后致 73 转入守听。四拍按顺序读，步与步之间不标时长。</p>
    <ol class="s9-op-seq-list" aria-label="标准通联流程四拍">${S9.OP_STEPS.map(S9.opStep).join('')}</ol>
    <div class="s9-op-foot">${F.note('4 个步骤名与 4 段说明逐字来自 ham_web_core::operating::CONTACT_STEPS；CALL / REPLY / EXCHANGE / CLOSE 与 TX 标签是呈现派生，不表示时间或时长。')}</div>
  `, { className: 's9-op-seq', attrs: `aria-labelledby="op-seq-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.OP_TEXT.sequence, `${C.steps} 拍 · 一条完整通联 · 原文照录`) })}`;

  /* ---------- 02 通联日志 ---------- */
  const logbook = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="op-log-h">通联日志字段：日期、时间、频率、模式、对方呼号、信号报告、备注</h3>
    <p class="s9-op-lead">日志要能复盘这次通联：日期与时间按 UTC 记，模式写清 CW / SSB / FM / FT8，备注留给对方 QTH、设备与姓名。七个字段都在下面。</p>
    <div class="s9-op-sheet">
      <div class="s9-op-sheet-head"><span>QSO LOG</span><span>${C.log} FIELDS</span></div>
      <ol class="s9-op-log-list" aria-label="通联日志的七个字段">${S9.OP_LOG.map(S9.opLogRow).join('')}</ol>
    </div>
    <div class="s9-op-foot">${F.note('7 个字段名与 7 段说明逐字来自 ham_web_core::operating::LOG_FIELDS；01–07 序号与分格线是呈现派生，UTC 提示来自原文括注。')}</div>
  `, { className: 's9-op-log', attrs: `aria-labelledby="op-log-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.OP_TEXT.logbook, `${C.log} 个字段 · 字段表`) })}`;

  /* ---------- 03 QSL 卡片 ---------- */
  const qsl = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="op-qsl-h">QSL 卡片信息：双方呼号、确认内容、双方信息、签名</h3>
    <p class="s9-op-lead">QSL 卡是通联后的书面确认：卡面要能对上双方呼号，写清这次通联的日期、时间、频率、模式与信号报告，再留下双方信息与签名。</p>
    <div class="s9-op-qslcard">
      <div class="s9-op-qslcard-head">
        <span class="s9-op-qslcard-kicker s9-mono">QSL / CONTACT CONFIRMATION</span>
        <span class="s9-op-qslcard-stamp" aria-hidden="true"><b class="s9-mono">QSL</b><i></i></span>
      </div>
      <div class="s9-op-qslcard-grid">${S9.OP_QSL.map(S9.opQslCell).join('')}</div>
      <div class="s9-op-qslcard-foot"><span class="s9-op-qslcard-rule" aria-hidden="true"></span><span class="s9-mono">${C.qsl} BLOCKS</span></div>
    </div>
    <div class="s9-op-foot">${F.note('4 个区块名与 4 段说明逐字来自 ham_web_core::operating::QSL_FIELDS；卡面、邮票形与分格线是呈现派生，不填示例呼号、日期或信号报告。')}</div>
  `, { className: 's9-op-qsl', attrs: `aria-labelledby="op-qsl-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.OP_TEXT.qsl, `${C.qsl} 个区块 · 一张卡面`) })}`;

  /* ---------- 04 中继台 ---------- */
  const repeater = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="op-rpt-h">中继台使用要点：异频、亚音、秩序、频差</h3>
    <p class="s9-op-lead">中继台把上行与下行分开：你发射在上行，收听在下行，二者的差就是频差。多数中继还要亚音才开得开。</p>
    <div class="s9-op-rpt-body">
      <div class="s9-op-duplex">
        ${S9.opDuplexSvg()}
        <p class="s9-op-duplex-cap s9-mono">示意 · 不标具体频率与亚音值</p>
      </div>
      <ol class="s9-op-rpt-list" aria-label="中继台的四个使用要点">${S9.OP_REPEATER.map(S9.opRepeaterItem).join('')}</ol>
    </div>
    <div class="s9-op-foot">${F.note('4 条要点逐字来自 ham_web_core::operating::REPEATER_TIPS；上下行示意图只复述第 1 条与第 2 条的关系，短标签异频 / 亚音 / 先报呼号 / 频差从原文摘词。')}</div>
  `, { className: 's9-op-rpt', attrs: `aria-labelledby="op-rpt-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.OP_TEXT.repeater, `${C.repeater} 条 · 异频 · 亚音 · 秩序 · 频差`) })}`;

  /* ---------- 05 接地与防雷 ---------- */
  const grounding = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="op-gnd-h">接地与防雷：接地、避雷器、雷电、电力线</h3>
    <p class="s9-op-lead">四条合起来是接地、进线、雷电与电力线四道检查；雷电这条用红色标出，提醒它是停机条件，不是可选项。</p>
    <ol class="s9-op-gnd-list" aria-label="接地与防雷的四条要点">${S9.OP_GROUND.map(S9.opGroundItem).join('')}</ol>
    <div class="s9-op-foot">${F.note('4 条逐字来自 ham_web_core::operating::GROUNDING_TIPS；01–04 序号、短名与语气色是呈现派生，未改写原文，也未新增施工规范。')}</div>
  `, { className: 's9-op-gnd', attrs: `aria-labelledby="op-gnd-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.OP_TEXT.grounding, `${C.ground} 条 · 电台安全基线`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="op-after-h">页尾：自测 3 题、相关主题 3 条与本页没有溯源行</h3>
    <div class="s9-op-after-body">
      <div class="s9-op-after-cell">
        <div class="s9-op-after-top"><span class="s9-op-after-no s9-mono">01</span><span class="s9-op-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-op-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /operating → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-op-after-cell">
        <div class="s9-op-after-top"><span class="s9-op-after-no s9-mono">02</span><span class="s9-op-after-flag s9-mono">静态登记 · ${C.related} 条</span></div>
        <div class="s9-op-after-topics">${S9.OP_RELATED.map((topic) => {
    const board = routeBoardId(topic.route);
    return `<a class="s9-op-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(topic.name)}</a>`;
  }).join('')}</div>
        <h4>相关主题</h4>
        <p class="s9-note">3 条由 core::related::RELATED 登记：CW 操作 / RST 信号报告 / 简语；跳转后离开本页。</p>
      </div>
      <div class="s9-op-after-cell">
        <div class="s9-op-after-top"><span class="s9-op-after-no s9-mono">03</span><span class="s9-op-after-flag s9-mono">页面内</span></div>
        <h4>溯源</h4>
        <p class="s9-op-source">本页没有溯源行。</p>
        <p class="s9-note">OperatingPage 只挂 PageHeader / 五个卡片区块，未使用 ProvenanceNote；23 个条目为编译期常量。设计不补一条没有来源戳的「依据」。</p>
      </div>
    </div>
    <div class="s9-op-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-op-after', attrs: `aria-labelledby="op-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.OP_TEXT.after, '路由外壳 · 3 格') })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-op-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-op-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-op-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1200px', '页头左文右 348px 工序单；01 四拍一行；02 / 03 与 04 / 05 各成 7fr + 5fr 双栏；页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排、工序单整宽；01 2 × 2；02 / 03 与 04 / 05 纵排；中继示意在上、要点 2 × 2；页尾三格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 单列、日志单列、QSL 卡面 2 × 2；中继与接地单列；页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '同一信息结构与 38 段原文；QSL 卡面在 ≤ 480 收 1 列，长句换行不截断，页面无横向滚动。')}
    </div>
    <div class="s9-op-layouts-foot">${F.note('本页无输入、筛选、排序、详情、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排、译文回退与页尾外壳块的可见性。')}</div>
  `, { className: 's9-op-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['5 组主体', '每组的条目与说明逐字显示；不画骨架屏', '单测钉住'],
    ['01 流程', '4 拍按顺序显示；第 1 条用发信屏放英文 CQ 句', '原文照录'],
    ['02 日志', '7 个字段固定；序号 01–07 与分格线是派生', '呈现派生'],
    ['03 QSL', '4 个区块按卡面排；不填示例呼号 / 日期 / 报告', '呈现派生'],
    ['04 中继', '4 条要点 + 上下行示意；示意不标频率', '呈现派生'],
    ['05 接地', '4 条要点；雷电条红色标出，其余按语义色', '呈现派生'],
    ['页尾自测', '题库分类「操作」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 3 条：CW 操作 / RST 信号报告 / 简语', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；CQ 英文句不翻译', '译文层'],
    ['站内搜索', '23 条入索引，落到本页', '外壳能力'],
    ['窄屏', '页头、四拍、日志、卡面与要点单列；无横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求，无加载 / 错误态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
    <div class="s9-op-states-body">
      ${F.alert('本页没有加载 / 错误态：5 组条目都是编译期常量，页面不发请求。', { tone: 'info' })}
      <div class="s9-op-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    </div>
  `, { className: 's9-op-states', rawBody: true, head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-op-panel-body">
    <div class="s9-op-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('01 流程'), `${C.steps} 对：步骤名 + 说明（逐字）`, 'ham_web_core::operating::CONTACT_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('02 日志'), `${C.log} 对：字段名 + 记录内容（逐字）`, 'ham_web_core::operating::LOG_FIELDS', F.badge('静态数据', 'accent')],
          [F.mono('03 QSL'), `${C.qsl} 对：区块名 + 说明（逐字）`, 'ham_web_core::operating::QSL_FIELDS', F.badge('静态数据', 'accent')],
          [F.mono('04 中继'), `${C.repeater} 条要点（逐字）`, 'ham_web_core::operating::REPEATER_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('05 接地'), `${C.ground} 条要点（逐字）`, 'ham_web_core::operating::GROUNDING_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '标准通联流程 / 通联日志字段 / QSL 卡片信息 / 中继台使用要点 / 接地与防雷', 'knowledge.* · shell.grounding-lightning', F.badge('界面词典', 'accent')],
          [F.mono('呈现派生'), '工序单 · CALL / REPLY / EXCHANGE / CLOSE · 日志序号 · QSL 卡面 · 上下行示意 · 安全短名', '本页按原文重排，不新增数据字段', F.badge('派生')],
          [F.mono('页尾自测'), '/operating → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可空')],
          [F.mono('相关主题'), 'CW 操作 / RST 信号报告 / 简语 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（4 + 7 + 4 对 + 8 条要点）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.strings} 段正文经 kt_tracked 挂知识库词典（en / es）`, `data/knowledge-i18n/{en,es}/operating.json（${C.trans} 键）`, F.badge('译文层')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'OperatingPage', F.badge('无')],
          [F.mono('空态策略'), '5 组常量恒非空（测试断言）；只有外壳块可为空', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '页面不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '不含呼号查询、日志录入、QSL 寄送或中继参数计算；/callsign、/log、/qsl-card、/repeater 各有专页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = 4 个步骤名 + 4 段说明 + 7 个字段名 + 7 段记录内容 + 4 个 QSL 区块名 + 4 段说明 + 4 条中继 + 4 条接地；${C.trans} 个译键不含英文 CQ 句。工序单、四拍标签、日志序号、卡面与示意都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块标题的英文小标（QSO SEQUENCE / LOGBOOK / QSL CARD）是设计标注，不是产品译文。')}
    </div>
  `, { className: 's9-op-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 第一张表的前两行', '页头 + **5 工序工序单** + 23 条 / 38 段读数；读到正文前就知道这一页有流程、日志、QSL、中继、接地五块'],
    ['结构', '5 张等权卡片，逐块往下排', '**01 四拍 → 02/03 通联后 → 04/05 现场底线 → 页尾**；流程与产出分开，安全单独成列'],
    ['01 流程', '4 行「名称 → 说明」，英文 CQ 句混在说明里', '**四拍轨道**：01–04 编号 + CALL / REPLY / EXCHANGE / CLOSE + 原文；CQ 句进发信屏，一眼看出这是要发出去的话'],
    ['02 日志', '7 行两列字段表', '**日志张**：7 个字段带序号、分格线与 UTC 提示；仍只列字段，不画录入控件'],
    ['03 QSL', '4 行「区块名 → 说明」', '**QSL 卡面**：双方呼号 / 确认内容 / 双方信息 / 签名四格 + 邮票形；不填示例呼号或报告'],
    ['04 中继', '4 条圆点列表', '**上下行示意 + 4 条要点**：上行 / 下行 / 频差 / 亚音的关系先看到，再读秩序与频差'],
    ['05 接地', '4 条圆点列表', '**四道检查**：接地 / 避雷器 / 雷电 / 电力线；雷电条红色单列，强调停机条件'],
    ['手机', '单列文本，长句折行', '单列重排；QSL 卡面 ≤ 480 收 1 列；38 段原文不截断，横向溢出 0'],
    ['页尾', '自测 3 题 + 相关主题 3 条；无溯源', '同一位置；相关主题 3 条可点，明确「本页没有溯源行」'],
    ['能力', '23 个条目 + 自测 + 相关', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-op-panel-body">
    <div class="s9-op-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-operating-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
    </div>
  `, { className: 's9-op-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-op-family-body">
      <div class="s9-op-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头工序单 → 01 四拍 → 02/03 通联后 → 04/05 现场底线 → 页尾 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.table · F.note · F.alert · F.badge'],
          ['差异清单', '本页 = 4 拍 + 7 字段 + 4 QSL 区块 + 4 + 4 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储，不放呼号查询与日志录入。'],
          ['相邻页面', '/cw-operating 讲 CW 缩语与礼仪；/rst 读 599；/log 记 QSO；/qsl-card 设计卡片；/repeater 查中继参数。本页只讲通联实务的五个面。'],
          ['覆盖路由', '/operating · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-op-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'operating 族 · 通联实务') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-op-page" data-route-board="pg_operating" data-sig="read" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${sequence}
    <div class="s9-op-pair">
      ${logbook}
      ${qsl}
    </div>
    <div class="s9-op-pair">
      ${repeater}
      ${grounding}
    </div>
    ${after}
    ${layouts}
    ${statePanel}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
