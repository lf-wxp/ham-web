//! 01 原理链的一段：C 编号 + 英文扫读标签 + 术语 + 微图 + 原文 + 读法。
//!
//! 原文经 `kt_tracked` 走知识库词典；微图只画原文提到的单元 / 间距 / 矢量 / 柱 / 相位差。

use ham_web_core::antenna_array::ARRAY_CONCEPTS;
use leptos::prelude::*;

use super::art::{AaArt, CONCEPT_ART};
use super::{CONCEPT_EN, CONCEPT_READ, art_aria};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ConceptCard(index: usize) -> impl IntoView {
  let Some(&(term, desc)) = ARRAY_CONCEPTS.get(index) else {
    return ().into_any();
  };
  let Some(en_key) = CONCEPT_EN.get(index) else {
    return ().into_any();
  };
  let Some(read_key) = CONCEPT_READ.get(index) else {
    return ().into_any();
  };
  let Some(art) = CONCEPT_ART.get(index) else {
    return ().into_any();
  };
  let no = format!("C{}", index + 1);

  view! {
    <article class="md-aa-cstep">
      <div class="md-aa-cstep-head">
        <span class="md-aa-cno md-mono">{no}</span>
        <span class="md-aa-cen md-mono">{move || t(en_key)}</span>
      </div>
      <h3 class="md-aa-cterm">{move || kt_tracked(term)}</h3>
      <div class="md-aa-cart">
        <AaArt
          inner=art
          view_box="0 0 120 76"
          label=Signal::derive(move || art_aria(&kt_tracked(term)))
        />
      </div>
      <p class="md-aa-cdesc">{move || kt_tracked(desc)}</p>
      <div class="md-aa-cread">
        <span class="md-label">{move || t("knowledge.aa-label-read")}</span>
        {move || t(read_key)}
      </div>
    </article>
  }
  .into_any()
}
