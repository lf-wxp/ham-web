//! 窗形示意：矩形窗直角路径 + Hann / Hamming / Blackman / Flat-top 包络折线。
//!
//! 不是窗函数的精确曲线；点串来自 `ham_web_core::dsp_basics::glyph::window_points`，
//! 整个图形 `aria-hidden`。按 SVG 自身盒子的宽高比重绘
//! （几何在 `ham_web_core::page_head_svg::fit_svg_geometry`）。

use ham_web_core::dsp_basics::WindowKind;
use ham_web_core::dsp_basics::glyph::window_points;
use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

#[component]
pub(super) fn WindowShape(kind: WindowKind) -> impl IntoView {
  let markup = match window_points(kind) {
    Some(points) => format!(
      concat!(
        r#"<polyline class="md-dsp-window-line" points="{}"></polyline>"#,
        r#"<path class="md-dsp-window-base" d="M0 25h100"></path>"#,
      ),
      points,
    ),
    None => r#"<path class="md-dsp-window-line" d="M0 25V7h100v18"></path>"#.to_owned(),
  };
  view! {
    <ResponsiveGlyph
      class="md-dsp-window-shape"
      base_width=100.0
      base_height=30.0
      markup=markup
    />
  }
}
