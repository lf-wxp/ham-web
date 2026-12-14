/* S9 CONSOLE · feedback/wizard.js · F.wizard · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.wizard = (steps, opt = {}) => {
  const cur = opt.current ?? 0;
  return `<div class="s9-wizard" role="group" aria-label="${opt.ariaLabel || '步骤向导'}" data-state="${opt.state || 'idle'}">
    <ol class="s9-wizard-steps">${steps.map((s, i) => {
      const st = i < cur ? 'done' : i === cur ? 'now' : 'todo';
      return `<li class="s9-wizard-step" data-state="${st}"${st === 'now' ? ' aria-current="step"' : ''}>
        <span class="s9-wizard-index" aria-hidden="true">${i + 1}</span><span>${s}</span></li>`;
    }).join('')}</ol>
    <div class="s9-wizard-foot"><span class="s9-note">第 ${cur + 1} / ${steps.length} 步</span></div>
  </div>`;
};
