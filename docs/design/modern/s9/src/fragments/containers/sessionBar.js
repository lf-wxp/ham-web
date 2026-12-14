/* S9 CONSOLE · containers/sessionBar.js · F.sessionBar · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 结果态会话条：图标 / 输入文件 / 尺寸或计数 / 状态 / 操作。
   页面只传 prefix 与字段，类名仍是 s9-<prefix>-session-*；各页的图标、字段与动作通过 slots 传入，
   结构、顺序与转义只在这里维护。 */
F.sessionBar = (opt = {}) => {
  const p = opt.prefix || 'session';
  const cls = opt.className || `s9-${p}-session`;
  const mark = opt.mark
    ? (opt.rawMark ? opt.mark : `<span class="s9-${p}-session-mark" aria-hidden="true">${opt.mark}</span>`)
    : '';
  const labelCls = opt.labelClass || `s9-${p}-session-label`;
  const label = opt.label
    ? `<span class="${labelCls}${opt.labelMono ? ' s9-mono' : ''}">${escText(opt.label)}</span>`
    : '';
  const name = opt.name === undefined
    ? ''
    : `<span class="s9-${p}-session-name s9-mono">${escText(opt.name)}</span>`;
  const meta = (opt.meta || []).map((m) => {
    if (typeof m === 'string') return `<span class="s9-${p}-session-chip">${escText(m)}</span>`;
    const kind = m.kind || 'chip';
    const metaCls = [`s9-${p}-session-${kind}`];
    if (m.mono) metaCls.push('s9-mono');
    if (m.className) metaCls.push(m.className);
    const tone = m.tone ? ` data-tone="${m.tone}"` : '';
    const attrs = m.attrs ? ` ${m.attrs}` : '';
    const inner = m.html !== undefined ? m.html : escText(m.text || '');
    return `<span class="${metaCls.join(' ')}"${tone}${attrs}>${inner}</span>`;
  }).join('');
  return `<div class="${cls}"${opt.attrs ? ` ${opt.attrs}` : ''}>
    ${mark}
    <div class="s9-${p}-session-file">${label}${name}</div>
    ${meta}
    ${opt.action || ''}
  </div>`;
};
