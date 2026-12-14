/* S9 CONSOLE · form/field.js · F.field · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.field = (opt = {}) => {
  const msgId = (opt.error || opt.hint) && opt.id ? `${opt.id}-msg` : '';
  const msg = opt.error
    ? `<span class="s9-field-err"${msgId ? ` id="${msgId}"` : ''} role="alert">${opt.error}</span>`
    : opt.hint ? `<span class="s9-field-help"${msgId ? ` id="${msgId}"` : ''}>${opt.hint}</span>` : '';
  const label = `<label class="s9-field-label" for="${opt.id || ''}">${opt.label || ''}</label>`;
  const head = opt.headExtra === undefined
    ? label
    : `<div class="s9-field-head">${label}<span class="${opt.headTone === 'error' ? 's9-field-err' : 's9-label'}">${opt.headExtra}</span></div>`;
  // control 已是生成的 HTML：把关联属性补到第一个表单元素，字段与提示读屏时才连得上
  let control = opt.control || F.input(opt);
  if (msgId) {
    control = control.replace(/<(input|textarea|select|button)\b/, (tag) =>
      `${tag} aria-describedby="${msgId}"${opt.error ? ` aria-invalid="true" aria-errormessage="${msgId}"` : ''}`);
  }
  return `<div class="s9-field">${head}${control}${msg}</div>`;
};
/* 只读值字段：仪器面板里的「标签 + 数值 + 控件」三行结构，和表单 Field 同几何 */
