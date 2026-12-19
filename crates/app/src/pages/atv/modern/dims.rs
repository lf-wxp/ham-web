//! 两把尺：带宽 / 码率面板与频段梯面板并排（`1.4fr : 1fr`）。
//!
//! 两块都是横切维度，不是第四、第五种形态；`<1024` 纵排。

use leptos::prelude::*;

use super::band::BandPanel;
use super::bandwidth::BandwidthPanel;

#[component]
pub(super) fn DimsPanels() -> impl IntoView {
  view! {
    <div class="md-atv-dims">
      <BandwidthPanel />
      <BandPanel />
    </div>
  }
}
