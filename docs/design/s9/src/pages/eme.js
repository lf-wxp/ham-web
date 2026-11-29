/* S9 CONSOLE · s9/src/pages/eme.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.eme = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">EME 月面反射 · 共同窗口</h2><div class="s9-note">逐页样板 · 月相 / 回波多普勒 / 未来 24h 共同窗口计划器</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/eme</span><span class="s9-tag s9-tag--blue">SIG · board</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/eme'], ['签名', 'board · 数字滚动'], ['核心路径', '选台站 → 算窗口 → 排计划 → 看多普勒']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('月相 / 主读数', '共同窗口与回波')}
      <div class="s9-panel-body s9-stack">${F.seven('14.200')} ${F.stat('3', '可用窗口', '未来 24h')} ${F.readout('月距', '384 400', 'km')}</div>
      ${F.note('示意样本 · 非业务读数；月距与窗口由 core::moon / eme_plan 现算。')}
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('窗口列表 / 计划器', '逐小时窗口与仰角')}
      <div class="s9-panel-body s9-stack">${F.table(['UTC', '窗口', '仰角', '多普勒'], [['02:00', 'OPEN', '38°', '+320 Hz'], ['03:00', 'OPEN', '41°', '+280 Hz'], ['04:00', 'MARGINAL', '29°', '+210 Hz']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['OPEN', '绿', '文字 OPEN'], ['MARGINAL', '琥珀', '文字 MARGINAL'], ['CLOSED', '灰', 'aria-disabled'], ['加载中', '骨架屏', 'role=status']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有天文计算与窗口表，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
