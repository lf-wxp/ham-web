/* S9 CONSOLE · data-display/slider.js · F.slider · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.slider = () => {
  const pct = clamp((S9.state.freq - 1.8) / 26.2, 0, 1) * 100;
  return `
  <div class="s9-slider" data-slider="1" data-locked="${S9.state.locked ? '1' : '0'}" role="slider" tabindex="0" aria-label="波段频率刻度滑块" aria-orientation="horizontal" aria-valuemin="1.8" aria-valuemax="28" aria-valuenow="${S9.state.freq.toFixed(3)}" aria-valuetext="${S9.state.freq.toFixed(3)} MHz${S9.state.locked ? ' · LOCK' : ''}">
    <div class="s9-slider-ticks">${['1.8', '3.5', '7', '14', '21', '28'].map(x => `<span>${x}</span>`).join('')}</div>
    <div class="s9-slider-rail"></div>
    <div class="s9-slider-fill" style="width:${pct}%"></div>
    <div class="s9-slider-bubble" style="left:${pct}%" data-bubble>${S9.state.freq.toFixed(3)} MHz${S9.state.locked ? ' · LOCK' : ''}</div>
    <div class="s9-slider-thumb" style="left:${pct}%"></div>
  </div>`;
};
