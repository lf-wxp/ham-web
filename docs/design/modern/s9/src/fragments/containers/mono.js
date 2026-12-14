/* S9 CONSOLE · containers/mono.js · F.mono · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.mono = (text, opt = {}) => `<span class="s9-mono"${opt.style ? ` style="${opt.style}"` : ''}>${text}</span>`;
