/* S9 CONSOLE · s9/src/pages/pg_logging_software.js · 日志与竞赛软件（/logging-software）页面级板
   功能基线：crates/app/src/pages/logging_software.rs
   ——页头标题 / 副标题；主要软件 4 行 × 3 列（软件 / 类型 / 备注）；
   使用要点 3 条；页尾由路由外壳追加自测 3 题与相关主题 4 条。
   数据基线：crates/core/src/logging_software.rs::{LOGGING_SOFTWARE, SOFTWARE_NOTES}。
   版面：页头（身份 + 机架索引）→ 4 项读数 → 01 软件架（4 槽）
        → 02 使用要点（3 张便条 + 5 个接口词索引）→ 03 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。
   机架、槽号、类型英文标签、备注摘词与接口词索引只服务扫读；
   原文整句仍在每槽与每张便条里。产品页未改。 */

/* crates/core/src/logging_software.rs::LOGGING_SOFTWARE（4 条 × 3 字段，逐字照录）。
   en 只是类型 / 说明的英文短标签；keys 只从同一行的 desc 里摘词。 */
S9.LSW_SOFTWARE = [
  {
    no: '01',
    name: 'N1MM Logger+',
    type: '竞赛日志',
    en: 'CONTEST LOG',
    desc: '最流行的竞赛日志软件，支持各种竞赛规则与 DX Cluster。',
    tone: 'accent',
    keys: ['竞赛规则', 'DX Cluster'],
  },
  {
    no: '02',
    name: 'Logger32',
    type: '通用日志',
    en: 'GENERAL LOG',
    desc: '老牌通用日志软件，功能全面。',
    tone: 'blue',
    keys: ['老牌', '功能全面'],
  },
  {
    no: '03',
    name: 'HRD Logbook',
    type: 'Ham Radio Deluxe',
    en: 'SUITE',
    desc: '集成日志、遥控、数字模式的套件。',
    tone: 'violet',
    keys: ['日志', '遥控', '数字模式'],
  },
  {
    no: '04',
    name: 'WSJT-X',
    type: '弱信号模式',
    en: 'WEAK SIGNAL',
    desc: 'FT8/FT4 收发，与日志软件联动自动记录。',
    tone: 'green',
    keys: ['FT8/FT4', '自动记录'],
  },
];

/* crates/core/src/logging_software.rs::SOFTWARE_NOTES（3 条，原文照录）。
   index / tags 只从同一句摘词，不是新增步骤或结论。 */
S9.LSW_NOTES = [
  {
    no: '01',
    index: '竞赛',
    tone: 'accent',
    text: '竞赛使用 N1MM+ 可自动评分、控制电台、连接 DX Cluster。',
    tags: ['N1MM+', '自动评分', '控制电台', 'DX Cluster'],
  },
  {
    no: '02',
    index: '日常',
    tone: 'blue',
    text: '日常日志可导出 ADIF，导入 LoTW/eQSL 等确认。',
    tags: ['日志', 'ADIF', 'LoTW / eQSL'],
  },
  {
    no: '03',
    index: '数字',
    tone: 'green',
    text: 'WSJT-X 的 UDP 广播可与多数日志软件自动联动记录。',
    tags: ['WSJT-X', 'UDP', '自动联动'],
  },
];

/* 接口词索引：只登记这些词在原文出现的位置；不是兼容性矩阵，也不扩写成能力表。 */
S9.LSW_INTERFACES = [
  { term: 'ADIF', source: '使用要点 02', verb: '导出 / 导入', tone: 'blue' },
  { term: 'LoTW', source: '使用要点 02', verb: '确认', tone: 'blue' },
  { term: 'eQSL', source: '使用要点 02', verb: '确认', tone: 'blue' },
  { term: 'UDP', source: '使用要点 03', verb: '广播', tone: 'green' },
  { term: 'DX Cluster', source: 'N1MM+ 备注 · 要点 01', verb: '连接', tone: 'accent' },
];

/* 页尾相关主题：core::related::RELATED 的 /logging-software 四条（逐字）。 */
S9.LSW_RELATED = [
  { label: '通联日志', path: '/log' },
  { label: '竞赛 Cabrillo', path: '/cabrillo' },
  { label: '通联竞赛', path: '/contest' },
  { label: '开源项目与 DIY', path: '/open-source' },
];

S9.LSW_TEXT = {
  kicker: 'OPERATING / LOG & CONTEST SOFTWARE',
  title: '日志与竞赛软件',
  en: 'LOGGING & CONTEST SOFTWARE',
  sub: 'N1MM+ · Logger32 · HRD · WSJT-X',
  rack: '01 软件架 / SOFTWARE RACK',
  notes: '02 使用要点 / FIELD NOTES',
  after: '03 页尾 / AFTER',
};

S9.LSW_COUNT = {
  software: S9.LSW_SOFTWARE.length,
  types: new Set(S9.LSW_SOFTWARE.map(s => s.type)).size,
  notes: S9.LSW_NOTES.length,
  strings: S9.LSW_SOFTWARE.length * 3 + S9.LSW_NOTES.length,
  translated: 10,
  interfaces: S9.LSW_INTERFACES.length,
  search: 7,
  quiz: 3,
  related: S9.LSW_RELATED.length,
};

/* ---------- 渲染辅助 ---------- */

S9.lswRackIndexRow = (s) => `<div class="s9-lsw-ri-row" data-tone="${s.tone}" role="listitem">
  <span class="s9-lsw-ri-no s9-mono">${s.no}</span>
  <span class="s9-lsw-ri-name" title="${escText(s.name)}">${escText(s.name)}</span>
  <span class="s9-lsw-ri-type s9-mono">${escText(s.en)}</span>
  <i class="s9-lsw-ri-led" aria-hidden="true"></i>
</div>`;

S9.lswUnit = (s) => `<article class="s9-lsw-unit" data-tone="${s.tone}" aria-labelledby="lsw-unit-name-${s.no}">
  <div class="s9-lsw-unit-slot">
    <span class="s9-lsw-unit-led" aria-hidden="true"></span>
    <b class="s9-lsw-unit-no s9-mono">${s.no}</b>
    <small class="s9-mono">SLOT</small>
  </div>
  <div class="s9-lsw-unit-main">
    <div class="s9-lsw-unit-head">
      <h4 class="s9-lsw-unit-name" id="lsw-unit-name-${s.no}">${escText(s.name)}</h4>
      <span class="s9-lsw-unit-type">${escText(s.type)}</span>
    </div>
    <p class="s9-lsw-unit-desc">${escText(s.desc)}</p>
  </div>
  <div class="s9-lsw-unit-side">
    <span class="s9-lsw-unit-side-label s9-mono">INDEX · 摘词</span>
    <div class="s9-lsw-keys" role="list" aria-label="从备注句摘出的词">
      ${s.keys.map(k => `<span class="s9-lsw-key" role="listitem">${escText(k)}</span>`).join('')}
    </div>
  </div>
</article>`;

S9.lswNote = (n) => `<article class="s9-lsw-note" data-tone="${n.tone}" aria-label="使用要点 ${n.no}：${escText(n.index)}">
  <div class="s9-lsw-note-head">
    <span class="s9-lsw-note-no s9-mono">NOTE ${n.no}</span>
    <span class="s9-lsw-note-index">${escText(n.index)}</span>
  </div>
  <p class="s9-lsw-note-text">${escText(n.text)}</p>
  <div class="s9-lsw-note-tags" role="list" aria-label="从这条要点摘出的词">
    ${n.tags.map(t => `<span class="s9-lsw-key" role="listitem">${escText(t)}</span>`).join('')}
  </div>
</article>`;

S9.lswInterface = (x) => `<div class="s9-lsw-iface-row" data-tone="${x.tone}">
  <span class="s9-lsw-iface-term s9-mono">${escText(x.term)}</span>
  <span class="s9-lsw-iface-src">${escText(x.source)}</span>
  <span class="s9-lsw-iface-verb">${escText(x.verb)}</span>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_logging_software = () => {
  const C = S9.LSW_COUNT;
  const T = S9.LSW_TEXT;
  const contract = S9.routeDataContract('/logging-software', 'operating');

  /* ---------- 页头：身份 + 机架索引 ---------- */
  const rackIndex = `<aside class="s9-lsw-rackindex" aria-label="机架索引：四款软件、四种类型与五个接口词">
    <div class="s9-lsw-ri-head"><span class="s9-mono">RACK INDEX · 机架</span><b class="s9-mono">04 UNITS</b></div>
    <div class="s9-lsw-ri-body" role="list">${S9.LSW_SOFTWARE.map(S9.lswRackIndexRow).join('')}</div>
    <div class="s9-lsw-ri-foot">
      <span class="s9-lsw-ri-foot-label s9-mono">INTERFACES · 原文接口词</span>
      <div class="s9-lsw-ri-chips">${S9.LSW_INTERFACES.map(x => `<span>${escText(x.term)}</span>`).join('')}</div>
      <span class="s9-lsw-ri-note">示意索引 · 只列原文出现的词，不代表兼容性</span>
    </div>
  </aside>`;

  const head = `<div class="s9-lsw-head" ${S9.attrI(1)}>
    <div class="s9-lsw-head-main">
      <span class="s9-lsw-kicker s9-mono">${T.kicker}</span>
      <div class="s9-lsw-title-row">
        <h2 class="s9-h s9-lsw-title">${T.title}</h2>
        <span class="s9-lsw-title-en s9-mono">${T.en}</span>
        <span class="s9-lsw-count s9-mono">${C.software} 款软件 · ${C.types} 种类型 · ${C.notes} 条要点 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-lsw-sub">${T.sub}</p>
      <p class="s9-lsw-intro">这是一张静态软件台：四款软件按 core 原序挂在机架上，类型与说明逐字照录；三条使用要点各自独立，不是先后步骤。槽位、摘词与接口索引只服务扫读，不排名、不评分，也不代表兼容性。</p>
      <div class="s9-lsw-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-lsw-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>认软件</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>读要点</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>对接口</span>
      </div>
      <div class="s9-lsw-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · LOG', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}${F.tag('4 SLOTS', { tone: 'gold' })}</div>
      <p class="s9-lsw-bound"><span class="s9-mono">SCOPE</span>只列 4 款常见软件与 3 条使用要点；不提供下载、安装或连接入口。写日志去 /log，生成 Cabrillo 去 /cabrillo，赛历去 /contest。</p>
    </div>
    <div class="s9-lsw-head-side">${rackIndex}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-lsw-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('lsw', String(C.software).padStart(2, '0'), '款', '软件', 'N1MM Logger+ → WSJT-X', 'accent')}
    ${F.readoutCard('lsw', String(C.types).padStart(2, '0'), '种', '类型', '竞赛 → 弱信号', 'blue')}
    ${F.readoutCard('lsw', String(C.notes).padStart(2, '0'), '条', '使用要点', '竞赛 / 日常 / 数字', 'green')}
    ${F.readoutCard('lsw', String(C.strings).padStart(2, '0'), '段', '原文', '4×3 + 3 · 15 唯一', 'violet')}
  </div>`;

  /* ---------- 01 软件架 ---------- */
  const rack = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lsw-rack-h">软件架：四款日志与竞赛软件</h3>
    <p class="s9-lsw-intro-p">四款软件按 core 原序排列，不按流行度、评分或推荐排序。每槽是一台独立软件：槽号、名称、类型、说明与右侧摘词；摘词只从同一行说明句里取，不表示功能矩阵或兼容性。</p>
    <div class="s9-lsw-rack">${S9.LSW_SOFTWARE.map(S9.lswUnit).join('')}</div>
    <div class="s9-lsw-foot">${F.note('4 款 × 3 字段逐字照录 ham_web_core::logging_software::LOGGING_SOFTWARE；「最流行」是 core 原文，不是本页排名；槽号、类型英文标签与摘词是呈现派生，原文整句仍在每槽里。颜色只区分槽位。')}</div>
  `, { className: 's9-lsw-rack-panel', attrs: `aria-labelledby="lsw-rack-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.rack, `${C.software} 款 · core 原序 · 类型与备注逐字`) })}`;

  /* ---------- 02 使用要点 ---------- */
  const notes = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lsw-notes-h">使用要点：竞赛、日常与数字模式三条便条</h3>
    <p class="s9-lsw-intro-p">三条要点各自独立，不是先后步骤；左侧便条保留原句，右侧接口索引只标这些词在原文里出现的位置。</p>
    <div class="s9-lsw-bench">
      <div class="s9-lsw-notes">${S9.LSW_NOTES.map(S9.lswNote).join('')}</div>
      <aside class="s9-lsw-iface" aria-labelledby="lsw-iface-h">
        <div class="s9-lsw-iface-head"><b class="s9-mono" id="lsw-iface-h">INTERFACE INDEX</b><span class="s9-mono">${C.interfaces} WORDS</span></div>
        <div class="s9-lsw-iface-body">${S9.LSW_INTERFACES.map(S9.lswInterface).join('')}</div>
        <div class="s9-lsw-iface-foot"><span class="s9-note">只标原文出现位置，不代表软件支持或不支持这些接口。</span></div>
      </aside>
    </div>
    <div class="s9-lsw-foot">${F.note('3 条要点逐字照录 SOFTWARE_NOTES；便条编号、索引词、标签与接口词索引是呈现派生。N1MM+ / ADIF / LoTW / eQSL / UDP / DX Cluster 只按原文出现处登记，不扩写成步骤、评分或兼容性表。')}</div>
  `, { className: 's9-lsw-notes-panel', attrs: `aria-labelledby="lsw-notes-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.notes, `${C.notes} 条 · 原文照录 · 各自独立`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lsw-after-h">页尾：自测三题、相关主题四条与溯源缺席</h3>
    <div class="s9-lsw-after-body">
      <div class="s9-lsw-after-cell">
        <div class="s9-lsw-after-head"><span class="s9-lsw-after-no s9-mono" aria-hidden="true">01</span><span class="s9-lsw-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-lsw-after-figure"><span class="s9-lsw-after-num s9-mono">${C.quiz}</span><span class="s9-lsw-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">按 /logging-software → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-lsw-after-cell">
        <div class="s9-lsw-after-head"><span class="s9-lsw-after-no s9-mono" aria-hidden="true">02</span><span class="s9-lsw-after-flag s9-mono">静态登记</span></div>
        <div class="s9-lsw-after-figure"><span class="s9-lsw-after-num s9-mono">${C.related}</span><span class="s9-lsw-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-lsw-after-topics">${S9.LSW_RELATED.map(x => F.tag(escText(x.label))).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记：通联日志 / 竞赛 Cabrillo / 通联竞赛 / 开源项目与 DIY。跳转后离开本页，本板只标位置与顺序。</p>
      </div>
      <div class="s9-lsw-after-cell">
        <div class="s9-lsw-after-head"><span class="s9-lsw-after-no s9-mono" aria-hidden="true">03</span><span class="s9-lsw-after-flag s9-mono">未挂载</span></div>
        <div class="s9-lsw-after-figure"><span class="s9-lsw-after-num s9-mono">—</span><span class="s9-lsw-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">LoggingSoftwarePage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-lsw-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-lsw-after', attrs: `aria-labelledby="lsw-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['4 款软件', '4 条逐字显示：名称 / 类型 / 说明', '单测钉住'],
    ['4 种类型', '竞赛日志 / 通用日志 / Ham Radio Deluxe / 弱信号模式', '数据事实'],
    ['15 段原文', '4 × 3 + 3；15 个唯一字符串', '原文照录'],
    ['10 个译键', '类型 3 + 说明 4 + 要点 3；5 个专名不译', '译文层'],
    ['3 条要点', '竞赛 / 日常 / 数字，各自独立', '原文照录'],
    ['5 个接口词', 'ADIF / LoTW / eQSL / UDP / DX Cluster', '呈现派生'],
    ['4 项读数', '4 款 / 4 种 / 3 条 / 15 段，全部取真实集合长度', '派生'],
    ['槽位与摘词', '4 个槽号 + 每槽 2–3 个摘词', '呈现派生'],
    ['接口词索引', '只标原文出现位置，不是兼容性矩阵', '呈现派生'],
    ['页尾自测', '/logging-software → 操作，A 类题库 3 题；可为空', '本地题库'],
    ['相关主题', '4 条，静态登记', '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['站内搜索', `${C.search} 条：4 条软件 + 3 条要点`, '外壳能力'],
    ['窄屏', '单列重排，机架与便条按容器缩放，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') || n.includes('译文') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：4 款软件与 3 条要点是编译期常量，页面不发请求。题库无候选时只有页尾自测块不出现。', { tone: 'info' })}
      <div class="s9-lsw-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足时自测块按实际条数或整块不出现；相关主题已登记，稳定为 4 条。页面主体不补 0、不补示例读数。')}
    `, { className: 's9-lsw-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-lsw-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-lsw-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-lsw-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左侧文字 + 右侧 360px 机架索引；4 项读数一行；01 每槽三栏（槽号 / 名称与说明 / 摘词）；02 左便条右接口索引；03 页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，机架索引整宽且 ≤ 480px；读数 2×2；01 槽号保留，摘词移到说明下；02 便条与接口索引上下排；03 页尾单列。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 每槽纵排（槽号横置为题头）；02 便条单列、接口索引全宽；03 页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 4 款、3 条要点与 5 个接口词；名称、类型与长句换行不截断，页面与卡片内都不横向滚。')}
    </div>
    <div class="s9-lsw-layouts-foot">${F.note('本页无输入、筛选、排序、收藏、详情、下载、外链、计算或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-lsw-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 一条阅读顺序') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-lsw-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 clipboard-list / 签名 log', 'registry.rs · shell.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('软件条目'), `${C.software} 条 × 3 字段：名称 / 类型 / 说明（逐字）`, 'ham_web_core::logging_software::LOGGING_SOFTWARE', F.badge('静态数据', 'accent')],
          [F.mono('使用要点'), `${C.notes} 条（逐字）`, 'ham_web_core::logging_software::SOFTWARE_NOTES', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${C.software} 款 · ${C.types} 种类型 · ${C.notes} 条要点 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('槽位与类型标签'), '01–04 / CONTEST LOG / GENERAL LOG / SUITE / WEAK SIGNAL', '槽号与英文标签由类型 / 说明派生', F.badge('呈现派生')],
          [F.mono('备注摘词'), '竞赛规则 / DX Cluster · 老牌 / 功能全面 · 日志 / 遥控 / 数字模式 · FT8/FT4 / 自动记录', '只从同一行 desc 摘词', F.badge('呈现派生')],
          [F.mono('接口词索引'), 'ADIF / LoTW / eQSL / UDP / DX Cluster（5 条）', '只标原文出现位置；不是兼容性矩阵', F.badge('呈现派生')],
          [F.mono('页尾自测'), '/logging-software → 操作，A 类题库抽 3 题（可为空）', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), `${C.related} 条：通联日志 · 竞赛 Cabrillo · 通联竞赛 · 开源项目与 DIY`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：4 条软件（名称 + 类型 · 说明）+ 3 条要点`, 'core::search::triples / tips', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.translated} 个译键：类型 3 + 说明 4 + 要点 3；5 个专名不译`, 'data/knowledge-i18n/{en,es}/logging_software.json', F.badge('译文层')],
          [F.mono('溯源'), '无', 'LoggingSoftwarePage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空（logging_software_populated 断言：≥ 3 条且要点非空）；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求 / 不连接软件', '页面只读', F.badge('只读')],
          [F.mono('工具边界'), '写日志 /log；Cabrillo /cabrillo；竞赛 /contest；开源项目 /open-source', '本页不引用这些页面的读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.software} × 3 + ${C.notes}；其中 10 段有 en / es 译文，5 个专名（N1MM Logger+ / Logger32 / HRD Logbook / WSJT-X / Ham Radio Deluxe）按原文显示。槽号、类型英文标签、摘词与接口索引都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-lsw-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 表格卡；读者先看到表头', '页头 + **360px 机架索引** + 4 项读数 + 三步读法；先看到 4 个槽位与 5 个接口词'],
    ['结构', '「主要软件」表 + 「使用要点」卡，两块等权平铺', '**页头 → 01 软件架 → 02 使用要点 → 03 页尾**；软件与要点不再同权'],
    ['软件呈现', '4 行 × 3 列表格；类型只是第二列', '**4 个机架槽位**：槽号 / 名称 / 类型徽标 / 说明 / 右侧摘词 / 指示灯'],
    ['要点呈现', '第二张卡里的 3 条圆点列表', '**3 张台面便条**：编号 / 索引词 / 原句 / 摘词标签；各自独立'],
    ['交叉索引', 'N1MM+、ADIF、LoTW/eQSL、UDP 埋在句子里的读者自己找', '**5 词接口索引**：ADIF / LoTW / eQSL / UDP / DX Cluster，只标原文位置'],
    ['页尾', '自测与相关主题直接接在要点卡后', '**03 页尾三格**：自测 3 / 相关 4 / 溯源缺席，位置与行为不变'],
    ['手机', '表格 min-width 560px 横向滚动；长页滚过表格才见自测', '槽位单列、便条单列、索引全宽；长句换行不截断，不横向滚'],
    ['视觉', '文档式表格与圆点列表，缺少电台台面感', '**机架 / 槽位 / 指示灯 / 散热缝 / 便条**；橙色、蓝色、紫色、绿色只区分槽位与便条'],
    ['能力', '4 行表 + 3 条要点静态页', '**一条不多**：无输入 / 筛选 / 排序 / 搜索框 / 详情 / 收藏 / 下载 / 外链 / 评分 / 进度 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-lsw-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页尺寸与逐项对照见 docs/design/modern/s9-logging-software-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-lsw-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 9 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-lsw-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 机架索引 + 读法）→ 4 项读数 → 01 软件架 → 02 使用要点 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.software} 款软件 × 3 字段 + ${C.notes} 条要点 + ${C.interfaces} 个接口词；无输入 / 筛选 / 排序 / 详情 / 收藏 / 下载 / 外链 / 评分 / 进度 / 存储。`],
          ['相邻页面', '/log 通联日志；/cabrillo 竞赛日志格式；/contest 通联竞赛；/open-source 开源项目与 DIY。本页只做静态速查。'],
          ['覆盖路由', '/logging-software · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-lsw-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · SOFTWARE RACK', 'operating 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-lsw-page">
    ${head}
    ${readout}
    ${rack}
    ${notes}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
