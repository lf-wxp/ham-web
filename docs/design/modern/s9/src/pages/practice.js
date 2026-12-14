/* S9 CONSOLE · s9/src/pages/practice.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
S9.B.practice = () => {
  const opts = [
    ['A', '在指定的业余业务频段内工作，且不干扰其他业务'],
    ['B', '任意频率上均可发射，只要功率不超过 10 W'],
    ['C', '仅需取得操作证书，无需遵守频率划分'],
    ['D', '只在应急通信时可以使用该频段'],
  ];
  const judged = S9.state.judged;
  return `
  ${F.frame('练题')}
  <div class="s9-page s9-page--tight">
    ${F.panel('', '', `
      <div class="s9-panel-body" style="padding: 10px 14px; display: flex; align-items: center; gap: 14px; flex-wrap: wrap">
        ${F.bandChips()}
        ${F.seven(`Q ${pad(S9.state.question)}/040`, { small: true, style: 'margin-left: 8px' })}
        <div style="flex: 1; min-width: 180px">${F.progress(23, S9.state.question - 1)}</div>
        <span class="s9-mono" style="font-size: 12px">28:36</span>
        <span class="s9-key">${F.iconSvg('star', { className: 's9-ico-inline' })}</span>
      </div>
    `, { rawBody: true, attrs: `${S9.attrI(1)} style="border-radius: var(--r2)"` })}

    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(2)}>
      <div class="s9-stack">
        ${F.panel('', '', `
          <div class="s9-panel-body">
            <div class="s9-spread"><span class="s9-label">CH.03 频率划分 / Q ${pad(S9.state.question)}</span>${F.label('A 类 · 单选')}</div>
            ${F.rule({ style: 'margin: 10px 0 14px' })}
            <p class="s9-question">关于在 14.200 MHz 附近进行业余无线电通信，下列说法正确的是？</p>
            <div class="s9-stack" style="gap: 8px">
              ${opts.map(([k, text]) => {
                let st = '';
                if (S9.state.choice === k) st = judged ? (k === 'A' ? 'right' : 'wrong') : 'on';
                else if (judged && k === 'A') st = 'right';
                return `<button class="s9-option" data-act="choice" data-choice="${k}" data-state="${st}" aria-pressed="${S9.state.choice === k}">
                  <span class="s9-option-key">${k}</span><span>${text}</span>
                  ${st === 'right' ? '<span class="s9-label" style="margin-left:auto; color:var(--green)">LOCK · 正确</span>' : ''}
                  ${st === 'wrong' ? '<span class="s9-label" style="margin-left:auto; color:var(--red)">QRM · 待排查</span>' : ''}
                </button>`;
              }).join('')}
            </div>
            ${judged ? `<div class="s9-card s9-explain" style="margin-top: 12px; border-color: ${judged === 'right' ? 'var(--green)' : 'var(--red)'}">
              <div class="s9-spread"><span class="s9-label">${judged === 'right' ? '判对 / 信号清晰' : '判错 / 干扰信号'}</span><span class="s9-tag">${judged === 'right' ? 'aria-live: 正确' : 'aria-invalid: true'}</span></div>
              <p class="s9-note" style="margin-top: 8px">14.100–14.350 MHz 属 20 m 业余业务频段；发射须遵守频率划分与执照等级，且不得对其他业务造成有害干扰。${judged === 'wrong' ? '该题已写入错题本，等待 FILTER ON 复习。' : ''}</p>
            </div>` : ''}
          </div>
        `, { rawBody: true })}
        ${F.panel('', '', `
          <div class="s9-spread" style="flex-wrap: wrap; gap: 8px">
            <div class="s9-row">${F.btn(F.iconSvg('arrowLeft', { className: 's9-ico-inline' }) + '上一题', { act: 'prev-q', variant: 'ghost', small: true, noArrow: true })}${F.btn('下一题', { act: 'next-q', variant: 'ghost', small: true })}</div>
            <div class="s9-row"><span class="s9-key">1</span><span class="s9-key">2</span><span class="s9-key">3</span><span class="s9-key">4</span>${F.note('数字键选项')}</div>
            ${F.btn(S9.t('submit'), { act: 'submit', variant: 'accent', tx: 1 })}
          </div>
        `, { className: 's9-panel--inset', rawBody: true, attrs: `style="padding: 12px 14px"` })}
      </div>

      ${F.panel('', '', `
        <div class="s9-panel-body s9-stack" style="gap: 14px">
          <div class="s9-spread">${F.label('当前分类读数')}${F.seven('FRQ 03', { small: true })}</div>
          ${F.knob()}
          ${F.slider()}
          ${F.rule()}
          <div class="s9-row" style="justify-content: space-around">${F.led(S9.state.locked ? 'tx' : 'rx', S9.state.locked ? 'TX 已锁定' : 'RX 接收中')}${F.led(judged === 'wrong' ? 'warn' : 'off', 'WARN 告警')}${F.led('info', 'INFO 解析')}</div>
          ${F.meter('S 表 / 正确率')}
          ${F.spectrum({ lock: 3 })}
          ${F.note('示意样本 · 非业务读数；计时与本次正确率见 /practice 数据契约')}
          ${F.btn('SCAN · 重新搜索', { act: 'scan', variant: 'outline', small: true })}
        </div>
      `, { inset: true, rawBody: true, head: F.panelHead('PRACTICE RIG / 仪器面板', '读数 · 单位') })}
    </div>

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [['共享骨架', '波段键 → 题卡 → 判分反馈 → 底栏'], ['组件规范', 'F.field · F.btn · F.progress · F.readout'], ['差异清单', '`/listen` `/flashcards` 等路径均有独立板；本表只保留参数态差异参考'], ['覆盖路由', '5 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note(`说明：本矩阵只是组件契约参考，不作为页面覆盖口径；${S9.PAGE_LEVEL_COUNT} 张页面级 + ${S9.SKELETON_COUNT} 张路由骨架，见 s9-console-page-coverage.md §6。`)}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '备考流程族 · 5 条') })}
    ${F.panel('', '', `
        ${F.table(['参数', '控件 / 入口', '联动状态'], [['version', '题库版本', '切换后题量与进度重置'],['bank=A/B/C', '波段键', 'A/B/C 配额与题量读数'],['multi=1', '只练多选', '顶部同名开关 + 计数'],['q', '题内搜索跳题', '命中高亮与筛选条'],['自评三态', '忘了 / 模糊 / 记得', '闪卡翻面与间隔重算（/flashcards 已有独立板）']], { density: 'compact' })}
        ${F.note('参数态写在所属板的状态矩阵中；不影响每条路由有板文件')}
      `, { attrs: `${S9.attrI(10)}`, bodyClassName: 's9-stack', head: F.panelHead('参数态 / PARAMETER STATES', '状态矩阵 · 输入输出同一视图') })}
  </div>`;
};
