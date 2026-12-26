/* S9 CONSOLE · s9/src/pages/pg_exam_schedule.js · 考试日程（/exam-schedule）页面级板
   数据源：ham_web_core::exam_schedule（CHANNELS / CONFIRM_ITEMS / NEXT_STEPS 静态清单）。
   版面：页头 → 口径声明 + 三步路线 → 01 去哪里查 → 02 核对项 → 03 查完之后 → 口径 → 数据契约。
   本页没有业务读数、筛选、详情与写操作；板内文案照录产品词条，只有 1 个外链与 3 个站内跳转。 */

S9.B.pg_exam_schedule = () => {
  const contract = S9.routeDataContract('/exam-schedule', 'examData');

  const channels = [
    {
      no: 'CH-01',
      name: 'CRAC 官网',
      what: '题库更新说明、全国性的考试与操作证政策公告',
      entry: '网站的通知公告栏目（crac.org.cn）',
      url: 'https://www.crac.org.cn/',
    },
    {
      no: 'CH-02',
      name: '省级无线电管理机构',
      what: '本省的考试批次、报名时间、考点与收费',
      entry: '省工信厅 / 经信委官网的「无线电管理」或「通知公告」栏目；各省入口不同，按省份名加「操作技术能力验证」搜索',
      url: '',
    },
    {
      no: 'CH-03',
      name: '考点与本地协会',
      what: '具体考场、时间调整、证件与入场要求',
      entry: '报名时留下的通知渠道，以及本地业余无线电协会的公众号 / 群',
      url: '',
    },
  ];

  const checks = [
    ['公告对应的类别', '公告写明是 A、B、C 哪一类：B 类要求持证满 6 个月，C 类要求载明 30MHz 以下频段的执照满 18 个月。'],
    ['报名截止与材料', '截止时间、证件与照片要求、缴费方式；过期不补，材料不齐当天进不了考场。'],
    ['考试方式与时长', '机考还是纸笔、题量与时长；与本站模拟考试不一致时以公告为准。'],
    ['考点与场次', '具体地址、开场时间、要带的证件；异地考点要预留交通时间。'],
    ['成绩与证书', '出分时间与查询方式、证书领取或邮寄安排。'],
  ];

  const steps = [
    {
      no: '01',
      title: '填进备考计划',
      desc: '设定考试日期与类别，按剩余题量与待复习错题给出每日任务，最后 7 天每天一套模拟考试。',
      action: '去备考计划',
      href: '#/pg_study_calendar',
      route: '/study-calendar',
      icon: 'calendar',
      primary: true,
    },
    {
      no: '02',
      title: '加一条倒计时',
      desc: '把考试日加进倒计时，到期用浏览器通知提醒。',
      action: '去倒计时',
      href: '#/pg_countdown',
      route: '/countdown',
      icon: 'clock',
      primary: false,
    },
    {
      no: '03',
      title: '先做一套模拟考试',
      desc: '按真实配额抽题计时，交卷看评级与各分类正确率，判断还差多少。',
      action: '去模拟考试',
      href: '#/exam',
      route: '/exam',
      icon: 'clipboard',
      primary: false,
    },
  ];

  const channelRow = (c) => `<li class="s9-exs-ch">
    <span class="s9-exs-ch-no s9-mono">${c.no}</span>
    <div class="s9-exs-ch-main">
      <h3 class="s9-exs-ch-name">${c.name}</h3>
      <p class="s9-exs-ch-what"><span class="s9-exs-k">能查到</span>${c.what}</p>
    </div>
    <div class="s9-exs-entry">
      <span class="s9-exs-k">入口</span>
      <p class="s9-exs-entry-text">${c.entry}</p>
    </div>
    <div class="s9-exs-ch-act">${
      c.url
        ? `${F.btn(`打开官网${F.iconSvg('external', { className: 's9-ico-inline' })}`, { variant: 'outline', small: true, className: 's9-exs-ch-link', href: `${c.url}`, extra: `target="_blank" rel="noopener noreferrer" title="在新窗口打开 CRAC 官网"` })}`
        : '<span class="s9-exs-ch-none">无统一网址</span>'
    }</div>
  </li>`;

  const checkRow = (item, i) => `<li class="s9-exs-check">
    <span class="s9-exs-check-no s9-mono">${String(i + 1).padStart(2, '0')}</span>
    <span class="s9-exs-check-title">${item[0]}</span>
    <span class="s9-exs-check-desc">${item[1]}</span>
  </li>`;

  const stepCard = (s) => `<li class="s9-exs-step"${s.primary ? ' data-primary="1"' : ''}>
    <div class="s9-exs-step-top">
      <span class="s9-exs-step-no s9-mono">${s.no}</span>
      <span class="s9-exs-step-ico" aria-hidden="true">${F.iconSvg(s.icon)}</span>
    </div>
    <h3 class="s9-exs-step-title">${s.title}</h3>
    <p class="s9-exs-step-desc">${s.desc}</p>
    ${F.btn(s.action, { variant: s.primary ? 'accent' : 'outline', className: 's9-exs-step-btn', href: s.href, data: { route: s.route } })}
  </li>`;

  return `
  ${F.frame()}
  <div class="s9-page s9-exs-page">
    <div class="s9-exs-head" ${S9.attrI(1)}>
      <div class="s9-exs-head-main">
        ${F.label('LEARNING / EXAM SCHEDULE')}
        <h2 class="s9-h s9-exs-title">考试日程</h2>
        <p class="s9-exs-sub">排期由各省无线电管理机构发布，这里给出查询渠道与核对要点</p>
      </div>
      <div class="s9-exs-head-side">
        <div class="s9-exs-head-tags">
          ${F.tag('静态说明')}
          ${F.tag('本站不存日期')}
        </div>
      </div>
    </div>

    <section class="s9-exs-scope" aria-label="口径声明与阅读顺序" ${S9.attrI(2)}>
      <div class="s9-exs-scope-main">
        ${F.label('READ FIRST')}
        <p class="s9-exs-scope-text">本站不发布考试排期，也不跟踪各地的报名时间。考试时间以省级无线电管理机构的公告为准；查到日期后，把它记进备考计划与倒计时，按考试日倒排复习任务。</p>
      </div>
      <div class="s9-exs-route" role="list" aria-label="本页阅读顺序">
        <div class="s9-exs-route-step" role="listitem">
          <span class="s9-exs-route-no s9-mono">01</span>
          <span class="s9-exs-route-name">查渠道</span>
          <span class="s9-exs-route-meta">3 个</span>
        </div>
        <div class="s9-exs-route-step" role="listitem">
          <span class="s9-exs-route-no s9-mono">02</span>
          <span class="s9-exs-route-name">核对公告</span>
          <span class="s9-exs-route-meta">5 项</span>
        </div>
        <div class="s9-exs-route-step" role="listitem">
          <span class="s9-exs-route-no s9-mono">03</span>
          <span class="s9-exs-route-name">接上站内</span>
          <span class="s9-exs-route-meta">3 个入口</span>
        </div>
      </div>
    </section>

    ${F.panel('', '', `
        <ul class="s9-exs-channels" aria-label="查询渠道">${channels.map(channelRow).join('')}</ul>
        <div class="s9-exs-panel-foot">${F.note('只有 CRAC 有统一官网；省级机构与考点各写各的入口，没有统一网址，入口一栏写成可以照做的句子。')}</div>
      `, { attrs: `${S9.attrI(3)}`, flush: true, bodyClassName: 's9-exs-flush', head: F.panelHead('01 去哪里查 / WHERE TO LOOK', '渠道 · 3 个 · 先全国后本省再考点') })}

    ${F.panel('', '', `
        <ul class="s9-exs-checks" aria-label="看到公告后核对的五项">${checks.map(checkRow).join('')}</ul>
        <div class="s9-exs-panel-foot">${F.note('这五项决定「报了名能不能进考场」；公告里没写的，按报名渠道问清楚。')}</div>
      `, { attrs: `${S9.attrI(4)}`, flush: true, bodyClassName: 's9-exs-flush', head: F.panelHead('02 看到公告后核对 / CHECK THESE', '核对项 · 5 项 · 按公告逐条对照') })}

    ${F.panel('', '', `
        <ul class="s9-exs-steps" aria-label="查到日期之后可以去的站内页面">${steps.map(stepCard).join('')}</ul>
      `, { attrs: `${S9.attrI(5)}`, bodyClassName: '', head: F.panelHead('03 查到日期之后 / AFTER THE DATE', '站内入口 · 3 个 · 先排任务再设提醒最后摸底') })}

    ${F.panel('', '', `
        <div class="s9-exs-rules">
          <div class="s9-exs-rule">
            ${F.label('LINKS')}
            <span class="s9-exs-rule-title">1 个外链 + 3 个站内跳转</span>
            ${F.note('只有 CRAC 有官网；三个站内入口分别去备考计划、倒计时与模拟考试。')}
          </div>
          <div class="s9-exs-rule">
            ${F.label('READINGS')}
            <span class="s9-exs-rule-title">本页没有业务读数</span>
            ${F.note('不画日期、倒计时或进度；路线条的 3 / 5 / 3 是结构计数，来自现有清单长度。')}
          </div>
          <div class="s9-exs-rule">
            ${F.label('FILTERS')}
            <span class="s9-exs-rule-title">没有筛选、详情与写操作</span>
            ${F.note('三段都是静态文案，不分页、不搜索、不提供「我已报名」之类的状态。')}
          </div>
        </div>
      `, { attrs: `${S9.attrI(6)}`, bodyClassName: '', head: F.panelHead('口径与边界 / RULES', '静态页 · 没有读数 · 没有筛选与详情') })}

    <div class="s9-exs-foot" ${S9.attrI(7)}>
      ${F.note('数据来自 ham_web_core::exam_schedule 的静态渠道清单；本页不请求后端，也不保存本地状态。')}
      ${F.tag('STATIC')}
    </div>

    ${F.panel('', '', `
        <div class="s9-exs-contract" tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.slice(0, 3).concat([
            ['图形与读数', '本页没有业务读数', '渠道 / 核对项 / 站内入口都是静态文案', '不适用'],
          ]).map((r) => [
            F.mono(r[0]),
            r[1],
            r[2],
            F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
          ]), { density: 'compact' })}
        </div>
        ${F.note(contract.note)}
      `, { attrs: `${S9.attrI(8)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}
  </div>`;
};
