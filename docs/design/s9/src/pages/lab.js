/* S9 CONSOLE · s9/src/pages/lab.js · SDR 瀑布（/sdr-waterfall），只做相对比较 */
S9.B.lab = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-cols" style="--cols: 3fr 9fr" ${S9.attrI(1)}>
      <div class="s9-panel">${F.panelHead('控制台 / RIG', 'SIG · LAB')}
        <div class="s9-panel-body s9-stack" style="gap: 16px">
          ${F.valueField('输入源', '麦克风 / WAV', { control: F.chips(['麦克风', 'WAV 文件'], { act: 'chip', sm: true, active: 0 }) })}
          ${F.valueField('中心频率 / MHz', '—', { control: F.slider() })}
          ${F.valueField('增益 GAIN', '—', { control: F.knob() })}
          ${F.field({ id: 'sdr-bw', label: '带宽 BW', control: F.input({ id: 'sdr-bw', placeholder: '—', ariaLabel: '带宽' }) })}
          ${F.rule()}
          <div class="s9-row">${F.switch('run', S9.state.run, 'STOP', 'RUN')}<span class="s9-label">${S9.state.run ? 'RX 接收中' : '待输入信号'}</span></div>
          <div class="s9-cols" style="--cols: 1fr 1fr; gap: 6px">${F.led(S9.state.run ? 'rx' : 'off', 'RX / 输入')}${F.led('warn', 'WARN 过载')}${F.led('info', 'INFO 噪声底')}${F.led('off', 'Off 空环')}</div>
          <div class="s9-row">${F.btn(S9.state.run ? 'STOP' : 'RUN', { act: 'run', variant: 'accent', small: true, tx: 1 })}${F.btn('NO SIGNAL', { act: 'no-signal', small: true })}</div>
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel s9-panel--inset">${F.panelHead('主显示 / 16:9 示波屏', '相对幅度 · 不做绝对 dBm')}
          <div class="s9-panel-body s9-stack">
            ${F.scope({ h: 210, peakLabel: 'PEAK（相对）', emptyLabel: 'NO SIGNAL · 等待麦克风或 WAV', caption: '横轴 MHz · 纵轴相对幅度；噪声底 = 0 dB' })}
            <div class="s9-row" style="justify-content: space-between">${F.label('起始')}${F.label('中心')}${F.label('结束')}</div>
            ${F.note('产品口径：只做相对比较；声卡增益未校准，不显示 dBm 绝对读数。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('瀑布图 / WATERFALL', '单位：相对底噪')}<div class="s9-panel-body s9-stack">
          ${F.waterfall(4, 28, 7)}
          <div class="s9-row" style="justify-content: space-between">${F.label('弱')}${F.label('相对能量')}${F.label('强')}</div>
        </div></div>
        <div class="s9-panel">${F.panelHead('噪声底 / NOISE FLOOR', '相对值')}<div class="s9-panel-body s9-stack">
          ${F.readout('10% 分位本底', '—', 'dB（相对）')}
          ${F.readout('占用率', '—', '%')}
          ${F.readout('前后差', '—', 'dB')}
          ${F.note('由 noise-floor-samples 与本次输入比较得出；不做绝对噪声温度换算。')}
        </div></div>
      </div>
    </div>
    <div class="s9-note" ${S9.attrI(2)}>无信号时屏内显示「NO SIGNAL · 等待麦克风或 WAV」；加载中一律用扫描线代替转圈。空态不留空白卡。</div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-DEC', '解码器族 · 13+ 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '控制台 / 主显示 / 瀑布 / 噪声底'], ['组件规范', 'F.scope · F.waterfall · F.chip · F.led'], ['差异清单', '本板只做 SDR 瀑布；FT8 等解码器各有独立路由，不在此解码。'], ['覆盖路由', '13 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
