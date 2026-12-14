/* S9 CONSOLE · s9/src/pages/pg_dxpedition.js · DX 远征（/dxpedition）页面级板
   功能基线：crates/app/src/pages/dxpedition.rs
   + crates/core/src/dxpedition.rs::{DXPED_CONCEPTS（5 条 × 2 字段）, DXPED_TIPS（5 条）}
   + 路由外壳追加的「自测 3 题」（/dxpedition → 操作，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 远征条）→ 4 项读数
        → 01 远征任务书（D1 宽卡 + D2–D5 2×2）
        → 02 追台规程（5 步 + split 示意）→ 03 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   15 段原文（5 × 2 + 5）都是 core 的逐字快照；远征条、D1–D5 分区、
   稀有度尺、团队矩阵、经费来源、日志路径与 split 示意只服务扫读。
   页面本身没有输入、筛选、判分、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-dxpedition-page-redesign.md。 */

/* DXPED_CONCEPTS：术语 / 说明逐字照录；code、en、tone、key、fig 是版式层。 */
S9.DXP_CONCEPTS = [
  {
    id: 'mission',
    no: 'D1',
    code: 'MISSION',
    term: 'DXpedition',
    en: 'DXPEDITION',
    tone: 'accent',
    key: '临时设台 · 满足全球需求',
    fig: 'route',
    wide: true,
    desc: '组织团队前往稀有或无人 DXCC 实体临时设台，满足全球通联需求。',
  },
  {
    id: 'rarity',
    no: 'D2',
    code: 'RARITY',
    term: '稀有度',
    en: 'MOST WANTED',
    tone: 'gold',
    key: '按活跃台数量 · 越稀有越热',
    fig: 'rarity',
    desc: '按每年活跃台数量划分 Most Wanted，越稀有追台越热烈。',
  },
  {
    id: 'crew',
    no: 'D3',
    code: 'CREW',
    term: '团队配置',
    en: 'TEAM SETUP',
    tone: 'blue',
    key: '多人 · 多机 · 多波段 · 轮班',
    fig: 'crew',
    desc: '多名操作员、多台设备、多个波段/模式同时工作，昼夜轮班。',
  },
  {
    id: 'fund',
    no: 'D4',
    code: 'FUNDING',
    term: '经费来源',
    en: 'FUNDING',
    tone: 'green',
    key: '赞助 · 募捐 · OQRS',
    fig: 'fund',
    desc: '基金会赞助、个人募捐，以及 OQRS 通联确认费用。',
  },
  {
    id: 'log',
    no: 'D5',
    code: 'LOG',
    term: '日志上传',
    en: 'LOG UPLOAD',
    tone: 'violet',
    key: 'Club Log · LoTW · 全球核对',
    fig: 'log',
    desc: '远征期间或结束上传 Club Log 与 LoTW，供全球核对确认。',
  },
];

/* DXPED_TIPS：5 条逐字照录；code / phase / short / key / chips 只从原句摘词。 */
S9.DXP_TIPS = [
  {
    no: '01',
    code: 'INTEL',
    phase: '出发前',
    short: '先读情报',
    tone: 'blue',
    key: '先查时间与频率计划',
    chips: ['DX Cluster', '公告板', '时间', '频率'],
    text: '提前在 DX Cluster 与公告板了解远征时间与频率计划。',
  },
  {
    no: '02',
    code: 'SPLIT',
    phase: '呼叫时',
    short: '守住 split',
    tone: 'accent',
    key: '只在其指定收听频率呼叫',
    chips: ['split', '指定收听', '不占用发射频'],
    text: '严格遵守 split 规则，只在其指定收听频率呼叫。',
  },
  {
    no: '03',
    code: 'QUEUE',
    phase: '轮候',
    short: '等点名',
    tone: 'gold',
    key: '按分区 / 前缀 / 大洲等点名',
    chips: ['分区', '前缀', '大洲', '耐心'],
    text: '远征台常按分区、前缀或大洲点名，耐心等待轮到你。',
  },
  {
    no: '04',
    code: 'CONFIRM',
    phase: '收尾',
    short: '走确认',
    tone: 'green',
    key: 'OQRS 或等 LoTW',
    chips: ['OQRS', 'QSL 卡', 'LoTW'],
    text: '通过 OQRS 直接请求 QSL 卡，或等待 LoTW 上传确认。',
  },
  {
    no: '05',
    code: 'SILENCE',
    phase: '全程',
    short: '不制造干扰',
    tone: 'violet',
    key: '重复呼叫只会拖慢全场',
    chips: ['重复呼叫', '错误频率', '干扰'],
    text: '不制造干扰：重复呼叫、在错误频率发射只会拖慢全场。',
  },
];

/* core::related::RELATED['/dxpedition'] 的三条目标（顺序即外壳展示顺序）。 */
S9.DXP_RELATED = [
  { name: 'DX 技巧', route: '/dx' },
  { name: 'DXCC 稀有度', route: '/most-wanted' },
  { name: 'IOTA 海岛通联', route: '/iota' },
];

S9.DXP_COUNT = {
  concepts: S9.DXP_CONCEPTS.length,
  tips: S9.DXP_TIPS.length,
  wide: S9.DXP_CONCEPTS.filter(c => c.wide).length,
  dense: S9.DXP_CONCEPTS.filter(c => !c.wide).length,
  strings: S9.DXP_CONCEPTS.length * 2 + S9.DXP_TIPS.length,
  unique: new Set([
    ...S9.DXP_CONCEPTS.flatMap(c => [c.term, c.desc]),
    ...S9.DXP_TIPS.map(t => t.text),
  ]).size,
  translated: 14,
  search: S9.DXP_CONCEPTS.length + S9.DXP_TIPS.length,
  quiz: 3,
  related: S9.DXP_RELATED.length,
  shell: 3 + S9.DXP_RELATED.length,
};

S9.DXP_TEXT = {
  kicker: 'OPERATING / DXPEDITION',
  title: 'DX 远征（DXpedition）',
  en: 'DXPEDITION',
  sub: '稀有 DXCC 实体的远征队与追台',
  dossier: '01 远征任务书 / MISSION DOSSIER',
  protocol: '02 追台规程 / CHASE PROTOCOL',
  after: '03 页尾 / AFTER',
};

/* ---------- 字形：只画位置与方向，不标呼号、日期、频率或数量 ---------- */
S9.dxpGlyph = (kind) => {
  const open = '<svg class="s9-dxp-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const glyph = {
    plane: '<path d="M3 12l18-7-5 7 5 7z"/><path d="M16 12h5"/>',
    operator: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20c.8-4 3.4-6 7-6s6.2 2 7 6"/>',
    radio: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M8 11h5M8 15h3M16 11h1M16 15h1"/>',
    wave: '<path d="M3 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-5 3.5-5"/><path d="M3 18h18"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
    fund: '<path d="M4 8h16v10H4z"/><path d="M4 11h16"/><circle cx="12" cy="13" r="2"/>',
    log: '<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  }[kind] || '';
  return `${open}${glyph}</svg>`;
};

/* ---------- D1 路线：出发点 → 稀有 / 无人实体，临时设台 ---------- */
S9.dxpRouteFig = () => `<div class="s9-dxp-route" role="img" aria-label="远征路线示意：团队从出发点前往稀有或无人 DXCC 实体，临时设台；不写呼号、日期、频率或具体地点。">
  <div class="s9-dxp-route-track">
    <span class="s9-dxp-route-node"><i aria-hidden="true"></i><b>出发点</b><em class="s9-mono">ORIGIN</em></span>
    <span class="s9-dxp-route-line" aria-hidden="true">
      <svg viewBox="0 0 220 28" fill="none" focusable="false" aria-hidden="true">
        <path class="s9-dxp-route-dash" d="M4 20C56 4 164 4 216 20" stroke-dasharray="3 5"/>
        <g class="s9-dxp-route-plane" transform="translate(98 1) scale(.9)">
          <path d="M3 10l18-7-5 7 5 7z"/><path d="M16 10h5"/>
        </g>
        <circle class="s9-dxp-route-end" cx="216" cy="20" r="2.6"/>
      </svg>
    </span>
    <span class="s9-dxp-route-node" data-end="1"><i aria-hidden="true"></i><b>稀有 / 无人实体</b><em class="s9-mono">TARGET</em></span>
  </div>
  <div class="s9-dxp-route-tags">
    <span class="s9-mono">TEMP STATION</span>
    <span class="s9-mono">GLOBAL DEMAND</span>
  </div>
</div>`;

/* ---------- D2 稀有度尺：活跃台多 → 少，越稀有越热 ---------- */
S9.dxpRarityFig = () => `<div class="s9-dxp-rarity" role="img" aria-label="稀有度示意：按每年活跃台数量排列，活跃台越少越稀有，Most Wanted 越稀有追台越热烈；不标具体实体或数量。">
  <div class="s9-dxp-rarity-scale" aria-hidden="true"><i></i></div>
  <div class="s9-dxp-rarity-ends"><span>活跃台多</span><span>活跃台少</span></div>
  <div class="s9-dxp-rarity-tag s9-mono">MOST WANTED · 越稀有越热</div>
</div>`;

/* ---------- D3 团队矩阵：四个维度，不标人数 / 型号 / 频段 ---------- */
S9.dxpCrewFig = () => `<div class="s9-dxp-crew" role="img" aria-label="团队配置示意：操作员、设备、波段与模式、轮班四个维度；只列维度，不标人数、型号或频段。">
  <div class="s9-dxp-crew-cell">${S9.dxpGlyph('operator')}<b>操作员</b><span>多名</span></div>
  <div class="s9-dxp-crew-cell">${S9.dxpGlyph('radio')}<b>设备</b><span>多台</span></div>
  <div class="s9-dxp-crew-cell">${S9.dxpGlyph('wave')}<b>波段 · 模式</b><span>多个</span></div>
  <div class="s9-dxp-crew-cell">${S9.dxpGlyph('clock')}<b>轮班</b><span>昼夜</span></div>
</div>`;

/* ---------- D4 经费来源：三条来源，不标金额 ---------- */
S9.dxpFundFig = () => `<div class="s9-dxp-fund" role="img" aria-label="经费来源示意：基金会赞助、个人募捐、OQRS 通联确认费用三条来源；不标金额。">
  <span class="s9-dxp-fund-item">${S9.dxpGlyph('fund')}<b>基金会赞助</b></span>
  <span class="s9-dxp-fund-item">${S9.dxpGlyph('fund')}<b>个人募捐</b></span>
  <span class="s9-dxp-fund-item">${S9.dxpGlyph('fund')}<b>OQRS 确认费用</b></span>
</div>`;

/* ---------- D5 日志路径：远征期间 / 结束 → Club Log · LoTW → 全球核对 ---------- */
S9.dxpLogFig = () => `<div class="s9-dxp-log" role="img" aria-label="日志上传示意：远征期间或结束上传 Club Log 与 LoTW，供全球核对确认。">
  <span class="s9-dxp-log-step">${S9.dxpGlyph('log')}<b>远征期间 / 结束</b></span>
  <i class="s9-dxp-log-arrow s9-mono" aria-hidden="true">→</i>
  <span class="s9-dxp-log-step" data-mid="1"><b>Club Log · LoTW</b></span>
  <i class="s9-dxp-log-arrow s9-mono" aria-hidden="true">→</i>
  <span class="s9-dxp-log-step"><b>全球核对确认</b></span>
</div>`;

S9.dxpCardFig = (c) => {
  if (c.fig === 'route') return S9.dxpRouteFig();
  if (c.fig === 'rarity') return S9.dxpRarityFig();
  if (c.fig === 'crew') return S9.dxpCrewFig();
  if (c.fig === 'fund') return S9.dxpFundFig();
  if (c.fig === 'log') return S9.dxpLogFig();
  return '';
};

/* ---------- 远征条：页头右侧的任务摘要 ---------- */
S9.dxpStrip = () => `<div class="s9-dxp-strip" role="group" aria-label="远征条示意：从出发点到稀有或无人 DXCC 实体，列出为什么追、谁值班、经费与日志去向；不写呼号、日期或频率。">
  <div class="s9-dxp-strip-head"><span class="s9-mono">MISSION STRIP · 远征条</span><span class="s9-mono">SCHEMATIC</span></div>
  <div class="s9-dxp-strip-route">
    <span class="s9-dxp-strip-node"><i aria-hidden="true"></i><b>出发点</b><em class="s9-mono">ORIGIN</em></span>
    <span class="s9-dxp-strip-line" aria-hidden="true"><svg viewBox="0 0 140 22" fill="none" focusable="false" aria-hidden="true"><path d="M2 16C38 4 102 4 138 16" stroke-dasharray="3 4"/><g class="s9-dxp-strip-plane" transform="translate(58 0) scale(.8)"><path d="M3 9l17-6-5 6 5 6z"/><path d="M15 9h5"/></g><circle cx="138" cy="16" r="2.4" class="s9-dxp-strip-end"/></svg></span>
    <span class="s9-dxp-strip-node" data-end="1"><i aria-hidden="true"></i><b>稀有 / 无人实体</b><em class="s9-mono">TARGET</em></span>
  </div>
  <div class="s9-dxp-strip-rows">
    <div class="s9-dxp-strip-row" data-tone="gold"><span class="s9-mono">WHY</span><b>Most Wanted · 越稀有越热</b></div>
    <div class="s9-dxp-strip-row" data-tone="blue"><span class="s9-mono">CREW</span><b>多操作员 · 多设备 · 多波段 · 轮班</b></div>
    <div class="s9-dxp-strip-row" data-tone="green"><span class="s9-mono">FUND</span><b>赞助 · 募捐 · OQRS</b></div>
    <div class="s9-dxp-strip-row" data-tone="violet"><span class="s9-mono">LOG</span><b>Club Log · LoTW</b></div>
  </div>
  <div class="s9-dxp-strip-foot"><span class="s9-mono">TEMP STATION</span><span class="s9-mono">不写呼号 / 日期 / 频率</span></div>
</div>`;

/* ---------- 01 档案卡 ---------- */
S9.dxpCard = (c) => `<article class="s9-dxp-card" data-tone="${c.tone}" data-wide="${c.wide ? '1' : '0'}" aria-labelledby="dxp-term-${c.id}">
  <div class="s9-dxp-card-top">
    <span class="s9-dxp-card-no s9-mono" aria-hidden="true">${c.no}</span>
    <span class="s9-dxp-card-code s9-mono">${c.code}</span>
    <span class="s9-dxp-card-stamp s9-mono">${c.wide ? 'BRIEF' : 'FILE'}</span>
  </div>
  <div class="s9-dxp-card-body">
    <div class="s9-dxp-card-copy">
      <h4 class="s9-dxp-card-heading" id="dxp-term-${c.id}">${escText(c.term)}<span class="s9-dxp-card-en s9-mono">${escText(c.en)}</span></h4>
      <p class="s9-dxp-card-desc">${escText(c.desc)}</p>
      <p class="s9-dxp-card-key"><span class="s9-dxp-label">原文摘词</span>${escText(c.key)}</p>
    </div>
    <figure class="s9-dxp-card-fig">${S9.dxpCardFig(c)}</figure>
  </div>
</article>`;

/* ---------- 02 规程行 ---------- */
S9.dxpStep = (t) => `<article class="s9-dxp-step" data-tone="${t.tone}" role="listitem" aria-labelledby="dxp-step-${t.no}">
  <span class="s9-dxp-step-no s9-mono" aria-hidden="true">${t.no}</span>
  <div class="s9-dxp-step-main">
    <div class="s9-dxp-step-head">
      <span class="s9-dxp-step-code s9-mono">${t.code}</span>
      <span class="s9-dxp-step-phase">${escText(t.phase)}</span>
      <h4 class="s9-dxp-step-short" id="dxp-step-${t.no}">${escText(t.short)}</h4>
    </div>
    <p class="s9-dxp-step-text">${escText(t.text)}</p>
    <div class="s9-dxp-step-chips">${t.chips.map(x => `<span>${escText(x)}</span>`).join('')}</div>
  </div>
</article>`;

/* ---------- split 示意：两条车道，不标频率 ---------- */
S9.dxpSplit = () => `<aside class="s9-dxp-split" role="group" aria-label="split 示意：远征台发射与指定收听两条车道；只在这里呼叫，不标具体频率或偏移。">
  <div class="s9-dxp-split-head"><span class="s9-mono">SPLIT WINDOW</span><span class="s9-mono">SCHEMATIC</span></div>
  <h4>两条车道 / TWO LANES</h4>
  <div class="s9-dxp-split-lane" data-kind="tx">
    <span class="s9-dxp-split-tag s9-mono">远征台 TX</span>
    <span class="s9-dxp-split-line" aria-hidden="true"></span>
    <span class="s9-dxp-split-mark" data-kind="no">✕ 不在这里呼叫</span>
  </div>
  <div class="s9-dxp-split-lane" data-kind="rx">
    <span class="s9-dxp-split-tag s9-mono">指定 RX</span>
    <span class="s9-dxp-split-line" aria-hidden="true"></span>
    <span class="s9-dxp-split-mark" data-kind="yes">✓ 只在这里呼叫</span>
  </div>
  <p class="s9-dxp-split-note">只画「远征台发射」与「指定收听」两条车道；具体频率、偏移与模式以远征台公告为准。</p>
</aside>`;

/* ---------- 页面板 ---------- */
S9.B.pg_dxpedition = () => {
  const C = S9.DXP_COUNT;
  const T = S9.DXP_TEXT;
  const contract = S9.routeDataContract('/dxpedition', 'operating');

  /* ---------- 页头：身份 + 远征条 ---------- */
  const head = `<div class="s9-dxp-head" ${S9.attrI(1)}>
    <div class="s9-dxp-head-main">
      <span class="s9-dxp-kicker s9-mono">${T.kicker}</span>
      <div class="s9-dxp-title-row">
        <h2 class="s9-h s9-dxp-title">${T.title}</h2>
        <span class="s9-dxp-title-en s9-mono">${T.en}</span>
        <span class="s9-dxp-head-count s9-mono">${C.concepts} 个核心概念 · ${C.tips} 条追台要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-dxp-sub">${escText(T.sub)}</p>
      <p class="s9-dxp-intro">只读任务书：先读远征是什么、为什么稀有、谁在值班、经费从哪来、日志去哪（D1–D5），再按五步规程决定什么时候听、在哪里呼叫、怎么排队与确认。本页不列出具体远征队、呼号、日期、频率或实时状态；追台技巧在 /dx，稀有实体清单在 /most-wanted，海岛通联在 /iota，个人日志与进度在 /log。</p>
      <div class="s9-dxp-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-dxp-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>读任务书</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>守呼叫规程</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">03</b>页尾</span>
      </div>
      <div class="s9-dxp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · LOG', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
      <p class="s9-dxp-bound"><span class="s9-mono">SCOPE</span>本页只解释远征组织与追台规则；具体远征公告、呼号与频率以 DX Cluster / 官方公告为准。</p>
    </div>
    <div class="s9-dxp-head-side">${S9.dxpStrip()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-dxp-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    <div class="s9-dxp-readout-cell" data-tone="accent" role="listitem"><div class="s9-dxp-readout-value"><b class="s9-mono">${String(C.concepts).padStart(2, '0')}</b><span class="s9-mono">个</span></div><span class="s9-dxp-readout-label">核心概念</span><i>D1–D5 · 原文照录</i></div>
    <div class="s9-dxp-readout-cell" data-tone="blue" role="listitem"><div class="s9-dxp-readout-value"><b class="s9-mono">${String(C.tips).padStart(2, '0')}</b><span class="s9-mono">条</span></div><span class="s9-dxp-readout-label">追台规程</span><i>情报 → 纪律 → 轮候 → 确认 → 禁则</i></div>
    <div class="s9-dxp-readout-cell" data-tone="gold" role="listitem"><div class="s9-dxp-readout-value"><b class="s9-mono">${C.strings}</b><span class="s9-mono">段</span></div><span class="s9-dxp-readout-label">原文</span><i>${C.concepts} × 2 + ${C.tips} · ${C.unique} 唯一</i></div>
    <div class="s9-dxp-readout-cell" data-tone="violet" role="listitem"><div class="s9-dxp-readout-value"><b class="s9-mono">${C.search}</b><span class="s9-mono">条</span></div><span class="s9-dxp-readout-label">站内搜索</span><i>${C.concepts} 概念 + ${C.tips} 要点</i></div>
  </div>`;

  /* ---------- 01 远征任务书 ---------- */
  const dossier = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dxp-dossier-h">远征任务书：DXpedition、稀有度、团队配置、经费来源与日志上传</h3>
    <p class="s9-dxp-intro-p">五张档案卡按「是什么 → 为什么追 → 谁在做 → 谁出钱 → 怎么确认」排列。每张卡保留一条原文整句；编号、英文代号、摘词与图形只服务扫读。颜色只标档案分区，不表示稀有度或先后。</p>
    <div class="s9-dxp-grid">${S9.DXP_CONCEPTS.map(S9.dxpCard).join('')}</div>
    <div class="s9-dxp-foot">${F.note('5 条术语与说明逐字照录 ham_web_core::dxpedition::DXPED_CONCEPTS；D1–D5 分区、英文代号、摘词与五张关系图是呈现派生，原文整句仍在每张卡里。页面不写呼号、日期、频率、远征队名或实时状态。')}</div>
  `, { className: 's9-dxp-dossier', attrs: `aria-labelledby="dxp-dossier-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.dossier, `${C.concepts} 张 · D1 宽卡 + D2–D5 2×2 · 原文照录`) })}`;

  /* ---------- 02 追台规程 ---------- */
  const protocol = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dxp-protocol-h">追台规程：读情报、守 split、等点名、走确认与不制造干扰五步</h3>
    <p class="s9-dxp-intro-p">追台不是先按发射键，而是先读情报、守 split、等点名、走确认、全程不制造干扰。左侧五步保留原句；右侧 split 示意只区分「远征台发射」与「指定收听」两条车道，不标具体频率。</p>
    <div class="s9-dxp-protocol-grid">
      <div class="s9-dxp-steps" role="list" aria-label="追台规程五步">${S9.DXP_TIPS.map(S9.dxpStep).join('')}</div>
      ${S9.dxpSplit()}
    </div>
    <div class="s9-dxp-foot">${F.note('5 条要点逐字照录 ham_web_core::dxpedition::DXPED_TIPS；阶段（出发前 / 呼叫时 / 轮候 / 收尾 / 全程）、短名、摘词与 chips 都从原句截词，不改写原句。split 图是示意，不标频率、偏移或模式。')}</div>
  `, { className: 's9-dxp-protocol-panel', attrs: `aria-labelledby="dxp-protocol-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.protocol, `${C.tips} 步 · 原文照录 · 阶段为摘词`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="dxp-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-dxp-after-body">
      <div class="s9-dxp-after-cell">
        <div class="s9-dxp-after-head"><span class="s9-dxp-after-no s9-mono" aria-hidden="true">01</span><span class="s9-dxp-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-dxp-after-figure"><span class="s9-dxp-after-num s9-mono">${C.quiz}</span><span class="s9-dxp-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /dxpedition → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-dxp-after-cell">
        <div class="s9-dxp-after-head"><span class="s9-dxp-after-no s9-mono" aria-hidden="true">02</span><span class="s9-dxp-after-flag s9-mono">静态登记</span></div>
        <div class="s9-dxp-after-figure"><span class="s9-dxp-after-num s9-mono">${C.related}</span><span class="s9-dxp-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-dxp-after-topics">${S9.DXP_RELATED.map(x => F.tag(escText(x.name))).join('')}</div>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记：DX 技巧 / DXCC 稀有度 / IOTA 海岛通联。跳转后离开本页，本板只标位置与顺序。</p>
      </div>
      <div class="s9-dxp-after-cell">
        <div class="s9-dxp-after-head"><span class="s9-dxp-after-no s9-mono" aria-hidden="true">03</span><span class="s9-dxp-after-flag s9-mono">未挂载</span></div>
        <div class="s9-dxp-after-figure"><span class="s9-dxp-after-num s9-mono">—</span><span class="s9-dxp-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">DxpeditionPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-dxp-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-dxp-after', attrs: `aria-labelledby="dxp-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['5 个概念', 'D1–D5 全部上页；D1 宽卡 + D2–D5 2×2', '单测钉住'],
    ['5 条要点', '5 步规程全部上页，顺序照 core', '单测钉住'],
    ['15 段原文', '5 × 2 + 5 全部上页；15 个唯一字符串', '原文照录'],
    ['D1–D5 分区', 'MISSION / RARITY / CREW / FUNDING / LOG', '呈现派生'],
    ['远征条', '路线 + WHY / CREW / FUND / LOG 四行；不写呼号 / 日期 / 频率', '示意样本'],
    ['稀有度尺', '活跃台多 → 少；Most Wanted 越稀有越热', '呈现派生'],
    ['团队矩阵', '操作员 / 设备 / 波段·模式 / 轮班四维', '呈现派生'],
    ['经费来源', '基金会赞助 / 个人募捐 / OQRS 确认费用', '原文摘词'],
    ['日志路径', '远征期间或结束 → Club Log · LoTW → 全球核对', '原文摘词'],
    ['split 示意', '远征台 TX / 指定 RX 两条车道；不标频率', '示意样本'],
    ['页尾自测', '/dxpedition → 操作，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '3 条，静态登记', '静态数据'],
    ['溯源', 'DxpeditionPage 未挂 ProvenanceNote', '缺席'],
    ['站内搜索', `${C.search} 条：5 概念 + 5 要点`, '外壳能力'],
    ['译文覆盖', '14 条知识库键 + DXpedition 专名；标题 / 副标题 / 两个区块标题走界面词典', '译文层'],
    ['窄屏', '单列重排，图随容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('译文') || n.includes('版式') || n.includes('缺席') || n.includes('示意') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：5 个概念与 5 条要点都是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-dxp-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；相关主题已登记，稳定为 3 条。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-dxp-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-dxp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-dxp-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-dxp-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 380px 远征条（1025–1200 为 340px）；4 项读数一行；01 D1 宽卡 + D2–D5 2×2；02 左五步、右 split；03 三格页尾。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，远征条整宽且 ≤ 460px；4 项读数一行；01 D1 宽卡 + 2×2；02 ≥ 901 左右两栏、≤ 900 单列；03 ≥ 901 三格、≤ 900 单列。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 单列；02 单列（split 在五步之后）；03 单列；长句换行不截断。')}
      ${layoutCard('手机预览', 'green', '360 / 390 / 480', '保持 5 张档案卡与 5 步规程；远征条、路线、稀有度尺与 split 图按容器缩放，页面无横向滚动。')}
    </div>
    <div class="s9-dxp-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-dxp-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-dxp-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /dxpedition · 标题 DX 远征（DXpedition）· 副标题 稀有 DXCC 实体的远征队与追台 · 图标 plane · 签名 log', 'registry.rs · data/i18n/zh/radio.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条 × 2 字段：术语 / 说明（逐字）`, 'ham_web_core::dxpedition::DXPED_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('追台要点'), `${C.tips} 条（逐字）`, 'ham_web_core::dxpedition::DXPED_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('区块标题'), '核心概念 → radio.key-concepts-heading；追远征台要点 → common.chasing-dxpeditions', 'data/i18n/{zh,en,es}/{radio,common}.json · t() 中文反查', F.badge('界面词典', 'accent')],
          [F.mono('页面头计数'), `${C.concepts} 个 · ${C.tips} 条 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('D1–D5 分区'), 'MISSION / RARITY / CREW / FUNDING / LOG', '设计板派生 · 按原文语义分区', F.badge('派生')],
          [F.mono('远征条'), '路线 ORIGIN → TARGET + WHY / CREW / FUND / LOG 四行', '按 5 条概念原文画摘要；不写呼号 / 日期 / 频率', F.badge('示意样本')],
          [F.mono('五张关系图'), '路线 / 稀有度尺 / 团队矩阵 / 经费来源 / 日志路径', '呈现派生 · 只画关系与摘词', F.badge('呈现派生')],
          [F.mono('split 示意'), '远征台 TX / 指定 RX 两条车道', '按第 02 条要点画车道；不标频率、偏移或模式', F.badge('示意样本')],
          [F.mono('页尾自测'), '/dxpedition → 操作，A 类题库抽 3 题（可为空）', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${C.related} 条：DX 技巧 · DXCC 稀有度 · IOTA 海岛通联`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('溯源'), '无', 'DxpeditionPage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('站内搜索'), `${C.search} 条：5 条概念 + 5 条要点`, 'core::search::pairs / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `标题 / 副标题 / 两个区块标题走 t()；15 段正文均经 kt_tracked，其中 ${C.translated} 条有 en / es 键（DXpedition 为专名）`, 'data/knowledge-i18n/{en,es}/dxpedition.json（14 键）+ data/i18n/{zh,en,es}/{radio,common}.json', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（dxpedition_data_populated 断言：概念 ≥ 4 / 要点非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '个人日志与进度 /log；稀有实体 /most-wanted；海岛 /iota；DX 技巧 /dx', '本页不引用日志或实时读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.concepts} × 2 + ${C.tips} = ${C.strings}；${C.unique} 个唯一字符串。远征条、D1–D5 分区、五张关系图与 split 示意都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-dxp-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 核心概念卡的第一行', '页头 + **远征条** + 4 项读数 + 三步读法；先看到远征的路线与四行摘要'],
    ['结构', '核心概念 / 追远征台要点两张卡平铺', '**01 任务书 → 02 规程 → 03 页尾**'],
    ['概念', '两列定义列表，5 条同权', '**5 张档案卡**：D1 宽卡 + D2–D5 2×2；每张卡带一张关系图'],
    ['稀有度', '一句「按活跃台数量划分」', '**稀有度尺**：活跃台多 → 少，Most Wanted 越稀有越热；不列实体'],
    ['团队', '一句「多名操作员、多台设备」', '**团队矩阵**：操作员 / 设备 / 波段·模式 / 轮班四维'],
    ['经费', '一句赞助与募捐', '**三条来源**：基金会赞助 / 个人募捐 / OQRS 确认费用'],
    ['日志', '一句 Club Log 与 LoTW', '**日志路径**：远征期间或结束 → Club Log · LoTW → 全球核对'],
    ['要点', '5 条 bullet 同权重', '**5 步规程 + split 示意**：情报 / 纪律 / 轮候 / 确认 / 禁则'],
    ['页尾', '自测与相关主题直接接在要点后', '**03 页尾三格**：自测 3 / 相关 3 / 溯源缺席，位置与行为不变'],
    ['手机', '定义网格与 bullet 直接堆叠', '单列档案卡与单列规程；图按容器缩放，**无横向滚动**'],
    ['视觉', '通用知识页卡片流', '远征任务书语言：远征条、档案编号、稀有度尺、split 车道；全部带「示意 / 摘词」口径'],
    ['能力', '15 段原文', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-dxp-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-dxpedition-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-dxp-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-dxp-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 远征条 + 读法）→ 4 项读数 → 01 任务书 → 02 规程 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条 × 2 字段 + ${C.tips} 条要点 + 远征条 + 5 张关系图 + split 示意；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/dx DX 技巧；/most-wanted DXCC 稀有度；/iota 海岛通联；/log 个人日志与进度；/events 活动日历的远征追踪入口。'],
          ['覆盖路由', '/dxpedition · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-dxp-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · EXPEDITION DOSSIER', 'operating 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dxp-page">
    ${head}
    ${readout}
    ${dossier}
    ${protocol}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
