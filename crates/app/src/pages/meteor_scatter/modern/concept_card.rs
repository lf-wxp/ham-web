//! 01 核心概念：四张带读法键的卡（编码 / 英文名 / 术语 / 说明 / 读法键）。
//!
//! 术语与说明取自 `MS_CONCEPTS[index]`（逐字）；编码、英文名、读法键取自
//! `MS_CONCEPT_META[index]`（只摘原文里的词与数字）。

use ham_web_core::meteor_scatter::{MS_CONCEPT_META, MS_CONCEPTS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn MsConceptCard(index: usize) -> impl IntoView {
  let (term, text) = MS_CONCEPTS[index];
  let meta = MS_CONCEPT_META[index];

  view! {
    <article class="md-ms-concept">
      <div class="md-ms-c-top">
        <span class="md-ms-c-no md-mono">{meta.no}</span>
        <span class="md-ms-c-en md-mono">{meta.en}</span>
      </div>
      <h3>{translated(term)}</h3>
      <p>{translated(text)}</p>
      <div class="md-ms-c-read">
        <span class="md-ms-c-read-k md-mono">{translated(meta.read_label)}</span>
        <b>{translated(meta.read)}</b>
      </div>
    </article>
  }
}
