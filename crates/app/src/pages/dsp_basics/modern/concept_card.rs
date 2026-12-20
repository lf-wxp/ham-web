//! 一条概念卡：全局编号 + 双语术语 + 角色标签 + 原文说明。
//!
//! 术语与说明来自 `DSP_CONCEPTS[index]`（经知识库词典）；术语用共享
//! `ModernTermName` 拆「中文词头 + 拉丁后缀」；角色标签是呈现派生。

use ham_web_core::dsp_basics::DSP_CONCEPTS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::CONCEPT_ROLE_KEYS;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernTermName;

#[component]
pub(super) fn ConceptCard(index: usize, tone: &'static str) -> impl IntoView {
  let (term, text) = DSP_CONCEPTS[index];
  let role_key = CONCEPT_ROLE_KEYS[index];
  let no = format_ordinal(index);

  view! {
    <article class="md-dsp-concept" data-tone=tone>
      <header class="md-dsp-concept-head">
        <span class="md-dsp-concept-no md-mono" aria-hidden="true">
          {no.clone()}
        </span>
        <h4 class="md-dsp-concept-term">
          <span class="sr-only">{move || tf("knowledge.dsp-ref-concept", &[&no])}" "</span>
          <ModernTermName term=term />
        </h4>
        <span class="md-dsp-role">{move || t(role_key)}</span>
      </header>
      <p class="md-dsp-concept-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
