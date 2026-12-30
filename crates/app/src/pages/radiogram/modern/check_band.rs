//! 检查读数带：大号 7 + 算式 + 三条规则 + 两条要点。
//!
//! 读数与算式都由 `sample_radiogram()` / `sample_group_counts()` 派生；
//! 两条要点分别是 `RADIOGRAM_TIPS[0]` 与完整规则 `RADIOGRAM_TIPS[1]`（不拆丢原文）。

use ham_web_core::radiogram_knowledge::RADIOGRAM_TIPS;
use leptos::prelude::*;

use super::labels::{check_eq_text, sample_check_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RgCheckBand() -> impl IntoView {
  let check = sample_check_text();

  view! {
    <div class="md-rg-check">
      <div class="md-rg-check-lead">
        <span class="md-rg-check-kicker md-mono">
          {move || t("knowledge.rg-check-kicker")}
        </span>
        <span class="md-rg-check-no md-mono">{check}</span>
        <span class="md-rg-check-eq md-mono">{move || check_eq_text()}</span>
      </div>
      <ul class="md-rg-check-rules">
        <li>
          <b>{move || t("knowledge.rg-rule-count-label")}</b>
          " "
          {move || t("knowledge.rg-rule-count-text")}
        </li>
        <li>
          <b>{move || t("knowledge.rg-rule-where-label")}</b>
          " "
          {move || t("knowledge.rg-rule-where-text")}
        </li>
        <li>
          <b>{move || t("knowledge.rg-rule-x-label")}</b>
          " "
          {move || t("knowledge.rg-rule-x-text")}
        </li>
      </ul>
      <p class="md-rg-check-foot">{move || kt_tracked(RADIOGRAM_TIPS[0])}</p>
      <p class="md-rg-check-source">{move || kt_tracked(RADIOGRAM_TIPS[1])}</p>
    </div>
  }
}
