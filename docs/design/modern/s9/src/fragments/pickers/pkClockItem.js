/* S9 CONSOLE · pickers/pkClockItem.js · F.pkClockItem · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkClockItem = (v, opt = {}) => `<button class="s9-pk-clock-item" data-act="pk-time" data-part="${opt.part}" data-v="${v}" data-on="${opt.on ? 1 : 0}" role="option" aria-selected="${opt.on ? 'true' : 'false'}">${v}</button>`;
