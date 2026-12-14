/* S9 CONSOLE · pickers/pkOpt.js · F.pkOpt · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkOpt = (text, opt = {}) => {
  const attrs = [
    opt.act ? `data-act="${opt.act}"` : '',
    opt.v !== undefined ? `data-v="${opt.v}"` : '',
    opt.checked !== undefined ? `data-checked="${opt.checked ? 1 : 0}"` : '',
    opt.active !== undefined ? `data-active="${opt.active ? 1 : 0}"` : '',
    opt.disabled ? 'disabled' : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<button class="s9-pk-opt" ${attrs}>${text}</button>`;
};
