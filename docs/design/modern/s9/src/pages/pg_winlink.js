/* S9 CONSOLE · s9/src/pages/pg_winlink.js · Winlink 无线邮件（/winlink）页面级板
   功能基线：crates/app/src/pages/winlink.rs（KnowledgePage 的三个静态区块）
   + crates/core/src/winlink.rs::{WINLINK_CONCEPTS 6 对, WINLINK_MODES 6 乘 3, WINLINK_TIPS 4 条}。
   本页页尾没有自测与相关主题：/winlink 未登记 topic_quiz::TOPIC_TOPS / related::RELATED，
   设计板只标「0 块」的位置，不画假选项与假入口。
   版面：页头（标题 + 分发单）→ 01 系统与网关（链路条 + 2 概念）
        → 02 调制方式（2 概念 + 介质条 + 3 组 6 行）→ 03 可靠性（2 概念 + 2 图）
        → 04 应急要点（1 条主则 + 3 卡）→ 页尾 0 块
        → 版式状态 / 数据契约 / 族级参考。

   6 条概念、6 种调制（每行 3 个字段）与 4 条要点都是 crates/core 的逐字快照；
   分发单、链路条、介质条、调制摘词、ARQ / FEC 图与字段标签只是呈现派生：
   原文整句仍在各卡与各行里。设计板不读题库、不写 URL / 存储、不发请求。
   真实口径、实测与差异见 docs/design/modern/s9-winlink-page-redesign.md。 */

/* crates/core/src/winlink.rs::WINLINK_CONCEPTS 第 1 条（逐字照录）。 */
S9.WLK_SYSTEM = {
  no: 'C1',
  key: 'winlink',
  term: 'Winlink',
  en: 'SYSTEM',
  role: '系统',
  tone: 'accent',
  text: '全球业余无线电邮件系统，通过 HF / VHF 把邮件经 RMS 网关接入互联网。',
  reads: [
    ['介质', 'HF / VHF'],
    ['出口', 'RMS 网关'],
    ['去向', '互联网'],
  ],
};

/* WINLINK_CONCEPTS 第 2 条（逐字照录）。 */
S9.WLK_GATEWAY = {
  no: 'C2',
  key: 'rms',
  term: 'RMS 网关',
  en: 'RADIO MESSAGE SERVER',
  role: '网关',
  tone: 'blue',
  text: 'Radio Message Server，接收无线电信号并转发邮件的网关台站。',
  keys: ['接收无线电信号', '转发邮件', '网关台站'],
};

/* 链路四节点：客户端来自要点 2 的 Winlink Express；电台与调制来自要点 2 与概念 3 / 4；
   网关与互联网来自概念 1 / 2。箭头只表示方向，不新增协议或拓扑。 */
S9.WLK_CHAIN = [
  { key: 'client', name: '客户端', en: 'CLIENT', note: 'Winlink Express', tone: 'accent' },
  { key: 'radio', name: '电台 + 调制', en: 'RADIO + MODEM', note: '声卡 或 硬件 TNC', tone: 'blue' },
  { key: 'gateway', name: 'RMS 网关', en: 'RMS GATEWAY', note: 'Radio Message Server', tone: 'gold' },
  { key: 'net', name: '互联网', en: 'INTERNET', note: '接入互联网', tone: 'green' },
];

/* 分发单：五个字段全部只从原文摘词；不补发件人、地址、频点或状态。 */
S9.WLK_SLIP = [
  ['SYSTEM / 系统', 'Winlink'],
  ['GATEWAY / 网关', 'RMS'],
  ['VIA / 介质', 'HF / VHF'],
  ['MODEM / 调制', '声卡 / 硬件 TNC'],
  ['CLIENT / 客户端', 'Winlink Express'],
];

/* WINLINK_CONCEPTS 第 3–4 条（逐字照录）。 */
S9.WLK_MODEM_CONCEPTS = [
  {
    no: 'C3',
    key: 'soundcard',
    term: '声卡调制',
    en: 'SOUNDCARD MODEM',
    role: '软件调制',
    tone: 'green',
    text: 'VARA / ARDOP 等软件调制解调，把数据编码成音频经电台收发。',
    keys: ['VARA / ARDOP', '编码成音频', '经电台收发'],
  },
  {
    no: 'C4',
    key: 'pactor',
    term: 'PACTOR',
    en: 'HARDWARE TNC',
    role: '硬件调制',
    tone: 'gold',
    text: '硬件 TNC 调制解调协议，HF 邮件传输能力强，但需专用设备。',
    keys: ['硬件 TNC', 'HF 传输能力强', '需专用设备'],
  },
];

/* WINLINK_MODES（6 行，方式 / 类型 / 说明逐字照录）。
   group 只按「类型」列归组：三种声卡、两种硬件 TNC、一种本地接入；
   band / keys 只从说明取词，原文未写明的介质留空，不补 HF 或 VHF。 */
S9.WLK_MODES = [
  {
    no: 'M01',
    group: 'sound',
    name: 'VARA HF',
    type: '声卡（付费注册，有试用版）',
    text: '自适应速率 ARQ，Winlink 最常用的 HF 调制。',
    band: 'HF',
    keys: ['自适应速率 ARQ', '最常用'],
  },
  {
    no: 'M02',
    group: 'sound',
    name: 'VARA FM',
    type: '声卡（付费注册，有试用版）',
    text: 'VHF / UHF 高速数据，约 9.6 kbps 量级。',
    band: 'VHF / UHF',
    keys: ['高速数据', '9.6 kbps'],
  },
  {
    no: 'M03',
    group: 'sound',
    name: 'ARDOP',
    type: '声卡（开源）',
    text: '开源 ARQ 调制，兼容 Winlink 与其它邮件系统。',
    band: '',
    keys: ['开源', 'ARQ', '兼容其它邮件系统'],
  },
  {
    no: 'M04',
    group: 'tnc',
    name: 'PACTOR 4',
    type: '硬件 TNC（付费）',
    text: 'HF 最强邮件调制：多音自适应速率 + ARQ 重传，把时域压缩做到硬件里；需 SCS 调制解调器。',
    band: 'HF',
    keys: ['最强邮件调制', '多音自适应速率', 'SCS 调制解调器'],
  },
  {
    no: 'M05',
    group: 'tnc',
    name: 'PACTOR 1–3',
    type: '硬件 TNC（向下兼容）',
    text: 'PACTOR 早期版本，被 PACTOR 4 向下兼容；部分网关仍在使用。',
    band: '',
    keys: ['向下兼容', '部分网关仍在使用'],
  },
  {
    no: 'M06',
    group: 'local',
    name: 'Packet / Telnet',
    type: '声卡 / TNC / 网络',
    text: '部分本地 RMS 以 VHF/UHF 分组（Packet）或 Telnet 方式接入，用于近距离或应急。',
    band: 'VHF / UHF · Telnet',
    keys: ['近距离', '应急'],
  },
];

/* 介质条只列原文明确写到的介质；ARDOP / PACTOR 1–3 原文未注明，脚注里留空不补。 */
S9.WLK_TRANSPORT = [
  { key: 'hf', label: 'HF', tone: 'accent', items: ['VARA HF', 'PACTOR 4'] },
  { key: 'vhf', label: 'VHF / UHF', tone: 'blue', items: ['VARA FM', 'Packet'] },
  { key: 'net', label: '网络', tone: 'green', items: ['Telnet'] },
];

/* 三组标题来自 WINLINK_MODES 的类型列；组序按「声卡 → 硬件 TNC → 本地接入」。 */
S9.WLK_MODE_GROUPS = [
  { key: 'sound', label: 'A 声卡调制 / SOUNDCARD', note: '3 种' },
  { key: 'tnc', label: 'B 硬件 TNC / HARDWARE', note: '2 种' },
  { key: 'local', label: 'C 本地接入 / LOCAL ACCESS', note: '1 种' },
];

/* WINLINK_CONCEPTS 第 5–6 条（逐字照录）。 */
S9.WLK_RELIABILITY = [
  {
    no: 'C5',
    key: 'arq',
    term: 'ARQ 与自适应速率',
    en: 'ARQ & ADAPTIVE RATE',
    role: '重传',
    tone: 'blue',
    text: 'ARQ（自动重传请求）把数据分块发送，收方校验出错即请求重发；自适应速率会随信道质量升降速率，故弱传播时仍能连通、好传播时提速。',
    keys: ['自动重传请求', '分块发送', '校验出错重发', '随信道质量升降'],
  },
  {
    no: 'C6',
    key: 'fec',
    term: 'FEC 前向纠错',
    en: 'FORWARD ERROR CORRECTION',
    role: '纠错',
    tone: 'gold',
    text: '发送端加入冗余，收端可自行纠错而无需重传，适合单向广播；实际系统常把 ARQ 与 FEC 结合使用。',
    keys: ['加入冗余', '自行纠错', '无需重传', '适合单向广播', '常与 ARQ 结合'],
  },
];

/* WINLINK_TIPS（4 条，源顺序照录）。tag / en / keys 只从正文摘词，不表示先后步骤。 */
S9.WLK_NOTES = [
  {
    no: '01',
    key: 'emergency',
    tag: '动机',
    en: 'WHEN THE NET IS DOWN',
    tone: 'gold',
    lead: true,
    text: '灾害时手机与互联网中断，可用 Winlink 通过 HF 远程收发邮件报平安。',
    keys: ['灾害断网', 'HF 远程', '报平安'],
  },
  {
    no: '02',
    key: 'station',
    tag: '装备',
    en: 'WHAT IT TAKES',
    tone: 'accent',
    text: 'Winlink 需要「电台 + 电脑声卡（或 TNC）+ Winlink Express 客户端」。',
    keys: ['电台', '声卡 / TNC', 'Winlink Express'],
  },
  {
    no: '03',
    key: 'gateway',
    tag: '选频',
    en: 'FIND A GATEWAY',
    tone: 'blue',
    text: '先找到能通联的 RMS 网关频率与时间表，再尝试连接。',
    keys: ['RMS 网关', '频率', '时间表'],
  },
  {
    no: '04',
    key: 'drill',
    tag: '演练',
    en: 'BE READY',
    tone: 'green',
    text: '配合 EmComm 演练，提前注册 Winlink 账户并熟悉客户端。',
    keys: ['EmComm 演练', '注册账户', '熟悉客户端'],
  },
];

S9.WLK_COUNT = {
  concepts: 1 + 1 + S9.WLK_MODEM_CONCEPTS.length + S9.WLK_RELIABILITY.length,
  modes: S9.WLK_MODES.length,
  modeFields: S9.WLK_MODES.length * 3,
  tips: S9.WLK_NOTES.length,
  chain: S9.WLK_CHAIN.length,
  slip: S9.WLK_SLIP.length,
  groups: S9.WLK_MODE_GROUPS.length,
  strings: (1 + 1 + S9.WLK_MODEM_CONCEPTS.length + S9.WLK_RELIABILITY.length) * 2
    + S9.WLK_MODES.length * 3
    + S9.WLK_NOTES.length,
};

/* 分发单的邮票字形：信封 + 两道发射弧，只表达「邮件经无线电」的意象，
   不表示频点、功率、网关数量或投递状态。 */
S9.wlkStamp = () => `<div class="s9-wlk-stamp" aria-hidden="true">
  <svg class="s9-wlk-stamp-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect x="7" y="18" width="38" height="27" rx="2" stroke="currentColor" stroke-width="1.4"></rect>
    <path d="M7 20l19 14 19-14" stroke="currentColor" stroke-width="1.2" stroke-opacity=".7"></path>
    <path d="M50 14c4 3 6 7 6 12M53 9c6 4 9 10 9 17" stroke="currentColor" stroke-width="1.2" stroke-opacity=".45"></path>
    <circle cx="58" cy="27" r="1.6" fill="currentColor"></circle>
  </svg>
  <span class="s9-mono">RMS</span>
</div>`;

/* 链路节点：序号 / 英文键 / 名称 / 原文摘词。 */
S9.wlkChainNode = (n, i) => `<div class="s9-wlk-node" data-tone="${n.tone}" role="listitem">
  <span class="s9-wlk-node-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
  <span class="s9-wlk-node-dot" aria-hidden="true"></span>
  <span class="s9-wlk-node-key s9-mono">${escText(n.en)}</span>
  <b>${escText(n.name)}</b>
  <span class="s9-wlk-node-note">${escText(n.note)}</span>
</div>`;

/* 概念卡：编号 / 角色 / 英文 / 术语 / 原文 / 摘词。 */
S9.wlkConcept = (c, opt = {}) => `<article class="s9-wlk-concept" data-tone="${c.tone}"${opt.lead ? ' data-lead="1"' : ''}>
  <header class="s9-wlk-concept-head">
    <span class="s9-wlk-concept-no s9-mono" aria-hidden="true">${escText(c.no)}</span>
    <span class="s9-wlk-concept-role">${escText(c.role)}</span>
    <span class="s9-wlk-concept-en s9-mono">${escText(c.en)}</span>
  </header>
  <h4>${escText(c.term)}</h4>
  <p class="s9-wlk-concept-text">${escText(c.text)}</p>
  ${c.reads ? `<div class="s9-wlk-reads" role="list" aria-label="系统摘词：介质 HF / VHF；出口 RMS 网关；去向互联网">${c.reads.map(([k, v]) => `<span class="s9-wlk-read" role="listitem"><i>${escText(k)}</i><b class="s9-mono">${escText(v)}</b></span>`).join('')}</div>` : ''}
  ${c.keys ? `<div class="s9-wlk-keyrow" role="list" aria-label="${escText(c.term)} 的原文摘词">${c.keys.map((k) => `<span class="s9-wlk-key" role="listitem">${escText(k)}</span>`).join('')}</div>` : ''}
</article>`;

/* ARQ 图：数据分块、红块表示校验出错、回环箭头表示请求重发；
   下方的双向尺只表示「弱传播降速 / 好传播提速」，不写具体速率。 */
S9.wlkArqDiagram = () => `<div class="s9-wlk-diagram" data-kind="arq" role="img" aria-label="ARQ 示意：数据分块发送，接收方校验出错即请求重发；自适应速率随信道质量升降，弱传播时仍能连通，好传播时提速。图只表示方向，不是实测误码或速率档位。">
  <div class="s9-wlk-blocks">
    <span class="s9-wlk-blk">DATA</span>
    <span class="s9-wlk-blk">DATA</span>
    <span class="s9-wlk-blk" data-err="1">ERR</span>
    <span class="s9-wlk-blk">DATA</span>
  </div>
  <div class="s9-wlk-loop"><i aria-hidden="true"></i><span>校验出错 → 请求重发</span></div>
  <div class="s9-wlk-rate">
    <span>弱传播 · 降速仍连通</span>
    <i class="s9-wlk-rate-track" aria-hidden="true"><b></b></i>
    <span>好传播 · 提速</span>
  </div>
  <p class="s9-wlk-diagram-note">方向示意 · 无具体速率档位 · 非实测</p>
</div>`;

/* FEC 图：发送端加入冗余，收端把出错块纠正；直行箭头表示无需重传。 */
S9.wlkFecDiagram = () => `<div class="s9-wlk-diagram" data-kind="fec" role="img" aria-label="FEC 示意：发送端加入冗余，收端自行纠错而无需重传，适合单向广播；实际系统常与 ARQ 结合。图只表示纠错方向，不是协议帧或实测。">
  <div class="s9-wlk-blocks">
    <span class="s9-wlk-blk">DATA</span>
    <span class="s9-wlk-blk" data-dup="1">冗余</span>
    <span class="s9-wlk-blk" data-err="1">ERR</span>
    <span class="s9-wlk-blk" data-fix="1">纠错</span>
  </div>
  <div class="s9-wlk-loop" data-fix="1"><i aria-hidden="true"></i><span>无需重传 · 收端自行纠错</span></div>
  <div class="s9-wlk-tagsrow"><span class="s9-wlk-mini">单向广播</span><span class="s9-wlk-mini">常与 ARQ 结合</span></div>
  <p class="s9-wlk-diagram-note">方向示意 · 非协议帧 · 非实测</p>
</div>`;

/* 可靠性卡：原文 + 图 + 摘词。 */
S9.wlkRelCard = (c) => `<article class="s9-wlk-rel-card" data-tone="${c.tone}">
  <header class="s9-wlk-rel-head">
    <span class="s9-wlk-rel-no s9-mono" aria-hidden="true">${escText(c.no)}</span>
    <span class="s9-wlk-rel-role">${escText(c.role)}</span>
    <span class="s9-wlk-rel-en s9-mono">${escText(c.en)}</span>
  </header>
  <h4>${escText(c.term)}</h4>
  <p class="s9-wlk-rel-text">${escText(c.text)}</p>
  ${c.key === 'arq' ? S9.wlkArqDiagram() : S9.wlkFecDiagram()}
  <div class="s9-wlk-keyrow" role="list" aria-label="${escText(c.term)} 的原文摘词">${c.keys.map((k) => `<span class="s9-wlk-key" role="listitem">${escText(k)}</span>`).join('')}</div>
</article>`;

/* 调制行：M 编号 / 方式 / 类型 / 说明 / 摘词；四列对应旧页的三列 + 一列派生读法。 */
S9.wlkModeRow = (m) => `<article class="s9-wlk-mode" data-group="${m.group}">
  <div class="s9-wlk-mode-id">
    <span class="s9-wlk-mode-no s9-mono" aria-hidden="true">${escText(m.no)}</span>
    <h4>${escText(m.name)}</h4>
    ${m.band ? `<span class="s9-wlk-mode-band s9-mono">${escText(m.band)}</span>` : '<span class="s9-wlk-mode-band s9-mono" data-empty="1">介质未注明</span>'}
  </div>
  <p class="s9-wlk-mode-type">${escText(m.type)}</p>
  <p class="s9-wlk-mode-text">${escText(m.text)}</p>
  <div class="s9-wlk-mode-keys" role="list" aria-label="${escText(m.name)} 的原文摘词">${m.keys.map((k) => `<span class="s9-wlk-key" role="listitem">${escText(k)}</span>`).join('')}</div>
</article>`;

/* 应急要点：主条与三张卡共用；lead 只加左侧金色标线。 */
S9.wlkNote = (n) => `<article class="s9-wlk-note" data-tone="${n.tone}"${n.lead ? ' data-lead="1"' : ''}>
  <header class="s9-wlk-note-head">
    <span class="s9-wlk-note-no s9-mono" aria-hidden="true">${escText(n.no)}</span>
    <span class="s9-wlk-note-tag">${escText(n.tag)}</span>
    <span class="s9-wlk-note-en s9-mono">${escText(n.en)}</span>
  </header>
  <p>${escText(n.text)}</p>
  <div class="s9-wlk-keyrow" role="list" aria-label="${escText(n.tag)} 的原文摘词">${n.keys.map((k) => `<span class="s9-wlk-key" role="listitem">${escText(k)}</span>`).join('')}</div>
</article>`;

S9.B.pg_winlink = () => {
  const C = S9.WLK_COUNT;
  const contract = S9.routeDataContract('/winlink', 'operating');
  const leadNote = S9.WLK_NOTES.find((n) => n.lead) || S9.WLK_NOTES[0];
  const restNotes = S9.WLK_NOTES.filter((n) => n !== leadNote);

  /* ---------- 页头 ---------- */
  const slip = `<div class="s9-wlk-slip" role="group" aria-label="邮件分发单：系统 Winlink；网关 RMS；介质 HF / VHF；调制声卡或硬件 TNC；客户端 Winlink Express。字段只从原文摘词，不是配置单。">
    <div class="s9-wlk-slip-head"><span>ROUTING SLIP / 分发单</span><span class="s9-mono">WL·01</span></div>
    <div class="s9-wlk-slip-body">
      ${S9.wlkStamp()}
      <dl class="s9-wlk-slip-fields">${S9.WLK_SLIP.map(([k, v]) => `<div><dt>${escText(k)}</dt><dd>${escText(v)}</dd></div>`).join('')}</dl>
    </div>
    <p class="s9-wlk-slip-note">字段只从原文摘词 · 不是配置单</p>
  </div>`;

  const head = `<div class="s9-wlk-head" ${S9.attrI(1)}>
    <div class="s9-wlk-head-main">
      <span class="s9-wlk-kicker s9-mono">OPERATING / WINLINK</span>
      <div class="s9-wlk-title-row">
        <h2 class="s9-h s9-wlk-title">Winlink 无线邮件</h2>
        <span class="s9-wlk-title-en s9-mono">RADIO EMAIL VIA RMS GATEWAY</span>
        <span class="s9-wlk-count s9-mono">${C.concepts} 概念 · ${C.modes} 种调制 · ${C.tips} 条要点</span>
      </div>
      <p class="s9-wlk-sub">经业余无线电收发电子邮件</p>
      <p class="s9-wlk-scope">把邮件从本台送到互联网：先看系统与网关，再看 ${C.modes} 种调制方式与 ARQ / FEC 两条可靠性机制，最后是 ${C.tips} 条应急要点。<b>不展开</b> Winlink Express 操作、RMS 网关清单、账户注册或频率规划；本页只做系统 / 调制 / 要点速查，页尾不含自测与相关主题。</p>
      <div class="s9-wlk-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}${F.tag('页尾 0 块', { tone: 'gold' })}</div>
    </div>
    <div class="s9-wlk-head-side">${slip}</div>
  </div>`;

  /* ---------- 01 系统与网关 ---------- */
  const chain = `<div class="s9-wlk-chain" role="list" aria-label="Winlink 链路：客户端 Winlink Express；电台与调制，声卡或硬件 TNC；RMS 网关 Radio Message Server；接入互联网。箭头只表示方向。">
    ${S9.WLK_CHAIN.map((n, i) => `${S9.wlkChainNode(n, i)}${i < S9.WLK_CHAIN.length - 1 ? '<span class="s9-wlk-chain-arrow" aria-hidden="true"></span>' : ''}`).join('')}
  </div>`;

  const systemPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wlk-system-h">系统与网关：Winlink 与 RMS 网关两条概念，以及客户端到互联网的四段链路</h3>
    <div class="s9-wlk-chain-wrap">
      <div class="s9-wlk-chain-head"><span>链路 / MAIL PATH</span><span class="s9-mono">CLIENT → RADIO → RMS → NET</span></div>
      ${chain}
    </div>
    <div class="s9-wlk-sys-grid">
      ${S9.wlkConcept(S9.WLK_SYSTEM, { lead: true })}
      ${S9.wlkConcept(S9.WLK_GATEWAY)}
    </div>
    <div class="s9-wlk-foot">${F.note('链路条把要点 2 的「客户端 / 声卡（或 TNC）」与概念 1、2 的「RMS 网关 / 互联网」按投递方向排成四段；箭头只表示方向，不表示每种接入都必经同一组节点（Packet / Telnet 走本地 RMS）。原文整句仍是唯一事实。')}</div>
  `, { className: 's9-wlk-system', attrs: `aria-labelledby="wlk-system-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 系统与网关 / SYSTEM & GATEWAY', `2 条概念 · ${C.chain} 个链路节点 · 原文照录`) })}`;

  /* ---------- 02 调制方式 ---------- */
  const modemIntro = `<div class="s9-wlk-modem-intro">${S9.WLK_MODEM_CONCEPTS.map((c) => S9.wlkConcept(c)).join('')}</div>`;

  const transport = `<div class="s9-wlk-transport" role="group" aria-label="按原文可辨的传输介质：HF 为 VARA HF 与 PACTOR 4；VHF / UHF 为 VARA FM 与 Packet / Telnet 的 Packet 方式；网络为 Packet / Telnet 的 Telnet 方式；ARDOP 与 PACTOR 1–3 原文未注明介质。">
    <div class="s9-wlk-tport-head"><span class="s9-mono">介质 / TRANSPORT</span><span class="s9-mono">按原文可辨</span></div>
    <div class="s9-wlk-tport-grid">${S9.WLK_TRANSPORT.map((t) => `<div class="s9-wlk-tport" data-tone="${t.tone}">
      <span class="s9-wlk-tport-label s9-mono">${escText(t.label)}</span>
      <p>${t.items.map(escText).join(' · ')}</p>
    </div>`).join('')}</div>
    <p class="s9-wlk-tport-note">ARDOP / PACTOR 1–3 原文未注明介质 · 留空不补；Packet 与 Telnet 同属一行，按原文接入方式拆开。</p>
  </div>`;

  const modeGroups = `<div class="s9-wlk-mode-groups">${S9.WLK_MODE_GROUPS.map((g) => {
    const rows = S9.WLK_MODES.filter((m) => m.group === g.key);
    return `<div class="s9-wlk-mode-group" data-group="${g.key}">
      <div class="s9-wlk-mode-group-head">
        <span class="s9-wlk-mode-group-label">${escText(g.label)}</span>
        <span class="s9-wlk-mode-group-note s9-mono">${escText(g.note)}</span>
      </div>
      <div class="s9-wlk-mode-list">${rows.map(S9.wlkModeRow).join('')}</div>
    </div>`;
  }).join('')}</div>`;

  const modesPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wlk-modes-h">调制方式：声卡调制与 PACTOR 两条路线，六种方式按声卡 / 硬件 TNC / 本地接入分组</h3>
    ${modemIntro}
    ${transport}
    ${modeGroups}
    <div class="s9-wlk-foot">${F.note('六行的方式 / 类型 / 说明逐字照录 core，顺序不变；A / B / C 三组只按「类型」列归组，组内保持原序。介质条只收原文明确写到的 HF、VHF / UHF 与 Telnet；ARDOP 与 PACTOR 1–3 未注明介质，留空不补。右侧摘词只从说明取词，不是参数表、速率表或选购建议。')}</div>
  `, { className: 's9-wlk-modes', attrs: `aria-labelledby="wlk-modes-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 调制方式 / MODEM RACK', `2 条概念 · ${C.modes} 种调制 · ${C.groups} 组`) })}`;

  /* ---------- 03 可靠性 ---------- */
  const relPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wlk-rel-h">可靠性与速率：ARQ 自动重传与自适应速率、FEC 前向纠错</h3>
    <p class="s9-wlk-lead">两条机制管的是同一件事：数据在坏信道上怎么到达。ARQ 靠收方发现错误、请求重发；FEC 靠发送端预加冗余、收端自行纠错。原文把两条放在相邻两条概念里，实际系统常把它们结合使用。</p>
    <div class="s9-wlk-rel-grid">${S9.WLK_RELIABILITY.map(S9.wlkRelCard).join('')}</div>
    <div class="s9-wlk-foot">${F.note('两张图只表示「校验出错 → 重发」与「加冗余 → 纠错」的方向：红块是校验失败的示意，不是实测误码；双向尺只表示弱传播降速、好传播提速，不写 kbps、档位或阈值；FEC 的「常与 ARQ 结合」来自原文。')}</div>
  `, { className: 's9-wlk-rel', attrs: `aria-labelledby="wlk-rel-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 可靠性与速率 / RELIABILITY', '2 条概念 · ARQ / FEC · 原文照录') })}`;

  /* ---------- 04 应急要点 ---------- */
  const notesPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="wlk-notes-h">应急用法与要点：灾害断网、设备三件套、找网关频率与时间表、平时演练</h3>
    <div class="s9-wlk-note-lead">${S9.wlkNote(leadNote)}</div>
    <div class="s9-wlk-note-grid">${restNotes.map(S9.wlkNote).join('')}</div>
    <div class="s9-wlk-foot">${F.note('四条按 core 源顺序；第 1 条是灾害场景（金色主条），02–04 是装备 / 选频 / 演练三个操作域，不表示先后步骤。页面不含网关清单、频点、时间表或账户数据。')}</div>
  `, { className: 's9-wlk-notes', attrs: `aria-labelledby="wlk-notes-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 应急用法与要点 / FIELD NOTES', `${C.tips} 条 · 原文顺序`) })}`;

  /* ---------- 页尾 0 块 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-wlk-after-body">
      <div class="s9-wlk-after-cell">
        <div class="s9-wlk-after-head"><span class="s9-wlk-after-no s9-mono">01</span><span class="s9-wlk-after-flag s9-mono">未登记 · 0 题</span></div>
        <div class="s9-wlk-after-figure"><b class="s9-mono">0</b><span class="s9-mono">题</span></div>
        <h3>自测块</h3>
        <p class="s9-note">外壳组件「自测 3 题」在本路由不出现：/winlink 没有登记 topic_quiz::TOPIC_TOPS。不画假选项，不补第二题库。</p>
      </div>
      <div class="s9-wlk-after-cell">
        <div class="s9-wlk-after-head"><span class="s9-wlk-after-no s9-mono">02</span><span class="s9-wlk-after-flag s9-mono">未登记 · 0 条</span></div>
        <div class="s9-wlk-after-figure"><b class="s9-mono">0</b><span class="s9-mono">条</span></div>
        <h3>相关主题</h3>
        <p class="s9-note">/winlink 没有登记 related::RELATED；RelatedTopics 整块不出现。不画假入口，相邻专页只在族级参考里列出。</p>
      </div>
      <div class="s9-wlk-after-cell">
        <div class="s9-wlk-after-head"><span class="s9-wlk-after-no s9-mono">03</span><span class="s9-wlk-after-flag s9-mono">外壳承担</span></div>
        <div class="s9-wlk-after-figure"><b class="s9-mono">—</b><span class="s9-mono">页脚</span></div>
        <h3>站点页脚</h3>
        <p class="s9-note">页面未调用 use_no_site_footer，页脚由站点外壳承担；本页没有溯源行，本板不画页脚。</p>
      </div>
    </div>
    <div class="s9-wlk-after-foot">${F.note('与相邻专题不同，本页页尾没有自测与相关主题；这是现行真实行为，不补假入口。若后续把 /winlink 登记进两张表，按外壳现成组件追加，不在本次设计新增。')}</div>
  `, { className: 's9-wlk-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 本页 0 块') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-wlk-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-wlk-layout" data-tone="${tone}">
    ${F.tag(label, tone ? { tone } : {})}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-wlk-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-wlk-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 320px 分发单；01 链路四节点横排 + 系统 / 网关双卡；02 调制双卡 + 介质条 + 六行四列；03 双卡；04 主条 + 三卡；页尾三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '分发单移到页头下方；链路四节点收窄；系统 / 网关双卡保留；调制行收成「名称 + 类型 / 说明 / 摘词」两行；可靠性双卡；应急三卡；页尾三格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '全部纵排：链路 2 × 2、箭头收起；概念卡 / 调制行 / 可靠性卡 / 应急卡 / 页尾格逐张单列；分发单保留五字段；无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '本页 0 块', '自测与相关主题未登记，整块不出现；站点页脚由外壳承担；本页没有溯源行。', 'after')}
    </div>
    <div class="s9-wlk-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排、译文回退与页尾两块缺席。')}</div>
  `, { className: 's9-wlk-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-wlk-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '/winlink · 标题「Winlink 无线邮件」· 副标题「经业余无线电收发电子邮件」· 分组「通联 · 活动」· 签名 read', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条（名称 + 说明）：Winlink / RMS 网关 / 声卡调制 / PACTOR / ARQ 与自适应速率 / FEC 前向纠错`, 'ham_web_core::winlink::WINLINK_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('常用调制方式'), `${C.modes} 条 × 3 字段（方式 / 类型 / 说明）`, 'ham_web_core::winlink::WINLINK_MODES', F.badge('静态数据', 'accent')],
          [F.mono('应急要点'), `${C.tips} 条：正文（逐字）`, 'ham_web_core::winlink::WINLINK_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('分发单'), `${C.slip} 个字段：系统 / 网关 / 介质 / 调制 / 客户端`, '设计板派生 · 只取概念 1–4 与要点 2 的词', F.badge('派生')],
          [F.mono('链路条'), `${C.chain} 个节点：客户端 / 电台 + 调制 / RMS 网关 / 互联网`, '设计板派生 · 概念 1、2 与要点 2', F.badge('示意')],
          [F.mono('介质分组'), 'HF：VARA HF / PACTOR 4；VHF / UHF：VARA FM / Packet；网络：Telnet；ARDOP / PACTOR 1–3 未注明', '设计板派生 · 只取原文', F.badge('派生')],
          [F.mono('调制摘词'), '最常用 / 9.6 kbps / 开源 / 最强 / 向下兼容 / 近距离 · 应急', '设计板派生 · 只从说明摘词', F.badge('派生')],
          [F.mono('页尾自测'), '0 题：/winlink 未登记 topic_quiz::TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('不出现')],
          [F.mono('相关主题'), '0 条：/winlink 未登记 related::RELATED', 'core::related::RELATED', F.badge('不出现')],
          [F.mono('站内搜索'), '页面入口收录（registry::MODULES）；6 + 6 + 4 条知识条目未收录', 'core::search（无 winlink 分支）', F.badge('外壳缺口')],
          [F.mono('未上页常量'), 'WINLINK_FREQ_NOTES 4 条存在于 core，本页不渲染', '不属于本页功能基线 · 本次不扩页', F.badge('不出现')],
          [F.mono('多语言'), `${C.strings} 段原文 → 25 个译键（8 个专名不译）；词典文件 29 键含 4 条未上页 FREQ_NOTES`, 'data/knowledge-i18n/{en,es}/winlink.json', F.badge('译文层')],
          [F.mono('空态策略'), '三组常量恒非空（winlink_data_populated 断言：概念 ≥ 3 / 调制 ≥ 3 / 要点非空）；无加载 / 错误 / 空态', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不含 Winlink Express 操作、网关清单、频率规划或邮件撰写', '本页只做系统 / 调制 / 要点速查', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.concepts} 条概念 × 2 + ${C.modes} 条调制 × 3 + ${C.tips} 条要点；其中「声卡（付费注册，有试用版）」出现两次，故唯一原文 33 段。25 个译键不含 Winlink / VARA HF / VARA FM / ARDOP / PACTOR / PACTOR 4 / PACTOR 1–3 / Packet / Telnet 八个专名；词典另有 4 条 WINLINK_FREQ_NOTES 译文，产品页未渲染。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，但本路由未登记，实际不出现；本页不请求题库、不读存档。分发单、链路条、介质条、摘词与两张示意图都是版式层，不改写任何原文。')}
  `, { className: 's9-wlk-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-wlk-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 分发单）→ 01 系统与网关 → 02 调制方式 → 03 可靠性 → 04 应急要点 → 页尾 0 块 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 概念 + ${C.modes} 种调制 × 3 字段 + ${C.tips} 条要点 + 2 个缺席页尾块；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/emcomm 应急通信；/packet 分组无线电；/frequencies 常用频率；/aprs APRS；/modes 数字模式；/log 通联日志。本页只做 Winlink 速查。'],
          ['覆盖路由', '/winlink · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-wlk-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-wlk-page">
    ${head}
    ${systemPanel}
    ${modesPanel}
    ${relPanel}
    ${notesPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
