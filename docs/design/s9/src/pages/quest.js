/* S9 CONSOLE · s9/src/pages/quest.js · 通联路线（/map），数据源题库 + rpg-stars */
S9.B.quest = () => {
  const stages = [
    ['01 法规', 'CLEAR', 3], ['02 频率', 'CLEAR', 2], ['03 操作', 'NOW', 0],
    ['04 用语', 'LOCKED', 0], ['05 调制', 'LOCKED', 0], ['06 设备', 'LOCKED', 0],
  ];
  return `
  ${F.frame('练题')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">通联路线 / STAGE 03</h2>
      <div class="s9-note">按一级分类逐关解锁 · 每关 1–3 格信号 · 示例 6 / 共 10 关</div></div>
      <div class="s9-row"><span class="s9-tag s9-tag--accent">QUEST · 2 / 10</span><span class="s9-tag">A 类</span></div>
    </div>

    <div class="s9-flow" ${S9.attrI(2)}>
      ${stages.map(([name, state, stars], i) => `<div class="s9-flow-step" data-act="q-stage" data-n="${i}" data-on="${state === 'NOW' ? '1' : '0'}">
        <span class="s9-label">${name}</span>
        <span style="font-size: 13px">${state === 'CLEAR' ? '已通关' : state === 'NOW' ? '进行中' : '未解锁'}</span>
        <span class="s9-note">${state === 'CLEAR' ? '▮'.repeat(stars) + '▯'.repeat(3 - stars) : state === 'NOW' ? '—' : '未解锁'}</span>
      </div>`).join('')}
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(3)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('本关 / STAGE 03 · 操作', '题库组卷 → 作答 → 星级')}
          <div class="s9-panel-body s9-stack">
            ${F.progress(0, 0, 10)}
            <div class="s9-row" style="justify-content: space-between">${F.label('本关题量')}${F.label('—')}${F.label('已答')}${F.label('—')}</div>
            ${F.rule()}
            ${F.note('题目来自当前题库版本与类别；答错的题进入错题本，答对计入学习统计。')}
            <div class="s9-row">${F.btn('开始本关', { act: 'go', board: 'practice', variant: 'accent', tx: 1 })}${F.btn('更换题库', { act: 'go', board: 'progress', small: true })}</div>
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('星级规则 / STARS', '1–3 格')}
          <div class="s9-panel-body s9-stack">
            ${F.table(['结果', '信号格', '记录'], [
              ['全部答对', '▮▮▮', '写入 rpg-stars'], ['错 1–2 题', '▮▮▯', '写入 rpg-stars'],
              ['错 3 题以上', '▮▯▯', '写入 rpg-stars'], ['未完成', '—', '不写入'],
            ], { density: 'compact' })}
          </div>
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('关卡状态 / SAVE', 'rpg-stars')}
          <div class="s9-panel-body s9-stack">
            ${F.readout('已通关', '2', '关')}
            ${F.readout('总关卡', '10', '关')}
            ${F.readout('信号格', '5', '/ 30')}
            ${F.note('示意样本 · 非业务读数；真实值由 rpg-stars 派生。')}
            ${F.note('读 rpg-stars；合并导入时按关取较高值，不回退。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('下一关 / NEXT', '按分类顺序')}
          <div class="s9-panel-body s9-stack">
            ${F.note('当前停在「操作」；通关后解锁「用语」。已通关的关卡可重复挑战，星级只升不降。')}
            ${F.btn('查看错题', { act: 'go', board: 'mistakes', variant: 'outline', small: true })}
          </div>
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '闯关族 · 2 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '关卡节点 → 本关组卷 → 星级结算'], ['组件规范', 'F.progress · F.tile · F.btn'], ['差异清单', '战斗与图鉴在 /battle /bestiary，不在本板。'], ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
    <div class="s9-panel" ${S9.attrI(10)}>
      ${F.panelHead('参数态 / PARAMETER STATES', '状态矩阵 · 输入输出同一视图')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['参数', '控件 / 入口', '联动状态'], [['version', '题库版本', '关卡题量重算'], ['bank', 'A/B/C', '关卡节点与剩余题量'], ['?stage=', '关卡参数', '本关组卷']], { density: 'compact' })}
        ${F.note('参数态写在所属板的状态矩阵中；不影响每条路由有板文件')}
      </div>
    </div>
  </div>`;
};
