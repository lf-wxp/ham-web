/* S9 CONSOLE · s9/src/pages/pg_bookmarks.js · 收藏集（/bookmarks），数据源 bookmarks / bookmark-groups / 题库 */
S9.B.pg_bookmarks = () => {
  // 示例条目只作示意：真实收藏来自 store::load_bookmarks（题号）与 bookmark-groups（分组），
  // 题干 / 选项 / 答案 / 解析来自 public/questions/*.json。示意样本不预置业务读数。
  const rows = [
    {
      id: 'A-1', g: '必考', q: '业余无线电台的发射功率由哪份文件规定？',
      opts: [['A', '宪法'], ['B', '《业余无线电台管理办法》'], ['C', '电台内部操作规程'], ['D', '台长指示']],
      ans: 'B', cat: '法规与执照',
      note: '发射功率上限由《业余无线电台管理办法》按操作类别规定，A / B / C 类各档上限不同。',
      facts: ['知识点：发射功率按操作类别分档，A 类上限最高。', '参考依据：《业余无线电台管理办法》第三章。'],
      extra: 0,
    },
    {
      id: 'B-7', g: '天线', q: '半波振子的单臂长度约为工作波长的多少？',
      opts: [['A', '1/2'], ['B', '1/4'], ['C', '1/8'], ['D', '3/4']],
      ans: 'B', cat: '天线与传播',
      note: '半波振子全长 λ/2，两臂对称各占一半，单臂即 λ/4。',
      facts: ['知识点：半波振子总长与波长的关系。', '参考依据：天线与传播专题 · 振子天线。'],
      extra: 0,
    },
    {
      id: 'A-12', g: 'none', q: 'RST 报告中的 T 表示什么？',
      opts: [['A', '温度'], ['B', '时间'], ['C', '音调'], ['D', '发射强度']],
      ans: 'C', cat: '操作规范',
      note: 'T 表示音调（Tone），1–9 分档；R 可懂度 1–5，S 强度 1–9。',
      facts: ['知识点：RST 三段读数的含义与取值范围。', '参考依据：操作规范 · 信号报告。'],
      extra: 0,
    },
    {
      id: 'C-3', g: '法规', q: '在业余频段内，谁对发射负最终责任？',
      opts: [['A', '当班操作者'], ['B', '电台执照持有人'], ['C', '电台所在单位'], ['D', '设备制造商']],
      ans: 'B', cat: '法规与执照',
      note: '电台执照持有人对一切发射行为负最终责任，包括他人操作本台的情况。',
      facts: ['知识点：执照持有人的发射责任。', '参考依据：《业余无线电台管理办法》相关条款。'],
      extra: 1,
    },
    {
      id: 'B-15', g: '必考', q: '驻波比（SWR）为 1 表示什么？',
      opts: [['A', '完全匹配，无反射功率'], ['B', '天线开路'], ['C', '馈线短路'], ['D', '损耗最大']],
      ans: 'A', cat: '设备与测量',
      note: 'SWR 1:1 表示馈线与天线完全匹配，没有反射功率，全部功率馈入天线。',
      facts: ['知识点：驻波比与反射功率的关系。', '参考依据：设备与测量 · 传输线。'],
      extra: 1,
    },
  ];
  // 分组清单与统计读数都从示例条目派生（真实页面由 bookmark-groups 与题号前缀派生），
  // 只写一份数据，chips 计数与概览图表不会互相打架。
  const groups = ['必考', '天线', '法规'];
  const groupCount = (g) => rows.filter(r => r.g === g).length;
  const looseCount = () => rows.filter(r => r.g === 'none').length;
  const bankCount = (b) => rows.filter(r => r.id.startsWith(b)).length;
  const maxBank = Math.max(bankCount('A'), bankCount('B'), bankCount('C'), 1);
  const maxGroup = Math.max(...groups.map(groupCount), 1);
  // 选项列表：正确项 data-right + ✓ 标出（视觉 / 文字双通道，不再重复答案行），解析默认展开；
  // 知识考点与笔记默认收起，展开只认 bm-note 就地折叠，不重挂整板。
  // 分组与操作按钮是卡片 footer（对应产品 md-bookmark-foot 的分隔线以下），不掺进解析内容区。
  // 分组只是展示信息，不占独立控件位：与示意标注合并成右侧一行小字。
  const card = (r) => F.panel(`${r.id} · ${r.cat}`, '单选', `
    <div class="s9-qcard-q">${r.q}</div>
    <div class="s9-qcard-opts">
      ${r.opts.map(([k, t]) => `<div class="s9-qcard-opt" data-right="${k === r.ans ? 1 : 0}"><span class="s9-mono">${k === r.ans ? '✓ ' : ''}${k}</span><span>${t}</span></div>`).join('')}
    </div>
    <div class="s9-qcard-explain">
      ${F.label('解析')}
      <div>${r.note}</div>
    </div>
    <div class="s9-qcard-facts" id="bm-facts-${r.id}" hidden>
      ${r.facts.map(f => F.note(f)).join('')}
    </div>
    <div class="s9-qcard-note" id="bm-note-${r.id}" hidden>
      ${F.note('个人笔记（示意）· 真实页面为可编辑 NoteEditor')}
    </div>
    <div class="s9-qcard-foot">
      ${F.btn('知识考点', { act: 'fold-toggle', data: { target: `bm-facts-${r.id}` }, small: true, extra: 'aria-expanded="false"' })}
      ${F.btn('笔记', { act: 'fold-toggle', data: { target: `bm-note-${r.id}` }, small: true, extra: 'aria-expanded="false"' })}
      ${F.btn('移出收藏', { act: 'bm-unbook', small: true, extra: 'data-on="1" aria-pressed="true"' })}
      <span class="s9-qcard-foot-meta">${F.note(`分组 ${r.g} · 示意样本 · 非业务读数`)}</span>
    </div>
  `, { attrs: `data-bm-row="1" data-g="${r.g}"${r.extra ? ' data-extra="1" hidden' : ''}` });
  return `
  ${F.frame('复习')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)} style="flex-wrap: wrap">
      <div>
        <h2 class="s9-h" style="font-size: 26px">收藏集 / BOOKMARKS</h2>
        <div class="s9-note">按分组筛选 · 就地移出 · 选项标注正确答案 · 解析常开 · 知识考点默认收起</div>
      </div>
      ${F.badge('本地数据 · bookmark-groups', 'info')}
    </div>

    ${F.panel('', '', `
      ${F.panelHead('收藏概览 / OVERVIEW', '由 bookmarks / bookmark-groups 派生 · 示意样本 · 非业务读数')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-cols" style="--cols: repeat(4, 1fr)">
          ${F.stat(String(rows.length), '总收藏 / 题', 'BOOKMARKS')}
          ${F.stat(String(groups.length), '分组 / 个', 'GROUPS')}
          ${F.stat(String(looseCount()), '未分组 / 题', 'LOOSE')}
          ${F.stat(`${bankCount('A')}·${bankCount('B')}·${bankCount('C')}`, '题库分布 / A·B·C', 'BANK')}
        </div>
        <div class="s9-cols" style="--cols: 1fr 1fr">
          ${F.panel('', '', `
            ${F.panelHead('分组分布', '每组收藏题数 · 单位：题')}
            <div class="s9-panel-body s9-stack">
              ${groups.map((g) => `<div class="s9-row" style="flex-wrap: nowrap; gap: 8px"><span class="s9-label" style="width: 44px; flex: none">${g}</span><div style="flex: 1; height: 8px; border: 1px solid var(--line); background: var(--surface-2)"><div style="height: 100%; width: ${Math.round(groupCount(g) / maxGroup * 100)}%; background: var(--accent)"></div></div><span class="s9-mono" style="font-size: 11px">${groupCount(g)}</span></div>`).join('')}
              ${F.note(`未分组 ${looseCount()} 题 · 不挂任何分组`) }
            </div>
          `, { rawBody: true })}
          ${F.panel('', '', `
            ${F.panelHead('题库分布', '按题号前缀 A / B / C · 单位：题')}
            <div class="s9-panel-body s9-stack">
              ${F.bars([bankCount('A'), bankCount('B'), bankCount('C')].map(n => Math.round(n / maxBank * 100)))}
              <div class="s9-row" style="justify-content: space-between">${F.label(`A · ${bankCount('A')}`)}${F.label(`B · ${bankCount('B')}`)}${F.label(`C · ${bankCount('C')}`)}</div>
            </div>
          `, { rawBody: true })}
      `, { rawBody: true, attrs: `${S9.attrI(2)}` })}
      </div>
    </div>

    ${F.panel('', '', `
      ${F.panelHead('分组管理 / GROUPS', 'bookmark-groups · 本地存储')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row s9-bm-toolbar">
          <div class="s9-bm-new">
            ${F.input({ id: 'bm-new-group', placeholder: '新分组名…', ariaLabel: '新分组名称' })}
            ${F.btn('新建分组', { act: 'ax-save', small: true })}
          </div>
          ${F.btn('打印', { act: 'print', small: true, noArrow: true })}
        </div>
        <div class="s9-row" style="gap: 6px">
          ${F.chips([
            { text: '全部', data: { g: 'all' }, on: true },
            { text: '未分组', data: { g: 'none' }, on: false },
          ], { act: 'bm-filter', sm: true })}
          ${groups.map((g, i) => F.chip(g, {
            tag: 'div',
            act: 'bm-filter',
            data: { g },
            count: groupCount(g),
            on: i === 0,
            close: true,
            closeAct: 'bm-del-group',
            closeLabel: `删除分组 ${g}`,
          })).join('')}
        </div>
      </div>
    `, { rawBody: true, attrs: `${S9.attrI(3)}` })}

    ${F.panel('', '', `
      <div class="s9-panel-body s9-stack" style="gap: 10px">
        ${rows.map(card).join('')}
        ${F.btn('加载更多（演示）', { act: 'bm-load', small: true })}
      </div>
    `, { inset: true, attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('收藏列表 / LIST', `本地数据 · <span id="bm-count">${rows.filter(r => !r.extra).length} / ${rows.length} 条示例</span>`) })}

    ${F.panel('', '', `
      ${F.panelHead('数据契约 / DATA CONTRACT', '/bookmarks · DC-examReview')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], [
          [F.mono('页面元数据'), '收藏集 / 分组筛选', 'crates/core/src/registry.rs', F.badge('已登记', 'accent')],
          [F.mono('主要数据'), '收藏题号 / 分组关系 / 题干选项答案解析', 'bookmarks · bookmark-groups · public/questions/*.json', F.badge('本地数据', 'info')],
          [F.mono('空态策略'), '无收藏时显示空态入口，不补 0 或示例值', 'bookmarks 为空时保持空态', F.badge('必须保持空态', '')],
          [F.mono('图形与读数'), '示意样本 · 非业务读数', '无预置业务数据', F.badge('必须可见标注', '')],
        ], { density: 'compact' })}
        ${F.note('条目标注「示意样本 · 非业务读数」；具体取值只来自上表登记的数据源。')}
      </div>
    `, { rawBody: true, attrs: `${S9.attrI(5)}` })}

    ${F.panel('', '', `
        ${F.table(['维度', '内容'], [
          ['共享骨架', '概览图表 → 筛选条 → 卡片列表 → 就地移出'],
          ['组件规范', 'F.stat · F.bars · F.chip · F.btn · F.field · F.table'],
          ['差异清单', '`/cards` 闪卡自评；`/bookmarks` 分组筛选与笔记。'],
          ['覆盖路由', '4 条 · 逐项见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
        ${F.note(`说明：本矩阵只是组件契约参考，不作为页面覆盖口径；${S9.PAGE_LEVEL_COUNT} 张页面级 + ${S9.SKELETON_COUNT} 张路由骨架，见 s9-console-page-coverage.md §6。`)}
      `, { className: 's9-family-matrix', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-BE', '备考流程族 · 4 条') })}
  </div>`;
};
