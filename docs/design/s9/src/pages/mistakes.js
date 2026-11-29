/* S9 CONSOLE · s9/src/pages/mistakes.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.mistakes = () => {
  // 数据来自真实字段：due_timeline(now, 7) / category_counts / TopicAgg.mistakes / MistakeRecord
  const due = [4, 6, 3, 8, 5, 2, 4];
  const dayLabels = ['11-17 今天', '11-18', '11-19', '11-20', '11-21', '11-22', '11-23'];
  const cats = [['法规与执照', 8], ['频率划分', 6], ['操作规范', 5], ['设备与测量', 5], ['天线与传播', 4], ['传播与电离层', 4]];
  const domains = ['法规', '频率', '设备', '传播'];
  const topics = ['频段划分', '执照等级', '操作规范', '设备参数', '天线增益', '传播预测'];
  const heat = [
    [3, 2, 4, 1, 0, 2],
    [4, 3, 1, 2, 0, 1],
    [1, 4, 2, 3, 1, 0],
    [0, 1, 3, 2, 4, 1],
  ];
  const records = [
    ['P01', '天线增益与方向图的关系…', '天线与传播', '3 次', '11-14', '薄弱', 0, '1'],
    ['P02', '电离层 MUF 与最高可用频率…', '传播与电离层', '2 次', '11-15', '巩固中', 1, '1'],
    ['P03', '同轴电缆在 430 MHz 的损耗…', '设备与测量', '2 次', '11-16', '巩固中', 2, '0'],
    ['P04', '业余业务频段内的发射权限…', '法规与执照', '4 次', '11-11', '薄弱', 3, '1'],
    ['P05', 'SSB 信号占用带宽…', '频率划分', '1 次', '11-13', '已掌握', 4, '0'],
    ['P06', 'RST 报告中 T 的含义…', '操作规范', '2 次', '11-12', '巩固中', 5, '1'],
    ['P07', '驻波比与反射功率…', '设备与测量', '3 次', '11-10', '薄弱', 6, '1'],
    ['P08', '半波振子单臂长度…', '天线与传播', '1 次', '11-09', '已掌握', 3, '0'],
  ];
  return `
  ${F.frame('复习')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)} style="flex-wrap: wrap">
      <div><div class="s9-spread" style="gap: 10px"><h2 class="s9-h" style="font-size: 28px">错题本 · 待排查</h2><span class="s9-tag s9-tag--accent">32 条记录</span></div><div class="s9-note">答错自动入本 · SM-2 自适应间隔 · 连对 3–5 次移出；图表只画真实派生数据，点一下即可筛下方列表</div></div>
      ${F.btn('开始自适应复习', { act: 'go', board: 'review', variant: 'accent', tx: 1 })}
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('筛选 / 分类 · 题库 · 待复习', '对应 category_counts / bank / due_ms')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row" style="gap: 6px; flex-wrap: wrap">${F.chips(['全部', ...cats.map(c => c[0].slice(0, 2))].map((x, i) => ({ text: x, data: { cat: i === 0 ? '全部' : cats[i - 1][0] } })), { act: 'cat-pick', sm: true, active: S9.state.mistakeCat === '全部' ? 0 : cats.findIndex(c => c[0] === S9.state.mistakeCat) + 1 })}${F.chips(['A', 'B', 'C'].map(b => ({ text: `BANK ${b}`, data: { bank: b } })), { act: 'chip', sm: true, active: -1 })}${F.switch('due-only', S9.state.dueOnly, '全部记录', '只看待复习')}</div>
        <div class="s9-row" style="justify-content: space-between"><span class="s9-mono" id="mistake-count">8 条示例 / 共 32 条 · 按最近答错排序</span><span class="s9-note" id="mistake-hint">点日期柱 / 分类条筛列表；点热格看知识点明细</span></div>
      </div>
    </div>

    <div class="s9-panel s9-panel--inset" ${S9.attrI(3)}>
      ${F.panelHead('复习前瞻 / 未来 7 天待复习', '横轴日期（天）· 纵轴待复习题数（题）· due_timeline(now, 7)')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-due">
          ${due.map((n, i) => `<div class="s9-due-col">
            <button class="s9-due-bar" data-act="due-pick" data-day="${i}" data-n="${n}" data-today="${i === 0 ? 1 : 0}" data-zero="${n === 0 ? 1 : 0}" data-on="${S9.state.dueDay === i ? 1 : 0}" style="height: ${Math.round(n / 8 * 120)}px" title="${dayLabels[i]} · ${n} 题待复习" aria-label="${dayLabels[i]} ${n} 题待复习"></button>
            <span class="s9-due-label">${dayLabels[i]}</span>
          </div>`).join('')}
        </div>
        <div class="s9-row" style="justify-content: space-between">${F.note('合计 32 题次 · 今日到期 4 题 · 柱高 = n / max(8)')}${F.label('点柱 → 按该日 due_ms 筛下方记录')}</div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 5fr 7fr" ${S9.attrI(4)}>
      <div class="s9-panel">${F.panelHead('薄弱分类 / category_counts', '单位：题 · 点分类筛列表')}<div class="s9-panel-body s9-stack">
        <div class="s9-cat-list">
          ${cats.map(([name, n]) => `<button class="s9-cat-row" data-act="cat-pick" data-cat="${name}" data-on="${S9.state.mistakeCat === name ? 1 : 0}"><span>${name}</span><span class="s9-cat-track"><i class="s9-cat-fill" style="width: ${Math.round(n / 8 * 100)}%"></i></span><span class="s9-mono" style="text-align: right">${n}</span></button>`).join('')}
        </div>
        <div class="s9-note">真实站点唯一「图表→列表」联动：set_filter(key) 后重置分页。红/告警色不表示数量多，只表示到期与难度档。</div>
      </div></div>
      <div class="s9-panel">${F.panelHead('归因热力 / 域 × 知识点', '格色 = TopicAgg.mistakes 的 heat_level 0–4 档')}<div class="s9-panel-body s9-stack">
        <div class="s9-row" style="gap: 6px; margin-bottom: 4px"><span class="s9-label" style="width: 36px">域</span>${topics.map(t => `<span class="s9-label" style="flex: 1; text-align: center; font-size: 10px">${t}</span>`).join('')}</div>
        ${heat.map((row, di) => `<div class="s9-row" style="gap: 6px; flex-wrap: nowrap"><span class="s9-label" style="width: 36px; flex: none">${domains[di]}</span><div class="s9-heat" style="grid-template-columns: repeat(6, 1fr); flex: 1">${row.map((lv, ti) => `<button class="s9-heat-cell" data-act="heat-pick" data-lv="${lv}" data-domain="${domains[di]}" data-topic="${topics[ti]}" data-n="${lv * 3}" title="${domains[di]} / ${topics[ti]} · ${lv * 3} 题" aria-label="${domains[di]} ${topics[ti]} ${lv * 3} 题"></button>`).join('')}</div></div>`).join('')}
        <div class="s9-wf-legend">${F.label('少')}<i style="background:var(--surface-2)"></i><i style="background:var(--blue-lv1)"></i><i style="background:var(--green-lv2)"></i><i style="background:var(--gold)"></i><i style="background:var(--accent)"></i>${F.label('多')}</div>
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(5)}>${F.panelHead('待排查记录 / MistakeRecord', '首屏 8 条示例 · 真实每页 40 条 LoadMore · 点行选中')}
      <div class="s9-panel-body" style="padding: 0">
        ${F.table(['P 码', '题干', '分类', '错次', '上次作答', '掌握度'], records.map(r => r.slice(0, 6)), {
          density: 'compact',
          rowData: records.map(r => ({ 'mistake-row': '1', act: 'row-pick', day: r[6], cat: r[2], due: r[7], pcode: r[0] })),
        })}
      </div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>字段口径：P 码 = question.codes.p、错次 = wrong_count、上次作答 = last_wrong_ms、掌握度由 ease + interval_days + streak 派生、待复习日来自 due_ms、分类来自 category_counts。真实站点错题本无波形/噪尖（波形属 lab 签名），也没有「按题号分布」与「按周热力」；原示波屏的横轴是像素 x、纵轴是像素 y，已移除。</div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '备考流程族 · 4 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '筛选条 → 列表 → 热力图'], ['组件规范', 'F.table · F.chip · F.errorState'], ['差异清单', '`/mistake-topics` 两级热力。'], ['覆盖路由', '4 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；28 张页面级 + 158 张路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
};
