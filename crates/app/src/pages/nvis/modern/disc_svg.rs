//! 页头天顶覆盖盘 SVG：按 SVG 自身宽度重绘（显示高度封顶 160px）。
//!
//! 几何在 `ham_web_core::page_head_svg::nvis_disc_geometry`：宽度超过 300 时 viewBox
//! 按 160px 高度上限横向展开，圆环、刻度、站点与射线保持原尺寸整体平移居中；
//! 收窄到原稿以下时回到原稿坐标系等比缩小。

use ham_web_core::page_head_svg::nvis_disc_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn NvisDiscSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| nvis_disc_geometry(width.get()));

  view! {
    <svg
      class="md-nvis-disc-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
