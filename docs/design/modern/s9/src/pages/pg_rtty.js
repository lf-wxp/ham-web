/* S9 CONSOLE · s9/src/pages/pg_rtty.js · RTTY 无线电传 / PSK31（/rtty）页面级板
   功能基线：crates/app/src/pages/rtty/pixel.rs（重构前为 pages/rtty.rs）
   + crates/core/src/rtty.rs::{RTTY_MODES, RTTY_FREQS, RTTY_TIPS}
   + 路由外壳追加的「自测 3 题」（/rtty → 调制）与「相关主题」。
   版面：页头（双通道监看 RTTY / PSK31）→ 模式带（共用 0–70 波特速度尺 + 5 条模式）
        → 波段梯（5 个常用频率）/ 操作纸条（4 条）→ 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   5 条模式的 3 个字段、5 个频率与 4 条要点都是 crates/core 的逐字快照。
   速度尺、族标签、信号条、波段徽标、操作域与关键词 chip 只是呈现派生：
   原文整句仍在每条模式、每个频率与每条要点里。页面本身没有输入、判分、筛选、详情、
   存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-rtty-page-redesign.md。 */

/* crates/core/src/rtty.rs::RTTY_MODES（5 条，字段逐字照录）。 */
S9.RTTY_MODES = [
  ['RTTY', '无线电传', '45.45 波特、170Hz 频移，竞赛主力模式。'],
  ['PSK31', '相移键控', '31.25 波特窄带，适合弱信号键盘聊天。'],
  ['PSK63', '高速相移键控', '62.5 波特，竞赛时速度翻倍。'],
  ['JT65', '弱信号', '1 分钟一个周期，用于 EME 与小功率远距离。'],
  ['JS8Call', '弱信号聊天', '基于 FT8 信号结构，支持实时文字对话。'],
];

/* crates/core/src/rtty.rs::RTTY_FREQS（5 条，顺序与读数照录）。 */
S9.RTTY_FREQS = [
  ['3.580 MHz', '80m RTTY。'],
  ['7.043 MHz', '40m RTTY（中国）。'],
  ['14.080 MHz', '20m RTTY。'],
  ['21.080 MHz', '15m RTTY。'],
  ['28.080 MHz', '10m RTTY。'],
];

/* crates/core/src/rtty.rs::RTTY_TIPS（4 条，顺序照录）。 */
S9.RTTY_TIPS = [
  '竞赛中 RTTY 常用「CQ TEST」加呼号，交换序号。',
  '控制音频驱动电平，避免过载导致信号失真。',
  'RTTY 用 FSK 或 AFSK，注意与收发信机选通配合。',
  'PSK31 功率无需太大，5–30W 足以稳定通联。',
];

/* 呈现派生：族标签与读数列只摘原文关键词，不改写说明。
   keyboard 走 0–70 波特速度尺；cycle / frame 不走波特轴，用定性轨道。 */
S9.RTTY_META = [
  { family: 'rtty', familyLabel: 'RTTY', baud: 45.45, readoutLabel: '速率 / RATE', readout: '45.45 波特', sub: '170Hz 频移', glyph: 'fsk' },
  { family: 'psk', familyLabel: 'PSK', baud: 31.25, readoutLabel: '速率 / RATE', readout: '31.25 波特', sub: '窄带', glyph: 'bpsk' },
  { family: 'psk', familyLabel: 'PSK', baud: 62.5, readoutLabel: '速率 / RATE', readout: '62.5 波特', sub: '速度翻倍', glyph: 'bpsk-fast' },
  { family: 'weak', familyLabel: '弱信号', baud: null, readoutLabel: '周期 / CYCLE', readout: '1 分钟周期', sub: 'EME · 小功率', glyph: 'cycle' },
  { family: 'weak', familyLabel: '弱信号', baud: null, readoutLabel: '帧 / FRAME', readout: 'FT8 结构', sub: '实时文字', glyph: 'frame' },
];

/* 4 条要点的操作域与关键词都取自条文原文，只用于扫读。 */
S9.RTTY_TIP_META = [
  { domain: 'contest', label: '竞赛', key: 'CQ TEST' },
  { domain: 'level', label: '电平', key: '音频驱动' },
  { domain: 'select', label: '选通', key: 'FSK / AFSK' },
  { domain: 'power', label: '功率', key: '5–30W' },
];

/* 速度尺：0–70 波特线性轴。三条键盘模式共用同一个位置函数。 */
S9.RTTY_SPEED_MAX = 70;
S9.RTTY_SPEED_TICKS = [
  { baud: 0, label: '0', major: 0 },
  { baud: 31.25, label: '31.25', major: 1 },
  { baud: 45.45, label: '45.45', major: 1 },
  { baud: 62.5, label: '62.5', major: 1 },
  { baud: 70, label: '70', major: 0 },
];
S9.rtSpeedPct = (baud) => (baud / S9.RTTY_SPEED_MAX) * 100;
S9.rtTicks = (forTrack) => S9.RTTY_SPEED_TICKS.map((t) => (forTrack
  ? `<i class="s9-rt-grid" data-major="${t.major}" style="left:${S9.rtSpeedPct(t.baud).toFixed(2)}%" aria-hidden="true"></i>`
  : `<i class="s9-rt-axis-tick" data-major="${t.major}" style="left:${S9.rtSpeedPct(t.baud).toFixed(2)}%" aria-hidden="true"><span>${t.label}</span></i>`)).join('');

S9.B.pg_rtty = () => {
  const modes = S9.RTTY_MODES;
  const freqs = S9.RTTY_FREQS;
  const tips = S9.RTTY_TIPS;
  const contract = S9.routeDataContract('/rtty', 'modes');
  const count = `${modes.length} 模式 · ${freqs.length} 频率 · ${tips.length} 条要点`;

  /* 页头双通道监看：方波 / 相移只是形态示意，读数仍取自模式说明。 */
  const trace = (kind) => (kind === 'fsk'
    ? `<svg viewBox="0 0 120 28" fill="none" aria-hidden="true">
        <path d="M0 8h120M0 20h120" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="2 3"></path>
        <path d="M0 20h12V8h12v12h12V8h12v12h12V8h12v12h12V8h12v12h12V8h12" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"></path>
      </svg>`
    : `<svg viewBox="0 0 120 28" fill="none" aria-hidden="true">
        <path d="M0 14h120" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="2 3"></path>
        <path d="M0 14c5-9 10-9 15 0s10 9 15 0 10-9 15 0 10 9 15 0c5 9 10 9 15 0s10-9 15 0 10 9 15 0 10-9 15 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>
        <path d="M60 2v24" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="2 3"></path>
      </svg>`);

  const head = `<div class="s9-rt-head" ${S9.attrI(1)}>
    <div class="s9-rt-head-main">
      <span class="s9-rt-kicker s9-mono">MODES / LEGACY DATA</span>
      <div class="s9-rt-title-row">
        <h2 class="s9-h s9-rt-title">RTTY / PSK31</h2>
        <span class="s9-rt-title-en s9-mono">RADIOTELETYPE / PSK31</span>
        <span class="s9-rt-count s9-mono">${count}</span>
      </div>
      <p class="s9-rt-sub">无线电传 · 相移键控 · 传统数据模式</p>
      <p class="s9-rt-scope">只做传统数据模式的速查：模式 / 别名 / 说明、常用频率、操作要点。PSK31 解码与数字模式总览属于相邻页面；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-rt-head-side">
      <div class="s9-rt-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-rt-monitor">
        <div class="s9-rt-monitor-head"><span>双通道监看 / DUAL TRACE</span><span class="s9-mono">波形示意</span></div>
        <div class="s9-rt-monitor-row" data-family="rtty">
          <span class="s9-rt-monitor-name s9-mono">RTTY</span>
          <span class="s9-rt-monitor-trace">${trace('fsk')}</span>
          <span class="s9-rt-monitor-read">
            <span class="s9-rt-monitor-baud s9-mono">45.45 波特</span>
            <span class="s9-rt-monitor-sub">170Hz 频移</span>
          </span>
        </div>
        <div class="s9-rt-monitor-row" data-family="psk">
          <span class="s9-rt-monitor-name s9-mono">PSK31</span>
          <span class="s9-rt-monitor-trace">${trace('bpsk')}</span>
          <span class="s9-rt-monitor-read">
            <span class="s9-rt-monitor-baud s9-mono">31.25 波特</span>
            <span class="s9-rt-monitor-sub">窄带</span>
          </span>
        </div>
      </div>
      ${F.note('波特 / 频移取自模式要点；波形只表示 FSK 双音与 PSK 相移，不表示实测频谱。')}
    </div>
  </div>`;

  const weakTrack = (kind) => (kind === 'cycle'
    ? `<span class="s9-rt-cycle" aria-hidden="true">
        <i class="s9-rt-cycle-cap"></i>
        <i class="s9-rt-cycle-line"></i>
        <em class="s9-rt-cycle-label s9-mono">1 分钟周期</em>
        <i class="s9-rt-cycle-line"></i>
        <i class="s9-rt-cycle-cap"></i>
      </span>`
    : `<span class="s9-rt-frame-wrap" aria-hidden="true">
        <span class="s9-rt-frame">${Array.from({ length: 12 }, (_, i) => `<i data-hit="${i === 4 || i === 5 ? 1 : 0}"></i>`).join('')}</span>
        <em class="s9-rt-frame-label s9-mono">FT8 信号结构</em>
      </span>`);

  const modeRow = ([name, alias, desc], i) => {
    const meta = S9.RTTY_META[i];
    const keyboard = meta.baud !== null;
    return `<article class="s9-rt-mode" data-family="${meta.family}" data-mode="${name.toLowerCase()}" aria-labelledby="rt-mode-${i}">
      <span class="s9-rt-mode-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-rt-mode-id">
        <h3 class="s9-rt-mode-name" id="rt-mode-${i}">${escText(name)}</h3>
        <span class="s9-rt-mode-alias">${escText(alias)}</span>
        <span class="s9-rt-mode-family s9-mono">${meta.familyLabel}</span>
      </div>
      <div class="s9-rt-mode-readout">
        <span class="s9-rt-readout-label">${meta.readoutLabel}</span>
        <span class="s9-rt-readout-value s9-mono">${escText(meta.readout)}</span>
        <span class="s9-rt-readout-sub">${escText(meta.sub)}</span>
      </div>
      <div class="s9-rt-mode-bar">
        ${keyboard
          ? `<span class="s9-rt-track" aria-hidden="true">${S9.rtTicks(true)}<i class="s9-rt-bar" style="left:${S9.rtSpeedPct(meta.baud).toFixed(2)}%"></i></span>`
          : weakTrack(meta.glyph)}
      </div>
      <div class="s9-rt-mode-text">
        <p class="s9-rt-desc">${escText(desc)}</p>
      </div>
    </article>`;
  };

  const divider = `<div class="s9-rt-divider" role="presentation">
    <span class="s9-rt-divider-label s9-mono">WEAK SIGNAL</span>
    <span class="s9-rt-divider-text">弱信号 / 不走波特轴 · 周期与帧结构</span>
  </div>`;

  const rack = `${F.panel('', '', `
    <div class="s9-rt-axis">
      <div class="s9-rt-axis-top">
        <span class="s9-rt-axis-title">键盘模式速度 / KEYBOARD SPEED</span>
        <span class="s9-rt-axis-note s9-mono">线性轴 · 0–70 波特</span>
      </div>
      <div class="s9-rt-axis-track" aria-hidden="true">${S9.rtTicks(false)}</div>
    </div>
    <div class="s9-rt-modes">
      ${modes.map((m, i) => `${i === 3 ? divider : ''}${modeRow(m, i)}`).join('')}
    </div>
    <div class="s9-rt-panel-foot">${F.note('速度尺按 31.25 / 45.45 / 62.5 波特定位；JT65 / JS8Call 的「1 分钟周期」「FT8 结构」只做定性轨道，不是波特读数。族标签、信号条与读数列都是说明里的关键词摘要，原文整句仍在每条下方。')}</div>
  `, { className: 's9-rt-rack', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('模式带 / MODE STRIP', `${modes.length} 模式 · 3 字段 · 键盘流 3 + 弱信号 2`) })}`;

  const bandRow = ([freq, usage], i) => {
    const band = (usage.match(/^(\d+m)/) || [])[1] || '';
    const cn = usage.includes('中国');
    return `<article class="s9-rt-band" data-band="${band}" data-cn="${cn ? '1' : '0'}">
      <span class="s9-rt-band-dot" aria-hidden="true"></span>
      <span class="s9-rt-band-badge s9-mono">${band}</span>
      <div class="s9-rt-band-head">
        <span class="s9-rt-band-freq s9-mono">${escText(freq)}</span>
        ${cn ? '<span class="s9-rt-band-flag">中国</span>' : ''}
      </div>
      <p class="s9-rt-band-text">${escText(usage)}</p>
    </article>`;
  };

  const bands = `${F.panel('', '', `
    <div class="s9-rt-band-list">${freqs.map(bandRow).join('')}</div>
    <div class="s9-rt-panel-foot">${F.note('频率与用途逐字照录 core；波段徽标取自用途前缀，40m 的「中国」标注来自原文括注。行序即 core 顺序，不是频谱实测。')}</div>
  `, { className: 's9-rt-bands', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('波段梯 / BAND STACK', `${freqs.length} 个波段 · 3.580 → 28.080 MHz`) })}`;

  const tipRow = (text, i) => {
    const meta = S9.RTTY_TIP_META[i];
    return `<article class="s9-rt-tip" data-domain="${meta.domain}">
      <span class="s9-rt-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-rt-tip-tag">${meta.label}</span>
      <p class="s9-rt-tip-text">${escText(text)}</p>
      <span class="s9-rt-tip-key s9-mono">${escText(meta.key)}</span>
    </article>`;
  };

  const tipsPanel = `${F.panel('', '', `
    <div class="s9-rt-tape">${tips.map(tipRow).join('')}</div>
    <div class="s9-rt-panel-foot">${F.note('操作域标签与关键词 chip 取自条文原文，仅用于扫读；四条条文逐字照录 core。')}</div>
  `, { className: 's9-rt-tips', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('操作纸条 / OPERATING TAPE', `${tips.length} 条 · 4 个操作域`) })}`;

  const deck = `<div class="s9-rt-deck">${bands}${tipsPanel}</div>`;

  const after = `${F.panel('', '', `
    <div class="s9-rt-after-body">
      <div class="s9-rt-after-cell">
        <div class="s9-rt-after-cell-head">
          <span class="s9-rt-after-no s9-mono">01</span>
          <span class="s9-rt-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-rt-after-figure"><span class="s9-rt-after-num">3</span><span class="s9-rt-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /rtty → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-rt-after-cell">
        <div class="s9-rt-after-cell-head">
          <span class="s9-rt-after-no s9-mono">02</span>
          <span class="s9-rt-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-rt-topics">${['数字模式', 'PSK31 解码', 'FT8 / FT4', '常用频率'].map((t) => F.tag(t)).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-rt-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-rt-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-rt-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-rt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-rt-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-rt-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右双通道监看；模式带 5 行，序号沟槽 + 0–70 波特共用速度尺；波段梯与操作纸条并排 1.25 : 1。1024–1199px 下半版先单列，避免标题挤成三行。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '页头纵排，监看整宽保留；读数收窄到 150px；波段梯与操作纸条改单列；速度尺与条仍共用同一位置函数。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '模式带单列：序号内联、读数跟在名称后、轨道整宽；波段梯与操作纸条纵排；页尾两卡纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-rt-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-rt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-rt-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('模式表'), `${modes.length} 条 × 3 字段：name / alias / desc`, 'ham_web_core::rtty::RTTY_MODES', F.badge('静态数据', 'accent')],
          [F.mono('常用频率'), `${freqs.length} 条 × 2 字段：freq / usage；3.580 → 28.080 MHz`, 'ham_web_core::rtty::RTTY_FREQS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${tips.length} 条：竞赛 / 电平 / 选通 / 功率`, 'ham_web_core::rtty::RTTY_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('速度尺'), '31.25 / 45.45 / 62.5 波特；0–70 线性轴', '设计板派生 · 不改写原文', F.badge('派生')],
          [F.mono('族标签 / 波形 / 关键词'), 'RTTY / PSK / 弱信号；FSK / BPSK；4 个操作域', '设计板派生 · 条文整句照录', F.badge('派生')],
          [F.mono('页尾自测'), '/rtty → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '数字模式 / PSK31 解码 / FT8 / FT4 / 常用频率', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'rtty.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（rtty_data_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('速度尺、族标签、信号条、波段徽标、操作域与关键词 chip 都是版式层：core 只有模式 / 频率 / 要点三组原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-rt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-rt-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 模式带（速度尺 + 5 条模式）→ 波段梯 / 操作纸条 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${modes.length} 模式 × 3 字段 + ${freqs.length} 个频率 + ${tips.length} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/modes 数字模式总览；/psk-decode PSK31 解码；/ft8 FT8 / FT4；/frequencies 常用频率。本页只做传统数据模式速查。'],
          ['覆盖路由', '/rtty · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rt-page">
    ${head}
    ${rack}
    ${deck}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
