/* S9 CONSOLE · s9/src/pages/achievements.js · 成就墙（/achievements）页面级板
   功能基线：crates/app/src/pages/achievements.rs + crates/core/src/achievements.rs：
   ACHIEVEMENTS（22 枚 × 名称 / 条件）+ AchStats（12 项统计）+ unlocked()（阈值判定）
   + localStorage achievements-unlocked / achievements-seen + 右下角全局解锁提示。
   版面：页头总账屏 → 01–04 四族陈列（22 枚）→ 05 状态与提示 → 06 数据契约 → 页尾。
   22 枚名称 / 条件是 core 的逐字快照；已解锁集合 / 日期 / 8 / 22 是示意样本，
   不是业务读数。四族分组、A1–D3 陈列号、灯带、族计数与徽章环是呈现派生。
   真实口径与差异见 docs/design/modern/s9-achievements-page-redesign.md。 */

/* 族分组只服务扫读：四族对应四类判定输入，不改变 ACHIEVEMENTS 的顺序与判定。
   族内按同一数据源的阈值升序陈列（先易后难）。 */
S9.ACH_FAMILIES = [
  {
    code: 'A',
    name: '备考与答题',
    en: 'EXAMS & PRACTICE',
    items: [
      { no: 'A1', id: 'first-pass', name: '首考合格', desc: '第一次模拟考试合格', state: 'unlocked', date: '' },
      { no: 'A2', id: 'exam-perfect', name: '满分通关', desc: '一次模拟考试得满分', state: 'locked', date: '' },
      { no: 'A3', id: 'cover-50', name: '题库过半', desc: '某题库覆盖率超过 50%', state: 'unlocked', date: '2026-12-02' },
      { no: 'A4', id: 'cover-100', name: '题库通关', desc: '某题库覆盖率 100%', state: 'locked', date: '' },
      { no: 'A5', id: 'correct-100', name: '百题斩', desc: '累计答对 100 题', state: 'unlocked', date: '2026-11-30' },
      { no: 'A6', id: 'correct-500', name: '五百题斩', desc: '累计答对 500 题', state: 'locked', date: '' },
      { no: 'A7', id: 'correct-2000', name: '两千题斩', desc: '累计答对 2000 题', state: 'locked', date: '' },
    ],
  },
  {
    code: 'B',
    name: '坚持打卡',
    en: 'STREAKS & CHALLENGES',
    items: [
      { no: 'B1', id: 'streak-7', name: '连续打卡 7 天', desc: '连续 7 天有作答', state: 'unlocked', date: '2026-12-08' },
      { no: 'B2', id: 'streak-30', name: '连续打卡 30 天', desc: '连续 30 天有作答', state: 'locked', date: '' },
      { no: 'B3', id: 'challenge-10', name: '挑战达人', desc: '完成 10 次每日挑战', state: 'locked', date: '' },
      { no: 'B4', id: 'challenge-30', name: '挑战一整月', desc: '完成 30 次每日挑战', state: 'locked', date: '' },
    ],
  },
  {
    code: 'C',
    name: '通联与 DX',
    en: 'QSO · DXCC · GRIDS',
    items: [
      { no: 'C1', id: 'log-1', name: '第一条通联', desc: '记录第一条通联日志', state: 'unlocked', date: '2026-11-22' },
      { no: 'C2', id: 'log-100', name: '百次通联', desc: '记录 100 条通联日志', state: 'unlocked', date: '2026-12-05' },
      { no: 'C3', id: 'log-500', name: '五百通联', desc: '记录 500 条通联日志', state: 'locked', date: '' },
      { no: 'C4', id: 'dxcc-1', name: '首个 DXCC', desc: '通联第一个 DXCC 实体', state: 'unlocked', date: '2026-11-22' },
      { no: 'C5', id: 'dxcc-50', name: 'DX 半程', desc: '通联 50 个 DXCC 实体', state: 'locked', date: '' },
      { no: 'C6', id: 'dxcc-100', name: 'DXCC 世纪俱乐部', desc: '通联 100 个 DXCC 实体', state: 'locked', date: '' },
      { no: 'C7', id: 'grid-50', name: '网格猎手', desc: '通联 50 个不同网格', state: 'locked', date: '' },
      { no: 'C8', id: 'contest-10', name: '竞赛初体验', desc: '竞赛录入 10 条通联', state: 'locked', date: '' },
    ],
  },
  {
    code: 'D',
    name: '收藏与 CW',
    en: 'BOOKMARKS & CW',
    items: [
      { no: 'D1', id: 'bookmark-10', name: '收藏达人', desc: '收藏 10 道题', state: 'unlocked', date: '2026-12-10' },
      { no: 'D2', id: 'bookmark-50', name: '收藏大师', desc: '收藏 50 道题', state: 'locked', date: '' },
      { no: 'D3', id: 'cw-copy', name: 'CW 抄收', desc: 'Koch 全字符抄收达标', state: 'locked', date: '' },
    ],
  },
];

S9.B.achievements = () => {
  const contract = S9.routeDataContract('/achievements', 'direct');
  const families = S9.ACH_FAMILIES;
  const total = families.reduce((n, f) => n + f.items.length, 0);
  const unlocked = families.reduce(
    (n, f) => n + f.items.filter((i) => i.state === 'unlocked').length,
    0,
  );
  const unlockedIn = (f) => f.items.filter((i) => i.state === 'unlocked').length;

  // 灯带：22 格一一对应 22 枚徽章；已解锁 = 金，下一枚 = 蓝闪，其余待点亮。
  const ticks = Array.from({ length: total }, (_, i) => {
    const state = i < unlocked ? 'done' : i === unlocked ? 'next' : 'pending';
    return `<i class="s9-ach-tick" data-state="${state}"></i>`;
  }).join('');

  const familyCount = (f) => `
    <span class="s9-ach-family" data-family="${f.code}">
      <span class="s9-ach-family-k">${f.code}</span>
      <span class="s9-ach-family-v">${unlockedIn(f)}<em> / ${f.items.length}</em></span>
    </span>`;

  // 铭牌：未解锁保留名称与条件（要让人知道往哪走），只把视觉与日期降为待点亮。
  const plaque = (item) => `
    <article class="s9-ach-plaque" data-state="${item.state}">
      <div class="s9-ach-plaque-top">
        <span class="s9-ach-seal" aria-hidden="true">${item.no}</span>
        <span class="s9-ach-id-code">${item.id}</span>
      </div>
      <p class="s9-ach-name">${item.name}</p>
      <p class="s9-ach-desc">${item.desc}</p>
      <div class="s9-ach-plaque-foot">
        <span class="s9-ach-state">${item.state === 'unlocked'
          ? `${F.iconSvg('check', { className: 's9-ico-inline' })}已解锁`
          : '未解锁'}</span>
        <span class="s9-ach-date">${item.state === 'unlocked'
          ? `解锁于 <b class="s9-mono">${item.date || '—'}</b>`
          : '<b class="s9-mono">—</b>'}</span>
      </div>
    </article>`;

  const shelf = (f, index) => `
    ${F.panel('', '', `
      <div class="s9-panel-head">
        <span class="s9-panel-title">
          <span class="s9-ach-shelf-dot" aria-hidden="true"></span>
          ${String(index + 1).padStart(2, '0')} / ${f.code} · ${f.name}
          <span class="s9-ach-shelf-en">${f.en}</span>
        </span>
        <span class="s9-panel-meta s9-ach-shelf-count">${f.items.length} 枚 · ${unlockedIn(f)} 已解锁</span>
      </div>
      <div class="s9-panel-body s9-ach-wall">${f.items.map(plaque).join('')}</div>
    `, { className: 's9-ach-shelf', rawBody: true, attrs: `data-family="${f.code}" ${S9.attrI(index + 2)}`, tag: 'section' })}`;

  return `
  ${F.frame('数据')}
  <div class="s9-page s9-ach-page">
    <div class="s9-ach-head" ${S9.attrI(1)}>
      <div class="s9-ach-id">
        <span class="s9-ach-kicker">LEARNING / HONOR REGISTER</span>
        <h2 class="s9-h s9-ach-title">成就墙</h2>
        <span class="s9-ach-sub">随着学习与通联积累，逐步解锁里程碑</span>
        <div class="s9-ach-meta">
          ${F.tag('22 枚 · 4 族')}
          ${F.tag('本地判定')}
          ${F.tag('示意样本')}
          ${F.btn(`学习进度 →`, { variant: 'ghost', small: true, noArrow: true, className: 's9-ach-progress', href: `#/progress`, data: { route: '/progress' } })}
        </div>
      </div>
      <div class="s9-ach-ledger">
        <div class="s9-ach-ledger-top">
          <span class="s9-ach-ledger-k">已解锁成就 / UNLOCKED</span>
          <span class="s9-ach-ratio"><b>${unlocked}</b><span>/ ${total}</span></span>
        </div>
        <div class="s9-ach-band" role="img" aria-label="${total} 枚成就中已解锁 ${unlocked} 枚">${ticks}</div>
        <div class="s9-ach-legend">
          <span><i data-state="done" aria-hidden="true"></i>已解锁 ${unlocked}</span>
          <span><i data-state="next" aria-hidden="true"></i>下一枚</span>
          <span><i aria-hidden="true"></i>未解锁 ${total - unlocked}</span>
        </div>
        <div class="s9-ach-families">${families.map(familyCount).join('')}</div>
      </div>
    </div>

    ${families.map(shelf).join('')}

    ${F.panel('05 / 状态与提示 / STATES & TOAST', '右下角浮层 · 逐条队列', `
      <div class="s9-ach-state-cols">
        <div class="s9-ach-stage">
          <span class="s9-ach-stage-tag">VIEWPORT · 右下角 / 队列逐条</span>
          <div class="s9-ach-toast" aria-hidden="true">
            <span class="s9-ach-toast-seal">B1</span>
            <span class="s9-ach-toast-body">
              <span class="s9-ach-toast-k">成就解锁 / UNLOCKED</span>
              <span class="s9-ach-toast-name">连续打卡 7 天</span>
              <span class="s9-ach-toast-desc">连续 7 天有作答</span>
            </span>
            <span class="s9-ach-toast-x">${F.iconSvg('close', { className: 's9-ico-inline' })}</span>
          </div>
        </div>
        <div class="s9-ach-state-table">
          ${F.table(['状态', '视觉', '文本 / ARIA'], [
            ['已解锁 · 有记录', '金环实底 · 金色「已解锁」', '解锁于 2026-12-08'],
            ['已解锁 · 无记录', '同上，日期位为 —', '解锁于 —'],
            ['未解锁', '虚线卡 · 灰环 · 无高亮', '未解锁 · 日期 —'],
            ['新解锁提示', '右下角浮层 · 逐条队列', 'role=status · aria-live=polite · 3.5 s'],
            ['0 / 22', '灯带全暗 · 22 枚全虚线', '不隐藏任何一格'],
          ], { density: 'compact', monoFirstCol: false })}
        </div>
      </div>
    `, { attrs: S9.attrI(6) })}

    ${F.panel('', '', `
        ${F.table(['模块', '读数 / 能力', '工程来源'], [
          ['徽章目录', `22 枚 · 名称 / 条件 / 图标`, 'ham_web_core::achievements::ACHIEVEMENTS'],
          ['解锁判定', '12 项统计 → 22 个阈值', 'AchStats · unlocked()'],
          ['学习读数', '累计答对 / 题库覆盖率 / 连续打卡 / 考试 / 每日挑战', 'study-stats · 题库 JSON · daily-checkin · exam-history · daily-challenge'],
          ['通联读数', 'QSO / 网格 / 竞赛 / DXCC', 'logbook 摘要 · dxcc_wanted_done · WANTED_ENTITIES'],
          ['收藏与 CW', '收藏数 / Koch 是否到顶', 'bookmarks · morse-koch'],
          ['解锁时间', 'id → 毫秒；升级前解锁无记录', 'achievements-unlocked'],
          ['提示已见', '只防重复提示，不参与判定', 'achievements-seen'],
          ['动作', '学习进度 →', '/progress'],
        ], { density: 'compact', monoFirstCol: false })}
        ${F.note('22 枚名称 / 条件逐字照录 core；四族分组、A1–D3 陈列号、22 格灯带、族计数与徽章环只服务扫读。已解锁集合 / 日期 / 8 / 22 为示意样本 · 非业务读数；产品页仍为旧版，本板只表达版式与状态。')}
      `, { className: 's9-ach-contract', attrs: `${S9.attrI(7)}`, bodyClassName: 's9-stack', head: F.panelHead('06 / 数据契约 / DATA CONTRACT', contract.availability) })}

    <div class="s9-ach-page-foot">
      ${F.note('成就基于本地学习、通联与收藏数据自动判定，仅保存在浏览器中。')}
      ${F.tag('示意样本 · 非业务读数')}
    </div>
  </div>`;
};
