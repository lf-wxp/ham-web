/* S9 CONSOLE · containers/badge.js · F.badge · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.badge = (text, tone = '') => `<span class="s9-ds-badge"${tone ? ` data-tone="${tone}"` : ''}>${text}</span>`;
