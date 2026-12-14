/* S9 CONSOLE · overlays/dialogLayer.js · F.dialogLayer · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.dialogLayer = (opt = {}) => `<div class="s9-dlg-layer" data-dlg-layer="1" data-open="${opt.open === false ? 0 : 1}"${opt.id ? ` id="${opt.id}"` : ''}>
  <div class="s9-dlg-veil" data-act="close"></div>
  ${F.dialog(opt)}
</div>`;
