/* S9 CONSOLE · s9/src/pages/pg_aprs.js · APRS（/aprs）页面级板
   功能基线：crates/app/src/pages/aprs.rs
   + crates/core/src/aprs.rs::{APRS_CONCEPTS, APRS_FREQS, APRS_USES}
   + 路由外壳追加的「自测 3 题」（/aprs → 调制）与「相关主题」。
   版面：页头（台站链）→ 报告链（APRS 导语 + 定位 / 信标 / 数字中继 / IGate）
        → 频率台（144.3–145.2 MHz 频率尺 + 4 组区域）/ 用法台（4 种用法）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   5 条概念、5 条频率与 4 条用途都是 crates/core 的逐字快照。
   报告链、同频分组、频率尺、用法国标只是呈现派生：原文整句仍在各卡与各行里。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块有真实数据，只标位置。
   真实口径与差异见 docs/design/modern/s9-aprs-page-redesign.md。 */

/* crates/core/src/aprs.rs::APRS_CONCEPTS（5 条，字段逐字照录）。
   APRS 作面板导语；其余四条按「采集 → 发射 → 转发 → 汇入」重排为链路节点。 */
S9.APR_SYSTEM = {
  name: 'APRS',
  latin: 'AUTOMATIC PACKET REPORTING SYSTEM',
  role: '系统',
  text: 'Automatic Packet Reporting System，用分组无线电自动广播位置、气象、短消息等信息。',
};

S9.APR_CHAIN = [
  {
    key: '定位',
    role: '采集',
    en: 'GPS / POSITION',
    tone: 'blue',
    handoff: 'GPS 坐标 → AX.25 分组 → VHF',
    text: '通过 GPS 获取坐标，用 AX.25 分组经 VHF 发射，由数字中继（digipeater）转发。',
  },
  {
    key: '信标',
    role: '发射',
    en: 'BEACON',
    tone: 'accent',
    handoff: '按设定周期自动发送',
    text: '台站按设定周期自动发送位置或状态分组。',
  },
  {
    key: '数字中继',
    role: '转发',
    en: 'DIGIPEATER',
    tone: 'gold',
    handoff: '接收并转发 · 扩大覆盖范围',
    text: 'digipeater，接收并转发 APRS 分组，扩大覆盖范围。',
  },
  {
    key: 'IGate',
    role: '汇入',
    en: 'INTERNET GATEWAY',
    tone: 'green',
    handoff: '互联网 · 全球跟踪',
    text: '互联网网关，把收到的 APRS 分组转发到互联网，实现全球跟踪。',
  },
];

/* 频率尺：144.300–145.200 MHz 等比；刻度每 0.1 MHz，主标签 144.3 / 144.6 / 144.9 / 145.2。 */
S9.APR_FREQ_MIN = 144.3;
S9.APR_FREQ_MAX = 145.2;
S9.aprFreqPos = (mhz) => ((mhz - S9.APR_FREQ_MIN) / (S9.APR_FREQ_MAX - S9.APR_FREQ_MIN)) * 100;
S9.APR_TICKS = [
  { mhz: 144.3, label: '144.3', major: 1 },
  { mhz: 144.4, label: '', major: 0 },
  { mhz: 144.5, label: '', major: 0 },
  { mhz: 144.6, label: '144.6', major: 1 },
  { mhz: 144.7, label: '', major: 0 },
  { mhz: 144.8, label: '', major: 0 },
  { mhz: 144.9, label: '144.9', major: 1 },
  { mhz: 145.0, label: '', major: 0 },
  { mhz: 145.1, label: '', major: 0 },
  { mhz: 145.2, label: '145.2', major: 1 },
];

/* crates/core/src/aprs.rs::APRS_FREQS（5 条，频率与用途逐字照录）。
   144.640 MHz 在原文出现两次（中国 / 日本），这里合成一个频点、两个区域，不合并文案。
   位置由 S9.aprFreqPos 统一计算，图上与读数不会互相矛盾。 */
S9.APR_FREQS = [
  {
    mhz: '144.390',
    tone: 'blue',
    pos: S9.aprFreqPos(144.39),
    regions: [{ name: '北美 / ITU 二区', text: '北美 / ITU 二区 APRS 标准频率（VHF）。' }],
  },
  {
    mhz: '144.640',
    tone: 'accent',
    pos: S9.aprFreqPos(144.64),
    shared: true,
    regions: [
      { name: '中国', text: '中国 APRS 常用频率。' },
      { name: '日本', text: '日本 APRS 频率（9600 bps）。', tag: '9600 bps' },
    ],
  },
  {
    mhz: '144.800',
    tone: 'green',
    pos: S9.aprFreqPos(144.8),
    regions: [{ name: '欧洲 / ITU 一区', text: '欧洲 / ITU 一区 APRS 标准频率（VHF）。' }],
  },
  {
    mhz: '145.175',
    tone: 'gold',
    pos: S9.aprFreqPos(145.175),
    regions: [{ name: '澳大利亚', text: '澳大利亚 APRS 频率。' }],
  },
];

/* crates/core/src/aprs.rs::APRS_USES（4 条，名称与说明逐字照录）。
   glyph 只是用法形态示意，不是报文格式或符号码。 */
S9.APR_USES = [
  { name: '位置追踪', glyph: 'track', tone: 'accent', text: '车辆、徒步、气球、船舶实时位置显示在地图上。' },
  { name: '气象站', glyph: 'weather', tone: 'blue', text: '自动上传温湿度、气压、风速等数据。' },
  { name: '短消息', glyph: 'message', tone: 'green', text: '台站之间发送文本消息与问候。' },
  { name: '应急定位', glyph: 'emergency', tone: 'gold', text: '灾害中用于人员与物资定位，是应急通信重要手段。' },
];

/* 频率尺刻度与频点共用 S9.aprFreqPos()，不会出现「图上在左、字上在右」。 */
S9.aprTick = (t) => `<i class="s9-apr-tick" data-major="${t.major}" style="left:${S9.aprFreqPos(t.mhz).toFixed(2)}%" aria-hidden="true">${t.label ? `<span>${t.label}</span>` : ''}</i>`;

S9.aprRail = () => {
  const markers = S9.APR_FREQS.map((f) => {
    const label = `<span class="s9-apr-marker-label s9-mono">${f.mhz}</span>`;
    const regionText = f.shared ? '中国·日本' : (f.regions[0].name.startsWith('北美') ? '北美' : f.regions[0].name.startsWith('欧洲') ? '欧洲' : '澳大利亚');
    return `<span class="s9-apr-marker" data-tone="${f.tone}" data-shared="${f.shared ? 1 : 0}" style="left:${f.pos}%">
      <span class="s9-apr-marker-dot" aria-hidden="true"></span>
      ${label}
      <span class="s9-apr-marker-region">${regionText}</span>
    </span>`;
  }).join('');
  return `<div class="s9-apr-rail" role="img" aria-label="频率尺：144.390 MHz 北美与 ITU 二区；144.640 MHz 中国与日本，日本标注 9600 bps；144.800 MHz 欧洲与 ITU 一区；145.175 MHz 澳大利亚。按 144.300 至 145.200 MHz 等比放置，只示意位置。">
    <div class="s9-apr-rail-head">
      <span class="s9-apr-rail-title">频率尺 / FREQUENCY DIAL</span>
      <span class="s9-apr-rail-note s9-mono">144.300–145.200 MHz · 等比</span>
    </div>
    <div class="s9-apr-rail-plot">
      <div class="s9-apr-rail-line" aria-hidden="true">${S9.APR_TICKS.map(S9.aprTick).join('')}</div>
      ${markers}
    </div>
    <p class="s9-apr-rail-foot">同一频点 144.640 MHz 同时登记为中国与日本（日本标注 9600 bps）；频率尺只示意位置，不表示功率、带宽或使用条件。</p>
  </div>`;
};

S9.aprUseGlyph = (kind) => {
  if (kind === 'track') {
    return `<svg class="s9-apr-use-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
      <path class="s9-apr-glyph-line" d="M6 44C20 30 30 30 40 38S62 48 76 26 88 18 92 16"></path>
      <circle class="s9-apr-glyph-dot" cx="6" cy="44" r="3"></circle>
      <circle class="s9-apr-glyph-dot" cx="40" cy="38" r="2.4"></circle>
      <circle class="s9-apr-glyph-dot" cx="76" cy="26" r="2.4"></circle>
      <path class="s9-apr-glyph-pin" d="M90 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM90 20v5"></path>
    </svg>`;
  }
  if (kind === 'weather') {
    return `<svg class="s9-apr-use-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
      <circle class="s9-apr-glyph-line" cx="30" cy="20" r="10"></circle>
      <path class="s9-apr-glyph-line" d="M30 4v5M30 31v5M14 20h5M41 20h5M19 9l3 3M38 28l3 3M41 9l-3 3"></path>
      <path class="s9-apr-glyph-wind" d="M52 34h26a5 5 0 1 0-5-5M52 42h34a4 4 0 1 1-4 4M52 50h18"></path>
    </svg>`;
  }
  if (kind === 'message') {
    return `<svg class="s9-apr-use-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
      <rect class="s9-apr-glyph-line" x="8" y="10" width="62" height="32" rx="4"></rect>
      <path class="s9-apr-glyph-line" d="M20 21h38M20 29h28"></path>
      <path class="s9-apr-glyph-line" d="M60 42l4 8 10-8"></path>
      <circle class="s9-apr-glyph-dot" cx="85" cy="14" r="2"></circle>
      <circle class="s9-apr-glyph-dot" cx="85" cy="22" r="2"></circle>
      <circle class="s9-apr-glyph-dot" cx="85" cy="30" r="2"></circle>
    </svg>`;
  }
  return `<svg class="s9-apr-use-glyph" viewBox="0 0 96 56" fill="none" aria-hidden="true">
    <circle class="s9-apr-glyph-line" cx="48" cy="28" r="20"></circle>
    <circle class="s9-apr-glyph-line" cx="48" cy="28" r="8"></circle>
    <path class="s9-apr-glyph-line" d="M48 4v10M48 42v10M24 28h10M62 28h10"></path>
    <circle class="s9-apr-glyph-dot" cx="48" cy="28" r="2.4"></circle>
  </svg>`;
};

S9.aprUse = (u, i) => `<article class="s9-apr-use" data-tone="${u.tone}">
  <header class="s9-apr-use-head">
    <span class="s9-apr-use-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <h3 class="s9-apr-use-name">${escText(u.name)}</h3>
  </header>
  <div class="s9-apr-use-glyph-box">${S9.aprUseGlyph(u.glyph)}</div>
  <p class="s9-apr-use-text">${escText(u.text)}</p>
</article>`;

S9.B.pg_aprs = () => {
  const system = S9.APR_SYSTEM;
  const chain = S9.APR_CHAIN;
  const freqs = S9.APR_FREQS;
  const uses = S9.APR_USES;
  const regionCount = freqs.reduce((sum, f) => sum + f.regions.length, 0);
  const contract = S9.routeDataContract('/aprs', 'modes');
  const count = `${chain.length + 1} 概念 · ${regionCount} 区域 / ${freqs.length} 频率 · ${uses.length} 用途`;

  const miniRows = [
    { key: 'GPS', label: '定位', tone: 'blue' },
    { key: 'TX', label: '信标', tone: 'accent' },
    { key: 'DIGI', label: '数字中继', tone: 'gold' },
    { key: 'IGATE', label: 'IGate', tone: 'green' },
    { key: 'NET', label: '全球跟踪', tone: 'green' },
  ].map((n) => `<div class="s9-apr-mini-node" data-tone="${n.tone}" role="listitem">
    <span class="s9-apr-mini-dot" aria-hidden="true"></span>
    <span class="s9-apr-mini-key s9-mono">${n.key}</span>
    <div class="s9-apr-mini-body"><b>${n.label}</b></div>
  </div>`).join('');

  const head = `<div class="s9-apr-head" ${S9.attrI(1)}>
    <div class="s9-apr-head-main">
      <span class="s9-apr-kicker s9-mono">MODES / APRS</span>
      <div class="s9-apr-title-row">
        <h2 class="s9-h s9-apr-title">APRS 自动位置报告系统</h2>
        <span class="s9-apr-title-en s9-mono">AUTOMATIC POSITION REPORTING</span>
        <span class="s9-apr-count s9-mono">${count}</span>
      </div>
      <p class="s9-apr-sub">定位追踪 · 气象站 · 短消息</p>
      <p class="s9-apr-scope">只做 APRS 的系统概念、常用频率与主要用途：5 条概念（APRS / 定位 / IGate / 数字中继 / 信标）、5 个区域 / 4 个频点、4 种用法；不展开报文编码、SSID 规划、路径设置或设备配置。页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-apr-head-side">
      <div class="s9-apr-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-apr-mini">
        <div class="s9-apr-mini-head"><span>台站链 / STATION CHAIN</span><span class="s9-mono">05</span></div>
        <div class="s9-apr-mini-list" role="list" aria-label="APRS 台站链：定位、信标、数字中继、IGate、互联网全球跟踪">${miniRows}</div>
        <p class="s9-apr-mini-note">链路按原文拼接，只示意流向；不是每个分组都必经全部节点。</p>
      </div>
    </div>
  </div>`;

  const lead = `<div class="s9-apr-lead">
    <header class="s9-apr-lead-head">
      <span class="s9-apr-lead-no s9-mono" aria-hidden="true">01</span>
      <h3 class="s9-apr-lead-name">${system.name}</h3>
      <span class="s9-apr-lead-role">${system.role}</span>
      <span class="s9-apr-lead-en s9-mono">${system.latin}</span>
    </header>
    <p class="s9-apr-lead-text">${escText(system.text)}</p>
  </div>`;

  const node = (n, i) => `<article class="s9-apr-node" data-tone="${n.tone}">
    <header class="s9-apr-node-head">
      <span class="s9-apr-node-no s9-mono" aria-hidden="true">${pad(i + 2)}</span>
      <span class="s9-apr-node-role">${n.role}</span>
      <span class="s9-apr-node-en s9-mono">${n.en}</span>
    </header>
    <h3 class="s9-apr-node-name">${escText(n.key)}</h3>
    <p class="s9-apr-node-text">${escText(n.text)}</p>
    <span class="s9-apr-node-handoff s9-mono">${escText(n.handoff)}</span>
  </article>`;

  const chainPanel = `${F.panel('', '', `
    ${lead}
    <div class="s9-apr-chain">
      ${chain.map((n, i) => `${node(n, i)}${i < chain.length - 1 ? '<span class="s9-apr-link" aria-hidden="true"><i></i></span>' : ''}`).join('')}
    </div>
    <div class="s9-apr-panel-foot">${F.note('报告链把五条概念按「系统 → 采集 → 发射 → 转发 → 汇入」重排；APRS 作面板导语，其余四条各出现一次。箭头只表示信息流向，不代表每个分组都必须经过数字中继与 IGate；原文整句仍是唯一事实。')}</div>
  `, { className: 's9-apr-chain-panel', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('报告链 / CORE CONCEPTS', `核心概念 · ${chain.length + 1} 条 · APRS 作导语`) })}`;

  const freqCard = (f) => `<article class="s9-apr-freq" data-tone="${f.tone}">
    <header class="s9-apr-freq-head">
      <span class="s9-apr-freq-value s9-mono">${f.mhz}</span>
      <span class="s9-apr-freq-unit s9-mono">MHz</span>
      <span class="s9-apr-freq-count">${f.regions.length} 区域${f.shared ? ' · 共用' : ''}</span>
    </header>
    <div class="s9-apr-freq-rows">${f.regions.map((r) => `<div class="s9-apr-freq-row">
      <div class="s9-apr-freq-region"><span>${escText(r.name)}</span>${r.tag ? `<i class="s9-mono">${r.tag}</i>` : ''}</div>
      <p class="s9-apr-freq-text">${escText(r.text)}</p>
    </div>`).join('')}</div>
  </article>`;

  const freqPanel = `${F.panel('', '', `
    ${S9.aprRail()}
    <div class="s9-apr-freqs">${freqs.map(freqCard).join('')}</div>
    <div class="s9-apr-panel-foot">${F.note('频率、区域与用途逐字照录 core；同频分组、区域名与频率尺位置是呈现派生。144.640 MHz 在 core 出现两次（中国 / 日本），本设计合成一个频点、两个区域，文案不改写；频率尺按 144.300–145.200 MHz 等比，只示意位置。')}</div>
  `, { className: 's9-apr-freq-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('频率台 / COMMON FREQUENCIES', `常用频率 · ${regionCount} 区域 / ${freqs.length} 个频率值`) })}`;

  const usesPanel = `${F.panel('', '', `
    <div class="s9-apr-uses">${uses.map(S9.aprUse).join('')}</div>
    <div class="s9-apr-panel-foot">${F.note('四个图标只表示用法形态（轨迹 / 气象 / 文本 / 应急），不是 APRS 报文格式、符号码或设备界面；4 条说明逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-apr-uses-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('用法台 / MAIN USES', `主要应用 · ${uses.length} 条 · 原文顺序`) })}`;

  const afterPanel = `${F.panel('', '', `
    <div class="s9-apr-after-body">
      <div class="s9-apr-after-cell">
        <span class="s9-apr-after-no s9-mono">01</span>
        <div class="s9-apr-after-main"><h3>自测 3 题</h3><span class="s9-apr-after-state">本地题库 · 可空</span></div>
        <p class="s9-note">按 /aprs → 调制从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-apr-after-cell">
        <span class="s9-apr-after-no s9-mono">02</span>
        <div class="s9-apr-after-main"><h3>相关主题</h3><span class="s9-apr-after-state">3 条</span></div>
        <div class="s9-apr-after-chips"><span>Packet 分组无线电</span><span>常用频率</span><span>中继台与网关</span></div>
      </div>
      <div class="s9-apr-after-cell">
        <span class="s9-apr-after-no s9-mono">03</span>
        <div class="s9-apr-after-main"><h3>站点页脚</h3><span class="s9-apr-after-state">外壳承担</span></div>
        <p class="s9-note">页面未调用 use_no_site_footer，页脚由站点外壳承担；本页没有溯源行，设计板不画页脚。</p>
      </div>
    </div>
    <div class="s9-apr-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置与行为，不复制题目、不画假选项。')}</div>
  `, { className: 's9-apr-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '外壳块 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-apr-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-apr-layout" data-tone="${tone || ''}">
    ${F.tag(label, tone ? { tone } : {})}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-apr-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-apr-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右台站链；报告链 APRS 导语 + 4 节点横排（3 个箭头）；频率尺 + 2×2 频率卡；用法 4 卡同排；页尾 3 格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '台站链移到页头下方；报告链 2×2、箭头收起；频率卡 2 列；用法 2×2；页尾 3 格收窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '全部纵排：报告链 4 节点单列、频率尺保留 4 刻度标签、频率卡 / 用法卡 / 页尾逐张纵排；无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动 + 3 条相关', '自测与相关主题由路由外壳追加；自测候选不足按实际条数，无候选整块不出现；站点页脚由外壳承担。', 'after')}
    </div>
    <div class="s9-apr-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-apr-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-apr-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${chain.length + 1} 条（名称 + 说明）：APRS / 定位 / IGate / 数字中继 / 信标`, 'ham_web_core::aprs::APRS_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('常用频率'), `${regionCount} 区域 / ${freqs.length} 个频率值（频率 + 用途）`, 'ham_web_core::aprs::APRS_FREQS', F.badge('静态数据', 'accent')],
          [F.mono('主要应用'), `${uses.length} 条（名称 + 说明）`, 'ham_web_core::aprs::APRS_USES', F.badge('静态数据', 'accent')],
          [F.mono('报告链'), 'APRS 作导语；定位 / 信标 / 数字中继 / IGate 四个节点', '设计板派生 · 五条概念各出现一次', F.badge('派生')],
          [F.mono('同频分组'), '144.640 MHz 合成一个频点：中国 + 日本（9600 bps）', '设计板派生 · 两条原文各自保留', F.badge('派生')],
          [F.mono('频率尺'), '144.300–145.200 MHz 等比；4 刻度 + 4 个频点', '设计板派生 · 只示意位置', F.badge('示意')],
          [F.mono('用法国标'), '轨迹 / 气象 / 文本 / 应急四种形态', '设计板派生 · 非报文格式或符号码', F.badge('示意')],
          [F.mono('页尾自测'), '/aprs → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'Packet 分组无线电 / 常用频率 / 中继台与网关', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '三组常量全部收录，命中落到 /aprs', 'core::search（外壳能力）', F.badge('外壳')],
          [F.mono('未上页常量'), 'APRS_SSIDS 6 条 / APRS_PROTOCOL 6 条存在于 core，本页不渲染', '不属于本页功能基线 · 本次不扩页', F.badge('不出现')],
          [F.mono('多语言'), '标题 / 副标题走 t()，core 中文原文经 kt_tracked 挂词典', 'aprs.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '三组常量恒非空（aprs_data_populated 断言）；无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-apr-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-apr-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（台站链）→ 报告链（APRS 导语 + 4 节点）→ 频率台（频率尺 + 同频分组）→ 用法台 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${chain.length + 1} 概念 + ${regionCount} 区域 / ${freqs.length} 频率 + ${uses.length} 用途 + 2 个外壳块；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/packet 分组无线电；/frequencies 常用频率；/repeater 中继台与网关；/emcomm 应急通信；/winlink 邮件网关；/modes 数字模式。本页只做 APRS 速查。'],
          ['覆盖路由', '/aprs · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-apr-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-apr-page">
    ${head}
    ${chainPanel}
    ${freqPanel}
    ${usesPanel}
    ${afterPanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
