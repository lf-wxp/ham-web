/* S9 CONSOLE · s9/src/pages/uispec.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.uispec = () => `
  ${F.frame('关于')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">UI 设计规范 · 七板块</h2><div class="s9-note">逐页样板 · 组件 / 图标 / 色板 / 排版 / 动效与状态 / 反例清单</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/ui-spec</span><span class="s9-tag s9-tag--blue">SIG · read</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/ui-spec'], ['签名', 'read · 链接下划线擦出'], ['核心路径', '选板块 → 看规范 → 对照反例']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('七板块 / 色板', '11 档语义色阶')}
      <div class="s9-panel-body s9-stack">${F.chips(['组件', '图标', '色板', '排版', '动效', '状态', '反例'], { active: 2 })} ${F.scaleSwatches()}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('组件与状态对照', '同一份组件规范')}
      <div class="s9-panel-body s9-stack">${F.table(['组件', '状态数', '契约'], [['Button', '8', 'hover/active/focus/disabled/loading'], ['Field', '4', 'aria-invalid 唯一入口'], ['Dialog', '4 形态', 'presence 退场']], { density: 'compact' })} ${F.commandDialog({ source: 'routes', query: '', readonly: true, inputId: 'cmd-uispec', resultsId: 'cmd-uispec-results', detailId: 'cmd-uispec-detail', countId: 'cmd-uispec-count', stateId: 'cmd-uispec-state' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['选中板块', '橙左条', 'aria-current'], ['切换皮肤', 'token 覆盖', 'aria-pressed'], ['无内容', 'NO SIGNAL', 'role=status'], ['规范冲突', '红块', 'role=alert']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有规范演示与对照表，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
