/* S9 CONSOLE · s9/src/pages/pg_regulations.js · 法规与管理（/regulations）页面级板
   功能基线：crates/app/src/pages/regulations.rs
   + crates/core/src/regulations.rs::{LICENSE_LEVELS（3 类）, REGULATIONS（6 条）, REG_TIPS（4 条）}
   + core::provenance["regulations"]；路由外壳追加「自测 3 题」（/regulations → 法规，A 类题库）与「相关主题」3 条。
   版面：页头（许可闸门）→ 01 操作证等级 → 02 管理要点（设台 / 运行 / 例外）→ 03 合规要点
        → 溯源 → 页尾位置（自测 / 相关主题）→ 版式状态 / 数据契约 / 族级参考。

   3 类、6 条、4 条逐字照录 core；闸门、关键差异、阶段分组、2 字标签与计数是呈现派生，
   原文整句仍在各条里。页尾自测 / 相关主题由路由外壳追加，本板只标位置。
   真实口径与差异见 docs/design/modern/s9-regulations-page-redesign.md。 */

/* crates/core/src/regulations.rs::LICENSE_LEVELS（3 条，字段逐字照录） */
S9.REG_LICENSE_LEVELS = [
  {
    key: 'A',
    name: 'A 类',
    tag: '入门级',
    gate: '30MHz 以上',
    power: '≤25W',
    keyNote: '不含 30MHz 以下',
    text: '入门级，可操作 30MHz 以上的 VHF/UHF 业余业务频段（≤25W）。',
  },
  {
    key: 'B',
    name: 'B 类',
    tag: '含短波',
    gate: '30MHz 以下',
    power: '≤15W',
    keyNote: '含 A 类全部',
    text: '可操作 A 类全部，外加短波（HF）业余业务频段；30MHz 以下功率 ≤15W（不大于 15W）。',
  },
  {
    key: 'C',
    name: 'C 类',
    tag: '同频段',
    gate: '30MHz 以下',
    power: '≤1000W',
    keyNote: '频段同 B 类',
    text: '可用频段与 B 类完全相同（没有「更多短波频段」），区别只在功率：30MHz 以下可到 ≤1000W。',
  },
];

/* crates/core/src/regulations.rs::REGULATIONS（6 条，顺序与原文照录）。
   stage / group / tone 只为呈现分组与扫读，不改写正文。 */
S9.REG_RULES = [
  {
    no: 'R-01',
    name: '电台执照',
    stage: '设台',
    group: 'setup',
    tone: 'blue',
    text: '设置、使用业余电台须取得无线电台执照，实行一机一照。',
  },
  {
    no: 'R-02',
    name: '呼号管理',
    stage: '识别',
    group: 'setup',
    tone: 'blue',
    text: '呼号由国家无线电管理机构核配，不得擅自更改、转让或冒用。',
  },
  {
    no: 'R-03',
    name: '频率使用',
    stage: '使用',
    group: 'operate',
    tone: 'accent',
    text: '只能在操作证对应等级允许的频段内工作，不得越级。',
  },
  {
    no: 'R-04',
    name: '发射标识',
    stage: '通联',
    group: 'operate',
    tone: 'accent',
    text: '通联中须使用核配呼号，采用明语或规定的字母解释法。',
  },
  {
    no: 'R-05',
    name: '禁止事项',
    stage: '禁则',
    group: 'operate',
    tone: 'red',
    text: '不得用于商业、广播、泄密，不得干扰其他合法无线电业务。',
  },
  {
    no: 'R-06',
    name: '应急义务',
    stage: '例外',
    group: 'exception',
    tone: 'gold',
    text: '紧急情况下，业余电台可越级使用频率协助抢险救灾。',
  },
];

/* 三阶段分组：只影响排列与阅读顺序，组内保持 core 原序。 */
S9.REG_RULE_GROUPS = [
  { id: 'setup', no: '01', label: '设台与识别', en: 'SETUP', note: '证照与呼号', tone: 'blue' },
  { id: 'operate', no: '02', label: '运行与禁则', en: 'OPERATE', note: '频率、标识与禁则', tone: 'accent' },
  { id: 'exception', no: '03', label: '例外', en: 'EXCEPTION', note: '应急越级', tone: 'gold' },
];

/* crates/core/src/regulations.rs::REG_TIPS（4 条，顺序与原文照录）。
   label 只为扫读，正文仍逐字照录。 */
S9.REG_TIPS = [
  { label: '双证', text: '牢记「操作证 + 电台执照」双证齐全才能合法发射。' },
  { label: '先听', text: '遵循环节：先听后发，礼让正在进行的通联。' },
  { label: '监督', text: '不得为无证人员提供发射机会（本人监督下的学习操作除外）。' },
  { label: '更新', text: '定期关注国家无线电管理机构发布的频率划分与规定更新。' },
];

/* core::related::RELATED["/regulations"]（3 条，顺序照录）。 */
S9.REG_RELATED = [
  { path: '/license', board: 'pg_license', name: '执照申办', note: '设台申请清单' },
  { path: '/organizations', board: 'pg_organizations', name: '国际组织与分区', note: 'ITU / IARU 与分区' },
  { path: '/safety', board: 'pg_safety', name: '射频安全', note: '电磁辐射与安全距离' },
];

S9.REG_TOTALS = {
  levels: S9.REG_LICENSE_LEVELS.length,
  rules: S9.REG_RULES.length,
  tips: S9.REG_TIPS.length,
  related: S9.REG_RELATED.length,
};

S9.B.pg_regulations = () => {
  const levels = S9.REG_LICENSE_LEVELS;
  const rules = S9.REG_RULES;
  const groups = S9.REG_RULE_GROUPS;
  const tips = S9.REG_TIPS;
  const related = S9.REG_RELATED;
  const tot = S9.REG_TOTALS;
  const contract = S9.routeDataContract('/regulations', 'advanced');

  /* ── 页头：许可闸门（规则示意，不是用户状态） ── */
  const gate = `<div class="s9-reg-gate" aria-hidden="true">
    <div class="s9-reg-gate-head">
      <span class="s9-reg-gate-kicker s9-mono">CLEARANCE / 合法发射</span>
      <span class="s9-reg-gate-req s9-mono">2 REQUIRED</span>
    </div>
    <div class="s9-reg-gate-rows">
      <div class="s9-reg-gate-row">
        <span class="s9-reg-gate-no s9-mono">01</span>
        <span class="s9-reg-gate-name">操作证<i class="s9-mono">OPERATOR</i></span>
        <span class="s9-reg-gate-val s9-mono">A / B / C</span>
        <span class="s9-reg-gate-mark">必备</span>
      </div>
      <div class="s9-reg-gate-row">
        <span class="s9-reg-gate-no s9-mono">02</span>
        <span class="s9-reg-gate-name">电台执照<i class="s9-mono">STATION</i></span>
        <span class="s9-reg-gate-val s9-mono">一机一照</span>
        <span class="s9-reg-gate-mark">必备</span>
      </div>
    </div>
    <div class="s9-reg-gate-flow"><span></span><b class="s9-mono">AND</b><span></span></div>
    <div class="s9-reg-gate-out">
      <span class="s9-reg-gate-lamp" aria-hidden="true"></span>
      <div class="s9-reg-gate-out-main">
        <b>TX · 合法发射</b>
        <span>前提：双证齐全</span>
      </div>
      <span class="s9-reg-gate-status s9-mono">REQ</span>
    </div>
    <p class="s9-reg-gate-foot">操作证 + 电台执照 · 缺一不可；先听后发，礼让正在进行的通联。</p>
  </div>
  <p class="s9-sr-only">合法发射需要操作证与电台执照双证齐全：操作证分 A、B、C 三类；电台执照实行一机一照。</p>`;

  const head = `<div class="s9-reg-head" ${S9.attrI(1)}>
    <div class="s9-reg-head-main">
      <span class="s9-reg-kicker s9-mono">REFERENCE / REGULATIONS</span>
      <div class="s9-reg-title-row">
        <h2 class="s9-h s9-reg-title">法规与管理</h2>
        <span class="s9-reg-title-mod s9-mono">CN · 操作证 / 电台执照</span>
        <span class="s9-reg-count s9-mono">${tot.levels} 类操作证 · ${tot.rules} 条管理要点 · ${tot.tips} 条合规要点</span>
      </div>
      <p class="s9-reg-sub">操作证 · 电台执照 · 频率使用</p>
      <p class="s9-reg-scope">只做管理速查：把「资格 → 设台 → 运行」的合规要点排成一条链；法规原文见
        <a href="#/pg_radio_law" data-act="go" data-board="pg_radio_law">法规原文库</a>，A/B/C 权限详见
        <a href="#/pg_license_classes" data-act="go" data-board="pg_license_classes">操作证权限</a>，设台清单见
        <a href="#/pg_license" data-act="go" data-board="pg_license">执照申办</a>。页尾自测 3 题与相关主题由路由外壳追加。</p>
    </div>
    <div class="s9-reg-head-side">
      <div class="s9-reg-head-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      ${gate}
    </div>
  </div>`;

  /* ── 01 操作证等级：三张证卡，关键差异 + 原文整句 ── */
  const classCard = (row, i) => `<article class="s9-reg-class" data-class="${row.key}" aria-labelledby="reg-class-${row.key}" ${S9.attrI(i + 3)}>
    <header class="s9-reg-class-head">
      <span class="s9-reg-class-letter s9-mono" aria-hidden="true">${row.key}</span>
      <div class="s9-reg-class-id">
        <h4 id="reg-class-${row.key}">${escText(row.name)}</h4>
        <span class="s9-reg-class-en s9-mono">CLASS ${row.key}</span>
      </div>
      <span class="s9-reg-class-tag">${escText(row.tag)}</span>
    </header>
    <div class="s9-reg-class-key">
      <span class="s9-reg-label">关键差异 / KEY</span>
      <p class="s9-reg-key-line"><b class="s9-mono">${escText(row.gate)}</b><span aria-hidden="true">·</span><b class="s9-mono">${escText(row.power)}</b></p>
      <p class="s9-reg-key-note">${escText(row.keyNote)}</p>
    </div>
    <div class="s9-reg-class-text">
      <span class="s9-reg-label">原文 / SOURCE</span>
      <p>${escText(row.text)}</p>
    </div>
  </article>`;

  const classPanel = `${F.panel('', '', `
    <div class="s9-reg-note-row">
      ${F.iconSvg('info', { className: 's9-ico-inline' })}
      <span>30MHz 是操作证权限的分界：A 类只在 30MHz 以上；B / C 增加短波，功率上限分别是 <b class="s9-mono">≤15W</b> 与 <b class="s9-mono">≤1000W</b>。</span>
      <span class="s9-reg-note-tag s9-mono">派生速读 · 原文为准</span>
    </div>
    <div class="s9-reg-classes">${levels.map(classCard).join('')}</div>
    <div class="s9-reg-panel-foot">${F.note('类别标签与「关键差异」为呈现派生；每张卡下方的原文逐字照录 LICENSE_LEVELS，数字与标点不改。')}</div>
  `, { className: 's9-reg-classes-panel', attrs: `aria-labelledby="reg-classes-h" ${S9.attrI(2)}`, flush: true, tag: 'section', head: F.panelHead('01 / 操作证等级', `CLASS · ${tot.levels} 类 · 原文照录`, { id: 'reg-classes-h' }) })}`;

  /* ── 02 管理要点：两栏规程 + 例外通栏 ── */
  const ruleCard = (rule) => `<article class="s9-reg-rule" data-tone="${rule.tone}">
    <span class="s9-reg-rule-no s9-mono">${rule.no}</span>
    <div class="s9-reg-rule-main">
      <div class="s9-reg-rule-top">
        <h4 class="s9-reg-rule-name">${escText(rule.name)}</h4>
        <span class="s9-reg-rule-stage">${escText(rule.stage)}</span>
      </div>
      <p class="s9-reg-rule-text">${escText(rule.text)}</p>
    </div>
  </article>`;

  const stageCol = (group) => {
    const list = rules.filter((r) => r.group === group.id);
    return `<div class="s9-reg-rules-col" data-stage="${group.id}" data-tone="${group.tone}">
      <div class="s9-reg-stage-head">
        <span class="s9-reg-stage-no s9-mono">STAGE ${group.no}</span>
        <div class="s9-reg-stage-id">
          <b class="s9-reg-stage-name">${escText(group.label)}</b>
          <span class="s9-reg-stage-en s9-mono">${group.en} · ${escText(group.note)}</span>
        </div>
        <span class="s9-reg-stage-count s9-mono">${list.length} 条</span>
      </div>
      <div class="s9-reg-stage-list">${list.map(ruleCard).join('')}</div>
    </div>`;
  };

  const exception = rules.find((r) => r.group === 'exception');
  const exceptionHtml = exception ? `<div class="s9-reg-exception" data-tone="gold">
    <span class="s9-reg-exception-ico">${F.iconSvg('alert', { className: 's9-ico-inline' })}</span>
    <div class="s9-reg-exception-main">
      <div class="s9-reg-exception-top">
        <span class="s9-reg-exception-no s9-mono">${exception.no}</span>
        <h4 class="s9-reg-exception-name">${escText(exception.name)}</h4>
        <span class="s9-reg-exception-stage">${escText(exception.stage)}</span>
      </div>
      <p class="s9-reg-exception-text">${escText(exception.text)}</p>
    </div>
  </div>` : '';

  const rulesPanel = `${F.panel('', '', `
    <div class="s9-reg-rules">
      ${stageCol(groups[0])}
      ${stageCol(groups[1])}
    </div>
    ${exceptionHtml}
    <div class="s9-reg-panel-foot">${F.note('三阶段分组与 2 字阶段标签（设台 / 识别 / 使用 / 通联 / 禁则 / 例外）为呈现派生；组内保持 REGULATIONS 原序，正文逐字照录。')}</div>
  `, { className: 's9-reg-rules-panel', attrs: `aria-labelledby="reg-rules-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('02 / 管理要点', `RULES · ${tot.rules} 条 · 三个阶段`, { id: 'reg-rules-h' }) })}`;

  /* ── 03 合规要点：开台前四条，静态清单 ── */
  const checkCard = (tip, i) => `<article class="s9-reg-check" data-key="${i === 0 ? 1 : 0}">
    <div class="s9-reg-check-head">
      <span class="s9-reg-check-no s9-mono">${pad(i + 1)}</span>
      <span class="s9-reg-check-label">${escText(tip.label)}</span>
    </div>
    <p class="s9-reg-check-text">${escText(tip.text)}</p>
  </article>`;

  const tipsPanel = `${F.panel('', '', `
    <div class="s9-reg-checks">${tips.map(checkCard).join('')}</div>
    <div class="s9-reg-panel-foot">${F.note('左侧 2 字标签为呈现派生；右侧逐字照录 REG_TIPS。此处不是勾选控件，没有已读 / 完成状态。')}</div>
  `, { className: 's9-reg-tips-panel', attrs: `aria-labelledby="reg-tips-h" ${S9.attrI(4)}`, flush: true, tag: 'section', head: F.panelHead('03 / 合规要点', `PRE-FLIGHT · ${tot.tips} 条 · 只读清单`, { id: 'reg-tips-h' }) })}`;

  /* ── 溯源 ── */
  const provenance = `<div class="s9-reg-provenance" ${S9.attrI(5)}>
    ${F.iconSvg('book', { className: 's9-ico-inline' })}
    <span class="s9-reg-prov-label">依据</span>
    <span class="s9-reg-prov-source">《中华人民共和国无线电管理条例》（国务院、中央军委令第672号）与《业余无线电台管理办法》（工信部令第67号）</span>
    <span class="s9-reg-prov-date s9-mono">2026-10 核对</span>
  </div>`;

  /* ── 页尾位置：两个外壳块，只标位置与行为 ── */
  const after = `${F.panel('', '', `
    <div class="s9-reg-after-body">
      <div class="s9-reg-after-cell" data-tone="blue">
        <div class="s9-reg-after-head">
          <span class="s9-reg-after-no s9-mono">01</span>
          <span class="s9-reg-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-reg-after-readout"><b class="s9-mono">3</b><span>题 · 从 A 类题库抽</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-reg-after-text">按 <span class="s9-mono">/regulations → 法规</span> 抽取；即时判分，答后显示正确答案与解析，点「换一组」在同一候选池重抽。候选不足 3 题按实际条数；无候选时整块不出现。</p>
        <div class="s9-reg-after-tags">${F.tag('法规分类', { tone: 'blue' })}${F.tag('即时判分', { tone: 'blue' })}${F.tag('换一组', { tone: 'blue' })}</div>
      </div>
      <div class="s9-reg-after-cell" data-tone="gold">
        <div class="s9-reg-after-head">
          <span class="s9-reg-after-no s9-mono">02</span>
          <span class="s9-reg-after-flag s9-mono">静态登记 · 可跳转</span>
        </div>
        <div class="s9-reg-after-readout"><b class="s9-mono">${tot.related}</b><span>条 · core 原序</span></div>
        <h4>相关主题</h4>
        <ul class="s9-reg-after-links">
          ${related
            .map(
              (item) => `<li><a href="#/${item.board}" data-act="go" data-board="${item.board}">
                <span class="s9-reg-after-link-name">${escText(item.name)}</span>
                <span class="s9-reg-after-link-path s9-mono">${item.path}</span>
                <span class="s9-reg-after-link-note">${escText(item.note)}</span>
                ${F.iconSvg('arrow', { className: 's9-ico-inline' })}
              </a></li>`,
            )
            .join('')}
        </ul>
      </div>
    </div>
    <div class="s9-reg-after-foot">${F.note('两个页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题干与选项。')}</div>
  `, { className: 's9-reg-after', attrs: `aria-labelledby="reg-after-h" ${S9.attrI(6)}`, flush: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '外壳追加 · 行为不变', { id: 'reg-after-h' }) })}`;

  /* ── 设计板专用：版式 / 契约 / 族级 ── */
  const wire = (kind) => `<div class="s9-reg-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-reg-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-reg-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-reg-layouts">
      ${layoutCard('桌面', '', '≥ 1101px', '页头左文右许可闸门；操作证三列；管理要点两栏（设台 2 / 运行 3）+ 例外通栏；合规四条横排；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1100px', '页头纵排，闸门卡整宽；1024–1100 仍三列证卡；≤1023 证卡改三行横档、管理要点单列、合规 2×2、页尾单列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '全部单列；闸门卡紧凑；操作证卡纵排；管理要点单列；合规单列；页尾单列；溯源换行。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；无候选时自测整块不出现，相关主题保持 3 条。', 'after')}
    </div>
    <div class="s9-reg-layouts-foot">${F.note('本页没有输入、筛选、排序、详情、存储或请求，因此没有加载 / 错误 / 空态可画；唯一可空的是页尾题库自测。')}</div>
  `, { className: 's9-reg-layouts-panel', attrs: `${S9.attrI(7)}`, flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-reg-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('操作证等级'), `${tot.levels} 条：name / description`, 'ham_web_core::regulations::LICENSE_LEVELS', F.badge('静态数据', 'accent')],
          [F.mono('管理要点'), `${tot.rules} 条：name / description`, 'ham_web_core::regulations::REGULATIONS', F.badge('静态数据', 'accent')],
          [F.mono('合规要点'), `${tot.tips} 条：label（派生）+ description`, 'ham_web_core::regulations::REG_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('许可闸门'), '操作证 + 电台执照 → TX；2 REQUIRED', '设计板派生 · 来自 REG_TIPS 第 1–2 条与 R-01', F.badge('派生')],
          [F.mono('关键差异'), '每类一条 band / power / 备注', '设计板派生 · 不改写 LICENSE_LEVELS', F.badge('派生')],
          [F.mono('阶段分组'), '3 组：设台与识别 / 运行与禁则 / 例外', '设计板派生 · 组内保持原序', F.badge('派生')],
          [F.mono('溯源'), '两部法规 · 2026-10 核对', 'core::provenance["regulations"]', F.badge('单一来源', 'accent')],
          [F.mono('页面签名'), 'PageSignature::Read（/regulations）', 'crates/core/src/interaction.rs', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'regulations.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('页尾自测'), '/regulations → 法规；A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '/license · /organizations · /safety', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发业务请求', '页面无参数、无存储调用；页尾自测读本地题库', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('本页是编译期常量，3 + 6 + 4 条恒非空（regulations_data_populated 断言）；页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。')}
  `, { className: 's9-reg-contract', attrs: `${S9.attrI(8)}`, flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-reg-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 操作证等级 → 02 管理要点 → 03 合规要点 → 溯源 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg · F.frame'],
          ['差异清单', '本页 = 3 类 ×（关键差异 + 原文）+ 6 条 ×（阶段标签 + 原文）+ 4 条 ×（2 字标签 + 原文）；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。'],
          ['相邻页面', '/radio-law 读条文原文；/license-classes 读 A/B/C 权限；/license 办设台清单；/organizations 与 /safety 是相关主题去向。'],
          ['覆盖路由', '/regulations · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-reg-family', attrs: `${S9.attrI(9)}`, flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'advanced 族 · 进阶速查') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-reg-page">
    ${head}
    ${classPanel}
    ${rulesPanel}
    ${tipsPanel}
    ${provenance}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
