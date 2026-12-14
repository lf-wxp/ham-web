/* S9 CONSOLE · form/textarea.js · F.textarea · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.textarea = (opt = {}) => {
  const attrs = [
    opt.id ? `id="${opt.id}"` : '',
    opt.placeholder ? `placeholder="${opt.placeholder}"` : '',
    opt.ariaLabel ? `aria-label="${opt.ariaLabel}"` : '',
    opt.invalid ? 'aria-invalid="true"' : '',
    opt.disabled ? 'disabled' : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<textarea class="s9-input s9-textarea" ${attrs}>${opt.value || ''}</textarea>`;
};
