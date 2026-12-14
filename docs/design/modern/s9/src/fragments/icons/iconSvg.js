/* S9 CONSOLE · icons/iconSvg.js · F.iconSvg · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.iconSvg = (name, opt = {}) => {
  const cls = opt.className === undefined ? 's9-ico' : opt.className;
  return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${opt.style ? ` style="${opt.style}"` : ''} aria-hidden="true"><path d="${ICON_PATHS[name]}"></path></svg>`;
};
