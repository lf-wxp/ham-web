/* S9 CONSOLE · feedback/alert.js · F.alert · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.alert = (text, opt = {}) => {
  const tone = opt.tone || 'info';
  const icon = { info: 'info', success: 'check', warn: 'alert', error: 'alert' }[tone] || 'info';
  return `<div class="s9-alert" data-tone="${tone}" data-state="${opt.state || 'idle'}" role="${tone === 'error' ? 'alert' : 'status'}"${opt.demo ? ` data-demo="${opt.demo}"` : ''}>
    ${F.iconSvg(icon, { className: 's9-ico-inline' })}<span class="s9-alert-text">${text}</span>
    ${opt.dismiss ? `<button class="s9-alert-close" type="button" data-act="close" aria-label="关闭提示">${F.iconSvg('close', { className: 's9-ico-inline' })}</button>` : ''}
  </div>`;
};
