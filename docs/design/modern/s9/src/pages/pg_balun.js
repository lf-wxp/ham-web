/* S9 CONSOLE · s9/src/pages/pg_balun.js · 巴伦与不平衡变压器（/balun）页面级板
   功能基线：crates/app/src/pages/balun.rs
   + crates/core/src/balun.rs::{BALUN_CONCEPTS, BALUN_RATIOS, BALUN_TIPS}
   + 路由外壳：/balun 不在 topic_quiz::TOPIC_TOPS，也不在 related::RELATED，
     因此页尾没有「自测 3 题」与「相关主题」两块。
   版面：页头（身份 + 转换示意 + 三档读法）→ 4 项读数 → 01 类型判读
        → 02 阻抗比与用途（4 组 + 4:1 易混对照）→ 03 绕制与选型
        → 页尾（0 块）→ 版式状态 / 数据契约 / 族级参考。

   5 条概念、5 条阻抗比、4 条要点都是 core 的逐字快照；
   分组、端口条、变换读数、材质表、匝数尺与选型结论只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-balun-page-redesign.md。 */

/* crates/core/src/balun.rs::BALUN_CONCEPTS（5 条：术语 / 说明逐字照录）。
   group 是按原文语义分出的「转换方向 / 实现方式」，ports / chips / key 只摘原文词。 */
S9.BN_CONCEPTS = [
  {
    no: '01',
    group: 'direction',
    term: '巴伦 Balun',
    en: 'BALUN',
    ports: ['平衡', '不平衡'],
    text: 'Balanced–Unbalanced，平衡-不平衡转换器，连接偶极等平衡天线与同轴等不平衡馈线。',
    keyLabel: '典型',
    key: '偶极等平衡天线 ↔ 同轴等不平衡馈线',
  },
  {
    no: '02',
    group: 'direction',
    term: 'Unun',
    en: 'UNUN',
    ports: ['不平衡', '不平衡'],
    text: 'Unbalanced–Unbalanced，不平衡-不平衡变压器，仅做阻抗变换（如长线匹配）。',
    keyLabel: '典型',
    key: '长线匹配',
  },
  {
    no: '03',
    group: 'impl',
    term: '电流巴伦',
    en: 'CURRENT',
    tag: '扼流型',
    text: '扼流型，用共模扼流圈强制电流平衡、抑制馈线外皮共模电流，损耗低、带宽大。',
    chips: ['强制电流平衡', '抑制外皮共模电流', '损耗低 · 带宽大'],
  },
  {
    no: '04',
    group: 'impl',
    term: '电压巴伦',
    en: 'VOLTAGE',
    tag: '变压器型',
    text: '变压器型，靠绕组变压比做平衡转换与阻抗变换，结构简单但可能磁芯饱和。',
    chips: ['绕组变压比', '结构简单', '可能磁芯饱和'],
  },
  {
    no: '05',
    group: 'impl',
    term: '共模扼流圈',
    en: 'CHOKE',
    tag: '扼流圈',
    text: '把同轴在磁环上绕多匝，让差模信号通过、抑制共模（外皮）电流，减少射频干扰。',
    chips: ['同轴绕磁环多匝', '抑制共模（外皮）电流', '减少射频干扰'],
  },
];

/* crates/core/src/balun.rs::BALUN_RATIOS（5 条逐字照录）。
   group 只按比值归组；zin / zout / op 是原文读数或原文数字的四则运算，
   原文没给具体值的（9:1 的「高阻」、49/64 的每档结果）不补数。 */
S9.BN_RATIOS = [
  {
    no: '01',
    group: '1:1',
    ratio: '1:1',
    use: '偶极 / 倒 V ↔ 同轴',
    text: '最常用：平衡-不平衡转换 + 共模抑制，不改变阻抗。',
    zin: '天线馈电点',
    zout: '同轴',
    op: '不变换',
    readNote: '阻抗不变',
  },
  {
    no: '02',
    group: '4:1',
    ratio: '4:1',
    use: 'Windom / OCF（偏馈）↔ 50Ω',
    text: '馈电点约 200Ω 的平衡天线匹配到 50Ω，兼作平衡转换。',
    zin: '≈ 200 Ω',
    zout: '50 Ω',
    op: '÷ 4',
    readNote: '原文给出 200Ω → 50Ω',
  },
  {
    no: '03',
    group: '4:1',
    ratio: '4:1',
    use: '折叠偶极 ↔ 50Ω',
    text: '折叠偶极阻抗约为普通偶极的 4 倍（≈292Ω），4:1 后约 73Ω，配 50Ω 同轴约 1.5:1。注意与 Windom（≈200Ω）不是同一阻抗，别混为一谈。',
    zin: '≈ 292 Ω',
    zout: '≈ 73 Ω',
    op: '÷ 4',
    readNote: '配 50Ω 同轴约 1.5:1',
    trap: true,
  },
  {
    no: '04',
    group: '9:1',
    ratio: '9:1',
    use: '随机长线 / 端馈 ↔ 50Ω',
    text: '高阻长线匹配到 50Ω，常用于多波段长线天线。',
    zin: '高阻长线',
    zout: '50 Ω',
    op: '÷ 9',
    readNote: '原文未给具体阻抗',
  },
  {
    no: '05',
    group: '49/64',
    ratio: '49:1 / 64:1',
    use: '端馈半波 EFHW ↔ 50Ω',
    text: '端馈半波天线阻抗约 2.5–3.2 kΩ，匹配到 50Ω。',
    zin: '2.5–3.2 kΩ',
    zout: '50 Ω',
    op: '÷ 49 / ÷ 64',
    readNote: '原文只写「匹配到 50Ω」',
  },
];

/* 4 组顺序 = 比值从低到高；1:1 只有 1 条，4:1 有 2 条（Windom / 折叠偶极）。 */
S9.BN_RATIO_GROUPS = [
  { key: '1:1', name: '1:1', en: 'NO STEP', tone: 'green', hint: '同阻抗 · 只做平衡转换' },
  { key: '4:1', name: '4:1', en: 'STEP DOWN', tone: 'accent', hint: '两个不同的馈电点' },
  { key: '9:1', name: '9:1', en: 'LONG WIRE', tone: 'blue', hint: '高阻长线 → 50Ω' },
  { key: '49/64', name: '49:1 / 64:1', en: 'EFHW', tone: 'gold', hint: '端馈半波 → 50Ω' },
];

/* crates/core/src/balun.rs::BALUN_TIPS（4 条逐字照录），只摘标题与材质 / 匝数读数。 */
S9.BN_TIPS = [
  {
    no: '01',
    kind: 'mix',
    title: '按频段选铁氧体材质',
    text: '铁氧体材质按频段选：31 型（1–300 MHz，低频阻抗最高）最适合 1.8–30 MHz，尤其 160/80m 的共模扼流圈；43 型适合约 5–50 MHz 及 VHF 低端；61 型适合 200 MHz 以上（VHF/UHF）。',
  },
  {
    no: '02',
    kind: 'turns',
    title: '同轴绕环做共模扼流圈',
    text: '同轴绕环做共模扼流圈：#31 / #43 磁环（如 FT-240）上绕 4–8 匝即可覆盖 3.5–30 MHz；匝数过多会因匝间寄生电容自谐振，反而使高端阻抗下降（空心 ugly balun 才用 8–12 匝）。',
  },
  {
    no: '03',
    kind: 'power',
    title: '大功率时用大磁环',
    text: '大功率时用大磁环并留散热空间，避免磁芯饱和导致发热与失真。',
  },
  {
    no: '04',
    kind: 'choice',
    title: '馈电点优先 1:1 电流巴伦',
    text: '1:1 电流巴伦是天线馈电点最实用的选择，优先于电压巴伦。',
  },
];

/* 材质表三行：全部来自 01 的同一句原文，按型号拆开；不补原文没写的频段。 */
S9.BN_MIXES = [
  ['31 型 · #31', '1–300 MHz（低频阻抗最高）；最适合 1.8–30 MHz，尤其 160/80m 的共模扼流圈'],
  ['43 型 · #43', '适合约 5–50 MHz 及 VHF 低端'],
  ['61 型 · #61', '适合 200 MHz 以上（VHF/UHF）'],
];

S9.BN_COUNT = {
  concepts: S9.BN_CONCEPTS.length,
  ratios: S9.BN_RATIOS.length,
  tips: S9.BN_TIPS.length,
  groups: S9.BN_RATIO_GROUPS.length,
  direction: S9.BN_CONCEPTS.filter(c => c.group === 'direction').length,
  impl: S9.BN_CONCEPTS.filter(c => c.group === 'impl').length,
  mixes: S9.BN_MIXES.length,
  segments: S9.BN_CONCEPTS.length * 2 + S9.BN_RATIOS.length * 3 + S9.BN_TIPS.length,
};

/* 页头转换示意：左为不平衡同轴（芯线 + 外皮），中间磁芯与两组绕组，右为平衡两线。
   图中只出现英文 / 数字标签，避免 CJK 兜底字号把 SVG 撑破；中文解释放在图下的 legend 与 note。 */
S9.bnFigure = () => `<svg class="s9-bn-figure-svg" viewBox="0 0 320 150" fill="none" aria-hidden="true">
  <text class="s9-bn-fg-label" x="20" y="36" text-anchor="start">COAX · 50 Ω</text>
  <line class="s9-bn-fg-line" x1="20" y1="56" x2="118" y2="56"></line>
  <line class="s9-bn-fg-shield" x1="20" y1="94" x2="118" y2="94"></line>
  <path class="s9-bn-fg-ground" d="M52 94v6 M44 100h16 M47 104h10 M50 108h4"></path>
  <text class="s9-bn-fg-label" x="20" y="130" text-anchor="start">UNBALANCED</text>
  <line class="s9-bn-fg-line" x1="118" y1="56" x2="146" y2="56"></line>
  <line class="s9-bn-fg-line" x1="118" y1="94" x2="146" y2="94"></line>
  <path class="s9-bn-fg-coil" d="M146 56a10 9.5 0 0 0 0 19a10 9.5 0 0 0 0 19"></path>
  <line class="s9-bn-fg-core" x1="146" y1="42" x2="146" y2="108"></line>
  <line class="s9-bn-fg-core" x1="154" y1="42" x2="154" y2="108"></line>
  <path class="s9-bn-fg-coil" d="M154 56a10 9.5 0 0 1 0 19a10 9.5 0 0 1 0 19"></path>
  <line class="s9-bn-fg-line" x1="154" y1="56" x2="196" y2="56"></line>
  <line class="s9-bn-fg-line" x1="154" y1="94" x2="196" y2="94"></line>
  <line class="s9-bn-fg-line" x1="196" y1="56" x2="262" y2="56"></line>
  <line class="s9-bn-fg-line" x1="196" y1="94" x2="262" y2="94"></line>
  <path class="s9-bn-fg-load" d="M262 56l30-8 M262 94l30 8"></path>
  <text class="s9-bn-fg-ratio" x="150" y="32" text-anchor="middle">N1 : N2</text>
  <text class="s9-bn-fg-label" x="300" y="130" text-anchor="end">BALANCED</text>
</svg>`;

S9.bnPorts = (ports) => `<div class="s9-bn-ports" role="list" aria-label="两端类型">
  <span role="listitem" data-tone="green">${escText(ports[0])}</span>
  <i aria-hidden="true">⇄</i>
  <span role="listitem" data-tone="gold">${escText(ports[1])}</span>
</div>`;

S9.bnDirection = (c) => `<article class="s9-bn-dir" data-tone="blue">
  <div class="s9-bn-dir-top">
    <span class="s9-bn-no s9-mono">${escText(c.no)}</span>
    <span class="s9-bn-dir-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  ${S9.bnPorts(c.ports)}
  <p>${escText(c.text)}</p>
  <div class="s9-bn-card-key"><span>${escText(c.keyLabel)}</span><b>${escText(c.key)}</b></div>
</article>`;

S9.bnImpl = (c) => `<article class="s9-bn-impl" data-tone="accent">
  <div class="s9-bn-impl-top">
    <span class="s9-bn-no s9-mono">${escText(c.no)}</span>
    <span class="s9-bn-impl-tag">${escText(c.tag)}</span>
    <span class="s9-bn-impl-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.text)}</p>
  <div class="s9-bn-chips">${c.chips.map(x => `<span>${escText(x)}</span>`).join('')}</div>
</article>`;

S9.bnRatioRow = (r) => `<li class="s9-bn-row" data-tone="${r.trap ? 'gold' : ''}">
  <span class="s9-bn-row-no s9-mono">${escText(r.no)}</span>
  <div class="s9-bn-row-main">
    <b class="s9-bn-row-use">${escText(r.use)}</b>
    <p>${escText(r.text)}</p>
  </div>
  <div class="s9-bn-row-read">
    <div class="s9-bn-read-pair">
      <span><i>馈电点</i><b class="s9-mono">${escText(r.zin)}</b></span>
      <span class="s9-bn-read-op s9-mono">${escText(r.op)}</span>
      <span><i>匹配到</i><b class="s9-mono">${escText(r.zout)}</b></span>
    </div>
    <span class="s9-bn-read-note">${escText(r.readNote)}</span>
  </div>
</li>`;

S9.bnRatioGroup = (g) => {
  const items = S9.BN_RATIOS.filter(r => r.group === g.key);
  return `<div class="s9-bn-rgroup" data-tone="${g.tone}">
    <div class="s9-bn-rgroup-head">
      <span class="s9-bn-rgroup-ratio s9-mono">${escText(g.name)}</span>
      <span class="s9-bn-rgroup-en s9-mono">${escText(g.en)}</span>
      <span class="s9-bn-rgroup-hint">${escText(g.hint)}</span>
      <span class="s9-bn-rgroup-count s9-mono">${items.length} 条</span>
    </div>
    <div class="s9-bn-colhead" aria-hidden="true"><span>典型用途 / 原文说明</span><span>变换读数</span></div>
    <ol class="s9-bn-rlist">${items.map(S9.bnRatioRow).join('')}</ol>
  </div>`;
};

/* 4:1 易混对照：两条 4:1 的馈电点阻抗不同，原文点名「别混为一谈」。
   两个迷你对照只复述两条原文里的数字与 4:1 后结果，不新增第三种天线。 */
S9.bnTrap = () => `<div class="s9-bn-trap" data-tone="gold">
  <div class="s9-bn-trap-head">
    <span class="s9-bn-trap-tag s9-mono">4:1 · 易混</span>
    <b>同一个 4:1，两个不同的馈电点</b>
  </div>
  <div class="s9-bn-trap-pair">
    <div class="s9-bn-trap-cell">
      <span>Windom / OCF（偏馈）</span>
      <b class="s9-mono">≈ 200 Ω</b>
      <i class="s9-mono">÷ 4 → 50 Ω</i>
    </div>
    <div class="s9-bn-trap-cell">
      <span>折叠偶极</span>
      <b class="s9-mono">≈ 292 Ω</b>
      <i class="s9-mono">÷ 4 → ≈ 73 Ω</i>
    </div>
  </div>
  <p class="s9-bn-trap-note">原文点名：两者不是同一阻抗，别混为一谈；折叠偶极 4:1 后配 50Ω 同轴约 1.5:1。</p>
</div>`;

/* 匝数尺：只画原文写出的 4–8 匝（磁环）与 8–12 匝（空心）；
   红线是原文的「匝数过多 → 自谐振 → 高端阻抗下降」，不是推荐区间。 */
S9.bnTurns = () => `<div class="s9-bn-turns" role="img" aria-label="匝数尺：磁环 4–8 匝，空心 ugly balun 8–12 匝">
  <div class="s9-bn-turns-head"><span>磁环 #31 / #43（如 FT-240）</span><b class="s9-mono">4–8 匝</b></div>
  <div class="s9-bn-turns-track" aria-hidden="true">
    <i data-kind="toroid" style="left:33.33%;width:33.33%"></i>
    <i data-kind="air" style="left:66.66%;width:33.34%"></i>
  </div>
  <div class="s9-bn-turns-scale s9-mono" aria-hidden="true"><span>0</span><span>4</span><span>8</span><span>12</span></div>
  <div class="s9-bn-turns-row"><span>空心 ugly balun</span><b class="s9-mono">8–12 匝</b></div>
</div>`;

S9.B.pg_balun = () => {
  const P = S9.BN_COUNT;
  const contract = S9.routeDataContract('/balun', 'antennas');
  const direction = S9.BN_CONCEPTS.filter(c => c.group === 'direction');
  const impls = S9.BN_CONCEPTS.filter(c => c.group === 'impl');
  const tips = S9.BN_TIPS;
  const tipText = (kind) => tips.find(t => t.kind === kind).text;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-bn-head" ${S9.attrI(1)}>
    <div class="s9-bn-head-main">
      <span class="s9-bn-kicker s9-mono">ANTENNAS / BALUN</span>
      <div class="s9-bn-title-row">
        <h2 class="s9-h s9-bn-title">巴伦与不平衡变压器</h2>
        <span class="s9-bn-title-en s9-mono">BALUN &amp; UNUN</span>
        <span class="s9-bn-count s9-mono">${P.concepts} 概念 · ${P.ratios} 阻抗比 · ${P.tips} 要点 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-bn-sub">平衡-不平衡转换 · 阻抗变换 · 共模抑制</p>
      <p class="s9-bn-intro">静态速查：先把 ${P.concepts} 条概念分成「转换方向」与「实现方式」，再按阻抗比读 ${P.ratios} 条典型用途，最后用 ${P.tips} 条要点选材质、匝数与功率。页尾没有自测与相关主题 —— /balun 未登记外壳映射；本页不提供选型计算器。</p>
      <div class="s9-bn-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-bn-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>认类型</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>配阻抗</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>绕扼流圈</span>
      </div>
      <div class="s9-bn-index" role="list" aria-label="5 条概念索引">
        ${S9.BN_CONCEPTS.map(c => `<span role="listitem"><b class="s9-mono">${escText(c.no)}</b>${escText(c.term)}</span>`).join('')}
      </div>
      <p class="s9-bn-scope"><span class="s9-mono">SCOPE</span>只读速查 · 不含选型 / 匝数 / 阻抗计算，也不联网取器件参数。</p>
    </div>
    <div class="s9-bn-head-side">
      <div class="s9-bn-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('1.8–30 MHz')}</div>
      <div class="s9-bn-figure">
        <div class="s9-bn-figure-head"><span>转换示意 / BALANCE</span><span class="s9-mono">N1 : N2</span></div>
        <div class="s9-bn-figure-body" role="img" aria-label="转换示意：左侧为不平衡同轴，中间为磁芯与两组绕组，右侧为平衡两线">${S9.bnFigure()}</div>
        <div class="s9-bn-figure-legend" role="list" aria-label="两类转换">
          <span role="listitem"><b class="s9-mono">BALUN</b>平衡 ↔ 不平衡</span>
          <span role="listitem"><b class="s9-mono">UNUN</b>不平衡 ↔ 不平衡 · 只变阻抗</span>
        </div>
        <p class="s9-bn-figure-note">示意：左为不平衡同轴（芯线 + 外皮），右为平衡两线；绕组变压比做平衡转换与阻抗变换（原文 04）。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-bn-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-bn-readout-cell" data-tone="blue" role="listitem"><b class="s9-mono">${P.concepts}</b><span>条概念</span><i>${P.direction} 转换方向 · ${P.impl} 实现方式</i></div>
    <div class="s9-bn-readout-cell" data-tone="accent" role="listitem"><b class="s9-mono">${P.ratios}</b><span>条阻抗比</span><i>${P.groups} 个比值 · 含 2 条 4:1</i></div>
    <div class="s9-bn-readout-cell" data-tone="gold" role="listitem"><b class="s9-mono">${P.tips}</b><span>条要点</span><i>材质 · 匝数 · 功率 · 优先</i></div>
    <div class="s9-bn-readout-cell" data-tone="green" role="listitem"><b class="s9-mono">${P.segments}</b><span>段原文</span><i>10 + 15 + 4 · 逐字照录</i></div>
  </div>`;

  /* ---------- 01 类型判读 ---------- */
  const identify = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bn-identify-h">类型判读：5 条概念</h3>
    <div class="s9-bn-subhead"><span class="s9-mono">A · 转换方向 / DIRECTION</span><span class="s9-mono">${P.direction} 条 · 先看两端是什么</span></div>
    <div class="s9-bn-directions">${direction.map(S9.bnDirection).join('')}</div>
    <div class="s9-bn-subhead"><span class="s9-mono">B · 实现方式 / IMPLEMENTATION</span><span class="s9-mono">${P.impl} 条 · 扼流 or 变压</span></div>
    <div class="s9-bn-impls">${impls.map(S9.bnImpl).join('')}</div>
    <div class="s9-bn-pick" role="list" aria-label="选型结论">
      <span class="s9-bn-pick-label s9-mono" aria-hidden="true">PICK</span>
      <div class="s9-bn-pick-main" role="listitem">
        <b>1:1 电流巴伦</b>
        <span>天线馈电点最实用的选择，优先于电压巴伦。</span>
      </div>
      <div class="s9-bn-pick-why" role="listitem">
        <span data-tone="green">强制电流平衡 · 抑制外皮电流</span>
        <span data-tone="gold">电压巴伦：结构简单，但磁芯可能饱和</span>
      </div>
    </div>
    <div class="s9-bn-identify-foot">${F.note('分组只按原文语义：01–02 讲两端类型，03–05 讲实现方式；顺序仍是 core 源顺序。结论条的三句都来自 03 / 04 / 05 与 04 号要点，没有新增判据。')}</div>
  `, { className: 's9-bn-identify', attrs: `aria-labelledby="bn-identify-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 类型判读 / IDENTIFY', `${P.concepts} 条 · ${P.direction} 转换方向 + ${P.impl} 实现方式 · 原文照录`) })}`;

  /* ---------- 02 阻抗比与用途 ---------- */
  const ratios = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bn-ratios-h">阻抗比与用途：5 条，分 4 组</h3>
    <div class="s9-bn-ratio-legend">
      <span><b>读数口径</b><i>阻抗比 → 馈电点 → 匹配到；÷ 算式只由原文数字得出，原文没给的阻值留空。</i></span>
    </div>
    <div class="s9-bn-rgroups">${S9.BN_RATIO_GROUPS.map(S9.bnRatioGroup).join('')}</div>
    ${S9.bnTrap()}
    <div class="s9-bn-ratios-foot">${F.note('5 条按 core 源顺序，分 4 组：1:1 一条、4:1 两条、9:1 一条、49:1 / 64:1 一条。馈电点与「匹配到」取原文数字；÷4 / ÷9 / ÷49 / ÷64 只是原文比值的算式，不推算原文没给的每档结果（9:1 的「高阻」与 EFHW 的每档阻值保持原文口径）。')}</div>
  `, { className: 's9-bn-ratios', attrs: `aria-labelledby="bn-ratios-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 阻抗比与用途 / RATIO', `${P.ratios} 条 · ${P.groups} 个比值 · 1 条易混对照 · 原文照录`) })}`;

  /* ---------- 03 绕制与选型 ---------- */
  const build = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bn-build-h">绕制与选型：4 条要点</h3>
    <div class="s9-bn-subhead"><span class="s9-mono">材质 / CORE MIX</span><span class="s9-mono">按频段选 · 原文 01</span></div>
    <div class="s9-bn-mix" tabindex="0" role="region" aria-label="磁环材质表（可横向滚动）">${F.table(
      ['型号 / MIX', '原文频段与用法 / FROM TIP 01'],
      S9.BN_MIXES,
      { density: 'compact' },
    )}</div>
    <p class="s9-bn-raw"><span class="s9-mono">原文 01</span>${escText(tipText('mix'))}</p>
    <div class="s9-bn-build-cards">
      <article class="s9-bn-build-card" data-tone="green">
        <div class="s9-bn-card-head"><span class="s9-mono">02 · TURNS</span><span class="s9-bn-card-tag">绕法</span></div>
        <h4>同轴绕环做共模扼流圈</h4>
        ${S9.bnTurns()}
        <p class="s9-bn-card-text">${escText(tipText('turns'))}</p>
      </article>
      <article class="s9-bn-build-card" data-tone="gold">
        <div class="s9-bn-card-head"><span class="s9-mono">03 · POWER</span><span class="s9-bn-card-tag">功率</span></div>
        <h4>大功率时用大磁环</h4>
        <p class="s9-bn-card-text">${escText(tipText('power'))}</p>
        <div class="s9-bn-card-rule" aria-hidden="true"></div>
        <div class="s9-bn-card-head"><span class="s9-mono">04 · PICK</span><span class="s9-bn-card-tag">优先</span></div>
        <h4>馈电点优先 1:1 电流巴伦</h4>
        <p class="s9-bn-card-text">${escText(tipText('choice'))}</p>
      </article>
    </div>
    <div class="s9-bn-build-foot">${F.note('材质表把 01 的同一句原文按型号拆成三行，表下仍保留原文整句；匝数尺只画 4–8 与 8–12 两档，「自谐振」警告以原文 02 为准，不是推荐匝数。')}</div>
  `, { className: 's9-bn-build', attrs: `aria-labelledby="bn-build-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 绕制与选型 / BUILD', `${P.tips} 条 · 材质 ${P.mixes} 档 · 匝数 2 档 · 原文照录`) })}`;

  /* ---------- 页尾（0 块） ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-bn-after-body">
      <div class="s9-bn-after-cell">
        <div class="s9-bn-after-top"><span class="s9-mono">01</span><span class="s9-bn-after-flag">未登记 · 不出现</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">/balun 不在 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>：page_top 返回 None，题库不抽题，本页底部不出现自测块。</p>
      </div>
      <div class="s9-bn-after-cell">
        <div class="s9-bn-after-top"><span class="s9-mono">02</span><span class="s9-bn-after-flag">未登记 · 不出现</span></div>
        <h3>相关主题</h3>
        <p class="s9-note">/balun 不在 <span class="s9-mono">related::RELATED</span>：按当前路由找不到条目，本页底部不出现相关主题块。</p>
      </div>
    </div>
    <div class="s9-bn-after-foot">${F.note('页尾由 main_content.rs 追加；本页两块的可见性都由现有映射表决定，不新增题库映射、不补假按钮。')}</div>
  `, { className: 's9-bn-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 0 块') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-bn-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-bn-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-bn-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-bn-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 320px 转换示意；读数 4 格；01 两向卡 + 三实现卡 + 结论条；02 四组行（右侧 188px 变换读数）+ 4:1 易混条；03 材质表 + 双卡（匝数尺 / 功率与优先）。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排、示意图整宽（≤ 460px）；读数 2 × 2；01 实现卡 2 列（≤ 900 单列）；02 行右侧 176px；03 双卡单列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '示意图整宽；读数 2 × 2；01 单列；02 单列、变换读数整宽；03 材质表可横向滚动、匝数尺整宽。', 'mobile')}
      ${layoutCard('页尾', 'gold', '0 块', '自测与相关主题都未登记，页尾不渲染；不因邻页有而补画。', 'after')}
    </div>
    <div class="s9-bn-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态；「状态」只有版式重排与页尾块的可见性。')}</div>
  `, { className: 's9-bn-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 页尾 0 块') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-bn-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${P.concepts} 条：术语 / 说明`, 'ham_web_core::balun::BALUN_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('阻抗比'), `${P.ratios} 条：比值 / 典型用途 / 说明`, 'ham_web_core::balun::BALUN_RATIOS', F.badge('静态数据', 'accent')],
          [F.mono('要点'), `${P.tips} 条：材质 / 绕法 / 功率 / 优先`, 'ham_web_core::balun::BALUN_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${P.concepts} 概念 · ${P.ratios} 阻抗比 · ${P.tips} 要点 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('概念分类'), `${P.direction} 转换方向 · ${P.impl} 实现方式`, '设计板派生 · 只按原文语义分组', F.badge('派生')],
          [F.mono('变换读数'), '200 ÷ 4 → 50；292 ÷ 4 → ≈ 73；比值 ÷9 / ÷49 / ÷64', 'BALUN_RATIOS 原文数字 + 四则运算', F.badge('派生')],
          [F.mono('材质表'), `31 / 43 / 61 三档频段与用法`, 'BALUN_TIPS 第 1 条摘录', F.badge('原文摘录')],
          [F.mono('匝数尺'), '磁环 4–8 匝；空心 ugly balun 8–12 匝', 'BALUN_TIPS 第 2 条摘录', F.badge('原文摘录')],
          [F.mono('页尾自测'), '不出现：/balun 不在 topic_quiz::TOPIC_TOPS', 'ham_web_core::topic_quiz::page_top', F.badge('不适用')],
          [F.mono('相关主题'), '不出现：/balun 不在 related::RELATED', 'ham_web_core::related::RELATED', F.badge('不适用')],
          [F.mono('站内搜索'), '仅页面入口（注册表标题）；5 / 5 / 4 条知识条目未进索引', 'core::search::knowledge_index（未收录 /balun）', F.badge('现状')],
          [F.mono('多语言'), `${P.segments} 段正文经 kt_tracked 挂知识库词典（en / es；型号与公式不译）；页头标题 / 副标题与三段区块标题走 t()；本板英文小标只是设计标注`, 'data/knowledge-i18n/{en,es}/balun.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（balun_data_populated 断言：≥ 4 概念 / 5 比例 / 非空要点）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '本页不提供选型 / 匝数 / 阻抗计算；/tools 与 /smith 是工具页', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`转换示意、分组、端口条、变换读数、材质表、匝数尺与选型结论都是版式层：core 只有 ${P.concepts} 条概念 + ${P.ratios} 条阻抗比 + ${P.tips} 条要点（${P.segments} 段原文）；派生层不改写任何读数。`)}
    ${F.note('页尾两块由路由外壳按映射表决定；/balun 当前两处都未登记，本板如实画 0 块，不复制邻页内容。区块标题的英文小标（IDENTIFY / RATIO / BUILD）是设计标注，不是产品译文。')}
  `, { className: 's9-bn-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-bn-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 转换示意）→ 4 项读数 → 01 类型判读 → 02 阻抗比与用途 → 03 绕制与选型 → 页尾（0 块）→ 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.concepts} 条概念 + ${P.ratios} 条阻抗比 + ${P.tips} 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 计算 / 存储。`],
          ['相邻页面', '/feedline 天线匹配与馈线；/antennas 天线型式；/connectors 线材与连接器；/antenna-diy 天线 DIY（1:1 巴伦做法）；/smith 史密斯圆图（工具）。'],
          ['覆盖路由', '/balun · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-bn-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-bn-page">
    ${head}
    ${readout}
    ${identify}
    ${ratios}
    ${build}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
