/* S9 CONSOLE · data-display/stat.js · F.stat · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.stat = (value, label, extra = '') => `
  <div class="s9-stat">
    <div class="s9-spread"><span class="s9-label">${label}</span><span class="s9-label">${extra}</span></div>
    <div class="s9-stat-value" data-count="${value}">${value}</div>
    <svg class="s9-stat-spark" viewBox="0 0 120 18" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 14 L12 11 L24 13 L36 7 L48 10 L60 5 L72 9 L84 4 L96 8 L108 3 L120 5" fill="none" stroke="var(--blue)" stroke-width="1" vector-effect="non-scaling-stroke"></path>
    </svg>
  </div>`;
