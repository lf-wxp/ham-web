/* S9 CONSOLE · s9/src/pages/nec.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.nec = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">NEC 天线求解 · 3D 方向图</h2><div class="s9-note">逐页样板 · 导线拖拽编辑 / WebGL2 三维方向图 / 设计存档并排对比</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/nec</span><span class="s9-tag s9-tag--blue">SIG · tools</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/nec · /antenna-modeling'], ['签名', 'tools · 目录落点与结果滚动'], ['核心路径', '编辑导线 → 扫频 → 看三维方向图 → 存档对比']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('导线编辑 / 参数列', '段数 · 地面 · 材质')}
      <div class="s9-panel-body s9-stack">${F.field({ id: 'nec-freq', label: '中心频率', control: F.input({ id: 'nec-freq', value: '14.200', ariaLabel: '中心频率' }) })} ${F.rule()} ${F.valueField('段数', '12', '', { control: F.slider() })} ${F.readout('峰值增益', '8.5', 'dBi')}</div>
      ${F.note('示意样本 · 非业务读数；增益与方向图由 core::nec 按当前几何现算。')}
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('三维方向图 / 数据表', '主图与表同源参数')}
      <div class="s9-panel-body s9-stack">${F.workbenchChart('pattern')} ${F.table(['角度', '增益 / dBi'], [['0°', '8.5'], ['45°', '6.2'], ['90°', '−3.1'], ['180°', '1.8']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['编辑中', '橙游标', 'aria-label 带段号'], ['扫频中', '骨架屏', 'role=status'], ['已存档', '绿边', 'aria-current'], ['失败', '红块 + 重试', 'aria-invalid']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有 3D 方向图与导线拖拽编辑，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
