/* S9 CONSOLE · s9/src/pages/pg_remote.js · 远程电台（/remote）页面级板
   功能基线：crates/app/src/pages/remote.rs（KnowledgePage 的两个静态区块）
   + crates/core/src/remote.rs::{REMOTE_CONCEPTS 3 对, REMOTE_TIPS 4 条}
   + 路由外壳追加的「自测 3 题」（/remote → 设备）与「相关主题」4 条。
   版面：页头（身份 + 链路铭牌）→ 01 远程链路（C1 动机 / C2 机制 / C3 方案）
        → 02 开工四则（S1 通栏 + S2–S4）→ 03 页尾位置
        → 版式状态 / 数据契约 / 改版对照 / 族级参考。

   3 条概念（术语 + 说明）与 4 条要点共 10 段原文逐字照录；
   C1–C3 角色、方案拆行、CAT / 音频流双车道、S1–S4 看点、摘词与链路铭牌都是呈现派生：
   只从原文句子与括注中取词，不新增设备、协议细节、网络类型、价格、延迟数值或实时状态。
   设计板不读题库、不写 URL / 存储、不发请求；页尾块由 main_content.rs 追加，本板只标位置。
   真实口径、实测与差异见 docs/design/modern/s9-remote-page-redesign.md。 */

/* crates/core/src/remote.rs::REMOTE_CONCEPTS（3 条，源顺序照录）。
   role / en / keys 只从原文摘词或归类，不新增第 4 条，也不表示操作步骤。 */
S9.RMT_CONCEPTS = [
  {
    no: 'C1',
    key: 'operation',
    tone: 'accent',
    role: '动机',
    en: 'WHY',
    term: '远程操作',
    text: '通过互联网从异地控制电台，用于在位置受限时使用高性能台站。',
    keys: ['异地', '位置受限', '高性能台站'],
  },
  {
    no: 'C2',
    key: 'protocol',
    tone: 'blue',
    role: '机制',
    en: 'HOW',
    term: '控制协议',
    text: 'CAT 串口命令经网络转发，配合音频流（VoIP）实现远程收发。',
    keys: ['CAT 串口命令', '经网络转发', '音频流（VoIP）'],
  },
  {
    no: 'C3',
    key: 'options',
    tone: 'violet',
    role: '方案',
    en: 'WITH',
    term: '常见方案',
    text: 'RemoteRig、FlexRadio SmartSDR、开源的 OpenWebRX/RemoteTx 等。',
    keys: [],
  },
];

/* 「常见方案」原文里的三个名称按顿号拆行；open 只给原文写明「开源的」那一条。 */
S9.RMT_OPTIONS = [
  { name: 'RemoteRig', open: false },
  { name: 'FlexRadio SmartSDR', open: false },
  { name: 'OpenWebRX/RemoteTx', open: true },
];

/* crates/core/src/remote.rs::REMOTE_TIPS（4 条，源顺序照录）。
   tag / en / keys 只从正文摘词；不补周期、阈值、设备型号或检查表状态。 */
S9.RMT_TIPS = [
  {
    no: 'S1',
    key: 'failover',
    tone: 'accent',
    en: 'LINK / POWER',
    tag: '失联 · 关停',
    text: '远程端需稳定网络与备份电源，避免失联后电台无法关停。',
    keys: ['稳定网络', '备份电源', '失联', '无法关停'],
    wide: true,
  },
  {
    no: 'S2',
    key: 'access',
    tone: 'blue',
    en: 'ACCESS',
    tag: '鉴权 · 加密 · 限权',
    text: '做好安全：鉴权、加密、限权，防止未授权使用。',
    keys: ['鉴权', '加密', '限权', '防止未授权使用'],
  },
  {
    no: 'S3',
    key: 'license',
    tone: 'gold',
    en: 'LICENSE',
    tag: '执照 · 责任',
    text: '遵守执照规定，远程台站仍由持证操作员负责。',
    keys: ['执照规定', '持证操作员', '远程台站'],
  },
  {
    no: 'S4',
    key: 'latency',
    tone: 'green',
    en: 'LATENCY',
    tag: '延迟 · 抖动',
    text: '音频延迟与网络抖动会影响操作，优先有线/低延迟网络。',
    keys: ['音频延迟', '网络抖动', '有线', '低延迟网络'],
  },
];

/* core::related::RELATED['/remote'] 的四条目标（顺序即外壳展示顺序）。 */
S9.RMT_RELATED = [
  { name: 'SDR', route: '/sdr' },
  { name: '日志与竞赛软件', route: '/logging-software' },
  { name: '收发信机', route: '/transceiver' },
  { name: '在线 SDR 接收站', route: '/sdr-map' },
];

S9.RMT_COUNT = {
  concepts: S9.RMT_CONCEPTS.length,
  tips: S9.RMT_TIPS.length,
  options: S9.RMT_OPTIONS.length,
  related: S9.RMT_RELATED.length,
  quiz: 3,
  search: S9.RMT_CONCEPTS.length + S9.RMT_TIPS.length,
  segments: S9.RMT_CONCEPTS.length * 2 + S9.RMT_TIPS.length,
  trans: S9.RMT_CONCEPTS.length * 2 + S9.RMT_TIPS.length,
};

/* ---------- 概念小图：只表达「异地 / 过网 / 方案清单」三种形态 ---------- */
S9.rmtGlyph = (kind) => {
  const common = 'class="s9-rmt-glyph" viewBox="0 0 44 44" fill="none" aria-hidden="true"';
  if (kind === 'operation') {
    return `<svg ${common} aria-hidden="true">
      <rect class="s9-rmt-glyph-box" x="5" y="8" width="23" height="15" rx="2"></rect>
      <path class="s9-rmt-glyph-line" d="M12 30h9M16.5 23v7"></path>
      <path class="s9-rmt-glyph-dash" d="M29 12c4-2 7-1 8 1"></path>
      <circle class="s9-rmt-glyph-pin" cx="37" cy="17" r="4"></circle>
      <path class="s9-rmt-glyph-pin" d="M37 21v6"></path>
      <path class="s9-rmt-glyph-mark" d="M8 37h28"></path>
    </svg>`;
  }
  if (kind === 'protocol') {
    return `<svg ${common} aria-hidden="true">
      <rect class="s9-rmt-glyph-box" x="4" y="14" width="10" height="16" rx="2"></rect>
      <rect class="s9-rmt-glyph-box" x="30" y="14" width="10" height="16" rx="2"></rect>
      <path class="s9-rmt-glyph-dash" d="M14 19h16M14 25h16"></path>
      <path class="s9-rmt-glyph-mark" d="M18 34h8"></path>
      <path class="s9-rmt-glyph-line" d="M7 18h4M33 18h4"></path>
    </svg>`;
  }
  return `<svg ${common} aria-hidden="true">
    <rect class="s9-rmt-glyph-box" x="7" y="7" width="27" height="8" rx="2"></rect>
    <rect class="s9-rmt-glyph-box" x="7" y="19" width="27" height="8" rx="2"></rect>
    <rect class="s9-rmt-glyph-box" x="7" y="31" width="17" height="6" rx="2"></rect>
    <path class="s9-rmt-glyph-mark" d="M33 29v8M29 33h8"></path>
  </svg>`;
};

/* ---------- 要点小图：只表达「失联 / 接入 / 执照 / 时延」的物件形态 ---------- */
S9.rmtCheckGlyph = (kind) => {
  const common = 'class="s9-rmt-check-svg" viewBox="0 0 56 56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  if (kind === 'failover') {
    return `<svg ${common} aria-hidden="true">
      <path d="M28 48V18M28 18l-9 13M28 18l9 13M20 36l8-6 8 6"></path>
      <path d="M8 14l8 8M16 14l-8 8"></path>
      <path d="M40 44h10M42 48h6"></path>
    </svg>`;
  }
  if (kind === 'access') {
    return `<svg ${common} aria-hidden="true">
      <rect x="14" y="24" width="28" height="22" rx="3"></rect>
      <path d="M20 24v-6a8 8 0 0 1 16 0v6"></path>
      <circle cx="28" cy="34" r="3"></circle>
      <path d="M28 37v4"></path>
    </svg>`;
  }
  if (kind === 'license') {
    return `<svg ${common} aria-hidden="true">
      <path d="M14 8h20l8 8v32H14z"></path>
      <path d="M34 8v8h8"></path>
      <path d="M20 24h16M20 30h16M20 36h9"></path>
      <circle cx="37" cy="39" r="7"></circle>
      <path d="M34 39l2 2 4-5"></path>
    </svg>`;
  }
  return `<svg ${common} aria-hidden="true">
    <path d="M8 30h8l5-12 8 22 6-16 4 6h9"></path>
    <circle cx="43" cy="16" r="7"></circle>
    <path d="M43 12v4l3 2"></path>
    <path d="M8 44h40"></path>
  </svg>`;
};

/* 铭牌两端的小图：左边是异地操作台，右边是远程端电台与桅杆。 */
S9.rmtPlateIcon = (side) => {
  const common = 'viewBox="0 0 40 40" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  if (side === 'local') {
    return `<svg class="s9-rmt-plate-node-svg" ${common} aria-hidden="true">
      <rect x="5" y="9" width="20" height="13" rx="1.5"></rect>
      <path d="M11 28h8M15 22v6"></path>
      <path d="M29 14h5v7h-5zM31.5 14v-2M33 24v5M30 29l6-4"></path>
      <path d="M6 34h28" stroke-opacity=".45"></path>
    </svg>`;
  }
  return `<svg class="s9-rmt-plate-node-svg" ${common} aria-hidden="true">
    <path d="M20 32V13M20 13l-5 8M20 13l5 8M14 26l6-4 6 4"></path>
    <path d="M9 25a11 11 0 0 1 0-6M31 19a11 11 0 0 1 0 6"></path>
    <rect x="8" y="29" width="24" height="6" rx="1.5"></rect>
    <path d="M13 35v3M27 35v3"></path>
  </svg>`;
};

/* ---------- 页头链路铭牌：原文重排的异地 → 远程端，只画两条车道 ---------- */
S9.rmtPlate = () => `<div class="s9-rmt-plate" role="group" aria-label="远程链路铭牌：异地控制端与远程端电台之间，CAT 串口命令经网络转发，音频流（VoIP）用于远程收发；${S9.RMT_COUNT.concepts} 条概念、${S9.RMT_COUNT.tips} 条要点。链路为示意，不表示真实网络、延迟或在线状态。">
  <span class="s9-rmt-rivet s9-rmt-rivet--tl" aria-hidden="true"></span>
  <span class="s9-rmt-rivet s9-rmt-rivet--tr" aria-hidden="true"></span>
  <span class="s9-rmt-rivet s9-rmt-rivet--bl" aria-hidden="true"></span>
  <span class="s9-rmt-rivet s9-rmt-rivet--br" aria-hidden="true"></span>
  <div class="s9-rmt-plate-head"><span class="s9-mono">LINK PLATE</span><span class="s9-mono">SIG · READ</span></div>
  <div class="s9-rmt-plate-title"><b>远程台站</b><i class="s9-mono">REMOTE STATION</i></div>
  <div class="s9-rmt-plate-map" aria-hidden="true">
    <div class="s9-rmt-plate-node" data-side="local">
      ${S9.rmtPlateIcon('local')}
      <b>异地</b>
      <span>控制</span>
    </div>
    <div class="s9-rmt-plate-wire">
      <span class="s9-rmt-plate-wire-label s9-mono" data-lane="cat">CAT</span>
      <span class="s9-rmt-plate-line" data-lane="cat"></span>
      <span class="s9-rmt-plate-line" data-lane="audio"></span>
      <span class="s9-rmt-plate-wire-label s9-mono" data-lane="audio">AUDIO</span>
    </div>
    <div class="s9-rmt-plate-node" data-side="far">
      ${S9.rmtPlateIcon('far')}
      <b>远程端</b>
      <span>电台</span>
    </div>
  </div>
  <div class="s9-rmt-plate-legend">
    <span data-lane="cat"><i aria-hidden="true"></i>CAT 串口命令 · 经网络转发</span>
    <span data-lane="audio"><i aria-hidden="true"></i>音频流（VoIP）· 远程收发</span>
  </div>
  <div class="s9-rmt-plate-foot">
    <span><b class="s9-mono">${S9.RMT_COUNT.concepts}</b> 概念</span>
    <span><b class="s9-mono">${S9.RMT_COUNT.tips}</b> 要点</span>
  </div>
  <p class="s9-rmt-plate-note">链路为原文重排示意；不表示真实网络、延迟或在线状态。</p>
</div>`;

/* ---------- C2 卡内的双车道：只复述 CAT 与音频流，不画协议栈 ---------- */
S9.rmtLanes = () => {
  const lane = (key, label, sub) => `<span class="s9-rmt-lane" data-lane="${key}">
    <b class="s9-mono">${label}</b>
    <i aria-hidden="true"></i>
    <em>${sub}</em>
  </span>`;
  return `<div class="s9-rmt-lanes" aria-hidden="true">
    ${lane('cat', 'CAT', '串口命令')}
    ${lane('audio', 'VoIP', '音频流')}
  </div>`;
};

/* ---------- C3 卡内的方案清单：名称按原文顺序；只有 OpenWebRX/RemoteTx 带「开源」 ---------- */
S9.rmtOptions = () => `<div class="s9-rmt-options" role="list" aria-label="常见方案名称，按原文顺序">
  ${S9.RMT_OPTIONS.map((o) => `<span class="s9-rmt-option" role="listitem">
    <b>${escText(o.name)}</b>
    ${o.open ? '<i class="s9-rmt-option-tag">开源</i>' : ''}
  </span>`).join('')}
  <span class="s9-rmt-option s9-rmt-option--ghost" role="listitem"><b>等</b></span>
</div>`;

/* ---------- 概念卡：三种概念三种形状，原文整句仍在卡内 ---------- */
S9.rmtConceptCard = (c) => `<article class="s9-rmt-concept" id="rmt-${c.key}" data-key="${c.key}" data-tone="${c.tone}" role="listitem">
  <header class="s9-rmt-concept-head">
    <span class="s9-rmt-concept-no s9-mono">${c.no}</span>
    <span class="s9-rmt-concept-role">${escText(c.role)}</span>
    <span class="s9-rmt-concept-en s9-mono">${c.en}</span>
  </header>
  <div class="s9-rmt-concept-title">
    <span class="s9-rmt-concept-fig">${S9.rmtGlyph(c.key)}</span>
    <h3>${escText(c.term)}</h3>
  </div>
  <p class="s9-rmt-concept-text">${escText(c.text)}</p>
  ${c.key === 'options'
    ? S9.rmtOptions()
    : `<div class="s9-rmt-keys">${c.keys.map((k) => `<span class="s9-rmt-key">${escText(k)}</span>`).join('')}</div>`}
  ${c.key === 'protocol' ? S9.rmtLanes() : ''}
</article>`;

/* ---------- 要点卡：S1 通栏、S2–S4 三列；没有勾选 / 打卡 / 提醒 ---------- */
S9.rmtTipCard = (t) => `<article class="s9-rmt-tip" data-tone="${t.tone}" data-wide="${t.wide ? '1' : '0'}" role="listitem">
  <header class="s9-rmt-tip-head">
    <span class="s9-rmt-tip-no s9-mono">${t.no}</span>
    <span class="s9-rmt-tip-tag">${escText(t.tag)}</span>
    <span class="s9-rmt-tip-en s9-mono">${escText(t.en)}</span>
  </header>
  <div class="s9-rmt-tip-body">
    <span class="s9-rmt-tip-fig">${S9.rmtCheckGlyph(t.key)}</span>
    <p>${escText(t.text)}</p>
  </div>
  <div class="s9-rmt-keys">${t.keys.map((k) => `<span class="s9-rmt-key">${escText(k)}</span>`).join('')}</div>
</article>`;

S9.B.pg_remote = () => {
  const C = S9.RMT_COUNT;
  const contract = S9.routeDataContract('/remote', 'advanced');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-rmt-head" ${S9.attrI(1)}>
    <div class="s9-rmt-head-main">
      <span class="s9-rmt-kicker s9-mono">ADVANCED / REMOTE STATION</span>
      <div class="s9-rmt-title-row">
        <h2 class="s9-h s9-rmt-title">远程电台</h2>
        <span class="s9-rmt-title-en s9-mono">REMOTE STATION</span>
        <span class="s9-rmt-count s9-mono">${C.concepts} 概念 · ${C.tips} 搭建要点 · ${C.related} 相关主题</span>
      </div>
      <p class="s9-rmt-sub">远程操作 · 控制协议 · 搭建要点</p>
      <p class="s9-rmt-scope">本页只做远程电台速查：为什么远程、控制怎么过网、常见方案名称，以及四条搭建要点；不展开软件安装与网络调试，也不展开设备比较、法规条文或在线台站列表。相关页面见页尾「相关主题」。</p>
      <div class="s9-rmt-read" role="group" aria-label="读法：先看链路两站，再看方案清单，最后核对四条要点">
        <b>读法</b>
        <span><i class="s9-mono">01</i>链路两站</span>
        <span><i class="s9-mono">02</i>方案清单</span>
        <span><i class="s9-mono">03</i>四则核对</span>
      </div>
      <div class="s9-rmt-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
    </div>
    <div class="s9-rmt-head-side">${S9.rmtPlate()}</div>
  </div>`;

  /* ---------- 01 远程链路 ---------- */
  const conceptPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rmt-concepts-h">远程链路：远程操作、控制协议与常见方案</h3>
    <p class="s9-rmt-lead">三条概念按 core 源顺序排列：C1 说明为什么远程，C2 说明控制怎么过网，C3 只列常见方案名称；三条不是操作步骤。</p>
    <div class="s9-rmt-chain-rail" aria-hidden="true">
      <span><b class="s9-mono">C1</b>动机</span>
      <i></i>
      <span><b class="s9-mono">C2</b>机制</span>
      <i></i>
      <span><b class="s9-mono">C3</b>方案</span>
    </div>
    <div class="s9-rmt-chain" role="list" aria-label="三条核心概念">
      ${S9.RMT_CONCEPTS.map(S9.rmtConceptCard).join('')}
    </div>
    <div class="s9-rmt-foot">${F.note('C1–C3 编号与「动机 / 机制 / 方案」角色只服务扫读，不表示先后操作；每条原文整句保留，摘词只从原文取词。')}</div>
  `, { className: 's9-rmt-concepts', attrs: `aria-labelledby="rmt-concepts-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 远程链路 / LINK', `${C.concepts} 概念 · 动机 → 机制 → 方案`) })}`;

  /* ---------- 02 开工四则 ---------- */
  const first = S9.RMT_TIPS.filter((t) => t.wide);
  const rest = S9.RMT_TIPS.filter((t) => !t.wide);
  const tipPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rmt-tips-h">搭建要点：失联与关停、接入安全、执照责任、音频时延</h3>
    <p class="s9-rmt-lead">四条按 core 源顺序。S1 涉及失联后的关停边界，单独通栏；S2–S4 分别是接入安全、执照责任与音频时延。它们都是原文，不是检查表状态。</p>
    <div class="s9-rmt-tip-wide" role="list" aria-label="第一条搭建要点">${first.map(S9.rmtTipCard).join('')}</div>
    <div class="s9-rmt-tip-grid" role="list" aria-label="其余三条搭建要点">${rest.map(S9.rmtTipCard).join('')}</div>
    <div class="s9-rmt-foot">${F.note('S1–S4 编号与「失联 / 接入 / 执照 / 时延」看点只从原文摘词，不表示优先级、执行顺序或勾选状态；本页没有清单、打卡、提醒或存储。')}</div>
  `, { className: 's9-rmt-tips', attrs: `aria-labelledby="rmt-tips-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 开工四则 / PRE-FLIGHT', `${C.tips} 条 · S1 通栏 + S2–S4`) })}`;

  /* ---------- 03 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-rmt-after-body">
      <div class="s9-rmt-after-cell">
        <div class="s9-rmt-after-head">
          <span class="s9-rmt-after-no s9-mono">01</span>
          <span class="s9-rmt-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-rmt-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /remote → 设备 从 A 类题库抽 3 题；即时判分 / 换一组。候选不足按实际条数，无候选时整块不出现。</p>
      </div>
      <div class="s9-rmt-after-cell">
        <div class="s9-rmt-after-head">
          <span class="s9-rmt-after-no s9-mono">02</span>
          <span class="s9-rmt-after-flag s9-mono">静态登记 · ${C.related} 条</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-rmt-topics">${S9.RMT_RELATED.map((t) => {
          const board = routeBoardId(t.route);
          return `<a class="s9-rmt-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(t.name)}</a>`;
        }).join('')}</div>
        <p class="s9-note">四条由 core::related::RELATED 登记：SDR、日志与竞赛软件、收发信机、在线 SDR 接收站。</p>
      </div>
    </div>
    <div class="s9-rmt-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源行，本板不补一条没有来源戳的「依据」。')}</div>
  `, { className: 's9-rmt-after', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('03 页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-rmt-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-rmt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-rmt-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rmt-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右 300px 链路铭牌；01 三站横排（C2 略宽）；02 S1 通栏 + S2–S4 三列；03 页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排、铭牌整宽横排；01 两列（C1 / C2）+ C3 跨列；02 S1 通栏 + S2–S4 三列；03 页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；铭牌保留两端节点与两条车道；01 单列；C3 方案行单列；02 四则单列；03 页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现，相关主题恒为 4 条。', 'after')}
    </div>
    <div class="s9-rmt-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排、译文回退与页尾外壳块的可见性。')}</div>
  `, { className: 's9-rmt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rmt-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '/remote · 标题「远程电台」· 副标题「远程操作 · 控制协议 · 搭建要点」· 分组「进阶 · 关于」· 签名 read', 'registry.rs · shell.json · radio.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 对：术语 + 说明（逐字）`, 'ham_web_core::remote::REMOTE_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('搭建要点'), `${C.tips} 条：正文（逐字）`, 'ham_web_core::remote::REMOTE_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('方案清单'), `${C.options} 个名称 + 「等」；只有 OpenWebRX/RemoteTx 标「开源」`, '设计板派生 · 按原文顿号拆行', F.badge('派生')],
          [F.mono('链路铭牌'), '异地 → 远程端；CAT 串口命令 / 音频流（VoIP）两条车道', '设计板派生 · 非真实拓扑 / 延迟 / 在线状态', F.badge('示意')],
          [F.mono('概念角色'), 'C1 动机 · C2 机制 · C3 方案；每卡 3–4 枚摘词', '设计板派生 · 只摘原文用词', F.badge('派生')],
          [F.mono('要点看点'), 'S1 失联 / 关停 · S2 鉴权 / 加密 / 限权 · S3 执照 / 责任 · S4 延迟 / 抖动', '设计板派生 · 只摘原文用词', F.badge('派生')],
          [F.mono('页尾自测'), '/remote → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'SDR · 日志与竞赛软件 · 收发信机 · 在线 SDR 接收站 4 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（3 对 + 4 条）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.trans} 段经 kt_tracked 挂知识库词典（en / es）：3 术语 + 3 说明 + 4 条要点`, `data/knowledge-i18n/{en,es}/remote.json（${C.trans} 键）`, F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（remote_data_populated 断言两组均非空）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不含软件安装、网络调试、设备比较、法规条文或在线台站列表；/sdr、/transceiver、/regulations、/sdr-map 各有专页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.concepts} 个术语 + ${C.concepts} 段说明 + ${C.tips} 条要点；${C.trans} 个译键覆盖全部 10 段，没有不译的专名。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。`)}
    ${F.note('区块英文小标（LINK / PRE-FLIGHT）是设计标注，不是产品译文。')}
  `, { className: 's9-rmt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 第一条概念', '页头身份 + **链路铭牌** + 规模 / 范围 / 读法'],
    ['结构', '两块同构卡片：核心概念 / 搭建要点', '**01 远程链路 → 02 开工四则 → 03 页尾**'],
    ['编号', '现代风两块标题都显示 01（`md-chapter` 未递增）', '01 / 02 / 03 唯一编号；概念 C1–C3、要点 S1–S4'],
    ['概念', '三条平铺两列定义，彼此无关系', '**C1 动机 → C2 机制 → C3 方案**三种形状；C2 带 CAT / VoIP 双车道'],
    ['方案', '一句长句「RemoteRig、FlexRadio SmartSDR…」', '**3 行名称 + 「开源」标记 + 「等」**，仍不比较价格 / 难度'],
    ['要点', '4 条无序列表，四条等权', '**S1 通栏 + S2–S4 三列**；每条给「看点」与原文摘词'],
    ['页尾', '外壳自测 797px + 相关 101px（现代 1400）', '只标位置与行为，不复制题库题目'],
    ['手机', '两列压成一列，第三张概念卡留下空位', '单列；C3 方案行纵排；**无横向滚动**'],
    ['视觉', '通用知识页文章 + 定义列表', '**远程链路台语言**：铭牌 / 两端节点 / 虚线双车道 / 编号；全部带「示意」口径'],
    ['能力', '7 条静态条目 + 3 题自测 + 4 条相关', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 存储 / 请求'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-rmt-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-remote-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-rmt-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rmt-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 链路铭牌 + 读法）→ 01 远程链路 → 02 开工四则 → 03 页尾位置 → 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 概念 + ${C.options} 个方案名 + ${C.tips} 条要点 + 链路铭牌；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/sdr SDR；/logging-software 日志与竞赛软件；/transceiver 收发信机；/sdr-map 在线 SDR 接收站；/regulations 法规与管理；/power 电源与电池；/sdr-waterfall SDR 瀑布图。'],
          ['覆盖路由', '/remote · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rmt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'advanced 族 · 静态速查 + 链路台') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rmt-page" data-route-board="pg_remote" data-sig="read">
    ${head}
    ${conceptPanel}
    ${tipPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
