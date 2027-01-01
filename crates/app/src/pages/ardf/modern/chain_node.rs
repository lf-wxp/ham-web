//! 测向链路的一个节点：编号 + 英文微标签 + 92 × 56 字形 + 术语 + 原文整句 + 摘词。
//!
//! 术语与说明逐字取自 `ARDF_CONCEPTS`（经 `kt_tracked`）；摘词从 core 元数据取中文原文
//! 再映射到三语词条；编号与字形只是呈现派生。

use ham_web_core::ardf::ArdfChainConcept;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::chain_glyph::ChainGlyph;
use super::labels::excerpt_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn ChainNode(index: usize, concept: ArdfChainConcept) -> impl IntoView {
  let meta = concept.meta;
  let term = concept.term;
  let text = concept.text;
  let no = format_ordinal(index);
  let read = meta.read.iter().map(|&(label, value)| {
    view! {
      <li>
        <i>{move || excerpt_text(label)}</i>
        <b>{move || excerpt_text(value)}</b>
      </li>
    }
  });
  view! {
    <article class="md-ardf-node" data-key=meta.key>
      <div class="md-ardf-node-top">
        <span class="md-ardf-node-no md-mono" aria-hidden="true">
          {no}
        </span>
        <span class="md-ardf-node-en md-mono">{meta.en}</span>
      </div>
      <div class="md-ardf-node-glyph">
        <ChainGlyph kind=meta.key />
      </div>
      <h3>{move || kt_tracked(term)}</h3>
      <p>{move || kt_tracked(text)}</p>
      <ul class="md-ardf-read">{read.collect_view()}</ul>
    </article>
  }
}
