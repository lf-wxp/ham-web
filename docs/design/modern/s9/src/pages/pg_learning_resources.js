/* S9 CONSOLE · s9/src/pages/pg_learning_resources.js · 学习资源（/learning-resources）页面级板
   功能基线：crates/app/src/pages/learning_resources.rs
   + crates/core/src/learning_resources.rs::{VIDEO_RESOURCES（3 条 × 3 字段：平台 / 内容 / 建议）,
     DOC_RESOURCES（4 条 × 3 字段：文档 / 内容 / 用途）, LEARNING_RESOURCES_TIPS（3 条）}
   + data/knowledge-i18n/{en,es}/learning_resources.json（24 键）。
   路由外壳：/learning-resources **没有**自测（不在 topic_quiz::TOPIC_TOPS）与相关主题（不在 related::RELATED）。
   版面：页头 → 取用顺序（三站）→ 资源台账（01–10，三段）
        → 索引边界 → 页尾缺席 → 状态 / 版式 / 契约 / 改版 / 族级。

   3 个视频来源、4 份技术文档与 3 条建议都是 core 的逐字快照；取用顺序、连续编号、
   类型图标与字段标签只服务扫读，原文整句仍每条都在。页面本身没有输入、筛选、判分、
   详情、存储、外链或请求。
   真实口径与差异见 docs/design/modern/s9-learning-resources-page-redesign.md。 */

/* crates/core/src/learning_resources.rs::VIDEO_RESOURCES（3 条 × 3 字段，逐字照录）。 */
S9.LR_VIDEO = [
  ['B 站 / YouTube', '呼号抄收、天线架设、通联实录', '搜索「业余无线电 入门」等关键词'],
  ['ARRL 官方', '操作、执照、技术', '英文权威入门资料'],
  ['火腿个人频道', '设备评测、实战经验', '结合评论区交叉验证'],
];

/* crates/core/src/learning_resources.rs::DOC_RESOURCES（4 条 × 3 字段，逐字照录）。 */
S9.LR_DOCS = [
  ['操作证考试大纲', '各级别知识点', '对照复习、查漏补缺'],
  ['《业余无线电台管理办法》', '设台、呼号、功率', '法规依据'],
  ['ITU《无线电规则》', '频段划分', '国际法规参考'],
  ['设备手册 PDF', '各厂商说明书', '操作与维护'],
];

/* crates/core/src/learning_resources.rs::LEARNING_RESOURCES_TIPS（3 条，逐字照录）。 */
S9.LR_TIPS = [
  '本站题库 + 解析是最直接的备考资源，配合术语表与考点手册使用。',
  '视频与文档互补：先看视频建立直觉，再看文档与法规夯实细节。',
  '用「备考计划」安排每日任务，用「学习周报」复盘进度。',
];

/* 取用顺序 = 建议 02 / 03 的阅读顺序；只做段间导航，不新增读数。 */
S9.LR_STEPS = [
  { target: 'lr-video', name: '看视频', en: 'WATCH', note: '先建立直觉' },
  { target: 'lr-docs', name: '读文档', en: 'READ', note: '再夯实细节' },
  { target: 'lr-notes', name: '排计划', en: 'PLAN', note: '安排与复盘' },
];

S9.LR_COUNT = {
  video: S9.LR_VIDEO.length,
  docs: S9.LR_DOCS.length,
  tips: S9.LR_TIPS.length,
  entries: S9.LR_VIDEO.length + S9.LR_DOCS.length + S9.LR_TIPS.length,
};

S9.lrNo = (i) => String(i + 1).padStart(2, '0');

/* 段间跳转：只做锚点、焦点与短暂描边；不改任何资源内容。 */
S9.lrJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__lrMark);
  $$('#board .s9-lr-step').forEach((step) => {
    const on = step.dataset.target === target;
    step.dataset.on = on ? '1' : '0';
    if (on) step.setAttribute('aria-current', 'location');
    else step.removeAttribute('aria-current');
  });
  $$('#board .s9-lr-band, #board .s9-lr-scope, #board .s9-lr-end').forEach((el) => {
    el.dataset.hit = '0';
  });
  box.dataset.hit = '1';
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
  S9.__lrMark = setTimeout(() => {
    if (box.isConnected) box.dataset.hit = '0';
    $$('#board .s9-lr-step').forEach((step) => {
      step.dataset.on = '0';
      step.removeAttribute('aria-current');
    });
  }, S9.motion.bubble);
};

/* 站内页名只加粗，不加链接：旧页也没有链接。
   建议 01 原文没有引号，所以先记住引号短语，再强调未带引号的页名，最后还原引号短语，
   避免「术语表」在「」里被重复包一层 <b>。 */
S9.lrEm = (text) => {
  const quoted = [];
  let html = escText(text).replace(/「([^」]+)」/g, (_, inner) => {
    quoted.push(inner);
    return `\u0000${quoted.length - 1}\u0000`;
  });
  html = html.replace(/(术语表|考点手册|备考计划|学习周报)/g, '<b class="s9-lr-em">$1</b>');
  return html.replace(/\u0000(\d+)\u0000/g, (_, i) => `<b class="s9-lr-em">「${escText(quoted[Number(i)])}」</b>`);
};

S9.lrRow = (entry, index, kind) => {
  const [name, content, use] = entry;
  const isVideo = kind === 'video';
  return `<article class="s9-lr-row" data-kind="${kind}">
    <span class="s9-lr-no s9-mono" aria-hidden="true">${S9.lrNo(index)}</span>
    <div class="s9-lr-main">
      <div class="s9-lr-name-row">
        <span class="s9-lr-mark" aria-hidden="true">${F.iconSvg(isVideo ? 'play' : 'book', { className: 's9-lr-ico' })}</span>
        <h4 class="s9-lr-name">${escText(name)}</h4>
        <span class="s9-lr-type s9-mono" aria-hidden="true">${isVideo ? 'VIDEO' : 'DOC'}</span>
      </div>
      <p class="s9-lr-content"><span class="s9-lr-field-label">内容</span>${escText(content)}</p>
    </div>
    <div class="s9-lr-use">
      <span class="s9-lr-use-label s9-mono">${isVideo ? '建议' : '用途'}</span>
      <p>${escText(use)}</p>
    </div>
  </article>`;
};

S9.lrTip = (text, index) => `<article class="s9-lr-row s9-lr-row--tip" data-kind="tip">
  <span class="s9-lr-no s9-mono" aria-hidden="true">${S9.lrNo(index)}</span>
  <div class="s9-lr-main s9-lr-tip-main">
    <span class="s9-lr-mark" aria-hidden="true">${F.iconSvg('clipboard', { className: 's9-lr-ico' })}</span>
    <p class="s9-lr-tip-text">${S9.lrEm(text)}</p>
  </div>
</article>`;

S9.lrBand = (id, title, en, count, legend, tone) => `<header class="s9-lr-band" id="${id}" tabindex="-1" data-tone="${tone}">
  <span class="s9-lr-band-rail" aria-hidden="true"></span>
  <div class="s9-lr-band-main">
    <h3 class="s9-lr-band-title">${title}<i class="s9-lr-band-en s9-mono" aria-hidden="true">${en}</i></h3>
    <span class="s9-lr-band-legend s9-mono">${legend}</span>
  </div>
  <span class="s9-lr-band-count s9-mono">${count}</span>
</header>`;

S9.B.pg_learning_resources = () => {
  const video = S9.LR_VIDEO;
  const docs = S9.LR_DOCS;
  const tips = S9.LR_TIPS;
  const C = S9.LR_COUNT;
  const contract = S9.routeDataContract('/learning-resources', 'advanced');

  const head = `<div class="s9-lr-head" ${S9.attrI(1)}>
    <div class="s9-lr-head-main">
      <span class="s9-lr-kicker s9-mono">ADVANCED / LEARNING RESOURCES</span>
      <div class="s9-lr-title-row">
        <h2 class="s9-h s9-lr-title">学习资源</h2>
        <span class="s9-lr-count s9-mono">${C.video + C.docs} 个来源 · ${C.tips} 条自学建议</span>
      </div>
      <p class="s9-lr-sub">视频课程、技术文档与自学建议</p>
      <p class="s9-lr-scope-line">先看视频建立直觉，再读文档与法规夯实细节；本页只做索引，不托管外部内容。</p>
    </div>
    <div class="s9-lr-head-side">
      ${F.tag('STATIC · 编译期')}
      ${F.tag('SIG · READ', { tone: 'blue' })}
    </div>
  </div>`;

  const step = ({ target, name, en, note }, i) => `<button type="button" class="s9-lr-step" data-act="lr-jump" data-target="${target}" data-on="0" aria-controls="${target}" aria-label="跳到第 ${i + 1} 段：${name}">
    <span class="s9-lr-step-no s9-mono" aria-hidden="true">${S9.lrNo(i)}</span>
    <span class="s9-lr-step-main">
      <b>${name}</b>
      <i class="s9-lr-step-en s9-mono" aria-hidden="true">${en}</i>
    </span>
    <span class="s9-lr-step-note">${note}</span>
    ${F.iconSvg('arrow', { className: 's9-lr-step-arrow' })}
  </button>`;

  const order = `${F.panel('', '', `
    <div class="s9-lr-order-head">
      <span class="s9-label">取用顺序 / HOW TO USE</span>
      <div class="s9-lr-order-track">
        ${S9.LR_STEPS.map(step).join('')}
      </div>
      <span class="s9-lr-order-note s9-note">依据「自学建议」02 / 03</span>
    </div>
  `, { className: 's9-lr-order', rawBody: true, attrs: `aria-label="取用顺序" ${S9.attrI(2)}`, tag: 'nav' })}`;

  const ledger = `${F.panel('', '', `
    ${S9.lrBand('lr-video', '视频资源', 'VIDEO', `${C.video} 个来源`, '平台 · 内容 · 建议', 'accent')}
    ${video.map((row, i) => S9.lrRow(row, i, 'video')).join('')}
    ${S9.lrBand('lr-docs', '技术文档', 'DOCUMENTS', `${C.docs} 份文档`, '文档 · 内容 · 用途', 'blue')}
    ${docs.map((row, i) => S9.lrRow(row, C.video + i, 'doc')).join('')}
    ${S9.lrBand('lr-notes', '自学建议', 'STUDY NOTES', `${C.tips} 条建议`, '原文照录 · 不改写', 'gold')}
    ${tips.map((tip, i) => S9.lrTip(tip, C.video + C.docs + i)).join('')}
    <div class="s9-lr-ledger-foot">${F.note('静态索引 · 3 个视频来源 + 4 份技术文档 + 3 条自学建议；不托管内容、不加外链、不评分。')}</div>
  `, { className: 's9-lr-ledger', attrs: `aria-label="学习资源台账" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('资源台账 / RESOURCES', `${C.entries} 条记录 · 3 段 · 逐字照录`) })}`;

  const scope = `${F.panel('', '', `
    <h3 class="s9-lr-scope-title" id="lr-scope-title">这份索引管什么，不管什么</h3>
    <div class="s9-lr-scope-body">
      <div class="s9-lr-scope-cell">
        <span class="s9-lr-scope-no s9-mono" aria-hidden="true">01</span>
        <h4>不代管</h4>
        <p>视频与文档由来源方提供；本页只列名称、内容与取用建议。</p>
      </div>
      <div class="s9-lr-scope-cell">
        <span class="s9-lr-scope-no s9-mono" aria-hidden="true">02</span>
        <h4>不评分</h4>
        <p>按 core 的原序列出，不排序、不推荐、不判断内容质量。</p>
      </div>
      <div class="s9-lr-scope-cell">
        <span class="s9-lr-scope-no s9-mono" aria-hidden="true">03</span>
        <h4>不重复</h4>
        <p>站内题库、术语表、考点手册、备考计划与学习周报各有专页，本页只指路。</p>
      </div>
    </div>
    <div class="s9-lr-scope-foot">${F.note('外部内容在 core 里没有 URL 字段，旧页也没有外链与下载；本页不补链接、不补评分、不补进度。')}</div>
  `, { className: 's9-lr-scope', attrs: `id="lr-scope" tabindex="-1" aria-labelledby="lr-scope-title" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('索引边界 / SCOPE', '静态索引 · 只读') })}`;

  const end = `${F.panel('', '', `
    <h3 class="s9-lr-end-title" id="lr-end-title">END OF ROUTE</h3>
    <div class="s9-lr-end-body">
      <div class="s9-lr-end-cell">
        <span class="s9-lr-end-no s9-mono" aria-hidden="true">00</span>
        <h4>自测 3 题</h4>
        <p>本路由不在 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>，真实页面不追加。</p>
      </div>
      <div class="s9-lr-end-cell">
        <span class="s9-lr-end-no s9-mono" aria-hidden="true">00</span>
        <h4>相关主题</h4>
        <p>本路由不在 <span class="s9-mono">related::RELATED</span>，真实页面不追加。</p>
      </div>
    </div>
    <div class="s9-lr-end-foot">${F.note('页尾块由 main_content.rs 追加；本路由两者都未登记，真实页面到「索引边界」结束。')}</div>
  `, { className: 's9-lr-end', attrs: `id="lr-end" tabindex="-1" aria-labelledby="lr-end-title" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾位置 / AFTER', '路由外壳 · 两块都缺席') })}`;

  const states = [
    ['默认', '10 条全列', '三段连续台账；首屏看到页头、取用顺序与视频段前两条。', 'STATIC · 10 / 10', ''],
    ['定位', '看视频 → 视频段', '点取用顺序三站，目标段短暂描边并获得焦点；2s 后描边退场。', 'JUMP · 3 / 10', 'blue'],
    ['窄屏', '360 / 390 / 480', '行堆叠：编号 + 名称，说明与「建议 / 用途」落到下一行；无横向滚动。', 'NARROW · 0 OVERFLOW', 'gold'],
    ['不适用', '加载 · 空 · 错误', '编译期常量恒非空；没有数据空态，也不画骨架屏。', 'N/A · STATIC', 'red'],
  ];
  const statesPanel = `${F.panel('', '', `
    <div class="s9-lr-states-body">
      ${states.map(([tag, title, desc, code, tone]) => `<div class="s9-lr-state"${tone ? ` data-tone="${tone}"` : ''}>
        ${F.tag(tag, tone ? { tone } : {})}
        <h3>${title}</h3>
        <p>${desc}</p>
        <span class="s9-lr-state-code s9-mono">${code}</span>
      </div>`).join('')}
    </div>
    <div class="s9-lr-states-foot">${F.note('静态索引没有加载 / 空 / 错误分支；本页唯一的交互分支是段间跳转。')}</div>
  `, { className: 's9-lr-states', rawBody: true, head: F.panelHead('状态矩阵 / STATES', '默认 · 定位 · 窄屏 · 不适用') })}`;

  const wire = (kind) => `<div class="s9-lr-wire" data-layout="${kind}" aria-hidden="true">
    <i></i><i></i><i></i><i></i><i></i><i></i>
  </div>`;
  const layoutCard = (label, tone, title, note, kind) => `<div class="s9-lr-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${wire(kind)}
    <p class="s9-lr-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-lr-layouts-body">
      ${layoutCard('桌面', 'accent', '≥ 1121px', '页头左右分栏；取用顺序 3 列；台账 44 / 1fr / 300 三列；索引边界 3 列。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1120px', '取用顺序 3 列收窄；台账 44 / 1fr / 240；名称与说明仍同一行，取用列变窄。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；取用顺序纵排；台账行 36 / 1fr，取用落到下一行；索引边界单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳未登记', '没有自测与相关主题；页面到「索引边界」结束，END OF ROUTE 只标位置。', 'after')}
    </div>
    <div class="s9-lr-layouts-foot">${F.note('三档都保持「先看顺序、再读台账、最后看边界」的阅读顺序；360 / 390 / 480 无横向滚动。')}</div>
  `, { className: 's9-lr-layouts', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractRows = [
    [F.mono('页面身份'), '学习资源 / 视频课程、技术文档与自学建议', 'knowledge.learning-resources · knowledge.video-courses-technical-documentation', F.badge('界面词典', 'accent')],
    [F.mono('视频资源'), `${C.video} 条 × 3 字段：平台 / 内容 / 建议（逐字）`, 'ham_web_core::learning_resources::VIDEO_RESOURCES', F.badge('静态数据', 'accent')],
    [F.mono('技术文档'), `${C.docs} 条 × 3 字段：文档 / 内容 / 用途（逐字）`, 'ham_web_core::learning_resources::DOC_RESOURCES', F.badge('静态数据', 'accent')],
    [F.mono('自学建议'), `${C.tips} 条（逐字）`, 'ham_web_core::learning_resources::LEARNING_RESOURCES_TIPS', F.badge('静态数据', 'accent')],
    [F.mono('取用顺序'), '3 段：看视频 / 读文档 / 排计划；依据建议 02 / 03', '呈现派生 · 原文在建议 02 / 03', F.badge('派生')],
    [F.mono('连续编号'), `${S9.lrNo(0)}–${S9.lrNo(C.entries - 1)} 跨三段，位置不是内容 ID`, '呈现派生 · 不改变原文', F.badge('派生')],
    [F.mono('类型图标'), 'play / book / clipboard 三种；装饰性，对读屏隐藏', 'ICON_PATHS · aria-hidden', F.badge('呈现')],
    [F.mono('多语言'), `${C.video * 3 + C.docs * 3 + C.tips} 个知识库键（9 + 12 + 3）`, 'data/knowledge-i18n/{en,es}/learning_resources.json', F.badge('译文层')],
    [F.mono('站内搜索'), '正文 0 条（core::search 未收录）；路由目录 1 条', 'core::search · registry.rs', F.badge('外壳能力')],
    [F.mono('页尾自测'), '0 题：/learning-resources 不在 topic_quiz::TOPIC_TOPS', 'main_content.rs + TopicQuiz', F.badge('缺席')],
    [F.mono('相关主题'), '0 条：/learning-resources 不在 core::related::RELATED', 'main_content.rs + RelatedTopics', F.badge('缺席')],
    [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；页面只读', '页面只读', F.badge('只读')],
    [F.mono('页面签名'), 'Read · 页级动效走 Read 族', 'crates/core/src/interaction.rs', F.badge('已登记', 'accent')],
    [F.mono('页尾溯源'), '本页未挂 ProvenanceNote，整块不出现', '页面组件', F.badge('不出现')],
  ];
  const contractPanel = `${F.panel('', '', `
    <div class="s9-lr-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.video} × 3 + ${C.docs} × 3 + ${C.tips} = ${C.video * 3 + C.docs * 3 + C.tips} 段正文；取用顺序、编号、图标与「内容 / 建议 / 用途」标签都是版式层，不改写任何原文。`)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加；本路由两者都未登记，因此真实页面没有这两个块。')}
  `, { className: 's9-lr-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const changed = [
    ['页头', '标题 26px + 12px 副标题，两行文字', '**身份 + 总量 + 范围说明 + 两枚标签**：7 个来源 / 3 条建议'],
    ['分区编号', '三个区块都显示 **01**（现代风 CSS counter 实测）', '三段各用类型色轨 + 明确段名；连续编号 01–10 落在行首'],
    ['视频资源', '3 列 3 行表格，行高 40px，第三列 `md-muted`', '**3 条台账行**：编号 / 平台 / 内容 / 建议'],
    ['技术文档', '3 列 4 行表格，行高 40px，第三列 `md-muted`', '**4 条台账行**：编号 / 文档 / 内容 / 用途'],
    ['自学建议', '3 条圆点列表', '**3 条编号便条**：引号里的站内页名加粗，不改写'],
    ['取用顺序', '无', '**页头下三站条**：看视频 → 读文档 → 排计划，可跳到对应段'],
    ['手机', '640px 表格塞进 308px 容器，第三列被截断（实测）', '**每行堆叠**：内容与取用完整可见，360 / 390 / 480 无横向滚动'],
    ['索引边界', '无', '**三条边界**：不代管 / 不评分 / 不重复 + 数据边界注'],
    ['页尾', '建议卡后直接结束', '**END OF ROUTE**：明确 0 自测 / 0 相关主题'],
    ['能力', '3 + 4 + 3 条静态内容', '**一条不多**：无搜索 / 筛选 / 外链 / 下载 / 收藏 / 评分 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [
    F.mono(k),
    o.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'),
    n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'),
  ]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-lr-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页实测与逐项对照见 docs/design/modern/s9-learning-resources-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-lr-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  const family = `${F.panel('', '', `
    <div class="s9-lr-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 取用顺序 → 连续台账（3 段）→ 索引边界 → END OF ROUTE → 状态 / 版式 / 契约 / 改版 / 族级'],
        ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.note · F.iconSvg · F.table'],
        ['差异清单', `本页 = ${C.video} 个视频来源 + ${C.docs} 份技术文档 + ${C.tips} 条建议；无输入 / 搜索 / 筛选 / 详情 / 外链 / 下载 / 评分 / 收藏 / 存储 / 请求。`],
        ['相邻页面', '/learning-path 排学习顺序；/beginner 讲入门内容；/glossary 是术语表；/cheat-sheet 是考点手册；/study-calendar 是备考计划；/weekly 是学习周报。本页只索引外部视频、技术文档与自学建议。'],
        ['覆盖路由', '/learning-resources · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-lr-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'advanced 族 · 静态资源索引') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-lr-page">
    ${head}
    ${order}
    ${ledger}
    ${scope}
    ${end}
    ${statesPanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
