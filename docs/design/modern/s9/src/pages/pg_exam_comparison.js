/* S9 CONSOLE · s9/src/pages/pg_exam_comparison.js · 多国题库对照（/exam-comparison）页面级板
   功能基线：crates/app/src/pages/exam_comparison.rs + crates/core/src/exam_comparison.rs::SYSTEMS。
   页面只有静态数据：3 套体系 × 3 个级别，级别字段 name / privileges / exam，
   每套体系另有 authority / source(名称, URL) / coverage；页头标题 / 副标题 / hint，
   页尾 ProvenanceNote。页面没有搜索 / 筛选 / 排序 / 详情 / 判分 / 输入 / 存储 / 请求。
   路由外壳对本页既不挂 TopicQuiz 也不挂 RelatedTopics（topic_quiz::TOPIC_TOPS 与
   core::related::RELATED 都没有 /exam-comparison），因此本板不画页尾自测 / 相关主题。

   版面：页头 → 三体系对照矩阵（3 序位 × 3 体系）→ 体系档案（依据 / 来源 / 收录）
        → 数字口径 → 溯源 → 版式状态 / 数据契约 / 族级参考。

   数据是 SYSTEMS 的逐字快照，不改写数字；序位对齐是设计板派生的呈现分组，
   不是 core 字段、也不代表官方等价认定。真实口径见 docs/design/modern/s9-exam-comparison-page-redesign.md。 */

/* crates/core/src/exam_comparison.rs::SYSTEMS（逐字照录，顺序不变） */
S9.EXAM_COMPARISON_SYSTEMS = [
  {
    country: '中国', code: 'CN', title: 'A / B / C 类操作技术能力验证',
    authority: '无线电管理机构（考试形式以当地通知为准）',
    source: ['《业余无线电台管理办法》（条文见本站法规原文库）', '/radio-law'],
    coverage: '本站已收录 A/B/C 全量题库与练习、模考（这是本站的主场）。',
    state: 'home',
    levels: [
      { name: 'A 类', privileges: '30MHz 以上 VHF/UHF（≤25W）', exam: '笔试机考，题数与时长以当地通知为准' },
      { name: 'B 类', privileges: 'A 类全部 + HF 短波（30MHz 以下 ≤15W）', exam: '笔试机考，题数与时长以当地通知为准' },
      { name: 'C 类', privileges: 'B 类频段 + 大功率（30MHz 以下 ≤1000W）', exam: '笔试机考，题数与时长以当地通知为准' },
    ],
  },
  {
    country: '美国', code: 'US', title: 'FCC 业余无线电执照',
    authority: 'FCC 出题，NCVEC 维护题库，VE（志愿考官）执考',
    source: ['NCVEC 题库（ncvec.org）', 'https://www.ncvec.org'],
    coverage: '本站暂未收录 FCC 题库全文 —— 数据量与翻译质量考量；此处只做结构对照。',
    state: 'reference',
    levels: [
      { name: 'Technician', privileges: 'VHF/UHF 及部分 HF 窄段语音与数据（初级）', exam: '35 题，答对 26 题（74%）通过' },
      { name: 'General', privileges: '大部分 HF 频段全模式', exam: '35 题，答对 26 题（74%）通过' },
      { name: 'Amateur Extra', privileges: '全部业余频段与满功率', exam: '50 题，答对 37 题（74%）通过' },
    ],
  },
  {
    country: '英国', code: 'UK', title: 'Ofcom 业余无线电执照',
    authority: 'Ofcom 发证，RSGB 组织考试',
    source: ['RSGB 官方考纲（2024 v1.6b）', 'https://rsgb.org'],
    coverage: '本站暂未收录 Ofcom 题库全文 —— 同上，只做结构对照。',
    state: 'reference',
    levels: [
      { name: 'Foundation', privileges: '受限功率的入门执照', exam: '26 题 / 60 分钟，73%（19 题）通过' },
      { name: 'Intermediate', privileges: '中等功率与更多频段', exam: '46 题 / 90 分钟，61%（28 题）通过' },
      { name: 'Full', privileges: '最高功率（400W 级）与全部业余频段', exam: '58 题 / 2 小时，60%（35 题）通过' },
    ],
  },
];

/* 三套体系各 3 级，按由低到高的序位横向对齐；只影响排列，不是等价认定。 */
S9.EXAM_COMPARISON_TIERS = [
  { no: '01', label: '第 1 级', hint: '各体系入门档' },
  { no: '02', label: '第 2 级', hint: '权限随序位递增' },
  { no: '03', label: '第 3 级', hint: '各体系最高档' },
];

S9.B.pg_exam_comparison = () => {
  const systems = S9.EXAM_COMPARISON_SYSTEMS;
  const tiers = S9.EXAM_COMPARISON_TIERS;
  const levelCount = systems.reduce((n, s) => n + s.levels.length, 0);
  const contract = S9.routeDataContract('/exam-comparison', 'reference');

  /* 三旗刻度只是页头装饰：三个码位不编码数据，读屏跳过。 */
  const tierRibbon = `<span class="s9-ec-ribbon" aria-hidden="true">${systems
    .map((s) => `<i data-code="${escText(s.code)}"></i>`)
    .join('')}</span>`;

  const head = `<div class="s9-ec-head" ${S9.attrI(1)}>
    <div class="s9-ec-head-main">
      <span class="s9-ec-kicker s9-mono">REFERENCE / EXAM COMPARISON</span>
      <div class="s9-ec-title-row">
        <h2 class="s9-h s9-ec-title">多国题库对照</h2>
        <span class="s9-ec-title-mod s9-mono">CN · US · UK</span>
        <span class="s9-ec-count s9-mono">${systems.length} 体系 · ${levelCount} 级别 · ${systems.length} 来源</span>
      </div>
      <p class="s9-ec-sub">中国 A/B/C · 美国 FCC · 英国 Ofcom —— 结构与官方入口</p>
      <p class="s9-ec-scope">只做结构对照：本站暂未收录 FCC / Ofcom 题库全文，数字以各官方来源为准。</p>
    </div>
    <div class="s9-ec-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
      ${tierRibbon}
      ${F.note('序位刻度 · 装饰，不代表等级等价')}
    </div>
  </div>`;

  const stateBadge = (s) => F.badge(s.state === 'home' ? '本站主场' : '仅结构对照', s.state === 'home' ? 'accent' : '');

  const cell = (system, tierIndex) => {
    const level = system.levels[tierIndex];
    return `<div class="s9-ec-cell" data-code="${escText(system.code)}" data-tier="${tierIndex + 1}">
      <div class="s9-ec-cell-name s9-mono">${escText(level.name)}</div>
      <p class="s9-ec-cell-priv">${escText(level.privileges)}</p>
      <p class="s9-ec-cell-exam">${escText(level.exam)}</p>
    </div>`;
  };

  const matrix = `${F.panel('', '', `
    <div class="s9-ec-matrix-note">
      ${F.iconSvg('info', { className: 's9-ico-inline' })}
      <span>三套体系各 3 级，按由低到高的序位横向对齐；序位对齐只为对照阅读，<b>非官方等价认定</b>。</span>
      <span class="s9-ec-matrix-note-tag s9-mono">呈现对齐 · 非等价</span>
    </div>
    <div class="s9-ec-matrix-scroll" tabindex="0" role="region" aria-label="三体系对照矩阵（可横向滚动）">
      <div class="s9-ec-grid" role="table" aria-label="中国 / 美国 / 英国认证体系结构对照">
        <div class="s9-ec-grid-head" role="row">
          <div class="s9-ec-tier-head s9-mono" role="columnheader">序位</div>
          ${systems
            .map((s) => `<div class="s9-ec-sys-head" role="columnheader">
              <span class="s9-ec-sys-code s9-mono">${escText(s.code)}</span>
              <span class="s9-ec-sys-country">${escText(s.country)}</span>
              <span class="s9-ec-sys-title">${escText(s.title)}</span>
              ${stateBadge(s)}
            </div>`)
            .join('')}
        </div>
        ${tiers
          .map(
            (t, i) => `<div class="s9-ec-grid-row" role="row" data-tier="${i + 1}">
            <div class="s9-ec-tier" role="rowheader">
              <span class="s9-ec-tier-no s9-mono">${t.no}</span>
              <span class="s9-ec-tier-label">${t.label}</span>
              <span class="s9-ec-tier-hint">${t.hint}</span>
            </div>
            ${systems.map((s) => `<div role="cell">${cell(s, i)}</div>`).join('')}
          </div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="s9-ec-matrix-foot">
      ${F.note('每格三级字段均逐字照录 core：等级名 / 权限摘要 / 考试形式。中国「题数与时长以当地通知为准」是刻意不写数字，不是缺数据。')}
    </div>
  `, { className: 's9-ec-matrix', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('三体系对照矩阵 / TIER MATRIX', `${systems.length} 体系 · ${tiers.length} 序位 · ${levelCount} 级别`) })}`;

  const sourceLink = (s) => {
    const [label, href] = s.source;
    const internal = href.startsWith('/');
    return internal
      ? `<a href="#/pg_radio_law" data-act="go" data-board="pg_radio_law" class="s9-ec-link">${escText(label)}</a>`
      : `<a href="${escText(href)}" target="_blank" rel="noopener noreferrer" class="s9-ec-link">${escText(label)}${F.iconSvg('external', { className: 's9-ico-inline' })}</a>`;
  };

  const dossiers = `${F.panel('', '', `
    <div class="s9-ec-dossier-list">
      ${systems
        .map(
          (s) => `<article class="s9-ec-dossier" data-code="${escText(s.code)}" data-state="${s.state}">
        <div class="s9-ec-dossier-head">
          <span class="s9-ec-dossier-code s9-mono">${escText(s.code)}</span>
          <div>
            <h3>${escText(s.country)} · ${escText(s.title)}</h3>
            <p class="s9-ec-authority">${escText(s.authority)}</p>
          </div>
          ${stateBadge(s)}
        </div>
        <div class="s9-ec-dossier-source">
          <span class="s9-label">官方来源</span>
          ${sourceLink(s)}
        </div>
        <p class="s9-ec-coverage"><span class="s9-label">本站收录</span>${escText(s.coverage)}</p>
      </article>`,
        )
        .join('')}
    </div>
  `, { className: 's9-ec-dossiers', rawBody: true, head: F.panelHead('体系档案 / AUTHORITY & COVERAGE', `${systems.length} 套官方来源 · 收录状态`) })}`;

  const discipline = `${F.panel('', '', `
    <div class="s9-ec-discipline-grid">
      <div class="s9-ec-rule"><span class="s9-ec-rule-code s9-mono">CN</span><p>题数 / 时长各地机考口径不一，<b>不写具体数字</b>，以当地无线电管理机构通知为准。</p></div>
      <div class="s9-ec-rule"><span class="s9-ec-rule-code s9-mono">US</span><p>Technician / General 各 35 题、26 题（74%）通过；Extra 为 50 题、37 题通过 —— 及格线同为 74%。</p></div>
      <div class="s9-ec-rule"><span class="s9-ec-rule-code s9-mono">UK</span><p>数字逐字转录 RSGB 考纲（2024 v1.6b）：Full 是 <b>58 题</b>（网传 62 为误传）。</p></div>
    </div>
    ${F.note('以上口径来自 crates/core/src/exam_comparison.rs 的模块注释与单元测试；矩阵单元格仍只显示 core 原文。')}
  `, { className: 's9-ec-discipline', rawBody: true, head: F.panelHead('数字口径 / NUMBER DISCIPLINE', '注释 · 派生说明，不新增数据') })}`;

  const provenance = `<div class="s9-ec-provenance">
    ${F.iconSvg('book', { className: 's9-ico-inline' })}
    <span>依据</span>
    <span>各官方考纲与考试制度：中国《业余无线电台管理办法》权限口径、FCC / NCVEC 考试制度、RSGB 官方考纲（2024 v1.6b）</span>
    <span class="s9-mono">2026-10 核对</span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ec-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <div class="s9-ec-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span></div>
    <p class="s9-ec-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-ec-layouts-grid">
      ${layoutCard('桌面', '', '≥ 1024px', '四列网格：序位栏 + 三体系；三级连续，行间 1px 分隔。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '序位栏保留，三体系列收窄；单元格名称 / 权限 / 考试纵排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '序位成块头，三体系各成一栏纵排；无最小宽、无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '无外壳块', '本页既不在 topic_quiz::TOPIC_TOPS 也不在 related::RELATED，外壳不追加自测 / 相关主题。', '')}
    </div>
    <div class="s9-ec-layouts-foot">${F.note('本页无输入 / 判分 / 筛选 / 详情 / 排序 / 存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排。')}</div>
  `, { className: 's9-ec-layouts', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 无外壳页尾块') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-ec-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('体系表'), `${systems.length} 套：country / title / authority / source / coverage`, 'ham_web_core::exam_comparison::SYSTEMS', F.badge('静态数据', 'accent')],
          [F.mono('级别表'), `${levelCount} 条：name / privileges / exam；每体系 3 条`, 'crates/core/src/exam_comparison.rs::Level', F.badge('静态数据', 'accent')],
          [F.mono('序位对齐'), `${tiers.length} 序位；只影响排列，非等价认定`, '设计板派生 · 不新增 core 字段', F.badge('派生')],
          [F.mono('数字口径'), 'US 74%；UK Full 58 题（非 62）；CN 不写数字', 'core 模块注释 + 单元测试', F.badge('注释 · 派生')],
          [F.mono('溯源'), '依据官方考纲，2026-10 核对', 'core::provenance["exam-comparison"]', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked / tf 挂知识库词典（en / es）', 'exam_comparison.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), 'SYSTEMS 恒非空（all_systems_are_complete 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('路由外壳对本页不挂 TopicQuiz / RelatedTopics；两份映射表都没有 /exam-comparison，本板不画对应块。')}
  `, { className: 's9-ec-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-ec-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 对照矩阵 → 体系档案 → 数字口径 → 溯源 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', '本页 = 3 套体系 × 3 级静态对照；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。'],
          ['相邻页面', '/license-classes 读中国 A/B/C 权限细则；/radio-law 读《办法》原文；/browse 练本站题库。本页只做跨体系对照。'],
          ['覆盖路由', '/exam-comparison · 见 s9-console-page-coverage.md'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ec-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ec-page">
    ${head}
    ${matrix}
    ${dossiers}
    ${discipline}
    ${provenance}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
