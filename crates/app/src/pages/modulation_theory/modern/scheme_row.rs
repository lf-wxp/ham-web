//! 一条调制方式：序号 + 名称 / 参数徽标 + 关键参数 + 波形 / 频谱 + 说明。
//!
//! 名称 / 关键参数 / 说明来自 `MOD_SCHEMES[index]`（经知识库词典逐字照录）；
//! 参数徽标取自所属参数组（呈现分组），缩写来自源名且语言无关。

use ham_web_core::modulation_theory::{MOD_SCHEMES, Scheme};
use ham_web_core::text::{format_ordinal, scheme_parts};
use leptos::prelude::*;

use super::ParamDef;
use super::scheme_glyph::SchemeGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SchemeRow(scheme: Scheme, param: &'static ParamDef) -> impl IntoView {
  let index = scheme as usize;
  let (name, key, desc) = MOD_SCHEMES[index];
  let no = format_ordinal(index);

  view! {
    <article class="md-mdt-scheme" data-param=param.id>
      <span class="md-mdt-scheme-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-mdt-scheme-id">
        <h3 class="md-mdt-scheme-name">
          {move || {
            let localized = kt_tracked(name);
            let (code, label) = scheme_parts(name, &localized);
            let label = label.to_owned();
            if code.is_empty() {
              view! { <span>{label}</span> }.into_any()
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
        <span class="md-mdt-param-pill" data-tone=param.tone>
          {move || t(param.name_key)}
        </span>
      </div>
      <div class="md-mdt-key">
        <span class="md-mdt-key-label">{move || t("knowledge.key-parameters")}</span>
        <span class="md-mdt-key-value md-mono">{move || kt_tracked(key)}</span>
      </div>
      <SchemeGlyph scheme=scheme />
      <div class="md-mdt-scheme-text">
        <span class="md-mdt-field-label">{move || t("radio.notes")}</span>
        <p class="md-mdt-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
