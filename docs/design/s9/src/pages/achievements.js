/* S9 CONSOLE · s9/src/pages/achievements.js · 逐页样板，归属见 s9-console-page-coverage.md */
S9.B.achievements = () => `
  ${F.frame('备考')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">成就墙 · 22 项里程碑</h2><div class="s9-note">逐页样板 · 徽章精灵 / 解锁提示 / 进度条（修正原兜底到 home 的错配）</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">/achievements</span><span class="s9-tag s9-tag--blue">SIG · board</span><span class="s9-tag">逐页样板</span></div>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('页面定位 / 精确落板', 'ROUTE → SIG → 核心操作路径')}
      <div class="s9-panel-body s9-stack">${F.table(['项', '取值'], [['路由', '/achievements'], ['签名', 'board · 卡片上抬'], ['核心路径', '看总进度 → 点徽章 → 看解锁条件']], { density: 'compact' })}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('3 × 2 徽章 / 总进度', '已解锁 — / 22')}
      <div class="s9-panel-body s9-stack">${F.note('示意样本 · 解锁日期待 achievements-unlocked 落地；已解锁数由 AchStats 派生。')}${F.tile('首次通联', '已解锁', '—')} ${F.tile('连续 7 日', '已解锁', 'streak 12')} ${F.tile('S9 合格', '已解锁', '模拟考 A')} ${F.progress(3, 4, 22)}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(4)}>
      ${F.panelHead('解锁条件 / QSL 卡式', '不靠颜色单独成立')}
      <div class="s9-panel-body s9-stack">${F.table(['徽章', '条件', '状态'], [['DXCC 100', '通联 100 实体', '未解锁'], ['连续 30 日', 'streak-30', '进行中']], { density: 'compact' })} ${F.qsl('BA4ST', '2026-11-28', true, 'S9 合格')}</div>
    </div>
    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('状态矩阵 / STATE MATRIX', '四态三通道')}
      <div class="s9-panel-body s9-stack">${F.table(['状态', '视觉', '文字 / ARIA'], [['已解锁', '金描边', 'aria-label 带日期'], ['进行中', '蓝进度', 'aria-valuenow'], ['未解锁', '灰化', 'aria-disabled'], ['新解锁', '≤1.5s 提示', 'role=status']], { density: 'compact' })}</div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>说明：独有解锁状态机与徽章资产，已有页面级板。族级矩阵只作组件契约参考，不参与覆盖判定；参数态写在本板状态矩阵中，逐项见 s9-console-page-coverage.md §6。</div>
  </div>`;
