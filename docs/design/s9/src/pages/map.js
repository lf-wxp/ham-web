/* S9 CONSOLE · s9/src/pages/map.js · 灰线地图（/grayline），纯计算 + 本台网格 */
S9.B.map = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">灰线地图 / GRAYLINE</h2>
      <div class="s9-note">当前时间 · 太阳直射点 · 晨昏圈几何；纯前端计算，不展示空间实测读数。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · MAP</span>
    </div>
    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(2)}>
      <div class="s9-panel s9-panel--inset">${F.panelHead('GRAYLINE / — UTC', '晨昏圈 · 太阳直射点')}
        <div class="s9-panel-body">
          <div class="s9-map">
            <svg viewBox="0 0 640 230" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <path d="M0 170 C 90 120, 150 190, 240 140 S 380 80, 470 130 S 580 170, 640 110" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".8" vector-effect="non-scaling-stroke"></path>
              <path d="M0 190 C 110 150, 170 210, 260 160 S 400 100, 490 150 S 590 190, 640 130" fill="none" stroke="var(--line-strong)" stroke-width="1" vector-effect="non-scaling-stroke"></path>
              <path d="M0 60 H640 M0 115 H640 M80 0 V230 M240 0 V230 M400 0 V230 M560 0 V230" stroke="var(--line)" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"></path>
              <ellipse cx="300" cy="120" rx="230" ry="78" fill="var(--blue-grid-soft)" stroke="var(--line-strong)" stroke-width="1" vector-effect="non-scaling-stroke"></ellipse>
              <circle class="s9-map-pin" cx="470" cy="98" r="6" vector-effect="non-scaling-stroke"><title>本台网格（station-info）</title></circle>
              <text x="480" y="92" font-size="9" fill="var(--muted)" font-family="var(--font-mono)">本台网格</text>
              <text x="12" y="20" font-size="9" fill="var(--muted)" font-family="var(--font-mono)">GRID / MAIDENHEAD · 等距投影</text>
            </svg>
          </div>
          <div class="s9-row" style="justify-content: space-between; margin-top: 8px">${F.label('180° W')}${F.label('0° · 晨昏线')}${F.label('180° E')}</div>
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('网格定位 / READOUT', 'MAIDENHEAD')}<div class="s9-panel-body s9-stack">
          ${F.seven('—')}
          <div class="s9-row" style="justify-content: space-between">${F.label('纬度 —')}${F.label('经度 —')}</div>
          ${F.note('本台网格来自 station-info；未填写时保持 —，不猜位置。')}
        </div></div>
        <div class="s9-panel">${F.panelHead('时间偏移 / OFFSET', 'UTC')}<div class="s9-panel-body s9-stack">
          ${F.valueField('当前 UTC', '—')}
          <div class="s9-row">${F.chips(['−6 h', '−3 h', '现在', '+3 h', '+6 h'], { act: 'chip', sm: true, active: 2 })}</div>
          ${F.note('拖动只改预览时刻；晨昏圈与直射点由该时刻现算。')}
        </div></div>
        <div class="s9-panel">${F.panelHead('太阳直射点 / SUBSOLAR', '纯计算')}<div class="s9-panel-body s9-stack">
          ${F.readout('直射纬度', '—', '°')}
          ${F.readout('直射经度', '—', '°')}
          <div class="s9-row">${F.badge('无需后端', 'green')}${F.badge('无历史趋势')}</div>
        </div></div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-MAP', '地图卫星族 · 6 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', 'SVG 底图 → 晨昏圈 / 标记 → 读数'], ['组件规范', 'F.table · F.readout · F.badge'], ['差异清单', '只做灰线；卫星过境在 /satellites，DXCC 着色在 /dxcc-map。'], ['覆盖路由', '6 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
    <div class="s9-panel" ${S9.attrI(10)}>
      ${F.panelHead('参数态 / PARAMETER STATES', '状态矩阵 · 输入输出同一视图')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['参数', '控件 / 入口', '联动状态'], [['time', '时间偏移', '晨昏圈与直射点重算'], ['grid', '本台网格', '地图标记与读数'], ['—', '无网格', '保持 —，不猜位置']], { density: 'compact' })}
        ${F.note('参数态写在所属板的状态矩阵中；不影响每条路由有板文件')}
      </div>
    </div>
  </div>`;
