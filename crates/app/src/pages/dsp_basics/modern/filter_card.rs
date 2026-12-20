//! 一张滤波器卡：序号 + 名称与标签 → 图框 → 特点 → 2×2 读数 → 说明原文。

use ham_web_core::dsp_basics::{FILTER_GLYPHS, FILTER_TYPES};
use ham_web_core::text::{format_ordinal, scheme_parts};
use leptos::prelude::*;

use super::filter_glyph::FilterGlyph;
use super::{FILTER_SPECS, FILTER_TAG_KEYS};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn FilterCard(index: usize) -> impl IntoView {
  let (name, prop, desc) = FILTER_TYPES[index];
  let glyph = FILTER_GLYPHS[index];
  let no = format_ordinal(index);
  let tag_key = FILTER_TAG_KEYS[index];
  let specs = FILTER_SPECS[index]
    .iter()
    .map(|&(label_key, value_key)| {
      view! {
        <div>
          <dt>{move || t(label_key)}</dt>
          <dd>{move || t(value_key)}</dd>
        </div>
      }
    })
    .collect_view();

  view! {
    <article class="md-dsp-filter" data-kind=glyph.as_str()>
      <header class="md-dsp-filter-head">
        <span class="md-dsp-filter-no md-mono" aria-hidden="true">
          {no.clone()}
        </span>
        <h3 class="md-dsp-filter-name">
          <span class="sr-only">{move || tf("knowledge.dsp-ref-filter", &[&no])}" "</span>
          {move || {
            let localized = kt_tracked(name);
            let (code, label) = scheme_parts(name, &localized);
            if code.is_empty() {
              view! { {label.to_owned()} }.into_any()
            } else if label.is_empty() {
              view! { {code} }.into_any()
            } else {
              view! {
                {code}
                " "
                <i>{label.to_owned()}</i>
              }
              .into_any()
            }
          }}
        </h3>
        <span class="md-dsp-filter-tag">{move || t(tag_key)}</span>
      </header>
      <div class="md-dsp-filter-figure">
        <FilterGlyph kind=glyph />
        <span class="md-dsp-figure-cap md-mono">
          {move || t("knowledge.dcm-fig-tag")}
        </span>
      </div>
      <div class="md-dsp-filter-prop">
        <span class="md-dsp-field-label">{move || t("knowledge.features")}</span>
        <p class="md-dsp-field-value">{move || kt_tracked(prop)}</p>
      </div>
      <dl class="md-dsp-specs">{specs}</dl>
      <div class="md-dsp-filter-desc">
        <span class="md-dsp-field-label">{move || t("radio.notes")}</span>
        <p class="md-dsp-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
