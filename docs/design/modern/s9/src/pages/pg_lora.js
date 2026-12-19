/* S9 CONSOLE · s9/src/pages/pg_lora.js · LoRa / Meshtastic / AREDN（/lora）页面级板
   功能基线：crates/app/src/pages/lora.rs
   + crates/core/src/lora_knowledge.rs::{LORA_CONCEPTS, LORA_PARAMS, LORA_COMPLIANCE, LORA_TIPS}
   版面：页头（三层数据网 / LAYER STACK）→ 身份三读（LoRa / Meshtastic / AREDN）
        → 调制台（SF / BW / CR 三旋钮 + SF7–SF12 阶梯 + 低速率优化）
        → 频段与法律身份（嵌套 ISM 子段的频段尺 + 4 张身份卡）
        → 操作底线（5 条）→ 页尾（0 外壳块）→ 版式 / 契约 / 族级参考。

   6 概念、4 行调制参数、4 行合规差异与 5 条要点都是 crates/core 的逐字快照。
   身份拆分、SF 阶梯的 2^SF 码片与相对速率、频段尺与三个小图只是呈现派生：原文整句仍在各卡与各行里。
   页面本身没有输入、判分、筛选、详情、存储或请求；/lora 未登记自测与相关主题，页尾只说明「不出现」。
   真实口径与差异见 docs/design/modern/s9-lora-page-redesign.md。 */

/* crates/core/src/lora_knowledge.rs::LORA_CONCEPTS（6 条，字段逐字照录）。
   前三条是三种技术的身份，后三条（SF / BW / CR）移到调制台，避免与参数表重复。 */
S9.LOR_IDENTITIES = [
  {
    name: 'LoRa',
    latin: 'LONG RANGE',
    role: '调制',
    identity: '随频段',
    tone: 'blue',
    glyph: 'chirp',
    text: 'Long Range，线性调频扩频（CSS）调制：每个符号包含多个码片，以低速换远距离与低功耗，典型速率约 0.3–50 kbps。',
    facts: ['CSS', '0.3–50 kbps', '低速换距离'],
  },
  {
    name: 'Meshtastic',
    latin: 'MESH',
    role: '组网',
    identity: '多为免执照 · 微功率',
    tone: 'green',
    glyph: 'mesh',
    text: '基于 LoRa 的开源离网网状通信项目，用廉价 LoRa 模块组网，适合无基础设施的场景；多工作在免执照的 ISM / 微功率频段。',
    facts: ['开源', '离网', 'ISM / 微功率'],
  },
  {
    name: 'AREDN',
    latin: 'AMATEUR RADIO EMERGENCY DATA NETWORK',
    role: '骨干',
    identity: '业余执照',
    tone: 'gold',
    glyph: 'backbone',
    text: 'Amateur Radio Emergency Data Network：在 2.4 / 5.8 GHz 用改固件的商用 Wi-Fi 设备搭高速数据网，用于应急通信骨干，需要业余执照。',
    facts: ['2.4 / 5.8 GHz', '改固件 Wi-Fi', '应急骨干'],
  },
];

/* crates/core/src/lora_knowledge.rs::LORA_PARAMS（4 条 × 3 字段，逐字照录）。
   前三条与概念 4–6 合并成「三个旋钮」：是什么（概念）+ 取值 + 取舍（参数表）。 */
S9.LOR_KNOBS = [
  {
    key: 'SF',
    term: '扩频因子 SF',
    name: '扩频因子',
    latin: 'SPREADING FACTOR',
    value: '7–12',
    what: '每个符号包含 2^SF 个码片；SF 越大越抗噪、越慢，SF7 最快、SF12 传得最远。',
    trade: '带宽不变时，SF 每升一级，灵敏度提高约 2.5 dB、符号速率减半：SF 越大传得越远但越慢。',
    glyph: 'sf',
  },
  {
    key: 'BW',
    term: '带宽 BW',
    name: '带宽',
    latin: 'BANDWIDTH',
    value: '62.5–500 kHz',
    what: '调制带宽（kHz）；越宽速率越高、灵敏度越低。',
    trade: '越宽速率越高、灵敏度越低；越窄越抗噪但越慢。',
    glyph: 'bw',
  },
  {
    key: 'CR',
    term: '编码率 CR',
    name: '编码率',
    latin: 'CODING RATE',
    value: '4/5、4/6、4/7、4/8',
    what: '前向纠错的冗余比例，从 4/5 到 4/8；冗余越少越快、越容易被干扰破坏。',
    trade: '冗余越少越快、越容易被干扰破坏。',
    glyph: 'cr',
  },
];

/* 与产品页同取 125 kHz 示例，低速率优化看符号周期是否超过 16 ms。 */
S9.LOR_SF_STEPS = [7, 8, 9, 10, 11, 12].map((sf, i) => ({
  sf: `SF${sf}`,
  chips: String(2 ** sf),
  speed: i === 0 ? '1×' : `1/${2 ** i}`,
  low: 2 ** sf / 125000 > 0.016,
}));

/* crates/core/src/lora_knowledge.rs::LORA_PARAMS 第 4 条（低速率优化），逐字照录。 */
S9.LOR_LOW_RATE = {
  value: '符号时间 > 16 ms 时建议开启（125 kHz 下即 SF11 / SF12）',
  why: '符号时间太长时，晶振误差会让收发失同步；开启可纠正长时间符号的漂移。',
};

/* crates/core/src/lora_knowledge.rs::LORA_COMPLIANCE（4 条 × 3 字段，逐字照录）。
   tone 是呈现派生：需执照 gold、免执照 green、境外 muted。 */
S9.LOR_BANDS = [
  {
    range: '430–440',
    unit: 'MHz',
    identity: '业余业务（次要业务）',
    license: '需执照',
    tone: 'gold',
    power: '功率按执照等级',
    desc: '需业余执照，功率按执照等级；用 LoRa 技术在此频段通信同样需要执照。',
    mark: 'licensed',
  },
  {
    range: '433.05–434.79',
    unit: 'MHz',
    identity: 'ISM / 通用微功率设备',
    license: '免执照',
    tone: 'green',
    power: '功率极低（毫瓦级）',
    desc: '免执照，功率极低（毫瓦级）；具体限值以工信部现行规定为准。',
    mark: 'ism',
  },
  {
    range: '470–510',
    unit: 'MHz',
    identity: 'LoRa 民用计量仪表类微功率设备',
    license: '免执照',
    tone: 'green',
    power: '≤ 50 mW（e.r.p.）',
    desc: '免执照，发射功率 ≤ 50 mW（e.r.p.）；限无线抄表等组网用途。',
    mark: 'metering',
  },
  {
    range: '868 / 915',
    unit: 'MHz',
    identity: '欧美 LoRa 常用频段',
    license: '不适用',
    tone: 'muted',
    power: '中国大陆不适用',
    desc: '中国大陆不适用，不要套用。',
    mark: 'abroad',
  },
];

/* crates/core/src/lora_knowledge.rs::LORA_TIPS（5 条，顺序照录）。 */
S9.LOR_TIPS = [
  'LoRa 以低速换远距离与低功耗，适合传感器、短报文、位置上报，不适合语音和视频。',
  'Meshtastic 走免执照的微功率频段：功率受限、通信不加密，别当高可用或保密链路用。',
  'AREDN 是业余高速数据骨干，需要执照，用于应急通信的站点互联。',
  '同一段 430–440 MHz 里，业余台（次要业务、需执照、可大功率）与微功率设备（免执照、毫瓦级）并存，法律身份不能混用。',
  '频率与功率以工信部现行规定为准，国外常用的 868 / 915 MHz 不能照搬到国内。',
];

/* 要点标签是呈现派生；正文保持原文顺序。 */
S9.LOR_TIP_TAGS = ['用途', '边界', '网络角色', '并存', '时效'];

S9.lorPoints = (fn, x0, x1, step = 2) => {
  const pts = [];
  for (let x = x0; x <= x1; x += step) pts.push(`${x},${fn(x).toFixed(1)}`);
  return pts.join(' ');
};

S9.lorGlyph = (kind) => {
  if (kind === 'chirp') {
    return `<svg class="s9-lor-glyph-svg" viewBox="0 0 80 48" fill="none" aria-hidden="true">
      <path class="s9-lor-glyph-axis" d="M8 40h64M8 40V8"></path>
      <polyline class="s9-lor-glyph-line" points="${S9.lorPoints((x) => 24 - 8 * Math.sin(0.06 * x + 0.0022 * x * x), 8, 72)}"></polyline>
      <path class="s9-lor-glyph-arrow" d="M64 13l6-3v6z"></path>
    </svg>`;
  }
  if (kind === 'mesh') {
    const nodes = [[40, 24], [18, 12], [62, 12], [20, 38], [62, 38]];
    const links = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [3, 4]]
      .map(([a, b]) => `<line class="s9-lor-glyph-link" x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}"></line>`)
      .join('');
    const dots = nodes.map(([x, y], i) => `<circle class="s9-lor-glyph-node" data-hub="${i === 0 ? 1 : 0}" cx="${x}" cy="${y}" r="${i === 0 ? 4 : 2.8}"></circle>`).join('');
    return `<svg class="s9-lor-glyph-svg" viewBox="0 0 80 48" fill="none" aria-hidden="true">${links}${dots}</svg>`;
  }
  return `<svg class="s9-lor-glyph-svg" viewBox="0 0 80 48" fill="none" aria-hidden="true">
    <rect class="s9-lor-glyph-box" x="8" y="20" width="14" height="12" rx="1"></rect>
    <rect class="s9-lor-glyph-box" x="58" y="20" width="14" height="12" rx="1"></rect>
    <path class="s9-lor-glyph-link" d="M22 24h36M22 28h36"></path>
    <path class="s9-lor-glyph-arc" d="M16 16c8-8 12-8 20 0s12 8 20 0"></path>
    <circle class="s9-lor-glyph-node" cx="40" cy="26" r="2.8"></circle>
  </svg>`;
};

S9.lorKnobGlyph = (kind) => {
  if (kind === 'sf') {
    const steps = S9.LOR_SF_STEPS.map((s, i) => `<div class="s9-lor-sf-step" data-low="${s.low ? 1 : 0}">
      <span class="s9-lor-sf-chips s9-mono">${s.chips}</span>
      <span class="s9-lor-sf-bar" style="--h:${18 + i * 8}px"></span>
      <span class="s9-lor-sf-label s9-mono">${s.sf}</span>
      <span class="s9-lor-sf-speed s9-mono">${s.speed}</span>
    </div>`).join('');
    return `<div class="s9-lor-sf" role="img" aria-label="SF7 到 SF12 的扩频因子阶梯：每符号码片数按 2 的 SF 次方增加，符号速率每级减半；带宽为 125 kHz 时，SF11、SF12 建议开启低速率优化">
      <div class="s9-lor-sf-head">
        <div class="s9-lor-sf-ends-row"><span class="s9-lor-sf-ends s9-mono">SF7 · 最快</span><span class="s9-lor-sf-ends s9-mono">SF12 · 最远</span></div>
        <span class="s9-lor-sf-axis s9-mono">每符号 2^SF 个码片 · 每级约 +2.5 dB，符号速率减半。125 kHz 下金色柱表示建议开启低速率优化。</span>
      </div>
      <div class="s9-lor-sf-plot">${steps}</div>
    </div>`;
  }
  if (kind === 'bw') {
    return `<div class="s9-lor-bw" role="img" aria-label="带宽示意：越宽速率越高、灵敏度越低；越窄越抗噪但越慢">
      <div class="s9-lor-bw-bar"><span class="s9-lor-bw-fill"></span></div>
      <div class="s9-lor-bw-scale s9-mono"><span>62.5 kHz · 窄</span><span>500 kHz · 宽</span></div>
      <div class="s9-lor-bw-dir"><span>速率 ↑</span><span>灵敏度 ↓</span></div>
      <div class="s9-lor-bw-ends"><span><b>窄端</b>更抗噪、更慢</span><span><b>宽端</b>更高速、灵敏度更低</span></div>
    </div>`;
  }
  const rows = [5, 6, 7, 8].map((total, i) => {
    const cells = Array.from({ length: total }, (_, j) => `<i data-redundant="${j >= 4 ? 1 : 0}"></i>`).join('');
    return `<div class="s9-lor-cr-row">
      <span class="s9-lor-cr-rate s9-mono">4/${total}</span>
      <span class="s9-lor-cr-cells">${cells}</span>
      <span class="s9-lor-cr-note">${i === 0 ? '冗余少 · 快' : i === 3 ? '冗余多 · 抗干扰' : ''}</span>
    </div>`;
  }).join('');
  return `<div class="s9-lor-cr" role="img" aria-label="编码率示意：4/5 到 4/8，冗余比例越高，纠错能力越强、有效速率越低">
    <div class="s9-lor-cr-head s9-mono"><span>4 个数据位</span><span>+ 1 → 4 个冗余位 · 示意</span></div>
    ${rows}
  </div>`;
};

/* 频段尺：430–440 内的 ISM 子段按 433.05–434.79 在 430–440 中的位置等比放置；
   430→915 的轴距不按频率等比，只示意归属关系。 */
S9.lorBandRail = () => `<div class="s9-lor-rail" role="img" aria-label="频段尺示意：430–440 MHz 业余业务需执照，内含 433.05–434.79 MHz ISM 免执照微功率；470–510 MHz 为 LoRa 民用计量微功率；868 / 915 MHz 为中国大陆不适用的欧美频段">
  <div class="s9-lor-rail-row">
    <div class="s9-lor-rail-seg" data-tone="gold" data-span="10">
      <span class="s9-lor-rail-band s9-mono">430–440</span>
      <span class="s9-lor-rail-role">业余 · 需执照</span>
      <span class="s9-lor-rail-inner" data-tone="green" style="left:30.5%;width:17.4%"></span>
    </div>
    <span class="s9-lor-rail-gap" aria-hidden="true">···</span>
    <div class="s9-lor-rail-seg" data-tone="green" data-span="18">
      <span class="s9-lor-rail-band s9-mono">470–510</span>
      <span class="s9-lor-rail-role">LoRa 计量 · 免执照</span>
    </div>
    <span class="s9-lor-rail-gap" aria-hidden="true">···</span>
    <div class="s9-lor-rail-seg s9-lor-rail-seg--abroad" data-tone="muted" data-span="8">
      <span class="s9-lor-rail-band s9-mono">868 / 915</span>
      <span class="s9-lor-rail-role">境外 · 不适用</span>
    </div>
  </div>
  <div class="s9-lor-rail-caption"><span class="s9-lor-rail-pin" aria-hidden="true"></span>433.05–434.79 MHz 内嵌在 430–440 MHz 业余段内 · 免执照微功率；同段并存，法律身份不能混用。</div>
  <div class="s9-lor-rail-legend">
    <span><i data-tone="gold"></i>需执照</span>
    <span><i data-tone="green"></i>免执照</span>
    <span><i data-tone="muted"></i>境外 · 不适用</span>
    <span class="s9-lor-rail-note">非等比 · 仅示意位置</span>
  </div>
</div>`;

S9.B.pg_lora = () => {
  const identities = S9.LOR_IDENTITIES;
  const knobs = S9.LOR_KNOBS;
  const bands = S9.LOR_BANDS;
  const tips = S9.LOR_TIPS;
  const contract = S9.routeDataContract('/lora', 'modes');
  const count = `${identities.length + knobs.length} 概念 · ${knobs.length + 1} 参数 · ${bands.length} 频段 · ${tips.length} 要点`;

  const layerRows = [
    { no: '03', name: 'AREDN', role: '骨干', identity: '业余执照', tone: 'gold', meta: '2.4 / 5.8 GHz' },
    { no: '02', name: 'Meshtastic', role: '组网', identity: '多为免执照 · 微功率', tone: 'green', meta: 'ISM' },
    { no: '01', name: 'LoRa', role: '调制', identity: '随频段', tone: 'blue', meta: 'CSS' },
  ].map((l) => `<div class="s9-lor-layer" role="listitem" data-tone="${l.tone}">
    <span class="s9-lor-layer-no s9-mono" aria-hidden="true">${l.no}</span>
    <span class="s9-lor-layer-dot" aria-hidden="true"></span>
    <div class="s9-lor-layer-body"><b>${l.name}</b><i>${l.role} · ${l.meta}</i></div>
    <span class="s9-lor-layer-id">${l.identity}</span>
  </div>`).join('');

  const head = `<div class="s9-lor-head" ${S9.attrI(1)}>
    <div class="s9-lor-head-main">
      <span class="s9-lor-kicker s9-mono">MODES / DATA NETWORKS</span>
      <div class="s9-lor-title-row">
        <h2 class="s9-h s9-lor-title">LoRa / Meshtastic / AREDN</h2>
        <span class="s9-lor-title-en s9-mono">DATA NET</span>
        <span class="s9-lor-count s9-mono">${count}</span>
      </div>
      <p class="s9-lor-sub">低功耗广域 LoRa、离网网状网与业余高速数据网</p>
      <p class="s9-lor-scope">只做三种数据网络技术的入门与国内合规口径：核心概念、LoRa 调制参数、频段与法律身份、操作要点；不展开设备选购、固件配置、组网参数或电台申报流程。本路由未登记自测与相关主题。</p>
    </div>
    <div class="s9-lor-head-side">
      <div class="s9-lor-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-lor-monitor">
        <div class="s9-lor-monitor-head"><span>三种数据网 / THREE DATA NETS</span><span class="s9-mono">03–01</span></div>
        <div class="s9-lor-stack" role="list" aria-label="三种数据网技术">${layerRows}</div>
        <p class="s9-lor-monitor-note">三者不是同一套协议栈：LoRa 是调制，Meshtastic 是网状网，AREDN 是骨干网；能不能发射，由频段与执照决定。</p>
      </div>
    </div>
  </div>`;

  const identityCard = (item, i) => `<article class="s9-lor-identity" data-tone="${item.tone}">
    <header class="s9-lor-identity-head">
      <span class="s9-lor-identity-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-lor-identity-role">${item.role}</span>
      <span class="s9-lor-identity-id">${item.identity}</span>
    </header>
    <div class="s9-lor-identity-main">
      <div class="s9-lor-glyph" data-glyph="${item.glyph}">${S9.lorGlyph(item.glyph)}</div>
      <div class="s9-lor-identity-text">
        <h3 class="s9-lor-identity-name">${escText(item.name)}<i class="s9-mono">${escText(item.latin)}</i></h3>
        <p>${escText(item.text)}</p>
      </div>
    </div>
    <footer class="s9-lor-identity-facts">${item.facts.map((f) => `<span>${escText(f)}</span>`).join('')}</footer>
  </article>`;

  const identitiesPanel = `${F.panel('', '', `
    <div class="s9-lor-identities">${identities.map(identityCard).join('')}</div>
    <div class="s9-lor-panel-foot">${F.note('三条技术条目与说明逐字照录 core；角色（调制 / 组网 / 骨干）与身份标签是呈现派生；三个图标只表示形态（CSS / 网状 / 骨干），不是实测图。SF / BW / CR 三条概念不在此重复，移到下一块的三个旋钮，与取值、取舍同屏。')}</div>
  `, { className: 's9-lor-identities-panel', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('身份三读 / THREE IDENTITIES', '3 技术 · 6 概念去重') })}`;

  const knobCard = (k, i) => `<article class="s9-lor-knob" data-key="${k.key}">
    <header class="s9-lor-knob-head">
      <span class="s9-lor-knob-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <h3 class="s9-lor-knob-name" data-term="${escText(k.term)}">${escText(k.name)} <b class="s9-mono">${k.key}</b></h3>
      <span class="s9-lor-knob-latin s9-mono">${k.latin}</span>
    </header>
    <div class="s9-lor-knob-value"><span>取值</span><b class="s9-mono">${escText(k.value)}</b></div>
    ${S9.lorKnobGlyph(k.glyph)}
    <div class="s9-lor-knob-text">
      <span class="s9-lor-field-label">是什么</span>
      <p class="s9-lor-field-value">${escText(k.what)}</p>
    </div>
    <div class="s9-lor-knob-text">
      <span class="s9-lor-field-label">取舍</span>
      <p class="s9-lor-field-value">${escText(k.trade)}</p>
    </div>
  </article>`;

  const benchPanel = `${F.panel('', '', `
    <div class="s9-lor-bench">
      ${knobs.map(knobCard).join('')}
    </div>
    <div class="s9-lor-lowrate">
      <div class="s9-lor-lowrate-head">
        <span class="s9-lor-lowrate-badge">低速优化</span>
        <span class="s9-lor-lowrate-value">${escText(S9.LOR_LOW_RATE.value)}</span>
      </div>
      <p class="s9-lor-lowrate-why">${escText(S9.LOR_LOW_RATE.why)}</p>
    </div>
    <div class="s9-lor-panel-foot">${F.note('SF 阶梯按每符号 2^SF 个码片计算，符号速率以 SF7 为基准；带宽梯度与编码率格子只表示方向；四行参数的取值与取舍逐字照录 core。')}</div>
  `, { className: 's9-lor-bench-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('调制台 / MODULATION BENCH', '3 旋钮 + SF 阶梯 · 4 参数') })}`;

  const bandCard = (b, i) => `<article class="s9-lor-band" data-tone="${b.tone}">
    <header class="s9-lor-band-head">
      <span class="s9-lor-band-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-lor-band-range s9-mono"><b>${b.range}</b><i>${b.unit}</i></span>
      <span class="s9-lor-band-license" data-tone="${b.tone}">${b.license}</span>
    </header>
    <div class="s9-lor-band-meta">
      <span class="s9-lor-band-identity">${escText(b.identity)}</span>
      <span class="s9-lor-band-power"><i>功率 / 适用</i>${escText(b.power)}</span>
    </div>
    <p class="s9-lor-band-text">${escText(b.desc)}</p>
  </article>`;

  const bandsPanel = `${F.panel('', '', `
    ${S9.lorBandRail()}
    <div class="s9-lor-bands">${bands.map(bandCard).join('')}</div>
    <div class="s9-lor-panel-foot">${F.note('频段、法律身份、执照与功率、用途逐字照录 core；频谱尺只示意相对位置与嵌套关系，不按 430→915 等比；430–440 内的 ISM 子段按 433.05–434.79 在 430–440 中的位置等比放置。同段并存的法律身份见要点 04。')}</div>
  `, { className: 's9-lor-bands-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('频段与法律身份 / BAND & LICENSE', '4 频段 · 需执照 1 · 免执照 2 · 境外 1') })}`;

  const tipRow = (text, i) => `<article class="s9-lor-tip" data-tip="${i + 1}">
    <span class="s9-lor-tip-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-lor-tip-tag">${S9.LOR_TIP_TAGS[i]}</span>
    <p class="s9-lor-tip-text">${escText(text)}</p>
  </article>`;

  const tipsPanel = `${F.panel('', '', `
    <div class="s9-lor-tips">${tips.map(tipRow).join('')}</div>
    <div class="s9-lor-panel-foot">${F.note('标签（用途 / 边界 / 网络角色 / 并存 / 时效）是呈现派生；5 条正文逐字照录 core，顺序不变。')}</div>
  `, { className: 's9-lor-tips-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('操作底线 / KEY POINTS', '5 条 · 原文顺序') })}`;

  const afterPanel = `${F.panel('', '', `
    <div class="s9-lor-after-body">
      <div class="s9-lor-after-cell">
        <span class="s9-lor-after-no s9-mono">01</span>
        <div class="s9-lor-after-main"><h3>自测</h3><span class="s9-lor-after-state">未登记</span></div>
        <p class="s9-note">/lora 不在 topic_quiz::TOPIC_TOPS 中；路由外壳不追加自测块。</p>
      </div>
      <div class="s9-lor-after-cell">
        <span class="s9-lor-after-no s9-mono">02</span>
        <div class="s9-lor-after-main"><h3>相关主题</h3><span class="s9-lor-after-state">未登记</span></div>
        <p class="s9-note">/lora 不在 related::RELATED 中；路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-lor-after-cell">
        <span class="s9-lor-after-no s9-mono">03</span>
        <div class="s9-lor-after-main"><h3>站点页脚</h3><span class="s9-lor-after-state">外壳承担</span></div>
        <p class="s9-note">页面未调用 use_no_site_footer，页脚由站点外壳承担；设计板不画页脚。</p>
      </div>
    </div>
    <div class="s9-lor-panel-foot">${F.note('本页页尾没有自测与相关主题；这里只标「不出现」，不为设计板补假块。')}</div>
  `, { className: 's9-lor-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '0 外壳块 · 站点页脚') })}`;

  const wire = (kind) => `<div class="s9-lor-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind) => `<div class="s9-lor-layout" data-tone="${tone || ''}">
    ${F.tag(label, tone ? { tone } : {})}
    <h3>${title}</h3>
    ${wire(kind)}
    <p class="s9-lor-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-lor-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右身份梯；身份 3 卡横排；调制台 SF / BW / CR 三旋钮同排，低速优化通栏；频段尺 + 2×2 身份卡；要点 5 行；页尾 3 格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '1024 设计板内容宽 698px：身份梯移到页头下方横排；身份卡单列；调制台 SF 通栏 + BW / CR 两列；频段卡 2 列；要点行保持 序号 / 标签 / 正文。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '堆栈收起；身份卡、旋钮、频段卡、页尾卡全部纵排；SF 阶梯保留 6 列但压缩字号；无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '0 外壳块', '自测与相关主题未登记；站点页脚由外壳承担，设计板不画。', 'after')}
    </div>
    <div class="s9-lor-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-lor-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-lor-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), '6 条（名称 + 说明）：LoRa / Meshtastic / AREDN / SF / BW / CR', 'ham_web_core::lora_knowledge::LORA_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('LoRa 调制参数'), '4 条 × 3 字段：参数 / 取值 / 取舍', 'ham_web_core::lora_knowledge::LORA_PARAMS', F.badge('静态数据', 'accent')],
          [F.mono('合规差异'), '4 条 × 3 字段：频段 / 法律身份 / 执照与功率', 'ham_web_core::lora_knowledge::LORA_COMPLIANCE', F.badge('静态数据', 'accent')],
          [F.mono('要点'), '5 条，顺序照录', 'ham_web_core::lora_knowledge::LORA_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('身份三读'), '3 技术（LoRa / Meshtastic / AREDN）+ 3 参数拆到调制台', '设计板派生 · 六条概念各出现一次', F.badge('派生')],
          [F.mono('SF 阶梯'), '6 级：每符号 2^SF 个码片 · 符号速率每级减半', '125 kHz 示例 · 以 SF7 的符号速率为基准', F.badge('派生')],
          [F.mono('频段尺'), '430–440 内含 ISM 子段；470–510；868 / 915', '设计板派生 · 只示意位置，不全轴等比', F.badge('示意')],
          [F.mono('页尾自测'), '未登记：/lora 不在 topic_quiz::TOPIC_TOPS', 'core::topic_quiz::TOPIC_TOPS', F.badge('不出现')],
          [F.mono('相关主题'), '未登记：/lora 不在 related::RELATED', 'core::related::RELATED', F.badge('不出现')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'lora.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（编译期数组）；本页无加载 / 错误态', 'crates/core 常量', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-lor-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-lor-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（三层堆栈）→ 身份三读 → 调制台（三旋钮 + SF 阶梯）→ 频段与法律身份 → 操作底线 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', '本页 = 6 概念 + 4 参数 + 4 频段 + 5 条要点；无搜索 / 筛选 / 详情 / 判分 / 存储。'],
          ['相邻页面', '/digital-comms 数字通信原理；/modes 数字模式；/packet 与 /aprs 数据网；/emcomm 应急通信；/compliance 频率功率合规。本页只做三种数据网络技术的入门与国内合规口径。'],
          ['覆盖路由', '/lora · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-lor-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-lor-page">
    ${head}
    ${identitiesPanel}
    ${benchPanel}
    ${bandsPanel}
    ${tipsPanel}
    ${afterPanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
