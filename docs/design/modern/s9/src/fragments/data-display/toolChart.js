/* S9 CONSOLE · data-display/toolChart.js · F.toolChart · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.toolChart = (kind = 'smith', v = 14.2) => {
  const k = clamp((v - 14.2) * 1.2, -1, 1);
  if (kind === 'profile') {
    const bump = Math.round(74 - k * 18);
    return `<svg class="s9-tool-chart" viewBox="0 0 320 150" aria-label="地形剖面图">
      <line x1="10" y1="132" x2="310" y2="132" stroke="var(--line)" stroke-width="1"></line>
      <line x1="10" y1="16" x2="10" y2="132" stroke="var(--line)" stroke-width="1"></line>
      <path d="M10 84 Q160 ${bump - 42} 310 80 L310 132 L10 132 Z" fill="var(--blue-wash)" stroke="none"></path>
      <path d="M10 112 L60 104 L110 ${bump} L160 ${bump + 8} L210 96 L260 106 L310 112 L310 132 L10 132 Z" fill="var(--surface-3)" stroke="var(--line-strong)" stroke-width="1"></path>
      <path d="M10 96 Q160 ${bump - 30} 310 92" fill="none" stroke="var(--blue)" stroke-width="1" stroke-dasharray="4 3"></path>
      <line x1="10" y1="108" x2="310" y2="96" stroke="var(--green)" stroke-width="1"></line>
      <circle cx="160" cy="${bump + 8}" r="4" fill="var(--red)"></circle>
      <text x="12" y="146" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">A 站 · 0 km</text>
      <text x="248" y="146" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">B 站 · 24 km</text>
      <text x="166" y="${bump - 34}" fill="var(--blue)" font-size="9" font-family="var(--font-mono)">60% 净空</text>
    </svg>`;
  }
  const dotX = Math.round(120 + 58 * Math.cos(k * 2.2));
  const dotY = Math.round(120 - 46 * Math.sin(k * 2.2));
  const circles = [[.5, 66.7, 153.3], [1, 50, 170], [2, 33.3, 186.7], [5, 16.7, 203.3]];
  return `<svg class="s9-tool-chart" viewBox="0 0 240 240" aria-label="史密斯圆图">
    <circle cx="120" cy="120" r="100" fill="none" stroke="var(--line-strong)" stroke-width="1"></circle>
    <line x1="20" y1="120" x2="220" y2="120" stroke="var(--line)" stroke-width="1"></line>
    ${circles.map(([, r, cx]) => `<circle cx="${cx}" cy="120" r="${r}" fill="none" stroke="var(--line)" stroke-width="1"></circle>`).join('')}
    <path d="M120 20 A100 100 0 0 1 220 120" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".5"></path>
    <path d="M120 220 A100 100 0 0 0 220 120" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".5"></path>
    <circle cx="${dotX}" cy="${dotY}" r="5" fill="var(--accent)"></circle>
    <circle cx="${dotX}" cy="${dotY}" r="10" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".5"></circle>
    <text x="16" y="232" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">Γ plane · Z₀ 50 Ω</text>
  </svg>`;
};
