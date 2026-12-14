/* S9 CONSOLE · data-display/knob.js · F.knob · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.knob = (opt = {}) => {
  const pct = clamp((S9.state.freq - 1.8) / 26.2, 0, 1);
  const deg = -135 + pct * 270;
  const on = Math.round(pct * 23);
  const ticks = Array.from({ length: 24 }, (_, i) =>
    `<i style="transform:rotate(${i * 15 - 180}deg)" data-on="${i === on ? '1' : '0'}"></i>`).join('');
  return `
  <div class="s9-row" style="gap: 14px; flex-wrap: nowrap; align-items: center">
    <button class="s9-knob" data-knob="1" tabindex="0" role="slider" aria-label="调频旋钮" aria-valuemin="1.8" aria-valuemax="28" aria-valuenow="${S9.state.freq.toFixed(3)}">
      <span class="s9-knob-ticks">${ticks}</span>
      <span class="s9-knob-pointer" style="transform:rotate(${deg}deg)"></span>
      <span class="s9-knob-core"><span>RX</span></span>
    </button>
    <div class="s9-stack" style="gap: 4px">
      ${F.label('TUNE / 主调谐')}
      ${F.seven(S9.state.freq.toFixed(3), { small: true, valueAttrs: 'data-freq' })}
      <div class="s9-note">MHz · 拖动 / 滚轮 / ←→ 步进</div>
    </div>
  </div>${opt.caption ? `<div class="s9-note" style="margin-top:8px">${opt.caption}</div>` : ''}`;
};
