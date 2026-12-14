/* S9 CONSOLE · s9/src/pages/pg_frequencies.js · 常用频率（/frequencies）页面级板
   功能基线：crates/app/src/pages/frequencies.rs
   + crates/core/src/frequencies.rs::FREQ_GROUPS（6 组 28 条 + 1 条信标保护带脚注）
   + 路由外壳追加的「自测 3 题」（/frequencies → 频率）与「相关主题」。
   版面：页头（身份 + 频点分布）→ 01 应急频带（4 个频点）→ 02–06 频道台（5 层 24 条）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   6 组分组名、28 条（频率, 用途）与 1 条脚注都是 crates/core 的逐字快照。
   频段跨度、MF/VHF/UHF 或业余波段徽标、用途旗标与分布条只是呈现派生：
   原文整句仍在每行的用途里。页面本身没有输入、判分、筛选、详情、存储或请求；
   页尾两个外壳块只标位置与行为。
   真实口径与差异见 docs/design/modern/s9-frequencies-page-redesign.md。 */

/* crates/core/src/frequencies.rs::FREQ_GROUPS（6 组 28 条，顺序与字面照录）。 */
S9.FREQ_GROUPS = [
  {
    cat: '遇险与应急',
    freqs: [
      ['2182 kHz', '海上遇险与呼叫（话音）'],
      ['121.5 MHz', '航空遇险（VHF）'],
      ['243.0 MHz', '航空遇险（军用）'],
      ['406.0–406.1 MHz', '卫星应急示位信标 EPIRB（COSPAS-SARSAT）'],
    ],
    note: null,
  },
  {
    cat: '国际信标网络（NCDXF/IARU）',
    freqs: [
      ['14.100 MHz', '20m 信标'],
      ['18.110 MHz', '17m 信标'],
      ['21.150 MHz', '15m 信标'],
      ['24.930 MHz', '12m 信标'],
      ['28.200 MHz', '10m 信标'],
    ],
    note: '短波业余电台应避免在 IARU 信标工作频率 ±500Hz 范围内发射。',
  },
  {
    cat: 'DX / SSB 呼叫',
    freqs: [
      ['50.110 MHz', '6m DX 呼叫（SSB/CW）'],
      ['144.200 MHz', '2m SSB 呼叫'],
      ['432.100 MHz', '70cm SSB 呼叫'],
      ['29.600 MHz', '10m FM 呼叫'],
    ],
    note: null,
  },
  {
    cat: 'FM 呼叫（中国常用）',
    freqs: [
      ['145.000 MHz', '2m FM 呼叫（中国常用）'],
      ['435.000 MHz', '70cm FM 呼叫（中国常用）'],
      ['145.500 MHz', '2m FM 呼叫（部分地区 / 国际惯例，与 145.000 择一约定）'],
      ['438.500 MHz', '70cm FM 呼叫（部分地区约定）'],
    ],
    note: null,
  },
  {
    cat: 'APRS',
    freqs: [
      ['144.390 MHz', '北美 APRS 常用频率'],
      ['144.640 MHz', '中国 APRS 常用频率'],
    ],
    note: null,
  },
  {
    cat: '数字模式常用（FT8 / RTTY / SSTV / PSK）',
    freqs: [
      ['7.074 MHz', '40m FT8'],
      ['14.074 MHz', '20m FT8'],
      ['21.074 MHz', '15m FT8'],
      ['28.074 MHz', '10m FT8'],
      ['50.313 MHz', '6m FT8'],
      ['144.174 MHz', '2m FT8'],
      ['14.080 MHz', '20m RTTY'],
      ['14.070 MHz', '20m PSK31'],
      ['14.230 MHz', '20m SSTV'],
    ],
    note: null,
  },
];

/* 组级呈现派生：英文族标签、语义色、短名与跨度只服务扫读。
   跨度只在组内单位一致时给出，2182 kHz 组不折算成 MHz，只列 MF / VHF / UHF。 */
S9.FREQ_GROUP_META = [
  { en: 'DISTRESS & EMERGENCY', tone: 'red', family: '应急', short: '遇险与应急', span: 'MF · VHF · UHF' },
  { en: 'NCDXF / IARU BEACONS', tone: 'gold', family: '信标', short: '国际信标', span: '14.100 – 28.200 MHz' },
  { en: 'DX / SSB CALLING', tone: 'blue', family: '呼叫', short: 'DX / SSB 呼叫', span: '29.600 – 432.100 MHz' },
  { en: 'FM CALLING', tone: 'blue', family: '呼叫', short: 'FM 呼叫', span: '145.000 – 438.500 MHz' },
  { en: 'APRS', tone: 'violet', family: '数据', short: 'APRS', span: '144.390 / 144.640 MHz' },
  { en: 'DIGITAL MODES', tone: 'green', family: '数据', short: '数字模式', span: '7.074 – 144.174 MHz' },
];

/* 28 条逐行派生：波段徽标 + 用途旗标。旗标都是用途原文里的词（中国 / 北美 /
   部分地区 / 海上 / 军用 / EPIRB / 信标 / SSB/CW / SSB / FM / FT8 / RTTY / PSK31 / SSTV），
   波段取用途前缀，APRS 两行与应急组按频率量级补齐。 */
S9.FREQ_ROW_META = [
  [
    { band: 'MF', flag: '海上' },
    { band: 'VHF', flag: '航空' },
    { band: 'VHF', flag: '军用' },
    { band: 'UHF', flag: 'EPIRB' },
  ],
  [
    { band: '20m', flag: '信标' },
    { band: '17m', flag: '信标' },
    { band: '15m', flag: '信标' },
    { band: '12m', flag: '信标' },
    { band: '10m', flag: '信标' },
  ],
  [
    { band: '6m', flag: 'SSB/CW' },
    { band: '2m', flag: 'SSB' },
    { band: '70cm', flag: 'SSB' },
    { band: '10m', flag: 'FM' },
  ],
  [
    { band: '2m', flag: '中国' },
    { band: '70cm', flag: '中国' },
    { band: '2m', flag: '部分地区' },
    { band: '70cm', flag: '部分地区' },
  ],
  [
    { band: '2m', flag: '北美' },
    { band: '2m', flag: '中国' },
  ],
  [
    { band: '40m', flag: 'FT8' },
    { band: '20m', flag: 'FT8' },
    { band: '15m', flag: 'FT8' },
    { band: '10m', flag: 'FT8' },
    { band: '6m', flag: 'FT8' },
    { band: '2m', flag: 'FT8' },
    { band: '20m', flag: 'RTTY' },
    { band: '20m', flag: 'PSK31' },
    { band: '20m', flag: 'SSTV' },
  ],
];

/* 拆分「数值 + 单位」：只用于排版（数值大、单位小），不改变原文单位。 */
S9.freqSplit = (text) => {
  const m = String(text).match(/^(.*?)\s*(kHz|MHz)$/);
  return m ? { value: m[1], unit: m[2] } : { value: String(text), unit: '' };
};

S9.FREQ_TOTAL = S9.FREQ_GROUPS.reduce((n, g) => n + g.freqs.length, 0);
S9.FREQ_MAX_GROUP = Math.max(...S9.FREQ_GROUPS.map(g => g.freqs.length));

S9.B.pg_frequencies = () => {
  const groups = S9.FREQ_GROUPS;
  const meta = S9.FREQ_GROUP_META;
  const total = S9.FREQ_TOTAL;
  const noteCount = groups.filter(g => g.note).length;
  const contract = S9.routeDataContract('/frequencies', 'propagation');
  const rest = groups.slice(1);
  const restCount = rest.reduce((n, g) => n + g.freqs.length, 0);

  /* ---------- 页头 ---------- */
  const distRow = (g, i) => {
    const m = meta[i];
    const pct = (g.freqs.length / S9.FREQ_MAX_GROUP) * 100;
    return `<li class="s9-fr-dist-row" data-tone="${m.tone}">
      <span class="s9-fr-dist-no s9-mono">0${i + 1}</span>
      <span class="s9-fr-dist-name">${escText(m.short)}</span>
      <span class="s9-fr-dist-bar" aria-hidden="true"><i style="--v:${pct.toFixed(1)}%"></i></span>
      <span class="s9-fr-dist-n s9-mono">${g.freqs.length}</span>
    </li>`;
  };

  const head = `<div class="s9-fr-head" ${S9.attrI(1)}>
    <div class="s9-fr-head-main">
      <span class="s9-fr-kicker s9-mono">PROPAGATION / COMMON FREQUENCIES</span>
      <div class="s9-fr-title-row">
        <h2 class="s9-h s9-fr-title">常用频率</h2>
        <span class="s9-fr-title-en s9-mono">COMMON FREQUENCIES</span>
        <span class="s9-fr-count s9-mono">${groups.length} 组 · ${total} 个频点 · ${noteCount} 条提醒</span>
      </div>
      <p class="s9-fr-sub">遇险应急 · 信标 · 呼叫 · APRS · 数字模式</p>
      <p class="s9-fr-scope">只做频点速查：每组给频率、波段与用途，用途整句照录 core。波段范围、权限与频率协调属于 /bands、/bandplan、/coordination；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-fr-head-side">
      <div class="s9-fr-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
      <div class="s9-fr-dist">
        <div class="s9-fr-dist-head"><span>频点分布 / INVENTORY</span><span class="s9-mono">${total} 点</span></div>
        <ul class="s9-fr-dist-list">${groups.map(distRow).join('')}</ul>
        <p class="s9-fr-dist-note">条形只表条数，不是频率轴；计数取自 FREQ_GROUPS。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 应急频带 ---------- */
  const watchCell = ([freq, use], i) => {
    const { value, unit } = S9.freqSplit(freq);
    const rowMeta = S9.FREQ_ROW_META[0][i];
    return `<article class="s9-fr-watch-cell">
      <div class="s9-fr-watch-cell-head">
        <span class="s9-fr-band">${escText(rowMeta.band)}</span>
        <span class="s9-fr-flag">${escText(rowMeta.flag)}</span>
      </div>
      <div class="s9-fr-watch-read"><b>${escText(value)}</b><i class="s9-mono">${escText(unit)}</i></div>
      <p class="s9-fr-watch-use">${escText(use)}</p>
    </article>`;
  };

  const watch = `${F.panel('', '', `
    <div class="s9-fr-watch-head">
      <span class="s9-fr-watch-no s9-mono">01</span>
      <h3 class="s9-fr-watch-title" id="fr-watch">遇险与应急</h3>
      <span class="s9-fr-watch-en s9-mono">DISTRESS &amp; EMERGENCY</span>
      <span class="s9-fr-watch-count s9-mono">${groups[0].freqs.length} 频点</span>
      <span class="s9-fr-watch-span s9-mono">MF · VHF · UHF</span>
    </div>
    <div class="s9-fr-watch-grid">${groups[0].freqs.map(watchCell).join('')}</div>
    <div class="s9-fr-watch-foot">
      ${F.note('本组 4 条都写明遇险 / 应急用途，是页面里唯一的遇险频点集合；其余 5 组分别是信标、呼叫与数据。速查不代替频段规划与当地规定。')}
    </div>
  `, { className: 's9-fr-watch', rawBody: true, attrs: `data-tone="red" aria-labelledby="fr-watch" ${S9.attrI(2)}`, tag: 'section' })}`;

  /* ---------- 02–06 频道台 ---------- */
  const row = (freq, use, rowMeta) => {
    const { value, unit } = S9.freqSplit(freq);
    return `<div class="s9-fr-row">
      <span class="s9-fr-band">${escText(rowMeta.band)}</span>
      <span class="s9-fr-freq"><b>${escText(value)}</b><i class="s9-mono">${escText(unit)}</i></span>
      <span class="s9-fr-use">${escText(use)}</span>
      <span class="s9-fr-flag">${escText(rowMeta.flag)}</span>
    </div>`;
  };

  /* 信标保护带：脚注是 core 原文，「±500 Hz」只是把原文里的数字提出来做键。 */
  const guard = `<div class="s9-fr-guard">
    <div class="s9-fr-guard-key">
      <span class="s9-mono">±500 Hz</span>
      <span class="s9-fr-guard-label">保护带 / GUARD</span>
    </div>
    <p>${escText(groups[1].note)}</p>
  </div>`;

  /* 数字模式读法：4 条 HF FT8 尾号一致，是用途句里的真实读数，不新增频点。 */
  const digitalNote = `<div class="s9-fr-read">
    <span class="s9-fr-read-label s9-mono">读法 / READ</span>
    <p>4 条 HF FT8 频点（40m / 20m / 15m / 10m）尾号都是 .074；6m 与 2m 分别用 50.313 与 144.174。RTTY / PSK31 / SSTV 各一条，都在 20m。</p>
  </div>`;

  const tier = (g, i) => {
    const m = meta[i + 1];
    return `<section class="s9-fr-tier" data-tone="${m.tone}" aria-labelledby="fr-g-${i + 2}">
      <header class="s9-fr-tier-head">
        <span class="s9-fr-tier-no s9-mono">0${i + 2}</span>
        <h3 class="s9-fr-tier-name" id="fr-g-${i + 2}">${escText(g.cat)}</h3>
        <span class="s9-fr-tier-count s9-mono">${g.freqs.length} 频点</span>
        <span class="s9-fr-tier-family">${escText(m.family)} / ${escText(m.en)}</span>
        <span class="s9-fr-tier-span s9-mono">${escText(m.span)}</span>
      </header>
      <div class="s9-fr-rows">
        ${g.freqs.map(([f, u], ri) => row(f, u, S9.FREQ_ROW_META[i + 1][ri])).join('')}
      </div>
      ${i === 0 ? guard : ''}
      ${i === 4 ? digitalNote : ''}
    </section>`;
  };

  const deck = `${F.panel('', '', `
    ${rest.map(tier).join('')}
    <div class="s9-fr-deck-foot">${F.note('波段徽标与用途旗标只是扫读层：波段取用途前缀，APRS 两行与应急组按频率量级补齐；组跨度只描述本组列出的频点，不是波段边界；用途整句逐字照录 core，未被改写。')}</div>
  `, { className: 's9-fr-deck', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('频道台 / CHANNEL DECK', `02–06 · ${rest.length} 组 ${restCount} 频点 · 保持原顺序`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-fr-after-body">
      <div class="s9-fr-after-cell">
        <div class="s9-fr-after-cell-head">
          <span class="s9-fr-after-no s9-mono">01</span>
          <span class="s9-fr-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-fr-after-figure"><span class="s9-fr-after-num">3</span><span class="s9-fr-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /frequencies → 频率 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-fr-after-cell">
        <div class="s9-fr-after-cell-head">
          <span class="s9-fr-after-no s9-mono">02</span>
          <span class="s9-fr-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-fr-topics">${['波段表', '波段规划', '传播与电离层', '频率协调'].map(t => F.tag(t)).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-fr-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-fr-after', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-fr-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-fr-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-fr-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-fr-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右分布；应急频带 4 列；频道台 5 层，每层两列 24 行，组头跨度靠右。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，分布整宽两列 3 行；应急频带 2×2；频道台每层单列，组头跨度换到下一行。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '应急频带 2×2（480 以下单列）；频道行拆成两行：波段 + 频率 / 用途 + 旗标；保护带与读法纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-fr-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-fr-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-fr-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('分组表'), `${groups.length} 组：${groups.map(g => g.freqs.length).join(' / ')} = ${total} 条`, 'ham_web_core::frequencies::FREQ_GROUPS', F.badge('静态数据', 'accent')],
          [F.mono('频点字段'), '每条 2 字段：频率 / 用途；单位保留 kHz 与 MHz 原文', 'FREQ_GROUPS[i].freqs', F.badge('静态数据', 'accent')],
          [F.mono('保护带脚注'), '1 条：IARU 信标工作频率 ±500Hz 内避免发射', 'FREQ_GROUPS[1].note', F.badge('静态数据', 'accent')],
          [F.mono('波段 / 旗标'), 'MF · VHF · UHF 或 20m–70cm；旗标取用途原文的词', '设计板派生 · 不改写原文', F.badge('派生')],
          [F.mono('组跨度'), '仅组内单位一致时给 MHz 跨度；2182 kHz 组只列频段名', '设计板派生 · 由频率读数排序', F.badge('派生')],
          [F.mono('页尾自测'), '/frequencies → 频率，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '波段表 / 波段规划 / 传播与电离层 / 频率协调', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${total} 条频点入索引：标题为频率，说明为「分组 · 用途」`, 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'frequencies.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥20 条）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('组跨度、频段徽标、用途旗标、分布条与「读法」都是版式层：core 只有 6 组（频率, 用途）与 1 条脚注；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-fr-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-fr-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 应急频带 → 02–06 频道台 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${groups.length} 组共 ${total} 条（频率 + 用途）+ 1 条保护带；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/bands 波段表；/bandplan 波段规划；/propagation 传播与电离层；/coordination 频率协调。本页只做频点速查。'],
          ['覆盖路由', '/frequencies · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-fr-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-IDX', 'index 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-fr-page">
    ${head}
    ${watch}
    ${deck}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
