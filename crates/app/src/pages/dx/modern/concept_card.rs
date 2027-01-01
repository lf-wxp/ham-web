//! 一张核心概念通道卡：编号 / 英文通道名 / 通道标签 + 术语 + 说明 + 读法键 + 迷你字形。
//!
//! 术语与说明逐字取自 `DX_CONCEPTS`（经 `kt_tracked`）；通道标签、读法键与字形只从原文
//! 摘词与数字，不标频率刻度、增益、概率或实时读数。

use ham_web_core::dx::{DX_CONCEPT_META, DX_CONCEPTS};
use leptos::prelude::*;

use super::concept_glyph::DxConceptGlyph;
use super::labels::concept_key_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn DxConceptCard(index: usize) -> impl IntoView {
  let meta = DX_CONCEPT_META
    .get(index)
    .copied()
    .unwrap_or(DX_CONCEPT_META[0]);
  let (term, desc) = DX_CONCEPTS.get(index).copied().unwrap_or(DX_CONCEPTS[0]);
  let key = meta.key;

  view! {
    <article class="md-dx-concept" data-tone=meta.tone>
      <div class="md-dx-c-top">
        <span class="md-dx-c-no md-mono">{meta.no}</span>
        <span class="md-dx-c-en md-mono">{meta.en}</span>
        <span class="md-dx-c-tag md-mono">{meta.tag}</span>
      </div>
      <h3 class="md-dx-c-title">{move || kt_tracked(term)}</h3>
      <p class="md-dx-c-desc">{move || kt_tracked(desc)}</p>
      <div class="md-dx-c-foot">
        <span class="md-dx-c-key md-mono">{move || concept_key_text(key)}</span>
        <span class="md-dx-c-glyph"><DxConceptGlyph kind=meta.kind /></span>
      </div>
    </article>
  }
}
