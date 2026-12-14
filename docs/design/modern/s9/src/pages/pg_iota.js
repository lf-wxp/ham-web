/* S9 CONSOLE · s9/src/pages/pg_iota.js · IOTA 海岛通联（/iota）页面级板
   功能基线：crates/app/src/pages/iota.rs
   + crates/core/src/iota.rs::{IOTA_CONCEPTS, IOTA_TIPS}
   + 路由外壳追加的「自测 3 题」（/iota → 操作，A 类题库）与「相关主题」3 条。
   版面：页头（身份 + 岛组档案读数 + 示意印记）
        → 01 核心概念（5 条按 01–05 编号：项目 / 编号 / 两种角色 / 奖状）
        → 02 参与要点（4 条）
        → 页尾（自测 / 相关主题位置）
        → 版式状态 / 数据契约 / 改版对照 / 族级参考。
   5 条概念与 4 条要点都是 crates/core 的逐字快照；编号拆读、角色微图、
   奖状门槛 / 结果读数与关系链只服务扫读，原文整句仍每条都在。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-iota-page-redesign.md。 */

/* crates/core/src/iota.rs::IOTA_CONCEPTS（5 条，术语 / 说明逐字照录，顺序即概念顺序）。 */
S9.IOTA_CONCEPTS = [
  {
    no: '01',
    term: 'IOTA',
    en: 'THE PROGRAM',
    desc: 'Islands On The Air，英国 RSGB 主办的海岛通联奖状计划。',
  },
  {
    no: '02',
    term: '岛组编号',
    en: 'GROUP CODE',
    desc: '全球海岛按地理分组编号，如 AS-xxx（亚洲）、OC-xxx（大洋洲）。',
  },
  {
    no: '03',
    term: '激活者',
    en: 'ACTIVATOR',
    desc: '登岛设台的电台，可激活岛组并积累积分。',
  },
  {
    no: '04',
    term: '追逐者',
    en: 'CHASER',
    desc: '与海岛台通联以收集岛组，满足奖状要求。',
  },
  {
    no: '05',
    term: '奖状',
    en: 'AWARD',
    desc: '通联规定数量的岛组可获得 IOTA 奖状与奖牌。',
  },
];

/* crates/core/src/iota.rs::IOTA_TIPS（4 条，逐字照录）。
   tag 与右侧标记只从原文摘词，用来扫读，不是新步骤。 */
S9.IOTA_TIPS = [
  {
    tag: '呼号',
    mark: '/P · /MM',
    text: '海岛台呼号常带 /P（便携/登岛）；/MM 表示海上移动，不属海岛设台。通联前确认其所在岛组编号。',
  },
  {
    tag: '编号',
    mark: '≠ DXCC',
    text: '岛组编号与 DXCC 实体不同，同一实体可能有多个岛组。',
  },
  {
    tag: '礼仪',
    mark: 'PILE-UP',
    text: '稀有岛组远征同样会形成 pileup，遵守分裂操作礼仪。',
  },
  {
    tag: '记录',
    mark: '日志',
    text: '记录岛组编号，配合日志软件与奖状追踪工具。',
  },
];

/* core::related::RELATED['/iota']（3 条，顺序照录）。 */
S9.IOTA_RELATED = ['DX 技巧', 'DX 远征', 'DX 奖状'];

S9.IOTA_COUNT = {
  concepts: S9.IOTA_CONCEPTS.length,
  roles: 2,
  tips: S9.IOTA_TIPS.length,
  related: S9.IOTA_RELATED.length,
  quiz: 3,
  codeExamples: 2,
  text: S9.IOTA_CONCEPTS.length + S9.IOTA_TIPS.length,
};

/* 岛组档案印记：只表达「IOTA / RSGB / AS-xxx」三个原文要点，
   外圈断线是邮戳质感，不是奖状、签证或任何官方凭证。 */
S9.iotaStamp = () => `<div class="s9-iota-stamp" role="img" aria-label="岛组档案印记示意：ISLANDS ON THE AIR，RSGB 主办，岛组编号 AS-xxx；这是版式印记，不是奖状或凭证。">
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="56" class="s9-iota-stamp-ring"></circle>
    <circle cx="60" cy="60" r="48" class="s9-iota-stamp-ring2"></circle>
    <path d="M60 4v6M60 110v6M4 60h6M110 60h6" class="s9-iota-stamp-tick"></path>
    <path d="M17 35l5 3M98 82l5 3M17 85l5-3M98 38l5-3" class="s9-iota-stamp-tick"></path>
    <text x="60" y="36" text-anchor="middle" class="s9-iota-stamp-text s9-iota-stamp-text--small">ISLANDS</text>
    <text x="60" y="47" text-anchor="middle" class="s9-iota-stamp-text s9-iota-stamp-text--small">ON THE AIR</text>
    <text x="60" y="72" text-anchor="middle" class="s9-iota-stamp-text--mark">IOTA</text>
    <text x="60" y="86" text-anchor="middle" class="s9-iota-stamp-text s9-iota-stamp-text--code">AS-xxx</text>
    <text x="60" y="99" text-anchor="middle" class="s9-iota-stamp-text s9-iota-stamp-text--tiny">RSGB</text>
  </svg>
</div>`;

/* 角色微图：只画「岛上的天线」与「守听 / 记录」两种姿态，不表示功率、距离或成绩。 */
S9.iotaRoleGlyph = (kind) => {
  if (kind === 'activator') {
    return `<svg class="s9-iota-role-glyph" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 57c7-4 13-4 20 0s13 4 20 0 13-4 20 0" stroke-opacity=".34"></path>
      <path d="M26 52c2-8 7-12 13-12s11 4 13 12" stroke-opacity=".7"></path>
      <path d="M39 42V18"></path>
      <path d="M31 24l8-8 8 8"></path>
      <path d="M33 33h12"></path>
      <circle cx="39" cy="42" r="2.2" fill="currentColor" stroke="none"></circle>
      <path d="M15 64h42" stroke-opacity=".34"></path>
    </svg>`;
  }
  return `<svg class="s9-iota-role-glyph" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="15" y="19" width="42" height="34" rx="2"></rect>
    <path d="M15 29h42" stroke-opacity=".55"></path>
    <path d="M22 37h12M22 45h20"></path>
    <path d="M48 37c3 0 6 2 6 6M48 31c6 0 11 5 11 11" stroke-opacity=".8"></path>
    <circle cx="48" cy="37" r="1.6" fill="currentColor" stroke="none"></path>
    <path d="M24 60h24" stroke-opacity=".34"></path>
  </svg>`;
};

S9.B.pg_iota = () => {
  const C = S9.IOTA_COUNT;
  const [program, code, activator, chaser, award] = S9.IOTA_CONCEPTS;
  const contract = S9.routeDataContract('/iota', 'operating');
  const no = (n) => String(n).padStart(2, '0');

  /* ---------- 页头 ---------- */
  const readings = [
    ['1', '奖状计划'],
    [String(C.concepts), '核心概念'],
    [String(C.roles), '通联角色'],
    [String(C.tips), '参与要点'],
  ];
  const head = `<div class="s9-iota-head" ${S9.attrI(1)}>
    <div class="s9-iota-head-main">
      <span class="s9-iota-kicker s9-mono">OPERATING / ISLAND AWARD</span>
      <div class="s9-iota-title-row">
        <h2 class="s9-h s9-iota-title">IOTA 海岛通联</h2>
        <span class="s9-iota-title-en s9-mono">ISLANDS ON THE AIR</span>
      </div>
      <p class="s9-iota-sub">Islands On The Air · 岛组奖状</p>
      <p class="s9-iota-scope">只做奖状速查：IOTA 是什么、岛组编号怎么读、<span class="s9-iota-nowrap">两种角色</span>与奖状条件、参与时的 <span class="s9-iota-nowrap">4 条要点</span>。</p>
      <p class="s9-iota-scope s9-iota-bound">DX 技巧 / DX 远征 / 奖状总览分别属于 /dx、/dxpedition、/awards；页尾自测与相关主题由路由外壳追加。</p>
      <div class="s9-iota-tags">${F.tag('RSGB · 主办')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
    </div>
    <aside class="s9-iota-dossier" aria-label="岛组档案">
      <svg class="s9-iota-contour" viewBox="0 0 220 220" fill="none" aria-hidden="true">
        <path d="M26 132c14-30 40-46 72-44s55 19 66 44-3 51-33 62-73 4-92-19-21-27-13-43z"></path>
        <path d="M49 132c10-20 28-31 50-30s38 13 46 30-2 35-23 43-51 3-64-13-14-20-9-30z"></path>
        <path d="M72 133c7-12 17-18 28-18s22 8 26 18-2 20-14 25-28 2-35-8-8-12-5-17z"></path>
      </svg>
      <div class="s9-iota-dossier-top">
        <div class="s9-iota-stamp-wrap">
          ${S9.iotaStamp()}
          <span class="s9-iota-stamp-note">示意印记 · 非凭证</span>
        </div>
        <div class="s9-iota-readout" role="list" aria-label="本页规模读数">
          ${readings.map(([value, label]) => `<div class="s9-iota-readout-cell" role="listitem">
            <b class="s9-iota-readout-value s9-mono">${value}</b>
            <span class="s9-iota-readout-label">${label}</span>
          </div>`).join('')}
        </div>
      </div>
      <p class="s9-iota-dossier-note">读数取 core 集合长度与条目数；本页不显示个人奖状进度，也不读取日志。</p>
    </aside>
  </div>`;

  /* ---------- 01 核心概念 ---------- */
  const programBlock = `<div class="s9-iota-program">
    <span class="s9-iota-concept-no s9-mono">${program.no} / ${no(C.concepts)} · ${program.en}</span>
    <h4 class="s9-iota-wordmark">IOTA</h4>
    <span class="s9-iota-wordmark-en s9-mono">ISLANDS ON THE AIR</span>
    <p class="s9-iota-def">${escText(program.desc)}</p>
    <div class="s9-iota-issuer">
      <span class="s9-iota-issuer-seal s9-mono">RSGB</span>
      <span class="s9-iota-issuer-label">主办 / ISSUER</span>
    </div>
  </div>`;

  const codeBlock = `<div class="s9-iota-code">
    <div class="s9-iota-code-head">
      <span class="s9-iota-concept-no s9-mono">${code.no} / ${no(C.concepts)} · ${code.en}</span>
      <span class="s9-iota-code-flag s9-mono">${C.codeExamples} EXAMPLES</span>
    </div>
    <h4 class="s9-iota-code-title">${escText(code.term)}</h4>
    <div class="s9-iota-code-anatomy" role="img" aria-label="岛组编号结构：洲代码 AS，连字符，组号占位 xxx">
      <span class="s9-iota-code-part" data-part="continent"><b class="s9-mono">AS</b><i>洲 / 亚洲</i></span>
      <span class="s9-iota-code-sep" aria-hidden="true">–</span>
      <span class="s9-iota-code-part" data-part="group"><b class="s9-mono">xxx</b><i>组号 / 占位</i></span>
    </div>
    <p class="s9-iota-code-desc">${escText(code.desc)}</p>
    <ol class="s9-iota-code-examples" aria-label="岛组编号示例">
      <li class="s9-iota-code-example">
        <span class="s9-iota-code-example-no s9-mono">例 01</span>
        <span class="s9-iota-code-example-row"><b class="s9-mono">AS-xxx</b><span>亚洲</span></span>
      </li>
      <li class="s9-iota-code-example">
        <span class="s9-iota-code-example-no s9-mono">例 02</span>
        <span class="s9-iota-code-example-row"><b class="s9-mono">OC-xxx</b><span>大洋洲</span></span>
      </li>
    </ol>
    <p class="s9-iota-code-note">示例只照录 core 给出的 AS / OC 两个前缀；其它大洲前缀与具体岛组不在本页展开，避免把推测画成数据。</p>
  </div>`;

  const rolesBlock = `<div class="s9-iota-roles">
    <article class="s9-iota-role" data-tone="accent">
      <div class="s9-iota-role-head">
        <span class="s9-iota-concept-no s9-mono">${activator.no} / ${no(C.concepts)} · ${activator.en}</span>
        ${S9.iotaRoleGlyph('activator')}
      </div>
      <h4 class="s9-iota-role-title">${escText(activator.term)}</h4>
      <p class="s9-iota-role-desc">${escText(activator.desc)}</p>
      <div class="s9-iota-role-tags">${F.tag('登岛设台')}${F.tag('积累积分')}</div>
    </article>
    <article class="s9-iota-role" data-tone="blue">
      <div class="s9-iota-role-head">
        <span class="s9-iota-concept-no s9-mono">${chaser.no} / ${no(C.concepts)} · ${chaser.en}</span>
        ${S9.iotaRoleGlyph('chaser')}
      </div>
      <h4 class="s9-iota-role-title">${escText(chaser.term)}</h4>
      <p class="s9-iota-role-desc">${escText(chaser.desc)}</p>
      <div class="s9-iota-role-tags">${F.tag('通联收集', { tone: 'blue' })}${F.tag('满足奖状要求', { tone: 'blue' })}</div>
    </article>
  </div>`;

  const awardBlock = `<div class="s9-iota-award" data-tone="gold">
    <div class="s9-iota-award-seal" aria-hidden="true"><b>IOTA</b><i>AWARD</i></div>
    <div class="s9-iota-award-main">
      <span class="s9-iota-concept-no s9-mono">${award.no} / ${no(C.concepts)} · ${award.en}</span>
      <h4>${escText(award.term)}</h4>
      <p>${escText(award.desc)}</p>
    </div>
    <dl class="s9-iota-award-read">
      <div><dt>门槛</dt><dd>规定数量</dd></div>
      <div><dt>结果</dt><dd>奖状 + 奖牌</dd></div>
    </dl>
  </div>`;

  const chain = `<div class="s9-iota-chain" role="group" aria-label="角色关系示意：登岛设台 → 激活岛组 → 通联收集 → 获得奖状与奖牌">
    <span class="s9-iota-chain-label s9-mono">FLOW / 关系示意</span>
    <span class="s9-iota-chain-step">登岛设台</span><i aria-hidden="true">→</i>
    <span class="s9-iota-chain-step">激活岛组</span><i aria-hidden="true">→</i>
    <span class="s9-iota-chain-step">通联收集</span><i aria-hidden="true">→</i>
    <span class="s9-iota-chain-step">获得奖状与奖牌</span>
    <span class="s9-iota-chain-flag s9-mono">非官方流程</span>
  </div>`;

  const concepts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="iota-concepts-h">核心概念：IOTA、岛组编号、激活者、追逐者、奖状</h3>
    <div class="s9-iota-concepts-body">
      ${programBlock}
      ${codeBlock}
    </div>
    ${rolesBlock}
    ${awardBlock}
    ${chain}
    <div class="s9-iota-concepts-foot">${F.note(`${C.concepts} 条概念逐字取 crates/core；编号拆读、角色关键词、奖状门槛 / 结果与关系链只服务扫读，不新增门槛数字、积分规则或官方流程。`)}</div>
  `, { className: 's9-iota-concepts', attrs: `aria-labelledby="iota-concepts-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 核心概念 / CORE CONCEPTS', `${C.concepts} 条 · 01–05 · 原文照录`) })}`;

  /* ---------- 02 参与要点 ---------- */
  const notes = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="iota-notes-h">参与要点：4 条</h3>
    <ol class="s9-iota-note-list">
      ${S9.IOTA_TIPS.map((tip, i) => `<li class="s9-iota-note">
        <span class="s9-iota-note-no s9-mono">${no(i + 1)}</span>
        <div class="s9-iota-note-main">
          <div class="s9-iota-note-head">
            <span class="s9-iota-note-tag">${escText(tip.tag)}</span>
            <span class="s9-iota-note-mark">${escText(tip.mark)}</span>
          </div>
          <p class="s9-iota-note-text">${escText(tip.text)}</p>
        </div>
      </li>`).join('')}
    </ol>
    <div class="s9-iota-notes-foot">${F.note('四条正文逐字取 crates/core；左侧标签与右侧标记只从原文摘词（/P · /MM、≠ DXCC、PILE-UP、日志），不新增操作步骤或改变原文顺序。')}</div>
  `, { className: 's9-iota-notes', attrs: `aria-labelledby="iota-notes-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 参与要点 / FIELD NOTES', `${C.tips} 条 · 原文顺序 · 原文照录`) })}`;

  /* ---------- 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="iota-after-h">页尾：自测 3 题与相关主题</h3>
    <div class="s9-iota-after-body">
      <div class="s9-iota-after-cell" data-tone="blue">
        <div class="s9-iota-after-head">
          <span class="s9-iota-after-no s9-mono">01</span>
          <span class="s9-iota-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-iota-after-readout"><b class="s9-mono">${C.quiz}</b><span>题 · 从 A 类题库抽</span></div>
        <h4>自测 3 题</h4>
        <p>按 /iota → 操作 抽取 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
        <div class="s9-iota-after-tags">${F.tag('A 类题库', { tone: 'blue' })}${F.tag('即时判分', { tone: 'blue' })}${F.tag('换一组', { tone: 'blue' })}</div>
        <p class="s9-iota-after-meta">题干由本地题库决定，不保证逐条讲 IOTA；本板只标位置，不复制题干与选项。</p>
      </div>
      <div class="s9-iota-after-cell" data-tone="gold">
        <div class="s9-iota-after-head">
          <span class="s9-iota-after-no s9-mono">02</span>
          <span class="s9-iota-after-flag s9-mono">静态登记 · 可跳转</span>
        </div>
        <div class="s9-iota-after-readout"><b class="s9-mono">${C.related}</b><span>条 · core 原序</span></div>
        <h4>相关主题</h4>
        <div class="s9-iota-topics">${S9.IOTA_RELATED.map(t => F.tag(t, { tone: 'gold' })).join('')}</div>
        <p>三条来自 core::related::RELATED，顺序照录 DX 技巧 / DX 远征 / DX 奖状；点击后离开本页。</p>
        <p class="s9-iota-after-meta">相关主题是站内链接，不是本页的筛选或详情入口。</p>
      </div>
    </div>
    <div class="s9-iota-after-foot">${F.note('两个页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源脚注，站点页脚由外壳承担，板内都不画。')}</div>
  `, { className: 's9-iota-after', attrs: `aria-labelledby="iota-after-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '外壳追加 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-iota-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-iota-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-iota-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-iota-layouts">
      ${layoutCard('桌面', '', '≥ 1101px', '页头左文右档案卡；01 项目 / 编号左右分栏，角色两张并排，奖状通栏；02 四条整行；页尾两格并排。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，档案卡整宽；01 项目 / 编号仍左右分栏，角色两张并排；02 四条整行；页尾两格并排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 项目 / 编号纵排，480 以下角色与奖状再纵排；02 标签与标记在正文上方；页尾两格纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳追加', '自测 3 题与相关主题由路由外壳追加；无候选时自测整块不出现，相关主题保持 3 条。', 'after')}
    </div>
    <div class="s9-iota-layouts-foot">${F.note('本页是静态速查，没有输入、筛选、详情、排序或本地存储；「状态」只剩版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-iota-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-iota-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), 'IOTA 海岛通联 / Islands On The Air · 岛组奖状', 'shell.iota · radio.islands-on-the-air', F.badge('界面词典', 'accent')],
          [F.mono('核心概念'), `${C.concepts} 条：术语 + 说明`, 'ham_web_core::iota::IOTA_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('参与要点'), `${C.tips} 条：原文整句`, 'IOTA_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('编号示例'), `${C.codeExamples} 条：AS-xxx / OC-xxx`, 'IOTA_CONCEPTS[02] 原文', F.badge('派生摘录')],
          [F.mono('通联角色'), `${C.roles} 条：激活者 / 追逐者`, 'IOTA_CONCEPTS[03–04]', F.badge('静态数据', 'accent')],
          [F.mono('奖状条件'), '规定数量 → 奖状 + 奖牌', 'IOTA_CONCEPTS[05]', F.badge('静态数据', 'accent')],
          [F.mono('页尾自测'), `/iota → 操作，A 类题库抽 3 题`, 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), `${C.related} 条：DX 技巧 / DX 远征 / DX 奖状`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '标题 / 副标题走界面词典；概念 / 要点走知识库词典', 'data/knowledge-i18n/{en,es}/iota.json', F.badge('译文层')],
          [F.mono('站内搜索'), '页面入口 1 条；5 条概念未单独入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('空态策略'), '常量恒非空；自测无候选时整块不出现', 'crates/core 常量 + 本地题库', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发业务请求', '页面只读静态常量', F.badge('只读')],
          [F.mono('页面签名'), 'Read · 无页级动作', 'crates/core/src/interaction.rs', F.badge('只读')],
          [F.mono('页尾溯源'), '本页未挂 ProvenanceNote，整块不出现', '页面组件', F.badge('不出现')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('编号拆读、角色关键词、奖状门槛 / 结果、关系链、读数与印记都是呈现层：core 只有 5 条概念与 4 条要点原文；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不显示个人奖状进度。')}
  `, { className: 's9-iota-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', '编译期静态 · 本地题库') })}`;

  /* ---------- 改版对照 ---------- */
  const changedPanel = `${F.panel('', '', `
    <div class="s9-iota-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(
        ['维度', '旧页', '新页'],
        [
          ['页头', '标题 + 副标题，两行文字', '身份 + 档案读数 + 示意印记 + 能力边界'],
          ['核心概念', '两列定义清单，5 条同权', '01–05 编号：项目 / 编号 / 两种角色 / 奖状四种形态'],
          ['岛组编号', '一条普通定义', 'AS–xxx 拆读 + AS / OC 两个示例 + 不推断其它前缀'],
          ['角色与奖状', '三条同权说明', '两张角色卡 + 金边奖状条 + 关系链'],
          ['参与要点', '4 条 12px 圆点列表', '4 条编号要点 + 标签 + 右侧摘词标记'],
          ['页尾', '3 题自测 + 3 个相关主题，逐块追加', '显式「页尾」面板：行为 / 空态 / 归属写清，仍由外壳追加'],
          ['版式', '桌面两列 / 移动单列', '三档重排；窄屏角色、奖状、页尾全部纵排，零横向溢出'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('改版只动呈现，不动数据：概念与要点仍逐字照录，页尾仍由路由外壳追加，不新增搜索、筛选、收藏、进度或详情。')}
  `, { className: 's9-iota-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 7 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-iota-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 核心概念 → 02 参与要点 → 页尾位置 → 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条概念 + ${C.tips} 条要点 + ${C.quiz} 题自测 + ${C.related} 条相关；无筛选 / 详情 / 输入 / 判分 / 存储 / 进度。`],
          ['相邻页面', '/awards 是 7 种奖状总表；/dxpedition 讲远征组织；/dx 讲通联技巧。本页只做 IOTA 项目、编号、角色与参与要点速查。'],
          ['覆盖路由', '/iota · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-iota-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'operating 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-iota-page">
    ${head}
    ${concepts}
    ${notes}
    ${after}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
