//! 页头链路台示意：A / B 两台抛物面 + 窄波束 + AIM 对准点（按容器宽度重绘，高度封顶 159px）。
//!
//! 几何在 `ham_web_core::page_head_svg::mw_link_geometry`：宽度超过原稿比例时 viewBox
//! 横向展开，B 台随右端平移、波束与网格随宽度展开；A / B / AIM / BEAM 只作英文微标，
//! 装饰图形 `aria-hidden`；只画关系，不标距离、增益、功率或频点读数。

use ham_web_core::page_head_svg::mw_link_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn MwLinkFig() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| mw_link_geometry(width.get()));

  view! {
    <svg
      node_ref=glyph
      class="md-mw-link-svg"
      viewBox=move || geo.with(|g| g.view_box.clone())
      role="img"
      aria-label=move || t("knowledge.mw-link-aria")
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
