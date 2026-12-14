/* S9 CONSOLE · containers/cols.js · F.cols · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.cols = (content, opt = {}) => `<div class="s9-cols" style="--cols: ${opt.cols || '1fr 1fr'}">${content}</div>`;
