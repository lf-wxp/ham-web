/* S9 CONSOLE · layout/frameMoreTrigger.js · F.frameMoreTrigger · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.frameMoreTrigger = () => {
  const here = !PRIMARY_BOARDS.has(S9.state.board);
  return `<button class="s9-pk-trigger s9-frame-more-trigger" type="button"
    data-act="pk-toggle" data-target="frame-more-panel" data-on="${here ? 1 : 0}"
    aria-haspopup="true" aria-expanded="false" aria-controls="frame-more-panel"
    title="全站路由 · ${S9.ROUTES.length} 条"${here ? ' aria-current="true"' : ''}>
      <span class="s9-pk-trigger-main">更多</span>${F.icon('chevron', { chevron: true })}
    </button>`;
};
