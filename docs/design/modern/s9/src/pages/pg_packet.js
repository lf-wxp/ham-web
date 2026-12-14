/* S9 CONSOLE · s9/src/pages/pg_packet.js · Packet Radio 分组无线电（/packet）页面级板
   功能基线：crates/app/src/pages/packet.rs
   + crates/core/src/packet.rs::{PACKET_CONCEPTS, PACKET_APPS, PACKET_TIPS}
   + 路由外壳追加的「自测 3 题」（/packet → 调制）与「相关主题」。
   版面：页头（帧预览）→ 协议栈（Packet / AX.25 两卡 + AX.25 帧带）
        → 台站链（KISS / TNC / Digipeater）→ 速率台（速率导语 + 300/1200/9600 档位
        + Bell 202 / G3RUH 两张调制卡）→ 应用载荷（3 卡）→ 操作纪律（4 条）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   9 条概念、3 条应用与 4 条要点都是 crates/core 的逐字快照。
   帧字段、台站角色、速率档位、AFSK 双音、1+8+1 位帧、应用图标与操作域只是呈现派生：
   原文整句仍在每张卡、每一行里。页面本身没有输入、判分、筛选、详情、存储或请求；
   页尾两个外壳块有真实数据，只标位置。
   真实口径与差异见 docs/design/modern/s9-packet-page-redesign.md。 */

/* crates/core/src/packet.rs::PACKET_CONCEPTS 前 3 条（逐字照录）。
   AX.25 帧作帧带导语；Packet / AX.25 作协议栈前两层。 */
S9.PKT_PROTOCOL = [
  {
    no: '01',
    key: 'Packet',
    role: '数据包',
    en: 'DATA PACKET',
    tone: 'accent',
    text: '把数据切成带地址的数据包，用 AX.25 协议传输。',
    readout: '数据 → 带地址的包',
    glyph: 'packet',
  },
  {
    no: '02',
    key: 'AX.25',
    role: '链路层',
    en: 'LINK LAYER',
    tone: 'blue',
    text: '业余分组通信的链路层协议，含源/目的呼号与校验。',
    readout: '源呼号 · 目的呼号 · 校验',
    glyph: 'link',
  },
];

/* PACKET_CONCEPTS 第 3 条。帧字段只把原文里的字段名按顺序摊开，
   等宽排版，不代表实际字节长度。 */
S9.PKT_FRAME = {
  no: '03',
  key: 'AX.25 帧',
  role: '帧结构',
  en: 'AX.25 FRAME',
  text: '以 0x7E 标志定界，含地址字段（呼号 + SSID，含扩展位）、控制与 PID 字段、信息字段及 CRC-16 校验；链路用 NRZI 编码与比特填充。',
  fields: [
    { key: '7E', label: '标志', note: '0x7E 定界', flag: 1 },
    { key: 'ADDR', label: '地址', note: '呼号 + SSID · 扩展位', tone: 'blue' },
    { key: 'CTRL', label: '控制', note: '控制字段' },
    { key: 'PID', label: 'PID', note: 'PID 字段' },
    { key: 'INFO', label: '信息', note: '信息字段' },
    { key: 'CRC', label: '校验', note: 'CRC-16 校验' },
    { key: '7E', label: '标志', note: '0x7E 定界', flag: 1 },
  ],
};

/* PACKET_CONCEPTS 第 4–6 条（逐字照录）。 */
S9.PKT_STATIONS = [
  {
    no: '04',
    key: 'KISS',
    role: '串行封装',
    en: 'HOST ↔ TNC',
    tone: 'accent',
    text: 'Keep It Simple Stupid，TNC 与主机间的串行封装：0xC0 定界、0xDB 转义，使软件可替代硬件 TNC。',
    readout: '主机 ⇄ TNC',
    tags: ['0xC0 定界', '0xDB 转义'],
  },
  {
    no: '05',
    key: 'TNC',
    role: '终端节点控制器',
    en: 'DATA ↔ AUDIO',
    tone: 'blue',
    text: '终端节点控制器，在数据流与电台音频之间相互转换。',
    readout: '数据流 ⇄ 电台音频',
    tags: ['数据流', '电台音频'],
  },
  {
    no: '06',
    key: 'Digipeater',
    role: '数字中继',
    en: 'CALLSIGN PATH',
    tone: 'gold',
    text: '数字中继，按呼号路径逐跳转发分组。',
    readout: '按呼号路径 · 逐跳转发',
    tags: ['呼号路径', '逐跳转发'],
  },
];

/* PACKET_CONCEPTS 第 7–9 条（逐字照录）。 */
S9.PKT_RATE = {
  no: '07',
  key: '速率',
  text: 'VHF/UHF 常用 1200 / 9600 baud，HF 常用 300 baud。',
  chips: ['1200 / 9600 baud', 'HF 300 baud'],
};

S9.PKT_LADDER = [
  { baud: '300', band: 'HF', mode: '常用档', tone: 'gold' },
  { baud: '1200', band: 'VHF / UHF', mode: 'Bell 202', tone: 'accent' },
  { baud: '9600', band: 'VHF / UHF', mode: 'G3RUH', tone: 'blue' },
];

S9.PKT_MODEMS = [
  {
    no: '08',
    key: 'Bell 202',
    rate: '1200 baud',
    role: 'AFSK',
    tone: 'accent',
    text: 'VHF 主流：AFSK，mark 1200 Hz、space 2200 Hz，1200 baud、1 个起始位 + 8 数据位 + 1 个停止位。',
    tags: ['mark 1200 Hz', 'space 2200 Hz', '1 起始 + 8 数据 + 1 停止'],
  },
  {
    no: '09',
    key: 'G3RUH',
    rate: '9600 baud',
    role: '直接 FSK',
    tone: 'blue',
    text: '直接 FSK 调制（不经音频 AFSK），需电台有平坦的 9600 接口与足够带宽，不能用普通话音麦克风口。',
    tags: ['直接 FSK', '平坦 9600 接口', '足够带宽', '非话音麦克风口'],
  },
];

/* crates/core/src/packet.rs::PACKET_APPS（3 条，名称与说明逐字照录）。
   tag 只摘原文关键词，glyph 只是应用形态示意。 */
S9.PKT_APPS = [
  {
    no: '01',
    name: 'APRS',
    tone: 'blue',
    glyph: 'position',
    tag: '位置 · 气象 · 短消息',
    text: '基于 Packet 的位置、气象与短消息自动广播。',
  },
  {
    no: '02',
    name: 'Packet BBS',
    tone: 'gold',
    glyph: 'board',
    tag: '留言 · 文件',
    text: '业余分组公告板，可留言与收发文件。',
  },
  {
    no: '03',
    name: 'Winlink',
    tone: 'green',
    glyph: 'mail',
    tag: '全球邮件 · 应急',
    text: '通过 HF/VHF 电台收发电子邮件的全球网关，应急通信刚需。',
  },
];

/* crates/core/src/packet.rs::PACKET_TIPS（4 条，顺序照录）。 */
S9.PKT_TIPS = [
  { domain: '硬件', en: 'HARDWARE', key: '声卡 + 软件', text: '现代 TNC 可用声卡 + 软件（如 Direwolf）替代专用硬件。' },
  { domain: '接入', en: 'ACCESS', key: 'Winlink Express', text: 'Winlink 用 Winlink Express 接入，支持 Pactor / ARDOP / VARA 等协议。' },
  { domain: '传播', en: 'PROPAGATION', key: 'HF · 覆盖远', text: 'HF Packet 速度慢但覆盖远，适合长距离与应急场景。' },
  { domain: '频率', en: 'FREQUENCY', key: '勿占话音频率', text: '收发前确认频率占用情况，分组信号勿占用话音通联频率。', tone: 'gold' },
];

/* 帧带：页头缩略与正文共用同一组字段，位置与顺序不会互相矛盾。 */
S9.pktTapeCell = (f, mini) => `<span class="s9-pkt-tape-cell" data-flag="${f.flag ? 1 : 0}" data-tone="${f.tone || ''}">
  <b class="s9-mono">${f.key}</b>
  <i>${f.label}</i>
</span>`;

S9.pktTape = (mini) => `<div class="s9-pkt-tape${mini ? ' s9-pkt-tape--mini' : ''}" role="img" aria-label="AX.25 帧字段顺序：0x7E 标志、地址（呼号 + SSID，含扩展位）、控制、PID、信息、CRC-16 校验、0x7E 标志。">
  ${S9.PKT_FRAME.fields.map(f => S9.pktTapeCell(f, mini)).join('')}
</div>`;

S9.pktFrameCell = (f, i) => `<div class="s9-pkt-frame-cell" data-flag="${f.flag ? 1 : 0}" data-tone="${f.tone || ''}">
  <span class="s9-pkt-frame-no s9-mono" aria-hidden="true">F${pad(i + 1)}</span>
  <span class="s9-pkt-frame-key s9-mono">${f.key}</span>
  <span class="s9-pkt-frame-label">${f.label}</span>
  <span class="s9-pkt-frame-note">${f.note}</span>
</div>`;

S9.pktProtoGlyph = (kind) => (kind === 'packet'
  ? `<svg class="s9-pkt-glyph" viewBox="0 0 260 60" fill="none" aria-hidden="true">
      <path class="s9-pkt-glyph-dash" d="M4 30h28M228 30h28"></path>
      <circle class="s9-pkt-glyph-dot" cx="10" cy="30" r="1.6"></circle>
      <circle class="s9-pkt-glyph-dot" cx="18" cy="30" r="1.6"></circle>
      <circle class="s9-pkt-glyph-dot" cx="26" cy="30" r="1.6"></circle>
      <g class="s9-pkt-glyph-box">
        <rect x="38" y="14" width="52" height="32" rx="4"></rect>
        <rect x="102" y="14" width="52" height="32" rx="4"></rect>
        <rect x="166" y="14" width="52" height="32" rx="4"></rect>
      </g>
      <g class="s9-pkt-glyph-line">
        <path d="M48 25h22M48 32h12"></path>
        <path d="M112 25h22M112 32h12"></path>
        <path d="M176 25h22M176 32h12"></path>
      </g>
      <g class="s9-pkt-glyph-dot">
        <circle cx="80" cy="22" r="2"></circle>
        <circle cx="144" cy="22" r="2"></circle>
        <circle cx="208" cy="22" r="2"></circle>
      </g>
    </svg>`
  : `<svg class="s9-pkt-glyph" viewBox="0 0 260 60" fill="none" aria-hidden="true">
      <g class="s9-pkt-glyph-box">
        <rect x="8" y="16" width="78" height="28" rx="4"></rect>
        <rect x="174" y="16" width="78" height="28" rx="4"></rect>
      </g>
      <g class="s9-pkt-glyph-line">
        <path d="M22 30h34M22 37h22"></path>
        <path d="M188 30h34M188 37h22"></path>
      </g>
      <path class="s9-pkt-glyph-dash" d="M88 30h52M142 30h30"></path>
      <path class="s9-pkt-glyph-check" d="M113 30l7 7 15-17"></path>
    </svg>`);

S9.pktAppGlyph = (kind) => {
  if (kind === 'position') {
    return `<svg class="s9-pkt-app-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
      <path class="s9-pkt-app-line" d="M6 44c13-18 22-23 34-15s21 4 34-17"></path>
      <circle class="s9-pkt-app-dot" cx="6" cy="44" r="2.6"></circle>
      <circle class="s9-pkt-app-dot" cx="40" cy="29" r="2.2"></circle>
      <circle class="s9-pkt-app-ring" cx="76" cy="18" r="10"></circle>
      <path class="s9-pkt-app-pin" d="M76 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM76 20v6"></path>
    </svg>`;
  }
  if (kind === 'board') {
    return `<svg class="s9-pkt-app-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
      <rect class="s9-pkt-app-line" x="10" y="8" width="76" height="40" rx="4"></rect>
      <path class="s9-pkt-app-line" d="M10 18h76"></path>
      <path class="s9-pkt-app-line" d="M22 26h24M22 33h18M22 40h24"></path>
      <rect class="s9-pkt-app-note" x="58" y="23" width="18" height="14" rx="2"></rect>
      <circle class="s9-pkt-app-dot" cx="64" cy="18" r="1.6"></circle>
      <circle class="s9-pkt-app-dot" cx="73" cy="18" r="1.6"></circle>
      <path class="s9-pkt-app-line" d="M58 30h18M58 34h10"></path>
    </svg>`;
  }
  return `<svg class="s9-pkt-app-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
    <rect class="s9-pkt-app-line" x="8" y="16" width="52" height="30" rx="3"></rect>
    <path class="s9-pkt-app-line" d="M8 18l26 18 26-18"></path>
    <circle class="s9-pkt-app-ring" cx="74" cy="28" r="14"></circle>
    <path class="s9-pkt-app-line" d="M60 28h28M74 14c6 8 6 20 0 28M74 14c-6 8-6 20 0 28"></path>
  </svg>`;
};

S9.pktBellScope = () => `<div class="s9-pkt-scope" aria-hidden="true">
  <div class="s9-pkt-scope-row">
    <span class="s9-pkt-scope-label s9-mono">mark 1200 Hz</span>
    <svg class="s9-pkt-scope-wave" viewBox="0 0 300 18" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 9c6.25-9 18.75-9 25 0s18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0"></path>
    </svg>
  </div>
  <div class="s9-pkt-scope-row" data-tone="space">
    <span class="s9-pkt-scope-label s9-mono">space 2200 Hz</span>
    <svg class="s9-pkt-scope-wave" viewBox="0 0 300 18" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 9c3.4-9 10.2-9 13.6 0s10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0"></path>
    </svg>
  </div>
</div>`;

S9.pktBitFrame = () => `<div class="s9-pkt-bitframe" role="img" aria-label="Bell 202 位帧：1 个起始位 + 8 个数据位 + 1 个停止位。">
  <span class="s9-pkt-bit" data-kind="start">起始</span>
  ${Array.from({ length: 8 }, (_, i) => `<span class="s9-pkt-bit s9-mono">D${i}</span>`).join('')}
  <span class="s9-pkt-bit" data-kind="stop">停止</span>
</div>`;

S9.pktG3ruhScope = () => `<div class="s9-pkt-direct" aria-hidden="true">
  <div class="s9-pkt-direct-flow">
    <span class="s9-pkt-direct-box s9-mono">DATA</span>
    <i class="s9-pkt-direct-arrow"></i>
    <span class="s9-pkt-direct-box">直接 FSK</span>
    <i class="s9-pkt-direct-arrow"></i>
    <span class="s9-pkt-direct-box">电台 9600 接口</span>
  </div>
  <svg class="s9-pkt-direct-wave" viewBox="0 0 300 34" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path d="M0 28h18V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24"></path>
  </svg>
</div>`;

S9.pktProtoCard = (c) => `<article class="s9-pkt-proto-card" data-tone="${c.tone}">
  <header class="s9-pkt-proto-head">
    <span class="s9-pkt-proto-no s9-mono" aria-hidden="true">${c.no}</span>
    <span class="s9-pkt-proto-role">${c.role}</span>
    <span class="s9-pkt-proto-en s9-mono">${c.en}</span>
  </header>
  <h3 class="s9-pkt-proto-name">${escText(c.key)}</h3>
  <p class="s9-pkt-proto-text">${escText(c.text)}</p>
  <div class="s9-pkt-proto-glyph-box">${S9.pktProtoGlyph(c.glyph)}</div>
  <span class="s9-pkt-proto-readout s9-mono">${escText(c.readout)}</span>
</article>`;

S9.pktStation = (s, i) => `<article class="s9-pkt-station" data-tone="${s.tone}" role="listitem">
  <header class="s9-pkt-station-head">
    <span class="s9-pkt-station-no s9-mono" aria-hidden="true">${s.no}</span>
    <span class="s9-pkt-station-role">${s.role}</span>
    <span class="s9-pkt-station-en s9-mono">${s.en}</span>
  </header>
  <h3 class="s9-pkt-station-name">${escText(s.key)}</h3>
  <p class="s9-pkt-station-text">${escText(s.text)}</p>
  <div class="s9-pkt-station-tags">${s.tags.map(t => `<span class="s9-pkt-chip s9-mono">${escText(t)}</span>`).join('')}</div>
  <span class="s9-pkt-station-readout s9-mono">${escText(s.readout)}</span>
</article>
${i < S9.PKT_STATIONS.length - 1 ? '<span class="s9-pkt-link" aria-hidden="true" role="presentation"><i></i></span>' : ''}`;

S9.pktModem = (m) => `<article class="s9-pkt-modem" data-tone="${m.tone}" data-modem="${m.key === 'Bell 202' ? 'bell' : 'g3ruh'}">
  <header class="s9-pkt-modem-head">
    <span class="s9-pkt-modem-no s9-mono" aria-hidden="true">${m.no}</span>
    <h3 class="s9-pkt-modem-name">${escText(m.key)}</h3>
    <span class="s9-pkt-modem-rate s9-mono">${m.rate}</span>
    <span class="s9-pkt-modem-role">${m.role}</span>
  </header>
  ${m.key === 'Bell 202' ? `${S9.pktBellScope()}${S9.pktBitFrame()}` : `${S9.pktG3ruhScope()}`}
  <p class="s9-pkt-modem-text">${escText(m.text)}</p>
  <div class="s9-pkt-modem-tags">${m.tags.map(t => `<span class="s9-pkt-chip${t.startsWith('非话音') ? ' s9-pkt-chip--warn' : ''} s9-mono">${escText(t)}</span>`).join('')}</div>
</article>`;

S9.pktApp = (a) => `<article class="s9-pkt-app" data-tone="${a.tone}">
  <header class="s9-pkt-app-head">
    <span class="s9-pkt-app-no s9-mono" aria-hidden="true">PAYLOAD ${a.no}</span>
    <span class="s9-pkt-app-tag">${escText(a.tag)}</span>
  </header>
  <div class="s9-pkt-app-glyph-box">${S9.pktAppGlyph(a.glyph)}</div>
  <h3 class="s9-pkt-app-name">${escText(a.name)}</h3>
  <p class="s9-pkt-app-text">${escText(a.text)}</p>
</article>`;

S9.pktTip = (t, i) => `<li class="s9-pkt-tip" data-tone="${t.tone || ''}">
  <span class="s9-pkt-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
  <span class="s9-pkt-tip-domain">${t.domain}<i class="s9-mono">${t.en}</i></span>
  <span class="s9-pkt-tip-text">${escText(t.text)}</span>
  <span class="s9-pkt-tip-key s9-mono">${escText(t.key)}</span>
</li>`;

S9.B.pg_packet = () => {
  const protocol = S9.PKT_PROTOCOL;
  const frame = S9.PKT_FRAME;
  const stations = S9.PKT_STATIONS;
  const rate = S9.PKT_RATE;
  const ladder = S9.PKT_LADDER;
  const modems = S9.PKT_MODEMS;
  const apps = S9.PKT_APPS;
  const tips = S9.PKT_TIPS;
  const contract = S9.routeDataContract('/packet', 'modes');
  const count = `${protocol.length + 1 + stations.length + 1 + modems.length} 概念 · ${apps.length} 应用 · ${tips.length} 要点`;

  const head = `<div class="s9-pkt-head" ${S9.attrI(1)}>
    <div class="s9-pkt-head-main">
      <span class="s9-pkt-kicker s9-mono">MODES / PACKET RADIO</span>
      <div class="s9-pkt-title-row">
        <h2 class="s9-h s9-pkt-title">Packet Radio 分组无线电</h2>
        <span class="s9-pkt-title-en s9-mono">AX.25 · TNC · WINLINK</span>
        <span class="s9-pkt-count s9-mono">${count}</span>
      </div>
      <p class="s9-pkt-sub">AX.25 · TNC · Winlink 邮件网关</p>
      <p class="s9-pkt-scope">只做分组无线电的三层速查：协议、台站与速率，共 ${protocol.length + 1 + stations.length + 1 + modems.length} 条概念、${apps.length} 种典型应用与 ${tips.length} 条操作要点；不展开报文编码、SSID 规划、TNC 参数或 Winlink 网关架设。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-pkt-head-side">
      <div class="s9-pkt-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-pkt-tape-mini">
        <div class="s9-pkt-tape-mini-head"><span>帧预览 / FRAME PREVIEW</span><span class="s9-mono">AX.25 · 7 FIELD</span></div>
        ${S9.pktTape(true)}
        <p class="s9-pkt-tape-mini-note s9-mono">0x7E 定界 · NRZI · 比特填充 · CRC-16</p>
      </div>
    </div>
  </div>`;

  const protocolPanel = `${F.panel('', '', `
    <div class="s9-pkt-proto">
      ${protocol.map(S9.pktProtoCard).join('')}
    </div>
    <div class="s9-pkt-frame">
      <header class="s9-pkt-frame-head">
        <span class="s9-pkt-frame-no s9-mono" aria-hidden="true">${frame.no}</span>
        <h3 class="s9-pkt-frame-name">${escText(frame.key)}</h3>
        <span class="s9-pkt-frame-role">${frame.role}</span>
        <span class="s9-pkt-frame-en s9-mono">${frame.en}</span>
        <span class="s9-pkt-frame-tag s9-mono">7 FIELD</span>
      </header>
      <div class="s9-pkt-frame-band">${frame.fields.map(S9.pktFrameCell).join('')}</div>
      <p class="s9-pkt-frame-text">${escText(frame.text)}</p>
      <div class="s9-pkt-frame-foot s9-mono">NRZI 编码 · 比特填充 · 0x7E 首尾定界</div>
    </div>
    <div class="s9-pkt-panel-foot">${F.note('协议栈把 01–03 按「数据包 → 链路协议 → 帧结构」顺序展开；帧字段只把 AX.25 帧原文里的字段名按序摊开，等宽排版不代表实际字节长度。三条原文整句仍是唯一事实。')}</div>
  `, { className: 's9-pkt-protocol', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('协议栈 / PROTOCOL STACK', `核心概念 01–03 · Packet → AX.25 → 帧`) })}`;

  const stationPanel = `${F.panel('', '', `
    <div class="s9-pkt-chain" role="list" aria-label="台站链：KISS 串行封装、TNC 终端节点控制器、数字中继。">
      ${stations.map(S9.pktStation).join('')}
    </div>
    <div class="s9-pkt-chain-foot">${F.note('KISS 是主机与 TNC 之间的串行封装，TNC 在数据流与电台音频之间转换，数字中继按呼号路径逐跳转发分组。箭头只表示接口关系，不代表实际拓扑，也不表示每个分组都必须经过数字中继。')}</div>
  `, { className: 's9-pkt-station-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('台站链 / STATION CHAIN', `核心概念 04–06 · 主机 → TNC → 空中`) })}`;

  const ratePanel = `${F.panel('', '', `
    <div class="s9-pkt-rate-lead">
      <span class="s9-pkt-rate-no s9-mono" aria-hidden="true">${rate.no}</span>
      <div class="s9-pkt-rate-body">
        <h3 class="s9-pkt-rate-name">${rate.key}</h3>
        <p class="s9-pkt-rate-text">${escText(rate.text)}</p>
      </div>
      <div class="s9-pkt-rate-chips">${rate.chips.map(c => `<span class="s9-pkt-chip s9-mono">${escText(c)}</span>`).join('')}</div>
    </div>
    <div class="s9-pkt-ladder" role="list" aria-label="速率档位：HF 常用 300 baud，VHF 与 UHF 常用 1200 与 9600 baud。">
      ${ladder.map(l => `<div class="s9-pkt-rung" data-tone="${l.tone}" role="listitem">
        <span class="s9-pkt-rung-band s9-mono">${l.band}</span>
        <span class="s9-pkt-rung-value s9-mono">${l.baud}</span>
        <span class="s9-pkt-rung-unit s9-mono">baud</span>
        <span class="s9-pkt-rung-mode">${l.mode}</span>
      </div>`).join('')}
    </div>
    <div class="s9-pkt-ladder-note s9-mono">档位示意 · 非线性轴 · 不是同一把等距刻度</div>
    <div class="s9-pkt-modems">${modems.map(S9.pktModem).join('')}</div>
    <div class="s9-pkt-panel-foot">${F.note('300 / 1200 / 9600 baud 三档取自「速率」原文；AFSK 双音、1+8+1 位帧与直接 FSK 方波只是调制形态示意，不表示实测频谱、电平或带宽。')}</div>
  `, { className: 's9-pkt-rate-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('速率台 / RATE DECK', `核心概念 07–09 · 300 / 1200 / 9600 baud`) })}`;

  const appsPanel = `${F.panel('', '', `
    <div class="s9-pkt-apps">${apps.map(S9.pktApp).join('')}</div>
    <div class="s9-pkt-panel-foot">${F.note('三张载荷卡按 core 原文顺序排列；位置 / 公告板 / 邮件三种图标只表示应用形态，不是报文格式、设备界面或服务入口。')}</div>
  `, { className: 's9-pkt-apps-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('应用载荷 / PAYLOADS', `典型应用 · ${apps.length} 条 · 原文顺序`) })}`;

  const tipsPanel = `${F.panel('', '', `
    <ol class="s9-pkt-tips">${tips.map(S9.pktTip).join('')}</ol>
    <div class="s9-pkt-panel-foot">${F.note('四条要点逐字照录 core，顺序不变；操作域与右侧关键词只从条文摘取，用于扫读，不新增设备或协议事实。')}</div>
  `, { className: 's9-pkt-tips-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('操作纪律 / OPERATING NOTES', `操作要点 · ${tips.length} 条 · 原文顺序`) })}`;

  const afterPanel = `${F.panel('', '', `
    <div class="s9-pkt-after-body">
      <div class="s9-pkt-after-cell">
        <span class="s9-pkt-after-no s9-mono">01</span>
        <div class="s9-pkt-after-main"><h3>自测 3 题</h3><span class="s9-pkt-after-state">本地题库 · 可空</span></div>
        <p class="s9-note">按 /packet → 调制从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-pkt-after-cell">
        <span class="s9-pkt-after-no s9-mono">02</span>
        <div class="s9-pkt-after-main"><h3>相关主题</h3><span class="s9-pkt-after-state">3 条</span></div>
        <div class="s9-pkt-after-chips"><span>APRS</span><span>数字模式</span><span>FT8 / FT4</span></div>
      </div>
      <div class="s9-pkt-after-cell">
        <span class="s9-pkt-after-no s9-mono">03</span>
        <div class="s9-pkt-after-main"><h3>站点页脚</h3><span class="s9-pkt-after-state">外壳承担</span></div>
        <p class="s9-note">页面未调用 use_no_site_footer，页脚由站点外壳承担；本页没有溯源行，设计板不画页脚。</p>
      </div>
    </div>
    <div class="s9-pkt-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与行为，不复制题目、不画假选项。')}</div>
  `, { className: 's9-pkt-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '外壳块 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-pkt-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-pkt-layout" data-tone="${tone || ''}">
    ${F.tag(label, tone ? { tone } : {})}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-pkt-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-pkt-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右帧预览；协议栈 2 卡 + 7 格帧带；台站链 3 卡横排；速率台导语 + 3 档横排 + 2 张调制卡；载荷 3 卡；要点 4 行。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '帧预览转为通栏；协议栈 2 卡保持；台站链 ≤900 纵排；调制卡 ≤900 单列；载荷 3 卡；要点收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '全部纵排：帧带 4+3 折行，台站链 / 调制卡 / 载荷卡逐张纵排；速率档位 ≤480 单列；无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动 + 3 条相关', '自测与相关主题由路由外壳追加；自测候选不足按实际条数，无候选整块不出现；站点页脚由外壳承担。', 'after')}
    </div>
    <div class="s9-pkt-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-pkt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-pkt-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '标题 Packet Radio 分组无线电 / 副标题 AX.25 · TNC · Winlink 邮件网关', 'shell.packet-radio · knowledge.ax-25-tnc-winlink', F.badge('界面词典', 'accent')],
          [F.mono('核心概念'), '9 条（名称 + 说明）：Packet / AX.25 / AX.25 帧 / KISS / TNC / Digipeater / 速率 / Bell 202 / G3RUH', 'ham_web_core::packet::PACKET_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('典型应用'), '3 条（名称 + 说明）', 'ham_web_core::packet::PACKET_APPS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), '4 条（逐句）', 'ham_web_core::packet::PACKET_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('协议栈'), 'Packet / AX.25 / AX.25 帧：概念 01–03 分组', '设计板派生 · 三条概念各出现一次', F.badge('派生')],
          [F.mono('帧字段带'), '7 格：7E / 地址 / 控制 / PID / 信息 / CRC / 7E', 'AX.25 帧原文拆分 · 等宽排版非字节长度', F.badge('派生')],
          [F.mono('台站链'), 'KISS / TNC / Digipeater：概念 04–06 分组', '设计板派生 · 箭头只表示接口关系', F.badge('派生')],
          [F.mono('速率档'), 'HF 300 / VHF·UHF 1200 / 9600 baud 三档', '速率 + Bell 202 + G3RUH 原文 · 非线性档位', F.badge('派生')],
          [F.mono('AFSK 双音'), 'mark 1200 Hz / space 2200 Hz + 1 起始 + 8 数据 + 1 停止', 'Bell 202 原文 · 波形只示意形态', F.badge('示意')],
          [F.mono('直接 FSK'), 'DATA → 直接 FSK → 电台 9600 接口；非话音口', 'G3RUH 原文 · 方波只示意形态', F.badge('示意')],
          [F.mono('应用图标'), '位置 / 公告板 / 邮件三种形态', '设计板派生 · 非报文格式或服务入口', F.badge('示意')],
          [F.mono('页尾自测'), '/packet → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'APRS / 数字模式 / FT8 / FT4', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '9 + 3 + 4 = 16 条全部收录，命中落到 /packet', 'core::search（外壳能力）', F.badge('外壳')],
          [F.mono('未上页常量'), '无：PACKET_CONCEPTS / PACKET_APPS / PACKET_TIPS 三组全部上页', '不属于本页基线 · 本次不扩页', F.badge('不出现')],
          [F.mono('多语言'), '标题 / 副标题走 t()，core 中文原文经 kt_tracked 挂词典', 'packet.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '三组常量恒非空（packet_data_populated 断言）；无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-pkt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-pkt-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（帧预览）→ 协议栈（2 卡 + 帧字段带）→ 台站链（3 卡）→ 速率台（导语 + 3 档 + 2 调制卡）→ 应用载荷（3 卡）→ 操作纪律（4 条）→ 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${protocol.length + 1 + stations.length + 1 + modems.length} 概念 + ${apps.length} 应用 + ${tips.length} 要点 + 2 个外壳块；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/aprs 自动位置报告；/modes 数字模式；/ft8 FT8 / FT4；/kiss-tnc KISS TNC；/winlink 无线邮件；/frequencies 常用频率。本页只做分组无线电速查。'],
          ['覆盖路由', '/packet · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-pkt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-pkt-page">
    ${head}
    ${protocolPanel}
    ${stationPanel}
    ${ratePanel}
    ${appsPanel}
    ${tipsPanel}
    ${afterPanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
