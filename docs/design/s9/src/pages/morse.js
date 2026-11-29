/* S9 CONSOLE · s9/src/pages/morse.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.morse = () => `
  ${F.frame('备考')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">摩尔斯电键 · Koch 抄收</h2><div class="s9-note">逐页样板 · 大圆电键长按发报 / Koch 达标 / 麦克风 CW 解码</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/morse</span><span class="s9-tag s9-tag--blue">SIG · practice</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/morse'], ['签名', 'practice · 竖向翻题'], ['核心路径', '选课 → 抄收 → 达标加字符 → 发报']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('电键 / 七段读数', '输入输出同一视图')}
      <div class="s9-panel-body s9-stack">${F.seven('·−··')} ${F.chip('按下电键', { act: 'ix-play', sm: true })} ${F.progress(8, 9, 40)}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('字符错误率 / Koch', '逐字符统计')}
      <div class="s9-panel-body s9-stack">${F.table(['字符', '错误率', '状态'], [['K', '2%', '已掌握'], ['M', '8%', '练习中'], ['R', '19%', '待加强']], { density: 'compact' })} ${F.badge('达标自动加字符', 'success')}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['按下', '橙实底', 'data-state=active'], ['抄收中', '蓝游标', 'role=status'], ['达标', '绿勾', 'aria-label 带字符'], ['解码失败', '红块', 'aria-invalid']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有长按发报与字符达标状态机，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
