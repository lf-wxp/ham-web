/* S9 CONSOLE · data-display/slider.js · F.slider · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
/* 共享滑块：不传 opt 时是调频刻度滑块（绑定 S9.state.freq，带 6 档刻度与数值气泡）；
   传 value / min / max / step 时是通用参数滑杆（首页传播模拟三根滑杆走同一份几何与 ARIA）。
   与产品 `ui::Slider` 同口径：marks 不传不画刻度，bubble 不传不画气泡。 */
F.slider = (opt = {}) => {
  const generic = opt.value !== undefined;
  const min = generic ? Number(opt.min ?? 0) : 1.8;
  const max = generic ? Number(opt.max ?? 100) : 28;
  const step = generic ? Number(opt.step ?? 1) : 0.001;
  const value = generic ? Number(opt.value) : S9.state.freq;
  const pct = max > min ? clamp((value - min) / (max - min), 0, 1) * 100 : 0;
  const now = generic ? String(value) : S9.state.freq.toFixed(3);
  const text = generic
    ? String(opt.ariaValueText ?? now)
    : `${S9.state.freq.toFixed(3)} MHz${S9.state.locked ? ' · LOCK' : ''}`;
  const label = generic ? (opt.ariaLabel || '滑杆') : '波段频率刻度滑块';
  const marks = generic ? (opt.marks || []) : ['1.8', '3.5', '7', '14', '21', '28'];
  const bubble = generic ? !!opt.bubble : true;
  const attrs = [
    generic ? 'data-slider="range"' : `data-slider="1" data-locked="${S9.state.locked ? '1' : '0'}"`,
    opt.id ? `id="${escText(opt.id)}"` : '',
    opt.data ? dataAttrs(opt.data) : '',
    `data-min="${min}"`,
    `data-max="${max}"`,
    `data-step="${step}"`,
  ].filter(Boolean).join(' ');
  const pos = `${pct.toFixed(2)}%`;
  return `
  <div class="s9-slider" ${attrs} role="slider" tabindex="0" aria-label="${escText(label)}" aria-orientation="horizontal" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${escText(now)}" aria-valuetext="${escText(text)}">
    ${marks.length ? `<div class="s9-slider-ticks">${marks.map(x => `<span>${escText(x)}</span>`).join('')}</div>` : ''}
    <div class="s9-slider-rail"></div>
    <div class="s9-slider-fill" style="width:${pos}"></div>
    ${bubble ? `<div class="s9-slider-bubble" style="left:${pos}" data-bubble>${escText(text)}</div>` : ''}
    <div class="s9-slider-thumb" style="left:${pos}"></div>
  </div>`;
};
