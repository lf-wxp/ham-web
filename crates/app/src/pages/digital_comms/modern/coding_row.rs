//! 一条信道编码：序号 + 编码名 + 原理原文 + 用途 / 特点原文。

use ham_web_core::digital_comms::{CHANNEL_CODING, CodingFamily};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CodingRow(index: usize) -> impl IntoView {
  let (name, how, uses) = CHANNEL_CODING[index];
  let family = CodingFamily::of_index(index).expect("each coding row belongs to a family");

  view! {
    <article class="md-dcm-code" data-family=family.as_str()>
      <span class="md-dcm-code-no md-mono" aria-hidden="true">
        {format_ordinal(index)}
      </span>
      <div class="md-dcm-code-id">
        <h3 class="md-dcm-code-name">{move || kt_tracked(name)}</h3>
      </div>
      <div class="md-dcm-code-how">
        <span class="md-dcm-field-label">{move || t("common.principle")}</span>
        <p class="md-dcm-field-value">{move || kt_tracked(how)}</p>
      </div>
      <div class="md-dcm-code-use">
        <span class="md-dcm-field-label">
          {move || t("knowledge.uses-and-features")}
        </span>
        <p class="md-dcm-field-value">{move || kt_tracked(uses)}</p>
      </div>
    </article>
  }
}
