/* S9 CONSOLE · home-visual/tower.js · F.tower · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.tower = (opt = {}) => {
  const u = `s9-art-${++towerSeq}`;
  if (opt.simple) return `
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
  return `
    <div class="s9-aurora" aria-hidden="true"></div>
    <svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="${u}-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--blue)" stop-opacity=".85"></stop>
          <stop offset="100%" stop-color="var(--violet)" stop-opacity=".1"></stop>
        </linearGradient>
        <linearGradient id="${u}-mast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--blue)" stop-opacity=".95"></stop>
          <stop offset="100%" stop-color="var(--blue)" stop-opacity=".25"></stop>
        </linearGradient>
        <linearGradient id="${u}-horizon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="var(--violet)" stop-opacity="0"></stop>
          <stop offset="50%" stop-color="var(--blue)" stop-opacity=".55"></stop>
          <stop offset="100%" stop-color="var(--violet)" stop-opacity="0"></stop>
        </linearGradient>
        <radialGradient id="${u}-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity=".55"></stop>
          <stop offset="42%" stop-color="var(--violet)" stop-opacity=".16"></stop>
          <stop offset="72%" stop-color="var(--violet)" stop-opacity="0"></stop>
          <stop offset="100%" stop-color="var(--violet)" stop-opacity="0"></stop>
        </radialGradient>
        <linearGradient id="${u}-axis" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--blue)" stop-opacity="0"></stop>
          <stop offset="22%" stop-color="var(--blue)" stop-opacity=".18"></stop>
          <stop offset="78%" stop-color="var(--blue)" stop-opacity=".18"></stop>
          <stop offset="100%" stop-color="var(--blue)" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <circle class="s9-hero-outer" cx="210" cy="170" r="150" fill="none" stroke="var(--blue)" stroke-opacity=".26" stroke-width="1"></circle>
      <line x1="210" y1="20" x2="210" y2="320" stroke="url(#${u}-axis)" stroke-width="1"></line>
      <circle cx="210" cy="170" r="99" fill="none" stroke="var(--blue)" stroke-opacity=".22" stroke-width="1" stroke-dasharray="4 6"></circle>
      <circle class="s9-hero-moon" cx="210" cy="96" r="132" fill="url(#${u}-moon)"></circle>
      <g fill="var(--fg)" opacity=".35">
        <circle cx="52" cy="58" r="1.6"></circle><circle cx="96" cy="34" r="1.1"></circle>
        <circle cx="352" cy="72" r="1.6"></circle><circle cx="392" cy="42" r="1.1"></circle>
        <circle cx="330" cy="26" r="1"></circle><circle cx="24" cy="130" r="1"></circle>
      </g>
      <g fill="none" stroke="url(#${u}-ring)" stroke-width="1.5">
        <circle class="s9-home-ring s9-home-ring--1" cx="210" cy="96" r="34"></circle>
        <circle class="s9-home-ring s9-home-ring--2" cx="210" cy="96" r="62"></circle>
        <circle class="s9-home-ring s9-home-ring--3" cx="210" cy="96" r="92"></circle>
      </g>
      <g class="s9-tower-glow" fill="none" stroke="url(#${u}-mast)" stroke-width="2">
        <path d="M196 300 L210 100 L224 300" stroke-linejoin="round"></path>
        <path d="M199 258h22M202 216h16M205 174h10M207.5 136h5" stroke-width="1.4"></path>
        <path d="M196 300 L150 316M224 300 L270 316" stroke-width="1.2" opacity=".5"></path>
      </g>
      <circle cx="210" cy="96" r="4.5" fill="var(--accent)"></circle>
      <circle cx="210" cy="96" r="9" fill="none" stroke="var(--accent)" stroke-opacity=".35"></circle>
      <g class="s9-sat" fill="none" stroke="var(--blue)" stroke-opacity=".45" stroke-width="1">
        <path d="M58 172 Q150 78 248 114" stroke-dasharray="3 7"></path>
      </g>
      <g transform="translate(132 116)">
        <g class="s9-sat">
          <rect x="-7" y="-6" width="14" height="12" rx="2" fill="var(--surface-3)" stroke="var(--blue)" stroke-width="1.2"></rect>
          <rect x="-26" y="-4" width="16" height="8" rx="1" fill="var(--blue)" fill-opacity=".35" stroke="var(--blue)" stroke-width=".8"></rect>
          <rect x="10" y="-4" width="16" height="8" rx="1" fill="var(--blue)" fill-opacity=".35" stroke="var(--blue)" stroke-width=".8"></rect>
          <line x1="0" y1="-6" x2="0" y2="-16" stroke="var(--blue)" stroke-width="1.2"></line>
          <path d="M-2 8 L-14 40 M2 8 L14 40" stroke="var(--accent)" stroke-opacity=".35" stroke-dasharray="2 5" stroke-width="1"></path>
        </g>
      </g>
      <g fill="none" stroke="var(--violet)" stroke-width="1.1">
        <path class="s9-eme" d="M214 292 Q286 120 336 96" stroke-opacity=".55"></path>
        <path class="s9-eme s9-eme-back" d="M330 110 Q262 168 196 296" stroke-opacity=".3"></path>
      </g>
      <g class="s9-moon-disc">
        <circle cx="336" cy="96" r="17" fill="var(--surface-3)" fill-opacity=".92"></circle>
        <circle cx="331" cy="91" r="4" fill="var(--fg)" fill-opacity=".1"></circle>
        <circle cx="341" cy="101" r="2.6" fill="var(--fg)" fill-opacity=".08"></circle>
      </g>
      <path d="M0 300 L60 268 L108 286 L150 262 L210 292 L268 258 L322 288 L368 270 L420 300 Z" fill="var(--blue)" opacity=".1"></path>
      <path d="M0 300 L52 282 L96 296 L150 276 L210 298 L270 280 L330 296 L378 284 L420 300 Z" fill="var(--violet)" opacity=".12"></path>
      <path d="M8 300h404" stroke="url(#${u}-horizon)" stroke-width="1.2"></path>
      <g stroke="var(--blue)" stroke-opacity=".22" stroke-width="1">
        <path d="M120 300 L60 360M170 300 L130 360M210 300 L210 360M250 300 L290 360M300 300 L360 360"></path>
        <path d="M40 318h345M56 336h312" stroke-opacity=".12"></path>
      </g>
    </svg>`;
};
