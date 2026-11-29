/* S9 CONSOLE · pickers/pkStep.js · F.pkStep · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.pkStep = (opt = {}) => `<div class="s9-pk-step">${F.input({
  className: '',
  type: 'text',
  value: opt.value,
  ariaLabel: opt.ariaLabel,
  inputMode: opt.inputMode,
  data: opt.data,
  extra: opt.extra,
})}${F.pkStepBtn(-1)}${F.pkStepBtn(1)}</div>`;
