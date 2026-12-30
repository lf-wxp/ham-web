//! 链路剖面示意：抛物面 + 波导 + 馈源 + 窄波束 + 对准十字（按自身宽度重绘，高度封顶 300px）。
//!
//! 几何在 `ham_web_core::page_head_svg::mw_dish_geometry`：宽度超过原稿 420px 后，
//! `viewBox` 宽度随宽度增长，波导双线加长、肋线按 24 间距续排，网格与窄波束横向展开，
//! 对准十字与 AIM 标签锚在右端；抛物面弧、法兰、馈源、标注字号与描边保持原尺寸。
//! 图内只写英文微标签（DISH / WAVEGUIDE / AIM / NARROW BEAM），中文含义在图例与卡片里；
//! 只画关系，不标口径、增益、功率、距离或频点读数。

use ham_web_core::page_head_svg::mw_dish_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn MwDishFig() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| mw_dish_geometry(width.get()));

  view! {
    <svg
      node_ref=glyph
      class="md-mw-dish-svg"
      viewBox=move || geo.with(|g| g.view_box.clone())
      role="img"
      aria-label=move || t("knowledge.mw-dish-aria")
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
