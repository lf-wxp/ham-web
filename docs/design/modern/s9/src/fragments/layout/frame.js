/* S9 CONSOLE · layout/frame.js · F.frame · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 页面内的站点 header：品牌 / 六个一级入口 / ⌘K / 搜索 / 设置。它属于页面本身，
   与设计板外壳的固定 header 是两层：外壳选板，页面 header 是站点导航。 */
F.frame = (active = '首页') => `
  <div class="s9-frame">
    <button class="s9-frame-brand" data-act="go" data-board="home" aria-label="RX·9 / HAM 返回首页">${F.brand()}<span>RX·9 / HAM</span></button>
    <div class="s9-frame-nav" role="navigation" aria-label="站点主导航">
      ${NAV_ITEMS.map(([x, board]) => `<button data-act="go" data-board="${board}" data-on="${x === active ? '1' : '0'}"${x === active ? ' aria-current="page"' : ''}>${x}</button>`).join('')}
      ${S9.printMode || S9.state.mobile ? '' : F.frameMore()}
    </div>
    <div class="s9-frame-tools">
      <button class="s9-key" data-act="palette" aria-label="打开 ⌘K 调谐台，跳转任意路由" aria-keyshortcuts="Meta+K Control+K">⌘K</button>
      <button class="s9-frame-search" data-act="global-search" aria-label="打开全站搜索：术语 / 题库 / 法规 / 页面" aria-keyshortcuts="/" title="全站搜索（/ 键）">${F.icon('search')}</button>
      <button class="s9-frame-gear" data-act="drawer" aria-label="打开设置抽屉"><svg class="s9-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19"></path></svg></button>
    </div>
  </div>`;
