/* S9 CONSOLE · containers/stack.js · F.stack · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.stack = (content, opt = {}) => `<div class="s9-stack"${opt.style ? ` style="${opt.style}"` : ''}>${content}</div>`;
