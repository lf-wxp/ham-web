/* S9 CONSOLE · form/input.js · F.input · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* className 传 '' 时不输出 class，供弹层搜索 / 调谐台这类自带外观的裸输入框复用 */
F.input = (opt = {}) => {
  const cls = opt.className === undefined
    ? ['s9-input', ...(opt.modifiers || [])].join(' ')
    : opt.className;
  const attrs = [
    cls ? `class="${cls}"` : '',
    opt.type ? `type="${opt.type}"` : '',
    opt.id ? `id="${opt.id}"` : '',
    opt.value !== undefined ? `value="${opt.value}"` : '',
    opt.placeholder ? `placeholder="${opt.placeholder}"` : '',
    opt.ariaLabel ? `aria-label="${opt.ariaLabel}"` : '',
    opt.inputMode ? `inputmode="${opt.inputMode}"` : '',
    opt.readonly ? 'readonly' : '',
    opt.invalid ? 'aria-invalid="true"' : '',
    opt.disabled ? 'disabled' : '',
    dataAttrs(opt.data),
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<input ${attrs}>`;
};
/* SimpleSelect 与 Select 共用同一套弹层引擎：数据式入口，不渲染浏览器原生 <select>。
   Input / Textarea 的原生标签只在 F.input / F.textarea 出现一次，页面板一律经 F.field({ control }) 取形态。 */
