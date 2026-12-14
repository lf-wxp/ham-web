/* S9 CONSOLE · data-display/formula.js · F.formula · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.formula = (text, opt = {}) => `<div class="s9-ds-formula"${opt.style ? ` style="${opt.style}"` : ''}>${text}</div>`;
