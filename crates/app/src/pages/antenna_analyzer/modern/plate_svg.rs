//! 页头史密斯盘小图：220×200 Γ 平面几何，按 SVG 自身宽度重绘（显示高度封顶 200px）。
//!
//! 几何在 `ham_web_core::page_head_svg::anz_mini_geometry`：宽度超过 220 时圆心居中，
//! 圆、01–04 标记与文字保持原尺寸，只延长水平实轴。图内文字只用 `+jX` / `-jX` / `Γ` /
//! `50 Ω · 1:1`，中文由 HTML 图例承载。

use ham_web_core::page_head_svg::anz_mini_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn AnzPlateSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| anz_mini_geometry(width.get()));

  view! {
    <svg
      class="md-anz-plate-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      role="img"
      aria-label=move || t("knowledge.anz-plate-aria")
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
