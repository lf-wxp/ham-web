//! 侧栏「该时刻推荐波段」：可靠度前 4（少于 4 条按实际条数，0 条给原文提示）。
//!
//! 推荐来自 `ham_web_core::voacap::top_bands_at`；条形与读数复用 `MufBar`。

use ham_web_core::voacap::top_bands_at;
use leptos::prelude::*;

use super::HeatState;
use super::muf_bar::MufBar;
use crate::i18n::t;

#[component]
pub(super) fn RecoBlock(state: HeatState) -> impl IntoView {
  view! {
    <div class="md-muf-side-block md-muf-reco">
      <div class="md-muf-block-head">
        <span>{move || t("knowledge.muf-reco-title")}</span>
        <span class="md-mono">{move || t("knowledge.muf-reco-meta")}</span>
      </div>
      <div class="md-muf-reco-list">
        {move || {
          let h = state.hour_idx();
          let bands = state
            .map
            .with(|opt| opt.as_ref().map(|m| top_bands_at(m, h, 4)).unwrap_or_default());
          if bands.is_empty() {
            return view! {
              <p class="md-muf-cellread-note">{move || t("tools.no-usable-band-at")}</p>
            }
            .into_any();
          }
          bands
            .into_iter()
            .map(|(band, reliability)| {
              view! {
                <MufBar
                  band=band.to_owned()
                  pct=reliability * 100.0
                  unusable=false
                />
              }
            })
            .collect_view()
            .into_any()
        }}
      </div>
    </div>
  }
}
