/* S9 CONSOLE · s9/src/pages/knowledge.js · 数字模式（/modes）页面级板
   功能基线：crates/app/src/pages/modes.rs
   + crates/core/src/modes.rs::{DIGITAL_MODES, DIGITAL_USAGE}
   + 路由外壳追加的「自测 3 题」（/modes → 调制）与「相关主题」。
   版面：页头（类型分族）→ 模式图谱（语音 5 + 数据 14，共用 5Hz–20kHz 对数带宽尺）
        → 按用途选模式（7 条用途索引）→ 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   19 条模式的 5 个字段（name / abbr / kind / bandwidth / desc）与 7 组用途是 crates/core 的逐字快照。
   语音 / 数据分族、带宽刻度、用途模式 chips 与计数只是呈现派生：原文读数仍在各字段与整句里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-modes-page-redesign.md。 */

/* crates/core/src/modes.rs::DIGITAL_MODES（19 条，5 字段逐字照录）。 */
S9.DMA_MODES = [
  {
    name: 'D-STAR',
    abbr: 'D-STAR',
    kind: '数字语音 / 数据',
    bandwidth: '6.25 kHz',
    desc: '日本业余无线电联盟制定的数字语音与数据标准，支持中继台联网。',
  },
  {
    name: '数字对讲',
    abbr: 'DMR',
    kind: '数字语音 / 数据',
    bandwidth: '12.5 kHz（TDMA 两路）',
    desc: '欧洲电信标准协会标准，采用时分多址，一个信道可同时传两路语音。',
  },
  {
    name: '融合数字语音',
    abbr: 'YSF / C4FM',
    kind: '数字语音 / 数据',
    bandwidth: '12.5 kHz',
    desc: '八重洲 System Fusion，采用 C4FM 调制，可与模拟调频兼容。',
  },
  {
    name: '开源数字语音',
    abbr: 'FreeDV',
    kind: '数字语音',
    bandwidth: '约 1.1 kHz',
    desc: '基于开源 Codec2 声码器，可在 HF 窄带中传输数字话音。',
  },
  {
    name: '开源数字语音协议',
    abbr: 'M17',
    kind: '数字语音 / 数据',
    bandwidth: '约 9 kHz（4FSK，4800 符号/秒）',
    desc: '完全开源的新一代数字语音与数据协议，基于 Codec2 声码器，面向开放生态。',
  },
  {
    name: 'FT8',
    abbr: 'FT8',
    kind: '数据',
    bandwidth: '约 50 Hz',
    desc: '15 秒一个周期的弱信号数字模式，能在很弱的信号下完成简短通联。',
  },
  {
    name: 'FT4',
    abbr: 'FT4',
    kind: '数据',
    bandwidth: '约 90 Hz',
    desc: '7.5 秒一个周期，适合竞赛等快速交换的弱信号模式。',
  },
  {
    name: 'JT65',
    abbr: 'JT65',
    kind: '数据',
    bandwidth: '约 180 Hz',
    desc: '1 分钟一个周期，曾用于 EME 月面反射与 HF 小功率；现已淘汰，EME 改用 Q65（两者不兼容）。',
  },
  {
    name: 'PSK31',
    abbr: 'PSK31',
    kind: '数据',
    bandwidth: '约 31 Hz',
    desc: '31.25 波特的窄带相移键控文字聊天模式。',
  },
  {
    name: '无线电传',
    abbr: 'RTTY',
    kind: '数据',
    bandwidth: '约 270 Hz',
    desc: '用频移键控传送文字，业余常用 45.45 波特、频移 170Hz。',
  },
  {
    name: '慢扫描电视',
    abbr: 'SSTV',
    kind: '数据（图像）',
    bandwidth: '话音带宽内',
    desc: '在话音带宽内逐行传送静止图像，国际空间站常开展 SSTV 活动。',
  },
  {
    name: '位置报告',
    abbr: 'APRS',
    kind: '数据（AX.25）',
    bandwidth: '分组信道',
    desc: '通过分组数据自动上报位置和短信息，国内常用 144.640MHz。',
  },
  {
    name: '分组无线电',
    abbr: 'Packet',
    kind: '数据（AX.25）',
    bandwidth: '分组信道',
    desc: '把数据分成带地址的数据包传输，常用 AX.25 协议。',
  },
  {
    name: '弱信号报告',
    abbr: 'WSPR',
    kind: '数据',
    bandwidth: '约 6 Hz',
    desc: '超窄带弱信号信标模式，用于探测与报告电波传播。',
  },
  {
    name: '弱信号聊天',
    abbr: 'JS8Call',
    kind: '数据',
    bandwidth: '约 50 Hz',
    desc: '基于 FT8 的信号结构，支持键盘实时文字聊天。',
  },
  {
    name: '硬件 ARQ 数据',
    abbr: 'PACTOR',
    kind: '数据（邮件）',
    bandwidth: '约 500 Hz',
    desc: '硬件 TNC 的 HF ARQ 协议，PACTOR 4 传输能力强，需专用调制解调器。',
  },
  {
    name: '开源 ARQ 数据',
    abbr: 'ARDOP',
    kind: '数据（邮件）',
    bandwidth: '约 500 Hz / 1.6 kHz',
    desc: '开源声卡 ARQ 调制，可作为 PACTOR 的替代用于 Winlink。',
  },
  {
    name: '弱信号 Q65',
    abbr: 'Q65',
    kind: '数据',
    bandwidth: '可变（窄至数十 Hz）',
    desc: '面向 EME 与极弱信号的现代模式，子模式可调；取代 JT65（两者不兼容）。',
  },
  {
    name: '高速 ARQ 声卡调制',
    abbr: 'VARA',
    kind: '数据（邮件 / 文件）',
    bandwidth: '约 500 Hz / 2.3 kHz',
    desc: 'VARA HF / VARA FM 自适应速率 ARQ 调制，Winlink 无线邮件常用。',
  },
];

/* crates/core/src/modes.rs::DIGITAL_USAGE（7 组「用途 + 说明」，顺序照录）。 */
S9.DMA_USAGE = [
  ['弱信号远距离', 'FT8 / FT4 / Q65 —— 极低信噪比下可靠解码。'],
  ['键盘实时聊天', 'JS8Call / PSK31 / RTTY —— 逐字实时交流。'],
  ['竞赛快速交换', 'FT4 / RTTY —— 周期短、交换快。'],
  ['EME 月面反射', 'Q65 —— 对极弱信号与多普勒优化（JT65 已淘汰，与 Q65 不兼容）。'],
  ['图像传输', 'SSTV / 数字 SSTV —— 静止图像。'],
  ['位置与信标', 'APRS / WSPR —— 广播位置或探测传播。'],
  ['应急邮件', 'Winlink（Pactor / ARDOP / VARA）—— 收发电子邮件。'],
];

/* 5Hz–20kHz 对数带宽轴：数值刻度由 bandwidth 原文解析，文字读数不落尺。 */
S9.DMA_BW_MIN = 5;
S9.DMA_BW_MAX = 20000;
S9.DMA_TICKS = [
  { hz: 10, label: '10Hz', major: 1 },
  { hz: 100, label: '100', major: 1 },
  { hz: 1000, label: '1k', major: 1 },
  { hz: 10000, label: '10k', major: 1 },
];
S9.dmaPos = (hz) => (Math.log10(hz) - Math.log10(S9.DMA_BW_MIN))
  / (Math.log10(S9.DMA_BW_MAX) - Math.log10(S9.DMA_BW_MIN)) * 100;

S9.dmaMarks = (bandwidth) => {
  const out = [];
  const re = /(\d+(?:\.\d+)?)\s*(k?Hz)/g;
  let m = re.exec(bandwidth);
  while (m) {
    out.push(parseFloat(m[1]) * (m[2] === 'kHz' ? 1000 : 1));
    m = re.exec(bandwidth);
  }
  return out;
};

S9.dmaFmtHz = (hz) => (hz >= 1000
  ? `${parseFloat((hz / 1000).toFixed(2))} kHz`
  : `${parseFloat(hz.toFixed(2))} Hz`);

S9.dmaTicks = (forTrack) => S9.DMA_TICKS.map((t) => (forTrack
  ? `<i class="s9-dma-grid" style="left:${S9.dmaPos(t.hz).toFixed(2)}%" aria-hidden="true"></i>`
  : `<i class="s9-dma-axis-tick" data-major="${t.major}" style="left:${S9.dmaPos(t.hz).toFixed(2)}%" aria-hidden="true"><span>${t.label}</span></i>`)).join('');

S9.dmaTrack = (bandwidth) => {
  const hz = S9.dmaMarks(bandwidth);
  if (!hz.length) {
    return `<span class="s9-dma-track" data-kind="text" aria-hidden="true">${S9.dmaTicks(true)}<i class="s9-dma-track-note">文字读数</i></span>`;
  }
  return `<span class="s9-dma-track" aria-hidden="true">${S9.dmaTicks(true)}${hz.map((v) => `<i class="s9-dma-mark" style="left:${S9.dmaPos(v).toFixed(2)}%"></i>`).join('')}</span>`;
};

/* 用途说明「——」前的模式缩写：按出现位置排序，只做索引 chips，不改写整句。 */
S9.dmaUsageModes = (text) => {
  const head = text.split('——')[0].toLowerCase();
  const hits = [];
  S9.DMA_MODES.forEach((m) => {
    let idx = -1;
    m.abbr.toLowerCase().split(' / ').forEach((part) => {
      const at = head.indexOf(part);
      if (at >= 0 && (idx < 0 || at < idx)) idx = at;
    });
    if (idx >= 0) hits.push({ idx, abbr: m.abbr });
  });
  return hits.sort((a, b) => a.idx - b.idx).map((h) => h.abbr);
};

S9.B.knowledge = () => {
  const modes = S9.DMA_MODES.map((m, i) => ({ ...m, no: i + 1 }));
  const usage = S9.DMA_USAGE;
  const contract = S9.routeDataContract('/modes', 'modes');
  const isVoice = (m) => m.kind.includes('数字语音');
  const voice = modes.filter(isVoice);
  const dataModes = modes.filter((m) => !isVoice(m));
  const kindCounts = [];
  modes.forEach((m) => {
    const hit = kindCounts.find((k) => k.kind === m.kind);
    if (hit) hit.count += 1;
    else kindCounts.push({ kind: m.kind, count: 1 });
  });
  const numeric = modes
    .map((m) => ({ m, hz: S9.dmaMarks(m.bandwidth) }))
    .filter((x) => x.hz.length);
  const minHz = Math.min(...numeric.flatMap((x) => x.hz));
  const maxHz = Math.max(...numeric.flatMap((x) => x.hz));
  const narrow = numeric.filter((x) => Math.min(...x.hz) === minHz).map((x) => x.m.abbr);
  const widest = numeric.filter((x) => Math.max(...x.hz) === maxHz).map((x) => x.m.abbr);

  const cover = `<div class="s9-dma-cover">
    <div class="s9-dma-cover-head"><span>类型分族 / KINDS</span><span class="s9-mono">${kindCounts.length} 类</span></div>
    <div class="s9-dma-split" aria-hidden="true">
      <i data-family="voice" style="width:${(voice.length / modes.length * 100).toFixed(2)}%"></i>
      <i data-family="data" style="width:${(dataModes.length / modes.length * 100).toFixed(2)}%"></i>
    </div>
    <div class="s9-dma-cover-legend">
      <span data-family="voice"><i aria-hidden="true"></i>语音 ${voice.length}</span>
      <span data-family="data"><i aria-hidden="true"></i>数据 ${dataModes.length}</span>
    </div>
    <div class="s9-dma-kinds">
      ${kindCounts.map((k) => `<div class="s9-dma-kind-row" data-family="${k.kind.includes('数字语音') ? 'voice' : 'data'}">
        <i aria-hidden="true"></i>
        <span>${escText(k.kind)}</span>
        <span class="s9-mono">${k.count}</span>
      </div>`).join('')}
    </div>
    <div class="s9-dma-range">
      <div class="s9-dma-range-head"><span>数值带宽 / RANGE</span><span class="s9-mono">解析自原文</span></div>
      <div class="s9-dma-range-value s9-mono">${S9.dmaFmtHz(minHz)} — ${S9.dmaFmtHz(maxHz)}</div>
      <div class="s9-dma-range-note">最窄 ${escText(narrow.join(' / '))} · 最宽 ${escText(widest.join(' / '))}</div>
    </div>
  </div>`;

  const head = `<div class="s9-dma-head" ${S9.attrI(1)}>
    <div class="s9-dma-head-main">
      <span class="s9-dma-kicker s9-mono">MODES / DIGITAL</span>
      <div class="s9-dma-title-row">
        <h2 class="s9-h s9-dma-title">数字模式</h2>
        <span class="s9-dma-title-en s9-mono">DIGITAL MODES</span>
        <span class="s9-dma-count s9-mono">${modes.length} 模式 · ${usage.length} 用途 · ${kindCounts.length} 类型</span>
      </div>
      <p class="s9-dma-sub">数字语音与数据模式 · 带宽 · 用途</p>
      <p class="s9-dma-scope">只做数字语音与数据模式的速查：模式 / 缩写 / 类型 / 带宽 / 说明，以及 ${usage.length} 条按用途选模式的索引；不展开具体软件安装、通联流程、设备参数或频率划分。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。</p>
    </div>
    <div class="s9-dma-head-side">
      <div class="s9-dma-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      ${cover}
    </div>
  </div>`;

  const modeRow = (m) => {
    const tone = isVoice(m) ? 'voice' : 'data';
    const same = m.name === m.abbr;
    return `<article class="s9-dma-mode" data-family="${tone}" data-mode="${escText(m.abbr.toLowerCase())}">
      <span class="s9-dma-no s9-mono" aria-hidden="true">${pad(m.no)}</span>
      <div class="s9-dma-id">
        <h4 class="s9-dma-name${same ? ' s9-dma-name--mono' : ''}">${escText(m.name)}</h4>
        ${same ? '' : `<span class="s9-dma-abbr s9-mono">${escText(m.abbr)}</span>`}
        <span class="s9-dma-kind" data-tone="${tone}">${escText(m.kind)}</span>
      </div>
      <div class="s9-dma-readout">
        <span class="s9-dma-readout-label">带宽</span>
        <span class="s9-dma-readout-value s9-mono">${escText(m.bandwidth)}</span>
      </div>
      <p class="s9-dma-desc">${escText(m.desc)}</p>
      <div class="s9-dma-bar">${S9.dmaTrack(m.bandwidth)}</div>
    </article>`;
  };

  const family = (id, title, en, rule, list) => `<section class="s9-dma-family" data-family="${id}" aria-label="${title}">
    <header class="s9-dma-family-head">
      <h3 class="s9-dma-family-title">${title}</h3>
      <span class="s9-dma-family-en s9-mono">${en}</span>
      <span class="s9-dma-family-rule">${rule}</span>
      <span class="s9-dma-family-count s9-mono">${list.length} 模式 · ${pad(list[0].no)}–${pad(list[list.length - 1].no)}</span>
    </header>
    ${list.map(modeRow).join('')}
  </section>`;

  const ledger = `${F.panel('', '', `
    <div class="s9-dma-axis">
      <div class="s9-dma-axis-top">
        <span class="s9-dma-axis-title">带宽 / BANDWIDTH</span>
        <span class="s9-dma-axis-note s9-mono">对数轴 · 5Hz–20kHz</span>
      </div>
      <div class="s9-dma-axis-track" aria-hidden="true">${S9.dmaTicks(false)}</div>
    </div>
    ${family('voice', '语音', 'VOICE', '类型原文含「数字语音」', voice)}
    ${family('data', '数据', 'DATA', '其余类型原文以「数据」开头', dataModes)}
    <div class="s9-dma-panel-foot">${F.note('带宽条按 core 带宽原文派生：数值部分按 5Hz–20kHz 对数轴落刻度，双档画两个刻度；「话音带宽内 / 分组信道 / 可变」没有固定数值，只画基线并标「文字读数」。读数与原文逐字一致，冲突时以读数为准。分族按类型原文是否含「数字语音」派生，两族内顺序与原文一致。')}</div>
  `, { className: 's9-dma-atlas', attrs: S9.attrI(2), rawBody: true, head: F.panelHead('模式图谱 / MODE ATLAS', `${modes.length} 模式 · ${voice.length} 语音 / ${dataModes.length} 数据 · 共用对数尺`) })}`;

  const useCard = ([name, text], i) => `<article class="s9-dma-use" data-use="${i + 1}">
    <span class="s9-dma-use-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <div class="s9-dma-use-main">
      <div class="s9-dma-use-head">
        <h3 class="s9-dma-use-name">${escText(name)}</h3>
        <span class="s9-dma-use-chips">${S9.dmaUsageModes(text).map((a) => `<span class="s9-dma-use-chip s9-mono">${escText(a)}</span>`).join('')}</span>
      </div>
      <p class="s9-dma-use-text">${escText(text)}</p>
    </div>
  </article>`;

  const usagePanel = `${F.panel('', '', `
    <div class="s9-dma-uses">${usage.map(useCard).join('')}</div>
    <div class="s9-dma-panel-foot">${F.note('用途与说明 7 组逐字照录 core；标题旁的缩写 chips 由说明「——」之前的模式名派生，只做索引、不可点击；整句原文仍完整保留。')}</div>
  `, { className: 's9-dma-uses-panel', attrs: S9.attrI(3), rawBody: true, head: F.panelHead('按用途选模式 / USE INDEX', `${usage.length} 用途 · 原文顺序`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-dma-after-body">
      <div class="s9-dma-after-cell">
        <span class="s9-dma-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /modes → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-dma-after-cell">
        <span class="s9-dma-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">FT8 / FT4（/ft8）· RTTY / PSK31（/rtty）· PSK31 解码（/psk-decode）· 数字语音组网（/dv-network）· SDR（/sdr）；跳转后离开本页。</p>
      </div>
    </div>
    <div class="s9-dma-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。站点页脚由外壳承担，本页没有溯源行。')}</div>
  `, { className: 's9-dma-after', attrs: S9.attrI(4), rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-dma-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-dma-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-dma-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-dma-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '页头左文右类型分族；模式图谱 19 行 × 5 字段，序号沟槽 + 共用对数尺 + 语音 / 数据两族；用途索引 2 列。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '类型分族留在页头下方；模式行收成两行（身份 / 类型 / 带宽，下一行说明，轨道整宽）；用途索引仍 2 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '模式行单列：序号在左沟槽，身份、类型、带宽依次纵排，轨道与轴整宽；说明纵排；用途索引单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-dma-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-dma-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-dma-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('模式表'), `${modes.length} 条 × 5 字段：name / abbr / kind / bandwidth / desc`, 'ham_web_core::modes::DIGITAL_MODES', F.badge('静态数据', 'accent')],
          [F.mono('用途表'), `${usage.length} 组：用途 + 说明`, 'ham_web_core::modes::DIGITAL_USAGE', F.badge('静态数据', 'accent')],
          [F.mono('类型分族'), `${kindCounts.length} 类；语音 ${voice.length} / 数据 ${dataModes.length}`, '设计板派生 · kind 原文照录', F.badge('派生')],
          [F.mono('带宽轴'), '5Hz–20kHz 对数尺；4 条文字读数只画基线', '设计板派生 · 不改写 bandwidth 原文', F.badge('派生')],
          [F.mono('用途 chips'), '说明「——」之前的模式缩写，按出现位置排序', '设计板派生 · 整句照录', F.badge('派生')],
          [F.mono('页头读数'), `${modes.length} 模式 · ${usage.length} 用途 · ${kindCounts.length} 类型 · 数值带宽范围`, '数组长度与带宽原文派生', F.badge('派生')],
          [F.mono('页尾自测'), '/modes → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'FT8 / FT4 · RTTY / PSK31 · PSK31 解码 · 数字语音组网 · SDR', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${modes.length} 条模式登记知识索引（标题 / 缩写 / 带宽 / 说明）`, 'core::search::knowledge_index', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'modes.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（modes_are_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-dma-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const familyPanel = `${F.panel('', '', `
    <div class="s9-dma-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（类型分族）→ 模式图谱（语音 / 数据两族 + 共用对数尺）→ 按用途选模式 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.mono'],
          ['差异清单', `本页 = ${modes.length} 模式 × 5 字段 + ${usage.length} 组用途 + 外壳自测 / 相关主题；无搜索 / 筛选 / 详情 / 排序 / 存储。`],
          ['相邻页面', '/modern-digital-modes 现代数字模式；/analog-modes 模拟模式；/digital-comms 数字通信原理；/ft8 /rtty /dv-network 专题页。'],
          ['覆盖路由', '/modes · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dma-family-panel', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dma-page">
    ${head}
    ${ledger}
    ${usagePanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${familyPanel}
  </div>`;
};
