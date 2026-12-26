//! 页头台站总图 SVG：按 SVG 自身宽度横向重绘（显示高度封顶 268px）。
//!
//! 几何在 `ham_web_core::page_head_svg::af_figure_geometry`：场地边界、间距箭头与
//! 馈线随宽度展开，塔 / 四类天线 / 电力线与 A1–A6 锚点保持原尺寸并随塔或右边界锚定。

use ham_web_core::page_head_svg::af_figure_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AfFigureSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| af_figure_geometry(width.get()));

  view! {
    <svg
      class="md-af-figure-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
