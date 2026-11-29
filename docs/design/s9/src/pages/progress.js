/* S9 CONSOLE · s9/src/pages/progress.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.progress = () => `
  ${F.frame('数据')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}><div><h2 class="s9-h" style="font-size: 26px">值机日志 / 近 28 天</h2><div class="s9-note">示意样本 · 非业务读数；真实值由 study-stats / daily-checkin / exam-history 派生</div></div>${F.btn('导出报告', { act: 'print', small: true, variant: 'outline' })}</div>
    <div class="s9-cols" style="--cols: repeat(4, 1fr)" ${S9.attrI(2)}>
      ${[['1 284', '已答题数 / 题', 'Δ +12%'], ['82.4', '总正确率 / %', 'S7'], ['18', '连续值机 / 天', 'BEST 26'], ['6', '模拟考 / 次', 'PASS 5']].map(([a, b, c]) => F.stat(a, b, c)).join('')}
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('值机记录 · 近 28 天', '横轴日期 / 纵轴时段 · 单位：题')}<div class="s9-panel-body s9-stack">
          ${F.waterfall(7, 28, 4)}
          <div class="s9-row" style="justify-content: space-between">${F.label('10-21')}${F.label('10-28')}${F.label('11-04')}${F.label('11-11')}${F.label('11-17')}</div>
        </div></div>
        <div class="s9-panel">${F.panelHead('最近 7 天每日作答量', '柱顶 1px 发光线 · 虚线为均值')}<div class="s9-panel-body s9-stack">
          ${F.bars([42, 66, 55, 80, 72, 94, 61])}
          <div class="s9-row" style="justify-content: space-between">${F.label('MON')}${F.label('SUN')}${F.label('均值 67 题 / 天')}</div>
        </div></div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('备考信号 / S-METER', 'S9 = 合格线')}<div class="s9-panel-body">${F.meter()}</div></div>
        <div class="s9-panel">${F.panelHead('薄弱分类', '单位 %')}<div class="s9-panel-body s9-stack">
          ${[['传播', 61], ['天线', 68], ['设备', 76]].map(([a, v]) => `<div class="s9-row" style="flex-wrap: nowrap; gap: 8px"><span class="s9-label" style="width: 40px">${a}</span><div style="flex: 1; height: 8px; border: 1px solid var(--line); background: var(--surface-2)"><div style="height: 100%; width: ${v}%; background: var(--accent)"></div></div><span class="s9-mono" style="font-size: 11px">${v}%</span></div>`).join('')}
        </div></div>
        <div class="s9-panel">${F.panelHead('模拟考记录', '近 4 次 · 单位 分')}<div class="s9-panel-body" style="padding: 0">
          ${[['11-02', '88', 'PASS'], ['10-26', '81', 'PASS'], ['10-19', '74', 'PASS'], ['10-12', '69', 'FAIL']].map(([d, v, r]) => `<div class="s9-list-row" data-row="1"><span class="s9-mono">${d}</span><span class="s9-mono" style="margin-left: auto">${v}</span><span class="s9-tag ${r === 'PASS' ? 's9-tag--blue' : ''}">${r}</span></div>`).join('')}
        </div></div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '备考流程族 · 5 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', 'Stat 卡 → 覆盖率 → 趋势'], ['组件规范', 'F.stat · F.table · F.bars'], ['差异清单', '周报 / 日历 / 报告导出差异。'], ['覆盖路由', '5 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；28 张页面级 + 158 张路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
