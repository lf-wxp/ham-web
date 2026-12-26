/* S9 CONSOLE · data-display/tipRow.js · F.tipRow · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 业务编号优先，只有装饰性序号对读屏隐藏。保留各页的列表语义和定位属性。 */
F.tipRow = (prefix, item, opt = {}) => {
  const { layout, index } = opt;
  const kind = opt.kind || (layout || index !== undefined ? 'tip' : 'op');
  const p = `s9-${prefix}-${kind}`;
  const no = escText(item.no ?? pad(index + 1));
  const text = escText(item.text);
  const key = item.key ? `\n  <span class="${p}-key s9-mono">${escText(item.key)}</span>` : '';
  const hidden = index !== undefined && layout !== 'numbered' ? ' aria-hidden="true"' : '';
  let tag = 'li';
  let attr = '';
  let body;
  if (layout === 'numbered') {
    if (opt.block) tag = 'div';
    body = `<p>${text}</p>`;
  } else if (layout === 'domain') {
    attr = ` data-tone="${escText(item.tone || '')}"`;
    body = `<span class="${p}-domain">${escText(item.domain)}<i class="s9-mono">${escText(item.en)}</i></span>
  <span class="${p}-text">${text}</span>`;
  } else if (layout === 'keyed') {
    attr = ` data-tone="${escText(item.tone)}"${item.boundary ? ' data-boundary="1"' : ''}`;
    const flag = item.boundary ? `<span class="${p}-flag s9-mono">BOUNDARY</span>` : '';
    body = `<div class="${p}-main">
    <div class="${p}-top"><span class="${p}-tag">${escText(item.tag)}</span>${flag}</div>
    <p>${text}</p>
  </div>`;
  } else {
    if (kind !== 'op') tag = kind === 'check' || opt.tone ? 'div' : 'article';
    if (opt.tone) attr = ` data-tone="${escText(opt.tone)}"`;
    else if (item.domain) attr = ` data-domain="${escText(item.domain)}"`;
    else if (tag === 'article') attr = ` data-${kind}="${index + 1}"`;
    body = `<span class="${p}-tag">${escText(item.tag ?? item.label)}</span>
  <p${kind === 'op' ? '' : ` class="${p}-text"`}>${text}</p>`;
  }
  return `<${tag} class="${p}${opt.block ? '-row' : ''}"${attr}>
  <span class="${p}-no s9-mono"${hidden}>${no}</span>
  ${body}${key}
</${tag}>`;
};
