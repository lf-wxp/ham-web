/* S9 CONSOLE · form/inputAddon.js · F.inputAddon · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.inputAddon = (opt = {}) => `<div class="s9-row" style="flex-wrap: nowrap; gap: 0">${F.input({
  ...opt,
  className: 's9-input s9-input--addon',
  extra: `${opt.extra || ''} style="flex: 1; min-width: 0"`,
})}<span class="s9-input-addon">${opt.addon}</span></div>`;
