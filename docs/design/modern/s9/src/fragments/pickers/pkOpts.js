/* S9 CONSOLE · pickers/pkOpts.js · F.pkOpts · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkOpts = (group, items, opt = {}) => `${F.pkGroup(group)}${items.map(([v, st, dis]) => F.pkOpt(v, {
  act: 'pk-opt', v,
  checked: st === 'checked',
  active: st === 'checked' || st === 'cursor' || st === 'active',
  disabled: !!dis,
  extra: opt.listbox ? `role="option" aria-selected="${st === 'checked' ? 'true' : 'false'}"` : '',
})).join('')}`;
/* Select / SimpleSelect 通用组件：触发器是 combobox、面板是 listbox，与 DatePicker / TimePicker 共用同一套浮层。
   选中态与错误态只由 data-* / aria-* 驱动，选中即清错误，避免原生下拉的系统外观混进设计系统。 */
