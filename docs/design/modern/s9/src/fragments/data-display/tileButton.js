/* S9 CONSOLE · data-display/tileButton.js · F.tileButton · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.tileButton = (content, opt = {}) => `<button class="s9-ds-tile" ${opt.attrs || ''}>${content}</button>`;
/* heads 可传 { text, attrs }；排序表头 / 行选中 / 主键键控数据都由 opt 注入，页面板不手写 th、tr */
