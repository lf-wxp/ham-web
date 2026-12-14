/* S9 CONSOLE · s9/src/pages/pg_repeater.js · 中继台与数字网关（/repeater）页面级板
   功能基线：crates/app/src/pages/repeater.rs（KnowledgePage：4 条概念 / 4×3 数字中继表 /
   中继台数据库查询 / 3 条互联网网关）+ repeater_lookup.rs（国家查询、呼号城市筛选、
   CHIRP 导出、地平线入口）+ repeater_horizon.rs（高度 → 半径 → 地图圆圈）
   + crates/core/src/repeater.rs::{REPEATER_CONCEPTS, DIGITAL_GATEWAYS, INTERNET_GATEWAYS}
   + 路由外壳追加的「自测 3 题」（/repeater → 操作）与「相关主题」。
   版面：页头（身份 + 数据管线）→ 4 项读数 → 01 中继原理（4 条带形状）
        → 02 数字中继与网关（4 跳链路 + 4 张卡）→ 03 查询台（流程 + 查询 + CHIRP + 结果 + 地平线）
        → 04 互联网语音网关（3 张卡）→ 页尾位置
        → 状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考。

   11 条 core 字符串逐字照录：4×2 概念、4×3 数字中继、3×2 互联网网关；
   查询台文案取自 data/i18n/zh/radio.json，结果表 6 行是 e2e 夹具（repeater_chirp.spec.ts），
   其中 3 行补了示意坐标，只为画出地平线面板；页面本身没有分页、排序、收藏或第二个请求。
   真实口径与差异见 docs/design/modern/s9-repeater-page-redesign.md。 */

/* crates/core/src/repeater.rs::REPEATER_CONCEPTS（4 条 × 2 字段，逐字照录）。
   viz 只表达语义：双向转发 / 两段频差 / 亚音闸门 / 回传；不标具体台站参数。 */
S9.RPT_CONCEPTS = [
  {
    key: 'duplex',
    no: 1,
    term: '异频中继',
    viz: 'duplex',
    text: '中继台用上行频率接收、下行频率发射，同时转发，扩大覆盖。',
  },
  {
    key: 'offset',
    no: 2,
    term: '频差',
    viz: 'offset',
    text: '上下行频率之差：VHF 通常 0.6MHz，UHF 通常 5MHz。',
  },
  {
    key: 'tone',
    no: 3,
    term: '亚音 CTCSS',
    viz: 'tone',
    text: '发射时叠加亚音频，只有带匹配亚音的台才能打开中继，避免误触发。',
  },
  {
    key: 'echo',
    no: 4,
    term: '回波',
    viz: 'echo',
    text: '中继台发射时会回传自身信号，用于确认是否打开中继。',
  },
];

/* crates/core/src/repeater.rs::DIGITAL_GATEWAYS（4 条 × 3 字段，逐字照录）。
   chips 取自各自说明，只为把「接入方式」提前；不新增字段。 */
S9.RPT_DIGITAL = [
  {
    key: 'dstar',
    no: 1,
    name: 'D-STAR',
    kind: 'DV 数字语音',
    kindTone: '',
    chips: ['互联网网关', '全球互联'],
    desc: '日本 ICOM 主导，支持互联网网关全球互联。',
  },
  {
    key: 'dmr',
    no: 2,
    name: 'DMR',
    kind: 'TDMA 数字语音',
    kindTone: 'blue',
    chips: ['双时隙', '色码', '通话组'],
    desc: '双时隙、色码与通话组，商业与业余广泛使用。',
  },
  {
    key: 'c4fm',
    no: 3,
    name: 'C4FM',
    kind: 'Fusion 数字语音',
    kindTone: '',
    chips: ['兼容模拟 FM'],
    desc: '日本八重洲主导，兼容模拟 FM。',
  },
  {
    key: 'hotspot',
    no: 4,
    name: 'Hotspot',
    kind: 'MMDVM/Pi-Star 热点',
    kindTone: 'gold',
    chips: ['个人接入点', '无需本地中继'],
    desc: '连接互联网网关的小型个人接入点，无需本地中继。',
  },
];

/* crates/core/src/repeater.rs::INTERNET_GATEWAYS（3 条 × 2 字段，逐字照录）。
   chips 取自说明：接入终端 / 远地目标 / 先听再发 / 开源底座 / 自建节点。 */
S9.RPT_VOIP = [
  {
    key: 'echolink',
    no: 1,
    name: 'EchoLink',
    chips: ['电脑 / 手机接入', '远地中继或会议'],
    desc: '把电台经互联网互联，可用电脑/手机接入远地中继或会议。',
  },
  {
    key: 'irlp',
    no: 2,
    name: 'IRLP',
    chips: ['先听再发'],
    desc: '互联网无线电连接项目，连接各地中继台，需先听再发。',
  },
  {
    key: 'allstar',
    no: 3,
    name: 'AllStar',
    chips: ['开源 Asterisk', '自建节点', '链路互联'],
    desc: '开源 Asterisk 语音网关，支持自建节点与链路互联。',
  },
];

/* 结果表样本：e2e 夹具 repeater_chirp.spec.ts 的 6 条（字段与 /api/repeaters 一致）。
   夹具没有经纬度，板上给前 3 行补示意坐标，只为画出地平线的「已选中 / 可画」两种状态；
   BR9OFF / BR5DCS / BR0BAD 保持 0 / 0，对应真实接口里「坐标缺失」的样子。 */
S9.RPT_ROWS = [
  {
    cs: 'BR1BJ',
    freq: '145.6500',
    off: '-0.6000',
    pl: '88.5',
    city: 'Beijing',
    use: 'OPEN',
    status: 'On-air',
    coords: '示意坐标',
    horizon: 'drawn',
  },
  {
    cs: 'BR3SH',
    freq: '439.4000',
    off: '-5.0000',
    pl: '',
    city: 'Shanghai, CN',
    use: 'OPEN',
    status: 'On-air',
    coords: '示意坐标',
    horizon: 'ready',
  },
  {
    cs: 'W6US',
    freq: '442.0000',
    off: '+5.0000',
    pl: '100.0',
    city: 'San Jose',
    use: 'OPEN',
    status: 'On-air',
    coords: '示意坐标',
    horizon: 'ready',
  },
  {
    cs: 'BR9OFF',
    freq: '145.7000',
    off: '-0.6000',
    pl: '',
    city: 'Xian',
    use: 'OPEN',
    status: 'Off-air',
    coords: '',
    horizon: 'none',
  },
  {
    cs: 'BR5DCS',
    freq: '145.5500',
    off: '-0.6000',
    pl: 'DCS 023',
    city: 'Wuhan',
    use: 'OPEN',
    status: 'On-air',
    coords: '',
    horizon: 'none',
  },
  {
    cs: 'BR0BAD',
    freq: '',
    off: '',
    pl: '',
    city: 'Nowhere',
    use: 'OPEN',
    status: 'On-air',
    coords: '',
    horizon: 'none',
  },
];

/* 默认两个开关都开时，这批样本的导出结果与 e2e 断言一致：导出 2 条，四类跳过各 1 条。
   板上显式列出，是为了让「开关 → 计数」的关系看得见。 */
S9.RPT_EXPORT = {
  exported: 2,
  skipped: [
    { key: 'bad', text: '1 条因频率缺失或无效被跳过' },
    { key: 'offair', text: '1 条因已停用被跳过' },
    { key: 'band', text: '1 条因接收或发射频率在业余波段之外被跳过' },
    { key: 'tone', text: '1 条因亚音不是标准 CTCSS 被跳过' },
  ],
};

/* 查询流程：不是可点的步骤条，只是把「国家 → 查询 → 筛选 → 导出 / 地平线」写清楚。 */
S9.RPT_STEPS = [
  { no: 1, name: '选国家 / 地区', value: 'China', tone: '' },
  { no: 2, name: '查询', value: '6 条', tone: 'blue' },
  { no: 3, name: '筛选呼号 / 城市', value: '6 / 6', tone: 'blue' },
  { no: 4, name: '导出 / 地平线', value: '2 条 · 22.6 km', tone: 'accent' },
];

/* 页头读数：全部由集合长度与接口事实派生，不写死。 */
S9.RPT_READOUT = [
  { value: '04', unit: '条', label: '中继原理', sub: '异频 / 频差 / 亚音 / 回波', tone: 'blue' },
  { value: '04', unit: '种', label: '数字中继', sub: '3 协议 + 1 热点', tone: 'blue' },
  { value: '03', unit: '套', label: '互联网网关', sub: 'EchoLink · IRLP · AllStar', tone: 'green' },
  { value: '01', unit: '台', label: '查询台', sub: 'RepeaterBook · 7 天缓存', tone: 'accent' },
];

/* 页尾相关主题：core::related::RELATED 的 /repeater 三条（逐字）。 */
S9.RPT_RELATED = [
  { label: '中继台建设', path: '/repeater-build' },
  { label: '常用频率', path: '/frequencies' },
  { label: '数字语音组网', path: '/dv-network' },
];

/* 原理形状：只画语义，不用读数；所有形状由 CSS 绘制，全部 aria-hidden。 */
S9.rptViz = (kind) => {
  if (kind === 'duplex') {
    return `<span class="s9-rpt-viz" data-viz="duplex" aria-hidden="true">
      <span class="s9-rpt-duplex">
        <i data-dir="rx">上行 RX</i>
        <b>中继</b>
        <i data-dir="tx">下行 TX</i>
      </span>
      <span class="s9-rpt-viz-cap">同时转发 · 扩大覆盖</span>
    </span>`;
  }
  if (kind === 'offset') {
    return `<span class="s9-rpt-viz" data-viz="offset" aria-hidden="true">
      <span class="s9-rpt-meter"><em>VHF</em><i style="width:12%"></i><b class="s9-mono">0.6 MHz</b></span>
      <span class="s9-rpt-meter"><em>UHF</em><i style="width:100%"></i><b class="s9-mono">5 MHz</b></span>
      <span class="s9-rpt-viz-cap">上下行频率之差</span>
    </span>`;
  }
  if (kind === 'tone') {
    return `<span class="s9-rpt-viz" data-viz="tone" aria-hidden="true">
      <span class="s9-rpt-gates">
        <span data-on="1">匹配<em>打开</em></span>
        <span data-on="0">不匹配<em>不开</em></span>
      </span>
      <span class="s9-rpt-viz-cap">避免误触发</span>
    </span>`;
  }
  return `<span class="s9-rpt-viz" data-viz="echo" aria-hidden="true">
    <span class="s9-rpt-echo"><em>发</em><i></i><b>中继</b><i data-back="1"></i><em>回传</em></span>
    <span class="s9-rpt-viz-cap">听到自己 = 已打开</span>
  </span>`;
};

/* 数字族链路：4 跳 + 3 个连接；第 2 跳写「数字中继 / 热点」，因为 Hotspot 走本机。 */
S9.RPT_CHAIN = {
  tone: 'blue',
  payload: '数字语音 · 协议要匹配',
  hops: [
    { name: '电台', link: '' },
    { name: '数字中继 / 热点', link: 'RF' },
    { name: '互联网网关', link: 'IP' },
    { name: '远端台站', link: 'IP' },
  ],
};

S9.rptChain = (chain) => {
  const hops = chain.hops.map((h, i) => {
    const arrow = i === 0 ? '' : `<span class="s9-rpt-con" aria-hidden="true"><em class="s9-mono">${h.link}</em><i></i></span>`;
    return `${arrow}<div class="s9-rpt-hop">
      <span class="s9-rpt-hop-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-rpt-hop-name">${escText(h.name)}</span>
      ${h.link ? `<span class="s9-rpt-hop-link s9-mono">${h.link}</span>` : ''}
    </div>`;
  }).join('');
  return `<div class="s9-rpt-chain" data-tone="${chain.tone}">
    <div class="s9-rpt-chain-row">${hops}</div>
    <div class="s9-rpt-chain-foot">
      <span class="s9-rpt-chain-label s9-mono">载荷 / PAYLOAD</span>
      <span class="s9-rpt-chain-value" data-tone="${chain.tone}">${escText(chain.payload)}</span>
    </div>
  </div>`;
};

/* 结果表（桌面 ≥ 901px）：8 列与旧页一致；最小宽度不设 720，列宽按比例压到 698 内容宽也放得下。 */
S9.rptResultTable = (rows) => {
  const heads = ['呼号', '频率', '频差', '亚音', '城市', '使用', '状态', '无线电地平线'];
  const body = rows.map((r) => {
    const pl = r.pl || '—';
    const act = r.horizon === 'drawn'
      ? F.btn('已选中', { variant: 'outline', xs: true, noArrow: true, extra: 'data-on="1" aria-current="true"' })
      : r.horizon === 'ready'
        ? F.btn('画出', { variant: 'outline', xs: true, noArrow: true })
        : '<span class="s9-rpt-nocell">没有坐标</span>';
    return `<tr>
      <th scope="row">${escText(r.cs)}</th>
      <td class="s9-mono">${escText(r.freq) || '—'}</td>
      <td class="s9-mono">${escText(r.off) || '—'}</td>
      <td class="s9-mono">${escText(pl)}</td>
      <td>${escText(r.city)}</td>
      <td>${escText(r.use)}</td>
      <td>${escText(r.status)}</td>
      <td class="s9-rpt-actcell">${act}</td>
    </tr>`;
  }).join('');
  return `<div class="s9-rpt-tablewrap" tabindex="0" role="region" aria-label="查询结果（示例 6 条，可横向滚动）">
    <table class="s9-tbl s9-rpt-table" data-density="compact">
      <thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${body}</tbody>
    </table>
  </div>`;
};

/* 结果条目（窄屏 ≤ 900px）：同一组字段改两行，不再横向滚动。 */
S9.rptResultCards = (rows) => `<div class="s9-rpt-cards">
  ${rows.map((r) => {
    const act = r.horizon === 'drawn'
      ? F.btn('已选中', { variant: 'outline', xs: true, noArrow: true, extra: 'data-on="1" aria-current="true"' })
      : r.horizon === 'ready'
        ? F.btn('画出', { variant: 'outline', xs: true, noArrow: true })
        : '<span class="s9-rpt-nocell">没有坐标</span>';
    const meta = [
      ['频差', r.off || '—', 'mono'],
      ['亚音', r.pl || '—', 'mono'],
      ['城市', r.city, ''],
      ['使用', r.use, ''],
    ].map(([k, v, mono]) => `<span class="s9-rpt-meta"><em>${k}</em><b class="${mono ? 's9-mono' : ''}">${escText(v)}</b></span>`).join('');
    const status = `<span class="s9-rpt-meta"><em>状态</em><b class="s9-rpt-card-status" data-off="${r.status === 'Off-air' ? '1' : '0'}">${escText(r.status)}</b></span>`;
    return `<div class="s9-rpt-card">
      <div class="s9-rpt-card-top">
        <span class="s9-rpt-card-cs s9-mono">${escText(r.cs)}</span>
        <span class="s9-rpt-card-freq s9-mono">${escText(r.freq) || '—'}<em>MHz</em></span>
        <span class="s9-rpt-card-act">${act}</span>
      </div>
      <div class="s9-rpt-card-meta">${meta}${status}</div>
    </div>`;
  }).join('')}
</div>`;

/* 地平线面板（示例状态：BR1BJ，高度 30 m → 22.6 km；22.6 = 4.12·√30 的取整）。 */
S9.rptHorizon = () => `<div class="s9-rpt-horizon">
  <div class="s9-rpt-horizon-head">
    <h4>BR1BJ 145.6500 MHz 的无线电地平线</h4>
    <span class="s9-rpt-horizon-flag s9-mono">示例 · 30 m</span>
    ${F.btn('关闭', { variant: 'ghost', xs: true, noArrow: true })}
  </div>
  <div class="s9-rpt-horizon-body">
    <div class="s9-rpt-horizon-side">
      <label class="s9-field-label" for="rpt-h">天线离地高度（m）</label>
      ${F.input({ id: 'rpt-h', value: '30', placeholder: '例如 30', inputMode: 'decimal', ariaLabel: '天线离地高度（m）' })}
      <p class="s9-rpt-radius" role="status">无线电地平线半径约 <b class="s9-mono">22.6</b> km（标准大气，等效地球半径系数 K = 4/3）</p>
      <p class="s9-note">这是这副天线对地面（高度 0）接收点的地平线：对方天线越高，能通的距离越远（两端各算一段再相加）。地形遮挡、绕射和天线增益都没算，只是几何上限。</p>
    </div>
    <div class="s9-rpt-mapbox" role="img" aria-label="中继台无线电地平线地图">
      <svg class="s9-rpt-map" viewBox="0 0 320 236" focusable="false" aria-hidden="true">
        <defs>
          <pattern id="s9-rpt-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="var(--line)" stroke-width="1"></path>
          </pattern>
        </defs>
        <rect x="0" y="0" width="320" height="236" fill="url(#s9-rpt-grid)"></rect>
        <circle cx="158" cy="120" r="84" class="s9-rpt-map-ring"></circle>
        <circle cx="158" cy="120" r="3.5" class="s9-rpt-map-dot"></circle>
        <line x1="158" y1="120" x2="242" y2="120" class="s9-rpt-map-radius"></line>
        <text x="196" y="112" class="s9-rpt-map-label">22.6 km</text>
        <text x="158" y="138" class="s9-rpt-map-label" text-anchor="middle">BR1BJ</text>
      </svg>
      <span class="s9-rpt-map-tag s9-mono">MAP · 示意底图，不是覆盖保证</span>
    </div>
  </div>
</div>`;

S9.B.pg_repeater = () => {
  const concepts = S9.RPT_CONCEPTS;
  const digital = S9.RPT_DIGITAL;
  const voip = S9.RPT_VOIP;
  const rows = S9.RPT_ROWS;
  const contract = S9.routeDataContract('/repeater', 'operating');
  const count = `${concepts.length} 概念 · ${digital.length} 数字中继 · ${voip.length} 互联网网关 · 1 查询台`;

  /* ---------- 页头：身份 + 数据管线 ---------- */
  const head = `<div class="s9-rpt-head" ${S9.attrI(1)}>
    <div class="s9-rpt-head-main">
      <span class="s9-rpt-kicker s9-mono">OPERATING / REPEATER</span>
      <div class="s9-rpt-title-row">
        <h2 class="s9-h s9-rpt-title">中继台与数字网关</h2>
        <span class="s9-rpt-title-en s9-mono">REPEATER · GATEWAY</span>
        <span class="s9-rpt-count s9-mono">${count}</span>
      </div>
      <p class="s9-rpt-sub">中继台原理 · 数字中继 · 热点 · 互联网网关</p>
      <p class="s9-rpt-scope">只做两件事：静态速查（异频 / 频差 / 亚音 / 回波，D-STAR / DMR / C4FM / Hotspot，EchoLink / IRLP / AllStar）与一个远端查询台（按国家拉 RepeaterBook，筛选、导出 CHIRP、按选中台画无线电地平线）。不列设备型号、功率、覆盖保证或通联流程；页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页正文。</p>
      <div class="s9-rpt-tags">
        ${F.tag('LIVE · RepeaterBook 只读', { tone: 'blue' })}
        ${F.tag('LOCAL · CHIRP 导出', { tone: 'gold' })}
        ${F.tag('SIG · READ')}
      </div>
    </div>
    <div class="s9-rpt-head-side">
      <div class="s9-rpt-path">
        <div class="s9-rpt-path-head"><span>数据管线 / DATA PATH</span><span class="s9-mono">1 远端</span></div>
        <div class="s9-rpt-path-row"><b class="s9-mono">01</b><span>RepeaterBook</span><em>公开接口</em></div>
        <div class="s9-rpt-path-row" data-tone="blue"><b class="s9-mono">02</b><span>/api/repeaters?country=</span><em>7 天 · ≤500</em></div>
        <div class="s9-rpt-path-row"><b class="s9-mono">03</b><span>筛选 呼号 / 城市</span><em>本地 · 不写 URL</em></div>
        <div class="s9-rpt-path-row" data-tone="accent"><b class="s9-mono">04</b><span>CHIRP CSV · 地平线</span><em>本地文件</em></div>
        <div class="s9-rpt-path-foot">静态 11 条（4 + 4 + 3）+ 远端 1 台；进页不请求，点「查询」才发</div>
      </div>
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-rpt-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${S9.RPT_READOUT.map((c) => `<div class="s9-rpt-readout-cell" data-tone="${c.tone}" role="listitem">
      <div class="s9-rpt-readout-value"><b class="s9-mono">${c.value}</b><span class="s9-mono">${c.unit}</span></div>
      <span class="s9-rpt-readout-label">${escText(c.label)}</span>
      <i>${escText(c.sub)}</i>
    </div>`).join('')}
  </div>`;

  /* ---------- 01 中继原理 ---------- */
  const baseCard = (c) => `<article class="s9-rpt-base" data-viz="${c.viz}">
    <div class="s9-rpt-base-top">
      <span class="s9-rpt-no s9-mono" aria-hidden="true">${pad(c.no)}</span>
      <h3 class="s9-rpt-base-term">${escText(c.term)}</h3>
    </div>
    ${S9.rptViz(c.viz)}
    <p class="s9-rpt-base-text">${escText(c.text)}</p>
  </article>`;

  const basics = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpt-basics-h">中继台四条概念：异频中继、频差、亚音 CTCSS、回波</h3>
    <p class="s9-rpt-intro">先读这 4 条：结果表里的「频率 / 频差 / 亚音」三列说的就是同一件事，「回波」用来确认是否真的打开了中继。</p>
    <div class="s9-rpt-basics">${concepts.map(baseCard).join('')}</div>
    <div class="s9-rpt-foot">${F.note('4 条概念逐字照录 REPEATER_CONCEPTS。形状只表达语义：双向转发、两段频差、亚音闸门、回传；频差上的 0.6 MHz / 5 MHz 取自原文，其余不标具体台站参数。')}</div>
  `, { className: 's9-rpt-panel', attrs: `aria-labelledby="rpt-basics-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 中继原理 / REPEATER BASICS', `${concepts.length} 条概念 · 结果表 4 列的读法`) })}`;

  /* ---------- 02 数字中继与网关 ---------- */
  const netCard = (n) => `<article class="s9-rpt-net" data-net="${n.key}">
    <div class="s9-rpt-net-top">
      <span class="s9-rpt-no s9-mono" aria-hidden="true">${pad(n.no)}</span>
      <h3 class="s9-rpt-net-name">${escText(n.name)}</h3>
      <span class="s9-rpt-kind" data-tone="${n.kindTone}">${escText(n.kind)}</span>
    </div>
    <div class="s9-rpt-net-access">
      <span class="s9-rpt-field-label">接入</span>
      ${n.chips.map((c) => `<span class="s9-rpt-chip">${escText(c)}</span>`).join('')}
    </div>
    <p class="s9-rpt-net-desc">${escText(n.desc)}</p>
  </article>`;

  const digitalPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpt-digital-h">数字中继与热点：D-STAR、DMR、C4FM、Hotspot</h3>
    ${S9.rptChain(S9.RPT_CHAIN)}
    <div class="s9-rpt-net-grid">${digital.map(netCard).join('')}</div>
    <div class="s9-rpt-foot">${F.note('4 条说明逐字照录 DIGITAL_GATEWAYS；「接入」chips 取自各自说明（互联网网关 / 全球互联 / 双时隙 · 色码 · 通话组 / 兼容模拟 FM / 无需本地中继），不新增字段。链路只表示「射频进、IP 出」的相对位置：D-STAR / DMR / C4FM 走本地中继，Hotspot 把第 2 跳换成本机热点。')}</div>
  `, { className: 's9-rpt-panel', attrs: `data-tone="blue" aria-labelledby="rpt-digital-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 数字中继与网关 / DIGITAL & HOTSPOT', `${digital.length} 种 · 3 协议 + 1 热点`) })}`;

  /* ---------- 03 查询台 ---------- */
  const stepRow = (s) => `<span class="s9-rpt-step" role="listitem" data-tone="${s.tone}">
    <b class="s9-mono">${pad(s.no)}</b>
    <span>${escText(s.name)}</span>
    <em class="s9-mono">${escText(s.value)}</em>
  </span>`;

  const exportSummary = `<div class="s9-rpt-summary" role="status">
    <span class="s9-rpt-summary-head"><b class="s9-mono">已导出 ${S9.RPT_EXPORT.exported} 条</b><em class="s9-mono">chirp-china.csv</em></span>
    <ul>${S9.RPT_EXPORT.skipped.map((s) => `<li>${escText(s.text)}</li>`).join('')}</ul>
    <span class="s9-rpt-summary-foot">导出的条数由当前筛选与两个开关共同决定；0 条时不下载空文件。</span>
  </div>`;

  const desk = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpt-desk-h">中继台数据库查询：按国家查询、筛选呼号或城市、导出 CHIRP CSV、画无线电地平线</h3>
    <p class="s9-rpt-intro">按国家 / 地区拉取 RepeaterBook 收录的中继台（英文名，如 China、Japan、United States），可按呼号或城市筛选。整页只有这一块会发请求与写文件，顺序是固定的四步：选国家 → 查询 → 筛选 → 导出或画地平线；筛选与两个开关都只作用于「当前这批结果」，不写 URL、不进存档。</p>
    <div class="s9-rpt-steps" role="list" aria-label="查询流程（顺序固定，不可点）">${S9.RPT_STEPS.map(stepRow).join('')}</div>

    <div class="s9-rpt-query">
      <div class="s9-rpt-query-field">
        <label class="s9-field-label" for="rpt-country">国家 / 地区</label>
        ${F.input({ id: 'rpt-country', value: 'China', placeholder: '国家 / 地区（如 China）', ariaLabel: '国家 / 地区' })}
      </div>
      ${F.btn('查询', { variant: 'accent', noArrow: true })}
      <div class="s9-rpt-query-field s9-rpt-query-filter">
        <label class="s9-field-label" for="rpt-filter">筛选</label>
        ${F.input({ id: 'rpt-filter', placeholder: '筛选呼号 / 城市', ariaLabel: '筛选' })}
      </div>
      <span class="s9-rpt-count s9-mono">China · 共 6 条</span>
    </div>

    <div class="s9-rpt-chirp">
      <div class="s9-rpt-chirp-head">
        <span class="s9-rpt-chirp-title">CHIRP 导出 / EXPORT</span>
        ${F.tag('本地文件', { tone: 'gold' })}
      </div>
      <p class="s9-rpt-chirp-hint">把当前筛选出的中继台导出成 CHIRP 通用 CSV，在 CHIRP 里用「文件 → 导入」写进手台。亚音只认标准 CTCSS。格式按 CHIRP 通用 CSV 的约定生成，导入前请先在 CHIRP 里核对频率、频差与亚音；发射前请确认频率与功率符合你持有的操作证类别。</p>
      <div class="s9-rpt-chirp-row">
        <div class="s9-rpt-choices">
          ${F.choice('只导出落在业余波段内的频点（按我国口径）', { state: 'on' })}
          ${F.choice('跳过已停用（Off-air）的中继', { state: 'on' })}
        </div>
        ${F.btn('导出 CHIRP CSV', { variant: 'outline', small: true, noArrow: true })}
      </div>
      ${exportSummary}
    </div>

    ${S9.rptResultTable(rows)}
    ${S9.rptResultCards(rows)}
    ${S9.rptHorizon()}
    <div class="s9-rpt-foot">
      ${F.note('结果 6 行取自 e2e 夹具 repeater_chirp.spec.ts（字段与 /api/repeaters 一致），前 3 行的坐标是板上示意，只为画出地平线的「可画 / 已选中 / 没有坐标」三种状态；真实数据以 RepeaterBook 返回为准，缺失坐标由服务端补 0 / 0。')}
      ${F.note('数据来自 RepeaterBook 公开接口；中国的业余中继数据较少，可切换到其他国家 / 地区查看。')}
      ${F.note('查询：进页不发请求，点「查询」才请求 /api/repeaters?country=…；服务端缓存 7 天、单次最多 500 条。筛选是本地包含匹配（呼号 / 城市，不区分大小写）；导出用当前筛选结果；地平线只读坐标 + 你填的高度（0 < h ≤ 9000 m），半径由核心按 K = 4/3 计算。')}
    </div>
  `, { className: 's9-rpt-panel s9-rpt-desk', attrs: `data-tone="accent" aria-labelledby="rpt-desk-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 中继台数据库查询 / LOOKUP DESK', `示例状态 · 6 条 · 唯一可交互块`) })}`;

  /* ---------- 04 互联网语音网关 ---------- */
  const voipCard = (g) => `<article class="s9-rpt-gw" data-gw="${g.key}">
    <div class="s9-rpt-gw-top">
      <span class="s9-rpt-no s9-mono" aria-hidden="true">${pad(g.no)}</span>
      <h3 class="s9-rpt-gw-name">${escText(g.name)}</h3>
    </div>
    <p class="s9-rpt-gw-desc">${escText(g.desc)}</p>
    <div class="s9-rpt-gw-foot">
      <span class="s9-rpt-field-label">身份</span>
      ${g.chips.map((c) => `<span class="s9-rpt-chip">${escText(c)}</span>`).join('')}
    </div>
  </article>`;

  const voipPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpt-voip-h">互联网语音网关：EchoLink、IRLP、AllStar</h3>
    <p class="s9-rpt-intro">02 讲「中继台侧用什么协议说话」，这块讲「怎么把语音带进互联网」：三套网关都落在语音链路的外侧，不改变本地中继的频率与礼仪。</p>
    <div class="s9-rpt-gw-grid">${voip.map(voipCard).join('')}</div>
    <div class="s9-rpt-foot">${F.note('3 条说明逐字照录 INTERNET_GATEWAYS；身份 chips 取自说明（电脑 / 手机接入、远地中继或会议、先听再发、开源 Asterisk、自建节点、链路互联），不新增字段。')}</div>
  `, { className: 's9-rpt-panel', attrs: `data-tone="green" aria-labelledby="rpt-voip-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('04 互联网语音网关 / VOIP GATEWAYS', `${voip.length} 套 · 与 02 不是同类`) })}`;

  /* ---------- 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpt-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-rpt-after-body">
      <div class="s9-rpt-after-cell">
        <span class="s9-rpt-after-no s9-mono" aria-hidden="true">01</span>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /repeater → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-rpt-after-cell">
        <span class="s9-rpt-after-no s9-mono" aria-hidden="true">02</span>
        <h4>相关主题</h4>
        <p class="s9-note">中继台建设 / 常用频率 / 数字语音组网；跳转后离开本页。</p>
        <div class="s9-rpt-after-topics">${S9.RPT_RELATED.map((x) => F.tag(escText(x.label))).join('')}</div>
      </div>
      <div class="s9-rpt-after-cell">
        <span class="s9-rpt-after-no s9-mono" aria-hidden="true">03</span>
        <h4>溯源</h4>
        <p class="s9-note">RepeaterPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。数据来源写在查询台脚注里。</p>
      </div>
    </div>
    <div class="s9-rpt-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-rpt-after', attrs: `aria-labelledby="rpt-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['初始 · 未查询', '只有国家框与「查询」；筛选框、CHIRP 条、结果表都不出现', '原页 payload'],
    ['查询中', '按钮变「查询中…」并锁住；首次查询时下方仍为空白，重复查询时上一次结果保留', 'loading 信号'],
    ['失败 / 无数据', '显示固定空态文案；查询条不动，改国家可再查；不补 0、不补假条目', 'EmptyState'],
    ['筛选命中', '计数显示「China · 共 N 条」；只过滤行，不改导出开关', '本地过滤'],
    ['筛选无命中', '计数「China · 共 0 条」；表格为空。建议补一行「没有匹配的呼号或城市」，行为不变', '建议补文案'],
    ['导出 0 条', '不下载文件；摘要显示「已导出 0 条」与各类跳过条数', 'chirp_csv::export'],
    ['地平线 · 未填高度', '面板打开，状态行给「填入这台中继的天线离地高度（米）后画出地平线。数据源没有这一项，也不从备注里猜。」；不画圆圈', 'NoHeight'],
    ['地平线 · 高度非法', '高度框 aria-invalid；状态行给「大于 0、不超过 9000」；不画圆圈', 'BadHeight'],
    ['地平线 · 无坐标', '行内「没有坐标」，不可选中；面板不出现', 'NoCoordinates'],
    ['地平线 · 已选中', '行内按钮变「已选中」；面板给半径与地图圆圈', 'Horizon'],
    ['译文缺失', 'en / es 缺译回退中文；呼号、频率、亚音不翻译', '译文层'],
    ['窄屏', '结果表改条目卡片，8 个字段全保留；地平线面板纵排，不横向滚', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('建议') || n.includes('原页') ? '' : 'accent')]);
  const stateDemos = `<div class="s9-rpt-demos">
    <div class="s9-rpt-demo" data-tone="blue">
      <span class="s9-rpt-demo-label s9-mono">QUERY · LOADING</span>
      ${F.btn('查询中…', { variant: 'accent', loading: true, noArrow: true })}
      <p>首次查询时下方为空；再次查询时上一次结果保留到新结果返回。</p>
    </div>
    <div class="s9-rpt-demo" data-tone="red">
      <span class="s9-rpt-demo-label s9-mono">QUERY · FAILED / EMPTY</span>
      <p class="s9-rpt-demo-strong">查询失败或该地区暂无数据，请确认已通过后端（dev-full / serve）访问。</p>
      <p>查询条仍在原位，改国家或稍后再点「查询」即可；不显示第二次重试按钮。</p>
    </div>
    <div class="s9-rpt-demo" data-tone="gold">
      <span class="s9-rpt-demo-label s9-mono">FILTER · NO HIT</span>
      <p class="s9-mono">China · 共 0 条</p>
      <p>建议补一行空态：没有匹配的呼号或城市；清空筛选恢复 6 条。</p>
    </div>
    <div class="s9-rpt-demo" data-tone="accent">
      <span class="s9-rpt-demo-label s9-mono">HORIZON · HEIGHT ERRORS</span>
      <p>「填入这台中继的天线离地高度（米）后画出地平线。数据源没有这一项，也不从备注里猜。」</p>
      <p>「天线高度要填一个大于 0、不超过 9000 的数（米）。」</p>
    </div>
  </div>`;
  const statePanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpt-states-h">查询台的状态与空态</h3>
    <div class="s9-panel-body s9-stack">
      ${F.alert('查询台是唯一远端块；4 条概念、4 种数字中继与 3 套网关是编译期常量。失败时保留页面其余内容，不把整页画成不可用。', { tone: 'info' })}
      ${stateDemos}
      <div class="s9-rpt-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只覆盖查询台与搜索结果；静态三块不补 0、不补示例读数。结果行的坐标缺失显示「没有坐标」，不把 0 / 0 画到几内亚湾。')}
    </div>
  `, { className: 's9-rpt-states', attrs: `aria-labelledby="rpt-states-h"`, rawBody: true, tag: 'section', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 只有查询台有加载 / 错误态`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-rpt-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-rpt-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-rpt-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rpt-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1024px', '页头左文右 300px 管线卡；原理 2×2；数字中继 2×2 + 4 跳链路；查询台单列（查询条 / CHIRP / 8 列结果 / 地平线两栏）；网关 3 列；页尾 3 格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '页头纵排，管线卡整宽；原理与数字中继仍 2 列；结果表 8 列压缩到 698px；地平线面板两栏收窄到 1fr + 240px。', 'tablet')}
      ${layoutCard('窄屏', 'gold', '≤ 900px', '结果表改成条目卡片：第一行呼号 + 频率 + 状态 + 地平线按钮，第二行频差 / 亚音 / 城市 / 使用；查询条与 CHIRP 条纵排。', 'mobile')}
      ${layoutCard('手机', 'green', '360 / 390 / 480', '查询条各占一行；步骤条两行；地平线面板单列，地图 200px；网关与页尾单列；全程无横向滚动。', 'phone')}
    </div>
    <div class="s9-rpt-layouts-foot">${F.note('视口断点沿用 S9 五档；查询台在 900 以下换条目卡片，是因为 8 列在 900 内容宽下已压到 11px 字号。设计板在 1024 视口只有 698px 内容宽，产品 1024 内容宽约 992px，按桌面规则即可。')}</div>
  `, { className: 's9-rpt-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rpt-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /repeater · 标题「中继台与数字网关」· 副标题「中继台原理 · 数字中继 · 热点 · 互联网网关」· 签名 Read', 'registry.rs · shell.json · radio.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('中继原理'), `${concepts.length} 条 × 2 字段：术语 / 说明`, 'ham_web_core::repeater::REPEATER_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('数字中继表'), `${digital.length} 条 × 3 字段：类型 / 协议 / 说明`, 'ham_web_core::repeater::DIGITAL_GATEWAYS', F.badge('静态数据', 'accent')],
          [F.mono('互联网网关'), `${voip.length} 条 × 2 字段：名称 / 说明`, 'ham_web_core::repeater::INTERNET_GATEWAYS', F.badge('静态数据', 'accent')],
          [F.mono('查询请求'), 'GET /api/repeaters?country=… → { country, count, results[10] }', 'crates/server/src/repeaters.rs · RepeaterBook', F.badge('需后端 · 可降级')],
          [F.mono('服务端缓存'), '按国家缓存 7 天；并发请求合并；单次最多 500 条', 'repeaters.rs::CACHE_TTL / MAX_RESULTS', F.badge('远端')],
          [F.mono('结果字段'), '呼号 / 频率 / 频差 / 亚音 / 城市 / 使用 / 状态 + lat / lon', 'repeaters.rs::Repeater', F.badge('远端')],
          [F.mono('筛选'), '呼号或城市的包含匹配，不区分大小写；只过滤，不写 URL / 存档', 'repeater_lookup.rs::filtered', F.badge('本地交互')],
          [F.mono('CHIRP 导出'), '当前筛选结果 → CHIRP 通用 CSV；文件 chirp-{country}.csv', 'chirp_csv::export · HEADER', F.badge('本地文件')],
          [F.mono('导出选项'), '只导出业余波段内 / 跳过 Off-air，默认都开', 'ExportOptions::default', F.badge('本地交互')],
          [F.mono('跳过计数'), '坏频率 / Off-air / 波段外 / 非标准 CTCSS，四类各计一条', 'chirp_csv::SkipCounts', F.badge('本地派生')],
          [F.mono('地平线半径'), 'h → 4.12·√h km（标准大气 K = 4/3）；h ∈ (0, 9000]', 'repeater_horizon::horizon · fresnel', F.badge('本地计算')],
          [F.mono('地平线坐标'), 'lat / lon 缺失（0 / 0）显示「没有坐标」，不画图', 'repeater_horizon::has_coordinates', F.badge('必须保持')],
          [F.mono('页尾自测'), '/repeater → 操作，A 类题库抽 3 题（可为空）', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), '中继台建设 · 常用频率 · 数字语音组网', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '11 条：4 概念 + 4 数字中继 + 3 网关', 'core::search::pairs / triples', F.badge('外壳能力')],
          [F.mono('多语言'), '界面文案走 t()；4+4+3 条正文经 kt_tracked 挂知识库词典', 'data/i18n/{zh,en,es} · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '查询失败 / 无数据给固定文案；筛选 0 条只有计数；静态三块恒非空', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL；除查询请求与文件下载外不发请求；不落盘', '页面无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('查询台的能力边界：没有分页、排序、收藏、已读、详情抽屉、复制、分享、第二个题库；「示例 6 条」是本板样本，产品页不写死条数。')}
  `, { className: 's9-rpt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 一行副标题 + 4 条概念卡', '页头 + **数据管线卡** + 4 项读数；先知道哪些是远端、哪些是静态'],
    ['交互台位置', '夹在「数字中继」与「互联网网关」之间的小卡片，标题 13px', '独立 **03 查询台**（行动色左轨）：流程 / 查询 / CHIRP / 结果 / 地平线都在一块里'],
    ['流程', '只有国家框与查询按钮；筛选框有结果后才出现且无解释', '**四步流程条**（选国家 → 查询 → 筛选 → 导出 / 地平线），并写明「不可点」'],
    ['CHIRP', '提示 + 两个开关 + 按钮 + 一列小字摘要', '**导出子面板**：开关与按钮同一行，摘要成为 5 行状态块（导出 + 四类跳过）'],
    ['结果表', '8 列，最小宽 720px；390 下要横拖 412px', '桌面 8 列压到不横向滚；**≤900 换条目卡片**，字段一个不少'],
    ['地平线', '卡片内部 793px 高，地图 551px，关闭按钮在标题右', '**独立子块**：左高度与半径（22.6 km），右 236px 地图；单列时地图 200px'],
    ['空 / 错 / 加载', '失败只有一行 EmptyState；加载只换按钮字', '**状态矩阵 + 4 张样本**：加载保留旧结果、失败保留查询条、筛选 0 条给建议文案、高度两类错误'],
    ['两族', '数字中继与互联网网关都是「知识块」', '02 数字中继（协议侧）/ 04 互联网网关（互联网侧）分列；04 用绿色轨'],
    ['概念', '6 条等权双列定义', '4 条带形状：双向转发 / 两段频差 / 亚音闸门 / 回传'],
    ['页头与边界', '无计数、无范围', '计数 `4 · 4 · 3 · 1`、SCOPE、三枚状态标签；页尾三格（自测 / 相关 / 溯源缺席）'],
    ['能力', '1 次查询 + 筛选 + 导出 + 地平线', '**一条不多**：无分页、排序、收藏、详情、重试按钮、第二个请求或 URL 参数'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-rpt-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-repeater-page-redesign.md §1.2、§3.4；本页只改呈现，不改查询、筛选、导出与地平线的任何行为。')}
  `, { className: 's9-rpt-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rpt-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 数据管线 + 读数）→ 01 中继原理 → 02 数字中继与网关 → 03 查询台 → 04 互联网语音网关 → 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note · F.input · F.btn · F.choice · 页内 CSS 形状与 SVG 地图示意'],
          ['差异清单', `本页 = ${concepts.length} 条概念 + ${digital.length} 种数字中继 + 1 台远端查询（6 列结果 + 2 个导出开关 + 地平线）+ ${voip.length} 套互联网网关；无分页 / 排序 / 收藏 / 详情 / 重试。`],
          ['相邻页面', '/repeater-build 中继台建设；/frequencies 常用频率；/dv-network 数字语音组网；/sat-operation 与 /packet 不涉及本页。'],
          ['覆盖路由', '/repeater · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rpt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · REPEATER', 'operating 族 · 静态速查 + 一个远端查询台') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rpt-page">
    ${head}
    ${readout}
    ${basics}
    ${digitalPanel}
    ${desk}
    ${voipPanel}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
