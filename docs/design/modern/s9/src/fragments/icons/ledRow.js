/* S9 CONSOLE · icons/ledRow.js · F.ledRow · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.ledRow = (kind, state, text) => `<div class="s9-led-row"><i class="s9-led" data-kind="${kind}" data-state="${state}"></i><span class="s9-led-label">${text}</span></div>`;
