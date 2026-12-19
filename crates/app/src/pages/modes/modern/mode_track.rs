//! 模式行带宽轨道：4 条刻度线 + 由带宽原文派生的数值刻度或文字读数基线。
//!
//! 与模式图谱顶部对数轴共用同一组刻度与位置函数；语音族刻度用行动色、
//! 数据族用蓝色（由父级 `.md-dm-mode[data-family]` 决定）。没有可落尺数值的
//! 4 条文字读数只画虚线基线并标「文字读数」，不伪造位置。轨道只是呈现派生，
//! 读屏跳过（`aria-hidden`），语义由右侧原文读数承担。

use ham_web_core::modes::{BANDWIDTH_TICKS, bandwidth_marks};
use leptos::prelude::*;

use super::mark_left;
use crate::i18n::t;

#[component]
pub(super) fn ModeTrack(bandwidth: &'static str) -> impl IntoView {
  let ticks = BANDWIDTH_TICKS
    .iter()
    .map(|tick| {
      let left = mark_left(tick.hz);
      view! { <i class="md-dm-grid" style=left></i> }
    })
    .collect_view();
  let marks = bandwidth_marks(bandwidth);
  if marks.is_empty() {
    return view! {
      <span class="md-dm-track" data-kind="text" aria-hidden="true">
        {ticks}
        <i class="md-dm-track-note">{move || t("knowledge.dm-readout-text")}</i>
      </span>
    }
    .into_any();
  }
  let dots = marks
    .into_iter()
    .map(|hz| {
      let left = mark_left(hz);
      view! { <i class="md-dm-mark" style=left></i> }
    })
    .collect_view();

  view! {
    <span class="md-dm-track" aria-hidden="true">
      {ticks}
      {dots}
    </span>
  }
  .into_any()
}
