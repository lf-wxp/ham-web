/* S9 CONSOLE · controls/pagerBtn.js · F.pagerBtn · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pagerBtn = (text, opt = {}) => {
  const attrs = [
    opt.act ? `data-act="${opt.act}"` : '',
    opt.on !== undefined ? `data-on="${opt.on ? 1 : 0}"` : '',
    opt.disabled ? 'disabled' : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<button class="s9-pager-btn" ${attrs}>${text}</button>`;
};
