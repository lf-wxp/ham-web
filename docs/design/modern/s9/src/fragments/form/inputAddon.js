/* S9 CONSOLE · form/inputAddon.js · F.inputAddon · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 输入段 + 只读单位块是一个整体：状态镜像到组上，焦点环包住单位块（见 style/foundation.css）。 */
F.inputAddon = (opt = {}) => `<div class="s9-input-group"${opt.invalid ? ' data-invalid="true"' : ''}${opt.disabled ? ' data-disabled="true"' : ''}>${F.input({
  ...opt,
  className: 's9-input s9-input--addon',
})}<span class="s9-input-addon">${opt.addon}</span></div>`;
