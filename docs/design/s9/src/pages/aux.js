/* S9 CONSOLE · s9/src/pages/aux.js · 竞赛录入（/contest-log），数据源 contest-session + logbook */
S9.B.aux = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">竞赛录入 / CONTEST LOG</h2>
      <div class="s9-note">场次 · 快速录入 · 配速 · 重复检查 · Cabrillo 导出；ADIF 与 QSL 设计器在各自路由。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · LOG</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('场次 / SESSION', 'contest-session')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-cols" style="--cols: 2fr 2fr 1fr 1fr 1fr">
          ${F.field({ id: 'ct-contest', label: '竞赛', control: F.input({ id: 'ct-contest', placeholder: '选择或输入竞赛', ariaLabel: '竞赛' }) })}
          ${F.field({ id: 'ct-exch', label: '本方交换', control: F.input({ id: 'ct-exch', placeholder: '如 599 24', ariaLabel: '本方交换信息' }) })}
          ${F.field({ id: 'ct-freq', label: '频率 MHz', control: F.input({ id: 'ct-freq', placeholder: '—', ariaLabel: '频率' }) })}
          ${F.field({ id: 'ct-mode', label: '模式', control: F.input({ id: 'ct-mode', placeholder: 'CW / SSB', ariaLabel: '模式' }) })}
          ${F.field({ id: 'ct-power', label: '功率 W', control: F.input({ id: 'ct-power', placeholder: '—', ariaLabel: '功率' }) })}
        </div>
        <div class="s9-row">${F.btn('开始 / 继续场次', { act: 'ax-contest', variant: 'accent', small: true, tx: 1 })}${F.btn('结束场次', { act: 'ax-contest', variant: 'outline', small: true })}${F.note('场次字段写入 contest-session；结束前不导出。')}</div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('快速录入 / QUICK ENTRY', '键盘流 · ↵ 提交')}
          <div class="s9-panel-body s9-stack">
            ${F.seven('—', { small: true })}
            <div class="s9-row">${F.input({ placeholder: '呼号 + 对方交换，回车提交', ariaLabel: '竞赛快速录入', extra: 'style="flex:1; min-width: 200px"' })}<span class="s9-key">↵</span></div>
            <div class="s9-row">${F.chips(['CW', 'SSB', 'RTTY'], { act: 'chip', sm: true, active: 0 })}${F.chips(['160', '80', '40', '20', '15', '10'], { act: 'band', sm: true, active: 3 })}</div>
            <div class="s9-row" style="justify-content: space-between">${F.label('重复检查')}${F.label('新 DXCC')}${F.label('本次已记')}${F.label('—')}</div>
            ${F.note('重复与 SCP 提示来自本机日志；不预置呼号或成绩。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('本次记录 / RECENT', '按时间倒序')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['UTC', '呼号', '频率', '模式', '交换', '标记'], [
            ['—', '—', '—', '—', '—', '—'],
          ], { density: 'compact' })}
          <div class="s9-row" style="padding: 8px 12px">${F.note('logbook 默认为空；本板不预写 QSO 记录。')}</div></div>
        </div>
      </div>

      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('配速 / PACE', 'QSO / h')}
          <div class="s9-panel-body s9-stack">
            ${F.readout('当前配速', '—', 'QSO/h')}
            ${F.readout('峰值配速', '—', 'QSO/h')}
            ${F.readout('已录', '—', '条')}
            ${F.note('由本次场次的记录时间派生；无记录时保持 —。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('导出 / CABRILLO', '含交换与台站信息')}
          <div class="s9-panel-body s9-stack">
            ${F.btn('导出 Cabrillo', { act: 'ax-save', variant: 'accent', small: true })}
            ${F.btn('导入 Cabrillo', { act: 'ax-save', variant: 'outline', small: true })}
            ${F.note('导出结果由当前场次现场生成，不预写条数或字节数。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('不在本页 / ELSEWHERE', '相关路由')}
          <div class="s9-panel-body s9-stack">
            ${F.note('ADIF 录入在 /log；QSL 设计器在 /qsl-designer；倒计时在 /countdown；备份在 /backup。')}
          </div>
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-AUX', '日志表单族 · 6 条日志')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '场次 → 快速录入 → 配速 / 导出'], ['组件规范', 'F.field · F.table · F.btn'], ['差异清单', 'ADIF / QSL / 倒计时 / 备份各有独立路由，不并回本板。'], ['覆盖路由', '6 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
