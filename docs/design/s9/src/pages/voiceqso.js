/* S9 CONSOLE · s9/src/pages/voiceqso.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.voiceqso = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">话音通联 · 录音与自评</h2><div class="s9-note">逐页样板 · 60 秒倒计时 / 录音回放 / 七项自评 / 权限错误态</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/voice-qso</span><span class="s9-tag s9-tag--blue">SIG · tools</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/voice-qso'], ['签名', 'tools · 目录落点'], ['核心路径', '开始 → 录音 → 回放 → 七项自评']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('60 秒倒计时 / 录音', '输入输出同一视图')}
      <div class="s9-panel-body s9-stack">${F.seven('00:60')} ${F.progress(0, 1, 60)} ${F.btn('开始录音', { act: 'run', variant: 'accent', small: true })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('七项自评 / 权限错误态', '三通道反馈')}
      <div class="s9-panel-body s9-stack">${F.chips(['呼号抄收正确', '信号报告完整', '用语规范'], { active: 0 })} ${F.alert('麦克风权限被拒绝：请在浏览器设置里允许后重试', { tone: 'error', dismiss: true })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['待开始', '冷描边', 'aria-label 带时长'], ['录音中', '橙脉冲', 'role=timer 不 live'], ['回放', '蓝游标', 'aria-valuenow'], ['权限拒绝', '红块 + 重试', 'role=alert']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有媒体采集与权限态，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
