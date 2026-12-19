//! 一个调制旋钮：序号 + 术语名（复用 `ModernTermName`）+ 英文小标 + 取值 +
//! 图形示意 + 「是什么」与「取舍」两段原文。

use ham_web_core::lora_knowledge::LoraKnob;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::KNOB_LATINS;
use super::bw_glyph::BwGlyph;
use super::cr_glyph::CrGlyph;
use super::sf_glyph::SfGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::ModernTermName;

#[component]
pub(super) fn KnobCard(knob: LoraKnob) -> impl IntoView {
  let latin = KNOB_LATINS[knob.param_index()];
  let term = knob.term();
  let glyph = match knob {
    LoraKnob::Sf => view! { <SfGlyph /> }.into_any(),
    LoraKnob::Bw => view! { <BwGlyph /> }.into_any(),
    LoraKnob::Cr => view! { <CrGlyph /> }.into_any(),
  };

  view! {
    <article class="md-lor-knob" data-key=knob.as_str()>
      <header class="md-lor-knob-head">
        <span class="md-lor-knob-no md-mono" aria-hidden="true">
          {format_ordinal(knob.param_index())}
        </span>
        <h3 class="md-lor-knob-name">
          <ModernTermName term=term />
        </h3>
        <span class="md-lor-knob-latin md-mono">{latin}</span>
      </header>
      <div class="md-lor-knob-value">
        <span>{move || t("knowledge.lora-value")}</span>
        <b class="md-mono">{move || kt_tracked(knob.value())}</b>
      </div>
      {glyph}
      <div class="md-lor-knob-text">
        <span class="md-lor-field-label">{move || t("knowledge.lor-field-what")}</span>
        <p class="md-lor-field-value">{move || kt_tracked(knob.what())}</p>
      </div>
      <div class="md-lor-knob-text">
        <span class="md-lor-field-label">{move || t("knowledge.lora-tradeoff")}</span>
        <p class="md-lor-field-value">{move || kt_tracked(knob.trade())}</p>
      </div>
    </article>
  }
}
