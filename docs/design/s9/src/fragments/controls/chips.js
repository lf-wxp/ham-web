/* S9 CONSOLE · controls/chips.js · F.chips · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.chips = (items, opt = {}) => items.map((it, i) => {
  const o = typeof it === 'string' ? { text: it } : it;
  return F.chip(o.text, {
    ...opt,
    act: o.act || opt.act,
    data: o.data || opt.data,
    on: o.on !== undefined ? o.on : (opt.active !== undefined ? i === opt.active : i === 0),
  });
}).join('');
