/* S9 CONSOLE · s9/src/pages/pg_battle.js · 抗干扰（/battle），数据源题库 + rpg-stars + rpg-bestiary */
S9.B.pg_battle = () => `
  ${F.frame('练题')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">抗干扰 / BATTLE</h2>
      <div class="s9-note">回合制答题 · 干扰图鉴 · 信号格结算；题目来自当前题库版本与类别。</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">STAGE 03</span><span class="s9-tag">A 类</span></div>
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      <div class="s9-panel s9-panel--inset">${F.panelHead('战斗舞台 / QRM-042', '回合 3 / 5 · 信号格 3 / 5')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-spread">${F.label('干扰怪物 · 人为干扰')}<span class="s9-tag s9-tag--accent">HP —</span></div>
          ${F.progress(3, 3, 5)}
          ${F.rule()}
          <p class="s9-question" style="font-size: 15px">在 14.200 MHz 听到邻台持续干扰，正确的处置是？</p>
          <div class="s9-stack" style="gap: 6px">
            ${['先确认自身频率与带宽，再调整或避让', '立即提高功率压过对方', '在同一频点长时间呼叫', '直接关闭设备停止值机'].map((x, i) => `<button class="s9-option" data-act="q-answer" data-i="${i}" data-state=""><span class="s9-option-key">${['A', 'B', 'C', 'D'][i]}</span><span>${x}</span></button>`).join('')}
          </div>
          <div class="s9-row">${F.label('连对 2 次 · 加成 +20%')}<span class="s9-label" style="margin-left: auto">回合内可改选</span></div>
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('本关目标 / OBJECTIVE', '答对 3 题')}
          <div class="s9-panel-body s9-stack">
            ${F.readout('回合', '3', '/ 5')}
            ${F.readout('连对', '2', '次')}
            ${F.readout('信号格', '—', '/ 5')}
            ${F.note('答错的题进入错题本；答对计入学习统计。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('结算 / RESULT', '1–3 格')}
          <div class="s9-panel-body s9-stack">
            ${F.progress(0, 0, 3)}
            ${F.note('通关写入 rpg-stars；星级只升不降。')}
            ${F.btn('查看图鉴', { act: 'go', board: 'pg_bestiary', variant: 'outline', small: true })}
          </div>
        </div>
      </div>
    </div>
    ${F.note('示意样本 · 非业务读数；回合、连对与星级由题库作答与本地存档派生。')}

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '闯关族 · 2 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '题卡 → 回合 → 结算 → 图鉴'], ['组件规范', 'F.progress · F.rule · F.btn'], ['差异清单', '关卡地图与星级在 /map；本板只做单场战斗。'], ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
      </div>
    </div>
  </div>`;
