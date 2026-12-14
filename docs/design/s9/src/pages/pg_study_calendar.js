/* S9 CONSOLE · s9/src/pages/pg_study_calendar.js · 备考日历（/study-calendar）页面级板
   数据源：learning-plan（考试日期 / 类别 / 提醒）+ study-daily（今日作答 / 最近 14 天）+
   mistake-book（未来 14 天到期）+ exam-history（当天模拟考）。
   版面：页头 → 备考计划条 → 未来 14 天排班 / 今日任务 + 最近 14 天 → 状态 → 数据契约。
   板内数字为结构示意（合成数据），不是业务读数；真实口径见 s9-study-calendar-page-redesign.md。 */

S9.B.pg_study_calendar = () => {
  const contract = S9.routeDataContract('/study-calendar', 'examData');

  // 14 天示意：今天 12-12（8 天后考试）、考试日 12-20；到期 37 道、峰值 12 道、7 天模拟考窗口。
  const days = [
    { d: '2026/12/12', wd: '今天', left: 8, due: 12, today: true, checked: true },
    { d: '2026/12/13', wd: '周日', left: 7, due: 8, mock: true },
    { d: '2026/12/14', wd: '周一', left: 6, due: 5, mock: true },
    { d: '2026/12/15', wd: '周二', left: 5, due: 3, mock: true },
    { d: '2026/12/16', wd: '周三', left: 4, due: 0, mock: true },
    { d: '2026/12/17', wd: '周四', left: 3, due: 4, mock: true },
    { d: '2026/12/18', wd: '周五', left: 2, due: 2, mock: true },
    { d: '2026/12/19', wd: '周六', left: 1, due: 1, mock: true },
    { d: '2026/12/20', wd: '周日', left: 0, due: 2, exam: true },
    { d: '2026/12/21', wd: '周一', left: -1, due: 0, passed: true },
    { d: '2026/12/22', wd: '周二', left: -2, due: 0, passed: true },
    { d: '2026/12/23', wd: '周三', left: -3, due: 0, passed: true },
    { d: '2026/12/24', wd: '周四', left: -4, due: 0, passed: true },
    { d: '2026/12/25', wd: '周五', left: -5, due: 0, passed: true },
  ];
  const peak = Math.max(...days.map((x) => x.due));
  const total = days.reduce((sum, x) => sum + x.due, 0);
  const mockDays = days.filter((x) => x.mock).length;

  const dueCell = (x) => {
    const width = peak ? Math.round(x.due / peak * 100) : 0;
    const line = x.due
      ? `<b class="s9-mono">${x.due}</b> 道<span class="s9-cal-due-label">待复习</span>`
      : '<b class="s9-mono">—</b>';
    return `<div class="s9-cal-due"${x.due ? '' : ' data-zero="1"'}>
      <span class="s9-cal-due-line">${line}</span>
      <span class="s9-cal-bar" aria-hidden="true"><i style="width:${width}%"></i></span>
    </div>`;
  };

  const stateCell = (x) => {
    if (x.exam) return '<span class="s9-cal-exam">考试日</span>';
    if (x.passed) return '<span class="s9-cal-passed">已过</span>';
    const parts = [`<span class="s9-cal-left">距考试 ${F.mono(x.left)} 天</span>`];
    if (x.checked) parts.push(`<span class="s9-cal-checked">${F.iconSvg('check', { className: 's9-cal-check-ico' })}已打卡</span>`);
    if (x.mock) parts.push('<span class="s9-cal-mock">建议模拟考</span>');
    return parts.join('');
  };

  const rosterRow = (x) => `<li class="s9-cal-row"${x.today ? ' data-today="1"' : ''}${x.exam ? ' data-exam="1"' : ''}${x.passed ? ' data-passed="1"' : ''}${x.mock ? ' data-mock="1"' : ''}${x.due ? '' : ' data-zero="1"'}>
    <span class="s9-cal-date"><span class="s9-mono">${x.d}</span><span class="s9-cal-wd">${x.wd}</span></span>
    <span class="s9-cal-state">${stateCell(x)}</span>
    ${dueCell(x)}
  </li>`;

  // 最近 14 天示意：11-29 → 12-12，共 60 题、峰值 11 题（今天）。
  const hist = [2, 0, 5, 3, 0, 6, 4, 0, 3, 4, 7, 8, 7, 11];
  const histDates = ['11-29', '11-30', '12-01', '12-02', '12-03', '12-04', '12-05', '12-06', '12-07', '12-08', '12-09', '12-10', '12-11', '12-12'];
  const histMax = Math.max(...hist);
  const histTotal = hist.reduce((sum, n) => sum + n, 0);
  const histBars = hist.map((n, i) => `<span class="s9-cal-bar-col" title="${histDates[i]}：${n} 题"${n ? '' : ' data-zero="1"'}${i === hist.length - 1 ? ' data-today="1"' : ''}>
    <i class="s9-cal-hist" style="height:${n ? Math.max(3, Math.round(n / histMax * 100)) : 0}%"></i>
  </span>`).join('');

  // 今日任务示意：全部待办；完成态在底部「状态样例」里单独画一行。
  const tasks = [
    ['做新题 0 / 98', 'A 类还有 683 题没做过', '/practice?bank=A&unseen=1', '去做'],
    ['复习错题 12 题', 'A 类按间隔复习到期的错题', '/mistakes?review=1&bank=A', '去复习'],
    ['A 类模拟考试 1 套', '临考每天一套，熟悉节奏、检验成绩', '/exam?bank=A', '去考'],
    ['必背考点速查', '法规条款、公式与高频考点，每天抽空过一遍', '/cheat-sheet', '去背'],
  ];
  const taskRow = (t, done = false) => `<li class="s9-cal-task"${done ? ' data-done="1"' : ''}>
    <i class="s9-cal-check" aria-hidden="true">${done ? F.iconSvg('check', { className: 's9-cal-check-ico' }) : ''}</i>
    <span class="s9-cal-task-main">
      <span class="s9-cal-task-title">${t[0]}</span>
      <span class="s9-cal-task-detail">${t[1]}</span>
      ${done ? '<span class="s9-sr-only">完成</span>' : ''}
    </span>
    ${done ? '' : `${F.btn(`${t[3]}`, { variant: 'outline', small: true, noArrow: true, href: `#${t[2].split('?')[0]}`, data: { route: '${t[2]}' } })}`}
  </li>`;

  // 计划条：日期 / 类别 / 提醒。板内只演示形态，不接真实存储。
  const dateField = F.field({
    id: 'cal-date-trigger',
    label: '考试日期',
    control: F.pkPop({
      target: 'cal-date',
      key: 'date',
      icon: 'calendar',
      text: '2026-12-20',
      triggerAttrs: 'id="cal-date-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="cal-date"',
      panelAttrs: 'role="dialog" aria-label="选择考试日期"',
      content: F.pkCalendar(),
    }),
  });
  const timeField = F.field({
    id: 'cal-time-trigger',
    label: '每日提醒时间',
    control: F.pkPop({
      target: 'cal-time',
      key: 'time',
      icon: 'clock',
      text: '20:00',
      triggerAttrs: 'id="cal-time-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="cal-time"',
      panelAttrs: 'role="dialog" aria-label="选择每日提醒时间"',
      content: F.pkClock(),
    }),
    hint: '留空关闭提醒',
  });
  const bankField = `<div class="s9-field">
    <span class="s9-field-label">报考类别</span>
    <div class="s9-cal-chips" role="group" aria-label="报考类别">${F.chips(['A 类', 'B 类', 'C 类'], { act: 'chip', sm: true, active: 0 })}</div>
  </div>`;

  return `
  ${F.frame('数据')}
  <div class="s9-page s9-cal-page">
    <div class="s9-cal-head" ${S9.attrI(1)}>
      <div class="s9-cal-head-top">
        <span class="s9-cal-kicker">LEARNING / STUDY CALENDAR</span>
        ${F.tag('LOCAL DATA')}
        ${F.tag('示意样本')}
      </div>
      <h2 class="s9-h s9-cal-title">备考日历</h2>
      <span class="s9-note">未来 14 天的复习节奏与压力，一眼看清</span>
      <span class="s9-cal-range s9-mono">2026/12/12 → 2026/12/25 · 滚动 14 天 · 含今天</span>
    </div>

    ${F.panel('备考计划 / STUDY PLAN', 'LOCAL · 改完即生效', `
      <div class="s9-cal-plan-grid" data-source="learning-plan" data-contract="StudyPlan">
        <div class="s9-cal-plan-readout">
          <div class="s9-cal-count">
            <span class="s9-cal-count-label">距 A 类考试</span>
            <span class="s9-cal-count-line"><b class="s9-cal-count-value">8</b><span class="s9-cal-count-unit">天</span></span>
          </div>
          <div class="s9-cal-plan-meta">
            <span class="s9-mono">2026-12-20 周日</span>
            ${F.tag('学习期', { tone: 'blue' })}
          </div>
        </div>
        <div class="s9-cal-fields">
          ${dateField}
          ${bankField}
          ${timeField}
        </div>
      </div>
    `, { attrs: S9.attrI(2) })}

    <div class="s9-cal-main">
      ${F.panel('', '', `
          <div class="s9-cal-summary">
            <span>共 <b class="s9-mono">${total}</b> 道待复习</span>
            <span>峰值 <b class="s9-mono">${peak}</b> 道</span>
            <span><b class="s9-mono">${mockDays}</b> 天建议模拟考</span>
          </div>
          <ul class="s9-cal-roster" aria-label="未来 14 天复习日历">${days.map(rosterRow).join('')}</ul>
          <div class="s9-cal-note">${F.note('「待复习」为当天到期（含已逾期）的全部题库错题；「建议模拟考」出现在考试前 7 天内，题库刷完时今日任务另建议。')}</div>
        `, { className: 's9-cal-roster-panel', attrs: `${S9.attrI(3)}`, bodyClassName: '', head: F.panelHead('未来 14 天复习日历 / 14-DAY ROSTER', '2026/12/12 → 2026/12/25 · 含今天 · 全部题库') })}

      <div class="s9-cal-side">
        ${F.panel('今日任务 / TODAY', 'A 类', `
          <div class="s9-cal-today">
            <div class="s9-cal-today-lead">
              <span class="s9-cal-today-headline">距 A 类考试还有 8 天</span>
              <span class="s9-cal-today-sub">今天已作答 0 题（全部题库），其中新题 0 题</span>
            </div>
            <ul class="s9-cal-tasks">${tasks.map((t) => taskRow(t)).join('')}</ul>
          </div>
        `, { attrs: S9.attrI(4) })}

        ${F.panel('最近 14 天作答 / LAST 14 DAYS', '含今天', `
          <div class="s9-cal-history">
            <div class="s9-cal-history-range">2026/11/29 → 2026/12/12 · 全部题库</div>
            <div class="s9-cal-bars" role="img" aria-label="最近 14 天共 ${histTotal} 题，峰值 ${histMax} 题">${histBars}</div>
            <div class="s9-cal-history-summary">共 <b class="s9-mono">${histTotal}</b> 题 · 峰值 <b class="s9-mono">${histMax}</b> 题</div>
          </div>
        `, { attrs: S9.attrI(5) })}
      </div>
    </div>

    ${F.panel('状态样例 / STATES', '完成 · 未设日期 · 14 天全零 · 最近 14 天全零', `
      <div class="s9-cal-states">
        <div class="s9-cal-state-cell" data-kind="done">
          ${F.label('完成态 / DONE')}
          <ul class="s9-cal-tasks">${taskRow(['做新题 98 / 98', 'A 类还有 0 题没做过', '/practice?bank=A&unseen=1', '去做'], true)}</ul>
        </div>
        <div class="s9-cal-state-cell" data-kind="empty">
          ${F.label('未设日期 / NO PLAN')}
          <span class="s9-cal-empty-title">未设定考试日期</span>
          ${F.note('设定日期后，这里显示倒计时与阶段')}
        </div>
        <div class="s9-cal-state-cell" data-kind="empty">
          ${F.label('14 天全零 / NO DUE')}
          <span class="s9-cal-empty-title">14 天内没有到期错题</span>
          ${F.note('待复习数字写 —，不补 0')}
        </div>
        <div class="s9-cal-state-cell" data-kind="empty">
          ${F.label('最近 14 天全零 / NO SIGNAL')}
          <span class="s9-cal-empty-title">最近 14 天还没有作答记录</span>
          ${F.note('保留 0 基线与「共 0 题」')}
        </div>
      </div>
      ${F.note('以上为状态示意，不是业务读数。')}
    `, { attrs: S9.attrI(6) })}

    <div class="s9-cal-foot">
      ${F.note('数据来自本地学习记录（learning-plan / study-daily / mistake-book / exam-history），仅保存在浏览器中。')}
      ${F.tag('示意样本 · 非业务读数')}
    </div>

    ${F.panel('', '', `
        <div class="s9-cal-contract" tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['模块', '读数 / 能力', '工程来源'], [
            [F.mono('备考计划'), '考试日期 / 类别 / 每日提醒', 'learning-plan'],
            [F.mono('今日任务'), '阶段 / 新题目标 / 复习 / 模拟考 / 完成态', 'study-daily · mistake-book · exam-history · 题库 JSON'],
            [F.mono('未来 14 天'), '每日到期错题 / 考试日 / 模拟考窗口 / 已打卡', 'mistake-book.due_timeline · learning-plan · study-daily'],
            [F.mono('最近 14 天'), '每日作答 / 新题 / 总题数', 'study-daily.recent(14)'],
          ], { density: 'compact' })}
        </div>
        ${F.note(contract.note)}
        ${F.note('示意样本 · 非业务读数；板内读数只用于版式评审。')}
      `, { attrs: `${S9.attrI(7)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}
  </div>`;
};
