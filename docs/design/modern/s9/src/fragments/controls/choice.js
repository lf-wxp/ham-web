/* S9 CONSOLE · controls/choice.js · F.choice · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.choice = (text, opt = {}) => {
  const radio = opt.kind === 'radio';
  const state = opt.state || 'off';
  const aria = state === 'mixed' ? 'mixed' : String(state === 'on');
  const act = opt.act === undefined ? (radio ? 'kit-radio' : 'kit-check') : opt.act;
  const attrs = [
    act ? `data-act="${act}"` : '',
    radio ? 'data-kind="radio"' : '',
    opt.cycle ? `data-cycle="${opt.cycle}"` : '',
    `data-state="${state}"`,
    `role="${radio ? 'radio' : 'checkbox'}"`,
    `aria-checked="${aria}"`,
    opt.invalid ? 'aria-invalid="true"' : '',
    opt.disabled ? 'disabled' : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<button class="s9-choice" ${attrs}>${F.choiceBox()}${text}</button>`;
};
