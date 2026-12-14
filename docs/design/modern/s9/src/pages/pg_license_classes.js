/* S9 CONSOLE · s9/src/pages/pg_license_classes.js · A/B/C 类操作证权限（/license-classes）页面级板
   功能基线：crates/app/src/pages/license_classes.rs
   + crates/core/src/reference.rs::LICENSE_CLASSES（3 类：class / freq / power / note）
   + crates/core/src/license_classes.rs::{CLASS_USAGE, BAND_PERMISSIONS, CLASS_TIPS}
   + 路由外壳追加的「自测 3 题」「相关主题」；页面本身没有输入、判分、存储或请求。
   版面：页头 → 操作证阶梯（3 类 × 频率 / 两段功率 / 场景）→ 波段权限矩阵
        → 备考要点 → 溯源 → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   类别、用途、波段与要点是 crates/core 的逐字快照（编译期常量），不改写数字；
   「30MHz 以下 / 以上」「可用圆点」与「要点标签」只是呈现派生，原文仍在数据契约登记。
   真实口径与差异见 docs/design/modern/s9-license-classes-page-redesign.md。 */

/* crates/core/src/reference.rs::LICENSE_CLASSES（3 条，字段逐字照录） */
S9.LICENSE_CLASS_ROWS = [
  {
    class: 'A',
    freq: '30–3000MHz（30MHz 以上）',
    power: '≤ 25W',
    note: '入门类别，覆盖 VHF/UHF 及微波频段，适合手台、车台和中继通联。',
  },
  {
    class: 'B',
    freq: '30MHz 以下 或 30MHz 以上',
    power: '30MHz 以下 ≤ 15W（不大于 15W）；30MHz 以上 ≤ 25W',
    note: '可进行短波（HF）通联，但功率受限。',
  },
  {
    class: 'C',
    freq: '30MHz 以下 或 30MHz 以上',
    power: '30MHz 以下 ≤ 1000W；30MHz 以上 ≤ 25W',
    note: '最高类别，短波段可使用大功率。',
  },
];

/* crates/core/src/license_classes.rs::CLASS_USAGE（3 条，顺序照录） */
S9.LICENSE_CLASS_USAGE = [
  '手台、车台、中继通联，覆盖 30MHz 以上 VHF/UHF 本地通信。',
  '在 A 类基础上增加短波（HF），可全球远距离通联；30MHz 以下 ≤15W（不大于 15W）。',
  '频段与 B 类相同，短波可用大功率（≤1000W），适合竞赛与远距离 DX。',
];

/* crates/core/src/license_classes.rs::BAND_PERMISSIONS（6 条，顺序与原文照录）。
   classes 只为「可用圆点」的呈现派生，不改写 perm 原文。 */
S9.LICENSE_BAND_ROWS = [
  { band: '160m / 80m / 40m / 20m 等短波', classes: ['B', 'C'], perm: 'B、C 类（30MHz 以下）', group: 'hf' },
  { band: '10m（28–29.7MHz）', classes: ['B', 'C'], perm: 'B、C 类（仍属短波，低于 30MHz）', group: 'hf' },
  { band: '6m 及以上（50MHz 以上）', classes: ['A', 'B', 'C'], perm: 'A、B、C 类', group: 'vhf' },
  { band: '2m / 70cm', classes: ['A', 'B', 'C'], perm: 'A、B、C 类', group: 'vhf' },
  { band: '23cm / 13cm 等 3GHz 以下微波', classes: ['A', 'B', 'C'], perm: 'A、B、C 类', group: 'vhf' },
  { band: '3GHz 以上微波（5cm、3cm 等）', classes: ['B', 'C'], perm: 'B、C 类', group: 'vhf' },
];

/* 波段分组：按 30MHz 门槛把 6 条分成两段，只影响阅读顺序。 */
S9.LICENSE_BAND_GROUPS = [
  { id: 'hf', label: 'HF · 30MHz 以下', note: '短波' },
  { id: 'vhf', label: 'VHF / UHF / 微波 · 30MHz 以上', note: '超短波与微波' },
];

/* crates/core/src/license_classes.rs::CLASS_TIPS（5 条，顺序与原文照录） */
S9.LICENSE_TIPS = [
  'A 类为入门类别，通过后方可申请 B 类，依次递进。',
  '各等级可用频段与功率上限不同：A 类限 30MHz 以上且 ≤25W；B 类在 30MHz 以下 ≤15W，是各等级中最严格的功率限值（比 A 类的 25W 更低）；C 类频段与 B 类相同，30MHz 以下可到 ≤1000W。以现行《业余无线电台管理办法》为准。',
  '功率指发射机射频输出（峰包功率 PEP）上限。',
  '实际可用频率以国家无线电管理机构公布的划分表为准。',
  '操作证与电台执照是两回事，设台还需单独申领电台执照。',
];

/* 要点左侧 2 字标签：只为扫读，正文仍逐字照录。 */
S9.LICENSE_TIP_LABELS = ['递进', '口径', 'PEP', '划分', '证照'];

S9.B.pg_license_classes = () => {
  const rows = S9.LICENSE_CLASS_ROWS;
  const bands = S9.LICENSE_BAND_ROWS;
  const groups = S9.LICENSE_BAND_GROUPS;
  const tips = S9.LICENSE_TIPS;
  const contract = S9.routeDataContract('/license-classes', 'reference');

  /* 频率范围按原文拆行：A 类拆「值 + 括注」，B / C 拆「以下 / 以上」两段。 */
  const freqHtml = (row) => {
    const orParts = row.freq.split(' 或 ');
    if (orParts.length === 2) {
      return `<span class="s9-lc-freq-value s9-mono">${escText(orParts[0])}</span><span class="s9-lc-freq-or">或</span><span class="s9-lc-freq-value s9-mono">${escText(orParts[1])}</span>`;
    }
    const match = row.freq.match(/^(.+?)（(.+)）$/);
    if (match) {
      return `<span class="s9-lc-freq-value s9-mono">${escText(match[1])}</span><span class="s9-lc-freq-note">（${escText(match[2])}）</span>`;
    }
    return `<span class="s9-lc-freq-value s9-mono">${escText(row.freq)}</span>`;
  };

  /* 功率闸门：B / C 按 core 原文的「；」拆两段；A 的 30MHz 以下由频率范围派生。 */
  const gateFor = (row, band) => {
    const powerParts = row.power.split('；');
    if (band === 'HF') {
      if (row.class === 'A') {
        return {
          band: 'HF',
          label: '30MHz 以下',
          value: '不可用',
          on: false,
          derived: 'A 类频率范围不含 30MHz 以下',
        };
      }
      const hf = powerParts[0] ? powerParts[0].replace(/^30MHz 以下\s*/, '') : row.power;
      return { band: 'HF', label: '30MHz 以下', value: hf, on: true, emphasis: true };
    }
    const vhf = powerParts.length > 1
      ? powerParts[1].replace(/^30MHz 以上\s*/, '')
      : row.power;
    return { band: 'VHF+', label: '30MHz 以上', value: vhf, on: true };
  };

  const gateHtml = (gate) => `<div class="s9-lc-gate" data-band="${gate.band === 'HF' ? 'hf' : 'vhf'}" data-on="${gate.on ? 1 : 0}"${gate.emphasis ? ' data-emphasis="1"' : ''}>
    <span class="s9-lc-gate-band s9-mono">${gate.band}</span>
    <span class="s9-lc-gate-label">${gate.label}</span>
    <span class="s9-lc-gate-value s9-mono">${escText(gate.value)}</span>
    ${gate.derived ? `<span class="s9-sr-only">（不可用由频率范围派生：${escText(gate.derived)}）</span>` : ''}
  </div>`;

  /* 页头覆盖尺：只编码 30MHz 门槛，读屏用一行文字替代。 */
  const coverage = `<div class="s9-lc-cover" aria-hidden="true">
    <div class="s9-lc-cover-axis"><span>HF · 以下</span><span>30MHz</span><span>以上 · VHF+</span></div>
    ${rows
      .map(
        (row) => `<div class="s9-lc-cover-row">
        <span class="s9-lc-cover-letter s9-mono">${row.class}</span>
        <span class="s9-lc-cover-seg" data-on="${row.class === 'A' ? 0 : 1}"></span>
        <span class="s9-lc-cover-seg" data-on="1"></span>
      </div>`,
      )
      .join('')}
    <div class="s9-lc-cover-foot">频率覆盖 · 按 30MHz 口径</div>
  </div>
  <p class="s9-sr-only">频率覆盖：A 类仅 30MHz 以上；B / C 类覆盖 30MHz 以下与 30MHz 以上。</p>`;

  const head = `<div class="s9-lc-head" ${S9.attrI(1)}>
    <div class="s9-lc-head-main">
      <span class="s9-lc-kicker s9-mono">REFERENCE / LICENSE CLASSES</span>
      <div class="s9-lc-title-row">
        <h2 class="s9-h s9-lc-title">A/B/C 类操作证权限</h2>
        <span class="s9-lc-title-mod s9-mono">CN · 操作证</span>
        <span class="s9-lc-count s9-mono">${rows.length} 类别 · ${bands.length} 波段组 · ${tips.length} 要点</span>
      </div>
      <p class="s9-lc-sub">频率范围 · 功率上限 · 适用场景</p>
      <p class="s9-lc-scope">只做操作证权限速查：功率为发射机射频输出（PEP）上限；操作证与电台执照是两回事，设台另需执照。法规原文见 <a href="#/pg_radio_law" data-act="go" data-board="pg_radio_law">法规原文库</a>，设台清单见 <a href="#/pg_license" data-act="go" data-board="pg_license">执照申办</a>。</p>
    </div>
    <div class="s9-lc-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
      ${coverage}
    </div>
  </div>`;

  const classCard = (row, i) => {
    const hf = gateFor(row, 'HF');
    const vhf = gateFor(row, 'VHF+');
    return `<article class="s9-lc-class" data-class="${row.class}" ${S9.attrI(i + 3)}>
      <header class="s9-lc-class-head">
        <span class="s9-lc-class-no s9-mono">${pad(i + 1)}</span>
        <span class="s9-lc-class-letter s9-mono" aria-hidden="true">${row.class}</span>
        <div class="s9-lc-class-id">
          <h3>${row.class} 类</h3>
          <span class="s9-lc-class-en s9-mono">CLASS ${row.class}</span>
        </div>
      </header>
      <div class="s9-lc-class-freq">
        <span class="s9-lc-label">频率范围</span>
        <p class="s9-lc-freq">${freqHtml(row)}</p>
      </div>
      <div class="s9-lc-gates">
        <span class="s9-lc-label">功率上限</span>
        ${gateHtml(hf)}
        ${gateHtml(vhf)}
      </div>
      <p class="s9-lc-class-note"><span class="s9-lc-label">说明</span>${escText(row.note)}</p>
      <div class="s9-lc-class-usage">
        <span class="s9-lc-label">典型设备与场景</span>
        <p>${escText(S9.LICENSE_CLASS_USAGE[i] || '')}</p>
      </div>
      <span class="s9-sr-only">频率范围 ${escText(row.freq)}；功率上限 ${escText(row.power)}。</span>
    </article>`;
  };

  const ladder = `${F.panel('', '', `
    <div class="s9-lc-rule-row">
      ${F.iconSvg('info', { className: 's9-ico-inline' })}
      <span>30MHz 是功率口径的分界：以上 A/B/C 同为 <b>≤25W</b>；以下 A 不可用、B <b>≤15W</b>、C <b>≤1000W</b>。功率指发射机射频输出（PEP）上限。</span>
      <span class="s9-lc-rule-tag s9-mono">PEP · 射频输出</span>
    </div>
    <div class="s9-lc-classes">${rows.map(classCard).join('')}</div>
    <div class="s9-lc-panel-foot">${F.note('A 类「30MHz 以下不可用」由频率范围派生；B / C 的功率值按 core 原文以「；」分段呈现，原文另在数据契约登记。')}</div>
  `, { className: 's9-lc-ladder', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('操作证阶梯 / CLASS LADDER', `${rows.length} 类别 · 频率 / 功率 / 场景`) })}`;

  const permCell = (cls, on) => `<div class="s9-lc-perm" role="cell" data-class="${cls}" data-on="${on ? 1 : 0}">
    <span class="s9-lc-perm-label s9-mono">${cls}</span>
    <span class="s9-lc-dot" aria-hidden="true">${F.iconSvg(on ? 'check' : 'minus', { className: 's9-lc-dot-ico' })}</span>
    <span class="s9-sr-only">${cls} 类${on ? '可用' : '不可用'}</span>
  </div>`;

  const bandRow = (row) => `<div class="s9-lc-band-row" role="row" data-group="${row.group}">
    <div class="s9-lc-band-name" role="rowheader">${escText(row.band)}</div>
    <div class="s9-lc-perms" role="presentation">
      ${['A', 'B', 'C'].map((cls) => permCell(cls, row.classes.includes(cls))).join('')}
    </div>
    <div class="s9-lc-band-src" role="cell">${escText(row.perm)}</div>
  </div>`;

  const bandGroups = groups
    .map((group) => {
      const groupRows = bands.filter((row) => row.group === group.id);
      if (!groupRows.length) return '';
      return `<div class="s9-lc-band-group" role="rowgroup">
        <div class="s9-lc-band-group-head" role="row">
          <div role="columnheader" aria-colspan="5"><span>${group.label}</span><em>${group.note} · ${groupRows.length} 条</em></div>
        </div>
        ${groupRows.map(bandRow).join('')}
      </div>`;
    })
    .join('');

  const bandPanel = `${F.panel('', '', `
    <div class="s9-lc-rule-row">
      ${F.iconSvg('info', { className: 's9-ico-inline' })}
      <span>圆点按权限原文派生：<b>${F.iconSvg('check', { className: 's9-ico-inline' })}可用</b> / <b>${F.iconSvg('minus', { className: 's9-ico-inline' })}不可用</b>；原文逐条照录，两者冲突时以原文为准。</span>
      <span class="s9-lc-rule-tag s9-mono">派生呈现 · 原文为准</span>
    </div>
    <div class="s9-lc-band-scroll" tabindex="0" role="region" aria-label="波段权限矩阵（可横向滚动）">
      <div class="s9-lc-band" role="table" aria-label="A/B/C 类波段权限速查">
        <div class="s9-lc-band-head" role="row">
          <div class="s9-lc-band-h" role="columnheader">波段 / BAND</div>
          ${['A', 'B', 'C']
            .map(
              (cls) => `<div class="s9-lc-class-h" role="columnheader"><span class="s9-mono">${cls}</span><span class="s9-lc-class-h-sub">类</span></div>`,
            )
            .join('')}
          <div class="s9-lc-src-h" role="columnheader">权限原文 / SOURCE</div>
        </div>
        ${bandGroups}
      </div>
    </div>
    <div class="s9-lc-panel-foot">${F.note('分组「HF · 30MHz 以下 / VHF · UHF · 微波 · 30MHz 以上」为呈现派生；每条仍显示 core 原文。')}</div>
  `, { className: 's9-lc-bands-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('波段权限速查 / BAND PRIVILEGES', `${bands.length} 波段组 · A / B / C`) })}`;

  const notes = `${F.panel('', '', `
    <div class="s9-lc-notes" role="list">
      ${tips
        .map(
          (tip, i) => `<div class="s9-lc-note" role="listitem" data-tip="${i + 1}">
        <span class="s9-lc-note-no s9-mono">${pad(i + 1)}</span>
        <span class="s9-lc-note-label s9-mono">${S9.LICENSE_TIP_LABELS[i] || ''}</span>
        <p>${escText(tip)}</p>
      </div>`,
        )
        .join('')}
    </div>
    <div class="s9-lc-panel-foot">${F.note('编号与左侧 2 字标签是呈现派生；右侧正文逐字照录 CLASS_TIPS。')}</div>
  `, { className: 's9-lc-notes-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('备考要点 / EXAM NOTES', `${tips.length} 条 · 原文顺序`) })}`;

  const provenance = `<div class="s9-lc-provenance" ${S9.attrI(5)}>
    ${F.iconSvg('book', { className: 's9-ico-inline' })}
    <span>依据</span>
    <span>《业余无线电台管理办法》第三十条及附件（A/B/C 类操作技术能力对应频段与功率）</span>
    <span class="s9-mono">2026-10 核对</span>
  </div>`;

  const after = `${F.panel('', '', `
    <div class="s9-lc-after-body">
      <div class="s9-lc-after-cell">
        <span class="s9-lc-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /license-classes → 法规 从 A 类题库抽 3 题；即时判分 / 换一组。题库无候选时整块不出现。</p>
      </div>
      <div class="s9-lc-after-cell">
        <span class="s9-lc-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">考试速查 / 执照申办 / 法规与管理；跳转后离开本页。</p>
      </div>
    </div>
    <div class="s9-lc-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-lc-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-lc-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-lc-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-lc-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-lc-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '三列阶梯：A/B/C 并排；波段矩阵 5 列（波段 + A/B/C + 原文）；要点用标签轨。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '阶梯改为三行横档：类别栏 + 频率 / 功率 / 场景；矩阵类别列收窄，仍无页面横向滚动。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '阶梯单列；矩阵每行变块：波段名 + A/B/C 圆点 + 原文；要点标签移到行首。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-lc-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-lc-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-lc-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('类别表'), `${rows.length} 条：class / freq / power / note`, 'ham_web_core::reference::LICENSE_CLASSES', F.badge('静态数据', 'accent')],
          [F.mono('典型设备'), `${rows.length} 条：class + usage`, 'ham_web_core::license_classes::CLASS_USAGE', F.badge('静态数据', 'accent')],
          [F.mono('波段权限'), `${bands.length} 条：band + 允许类别 + 原文`, 'ham_web_core::license_classes::BAND_PERMISSIONS', F.badge('静态数据', 'accent')],
          [F.mono('功率常数'), 'A 25W · B HF 15W · C HF 1000W；30MHz 以上同为 25W', 'license_classes::{CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W}', F.badge('单一来源', 'accent')],
          [F.mono('门槛常数'), '30MHz / 3000MHz', 'license_classes::{VHF_THRESHOLD_MHZ, CLASS_A_UPPER_MHZ}', F.badge('静态数据', 'accent')],
          [F.mono('派生呈现'), '覆盖尺 · 两段功率闸门 · 波段圆点 · 要点标签', '设计板派生 · 不改写原文', F.badge('派生')],
          [F.mono('页尾自测'), '/license-classes → 法规，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '考试速查 / 执照申办 / 法规与管理', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked / tf 挂知识库词典（en / es）', 'license_classes.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（license_classes_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('30MHz 与 3000MHz 是 license_classes 的单一事实来源；本板不另写数字。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。')}
  `, { className: 's9-lc-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-lc-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 操作证阶梯 → 波段权限速查 → 备考要点 → 溯源 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', '本页 = 3 类 ×（频率 / 功率 / 场景）+ 6 波段组 + 5 要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。'],
          ['相邻页面', '/radio-law 读《办法》原文；/license 办设台清单；/reference 回考试速查。本页只做 A/B/C 权限速查。'],
          ['覆盖路由', '/license-classes · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-lc-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-lc-page">
    ${head}
    ${ladder}
    ${bandPanel}
    ${notes}
    ${provenance}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
