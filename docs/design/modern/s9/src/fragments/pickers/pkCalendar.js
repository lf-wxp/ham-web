/* S9 CONSOLE · pickers/pkCalendar.js · F.pkCalendar · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkCalendar = () => `<div class="s9-pk-cal-wrap" data-view="${S9.state.pkView}">${F.pkCalBar()}${S9.state.pkView === 'years' ? F.pkYearGrid() : F.pkCalGrid()}</div>`;
/* 时与分各包一层独立滚动容器，滚动一列不会带动另一列 */
