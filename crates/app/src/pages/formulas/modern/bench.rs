//! 公式台面板：一块连续面板装下 01–06 公式章与第 07 章单位换算，章间只隔 1px 线。
//!
//! 首帧只挂前两章，其余章每帧补一章；第 07 章与「公式台完」在最后一帧出现。

use ham_web_core::formulas::FORMULA_GROUPS;
use leptos::prelude::*;

use super::chapter::FormulaChapter;
use super::unit_chapter::UnitsChapter;
use super::{bench_end_text, bench_meta_text, chapter_count, total_rows};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FormulaBench(built: RwSignal<usize>) -> impl IntoView {
  let total_chapters = chapter_count();
  let meta = TextValue::from(Signal::derive(bench_meta_text));

  view! {
    <ModernPanel
      class="md-form-bench"
      title_tag=PanelTitleTag::P
      flush=true
      title=TextValue::i18n("exam.formula-bench")
      meta=meta
    >
      {FORMULA_GROUPS
        .iter()
        .enumerate()
        .map(|(index, group)| {
          let ready = Memo::new(move |_| built.get() > index);
          move || ready.get().then(|| view! { <FormulaChapter index=index group=*group /> })
        })
        .collect_view()}

      {move || {
        (built.get() >= total_chapters).then(|| view! { <UnitsChapter /> })
      }}

      {move || {
        (built.get() >= total_chapters)
          .then(|| {
            view! {
              <div class="md-form-end">
                <span>{move || bench_end_text(total_rows())}</span>
              </div>
            }
          })
      }}
    </ModernPanel>
  }
}
