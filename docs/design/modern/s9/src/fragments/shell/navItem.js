/* S9 CONSOLE · shell/navItem.js · F.navItem · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.navItem = (num, title, opt = {}) => `<button class="s9-nav-item" data-act="go" data-board="${opt.board}" data-on="${opt.on ? 1 : 0}"${opt.on ? ' aria-current="page"' : ''}>
        <span class="s9-nav-num">${num}</span><span class="s9-nav-title">${title}</span>
      </button>`;
