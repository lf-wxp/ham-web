/* S9 CONSOLE · s9/src/pages/pg_sat_operation.js · 卫星通联操作（/sat-operation）页面级板
   功能基线：crates/app/src/pages/sat_operation.rs
   + crates/core/src/sat_operation.rs::{FM_STEPS（6 条 × 2 字段）, INVERT_RULES（5 条 × 2 字段）,
     DOPPLER_TIPS（4 条）, SAT_ETIQUETTE（4 条）}
   + 页头航前句 3 个界面词条（knowledge.first-go-to / amateur-satellites / to-look-up-pass）
   + 路由外壳：/sat-operation 不在 TOPIC_TOPS、不在 RELATED，页尾 0 块。
   版面：页头（身份 + 过境窗）→ 航前条 → 5 项读数
        → 01 FM 卫星通联步骤（六拍相位条 + 6 张卡）
        → 02 线性转发器 · 边带倒置（镜像条 + 2 模式 + 3 规则）
        → 03 多普勒补偿（方向屏 + 3 站 + 方向）
        → 04 通联格式与礼仪（2×2）
        → 05 页尾（自测 0 / 相关 0 / 溯源 —）
        → 状态 / 版式 / 契约 / 改版 / 族级。

   30 段原文都是 crates/core 的逐字快照；相位、镜像条、多普勒曲线与摘词 chips
   只服务扫读，原文整句仍在每一条里。页面没有输入、判读、筛选、详情、存储或请求。
   真实口径与差异见 docs/design/modern/s9-sat-operation-page-redesign.md。 */

/* crates/core/src/sat_operation.rs::FM_STEPS（6 条，标题含 core 的 1.–6. 序号）。
   phase / phaseEn / keys 是版式派生：序号取自标题前缀，标题正文只保留名称。 */
S9.SO_STEPS = [
  {
    no: '01',
    ord: '1.',
    phase: '进场',
    phaseEn: 'PRE-FLIGHT',
    phaseShort: 'PRE',
    tone: 'time',
    name: '查过境',
    desc: '先在「业余卫星」页查下次过境时间与最大仰角，提前 5 分钟到场准备。',
    keys: ['过境时间', '最大仰角', '提前 5 分钟'],
  },
  {
    no: '02',
    ord: '2.',
    phase: '捕获',
    phaseEn: 'AOS',
    phaseShort: 'AOS',
    tone: 'rx',
    name: '守听下行',
    desc: '把电台调在下行频率守听，确认卫星已过境、转发器有人使用。',
    keys: ['下行频率', '守听', '确认有人使用'],
  },
  {
    no: '03',
    ord: '3.',
    phase: '捕获',
    phaseEn: 'AOS',
    phaseShort: 'AOS',
    tone: 'rx',
    name: '设上行亚音',
    desc: 'FM 卫星上行需亚音：多数 67.0 Hz；SO-50 需先发 74.4 Hz 激活、再转 67.0 Hz。',
    keys: ['67.0 Hz', 'SO-50', '74.4 Hz'],
  },
  {
    no: '04',
    ord: '4.',
    phase: '通联',
    phaseEn: 'IN PASS',
    phaseShort: 'PASS',
    tone: 'tx',
    name: '报呼号',
    desc: '趁空隙只报自己的呼号（如「BG1ABC」），等待别人点你。',
    keys: ['只报呼号', 'BG1ABC', '等别人点你'],
  },
  {
    no: '05',
    ord: '5.',
    phase: '通联',
    phaseEn: 'IN PASS',
    phaseShort: 'PASS',
    tone: 'tx',
    name: '交换报告',
    desc: '报信号报告（59）与 Maidenhead 网格坐标，确认对方收到。',
    keys: ['59', 'Maidenhead', '确认收到'],
  },
  {
    no: '06',
    ord: '6.',
    phase: '收尾',
    phaseEn: 'LOS',
    phaseShort: 'LOS',
    tone: 'ok',
    name: '结束让台',
    desc: '通联务必简短，结束报 73 并让出信道给其他人。',
    keys: ['简短', '73', '让出信道'],
  },
];

/* crates/core/src/sat_operation.rs::INVERT_RULES（5 条，术语 / 说明逐字照录）。
   group 只决定版式位置：前两条是模式，后三条是同一条铁律的三个面。 */
S9.SO_INVERT = [
  {
    no: '01',
    group: 'mode',
    tag: 'V/u',
    tone: 'tx',
    term: '模式 V/u',
    desc: '上行 VHF、下行 UHF（如 FO-29）：上行 USB、下行 LSB。',
    up: 'VHF',
    down: 'UHF',
    keys: ['VHF · 上行', 'UHF · 下行', 'FO-29'],
  },
  {
    no: '02',
    group: 'mode',
    tag: 'U/v',
    tone: 'tx',
    term: '模式 U/v',
    desc: '上行 UHF、下行 VHF（如 AO-73）：上行 USB、下行 LSB。',
    up: 'UHF',
    down: 'VHF',
    keys: ['UHF · 上行', 'VHF · 下行', 'AO-73'],
  },
  {
    no: '03',
    group: 'rule',
    glyph: 'sideband',
    tone: 'mirror',
    term: '边带倒置',
    desc: '线性转发器固定「上行 USB → 下行 LSB」，收发边带相反；记不住就用 CW 最省心。',
    keys: ['USB → LSB', '收发边带相反', 'CW 最省心'],
  },
  {
    no: '04',
    group: 'rule',
    glyph: 'frequency',
    tone: 'mirror',
    term: '频率倒置',
    desc: '倒置转发器：上行频率高的一端对应下行频率低的一端，调谐方向相反。',
    keys: ['高 ↔ 低', '调谐方向相反'],
  },
  {
    no: '05',
    group: 'rule',
    glyph: 'loop',
    tone: 'mirror',
    term: '透明管道',
    desc: '线性转发器是透明转发，你的上行会立刻从下行转发出来，能听到自己。',
    keys: ['透明转发', '听到自己'],
  },
];

/* crates/core/src/sat_operation.rs::DOPPLER_TIPS（4 条逐字照录）。
   station / dir / keys 是版式派生：AOS / TCA / LOS 与 +3～5 kHz 均取自原文。 */
S9.SO_DOPPLER = [
  {
    no: '01',
    station: 'AOS',
    dir: '↑',
    tone: 'tx',
    title: '接近 · 偏高',
    desc: '过境接近（AOS）时卫星靠近，接收到的下行频率偏高，需把接收频率向上微调（约 +3～5 kHz）。',
    keys: ['下行偏高', '向上微调', '+3～5 kHz'],
  },
  {
    no: '02',
    station: 'TCA',
    dir: '0',
    tone: 'time',
    title: '最高点 · 归零',
    desc: '过境最高点（TCA）多普勒归零，使用标称频率。',
    keys: ['归零', '标称频率'],
  },
  {
    no: '03',
    station: 'LOS',
    dir: '↓',
    tone: 'rx',
    title: '远离 · 偏低',
    desc: '过境远离（LOS）时卫星远离，接收到的下行频率偏低，需把接收频率向下微调。',
    keys: ['下行偏低', '向下微调'],
  },
  {
    no: '04',
    station: 'BOTH',
    dir: '⇄',
    tone: 'mirror',
    title: '上行 ⇄ 下行 · 方向相反',
    desc: '补偿方向对上行与下行相反：跟踪下行时按上述方向调整，若固定下行于标称（调上行）则方向相反；FM 卫星只需 ±3～5 kHz，线性转发器需全程跟踪上下行。',
    keys: ['FM ±3～5 kHz', '线性全程跟踪', '方向相反'],
  },
];

/* crates/core/src/sat_operation.rs::SAT_ETIQUETTE（4 条逐字照录）。
   标题 / 字形 / keys 只从原句摘词，不补新的规则。 */
S9.SO_ETIQUETTE = [
  {
    no: '01',
    tone: 'accent',
    glyph: 'three',
    title: '只报三样',
    en: 'THREE ITEMS',
    desc: '只报呼号、信号报告（59 / 599）与网格坐标，不做长篇闲聊。',
    keys: ['呼号', '59 / 599', '网格坐标'],
  },
  {
    no: '02',
    tone: 'blue',
    glyph: 'priority',
    title: '让弱台先行',
    en: 'PRIORITY',
    desc: '多人抢用同一转发器时，让信号弱、仰角低（即将出窗）的台优先。',
    keys: ['信号弱', '仰角低', '即将出窗'],
  },
  {
    no: '03',
    tone: 'green',
    glyph: 'duplex',
    title: '全双工',
    en: 'FULL DUPLEX',
    desc: '尽量用能同时收发的电台（全双工），否则边发边收会漏听。',
    keys: ['同时收发', '避免漏听'],
  },
  {
    no: '04',
    tone: 'gold',
    glyph: 'yagi',
    title: '指向卫星 · 匹配极化',
    en: 'AIM & POLARITY',
    desc: '手持八木天线指向卫星，线性卫星需旋转天线匹配极化方向。',
    keys: ['八木指向', '旋转天线', '匹配极化'],
  },
];

/* 页尾外壳登记：/sat-operation 既不在 topic_quiz::TOPIC_TOPS，也不在 related::RELATED；
   SatOperationPage 未挂 ProvenanceNote。 */
S9.SO_SHELL = {
  quiz: 0,
  related: 0,
  provenance: false,
  route: '/sat-operation',
};

S9.SO_TEXT = {
  kicker: 'SATELLITE QSO / PASS WINDOW',
  title: '卫星通联操作',
  en: 'SAT OPERATION',
  sub: 'FM 中继与线性转发器的完整 QSO 流程',
  steps: 'FM 卫星通联步骤',
  invert: '线性转发器 · 边带倒置',
  doppler: '多普勒补偿',
  etiquette: '通联格式与礼仪',
  after: '页尾 / AFTER',
  preflight: '先到「业余卫星」页查过境时间与各星上行 / 下行频率，再按本页流程完成通联。',
};

/* 30 段 = 6 × 2 + 5 × 2 + 4 + 4；30 个唯一字符串（标题与说明互不重复）。 */
S9.SO_COUNT = {
  steps: S9.SO_STEPS.length,
  invert: S9.SO_INVERT.length,
  doppler: S9.SO_DOPPLER.length,
  etiquette: S9.SO_ETIQUETTE.length,
  strings: S9.SO_STEPS.length * 2 + S9.SO_INVERT.length * 2 + S9.SO_DOPPLER.length + S9.SO_ETIQUETTE.length,
  unique: new Set([
    ...S9.SO_STEPS.flatMap(s => [s.name, s.desc]),
    ...S9.SO_INVERT.flatMap(r => [r.term, r.desc]),
    ...S9.SO_DOPPLER.map(d => d.desc),
    ...S9.SO_ETIQUETTE.map(e => e.desc),
  ]).size,
  ui: 5,
  quiz: S9.SO_SHELL.quiz,
  related: S9.SO_SHELL.related,
  search: 0,
};

/* ---------- 页头过境窗：AOS → TCA → LOS 弧线 + 地面站 ----------
   只画相位与指向关系；不标时间、仰角、轨道或频点。 */
S9.soPass = () => `<svg class="s9-so-pass-svg" viewBox="0 0 320 164" role="img" aria-label="过境窗示意：卫星从左侧 AOS 升起，经过最高点 TCA，在右侧 LOS 落下；地面站用虚线指向卫星。只画相位，不标时间、仰角或轨道。">
  <g class="s9-so-pass-grid" aria-hidden="true">
    <path d="M16 24H304M16 52H304M16 80H304M16 108H304M16 132H304"></path>
    <path d="M40 16V148M88 16V148M136 16V148M184 16V148M232 16V148M280 16V148"></path>
  </g>
  <path class="s9-so-pass-horizon" d="M16 132H304" aria-hidden="true"></path>
  <path class="s9-so-pass-arc" d="M32 132C90 22 230 22 288 132" aria-hidden="true"></path>
  <path class="s9-so-pass-link" d="M46 128L160 44M160 44L274 128" aria-hidden="true"></path>
  <g class="s9-so-pass-station" aria-hidden="true">
    <path d="M40 132v-9M30 132h20M40 123l-7-7M40 123l7-7"></path>
  </g>
  <g class="s9-so-pass-sat" aria-hidden="true">
    <rect x="154" y="34" width="12" height="10" rx="1"></rect>
    <rect x="140" y="36" width="11" height="6" rx="1"></rect>
    <rect x="169" y="36" width="11" height="6" rx="1"></rect>
  </g>
  <text class="s9-so-pass-lab" x="32" y="152" text-anchor="start">AOS</text>
  <text class="s9-so-pass-lab" x="288" y="152" text-anchor="end">LOS</text>
  <text class="s9-so-pass-lab s9-so-pass-lab--mid" x="160" y="66" text-anchor="middle">TCA</text>
  <text class="s9-so-pass-lab s9-so-pass-lab--sat" x="160" y="28" text-anchor="middle">SAT</text>
</svg>`;

/* ---------- 02 镜像条：上行 USB / 下行 LSB 的边带与频率倒置 ----------
   两条轴都按 LOW → HIGH 画；交叉虚线经过卫星，表示高的一端对应低的一端。
   不标具体频率、卫星编号或调谐读数。 */
S9.soMirror = () => `<svg class="s9-so-mirror-svg" viewBox="0 0 760 210" role="img" aria-label="倒置关系示意：上轴为上行 USB，下轴为下行 LSB，两条轴都从左到右由低到高；交叉虚线经过中间的卫星，表示上行高的一端对应下行低的一端，边带与调谐方向相反。只画关系，不标具体频率。">
  <g class="s9-so-mirror-grid" aria-hidden="true">
    <path d="M40 42H720M40 82H720M40 122H720M40 162H720"></path>
    <path d="M120 26V184M260 26V184M400 26V184M540 26V184M680 26V184"></path>
  </g>
  <path class="s9-so-mirror-axis s9-so-mirror-axis--tx" d="M64 62H696M688 56l8 6-8 6" aria-hidden="true"></path>
  <path class="s9-so-mirror-axis s9-so-mirror-axis--rx" d="M696 150H64M72 144l-8 6 8 6" aria-hidden="true"></path>
  <g class="s9-so-mirror-ticks" aria-hidden="true">
    <path d="M64 56v6M222 56v6M380 56v6M538 56v6M696 56v6"></path>
    <path d="M64 150v6M222 150v6M380 150v6M538 150v6M696 150v6"></path>
  </g>
  <path class="s9-so-mirror-map" d="M650 62L380 92L110 150M110 62L380 118L650 150" aria-hidden="true"></path>
  <g class="s9-so-mirror-sat" aria-hidden="true">
    <rect x="372" y="98" width="16" height="14" rx="1"></rect>
    <rect x="354" y="100" width="14" height="10" rx="1"></rect>
    <rect x="392" y="100" width="14" height="10" rx="1"></rect>
  </g>
  <text class="s9-so-mirror-lab s9-so-mirror-lab--tx" x="64" y="38" text-anchor="start">UPLINK · USB</text>
  <text class="s9-so-mirror-lab s9-so-mirror-lab--rx" x="696" y="190" text-anchor="end">DOWNLINK · LSB</text>
  <text class="s9-so-mirror-end" x="64" y="48" text-anchor="start">LOW</text>
  <text class="s9-so-mirror-end" x="696" y="48" text-anchor="end">HIGH</text>
  <text class="s9-so-mirror-end" x="64" y="178" text-anchor="start">LOW</text>
  <text class="s9-so-mirror-end" x="696" y="178" text-anchor="end">HIGH</text>
  <text class="s9-so-mirror-mid" x="380" y="82" text-anchor="middle">HIGH ↔ LOW</text>
  <text class="s9-so-mirror-mid" x="380" y="146" text-anchor="middle">INVERT</text>
</svg>`;

/* ---------- 03 多普勒方向屏：偏高 → 归零 → 偏低 ----------
   曲线只画方向；刻度不表示真实 Hz，±3～5 kHz 是原文给出的 FM 补偿范围。 */
S9.soDoppler = () => `<svg class="s9-so-dop-svg" viewBox="0 0 420 250" role="img" aria-label="多普勒方向示意：AOS 偏高，TCA 归零，LOS 偏低。曲线只画方向，不表示真实 Hz 数值；FM 的 ±3～5 kHz 是原文给出的补偿范围。">
  <g class="s9-so-dop-grid" aria-hidden="true">
    <path d="M30 40H400M30 80H400M30 120H400M30 160H400M30 200H400"></path>
    <path d="M30 40V200M92 40V200M154 40V200M216 40V200M278 40V200M340 40V200M400 40V200"></path>
  </g>
  <path class="s9-so-dop-zero" d="M30 120H400" aria-hidden="true"></path>
  <path class="s9-so-dop-axis" d="M30 40V200M30 200H400" aria-hidden="true"></path>
  <path class="s9-so-dop-curve" d="M30 56C92 72 130 94 180 112C230 130 292 150 400 178" aria-hidden="true"></path>
  <g class="s9-so-dop-marks" aria-hidden="true">
    <circle cx="30" cy="56" r="3.5"></circle>
    <circle cx="215" cy="120" r="3.5"></circle>
    <circle cx="400" cy="178" r="3.5"></circle>
  </g>
  <g class="s9-so-dop-guides" aria-hidden="true">
    <path d="M30 56V200M215 120V200M400 178V200"></path>
  </g>
  <path class="s9-so-dop-arrow" d="M40 64l-4 10h8zM390 170l-4-10h8z" aria-hidden="true"></path>
  <text class="s9-so-dop-lab" x="30" y="34" text-anchor="start">+</text>
  <text class="s9-so-dop-lab" x="215" y="110" text-anchor="middle">0</text>
  <text class="s9-so-dop-lab" x="400" y="194" text-anchor="end">−</text>
  <text class="s9-so-dop-station" x="30" y="222" text-anchor="start">AOS</text>
  <text class="s9-so-dop-station" x="215" y="222" text-anchor="middle">TCA</text>
  <text class="s9-so-dop-station" x="400" y="222" text-anchor="end">LOS</text>
  <text class="s9-so-dop-note" x="30" y="240" text-anchor="start">偏高 · 向上微调</text>
  <text class="s9-so-dop-note" x="215" y="240" text-anchor="middle">归零 · 标称</text>
  <text class="s9-so-dop-note" x="400" y="240" text-anchor="end">偏低 · 向下微调</text>
</svg>`;

/* ---------- 04 礼仪字形：三样 / 让台 / 双工 / 八木 ---------- */
S9.soGlyph = (kind) => {
  const open = '<svg class="s9-so-eti-glyph" viewBox="0 0 44 40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    three: '<path d="M8 10h28M8 20h28M8 30h18"></path><circle cx="36" cy="30" r="2"></circle>',
    priority: '<path d="M8 32V12M8 32h28"></path><path d="M14 26l7-7 5 4 9-11"></path><path d="M30 12h5v5"></path>',
    duplex: '<path d="M10 16h20M26 11l5 5-5 5"></path><path d="M34 24H14M18 19l-5 5 5 5"></path>',
    yagi: '<path d="M22 6v26M15 10h14M12 16h20M16 22h12"></path><path d="M22 32l-5 4M22 32l5 4"></path><path d="M34 9a6 6 0 0 1 0 8"></path>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 02 规则字形：边带 / 频率 / 透明 ---------- */
S9.soRuleGlyph = (kind) => {
  const open = '<svg class="s9-so-rule-glyph" viewBox="0 0 44 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    sideband: '<path d="M22 4v32" stroke-dasharray="2 3"></path><rect x="6" y="10" width="12" height="8"></rect><rect x="26" y="22" width="12" height="8"></rect><path d="M18 14h4M22 26h4"></path>',
    frequency: '<path d="M8 12h28M8 28h28" stroke-dasharray="2 3"></path><path d="M10 10l24 18"></path><path d="M30 26l4 2-2 4"></path>',
    loop: '<path d="M12 20a10 10 0 0 1 20 0v4"></path><path d="M32 20v4l-3-3M12 20v4l3-3"></path><rect x="19" y="16" width="6" height="5" rx="1"></rect><path d="M8 30h28"></path>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 渲染辅助 ---------- */
S9.soCh = (text) => `<span class="s9-so-ch">${escText(text)}</span>`;

S9.soStep = (s) => `<article class="s9-so-step" data-tone="${s.tone}" id="so-step-${s.no}" role="listitem">
  <div class="s9-so-step-top">
    <span class="s9-so-step-ord s9-mono">${s.no}</span>
    <span class="s9-so-step-phase s9-mono">${escText(s.phase)} · ${escText(s.phaseShort)}</span>
  </div>
  <h4>${escText(s.name)}</h4>
  <p>${escText(s.desc)}</p>
  <div class="s9-so-keys">${s.keys.map(S9.soCh).join('')}</div>
</article>`;

S9.soMode = (r) => `<article class="s9-so-mode" data-tone="tx" id="so-invert-${r.no}">
  <div class="s9-so-mode-top">
    <span class="s9-so-mode-tag s9-mono">${escText(r.tag)}</span>
    <span class="s9-so-no s9-mono" aria-hidden="true">${r.no}</span>
  </div>
  <h4>${escText(r.term)}</h4>
  <p>${escText(r.desc)}</p>
  <div class="s9-so-bands">
    <span class="s9-so-band" data-side="tx"><b class="s9-mono">${escText(r.up)}</b><i>上行</i><em class="s9-mono">USB</em></span>
    <span class="s9-so-bandswap s9-mono" aria-hidden="true">⇄</span>
    <span class="s9-so-band" data-side="rx"><b class="s9-mono">${escText(r.down)}</b><i>下行</i><em class="s9-mono">LSB</em></span>
  </div>
  <div class="s9-so-keys">${r.keys.map(S9.soCh).join('')}</div>
</article>`;

S9.soRule = (r) => `<article class="s9-so-rule" data-tone="${r.tone}" id="so-invert-${r.no}">
  <div class="s9-so-rule-top">
    <span class="s9-so-rule-no s9-mono">${r.no}</span>
    <span class="s9-so-rule-glyph-wrap">${S9.soRuleGlyph(r.glyph)}</span>
  </div>
  <h4>${escText(r.term)}</h4>
  <p>${escText(r.desc)}</p>
  <div class="s9-so-keys">${r.keys.map(S9.soCh).join('')}</div>
</article>`;

S9.soDop = (d) => `<article class="s9-so-dop" data-tone="${d.tone}" id="so-doppler-${d.no}">
  <div class="s9-so-dop-top">
    <span class="s9-so-dop-station-tag s9-mono">${escText(d.station)}</span>
    <span class="s9-so-dop-dir s9-mono" aria-hidden="true">${escText(d.dir)}</span>
    <span class="s9-so-no s9-mono">${d.no}</span>
  </div>
  <h4>${escText(d.title)}</h4>
  <p>${escText(d.desc)}</p>
  <div class="s9-so-keys">${d.keys.map(S9.soCh).join('')}</div>
</article>`;

S9.soEti = (e) => `<article class="s9-so-eti" data-tone="${e.tone}" id="so-eti-${e.no}">
  <div class="s9-so-eti-top">
    <span class="s9-so-eti-no s9-mono">${e.no}</span>
    <span class="s9-so-eti-en s9-mono">${escText(e.en)}</span>
    <span class="s9-so-eti-glyph-wrap">${S9.soGlyph(e.glyph)}</span>
  </div>
  <h4>${escText(e.title)}</h4>
  <p>${escText(e.desc)}</p>
  <div class="s9-so-keys">${e.keys.map(S9.soCh).join('')}</div>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_sat_operation = () => {
  const C = S9.SO_COUNT;
  const contract = S9.routeDataContract('/sat-operation', 'operating');

  /* ---------- 页头 ---------- */
  const pass = `<div class="s9-so-pass">
    <div class="s9-so-pass-head"><span>过境窗 / PASS</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
    <div class="s9-so-pass-body">${S9.soPass()}</div>
    <div class="s9-so-pass-phases" role="list" aria-label="6 拍在过境窗中的相位">
      <span role="listitem" data-tone="time"><b class="s9-mono">01</b><i>进场</i><em class="s9-mono">PRE</em></span>
      <span role="listitem" data-tone="rx"><b class="s9-mono">02–03</b><i>捕获</i><em class="s9-mono">AOS</em></span>
      <span role="listitem" data-tone="tx"><b class="s9-mono">04–05</b><i>通联</i><em class="s9-mono">TCA</em></span>
      <span role="listitem" data-tone="ok"><b class="s9-mono">06</b><i>收尾</i><em class="s9-mono">LOS</em></span>
    </div>
    <p class="s9-so-pass-note">6 拍落位：1 进场 · 2–3 AOS · 4–5 TCA · 6 LOS。只画相位，不标时间、仰角或轨道。</p>
  </div>`;

  const head = `<div class="s9-so-head" ${S9.attrI(1)}>
    <div class="s9-so-head-main">
      <span class="s9-so-kicker s9-mono">${S9.SO_TEXT.kicker}</span>
      <div class="s9-so-title-row">
        <h2 class="s9-h s9-so-title">${S9.SO_TEXT.title}</h2>
        <span class="s9-so-title-en s9-mono">${S9.SO_TEXT.en}</span>
        <span class="s9-so-count s9-mono">${C.steps} 步 · ${C.invert} 条 · ${C.doppler} 条 · ${C.etiquette} 条 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-so-sub">${escText(S9.SO_TEXT.sub)}</p>
      <p class="s9-so-intro">一次过境，六拍完成：进场前查过境，AOS 守听下行并设上行亚音，TCA 报呼号、交换报告，LOS 前报 73 让台。线性转发器另有一条铁律：上行 USB、下行 LSB，边带与调谐方向都相反。</p>
      <div class="s9-so-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-so-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="time"><b class="s9-mono">01</b>进场</span>
        <span role="listitem" data-tone="rx"><b class="s9-mono">02</b>捕获</span>
        <span role="listitem" data-tone="tx"><b class="s9-mono">03</b>通联</span>
        <span role="listitem" data-tone="ok"><b class="s9-mono">04</b>让台</span>
      </div>
      <div class="s9-so-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('LINK · /satellites', { tone: 'accent' })}</div>
      <p class="s9-so-bound"><span class="s9-mono">SCOPE</span>本页只讲一次通联怎么做：过境查询与各星上行 / 下行频率交给 /satellites；本页不预测过境、不读 TLE、不接电台，也不写日志。</p>
    </div>
    <div class="s9-so-head-side">${pass}</div>
  </div>`;

  /* ---------- 航前条：本页唯一外链 ---------- */
  const preflight = `<div class="s9-so-preflight" ${S9.attrI(2)}>
    <span class="s9-so-preflight-label s9-mono" aria-hidden="true">PRE-FLIGHT</span>
    <p class="s9-so-preflight-text">先到<a class="s9-so-preflight-link" href="#/satpass" data-act="go" data-board="satpass">「业余卫星」</a>页查过境时间与各星上行 / 下行频率，再按本页流程完成通联。</p>
    <span class="s9-so-preflight-route s9-mono" aria-hidden="true">/satellites →</span>
  </div>`;

  /* ---------- 5 项读数 ---------- */
  const readoutCell = (value, unit, label, sub, tone) => `<div class="s9-so-readout-cell" data-tone="${tone}" role="listitem">
    <div class="s9-so-readout-value"><b class="s9-mono">${value}</b><span class="s9-mono">${unit}</span></div>
    <span class="s9-so-readout-label">${escText(label)}</span>
    <i>${escText(sub)}</i>
  </div>`;
  const readout = `<div class="s9-so-readout" role="list" aria-label="本页规模读数" ${S9.attrI(3)}>
    ${readoutCell(C.steps, '步', '通联步骤', '进场 / 捕获 / 通联 / 收尾', 'accent')}
    ${readoutCell(C.invert, '条', '倒置规则', 'V/u · U/v · 三种倒置', 'violet')}
    ${readoutCell(C.doppler, '条', '多普勒', 'AOS · TCA · LOS · 方向', 'gold')}
    ${readoutCell(C.etiquette, '条', '通联礼仪', '三样 / 让台 / 双工 / 极化', 'green')}
    ${readoutCell(C.strings, '段', '原文', '12 + 10 + 4 + 4 = 30', 'blue')}
  </div>`;

  /* ---------- 01 六拍 ---------- */
  const steps = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="so-steps-h">FM 卫星通联步骤：六拍在过境窗中的位置</h3>
    <p class="s9-so-intro-p">六拍是一条时间线：01 在进场前完成，02–03 在 AOS 捕获，04–05 在最高点附近交换，06 在 LOS 前让台。相位只表示阅读顺序，不是真实时刻。</p>
    <div class="s9-so-phasebar" role="list" aria-label="六拍相位：进场 / 捕获 / 通联 / 收尾">
      <span role="listitem" data-tone="time"><b class="s9-mono">01</b><i>进场</i><em class="s9-mono">PRE-FLIGHT</em></span>
      <span role="listitem" data-tone="rx"><b class="s9-mono">02–03</b><i>捕获</i><em class="s9-mono">AOS</em></span>
      <span role="listitem" data-tone="tx"><b class="s9-mono">04–05</b><i>通联</i><em class="s9-mono">TCA</em></span>
      <span role="listitem" data-tone="ok"><b class="s9-mono">06</b><i>收尾</i><em class="s9-mono">LOS</em></span>
    </div>
    <div class="s9-so-step-rail" role="list" aria-label="通联六拍：查过境、守听下行、设上行亚音、报呼号、交换报告、结束让台">
      ${S9.SO_STEPS.map(S9.soStep).join('')}
    </div>
    <div class="s9-so-foot">${F.note('6 组标题与说明逐字照录 ham_web_core::sat_operation::FM_STEPS；序号取自 core 标题的 1.–6.，标题正文只保留名称；相位（进场 / 捕获 / 通联 / 收尾）与英文微标签是呈现派生，不表示真实时刻。')}</div>
  `, { className: 's9-so-steps', attrs: `aria-labelledby="so-steps-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(`${S9.SO_TEXT.steps} / QSO SIX BEATS`, `${C.steps} 步 × 2 字段 · 进场 → AOS → 通联 → LOS · 原文照录`) })}`;

  /* ---------- 02 倒置 ---------- */
  const modes = S9.SO_INVERT.filter(r => r.group === 'mode');
  const rules = S9.SO_INVERT.filter(r => r.group === 'rule');
  const invert = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="so-invert-h">线性转发器与边带倒置：从 V/u、U/v 到边带、频率与透明管道</h3>
    <p class="s9-so-intro-p">五条里前两条是模式，后三条是同一条铁律的三个面：边带相反（USB → LSB）、频率镜像（高 ↔ 低）、透明回放（能听到自己）。</p>
    <div class="s9-so-mirror">
      <div class="s9-so-mirror-head"><span>倒置关系 / MIRROR</span><span class="s9-mono">UPLINK USB → DOWNLINK LSB</span></div>
      <div class="s9-so-mirror-body">${S9.soMirror()}</div>
      <div class="s9-so-mirror-legend" role="list" aria-label="倒置关系图例">
        <span role="listitem" data-tone="tx"><i aria-hidden="true"></i>上行 · USB</span>
        <span role="listitem" data-tone="mirror"><i aria-hidden="true"></i>镜像 · 高 ↔ 低</span>
        <span role="listitem" data-tone="rx"><i aria-hidden="true"></i>下行 · LSB</span>
      </div>
      <p class="s9-so-figure-note">只画边带与频率方向的镜像关系；不标具体频率、卫星编号或调谐读数。</p>
    </div>
    <div class="s9-so-mode-grid">${modes.map(S9.soMode).join('')}</div>
    <div class="s9-so-rule-grid">${rules.map(S9.soRule).join('')}</div>
    <div class="s9-so-foot">${F.note('5 组术语与说明逐字照录 ham_web_core::sat_operation::INVERT_RULES；VHF / UHF 与 USB / LSB 只按原文落位；镜像条与三枚字形只画关系，不补频率、卫星编号或调谐读数。')}</div>
  `, { className: 's9-so-invert', attrs: `aria-labelledby="so-invert-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(`${S9.SO_TEXT.invert} / INVERTING TRANSPONDER`, `${C.invert} 条 × 2 字段 · V/u · U/v · 边带 / 频率倒置 · 原文照录`) })}`;

  /* ---------- 03 多普勒 ---------- */
  const doppler = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="so-doppler-h">多普勒补偿：AOS 偏高、TCA 归零、LOS 偏低与上下行方向相反</h3>
    <p class="s9-so-intro-p">多普勒是一条从偏高到偏低的时间曲线：AOS 向上、TCA 归零、LOS 向下；FM 只需 ±3～5 kHz，线性转发器要全程跟踪上下行，而且上行与下行的补偿方向相反。</p>
    <div class="s9-so-dop-body">
      <div class="s9-so-scope">
        <div class="s9-so-scope-head"><span>方向屏 / SHIFT</span><span class="s9-mono">DIRECTION ONLY</span></div>
        <div class="s9-so-scope-body">${S9.soDoppler()}</div>
        <p class="s9-so-figure-note">曲线只画偏高 → 归零 → 偏低的方向；刻度不表示真实 Hz 值，±3～5 kHz 是原文给出的 FM 补偿范围。</p>
      </div>
      <div class="s9-so-dop-list" role="list" aria-label="多普勒补偿四条">${S9.SO_DOPPLER.map(S9.soDop).join('')}</div>
    </div>
    <div class="s9-so-foot">${F.note('4 条逐字照录 ham_web_core::sat_operation::DOPPLER_TIPS；AOS / TCA / LOS、+3～5 kHz 与 ±3～5 kHz 均取自原文；曲线与三站标签只服务扫读。')}</div>
  `, { className: 's9-so-doppler', attrs: `aria-labelledby="so-doppler-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(`${S9.SO_TEXT.doppler} / DOPPLER TRACK`, `${C.doppler} 条 · AOS / TCA / LOS + 方向 · 原文照录`) })}`;

  /* ---------- 04 礼仪 ---------- */
  const etiquette = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="so-eti-h">通联格式与礼仪：只报三样、让弱台先行、全双工、指向卫星并匹配极化</h3>
    <p class="s9-so-intro-p">四条纪律分别管内容、优先级、双工与天线：只报三样、让弱台先行、尽量全双工、八木指向卫星并匹配极化。</p>
    <div class="s9-so-eti-grid" role="list" aria-label="通联格式与礼仪四条">${S9.SO_ETIQUETTE.map(S9.soEti).join('')}</div>
    <div class="s9-so-foot">${F.note('4 条逐字照录 ham_web_core::sat_operation::SAT_ETIQUETTE；标题、英文微标签与 chips 只从原句摘词，不补新的规则、时长或设备型号。')}</div>
  `, { className: 's9-so-etiquette', attrs: `aria-labelledby="so-eti-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead(`${S9.SO_TEXT.etiquette} / OPERATING DISCIPLINE`, `${C.etiquette} 条 · 只报三样 / 让弱台 / 全双工 / 指向极化 · 原文照录`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="so-after-h">页尾：自测 0 题、相关主题 0 条、溯源缺席</h3>
    <div class="s9-so-after-body">
      <div class="s9-so-after-cell">
        <div class="s9-so-after-top"><span class="s9-so-after-no s9-mono" aria-hidden="true">01</span><span class="s9-so-after-flag s9-mono">未登记</span></div>
        <div class="s9-so-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/sat-operation 不在 topic_quiz::TOPIC_TOPS；route 外壳抽不到分类码，页面底部不出现自测块。</p>
      </div>
      <div class="s9-so-after-cell">
        <div class="s9-so-after-top"><span class="s9-so-after-no s9-mono" aria-hidden="true">02</span><span class="s9-so-after-flag s9-mono">未登记</span></div>
        <div class="s9-so-after-figure"><b class="s9-mono">${C.related}</b><span class="s9-mono">条</span></div>
        <h4>相关主题</h4>
        <p class="s9-note">/sat-operation 不在 core::related::RELATED；页面底部不追加「相关主题」块，唯一外链是上方航前条的 /satellites。</p>
      </div>
      <div class="s9-so-after-cell">
        <div class="s9-so-after-top"><span class="s9-so-after-no s9-mono" aria-hidden="true">03</span><span class="s9-so-after-flag s9-mono">未挂载</span></div>
        <div class="s9-so-after-figure"><b class="s9-mono">—</b><span class="s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">SatOperationPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-so-after-foot">${F.note('页尾块由 main_content.rs 追加；本页没有可追加的块。设计板只标位置与原因，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-so-after', attrs: `aria-labelledby="so-after-h" ${S9.attrI(8)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.SO_TEXT.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['6 步', '6 张卡逐字显示；序号与相位分组呈现派生', '单测钉住'],
    ['5 条倒置', '2 张模式卡 + 3 张规则卡；镜像条呈现派生', '单测钉住'],
    ['4 条多普勒', '3 站 + 1 条方向；曲线只画方向', '单测钉住'],
    ['4 条礼仪', '2×2 卡片逐字显示；摘词 chips 呈现派生', '单测钉住'],
    ['30 段原文', '6×2 + 5×2 + 4 + 4 全部上页', '原文照录'],
    ['唯一外链', '航前条「业余卫星」→ /satellites', '界面词条'],
    ['页尾自测', '0 题：未登记 TOPIC_TOPS', '缺席'],
    ['相关主题', '0 条：未登记 RELATED', '缺席'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '0 条：本页常量未登记 core::search', '外壳能力'],
    ['区块标题', '4 个标题硬编码中文，未走 t()', '现状缺口'],
    ['译文缺失', '30 条 en / es 齐；区块标题仍中文', '译文层'],
    ['窄屏', '六拍单列；图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('缺席') || n.includes('缺口') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：6 步、5 条倒置、4 条多普勒与 4 条礼仪都是编译期常量，页面不发请求。页尾 0 块是未登记，不是空态错误。', { tone: 'info' })}
      <div class="s9-so-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；本页未登记，稳定为 0。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-so-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-so-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-so-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-so-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 360px 过境窗；航前条一行；5 项读数一行；01 相位条 + 6 列；02 镜像条 + 2 模式 + 3 规则；03 左方向屏右 4 行；04 2×2；05 三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，过境窗整宽且 ≤ 460px；读数 3 列（末格跨 2）；01 相位条隐藏、6 卡改 3 列 × 2 行并显示每卡相位；02 模式 2 列、规则 3 列；03 方向屏在上；04 2×2；05 三格。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '过境窗整宽；航前条换行；读数 2 列（末格通栏）；01 单列并显示每卡相位；02 模式与规则单列；03 方向屏 + 4 行；04 单列；05 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 30 段原文、5 项读数与 6 拍；图按容器缩放，长句换行不截断，不横向滚。')}
    </div>
    <div class="s9-so-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-so-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-so-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs（Read）', F.badge('已登记', 'accent')],
          [F.mono('通联步骤'), `${C.steps} 条 × 2 字段：标题 / 说明（逐字）`, 'ham_web_core::sat_operation::FM_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('倒置规则'), `${C.invert} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::sat_operation::INVERT_RULES', F.badge('静态数据', 'accent')],
          [F.mono('多普勒'), `${C.doppler} 条（逐字）`, 'ham_web_core::sat_operation::DOPPLER_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('通联礼仪'), `${C.etiquette} 条（逐字）`, 'ham_web_core::sat_operation::SAT_ETIQUETTE', F.badge('静态数据', 'accent')],
          [F.mono('航前句'), '先到「业余卫星」页查过境时间与各星上行 / 下行频率，再按本页流程完成通联。', 'knowledge.first-go-to · knowledge.amateur-satellites · knowledge.to-look-up-pass', F.badge('界面词条', 'accent')],
          [F.mono('区块标题'), 'FM 卫星通联步骤 / 线性转发器 · 边带倒置 / 多普勒补偿 / 通联格式与礼仪', '页面内硬编码中文；未走 t()，en / es 仍显示中文', F.badge('现状缺口')],
          [F.mono('页面头计数'), `${C.steps} 步 · ${C.invert} 条 · ${C.doppler} 条 · ${C.etiquette} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('过境窗'), 'AOS → TCA → LOS 弧线 + 地面站 + 六拍相位', '本页按 6 拍画相位；不标时间 / 仰角 / 轨道', F.badge('示意样本')],
          [F.mono('镜像条'), '上行 USB / 下行 LSB；两条轴 LOW → HIGH；交叉映射', '本页按 5 条倒置规则画关系，不标具体频率', F.badge('示意样本')],
          [F.mono('多普勒方向屏'), 'AOS 偏高 → TCA 归零 → LOS 偏低', '曲线只画方向；±3～5 kHz 取自原文', F.badge('示意样本')],
          [F.mono('唯一下行链接'), '「业余卫星」→ /satellites', 'knowledge.amateur-satellites；产品页原生 <a>', F.badge('已登记', 'accent')],
          [F.mono('页尾自测'), '0 题：/sat-operation 不在 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('缺席')],
          [F.mono('相关主题'), '0 条：/sat-operation 不在 RELATED', 'core::related::RELATED', F.badge('缺席')],
          [F.mono('溯源'), '无', 'SatOperationPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), '0 条：本页常量未登记 core::search', 'core::search 的页面登记表', F.badge('缺席')],
          [F.mono('多语言'), `5 个界面词条 + 30 条知识库译文（en / es 各 30 条）`, 'data/i18n/{en,es}/knowledge.json · data/knowledge-i18n/{en,es}/sat_operation.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（sat_operation_data_populated 断言）；本页无加载 / 错误态', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '过境 / 频率 /satellites；通联实务 /operating；CW 操作 /cw-operating', '本页不引用工具读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.steps} × 2 + ${C.invert} × 2 + ${C.doppler} + ${C.etiquette}；${C.unique} 个唯一字符串。过境窗、镜像条、方向屏与 chips 都是版式层，不改写任何原文。`)}
    ${F.note('页尾 0 块由路由外壳决定：未登记 TOPIC_TOPS / RELATED，本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-so-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 一张浅色说明卡', '页头 + **过境窗** + **航前条** + 5 项读数；先看到 AOS → TCA → LOS 与六拍相位'],
    ['结构', '4 张等权卡片平铺', '**六拍 → 倒置 → 多普勒 → 礼仪 → 页尾**；按「进场 → 捕获 → 通联 → 让台」重排'],
    ['步骤', '6 行纵向清单，序号前缀重复', '**01 相位条 + 6 张卡**；序号取自 core 标题，相位与卡片对齐'],
    ['倒置', '5 条「术语 + 说明」两列定义', '**02 镜像条 + 2 模式卡 + 3 规则卡**；USB/LSB 与高↔低同图'],
    ['多普勒', '4 条项目符号列表', '**03 方向屏 + 3 站 + 1 条方向**；AOS/TCA/LOS 与 ±3～5 kHz 同屏'],
    ['礼仪', '4 条项目符号列表', '**04 2×2 纪律卡** + 字形 + 摘词 chips + 原文整句'],
    ['页尾', '无外壳块', '**05 页尾三格**：自测 0 / 相关 0 / 溯源 —；只标原因，不改行为'],
    ['手机', '单列文本；长页滚过四块', '单列重排；六拍卡片带相位、图缩放、30 段原文不截断'],
    ['视觉', '与全站知识页同构的卡片流', '仪器语言：过境窗、镜像条、方向屏；示意全部带可见标注'],
    ['能力', '6 步 + 5 倒置 + 4 多普勒 + 4 礼仪', '**一条不多**：无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-so-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-sat-operation-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-so-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-so-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 过境窗 + 读法）→ 航前条 → 5 项读数 → 01 六拍 → 02 倒置 → 03 多普勒 → 04 礼仪 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.steps} 步 × 2 字段 + ${C.invert} 倒置 × 2 字段 + ${C.doppler} 条多普勒 + ${C.etiquette} 条礼仪 + 1 张过境窗 + 1 张镜像条 + 1 张方向屏；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/satellites 过境与频率；/operating 通联实务；/cw-operating CW 操作；/morse 电码。本页只做一次卫星通联的静态流程。'],
          ['覆盖路由', '/sat-operation · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-so-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · PASS QSO', 'operating 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-so-page">
    ${head}
    ${preflight}
    ${readout}
    ${steps}
    ${invert}
    ${doppler}
    ${etiquette}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
