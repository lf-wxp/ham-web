/* S9 CONSOLE · shell/brand.js · F.brand · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 站标：天线塔（蓝色桁架）+ 塔顶信标与双侧电波（橙色）。
   28 网格在 22px 顶栏 / 页脚里仍能读出「正在发射的电台」。 */
F.brand = () => `
  <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <circle cx="14" cy="8" r="2.2" fill="var(--accent)"></circle>
    <path d="M8.9 4.8C6.5 6.4 6.5 9.6 8.9 11.2M5.7 2.6C2 4.9 2 11.1 5.7 13.4M19.1 4.8c2.4 1.6 2.4 4.8 0 6.4M22.3 2.6c3.7 2.3 3.7 8.5 0 10.8" stroke="var(--accent)" stroke-width="1.35" stroke-linecap="round"></path>
    <path d="M14 10.4L9.7 23.7h8.6L14 10.4Z" stroke="var(--blue)" stroke-width="1.35" stroke-linejoin="round"></path>
    <path d="M11.8 17.2h4.4M10.9 20.3h6.2" stroke="var(--blue)" stroke-width="1.1" stroke-linecap="round"></path>
  </svg>`;
