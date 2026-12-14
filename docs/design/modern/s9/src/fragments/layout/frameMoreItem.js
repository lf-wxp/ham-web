/* S9 CONSOLE · layout/frameMoreItem.js · F.frameMoreItem · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.frameMoreItem = (row, key, opt = {}) => {
  const [path, title] = row;
  const meta = MORE_GROUP_MAP[key];
  const on = opt.boardPaths.has(path);
  const name = `${title} ${path} ${meta.label} ${meta.section}`;
  return `<button id="more-opt-${opt.index}" class="s9-frame-more-route" role="option"
    data-act="go" data-board="${routeBoard(path)}" data-name="${escText(name)}"
    data-on="${on ? 1 : 0}" data-active="${opt.active ? 1 : 0}"
    aria-label="${escText(title)} · ${escText(path)}" aria-selected="${on}"${on ? ' aria-current="page"' : ''}>
      <span class="s9-frame-more-path">${escText(path)}</span><span class="s9-frame-more-name">${escText(title)}</span>${on ? '<span class="s9-frame-more-flag">当前</span>' : ''}
    </button>`;
};
