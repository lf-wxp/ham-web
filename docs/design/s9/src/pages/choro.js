/* S9 CONSOLE · s9/src/pages/choro.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.choro = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">DXCC 着色地图 · 实体过滤</h2><div class="s9-note">逐页样板 · choropleth 三态着色 / 波段切换 / 点实体跳日志</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/dxcc-map</span><span class="s9-tag s9-tag--blue">SIG · map</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/dxcc-map · /grid-map'], ['签名', 'map · 定位脉冲'], ['核心路径', '选波段 → 看着色 → 点实体 → 跳日志']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('波段切换 / 图例', '三态着色有文字版')}
      <div class="s9-panel-body s9-stack">${F.chips(['20 m', '40 m', '全部'], { act: 'band', active: 0 })} ${F.table(['色', '状态', '含义'], [['绿', '已确认', 'QSL 已收'], ['橙', '已通联', '待确认'], ['灰', '未通联', '无记录']], { density: 'compact' })} ${F.badge('三态有文字图例', 'info')}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('实体详情 / 日志过滤', '点实体跳 /log')}
      <div class="s9-panel-body s9-stack">${F.table(['实体', '前缀', 'CQ / ITU'], [['日本', 'JA–JS', '25 / 45'], ['斐济', '3D2', '32 / 56']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['悬停实体', '描边提亮', 'aria-label 带实体名'], ['已选中', '橙左条', 'aria-current'], ['无数据', 'NO SIGNAL', 'role=status'], ['色盲模式', '文字图例', '不只靠颜色']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有分级着色与实体下钻，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
