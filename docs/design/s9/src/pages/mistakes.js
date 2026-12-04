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
  const causes = ['知识点没记住', '审题看错', '被干扰项迷惑', '记混了概念'];
  // 错题卡与收藏 / 浏览共用 .s9-qcard-* 题目卡，只多「我的选择」标注与错题 footer。
  const records = [
    {
      id: 'A-3', cat: '法规与执照', chosen: ['C'], ans: 'B',
      q: '业余无线电台的发射功率由哪份文件规定？',
      opts: [['A', '宪法'], ['B', '《业余无线电台管理办法》'], ['C', '电台内部操作规程'], ['D', '台长指示']],
      note: '发射功率上限由《业余无线电台管理办法》按操作类别规定，A / B / C 类各档上限不同。',
      facts: ['知识点：发射功率按操作类别分档，A 类上限最高。', '参考依据：《业余无线电台管理办法》第三章。'],
      wrong: 3, streak: '1/3', level: 'hard', interval: '5 天', due: '待复习', cause: 0, topic: '法规与执照', rate: '62%',
    },
    {
      id: 'B-7', cat: '天线与传播', chosen: ['A'], ans: 'B',
      q: '半波振子的单臂长度约为工作波长的多少？',
      opts: [['A', '1/2'], ['B', '1/4'], ['C', '1/8'], ['D', '3/4']],
      note: '半波振子全长 λ/2，两臂对称各占一半，单臂即 λ/4。',
      facts: ['知识点：半波振子总长与波长的关系。', '参考依据：天线与传播专题 · 振子天线。'],
      wrong: 2, streak: '2/3', level: 'medium', interval: '3 天', due: '2 天后复习', cause: 3, topic: '天线与传播', rate: '58%',
    },
    {
      id: 'C-5', cat: '设备与测量', chosen: ['D'], ans: 'A',
      q: '驻波比（SWR）为 1 表示什么？',
      opts: [['A', '完全匹配，无反射功率'], ['B', '天线开路'], ['C', '馈线短路'], ['D', '损耗最大']],
      note: 'SWR 1:1 表示馈线与天线完全匹配，没有反射功率，全部功率馈入天线。',
      facts: ['知识点：驻波比与反射功率的关系。', '参考依据：设备与测量 · 传输线。'],
      wrong: 1, streak: '0/3', level: 'easy', interval: '1 天', due: '明天复习', cause: 1, topic: '设备与测量', rate: '71%',
    },
  ];
  const card = (r) => F.panel(`${r.id} · ${r.cat}`, '单选', `
    <div class="s9-qcard-q">${r.q}</div>
    <div class="s9-qcard-opts">
      ${r.opts.map(([k, t]) => {
        const right = r.ans.includes(k);
        const chosen = r.chosen.includes(k);
        return `<div class="s9-qcard-opt" data-right="${right ? 1 : 0}" data-chosen="${chosen ? 1 : 0}"><span class="s9-mono">${right ? '✓ ' : ''}${k}</span><span>${t}</span>${chosen ? '<span class="s9-qcard-chosen">我的选择</span>' : ''}</div>`;
      }).join('')}
    </div>
    <div class="s9-qcard-explain">
      ${F.label('解析')}
      <div>${r.note}</div>
    </div>
    <div class="s9-qcard-facts" id="mst-facts-${r.id}" hidden>
      ${r.facts.map(f => F.note(f)).join('')}
    </div>
    <div class="s9-qcard-foot">
      ${F.btn('知识考点', { act: 'fold-toggle', data: { target: `mst-facts-${r.id}` }, small: true, extra: 'aria-expanded="false"' })}
    </div>
    <div class="s9-mistake-foot">
      <div class="s9-mistake-row">
        <span class="s9-mistake-mine">${F.label('我的答案')} <span class="s9-mono">${r.chosen.join('、')}</span></span>
        <span class="s9-mistake-topic">${F.label('考点')} <span class="s9-mono" style="color: var(--blue)">${r.topic} (${r.rate})</span></span>
        ${F.btn('同类题再练', { act: 'go', board: 'browse', small: true, noArrow: true })}
      </div>
      <ul class="s9-mistake-stats">
        <li>答错 <b>${r.wrong}</b> 次</li>
        <li>连对 ${r.streak}</li>
        <li>难度 <b class="s9-mistake-level" data-level="${r.level}">${r.level === 'hard' ? '难' : r.level === 'medium' ? '中' : '易'}</b></li>
        <li>间隔 ${r.interval}</li>
        <li data-due="${r.due === '待复习' ? 'true' : 'false'}">${r.due}</li>
      </ul>
      <div class="s9-mistake-row s9-mistake-cause">
        ${F.label('为什么错')}
        ${F.chips(causes.map((c, i) => ({ text: c, on: i === r.cause })), { act: 'kit-chip', sm: true })}
        <span class="s9-mistake-remove">${F.btn('移出', { act: 'mst-remove', small: true, extra: `aria-label="移出错题本 ${r.id}"`, variant: 'outline' })}</span>
      </div>
    </div>
  `, { attrs: 'data-mst-row="1"' });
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
        <div class="s9-row" style="justify-content: space-between"><span class="s9-mono" id="mistake-count">3 条示例 / 共 32 条 · 按最近答错排序</span><span class="s9-note" id="mistake-hint">点日期柱 / 分类条筛列表；点热格看知识点明细</span></div>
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

    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('待排查题目卡 / MistakeRecord', '3 条示例 · 与收藏 / 浏览同题目卡，追加我的选择与复习进度 · 示意样本')}
      <div class="s9-panel-body s9-stack" style="gap: 10px">
        ${records.map(card).join('')}
        ${F.btn('加载更多', { act: 'kit-page', variant: 'outline', small: true })}
      </div>
    </div>
    <div class="s9-note" ${S9.attrI(6)}>字段口径：我的答案 = record.my_answer、错次 = wrong_count、连对 = streak / target_streak、难度由 ease 分档、间隔 = interval_days、到期日来自 due_ms、考点正确率由 study-stats 派生、错因自评 = cause（WRONG_CAUSES 四选一）。真实站点错题本无波形/噪尖（波形属 lab 签名），也没有「按题号分布」与「按周热力」；原示波屏的横轴是像素 x、纵轴是像素 y，已移除。</div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '备考流程族 · 4 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '筛选条 → 图表 → 题目卡列表 → 热力图'], ['组件规范', 'F.chip · F.btn · F.table · F.switch'], ['差异清单', '题目卡与 `/bookmarks` 同形态，追加我的选择 / 进度 / 错因自评。'], ['覆盖路由', '4 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；28 张页面级 + 158 张路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
};
