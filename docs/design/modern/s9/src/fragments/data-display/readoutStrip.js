/* S9 CONSOLE · data-display/readoutStrip.js · F.readoutStrip · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.readoutStrip = (prefix, cells, order) => {
  const cards = cells.map(([value, label, sub, tone]) =>
    F.readoutCard(prefix, value, null, label, sub, tone, { compact: true }));
  return `<div class="s9-${prefix}-readout" role="list" aria-label="本页规模读数" ${S9.attrI(order)}>
    ${cards.join('\n    ')}
  </div>`;
};
