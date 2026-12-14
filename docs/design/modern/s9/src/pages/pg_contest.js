/* S9 CONSOLE · s9/src/pages/pg_contest.js · 通联竞赛（/contest）页面级板
   功能基线：crates/app/src/pages/contest/{contest_page,countdown_section}.rs
   + 路由外壳追加的「自测 3 题」（/contest → 操作）与「相关主题」3 条。
   版面：页头（身份 + 赛历结构）→ 01 下一个竞赛（按月）+ 最近开赛日（按日）
        → 02 赛季轨道（12 个月）→ 03 发令表（10 个 UTC 开赛日）
        → 04 全年竞赛（按下一届季度）→ 05 参赛要点 → 页尾位置
        → 版式 / 数据契约 / 改版对照 / 族级参考。

   7 站竞赛、10 个开赛日与 5 条要点都逐字照录页面常量（不在 crates/core）。
   赛季轨道、季度分组、倒计时读数、短名与序号只服务扫读；原文整句仍在各条里。
   设计板冻结在 2026-01-05 08:00 UTC：下一站按本机月份算为 ARRL DX，
   最近开赛日按日期算为 CQ WPX RTTY（2 月 14 日，39 天 16 时）。
   产品页读本机月份与 UTC 时钟，每分钟刷新倒计时。真实口径见
   docs/design/modern/s9-contest-page-redesign.md。 */

/* crates/app/src/pages/contest/contest_page.rs::CONTESTS（7 站，逐字照录）。
   short / rail 是呈现短名：全名仍在上方 name，短名只用于月轨与卡片。 */
S9.CT_CONTESTS = [
  {
    name: 'CQ WW',
    short: 'CQ WW',
    rail: 'CQ WW',
    months: '11 月（SSB）/ 12 月（CW）',
    start: [11, 12],
    desc: '全球最大竞赛之一，交换 CQ 分区与序号。',
  },
  {
    name: 'CQ WPX',
    short: 'CQ WPX',
    rail: 'CQ WPX',
    months: '3 月（SSB）/ 5 月（CW）',
    start: [3, 5],
    desc: '按不同呼号前缀数量计分，交换序号。',
  },
  {
    name: 'IARU HF 锦标赛',
    short: 'IARU',
    rail: 'IARU',
    months: '7 月',
    start: [7],
    desc: '交换 ITU 分区号与参赛协会缩写。',
  },
  {
    name: 'ARRL DX',
    short: 'ARRL DX',
    rail: 'ARRL DX',
    months: '2 月（CW）/ 3 月（SSB）',
    start: [2, 3],
    desc: '仅与 DXCC 实体通联计分。',
  },
  {
    name: 'ARRL 十米竞赛',
    short: 'ARRL 10m',
    rail: '10m',
    months: '12 月',
    start: [12],
    desc: '仅限 10 米波段，交换州 / 省 / 序号。',
  },
  {
    name: 'CQ WW RTTY',
    short: 'CQ WW RTTY',
    rail: 'RTTY',
    months: '9 月',
    start: [9],
    desc: 'RTTY 模式的全球大赛，交换 CQ 分区与序号。',
  },
  {
    name: 'ARRL Field Day',
    short: 'FIELD DAY',
    rail: 'FIELD DAY',
    months: '6 月第四个周末',
    start: [6],
    desc: '野外应急设台 24 小时，北美最大型活动。',
  },
];

/* contest_page.rs::CONTEST_TIPS（5 条，逐字照录）。
   tag 只摘正文里的词，不是新步骤。 */
S9.CT_TIPS = [
  { tag: 'TEST', text: '竞赛中「TEST」表示比赛，呼叫用「CQ CONTEST」或「CQ TEST」。' },
  { tag: 'UP 5', text: '「UP 5」表示在发射频率上方 5kHz 守听，回答前先听清对方守听频率。' },
  { tag: 'CABRILLO', text: '参加竞赛应及时提交日志（常用 Cabrillo 格式），以便对方确认通联有效性。' },
  { tag: 'EXCHANGE', text: '交换内容常见：信号报告 + 序号 / 分区 / 年龄等，须遵守竞赛规则。' },
  { tag: 'B4 / WKD', text: '「B4」或「WKD」表示该台之前已通过，避免重复通联。' },
];

/* countdown_section.rs::UPCOMING（10 个开赛日，逐字照录；日期为 2026 赛季 UTC）。 */
S9.CT_UPCOMING = [
  { name: 'CQ WPX RTTY', month: 2, day: 14, desc: 'RTTY 模式，交换序号' },
  { name: 'ARRL DX CW', month: 2, day: 21, desc: '仅与 DXCC 实体通联' },
  { name: 'CQ WPX SSB', month: 3, day: 28, desc: '按前缀数量计分' },
  { name: 'CQ WPX CW', month: 5, day: 30, desc: 'CW 模式，按前缀计分' },
  { name: 'ARRL Field Day', month: 6, day: 27, desc: '野外应急设台 24 小时' },
  { name: 'IARU HF', month: 7, day: 11, desc: '交换 ITU 分区' },
  { name: 'CQ WW RTTY', month: 9, day: 26, desc: 'RTTY 全球大赛' },
  { name: 'CQ WW SSB', month: 10, day: 24, desc: '全球最大 SSB 竞赛' },
  { name: 'CQ WW CW', month: 11, day: 28, desc: '全球最大 CW 竞赛' },
  { name: 'ARRL 十米', month: 12, day: 12, desc: '仅限 10 米波段' },
];

/* crates/core/src/related.rs::RELATED['/contest']（3 条，顺序即外壳展示顺序）。 */
S9.CT_RELATED = [
  { name: '竞赛 Cabrillo', route: '/cabrillo' },
  { name: '日志与竞赛软件', route: '/logging-software' },
  { name: '通联实务', route: '/operating' },
];

/* 设计板快照：产品页读本机月份与 UTC 时钟，板内冻结为一个赛季中段的普通一天。
   2026-01-05 08:00 UTC → 下一站 ARRL DX（2 月，约 1 个月后）；
   最近开赛日 CQ WPX RTTY（2 月 14 日，39 天 16 时）。 */
S9.CT_SNAPSHOT = {
  year: 2026,
  month: 1,
  iso: '2026-01-05T08:00:00Z',
  label: '2026-01-05 08:00 UTC',
  clock: '08:00',
};

S9.ctMonthsUntil = (start, current) => {
  for (const m of start) if (m >= current) return [m - current, m];
  return [12 - current + start[0], start[0]];
};

/* 与 contest_page.rs 同式：先算 wait / nextMonth，再按 (wait, month) 稳定排序。 */
S9.ctSchedule = (current = S9.CT_SNAPSHOT.month) => S9.CT_CONTESTS
  .map((c, i) => {
    const [wait, nextMonth] = S9.ctMonthsUntil(c.start, current);
    return { ...c, baseIndex: i, wait, nextMonth };
  })
  .sort((a, b) => (a.wait - b.wait) || (a.nextMonth - b.nextMonth))
  .map((c, i) => ({ ...c, order: i + 1, next: i === 0 }));

/* 与 countdown_section.rs 同式：目标日按 UTC 年 + 月 + 日；<= 0 显示「已开赛」。 */
S9.ctCountdown = (entry, now) => {
  const target = Date.UTC(S9.CT_SNAPSHOT.year, entry.month - 1, entry.day);
  const left = target - now;
  if (left <= 0) return { past: true, label: '已开赛', days: 0, hours: 0 };
  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  return { past: false, label: `${days} 天 ${hours} 时`, days, hours };
};

S9.CT_NOW = Date.parse(S9.CT_SNAPSHOT.iso);
S9.CT_NEXT = S9.ctSchedule()[0];
S9.CT_FIRST = S9.CT_UPCOMING[0];
S9.CT_FIRST_CD = S9.ctCountdown(S9.CT_FIRST, S9.CT_NOW);

S9.CT_MONTHS = Array.from({ length: 12 }, (_, i) => {
  const m = i + 1;
  return {
    m,
    no: pad(m, 2),
    name: `${m} 月`,
    items: S9.CT_CONTESTS.filter(c => c.start.includes(m)),
    current: m === S9.CT_SNAPSHOT.month,
    next: m === S9.CT_NEXT.nextMonth,
  };
});

S9.CT_START_MONTHS = S9.CT_CONTESTS.reduce((sum, c) => sum + c.start.length, 0);
S9.CT_EVENT_MONTHS = new Set(S9.CT_CONTESTS.flatMap(c => c.start)).size;
S9.CT_BLANK_MONTHS = 12 - S9.CT_EVENT_MONTHS;

/* 季度分组只按「下一届所在月」落位：1–3 / 4–6 / 7–9 / 10–12。 */
S9.ctQuarters = (schedule) => [1, 2, 3, 4].map((q) => {
  const from = (q - 1) * 3 + 1;
  const to = q * 3;
  return {
    q,
    label: `Q${q}`,
    months: `${from}–${to} 月`,
    items: schedule.filter(c => Math.ceil(c.nextMonth / 3) === q),
  };
});

S9.CT_COUNT = {
  contests: S9.CT_CONTESTS.length,
  starts: S9.CT_UPCOMING.length,
  tips: S9.CT_TIPS.length,
  eventMonths: S9.CT_EVENT_MONTHS,
  blankMonths: S9.CT_BLANK_MONTHS,
  startMonths: S9.CT_START_MONTHS,
  related: S9.CT_RELATED.length,
  quiz: 3,
  months: 12,
};

S9.B.pg_contest = () => {
  const P = S9.CT_COUNT;
  const schedule = S9.ctSchedule();
  const next = schedule[0];
  const first = S9.CT_FIRST;
  const firstCd = S9.CT_FIRST_CD;
  const quarters = S9.ctQuarters(schedule);
  const contract = S9.routeDataContract('/contest', 'operating');
  const no = (n) => String(n).padStart(2, '0');
  const nextCopy = next.wait === 0
    ? `本月：${next.name}（${next.nextMonth} 月）`
    : `下一场：${next.name}（${next.nextMonth} 月）`;
  const nextWait = next.wait === 0
    ? '准备参赛，记得及时提交 Cabrillo 日志。'
    : `约 ${next.wait} 个月后举行。`;
  const firstRead = firstCd.past ? '已开赛' : firstCd.label;
  const firstAria = firstCd.past
    ? `${first.month} 月 ${first.day} 日的 ${first.name} 已开赛`
    : `距离 ${first.month} 月 ${first.day} 日的 ${first.name} 还有 ${firstCd.days} 天 ${firstCd.hours} 小时`;

  /* 页头：身份 + 赛历结构读数。计数只取集合长度与 start 并集。 */
  const structure = [
    [String(P.contests), '站竞赛'],
    [String(P.starts), '个开赛日'],
    [String(P.eventMonths), '个有赛月份'],
    [String(P.tips), '条要点'],
  ];
  const head = `<div class="s9-ct-head" ${S9.attrI(1)}>
    <div class="s9-ct-head-main">
      <span class="s9-ct-kicker s9-mono">OPERATING / CONTEST ALMANAC</span>
      <div class="s9-ct-title-row">
        <h2 class="s9-h s9-ct-title">通联竞赛</h2>
        <span class="s9-ct-title-en s9-mono">CONTEST START DESK</span>
      </div>
      <p class="s9-ct-sub">CQ WW · WPX · IARU · ARRL</p>
      <p class="s9-ct-scope">只做赛历与参赛要点：下一站是哪一站、全年七站怎么排、开赛前记住什么。竞赛录入 / 通联日志 / Cabrillo 分别属于 /contest-log、/log、/cabrillo；本页不录入、不计分、不提醒。</p>
      <div class="s9-ct-tags">${F.tag('LOCAL MONTH · 本机月份')}${F.tag('SIG · LOG', { tone: 'blue' })}</div>
    </div>
    <div class="s9-ct-head-side">
      <div class="s9-ct-struct">
        <div class="s9-ct-struct-head"><span>赛历结构 / STRUCTURE</span><span class="s9-mono">静态</span></div>
        <div class="s9-ct-struct-grid">
          ${structure.map(([n, label]) => `<div class="s9-ct-struct-cell"><b class="s9-mono">${n}</b><span>${label}</span></div>`).join('')}
        </div>
        <p class="s9-ct-struct-note">${P.contests} 站取 CONTESTS；${P.starts} 个开赛日取 UPCOMING；${P.eventMonths} 个有赛月份取 start 并集；${P.tips} 条要点取 CONTEST_TIPS。</p>
      </div>
    </div>
  </div>`;

  /* 01 下一个竞赛：左「按月」，右「按日」。两个口径并排，不合成一个新结论。 */
  const live = F.panel('', '', `
    <div class="s9-ct-next-head">
      <span class="s9-ct-no s9-mono">01</span>
      <h3 class="s9-ct-h" id="ct-next-h">下一个竞赛</h3>
      <span class="s9-ct-en s9-mono">NEXT CONTEST / FIRST START</span>
      <span class="s9-ct-snapshot">静态快照 · ${S9.CT_SNAPSHOT.label}</span>
      <span class="s9-ct-clock"><b class="s9-mono">${S9.CT_SNAPSHOT.clock}</b><i class="s9-mono">UTC</i></span>
    </div>
    <div class="s9-ct-next-body">
      <div class="s9-ct-next-main">
        <span class="s9-ct-next-kicker s9-mono">下一站 · 按月判定 / BY MONTH</span>
        <div class="s9-ct-next-name-row">
          <h4 class="s9-ct-next-name">${escText(next.name)}</h4>
          <span class="s9-ct-next-month s9-mono">${no(next.nextMonth)} / 12</span>
        </div>
        <p class="s9-ct-next-copy">${escText(nextCopy)}</p>
        <p class="s9-ct-next-wait">${escText(nextWait)}</p>
        <p class="s9-ct-next-desc">${escText(next.desc)}</p>
        <div class="s9-ct-next-tags">
          ${F.tag(`下一届 ${next.nextMonth} 月`, { tone: 'accent' })}
          ${next.wait === 0 ? F.tag('本月', { tone: 'gold' }) : F.tag(`约 ${next.wait} 个月后`)}
          ${F.tag(`第 ${no(next.order)} / ${no(P.contests)} 站`)}
        </div>
        <p class="s9-ct-next-note">旧页「下一个竞赛」只按月比较 start：取第一个 ≥ 本月的开赛月，跨年则回到第一站。这里保留同一口径，不把日期塞进这个判断。</p>
      </div>
      <div class="s9-ct-gate" aria-label="${escText(firstAria)}">
        <div class="s9-ct-gate-head"><span>最近开赛日 / FIRST START</span><span class="s9-mono">${firstCd.past ? 'PAST' : `D-${firstCd.days}`}</span></div>
        <div class="s9-ct-gate-name">${escText(first.name)}</div>
        <div class="s9-ct-gate-date">${first.month} 月 ${first.day} 日 · ${escText(first.desc)}</div>
        <div class="s9-ct-gate-read">
          ${firstCd.past
            ? `<b class="s9-mono s9-ct-gate-past">已开赛</b>`
            : `<b class="s9-mono">${fcPad(firstCd.days)}</b><i>天</i><b class="s9-mono">${fcPad(firstCd.hours)}</b><i>时</i>`}
        </div>
        <div class="s9-ct-gate-track" aria-hidden="true">
          ${Array.from({ length: 12 }, (_, i) => {
            const m = i + 1;
            const past = firstCd.past || m < first.month;
            const on = !firstCd.past && m === first.month;
            return `<span data-on="${on ? '1' : '0'}" data-past="${past ? '1' : '0'}"></span>`;
          }).join('')}
        </div>
        <p class="s9-ct-gate-note">按 UPCOMING 首条与此刻 UTC 计算；产品页每分钟刷新。设计板冻结在 ${S9.CT_SNAPSHOT.label}，所以读数是 ${firstRead}。</p>
      </div>
    </div>
    <div class="s9-ct-next-foot">${F.note('旧页把「下一个竞赛」（按月）与「未来赛事倒计时」（按日）分成两张卡；新页并排保留两个口径：左卡回答「这个月算哪一站」，右卡回答「最近哪天开赛」。两套读数不互相改写。')}</div>
  `, { className: 's9-ct-next', rawBody: true, tag: 'section', attrs: `aria-labelledby="ct-next-h" ${S9.attrI(2)}` });

  /* 02 赛季轨道：12 个月，开赛月挂短名；本月与下一站各自有标记。 */
  const rail = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ct-rail-h">2026 赛季月份与开赛月</h3>
    <ol class="s9-ct-rail" aria-label="2026 赛季十二个月的开赛标记">
      ${S9.CT_MONTHS.map((m) => {
        const label = m.items.length
          ? `${m.name}${m.current ? '，本月' : ''}${m.next ? '，下一站' : ''}：${m.items.map(c => c.name).join('、')}`
          : `${m.name}${m.current ? '，本月' : ''}：无开赛`;
        return `<li class="s9-ct-month" data-current="${m.current ? '1' : '0'}" data-next="${m.next ? '1' : '0'}" aria-label="${escText(label)}">
          <div class="s9-ct-month-head">
            <span class="s9-ct-month-no s9-mono">${m.no}</span>
            <span class="s9-ct-month-name">${m.name}</span>
            ${m.current ? '<span class="s9-ct-month-flag">本月</span>' : ''}
            ${m.next ? '<span class="s9-ct-month-flag s9-ct-month-flag--next">下一站</span>' : ''}
          </div>
          <div class="s9-ct-month-events">
            ${m.items.length
              ? m.items.map(c => {
                const on = m.next && c.name === next.name;
                return `<span class="s9-ct-rail-chip" data-next="${on ? '1' : '0'}">${escText(c.rail)}</span>`;
              }).join('')
              : '<span class="s9-ct-month-empty">—</span>'}
          </div>
        </li>`;
      }).join('')}
    </ol>
    <div class="s9-ct-rail-legend">
      <span><i class="s9-ct-legend-dot" data-kind="event"></i>开赛月</span>
      <span><i class="s9-ct-legend-dot" data-kind="current"></i>本月</span>
      <span><i class="s9-ct-legend-dot" data-kind="next"></i>下一站</span>
      <span class="s9-ct-rail-legend-note">短名是呈现标签，全名见 04；${P.blankMonths} 个月没有开赛，保留空档。</span>
    </div>
    <div class="s9-ct-rail-foot">${F.note(`月份刻度取 CONTESTS 的 start：CQ WW 与 CQ WPX 各两个场次，其余每站一个，共 ${P.startMonths} 个开赛月、${P.eventMonths} 个有赛月份。轨道只表达「哪个月有赛」，不表达日期、时长、报名或成绩。`)}</div>
  `, { className: 's9-ct-rail-panel', attrs: `aria-labelledby="ct-rail-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 赛季轨道 / SEASON RAIL', `${P.months} 个月 · ${P.eventMonths} 个月有赛事 · ${P.startMonths} 个开赛月`) })}`;

  /* 03 发令表：10 个 UTC 开赛日，按原顺序；最近开赛日高亮。 */
  const startList = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ct-list-h">未来赛事倒计时：10 个 UTC 开赛日</h3>
    <div class="s9-ct-list-head" aria-hidden="true">
      <span>#</span><span>日期 / DATE</span><span>赛事 / EVENT</span><span>倒计时 / T-MINUS</span><span></span>
    </div>
    <ol class="s9-ct-start-list">
      ${S9.CT_UPCOMING.map((e, i) => {
        const cd = S9.ctCountdown(e, S9.CT_NOW);
        const isFirst = i === 0 && !cd.past;
        const readAria = cd.past
          ? `${e.name} 已开赛`
          : `距离 ${e.name} 还有 ${cd.days} 天 ${cd.hours} 小时`;
        return `<li class="s9-ct-start" data-first="${isFirst ? '1' : '0'}" data-past="${cd.past ? '1' : '0'}">
          <span class="s9-ct-start-no s9-mono">${no(i + 1)}</span>
          <span class="s9-ct-start-date">
            <b class="s9-mono">${no(e.month)}</b><i class="s9-mono">/</i><b class="s9-mono">${no(e.day)}</b><em class="s9-mono">${fcMonth(e.month)}</em>
            ${isFirst ? '<span class="s9-ct-start-flag">最近</span>' : ''}
          </span>
          <span class="s9-ct-start-main">
            <b class="s9-ct-start-name">${escText(e.name)}</b>
            <span class="s9-ct-start-desc">${escText(e.desc)}</span>
          </span>
          <span class="s9-ct-start-read" aria-label="${escText(readAria)}">
            ${cd.past ? '<b class="s9-mono">已开赛</b>' : `<b class="s9-mono">${fcPad(cd.days)}</b><i>天</i><b class="s9-mono">${fcPad(cd.hours)}</b><i>时</i>`}
          </span>
          <span class="s9-ct-start-mark">${isFirst ? '最近开赛' : ''}</span>
        </li>`;
      }).join('')}
    </ol>
    <div class="s9-ct-list-foot">${F.note('日期按 2026 赛季常见规则推算（UTC 为准），具体以主办方公告为准。')}</div>
  `, { className: 's9-ct-list', attrs: `aria-labelledby="ct-list-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 发令表 / START LIST (UTC)', `${P.starts} 个开赛日 · 本机 UTC 时钟 · 每分钟刷新`) })}`;

  /* 04 全年竞赛：按下一届所在季度分成四列；季度是呈现分组。 */
  const roster = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ct-roster-h">全年竞赛：7 站按下一届所在季度分组</h3>
    <div class="s9-ct-quarters">
      ${quarters.map((q) => `<div class="s9-ct-quarter">
        <div class="s9-ct-quarter-head">
          <span class="s9-ct-quarter-q s9-mono">${q.label}</span>
          <span class="s9-ct-quarter-months s9-mono">${q.months}</span>
          <span class="s9-ct-quarter-count s9-mono">${q.items.length} 站</span>
        </div>
        <div class="s9-ct-quarter-list">
          ${q.items.length ? q.items.map((c) => `<article class="s9-ct-card" data-next="${c.next ? '1' : '0'}">
            <div class="s9-ct-card-head">
              <span class="s9-ct-card-no s9-mono">${no(c.order)}</span>
              <span class="s9-ct-card-month s9-mono">${no(c.nextMonth)} 月</span>
              <span class="s9-ct-card-wait">${c.wait === 0 ? '本月' : `约 ${c.wait} 个月后`}</span>
            </div>
            <h4 class="s9-ct-card-name">${escText(c.name)}</h4>
            <p class="s9-ct-card-months">${escText(c.months)}</p>
            <p class="s9-ct-card-desc">${escText(c.desc)}</p>
            <div class="s9-ct-card-foot">
              <span class="s9-ct-card-starts" aria-hidden="true">
                ${Array.from({ length: 12 }, (_, i) => `<i data-on="${c.start.includes(i + 1) ? '1' : '0'}" data-next="${c.next && c.start.includes(i + 1) && i + 1 === c.nextMonth ? '1' : '0'}"></i>`).join('')}
              </span>
              <span class="s9-ct-card-start-months">${c.start.map(m => `${m} 月`).join(' / ')}</span>
              ${c.next ? '<span class="s9-ct-card-flag">下一站</span>' : ''}
            </div>
          </article>`).join('') : '<p class="s9-ct-quarter-empty">这一季没有下一届。</p>'}
        </div>
      </div>`).join('')}
    </div>
    <div class="s9-ct-roster-foot">${F.note('季度只按「下一届所在月」分组：Q1 1–3 月、Q2 4–6 月、Q3 7–9 月、Q4 10–12 月。站序仍按 (wait, month) 稳定排序，与旧页「全年竞赛日历」一致；卡片底部的 12 格只标 start 月份，橙色格 = 全站下一站的开赛月，蓝色格 = 该站其余开赛月，不表示持续时间。')}</div>
  `, { className: 's9-ct-roster-panel', attrs: `aria-labelledby="ct-roster-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 全年竞赛 / SEASON ROSTER', `${P.contests} 站 · 按下一届所在季度 · 稳定排序`) })}`;

  /* 05 参赛要点：5 条原文 + 摘词 tag。 */
  const notes = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ct-notes-h">参赛要点：5 条</h3>
    <ol class="s9-ct-note-list">
      ${S9.CT_TIPS.map((t, i) => `<li class="s9-ct-note">
        <span class="s9-ct-note-no s9-mono">${no(i + 1)}</span>
        <span class="s9-ct-note-tag s9-mono">${escText(t.tag)}</span>
        <p>${escText(t.text)}</p>
      </li>`).join('')}
    </ol>
    <div class="s9-ct-notes-foot">${F.note('五条正文逐字取产品文案；TEST / UP 5 / CABRILLO / EXCHANGE / B4 / WKD 都是从正文里摘出的词，不是新步骤、术语表或检查项。')}</div>
  `, { className: 's9-ct-notes', attrs: `aria-labelledby="ct-notes-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('05 参赛要点 / FIELD NOTES', `${P.tips} 条 · 原文照录 · 摘词只作索引`) })}`;

  /* 页尾：外壳追加，不属于本页数据契约。 */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ct-after-h">页尾：自测 3 题与相关主题 3 条</h3>
    <div class="s9-ct-after-body">
      <div class="s9-ct-after-quiz">
        <span class="s9-ct-after-kicker s9-mono">TOPIC QUIZ</span>
        <h4>自测 3 题</h4>
        <p>操作 · A 类题库 · 题面由题库现场抽取；无候选时整块不出现。</p>
        <div class="s9-ct-quiz-slots" aria-hidden="true"><span class="s9-mono">01</span><span class="s9-mono">02</span><span class="s9-mono">03</span></div>
      </div>
      <div class="s9-ct-after-related">
        <span class="s9-ct-after-kicker s9-mono">RELATED</span>
        <h4>相关主题 ${P.related} 条</h4>
        <div class="s9-ct-related-list">
          ${S9.CT_RELATED.map(r => `<span>${escText(r.name)}<i class="s9-mono">${escText(r.route)}</i></span>`).join('')}
        </div>
        <p class="s9-ct-after-note">外壳按 related::RELATED 渲染；本板只标位置与名称，不画跳转按钮。</p>
      </div>
    </div>
    <div class="s9-ct-after-foot">${F.note('自测与相关主题由路由外壳追加：/contest 已登记 topic_quiz::TOPIC_TOPS（操作）与 related::RELATED（3 条）。本页正文不读题库、不写存储、不发请求。')}</div>
  `, { className: 's9-ct-after', attrs: `aria-labelledby="ct-after-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '路由外壳追加 · 不属于本页数据契约') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-ct-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ct-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ct-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-ct-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右结构；01 左下一站右最近开赛；02 12 列月轨；03 5 列发令表；04 4 列季度；05 2 列要点。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，结构四格整宽；01 纵排；02 6 列 × 2 行；03 日期 / 赛事 / 倒计时三列；04 2 列；05 2 列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 纵排；02 3 列 × 4 行；03 单行卡：日期 + 赛事 + 倒计时；04 1 列；05 1 列；页尾两格纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳追加', '自测 3 题 + 相关主题 3 条；题库无候选时自测整块不出现。板内只标位置，不画假题面。', 'after')}
    </div>
    <div class="s9-ct-states">
      <div class="s9-ct-state">
        <span class="s9-ct-state-key s9-mono">未来态 · 板内快照</span>
        <p>下一场：ARRL DX（2 月）· 约 1 个月后举行；最近开赛 39 天 16 时。</p>
      </div>
      <div class="s9-ct-state">
        <span class="s9-ct-state-key s9-mono">本月态 · 12 月</span>
        <p>本月：CQ WW（12 月）· 准备参赛，记得及时提交 Cabrillo 日志。</p>
      </div>
      <div class="s9-ct-state">
        <span class="s9-ct-state-key s9-mono">已开赛 · 倒计时 ≤ 0</span>
        <p>发令表与闸门显示「已开赛」；不把日期改成下一届，也不补一个假读数。</p>
      </div>
    </div>
    <div class="s9-ct-layouts-foot">${F.note('本页只有两类时间输入：本机月份（决定「下一站」）与 UTC 时钟（决定「最近开赛日」）。设计板冻结在 2026-01-05 08:00 UTC；产品页读实时值。没有加载 / 错误 / 空态，也没有筛选、详情、收藏、录入或本地存储。')}</div>
  `, { className: 's9-ct-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾状态') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ct-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '通联竞赛 · 通联 · 活动 · 签名 Log', 'crates/core/src/registry.rs', F.badge('已登记', 'accent')],
          [F.mono('下一站'), `${P.contests} 站 × 3 字段 + start[]`, 'contest_page.rs::CONTESTS', F.badge('静态数据', 'accent')],
          [F.mono('按月判定'), '第一个 ≥ 本月的 start 月；跨年回到第一站', 'months_until()', F.badge('本机月份')],
          [F.mono('最近开赛日'), `${P.starts} 个开赛日：名称 / 月 / 日 / 说明`, 'countdown_section.rs::UPCOMING', F.badge('静态数据', 'accent')],
          [F.mono('倒计时'), 'UTC 目标 − 此刻；≤ 0 → 已开赛', 'Date.UTC + 60 秒刷新', F.badge('实时派生')],
          [F.mono('全年竞赛'), `${P.contests} 站；按 (wait, month) 稳定排序`, 'CONTESTS + months_until', F.badge('静态数据', 'accent')],
          [F.mono('季度分组'), 'Q1–Q4，只按下一届所在月', '设计板派生', F.badge('派生')],
          [F.mono('赛季轨道'), `${P.months} 个月 / ${P.startMonths} 个开赛月 / ${P.eventMonths} 个有赛月份`, 'CONTESTS.start 并集', F.badge('派生')],
          [F.mono('参赛要点'), `${P.tips} 条原文 + 摘词 tag`, 'CONTEST_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('页尾自测'), `/contest → 操作 · ${P.quiz} 题`, 'topic_quiz::TOPIC_TOPS', F.badge('外壳能力')],
          [F.mono('相关主题'), `${P.related} 条：Cabrillo / 日志软件 / 通联实务`, 'related::RELATED', F.badge('外壳能力')],
          [F.mono('站内搜索'), '路由入口 1 条；正文未单独入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '页面正文经 core_text_tracked 反向索引', 'data/i18n/{zh,en,es}/contest.json', F.badge('译文层')],
          [F.mono('空态策略'), '7 站 / 10 个开赛日 / 5 条要点恒非空；倒计时到点显示已开赛', '页面常量 + 时钟', F.badge('无空态')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '只读本机月份与 UTC 时钟', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('赛季轨道、季度分组、倒计时条、12 格 start 条与摘词 tag 都是版式层：数据只有 7 站 × 3 字段 + start[]、10 个开赛日与 5 条要点；派生层不改写任何读数。')}
    ${F.note('本页不引用 crates/core/src/contest.rs 的记分模板、乘数或场次存档：那是 /contest-log 的竞赛录入，不属于本页。')}
  `, { className: 's9-ct-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = `${F.panel('', '', `
    <div class="s9-ct-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(
        ['维度', '旧页', '新页', '依据'],
        [
          ['第一屏', '页头 + 下一个竞赛卡（只有站名与月份）', '页头 + 01：下一站（按月）与最近开赛日（按日）并排', 'CONTESTS + UPCOMING'],
          ['赛历', '全年竞赛日历：7 行表格式列表', '02 12 个月赛季轨道 + 04 四列季度卡', 'start[] 与 nextMonth'],
          ['倒计时', '未来赛事倒计时：10 行，文字「X 天 Y 时」', '03 发令表：大日期 + 赛事 + T-minus 读数 + 最近开赛标记', 'UPCOMING'],
          ['要点', '参赛要点：5 条圆点', '05 现场便条：序号 + 摘词 tag + 原文', 'CONTEST_TIPS'],
          ['页尾', '自测 3 题 + 相关主题 3 条', '位置不变；只标槽位与名称，不画假按钮', '外壳'],
          ['能力', '无筛选 / 搜索 / 详情 / 收藏 / 录入 / 提醒', '同样没有；新增的都是只读版式派生', '功能基线'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('旧页四张等权卡片像四段并列的说明；新页把「时间」提成主轴：先回答下一站，再把 12 个月、10 个开赛日与 7 站季度摊开，最后给现场便条。')}
  `, { className: 's9-ct-changed', rawBody: true, head: F.panelHead('改版对照 / CHANGED', '功能一条不加，只重排阅读顺序') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ct-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 下一个竞赛 → 02 赛季轨道 → 03 发令表 → 04 全年竞赛 → 05 要点 → 页尾 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.contests} 站 + ${P.starts} 个开赛日 + ${P.tips} 条要点 + 12 个月轨道；无筛选 / 详情 / 输入 / 判分 / 存储 / 提醒。`],
          ['相邻页面', '/contest-log 是竞赛快速录入与配速；/cabrillo 是日志格式；/logging-software 是软件清单；/operating 是通联实务。本页只做赛历与参赛要点。'],
          ['覆盖路由', '/contest · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ct-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-LOG', 'operating 族 · 静态赛历 + 时钟') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ct-page" data-route-board="pg_contest" data-sig="log" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${live}
    ${rail}
    ${startList}
    ${roster}
    ${notes}
    ${after}
    ${layouts}
    ${contractPanel}
    ${changed}
    ${family}
  </div>`;
};

/* 两位补零；倒计时用 00 起步，避免读数跳动时宽度突变。 */
function fcPad(n) {
  return String(n).padStart(2, '0');
}

/* 月份缩写只服务发令表的仪器字，不替代「M 月 D 日」语义。 */
function fcMonth(m) {
  return ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][m - 1] || '';
}
