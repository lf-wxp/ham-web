//! 相控阵孔径示意 SVG：按 SVG 自身宽度横向重绘（显示高度封顶 262px）。
//!
//! 几何与内部标记在 `ham_web_core::page_head_svg::aa_aperture_geometry`：6 列 × 4 行单元、
//! 每列一个移相器、橙色主瓣与三条蓝色虚线波前。文字标注在外层，避免跟随画布缩小。

use ham_web_core::page_head_svg::aa_aperture_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AaApertureSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| aa_aperture_geometry(width.get()));

  view! {
    <svg
      class="md-aa-aperture-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
