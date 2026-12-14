/* S9 CONSOLE · containers/note.js · F.note · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.note = (text, opt = {}) => `<span class="s9-note"${opt.style ? ` style="${opt.style}"` : ''}>${text}</span>`;
