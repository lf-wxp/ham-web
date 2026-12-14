/* S9 CONSOLE · pickers/pkCalBar.js · F.pkCalBar · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.pkCalBar = () => {
  const s = S9.state;
  const years = s.pkView === 'years';
  const act = years ? 'pk-decade' : 'pk-month';
  return `<div class="s9-pk-cal-bar">
    ${F.pkNavBtn('chevronLeft', act, years ? '上一组年份' : '上一个月', { data: { d: -1 } })}
    <button class="s9-pk-current" data-act="pk-year-view" aria-label="${years ? '返回日期选择' : '选择年份'}" aria-expanded="${years}">
      <span>${years ? `${s.pkDecade} – ${s.pkDecade + 11}` : `${s.pkYear} 年 ${s.pkMonth + 1} 月`}</span>${F.icon('chevron', { chevron: true })}
    </button>
    ${F.pkNavBtn('chevronRight', act, years ? '下一组年份' : '下一个月', { data: { d: 1 } })}
  </div>`;
};
