/* S9 CONSOLE · feedback/tooltip.js · F.tooltip · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.tooltip = (text, opt = {}) => {
  const id = opt.id || 's9-tip';
  return `<span class="s9-tip" data-state="${opt.state || 'idle'}"${opt.demo ? ` data-demo="${opt.demo}"` : ''}>
    <button class="s9-tip-trigger" type="button" aria-describedby="${id}" aria-label="${opt.triggerLabel || '查看说明'}">${F.iconSvg('info', { className: 's9-ico-inline' })}</button>
    <span class="s9-tip-bubble" role="tooltip" id="${id}">${text}</span>
  </span>`;
};
