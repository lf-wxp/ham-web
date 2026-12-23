//! 01 核心概念：六张带读法键的卡（编码 / 英文名 / 术语 / 说明 / 读法键）。
//!
//! 术语与说明取自 `AURORA_CONCEPTS[index]`（逐字）；编码、英文名、读法键取自
//! `AU_CONCEPT_META[index]`（只摘原文里的词与数字）。

use ham_web_core::aurora::{AU_CONCEPT_META, AURORA_CONCEPTS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn AuConceptCard(index: usize) -> impl IntoView {
  let (term, text) = AURORA_CONCEPTS[index];
  let meta = AU_CONCEPT_META[index];

  view! {
    <article class="md-au-concept">
      <div class="md-au-c-top">
        <span class="md-au-c-no md-mono">{meta.no}</span>
        <span class="md-au-c-en md-mono">{meta.en}</span>
      </div>
      <h3>{translated(term)}</h3>
      <p>{translated(text)}</p>
      <div class="md-au-c-read">
        <span>{translated(meta.read_label)}</span>
        <b>{translated(meta.read)}</b>
      </div>
    </article>
  }
}
