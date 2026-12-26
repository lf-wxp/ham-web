/* S9 CONSOLE · data-display/conceptCard.js · F.conceptCard · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.conceptCard = (prefix, item, opt = {}) => {
  const card = `s9-${prefix}-${opt.kind || 'concept'}`;
  const p = opt.kind || opt.keyOnly ? card : `s9-${prefix}-c`;
  const heading = opt.keyOnly ? 'h3' : 'h4';
  const tone = item.tone ? ` data-tone="${escText(item.tone)}"` : '';
  const key = opt.dataKey ? ` data-key="${escText(item.key)}"` : '';
  // 图示插槽只接收页面生成的标记；读法键和原文统一在这里转义。
  const glyph = opt.glyph ? `\n    <span class="${p}-glyph">${opt.glyph}</span>` : '';
  const labelClass = opt.monoLabel || opt.monoRead
    ? ` class="${p}-read-k${opt.monoLabel ? ' s9-mono' : ''}"` : '';
  const read = opt.keyOnly
    ? `<div class="${p}-key s9-mono">${escText(item.key)}</div>`
    : `<div class="${p}-read">
    <span${labelClass}>${escText(item.readLabel)}</span>
    <b${opt.monoRead ? ' class="s9-mono"' : ''}>${escText(item.read)}</b>
  </div>`;
  return `<article class="${card}"${tone}${key}>
  <div class="${p}-top">
    <span class="${p}-no s9-mono">${escText(item.no)}</span>
    <span class="${p}-en s9-mono">${escText(item.en)}</span>${glyph}
  </div>
  <${heading}>${escText(item.term)}</${heading}>
  <p>${escText(item.text)}</p>${opt.figure ? `\n  ${opt.figure}` : ''}
  ${read}
</article>`;
};
