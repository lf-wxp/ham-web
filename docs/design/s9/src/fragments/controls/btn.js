/* S9 CONSOLE · controls/btn.js · F.btn · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.btn = (text, opt = {}) => {
  const cls = ['s9-btn'];
  if (opt.variant) cls.push(`s9-btn--${opt.variant}`);
  if (opt.small) cls.push('s9-btn--sm');
  if (opt.xs) cls.push('s9-btn--xs');
  if (opt.block) cls.push('s9-btn--block');
  if (opt.icon) cls.push('s9-btn--icon');
  if (opt.noArrow) cls.push('s9-btn--no-arrow');
  if (opt.loading) cls.push('s9-btn--loading');
  const attrs = [
    opt.act ? `data-act="${opt.act}"` : '',
    opt.board ? `data-board="${opt.board}"` : '',
    opt.demo ? `data-demo="${opt.demo}"` : '',
    opt.disabled ? 'disabled' : '',
    // loading 同时锁交互与语义：只加类名时按钮仍可点击、读屏也不知道在忙
    opt.loading ? 'disabled aria-busy="true"' : '',
    dataAttrs(opt.data),
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<button class="${cls.join(' ')}" ${attrs}>${opt.tx ? '<i class="s9-tx-lamp"></i>' : ''}${text}</button>`;
};
