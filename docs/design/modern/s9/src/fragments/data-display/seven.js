/* S9 CONSOLE · data-display/seven.js · F.seven · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.seven = (value, opt = {}) => `<div class="s9-seven${opt.small ? ' s9-seven--sm' : ''}"${opt.style ? ` style="${opt.style}"` : ''}><span class="s9-seven-value"${opt.valueAttrs ? ` ${opt.valueAttrs}` : ''}>${value}</span></div>`;
