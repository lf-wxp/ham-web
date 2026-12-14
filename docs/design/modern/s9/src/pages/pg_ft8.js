/* S9 CONSOLE · s9/src/pages/pg_ft8.js · FT8 / FT4 弱信号数字模式（/ft8）页面级板
   功能基线：crates/app/src/pages/ft8.rs
   + crates/app/src/components/slot_clock.rs（FT8 15 s / FT4 7.5 s 两行）
   + crates/app/src/components/ft8_practice/*（角色 / 场景 / 记录 / 7 种候选 / 自输入 / 反馈 / 成绩）
   + crates/core/src/ft8.rs::{FT8_CONCEPTS, FT8_FREQS, FT8_TIPS}
   + 路由外壳追加的「自测 3 题」（/ft8 → 调制）与「相关主题」（3 条）。
   版面：页头（60 秒时隙盘）→ 主时基（UTC + FT8 / FT4 两条 60 秒带）→ QSO 序列台
        → 双模式盘（4 概念）→ 频段尺（11 频点）/ 开台四检（4 条）→ 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   4 条概念、11 个频率与 4 条要点都是 crates/core 的逐字快照；时隙读数、练习场景与反馈是
   12:20:08 UTC 的静态快照。时隙盘、磁带、音梳、波段徽标、操作域与关键词 chip 只是呈现派生，
   原文整句仍在每条概念、每个频率与每条要点里。
   真实口径与差异见 docs/design/modern/s9-ft8-page-redesign.md。 */

/* crates/core/src/ft8.rs::FT8_CONCEPTS（4 条，字段逐字照录）。 */
S9.FT8_CONCEPTS = [
  ['FT8', '弱信号数字模式，15 秒周期，约 50Hz 带宽，8-FSK、音间隔 6.25Hz、77 比特消息。常见通联功率为 5–100W；几瓦即可完成远距离通联，mW 级只在极好传播 + 大天线 + 大批接收站的信标类场景才成立。'],
  ['FT4', 'FT8 的 7.5 秒快速版，适合比赛与快速交换。'],
  ['时间同步', '收发周期严格对齐 UTC，需用 NTP 同步时间；建议控制在 1 秒以内，超过约 2 秒基本解不出。'],
  ['WSJT-X / JTDX', '最常用的 FT8/FT4 收发软件，连接电台声卡与 CAT 控制。'],
];

/* crates/core/src/ft8.rs::FT8_FREQS（11 条，顺序与读数照录）。 */
S9.FT8_FREQS = [
  ['1.840 MHz', '160m FT8'],
  ['3.573 MHz', '80m FT8'],
  ['7.074 MHz', '40m FT8'],
  ['10.136 MHz', '30m FT8'],
  ['14.074 MHz', '20m FT8'],
  ['18.100 MHz', '17m FT8'],
  ['21.074 MHz', '15m FT8'],
  ['24.915 MHz', '12m FT8'],
  ['28.074 MHz', '10m FT8'],
  ['50.313 MHz', '6m FT8'],
  ['144.174 MHz', '2m FT8'],
];

/* crates/core/src/ft8.rs::FT8_TIPS（4 条，顺序照录）。 */
S9.FT8_TIPS = [
  '使用 USB 模式（即使频率在 10MHz 以下），软件通过音频实现收发。',
  '控制 ALC 不动作、不过载，保持信号干净。',
  '完整序列：CQ → 应答 → 信号报告 → RRR/73，由软件自动完成。',
  '日志自动记录，可导出 ADIF 与 LoTW 同步。',
];

/* 呈现派生：4 条概念的关键词只摘原文，不改写说明。 */
S9.FT8_MODE_META = [
  { mode: 'ft8', cycle: '15 s 周期', glyph: '8 音', keys: ['≈50Hz 带宽', '8-FSK', '6.25Hz 音间隔', '77 比特', '5–100W'] },
  { mode: 'ft4', cycle: '7.5 s 快速版', glyph: '4 音', keys: ['比赛', '快速交换'] },
  { mode: 'time', cycle: 'UTC 对齐', glyph: '≤1 s', keys: ['NTP', '1 秒以内', '约 2 秒解不出'] },
  { mode: 'software', cycle: '收发软件', glyph: 'CAT', keys: ['声卡', 'CAT 控制'] },
];

/* 4 条要点的操作域与关键词取自条文原文，只用于扫读。 */
S9.FT8_TIP_META = [
  { domain: 'mode', label: '模式', key: 'USB' },
  { domain: 'level', label: '电平', key: 'ALC' },
  { domain: 'sequence', label: '序列', key: 'CQ → 73' },
  { domain: 'log', label: '日志', key: 'ADIF / LoTW' },
];

/* 练习快照：我 BG1AAA（OM89），对方 K1ABC（FN31），我给 -07、对方给 -12。
   报文格式与 crates/core/src/ft8_practice.rs::Scenario::message 一致。 */
S9.FT8_SCENARIO = {
  me: 'BG1AAA',
  meGrid: 'OM89',
  them: 'K1ABC',
  themGrid: 'FN31',
  myReport: '-07',
  theirReport: '-12',
};
S9.FT8_KINDS = [
  ['CQ 呼叫', 'CQ BG1AAA OM89'],
  ['报网格', 'K1ABC BG1AAA OM89'],
  ['报信号报告', 'K1ABC BG1AAA -07'],
  ['收到并回报（R±nn）', 'K1ABC BG1AAA R-07'],
  ['RR73 收到并告别', 'K1ABC BG1AAA RR73'],
  ['RRR 收到', 'K1ABC BG1AAA RRR'],
  ['73 告别', 'K1ABC BG1AAA 73'],
];
S9.FT8_LOG = [
  ['me', '你', `CQ ${S9.FT8_SCENARIO.me} ${S9.FT8_SCENARIO.meGrid}`],
  ['them', '对方台', `${S9.FT8_SCENARIO.me} ${S9.FT8_SCENARIO.them} ${S9.FT8_SCENARIO.themGrid}`],
];

/* 60 秒时隙盘的刻度：每 5 秒一格，主刻度每 15 秒。 */
S9.ft8Ticks = () => Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
  const major = i % 3 === 0;
  const r1 = major ? 37 : 41;
  const r2 = 46;
  const x1 = (60 + Math.cos(a) * r1).toFixed(1);
  const y1 = (60 + Math.sin(a) * r1).toFixed(1);
  const x2 = (60 + Math.cos(a) * r2).toFixed(1);
  const y2 = (60 + Math.sin(a) * r2).toFixed(1);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" data-major="${major ? 1 : 0}"></line>`;
}).join('');

/* 8 秒处的指针：60 秒盘上 48°，从 12 点顺时针。 */
S9.ft8Hand = () => {
  const a = (8 / 60) * Math.PI * 2 - Math.PI / 2;
  const x1 = (60 + Math.cos(a) * 24).toFixed(1);
  const y1 = (60 + Math.sin(a) * 24).toFixed(1);
  const x2 = (60 + Math.cos(a) * 50).toFixed(1);
  const y2 = (60 + Math.sin(a) * 50).toFixed(1);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="s9-ft8-wheel-hand"></line><circle cx="${x2}" cy="${y2}" r="2.4" class="s9-ft8-wheel-dot"></circle>`;
};

S9.B.pg_ft8 = () => {
  const concepts = S9.FT8_CONCEPTS;
  const freqs = S9.FT8_FREQS;
  const tips = S9.FT8_TIPS;
  const contract = S9.routeDataContract('/ft8', 'modes');
  const count = `${concepts.length} 概念 · ${freqs.length} 频点 · ${tips.length} 条要点 · 2 个工具`;

  /* 页头：标题 + 60 秒时隙盘。盘只示意节拍，不是实测频谱 / 原子钟。 */
  const wheel = `<svg class="s9-ft8-wheel" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="52" class="s9-ft8-wheel-rim"></circle>
    <circle cx="60" cy="60" r="52" class="s9-ft8-wheel-ft8" transform="rotate(-90 60 60)"></circle>
    <circle cx="60" cy="60" r="44" class="s9-ft8-wheel-ft4" transform="rotate(-90 60 60)"></circle>
    ${S9.ft8Ticks()}
    ${S9.ft8Hand()}
    <text x="60" y="57" text-anchor="middle" class="s9-ft8-wheel-num">60s</text>
    <text x="60" y="70" text-anchor="middle" class="s9-ft8-wheel-cap">SLOT</text>
  </svg>`;

  const head = `<div class="s9-ft8-head" ${S9.attrI(1)}>
    <div class="s9-ft8-head-main">
      <span class="s9-ft8-kicker s9-mono">MODES / WEAK SIGNAL</span>
      <div class="s9-ft8-title-row">
        <h2 class="s9-h s9-ft8-title">FT8 / FT4</h2>
        <span class="s9-ft8-title-en s9-mono">15 S / 7.5 S · WEAK SIGNAL</span>
        <span class="s9-ft8-count s9-mono">${count}</span>
      </div>
      <p class="s9-ft8-sub">弱信号数字模式（FT8 = 8-FSK / FT4 = 4-FSK）· WSJT-X 操作 · 标准频率</p>
      <p class="s9-ft8-scope">只做弱信号数字模式的操作速查：时隙钟、标准序列练习、模式概念、常用频率与操作要点。FT8 解码在 <span class="s9-mono">/ft8-decode</span>；页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页数据。</p>
    </div>
    <div class="s9-ft8-head-side">
      <div class="s9-ft8-tags">${F.tag('LIVE · 时钟', { tone: 'blue' })}${F.tag('STATIC · 编译期')}${F.tag('LOCAL · 练习')}</div>
      <div class="s9-ft8-wheel-box">
        ${wheel}
        <div class="s9-ft8-wheel-legend">
          <span class="s9-ft8-wheel-row" data-mode="ft8"><i></i>FT8 · 15 s ×4</span>
          <span class="s9-ft8-wheel-row" data-mode="ft4"><i></i>FT4 · 7.5 s ×8</span>
          <span class="s9-ft8-wheel-row" data-mode="head"><i></i>60 秒 · 指针在 8 s</span>
        </div>
      </div>
      <span class="s9-note">时隙盘只示意 60 秒内的节拍与两条周期，不是原子钟读数；实时读数见下方主时基。</span>
    </div>
  </div>`;

  /* 主时基：UTC 读数 + 两条 60 秒带。带用同一时间轴，FT8 四格、FT4 八格。 */
  const tape = (mode, cells, current, fill, name, parity, start, remain) => {
    const segs = Array.from({ length: cells }, (_, i) => {
      const on = i === current;
      return `<span class="s9-ft8-cell" data-on="${on ? 1 : 0}">${on ? `<i style="width:${fill}%"></i>` : ''}</span>`;
    }).join('');
    return `<div class="s9-ft8-lane" data-mode="${mode}">
      <div class="s9-ft8-lane-id">
        <span class="s9-ft8-lane-name">${name}</span>
        <span class="s9-ft8-parity">${parity}</span>
      </div>
      <div class="s9-ft8-track" aria-hidden="true">${segs}</div>
      <div class="s9-ft8-lane-read">
        <span class="s9-ft8-remain"><b>${remain}</b><i>秒</i></span>
        <span class="s9-ft8-remain-label">距下一时隙</span>
        <span class="s9-ft8-start s9-mono">${start}</span>
      </div>
    </div>`;
  };

  const axis = `<div class="s9-ft8-axis" aria-hidden="true">
    <span style="left:0%">:00</span>
    <span style="left:25%">:15</span>
    <span style="left:50%">:30</span>
    <span style="left:75%">:45</span>
    <span style="left:100%">:60</span>
  </div>`;

  const base = `${F.panel('', '', `
    <div class="s9-ft8-base-body">
      <div class="s9-ft8-utc">
        <span class="s9-ft8-utc-label s9-mono">UTC · 本机时钟</span>
        <span class="s9-ft8-utc-clock s9-mono">12:20:08</span>
        <span class="s9-ft8-live"><i aria-hidden="true"></i>LIVE · 每 100 ms 取一次</span>
        <span class="s9-ft8-utc-note">读数取自浏览器系统时钟，不是原子钟；先对时（NTP）再发射。</span>
      </div>
      <div class="s9-ft8-tapes">
        ${tape('ft8', 4, 0, 53.3, 'FT8 · 15 秒', '偶数时隙', '本时隙始于 12:20:00 UTC', '7.0')}
        ${tape('ft4', 8, 1, 6.7, 'FT4 · 7.5 秒', '奇数时隙', '本时隙始于 12:20:07.5 UTC', '7.0')}
        ${axis}
      </div>
    </div>
    <div class="s9-ft8-panel-foot">
      ${F.note('时间取自本机系统时钟，请先对时（NTP）：FT8 / FT4 / WSPR 都要求时钟误差在 1 秒左右以内。播放导出的 WAV 时，在时隙起点按下播放。CQ 的一方通常在偶数时隙发，回呼的一方在奇数时隙发，两边错开才能互相听见。')}
      ${F.note('本板是 12:20:08 UTC 的静态快照；产品页每 100 ms 刷新，剩余时间显示到 0.1 秒。FT8 的 4 格 / FT4 的 8 格共用同一条 60 秒轴。')}
    </div>
  `, { className: 's9-ft8-base', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('主时基 / TIME BASE', '2 模式 · 100 ms 刷新 · UTC 对齐') })}`;

  /* QSO 序列台：角色 / 场景 / 记录 / 当前回合 / 7 种候选 / 自输入 / 三态反馈。 */
  const sc = S9.FT8_SCENARIO;
  const kindTile = ([label, text], i) => `<div class="s9-ft8-choice" data-kind="${i}"${i === 6 ? ' data-wide="1"' : ''}>
    <span class="s9-ft8-choice-kind">${label}</span>
    <span class="s9-ft8-choice-text s9-mono">${escText(text)}</span>
  </div>`;

  const logRow = ([who, label, text], i) => `<div class="s9-ft8-log-row" data-who="${who}">
    <span class="s9-ft8-log-no s9-mono">${pad(i + 1)}</span>
    <span class="s9-ft8-log-who">${label}</span>
    <span class="s9-ft8-log-text s9-mono">${escText(text)}</span>
  </div>`;

  const bench = `${F.panel('', '', `
    <p class="s9-ft8-bench-intro">对方刚发了这句，你下一句该发什么？这里只练标准序列：CQ、网格、信号报告、RR73 / RRR、73。报文都是「收件人 发件人 内容」，收件人在前。不解调音频，也不涉及远征、竞赛类报文。</p>
    <div class="s9-ft8-bench-controls">
      <div class="s9-ft8-roles" role="group" aria-label="本轮角色">
        <span class="s9-ft8-role" data-on="1">我先呼叫 CQ</span>
        <span class="s9-ft8-role" data-on="0">我回应对方的 CQ</span>
      </div>
      <span class="s9-ft8-newbtn">新一轮</span>
    </div>
    <div class="s9-ft8-scenario">
      <div class="s9-ft8-scenario-cell">
        <span class="s9-ft8-scenario-label">你</span>
        <span class="s9-ft8-scenario-value s9-mono">${sc.me} · ${sc.meGrid}</span>
      </div>
      <div class="s9-ft8-scenario-cell">
        <span class="s9-ft8-scenario-label">对方</span>
        <span class="s9-ft8-scenario-value s9-mono">${sc.them} · ${sc.themGrid}</span>
      </div>
      <div class="s9-ft8-scenario-cell">
        <span class="s9-ft8-scenario-label">你测得对方信号</span>
        <span class="s9-ft8-scenario-value s9-mono">${sc.myReport} dB</span>
        <span class="s9-ft8-scenario-note">要发报告时用它</span>
      </div>
    </div>
    <div class="s9-ft8-bench-split">
      <div class="s9-ft8-log">
        <div class="s9-ft8-subhead"><span>通联记录 / QSO LOG</span><span class="s9-mono">${S9.FT8_LOG.length} 条</span></div>
        ${S9.FT8_LOG.map(logRow).join('')}
        <div class="s9-ft8-log-foot">${F.note('答对一步才追加一行；对方的下一句由软件自动出现。记录里的报文都是「收件人 发件人 内容」，收件人在前。')}</div>
      </div>
      <div class="s9-ft8-turn">
        <div class="s9-ft8-subhead"><span>轮到你 / YOUR TURN</span><span class="s9-mono">第 2 / 3 次发射</span></div>
        <p class="s9-ft8-heard">对方刚发：<b class="s9-mono">${sc.me} ${sc.them} ${sc.themGrid}</b></p>
        <div class="s9-ft8-choices-head"><span>点选一条发出</span><span class="s9-mono">7 种报文</span></div>
        <div class="s9-ft8-choices">${S9.FT8_KINDS.map(kindTile).join('')}</div>
        <div class="s9-ft8-input">
          <span class="s9-ft8-input-label">或者自己输入报文</span>
          <span class="s9-ft8-input-field s9-mono">例如 K1ABC BG1AAA -07</span>
          <span class="s9-ft8-send">发送</span>
        </div>
      </div>
      <div class="s9-ft8-feedback">
        <div class="s9-ft8-feedback-item" data-tone="right">
          <span class="s9-ft8-feedback-tag">正确</span>
          <p>对，已发出：K1ABC BG1AAA OM89</p>
        </div>
        <div class="s9-ft8-feedback-item" data-tone="wrong">
          <span class="s9-ft8-feedback-tag">判错</span>
          <p>收件人和发件人写反了：收件人在前、发件人在后，你是发件人。</p>
        </div>
        <div class="s9-ft8-feedback-item" data-tone="score">
          <span class="s9-ft8-feedback-tag">结算</span>
          <p>这一轮结束：3 步里 2 步一次选对，共答错 1 次。</p>
        </div>
      </div>
    </div>
    <div class="s9-ft8-panel-foot">
      ${F.note('角色切换立即开新一轮；报文进入即转大写，回车与「发送」等价。判错停在原步并累计答错次数，答对才追加记录并推进。7 种候选都由当前场景生成，只是「我发给对方」的完整形式；收尾一步 RR73 与 RRR 都接受。')}
      ${F.note('序列台里的三块是本页的三种反馈状态（正确 / 判错 / 结算），不是同时出现；产品里只显示当前那一条。')}
    </div>
  `, { className: 's9-ft8-bench', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('QSO 序列台 / QSO BENCH', '6 步剧本 · 7 种报文 · 3 次发射') })}`;

  /* 双模式盘：FT8 / FT4 两张模式盘 + 时间同步 / 软件两张前置卡。 */
  const plate = ([name, desc], i) => {
    const meta = S9.FT8_MODE_META[i];
    const glyph = meta.mode === 'ft8'
      ? `<span class="s9-ft8-comb" aria-hidden="true">${Array.from({ length: 8 }, (_, k) => `<i data-on="${k === 3 ? 1 : 0}"></i>`).join('')}</span>`
      : meta.mode === 'ft4'
        ? `<span class="s9-ft8-comb s9-ft8-comb--ft4" aria-hidden="true">${Array.from({ length: 4 }, (_, k) => `<i data-on="${k === 1 ? 1 : 0}"></i>`).join('')}</span>`
        : `<span class="s9-ft8-plate-big s9-mono">${meta.glyph}</span>`;
    const glyphLabel = meta.mode === 'ft8'
      ? `${meta.glyph} · 音间隔 6.25Hz`
      : meta.mode === 'ft4'
        ? `${meta.glyph} · 半周期`
        : meta.mode === 'time'
          ? '允许误差 · NTP'
          : '连接 · 声卡 + CAT';
    return `<article class="s9-ft8-plate" data-mode="${meta.mode}">
      <div class="s9-ft8-plate-head">
        <h3>${escText(name)}</h3>
        <span class="s9-ft8-plate-cycle">${meta.cycle}</span>
      </div>
      <div class="s9-ft8-plate-glyph">${glyph}<span class="s9-ft8-plate-glyph-label s9-mono">${glyphLabel}</span></div>
      <p class="s9-ft8-plate-text">${escText(desc)}</p>
      <div class="s9-ft8-plate-keys">${meta.keys.map((k) => `<span class="s9-ft8-key">${escText(k)}</span>`).join('')}</div>
    </article>`;
  };

  const modes = `${F.panel('', '', `
    <div class="s9-ft8-plates">${concepts.map(plate).join('')}</div>
    <div class="s9-ft8-panel-foot">${F.note('四条概念逐字照录 core；周期、音数、关键词 chip 是从原文摘出的扫读标记，原文整句仍在每张盘下方。FT4 的 7.5 秒周期与时隙钟的 FT4 规格一致。')}</div>
  `, { className: 's9-ft8-modes', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('双模式盘 / MODE PLATES', '2 模式 + 2 个前置条件') })}`;

  /* 频段尺：11 个频点按 core 顺序竖排两列，160m→10m 为 HF，6m / 2m 标 VHF。 */
  const bandRow = ([freq, usage], i) => {
    const band = (usage.match(/^(\d+m)/) || [])[1] || '';
    const vhf = band === '6m' || band === '2m';
    return `<div class="s9-ft8-band" data-band="${band}" data-vhf="${vhf ? 1 : 0}">
      <span class="s9-ft8-band-dot" aria-hidden="true"></span>
      <span class="s9-ft8-band-badge s9-mono">${band}</span>
      <div class="s9-ft8-band-main">
        <span class="s9-ft8-band-freq s9-mono">${escText(freq)}</span>
        <span class="s9-ft8-band-usage">${escText(usage)}</span>
      </div>
      <span class="s9-ft8-band-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    </div>`;
  };

  const bands = `${F.panel('', '', `
    <div class="s9-ft8-bands-head">
      <span class="s9-ft8-bands-title">标准频率（USB 模式）</span>
      <span class="s9-ft8-bands-flag s9-mono">USB</span>
    </div>
    <div class="s9-ft8-band-cols">
      <div class="s9-ft8-ladder">${freqs.slice(0, 6).map(bandRow).join('')}</div>
      <div class="s9-ft8-ladder">${freqs.slice(6).map((f, i) => bandRow(f, i + 6)).join('')}</div>
    </div>
    <div class="s9-ft8-band-foot">
      <span class="s9-ft8-vhf-mark s9-mono">VHF</span>
      <span>6m / 2m 两个频点仍按 core 顺序排在 HF 之后；波段徽标取自用途前缀。</span>
    </div>
    <div class="s9-ft8-panel-foot">${F.note('频率与用途逐字照录 core；11 个频点按 1.840 → 144.174 MHz 升序，左列读完再读右列。USB 来自本页标题，不是额外参数。')}</div>
  `, { className: 's9-ft8-bands', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('频段尺 / BAND LADDER', `${freqs.length} 个频点 · USB · 1.840 → 144.174 MHz`) })}`;

  /* 开台四检：4 条要点各给一个操作域与关键词，条文逐字照录。 */
  const checkRow = (text, i) => {
    const meta = S9.FT8_TIP_META[i];
    return `<div class="s9-ft8-check" data-domain="${meta.domain}">
      <span class="s9-ft8-check-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-ft8-check-domain">${meta.label}</span>
      <p class="s9-ft8-check-text">${escText(text)}</p>
      <span class="s9-ft8-check-key s9-mono">${escText(meta.key)}</span>
    </div>`;
  };

  const checks = `${F.panel('', '', `
    <div class="s9-ft8-check-list">${tips.map(checkRow).join('')}</div>
    <div class="s9-ft8-panel-foot">${F.note('四条要点逐字照录 core；操作域与关键词 chip 只用于扫读，不是新参数。第 3 条对应上方 QSO 序列台的标准序列。')}</div>
  `, { className: 's9-ft8-checks', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('开台四检 / PRE-FLIGHT', `${tips.length} 项 · 模式 / 电平 / 序列 / 日志`) })}`;

  const deck = `<div class="s9-ft8-deck">${bands}${checks}</div>`;

  /* 页尾外壳块：只标位置与行为，不复制题目 / 目标页内容。 */
  const after = `${F.panel('', '', `
    <div class="s9-ft8-after-body">
      <div class="s9-ft8-after-cell">
        <div class="s9-ft8-after-head"><span class="s9-ft8-after-no s9-mono">01</span><span class="s9-ft8-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-ft8-after-figure"><span class="s9-ft8-after-num">3</span><span class="s9-ft8-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /ft8 → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-ft8-after-cell">
        <div class="s9-ft8-after-head"><span class="s9-ft8-after-no s9-mono">02</span><span class="s9-ft8-after-flag s9-mono">静态登记</span></div>
        <h3>相关主题</h3>
        <div class="s9-ft8-topics">${['RTTY / PSK31', '数字模式', 'WSPR'].map((t) => F.tag(t)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-ft8-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-ft8-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-ft8-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ft8-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ft8-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-ft8-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右时隙盘；主时基左 UTC、右两条 60 秒带；QSO 序列台左记录、右回合；频段尺与开台四检 1.25 : 1。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '页头纵排，时隙盘整宽保留；主时基 UTC 在上、两条带整宽；QSO 序列台记录与回合纵排；下半版单列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '标题两行、计数独立一行；磁带整宽、刻度隐藏末端；7 个候选两列压缩；频段尺单列 11 行；页尾两卡纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-ft8-layouts-foot">${F.note('本页有输入与判分，但没有筛选、排序、详情或本地存储；状态只有「进行中 / 正确 / 判错 / 结算」四处，已在上方 QSO 序列台画全。')}</div>
  `, { className: 's9-ft8-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-ft8-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('概念表'), `${concepts.length} 条 × 2 字段：name / desc`, 'ham_web_core::ft8::FT8_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('标准频率'), `${freqs.length} 条 × 2 字段：freq / usage；1.840 → 144.174 MHz`, 'ham_web_core::ft8::FT8_FREQS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${tips.length} 条：模式 / 电平 / 序列 / 日志`, 'ham_web_core::ft8::FT8_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('时隙钟'), 'FT8 15 s / FT4 7.5 s；UTC 读数、起点、剩余 0.1 s、奇偶', 'ham_web_core::slot_clock::{FT8, FT4} + Date.now()', F.badge('本机时钟')],
          [F.mono('练习剧本'), '6 步 / 2 角色 / 7 种报文 / 3 次发射', 'ham_web_core::ft8_practice::{Scenario, Session, Kind}', F.badge('本地生成')],
          [F.mono('判分与成绩'), '一次选对 / 累计答错 / 3 步后结算', 'ft8_practice::{Verdict, Mistake, Score}', F.badge('只在内存')],
          [F.mono('台站信息'), '呼号 / 网格取自日志台站；缺失回退 BG1AAA / OM89', 'pages::log::use_log_store + DEFAULT_CALL / DEFAULT_GRID', F.badge('本地存档', 'accent')],
          [F.mono('页尾自测'), '/ft8 → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), 'RTTY / PSK31 · 数字模式 · WSPR', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'ft8.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（ft8_data_populated）；时钟读不出时不画读数；练习始终可开新局', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；练习成绩只在内存', '页面无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('时隙盘、磁带、音梳、波段徽标、操作域与关键词 chip 都是版式层：core 只有概念 / 频率 / 要点三组原文，练习剧本由场景生成；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档以外的状态。')}
  `, { className: 's9-ft8-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-ft8-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 主时基 → QSO 序列台 → 双模式盘 → 频段尺 / 开台四检 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${concepts.length} 概念 + ${freqs.length} 个频点 + ${tips.length} 条要点 + 两个工具（时隙钟 / 练习）；无搜索 / 筛选 / 详情 / 存储。`],
          ['相邻页面', '/modes 数字模式总览；/ft8-decode FT8 / FT4 解码；/wspr WSPR；/rtty RTTY / PSK31。本页只做操作速查。'],
          ['覆盖路由', '/ft8 · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ft8-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ft8-page" data-route-board="pg_ft8" data-sig="read" data-data-source="ham_web_core::ft8 + slot_clock + ft8_practice" data-availability="${escText(contract.availability)}">
    ${head}
    ${base}
    ${bench}
    ${modes}
    ${deck}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
