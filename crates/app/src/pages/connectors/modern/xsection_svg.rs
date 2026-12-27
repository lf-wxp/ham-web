//! 页头接头剖面 SVG：按 SVG 自身宽度重绘（显示高度封顶 150px）。
//!
//! 几何在 `ham_web_core::page_head_svg::cn_cross_geometry`：宽度超过 340 时 viewBox
//! 按 150px 高度上限横向展开，线缆沿轴向拉长、接头整体右移，压接点半径保持 4；
//! 收窄到原稿以下时保持原坐标系等比缩小。

use ham_web_core::page_head_svg::cn_cross_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn CnXSectionSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| cn_cross_geometry(width.get()));

  view! {
    <svg
      class="md-cn-xs-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
