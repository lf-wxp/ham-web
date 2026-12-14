/* S9 CONSOLE · overlays/toast.js · F.toast · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.toast = (kind, text, extra = '') => `<div class="s9-sf-toast" data-kind="${kind}" role="status" aria-live="polite"><span class="s9-sf-toast-mark">${kind === 'success' ? F.iconSvg('check', { className: 's9-ico-inline' }) : kind === 'error' ? F.iconSvg('close', { className: 's9-ico-inline' }) : F.iconSvg('info', { className: 's9-ico-inline' })}</span><span>${text}</span><span class="s9-sf-count">${extra}</span></div>`;
/* Dialog 通用组件：四种形态，页头 / 描述 / 内容 / 页脚可组合，状态由 data-* 驱动 */
