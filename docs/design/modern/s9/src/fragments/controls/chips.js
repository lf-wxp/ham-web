/* S9 CONSOLE · controls/chips.js · F.chips · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.chips = (items, opt = {}) => items.map((it, i) => {
  const o = typeof it === 'string' ? { text: it } : it;
  return F.chip(o.text, {
    ...opt,
    act: o.act || opt.act,
    data: o.data || opt.data,
    // 数字徽标是 chip 的通用形态：透传 count，别让它被批量工厂吞掉
    count: o.count !== undefined ? o.count : opt.count,
    on: o.on !== undefined ? o.on : (opt.active !== undefined ? i === opt.active : i === 0),
  });
}).join('');
