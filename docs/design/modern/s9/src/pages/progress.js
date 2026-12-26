/* S9 CONSOLE · s9/src/pages/progress.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.B.progress = () => {
  // 设计板只画「原页面有哪些能力」，读数一律是示意样本；真实值由页面里的本地存档派生。
  const stats = [
    ['1 284', '累计作答 / 题', 'TOTAL'],
    ['82.4', '总正确率 / %', 'ACCURACY'],
    ['18', '连续打卡 / 天', 'BEST 26'],
    ['6', '模拟考 / 次', 'PASS 5'],
    ['4', '今日待复习 / 题', 'DUE'],
    ['32', '错题数 / 题', 'QRM'],
    ['12', '收藏题目 / 题', 'SAVED'],
    ['146', '通联日志 / 条', 'QSO'],
  ];
  const weekCounts = [42, 66, 55, 80, 72, 94, 61];
  const weekLabels = ['一', '二', '三', '四', '五', '六', '日'];
  const weekMax = Math.max(...weekCounts);
  const weekMean = 67;
  const weekBars = weekCounts.map(v => Math.round(v / weekMax * 100));
  const meanPct = Math.round(weekMean / weekMax * 100);

  const weakTop = [['传播', 61], ['天线', 68], ['设备', 76]];
  const exams = [
    ['11-06', '88', 'PASS'],
    ['11-02', '81', 'PASS'],
    ['10-26', '74', 'PASS'],
    ['10-19', '69', 'FAIL'],
  ];
  const planTasks = [
    ['做新题', '40 / 40', '题库剩余 681 道'],
    ['复习错题', '12 / 12', 'SM-2 今天到期'],
    ['模拟考', '1 / 1', '考前 7 天内建议'],
  ];
  const planBars = [20, 35, 45, 30, 60, 72, 58, 80, 66, 74, 62, 88, 70, 55];
  const coverage = [
    ['A 类', 1284, 1400],
    ['B 类', 860, 1200],
    ['C 类', 320, 900],
  ];
  const weakCats = [
    {
      name: '传播与电离层', rate: 61,
      subs: [['3.1', '电离层结构', 52], ['3.2', '传播预测', 64]],
    },
    {
      name: '天线与馈线', rate: 68,
      subs: [['4.2', '驻波比 SWR', 58], ['4.5', '天线增益', 72]],
    },
    {
      name: '设备与测量', rate: 76,
      subs: [['2.3', '接收机指标', 70], ['2.6', '功率测量', 80]],
    },
  ];
  const trend = [62, 70, 78, 86, 92];
  const trendLabels = ['09-15', '10-06', '10-19', '10-26', '11-02'];
  const trendPoints = trend.map((v, i) => `${40 + i * 130},${120 - (v - 50) / 50 * 100}`).join(' ');
  const achievements = [
    ['STREAK-7', '2026-11-04', 1, '连续打卡 7 天'],
    ['COVER-50', '2026-11-02', 1, '题库过半'],
    ['FIRST-PASS', '2026-10-28', 1, '首考合格'],
    ['—', '未解锁', 0, 'DXCC 100'],
    ['—', '未解锁', 0, 'CW 抄收'],
    ['—', '未解锁', 0, '五百题斩'],
  ];

  const tone = (v) => (v < 50 ? 'var(--red)' : v < 80 ? 'var(--gold)' : 'var(--green)');
  const meterLine = (name, v) => `
    <div class="s9-row" style="flex-wrap: nowrap; gap: 8px">
      <span class="s9-label" style="width: 52px">${name}</span>
      <span style="flex: 1; height: 8px; border: 1px solid var(--line); background: var(--surface-2)"><i style="display: block; height: 100%; width: ${v}%; background: ${tone(v)}"></i></span>
      <span class="s9-mono" style="width: 38px; text-align: right; font-size: 11px">${v}%</span>
    </div>`;

  return `
  ${F.frame()}
  <div class="s9-page">
    <div class="s9-stack" ${S9.attrI(1)} style="gap: 6px">
      <div class="s9-row" style="gap: 10px">
        <h2 class="s9-h" style="font-size: 28px">值机日志 / 近 28 天</h2>
        <span class="s9-tag s9-tag--blue">LOCAL · /progress</span>
        ${F.led('info', 'LOCAL DATA')}
      </div>
      <div class="s9-note">示意样本 · 非业务读数；对照原页面的 9 项学习读数、值机记录、备考计划、备考状态、覆盖率、薄弱项、成就与 DXCC。真实值由 study-stats / study-daily / daily-checkin / exam-history / mistake-book 派生。</div>
    </div>

    <div class="s9-cols" style="--cols: repeat(4, 1fr)" ${S9.attrI(2)}>
      ${stats.map(([v, l, e]) => F.stat(v, l, e)).join('')}
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        ${F.panel('值机记录 · 近 28 天', '横轴日期 / 纵轴时段 · 单位：题', `
          <div class="s9-row" style="justify-content: space-between">
            ${F.label('范围 28 天 / 原页面 13 周')}
            ${F.label('单位：题')}
          </div>
          ${F.waterfall(5, 28, 2)}
          <div class="s9-row" style="justify-content: space-between">${['10-10', '10-17', '10-24', '10-31', '11-06'].map(d => F.label(d)).join('')}</div>
          <div class="s9-row" style="justify-content: space-between">
            <div class="s9-wf-legend">${F.label('低')}<i style="background: var(--surface-2)"></i><i data-lv="1" style="background: var(--blue-flash)"></i><i data-lv="2" style="background: var(--green-lv2)"></i><i data-lv="3" style="background: var(--gold)"></i><i data-lv="4" style="background: var(--accent)"></i>${F.label('高')}</div>
            <span class="s9-note">28 天合计 <b class="s9-mono">1 040</b> 题 · 累计学习 <b class="s9-mono">540</b> 分钟</span>
          </div>
          ${F.note('原页面是 13 周 GitHub 式打卡格；设计板默认收成 28 天 × 5 档信号瀑布，13 周总览保留为范围上限，每列仍是一天，颜色只表示当日作答量。')}
        `)}

        ${F.panel('最近 7 天每日作答量', '柱顶为当日题量 · 虚线为均值', `
          <div style="position: relative">
            ${F.bars(weekBars)}
            <i aria-hidden="true" style="position: absolute; left: 0; right: 0; bottom: ${meanPct}%; border-top: 1px dashed var(--line-strong); pointer-events: none"></i>
          </div>
          <div class="s9-row" style="justify-content: space-between">${weekLabels.map(l => F.label(l)).join('')}</div>
          <div class="s9-row" style="justify-content: space-between">${F.note('均值 67 题 / 天 · 最高 94 题（周日）')}${F.label('单位：题')}</div>
        `)}

        ${F.panel('学习计划 / STUDY PLAN', 'learning-plan · 每日任务', `
          <div class="s9-cols" style="--cols: 1fr 1fr">
            ${F.readout('考试日期', '2026-12-20', '')}
            ${F.readout('每日提醒', '20:00', '')}
          </div>
          <div class="s9-row">
            ${F.label('报考类别')}
            ${F.chips(['A 类', 'B 类', 'C 类'], { sm: true, active: 0 })}
            ${F.tag('距考试 24 天', { accent: true })}
          </div>
          ${F.table(['今日任务', '进度', '说明'], planTasks, { ariaLabel: '今日任务', density: 'compact' })}
          <div class="s9-row">
            ${F.btn('去练', { act: 'go', board: 'practice', small: true, variant: 'outline', noArrow: true })}
            ${F.btn('去复习', { act: 'go', board: 'review', small: true, variant: 'outline', noArrow: true })}
            ${F.btn('去考试', { act: 'go', board: 'exam', small: true, variant: 'outline', noArrow: true })}
          </div>
          <div class="s9-row" style="justify-content: space-between">${F.label('最近 14 天作答')}${F.note('柱高 = 当日题量')}</div>
          ${F.bars(planBars)}
          ${F.note('日期、提醒与报考类别均可修改（原页面用 DatePicker / TimePicker 与 ChipGroup）；设定后按剩余题量 / 待复习错题 / 临考阶段生成今日任务，并显示在首页。')}
        `)}
      </div>

      <div class="s9-stack">
        ${F.panel('备考信号 / S-METER', 'PASS LINE S9', `
          ${F.meter('备考信号 / S-METER', 9)}
          ${F.note('口径：最近 5 次常规模拟考平均分对合格线 75%；不含薄弱项组卷。')}
        `)}

        ${F.panel('薄弱分类 / TOP 3', '正确率升序 · 单位 %', `
          ${weakTop.map(([n, v]) => meterLine(n, v)).join('')}
          ${F.note('按正确率升序，越靠前越薄弱；下方「薄弱知识点分析」展开全部与细分考点。')}
        `)}

        ${F.panel('模拟考记录', '近 4 次 · 单位 %', `
          <div style="padding: 0">
            ${exams.map(([d, v, r]) => `
              <div class="s9-list-row" data-row="1">
                <span class="s9-mono">${d}</span>
                <span class="s9-mono" style="margin-left: auto">${v}</span>
                <span class="s9-tag ${r === 'PASS' ? 's9-tag--blue' : ''}">${r}</span>
              </div>`).join('')}
          </div>
          <div class="s9-row" style="justify-content: space-between">${F.note('按交卷时间倒序')}${F.label('历史 PASS 5 / 6')}</div>
        `)}
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr; align-items: start" ${S9.attrI(4)}>
      ${F.panel('DXCC 稀有度进度', 'dxcc_wanted_done + logbook', `
        <div class="s9-spread">${F.label('已通联（含日志自动识别）')}<span class="s9-mono">9 / 20</span></div>
        ${F.progress(9, 9, 20)}
        <div class="s9-row" style="gap: 18px">
          ${F.readout('已通联网格', '12', '个')}
          ${F.readout('累计学习', '540', '分钟')}
        </div>
        <div class="s9-row">
          ${F.btn('前往 DXCC 稀有度追踪 →', { small: true, variant: 'outline', noArrow: true })}
          ${F.btn('DXCC / WAZ / WAC / VUCC 奖状进度 →', { small: true, variant: 'ghost', noArrow: true })}
        </div>
      `)}

      ${F.panel('题库覆盖率', '最新版题库 · 做过的题 / 总题数', `
        ${coverage.map(([b, c, t]) => {
          const pct = Math.round(c / t * 100);
          return `
            <div class="s9-stack" style="gap: 4px">
              <div class="s9-row" style="justify-content: space-between">${F.label(b)}<span class="s9-mono">${c} / ${t} · ${pct}%</span></div>
              ${F.progress(Math.round(pct * 0.4), -1, 40)}
              ${c < t ? F.btn('练没做过的 ' + (t - c) + ' 题', { act: 'go', board: 'practice', small: true, variant: 'ghost', noArrow: true }) : ''}
            </div>`;
        }).join('')}
        ${F.note('只统计最新版题库中做过的题；切换题库版本后按新题库重新计算。')}
      `)}
    </div>

    ${F.panel('薄弱知识点分析', '按正确率升序 · 每个分类可下钻到细分考点', `
      <div class="s9-row">
        ${F.chips(['全部', 'A 类', 'B 类', 'C 类'], { sm: true, active: 1 })}
        ${F.note('切换题库只看该题库的分类；点「练」直达专项练习。')}
      </div>
      <div class="s9-stack">
        ${weakCats.map(c => `
          <div class="s9-stack" style="gap: 4px">
            <div class="s9-row" style="flex-wrap: nowrap; gap: 8px">
              <span class="s9-label" style="width: 88px">${c.name}</span>
              <span style="flex: 1; height: 8px; border: 1px solid var(--line); background: var(--surface-2)"><i style="display: block; height: 100%; width: ${c.rate}%; background: ${tone(c.rate)}"></i></span>
              <span class="s9-mono" style="width: 42px; text-align: right">${c.rate}%</span>
              ${F.btn('练', { small: true, variant: 'ghost', noArrow: true })}
            </div>
            <div class="s9-row" style="padding-left: 96px; gap: 12px">
              ${c.subs.map(([code, name, rate]) => `<span class="s9-note"><span class="s9-mono">${code}</span> ${name} <b class="s9-mono">${rate}%</b></span>`).join('')}
            </div>
          </div>`).join('')}
      </div>
      ${F.note('按正确率升序排列，越靠前越薄弱；每个分类下可下钻到细分考点，点击「练」或「练习」可专项巩固。')}
    `, { attrs: S9.attrI(5) })}

    ${F.panel('备考状态 / MOCK TREND', '近 5 次常规模拟考 · 合格线 75%', `
      <div class="s9-row">
        ${F.chips(['A 类', 'B 类', 'C 类'], { sm: true, active: 0 })}
        <span class="s9-tag s9-tag--accent">接近了</span>
        ${F.note('多数能及格，但还不稳定。')}
      </div>
      <div class="s9-row" style="gap: 18px">
        ${F.readout('最近', '5', '次')}
        ${F.readout('平均', '77.6', '%')}
        ${F.readout('及格', '3 / 5', '')}
        ${F.readout('变化', '+6', 'pp')}
      </div>
      <svg viewBox="0 0 600 150" role="img" aria-label="最近 5 次模拟考正确率趋势，合格线 75%">
        ${[50, 75, 100].map(p => {
          const y = 120 - (p - 50) / 50 * 100;
          return `<line x1="34" x2="590" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1"></line><text x="8" y="${y + 3}" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">${p}%</text>`;
        }).join('')}
        <line x1="34" x2="590" y1="70" y2="70" stroke="var(--gold)" stroke-width="1" stroke-dasharray="4 3"></line>
        <polyline points="${trendPoints}" fill="none" stroke="var(--accent)" stroke-width="2"></polyline>
        ${trend.map((v, i) => {
          const x = 40 + i * 130;
          const y = 120 - (v - 50) / 50 * 100;
          return `<circle cx="${x}" cy="${y}" r="4" fill="${v >= 75 ? 'var(--green)' : 'var(--red)'}"></circle><text x="${x}" y="140" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">${trendLabels[i]}</text>`;
        }).join('')}
      </svg>
      ${F.note('虚线为合格线 75%；绿点及格、红点不及格。最近 5 次全部比合格线多答对 2 题以上即判定「可以去考了」。')}
    `, { attrs: S9.attrI(6) })}

    ${F.panel('成就墙 / ACHIEVEMENTS', '已解锁 12 / 22 · 完整成就墙在 /achievements', `
      <div class="s9-cols" style="--cols: repeat(3, 1fr)">
        ${achievements.map(([code, date, earned, label]) => F.qsl(code, date, earned, label)).join('')}
      </div>
      <div class="s9-row" style="justify-content: space-between">${F.note('金色描边只用于已达成；未解锁保持中性描边。')}${F.btn('全部 22 项 →', { small: true, variant: 'outline', noArrow: true })}</div>
    `, { attrs: S9.attrI(7) })}

    <div class="s9-cols" style="--cols: 1fr 1fr; align-items: start" ${S9.attrI(8)}>
      ${F.panel('能力对照 / FEATURE MAP', '原页面 → 本板', F.table(['原页面能力', '本板落点'], [
        ['9 项学习读数', '顶部 8 张 Stat 卡 + DXCC 面板（网格 / 时长）'],
        ['每日打卡（13 周）', '值机记录 · 28 天主视图（13 周范围）'],
        ['7 日作答', '最近 7 天每日作答量'],
        ['备考计划', '学习计划 / STUDY PLAN'],
        ['备考状态 / 模拟考趋势', '备考状态 / MOCK TREND'],
        ['题库覆盖率', '题库覆盖率'],
        ['薄弱知识点分析', '薄弱分类 TOP 3 + 薄弱知识点下钻'],
        ['成就墙', '成就墙 3×2 + 全部 22 项入口'],
        ['DXCC 稀有度', 'DXCC 稀有度进度'],
      ], { ariaLabel: '能力对照', density: 'compact' }))}

      ${F.panel('数据契约 / DATA CONTRACT', '本地存档 · 无需联网', `${F.table(['模块', '读数 / 能力', '工程来源'], [
        ['学习读数', '作答 / 正确率 / 连续打卡 / 模拟考', 'study-stats · daily-checkin · exam-history'],
        ['值机记录 / 7 日', '每日作答量', 'study-daily.days[].answered'],
        ['备考信号 / 模拟考', '最近 5 次平均 → S 表', 'exam-history + ExamRule'],
        ['薄弱分类 / 下钻', '分类正确率 + P 码细分', 'study-stats.categories / subs'],
        ['学习计划', '日期 / 类别 / 今日任务', 'learning-plan · study-stats · mistake-book · study-daily'],
        ['DXCC / 网格 / 时长', '实体进度 / 网格 / 累计分钟', 'dxcc_wanted_done · logbook · study-daily.duration_ms'],
        ['题库覆盖率', '做过的题 / 总题数', 'study-stats.banks[].seen × 最新题库'],
        ['成就', '已解锁 / 日期', 'AchStats 派生 · achievements-unlocked'],
      ], { density: 'compact' })}${F.note('以上均为本地存档 / 本地派生；学习计划与成就可为空，空态按原页面显示引导（如「完成练习或模拟考试后…」），不补 0、不伪造读数。示意样本 · 非业务读数。')}`)}
    </div>

    ${F.note('数据来自本地记录（练习 / 考试 / 闪卡 / 收藏 / 日志 / 打卡），无需联网。')}
  </div>`;
};
