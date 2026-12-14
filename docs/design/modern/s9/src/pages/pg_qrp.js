/* S9 CONSOLE · s9/src/pages/pg_qrp.js · QRP 低功率操作（/qrp）页面级板
   功能基线：crates/app/src/pages/qrp.rs
   + crates/core/src/qrp.rs::{QRP_CONCEPTS 5 对, QRP_RIGS 4 对, QRP_TIPS 4 条}
   + 路由外壳追加的「自测 3 题」（/qrp → 操作）与「相关主题」3 条。
   版面：页头（功率口径读数）→ 01 功率与姿态（四档 + 3 条）
        → 02 传播与频率（2 条）→ 03 装台四件 → 04 上台四条 → 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   5 概念 + 4 设备 + 4 要点共 22 段原文逐字照录（QRP / QRPp 两个缩写不译），
   四档功率、频点牌、装台摘词、编号与「01/02」分组都是呈现派生：
   数值全部来自原文括注，不新增实测、覆盖或顺序含义。
   设计板不读题库、不写 URL / 存储、不发请求；页尾块由 main_content.rs 追加，本板只标位置。
   真实口径、实测与差异见 docs/design/modern/s9-qrp-page-redesign.md。 */

/* crates/core/src/qrp.rs::QRP_CONCEPTS（5 条，源顺序照录）。
   group / en / read / modes / spots 是版式派生：只把原文里的数字、模式名与频点
   提成可扫读的读数，不新增字段。 */
S9.QP_CONCEPTS = [
  {
    key: 'qrp',
    no: '01',
    en: 'STANDARD QRP',
    group: 'power',
    term: 'QRP',
    text: '低功率操作；传统口径为 CW 不超过 5W、SSB 不超过 10W，口语中也常泛指 5W 以下。',
    read: [['CW', '≤ 5 W'], ['SSB', '≤ 10 W']],
  },
  {
    key: 'qrpp',
    no: '02',
    en: 'ULTRA-LOW',
    group: 'power',
    term: 'QRPp',
    text: '极小功率操作，通常 1W 以下，挑战传播极限。',
    read: [['功率', '< 1 W']],
  },
  {
    key: 'spirit',
    no: '03',
    en: 'THE SPIRIT',
    group: 'power',
    term: 'QRP 精神',
    creed: true,
    text: '以最小功率完成最远通联，重技巧与传播而非堆功率。',
  },
  {
    key: 'weak',
    no: '04',
    en: 'WEAK SIGNAL',
    group: 'prop',
    term: '弱信号模式',
    text: 'FT8 / WSPR / JS8 等弱信号模式让 QRP 也能完成远距离通联。',
    modes: ['FT8', 'WSPR', 'JS8'],
  },
  {
    key: 'calling',
    no: '05',
    en: 'CALLING SPOTS',
    group: 'prop',
    term: 'QRP 聚集频率',
    text: '各波段低端为 QRP 聚集区，如 40m 7.030、20m 14.060。',
    spots: [['40m', '7.030'], ['20m', '14.060']],
  },
];

/* 四档功率口径：数值只来自 QRP / QRPp 两条的括注与设备建议第 1 条的 20W 机型说明。
   四档不是线性刻度，也不表示实测功率；只按「更小 → 更大」排列。 */
S9.QP_TIERS = [
  { key: 'qrpp', limit: '< 1 W', name: 'QRPp', note: '极小功率', tone: 'accent' },
  { key: 'cw', limit: '≤ 5 W', name: 'QRP · CW', note: '传统口径', tone: 'blue' },
  { key: 'ssb', limit: '≤ 10 W', name: 'QRP · SSB', note: '传统口径', tone: 'blue' },
  { key: 'derate', limit: '20 W', name: '机型降功率', note: '如 G90', tone: '' },
];

/* crates/core/src/qrp.rs::QRP_RIGS（4 对，源顺序照录）。
   en / keys / lead 只从原文摘词：内置电池、可降功率、低成本、焊接入门、
   谐振、全尺寸、轻便、放电好；lead 只复述「比功率更重要」。 */
S9.QP_RIGS = [
  {
    key: 'rig',
    no: '01',
    en: 'TRANSCEIVER',
    term: 'QRP 收发信机',
    text: 'Yaesu FT-818、ICOM IC-705 等内置电池的便携机（Xiegu G90 等 20W 机型可降功率当 QRP 使用）。',
    keys: ['内置电池', '可降功率'],
  },
  {
    key: 'kit',
    no: '02',
    en: 'DIY KIT',
    term: 'DIY 套件',
    text: 'QRP Labs QCX 等低成本 CW 套件，焊接入门首选。',
    keys: ['低成本', '焊接入门'],
  },
  {
    key: 'antenna',
    no: '03',
    en: 'ANTENNA',
    term: '天线',
    text: '高效谐振天线比功率更重要：全尺寸偶极、垂直或便携线天线。',
    keys: ['谐振', '全尺寸'],
    lead: '效率 > 功率',
    elevated: true,
  },
  {
    key: 'power',
    no: '04',
    en: 'POWER',
    term: '电源',
    text: '磷酸铁锂 / 聚合物电池，轻便且放电特性好。',
    keys: ['轻便', '放电好'],
  },
];

/* crates/core/src/qrp.rs::QRP_TIPS（4 条，源顺序照录）。
   tag / en 只从正文摘词，不新增第 5 条，也不表示先后步骤。 */
S9.QP_TIPS = [
  {
    key: 'prop',
    no: '01',
    tag: '传播',
    en: 'CONDITIONS',
    text: 'QRP 靠天吃饭，选对传播时间与波段比盲目发射更重要。',
    lead: true,
  },
  {
    key: 'mode',
    no: '02',
    tag: '模式',
    en: 'MODE',
    text: '优先 CW 与弱信号数字模式，SSB 小功率很难被抄收。',
  },
  {
    key: 'report',
    no: '03',
    tag: '报功率',
    en: 'REPORT',
    text: '主动报告 QRP 功率，许多电台会特别关照小功率信号。',
  },
  {
    key: 'award',
    no: '04',
    tag: '赛事',
    en: 'AWARDS',
    text: '参加 QRP 竞赛与奖状（如 QRP DXCC、QRP ARCI），累积成就感。',
  },
];

/* core::related::RELATED['/qrp'] 的三条目标（顺序即外壳展示顺序）。 */
S9.QP_RELATED = [
  { name: '通联实务', route: '/operating' },
  { name: 'SOTA / POTA', route: '/portable' },
  { name: '收发信机', route: '/transceiver' },
];

S9.QP_COUNT = {
  concepts: S9.QP_CONCEPTS.filter((c) => c.group === 'power').length,
  propagation: S9.QP_CONCEPTS.filter((c) => c.group === 'prop').length,
  rigs: S9.QP_RIGS.length,
  tips: S9.QP_TIPS.length,
  tiers: S9.QP_TIERS.length,
  related: S9.QP_RELATED.length,
  segments: S9.QP_CONCEPTS.length * 2 + S9.QP_RIGS.length * 2 + S9.QP_TIPS.length,
  search: S9.QP_CONCEPTS.length + S9.QP_RIGS.length + S9.QP_TIPS.length,
  trans: 20,
  quiz: 3,
};

/* 装台四件的小字形：只表达「收发信机 / 套件 / 天线 / 电池」四种物件形态，
   不表示频率、功率、增益或续航。 */
S9.qrpGlyph = (kind) => {
  if (kind === 'rig') {
    return `<svg class="s9-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <path d="M3 16h24v5H3z" stroke="currentColor" stroke-opacity=".5"></path>
      <path d="M7 8h16v8H7z" stroke="currentColor" stroke-width="1.4"></path>
      <circle cx="12" cy="12" r="2.2" stroke="currentColor"></circle>
      <path d="M17 10h4M17 13h4" stroke="currentColor" stroke-opacity=".55"></path>
      <path d="M23 8V4h3" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  if (kind === 'kit') {
    return `<svg class="s9-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <path d="M4 5h22v14H4z" stroke="currentColor" stroke-opacity=".5"></path>
      <path d="M9 9h5v5H9zM19 9h4M19 12h4M19 15h2" stroke="currentColor"></path>
      <path d="M7 19v2M12 19v2M17 19v2M22 19v2" stroke="currentColor" stroke-opacity=".4"></path>
    </svg>`;
  }
  if (kind === 'antenna') {
    return `<svg class="s9-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
      <path d="M15 22V6" stroke="currentColor" stroke-width="1.5"></path>
      <path d="M9 22h12" stroke="currentColor" stroke-opacity=".5"></path>
      <circle cx="15" cy="4" r="2" fill="currentColor"></circle>
      <path d="M9 10 15 7l6 3M8 15l7-4 7 4" stroke="currentColor" stroke-opacity=".5"></path>
    </svg>`;
  }
  return `<svg class="s9-qrp-glyph-svg" viewBox="0 0 30 24" fill="none" aria-hidden="true">
    <path d="M6 6h16v12H6z" stroke="currentColor" stroke-width="1.4"></path>
    <path d="M22 9h2v6h-2" stroke="currentColor" stroke-opacity=".55"></path>
    <path d="M9 9v6M13 9v6M17 9v6" stroke="currentColor" stroke-opacity=".4"></path>
    <path d="M8 22h12" stroke="currentColor" stroke-opacity=".35"></path>
  </svg>`;
};

/* 四档功率口径条：每档一个限值牌，不做数值轴，避免把 1 / 5 / 10 / 20 W
   画成线性距离或实测刻度。 */
S9.qrpTier = (t) => `<div class="s9-qrp-tier" data-tone="${t.tone}" role="listitem">
  <b class="s9-mono">${escText(t.limit)}</b>
  <span class="s9-qrp-tier-name">${escText(t.name)}</span>
  <i>${escText(t.note)}</i>
</div>`;

/* 概念行：术语 / en / 原文 / 读数。读数只复述原文里的括注，
   不把「≤ 5 W」写成测量值或推荐值。 */
S9.qrpPowerRow = (c) => `<article class="s9-qrp-row" data-key="${c.key}"${c.creed ? ' data-creed="1"' : ''}>
  <div class="s9-qrp-row-term">
    <span class="s9-qrp-row-no s9-mono">${escText(c.no)}</span>
    <span class="s9-qrp-row-en s9-mono">${escText(c.en)}</span>
    <h4>${escText(c.term)}</h4>
  </div>
  <p class="s9-qrp-row-text">${escText(c.text)}</p>
  ${c.read ? `<div class="s9-qrp-row-read">${c.read.map(([k, v]) => `<span><i>${escText(k)}</i><b class="s9-mono">${escText(v)}</b></span>`).join('')}</div>` : '<div class="s9-qrp-row-read" aria-hidden="true"></div>'}
</article>`;

S9.qrpPropCard = (c) => `<article class="s9-qrp-prop-card" data-key="${c.key}">
  <div class="s9-qrp-prop-head">
    <span class="s9-qrp-prop-no s9-mono">${escText(c.no)}</span>
    <span class="s9-qrp-prop-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.text)}</p>
  ${c.modes ? `<div class="s9-qrp-modes" role="list" aria-label="弱信号模式举例">${c.modes.map((m) => `<span role="listitem">${F.tag(m)}</span>`).join('')}</div>` : ''}
  ${c.spots ? `<div class="s9-qrp-plates" role="list" aria-label="原文给出的两个 QRP 聚集频点">${c.spots.map(([band, freq]) => `<div class="s9-qrp-plate" role="listitem">
    <span class="s9-qrp-plate-band s9-mono">${escText(band)}</span>
    <b class="s9-qrp-plate-freq s9-mono">${escText(freq)}</b>
    <span class="s9-qrp-plate-label">聚集频点</span>
  </div>`).join('')}</div>` : ''}
</article>`;

S9.qrpKitRow = (r) => `<article class="s9-qrp-kit-row" data-key="${r.key}"${r.elevated ? ' data-elevated="1"' : ''}>
  <span class="s9-qrp-kit-no s9-mono">${escText(r.no)}</span>
  <span class="s9-qrp-kit-glyph">${S9.qrpGlyph(r.key)}</span>
  <div class="s9-qrp-kit-name">
    <span class="s9-qrp-kit-en s9-mono">${escText(r.en)}</span>
    <h4>${escText(r.term)}</h4>
  </div>
  <p class="s9-qrp-kit-text">${escText(r.text)}</p>
  <div class="s9-qrp-kit-keys">
    ${r.lead ? `<span class="s9-qrp-key" data-lead="1">${escText(r.lead)}</span>` : ''}
    ${r.keys.map((k) => `<span class="s9-qrp-key">${escText(k)}</span>`).join('')}
  </div>
</article>`;

S9.qrpRule = (t) => `<article class="s9-qrp-rule" data-key="${t.key}">
  <div class="s9-qrp-rule-top">
    <span class="s9-qrp-rule-no s9-mono">${escText(t.no)}</span>
    <span class="s9-qrp-rule-tag">${escText(t.tag)}</span>
    <span class="s9-qrp-rule-en s9-mono">${escText(t.en)}</span>
  </div>
  <p>${escText(t.text)}</p>
</article>`;

S9.B.pg_qrp = () => {
  const C = S9.QP_COUNT;
  const contract = S9.routeDataContract('/qrp', 'operating');
  const power = S9.QP_CONCEPTS.filter((c) => c.group === 'power');
  const prop = S9.QP_CONCEPTS.filter((c) => c.group === 'prop');
  const leadTip = S9.QP_TIPS.find((t) => t.lead) || S9.QP_TIPS[0];
  const restTips = S9.QP_TIPS.filter((t) => t !== leadTip);

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-qrp-head" ${S9.attrI(1)}>
    <div class="s9-qrp-head-main">
      <span class="s9-qrp-kicker s9-mono">REFERENCE / QRP OPERATING</span>
      <div class="s9-qrp-title-row">
        <h2 class="s9-h s9-qrp-title">QRP 低功率操作</h2>
        <span class="s9-qrp-title-mod s9-mono">低功率 / QRP</span>
        <span class="s9-qrp-count s9-mono">${power.length + prop.length} 个概念 · ${C.rigs} 件设备 · ${C.tips} 条要点</span>
      </div>
      <p class="s9-qrp-sub">≤5W 的低功率通联理念与技巧</p>
      <p class="s9-qrp-scope">把 5 瓦花在传播上：先看功率口径，再挑传播与频率，最后装台、上台。通联流程归 <a href="#/pg_operating" data-act="go" data-board="pg_operating">通联实务</a>，便携上山归 <a href="#/pg_portable" data-act="go" data-board="pg_portable">SOTA / POTA</a>，机型参数归 <a href="#/pg_transceiver" data-act="go" data-board="pg_transceiver">收发信机</a>；本页只收 QRP 的理念、装台与习惯。</p>
      <div class="s9-qrp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
    </div>
    <div class="s9-qrp-head-side">
      <div class="s9-qrp-crest" role="group" aria-label="QRP 功率口径摘录">
        <div class="s9-qrp-crest-head"><span>POWER / 功率口径</span><span class="s9-mono">W</span></div>
        <div class="s9-qrp-crest-main">
          <b class="s9-mono">5</b>
          <span class="s9-qrp-crest-unit s9-mono">W</span>
          <i>CW 上限</i>
        </div>
        <ul class="s9-qrp-crest-list">
          <li><b class="s9-mono">10 W</b><span>SSB 上限</span></li>
          <li><b class="s9-mono">1 W</b><span>QRPp 以下</span></li>
          <li><b class="s9-mono">20 W</b><span>机型可降功率</span></li>
        </ul>
        <p class="s9-qrp-crest-note">口径摘录 · 非实测 · 非线性</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 功率与姿态 ---------- */
  const powerPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="qrp-power-h">功率与姿态：四档功率口径与 QRP、QRPp、QRP 精神三条概念</h3>
    <div class="s9-qrp-ladder" role="list" aria-label="四档功率口径">${S9.QP_TIERS.map(S9.qrpTier).join('')}</div>
    <div class="s9-qrp-rows">${power.map(S9.qrpPowerRow).join('')}</div>
    <div class="s9-qrp-foot">${F.note('四档只把 QRP / QRPp 原文括注里的 5W / 10W / 1W 与设备建议第 1 条的 20W 机型说明提成限值牌；不是线性刻度、不是实测功率，也不表示推荐发射功率。')}</div>
  `, { className: 's9-qrp-power', attrs: `aria-labelledby="qrp-power-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 功率与姿态 / POWER & SPIRIT', `${C.tiers} 档口径 · ${power.length} 条概念 · 原文照录`) })}`;

  /* ---------- 02 传播与频率 ---------- */
  const propPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="qrp-prop-h">传播与频率：弱信号模式与 QRP 聚集频率</h3>
    <p class="s9-qrp-lead">QRP 的射程不靠瓦数：一条路是让弱信号模式把信息压到噪声里，另一条路是去各波段低端的 QRP 聚集区找人。两条原文都收在下面。</p>
    <div class="s9-qrp-props">${prop.map(S9.qrpPropCard).join('')}</div>
    <div class="s9-qrp-foot">${F.note('FT8 / WSPR / JS8 与 40m 7.030 / 20m 14.060 都直接从原文摘出；频点牌只复述原文，不是波段规划或实时传播预测，完整划分归 /bandplan。')}</div>
  `, { className: 's9-qrp-prop', attrs: `aria-labelledby="qrp-prop-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 传播与频率 / BANDS & MODES', `${prop.length} 条概念 · 模式举例 + 聚集频点`) })}`;

  /* ---------- 03 装台四件 ---------- */
  const kitPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="qrp-kit-h">装台四件：QRP 收发信机、DIY 套件、天线、电源</h3>
    <div class="s9-qrp-kit-list" role="list" aria-label="QRP 装台四件">${S9.QP_RIGS.map((r) => `<div role="listitem">${S9.qrpKitRow(r)}</div>`).join('')}</div>
    <div class="s9-qrp-foot">${F.note('四件按 core 源顺序；右侧摘词（内置电池、可降功率、低成本、焊接入门、谐振、全尺寸、轻便、放电好）只从原文取词，不是必买清单或器材排名。')}</div>
  `, { className: 's9-qrp-kit', attrs: `aria-labelledby="qrp-kit-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 装台四件 / STATION KIT', `${C.rigs} 件 · 收发信机 / 套件 / 天线 / 电源`) })}`;

  /* ---------- 04 上台四条 ---------- */
  const opsPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="qrp-ops-h">上台四条：传播优先、模式选择、主动报告功率、参加赛事与奖状</h3>
    <div class="s9-qrp-rule-lead">
      <div class="s9-qrp-rule-top">
        <span class="s9-qrp-rule-no s9-mono">${escText(leadTip.no)}</span>
        <span class="s9-qrp-rule-tag">${escText(leadTip.tag)}</span>
        <span class="s9-qrp-rule-en s9-mono">${escText(leadTip.en)}</span>
      </div>
      <p>${escText(leadTip.text)}</p>
    </div>
    <div class="s9-qrp-rules">${restTips.map(S9.qrpRule).join('')}</div>
    <div class="s9-qrp-foot">${F.note('四条按 core 源顺序；第 1 条是同时提到「传播时间」与「波段」的总则，02–04 平行，不表示先后步骤。')}</div>
  `, { className: 's9-qrp-ops', attrs: `aria-labelledby="qrp-ops-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 上台四条 / ON AIR', `${C.tips} 条 · 传播 / 模式 / 报功率 / 赛事`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-qrp-after-body">
      <div class="s9-qrp-after-cell">
        <div class="s9-qrp-after-head">
          <span class="s9-qrp-after-no s9-mono">01</span>
          <span class="s9-qrp-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-qrp-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /qrp → 操作 从 A 类题库抽 3 题；即时判分 / 换一组。候选不足按实际条数，无候选时整块不出现。</p>
      </div>
      <div class="s9-qrp-after-cell">
        <div class="s9-qrp-after-head">
          <span class="s9-qrp-after-no s9-mono">02</span>
          <span class="s9-qrp-after-flag s9-mono">静态登记 · ${C.related} 条</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-qrp-topics">${S9.QP_RELATED.map((t) => {
          const board = routeBoardId(t.route);
          return `<a class="s9-qrp-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(t.name)}</a>`;
        }).join('')}</div>
        <p class="s9-note">三条由 core::related::RELATED 登记：通联实务 / SOTA·POTA / 收发信机。</p>
      </div>
    </div>
    <div class="s9-qrp-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源行，本板不补一条没有来源戳的「依据」。')}</div>
  `, { className: 's9-qrp-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-qrp-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-qrp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-qrp-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-qrp-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 300px 功率读数；01 四档一行 + 三行；02 两卡并排；03 五列清单；04 主则 + 三卡；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排、读数整宽；01 四档一行、概念行两列；02 两卡并排；03 清单收成三列；04 单列；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 四档 2 × 2、概念行单列；02 单列；03 单列、摘词换行；04 单列；页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-qrp-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排、译文回退与页尾外壳块的可见性。')}</div>
  `, { className: 's9-qrp-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-qrp-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '/qrp · 标题「QRP 低功率操作」· 副标题「≤5W 的低功率通联理念与技巧」· 分组「通联 · 活动」· 签名 read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${S9.QP_CONCEPTS.length} 对：术语 + 说明（逐字）`, 'ham_web_core::qrp::QRP_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('设备建议'), `${C.rigs} 对：名称 + 说明（逐字）`, 'ham_web_core::qrp::QRP_RIGS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${C.tips} 条：正文（逐字）`, 'ham_web_core::qrp::QRP_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('功率四档'), `${C.tiers} 档：<1W / ≤5W / ≤10W / 20W`, '设计板派生 · 只取原文括注', F.badge('派生')],
          [F.mono('频点牌 / 模式牌'), 'FT8 / WSPR / JS8；40m 7.030 / 20m 14.060', '设计板派生 · 只取原文词与数字', F.badge('派生')],
          [F.mono('装台摘词'), '内置电池 / 可降功率 / 低成本 / 焊接入门 / 谐振 / 全尺寸 / 轻便 / 放电好 / 效率 > 功率', '设计板派生 · 只从原文摘词', F.badge('派生')],
          [F.mono('页尾自测'), '/qrp → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), '通联实务 / SOTA / POTA / 收发信机 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（5 + 4 对 + 4 条）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.segments} 段正文经 kt_tracked 挂知识库词典（en / es）；QRP / QRPp 两个缩写不译`, `data/knowledge-i18n/{en,es}/qrp.json（${C.trans} 键）`, F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（qrp_data_populated 断言：概念 ≥4、设备 ≥3、要点非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不含器材选购、频点规划、传播预测或日志录入；/transceiver、/bandplan、/log 各有专页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = 5 个概念名 + 5 段说明 + 4 个设备名 + 4 段说明 + 4 条要点；${C.trans} 个译键不含 QRP / QRPp 两个缩写。四档、频点牌、摘词与编号都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块英文小标（POWER & SPIRIT / BANDS & MODES / STATION KIT / ON AIR）是设计标注，不是产品译文。')}
  `, { className: 's9-qrp-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-qrp-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 功率读数）→ 01 功率与姿态 → 02 传播与频率 → 03 装台四件 → 04 上台四条 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${S9.QP_CONCEPTS.length} 概念 + ${C.rigs} 件设备 + ${C.tips} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/operating 通联流程；/portable 便携上山；/transceiver 机型参数；/bandplan 完整波段规划（本页只收原文两个频点）。'],
          ['覆盖路由', '/qrp · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-qrp-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-qrp-page">
    ${head}
    ${powerPanel}
    ${propPanel}
    ${kitPanel}
    ${opsPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
