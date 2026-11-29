/* S9 CONSOLE · s9/src/pages/log.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.log = () => `
  ${F.frame('')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}><div><h2 class="s9-h" style="font-size: 26px">通联日志 / QSL / 成就</h2><div class="s9-note">按 UTC 时间排列 · 最近 30 条通联</div></div>${F.btn('导出 ADIF', { act: 'print', small: true, variant: 'outline' })}</div>
    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('QSO LOG / 最近通联', 'UTC · FREQ · MODE · RST')}
        <div class="s9-panel-body" style="padding: 0">
          <div class="s9-table" style="border: 0; --cols: 70px 90px 90px 70px 70px 1fr">
            <div class="s9-tr" data-head="1"><span>UTC</span><span>呼号</span><span>频率</span><span>模式</span><span>RST</span><span>备注</span></div>
            ${F.note('示意样本 · 非业务读数；logbook 默认为空，不预置 QSO。')}
            ${[['08:42', 'JA1ABC', '14.200', 'USB', '599', '20 m OPEN'], ['08:31', 'K3XYZ', '21.050', 'CW', '579', 'DX · NA'], ['08:17', 'DL9HQ', '7.074', 'FT8', '+02', 'PSKR REPORT'], ['07:58', 'BA4ST', '14.180', 'SSB', '59+20', '本地中继']].map((r) => `<div class="s9-tr" data-row="1">${r.map((x, i) => `<span class="${i < 5 ? 's9-mono' : ''}">${x}</span>`).join('')}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="s9-panel">${F.panelHead('QSL 卡片 / 设计', '金色仅达成描边')}<div class="s9-panel-body s9-stack">
        <div class="s9-qsl" data-earned="1" style="padding: 14px">
          <div class="s9-spread"><span class="s9-qsl-call" style="font-size: 18px">BA4ST</span>${F.label('QSL · 2026-11-02')}</div>
          <div class="s9-qsl-mark" style="height: 34px"></div>
          <div class="s9-row" style="justify-content: space-between">${F.label('TO JA1ABC')}${F.label('14.200 MHz · 599')}</div>
        </div>
        <div class="s9-row" style="justify-content: space-between">${F.led('tx', 'TX 已确认')}${F.led('info', 'INFO 已归档')}</div>
      </div></div>
    </div>
    <div class="s9-section" ${S9.attrI(3)}>
      ${F.sectionHead('成就墙 / 3 × 2', 'QSL 卡式勋章')}
      <div class="s9-cols" style="--cols: repeat(6, 1fr); gap: 8px">
        ${[['BA4ST', '11-02', 1, 'S9 PASS'], ['BA4ST', '10-28', 1, '18 DAYS'], ['BA4ST', '10-19', 1, '1K QSO'], ['—', '未解锁', 0, 'DXCC 100'], ['—', '未解锁', 0, 'WAS'], ['—', '未解锁', 0, 'CW']].map(([a, b, c, d]) => F.qsl(a, b, c, d)).join('')}
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-OPS', '通联活动族 · 24 条 + 日志 6 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '卡片 / 时间轴 → 徽章状态机 → 筛选分页'], ['组件规范', 'F.qsl · F.badge · F.table · F.tile'], ['差异清单', 'QSL 四色状态、ADIF 字段集、奖状申请；`/log` 已覆盖代表页。'], ['覆盖路由', '30 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；28 张页面级 + 158 张路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
