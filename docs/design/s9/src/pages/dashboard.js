/* S9 CONSOLE · s9/src/pages/dashboard.js · 实时仪表盘（/dashboard），只画 /api/* 有字段的读数 */
S9.B.dashboard = () => `
  ${F.frame('数据')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">实时数据 / 传播值班台</h2>
      <div class="s9-note">SFI / Kp / A / 黑子数与波段条件来自 /api/solar · DX spots 来自 /api/spots · 每条读数带来源与时间戳</div></div>
      <div class="s9-row">${F.led('rx', 'RX 接收中')}${F.badge('实时', 'accent')}</div>
    </div>

    <div class="s9-cols" style="--cols: repeat(4, 1fr)" ${S9.attrI(2)}>
      ${[['—', '太阳通量 SFI', 'sfu'], ['—', '地磁 Kp', 'index'], ['—', 'A 指数', 'index'], ['—', '黑子数 SSN', 'count']].map(([v, k, u]) => F.stat(v, k, u)).join('')}
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('波段状态 / BAND', 'Good / Fair / Poor · 日 / 夜')}
          <div class="s9-panel-body" style="padding: 0">
            ${F.table(['波段', '时段', '条件', '来源'], [
              ['160 m', '日 / 夜', '—', '/api/solar'],
              ['80 m', '日 / 夜', '—', '/api/solar'],
              ['40 m', '日 / 夜', '—', '/api/solar'],
              ['20 m', '日 / 夜', '—', '/api/solar'],
              ['15 m', '日 / 夜', '—', '/api/solar'],
              ['10 m', '日 / 夜', '—', '/api/solar'],
            ], { density: 'compact' })}
            ${F.note('只画接口返回的条件等级与时段；没有 S 表、没有逐波段更新时间。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('DX 热点 / SPOTS', 'spotter · dx · 频率 · 备注')}
          <div class="s9-panel-body" style="padding: 0">
            ${F.table(['spotter', 'dx', '频率 MHz', '备注', 'UTC'], [['—', '—', '—', '—', '—']], { density: 'compact' })}
            ${F.note('注释是自由文本；不把它拆成 RST 或坐标，需要结构化字段时另开接口。')}
          </div>
        </div>
      </div>

      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('空间天气警报 / ALERTS', '/api/alerts')}
          <div class="s9-panel-body s9-stack">${F.tableEmpty('暂无警报 · 有 G / S / R 级事件时在此列出')}</div>
        </div>
        <div class="s9-panel">${F.panelHead('最想要 / MOST WANTED', '/api/most-wanted')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['实体', '缺口'], [['—', '—']], { density: 'compact' })}</div>
        </div>
        <div class="s9-panel">${F.panelHead('ISS / 过境窗口', '/api/iss · /api/passes')}
          <div class="s9-panel-body s9-stack">${F.readout('ISS 位置', '—', '')}${F.readout('下一过境', '—', '')}</div>
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-LIVE', '实时数据族 · 5 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '状态卡 → 条件 / 列表 → 来源与时间戳'], ['组件规范', 'F.stat · F.table · F.readout'], ['差异清单', 'DX spots / PSKR / RBN / 太阳各有独立路由；本板只做综合值班台。'], ['覆盖路由', '5 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
