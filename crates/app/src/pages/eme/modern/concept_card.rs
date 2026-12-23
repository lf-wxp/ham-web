//! 04 核心概念的一张卡：编码 / 英文名 / 术语 / 说明 / 读法键。
//!
//! 术语与说明取自 `EME_CONCEPTS[index]`（逐字）；编码、英文名、读法键取自
//! `EME_CONCEPT_META[index]`（只摘原文里的词与数字）。

use ham_web_core::eme::{EME_CONCEPT_META, EME_CONCEPTS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn EmeConceptCard(index: usize) -> impl IntoView {
  let (term, text) = EME_CONCEPTS[index];
  let meta = EME_CONCEPT_META[index];

  view! {
    <article class="md-eme-concept">
      <div class="md-eme-c-top">
        <span class="md-eme-c-no md-mono">{meta.no}</span>
        <span class="md-eme-c-en md-mono">{meta.en}</span>
      </div>
      <h3>{translated(term)}</h3>
      <p>{translated(text)}</p>
      <div class="md-eme-c-read">
        <span>{translated(meta.read_label)}</span>
        <b>{translated(meta.read)}</b>
      </div>
    </article>
  }
}
