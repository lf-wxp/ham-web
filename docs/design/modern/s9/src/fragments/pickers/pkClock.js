/* S9 CONSOLE · pickers/pkClock.js · F.pkClock · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkClock = () => `<div class="s9-pk-clock">
  ${[
    ['h', '时 / HH', 24, i => pad(i), i => i === S9.state.pkHour],
    ['m', '分 / MM', 12, i => pad(i * 5), i => i * 5 === S9.state.pkMinute],
  ].map(([part, label, n, fmt, isOn]) => `<div class="s9-pk-clock-col" data-part="${part}">
    ${F.label(label)}
    <div class="s9-pk-clock-scroll" data-part="${part}" role="listbox" aria-label="${part === 'h' ? '小时' : '分钟'}">
      ${Array.from({ length: n }, (_, i) => F.pkClockItem(fmt(i), { part, on: isOn(i) })).join('')}
    </div>
  </div>`).join('')}
</div>`;
