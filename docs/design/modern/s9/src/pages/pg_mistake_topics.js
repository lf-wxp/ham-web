/* S9 CONSOLE · s9/src/pages/pg_mistake_topics.js · 易错知识点（/mistake-topics）
   数据源：mistake-book（DomainAgg / TopicAgg）+ study-stats（累计正确率）。
   版面：页头 → 读数带 → 热度图例 → 域图谱（域头 + 知识点格）→ 空态 / 数据契约。
   板内数字为结构示意（合成数据），不是业务读数；真实口径见 s9-mistake-topics-page-redesign.md。 */

S9.B.pg_mistake_topics = () => {
  const contract = S9.routeDataContract('/mistake-topics', 'examReview');

  // 示例域按错题数降序；知识点码与名称取自 crates/core 分类树，数量为板内示意。
  const domains = [
    {
      top: '法规',
      name: '无线电法规与管理',
      mistakes: 4,
      wrong: 9,
      topics: [
        { code: '1.1.1', name: '无线电管理法规体系', mistakes: 2, rate: 0 },
        { code: '1.2.1', name: '电台设置许可申请', mistakes: 1, rate: null },
        { code: '1.3.1', name: '操作技术能力验证组织', mistakes: 1, rate: 50 },
      ],
    },
    {
      top: '基础',
      name: '电子电工基础',
      mistakes: 4,
      wrong: 8,
      topics: [
        { code: '4.1.1', name: '导体与绝缘体', mistakes: 4, rate: 0 },
      ],
    },
    {
      top: '安全',
      name: '安全与电磁防护',
      mistakes: 3,
      wrong: 7,
      topics: [
        { code: '5.1.1', name: '发射设备技术指标', mistakes: 3, rate: 67 },
      ],
    },
    {
      top: '频率',
      name: '频率与波段',
      mistakes: 2,
      wrong: 5,
      topics: [
        { code: '2.1.1', name: 'ITU 无线电区域划分', mistakes: 1, rate: null },
        { code: '2.1.2', name: '波段规划与频段使用', mistakes: 1, rate: null },
      ],
    },
  ];

  const totalMistakes = domains.reduce((sum, d) => sum + d.mistakes, 0);
  const totalWrong = domains.reduce((sum, d) => sum + d.wrong, 0);
  const topicCount = domains.reduce((sum, d) => sum + d.topics.length, 0);
  const hottest = domains
    .flatMap((d) => d.topics)
    .reduce((best, t) => (t.mistakes > best.mistakes ? t : best));
  const globalMax = hottest.mistakes;

  // 与 crates/core/src/mistake_book.rs 的 heat_level 同口径：0–4 档，0 档不入列。
  const heatLevel = (n) => {
    const ratio = n / globalMax;
    if (ratio <= .25) return 1;
    if (ratio <= .5) return 2;
    if (ratio <= .75) return 3;
    return 4;
  };
  const share = (n) => Math.round(n * 100 / totalMistakes);

  const cell = (topic) => {
    const lv = heatLevel(topic.mistakes);
    const title = topic.name.length > 16 ? ` title="${topic.name}"` : '';
    const rate = topic.rate === null
      ? '<span class="s9-atlas-cell-rate">正确率 —<span class="s9-sr-only">（暂无累计正确率）</span></span>'
      : `<span class="s9-atlas-cell-rate">正确率 ${topic.rate}%</span>`;
    return `<a class="s9-atlas-cell" data-lv="${lv}" href="#/practice" data-route="/practice?sub=${topic.code}"${title}>
      <span class="s9-sr-only">知识点：</span>
      <span class="s9-atlas-rail" aria-hidden="true"><i></i></span>
      <span class="s9-atlas-cell-main">
        <span class="s9-atlas-cell-head">
          <span class="s9-atlas-cell-name">${topic.name}</span>
          <span class="s9-atlas-cell-count s9-mono">${topic.mistakes}</span>
          <span class="s9-sr-only">道错题</span>
        </span>
        <span class="s9-atlas-cell-meta">
          <span class="s9-atlas-code s9-mono">P ${topic.code}</span>
          <span aria-hidden="true">·</span>
          ${rate}
        </span>
      </span>
      <span class="s9-sr-only">热度 ${lv}/4；专项练习</span>
    </a>`;
  };

  const domainBlock = (domain, i) => `<section class="s9-atlas-domain" aria-labelledby="atlas-domain-${i + 1}">
    <a class="s9-atlas-domain-link" href="#/practice" data-route="/practice?topic=${domain.top}">
      <span class="s9-atlas-domain-idx s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-sr-only">第 ${i + 1} 个域</span>
      <h2 class="s9-atlas-domain-name" id="atlas-domain-${i + 1}">${domain.name}</h2>
      <span class="s9-atlas-domain-meta">
        <span class="s9-mono">${domain.mistakes} 题</span>
        <span aria-hidden="true"> · </span>
        <span class="s9-mono">累计答错 ${domain.wrong} 次</span>
      </span>
      <span class="s9-atlas-share">
        <span class="s9-atlas-share-label">占 <b class="s9-mono">${share(domain.mistakes)}</b>%</span>
        <span class="s9-atlas-share-track" aria-hidden="true"><i style="width: ${share(domain.mistakes)}%"></i></span>
      </span>
      <span class="s9-atlas-domain-action">练本域 ${F.iconSvg('arrow', { className: 's9-atlas-arrow' })}</span>
    </a>
    <div class="s9-atlas-grid">${domain.topics.map(cell).join('')}</div>
  </section>`;

  const summary = `<div class="s9-atlas-summary">
    <div class="s9-atlas-stat s9-atlas-stat--total" data-source="mistake-book" data-contract="DomainAgg / TopicAgg">
      <span class="s9-atlas-stat-label">已归因错题</span>
      <span class="s9-atlas-total s9-mono">${totalMistakes}</span>
      <span class="s9-atlas-stat-line"><b class="s9-mono">${domains.length}</b> 个域 · <b class="s9-mono">${topicCount}</b> 个知识点</span>
      <span class="s9-atlas-stat-note">只统计带分类码的错题。</span>
    </div>
    <div class="s9-atlas-stat" data-source="mistake-book" data-contract="DomainAgg">
      <span class="s9-atlas-wrong">累计答错 <b class="s9-mono">${totalWrong}</b> 次</span>
      <span class="s9-atlas-stat-note">含同一题重复答错。</span>
    </div>
    <div class="s9-atlas-stat s9-atlas-stat--hottest" data-source="mistake-book" data-contract="TopicAgg">
      <span class="s9-atlas-stat-label">最热知识点</span>
      <span class="s9-atlas-hottest" title="${hottest.name}">${hottest.name}</span>
      <span class="s9-atlas-hottest-meta">
        <span class="s9-mono">P ${hottest.code}</span>
        <span aria-hidden="true"> · </span>
        <span class="s9-mono">${hottest.mistakes} 题</span>
      </span>
    </div>
  </div>`;

  const legend = `<div class="s9-atlas-legend">
    <div class="s9-atlas-legend-row">
      <span class="s9-label">热度</span>
      <span>少</span>
      ${[1, 2, 3, 4].map((lv) => `<span class="s9-atlas-swatch" data-lv="${lv}" aria-hidden="true"></span>`).join('')}
      <span>多</span>
      <span class="s9-atlas-legend-rule">格色 = 知识点错题数 ÷ 最热知识点（<b class="s9-mono">${globalMax}</b> 题）。</span>
    </div>
    <div class="s9-atlas-legend-row">点知识点 → 专项练习 · 点域行 → 练整个域；正确率为累计作答口径。</div>
  </div>`;

  return `
  ${F.frame('复习')}
  <div class="s9-page">
    <div class="s9-atlas-head" ${S9.attrI(1)}>
      <div class="s9-atlas-head-row">
        <span class="s9-atlas-kicker">EXAM / ATLAS</span>
        <span class="s9-tag s9-atlas-tag">LOCAL SAVE</span>
      </div>
      <div class="s9-atlas-head-row">
        <h2 class="s9-h s9-atlas-title">易错知识点</h2>
        ${F.btn(`全部错题 →`, { variant: 'outline', small: true, noArrow: true, href: `#/mistakes` })}
      </div>
      <span class="s9-note s9-atlas-sub">错题按域与知识点聚合成热力图</span>
    </div>

    ${F.panel('', '', `
      <div class="s9-atlas-body">
        ${summary}
        ${legend}
        <div class="s9-atlas-domains">${domains.map(domainBlock).join('')}</div>
        <div class="s9-atlas-sample">示意样本 · 非业务读数；热度按 heat_level / heat_percent 口径展示，正确率取 study-stats 累计值。</div>
      </div>
    `, { className: 's9-atlas-panel', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('域 × 知识点 / ERROR ATLAS', '按错题数从多到少') })}

    ${F.panel('', '', `
      <div class="s9-atlas-empty-body">
        <span class="s9-atlas-kicker">NO MISTAKES</span>
        <span class="s9-atlas-empty-icon">${F.iconSvg('bookmark')}</span>
        <h2>暂无错题</h2>
        <span class="s9-note">去「练习」「模拟考试」或「闪卡」作答后，答错的题目会自动收进这里。</span>
        <span class="s9-note">只有带分类码的错题会参与归因；其余错题见「全部错题」。</span>
      </div>
    `, { attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('空态 / EMPTY STATE', '无归因错题时') })}

    ${F.panel('', '', `
        <div class="s9-atlas-contract-table" tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.map((r) => [
            F.mono(r[0]),
            r[1],
            r[2],
            F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
          ]), { density: 'compact' })}
        </div>
        ${F.note(contract.note)}
        ${F.note('示意样本 · 非业务读数；板内链接落到 practice / mistakes 板，产品 href 记录在 data-route。')}
      `, { attrs: `${S9.attrI(4)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}
  </div>`;
};
