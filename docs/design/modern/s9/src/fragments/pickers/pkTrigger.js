/* S9 CONSOLE · pickers/pkTrigger.js · F.pkTrigger · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkTrigger = (text, opt = {}) => {
  // 语义图标是可访问名之外的视觉提示，纯装饰一律 aria-hidden；右侧 chevron 只表示展开状态
  const lead = opt.icon ? `<span class="s9-pk-trigger-icon">${F.iconSvg(opt.icon)}</span>` : '';
  return `<button class="s9-pk-trigger" data-act="pk-toggle" data-target="${opt.target}"${opt.attrs ? ` ${opt.attrs}` : ''}><span class="s9-pk-trigger-main">${lead}<span data-pk-${opt.key || 'value'}>${text}</span></span>${F.icon('chevron', { chevron: true })}</button>`;
};
