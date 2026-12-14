/* S9 CONSOLE · upload/fileRow.js · F.fileRow · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.fileRow = (opt = {}) => `<div class="s9-file-row" data-state="${opt.state}"${opt.dataFile ? ' data-file="1"' : ''}>
  <span class="s9-file-name">${opt.name}</span><span class="s9-label">${opt.size}</span><span class="s9-file-bar"><i></i></span>
  ${opt.retry ? F.chip('重试', { act: 'kit-retry', sm: true }) : `<span class="s9-file-state">${opt.stateText}</span>`}
</div>`;
