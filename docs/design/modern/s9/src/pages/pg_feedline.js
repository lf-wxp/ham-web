/* S9 CONSOLE · s9/src/pages/pg_feedline.js · 天线匹配与馈线（/feedline）页面级板
   功能基线：crates/app/src/pages/feedline.rs
   + crates/core/src/feedline.rs::{FEEDLINES, MATCHING, MISMATCH}
   + 路由外壳追加的「自测 3 题」（/feedline → 天线）与「相关主题」4 条。
   版面：页头（身份 + 驻波表 + 三档读法）→ 4 项读数 → 01 馈线册
        → 02 匹配与读数（链路位 + 2 器件 / 1 条件 + 4 读数）→ 03 失配阶梯
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   7 条馈线、7 条匹配概念、5 档失配都是 core 的逐字快照；
   驻波表、分组、损耗条、链路位、读数分类与阶梯读数只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-feedline-page-redesign.md。 */

/* crates/core/src/feedline.rs::FEEDLINES（7 条：名称 / 阻抗 / 说明逐字照录）。
   group / kind / loss / read* 是版式派生：group 由 Z0 归组，kind 只摘说明里的线型词，
   loss 只取说明里写出的 14MHz 数值；未写数值的 75Ω 与梯形线保持原文的「—」/「极低」。 */
S9.FL_LINES = [
  {
    no: '01',
    group: 'coax50',
    name: 'RG-58',
    z0: '50 Ω',
    kind: '细同轴',
    note: '细同轴，损耗较高（14MHz 约 6 dB/100m），适合短距离与便携。',
    readLabel: '14 MHz 损耗',
    readValue: '约 6',
    readUnit: 'dB/100m',
    loss: 6,
  },
  {
    no: '02',
    group: 'coax50',
    name: 'RG-8X',
    z0: '50 Ω',
    kind: '细同轴',
    note: '细同轴，损耗适中（14MHz 约 4 dB/100m），常用。',
    readLabel: '14 MHz 损耗',
    readValue: '约 4',
    readUnit: 'dB/100m',
    loss: 4,
  },
  {
    no: '03',
    group: 'coax50',
    name: 'RG-213',
    z0: '50 Ω',
    kind: '粗同轴',
    note: '粗同轴，损耗低（14MHz 约 3 dB/100m），基地台常用。',
    readLabel: '14 MHz 损耗',
    readValue: '约 3',
    readUnit: 'dB/100m',
    loss: 3,
  },
  {
    no: '04',
    group: 'coax50',
    name: 'RG-174',
    z0: '50 Ω',
    kind: '极细同轴',
    note: '极细同轴，损耗高（14MHz 约 11 dB/100m），仅用于短跳线。',
    readLabel: '14 MHz 损耗',
    readValue: '约 11',
    readUnit: 'dB/100m',
    loss: 11,
  },
  {
    no: '05',
    group: 'coax50',
    name: 'LMR-400',
    z0: '50 Ω',
    kind: '低损耗粗同轴',
    note: '低损耗粗同轴（14MHz 约 2 dB/100m），UHF/高频段表现好。',
    readLabel: '14 MHz 损耗',
    readValue: '约 2',
    readUnit: 'dB/100m',
    loss: 2,
  },
  {
    no: '06',
    group: 'coax75',
    name: '75 Ω 同轴（RG-59 / RG-6）',
    z0: '75 Ω',
    kind: '电视用',
    note: '电视用，业余中用作接收与特殊匹配。速度因子随介质而异：实体聚乙烯 RG-59 约 0.66，泡沫介质的 RG-6 约 0.82。',
    readLabel: '速度因子',
    readValue: '0.66 / 0.82',
    readRows: [
      ['RG-59 · 实体聚乙烯', '0.66'],
      ['RG-6 · 泡沫介质', '0.82'],
    ],
    loss: null,
  },
  {
    no: '07',
    group: 'balanced',
    name: '平行双线 / 梯形线',
    z0: '300/450 Ω',
    kind: '平衡',
    note: '平衡馈线，损耗极低，需配巴伦转换；450Ω 梯形线速度因子约 0.88–0.95。',
    readLabel: '损耗',
    readValue: '极低',
    readRows: [
      ['450Ω 梯形线 · 速度因子', '0.88–0.95'],
    ],
    loss: null,
  },
];

/* 三组顺序 = core 源顺序；不是新数据，只把 50Ω / 75Ω / 平衡线分开。 */
S9.FL_GROUPS = [
  { key: 'coax50', name: '50 Ω 同轴', en: 'COAX · 50 Ω', tone: 'blue', readHead: '14 MHz 参考损耗 · dB/100m' },
  { key: 'coax75', name: '75 Ω 同轴', en: 'COAX · 75 Ω', tone: 'gold', readHead: '速度因子 · VELOCITY FACTOR' },
  { key: 'balanced', name: '平衡馈线', en: 'BALANCED', tone: 'green', readHead: '损耗 / 速度因子' },
];

/* crates/core/src/feedline.rs::MATCHING（7 条逐字照录）。
   group / tag / read / tone 是版式派生：前 3 条是链路里的器件与条件，后 4 条是读失配的四个量；
   顺序仍按 core 源顺序。 */
S9.FL_MATCH = [
  {
    no: '01',
    key: 'balun',
    group: 'device',
    tag: '器件 · 平衡转换',
    term: '巴伦 Balun',
    read: '1:1 / 4:1 / 9:1',
    text: '平衡-不平衡转换器，连接平衡天线（偶极）与不平衡馈线（同轴），兼作阻抗变换（1:1、4:1、9:1）。',
    tone: 'accent',
  },
  {
    no: '02',
    key: 'atu',
    group: 'device',
    tag: '器件 · 阻抗变换',
    term: '天线调谐器',
    read: '不提高辐射效率 · 不减小馈线损耗',
    text: '把天线系统阻抗变换到发射机所需的 50Ω，使末级输出满功率并保护功放；但不提高天线辐射效率，也不减小馈线损耗。',
    tone: 'blue',
  },
  {
    no: '03',
    key: 'match',
    group: 'condition',
    tag: '条件 · 源 / 线 / 负载一致',
    term: '阻抗匹配',
    read: '最大传输功率 · 最小反射',
    text: '源、馈线、负载三者阻抗一致时传输功率最大、反射最小。',
    tone: 'green',
  },
  {
    no: '04',
    key: 'vswr',
    group: 'reading',
    tag: '读数 01',
    term: '驻波比 VSWR',
    read: '1:1',
    keyLabel: '理想',
    text: '反射波与入射波叠加形成的驻波最大值与最小值之比，理想为 1:1。',
    tone: 'blue',
  },
  {
    no: '05',
    key: 'gamma',
    group: 'reading',
    tag: '读数 02',
    term: '反射系数',
    read: '|Γ| = (VSWR−1)/(VSWR+1)',
    keyLabel: '公式',
    text: '反射电压与入射电压之比，|Γ| = (VSWR-1)/(VSWR+1)。',
    tone: 'blue',
  },
  {
    no: '06',
    key: 'convert',
    group: 'reading',
    tag: '读数 03',
    term: 'VSWR ↔ 回波损耗',
    read: 'RL = 20·lg(1/|Γ|)',
    keyLabel: '换算',
    text: '1.5:1 → 14.0 dB；2:1 → 9.5 dB；3:1 → 6.0 dB（RL = 20·lg(1/|Γ|)）。',
    tone: 'blue',
  },
  {
    no: '07',
    key: 'rl',
    group: 'reading',
    tag: '读数 04',
    term: '回波损耗',
    read: '越大越匹配',
    keyLabel: '方向',
    text: '入射功率与反射功率之比的分贝数，越大表示匹配越好。惯例取**正值** RL = −20·lg|Γ| = 20·lg(1/|Γ|)；若仪表给出负值，那是 S11（反射系数 dB）。',
    tone: 'blue',
  },
];

S9.FL_DEVICES = S9.FL_MATCH.filter(m => m.group !== 'reading');
S9.FL_READINGS = S9.FL_MATCH.filter(m => m.group === 'reading');

/* 第 6 条原文里的三组换算（不是新数据）；只拆成可扫读的行。 */
S9.FL_CONVERT = [
  { vswr: '1.5:1', rl: '14.0 dB' },
  { vswr: '2:1', rl: '9.5 dB' },
  { vswr: '3:1', rl: '6.0 dB' },
];

/* 典型链路示意：只标出巴伦与天调在链路中的位置；实际安装顺序随设备而定。 */
S9.FL_CHAIN = [
  { no: '01', name: '发射机', sub: '50 Ω', tone: 'accent' },
  { no: '02', name: '天调', sub: 'ATU', tone: 'blue' },
  { no: '03', name: '馈线', sub: 'FEEDLINE', tone: '' },
  { no: '04', name: '巴伦', sub: 'BALUN', tone: 'green' },
  { no: '05', name: '天线', sub: 'ANTENNA', tone: 'gold' },
];

/* 链路注脚：两段都只摘 MATCHING 第 1、2 条里的原句。 */
S9.FL_CHAIN_NOTES = [
  { label: '天调', text: '把天线系统阻抗变换到发射机所需的 50Ω', tone: 'blue' },
  { label: '巴伦', text: '连接平衡天线与不平衡馈线，兼作阻抗变换', tone: 'green' },
];

/* crates/core/src/feedline.rs::MISMATCH（5 档逐字照录）。
   state / tone / pct / rl / loss 是版式派生：
   pct 与 rl / loss 只摘原文里的数字；1.0 的 0% / 0 dB 与 >3 的 >25% / <6.0 / >1.25
   由「完全匹配」与相邻档位推得，脚注与数据契约都标明。 */
S9.FL_MISMATCH = [
  {
    no: '01',
    vswr: '1.0:1',
    state: '完全匹配',
    tone: 'green',
    pct: '0%',
    bar: 0,
    rl: '—',
    loss: '0 dB',
    text: '完全匹配，功率全部传输。',
  },
  {
    no: '02',
    vswr: '1.5:1',
    state: '可接受',
    tone: 'green',
    pct: '约 4%',
    bar: 4,
    rl: '14.0 dB',
    loss: '0.18 dB',
    text: '反射约 4%，回波损耗 14.0 dB，失配损耗约 0.18 dB，可接受。',
  },
  {
    no: '03',
    vswr: '2.0:1',
    state: '多数电台',
    tone: 'gold',
    pct: '约 11%',
    bar: 11,
    rl: '9.5 dB',
    loss: '0.51 dB',
    text: '反射约 11%，回波损耗 9.5 dB，失配损耗约 0.51 dB，多数电台可正常工作。',
  },
  {
    no: '04',
    vswr: '3.0:1',
    state: '可能降功率',
    tone: 'accent',
    pct: '约 25%',
    bar: 25,
    rl: '6.0 dB',
    loss: '1.25 dB',
    text: '反射约 25%，回波损耗 6.0 dB，失配损耗约 1.25 dB，电台可能自动降功率。',
  },
  {
    no: '05',
    vswr: '> 3:1',
    state: '需检查',
    tone: 'red',
    pct: '> 25%',
    bar: 30,
    rl: '< 6.0 dB',
    loss: '> 1.25 dB',
    text: '反射严重，需检查天线或馈线。现代电台会自动降功率保护，不会立即损毁，但效率低下的馈线损耗会被反复反射放大。',
  },
];

/* core::related::RELATED['/feedline'] 的四条目标（顺序即外壳展示顺序）。 */
S9.FL_RELATED = [
  { name: '天线型式', route: '/antennas' },
  { name: '线材与连接器', route: '/connectors' },
  { name: '天线调试', route: '/antenna-tuning' },
  { name: '测量仪表', route: '/meters' },
];

S9.FL_COUNT = {
  lines: S9.FL_LINES.length,
  groups: S9.FL_GROUPS.length,
  match: S9.FL_MATCH.length,
  devices: S9.FL_DEVICES.length,
  readings: S9.FL_READINGS.length,
  mismatch: S9.FL_MISMATCH.length,
  related: S9.FL_RELATED.length,
  quiz: 3,
  segments: S9.FL_LINES.length * 3 + S9.FL_MATCH.length * 2 + S9.FL_MISMATCH.length * 2,
  search: S9.FL_LINES.length + S9.FL_MATCH.length + S9.FL_MISMATCH.length,
};

/* core 的「**正值**」按强调渲染；其余文本逐字。 */
S9.flText = (s) => escText(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

/* 页头驻波表：横轴按反射系数展开，5 个点位取 03 原文。
   只画档位与百分比，不是仪表读数或测量结果。 */
S9.flGauge = () => `<svg class="s9-fl-gauge-svg" viewBox="0 0 320 150" fill="none" aria-hidden="true">
  <line class="s9-fl-g-zone s9-fl-g-green" x1="28" y1="86" x2="179" y2="86"></line>
  <line class="s9-fl-g-zone s9-fl-g-gold" x1="179" y1="86" x2="255" y2="86"></line>
  <line class="s9-fl-g-zone s9-fl-g-red" x1="255" y1="86" x2="300" y2="86"></line>
  <line class="s9-fl-g-tick" x1="28" y1="78" x2="28" y2="94"></line>
  <line class="s9-fl-g-tick" x1="119" y1="78" x2="119" y2="94"></line>
  <line class="s9-fl-g-tick" x1="179" y1="78" x2="179" y2="94"></line>
  <line class="s9-fl-g-tick" x1="255" y1="78" x2="255" y2="94"></line>
  <circle class="s9-fl-g-dot" data-tone="green" cx="28" cy="86" r="4"></circle>
  <circle class="s9-fl-g-dot" data-tone="green" cx="119" cy="86" r="4"></circle>
  <circle class="s9-fl-g-dot" data-tone="gold" cx="179" cy="86" r="4"></circle>
  <circle class="s9-fl-g-dot" data-tone="accent" cx="255" cy="86" r="4"></circle>
  <path class="s9-fl-g-open" d="M289 82l7 4-7 4"></path>
  <text class="s9-fl-g-v" x="28" y="62" text-anchor="start">1.0</text>
  <text class="s9-fl-g-v" x="119" y="62" text-anchor="middle">1.5</text>
  <text class="s9-fl-g-v" x="179" y="62" text-anchor="middle">2.0</text>
  <text class="s9-fl-g-v" x="255" y="62" text-anchor="middle">3.0</text>
  <text class="s9-fl-g-v" x="300" y="62" text-anchor="end">&gt;3</text>
  <text class="s9-fl-g-p" x="28" y="114" text-anchor="start">0%</text>
  <text class="s9-fl-g-p" x="119" y="114" text-anchor="middle">4%</text>
  <text class="s9-fl-g-p" x="179" y="114" text-anchor="middle">11%</text>
  <text class="s9-fl-g-p" x="255" y="114" text-anchor="middle">25%</text>
  <text class="s9-fl-g-p" x="300" y="114" text-anchor="end">&gt;25%</text>
  <text class="s9-fl-g-axis-label" x="28" y="32" text-anchor="start">VSWR</text>
  <text class="s9-fl-g-axis-label" x="300" y="32" text-anchor="end">反射功率</text>
</svg>`;

S9.flGaugeLite = () => `<div class="s9-fl-gauge-lite" role="list" aria-label="五档驻波比速览">
  <span role="listitem" data-tone="green"><b class="s9-mono">1.0</b><i>完全匹配 · 0%</i></span>
  <span role="listitem" data-tone="green"><b class="s9-mono">1.5</b><i>可接受 · 约 4%</i></span>
  <span role="listitem" data-tone="gold"><b class="s9-mono">2.0</b><i>多数电台 · 约 11%</i></span>
  <span role="listitem" data-tone="accent"><b class="s9-mono">3.0</b><i>可能降功率 · 约 25%</i></span>
  <span role="listitem" data-tone="red"><b class="s9-mono">&gt;3</b><i>需检查 · &gt;25%</i></span>
</div>`;

S9.flLineRead = (l) => {
  if (l.loss !== null) {
    const w = Math.round(l.loss / 12 * 100);
    return `<div class="s9-fl-line-read-top"><span>${escText(l.readLabel)}</span><b class="s9-mono">${escText(l.readValue)} <i>${escText(l.readUnit)}</i></b></div>
      <div class="s9-fl-rail" aria-hidden="true"><i style="width:${w}%"></i></div>
      <div class="s9-fl-rail-scale s9-mono" aria-hidden="true"><span>0</span><span>12</span></div>`;
  }
  const rows = l.readRows.map(([k, v]) => `<span><i>${escText(k)}</i><b class="s9-mono">${escText(v)}</b></span>`).join('');
  return `<div class="s9-fl-line-read-top"><span>${escText(l.readLabel)}</span><b class="s9-mono">${escText(l.readValue)}</b></div>
    <div class="s9-fl-vf">${rows}</div>`;
};

S9.flLineRow = (l, tone) => `<li class="s9-fl-line" data-tone="${tone}">
  <div class="s9-fl-line-main">
    <div class="s9-fl-line-top">
      <span class="s9-fl-line-no s9-mono">${escText(l.no)}</span>
      <b class="s9-fl-line-name s9-mono">${escText(l.name)}</b>
      <span class="s9-fl-line-z s9-mono">${escText(l.z0)}</span>
      <span class="s9-fl-line-kind">${escText(l.kind)}</span>
    </div>
    <p>${S9.flText(l.note)}</p>
  </div>
  <div class="s9-fl-line-read">${S9.flLineRead(l)}</div>
</li>`;

S9.flGroup = (g) => {
  const items = S9.FL_LINES.filter(l => l.group === g.key);
  return `<div class="s9-fl-group" data-tone="${g.tone}">
    <div class="s9-fl-group-head">
      <span class="s9-fl-group-name">${escText(g.name)}</span>
      <span class="s9-fl-group-en s9-mono">${escText(g.en)}</span>
      <span class="s9-fl-group-count s9-mono">${items.length} 条</span>
    </div>
    <div class="s9-fl-colhead"><span>型号 / 阻抗</span><span>${escText(g.readHead)}</span></div>
    <ol class="s9-fl-line-list">${items.map(l => S9.flLineRow(l, g.tone)).join('')}</ol>
  </div>`;
};

S9.flChain = () => `<div class="s9-fl-chain" role="list" aria-label="典型匹配链路示意">
  ${S9.FL_CHAIN.map((n, i) => `${i > 0 ? '<span class="s9-fl-chain-link" aria-hidden="true"></span>' : ''}
    <div class="s9-fl-chain-node"${n.tone ? ` data-tone="${n.tone}"` : ''} role="listitem">
      <span class="s9-fl-chain-no s9-mono">${escText(n.no)}</span>
      <b>${escText(n.name)}</b>
      <i class="s9-mono">${escText(n.sub)}</i>
    </div>`).join('')}
</div>
<div class="s9-fl-chain-notes">
  ${S9.FL_CHAIN_NOTES.map(n => `<span data-tone="${n.tone}"><b>${escText(n.label)}</b>${escText(n.text)}</span>`).join('')}
</div>
<p class="s9-fl-chain-note">示意：典型链路是 发射机 → 天调 → 馈线 → 巴伦 → 天线；实际安装顺序随设备而定，只用来标出 ATU 与巴伦的位置。</p>`;

S9.flDeviceCard = (m) => `<article class="s9-fl-device" data-tone="${m.tone}">
  <div class="s9-fl-device-top">
    <span class="s9-fl-device-no s9-mono">${escText(m.no)}</span>
    <span class="s9-fl-device-tag">${escText(m.tag)}</span>
  </div>
  <h4>${escText(m.term)}</h4>
  <p>${S9.flText(m.text)}</p>
  <div class="s9-fl-card-key"><span>读法</span><b class="s9-mono">${escText(m.read)}</b></div>
</article>`;

S9.flReadCard = (m) => {
  let extra = '';
  if (m.key === 'convert') {
    extra = `<div class="s9-fl-convert">${S9.FL_CONVERT.map(c => `<span><b class="s9-mono">${escText(c.vswr)}</b><i class="s9-mono">${escText(c.rl)}</i></span>`).join('')}</div>`;
  }
  if (m.key === 'rl') {
    extra = `<div class="s9-fl-rl"><b class="s9-mono">RL = −20·lg|Γ| = 20·lg(1/|Γ|)</b><span>正值 = 回波损耗 · 负值 = S11</span></div>`;
  }
  return `<article class="s9-fl-readcard" data-tone="${m.tone}">
    <div class="s9-fl-readcard-top">
      <span class="s9-fl-readcard-tag s9-mono">${escText(m.tag)}</span>
      <span class="s9-fl-readcard-en s9-mono">READING</span>
    </div>
    <h4>${escText(m.term)}</h4>
    <p>${S9.flText(m.text)}</p>
    ${extra}
    <div class="s9-fl-card-key"><span>${escText(m.keyLabel)}</span><b class="s9-mono">${escText(m.read)}</b></div>
  </article>`;
};

S9.flStep = (s) => `<li class="s9-fl-step" data-tone="${s.tone}">
  <span class="s9-fl-step-no s9-mono">${escText(s.no)}</span>
  <div class="s9-fl-step-main">
    <div class="s9-fl-step-top">
      <b class="s9-fl-step-vswr s9-mono">${escText(s.vswr)}</b>
      <span class="s9-fl-step-state">${escText(s.state)}</span>
    </div>
    <p>${S9.flText(s.text)}</p>
  </div>
  <div class="s9-fl-step-refl">
    <div class="s9-fl-step-refl-top"><span>反射功率</span><b class="s9-mono">${escText(s.pct)}</b></div>
    <div class="s9-fl-step-track" aria-hidden="true"><i style="width:${Math.round(s.bar / 30 * 100)}%"></i></div>
  </div>
  <div class="s9-fl-step-read">
    <span><i>回波损耗</i><b class="s9-mono">${escText(s.rl)}</b></span>
    <span><i>失配损耗</i><b class="s9-mono">${escText(s.loss)}</b></span>
  </div>
</li>`;

S9.B.pg_feedline = () => {
  const P = S9.FL_COUNT;
  const contract = S9.routeDataContract('/feedline', 'antennas');
  const n50 = S9.FL_LINES.filter(l => l.group === 'coax50').length;
  const n75 = S9.FL_LINES.filter(l => l.group === 'coax75').length;
  const nBal = S9.FL_LINES.filter(l => l.group === 'balanced').length;
  const nDevice = S9.FL_DEVICES.filter(m => m.group === 'device').length;
  const nCondition = S9.FL_DEVICES.filter(m => m.group === 'condition').length;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-fl-head" ${S9.attrI(1)}>
    <div class="s9-fl-head-main">
      <span class="s9-fl-kicker s9-mono">ANTENNAS / FEEDLINE</span>
      <div class="s9-fl-title-row">
        <h2 class="s9-h s9-fl-title">天线匹配与馈线</h2>
        <span class="s9-fl-title-en s9-mono">MATCHING &amp; FEEDLINE</span>
        <span class="s9-fl-count s9-mono">${P.lines} 馈线 · ${P.match} 概念 · ${P.mismatch} 失配档 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-fl-sub">同轴电缆 · 巴伦 · 天调 · 驻波比</p>
      <p class="s9-fl-intro">只做静态速查：先按 50 Ω / 75 Ω / 平衡线选馈线，再把巴伦与天调放回链路，最后用驻波比、反射系数与回波损耗读失配。页尾「自测 3 题」与「相关主题 4 条」由路由外壳追加；/tools#feedline-loss 的损耗计算器不在本页。</p>
      <div class="s9-fl-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-fl-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>选馈线</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>放器件</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">03</b>读失配</span>
      </div>
    </div>
    <div class="s9-fl-head-side">
      <div class="s9-fl-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('50 Ω / 75 Ω')}</div>
      <div class="s9-fl-gauge">
        <div class="s9-fl-gauge-head"><span>驻波表 / VSWR</span><span class="s9-mono">5 档</span></div>
        <div class="s9-fl-gauge-figure">${S9.flGauge()}</div>
        <div class="s9-fl-gauge-legend" role="list" aria-label="驻波比档位">
          <span role="listitem" data-tone="green"><i aria-hidden="true"></i><b class="s9-mono">1.0</b>完全匹配</span>
          <span role="listitem" data-tone="gold"><i aria-hidden="true"></i><b class="s9-mono">2.0</b>多数电台</span>
          <span role="listitem" data-tone="red"><i aria-hidden="true"></i><b class="s9-mono">&gt;3</b>需检查</span>
        </div>
        <p class="s9-fl-gauge-note">示意：横轴按反射系数展开；5 个点位取 03 失配阶梯，0% / >25% 为端点推得。</p>
      </div>
      ${S9.flGaugeLite()}
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-fl-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-fl-readout-cell" data-tone="blue" role="listitem"><b class="s9-mono">${P.lines}</b><span>条馈线</span><i>${n50} × 50Ω · ${n75} × 75Ω · ${nBal} 平衡</i></div>
    <div class="s9-fl-readout-cell" data-tone="accent" role="listitem"><b class="s9-mono">${P.match}</b><span>条概念</span><i>${nDevice} 器件 · ${nCondition} 条件 · ${P.readings} 读数</i></div>
    <div class="s9-fl-readout-cell" data-tone="gold" role="listitem"><b class="s9-mono">${P.mismatch}</b><span>档失配</span><i>1.0:1 → &gt;3:1</i></div>
    <div class="s9-fl-readout-cell" data-tone="green" role="listitem"><b class="s9-mono">${P.related}</b><span>条相关</span><i>外壳追加 · 不复制目标页</i></div>
  </div>`;

  /* ---------- 01 馈线册 ---------- */
  const lines = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="fl-lines-h">馈线册：7 条，分 3 组</h3>
    <div class="s9-fl-groups">${S9.FL_GROUPS.map(S9.flGroup).join('')}</div>
    <div class="s9-fl-lines-foot">${F.note('7 条按 core 源顺序，分 3 组：50Ω 同轴 5、75Ω 同轴 1、平衡馈线 1。损耗条只复述原文给出的 14MHz 数值（6 / 4 / 3 / 11 / 2 dB/100m），条长按 0–12 线性；75Ω 与梯形线原文未给 14MHz 损耗：75Ω 行显速度因子，梯形线行显「极低」+ 速度因子；不由 FEEDLINE_SPECS 补数。')}</div>
  `, { className: 's9-fl-lines', attrs: `aria-labelledby="fl-lines-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 馈线册 / FEEDLINE ATLAS', `${P.lines} 条 · ${P.groups} 组 · 原文照录`) })}`;

  /* ---------- 02 匹配与读数 ---------- */
  const match = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="fl-match-h">匹配与读数：7 条</h3>
    <div class="s9-fl-match-top">${S9.flChain()}</div>
    <div class="s9-fl-match-sub"><span class="s9-fl-subhead s9-mono">DEVICE &amp; CONDITION</span><span class="s9-fl-subcount s9-mono">3 条 · 先看链路里的位置</span></div>
    <div class="s9-fl-devices">${S9.FL_DEVICES.map(S9.flDeviceCard).join('')}</div>
    <div class="s9-fl-match-sub"><span class="s9-fl-subhead s9-mono">READINGS</span><span class="s9-fl-subcount s9-mono">4 条 · 再读失配</span></div>
    <div class="s9-fl-readings">${S9.FL_READINGS.map(S9.flReadCard).join('')}</div>
    <div class="s9-fl-match-foot">${F.note('前 3 条是链路里的器件与条件，后 4 条是读失配的四个量；分组只按原文语义，顺序仍按 core。链路位只标 ATU 与巴伦在典型链路中的位置，实际安装顺序随设备而定。四张读数卡里的公式与换算都逐字来自第 4–7 条。')}</div>
  `, { className: 's9-fl-match', attrs: `aria-labelledby="fl-match-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 匹配与读数 / MATCHING', `${P.match} 条 · ${nDevice} 器件 · ${nCondition} 条件 · ${P.readings} 读数 · 原文照录`) })}`;

  /* ---------- 03 失配阶梯 ---------- */
  const ladder = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="fl-ladder-h">失配阶梯：5 档</h3>
    <div class="s9-fl-ladder-legend" role="list" aria-label="失配的三个读数">
      <span role="listitem"><b>反射功率</b><i>条长 · 0–30%</i></span>
      <span role="listitem"><b>回波损耗</b><i>原文 dB 值</i></span>
      <span role="listitem"><b>失配损耗</b><i>原文 dB 值</i></span>
    </div>
    <p class="s9-fl-ladder-note">三个口径并列，不是同一个量；回波损耗与失配损耗不要混读。</p>
    <ol class="s9-fl-ladder">${S9.FL_MISMATCH.map(S9.flStep).join('')}</ol>
    <div class="s9-fl-ladder-foot">${F.note('5 档按 core 源顺序；反射 / 回波损耗 / 失配损耗的数字逐字照录；1.0 档的 0% / 0 dB 与 >3 档的 >25% / <6.0 / >1.25 由「完全匹配」与相邻档位推得，原文未直接给值。状态词「完全匹配 / 可接受 / 多数电台 / 可能降功率 / 需检查」只从原文摘出。')}</div>
  `, { className: 's9-fl-ladder-panel', attrs: `aria-labelledby="fl-ladder-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 失配阶梯 / SWR LADDER', `${P.mismatch} 档 · 1.0:1 → >3:1 · 原文照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-fl-after-body">
      <div class="s9-fl-after-cell">
        <div class="s9-fl-after-head">
          <span class="s9-fl-after-no s9-mono">01</span>
          <span class="s9-fl-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-fl-after-figure"><span class="s9-fl-after-num s9-mono">${P.quiz}</span><span class="s9-fl-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /feedline → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-fl-after-cell">
        <div class="s9-fl-after-head">
          <span class="s9-fl-after-no s9-mono">02</span>
          <span class="s9-fl-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-fl-topics">${S9.FL_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-fl-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-fl-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-fl-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-fl-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-fl-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-fl-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 340px 驻波表；读数 4 格；01 三组行（右侧 236px 读数）；02 五节点链路 + 3 器件卡 + 2 × 2 读数卡；03 四列阶梯；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，驻波表整宽；读数 2 × 2；01 行右侧 200px；02 器件 3 卡（≤900 单列）、读数 2 × 2；03 行改为两列（主文 + 读数）。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '驻波表收成 5 段速览；读数 2 × 2；01 单列、损耗条整宽；02 链路纵排、器件与读数单列；03 单列，反射条整宽。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题 4 条由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-fl-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-fl-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-fl-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('馈线'), `${P.lines} 条：型号 / 特性阻抗 / 说明`, 'ham_web_core::feedline::FEEDLINES', F.badge('静态数据', 'accent')],
          [F.mono('匹配概念'), `${P.match} 条：术语 / 说明`, 'ham_web_core::feedline::MATCHING', F.badge('静态数据', 'accent')],
          [F.mono('失配档'), `${P.mismatch} 档：档位 / 后果`, 'ham_web_core::feedline::MISMATCH', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${P.lines} 馈线 · ${P.match} 概念 · ${P.mismatch} 失配档 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('分组'), `3 组：50Ω 同轴 ${n50} / 75Ω 同轴 ${n75} / 平衡馈线 ${nBal}`, '设计板派生 · 只按 Z0 归组', F.badge('派生')],
          [F.mono('损耗读数'), '5 条 50Ω 同轴：14MHz 约 6 / 4 / 3 / 11 / 2 dB/100m', '原文说明里的数字 · 非 FEEDLINE_SPECS', F.badge('原文摘录')],
          [F.mono('速度因子'), '75Ω：0.66 / 0.82；梯形线：0.88–0.95', 'FEEDLINES 第 6、7 条原文', F.badge('原文摘录')],
          [F.mono('匹配分类'), `${nDevice} 器件 · ${nCondition} 条件 · ${P.readings} 读数`, '设计板派生 · 只按原文语义分组', F.badge('派生')],
          [F.mono('链路位'), '发射机 → 天调 → 馈线 → 巴伦 → 天线', '设计板绘制 · 只标 ATU / 巴伦位置', F.badge('示意样本')],
          [F.mono('失配阶梯读数'), '反射 % / 回波损耗 / 失配损耗；1.0 与 >3 端点为推得值', 'MISMATCH 原文 + 端点派生', F.badge('派生')],
          [F.mono('页尾自测'), '/feedline → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：天线型式 · 线材与连接器 · 天线调试 · 测量仪表`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段正文经 kt_tracked 挂知识库词典（en / es；公式与型号不译）；页头标题 / 副标题与三段区块标题都走 t()；本板英文小标只是设计标注`, 'data/knowledge-i18n/{en,es}/feedline.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（feedline_data_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), 'FEEDLINE_SPECS / feedline_loss_db / wavelength_in_line_m 属于 /tools#feedline-loss', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`驻波表、分组、损耗条、链路位、读数分类与失配阶梯读数都是版式层：core 只有 ${P.lines} 条馈线 + ${P.match} 条概念 + ${P.mismatch} 档失配（${P.segments} 段原文）；派生层不改写任何读数。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。区块标题的英文小标（FEEDLINE ATLAS / MATCHING / SWR LADDER）是设计标注，不是产品译文。')}
  `, { className: 's9-fl-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-fl-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 驻波表）→ 4 项读数 → 01 馈线册 → 02 匹配与读数 → 03 失配阶梯 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.lines} 条馈线 + ${P.match} 条概念 + ${P.mismatch} 档失配；无搜索 / 筛选 / 详情 / 输入 / 判分 / 计算 / 存储。`],
          ['相邻页面', '/antennas 天线型式；/polarization 天线极化；/connectors 线材与连接器；/antenna-tuning 天线调试；/meters 测量仪表；/tools#feedline-loss 是工具页的损耗计算器。'],
          ['覆盖路由', '/feedline · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-fl-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-fl-page">
    ${head}
    ${readout}
    ${lines}
    ${match}
    ${ladder}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
