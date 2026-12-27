//! 02 校准门的流程 01 卡：`STEP 01` / 英文微标签 + 步骤名 + 说明原文 + 读法键。
//!
//! 与 03 的 `VnaStepCard` 的区别：校准卡左侧只有原文，没有流程小图；顶部标 `STEP 01`
//! 而不是裸序号，和右侧的四件套在同一块面板里并排。

use ham_web_core::text::format_ordinal;
use ham_web_core::vna::{VNA_STEP_META, VNA_STEPS};
use leptos::prelude::*;

use super::labels::step_short_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn VnaCalStepCard(index: usize) -> impl IntoView {
  let Some(&(name, desc)) = VNA_STEPS.get(index) else {
    return ().into_any();
  };
  let Some(meta) = VNA_STEP_META.get(index) else {
    return ().into_any();
  };
  let step_no = format!("STEP {}", format_ordinal(index));
  let slot = meta.slot;
  let key = step_short_key(slot);

  view! {
    <article class="md-vna-proc" data-tone=meta.tone>
      <div class="md-vna-proc-top">
        <span class="md-vna-proc-no md-mono">{step_no}</span>
        <span class="md-vna-proc-en md-mono">{meta.en}</span>
      </div>
      <h3>{move || kt_tracked(name)}</h3>
      <p>{move || kt_tracked(desc)}</p>
      <div class="md-vna-proc-key md-mono">{move || t(key)}</div>
    </article>
  }
  .into_any()
}
