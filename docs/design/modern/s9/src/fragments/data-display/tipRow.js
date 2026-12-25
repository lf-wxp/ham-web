/* S9 CONSOLE · data-display/tipRow.js · F.tipRow · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.tipRow = (prefix, item) => `<li class="s9-${prefix}-op">
  <span class="s9-${prefix}-op-no s9-mono">${escText(item.no)}</span>
  <span class="s9-${prefix}-op-tag">${escText(item.tag)}</span>
  <p>${escText(item.text)}</p>
</li>`;
