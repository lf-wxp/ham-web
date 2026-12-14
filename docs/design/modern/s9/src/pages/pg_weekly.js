/* S9 CONSOLE · s9/src/pages/pg_weekly.js · 学习周报（/weekly）页面级板
   数据源：study-daily（14 天趋势 / 7 天读数）+ study-stats（最薄弱分类）+
   mistake-book（当前错题）+ exam-history（最近 5 次常规卷）。
   版面：页头 → 7 天读数带 → 14 天趋势 / 最薄弱分类 → 模拟考 / 分享 → 数据契约。
   板内数字为结构示意（合成数据），不是业务读数；真实口径见 s9-weekly-page-redesign.md。 */

S9.B.pg_weekly = () => {
  const contract = S9.routeDataContract('/weekly', 'examData');

  // 14 天示意：前 7 天 20 题，近 7 天 42 题；近 7 天新题 18、复习 24；连续打卡 6 天。
  const days = ['02-25', '02-26', '02-27', '02-28', '03-01', '03-02', '03-03', '03-04', '03-05', '03-06', '03-07', '03-08', '03-09', '03-10'];
  const answered = [2, 0, 5, 3, 0, 6, 4, 0, 3, 4, 7, 8, 9, 11];
  const fresh = [1, 0, 2, 1, 0, 2, 2, 0, 1, 2, 3, 4, 4, 4];
  const max = Math.max(...answered);
  const total = answered.reduce((sum, n) => sum + n, 0);
  const week = answered.slice(-7);
  const weekNew = fresh.slice(-7);
  const weekAnswered = week.reduce((sum, n) => sum + n, 0);
  const weekNewTotal = weekNew.reduce((sum, n) => sum + n, 0);
  const weekReview = weekAnswered - weekNewTotal;
  const newPct = Math.round(weekNewTotal / weekAnswered * 100);
  const active = answered.filter((n) => n > 0).length;
  const mean = (total / answered.length).toFixed(1);
  const meanPct = Number((total / answered.length / max * 100).toFixed(2));
  const peakIndex = answered.indexOf(max);

  const kpi = (label, value, unit, source, dataContract) => `
    <div class="s9-weekly-kpi-cell" data-source="${source}" data-contract="${dataContract}">
      ${F.readout(label, value, unit, { size: 32 })}
    </div>`;

  const bar = (value, newCount, index) => {
    if (value === 0) {
      return `<span class="s9-weekly-bar-col" data-day="${days[index]}" data-answered="0" data-new="0">
        <i class="s9-weekly-zero" aria-hidden="true"></i>
      </span>`;
    }
    const review = Math.max(0, value - newCount);
    const height = Math.round(value / max * 100);
    const reviewPct = Math.round(review / value * 100);
    const newHeight = 100 - reviewPct;
    return `<span class="s9-weekly-bar-col" data-day="${days[index]}" data-answered="${value}" data-new="${newCount}">
      <i class="s9-weekly-bar" style="height:${height}%" aria-hidden="true">
        <i class="s9-weekly-seg s9-weekly-seg-new" style="height:${newHeight}%"></i>
        <i class="s9-weekly-seg s9-weekly-seg-review" style="height:${reviewPct}%"></i>
      </i>
    </span>`;
  };

  const exams = [
    { bank: 'A', date: '03-09', score: '38 / 40', rate: 95, pass: true },
    { bank: 'B', date: '03-07', score: '32 / 40', rate: 80, pass: true },
    { bank: 'B', date: '03-03', score: '28 / 40', rate: 70, pass: false },
    { bank: 'A', date: '02-27', score: '35 / 40', rate: 88, pass: true },
    { bank: 'C', date: '02-24', score: '30 / 40', rate: 75, pass: true },
  ];

  const examRow = (e) => `<div class="s9-weekly-exam" data-pass="${e.pass ? '1' : '0'}">
    <span class="s9-mono s9-weekly-exam-bank">${e.bank}</span>
    <span class="s9-mono s9-weekly-exam-date">${e.date}</span>
    <span class="s9-mono s9-weekly-exam-score">${e.score}</span>
    <span class="s9-mono s9-weekly-exam-rate">${e.rate}%</span>
    ${F.tag(e.pass ? '合格' : '不合格', { tone: e.pass ? 'green' : 'red' })}
  </div>`;

  return `
  ${F.frame('数据')}
  <div class="s9-page s9-weekly-page">
    <div class="s9-weekly-head" ${S9.attrI(1)}>
      <div class="s9-weekly-head-top">
        <span class="s9-weekly-kicker">LEARNING / WEEKLY DEBRIEF</span>
        ${F.tag('LOCAL DATA')}
        ${F.tag('示意样本')}
        ${F.btn(`学习进度 →`, { variant: 'ghost', small: true, noArrow: true, className: 's9-weekly-progress', href: `#/progress`, data: { route: '/progress' } })}
      </div>
      <h2 class="s9-h s9-weekly-title">学习周报</h2>
      <span class="s9-note">近两周作答趋势与本周回顾</span>
      <span class="s9-weekly-range s9-mono">02-25 → 03-10 · 滚动 14 天 · 含今天</span>
    </div>

    ${F.panel('近 7 天读数 / WEEK IN NUMBERS', '03-04 → 03-10 · 滚动 7 天 · 含今天', `
      <div class="s9-weekly-lead">近 7 天答了 <b class="s9-mono">${weekAnswered}</b> 题，其中 <b class="s9-mono">${weekNewTotal}</b> 道新题；连续打卡 <b class="s9-mono">6</b> 天。</div>
      <div class="s9-weekly-kpi">
        ${kpi('作答', weekAnswered, '题', 'study-daily', 'DayTally.answered')}
        ${kpi('新题', weekNewTotal, '题', 'study-daily', 'DayTally.new')}
        ${kpi('连续打卡', '6', '天', 'study-daily', 'streak（有作答的连续天数）')}
        ${kpi('当前错题', '12', '题', 'mistake-book', 'records.len()')}
        ${kpi('学习时长', '3.5', '小时', 'study-daily', 'DayTally.duration_ms')}
      </div>
      ${F.note('近 7 天为滚动窗口（含今天）；当前错题为累计；时长按已记录的单题耗时累计。')}
    `, { attrs: S9.attrI(2) })}

    <div class="s9-cols s9-weekly-main" style="--cols: minmax(0, 8fr) minmax(0, 4fr)">
      <div class="s9-weekly-panel-col" ${S9.attrI(3)}>
        ${F.panel('近 14 天作答趋势 / 14-DAY SIGNAL', '单位：题 · 含今天', `
          <div class="s9-weekly-chart">
            <div class="s9-weekly-axis" aria-hidden="true"><span>${max}</span><span>0</span></div>
            <div class="s9-weekly-main-col">
              <div class="s9-weekly-plot" role="img" aria-label="近 14 天作答趋势：共 ${total} 题，近 7 天 ${weekAnswered} 题，峰值 ${days[peakIndex]}（${max} 题）">
                <i class="s9-weekly-band" aria-hidden="true"></i>
                <i class="s9-weekly-divider" aria-hidden="true"></i>
                ${answered.map((value, index) => bar(value, fresh[index], index)).join('')}
                <i class="s9-weekly-mean" style="bottom:${meanPct}%" aria-hidden="true"></i>
              </div>
              <div class="s9-weekly-labels" aria-hidden="true">
                ${days.map((day) => `<span class="s9-weekly-label s9-mono">${day.slice(3)}</span>`).join('')}
              </div>
              <div class="s9-weekly-window-labels"><span>前 7 天</span><span>近 7 天</span></div>
            </div>
          </div>
          <div class="s9-weekly-legend">
            <span class="s9-weekly-swatch" data-kind="new" aria-hidden="true"></span>${F.label('新题')}
            <span class="s9-weekly-swatch" data-kind="review" aria-hidden="true"></span>${F.label('复习')}
            <span class="s9-weekly-swatch" data-kind="mean" aria-hidden="true"></span>${F.label('14 天日均')}
          </div>
          <div class="s9-weekly-summary">
            <span><b>近 7 天</b> 新题 ${weekNewTotal} · 复习 ${weekReview} · 新题占比 ${newPct}%</span>
            <span><b>近 14 天</b> 活跃 ${active} 天 · 峰值 ${days[peakIndex]}（${max} 题）· 日均 ${mean} 题</span>
          </div>
        `)}
      </div>

      <div class="s9-weekly-panel-col" ${S9.attrI(4)}>
        ${F.panel('最薄弱分类 / WEAKEST CATEGORY', '累计口径 · 正确率升序', `
          <div class="s9-weekly-weak-body">
            <div class="s9-row s9-weekly-weak-head">
              <span class="s9-weekly-weak-name">传播与电离层</span>
              ${F.tag('累计')}
            </div>
            <div class="s9-weekly-meter-row">
              ${F.label('正确率')}
              <span class="s9-weekly-meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="43" aria-label="正确率">
                <i data-tone="low" style="width:43%"></i>
              </span>
              <span class="s9-mono s9-weekly-rate">43%</span>
            </div>
            <div class="s9-weekly-weak-meta"><span class="s9-mono">作答 12 题</span> · <span class="s9-weekly-weak-level">危险</span></div>
            ${F.note('按累计正确率排序；作答 5 题以上的分类才进入判定。相对最弱，不代表不达标。')}
            ${F.btn(`专项练习 →`, { variant: 'accent', className: 's9-weekly-cta', href: `#/practice`, data: { route: '/practice?bank=A&topic=propagation' } })}
          </div>
        `)}
      </div>
    </div>

    <div class="s9-cols s9-weekly-main" style="--cols: minmax(0, 8fr) minmax(0, 4fr)">
      <div class="s9-weekly-panel-col" ${S9.attrI(5)}>
        ${F.panel('', '', `
          <div class="s9-weekly-exams">${exams.map(examRow).join('')}</div>
          <div class="s9-weekly-panel-note">判定按各题库合格线；薄弱项组卷不计入。</div>
        `, { className: 's9-weekly-exams-panel', rawBody: true, head: F.panelHead('最近模拟考 / MOCK EXAMS', '常规卷 · 最近 5 次 · 不含薄弱组卷') })}
      </div>

      <div class="s9-weekly-panel-col" ${S9.attrI(6)}>
        ${F.panel('分享周报 / SHARE', 'PNG · 本地生成', `
          <div class="s9-weekly-share-body">
            ${F.note('卡片包含 4 项读数（近 7 天作答 / 近 7 天新题 / 连续打卡 / 当前错题）与最薄弱分类（若有），不含趋势图。')}
            <div class="s9-weekly-share-actions">
              ${F.btn('下载卡片', { variant: 'outline', small: true, noArrow: true })}
              ${F.btn('复制图片', { variant: 'outline', small: true, noArrow: true })}
              ${F.btn('系统分享', { variant: 'outline', small: true, noArrow: true })}
            </div>
            ${F.note('本地生成 PNG，不上传数据；文件名 ham-weekly-YYYY-MM-DD.png。')}
          </div>
        `)}
      </div>
    </div>

    ${F.panel('空态 / EMPTY STATE', '零数据 / 门槛 / 无常规卷', `
      <div class="s9-weekly-empty-grid">
        <div class="s9-weekly-empty">
          <span class="s9-weekly-kicker">NO SIGNAL</span>
          <span class="s9-weekly-empty-icon" aria-hidden="true">${F.iconSvg('record')}</span>
          <span class="s9-weekly-empty-title">近 14 天还没有作答记录</span>
          ${F.note('去练习或模拟考后，这里会按天累计。')}
        </div>
        <div class="s9-weekly-empty">
          <span class="s9-weekly-kicker">NO CATEGORY</span>
          <span class="s9-weekly-empty-icon" aria-hidden="true">${F.iconSvg('alert')}</span>
          <span class="s9-weekly-empty-title">暂无足够作答</span>
          ${F.note('累计作答 5 题以上的分类才会进入薄弱判定；继续练习后这里会自动出现。')}
        </div>
        <div class="s9-weekly-empty">
          <span class="s9-weekly-kicker">NO MOCK</span>
          <span class="s9-weekly-empty-icon" aria-hidden="true">${F.iconSvg('clipboard')}</span>
          <span class="s9-weekly-empty-title">还没有常规模拟考记录</span>
          ${F.note('薄弱项组卷不计入；完成一次模拟考后这里会出现记录。')}
        </div>
      </div>
      ${F.note('以上为状态示意，不是业务读数；三种空态分别对应趋势 / 薄弱 / 模拟考。')}
    `, { attrs: S9.attrI(7) })}

    <div class="s9-weekly-foot">
      ${F.note('数据来自本地学习记录（每日作答量与模拟考历史），仅保存在浏览器中。')}
      ${F.tag('示意样本 · 非业务读数')}
    </div>

    ${F.panel('', '', `
        <div class="s9-weekly-contract" tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['模块', '读数 / 能力', '工程来源'], [
            [F.mono('读数带'), '作答 / 新题 / 连续 / 错题 / 时长', 'study-daily · daily-checkin · mistake-book'],
            [F.mono('趋势'), '14 天每日作答 / 新题 / 复习', 'study-daily.days[]'],
            [F.mono('薄弱'), '累计正确率 + 5 题门槛', 'study-stats.total.weakest(5)'],
            [F.mono('模拟考'), '最近 5 次常规卷', 'exam-history + ExamRule.pass'],
            [F.mono('分享'), '4 项读数 + 薄弱分类 PNG', 'share_score::render_weekly_card（本地 canvas）'],
          ], { density: 'compact' })}
        </div>
        ${F.note(contract.note)}
        ${F.note('示意样本 · 非业务读数；板内读数只用于版式评审，真实值来自上述本地存档。')}
      `, { attrs: `${S9.attrI(8)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}
  </div>`;
};
