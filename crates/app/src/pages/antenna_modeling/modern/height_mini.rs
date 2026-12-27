//! 架高三态小图：80 × 80 极坐标扇区，画 `dipole_elevation` 在 0.25 / 0.50 / 1.00 λ 的采样。
//!
//! 只表达主瓣随架高移动，不是读数；`aria-hidden`，可见文字（`0.25 λ` / 天顶）在卡内。

use ham_web_core::antenna_modeling::pattern_path;
use ham_web_core::antenna_pattern::PatternKind;
use leptos::prelude::*;

#[component]
pub(super) fn AmtHeightMini(height_wl: f64) -> impl IntoView {
  let path = pattern_path(PatternKind::DipoleEl, height_wl, 8.0, 72.0, 64.0, 72);
  view! {
    <svg
      class="md-amt-hstate-svg"
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path class="md-amt-hstate-grid" d="M72 72A64 64 0 0 0 8 8"></path>
      <path class="md-amt-hstate-grid" d="M72 72H4M8 72V8"></path>
      <path class="md-amt-hstate-shape" d=path></path>
    </svg>
  }
}
