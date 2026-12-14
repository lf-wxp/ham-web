/* S9 CONSOLE · s9/src/pages/pg_print.js · 打印版（/print）页面级板
   功能基线：crates/app/src/pages/print_sheet/{print_page,question_block,mod}.rs
   ——来源（错题集 / 收藏集）、题库筛选（全部 / A / B / C）、答案位置（末尾 / 随题 / 不显示）、
   附解析（不显示答案时禁用）、A4 卷面（题卡 / 附图 / 选项 / 答案 / 解析）、参考答案附页、
   打印 / 存为 PDF（window.print）；加载与两种来源各自的空态；页尾无自测 / 相关主题 / 溯源。
   数据基线：public/questions/{A,B,C}.json · data::load_bank · mistake-book · bookmarks ·
   study::load_book().sorted()（按最近答错）· 收藏按题号排序 · 题目尽量换成题库最新版本。
   版面：页头（身份 + 读数 + 微样张）→ 印前目录 → 01 出片单 + 02 卷面校样（同排，
        窄屏改为 01 → 02 → 04）→ 03 答案附页（在纸内）→ 04 印前核对 → 05 页尾
        → 版式与状态 / 数据契约 / 改版对照 / 族级参考。
   板内 6 道题取自题库，只作读法样本；错题次数与收藏成员是板内演示，不是产品预置数据。
   产品不写 URL、不写存储；打印时只调用 window.print()。详见
   docs/design/modern/s9-print-page-redesign.md。 */

S9.PRT_TODAY = '2026-12-14';

/* 6 道样本：A / B / C 三类都有；A-462 带附图，A-1、B-92、C-31 为多选。
   `recent` 只用于演示错题集的「最近答错」顺序；`wrong` 只用于错题集。 */
S9.PRT_SAMPLE = [
  {
    id: 'A-1',
    bank: 'A',
    code: 'LY0001',
    kind: 'multiple',
    question: '我国专门针对无线电管理的行政法规及其制定机构是：',
    options: [
      { key: 'A', text: '《中华人民共和国无线电管理条例》' },
      { key: 'B', text: '《中华人民共和国无线电管理办法》' },
      { key: 'C', text: '国务院和中央军委' },
      { key: 'D', text: '工业和信息化部' },
    ],
    answers: ['A', 'C'],
    image: '',
    explanation: '本题是「文件+制定机构」双问组合题，两个正确点需同时选出。我国专门针对无线电管理的行政法规是《中华人民共和国无线电管理条例》，由国务院和中央军事委员会联合制定，故 A（法规名称）、C（制定机构）正确。B《无线电管理办法》名称不规范、非正式法规名；D 工业和信息化部是条例的执行与监督机构，而非制定机构。',
    wrong: 3,
    recent: 2,
    mistakes: true,
    bookmarked: true,
  },
  {
    id: 'A-3',
    bank: 'A',
    code: 'LY0004',
    kind: 'single',
    question: '我国依法负责对业余无线电台实施监督管理的机构是：',
    options: [
      { key: 'A', text: '国家无线电管理机构和省、自治区、直辖市无线电管理机构' },
      { key: 'B', text: '在国家或地方民政部门注册的业余无线电协会' },
      { key: 'C', text: '国家体育管理机构和地方体育管理机构' },
      { key: 'D', text: '国家和地方公安部门' },
    ],
    answers: ['A'],
    image: '',
    explanation: '对业余无线电台依法实施监督管理的是国家无线电管理机构和省、自治区、直辖市无线电管理机构（A）。B 业余无线电协会是民间组织、无行政监督职权；C 体育管理机构、D 公安部门均不承担此项法定职责。',
    wrong: 1,
    recent: 4,
    mistakes: true,
    bookmarked: false,
  },
  {
    id: 'A-462',
    bank: 'A',
    code: 'LK0944',
    kind: 'single',
    question: '谐振的垂直接地天线的振子长度最短也要 1/4 波长。如果架设天线时因条件受限而不得不将振子缩短，那么在振子之中串入电感可以补偿失去的感抗，使天线谐振在所需频率上。为了提高发射效率，应在振子的什么位置串入电感需根据架设条件择优确定。下图给出三种加感方案。假设振子（灰色部分）均等长，则 A、B、C 三种方案按发射效率可排列为：',
    options: [
      { key: 'A', text: 'C-顶部加感，B-中部加感，A-底部加感' },
      { key: 'B', text: 'A-底部加感，B-中部加感，C-顶部加感' },
      { key: 'C', text: 'A-底部加感，C-顶部加感，B-中部加感' },
      { key: 'D', text: 'B-中部加感，A-底部加感，C-顶部加感' },
    ],
    answers: ['A'],
    image: '../../../public/questions/images/51.jpg',
    explanation: '选 A。缩短振子后串入电感补偿，加感位置越靠近振子顶端，振子上的电流分布越均匀、辐射电阻越大，而线圈中的损耗电流相对越小，因此发射效率排序为顶部加感（C）最高、中部加感（B）次之、底部加感（A）最低。B、C、D 的排列都把底部加感的效率排到了前面，与实际相反。记忆锚点：加感越往上，辐射效率越高。',
    wrong: 2,
    recent: 1,
    mistakes: true,
    bookmarked: true,
  },
  {
    id: 'B-91',
    bank: 'B',
    code: 'LK1094',
    kind: 'single',
    question: '我国的 NCDXF/IARU 信标台呼号是：',
    options: [
      { key: 'A', text: 'VR2B' },
      { key: 'B', text: 'BS7H' },
      { key: 'C', text: 'B0CRA' },
      { key: 'D', text: '4U1UN' },
    ],
    answers: ['A'],
    image: '',
    explanation: '选 A。我国的 NCDXF/IARU 国际信标台呼号是 VR2B，它按约定时间在各短波频段轮流发射，是判断传播状况最常用的免费工具。B 的 BS7H 是黄岩岛业余电台的呼号，属于稀有 DX 电台；C 的 B0CRA 是国内的纪念或活动电台；D 的 4U1UN 是联合国电台的呼号，同样参与信标网但不属于我国。记忆锚点：听 14.100、21.150 等频率上的信标，能听到 VR2B 就说明传播不错。',
    wrong: 1,
    recent: 5,
    mistakes: true,
    bookmarked: true,
  },
  {
    id: 'C-31',
    bank: 'C',
    code: 'LX',
    kind: 'multiple',
    question: '下列哪些业余无线电台由国家无线电管理机构许可：',
    options: [
      { key: 'A', text: '设置、使用 15 瓦以上的 HF 业余无线电台' },
      { key: 'B', text: '涉及国家主权、安全的其他重要无线电台' },
      { key: 'C', text: '设置、使用 15 瓦以上的 MF 业余无线电台' },
      { key: 'D', text: '设置、使用 15 瓦以上的 LF 业余无线电台' },
    ],
    answers: ['A', 'B'],
    image: '',
    explanation: '选 A、B。由国家无线电管理机构负责许可的是：设置、使用 15 瓦以上的 HF（短波）业余无线电台（A），以及涉及国家主权、安全的其他重要无线电台（B）。C 的 15 瓦以上 MF、D 的 15 瓦以上 LF 电台不属于由国家许可的范畴，这两类中大功率台另有地方管理层级。记忆锚点：只有「15 瓦以上的短波台」和「涉主权安全的台」才由国家许可。',
    wrong: 2,
    recent: 3,
    mistakes: true,
    bookmarked: false,
  },
  {
    id: 'C-227',
    bank: 'C',
    code: 'LY0197',
    kind: 'single',
    question: '深空（deep space）是指离地球的距离约等于或大于下列值的空间：',
    options: [
      { key: 'A', text: '200 万千米' },
      { key: 'B', text: '20 万千米' },
      { key: 'C', text: '10 万米' },
      { key: 'D', text: '15000 米' },
    ],
    answers: ['A'],
    image: '',
    explanation: '选 A。国际电信联盟《无线电规则》把深空（deep space）界定为距地球约 200 万千米及以上的空间，超出该距离的电波传播时延、路径损耗都要按深空链路专门计算，业余月球、深空探测业务也沿用这一界限。B 的 20 万千米还不到月球轨道（约 38 万千米），属于近地空间；C 的 10 万米（100 千米）只是卡门线附近的航空航天边界；D 的 15000 米只是民航客机巡航高度。记忆锚点：深空门槛 200 万千米，月球之外才算数。',
    wrong: 1,
    recent: 6,
    mistakes: true,
    bookmarked: true,
  },
];

S9.prtState = S9.prtState || {
  source: 'mistakes',
  bank: 'all',
  answers: 'end',
  explain: true,
  demo: 'normal',
};

S9.prtPad = (n) => String(n).padStart(2, '0');

S9.prtSourceLabel = (key = S9.prtState.source) => (key === 'bookmarks' ? '收藏集' : '错题集');

S9.prtBankLabel = (bank = S9.prtState.bank) => (bank === 'all' || !bank ? '全部题库' : `${bank} 类题库`);

S9.prtAnswerLabel = (key = S9.prtState.answers) => ({
  end: '答案在末尾',
  inline: '答案随题',
  hidden: '答案不显示',
}[key] || '答案在末尾');

S9.prtAnswerShort = (key = S9.prtState.answers) => ({
  end: '末尾',
  inline: '随题',
  hidden: '不显示',
}[key] || '末尾');

S9.prtLoading = () => S9.prtState.demo === 'loading';

/* demo=empty-* 时整池为空；产品在 items=None 时是加载、空数组时是两种来源各自的空态。 */
S9.prtPool = () => {
  const st = S9.prtState;
  if (st.demo === 'loading' || st.demo === 'empty-mistakes' || st.demo === 'empty-bookmarks') return [];
  return S9.PRT_SAMPLE;
};

S9.prtNum = (q) => Number((q.id.split('-')[1] || 0));

S9.prtSourceItems = () => {
  const st = S9.prtState;
  const list = S9.prtPool().filter((q) => (st.source === 'bookmarks' ? q.bookmarked : q.mistakes));
  if (st.source === 'bookmarks') {
    return list.slice().sort((a, b) => (a.bank === b.bank ? S9.prtNum(a) - S9.prtNum(b) : a.bank.localeCompare(b.bank)));
  }
  return list.slice().sort((a, b) => a.recent - b.recent);
};

/* 题库计数只看当前来源，不随当前题库收窄；加载中不补 0，显示 —。 */
S9.prtCounts = () => {
  const st = S9.prtState;
  if (S9.prtLoading()) return null;
  const source = S9.prtPool().filter((q) => (st.source === 'bookmarks' ? q.bookmarked : q.mistakes));
  const byBank = (b) => source.filter((q) => q.bank === b).length;
  // 两张来源卡各自读自己的总量；某一侧为空时只把那一侧归零，另一侧仍显示真实条数。
  const emptyMistakes = st.demo === 'empty-mistakes';
  const emptyBookmarks = st.demo === 'empty-bookmarks';
  return {
    mistakes: emptyMistakes ? 0 : S9.PRT_SAMPLE.filter((q) => q.mistakes).length,
    bookmarks: emptyBookmarks ? 0 : S9.PRT_SAMPLE.filter((q) => q.bookmarked).length,
    all: source.length,
    A: byBank('A'),
    B: byBank('B'),
    C: byBank('C'),
  };
};

S9.prtDerive = () => {
  const st = S9.prtState;
  const sourceItems = S9.prtSourceItems();
  const items = sourceItems.filter((q) => st.bank === 'all' || q.bank === st.bank);
  const withExplain = st.explain && st.answers !== 'hidden';
  const explanations = withExplain ? items.filter((q) => q.explanation).length : 0;
  const images = items.filter((q) => q.image).length;
  const wrong = items.reduce((sum, q) => sum + (st.source === 'mistakes' ? q.wrong : 0), 0);
  return {
    st,
    loading: S9.prtLoading(),
    sourceItems,
    items,
    counts: S9.prtCounts(),
    explanations,
    images,
    wrong,
    withExplain,
  };
};

/* ---------- 渲染 ---------- */
S9.prtCountHtml = (q) => (q.loading
  ? '<b>—</b> 题 · <b>—</b> 解析'
  : `<b>${S9.prtPad(q.items.length)}</b> 题 · <b>${S9.prtPad(q.explanations)}</b> 解析 · <b>${S9.prtPad(q.images)}</b> 图`);

S9.prtPaperHeadHtml = (q) => {
  const count = q.loading ? '加载题目...' : `共 ${q.items.length} 题`;
  return `<header class="s9-prt-paper-head">
    <div class="s9-prt-paper-kicker"><span>AMATEUR RADIO / WORKSHEET</span><span>A4 · 210 × 297 MM</span></div>
    <div class="s9-prt-paper-title-row">
      <div class="s9-prt-paper-titlebox">
        <h3 class="s9-prt-paper-title">业余无线电操作证 · ${S9.prtSourceLabel()}</h3>
        <p class="s9-prt-paper-meta">${S9.prtBankLabel()} · ${count} · ${S9.PRT_TODAY}</p>
      </div>
      <div class="s9-prt-namebox">姓名 ________  得分 ______</div>
    </div>
  </header>`;
};

S9.prtQuestionHtml = (q, index) => {
  const st = S9.prtState;
  const inline = st.answers === 'inline';
  const withExplain = st.explain && st.answers !== 'hidden';
  const options = q.options.map((o) => {
    const right = inline && q.answers.includes(o.key);
    return `<li data-right="${right ? 1 : 0}"><b>${o.key}</b><span>${escText(o.text)}</span></li>`;
  }).join('');
  const image = q.image
    ? `<figure class="s9-prt-fig"><img src="${q.image}" alt="题目附图"><figcaption>题目附图 · ${q.id}</figcaption></figure>`
    : '';
  const wrong = st.source === 'mistakes' && q.wrong > 0
    ? `<span class="s9-prt-wrong">答错 ${q.wrong} 次</span>`
    : '';
  const inlineAnswer = inline
    ? `<span class="s9-prt-inline-ans">答案：${q.answers.join('')}</span>`
    : '';
  const explain = withExplain && inline
    ? `<div class="s9-prt-explain"><b>解析</b><p>${escText(q.explanation)}</p></div>`
    : '';
  return `<article class="s9-prt-q" data-q="${q.id}">
    <div class="s9-prt-gutter" aria-hidden="true"><b>${S9.prtPad(index + 1)}</b><i></i></div>
    <div class="s9-prt-qbody">
      <p class="s9-prt-stem">${escText(q.question)}${q.kind === 'multiple' ? '<span class="s9-prt-multi">（多选）</span>' : ''}</p>
      ${image}
      <ul class="s9-prt-opts">${options}</ul>
      <div class="s9-prt-qmeta">
        <span class="s9-prt-code">${q.code}</span>
        ${wrong}
        ${inlineAnswer}
      </div>
      ${explain}
    </div>
  </article>`;
};

S9.prtKeyHtml = (q) => {
  if (q.st.answers !== 'end' || q.loading || !q.items.length) return '';
  const keys = q.items.map((it, i) => `<li><b>${S9.prtPad(i + 1)}</b><span>${it.answers.join('')}</span></li>`).join('');
  const explain = q.withExplain
    ? `<div class="s9-prt-keyexplain">
        <h4>解析</h4>
        ${q.items.map((it, i) => (it.explanation ? `<p><b>${S9.prtPad(i + 1)}</b>${escText(it.explanation)}</p>` : '')).join('')}
      </div>`
    : '';
  return `<div class="s9-prt-break" aria-hidden="true"><span>PAGE BREAK</span><i></i><span>打印时从此处换页</span></div>
    <section class="s9-prt-key" id="prt-key" tabindex="-1" aria-label="参考答案附页">
      <div class="s9-prt-key-head">
        <h3>参考答案</h3>
        <span>${S9.prtPad(q.items.length)} 题 · ${S9.prtBankLabel()}</span>
      </div>
      <ol class="s9-prt-keygrid">${keys}</ol>
      ${explain}
    </section>`;
};

S9.prtSkeletonHtml = () => `<p class="s9-prt-loading" role="status">加载题目...</p>
  <div class="s9-prt-skel" aria-hidden="true">
    ${Array.from({ length: 4 }, (_, i) => `<div class="s9-prt-skel-q" style="--i:${i}">
      <i class="s9-prt-skel-no"></i>
      <span class="s9-prt-skel-line" style="width:${88 - i * 7}%"></span>
      <span class="s9-prt-skel-line" style="width:${64 - i * 4}%"></span>
      <span class="s9-prt-skel-line" style="width:${74 + i * 3}%"></span>
    </div>`).join('')}
  </div>`;

S9.prtEmptyHtml = () => `<div class="s9-prt-empty">
    <span class="s9-prt-empty-kicker">NO QUESTIONS</span>
    <h3>${S9.prtSourceLabel()}为空，先去练习积累一些题目吧。</h3>
    <p>${S9.prtBankLabel()} · 0 题 · 错题 / 收藏均从本机读取</p>
  </div>`;

S9.prtSheetHtml = (q) => {
  const body = q.loading
    ? S9.prtSkeletonHtml()
    : q.items.length
      ? `${q.items.map((it, i) => S9.prtQuestionHtml(it, i)).join('')}${S9.prtKeyHtml(q)}`
      : S9.prtEmptyHtml();
  return `<div class="s9-prt-sheet" role="group" aria-label="A4 卷面校样">${S9.prtPaperHeadHtml(q)}${body}</div>`;
};

S9.prtSheetFootHtml = (q) => {
  if (q.loading) return '正在读取题库与本地集合；读数暂不填充。';
  if (!q.items.length) return '没有可打印的题目；卷面只保留纸头与空态，不补 0 题卡。';
  if (q.st.answers === 'inline') return '答案随题显示，末尾不生成答案附页；打印时每题与解析都不断页。';
  if (q.st.answers === 'hidden') return '答案不显示：选项不加下划线，末尾不生成答案附页；「附解析」被禁用。';
  return `答案附页从新页开始；屏幕按纸宽重排，打印固定 A4、页边距 14 × 12 mm、实际大小 100%。`;
};

S9.prtProofMetaHtml = (q) => {
  if (q.loading) return '读取中';
  return `${S9.prtSourceLabel()} · ${S9.prtBankLabel()} · ${S9.prtPad(q.items.length)} 题`;
};

S9.prtMiniHtml = (q) => {
  if (q.loading) {
    return `<div class="s9-prt-mini-head"><span>RUN</span><span>-- Q</span></div>
      <div class="s9-prt-mini-sheet" data-state="loading"><span></span><span></span><span></span><span></span></div>
      <div class="s9-prt-mini-foot"><span>LOAD</span><span>A4</span></div>`;
  }
  if (!q.items.length) {
    return `<div class="s9-prt-mini-head"><span>RUN</span><span>00 Q</span></div>
      <div class="s9-prt-mini-sheet" data-state="empty"><span>EMPTY</span></div>
      <div class="s9-prt-mini-foot"><span>EMPTY</span><span>A4</span></div>`;
  }
  const rows = q.items.slice(0, 6).map((it, i) => `<i data-ans="${q.st.answers === 'inline' ? 1 : 0}">
    <b>${S9.prtPad(i + 1)}</b><span></span><span></span>
  </i>`).join('');
  const key = q.st.answers === 'end'
    ? `<div class="s9-prt-mini-key">${q.items.slice(0, 12).map(() => '<i></i>').join('')}</div>`
    : '';
  return `<div class="s9-prt-mini-head"><span>RUN</span><span>${S9.prtPad(q.items.length)} Q</span></div>
    <div class="s9-prt-mini-sheet" data-mode="${q.st.answers}">
      <span class="s9-prt-mini-title"></span>
      <span class="s9-prt-mini-meta"></span>
      <div class="s9-prt-mini-rows">${rows}</div>
      ${key}
    </div>
    <div class="s9-prt-mini-foot"><span>${q.st.answers.toUpperCase()}</span><span>A4</span></div>`;
};

S9.prtMiniNoteHtml = (q) => (q.loading
  ? '正在读取本机数据'
  : `${S9.prtSourceLabel()} · ${S9.prtBankLabel()} · ${q.items.length} 题`);

S9.prtJobSummaryHtml = (q) => {
  const n = q.loading ? '—' : S9.prtPad(q.items.length);
  const explain = q.st.answers === 'hidden' ? '解析不可用' : (q.st.explain ? '附解析' : '关闭解析');
  return `<span class="s9-label">JOB</span>
    <b>${S9.prtSourceLabel()}</b> · ${S9.prtBankLabel()} · ${S9.prtAnswerLabel()} · ${explain}
    <span class="s9-prt-summary-n">${n} 题 / ${q.loading ? '—' : S9.prtPad(q.images)} 图 / ${q.loading ? '—' : S9.prtPad(q.explanations)} 解析</span>`;
};

S9.prtCheckRowsHtml = (q) => {
  const n = q.items.length;
  const content = q.loading ? '读取中' : `${S9.prtSourceLabel()} · ${S9.prtPad(n)} 题`;
  const answer = S9.prtAnswerLabel();
  const explain = q.st.answers === 'hidden' ? '不可用' : (q.st.explain ? '附在卷面' : '关闭');
  const rows = [
    ['内容', content, q.loading ? '…' : (n ? 'OK' : '空'), !q.loading && n > 0],
    ['题库', S9.prtBankLabel(), 'OK', true],
    ['答案', answer, q.st.answers === 'hidden' ? '不印' : 'OK', q.st.answers !== 'hidden'],
    ['解析', explain, q.st.answers === 'hidden' ? '—' : (q.st.explain ? 'OK' : '—'), q.st.answers !== 'hidden' && q.st.explain],
    ['纸张', 'A4 · 210 × 297 mm · 100%', 'OK', true],
  ];
  return rows.map(([label, value, status, ok]) => `<div class="s9-prt-check-row" data-ok="${ok ? 1 : 0}">
    <span class="s9-prt-check-mark" aria-hidden="true">${ok ? '✓' : '—'}</span>
    <span class="s9-prt-check-text"><b>${label}</b><small>${value}</small></span>
    <span class="s9-prt-check-status">${status}</span>
  </div>`).join('');
};

S9.prtIndexKeyCount = (q) => {
  if (q.loading) return '读取中';
  if (q.st.answers === 'inline') return '随题';
  if (q.st.answers === 'hidden') return '未生成';
  return `${q.items.length} 题`;
};

/* ---------- 同步：只替换派生区，控件与滚动位置不动 ---------- */
S9.prtSetHtml = (id, html) => {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
};

S9.prtSetText = (id, text) => {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
};

S9.prtSync = () => {
  const q = S9.prtDerive();
  const st = S9.prtState;

  $$('#board [data-prt-source]').forEach((el) => {
    const on = el.dataset.prtSource === st.source;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
  $$('#board [data-prt-bank]').forEach((el) => {
    const on = el.dataset.prtBank === st.bank;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
  $$('#board [data-prt-answer]').forEach((el) => {
    const on = el.dataset.prtAnswer === st.answers;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
  const explain = document.getElementById('prt-explain');
  if (explain) {
    const disabled = st.answers === 'hidden';
    explain.disabled = disabled;
    explain.setAttribute('aria-disabled', String(disabled));
    explain.dataset.state = st.explain ? 'on' : 'off';
    explain.setAttribute('aria-checked', String(st.explain));
  }
  const explainNote = document.getElementById('prt-explain-note');
  if (explainNote) {
    explainNote.textContent = st.answers === 'hidden'
      ? '不显示答案时解析不可用；切回末尾或随题后可打开。'
      : '解析会印在每题下方（随题）或答案附页（末尾）。';
  }

  ['mistakes', 'bookmarks'].forEach((key) => {
    S9.prtSetText(`prt-n-${key}`, q.counts ? String(q.counts[key]) : '—');
  });
  ['all', 'A', 'B', 'C'].forEach((key) => {
    S9.prtSetText(`prt-bn-${key}`, q.counts ? String(q.counts[key]) : '—');
  });

  S9.prtSetHtml('prt-count', S9.prtCountHtml(q));
  S9.prtSetHtml('prt-mini', S9.prtMiniHtml(q));
  S9.prtSetText('prt-mini-note', S9.prtMiniNoteHtml(q));
  S9.prtSetHtml('prt-sheet-body', S9.prtSheetHtml(q));
  S9.prtSetText('prt-proof-meta', S9.prtProofMetaHtml(q));
  S9.prtSetText('prt-sheetfoot', S9.prtSheetFootHtml(q));
  S9.prtSetHtml('prt-job-summary', S9.prtJobSummaryHtml(q));
  S9.prtSetHtml('prt-check-body', S9.prtCheckRowsHtml(q));
  S9.prtSetText('prt-ix-sheet', q.loading ? '读取中' : `${q.items.length} 题`);
  S9.prtSetText('prt-ix-key', S9.prtIndexKeyCount(q));
  S9.prtSetText('prt-ix-check', q.loading ? '读取中' : (q.items.length ? '5 项' : '空'));

  $$('#board [data-act="prt-print"]').forEach((el) => {
    const disabled = q.items.length === 0;
    el.disabled = disabled;
    el.setAttribute('aria-disabled', String(disabled));
  });

  $$('#board [data-prt-demo]').forEach((el) => {
    const on = el.dataset.prtDemo === st.demo;
    el.dataset.on = on ? '1' : '0';
    el.setAttribute('aria-checked', String(on));
  });
};

S9.prtJumpSection = (target) => {
  let box = document.getElementById(target);
  if (!box && target === 'prt-key') box = document.getElementById('prt-sheet');
  if (!box) return;
  clearTimeout(S9.__prtHit);
  $$('#board [data-hit="1"]').forEach((el) => delete el.dataset.hit);
  $$('#board .s9-prt-index-row').forEach((row) => {
    const on = row.dataset.target === target;
    row.dataset.on = on ? '1' : '0';
    if (on) row.setAttribute('aria-current', 'location');
    else row.removeAttribute('aria-current');
  });
  box.dataset.hit = '1';
  box.focus({ preventScroll: true });
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  S9.__prtHit = setTimeout(() => {
    if (box.isConnected) delete box.dataset.hit;
    $$('#board .s9-prt-index-row').forEach((row) => {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    });
  }, S9.motion.bubble);
};

S9.prtApplyDemo = (key) => {
  const st = S9.prtState;
  st.demo = key;
  if (key === 'empty-mistakes') {
    st.source = 'mistakes';
    st.bank = 'all';
    st.answers = 'end';
    st.explain = true;
  } else if (key === 'empty-bookmarks') {
    st.source = 'bookmarks';
    st.bank = 'all';
    st.answers = 'end';
    st.explain = true;
  } else if (key === 'inline') {
    st.source = 'mistakes';
    st.answers = 'inline';
    st.explain = true;
  } else if (key === 'hidden') {
    st.source = 'mistakes';
    st.answers = 'hidden';
    st.explain = true;
  } else if (key === 'no-explain') {
    st.source = 'mistakes';
    st.answers = 'end';
    st.explain = false;
  } else if (key === 'loading') {
    st.source = 'mistakes';
    st.answers = 'end';
    st.explain = true;
  } else {
    st.source = 'mistakes';
    st.bank = 'all';
    st.answers = 'end';
    st.explain = true;
  }
  S9.prtSync();
};

/* ---------- 页面板 ---------- */
S9.B.pg_print = () => {
  const st = S9.prtState;
  const q = S9.prtDerive();
  const contract = S9.routeDataContract('/print', 'toolTrain');
  const counts = q.counts || { mistakes: '—', bookmarks: '—', all: '—', A: '—', B: '—', C: '—' };
  const sourceCard = (key, label, desc) => `<button class="s9-prt-source" type="button" data-act="prt-source" data-prt-source="${key}" data-on="${st.source === key ? 1 : 0}" role="radio" aria-checked="${st.source === key}" aria-label="${label}">
    <span class="s9-prt-source-n s9-mono" id="prt-n-${key}">${counts[key]}</span>
    <b>${label}</b>
    <span class="s9-prt-source-desc">${desc}</span>
  </button>`;
  const bankChip = (key, label) => F.chip('', {
    sm: true,
    html: `${label} <span class="s9-chip-count" id="prt-bn-${key}">${counts[key]}</span>`,
    act: 'prt-bank',
    data: { prtBank: key },
    on: st.bank === key,
    extra: `role="radio" aria-checked="${st.bank === key}" aria-label="${label}" type="button"`,
  });
  const answerCard = (key, label, desc) => `<button class="s9-prt-answer" type="button" data-act="prt-answer" data-prt-answer="${key}" data-on="${st.answers === key ? 1 : 0}" role="radio" aria-checked="${st.answers === key}" aria-label="${label}">
    <span class="s9-prt-answer-diagram" data-kind="${key}" aria-hidden="true"><i></i><i></i><i></i><b></b></span>
    <span class="s9-prt-answer-text"><b>${label}</b><small>${desc}</small></span>
    <span class="s9-prt-answer-dot" aria-hidden="true"></span>
  </button>`;

  const head = `<div class="s9-prt-head">
    <div class="s9-prt-head-main">
      <span class="s9-prt-kicker s9-mono">TOOL / PRINT SHEET</span>
      <div class="s9-prt-title-row">
        <h2 class="s9-h s9-prt-title">打印版</h2>
        <span class="s9-prt-title-mod s9-mono">组卷 / PREPRESS</span>
        <span class="s9-prt-count s9-mono" id="prt-count" aria-live="polite">${S9.prtCountHtml(q)}</span>
      </div>
      <p class="s9-prt-sub">把错题或收藏排成一张 A4 卷面，选好答案位置就能直接打印。</p>
      <p class="s9-prt-lead">错题集按最近答错排序，收藏集按题号排序；题目尽量换成题库最新版本。打印用实际大小 100%。</p>
      <div class="s9-prt-head-tags">
        ${F.tag('LOCAL · mistake-book / bookmarks', { tone: 'blue' })}
        ${F.tag('A4 · 210 × 297', { tone: 'gold' })}
        ${F.tag('SIG · READ')}
      </div>
    </div>
    <div class="s9-prt-head-side">
      <div class="s9-prt-mini" id="prt-mini" aria-hidden="true">${S9.prtMiniHtml(q)}</div>
      <p class="s9-prt-mini-note" id="prt-mini-note">${S9.prtMiniNoteHtml(q)}</p>
    </div>
  </div>`;

  const index = `${F.panel('', '', `
    <span class="s9-prt-index-label">印前目录 / INDEX</span>
    <div class="s9-prt-index-list">
      ${[
        ['prt-job', '01', '出片单', '4 组控件'],
        ['prt-sheet', '02', '卷面校样', `<span id="prt-ix-sheet">${q.loading ? '读取中' : `${q.items.length} 题`}</span>`],
        ['prt-key', '03', '答案附页', `<span id="prt-ix-key">${S9.prtIndexKeyCount(q)}</span>`],
        ['prt-check', '04', '印前核对', `<span id="prt-ix-check">${q.loading ? '读取中' : (q.items.length ? '5 项' : '空')}</span>`],
        ['prt-after', '05', '页尾', '0 块'],
      ].map(([target, no, name, count]) => `<a class="s9-prt-index-row" href="#${target}" data-act="prt-jump-section" data-target="${target}" data-on="0">
        <span class="s9-prt-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-prt-index-name">${name}</span>
        <span class="s9-prt-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
  `, { className: 's9-prt-index', rawBody: true, attrs: `aria-label="打印版页内索引"`, tag: 'nav' })}`;

  const job = `${F.panel('', '', `
    <div class="s9-prt-job-body">
      <div class="s9-prt-field">
        <div class="s9-prt-field-head"><span class="s9-field-label" id="prt-source-label">内容来源</span><span class="s9-label">SOURCE</span></div>
        <div class="s9-prt-source-grid" role="radiogroup" aria-labelledby="prt-source-label">
          ${sourceCard('mistakes', '错题集', '最近答错在前')}
          ${sourceCard('bookmarks', '收藏集', '按题号排序')}
        </div>
      </div>
      <div class="s9-prt-field">
        <div class="s9-prt-field-head"><span class="s9-field-label" id="prt-bank-label">题库</span><span class="s9-label">BANK</span></div>
        <div class="s9-prt-bankchips" role="radiogroup" aria-labelledby="prt-bank-label">
          ${bankChip('all', '全部')}
          ${bankChip('A', 'A 类')}
          ${bankChip('B', 'B 类')}
          ${bankChip('C', 'C 类')}
        </div>
        <p class="s9-note">计数只取当前来源；题库为空时仍可切换，卷面给该来源的空态。</p>
      </div>
      <div class="s9-prt-field">
        <div class="s9-prt-field-head"><span class="s9-field-label" id="prt-answer-label">答案位置</span><span class="s9-label">ANSWER</span></div>
        <div class="s9-prt-answers" role="radiogroup" aria-labelledby="prt-answer-label">
          ${answerCard('end', '集中在末尾', '先做题，答案与解析在最后一页')}
          ${answerCard('inline', '随题显示', '每题下方标出正确选项')}
          ${answerCard('hidden', '不显示', '只出卷面，不印答案与解析')}
        </div>
      </div>
      <div class="s9-prt-field">
        <div class="s9-prt-field-head"><span class="s9-field-label">解析</span><span class="s9-label">EXPLAIN</span></div>
        ${F.choice('附解析', {
          state: st.explain ? 'on' : 'off',
          act: 'prt-explain',
          disabled: st.answers === 'hidden',
          extra: `id="prt-explain" aria-describedby="prt-explain-note"${st.answers === 'hidden' ? ' aria-disabled="true"' : ''}`,
        })}
        <p class="s9-note" id="prt-explain-note">${st.answers === 'hidden'
          ? '不显示答案时解析不可用；切回末尾或随题后可打开。'
          : '解析会印在每题下方（随题）或答案附页（末尾）。'}</p>
      </div>
      <div class="s9-prt-summary" id="prt-job-summary" aria-live="polite">${S9.prtJobSummaryHtml(q)}</div>
    </div>
  `, { className: 's9-prt-job', attrs: `id="prt-job" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('01 · 出片单 / JOB', '本机题库 + 集合') })}`;

  const proof = `${F.panel('', '', `
    <div class="s9-prt-proofbar">
      <span class="s9-label">屏幕校样</span>
      <span class="s9-prt-legend">
        <span data-k="no"><i aria-hidden="true">01</i>题号</span>
        <span data-k="right"><i aria-hidden="true"></i>正确项</span>
        <span data-k="explain"><i aria-hidden="true"></i>解析</span>
        <span data-k="break"><i aria-hidden="true"></i>换页</span>
      </span>
      <span class="s9-prt-papermeta s9-mono">A4 · 210 × 297 mm · 14 / 12 mm</span>
    </div>
    <div class="s9-prt-paperwrap">
      <div id="prt-sheet-body">${S9.prtSheetHtml(q)}</div>
    </div>
    <p class="s9-prt-sheetfoot" id="prt-sheetfoot">${S9.prtSheetFootHtml(q)}</p>
  `, { className: 's9-prt-proof', attrs: `id="prt-sheet" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('02 · 卷面校样 / PROOF', `<span id="prt-proof-meta">${S9.prtProofMetaHtml(q)}</span>`) })}`;

  const check = `${F.panel('', '', `
    <div class="s9-prt-check-body" id="prt-check-body">${S9.prtCheckRowsHtml(q)}</div>
    <div class="s9-prt-check-action">
      ${F.btn('打印 / 存为 PDF', { variant: 'accent', act: 'prt-print', noArrow: true, disabled: q.items.length === 0, extra: 'id="prt-print" aria-disabled="' + (q.items.length === 0) + '"' })}
      <p class="s9-note">浏览器打印对话框 · 实际大小 100% · 关闭页眉页脚</p>
    </div>
  `, { className: 's9-prt-check', attrs: `id="prt-check" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('04 · 印前核对 / CHECK', '5 项 · 1 动作') })}`;

  const after = `${F.panel('', '', `
    <div class="s9-prt-after-body">
      <div class="s9-prt-after-main">
        <span class="s9-prt-after-kicker s9-mono">END OF PAGE</span>
        <h3>卷面之后结束</h3>
        <p>本路由未登记自测题、相关主题与溯源；产品页在卷面与答案附页之后结束。</p>
      </div>
      <div class="s9-prt-after-tags">
        ${F.badge('自测 0 题', '')}
        ${F.badge('相关主题 0 条', '')}
        ${F.badge('溯源 0 行', '')}
      </div>
    </div>
  `, { className: 's9-prt-after', attrs: `id="prt-after" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('05 · 页尾 / AFTER', '路由外壳 · 0 块') })}`;

  const desk = `<div class="s9-prt-desk">
    <div class="s9-prt-rail">
      ${job}
      ${check}
    </div>
    ${proof}
  </div>`;

  const stateChips = [
    ['normal', '正常'],
    ['empty-mistakes', '错题为空'],
    ['empty-bookmarks', '收藏为空'],
    ['loading', '加载中'],
    ['inline', '答案随题'],
    ['hidden', '不显示答案'],
    ['no-explain', '关闭解析'],
  ].map(([key, label]) => F.chip(label, { sm: true, act: 'prt-demo', data: { prtDemo: key }, on: st.demo === key, extra: `type="button" role="radio" aria-checked="${st.demo === key}"` })).join('');

  const stateRows = [
    ['加载中', '卷面显示骨架与「加载题目...」；读数与计数保持 —；打印按钮禁用', '产品 items=None；控件仍可切换，返回后按新条件加载'],
    ['错题集为空', '纸头仍显示「错题集」与共 0 题；纸内给「错题集为空，先去练习积累一些题目吧。」', '句子逐字来自 radio.is-empty-practise-first；不补示例题'],
    ['收藏集为空', '同一空态，来源换「收藏集」；不把「错题集为空」的句子复用', '来源由 src 参数或 Chip 决定'],
    ['某题库为空', '来源非空但当前题库 0 题：纸头「X 类题库 · 共 0 题」，纸内仍给该来源的空态；来源卡计数不清零', '与「来源为空」分开；旧页同样按过滤后的列表判空'],
    ['答案在末尾', '题卡不带答案；末尾出现参考答案与 6 栏答案格；解析附在答案后，从新页开始', 'end 为默认；打印 break-before: page'],
    ['答案随题', '正确选项加下划线，题卡底部出现「答案：AC」；解析印在题下；不生成答案附页', 'inline；选项与解析均不断页'],
    ['不显示答案', '选项不加下划线，没有答案行与附页；「附解析」禁用但保留原勾选', 'hidden 时 explain 仍为 true，仅不渲染'],
    ['关闭解析', '末尾只有答案格，没有解析段落；随题模式也不印解析', 'explain=false；不改答案位置'],
    ['长题面 / 附图', '题干可占多行；附图最大 190px 高；题卡与解析避免跨页断开', 'A-462 是样本中带图的题'],
    ['打印', '屏幕工具栏与图例隐藏；纸面去阴影与边距；答案附页另起一页', 'A4 · @page margin 14 × 12 mm；实际大小 100%'],
    ['手机 360–480', '页头纵排、出片单与核对单列、纸内选项单列、答案格 3 栏；页面零横向溢出', '控件高度不变，只重排'],
  ];

  const layouts = [
    ['桌面', 'accent', '≥ 1081px', '300px 出片单 / 核对单 + 794px A4 纸同排；纸按 210mm 实际宽度，页边距 14 × 12 mm。'],
    ['中桌面', 'blue', '901–1080px', '两栏折成单列：01 → 02 → 04；纸仍保持 210mm 上限，不缩字硬塞。'],
    ['平板 / 窄屏', 'violet', '≤ 900 / 720px', '页头去掉微样张；纸内边距降到 22 / 20px，480 再降到 18 / 14px；题卡选项单列；答案格 3 栏。'],
    ['手机预览', 'gold', '360 / 390 / 480', '出片单、纸、核对单依次纵排；纸头姓名行换行；页面级零横向溢出。'],
  ];

  const states = `${F.panel('', '', `
    <div class="s9-prt-states-body">
      <div class="s9-prt-statebar">
        <span class="s9-label">状态演示</span>
        <div class="s9-prt-statechips" role="radiogroup" aria-label="状态演示（只改板内状态）">${stateChips}</div>
        <span class="s9-note">只改板内状态，不写存档</span>
      </div>
      <div class="s9-prt-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['状态', '呈现', '约束'], stateRows, { density: 'compact' })}
      </div>
      <div class="s9-prt-layouts">
        ${layouts.map(([name, tone, range, desc]) => `<div class="s9-prt-layout" data-tone="${tone}">
          <span class="s9-prt-layout-range s9-mono">${range}</span>
          <b>${name}</b>
          <p>${desc}</p>
        </div>`).join('')}
      </div>
      <div class="s9-prt-statefoot">
        ${['加载中', '错题为空', '收藏为空', '答案随题', '不显示答案', '关闭解析', '附图题', '打印断页', '360 窄屏'].map((x) => `<span class="s9-prt-statepill">${x}</span>`).join('')}
      </div>
    </div>
    <div class="s9-prt-states-foot">${F.note('没有错误态：题库读取失败按空集处理，错题 / 收藏都在本机；两处查询参数 src 与 bank 只读，刷新回到默认，不写 URL、不写存储。')}</div>
  `, { className: 's9-prt-states', rawBody: true, head: F.panelHead('版式与状态 / LAYOUT & STATES', '7 种演示 · 11 条状态') })}`;

  const contractRows = [
    [F.mono('页面元数据'), '/print · 打印版 / 训练 · 辅助 · PageSignature::Read', 'registry.rs · interaction.rs', F.badge('已登记', 'accent')],
    [F.mono('题源'), 'public/questions/{A,B,C}.json → data::load_bank(None, bank, false)；三库都读，用来换成最新题面', 'data.rs · print_sheet::load_items', F.badge('本地题库')],
    [F.mono('错题集'), 'mistake-book（localStorage）→ load_book().sorted()（最近答错在前）→ in_bank 过滤', 'study::load_book · mistake_book', F.badge('本地存档')],
    [F.mono('收藏集'), 'bookmarks（localStorage 的 ID 集合）→ 按题号前缀与数字排序；同一稳定 ID 去重', 'store::load_bookmarks', F.badge('本地存档')],
    [F.mono('刷新题面'), '有稳定 ID 时用题库最新版本；错题缺题时保留快照，收藏缺题时整条不出现', 'load_items stable_id', F.badge('保真')],
    [F.mono('来源参数'), 'src=bookmarks → 收藏集；缺省 / 其它 → 错题集；只读，不写 URL', 'use_query_map', F.badge('只读 URL')],
    [F.mono('题库参数'), 'bank=A/B/C → 单库；缺省 / 非法 → 全部；也读 URL，只用于首帧', 'Bank::from_param', F.badge('只读 URL')],
    [F.mono('答案位置'), 'end 默认 / inline / hidden；三档互斥，不落盘', 'AnswerMode', F.badge('3 档')],
    [F.mono('解析'), '默认开；hidden 时复选框 disabled，explain 仍为 true 但不渲染', 'answer-mode · explanation()', F.badge('联动')],
    [F.mono('题卡'), '序号 / 题干 / 多选 / 附图 / 4 选项 / J 码 / 答错次数 / 随题答案 / 解析', 'question_block.rs', F.badge('逐项')],
    [F.mono('答案附页'), '仅 end；参考答案按题序 6 栏；解析逐题成段；打印前 break-before: page', 'print_page.rs', F.badge('仅末尾')],
    [F.mono('打印'), 'window.print()；@page A4、margin 14mm 12mm；屏幕纸 210mm，print p-0', 'pixel/surfaces.css @media print', F.badge('用户动作')],
    [F.mono('空态'), '错题集 / 收藏集各一句，来源名进入句子；加载中不预填题数', 'radio.is-empty-practise-first', F.badge('2 句')],
    [F.mono('写入边界'), '不写 URL、不写业务存储；题库 JSON 由 data::load_bank 按需读取并缓存', '本页范围', F.badge('0 处写入')],
    [F.mono('页尾'), 'topic_quiz::TOPIC_TOPS · related::RELATED · ProvenanceNote 均未登记；0 块', '外壳注册表', F.badge('0 块')],
  ];

  const contractPanel = `${F.panel('', '', `
    <div class="s9-prt-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
    </div>
    ${F.note(contract.note)}
    ${F.note('板内 6 道题（A-1 / A-3 / A-462 / B-91 / C-31 / C-227）取自 public/questions，只作读法样本；答错次数、收藏成员与日期是板内演示，不是产品预置数据。')}
    ${F.note('产品只在用户点打印时调用 window.print()；不写 URL、不写业务存储、不发额外的业务请求（题库 JSON 按需读取并缓存）。页尾 0 块是未登记，不是空态错误。')}
  `, { className: 's9-prt-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const changed = [
    ['第一屏', '一条页头工具栏 + 一张纸：标题、Chip、下拉、复选、打印按钮挤在同一行，打印按钮折到标题下方', '页头身份 + 读数 + 微样张 → 印前目录 → 01 出片单 / 04 核对单 + 02 卷面同排'],
    ['参数分组', 'Chip 组没有可见组名；「答案」「附解析」只有小字标签', '4 个成组字段：内容来源 / 题库 / 答案位置 / 解析，各带计数与说明'],
    ['来源', '两个 Chip，读不出各有多少题、排序规则是什么', '两张来源卡带计数与排序说明；错题集只显示答错次数'],
    ['题库', '「全部 / A / B / C」四个 Chip 无计数', '四个 Chip 带当前来源的计数；空库仍可切换'],
    ['答案位置', '下拉框里三项，看不到选择后的卷面差异', '三张单选卡带小样图：末尾 / 随题 / 不显示；切换后纸面立即重排'],
    ['解析', '复选框紧挨答案下拉，禁用时没有解释', '独立成组；hidden 时禁用并保留原勾选，旁边写明「不可用」的原因'],
    ['卷面纸头', '标题、题库与日期、姓名 / 得分挤在同一行；390 下标题换行，姓名行被压窄', '纸头分三层：kicker / 标题与 meta / 姓名行；窄屏姓名行单独一行'],
    ['题卡', '序号在正文里、选项无字母槽、J 码与答错次数是一行灰字', '左侧题号沟槽；选项字母槽 + 2 栏；J 码 / 答错 / 答案分段；解析用左侧墨线'],
    ['答案附页', '5 栏答案键 + 长段解析；屏幕与打印栏数不同', '换页线与「打印时从此处换页」；6 栏答案键；解析逐题带序号；屏幕与打印同栏数'],
    ['空态', '纸内一句「{来源}为空…」，没有纸头 / 读数 / 打印状态', '保留纸头与共 0 题；空态用虚线框与 NO QUESTIONS；打印按钮禁用'],
    ['打印', '页头按钮直接调 window.print()，纸面规格与注意事项不可见', '04 印前核对列出内容 / 题库 / 答案 / 解析 / 纸张五项；按钮在核对之后'],
    ['手机', '390 下页头 142–186px，纸内边距 53px，选项单列后纸高 2262px', '页头纵排；出片单与核对单列；纸内边距 18 / 14px；答案键 3 栏；页面零横向溢出'],
    ['能力', '来源 / 题库 / 答案三档 / 解析 / 打印', '一条不多：不新增搜索、编辑、导出 PDF、自定义模板、第二种答案位置或第二条请求'],
  ];

  const changedPanel = `${F.panel('', '', `
    <div class="s9-prt-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changed.map(([k, o, n]) => [F.mono(k), o, n]), { density: 'compact' })}
    </div>
    ${F.note('逐项口径见 docs/design/modern/s9-print-page-redesign.md §1.2、§6；本页只改呈现，不改题库、错题本、收藏或打印调用。')}
  `, { className: 's9-prt-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 13 条') })}`;

  const family = `${F.panel('', '', `
    <div class="s9-prt-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头（身份 + 读数 + 微样张）→ 印前目录 → 01 出片单 + 02 卷面（同排）→ 03 答案附页 → 04 印前核对 → 05 页尾 → 状态 / 契约 / 改版 / 族级'],
        ['组件规范', 'F.frame · F.panel · F.panelHead · F.chip · F.choice · F.btn · F.tag · F.badge · F.mono · F.table · F.note · F.iconSvg'],
        ['差异清单', '本页 = 2 种来源 + 4 个题库 Chip + 3 档答案位置 + 解析联动 + A4 卷面 + 6 栏答案附页 + 打印；无搜索 / 编辑 / 导出 / 自定义模板。'],
        ['相邻页面', '/mistakes 与 /bookmarks 是来源；/practice 积累错题与收藏；/cheat-sheet 是手册打印；/qsl-labels 是标签拼版；/qsl-designer 是卡片印刷。'],
        ['覆盖路由', '/print · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-prt-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-PRINT', '训练 · 辅助 / 打印准备') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-prt-page">
    ${head}
    ${index}
    ${desk}
    ${after}
    ${states}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
