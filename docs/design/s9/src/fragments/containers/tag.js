/* S9 CONSOLE · containers/tag.js · F.tag · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.tag = (text, opt = {}) => `<span class="s9-tag${opt.accent ? ' s9-tag--accent' : ''}">${text}</span>`;
