//! 一张概念卡：图示 + 序号 / 术语 / 派生标签 + 说明原文。
//!
//! 第 N 张卡配 `SSTV_CONCEPTS` 第 N 条；序号与标签是呈现派生，术语与说明逐字经
//! 知识库词典渲染。

use ham_web_core::sstv::SSTV_CONCEPTS;
use leptos::prelude::*;

use super::concept_glyph::ConceptGlyph;
use super::{CONCEPT_META, ordinal};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ConceptCard(index: usize) -> impl IntoView {
  let (term, desc) = SSTV_CONCEPTS[index];
  let meta = &CONCEPT_META[index];
  let no = ordinal(index);

  view! {
    <article class="md-sv-concept" data-glyph=meta.glyph>
      <div class="md-sv-concept-frame" aria-hidden="true">
        <ConceptGlyph kind=meta.glyph />
      </div>
      <div class="md-sv-concept-body">
        <div class="md-sv-concept-top">
          <span class="md-sv-concept-no md-mono" aria-hidden="true">
            {no}
          </span>
          <h3 class="md-sv-concept-term">{move || kt_tracked(term)}</h3>
          <span class="md-sv-concept-tag md-mono">{move || t(meta.tag_key)}</span>
        </div>
        <p class="md-sv-concept-desc">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
