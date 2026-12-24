//! 首次引用处展开的脚注原文块（金色左边线；命中时亮底描边）。
//!
//! 每条脚注只在自己的首次引用处展开一次；后续引用与索引跳回这里。

use ham_web_core::bands::{BANDS, Note, footnote_first};
use leptos::prelude::*;

use super::{footnote_anchor, footnote_by_code, translated};
use crate::i18n::t;

#[component]
pub(super) fn InlineNotes(
  band_index: usize,
  alloc_index: usize,
  active: RwSignal<Option<&'static str>>,
) -> impl IntoView {
  let band = &BANDS[band_index];
  let inline: Vec<_> = band
    .remark_for(alloc_index)
    .iter()
    .filter_map(|note| match note {
      Note::Ref(code) => footnote_by_code(code),
      Note::Text(_) => None,
    })
    .filter(|footnote| {
      footnote_first(footnote.code).is_some_and(|first| {
        first.band_index == band_index && first.allocation_index == alloc_index
      })
    })
    .collect();
  if inline.is_empty() {
    return ().into_any();
  }
  let blocks = inline
    .into_iter()
    .map(|footnote| {
      let code = footnote.code;
      let text = footnote.text;
      let anchor = footnote_anchor(code);
      view! {
        <div
          class="md-bd-note"
          id=anchor
          data-fn-note=code
          data-hit=move || if active.get() == Some(code) { "1" } else { "0" }
          tabindex="-1"
        >
          <span class="md-bd-note-code md-mono">{code}</span>
          <p>{translated(text)}</p>
        </div>
      }
    })
    .collect_view();
  view! {
    <div class="md-bd-notes" role="group" aria-label=move || t("knowledge.bd-inline-notes-label")>
      {blocks}
    </div>
  }
  .into_any()
}
