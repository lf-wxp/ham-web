//! 一张核心概念卡：序号 / 术语 / 线条图示 / 说明原文。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；序号 01–04 照源表顺序；卡片不是按钮。
//! 术语、说明与图示元数据由 `concepts_panel` 用 `zip` 配对后传入，组件内不做数组下标索引，
//! 源表与元数据长度不一致时退化为少渲染卡片而不是运行期 panic。

use leptos::prelude::*;

use super::glyph::ChmGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn ChmConceptCard(
  no: String,
  term: &'static str,
  text: &'static str,
  tone: &'static str,
  glyph: &'static str,
) -> impl IntoView {
  view! {
    <article class="md-chm-concept" data-tone=tone>
      <header class="md-chm-concept-head">
        <span class="md-chm-concept-no md-mono" aria-hidden="true">{no}</span>
        <h4 class="md-chm-concept-term">{move || kt_tracked(term)}</h4>
        <span class="md-chm-concept-glyph" data-glyph=glyph aria-hidden="true">
          <ChmGlyph kind=glyph />
        </span>
      </header>
      <p class="md-chm-concept-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
