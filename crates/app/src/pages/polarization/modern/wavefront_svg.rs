//! 波前平面示意 SVG：按 SVG 自身宽度横向重绘（显示高度封顶 180px）。
//!
//! 几何在 `ham_web_core::page_head_svg::pol_wavefront_geometry`：水平 / 垂直矢量、
//! 圆极化环与旋转箭头、椭圆极化的斜椭圆叠在同一张波前平面上；圆与椭圆保持原尺寸居中。

use ham_web_core::page_head_svg::pol_wavefront_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn PolWavefrontSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| pol_wavefront_geometry(width.get()));

  view! {
    <svg
      class="md-pol-wave-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
