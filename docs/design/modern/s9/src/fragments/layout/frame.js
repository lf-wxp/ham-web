/* S9 CONSOLE · layout/frame.js · F.frame · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 页面内的电台前面板 header：台标（呼号 + 电码）/ 六个一级入口（页底调谐刻度）/ S 表与 VFO 读数屏幕 / ⌘K / 搜索 / 设置。
   它属于页面本身，与设计板外壳的固定 header 是两层：外壳选板，页面 header 是站点导航。
   右侧 S 表（S9）与 VFO 读数是纯展示的无线电面板元素（aria-hidden），不承载业务读数；
   一级入口各对应一条示意波段，换页时 VFO 跟着「调谐」到该段，未命中一级入口的板回落到 20m USB。 */
F.frame = () => {
  // 旧板传入的「工具」等是展示分组，不等于导航归属。全板打印也要取正在绘制的那一页。
  const page = S9.printPage || S9.pages.find(p => p.id === S9.state.board);
  const { items, current } = window.HAM_DESIGN_NAV;
  const { active, freq, band, mode } = current(page.route);
  return `
  <div class="s9-frame">
    <span class="s9-frame-progress" aria-hidden="true"></span>
    <button class="s9-frame-brand" data-act="go" data-board="home" aria-label="RX·9 / HAM 返回首页">
      ${F.brand()}
      <span class="s9-frame-brand-text">
        <span class="s9-frame-brand-name">RX·9 / HAM</span>
        <span class="s9-frame-brand-cw" aria-hidden="true">-.-. --.- · CQ</span>
      </span>
    </button>
    <div class="s9-frame-nav" role="navigation" aria-label="站点主导航">
      ${items.map(({ label, path }) => `<button data-act="go" data-board="${routeBoardId(path)}" data-on="${label === active ? '1' : '0'}"${label === active ? ' aria-current="page"' : ''}>${label}</button>`).join('')}
      ${S9.printPage || S9.state.mobile ? '' : F.frameMore(!active)}
    </div>
    <div class="s9-frame-rx" aria-hidden="true">
      <span class="s9-frame-sig">
        <span class="s9-frame-meter">${'<i></i>'.repeat(9)}</span>
        <span class="s9-frame-sig-tag">S9</span>
      </span>
      <span class="s9-frame-vfo">
        <i class="s9-frame-vfo-lamp"></i>
        <span class="s9-frame-vfo-band">${band}</span>
        <span class="s9-frame-vfo-freq">${freq}<small>.000</small></span>
        <span class="s9-frame-vfo-mode">${mode}</span>
      </span>
    </div>
    <div class="s9-frame-tools">
      <button class="s9-key" data-act="palette" aria-label="打开 ⌘K 调谐台，跳转任意路由" aria-keyshortcuts="Meta+K Control+K">⌘K</button>
      <button class="s9-frame-search" data-act="global-search" aria-label="打开全站搜索：术语 / 题库 / 法规 / 页面" aria-keyshortcuts="/" title="全站搜索（/ 键）">${F.icon('search')}</button>
      <button class="s9-frame-gear" data-act="drawer" aria-label="打开设置抽屉"><svg class="s9-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19"></path></svg></button>
    </div>
  </div>`;
};
