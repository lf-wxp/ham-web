/* S9 CONSOLE · data-display/readoutCard.js · F.readoutCard · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 页头读数卡：值 / 单位 / 标签 / 副说明 / 色调。
   页面只传 prefix，类名仍落在 s9-<prefix>-readout-* 上，页面专属布局与响应式规则不用改；
   结构与转义只在这里维护，页面不再各写一份 S9.*Readout。
   少数页面的读数只有「值 + 标签」或需要额外的来源行，用 opt 关闭角色 / 换标签与值的标签形态。 */
F.readoutCard = (prefix, value, unit, label, sub, tone, opt = {}) => {
  const p = prefix || 'readout';
  const cell = opt.className || `s9-${p}-readout-cell`;
  const role = opt.role === false ? '' : ` role="${opt.role || 'listitem'}"`;
  const toneAttr = tone ? ` data-tone="${tone}"` : '';
  const valueHtml = opt.plainValue
    ? `<b${opt.valueClass ? ` class="${opt.valueClass}"` : ''}>${escText(value)}</b>`
    : `<b class="s9-mono">${escText(value)}</b>`;
  // 标签优先的卡片按阅读顺序输出，避免视觉和读屏顺序相反。
  if (opt.labelFirst) {
    return `<div class="${cell}"${toneAttr}${role}>
  <span class="s9-label">${escText(label)}</span>
  ${valueHtml}
  <span class="s9-note">${escText(sub)}</span>
</div>`;
  }
  // 紧凑读数带没有独立单位，三个直接子项可按仪器变体横排或堆叠。
  if (opt.compact) {
    const parts = [valueHtml, `<span>${escText(label)}</span>`, `<i>${escText(sub)}</i>`];
    const content = role ? parts.join('') : `\n  ${parts.join('\n  ')}\n`;
    return `<div class="${cell}"${toneAttr}${role}>${content}</div>`;
  }
  const labelTag = opt.labelTag || 'span';
  const subTag = opt.subTag || 'i';
  const unitHtml = unit === undefined || unit === null || unit === ''
    ? ''
    : `<span class="s9-mono">${escText(unit)}</span>`;
  const subHtml = sub === undefined || sub === null || sub === ''
    ? ''
    : `<${subTag} class="s9-${p}-readout-sub">${escText(sub)}</${subTag}>`;
  return `<div class="${cell}"${toneAttr}${role}>
  <div class="s9-${p}-readout-value">${valueHtml}${unitHtml}</div>
  <${labelTag} class="s9-${p}-readout-label">${escText(label)}</${labelTag}>
  ${subHtml}${opt.extra || ''}
</div>`;
};
