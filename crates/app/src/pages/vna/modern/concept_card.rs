//! 01 / 02 的一条核心概念卡：编号 / 英文微标签 + 术语 + 说明原文 + 读法键。
//!
//! 卡壳走共享 `ModernConceptCard`：术语与说明经 `kt_tracked` 走知识库词典，读法键从
//! core 元数据映射到界面词条并走 `t()`（`read_i18n=true`）；01 的 VNA 卡通过
//! `data-kind="instrument"` 把术语放大一档，校准卡（05）在 02 校准门里复用。

use ham_web_core::text::format_ordinal;
use ham_web_core::vna::{VNA_CONCEPT_META, VNA_CONCEPTS};
use leptos::prelude::*;

use super::labels::concept_short_key;
use crate::kit_modern::knowledge_parts::{ConceptCardData, ConceptClasses, ModernConceptCard};

#[component]
pub(super) fn VnaConceptCard(index: usize) -> impl IntoView {
  let Some(&(term, desc)) = VNA_CONCEPTS.get(index) else {
    return ().into_any();
  };
  let Some(meta) = VNA_CONCEPT_META.get(index) else {
    return ().into_any();
  };
  let classes = ConceptClasses {
    grid: "",
    card: "md-vna-concept",
    top: "md-vna-concept-top",
    number: "md-vna-concept-no md-mono",
    en: "md-vna-concept-en md-mono",
    read: "md-vna-concept-key md-mono",
    read_value: None,
  };
  let data = ConceptCardData {
    no: format_ordinal(index),
    en: meta.en,
    read_label: None,
    read: concept_short_key(meta.slot),
    tone: Some(meta.tone),
    glyph: None,
    content: None,
  };
  view! {
    <ModernConceptCard
      classes=classes
      data=data
      term=term
      text=desc
      kind=meta.slot
      read_i18n=true
    />
  }
  .into_any()
}
