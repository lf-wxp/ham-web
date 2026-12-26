//! 页头选型盘：4 条场景车道 → 5 个候选，图例与读法小注。

use ham_web_core::practical_antennas::PRACTICAL_LANES;
use leptos::prelude::*;

use super::labels::figure_meta_text;
use super::lane::PtLane;
use crate::i18n::t;

#[component]
pub(super) fn PtFigure() -> impl IntoView {
  let lanes = PRACTICAL_LANES
    .iter()
    .map(|lane| view! { <PtLane lane=lane /> })
    .collect_view();

  view! {
    <div class="md-pt-figure">
      <div class="md-pt-figure-head">
        <span>{move || t("knowledge.pt-figure-title")}</span>
        <span class="md-mono">{move || figure_meta_text()}</span>
      </div>
      <div
        class="md-pt-lanes"
        role="list"
        aria-label=move || t("knowledge.pt-lanes-aria")
      >
        {lanes}
      </div>
      <div class="md-pt-figure-legend" aria-hidden="true">
        <span>
          <i class="md-pt-lg-empty"></i>
          {move || t("knowledge.pt-figure-legend-candidate")}
        </span>
        <span>
          <i class="md-pt-lg-ready"></i>
          {move || t("knowledge.pt-figure-legend-ready")}
        </span>
      </div>
      <p class="md-pt-figure-note">{move || t("knowledge.pt-figure-note")}</p>
    </div>
  }
}
