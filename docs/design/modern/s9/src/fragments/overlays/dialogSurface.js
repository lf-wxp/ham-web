/* S9 CONSOLE · overlays/dialogSurface.js · F.dialogSurface · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.dialogSurface = (opt = {}) => `<div class="s9-sf-dialog" data-tone="${opt.tone || 'normal'}"${opt.id ? ` id="${opt.id}"` : ''}>
  <div class="s9-sf-dialog-head"><div class="s9-h" style="font-size: 15px">${opt.title || ''}</div><div class="s9-note" style="margin-top: 4px">${opt.description || ''}</div></div>
  <div class="s9-sf-dialog-body">${opt.body || ''}</div>
  <div class="s9-sf-dialog-foot">${opt.footer || ''}</div>
</div>`;
