/* S9 CONSOLE · pickers/pkNavBtn.js · F.pkNavBtn · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkNavBtn = (icon, act, label, opt = {}) => `<button class="s9-pk-nav" data-act="${act}"${opt.data ? ` ${dataAttrs(opt.data)}` : ''} aria-label="${label}">${F.iconSvg(icon)}</button>`;
/* 日历头部：左右箭头翻月 / 翻十年，中间按钮在「日期视图 ↔ 年份视图」间切换 */
