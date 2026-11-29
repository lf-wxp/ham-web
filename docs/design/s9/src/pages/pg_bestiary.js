/* S9 CONSOLE · s9/src/pages/pg_bestiary.js · 干扰图鉴（/bestiary），数据源 rpg-bestiary */
S9.B.pg_bestiary = () => {
  const mobs = [
    ['QRM-042', '人为干扰', 1], ['QRN-011', '天电噪声', 1], ['FAD-203', '衰落', 0],
    ['QRM-088', '邻频压制', 0], ['SWEEP-7', '扫频干扰', 0], ['NOISE-X', '底噪异常', 0],
  ];
  return `
  ${F.frame('练题')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">干扰图鉴 / BESTIARY</h2>
      <div class="s9-note">每消除一种干扰解锁一条图鉴；条目来自 rpg-bestiary，合并导入时取并集。</div></div>
      <span class="s9-tag s9-tag--accent">已消除 — / 6</span>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('图鉴网格 / ENTRIES', '已消除 2 条为示意')}
      <div class="s9-panel-body">
        <div class="s9-cols" style="--cols: repeat(3, 1fr); gap: 8px">
          ${mobs.map(([code, name, done]) => `<button class="s9-card" data-act="q-book" data-code="${code}" data-on="${done}" style="padding: 12px; text-align: left; ${done ? 'border-color: var(--green)' : ''}"><span class="s9-mono" style="font-size: 11px; color: var(--accent-ink)">${code}</span><div style="font-size: 14px; margin-top: 6px">${name}</div><span class="s9-note">${done ? '已消除' : '未解锁'}</span></button>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(3)}>
      <div class="s9-panel">${F.panelHead('图鉴进度 / PROGRESS', 'rpg-bestiary')}
        <div class="s9-panel-body s9-stack">
          ${F.readout('已消除', '—', '条')}
          ${F.readout('总数', '6', '条')}
          ${F.progress(0, 0, 6)}
          ${F.note('示意样本 · 非业务读数；真实条目与消除状态由 rpg-bestiary 派生。')}
        </div>
      </div>
      <div class="s9-panel">${F.panelHead('解锁规则 / RULES', '战斗中首次消除')}
        <div class="s9-panel-body s9-stack">
          ${F.note('在 /battle 中首次正确处置一种干扰，即写入图鉴；重复消除不改变状态。')}
          ${F.btn('去打一场', { act: 'go', board: 'pg_battle', variant: 'accent', small: true })}
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '闯关族 · 2 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '图鉴网格 → 进度 → 规则'], ['组件规范', 'F.card · F.readout · F.progress'], ['差异清单', '战斗与星级在 /battle /map。'], ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
      </div>
    </div>
  </div>`;
};
