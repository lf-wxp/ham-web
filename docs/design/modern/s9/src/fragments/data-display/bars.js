/* S9 CONSOLE · data-display/bars.js · F.bars · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.bars = (values) => `<div class="s9-bars">${values.map(v => `<i class="s9-chart-bar" style="height:${v}%"></i>`).join('')}</div>`;
