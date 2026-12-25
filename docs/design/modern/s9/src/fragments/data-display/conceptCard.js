/* S9 CONSOLE · data-display/conceptCard.js · F.conceptCard · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.conceptCard = (prefix, item, opt = {}) => {
  const p = `s9-${prefix}`;
  const labelClass = opt.monoLabel ? ` class="${p}-c-read-k s9-mono"` : '';
  return `<article class="${p}-concept">
  <div class="${p}-c-top">
    <span class="${p}-c-no s9-mono">${escText(item.no)}</span>
    <span class="${p}-c-en s9-mono">${escText(item.en)}</span>
  </div>
  <h4>${escText(item.term)}</h4>
  <p>${escText(item.text)}</p>
  <div class="${p}-c-read">
    <span${labelClass}>${escText(item.readLabel)}</span>
    <b>${escText(item.read)}</b>
  </div>
</article>`;
};
