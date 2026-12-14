/* S9 CONSOLE · containers/tag.js · F.tag · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* `accent` 保留为旧调用点的简写；`tone` 用来取同族的语义色（accent / blue / green / red / gold）。 */
F.tag = (text, opt = {}) => {
  const tone = opt.tone ? ` s9-tag--${opt.tone}` : (opt.accent ? ' s9-tag--accent' : '');
  return `<span class="s9-tag${tone}">${text}</span>`;
};
