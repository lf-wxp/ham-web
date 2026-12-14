/* S9 CONSOLE · data-display/tile.js · F.tile · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.tile = (label, value, note = '', opt = {}) => `<div class="s9-ds-tile"${opt.attrs ? ` ${opt.attrs}` : ''}><span class="s9-label">${label}</span><span class="s9-mono" style="font-size: 15px">${value}</span>${note ? `<span class="s9-note">${note}</span>` : ''}</div>`;
