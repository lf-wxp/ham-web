//! 接收链的一站：编号 + 域标签 → 形态迹线 → 步骤名 → 说明原文 → 交叉引用。

use ham_web_core::dsp_basics::{DSP_STEPS, STEP_REFS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::STEP_DOMAIN_KEYS;
use super::stage_trace::StageTrace;
use super::step_ref_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ChainStage(index: usize) -> impl IntoView {
  let (name, desc) = DSP_STEPS[index];
  let domain_key = STEP_DOMAIN_KEYS[index];
  let refs = STEP_REFS[index];
  let has_refs = if refs.is_empty() { "0" } else { "1" };
  let ref_views = refs
    .iter()
    .map(|&step_ref| view! { <span>{move || step_ref_text(step_ref)}</span> })
    .collect_view();

  view! {
    <article class="md-dsp-stage" data-stage=(index + 1).to_string() data-refs=has_refs>
      <header class="md-dsp-stage-head">
        <span class="md-dsp-stage-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <span class="md-dsp-domain">{move || t(domain_key)}</span>
      </header>
      <div class="md-dsp-stage-figure">
        <StageTrace index=index />
      </div>
      <h3 class="md-dsp-stage-name">{move || kt_tracked(name)}</h3>
      <p class="md-dsp-stage-text">{move || kt_tracked(desc)}</p>
      <div class="md-dsp-refs">{ref_views}</div>
    </article>
  }
}
