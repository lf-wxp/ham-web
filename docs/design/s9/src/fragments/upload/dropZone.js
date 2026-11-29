/* S9 CONSOLE · upload/dropZone.js · F.dropZone · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.dropZone = (opt = {}) => `<div class="s9-drop" data-act="${opt.act || 'kit-drop'}" data-state="${opt.state || 'idle'}" role="button" tabindex="0" aria-label="${opt.ariaLabel || '选择或拖入文件'}">
  <div class="s9-drop-mark">${F.iconSvg('arrowUp', { className: 's9-ico-inline' })}</div>
  <div style="font-size: 13px">${opt.text || ''}</div>
  <div class="s9-note" style="margin-top: 6px">${opt.note || ''}</div>
</div>`;
