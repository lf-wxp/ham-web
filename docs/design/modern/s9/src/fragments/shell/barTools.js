/* S9 CONSOLE · shell/barTools.js · F.barTools · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.barTools = () => `
  ${F.toolButton(F.iconSvg('scan', { className: 's9-ico-inline' }) + 'SCAN', { act: 'scan', title: '信号搜索 SCAN' })}
  ${F.toolButton(F.iconSvg('grid', { className: 's9-ico-inline' }) + 'GRID', { act: 'grid', on: false, title: '24px 工程网格与尺寸标注' })}
  ${F.toolButton(F.iconSvg('reduce', { className: 's9-ico-inline' }) + 'REDUCE', { act: 'reduce', on: false, title: '动效降级：1ms 静态终态' })}
  ${F.toolButton('⌘K 调谐台', { act: 'palette' })}
  ${F.toolButton('设置 ' + F.iconSvg('gear', { className: 's9-ico-inline' }), { act: 'drawer' })}
  ${F.toolButton('输出设计图 ' + F.iconSvg('external', { className: 's9-ico-inline' }), { act: 'print' })}
  <label class="s9-sr-only" for="scheme-top">配色方案</label>
  <select id="scheme-top" class="s9-tool s9-scheme-select" title="配色方案">${S9.SCHEMES.map(([id, label]) => `<option value="${id}"${id === S9.state.scheme ? ' selected' : ''}>${label}</option>`).join('')}</select>
  ${F.toolButton(F.iconSvg('mobile', { className: 's9-ico-inline' }) + '<span data-vp-label>VIEWPORT</span>', { act: 'mobile-view', on: false, title: '进入视口预览，可自由调节宽度（快捷键 M）' })}
  ${F.toolButton('DARK', { act: 'theme', title: '切换深色 / 浅色' })}
  <div class="s9-skin" role="group" aria-label="设计版">
    ${F.toolButton('S9', { act: 'skin-modern', on: true, title: 'S9 CONSOLE 设计板' })}
    ${F.toolButton('PIXEL', { act: 'skin-pixel', title: '切到 PIXEL PRESS 设计板（保持当前页 / 主题 / 视口）' })}
  </div>`;
