/* S9 CONSOLE · controls/switchButton.js · F.switchButton · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.switchButton = (opt = {}) => {
  const on = !!opt.on;
  const attrs = [
    opt.act ? `data-act="${opt.act}"` : '',
    `data-on="${on ? 1 : 0}"`,
    'role="switch"',
    `aria-checked="${on}"`,
    opt.ariaLabel ? `aria-label="${opt.ariaLabel}"` : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<button class="s9-switch" ${attrs}><span class="s9-switch-thumb"><i></i><i></i><i></i></span><span class="s9-switch-line"></span></button>`;
};
