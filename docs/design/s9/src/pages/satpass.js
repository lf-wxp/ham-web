/* S9 CONSOLE · s9/src/pages/satpass.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.satpass = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">卫星过境 · 多普勒 · 旋转器</h2><div class="s9-note">逐页样板 · AOS–LOS / 多普勒逐秒修正 / 线性转发器 / GS-232 自动跟踪</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/satellites</span><span class="s9-tag s9-tag--blue">SIG · map</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 逐页判定', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/satellites'], ['签名', 'map · 标记悬浮'], ['核心路径', '选卫星 → 看过境 → 调转发器 → 跟踪旋转器']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('过境列表 / 主显示', 'TLE + SGP4 未来 24h')}
      <div class="s9-panel-body s9-stack">${F.table(['卫星', 'AOS', 'LOS', '仰角'], [['AO-91', '08:42', '08:56', '62°'], ['ISS', '09:17', '09:24', '38°'], ['NOAA-19', '11:03', '11:15', '51°']], { density: 'compact' })} ${F.meter('下行信号 / S-METER')}</div>
      ${F.note('示意样本 · 非业务读数；过境由 /api/passes，信号读数为界面示意。')}
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('转发器 / 旋转器', '线性转发器调谐 + GS-232')}
      <div class="s9-panel-body s9-stack">${F.valueField('下行', '435.300 MHz', '', { control: F.knob() })} ${F.valueField('旋转器方位', '218°', '', { control: F.slider() })} ${F.led('rx', 'RX 跟踪中')}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['待过境', '冷描边', 'aria-label 带时间'], ['跟踪中', '橙游标', 'role=status'], ['失锁', '红块', 'aria-invalid'], ['未连接', '灰化', 'aria-disabled']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有实时轨道与硬件控制，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
