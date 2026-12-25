//! 页头转换示意 SVG：按 SVG 自身宽度横向重绘（显示高度封顶 150px）。
//!
//! 几何在 `ham_web_core::page_head_svg::bn_figure_geometry`：磁芯与绕组保持原尺寸并居中，
//! 两侧连线按新宽度拉长。

use ham_web_core::page_head_svg::bn_figure_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn BnFigureSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| bn_figure_geometry(width.get()));

  view! {
    <svg
      class="md-bn-figure-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
