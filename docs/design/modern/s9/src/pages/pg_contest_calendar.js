/* S9 CONSOLE · s9/src/pages/pg_contest_calendar.js · 竞赛日历（/contest-calendar）页面级板
   功能基线：crates/app/src/pages/contest_calendar.rs
   + crates/core/src/contest_calendar.rs::CONTEST_CALENDAR（18 站 × 7 字段 + contest_id）。
   版面：页头（身份 + 赛历读数 / 12 个月矩阵 / 模式构成）
        → 01 赛季台账（2026 尾 4 站 → 跨年断点 → 2027 赛季 14 站）
        → 02 参赛小贴士（2 条 + 录入入口）
        → 页尾（自测 / 相关 / 溯源均未登记）
        → 版式状态 / 数据契约 / 改版对照 / 族级参考。
   18 站名称 / 模式 / 月日 / 持续 / 交换 / 简介逐字照录 CONTEST_CALENDAR；
   月份矩阵、年份分组、跨年断点、序号、下一站旗与模式色只服务扫读，原文整句仍每条都在。
   设计板冻结在 2026-10-20 09:00 UTC：下一站 CQ WW SSB（10/24，本月），
   2026 尾 4 站、2027 赛季 14 站；1 月无赛。产品页读本机 UTC 日期并按下一届排序。
   真实口径与差异见 docs/design/modern/s9-contest-calendar-page-redesign.md。 */

/* crates/core/src/contest_calendar.rs::CONTEST_CALENDAR（18 站，逐字照录；顺序即 core 顺序）。
   contestId 为空 = 没有录入模板，只有「加入提醒」；其余字段原样使用。 */
S9.CC_CONTESTS = [
  {
    id: 'cq-wpx-rtty',
    name: 'CQ WPX RTTY',
    mode: 'RTTY',
    month: 2,
    day: 14,
    duration: 2,
    exchange: '序号',
    desc: 'RTTY 模式全球大赛，按呼号前缀数量计分。',
    contestId: '',
  },
  {
    id: 'arrl-dx-cw',
    name: 'ARRL DX CW',
    mode: 'CW',
    month: 2,
    day: 21,
    duration: 2,
    exchange: '功率 + 州/省',
    desc: '美国以外台仅与 DXCC 实体通联计分。',
    contestId: 'ARRL-DX-CW',
  },
  {
    id: 'arrl-dx-ssb',
    name: 'ARRL DX SSB',
    mode: 'SSB',
    month: 3,
    day: 7,
    duration: 2,
    exchange: '功率 + 州/省',
    desc: 'ARRL DX 的 SSB 场次。',
    contestId: 'ARRL-DX-SSB',
  },
  {
    id: 'russian-dx',
    name: '俄罗斯 DX',
    mode: '混合',
    month: 3,
    day: 15,
    duration: 1,
    exchange: '序号 + CQ 分区',
    desc: '俄罗斯 DX 赛，交换序号，对方报 CQ 分区。',
    contestId: 'RUSSIAN-DX',
  },
  {
    id: 'cq-wpx-ssb',
    name: 'CQ WPX SSB',
    mode: 'SSB',
    month: 3,
    day: 28,
    duration: 2,
    exchange: '序号',
    desc: '按不同呼号前缀数量计分，交换序号。',
    contestId: 'CQ-WPX-SSB',
  },
  {
    id: 'jidx-cw',
    name: 'JIDX CW',
    mode: 'CW',
    month: 4,
    day: 12,
    duration: 2,
    exchange: 'CQ 分区 + 序号',
    desc: '日本国际 DX，与 JA 台通联，乘数按 JA 都道府县。',
    contestId: 'JIDX-CW',
  },
  {
    id: 'cq-wpx-cw',
    name: 'CQ WPX CW',
    mode: 'CW',
    month: 5,
    day: 30,
    duration: 2,
    exchange: '序号',
    desc: 'CW 模式，按呼号前缀数量计分。',
    contestId: 'CQ-WPX-CW',
  },
  {
    id: 'all-asian-cw',
    name: 'All Asian DX CW',
    mode: 'CW',
    month: 6,
    day: 21,
    duration: 2,
    exchange: '年龄 + 序号',
    desc: '亚洲 DX 赛，亚洲台与洲外通联计分。',
    contestId: 'ALL-ASIAN-CW',
  },
  {
    id: 'arrl-field-day',
    name: 'ARRL Field Day',
    mode: '混合',
    month: 6,
    day: 27,
    duration: 1,
    exchange: '类别 + ARRL/RAC 分区',
    desc: '野外应急设台 24 小时，北美最大型活动。',
    contestId: '',
  },
  {
    id: 'iaru-hf',
    name: 'IARU HF 锦标赛',
    mode: '混合',
    month: 7,
    day: 11,
    duration: 1,
    exchange: 'ITU 分区 + 协会缩写',
    desc: '交换 ITU 分区号与参赛协会缩写。',
    contestId: 'IARU-HF',
  },
  {
    id: 'wae-cw',
    name: 'WAE DX CW',
    mode: 'CW',
    month: 8,
    day: 9,
    duration: 2,
    exchange: '序号 + QTC',
    desc: '欧洲 DX 赛，支持 QTC 转发。',
    contestId: 'WAE-CW',
  },
  {
    id: 'all-asian-ssb',
    name: 'All Asian DX SSB',
    mode: 'SSB',
    month: 9,
    day: 6,
    duration: 2,
    exchange: '年龄 + 序号',
    desc: '亚洲 DX 赛的 SSB 场次。',
    contestId: 'ALL-ASIAN-SSB',
  },
  {
    id: 'wae-ssb',
    name: 'WAE DX SSB',
    mode: 'SSB',
    month: 9,
    day: 13,
    duration: 2,
    exchange: '序号 + QTC',
    desc: '欧洲 DX 赛的 SSB 场次。',
    contestId: 'WAE-SSB',
  },
  {
    id: 'cq-ww-rtty',
    name: 'CQ WW RTTY',
    mode: 'RTTY',
    month: 9,
    day: 26,
    duration: 2,
    exchange: 'CQ 分区',
    desc: 'RTTY 全球大赛，交换 CQ 分区与序号。',
    contestId: '',
  },
  {
    id: 'cq-ww-ssb',
    name: 'CQ WW SSB',
    mode: 'SSB',
    month: 10,
    day: 24,
    duration: 2,
    exchange: 'CQ 分区',
    desc: '全球最大 SSB 竞赛，交换 CQ 分区与序号。',
    contestId: 'CQ-WW-SSB',
  },
  {
    id: 'jidx-ssb',
    name: 'JIDX SSB',
    mode: 'SSB',
    month: 11,
    day: 8,
    duration: 2,
    exchange: 'CQ 分区 + 序号',
    desc: '日本国际 DX 的 SSB 场次。',
    contestId: 'JIDX-SSB',
  },
  {
    id: 'cq-ww-cw',
    name: 'CQ WW CW',
    mode: 'CW',
    month: 11,
    day: 28,
    duration: 2,
    exchange: 'CQ 分区',
    desc: '全球最大 CW 竞赛，交换 CQ 分区与序号。',
    contestId: 'CQ-WW-CW',
  },
  {
    id: 'arrl-10m',
    name: 'ARRL 十米竞赛',
    mode: '混合',
    month: 12,
    day: 12,
    duration: 2,
    exchange: '州/省 + 序号',
    desc: '仅限 10 米波段，交换州 / 省 / 序号。',
    contestId: '',
  },
];

/* 设计板快照：产品页读本机 UTC 日期；板内冻结在 2026-10-20，
   使「本月下一站 + 今年尾 + 跨年 + 明年赛季」四种状态同时可见。 */
S9.CC_SNAPSHOT = {
  year: 2026,
  month: 10,
  day: 20,
  iso: '2026-10-20T09:00:00Z',
  label: '2026-10-20 09:00 UTC',
  clock: '09:00',
};

S9.ccPad = (n) => String(n).padStart(2, '0');

/* 与 contest_calendar.rs::next_start 同义：今年月日不早于今天 → 今年，否则明年。 */
S9.ccNext = (e, now = S9.CC_SNAPSHOT) => {
  const thisYear = e.month > now.month || (e.month === now.month && e.day >= now.day);
  return { year: now.year + (thisYear ? 0 : 1), month: e.month, day: e.day };
};

/* 排序：按下一届日期升序；同一天按 core 原顺序稳定排列。 */
S9.ccSchedule = () => S9.CC_CONTESTS
  .map((e, i) => {
    const next = S9.ccNext(e);
    const days = Math.round(
      (Date.UTC(next.year, next.month - 1, next.day)
        - Date.UTC(S9.CC_SNAPSHOT.year, S9.CC_SNAPSHOT.month - 1, S9.CC_SNAPSHOT.day)) / 86_400_000,
    );
    return { ...e, baseIndex: i, next, days };
  })
  .sort((a, b) => (a.days - b.days) || (a.baseIndex - b.baseIndex))
  .map((e, i) => ({ ...e, order: i + 1, isNext: i === 0 }));

S9.CC_SCHEDULE = S9.ccSchedule();
S9.CC_NEXT = S9.CC_SCHEDULE[0];

/* 12 个月滚动窗：从快照月 2026-10 起；1 月空档也保留。 */
S9.CC_MONTHS = Array.from({ length: 12 }, (_, i) => {
  const index = S9.CC_SNAPSHOT.year * 12 + (S9.CC_SNAPSHOT.month - 1) + i;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  const items = S9.CC_SCHEDULE.filter(c => c.next.year === year && c.next.month === month);
  return {
    year,
    month,
    no: S9.ccPad(month),
    items,
    count: items.length,
    now: i === 0,
    next: year === S9.CC_NEXT.next.year && month === S9.CC_NEXT.next.month,
  };
});

S9.CC_MODE_COUNTS = S9.CC_CONTESTS.reduce((acc, c) => {
  acc[c.mode] = (acc[c.mode] || 0) + 1;
  return acc;
}, {});

S9.CC_COUNT = {
  contests: S9.CC_CONTESTS.length,
  templates: S9.CC_CONTESTS.filter(c => c.contestId).length,
  onlyCalendar: S9.CC_CONTESTS.filter(c => !c.contestId).length,
  modes: Object.keys(S9.CC_MODE_COUNTS).length,
  modeCounts: S9.CC_MODE_COUNTS,
  months: S9.CC_MONTHS.length,
  eventMonths: S9.CC_MONTHS.filter(m => m.count > 0).length,
  blankMonths: S9.CC_MONTHS.filter(m => m.count === 0).length,
  duration24: S9.CC_CONTESTS.filter(c => c.duration === 1).length,
  duration48: S9.CC_CONTESTS.filter(c => c.duration === 2).length,
  currentYear: S9.CC_SCHEDULE.filter(c => c.next.year === S9.CC_SNAPSHOT.year).length,
  nextYear: S9.CC_SCHEDULE.filter(c => c.next.year !== S9.CC_SNAPSHOT.year).length,
  tips: 2,
  after: 0,
  openLinks: S9.CC_CONTESTS.filter(c => c.contestId).length,
  remind: S9.CC_CONTESTS.length,
  search: 1,
  quiz: 0,
  related: 0,
  provenance: 0,
};

/* 页面动作：设计板只演示产品 Toast，不写真实 countdowns；
   产品会把「竞赛：名称」与下一届开始日 UTC 零点写入倒计时。 */
S9.ccRemind = (id, el) => {
  const contest = S9.CC_CONTESTS.find(c => c.id === id);
  if (!contest) return;
  S9.toast(`已把「竞赛：${contest.name}」加入倒计时提醒 · 板内演示`);
  if (el) {
    el.dataset.state = 'done';
    window.setTimeout(() => {
      if (el.isConnected) el.dataset.state = 'idle';
    }, S9.motion.toastDwell);
  }
};

S9.B.pg_contest_calendar = () => {
  const C = S9.CC_COUNT;
  const next = S9.CC_NEXT;
  const contract = S9.routeDataContract('/contest-calendar', 'toolLog');
  const no = (n) => S9.ccPad(n);
  const modeTone = (mode) => ({
    CW: 'blue',
    SSB: 'green',
    RTTY: 'gold',
    混合: 'mixed',
  }[mode] || 'mixed');
  const weekdayEn = (d) => ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][
    new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()
  ];
  const weekdayZh = (d) => ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][
    new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()
  ];
  const nextMonthFlag = (c) => c.next.year === S9.CC_SNAPSHOT.year
    && c.next.month === S9.CC_SNAPSHOT.month;

  /* ---------- 页头：身份 + 赛历读数 ---------- */
  const structure = [
    [String(C.contests), '站竞赛'],
    [String(C.templates), '可开场次'],
    [String(C.eventMonths), '有赛月份'],
    [String(C.modes), '种模式'],
  ];

  const monthCells = S9.CC_MONTHS.map((m) => {
    const label = m.count
      ? `${m.year} 年 ${m.month} 月：${m.count} 站${m.now ? '，本月' : ''}${m.next ? '，下一站' : ''}`
      : `${m.year} 年 ${m.month} 月：无赛${m.now ? '，本月' : ''}`;
    return `<div class="s9-cc-mon" role="listitem" data-now="${m.now ? '1' : '0'}" data-next="${m.next ? '1' : '0'}" data-empty="${m.count ? '0' : '1'}" aria-label="${escText(label)}">
      <span class="s9-cc-mon-y s9-mono" aria-hidden="true">${m.year}</span>
      <b class="s9-cc-mon-m s9-mono" aria-hidden="true">${m.no}</b>
      <span class="s9-cc-mon-c s9-mono" aria-hidden="true">${m.count || '—'}</span>
    </div>`;
  }).join('');

  const modeOrder = ['CW', 'SSB', 'RTTY', '混合'];
  const modeBar = modeOrder.map((mode) => {
    const count = C.modeCounts[mode] || 0;
    return `<i data-tone="${modeTone(mode)}" style="--w:${count}" aria-hidden="true"></i>`;
  }).join('');
  const modeLegend = modeOrder.map((mode) => {
    const count = C.modeCounts[mode] || 0;
    return `<span data-tone="${modeTone(mode)}"><i aria-hidden="true"></i>${escText(mode)}<b class="s9-mono">${count}</b></span>`;
  }).join('');

  const readout = `<aside class="s9-cc-readout" aria-labelledby="cc-readout-h">
    <div class="s9-cc-readout-head">
      <h3 class="s9-cc-readout-title s9-mono" id="cc-readout-h">SEASON READOUT / 赛历读数</h3>
      <span class="s9-cc-readout-state s9-mono">STATIC</span>
    </div>
    <div class="s9-cc-counts">
      ${structure.map(([n, label]) => `<div class="s9-cc-count"><b class="s9-mono">${n}</b><span>${label}</span></div>`).join('')}
    </div>
    <div class="s9-cc-nextline">
      <span class="s9-cc-nextline-k s9-mono">NEXT / 下一站</span>
      <b class="s9-mono">${next.next.year}-${no(next.next.month)}-${no(next.next.day)}</b>
      <span class="s9-cc-nextline-name">${escText(next.name)}</span>
      ${nextMonthFlag(next) ? '<span class="s9-cc-nextline-flag">本月</span>' : ''}
    </div>
    <div class="s9-cc-months-head">
      <span>未来 12 个月 / NEXT 12 MONTHS</span>
      <span class="s9-mono">${S9.CC_SNAPSHOT.year}-${no(S9.CC_SNAPSHOT.month)} → ${S9.CC_MONTHS[11].year}-${no(S9.CC_MONTHS[11].month)}</span>
    </div>
    <div class="s9-cc-months" role="list" aria-label="未来 12 个月每月下一届站数">
      ${monthCells}
    </div>
    <div class="s9-cc-months-legend" aria-hidden="true">
      <span><i data-kind="next"></i>下一站</span>
      <span><i data-kind="now"></i>本月</span>
      <span><i data-kind="empty"></i>无赛</span>
    </div>
    <div class="s9-cc-modes-head">
      <span>模式 / MODE</span>
      <span class="s9-mono">${C.contests} 站</span>
    </div>
    <div class="s9-cc-modebar" aria-hidden="true">${modeBar}</div>
    <div class="s9-cc-modelegend">${modeLegend}</div>
    <p class="s9-cc-readout-note">${C.contests} 站取 CONTEST_CALENDAR；${C.templates} 站有模板、${C.onlyCalendar} 站仅赛历；${C.eventMonths} 个有赛月份 + ${C.blankMonths} 个空月（1 月）。月份按每站下一届开始时间归入滚动 12 个月。</p>
  </aside>`;

  const head = `<div class="s9-cc-head" ${S9.attrI(1)}>
    <div class="s9-cc-head-main">
      <span class="s9-cc-kicker s9-mono">OPERATING / CONTEST TIMETABLE</span>
      <div class="s9-cc-title-row">
        <h2 class="s9-h s9-cc-title">竞赛日历</h2>
        <span class="s9-cc-title-en s9-mono">SEASON TIMETABLE</span>
      </div>
      <p class="s9-cc-sub">全球主要竞赛 · 加入倒计时提醒</p>
      <p class="s9-cc-intro">按下一届开始时间排序：18 站从 2026 年 10 月排到 2027 年 9 月，每站只出现一次。先看下一站，再沿 2026 年尾与 2027 赛季读台账；有录入模板的 14 站可开新场次，18 站都能加入提醒。</p>
      <div class="s9-cc-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-cc-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>看下一站</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>读跨年台账</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">03</b>记两条要点</span>
      </div>
      <div class="s9-cc-tags">${F.tag('编译期')}${F.tag('SIG · LOG', { tone: 'blue' })}${F.tag('UTC 起始')}${F.tag('本地倒计时')}${F.tag('无筛选')}</div>
      <div class="s9-cc-actions-head">
        <a class="s9-cc-btn" href="#/pg_countdown" data-act="go" data-board="pg_countdown">我的倒计时 <span aria-hidden="true">→</span></a>
      </div>
      <p class="s9-cc-bound"><span class="s9-mono">SCOPE</span>赛历归本页；竞赛录入归 /contest-log，倒计时列表归 /countdown，通联竞赛总览归 /contest，年度活动归 /events。本页不录入、不计分、不筛选。</p>
      <div class="s9-cc-split" aria-label="年份切分：${S9.CC_SNAPSHOT.year} 年尾 ${C.currentYear} 站，跨年 1 月无赛，${S9.CC_SNAPSHOT.year + 1} 赛季 ${C.nextYear} 站">
        <div class="s9-cc-split-cell">
          <span class="s9-mono">${S9.CC_SNAPSHOT.year} TAIL</span>
          <b class="s9-mono">${no(C.currentYear)}</b><span>10–12 月</span>
        </div>
        <div class="s9-cc-split-cell" data-kind="break">
          <span class="s9-mono">YEAR BREAK</span>
          <b class="s9-mono">01</b><span>月无赛</span>
        </div>
        <div class="s9-cc-split-cell">
          <span class="s9-mono">${S9.CC_SNAPSHOT.year + 1} SEASON</span>
          <b class="s9-mono">${no(C.nextYear)}</b><span>2–9 月</span>
        </div>
      </div>
    </div>
    <div class="s9-cc-head-side">${readout}</div>
  </div>`;

  /* ---------- 01 赛季台账 ---------- */
  const row = (c) => {
    const tone = modeTone(c.mode);
    const isMonth = nextMonthFlag(c);
    const flag = c.isNext
      ? '<span class="s9-cc-flag s9-cc-flag--next">下一站</span>'
      : (isMonth ? '<span class="s9-cc-flag s9-cc-flag--month">本月</span>' : '');
    const open = c.contestId
      ? `<a class="s9-cc-act s9-cc-act--open" href="#/aux" data-act="go" data-board="aux" aria-label="开新场次：${escText(c.name)}">开新场次</a>`
      : '';
    const only = c.contestId
      ? ''
      : '<span class="s9-cc-only" title="没有录入模板，只能加入提醒">仅赛历</span>';
    return `<li class="s9-cc-row" data-next="${c.isNext ? '1' : '0'}" data-only="${c.contestId ? '0' : '1'}" data-tone="${tone}">
      <div class="s9-cc-date">
        <span class="s9-sr-only">${c.next.year} 年 ${c.next.month} 月 ${c.next.day} 日（${weekdayZh(c.next)}）</span>
        <span class="s9-cc-date-top" aria-hidden="true"><i class="s9-cc-date-no s9-mono">${no(c.order)}</i><span class="s9-cc-date-year s9-mono">${c.next.year}</span></span>
        <span class="s9-cc-date-main" aria-hidden="true"><b class="s9-mono">${no(c.next.month)}</b><i class="s9-mono">/</i><b class="s9-cc-date-day s9-mono">${no(c.next.day)}</b></span>
        <span class="s9-cc-date-wd s9-mono" aria-hidden="true">${weekdayEn(c.next)}</span>
        ${flag}
      </div>
      <div class="s9-cc-main">
        <div class="s9-cc-title-row">
          <h4>${escText(c.name)}</h4>
          <span class="s9-cc-mode" data-tone="${tone}"><i class="s9-cc-mode-dot" aria-hidden="true"></i>${escText(c.mode)}</span>
          ${only}
        </div>
        <div class="s9-cc-meta">
          <span><b class="s9-mono">时长</b>${c.duration * 24} 小时</span>
          <span><b class="s9-mono">交换</b>${escText(c.exchange)}</span>
        </div>
        <p class="s9-cc-desc">${escText(c.desc)}</p>
      </div>
      <div class="s9-cc-actions">
        ${open}
        <button type="button" class="s9-cc-act s9-cc-act--remind" data-act="cc-remind" data-contest-id="${escText(c.id)}" aria-label="加入提醒：${escText(c.name)}"><span aria-hidden="true">＋</span>加入提醒</button>
      </div>
    </li>`;
  };

  const groups = [
    { year: S9.CC_SNAPSHOT.year, items: S9.CC_SCHEDULE.filter(c => c.next.year === S9.CC_SNAPSHOT.year) },
    { year: S9.CC_SNAPSHOT.year + 1, items: S9.CC_SCHEDULE.filter(c => c.next.year !== S9.CC_SNAPSHOT.year) },
  ];

  const groupBlock = (g) => {
    const first = g.items[0];
    const last = g.items[g.items.length - 1];
    const range = first && last
      ? (first.next.month === last.next.month
        ? `${first.next.month} 月`
        : `${first.next.month}–${last.next.month} 月`)
      : '—';
    const cumulative = g.year === S9.CC_SNAPSHOT.year
      ? `${no(g.items.length)} / ${no(C.contests)}`
      : `${no(C.contests)} / ${no(C.contests)}`;
    return `<div class="s9-cc-year" data-year="${g.year}">
      <span class="s9-cc-year-no s9-mono">${g.year}</span>
      <span class="s9-cc-year-label">${g.year === S9.CC_SNAPSHOT.year ? `剩余 ${g.items.length} 站` : `${g.items.length} 站 · 赛季`} · ${range}</span>
      <span class="s9-cc-year-count s9-mono" title="${g.year === S9.CC_SNAPSHOT.year ? '已累计到 2026 年尾' : '台账结束'}">${cumulative}</span>
    </div>
    <ol class="s9-cc-list" start="${g.items[0] ? g.items[0].order : 1}" aria-label="${g.year} 年下一届竞赛：${g.items.map(c => c.name).join('、')}">
      ${g.items.map(row).join('')}
    </ol>`;
  };

  const yearBreak = `<div class="s9-cc-break" role="separator" aria-label="跨年：2026 年 12 月之后是 2027 年 1 月，1 月没有竞赛；下一届从 2027 年 2 月 14 日开始">
    <span class="s9-cc-break-rule" aria-hidden="true"></span>
    <div class="s9-cc-break-body">
      <span class="s9-cc-break-kicker s9-mono">YEAR BREAK / 跨年</span>
      <b class="s9-mono">2026 → 2027</b>
      <span>1 月无赛 · 下一届从 ${groups[1].items[0].next.year}-${no(groups[1].items[0].next.month)}-${no(groups[1].items[0].next.day)} 开始</span>
    </div>
    <span class="s9-cc-break-rule" aria-hidden="true"></span>
  </div>`;

  const ledger = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cc-ledger-h">全年竞赛（按下一届开始时间排序）：18 站</h3>
    <div class="s9-cc-ledger-top">
      <p class="s9-cc-ledger-kicker">全年竞赛（按下一届开始时间排序）</p>
      <p class="s9-cc-ledger-intro">每一条保留旧页的六个字段：名称 / 模式 / 日期 / 持续 / 交换 / 简介；有录入模板的给「开新场次」，全部 18 站都能「加入提醒」。第一站展开为「下一站」，其余按日期读。</p>
    </div>
    <div class="s9-cc-list-head" aria-hidden="true">
      <span>日期 / DATE</span><span>竞赛 / CONTEST</span><span>操作 / ACTIONS</span>
    </div>
    ${groupBlock(groups[0])}
    ${yearBreak}
    ${groupBlock(groups[1])}
    <div class="s9-cc-end">
      <span class="s9-cc-end-rule" aria-hidden="true"></span>
      <div class="s9-cc-end-body">
        <span class="s9-cc-end-kicker s9-mono">LEDGER END / 18 OF 18</span>
        <p>最后一条是 ${S9.CC_SCHEDULE[S9.CC_SCHEDULE.length - 1].next.year}-${no(S9.CC_SCHEDULE[S9.CC_SCHEDULE.length - 1].next.month)}-${no(S9.CC_SCHEDULE[S9.CC_SCHEDULE.length - 1].next.day)} 的 ${escText(S9.CC_SCHEDULE[S9.CC_SCHEDULE.length - 1].name)}。每站只列下一届，所以 2027 年 10–12 月的场次不在本表重复出现；它们会在本届结束后成为新的「下一届」。</p>
      </div>
    </div>
    <div class="s9-cc-ledger-foot">
      ${F.note('日期为 UTC 起始（常见规则推算），具体以主办方公告为准；「加入提醒」会把开赛时间写入倒计时，到期通过浏览器通知提醒。')}
      ${F.note(`年份分组与跨年断点只按下一届日期切分：${C.currentYear} 站在 ${S9.CC_SNAPSHOT.year} 年尾、${C.nextYear} 站在 ${S9.CC_SNAPSHOT.year + 1} 年赛季；1 月是唯一空月。`)}
    </div>
  `, { className: 's9-cc-ledger', attrs: `aria-labelledby="cc-ledger-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 赛季台账 / SEASON LEDGER', `${C.contests} 站 · 按下一届开始 · UTC · ${C.duration24} × 24h / ${C.duration48} × 48h`) })}`;

  /* ---------- 02 参赛小贴士 ---------- */
  const tips = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cc-tips-h">参赛小贴士：2 条</h3>
    <div class="s9-cc-tips-grid">
      <article class="s9-cc-tip">
        <span class="s9-cc-tip-no s9-mono" aria-hidden="true">01</span>
        <span class="s9-cc-tip-tag s9-mono">CQ TEST</span>
        <p>竞赛常用「CQ TEST」呼叫，回答前先听清对方守听频率（如 UP 5）。</p>
      </article>
      <article class="s9-cc-tip">
        <span class="s9-cc-tip-no s9-mono" aria-hidden="true">02</span>
        <span class="s9-cc-tip-tag s9-mono">CABRILLO</span>
        <p>赛后可到「竞赛录入」快速记录，并一键导出 Cabrillo 日志提交。</p>
      </article>
    </div>
    <div class="s9-cc-tips-foot">
      <a class="s9-cc-link" href="#/aux" data-act="go" data-board="aux">前往竞赛录入 →</a>
      ${F.note('两条正文逐字取产品文案；CQ TEST / CABRILLO 是从正文摘出的词，不是新步骤或检查项。')}
    </div>
  `, { className: 's9-cc-tips', attrs: `aria-labelledby="cc-tips-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 参赛小贴士 / FIELD NOTES', `${C.tips} 条 · 原文照录 · 1 个入口`) })}`;

  /* ---------- 页尾：外壳确实不追加 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="cc-after-h">页尾：自测、相关主题与溯源都未登记</h3>
    <div class="s9-cc-after-body">
      <div class="s9-cc-after-cell">
        <div class="s9-cc-after-head"><span class="s9-cc-after-no s9-mono" aria-hidden="true">01</span><span class="s9-cc-after-flag s9-mono">未登记</span></div>
        <div class="s9-cc-after-figure"><span class="s9-cc-after-num s9-mono">0</span><span class="s9-cc-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/contest-calendar 不在 topic_quiz::TOPIC_TOPS 的映射表里，TopicQuiz 整块不出现；这不是空态错误，也不是候选不足。</p>
      </div>
      <div class="s9-cc-after-cell">
        <div class="s9-cc-after-head"><span class="s9-cc-after-no s9-mono" aria-hidden="true">02</span><span class="s9-cc-after-flag s9-mono">未登记</span></div>
        <div class="s9-cc-after-figure"><span class="s9-cc-after-num s9-mono">0</span><span class="s9-cc-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <p class="s9-note">related::RELATED 没有 /contest-calendar 条目，RelatedTopics 不渲染；相邻页入口由页内文案与赛历动作承担。</p>
      </div>
      <div class="s9-cc-after-cell">
        <div class="s9-cc-after-head"><span class="s9-cc-after-no s9-mono" aria-hidden="true">03</span><span class="s9-cc-after-flag s9-mono">未挂载</span></div>
        <div class="s9-cc-after-figure"><span class="s9-cc-after-num s9-mono">0</span><span class="s9-cc-after-unit s9-mono">行</span></div>
        <h4>溯源</h4>
        <p class="s9-note">ContestCalendarPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」，也不补一个假来源。</p>
      </div>
    </div>
    <div class="s9-cc-after-foot">${F.note('产品页以参赛小贴士卡结束；本板只标页尾位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-cc-after', attrs: `aria-labelledby="cc-after-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '路由外壳 · 自测 0 · 相关 0 · 无溯源') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-cc-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-cc-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-cc-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-cc-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右读数；台账 92px 日期 + 主文 + 132px 操作；小贴士 2 列；页尾 3 格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，读数整宽；台账 84px 日期 + 主文 + 120px 操作；小贴士 2 列；页尾 3 格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；月份矩阵 6 列 × 2 行；台账单列：日期行 + 主文 + 操作整宽；小贴士与页尾 1 列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳追加', '自测 0 / 相关 0 / 溯源 0；本页以参赛小贴士结束，不画假题面与假链接。', 'after')}
    </div>
    <div class="s9-cc-states">
      <div class="s9-cc-state">
        <span class="s9-cc-state-key s9-mono">下一站 · 第 01 行</span>
        <p>CQ WW SSB · 2026-10-24 · 本月 · 48 小时 · 交换 CQ 分区；行底色与左侧橙线只标「下一站」。</p>
      </div>
      <div class="s9-cc-state">
        <span class="s9-cc-state-key s9-mono">仅赛历 · 4 站</span>
        <p>CQ WPX RTTY / ARRL Field Day / CQ WW RTTY / ARRL 十米竞赛：没有录入模板，不画「开新场次」，只留「加入提醒」。</p>
      </div>
      <div class="s9-cc-state">
        <span class="s9-cc-state-key s9-mono">跨年 · 2026 → 2027</span>
        <p>12 月 12 日之后直接到 2 月 14 日；1 月空档由断点条与月份矩阵的「—」共同说明。</p>
      </div>
      <div class="s9-cc-state">
        <span class="s9-cc-state-key s9-mono">加入提醒 · 演示态</span>
        <p>按钮只演示产品 Toast「已把「竞赛：名称」加入倒计时提醒」，不写真实 countdowns；产品页才落盘。</p>
      </div>
    </div>
    <div class="s9-cc-layouts-foot">${F.note('本页只有一类时间输入：本机 UTC 日期（决定每站下一届与排序）。设计板冻结在 2026-10-20 09:00 UTC；产品页读实时值。没有加载 / 错误 / 空态，也没有筛选、详情、收藏、导出或第二个题库。')}</div>
  `, { className: 's9-cc-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 4 个行状态') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-cc-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '竞赛日历 · 日志 · 竞赛 · 签名 Log', 'crates/core/src/registry.rs', F.badge('已登记', 'accent')],
          [F.mono('赛历条目'), `${C.contests} 站 × 7 字段 + contest_id`, 'contest_calendar.rs::CONTEST_CALENDAR', F.badge('静态数据', 'accent')],
          [F.mono('下一届'), '今年月日不早于今天 → 今年，否则明年', 'next_start()', F.badge('本机 UTC')],
          [F.mono('排序'), '按 (year, month, day) 升序；同日按 core 原序稳定', '页面 sort_by_key', F.badge('稳定排序')],
          [F.mono('可开场次'), `${C.templates} 站有 contest_id → /contest-log?contest=`, 'CONTEST_CALENDAR.contest_id', F.badge('静态数据', 'accent')],
          [F.mono('仅赛历'), `${C.onlyCalendar} 站无模板：不画开新场次，只保留加入提醒`, 'contest_id = None', F.badge('静态数据')],
          [F.mono('加入提醒'), `写 countdowns：标题「竞赛：名称」，目标为下一届开始日 UTC 零点；弹成功 Toast`, 'countdown.rs::add_countdown + contest.json', F.badge('本地写操作')],
          [F.mono('我的倒计时'), '页头入口 → /countdown', 'contest.my-countdowns', F.badge('外壳动作')],
          [F.mono('参赛小贴士'), `${C.tips} 条原文 + 摘词 tag`, 'contest.json::contest-tips', F.badge('静态数据', 'accent')],
          [F.mono('录入入口'), '小贴士卡底部 → /contest-log', 'contest.go-to-contest-logging', F.badge('外壳动作')],
          [F.mono('页尾自测'), '0 题：/contest-calendar 未登记 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS', F.badge('外壳缺席')],
          [F.mono('相关主题'), '0 条：RELATED 无 /contest-calendar 条目', 'related::RELATED', F.badge('外壳缺席')],
          [F.mono('溯源'), '0 行：ContestCalendarPage 未挂 ProvenanceNote', 'crates/app/src/pages/contest_calendar.rs', F.badge('外壳缺席')],
          [F.mono('站内搜索'), '路由入口 1 条；正文未单独入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '标题 / 文案走 t()；站名 / 模式 / 说明经 core_text_tracked', 'data/i18n/{zh,en,es}/contest.json', F.badge('译文层')],
          [F.mono('空态策略'), `${C.contests} 站恒非空；无本地提醒时只显示赛历；无加载 / 错误态`, '编译期常量 + 本机日期', F.badge('无空态')],
          [F.mono('写入边界'), '不写 URL / 不发请求；只有「加入提醒」写 localStorage', '页面主体只读', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('月份矩阵、年份分组、跨年断点、序号、下一站旗、模式色与「仅赛历」都是版式层：数据只有 18 站 × 7 字段 + contest_id 与 2 条小贴士；派生层不改写任何读数。')}
    ${F.note('本页不引用 crates/core/src/contest.rs 的记分模板、乘数或场次存档：那是 /contest-log 的竞赛录入，不属于本页。')}
  `, { className: 's9-cc-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = `${F.panel('', '', `
    <div class="s9-cc-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(
        ['维度', '旧页', '新页', '依据'],
        [
          ['第一屏', '页头 + 列表第一行；没有赛历读数', '页头 + 18 / 14 / 11 / 4 读数 + 12 个月矩阵 + 模式构成 + 下一站', 'CONTEST_CALENDAR + next_start'],
          ['列表', '18 行平铺，日期埋在「YYYY 年 M 月 D 日 · 持续 · 交换」一句里', '01 赛季台账：日期块 + 年份分组 + 跨年断点 + 下一站行 + 连续序号', '同一 18 条，不改写'],
          ['排序', '按下一届开始时间升序', '同序；并把「每站只列下一届」写清，避免误读为日历年', 'next_start()'],
          ['操作', '14 个「开新场次」+ 18 个「加入提醒」摊在行尾', '操作列固定宽度；无模板的 4 站标「仅赛历」，不画假按钮', 'contest_id'],
          ['要点', '2 条圆点 + 前往竞赛录入', '2 张编号便条 + CQ TEST / CABRILLO 摘词 + 同一入口', 'contest-tips'],
          ['页尾', '以小贴士卡结束，没有说明', '页尾三格写 0 / 0 / 0，说明不是加载失败', 'topic_quiz / related / provenance'],
          ['能力', '无筛选 / 搜索 / 详情 / 收藏 / 导出 / 进度', '同样没有；新增的都是只读版式派生', '功能基线'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('旧页是一张 18 行等权长表，读者要逐行读日期；新页把「时间」提成主轴：先给下一站，再把 2026 年尾与 2027 赛季摊开，最后给两条要点。')}
  `, { className: 's9-cc-changed', rawBody: true, head: F.panelHead('改版对照 / CHANGED', '功能一条不加，只重排阅读顺序') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-cc-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 赛季台账 → 02 参赛小贴士 → 页尾 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.contests} 站 + ${C.templates} 个开新场次 + ${C.remind} 个加入提醒 + ${C.tips} 条小贴士 + 滚动 12 个月；无筛选 / 详情 / 输入 / 判分 / 导出。`],
          ['相邻页面', '/contest 是通联竞赛总览；/contest-log 是竞赛快速录入；/countdown 是倒计时列表；/events 是年度活动；/cabrillo 是日志格式。本页只做赛历与提醒。'],
          ['覆盖路由', '/contest-calendar · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-cc-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-LOG', 'log 族 · 静态赛历 + 本地提醒') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-cc-page" data-route-board="pg_contest_calendar" data-sig="log" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${ledger}
    ${tips}
    ${after}
    ${layouts}
    ${contractPanel}
    ${changed}
    ${family}
  </div>`;
};
