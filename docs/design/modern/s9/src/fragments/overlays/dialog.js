/* S9 CONSOLE · overlays/dialog.js · F.dialog · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.dialog = (opt = {}) => {
  const variant = opt.variant || 'modal';
  const head = `<div class="s9-dlg-head">
    <div><div class="s9-dlg-title">${opt.title || ''}</div>${opt.description ? `<div class="s9-dlg-desc">${opt.description}</div>` : ''}</div>
    <button class="s9-dlg-close" data-act="${opt.closeAct || 'close'}" aria-label="关闭弹层">${DLG_CLOSE}</button>
  </div>`;
  const search = variant === 'search'
    ? `<div class="s9-dlg-search">${DLG_SEARCH}${F.input({
      className: '',
      id: opt.inputId,
      placeholder: opt.placeholder || '搜术语 / 题号 / 法条 / 频段…',
      ariaLabel: '全局搜索',
    })}${opt.keycap ? '<span class="s9-key">Esc</span>' : ''}</div>`
    : '';
  const body = opt.results !== undefined
    ? `<div class="s9-dlg-results" role="listbox" aria-label="${opt.resultsLabel || '搜索结果'}"${opt.resultsId ? ` id="${opt.resultsId}"` : ''}>${opt.results}</div>${opt.detailId ? `<div class="s9-dlg-detail" id="${opt.detailId}" hidden></div>` : ''}`
    : `<div class="s9-dlg-body">${opt.body || ''}</div>`;
  const foot = opt.footer === false ? '' : `<div class="s9-dlg-foot">
    ${opt.footNote ? `<span class="s9-dlg-foot-note">${opt.footNote}</span>` : ''}
    ${opt.cancel === false ? '' : F.btn(opt.cancel || '取消', { act: 'close', small: true })}
    ${opt.confirm === false ? '' : F.btn(opt.confirm || '确认', { variant: opt.tone === 'danger' ? 'danger' : 'accent', small: true, act: opt.confirmAct })}
  </div>`;
  return `<div class="s9-dlg" data-variant="${variant}" data-state="${opt.state || 'idle'}"${opt.tone ? ` data-tone="${opt.tone}"` : ''} role="dialog" aria-label="${opt.title || '弹层'}">
    ${head}${search}${body}${foot}
  </div>`;
};
/* 浮层容器：桌面挂 body，移动端落在 .s9-mobile-screen 内 */
