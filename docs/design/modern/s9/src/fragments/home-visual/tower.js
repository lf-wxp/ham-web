/* S9 CONSOLE · home-visual/tower.js · F.tower · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 窄屏预览板的简笔发射塔：首屏主视觉已改为 `F.propLab`（传播模拟），这里只保留移动端预览
   用的 320×200 简笔塔；环波走与首屏相同的 `s9-ring-out`，不再另画一套场景。 */
F.tower = () => `
  <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <g fill="none" stroke="var(--blue)" stroke-width="1.5">
      <circle class="s9-home-ring s9-home-ring--1" cx="160" cy="96" r="30"></circle>
      <circle class="s9-home-ring s9-home-ring--2" cx="160" cy="96" r="58"></circle>
      <circle class="s9-home-ring s9-home-ring--3" cx="160" cy="96" r="86"></circle>
    </g>
    <g fill="none" stroke="var(--accent)" stroke-width="1" opacity=".8">
      <path d="M124 96a36 36 0 0 1 72 0"></path>
      <path d="M102 96a58 58 0 0 1 116 0"></path>
    </g>
    <g class="s9-tower-glow" stroke="var(--blue)" stroke-width="1" fill="none">
      <path d="M160 176 L160 54 M138 176 L160 54 L182 176 M146 150 L174 150 M151 124 L169 124 M155 98 L165 98"></path>
    </g>
    <circle class="s9-tower-beacon" cx="160" cy="52" r="3" fill="var(--accent)"></circle>
    <path d="M0 176 H320" stroke="var(--accent)" stroke-width="1"></path>
    <g font-family="var(--font-mono)" font-size="9" fill="var(--muted)">
      <text x="6" y="192">144</text><text x="146" y="192">430</text><text x="272" y="192">1200 MHz</text>
    </g>
  </svg>`;
