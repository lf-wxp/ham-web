/* S9 CONSOLE · s9/src/pages/pg_power_supply.js · 电源供应（/power-supply）页面级板
   功能基线：crates/app/src/pages/power_supply.rs
   + crates/core/src/power_supply.rs::{SUPPLY_TYPES, SUPPLY_CONCEPTS, SUPPLY_TIPS}
   + 路由外壳追加的「自测 3 题」（/power-supply → 基础）与「相关主题」3 条。
   版面：页头（身份 + 13.8V 母线示意 + 三档读法）→ 4 项读数
        → 01 电源三型（3 级 / 2 级 / 2 体系）→ 02 直流母线（电压 / 纹波 / 压降 / 保护四站）
        → 03 选用四查 → 页尾位置 → 版式状态 / 数据契约 / 改版对照 / 族级参考。

   3 类电源、4 个概念、4 条要点都是 core 的逐字快照；级联拆分、得到 / 代价标记、
   母线站序、四查键与图形只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-power-supply-page-redesign.md。 */

/* crates/core/src/power_supply.rs::SUPPLY_TYPES（3 条：名称 / 原理 / 特点逐字照录）。
   stages 只按原文的「 + 」「 / 」拆分原理，stageHint 是拆分后的段数；
   feature 里的「|」是得到 / 代价的分色标记，去掉后与 core 原句逐字相同。 */
S9.PWS_TYPES = [
  {
    no: '01',
    tone: 'gold',
    glyph: 'linear',
    name: '线性电源',
    stages: ['工频变压器', '整流', '线性稳压'],
    stageJoin: '+',
    stageHint: '3 级',
    principle: '工频变压器 + 整流 + 线性稳压',
    feature: '纹波小、无高频干扰，|但笨重、效率低、发热大。',
  },
  {
    no: '02',
    tone: 'blue',
    glyph: 'switch',
    name: '开关电源',
    stages: ['高频开关', '变压器'],
    stageJoin: '+',
    stageHint: '2 级',
    principle: '高频开关 + 变压器',
    feature: '轻便高效，|但可能产生高频噪声干扰接收。',
  },
  {
    no: '03',
    tone: 'green',
    glyph: 'battery',
    name: '电池直供',
    stages: ['铅酸', '磷酸铁锂'],
    stageJoin: '/',
    stageHint: '2 体系',
    principle: '铅酸 / 磷酸铁锂',
    feature: '无纹波与干扰，便携与应急首选，|注意电压范围。',
  },
];

/* crates/core/src/power_supply.rs::SUPPLY_CONCEPTS（4 条：术语 / 说明逐字照录）。
   fig 只是站点图形的键，temperature 语气取自主语的语义，不改写说明。 */
S9.PWS_CONCEPTS = [
  {
    no: 'S1',
    tone: 'accent',
    fig: 'voltage',
    name: '13.8V 标准电压',
    text: '多数电台按 13.8V（对应 12V 铅酸浮充）设计，稳压电源应输出 13.8V。',
  },
  {
    no: 'S2',
    tone: 'blue',
    fig: 'ripple',
    name: '纹波 Ripple',
    text: '输出电压中的交流残余，线性电源纹波小，劣质开关电源纹波大会引入「嗡嗡」声。',
  },
  {
    no: 'S3',
    tone: 'gold',
    fig: 'drop',
    name: '压降',
    text: '电流在电源线与接头上产生的电压降，大功率发射时需粗线短距离供电。',
  },
  {
    no: 'S4',
    tone: 'red',
    fig: 'breaker',
    name: '过流保护',
    text: '电源应有限流与短路保护，防止故障时烧毁设备。',
  },
];

/* crates/core/src/power_supply.rs::SUPPLY_TIPS（4 条逐字照录）。
   key 是查项，tags 只截原句里出现的词，用来先扫对象再回到整句。 */
S9.PWS_CHECKS = [
  {
    no: 'C1',
    tone: 'green',
    key: '场景',
    text: '基地台首选线性电源（纹波小、无干扰），便携用磷酸铁锂电池。',
    tags: ['基地台', '便携', '磷酸铁锂电池'],
  },
  {
    no: 'C2',
    tone: 'blue',
    key: '干扰',
    text: '开关电源若用于 HF 接收，需选择电磁兼容好、带屏蔽的产品，必要时加共模扼流圈。',
    tags: ['HF 接收', '屏蔽', '共模扼流圈'],
  },
  {
    no: 'C3',
    tone: 'gold',
    key: '余量',
    text: '电源额定电流应大于电台最大发射电流，并留约 20% 余量。',
    tags: ['额定电流', '最大发射电流', '20% 余量'],
  },
  {
    no: 'C4',
    tone: 'accent',
    key: '接线',
    text: '电源线用足线径并可靠压接，避免接头松动导致压降与发热。',
    tags: ['线径', '压接', '压降与发热'],
  },
];

/* core::related::RELATED['/power-supply'] 的三条目标（顺序即外壳展示顺序）。 */
S9.PWS_RELATED = [
  { name: '电源与电池', route: '/power' },
  { name: '电子电路基础', route: '/electronics' },
  { name: '收发信机', route: '/transceiver' },
];

S9.PWS_COUNT = {
  types: S9.PWS_TYPES.length,
  concepts: S9.PWS_CONCEPTS.length,
  checks: S9.PWS_CHECKS.length,
  segments: S9.PWS_TYPES.length * 3 + S9.PWS_CONCEPTS.length * 2 + S9.PWS_CHECKS.length,
  unique: new Set([
    ...S9.PWS_TYPES.flatMap(t => [t.name, t.principle, t.feature.replace('|', '')]),
    ...S9.PWS_CONCEPTS.flatMap(c => [c.name, c.text]),
    ...S9.PWS_CHECKS.map(c => c.text),
  ]).size,
  search: S9.PWS_TYPES.length * 3 + S9.PWS_CONCEPTS.length * 2 + S9.PWS_CHECKS.length,
  related: S9.PWS_RELATED.length,
  quiz: 3,
  i18n: 21,
};

/* 三枚只画形状的电源符号：线性 = 平滑正弦，开关 = 方波，电池 = 电芯。
   只表达「连续 / 开关 / 化学」的印象，不标型号、电压或波形参数。 */
S9.PWS_GLYPHS = {
  linear: '<path class="s9-pws-glyph-line" d="M2 22c7-16 14-16 21 0s14 16 21 0 14-16 16 0"/>',
  switch: '<path class="s9-pws-glyph-line" d="M2 22h8V8h12v28h12V8h12v28h10"/>',
  battery: '<rect class="s9-pws-glyph-box" x="4" y="10" width="42" height="24" rx="3"></rect>'
    + '<path class="s9-pws-glyph-line" d="M46 18h6v8h-6M12 10V5h8M14 17v10M22 17v10M30 17v10M38 17v10"/>',
};

S9.pwsGlyph = (key) => `<svg class="s9-pws-glyph" viewBox="0 0 56 40" fill="none" aria-hidden="true" focusable="false">${S9.PWS_GLYPHS[key] || ''}</svg>`;

/* 页头母线示意：三路电源 → 13.8V 母线 → 电台。
   用真实名称做导航式总览，级联细节留在 01；线路只用 CSS 画，不读任何测量值。 */
S9.pwsNet = () => `<div class="s9-pws-net">
  <div class="s9-pws-net-head"><span class="s9-pws-net-title">母线示意 / DC BUS</span><span class="s9-pws-net-flag s9-mono">SCHEMATIC</span></div>
  <div class="s9-pws-net-body" role="img" aria-label="13.8V 母线示意：线性电源、开关电源、电池直供三路输入汇入 13.8V 母线，供给电台">
    <div class="s9-pws-net-srcs">
      ${S9.PWS_TYPES.map(t => `<div class="s9-pws-net-src" data-tone="${t.tone}">
        ${S9.pwsGlyph(t.glyph)}
        <b>${escText(t.name)}</b>
        <span class="s9-pws-net-wire"></span>
      </div>`).join('')}
    </div>
    <div class="s9-pws-net-bus">
      <b class="s9-pws-net-bus-v s9-mono">13.8<span>V</span></b>
      <span class="s9-pws-net-bus-cap">母线</span>
    </div>
    <div class="s9-pws-net-load"><span class="s9-pws-net-load-wire"></span><b>电台</b><i class="s9-mono">LOAD</i></div>
  </div>
  <p class="s9-pws-net-note">三路汇入一条母线再供电台；只画汇流关系，不标型号、纹波与实测电流。</p>
</div>`;

/* 三型卡：级联链按原文分隔符拆段；特点整句连续显示，只在「但 / 注意」处分色。 */
S9.pwsTypeCard = (t) => `<article class="s9-pws-type" data-tone="${t.tone}">
  <div class="s9-pws-type-head">
    <span class="s9-pws-type-glyph">${S9.pwsGlyph(t.glyph)}</span>
    <span class="s9-pws-type-no s9-mono">${escText(t.no)}</span>
    <b class="s9-pws-type-name">${escText(t.name)}</b>
    <span class="s9-pws-type-hint s9-mono">${escText(t.stageHint)}</span>
  </div>
  <div class="s9-pws-chain">
    <span class="s9-pws-chain-label s9-mono">原理</span>
    <div class="s9-pws-chain-track">
      ${t.stages.map((s, i) => `${i ? `<i class="s9-pws-chain-sep" aria-hidden="true">${t.stageJoin}</i>` : ''}<span class="s9-pws-stage">${escText(s)}</span>`).join('')}
    </div>
  </div>
  <p class="s9-pws-feature">
    ${t.feature.split('|').map((part, i) => `<span data-kind="${i ? 'cost' : 'gain'}">${escText(part)}</span>`).join('')}
  </p>
</article>`;

/* 母线四站的图示：全部是示意画法，只有标出的词来自原文。 */
S9.pwsFig = (kind) => {
  if (kind === 'voltage') {
    return `<div class="s9-pws-fig s9-pws-fig--voltage">
      <span class="s9-pws-plate-cell"><b class="s9-mono">12V</b><i>铅酸浮充</i></span>
      <span class="s9-pws-plate-arrow" aria-hidden="true">→</span>
      <span class="s9-pws-plate-cell" data-hi="1"><b class="s9-mono">13.8V</b><i>输出</i></span>
    </div>`;
  }
  if (kind === 'ripple') {
    return `<div class="s9-pws-fig s9-pws-fig--ripple">
      <div class="s9-pws-trace" data-kind="linear">
        <span class="s9-pws-trace-lab">线性电源</span>
        <svg viewBox="0 0 116 26" fill="none" aria-hidden="true" focusable="false"><path class="s9-pws-trace-axis" d="M2 13h112"></path><path class="s9-pws-trace-line" d="M2 13c6-6 10-6 16 0s10 6 16 0 10-6 16 0 10 6 16 0 10-6 16 0 10 6 16 0 10-6 16 0"></path></svg>
      </div>
      <div class="s9-pws-trace" data-kind="switch">
        <span class="s9-pws-trace-lab">劣质开关电源</span>
        <svg viewBox="0 0 116 26" fill="none" aria-hidden="true" focusable="false"><path class="s9-pws-trace-axis" d="M2 13h112"></path><path class="s9-pws-trace-line" d="M2 13h4V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h5V5h5v16h4"></path></svg>
      </div>
      <span class="s9-pws-fig-flag s9-mono">示意 · 非实测</span>
    </div>`;
  }
  if (kind === 'drop') {
    return `<div class="s9-pws-fig s9-pws-fig--drop">
      <svg viewBox="0 0 148 44" fill="none" aria-hidden="true" focusable="false">
        <path class="s9-pws-fig-wire" d="M4 30h24M36 30h20M64 30h20M92 30h20M120 30h24"></path>
        <circle class="s9-pws-fig-node" cx="32" cy="30" r="3"></circle>
        <circle class="s9-pws-fig-node" cx="112" cy="30" r="3"></circle>
        <path class="s9-pws-fig-mark" d="M72 16v14M66 22l6-6 6 6"></path>
        <text class="s9-pws-fig-t s9-mono" x="72" y="12" text-anchor="middle">ΔU</text>
      </svg>
      <span class="s9-pws-fig-flag s9-mono">电源线 + 接头</span>
    </div>`;
  }
  return `<div class="s9-pws-fig s9-pws-fig--breaker">
    <svg viewBox="0 0 148 44" fill="none" aria-hidden="true" focusable="false">
      <path class="s9-pws-fig-wire" d="M4 24h48M92 24h52"></path>
      <circle class="s9-pws-fig-node" cx="56" cy="24" r="4"></circle>
      <circle class="s9-pws-fig-node" cx="88" cy="24" r="4"></circle>
      <path class="s9-pws-fig-mark" d="M59 21l26-13"></path>
    </svg>
    <span class="s9-pws-fig-chips"><span>限流</span><span>短路</span></span>
  </div>`;
};

S9.pwsStation = (c) => `<li class="s9-pws-station" data-tone="${c.tone}" data-fig="${c.fig}">
  <span class="s9-pws-station-no s9-mono" aria-hidden="true">${escText(c.no)}</span>
  <div class="s9-pws-station-body">
    <div class="s9-pws-station-head">
      <b class="s9-pws-station-name">${escText(c.name)}</b>
    </div>
    <p class="s9-pws-station-text">${escText(c.text)}</p>
  </div>
  <div class="s9-pws-station-fig">${S9.pwsFig(c.fig)}</div>
</li>`;

S9.pwsCheck = (c) => `<article class="s9-pws-check" data-tone="${c.tone}">
  <div class="s9-pws-check-head">
    <span class="s9-pws-check-box s9-mono" aria-hidden="true">${escText(c.no)}</span>
    <b class="s9-pws-check-key">${escText(c.key)}</b>
    <span class="s9-pws-check-flag s9-mono">CHECK</span>
  </div>
  <p class="s9-pws-check-text">${escText(c.text)}</p>
  <div class="s9-pws-check-tags">${c.tags.map(t => `<span>${escText(t)}</span>`).join('')}</div>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_power_supply = () => {
  const P = S9.PWS_COUNT;
  const contract = S9.routeDataContract('/power-supply', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-pws-head" ${S9.attrI(1)}>
    <div class="s9-pws-head-main">
      <span class="s9-pws-kicker s9-mono">EQUIPMENT / POWER SUPPLY</span>
      <div class="s9-pws-title-row">
        <h2 class="s9-h s9-pws-title">电源供应</h2>
        <span class="s9-pws-title-en s9-mono">POWER SUPPLY</span>
        <span class="s9-pws-count s9-mono">${P.types} 类电源 · ${P.concepts} 个概念 · ${P.checks} 条要点 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-pws-sub">线性电源 · 开关电源 · 稳压供电</p>
      <p class="s9-pws-intro">只做静态速查：先看三型电源的来路——工频变压器、高频开关与电池，如何接到同一条 13.8V 母线；再沿直流母线认四个稳压概念；最后用四条要点核对选型与接线。页尾自测 3 题与相关主题 3 条由路由外壳追加；本页不接仪器、不测纹波、不代算电流与线径。</p>
      <div class="s9-pws-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-pws-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">01</b>看拓扑</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>认母线</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>核接线</span>
      </div>
      <div class="s9-pws-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('13.8V 母线')}</div>
      <p class="s9-pws-bound"><span class="s9-mono">SCOPE</span>本页只做供电速查；电池化学与整机供电方案属于 /power，整流与滤波电路属于 /electronics，整机指标属于 /transceiver。</p>
    </div>
    <div class="s9-pws-head-side">
      ${S9.pwsNet()}
      <p class="s9-pws-side-note">母线电压取原文的 13.8V 标称值；示意不读实测纹波、电流或压降，三型卡里的级联顺序才是原理原文。</p>
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-pws-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-pws-readout-cell" data-tone="gold" role="listitem"><div class="s9-pws-readout-value"><b class="s9-mono">${P.types}</b><span class="s9-mono">类</span></div><span class="s9-pws-readout-label">电源类型</span><i>线性 · 开关 · 电池直供</i></div>
    <div class="s9-pws-readout-cell" data-tone="accent" role="listitem"><div class="s9-pws-readout-value"><b class="s9-mono">13.8</b><span class="s9-mono">V</span></div><span class="s9-pws-readout-label">标称母线</span><i>对应 12V 铅酸浮充</i></div>
    <div class="s9-pws-readout-cell" data-tone="blue" role="listitem"><div class="s9-pws-readout-value"><b class="s9-mono">${P.concepts}</b><span class="s9-mono">站</span></div><span class="s9-pws-readout-label">稳压概念</span><i>电压 · 纹波 · 压降 · 保护</i></div>
    <div class="s9-pws-readout-cell" data-tone="green" role="listitem"><div class="s9-pws-readout-value"><b class="s9-mono">${P.checks}</b><span class="s9-mono">查</span></div><span class="s9-pws-readout-label">选用要点</span><i>场景 · 干扰 · 余量 · 接线</i></div>
  </div>`;

  /* ---------- 01 电源三型 ---------- */
  const types = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pws-types-h">电源三型：线性、开关与电池直供</h3>
    <p class="s9-pws-intro-p">三张卡按 core 顺序排列。每张卡上方是把「原理」按原文的「+」「/」拆成的级联链；下方是「特点」整句，只在「但 / 注意」处分色——绿色是原文里的长处，暖色是原文里的代价或提醒，句子本身连续不断。</p>
    <div class="s9-pws-legend" role="list" aria-label="特点分色图例">
      <span role="listitem" data-kind="gain"><i aria-hidden="true"></i>原文里的长处</span>
      <span role="listitem" data-kind="cost"><i aria-hidden="true"></i>原文里的代价 / 注意</span>
      <span role="listitem" data-kind="stage"><i aria-hidden="true"></i>级联链 = 原理原文拆段</span>
    </div>
    <div class="s9-pws-type-grid">${S9.PWS_TYPES.map(S9.pwsTypeCard).join('')}</div>
    <div class="s9-pws-foot">${F.note('3 类 × 3 字段逐字照录 ham_web_core::power_supply::SUPPLY_TYPES；级联链只按原文的「+」「/」拆分，不补第四段、不标注元件型号与参数。得到 / 代价的分色不改字序，去掉分色标记后与 core 原句逐字相同。')}</div>
  `, { className: 's9-pws-types-panel', attrs: `aria-labelledby="pws-types-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 电源三型 / TOPOLOGY', `${P.types} 类 · ${P.types} × 3 字段 · 原文照录`) })}`;

  /* ---------- 02 直流母线 ---------- */
  const rail = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pws-rail-h">直流母线四站：标准电压、纹波、压降与过流保护</h3>
    <p class="s9-pws-intro-p">四个概念按 core 顺序挂在同一条母线上：先定标称电压，再看输出里的交流残余，随后是线路与接头上的压降，最后是故障时的限流与短路保护。站序只表示读法，不表示施工顺序；每站图形都只画相对关系。</p>
    <div class="s9-pws-rail-wrap">
      <div class="s9-pws-rail-spine" aria-hidden="true">
        <span class="s9-pws-rail-cap s9-mono">13.8V</span>
        <span class="s9-pws-rail-line"></span>
        <span class="s9-pws-rail-foot s9-mono">0V</span>
      </div>
      <ol class="s9-pws-stations">${S9.PWS_CONCEPTS.map(S9.pwsStation).join('')}</ol>
    </div>
    <div class="s9-pws-foot">${F.note('4 条术语与说明逐字照录 SUPPLY_CONCEPTS；S1–S4 是本板站序，与 core 源顺序一致。母线、电压箭头、纹波波形与断路器符号都是示意：纹波只画「小 / 大」的相对关系，压降只标 ΔU，不写实测值、频率或元件值。')}</div>
  `, { className: 's9-pws-rail-panel', attrs: `aria-labelledby="pws-rail-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 直流母线 / 13.8V RAIL', `${P.concepts} 站 · 8 段原文 · 图形为示意`) })}`;

  /* ---------- 03 选用四查 ---------- */
  const checks = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pws-checks-h">选用四查：场景、干扰、余量与接线</h3>
    <p class="s9-pws-intro-p">四条要点各对应一项检查：先看用在哪，再看会不会干扰接收，随后核对电流余量，最后检查电源线与接头。查项与摘词只从原句提取，不新增推荐顺序或数值。</p>
    <div class="s9-pws-check-grid">${S9.PWS_CHECKS.map(S9.pwsCheck).join('')}</div>
    <div class="s9-pws-foot">${F.note('4 条逐字照录 ham_web_core::power_supply::SUPPLY_TIPS；C1–C4 顺序照 core。「场景 / 干扰 / 余量 / 接线」是本板查项，摘词都是原句里出现的词；20% 余量只在 C3 原句里出现，本页不代算具体电流。')}</div>
  `, { className: 's9-pws-checks-panel', attrs: `aria-labelledby="pws-checks-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 选用四查 / CHECKS', `${P.checks} 条 · 查项 + 原句 + 摘词`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pws-after-h">页尾：自测三题与相关主题三条</h3>
    <div class="s9-pws-after-body">
      <div class="s9-pws-after-cell">
        <div class="s9-pws-after-head"><span class="s9-pws-after-no s9-mono">01</span><span class="s9-pws-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-pws-after-figure"><span class="s9-pws-after-num s9-mono">${P.quiz}</span><span class="s9-pws-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /power-supply → 基础 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-pws-after-cell">
        <div class="s9-pws-after-head"><span class="s9-pws-after-no s9-mono">02</span><span class="s9-pws-after-flag s9-mono">静态登记</span></div>
        <div class="s9-pws-after-figure"><span class="s9-pws-after-num s9-mono">${P.related}</span><span class="s9-pws-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-pws-after-topics">${S9.PWS_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-pws-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-pws-after', attrs: `aria-labelledby="pws-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-pws-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-pws-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-pws-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-pws-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 320px 母线示意；读数 4 格；01 三型并列（级联链横排）；02 母线脊 + 四站（图示右 236px）；03 四查 2 × 2；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，母线示意整宽（≤ 460px）；读数 2 × 2；01 三型单列横卡（符号左、文案右）；02 站行纵排、图示下移；03 2 列；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2 × 2；01 / 02 / 03 / 页尾全部单列；级联链与摘词换行不截断，纹波与压降图形随容器缩放。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题 3 条由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-pws-layouts-foot">${F.note('本页没有输入、判分、筛选、详情、排序或本地存储：三型与四站都是编译期常量，四查是只读清单；因此没有加载 / 错误 / 空态可画，状态只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-pws-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-pws-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名 tools', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('电源类型'), `${P.types} 条 × 3 字段：名称 / 原理 / 特点`, 'ham_web_core::power_supply::SUPPLY_TYPES', F.badge('静态数据', 'accent')],
          [F.mono('稳压概念'), `${P.concepts} 条 × 2 字段：术语 / 说明`, 'ham_web_core::power_supply::SUPPLY_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('选用要点'), `${P.checks} 条原句`, 'ham_web_core::power_supply::SUPPLY_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '旧页 电源类型 / 稳压与供电概念 / 选用要点；本板 01 电源三型 / 02 直流母线 / 03 选用四查', 'common.power-supply-types · common.regulation-and-power-supply · tools.selection-notes', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${P.types} 类电源 · ${P.concepts} 个概念 · ${P.checks} 条要点 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('级联链'), '3 级 / 2 级 / 2 体系，按原文「+」「/」拆分', 'SUPPLY_TYPES 原理列拆段 · 不改写', F.badge('呈现派生')],
          [F.mono('得到 / 代价'), '只在「但 / 注意」处分色，整句连续', 'SUPPLY_TYPES 特点列 · 原文标记', F.badge('呈现派生')],
          [F.mono('母线示意'), '三路 → 13.8V 母线 → 电台；不读实测值', '设计板绘制 · 示意', F.badge('示意图')],
          [F.mono('母线四站'), `S1 电压 / S2 纹波 / S3 压降 / S4 保护 + 4 张图形`, 'SUPPLY_CONCEPTS 源顺序 · 图形为示意', F.badge('呈现派生')],
          [F.mono('选用四查'), 'C1 场景 / C2 干扰 / C3 余量 / C4 接线 + 摘词', 'SUPPLY_TIPS 源顺序 + 原句截词', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/power-supply → 基础，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：电源与电池 · 电子电路基础 · 收发信机`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条：3 条类型（名称 + 原理 · 特点）+ 4 条概念 + 4 条要点`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段正文经 kt_tracked 挂知识库词典（en / es，${P.i18n} 组键）；标题 / 副标题 / 区块标题走 t()`, 'data/knowledge-i18n/{en,es}/power_supply.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（supply_data_populated 断言：类型 ≥ 3 / 概念 ≥ 4 / 要点非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不测纹波、不代算电流与线径；电池化学属于 /power，整流电路属于 /electronics，整机指标属于 /transceiver', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${P.segments} 段 = ${P.types} × 3 + ${P.concepts} × 2 + ${P.checks}；${P.unique} 个唯一字符串。母线示意、级联链、得到 / 代价、四站图示与四查摘词都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（TOPOLOGY / 13.8V RAIL / CHECKS）是设计标注，不是产品译文。')}
  `, { className: 's9-pws-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题，直接进三块内容', '页头身份 + **13.8V 母线示意** + 4 项读数 + 三档读法'],
    ['结构', '电源类型表 → 概念网格 → 要点清单', '**01 电源三型** → **02 母线四站** → **03 选用四查**'],
    ['电源类型', '3 行三列表格，原理与特点埋在单元格', '**3 张拓扑卡**：符号 / 级联链 / 特点整句分色'],
    ['概念', '4 条两列术语网格', '**母线脊 + 四站**：站号 / 术语 / 原句 / 电压与纹波图示'],
    ['要点', '4 条同权 bullet', '**4 张检查卡**：查项 / 原句 / 摘词'],
    ['页尾', '自测 + 相关主题', '位置与行为不变，只标三题与三条'],
    ['手机', '三列表 min-w 640px，390 下横向滚', '单列卡片；级联链与图形随容器换行，**无横向滚动**'],
    ['视觉', '通用知识页卡片流', '仪器语言：母线脊 / 级联链 / 示意波形 / ΔU / 断路器'],
    ['能力', '3 × 3 + 4 × 2 + 4 = 21 段', '**一条不多**：无搜索 / 筛选 / 详情 / 收藏 / 计算 / 存储'],
    ['边界', '不测纹波、不代算电流', '仍不引入；只重排产品页现有 21 段'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-pws-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-power-supply-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-pws-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-pws-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 母线示意 + 三档读法）→ 4 项读数 → 01 电源三型 → 02 直流母线 → 03 选用四查 → 页尾位置 → 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · .s9-pws-glyph'],
          ['差异清单', `本页 = ${P.types} 类电源 × 3 字段 + ${P.concepts} 个概念 × 2 字段 + ${P.checks} 条要点 + 1 条母线示意 + 4 张站点图示；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/power 电源与电池；/electronics 电子电路基础；/transceiver 收发信机；/connectors 线材与连接器；/rfi 射频干扰排查。'],
          ['覆盖路由', '/power-supply · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-pws-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · POWER BENCH', 'tools 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-pws-page">
    ${head}
    ${readout}
    ${types}
    ${rail}
    ${checks}
    ${after}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
