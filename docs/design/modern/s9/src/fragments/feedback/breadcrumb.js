/* S9 CONSOLE · feedback/breadcrumb.js · F.breadcrumb · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.breadcrumb = (items, opt = {}) => {
  const last = items.length - 1;
  return `<nav class="s9-crumb" aria-label="${opt.ariaLabel || '面包屑'}">
    <ol>${items.map((it, i) => `<li class="s9-crumb-item" data-state="${i === last ? 'current' : 'link'}">
      ${i === last
        ? `<span aria-current="page">${it[0]}</span>`
        : `<button type="button" data-act="go" data-board="${it[1] || 'home'}">${it[0]}</button>`}
      ${i === last ? '' : '<span class="s9-crumb-sep" aria-hidden="true">/</span>'}
    </li>`).join('')}</ol>
  </nav>`;
};
