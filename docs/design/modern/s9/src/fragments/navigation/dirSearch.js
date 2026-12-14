/* S9 CONSOLE · navigation/dirSearch.js · F.dirSearch · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.dirSearch = (opt = {}) => `<div style="padding: 8px">${F.input({
  className: 's9-dir-search',
  type: 'search',
  placeholder: opt.placeholder || '按名称 / 路由过滤…',
  ariaLabel: opt.ariaLabel,
  data: { dirSearch: opt.id },
})}</div>`;
