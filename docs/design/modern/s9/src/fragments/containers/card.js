/* S9 CONSOLE · containers/card.js · F.card · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.card = (content, opt = {}) => `<div class="s9-card"${opt.style ? ` style="${opt.style}"` : ''}>${content}</div>`;
