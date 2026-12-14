/* S9 CONSOLE · s9/src/pages/pg_bestiary.js · 干扰图鉴（/bestiary）
   数据源：mistake-book（错题条目）+ rpg-bestiary（已消除 key 集合）。
   本板按「读数与专题筛选 → 档案行 → 排查」重画；不修改产品页面。 */

S9.B.pg_bestiary = () => {
  const contract = S9.routeDataContract('/bestiary', 'examRpg');

  const topics = [
    { key: '', name: '全部专题', count: 8, all: true },
    { key: '法规', name: '无线电法规与管理', count: 4 },
    { key: '安全', name: '安全与电磁防护', count: 1 },
    { key: '设备', name: '收发设备与技术指标', count: 1 },
    { key: '基础', name: '电子电工基础', count: 1 },
    { key: '频率', name: '频率与波段', count: 1 },
  ];

  const records = [
    {
      code: 'LY0001', key: '法规', topic: '无线电法规与管理',
      q: '我国专门针对无线电管理的行政法规及其制定机构是：',
      wrong: 3, target: 4, left: 2, due: true,
    },
    {
      code: 'LY0004', key: '法规', topic: '无线电法规与管理',
      q: '我国依法负责对业余无线电台实施监督管理的机构是：',
      wrong: 2, target: 3, left: 1, due: true,
    },
    {
      code: 'LY0012', key: '法规', topic: '无线电法规与管理',
      q: '操作证书的类别与发射权限对应关系是：',
      wrong: 3, target: 4, left: 2, due: true,
    },
    {
      code: 'LY0007', key: '法规', topic: '无线电法规与管理',
      q: '业余电台在遇到干扰时，首先应当：',
      wrong: 5, target: 5, left: 4, due: true,
    },
    {
      code: 'LK0025', key: '安全', topic: '安全与电磁防护',
      q: '业余无线电发射设备的下列指标必须符合国家相关规定：',
      wrong: 4, target: 5, left: 3, days: 1,
    },
    {
      code: 'LE0011', key: '设备', topic: '收发设备与技术指标',
      q: '什么是收发信机？',
      wrong: 2, target: 3, left: 2, days: 1,
    },
    {
      code: 'LK0027', key: '基础', topic: '电子电工基础',
      q: '导体是易于传导电流的物质或材料，以下关于导体的正确描述是：',
      wrong: 1, target: 3, left: 1, days: 3,
    },
    {
      code: '', key: '频率', topic: '频率与波段',
      q: '为在世界范围内划分无线电频率，国际电信联盟《无线电规则》规定了如下区域划分：',
      wrong: 2, target: 3, left: 1, days: 5,
    },
  ];

  // 同一专题一种频谱指纹：10 列 × 6 行的列高，与像素风 QrmSignature 同源。
  const SIG_LEVELS = {
    法规: [2, 4, 3, 5, 2, 6, 3, 4, 2, 3],
    安全: [3, 2, 5, 3, 4, 2, 6, 3, 2, 4],
    设备: [2, 3, 4, 2, 5, 3, 2, 4, 3, 2],
    基础: [4, 2, 3, 5, 2, 4, 3, 2, 5, 3],
    频率: [2, 5, 3, 2, 4, 6, 2, 3, 4, 2],
    其它: [3, 2, 3, 4, 2, 3, 5, 2, 3, 2],
  };

  const sig = (key, strength) => {
    const levels = SIG_LEVELS[key] || SIG_LEVELS['其它'];
    const value = Math.max(0, Math.min(1, strength));
    return `<span class="s9-bestiary-sig" aria-hidden="true">${
      levels.map((level) => {
        const lit = 1 + Math.round((level - 1) * value);
        return `<span class="s9-bestiary-sig-col">${
          Array.from({ length: 6 }, (_, i) => {
            const row = i + 1;
            return `<i class="s9-bestiary-sig-cell"${row <= lit ? ` data-level="${row}"` : ''}></i>`;
          }).join('')
        }</span>`;
      }).join('')
    }</span>`;
  };

  const hp = (target, left) => `<span class="s9-bestiary-hp" role="progressbar" aria-label="干扰强度" aria-valuemin="0" aria-valuemax="${target}" aria-valuenow="${left}">${
    Array.from({ length: target }, (_, i) => `<i class="s9-bestiary-hp-cell"${i < left ? ' data-on="1"' : ''}></i>`).join('')
  }</span>`;

  const maxTopic = Math.max(...topics.filter((t) => !t.all).map((t) => t.count));
  const total = records.length;
  const defeated = 3;
  const dueCount = records.filter((r) => r.due).length;
  const percent = Math.round(defeated * 100 / (defeated + total));
  const progressDone = Math.round(percent * 40 / 100);

  const topicRow = (t, i) => `<button type="button" class="s9-cat-row s9-bestiary-topic" title="${t.name}" data-act="kit-chip" data-on="${i === 0 ? 1 : 0}" aria-pressed="${i === 0}">
    <span class="s9-bestiary-topic-name">${t.name}</span>
    ${t.all
      ? '<span></span>'
      : `<span class="s9-cat-track"><i class="s9-cat-fill" style="width: ${Math.round(t.count / maxTopic * 100)}%"></i></span>`}
    <span class="s9-mono">${t.count}</span>
  </button>`;

  const recordRow = (r) => `<li class="s9-bestiary-row"${r.due ? ' data-due="1"' : ''}>
    ${sig(r.key, r.left / r.target)}
    <div class="s9-bestiary-row-body">
      <div class="s9-bestiary-row-head">
        <span class="s9-mono s9-bestiary-code${r.code ? '' : ' s9-bestiary-code--none'}">${r.code || '—'}</span>
        ${r.code ? '' : '<span class="s9-sr-only">无题目编号</span>'}
        <span class="s9-bestiary-row-topic">${r.topic}</span>
        ${r.due
          ? F.tag('可以排查了', { accent: true })
          : F.tag(`${r.days} 天后可排查`)}
      </div>
      <p class="s9-bestiary-q">${r.q}</p>
      <div class="s9-bestiary-meta">
        <span>答错 <b class="s9-mono">${r.wrong}</b> 次</span>
        <span>还差 <b class="s9-mono s9-bestiary-left">${r.left}</b> 次</span>
        ${hp(r.target, r.left)}
      </div>
    </div>
    <div class="s9-bestiary-row-action">
      ${F.btn('排查', { act: 'go', board: 'pg_battle', variant: 'outline', small: true, noArrow: true })}
    </div>
  </li>`;

  const topicChips = F.chips(
    topics.map((t) => ({ text: t.name, count: t.count, act: 'kit-chip', on: t.all })),
    { sm: true },
  );

  return `
  ${F.frame('练题')}
  <div class="s9-page">
    <div class="s9-bestiary-head" ${S9.attrI(1)}>
      <div class="s9-bestiary-head-main">
        <div class="s9-label">PRACTICE / BESTIARY</div>
        <h2 class="s9-h s9-bestiary-title">干扰图鉴</h2>
        <div class="s9-note s9-bestiary-sub">每道错题都是一个干扰信号，连续答对就能把它消除 · 数据来自本地错题本与已消除记录</div>
      </div>
      <div class="s9-bestiary-head-side">
        <div class="s9-row">
          ${F.tag('LOCAL SAVE')}
          ${F.tag(`${dueCount} 可排查`, { accent: true })}
        </div>
        ${F.btn('经典错题列表', { act: 'go', board: 'mistakes', variant: 'outline', noArrow: true })}
      </div>
    </div>

    <div class="s9-bestiary-grid" ${S9.attrI(2)}>
      <div class="s9-bestiary-rail">
        ${F.panel('图鉴读数 / DEX', 'LOCAL SAVE', `
          <div class="s9-bestiary-readouts">
            ${F.readout('活跃', String(total), '个', { size: 26 })}
            ${F.readout('已消除', String(defeated), '个', { size: 26 })}
            ${F.readout('可排查', String(dueCount), '个', { size: 26 })}
          </div>
          <div class="s9-bestiary-progress">
            ${F.spread(`${F.label('排查进度')}${F.mono(`已消除 ${percent}%`)}`)}
            ${F.progress(progressDone, -1, 40)}
          </div>
          ${F.note('示意样本 · 非业务读数；真实值由本地错题本与 rpg-bestiary 派生。')}
          ${F.note('到期优先；进度 = 已消除 ÷（已消除 + 活跃），新错题会让分母变大。')}
        `, { attrs: S9.attrI(3) })}
        ${F.panel('专题筛选 / TOPICS', '按干扰数排序', `
          <div class="s9-bestiary-topic-rows" role="group" aria-label="按专题筛选">
            ${topics.map(topicRow).join('')}
          </div>
          <div class="s9-bestiary-topic-chips">${topicChips}</div>
        `, { attrs: S9.attrI(4) })}
      </div>

      <div class="s9-bestiary-archive">
        ${F.panel('', '', `
          <div class="s9-panel-body s9-bestiary-toolbar-body">
            <div class="s9-bestiary-toolbar-main">
              ${F.label('当前专题')}
              ${F.mono('全部专题')}
              ${F.note(`· ${total} 个干扰`)}
              <span class="s9-bestiary-due-first">到期优先</span>
            </div>
            ${F.btn('排查到期干扰', { act: 'go', board: 'pg_battle', variant: 'accent' })}
          </div>
        `, { className: 's9-bestiary-toolbar', rawBody: true, attrs: `${S9.attrI(5)}` })}
        <div class="s9-bestiary-archive-panel" ${S9.attrI(6)}>
          ${F.panel('干扰档案 / ENTRIES', `${total} / ${total} 个 · 到期优先`, `
            <ul class="s9-bestiary-list">${records.map(recordRow).join('')}</ul>
            <div class="s9-bestiary-more">
              ${F.note(`已显示全部 ${total} 个干扰`)}
            </div>
          `, { stack: false })}
        </div>
      </div>
    </div>

    <div class="s9-bestiary-states-wrap" ${S9.attrI(7)}>
      ${F.panel('状态矩阵 / STATES', '空图鉴 · 全部消除 · 筛选空态', `
        <div class="s9-bestiary-states">
          <div class="s9-bestiary-state">
            ${sig('其它', 0)}
            ${F.tag('NO SIGNAL')}
            <h3>图鉴还是空的</h3>
            <div class="s9-note">做错的题会变成干扰信号出现在这里，去通联试试吧。</div>
            ${F.btn('去通联', { act: 'go', board: 'quest', variant: 'accent', small: true })}
          </div>
          <div class="s9-bestiary-state">
            <span class="s9-bestiary-state-icon s9-bestiary-state-icon--check">${F.icon('check')}</span>
            ${F.tag('ALL CLEAR', { tone: 'green' })}
            <h3>干扰已全部消除</h3>
            <div class="s9-note">错题本里已经没有待排查的干扰；掌握后的条目会从错题本移出，图鉴只保留已消除的计数。</div>
            ${F.btn('去通联', { act: 'go', board: 'quest', variant: 'accent', small: true })}
          </div>
          <div class="s9-bestiary-state">
            <span class="s9-bestiary-state-icon s9-bestiary-state-icon--scan">${F.icon('scan')}</span>
            ${F.tag('EMPTY')}
            <h3>该专题暂无干扰</h3>
            <div class="s9-note">筛选后没有条目时保留列表骨架，不伪造档案；点「查看全部专题」回到全部。</div>
            ${F.btn('查看全部专题', { act: 'go', board: 'pg_bestiary', variant: 'outline', small: true, noArrow: true })}
          </div>
        </div>
        ${F.note('状态矩阵是设计板示意；真实页面按 alive / defeated / filter 进入对应状态。')}
      `)}
    </div>

    <div class="s9-bestiary-contract-wrap" ${S9.attrI(8)}>
      ${F.panel('数据契约 / DATA CONTRACT', contract.availability, `
        <div class="s9-bestiary-contract-table">
          ${F.table(
            ['契约项', '内容', '来源 / 判定', '状态'],
            contract.rows.map((r) => [
              F.mono(r[0]),
              r[1],
              r[2],
              F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
            ]),
            { density: 'compact' },
          )}
        </div>
        ${F.note(contract.note)}
        ${F.note('示意样本 · 非业务读数；真实条目来自 mistake-book，已消除计数来自 rpg-bestiary。')}
      `)}
    </div>

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [
          ['共享骨架', '读数 + 专题筛选 → 档案行 → 排查'],
          ['组件规范', 'F.readout · F.progress · F.tag · F.btn'],
          ['差异清单', '战斗与星级在 /battle /map；图鉴只做错题档案。'],
          ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '闯关族 · 2 条') })}
  </div>`;
};
