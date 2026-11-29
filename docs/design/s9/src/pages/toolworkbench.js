/* S9 CONSOLE · s9/src/pages/toolworkbench.js · 波形实验室（/waveform-lab），数据源 core::waveform_lab */
S9.B.toolworkbench = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">波形实验室 / WAVEFORM LAB</h2>
      <div class="s9-note">调制波形与频谱 · 星座图与眼图 · 滤波器响应 · 香农容量；四块面板由同一组参数驱动。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · TOOLS</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('参数 / PARAMETERS', '改一处，四块面板同时重算')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row" style="gap: 6px">${F.chips(['QPSK', '16-QAM', 'FSK', 'OFDM'], { act: 'wb-chart', sm: true, active: 0 })}</div>
        <div class="s9-cols" style="--cols: 1fr 1fr 1fr">
          ${F.field({ id: 'wb-freq', label: '载波频率 / MHz', control: F.input({ id: 'wb-freq', value: '14.200', ariaLabel: '载波频率' }) })}
          ${F.field({ id: 'wb-sym', label: '符号率 / kBd', control: F.input({ id: 'wb-sym', value: '1.2', ariaLabel: '符号率' }) })}
          ${F.field({ id: 'wb-snr', label: '信噪比 / dB', control: F.input({ id: 'wb-snr', value: '12', ariaLabel: '信噪比' }) })}
        </div>
        <div class="s9-row">${F.btn('噪声开 / 关', { act: 'run', small: true })}${F.btn('重置参数', { act: 'wb-param', data: { d: 0 }, small: true })}${F.note('结果由 core::waveform_lab 的纯函数计算；无输入时保持空态。')}</div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('波形与频谱 / WAVE + FFT', '横轴时间 / 频率 · 纵轴相对幅度')}
          <div class="s9-panel-body s9-stack">
            ${F.scope({ h: 150, peakLabel: 'PEAK（相对）', caption: '时间 / 频率 · 相对幅度；不显示绝对 dBm' })}
            <div class="s9-row" style="justify-content: space-between">${F.label('0 ms')}${F.label('符号率 1.2 kBd')}${F.label('10 ms')}</div>
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('滤波器响应 / FILTER', '低通 · 截止频率随参数')}
          <div class="s9-panel-body s9-stack">
            <div class="s9-tool-chart-host">${F.workbenchChart('spectrum', S9.state.freq)}</div>
            ${F.table(['阶数', '截止 / kHz', '滚降'], [['1', '—', '—'], ['2', '—', '—'], ['4', '—', '—'], ['8', '—', '—']], { density: 'compact' })}
          </div>
        </div>
      </div>

      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('星座图 / CONSTELLATION', '示意样本')}
          <div class="s9-panel-body s9-stack">
            <svg viewBox="0 0 240 140" style="width:100%; height:140px" aria-hidden="true">
              <line x1="20" y1="70" x2="220" y2="70" stroke="var(--line)" stroke-width="1"></line>
              <line x1="120" y1="12" x2="120" y2="128" stroke="var(--line)" stroke-width="1"></line>
              ${[[70, 40], [70, 100], [170, 40], [170, 100], [120, 40], [70, 70], [170, 70], [120, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--blue)" opacity=".7"></circle>`).join('')}
              <circle cx="126" cy="66" r="2" fill="var(--accent)"></circle>
              <circle cx="164" cy="103" r="2" fill="var(--accent)"></circle>
            </svg>
            ${F.note('示意样本 · 非业务读数；星座点由调制方式与噪声参数生成。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('香农容量 / SHANNON', 'bps / Hz')}
          <div class="s9-panel-body s9-stack">
            ${F.readout('信道容量', '—', 'bps/Hz')}
            ${F.readout('频谱效率', '—', 'bit/s/Hz')}
            ${F.note('C = B · log₂(1 + S/N)；无参数时保持 —。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'LOCAL')}
          <div class="s9-panel-body s9-stack">
            ${F.note('波形 / 星座 / 滤波器 / 香农四块均在浏览器本地计算，离线可用。')}
            <div class="s9-row">${F.badge('本地计算', 'green')}${F.badge('无后端', 'info')}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-WB', '工作台族 · 波形实验室')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '参数条 → 主图 → 结果 / 数据表'], ['组件规范', 'F.valueField · F.scope · F.workbenchChart · F.table'], ['差异清单', '本板只做波形实验室；NEC / Smith / VNA 各有独立路由。'], ['覆盖路由', '逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
