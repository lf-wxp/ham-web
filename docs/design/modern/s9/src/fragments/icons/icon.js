/* S9 CONSOLE · icons/icon.js · F.icon · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.icon = (name, opt = {}) => {
  const cls = ['s9-ico'];
  if (opt.chevron) cls.push('s9-ico--chevron');
  if (opt.caret) cls.push('s9-dir-caret');
  return F.iconSvg(name, { ...opt, className: cls.join(' ') });
};
