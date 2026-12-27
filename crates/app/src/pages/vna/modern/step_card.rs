//! 03 测量四法的一张卡：编号 / 步骤名 / 英文微标签 / 通道标签 + 原文说明 + 读法键 + 右侧小图。
//!
//! 步骤名与说明经 `kt_tracked` 走知识库词典；通道标签与读法键从 core 元数据映射到界面词条。
//! 小图（`VnaStepFig`）按 `VnaStepMeta::slot` 选，只画关系，不标频率、插损、阻抗或距离。

use ham_web_core::text::format_ordinal;
use ham_web_core::vna::{VNA_STEP_META, VNA_STEPS};
use leptos::prelude::*;

use super::labels::{step_short_key, step_tag_key};
use super::step_fig::VnaStepFig;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn VnaStepCard(index: usize) -> impl IntoView {
  let Some(&(name, desc)) = VNA_STEPS.get(index) else {
    return ().into_any();
  };
  let Some(meta) = VNA_STEP_META.get(index) else {
    return ().into_any();
  };
  let no = format_ordinal(index);
  let slot = meta.slot;
  let tone = meta.tone;
  let en = meta.en;
  let tag_key = step_tag_key(slot);
  let short_key = step_short_key(slot);

  view! {
    <article class="md-vna-step" data-tone=tone>
      <div class="md-vna-step-top">
        <span class="md-vna-step-no md-mono" aria-hidden="true">
          {no}
        </span>
        <h3 class="md-vna-step-name">{move || kt_tracked(name)}</h3>
        <span class="md-vna-step-en md-mono">{en}</span>
        <span class="md-vna-step-tag md-mono">{move || t(tag_key)}</span>
      </div>
      <div class="md-vna-step-body">
        <div class="md-vna-step-main">
          <p>{move || kt_tracked(desc)}</p>
          <div class="md-vna-step-key md-mono">{move || t(short_key)}</div>
        </div>
        <div class="md-vna-step-fig">
          <VnaStepFig kind=slot />
        </div>
      </div>
    </article>
  }
  .into_any()
}
