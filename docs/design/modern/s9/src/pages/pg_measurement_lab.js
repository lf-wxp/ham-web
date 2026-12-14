/* S9 CONSOLE · s9/src/pages/pg_measurement_lab.js · 测量实验室（/measurement-lab）页面级板
   功能基线：crates/app/src/pages/measurement_lab.rs
   + crates/core/src/meters.rs::{SOLT_STEPS（4 条）, SWR_PITFALLS（5 条）, swr_at_antenna}
   + data/i18n/{zh,en,es}/measurement.json（15 条界面文案）
   + data/knowledge-i18n/{en,es}/meters.json（SOLT 与陷阱交文）
   + 路由外壳：/measurement-lab 未登记 topic_quiz::TOPIC_TOPS / related::RELATED，
     页尾自测 0 / 相关主题 0 / 溯源 0；但 core::search 已收录标题 + 5 条陷阱（6 条）。
   版面：页头（身份 + 实验台）→ 4 项读数 → 01 馈线台（交互演示 A）
        → 02 校准台（交互演示 B）→ 03 陷阱手册（5 条）→ 04 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   两段交互原样保留：损耗滑块（0.2–3.0 dB，默认 0.5，步进 0.1）与 SOLT 分步（4 步循环）。
   实验台、滑块刻度注记、掩盖曲线、方向性下限尺、SOLT 字形、陷阱分类与页尾搜索格
   只服务扫读，原文整句仍在各条里；页面没有新增输入、筛选、详情、存储或请求。
   真实口径见 docs/design/modern/s9-measurement-lab-page-redesign.md。 */

/* ---------- 数据：SOLT 四步（标题 / 说明逐字照录 core） ----------
   letter / glyph / key 是呈现派生：letter 取 SOLT 四个字母，key 只摘说明里的词。 */
S9.MLAB_STEPS = [
  {
    no: '01',
    letter: 'S',
    glyph: 'short',
    name: '短路 Short',
    en: 'SHORT',
    desc: '标准短路件：定标反射系数 -1 的参考点，与开路件一起解出源匹配与反射跟踪误差。',
    key: '定标反射系数 -1 的参考点',
  },
  {
    no: '02',
    letter: 'O',
    glyph: 'open',
    name: '开路 Open',
    en: 'OPEN',
    desc: '标准开路件：定标 +1 的参考点，配合短路件解出源匹配与反射跟踪误差。',
    key: '定标 +1 的参考点',
  },
  {
    no: '03',
    letter: 'L',
    glyph: 'load',
    name: '负载 Load',
    en: 'LOAD',
    desc: '标准匹配负载：定标 0 反射的参考点，直接测出方向性误差（泄漏进反射通道的那部分正向信号）。',
    key: '定标 0 反射的参考点',
  },
  {
    no: '04',
    letter: 'T',
    glyph: 'thru',
    name: '直通 Thru',
    en: 'THRU',
    desc: '两个端口直连：修正传输跟踪与负载匹配，是 S21 增益 / 插损读数的基准。',
    key: 'S21 增益 / 插损读数的基准',
  },
];

/* ---------- 数据：读数陷阱 5 条（标题 / 说明逐字照录 core） ----------
   tag / tone 是呈现派生：tag 只取原文里出现的领域词，颜色只分区、不表示状态。
   说明里的 `**匹配**` 是 core 原文的强调标记；渲染时转成粗体，数据层不改。 */
S9.MLAB_PITFALLS = [
  {
    no: '01',
    tag: '匹配',
    tone: 'violet',
    title: '驻波 1:1 ≠ 好天线',
    desc: '假负载的驻波也是 1:1，但它几乎不辐射：驻波衡量的是**匹配**，不是效率与方向性。',
  },
  {
    no: '02',
    tag: '馈线',
    tone: 'blue',
    title: '长馈线让表头读数「更好看」',
    desc: '馈线损耗同时衰减反射波，台站端读到的驻波比天线端真实值低；馈线越差，掩盖越多。',
  },
  {
    no: '03',
    tag: '方向性',
    tone: 'red',
    title: '方向性不足，小驻波读不出',
    desc: '普通驻波表方向性约 20 dB，约 1.2:1 以下的读数落在方向性下限里，不可信。',
  },
  {
    no: '04',
    tag: '功率',
    tone: 'gold',
    title: 'SSB 的功率读数随话音跳',
    desc: '表针显示的是平均功率；SSB 的平均功率只有峰值包络（PEP）的几分之一，且随话音内容起伏。',
  },
  {
    no: '05',
    tag: '场强',
    tone: 'accent',
    title: '天线分析仪怕本地强信号',
    desc: '广播等强场信号进入仪表会叠加到测量信号上，使读数跳动；远离强发射台，必要时用仪表的抗干扰模式。',
  },
];

S9.MLAB_TEXT = {
  kicker: 'MEASUREMENT LAB / ERROR BENCH',
  title: '测量实验室',
  en: 'MEASUREMENT LAB',
  sub: '驻波与功率读数的误差从哪来 —— 动手调一调',
  mask: '01 馈线台 / MASK BENCH',
  solt: '02 校准台 / SOLT GATE',
  guide: '03 陷阱手册 / PITFALL INDEX',
  after: '04 页尾 / AFTER',
};

/* 18 段 = 4 步 × 2 + 5 条 × 2；界面文案 15 条另计。
   search 是 core::search 已收录的条目数：标题 1 + 陷阱 5。 */
S9.MLAB_COUNT = {
  demos: 2,
  standards: S9.MLAB_STEPS.length,
  pitfalls: S9.MLAB_PITFALLS.length,
  strings: S9.MLAB_STEPS.length * 2 + S9.MLAB_PITFALLS.length * 2,
  search: 6,
  shell: 0,
};

/* ---------- 读数模型：与 ham_web_core::meters::swr_at_antenna 同式 ----------
   只在设计板内画曲线与刻度注记，不写进产品；产品读数由 core 计算。 */
S9.mlabRho = (swr) => (swr <= 1 ? 0 : (swr - 1) / (swr + 1));
S9.mlabSwr = (rho) => (1 + rho) / (1 - Math.min(rho, 0.999999));
S9.mlabTrue = (meter, loss) => S9.mlabSwr(S9.mlabRho(meter) * Math.pow(10, loss / 10));
S9.mlabFmt = (v) => v.toFixed(1);

/* ---------- 实验台：TX → SWR 表 → 馈线 → 天线 ----------
   只画正向 / 反射两条路径与默认读数，不标功率、频率或电缆型号。 */
S9.mlabBench = () => `<svg class="s9-mlab-bench-svg" viewBox="0 0 360 188" role="img" aria-label="实验台示意：电台经驻波表与馈线接天线；正向波到天线，反射波回程被馈线损耗衰减，所以表头读到 3.0 时天线端约 3.6；只画路径，不标功率或频率。">
  <g class="s9-mlab-bench-box" aria-hidden="true">
    <rect x="10" y="50" width="56" height="46" rx="4"></rect>
    <text x="38" y="78" text-anchor="middle">TX</text>
  </g>
  <g class="s9-mlab-bench-dial" aria-hidden="true">
    <circle cx="112" cy="72" r="31"></circle>
    <path d="M87 79a26 26 0 0 1 50-15"></path>
    <path d="M112 72l16-17"></path>
    <circle cx="112" cy="72" r="3"></circle>
    <text x="112" y="116" text-anchor="middle">SWR 3.0</text>
  </g>
  <g class="s9-mlab-bench-line" aria-hidden="true">
    <path class="s9-mlab-bench-fwd" d="M66 64H78M146 64H290"></path>
    <path class="s9-mlab-bench-fwd-head" d="M282 59l9 5-9 5z"></path>
    <path class="s9-mlab-bench-ref" d="M290 88H146M78 88H66"></path>
    <path class="s9-mlab-bench-ref-head" d="M74 83l-9 5 9 5z"></path>
  </g>
  <g class="s9-mlab-bench-line-lab" aria-hidden="true">
    <text x="196" y="56" text-anchor="middle">FWD</text>
    <text x="196" y="104" text-anchor="middle">REF</text>
  </g>
  <g class="s9-mlab-bench-coil" aria-hidden="true">
    <path d="M160 72c6-12 12 12 18 0s12 12 18 0 12 12 18 0"></path>
    <text x="184" y="124" text-anchor="middle">L 0.5 dB</text>
  </g>
  <g class="s9-mlab-bench-ant" aria-hidden="true">
    <path d="M322 116V58M322 74L302 60M322 74l20-14M322 92l-16 10M322 92l16 10"></path>
    <text x="322" y="136" text-anchor="middle">ANT</text>
  </g>
</svg>`;

/* ---------- 掩盖曲线：表头读数 → 天线端真实驻波 ----------
   虚线 = 无损对角线；实线 = 0.5 dB 单程损耗；阴影 = 被掩盖的区间。
   只画形态与默认点，不标功率、频率或电缆型号。 */
S9.mlabMaskChart = (loss) => {
  const x0 = 64;
  const x1 = 536;
  const y1 = 268;
  const y12 = 44;
  const sx = (m) => x0 + ((m - 1) / 5) * (x1 - x0);
  const sy = (t) => y1 - ((Math.min(t, 12) - 1) / 11) * (y1 - y12);
  const pts = [];
  for (let i = 0; i <= 24; i += 1) {
    const m = 1 + (i * 5) / 24;
    pts.push([m, S9.mlabTrue(m, loss)]);
  }
  const diag = pts.map(([m]) => `${sx(m).toFixed(1)},${sy(m).toFixed(1)}`);
  const curve = pts.map(([m, t]) => `${sx(m).toFixed(1)},${sy(t).toFixed(1)}`);
  const shade = `${diag.join(' ')} ${curve.slice().reverse().join(' ')}`;
  const m3 = 3;
  const t3 = S9.mlabTrue(m3, loss);
  const cx = sx(m3);
  const cy = sy(t3);
  const dy = sy(m3);
  const gridY = [1, 3, 6, 9, 12].map((g) => {
    const y = sy(g).toFixed(1);
    return `<path d="M${x0} ${y}H${x1}"></path><text x="${x0 - 8}" y="${Number(y) + 3}" text-anchor="end">${g}</text>`;
  }).join('');
  const gridX = [1, 2, 3, 4, 5, 6].map((g) => {
    const x = sx(g).toFixed(1);
    return `<path d="M${x} ${y12}V${y1}"></path><text x="${x}" y="${y1 + 16}" text-anchor="middle">${g}</text>`;
  }).join('');
  return `<svg class="s9-mlab-chart-svg" viewBox="0 0 560 312" role="img" aria-label="驻波掩盖曲线示意：横轴表头读数 1 到 6，纵轴天线端真实驻波 1 到 12；绿色虚线是无损对角线，金色实线是 ${loss.toFixed(1)} dB 单程损耗；表头 3.0 时曲线落在约 ${S9.mlabFmt(t3)}。只画形态，不是测量结果。">
    <g class="s9-mlab-chart-grid" aria-hidden="true">${gridY}${gridX}</g>
    <path class="s9-mlab-chart-axis" d="M${x0} ${y12}V${y1}H${x1}" aria-hidden="true"></path>
    <polygon class="s9-mlab-chart-shade" points="${shade}" aria-hidden="true"></polygon>
    <polyline class="s9-mlab-chart-diag" points="${diag.join(' ')}" aria-hidden="true"></polyline>
    <polyline class="s9-mlab-chart-curve" points="${curve.join(' ')}" aria-hidden="true"></polyline>
    <path class="s9-mlab-chart-guide" d="M${cx.toFixed(1)} ${cy.toFixed(1)}V${y1}" aria-hidden="true"></path>
    <circle class="s9-mlab-chart-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" aria-hidden="true"></circle>
    <circle class="s9-mlab-chart-dot-diag" cx="${cx.toFixed(1)}" cy="${dy.toFixed(1)}" r="3.5" aria-hidden="true"></circle>
    <text class="s9-mlab-chart-lab s9-mlab-chart-lab--meter" x="${cx.toFixed(1)}" y="${y1 + 34}" text-anchor="middle">METER 3.0</text>
    <text class="s9-mlab-chart-lab s9-mlab-chart-lab--true" x="${cx + 12}" y="${cy + 20}">TRUE ${S9.mlabFmt(t3)}</text>
    <text class="s9-mlab-chart-lab" x="${x1}" y="${y12 - 12}" text-anchor="end">CLAMP 12:1</text>
    <text class="s9-mlab-chart-lab" x="${x0 - 8}" y="${y12 - 10}" text-anchor="end">TRUE</text>
    <text class="s9-mlab-chart-lab" x="${x1}" y="${y1 + 34}" text-anchor="end">METER</text>
  </svg>`;
};

/* ---------- SOLT 标准件字形 ---------- */
S9.mlabGlyph = (kind) => {
  const open = '<svg class="s9-mlab-glyph-svg" viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    short: '<path d="M8 19h36v14H8z"></path><path d="M16 26h14M30 26v7"></path><path d="M16 33h14"></path>',
    open: '<path d="M8 19h36v14H8z"></path><path d="M16 26h7M29 26h7"></path>',
    load: '<path d="M8 19h36v14H8z"></path><path d="M16 26h4l3-6 6 12 3-6h4"></path>',
    thru: '<path d="M8 19h36v14H8z"></path><path d="M8 26h36M30 21l5 5-5 5"></path>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- 读数格 ---------- */

/* ---------- 强调标记：core 的 `**匹配**` 转成粗体，其余字符原样 ---------- */
S9.mlabEm = (s) => escText(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

/* ---------- 陷阱行 ---------- */
S9.mlabPitfall = (p) => `<li class="s9-mlab-trap" data-tone="${p.tone}">
  <span class="s9-mlab-trap-no s9-mono" aria-hidden="true">${p.no}</span>
  <div class="s9-mlab-trap-id">
    <span class="s9-mlab-trap-tag">${escText(p.tag)}</span>
    <h4>${S9.mlabEm(p.title)}</h4>
  </div>
  <p class="s9-mlab-trap-desc">${S9.mlabEm(p.desc)}</p>
</li>`;

/* ---------- 页面板 ---------- */
S9.B.pg_measurement_lab = () => {
  const C = S9.MLAB_COUNT;
  const contract = S9.routeDataContract('/measurement-lab', 'equipment');
  const active = S9.MLAB_STEPS[0];
  const defaultTrue = S9.mlabTrue(3.0, 0.5);
  const thumbPct = ((0.5 - 0.2) / (3.0 - 0.2)) * 100;
  const stepChips = S9.MLAB_STEPS.map((s) => F.chip(`${s.letter} ${s.name}`, {
    on: s.no === active.no,
    extra: `aria-current="${s.no === active.no ? 'step' : 'false'}"`,
    html: `<b class="s9-mono">${s.letter}</b><span>${escText(s.name)}</span>`,
  })).join('');

  /* ---------- 页头：实验台 ---------- */
  const bench = `<div class="s9-mlab-bench">
    <div class="s9-mlab-bench-head"><span>实验台 / BENCH</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
    <div class="s9-mlab-bench-body">${S9.mlabBench()}</div>
    <div class="s9-mlab-bench-legend" role="list" aria-label="实验台路径图例">
      <span role="listitem" data-tone="blue"><i aria-hidden="true"></i>正向</span>
      <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>反射 · 回程被衰减</span>
    </div>
    <div class="s9-mlab-bench-read">
      <div data-tone="blue"><span class="s9-mono">表头 / METER</span><b class="s9-mono">3.0 : 1</b><i>台站端读数</i></div>
      <div data-tone="gold"><span class="s9-mono">天线端 / ANTENNA</span><b class="s9-mono">${S9.mlabFmt(defaultTrue)} : 1</b><i>真实驻波</i></div>
    </div>
    <p class="s9-mlab-bench-note">默认态：0.5 dB 单程损耗；只画信号路径与默认读数，不标功率、频率或电缆型号。</p>
  </div>`;

  const head = `<div class="s9-mlab-head" ${S9.attrI(1)}>
    <div class="s9-mlab-head-main">
      <span class="s9-mlab-kicker s9-mono">${S9.MLAB_TEXT.kicker}</span>
      <div class="s9-mlab-title-row">
        <h2 class="s9-h s9-mlab-title">${S9.MLAB_TEXT.title}</h2>
        <span class="s9-mlab-title-en s9-mono">${S9.MLAB_TEXT.en}</span>
        <span class="s9-mlab-count s9-mono">${C.demos} 台演示 · ${C.standards} 件校准 · ${C.pitfalls} 条陷阱 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-mlab-sub">${escText(S9.MLAB_TEXT.sub)}</p>
      <p class="s9-mlab-intro">一台驻波表、一段馈线、一支天线：表头读数为什么会比天线端低？SOLT 校准又在消除什么？本页用两次实验和一本陷阱手册回答，滑杆与「下一步」都只在浏览器里计算。</p>
      <div class="s9-mlab-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-mlab-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>调损耗</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>走校准</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">03</b>查陷阱</span>
      </div>
      <div class="s9-mlab-tags">${F.tag('INTERACTIVE · 本地计算', { tone: 'blue' })}${F.tag('SIG · TOOLS')}${F.tag('NO STORAGE · 不落盘')}</div>
      <p class="s9-mlab-bound"><span class="s9-mono">SCOPE</span>只解释读数误差与校准流程；仪表用途速查属于 /meters，VNA 参数与测量对象属于 /vna，匹配与馈线属于 /feedline，计算器属于 /tools。</p>
    </div>
    <div class="s9-mlab-head-side">${bench}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-mlab-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('mlab', C.demos, '台', '交互演示', '掩盖曲线 / SOLT 分步', 'blue')}
    ${F.readoutCard('mlab', C.standards, '件', '校准标准件', '短路 / 开路 / 负载 / 直通', 'gold')}
    ${F.readoutCard('mlab', C.pitfalls, '条', '读数陷阱', '驻波 / 功率 / 场强', 'accent')}
    ${F.readoutCard('mlab', C.strings, '段', '知识库原文', '4 步 × 2 + 5 条 × 2', 'violet')}
  </div>`;

  /* ---------- 01 馈线台 ---------- */
  const notches = [
    ['0.5 dB', S9.mlabTrue(3.0, 0.5)],
    ['1.0 dB', S9.mlabTrue(3.0, 1.0)],
    ['2.0 dB', S9.mlabTrue(3.0, 2.0)],
  ].map(([loss, v]) => `<span role="listitem"><i class="s9-mono">${loss}</i><b class="s9-mono">${S9.mlabFmt(v)} : 1</b></span>`).join('');

  const mask = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mlab-mask-h">馈线台：馈线损耗如何让表头读数低于天线端真实驻波</h3>
    <p class="s9-mlab-intro-p">表头读到的永远是不高于真实值的数：馈线损耗同时衰减了反射波。拖动损耗，看曲线如何偏离对角线。</p>
    <div class="s9-mlab-mask-body">
      <div class="s9-mlab-ctl">
        <div class="s9-mlab-ctl-head"><span>馈线单程损耗</span><span class="s9-mono">ONE-WAY LOSS</span></div>
        <div class="s9-mlab-loss"><b class="s9-mono">0.5</b><span class="s9-mono">dB</span><i>默认</i></div>
        <div class="s9-mlab-slider" role="img" aria-label="馈线单程损耗滑块示意：当前 0.5 dB，范围 0.2 到 3.0 dB，步进 0.1。">
          <div class="s9-mlab-slider-rail">
            <span class="s9-mlab-slider-fill" style="width:${thumbPct.toFixed(1)}%"></span>
            <span class="s9-mlab-slider-thumb" style="left:${thumbPct.toFixed(1)}%"></span>
          </div>
          <div class="s9-mlab-slider-ticks s9-mono"><span>0.2</span><span>1.0</span><span>2.0</span><span>3.0</span></div>
        </div>
        <p class="s9-mlab-slider-hint">拖动 0.2 – 3.0 dB，曲线与读数即时更新；步进 0.1 dB。</p>
        <p class="s9-mlab-readline">表头读到 <b class="s9-mono">3.0 : 1</b> 时，天线端约 <b class="s9-mono">${S9.mlabFmt(defaultTrue)} : 1</b></p>
        <div class="s9-mlab-notches" role="list" aria-label="同一表头读数在三个损耗位上的反推值">${notches}</div>
        <p class="s9-mlab-notch-note">同一表头 3:1 在三个损耗位上的反推值；拖动滑块只改一个损耗值。</p>
      </div>
      <div class="s9-mlab-screen">
        <div class="s9-mlab-screen-head"><span>掩盖曲线 / MASK</span><span class="s9-mono">SCHEMATIC · 示意</span></div>
        <div class="s9-mlab-screen-body">${S9.mlabMaskChart(0.5)}</div>
        <div class="s9-mlab-legend" role="list" aria-label="掩盖曲线图例">
          <span role="listitem" data-tone="green"><i aria-hidden="true"></i>表头 = 真实（无损）</span>
          <span role="listitem" data-tone="gold"><i aria-hidden="true"></i>0.5 dB 损耗</span>
          <span role="listitem" data-tone="accent"><i aria-hidden="true"></i>3.0 → ${S9.mlabFmt(defaultTrue)}</span>
        </div>
        <p class="s9-mlab-figure-note">曲线只表达「损耗把读数拉低」的形态；纵轴在 12:1 截断，数值由 swr_at_antenna(表头, 损耗) 换算。</p>
      </div>
    </div>
    <div class="s9-mlab-floor" data-tone="red">
      <div class="s9-mlab-floor-head"><span>另一个方向的误差 / DIRECTIVITY FLOOR</span><span class="s9-mono">20 dB</span></div>
      <div class="s9-mlab-floor-body">
        <div class="s9-mlab-floor-scale" role="img" aria-label="方向性下限示意：普通驻波表约 20 dB，约 1.2 比 1 以下的读数不可信；比例尺从 1.0 到 3.0。">
          <div class="s9-mlab-floor-track"><span class="s9-mlab-floor-zone"></span><span class="s9-mlab-floor-mark"></span></div>
          <div class="s9-mlab-floor-ticks s9-mono"><span style="left:0">1.0</span><span style="left:10%">1.2</span><span style="left:25%">1.5</span><span style="left:100%">3.0</span></div>
          <span class="s9-mlab-floor-flag s9-mono">不可信 &lt; 1.2</span>
        </div>
        <p class="s9-mlab-floor-copy">另一个方向的误差来自方向性：普通驻波表约 20 dB，约 1.2 : 1 以下的读数不可信。</p>
      </div>
    </div>
    <div class="s9-mlab-foot">${F.note('演示 A 的滑杆范围、默认值、固定读句与方向性说明逐字照录 measurement.{line-loss, meter-vs-true, swr-demo-hint, directivity-note}；曲线、刻度注记、实验台与方向性尺只服务扫读，数学仍由 ham_web_core::meters::swr_at_antenna 计算。')}</div>
  `, { className: 's9-mlab-mask', attrs: `aria-labelledby="mlab-mask-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MLAB_TEXT.mask, `交互演示 A · 表头 3:1 · 损耗 0.2–3.0 dB`) })}`;

  /* ---------- 02 校准台 ---------- */
  const solt = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mlab-solt-h">校准台：SOLT 四件套分步演示</h3>
    <p class="s9-mlab-intro-p">校准是测量的前提：不校准，读到的 S 参数里混着线缆与仪器的误差。</p>
    <div class="s9-mlab-solt-rail" role="group" aria-label="SOLT 四步">${stepChips}</div>
    <div class="s9-mlab-solt-body">
      <div class="s9-mlab-standard" data-tone="gold">
        <span class="s9-mlab-standard-step s9-mono">STEP ${active.no} / 04</span>
        <span class="s9-mlab-standard-glyph">${S9.mlabGlyph(active.glyph)}</span>
        <b class="s9-mlab-standard-letter s9-mono" aria-hidden="true">${active.letter}</b>
        <h4>${escText(active.name)}</h4>
        <i class="s9-mono">${escText(active.en)}</i>
      </div>
      <div class="s9-mlab-standard-main">
        <p class="s9-mlab-standard-desc">${escText(active.desc)}</p>
        <div class="s9-mlab-standard-key s9-mono">${escText(active.key)}</div>
        <div class="s9-mlab-standard-controls">
          <span class="s9-mlab-standard-dots" aria-hidden="true"><i data-on="1"></i><i></i><i></i><i></i></span>
          <span class="s9-mlab-standard-hint">下一步按 S → O → L → T 循环</span>
          ${F.btn('下一步', { variant: 'outline', small: true })}
        </div>
      </div>
    </div>
    <div class="s9-mlab-foot">${F.note('SOLT 四步的标题与说明逐字照录 ham_web_core::meters::SOLT_STEPS；字母、字形、step 号与读法键只重排原文里的词。设计板静态展示第 01 步，产品页每次只显示当前步的整段说明，点「下一步」循环。')}</div>
  `, { className: 's9-mlab-solt', attrs: `aria-labelledby="mlab-solt-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MLAB_TEXT.solt, `交互演示 B · 4 件套 · 当前 01 / 04`) })}`;

  /* ---------- 03 陷阱手册 ---------- */
  const guide = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mlab-guide-h">读数陷阱：五条症状与机理</h3>
    <p class="s9-mlab-intro-p">五条陷阱来自原文：每条先给读数症状，再给为什么会这样；颜色只分区，不表示严重程度。</p>
    <div class="s9-mlab-guide-head" aria-hidden="true"><span class="s9-mono">No.</span><span>读数症状</span><span>为什么会这样</span></div>
    <ol class="s9-mlab-traps" aria-label="读数陷阱 5 条">${S9.MLAB_PITFALLS.map(S9.mlabPitfall).join('')}</ol>
    <div class="s9-mlab-foot">${F.note('5 条标题与说明逐字照录 ham_web_core::meters::SWR_PITFALLS；说明里的 **匹配** 是 core 原文的强调标记，这里按粗体渲染，数据不改；分类词（匹配 / 馈线 / 方向性 / 功率 / 场强）只摘原文里的词。')}</div>
  `, { className: 's9-mlab-guide', attrs: `aria-labelledby="mlab-guide-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MLAB_TEXT.guide, `${C.pitfalls} 条 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="mlab-after-h">页尾：自测、相关主题、溯源与站内搜索</h3>
    <div class="s9-mlab-after-body">
      <div class="s9-mlab-after-cell" data-tone="muted">
        <div class="s9-mlab-after-head"><span class="s9-mlab-after-no s9-mono">01</span><span class="s9-mlab-after-flag s9-mono">未登记 · 不出现</span></div>
        <div class="s9-mlab-after-figure"><span class="s9-mlab-after-num s9-mono">0</span><span class="s9-mlab-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/measurement-lab 未登记 topic_quiz::TOPIC_TOPS；路由外壳不追加自测块。</p>
      </div>
      <div class="s9-mlab-after-cell" data-tone="muted">
        <div class="s9-mlab-after-head"><span class="s9-mlab-after-no s9-mono">02</span><span class="s9-mlab-after-flag s9-mono">未登记 · 不出现</span></div>
        <div class="s9-mlab-after-figure"><span class="s9-mlab-after-num s9-mono">0</span><span class="s9-mlab-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <p class="s9-note">/measurement-lab 未登记 related::RELATED；路由外壳不追加相关主题块。</p>
      </div>
      <div class="s9-mlab-after-cell" data-tone="muted">
        <div class="s9-mlab-after-head"><span class="s9-mlab-after-no s9-mono">03</span><span class="s9-mlab-after-flag s9-mono">未挂载</span></div>
        <div class="s9-mlab-after-figure"><span class="s9-mlab-after-num s9-mono">—</span><span class="s9-mlab-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">MeasurementLabPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
      <div class="s9-mlab-after-cell" data-tone="blue">
        <div class="s9-mlab-after-head"><span class="s9-mlab-after-no s9-mono">04</span><span class="s9-mlab-after-flag s9-mono">已收录</span></div>
        <div class="s9-mlab-after-figure"><span class="s9-mlab-after-num s9-mono">${C.search}</span><span class="s9-mlab-after-unit s9-mono">条</span></div>
        <h4>站内搜索</h4>
        <p class="s9-note">core::search 收录标题「测量实验室」与 5 条陷阱；搜索是外壳能力，本页不画搜索框。</p>
      </div>
    </div>
    <div class="s9-mlab-after-foot">${F.note('页尾前三格是缺席说明：自测与相关主题未在 core 登记，页面也未挂 ProvenanceNote；第四格是外壳的正向索引：标题与 5 条陷阱已进入 core::search。不补假按钮、假题目或假链接。')}</div>
  `, { className: 's9-mlab-after', attrs: `aria-labelledby="mlab-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.MLAB_TEXT.after, '路由外壳 · 3 块缺席 + 1 条索引') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['默认态', '损耗 0.5 dB；表头 3.0 → 天线端 3.6；SOLT 第 01 步', '产品初值'],
    ['滑块改变', '0.2–3.0 dB，步进 0.1；读句与曲线同步更新', '本地计算'],
    ['滑块下限', '0.2 dB → 天线端约 3.2 : 1', '本地计算'],
    ['滑块上限', '3.0 dB → 天线端约 843.3 : 1；曲线在 12:1 截断', '本地计算'],
    ['SOLT 步进', '4 步循环；「下一步」从 04 回到 01', '本地状态'],
    ['校准详情', '标题 + 说明整体切换；不写进度存档', '本地状态'],
    ['陷阱列表', '5 条静态；**匹配** 按粗体渲染', '原文照录'],
    ['页尾自测', '未登记，0 题，整块不出现', '缺席'],
    ['相关主题', '未登记，0 条，整块不出现', '缺席'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['站内搜索', '6 条：标题 + 5 条陷阱已收录', '外壳索引'],
    ['译文缺失', 'en / es 缺译回退中文；SOLT 与陷阱已有 meters.json 译文', '译文层'],
    ['窄屏', '单列重排，图按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量 + 本地公式，页面不发请求，无加载 / 错误态', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'), F.badge(n, n.includes('计算') || n.includes('缺席') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：SOLT 与陷阱是编译期常量，掩盖曲线由本地公式计算；滑杆与「下一步」都不写存档、不发请求。页尾前三格是「未登记」，不是空态错误。', { tone: 'info' })}
      <div class="s9-mlab-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('滑块边界与 SOLT 循环是产品页已有的交互状态；设计板只画默认快照。空态只可能来自外壳：题库不足或相关主题未登记；本页两者都未登记，因此页尾稳定为 0 块。')}
    `, { className: 's9-mlab-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 交互页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-mlab-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-mlab-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-mlab-layouts">
      ${layoutCard('桌面', 'blue', '≥ 1200px', '页头左文右 380px 实验台；4 项读数一行；01 左 350px 控制台 + 右曲线屏；02 左标准件 + 右说明；03 三列陷阱行；04 四格页尾。')}
      ${layoutCard('平板', 'gold', '721–1199px', '页头纵排（≤1024），实验台整宽且 ≤ 520px；01 控制台与曲线纵排，曲线 ≤ 640px；02 标准件与说明纵排；03 两列行（说明跨行）；04 四格（≤900 转 2×2）。')}
      ${layoutCard('窄屏', 'accent', '≤ 720px', '页头纵排；4 项读数 2×2；01 / 02 / 03 / 04 全部单列；SOLT 轨道 2×2；三个损耗刻度注记保持一行。')}
      ${layoutCard('手机预览', 'violet', '360 / 390 / 480', '保持同一信息结构与 18 段原文；长句换行不截断，实验台、掩盖曲线与方向性尺按容器缩放，不横向滚。')}
    </div>
    <div class="s9-mlab-layouts-foot">${F.note('本页只有两段本地交互（损耗滑块、SOLT 步进），没有筛选、详情、排序、收藏或存储；「状态」只有初值、边界、重排与页尾 0 块。')}</div>
  `, { className: 's9-mlab-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 2 段交互') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-mlab-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('演示 A 参数'), '单程损耗 0.2–3.0 dB，默认 0.5，步进 0.1；表头固定 3.0:1', 'measurement_lab.rs 的 Slider 边界与初值', F.badge('静态边界', 'accent')],
          [F.mono('演示 A 换算'), '天线端真实驻波 = swr_at_antenna(表头, 损耗)', 'ham_web_core::meters::swr_at_antenna · 单测钉住', F.badge('本地公式', 'accent')],
          [F.mono('演示 A 文案'), '提示 / 损耗标签 / 固定读句 / 方向性说明', 'data/i18n/{zh,en,es}/measurement.json', F.badge('界面词典', 'accent')],
          [F.mono('演示 B'), `${C.standards} 步：标题 / 说明（逐字）`, 'ham_web_core::meters::SOLT_STEPS', F.badge('静态数据', 'accent')],
          [F.mono('陷阱'), `${C.pitfalls} 条：标题 / 说明（逐字）`, 'ham_web_core::meters::SWR_PITFALLS', F.badge('静态数据', 'accent')],
          [F.mono('知识库译文'), '4 步 × 2 + 5 条 × 2 = 18 段', 'data/knowledge-i18n/{en,es}/meters.json', F.badge('译文层', 'accent')],
          [F.mono('实验台'), 'TX → 驻波表 → 馈线 → 天线 + 两条路径', '按演示 A 的机制绘制，不标功率 / 频率', F.badge('示意样本')],
          [F.mono('掩盖曲线'), '无损对角线 + 0.5 dB 损耗曲线 + 3.0 → 3.6 点', '本页按 swr_at_antenna 采样；纵轴 12:1 截断', F.badge('示意样本')],
          [F.mono('刻度注记'), '0.5 → 3.6 / 1.0 → 4.4 / 2.0 → 8.6', '同一公式在三个损耗位上的反推值', F.badge('呈现派生')],
          [F.mono('方向性下限'), '20 dB；约 1.2:1 以下不可信；尺 1.0–3.0', 'measurement.directivity-note 的读数', F.badge('呈现派生')],
          [F.mono('SOLT 字形'), '短路 / 开路 / 负载 / 直通四枚连接件示意', '字母与原文名称的派生，不补型号', F.badge('呈现派生')],
          [F.mono('陷阱分类'), '匹配 / 馈线 / 方向性 / 功率 / 场强', '只取原文里的词；颜色只分区', F.badge('呈现派生')],
          [F.mono('页尾自测'), '0 题', '/measurement-lab 未登记 topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          [F.mono('相关主题'), '0 条', '/measurement-lab 未登记 related::RELATED', F.badge('未登记')],
          [F.mono('溯源'), '无', 'MeasurementLabPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), `${C.search} 条：标题 + 5 条陷阱`, 'core::search 的「测量实验室」块', F.badge('已收录', 'accent')],
          [F.mono('多语言'), '15 条界面文案 + 18 段正文译文；缺译回退中文', 'data/i18n/{en,es}/measurement.json · data/knowledge-i18n/{en,es}/meters.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（meters_data_populated / pitfalls_and_solt_steps_are_populated 断言）；页尾 0 块不是错误', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；滑杆与步进只在本页内存', '页面只读 + 本地交互', F.badge('只读')],
          [F.mono('工具边界'), '仪表 /meters、VNA /vna、馈线 /feedline、计算器 /tools', '本页不引用工具读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.standards} × 2 + ${C.pitfalls} × 2；加上 15 条界面文案。实验台、曲线、刻度注记、方向性尺、SOLT 字形与陷阱分类都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题未登记，路由外壳不追加块；站内搜索是另一条数据链，已收录 6 条，不从本页发请求。')}
  `, { className: 's9-mlab-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 三张等权卡片的第一块', '页头 + **实验台** + 4 项读数 + 三步读法；先看到表头 3.0 与天线端 3.6 的差'],
    ['结构', '掩盖演示 / SOLT 演示 / 陷阱三块平铺', '**馈线台 → 校准台 → 陷阱手册**；按「调损耗 → 走校准 → 查陷阱」重排'],
    ['演示 A', '滑块 + 一段读句 + 一张曲线 + 方向性小字', '**01 馈线台**：损耗尺 + 读数对 + 三档刻度注记 + 掩盖曲线 + 方向性下限尺'],
    ['演示 B', '4 枚 Chip + 一段说明 + 下一步', '**02 校准台**：S-O-L-T 轨道 + 当前标准件字形 / 大字 + 整段说明 + 步进控制'],
    ['陷阱', '两列等权文本，5 条', '**03 陷阱手册**：5 行症状 / 机理台账；匹配粗体化，分类标签只摘原文'],
    ['页尾', '直接结束，无任何说明', '**04 页尾**：3 格缺席（自测 / 相关 / 溯源）+ 1 格正向索引（搜索 6 条）'],
    ['手机', '单列文本；曲线与说明纵向堆叠', '单列重排；读数 2×2、SOLT 2×2；18 段原文不截断，横向溢出 0'],
    ['视觉', '与全站知识页同构的卡片流', '仪器语言：实验台、损耗尺、掩盖曲线、方向性下限、SOLT 轨道；示意全部带可见标注'],
    ['交互', '滑块 + 下一步，两者都只改本页内存', '**原样保留**：滑块 0.2–3.0 / 0.1 步进；SOLT 4 步循环；不新增第三种交互'],
    ['能力', '1 个滑块 + 4 步演示 + 5 条陷阱', '**一条不多**：无筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 存储 / 请求'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-mlab-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-measurement-lab-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据、交互边界与外壳行为。')}
  `, { className: 's9-mlab-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-mlab-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 实验台 + 读法）→ 4 项读数 → 01 馈线台 → 02 校准台 → 03 陷阱手册 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.chip · F.btn · F.note'],
          ['差异清单', `本页 = ${C.demos} 段交互（损耗滑块 / SOLT 步进）+ ${C.standards} 步校准 + ${C.pitfalls} 条陷阱 + 1 张实验台 + 1 张掩盖曲线 + 1 条方向性下限尺；无输入以外的筛选 / 排序 / 详情 / 收藏 / 导出 / 存储。`],
          ['相邻页面', '/meters 测量仪表；/vna VNA 参数与校准；/feedline 匹配与馈线；/antenna-analyzer 天线分析仪；/tools 小工具。本页只做读数误差实验。'],
          ['覆盖路由', '/measurement-lab · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-mlab-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ERROR BENCH', 'tools 族 · 本地交互') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-mlab-page">
    ${head}
    ${readout}
    ${mask}
    ${solt}
    ${guide}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
