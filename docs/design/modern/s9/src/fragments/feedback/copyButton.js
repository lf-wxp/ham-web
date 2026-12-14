/* S9 CONSOLE · feedback/copyButton.js · F.copyButton · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.copyButton = (label, opt = {}) => {
  const done = opt.state === 'done';
  return `<button class="s9-copy" type="button" data-act="copy" data-value="${escText(opt.value || label)}" data-state="${done ? 'done' : 'idle'}"${opt.demo ? ` data-demo="${opt.demo}"` : ''} aria-label="${opt.ariaLabel || '复制内容'}"${opt.disabled ? ' disabled' : ''}>
    ${F.iconSvg(done ? 'check' : 'copy', { className: 's9-ico-inline' })}<span>${label}</span>
  </button>`;
};
