/* S9 CONSOLE · layout/panelHead.js · F.panelHead · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.panelHead = (title, meta = '') => `
  <div class="s9-panel-head">
    <span class="s9-panel-title">${title}</span>
    <span class="s9-panel-meta s9-label">${meta}</span>
  </div>`;
