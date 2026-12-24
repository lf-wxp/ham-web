//! 带内位置轨：每条划分的中点按对数刻度落在 9px 轨上，颜色取使用状态。
//!
//! 只做扫读（`aria-hidden`），不表示带宽占比；位置共用 core `band_position_pct`。

use ham_web_core::bands::{BANDS, band_position_pct};
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::left_style;

#[component]
pub(super) fn OccupancyRail(band_index: usize) -> impl IntoView {
  let band = &BANDS[band_index];
  let ticks = band
    .allocations
    .iter()
    .map(|allocation| {
      let pct = band_position_pct(band, allocation.range);
      view! {
        <span
          class="md-bd-occ-tick"
          data-usage=allocation.usage.slug()
          style=left_style(pct)
        ></span>
      }
    })
    .collect_view();

  view! {
    <div class="md-bd-occ">
      <span class="md-bd-occ-label md-mono">{move || t("knowledge.bd-occ-label")}</span>
      <span class="md-bd-occ-rail" aria-hidden="true">{ticks}</span>
      <span class="md-bd-occ-note md-mono">{move || t("knowledge.bd-occ-note")}</span>
    </div>
  }
}
