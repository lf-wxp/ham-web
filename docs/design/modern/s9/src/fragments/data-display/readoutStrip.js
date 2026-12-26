/* S9 CONSOLE · data-display/readoutStrip.js · F.readoutStrip · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 彩色列表传 [值, 标签, 小注, 色调]；中性卡不传色调，带单位的量值可附设计板来源。 */
F.readoutStrip = (prefix, cells, order, layout = 'compact') => {
  const list = layout === 'compact';
  const base = `s9-${prefix}-readout`;
  const role = list ? ' role="list" aria-label="本页规模读数"' : '';
  const opt = list ? {} : { className: base, role: false };
  const cards = cells.map(cell => {
    if (layout === 'measured') {
      const [value, unit, label, sub, source] = cell;
      return F.readoutCard(prefix, value, unit, label, sub, null, {
        ...opt, plainValue: true, labelTag: 'div', subTag: 'div',
        extra: source ? `<div class="${base}-src s9-mono">${escText(source)}</div>` : '',
      });
    }
    const [value, label, sub, tone] = cell;
    const labelFirst = layout === 'label-first';
    return F.readoutCard(prefix, value, null, label, sub, tone, {
      ...opt, compact: !labelFirst, plainValue: labelFirst, labelFirst,
    });
  });
  return `<div class="${base}${list ? '' : 's'}"${role} ${S9.attrI(order)}>
    ${cards.join('\n    ')}
  </div>`;
};
