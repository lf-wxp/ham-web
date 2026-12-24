//! 增益条：把一条型式的增益区间画在同一把 -25…+30 dBi 刻度上（页头量级尺与卡片共用）。

use ham_web_core::antennas::{GainBands, gain_pct};
use leptos::prelude::*;

use super::bar_range_style;
use crate::kit_modern::left_style;

#[component]
pub(super) fn GainBars(scale: GainBands) -> impl IntoView {
  let open = scale.open;
  scale
    .as_slice()
    .iter()
    .map(|band| {
      let dot = (band.lo - band.hi).abs() < f64::EPSILON;
      let style = if dot {
        left_style(gain_pct(band.lo))
      } else {
        bar_range_style(band.lo, band.hi)
      };
      view! {
        <i
          class="md-an-bar"
          data-dot=dot.then_some("1")
          data-open=open.then_some("1")
          style=style
        ></i>
      }
    })
    .collect_view()
}
