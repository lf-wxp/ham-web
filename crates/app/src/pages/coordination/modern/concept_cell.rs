//! 概念台的一格：呈现序号 `C01–C09` 与术语同行，定义在下。
//!
//! 术语与定义来自 `COORDINATION_CONCEPTS[index]`（经知识库词典），顺序照原表。

use ham_web_core::coordination::COORDINATION_CONCEPTS;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn ConceptCell(index: usize) -> impl IntoView {
  let (term, desc) = COORDINATION_CONCEPTS[index];
  let no = format!("C{:02}", index + 1);

  view! {
    <article class="md-co-concept">
      <div class="md-co-concept-head">
        <span class="md-co-concept-no md-mono">{no}</span>
        <h3 class="md-co-concept-term">{translated(term)}</h3>
      </div>
      <p class="md-co-concept-def">{translated(desc)}</p>
    </article>
  }
}
