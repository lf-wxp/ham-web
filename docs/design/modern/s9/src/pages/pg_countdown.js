/* S9 CONSOLE · s9/src/pages/pg_countdown.js · 倒计时与提醒（/countdown）页面级板
   数据源：localStorage countdowns（CountdownList · CountdownEvent{id,title,target_ms}）+ 浏览器通知。
   版面：页头 → 最近一场读数 → 条目台账（左）+ 新增 / 提醒（右）→ 状态样例 → 数据契约。
   板内冻结在 2026-12-14 12:00（周一），读数是结构示意、不是业务数据；
   现行功能与口径见 docs/design/modern/s9-countdown-page-redesign.md。 */

S9.B.pg_countdown = () => {
  const contract = S9.routeDataContract('/countdown', 'toolTrain');

  // 示意条目：按目标时间升序；「最近一场」= 第一条未到期的条目（由同一列表派生）。
  const upcoming = [
    { title: 'A 类操作证考试', date: '2026-12-20', wd: '周日', time: '09:00', days: 5, clock: '21:00:00', next: true },
    { title: '本地中继台网例会', date: '2026-12-26', wd: '周六', time: '21:00', days: 12, clock: '09:00:00' },
    { title: '执照到期换证', date: '2027-03-08', wd: '周一', time: '00:00', days: 83, clock: '12:00:00' },
  ];
  const expired = [{ title: 'CQ WW DX SSB', date: '2026-10-24', wd: '周六', time: '00:00' }];
  const next = upcoming[0];
  const total = upcoming.length + expired.length;

  /* 剩余时间三种形态照产品的 format_remaining：N 天 HH:MM:SS / HH:MM:SS / 已到期。
     行里把「天」放大、时分秒降一级：先看天数，再决定要不要读秒。 */
  const remainCell = (x, kind) => kind === 'expired'
    ? '<span class="s9-cd-due">已到期</span>'
    : `<span class="s9-cd-remain-line"><b>${x.days}</b><i>天</i><em>${x.clock}</em></span>`;

  const row = (x, kind) => `<li class="s9-cd-row"${x.next ? ' data-next="1"' : ''}${kind === 'expired' ? ' data-expired="1"' : ''}>
    <span class="s9-cd-row-title">${escText(x.title)}${x.next ? '<i class="s9-cd-row-flag">最近</i>' : ''}</span>
    <span class="s9-cd-row-when"><b class="s9-mono">${x.date}</b><em>${x.wd} ${x.time}</em></span>
    <span class="s9-cd-row-remain">${remainCell(x, kind)}</span>
    ${F.btn('删除', { act: 'cd-del', variant: 'ghost', xs: true, noArrow: true, className: 's9-cd-del', data: { title: escText(x.title) }, extra: `aria-label="删除 ${escText(x.title)}"` })}
  </li>`;

  const group = (text, count, kind) => `<div class="s9-cd-group"${kind ? ` data-kind="${kind}"` : ''}>
    <span>${text}</span><b class="s9-mono">${count}</b><span class="s9-cd-group-line" aria-hidden="true"></span>
  </div>`;

  const states = [
    {
      label: '空列表 / NO ENTRIES',
      body: '<span class="s9-cd-state-title">暂无倒计时，添加一个目标时间吧。</span>',
      note: '列表位置保留空态，不预置日期或剩余时间。',
    },
    {
      label: '不足一天 / TODAY',
      body: '<span class="s9-cd-state-clock s9-mono">09:30:00</span>',
      note: '剩余不足 1 天只显示时分秒，不写「0 天」。',
    },
    {
      label: '全部到期 / ALL DUE',
      body: '<span class="s9-cd-state-due">已到期</span>',
      note: '最近一场为空：顶部读数写「—」，不补天数。',
    },
    {
      label: '表单未填 / EMPTY FORM',
      body: '<span class="s9-cd-state-title">标题与日期都为空</span>',
      note: '点「添加」不写入、不提示（现有行为，本设计不加校验文案）。',
    },
  ];

  const dateField = F.field({
    id: 'cd-date-trigger',
    label: '目标日期',
    control: F.pkPop({
      target: 'cd-date',
      key: 'date',
      icon: 'calendar',
      text: '2026-12-20',
      triggerAttrs: 'id="cd-date-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="cd-date"',
      panelAttrs: 'role="dialog" aria-label="选择目标日期"',
      content: F.pkCalendar(),
    }),
  });
  const timeField = F.field({
    id: 'cd-time-trigger',
    label: '目标时间',
    control: F.pkPop({
      target: 'cd-time',
      key: 'time',
      icon: 'clock',
      text: '09:00',
      triggerAttrs: 'id="cd-time-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="cd-time"',
      panelAttrs: 'role="dialog" aria-label="选择目标时间"',
      content: F.pkClock(),
    }),
  });

  return `
  ${F.frame()}
  <div class="s9-page s9-cd-page">
    <div class="s9-cd-head" ${S9.attrI(1)}>
      <div class="s9-cd-head-main">
        ${F.label('TOOLS / COUNTDOWN')}
        <h2 class="s9-h s9-cd-title">倒计时与提醒</h2>
        <p class="s9-cd-sub">考试日期 · 执照到期 · 活动提醒；到期时用浏览器通知提醒一次</p>
      </div>
      <div class="s9-cd-head-side">
        <div class="s9-cd-head-tags">
          ${F.tag('LOCAL DATA', { tone: 'blue' })}
          ${F.tag('每秒刷新')}
          ${F.tag('示意样本')}
        </div>
        <p class="s9-cd-head-note">条目只存本机 <span class="s9-mono">countdowns</span>，不登录也能用。</p>
      </div>
    </div>

    ${F.panel('', '', `
      <div class="s9-cd-next-main">
        ${F.label('最近一场 / NEXT')}
        <div class="s9-cd-next-title-row">
          <h3 class="s9-cd-next-title">${escText(next.title)}</h3>
          ${F.tag(`${next.days} 天后`, { tone: 'accent' })}
        </div>
        <span class="s9-cd-next-when"><span class="s9-mono">${next.date}</span>${next.wd} · ${next.time}</span>
      </div>
      <div class="s9-cd-next-clock">
        ${F.label('剩余 / REMAIN')}
        <span class="s9-cd-clock-line"><b>${next.days}</b><i>天</i><em>${next.clock}</em></span>
      </div>
      <div class="s9-cd-next-meta">
        <div class="s9-cd-counts">
          <div class="s9-cd-count"><b class="s9-mono">${total}</b><span>条总数</span></div>
          <div class="s9-cd-count"><b class="s9-mono">${upcoming.length}</b><span>未到期</span></div>
          <div class="s9-cd-count"><b class="s9-mono">${expired.length}</b><span>已到期</span></div>
        </div>
        <p class="s9-cd-next-note">按目标时间升序 · 每秒刷新 · 到期通知每条一次</p>
      </div>
    `, { className: 's9-cd-next', flush: true, attrs: `${S9.attrI(2)}` })}

    <div class="s9-cd-main">
      ${F.panel('', '', `
          <div class="s9-cd-thead" role="presentation">
            <span>标题</span><span>目标时间</span><span>剩余</span><span class="s9-sr-only">操作</span>
          </div>
          ${group('进行中', upcoming.length)}
          <ul class="s9-cd-rows" aria-label="未到期的倒计时">${upcoming.map((x) => row(x)).join('')}</ul>
          ${group('已到期', expired.length, 'expired')}
          <ul class="s9-cd-rows" aria-label="已到期的倒计时">${expired.map((x) => row(x, 'expired')).join('')}</ul>
          <div class="s9-cd-ledger-note">
            ${F.note('到期后条目仍留在列表，直到手动删除；「最近一场」取目标时间晚于当前时间的第一条。')}
          </div>
        `, { className: 's9-cd-ledger', attrs: `${S9.attrI(3)}`, flush: true, bodyClassName: 's9-cd-ledger-body', head: F.panelHead('条目 / ENTRIES', `${total} 条 · 按目标时间升序`) })}

      <div class="s9-cd-side">
        ${F.panel('新增 / NEW', '写入本机', `
          <div class="s9-cd-form">
            ${F.field({
              id: 'cd-title',
              label: '标题',
              control: F.input({ id: 'cd-title', placeholder: '标题，如：A 类操作证考试', ariaLabel: '倒计时标题' }),
            })}
            <div class="s9-cd-form-row">${dateField}${timeField}</div>
          </div>
          ${F.btn('添加', { act: 'cd-add', variant: 'accent', block: true })}
          ${F.note('标题与日期都填了才写入；留空点击不新增。日期 + 时间就是通知的时刻。')}
          ${F.note('竞赛日历 / 活动 / 执照申办的「加入提醒」也写这张表，标题形如「竞赛：…」「活动：…」「执照到期」。')}
        `, { attrs: S9.attrI(4) })}
      </div>
    </div>

    ${F.panel('提醒 / NOTIFY', '浏览器通知 · 全局 watcher', `
      <dl class="s9-cd-rules">
        <div class="s9-cd-rule"><dt>触发</dt><dd>目标时间到达的那一刻，每秒轮询一次</dd></div>
        <div class="s9-cd-rule"><dt>送达</dt><dd>浏览器通知；未授权时静默跳过，页面上没有提示</dd></div>
        <div class="s9-cd-rule"><dt>内容</dt><dd><span class="s9-mono">倒计时到期：</span>条目标题</dd></div>
        <div class="s9-cd-rule"><dt>频次</dt><dd>每条一次；重新打开应用后计数重置</dd></div>
      </dl>
      ${F.note('提醒由全局 watcher 发送，本页没有独立开关；标签页关掉时不会补发。')}
    `, { attrs: S9.attrI(5) })}

    ${F.panel('状态样例 / STATES', '空列表 · 不足一天 · 全部到期 · 表单未填', `
      <div class="s9-cd-states">
        ${states.map((s) => `<div class="s9-cd-state">
          ${F.label(s.label)}
          <div class="s9-cd-state-body">${s.body}</div>
          ${F.note(s.note)}
        </div>`).join('')}
      </div>
      ${F.note('以上为状态示意，不是业务读数。')}
    `, { attrs: S9.attrI(6) })}

    <div class="s9-cd-foot">
      ${F.note('条目来自本机录入与站内「加入提醒」；清空浏览器存储会一起清掉。')}
      ${F.tag('示意样本 · 非业务读数')}
    </div>

    ${F.panel('', '', `
        <div class="s9-cd-contract" tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['模块', '读数 / 能力', '工程来源'], [
            [F.mono('条目'), '标题 / 目标时间戳 / 本地自增 id', 'countdowns（CountdownList · CountdownEvent）'],
            [F.mono('排序与剩余'), '按目标时间升序；N 天 HH:MM:SS / HH:MM:SS / 已到期', 'pages/countdown.rs 的 sort_by_key · format_remaining'],
            [F.mono('新增'), '标题非空 + 日期可解析 → 追加一条并清空表单', 'add() · next_id()'],
            [F.mono('删除'), '按 id 移除并写回', 'remove()'],
            [F.mono('到期提醒'), '每秒轮询；每条只通知一次（会话内）', 'start_global_watcher() · util::notify'],
            [F.mono('其他入口'), '「加入提醒」写同一张表', 'add_countdown()（竞赛日历 / 活动 / 执照到期）'],
          ], { density: 'compact' })}
        </div>
        ${F.note(contract.note)}
        ${F.note('本页不发请求、不写 URL；设计板不写 localStorage，读数只用于版式评审。')}
      `, { attrs: `${S9.attrI(7)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}
  </div>`;
};
