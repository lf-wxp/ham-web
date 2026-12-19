//! 对数带宽轨道：6 条主 / 次刻度线 + 由带宽原文派生的范围横条 / 典型值刻度。
//!
//! 页头带宽谱（`mini`，8px 高）与模式机架的逐行轨道（10px 高）共用本组件，
//! 刻度线与条的位置都走 core 的 `bandwidth_pos`，两处不会出现「图上在左、字上在右」。
//! 轨道只是呈现派生，读屏跳过（`aria-hidden`），语义由右侧原文读数承担。

use ham_web_core::analog_modes::{BANDWIDTH_TICKS, BandwidthMark, bandwidth_marks, bandwidth_pos};
use leptos::prelude::*;

use super::tick_placement;

#[component]
pub(super) fn BandTrack(bandwidth: &'static str, #[prop(optional)] mini: bool) -> impl IntoView {
  let ticks = BANDWIDTH_TICKS
    .iter()
    .map(|tick| {
      let (major, left) = tick_placement(tick.hz, tick.major);
      view! {
        <i
          class="md-am-grid"
          data-major=major
          style=left
        ></i>
      }
    })
    .collect_view();
  let marks = bandwidth_marks(bandwidth)
    .into_iter()
    .map(|mark| match mark {
      BandwidthMark::Span { from, to } => {
        let left = bandwidth_pos(from);
        let right = bandwidth_pos(to);
        view! {
          <i
            class="md-am-bar"
            data-kind="span"
            style=format!("left:{left:.2}%;width:{:.2}%", (right - left).max(0.0))
          ></i>
        }
        .into_any()
      }
      BandwidthMark::Point(at) => {
        let left = bandwidth_pos(at);
        view! {
          <i
            class="md-am-bar"
            data-kind="point"
            style=format!("left:{left:.2}%")
          ></i>
        }
        .into_any()
      }
    })
    .collect_view();

  view! {
    <span
      class="md-am-track"
      data-mini=mini.then_some("true")
      aria-hidden="true"
    >
      {ticks}
      {marks}
    </span>
  }
}
