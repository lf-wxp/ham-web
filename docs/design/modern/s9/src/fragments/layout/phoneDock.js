/* S9 CONSOLE · layout/phoneDock.js · F.phoneDock · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.phoneDock = () => `<div class="s9-phone-dock s9-phone-dock--nav">
  ${DOCK_ITEMS.map(([name, board, d], i) => `<button class="s9-phone-dock-item" data-act="${board === 'palette' ? 'palette' : 'go'}"${board === 'palette' ? '' : ` data-board="${board}"`} data-on="${i === 0 ? 1 : 0}" aria-label="${name}">${dockIcon(d)}${name}</button>`).join('')}
</div>`;
