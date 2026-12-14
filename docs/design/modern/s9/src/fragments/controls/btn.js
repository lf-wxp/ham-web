/* S9 CONSOLE · controls/btn.js · F.btn · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.btn = (text, opt = {}) => {
  const tag = opt.href ? 'a' : 'button';
  const cls = ['s9-btn'];
  if (opt.variant) cls.push(`s9-btn--${opt.variant}`);
  if (opt.small) cls.push('s9-btn--sm');
  if (opt.xs) cls.push('s9-btn--xs');
  if (opt.block) cls.push('s9-btn--block');
  if (opt.icon) cls.push('s9-btn--icon');
  if (opt.noArrow) cls.push('s9-btn--no-arrow');
  if (opt.loading) cls.push('s9-btn--loading');
  // 页面专属外观只追加类名，不另起一套按钮工厂；状态仍走 data-*。
  if (opt.className) cls.push(opt.className);
  const attrs = [
    tag === 'a' ? `href="${opt.href}"` : `type="${opt.type || 'button'}"`,
    opt.target ? `target="${opt.target}"` : '',
    opt.rel ? `rel="${opt.rel}"` : '',
    opt.act ? `data-act="${opt.act}"` : '',
    opt.board ? `data-board="${opt.board}"` : '',
    opt.demo ? `data-demo="${opt.demo}"` : '',
    opt.ariaLabel ? `aria-label="${opt.ariaLabel}"` : '',
    opt.disabled && tag === 'button' ? 'disabled' : '',
    // loading 同时锁交互与语义：只加类名时按钮仍可点击、读屏也不知道在忙
    opt.loading ? 'disabled aria-busy="true"' : '',
    dataAttrs(opt.data),
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<${tag} class="${cls.join(' ')}" ${attrs}>${opt.tx ? '<i class="s9-tx-lamp"></i>' : ''}${text}</${tag}>`;
};
