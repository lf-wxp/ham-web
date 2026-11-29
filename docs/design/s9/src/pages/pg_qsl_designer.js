/* S9 CONSOLE · s9/src/pages/pg_qsl_designer.js · QSL 卡片设计（/qsl-designer），数据源 qsl-label-layout + core::qsl */
S9.B.pg_qsl_designer = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">QSL 卡片设计 / QSL DESIGNER</h2>
      <div class="s9-note">版式 · 台站信息 · 导出 PNG / 标签纸；导出结果由当前日志与台站信息现场生成。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · LOG</span>
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('版式 / LAYOUT', '140 × 89 mm')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-row" style="gap: 6px">${F.chips(['横版 · 电波', '竖版 · 呼号', '极简 · 条纹'].map((x, i) => ({ text: x, data: { k: x }, on: i === 0 })), { act: 'ax-layout', sm: true })}</div>
          <div class="s9-card" style="min-height: 132px; display: flex; flex-direction: column; justify-content: space-between">
            <div class="s9-spread">${F.label('RX·9 / HAM')}${F.mono('— MHz · —')}</div>
            <div><div class="s9-display" style="font-size: 28px">—</div>${F.note('To — · RST — · — UTC')}</div>
            ${F.rule()}
          </div>
          ${F.note('示意样本 · 非业务读数；呼号、频率与 RST 来自 station-info 与所选 QSO。')}
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('导出 / EXPORT', 'PNG · 标签纸')}
          <div class="s9-panel-body s9-stack">
            ${F.btn('导出 PNG', { act: 'ax-save', variant: 'accent', small: true })}
            ${F.btn('标签纸排版', { act: 'ax-save', variant: 'outline', small: true })}
            ${F.note('标签纸版式读 qsl-label-layout；A4 每张枚数由版式决定。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'LOCAL')}
          <div class="s9-panel-body s9-stack">
            ${F.note('卡片字段来自 logbook 与 station-info；图像导出在本地完成，不上传。')}
            <div class="s9-row">${F.badge('本地数据', 'info')}${F.badge('不上传', 'green')}</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
