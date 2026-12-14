/* S9 CONSOLE · pickers/pkYearGrid.js · F.pkYearGrid · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkYearGrid = () => `<div class="s9-pk-years" role="listbox" aria-label="年份">${Array.from({ length: 12 }, (_, i) => {
  const y = S9.state.pkDecade + i;
  return F.pkYearCell(y, { on: y === S9.state.pkYear });
}).join('')}</div>`;
