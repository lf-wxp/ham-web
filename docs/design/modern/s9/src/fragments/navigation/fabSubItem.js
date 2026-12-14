/* S9 CONSOLE · navigation/fabSubItem.js · F.fabSubItem · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.fabSubItem = (text) => `<button class="s9-fab-sub-item" data-act="fab-row" data-name="${text}"><span>${text}</span><span class="s9-dir-caret">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></button>`;
