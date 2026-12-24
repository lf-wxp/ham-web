//! 页头链路仪 SVG：按 SVG 自身宽度横向重绘（高度不超过 150px）。
//!
//! 几何与内部标记在 `ham_web_core::page_head_svg::wp_globe_geometry`：球面网格、三枚接收点、
//! 三条虚线弧与 WSPRnet 报告牌；球面、圆点与标签保持原尺寸，只在更宽容器里展开两端锚点。
//! 装饰图形 `aria-hidden`，语义由三段读数与读图注承担。

use ham_web_core::page_head_svg::wp_globe_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn WpGlobeSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| wp_globe_geometry(width.get()));

  view! {
    <svg
      class="md-wp-globe-svg"
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      node_ref=glyph
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
