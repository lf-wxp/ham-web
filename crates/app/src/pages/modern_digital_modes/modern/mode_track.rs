//! 模式卡带宽轨道：9 条刻度线 + 由「类型与带宽」原文派生的 1 / 2 个 7px 刻度。
//!
//! 与模式台顶部对数轴共用同一组刻度与位置函数；数据路刻度用蓝色、语音路用行动色
//! （由父级 `.md-mdm-mode[data-lane]` 决定）。轨道只是呈现派生，读屏跳过（`aria-hidden`），
//! 语义由右侧原文读数承担。

use ham_web_core::modern_digital_modes::{BANDWIDTH_TICKS, bandwidth_marks};
use leptos::prelude::*;

use super::{mark_placement, tick_placement};

#[component]
pub(super) fn ModeTrack(type_bw: &'static str) -> impl IntoView {
  let ticks = BANDWIDTH_TICKS
    .iter()
    .map(|tick| {
      let (major, _minor, left) = tick_placement(tick);
      view! { <i class="md-mdm-grid" data-major=major style=left></i> }
    })
    .collect_view();
  let marks = bandwidth_marks(type_bw)
    .into_iter()
    .map(|hz| {
      let (edge, left) = mark_placement(hz);
      view! { <i class="md-mdm-mark" style=left data-edge=edge></i> }
    })
    .collect_view();

  view! {
    <span class="md-mdm-track" aria-hidden="true">
      {ticks}
      {marks}
    </span>
  }
}
