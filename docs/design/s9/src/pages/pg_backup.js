/* S9 CONSOLE · s9/src/pages/pg_backup.js · 数据备份（/backup），数据源全部本地 key + 可选账号同步 */
S9.B.pg_backup = () => `
  ${F.frame('关于')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">数据备份 / BACKUP</h2>
      <div class="s9-note">本地进度导出 / 导入 · 账号同步 · 自定义远端；导出与同步是用户动作产物。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · LANDING</span>
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('本地数据 / KEYS', '全部 localStorage + IndexedDB')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['类别', 'key / 存储', '说明'], [
          ['学习进度', 'practice:* / exam:*', '题库进度与考试断点'],
          ['复习', 'mistake-book / card-review / bookmarks', '错题、卡片、收藏'],
          ['通联', 'logbook / contest-session / station-info', '日志、竞赛、台站'],
          ['偏好', 'theme / locale / ui:*', '设备本地，不同步'],
          ['同步', 'remote-sync / account-sync-state', '配置与状态，不进备份'],
        ], { density: 'compact' })}</div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('导出 / 导入', 'JSON')}
          <div class="s9-panel-body s9-stack">
            ${F.btn('导出备份', { act: 'ax-save', variant: 'accent', small: true })}
            ${F.btn('导入备份', { act: 'ax-save', variant: 'outline', small: true })}
            ${F.note('导出结果由当前存储现场生成，不预写字节数。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('同步 / SYNC', '两条通道')}
          <div class="s9-panel-body s9-stack">
            ${F.readout('在线账号', '—', '')}
            ${F.readout('自定义远端', '—', '')}
            ${F.note('在线账号走 /api/account/*；自定义远端走获取 / 写入接口。未配置时保持 —。')}
          </div>
        </div>
      </div>
    </div>
  </div>`;
