/* S9 CONSOLE · s9/src/pages/pg_learning_path.js · 学习路径与认证路线图（/learning-path）页面级板
   功能基线：crates/app/src/pages/learning_path.rs
   + crates/core/src/learning_path.rs::{LEARNING_PATH（5 条 × 2 字段）, LEARNING_LEVELS（3 条 × 3 字段）,
     TOPIC_GRAPH（15 节点 × route / name / codes / prerequisites）, LEARNING_TIPS（3 条）, suggested_reviews}
   + 本地错题本（study::load_book）→ suggested_reviews 的传递闭包。
   路由外壳：/learning-path **没有**自测（不在 topic_quiz::TOPIC_TOPS）与相关主题（不在 related::RELATED）。
   版面：页头（身份 + 认证航线速览卡 + 5 / 3 / 15 / 16 读数）
        → 01 学习航线（四站横向轨道 + 05 贯穿条）
        → 02 各级别重点（A / B / C 三张级别卡）
        → 03 专题依赖图（L0–L3 四层 + 每卡列出全部前置）
        → 04 错题回推（回推管线 + 空态 / 示例补课链两态）
        → 05 备考建议（三条便条 + 原文引号页名）
        → 页面终点 → 状态 / 版式 / 契约 / 改版 / 族级。

   5 条阶段、3 条级别、15 个专题与 3 条建议都是 crates/core 的逐字快照；
   站点编号、层号、前置标签、读数与两态并置只服务扫读，原文整句仍每条都在。
   页面本身没有输入、判分、筛选、详情、存储或请求；错题回推只读本地错题本。
   真实口径与差异见 docs/design/modern/s9-learning-path-page-redesign.md。 */

/* crates/core/src/learning_path.rs::LEARNING_PATH（5 条，标题 / 说明逐字照录）。 */
S9.LP_STEPS = [
  {
    title: '第 1 步 · 新手入门',
    desc: '了解业余无线电是什么、能做什么，熟悉呼号、频段、简语与基本操作礼仪（见「新手入门」）。',
  },
  {
    title: '第 2 步 · A 类',
    desc: '掌握法规与基础操作，考取 A 类操作证，可申请设台、在 VHF/UHF 通联。',
  },
  {
    title: '第 3 步 · B 类',
    desc: '掌握短波与电波传播知识，取得 B 类后可在 HF 短波通联、参加 DX 与竞赛。',
  },
  {
    title: '第 4 步 · C 类',
    desc: '深入电路、天线与法规，取得 C 类后拥有更高功率权限，可从事中继台等技术工作。',
  },
  {
    title: '贯穿始终 · 实战',
    desc: '边学边练：抄收呼号、摩尔斯电码、数字模式，用通联日志记录每一次 QSO。',
  },
];

/* crates/core/src/learning_path.rs::LEARNING_LEVELS（3 条 × 3 字段，逐字照录）。 */
S9.LP_LEVELS = [
  {
    name: 'A 类',
    focus: '法规、安全、基础操作',
    pages: ['执照申办', '新手入门', '操作实务'],
  },
  {
    name: 'B 类',
    focus: '传播、天线、短波',
    pages: ['传播与电离层', '波段表', '天线型式'],
  },
  {
    name: 'C 类',
    focus: '电路、数字模式、进阶',
    pages: ['电子电路基础', '数字模式', '功率放大器'],
  },
];

/* crates/core/src/learning_path.rs::TOPIC_GRAPH（15 节点，route / name / prerequisites 逐字照录；
   数组本身就是拓扑序，编号 01–15 直接取数组下标）。 */
S9.LP_TOPICS = [
  { route: '/regulations', name: '法规与管理', prerequisites: [] },
  { route: '/beginner', name: '新手入门', prerequisites: [] },
  { route: '/license-classes', name: '操作证类别与权限', prerequisites: ['/regulations'] },
  { route: '/bands', name: '频率与波段', prerequisites: ['/regulations'] },
  { route: '/frequencies', name: '频率使用与划分', prerequisites: ['/bands'] },
  { route: '/antennas', name: '天线与馈线', prerequisites: ['/bands'] },
  { route: '/feedline', name: '馈线与驻波', prerequisites: ['/antennas'] },
  { route: '/antenna-theory', name: '天线理论', prerequisites: ['/antennas'] },
  { route: '/propagation', name: '电波传播', prerequisites: ['/bands'] },
  { route: '/operating', name: '通联程序与规范', prerequisites: ['/beginner', '/regulations'] },
  { route: '/rst', name: '信号报告 RST', prerequisites: ['/operating'] },
  { route: '/digital-comms', name: '数字通信', prerequisites: ['/bands', '/operating'] },
  { route: '/satellites', name: '业余卫星', prerequisites: ['/bands', '/antennas'] },
  { route: '/spectrum-admin', name: '频谱管理', prerequisites: ['/regulations'] },
  { route: '/safety', name: '安全与电磁防护', prerequisites: ['/regulations'] },
];

/* 按 route 反查节点；数组是拓扑序，前置的 depth 一定已就绪。 */
S9.LP_BY_ROUTE = S9.LP_TOPICS.reduce((map, node) => {
  map[node.route] = node;
  return map;
}, {});

S9.LP_TOPICS.forEach((node) => {
  // 层号 = 前置链最长长度：入口为 0，其余为 1 + 前置的最大层号。
  node.depth = node.prerequisites.length
    ? 1 + Math.max(...node.prerequisites.map((route) => S9.LP_BY_ROUTE[route].depth))
    : 0;
  node.preNames = node.prerequisites.map((route) => S9.LP_BY_ROUTE[route].name);
});

S9.LP_EDGES = S9.LP_TOPICS.reduce((sum, node) => sum + node.prerequisites.length, 0);
S9.LP_DEPTHS = [0, 1, 2, 3].map((depth) => ({
  depth,
  nodes: S9.LP_TOPICS.filter((node) => node.depth === depth),
}));

/* crates/core/src/learning_path.rs::LEARNING_TIPS（3 条，逐字照录）。 */
S9.LP_TIPS = [
  '先刷题熟悉题型，再用「分类浏览」逐个知识点查漏补缺。',
  '用「备考计划」设定考试日期，系统安排每日任务。',
  '把易混淆点记入「错题本」，按间隔复习巩固。',
];

/* 错题回推的示例状态：core 单测 wrong_answers_push_back_prerequisites_in_order
   用 3.4.3（馈线与驻波）钉住「法规 → 波段 → 天线 → 馈线」的传递闭包。
   只作设计板示例，不读本地错题本、不冒充个人读数。 */
S9.LP_REVIEW_ROUTES = ['/regulations', '/bands', '/antennas', '/feedline'];

S9.LP_COUNT = {
  steps: S9.LP_STEPS.length,
  stages: S9.LP_STEPS.length - 1,
  levels: S9.LP_LEVELS.length,
  topics: S9.LP_TOPICS.length,
  edges: S9.LP_EDGES,
  roots: S9.LP_TOPICS.filter((node) => node.prerequisites.length === 0).length,
  depths: S9.LP_DEPTHS.length,
  tips: S9.LP_TIPS.length,
  strings:
    S9.LP_STEPS.length * 2
    + S9.LP_LEVELS.length * 3
    + S9.LP_TOPICS.length
    + S9.LP_TIPS.length,
};

/* 专题在站内的板：绝大多数是 pg_<route>；/satellites 的板是 satpass。 */
const lpBoardOf = (route) => {
  if (route === '/satellites') return 'satpass';
  return `pg_${route.replace(/^\//, '').replace(/[^a-z0-9]+/g, '_')}`;
};

const lpTipHtml = (text) => escText(text).replace(/「(.+?)」/g, '<mark class="s9-lp-mark">「$1」</mark>');

/* 页头速览：只画 01–04 四站 + 05 贯穿线，名称取阶段标题的「·」后半。 */
S9.lpMap = () => {
  const stops = S9.LP_STEPS.slice(0, 4).map((step, i) => {
    const name = step.title.split(' · ')[1] || step.title;
    const gate = i === 0 ? 'START' : name.replace(' 类', '');
    return `<div class="s9-lp-map-stop" data-gate="${gate}">
      <i aria-hidden="true"></i>
      <b class="s9-mono">${gate}</b>
      <span>${escText(name)}</span>
    </div>`;
  }).join('');
  return `<div class="s9-lp-map" role="img" aria-label="认证航线示意：第 1 步新手入门，第 2 步 A 类，第 3 步 B 类，第 4 步 C 类；实战贯穿 01–04">
    <div class="s9-lp-map-rail">${stops}</div>
    <div class="s9-lp-map-through"><i aria-hidden="true"></i><b>实战</b><span class="s9-mono">贯穿 01–04</span></div>
  </div>`;
};

S9.lpReadout = (value, label) => `<div class="s9-lp-readout-cell" role="listitem">
  <b class="s9-lp-readout-value s9-mono">${value}</b>
  <span class="s9-lp-readout-label">${label}</span>
</div>`;

/* 单站卡：门徽 / STEP 编号 / 原题 / 原说明。 */
S9.lpStage = (step, i) => {
  const name = step.title.split(' · ')[1] || step.title;
  const gate = i === 0 ? 'START' : name.replace(' 类', '');
  return `<article class="s9-lp-stage" data-gate="${gate}" ${S9.attrI(i + 2)}>
    <span class="s9-lp-stage-node" aria-hidden="true"><b class="s9-mono">${pad(i + 1)}</b></span>
    <div class="s9-lp-stage-top">
      <span class="s9-lp-stage-gate s9-mono">${gate}</span>
      <span class="s9-lp-stage-step s9-mono">STEP ${pad(i + 1)}</span>
    </div>
    <h4>${escText(step.title)}</h4>
    <p>${escText(step.desc)}</p>
  </article>`;
};

/* 级别卡：级别 / 重点 / 对应页面三列原文；航线位置由阶段标题里的级别名反查。 */
S9.lpLevel = (level, i) => {
  const letter = level.name.slice(0, 1);
  const host = S9.LP_STEPS.find((step) => step.title.includes(level.name));
  const stepNo = host ? host.title.match(/第 (\d+) 步/)?.[1] : null;
  return `<article class="s9-lp-level" data-level="${letter}" ${S9.attrI(i + 3)}>
    <div class="s9-lp-level-head">
      <span class="s9-lp-level-seal s9-mono" aria-hidden="true">${letter}</span>
      <div class="s9-lp-level-id">
        <span class="s9-lp-label">级别</span>
        <h4>${escText(level.name)}</h4>
        ${stepNo ? `<span class="s9-lp-level-step s9-mono">航线 · 第 ${stepNo} 步</span>` : ''}
      </div>
    </div>
    <div class="s9-lp-level-focus">
      <span class="s9-lp-label">重点</span>
      <p>${escText(level.focus)}</p>
    </div>
    <div class="s9-lp-level-pages">
      <span class="s9-lp-label">对应页面</span>
      <div class="s9-lp-page-chips">${level.pages.map((page) => `<span>${escText(page)}</span>`).join('')}</div>
    </div>
  </article>`;
};

/* 专题卡：编号（拓扑序）/ 名称（站内链接）/ route / 全部前置名。 */
S9.lpTopic = (node) => {
  const order = S9.LP_TOPICS.indexOf(node) + 1;
  const board = lpBoardOf(node.route);
  const pre = node.preNames.length
    ? `${node.preNames.map((name) => `<span class="s9-lp-pre">${escText(name)}</span>`).join('')}`
    : '<span class="s9-lp-pre s9-lp-pre--root">无 · 入口</span>';
  return `<article class="s9-lp-node" data-depth="${node.depth}">
    <div class="s9-lp-node-head">
      <span class="s9-lp-node-no s9-mono" aria-hidden="true">${pad(order)}</span>
      <a class="s9-lp-node-name" href="#/${board}" data-act="go" data-board="${board}" title="打开 ${escText(node.name)}（${node.route}）">${escText(node.name)}</a>
    </div>
    <span class="s9-lp-node-route s9-mono">${node.route}</span>
    <div class="s9-lp-node-pre"><span class="s9-lp-node-pre-label">前置</span>${pre}</div>
  </article>`;
};

S9.lpLayer = (layer) => `<div class="s9-lp-layer" data-depth="${layer.depth}">
  <div class="s9-lp-layer-head">
    <span class="s9-lp-layer-no s9-mono">L${layer.depth}</span>
    <span class="s9-lp-layer-name">${layer.depth === 0 ? '无前置 · 入口' : `依赖深度 ${layer.depth}`}</span>
    <span class="s9-lp-layer-count s9-mono">${layer.nodes.length} 个</span>
  </div>
  <div class="s9-lp-layer-cards">${layer.nodes.map(S9.lpTopic).join('')}</div>
</div>`;

S9.B.pg_learning_path = () => {
  const C = S9.LP_COUNT;
  const contract = S9.routeDataContract('/learning-path', 'advanced');

  /* ---------- 页头 ---------- */
  const readings = [
    S9.lpReadout(pad(C.steps), '阶段'),
    S9.lpReadout(pad(C.levels), '级别'),
    S9.lpReadout(pad(C.topics), '专题'),
    S9.lpReadout(String(C.edges), '前置关系'),
  ].join('');

  const head = `<div class="s9-lp-head" ${S9.attrI(1)}>
    <div class="s9-lp-head-main">
      <span class="s9-lp-kicker s9-mono">ADVANCED / CERTIFICATION ROUTE</span>
      <div class="s9-lp-title-row">
        <h2 class="s9-h s9-lp-title">学习路径与认证路线图</h2>
        <span class="s9-lp-title-en s9-mono">LEARNING PATH &amp; CERTIFICATION</span>
      </div>
      <p class="s9-lp-sub">从新手到 A/B/C 操作证的循序渐进指引</p>
      <p class="s9-lp-intro">先沿 <b class="s9-mono">01–04</b> 看四步怎么走，再对照 A/B/C 三张级别卡，最后按 15 个专题的依赖层决定先学什么；错题本有记录时，页尾按前置关系给出补课顺序。</p>
      <p class="s9-lp-scope"><span class="s9-mono">SCOPE</span>本页只排学习顺序：不刷题、不判分、不报名、不验证学时；练习属于 <span class="s9-lp-route-name">/practice</span>，分类浏览属于 <span class="s9-lp-route-name">/browse</span>，备考计划属于 <span class="s9-lp-route-name">/study-calendar</span>，错题本属于 <span class="s9-lp-route-name">/mistakes</span>。</p>
      <div class="s9-lp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
    </div>
    <aside class="s9-lp-card" aria-label="认证航线速览">
      <div class="s9-lp-card-top">
        ${S9.lpMap()}
        <div class="s9-lp-readout" role="list" aria-label="本页规模读数">${readings}</div>
      </div>
      <div class="s9-lp-card-strip s9-mono">
        <span>L0–L3</span><span>${C.depths} 层</span><span>${C.roots} 入口</span><span>${C.topics - C.roots} 依赖</span>
      </div>
      <p class="s9-lp-card-note">读数取 core 集合长度与前置边数；错题回推在运行时读本地错题本，板上不预置个人读数。</p>
    </aside>
  </div>`;

  /* ---------- 01 学习航线 ---------- */
  const stages = S9.LP_STEPS.slice(0, C.stages);
  const through = S9.LP_STEPS[C.stages];
  const route = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lp-route-h">学习路径：第 1 步到第 4 步，以及贯穿始终的实战</h3>
    <div class="s9-lp-rail">${stages.map(S9.lpStage).join('')}</div>
    <div class="s9-lp-through">
      <span class="s9-lp-through-badge s9-mono" aria-hidden="true">05</span>
      <div class="s9-lp-through-main">
        <span class="s9-lp-through-kicker s9-mono">CROSS-STAGE / ALWAYS ON</span>
        <h4>${escText(through.title)}</h4>
        <p>${escText(through.desc)}</p>
      </div>
      <span class="s9-lp-through-span s9-mono">覆盖 01–04</span>
    </div>
    <div class="s9-lp-panel-foot">${F.note('01–04 的标题与说明、05 的「贯穿始终 · 实战」与说明逐字取 core；站点编号、门徽与贯穿线只重排原文，不新增学习顺序。')}</div>
  `, { className: 's9-lp-route', attrs: `aria-labelledby="lp-route-h" ${S9.attrI(2)}`, flush: true, tag: 'section', head: F.panelHead('01 学习航线 / LEARNING ROUTE', `${C.stages} 个阶段 + 1 条贯穿线 · 原文照录`) })}`;

  /* ---------- 02 各级别重点 ---------- */
  const levels = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lp-levels-h">各级别重点：A 类、B 类与 C 类的重点与对应页面</h3>
    <div class="s9-lp-level-grid">${S9.LP_LEVELS.map(S9.lpLevel).join('')}</div>
    <div class="s9-lp-panel-foot">${F.note('三个级别的「级别 / 重点 / 对应页面」逐字取 core；A/B/C 印章、航线位置与页面名分片是呈现派生，「对应页面」只列名称，不是链接。')}</div>
  `, { className: 's9-lp-levels', attrs: `aria-labelledby="lp-levels-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('02 各级别重点 / LEVEL BRIEF', `${C.levels} 个级别 · 每级 3 个页面名 · 原文照录`) })}`;

  /* ---------- 03 专题依赖图 ---------- */
  const graph = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="lp-graph-h">专题依赖图：15 个专题按依赖深度分为 L0 到 L3 四层</h3>
      <div class="s9-lp-graph-legend" role="list" aria-label="专题依赖图读法">
        <span role="listitem"><b class="s9-mono">01–15</b>拓扑序编号</span>
        <span role="listitem"><b class="s9-mono">L0–L3</b>前置链最长长度</span>
        <span role="listitem"><b class="s9-mono">←</b>卡片内列出全部前置</span>
        <span role="listitem"><b class="s9-mono">↗</b>专题名可打开对应页面</span>
      </div>
      <div class="s9-lp-layers">${S9.LP_DEPTHS.map(S9.lpLayer).join('')}</div>
      <div class="s9-lp-panel-foot">${F.note('15 个专题名与前置关系逐字取 core；层号、编号与前置名标签是呈现派生。旧页把 15 个胶囊串成一条带箭头的线性链，会让人误读为「新手入门 → 操作证」；本页按真实前置分层，前置永远在更靠前的层。')}</div>
    `, { className: 's9-lp-graph', attrs: `aria-labelledby="lp-graph-h" ${S9.attrI(4)}`, flush: true, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead('03 专题依赖图 / TOPIC GRAPH', `${C.topics} 节点 · ${C.edges} 条前置 · ${C.depths} 层`) })}`;

  /* ---------- 04 错题回推 ---------- */
  const pipe = ['错题本', '知识点码', '专题节点', '前置闭包'].map((name, i) => `<div class="s9-lp-pipe-cell" role="listitem">
    <span class="s9-lp-pipe-no s9-mono">${pad(i + 1)}</span>
    <div><b>${name}</b><span>${['读本地记录', '归到专题', '找前置链', '按拓扑排序'][i]}</span></div>
  </div>`).join('');

  const chain = S9.LP_REVIEW_ROUTES.map((path, i) => {
    const node = S9.LP_BY_ROUTE[path];
    const board = lpBoardOf(path);
    return `<li class="s9-lp-chain-item">
      <a href="#/${board}" data-act="go" data-board="${board}" title="打开 ${escText(node.name)}（${path}）">
        <b class="s9-mono">${i + 1}</b>
        <span>${escText(node.name)}</span>
        <i class="s9-mono">${path}</i>
      </a>
    </li>`;
  }).join('');

  const review = `${F.panel('', '', `
      <h3 class="s9-sr-only" id="lp-review-h">按你的错题本回推：先复习这些</h3>
      <div class="s9-lp-pipe" role="list" aria-label="错题回推管线">${pipe}</div>
      <div class="s9-lp-state-grid">
        <div class="s9-lp-state" data-state="empty">
          <div class="s9-lp-state-head">
            <span class="s9-lp-state-tag s9-mono">状态 A · 无错题记录</span>
            <span class="s9-lp-state-flag s9-mono">EMPTY</span>
          </div>
          <div class="s9-lp-empty-path" aria-hidden="true"><i></i><i></i><i></i></div>
          <p class="s9-lp-empty-title">还没有错题记录 —— 先去练习，答错后这里会自动给出补课顺序。</p>
          ${F.btn(`练全部题目`, { variant: 'outline', small: true, noArrow: true, href: `#/practice`, act: 'go', board: 'practice' })}
        </div>
        <div class="s9-lp-state" data-state="filled">
          <div class="s9-lp-state-head">
            <span class="s9-lp-state-tag s9-mono">状态 B · 有记录时</span>
            <span class="s9-lp-state-flag s9-mono">示例 3.4.3</span>
          </div>
          <p class="s9-lp-state-example">错在「馈线与驻波」时，按前置链得到 4 个复习节点：</p>
          <ol class="s9-lp-chain">${chain}</ol>
          <p class="s9-lp-state-hint">前置专题排在被依赖专题前面，按顺序补更省力。</p>
        </div>
      </div>
      <div class="s9-lp-panel-foot">${F.note('真实页面按 reviews.is_empty() 二选一：空态也覆盖「有错题但未命中专题码」；示例取自 core 单测 3.4.3 的传递闭包，本板并置两态供评审，不读本地错题本。')}</div>
    `, { className: 's9-lp-review', attrs: `aria-labelledby="lp-review-h" ${S9.attrI(5)}`, flush: true, bodyClassName: 's9-stack', tag: 'section', head: F.panelHead('04 错题回推 / REVIEW BEFORE', '本地错题本 · 空态 / 有记录两态') })}`;

  /* ---------- 05 备考建议 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="lp-tips-h">备考建议：刷题与分类浏览、备考计划、错题本</h3>
    <div class="s9-lp-tip-grid">
      ${S9.LP_TIPS.map((tip, i) => {
        const label = tip.match(/「(.+?)」/)?.[1] || `建议 ${i + 1}`;
        return `<article class="s9-lp-tip" ${S9.attrI(i + 3)}>
          <div class="s9-lp-tip-head">
            <span class="s9-lp-tip-no s9-mono">${pad(i + 1)}</span>
            <span class="s9-lp-tip-label s9-mono">${escText(label)}</span>
          </div>
          <p>${lpTipHtml(tip)}</p>
        </article>`;
      }).join('')}
    </div>
    <div class="s9-lp-panel-foot">${F.note('3 条逐字取 core；编号与标签只摘原文引号里的页面名，不新增学习任务或打卡要求。')}</div>
  `, { className: 's9-lp-tips', attrs: `aria-labelledby="lp-tips-h" ${S9.attrI(6)}`, flush: true, tag: 'section', head: F.panelHead('05 备考建议 / STUDY NOTES', `${C.tips} 条 · 原文照录`) })}`;

  const end = `<div class="s9-lp-end" aria-hidden="true">
    <span class="s9-lp-end-dot"></span>
    <span class="s9-mono">END OF ROUTE</span>
    <span class="s9-lp-end-line"></span>
    <span class="s9-mono">05 / 05</span>
  </div>`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['5 个阶段', '4 站横向航线 + 05 贯穿条，标题与说明逐字', '原文照录'],
    ['3 个级别', 'A / B / C 三张级别卡：重点 + 3 个页面名', '原文照录'],
    ['15 个专题', 'L0 2 / L1 5 / L2 5 / L3 3，按拓扑序编号', '原文照录 + 派生分层'],
    ['16 条前置', '每张专题卡列出全部前置名；入口写「无 · 入口」', '原文照录'],
    ['3 条建议', '三张便条，引号页名高亮', '原文照录'],
    ['错题回推 · 空', '整块空态句 + 「练全部题目」，不显示补课链', '本地状态'],
    ['错题回推 · 有记录', '按拓扑序的编号链；前置在前、本体在后', '本地状态'],
    ['回推示例 3.4.3', '法规 → 波段 → 天线 → 馈线，取自 core 单测', '单测示例'],
    ['页头读数', '5 阶段 / 3 级别 / 15 专题 / 16 前置', '派生'],
    ['分层读数', 'L0–L3 四层 / 2 个入口 / 13 个依赖节点', '派生'],
    ['站内搜索', '正文 0 条；路由目录 1 条', '外壳能力'],
    ['页尾自测', '0 题：/learning-path 不在 TOPIC_TOPS', '缺席'],
    ['相关主题', '0 条：/learning-path 不在 RELATED', '缺席'],
    ['溯源', 'LearningPathPage 未挂 ProvenanceNote', '缺席'],
    ['加载 / 错误', '常量恒非空；页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [
    F.mono(k),
    v,
    F.badge(n, ['原文照录', '本地状态'].includes(n) ? 'accent' : ''),
  ]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：5 个阶段、3 个级别、15 个专题与 3 条建议都是编译期常量；页面唯一的分支是错题回推（空态 / 补课链）。', { tone: 'info' })}
      <div class="s9-lp-table-wrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态不补 0、不预置示例读数；本板的「示例 3.4.3」只在设计板出现，真实页面不会伪造个人错题。')}
    `, { className: 's9-lp-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-lp-wire" data-layout="${kind}" aria-hidden="true">
    <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
  </div>`;
  const layoutCard = (label, tone, title, note, kind) => `<div class="s9-lp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${wire(kind)}
    <p class="s9-lp-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-lp-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1101px', '页头左文右 286px 速览卡；01 四站一行 + 贯穿条通栏；02 三列级别卡；03 四层，层标签 96px + 卡片自适应；04 管线 + 两态并排；05 三列。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1100px', '页头纵排，速览卡整宽；01 两列两行，不画横向轨道；02 三列保持；03 层标签变横条；04 两态并排（≤ 900 纵排）；05 三列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 单列纵轨；02 单列；03 单列，层标签横条；04 单列，补课链纵排；05 单列；长句换行不截断。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳追加', '本路由不在 TOPIC_TOPS / RELATED：真实页面没有自测与相关主题，页尾只到 05 备考建议；本板用 END OF ROUTE 标出终点。', 'after')}
    </div>
    <div class="s9-lp-layouts-foot">${F.note('本页没有输入、筛选、详情、排序或存储；「状态」只有版式重排、错题回推两态与页尾外壳块的缺席。')}</div>
  `, { className: 's9-lp-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-lp-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '学习路径与认证路线图 / 从新手到 A/B/C 操作证的循序渐进指引', 'knowledge.learning-path-and-certification · knowledge.a-step-by-step', F.badge('界面词典', 'accent')],
          [F.mono('学习阶段'), `${C.steps} 条 × 2 字段：标题 / 说明（逐字）`, 'ham_web_core::learning_path::LEARNING_PATH', F.badge('静态数据', 'accent')],
          [F.mono('各级别重点'), `${C.levels} 条 × 3 字段：级别 / 重点 / 对应页面（逐字）`, 'ham_web_core::learning_path::LEARNING_LEVELS', F.badge('静态数据', 'accent')],
          [F.mono('专题依赖图'), `${C.topics} 节点：route / name / codes / prerequisites（页面只画 route / name / prerequisites）`, 'ham_web_core::learning_path::TOPIC_GRAPH', F.badge('静态数据', 'accent')],
          [F.mono('前置关系'), `${C.edges} 条有向边；前置永远排在更靠前的层`, 'TOPIC_GRAPH.prerequisites 计数', F.badge('派生计数')],
          [F.mono('依赖分层'), `L0–L3：${C.roots} 个入口 + ${C.topics - C.roots} 个依赖节点`, '层号 = 前置链最长长度（动态规划）', F.badge('派生呈现')],
          [F.mono('错题回推'), '本地错题记录的 p_code → 专题节点 → 前置传递闭包（拓扑序）', 'study::load_book + suggested_reviews', F.badge('本地读取 · 可为空')],
          [F.mono('回推空态'), 'reviews 为空（无常量或未命中专题码）→ 空态句 + 练全部题目', '页面组件 if reviews.is_empty()', F.badge('状态分支')],
          [F.mono('备考建议'), `${C.tips} 条（逐字）`, 'ham_web_core::learning_path::LEARNING_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '标题 / 副标题走界面词典；阶段 / 级别 / 专题 / 建议走知识库词典', 'data/knowledge-i18n/{en,es}/learning_path.json', F.badge('译文层')],
          [F.mono('站内搜索'), '正文 0 条（core::search 未收录）；路由目录 1 条', 'core::search · registry.rs', F.badge('外壳能力')],
          [F.mono('页尾自测'), '0 题：/learning-path 不在 topic_quiz::TOPIC_TOPS', 'main_content.rs + TopicQuiz', F.badge('缺席')],
          [F.mono('相关主题'), '0 条：/learning-path 不在 core::related::RELATED', 'main_content.rs + RelatedTopics', F.badge('缺席')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；只读本地错题本', '页面只读', F.badge('只读')],
          [F.mono('页面签名'), 'Read · 页级动效走 Read 族', 'crates/core/src/interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('页尾溯源'), '本页未挂 ProvenanceNote，整块不出现', '页面组件', F.badge('不出现')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段正文 = ${C.steps} × 2 + ${C.levels} × 3 + ${C.topics} + ${C.tips}；${C.edges} 条前置关系另计。站点编号、门徽、层号、前置名、页面名分片与两态并置都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加；本路由两者都未登记，因此真实页面没有这两个块。设计板的「示例 3.4.3」只用于展示有记录时的布局。')}
  `, { className: 's9-lp-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 副标题，两行文字', '身份 + **认证航线速览卡** + 5 / 3 / 15 / 16 读数 + 能力边界'],
    ['学习路径', '5 行纵向步骤，按 01–05 编号', '**01 四站横向轨道** + 05 贯穿条，A/B/C 门徽可见'],
    ['各级别重点', '3 列 3 行表格（级别 / 重点 / 对应页面）', '**02 三张级别卡**：A/B/C 印章 + 航线位置 + 页面名分片'],
    ['专题依赖图', '15 个胶囊串成一条带箭头的线性链，只写「前置 N」', '**03 四层依赖图**：L0–L3 + 每卡列出全部前置名'],
    ['错题回推', '只有一句空态 + 按钮；有记录时是一条编号胶囊行', '**04 回推管线 + 两态**：空态卡 / 示例补课链并置评审'],
    ['备考建议', '3 条圆点列表', '**05 三张便条**：编号 + 引号页名高亮'],
    ['页尾', '建议卡后直接结束', '**END OF ROUTE 终点**；本路由无自测 / 无相关主题，板上如实标缺席'],
    ['手机', '5 行步骤 + 表格横向滚动 + 15 个胶囊长链', '三档重排；航线纵轨、级别单列、层级单列，**无横向滚动**'],
    ['视觉身份', '通用知识页：表格 + 胶囊 + 圆点', '**认证航线台**：轨道、站点、层级、回推管线与级别印章'],
    ['能力', '5 步 + 3 级 + 15 专题 + 3 条建议 + 本地回推', '**一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-lp-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-learning-path-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-lp-changed', flush: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-lp-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 速览卡 + 读数）→ 01 学习航线 → 02 各级别重点 → 03 专题依赖图 → 04 错题回推 → 05 备考建议 → END OF ROUTE → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.steps} 条阶段 + ${C.levels} 条级别 + ${C.topics} 个专题 + ${C.edges} 条前置 + ${C.tips} 条建议 + 本地错题回推；无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 存储。`],
          ['相邻页面', '/beginner 讲入门内容；/license-classes 讲权限；/browse 是题库分类浏览；/study-calendar 是备考计划；/mistakes 是错题本；/practice 是练习入口。本页只排学习顺序与前置关系。'],
          ['覆盖路由', '/learning-path · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-lp-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'advanced 族 · 学习路线 + 本地回推') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-lp-page">
    ${head}
    ${route}
    ${levels}
    ${graph}
    ${review}
    ${tips}
    ${end}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
