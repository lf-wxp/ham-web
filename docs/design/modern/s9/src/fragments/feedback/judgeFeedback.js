/* S9 CONSOLE · feedback/judgeFeedback.js · F.judgeFeedback */
/* 同页多组测验共用样式前缀，动作和读数各有自己的前缀。下一题不参与判定播报。 */
F.judgeFeedback = (prefix, hint, opt = {}) => {
  const p = `s9-${prefix}`;
  const key = opt.drill ? `${prefix}-${opt.drill}` : prefix;
  const verdict = `data-${key}-verdict aria-hidden="true"`;
  const textTag = opt.drill ? 'span' : 'b';
  const result = opt.plain
    ? `<span class="${p}-verdict" ${verdict}>—</span>`
    : `<span class="${p}-verdict">
        <span class="${p}-verdict-icon" data-icon="right" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
        <span class="${p}-verdict-icon" data-icon="wrong" aria-hidden="true">${F.iconSvg('close', { className: 's9-ico-inline' })}</span>
        <${textTag} ${verdict}>—</${textTag}>
      </span>`;
  const next = F.btn(opt.arrow ? `下一题 ${F.iconSvg('arrow', { className: 's9-ico-inline' })}` : '下一题', {
    variant: 'ghost', act: `${key}-next`, noArrow: true,
    small: !!opt.drill, extra: opt.drill ? `data-${key}-next` : '',
  });
  return `<div class="${p}-feedback" data-${key}-feedback data-tone="idle">
    <div class="s9-row s9-judge-live" role="status" aria-live="polite" aria-atomic="true">
      ${result}
      <span class="${p}-answer" data-${key}-answer${opt.drill ? '' : '-text'} data-hint="${escText(hint)}">${escText(hint)}</span>
    </div>
    <span class="${p}-next-wrap">${next}</span>
  </div>`;
};
