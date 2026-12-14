/* S9 CONSOLE · pickers/pkYearCell.js · F.pkYearCell · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkYearCell = (y, opt = {}) => `<button class="s9-pk-cell s9-pk-year-cell" data-act="pk-year-pick" data-y="${y}" data-on="${opt.on ? 1 : 0}" role="option" aria-selected="${opt.on}" aria-label="${y} 年">${y}</button>`;
