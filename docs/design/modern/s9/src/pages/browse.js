/* S9 CONSOLE · s9/src/pages/browse.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.B.browse = () => {
  // 题目卡与收藏集同一形态（题干 → 选项 → 解析 → 折叠考点 → footer），共用 .s9-qcard-* 类。
  // 题库浏览没有分组 / 笔记 / 移出收藏，footer 只有收藏开关与示意标注。
  const rows = [
    {
      id: 'A-5', cat: '法规与执照', multi: false,
      q: '业余业务频段内，谁可以变更电台的发射频率？',
      opts: [['A', '任何持照操作员'], ['B', '电台执照持有人'], ['C', '旁观人员'], ['D', '设备销售商']],
      ans: 'B',
      note: '发射频率的设定与变更由电台执照持有人负责，操作员按授权操作。',
      facts: ['知识点：频率使用责任归属。', '参考依据：《业余无线电台管理办法》。'],
    },
    {
      id: 'B-2', cat: '模式与调制', multi: false,
      q: 'SSB 信号相比 AM 信号占用的带宽大约是多少？',
      opts: [['A', '相同'], ['B', '约一半'], ['C', '两倍'], ['D', '四倍']],
      ans: 'B',
      note: 'SSB 只发射一个边带，带宽约为 AM 的一半。',
      facts: ['知识点：边带与带宽的关系。', '参考依据：调制理论 · 单边带。'],
    },
    {
      id: 'C-9', cat: '设备与测量', multi: false,
      q: '同轴电缆的损耗随频率如何变化？',
      opts: [['A', '不变'], ['B', '频率越高损耗越大'], ['C', '频率越高损耗越小'], ['D', '只与长度有关']],
      ans: 'B',
      note: '趋肤效应与介质损耗都随频率升高而增大。',
      facts: ['知识点：传输线损耗的频率特性。', '参考依据：设备与测量 · 传输线。'],
    },
    {
      id: 'A-8', cat: '法规与执照', multi: true,
      q: '下列哪些属于业余电台执照持有人的义务？',
      opts: [['A', '保证发射符合规定'], ['B', '妥善保管电台执照'], ['C', '随时借给他人使用'], ['D', '按规定接受检查']],
      ans: 'ABD',
      note: '执照持有人须保证发射合规、保管执照并配合检查；执照不得转借。',
      facts: ['知识点：执照持有人的义务清单。', '参考依据：《业余无线电台管理办法》。'],
    },
    {
      id: 'B-11', cat: '设备与测量', multi: false,
      q: '驻波比表接在发射机与天线之间，测的是哪一段的匹配情况？',
      opts: [['A', '馈线末端'], ['B', '馈线整段'], ['C', '发射机内部'], ['D', '天线塔身']],
      ans: 'B',
      note: '驻波比表反映馈线整段的匹配状态，不区分故障点位置。',
      facts: ['知识点：驻波比测量的安装位置。', '参考依据：设备与测量 · 传输线。'],
    },
  ];
  // 分类筛选一层：全部 + 各分类带题数平铺，点分类就地过滤题目卡。
  // 统计读数从示例条目派生（真实页面由题库集合长度与分类表派生），图表与列表共用一份数据。
  const cats = ['法规与执照', '模式与调制', '设备与测量'];
  const catCount = (c) => rows.filter(r => r.cat === c).length;
  const multiCount = () => rows.filter(r => r.multi).length;
  const singleCount = () => rows.length - multiCount();
  const maxCat = Math.max(...cats.map(catCount), 1);
  const maxType = Math.max(singleCount(), multiCount(), 1);
  const card = (r) => F.panel(`${r.id} · ${r.cat}`, r.multi ? '多选' : '单选', `
    <div class="s9-qcard-q">${r.q}</div>
    <div class="s9-qcard-opts">
      ${r.opts.map(([k, t]) => `<div class="s9-qcard-opt" data-right="${r.ans.includes(k) ? 1 : 0}"><span class="s9-mono">${r.ans.includes(k) ? '✓ ' : ''}${k}</span><span>${t}</span></div>`).join('')}
    </div>
    <div class="s9-qcard-explain">
      ${F.label('解析')}
      <div>${r.note}</div>
    </div>
    <div class="s9-qcard-facts" id="browse-facts-${r.id}" hidden>
      ${r.facts.map(f => F.note(f)).join('')}
    </div>
    <div class="s9-qcard-foot">
      ${F.btn('知识考点', { act: 'fold-toggle', data: { target: `browse-facts-${r.id}` }, small: true, extra: 'aria-expanded="false"' })}
      ${F.btn('收藏', { act: 'q-book', small: true, extra: 'data-on="1" aria-pressed="true"' })}
      <span class="s9-qcard-foot-meta">${F.note('示意样本 · 非业务读数')}</span>
    </div>
  `, { attrs: `data-browse-row="1" data-bank="${r.id[0]}" data-cat="${r.cat}"` });
  return `
  ${F.frame('练题')}
  <div class="s9-page">
    ${F.panel('', '', `
      ${F.panelHead('筛选 / FILTER', '搜索 + 题库 + 分类 · 分类带题数平铺')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row" style="flex-wrap: wrap">
          ${F.input({ placeholder: '按题号 / 关键词 / 分类搜索…', ariaLabel: '题库搜索', extra: 'style="flex: 1; min-width: 220px"' })}
          ${F.chips(['A', 'B', 'C'].map(b => ({ text: `BANK ${b}`, data: { band: b }, on: S9.state.band === b })), { act: 'band' })}
          ${F.btn('SCAN 搜索', { act: 'scan', variant: 'accent', small: true, tx: 1 })}
        </div>
        <div class="s9-row" style="gap: 6px">
          ${F.chips([
            { text: '全部', data: { cat: 'all' }, on: true, count: rows.length },
            ...cats.map(c => ({ text: c, data: { cat: c }, on: false, count: catCount(c) })),
          ], { act: 'browse-cat', sm: true })}
        </div>
        ${F.note('题库条数按当前题库集合长度 · 支持题号 / 关键词 / 分类筛选')}
      </div>
    `, { rawBody: true, attrs: `${S9.attrI(1)}` })}

    ${F.panel('', '', `
      ${F.panelHead('题库概览 / OVERVIEW', '由题库集合、分类与题型派生 · 示意样本 · 非业务读数')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-cols" style="--cols: repeat(4, 1fr)">
          ${F.stat(String(rows.length), '总题数 / 题', 'QUESTIONS')}
          ${F.stat('3', '覆盖题库 / 库', 'A·B·C')}
          ${F.stat(String(multiCount()), '多选 / 题', 'MULTI')}
          ${F.stat(String(cats.length), '分类 / 类', 'CATEGORY')}
        </div>
        <div class="s9-cols" style="--cols: 1fr 1fr">
          ${F.panel('', '', `
            ${F.panelHead('分类分布', '每类题数 · 单位：题')}
            <div class="s9-panel-body s9-stack">
              ${cats.map((c) => `<div class="s9-row" style="flex-wrap: nowrap; gap: 8px"><span class="s9-label" style="width: 72px; flex: none">${c}</span><div style="flex: 1; height: 8px; border: 1px solid var(--line); background: var(--surface-2)"><div style="height: 100%; width: ${Math.round(catCount(c) / maxCat * 100)}%; background: var(--accent)"></div></div><span class="s9-mono" style="font-size: 11px">${catCount(c)}</span></div>`).join('')}
            </div>
          `, { rawBody: true })}
          ${F.panel('', '', `
            ${F.panelHead('题型分布', '单选 / 多选 · 单位：题')}
            <div class="s9-panel-body s9-stack">
              ${F.bars([singleCount(), multiCount()].map(n => Math.round(n / maxType * 100)))}
              <div class="s9-row" style="justify-content: space-between">${F.label(`单选 · ${singleCount()}`)}${F.label(`多选 · ${multiCount()}`)}</div>
            </div>
          `, { rawBody: true })}
      `, { rawBody: true, attrs: `${S9.attrI(2)}` })}
      </div>
    </div>

    ${F.panel('', '', `
      ${F.panelHead('题库浏览 / LIST', `SORT · 题号 ↑ · <span id="browse-count">${rows.length} / ${rows.length}</span> 条示例 · 示意样本 · 非业务读数`)}
      <div class="s9-panel-body s9-stack" style="gap: 10px">
        ${rows.map(card).join('')}
        ${F.btn('加载更多', { act: 'kit-page', variant: 'outline', small: true })}
        <div class="s9-row" style="justify-content: space-between">${F.label('已显示 5')}${F.label('共 — · 每批 40 条，不显示页码')}</div>
      </div>
    `, { rawBody: true, attrs: `${S9.attrI(3)}` })}

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [['共享骨架', '筛选条 → 概览图表 → 题目卡列表 → 空态'], ['组件规范', 'F.stat · F.bars · F.chip · F.btn · F.input'], ['差异清单', '题目卡与 `/bookmarks` 同形态；本页无分组 / 笔记。'], ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note(`说明：本矩阵只是组件契约参考，不作为页面覆盖口径；${S9.PAGE_LEVEL_COUNT} 张页面级 + ${S9.SKELETON_COUNT} 张路由骨架，见 s9-console-page-coverage.md §6。`)}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', '速查索引族 · 速查/题库浏览') })}
    ${F.panel('', '', `
      ${F.panelHead('参数态 / PARAMETER STATES', '状态矩阵 · 输入输出同一视图')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['参数', '控件 / 入口', '联动状态'], [['bank', 'A/B/C', '分类筛选条吸附'],['q', '题内搜索', '命中高亮'],['?multi=1', '只列多选', '计数与空态']], { density: 'compact' })}
        ${F.note('参数态写在所属板的状态矩阵中；不影响每条路由有板文件')}
      </div>
    `, { rawBody: true, attrs: `${S9.attrI(10)}` })}
  </div>`;
};
