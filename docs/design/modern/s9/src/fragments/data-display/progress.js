/* S9 CONSOLE · data-display/progress.js · F.progress · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.progress = (done = 23, now = 24, total = 40) => `
  <div class="s9-progress">${Array.from({ length: total }, (_, i) => {
    const st = i < done ? 'done' : i === now ? 'now' : '';
    return `<i class="s9-progress-cell" data-state="${st}"></i>`;
  }).join('')}</div>`;
