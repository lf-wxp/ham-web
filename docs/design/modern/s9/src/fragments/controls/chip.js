/* S9 CONSOLE · controls/chip.js · F.chip · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* ---------- 全局通用组件工厂 ----------
   七族组件的唯一渲染入口：页面板只调 F.*，不在页面里手写 class="s9-*"。
   组件展示板与页面因此共用同一份几何、状态属性与过渡，不再各写一套。 */
F.chip = (text, opt = {}) => {
  const cls = opt.sm ? 's9-chip s9-chip--sm' : 's9-chip';
  const tag = opt.tag || 'button';
  const attrs = [
    opt.act ? `data-act="${opt.act}"` : '',
    dataAttrs(opt.data),
    opt.on !== undefined ? `data-on="${opt.on ? 1 : 0}"` : '',
    opt.disabled && tag === 'button' ? 'disabled' : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  const inner = [
    opt.dot ? '<i class="s9-chip-dot"></i>' : '',
    opt.html !== undefined ? opt.html : text,
    opt.count !== undefined ? `<span class="s9-chip-count">${opt.count}</span>` : '',
    opt.close ? F.chipClose(opt.closeAct || 'kit-chip-x', opt.closeLabel || '移除标签') : '',
    opt.after || '',
  ].join('');
  return `<${tag} class="${cls}" ${attrs}>${inner}</${tag}>`;
};
