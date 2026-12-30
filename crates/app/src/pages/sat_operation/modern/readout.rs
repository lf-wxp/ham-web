//! 5 项读数：6 步 / 5 条倒置 / 4 条多普勒 / 4 条礼仪 / 30 段文字。
//!
//! 计数与量词全部由源表长度与计数词条派生；小注与色序照设计板，不改写原文。

use ham_web_core::sat_operation::{
  DOPPLER_TIPS, FM_STEPS, INVERT_RULES, SAT_ETIQUETTE, sat_segment_count,
};
use leptos::prelude::*;

use super::labels::segment_formula_text;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::count_unit;

#[component]
pub(super) fn SoReadout() -> impl IntoView {
  view! {
    <div
      class="md-so-readout"
      role="list"
      aria-label=move || t("knowledge.fl-readout-aria")
    >
      <div class="md-so-readout-cell" data-tone="accent" role="listitem">
        <div class="md-so-readout-value">
          <b class="md-mono">{FM_STEPS.len()}</b>
          <span class="md-mono">
            {move || count_unit("knowledge.dcm-step-count", FM_STEPS.len())}
          </span>
        </div>
        <span class="md-so-readout-label">{move || t("knowledge.so-readout-steps")}</span>
        <i>{move || t("knowledge.so-readout-steps-sub")}</i>
      </div>
      <div class="md-so-readout-cell" data-tone="violet" role="listitem">
        <div class="md-so-readout-value">
          <b class="md-mono">{INVERT_RULES.len()}</b>
          <span class="md-mono">
            {move || count_unit("exam.formula-item-count", INVERT_RULES.len())}
          </span>
        </div>
        <span class="md-so-readout-label">{move || t("knowledge.so-readout-invert")}</span>
        <i>{move || t("knowledge.so-readout-invert-sub")}</i>
      </div>
      <div class="md-so-readout-cell" data-tone="gold" role="listitem">
        <div class="md-so-readout-value">
          <b class="md-mono">{DOPPLER_TIPS.len()}</b>
          <span class="md-mono">
            {move || count_unit("exam.formula-item-count", DOPPLER_TIPS.len())}
          </span>
        </div>
        <span class="md-so-readout-label">{move || t("knowledge.so-readout-doppler")}</span>
        <i>{move || t("knowledge.so-readout-doppler-sub")}</i>
      </div>
      <div class="md-so-readout-cell" data-tone="green" role="listitem">
        <div class="md-so-readout-value">
          <b class="md-mono">{SAT_ETIQUETTE.len()}</b>
          <span class="md-mono">
            {move || count_unit("exam.formula-item-count", SAT_ETIQUETTE.len())}
          </span>
        </div>
        <span class="md-so-readout-label">{move || t("knowledge.so-readout-etiquette")}</span>
        <i>{move || t("knowledge.so-readout-etiquette-sub")}</i>
      </div>
      <div class="md-so-readout-cell" data-tone="blue" role="listitem">
        <div class="md-so-readout-value">
          <b class="md-mono">{sat_segment_count()}</b>
          <span class="md-mono">
            {move || count_unit("knowledge.wspr-segment-count", sat_segment_count())}
          </span>
        </div>
        <span class="md-so-readout-label">{move || t("knowledge.so-readout-strings")}</span>
        <i class="md-mono">{move || segment_formula_text()}</i>
      </div>
    </div>
  }
}
