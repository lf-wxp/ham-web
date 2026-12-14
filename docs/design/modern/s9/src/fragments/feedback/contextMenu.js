/* S9 CONSOLE · feedback/contextMenu.js · F.contextMenu · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.contextMenu = (items, opt = {}) => `<div class="s9-ctx" role="menu" aria-label="${opt.ariaLabel || '更多操作'}" data-state="${opt.open ? 'open' : 'closed'}"${opt.demo ? ` data-demo="${opt.demo}"` : ''}>
  ${items.map(([label, act, disabled]) => `<button class="s9-ctx-item" type="button" role="menuitem" data-act="${act}"${disabled ? ' disabled' : ''}>${label}</button>`).join('')}
</div>`;
