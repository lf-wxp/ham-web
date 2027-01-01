//! 一条稀有度概念：两位编号 + 术语 + 说明（原文经 `kt_tracked` 挂知识库词典）。

use ham_web_core::most_wanted::WANTED_CONCEPTS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn RareConceptRow(index: usize) -> impl IntoView {
  let (term, desc) = WANTED_CONCEPTS.get(index).copied().unwrap_or(("", ""));
  let no = format_ordinal(index);
  view! {
    <li class="md-rare-concept">
      <span class="md-rare-note-no md-mono" aria-hidden="true">{no}</span>
      <div>
        <h4>{move || kt_tracked(term)}</h4>
        <p>{move || kt_tracked(desc)}</p>
      </div>
    </li>
  }
}
