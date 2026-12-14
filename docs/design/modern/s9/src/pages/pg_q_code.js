/* S9 CONSOLE · s9/src/pages/pg_q_code.js · 简语速查（/q-code），数据源 data/glossary/slang.json
   功能基线：187 条词条（常用 59）· Q 简语 / 通联缩语 / 通联用语三组 · 常用 / 全部 · 搜索 ·
   Q→含义与含义→Q 两组测验。本板按「查询条 → 双栏词典 + 训练台」重画；不修改产品页面。 */
S9.B.pg_q_code = () => {
  const contract = S9.routeDataContract('/q-code', 'reference');

  // 常用词条节选；分组头与查询条的计数是真实值（22 / 35 / 2，常用合计 59，全部 187）。
  const qcodes = [
    { t: 'QRA', en: 'Name of Station', d: '问你台的名称是什么，答我台的名称是某某' },
    { t: 'QRL', en: 'Busy', d: '问你忙吗，答我正忙请勿干扰，业余通联中常用来询问频率是否已被占用' },
    { t: 'QRM', en: 'Man-made Interference', d: '人为干扰，指其他电台或电气设备造成的干扰' },
    { t: 'QRN', en: 'Static', d: '天电干扰，指雷电等自然现象产生的噪声' },
    { t: 'QRP', en: 'Reduce Power', d: '降低发射功率，业余中也指小功率通信，CW 通常不超过 5W' },
    { t: 'QRQ', en: 'Send Faster', d: '请发快一点' },
    { t: 'QRS', en: 'Send Slower', d: '请发慢一点' },
    { t: 'QRT', en: 'Stop Sending', d: '停止发送，也常表示准备关机下线' },
    { t: 'QRZ', en: 'Who Is Calling Me', d: '谁在呼叫我，常用于没听清对方呼号时' },
    { t: 'QSB', en: 'Fading', d: '信号衰落，信号强度时强时弱' },
    { t: 'QSL', en: 'Acknowledge Receipt', d: '确认收妥，也指通联确认卡片' },
    { t: 'QSO', en: 'Contact', d: '与某电台进行的双向联络，一次完整通联称为一个 QSO', a: ['联络'] },
    { t: 'QSY', en: 'Change Frequency', d: '改变频率，如 QSY 145.500 表示转到该频率继续通联' },
    { t: 'QTH', en: 'Location', d: '电台所在位置' },
  ];
  const abbrevs = [
    { t: '73', en: 'Best Regards', d: '致以良好祝愿，通联结束时的问候语' },
    { t: '88', en: 'Love and Kisses', d: '爱与吻，一般用于对女性业余爱好者的问候，使用时需注意场合' },
    { t: 'CQ', en: 'Calling Any Station', d: '普遍呼叫，表示呼叫任何电台，CQ DX 表示只呼叫远方电台', a: ['普遍呼叫', 'CQ DX'] },
    { t: 'DE', en: 'From / This Is', d: '这里是、来自，用于连接对方呼号和本台呼号，如 BA1AA DE BG4XX' },
    { t: 'DX', en: 'Long Distance', d: '远距离通联或远方电台，HF 上通常指其他大洲或稀有地区的电台' },
    { t: 'K', en: 'Over / Go Ahead', d: '请发，邀请任何电台回答' },
    { t: 'R', en: 'Roger', d: '收到、已抄收', a: ['Roger'] },
    { t: 'RST', en: 'Readability, Strength, Tone', d: '信号报告，R 为可懂度 1–5，S 为强度 1–9，T 为音调 1–9 且仅用于 CW，话音报告如 59，CW 报告如 599', a: ['信号报告'] },
    { t: 'SK', en: 'End of Contact', d: '通联结束' },
    { t: 'XYL', en: 'Ex-Young Lady', d: '妻子' },
  ];
  const phrases = [
    { t: '字母解释法', en: 'Phonetic Alphabet', d: '用固定单词代表字母以避免听错，如 A Alfa、B Bravo、C Charlie，话音通联拼读呼号时使用', a: ['语音字母', 'ITU 拼读字母'] },
    { t: '莫尔斯电码', en: 'Morse Code', d: '用长短不同的点划组合表示字母和数字的编码，是 CW 通信的基础', a: ['摩尔斯电码', '电码'] },
  ];

  const isAscii = (s) => /^[\x00-\x7F]+$/.test(s);
  const entryRow = (e) => `<div class="s9-qcode-row">
    <dt class="s9-qcode-term">
      <b${isAscii(e.t) ? '' : ' class="s9-qcode-term--cjk"'}>${e.t}</b>
      <em>${e.en}</em>
    </dt>
    <dd class="s9-qcode-body">
      <p class="s9-qcode-desc">${e.d}</p>
      ${e.a ? `<span class="s9-qcode-alias">又称 ${e.a.join('、')}</span>` : ''}
    </dd>
  </div>`;

  const group = (id, index, title, hint, total, entries, i) => `<section class="s9-qcode-group" id="${id}" ${S9.attrI(i)}>
    ${F.panel('', '', `
      <div class="s9-qcode-group-head">
        <span class="s9-qcode-group-index">${index}</span>
        <div class="s9-qcode-group-title">
          <h3>${title}</h3>
          <p>${hint}</p>
        </div>
        <span class="s9-qcode-group-count"><b>${total}</b> 条</span>
      </div>
      <dl class="s9-qcode-list">${entries.map(entryRow).join('')}</dl>
      <div class="s9-qcode-more">板内节选 ${entries.length} / ${total} · 真实页面展示全部 ${total} 条</div>
    `, { rawBody: true })}
  </section>`;

  const drill = (label, meta, body) => `${F.panel('', '', `
    <div class="s9-panel-body s9-stack">
      <div class="s9-qcode-drill-head">
        <span class="s9-label">${label}</span>
        <span class="s9-qcode-score">${meta}</span>
      </div>
      ${body}
    </div>
  `, { className: 's9-qcode-drill', rawBody: true })}`;

  const option = (key, text, state = '') => `<button type="button" class="s9-option" data-state="${state}" aria-pressed="${state === 'right'}">
    <span class="s9-option-key">${key}</span><span>${text}</span>
    ${state === 'right' ? `<span class="s9-qcode-verdict">${F.iconSvg('check', { className: 's9-ico-inline' })} 正确</span>` : ''}
  </button>`;

  const contractRows = [
    ['来源', contract.source],
    ['可得', contract.availability],
    ['空态', contract.empty],
    ['词条', contract.items.join(' / ')],
  ];

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-qcode">
    <div class="s9-qcode-head" ${S9.attrI(1)}>
      <div class="s9-qcode-head-main">
        <div class="s9-label">REFERENCE / Q-CODE</div>
        <h2 class="s9-h s9-qcode-title">简语速查</h2>
        <div class="s9-note s9-qcode-sub">Q 简语 · CW 缩语 · 通联常用语 —— 187 条本地词条，常用 59 条；三组速查，另配两组随机测验。</div>
      </div>
      <div class="s9-qcode-head-side">
        <span class="s9-tag s9-tag--blue">SIG · INDEX</span>
        <span class="s9-tag">LOCAL · STATIC</span>
      </div>
    </div>

    <div class="s9-qcode-query" ${S9.attrI(2)}>
      <div class="s9-qcode-query-top">
        <div class="s9-qcode-search">
          ${F.iconSvg('search', { className: 's9-ico s9-qcode-search-icon' })}
          ${F.input({ placeholder: '搜索简语 / 含义…', ariaLabel: '搜索简语或含义' })}
          <span class="s9-qcode-search-clear" aria-hidden="true">${F.iconSvg('close')}</span>
        </div>
        <div class="s9-qcode-scope">
          ${F.chips([{ text: '常用', count: 59, on: 1 }, { text: '全部', count: 187 }], { sm: true })}
        </div>
        <div class="s9-qcode-hit">
          <span class="s9-label">当前匹配</span>
          <b>59</b>
          <span class="s9-qcode-hit-den">/ 187</span>
        </div>
      </div>
      <div class="s9-qcode-query-bottom">
        <span class="s9-label">跳到</span>
        ${F.chip('Q 简语', { count: 22, sm: true })}
        ${F.chip('通联缩语', { count: 35, sm: true })}
        ${F.chip('通联用语', { count: 2, sm: true })}
        ${F.chip('训练台', { sm: true })}
        <span class="s9-qcode-query-note">输入即筛选 · 本地静态数据</span>
      </div>
    </div>

    <div class="s9-qcode-grid" ${S9.attrI(3)}>
      <div class="s9-qcode-dict">
        ${group('qcode-group-q', '01', 'Q 简语', 'ITU 三字母简语，可兼作问句或陈述句', 22, qcodes, 4)}
        ${group('qcode-group-abbr', '02', '通联缩语', 'CW 与话音通联常用缩语、信号报告', 35, abbrevs, 5)}
        ${group('qcode-group-phrase', '03', '通联用语', '通联中常用的语音拼读与电码', 2, phrases, 6)}
      </div>

      <aside class="s9-qcode-rail" id="qcode-drill">
        ${drill('DRILL 01 · Q → 含义', '对 3 · 错 1', `
          <div class="s9-qcode-prompt">
            <span class="s9-label">这个 Q 简语的含义是？</span>
            <strong class="s9-qcode-prompt-code">QRP</strong>
          </div>
          <div class="s9-qcode-options">
            ${option('A', '降低发射功率，业余中也指小功率通信，CW 通常不超过 5W', 'right')}
            ${option('B', '请发慢一点')}
            ${option('C', '信号衰落，信号强度时强时弱')}
            ${option('D', '问你忙吗，答我正忙请勿干扰')}
          </div>
          <div class="s9-qcode-feedback" data-state="right" role="status">
            ${F.iconSvg('check', { className: 's9-ico-inline' })} 回答正确 · QRP 表示降低发射功率
          </div>
          <div class="s9-qcode-drill-foot">
            <span class="s9-qcode-score">对 3 · 错 1</span>
            ${F.btn('下一题', { variant: 'outline', small: true, noArrow: true })}
          </div>
        `)}

        ${drill('DRILL 02 · 含义 → Q', '对 2 · 错 0', `
          <div class="s9-qcode-prompt s9-qcode-prompt--text">
            <span class="s9-label">这个含义对应哪个 Q 简语？</span>
            <p class="s9-qcode-prompt-text">信号报告，R 为可懂度 1–5，S 为强度 1–9，T 为音调 1–9 且仅用于 CW，话音报告如 59，CW 报告如 599</p>
          </div>
          <div class="s9-qcode-options s9-qcode-options--grid">
            <button type="button" class="s9-option"><span>QSL</span></button>
            <button type="button" class="s9-option"><span>RST</span></button>
            <button type="button" class="s9-option"><span>QSY</span></button>
            <button type="button" class="s9-option"><span>QRZ</span></button>
          </div>
          <div class="s9-qcode-feedback">选择后立即判分 · 不记入本地存档</div>
          <div class="s9-qcode-drill-foot">
            <span class="s9-qcode-score">对 2 · 错 0</span>
            ${F.btn('下一题', { variant: 'outline', small: true, noArrow: true })}
          </div>
        `)}

        ${F.panel('', '', `
            ${contractRows.map(([k, v]) => `<div class="s9-qcode-contract-row"><b>${k}</b><span>${v}</span></div>`).join('')}
            ${F.note('本页无朗读、收藏或详情层；训练成绩只保留在本次页面。')}
          `, { className: 's9-qcode-contract', bodyClassName: '', head: F.panelHead('数据契约 / DATA CONTRACT', 'STATIC JSON') })}
      </aside>
    </div>

    <div class="s9-qcode-states-wrap" ${S9.attrI(9)}>
      ${F.panel('状态矩阵 / STATES', '常用 · 全部 · 搜索 · 无匹配', `
        <div class="s9-qcode-states">
          <div class="s9-qcode-state">
            <span class="s9-label">01 / 常用（默认）</span>
            <div class="s9-qcode-state-counts"><span>Q <b>22</b></span><span>ABBR <b>35</b></span><span>PH <b>2</b></span></div>
            <p class="s9-note">只显示 common=true；命中 59 / 187。三组计数同时是查询条里的跳转 Chip。</p>
          </div>
          <div class="s9-qcode-state">
            <span class="s9-label">02 / 全部</span>
            <div class="s9-qcode-state-counts"><span>Q <b>104</b></span><span>ABBR <b>81</b></span><span>PH <b>2</b></span></div>
            <p class="s9-note"><i class="s9-qcode-dot" aria-hidden="true"></i>常用项带 6px 橙点；其余词条无点，命中 187 / 187。</p>
          </div>
          <div class="s9-qcode-state">
            <span class="s9-label">03 / 搜索 QSL</span>
            <div class="s9-qcode-state-counts"><span>Q <b>1</b></span><span>ABBR <b>0</b></span><span>PH <b>0</b></span></div>
            <p class="s9-note">按 term / en / aliases / desc 命中；不按 rank 重排，仍保持词表顺序。</p>
          </div>
          <div class="s9-qcode-state">
            <span class="s9-label">04 / 无匹配</span>
            <div class="s9-qcode-state-counts"><span>Q <b>0</b></span><span>ABBR <b>0</b></span><span>PH <b>0</b></span></div>
            <p class="s9-note s9-qcode-state-empty">${F.iconSvg('search', { className: 's9-ico-inline' })} 没有匹配的简语 · 三组各自保留空态</p>
          </div>
        </div>
        <div class="s9-qcode-state-note">${F.note('静态设计板：搜索、常用 / 全部切换、判分与计分由产品页提供；本板展示默认态与状态样本。')}</div>
      `, { attrs: S9.attrI(10) })}
    </div>
  </div>`;
};
