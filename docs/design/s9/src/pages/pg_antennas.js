/* S9 CONSOLE · s9/src/pages/pg_antennas.js · 天线型式（/antennas），数据源 core::antennas */
S9.B.pg_antennas = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">天线型式 / ANTENNAS</h2>
      <div class="s9-note">型式对照 · 半波振子几何 · 选型要点；增益与尺寸由 core::antenna_design 现算。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · READ</span>
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('型式对照 / TYPES', '增益 · 极化 · 适用')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['型式', '典型增益', '极化', '适用'], [
          ['半波振子', '约 2.15 dBi', '取决于架设', '入门 / 单频'],
          ['垂直', '约 2–5 dBi', '垂直', '车载 / 本地'],
          ['八木', '约 8–15 dBi', '取决于振子', '定向 DX'],
          ['方框 / 环形', '约 3–6 dBi', '取决于架设', '小空间'],
          ['端馈', '约 1–3 dBi', '取决于架设', '多波段'],
        ], { density: 'compact' })}</div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('半波振子 / DIPOLE', '单线几何')}
          <div class="s9-panel-body s9-stack">
            <svg viewBox="0 0 320 90" style="width: 100%; height: 90px" aria-hidden="true">
              <path d="M20 45 H300 M160 20 V70" stroke="var(--line-strong)" stroke-width="1" fill="none"></path>
              <path d="M40 45 H150 M170 45 H280" stroke="var(--blue)" stroke-width="2" fill="none"></path>
              <path d="M150 45 Q160 8 170 45 M150 45 Q160 82 170 45" stroke="var(--accent)" stroke-width="1" fill="none"></path>
              <circle cx="160" cy="45" r="3" fill="var(--accent)"></circle>
              <text x="20" y="82" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">L/2</text>
              <text x="272" y="82" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">L/2</text>
            </svg>
            <div class="s9-row" style="justify-content: space-between">${F.label('14.200 MHz')}${F.label('L = — m / 臂')}</div>
            ${F.note('长度由 antenna_length / antenna_design 按频率与缩短系数现算；无输入时保持 —。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('选型要点 / TIPS', '先看空间与方向')}
          <div class="s9-panel-body s9-stack">
            ${F.note('空间受限先看垂直 / 环形；要定向增益看八木；多波段可看端馈。')}
            ${F.note('增益不是唯一指标：架设高度、地面与馈线损耗往往更决定实际效果。')}
          </div>
        </div>
      </div>
    </div>
  </div>`;
