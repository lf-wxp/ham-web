/* S9 CONSOLE · layout/frameMoreGroup.js · F.frameMoreGroup · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.frameMoreGroup = (key, count, body) => {
  const meta = MORE_GROUP_MAP[key];
  return `<div class="s9-frame-more-group" role="group" aria-label="${escText(meta.label)}" data-group="${key}">
    <div class="s9-frame-more-group-title"><span>${escText(meta.section)} / ${escText(meta.label)}</span><span class="s9-frame-more-group-count">${pad(count)}</span></div>
    ${body}
  </div>`;
};
