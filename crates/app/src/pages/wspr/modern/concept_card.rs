//! 01 核心概念的一张卡：编号 / 英文 / 字形 / 术语 / 说明 / 读法键。
//!
//! 术语与说明取自 `WSPR_CONCEPTS[index]`（逐字）；编号、英文、读法键与字形取自
//! `WP_CONCEPT_META[index]`（只摘原文里的词与数字）。

use ham_web_core::wspr::{WP_CONCEPT_META, WSPR_CONCEPTS};
use leptos::prelude::*;

use super::concept_glyph::WpConceptGlyph;
use super::translated;

#[component]
pub(super) fn WpConceptCard(index: usize) -> impl IntoView {
  let (term, text) = WSPR_CONCEPTS[index];
  let meta = WP_CONCEPT_META[index];

  view! {
    <article class="md-wp-concept" data-tone=meta.tone.as_str()>
      <div class="md-wp-c-top">
        <span class="md-wp-c-no md-mono">{meta.no}</span>
        <span class="md-wp-c-en md-mono">{meta.en}</span>
        <span class="md-wp-c-glyph" aria-hidden="true">
          <WpConceptGlyph kind=meta.glyph />
        </span>
      </div>
      <h3>{translated(term)}</h3>
      <p>{translated(text)}</p>
      <div class="md-wp-c-read">
        <span class="md-wp-c-read-k">{translated(meta.read_label)}</span>
        <b class="md-mono">{translated(meta.read)}</b>
      </div>
    </article>
  }
}
