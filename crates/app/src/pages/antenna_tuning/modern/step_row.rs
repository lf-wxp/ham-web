//! 01 调试流程的一步：序号（01–04）+ 词名 / 动作标签 / 短句 + 原文整句 + 读法 + 本步小图。
//!
//! 词名与说明逐字取自 `TUNING_STEPS`（经 `kt_tracked` 挂词典）；序号只在左侧显示一次，
//! 词名前的 `1 `–`4 ` 已由 `strip_step_ordinal` 去掉；读屏通过标题 `aria-label` 仍听到带序号的完整词名。

use ham_web_core::antenna_tuning::{TUNING_STEP_META, TUNING_STEPS};
use leptos::prelude::*;

use super::labels::{step_name_text, step_read_text, step_short_text};
use super::step_fig::AtStepFig;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AtStepRow(index: usize) -> impl IntoView {
  let meta = &TUNING_STEP_META[index];
  let (raw_name, text) = TUNING_STEPS[index];
  let step_id = format!("md-at-step-{}", meta.key);
  view! {
    <li class="md-at-step" id=step_id data-tone=meta.tone>
      <span class="md-at-step-no md-mono" aria-hidden="true">
        {meta.no}
      </span>
      <div class="md-at-step-main">
        <div class="md-at-step-head">
          <h3 class="md-at-step-name" aria-label=move || kt_tracked(raw_name)>
            {move || step_name_text(index)}
          </h3>
          <span class="md-at-step-tag md-mono">{meta.tag}</span>
          <span class="md-at-step-short">{move || step_short_text(meta.key)}</span>
        </div>
        <p class="md-at-step-text">{move || kt_tracked(text)}</p>
        <span class="md-at-step-read">
          <i>{move || t("knowledge.aa-label-read")}</i>
          {move || step_read_text(meta.key)}
        </span>
      </div>
      <div class="md-at-step-fig">
        <AtStepFig kind=meta.key />
      </div>
    </li>
  }
}
