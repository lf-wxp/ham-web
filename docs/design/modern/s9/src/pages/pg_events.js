/* S9 CONSOLE · s9/src/pages/pg_events.js · 活动日历（/events）页面级板
   功能基线：crates/app/src/pages/events.rs
   + crates/core/src/events.rs::HAM_EVENTS（10 场 × 8 字段：名称 / 类别 / 月 / 日 / 持续 / 地点 / 官网 / 简介）
   + crates/core/src/events.rs::next_start（按下一届开始时间排序）
   + crates/app/src/components/meteor_shower_section.rs + crates/core/src/meteor_showers.rs::timetable
   + 页面常量 TRACKING_LINKS（6 条）
   + 路由外壳追加的「相关主题」3 条。
   版面：页头（身份 + 下一场闸门）→ 01 年度轨道（未来 12 个月）
        → 02 活动账本（10 场，按下一届开始时间 + 季度分组）
        → 03 流星窗口（7 场，30 天窗口）→ 04 追踪入口（6 条）→ 05 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。
   设计板冻结在 2026-12-12 12:00 UTC：十场下一届都落在 2027 年；
   流星窗口正好是双子座（2 天后）、小熊座（10 天）、后发座（11 天）、象限仪座（22 天）
   与三场「峰值已过、仍在活动」的 7 行，和 e2e/tests/meteor_showers.spec.ts 的快照一致。
   页面本身没有输入、筛选、排序、详情、收藏、搜索或请求；唯一写操作是「加入提醒」写 /countdown。
   真实口径与差异见 docs/design/modern/s9-events-page-redesign.md。 */

/* crates/core/src/events.rs::HAM_EVENTS（10 条，八字段逐字照录）。
   short 只服务 01 年度轨道的窄格；全名、简介与地点仍在上方字段和 02 账本里。 */
S9.EV_EVENTS = [
  {
    id: 'winter-field-day',
    name: '冬季野外设台日',
    kind: '通联活动',
    month: 1,
    day: 25,
    duration: 1,
    location: '全球',
    source: '',
    desc: '冬季户外架台与应急通信演练（Winter Field Day）。',
    short: '冬季',
  },
  {
    id: 'parks-on-the-air',
    name: 'POTA 支持公园日',
    kind: '通联活动',
    month: 4,
    day: 18,
    duration: 2,
    location: '全球',
    source: '',
    desc: '在公园设台通联的全球性活动，详见「SOTA / POTA」。',
    short: 'POTA',
  },
  {
    id: 'hamvention',
    name: 'Dayton Hamvention',
    kind: '展会 · 火腿节',
    month: 5,
    day: 21,
    duration: 3,
    location: '美国 · 俄亥俄州 Xenia',
    source: 'https://hamvention.org/',
    desc: '全球规模最大的业余无线电展销会，每年 5 月第 3 个周末。',
    short: 'Dayton',
  },
  {
    id: 'museum-ships',
    name: '博物馆舰船周末',
    kind: '通联活动',
    month: 6,
    day: 6,
    duration: 2,
    location: '全球',
    source: '',
    desc: '在退役军舰、潜艇上设台通联的年度活动。',
    short: '舰船',
  },
  {
    id: 'ham-radio',
    name: 'HAM RADIO Friedrichshafen',
    kind: '展会 · 火腿节',
    month: 6,
    day: 25,
    duration: 3,
    location: '德国 · 腓特烈港',
    source: 'https://www.hamradio-friedrichshafen.de/',
    desc: '欧洲最大的业余无线电展会。',
    short: 'HAM',
  },
  {
    id: 'field-day',
    name: 'ARRL Field Day',
    kind: '通联活动',
    month: 6,
    day: 26,
    duration: 1,
    location: '全球',
    source: '',
    desc: '北美最大的野外应急设台演练，连续 24 小时通联。',
    short: 'Field',
  },
  {
    id: 'iota-contest',
    name: 'IOTA 海岛通联活动',
    kind: '通联活动',
    month: 7,
    day: 25,
    duration: 1,
    location: '全球海岛',
    source: '',
    desc: '海岛通联（Islands on the Air）年度活动，详见「IOTA」。',
    short: 'IOTA',
  },
  {
    id: 'lighthouse-weekend',
    name: '灯塔与灯船周末',
    kind: '通联活动',
    month: 8,
    day: 15,
    duration: 2,
    location: '全球',
    source: '',
    desc: '在世界各地灯塔、灯船设台通联的年度活动。',
    short: '灯塔',
  },
  {
    id: 'tokyo-ham-fair',
    name: '东京 Ham Fair',
    kind: '展会 · 火腿节',
    month: 8,
    day: 22,
    duration: 2,
    location: '日本 · 东京',
    source: 'https://www.jarl.org/',
    desc: '日本 JARL 主办，亚洲最具规模的业余无线电展。',
    short: '东京',
  },
  {
    id: 'jota',
    name: 'JOTA 空中大露营',
    kind: '通联活动',
    month: 10,
    day: 17,
    duration: 1,
    location: '全球',
    source: '',
    desc: '童子军与业余无线电爱好者通过电台交流的年度活动。',
    short: 'JOTA',
  },
];

/* crates/app/src/pages/events.rs::TRACKING_LINKS（6 条，名称 / 说明逐字照录）。
   board 只给设计板内部跳转用，不是产品字段。 */
S9.EV_FOLLOW = [
  {
    name: '竞赛日历',
    desc: '全球主要竞赛的开赛时间，可一键加入提醒。',
    board: 'pg_contest_calendar',
  },
  {
    name: 'DX 远征',
    desc: '远征的玩法、波段与追逐技巧。',
    board: 'pg_dxpedition',
  },
  {
    name: 'DX 实时热点',
    desc: '实时查看当前正在呼叫的远征电台。',
    board: 'pg_dx_spots',
  },
  {
    name: 'IOTA 海岛通联',
    desc: '海岛编号与海岛通联活动。',
    board: 'pg_iota',
  },
  {
    name: 'SOTA / POTA',
    desc: '山顶与公园活动，含编号查询。',
    board: 'pg_portable',
  },
  {
    name: 'DXCC 稀有度榜单',
    desc: '最稀有的实体，远征多奔这些目标。',
    board: 'pg_most_wanted',
  },
];

/* crates/core/src/related.rs::RELATED['/events']（3 条，顺序即外壳展示顺序）。 */
S9.EV_RELATED = [
  { label: '竞赛日历', board: 'pg_contest_calendar' },
  { label: 'DX 远征', board: 'pg_dxpedition' },
  { label: 'SOTA / POTA', board: 'pg_portable' },
];

/* 设计板快照：产品页读本机 UTC 日期；板内冻结在 2026-12-12 12:00 UTC，
   与 meteor_showers.spec.ts 的 7 行快照同一天。 */
S9.EV_SNAPSHOT = {
  iso: '2026-12-12T12:00:00Z',
  label: '2026-12-12 12:00 UTC',
  year: 2026,
  month: 12,
  day: 12,
};

/* 与 events.rs::next_start 同式：今年的月 / 日不早于今天就算今年，否则落到明年。 */
S9.evNextStart = (e, today) => {
  const thisYear = [today.year, e.month, e.day];
  const now = [today.year, today.month, today.day];
  const after = thisYear[1] > now[1] || (thisYear[1] === now[1] && thisYear[2] >= now[2]);
  return { year: today.year + (after ? 0 : 1), month: e.month, day: e.day };
};

/* 与 meteor_showers.rs::timetable((2026,12,12), 30) 同值：
   4 场 30 天内到峰值 + 3 场峰值已过但仍在活动期；顺序按 (days, code)。 */
S9.EV_METEORS = [
  { name: '双子座流星雨', en: 'Geminids', code: 'GEM', peak: [12, 14], zhr: 150, active: true, passed: false, days: 2 },
  { name: '小熊座流星雨', en: 'Ursids', code: 'URS', peak: [12, 22], zhr: 10, active: false, passed: false, days: 10 },
  { name: '后发座贝伦尼斯流星雨', en: 'Comae Berenicids', code: 'COM', peak: [12, 23], zhr: 3, active: true, passed: false, days: 11 },
  { name: '象限仪座流星雨', en: 'Quadrantids', code: 'QUA', peak: [1, 3], zhr: 80, active: false, passed: false, days: 22 },
  { name: '船尾座–船帆座流星雨', en: 'Puppid-Velids', code: 'PUP', peak: [12, 7], zhr: 10, active: true, passed: true, days: 360 },
  { name: '长蛇座 σ 流星雨', en: 'Sigma-Hydrids', code: 'HYD', peak: [12, 9], zhr: 7, active: true, passed: true, days: 362 },
  { name: '麒麟座流星雨', en: 'Monocerotids', code: 'MON', peak: [12, 9], zhr: 3, active: true, passed: true, days: 362 },
];

S9.evPad = (n) => String(n).padStart(2, '0');

S9.evMonthDay = (m, d) => `${m}/${d}`;

/* 调度：按下一届开始时间排序，并算出距快照日期的天数、未来 12 个月中的偏移与季度。 */
S9.evSchedule = () => {
  const base = Date.UTC(2026, 11, 12);
  return S9.EV_EVENTS
    .map((e) => {
      const next = S9.evNextStart(e, S9.EV_SNAPSHOT);
      const days = Math.round((Date.UTC(next.year, next.month - 1, next.day) - base) / 86_400_000);
      const offset = (next.year - S9.EV_SNAPSHOT.year) * 12 + (next.month - S9.EV_SNAPSHOT.month);
      return { ...e, next, days, offset, quarter: Math.ceil(next.month / 3) };
    })
    .sort((a, b) => (a.days - b.days) || (a.next.month - b.next.month) || (a.next.day - b.next.day));
};

S9.EV_SCHEDULE = S9.evSchedule();
S9.EV_NEXT = S9.EV_SCHEDULE[0];

/* 未来 12 个月（从快照月 2026-12 起）：空月也保留，轨道不是日历年。 */
S9.EV_MONTHS = Array.from({ length: 12 }, (_, i) => {
  const index = S9.EV_SNAPSHOT.year * 12 + (S9.EV_SNAPSHOT.month - 1) + i;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return {
    i,
    year,
    month,
    no: S9.evPad(month),
    now: i === 0,
    items: S9.EV_SCHEDULE.filter(e => e.next.year === year && e.next.month === month),
  };
});

/* 按 S9.EV_SCHEDULE 的日期顺序切成连续季度段：季度只按下一届所在月份分组，
   但季度段本身保持时间顺序；跨年时可能出现多个同名季度段（如 2027 Q3 与 2028 Q3）。
   不能固定按 Q1–Q4 重排，否则下一届落到次年的 Q1 会排到本年 Q2–Q4 前面。 */
S9.EV_QUARTERS = S9.EV_SCHEDULE.reduce((groups, e) => {
  const last = groups[groups.length - 1];
  if (last && last.q === e.quarter) {
    last.items.push(e);
  } else {
    groups.push({ q: e.quarter, items: [e] });
  }
  return groups;
}, []).map(({ q, items }) => ({
  q,
  label: `Q${q}`,
  from: (q - 1) * 3 + 1,
  to: q * 3,
  items,
  years: [...new Set(items.map(e => e.next.year))].join(' / '),
}));

S9.EV_COUNT = {
  events: S9.EV_EVENTS.length,
  kinds: new Set(S9.EV_EVENTS.map(e => e.kind)).size,
  expo: S9.EV_EVENTS.filter(e => e.kind === '展会 · 火腿节').length,
  onAir: S9.EV_EVENTS.filter(e => e.kind === '通联活动').length,
  months: new Set(S9.EV_SCHEDULE.map(e => `${e.next.year}-${e.next.month}`)).size,
  blankMonths: 12 - new Set(S9.EV_SCHEDULE.map(e => `${e.next.year}-${e.next.month}`)).size,
  sources: S9.EV_EVENTS.filter(e => e.source).length,
  meteors: S9.EV_METEORS.length,
  meteorUpcoming: S9.EV_METEORS.filter(m => !m.passed).length,
  meteorPassed: S9.EV_METEORS.filter(m => m.passed).length,
  meteorActive: S9.EV_METEORS.filter(m => m.active).length,
  follow: S9.EV_FOLLOW.length,
  related: S9.EV_RELATED.length,
  quiz: 0,
  search: S9.EV_EVENTS.length,
  dday: S9.EV_NEXT.days,
};

/* 页面动作：设计板只演示 Toast，不写真实 /countdown；产品会把「活动：名称」写进倒计时。 */
S9.evRemind = (id, el) => {
  const ev = S9.EV_EVENTS.find(e => e.id === id);
  if (!ev) return;
  S9.toast(`已把「${ev.name}」加入倒计时提醒 · 板内演示`);
  if (el) {
    el.dataset.state = 'done';
    window.setTimeout(() => {
      if (el.isConnected) el.dataset.state = 'idle';
    }, S9.motion.toastDwell);
  }
};

S9.B.pg_events = () => {
  const C = S9.EV_COUNT;
  const next = S9.EV_NEXT;
  const contract = S9.routeDataContract('/events', 'operating');

  const kindTone = (kind) => (kind === '展会 · 火腿节' ? 'accent' : 'blue');
  const monthEn = (m) => ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][m - 1];

  /* ---------- 页头：身份 + 下一场闸门 ---------- */
  const gateMonths = S9.EV_MONTHS.map((m, i) => `<span class="s9-ev-gate-tick" data-now="${m.now ? '1' : '0'}" data-next="${i === next.offset ? '1' : '0'}" title="${m.year}-${S9.evPad(m.month)}"></span>`).join('');

  const gate = `<aside class="s9-ev-gate" data-tone="accent" aria-label="下一场活动：${next.next.year} 年 ${next.next.month} 月 ${next.next.day} 日，${escText(next.name)}，${C.dday} 天后">
    <div class="s9-ev-gate-head">
      <span class="s9-ev-gate-kicker s9-mono">NEXT EVENT / 下一场</span>
      <span class="s9-ev-gate-dday s9-mono">D-${C.dday}</span>
    </div>
    <div class="s9-ev-gate-year s9-mono">${next.next.year} 年 ${next.next.month} 月</div>
    <div class="s9-ev-gate-date" aria-hidden="true">
      <b class="s9-mono">${S9.evPad(next.next.month)}</b><i class="s9-mono">/</i><b class="s9-mono">${S9.evPad(next.next.day)}</b>
    </div>
    <h3 class="s9-ev-gate-name">${escText(next.name)}</h3>
    <div class="s9-ev-gate-meta">
      <span class="s9-ev-gate-kind" data-tone="${kindTone(next.kind)}">${escText(next.kind)}</span>
      <span>${escText(next.location)}</span>
      <span>${next.duration} 天</span>
    </div>
    <div class="s9-ev-gate-months" aria-hidden="true">${gateMonths}</div>
    <div class="s9-ev-gate-foot">
      <span class="s9-mono">2026-12 → ${next.next.year}-${S9.evPad(next.next.month)}</span>
      <span class="s9-mono">按 UTC 日期差</span>
    </div>
    <p class="s9-ev-gate-note">十场活动按下一届开始时间排序；第 1 条落到 ${next.next.year} 年 ${next.next.month} 月 ${next.next.day} 日，距快照 ${C.dday} 天。设计板冻结 ${S9.EV_SNAPSHOT.label}；产品读本机 UTC 日期。</p>
  </aside>`;

  const head = `<div class="s9-ev-head" ${S9.attrI(1)}>
    <div class="s9-ev-head-main">
      <span class="s9-ev-kicker s9-mono">OPERATING / ANNUAL ALMANAC</span>
      <div class="s9-ev-title-row">
        <h2 class="s9-h s9-ev-title">活动日历</h2>
        <span class="s9-ev-title-en s9-mono">EVENT CALENDAR</span>
        <span class="s9-ev-head-count s9-mono"><span>${C.events} 场活动<i>·</i></span><span>${C.kinds} 类<i>·</i></span><span>${C.months} 个月有活动<i>·</i></span><span>${C.meteors} 场流星雨<i>·</i></span><span>${C.follow} 个延伸入口</span></span>
      </div>
      <p class="s9-ev-sub">展会 · 火腿节 · 年度通联活动</p>
      <p class="s9-ev-intro">按下一届开始时间排序：先看最近一场，再沿未来 12 个月读全年十场；流星只列正在活动或 30 天内到峰值的场次。页面主体只读，唯一的写操作是「加入提醒」把开始时间写入 /countdown（标题「活动：…」）；官网指向主办方，竞赛日历与我的倒计时在页头。</p>
      <div class="s9-ev-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-ev-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>看年轨</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>读账本</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">03</b>守流星</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">04</b>追远征</span>
      </div>
      <div class="s9-ev-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · LOG', { tone: 'blue' })}${F.tag('LOCAL REMINDER · 本地倒计时')}${F.tag('NO FILTER · 无筛选')}</div>
      <div class="s9-ev-actions">
        <a class="s9-ev-btn" href="#/pg_contest_calendar" data-act="go" data-board="pg_contest_calendar">竞赛日历 <span aria-hidden="true">→</span></a>
        <a class="s9-ev-btn" href="#/pg_countdown" data-act="go" data-board="pg_countdown">我的倒计时 <span aria-hidden="true">→</span></a>
      </div>
      <p class="s9-ev-bound"><span class="s9-mono">SCOPE</span>赛事日程归 /contest-calendar；倒计时列表归 /countdown；DX 远征、海岛、山野与稀有度分别归 /dxpedition、/iota、/portable、/most-wanted。本页只做年度活动与流星窗口。</p>
    </div>
    <div class="s9-ev-head-side">${gate}</div>
  </div>`;

  /* ---------- 01 年度轨道：未来 12 个月 ---------- */
  const railMonth = (m) => {
    const chips = m.items.length
      ? m.items.map((e) => {
        const isNext = e.id === next.id;
        return `<span class="s9-ev-chip" data-tone="${kindTone(e.kind)}" data-next="${isNext ? '1' : '0'}">${escText(e.short)}${isNext ? '<i class="s9-mono">NEXT</i>' : ''}</span>`;
      }).join('')
      : '<span class="s9-ev-month-empty">—</span>';
    const label = m.items.length
      ? `${m.year} 年 ${m.month} 月：${m.items.map(e => e.name).join('、')}${m.now ? '；现在' : ''}`
      : `${m.year} 年 ${m.month} 月：无活动${m.now ? '；现在' : ''}`;
    return `<li class="s9-ev-month" data-has="${m.items.length ? '1' : '0'}" data-now="${m.now ? '1' : '0'}" data-next="${m.items.some(e => e.id === next.id) ? '1' : '0'}" aria-label="${escText(label)}">
      <div class="s9-ev-month-head">
        <span class="s9-ev-month-no s9-mono">${m.no}</span>
        <span class="s9-ev-month-year s9-mono">${m.year}</span>
        ${m.now ? '<span class="s9-ev-month-flag">现在</span>' : ''}
      </div>
      <div class="s9-ev-month-chips" aria-hidden="true">${chips}</div>
      <span class="s9-ev-month-count s9-mono" aria-hidden="true">${m.items.length ? `${m.items.length} 场` : ''}</span>
    </li>`;
  };

  const rail = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ev-rail-h">未来 12 个月的活动分布：从 2026 年 12 月到 2027 年 11 月</h3>
    <div class="s9-ev-rail-top">
      <div class="s9-ev-kindbar" aria-label="类别计数">
        <span data-tone="accent"><i aria-hidden="true"></i>展会 · 火腿节 <b class="s9-mono">${C.expo}</b></span>
        <span data-tone="blue"><i aria-hidden="true"></i>通联活动 <b class="s9-mono">${C.onAir}</b></span>
      </div>
      <p class="s9-ev-rail-now s9-mono">NOW ${S9.EV_SNAPSHOT.year}-${S9.evPad(S9.EV_SNAPSHOT.month)}-${S9.evPad(S9.EV_SNAPSHOT.day)} · NEXT ${next.next.year}-${S9.evPad(next.next.month)}-${S9.evPad(next.next.day)}</p>
    </div>
    <ol class="s9-ev-rail" aria-label="未来 12 个月的活动">
      ${S9.EV_MONTHS.map(railMonth).join('')}
    </ol>
    <div class="s9-ev-rail-legend">
      <span><i class="s9-ev-legend-swatch" data-tone="accent"></i>展会 · 火腿节</span>
      <span><i class="s9-ev-legend-swatch" data-tone="blue"></i>通联活动</span>
      <span><i class="s9-ev-legend-swatch" data-tone="gold"></i>现在 / 下一场</span>
      <span class="s9-ev-rail-legend-note">短名只服务轨道；全名、简介与地点见 02。</span>
    </div>
    <div class="s9-ev-rail-foot">${F.note(`月份取每场下一届开始时间；轨道是「从快照月起未来 12 个月」的滚动窗，不是日历年。${C.blankMonths} 个空月保留：12 月现在没有活动，2 / 3 / 9 / 11 月也没有。十场都在窗内各出现一次。`)}</div>
  `, { className: 's9-ev-rail-panel', attrs: `aria-labelledby="ev-rail-h" ${S9.attrI(2)}`, flush: true, tag: 'section', head: F.panelHead('01 年度轨道 / YEAR RAIL', `未来 12 个月 · ${C.months} 个月有活动 · ${C.blankMonths} 个空月`) })}`;

  /* ---------- 02 活动账本 ---------- */
  const eventEntry = (e) => {
    const isNext = e.id === next.id;
    const date = `${e.next.year} 年 ${e.next.month} 月 ${e.next.day} 日`;
    const source = e.source
      ? `<a class="s9-ev-act s9-ev-act--link" href="${escText(e.source)}" target="_blank" rel="noopener noreferrer" aria-label="官网：${escText(e.name)}（在新窗口打开）">官网 <span aria-hidden="true">↗</span></a>`
      : '';
    return `<li class="s9-ev-entry" data-tone="${kindTone(e.kind)}" data-next="${isNext ? '1' : '0'}" data-id="${escText(e.id)}">
      <div class="s9-ev-date">
        <span class="s9-sr-only">${escText(date)}</span>
        <span class="s9-ev-date-year s9-mono" aria-hidden="true">${e.next.year}</span>
        <span class="s9-ev-date-main" aria-hidden="true"><b class="s9-mono">${S9.evPad(e.next.month)}</b><i class="s9-mono">/</i><b class="s9-ev-date-day s9-mono">${S9.evPad(e.next.day)}</b></span>
        <span class="s9-ev-date-month s9-mono" aria-hidden="true">${monthEn(e.next.month)}</span>
        ${isNext ? `<span class="s9-ev-date-flag s9-mono" aria-hidden="true">D-${e.days}</span>` : ''}
      </div>
      <div class="s9-ev-entry-main">
        <div class="s9-ev-entry-title">
          <h4>${escText(e.name)}</h4>
          <span class="s9-ev-kind" data-tone="${kindTone(e.kind)}">${escText(e.kind)}</span>
          ${isNext ? '<span class="s9-ev-nextflag">下一场</span>' : ''}
        </div>
        <div class="s9-ev-entry-meta">
          <span><b class="s9-mono">持续</b> ${e.duration} 天</span>
          <span><b class="s9-mono">地点</b> ${escText(e.location)}</span>
        </div>
        <p class="s9-ev-entry-desc">${escText(e.desc)}</p>
      </div>
      <div class="s9-ev-entry-actions">
        ${source}
        <button type="button" class="s9-ev-act s9-ev-act--remind" data-act="ev-remind" data-event-id="${escText(e.id)}" aria-label="加入提醒：${escText(e.name)}"><span aria-hidden="true">＋</span>加入提醒</button>
      </div>
    </li>`;
  };

  const ledger = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ev-ledger-h">全年活动（按下一届开始时间排序）：10 场</h3>
    <div class="s9-ev-ledger-head">
      <p class="s9-ev-ledger-kicker">全年活动（按下一届开始时间排序）</p>
      <p class="s9-ev-ledger-intro">每一条保留旧页的六个字段：名称 / 类别 / 日期 / 持续 / 地点 / 简介；有官网的给官网，没有官网的不画假链接。「加入提醒」仍是唯一的写操作。</p>
    </div>
    <div class="s9-ev-quarters">
      ${S9.EV_QUARTERS.map((q) => `<div class="s9-ev-quarter">
        <div class="s9-ev-quarter-head">
          <span class="s9-ev-quarter-q s9-mono">${q.label}</span>
          <span class="s9-ev-quarter-range s9-mono">${q.years} · ${q.from}–${q.to} 月</span>
          <span class="s9-ev-quarter-count s9-mono">${q.items.length} 场</span>
        </div>
        <ol class="s9-ev-list">
          ${q.items.length ? q.items.map(eventEntry).join('') : '<li class="s9-ev-quarter-empty">这一季没有下一届。</li>'}
        </ol>
      </div>`).join('')}
    </div>
    <div class="s9-ev-ledger-foot">
      ${F.note('日期为每年常见安排（多在周末，逐年浮动），以主办方公告为准；「加入提醒」会把开始时间写入倒计时，到期通过浏览器通知提醒。')}
      ${F.note(`季度按下一届所在月份分成 Q1–Q4，并按下一届开始时间依次排列（跨年时季度标可再次出现）；组内按日期升序。十场在快照日全部落到 ${next.next.year} 年，是「下一届」口径，不是把 2026 年已过场次删掉。`)}
    </div>
  `, { className: 's9-ev-ledger', attrs: `aria-labelledby="ev-ledger-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('02 活动账本 / EVENT LEDGER', `${C.events} 场 · 按下一届开始时间 · 官网 ${C.sources} · 加入提醒 ${C.events}`) })}`;

  /* ---------- 03 流星窗口 ---------- */
  /* 30 天标尺只标峰值未过且在 30 天内（非 passed）的场次；正在活动、峰值在窗口外的
     场次只留在时刻表里，不钉到标尺 100%。 */
  const skyDots = S9.EV_METEORS.filter(m => !m.passed && m.days <= 30);
  const skyMarkers = skyDots
    .map((m) => `<i class="s9-ev-sky-dot" style="left:${(m.days / 30 * 100).toFixed(2)}%" title="${escText(m.name)}：${m.days} 天后"></i>`)
    .join('');
  const skyLegend = skyDots
    .map(m => `<span><b class="s9-mono">${S9.evMonthDay(m.peak[0], m.peak[1])}</b>${escText(m.name)}<i class="s9-mono">${m.days} 天后</i></span>`)
    .join('');
  const passed = S9.EV_METEORS.filter(m => m.passed)
    .map(m => `<span class="s9-ev-passed-item"><b class="s9-mono">${S9.evMonthDay(m.peak[0], m.peak[1])}</b>${escText(m.name)}</span>`)
    .join('');

  const meteorRow = (m, i) => {
    const peakCopy = m.passed
      ? `峰值已过（${S9.evMonthDay(m.peak[0], m.peak[1])}）`
      : `峰值 ${S9.evMonthDay(m.peak[0], m.peak[1])}（${m.days} 天后）`;
    return `<li class="s9-ev-meteor" data-state="${m.passed ? 'passed' : 'upcoming'}" data-active="${m.active ? '1' : '0'}">
      <span class="s9-ev-meteor-no s9-mono" aria-hidden="true">${S9.evPad(i + 1)}</span>
      <div class="s9-ev-meteor-name">
        <h4>${escText(m.name)}</h4>
        <span class="s9-ev-meteor-en s9-mono">${escText(m.en)}</span>
        ${m.active ? '<span class="s9-ev-meteor-active">正在活动</span>' : ''}
      </div>
      <div class="s9-ev-meteor-peak" aria-label="${escText(peakCopy)}">
        <span class="s9-ev-meteor-peak-copy s9-sr-only">${escText(peakCopy)}</span>
        <b class="s9-mono">${S9.evMonthDay(m.peak[0], m.peak[1])}</b>
        <span>${m.passed ? '峰值已过' : `${m.days} 天后`}</span>
      </div>
      <div class="s9-ev-meteor-zhr">
        <span class="s9-ev-meteor-zhr-head"><i class="s9-mono">ZHR</i> <b class="s9-mono">${m.zhr}</b></span>
        <span class="s9-ev-meteor-zhr-bar" aria-hidden="true"><i style="width:${(m.zhr / 150 * 100).toFixed(2)}%"></i></span>
      </div>
    </li>`;
  };

  const meteor = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ev-meteor-h">流星雨时刻表：7 场</h3>
    <div class="s9-ev-meteor-head">
      <p class="s9-ev-meteor-kicker">流星雨时刻表</p>
      <p class="s9-ev-meteor-intro">旧页只列正在活动或 30 天内到峰值的场次。快照里是 ${C.meteorUpcoming} 场即将到峰值 + ${C.meteorPassed} 场峰值已过但仍在活动期；这三场与旧页一样写「峰值已过」，单列后不再和四场「N 天后」混读。</p>
    </div>
    <div class="s9-ev-sky">
      <div class="s9-ev-sky-head">
        <span class="s9-mono">WINDOW · 30 天</span>
        <span class="s9-mono">${S9.EV_SNAPSHOT.year}-${S9.evPad(S9.EV_SNAPSHOT.month)}-${S9.evPad(S9.EV_SNAPSHOT.day)} → 2027-01-11</span>
      </div>
      <div class="s9-ev-sky-track" aria-hidden="true">
        <span class="s9-ev-sky-line"></span>
        <span class="s9-ev-sky-now" style="left:0%">NOW</span>
        <span class="s9-ev-sky-end" style="left:100%">+30</span>
        ${skyMarkers}
      </div>
      <div class="s9-ev-sky-legend" aria-label="即将到峰值的四场">${skyLegend}</div>
      <div class="s9-ev-passed">
        <span class="s9-ev-passed-title s9-mono">已过峰值 · 仍在活动</span>
        <div class="s9-ev-passed-list">${passed}</div>
      </div>
    </div>
    <div class="s9-ev-meteor-cols" aria-hidden="true">
      <span>#</span><span>流星雨 / SHOWER</span><span>峰值 / PEAK</span><span>ZHR · 满格 150</span>
    </div>
    <ol class="s9-ev-meteor-list">
      ${S9.EV_METEORS.map(meteorRow).join('')}
    </ol>
    <div class="s9-ev-meteor-foot">
      ${F.note('峰值日只对 2026 年精确（峰值由太阳黄经决定，换年会差一天上下）；ZHR 是近年观测的典型值，「可变」表示历史上偶有爆发。数据来源：International Meteor Organization（IMO）– www.imo.net。')}
      ${F.note('窗口规则：正在活动的场次无论峰值远近都列出；其余只列峰值在 30 天内的场次。ZHR 条只按 IMO 数值线性缩放（满格 = 本窗最大的 150），不表示观测条件、天气或可见数量。')}
    </div>
  `, { className: 's9-ev-meteor-panel', attrs: `aria-labelledby="ev-meteor-h" ${S9.attrI(4)}`, flush: true, tag: 'section', head: F.panelHead('03 流星窗口 / METEOR WINDOW', `${C.meteors} 场 · 30 天窗口 · 数据：IMO Meteor Shower Calendar 2026`) })}`;

  /* ---------- 04 追踪 DX 远征与竞赛 ---------- */
  const followCard = (x, i) => `<a class="s9-ev-follow" href="#/${escText(x.board)}" data-act="go" data-board="${escText(x.board)}" aria-label="打开${escText(x.name)}">
    <span class="s9-ev-follow-no s9-mono" aria-hidden="true">${S9.evPad(i + 1)}</span>
    <span class="s9-ev-follow-main">
      <b class="s9-ev-follow-name">${escText(x.name)}</b>
      <span class="s9-ev-follow-desc">${escText(x.desc)}</span>
    </span>
    <span class="s9-ev-follow-arrow" aria-hidden="true">→</span>
  </a>`;

  const follow = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ev-follow-h">追踪 DX 远征与竞赛：6 个入口</h3>
    <p class="s9-ev-follow-intro">旧页的六个追踪入口原样保留：竞赛日历、DX 远征、DX 实时热点、IOTA 海岛通联、SOTA / POTA 与 DXCC 稀有度榜单。每个入口是一张编号卡，名称与说明逐字照录。</p>
    <div class="s9-ev-follow-grid">${S9.EV_FOLLOW.map(followCard).join('')}</div>
    <div class="s9-ev-follow-foot">${F.note('6 条来自页面常量 TRACKING_LINKS，顺序即原页顺序；本板只标入口与说明，不复制各页内容，也不新增第 7 个入口。')}</div>
  `, { className: 's9-ev-follow-panel', attrs: `aria-labelledby="ev-follow-h" ${S9.attrI(5)}`, flush: true, tag: 'section', head: F.panelHead('04 追踪 DX 远征与竞赛 / FOLLOW-UP', `${C.follow} 个入口 · 静态登记 · 跳转离开本页`) })}`;

  /* ---------- 05 页尾：外壳追加 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ev-after-h">页尾：自测未登记、相关主题三条与溯源缺席</h3>
    <div class="s9-ev-after-body">
      <div class="s9-ev-after-cell">
        <div class="s9-ev-after-head"><span class="s9-ev-after-no s9-mono" aria-hidden="true">01</span><span class="s9-ev-after-flag s9-mono">未登记</span></div>
        <div class="s9-ev-after-figure"><span class="s9-ev-after-num s9-mono">${C.quiz}</span><span class="s9-ev-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/events 不在 topic_quiz::TOPIC_TOPS 的映射表里，TopicQuiz 整块不出现；这不是空态错误，也不是候选不足。</p>
      </div>
      <div class="s9-ev-after-cell">
        <div class="s9-ev-after-head"><span class="s9-ev-after-no s9-mono" aria-hidden="true">02</span><span class="s9-ev-after-flag s9-mono">静态登记</span></div>
        <div class="s9-ev-after-figure"><span class="s9-ev-after-num s9-mono">${C.related}</span><span class="s9-ev-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-ev-after-topics">${S9.EV_RELATED.map(x => `<a class="s9-ev-topic" href="#/${escText(x.board)}" data-act="go" data-board="${escText(x.board)}">${escText(x.label)}</a>`).join('')}</div>
        <p class="s9-note">三条由 core::related::RELATED 登记：竞赛日历 / DX 远征 / SOTA / POTA。跳转后离开本页，本板只标位置与顺序。</p>
      </div>
      <div class="s9-ev-after-cell">
        <div class="s9-ev-after-head"><span class="s9-ev-after-no s9-mono" aria-hidden="true">03</span><span class="s9-ev-after-flag s9-mono">未挂载</span></div>
        <div class="s9-ev-after-figure"><span class="s9-ev-after-num s9-mono">—</span><span class="s9-ev-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">EventsPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。日期口径写在 02 的脚注，IMO 来源写在 03 的脚注。</p>
      </div>
    </div>
    <div class="s9-ev-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-ev-after', attrs: `aria-labelledby="ev-after-h" ${S9.attrI(6)}`, flush: true, tag: 'section', head: F.panelHead('05 页尾 / AFTER', `路由外壳 · 自测 ${C.quiz} · 相关 ${C.related} · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['10 场活动', 'HAM_EVENTS 逐条显示：名称 / 类别 / 日期 / 持续 / 地点 / 简介', '核心常量'],
    ['2 类', `展会 · 火腿节 ${C.expo} / 通联活动 ${C.onAir}；颜色只编码类别`, '派生'],
    ['7 个月有活动', `未来 12 个月里 ${C.months} 个月有活动、${C.blankMonths} 个空月`, '派生'],
    ['下一届跨年', `快照日十场都落到 ${next.next.year} 年；产品按本机 UTC 日期滚动`, '日期口径'],
    ['3 场有官网', 'Dayton / HAM RADIO / 东京 Ham Fair；其余 7 场不画官网按钮', '原文照录'],
    ['10 个加入提醒', '写 /countdown，标题「活动：名称」，Toast「已把「名称」加入倒计时提醒」；可重复加入', '本地写操作'],
    ['7 场流星', `${C.meteorUpcoming} 场即将到峰值 + ${C.meteorPassed} 场峰值已过仍在活动；${C.meteorActive} 场正在活动`, '派生快照'],
    ['流星空态', '窗口内既无活动、也无 30 天内峰值时，整段显示固定空句', '空态分支'],
    ['峰值今天', 'days = 0 时写「峰值今天（M/D）」；板内快照没有这行', '状态分支'],
    ['ZHR 可变', 'IMO 标 Var 的场次显示「ZHR 可变」；板内 7 场都有数值', '状态分支'],
    ['相关主题 3', '竞赛日历 / DX 远征 / SOTA / POTA', '外壳'],
    ['自测 0', '/events 未登记 TOPIC_TOPS，整块不出现', '外壳'],
    ['站内搜索 10', '一场活动一条：名称 + 类别 · 地点 · 简介', '外壳能力'],
    ['译文缺失', 'en / es 缺译回退中文；活动名与地点按原文', '译文层'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('外壳') ? '' : 'accent')]);

  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：十场活动是编译期常量，流星表是同一份静态数据按日期筛出的 7 行。空态只可能来自流星窗口；题库与相关主题由外壳决定。', { tone: 'info' })}
      <div class="s9-ev-empty" role="note">
        <span class="s9-ev-empty-tag s9-mono">空态原文 · 流星窗口</span>
        <p>未来 30 天内没有流星雨到达峰值，当前也没有正在活动的流星雨。</p>
      </div>
      <div class="s9-ev-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('「加入提醒」是唯一会写本地存储的操作：产品写入 countdowns（标题「活动：名称」，目标为下一届开始日 UTC 零点），并弹成功 Toast；设计板只演示 Toast，不写真实存储。')}
    `, { className: 's9-ev-states', attrs: `data-ev-board-only="1"`, bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页 + 一个本地写操作`) })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-ev-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ev-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ev-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ev-layouts">
      ${layoutCard('桌面', '', '≥ 1101px', '页头左文右 360px 闸门；01 十二列月轨；02 账本三列（日期 / 正文 / 操作）；03 流星表四列；04 三列入口；05 三格页尾。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1100px', '页头纵排，闸门整宽 ≤ 460px；01 六列 × 2 行；02 仍是三列；03 峰值与 ZHR 收窄；04 两列；05 三格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 三列 × 4 行；02 单列，操作移到正文下；03 单列两行；04 单列；05 单列。', 'mobile')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持十场与七场全部展开；月轨 2 列（360）或 3 列；长名称换行不截断，不横向滚。', 'after')}
    </div>
    <div class="s9-ev-layouts-foot">${F.note('本页没有输入、筛选、排序控件或详情页；「版式状态」只描述重排，不新增可操作能力。十场在窄屏也不折叠、不换页。')}</div>
  `, { className: 's9-ev-layouts-panel', attrs: `data-ev-board-only="1"`, flush: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ev-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 / 签名', 'registry.rs · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('活动条目'), `${C.events} 条 × 8 字段：名称 / 类别 / 月 / 日 / 持续 / 地点 / 官网 / 简介（逐字）`, 'ham_web_core::events::HAM_EVENTS', F.badge('静态数据', 'accent')],
          [F.mono('下一届'), '今年月 / 日不早于今天 → 今年；否则明年', 'ham_web_core::events::next_start', F.badge('日期口径', 'accent')],
          [F.mono('排序'), '按下一届 (year, month, day) 升序；同日期按原序', 'events.rs 页面排序', F.badge('必须保持')],
          [F.mono('持续'), '1 天写「1 天」，多天写「N 天」', 'knowledge.1-day / common.days', F.badge('界面词典')],
          [F.mono('官网'), `${C.sources} 条 https 外链；空串不画按钮`, 'HAM_EVENTS.source', F.badge('原文照录')],
          [F.mono('加入提醒'), '写入 countdowns：标题「活动：名称」，目标为下一届开始日 UTC 零点；弹成功 Toast', 'countdown.rs::add_countdown + contest.json', F.badge('本地写操作')],
          [F.mono('流星窗口'), `${C.meteors} 行 = 正在活动 ∪ 峰值 ≤ 30 天；按 (days, code) 排序`, 'meteor_showers.rs::timetable((2026,12,12), 30)', F.badge('静态快照', 'accent')],
          [F.mono('峰值文案'), '「峰值 M/D（N 天后）」/「峰值今天（M/D）」/「峰值已过（M/D）」', 'meteor_shower_section.rs::peak_text', F.badge('日期状态')],
          [F.mono('ZHR'), '数值或「ZHR 可变」；条只按本窗最大 150 线性缩放', 'IMO 表 5 · 呈现派生', F.badge('派生')],
          [F.mono('IMO 署名'), '数据：IMO Meteor Shower Calendar 2026 + 页脚完整出处', 'knowledge.imo-source / peak-dates…', F.badge('必须保留', 'accent')],
          [F.mono('追踪入口'), `${C.follow} 条：名称 + 说明 + 站内路径`, 'events.rs::TRACKING_LINKS', F.badge('静态数据', 'accent')],
          [F.mono('相关主题'), `${C.related} 条：竞赛日历 / DX 远征 / SOTA / POTA`, 'core::related::RELATED', F.badge('外壳')],
          [F.mono('自测'), '0 题：/events 不在 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS', F.badge('未登记')],
          [F.mono('站内搜索'), `${C.search} 条：一场活动一条（名称 + 类别 · 地点 · 简介）`, 'core::search::quads', F.badge('外壳能力')],
          [F.mono('多语言'), '标题 / 副标题 / 日期句 / 流星文案走 t()；活动与流星正文经知识库词典', 'data/knowledge-i18n/{en,es}/{events,meteor_showers}.json', F.badge('译文层')],
          [F.mono('空态策略'), '十场恒非空（events_sorted_and_populated：≥ 8 条、类别合法、日期合法）；流星可能为空；题库无候选时自测整块不出现', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不发请求；只有「加入提醒」写 localStorage', '页面主体只读', F.badge('边界')],
          [F.mono('工具边界'), '赛事 /contest-calendar；倒计时 /countdown；远征 /dxpedition；海岛 /iota；山野 /portable；稀有度 /most-wanted', '本页不引用日志或进度读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('年度轨道、下一场闸门、季度分组、流星窗口标尺、ZHR 条与页面读数都是版式派生：数据仍只有十场 × 八字段、流星 7 行与 6 个入口；派生不改写任何原文。')}
    ${F.note('页尾相关主题由路由外壳追加，不属于本页数据契约；/events 没有自测块，本页不请求题库、不读存档、不写 URL。')}
  `, { className: 's9-ev-contract', attrs: `data-ev-board-only="1"`, flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 两枚页头按钮 + 十行列表的第一行', '页头 + **下一场闸门（D-44）** + 读法 + 类别计数；先回答「最近哪一场」'],
    ['全年', '一张卡里十行平铺，日期只是 meta 里的一段文字', '**01 未来 12 个月轨道** + **02 按季度分组的账本**；月份、空档、类别一眼可见'],
    ['类别', '每行一枚灰色小标签', '**两种类别色 + 计数**：展会 · 火腿节 3 / 通联活动 7；颜色只编码类别'],
    ['日期', '「2027 年 1 月 25 日 · 1 天 · 全球」一行文字', '**日期章**（年 / 月 / 日 / D-day）+ 持续 / 地点分行；完整日期仍在 sr-only 与账本里'],
    ['操作', '「官网」与「加入提醒」同尺寸紧挨在行尾', '**操作列**：官网仅在 3 场出现；加入提醒 10 场，均可聚焦、均有含名称的 aria-label'],
    ['流星', '卡片内七行：名称 / 活动 / 峰值 / ZHR 纯文字', '**30 天窗口标尺 + 峰值倒计时 + ZHR 条**；已过峰值三场单列，峰值文案与旧页一致'],
    ['追踪', '两列六块等高方框，名称 + 说明', '**编号入口卡**（01–06）+ 箭头；名称与说明逐字不变'],
    ['页尾', '直接以「相关主题」结束；没有自测，也没有说明', '**05 页尾三格**：自测 0（未登记）/ 相关 3 / 溯源缺席；把「本来就没有」讲清楚'],
    ['手机', '十行 134–158px；流星七行 65–71px；长页滚动', '月轨 2–3 列、账本单列、流星单列；所有字段展开，不横向滚'],
    ['能力', '十场静态列表 + 流星 7 行 + 6 个入口 + 加入提醒', '**一条不多**：无筛选 / 搜索框 / 排序控件 / 详情 / 收藏 / 导出 / 进度 / 第二个题库'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-ev-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-events-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-ev-changed', attrs: `data-ev-board-only="1"`, flush: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ev-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 下一场）→ 01 年度轨道 → 02 活动账本 → 03 流星窗口 → 04 追踪入口 → 05 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.events} 场活动 × 8 字段 + ${C.meteors} 场流星窗口 + ${C.follow} 个追踪入口 + 1 个本地提醒动作；无筛选 / 搜索框 / 排序控件 / 详情 / 收藏 / 导出 / 进度。`],
          ['相邻页面', '/contest-calendar 竞赛日历；/countdown 我的倒计时；/dxpedition 远征；/iota 海岛；/portable 山野；/most-wanted 稀有度。本页只做年度活动。'],
          ['覆盖路由', '/events · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ev-family', attrs: `data-ev-board-only="1"`, flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · ANNUAL ALMANAC', 'operating 族 · 静态年历 + 本地提醒') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-ev-page" data-route-board="pg_events" data-sig="log" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${rail}
    ${ledger}
    ${meteor}
    ${follow}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
