/* S9 CONSOLE · shell/toolButton.js · F.toolButton · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.toolButton = (text, opt = {}) => {
  const attrs = [
    opt.act ? `data-act="${opt.act}"` : '',
    opt.on !== undefined ? `data-on="${opt.on ? 1 : 0}"` : '',
    opt.title ? `title="${opt.title}"` : '',
    opt.ariaLabel ? `aria-label="${opt.ariaLabel}"` : '',
    opt.extra || '',
  ].filter(Boolean).join(' ');
  return `<button class="s9-tool" ${attrs}>${text}</button>`;
};
/* 顶栏工具区在脚本里一次性灌入，静态 HTML 里不再留手写按钮 */
