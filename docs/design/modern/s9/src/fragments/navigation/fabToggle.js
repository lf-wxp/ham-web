/* S9 CONSOLE · navigation/fabToggle.js · F.fabToggle · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.fabToggle = (open) => `<button class="s9-fab" data-act="fab-toggle" data-open="${open ? 1 : 0}" aria-label="打开分类目录">${F.fabIcon()}</button>`;
