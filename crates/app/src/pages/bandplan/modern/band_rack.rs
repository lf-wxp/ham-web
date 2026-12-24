//! 页头右栏「波段架」：15 个波段的构成总览。
//!
//! 只表构成，不是频率轴；整块 `aria-hidden`（装饰总览，正册才是语义）。

use ham_web_core::bandplan::{BAND_PLANS, ModeClass, segment_width_pct};
use leptos::prelude::*;

use super::{band_count_text, pct_width_style};
use crate::i18n::t;

#[component]
pub(super) fn BandRack() -> impl IntoView {
  let rows = BAND_PLANS
    .iter()
    .map(|plan| {
      let segs = plan
        .segments
        .iter()
        .map(|seg| {
          view! {
            <i
              data-modes=ModeClass::of(seg.modes).slug()
              style=pct_width_style(segment_width_pct(plan, seg.range))
            ></i>
          }
        })
        .collect_view();
      let count = plan.segments.len();
      view! {
        <div class="md-bp-rack-row">
          <span class="md-bp-rack-name md-mono">{plan.band}</span>
          <span class="md-bp-rack-track">{segs}</span>
          <span class="md-bp-rack-count md-mono">{count}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-bp-rack" aria-hidden="true">
      <div class="md-bp-rack-head">
        <span>{move || t("knowledge.bp-rack-title")}</span>
        <span class="md-mono">{move || band_count_text(BAND_PLANS.len())}</span>
      </div>
      <div class="md-bp-rack-legend">
        <span data-modes="cw">
          <i></i>
          {move || t("knowledge.bp-legend-cw")}
        </span>
        <span data-modes="narrow">
          <i></i>
          {move || t("radio.watch-mode-data")}
        </span>
        <span data-modes="phone">
          <i></i>
          {move || t("knowledge.bp-legend-phone")}
        </span>
        <span class="md-bp-rack-legend-note">{move || t("knowledge.bp-legend-mixed")}</span>
      </div>
      <div class="md-bp-rack-rows">{rows}</div>
      <p class="md-bp-rack-note">{move || t("knowledge.bp-rack-note")}</p>
    </div>
  }
}
