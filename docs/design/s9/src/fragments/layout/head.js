/* S9 CONSOLE · layout/head.js · F.head · 模块归属见 docs/design/s9-console-design-structure.md 附录 A */
F.head = (p) => `
  <div class="s9-board-head">
    <span class="s9-board-no">${pad(S9.pages.indexOf(p) + 1)} / ${pad(S9.pages.length)}</span>
    <h1 class="s9-board-title">${p.title}</h1>
    <span class="s9-board-note">${p.note}</span>
    ${p.route.startsWith('/') && !p.id.startsWith('pg_')
      ? F.note('手绘板内的具体读数均为示意样本 · 非业务读数；实际取值以 S9.routeDataContract 的数据源与空态策略为准。')
      : ''}
    <div class="s9-board-meta">
      ${F.chip(S9.state.mobile ? F.iconSvg('close', { className: 's9-ico-inline' }) + '退出移动端' : F.iconSvg('mobile', { className: 's9-ico-inline' }) + '移动端预览', { sm: true, act: 'mobile-view', on: !!S9.state.mobile })}
      ${F.chip('⌘K 全站路由', { sm: true, act: 'palette', extra: 'title="打开 ⌘K 调谐台，搜索并跳转任意路由"' })}
      <span class="s9-tag s9-tag--accent">${p.route}</span>
      <span class="s9-tag s9-tag--blue">SIG · ${p.sig}</span>
    </div>
  </div>`;
