/* S9 CONSOLE · containers/row.js · F.row · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.row = (content, opt = {}) => `<div class="s9-row"${opt.style ? ` style="${opt.style}"` : ''}>${content}</div>`;
