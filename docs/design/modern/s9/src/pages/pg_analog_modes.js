/* S9 CONSOLE · s9/src/pages/pg_analog_modes.js · 模拟模式（/analog-modes）页面级板
   功能基线：crates/app/src/pages/analog_modes.rs
   + crates/core/src/analog_modes.rs::{ANALOG_MODES, SIDEBAND_RULES, ANALOG_VS_DIGITAL}
   + 路由外壳追加的「自测 3 题」（/analog-modes → 调制）与「相关主题」。
   版面：页头（带宽谱）→ 模式机架（5 模式 × 7 字段，共用一条对数带宽尺）
        → 边带惯例（10MHz 分界双泳道 + 特殊波段 + 适用范围）
        → 模拟 vs 数字 → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   5 条模式的 7 个字段是 crates/core 的逐字快照；边带 4 条、对比 2 组同样逐字照录。
   带宽条、三泳道与波形示意只是呈现派生：原文读数仍在每行右侧与每段正文里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-analog-modes-page-redesign.md。 */

/* crates/core/src/analog_modes.rs::ANALOG_MODES（5 条，字段逐字照录）。
   bar 只为带宽条的对数轴位置派生：{ from, to } = 范围；{ at } = 典型值（可有多个）。 */
S9.AM_MODES = [
  {
    name: '等幅电报',
    abbr: 'CW',
    emission: 'A1A',
    bandwidth: '100–300 Hz',
    desc: '键控载波通断，用莫尔斯电码通信。',
    pros: '带宽极窄、能量集中，弱信号下仍可抄收，穿透力强。',
    usage: '远距离 DX、弱信号、应急通信',
    bar: [{ from: 100, to: 300 }],
  },
  {
    name: '单边带',
    abbr: 'SSB',
    emission: 'J3E',
    bandwidth: '约 2.7 kHz',
    desc: '抑制载波与一个边带，只传一个边带（USB / LSB）。',
    pros: '功率利用率高，典型话音（单边带）条件下约为 AM 的 4 倍（经验值，随调制深度变化）。',
    usage: 'HF 话音通信主力',
    bar: [{ at: 2700 }],
  },
  {
    name: '双边带调幅',
    abbr: 'AM',
    emission: 'A3E',
    bandwidth: '约 6 kHz',
    desc: '载波加两个边带，设备简单。',
    pros: '音质好、解调简单。',
    usage: '广播、航空、部分业余通信',
    bar: [{ at: 6000 }],
  },
  {
    name: '调频',
    abbr: 'FM',
    emission: 'F3E',
    bandwidth: '12.5 / 25 kHz',
    desc: '频率调制，抗干扰能力强。',
    pros: '音质好、有捕获效应，强信号压制弱信号。',
    usage: 'VHF/UHF 本地、中继台',
    bar: [{ at: 12500 }, { at: 25000 }],
  },
  {
    name: '慢扫描电视',
    abbr: 'SSTV',
    emission: 'F3F',
    bandwidth: '约 2.5 kHz',
    desc: '用语音信道传输静止图像。',
    pros: '可在 SSB 带宽内传图。',
    usage: '图像传输、通联奖状',
    bar: [{ at: 2500 }],
  },
];

/* crates/core/src/analog_modes.rs::SIDEBAND_RULES（4 条，顺序与原文照录）。
   前 3 条按 10MHz 分界与「特殊波段」分三泳道；第 4 条是适用范围，整段照录。 */
S9.AM_SIDEBAND = [
  '10 MHz 以下（80m、40m 等）惯例使用 LSB（下边带）。',
  '10 MHz 以上（20m、15m、10m 等）惯例使用 USB（上边带）。',
  'VHF/UHF 及 60m、30m 等特殊波段统一使用 USB。',
  '边带约定只针对话音类模式。CW 无上下边带之分，工作在载波频率附近（靠音频差拍听音调）；数据模式不能一概说「不使用边带约定」—— FT8 / FT4 / JS8 / WSPR 等 WSJT-X 系模式各波段统一用 USB，10MHz 以下也不例外；PSK31 多数软件默认 USB，但 40m 及以下仍有 LSB 惯例；SSTV / RTTY 等仍按所在波段的 LSB / USB 惯例。',
];

/* 泳道头只做扫读：波段名从条文括注里取出，条文仍整句显示。 */
S9.AM_SIDE_LANES = [
  { id: 'lsb', side: 'LSB', freq: '10MHz 以下', bands: ['80m', '40m'] },
  { id: 'usb', side: 'USB', freq: '10MHz 以上', bands: ['20m', '15m', '10m'] },
];

/* crates/core/src/analog_modes.rs::ANALOG_VS_DIGITAL（2 组，顺序照录）。 */
S9.AM_VS_DIGITAL = [
  ['模拟模式', '连续波形承载信息，设备简单、话音自然，但抗噪声相对弱。'],
  ['数字模式', '离散编码，弱信号解码能力强、带宽窄，适合数据与远距离。'],
];

/* 对数带宽轴：100Hz–30kHz。条与刻度共用同一个位置函数，读数不参与换算。 */
S9.AM_BW_MIN = 100;
S9.AM_BW_MAX = 30000;
S9.AM_TICKS = [
  { hz: 100, label: '100Hz', major: 1 },
  { hz: 300, label: '300', major: 0 },
  { hz: 1000, label: '1k', major: 1 },
  { hz: 3000, label: '3k', major: 0 },
  { hz: 10000, label: '10k', major: 1 },
  { hz: 30000, label: '30k', major: 1 },
];
S9.amPos = (hz) => (Math.log10(hz) - Math.log10(S9.AM_BW_MIN))
  / (Math.log10(S9.AM_BW_MAX) - Math.log10(S9.AM_BW_MIN)) * 100;

S9.amTicks = (forTrack) => S9.AM_TICKS.map((t) => (forTrack
  ? `<i class="s9-am-grid" data-major="${t.major}" style="left:${S9.amPos(t.hz).toFixed(2)}%" aria-hidden="true"></i>`
  : `<i class="s9-am-axis-tick" data-major="${t.major}" style="left:${S9.amPos(t.hz).toFixed(2)}%" aria-hidden="true"><span>${t.label}</span></i>`)).join('');

S9.amBar = (segments) => segments.map((seg) => {
  if (seg.from !== undefined) {
    const l = S9.amPos(seg.from);
    const r = S9.amPos(seg.to);
    return `<i class="s9-am-bar" data-kind="span" style="left:${l.toFixed(2)}%;width:${(r - l).toFixed(2)}%"></i>`;
  }
  return `<i class="s9-am-bar" data-kind="point" style="left:${S9.amPos(seg.at).toFixed(2)}%"></i>`;
}).join('');

S9.B.pg_analog_modes = () => {
  const modes = S9.AM_MODES;
  const rules = S9.AM_SIDEBAND;
  const lanes = S9.AM_SIDE_LANES;
  const compare = S9.AM_VS_DIGITAL;
  const contract = S9.routeDataContract('/analog-modes', 'modes');
  const count = `${modes.length} 模式 · ${rules.length} 条惯例 · ${compare.length} 组对比`;

  const head = `<div class="s9-am-head" ${S9.attrI(1)}>
    <div class="s9-am-head-main">
      <span class="s9-am-kicker s9-mono">MODES / ANALOG</span>
      <div class="s9-am-title-row">
        <h2 class="s9-h s9-am-title">模拟模式</h2>
        <span class="s9-am-title-en s9-mono">ANALOG MODES</span>
        <span class="s9-am-count s9-mono">${count}</span>
      </div>
      <p class="s9-am-sub">CW 等幅波 · SSB 单边带 · AM 调幅 · FM 调频 · SSTV 慢扫描电视</p>
      <p class="s9-am-scope">只做传统模拟话音与电报模式的速查：名称 / 发射类别 / 典型带宽 / 说明 / 特点 / 典型用途。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。</p>
    </div>
    <div class="s9-am-head-side">
      <div class="s9-am-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-am-spectrum">
        <div class="s9-am-spectrum-head"><span>带宽谱 / BANDWIDTH</span><span class="s9-mono">100Hz–30k · 对数轴</span></div>
        ${modes.map((m) => `<div class="s9-am-spec-row">
          <span class="s9-am-spec-abbr s9-mono">${m.abbr}</span>
          <span class="s9-am-spec-track" aria-hidden="true">${S9.amTicks(true)}${S9.amBar(m.bar)}</span>
          <span class="s9-am-spec-value s9-mono">${escText(m.bandwidth)}</span>
        </div>`).join('')}
      </div>
    </div>
  </div>`;

  const modeRow = (m, i) => `<article class="s9-am-mode" data-mode="${m.abbr.toLowerCase()}">
    <span class="s9-am-mode-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <div class="s9-am-mode-id">
      <h3 class="s9-am-mode-name">${escText(m.name)}</h3>
      <span class="s9-am-mode-abbr s9-mono">${escText(m.abbr)}</span>
      <span class="s9-am-emission-label">发射类别</span>
      <span class="s9-am-emission s9-mono">${escText(m.emission)}</span>
    </div>
    <div class="s9-am-mode-readout">
      <span class="s9-am-bw-label">典型带宽</span>
      <span class="s9-am-bw-value s9-mono">${escText(m.bandwidth)}</span>
    </div>
    <div class="s9-am-bw">
      <span class="s9-am-track" aria-hidden="true">${S9.amTicks(true)}${S9.amBar(m.bar)}</span>
    </div>
    <div class="s9-am-mode-text">
      <div class="s9-am-field s9-am-field--desc">
        <span class="s9-am-field-label">说明</span>
        <p class="s9-am-field-value">${escText(m.desc)}</p>
      </div>
      <div class="s9-am-field">
        <span class="s9-am-field-label">特点</span>
        <p class="s9-am-field-value">${escText(m.pros)}</p>
      </div>
      <div class="s9-am-field">
        <span class="s9-am-field-label">典型用途</span>
        <p class="s9-am-field-value">${escText(m.usage)}</p>
      </div>
    </div>
  </article>`;

  const rack = `${F.panel('', '', `
    <div class="s9-am-axis">
      <div class="s9-am-axis-top">
        <span class="s9-am-axis-title">带宽 / BANDWIDTH</span>
        <span class="s9-am-axis-note s9-mono">对数轴 · 100Hz–30kHz</span>
      </div>
      <div class="s9-am-axis-track" aria-hidden="true">${S9.amTicks(false)}</div>
    </div>
    <div class="s9-am-modes">${modes.map(modeRow).join('')}</div>
    <div class="s9-am-panel-foot">${F.note('带宽条按 core 带宽字符串派生：范围画成横条、典型值画成刻度；右侧读数与原文逐字照录，两者冲突时以读数为准。')}</div>
  `, { className: 's9-am-rack', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('模式机架 / MODE RACK', `${modes.length} 模式 · 7 字段 · 同一把对数尺`) })}`;

  const lane = (l, i) => `<article class="s9-am-lane" data-lane="${l.id}">
    <header class="s9-am-lane-head">
      <span class="s9-am-lane-side s9-mono">${l.side}</span>
      <span class="s9-am-lane-freq">${l.freq}</span>
      <span class="s9-am-lane-bands s9-mono" aria-hidden="true">${l.bands.map((b) => `<i>${b}</i>`).join('')}</span>
    </header>
    <p class="s9-am-lane-text">${escText(rules[i])}</p>
  </article>`;

  const special = `<article class="s9-am-lane" data-lane="special">
    <header class="s9-am-lane-head">
      <span class="s9-am-lane-side s9-mono">USB</span>
      <span class="s9-am-lane-freq">特殊波段</span>
      <span class="s9-am-lane-flag">统一使用</span>
    </header>
    <p class="s9-am-lane-text">${escText(rules[2])}</p>
  </article>`;

  const side = `${F.panel('', '', `
    <div class="s9-am-side-grid">
      ${lane(lanes[0], 0)}
      <div class="s9-am-hinge" aria-hidden="true">
        <span class="s9-am-hinge-label s9-mono">10 MHz</span>
        <span class="s9-am-hinge-line"></span>
        <span class="s9-am-hinge-cap">分界</span>
      </div>
      ${lane(lanes[1], 1)}
      ${special}
    </div>
    <div class="s9-am-side-note">
      <span class="s9-am-note-badge s9-mono">注</span>
      <div class="s9-am-note-main">
        <span class="s9-am-note-label">边带约定的适用范围</span>
        <p class="s9-am-note-text">${escText(rules[3])}</p>
      </div>
    </div>
  `, { className: 's9-am-side', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('边带惯例 / SIDEBAND', `${rules.length} 条 · 按 10MHz 分界`) })}`;

  const glyph = (kind) => (kind === 'analog'
    ? '<svg class="s9-am-compare-glyph" viewBox="0 0 96 44" fill="none" aria-hidden="true"><path d="M2 22C10 6 18 6 26 22S42 38 50 22S66 6 74 22S86 30 94 22" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>'
    : '<svg class="s9-am-compare-glyph" viewBox="0 0 96 44" fill="none" aria-hidden="true"><path d="M2 30H14V14H26V36H38V8H50V26H62V18H74V34H86V22H94" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path></svg>');

  const compareBlock = `${F.panel('', '', `
    <div class="s9-am-compare-grid">
      ${compare.map(([title, text], i) => `<article class="s9-am-compare-card" data-kind="${i === 0 ? 'analog' : 'digital'}">
        ${glyph(i === 0 ? 'analog' : 'digital')}
        <div class="s9-am-compare-main">
          <h3 class="s9-am-compare-title">${escText(title)}</h3>
          <p class="s9-am-compare-text">${escText(text)}</p>
        </div>
      </article>`).join('')}
    </div>
    <div class="s9-am-panel-foot">${F.note('波形示意是呈现派生：连续波形 / 离散编码，仅用于区分两类模式，不表示具体调制参数。')}</div>
  `, { className: 's9-am-compare', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('模拟 vs 数字 / ANALOG vs DIGITAL', `${compare.length} 组 · 一句话对比`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-am-after-body">
      <div class="s9-am-after-cell">
        <span class="s9-am-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /analog-modes → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-am-after-cell">
        <span class="s9-am-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">数字模式 / 常用频率 / 收发信机；跳转后离开本页。</p>
      </div>
    </div>
    <div class="s9-am-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-am-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-am-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-am-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-am-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-am-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '页头左文右带宽谱；机架 5 行，序号沟槽 + 同一把对数尺；边带 2 泳道 + 10MHz 分界 + 特殊波段整行；对比 2 列。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '带宽谱收起（机架自带上轴）；读数收窄到 150px；说明 / 特点 / 用途改纵排；边带仍两列，分界变窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '机架单列：序号内联、读数跟在名称后、带宽条整宽；边带纵排，10MHz 分界转横向；对比纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-am-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-am-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-am-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('模式表'), `${modes.length} 条 × 7 字段：name / abbr / emission / bandwidth / desc / pros / usage`, 'ham_web_core::analog_modes::ANALOG_MODES', F.badge('静态数据', 'accent')],
          [F.mono('边带惯例'), `${rules.length} 条：3 条分界 + 1 条适用范围`, 'ham_web_core::analog_modes::SIDEBAND_RULES', F.badge('静态数据', 'accent')],
          [F.mono('模拟 / 数字'), `${compare.length} 组：标题 + 一句话`, 'ham_web_core::analog_modes::ANALOG_VS_DIGITAL', F.badge('静态数据', 'accent')],
          [F.mono('带宽轴'), '100Hz–30kHz 对数轴；范围 / 典型值两种条', '设计板派生 · 不改写 bandwidth 原文', F.badge('派生')],
          [F.mono('三泳道'), 'LSB / USB / 特殊波段；波段名取自条文括注', '设计板派生 · 条文整句照录', F.badge('派生')],
          [F.mono('页尾自测'), '/analog-modes → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), '数字模式 / 常用频率 / 收发信机', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'analog_modes.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（analog_modes_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-am-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-am-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 模式机架 → 边带惯例 → 模拟 vs 数字 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${modes.length} 模式 × 7 字段 + ${rules.length} 条边带惯例 + ${compare.length} 组对比；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/modes 数字模式；/frequencies 常用频率；/transceiver 收发信机。本页只做模拟模式速查。'],
          ['覆盖路由', '/analog-modes · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-am-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-am-page">
    ${head}
    ${rack}
    ${side}
    ${compareBlock}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
