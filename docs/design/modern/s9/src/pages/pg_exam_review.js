/* S9 CONSOLE · s9/src/pages/pg_exam_review.js · 考后复盘（/exam-review）
   数据源：exam:last-review（最近一次复盘快照）+ public/questions（解析索引）+ bookmarks。
   本板按「成绩判读 → 分类诊断 / 逐题判读」重画；示意样本，真实 40/60/90 题由快照派生。
   逐题 10 题 / 页分页（只切连续区间，不筛选、不排序）；收藏与解析展开是现有操作。 */

S9.B.pg_exam_review = () => {
  const contract = S9.routeDataContract('/exam-review', 'examMock');

  const opt = (k, t) => ({ k, t });
  const items = [
    {
      code: 'LK1001', cat: '1.1.1',
      q: '我国业余无线电台的设置、使用由下列哪个部门实施监督管理？',
      options: [opt('A', '无线电管理机构'), opt('B', '公安部门'), opt('C', '市场监管部门'), opt('D', '环境保护部门')],
      answer: ['A'], given: ['A'],
      exp: '《业余无线电台管理办法》规定，无线电管理机构负责业余无线电台的设置、使用管理。',
    },
    {
      code: 'LK1008', cat: '1.1.1', bm: true,
      q: '业余无线电台的发射频率应当符合：',
      options: [opt('A', '个人使用习惯'), opt('B', '国家无线电频率划分规定'), opt('C', '邻台之间的约定'), opt('D', '设备出厂默认设置')],
      answer: ['B'], given: ['B'],
      exp: '发射频率必须符合国家无线电频率划分规定，不能按个人习惯或邻台约定随意使用。',
    },
    {
      code: 'LK1012', cat: '1.1.1',
      q: '操作业余无线电台时，下列做法正确的是：',
      options: [opt('A', '随意更改呼号'), opt('B', '在禁用水域发射'), opt('C', '使用核准设备并遵守操作规范'), opt('D', '长时间占用应急频率')],
      answer: ['C'], given: ['A'],
      exp: '应使用经核准的设备并遵守操作规范；随意改呼号、在禁用水域发射、长时间占用应急频率都不符合规定。',
    },
    {
      code: 'LE0203', cat: '2.2.2',
      q: '无线电波在真空中的传播速度约为：',
      options: [opt('A', '3×10^8 m/s'), opt('B', '3×10^5 m/s'), opt('C', '340 m/s'), opt('D', '1.5×10^8 m/s')],
      answer: ['A'], given: ['A'],
      exp: '无线电波在真空中的传播速度约为 3×10^8 m/s，与光速相同。',
    },
    {
      code: 'LE0207', cat: '2.2.2',
      q: '短波远距离通信主要依靠下列哪一层的反射？',
      options: [opt('A', '对流层'), opt('B', '电离层'), opt('C', '平流层'), opt('D', '地面')],
      answer: ['B'], given: ['B'],
      exp: '短波主要依靠电离层反射实现远距离传播；对流层、平流层不是短波远距离通信的主要反射层。',
    },
    {
      code: 'LE0211', cat: '2.2.2', open: true,
      q: '下列属于短波传播特点的是（多选）：',
      options: [opt('A', '可经电离层反射'), opt('B', '只能直线传播'), opt('C', '受太阳活动影响'), opt('D', '不受天气影响')],
      answer: ['A', 'C'], given: ['A'],
      exp: '短波可经电离层反射，并受太阳活动影响；它并非只能直线传播，也不能说完全不受天气影响。可见《业余无线电台管理办法》第三十七条关于频率使用条件的规定。',
    },
    {
      code: 'LH0301', cat: '3.1.1',
      q: '天线驻波比（SWR）为 1.0 时表示：',
      options: [opt('A', '全部反射'), opt('B', '馈线断开'), opt('C', '阻抗不匹配'), opt('D', '完全匹配')],
      answer: ['D'], given: ['D'],
      exp: 'SWR 为 1.0 表示馈线与天线完全匹配，没有反射波。',
    },
    {
      code: 'LH0306', cat: '3.1.1',
      q: '半波偶极天线的总长度约为：',
      options: [opt('A', '半个波长'), opt('B', '一个波长'), opt('C', '四分之一波长'), opt('D', '两个波长')],
      answer: ['A'], given: ['A'],
      exp: '半波偶极天线的总长度约为半个波长，单臂约为四分之一波长。',
    },
    {
      code: 'LH0410', cat: '4.2.1',
      q: '同轴电缆的特性阻抗常见值为：',
      options: [opt('A', '300 Ω'), opt('B', '50 Ω'), opt('C', '600 Ω'), opt('D', '1000 Ω')],
      answer: ['B'], given: ['B'],
      exp: '同轴电缆常见特性阻抗为 50 Ω（也有 75 Ω 规格，业余射频设备常用 50 Ω）。',
    },
    {
      code: 'LH0415', cat: '4.2.1', bm: true,
      q: '减少馈线损耗的有效方法是：',
      options: [opt('A', '加长馈线'), opt('B', '使用更细的电缆'), opt('C', '缩短馈线并使用低损耗电缆'), opt('D', '增加接头数量')],
      answer: ['C'], given: ['D'],
      exp: '缩短馈线并使用低损耗电缆可以减少损耗；加长馈线、使用更细电缆、增加接头都会增大损耗。',
    },
    {
      code: 'LK1102', cat: '5.1.1',
      q: '在紧急通信中，优先传递的信息是：',
      options: [opt('A', '生命安全相关信息'), opt('B', '个人问候'), opt('C', '设备型号'), opt('D', '天气闲聊')],
      answer: ['A'], given: ['A'],
      exp: '紧急通信优先传递与生命安全直接相关的信息，避免占用应急频率闲聊。',
    },
    {
      code: 'LK1109', cat: '5.1.1',
      q: '业余电台在遇到有害干扰时，首先应当：',
      options: [opt('A', '加大功率压制干扰'), opt('B', '记录干扰情况并按规定报告'), opt('C', '改变呼号继续通信'), opt('D', '停止所有通信')],
      answer: ['B'], given: [],
      exp: '',
    },
  ];

  // 与产品同一计分口径：非空且与标准答案集合一致才算答对；空答单独成态。
  const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const stateOf = (it) => it.given.length === 0 ? 'blank' : sameSet(it.given, it.answer) ? 'correct' : 'wrong';
  items.forEach((it) => { it.state = stateOf(it); });

  const total = items.length;
  const correct = items.filter((it) => it.state === 'correct').length;
  const answered = items.filter((it) => it.state !== 'blank').length;
  const wrong = items.filter((it) => it.state === 'wrong').length;
  const blank = items.filter((it) => it.state === 'blank').length;
  const unscored = total - correct;
  const accuracy = Math.round(correct * 100 / total);
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const cats = [...items.reduce((map, it) => {
    const c = map.get(it.cat) || { code: it.cat, total: 0, correct: 0 };
    c.total += 1;
    if (it.state === 'correct') c.correct += 1;
    map.set(it.cat, c);
    return map;
  }, new Map()).values()].sort((a, b) =>
    (b.total - b.correct) - (a.total - a.correct)
    || b.total - a.total
    || a.code.localeCompare(b.code));

  const statusTag = (state) => state === 'correct'
    ? F.tag('正确', { tone: 'green' })
    : state === 'wrong'
      ? F.tag('错误', { tone: 'red' })
      : F.tag('未作答', { tone: 'gold' });

  const optState = (it, key) => {
    const isAnswer = it.answer.includes(key);
    const isGiven = it.given.includes(key);
    if (isAnswer) return { state: 'correct', picked: isGiven && it.state !== 'correct' };
    return { state: isGiven ? 'wrong' : 'plain', picked: isGiven };
  };

  const inlineOpts = (it) => `<div class="s9-review-opts-inline">${it.options.map((o) => {
    const st = optState(it, o.k);
    return `<span class="s9-review-opt-inline" data-state="${st.state}"${st.picked ? ' data-picked="1"' : ''}><b>${o.k}.</b> ${o.t}${st.state === 'correct' ? F.icon('check') : ''}</span>`;
  }).join('<span class="s9-review-opt-sep" aria-hidden="true">·</span>')}</div>`;

  const cardOpts = (it) => `<ul class="s9-review-options">${it.options.map((o) => {
    const st = optState(it, o.k);
    const picked = st.state === 'wrong' || (st.state === 'correct' && st.picked);
    const mark = st.state === 'correct' ? F.icon('check') : st.state === 'wrong' ? F.icon('close') : '';
    return `<li class="s9-review-opt" data-state="${st.state}"${st.picked ? ' data-picked="1"' : ''}>
      <span class="s9-review-opt-key">${o.k}</span>
      <span class="s9-review-opt-text">${o.t}</span>
      ${picked ? '<span class="s9-review-opt-pick">你的选择</span>' : ''}
      <span class="s9-review-opt-mark">${mark}</span>
    </li>`;
  }).join('')}</ul>`;

  const row = (it, i) => {
    const n = i + 1;
    const page = Math.floor(i / pageSize) + 1;
    const compact = it.state === 'correct';
    const givenClass = it.state === 'blank' ? 's9-review-ans-blank' : it.state === 'correct' ? 's9-review-ans-ok' : 's9-review-ans-bad';
    const givenText = it.given.length ? it.given.join('、') : '—';
    const panelId = `review-exp-${n}`;
    const open = it.open === true;
    // 无障碍名跟着可见文字走（「收藏 / 已收藏」都含在名字里）；`data-n` 供动作切换时改写。
    const bmLabel = it.bm === true ? `已收藏第 ${n} 题` : `收藏第 ${n} 题`;
    return `<li class="s9-review-q" data-state="${it.state}" data-page="${page}" id="review-q-${n}"${page === 1 ? '' : ' hidden'}>
      <div class="s9-review-q-head">
        <span class="s9-review-q-index" aria-hidden="true">${pad(n)}</span>
        <span class="s9-sr-only">第 ${n} 题</span>
        ${statusTag(it.state)}
        ${F.mono(it.code)}
        <span class="s9-review-q-dot" aria-hidden="true">·</span>
        ${F.mono(it.cat)}
        ${F.chip('', {
          act: 'review-bookmark',
          on: it.bm === true,
          html: `${F.icon('bookmark')}<span class="s9-review-bm-off">收藏</span><span class="s9-review-bm-on">已收藏</span>`,
          extra: `data-n="${n}" aria-pressed="${it.bm === true}" aria-label="${bmLabel}"`,
        })}
      </div>
      <p class="s9-review-q-stem">${it.q}</p>
      ${compact ? inlineOpts(it) : cardOpts(it)}
      <div class="s9-review-q-answer">
        <span class="s9-review-ans-label">正确答案</span>
        <b class="s9-review-ans-ok">${it.answer.join('、')}</b>
        <span class="s9-review-ans-label">你的作答</span>
        <b class="${givenClass}">${givenText}</b>
        <span class="s9-review-q-actions">
          ${it.exp
            ? `${F.btn(`答案解析${F.icon('chevron')}`, {
              act: 'review-expand',
              variant: 'ghost',
              small: true,
              extra: `aria-expanded="${open}" aria-controls="${panelId}"`,
            })}
              ${F.btn(F.icon('volume'), {
                act: 'review-speak',
                variant: 'ghost',
                icon: true,
                small: true,
                extra: 'aria-label="朗读解析" type="button"',
              })}`
            : `<span class="s9-review-noexp">${F.icon('book')}此题暂无解析 <a class="s9-review-exp-link" href="https://github.com/lf-wxp/ham-web" target="_blank" rel="noopener noreferrer">欢迎补充</a></span>`}
        </span>
      </div>
      ${it.exp
        ? `<div class="s9-review-exp" id="${panelId}" data-open="${open ? 1 : 0}">
            <div><div class="s9-review-exp-body">${it.exp.replace(
              '《业余无线电台管理办法》第三十七条',
              '<a class="s9-review-exp-link" href="#/pg_radio_law">《业余无线电台管理办法》第三十七条</a>',
            )}</div></div>
          </div>`
        : ''}
    </li>`;
  };

  const catRow = (c) => {
    const miss = c.total - c.correct;
    const pct = Math.round(c.correct * 100 / c.total);
    return `<li class="s9-review-cat">
      ${F.mono(c.code)}
      <span class="s9-review-cat-track" aria-hidden="true"><i class="s9-review-cat-ok" style="width:${pct}%"></i><i class="s9-review-cat-no" style="width:${100 - pct}%"></i></span>
      <span class="s9-review-cat-text">对 ${c.correct} / ${c.total} · 错 ${miss}</span>
    </li>`;
  };

  const catChip = (c) => {
    const miss = c.total - c.correct;
    return F.chip(`${c.code} · 错 ${miss}`, {
      tag: 'span',
      sm: true,
      dot: true,
      extra: `role="listitem" style="color:${miss > 0 ? 'var(--red)' : 'var(--green)'}"`,
    });
  };

  const pager = (cur, label) => `<div class="s9-pager s9-review-pager" role="navigation" aria-label="${label}">
    ${F.pagerBtn(F.icon('chevronLeft'), { act: 'review-page', disabled: cur === 1, extra: 'data-dir="prev" aria-label="上一页"' })}
    <span class="s9-review-page-now">第 <b>${cur}</b> / ${pages} 页</span>
    <span class="s9-review-page-nums">${Array.from({ length: pages }, (_, i) => {
      const p = i + 1;
      return F.pagerBtn(String(p), {
        act: 'review-page',
        on: p === cur,
        extra: `data-page="${p}" aria-label="第 ${p} 页"${p === cur ? ' aria-current="page"' : ''}`,
      });
    }).join('')}</span>
    ${F.pagerBtn(F.icon('chevronRight'), { act: 'review-page', disabled: cur === pages, extra: 'data-dir="next" aria-label="下一页"' })}
  </div>`;

  const tape = items.map((it) => `<i class="s9-review-tape-cell" data-state="${it.state}" aria-hidden="true"></i>`).join('');
  // 列数上限按断点取设计板的三档（45 / 30 / 18）；样本不足上限时按题数排满一行。
  const tapeStyle = `--cols-lg:${Math.min(total, 45)};--cols-md:${Math.min(total, 30)};--cols-sm:${Math.min(total, 18)}`;

  return `
  ${F.frame()}
  <div class="s9-page">
    <div class="s9-review-head" ${S9.attrI(1)}>
      <div class="s9-review-head-main">
        <div class="s9-label">EXAM / DEBRIEF</div>
        <h2 class="s9-h s9-review-title">考后复盘</h2>
        <div class="s9-note s9-review-sub">逐题对错、正确答案与解析</div>
        <div class="s9-note s9-review-scope">只保留最近一次考试；新一次交卷会覆盖这份快照。</div>
      </div>
      <div class="s9-review-head-side">
        ${F.tag('题库 A')}
        ${F.tag('LOCAL SAVE')}
      </div>
    </div>

    ${F.panel('成绩判读 / SCORECARD', 'LOCAL SAVE', `
      <div class="s9-review-score">
        <div class="s9-review-score-main">
          <span class="s9-label">正确率 / ACCURACY</span>
          <div class="s9-review-score-value">${accuracy}<span>%</span></div>
          <div class="s9-review-score-sub">答对 <b>${correct}</b> / ${total}</div>
        </div>
        <div class="s9-review-score-side">
          <div class="s9-review-readouts">
            ${F.readout('已答', String(answered), `/ ${total}`, { size: 22 })}
            ${F.readout('未得分', String(unscored), '', { size: 22 })}
            ${F.readout('未作答', String(blank), '', { size: 22 })}
          </div>
          <div class="s9-review-meta">交卷于 2023-11-15</div>
          <div class="s9-review-note">未得分含未作答；空答按未得分计。</div>
        </div>
      </div>
      <div class="s9-review-tape-wrap">
        <div class="s9-review-tape" style="${tapeStyle}" role="img" aria-label="全卷 ${total} 题：答对 ${correct}，答错 ${wrong}，未作答 ${blank}；按题序排列。">${tape}</div>
        <div class="s9-review-legend">
          <span><i class="s9-review-dot" data-state="correct" aria-hidden="true"></i>答对 ${correct}</span>
          <span><i class="s9-review-dot" data-state="wrong" aria-hidden="true"></i>答错 ${wrong}</span>
          <span><i class="s9-review-dot" data-state="blank" aria-hidden="true"></i>未作答 ${blank}</span>
        </div>
      </div>
      <div class="s9-review-score-cats">
        <span class="s9-label">分类诊断 / BY CATEGORY</span>
        <ham-scroll-region class="s9-review-score-scroll" data-scroll-label="分类诊断">
          <div class="s9-review-score-chips" role="list" aria-label="分类诊断">${cats.map(catChip).join('')}</div>
        </ham-scroll-region>
      </div>
      <div class="s9-review-sample">${F.note('示意样本 · 非业务读数；真实 A / B / C 卷为 40 / 60 / 90 题，读数由 exam:last-review 派生。')}</div>
    `, { attrs: S9.attrI(2) })}

    <div class="s9-review-deck" ${S9.attrI(3)}>
      <div class="s9-review-rail">
        ${F.panel('分类诊断 / BY CATEGORY', `${cats.length} 个分类`, `
          <ul class="s9-review-cats">${cats.map(catRow).join('')}</ul>
          ${F.note('按错题数从多到少排列；「错」含未作答。分类是只读，不做筛选。')}
        `, { attrs: S9.attrI(4) })}
      </div>

      <div class="s9-review-questions" ${S9.attrI(5)}>
        ${F.panel('逐题判读 / QUESTIONS', `共 ${total} 题 · ${pageSize} 题 / 页`, `
          <div class="s9-review-listbar">
            <span class="s9-review-range" role="status">第 1–${Math.min(pageSize, total)} / 共 ${total} 题</span>
            ${pager(1, '逐题判读分页（顶部）')}
          </div>
          <ol class="s9-review-list" data-page="1" data-size="${pageSize}" data-total="${total}" data-pages="${pages}">${items.map(row).join('')}</ol>
          <div class="s9-review-list-foot">
            ${pager(1, '逐题判读分页（底部）')}
            ${F.note('第 06 题（第 1 页）展示解析展开态；其余默认收起。题序与快照一致，分页只是切片，不筛选、不排序。')}
          </div>
        `, { flush: true, bodyClassName: 's9-stack' })}
      </div>
    </div>

    ${F.panel('状态矩阵 / STATES', '空态 · 损坏快照 · 全部答对', `
      <div class="s9-review-states">
        <div class="s9-review-state">
          ${F.tag('NO SESSION')}
          <h3>还没有可复盘的考试记录。</h3>
          <div class="s9-review-note">交卷后才会生成最近一次的逐题复盘；只保留最近一次。</div>
          ${F.btn('去做一套模拟考试', { act: 'go', board: 'exam', variant: 'accent', small: true })}
        </div>
        <div class="s9-review-state">
          ${F.tag('EMPTY SNAPSHOT', { tone: 'gold' })}
          <h3>这份复盘快照没有题目。</h3>
          <div class="s9-review-note">异常 / 损坏快照不画 0 / 0；重新考一次会覆盖这份快照。</div>
          ${F.btn('去做一套模拟考试', { act: 'go', board: 'exam', variant: 'outline', small: true })}
        </div>
        <div class="s9-review-state">
          ${F.tag('ALL CLEAR', { tone: 'green' })}
          <h3>全部答对</h3>
          <div class="s9-review-note">判读带全绿；不显示及格线或「满分」等快照里没有的评价。</div>
          <div class="s9-review-state-tape" aria-hidden="true">${Array.from({ length: 12 }, () => '<i class="s9-review-tape-cell" data-state="correct"></i>').join('')}</div>
        </div>
      </div>
      ${F.note('状态矩阵是设计板示意；真实页面按「无快照 / 快照无题 / 全部答对」进入对应状态。')}
    `, { attrs: S9.attrI(6) })}

    ${F.panel('数据契约 / DATA CONTRACT', contract.availability, `
      <div class="s9-review-contract">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.map((r) => [
          F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
        ]), { density: 'compact' })}
      </div>
      ${F.note(contract.note)}
      ${F.note('示意样本 · 非业务读数；真实读数由 exam:last-review 派生，不读 exam-history。')}
    `, { attrs: S9.attrI(7) })}

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [
          ['共享骨架', '题卡 / 交卷 / 结算 → 复盘判读；两页都以题库与本地快照为数据源。'],
          ['组件规范', 'F.readout · F.tag · F.panel · F.table · F.btn · ExplanationCard。'],
          ['差异清单', '/exam 负责作答、计时、交卷；/exam-review 只读最近一次快照，不重练、不改答案；逐题 10 题 / 页分页只切题序，不筛选、不排序。'],
          ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(8)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-EX', '模拟考族 · 2 条') })}
  </div>`;
};
