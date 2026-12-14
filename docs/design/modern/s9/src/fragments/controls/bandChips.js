/* S9 CONSOLE · controls/bandChips.js · F.bandChips · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.bandChips = (act = 'band') => `
  <div class="s9-row" style="gap: 6px">
    ${F.chips(['A', 'B', 'C', '全部'].map(b => ({ text: `BAND ${b}`, data: { band: b }, on: S9.state.band === b })), { act })}
  </div>`;
