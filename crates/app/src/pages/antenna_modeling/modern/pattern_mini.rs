//! 一型方向图的 22 × 22 轨道小字形：方位图画整圆，仰角图画 0–90° 扇区。
//!
//! 只表达形状、随 `currentColor` 变化，不标读数；曲线几何来自
//! `ham_web_core::antenna_modeling::pattern_path`。

use ham_web_core::antenna_modeling::pattern_path;
use ham_web_core::antenna_pattern::PatternKind;
use leptos::prelude::*;

#[component]
pub(super) fn AmtPatternMini(kind: PatternKind) -> impl IntoView {
  let elevation = kind.is_elevation();
  let path = if elevation {
    pattern_path(kind, 0.5, 3.0, 21.0, 18.0, 72)
  } else {
    pattern_path(kind, 0.5, 12.0, 12.0, 9.0, 72)
  };
  let grid = if elevation {
    view! {
      <>
        <path class="md-amt-mini-grid" d="M21 21A18 18 0 0 0 3 3"></path>
        <path class="md-amt-mini-grid" d="M21 21H3M3 21V3"></path>
      </>
    }
    .into_any()
  } else {
    view! { <circle class="md-amt-mini-grid" cx="12" cy="12" r="9"></circle> }.into_any()
  };
  view! {
    <svg
      class="md-amt-mini"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {grid}
      <path class="md-amt-mini-shape" d=path></path>
    </svg>
  }
}
