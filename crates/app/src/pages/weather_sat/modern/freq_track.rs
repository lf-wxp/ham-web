//! 频点尺轨道：10px 内凹轨道 + 三个刻度格 + 单频点 / 区间标记。
//!
//! 位置由 `weather_sat_marks` 按频段轴线性换算；位置不代表带宽、占用、信号强度或可用性。
//! 轨道整块装饰，读屏旁有频点整句读数。

use ham_web_core::weather_sat::{WEATHER_SATS, weather_sat_marks};
use leptos::prelude::*;

use super::BAND_META;
use crate::kit_modern::left_style;

#[component]
pub(super) fn FreqTrack(index: usize, band_index: usize) -> impl IntoView {
  let sat = &WEATHER_SATS[index];
  let band = BAND_META[band_index].band;
  let marks = weather_sat_marks(sat.freq, band);
  let grids = band
    .ticks()
    .iter()
    .map(|&(_, pct)| view! { <i class="md-ws-grid" style=left_style(pct)></i> })
    .collect_view();
  let mark_nodes = marks
    .into_iter()
    .map(|mark| {
      if mark.is_range() {
        let style = format!(
          "{};width:{:.2}%",
          left_style(mark.from_pct),
          mark.to_pct - mark.from_pct
        );
        view! { <i class="md-ws-mark md-ws-mark--range" style=style></i> }.into_any()
      } else {
        view! { <i class="md-ws-mark" style=left_style(mark.from_pct)></i> }.into_any()
      }
    })
    .collect_view();

  view! {
    <span class="md-ws-track" aria-hidden="true">
      {grids}
      {mark_nodes}
    </span>
  }
}
