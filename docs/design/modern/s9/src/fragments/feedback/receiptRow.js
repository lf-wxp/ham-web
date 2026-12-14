/* S9 CONSOLE · feedback/receiptRow.js · F.receiptRow · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 错误回执行：标准行 / 多行来源（WSPR、FT8）/ 会话行三种形态。
   页面只传 prefix 与数据，类名仍是 s9-<prefix>-err-* / -sess-*；行结构、编号与转义只在这里维护。 */
F.receiptRow = (prefix, item, opt = {}) => {
  const p = prefix || 'receipt';
  if (opt.session) {
    return `<div class="s9-${p}-sess-line">
      <span class="s9-${p}-sess-no s9-mono" aria-hidden="true">S${(opt.index ?? 0) + 1}</span>
      <b>${escText(item.label)}</b>
      <span>${escText(item.text)}</span>
    </div>`;
  }
  const no = item.no !== undefined
    ? item.no
    : (opt.index !== undefined ? String(opt.index + 1).padStart(2, '0') : '');
  const cls = [`s9-${p}-err`];
  if (item.modifier) cls.push(`s9-${p}-err--${item.modifier}`);
  const kind = item.key ? ` data-kind="${escText(item.key)}"` : '';
  if (item.lines && !item.linesInMain) {
    return `<div class="${cls.join(' ')}"${kind}>
      <div class="s9-${p}-err-head">
        <span class="s9-${p}-err-no s9-mono" aria-hidden="true">${escText(no)}</span>
        <b>${escText(item.label)}</b>
        <span class="s9-${p}-err-trig s9-mono">${escText(item.trigger || '')}</span>
      </div>
      <div class="s9-${p}-err-lines">${item.lines.map((l) => `<p class="s9-${p}-err-line"><span>${escText(l.t)}</span><i class="s9-mono">${escText(l.src)}</i></p>`).join('')}</div>
    </div>`;
  }
  return `<div class="${cls.join(' ')}"${kind}>
    ${no ? `<span class="s9-${p}-err-no s9-mono" aria-hidden="true">${escText(no)}</span>` : ''}
    <div class="s9-${p}-err-main">
      <div class="s9-${p}-err-head">
        <b>${escText(item.label)}</b>
        ${item.trigger ? `<span class="s9-mono">${escText(item.trigger)}</span>` : ''}
      </div>
      ${item.lines
        ? item.lines.map((l) => `<p class="s9-${p}-err-line"><span>${escText(l.t)}</span><i class="s9-mono">${escText(l.src)}</i></p>`).join('')
        : (item.text !== undefined ? `<p class="s9-${p}-err-text">${escText(item.text)}</p>` : '')}
      ${item.src ? `<span class="s9-${p}-err-src s9-mono">${escText(item.src)}</span>` : ''}
      ${item.note ? `<p class="s9-${p}-err-note">${escText(item.note)}</p>` : ''}
    </div>
  </div>`;
};
