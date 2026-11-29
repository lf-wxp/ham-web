/* S9 CONSOLE · s9/src/pages/kitdisplay.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.kitdisplay = () => `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">只读展示 · 数据形态 / DISPLAY</h2>
      <div class="s9-note">补齐 ${F.mono('docs/ui/modern.md')} §4.3 里那些「判据比形态更重要」的组件：只读与可编辑必须一眼可分</div></div>
      <span class="s9-tag s9-tag--blue">KIT / DISPLAY</span>
    </div>

    <div class="s9-panel" ${S9.attrI(2)}>
      ${F.panelHead('真实库存 → 本板落点', '§4.3 数据展示 + table/shared.rs 枚举')}
      <div class="s9-panel-body">${F.table(['类 / 组件', '真实判据', '本板形态'], [
        ['.md-readout vs .md-input', '左 2px 行动色规则线；工具页 37 处结果条曾与输入框同形', '只读结果条对照'],
        ['.md-badge vs .md-chip', 'badge 静态标记（1px 描边胶囊）；chip 可点 32 / 28', '静态 vs 可点并排'],
        ['.md-tile / .md-formula', 'tile 是面板里的小块，不能替代 panel；formula 不用行动色', '小块与公式读数'],
        ['.md-error / ErrorState', '--md-danger 掺 7%，与表单错误态同档', '错误块'],
        ['.md-q-row*', '标签行与题干必须两个块级行；320px 三语不撑出卡片', '题目卡 + 折叠块'],
        ['.md-stat* / Skeleton', 'value 是 usize + tabular-nums；骨架按三位数字预留宽度', '统计卡 + 扫光骨架'],
        ['TableDensity / SortOrder', 'Standard 8/12 · Compact 5/8（行数 ≥ 15）；asc/desc/none → aria-sort', '两档密度 + 三态排序'],
        ['Separator / ScrollBar / Progress', '1px 线；10px 细圆头、MIN_THUMB 24；data-low <25', '分隔 / 自绘滚动条 / 进度'],
      ], { density: 'compact', monoFirstCol: false })}</div>
    </div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('只读 ≠ 可编辑 / Readout · Badge', '一屏一个焦点，公式与只读值都不染行动色')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: 1fr 1fr">
        <div class="s9-stack">
          ${F.label('READOUT / 只读结果条')}
          ${F.readout('半波振子单臂', '10.03', 'm', { size: 18 })}
          ${F.readout('inline', 'λ = 300 / f = 21.13 m', '', { plain: true })}
          ${F.input({ value: '14.200', ariaLabel: '可编辑频率' })}
          <div class="s9-note">左 2px 橙线 + 等宽数字 + 正文色 = 只读；${F.mono('.md-input')} 同底同圆角同字号，<b style="color: var(--red)">绝不能用它画只读值</b>。派发走 ${F.mono('result_class() / result_inline_class()')}。</div>
        </div>
        <div class="s9-stack">
          ${F.label('BADGE 静态 / CHIP 可点')}
          <div class="s9-row">${F.badge('REG')}${F.badge('S9 PASS', 'accent')}${F.badge('CLEAR', 'green')}</div>
          <div class="s9-row">${F.chip('BAND A', { act: 'kit-chip', on: true })}${F.chip('BAND B', { act: 'kit-chip' })}${F.chip('28PX', { sm: true })}</div>
          <div class="s9-note">badge 是 1px 描边胶囊、不响应点击；chip 32px / 28px、选中只认 ${F.mono('aria-checked / aria-pressed')}。二者不可互换：曾把 uppercase 泄漏到统计页。</div>
          ${F.rule()}
          ${F.errorState('ERROR / 题库加载失败 · 与表单错误态同一档红（危险色掺 7%）')}
        </div>
      </div></div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(4)}>
      <div class="s9-panel">${F.panelHead('Tile · Formula · Stat', '面板里的一堆小块，不是容器')}<div class="s9-panel-body s9-stack">
        <div class="s9-cols" style="--cols: repeat(3, 1fr)">
          ${[['λ', '21.13 m'], ['L', '10.03 m'], ['总长', '20.06 m']].map(([a, b]) => F.tile(a, b)).join('')}
        </div>
        <div class="s9-card">${F.label('FORMULA / 等宽墨色，不用行动色')}${F.formula('L = (300 / f) × k / 2 &nbsp;·&nbsp; SWR = (1+|Γ|)/(1−|Γ|)', { style: 'margin-top: 8px' })}</div>
        <div class="s9-card">${F.label('STAT / value 是 usize + count-up')}<div class="s9-num" style="font-size: 26px" data-count="1 284">1 284</div>${F.note('等宽 tabular-nums · 七段只认 segment_mask')}</div>
      </div></div>
      <div class="s9-panel">${F.panelHead('QRow / 题目卡族', '分类浏览 · 收藏集 · 错题集共用，不另画版式')}<div class="s9-panel-body s9-stack">
        <div class="s9-ds-qrow" data-chosen="1">
          <div class="s9-ds-qrow-head">${F.badge('Q 024')}${F.badge('REG', 'accent')}${F.badge('已收录', 'green')}</div>
          <p class="s9-ds-qrow-text">关于在 14.200 MHz 附近进行业余无线电通信，下列说法正确的是？</p>
          ${F.chip('知识点 / 参考依据', { sm: true, act: 'ds-qrow', data: { target: 'ds-facts' }, extra: 'data-expanded="false"', after: F.icon('chevron', { chevron: true }) })}
          <div class="s9-ds-qrow-block" id="ds-facts" hidden><div class="s9-note" style="margin-top: 8px">14.100–14.350 MHz 属 20 m 业余业务频段；默认收起，收起时正文不构建。</div></div>
          <div class="s9-ds-qrow-foot"><span>我的答案 B</span><span>考点 频率划分</span><span>同类题再练</span><span>错因自评</span></div>
        </div>
        <div class="s9-note">${F.mono('-head / -text / -tag / -chosen（红左线）/ -block / -bookmark-foot / -mistake-foot')}。标签行与题干必须是两个块级行，否则题干左边缘成锯齿；320px 下三语不撑出卡片。</div>
      </div></div>
    </div>

    <div class="s9-panel" ${S9.attrI(5)}>
      ${F.panelHead('Table 两档密度 · SortOrder 三态 · 空态', 'TableDensity Standard/Compact · SortOrder → aria-sort')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row">${F.label('密度')}
          ${F.chip('COMPACT 5/8', { sm: true, act: 'kit-density', data: { density: 'compact' } })}
          ${F.chip('STANDARD 8/12', { sm: true, act: 'kit-density', data: { density: 'default' }, on: true })}
          ${F.note('行数 ≥ 15 用紧凑档；/tools 参考表是既定例外')}
        </div>
        ${F.table(['呼号 / CALL', '波段', 'S 表'], [
          ['BA4ST', '20 m / 14.200', 'S9'],
          ['K3XYZ', '40 m / 7.050', 'S7'],
          ['JA1ABC', '15 m / 21.200', 'S9'],
        ], {
          id: 'ds-table', density: 'default', numCols: [2], monoFirstCol: false,
          headAttrs: [
            'data-act="ds-sort" data-sort="ascending" aria-sort="ascending"',
            'data-act="ds-sort" data-sort="none" aria-sort="none"',
            'data-act="ds-sort" data-sort="none" aria-sort="none"',
          ],
        })}
        <div class="s9-row">${F.label('排序态循环')}<span class="s9-note">none → ascending → descending → none，点表头切换并同步 ${F.mono('aria-sort')}（读屏能念出当前顺序）</span></div>
        <div class="s9-card" style="padding: 0; overflow: hidden">${F.tableEmpty('TABLE EMPTY · 没有匹配的记录')}</div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(6)}>
      ${F.panelHead('Separator · ScrollBar · Progress · Skeleton', '自绘滚动条只画在两条固定层之间')}
      <div class="s9-panel-body"><div class="s9-cols" style="--cols: repeat(4, 1fr)">
        <div class="s9-stack">${F.label('SEPARATOR')}${F.rule()}${F.note('1px 冷描边 · role=none · data-orientation')}</div>
        <div class="s9-stack">${F.label('SCROLLBAR 10px')}<div class="s9-row" style="gap: 8px"><div class="s9-ds-scroll"><i style="top: 12px; height: 44px"></i></div>${F.note('细圆头 · MIN_THUMB 24 · 内容不够长不显示 · 触屏隐藏')}</div></div>
        <div class="s9-stack">${F.label('PROGRESS / data-low')}<div class="s9-ds-skel" style="height: 8px"><i style="display: block; width: 18%; height: 100%; background: var(--red)"></i></div>${F.note('role=progressbar · aria-valuenow · data-low &lt;25 时告警')}</div>
        <div class="s9-stack">${F.label('SKELETON / 平滑扫光')}${F.skeleton('100%')}${F.skeleton('72%')}${F.skeleton('88%')}${F.note('标题 + 题干两行 + 4 个选项；按三位数字预留宽度；降级静止')}</div>
      </div></div>
    </div>

    <div class="s9-note" ${S9.attrI(7)}>落地映射：${F.mono('.md-readout / .md-badge / .md-tile / .md-formula / .md-error / .md-q-row* / .md-stat* / .md-skel / .md-table-compact / .md-scrollbar')} 见 ${F.mono('docs/ui/modern.md')} §4.3–4.4；枚举见 ${F.mono('ui/table/shared.rs')} 与 ${F.mono('ui/table/table_header.rs')}。像素风零影响。</div>
  </div>`;
