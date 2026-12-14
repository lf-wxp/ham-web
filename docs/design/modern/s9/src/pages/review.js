/* S9 CONSOLE · s9/src/pages/review.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.B.review = () => `
  ${F.frame('复习')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}><div><h2 class="s9-h" style="font-size: 26px">降噪复习 / FILTER ON</h2><div class="s9-note">自适应队列按掌握度排序；一次只锁定一张卡</div></div><span class="s9-tag s9-tag--blue">DECK · QCODE</span></div>
    <div class="s9-chipbar" ${S9.attrI(2)}>
      ${F.chips(['Q 码', '缩写', '字母解释法', '摩尔斯', '术语表'].map((x, i) => ({ text: `DECK ${pad(i + 1)} · ${x}`, data: { deck: x }, on: i === (S9.state.deckIndex || 0) })), { act: 'review-deck' })}
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        ${F.panel('', '', `
          <div class="s9-panel-body s9-stack" style="gap: 16px; align-items: center; justify-content: center; min-height: 180px">
            <span class="s9-label">${S9.state.reviewFlip ? '背面 / 释义' : '正面 / 信号'}</span>
            <div class="s9-display" style="font-size: ${S9.state.reviewFlip ? '22px' : '44px'}; text-align: center">${S9.state.reviewFlip ? '「信号报告：可读性 / 强度 / 音调」' : 'QTH?'}</div>
            <div class="s9-note">${S9.state.reviewFlip ? 'RST 三段读数：R 可读性 1–5 / S 强度 1–9 / T 音调 1–9' : '点击翻卡查看释义'}</div>
            ${F.btn(S9.state.reviewFlip ? '收起释义' : '翻卡查看释义', { act: 'flip', variant: 'outline' })}
          </div>
        `, { inset: true, attrs: `style="min-height: 250px"`, rawBody: true, head: F.panelHead('闪卡 / FLIP', `CARD ${pad(6)} / 24`) })}
        ${F.panel('', '', `<div class="s9-panel-body s9-row" style="justify-content: space-between">
          ${F.btn('再来一次 · QRM', { act: 'review-grade', data: { grade: 'again' }, small: true })}
          ${F.btn('模糊 · S5', { act: 'review-grade', data: { grade: 'hard' }, small: true })}
          ${F.btn('已掌握 · LOCK', { act: 'review-grade', data: { grade: 'good' }, variant: 'accent', small: true, tx: 1 })}
        </div>`, { rawBody: true })}
      </div>
      <div class="s9-stack">
        ${F.panel('', '', `
          ${F.meter('当前卡组')}
          ${F.note('示意样本 · 非业务读数；掌握度由 card-review 的 learned / mature 派生。')}
          ${F.progress(14, 15, 24)}
          <div class="s9-row" style="justify-content: space-between">${F.label('已掌握 14')}${F.label('队列 24 张')}</div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('掌握度 / S-METER', 'PASS S9') })}
        ${F.panel('', '', `
          <div class="s9-row">${F.switch('filter', S9.state.filter, 'FILTER OFF', 'FILTER ON')}${F.note('打开后只保留 S5 以下')}</div>
          ${F.scope({ h: 96, caption: '噪声底 / 队列强度' })}
          <div class="s9-row" style="justify-content: space-between">${F.led('rx', 'RX 待复习')}${F.led('info', 'INFO 间隔 3d')}</div>
        `, { bodyClassName: 's9-stack', head: F.panelHead('滤波与队列', 'ADAPTIVE') })}
      </div>
    </div>

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [['共享骨架', '翻卡 → 自评 → 复习进度'], ['组件规范', 'F.progress · F.tile · F.btn'], ['差异清单', '`/cards` 已覆盖；`/bookmarks` 筛选态。'], ['覆盖路由', '4 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note(`说明：本矩阵只是组件契约参考，不作为页面覆盖口径；${S9.PAGE_LEVEL_COUNT} 张页面级 + ${S9.SKELETON_COUNT} 张路由骨架，见 s9-console-page-coverage.md §6。`)}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '备考流程族 · 4 条') })}
  </div>`;
