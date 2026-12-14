/* S9 CONSOLE · data-display/qsl.js · F.qsl · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.qsl = (call, date, earned, label) => `
  <div class="s9-qsl" data-earned="${earned ? '1' : '0'}">
    <div class="s9-qsl-mark"></div>
    <span class="s9-qsl-call">${call}</span>
    <span class="s9-label">${date} · ${label}</span>
  </div>`;
