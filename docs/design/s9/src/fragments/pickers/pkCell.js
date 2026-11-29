/* S9 CONSOLE · pickers/pkCell.js · F.pkCell · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.pkCell = (day, opt = {}) => `<button class="s9-pk-cell" data-act="pk-day" data-y="${opt.y}" data-m="${opt.m}" data-day="${day}" data-out="${opt.out ? 1 : 0}" data-on="${opt.on ? 1 : 0}" aria-pressed="${opt.on ? 'true' : 'false'}" aria-label="${opt.y}年${opt.m + 1}月${day}日">${day}</button>`;
