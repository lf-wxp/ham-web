/* S9 CONSOLE · feedback/drillScore.js · F.drillScore */
F.drillScore = (prefix, note = '', opt = {}) => {
  const p = `s9-${prefix}-score`;
  const key = opt.drill ? `${prefix}-${opt.drill}` : prefix;
  // 独立计分条用灰点表示零分；紧凑条始终显示判定色。
  const item = opt.drill ? p : `${p}-item`;
  const zero = opt.drill ? '' : ' data-zero="1"';
  const mono = opt.drill ? '' : ' class="s9-mono"';
  const scores = [['right', '正确'], ['wrong', '错误']].map(([tone, label]) =>
    `<span class="${item}" data-tone="${tone}"${zero}><i aria-hidden="true"></i>${label} <b${mono} data-${key}-${tone}>0</b></span>`);
  if (note) scores.push(`<span class="${p}-note">${escText(note)}</span>`);
  return `<div class="${p}${opt.drill ? 's' : ''}">${scores.join('')}</div>`;
};
