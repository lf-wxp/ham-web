/* S9 CONSOLE · layout/frameMorePanel.js · F.frameMorePanel · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.frameMorePanel = () => {
  const page = S9.pages.find(p => p.id === S9.state.board) || { route: '' };
  const boardPaths = new Set([page.route]);
  // 首页由顶栏站标直达（与产品现代风目录同一口径），目录不再重复列出 `/`；
  // `S9.ROUTES` 本身保留完整快照，用于路由对账与落板。
  const listed = S9.ROUTES.filter(r => r[0] !== '/');
  // 一条全局序号同时管键盘游标起点与 aria-activedescendant 的 id，全量清单里不重复
  const ordered = MORE_GROUPS.flatMap(([key]) => listed.filter(r => r[2] === key));
  const indexOf = new Map(ordered.map((r, i) => [r, i]));
  const activeIndex = Math.max(0, ordered.findIndex(r => boardPaths.has(r[0])));
  const groups = MORE_GROUPS.map(([key]) => {
    const rows = listed.filter(r => r[2] === key);
    if (!rows.length) return '';
    const body = rows.map(r => F.frameMoreItem(r, key, {
      index: indexOf.get(r), active: indexOf.get(r) === activeIndex, boardPaths,
    })).join('');
    return F.frameMoreGroup(key, rows.length, body);
  }).join('');
  return F.pkPanel('frame-more-panel', `
    <div class="s9-frame-more-head">
      <span class="s9-frame-more-title">全站能力 / ALL ROUTES</span>
      <span class="s9-frame-more-meta s9-label">${listed.length} 条路由 · ${MORE_GROUPS.length - 1} 个功能分组 + ${listed.filter(r => r[2] === 'direct').length} 条直链</span>
      ${F.input({ className: 's9-frame-more-search', type: 'search', placeholder: '按名称 / 路由过滤…', ariaLabel: '过滤全站路由', data: { moreSearch: 1 } })}
      <button class="s9-key" data-act="palette" aria-label="打开 ⌘K 调谐台，搜索全部路由" title="全站路由搜索">⌘K</button>
      <button class="s9-frame-more-close" data-act="frame-more-close" aria-label="关闭全站路由" title="关闭">${F.iconSvg('close', { className: 's9-ico-inline' })}</button>
    </div>
    <div class="s9-frame-more-body">
      <div class="s9-frame-more-grid" role="listbox" aria-label="全站路由">${groups}</div>
      <div class="s9-frame-more-empty" hidden>NO SIGNAL · 没有匹配的路由</div>
    </div>
    <div class="s9-frame-more-foot">
      ${F.note(`全部路由逐条列出（首页由站标直达），按功能分组；点条目跳到对应设计板，筛选框与全站搜索可跨组查找`)}
      ${F.btn('打开调谐台', { act: 'palette', variant: 'outline', small: true })}
    </div>`, {
    className: 's9-frame-more-panel',
    attrs: 'data-pk-kind="nav"',
  });
};
