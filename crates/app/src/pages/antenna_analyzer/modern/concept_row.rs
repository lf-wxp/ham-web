//! 02 四条概念的一行：编号 / 术语 / 读法键 + 说明原文。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；读法键（`整张 Γ 平面` / `50Ω · 1:1` /
//! `同一圆 · 同一 SWR` / `上 +jX / 下 -jX`）从 core 元数据映射到界面词条。

use ham_web_core::antenna_analyzer::{ANALYZER_CONCEPT_META, SMITH_CONCEPTS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::concept_short_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AnzConceptRow(index: usize) -> impl IntoView {
  let Some(&(term, text)) = SMITH_CONCEPTS.get(index) else {
    return ().into_any();
  };
  let Some(meta) = ANALYZER_CONCEPT_META.get(index) else {
    return ().into_any();
  };
  let no = format_ordinal(index);
  let tone = meta.tone;
  let short_key = concept_short_key(meta.short);

  view! {
    <li class="md-anz-concept" data-tone=tone>
      <span class="md-anz-concept-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-anz-concept-main">
        <div class="md-anz-concept-top">
          <h3>{move || kt_tracked(term)}</h3>
          <span class="md-anz-concept-key md-mono">{move || t(short_key)}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
    </li>
  }
  .into_any()
}
