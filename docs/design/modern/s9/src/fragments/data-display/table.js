/* S9 CONSOLE · data-display/table.js · F.table · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.table = (heads, rows, opt = {}) => {
  // 滚动容器在溢出时复用表名，不能只给外层写一个常驻的区域名。
  if (opt.scrollClass && !opt.ariaLabel?.trim()) {
    throw new Error('F.table：可滚动表格必须提供 ariaLabel');
  }
  // 卡片表保留原生表格结构。改成网格后显式角色保住读屏语义，标签仍由同一份列头生成。
  const cards = opt.reflow === 'pairs' || opt.reflow === 'grouped';
  const cls = [cards ? 's9-table-reflow' : 's9-tbl', opt.className || ''].filter(Boolean).join(' ');
  const role = (name) => cards ? ` role="${name}"` : '';
  const tableAttrs = [
    cards ? `data-reflow="${opt.reflow}" role="table"` : '',
    opt.ariaLabel ? `aria-label="${escText(opt.ariaLabel)}"` : '',
    opt.density ? `data-density="${opt.density}"` : '',
    opt.id ? `id="${opt.id}"` : '',
    opt.attrs || '',
  ].filter(Boolean).join(' ');
  const table = `<table class="${cls}"${tableAttrs ? ` ${tableAttrs}` : ''}>
  <thead${role('rowgroup')}><tr${role('row')}>${heads.map((h, i) => {
    const o = typeof h === 'string' ? { text: h } : h;
    const attrs = [
      (opt.numHeadCols || opt.numCols) && (opt.numHeadCols || opt.numCols).includes(i) ? 'data-num="1"' : '',
      o.attrs || '',
      opt.headAttrs && opt.headAttrs[i] ? opt.headAttrs[i] : '',
    ].filter(Boolean).join(' ');
    return `<th scope="col"${role('columnheader')}${attrs ? ` ${attrs}` : ''}>${cards ? escText(o.text) : o.text}</th>`;
  }).join('')}</tr></thead>
  <tbody${role('rowgroup')}${opt.tbodyId ? ` id="${opt.tbodyId}"` : ''}>${rows.map((r, ri) => {
    const extra = opt.rowData && opt.rowData[ri]
      ? ` ${Object.entries(opt.rowData[ri]).map(([k, v]) => `data-${k}="${v}"`).join(' ')}`
      : '';
    const attrs = [
      'data-row="1"',
      opt.rowAct ? `data-act="${opt.rowAct}"` : '',
      opt.selected === ri ? 'data-selected="1"' : '',
    ].filter(Boolean).join(' ');
    const lead = opt.firstColBox ? `<td>${F.choiceBox()}</td>` : '';
    return `<tr ${attrs}${extra}${role('row')}>${lead}${r.map((c, ci) => {
      const mono = (ci === 0 && opt.monoFirstCol !== false) || (opt.monoCols && opt.monoCols.includes(ci));
      const label = cards ? ` data-label="${escText(heads[ci].text ?? heads[ci])}"` : '';
      const classes = [mono && 's9-mono', opt.colClasses?.[ci]].filter(Boolean).join(' ');
      const cellClass = classes ? ` class="${classes}"` : '';
      if (cards && ci === 0) return `<th scope="row" role="rowheader"${cellClass}${label}>${c}</th>`;
      return `<td${role('cell')}${cellClass}${label}${(opt.numBodyCols || opt.numCols) && (opt.numBodyCols || opt.numCols).includes(ci) ? ' data-num="1"' : ''}>${c}</td>`;
    }).join('')}</tr>`;
  }).join('')}</tbody>
</table>`;
  return opt.scrollClass ? `<ham-scroll-region class="${escText(opt.scrollClass)}">${table}</ham-scroll-region>` : table;
};
/* 工具图表：参数变化驱动动点/曲线，不引第三方图表库 */
/* 工作台主图：方向图 / 频谱 / Smith 轨迹 / 瀑布，均由参数信号驱动 */
