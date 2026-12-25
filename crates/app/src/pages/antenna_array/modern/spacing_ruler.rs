//! T1 间距门：0–1.5λ 间距轨，0.5–1λ 为原文区间高亮，两侧只作定性。
//!
//! 轨上不写具体耦合 / 栅瓣阈值；刻度位置与高亮带由 core 的 `spacing_pct` 换算。

use ham_web_core::antenna_array::{ARRAY_SPACING_TICKS, spacing_pct};
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::left_style;

const TICK_LABELS: [&str; 4] = ["0", "0.5λ", "1λ", "1.5λ"];

#[component]
pub(super) fn SpacingRuler() -> impl IntoView {
  let ticks = ARRAY_SPACING_TICKS
    .iter()
    .zip(TICK_LABELS)
    .map(|(lambda, label)| {
      view! {
        <span class="md-aa-ruler-tick" style=left_style(spacing_pct(*lambda))>
          <b class="md-mono">{label}</b>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-aa-ruler">
      <div class="md-aa-ruler-track" style=super::spacing_band_style()>
        <span class="md-aa-ruler-band"></span>
        {ticks}
      </div>
      <div class="md-aa-ruler-notes">
        <span>{move || t("knowledge.aa-ruler-near")}</span>
        <span class="md-aa-ruler-safe">{move || t("knowledge.aa-ruler-safe")}</span>
        <span>{move || t("knowledge.aa-ruler-far")}</span>
      </div>
      <div class="md-aa-ruler-warn">{move || t("knowledge.aa-ruler-warn")}</div>
    </div>
  }
}
