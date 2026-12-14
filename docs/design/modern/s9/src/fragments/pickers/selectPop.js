/* S9 CONSOLE · pickers/selectPop.js · F.selectPop · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.selectPop = (opt = {}) => {
  const target = opt.target || `${opt.id || 'select'}-panel`;
  const items = (opt.options || []).map(o => (typeof o === 'string' ? { text: o } : o));
  const picked = items.find(o => o.selected);
  const value = opt.value || (picked ? picked.text : items[0] && items[0].text) || '请选择';
  const triggerAttrs = [
    opt.id ? `id="${opt.id}"` : '',
    'role="combobox"',
    'aria-haspopup="listbox"',
    'aria-expanded="false"',
    `aria-controls="${target}"`,
    opt.invalid ? 'aria-invalid="true"' : '',
    opt.disabled ? 'aria-disabled="true"' : '',
    // combobox 的可访问名不能只靠按钮内容，显式用 label 提供名称。
    `aria-label="${escText(opt.label || '选项')}"`,
    opt.extra || '',
  ].filter(Boolean).join(' ');
  const content = opt.groups
    ? opt.groups.map(g => F.pkOpts(g.label, g.items, { listbox: true })).join('')
    : items.map(o => F.pkOpt(o.text, {
      act: 'pk-opt',
      v: o.text,
      checked: !!o.selected,
      active: !!o.selected,
      disabled: !!o.disabled,
      extra: `role="option" aria-selected="${o.selected ? 'true' : 'false'}"`,
    })).join('');
  return `<div class="s9-pk-pop s9-pk-pop--select" data-select="1"${opt.invalid ? ' aria-invalid="true"' : ''}${opt.disabled ? ' data-disabled="1"' : ''}>
    ${F.pkTrigger(value, { target, attrs: triggerAttrs })}
    ${F.pkPanel(target, content, { attrs: `role="listbox" aria-label="${opt.label || '选项'}"` })}
  </div>`;
};
