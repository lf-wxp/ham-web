/* S9 CONSOLE · pickers/pkStep.js · F.pkStep · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 输入段 + 步进条是一个整体：状态镜像到组上，焦点环包住整组（见 style/pickers.css）。 */
F.pkStep = (opt = {}) => `<div class="s9-pk-step"${opt.invalid ? ' data-invalid="true"' : ''}${opt.disabled ? ' data-disabled="true"' : ''}>${F.input({
  className: '',
  type: 'text',
  value: opt.value,
  ariaLabel: opt.ariaLabel,
  inputMode: opt.inputMode,
  data: opt.data,
  extra: opt.extra,
  invalid: opt.invalid,
  disabled: opt.disabled,
})}${F.pkStepBtn(-1, { disabled: opt.disabled })}${F.pkStepBtn(1, { disabled: opt.disabled })}</div>`;
