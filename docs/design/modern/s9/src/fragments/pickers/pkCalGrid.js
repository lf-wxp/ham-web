/* S9 CONSOLE · pickers/pkCalGrid.js · F.pkCalGrid · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkCalGrid = () => {
  const { pkYear: y, pkMonth: m, pkDay: d } = S9.state;
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const prevDays = new Date(y, m, 0).getDate();
  const cells = Array.from({ length: 42 }, (_, i) => {
    const n = i - first;
    const out = n < 0 || n >= days;
    const day = n < 0 ? prevDays + n + 1 : n >= days ? n - days + 1 : n + 1;
    let cy = y;
    let cm = m;
    if (n < 0) { cm -= 1; if (cm < 0) { cm = 11; cy -= 1; } }
    else if (n >= days) { cm += 1; if (cm > 11) { cm = 0; cy += 1; } }
    return F.pkCell(day, { y: cy, m: cm, out, on: !out && day === d });
  }).join('');
  return `<div class="s9-pk-cal" role="group" aria-label="日期">${['日', '一', '二', '三', '四', '五', '六'].map(x => `<span class="s9-pk-cal-head">${x}</span>`).join('')}${cells}</div>`;
};
