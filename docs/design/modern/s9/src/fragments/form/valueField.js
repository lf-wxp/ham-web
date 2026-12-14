/* S9 CONSOLE · form/valueField.js · F.valueField · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.valueField = (label, value, opt = {}) => `<div class="s9-field"><div class="s9-field-head"><span class="s9-label">${label}</span><span class="s9-field-value"${opt.valueAttrs ? ` ${opt.valueAttrs}` : ''}>${value}</span></div>${opt.control || ''}</div>`;
