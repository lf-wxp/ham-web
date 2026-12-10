/* S9 CONSOLE · s9/src/pages/pg_daily_challenge.js · 每日挑战（/daily-challenge）
   功能基线：A/B/C 题库 · 10 题 / 10 分钟 · 同一天同一组题 · 交卷计入打卡 ·
   今日成绩 / 连续 / 最长 · 查看题目（逐题回顾 + 解析）· 再挑战。
   本板按「今日简报 → 答题控制台 → 结算 → 复盘」重画；不修改产品页面。
   题面来自 public/questions/A.json 的节选；连击、成绩与作答为板内示例。 */

S9.DAILY_QUESTIONS = [
  {
    j: 'LY0001', p: '1.1.1', cat: '法规与管理', type: '多选',
    q: '我国专门针对无线电管理的行政法规及其制定机构是：',
    o: [
      ['A', '《中华人民共和国无线电管理条例》'],
      ['B', '《中华人民共和国无线电管理办法》'],
      ['C', '国务院和中央军委'],
      ['D', '工业和信息化部'],
    ],
    a: ['A', 'C'],
    e: '本题是「文件 + 制定机构」双问组合题：A 是条例名称，C 是制定机构；B 名称不规范，D 是执行机构。',
  },
  {
    j: 'LY0004', p: '1.1.1', cat: '法规与管理', type: '单选',
    q: '我国依法负责对业余无线电台实施监督管理的机构是：',
    o: [
      ['A', '国家无线电管理机构和省、自治区、直辖市无线电管理机构'],
      ['B', '在国家或地方民政部门注册的业余无线电协会'],
      ['C', '国家体育管理机构和地方体育管理机构'],
      ['D', '国家和地方公安部门'],
    ],
    a: ['A'],
    e: '国家无线电管理机构和省级无线电管理机构负责监督管理；协会、体育、公安不承担该职责。',
  },
  {
    j: 'LK0007', p: '1.1.1', cat: '法规与管理', type: '单选',
    q: '我国对无线电管理术语“业余业务”“卫星业余业务”和“业余电台”做出具体定义的法规文件是：',
    o: [
      ['A', '《中华人民共和国无线电频率划分规定》'],
      ['B', '《中华人民共和国无线电管理条例》'],
      ['C', '《中华人民共和国电信条例》'],
      ['D', '《无线电台执照管理规定》'],
    ],
    a: ['A'],
    e: '这些术语由《中华人民共和国无线电频率划分规定》作出具体定义；其余文件不涉及权威定义。',
  },
  {
    j: 'LX', p: '1.1.1', cat: '法规与管理', type: '单选',
    q: '最新发布的《业余无线电台管理办法》自何时开始施行：',
    o: [
      ['A', '自 2024 年 3 月 1 日起施行'],
      ['B', '自 2024 年 12 月 1 日起施行'],
      ['C', '自 2025 年 3 月 1 日起施行'],
      ['D', '自 2025 年 12 月 1 日起施行'],
    ],
    a: ['A'],
    e: '最新修订的《业余无线电台管理办法》自 2024 年 3 月 1 日起施行，此前的旧办法同时废止。',
  },
  {
    j: 'LY0113', p: '1.1.2', cat: '频率划分', type: '单选',
    q: '将某个特定的频段列入频率划分表，规定该频段可在指定的条件下供一种或多种业务使用，这个过程称为：',
    o: [['A', '划分'], ['B', '分配'], ['C', '指配'], ['D', '授权']],
    a: ['A'],
    e: '把频段列入划分表、供某类业务在指定条件下使用，称为「划分」（allocation）。',
  },
  {
    j: 'LY0114', p: '1.1.2', cat: '频率划分', type: '单选',
    q: '将无线电频率或频道规定由一个或多个部门，在指定的区域内供地面或空间业务使用，这个过程称为：',
    o: [['A', '分配'], ['B', '划分'], ['C', '指配'], ['D', '授权']],
    a: ['A'],
    e: '把频率 / 频道规定给一个或多个部门在指定区域内使用，称为「分配」（allotment）。',
  },
  {
    j: 'LY0115', p: '1.1.2', cat: '频率划分', type: '单选',
    q: '将无线电频率或频道批准给无线电台在规定条件下使用，这个过程称为：',
    o: [['A', '指配'], ['B', '划分'], ['C', '分配'], ['D', '授权']],
    a: ['A'],
    e: '把具体频率或频道批准给某个电台在规定条件下使用，称为「指配」（assignment）。',
  },
  {
    j: 'LK0140', p: '1.1.2', cat: '频率划分', type: '单选',
    q: '在频率划分表中，一个频段被标明划分给多种业务时，这些业务被分为下述类别：',
    o: [
      ['A', '主要业务和次要业务'],
      ['B', '业余业务和非业余业务'],
      ['C', '民用业务和军用业务'],
      ['D', '安全业务和一般业务'],
    ],
    a: ['A'],
    e: '同一频段分给多种业务时，分为「主要业务」和「次要业务」；次要业务不得干扰主要业务。',
  },
  {
    j: 'LK0125', p: '1.1.2', cat: '频率划分', type: '单选',
    q: '辐射（radiation）是指任何源的能量流以无线电波的形式向外发出。正确的说法是：',
    o: [
      ['A', '闪电产生的电磁波干扰是一种辐射'],
      ['B', '沿电源线窜入接收机的差模干扰是一种辐射'],
      ['C', '射频电路中变压器内磁芯里的磁场是一种辐射'],
      ['D', '射频电路中电容器内极板间的电场是一种辐射'],
    ],
    a: ['A'],
    e: '闪电产生的电磁波以无线电波形式向外传播，属于辐射；B 是传导干扰，C / D 是被束缚的近场。',
  },
  {
    j: 'LK0177', p: '1.1.2', cat: '频率划分', type: '单选',
    q: '协调国际无线电管理的国际组织是：',
    o: [
      ['A', '国际电信联盟'],
      ['B', '国际业余无线电联盟'],
      ['C', '联合国大会'],
      ['D', '联合国科教文组织'],
    ],
    a: ['A'],
    e: '协调国际无线电管理的组织是 ITU（国际电信联盟）；IARU 是民间组织，联合国大会与教科文组织不承担该职能。',
  },
];

/* 答题中预览：3 题已答（第 1 题多选 A、C）；结算 / 复盘预览：7 对 1 错 2 未答。 */
S9.DAILY_RUNNING_ANSWERS = { 1: ['A', 'C'], 2: ['A'], 3: ['A'] };
S9.DAILY_SAMPLE_ANSWERS = {
  1: ['A', 'C'], 2: ['A'], 3: ['A'], 4: ['A'],
  5: ['A'], 6: ['A'], 7: ['A'], 8: ['B'],
};

S9.B.pg_daily_challenge = () => {
  const contract = S9.routeDataContract('/daily-challenge', 'examPractice');
  const s = S9.state;
  const qs = S9.DAILY_QUESTIONS;
  const phase = s.dailyPhase;
  const bank = s.dailyBank;
  const total = qs.length;
  const mmss = `${pad(Math.floor(s.dailySeconds / 60))}:${pad(s.dailySeconds % 60)}`;
  const sameSet = (a, b) => a.length === b.length && b.every((k) => a.includes(k));
  const answered = (n) => (s.dailyAnswers[n] || []).length > 0;
  const answeredCount = qs.filter((q, i) => answered(i + 1)).length;
  const verdictOf = (q, n) => {
    const sel = s.dailyAnswers[n] || [];
    if (!sel.length) return 'blank';
    return sameSet(sel, q.a) ? 'right' : 'wrong';
  };
  const score = qs.reduce((acc, q, i) => {
    const v = verdictOf(q, i + 1);
    acc[v] += 1;
    return acc;
  }, { right: 0, wrong: 0, blank: 0 });
  const percent = Math.round(score.right * 100 / total);
  const phaseLabel = { idle: '今日简报', running: '答题中', finished: '结算', reviewing: '复盘' };

  const bankChips = ['A', 'B', 'C'].map((b) => F.chip(`${b} 类`, {
    sm: true, act: 'daily-bank', data: { b }, on: bank === b,
  })).join('');

  const head = `
    <div class="s9-daily-head" ${S9.attrI(1)}>
      <div class="s9-daily-head-main">
        <div class="s9-label">PRACTICE / DAILY CHALLENGE</div>
        <h2 class="s9-h s9-daily-title">每日挑战</h2>
        <div class="s9-note s9-daily-sub">每天 10 题限时 10 分钟 · 同一天同一组题 · 交卷计入打卡</div>
        <div class="s9-daily-scope">
          ${F.label('题库')}
          ${bankChips}
          <span class="s9-daily-scope-note">切换题库会重新抽题，本轮作答不保留</span>
        </div>
      </div>
      <div class="s9-daily-head-side">
        ${F.tag('LOCAL SAVE')}
        ${F.tag('SIG · PRACTICE', { tone: 'blue' })}
        ${F.tag('12.10')}
      </div>
    </div>`;

  const rules = `
    <div class="s9-panel">
      ${F.panelHead('本轮规则 / RULES', '现有口径')}
      <div class="s9-panel-body s9-daily-rules">
        <div class="s9-daily-rule">${F.iconSvg('info', { className: 's9-ico-inline' })}<span>未答按答错计入</span></div>
        <div class="s9-daily-rule">${F.iconSvg('clock', { className: 's9-ico-inline' })}<span>交卷前不显示对错</span></div>
        <div class="s9-daily-rule">${F.iconSvg('arrow', { className: 's9-ico-inline' })}<span>到点自动交卷</span></div>
        <div class="s9-daily-rule">${F.iconSvg('check', { className: 's9-ico-inline' })}<span>成绩保存在本机</span></div>
        ${F.note('不新增历史 / 排行榜 / 暂停续答')}
      </div>
    </div>`;

  const brief = `
    <section class="s9-daily-brief" ${S9.attrI(2)}>
      <div class="s9-panel">
        ${F.panelHead('今日挑战 / TODAY\'S SET', `${bank} 类 · 10 题`)}
        <div class="s9-panel-body s9-daily-brief-body">
          <div class="s9-daily-brief-top">
            <span class="s9-label">12.10 · ${bank} 类</span>
            ${F.tag('今日未挑战')}
          </div>
          <div class="s9-daily-metrics">
            <div class="s9-daily-metric"><span class="s9-label">题量</span><b>10</b><span class="s9-label">题</span></div>
            <div class="s9-daily-metric"><span class="s9-label">限时</span><b>10:00</b><span class="s9-label">分钟</span></div>
          </div>
          <div class="s9-note">同一天同一组题 · 交卷后计入打卡</div>
          <div class="s9-daily-brief-cta">
            ${F.btn('开始挑战', { act: 'daily-start', variant: 'accent' })}
            ${F.note('示意样本 · 题目来自 A 类题库节选')}
          </div>
        </div>
      </div>
    </section>`;

  const record = `
    <aside class="s9-daily-rail">
      <div class="s9-panel">
        ${F.panelHead('今日战绩 / RECORD', 'LOCAL')}
        <div class="s9-panel-body s9-daily-record">
          <div class="s9-daily-record-row"><span class="s9-label">今日</span><b>—</b></div>
          <div class="s9-daily-record-row"><span class="s9-label">连续挑战</span><b>3 天</b></div>
          <div class="s9-daily-record-row"><span class="s9-label">最长</span><b>7 天</b></div>
          ${F.note('成绩保存在本机 · 连击为板内示意样本')}
        </div>
      </div>
      ${rules}
    </aside>`;

  const verdictStrip = (clickable) => `<div class="s9-daily-verdict-strip" aria-label="逐题结果">${
    qs.map((q, i) => {
      const n = i + 1;
      const v = verdictOf(q, n);
      const sym = v === 'right' ? '✓' : v === 'wrong' ? '✗' : '—';
      const label = `第 ${n} 题 · ${v === 'right' ? '答对' : v === 'wrong' ? '答错' : '未作答'}`;
      return clickable
        ? `<button type="button" class="s9-daily-vcell" data-act="daily-cell" data-n="${n}" data-state="${v}" aria-label="${label}">${sym}</button>`
        : `<span class="s9-daily-vcell" data-state="${v}" role="img" aria-label="${label}">${sym}</span>`;
    }).join('')
  }</div>`;

  const card = (q, i) => {
    const n = i + 1;
    const sel = s.dailyAnswers[n] || [];
    const multi = q.type === '多选';
    const review = phase === 'reviewing';
    const v = verdictOf(q, n);
    const state = review ? v : (sel.length ? 'done' : 'blank');
    const stateLabel = review
      ? v === 'right'
        ? `${F.iconSvg('check', { className: 's9-ico-inline' })} 答对`
        : v === 'wrong'
          ? `${F.iconSvg('close', { className: 's9-ico-inline' })} 答错`
          : '— 未作答'
      : sel.length ? '已答' : '未答';
    const opts = q.o.map(([k, text]) => {
      const chosen = sel.includes(k);
      const right = q.a.includes(k);
      let st = '';
      let mark = '';
      if (review) {
        if (right) st = 'right';
        else if (chosen) st = 'wrong';
        if (right) mark = `<span class="s9-daily-mark">${F.iconSvg('check', { className: 's9-ico-inline' })} 正确答案</span>`;
        else if (chosen) mark = `<span class="s9-daily-mark s9-daily-mark--wrong">${F.iconSvg('close', { className: 's9-ico-inline' })} 我的选择</span>`;
      } else if (chosen) {
        st = 'on';
      }
      const box = multi
        ? `<span class="s9-daily-box" data-on="${chosen ? 1 : 0}" aria-hidden="true"></span>`
        : '';
      const act = review ? '' : ' data-act="daily-choice"';
      return `<button type="button" class="s9-option"${act} data-q="${n}" data-k="${k}" data-multi="${multi ? 1 : 0}" data-state="${st}" aria-pressed="${chosen}"${review ? ' disabled aria-disabled="true"' : ''}>
        ${box}<span class="s9-option-key">${k}</span><span>${text}</span>${mark}
      </button>`;
    }).join('');
    return `<article class="s9-panel s9-daily-q" id="daily-q-${n}" data-answered="${sel.length ? 1 : 0}" data-verdict="${review ? v : ''}" ${S9.attrI(3 + i)}>
      <div class="s9-daily-q-head">
        <div class="s9-daily-q-lead">
          <span class="s9-mono">Q ${pad(n)} / ${pad(total)}</span>
          <span class="s9-daily-q-cat">${q.p} ${q.cat}</span>
        </div>
        <div class="s9-daily-q-meta">
          ${F.tag(`${bank} 类 · ${multi ? '多选' : '单选'}`)}
          <span class="s9-daily-q-state" data-state="${state}">${stateLabel}</span>
        </div>
      </div>
      <div class="s9-daily-q-body">
        <p class="s9-question">${q.q}</p>
        <div class="s9-daily-opts">${opts}</div>
        ${review ? `<div class="s9-daily-explain">
          <button type="button" class="s9-daily-explain-btn" data-act="daily-explain" data-q="${n}" aria-expanded="${s.dailyOpenExplain[n] ? 'true' : 'false'}" aria-controls="daily-explain-${n}">
            ${F.iconSvg('chevronRight', { className: 's9-ico-inline' })} 答案解析
          </button>
          <div class="s9-daily-explain-body" id="daily-explain-${n}" ${s.dailyOpenExplain[n] ? '' : 'hidden'}>${q.e}</div>
        </div>` : ''}
      </div>
    </article>`;
  };

  const sheet = `
    <div class="s9-panel s9-daily-sheet" ${S9.attrI(4)}>
      ${F.panelHead('答题卡 / SHEET', `${total} 题`)}
      <div class="s9-panel-body s9-daily-sheet-body">
        <div class="s9-daily-sheet-grid" role="group" aria-label="答题卡">
          ${qs.map((q, i) => {
            const n = i + 1;
            const st = answered(n) ? 'done' : 'blank';
            return `<button type="button" class="s9-daily-cell" data-act="daily-cell" data-n="${n}" data-state="${st}" aria-label="第 ${n} 题 · ${answered(n) ? '已答' : '未答'}">${pad(n)}</button>`;
          }).join('')}
        </div>
        <div class="s9-daily-legend">
          <span><i data-state="done"></i> 已答</span>
          <span><i></i> 未答</span>
        </div>
        <div class="s9-note">点题号跳到该题 · 未答按答错计入</div>
      </div>
    </div>`;

  const session = `
    <div class="s9-panel s9-daily-session" data-daily-danger="${s.dailySeconds <= 60 ? 1 : 0}" ${S9.attrI(2)}>
      <div class="s9-daily-session-main">
        <span class="s9-label">剩余时间</span>
        ${F.seven(mmss, { valueAttrs: 'data-daily-timer' })}
      </div>
      <div class="s9-daily-session-progress">
        <span class="s9-label">已答</span>
        <b class="s9-daily-count">${answeredCount} / ${total}</b>
        <span class="s9-daily-meter" aria-hidden="true">${qs.map((q, i) => `<i data-state="${answered(i + 1) ? 'done' : ''}"></i>`).join('')}</span>
      </div>
      ${F.tag(`${bank} 类`)}
      ${F.btn('交卷', { act: 'daily-submit', variant: 'accent' })}
      <span class="s9-daily-warning" data-daily-warning ${s.dailySeconds <= 60 ? '' : 'hidden'}>${s.dailySeconds <= 60 ? `只剩 ${mmss}，到点将自动交卷` : ''}</span>
    </div>`;

  const running = `
    ${session}
    <div class="s9-daily-grid s9-daily-grid--running">
      <div class="s9-daily-stream">${qs.map(card).join('')}</div>
      <aside class="s9-daily-rail">
        ${sheet}
      </aside>
    </div>`;

  const checkin = `
    <div class="s9-panel">
      ${F.panelHead('今日打卡 / CHECK-IN', 'LOCAL')}
      <div class="s9-panel-body s9-daily-checkin">
        <div class="s9-daily-checkin-line">今日已完成：答对 <b>${score.right}</b> / ${total}（<b>${percent}%</b>）</div>
        <div class="s9-daily-checkin-row"><span class="s9-label">连续挑战</span><b>3 天</b></div>
        <div class="s9-daily-checkin-row"><span class="s9-label">最长</span><b>7 天</b></div>
        ${F.note('成绩保存在本机 · 连击为板内示意样本')}
      </div>
    </div>`;

  const report = `
    <div class="s9-daily-report" ${S9.attrI(2)}>
      <section class="s9-panel">
        ${F.panelHead('结算 / REPORT', `${bank} 类 · 12.10`)}
        <div class="s9-panel-body s9-daily-report-body">
          <div class="s9-label">CHALLENGE COMPLETE</div>
          <div class="s9-daily-score">${score.right} <small>/ ${total}</small><em>${percent}%</em></div>
          <div class="s9-daily-breakdown">
            <span>答对 <b>${score.right}</b></span>
            <span>答错 <b>${score.wrong}</b></span>
            <span>未答 <b>${score.blank}</b></span>
          </div>
          ${verdictStrip(false)}
          <div class="s9-daily-actions">
            ${F.btn('查看题目', { act: 'daily-view', variant: 'accent' })}
            ${F.btn('再挑战一次', { act: 'daily-retry', variant: 'outline', noArrow: true })}
          </div>
          ${F.note('示意样本 · 逐题对错由作答与正确答案派生；真实页面只在本次会话可见。')}
        </div>
      </section>
      <aside class="s9-daily-rail">
        ${checkin}
      </aside>
    </div>`;

  const review = `
    <div class="s9-panel s9-daily-review-head" ${S9.attrI(2)}>
      <div class="s9-daily-review-title">
        <div class="s9-label">REVIEW / 复盘</div>
        <div class="s9-daily-review-score">今日已完成：答对 ${score.right} / ${total}（${percent}%）</div>
      </div>
      ${verdictStrip(true)}
      ${F.btn('再挑战一次', { act: 'daily-retry', variant: 'accent' })}
      <div class="s9-daily-review-note">逐题回顾 · 正确答案与解析 · 只读</div>
    </div>
    <div class="s9-daily-review-list">${qs.map(card).join('')}</div>
    ${F.note('示意样本 · 解析来自题目节选，已截断；真实页面展示完整解析。')}`;

  const states = `
    <div class="s9-panel s9-daily-states" ${S9.attrI(10)}>
      ${F.panelHead('板内预览 / PREVIEW', 'idle · running · finished · reviewing')}
      <div class="s9-panel-body s9-daily-state-body">
        <div class="s9-daily-state-row">
          ${Object.entries(phaseLabel).map(([id, label]) => F.chip(label, {
            sm: true, act: 'daily-phase', data: { phase: id }, on: phase === id,
          })).join('')}
        </div>
        ${F.note('切换只改设计板预览；真实页面按会话进度进入对应状态。答题中预览带 3 / 10 示例作答，结算与复盘带 7 / 10 示例。')}
      </div>
    </div>`;

  const contractPanel = `
    <div class="s9-panel s9-daily-contract" ${S9.attrI(11)}>
      ${F.panelHead('数据契约 / DATA CONTRACT', contract.availability)}
      <div class="s9-panel-body s9-daily-contract-body">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.map((r) => [
          F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
        ]), { density: 'compact' })}
        ${F.note(contract.note)}
        ${F.note('示意样本 · 非业务读数；题面来自 A 类题库节选，成绩 / 连击 / 作答为板内示例。')}
      </div>
    </div>`;

  let body = '';
  if (phase === 'idle') {
    body = `<div class="s9-daily-grid">${brief}${record}</div>`;
  } else if (phase === 'running') {
    body = running;
  } else if (phase === 'finished') {
    body = report;
  } else {
    body = review;
  }

  return `
  ${F.frame('练题')}
  <div class="s9-page s9-daily">
    ${head}
    ${body}
    ${states}
    ${contractPanel}
  </div>`;
};
