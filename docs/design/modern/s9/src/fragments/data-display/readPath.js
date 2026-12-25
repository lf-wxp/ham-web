/* S9 CONSOLE · data-display/readPath.js · F.readPath · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 编号由页面给出：章节顺序与判断四问共用读法带，后者不是章节链接。 */
F.readPath = (prefix, steps, label = '本页读法顺序') => `<div class="s9-${prefix}-readpath" role="list" aria-label="${escText(label)}">
        <span class="s9-${prefix}-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        ${steps.map(([no, text, tone]) => `<span role="listitem" data-tone="${escText(tone)}"><b class="s9-mono">${escText(no)}</b>${escText(text)}</span>`).join('\n        ')}
      </div>`;
