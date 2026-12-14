/* S9 CONSOLE · controls/switch.js · F.switch · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.switch = (act, on, left = 'OFF', right = 'ON') => `
  <div class="s9-row" style="gap: 8px; flex-wrap: nowrap">
    <span class="s9-label">${left}</span>
    ${F.switchButton({ act, on, ariaLabel: `${left} / ${right}` })}
    <span class="s9-label">${right}</span>
  </div>`;
