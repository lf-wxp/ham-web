/* S9 CONSOLE · s9/src/pages/pg_power.js · 电源与电池（/power）页面级板
   功能基线：crates/app/src/pages/power.rs
   + crates/core/src/power.rs::{BATTERIES, POWER_TIPS}
   + 路由外壳追加的「自测 3 题」（/power → 基础）与「相关主题」3 条。
   版面：页头（身份 + 13.8V 母线屏 + 四档读法）→ 4 项读数
        → 01 电池柜（2 组 5 卡 + 单格电压尺）→ 02 母线台（三节点单线图 + 2 条口径）
        → 03 安全红线（2 条）→ 04 应急与存放（4 件套 + 3 条存放）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   5 种电池与 6 条要点都是 core 的逐字快照；分组、单格电压尺、母线单线图、
   安全红线的标题与应急四件套只服务扫读，原文整句仍在各条里。
   真实口径与差异见 docs/design/modern/s9-power-page-redesign.md。 */

/* crates/core/src/power.rs::BATTERIES（5 条：名称 / 电压 / 备注逐字照录）。
   group 只按电压口径归族；pb 是把电压串按「，」拆成两段供电压尺使用，整串仍照录在 voltage 里。
   cell 与 scale 是同一串里的单格 / 单节读数，scale 只用于 0–4V 电压尺定位，不新增电池数据。 */
S9.PW_BATTERIES = [
  {
    no: '01',
    group: 'pack',
    name: '铅酸电池',
    voltage: '单格 2V，常见 12V',
    cell: '2V',
    cellLabel: '单格',
    scale: 2,
    text: '便宜、电流大，但重、需防过放，应急电源常用。',
  },
  {
    no: '02',
    group: 'pack',
    name: '磷酸铁锂 LiFePO₄',
    voltage: '单节 3.2V，4 串约 12.8V',
    cell: '3.2V',
    cellLabel: '单节',
    scale: 3.2,
    text: '轻、寿命长、安全，业余便携电源首选。',
  },
  {
    no: '03',
    group: 'cell',
    name: '锂离子 Li-ion',
    voltage: '单节 3.7V',
    cell: '3.7V',
    cellLabel: '单节',
    scale: 3.7,
    text: '能量密度高，手台普遍使用，需保护板防过充过放。',
  },
  {
    no: '04',
    group: 'cell',
    name: '镍氢 NiMH',
    voltage: '单节 1.2V',
    cell: '1.2V',
    cellLabel: '单节',
    scale: 1.2,
    text: '可充电、较环保，记忆效应低。',
  },
  {
    no: '05',
    group: 'cell',
    name: '镍镉 NiCd',
    voltage: '单节 1.2V',
    cell: '1.2V',
    cellLabel: '单节',
    scale: 1.2,
    text: '耐过充、可大电流，但有记忆效应且含镉，已少用。',
  },
];

/* 两组顺序 = 12V 级成组 → 单节电芯；组内保持 core 源顺序。
   组名、英文与提示只从原文摘词，不新增化学或封装结论。 */
S9.PW_BATTERY_GROUPS = [
  {
    key: 'pack',
    name: '12V 级成组',
    en: '12V PACKS',
    tone: 'accent',
    hint: '常见 12V · 4 串约 12.8V',
    readHead: '电压尺 0–4V',
  },
  {
    key: 'cell',
    name: '单节电芯',
    en: 'SINGLE CELLS',
    tone: 'blue',
    hint: '单节标称 1.2–3.7V',
    readHead: '电压尺 0–4V',
  },
];

/* crates/core/src/power.rs::POWER_TIPS（6 条逐字照录）。
   02 / 03 / 04 三个区块只是把 6 条按读法归位：02 取 1–2 条、03 取 3–4 条、04 取 5–6 条；
   每条 tip 的整句仍出现在对应区块里，不拆分改写。 */
S9.PW_TIPS = [
  '多数业余电台按 13.8V 直流供电设计（对应 12V 铅酸浮充电压），直接接 13.8V 稳压电源。',
  '大功率发射时电流大，需用足够粗的电源线与可靠接头，避免压降与发热。',
  '电池严禁短路，短路会产生极大电流导致灼伤、起火甚至爆炸。',
  '锂电池充电需使用匹配的充电器与保护电路，过充过放都会损坏甚至起火。',
  '应急电源可选择汽车电瓶 + 太阳能板 + 充电控制器，注意正负极与熔断保护。',
  '长期存放电池应保持适当电量并定期补电，避免深度放电。',
];

/* 母线台的三节点：电源 / 线材与接头 / 电台；节点读数都从 tip 1–2 摘词。 */
S9.PW_BUS_NODES = [
  { key: 'source', no: '01', name: '电源', value: '13.8V', note: '12V 铅酸浮充电压' },
  { key: 'line', no: '02', name: '线材与接头', value: '足够粗', note: '可靠接头 · 避免压降与发热' },
  { key: 'radio', no: '03', name: '电台', value: '13.8V', note: '按 13.8V 直流供电设计' },
];

S9.PW_BUS_RULES = [
  {
    no: '01',
    key: '电压',
    title: '13.8V 直流',
    sub: '12V 铅酸浮充',
    text: S9.PW_TIPS[0],
  },
  {
    no: '02',
    key: '电流',
    title: '粗线 + 可靠接头',
    sub: '大功率发射电流大',
    text: S9.PW_TIPS[1],
  },
];

/* 安全红线：标题只从 tip 3–4 摘词，整句照录在 text 里。 */
S9.PW_SAFETY = [
  {
    no: '01',
    tag: 'DO NOT',
    verdict: '严禁',
    title: '短路',
    text: S9.PW_TIPS[2],
  },
  {
    no: '02',
    tag: 'CHECK',
    verdict: '必须',
    title: '匹配充电器 + 保护电路',
    text: S9.PW_TIPS[3],
  },
];

/* 应急四件套与存放三要求：词都来自 tip 5–6，不新增设备或阈值。 */
S9.PW_KIT = ['汽车电瓶', '太阳能板', '充电控制器', '熔断保护'];
S9.PW_STORAGE = ['适当电量', '定期补电', '避免深度放电'];

/* core::related::RELATED['/power'] 的三条目标（顺序即外壳展示顺序）。 */
S9.PW_RELATED = [
  { name: '电源供应', route: '/power-supply' },
  { name: '电子电路基础', route: '/electronics' },
  { name: '车载 / 移动电台', route: '/mobile' },
];

S9.PW_COUNT = {
  batteries: S9.PW_BATTERIES.length,
  pack: S9.PW_BATTERIES.filter(b => b.group === 'pack').length,
  cell: S9.PW_BATTERIES.filter(b => b.group === 'cell').length,
  groupsB: S9.PW_BATTERY_GROUPS.length,
  tips: S9.PW_TIPS.length,
  safety: S9.PW_SAFETY.length,
  kit: S9.PW_KIT.length,
  storage: S9.PW_STORAGE.length,
  related: S9.PW_RELATED.length,
  quiz: 3,
  segments: S9.PW_BATTERIES.length * 3 + S9.PW_TIPS.length,
  i18n: 20,
  search: S9.PW_BATTERIES.length + S9.PW_TIPS.length,
};

S9.pwPct = (v) => `${(Math.min(v, 4) / 4) * 100}%`;

/* 单格电压尺：0–4V 固定刻度，marker 位置只由原文的单格 / 单节读数换算。 */
S9.pwGauge = (b) => `<div class="s9-pw-gauge" role="img" aria-label="${escText(b.voltage)}，标在 0 到 4V 电压尺上">
  <div class="s9-pw-gauge-track" aria-hidden="true">
    <span class="s9-pw-gauge-fill" style="--pw-v:${S9.pwPct(b.scale)}"></span>
    <i class="s9-pw-gauge-dot" style="--pw-v:${S9.pwPct(b.scale)}"></i>
  </div>
  <div class="s9-pw-gauge-ticks s9-mono" aria-hidden="true"><span>0</span><span>1</span><span>2</span><span>3</span><span>4V</span></div>
</div>`;

S9.pwCell = (b) => {
  const group = S9.PW_BATTERY_GROUPS.find(g => g.key === b.group);
  return `<li class="s9-pw-cell" data-tone="${group?.tone || 'blue'}">
  <div class="s9-pw-cell-top">
    <span class="s9-pw-cell-no s9-mono">${escText(b.no)}</span>
    <b class="s9-pw-cell-name">${escText(b.name)}</b>
    <span class="s9-pw-cell-group s9-mono">${b.group === 'pack' ? '12V 级' : '单节'}</span>
  </div>
  <div class="s9-pw-cell-read">
    <b class="s9-pw-cell-volt s9-mono">${escText(b.cell)}</b>
    <span class="s9-pw-cell-unit">${escText(b.cellLabel)}</span>
  </div>
  ${S9.pwGauge(b)}
  <div class="s9-pw-cell-origin s9-mono"><span>原文电压</span>${escText(b.voltage)}</div>
  <p class="s9-pw-cell-desc">${escText(b.text)}</p>
</li>`;
};

S9.pwCellGroup = (g) => {
  const items = S9.PW_BATTERIES.filter(b => b.group === g.key);
  return `<div class="s9-pw-group" data-tone="${g.tone}" data-size="${items.length}">
  <div class="s9-pw-group-head">
    <span class="s9-pw-group-name">${escText(g.name)}</span>
    <span class="s9-pw-group-en s9-mono">${escText(g.en)}</span>
    <span class="s9-pw-group-count s9-mono">${items.length} 种</span>
  </div>
  <div class="s9-pw-group-hint">${escText(g.hint)}<span class="s9-mono">${escText(g.readHead)}</span></div>
  <ol class="s9-pw-cards">${items.map(S9.pwCell).join('')}</ol>
</div>`;
};

/* 母线单线图：三个节点 + 两段母线；只画 tip 1–2 的供电口径。 */
S9.pwBusNode = (n) => `<div class="s9-pw-snode" data-key="${n.key}">
  <span class="s9-pw-snode-no s9-mono">${escText(n.no)}</span>
  <span class="s9-pw-snode-name">${escText(n.name)}</span>
  <b class="s9-pw-snode-value s9-mono">${escText(n.value)}</b>
  <span class="s9-pw-snode-note">${escText(n.note)}</span>
</div>`;

S9.pwRule = (r) => `<li class="s9-pw-rule">
  <span class="s9-pw-rule-no s9-mono">${escText(r.no)}</span>
  <div class="s9-pw-rule-main">
    <div class="s9-pw-rule-head"><b>${escText(r.key)}</b><span class="s9-mono">${escText(r.title)}</span><i>${escText(r.sub)}</i></div>
    <p>${escText(r.text)}</p>
  </div>
</li>`;

S9.pwSafety = (s) => `<li class="s9-pw-line">
  <div class="s9-pw-line-top">
    <span class="s9-pw-line-tag s9-mono">${escText(s.tag)} · ${escText(s.no)}</span>
    <span class="s9-pw-line-verdict">${escText(s.verdict)}</span>
  </div>
  <b class="s9-pw-line-title">${escText(s.title)}</b>
  <p class="s9-pw-line-text">${escText(s.text)}</p>
</li>`;

S9.B.pg_power = () => {
  const P = S9.PW_COUNT;
  const contract = S9.routeDataContract('/power', 'equipment');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-pw-head" ${S9.attrI(1)}>
    <div class="s9-pw-head-main">
      <span class="s9-pw-kicker s9-mono">EQUIPMENT / POWER &amp; BATTERY</span>
      <div class="s9-pw-title-row">
        <h2 class="s9-h s9-pw-title">电源与电池</h2>
        <span class="s9-pw-title-en s9-mono">POWER &amp; BATTERIES</span>
        <span class="s9-pw-count s9-mono">${P.batteries} 电池 · ${P.tips} 要点 · ${P.segments} 段原文</span>
      </div>
      <p class="s9-pw-sub">电池类型 · 直流供电 · 应急电源</p>
      <p class="s9-pw-intro">只做静态速查：先按单格 / 单节读数认 ${P.batteries} 种电池，再看 13.8V 母线与线材口径，
        守住 ${P.safety} 条安全红线，最后按 ${P.kit} 件套备好应急电源、按 ${P.storage} 条要求存放电池。
        页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加；本页没有计算器，电池续航与发射占空比换算属于 /tools。</p>
      <div class="s9-pw-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-pw-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>认电池</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>看母线</span>
        <span role="listitem" data-tone="red"><b class="s9-mono">03</b>守红线</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">04</b>备应急</span>
      </div>
    </div>
    <div class="s9-pw-head-side">
      <div class="s9-pw-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}${F.tag('13.8V 母线')}</div>
      <div class="s9-pw-busboard" role="img" aria-label="13.8V 直流母线示意：电源经足够粗的电源线与可靠接头接到电台">
        <div class="s9-pw-bb-head"><span class="s9-mono">DC BUS / 直流母线</span><span class="s9-mono">DESIGN VALUE</span></div>
        <div class="s9-pw-bb-value"><b class="s9-mono">13.8</b><span class="s9-mono">V</span></div>
        <div class="s9-pw-bb-track" aria-hidden="true">
          <span class="s9-pw-bb-node"></span>
          <span class="s9-pw-bb-wire"></span>
          <span class="s9-pw-bb-node is-mid"></span>
          <span class="s9-pw-bb-wire"></span>
          <span class="s9-pw-bb-node"></span>
        </div>
        <div class="s9-pw-bb-labels s9-mono" aria-hidden="true"><span>电源</span><span>线材 · 接头</span><span>电台</span></div>
        <p class="s9-pw-bb-note">多数业余电台按 13.8V 直流供电设计，对应 12V 铅酸浮充电压。</p>
      </div>
      <p class="s9-pw-side-note">母线屏只是读法示意：读数与注记都来自 6 条要点，不读实时电压、电流或电池余量。</p>
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-pw-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-pw-readout-cell" data-tone="blue" role="listitem"><b class="s9-mono">${P.batteries}</b><span>种电池</span><i>${P.pack} 成组 · ${P.cell} 单节</i></div>
    <div class="s9-pw-readout-cell" data-tone="accent" role="listitem"><b class="s9-mono">${P.tips}</b><span>条要点</span><i>电压 · 线材 · 安全 · 应急</i></div>
    <div class="s9-pw-readout-cell" data-tone="gold" role="listitem"><b class="s9-mono">13.8V</b><span>标准母线</span><i>对应 12V 铅酸浮充</i></div>
    <div class="s9-pw-readout-cell" data-tone="green" role="listitem"><b class="s9-mono">${P.kit}</b><span>件应急套</span><i>电瓶 · 太阳能板 · 控制器 · 熔断</i></div>
  </div>`;

  /* ---------- 01 电池柜 ---------- */
  const rack = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pw-rack-h">电池柜：5 种电池，分 2 组</h3>
    <div class="s9-pw-groups">${S9.PW_BATTERY_GROUPS.map(S9.pwCellGroup).join('')}</div>
    <div class="s9-pw-foot">${F.note(`${P.batteries} 种按电压口径分成 ${P.groupsB} 组：12V 级成组 ${P.pack} 种、单节电芯 ${P.cell} 种；组内保持 core 源顺序。
      卡片大字与 0–4V 电压尺只取原文里的单格 / 单节读数，完整电压串仍照录在「原文电压」行；备注句逐字照录 core。`)}</div>
  `, { className: 's9-pw-rack', attrs: `aria-labelledby="pw-rack-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 电池柜 / CELL RACK', `${P.batteries} 种 · ${P.groupsB} 组 · 原文照录`) })}`;

  /* ---------- 02 母线台 ---------- */
  const bus = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pw-bus-h">母线台：电源、线材与接头、电台三节点与 2 条供电口径</h3>
    <div class="s9-pw-schematic">
      ${S9.pwBusNode(S9.PW_BUS_NODES[0])}
      <div class="s9-pw-wire" aria-hidden="true"><span class="s9-pw-wire-line"></span><i class="s9-mono">DC</i></div>
      ${S9.pwBusNode(S9.PW_BUS_NODES[1])}
      <div class="s9-pw-wire" aria-hidden="true"><span class="s9-pw-wire-line"></span><i class="s9-mono">DC</i></div>
      ${S9.pwBusNode(S9.PW_BUS_NODES[2])}
    </div>
    <ol class="s9-pw-rules">${S9.PW_BUS_RULES.map(S9.pwRule).join('')}</ol>
    <div class="s9-pw-foot">${F.note('三节点与两段母线只表达 tip 1–2 的供电关系：13.8V 稳压电源 / 12V 铅酸浮充、足够粗的电源线与可靠接头、按 13.8V 设计的电台；不画熔断、极性与线径数值，这些只出现在 04 应急段。本板不提供电流、压降或线径计算。')}</div>
  `, { className: 's9-pw-bus', attrs: `aria-labelledby="pw-bus-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 母线台 / 13.8V BUS', '三节点单线图 · 2 条口径 · 原文照录') })}`;

  /* ---------- 03 安全红线 ---------- */
  const safety = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pw-safety-h">安全红线：短路与锂电池充电 2 条</h3>
    <ol class="s9-pw-lines">${S9.PW_SAFETY.map(S9.pwSafety).join('')}</ol>
    <div class="s9-pw-foot">${F.note('两条红线的「严禁 / 必须」是原文语气的摘要，整句仍逐字保留在卡片里；本页不给保护板型号、充电电流、电压阈值或熔断规格。')}</div>
  `, { className: 's9-pw-safety', attrs: `aria-labelledby="pw-safety-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 安全红线 / RED LINES', `${P.safety} 条 · 原文照录 · 不折算阈值`) })}`;

  /* ---------- 04 应急与存放 ---------- */
  const kit = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="pw-kit-h">应急与存放：应急电源四件套与长期存放三条要求</h3>
    <div class="s9-pw-kit-grid">
      <div class="s9-pw-kit-main" data-tone="green">
        <div class="s9-pw-kit-head"><span class="s9-pw-kit-no s9-mono">05</span><b>应急电源组合</b><span class="s9-pw-kit-flag s9-mono">可选择</span></div>
        <ol class="s9-pw-kit-slots">
          ${S9.PW_KIT.map((item, i) => `<li class="s9-pw-kit-slot"><span class="s9-pw-kit-idx s9-mono">${String(i + 1).padStart(2, '0')}</span><b>${escText(item)}</b></li>`).join('')}
        </ol>
        <p class="s9-pw-kit-note">注意正负极与熔断保护。</p>
        <p class="s9-pw-kit-origin s9-mono"><span>原文</span>${escText(S9.PW_TIPS[4])}</p>
      </div>
      <div class="s9-pw-store" data-tone="gold">
        <div class="s9-pw-kit-head"><span class="s9-pw-kit-no s9-mono">06</span><b>长期存放</b><span class="s9-pw-kit-flag s9-mono">三条要求</span></div>
        <div class="s9-pw-store-chips">${S9.PW_STORAGE.map(s => `<span>${escText(s)}</span>`).join('')}</div>
        <p class="s9-pw-kit-origin s9-mono"><span>原文</span>${escText(S9.PW_TIPS[5])}</p>
      </div>
    </div>
    <div class="s9-pw-foot">${F.note('四件套与三条要求都是 tip 5–6 的名词摘录：不补电池容量、太阳能板功率、控制器型号或存放百分比；「可选择」表示应急电源的一种组合，不是唯一接法。')}</div>
  `, { className: 's9-pw-kit', attrs: `aria-labelledby="pw-kit-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('04 应急与存放 / EMERGENCY &amp; STORAGE', `${P.kit} 件套 · ${P.storage} 条存放要求`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-pw-after-body">
      <div class="s9-pw-after-cell">
        <div class="s9-pw-after-head">
          <span class="s9-pw-after-no s9-mono">01</span>
          <span class="s9-pw-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-pw-after-figure"><span class="s9-pw-after-num s9-mono">3</span><span class="s9-pw-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /power → 基础 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-pw-after-cell">
        <div class="s9-pw-after-head">
          <span class="s9-pw-after-no s9-mono">02</span>
          <span class="s9-pw-after-flag s9-mono">静态登记</span>
        </div>
        <div class="s9-pw-after-figure"><span class="s9-pw-after-num s9-mono">${P.related}</span><span class="s9-pw-after-unit s9-mono">条</span></div>
        <h3>相关主题</h3>
        <div class="s9-pw-topics">${S9.PW_RELATED.map(t => F.tag(t.name)).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-pw-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-pw-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-pw-wiremap" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-pw-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-pw-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-pw-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 340px 母线屏；读数 4 格；01 两组纵排（2 / 3 卡）；02 三节点横排 + 2 条口径；03 两条并排；04 应急 1.15fr + 存放 .85fr；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，母线屏整宽；读数 2 × 2；01 卡 2 列；02 单线图横排、口径 1 列；03 两列（≤ 900 单列）；04 上下排；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '母线屏整宽；读数 2 × 2；01 单列；02 节点纵排；03 单列；04 单列；页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题 3 条由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-pw-layouts-foot">${F.note('本页没有筛选、排序、详情、输入或本地存储；电池柜、母线图、安全线与应急链只重排章节，不改变数据。版式只重排，不改变 01 → 04 的读法顺序。')}</div>
  `, { className: 's9-pw-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-pw-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '标题 / 副标题 / 分组 / 签名', 'knowledge.json · shell.json · registry.rs · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('电池'), `${P.batteries} 种：名称 / 电压 / 备注`, 'ham_web_core::power::BATTERIES', F.badge('静态数据', 'accent')],
          [F.mono('供电要点'), `${P.tips} 条：电压 / 电流 / 安全 / 应急 / 存放`, 'ham_web_core::power::POWER_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('分组'), `${P.groupsB} 组：12V 级成组 ${P.pack} / 单节电芯 ${P.cell}`, '设计板派生 · 只按原文电压口径归组', F.badge('派生')],
          [F.mono('单格电压尺'), `${P.batteries} 条 0–4V 定位标记`, 'BATTERIES 电压串摘录 · 完整串仍保留', F.badge('原文摘录')],
          [F.mono('母线台'), '3 节点：电源 / 线材与接头 / 电台', 'POWER_TIPS[0..1] 摘词 · 不画线径与压降', F.badge('原文摘录')],
          [F.mono('安全红线'), `${P.safety} 条：短路 / 锂电池充电`, 'POWER_TIPS[2..3] · 严禁 / 必须为语气摘要', F.badge('原文摘录')],
          [F.mono('应急套'), `${P.kit} 件：汽车电瓶 / 太阳能板 / 充电控制器 / 熔断保护`, 'POWER_TIPS[4] 名词摘录', F.badge('原文摘录')],
          [F.mono('存放要求'), `${P.storage} 条：适当电量 / 定期补电 / 避免深度放电`, 'POWER_TIPS[5] 名词摘录', F.badge('原文摘录')],
          [F.mono('页面头计数'), `${P.batteries} 电池 · ${P.tips} 要点 · ${P.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('页尾自测'), '/power → 基础，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), `${P.related} 条：电源供应 · 电子电路基础 · 车载 / 移动电台`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条：${P.batteries} 条电池 + ${P.tips} 条要点`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段正文（${P.i18n} 组唯一词条，en / es）；标题 / 副标题 / 区块标题走 t()`, 'data/knowledge-i18n/{en,es}/power.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（power_data_populated 断言：电池 ≥ 4 / 要点 ≥ 4）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '本页不代算续航、电流、线径或压降；计算器属于 /tools 的 battery-runtime / duty-power', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`分组、电压尺、母线单线图、红线语气摘要与应急四件套都是版式层：core 只有 ${P.batteries} 种电池（${P.batteries * 3} 段）与 ${P.tips} 条要点（${P.tips} 段），共 ${P.segments} 段原文；派生层不改写任何读数。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标（CELL RACK / 13.8V BUS / RED LINES / EMERGENCY & STORAGE）是设计标注，不是产品译文。')}
  `, { className: 's9-pw-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-pw-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 母线屏 + 四档读法）→ 4 项读数 → 01 电池柜 → 02 母线台 → 03 安全红线 → 04 应急与存放 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.batteries} 种电池 + ${P.tips} 条要点 + 1 张母线示意图 + 1 套应急组合；无搜索 / 筛选 / 详情 / 存储 / 计算器。`],
          ['相邻页面', '/power-supply 电源供应；/electronics 电子电路基础；/mobile 车载 / 移动电台；/tools 的电池续航与占空比工具不在本页。'],
          ['覆盖路由', '/power · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-pw-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TOOLS', 'tools 族 · 静态速查 · 无输入') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-pw-page">
    ${head}
    ${readout}
    ${rack}
    ${bus}
    ${safety}
    ${kit}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
