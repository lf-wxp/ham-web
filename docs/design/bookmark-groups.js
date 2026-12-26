/* 两板共用演示数据的筛选规则。分组变化不应让尚未「加载更多」的卡片提前出现。 */
window.HAM_BOOKMARK_GROUPS = (() => {
  const filters = '[data-act="bm-filter"]';

  function render(board) {
    const group = board.querySelector(`${filters}[aria-pressed="true"]`)?.dataset.g ?? 'all';
    const rows = [...board.querySelectorAll('[data-bm-row]')];
    for (const row of rows) {
      const pending = row.dataset.extra === '1' && row.dataset.loaded !== '1';
      row.hidden = pending || (group !== 'all' && row.dataset.g !== group);
    }
    const count = board.querySelector('#bm-count');
    if (count) count.textContent = `${rows.filter(row => !row.hidden).length} / ${rows.length} 条示例`;
  }

  function activate(button, setOn, toast) {
    const board = button.closest('#board');
    if (!board) return;
    const remove = button.dataset.act === 'bm-del-group';
    if (remove) {
      const pair = button.closest('.s9-chip-pair');
      const filter = pair?.querySelector(filters);
      if (!filter) return;
      const group = filter.dataset.g;
      for (const row of board.querySelectorAll('[data-bm-row]')) {
        if (row.dataset.g === group) row.dataset.g = 'none';
      }
      button = filter.getAttribute('aria-pressed') === 'true'
        ? board.querySelector(`${filters}[data-g="all"]`)
        : board.querySelector(`${filters}[aria-pressed="true"]`);
      pair.remove();
      toast(`分组「${group}」已删除 · 成员回到未分组（演示）`);
    }
    for (const item of board.querySelectorAll(filters)) setOn(item, item === button);
    render(board);
    if (remove) button?.focus({ preventScroll: true });
  }

  return { render, activate };
})();
