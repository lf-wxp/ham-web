/* S9 CONSOLE · s9/src/pages/pg_countdown.js · 倒计时（/countdown），数据源 countdowns */
S9.B.pg_countdown = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">倒计时 / COUNTDOWN</h2>
      <div class="s9-note">考试、竞赛与活动提醒；条目来自用户录入，通知走浏览器权限。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · LOG</span>
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('条目 / ENTRIES', 'countdowns')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['标题', '目标日期', '剩余', '提醒'], [['—', '—', '—', '—']], { density: 'compact' })}
            <div class="s9-row" style="padding: 8px 12px">${F.note('countdowns 默认为空；本板不预置日期或剩余时间。')}</div></div>
        </div>
        <div class="s9-panel">${F.panelHead('新增 / ADD', '本地条目')}
          <div class="s9-panel-body s9-stack">
            ${F.field({ id: 'cd-title', label: '标题', control: F.input({ id: 'cd-title', placeholder: '如：A 类考试', ariaLabel: '倒计时标题' }) })}
            ${F.field({ id: 'cd-date', label: '目标日期', control: F.input({ id: 'cd-date', type: 'date', ariaLabel: '目标日期' }) })}
            ${F.btn('添加条目', { act: 'ax-save', variant: 'accent', small: true })}
          </div>
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('提醒 / NOTIFY', '浏览器权限')}
          <div class="s9-panel-body s9-stack">
            ${F.readout('通知权限', '—', '')}
            ${F.note('到期提醒需要浏览器通知权限；未授权时只在页面内提示。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'LOCAL')}
          <div class="s9-panel-body s9-stack">
            ${F.note('条目只存本机 localStorage（countdowns）；不进远端同步的设备专属设置另算。')}
            <div class="s9-row">${F.badge('本地数据', 'info')}${F.badge('可导出', 'green')}</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
