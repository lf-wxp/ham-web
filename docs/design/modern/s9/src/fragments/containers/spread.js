/* S9 CONSOLE · containers/spread.js · F.spread · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.spread = (content, opt = {}) => `<div class="s9-spread"${opt.style ? ` style="${opt.style}"` : ''}>${content}</div>`;
