//! 一条数字调制方式：序号（按显示顺序 01–07）+ 名称与每符号比特徽标 +
//! 星座 / 波形示意 + 说明原文。
//!
//! 名称 / 每符号比特 / 说明来自 `DIGITAL_SCHEMES[index]`（经知识库词典逐字
//! 照录）；缩写从源名提取，图形种类由方式枚举决定。

use ham_web_core::digital_comms::{DIGITAL_SCHEMES, Scheme, scheme_ordinal};
use ham_web_core::text::{format_ordinal, scheme_parts};
use leptos::prelude::*;

use super::scheme_glyph::SchemeGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SchemeRow(scheme: Scheme) -> impl IntoView {
  let index = scheme as usize;
  let (name, bits, desc) = DIGITAL_SCHEMES[index];
  let no = format_ordinal(scheme_ordinal(scheme));

  view! {
    <article class="md-dcm-scheme" data-scheme=scheme.as_str()>
      <span class="md-dcm-scheme-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-dcm-scheme-id">
        <h3 class="md-dcm-scheme-name">
          {move || {
            let localized = kt_tracked(name);
            let (code, label) = scheme_parts(name, &localized);
            // 设计板给 FSK 补了中文方式名（原文方式列只写 FSK），走词典翻译。
            let label = if label.is_empty() && scheme == Scheme::Fsk {
              t("knowledge.dcm-scheme-fsk-label")
            } else {
              label.to_owned()
            };
            if code.is_empty() {
              view! { <span>{label}</span> }.into_any()
            } else if label.is_empty() {
              view! { <b class="md-mono">{code}</b> }.into_any()
            } else {
              view! {
                <b class="md-mono">{code}</b>
                " "
                <span>{label}</span>
              }
                .into_any()
            }
          }}
        </h3>
        <span class="md-dcm-bits-pill md-mono">
          <b>{bits}</b>
          " bit "
          {move || t("knowledge.dcm-per-symbol")}
        </span>
      </div>
      <SchemeGlyph scheme=scheme />
      <div class="md-dcm-scheme-text">
        <span class="md-dcm-field-label">{move || t("radio.notes")}</span>
        <p class="md-dcm-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
