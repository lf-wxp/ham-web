/* S9 CONSOLE · layout/mobileDock.js · F.mobileDock · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.mobileDock = () => {
  // 当前板不在 dock 五项里时不标任何当前项，避免误把「更多」标成当前页
  const active = DOCK_ITEMS.findIndex(x => x[1] === S9.state.board);
  return `<div class="s9-mobile-dock" data-mobile-dock="1" role="navigation" aria-label="底部导航">
    ${DOCK_ITEMS.map(([name, board, d], i) => `<button class="s9-mobile-dock-item" data-act="dock-nav" data-board="${board}" data-name="${name}" data-on="${i === active ? 1 : 0}" aria-label="${name}"${board === 'palette' ? ' aria-haspopup="dialog" aria-expanded="false"' : ''}${i === active ? ' aria-current="page"' : ''}>${dockIcon(d)}<span>${name}</span></button>`).join('')}
  </div>`;
};
/* 静态展示板里的手机框共用同一套 dock 图标 */
