/* S9 CONSOLE · s9/src/pages/pg_dv_network.js · 数字语音组网（/dv-network）页面级板
   功能基线：crates/app/src/pages/dv_network/pixel.rs（重构前为 dv_network.rs）
   + crates/core/src/dv_network.rs::{DV_NETWORKS, DMR_BASICS, DV_NETWORK_TIPS, ANALOG_LINKS, ANALOG_LINK_TIPS}
   + 路由外壳追加的「自测 3 题」（/dv-network → 调制）与「相关主题」。
   版面：页头（两族分列）→ 数字语音网络（链路 + 4 张网络卡）
        → DMR 机理（60 ms 帧 + 3 条机理 + 三级 Tier）→ 接入要点 4 条
        → 模拟中继联网（链路 + 3 张网关卡）→ 联网接入要点 5 条
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   42 个 core 字符串逐字照录：4×3 网络表、6×2 机理、4 条数字要点、3×3 网关表、5 条模拟要点。
   两族链路、入口标签、色码刻度、Tier 标签与节点身份 chips 只是呈现派生：
   原文整句仍在卡里与行里，不删不并句。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-dv-network-page-redesign.md。 */

/* crates/core/src/dv_network.rs::DV_NETWORKS（4 条 × 3 字段，逐字照录）。
   access / vendorTone 只为版式命名入口与厂商归属，取自各自说明。 */
S9.DVN_NETWORKS = [
  {
    key: 'dstar',
    no: 1,
    name: 'D-STAR',
    vendor: 'Icom',
    vendorTone: '',
    access: '反射器',
    desc: '通过网关与反射器（Reflector）实现全球联网。',
  },
  {
    key: 'dmr',
    no: 2,
    name: 'DMR',
    vendor: '多厂商',
    vendorTone: 'blue',
    access: '时隙 · 通话组',
    desc: 'BrandMeister、DMR-MARC 等网络，按时隙与通话组路由。',
  },
  {
    key: 'fusion',
    no: 3,
    name: 'System Fusion',
    vendor: 'Yaesu',
    vendorTone: '',
    access: '房间 · 节点',
    desc: 'WIRES-X 网络，支持房间与节点互联。',
  },
  {
    key: 'freedmr',
    no: 4,
    name: 'FreeDMR',
    vendor: '开源',
    vendorTone: 'green',
    access: '多协议桥接',
    desc: '开源 DMR 网络，可与多协议桥接。',
  },
];

/* crates/core/src/dv_network.rs::DMR_BASICS 前 3 条（机理，逐字照录）。
   viz 只画「两时隙 / 0–15 / 地址」三种形状，不写实测参数。 */
S9.DVN_MECHANICS = [
  {
    key: 'slot',
    no: 1,
    term: 'TDMA 时隙',
    viz: 'slots',
    text: 'DMR 的 TDMA 帧长为 60 ms，分为两个各 30 ms 的时隙（Slot 1 / Slot 2）。两组用户可分别使用一个时隙，在同一条 12.5 kHz 信道上同时通话。',
  },
  {
    key: 'cc',
    no: 2,
    term: '色码 Color Code',
    viz: 'cc',
    text: '0–15 共 16 个值，作用类似 PL 亚音：只有色码匹配的中继/台站才会解出你的信号，用于区分同一频率上的不同网络。',
  },
  {
    key: 'tg',
    no: 3,
    term: '通话组与私有呼叫',
    viz: 'tg',
    text: '每个时隙上再按「通话组 Talkgroup」或单呼地址路由：同一中继的两组用户可以互不干扰地各自通话。',
  },
];

/* crates/core/src/dv_network.rs::DMR_BASICS 后 3 条（Tier 分级，逐字照录）。
   tag 是从正文取出的呈现标签；hot 只标正文写的「最常用」，不表示推荐。 */
S9.DVN_TIERS = [
  {
    key: 't1',
    tier: 'Tier I',
    tag: '无中继 · 不联网',
    hot: 0,
    text: '免执照直频：446MHz 免许可频段设备，无中继、不联网（与独立标准 dPMR 不是一回事）。',
  },
  {
    key: 't2',
    tier: 'Tier II',
    tag: '最常用',
    hot: 1,
    text: '业余与商用最常用的中继/直频模式，TDMA 两时隙，可与 IP 骨干（BrandMeister 等）互连。',
  },
  {
    key: 't3',
    tier: 'Tier III',
    tag: '商用为主',
    hot: 0,
    text: '集群调度系统，带控制信道的 trunking 架构，商用为主，业余较少用。',
  },
];

/* crates/core/src/dv_network.rs::DV_NETWORK_TIPS（4 条，顺序照录）。 */
S9.DVN_TIPS = [
  'DMR 需配置色码、时隙与通话组，匹配当地中继设置。',
  'D-STAR 反射器/网关的模块字母（A / B / C）通常对应频段：A=23cm、B=70cm、C=2m。',
  'WIRES-X 按房间号加入，支持跨洲语音与数据传输。',
  '遵守当地中继的使用规范，避免长时间占用通话组。',
];

/* crates/core/src/dv_network.rs::ANALOG_LINKS（3 条 × 3 字段，逐字照录）。
   nodes 取自说明里的节点身份 / 指令 / 基座，不新增字段。 */
S9.DVN_GATEWAYS = [
  {
    key: 'echolink',
    no: 1,
    name: 'EchoLink',
    kind: '业余 VoIP',
    kindTone: 'blue',
    nodeLabel: '节点身份',
    nodes: ['-L 链路', '-R 中继', '-E 用户'],
    desc: '用呼号验证后把本地中继或单台接入互联网；节点分 -L（链路）、-R（中继）、-E（用户）三种身份。',
  },
  {
    key: 'irlp',
    no: 2,
    name: 'IRLP',
    kind: '业余 VoIP',
    kindTone: 'blue',
    nodeLabel: '接入方式',
    nodes: ['DTMF 指令', '节点号'],
    desc: '基于 Linux 节点与控制板的联网方案，用 DTMF 指令连接远端节点；节点号由节点持有者维护。',
  },
  {
    key: 'allstar',
    no: 3,
    name: 'AllStar Link',
    kind: '开源',
    kindTone: 'green',
    nodeLabel: '底座',
    nodes: ['Asterisk', '节点互联'],
    desc: '基于 Asterisk 的开源语音联网，节点之间可互联，也常用于把模拟中继接进其他网络。',
  },
];

/* crates/core/src/dv_network.rs::ANALOG_LINK_TIPS（5 条，顺序照录）。 */
S9.DVN_LINK_TIPS = [
  '联网语音进入本地中继后仍然占用本地频率：先听再做，别把网关当成自己的专用频道。',
  'EchoLink 需要呼号验证；-L / -R 节点由持有者申请与维护，普通用户用 -E 或直接连 -R。',
  'IRLP 的 DTMF 指令与节点号由节点持有者设定，连接前先查当地节点的说明。',
  '语音质量取决于两端网络，丢包时听起来像「断续」，不是你的电台出了故障。',
  '跨境联网要留意当地规定：有些国家要求现场有本地控制操作员。',
];

/* 要点标签是呈现分组，不是可点筛选。 */
S9.DVN_TIP_TAGS = ['参数', '模块', '房间', '礼仪'];
S9.DVN_LINK_TAGS = ['频率', '验证', '指令', '质量', '跨境'];

/* 两族链路：同一形状「电台 → 中继 → 网关 → 网络」，差异写在载荷行。
   第 3、4 跳用并列词：D-STAR 走网关与反射器、WIRES-X 走房间与节点、DMR / FreeDMR 走网络骨干，
   四个词都出自 core 原文，不把 D-STAR 的「反射器」当成所有数字网络的入口。 */
S9.DVN_CHAINS = {
  digital: {
    tone: 'blue',
    payload: '声码器 + 通话组',
    hops: [
      { name: '电台', link: '' },
      { name: '中继', link: 'RF' },
      { name: '网关 / 节点', link: 'IP' },
      { name: '反射器 / 网络', link: 'IP' },
    ],
  },
  analog: {
    tone: 'accent',
    payload: '模拟语音 · 无通话组',
    hops: [
      { name: '电台', link: '' },
      { name: '中继或单台', link: 'RF' },
      { name: '网关节点', link: 'IP' },
      { name: '互联网', link: 'VoIP' },
    ],
  },
};

/* 帧条：两格各代表一个 30 ms 时隙，合为一帧。 */
S9.dvnFrame = () => `<div class="s9-dvn-frame" aria-hidden="true">
  <span class="s9-dvn-frame-label s9-mono">60 ms 帧 · 12.5 kHz 信道</span>
  <div class="s9-dvn-frame-body">
    <span class="s9-dvn-slot"><em class="s9-mono">SLOT 1</em></span>
    <span class="s9-dvn-slot"><em class="s9-mono">SLOT 2</em></span>
  </div>
  <div class="s9-dvn-frame-foot"><span>TDMA · 一帧两时隙</span><span class="s9-mono">同一信道</span></div>
</div>`;

/* 机理行右侧的形状：两时隙 / 16 格色码 / 地址两类。全部 aria-hidden，读数已在正文。 */
S9.dvnViz = (kind) => {
  if (kind === 'slots') {
    return `<span class="s9-dvn-viz" aria-hidden="true">
      <span class="s9-dvn-viz-slots"><i class="s9-mono">1</i><i class="s9-mono">2</i></span>
      <span class="s9-dvn-viz-cap s9-mono">2 × 30 ms</span>
    </span>`;
  }
  if (kind === 'cc') {
    return `<span class="s9-dvn-viz" aria-hidden="true">
      <span class="s9-dvn-viz-cc">${Array.from({ length: 16 }, () => '<i></i>').join('')}</span>
      <span class="s9-dvn-viz-cap s9-mono">0–15 · 16 值</span>
    </span>`;
  }
  return `<span class="s9-dvn-viz" aria-hidden="true">
    <span class="s9-dvn-viz-tg"><i class="s9-mono">TG</i><i>单呼</i></span>
    <span class="s9-dvn-viz-cap">按地址路由</span>
  </span>`;
};

/* 链路条：4 跳 + 3 个连接；窄屏改 2×2 时连接隐藏，跳上的编号保留顺序。 */
S9.dvnChain = (chain) => {
  const hops = chain.hops.map((h, i) => {
    const arrow = i === 0 ? '' : `<span class="s9-dvn-con"><em class="s9-mono">${h.link}</em><i aria-hidden="true"></i></span>`;
    return `${arrow}<div class="s9-dvn-hop">
      <span class="s9-dvn-hop-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-dvn-hop-name">${escText(h.name)}</span>
      ${h.link ? `<span class="s9-dvn-hop-link s9-mono">${h.link}</span>` : ''}
    </div>`;
  }).join('');
  return `<div class="s9-dvn-chain" data-tone="${chain.tone}">
    <div class="s9-dvn-chain-row">${hops}</div>
    <div class="s9-dvn-chain-foot">
      <span class="s9-dvn-chain-label s9-mono">载荷 / PAYLOAD</span>
      <span class="s9-dvn-chain-value" data-tone="${chain.tone}">${escText(chain.payload)}</span>
    </div>
  </div>`;
};

S9.B.pg_dv_network = () => {
  const nets = S9.DVN_NETWORKS;
  const mechanics = S9.DVN_MECHANICS;
  const tiers = S9.DVN_TIERS;
  const tips = S9.DVN_TIPS;
  const gateways = S9.DVN_GATEWAYS;
  const linkTips = S9.DVN_LINK_TIPS;
  const contract = S9.routeDataContract('/dv-network', 'modes');
  const concepts = mechanics.length + tiers.length;
  const count = `${nets.length} 网络 · ${concepts} 机理 · ${gateways.length} 网关 · ${tips.length + linkTips.length} 条要点`;
  const digitalWidth = (nets.length / (nets.length + gateways.length) * 100).toFixed(2);
  const analogWidth = (gateways.length / (nets.length + gateways.length) * 100).toFixed(2);

  const head = `<div class="s9-dvn-head" ${S9.attrI(1)}>
    <div class="s9-dvn-head-main">
      <span class="s9-dvn-kicker s9-mono">MODES / DV NETWORK</span>
      <div class="s9-dvn-title-row">
        <h2 class="s9-h s9-dvn-title">数字语音组网</h2>
        <span class="s9-dvn-title-en s9-mono">D-STAR · DMR · C4FM</span>
        <span class="s9-dvn-count s9-mono">${count}</span>
      </div>
      <p class="s9-dvn-sub">D-STAR · DMR 数字移动无线电 · C4FM 4 电平调频</p>
      <p class="s9-dvn-scope">只做两族速查：数字语音网络（D-STAR / DMR / System Fusion / FreeDMR）与模拟中继联网（EchoLink / IRLP / AllStar Link），并把 DMR 的时隙 / 色码 / Tier 展开成机理；不列设备型号、中继频率、编解码参数与通联流程。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。</p>
    </div>
    <div class="s9-dvn-head-side">
      <div class="s9-dvn-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-dvn-families">
        <div class="s9-dvn-families-head"><span>两族分列 / FAMILIES</span><span class="s9-mono">${nets.length + gateways.length}</span></div>
        <div class="s9-dvn-split" aria-hidden="true">
          <i data-tone="blue" style="width:${digitalWidth}%"></i>
          <i data-tone="accent" style="width:${analogWidth}%"></i>
        </div>
        <div class="s9-dvn-family-row" data-tone="blue">
          <i class="s9-dvn-family-dot" aria-hidden="true"></i>
          <span class="s9-dvn-family-name">数字语音</span>
          <span class="s9-dvn-family-count s9-mono">${nets.length}</span>
          <span class="s9-dvn-family-note">声码器 + 通话组</span>
        </div>
        <div class="s9-dvn-family-row" data-tone="accent">
          <i class="s9-dvn-family-dot" aria-hidden="true"></i>
          <span class="s9-dvn-family-name">模拟语音</span>
          <span class="s9-dvn-family-count s9-mono">${gateways.length}</span>
          <span class="s9-dvn-family-note">VoIP · 无通话组</span>
        </div>
        <div class="s9-dvn-families-foot">数字 ${nets.length} / 模拟 ${gateways.length} · 两族不混排</div>
      </div>
    </div>
  </div>`;

  const netCard = (n) => `<article class="s9-dvn-net" data-net="${n.key}">
    <div class="s9-dvn-net-top">
      <span class="s9-dvn-no s9-mono" aria-hidden="true">${pad(n.no)}</span>
      <h3 class="s9-dvn-net-name">${escText(n.name)}</h3>
      <span class="s9-dvn-vendor" data-tone="${n.vendorTone}">${escText(n.vendor)}</span>
    </div>
    <div class="s9-dvn-net-access">
      <span class="s9-dvn-field-label">入口</span>
      <span class="s9-dvn-chip">${escText(n.access)}</span>
    </div>
    <p class="s9-dvn-net-desc">${escText(n.desc)}</p>
  </article>`;

  const netsPanel = `${F.panel('', '', `
    ${S9.dvnChain(S9.DVN_CHAINS.digital)}
    <div class="s9-dvn-net-grid">${nets.map(netCard).join('')}</div>
    <div class="s9-dvn-foot">${F.note('4 条说明逐字照录 DV_NETWORKS；「入口」是从各自说明取出的呈现标签（反射器 / 时隙与通话组 / 房间与节点 / 多协议桥接），厂商徽标只区分专有、多厂商与开源，不新增数据。链路条只标「射频进、IP 出」的相对位置，不表示频段或具体设备。')}</div>
  `, { className: 's9-dvn-panel', attrs: `data-tone="blue" ${S9.attrI(2)}`, rawBody: true, head: F.panelHead('数字语音网络 / DIGITAL VOICE', `${nets.length} 网络 · 声码器 + 通话组`) })}`;

  const mechRow = (m) => `<div class="s9-dvn-mech" data-viz="${m.viz}">
    <span class="s9-dvn-mech-no s9-mono" aria-hidden="true">${pad(m.no)}</span>
    <div class="s9-dvn-mech-id">
      <h4 class="s9-dvn-mech-term">${escText(m.term)}</h4>
      ${S9.dvnViz(m.viz)}
    </div>
    <p class="s9-dvn-mech-text">${escText(m.text)}</p>
  </div>`;

  const tierRow = (t) => `<div class="s9-dvn-tier" data-tier="${t.key}" data-hot="${t.hot}">
    <span class="s9-dvn-tier-rail" aria-hidden="true"><i class="s9-dvn-tier-dot"></i></span>
    <div class="s9-dvn-tier-id">
      <span class="s9-dvn-tier-name s9-mono">${escText(t.tier)}</span>
      <span class="s9-dvn-tier-tag">${escText(t.tag)}</span>
    </div>
    <p class="s9-dvn-tier-text">${escText(t.text)}</p>
  </div>`;

  const mechPanel = `${F.panel('', '', `
    ${S9.dvnFrame()}
    <div class="s9-dvn-mechs">${mechanics.map(mechRow).join('')}</div>
    <div class="s9-dvn-tier-band">
      <span class="s9-dvn-tier-band-title">Tier 分级 / TIERS</span>
      <span class="s9-dvn-tier-band-meta s9-mono">I → II → III</span>
    </div>
    <div class="s9-dvn-tiers">${tiers.map(tierRow).join('')}</div>
    <div class="s9-dvn-foot">${F.note('6 条概念逐字照录 DMR_BASICS：前 3 条是机理行，后 3 条是 Tier 梯；「最常用」取自 Tier II 正文，不表示推荐。帧条只画 60 ms / 两个 30 ms 时隙 / 12.5 kHz，色码刻度只画 0–15 共 16 格，不表示某台中继的配置。')}</div>
  `, { className: 's9-dvn-panel', attrs: `data-tone="blue" ${S9.attrI(3)}`, rawBody: true, head: F.panelHead('DMR 机理：时隙 / 色码 / Tier', `${concepts} 概念 · 一帧两时隙 → 三级 Tier`) })}`;

  const tipRow = (text, i, tags, tone) => `<div class="s9-dvn-tip" data-tone="${tone}">
    <span class="s9-dvn-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-dvn-tip-tag">${escText(tags[i])}</span>
    <p class="s9-dvn-tip-text">${escText(text)}</p>
  </div>`;

  const tipsPanel = `${F.panel('', '', `
    <div class="s9-dvn-tips">${tips.map((t, i) => tipRow(t, i, S9.DVN_TIP_TAGS, 'blue')).join('')}</div>
    <div class="s9-dvn-foot">${F.note('标签（参数 / 模块 / 房间 / 礼仪）是呈现分组，不是可点筛选，也不新增数据；4 条正文顺序与原文一致。')}</div>
  `, { className: 's9-dvn-panel', attrs: `data-tone="blue" ${S9.attrI(4)}`, rawBody: true, head: F.panelHead('接入要点 / DIGITAL ACCESS', `数字族 · ${tips.length} 条 · 原文顺序`) })}`;

  const gwCard = (g) => `<article class="s9-dvn-gw" data-gw="${g.key}">
    <div class="s9-dvn-gw-top">
      <span class="s9-dvn-no s9-mono" aria-hidden="true">${pad(g.no)}</span>
      <h3 class="s9-dvn-gw-name">${escText(g.name)}</h3>
      <span class="s9-dvn-kind" data-tone="${g.kindTone}">${escText(g.kind)}</span>
    </div>
    <p class="s9-dvn-gw-desc">${escText(g.desc)}</p>
    <div class="s9-dvn-gw-foot">
      <span class="s9-dvn-field-label">${escText(g.nodeLabel)}</span>
      ${g.nodes.map((n) => `<span class="s9-dvn-chip">${escText(n)}</span>`).join('')}
    </div>
  </article>`;

  const gwPanel = `${F.panel('', '', `
    ${S9.dvnChain(S9.DVN_CHAINS.analog)}
    <div class="s9-dvn-gw-grid">${gateways.map(gwCard).join('')}</div>
    <div class="s9-dvn-foot">${F.note('3 条说明逐字照录 ANALOG_LINKS；节点身份 chips 取自说明里的 -L / -R / -E、DTMF 指令与 Asterisk，不新增字段。与上三块分列：这三套走模拟语音，不涉及声码器与通话组（单测断言两侧条目不重叠）。')}</div>
  `, { className: 's9-dvn-panel', attrs: `data-tone="accent" ${S9.attrI(5)}`, rawBody: true, head: F.panelHead('模拟中继联网（语音网关）', `${gateways.length} 网关 · 不涉及声码器与通话组`) })}`;

  const linkPanel = `${F.panel('', '', `
    <div class="s9-dvn-tips">${linkTips.map((t, i) => tipRow(t, i, S9.DVN_LINK_TAGS, 'accent')).join('')}</div>
    <div class="s9-dvn-foot">${F.note('标签（频率 / 验证 / 指令 / 质量 / 跨境）是呈现分组；5 条正文顺序与原文一致。两句都指向同一件事：网关不改变本地频率的占用规则。')}</div>
  `, { className: 's9-dvn-panel', attrs: `data-tone="accent" ${S9.attrI(6)}`, rawBody: true, head: F.panelHead('联网接入要点 / LINK ETIQUETTE', `模拟族 · ${linkTips.length} 条 · 原文顺序`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-dvn-after-body">
      <div class="s9-dvn-after-cell">
        <span class="s9-dvn-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /dv-network → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-dvn-after-cell">
        <span class="s9-dvn-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">数字模式 / 中继台与网关 / SDR；跳转后离开本页。</p>
      </div>
    </div>
    <div class="s9-dvn-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-dvn-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-dvn-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-dvn-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-dvn-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-dvn-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '页头左文右两族分列；两族各 4 跳链路 + 网络 2×2；机理「序号 + 术语 / 形状 + 原文」三栏；Tier 竖梯；网关 3 列；要点两族各一张表。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '两族分列移到页头下方；网络仍 2 列，卡内入口与厂商换行；机理形状收窄到 96px；网关改 3 列窄卡，chips 换行。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '网络与网关单列；链路 2×2、连接隐藏、编号保序；机理改「术语 / 形状 / 正文」三行；Tier 单列；要点两行式。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-dvn-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-dvn-layouts-panel', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-dvn-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('数字网络表'), `${nets.length} 条 × 3 字段：网络 / 厂商 / 说明`, 'ham_web_core::dv_network::DV_NETWORKS', F.badge('静态数据', 'accent')],
          [F.mono('DMR 机理'), `${concepts} 条：3 条机理 + 3 级 Tier（术语 / 说明）`, 'ham_web_core::dv_network::DMR_BASICS', F.badge('静态数据', 'accent')],
          [F.mono('数字接入要点'), `${tips.length} 条，顺序照录`, 'ham_web_core::dv_network::DV_NETWORK_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('模拟网关表'), `${gateways.length} 条 × 3 字段：网络 / 厂商 / 说明`, 'ham_web_core::dv_network::ANALOG_LINKS', F.badge('静态数据', 'accent')],
          [F.mono('模拟接入要点'), `${linkTips.length} 条，顺序照录`, 'ham_web_core::dv_network::ANALOG_LINK_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('两族链路'), `数字 4 跳 · 模拟 4 跳；载荷行区分声码器 / 模拟语音`, '设计板派生 · 不改写网络与网关原文', F.badge('派生')],
          [F.mono('入口 / 厂商'), '反射器 / 时隙与通话组 / 房间与节点 / 多协议桥接；专有 / 多厂商 / 开源', '设计板派生 · 取自各自说明', F.badge('派生')],
          [F.mono('帧与色码'), '60 ms 两时隙条 + 0–15 十六格刻度', '设计板派生 · 每时隙 30 ms', F.badge('派生')],
          [F.mono('Tier 标签'), '无中继 · 不联网 / 最常用 / 商用为主', '取自 Tier 正文', F.badge('派生')],
          [F.mono('节点身份 chips'), '-L / -R / -E · DTMF 指令 · Asterisk', '取自网关说明', F.badge('派生')],
          [F.mono('页尾自测'), '/dv-network → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), '数字模式 / 中继台与网关 / SDR', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'dv_network.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（dv_network_data_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-dvn-contract', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-dvn-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（两族分列）→ 数字语音网络 → DMR 机理 → 接入要点 → 模拟中继联网 → 联网接入要点 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 页内 SVG 帧条与色码刻度'],
          ['差异清单', `本页 = ${nets.length} 网络 × 3 字段 + ${concepts} 变化（3 机理 + 3 Tier）+ ${gateways.length} 网关 × 3 字段 + ${tips.length + linkTips.length} 条要点；两族分列、同一链路形状，无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/modes 数字模式；/repeater 中继台与网关；/sdr SDR；/modern-digital-modes 现代数字模式（FreeDV / M17）。本页只做组网与接入要点速查。'],
          ['覆盖路由', '/dv-network · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dvn-family', attrs: `${S9.attrI(10)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dvn-page">
    ${head}
    ${netsPanel}
    ${mechPanel}
    ${tipsPanel}
    ${gwPanel}
    ${linkPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
