/* S9 CONSOLE · s9/src/pages/smith.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.smith = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">Smith 圆图 · 阻抗匹配</h2><div class="s9-note">逐页样板 · 可拖阻抗点 / L 型网络自动求解 / 参数与主图联动</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/smith</span><span class="s9-tag s9-tag--blue">SIG · tools</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/smith'], ['签名', 'tools · 图与参数联动'], ['核心路径', '拖阻抗点 → 自动求解 L 型网络 → 看结果条']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('可拖阻抗 / 结果条', 'Γ · SWR · 元件值')}
      <div class="s9-panel-body s9-stack">${F.toolChart('smith')} ${F.valueField('反射系数 Γ', '0.173')} ${F.readout('SWR', '1.42', ':1')}</div>
      ${F.note('示意样本 · 非业务读数；SWR 与匹配解由 core::smith 按当前阻抗现算。')}
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('L 型网络求解', '自动给出两组解')}
      <div class="s9-panel-body s9-stack">${F.table(['解', '串 / 并元件', '带宽'], [['A', 'L=0.82 µH · C=12 pF', '窄'], ['B', 'L=1.10 µH · C=9 pF', '宽']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['拖动中', '橙游标', 'aria-valuenow 同步'], ['已求解', '绿结果条', 'role=status'], ['无解', '红块', 'aria-invalid'], ['复位', '冷描边', 'aria-pressed']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有可拖阻抗点与自动求解，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
