/* S9 CONSOLE · pickers/pkPop.js · F.pkPop · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkPop = (opt = {}) => `<div class="s9-pk-pop">${F.pkTrigger(opt.text, { ...opt, attrs: opt.triggerAttrs })}${F.pkPanel(opt.target, opt.content, {
  ...opt,
  attrs: opt.panelAttrs,
})}</div>`;
