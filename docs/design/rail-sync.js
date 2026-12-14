/* 设计板左侧目录跨版位置同步（S9 CONSOLE / PIXEL PRESS 共用）
   契约见 docs/design/board-shell.md §4：查询串 `rail=<编码标题>|<偏移>[|<序号>]`。
   - 标题：目录里「当前顶部首条目」的可见标题，经 encodeURIComponent（所以字段里不会出现 `|`）；
   - 偏移：该条目顶边相对目录容器顶边的像素；
   - 序号：同名条目里的第几个（0 起，缺省 0）。目录里标题理论上唯一，但清单增长后撞名时靠它消歧。
   两板各自只提供「怎么取条目 / 标题 / 展开所在分组」，编码、定位与「用户一动就放弃恢复」都在这里。 */
window.HAM_DESIGN_RAIL = (() => {
  const normalize = (text) => String(text || '').replace(/\s+/g, ' ').trim();

  /* opts: { container, items: () => Element[], titleOf: (el) => string } */
  const capture = ({ container, items, titleOf }) => {
    if (!container) return '';
    const box = container.getBoundingClientRect();
    const all = items();
    for (const item of all) {
      const rect = item.getBoundingClientRect();
      if (rect.height > 0 && rect.top >= box.top - 2) {
        const title = normalize(titleOf(item));
        const nth = all.filter((other) => normalize(titleOf(other)) === title).indexOf(item);
        const base = `${encodeURIComponent(title)}|${Math.round(rect.top - box.top)}`;
        return nth > 0 ? `${base}|${nth}` : base;
      }
    }
    return '';
  };

  /* opts 同 capture，另有 value 与可选的 reveal(el)：目标所在分组被折叠时先展开，否则量不到位置。 */
  const restore = ({ container, items, titleOf, value, reveal }) => {
    if (!container || !value) return;
    const parts = String(value).split('|');
    if (parts.length < 2) return;
    let wanted = '';
    try {
      wanted = normalize(decodeURIComponent(parts[0]));
    } catch (_) {
      return;
    }
    const offset = Number.isFinite(Number(parts[1])) ? Number(parts[1]) : 0;
    const nth = Number.isInteger(Number(parts[2])) && Number(parts[2]) > 0 ? Number(parts[2]) : 0;
    const matches = items().filter((el) => normalize(titleOf(el)) === wanted);
    const item = matches[nth] || matches[0];
    if (!item) {
      container.scrollTop = 0;
      return;
    }
    if (reveal) reveal(item);
    const box = container.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    // 条目仍被筛选 / 折叠藏着（高度为 0）时位置没有意义，宁可回到顶部。
    if (rect.height <= 0) {
      container.scrollTop = 0;
      return;
    }
    container.scrollTop = Math.max(0, container.scrollTop + rect.top - box.top - offset);
  };

  /* 首帧和字体就绪后各恢复一次；用户在目录上滚轮 / 触摸 / 键盘 / 按下指针（含拖滚动条、点条目）就放弃，
     不能让后到的字体回调把用户刚点的位置拉回去。 */
  const restoreWhenSettled = (container, apply) => {
    let cancelled = false;
    const cancel = () => { cancelled = true; };
    if (container) {
      ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((type) => {
        container.addEventListener(type, cancel, { once: true, passive: true });
      });
    }
    const run = () => { if (!cancelled) apply(); };
    requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(run)).catch(() => {});
    }
  };

  return { capture, restore, restoreWhenSettled };
})();
