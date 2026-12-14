/* S9 CONSOLE · data-display/waterfall.js · F.waterfall · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.waterfall = (rows = 7, cols = 28, seed = 5) => `
  <div class="s9-waterfall">
    ${Array.from({ length: rows }, (_, r) => `<div class="s9-wf-row">${Array.from({ length: cols }, (_, c) => {
      const v = rnd(r * 31 + c, seed + S9.state.sValue);
      const lv = v > .93 ? 5 : v > .8 ? 4 : v > .62 ? 3 : v > .4 ? 2 : v > .22 ? 1 : 0;
      return `<i class="s9-wf-cell" data-lv="${lv}"></i>`;
    }).join('')}</div>`).join('')}
  </div>`;

/* 读数只用一层文字：叠 ghost 暗段会和亮字形成重影，暗段质感改由屏底与微光承担 */
