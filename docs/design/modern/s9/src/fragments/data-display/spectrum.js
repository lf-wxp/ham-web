/* S9 CONSOLE · data-display/spectrum.js · F.spectrum · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.spectrum = (opt = {}) => {
  const codes = ['REG', 'FRQ', 'OPS', 'TRM', 'MOD', 'EQP', 'ANT', 'PRP', 'BAS', 'SAF'];
  const base = {
    A: [42, 68, 55, 80, 61, 34, 72, 48, 58, 44],
    B: [55, 47, 73, 38, 84, 60, 44, 66, 51, 39],
    C: [70, 58, 40, 66, 52, 78, 36, 62, 47, 55],
  }[S9.state.band] || [50, 60, 45, 70, 55, 40, 75, 58, 49, 46];
  const lock = opt.lock === undefined ? 3 : opt.lock;
  return `
  <div>
    <div class="s9-spectrum">
      ${base.map((v, i) => {
        const lift = S9.state.locked && i === lock ? 12 : 0;
        const h = clamp(v + lift + Math.round((S9.state.freq - 14.2) * 1.4), 8, 96);
        return `<div class="s9-sp-col" data-locked="${i === lock ? '1' : '0'}" data-hit="${S9.state.scanning && i <= lock ? '1' : '0'}">
          <div class="s9-sp-bar" data-sp="${i}" style="height:${h}%"></div>
          <span class="s9-sp-label">${codes[i]}</span>
        </div>`;
      }).join('')}
    </div>
    <div class="s9-base-line" style="margin-top: 4px"></div>
    <div class="s9-row" style="justify-content: space-between; margin-top: 6px">
      ${F.label('1.8 MHz')}<span class="s9-label" style="color: var(--accent-ink)">10 分类 / dB · S9 合格线</span>${F.label('28 MHz')}
    </div>
  </div>`;
};
