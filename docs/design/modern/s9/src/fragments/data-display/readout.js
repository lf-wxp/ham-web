/* S9 CONSOLE · data-display/readout.js · F.readout · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.readout = (label, value, unit = '', opt = {}) => {
  const mid = opt.plain ? `<span>${value}</span>` : `<span style="font-size: ${opt.size || 17}px">${value}</span>`;
  return `<div class="s9-ds-readout"><span class="s9-label" style="color: var(--muted)">${label}</span>${mid}<span class="s9-label">${unit}</span></div>`;
};
