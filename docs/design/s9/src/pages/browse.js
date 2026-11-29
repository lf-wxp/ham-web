/* S9 CONSOLE · s9/src/pages/browse.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.browse = () => `
  ${F.frame('练题')}
  <div class="s9-page">
    <div class="s9-panel" ${S9.attrI(1)}>
      <div class="s9-panel-body s9-row" style="flex-wrap: wrap">
        ${F.input({ placeholder: '按题号 / 关键词 / 分类搜索…', ariaLabel: '题库搜索', extra: 'style="flex: 1; min-width: 220px"' })}
        ${F.chips(['A', 'B', 'C'].map(b => ({ text: `BANK ${b}`, data: { band: b }, on: S9.state.band === b })), { act: 'band' })}
        ${F.btn('SCAN 搜索', { act: 'scan', variant: 'accent', small: true, tx: 1 })}
        ${F.note('题库条数按当前题库集合长度 · 支持题号 / 关键词 / 分类')}
      </div>
    </div>
    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('题库索引', 'SORT · 题号 ↑ · 示意样本')}
        <div class="s9-panel-body" style="padding: 0">
          ${Array.from({ length: 7 }, (_, i) => `<div class="s9-list-row" data-row="1">
            <span class="s9-mono" style="color: var(--accent-ink); width: 54px">${pad(120 + i * 4)}</span>
            <span style="flex: 1">${['业余业务频段内的发射权限', 'SSB 信号占用带宽', '同轴电缆损耗与频率关系', '天线增益的 dBi / dBd 换算', '电离层 MUF 与跳距', 'RST 报告中 T 的含义', '驻波比与反射功率'][i]}</span>
            <span class="s9-tag">${['REG', 'FRQ', 'EQP', 'ANT', 'PRP', 'OPS', 'TRM'][i]}</span>
            ${F.led(i === 3 ? 'warn' : 'rx', i === 3 ? '待排查' : '已收录')}
            <span class="s9-task-arrow">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel s9-panel--inset">${F.panelHead('检索结果', '0 条')}<div class="s9-panel-body s9-stack">
          ${F.tableEmpty('NO RESULT · 换一个关键词，或清除筛选条件')}
          ${F.btn('清除筛选', { act: 'chip', variant: 'outline', small: true })}
        </div></div>
        <div class="s9-panel">${F.panelHead('加载更多 / LOAD MORE', '已显示 — / 共 —')}<div class="s9-panel-body s9-stack">
          ${F.note('每批 40 条；滚动到底或点按钮继续，不显示页码。')}
          ${F.btn('加载更多', { act: 'kit-page', variant: 'outline', small: true })}
          <div class="s9-row" style="justify-content: space-between">${F.label('已显示 —')}${F.label('共 —')}</div>
        </div></div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', '速查索引族 · 速查/题库浏览')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '筛选条吸附 → 左侧标尺 → 行长入位 → 空态'], ['组件规范', 'F.table · F.chip · F.tableEmpty'], ['差异清单', '分类 / 题号 / 收藏筛选参数态。'], ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；28 张页面级 + 158 张路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
    <div class="s9-panel" ${S9.attrI(10)}>
      ${F.panelHead('参数态 / PARAMETER STATES', '状态矩阵 · 输入输出同一视图')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['参数', '控件 / 入口', '联动状态'], [['bank', 'A/B/C', '分类筛选条吸附'],['q', '题内搜索', '命中高亮'],['?multi=1', '只列多选', '计数与空态']], { density: 'compact' })}
        ${F.note('参数态写在所属板的状态矩阵中；不影响每条路由有板文件')}
      </div>
    </div>
  </div>`;
