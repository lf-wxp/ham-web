/* S9 CONSOLE · pickers/pkPanel.js · F.pkPanel · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkPanel = (id, content, opt = {}) => `<div class="s9-pk-panel${opt.className ? ` ${opt.className}` : ''}" id="${id}"${opt.open ? '' : ' hidden'}${opt.attrs ? ` ${opt.attrs}` : ''}>${content}</div>`;
