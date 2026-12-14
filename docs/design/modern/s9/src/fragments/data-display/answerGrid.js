/* S9 CONSOLE · data-display/answerGrid.js · F.answerGrid · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.answerGrid = () => `
  <div class="s9-answer-grid">${Array.from({ length: 40 }, (_, i) => {
    const n = i + 1;
    const st = n <= S9.state.examAnswers ? 'done' : n === S9.state.examAnswers + 1 ? 'now' : '';
    const label = st === 'done' ? '已答' : st === 'now' ? '当前题' : '未答';
    return `<button class="s9-answer-cell" data-act="exam-cell" data-n="${n}" data-state="${st}" aria-label="${pad(n)} 第 ${n} 题 · ${label}">${pad(n)}</button>`;
  }).join('')}</div>`;
