/* S9 CONSOLE · navigation/dirItem.js · F.dirItem · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.dirItem = (text, opt = {}) => {
  const tag = opt.tag || 'button';
  const attrs = [
    opt.act ? `data-act="${opt.act}"` : '',
    dataAttrs(opt.data),
    opt.on !== undefined ? `data-on="${opt.on ? 1 : 0}"` : '',
    opt.expanded !== undefined ? `data-expanded="${opt.expanded}"` : '',
    opt.demo ? `data-demo="${opt.demo}"` : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<${tag} class="s9-dir-item" ${attrs}>${opt.caret || ''}${text}${opt.count !== undefined ? `<span class="s9-dir-count">${opt.count}</span>` : ''}</${tag}>`;
};
