/* S9 CONSOLE · containers/label.js · F.label · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.label = (text, opt = {}) => `<span class="s9-label"${opt.style ? ` style="${opt.style}"` : ''}${opt.attrs ? ` ${opt.attrs}` : ''}>${text}</span>`;

/* 版式容器与排版标签：结构和类名的唯一来源。新增页面优先取这些工厂，
   存量页面沿用同名排版类也等价（样式只在 CSS 定义一次），不再是第二套实现。 */
