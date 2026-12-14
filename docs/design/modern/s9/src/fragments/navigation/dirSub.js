/* S9 CONSOLE · navigation/dirSub.js · F.dirSub · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.dirSub = (id, content, opt = {}) => `<div class="s9-dir-sub" data-dir-sub="${id}"${opt.hidden ? ' hidden' : ''}>${content}</div>`;
