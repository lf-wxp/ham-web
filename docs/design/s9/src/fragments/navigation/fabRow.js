/* S9 CONSOLE · navigation/fabRow.js · F.fabRow · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.fabRow = (text, opt = {}) => `<button class="s9-fab-row" data-act="fab-row" data-k="${opt.k}" data-has-sub="1" data-on="${opt.on ? 1 : 0}" data-expanded="${opt.expanded ? 'true' : 'false'}">${text}${F.icon('chevron', { chevron: true, caret: true, style: 'margin-left: auto' })}</button>`;
