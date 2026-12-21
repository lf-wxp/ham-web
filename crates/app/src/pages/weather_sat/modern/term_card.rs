//! 一张术语卡：图示 + 术语 / 派生标签 + 说明原文。
//!
//! 第 N 张卡配 `WEATHER_CONCEPTS` 第 N 条；图示、色相与标签是呈现派生，术语与说明
//! 逐字经知识库词典渲染。

use ham_web_core::weather_sat::WEATHER_CONCEPTS;
use leptos::prelude::*;

use super::CONCEPT_META;
use super::term_glyph::TermGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TermCard(index: usize) -> impl IntoView {
  let (term, desc) = WEATHER_CONCEPTS[index];
  let meta = &CONCEPT_META[index];
  let glyph = meta.glyph;
  let tone = meta.tone;
  let tag_key = meta.tag_key;
  let label_id = format!("md-ws-term-{}", index + 1);

  view! {
    <article
      class="md-ws-term"
      data-tone=tone
      aria-labelledby=label_id.clone()
    >
      <div class="md-ws-term-glyph" aria-hidden="true">
        <TermGlyph kind=glyph />
      </div>
      <div class="md-ws-term-body">
        <div class="md-ws-term-top">
          <h3 class="md-ws-term-name" id=label_id.clone()>
            {move || kt_tracked(term)}
          </h3>
          <span class="md-ws-term-tag md-mono">{move || t(tag_key)}</span>
        </div>
        <p class="md-ws-term-desc">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
