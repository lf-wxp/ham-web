/* S9 CONSOLE · s9/src/pages/indexref.js · 公式速查（/formulas），数据源 core::formulas */
S9.B.indexref = () => {
  const formulas = [
    ['欧姆定律', 'U = I · R', '电压 = 电流 × 电阻'],
    ['电功率', 'P = U · I = I²R = U²/R', '功率与电压、电流、电阻的换算'],
    ['谐振频率', 'f = 1 / (2π√(LC))', 'LC 回路的谐振频率'],
    ['半波振子', 'L = 0.5 · λ · k', 'k 为缩短系数，理想自由空间取 1'],
    ['驻波比', 'SWR = (1 + |Γ|) / (1 − |Γ|)', 'Γ 为反射系数'],
    ['自由空间损耗', 'FSPL(dB) = 32.44 + 20lg d(km) + 20lg f(MHz)', 'Friis 自由空间路径损耗'],
  ];
  return `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">公式速查 / FORMULAS</h2>
      <div class="s9-note">高频必背公式；有计算器的公式可就地跳转代入，没有的只展示。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · INDEX</span>
    </div>
    <div class="s9-row" ${S9.attrI(2)}>${F.chips(['全部', '基础电路', '天线', '传播', '单位换算'], { act: 'chip', sm: true, active: 0 })}</div>

    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(3)}>
      <div class="s9-panel">${F.panelHead('公式表 / FORMULA TABLE', '按分组排列 · 点「代入计算」跳 /tools')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['名称', '公式', '说明'], formulas.map(([name, tex, desc]) => [
          name,
          F.formula(tex),
          `${desc}<div style="margin-top:6px">${F.btn('代入计算', { act: 'go', board: 'tools', variant: 'outline', small: true })}</div>`,
        ]), { density: 'compact' })}</div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('单位换算 / UNITS', 'dBm · mW · MHz · λ')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['换算', '关系'], [
            ['dBm ↔ mW', 'P(dBm) = 10lg(P(mW) / 1 mW)'],
            ['dB ↔ 倍率', 'dB = 20lg(V₂/V₁) = 10lg(P₂/P₁)'],
            ['频率 ↔ 波长', 'λ(m) = 300 / f(MHz)'],
            ['dBμV ↔ dBm（50 Ω）', 'P(dBm) = V(dBμV) − 107'],
          ], { density: 'compact' })}</div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'STATIC')}
          <div class="s9-panel-body s9-stack">
            ${F.note('公式分组与条目来自 core::formulas；单位换算来自 core::unit_conversions。')}
            <div class="s9-row">${F.badge('静态数据', 'info')}${F.badge('离线可用', 'green')}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', '速查索引族 · 14 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '分组 chips → 公式表 → 单位换算'], ['组件规范', 'F.table · F.formula · F.chip'], ['差异清单', '公式 / 单位换算 / 计算器入口；Q 简语、RST、字母解释法、KOCH 各有独立路由。'], ['覆盖路由', '14 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
};
