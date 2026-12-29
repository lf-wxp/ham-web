//! 页头右栏的实测覆盖盘（360px）：只回答「哪几台有数据」，不显示读数。
//!
//! 五枚文件槽来自 `RIG_REVIEWS` × `gear` × `gear_rx`；有实测是蓝色 LED +「实测」，
//! 未收录是金色 LED +「未收录」。来源与核对日期来自 `gear_rx`。

use ham_web_core::gear;
use ham_web_core::gear_rx;
use ham_web_core::rig_reviews::{RIG_REVIEWS, review_counts};
use leptos::prelude::*;

use super::coverage_slot::RvwCoverageSlot;
use super::labels::{checked_text, coverage_aria_text};
use crate::i18n::t;

#[component]
pub(super) fn RvwCoverage() -> impl IntoView {
  let counts = review_counts();
  let slots = RIG_REVIEWS
    .iter()
    .filter_map(|review| {
      let gear = gear::by_id(review.rig_id)?;
      let measured = gear_rx::for_gear(review.rig_id).is_some();
      Some(view! { <RvwCoverageSlot model=gear.model measured=measured /> })
    })
    .collect_view();

  view! {
    <aside class="md-rvw-coverage" aria-label=coverage_aria_text>
      <div class="md-rvw-cov-head">
        <span>{move || t("knowledge.rvw-coverage-title")}</span>
        <b class="md-mono">{format!("{} / {}", counts.measured, counts.reviews)}</b>
      </div>
      <div
        class="md-rvw-cov-slots"
        role="list"
        aria-label=move || t("knowledge.rvw-slots-aria")
      >
        {slots}
      </div>
      <div class="md-rvw-cov-source">
        <span class="md-mono">{move || t("knowledge.source")}</span>
        <p>{gear_rx::SOURCE}</p>
        <i class="md-mono">{move || checked_text()}</i>
      </div>
      <p class="md-rvw-cov-note">{move || t("knowledge.rvw-coverage-note")}</p>
    </aside>
  }
}
