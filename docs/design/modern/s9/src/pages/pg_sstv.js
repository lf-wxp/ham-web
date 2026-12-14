/* S9 CONSOLE · s9/src/pages/pg_sstv.js · SSTV 慢扫描电视（/sstv）页面级板
   功能基线：crates/app/src/pages/sstv.rs
   + crates/core/src/sstv.rs::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS}
   + 路由外壳追加的「自测 3 题」（/sstv → 调制）与「相关主题」。
   版面：页头（接收屏 + 四概念索引）→ 扫描解剖（4 概念）
        → 模式尺（0–270 秒共用时间轴 + 8 条模式）→ 波段梯（5 个频率）/ 接收条（4 条要点）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   4 个概念的 2 个字段、5 个频率的 2 个字段、8 条模式的 3 个字段与 4 条要点
   都是 crates/core 的逐字快照。时间尺、族标签、概念图示、波段徽标、侧带 chip、
   操作域与关键词 chip 只是呈现派生：原文整句仍在每张卡、每条模式、每个频率与每条要点里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-sstv-page-redesign.md。 */

/* crates/core/src/sstv.rs::SSTV_CONCEPTS（4 条，术语与说明逐字照录）。
   tag / glyph 只为版式命名概念位置：整帧 / 像素 / 每行 / 模式，取自各自说明。 */
S9.SSTV_CONCEPTS = [
  {
    term: 'SSTV',
    tag: '整帧 / FRAME',
    glyph: 'frame',
    desc: 'Slow-Scan Television，在话音带宽内逐行传送静止图像。',
  },
  {
    term: '频率调制',
    tag: '像素 / PIXEL',
    glyph: 'tone',
    desc: '像素亮度用音频频率高低表示，经 SSB/FM 信道发射。',
  },
  {
    term: '同步脉冲',
    tag: '每行 / LINE',
    glyph: 'sync',
    desc: '每行与每帧之间的同步信号，用于对齐图像位置。',
  },
  {
    term: 'VIS 码',
    tag: '模式 / MODE',
    glyph: 'vis',
    desc: '图像开始前的数字标识，接收端据此自动识别模式。',
  },
];

/* crates/core/src/sstv.rs::SSTV_FREQS（5 条，波段与读数逐字照录）。 */
S9.SSTV_FREQS = [
  ['80m', '3.845 MHz（LSB）'],
  ['40m', '7.171 MHz（LSB）'],
  ['20m', '14.230 MHz（USB）'],
  ['15m', '21.340 MHz（USB）'],
  ['10m', '28.680 MHz（USB）'],
];

/* crates/core/src/sstv.rs::SSTV_MODES（8 条，字段逐字照录；行序即 core 顺序）。 */
S9.SSTV_MODES = [
  ['Robot 36', '320×240 · 约 36 秒', '快速彩色，入门首选。'],
  ['Robot 72', '320×240 · 约 72 秒', '比 Robot 36 更抗噪声。'],
  ['Martin 1', '320×256 · 约 114 秒', '欧洲常用彩色模式。'],
  ['Martin 2', '320×256 · 约 58 秒', 'Martin 1 的快速版。'],
  ['Scottie 1', '320×256 · 约 110 秒', '经典彩色模式，色彩还原好。'],
  ['Scottie 2', '320×256 · 约 71 秒', 'Scottie 1 的快速版。'],
  ['Scottie DX', '320×256 · 约 269 秒', '慢速高抗噪：分辨率与 Scottie 1 同为 320×256，但每像素时长约 2.5 倍（行时间约 1076ms vs 428ms，总时长约 269s vs 110s），换来的是弱信号可靠性而非更高分辨率。'],
  ['PD120', '640×496 · 约 126 秒', '现代高分辨率模式。'],
];

/* 呈现派生：族标签取自模式名前缀；seconds 只供时间尺定位，
   读数列仍显示 core 第 2 字段的整句（含「·」与「约 N 秒」）。 */
S9.SSTV_MODE_META = [
  { family: 'robot', label: 'ROBOT', seconds: 36 },
  { family: 'robot', label: 'ROBOT', seconds: 72 },
  { family: 'martin', label: 'MARTIN', seconds: 114 },
  { family: 'martin', label: 'MARTIN', seconds: 58 },
  { family: 'scottie', label: 'SCOTTIE', seconds: 110 },
  { family: 'scottie', label: 'SCOTTIE', seconds: 71 },
  { family: 'scottie', label: 'SCOTTIE', seconds: 269 },
  { family: 'pd', label: 'PD', seconds: 126 },
];

/* crates/core/src/sstv.rs::SSTV_TIPS（4 条，顺序照录）。 */
S9.SSTV_TIPS = [
  '接收只需普通 SSB 接收机 + 电脑/手机声卡，配合 MMSSTV、QSSTV 或手机 SSTV 应用。',
  '把电台音频接到电脑麦克风或线路输入即可解码，无需特殊接口。',
  '国际空间站不定期开展 SSTV 活动，用 145.800MHz FM 接收（437.800MHz 是其跨段 FM 中继下行，非 SSTV）。',
  '发射前确认频率未被占用，图像内容遵守业余无线电礼仪。',
];

/* 4 条要点的操作域与关键词都取自条文原文，只用于扫读。 */
S9.SSTV_TIP_META = [
  { domain: 'rx', label: '接收', key: 'SSB + 声卡' },
  { domain: 'audio', label: '接口', key: '线路输入' },
  { domain: 'space', label: '空间', key: '145.800 FM' },
  { domain: 'etiquette', label: '礼仪', key: '先听后发' },
];

/* 时间尺：0–270 秒线性轴，8 条模式共用同一个位置函数。 */
S9.SSTV_TIME_MAX = 270;
S9.SSTV_TIME_TICKS = [
  { seconds: 0, label: '0', major: 0 },
  { seconds: 60, label: '60', major: 1 },
  { seconds: 120, label: '120', major: 1 },
  { seconds: 180, label: '180', major: 1 },
  { seconds: 240, label: '240', major: 1 },
  { seconds: 270, label: '270', major: 0 },
];
S9.svTimePct = (seconds) => (seconds / S9.SSTV_TIME_MAX) * 100;
S9.svTicks = (forTrack) => S9.SSTV_TIME_TICKS.map((t) => (forTrack
  ? `<i class="s9-sv-grid" data-major="${t.major}" style="left:${S9.svTimePct(t.seconds).toFixed(2)}%" aria-hidden="true"></i>`
  : `<i class="s9-sv-axis-tick" data-major="${t.major}" style="left:${S9.svTimePct(t.seconds).toFixed(2)}%" aria-hidden="true"><span>${t.label}</span></i>`)).join('');

/* 概念图示：四种卡共用 120×64 画布，只用 currentColor；图只表达概念形态，
   不表示真实频率、比特值或帧结构。 */
S9.sstvGlyph = (kind) => {
  const base = '<svg class="s9-sv-glyph" viewBox="0 0 120 64" fill="none" aria-hidden="true">';
  if (kind === 'tone') {
    return `${base}
      <path d="M6 32h108" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 3"></path>
      <path d="M8 32c4-12 8-12 12 0s8 12 12 0 8-12 12 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>
      <path d="M50 32c3-12 6-12 9 0s6 12 9 0 6-12 9 0 6 12 9 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>
      <path d="M90 32c1.6-12 3.2-12 4.8 0s3.2 12 4.8 0 3.2-12 4.8 0 3.2 12 4.8 0 3.2-12 4.8 0 3.2 12 4.8 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>
      <path d="M8 52h104" stroke="currentColor" stroke-opacity=".35"></path>
    </svg>`;
  }
  if (kind === 'sync') {
    return `${base}
      <path d="M8 48h104" stroke="currentColor" stroke-opacity=".16"></path>
      <path d="M8 48V22h16v26h16V22h16v26h16V22h16v26h20" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"></path>
      <path d="M8 56h104" stroke="currentColor" stroke-opacity=".3" stroke-dasharray="2 3"></path>
    </svg>`;
  }
  if (kind === 'vis') {
    const bits = [1, 0, 1, 1, 0, 1, 0, 1];
    return `${base}
      <path d="M8 24h8M8 40h8" stroke="currentColor" stroke-opacity=".55"></path>
      ${bits.map((b, i) => `<rect x="${22 + i * 11}" y="20" width="9" height="24" rx="1" fill="currentColor" fill-opacity="${b ? '0.55' : '0'}" stroke="currentColor" stroke-opacity="${b ? '0.75' : '0.35'}"></rect>`).join('')}
      <path d="M20 50h92" stroke="currentColor" stroke-opacity=".25"></path>
    </svg>`;
  }
  return `${base}
    <rect x="24" y="8" width="72" height="48" stroke="currentColor" stroke-opacity=".5"></rect>
    <path d="M24 16h72M24 24h72M24 32h72M24 40h72M24 48h72" stroke="currentColor" stroke-opacity=".14"></path>
    <path d="M24 30h72" stroke="currentColor" stroke-width="2"></path>
    <circle cx="27" cy="30" r="2.2" fill="currentColor"></circle>
    <path d="M18 12h4M18 28h4M18 44h4M18 52h4" stroke="currentColor" stroke-opacity=".5"></path>
  </svg>`;
};

/* 页头接收屏：一帧静止图像被逐行扫出，扫描线以上已显影、以下只留扫描行；
   16:9 只是屏幕画布，不是 SSTV 模式的真实分辨率。 */
S9.sstvScreen = () => `<svg class="s9-sv-screen-svg" viewBox="0 0 240 135" fill="none" aria-hidden="true">
  <rect x="8" y="8" width="224" height="119" stroke="currentColor" stroke-opacity=".45"></rect>
  <path d="M8 21h224M8 34h224M8 47h224M8 60h224M8 73h224M8 86h224M8 99h224M8 112h224" stroke="currentColor" stroke-opacity=".08"></path>
  <circle cx="156" cy="47" r="21" stroke="currentColor" stroke-opacity=".55"></circle>
  <path d="M8 88c20-10 34-26 54-22s26 14 44 10 30-16 48-14 22 6 30 8" stroke="currentColor" stroke-opacity=".45"></path>
  <path d="M8 94h224" stroke="currentColor" stroke-width="2"></path>
  <circle cx="12" cy="94" r="2.6" fill="currentColor"></circle>
  <path d="M4 21h4M4 47h4M4 73h4M4 99h4M4 112h4" stroke="currentColor" stroke-opacity=".5"></path>
  <path d="M8 12v-3M8 12H5M232 123v3M232 123h3" stroke="currentColor" stroke-opacity=".6"></path>
  <path d="M8 123h224" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="2 4"></path>
</svg>`;

S9.B.pg_sstv = () => {
  const concepts = S9.SSTV_CONCEPTS;
  const freqs = S9.SSTV_FREQS;
  const modes = S9.SSTV_MODES;
  const tips = S9.SSTV_TIPS;
  const contract = S9.routeDataContract('/sstv', 'modes');
  const count = `${concepts.length} 概念 · ${modes.length} 模式 · ${freqs.length} 频率 · ${tips.length} 条要点`;

  const indexItem = (c, i) => `<div class="s9-sv-index-item">
    <span class="s9-sv-index-no s9-mono">${pad(i + 1)}</span>
    <span class="s9-sv-index-name">${escText(c.term)}</span>
  </div>`;

  const head = `<div class="s9-sv-head" ${S9.attrI(1)}>
    <div class="s9-sv-head-main">
      <span class="s9-sv-kicker s9-mono">MODES / IMAGE</span>
      <div class="s9-sv-title-row">
        <h2 class="s9-h s9-sv-title">SSTV 慢扫描电视</h2>
        <span class="s9-sv-title-en s9-mono">SLOW-SCAN TELEVISION</span>
        <span class="s9-sv-count s9-mono">${count}</span>
      </div>
      <p class="s9-sv-sub">话音带宽内传输静止图像 · 模式 · 频率</p>
      <p class="s9-sv-scope">只做 SSTV 的概念、模式与频率速查：4 个扫描概念、8 种模式的分辨率 / 时长 / 说明、5 个呼叫频率、4 条操作要点；不展开解码器、软件配置或卫星过境预报。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。</p>
      <div class="s9-sv-index" aria-hidden="true">${concepts.map(indexItem).join('')}</div>
    </div>
    <div class="s9-sv-head-side">
      <div class="s9-sv-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-sv-monitor">
        <div class="s9-sv-monitor-head"><span>接收屏 / RX FRAME</span><span class="s9-mono">逐行显影 · 示意</span></div>
        <div class="s9-sv-screen">${S9.sstvScreen()}</div>
        <div class="s9-sv-ribbon" aria-hidden="true">
          <span class="s9-sv-ribbon-cell s9-mono">VIS</span>
          <span class="s9-sv-ribbon-cell s9-mono">SYNC</span>
          <span class="s9-sv-ribbon-cell s9-mono">PIXELS</span>
        </div>
      </div>
      ${F.note('屏内为示意：一帧静止图像被逐行扫出，不代表真实接收画面、分辨率或帧结构。')}
    </div>
  </div>`;

  const conceptCard = (c, i) => `<article class="s9-sv-concept" data-glyph="${c.glyph}">
    <div class="s9-sv-concept-frame" aria-hidden="true">${S9.sstvGlyph(c.glyph)}</div>
    <div class="s9-sv-concept-body">
      <div class="s9-sv-concept-top">
        <span class="s9-sv-concept-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="s9-sv-concept-term">${escText(c.term)}</h3>
        <span class="s9-sv-concept-tag s9-mono">${escText(c.tag)}</span>
      </div>
      <p class="s9-sv-concept-desc">${escText(c.desc)}</p>
    </div>
  </article>`;

  const anatomy = `${F.panel('', '', `
    <div class="s9-sv-concepts">${concepts.map(conceptCard).join('')}</div>
    <div class="s9-sv-panel-foot">${F.note('四张卡按 core 顺序排列，编号只是索引；概念标签（整帧 / 像素 / 每行 / 模式）取自各自说明，图示只表达概念形态，不表示真实频率、比特值或帧结构。')}</div>
  `, { className: 's9-sv-anatomy', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('扫描解剖 / SCAN ANATOMY', `${concepts.length} 概念 · 术语与说明逐字照录`) })}`;

  const modeRow = ([name, res, desc], i) => {
    const meta = S9.SSTV_MODE_META[i];
    return `<article class="s9-sv-mode" data-family="${meta.family}" aria-labelledby="sv-mode-${i}">
      <span class="s9-sv-mode-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-sv-mode-id">
        <h3 class="s9-sv-mode-name" id="sv-mode-${i}">${escText(name)}</h3>
        <span class="s9-sv-mode-family s9-mono">${meta.label}</span>
      </div>
      <div class="s9-sv-mode-readout">
        <span class="s9-sv-readout-label">分辨率 · 时长 / RES · TIME</span>
        <span class="s9-sv-readout-value s9-mono">${escText(res)}</span>
      </div>
      <div class="s9-sv-mode-bar">
        <span class="s9-sv-track" aria-hidden="true">
          ${S9.svTicks(true)}
          <i class="s9-sv-bar" style="width:${S9.svTimePct(meta.seconds).toFixed(2)}%"></i>
        </span>
      </div>
      <div class="s9-sv-mode-text"><p class="s9-sv-desc">${escText(desc)}</p></div>
    </article>`;
  };

  const ruler = `${F.panel('', '', `
    <div class="s9-sv-axis">
      <div class="s9-sv-axis-top">
        <span class="s9-sv-axis-title">一帧时长 / FRAME TIME</span>
        <span class="s9-sv-axis-note s9-mono">线性轴 · 0–270 秒</span>
      </div>
      <div class="s9-sv-axis-track" aria-hidden="true">${S9.svTicks(false)}</div>
    </div>
    <div class="s9-sv-modes">${modes.map(modeRow).join('')}</div>
    <div class="s9-sv-panel-foot">${F.note('时间尺按秒线性排布，条长是「约 N 秒」的比例呈现，不是扫描波形；分辨率与时长逐字取自读数列，说明整句照录。行序即 core 顺序（按族排列），不是按时长排序。')}</div>
  `, { className: 's9-sv-ruler', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('模式尺 / MODE RULER', `${modes.length} 模式 · 3 字段 · 0–270 秒`) })}`;

  const splitFreq = (raw) => {
    const hit = raw.match(/^(.+?)（(LSB|USB)）$/);
    return hit ? { freq: hit[1], sideband: hit[2] } : { freq: raw, sideband: '' };
  };

  const bandRow = ([band, raw]) => {
    const { sideband } = splitFreq(raw);
    return `<article class="s9-sv-band" data-band="${escText(band)}" data-sideband="${sideband.toLowerCase()}">
      <span class="s9-sv-band-dot" aria-hidden="true"></span>
      <span class="s9-sv-band-badge s9-mono">${escText(band)}</span>
      <div class="s9-sv-band-head">
        <span class="s9-sv-band-freq s9-mono">${escText(raw)}</span>
        ${sideband ? `<span class="s9-sv-band-sb s9-mono">${sideband}</span>` : ''}
      </div>
    </article>`;
  };

  const bands = `${F.panel('', '', `
    <div class="s9-sv-band-list">${freqs.map(bandRow).join('')}</div>
    <div class="s9-sv-panel-foot">${F.note('频率与括号里的边带逐字照录 core；桌面右侧 chip 只是同一段文字的扫读重复（窄屏隐藏，括号已含边带），不新增频点。波段徽标取自第一列；行序即 core 顺序，不是频谱实测；不新增频道间隔。')}</div>
  `, { className: 's9-sv-bands', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('波段梯 / BAND STACK', `${freqs.length} 个波段 · 3.845 → 28.680 MHz`) })}`;

  const tipRow = (text, i) => {
    const meta = S9.SSTV_TIP_META[i];
    return `<article class="s9-sv-tip" data-domain="${meta.domain}">
      <span class="s9-sv-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-sv-tip-tag">${meta.label}</span>
      <p class="s9-sv-tip-text">${escText(text)}</p>
      <span class="s9-sv-tip-key s9-mono">${escText(meta.key)}</span>
    </article>`;
  };

  const notes = `${F.panel('', '', `
    <div class="s9-sv-notes">${tips.map(tipRow).join('')}</div>
    <div class="s9-sv-panel-foot">${F.note('操作域标签与关键词 chip 取自条文原文，仅用于扫读；四条条文逐字照录 core。接收条不是待办，不保存勾选状态。')}</div>
  `, { className: 's9-sv-notes-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('接收条 / RX NOTES', `${tips.length} 条 · ${S9.SSTV_TIP_META.length} 个操作域`) })}`;

  const deck = `<div class="s9-sv-deck">${bands}${notes}</div>`;

  const after = `${F.panel('', '', `
    <div class="s9-sv-after-body">
      <div class="s9-sv-after-cell">
        <div class="s9-sv-after-cell-head">
          <span class="s9-sv-after-no s9-mono">01</span>
          <span class="s9-sv-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-sv-after-figure"><span class="s9-sv-after-num">3</span><span class="s9-sv-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /sstv → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-sv-after-cell">
        <div class="s9-sv-after-cell-head">
          <span class="s9-sv-after-no s9-mono">02</span>
          <span class="s9-sv-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-sv-topics">${['业余电视', '数字模式', '气象卫星接收'].map((t) => F.tag(t)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-sv-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-sv-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-sv-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sv-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sv-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-sv-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右接收屏；扫描解剖 4 列；模式尺 8 行，读数 196px；波段梯与接收条并排 1 : 1.08。1024–1199px 解剖先 2×2、下半版单列，避免 698px 板宽把四张概念卡压成窄条。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排，接收屏整宽保留；解剖 2×2；读数收窄到 170px；波段梯与接收条单列；时间尺与条仍共用同一位置函数。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '解剖改一行一图（图左文右）；模式行读数跟在名称后、时间尺整宽；波段梯与接收条纵排；页尾两卡纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-sv-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-sv-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-sv-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('概念表'), `${concepts.length} 条 × 2 字段：term / desc`, 'ham_web_core::sstv::SSTV_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('常用频率'), `${freqs.length} 条 × 2 字段：band / freq；3.845 → 28.680 MHz`, 'ham_web_core::sstv::SSTV_FREQS', F.badge('静态数据', 'accent')],
          [F.mono('模式表'), `${modes.length} 条 × 3 字段：name / res-duration / desc`, 'ham_web_core::sstv::SSTV_MODES', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${tips.length} 条：接收 / 接口 / 空间 / 礼仪`, 'ham_web_core::sstv::SSTV_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('时间尺'), '36–269 秒；0–270 秒线性轴', '设计板派生 · 不改写「约 N 秒」', F.badge('派生')],
          [F.mono('族标签 / 图示 / chip'), 'Robot / Martin / Scottie / PD；4 个概念图；4 个操作域', '设计板派生 · 条文整句照录', F.badge('派生')],
          [F.mono('页尾自测'), '/sstv → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '业余电视 / 数字模式 / 气象卫星接收', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'sstv.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（sstv_data_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('时间尺、族标签、概念图示、波段徽标、侧带 chip、操作域与关键词 chip 都是版式层：core 只有概念 / 频率 / 模式 / 要点四组原文；派生层不改写任何读数。core 另有 SSTV_TONES（5 条音频约定），现行页面未渲染，本板不引入。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-sv-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-sv-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（接收屏 + 四概念索引）→ 扫描解剖（4 概念）→ 模式尺（0–270 秒 + 8 条模式）→ 波段梯 / 接收条 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 页内 SVG 示意'],
          ['差异清单', `本页 = ${concepts.length} 概念 × 2 字段 + ${modes.length} 模式 × 3 字段 + ${freqs.length} 个频率 + ${tips.length} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/atv 业余电视；/modes 数字模式；/weather-sat 气象卫星接收；/sstv-decode SSTV 解码器（工具页，本页不链接）。本页只做 SSTV 速查。'],
          ['覆盖路由', '/sstv · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sv-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-sv-page">
    ${head}
    ${anatomy}
    ${ruler}
    ${deck}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
