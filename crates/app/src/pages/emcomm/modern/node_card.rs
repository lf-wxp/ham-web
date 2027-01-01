//! 一张现场节点卡：字形 / 英文小标 / 名称 / 原文 / 摘词。
//!
//! 名称与原文经 `kt_tracked` 走知识库词典；摘词来自 `EMCOMM_NODE_META`，经词条映射；
//! 两张卡等高（同一行），摘词可换行不截断。

use ham_web_core::emcomm::{EMCOMM_CONCEPTS, EMCOMM_NODE_META};
use leptos::prelude::*;

use super::glyph::EmcommGlyph;
use super::labels::node_key_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn EmcommNodeCard(index: usize) -> impl IntoView {
  let meta = EMCOMM_NODE_META[index];
  let concept = EMCOMM_CONCEPTS.len() - EMCOMM_NODE_META.len() + index;
  let (term, text) = EMCOMM_CONCEPTS[concept];
  let key = meta.key;
  let en = meta.en;
  let tone = meta.tone;

  let keys = meta
    .keys
    .iter()
    .map(|&key| view! { <span class="md-ew-key">{move || node_key_text(key)}</span> })
    .collect_view();

  view! {
    <article class="md-ew-node" data-key=key data-tone=tone>
      <div class="md-ew-node-head">
        <span class="md-ew-node-glyph">
          <EmcommGlyph kind=key />
        </span>
        <div class="md-ew-node-name">
          <span class="md-ew-node-en md-mono">{en}</span>
          <h4>{move || kt_tracked(term)}</h4>
        </div>
      </div>
      <p>{move || kt_tracked(text)}</p>
      <div class="md-ew-keys">{keys}</div>
    </article>
  }
}
