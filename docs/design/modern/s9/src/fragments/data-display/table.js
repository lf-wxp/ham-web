/* S9 CONSOLE · data-display/table.js · F.table · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.table = (heads, rows, opt = {}) => {
  const cls = ['s9-tbl', opt.className || ''].filter(Boolean).join(' ');
  const tableAttrs = [
    opt.density ? `data-density="${opt.density}"` : '',
    opt.id ? `id="${opt.id}"` : '',
    opt.attrs || '',
  ].filter(Boolean).join(' ');
  return `<table class="${cls}"${tableAttrs ? ` ${tableAttrs}` : ''}>
  <thead><tr>${heads.map((h, i) => {
    const o = typeof h === 'string' ? { text: h } : h;
    const attrs = [
      (opt.numHeadCols || opt.numCols) && (opt.numHeadCols || opt.numCols).includes(i) ? 'data-num="1"' : '',
      o.attrs || '',
      opt.headAttrs && opt.headAttrs[i] ? opt.headAttrs[i] : '',
    ].filter(Boolean).join(' ');
    return `<th scope="col"${attrs ? ` ${attrs}` : ''}>${o.text}</th>`;
  }).join('')}</tr></thead>
  <tbody${opt.tbodyId ? ` id="${opt.tbodyId}"` : ''}>${rows.map((r, ri) => {
    const extra = opt.rowData && opt.rowData[ri]
      ? ` ${Object.entries(opt.rowData[ri]).map(([k, v]) => `data-${k}="${v}"`).join(' ')}`
      : '';
    const attrs = [
      'data-row="1"',
      opt.rowAct ? `data-act="${opt.rowAct}"` : '',
      opt.selected === ri ? 'data-selected="1"' : '',
    ].filter(Boolean).join(' ');
    const lead = opt.firstColBox ? `<td>${F.choiceBox()}</td>` : '';
    return `<tr ${attrs}${extra}>${lead}${r.map((c, ci) => {
      const mono = (ci === 0 && opt.monoFirstCol !== false) || (opt.monoCols && opt.monoCols.includes(ci));
      return `<td${mono ? ' class="s9-mono"' : ''}${(opt.numBodyCols || opt.numCols) && (opt.numBodyCols || opt.numCols).includes(ci) ? ' data-num="1"' : ''}>${c}</td>`;
    }).join('')}</tr>`;
  }).join('')}</tbody>
</table>`;
};
/* 工具图表：参数变化驱动动点/曲线，不引第三方图表库 */
/* 工作台主图：方向图 / 频谱 / Smith 轨迹 / 瀑布，均由参数信号驱动 */
