/* S9 CONSOLE · navigation/fabSub.js · F.fabSub · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.fabSub = (k, content, opt = {}) => `<div class="s9-fab-sub" data-fab-sub="${k}"${opt.hidden ? ' hidden' : ''}>${content}</div>`;
