F.panelHead = (title, meta = '', opt = {}) => `
  <div class="s9-panel-head${opt.headClass ? ` ${opt.headClass}` : ''}">
    <span class="s9-panel-title"${opt.id ? ` id="${escText(opt.id)}"` : ''}>${title}</span>
    <span class="s9-panel-meta s9-label${opt.metaClass ? ` ${opt.metaClass}` : ''}"${opt.metaAttrs ? ` ${opt.metaAttrs}` : ''}>${meta}</span>${opt.extra || ''}
  </div>`;