/* S9 CONSOLE · data-display/workbenchChart.js · F.workbenchChart · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.workbenchChart = (kind = 'pattern', v = 14.2) => {
  const k = clamp((v - 14.2) * 1.2, -1, 1);
  if (kind === 'waterfall') {
    const cells = Array.from({ length: 7 * 14 }, (_, i) => {
      const lv = Math.abs((i * 7 + Math.round(k * 9) + 97) % 5);
      const colors = ['var(--surface-3)', 'var(--blue-flash)', 'var(--green-lv2)', 'var(--gold)', 'var(--accent)'];
      return `<rect x="${(i % 14) * 22 + 6}" y="${Math.floor(i / 14) * 20 + 8}" width="20" height="18" rx="2" fill="${colors[lv]}"></rect>`;
    }).join('');
    return `<svg class="s9-tool-chart" viewBox="0 0 320 160" aria-label="瀑布图">${cells}<text x="6" y="156" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">14.100 MHz · t →</text></svg>`;
  }
  if (kind === 'spectrum') {
    const bars = [30, 46, 38, 62, 55, 70, 48, 58, 42, 66, 52, 36];
    return `<svg class="s9-tool-chart" viewBox="0 0 320 160" aria-label="频谱图">
      <line x1="10" y1="132" x2="310" y2="132" stroke="var(--line)" stroke-width="1"></line>
      ${bars.map((h, i) => `<rect x="${i * 25 + 12}" y="${132 - h - Math.round(k * 6)}" width="16" height="${h + Math.round(k * 6)}" fill="${i === 5 ? 'var(--accent)' : 'var(--blue)'}" opacity=".8"></rect>`).join('')}
      <path d="M10 96 Q90 82 160 92 T310 88" fill="none" stroke="var(--green)" stroke-width="1"></path>
      <text x="10" y="152" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">MHz · dB</text>
    </svg>`;
  }
  if (kind === 'locus') {
    const cx = Math.round(120 + 52 * Math.cos(k * 2));
    const cy = Math.round(120 - 38 * Math.sin(k * 2));
    return `<svg class="s9-tool-chart" viewBox="0 0 240 240" aria-label="Smith 轨迹">
      <circle cx="120" cy="120" r="100" fill="none" stroke="var(--line-strong)" stroke-width="1"></circle>
      <line x1="20" y1="120" x2="220" y2="120" stroke="var(--line)" stroke-width="1"></line>
      <circle cx="170" cy="120" r="50" fill="none" stroke="var(--line)" stroke-width="1"></circle>
      <path d="M40 150 Q120 40 200 120" fill="none" stroke="var(--green)" stroke-width="1.5"></path>
      <circle cx="${cx}" cy="${cy}" r="5" fill="var(--accent)"></circle>
      <text x="16" y="232" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">S11 轨迹 · 1.8–30 MHz</text>
    </svg>`;
  }
  const lobe = Math.round(48 + k * 16);
  return `<svg class="s9-tool-chart" viewBox="0 0 280 240" aria-label="天线方向图">
    <g transform="translate(140, 120)">
      <circle r="90" fill="none" stroke="var(--line)" stroke-width="1"></circle>
      <circle r="60" fill="none" stroke="var(--line)" stroke-width="1"></circle>
      <circle r="30" fill="none" stroke="var(--line)" stroke-width="1"></circle>
      <line x1="-100" y1="0" x2="100" y2="0" stroke="var(--line)" stroke-width="1"></line>
      <line x1="0" y1="-100" x2="0" y2="100" stroke="var(--line)" stroke-width="1"></line>
      <path d="M0 0 C ${lobe} -28 ${lobe} -66 0 -88 C ${-lobe} -66 ${-lobe} -28 0 0 C ${lobe} 28 ${lobe} 66 0 88 C ${-lobe} 66 ${-lobe} 28 0 0 Z" fill="var(--blue-wash)" stroke="var(--blue)" stroke-width="1.5"></path>
    </g>
    <text x="10" y="232" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">3D 方向图 · 增益 ${(8.5 + k).toFixed(1)} dBi</text>
  </svg>`;
};
