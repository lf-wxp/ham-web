//! 一条核心概念卡：序号 + 读法键 + 术语 + 英文小标 + 说明。
//!
//! 术语与说明逐字取自 `NVIS_CONCEPTS`（经 `kt_tracked` 挂词典）；读法键只摘原文里的
//! 词与数字。卡片左轨的色相只区分概念身份，不表示能力分级。

use leptos::prelude::*;

use super::labels::{concept_desc, concept_key_text, concept_meta, concept_term};
use crate::data::kt_tracked;

#[component]
pub(super) fn NvisConceptCard(index: usize) -> impl IntoView {
  let meta = concept_meta(index);
  let term = concept_term(index);
  let desc = concept_desc(index);

  view! {
    <article class="md-nvis-concept" data-tone=meta.tone>
      <div class="md-nvis-concept-top">
        <span class="md-nvis-concept-no md-mono">{meta.no}</span>
        <span class="md-nvis-concept-key md-mono">{move || concept_key_text(index)}</span>
      </div>
      <h3>
        {move || kt_tracked(term)}
        <span class="md-nvis-concept-en md-mono">{meta.en}</span>
      </h3>
      <p>{move || kt_tracked(desc)}</p>
    </article>
  }
}
