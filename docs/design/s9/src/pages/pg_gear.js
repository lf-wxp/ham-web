/* S9 CONSOLE · s9/src/pages/pg_gear.js · 设备评测与选购（/gear），数据源 core::gear / gear_rx / gear_score */
S9.B.pg_gear = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">设备评测与选购 / GEAR</h2>
      <div class="s9-note">机型库 · 六轴加权得分 · 接收机实测指标 · 用户实测值；缺数据的轴不给分。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · TOOLS</span>
    </div>
    <div class="s9-row" ${S9.attrI(2)}>${F.chips(['全部', 'HF', '便携', '手持', '车载', 'SDR', '附件'], { act: 'chip', sm: true, active: 0 })}</div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-panel">${F.panelHead('机型对比 / COMPARE', '三机 · 单位见列头')}
        <div class="s9-panel-body s9-stack">
          ${[['接收灵敏度', 92, 78, 85], ['发射功率', 100, 50, 20], ['动态范围', 88, 95, 72], ['体积', 60, 45, 90]].map(([a, ...v]) => `<div class="s9-row" style="gap: 6px; flex-wrap: nowrap"><span class="s9-label" style="width: 72px">${a}</span>${v.map((n, i) => `<div style="flex: 1; height: 6px; background: var(--surface-2)"><div style="height: 100%; width: ${n}%; background: ${['var(--blue)', 'var(--green)', 'var(--gold)'][i]}"></div></div>`).join('')}</div>`).join('')}
          <div class="s9-row" style="justify-content: space-between">${F.label('机型 A')}${F.label('机型 B')}${F.label('机型 C')}</div>
          ${F.note('示意样本 · 非业务读数；真实条形由 gear_score 按用途权重计算。')}
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('评测口径 / METHOD', '三类数据分开')}
          <div class="s9-panel-body s9-stack">
            ${F.note('器材库是公开且稳定的高层次信息；接收机实测来自 Rob Sherwood 的表，只在他测过的机型上有值。')}
            ${F.note('加权得分按用途折算 0–100；缺数据的轴跳过，依据不足时只说明、不给分。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('六轴雷达 / RADAR', '示意样本')}
          <div class="s9-panel-body s9-stack">
            <svg viewBox="0 0 200 180" style="width:100%; height:180px" aria-hidden="true">
              <polygon points="100,25 161,60 161,130 100,165 39,130 39,60" fill="none" stroke="var(--line)" stroke-width="1"></polygon>
              <polygon points="100,60 130,77 130,113 100,130 70,113 70,77" fill="none" stroke="var(--line)" stroke-width="1"></polygon>
              ${[[100,25],[161,60],[161,130],[100,165],[39,130],[39,60]].map(([x,y]) => `<line x1="100" y1="95" x2="${x}" y2="${y}" stroke="var(--line)" stroke-width="1"></line>`).join('')}
              <polygon points="100,45 145,73 145,118 100,145 55,118 55,73" fill="var(--blue-wash)" stroke="var(--blue)" stroke-width="1.5"></polygon>
              <polygon points="100,58 132,78 132,110 100,132 68,110 68,78" fill="none" stroke="var(--green)" stroke-width="1.5"></polygon>
              <polygon points="100,68 122,82 122,106 100,122 78,106 78,82" fill="none" stroke="var(--gold)" stroke-width="1.5"></polygon>
            </svg>
            ${F.note('示意样本 · 非业务读数；六轴为接收 / 发射 / 动态 / 体积 / 功耗 / 接口，缺数据的轴跳过。')}
            ${F.readout('加权得分', '—', '/ 100')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('用户实测 / LOCAL', '只存本机')}
          <div class="s9-panel-body s9-stack">
            ${F.note('用户录入的实测值只存本地（gear-measurements），不进任何导出。')}
            <div class="s9-row">${F.badge('本地数据', 'info')}${F.badge('可选录入', 'accent')}</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
