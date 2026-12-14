/* S9 CONSOLE · data-display/meter.js · F.meter · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.meter = (label = '备考信号 / S-METER', value = S9.state.sValue) => {
  const v = clamp(value, 1, 11);
  const deg = -76 + (v - 1) * 9.6;
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const a = (-180 + i * 18) * Math.PI / 180;
    const x1 = 100 + Math.cos(a) * 82;
    const y1 = 96 + Math.sin(a) * 82;
    const x2 = 100 + Math.cos(a) * 90;
    const y2 = 96 + Math.sin(a) * 90;
    return `<line class="s9-meter-tick" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`;
  }).join('');
  return `
  <div class="s9-stack" style="gap: 8px; align-items: center">
    ${F.label(label)}
    <div class="s9-meter">
      <svg viewBox="0 0 200 112" aria-label="S 表读数">
        <path class="s9-meter-arc" d="M10 96 A 90 90 0 0 1 190 96"></path>
        <path class="s9-meter-pass" d="M171 47 A 90 90 0 0 1 181 66"></path>
        ${ticks}
        <text class="s9-meter-text" x="16" y="108">S1</text>
        <text class="s9-meter-text" x="92" y="12">S5</text>
        <text class="s9-meter-text" x="168" y="108" fill="var(--accent)">S9</text>
        <g class="s9-needle" style="transform:rotate(${deg}deg)">
          <line x1="100" y1="96" x2="100" y2="22" stroke="var(--fg)" stroke-width="1.5"></line>
          <circle cx="100" cy="96" r="4" fill="var(--fg)"></circle>
        </g>
      </svg>
      <div class="s9-row" style="justify-content: center; gap: 8px; align-items: baseline; margin-top: -4px">
        <span class="s9-num" style="font-size: 22px">S${Math.min(v, 9)}${v > 9 ? '+20' : ''}</span>
        ${F.label('PASS LINE S9')}
      </div>
    </div>
    <div class="s9-note">距合格线还差 <b class="s9-mono">${Math.max(0, 9 - v)}</b> 格 · 指针阻尼摆动 320ms</div>
  </div>`;
};
