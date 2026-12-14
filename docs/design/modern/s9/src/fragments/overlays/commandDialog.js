/* S9 CONSOLE · overlays/commandDialog.js · F.commandDialog · 命令面板壳唯一来源，两种数据源可插拔 */
F.commandDialog = (opt = {}) => {
  const source = opt.source === 'content' ? 'content' : 'routes';
  const meta = S9.commandSources[source];
  const q = opt.query || '';
  const count = S9.commandQuery(source, q, opt).length;
  const state = opt.state || (q ? 'scanning' : 'idle');
  return `<div class="s9-cmd" data-source="${source}" data-state="${state}" role="group" aria-label="${meta.label}">
    <div class="s9-palette-input">
      <span class="s9-cmd-glyph" aria-hidden="true">${meta.glyph}</span>
      ${F.input({
        className: '',
        id: opt.inputId || 'command-query',
        placeholder: meta.placeholder,
        value: q,
        readonly: opt.readonly,
        ariaLabel: meta.label,
      })}
      <span class="s9-key">${meta.keycap}</span>
    </div>
    <div class="s9-palette-results s9-palette-results--cmd" id="${opt.resultsId || 'command-results'}" role="listbox" aria-label="${meta.label}结果">${S9.commandRows(source, q, opt)}</div>
    <div class="s9-cmd-detail" id="${opt.detailId || 'command-detail'}" hidden></div>
    <div class="s9-palette-foot">
      <span id="${opt.countId || 'command-count'}">${source === 'content'
        ? '全局静态搜索 · 术语与简语 / 电码与对照表 / 公式与频段 / 题库与解析 / 页面与法规'
        : `${count} 条路由 · ↑↓ 选择 · ↵ 跳转 · Esc 收束`}</span>
      <span style="margin-left: auto; color: var(--accent-ink)" id="${opt.stateId || 'command-state'}">${q ? 'SCANNING' : (source === 'content' ? 'STATIC' : 'IDLE')}</span>
    </div>
  </div>`;
};
