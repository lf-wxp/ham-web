/* S9 CONSOLE · s9/src/pages/quest.js · 通联路线（/map），数据源题库 + rpg-stars */
S9.B.quest = () => {
  // 设计板只画「原页面有哪些能力」：站点、题量、信号格与状态都照 /map 的真实口径，
  // 读数一律是示意样本；真实值由题库当前版本与本地 rpg-stars 派生。
  // 站点顺序与名称取 crates/core 的 TOP_CATEGORIES（题库里没有题的分类不上图）。
  const stages = [
    ['法规', 'CLEAR', 3, 168, '无线电管理法规、电台设置许可、执照与呼号、操作能力验证、通联行为禁则与法律责任'],
    ['频率', 'CLEAR', 2, 142, '频率划分与使用规则、业余业务频段、ITU 区域划分、IARU 波段规划'],
    ['操作', 'NOW', 0, 176, '呼叫与应答、频率占用与插入、电台日志与 QSL 卡片、中继台通联、DX 与竞赛'],
    ['用语', 'LOCKED', 0, 126, 'ITU 语音字母拼读法、Q 简语、CW/通联常用缩语与英语短句'],
    ['调制', 'LOCKED', 0, 118, '发射类别、AM/FM/SSB/CW 调制特点、数字语音与数字业余电视'],
    ['设备', 'LOCKED', 0, 154, '收发信机组成、发射机与接收机原理、接收机与发射机主要技术指标'],
    ['天线', 'LOCKED', 0, 132, '天线增益与极化、驻波比、同轴电缆馈线、常见天线型式'],
    ['传播', 'LOCKED', 0, 108, '多径传播、视距传播极限、业余卫星、EME、流星余迹与散射通信'],
    ['基础', 'LOCKED', 0, 146, '导体与绝缘体、静电与直流电、电学单位、电源、元件与电路、万用表测量'],
    ['安全', 'LOCKED', 0, 96, '发射设备技术指标、电磁环境控制限值、防雷接地、用电与电池安全'],
  ];
  const stateText = { CLEAR: '已通关', NOW: '可挑战', LOCKED: '未解锁' };
  const cleared = stages.filter(([, s]) => s === 'CLEAR').length;
  const stars = stages.reduce((n, [, , s]) => n + s, 0);
  const total = stages.length;
  // 当前站：第一个「可挑战」的站；全部通关时退回第一站，避免 STAGE 00。
  const found = stages.findIndex(([, s]) => s === 'NOW');
  const now = found >= 0 ? found : 0;
  const [nowKey, , , nowCount, nowDesc] = stages[now];
  const nextKey = stages[now + 1] ? stages[now + 1][0] : '';
  // 每关默认抽 STAGE_SIZE（10）题，题库不足 10 题时按实际题量；示意样本取 10。
  const round = Math.min(nowCount, 10);
  // 三格信号条：▮ / ▯ 只是图形，读屏拿 s9-sr-only 的「n / 3 格信号」，不念方块字符。
  const bars = (n) => '▮'.repeat(n) + '▯'.repeat(3 - n);
  const barsHtml = (n) => `<span aria-hidden="true">${bars(n)}</span><span class="s9-sr-only">${n} / 3 格信号</span>`;

  return `
  ${F.frame()}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div>
        <h2 class="s9-h" style="font-size: 28px">通联路线</h2>
        <div class="s9-note">按顺序开通每个专题的一站，电量满格通联得三格信号 · 示意样本 · 真实值由题库当前版本 + rpg-stars 派生</div>
      </div>
      <div class="s9-row">
        ${F.tag(`QUEST · ${cleared} / ${total}`, { accent: true })}
        ${F.tag(`信号格 ${stars} / ${total * 3}`)}
      </div>
    </div>

    <div class="s9-stack" ${S9.attrI(2)} style="gap: 6px">
      <div class="s9-row">
        ${F.chips(['A 类', 'B 类', 'C 类'], { sm: true, active: 0 })}
        ${F.led('info', 'LOCAL DATA')}
      </div>
      ${F.note('切换题库重新组卷：站名与顺序不变，题量重算；信号格按题库分别记录（站点 id 带题库前缀）。')}
    </div>

    <div class="s9-flow" ${S9.attrI(3)}>
      ${stages.map(([key, state, n, count], i) => {
        // 可挑战 / 已通关的站进战斗板（对应产品里点站进 /battle）；未解锁的站 disabled，即置灰站牌。
        const locked = state === 'LOCKED';
        return `<button type="button" class="s9-flow-step"${locked ? ' disabled' : ' data-act="go" data-board="pg_battle"'} data-on="${state === 'NOW' ? '1' : '0'}">
        <span class="s9-label">${pad(i + 1)} ${key}</span>
        <span style="font-size: 13px">${stateText[state]}</span>
        <span class="s9-note">${count} 题${state === 'CLEAR' ? ` · ${barsHtml(n)}` : ''}</span>
      </button>`;
      }).join('')}
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr; --i: 4">
      <div class="s9-stack">
        ${F.panel('下一站 / NEXT', `STAGE ${pad(now + 1)} · 本次 ${round} 题`, `
          <div class="s9-stack" style="gap: 6px">
            <div class="s9-row" style="flex-wrap: wrap; gap: 8px">
              <span class="s9-label" style="font-size: 13px">${nowKey}</span>
              ${F.tag('可挑战', { accent: true })}
              ${F.tag(`题库 ${nowCount} 道 · 本次 ${round} 题`)}
            </div>
            <span class="s9-note">${nowDesc}</span>
          </div>
          ${F.rule()}
          <div class="s9-row">
            ${F.btn('开始通联', { act: 'go', board: 'pg_battle', variant: 'accent', tx: 1 })}
            ${F.btn('自由练习此专题', { act: 'go', board: 'practice', variant: 'outline' })}
          </div>
          ${F.note('题目来自当前题库版本与该分类；答错的题进入错题本，答对计入学习统计。全站通关后本块换成奖杯 +「整条路线都通联完了！」+ 去模拟考试「呼叫稀有台」。')}
        `)}

        ${F.panel('信号格规则 / STARS', '1–3 格', `
          ${F.table(['结果', '信号格', '记录'], [
            ['满电通关', barsHtml(3), '记录 3 格'],
            ['掉 1–2 格电量', barsHtml(2), '记录 2 格'],
            ['掉 3 格以上', barsHtml(1), '记录 1 格'],
            ['中途收台', '—', '不记录'],
          ], { ariaLabel: '信号格规则', density: 'compact' })}
          ${F.note('满电 = 全程无错题，每答错一题掉 1 格电量；只保留每站的历史最佳，重复挑战不会掉格。合并导入备份时按站取较高值。')}
        `)}
      </div>

      <div class="s9-stack">
        ${F.panel('关卡状态 / SAVE', 'rpg-stars', `
          <div class="s9-spread">${F.label('路线进度')}${F.mono(`${cleared} / ${total}`)}</div>
          ${F.progress(Math.round(cleared / total * 40), -1, 40)}
          <div class="s9-row" style="gap: 18px">
            ${F.readout('已通联', String(cleared), '站')}
            ${F.readout('总关卡', String(total), '站')}
            ${F.readout('信号格', String(stars), `/ ${total * 3}`)}
          </div>
          ${F.note('示意样本 · 非业务读数；真实值由 rpg-stars 派生，键为「题库:分类」。')}
        `)}

        ${F.panel('路线提示 / ROUTE', '按顺序解锁', `
          ${F.note(`当前停在「${nowKey}」${nextKey ? `；通关后解锁「${nextKey}」` : '，这是最后一站'}。`)}
          ${F.note('未解锁的站要先通关前一站；已通关的站可重复挑战，信号格只升不降。')}
          ${F.rule()}
          <div class="s9-row" style="justify-content: space-between">${F.label('本题库站点')}${F.mono(`${total} 站`)}</div>
          <div class="s9-row" style="justify-content: space-between">${F.label('通关判定')}${F.label('干扰强度清零即通关，电量耗尽即失败')}</div>
        `)}
      </div>
    </div>

    ${F.panel('状态矩阵 / STATES', '原页面的 6 种状态 · 输入输出同一视图', `
      ${F.table(['状态', '触发', '版式与文案'], [
        ['加载中', '题库请求未回', '两块骨架条（aria-live: polite），不显示空地图'],
        ['加载失败', '题库请求失败', '「题库暂时加载失败，请稍后重试。」+「重新呼叫」'],
        ['空题库', '当前题库没有可通联的分类', '「这个题库暂时没有可以通联的站。」'],
        ['可挑战', '前一站已通关、本站还没通联', '高亮站卡 +「开始通联」/「自由练习此专题」'],
        ['已通关', '该站有 1–3 格信号', '站卡可点重挑战，显示信号格；星级只升不降'],
        ['全部通关', '所有站都有信号格', '奖杯 +「整条路线都通联完了！」+「呼叫稀有台」（去模拟考试）'],
      ], { density: 'compact' })}
      ${F.note('未解锁的站是禁用按钮（disabled），对应产品里的置灰牌子；六种状态之外不补假读数。')}
    `, { attrs: S9.attrI(5) })}

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [['共享骨架', '关卡带 → 下一站组卷 → 作答 → 信号格结算'], ['组件规范', 'F.progress · F.readout · F.table · F.btn'], ['差异清单', '战斗与图鉴在 /battle /bestiary，不在本板；本板只到「开始通联」为止。'], ['覆盖路由', '2 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note(`说明：本矩阵只是组件契约参考，不作为页面覆盖口径；${S9.PAGE_LEVEL_COUNT} 张页面级 + ${S9.SKELETON_COUNT} 张路由骨架，见 s9-console-page-coverage.md §6。`)}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(6)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '闯关族 · 2 条') })}
    ${F.panel('', '', `
        ${F.table(['参数', '控件 / 入口', '联动状态'], [['version', '题库版本', '每站题量重算，信号格不动'], ['bank', 'A/B/C 芯片', '站点顺序不变，题量与信号格按题库分别记录'], ['?stage=', '站点参数（来自 /battle 返回）', '本关组卷；未解锁时提示先通关前一站']], { density: 'compact' })}
        ${F.note('参数态写在所属板的状态矩阵中；不影响每条路由有板文件')}
      `, { attrs: `${S9.attrI(7)}`, bodyClassName: 's9-stack', head: F.panelHead('参数态 / PARAMETER STATES', '状态矩阵 · 输入输出同一视图') })}

    ${F.note('数据来自本地存档（rpg-stars）与题库，无需联网。')}
  </div>`;
};
