/* S9 CONSOLE · s9/src/pages/pg_cw_operating.js · CW 操作（/cw-operating）页面级板
   功能基线：crates/app/src/pages/cw_op.rs（CW_ABBREVIATIONS 10 条 + CW_TIPS 4 条）
   + 路由外壳追加的「自测 3 题」「相关主题」；页面本身没有输入、判分、存储或请求。
   版面：页头 → 通联四拍（4 阶段 / 10 条缩语 / 4 条要点）→ 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   缩语与要点是 crates/core/src/cw_op.rs 的内容快照（编译期常量），逐字照录；
   4 个阶段只是把 10 条缩语按通联顺序分组，数据仍只有 code + meaning 两个字段。
   设计板不读题库、不写 URL / 存储、不发请求；页尾块由 main_content.rs 追加，本板只标位置。
   真实口径、分组边界与差异见 docs/design/modern/s9-cw-operating-page-redesign.md。 */

/* crates/core/src/cw_op.rs · CW_ABBREVIATIONS（10 条，数据顺序照录） */
S9.CW_ABBREVIATIONS = [
  ['DE', 'from，来自（分隔双方呼号，如 BG4XYZ DE JA1ABC）'],
  ['K', 'over，请讲（邀请对方发射）'],
  ['BK', 'break，打断/快速切换收发'],
  ['R', '收到，Roger'],
  ['73', '祝福，best regards'],
  ['88', '祝福（对女士，love and kisses）'],
  ['SK', '结束通联，silent key（也指已故台友）'],
  ['CQ', '普遍呼叫'],
  ['RST', '信号报告（可懂度/强度/音调）'],
  ['QRL?', '频率是否被占用（Q 简语）'],
];

/* crates/core/src/cw_op.rs · CW_TIPS（4 条，顺序照录） */
S9.CW_TIPS = [
  '发送前先听，确认频率空闲再呼叫。',
  '报呼号至少两遍，速度以对方能抄收为准。',
  '对方发送时耐心等待，使用 K/BK 正确交接。',
  '结束用 73 或 SK，简洁清晰。',
];

/* 呈现分组：不是 core 的字段，只决定 10 条缩语在页内按什么顺序读。
   分组顺序与 CW_TIPS 一一对应（01 发前 / 02 呼叫 / 03 交替 / 04 收尾）。 */
S9.CW_PHASES = [
  { id: 'before', no: '01', en: 'BEFORE', title: '发前检查', codes: ['QRL?'] },
  { id: 'call', no: '02', en: 'CALL', title: '呼叫', codes: ['CQ', 'DE'] },
  { id: 'turn', no: '03', en: 'TURN', title: '交替与报告', codes: ['K', 'BK', 'R', 'RST'] },
  { id: 'close', no: '04', en: 'CLOSE', title: '收尾', codes: ['73', '88', 'SK'] },
];

S9.B.pg_cw_operating = () => {
  const totalAbbr = S9.CW_ABBREVIATIONS.length;
  const totalTips = S9.CW_TIPS.length;
  const totalPhases = S9.CW_PHASES.length;
  const contract = S9.routeDataContract('/cw-operating', 'reference');

  const meaningOf = (code) => {
    const hit = S9.CW_ABBREVIATIONS.find(([abbr]) => abbr === code);
    return hit ? hit[1] : '';
  };

  /* 键控包络只是页头装饰：8 根亮条不编码任何字符，读屏也跳过。 */
  const envelope = `<span class="s9-cw-envelope" aria-hidden="true">${Array.from({ length: 8 }, () => '<i></i>').join('')}</span>`;

  const head = `<div class="s9-cw-head" ${S9.attrI(1)}>
    <div class="s9-cw-head-main">
      <span class="s9-cw-kicker s9-mono">REFERENCE / CW OPERATING</span>
      <div class="s9-cw-title-row">
        <h2 class="s9-h s9-cw-title">CW 操作</h2>
        <span class="s9-cw-title-mod s9-mono">等幅波 / CW</span>
        <span class="s9-cw-count s9-mono">${totalAbbr} 条缩语 · ${totalTips} 条要点 · ${totalPhases} 个阶段</span>
      </div>
      <p class="s9-cw-sub">常用缩语 · 操作礼仪</p>
      <p class="s9-cw-scope">按一次通联的顺序读：发前检查 → 呼叫 → 交替与报告 → 收尾。点划与听抄归 <a href="#/morse" data-act="go" data-board="morse">莫尔斯电码</a>，信号报告归 <a href="#/pg_rst" data-act="go" data-board="pg_rst">RST</a>；本页只收 CW 通联用语与习惯。</p>
    </div>
    <div class="s9-cw-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
      ${envelope}
      ${F.note('键控包络 · 装饰，不对应字符')}
    </div>
  </div>`;

  const abbr = (code) => {
    const meaning = meaningOf(code);
    return `<article class="s9-cw-abbr" data-code="${escText(code)}">
      <span class="s9-cw-code s9-mono">${escText(code)}</span>
      <p class="s9-cw-meaning">${escText(meaning)}</p>
    </article>`;
  };

  const phase = (item, i) => {
    const tip = S9.CW_TIPS[i];
    return `<section class="s9-cw-phase" data-phase="${item.id}" aria-labelledby="cw-phase-${item.id}" ${S9.attrI(i + 2)}>
      <div class="s9-cw-phase-head">
        <span class="s9-cw-phase-no s9-mono">${item.no}</span>
        <span class="s9-cw-phase-en s9-mono">${item.en}</span>
        <h3 class="s9-cw-phase-title" id="cw-phase-${item.id}">${item.title}</h3>
        <span class="s9-cw-phase-count s9-mono">${item.codes.length} 条缩语</span>
      </div>
      <div class="s9-cw-tip">
        <span class="s9-cw-tip-label s9-mono">操作要点 ${item.no}</span>
        <p>${escText(tip)}</p>
      </div>
      <div class="s9-cw-items" data-items="${item.codes.length}" role="list" aria-label="${item.title}缩语">
        ${item.codes.map((code) => `<div role="listitem">${abbr(code)}</div>`).join('')}
      </div>
    </section>`;
  };

  const sequence = `${F.panel('', '', `
    <div class="s9-cw-note-row">
      ${F.iconSvg('info', { className: 's9-ico-inline' })}
      <span>按常见顺序排列，不是固定脚本；实际节奏以双方抄收为准。</span>
      <span class="s9-cw-note-tag s9-mono">呈现分组 · 非数据字段</span>
    </div>
    <div class="s9-cw-phases">
      ${S9.CW_PHASES.map(phase).join('')}
    </div>
    <div class="s9-cw-panel-foot">${F.note('QRL? 属于 Q 简语；88 仅用于女士；SK 另有 silent key 含义 —— 三处括注均按 core 原文保留。')}</div>
  `, { className: 's9-cw-sequence', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('通联四拍 / QSO FOUR BEATS', `${totalPhases} 个阶段 · ${totalAbbr} 条缩语 · ${totalTips} 条要点`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-cw-after-body">
      <div class="s9-cw-after-cell">
        <span class="s9-cw-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /cw-operating → 操作 从 A 类题库抽 3 题；即时判分 / 换一组。本板不改。</p>
      </div>
      <div class="s9-cw-after-cell">
        <span class="s9-cw-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">莫尔斯电码 / RST 信号报告 / 通联实务；跳转后离开本页。本板不改。</p>
      </div>
    </div>
    <div class="s9-cw-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-cw-after', rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-cw-wire" data-layout="${kind}" aria-hidden="true">
    <span class="s9-cw-wire-rail"></span>
    <span class="s9-cw-wire-tip"></span>
    <span class="s9-cw-wire-items"></span>
  </div>`;

  const layoutCard = (label, tone, title, body, note, kind = '') => `<div class="s9-cw-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : body}
    <p class="s9-cw-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-cw-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '', '三列：阶段栏 / 要点 / 缩语；四行连续，行间 1px 分隔。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '', '阶段栏保留，要点与缩语叠在右侧；缩语两列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '', '单列：阶段头 → 要点 → 缩语；取消 560px 最小宽，页面无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '<p class="s9-cw-layout-copy">题库有候选才渲染 3 题；空题库整块不出现。它属于外壳，不是本页状态。</p>', '自测与相关主题都不改变本页数据；本板只标位置。')}
    </div>
    <div class="s9-cw-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-cw-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个外壳块') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-cw-contract-body">
      <div class="s9-cw-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('缩语表'), `${totalAbbr} 条：code + 中文释义；数据顺序 DE → QRL?`, 'ham_web_core::cw_op::CW_ABBREVIATIONS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${totalTips} 条：发前 / 呼号 / 交接 / 结束`, 'ham_web_core::cw_op::CW_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('通联阶段'), `${totalPhases} 组：${S9.CW_PHASES.map((p) => p.codes.length).join(' / ')} 条；只影响排列`, '设计板派生 · 不新增数据字段', F.badge('派生')],
          [F.mono('页尾自测'), '/cw-operating → 一级分类「操作」，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), '莫尔斯电码 / RST 信号报告 / 通联实务', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'cw_op.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（测试断言 ≥6 条缩语 / 要点非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
      </div>
      ${F.note(contract.note)}
      ${F.note('阶段分组是版式层：core 只有 code 与 meaning；把 QRL? 放发前、把 K/BK/R/RST 放交替，是为了让 4 条要点各自落在对应阶段，不改变条目内容。')}
      ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
    </div>
  `, { className: 's9-cw-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-cw-family-body">
      <div class="s9-cw-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 通联四拍 → 页尾位置 → 版式 / 契约'],
        ['组件规范', 'F.panel · F.panelHead · F.tag · F.table · F.note · F.iconSvg'],
        ['差异清单', '本页 = 10 条缩语 + 4 条要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储，不放点划表。'],
        ['相邻页面', '/morse 练点划与听抄；/rst 读 599；/operating 通联实务。本页只讲 CW 用语与礼仪。'],
        ['覆盖路由', '/cw-operating · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-cw-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-cw-page">
    ${head}
    ${sequence}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
