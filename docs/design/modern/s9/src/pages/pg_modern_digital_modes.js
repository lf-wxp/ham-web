/* S9 CONSOLE · s9/src/pages/pg_modern_digital_modes.js · 现代数字模式（/modern-digital-modes）页面级板
   功能基线：crates/app/src/pages/modern_digital_modes.rs
   + crates/core/src/modern_digital_modes.rs::{MODERN_DIGITAL_CONCEPTS, MODERN_DIGITAL_TABLE, MODERN_DIGITAL_TIPS}
   + 路由外壳：本路由未登记 TopicQuiz / RelatedTopics，页尾不追加块。
   版面：页头（用途分流）→ 模式台（数据 / 邮件 3 + 数字语音 2，共用 50Hz–20kHz 对数尺）
        → 共用底座（Codec2 / ARQ）→ 要点 5 条 → 页尾说明 → 版式状态 / 数据契约 / 族级参考。

   5 条模式的 3 个字段、7 个核心概念与 5 条要点都是 crates/core 的逐字快照。
   用途分路、开源 / 闭源徽标、带宽条与底座关系只是呈现派生：原文整句仍在模式卡右栏与读数行。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾也没有外壳块。 */

/* crates/core/src/modern_digital_modes.rs::MODERN_DIGITAL_CONCEPTS（7 条，字段逐字照录）。 */
S9.MDM_CONCEPTS = [
  ['JS8Call', '基于 FT8 信号结构的弱信号键盘聊天：15 秒帧、约 50 Hz 带宽，支持自由文本、消息转发与组网，是应急通信（NBEMS）常用的开源软件。'],
  ['FreeDV', '基于开源 Codec2 声码器的 HF 数字语音，约 1.1 kHz 带宽，用数字方式在窄带信道里传话音，低信噪比下比 SSB 更可懂。'],
  ['VARA', 'EA5HVK 开发的自适应速率 ARQ 调制解调器（VARA HF / VARA FM），基于 OFDM；Winlink 邮件与文件传输的主力，闭源但免费、仅 Windows。'],
  ['ARDOP', 'Amateur Radio Digital Open Protocol，Winlink 团队发起的开源 ARQ 数据协议，声卡实现，可作为 PACTOR 的开源替代；开发重心已让位于 VARA。'],
  ['M17', '完全开源的新一代数字语音与数据协议，基于 Codec2 声码器，4FSK、4800 符号/秒、约 9 kHz，是 VHF/UHF 上 DMR / C4FM 的开放替代方案。'],
  ['Codec2 声码器', '开源的低比特率语音声码器，把话音压到几百到几千比特每秒；FreeDV 与 M17 共用，是两者「开源数字语音」的技术基座。'],
  ['ARQ', '自动重传请求：接收方校验发现错误就要求重发，直到完整收到。邮件、文件这类「一个比特都不能错」的传输靠它保证完整。'],
];

/* crates/core/src/modern_digital_modes.rs::MODERN_DIGITAL_TABLE（5 条 × 3 字段，逐字照录）。 */
S9.MDM_TABLE = [
  ['JS8Call', '数据 · 约 50 Hz', '开源；弱信号键盘聊天、消息转发，应急 NBEMS。'],
  ['FreeDV', '数字语音 · 约 1.1 kHz', '开源（Codec2）；HF 窄带数字话音。'],
  ['VARA', '数据 · 约 500 Hz / 2.3 kHz', '闭源（免费，仅 Windows）；Winlink 邮件、文件，自适应速率。'],
  ['ARDOP', '数据 · 约 500 Hz / 1.6 kHz', '开源；Winlink 邮件，可替代 PACTOR。'],
  ['M17', '数字语音 / 数据 · 约 9 kHz', '开源（Codec2）；VHF/UHF 数字语音，替代 DMR / C4FM。'],
];

/* crates/core/src/modern_digital_modes.rs::MODERN_DIGITAL_TIPS（5 条，顺序照录）。 */
S9.MDM_TIPS = [
  '它们不互通：同为数字语音的 FreeDV 与 M17、同为邮件的 VARA 与 ARDOP，都只能和同模式的台站通信。',
  '开源与闭源的差别：FreeDV / M17 / ARDOP / JS8Call 开源、可审计；VARA 闭源但免费、目前只有 Windows。',
  '应急通信两条线：JS8Call 弱信号组网聊天，Winlink（VARA / ARDOP）收发邮件。',
  '数字语音按频段选：HF 用 FreeDV，VHF/UHF 用 M17（或各厂家的 DMR / C4FM）。',
  '选哪个先看对端用什么：这些模式都是「两端得一致」，不是通用通话模式。',
];

/* 5 条模式的呈现顺序：沿用 core 概念与对比表的起始顺序（JS8Call 先出现），按用途分两路。
   每条的 desc / typeBw / use 与上面的概念、对比表逐字对应；license / platform / bar 是呈现派生。 */
S9.MDM_MODES = [
  {
    key: 'js8call',
    no: 1,
    name: 'JS8Call',
    lane: 'data',
    type: '数据',
    typeKind: 'data',
    typeBw: '数据 · 约 50 Hz',
    use: '开源；弱信号键盘聊天、消息转发，应急 NBEMS。',
    license: '开源',
    licenseTone: 'green',
    bar: [{ at: 50 }],
  },
  {
    key: 'vara',
    no: 2,
    name: 'VARA',
    lane: 'data',
    type: '数据',
    typeKind: 'data',
    typeBw: '数据 · 约 500 Hz / 2.3 kHz',
    use: '闭源（免费，仅 Windows）；Winlink 邮件、文件，自适应速率。',
    license: '闭源 · 免费',
    licenseTone: 'gold',
    platform: 'Windows',
    bar: [{ at: 500 }, { at: 2300 }],
  },
  {
    key: 'ardop',
    no: 3,
    name: 'ARDOP',
    lane: 'data',
    type: '数据',
    typeKind: 'data',
    typeBw: '数据 · 约 500 Hz / 1.6 kHz',
    use: '开源；Winlink 邮件，可替代 PACTOR。',
    license: '开源',
    licenseTone: 'green',
    bar: [{ at: 500 }, { at: 1600 }],
  },
  {
    key: 'freedv',
    no: 4,
    name: 'FreeDV',
    lane: 'voice',
    type: '数字语音',
    typeKind: 'voice',
    typeBw: '数字语音 · 约 1.1 kHz',
    use: '开源（Codec2）；HF 窄带数字话音。',
    license: '开源',
    licenseTone: 'green',
    bar: [{ at: 1100 }],
  },
  {
    key: 'm17',
    no: 5,
    name: 'M17',
    lane: 'voice',
    type: '语音 / 数据',
    typeKind: 'mixed',
    typeBw: '数字语音 / 数据 · 约 9 kHz',
    use: '开源（Codec2）；VHF/UHF 数字语音，替代 DMR / C4FM。',
    license: '开源',
    licenseTone: 'green',
    bar: [{ at: 9000 }],
  },
];

S9.MDM_LANES = [
  { id: 'data', title: '数据 / 邮件', en: 'DATA / MAIL', modes: ['js8call', 'vara', 'ardop'] },
  { id: 'voice', title: '数字语音', en: 'DIGITAL VOICE', modes: ['freedv', 'm17'] },
];

/* 共用底座（2 条核心概念）。供给关系取自概念原文，不新增模式字段。 */
S9.MDM_FOUNDATIONS = [
  {
    key: 'codec2',
    name: 'Codec2 声码器',
    tag: '开源',
    tagTone: 'green',
    kind: '声码器',
    feeds: ['FreeDV', 'M17'],
  },
  {
    key: 'arq',
    name: 'ARQ',
    tag: '机制',
    tagTone: 'blue',
    kind: '协议',
    feeds: ['VARA', 'ARDOP'],
  },
];

/* 要点标签是呈现派生；5 条正文保持原文顺序。 */
S9.MDM_RULE_TAGS = ['互通', '许可', '应急', '频段', '对端'];

/* 50Hz–20kHz 对数带宽轴：单值画刻度、双档画两个刻度；读数不参与换算。 */
S9.MDM_BW_MIN = 50;
S9.MDM_BW_MAX = 20000;
S9.MDM_TICKS = [
  { hz: 50, label: '50Hz', major: 1, minor: 0 },
  { hz: 100, label: '100', major: 0, minor: 1 },
  { hz: 300, label: '300', major: 0, minor: 1 },
  { hz: 500, label: '500', major: 1, minor: 0 },
  { hz: 1000, label: '1k', major: 1, minor: 0 },
  { hz: 2000, label: '2k', major: 0, minor: 1 },
  { hz: 5000, label: '5k', major: 1, minor: 0 },
  { hz: 10000, label: '10k', major: 1, minor: 0 },
  { hz: 20000, label: '20k', major: 1, minor: 0 },
];
S9.mdmPos = (hz) => (Math.log10(hz) - Math.log10(S9.MDM_BW_MIN))
  / (Math.log10(S9.MDM_BW_MAX) - Math.log10(S9.MDM_BW_MIN)) * 100;

S9.mdmTicks = (forTrack) => S9.MDM_TICKS.map((t) => (forTrack
  ? `<i class="s9-mdm-grid" data-major="${t.major}" style="left:${S9.mdmPos(t.hz).toFixed(2)}%" aria-hidden="true"></i>`
  : `<i class="s9-mdm-axis-tick" data-major="${t.major}" data-minor="${t.minor}" style="left:${S9.mdmPos(t.hz).toFixed(2)}%" aria-hidden="true"><span>${t.label}</span></i>`)).join('');

S9.mdmBar = (segments) => segments.map((seg) => {
  const left = S9.mdmPos(seg.at);
  const edge = seg.at === S9.MDM_BW_MIN ? ' data-edge="low"' : '';
  return `<i class="s9-mdm-mark" style="left:${left.toFixed(2)}%"${edge}></i>`;
}).join('');

S9.B.pg_modern_digital_modes = () => {
  const modes = S9.MDM_MODES;
  const concepts = S9.MDM_CONCEPTS;
  const tips = S9.MDM_TIPS;
  const lanes = S9.MDM_LANES;
  const foundations = S9.MDM_FOUNDATIONS;
  const contract = S9.routeDataContract('/modern-digital-modes', 'modes');
  const count = `${modes.length} 模式 · ${concepts.length} 概念 · ${tips.length} 条要点`;
  const byKey = Object.fromEntries(modes.map((m) => [m.key, m]));
  const conceptBy = Object.fromEntries(concepts);
  const openCount = modes.filter((m) => m.licenseTone === 'green').length;
  const closed = modes.find((m) => m.licenseTone !== 'green');
  const fedCount = new Set(foundations.flatMap((f) => f.feeds)).size;

  const head = `<div class="s9-mdm-head" ${S9.attrI(1)}>
    <div class="s9-mdm-head-main">
      <span class="s9-mdm-kicker s9-mono">MODES / MODERN DIGITAL</span>
      <div class="s9-mdm-title-row">
        <h2 class="s9-h s9-mdm-title">现代数字模式</h2>
        <span class="s9-mdm-title-en s9-mono">MODERN DIGITAL MODES</span>
        <span class="s9-mdm-count s9-mono">${count}</span>
      </div>
      <p class="s9-mdm-sub">JS8Call / FreeDV / VARA / ARDOP / M17</p>
      <p class="s9-mdm-scope">只做五种现代数字模式的概念、类型与带宽、开源与用途、要点速查；不展开具体软件安装、通联流程或 Winlink 配置。页尾没有「自测 3 题」与「相关主题」：本路由未登记这两个外壳块。</p>
    </div>
    <div class="s9-mdm-head-side">
      <div class="s9-mdm-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-mdm-routes">
        <div class="s9-mdm-routes-head"><span>用途分流 / ROUTES</span><span class="s9-mono">${modes.length} 模式</span></div>
        <div class="s9-mdm-split" aria-hidden="true">
          ${lanes.map((l) => `<i data-lane="${l.id}" style="width:${(l.modes.length / modes.length * 100).toFixed(2)}%"></i>`).join('')}
        </div>
        ${lanes.map((l) => `<div class="s9-mdm-route-row" data-lane="${l.id}">
          <i class="s9-mdm-route-dot" aria-hidden="true"></i>
          <span class="s9-mdm-route-name">${l.title}</span>
          <span class="s9-mdm-route-count s9-mono">${l.modes.length}</span>
          <span class="s9-mdm-route-list s9-mono">${l.modes.map((k) => byKey[k].name).join(' · ')}</span>
        </div>`).join('')}
        <div class="s9-mdm-route-row" data-lane="base">
          <i class="s9-mdm-route-dot" aria-hidden="true"></i>
          <span class="s9-mdm-route-name">共用底座</span>
          <span class="s9-mdm-route-count s9-mono">${foundations.length}</span>
          <span class="s9-mdm-route-list s9-mono">${foundations.map((f) => f.name.replace(' 声码器', '')).join(' · ')}</span>
        </div>
        <div class="s9-mdm-license-line">
          <span class="s9-mdm-license-dot" data-tone="green" aria-hidden="true"></span><span>开源 ${openCount}</span>
          <span class="s9-mdm-license-dot" data-tone="gold" aria-hidden="true"></span><span>闭源 ${modes.length - openCount}</span>
          <span class="s9-mdm-license-note">${closed ? `${closed.name} ${closed.license.replace(' · ', '')} · 仅 ${closed.platform}` : ''}</span>
        </div>
      </div>
    </div>
  </div>`;

  const modeRow = (m) => `<article class="s9-mdm-mode" data-lane="${m.lane}" data-mode="${m.key}">
    <span class="s9-mdm-no s9-mono" aria-hidden="true">${pad(m.no)}</span>
    <div class="s9-mdm-id">
      <h3 class="s9-mdm-name">${escText(m.name)}</h3>
      <span class="s9-mdm-type" data-type="${m.typeKind}">${escText(m.type)}</span>
      <span class="s9-mdm-license" data-tone="${m.licenseTone}">${escText(m.license)}</span>
      ${m.platform ? `<span class="s9-mdm-platform s9-mono">${escText(m.platform)}</span>` : ''}
    </div>
    <div class="s9-mdm-readout">
      <span class="s9-mdm-readout-label">类型与带宽</span>
      <span class="s9-mdm-readout-value s9-mono">${escText(m.typeBw)}</span>
    </div>
    <div class="s9-mdm-bar"><span class="s9-mdm-track" aria-hidden="true">${S9.mdmTicks(true)}${S9.mdmBar(m.bar)}</span></div>
    <div class="s9-mdm-text">
      <div class="s9-mdm-field s9-mdm-field--desc">
        <span class="s9-mdm-field-label">概念</span>
        <p class="s9-mdm-field-value">${escText(conceptBy[m.name])}</p>
      </div>
      <div class="s9-mdm-field">
        <span class="s9-mdm-field-label">开源与用途</span>
        <p class="s9-mdm-field-value">${escText(m.use)}</p>
      </div>
    </div>
  </article>`;

  const lane = (l) => `<section class="s9-mdm-lane" data-lane="${l.id}" aria-label="${l.title}">
    <header class="s9-mdm-lane-head">
      ${F.iconSvg(l.id === 'data' ? 'grid' : 'volume', { className: 's9-mdm-lane-ico' })}
      <span class="s9-mdm-lane-title">${l.title}</span>
      <span class="s9-mdm-lane-en s9-mono">${l.en}</span>
      <span class="s9-mdm-lane-count s9-mono">${l.modes.length} 模式 · ${pad(byKey[l.modes[0]].no)}–${pad(byKey[l.modes[l.modes.length - 1]].no)}</span>
      ${l.id === 'voice' ? '<span class="s9-mdm-lane-note">M17 类型原文含「/ 数据」</span>' : ''}
    </header>
    ${l.modes.map((k) => modeRow(byKey[k])).join('')}
  </section>`;

  const rack = `${F.panel('', '', `
    <div class="s9-mdm-axis">
      <div class="s9-mdm-axis-top">
        <span class="s9-mdm-axis-title">带宽 / BANDWIDTH</span>
        <span class="s9-mdm-axis-note s9-mono">对数轴 · 50Hz–20kHz</span>
      </div>
      <div class="s9-mdm-axis-track" aria-hidden="true">${S9.mdmTicks(false)}</div>
    </div>
    ${lanes.map(lane).join('')}
    <div class="s9-mdm-panel-foot">${F.note('模式卡把旧页的「核心概念」与「模式对比」合成一处：概念原文在左栏，类型与带宽在读数行，开源与用途在右栏；5 条模式与 5 行对比的字符串一一对应，整句照录，不删不并句。带宽条按字符串派生：单值画刻度、双档画两个刻度；右侧读数与原文逐字一致，冲突时以读数为准。')}</div>
  `, { className: 's9-mdm-rack', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('模式台 / MODE BAYS', `${modes.length} 模式 · ${lanes.length} 路 · 同一把对数尺`) })}`;

  const foundation = (f) => `<article class="s9-mdm-found" data-tone="${f.key === 'codec2' ? 'accent' : 'blue'}">
    <header class="s9-mdm-found-head">
      <h3 class="s9-mdm-found-name">${escText(f.name)}</h3>
      <span class="s9-mdm-found-tag" data-tone="${f.tagTone}">${escText(f.tag)}</span>
      <span class="s9-mdm-found-kind">${escText(f.kind)}</span>
    </header>
    <p class="s9-mdm-found-desc">${escText(conceptBy[f.name])}</p>
    <div class="s9-mdm-found-foot">
      <span class="s9-mdm-found-label">供给</span>
      ${f.feeds.map((n) => `<span class="s9-mdm-found-chip s9-mono">${escText(n)}</span>`).join('')}
    </div>
  </article>`;

  const found = `${F.panel('', '', `
    <div class="s9-mdm-found-grid">${foundations.map(foundation).join('')}</div>
    <div class="s9-mdm-panel-foot">${F.note('底座关系取自概念原文：FreeDV / M17 共用 Codec2，VARA / ARDOP 依赖 ARQ；JS8Call 基于 FT8 信号结构（见 01 概念原文），不属于这两条底座，因此底座面板只连 4 个模式。')}</div>
  `, { className: 's9-mdm-found-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('共用底座 / FOUNDATIONS', `${foundations.length} 概念 · ${fedCount} 模式共用`) })}`;

  const rule = (text, i) => `<article class="s9-mdm-rule" data-rule="${i + 1}">
    <span class="s9-mdm-rule-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-mdm-rule-tag">${escText(S9.MDM_RULE_TAGS[i])}</span>
    <p class="s9-mdm-rule-text">${escText(text)}</p>
  </article>`;

  const rules = `${F.panel('', '', `
    <div class="s9-mdm-rules">${tips.map(rule).join('')}</div>
    <div class="s9-mdm-panel-foot">${F.note('标签（互通 / 许可 / 应急 / 频段 / 对端）是呈现派生；5 条正文逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-mdm-rules-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('要点 / KEY POINTS', `${tips.length} 条 · 原文顺序`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-mdm-after-body">
      <div class="s9-mdm-after-card">
        <span class="s9-mdm-after-mark s9-mono" aria-hidden="true">—</span>
        <div>
          <h3 class="s9-mdm-after-title">自测 3 题 · 相关主题：不出现</h3>
          <p class="s9-mdm-after-text">/modern-digital-modes 不在 topic_quiz::TOPIC_TOPS 与 related::RELATED 中：页尾不追加自测与相关主题；本页最后一块是「要点」。站点页脚由外壳承担，本板不画。</p>
        </div>
      </div>
    </div>
  `, { className: 's9-mdm-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '本路由无外壳块') })}`;

  const wire = (kind) => `<div class="s9-mdm-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-mdm-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-mdm-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-mdm-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '页头左文右用途分流；模式台 2 路 5 行，序号沟槽 + 同一把对数尺；概念 / 开源与用途两列；底座 2 列；要点 5 行。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '用途分流移到页头下方；读数收窄到 210px；概念与开源用途改纵排；底座仍 2 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '模式行单列：序号内联、读数跟在名称后、带宽条整宽；底座与要点纵排；用途分流纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '无外壳块', '本路由未登记自测与相关主题，页尾只留一块说明；站点页脚由外壳承担。', 'after')}
    </div>
    <div class="s9-mdm-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-mdm-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾说明') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-mdm-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('模式表'), `${modes.length} 条 × 3 字段：模式 / 类型与带宽 / 开源与用途`, 'ham_web_core::modern_digital_modes::MODERN_DIGITAL_TABLE', F.badge('静态数据', 'accent')],
          [F.mono('核心概念'), `${concepts.length} 条：5 模式 + Codec2 + ARQ`, 'ham_web_core::modern_digital_modes::MODERN_DIGITAL_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('要点'), `${tips.length} 条，顺序照录`, 'ham_web_core::modern_digital_modes::MODERN_DIGITAL_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('带宽轴'), '50Hz–20kHz 对数轴；单值 / 双档两种形状', '设计板派生 · 不改写类型与带宽原文', F.badge('派生')],
          [F.mono('用途分路'), '数据 / 邮件 3 · 数字语音 2；M17 原文含「/ 数据」', '设计板派生 · 类型与带宽整句照录', F.badge('派生')],
          [F.mono('开源 / 闭源'), '4 开源 · 1 闭源免费（VARA）', '设计板派生 · 开源与用途整句照录', F.badge('派生')],
          [F.mono('共用底座'), 'Codec2 → FreeDV / M17；ARQ → VARA / ARDOP', '设计板派生 · 概念原文的供给关系', F.badge('派生')],
          [F.mono('页尾自测'), '/modern-digital-modes 未登记 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS', F.badge('不出现')],
          [F.mono('相关主题'), '/modern-digital-modes 未登记 RELATED', 'core::related::RELATED', F.badge('不出现')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'modern_digital_modes.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空；本页无加载 / 错误态', 'crates/core 常量', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-mdm-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-mdm-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 模式台 → 共用底座 → 要点 → 页尾说明 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${modes.length} 模式 × 3 字段 + ${concepts.length} 概念 + ${tips.length} 条要点；按用途分两路，共用一条 50Hz–20kHz 对数尺；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/modes 数字模式总览；/analog-modes 模拟模式；/ft8 FT8 / FT4；/winlink 邮件网关；/dv-network 数字语音组网。本页只做 5 个现代数字模式速查。'],
          ['覆盖路由', '/modern-digital-modes · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-mdm-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-mdm-page">
    ${head}
    ${rack}
    ${found}
    ${rules}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
