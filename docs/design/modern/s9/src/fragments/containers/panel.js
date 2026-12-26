/* S9 CONSOLE · containers/panel.js · F.panel · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 页面里的「面板」只有这一套壳：类名、面板头、面板体与可选属性都经这里，
   页面不再手写 <div class="s9-panel …"><F.panelHead>…<div class="s9-panel-body">。
   className 只追加页面专属外观；head 允许页面复用已算好的 F.panelHead(...) 结果。
   正文统一走共享的 .s9-panel-body（四边 14px）；
   flush 与 rawBody 旧名只是语义标记，正文同样四边 14px，
   全宽背景文本条由 page-specific.css 末尾归一化规则负外边距贴到面板内沿。 */
F.panel = (title, meta, body, opt = {}) => {
  const cls = ['s9-panel'];
  if (opt.className) cls.push(opt.className);
  if (opt.inset) cls.push('s9-panel--inset');
  if (opt.hasPop) cls.push('s9-has-pop');
  const attrs = [
    opt.id ? `id="${opt.id}"` : '',
    opt.attrs || '',
  ].filter(Boolean).join(' ');
  const flush = !!(opt.flush || opt.rawBody);
  const bodyCls = ['s9-panel-body'];
  if (flush) bodyCls.push('s9-panel-body--flush');
  else if (opt.bodyClassName === undefined) bodyCls.push('s9-stack');
  if (opt.bodyClassName) bodyCls.push(opt.bodyClassName);
  const head = opt.head !== undefined
    ? opt.head
    : ((title || meta) ? F.panelHead(title, meta, opt.headOpt) : '');
  const inner = `<div class="${bodyCls.join(' ')}"${opt.bodyAttrs ? ` ${opt.bodyAttrs}` : ''}>${body}</div>`;
  const tag = ['div', 'section', 'article', 'nav'].includes(opt.tag) ? opt.tag : 'div';
  return `<${tag} class="${cls.join(' ')}"${attrs ? ` ${attrs}` : ''}>${head}${inner}</${tag}>`;
};
