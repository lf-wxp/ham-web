/* S9 CONSOLE · controls/pager.js · F.pager · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pager = (cur = 1, total = 4, act = 'kit-page', opt = {}) => `<div class="s9-pager">
  ${F.pagerBtn('‹', { disabled: !!opt.prevDisabled })}
  ${Array.from({ length: total }, (_, i) => F.pagerBtn(String(i + 1), { act, on: i + 1 === cur })).join('')}
  ${F.pagerBtn('›', { disabled: !!opt.nextDisabled })}
</div>`;
