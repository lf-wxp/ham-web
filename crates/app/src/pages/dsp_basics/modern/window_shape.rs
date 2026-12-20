//! 窗形示意：矩形窗直角路径 + Hann / Hamming / Blackman / Flat-top 包络折线。
//!
//! 不是窗函数的精确曲线；点串来自 `ham_web_core::dsp_basics::glyph::window_points`，
//! 整个图形 `aria-hidden`。

use ham_web_core::dsp_basics::WindowKind;
use ham_web_core::dsp_basics::glyph::window_points;
use leptos::prelude::*;

#[component]
pub(super) fn WindowShape(kind: WindowKind) -> impl IntoView {
  let shape = match window_points(kind) {
    Some(points) => view! {
      <polyline class="md-dsp-window-line" points=points></polyline>
      <path class="md-dsp-window-base" d="M0 25h100"></path>
    }
    .into_any(),
    None => view! {
      <path class="md-dsp-window-line" d="M0 25V7h100v18"></path>
    }
    .into_any(),
  };

  view! {
    <svg class="md-dsp-window-shape" viewBox="0 0 100 30" fill="none" aria-hidden="true">
      {shape}
    </svg>
  }
}
