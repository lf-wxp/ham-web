//! 驻波表示意 SVG：按 SVG 自身宽度横向重绘（显示高度封顶 150px）。
//!
//! 几何在 `ham_web_core::page_head_svg::fl_gauge_geometry`：左端固定、右端贴边，
//! 中间三段区间与刻度按 `(vw−48)/272` 展开；圆点保持 r=4，开口箭头保持 7×8 只平移。

use ham_web_core::page_head_svg::fl_gauge_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::{decimal_comma, t};
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn FlGaugeSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| {
    let label = t("knowledge.fl-gauge-power");
    fl_gauge_geometry(width.get(), &label, decimal_comma())
  });

  view! {
    <svg
      class="md-fl-gauge-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      aria-hidden="true"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
