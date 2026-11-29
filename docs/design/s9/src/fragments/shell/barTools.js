/* S9 CONSOLE · shell/barTools.js · F.barTools · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.barTools = () => `
  ${F.toolButton(F.iconSvg('scan', { className: 's9-ico-inline' }) + 'SCAN', { act: 'scan', title: '信号搜索 SCAN' })}
  ${F.toolButton(F.iconSvg('grid', { className: 's9-ico-inline' }) + 'GRID', { act: 'grid', on: false, title: '24px 工程网格与尺寸标注' })}
  ${F.toolButton(F.iconSvg('reduce', { className: 's9-ico-inline' }) + 'REDUCE', { act: 'reduce', on: false, title: '动效降级：1ms 静态终态' })}
  ${F.toolButton(F.iconSvg('mobile', { className: 's9-ico-inline' }) + 'MOBILE', { act: 'mobile-view', on: false, title: '把当前设计板切进 390px 手机视口（快捷键 M）' })}
  <div class="s9-row" style="gap: 6px; flex-wrap: nowrap">
    ${F.label('RX')}
    ${F.switchButton({ act: 'theme', on: false, ariaLabel: '切换深色 / 浅色' })}
    ${F.label('TX')}
  </div>
  ${F.toolButton('⌘K 调谐台', { act: 'palette' })}
  ${F.toolButton('设置 ' + F.iconSvg('gear', { className: 's9-ico-inline' }), { act: 'drawer' })}
  ${F.toolButton('输出设计图 ' + F.iconSvg('external', { className: 's9-ico-inline' }), { act: 'print' })}`;
