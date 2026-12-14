/* S9 CONSOLE · s9/src/pages/pg_connectors.js · 线材与连接器（/connectors）页面级板
   功能基线：crates/app/src/pages/connectors.rs
   + crates/core/src/connectors.rs::{CONNECTORS, CABLES, SELECTION_TIPS, INSTALL_TIPS, FAULTS}
   + 路由外壳追加的「自测 3 题」（/connectors → 天线）与「相关主题」3 条。
   版面：页头（身份 + 接头剖面 + 四档读法）→ 4 项读数 → 01 接头册
        → 02 电缆册 → 03 工艺台（6 选型 + 5 安装）→ 04 故障台（4 故障 + 1 排查顺序）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   9 种接头、7 种电缆、6 条选型、5 条安装、5 条故障都是 core 的逐字快照；
   阻抗分组、按频率上限排序、上限条、外径条、工艺键与排查顺序只服务扫读，
   原文整句仍在各条里。真实口径与差异见 docs/design/modern/s9-connectors-page-redesign.md。 */

/* crates/core/src/connectors.rs::CONNECTORS（9 条：型号 / 阻抗与频率上限 / 特点逐字照录）。
   group 按阻抗归组；ghz 只从原文的「MHz / GHz」摘出，用于 0.3–18 GHz 对数上限条；
   RCA 是非射频反例，ghz = null，不画上限条。 */
S9.CN_CONNECTORS = [
  {
    no: '01',
    group: 'c50',
    name: 'PL-259 / SO-239（UHF 接头）',
    spec: '50 Ω · 约 300 MHz',
    limit: '约 300 MHz',
    ghz: 0.3,
    couple: '螺纹 · 插头 / 插座',
    text: 'HF 电台最常用的螺纹接头：PL-259 是插头、SO-239 是插座。“UHF 接头”只是历史叫法 —— 它不按恒阻抗设计，VHF 尚可用，UHF 以上损耗与不连续明显。',
  },
  {
    no: '02',
    group: 'c50',
    name: 'BNC',
    spec: '50 Ω（另有 75 Ω 型）· 4 GHz',
    limit: '4 GHz',
    ghz: 4,
    couple: '卡口',
    text: '卡口快速插拔，测试仪器、手台与 SDR 常用；50 Ω 与 75 Ω 两种外形不同，不能互插。',
  },
  {
    no: '03',
    group: 'c50',
    name: 'SMB',
    spec: '50 Ω · 4 GHz',
    limit: '4 GHz',
    ghz: 4,
    couple: '卡扣',
    text: '卡扣式小型接头，多用于设备内部与机柜跳线；不适合室外与大功率。',
  },
  {
    no: '04',
    group: 'c50',
    name: '7/16 DIN',
    spec: '50 Ω · 7.5 GHz',
    limit: '7.5 GHz',
    ghz: 7.5,
    couple: '螺纹',
    text: '大功率基站用接头，防水与互调指标最好；体积大、价格高，业余台少见。',
  },
  {
    no: '05',
    group: 'c50',
    name: 'N 型',
    spec: '50 Ω · 11 GHz',
    limit: '11 GHz',
    ghz: 11,
    couple: '螺纹',
    text: '螺纹连接、可防水、损耗小、功率容量大；室外馈线入口与 UHF 以上的首选，按恒阻抗设计。',
  },
  {
    no: '06',
    group: 'c50',
    name: 'TNC',
    spec: '50 Ω · 11 GHz',
    limit: '11 GHz',
    ghz: 11,
    couple: '螺纹',
    text: 'BNC 的螺纹版本，抗振动、防水较好；车载与室外设备上常见。',
  },
  {
    no: '07',
    group: 'c50',
    name: 'SMA',
    spec: '50 Ω · 18 GHz',
    limit: '18 GHz',
    ghz: 18,
    couple: '螺纹',
    text: '小型螺纹接头，手台、SDR 与跳线常用；插拔寿命只有数百次，别频繁插拔。',
  },
  {
    no: '08',
    group: 'c75',
    name: 'F 型',
    spec: '75 Ω · 约 1 GHz',
    limit: '约 1 GHz',
    ghz: 1,
    couple: '螺纹',
    text: '电视与卫星接收的螺纹接头（有线电视、机顶盒）；不能用在 50 Ω 发射系统上。',
  },
  {
    no: '09',
    group: 'nonrf',
    name: 'RCA / 音视频插头',
    spec: '非射频（音频、视频用）',
    limit: '非射频',
    ghz: null,
    couple: '插拔',
    text: '只传音频与视频，阻抗与屏蔽都不适合射频，不能拿来做天线接头。',
  },
];

/* 三组顺序 = 50 Ω → 75 Ω → 非射频；组内按原文频率上限升序。 */
S9.CN_CONN_GROUPS = [
  {
    key: 'c50',
    name: '50 Ω · 射频接头',
    en: 'RF · 50 Ω',
    tone: 'blue',
    readHead: '频率上限 · 0.3–18 GHz（对数）',
    hint: '组内按上限升序',
  },
  {
    key: 'c75',
    name: '75 Ω · 视频接头',
    en: 'VIDEO · 75 Ω',
    tone: 'gold',
    readHead: '频率上限',
    hint: '不能用于 50 Ω 发射系统',
  },
  {
    key: 'nonrf',
    name: '非射频 · 反例',
    en: 'NOT RF',
    tone: 'red',
    readHead: '频率上限',
    hint: '不画上限条',
  },
];

/* crates/core/src/connectors.rs::CABLES（7 条：型号 / 结构与屏蔽 / 选型建议逐字照录）。
   z 按型号归组（50Ω 同轴 / 75Ω 视频 / 平衡）；od 只取原文写出的「外径约 N mm」；
   tag 只从原文摘词，不补原文没有的屏蔽或柔性描述。 */
S9.CN_CABLES = [
  {
    no: '01',
    group: 'c50',
    name: 'RG-58',
    z: '50 Ω',
    od: 5,
    tag: '单层编织',
    flex: '柔性好',
    structure: '实心聚乙烯介质、单层编织屏蔽，外径约 5 mm，柔性好',
    advice: '损耗偏高；跳线、便携与 10 m 以内的短馈线。',
  },
  {
    no: '02',
    group: 'c50',
    name: 'RG-8X',
    z: '50 Ω',
    od: 6,
    tag: '单层编织',
    flex: '较柔软',
    structure: '泡沫聚乙烯介质、单层编织屏蔽，外径约 6 mm',
    advice: '损耗中等、较柔软；20 m 以内的 HF 馈线常用。',
  },
  {
    no: '03',
    group: 'c50',
    name: 'RG-213',
    z: '50 Ω',
    od: 10,
    tag: '单层编织',
    flex: '较硬',
    structure: '实心聚乙烯介质、单层编织屏蔽，外径约 10 mm，较硬',
    advice: '损耗较低；固定架设的中长距离 HF 馈线。',
  },
  {
    no: '04',
    group: 'c50',
    name: 'RG-174',
    z: '50 Ω',
    od: 2.5,
    tag: '极细同轴',
    flex: '柔性最好',
    structure: '极细同轴，外径约 2.5 mm，柔性最好',
    advice: '损耗最高；只用于设备内部与极短跳线。',
  },
  {
    no: '05',
    group: 'c50',
    name: 'LMR-400',
    z: '50 Ω',
    od: 10,
    tag: '铝箔 + 编织',
    flex: '低损耗',
    structure: '泡沫介质、铝箔加编织双层屏蔽，外径约 10 mm',
    advice: '损耗低、屏蔽好；VHF/UHF 与较长 HF 馈线，注意弯曲半径。',
  },
  {
    no: '06',
    group: 'c75',
    name: 'RG-59 / RG-6（75 Ω）',
    z: '75 Ω',
    od: null,
    tag: '视频同轴',
    flex: '',
    structure: '75 Ω 视频同轴，RG-6 多为铝箔加编织双层屏蔽',
    advice: '接收与卫星中频用；不能与 50 Ω 发射系统混用。',
    readRows: [
      ['阻抗', '75 Ω'],
      ['屏蔽', 'RG-6 多为双层'],
    ],
  },
  {
    no: '07',
    group: 'bal',
    name: '300 Ω 扁馈线 / 450 Ω 梯形线',
    z: '300 / 450 Ω',
    od: null,
    tag: '空气介质',
    flex: '',
    structure: '平衡馈线，介质以空气为主，损耗极低',
    advice: '配巴伦接平衡天线与天调；怕碰触与雨水，需架空固定。',
    readRows: [
      ['阻抗', '300 / 450 Ω'],
      ['介质', '空气为主'],
    ],
  },
];

/* 三组顺序 = 50 Ω 同轴 → 75 Ω 视频 → 平衡馈线。 */
S9.CN_CABLE_GROUPS = [
  {
    key: 'c50',
    name: '50 Ω 同轴',
    en: 'COAX · 50 Ω',
    tone: 'blue',
    readHead: '外径 · 0–10 mm',
    hint: '原文给出外径的 5 条',
  },
  {
    key: 'c75',
    name: '75 Ω 视频',
    en: 'COAX · 75 Ω',
    tone: 'gold',
    readHead: '阻抗 / 屏蔽',
    hint: '不能与 50 Ω 发射系统混用',
  },
  {
    key: 'bal',
    name: '平衡馈线',
    en: 'BALANCED',
    tone: 'green',
    readHead: '阻抗 / 介质',
    hint: '需配巴伦',
  },
];

/* crates/core/src/connectors.rs::SELECTION_TIPS（6 条逐字照录）。
   key / chips 只从原文摘词：key 是每句冒号前的短词，chips 是句内的判据。 */
S9.CN_SELECT = [
  {
    no: '01',
    key: '频率',
    tone: 'blue',
    chips: ['HF · PL-259 / N', 'VHF/UHF · N / BNC / SMA'],
    text: '按频率选：HF 用 PL-259 或 N 型；VHF/UHF 用 N、BNC 或 SMA —— 频率越高越要恒阻抗、屏蔽好的接头。',
  },
  {
    no: '02',
    key: '位置',
    tone: 'gold',
    chips: ['室外 · N + 防水', '手台 / SDR · SMA', '测试台 · BNC'],
    text: '按位置选：室外与馈线入口用 N 型并做防水；手台、SDR 用 SMA；测试台用 BNC。',
  },
  {
    no: '03',
    key: '阻抗',
    tone: 'accent',
    chips: ['50 Ω 系统', '不用 75 Ω 接头'],
    text: '阻抗一致：50 Ω 系统不要用 75 Ω 接头（F 型、75 Ω 的 BNC），否则接头本身就是失配点。',
  },
  {
    no: '04',
    key: '转接',
    tone: 'green',
    chips: ['每级 = 损耗 + 失配', '固定安装换接头'],
    text: '尽量少转接：每加一个转接头就多一处损耗与失配；固定安装直接换成对应接头。',
  },
  {
    no: '05',
    key: '功率 / 尺寸',
    tone: 'blue',
    chips: ['大功率 · N / 7/16 DIN', '小功率 · SMA / SMB'],
    text: '按功率与尺寸选：大功率、粗电缆用 N 型或 7/16 DIN；SMA、SMB 只用于小功率设备端口。',
  },
  {
    no: '06',
    key: '1/4 波长',
    tone: 'gold',
    chips: ['线内波长 = 自由空间 × VF', 'VF 约 0.66–0.91'],
    text: '做 1/4 波长匹配线或相位线时要用线缆内波长（自由空间波长 × 速度因子，约 0.66–0.91）。',
  },
];

/* crates/core/src/connectors.rs::INSTALL_TIPS（5 条逐字照录）。
   key / chips 只从原文摘词，顺序即 core 的「焊接 → 屏蔽 → 防水 → 弯曲 → 复测」。 */
S9.CN_INSTALL = [
  {
    no: '01',
    key: '焊接',
    tone: 'blue',
    chips: ['焊透焊牢', '焊锡不外溢', '对应压接钳'],
    text: '焊接要焊透焊牢、焊锡不外溢，别把芯线与屏蔽烫通；压接要用对应压接钳，避免虚接。',
  },
  {
    no: '02',
    key: '屏蔽',
    tone: 'accent',
    chips: ['360° 环接', '不留猪尾'],
    text: '屏蔽层尽量 360° 环接：用压接箍或夹箍整圈压紧，不要留「猪尾」细线接地 —— 频率越高，细线的电感越大，屏蔽形同虚设。',
  },
  {
    no: '03',
    key: '防水',
    tone: 'green',
    chips: ['自融胶带半重叠', '热缩管', '滴水环'],
    text: '室外接头必须防水：自融胶带半重叠绕包 + 热缩管，接头朝下或做滴水环，防止水从接头端面渗入。',
  },
  {
    no: '04',
    key: '弯曲',
    tone: 'gold',
    chips: ['≥ 5 × 外径', '扎带固定'],
    text: '弯曲半径不小于约 5 倍电缆外径，别在接头根部反复弯折；走线用扎带固定，避免自重拉拽接头。',
  },
  {
    no: '05',
    key: '复测',
    tone: 'blue',
    chips: ['万用表通断 / 不短路', '驻波表 / 天线分析仪'],
    text: '装完用万用表确认中心针与屏蔽不短路、芯线导通；上机前用驻波表或天线分析仪复测。',
  },
];

/* crates/core/src/connectors.rs::FAULTS（5 条逐字照录）。
   前 4 条是故障，第 5 条是排查顺序；read 只从原文摘出表现，不改写。 */
S9.CN_FAULTS = [
  {
    no: '01',
    key: '受潮进水',
    tone: 'red',
    read: '驻波缓慢变差',
    text: '受潮进水：介质损耗变大、导体氧化甚至断路，驻波缓慢变差 —— 室外接头防水是第一要务。',
  },
  {
    no: '02',
    key: '屏蔽破损 / 氧化',
    tone: 'gold',
    read: '驻波突变 + RFI',
    text: '屏蔽破损或编织氧化：驻波突变，还可能干扰电视与音响（RFI）；重点查接头根部与弯折处。',
  },
  {
    no: '03',
    key: '接头松动 / 中心针缩回',
    tone: 'accent',
    read: '打火 + 驻波忽高忽低',
    text: '接头松动、中心针缩回：接触电阻与打火，发射时驻波忽高忽低；重新拧紧或重做接头。',
  },
  {
    no: '04',
    key: '50 Ω 与 75 Ω 混用',
    tone: 'red',
    read: '驻波偏高 + 损耗变大',
    text: '50 Ω 与 75 Ω 混用：驻波偏高、损耗变大；接收尚可，发射前务必核对阻抗。',
  },
  {
    no: '05',
    key: '排查顺序',
    tone: 'green',
    read: '外观 → 万用表 → 复测',
    text: '排查顺序：先看外观（氧化、进水、松动），再用万用表测通断与短路，最后用驻波表或天线分析仪逐段定位。',
  },
];

/* 第 5 条原文拆成四站：外观 → 万用表 → 驻波表 / 分析仪 → 逐段定位。 */
S9.CN_ORDER = [
  { no: '01', name: '外观', sub: '氧化 · 进水 · 松动' },
  { no: '02', name: '万用表', sub: '通断 · 短路' },
  { no: '03', name: '驻波表 / 分析仪', sub: '上机复测' },
  { no: '04', name: '逐段定位', sub: '缩小范围' },
];

/* core::related::RELATED['/connectors'] 的三条目标（顺序即外壳展示顺序）。 */
S9.CN_RELATED = [
  { name: '匹配与馈线', route: '/feedline' },
  { name: '天线架设', route: '/antenna-installation' },
  { name: '测量仪表', route: '/meters' },
];

S9.CN_COUNT = {
  connectors: S9.CN_CONNECTORS.length,
  rf: S9.CN_CONNECTORS.filter(c => c.group !== 'nonrf').length,
  nonrf: S9.CN_CONNECTORS.filter(c => c.group === 'nonrf').length,
  c50: S9.CN_CONNECTORS.filter(c => c.group === 'c50').length,
  c75: S9.CN_CONNECTORS.filter(c => c.group === 'c75').length,
  cables: S9.CN_CABLES.length,
  cable50: S9.CN_CABLES.filter(c => c.group === 'c50').length,
  cable75: S9.CN_CABLES.filter(c => c.group === 'c75').length,
  balanced: S9.CN_CABLES.filter(c => c.group === 'bal').length,
  select: S9.CN_SELECT.length,
  install: S9.CN_INSTALL.length,
  faults: S9.CN_FAULTS.length,
  tips: S9.CN_SELECT.length + S9.CN_INSTALL.length + S9.CN_FAULTS.length,
  groupsC: S9.CN_CONN_GROUPS.length,
  groupsCab: S9.CN_CABLE_GROUPS.length,
  related: S9.CN_RELATED.length,
  quiz: 3,
  segments: S9.CN_CONNECTORS.length * 3 + S9.CN_CABLES.length * 3
    + S9.CN_SELECT.length + S9.CN_INSTALL.length + S9.CN_FAULTS.length,
  search: S9.CN_CONNECTORS.length + S9.CN_CABLES.length
    + S9.CN_SELECT.length + S9.CN_INSTALL.length + S9.CN_FAULTS.length,
};

/* 频率上限条：0.3–18 GHz 对数；只画原文给出的上限，不插值。 */
S9.cnPct = (ghz) => Math.round(
  (Math.log10(ghz) - Math.log10(0.3))
  / (Math.log10(18) - Math.log10(0.3)) * 100,
);

/* 页头接头剖面：只画中心针 / 介质 / 屏蔽 / 外护套 / 防水端面的相对位置。
   尺寸与比例不按实物；两处工艺重点（压接点与防水端面）由 03 的两条原文承担。 */
S9.cnCross = () => `<svg class="s9-cn-xs-svg" viewBox="0 0 340 150" fill="none" aria-hidden="true">
  <rect class="s9-cn-xs-jacket" x="10" y="46" width="196" height="58" rx="7"></rect>
  <rect class="s9-cn-xs-braid" x="18" y="52" width="188" height="9" rx="2"></rect>
  <rect class="s9-cn-xs-braid" x="18" y="89" width="188" height="9" rx="2"></rect>
  <rect class="s9-cn-xs-diel" x="18" y="64" width="200" height="22"></rect>
  <rect class="s9-cn-xs-pin" x="18" y="71" width="286" height="8" rx="4"></rect>
  <rect class="s9-cn-xs-shell" x="198" y="38" width="104" height="74" rx="8"></rect>
  <rect class="s9-cn-xs-nut" x="214" y="38" width="18" height="74"></rect>
  <line class="s9-cn-xs-face" x1="302" y1="30" x2="302" y2="120"></line>
  <circle class="s9-cn-xs-crimp" cx="198" cy="84" r="4"></circle>
</svg>`;

S9.cnCrossLegend = () => `<div class="s9-cn-xs-legend" role="list" aria-label="接头剖面图例">
  <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>中心针</span>
  <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>介质</span>
  <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>屏蔽 / 压接</span>
  <span role="listitem" data-tone="muted"><i aria-hidden="true"></i>外护套</span>
  <span role="listitem" data-tone="accent"><i aria-hidden="true"></i>防水端面</span>
</div>`;

S9.cnStepsMini = () => `<div class="s9-cn-steps-mini" role="list" aria-label="安装五步速览">
  <span class="s9-cn-steps-mini-label s9-mono" aria-hidden="true">INSTALL 5</span>
  ${S9.CN_INSTALL.map(s => `<span role="listitem"><b class="s9-mono">${escText(s.no)}</b>${escText(s.key)}</span>`).join('')}
</div>`;

S9.cnConnRow = (c) => `<li class="s9-cn-conn">
  <div class="s9-cn-conn-main">
    <div class="s9-cn-conn-top">
      <span class="s9-cn-conn-no s9-mono">${escText(c.no)}</span>
      <b class="s9-cn-conn-name s9-mono">${escText(c.name)}</b>
      <span class="s9-cn-conn-couple">${escText(c.couple)}</span>
    </div>
    <div class="s9-cn-conn-spec s9-mono">${escText(c.spec)}</div>
    <p>${escText(c.text)}</p>
  </div>
  <div class="s9-cn-conn-read">
    ${c.ghz === null
      ? `<div class="s9-cn-read-top"><span>频率上限</span><b class="s9-mono">${escText(c.limit)}</b></div>
         <div class="s9-cn-rail s9-cn-rail--off" aria-hidden="true"></div>
         <div class="s9-cn-rail-scale s9-mono" aria-hidden="true"><span>不画上限条</span><span>—</span></div>`
      : `<div class="s9-cn-read-top"><span>频率上限</span><b class="s9-mono">${escText(c.limit)}</b></div>
         <div class="s9-cn-rail" aria-hidden="true"><i style="width:${S9.cnPct(c.ghz)}%"></i></div>
         <div class="s9-cn-rail-scale s9-mono" aria-hidden="true"><span>0.3</span><span>18 GHz</span></div>`}
  </div>
</li>`;

S9.cnConnGroup = (g) => {
  const items = S9.CN_CONNECTORS.filter(c => c.group === g.key);
  return `<div class="s9-cn-group" data-tone="${g.tone}">
    <div class="s9-cn-group-head">
      <span class="s9-cn-group-name">${escText(g.name)}</span>
      <span class="s9-cn-group-en s9-mono">${escText(g.en)}</span>
      <span class="s9-cn-group-count s9-mono">${items.length} 种</span>
    </div>
    <div class="s9-cn-group-hint">${escText(g.hint)}</div>
    <div class="s9-cn-colhead"><span>型号 / 原文规格</span><span>${escText(g.readHead)}</span></div>
    <ol class="s9-cn-conn-list">${items.map(S9.cnConnRow).join('')}</ol>
  </div>`;
};

S9.cnCableRow = (c) => `<li class="s9-cn-cable">
  <div class="s9-cn-cable-main">
    <div class="s9-cn-cable-top">
      <span class="s9-cn-cable-no s9-mono">${escText(c.no)}</span>
      <b class="s9-cn-cable-name s9-mono">${escText(c.name)}</b>
      <span class="s9-cn-cable-z s9-mono">${escText(c.z)}</span>
      <span class="s9-cn-cable-tag">${escText(c.tag)}</span>
      ${c.flex ? `<span class="s9-cn-cable-flex">${escText(c.flex)}</span>` : ''}
    </div>
    <p class="s9-cn-cable-structure">${escText(c.structure)}</p>
    <p class="s9-cn-cable-advice"><span class="s9-mono">选型</span>${escText(c.advice)}</p>
  </div>
  <div class="s9-cn-cable-read">
    ${c.od === null
      ? `<div class="s9-cn-cable-rows">${c.readRows.map(([k, v]) => `<span><i>${escText(k)}</i><b class="s9-mono">${escText(v)}</b></span>`).join('')}</div>`
      : `<div class="s9-cn-read-top"><span>外径</span><b class="s9-mono">约 ${escText(String(c.od))} mm</b></div>
         <div class="s9-cn-rail" aria-hidden="true"><i style="width:${Math.round(c.od / 10 * 100)}%"></i></div>
         <div class="s9-cn-rail-scale s9-mono" aria-hidden="true"><span>0</span><span>10 mm</span></div>`}
  </div>
</li>`;

S9.cnCableGroup = (g) => {
  const items = S9.CN_CABLES.filter(c => c.group === g.key);
  return `<div class="s9-cn-group" data-tone="${g.tone}">
    <div class="s9-cn-group-head">
      <span class="s9-cn-group-name">${escText(g.name)}</span>
      <span class="s9-cn-group-en s9-mono">${escText(g.en)}</span>
      <span class="s9-cn-group-count s9-mono">${items.length} 种</span>
    </div>
    <div class="s9-cn-group-hint">${escText(g.hint)}</div>
    <div class="s9-cn-colhead"><span>型号 / 结构 / 选型</span><span>${escText(g.readHead)}</span></div>
    <ol class="s9-cn-cable-list">${items.map(S9.cnCableRow).join('')}</ol>
  </div>`;
};

S9.cnSelectCard = (s) => `<article class="s9-cn-select" data-tone="${s.tone}">
  <div class="s9-cn-select-top">
    <span class="s9-cn-select-no s9-mono">${escText(s.no)}</span>
    <span class="s9-cn-select-key">${escText(s.key)}</span>
  </div>
  <div class="s9-cn-select-chips">${s.chips.map(c => `<span>${escText(c)}</span>`).join('')}</div>
  <p>${escText(s.text)}</p>
</article>`;

S9.cnStep = (s) => `<li class="s9-cn-step" data-tone="${s.tone}">
  <span class="s9-cn-step-no s9-mono">${escText(s.no)}</span>
  <div class="s9-cn-step-main">
    <div class="s9-cn-step-top">
      <b class="s9-cn-step-key">${escText(s.key)}</b>
      <span class="s9-cn-step-chips">${s.chips.map(c => `<span>${escText(c)}</span>`).join('')}</span>
    </div>
    <p>${escText(s.text)}</p>
  </div>
</li>`;

S9.cnFaultCard = (f) => `<article class="s9-cn-fault" data-tone="${f.tone}">
  <div class="s9-cn-fault-top">
    <span class="s9-cn-fault-no s9-mono">${escText(f.no)}</span>
    <span class="s9-cn-fault-read">${escText(f.read)}</span>
  </div>
  <h4>${escText(f.key)}</h4>
  <p>${escText(f.text)}</p>
</article>`;

S9.cnOrder = () => `<div class="s9-cn-order">
  <div class="s9-cn-order-head">
    <span class="s9-mono">DIAGNOSE ORDER</span>
    <b>排查顺序</b>
  </div>
  <div class="s9-cn-order-track" role="list" aria-label="故障排查顺序">
    ${S9.CN_ORDER.map((n, i) => `${i > 0 ? '<span class="s9-cn-order-link" aria-hidden="true"></span>' : ''}
      <div class="s9-cn-order-node" role="listitem">
        <span class="s9-mono">${escText(n.no)}</span>
        <b>${escText(n.name)}</b>
        <i>${escText(n.sub)}</i>
      </div>`).join('')}
  </div>
  <p>${escText(S9.CN_FAULTS[4].text)}</p>
</div>`;

S9.B.pg_connectors = () => {
  const P = S9.CN_COUNT;
  const contract = S9.routeDataContract('/connectors', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-cn-head" ${S9.attrI(1)}>
    <div class="s9-cn-head-main">
      <span class="s9-cn-kicker s9-mono">EQUIPMENT / CONNECTORS</span>
      <div class="s9-cn-title-row">
        <h2 class="s9-h s9-cn-title">线材与连接器</h2>
        <span class="s9-cn-title-en s9-mono">CABLES &amp; CONNECTORS</span>
        <span class="s9-cn-count s9-mono">${P.connectors} 接头 · ${P.cables} 电缆 · ${P.tips} 条工艺 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-cn-sub">电缆选型 · 射频连接器 · 安装与故障</p>
      <p class="s9-cn-intro">只做静态速查：先按阻抗与频率上限选 9 种接头，再按结构配 7 种电缆，最后照 6 条选型、5 步安装与 5 条故障排查收口。页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加；/feedline 的损耗与速度因子不在本页，/tools#feedline-loss 的计算器也不在本页。</p>
      <div class="s9-cn-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-cn-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>选接头</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>配电缆</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>做工艺</span>
        <span role="listitem" data-tone="red"><b class="s9-mono">04</b>查故障</span>
      </div>
    </div>
    <div class="s9-cn-head-side">
      <div class="s9-cn-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('50 Ω / 75 Ω')}</div>
      <div class="s9-cn-xsection">
        <div class="s9-cn-xs-head"><span>接头剖面 / CROSS-SECTION</span><span class="s9-mono">COAX</span></div>
        <div class="s9-cn-xs-figure">${S9.cnCross()}</div>
        ${S9.cnCrossLegend()}
        <p class="s9-cn-xs-note">示意：同轴接头剖面；中心针、介质、屏蔽与外护套的相对位置，尺寸与比例不按实物；防水端面与压接点是 03 的两处重点。</p>
      </div>
      ${S9.cnStepsMini()}
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-cn-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-cn-readout-cell" data-tone="blue" role="listitem"><b class="s9-mono">${P.connectors}</b><span>种接头</span><i>${P.c50} × 50Ω · ${P.c75} × 75Ω · ${P.nonrf} 非射频</i></div>
    <div class="s9-cn-readout-cell" data-tone="gold" role="listitem"><b class="s9-mono">${P.cables}</b><span>种电缆</span><i>${P.cable50} × 50Ω · ${P.cable75} × 75Ω · ${P.balanced} 平衡</i></div>
    <div class="s9-cn-readout-cell" data-tone="green" role="listitem"><b class="s9-mono">${P.tips}</b><span>条工艺</span><i>${P.select} 选型 · ${P.install} 安装 · ${P.faults} 故障与排查</i></div>
    <div class="s9-cn-readout-cell" data-tone="accent" role="listitem"><b class="s9-mono">${P.related}</b><span>条相关</span><i>外壳追加 · 不复制目标页</i></div>
  </div>`;

  /* ---------- 01 接头册 ---------- */
  const connectors = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cn-conn-h">接头册：9 种，分 3 组</h3>
    <div class="s9-cn-groups">${S9.CN_CONN_GROUPS.map(S9.cnConnGroup).join('')}</div>
    <div class="s9-cn-foot">${F.note('9 种按阻抗分 3 组：50Ω 射频 7、75Ω 视频 1、非射频 1；组内按原文频率上限升序，编号是本板顺序，不是 core 源序号。上限条按 0.3–18 GHz 对数展开，只复述原文写出的上限；RCA 是反例条目，不画上限条。')}</div>
  `, { className: 's9-cn-connectors', attrs: `aria-labelledby="cn-conn-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 接头册 / CONNECTOR ATLAS', `${P.connectors} 种 · ${P.groupsC} 组 · 原文照录`) })}`;

  /* ---------- 02 电缆册 ---------- */
  const cables = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cn-cable-h">电缆册：7 种，分 3 组</h3>
    <div class="s9-cn-groups">${S9.CN_CABLE_GROUPS.map(S9.cnCableGroup).join('')}</div>
    <div class="s9-cn-foot">${F.note('7 种按阻抗分 3 组：50Ω 同轴 5、75Ω 视频 1、平衡 1；50Ω 组由型号归组，原文未逐行写阻抗。右侧外径条只复述原文写出的 5 个外径（5 / 6 / 10 / 2.5 / 10 mm），按 0–10 mm 线性；75Ω 与平衡线原文未给外径，改显屏蔽 / 介质。损耗与速度因子数值在 /feedline，本页不补数。')}</div>
  `, { className: 's9-cn-cables', attrs: `aria-labelledby="cn-cable-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 电缆册 / CABLE REEL', `${P.cables} 种 · ${P.groupsCab} 组 · 原文照录`) })}`;

  /* ---------- 03 工艺台 ---------- */
  const work = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cn-work-h">工艺台：6 条选型 + 5 步安装</h3>
    <div class="s9-cn-subhead"><span class="s9-mono">A · 选型六问 / SELECT</span><span class="s9-mono">${P.select} 条 · 先定频率、位置与阻抗</span></div>
    <div class="s9-cn-select-grid">${S9.CN_SELECT.map(S9.cnSelectCard).join('')}</div>
    <div class="s9-cn-subhead"><span class="s9-mono">B · 安装五步 / INSTALL</span><span class="s9-mono">${P.install} 步 · 从焊接到复测</span></div>
    <ol class="s9-cn-install">${S9.CN_INSTALL.map(S9.cnStep).join('')}</ol>
    <div class="s9-cn-foot">${F.note('选型六问与安装五步都按 core 源顺序；六个键（频率 / 位置 / 阻抗 / 转接 / 功率与尺寸 / 1/4 波长）与五个词（焊接 / 屏蔽 / 防水 / 弯曲 / 复测）只从原文摘出，整句仍逐字保留。屏蔽一步的 360° 环接与防水一步的自融胶带 + 热缩管是原文强调的两处工艺，未新增规范。')}</div>
  `, { className: 's9-cn-work', attrs: `aria-labelledby="cn-work-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 工艺台 / WORKMANSHIP', `${P.select} 条选型 + ${P.install} 步安装 · 原文照录`) })}`;

  /* ---------- 04 故障台 ---------- */
  const faults = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cn-fault-h">故障台：4 条故障 + 1 条排查顺序</h3>
    <div class="s9-cn-fault-grid">${S9.CN_FAULTS.slice(0, 4).map(S9.cnFaultCard).join('')}</div>
    ${S9.cnOrder()}
    <div class="s9-cn-foot">${F.note('4 条故障与 1 条排查顺序按 core 源顺序；症状词（受潮进水 / 屏蔽破损或氧化 / 接头松动、中心针缩回 / 50 Ω 与 75 Ω 混用）与「表现」只从原文摘出。排查顺序的四站（外观 → 万用表 → 驻波表或天线分析仪 → 逐段定位）由第 5 条原文的先后顺序拆出，不是新增流程。')}</div>
  `, { className: 's9-cn-faults', attrs: `aria-labelledby="cn-fault-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('04 故障台 / FAULT DESK', `${P.faults - 1} 故障 + 1 排查顺序 · 原文照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-cn-after-body">
      <div class="s9-cn-after-cell">
        <div class="s9-cn-after-head">
          <span class="s9-cn-after-no s9-mono">01</span>
          <span class="s9-cn-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-cn-after-figure"><span class="s9-cn-after-num s9-mono">${P.quiz}</span><span class="s9-cn-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /connectors → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-cn-after-cell">
        <div class="s9-cn-after-head">
          <span class="s9-cn-after-no s9-mono">02</span>
          <span class="s9-cn-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-cn-after-figure"><span class="s9-cn-after-num s9-mono">${P.related}</span><span class="s9-cn-after-unit s9-mono">条</span></div>
        <h3>相关主题</h3>
        <div class="s9-cn-topics">${S9.CN_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-cn-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-cn-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-cn-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-cn-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-cn-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-cn-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 340px 接头剖面 + 五步速览；读数 4 格；01 三组行（右侧 236px 上限条）；02 三组行（右侧 236px 外径条）；03 选型 2 × 3 + 安装五行；04 故障 2 × 2 + 排查顺序四站；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，剖面整宽（≤ 460px）；读数 2 × 2；01 / 02 行右侧 200px；03 选型 2 列（≤ 900 单列）；04 故障 2 列；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '剖面整宽；读数 2 × 2；01 / 02 单列、上限条与外径条整宽；03 单列；04 单列，排查顺序纵排；页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题 3 条由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-cn-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-cn-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-cn-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('接头'), `${P.connectors} 种：型号 / 阻抗与频率上限 / 特点与用途`, 'ham_web_core::connectors::CONNECTORS', F.badge('静态数据', 'accent')],
          [F.mono('电缆'), `${P.cables} 种：型号 / 结构与屏蔽 / 选型建议`, 'ham_web_core::connectors::CABLES', F.badge('静态数据', 'accent')],
          [F.mono('选型要点'), `${P.select} 条：频率 / 位置 / 阻抗 / 转接 / 功率 / 1/4 波长`, 'ham_web_core::connectors::SELECTION_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('安装要点'), `${P.install} 条：焊接 / 屏蔽 / 防水 / 弯曲 / 复测`, 'ham_web_core::connectors::INSTALL_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('故障要点'), `${P.faults} 条：受潮 / 屏蔽 / 松动 / 混用 / 排查顺序`, 'ham_web_core::connectors::FAULTS', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${P.connectors} 接头 · ${P.cables} 电缆 · ${P.tips} 条工艺 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('阻抗分组'), `${P.groupsC} 组：50Ω ${P.c50} / 75Ω ${P.c75} / 非射频 ${P.nonrf}；${P.groupsCab} 组：50Ω ${P.cable50} / 75Ω ${P.cable75} / 平衡 ${P.balanced}`, '设计板派生 · 只按原文阻抗归组', F.badge('派生')],
          [F.mono('频率上限'), `${P.rf} 条射频：约 0.3 / 1 / 4 / 4 / 7.5 / 11 / 11 / 18 GHz；RCA 不画`, 'CONNECTORS 原文 + 0.3–18 GHz 对数条', F.badge('原文摘录')],
          [F.mono('外径读数'), '5 条 50Ω 同轴：5 / 6 / 10 / 2.5 / 10 mm', 'CABLES 原文说明里的数字 · 0–10 mm 线性', F.badge('原文摘录')],
          [F.mono('工艺键'), '6 选型键 + 5 安装词 + 4 症状 + 4 排查站', '设计板派生 · 只从原文摘词', F.badge('派生')],
          [F.mono('页尾自测'), '/connectors → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：匹配与馈线 · 天线架设 · 测量仪表`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条知识条目 + 页面入口`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段正文经 kt_tracked 挂知识库词典（en / es；型号与单位串不译）；页头标题 / 副标题与五段区块标题都走 t()；本板英文小标只是设计标注`, 'data/knowledge-i18n/{en,es}/connectors.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（connector_and_cable_data_populated / every_connector_states_its_impedance / waterproofing_is_covered 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '损耗 / 速度因子 / 线内波长属于 /feedline 与 /tools#feedline-loss；本页只讲结构、选型与工艺', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`接头剖面、阻抗分组、按上限排序、上限条、外径条、工艺键与排查顺序都是版式层：core 只有 ${P.connectors} 种接头 + ${P.cables} 种电缆 + ${P.tips} 条要点（${P.segments} 段原文）；派生层不改写任何读数。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（CONNECTOR ATLAS / CABLE REEL / WORKMANSHIP / FAULT DESK）是设计标注，不是产品译文。')}
  `, { className: 's9-cn-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-cn-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 接头剖面 + 四档读法）→ 4 项读数 → 01 接头册 → 02 电缆册 → 03 工艺台 → 04 故障台 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.connectors} 种接头 + ${P.cables} 种电缆 + ${P.tips} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 计算 / 存储。`],
          ['相邻页面', '/feedline 天线匹配与馈线（损耗与速度因子）；/balun 巴伦与不平衡变压器；/antenna-installation 天线架设；/meters 测量仪表；/tools#feedline-loss 是工具页的损耗计算器。'],
          ['覆盖路由', '/connectors · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-cn-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-cn-page">
    ${head}
    ${readout}
    ${connectors}
    ${cables}
    ${work}
    ${faults}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
