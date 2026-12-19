//! 一张形态卡：16:9 形态屏 + 序号 / 术语 / 派生标签 + 说明原文。
//!
//! 第 N 张卡配 `ATV_CONCEPTS` 第 N 条；序号与标签是呈现派生（`aria-hidden`），
//! 术语与说明逐字经知识库词典渲染。

use ham_web_core::atv::ATV_CONCEPTS;
use leptos::prelude::*;

use super::AtvFormDef;
use super::form_glyph::FormGlyph;
use super::ordinal;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn FormCard(index: usize, form: &'static AtvFormDef) -> impl IntoView {
  let (term, desc) = ATV_CONCEPTS[index];
  let no = ordinal(index);

  view! {
    <article class="md-atv-form" data-kind=form.kind>
      <div class="md-atv-frame">
        <FormGlyph kind=form.kind />
      </div>
      <div class="md-atv-form-body">
        <div class="md-atv-form-top">
          <span class="md-atv-form-no md-mono" aria-hidden="true">
            {no}
          </span>
          <h3 class="md-atv-form-term md-mono">{move || kt_tracked(term)}</h3>
          <span class="md-atv-form-tag">{move || t(form.tag_key)}</span>
        </div>
        <p class="md-atv-form-desc">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
