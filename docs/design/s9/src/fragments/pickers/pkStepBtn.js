/* S9 CONSOLE · pickers/pkStepBtn.js · F.pkStepBtn · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.pkStepBtn = (d) => `<button data-act="pk-step" data-d="${d}" aria-label="${d < 0 ? '减少' : '增加'}">${d < 0 ? F.iconSvg('minus', { className: 's9-ico-inline' }) : F.iconSvg('plus', { className: 's9-ico-inline' })}</button>`;
