/* 两套设计板共用路由归属和示意波段，样式与导航动作仍由各板负责。
   路由口径与 ham_web_core::interaction::nav_band 一致，不依赖页面传入的展示分组。 */
(() => {
  const under = (...roots) => path => roots.some(root => path === root || path.startsWith(`${root}-`));
  const items = [
    { label: '首页', path: '/', freq: '7.040', band: '40m', mode: 'CW',
      matches: path => path === '/' },
    { label: '练题', path: '/practice', freq: '14.200', band: '20m', mode: 'USB',
      matches: under('/practice', '/browse', '/daily-challenge', '/flashcards', '/listen', '/map', '/battle', '/bestiary') },
    { label: '模拟考', path: '/exam', freq: '21.150', band: '15m', mode: 'USB',
      matches: path => path.startsWith('/exam') },
    { label: '复习', path: '/cards', freq: '10.120', band: '30m', mode: 'CW',
      matches: under('/cards', '/mistakes', '/mistake-topics', '/bookmarks') },
    { label: '数据', path: '/progress', freq: '28.074', band: '10m', mode: 'FT8',
      matches: under('/progress', '/dashboard', '/stats', '/weekly', '/achievements') },
    { label: '工具', path: '/tools', freq: '144.800', band: '2m', mode: 'FM',
      matches: path => path === '/tools' || path.startsWith('/tools/') },
  ];
  const fallback = items.find(item => item.path === '/practice');
  window.HAM_DESIGN_NAV = {
    items,
    current(route) {
      const path = route.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
      const item = items.find(entry => entry.matches(path));
      // 未命中时沿用练题的读数，但当前项只能是「更多」。
      const { freq, band, mode } = item || fallback;
      return { active: item?.label, freq, band, mode };
    },
  };
})();
