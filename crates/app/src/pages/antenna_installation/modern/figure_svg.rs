//! 页头架设剖面 SVG：按 SVG 自身宽度横向重绘（显示高度封顶 174px，viewBox 起点 y = 24）。
//!
//! 几何在 `ham_web_core::page_head_svg::ai_figure_geometry`：三种支撑、安全杆、小屋与
//! 四个位置圆标保持原尺寸，只按比例拉开间距；地面排线与 S1–S3 标注随宽度重排。

use ham_web_core::page_head_svg::ai_figure_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AiFigureSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| ai_figure_geometry(width.get()));

  view! {
    <svg
      class="md-ai-figure-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
