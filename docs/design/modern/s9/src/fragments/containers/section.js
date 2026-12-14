/* S9 CONSOLE · containers/section.js · F.section · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.section = (title, meta, content, opt = {}) => `<div class="s9-section"${opt.attrs ? ` ${opt.attrs}` : ''}>${F.sectionHead(title, meta)}${content}</div>`;
