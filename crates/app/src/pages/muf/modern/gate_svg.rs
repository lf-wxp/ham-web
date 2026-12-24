//! 频率闸门尺：按 SVG 自身宽度横向重绘（高度不超过 144px）。
//!
//! 几何与内部标记在 `ham_web_core::page_head_svg::muf_gate_geometry`：10 个 HF 波段刻点、
//! LUF / OWF / MUF 三道闸门与三段底色；装饰图形 `aria-hidden`，语义由图例与读图注承担。

use ham_web_core::page_head_svg::muf_gate_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn MufGateSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| muf_gate_geometry(width.get()));

  view! {
    <svg
      class="md-muf-gate-svg"
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      node_ref=glyph
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
