/* S9 CONSOLE · controls/chipClose.js · F.chipClose · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.chipClose = (act, label = '移除标签') => `<button class="s9-chip-x" data-act="${act}" aria-label="${label}">${F.iconSvg('close', { className: 's9-ico-inline' })}</button>`;
