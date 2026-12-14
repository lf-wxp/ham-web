/* S9 CONSOLE · s9/src/pages/exam.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.B.exam = () => {
  const result = S9.state.examPhase === 'result';
  const time = `${pad(Math.floor(S9.state.examSeconds / 60))}:${pad(S9.state.examSeconds % 60)}`;
  return `
  ${F.frame('模拟考')}
  <div class="s9-page s9-page--tight">
    ${F.panel('', '', `
      <div class="s9-panel-body" style="padding: 10px 14px; display: flex; align-items: center; gap: 16px; flex-wrap: wrap">
        ${F.label('TX WINDOW / A 类模拟考')}
        ${F.seven(time, { valueAttrs: 'data-exam-timer', style: 'margin-left: auto' })}
        <span class="s9-timer s9-label" data-danger="${S9.state.examSeconds <= 300 ? '1' : '0'}" style="font-size: 12px">${S9.state.examSeconds <= 300 ? '剩余 05:00' : '40 题 / 60 min'}</span>
        ${F.btn(S9.state.examRunning ? '暂停计时' : '启动计时', { act: 'exam-timer', small: true })}
        ${F.btn('交卷', { act: 'exam-submit', variant: 'accent', small: true, tx: 1 })}
      </div>
    `, { rawBody: true, attrs: `${S9.attrI(1)} style="border-radius: var(--r2)"` })}
    ${result ? `
    <div class="s9-cols" style="--cols: 5fr 7fr" ${S9.attrI(2)}>
      ${F.panel('', '', `<div class="s9-panel-body s9-stack" style="align-items: flex-start">
        ${F.label('结算 / QSO REPORT')}
        <div class="s9-num" style="font-size: 56px; line-height: 1">88<span style="font-size: 18px; color: var(--muted)"> / 100</span></div>
        ${F.note('示意样本 · 非业务读数；得分与分类正确率由本次答题派生。')}
        <div class="s9-row"><span class="s9-tag s9-tag--blue">PASS · S9+</span>${F.tag('用时 42:18')}</div>
        ${F.meter('合格线对比 / S-METER')}
        ${F.btn('查看复盘', { act: 'go', board: 'mistakes', variant: 'accent', tx: 1 })}
        ${F.btn('返回窗口', { act: 'exam-back', small: true })}
      </div>`, { rawBody: true })}
      <div class="s9-stack">
        ${F.panel('', '', `
          ${[['法规', 92], ['频率', 88], ['操作', 84], ['设备', 76], ['天线', 68], ['传播', 61]].map(([a, v]) => `<div class="s9-row" style="gap: 10px; flex-wrap: nowrap"><span class="s9-label" style="width: 48px">${a}</span><div style="flex: 1; height: 8px; background: var(--surface-2); border: 1px solid var(--line)"><div style="height: 100%; width: ${v}%; background: ${v < 70 ? 'var(--accent)' : 'var(--blue)'}"></div></div><span class="s9-mono" style="font-size: 11px">${v}%</span></div>`).join('')}
        `, { bodyClassName: 's9-stack', head: F.panelHead('分类正确率', '单位 %') })}
        ${F.panel('', '', `
          <div class="s9-list-row">${F.mono('P01')}<span>天线增益与方向图</span><span class="s9-note" style="margin-left: auto">3 次</span></div>
          <div class="s9-list-row">${F.mono('P02')}<span>电离层传播与 MUF</span><span class="s9-note" style="margin-left: auto">2 次</span></div>
          <div class="s9-list-row">${F.mono('P03')}<span>馈线损耗计算</span><span class="s9-note" style="margin-left: auto">2 次</span></div>
          ${F.btn('开始自适应复习', { act: 'go', board: 'mistakes', variant: 'outline', small: true, extra: 'style="align-self: flex-start"' })}
        `, { bodyClassName: 's9-stack', head: F.panelHead('薄弱项 / 需排查', 'QRM × 3') })}
      </div>
    </div>` : `
    <div class="s9-cols" style="--cols: 9fr 3fr" ${S9.attrI(2)}>
      ${F.panel('', '', `<div class="s9-panel-body">
        <div class="s9-spread"><span class="s9-label">Q ${pad(25)} / 040 · 通联窗口中不即时判分</span>${F.label('A 类 · 单选')}</div>
        ${F.rule({ style: 'margin: 10px 0 14px' })}
        <p class="s9-question">单边带（SSB）信号占用带宽通常约为下列哪一数值？</p>
        <div class="s9-stack" style="gap: 8px">
          ${[['A', '约 2.4 kHz'], ['B', '约 25 kHz'], ['C', '约 150 kHz'], ['D', '约 6 MHz']].map(([k, v]) => `<button class="s9-option" data-act="exam-choice" data-choice="${k}" data-state="${S9.state.examChoice === k ? 'on' : ''}"><span class="s9-option-key">${k}</span><span>${v}</span>${S9.state.examChoice === k ? '<span class="s9-label" style="margin-left: auto">⌕ 已锁定，可改</span>' : ''}</button>`).join('')}
        </div>
        <div class="s9-row" style="margin-top: 14px"><span class="s9-key">←</span><span class="s9-key">→</span>${F.note('← → 切题 · 交卷前不显示对错')}</div>
      </div>`, { rawBody: true })}
      <div class="s9-stack">
        ${F.panel('', '', `
          ${F.progress(24, 24)}
          ${F.answerGrid()}
          <div class="s9-row" style="justify-content: space-between">${F.label('■ 已答')}${F.label('□ 未答')}<span class="s9-label" style="color: var(--accent-ink)">▢ 当前</span></div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('答题卡 / 10 × 4', '已答 24 / 40') })}
      </div>
    </div>`}

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [['共享骨架', '题卡横向推入 → 答题卡 → 交卷结算'], ['组件规范', 'F.answerGrid · F.seven · F.btn'], ['差异清单', 'A/B/C 配额与倒计时参数态。'], ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note(`说明：本矩阵只是组件契约参考，不作为页面覆盖口径；${S9.PAGE_LEVEL_COUNT} 张页面级 + ${S9.SKELETON_COUNT} 张路由骨架，见 s9-console-page-coverage.md §6。`)}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '备考流程族 · 2 条') })}
    ${F.panel('', '', `
        ${F.table(['参数', '控件 / 入口', '联动状态'], [['version', '题库版本', '配额重算 40/60/90'],['bank', 'A/B/C 类别', '题量与及格线切换'],['mode=weak', '薄弱项组卷', '组卷来源与错题池'],['中断恢复', '续考弹层', '恢复到上次题号']], { density: 'compact' })}
        ${F.note('参数态写在所属板的状态矩阵中；不影响每条路由有板文件')}
      `, { attrs: `${S9.attrI(10)}`, bodyClassName: 's9-stack', head: F.panelHead('参数态 / PARAMETER STATES', '状态矩阵 · 输入输出同一视图') })}
  </div>`;
};
